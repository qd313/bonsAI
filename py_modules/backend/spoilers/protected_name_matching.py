"""Title: Finding a protected name in the answer's words

Purpose: Say whether a sentence names a protected thing (a boss or a story person the question did not name), and
whether the words still being typed could be turning into such a name.

Used for: response_verify.py, for the covers of the live and the finished answer and for the model's thinking;
main.py, which calls ``forget_answer_text()`` when a question is over.

Solves: One place for the question "does this name stand here", so the cover, the hold-back and the thinking agree.

Does not: Decide which names are protected (strategy_spoiler_policy.py), or cut the answer into sentences and put the
covers in (response_verify.py). The choice buttons and the step list swap a name out instead of covering it
(button_names.words_without_protected_names, which ends with ``swap_names_as_read()``).

How it works: a name is found two ways, and either is enough. As written: a whole word or phrase, letter for letter,
with or without one more "s". As a person reads it (name_reading.py): marks off, and over a line break, so a name can
run from one sentence unit into the next and both are named. The growing test does the same for the words still being
typed: every word-started tail is tried against the start of each name.
"""

import re
from functools import lru_cache
from typing import Callable, Sequence

from backend.spoilers.name_reading import forget_read_text, growing_from, mentions_as_read
from backend.spoilers.ordinary_word_names import OrdinaryWordName, word_mentions

_PROTECTED_NAME_RE_CACHE: dict[str, "re.Pattern[str]"] = {}
_CLOSING_MARKS_RE = re.compile(r"(?:[*_~`]|\](?:\([^()\n]*\))?)*")


def _protected_name_pattern(name: str) -> "re.Pattern[str]":
    pat = _PROTECTED_NAME_RE_CACHE.get(name)
    if pat is None:
        pat = re.compile(rf"(?<![a-z0-9]){re.escape(name.lower())}s?(?![a-z0-9])")
        _PROTECTED_NAME_RE_CACHE[name] = pat
    return pat


def unit_mentions_protected_name(unit: str, names: Sequence[str]) -> bool:
    return _mentions(unit, tuple(names))


@lru_cache(maxsize=1024)  # every sentence already written is asked about again with each piece that arrives
def _mentions(unit: str, names: tuple[str, ...]) -> bool:
    low = unit.lower()
    return any(_protected_name_pattern(n).search(low) for n in names)


def forget_answer_text() -> None:
    """Give back what was kept of an answer's text between its pieces. Called when the question is over."""
    _mentions.cache_clear()
    forget_read_text()


_WORD_START_RE = re.compile(r"\b\w")


def could_be_growing_into_a_protected_name(unit: str, names: Sequence[str]) -> bool:
    """True when the still-being-typed tail of ``unit`` could still turn into a protected name
    once more characters arrive -- "Soul Ma" does not yet match ``unit_mentions_protected_name``
    against "Soul Master", so without this check it would show on screen, uncovered, for exactly
    as long as it takes the rest of the word to arrive.

    Tries every word-boundary-starting suffix of ``unit`` (not just its last single word, so a
    name's *second* word forming -- "Soul Ma" against "Soul Master" -- is caught too) against
    being a prefix of a protected name; a suffix already as long as the full name is skipped,
    since a real match there would already have been caught above.
    """
    low = re.sub(r"\s+", " ", unit.strip().lower())
    if not low:
        return False
    for name in names:
        name_low = re.sub(r"\s+", " ", (name or "").strip().lower())
        if not name_low:
            continue
        for wm in _WORD_START_RE.finditer(low):
            suffix = low[wm.start() :]
            if len(suffix) >= len(name_low):
                continue
            if name_low.startswith(suffix):
                return True
    return False


def named_units(units: Sequence[str], names: Sequence[str], bare: Callable[[str], str] = str) -> list[bool]:
    """For each sentence unit, whether it names a protected thing. ``units`` join back to the text they were cut
    from; ``bare`` takes off a unit what the as-written test should not see."""
    text = "".join(units)
    # A boss whose name is an ordinary word counts only where it is written as a name (ordinary_word_names.py).
    words = [name for name in names if isinstance(name, OrdinaryWordName)]
    if words:
        names = [name for name in names if not isinstance(name, OrdinaryWordName)]
    found = sorted([*mentions_as_read(text, names), *word_mentions(text, words)])
    named: list[bool] = []
    start = reached = 0  # reached: the furthest end of a name that began before this unit ends
    next_one = 0
    for unit in units:
        end = start + len(unit)
        while next_one < len(found) and found[next_one][0] < end:
            reached = max(reached, found[next_one][1])
            next_one += 1
        named.append(reached > start or unit_mentions_protected_name(bare(unit), names))
        start = end
    return named


def letters_of_a_forming_name(units: Sequence[str], names: Sequence[str], bare: Callable[[str], str] = str) -> int:
    """How many letters at the end of the joined ``units`` to keep back because a name may still be on its way:
    from the first sentence of it that no cover will take."""
    text = "".join(units)
    place = growing_from(text, names)
    if place is None:
        return 0
    start = 0
    for unit, named in zip(units, named_units(units, names, bare)):
        if start + len(unit) > place and not named:
            return len(text) - start
        start += len(unit)
    return 0


def swap_names_as_read(text: str, names: Sequence[str], after_the: str, otherwise: str) -> str:
    """``text`` with every name a person still reads in it swapped out, with the marks around it: ``after_the`` where
    "the" stood before the name, ``otherwise`` elsewhere. For words that are drawn as they are, such as a button."""
    found = sorted(mentions_as_read(text, names, r"(?:(the|an?) )?", r"(?: boss)?"))
    out, done = "", 0
    for start, end, article in found:
        if start < done:
            continue
        start -= len(text[done:start]) - len(text[done:start].rstrip("*_~`["))
        end += len(_CLOSING_MARKS_RE.match(text, end).group())
        out += text[done:start] + (after_the if article == "the" else otherwise)
        done = end
    return out + text[done:]
