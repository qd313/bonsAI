"""Title: A block that is taken out never leaves the words after it in a code box

Purpose: The AI sometimes opens a code box, forgets to close it, then writes a choice list or a checklist. The list's
closing mark then closes the code box. Taking the list out took that mark with it, and the words after the list stood
in the code box.
Used for: unread_menu_block.py and strategy_guide_parse.py, wherever they join the words before a block to the words
after it.
Solves: A boss name readable in a code box, where no name gets a cover.
Does not: Change any word, or ever put a line into a code box that stood outside one.

How it works: the two ways of joining are read line by line, as the covers read them. The closing mark of the box
left open is written after the words before the block only when that takes lines after the block out of a code box
and puts none into one.
"""
from __future__ import annotations

import re

from backend.spoilers.fence_marks_on_own_line import move_midline_fence_openers_to_line_start

# A mark that opens or closes a block: at the start of its line, up to three spaces in.
_MARK_LINE_RE = re.compile(r" {0,3}(`{3,}|~{3,})(.*)")


def _read(lines: list[str]) -> tuple[str, set[int]]:
    """(the mark of the code box left open, "" for none; the numbers of the lines that stand in a code box)."""
    mark, cover, inside = "", False, set()
    for at, line in enumerate(lines):
        found = _MARK_LINE_RE.fullmatch(line)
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
    return ("" if cover else mark), inside


def join_after_block(head: str, after: str) -> str:
    """``head`` and ``after``, the words before and after a block that was taken out, as one text."""
    if not head or not after:
        return head or after
    before = move_midline_fence_openers_to_line_start(head).split("\n")
    mark = _read(before)[0]
    if mark:
        rest = ["", *move_midline_fence_openers_to_line_start(after).split("\n")]
        start = len(before)
        as_it_is = {at - start for at in _read(before + rest)[1] if at >= start}
        closed = {at - start - 1 for at in _read(before + [mark] + rest)[1] if at > start}
        if closed < as_it_is:
            return f"{head}\n{mark}\n\n{after}"
    return f"{head}\n\n{after}"
