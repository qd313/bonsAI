"""Title: A boss typed earlier never shows a hidden one beside him

Purpose: A name typed earlier in the chat opens what names only him. "Broken Vessel is moved by the Radiance" names a
boss never typed as well, one that nothing covers on its own, so the whole sentence keeps the cover it would have had.

Used for: answer/response_verify.py and answer/thinking_cover.py (which sentences stay covered, and which wait while
they are written) and spoilers/button_names.py (the same for a button and a step). spoilers/named_earlier.py makes
the lists of names and hands them over on the turn's names to cover: ``beside`` for the answer, and
``beside_always`` for the thinking, the buttons and the steps, which show no name a list of bosses may show.

Solves: Taking the typed name out of the names to cover also uncovered every other word of its sentences.

Does not: Cover anything a turn without the typed names would have left open, or decide which names were typed or
are hidden.

How it works: a sentence here may run over a broken line. It stays covered when it holds a name typing opened and a
name still hidden. So does a sentence right behind one with an opened name that starts by pointing back ("He is
really ...") and names a hidden one, and the next such one behind it. An opened name counts as a plain word here,
however it is written: this only ever matters beside a hidden name. A typed name that holds a hidden one ("Phantom
Ganon", "Big Smoke") is set aside before the hidden ones are looked for. While an answer is written, a sentence with
an opened name, or one behind it that points back, waits until it has ended: it may still go on to name a hidden
one. Where broken marks would have put the whole answer under one cover without the typed names, it stays there.
"""

from __future__ import annotations

import re
from typing import Callable, NamedTuple, Optional, Sequence

from backend.spoilers.boss_list_cover import _LINE_MARKS_RE
from backend.spoilers.protected_name_matching import (
    could_be_growing_into_a_protected_name,
    letters_of_a_forming_name,
    named_units,
)

# The end of a sentence or of a line's last one. A colon ends none: what it announces is told on the next line.
_ENDED_RE = re.compile(r"[.!?][*_\"'\u201d\u2019)\]]*[ \t]*$")
# A sentence still being written has ended only where the answer is also cut there, with the blank behind the stop:
# without it "deals 2." may still become "2.5", and 'says "jump." and' goes on.
_SURELY_ENDED_RE = re.compile(r"[.!?]\s+$")
# How the cover over a whole answer starts (opens_nothing.py).
_WHOLE_COVER = "```bonsai-spoiler shut\n"
_ANNOUNCES_RE = re.compile(r":[*_\"'\u201d\u2019)\]]*\s*$")
# A full stop that ends no sentence.
_SHORTENED_RE = re.compile(r"\b(?:e\.g|i\.e|vs|[Mm]rs?|Ms|Dr|St|Lt|Sgt|Gen|Capt|[A-Z])\.\s*$")
# A line that starts something of its own: a list entry, a heading, a quote, a table row, a mark, an empty line.
_OWN_LINE_RE = re.compile(r"[ \t]*(?:(?:[-*+\u2022]|\d{1,3}[.)])(?:[ \t]|$)|[#>|]|```|~~~|\r?\n|$)")
# The last line when too little of it is written to say which kind it is: it may still go on the line above.
_UNTOLD_LINE_RE = re.compile(r"[ \t]*(?:[-*+\u2022]|\d{1,3}[.)]?|`{1,2}|~{1,2})?")
# What a sentence about somebody named just before starts with, behind its list or heading marks.
_POINTS_BACK_RE = re.compile(
    r"[\W_]*(?:(?:and|but|so|then|also)\b[\s,]+)?(?:he|she|it|they|him|his|her|hers|its|their|them|this|these|those|"
    r"that|the (?:boss|fight|battle|fighter))\b",
    re.IGNORECASE,
)


def _goes_on(unit: str, after: str) -> bool:
    """True when ``after`` belongs to the sentence ``unit`` is part of."""
    if not unit.endswith("\n"):
        return not _ENDED_RE.search(unit) or bool(_SHORTENED_RE.search(unit))
    if _ANNOUNCES_RE.search(unit):
        return True
    if not unit.strip() or unit.lstrip().startswith("#"):
        return False
    if _ENDED_RE.search(unit.rstrip("\r\n")) and not _SHORTENED_RE.search(unit):
        return False
    return not after.endswith("\n") and bool(_UNTOLD_LINE_RE.fullmatch(after)) or not _OWN_LINE_RE.match(after)


def _still_about_him(after: bool, sentence: Sequence[str], names_him: bool) -> bool:
    """Whether a sentence behind this one that points back means an opened boss. ``after``: whether this one could.
    A list's number or a mark alone changes nothing; an empty line ends the paragraph."""
    text = "".join(sentence)
    if not re.search(r"[^\W\d_]", text):
        return after and bool(text.strip() or not text.endswith("\n"))
    return names_him or after and _points_back(text)


