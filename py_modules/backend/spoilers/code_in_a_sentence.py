"""Title: Marks of three backticks that are only code inside a sentence

Purpose: Tells the marks in "Use ```noclip``` to walk through walls." from the marks that open and close a block.
A mark with a partner of the same length on its line is code. It opens and closes nothing.
Used for: fence_marks_on_own_line.py, which reads the live and the finished covers and the covers the chat's memory
leaves out.
Solves: Such code inside a cover was read as the cover's end, and the hidden words after it could be read.
Does not: Pair a mark that carries a bonsai- name, or reach past one: those always open a block. The screen reads a
cover written on one line the same way in src/features/spoilers/expandOneLineSpoilerFences.ts.
"""
from __future__ import annotations

import re

_MARK_RE = re.compile(r"(`{3,})([ \t]*bonsai-)?", re.IGNORECASE)


def code_marks(text: str) -> set[int]:
    """Where in ``text`` each mark stands that is code inside a sentence."""
    paired: set[int] = set()
    at = 0
    for line in text.split("\n"):
        waiting: dict[int, int] = {}  # length of a mark without a partner so far, and its place
        for mark in _MARK_RE.finditer(line):
            length = len(mark.group(1))
            if mark.group(2):
                waiting.clear()
            elif length in waiting:
                paired.update((waiting.pop(length), at + mark.start()))
            else:
                waiting[length] = at + mark.start()
        at += len(line) + 1
    return paired
