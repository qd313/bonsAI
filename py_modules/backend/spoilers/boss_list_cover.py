"""Title: What an answer to "which bosses are there" may show

Purpose: When the list of bosses was asked for, their names are readable. This says which of the sentences that name a
boss are no longer covered, and which hidden parts of the AI's hold nothing but that list and may be opened.

Used for: answer/response_verify.cover_named_spoilers, on a turn whose names are a ``TurnNames`` (ask/ask_boss_list.py
makes them). The names stay the turn's full list, so buttons, steps, thinking and notes cover as always.

Solves: The plugin covers whole sentences by the names in them, so a list of bosses was one long cover.

Does not: Decide what question asks for a list (boss_list_question.py) or which bosses a list may name
(boss_list_titles.py). Mend or read an unusual answer: with marks that are not whole and tidy nothing is opened, and
the answer is covered exactly as before.

How it works: a sentence opens when every name in it may be listed and it tells no story, judged by plain words. A
hidden part opens when each of its lines is such names, numbers, list marks, a known place or "optional", and the
lines beside it tell no story.
"""

from __future__ import annotations

import re
from typing import Callable, Iterable, NamedTuple, Optional, Sequence

from backend.spoilers.protected_name_matching import named_units
from backend.spoilers.tidy_answer import ONE_LINE_COVER_RE, holds_no_cover, is_tidy


class BossList(NamedTuple):
    """``listed``: the names a list may show. ``speaks_of_an_ending``: ending_question_cover's own test, handed in
    because that module reads the answer through response_verify.py, which imports this one. ``places``: places of
    the game, which may stand beside a name in a hidden list. ``games``: what the game is called, never read as
    story words. ``hidden``: last and secret bosses with no note (boss_list_unnoted.py), covered in this answer."""

    listed: frozenset[str]
    speaks_of_an_ending: Callable[[str], bool]
    places: Sequence[str] = ()
    games: Sequence[str] = ()
    hidden: Sequence[str] = ()


class TurnNames(list):
    """A turn's protected names, on a turn whose question asked for the list of bosses."""

    def __init__(self, names: Iterable[str], boss_list: BossList) -> None:
        super().__init__(names)
        self.boss_list = boss_list

    def __bool__(self) -> bool:
        """A game with no boss note has no names of its own to cover, and may still have names here."""
        carried = getattr(self, "beside", None) or getattr(self, "beside_always", None)
        return len(self) > 0 or bool(self.boss_list.hidden or carried)


# What could say who somebody is, or what becomes of him.
_WHO = (
    r"betray\w*|turn(?:s|ed|ing)? (?:out|against|into)|traitor\w*|villains?|mastermind|killer|behind (?:it|everything|the whole)|"
    r"(?:is|are|was|who) (?:actually|really|secretly)|(?:actually|really|secretly) (?:is|are|was)|"
    r"true (?:form|self|identity|face|name|villain|boss)|disguis\w*|impost[eo]r\w*|posing|pretend\w*|all along|"
    r"die[sd]?|dying|death\w*|dead|kill(?:s|ed|er)|murder\w*|sacrific\w*|daughters?|sons?|fathers?|mothers?|brothers?|"
    r"sisters?|wife|husband|child(?:ren)?|parents?|family|is (?:your|his|her|their)|becom(?:es?|ing)|became|transform\w*|"
    r"was once|used to be|possess\w*|final|finale|last (?:boss|fight|battle|one|enemy)|siblings?|offspring|born|"
    r"creat(?:ed|or)|serve[sd]|work(?:s|ed|ing) for|controlled by|in fact"
)
_WHO_RE = re.compile(rf"\b(?:{_WHO})\b", re.IGNORECASE)
# The same, and what else makes a sentence one of the story.
_STORY_RE = re.compile(
    rf"\b(?:{_WHO}|spoiler(?=s?\s*:| alert)|reveal\w*|secret\w*|truth|twist\w*|(?<!main )story(?![ -](?:boss|fight))|plot|endings?|corrupt\w*|"
    r"resurrect\w*|reborn|curse[sd]?)\b",
    re.IGNORECASE,
)
# What becomes of the game once a fight is over, unless the sentence goes on to the next fight.
_ONCE_BEATEN_RE = re.compile(
    r"\b(?:(?:after|once|when) (?:you|i|we)(?:'ve|'ll| have)? (?:beat|defeat|kill)\w*|after (?:beating|defeating|killing))\b",
    re.IGNORECASE,
)
_GOES_ON_RE = re.compile(r"\b(?:next|face|fight|meet|encounter)\b", re.IGNORECASE)
# A word that can only speak of somebody named above.
_SOMEBODY_RE = re.compile(
    r"\b(?:he|she|they|him|her|hers|his|their|them|it|its)\b|^[\W_]*(?:this|that|these|those)\b|"
    r"\b(?:the|this|that) (?:boss|fighter|one)\b",
    re.IGNORECASE,
)
# A sentence that only points at somebody: what it says is told by the sentence above.
_POINTS_BACK_RE = re.compile(r"[\W_]*(?:it|its|it's|he|she|they|that|that's|this is)\b", re.IGNORECASE)

