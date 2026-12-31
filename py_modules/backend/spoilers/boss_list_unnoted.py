"""Title: Last, secret and surprise bosses that have no note

Purpose: The library has no note on many of them, so nothing knew to cover them: a list of bosses named Ganon, The
Radiance, GLaDOS or "Hades, your father" in plain view. They are written out here, game by game, by every name an AI
would use.

Used for: ask/ask_boss_list.py picks a turn's names; answer/response_verify.cover_named_spoilers covers them.

Solves: Only a note could put a name on the covered side.

Does not: Count anywhere but in an answer to "which bosses are there": any other answer, the thinking, the buttons and
the chat's name are as they were. Count a game's own title in a sentence about the game ("in Hades", "Hollow Knight's
bosses"), or a boss a list may name that holds one of these names ("Phantom Ganon"). Open anything: what it covers is
covered on top of what already is.

How it works: the words that only look like one of these names are set aside, the answer is covered once more by
these names, the words are put back, and every hidden part that holds one of the names is marked so that no name
typed in the question opens it on screen. A story game with nothing to add has an empty entry, and
tests/test_boss_list_unnoted.py fails until a new one has any.
"""

from __future__ import annotations

import re
from typing import Callable, Sequence

from backend.answer.sentence_units import _split_sentence_units, _trailing_unit_is_terminated
from backend.spoilers.strategy_spoiler_policy import name_appears_in_text
from backend.spoilers.unfound_boss_names import UnfoundBossName

UNNOTED: dict[str, tuple[str, ...]] = {
    "Baldur's Gate 3": (
        "Netherbrain", "Elder Brain", "The Emperor", "Orin", "Gortash", "Ketheric", "Raphael", "Ansur", "Myrkul",
        "Sarevok", "Auntie Ethel",
    ),
    "Black Mesa": (),  # its last boss has a note
    "Cyberpunk 2077": ("Smasher", "Kurt Hansen", "Hansen"),
    "Fallout 4": ("Father", "Shaun", "Maxson"),
    "Fallout: New Vegas": ("Lanius", "General Oliver", "Elijah", "Ulysses", "Salt-Upon-Wounds"),
    "Grand Theft Auto III - The Definitive Edition": ("Catalina",),
    "Grand Theft Auto IV": ("Dimitri", "Pegorino"),
    "Grand Theft Auto V": ("Devin Weston", "Weston", "Haines", "Wei Cheng", "Stretch"),
    "Grand Theft Auto: San Andreas - The Definitive Edition": ("Tenpenny", "Ryder", "Smoke"),
    "Hades": ("Hades", "Charon"),
    "Half-Life 2": ("Breen",),
    "Hollow Knight": (
        "The Hollow Knight", "Hollow Knight", "Pure Vessel", "Radiance", "Nightmare King", "Nightmare King Grimm",
    ),
    "Palworld": (),  # no story that ends with somebody
    "Paper Mario: The Thousand-Year Door": (
        "Shadow Queen", "Grubba", "Bowser", "Kammy Koopa", "Magnus 2.0",
    ),
    "Portal 2": ("GLaDOS",),
    "Red Dead Redemption 2": ("Dutch", "Micah", "Milton"),
    "The Elder Scrolls V: Skyrim Special Edition": (
        "Miraak", "Harkon", "Vyrthur", "Mercer Frey", "Ancano", "Karstaag", "Ebony Warrior",
    ),
    "The Legend of Zelda: Ocarina of Time": ("Ganon", "Ganondorf", "Nabooru"),
    # The ten games of 2026-12-31: from each wiki's boss pages, read by the writer and again by the checker.
    "Cult of the Lamb": (
        "The One Who Waits", "One Who Waits", "Narinder", "Chained One", "Baal", "Aym", "Marchosias", "Yngya",
        "Executioner", "Hagar", "Witness Agares", "Agares", "Bathin", "Astaroth", "Allocer",
    ),
    "Dave the Diver": (
        "Yawie", "Lusca", "Kronosaurus", "Phantom Jellyfish", "Helicoprion", "Giant Gadon", "Gadon", "Goblin Shark",
        "Clione", "Clione Queen", "Ebirah", "Torben",
    ),
    "Elden Ring": (
        "Radagon", "Elden Beast", "Promised Consort", "Queen Marika", "Godfrey", "Hoarah Loux", "Gideon Ofnir",
        "Sir Gideon", "Messmer", "Morgott", "Maliketh", "Gurranq", "Malenia", "Mohg", "Rykard",
        "God-Devouring Serpent", "Placidusax", "Fortissax", "Fire Giant", "Godskin Duo", "Romina", "Bayle", "Midra",
        "Metyr",
    ),
    "Grand Theft Auto VI": (
        "Aldo Méndez", "Aldo Mendez", "Giorgio Gallo", "Gallo", "Karkinos",
    ),
    "Hollow Knight: Silksong": (
        "Grand Mother Silk", "Mother Silk", "Lost Lace", "Bell Eater", "Lost Garmond", "Clover Dancers", "Karmelita",
        "Carmelita", "Plasmified Zango", "Watcher at the Edge", "Seth", "Crust King Khann", "Nyleth", "First Sinner",
        "The Unravelled", "Skull Tyrant", "Pinstress",
    ),
    "Monster Hunter: World": (
        "Xeno'jiiva", "Xeno", "Shara Ishvalda", "Fatalis", "Alatreon", "Safi'jiiva", "Zorah Magdaros", "Nergigante",
        "Velkhana", "Namielle", "Vaal Hazak", "Kulve Taroth", "Kushala Daora", "Teostra", "Lunastra", "Kirin",
        "Behemoth", "Leshen", "Deviljho", "Bazelgeuse", "Raging Brachydios", "Furious Rajang",
    ),
    "The Witcher 3: Wild Hunt": (
        "Eredin", "King of the Wild Hunt", "Caranthir", "Imlerith", "Nithral", "Crones", "Whispess", "Brewess",
        "Weavess", "Ladies of the Wood", "Dettlaff", "Beast of Beauclair", "Gaunter O'Dimm", "O'Dimm",
        "Master Mirror", "Man of Glass", "Olgierd", "The Caretaker", "Unseen Elder",
    ),
}

