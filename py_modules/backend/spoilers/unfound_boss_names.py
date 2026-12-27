"""Title: A boss name that no note of this question brought

Purpose: The game's other bosses are covered too, not only those of the notes found (knowledge/
boss_names_of_game.py). They are covered the way the found ones are, sentence by sentence, and count only where
the answer writes one. Where no found name counts beside them, the AI's own marks are read as the screen draws
them.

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

from backend.spoilers.protected_name_matching import (
    could_be_growing_into_a_protected_name,
    letters_of_a_forming_name,
    named_units,
)

_SENTENCE_ENDED_RE = re.compile(r"(?:[.!?]\s*|\n)$")


class UnfoundBossName(str):
    """A protected name this turn has from the library's list of the game's bosses, and from no found note."""


def names_with_unfound(
    question: str,
    noted: Sequence[str],
    library: Iterable[str],
    protect: Callable[[str, Iterable[str]], list[str]],
) -> list[str]:
    """``protect`` of the found notes' titles, then, marked, what the library's titles add to it."""
    found = protect(question, noted)
    every = protect(question, [*noted, *library])
    return [*found, *(UnfoundBossName(name) for name in every if name not in found)]


class NamesForTheAnswer(NamedTuple):
    """``names``: what to cover the answer by. ``kept_back``: letters at its end to hold when there are no names.
    ``as_drawn``: read the AI's own cover marks the way the screen draws them."""

    names: Sequence[str]
    kept_back: int = 0
    as_drawn: bool = False


def names_that_count(names: Sequence[str], units: Sequence[str], while_written: bool) -> NamesForTheAnswer:
    """How to take ``names`` for the answer whose sentences are ``units``.

    With a found name among them, or an unfound one written, all of them count. Otherwise the answer stays as it
    is, and while it is written only an end that may be becoming a name is kept back."""
    if not any(isinstance(name, UnfoundBossName) for name in names):
        return NamesForTheAnswer(names)
    plain = [str(name) for name in names]
    if any(not isinstance(name, UnfoundBossName) for name in names):
        return NamesForTheAnswer(plain)
    if any(named_units(units, plain)):
        return NamesForTheAnswer(plain, as_drawn=True)
    if not while_written or not units:
        return NamesForTheAnswer([])
    kept = letters_of_a_forming_name(units, plain)
    if not _SENTENCE_ENDED_RE.search(units[-1]) and could_be_growing_into_a_protected_name(units[-1], plain):
        kept = max(kept, len(units[-1]))
    return NamesForTheAnswer([], kept)
