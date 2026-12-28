"""Title: The newest whole lines of the AI's thinking, covered, for the line under the question

Purpose: While an AI thinks without writing headings, the screen shows the newest line of its thinking. This
file hands the screen the last few whole lines of it, with everything hidden already swapped for "[hidden]".
Used for: ollama_stream_delta.py, which publishes them in the live view as ``reasoning_newest``. The stream
(ollama_chat_stream.py) tells it the whole thinking so far before each flush.
Solves: The live thinking the screen already gets is the newest 600 letters, covered after they were cut out:
a hidden block opened before them is not seen. It also ends wherever the AI happens to be typing.
Does not: Choose the one line or draw it (the screen does, after its own clean-up: LiveThinkingBlock.tsx), or
decide what is a spoiler (the covers it is given do). Where covers are on, one thing is its own: a line in which the
AI speaks of hiding something is left out, and the lines before and after it, since a twist told with no name and no
mark has nothing a cover could know it by. So a line shows only once the next one is whole.

How it works: only up to the last whole line, or the last whole sentence of the line being written, is read, so a
half-written name waits. That much is covered whole, from the first letter of the thinking, and its last lines are
handed over. Where covers are on, only whole lines count: a later sentence of a line may say the one before it was
to be hidden. Nothing is handed over for a question about a story's ending, or once the AI has written a heading:
the screen then shows the headings (reasoningDisplay.ts, mergeLiveSteps).
"""
from __future__ import annotations

import re
from functools import lru_cache
from typing import Callable, Optional

from backend.answer.response_verify import HIDDEN_WORDS
from backend.spoilers.ending_question_cover import speaks_of_an_ending
from backend.spoilers.thinking_covers import hide_marked_pairs

# More than the screen needs for one line: its clean-up leaves some lines out.
_LINES_HANDED = 12
_LETTERS_A_LINE = 300

# A numbered heading, as the screen reads one (reasoningDisplay.ts): not indented, bold or up to its colon.
_HEADING_RE = re.compile(r"(?m)^\d+\.[^\S\n]+(?:\*\*[^*\n]+?\*\*|[^*\n:]{2,80}:)")
_SENTENCE_END_RE = re.compile(r"(?:[.!?][\"'”’)\]*_]*|\[hidden\])(?=\s)")
_WORD_RE = re.compile(r"[^\W\d_]+")
_MARK_LINE_RE = re.compile(r"(?:`{3,}|~{3,}).*")

# The AI speaking of what it means to keep back: a spoiler, a twist, a reveal, a secret, an ending. Wide on purpose:
# a line left out costs nothing, the one before it stays.
_KEEPING_BACK_RE = re.compile(
    r"spoil|twist|secret|reveal|conceal|\bhid(?:e|es|ing|den)\b|\bendings?\b|\b(?:story|game|it all) ends?\b"
    r"|\bgiv(?:e|es|en|ing)\b[^.!?\n]{0,30}\baway\b|\bto (?:myself|yourself|itself)\b"
    r"|(?:\bnot|n['\u2019]t|\bnever|\bwithout|\bavoid\w*)\b[^.!?\n]{0,30}?\b(?:say|saying|tell|telling|mention\w*|disclos\w*"
    r"|name|naming)\b",
    re.IGNORECASE,
)
# Marks that are marks and not words about one: a hidden part's own opening line, and the pair round a marked word.
_OPENING_MARK_RE = re.compile(r"^[ \t>*+\-]*(?:`{3,}|~{3,})[ \t]*bonsai[\w-]*")
_TAG_PAIR_RE = re.compile(
    r"\[{1,2}\s*spoiler\s*\]{1,2}(?P<a>.*?)\[{1,2}\s*/\s*spoiler\s*\]{1,2}|<\s*spoiler\s*>(?P<b>.*?)<\s*/\s*spoiler\s*>",
    re.IGNORECASE,
)
_ANY_MARK_RE = re.compile(r"`{3,}[\w-]*|~{3,}[\w-]*")


# Each line is asked about again with every new one below it, so the answer for a line is kept.
@lru_cache(maxsize=8192)
def _speaks_of_keeping_back(words: str) -> bool:
    return bool(_KEEPING_BACK_RE.search(words)) or speaks_of_an_ending(words)


@lru_cache(maxsize=8192)
def _words_of(line: str) -> str:
    """``line`` without the marks of hidden parts, one space between its words."""
    line = _TAG_PAIR_RE.sub(lambda found: found["a"] or found["b"] or "", _OPENING_MARK_RE.sub("", line))
    return " ".join(_ANY_MARK_RE.sub(" ", line).split())


def _held_back_lines(lines: list[str]) -> "tuple[list[bool], list[bool]]":
    """For each line of the thinking: whether it may not be shown, because it speaks of keeping something back or
    stands beside a line with words that does; and whether it waits, no line with words below it yet being whole. What
    is hidden is often said first and called a secret only in the next line."""
    worded = [n for n, line in enumerate(lines) if _words_of(line)]
    speaks = [_speaks_of_keeping_back(_words_of(lines[n])) for n in worded]
    held, waits = [False] * len(lines), [False] * len(lines)
    for at, n in enumerate(worded):
        held[n] = any(speaks[max(0, at - 1) : at + 2])
        waits[n] = at + 1 == len(worded)
    return held, waits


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
    ``covers_on``: this Ask hides spoilers (``LiveSpoilerCover.covers_on``).
    """

    def __init__(
        self, cover: Callable[[Optional[str], bool], Optional[str]], ending: bool, covers_on: bool = True
    ) -> None:
        self._cover = cover
        self._ending = ending
        self._covers_on = covers_on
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
        part = self._whole[: self._whole.rfind("\n") + 1] if self._covers_on else _whole_part(self._whole)
        if part != self._read:
            self._read = part
            self._lines = "\n".join(self._lines_of(part))
        return self._lines

    def _lines_of(self, part: str) -> list[str]:
        """The lines of ``part`` as they may stand under the question, covered."""
        held = ""  # the words of the held lines, a line each
        if self._covers_on:
            lines = part.split("\n")
            back, waits = _held_back_lines(lines)
            held = "\n".join(_words_of(line) for line, is_held in zip(lines, back) if is_held)
            # Cut off the end, so none of it can be the newest line, under a cover's placeholder either.
            while lines and (back[len(lines) - 1] or waits[len(lines) - 1] or not _words_of(lines[-1])):
                lines.pop()
            part = "".join(line + "\n" for line in lines)
        covered = hide_marked_pairs(self._cover(part, False) or "", HIDDEN_WORDS)
        kept: list[str] = []
        # From the newest up, as many as are handed on. A line that is, in part or whole, a held one goes too.
        for line in reversed(_whole_part(covered).split("\n")):
            line = line.strip()
            if line and not _MARK_LINE_RE.fullmatch(line) and not _is_one_of(line, held):
                kept.append(line[:_LETTERS_A_LINE])
                if len(kept) == _LINES_HANDED:
                    break
        return kept[::-1]


def _is_one_of(line: str, held: str) -> bool:
    """True when words of ``line``, what a cover's placeholders leave of it, are words of a line in ``held``."""
    pieces = [" ".join(piece.split()) for piece in line.split(HIDDEN_WORDS)]
    return any(piece in held for piece in pieces if re.search(r"[^\W\d_]", piece))
