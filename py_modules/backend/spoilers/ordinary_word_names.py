"""Title: A boss whose only name is an ordinary word

Purpose: Red Dead Redemption 2's only boss note is "Bear", so every sentence with "bear" went under a cover, "Bear
in mind..." too. Such a name counts only where it is written as a name.
Used for: protected_name_matching.named_units (where it counts, in the answer and the thinking),
unfound_boss_names.py (which of the library's names are such words), response_verify.py (its word waits at the end
of a live answer while it cannot be told) and strategy_spoiler_policy.py (the choice buttons and the step list).
Solves: Ordinary sentences hidden for a boss the answer never spoke of.
Does not: Touch a name a found note of the question brought: that one counts everywhere. Nor a name the library
never writes in small letters, or one taken out of a longer title ("Hornet in Greenpath").

How it works: no list is kept by hand. A title is an ordinary word when it is one word that the library's own notes
also write in small letters (knowledge/boss_names_of_game.py). It counts where it starts with a capital. A capital
that only starts a sentence does not count when a small word follows it ("Bear in mind"), unless the answer also
uses it as a name in the middle of a sentence. On a button or a step every capital one counts.
"""

from __future__ import annotations

import re
from typing import Sequence

from backend.spoilers.name_reading import mentions_as_read

# What can stand before a line's first word: indent, quote, list, table and heading marks, bold and italics.
_LINE_MARKS_RE = re.compile(r"[ \t]*(?:(?:[-*+\u2022]|\d{1,9}[.)]|#{1,6}|>|\|)[ \t]*)*")
_AROUND_A_WORD = " \t\r\n*_~`\"'()[]\u201c\u2018\u201d\u2019"
_ENDS_A_SENTENCE = tuple(".!?:\u2026\u2014\u2013-|")
_SMALL_WORD_RE = re.compile(r"[ \t]+[a-z]")


class OrdinaryWordTitle(str):
    """A boss note's title that is one word the library also writes in small letters."""


class UnfoundBossName(str):
    """A protected name this turn has from the library's list of the game's bosses, and from no found note."""


class OrdinaryWordName(UnfoundBossName):
    """Such a name that is an ordinary word too. ``as_a_name``: the answer in hand uses it as one."""

    as_a_name = False


def kept(name: str) -> str:
    """``name`` without outer blanks; an ordinary word stays marked as one."""
    return name if isinstance(name, OrdinaryWordName) else name.strip()


def _starts_a_sentence(text: str, at: int) -> bool:
    line_start = text.rfind("\n", 0, at) + 1
    line = text[line_start:at]
    marks = _LINE_MARKS_RE.match(line).group()
    before = line[len(marks) :].rstrip(_AROUND_A_WORD)
    if before:
        return before.endswith(_ENDS_A_SENTENCE)
    if marks.strip():
        return True  # a list item, a heading or a quote starts one
    above = text[:line_start]
    words = above.rstrip(_AROUND_A_WORD)
    return not words or words.endswith(_ENDS_A_SENTENCE) or above.endswith("\n\n")


def _capitals(text: str, name: str) -> list[tuple[int, int]]:
    """Where ``text`` writes ``name`` with a capital first letter: as a person reads it (marks off), or letter for
    letter ("Bear]" reads as one word with what follows, and the name stands there all the same)."""
    written = re.finditer(rf"(?<![A-Za-z0-9]){re.escape(name)}s?(?![A-Za-z0-9])", text, re.IGNORECASE)
    found = {found.span() for found in written}
    found.update((start, end) for start, end, _ in mentions_as_read(text, [name]))
    return sorted(span for span in found if text[span[0]].isupper())


def _used_as_a_name(text: str, name: str) -> bool:
    return any(not _starts_a_sentence(text, start) for start, _ in _capitals(text, name))


def as_this_answer_uses_them(text: str, names: Sequence[str]) -> list[str]:
    """``names`` with every ordinary word ``text`` uses as a name marked so."""
    out: list[str] = []
    for name in names:
        if isinstance(name, OrdinaryWordName) and _used_as_a_name(text, name):
            name = OrdinaryWordName(name)
            name.as_a_name = True
        out.append(name)
    return out


def word_mentions(text: str, names: Sequence[str]) -> list[tuple[int, int, str]]:
    """Where ``text`` names one of the ordinary words ``names`` as a name, in the shape of ``mentions_as_read``."""
    out: list[tuple[int, int, str]] = []
    for name in names:
        anywhere = name.as_a_name or _used_as_a_name(text, name)
        out += [
            (start, end, "")
            for start, end in _capitals(text, name)
            if anywhere or not (_starts_a_sentence(text, start) and _SMALL_WORD_RE.match(text, end))
        ]
    return out


def cut_before_an_untold_word(text: str, names: Sequence[str]) -> str:
    """``text``, a live answer, without an ordinary word at its very end that may still be "Bear in mind" or the
    boss: the next letters say which. Shown or covered now, it would change in front of the person."""
    cut = len(text)
    for name in names:
        if not isinstance(name, OrdinaryWordName) or _used_as_a_name(text, name):
            continue
        for start, end in _capitals(text, name):
            if not text[end:].strip(" \t*_") and _starts_a_sentence(text, start):
                cut = min(cut, start)
    return text if cut == len(text) else text[:cut].rstrip("*_")
