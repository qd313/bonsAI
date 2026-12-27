"""Title: Hidden blocks of tildes behind a list or quote mark

Purpose: The back end's reader of blocks sees no block open behind a bullet, a number or a quote mark. This finds the
covers of tildes there, so that they are left as written, and so that what stands below them is still read rightly.
Used for: response_verify.cover_named_spoilers (the live and the finished answer).
Solves: A cover of the back end's own put round a sentence of such a block, which took the AI's opening mark with it
and left the rest of the hidden words in view. And a protected name standing in view below "1. ~~~bonsai-spoiler ...
~~~", whose closing mark was taken for the start of a box, where no name is covered.
Does not: Move or drop a mark, so a later mark pairs up as it did. A cover of backticks behind a list mark is given a
line of its own instead (fence_marks_on_own_line.py).
"""
from __future__ import annotations

import re
from bisect import bisect_left
from itertools import accumulate
from typing import Callable, NamedTuple

# Quote marks, bullets and numbers, then a block's mark of tildes. Each turn starts at its mark and takes the blanks
# behind it, so that a long run of marks is read once. Past four of them a mark makes a line of code, not a block.
_OPENER_RE = re.compile(r"^( {0,3}(?:(?:>|(?:[-*+]|\d{1,9}[.)])(?=[ \t]))[ \t]{0,4})+)(~{3,})(.*)$")
# What stands in front of the words of a later line of the same list item or quote.
_LEAD_RE = re.compile(r"^[ \t>]*")
# A closing mark on a line of its own that the reader of blocks reads too.
_CLOSER_AT_LINE_START_RE = re.compile(r"^ {0,3}~")
# A block's mark that starts its line. Backticks with more of them further on are code in a sentence.
_BLOCK_RE = re.compile(r"^ {0,3}(`{3,}(?=[^`]*$)|~{3,})")


class _Block(NamedTuple):
    start: int  # where its opening line begins
    end: int  # where its own lines end; a closing mark on a line of its own is not among them
    mark_end: int  # just behind the cover's name, 0 for a block that is no cover
    closed: bool
    reread: int  # where the lines below its closing mark are read again from, 0 for nowhere


def _is_marks(words: str, mark: str) -> bool:
    """True when ``words`` are nothing but tildes, at least as many as ``mark``."""
    return words.startswith(mark) and not words.strip("~")


def _below(lines: list[str], n: int, starts: list[int], bare: list[int], mark: str) -> "tuple[bool, int, int]":
    """For a block whose words left its list or quote at line ``n``: whether a line further down holds only the closing
    mark, where to read again from below it, and the line the reader of blocks goes on at: below that mark too, or it
    would open a box there and miss the covers further down. ``bare`` numbers the lines that hold only tildes."""
    for k in bare[bisect_left(bare, n) :]:
        if _is_marks(lines[k].strip(), mark):
            goes_on = n if any(_OPENER_RE.match(line) for line in lines[n:k]) else k + 1
            return True, starts[k + 1] if _CLOSER_AT_LINE_START_RE.match(lines[k]) else 0, goes_on
    return False, 0, n


def _read_block(
    lines: list[str], n: int, starts: list[int], bare: list[int], opener: "re.Match[str]"
) -> "tuple[_Block, int]":
    """The block of tildes that line ``n`` opens, and the number of the first line not its own. ``starts`` says where
    each line begins."""
    lead, mark, info = opener.group(1), opener.group(2), opener.group(3)
    name = re.match(r" *bonsai-spoiler", info)
    at, end = starts[n], starts[n + 1]
    mark_end = at + opener.start(3) + name.end() if name else 0
    if name and info[name.end() :].rstrip().endswith(mark):
        return _ended_on_its_line(lines, n, starts, at, mark_end, mark)
    quotes, column = lead.count(">"), len(lead.expandtabs(4))
    listed = bool(lead.strip(" \t>"))
    for k in range(n + 1, len(lines)):
        head = _LEAD_RE.match(lines[k]).group(0)
        words = lines[k][len(head) :].strip()
        indent = len(head.expandtabs(4))
        # A quote ends with a line that lacks its mark, a list item with a line of words that stands further out.
        if head.count(">") < quotes or (listed and words and indent < column):
            closed, reread, goes_on = _below(lines, k, starts, bare, mark)
            return _Block(at, end, mark_end, closed, reread), goes_on
        if indent - column <= 3 and _is_marks(words, mark):
            reread = starts[k + 1] if _CLOSER_AT_LINE_START_RE.match(lines[k]) else 0
            return _Block(at, end, mark_end, True, reread), k + 1
        end = starts[k + 1]
        if indent - column <= 3 and words.endswith(mark) and words.strip("~ "):
            return _ended_on_its_line(lines, k, starts, at, mark_end, mark)
    return _Block(at, end, mark_end, False, 0), len(lines)


