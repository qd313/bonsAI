"""Title: A boss typed earlier never shows a hidden one beside him

Purpose: A name typed earlier in the chat opens what names only him. "Broken Vessel is moved by the Radiance" names a
boss never typed as well, one that nothing covers on its own, so the whole sentence keeps the cover it would have had.

Used for: answer/response_verify.py and answer/thinking_cover.py (which sentences stay covered, and which wait while
they are written) and spoilers/button_names.py (the same for a button and a step). spoilers/named_earlier.py makes
the two lists of names and hands them over on the turn's names to cover, as ``beside``.

Solves: Taking the typed name out of the names to cover also uncovered every other word of its sentences.

Does not: Cover anything a turn without the typed names would have left open, or decide which names were typed or
are hidden.

How it works: a sentence here may run over a broken line. It stays covered when it holds a name typing opened and a
name still hidden. A typed name that holds a hidden one ("Phantom Ganon", "Big Smoke") is set aside before the
hidden ones are looked for. While an answer is written, a sentence with an opened name waits until it has ended: it
may still go on to name a hidden one.
"""

from __future__ import annotations

import re
from typing import Callable, NamedTuple, Optional, Sequence

from backend.spoilers.protected_name_matching import (
    could_be_growing_into_a_protected_name,
    letters_of_a_forming_name,
    named_units,
)

# A sentence has ended, and the next one has begun: without the blank, "deals 2." may still become "2.5". A colon
# ends none: what it announces is told on the next line.
_ENDED_RE = re.compile(r"[.!?][*_\"'\u201d\u2019)\]]*[ \t]*$")
_SURELY_ENDED_RE = re.compile(r"[.!?][*_\"'\u201d\u2019)\]]*\s+$|\n[ \t]*\n$")
_ANNOUNCES_RE = re.compile(r":[*_\"'\u201d\u2019)\]]*\s*$")
# A full stop that ends no sentence.
_SHORTENED_RE = re.compile(r"\b(?:e\.g|i\.e|vs|[Mm]rs?|Ms|Dr|St|Lt|Sgt|Gen|Capt|[A-Z])\.[ \t]+$")
# A line that starts something of its own: a list entry, a heading, a quote, a table row, a mark, an empty line.
_OWN_LINE_RE = re.compile(r"[ \t]*(?:(?:[-*+\u2022]|\d{1,3}[.)])(?:[ \t]|$)|[#>|]|```|~~~|\r?\n|$)")


def _goes_on(unit: str, after: str) -> bool:
    """True when ``after`` belongs to the sentence ``unit`` is part of."""
    if not unit.endswith("\n"):
        return not _ENDED_RE.search(unit) or bool(_SHORTENED_RE.search(unit))
    if _ANNOUNCES_RE.search(unit):
        return True
    if _ENDED_RE.search(unit.rstrip("\r\n")) or not unit.strip() or unit.lstrip().startswith("#"):
        return False
    return not _OWN_LINE_RE.match(after)


def _sentences(units: Sequence[str]) -> list[list[str]]:
    found: list[list[str]] = []
    for unit in units:
        if found and _goes_on(found[-1][-1], unit):
            found[-1].append(unit)
        else:
            found.append([unit])
    return found


class NamesAfterTyping(list):
    """A turn's names to cover, with the names typed earlier that they were judged by beside this question, and
    what stays covered beside those."""

    typed_before = ""
    beside: "Optional[Beside]" = None

    def __bool__(self) -> bool:
        """Typing may take off every name and still leave a sentence to cover for a hidden one beside it."""
        return len(self) > 0 or bool(self.beside)


def carrying(names: list, typed: str, beside: "Optional[Beside]") -> list:
    """``names``, carrying ``typed`` and ``beside`` to the covers, which read them off the list."""
    if not typed and not beside:
        return names
    if type(names) is list:
        names = NamesAfterTyping(names)
    names.typed_before, names.beside = typed, beside  # a TurnNames keeps its own list of bosses
    return names


class Beside(NamedTuple):
    """``opened``: the names typing took off this turn's covers. ``hidden``: the names never typed. ``own``: typed
    names that hold one of ``hidden``."""

    opened: Sequence[str]
    hidden: Sequence[str]
    own: Sequence[str] = ()

    def _hides(self, units: Sequence[str], bare: Callable[[str], str]) -> bool:
        text = "".join(bare(unit) for unit in units)
        for name in sorted(self.own, key=len, reverse=True):
            text = re.sub(rf"(?<![A-Za-z0-9]){re.escape(name)}(?![A-Za-z0-9])", " ", text, flags=re.IGNORECASE)
        return any(named_units([text], self.hidden))

    def both(self, units: Sequence[str], bare: Callable[[str], str] = str) -> bool:
        """True when ``units``, read as one, name an opened boss and a hidden one."""
        return any(named_units(units, self.opened, bare)) and self._hides(units, bare)

    def covered(self, units: Sequence[str], named: Sequence[bool], bare: Callable[[str], str] = str) -> list[bool]:
        """``named``, the sentences the turn's names cover, and those of a sentence that names both."""
        out = list(named)
        at = 0
        for sentence in _sentences(units):
            if self.both(sentence, bare):
                out[at : at + len(sentence)] = [True] * len(sentence)
            at += len(sentence)
        return out

    def waiting(self, units: Sequence[str], named: Sequence[bool], bare: Callable[[str], str] = str) -> int:
        """How many letters at the end of an answer still being written wait: an unfinished sentence that names an
        opened boss, or may be about to. ``named``: what the turn's names cover, which needs no waiting."""
        sentences = _sentences(units)
        if not sentences:
            return 0
        last = sentences[-1]
        if _SURELY_ENDED_RE.search(last[-1]) or all(named[len(units) - len(last) :]) or self.both(last, bare):
            return 0
        text = "".join(last)
        forming = could_be_growing_into_a_protected_name(bare(last[-1]), self.opened)
        if any(named_units(last, self.opened, bare)) or forming or letters_of_a_forming_name(last, self.opened, bare):
            return len(text)
        return 0
