"""Title: A code box the AI never closed, and the marks that close one

Purpose: The AI sometimes opens a code box, forgets to close it, then writes a choice list or a checklist. The list's
closing mark then closes the code box. Taking the list out took that mark with it, and the words after the list stood
in the code box.
Used for: unread_menu_block.py and strategy_guide_parse.py, wherever they join the words before a block to the words
after it, and where a choice list written as a plain code block is looked for.
Solves: A boss name readable in a code box, where no name gets a cover. The rest of an answer lost because a code box's
closing mark was taken for the start of a list.
Does not: Change any word, or ever put a line into a code box that stood outside one.

How it works: the two ways of joining are read line by line, as the covers read them. The closing mark of the box
left open is written after the words before the block only when that takes lines after the block out of a code box
and puts none into one. `closes_a_block()` says whether a mark ends something begun above it, or code on its own line.
"""
from __future__ import annotations

import re

from backend.spoilers.code_in_a_sentence import code_marks
from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start

# A mark that opens or closes a block: at the start of its line, up to three spaces in.
_MARK_LINE_RE = re.compile(r" {0,3}(`{3,}|~{3,})(.*)")
# The same, behind quote marks and list marks too.
_ANY_MARK_LINE_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d+[.)])[ \t][ \t>]*)*(`{3,}|~{3,})(.*)")


def _read(lines: list[str], mark_line: "re.Pattern[str]" = _MARK_LINE_RE) -> tuple[str, bool, set[int]]:
    """(the mark of the block left open, "" for none; whether it is a cover; the lines that stand in a code box)."""
    mark, cover, inside = "", False, set()
    for at, line in enumerate(lines):
        found = mark_line.fullmatch(line)
        if found:
            run, rest = found[1], found[2].strip()
            starts_cover = rest.lower().startswith("bonsai-spoiler")
            if mark and not cover and starts_cover:
                mark = ""  # a cover ends the code box it stands in (set_covers_apart.py)
            if not mark:
                if run[0] == "~" or "`" not in rest:  # or it is code inside a sentence
                    mark, cover = run, starts_cover
                    continue
            elif run.startswith(mark) and not rest:
                mark = ""
                continue
        if mark and not cover and line.strip():
            inside.add(at)
    return mark, bool(mark) and cover, inside


def join_after_block(head: str, after: str) -> str:
    """``head`` and ``after``, the words before and after a block that was taken out, as one text."""
    if not head or not after:
        return head or after
    before = move_midline_fence_openers_to_line_start(head).split("\n")
    mark, cover, _ = _read(before)
    if mark and not cover:
        rest = ["", *move_midline_fence_openers_to_line_start(after).split("\n")]
        start = len(before)
        as_it_is = {at - start for at in _read(before + rest)[2] if at >= start}
        closed = {at - start - 1 for at in _read(before + [mark] + rest)[2] if at > start}
        if closed < as_it_is:
            return f"{head}\n{_indent_of_the_box(head)}{mark}\n\n{after}"
    return f"{head}\n\n{after}"


def _indent_of_the_box(head: str) -> str:
    """The blanks a mark needs to close the last box of ``head`` where it stands: a box behind a bullet or a number
    is closed under its first letter. At the line's start the mark would open a new box there."""
    for line in reversed(head.split("\n")):
        found = _ANY_MARK_LINE_RE.fullmatch(line)
        if found:
            lead = line[: found.start(1)]
            return " " * len(lead) if lead.strip() and ">" not in lead and "\t" not in lead and len(lead) <= 3 else ""
    return ""


def closes_a_block(text: str, at: int) -> bool:
    """True when the mark at ``at`` ends a code box or a cover begun above its line, or code on its own line."""
    if at in code_marks(text):
        return True
    return bool(_read(text[: text.rfind("\n", 0, at) + 1].split("\n"), _ANY_MARK_LINE_RE)[0])
