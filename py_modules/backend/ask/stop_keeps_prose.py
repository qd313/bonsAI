"""Title: What a stopped answer keeps when the AI's status mark was broken

Purpose: While an answer is being written, a broken status mark (an opener that never closed, or one
    cut short) hides everything after it, because the plugin cannot yet tell it from a mark still
    arriving. Once the person presses Stop nothing more is coming, so the words the AI wrote after the
    mark are an ordinary answer. This works out that text from the answer as the AI wrote it, with the
    same cleaning a finished answer gets, and keeps it in the live snapshot for Stop to read.
    It also gives the kept words the risky-advice warning a finished answer gets (`with_safety_notice`).
Used for: backend.ask.ollama_ask_service (its live callback, once per flush) and Plugin's
    `_cancelled_response_text` in main.py, which prefers it over the hidden-from-the-mark text and
    puts the warning under it.
Solves: Plan 111 bug G: a Stop pressed after a broken mark near the start of an answer left only the
    words that had been on screen, so every sentence after the mark was lost from the screen and the saved chat.
Plan 111 bug Q: a stopped answer, or one whose later part failed, never went through the check for
    advice that deletes saves or wipes a prefix, so such advice stood there with no warning.
Does not: Decide what is a spoiler (the caller covers the text the same way it covers the live
    answer), tidy a hidden block cut at the end (`end_cut_answer_cleanly` does that on Stop), or add
    any waiting: it is a string pass inside a flush that already happens.
"""
from __future__ import annotations

from typing import Optional

from backend.answer.bonsai_stream_tags import extract_final_bonsai_status
from backend.answer.destructive_advice_guard import append_destructive_advice_notice, check_destructive_advice
from backend.answer.response_verify import _fence_chunk_is_closed, _fence_opener, _split_fenced_segments
from backend.answer.terse_bare_menu import hide_bare_branch_menu
from backend.spoilers.ending_question_cover import cover_whole_answer
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence

# The snapshot key `_cancelled_response_text` reads; written by `keep_text_for_stop`.
STOPPED_TEXT_KEY = "stopped_text"


def with_safety_notice(kept: str) -> str:
    """``kept``, the words a stopped answer keeps, with the warning a finished answer gets when it advises
    deleting saves or a prefix with no backup step: same check, same words, same place (under the text).

    ``kept`` has been tidied already, so no hidden block is open at its end; an ordinary code block cut open
    is closed first, or the warning would sit inside it. Not stored anywhere: every read works it out again from
    the kept words, so it shows once. A quick string check, and nothing changes when it does not fire.
    """
    check = check_destructive_advice(kept)
    if not check.get("flagged"):
        return kept
    segments = _split_fenced_segments(kept + "\n")
    if segments and segments[-1][0] == "fence" and not _fence_chunk_is_closed(segments[-1][1]):
        mark, length, _info = _fence_opener(segments[-1][1].split("\n", 1)[0]) or ("`", 3, "")
        kept = kept.rstrip() + "\n" + mark * length
    return append_destructive_advice_notice(kept, check)


def drop_reason_if_nothing_is_kept(plugin, request_id: Optional[int], result: dict) -> dict:
    """``result`` of one model call; an ordinary failure again when the answer it kept has no words left.

    A later piece that failed ends the answer like a Stop, with ``rest_missing`` saying why. The covers go on after
    that was decided, and one still open holds back every word inside it, so nothing may be left to show. Then the
    reason and the stopped mark come off: the person gets the error, and the next model where one is tried. A
    real Stop carries no reason and is not touched.
    """
    if not result.get("rest_missing") or plugin._cancelled_response_text(request_id, ""):
        return result
    return {key: value for key, value in result.items() if key not in ("rest_missing", "cancelled")}


def text_kept_after_stop(
    raw_text: Optional[str], *, hide_bare_menu: bool = False, always: bool = False
) -> Optional[str]:
    """The answer so far as a finished answer would clean it, or ``None`` when it needs no such help.

    ``raw_text`` is everything the AI has written so far, status marks included. Only when a broken
    mark is in it does the result differ from what the live view already shows, so ``None`` (use the
    live text) is returned otherwise. A mark still being written at the very end, a half-read choice
    block and a mark with nothing after it are cut the way the finished-answer cleaning cuts them.
    ``always`` is the Stop itself, in a later piece of a long answer: the cleaned text is wanted even
    with no broken mark, because the live view lags and would drop what the stopped piece wrote.
    """
    if not raw_text:
        return None
    _summary, ended, cases = extract_final_bonsai_status(raw_text)
    if not cases and not always:
        return None
    kept = hide_incomplete_strategy_branch_fence(ended or "")
    return hide_bare_branch_menu(kept) if hide_bare_menu else kept


def keep_text_for_stop(
    plugin, request_id: int, raw_text: Optional[str], done: bool, live_cover, ending_cover: bool, hide_bare_menu: bool,
    stopped: bool = False,
) -> None:
    """Write what Stop would keep into the live snapshot of this request, beside ``partial_response``.

    Called on every flush with ``raw_text`` (the answer as written so far). The text goes through the
    same covers as the live answer (``live_cover`` and, for an ending question, the whole-answer cover),
    so a protected name never shows. ``stopped`` is the call a Stop in a later piece makes: the text is kept
    even with no broken mark. A done flush (the answer finished) clears it. A flush with no
    words at all (the cue clear after a Stop on the first piece) changes nothing, and a snapshot that
    belongs to another request is left alone.
    """
    if not (done or raw_text):
        return
    kept = None if done else text_kept_after_stop(raw_text, hide_bare_menu=hide_bare_menu, always=stopped)
    if kept is not None:
        kept = live_cover.answer(cover_whole_answer(kept, done=False) if ending_cover else kept, False)
    with plugin._partial_response_lock:
        snap = plugin._partial_stream_snapshot
        if snap.get("request_id") == request_id:
            snap[STOPPED_TEXT_KEY] = kept
