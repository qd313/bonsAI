"""Title: Does the question name some other game the library does not know

Purpose: Tell a question that names a well-known game the notes library has nothing on (Valheim,
Elden Ring, Minecraft ...) apart from a bare follow-up that names no game at all. The
knowledge-base search falls back on the chat's own game when a question names nothing; that
fallback is right for "what about the fourth one" and wrong for "any tips for the early nights
in Valheim" asked in a Half-Life 2 chat, which would get Half-Life 2's notes.
Used for: game_ai_request.py, asked only once nothing is running and the library's own title
match found nothing, right before it would fall back on the chat's own game; and, through
``other_game_meant_in``, question_about_another_game.py while a game runs.
Solves: A question about a different game, one the library has no notes on, was answered with
the chat's own game's notes attached. A Valheim question in a Half-Life 2 chat did exactly
that on a Deck.
Does not: Search the library, guess at names it has not been told, or handle a game the
library knows -- the library's own alias match wins before this is asked. The list is a
deliberate short set of well-known titles, not every game on Steam; a title outside it behaves
as it did before (the chat's own game is used). Titles a player could type as ordinary words or a
common phrase in a question about another game (Rust, Ark, Control, Inside, Raft, "Satisfactory",
"Don't Starve", "Like a Dragon", "Overwatch", "Call of Duty", ...) are left out on
purpose, because a false match would drop the chat's own game's good notes. "God of War" is the
one exception: it counts, unless "the" or "a" stands before it (a story's own god of war).
"""

from __future__ import annotations

import re

from backend.knowledge.knowledge_base_schema import normalize_alias

# Titles are written the way a person types them; both "baldur's gate" and "baldurs gate" are
# listed because normalising drops the apostrophe into a space ("baldur s gate").
_WELL_KNOWN_OTHER_GAMES = (
    "valheim", "minecraft", "terraria", "stardew valley", "elden ring", "dark souls",
    "dark souls 2", "dark souls 3", "demon's souls", "demons souls", "bloodborne", "sekiro",
    "lies of p", "the witcher 3", "witcher 3", "baldur's gate 3", "baldurs gate 3",
    "baldur's gate", "baldurs gate", "hogwarts legacy", "starfield", "civilization vi",
    "civilization 6", "stellaris", "factorio", "subnautica", "no man's sky",
    "no mans sky", "dota 2", "counter-strike 2", "cs2", "apex legends",
    "fortnite", "rocket league", "destiny 2", "halo infinite",
    "master chief collection", "persona 5", "persona 4", "monster hunter world",
    "monster hunter rise", "monster hunter wilds", "horizon zero dawn",
    "horizon forbidden west", "grand theft auto", "gta v", "gta 5",
    "gta iv", "cuphead", "slay the spire", "vampire survivors",
    "risk of rain 2", "phasmophobia",
    "helldivers 2", "warframe", "diablo 4", "diablo iv", "diablo 3",
    "world of warcraft", "final fantasy xiv", "final fantasy 7", "final fantasy vii",
    "rimworld",
    "kerbal space program", "disco elysium", "undertale", "deltarune",
    "sifu", "returnal", "ghost of tsushima", "death stranding",
    "resident evil", "metal gear solid", "street fighter 6", "tekken 8",
    "mortal kombat", "super mario",
    "pokemon", "splatoon", "super smash bros", "metroid",
    "nier automata", "bayonetta", "forza horizon",
    "assassin's creed", "assassins creed", "bioshock",
    "team fortress 2", "garry's mod", "garrys mod", "half-life alyx", "euro truck simulator",
    "project zomboid", "sons of the forest",
    "binding of isaac", "enter the gungeon",
    "noita", "balatro", "black myth wukong", "escape from tarkov",
    "rainbow six siege", "pubg", "battlefield 2042",
    "roblox", "genshin impact", "honkai star rail",
    "league of legends", "valorant", "chrono trigger", "sonic frontiers",
    "sonic mania", "sonic the hedgehog", "crash bandicoot", "spyro", "shovel knight",
    "hotline miami", "spelunky", "dave the diver", "octopath traveler",
    "fire emblem", "xenoblade", "kingdom hearts",
    "xcom", "europa universalis",
    "divinity original sin", "pillars of eternity", "alan wake",
    "metro exodus", "ori and the blind forest", "hi-fi rush",
    "monster train", "god of war",
)

# Names that are also what a story may call a person or a thing: not a game after "the" or "a".
_NOT_A_GAME_AFTER_AN_ARTICLE = frozenset({"god of war"})

# "in the Binding of Isaac": the "The" belongs to these names, so it may stand between "in" and them.
_NAMES_WRITTEN_WITH_THE = frozenset({"binding of isaac", "master chief collection", "sons of the forest"})

# "like in Dark Souls", "than the one in Dark Souls": the other game is only what this one is compared with.
_COMPARES = re.compile(
    r"\b(?:like|as|than|unlike)(?: (?:the|a|an))?(?: (?:one|ones|that|those|there is|it is|it does|you (?:can|do|would)))?$"
)
# "in Dark Souls style": a way of doing something, not the game asked about.
_A_MANNER_WORD = frozenset({"style", "styles", "fashion", "mode", "like"})


def _build_pattern() -> "re.Pattern[str]":
    names = sorted({normalize_alias(n) for n in _WELL_KNOWN_OTHER_GAMES}, key=len, reverse=True)
    return re.compile(r"(?<!\w)(" + "|".join(re.escape(n) for n in names if n) + r")(?!\w)")


_PATTERN = _build_pattern()


def other_game_named_in(question: str) -> str:
    """The normalised title of a well-known game the question names, or "" when it names none.

    Longest title wins ("dark souls 3" over "dark souls"), on whole words only.
    """
    text = normalize_alias(question)
    for match in _PATTERN.finditer(text):
        name = match.group(1)
        if name in _NOT_A_GAME_AFTER_AN_ARTICLE and text[: match.start()].split()[-1:] in (["the"], ["a"]):
            continue
        return name
    return ""


def other_game_meant_in(question: str) -> str:
    """The well-known game a question says it means with "in <name>", in the words typed, or "" when it
    says so of none. Stricter than ``other_game_named_in``: it sets aside the running game's notes, so a
    comparison ("like in ...", "in ... style") and a question about "this game" say it of none.
    """
    text = normalize_alias(question)
    if re.search(r"\bthis game\b", text):
        return ""
    for match in _PATTERN.finditer(text):
        name = match.group(1)
        before = text[: match.start()].split()
        if name in _NAMES_WRITTEN_WITH_THE and before[-1:] == ["the"]:
            before = before[:-1]
        if before[-1:] != ["in"] or _COMPARES.search(" ".join(before[:-1])):
            continue
        if _A_MANNER_WORD.intersection(text[match.end() :].split()[:1]):
            continue
        as_typed = re.search(r"[\W_]*".join(map(re.escape, name.split())), question, re.IGNORECASE)
        return as_typed.group(0) if as_typed else name
    return ""


def other_game_besides(question: str, own_title: str) -> str:
    """The other well-known game the question names, or "" when it names none or names the
    chat's own game (however the chat spells it -- the same game is not "another game")."""
    other = other_game_named_in(question)
    own = normalize_alias(own_title)
    if not other or not own or other in own or own in other:
        return ""
    return other
