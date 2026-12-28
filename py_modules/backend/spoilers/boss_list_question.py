"""Title: Does the question ask for the list of bosses itself?

Purpose: "Which bosses are there?" may be answered with the bosses' names. This says whether a question is one of
those: it asks for the list, or for the first or the next boss, and for nothing else.

Used for: ask/ask_boss_list.py, once per turn that covers names.

Solves: Every boss of a story game is covered unless the question types his name, also when the names are what was
asked for.

Does not: Ask the AI, or guess. The whole question has to be one of the shapes below, so anything said beside it
("... and what happens after them") makes it an ordinary question and the covers stay as they are. A question about
the last, final or secret boss, or about an ending, is never one.

How it works: the words are lowered and marks dropped, a slip of one letter in a word of a shape is mended, the
game's own name and a boss typed after "after" are swapped for one word each, polite words are taken off both ends,
and what is left has to match a shape from start to end.
"""

from __future__ import annotations

import re
from typing import Iterable, Sequence

from backend.spoilers.ending_question_cover import question_asks_for_the_ending

# A question longer than this is never only a request for the list; it also bounds the work.
_MOST_WORDS = 24

# The words of the shapes: a slip in one of these is mended.
_WORDS = frozenset(
    "which what who whats whos boss bosses list name names show give tell are there the all every each this game "
    "first next after how many they them their does have comes come called fight face meet beat optional complete "
    "full main other order should any please can could you".split()
)
# Real words one letter away from one of those: left as typed.
_REAL = frozenset(
    "last lost loss bass boos most host past cost post mist lift fist just that then than these those here where when "
    "were why now new same came gate give live five wave has had shop slow snow tall call fall ball hall wall will "
    "well sell best test rest nest net one not far for from its her his him she some any off too two hey".split()
)
_SLIPS = {"ther": "there", "teh": "the", "hte": "the", "wat": "what", "wht": "what", "ar": "are", "r": "are", "u": "you", "al": "all"}

_GAME = r"(?:this game|the game|zzgame)"
_IN_GAME = rf"(?: (?:in|of|from|for|on) (?:{_GAME}|it))?"
_THE = r"(?:(?:all )?(?:of )?(?:the )?)"
_KIND = r"(?:(?:optional|main|other) )?"
_NOUN = (
    rf"(?:{_THE}(?:zzgame )?{_KIND}bosses(?: names?)?|{_THE}boss names?|(?:every|each) boss(?: name)?|"
    rf"(?:a |the )?(?:full |complete |whole )?(?:list|names?) of (?:{_THE}{_KIND}bosses|(?:every|each) boss)|"
    rf"{_THE}(?:zzgame )?boss(?:es)? list)"
)
_ASK = r"(?:who is|what is|whos|whats|which is)"
_AFTER = r"(?: after zzname)"
_I = r"(?:i|we|you)"
_SHAPES = tuple(
    re.compile(shape)
    for shape in (
        rf"(?:(?:list|name|show|give|tell)(?: me| us)? )?{_NOUN}{_IN_GAME}",
        rf"(?:which|what) {_KIND}bosses (?:are there|are optional|are|exist|are there to (?:fight|beat)|"
        rf"does (?:{_GAME}|it) have|there are|(?:do|will|can) {_I} (?:have to |need to |got to )?(?:fight|face|meet|beat)|"
        rf"are there){_IN_GAME}(?: there)?",
        rf"(?:which|what) {_KIND}bosses (?:are )?in {_GAME}",
        rf"(?:who|what|which) are {_THE}(?:zzgame )?{_KIND}bosses(?: names| called)?{_IN_GAME}",
        rf"(?:(?:give|show|tell)(?: me| us)? )?(?:{_ASK} )?(?:the )?(?:order of {_THE}bosses|boss order){_IN_GAME}",
        rf"which boss (?:should|do) {_I} fight first{_IN_GAME}",
        rf"(?:are there )?any (?:other )?bosses{_IN_GAME}",
        rf"(?:what|who) are the names of {_THE}bosses{_IN_GAME}",
        rf"tell(?: me| us)? (?:who|what|which) {_THE}bosses (?:are|there are){_IN_GAME}",
        rf"how many bosses(?: are there| are in {_GAME}| does (?:{_GAME}|it) have)?{_IN_GAME} and "
        rf"(?:(?:who|what) are (?:they|their names|they called)|their names|(?:name|list) them)",
        rf"(?:{_ASK} )?(?:the )?(?:name of the )?(?:very )?(?:first|next) boss(?: name)?{_AFTER}?"
        rf"(?: {_I} (?:will )?(?:fight|face|meet))?{_IN_GAME}",
        rf"which boss (?:is|comes) (?:first|next){_AFTER}?{_IN_GAME}",
        rf"(?:what|which) boss (?:is|comes){_AFTER}{_IN_GAME}",
        rf"{_ASK} (?:the )?boss{_AFTER}{_IN_GAME}",
    )
)
_LEADING = re.compile(
    r"^(?:(?:hey|hi|hello|ok|okay|so|um|bonsai|please|pls|plz|can you|could you|would you|will you|"
    r"do you know|i want to know|i would like to know|id like to know|let me know|i need|i want) )+"
)
_TRAILING = re.compile(r"(?: (?:please|pls|plz|thanks|thank you|for me|in order))+$")


