"""Title: The spoiler cover of the AI's thinking

Purpose: The thinking is drawn as plain text, so no cover can be drawn there: a sentence that names a protected thing,
and the words of a cover the AI wrote in it, are swapped for a short placeholder.
Used for: response_verify.build_live_spoiler_cover (the live thinking line) and game_ai_request.py (the saved
reasoning).
Solves: Names and marked words in plain view while the AI thinks, and in the fold afterwards.
Does not: Cover the answer (response_verify.py does) or decide which names are protected.
"""
from __future__ import annotations

import re
from typing import Optional, Sequence

from backend.answer.sentence_units import _split_sentence_units, _trailing_unit_is_terminated
from backend.spoilers.beside_a_hidden_name import Beside, carrying
from backend.spoilers.ordinary_word_names import cut_before_an_untold_word, kept
from backend.spoilers.protected_name_matching import (
    could_be_growing_into_a_protected_name,
    letters_of_a_forming_name,
    named_units,
)
from backend.spoilers.thinking_covers import hide_covers_in_thinking
from backend.spoilers.unfound_boss_names import UnfoundBossName, names_that_count, waiting_letters

# The model's thinking is drawn as plain text, never markdown (reasoningDisplay.ts's own words:
# "drawn as ordinary text") -- a ```bonsai-spoiler``` fence would not hide anything there, only
# add backtick noise, and the model's own thinking sometimes quotes that exact fence syntax back
# at itself (it is reading its own instructions). Strip any ``` run, with or without a language
# tag, on sight.
_RAW_FENCE_MARKER_RE = re.compile(r"```[a-zA-Z0-9_-]*")

HIDDEN_WORDS = "[hidden]"

_MARKS_RE = re.compile(r"(?:`{3,}|~{3,})(?:[ \t]*bonsai[\w-]*)?")


def _bare_of_marks(unit: str) -> str:
    return _RAW_FENCE_MARKER_RE.sub("", unit)


def cover_thinking_text(
    text: str,
    protected_names: Sequence[str],
    *,
    hold_back_incomplete_trailing: bool = False,
) -> str:
    """The spoiler cover applied to the model's own thinking, not just its answer.

    Measured on the Deck: the live thinking line and the saved reasoning
    shown in the fold afterwards both named a protected boss/enemy in plain words in 4 of 6
    tries, plus raw ```bonsai-spoiler``` marker text twice. Sentence-finding and the
    still-forming-name holdback are shared with ``cover_named_spoilers``; the only
    difference is what happens to a sentence that names a protected thing -- there is no
    markdown fence to hide it behind here, so it is replaced with a short placeholder instead of
    wrapped.
    """
    if not text:
        return text
    beside = getattr(protected_names, "beside_always", None)
    if any(isinstance(name, UnfoundBossName) for name in protected_names or ()):
        # The library's names are taken out of what would be shown anyway. Taken out first, a sentence of theirs
        # changed the marks left behind, and the words of a cover the AI had written came into view.
        found = [name for name in protected_names if not isinstance(name, UnfoundBossName)]
        first = cover_thinking_text(
            text, carrying(found, "", None, beside), hold_back_incomplete_trailing=hold_back_incomplete_trailing
        )
        # An ordinary word is told by how the whole thinking uses it, hidden sentences and all.
        shown = _without_the_names(first, protected_names, hold_back_incomplete_trailing, judged=text if beside else "")
        # Only a name in two parts can lose one of them, and only where the first step hid something.
        in_parts = [name for name in protected_names if re.search(r"\W", name.strip())]
        if not in_parts or HIDDEN_WORDS not in first:
            return shown
        return _without_named_sentences(shown, text, in_parts)
    # The covers last, so a cover never takes away the name its sentence was hidden for.
    text = _without_the_names(text, protected_names or (), hold_back_incomplete_trailing, beside)
    return _bare_of_marks(hide_covers_in_thinking(text, HIDDEN_WORDS))


def _without_the_names(
    text: str, protected_names: Sequence[str], hold_back_incomplete_trailing: bool, beside: Optional[Beside] = None,
    judged: str = "",
) -> str:
    """``cover_thinking_text`` for the names alone."""
    if not text:
        return text  # all of it held back already
    if hold_back_incomplete_trailing:
        text = cut_before_an_untold_word(text, protected_names)
    if not text:
        return text  # one word so far, which may still be an ordinary one or a boss
    counted = names_that_count(protected_names, _split_sentence_units(judged or text), hold_back_incomplete_trailing)
    names = [kept(n) for n in counted.names if (n or "").strip()]
    if not names and not beside:
        return text[: len(text) - waiting_letters(text, counted.waiting, _split_sentence_units)]
    return _hide_named_sentences(
        text, names, hold_back_incomplete_trailing, counted.holding, counted.waiting, beside
    )


def _without_named_sentences(shown: str, text: str, protected_names: Sequence[str]) -> str:
    """``shown`` without what is left of a sentence of ``text`` that names anyone, all names read together: a name
    hidden first can take its sentence away and leave the other half of a second name standing."""
    units = _split_sentence_units(text)
    names = [kept(n) for n in names_that_count(protected_names, units, False).names if (n or "").strip()]
    for unit, named in zip(units, named_units(units, names, _bare_of_marks) if names else []):
        for piece in _MARKS_RE.split(unit) if named else []:
            words = piece.strip()
            if re.search(r"\w", words):  # only ever takes words out of what is shown
                shown = re.sub(rf"(?<!\w){re.escape(words)}(?!\w)", lambda _found: HIDDEN_WORDS, shown)
    return shown


def _hide_named_sentences(
    text: str, names: Sequence[str], hold_back_incomplete_trailing: bool, holding, waiting,
    beside: Optional[Beside] = None,
) -> str:
    """Every sentence naming a protected thing swapped for the placeholder. Its fence marks stay, for the covers."""
    units = _split_sentence_units(text)
    named = named_units(units, names, _bare_of_marks)
    if beside:
        named = beside.covered(units, named, _bare_of_marks)
    left = len(text)
    if hold_back_incomplete_trailing:
        hold_back_len = letters_of_a_forming_name(units, holding, _bare_of_marks)
        last_unit = _bare_of_marks(units[-1]) if units else ""
        if (
            not _trailing_unit_is_terminated(last_unit)
            and not named[-1]
            and could_be_growing_into_a_protected_name(last_unit, holding)
        ):
            hold_back_len = max(hold_back_len, len(units[-1]))
        if beside:
            kept_units = _split_sentence_units(text[: len(text) - hold_back_len])
            hold_back_len += beside.waiting(kept_units, named_units(kept_units, names, _bare_of_marks), _bare_of_marks)
        left -= hold_back_len
    handed_on = text[: max(left, 0)]
    room = len(handed_on) - waiting_letters(handed_on, waiting, _split_sentence_units)
    out: list[str] = []
    for unit, is_named in zip(units, named):
        if left <= 0 or room <= 0:
            break
        left -= len(unit)
        unit, room = unit[:room], room - len(unit)
        if is_named:
            stripped = unit.rstrip()
            trailing_ws = unit[len(stripped) :]
            marks = "".join(re.findall(r"(?:`{3,}|~{3,})(?:[ \t]*bonsai[\w-]*)?", unit))
            out.append(f"{marks}{HIDDEN_WORDS}{trailing_ws}" if stripped else unit)
        else:
            out.append(unit)
    return "".join(out)
