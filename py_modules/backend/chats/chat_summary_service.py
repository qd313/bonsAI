"""Title: Summing a chat up before it outgrows its room

Purpose: A saved chat keeps its newest 200 questions and answers, but only a slice of that
fits in front of the next question -- the rest was simply left behind, silently, and a long
chat's follow-up could lose the very thing it was asking about. This file is what runs just
before an answer, in the moment the chat would otherwise outgrow the room its memory is
given: it decides whether a fresh summary is needed, and if so it asks the model itself,
thinking off, for a short plain-language summary of everything except the newest few turns.
Used for: called from ``ollama_ask_service.run_ask_ollama`` once a chat is known, and later
by the Session tab's own *Sum up this chat* button, which runs the exact same call on
demand instead of waiting for the next question.
Solves: without this, a chat someone kept using for an hour would quietly answer follow-ups
as if the last ten minutes were all that ever happened, with nothing on screen explaining
why. Measured on the Deck (workshop:test-evidence/plan68-GATE-01.json): worst case with a game
running and a cold model, 39.6 seconds -- well inside the 120-second limit this file holds
the call to.
Does not: build the chat's own word-for-word memory that goes in front of an ordinary
question -- that is ``chat_memory_service.py``, which this file also calls to line up its
own request the same way. Does not save anything to disk; the caller does that, and only
once the call has actually returned (a Stop must save nothing).

How it works:
 1. ``plan_summary()`` decides, from the chat alone, whether today's ordinary memory would
    leave anything out once the chat's own summary already covers what it covers -- that is
    what "outgrown its room" means. If not, nothing else here runs.
 2. When it is needed, the newest turns are set aside to stay word for word (as many as fit
    in half the memory allowance, never fewer than the newest two questions and answers),
    and everything older than that is what the summary will cover.
 3. The turns to cover are capped to what the summarizer can read in one request
    (``SUMMARY_INPUT_CAP_TOKENS``) -- on a chat too long to read in one pass, the oldest part
    of what would have been covered is left for a later summary instead, and counted rather
    than silently dropped.
 4. ``write_chat_summary()`` builds the request -- the previous summary, if any, folded in
    ahead of what was said since -- and makes the one streamed call, the same one the answer
    itself uses, with thinking off and a hard overall time limit enforced by closing the
    connection out from under it if the model is still going at 120 seconds.
 5. The reply is cleaned (a hidden-note fence or status tag taken out, a plain fence round the
    notes unwrapped and kept, capped at 2,000 characters) and
    handed back as a plain dict the caller saves. Nothing is saved here.
 6. For a chat whose title the person did not type, the same request also asks whether the title
    still fits (``chat_summary_title.py``); a better title the AI suggests rides in the summary
    as ``suggested_title``, never applied -- the summary card asks the person.
"""

from __future__ import annotations

import asyncio
import functools
import re
import threading
import time
from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Optional

import decky

from backend.chats import chat_turn_recorder
from backend.chats.chat_memory_service import (
    build_memory_lines,
    plan_and_build_chat_memory,
)
from backend.chats.chat_slot_service import MAX_SUMMARY_TEXT_LEN, load_slot as chat_load_slot
from backend.chats.chat_summary_plan import (  # noqa: F401 -- re-exported for the callers and tests
    MIN_KEPT_TURNS,
    SUMMARY_INPUT_CAP_TOKENS,
    SummaryPlan,
    plan_summary,
)
from backend.chats.chat_summary_failure import REASON_TIMED_OUT, explain_failed_call, failed_mark
from backend.chats.chat_summary_spoiler_chance import (
    rate_summary_spoiler_chance,
    title_names_a_hidden_boss,
    turns_without_listed_names,
)
from backend.chats.chat_summary_tidy import known_games_of_chat, tidy_summary_text
from backend.chats.chat_summary_title import (
    clean_suggested_title,
    newest_questions_block,
    split_title_line,
    title_instruction,
    title_to_second_guess,
)
from backend.chats.chat_turn_game import games_summed_up, library_title_lookup as _library_title_lookup
from backend.ask.ollama_chat_stream import _stream_ollama_chat_once
from backend.ask.ollama_stop_service import close_chat_response_without_waiting, record_chat_socket
from backend.core.abort_blocked_read import shut_socket
from backend.ask.ollama_window_fit import ollama_base_from_chat_url
from backend.prompts.reply_style_blocks import build_reply_language_block
from backend.ollama.token_accounting_service import estimate_tokens_from_chars

