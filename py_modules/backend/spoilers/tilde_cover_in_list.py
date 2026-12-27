"""Title: Reading on below a hidden block of tildes in a list

Purpose: The back end's reader of blocks sees no block open behind a bullet or a number. It took the closing mark of a
cover of tildes there for the start of a new box, where no name is covered. What stands below such a cover is read a
second time, from a clean start.
Used for: response_verify.cover_named_spoilers (the live and the finished answer).
Solves: A protected name standing in view below "1. ~~~bonsai-spoiler ... ~~~".
Does not: Move or drop a mark. The second reading only adds covers to the first, so a later mark still pairs up as it
did and nothing the first reading kept shut is opened. A cover of backticks behind a list mark is given a line of its
own instead (fence_marks_on_own_line.py).
"""
from __future__ import annotations

import re
from typing import Callable

# A cover of tildes behind bullets or numbers. Blanks only: behind a tab the closing mark is not looked for.
_LISTED_COVER_RE = re.compile(r"^ {0,3}(?:(?:[-*+]|\d{1,9}[.)]) +)+(~{3,}) *bonsai-spoiler")
# A block's mark that starts its line. Backticks with more of them further on are code in a sentence.
_BLOCK_RE = re.compile(r"^ {0,3}(`{3,}(?=[^`]*$)|~{3,})")


def _ends_of_covers_in_lists(text: str) -> list[int]:
    """Where each closed cover of tildes behind a list mark ends: the start of the line after its closing mark."""
    ends: list[int] = []
    at = 0
    block = ""  # the mark of an open block that starts its line
    cover = ""  # the mark of an open cover in a list
    column = 0  # how far in that list item's words stand
    for line in text.split("\n"):
        at += len(line) + 1
        words = line.strip()
        if cover:
            indent = len(line) - len(line.lstrip(" "))
            if not words or indent >= column:
                if indent <= 3 and words.startswith(cover) and not words.strip("~"):
                    ends.append(at)
                    cover = ""
                continue
            cover = ""  # the list item ended, and its block with it: the line is read as any other
        if block:
            if words.startswith(block) and not words.strip(block[0]):
                block = ""
        elif listed := _LISTED_COVER_RE.match(line):
            cover, column = listed.group(1), listed.start(1)
        elif mark := _BLOCK_RE.match(line):
            block = mark.group(1)
    return ends


def cover_below_tilde_covers_in_lists(text: str, cover: Callable[[str], str]) -> str:
    """``cover(text)``, and ``cover`` once more on what stands below each closed cover of tildes in a list."""
    shown = cover(text)
    # From the last one up: what is added stands below it, so the places above do not move.
    for end in reversed(_ends_of_covers_in_lists(shown)):
        shown = shown[:end] + cover(shown[end:])
    return shown
