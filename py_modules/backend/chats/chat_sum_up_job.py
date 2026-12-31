"""Title: The "Sum up this chat" button's own job

Purpose: The Session tab's *Sum up this chat* button runs the exact same summary an
ordinary question would trigger on its own once a chat has outgrown its room, but on
demand and with no question attached. This file is that job: the RPC body behind
``Plugin.sum_up_chat_slot``, and the background task it starts.
Used for: called once, from ``main.py``'s ``sum_up_chat_slot`` (a one-line hand-off), when
the person presses the button.
Solves: The button takes the same one-question-at-a-time slot an Ask does -- greyed out
while an answer is being written, stopped by the same Stop -- and must save no turn and
paint no answer when it finishes. Keeping that shape here, alongside ``chat_slot_rpc.py``'s
other chat-slot bodies, keeps ``main.py`` to the one-line hand-off every other RPC method
already gets.
Does not: Decide whether a chat has outgrown its room or write the summary itself -- both
are ``chat_summary_service.py``, which this file only calls. Does not remember which AI
server to use: only the screen does (its own saved address, the same one every Ask sends as
``PcIp``), so the button sends it with the chat id -- blank means the Deck's own server.
"""

from __future__ import annotations

import asyncio
import threading
import time
from typing import Any, Optional

import decky

from backend.ollama.ollama_urls import HTTPS_NOT_SUPPORTED_MESSAGE, is_https_ollama_address, normalize_ollama_base
from backend.chats import chat_turn_recorder
from backend.settings.settings_wish_look import stop_settings_wish
from backend.ask.ask_payload import DEFAULT_ASK_MODE, VALID_ASK_MODES
from backend.settings.settings_service import sanitize_ask_mode
from backend.ask.background_request_state import pending_background_state
from backend.core.failure_words import real_error
from backend.chats.chat_slot_service import load_slot as chat_load_slot
from backend.chats.chat_summary_service import (
    SummaryPlan,
    last_memory_allowance_tokens,
    plan_summary,
    write_chat_summary,
)
from backend.chats.chat_summary_title import title_to_second_guess
from backend.ollama.local_ollama_setup_service import (
    is_loopback_ollama_host,
    list_installed_ollama_tags,
    probe_ollama_http_ok,
    recover_loopback_ollama_listening,
)
from backend.ask.ollama_ask_extras import resolve_ask_model_routing
from backend.prompts.reply_language_service import resolve_effective_reply_language
from backend.ollama.ollama_keep_alive_rule import effective_keep_alive
from backend.ollama.ollama_memory_guard import memory_short_for_sum_up
from backend.ollama.token_accounting_service import choose_window_tokens, known_window_tokens

logger = decky.logger

# Drawn under the button when the call did not produce a summary --
# never appended to a saved answer, since there is no answer here to append it to.
SUM_UP_FAILURE_LINE = "Couldn't sum up the chat this time."


def chat_can_sum_up(chat: dict) -> bool:
    """Whether the button would do anything right now, for the chat's own screen payload
    Uses the model named in the chat's own previous summary, if it has
    one -- the best guess of which model would run it again -- else ``plan_summary``'s own
    "nothing planned yet" fallback allowance, the same one a chat with no summary at all
    gets. No network call: this rides on every chat-slot payload, so it has to stay cheap.
    """
    model_name = str((chat.get("summary") or {}).get("model") or "")
    allowance = last_memory_allowance_tokens(model_name)
    plan = plan_summary(chat, memory_allowance_tokens=allowance, model_name=model_name)
    return plan.needed


def _pick_model_and_window(settings: dict, pc_ip: str = "") -> tuple[str, int, str]:
    """The model this job would use, and the room it would ask for -- the same routing
    ``run_ask_ollama`` does for an ordinary text-only question (``resolve_ask_model_routing``,
    text only, no images -- routing does not otherwise depend on Speed vs Strategy), against
    the same AI server an Ask would use: ``pc_ip`` is the address the screen sends with every
    question, blank for the Deck's own server.
    """
    ollama_host, _, ollama_base = normalize_ollama_base(pc_ip)
    if is_loopback_ollama_host(ollama_host) and not probe_ollama_http_ok(ollama_base):
        recover_loopback_ollama_listening(logger.info)
    installed_tags = list_installed_ollama_tags(ollama_base)
    models_to_try, *_rest = resolve_ask_model_routing(
        requires_vision=False,
        settings=settings,
        installed_tags=installed_tags,
        preferred_model=None,
        attachment_warnings=[],
        attachment_errors=[],
        prepared_image_count=0,
    )
    model_name = models_to_try[0] if models_to_try else ""
    window_tokens = choose_window_tokens(ollama_base, model_name, logger=logger) if model_name else 0
    if window_tokens <= 0:
        window_tokens = known_window_tokens(ollama_base, model_name)
    return model_name, window_tokens, f"{ollama_base}/api/chat"