logger = decky.logger

# Measured on the Deck (workshop:test-evidence/plan68-GATE-01.json): the worst run with a game
# running and a cold model start took 39.6 seconds. The limit is three times the worst measured,
# never under 60 -- 120 comfortably covers a slower Deck.
SUMMARY_TIME_LIMIT_SECONDS = 120


# A summary that has nothing to build from yet (a brand new chat, or an allowance of zero) has no
# real room to grow into either -- this is only the fallback used before any real Ask has planned
# a memory for this model this session. See ``last_memory_allowance_tokens`` below.
DEFAULT_MEMORY_ALLOWANCE_TOKENS = 2000

# Wording settled by a desk test (workshop:planning/68-chat-sums-itself-up.md Appendix A):
# an earlier draft that asked for "one fact per line" made the model list every question asked and
# ran into the 400-token cap (47 seconds). This wording reliably stops itself at 50-85 words. Do
# not change it without re-running the desk test.
SUMMARY_INSTRUCTION = (
    "You keep notes for a game helper. Sum up this conversation for the helper's own memory, in "
    "at most 10 short plain lines: the game or games, where the player is, what is done, what "
    "they are stuck on now, and anything the player asked for about how to answer. Group similar "
    "questions into one line. Newer topics matter more than older ones. Leave out the helper's "
    "own tone of voice. No headings, no bold. Where the text says a hidden note was here, do not "
    "guess what it was."
)


# A fenced block: an optional one-word tag (only when it ends its line), then what is inside.
_FENCE_RE = re.compile(r"```(?:([A-Za-z][\w+.-]*)[ \t]*(?=\n))?\n?(.*?)```", re.DOTALL)
# Tags a small model puts on a fence round its own notes. Any other tag (the plugin's own
# ``bonsai-spoiler`` and the like) marks a hidden block, which is taken out with what is in it.
_PLAIN_FENCE_TAGS = frozenset({"text", "txt", "plain", "plaintext", "markdown", "md"})
_BONSAI_STATUS_TAG_RE = re.compile(r"</?bonsai-status[^>]*>", re.IGNORECASE)

# Remembered per model, from the most recent real Ask's own memory plan (plan_prompt_budget's
# memory_tokens). Process lifetime is exactly plugin-session lifetime -- a stale entry only means
# the button's "does the whole chat still fit" check uses last session's number for one moment
# before the next real Ask corrects it. Tests MUST call reset_last_memory_allowance() in setUp.
_LAST_MEMORY_ALLOWANCE_BY_MODEL: dict[str, int] = {}


def note_memory_allowance_tokens(model_name: str, allowance_tokens: int) -> None:
    """Remember how much room the most recent real Ask's memory was actually given.

    Called from the wiring in ``ollama_ask_service.run_ask_ollama`` after it has planned an
    ordinary question's memory. The *Sum up this chat* button has no Ask of its own in
    flight when it needs to decide whether it should be greyed out, so it reads this instead of
    planning a fresh one.
    """
    model = str(model_name or "").strip()
    tokens = int(allowance_tokens or 0)
    if model and tokens > 0:
        _LAST_MEMORY_ALLOWANCE_BY_MODEL[model] = tokens


def last_memory_allowance_tokens(model_name: str) -> int:
    """The most recently seen real memory allowance for this model, or a fallback estimate."""
    return _LAST_MEMORY_ALLOWANCE_BY_MODEL.get(
        str(model_name or "").strip(), DEFAULT_MEMORY_ALLOWANCE_TOKENS
    )


def reset_last_memory_allowance() -> None:
    """Test-only: forget every remembered allowance so suites do not depend on run order."""
    _LAST_MEMORY_ALLOWANCE_BY_MODEL.clear()


@dataclass
class SummaryOutcome:
    """What actually happened when a summary call was made."""

    status: str  # "written" | "failed" | "timed_out" | "stopped"
    summary: Optional[dict]
    seconds: float
    error: str
    # Why a call that gave no summary ended (``chat_summary_failure``): a short code, and one line
    # with the server's own words. Blank for a written or a stopped summary.
    reason: str = ""
    detail: str = ""


