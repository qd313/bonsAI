"""Title: A boss name that no note of this question brought

Purpose: The game's other bosses are covered too, not only those of the notes found (knowledge/
boss_names_of_game.py). They are covered the way the found ones are, sentence by sentence, and count only where
the answer writes one. Where no found name counts beside them, a cover written on one line ends at its second mark,
as the screen draws it. They reach into the whole answer only when it holds no hidden part at all or is tidy
(tidy_answer.py); in any other answer they cover the lines above the first mark and nothing else.

Used for: spoilers/strategy_spoiler_policy.py marks such a name, and answer/response_verify.py
(cover_named_spoilers) asks here how to take the names for the answer in hand, while it is written and when
finished.

Solves: Covering by a name also tidies the AI's own cover marks, which a turn with no found boss never did.
Knowing the other bosses' names must not change an answer that writes none of them, and where one is written must
not open the AI's cover or take the plugin's lines under it.

Does not: Cover a sentence, decide which names are protected, or put more than a sentence under a cover. Change
anything on a turn whose names all come from the found notes.
"""

from __future__ import annotations

import re
from typing import Callable, Iterable, NamedTuple, Sequence

from backend.spoilers.name_reading import growing_from
from backend.spoilers.ordinary_word_names import (
    OrdinaryWordName,
    OrdinaryWordTitle,
    UnfoundBossName,
    as_this_answer_uses_them,
)
from backend.spoilers.protected_name_matching import named_units
from backend.spoilers.tidy_answer import holds_no_cover, is_marked, is_tidy

_SENTENCE_ENDED_RE = re.compile(r"(?:[.!?]\s*|\n)$")
# Marks still being typed, or just typed, at the very end.
_TRAILING_MARKS_RE = re.compile(r"\s*[`~]+\s*$")
# A block's mark that starts the line of the words to take off.
_MARK_ON_THEIR_LINE_RE = re.compile(r"(?m)^[ \t>]*(?:(?:[-*+]|\d{1,9}[.)])[ \t][ \t>]*)*(?:`{3,}|~{3,})[ \t]*\Z")
_CODE_MARK_RE = re.compile(r"(?<![`~])[`~]{1,2}\Z")
_WORD_START_RE = re.compile(r"\b\w")


def names_with_unfound(
    question: str,
    noted: Sequence[str],
    library: Iterable[str],
    protect: Callable[[str, Iterable[str]], list[str]],
) -> list[str]:
    """``protect`` of the found notes' titles, then, marked, what the library's titles add to it: a title that is an
    ordinary word as such (ordinary_word_names.py)."""
    titles = list(library)
    words = {title.strip() for title in titles if isinstance(title, OrdinaryWordTitle)}
    found = protect(question, noted)
    every = protect(question, [*noted, *titles])
    return [*found, *((OrdinaryWordName if name in words else UnfoundBossName)(name) for name in every if name not in found)]


class NamesForTheAnswer(NamedTuple):
    """``names``: what to cover the answer by; none, and the answer stays as it is. ``holding``: those of them whose
    sentence waits while it may still name one. ``waiting``: unfound names the answer does not write yet, whose
    forming words alone wait (``waiting_letters``). ``as_drawn``: read the AI's own cover marks as the screen does."""

    names: Sequence[str]
    holding: Sequence[str]
    waiting: Sequence[str] = ()
    as_drawn: bool = False


def reach_of_unfound_names(text: str, while_written: bool) -> int:
    """How many letters of ``text``, from the start, the library's names may cover. All of them, unless the answer
    holds a hidden part and something unusual: then the lines above the first mark, where a cover put round a sentence
    changes nothing below. None when that mark stands in from the edge: it may belong to a list item above it."""
    if holds_no_cover(text) or is_tidy(text, while_written):
        return len(text)
    at = 0
    for line in text.split("\n"):
        if is_marked(line):
            return 0 if line[:1] in (" ", "\t") else at
        at += len(line) + 1
    return len(text)


def names_that_count(names: Sequence[str], units: Sequence[str], while_written: bool) -> NamesForTheAnswer:
    """How to take ``names`` for the answer whose sentences are ``units``.

    Once an unfound name is written all of them cover: one that is not written covers nothing. It must not hold a
    sentence back, though, which would blink out on every "so" or "a": only its forming words wait."""
    if not any(isinstance(name, UnfoundBossName) for name in names):
        return NamesForTheAnswer(names, names)
    found = [name for name in names if not isinstance(name, UnfoundBossName)]
    unfound = as_this_answer_uses_them("".join(units), [name for name in names if isinstance(name, UnfoundBossName)])
    if not any(named_units(units, unfound)):
        return NamesForTheAnswer(found, found, unfound if while_written else [])
    # Asked by the letters only: asked one by one as they are read, 29 names took most of the time of a step. A name
    # this takes for unwritten still covers its sentence; only its forming words wait, not the whole sentence.
    low = "".join(units).lower()
    unwritten = [name for name in unfound if name.lower() not in low]
    holding = [*found, *(name for name in unfound if name not in unwritten)]
    return NamesForTheAnswer([*found, *unfound], holding, unwritten if while_written else [], as_drawn=not found)


def waiting_letters(handed_on: str, waiting: Sequence[str], split: Callable[[str], Sequence[str]]) -> int:
    """How many letters at the end of ``handed_on`` to cut because they may become one of ``waiting``, the marks typed
    after them with them. ``split`` cuts a text into its sentences.

    Words beside a mark on its own line are left: without them it would read as a block's end, "```b" as "```"."""
    if not waiting:
        return 0
    words = _TRAILING_MARKS_RE.sub("", handed_on)
    found = forming_letters(split(words), waiting)
    kept = words[: len(words) - found]
    if not found or _MARK_ON_THEIR_LINE_RE.search(kept):
        return 0
    kept = _CODE_MARK_RE.sub("", kept)  # "`" or "``" right before them goes too: alone it would stand there as a tick
    return len(handed_on) - len(kept)


def forming_letters(units: Sequence[str], names: Sequence[str]) -> int:
    """How many letters at the end of the answer may still become one of ``names``."""
    if not units or not names:
        return 0
    text = "".join(units)
    place = growing_from(text, names)
    kept = 0 if place is None else len(text) - place
    last = units[-1]
    if not _SENTENCE_ENDED_RE.search(last):
        wanted = [" ".join(name.lower().split()) for name in names]
        for word in _WORD_START_RE.finditer(last):
            tail = " ".join(last[word.start() :].lower().split())
            if any(len(tail) < len(name) and name.startswith(tail) for name in wanted):
                return max(kept, len(last) - word.start())
    return kept
