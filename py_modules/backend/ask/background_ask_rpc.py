"""Title: Start, watch and stop a question that runs in the background

Purpose: The screen never waits for an answer. It starts a question, gets "started" back at
once, then asks about once a second whether the answer is there yet, and can press Stop. Those
calls are methods of the plugin class in main.py, under the same names and arguments. Each
method there is a short hand-off to a function here, and these functions take the plugin object
as `self`, so they read and write exactly the fields the methods did. All of them share one
record of the question in flight (`_background_state`), one task running it
(`_background_task`) and one lock that guards both (`_background_lock`).

Used for: start_background_game_ai, get_background_game_ai_status and abort_background_game_ai
(each a method of the plugin the screen calls), and run_background_request, which is the
plugin's `_run_background_request`: the task that start_background_game_ai creates.

Solves: Keeps the bodies of the background question's calls out of main.py, so that file stays
a front door. Nothing here decides which model answers or what the AI is told; that is the
request itself (`game_ai_request.py`).

Does not: Run the question (that is the plugin's `_execute_game_ai_request`, which the task here
calls through the plugin object so that tests can swap it), or own the shape of the state record
(`background_request_state.py`).

How it works: Where `_background_lock` is held, in order of the question's life.

    start_background_game_ai   checks and settings reads happen first, outside the lock. Then
                               one lock block does everything else: refuse if one is running,
                               answer the three local commands, pick the mode, write the pending
                               state, save the user's turn, start the task, write the log lines.
                               It waits for several things inside that block, on purpose: the
                               lock is what keeps a second question out meanwhile.
    run_background_request     the AI runs outside the lock. Then one lock block, with nothing
                               awaited inside it, checks this is still the current question and
                               writes its finished state. Saving the answer into the chat and the
                               log line come after, outside the lock.
    abort_background_game_ai   stops the connection first, outside the lock. Then one lock block
                               cancels the task, writes "cancelled" if the question is still
                               pending, and saves the stopped turn.
    get_background_game_ai_status
                               one lock block, nothing awaited inside it: notice a task that
                               died, then return a copy of the state with the streaming text.

Because the task's finish and Stop both write the end state under the lock, and each checks what
it finds there first, whichever takes the lock second leaves the first one's write alone.

Gotchas: A function here must go on reading the lock and the state through `self`. Copying
either into a local variable, or into a second object, would let a Stop and a finish both
believe they won.
"""

import asyncio
import threading
import time
from typing import Any, Optional

import decky

from backend.answer.transparency_service import build_sanitizer_block_snapshot
from backend.ask.ask_payload import parse_answer_options, parse_ask_payload
from backend.ask.answer_plan import AnswerPlan
from backend.ask.auto_mode_join import remember_answered, resolve_answer_plan
from backend.ask.background_request_state import pending_background_state, setting_offer_state
from backend.ask.game_titles_around import titles_for_ask
from backend.ask.ollama_service import close_stopped_chat_connection
from backend.ask.live_lines_above import ending_mark_of_a_stopped_answer, lines_above, summary_mark_of_a_stopped_answer
from backend.ask.no_models_reply import own_error_message
from backend.ask.stopped_answer_details import details_of_a_stopped_answer, note_model_at_stop
from backend.chats import chat_turn_recorder, question_take_back
from backend.commands.ask_local_commands import detect_local_ask_commands
from backend.core.failure_words import file_error
from backend.commands.input_sanitizer_service import apply_input_sanitizer_lane
from backend.settings.settings_wish_look import plan_a_look, read_setting_offers, stop_settings_wish
from backend.ollama.ollama_urls import HTTPS_NOT_SUPPORTED_MESSAGE, is_https_ollama_address

logger = decky.logger