def _summary_request_messages(
    plan: SummaryPlan, model_name: str, reply_language: str, title_offer_for: str = ""
) -> list[dict]:
    """The two messages sent to the model, built from the same line format the chat's ordinary
    memory uses (``chat_memory_service.build_memory_lines``) rather than a second formatter.

    ``title_offer_for`` (the chat's current title, blank when it may not be second-guessed) adds
    the title question to the instruction and the player's newest questions to the request."""
    told = turns_without_listed_names([*plan.covered_turns, *plan.kept_turns])[: len(plan.covered_turns)]
    lines, *_rest = build_memory_lines(told, 10**9, model_name)
    body = "\n".join(lines)
    previous_text = str((plan.previous or {}).get("text") or "").strip()
    system = SUMMARY_INSTRUCTION
    extra = ""
    if title_offer_for:
        system += " " + title_instruction(title_offer_for)
        newest = newest_questions_block(list(plan.covered_turns) + list(plan.kept_turns))
        extra = f"{newest}\n\n" if newest else ""
    if previous_text:
        user = (
            f"Notes from earlier in this chat:\n{previous_text}\n\n"
            f"What was said since, oldest first:\n{body}\n\n{extra}Write the notes now."
        )
    else:
        user = f"The conversation so far, oldest first:\n{body}\n\n{extra}Write the notes now."
    system += build_reply_language_block(reply_language)
    return [
        {"role": "system", "content": system},
        {"role": "user", "content": user},
    ]


def _unwrap_plain_fence(match: "re.Match[str]") -> str:
    """What a fenced block leaves behind: its notes when the fence is a plain one (no tag, or a
    tag like ``text``), nothing when it is a hidden block. A model that wraps its whole summary
    in a plain fence must not have the summary taken out with the fence: the call would then
    be counted as an empty reply."""
    tag = str(match.group(1) or "").lower()
    if tag and tag not in _PLAIN_FENCE_TAGS:
        return ""
    return match.group(2)


def _clean_summary_text(raw: str) -> str:
    """Strip, drop any fence or status tag the model wrote, and cap at the length the chat file
    accepts. An empty result is the caller's cue to treat the call as failed."""
    text = str(raw or "")
    text = _FENCE_RE.sub(_unwrap_plain_fence, text)
    text = _BONSAI_STATUS_TAG_RE.sub("", text)
    text = text.replace("```", "")
    return text.strip()[:MAX_SUMMARY_TEXT_LEN]


async def _tidy_written_text(plugin: Any, cleaned: str, *, chat: dict, plan: SummaryPlan,
                             reply_language: str) -> str:
    """The model's reply with its odd lines taken out (``chat_summary_tidy``). English only: the
    empty-answer phrases and the Game label the guard knows are English wording, so a summary
    written in another language is saved exactly as the model wrote it."""
    if str(reply_language or "english").strip().lower() not in ("", "english"):
        return cleaned
    lookup = await _library_title_lookup(plugin)
    return tidy_summary_text(
        cleaned,
        known_games=known_games_of_chat(chat, plan.covered_turns),
        library_title=lookup,
    )[:MAX_SUMMARY_TEXT_LEN]


