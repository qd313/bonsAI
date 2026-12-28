"""Title: An answer cut into sentences

Purpose: The sentences of a text, each with the blanks behind it, so that joined again they are the text.
Used for: response_verify.py and thinking_cover.py (which sentences to cover), and power/copied_range.py.
Solves: One way of cutting for every reader of sentences.
Does not: Know anything about names or covers.
"""
from __future__ import annotations

import re

# Sentences are found one line at a time first -- a bulleted tactic list rarely ends a line in
# a full stop -- then each line is split further on a sentence-ending mark followed by
# whitespace. Every piece keeps its own trailing whitespace, so joining them back together
# reproduces the original text exactly.
_SENTENCE_TAIL_RE = re.compile(r"(?<=[.!?])(\s+)")


def _split_sentence_units(text: str) -> list[str]:
    units: list[str] = []
    for line in text.splitlines(keepends=True):
        parts = _SENTENCE_TAIL_RE.split(line)
        i = 0
        while i < len(parts):
            piece = parts[i]
            if i + 1 < len(parts):
                piece += parts[i + 1]
                i += 2
            else:
                i += 1
            if piece:
                units.append(piece)
    return units


def _trailing_unit_is_terminated(unit: str) -> bool:
    return bool(re.search(r"[.!?]\s*$", unit)) or unit.endswith("\n")
