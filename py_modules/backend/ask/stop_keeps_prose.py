"""Title: What a stopped answer keeps when the AI's status mark was broken

Purpose: While an answer is being written, a broken status mark (an opener that never closed, or one
    cut short) hides everything after it, because the plugin cannot yet tell it from a mark still
    arriving. Once the person presses Stop nothing more is coming, so the words the AI wrote after the
    mark are an ordinary answer. This works out that text from the answer as the AI wrote it, with the
    same cleaning a finished answer gets, and keeps it in the live snapshot for Stop to read.
    It also gives the kept words the risky-advice warning a finished answer gets (`with_safety_notice`).
Used for: backend.ask.ollama_ask_service (its live callback, once per flush) and Plugin's
    `_cancelled_response_text` in main.py, which first has the pieces still waiting put into the
    snapshot (`catch_up_live_text`), prefers this text over the hidden-from-the-mark one and puts the
    warning under it.
Solves: Three things. A Stop pressed after a broken mark near the start of an answer would leave only
    the words that had been on screen, so every sentence after the mark would be lost from the screen
    and the saved chat.
    A stopped answer, or one whose later part failed, would never go through the check for advice that
    deletes saves or wipes a prefix, so such advice would stand there with no warning.
    The kept words of a broken-off answer could end with a bold mark cut in half (a line "**");
    `drop_cut_mark_at_end` takes such a mark off the end.
Does not: Decide what is a spoiler (the caller covers the text the same way it covers the live
    answer), tidy a hidden block cut at the end (`end_cut_answer_cleanly` does that on Stop), or add
    any waiting: it is a string pass inside a flush that already happens.
"""
from __future__ import annotations

import re
from typing import Callable, Optional

from backend.answer.bonsai_stream_tags import extract_final_bonsai_status
from backend.answer.destructive_advice_guard import append_destructive_advice_notice, check_destructive_advice
from backend.answer.response_verify import _fence_chunk_is_closed, _fence_opener, _split_fenced_segments
from backend.answer.terse_bare_menu import hide_bare_branch_menu
from backend.characters.spy_confession_service import parse_spy_lies_tag
from backend.power.tdp_block import hide_power_block_while_writing
from backend.spoilers.ending_question_cover import cover_whole_answer
from backend.spoilers.fence_marks_on_own_line import has_cover_mark
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence

# The snapshot key `_cancelled_response_text` reads; written by `keep_text_for_stop`.
STOPPED_TEXT_KEY = "stopped_text"
# The snapshot key holding the running stream's "hand on everything now" call.
CATCH_UP_KEY = "catch_up"

# A line that is only a mark cut off before its words came: bold, italic, code, heading, bullet, number, quote.
_LONE_MARK_LINE = re.compile(r"(\*\*|\*|__|_|`|#{1,6}|-|>)")
_LONE_NUMBER = re.compile(r"(\d{1,3})\.")
# A status still being written on its second line: that line goes on in small letters and ends no sentence.
_STATUS_CUT_ON_LINE_TWO = re.compile(r"<bonsai-status>[^<\n`~]*[^<\n`~.!?]\n[a-z][^<\n`~.!?]*(?:</?[a-z-]*)?\Z")
_EMPHASIS_RUN = re.compile(r"\*+|_+")


def _unclosed_emphasis_marks(line: str) -> list[tuple[int, int]]:
    """(start, width) of each bold or italic opener in ``line`` whose closing mark never came.

    An opener has a word right after it and no letter or digit right before it, so a product (``2*3``,
    ``a * b``) and ``snake_case`` never count. A single ``*`` or ``_`` counts only after a space or at the
    line's start and before a letter or digit (``*.sav``, ``compatdata/*/pfx`` and ``/_CommonRedist`` are
    paths). Marks inside a pair of backticks, or after a backtick that is still open, are code and never count.
    """
    ticks = [m.start() for m in re.finditer("`", line)]
    code = [(ticks[i], ticks[i + 1] + 1) for i in range(0, len(ticks) - 1, 2)]
    if len(ticks) % 2:
        code.append((ticks[-1], len(line) + 1))
    open_marks: list[tuple[str, int, int]] = []
    for run in _EMPHASIS_RUN.finditer(line):
        if any(a <= run.start() < b for a, b in code) or len(run.group()) > 3:
            continue
        char, at, after = run.group()[0], run.start(), run.end()
        before_char = line[at - 1] if at else " "
        after_char = line[after] if after < len(line) else " "
        widths = [2, 1] if len(run.group()) == 3 else [len(run.group())]
        offset = at
        for width in widths:
            closes = not before_char.isspace() and any(c == char and w == width for c, _s, w in open_marks)
            if char == "_" and after_char.isalnum():
                closes = False
            opens = not after_char.isspace() and not before_char.isalnum()
            if width == 1 and not (after_char.isalnum() and (at == 0 or before_char.isspace())):
                opens = False
            if closes:
                index = max(i for i, (c, _s, w) in enumerate(open_marks) if c == char and w == width)
                del open_marks[index]
            elif opens:
                open_marks.append((char, offset, width))
            elif after_char.isspace() and width == 2 and after == len(line) and before_char.isspace():
                open_marks.append((char, offset, width))  # a bold mark cut off after a space: nothing came after it
            offset += width
    return [(start, width) for _c, start, width in open_marks]


def _is_cut_list_number(line: str, before: str) -> bool:
    """True for a last line such as ``3.`` that continues a numbered list (or is ``1.``); ``42.`` is a word."""
    found = _LONE_NUMBER.fullmatch(line)
    if not found:
        return False
    number = int(found.group(1))
    if number == 1:
        return True
    last_with_words = next((ln for ln in reversed(before.split("\n")) if ln.strip()), "")
    return re.match(rf"\s*{number - 1}\.\s", last_with_words) is not None


