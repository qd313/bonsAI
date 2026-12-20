"""Title: Start, watch and stop a question that runs in the background

Purpose: The screen never waits for an answer. It starts a question, gets "started" back at
once, then asks about once a second whether the answer is there yet, and can press Stop. Those
calls are methods of the plugin class in main.py, under the same names and arguments. Each
method there is now a one-line hand-off to the function of the same name here, and these
functions take the plugin object as `self`, so they read and write exactly the fields the
methods did. All of them share one record of the question in flight (`_background_state`), one
task running it (`_background_task`) and one lock that guards both (`_background_lock`).

Used for: _run_background_request, get_background_game_ai_status, abort_background_game_ai.

Solves: Keeps the bodies of the background question's calls out of main.py, so that file stays
a front door. Nothing here decides which model answers or what the AI is told; that is the
request itself (`game_ai_request.py`).

Does not: Run the question (that is `Plugin._execute_game_ai_request`, which the task here
calls through the plugin object so that tests can swap it), or own the shape of the state record
(`background_request_state.py`).

Gotchas: A function here that is a method on the plugin must go on reading the lock and the
state through `self`. Copying either into a local variable, or into a second object, would let
a Stop and a finish both believe they won.
"""

import asyncio
import threading
import time
from typing import Any, Optional

import decky

from backend.ask.auto_mode_join import remember_answered
from backend.ask.ollama_service import close_stopped_chat_connection
from backend.chats import chat_turn_recorder

logger = decky.logger

# User-visible when a background asyncio task dies unexpectedly; never embed ``str(exc)`` (paths/internals).
_BACKGROUND_TASK_FAILED_USER_MESSAGE = (
    "Backend error: something went wrong while processing your request. Details were logged on the device."
)


async def get_background_game_ai_status(self):
    """Feature: Background Ask poll. Input: none. Output: pending/completed status for UI bridge."""
    async with self._background_lock:
        if self._background_task and self._background_task.done():
            try:
                self._background_task.result()
            except asyncio.CancelledError:
                pass
            except Exception as exc:
                logger.exception("get_background_game_ai_status: background task failed: %s", exc)
                self._background_state = {
                    **self._background_state,
                    "status": "failed",
                    "success": False,
                    "response": _BACKGROUND_TASK_FAILED_USER_MESSAGE,
                    "error": _BACKGROUND_TASK_FAILED_USER_MESSAGE,
                    "completed_at": time.time(),
                    "strategy_guide_branches": None,
                    "model_policy_disclosure": None,
                    "preset_carousel_inject": None,
                    "partial_response": None,
                    "streaming": False,
                }
        return self._merge_partial_into_background_status(dict(self._background_state))