def _plain(words: str) -> list[str]:
    low = (words or "").lower().replace("\u2019", "'").replace("'", "")
    return re.sub(r"[^a-z0-9]+", " ", low).split()


def _one_slip(typed: str, word: str) -> bool:
    """One letter missing, extra or wrong, or two neighbours swapped."""
    if typed == word or abs(len(typed) - len(word)) > 1:
        return False
    at = 0
    while at < min(len(typed), len(word)) and typed[at] == word[at]:
        at += 1
    if len(typed) != len(word):
        longer, shorter = (typed, word) if len(typed) > len(word) else (word, typed)
        return longer[at + 1 :] == shorter[at:]
    swapped = typed[at : at + 2] == word[at : at + 2][::-1] and typed[at + 2 :] == word[at + 2 :]
    return swapped or typed[at + 1 :] == word[at + 1 :]


def _mended(word: str) -> str:
    if word in _WORDS or word in _REAL:
        return word
    if word in _SLIPS:
        return _SLIPS[word]
    if len(word) < 3:
        return word
    near = [one for one in _WORDS if len(one) > 3 and _one_slip(word, one)]
    if "bosses" in near:
        return "bosses"
    return near[0] if len(near) == 1 else word


def _same_name(typed: Sequence[str], name: Sequence[str]) -> bool:
    return len(typed) == len(name) and all(
        one == other or len(other) >= 5 and _one_slip(one, other) for one, other in zip(typed, name)
    )


def _with_the_boss_after(words: list[str], boss_names: Iterable[str]) -> list[str]:
    """``words`` with a known boss typed after "after" swapped for one word; anything else typed there is left."""
    if "after" not in words:
        return words
    at = words.index("after") + 1
    before, rest = words[:at], words[at:]
    tail: list[str] = []
    for ending in (("in", "this", "game"), ("in", "the", "game"), ("in", "zzgame")):
        if tuple(rest[-len(ending) :]) == ending:
            rest, tail = rest[: -len(ending)], list(ending)
            break
    if rest in (["this", "one"], ["that", "one"], ["this"], ["that"], ["him"], ["her"], ["it"]):
        return [*before, "zzname", *tail]
    bare = rest[1:] if rest[:1] == ["the"] else rest
    bare = bare[:-1] if bare[-1:] == ["boss"] else bare
    for name in boss_names:
        known = _plain(name)
        if known and _same_name(bare, known[1:] if known[0] == "the" else known):
            return [*before, "zzname", *tail]
    return words


def _asked_first(words: list[str]) -> list[str]:
    """"after Hornet which boss is next" turned round: the asking first, the "after" behind it."""
    if words[:1] != ["after"]:
        return words
    at = next((n for n, word in enumerate(words) if word in ("which", "what", "who", "whos", "whats")), 0)
    return words[at:] + words[:at]


def asks_for_the_boss_list(question: str, game_titles: Iterable[str] = (), boss_names: Iterable[str] = ()) -> bool:
    """True when ``question`` asks which bosses there are, or who the first or next one is, and nothing else.

    ``game_titles``: the names this turn's game goes by. ``boss_names``: its bosses, for one typed after "after".
    """
    words = _plain(question)
    if not words or len(words) > _MOST_WORDS or question_asks_for_the_ending(question):
        return False
    said = " " + " ".join(words) + " "
    for title in sorted({" ".join(_plain(title)) for title in game_titles}, key=len, reverse=True):
        if title:
            said = said.replace(f" {title} ", " zzgame ").replace(f" {title}s ", " zzgame ")
    words = _asked_first([_mended(word) for word in said.split()])
    said = " ".join(_with_the_boss_after(words, boss_names))
    said = _TRAILING.sub("", _LEADING.sub("", said))
    # The word alone asks for nothing in particular.
    return said not in ("bosses", "the bosses") and any(shape.fullmatch(said) for shape in _SHAPES)