def _note_not_saved(self, request_id: int, exc: BaseException) -> None:
    """Put a chat write's failure on the status of the question in hand: its name and words, no folder path. The
    screen says it, and keeps the question and the answer instead of rereading the chat's file."""
    logger.error("chat_slots: request_id=%s could not be saved", request_id, exc_info=exc)
    if self._background_state.get("request_id") == request_id:
        self._background_state["save_error"] = file_error(exc.__cause__ or exc)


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
                    "response": own_error_message(exc),
                    "error": own_error_message(exc),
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
    stop_settings_wish()
    note_model_at_stop(self)
    evt = getattr(self, "_abort_current_ollama_chat", None)
    if isinstance(evt, threading.Event):
        evt.set()
        logger.info(
            "abort_background_game_ai: stop requested — closing HTTP read; watching the AI worker (model stays loaded)"
        )

    # Closing the connection is the stop; the model stays loaded. One still being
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
            words = self._cancelled_response_text(rid, "")
            cancel_response = words or "Request cancelled."
            # Before the screen can read "cancelled", so its "Show details" read gets this answer's own.
            details = details_of_a_stopped_answer(self, rid, words)
            summed_up = summary_mark_of_a_stopped_answer(self, rid, words)
            ending_mark = ending_mark_of_a_stopped_answer(self, rid)
            self._background_state = {
                **self._background_state,
                **lines_above(self, rid),
                "status": "cancelled",
                "success": False,
                "response": cancel_response,
                "cancelled": True,
                "completed_at": time.time(),
                "partial_response": None,
                "streaming": False,
                "chat_summary": summed_up or None,
                **({"strategy_spoiler_asked_entity": ending_mark} if ending_mark else {}),
            }
            if isinstance(rid, int):
                slot_id = self._chat_slot_by_request.pop(rid, None)
                if slot_id is not None:
                    try:
                        await chat_turn_recorder.record_assistant_turn(
                            self,
                            slot_id=slot_id,
                            response_text=cancel_response,
                            transparency=details,
                            # The game the cancelled ask was about, off the state dict this
                            # method just rewrote (it spreads the pending state, so `app_id`
                            # from `pending_background_state` survives the cancel).
                            app_id=str(self._background_state.get("app_id") or ""),
                            app_name="", asked_entity=ending_mark,
                            outcome="stopped", auto_pick=self._background_state.get("auto_pick"),
                            answer_plan=self._background_state.get("answer_plan"),
                            chat_summary=summed_up,
                        )
                        self._background_state.pop("save_error", None)  # what was held went in with it
                    except Exception as exc:
                        _note_not_saved(self, rid, exc)
    await self._maybe_app_log("ask.abort", "background ask abort requested")
    return {"ok": True}