def _points_back(text: str) -> bool:
    return bool(_POINTS_BACK_RE.match(_LINE_MARKS_RE.sub("", text)))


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
    beside_always: "Optional[Beside]" = None

    def __bool__(self) -> bool:
        """Typing may take off every name and still leave a sentence to cover for a hidden one beside it."""
        return len(self) > 0 or bool(self.beside or self.beside_always)


def carrying(names: list, typed: str, beside: "Optional[Beside]", always: "Optional[Beside]" = None) -> list:
    """``names``, carrying ``typed``, ``beside`` and ``always`` to the covers, which read them off the list."""
    if not typed and not beside and not always:
        return names
    if type(names) is list:
        names = NamesAfterTyping(names)
    names.typed_before, names.beside, names.beside_always = typed, beside, always  # a TurnNames keeps its own bosses
    return names


class Beside(NamedTuple):
    """``opened``: the names typing took off this turn's covers. ``hidden``: the names never typed. ``own``: typed
    names that hold one of ``hidden``. ``without``: the names this turn would cover had nothing been typed."""

    opened: Sequence[str]
    hidden: Sequence[str]
    own: Sequence[str] = ()
    without: Sequence[str] = ()

    def _read(self, units: Sequence[str], bare: Callable[[str], str]) -> tuple[list[bool], list[bool]]:
        """For each unit, whether it names an opened boss, and whether a hidden one. A name over two units counts
        for both, and a fence mark takes no word of a hidden name away."""
        text = "".join(units)
        for name in sorted(self.own, key=len, reverse=True):
            alone = rf"(?<![A-Za-z0-9]){re.escape(name)}(?![A-Za-z0-9])"
            text = re.sub(alone, lambda found: "|" * len(found[0]), text, flags=re.IGNORECASE)
        aside, at = [], 0
        for unit in units:
            aside.append(text[at : at + len(unit)])
            at += len(unit)
        # Also with the line breaks taken for blanks: a name may be broken where a heading ends.
        flat = [unit.replace("\n", " ").replace("\r", " ") for unit in aside]
        readings = (named_units(aside, self.hidden), named_units(aside, self.hidden, bare), named_units(flat, self.hidden))
        return named_units(units, self.opened, bare), [any(found) for found in zip(*readings)]

    def both(self, units: Sequence[str], bare: Callable[[str], str] = str) -> bool:
        """True when ``units``, read as one, name an opened boss and a hidden one."""
        opened, hidden = self._read(units, bare)
        return any(opened) and any(hidden)

    def _judged(self, units: Sequence[str], bare: Callable[[str], str]) -> tuple[list[bool], bool]:
        """Which units stay covered, and whether the sentence before the last one is about an opened boss."""
        opened, hidden = self._read(units, bare)
        out, at, after, before = [False] * len(units), 0, False, False
        for sentence in _sentences(units):
            here = slice(at, at + len(sentence))
            names_him = any(opened[here])
            if any(hidden[here]) and (names_him or after and _points_back("".join(sentence))):
                out[here] = [True] * len(sentence)
            before, after = after, _still_about_him(after, sentence, names_him)
            at += len(sentence)
        return out, before

    def covered(self, units: Sequence[str], named: Sequence[bool], bare: Callable[[str], str] = str) -> list[bool]:
        """``named``, the sentences the turn's names cover, and those that stay covered beside a typed name."""
        return [a or b for a, b in zip(named, self._judged(units, bare)[0])]

    def waiting(self, units: Sequence[str], named: Sequence[bool], bare: Callable[[str], str] = str) -> int:
        """How many letters at the end of an answer still being written wait: an unfinished sentence that names an
        opened boss, or may be about to, or may point back at one. ``named``: what the turn's names cover, which
        needs no waiting."""
        sentences = _sentences(units)
        if not sentences:
            return 0
        last = sentences[-1]
        text = "".join(last)
        if _SURELY_ENDED_RE.search(last[-1]) and not _SHORTENED_RE.search(last[-1]):
            return 0
        covered, before = self._judged(units, bare)
        if all(named[len(units) - len(last) :]) or all(covered[len(units) - len(last) :]):
            return 0
        # Too little to say how it starts, or it points back.
        points = before and (not re.search(r"[^\W\d_]\W", _LINE_MARKS_RE.sub("", text)) or _points_back(text))
        forming = could_be_growing_into_a_protected_name(bare(last[-1]), self.opened)
        forming = forming or letters_of_a_forming_name(last, self.opened, bare)
        return len(text) if points or forming or any(named_units(last, self.opened, bare)) else 0

    def keeping_a_whole_cover(self, text: str, covered: str, cover: Callable[..., str], writing: bool) -> str:
        """``covered``, or the one cover over everything that ``text`` had without the typed names."""
        before = cover(text, self.without, hold_back_incomplete_trailing=writing)
        whole = _WHOLE_COVER
        return before if before.startswith(whole) and not covered.startswith(whole) else covered
