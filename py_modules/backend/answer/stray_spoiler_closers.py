"""Title: A closing tag for a cover that no tag opened

Purpose: The AI sometimes ends words it meant to hide with "</bonsai-spoiler>", and the panel draws the tag as words.
This takes the tag out and leaves every word around it as it is.
Used for: bonsai_stream_tags, on the live text and on the finished answer.
Solves: "</bonsai-spoiler>" printed in the answer and in the saved chat.
Does not: Hide or uncover anything, or touch a tag that has its opening tag in front of it. A tag stays where taking it
out could make, move or join a mark of three backticks or tildes, and so end a cover early.

How it works: `drop_stray_spoiler_closers()` reads the line the tag stands on. With no mark on it, the tag goes. With
one, it goes only when words stand right in front of it (so no mark moves to the start of the line) and no mark stands
before those words but a cover's own opening one, or when a cover's opening mark stands right behind it.
"""
from __future__ import annotations

import re

_CLOSE_RE = re.compile(r"</bonsai[-_]spoiler>", re.IGNORECASE)
_OPEN_RE = re.compile(r"<bonsai[-_]spoiler(?![-\w])", re.IGNORECASE)
_MARK_RE = re.compile(r"```|~~~")
# What may stand before a mark that starts its line: indent, quote marks, list marks.
_LEAD_RE = re.compile(r"[ \t>]*(?:(?:[-*+]|[0-9]{1,9}[.)])[ \t]+[ \t>]*)*")
_COVER_OPENER = r"(?:`{3,}|~{3,})[ \t]*bonsai[-_]spoiler"
_COVER_OPENER_RE = re.compile(_COVER_OPENER, re.IGNORECASE)
_WORDS_END = r"[\w.!?,;:\"')\]]"
_ENDS_IN_WORDS_RE = re.compile(_WORDS_END + r"\Z")
_COVER_AND_ITS_WORDS_RE = re.compile(_COVER_OPENER + r"[ \t]+[^`~]*" + _WORDS_END, re.IGNORECASE)


def _may_go(before: str, after: str) -> bool:
    """True when the tag between ``before`` and ``after``, the rest of its line, can go without touching a mark."""
    if before.endswith(("`", "~")) and after.startswith(("`", "~")):
        return False  # two halves of a mark would join, or the tag is quoted as code
    words = before[_LEAD_RE.match(before).end() :].strip()
    if _MARK_RE.search(before) and not _COVER_AND_ITS_WORDS_RE.fullmatch(words):
        return False  # a cover's closing mark with the tag beside it closes nothing: without the tag it would
    if not _MARK_RE.search(after):
        return True
    return bool(_ENDS_IN_WORDS_RE.search(words)) or (not words and bool(_COVER_OPENER_RE.match(after.lstrip())))


def drop_stray_spoiler_closers(text: str) -> str:
    """``text`` without the closing tags that close nothing."""
    if "</bonsai" not in text.lower():
        return text
    opened = _OPEN_RE.search(text)
    limit = opened.start() if opened else len(text)  # a tag behind an opening one closes it

    def drop(found: "re.Match[str]") -> str:
        start = text.rfind("\n", 0, found.start()) + 1
        end = text.find("\n", found.end())
        before, after = text[start : found.start()], text[found.end() : len(text) if end < 0 else end]
        return "" if found.start() < limit and _may_go(before, after) else found.group(0)

    return _CLOSE_RE.sub(drop, text)