async def write_chat_summary(
    plugin: Any,
    *,
    chat: dict,
    plan: SummaryPlan,
    model_name: str,
    url: str,
    keep_alive: str,
    window_tokens: int,
    reply_language: str,
    request_id: Optional[int],
    title_offer_for: str = "",
) -> SummaryOutcome:
    """Make the one streamed call that sums up ``plan.covered_turns``. Saves nothing -- the
    caller saves the returned summary, and only once this has actually returned.

    ``title_offer_for`` is the chat's current title when the chat may be offered a fresher one
    (``chat_summary_title.title_to_second_guess``), else blank: the same call then also asks
    whether that title still fits, and a suggestion rides back inside the summary."""
    started = time.time()
    messages = _summary_request_messages(plan, model_name, reply_language, title_offer_for)
    input_tokens = estimate_tokens_from_chars(
        sum(len(str(m.get("content") or "")) for m in messages), model_name
    )

    # The stop-flag trap: after a Stop the flag stays raised
    # until the next call lowers it. A summary that ran first without doing this would stop
    # itself the instant it started, every time the previous question had been stopped.
    abort_evt = getattr(plugin, "_abort_current_ollama_chat", None)
    if isinstance(abort_evt, threading.Event):
        abort_evt.clear()

    deadline_hit = threading.Event()

    def _cancel_requested() -> bool:
        if deadline_hit.is_set():
            return True
        check = getattr(plugin, "_abort_ollama_chat_check", None)
        return bool(check and check())

    def _on_opened(resp: Any) -> None:
        plugin._active_ollama_chat_http_response = resp
        ev = getattr(plugin, "_chat_resp_ready_evt", None)
        if isinstance(ev, threading.Event):
            ev.set()

    def _on_done() -> None:
        plugin._active_ollama_chat_http_response = None

    this_call_evt = threading.Event()
    plugin._chat_resp_ready_evt = this_call_evt
    plugin._active_ollama_chat_pc_ip = ollama_base_from_chat_url(url)
    plugin._active_ollama_chat_model = str(model_name)

    def _on_deadline() -> None:
        deadline_hit.set()
        resp = getattr(plugin, "_active_ollama_chat_http_response", None)
        if resp is not None:
            # Shut the socket first (wakes a read stuck on a stalled reply), close on a small thread:
            # a plain close waits on the reader's lock, so the time limit would wait for the read.
            own_sock = None
            if getattr(plugin, "_chat_resp_ready_evt", None) is this_call_evt:
                own_sock = getattr(plugin, "_active_ollama_chat_socket", None)
            close_chat_response_without_waiting(resp, logger, own_sock)
            return
        # No reply yet (the model is still loading): the socket is all there is to wake. Only this
        # call's own, in case a newer question has taken the slot since.
        sock = getattr(plugin, "_active_ollama_chat_socket", None)
        if sock is not None and getattr(plugin, "_chat_resp_ready_evt", None) is this_call_evt:
            shut_socket(sock)

    timer = threading.Timer(SUMMARY_TIME_LIMIT_SECONDS, _on_deadline)
    timer.daemon = True
    timer.start()
    try:
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(
            None,
            functools.partial(
                _stream_ollama_chat_once,
                url,
                model_name,
                messages,
                SUMMARY_TIME_LIMIT_SECONDS,
                logger,
                {
                    "num_predict": 400,
                    "think": False,
                    "visible_num_predict": 400,
                    "thinking_budget": 0,
                },
                "speed",
                keep_alive,
                _cancel_requested,
                _on_opened,
                _on_done,
                None,  # on_delta: a live-text callback would show the summary as the answer
                requested_window_tokens=int(window_tokens or 0),
                on_connection_opened=record_chat_socket(plugin),
            ),
        )
    finally:
        timer.cancel()
        plugin._active_ollama_chat_pc_ip = None
        plugin._active_ollama_chat_model = None

    elapsed = time.time() - started
    covered_n = len(plan.covered_turns)

    if deadline_hit.is_set():
        detail = f"the {SUMMARY_TIME_LIMIT_SECONDS}-second limit ran out"
        _log_unfinished_summary(
            "timed_out", elapsed, plan, input_tokens, window_tokens, model_name,
            REASON_TIMED_OUT, detail,
        )
        return SummaryOutcome(
            status="timed_out", summary=None, seconds=elapsed, error="Summary timed out.",
            reason=REASON_TIMED_OUT, detail=detail,
        )

    if result.get("cancelled"):
        _log_unfinished_summary("stopped", elapsed, plan, input_tokens, window_tokens, model_name)
        return SummaryOutcome(status="stopped", summary=None, seconds=elapsed, error="")

    visible = str(result.get("visible_raw") or "") if result.get("success") else ""
    suggested_title = ""
    if title_offer_for:
        visible, title_words = split_title_line(visible)
        suggested_title = clean_suggested_title(title_words, title_offer_for)
        if title_names_a_hidden_boss(suggested_title, (chat or {}).get("turns") or [*plan.covered_turns, *plan.kept_turns]):
            suggested_title = ""
    cleaned = _clean_summary_text(visible)
    if cleaned:
        cleaned = await _tidy_written_text(
            plugin, cleaned, chat=chat, plan=plan, reply_language=reply_language
        )
    if not result.get("success") or not cleaned:
        error = (
            "Model returned an empty summary." if result.get("success")
            else str(result.get("response") or "")
        )
        reason, detail = explain_failed_call(
            result, reply_was_empty=bool(result.get("success")), reply_chars=len(visible), kept_chars=len(cleaned)
        )
        _log_unfinished_summary(
            "failed", elapsed, plan, input_tokens, window_tokens, model_name, reason, detail
        )
        return SummaryOutcome(
            status="failed", summary=None, seconds=elapsed, error=error, reason=reason, detail=detail
        )

    previous = plan.previous or {}
    covers_through_turn_id = str(plan.covered_turns[-1].get("id") or "") if plan.covered_turns else ""
    # Maintainer's call c1 (what the rating means) is open, so hidden notes are not counted yet.
    chance = rate_summary_spoiler_chance(
        covered_turns=plan.covered_turns, summary_text=cleaned, previous=plan.previous,
        chat_turns=(chat or {}).get("turns") or [*plan.covered_turns, *plan.kept_turns],
        count_hidden_notes=False,
    )
    summary = {
        "text": cleaned,
        "covers_through_turn_id": covers_through_turn_id,
        "turns_covered": int(previous.get("turns_covered") or 0) + covered_n,
        "oldest_turns_unread": int(previous.get("oldest_turns_unread") or 0)
        + plan.oldest_turns_unread,
        "hidden_notes_left_out": int(previous.get("hidden_notes_left_out") or 0)
        + _hidden_notes_in(plan.covered_turns, model_name),
        "written_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "seconds": round(elapsed, 1),
        "model": str(model_name or ""),
        "spoiler_chance": chance,
    }
    # Read now, while the turns are still in the chat, off the main thread: a question costs one look in the library.
    games = await asyncio.to_thread(
        games_summed_up, plan.covered_turns, await _library_title_lookup(plugin), plan.previous
    )
    if games is not None:
        summary["games"] = games
    if suggested_title:
        summary["suggested_title"] = suggested_title
    logger.info(
        "chat_summary: written in %.1f s — covered %d turns, %d unread, ~%d input tokens, "
        "model %s, spoiler chance %s (%s)",
        elapsed,
        covered_n,
        plan.oldest_turns_unread,
        input_tokens,
        model_name,
        chance["level"], ",".join(chance["reasons"]) or "none",
    )
    return SummaryOutcome(status="written", summary=summary, seconds=elapsed, error="")


