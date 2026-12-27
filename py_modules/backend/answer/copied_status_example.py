"""Title: The plugin's own example status, copied by the AI as the first sentence of its answer

Purpose: The instructions show the AI one example of a status, made for this question: Checking Hollow Knight
about "Why did it crash?". A small model sometimes copies that sentence to the start of its answer without the
status marks, also right after a status of its own. This puts the marks around it while the answer arrives.
Used for: ollama_chat_stream, on every bit of an answer's first piece.
Solves: The sentence stood at the top of the finished answer and in the saved chat.
Does not: Touch any other sentence, anything further down, or the instructions. With the marks on, the ordinary
reading of a status (bonsai_stream_tags) takes the sentence out and shows it in the waiting line.

How it works: `feed()` hands each bit on at once, unless the answer so far could still become the sentence: then it
is held back, so nothing flashes up, until the sentence is whole or one letter differs. Only a sentence that names
the question counts, whole, with its quotes closed or, without quotes, alone on its line.
"""
from __future__ import annotations

import re
from typing import Any

from backend.answer.bonsai_stream_tags import _BONSAI_STATUS_CLOSE, _BONSAI_STATUS_OPEN, _BONSAI_STATUS_RE

_EXAMPLE_RE = re.compile(r'^Example: <bonsai-status>(.+ about "(.+)")</bonsai-status>$', re.MULTILINE)
# No backtick: three of them open a cover, which must keep all three.
_QUOTES = "\"'\u201c\u201d\u201e\u2018\u2019\u00ab\u00bb"
_QUOTE = f"[{_QUOTES}]"
_ENDINGS = ".?!:\u2026"
# Statuses the AI wrote before the sentence, and an opening mark right in front of it.
_LEAD_RE = re.compile(
    rf"\s*(?:{_BONSAI_STATUS_RE.pattern}\s*)*(?P<opened>{_BONSAI_STATUS_OPEN}\s*)?", re.IGNORECASE | re.DOTALL
)
# Past this many letters nothing is looked for any more: the start of the answer is over.
_START_CHARS = 1200


def _letters(text: str) -> str:
    """``text`` without quotes, and without the marks that may end it."""
    return re.sub(_QUOTE, "", text).rstrip(_ENDINGS + " ")


def _whole_sentence_re(sentence: str, topic: str) -> re.Pattern[str]:
    """The sentence as the AI may copy it: with any quotes around the topic, or with none and then a new line."""
    def loose(text: str) -> str:
        return "".join(f"{_QUOTE}?" if ch in _QUOTES else re.escape(ch) for ch in text)

    start, end = loose(sentence[: sentence.rindex(f'"{topic}"')]), loose(topic.rstrip(_ENDINGS))
    return re.compile(rf"{start}(?:{_QUOTE}{end}[{_ENDINGS}]*{_QUOTE}|{end}[{_ENDINGS}]*(?=[ \t]*\n))")


class CopiedStatusExample:
    """One answer as it arrives. ``messages`` is what the AI was sent, with the example in it or not."""

    def __init__(self, messages: list, *, first_piece: bool) -> None:
        self._seen, self._sent = "", 0
        self._closing = False  # the sentence is over; its closing mark is still to come or to be put in
        found: Any = None
        if first_piece:
            system = (m.get("content") for m in messages if isinstance(m, dict) and m.get("role") == "system")
            found = _EXAMPLE_RE.search("\n".join(text for text in system if isinstance(text, str)))
        self._looking = bool(found)
        if found:
            self._sentence = _letters(found.group(1))
            self._whole_re = _whole_sentence_re(found.group(1), found.group(2))

    def feed(self, bit: str) -> str:
        """The next letters of the answer to hand on, which may be none for now."""
        if not self._looking:
            return bit
        self._seen += bit
        if self._closing:
            return self._close()
        lead = _LEAD_RE.match(self._seen)
        at, opened = lead.end(), lead["opened"] is not None
        rest = self._seen[at:]
        whole = self._whole_re.match(rest)
        if whole:
            before = self._seen[self._sent : at] + ("" if opened else _BONSAI_STATUS_OPEN)
            sentence = self._seen[max(at, self._sent) : at + whole.end()]
            self._sent, self._closing = at + whole.end(), True
            return before + sentence + self._close()
        if not rest or _BONSAI_STATUS_OPEN.startswith(rest.lower()):
            return self._hand_on(len(self._seen))
        if "\n" not in rest and self._sentence.startswith(_letters(rest)):
            return self._hand_on(at)
        # Inside an opening mark the AI's own status may still be going on, with the copy after it.
        self._looking = opened and len(self._seen) < _START_CHARS
        return self._hand_on(len(self._seen))

    def rest(self) -> str:
        """What is still held back when the AI has finished."""
        self._looking, held = False, self._seen[self._sent :]
        return _BONSAI_STATUS_CLOSE if self._closing else held

    def _hand_on(self, end: int) -> str:
        now, self._sent = self._seen[self._sent : end], max(end, self._sent)
        return now

    def _close(self) -> str:
        """The closing mark, once the next letters show that the AI did not write one itself."""
        after = self._seen[self._sent :]
        words = after.lstrip(".:")
        if words in ("", "<"):
            return ""
        self._looking = self._closing = False
        self._sent = len(self._seen)
        return words if words.startswith("</") else _BONSAI_STATUS_CLOSE + words