# Where a name that is also the game's title means the game.
_TITLE_BEFORE_RE = re.compile(
    r"\b(?:in|of|about|throughout|across|game|play(?:s|ed|ing)?|bosses (?:from|does))[ \t]+[*_\"'\u201c]*\Z",
    re.IGNORECASE,
)
_TITLE_AFTER_RE = re.compile(
    r"[*_\"'\u201d]*(?:['\u2019]s?)?[ \t]+(?:(?:main |major |optional )?bosses\b|(?:first|second|third|next) boss\b|boss (?:list|fights)\b|(?:II|2)\b|"
    r"(?:has|have|features|contains|offers)\b[^.!?\n]{0,30}?\bboss|"
    r"is an? (?:game|roguelike|rogue-like|roguelite|metroidvania|platformer|action)\b)|[*_]*, the game\b",
    re.IGNORECASE,
)
_PLACES_OF = {"Ganon": re.compile(r"\bGanon(?:dorf)?['\u2019]s (?:castle|tower|lair)\b", re.IGNORECASE)}
# A hidden part that is closed. Group 1 is what stands before its opening mark, group 2 its words.
_HIDDEN_RE = re.compile(r"(?m)^([ \t>]*)```bonsai-spoiler[ \t]*\n((?:(?![ \t>]*```).*\n)*?)(?=[ \t>]*```)")
_ASIDE_RE = re.compile(r"([\ue000-\uf8ff])\1*")
# How the cover over a whole answer starts (opens_nothing.py).
_ONE_COVER = "```bonsai-spoiler shut\n"


def unnoted_names_of(title: str) -> tuple[str, ...]:
    return UNNOTED.get(title, ())


def _named(name: str) -> "re.Pattern[str]":
    return re.compile(rf"(?<![A-Za-z0-9]){re.escape(name)}s?(?![A-Za-z0-9])", re.IGNORECASE)


def _not_the_boss(text: str, hidden: Sequence[str], listed: Sequence[str], games: Sequence[str]) -> list[tuple[int, int]]:
    """Where ``text`` writes one of ``hidden`` and means something else."""
    spans: list[tuple[int, int]] = []
    titles = {game.strip().lower() for game in games}
    for name in hidden:
        if name.lower() in titles:
            spans += [
                found.span() for found in _named(name).finditer(text)
                if _TITLE_BEFORE_RE.search(text[max(0, found.start() - 40) : found.start()])
                or _TITLE_AFTER_RE.match(text, found.end())
            ]
        if name in _PLACES_OF:
            spans += [found.span() for found in _PLACES_OF[name].finditer(text)]
    for longer in listed:
        if any(name_appears_in_text(longer, name) for name in hidden):
            spans += [found.span() for found in _named(longer).finditer(text)]
    return sorted(spans)


def set_aside(text: str, hidden: Sequence[str], listed: Sequence[str], games: Sequence[str]) -> tuple[str, list[str]]:
    """``text`` with those words swapped for marks no name matches, letter for letter, and the words themselves."""
    out, words, done = "", [], 0
    for start, end in _not_the_boss(text, hidden, listed, games):
        if start >= done:
            out += text[done:start] + chr(0xE000 + len(words)) * (end - start)
            words.append(text[start:end])
            done = end
    return out + text[done:], words


def _put_back(text: str, words: list[str]) -> str:
    def _word(found: "re.Match[str]") -> str:
        at = ord(found[1]) - 0xE000
        return words[at][: len(found[0])] if at < len(words) else found[0]

    return _ASIDE_RE.sub(_word, text)


def cover_unnoted(
    written: str,
    text: str,
    hidden: Sequence[str],
    listed: Sequence[str],
    games: Sequence[str],
    writing: bool,
    cover: Callable[..., str],
) -> str:
    """``text``, a list answer as it is already covered, with the sentences naming one of ``hidden`` covered too.
    ``written``: the answer as the AI wrote it. Where covering these names in it would take one cover over everything,
    as beside broken marks, that is the answer handed back: the turn's own names may have left him in a box.

    ``cover``: ``cover_named_spoilers``. ``writing``: the answer is still arriving, and then a sentence that names
    one of them waits for its end: it may turn out to mean the game.
    """
    unnoted = [UnfoundBossName(name) for name in hidden]
    raw, raw_words = set_aside(written, hidden, listed, games)
    alone = cover(raw, unnoted, hold_back_incomplete_trailing=writing)
    if alone.startswith(_ONE_COVER) and not written.startswith(_ONE_COVER):
        return _put_back(alone, raw_words)
    aside, words = set_aside(text, hidden, listed, games)
    if writing:
        units = _split_sentence_units(aside)
        if units and not _trailing_unit_is_terminated(units[-1]):
            if any(name_appears_in_text(units[-1], name) for name in hidden):
                aside = aside[: -len(units[-1])]
    covered = cover(aside, unnoted, hold_back_incomplete_trailing=writing)

    def _shut(found: "re.Match[str]") -> str:
        if not any(name_appears_in_text(found[2], name) for name in hidden):
            return found[0]
        return f"{found[1]}```bonsai-spoiler shut\n{found[2]}"

    return _put_back(_HIDDEN_RE.sub(_shut, covered), words)