_LINE_MARKS_RE = re.compile(r"^[ \t>]*(?:(?:[-*+\u2022]|\d{1,3}[.)]|#{1,6})[ \t]+)*")
# Words that say nothing, and the marks a list is written with. \x01 stands where a name was.
_SAYS_NOTHING_RE = re.compile(r"\b(?:optional|and|boss|bosses)\b", re.IGNORECASE)
_LEFT_OVER_RE = re.compile("[^\x01\\d\\s\\-\u2013\u2014:,.;()\\[\\]&/|+#]")

# The choice menu or step list at the very end of an answer, whole or still arriving: no line of it holds another
# mark or speaks of a spoiler, and nothing stands after it.
_MENU_AT_THE_END_RE = re.compile(
    r"(?m)^ {0,3}```bonsai-st[a-z-]*[ \t]*(?:\n(?![^\n]*(?:```|spoiler))[^\n]*)*(?:\n {0,3}```[ \t]*)?\s*\Z"
)
_HIDDEN_PART_RE = re.compile(r"(?m)^ {0,3}(```)bonsai-spoiler[ \t]*\n((?:(?!```).*\n)*?) {0,3}\1[ \t]*(?=\n|$)")


def _plain_enough(text: str, writing: bool) -> bool:
    words = _MENU_AT_THE_END_RE.sub("", text)  # the screen draws it as buttons
    if holds_no_cover(words) and "```" not in words and "~~~" not in words:
        return True
    return is_tidy(words, writing)


def _alternatives(words: Iterable[str]) -> str:
    return "|".join(re.escape(word) for word in sorted(set(words), key=len, reverse=True) if word.strip()) or r"(?!)"


def _without_own_words(text: str, names: Sequence[str], boss_list: BossList) -> str:
    """``text`` without the names and the game's title: "Gruz Mother" tells of no mother."""
    own = _alternatives([*names, *boss_list.games, *boss_list.places])
    return re.sub(rf"(?<![A-Za-z0-9])(?:{own})(?![A-Za-z0-9])", " ", text, flags=re.IGNORECASE)


def tells_of_a_story(words: str, speaks_of_an_ending: Callable[[str], bool]) -> bool:
    """True when ``words`` speak of a death, a family, a betrayal, an ending or the like."""
    once = _ONCE_BEATEN_RE.search(words)
    if once and not _GOES_ON_RE.search(words, once.end()):
        return True
    return bool(_STORY_RE.search(words)) or speaks_of_an_ending(words)


def _says_who(line: str, names: Sequence[str], boss_list: BossList) -> bool:
    """True when ``line``, beside a hidden list, could say who is hidden there: "The traitor is:". A finished
    sentence about somebody it names itself is about him."""
    finished = line.rstrip(" *_").endswith((".", "!", "?"))
    if finished and named_units([line], names)[0]:
        return False
    return bool(_WHO_RE.search(_without_own_words(line, names, boss_list)))


def _names_one(text: str, names: Sequence[str]) -> bool:
    return bool(text) and named_units([text], names)[0]


