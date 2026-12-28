"""Title: What the Ask does with each piece of the AI's answer as it streams in

Purpose: Build the one callback the model call hands every flush of the answer to. It tells the screen
    the AI has stopped connecting and started writing (once), keeps the AI's power block (and, on a
    question not about power, copied power limits) off the screen,
    covers protected words in the answer and the thinking, writes both into the live snapshot the screen
    polls, with the thinking's newest whole lines (thinking_newest_lines.py), and keeps what a Stop would
    keep (see backend.ask.stop_keeps_prose).
Used for: backend.ask.ollama_ask_service, once per Ask that streams (`token_stream_request_id` given).
Solves: The callback grew inside `run_ask_ollama` until that file passed the code-size guard; it
    closes over a dozen values, so it is built here from the few it really needs.
Does not: Decide what is protected (the cover it is given does) or call the model.
"""
from __future__ import annotations

import threading
from functools import partial
from typing import Any, Callable, Optional

from backend.ask.ollama_ask_budgets import SOFT_CONTINUE_CUE, strip_soft_continue_cue
from backend.ask.stop_keeps_prose import hold_catch_up, keep_text_for_stop, store_next_at_once
from backend.ask.thinking_newest_lines import NewestThinkingLines
from backend.power.copied_range import cut_copied_power_range, earlier_questions
from backend.power.tdp_block import hide_power_block_while_writing, take_out_power_block
from backend.spoilers.ending_question_cover import ASKED_FOR_THE_ENDING, cover_whole_answer


def _without_power_block(text: str, done: bool) -> str:
    """``text`` as the screen is handed it, without the AI's power block, whole or half written."""
    if done:
        return take_out_power_block(text)
    return _in_front_of_the_cue(text, hide_power_block_while_writing)


def _in_front_of_the_cue(text: str, tidy: Callable[[str], str]) -> str:
    """``tidy`` applied to an answer still being written. The "going on" cue under a long answer is set
    aside first, so the words in front of it count as the end."""
    words = strip_soft_continue_cue(text)
    shown = tidy(words)
    if shown == words:
        return text
    if words == text:
        return shown
    return "\n\n".join(part for part in (shown.rstrip(), SOFT_CONTINUE_CUE) if part)


def make_delta_publisher(
    plugin: Any,
    stream_rid: int,
    first_signal: threading.Event,
    phase_args: dict,
    cover_live_spoilers: Any,
    cover_ending: bool,
    hide_bare_menu: bool,
) -> Callable[..., None]:
    """The callback for one Ask: ``phase_args`` is what its "generating" phase is published with."""
    announced_generating = False
    if cover_ending and hasattr(plugin, "_publish_asked_entity"):
        # Before the first word: from here on no name in the question opens the cover.
        plugin._publish_asked_entity(stream_rid, ASKED_FOR_THE_ENDING)
    question = str(phase_args.get("question") or "")
    # The chat's earlier questions, read once: a follow-up in a chat about power keeps its limits.
    chat_for = getattr(plugin, "chat_for_request", None)
    before = earlier_questions(chat_for(stream_rid).get("turns") if chat_for else None)
    cut_copies = partial(cut_copied_power_range, question=question, before=before)
    newest_thinking = NewestThinkingLines(
        cover_live_spoilers.thinking, cover_ending, covers_on=getattr(cover_live_spoilers, "covers_on", True)
    )

    def _on_delta(
        text: str,
        done: bool,
        thinking_summary: Optional[str] = None,
        *,
        reasoning_partial: Optional[str] = None,
        reasoning_seconds: Optional[int] = None,
        raw_text: Optional[str] = None, stopped: bool = False,
    ) -> None:
        nonlocal announced_generating
        if (text or "").strip() or (reasoning_partial or "").strip() or thinking_summary:
            first_signal.set()
        # First real token: the model is writing, not connecting. Publishing here is what
        # retires the "waking the model up" line, which otherwise stayed on screen for the
        # whole generation and stopped being true the moment tokens started.
        #
        # Skipped when the model emitted its own status tag, because that is strictly better
        # copy and _update_partial_response is about to write it.
        if not announced_generating and not done and not thinking_summary and (text or "").strip():
            announced_generating = True
            plugin._publish_thinking_phase_key(stream_rid, "generating", **phase_args)
        words = _without_power_block(text, done)
        # The spoiler safety net -- the live half: the answer, the status line and the thinking.
        display_text = cover_live_spoilers.answer(cover_whole_answer(words, done=done) if cover_ending else words, done)
        # Copied power limits go last, so only words outside every cover are cut.
        cut = partial(cut_copies, answer=text)
        display_text = cut(display_text) if done else _in_front_of_the_cue(display_text, partial(cut, writing=True))
        covered_reasoning = cover_live_spoilers.thinking(reasoning_partial, done)
        # The model's own thinking, kept in the same poll snapshot the screen already
        # reads every second — so the live lines can move before any answer text exists.
        plugin._update_partial_response(
            stream_rid,
            display_text,
            done,
            cover_live_spoilers.status(thinking_summary),
            reasoning_partial=covered_reasoning,
            reasoning_seconds=reasoning_seconds,
            **newest_thinking.field(),
        )
        # What Stop keeps when a broken status mark hid the words after it (covered like the live answer).
        keep_text_for_stop(
            plugin, stream_rid, raw_text, done, cover_live_spoilers, cover_ending, hide_bare_menu, stopped,
            tidy=partial(cut_copies, answer=raw_text or ""),
        )

    # For the stream's feed (backend.ask.live_answer_feed): hand Stop its catch-up call, and let a text
    # that must not be lost past the store's limit on how often it takes a new one.
    _on_delta.note_thinking = newest_thinking.note  # the stream's whole thinking, before each flush
    _on_delta.hold_for_stop = partial(hold_catch_up, plugin, stream_rid)
    _on_delta.store_at_once = partial(store_next_at_once, plugin, stream_rid)
    return _on_delta