def drop_cut_mark_at_end(text: str) -> str:
    """``text`` without a mark that was cut off at its very end; the words never change.

    Two shapes, only on the last line: a bold or italic opener whose closing mark never came keeps its words
    and loses the mark ("the **Desolate Di" reads "the Desolate Di"), and a last line that is nothing but a
    cut mark (``**``, ``*``, ``__``, ``_``, a backtick, ``#``, ``-``, ``1.``, ``>``) goes with its line break.
    A whole list, a product, a whole bold phrase, and anything inside a code block are left as they are.
    """
    text = text.rstrip()
    if text.count("```") % 2 or text.count("~~~") % 2:
        return text  # ends inside a code block or a cover; its words are code, not marks
    for _ in range(3):
        head, _, line = text.rpartition("\n")
        for start, width in sorted(_unclosed_emphasis_marks(line), reverse=True):
            line = line[:start] + line[start + width:]
        line = line.rstrip()
        if not line.strip() or _LONE_MARK_LINE.fullmatch(line.strip()) or _is_cut_list_number(line.strip(), head):
            text = head.rstrip()
            continue
        return (head + "\n" + line) if head or "\n" in text else line
    return text


def with_safety_notice(kept: str) -> str:
    """``kept``, the words a stopped answer keeps, with the warning a finished answer gets when it advises
    deleting saves or a prefix with no backup step: same check, same words, same place (under the text).

    ``kept`` has been tidied already, so no hidden block is open at its end; an ordinary code block cut open
    is closed first, or the warning would sit inside it. Not one with no language's name after a hidden block: an
    extra mark may have opened it, with hidden words in it. Closed, it would read as a finished code box and stand
    in plain view; left open, the screen covers it and puts the warning below. Not stored anywhere: every read works it out again from
    the kept words, so it shows once. A quick string check, and nothing changes when it does not fire.
    """
    check = check_destructive_advice(kept)
    if not check.get("flagged"):
        return kept
    segments = _split_fenced_segments(kept + "\n")
    if segments and segments[-1][0] == "fence" and not _fence_chunk_is_closed(segments[-1][1]):
        mark, length, info = _fence_opener(segments[-1][1].split("\n", 1)[0]) or ("`", 3, "")
        if info.strip() or not has_cover_mark(kept):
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
    block and a mark with nothing after it are cut the way the finished-answer cleaning cuts them. So is
    a status written over two lines: only here, since after a Stop those words were never on the screen,
    while a finished answer that looks the same may be a short real one.
    ``always`` is the Stop itself, in a later piece of a long answer: the cleaned text is wanted even
    with no broken mark, because the live view lags and would drop what the stopped piece wrote.
    """
    if not raw_text:
        return None
    _summary, ended, cases = extract_final_bonsai_status(_STATUS_CUT_ON_LINE_TWO.sub("", raw_text))
    if not cases and not always:
        return None
    # A stopped answer has no Show details to put the Spy's lies in, so they only go.
    kept = hide_incomplete_strategy_branch_fence(parse_spy_lies_tag(ended or "")[0])
    return hide_power_block_while_writing(hide_bare_branch_menu(kept) if hide_bare_menu else kept)


def _set_in_snapshot(plugin, request_id: int, key: str, value) -> None:
    """Write one value into the live snapshot, unless it belongs to another request."""
    with plugin._partial_response_lock:
        snap = plugin._partial_stream_snapshot
        if snap.get("request_id") == request_id:
            snap[key] = value


def hold_catch_up(plugin, request_id: int, catch_up) -> None:
    """Keep the running stream's call where Stop finds it; None once that stream is over."""
    _set_in_snapshot(plugin, request_id, CATCH_UP_KEY, catch_up)


def store_next_at_once(plugin, request_id: int) -> None:
    """The next live text is stored however soon after the last one it comes."""
    _set_in_snapshot(plugin, request_id, "last_flush_monotonic", 0.0)


def catch_up_live_text(plugin, request_id) -> None:
    """Before Stop reads the snapshot: put into it every piece that has arrived and is still waiting."""
    with plugin._partial_response_lock:
        snap = plugin._partial_stream_snapshot
        catch_up = snap.get(CATCH_UP_KEY) if snap.get("request_id") == request_id else None
    if catch_up:  # outside the lock: it takes the lock itself
        catch_up()


def keep_text_for_stop(
    plugin, request_id: int, raw_text: Optional[str], done: bool, live_cover, ending_cover: bool, hide_bare_menu: bool,
    stopped: bool = False, *, tidy: Callable[[str], str] = str,
) -> None:
    """Write what Stop would keep into the live snapshot of this request, beside ``partial_response``.

    Called on every flush with ``raw_text`` (the answer as written so far). The text goes through the
    same covers as the live answer (``live_cover`` and, for an ending question, the whole-answer cover),
    so a protected name never shows; ``tidy`` is the live view's last cut. ``stopped`` is the call a Stop
    in a later piece makes: the text is kept even with no broken mark. A done flush (the answer finished) clears it. A flush with no
    words at all (the cue clear after a Stop on the first piece) changes nothing, and a snapshot that
    belongs to another request is left alone.
    """
    if not (done or raw_text):
        return
    kept = None if done else text_kept_after_stop(raw_text, hide_bare_menu=hide_bare_menu, always=stopped)
    if kept is not None:
        kept = tidy(live_cover.answer(cover_whole_answer(kept, done=False) if ending_cover else kept, False))
    _set_in_snapshot(plugin, request_id, STOPPED_TEXT_KEY, kept)
