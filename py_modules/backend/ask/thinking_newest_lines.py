"""Title: The newest whole lines of the AI's thinking, covered, for the line under the question

Purpose: While an AI thinks without writing headings, the screen shows the newest line of its thinking. This
file hands the screen the last few whole lines of it, with everything hidden already swapped for "[hidden]".
Used for: ollama_stream_delta.py, which publishes them in the live view as ``reasoning_newest``. The stream
(ollama_chat_stream.py) tells it the whole thinking so far before each flush.
Solves: The live thinking the screen already gets is the newest 600 letters, covered after they were cut out:
a hidden block opened before them is not seen. It also ends wherever the AI happens to be typing.
Does not: Choose the one line or draw it (the screen does, after its own clean-up: LiveThinkingBlock.tsx), or
decide what is a spoiler (the covers it is given do).

How it works: only up to the last whole line, or the last whole sentence of the line being written, is read, so a
half-written name waits. That much is covered whole, from the first letter of the thinking, and its last lines are
handed over. Nothing is handed over for a question about a story's ending, or once the AI has written a heading:
the screen then shows the headings (reasoningDisplay.ts, mergeLiveSteps).
"""
from __future__ import annotations

import re
from typing import Callable, Optional

from backend.answer.response_verify import HIDDEN_WORDS
from backend.spoilers.thinking_covers import hide_marked_pairs

# More than the screen needs for one line: its clean-up leaves some lines out.
_LINES_HANDED = 12
_LETTERS_A_LINE = 300

# A numbered heading, as the screen reads one (reasoningDisplay.ts): not indented, bold or up to its colon.
_HEADING_RE = re.compile(r"(?m)^\d+\.[^\S\n]+(?:\*\*[^*\n]+?\*\*|[^*\n:]{2,80}:)")
_SENTENCE_END_RE = re.compile(r"(?:[.!?][\"'”’)\]*_]*|\[hidden\])(?=\s)")
_WORD_RE = re.compile(r"[^\W\d_]+")
_MARK_LINE_RE = re.compile(r"(?:`{3,}|~{3,}).*")


def _whole_part(text: str) -> str:
    """``text`` up to the end of its last whole line, or of the last whole sentence of the line being written.
    A sentence of one word waits: "4. " and "St. " are not the end of anything."""
    cut = text.rfind("\n") + 1
    tail = text[cut:]
    for found in reversed(list(_SENTENCE_END_RE.finditer(tail))):
        if len(_WORD_RE.findall(tail[: found.end()])) >= 2:
            return text[: cut + found.end() + 1]
    return text[:cut]


class NewestThinkingLines:
    """``note`` the whole thinking so far; ``field`` is what the live view is written with.

    ``cover``: the live thinking cover of this Ask (``LiveSpoilerCover.thinking``).
    ``ending``: the question asks how a story ends, so no word of the thinking may show.
    """

    def __init__(self, cover: Callable[[Optional[str], bool], Optional[str]], ending: bool) -> None:
        self._cover = cover
        self._ending = ending
        self._whole = ""
        self._read = ""  # the part last read, so the covers run once a line and not once a letter
        self._lines = ""

    def note(self, whole: str) -> None:
        self._whole = whole or ""

    def field(self) -> dict:
        """Nothing at all while the AI has not thought."""
        if not self._whole:
            return {}
        return {"reasoning_newest": self._newest()}

    def _newest(self) -> str:
        if self._ending or _HEADING_RE.search(self._whole):
            return ""
        part = _whole_part(self._whole)
        if part != self._read:
            self._read = part
            covered = hide_marked_pairs(self._cover(part, False) or "", HIDDEN_WORDS)
            kept = [line.strip() for line in _whole_part(covered).split("\n")]
            kept = [line[:_LETTERS_A_LINE] for line in kept if line and not _MARK_LINE_RE.fullmatch(line)]
            self._lines = "\n".join(kept[-_LINES_HANDED:])
        return self._lines