async def abort_background_game_ai(self, spawn_ollama_stop_thread):
    """Frontend Stop: unblock in-flight urllib read(s); Ollama may stop once the TCP session closes."""
    evt = getattr(self, "_abort_current_ollama_chat", None)
    if isinstance(evt, threading.Event):
        evt.set()
        logger.info(
            "abort_background_game_ai: stop requested — closing HTTP read; watching the AI worker (model stays loaded)"
        )

    # Closing the connection is the stop; the model stays loaded (2026-09-26). One still being
    # opened is closed on a small thread, never by waiting here (this is the event loop). The
    # watch only unloads a local worker still busy long after Stop, and must not mistake a
    # newer question's work for it: every model call starts with a fresh ready-event.
    stopped_evt = getattr(self, "_chat_resp_ready_evt", None)
    close_stopped_chat_connection(self, stopped_evt, logger)
    spawn_ollama_stop_thread(
        str(getattr(self, "_active_ollama_chat_pc_ip", None) or "").strip(),
        getattr(self, "_active_ollama_chat_model", None),
        logger,
        newer_request_started=lambda: getattr(self, "_chat_resp_ready_evt", None) is not stopped_evt,
    )
    with self._partial_response_lock:
        snap = self._partial_stream_snapshot
        if snap.get("request_id") == self._background_state.get("request_id"):
            snap["streaming"] = False
    async with self._background_lock:
        task = self._background_task
        if task is not None and not task.done():
            task.cancel()
        self._background_task = None

        rid = self._background_state.get("request_id")
        if rid is not None and self._background_state.get("status") == "pending":
            cancel_response = self._cancelled_response_text(rid, "Request cancelled.")
            self._background_state = {
                **self._background_state,
                "status": "cancelled",
                "success": False,
                "response": cancel_response,
                "cancelled": True,
                "completed_at": time.time(),
                "partial_response": None,
                "streaming": False,
            }
            if isinstance(rid, int):
                slot_id = self._chat_slot_by_request.pop(rid, None)
                if slot_id is not None:
                    await chat_turn_recorder.record_assistant_turn(
                        self,
                        slot_id=slot_id,
                        response_text=cancel_response,
                        # The game the cancelled ask was about, off the state dict this
                        # method just rewrote (it spreads the pending state, so `app_id`
                        # from `pending_background_state` survives the cancel).
                        app_id=str(self._background_state.get("app_id") or ""),
                        app_name="",
                        outcome="stopped", auto_pick=self._background_state.get("auto_pick"),
                    )
    await self._maybe_app_log("ask.abort", "background ask abort requested")
    return {"ok": True}