def still_covered(
    units: Sequence[str], named: list[bool], names: Sequence[str], boss_list: BossList, above: str = ""
) -> list[bool]:
    """Which sentences a list answer covers: of those ``named`` marks, and of those that only point at somebody
    named higher up ("She dies."). ``above``: the answer in front of these sentences."""
    others = named_units(units, [name for name in names if name not in boss_list.listed])
    out: list[bool] = []
    before = ""
    somebody = _names_one(above, names)
    for unit, is_named, by_another in zip(units, named, others):
        told = unit if not (is_named and _POINTS_BACK_RE.match(unit)) else before + unit
        story = tells_of_a_story(_without_own_words(told, names, boss_list), boss_list.speaks_of_an_ending)
        if is_named:
            out.append(by_another or story)
            somebody = True
        else:
            out.append(somebody and story and bool(_SOMEBODY_RE.search(unit)))
        if unit.strip():
            before = unit
    return out


def waits_for_its_end(units: Sequence[str], names: Sequence[str], above: str = "") -> bool:
    """True when the last sentence, still being written, names somebody or points at somebody named above: it may
    go on to tell something."""
    named = named_units(units, names)
    return named[-1] or bool(_SOMEBODY_RE.search(units[-1])) and (any(named) or _names_one(above, names))


def _is_the_list_alone(words: str, names: Sequence[str], boss_list: BossList) -> bool:
    """True when ``words`` are bosses a list may name, with nothing said about them."""
    listed = [name for name in names if name in boss_list.listed]
    name_re = re.compile(rf"(?<![A-Za-z0-9])(?:the )?(?:{_alternatives(listed)})s?(?![A-Za-z0-9])", re.IGNORECASE)
    places = _alternatives(boss_list.places)
    beside = re.compile(rf"(?:[(\[\-\u2013\u2014:|]|\b(?:in|at))[ \t]*(?:the )?(?:{places})(?![A-Za-z0-9])", re.IGNORECASE)
    heading = re.compile(rf"(?:the )?(?:{places})[ \t]*:", re.IGNORECASE)
    found = False
    for line in words.split("\n"):
        rest = name_re.sub("\x01", _LINE_MARKS_RE.sub("", line).replace("*", "").replace("_", "")).strip()
        if "\x01" in rest:
            found = True
            rest = beside.sub(" ", rest)
        elif heading.fullmatch(rest):
            continue
        if _LEFT_OVER_RE.search(_SAYS_NOTHING_RE.sub(" ", rest)):
            return False
    return found


def _line_beside(text: str, at: int, above: bool) -> Optional[str]:
    """The nearest line with words above or below ``at``; None for one below that is not finished yet."""
    if above:
        rows = text[:at].rstrip().split("\n")
        return rows[-1]
    rows = text[at:].lstrip("\n").split("\n")
    return rows[0] if len(rows) > 1 else None


def _open_the_lists(text: str, names: Sequence[str], boss_list: BossList, writing: bool) -> str:
    def _part(found: "re.Match[str]") -> str:
        below = _line_beside(text, found.end(), above=False)
        if below is None:
            if writing:
                return found[0]  # what follows may say who the name is
            below = text[found.end() :]
        beside = (_line_beside(text, found.start(), above=True), below)
        words = found[2].rstrip("\n")
        shut = not _is_the_list_alone(words, names, boss_list) or any(
            _says_who(line, names, boss_list) for line in beside if line
        )
        return found[0] if shut else words

    def _one_line(found: "re.Match[str]") -> str:
        start = text_now.rfind("\n", 0, found.start()) + 1
        end = text_now.find("\n", found.end())
        if end < 0 and writing:
            return found[0]
        line = text_now[start : end if end >= 0 else len(text_now)]
        above = _line_beside(text_now, start, above=True) if start else ""
        words = found[2].strip()
        # Only a part alone on its line: the plugin keeps words behind such a part covered with it.
        alone = _LINE_MARKS_RE.sub("", line).strip() == found[0]
        shut = not alone or not _is_the_list_alone(words, names, boss_list) or _says_who(above, names, boss_list)
        return found[0] if shut else words

    text_now = _HIDDEN_PART_RE.sub(_part, text)
    return ONE_LINE_COVER_RE.sub(_one_line, text_now)


def for_a_list_answer(
    text: str, names: Sequence[str], boss_list: Optional[BossList], writing: bool
) -> tuple[str, Optional[BossList]]:
    """``text`` with the hidden lists opened, and the list to cover it by: None where nothing may be opened."""
    if boss_list is None or not _plain_enough(text, writing):
        return text, None
    return _open_the_lists(text, names, boss_list, writing), boss_list
