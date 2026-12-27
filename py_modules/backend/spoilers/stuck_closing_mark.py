"""Title: A closing mark stuck to a word does not end a cover by itself

Purpose: The AI sometimes glues a mark of three backticks to a word inside a cover, writes more hidden words below
it, and closes the cover with a mark alone further down. This says whether such a stuck mark leaves the cover open.
Used for: fence_marks_on_own_line.py, so for the live answer, the finished one and the chat's memory.
Solves: Hidden words below a stuck mark standing in plain view.
Does not: Judge a cover written on one line, whose second mark is its end, or a mark with words after it.

How it works: what comes first below the mark decides. A mark alone on its line that could close the cover means the
stuck one was not its end, and so does one with a whole sentence beside it (finished_cover_ends.py ends it there). Another bonsai- block means no such mark came, so it was. With neither, it was the end only
in an answer that is whole: until then the real closing mark may still be on its way.
"""
from __future__ import annotations

import re


def mark_leaves_cover_open(
    text: str, cover: tuple[int, int, int], mark: "re.Match[str]", answer_is_whole: bool
) -> bool:
    """True when ``mark``, with words before it on its line, does not end ``cover``: where the line of its opening
    mark starts, how far in that mark stands, and how many backticks it has."""
    opened_at, indent, length = cover
    if text.rfind("\n", 0, mark.start()) + 1 == opened_at:
        return False  # a cover written on one line
    # A mark alone on its line, not so far in that it is thrown away.
    alone = r"(?m)^(?:[ \t]{0,%d}|[ \t]*>[ \t>]*)(`{%d,})[ \t]*$" % (indent + 3, length)
    # The same mark with a sentence beside it: a space, no small letter first (a language's name is), a full stop.
    beside = r"(?m)^[ \t>]*(`{%d,})[ \t]+[^\sa-z{`][^\n]*?[.!?]" % length
    found = re.compile(f"{alone}|{beside[4:]}|`{{3,}}[ \t]*(?i:bonsai-)", re.MULTILINE).search(text, mark.end())
    return bool(found.group(1) or found.group(2)) if found else not answer_is_whole