async def run_background_request(
    self,
    request_id: int,
    question: str,
    pc_ip: str,
    app_id: str,
    app_name: str,
    attachments: Optional[list] = None,
    ask_mode: str = "speed",
    spoiler_consent: bool = False,
    strategy_checklist_state: Optional[dict] = None,
    reply_followup: Optional[dict] = None,
    roleplay_meta: Any = None,
    question_for_display: str = "",
) -> None:
    """Execute a queued background request and publish terminal status for polling clients."""
    try:
        result = await self._execute_game_ai_request(
            question,
            pc_ip,
            app_id,
            app_name,
            attachments=attachments or [],
            ask_mode=ask_mode,
            spoiler_consent=spoiler_consent,
            token_stream_request_id=request_id,
            strategy_checklist_state=strategy_checklist_state,
            reply_followup=reply_followup,
            roleplay_meta=roleplay_meta,
            question_for_display=question_for_display,
        )
    except asyncio.CancelledError:
        return
    bg_abort = getattr(self, "_abort_current_ollama_chat", None)
    if isinstance(bg_abort, threading.Event):
        bg_abort.clear()
    async with self._background_lock:
        active_request_id = self._background_state.get("request_id")
        if active_request_id != request_id:
            return
        if self._background_state.get("status") != "pending":
            return
        cancelled_rq = bool(result.get("cancelled"))
        rest_missing = result.get("rest_missing")  # plan 111: a later part failed; kept like a stopped answer, with why
        success = bool(result.get("success", False)) and not cancelled_rq
        response_text = str(result.get("response", "") or "No response text.")
        if cancelled_rq:
            terminal = "cancelled"
            # The executor returns a transport message ("Request stopped (connection closed).")
            # and drops the text it had already streamed. Whether the user keeps that text must
            # not depend on which of the two cancel paths won the lock.
            response_text = self._cancelled_response_text(request_id, "Request cancelled.")
        elif success:
            terminal = "completed"
        else:
            terminal = "failed"
        self._background_state = {
            **self._background_state,
            "status": terminal,
            "success": success if not cancelled_rq else False,
            "response": response_text,
            "applied": result.get("applied"),
            "elapsed_seconds": result.get("elapsed_seconds", 0),
            "error": None if (success or (cancelled_rq and not rest_missing)) else str(result.get("response") or response_text),
            "completed_at": time.time(),
            "app_name": result.get("app_name", app_name),
            "strategy_guide_branches": result.get("strategy_guide_branches"),
            "strategy_checklist": result.get("strategy_checklist"),
            "model_policy_disclosure": result.get("model_policy_disclosure"),
            "strategy_spoiler_consent_effective": result.get("strategy_spoiler_consent_effective"),
            "strategy_spoiler_asked_entity": result.get("strategy_spoiler_asked_entity", ""),
            "shortcut_setup": result.get("shortcut_setup"),
            "cancelled": cancelled_rq,
            "preset_carousel_inject": result.get("preset_carousel_inject"),
            # True only on the Ask that discovered the model cannot think, so the UI can
            # say so once. `model` names which model, to key that warning per model.
            "thinking_unsupported": bool(result.get("thinking_unsupported")),
            "model": result.get("model"),
            "partial_response": None,
            "streaming": False,
            # Plan 57: the whole reasoning (capped, end kept), the whole seconds from the
            # first thinking chunk to the first answer chunk, and a token estimate -- "" / null
            # / 0 on a turn with no thinking, the same shape ``new_background_state`` defaults.
            "reasoning_text": str(result.get("reasoning_text") or ""),
            "reasoning_seconds": result.get("reasoning_seconds"),
            "reasoning_tokens": int(result.get("reasoning_tokens") or 0),
            # Plan 68 step 2: whether this answer summed the chat up first, so the screen can
            # paint the note or the warning line from the state before it reloads the chat.
            # None on a stopped request, the same as ``reasoning`` above is dropped for one --
            # a stopped answer gets no mark.
            "chat_summary": None if cancelled_rq else result.get("chat_summary"),
            # Plan 92 lane N2: the offer to keep a note, worked out from the question before the AI answered.
            "note_offer": result.get("note_offer"),
            "low_memory": result.get("low_memory"),  # plan 111: a refusal's four numbers, else None
            "rest_missing": rest_missing,
        }
        remember_answered(self._background_state, success)  # plan 110b: only an answer moves the chat's last mode
        self._clear_partial_stream_snapshot()
    slot_id = self._chat_slot_by_request.pop(request_id, None)
    if slot_id is None:
        logger.error(
            "chat_slots: no slot for request_id=%s — assistant turn dropped",
            request_id,
        )
    else:
        # A cancelled request's response_text is overwritten above with the cancel message,
        # so the underlying ask's transparency (whatever it was mid-flight) would describe a
        # reply that was never shown — only attach it for a real terminal answer.
        await chat_turn_recorder.record_assistant_turn(
            self,
            slot_id=slot_id,
            response_text=response_text,
            transparency=None if cancelled_rq else result.get("transparency"),
            app_id=app_id,
            app_name=app_name,
            asked_entity=result.get("strategy_spoiler_asked_entity") or "",
            spoiler_consent=result.get("strategy_spoiler_consent_effective") is True,
            reasoning=None if cancelled_rq else chat_turn_recorder.reasoning_payload_for_chat_slot(result),
            chat_summary="" if cancelled_rq else str(result.get("chat_summary") or ""),
            # Marked when it is not a finished answer, so a chat reopened later does not offer
            # Helpful / Retry on half an answer or an error message.
            outcome="stopped" if cancelled_rq else ("" if success else "failed"),
            auto_pick=self._background_state.get("auto_pick"),
            low_memory=None if cancelled_rq else self._background_state.get("low_memory"),
            rest_missing=rest_missing,
            # Plan 110: the choice buttons go into the chat file with the answer, so a chat reopened
            # after a reload still has them. Only for a finished answer, like the reasoning above.
            strategy_guide_branches=result.get("strategy_guide_branches") if success and not cancelled_rq else None,
        )
    await self._maybe_app_log(
        "ask.background",
        f"background ask {terminal}",
        fields={
            "status": terminal,
            "success": success,
            "ask_mode": ask_mode,
            "app_id": app_id,
            "attachment_count": len(attachments or []),
            "question_len": len(question or ""),
            "elapsed_seconds": result.get("elapsed_seconds", 0),
        },
    )