async def _end_with_an_offer(self, request_id: int, wish: dict) -> None:
    """Under ``_background_lock``: the look found an offer, so no answer was written. The question leaves its chat
    again, and the status says what to offer."""
    before = self._setting_look.before
    self._chat_slot_by_request.pop(request_id, None)
    chat_gone = await question_take_back.take_question_back(self, before, request_id)
    self._clear_partial_stream_snapshot()
    self._background_state = {
        **setting_offer_state(self._background_state, wish, before.chat_id, chat_gone),
        "completed_at": time.time(),
    }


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
    answer_plan: Optional[AnswerPlan] = None,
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
            answer_plan=answer_plan,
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
        if result.get("setting_offer") and not result.get("cancelled"):
            await _end_with_an_offer(self, request_id, result["setting_offer"])
            return
        cancelled_rq = bool(result.get("cancelled"))
        rest_missing = result.get("rest_missing")  # the answer broke off; kept like a stopped answer, with why
        success = bool(result.get("success", False)) and not cancelled_rq
        response_text = str(result.get("response", "") or "No response text.")
        transparency = None if cancelled_rq else result.get("transparency")
        summed_up = str(result.get("chat_summary") or "")
        if cancelled_rq:
            terminal = "cancelled"
            # The executor returns a transport message ("Request stopped (connection closed).")
            # and drops the text it had already streamed. Whether the user keeps that text must
            # not depend on which of the two cancel paths won the lock.
            words = self._cancelled_response_text(request_id, "")
            response_text = words or "Request cancelled."
            transparency = details_of_a_stopped_answer(self, request_id, words)  # a Stop, or a break
            summed_up = summary_mark_of_a_stopped_answer(self, request_id, words)
        elif success:
            terminal = "completed"
        else:
            terminal = "failed"
        self._background_state = {
            **self._background_state,
            **lines_above(self, request_id),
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
            # The whole reasoning (capped, end kept), the whole seconds from the
            # first thinking chunk to the first answer chunk, and a token estimate -- "" / null
            # / 0 on a turn with no thinking, the same shape ``new_background_state`` defaults.
            "reasoning_text": str(result.get("reasoning_text") or ""),
            "reasoning_seconds": result.get("reasoning_seconds"),
            "reasoning_tokens": int(result.get("reasoning_tokens") or 0),
            # Whether this answer summed the chat up first, so the screen can
            # paint the note or the warning line from the state before it reloads the chat.
            # A stopped answer that kept words keeps it too, so its line does not go at the Stop.
            "chat_summary": summed_up or None,
            # The offer to keep a note, worked out from the question before the AI answered.
            "note_offer": result.get("note_offer"),
            "low_memory": result.get("low_memory"),  # a refusal's four numbers, else None
            "rest_missing": rest_missing,
        }
        remember_answered(self._background_state, success)  # only an answer moves the chat's last mode
        self._clear_partial_stream_snapshot()
        # Saved before the lock is let go, so the first status that says "finished" also says whether
        # the answer is in a chat, and which one it is there: the watch behind the pop-up reads that one and
        # no other.
        turn_id = ""
        slot_id = self._chat_slot_by_request.pop(request_id, None)
        if slot_id is None:
            logger.error(
                "chat_slots: no slot for request_id=%s — assistant turn dropped",
                request_id,
            )
        else:
            try:
                # A stopped answer carries the record of its own stop (none when it kept no words), never the
                # unfinished request's: that one describes a reply that was never shown.
                turn_id = await chat_turn_recorder.record_assistant_turn(
                    self,
                    slot_id=slot_id,
                    response_text=response_text,
                    transparency=transparency,
                    app_id=app_id,
                    app_name=app_name,
                    asked_entity=result.get("strategy_spoiler_asked_entity") or "",
                    spoiler_consent=result.get("strategy_spoiler_consent_effective") is True,
                    reasoning=None if cancelled_rq else chat_turn_recorder.reasoning_payload_for_chat_slot(result),
                    chat_summary=summed_up,
                    # Marked when it is not a finished answer, so a chat reopened later does not offer
                    # Helpful / Retry on half an answer or an error message.
                    outcome="stopped" if cancelled_rq else ("" if success else "failed"),
                    auto_pick=self._background_state.get("auto_pick"),
                    answer_plan=self._background_state.get("answer_plan"),
                    low_memory=None if cancelled_rq else self._background_state.get("low_memory"),
                    rest_missing=rest_missing,
                    # The choice buttons go into the chat file with the answer, so a chat reopened
                    # after a reload still has them. Only for a finished answer, like the reasoning above.
                    strategy_guide_branches=result.get("strategy_guide_branches") if success and not cancelled_rq else None,
                )
                self._background_state.pop("save_error", None)  # what was held went in with it
            except Exception as exc:  # the answer stays on screen; it is only not called kept
                _note_not_saved(self, request_id, exc)
        self._background_state = {**self._background_state, "kept_in_chat": bool(turn_id), "turn_id": turn_id or None}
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


