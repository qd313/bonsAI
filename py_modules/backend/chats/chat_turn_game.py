"""Title: Which game a question in a chat is about

Purpose: Tell the game of one question: the game it names, else the game that was running when it was asked.
Used for: chat_memory_service, to leave out earlier answers about another game, and chat_summary_service, whose
summary check asks the notes library for a game's name the same way.
Solves: Both need the same answer. Two copies of the library lookup could drift apart.
Does not: Decide what is left out of a chat, or which game's notes a question gets (the running game does that).
"""

from __future__ import annotations

from typing import Any, Callable, Optional

from backend.knowledge.kb_other_game_named import other_game_named_in
from backend.knowledge.knowledge_base_schema import normalize_alias

# Names the game a piece of text is about -- the notes library's own title lookup (its titles and
# nicknames), or "" when it names none. Handed in by the caller, which owns the settings.
GameNamedIn = Callable[[str], str]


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