def _log_unfinished_summary(
    status: str, elapsed: float, plan: SummaryPlan, input_tokens: int, window_tokens: int,
    model_name: str, reason: str = "", detail: str = "",
) -> None:
    """The one log line for a summary call that gave nothing to save. A failed or timed-out call
    says why (``reason``, then the server's own words), and every kind says how big the request
    was against the window it was sent into -- the two numbers a long chat's failure turns on."""
    why = f" ({reason}: {detail})" if reason else ""
    logger.info(
        "chat_summary: %s in %.1f s%s — covered %d turns, %d unread, ~%d input tokens, "
        "window %d, model %s",
        status, elapsed, why, len(plan.covered_turns), plan.oldest_turns_unread, input_tokens,
        int(window_tokens or 0), model_name,
    )


def _log_no_summary_due(previous: Optional[dict], entries_after: int) -> None:
    """The one log line for a question that needed no new summary: everything after the saved
    summary still fits today's memory. Without it a long chat that is not summed up looks the
    same in the log as one that failed to be."""
    covered = int((previous or {}).get("turns_covered") or 0)
    saved = f"the saved one covers {covered} entries" if previous else "none saved yet"
    logger.info(
        "chat_summary: none due before this answer — %s; %d newer entries all fit the memory",
        saved, entries_after,
    )


def _hidden_notes_in(turns: list, model_name: str) -> int:
    """How many fenced blocks the covered turns actually had, read the same way the summary
    request itself reads them -- so ``hidden_notes_left_out`` counts what was truly stripped out
    of what the model was shown, not a second, possibly different count."""
    _lines, _carried, _left, hidden_removed, _used, _scanned = build_memory_lines(
        turns, 10**9, model_name
    )
    return hidden_removed


