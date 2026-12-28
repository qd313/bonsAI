"""Title: A cover the AI writes in its thinking

Purpose: The thinking is drawn as plain text, so no cover can be drawn there. The words of one are swapped for a
short placeholder instead, under every spelling of the cover's name. The same for the pair the AI is told to write
round a word in its short status line ([[spoiler]]...[[/spoiler]]).
Used for: answer/thinking_cover.cover_thinking_text, on the live thinking line and the saved reasoning, and
build_live_spoiler_cover's status line.
Solves: The marks were taken off and the words that were to be hidden stood there in plain text.
Does not: Decide what is a spoiler, or hide a sentence that only speaks of the mark ("in ```bonsai-spoiler fences").

How it works: read line by line. A mark opens a cover when it starts its line, or stands later in it with anything
but "fence", "block" and the like (or its own second set of backticks) behind it. A second mark on the same line
ends it there; otherwise a mark alone on a later line does. A cover never closed hides all that follows: it may
be half written.
"""
from __future__ import annotations

import re

from backend.spoilers.fence_marks_on_own_line import COVER_NAME

_COVER_RE = re.compile(rf"(`{{3,}}|~{{3,}})[ \t]*{COVER_NAME}:?", re.IGNORECASE)
# What may stand before a mark that starts its line: indent, quote marks, list marks.
_LEAD_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|\d{1,9}[.)])[ \t][ \t>]*)*")
_SPOKEN_OF_RE = re.compile(r"[ \t]*(?:`{3}|~{3}|(?:fence|block|tag|marker|format|syntax)s?\b)")

# The pair round a word in the status line (ollama_prompts.py teaches it), and near spellings of it.
_PAIR_OPEN = r"(?:\[{1,2}[ \t]*spoilers?[ \t]*\]{1,2}|<[ \t]*spoilers?[ \t]*>)"
_PAIR_CLOSE = r"(?:\[{1,2}[ \t]*[/\\][ \t]*spoilers?[ \t]*\]{1,2}|<[ \t]*[/\\][ \t]*spoilers?[ \t]*>)"
_PAIR_RE = re.compile(rf"{_PAIR_OPEN}[\s\S]*?(?:{_PAIR_CLOSE}|\Z)", re.IGNORECASE)  # never closed: all that follows
_STRAY_CLOSE_RE = re.compile(_PAIR_CLOSE, re.IGNORECASE)


def hide_marked_pairs(text: str, placeholder: str) -> str:
    """``text`` with every marked word of the status line swapped for ``placeholder``."""
    return _STRAY_CLOSE_RE.sub("", _PAIR_RE.sub(placeholder, text))


def _closing_line(mark: str) -> "re.Pattern[str]":
    """A line that ends a cover opened with ``mark``: the mark alone, or the name between two of them."""
    run = f"{mark[0]}{{{len(mark)},}}"
    return re.compile(rf"{_LEAD_RE.pattern}{run}(?:[ \t]*{COVER_NAME}[ \t]*{run})?[ \t]*", re.IGNORECASE)


def hide_covers_in_thinking(text: str, placeholder: str) -> str:
    """``text`` with the words of every cover in it swapped for ``placeholder``."""
    if "bonsai" not in text.lower():
        return text
    out: list[str] = []
    closing = None  # of the cover that is open
    for line in text.split("\n"):
        if closing:
            closing = None if closing.fullmatch(line) else closing
            continue
        kept, pos = "", 0
        for found in _COVER_RE.finditer(line):
            mark, rest = found.group(1), line[found.end() :]
            starts_line = _LEAD_RE.fullmatch(line, 0, found.start())
            if found.start() < pos or (not starts_line and _SPOKEN_OF_RE.match(rest)):
                continue
            kept += line[pos : found.start()] + placeholder
            # Not a run that goes on into the next cover's name: that one is an opening mark.
            second = re.search(rf"{mark[0]}{{{len(mark)},}}(?!{mark[0]}|[ \t]*bonsai)[a-zA-Z0-9_-]*", rest)
            if second and rest[: second.start()].strip():
                pos = found.end() + second.end()
                continue
            closing, pos = _closing_line(mark), len(line)
            break
        out.append(kept + line[pos:])
    return "\n".join(out)
