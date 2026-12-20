"""Title: Start, watch and stop a question that runs in the background

Purpose: The screen never waits for an answer. It starts a question, gets "started" back at
once, then asks about once a second whether the answer is there yet, and can press Stop. Those
calls are methods of the plugin class in main.py, under the same names and arguments. Each
method there is now a one-line hand-off to the function of the same name here, and these
functions take the plugin object as `self`, so they read and write exactly the fields the
methods did. All of them share one record of the question in flight (`_background_state`), one
task running it (`_background_task`) and one lock that guards both (`_background_lock`).

Used for: get_background_game_ai_status, abort_background_game_ai.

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

import decky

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