async def start_background_game_ai(self, question: Any = "", PcIp: str = ""):
    """Feature: Background Ask submit. Input: question payload + PcIp. Output: start ack or busy/error."""

    logger.info("start_background_game_ai: RPC entry (arg type=%s)", type(question).__name__)
    (
        parsed_question,
        pc_ip,
        app_id,
        app_name,
        attachments,
        ask_mode,
        spoiler_consent,
        strategy_checklist_state,
        reply_followup,
    ) = parse_ask_payload(question, PcIp)
    app_context = "active" if app_id else "none"
    if not parsed_question:
        return {
            "accepted": False,
            "status": "invalid",
            **self._reject_ask_request("Question is required.", app_id=app_id),
        }
    local_kinds = detect_local_ask_commands(parsed_question)
    has_local_command = local_kinds.any
    if not pc_ip and not has_local_command:
        return {
            "accepted": False,
            "status": "invalid",
            **self._reject_ask_request("PC IP Address is required.", app_id=app_id),
        }
    if not has_local_command and is_https_ollama_address(pc_ip):
        logger.info("start_background_game_ai: rejected (https Ollama address)")
        return {
            "accepted": False,
            "status": "invalid",
            **self._reject_ask_request(HTTPS_NOT_SUPPORTED_MESSAGE, app_id=app_id),
        }

    pre_settings: Optional[dict] = None
    if not has_local_command:
        pre_settings = await self.load_settings()
        if not bool(pre_settings.get("input_sanitizer_user_disabled")):
            pre_lane = apply_input_sanitizer_lane(parsed_question, False)
            if pre_lane.action == "block":
                um = str(pre_lane.user_message or "")
                await self._persist_input_transparency(
                    build_sanitizer_block_snapshot(
                        raw_question=parsed_question,
                        sanitizer_action=str(pre_lane.action),
                        sanitizer_reason_codes=list(pre_lane.reason_codes),
                        text_after_sanitizer=str(pre_lane.text or ""),
                        final_response=um,
                        app_id=app_id,
                        app_name=app_name,
                        pc_ip=pc_ip,
                        elapsed_seconds=0.0,
                    )
                )
                return {
                    "accepted": False,
                    "status": "blocked",
                    "success": False,
                    "response": um,
                    "app_id": app_id,
                    "app_context": app_context,
                    "applied": None,
                    "elapsed_seconds": 0.0,
                }

    # Loaded outside the lock: the accept path composes the opening thinking blurb, and a disk
    # read while holding _background_lock would stall a concurrent Cancel.
    if pre_settings is None:
        pre_settings = await self.load_settings()
    # Parsed once here (rather than only later on the normal path) so the local-command
    # branches can persist to the same active slot before they return.
    chat_slot_id = chat_turn_recorder.parse_chat_slot_id(question)

    async with self._background_lock:
        if (
            self._background_state.get("status") == "pending"
            and self._background_task is not None
            and not self._background_task.done()
        ):
            state = dict(self._background_state)
            return {
                "accepted": False,
                "status": "busy",
                "request_id": state.get("request_id"),
                "app_id": state.get("app_id", ""),
                "app_context": state.get("app_context", "none"),
                "response": "A request is already in progress.",
            }

        stop_settings_wish()  # no question is in flight: a look still running is nobody's
        lingering = self._background_task
        if lingering is not None and not lingering.done():
            lingering.cancel()
        self._background_task = None

        if local_kinds.sanitizer:
            handled = await self._try_handle_sanitizer_keyword_command(parsed_question, app_id)
            if handled is not None:
                resp = str(handled.get("response", ""))
                return await self._finalize_immediate_background_local_command(
                    parsed_question=parsed_question,
                    resp=resp,
                    app_id=app_id,
                    app_name=app_name,
                    pc_ip=pc_ip,
                    app_context=app_context,
                    transparency_route="sanitizer_command",
                    sanitizer_action="command",
                    sanitizer_reason_codes=[],
                    state_question="",
                    meta="sanitizer_keyword",
                    chat_slot_id=chat_slot_id,
                )

        if local_kinds.shortcut:
            handled = await self._try_handle_shortcut_setup_command(parsed_question, app_id)
            if handled is not None:
                resp = str(handled.get("response", ""))
                variant = handled.get("shortcut_setup")
                return await self._finalize_immediate_background_local_command(
                    parsed_question=parsed_question,
                    resp=resp,
                    app_id=app_id,
                    app_name=app_name,
                    pc_ip=pc_ip,
                    app_context=app_context,
                    transparency_route="shortcut_setup",
                    sanitizer_action="pass",
                    sanitizer_reason_codes=[],
                    state_question=parsed_question,
                    meta="shortcut_setup",
                    chat_slot_id=chat_slot_id,
                    shortcut_setup_for_state=variant,
                    shortcut_setup_for_response=variant,
                )

        if local_kinds.note:
            handled_n = await self._try_handle_note_command(parsed_question, app_id, app_name, chat_slot_id)
            if handled_n is not None:
                return await self._finalize_immediate_background_local_command(
                    parsed_question=parsed_question, resp=str(handled_n.get("response", "")), app_id=app_id,
                    app_name=app_name, pc_ip=pc_ip, app_context=app_context, transparency_route="note_command",
                    sanitizer_action="pass", sanitizer_reason_codes=[], state_question=parsed_question,
                    meta="note_command", chat_slot_id=chat_slot_id, shortcut_setup_for_state=None,
                    note_offer=handled_n.get("note_offer"),
                )

        # Auto or Quick becomes one plan for this answer here, before anything reads the mode
        # ("auto" included). A screen that sends none of the three gets no plan, and today's choice.
        # An achievement's name is only a name: "Pit Boss" is no boss question and "Crash Test" no crash.
        achievement = parse_answer_options(question).achievement
        picked_from = "How do I get this achievement?" if achievement else parsed_question
        ask_mode, auto_pick, answer_plan = resolve_answer_plan(
            question, picked_from, ask_mode, pre_settings, game_in_context=bool(app_id or app_name),
            titles=titles_for_ask(self, pre_settings, app_name, chat_slot_id),
        )
        self._background_request_seq += 1
        request_id = self._background_request_seq
        self._reset_partial_stream_snapshot(request_id)
        opening_blurb, roleplay_meta = self._compose_opening_thinking_blurb(
            request_id,
            parsed_question,
            app_name=app_name,
            attachment_count=len(attachments or []),
            ask_mode=ask_mode,
            settings=pre_settings,
        )
        self._publish_thinking_phase(request_id, opening_blurb)
        self._background_state = pending_background_state(
            request_id=request_id,
            question=parsed_question,
            app_id=app_id,
            app_context=app_context,
            started_at=time.time(),
            chat_slot_id=chat_slot_id or None,
            app_name=app_name,
            ask_mode=ask_mode,
            auto_pick=auto_pick,
        )
        if answer_plan is not None:  # for the screen, the chat file and the next follow-up
            self._background_state["answer_plan"] = answer_plan.as_dict()
        if achievement:  # read back by the question function
            self._background_state["achievement"] = achievement
        # The same friendly caption the saved turn header already shows
        # (e.g. a branch pick's "I'm at: …", not the "[Strategy follow-up] I'm at: …" it
        # actually sends) -- read once here and handed to the background task too, so the
        # live progress line and Show details agree with what got saved.
        display_question_text = chat_turn_recorder.parse_chat_slot_display_question(question)
        # The look before the answer: only for a plain typed question, and only where it could be taken back.
        chat_is_new = question_take_back.made_for(self, chat_slot_id, parsed_question)
        plain = not attachments and not reply_followup and not achievement
        look = plan_a_look(request_id, parsed_question, read_setting_offers(question)) if plain else None
        if look is not None:
            look.before = await question_take_back.note_chat_before(self, chat_slot_id, chat_is_new)
        self._setting_look = look if look is not None and look.before is not None else None
        try:  # with no chat ("", a new chat that could not be made) the question is held for the one made later
            await chat_turn_recorder.record_user_turn(
                self,
                slot_id=chat_slot_id,
                question=parsed_question,
                request_id=request_id,
                attachments=attachments,
                app_id=app_id,
                app_name=app_name,
                display_question=display_question_text,
            )
        except Exception as exc:  # asked all the same; the screen says it is not saved
            _note_not_saved(self, request_id, exc)
            self._setting_look = None
        self._chat_slot_by_request[request_id] = chat_slot_id
        self._background_task = asyncio.create_task(
            self._run_background_request(
                request_id,
                parsed_question,
                pc_ip,
                app_id,
                app_name,
                attachments=attachments,
                ask_mode=ask_mode,
                spoiler_consent=spoiler_consent,
                strategy_checklist_state=strategy_checklist_state,
                reply_followup=reply_followup,
                roleplay_meta=roleplay_meta,
                question_for_display=display_question_text,
                answer_plan=answer_plan,
            )
        )
        await self._maybe_app_log(
            "ask.start",
            "background ask pending",
            fields={
                "status": "pending",
                "ask_mode": ask_mode,
                "app_id": app_id,
                "attachment_count": len(attachments or []),
                "question_len": len(parsed_question or ""),
            },
        )
        await self._maybe_app_log(
            "ask.rpc",
            "RPC start_background_game_ai",
            level="verbose",
            fields={
                "ask_mode": ask_mode,
                "app_id": app_id,
                "attachment_count": len(attachments or []),
                "question_len": len(parsed_question or ""),
            },
        )

    return {
        "accepted": True,
        "status": "pending",
        "request_id": request_id,
        "app_id": app_id,
        "app_context": app_context,
        "response": "Thinking...",
        # The client renders this and never composes its own. Returning it here rather than
        # waiting for the first status poll is what lets composeThinkingBlurb.ts go away.
        "thinking_summary": opening_blurb,
        "ask_mode": ask_mode, "auto_pick": auto_pick,  # the mode it runs in (never "auto") and why
    }