async def sum_up_chat_slot(plugin: Any, slot_id: str = "", pc_ip: str = "") -> dict:
    """The body behind ``Plugin.sum_up_chat_slot`` -- see this module's own doc comment."""
    stop_settings_wish()
    sid = str(slot_id or "").strip()
    if not sid:
        return {"accepted": False, "status": "invalid"}
    if is_https_ollama_address(str(pc_ip or "")):
        # Never sent as plain http behind the person's back.
        return {"accepted": False, "status": "invalid", "error": HTTPS_NOT_SUPPORTED_MESSAGE}

    settings_dir = plugin._chat_slots_settings_dir()

    def _load() -> Optional[dict]:
        return chat_load_slot(settings_dir, sid, logger)

    chat = await asyncio.to_thread(_load)
    if chat is None:
        return {"accepted": False, "status": "invalid"}

    # Settings and model routing happen here, before the lock -- the same reason
    # start_background_game_ai loads its own settings before taking _background_lock: a
    # network round-trip while holding it would stall a concurrent Stop.
    settings = await plugin.load_settings()
    model_name, window_tokens, url = _pick_model_and_window(settings, str(pc_ip or "").strip())
    allowance = last_memory_allowance_tokens(model_name)
    plan: SummaryPlan = plan_summary(chat, memory_allowance_tokens=allowance, model_name=model_name)
    if plan.needed and await memory_short_for_sum_up(url, model_name):  # no room to load the AI
        return {"accepted": False, "status": "low_memory"}
    keep_alive = effective_keep_alive(settings.get("ollama_keep_alive"), url, source="chat sum-up")
    reply_language = resolve_effective_reply_language(settings.get("reply_language"))
    # The panel's saved mode may be "auto", which is not a way of answering; with no
    # question for Auto to read, the job's progress line is worded as for Speed, the default.
    ask_mode = sanitize_ask_mode(settings.get("ask_mode"), VALID_ASK_MODES, DEFAULT_ASK_MODE)
    app_name = str(chat.get("origin_app_name") or "")
    app_id = str(chat.get("origin_app_id") or "")

    async with plugin._background_lock:
        if (
            plugin._background_state.get("status") == "pending"
            and plugin._background_task is not None
            and not plugin._background_task.done()
        ):
            state = dict(plugin._background_state)
            return {
                "accepted": False,
                "status": "busy",
                "request_id": state.get("request_id"),
            }

        if not plan.needed:
            return {"accepted": False, "status": "nothing_to_do"}

        plugin._background_request_seq += 1
        request_id = plugin._background_request_seq
        plugin._reset_partial_stream_snapshot(request_id)
        plugin._publish_thinking_phase_key(
            request_id, "summing_up", app_name=app_name, ask_mode=ask_mode, question=""
        )
        plugin._background_state = pending_background_state(
            request_id=request_id,
            question="",
            app_id=app_id,
            app_context="none",
            started_at=time.time(),
            chat_slot_id=sid,
            app_name=app_name,
            kind="sum_up",
        )
        # Deliberately NOT added to plugin._chat_slot_by_request: that map is what
        # abort_background_game_ai reads to decide whether a Stop should record a "Request
        # cancelled." turn, and this job saves no turn at all, cancelled or not.
        plugin._background_task = asyncio.create_task(
            _run_sum_up_job(
                plugin,
                request_id=request_id,
                slot_id=sid,
                chat=chat,
                plan=plan,
                model_name=model_name,
                url=url,
                keep_alive=keep_alive,
                reply_language=reply_language,
                window_tokens=window_tokens,
            )
        )
        return {"accepted": True, "status": "pending", "request_id": request_id}


async def _run_sum_up_job(
    plugin: Any,
    *,
    request_id: int,
    slot_id: str,
    chat: dict,
    plan: SummaryPlan,
    model_name: str,
    url: str,
    keep_alive: str,
    reply_language: str,
    window_tokens: int,
) -> None:
    """Run the summary call and publish its terminal state. Mirrors ``main._run_background_
    request``'s own shape: the same guard against overwriting a state a Stop already
    rewrote, and the same defensive ``CancelledError`` catch."""
    try:
        outcome = await write_chat_summary(
            plugin,
            chat=chat,
            plan=plan,
            model_name=model_name,
            url=url,
            keep_alive=keep_alive,
            window_tokens=window_tokens,
            reply_language=reply_language,
            request_id=request_id,
            title_offer_for=title_to_second_guess(chat),
        )
    except asyncio.CancelledError:
        return
    bg_abort = getattr(plugin, "_abort_current_ollama_chat", None)
    if isinstance(bg_abort, threading.Event):
        bg_abort.clear()
    async with plugin._background_lock:
        active_request_id = plugin._background_state.get("request_id")
        if active_request_id != request_id:
            return
        if plugin._background_state.get("status") != "pending":
            # A Stop already rewrote this to "cancelled" -- leave it exactly as Stop left it.
            return
        if outcome.status == "stopped":
            # The call itself saw the Stop (it can win the race against Stop's own rewrite of the
            # state). That is a Stop, not a failure: no error line under the button, no summary.
            plugin._background_state = {
                **plugin._background_state,
                "status": "cancelled",
                "success": False,
                "response": "Request cancelled.",
                "cancelled": True,
                "completed_at": time.time(),
                "partial_response": None,
                "streaming": False,
            }
        elif outcome.status == "written" and outcome.summary is not None:
            await chat_turn_recorder.save_chat_summary(plugin, slot_id, outcome.summary)
            plugin._background_state = {
                **plugin._background_state,
                "status": "completed",
                "success": True,
                "response": "",
                "elapsed_seconds": round(outcome.seconds, 2),
                "completed_at": time.time(),
                "partial_response": None,
                "streaming": False,
            }
        else:
            # "error" is the real error, for the pop-up to show under its plain words: the small line under
            # the call's own plain words, else what failed_call named (a time limit, an empty reply).
            _, _, small = outcome.error.partition("\n\n")
            plugin._background_state = {
                **plugin._background_state,
                "status": "failed",
                "success": False,
                "response": SUM_UP_FAILURE_LINE,
                "error": real_error(small or outcome.detail or outcome.error),
                "elapsed_seconds": round(outcome.seconds, 2),
                "completed_at": time.time(),
                "partial_response": None,
                "streaming": False,
            }
        plugin._clear_partial_stream_snapshot()