async def _title_to_second_guess(plugin: Any, chat_id: str) -> str:
    """The title a summary written before an answer may offer a fresher one for, read from the
    saved chat (the chat the Ask carries has no title). Blank for a typed title or on any
    trouble reading the chat: the summary is then written exactly as it always was."""
    try:
        settings_dir = plugin._chat_slots_settings_dir()
        slot = await asyncio.to_thread(chat_load_slot, settings_dir, chat_id, logger)
    except Exception:  # noqa: BLE001 -- a title offer must never cost the summary
        return ""
    return title_to_second_guess(slot)


async def decide_and_write_chat_summary(
    plugin: Any,
    *,
    chat: Optional[dict],
    chat_turns: Optional[list],
    system_content: str,
    question: str,
    ask_mode: str,
    think_effort: str,
    room_tokens: int,
    model_name: str,
    url: str,
    keep_alive: str,
    reply_language: str,
    active_request_id: Optional[int],
    app_name: str,
    character_enabled: bool,
    character_preset_id: Optional[str],
) -> tuple[list, Optional[dict], str, bool]:
    """Everything ``run_ask_ollama`` needs to know about the chat's own summary before it builds
    the question's memory, in one call -- so that file only has to make this call and act on
    what it returns, rather than carry the whole decide-and-write sequence itself.

    Returns ``(chat_turns_effective, summary_to_carry, chat_summary_mark, stopped)``:
    ``chat_turns_effective`` is ``chat["turns"]`` when a chat was given, else ``chat_turns``
    unchanged, so the caller's own memory step reads the same turns this one just planned
    against. ``stopped`` True means a Stop landed mid-summary -- the caller must return the
    cancelled shape at once and make no answer call this turn.
    """
    chat_dict = chat if isinstance(chat, dict) else {}
    turns = chat_dict.get("turns") if chat_dict else chat_turns
    if not isinstance(turns, list):
        turns = chat_turns if isinstance(chat_turns, list) else []
    previous = chat_dict.get("summary") if isinstance(chat_dict.get("summary"), dict) else None
    chat_id = str(chat_dict.get("id") or "").strip()
    if not chat_id or not turns:
        return turns, previous, "", False

    probe_plan, _probe_memory = plan_and_build_chat_memory(
        system_content=system_content,
        question=question,
        chat_turns=turns,
        ask_mode=ask_mode,
        think_effort=think_effort,
        room_tokens=room_tokens,
        model_name=model_name,
        summary=previous,
    )
    note_memory_allowance_tokens(model_name, probe_plan.memory_tokens)
    plan = plan_summary(
        {"turns": turns, "summary": previous},
        memory_allowance_tokens=probe_plan.memory_tokens,
        model_name=model_name,
    )
    if not plan.needed:
        _log_no_summary_due(previous, len(plan.kept_turns))
        return turns, previous, "", False

    if isinstance(active_request_id, int):
        plugin._publish_thinking_phase_key(
            active_request_id,
            "summing_up",
            app_name=app_name,
            ask_mode=ask_mode,
            question=question,
            character_enabled=character_enabled,
            character_preset_id=character_preset_id,
        )
    outcome = await write_chat_summary(
        plugin,
        chat=chat_dict,
        plan=plan,
        model_name=model_name,
        url=url,
        keep_alive=keep_alive,
        window_tokens=room_tokens,
        reply_language=reply_language,
        request_id=active_request_id,
        title_offer_for=await _title_to_second_guess(plugin, chat_id),
    )
    if outcome.status == "stopped":
        return turns, previous, "", True
    if outcome.status == "written" and outcome.summary is not None:
        # Saved only now that the call has actually returned -- a Stop above already left the
        # chat untouched, and nothing before this point could have saved early.
        try:
            await chat_turn_recorder.save_chat_summary(plugin, chat_id, outcome.summary)
        except Exception:  # a full disk must not cost the answer, which still reads the new notes
            logger.exception("chat summary written but not saved")
            return turns, outcome.summary, failed_mark(""), False
        return turns, outcome.summary, "written", False
    logger.warning(
        "ask_ollama: chat summary %s -- answering with today's memory instead (%s: %s)",
        outcome.status,
        outcome.reason or "unknown",
        outcome.detail or outcome.error or "empty summary",
    )
    return turns, previous, failed_mark(outcome.reason), False