def _ended_on_its_line(
    lines: list[str], k: int, starts: list[int], at: int, mark_end: int, mark: str
) -> "tuple[_Block, int]":
    """A block whose mark stands behind its last words on line ``k``. The one put below it when the answer was done
    (finished_cover_ends.py) goes with it: read by itself it opens a box, where no name is covered."""
    if k + 1 < len(lines) and _is_marks(lines[k + 1].strip(), mark):
        reread = starts[k + 2] if _CLOSER_AT_LINE_START_RE.match(lines[k + 1]) else 0
        return _Block(at, starts[k + 1], mark_end, True, reread), k + 2
    return _Block(at, starts[k + 1], mark_end, True, 0), k + 1


def _blocks(text: str) -> list[_Block]:
    """The blocks of tildes behind a list or quote mark, outside every block that starts its line."""
    lines = text.split("\n")
    starts = list(accumulate((len(line) + 1 for line in lines), initial=0))
    bare = [n for n, line in enumerate(lines) if line.strip().startswith("~~~") and not line.strip().strip("~")]
    found: list[_Block] = []
    n = 0
    open_mark = ""  # the mark of an open block that starts its line
    while n < len(lines):
        line, after = lines[n], n + 1
        if open_mark:
            words = line.strip()
            if words.startswith(open_mark) and not words.strip(open_mark[0]):
                open_mark = ""
        elif opener := _OPENER_RE.match(line):
            block, after = _read_block(lines, n, starts, bare, opener)
            found.append(block)
        elif mark := _BLOCK_RE.match(line):
            open_mark = mark.group(1)
        n = after
    return found


def cover_outside_tilde_covers(text: str, pieces: list[tuple[str, str]], cover: Callable[[str, bool], str]) -> list[str]:
    """``pieces`` of ``text`` (kind, words) with each piece of running words covered by ``cover(words, last)``, the
    lines of a cover of tildes behind a list or quote mark left out of it and kept as written."""
    covers = [each for each in _blocks(text) if each.mark_end]
    out: list[str] = []
    at = 0
    for n, (kind, chunk) in enumerate(pieces):
        stop = at + len(chunk)
        if kind != "text":
            out.append(chunk)
        else:
            done = at
            for each in covers:
                if each.end > done and each.start < stop:
                    before, kept = max(each.start, done), min(each.end, stop)
                    if before > done:
                        out.append(cover(text[done:before], False))
                    out.append(text[before:kept])
                    done = kept
            if done < stop:
                out.append(cover(text[done:stop], n == len(pieces) - 1))
        at = stop
    return out


def cover_around_tilde_covers(text: str, cover: Callable[[str], str], writing: bool) -> str:
    """``cover(text)``, and ``cover`` once more on what stands below each closed cover of tildes in a list. While the
    answer is written, one still open keeps back everything behind its name, as an open cover of backticks does."""
    if writing and (still_open := next((each for each in _blocks(text) if each.mark_end and not each.closed), None)):
        text = text[: still_open.mark_end] + "\n"
    shown = cover(text)
    # Each stretch from one closing mark to the next is read once, from the last one up: what is added stands inside
    # its own stretch, so the places above do not move.
    end = len(shown) + 1
    for start in sorted({each.reread for each in _blocks(shown) if each.mark_end and each.reread}, reverse=True):
        shown = shown[:start] + cover(shown[start:end]) + shown[end:]
        end = start
    return shown
