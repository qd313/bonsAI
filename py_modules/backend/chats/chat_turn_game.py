"""Title: Which game a question in a chat is about

Purpose: Tell the game of one question: the game it names, else the game that was running when it was asked. One
that only points back ("What else can I try?") is about the game of the question before it.
Used for: chat_memory_service, to leave out earlier answers about another game, and chat_summary_service, whose
summary check asks the notes library for a game's name the same way.
Solves: Both need the same answer. Two copies of the library lookup could drift apart.
Does not: Decide what is left out of a chat, or which game's notes a question gets (the running game does that).
"""

from __future__ import annotations

from typing import Any, Callable, Optional

from backend.chats.plugin_worded_turns import question_words
from backend.knowledge.kb_other_game_named import other_game_named_in
from backend.knowledge.knowledge_base_schema import normalize_alias

# Names the game a piece of text is about -- the notes library's own title lookup (its titles and
# nicknames), or "" when it names none. Handed in by the caller, which owns the settings.
GameNamedIn = Callable[[str], str]

# A question only points back when it holds a word that leans on what was said, and every other word is one of the
# small ones around it. A word outside these lists ("room", "weapon", "game", "boss") is something of its own, which
# is about the game on the screen. So are "this", "next" and "now" alone: "how do I dodge this", "what do I do next".
_LEANS_ON_WHAT_WAS_SAID = frozenset(
    "else more then that it why again another other others continue instead further elaborate still same".split()
)
_LEANS_ON_SOMEBODY = frozenset("he him his she her hers they them their".split())
_SMALL_WORDS = frozenset(
    "what how when where which who s t m re ve ll d is are was were be do does did don doesn didn can could will would "
    "should i you me my we us to a an the any some and but or so of for about with on in please ok okay just really "
    "anything something there this these those thing things stuff way ways one ones try tried trying do work works "
    "worked working help helps tip tips idea ideas advice option options tell say said mean explain detail details "
    "give get got have need want know stuck now next yes no not".split()
)
# Only beside a "him" or "her": "how do I beat him", "what about her second phase".
_PARTS_OF_A_FIGHT = frozenset(
    "beat kill defeat fight dodge avoid hit phase phases attack attacks weak spot weakness first second third last final".split()
)
_WHOLE_QUESTIONS = frozenset(
    ("go on", "keep going", "carry on", "and", "so", "how", "how so", "how come", "really", "what now", "now what", "and now",
     "and what now")
)


async def library_title_lookup(plugin: Any) -> Optional[GameNamedIn]:
    """A function that names the game the notes library knows in a piece of text (its titles and
    nicknames), or None when the settings or the library cannot be read -- the memory then keeps
    every earlier answer. Never raises."""
    loader = getattr(plugin, "load_settings", None)
    if loader is None:
        return None
    try:
        settings = await loader()
    except Exception:  # noqa: BLE001 -- a settings hiccup must never cost the question
        return None
    if not isinstance(settings, dict):
        return None

    def _lookup(text: str) -> str:
        from backend.knowledge.knowledge_base_game_match import resolve_title_from_question

        return resolve_title_from_question(settings, text)

    return _lookup


def game_named(text: str, library_title: Optional[GameNamedIn]) -> str:
    """The game ``text`` names: the library's title for it, else a well-known game from the short
    list the library-miss check uses, else "". Never raises -- a library that cannot be read is a
    text that names nothing, which keeps the answers."""
    if library_title is not None:
        try:
            title = str(library_title(text) or "").strip()
        except Exception:  # noqa: BLE001 -- a library hiccup must never cost the question
            title = ""
        if title:
            return title
    return other_game_named_in(text)


def same_game(a: str, b: str) -> bool:
    """Either way round, so "Deep Rock Galactic" and "Deep Rock Galactic: Survivor" are one."""
    na, nb = normalize_alias(a), normalize_alias(b)
    return bool(na and nb and (na in nb or nb in na))


def turn_game(question: str, app_name: str, library_title: Optional[GameNamedIn]) -> str:
    """The game one turn was about: the game its question names, and when it names none, the game
    that was running when it was asked. "" when neither can be told.

    The saved turn keeps the running game's own name even when the spoiler exception set that game
    aside for the turn (a no-story game running, a protected story game named -- that happens
    inside the ask, after the turn is saved), so the named game is looked at FIRST: a Hollow Knight
    question asked with Deep Rock running was about Hollow Knight, not Deep Rock.
    """
    return game_named(question, library_title) or str(app_name or "").strip()


def only_points_back(question: str) -> bool:
    """True for a question with nothing of its own: "What else can I try?", "Why?", "go on". English only; when in
    doubt it says no, and the question is about the running game."""
    said = question_words(question)
    if said in _WHOLE_QUESTIONS:
        return True
    words = set(said.split())
    small = _SMALL_WORDS | _LEANS_ON_WHAT_WAS_SAID
    if words & _LEANS_ON_SOMEBODY:
        return words <= small | _LEANS_ON_SOMEBODY | _PARTS_OF_A_FIGHT
    return bool(words & _LEANS_ON_WHAT_WAS_SAID) and words <= small


def game_after(question: str, app_name: str, library_title: Optional[GameNamedIn], before: str) -> str:
    """The game a question is about when the one before it was about ``before`` ("" when that is not known)."""
    if before and only_points_back(question):
        return game_named(question, library_title) or before
    return turn_game(question, app_name, library_title) or before


def games_of(turns: list, library_title: Optional[GameNamedIn], before: str = "") -> list[str]:
    """The game of every turn, an answer's being its question's. "" until the first one that can be told."""
    games: list[str] = []
    for turn in turns:
        if str(turn.get("role") or "").strip().lower() == "user":
            shown = str(turn.get("display_text") or turn.get("text") or "")
            before = game_after(shown, str(turn.get("app_name") or ""), library_title, before)
        games.append(before)
    return games


def games_summed_up(covered: list, library_title: Optional[GameNamedIn], previous: Optional[dict]) -> Optional[list[str]]:
    """The games a new summary of ``covered`` speaks of, the last one asked about last. The summary folds ``previous``
    in, so its games count too, and None (not said) when ``previous`` was saved without them."""
    before = previous.get("games") if previous else []
    if not isinstance(before, list):
        return None
    games: list[str] = []
    for game in [*before, *games_of(covered, library_title, before[-1] if before else "")]:
        if game:
            games = [*(known for known in games if not same_game(known, game)), game]
    return games


def summary_of_another_game(summary: Optional[dict], new_game: str) -> bool:
    """Whether ``summary`` says which games it covers, and ``new_game`` is none of them."""
    games = summary.get("games") if isinstance(summary, dict) else None
    return bool(new_game and games) and not any(same_game(new_game, game) for game in games)
