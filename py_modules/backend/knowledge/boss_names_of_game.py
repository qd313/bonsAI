"""Title: The boss notes of the game a question is about

Purpose: A boss the person has not named stays hidden, also when his note was not among the few found for the
question. This reads the names of every boss note the installed library holds for the turn's game.

Used for: ask/ask_spoiler_rules.py, once per turn, and only on a turn that covers names at all.

Solves: The names to cover came from the found notes alone. Asked about a boss no note knows, the AI named a
third one from its own memory and he stood in plain view (seen on the Deck).

Does not: Decide whether covers are on, or which of these names the question typed (spoilers/
strategy_spoiler_policy.py does both). Read enemy notes: covering every kind of enemy would shut half of every
answer. Search the notes, send anything to the AI or reach the network.
"""

from __future__ import annotations

import sqlite3

from backend.knowledge.knowledge_base_cards import _get_connection
from backend.knowledge.knowledge_base_game_match import _resolve_game_id
from backend.knowledge.knowledge_base_schema import resolve_corpus_db_path


def boss_titles_of_game(
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str = "",
    text_resolved_title: str = "",
) -> list[str]:
    """Titles of the game's boss notes, in library order; [] with no library, or a game it does not hold.

    The game is worked out the way the notes search does it (running game, then the screenshot's game,
    then a title the question or the chat names), so the names are of the game the notes come from."""
    return _column_for_game(
        "SELECT name FROM sections WHERE game_id = ? AND section_type = 'boss' ORDER BY section_id", settings,
        app_id=app_id, app_name=app_name, shortcut_name=shortcut_name, text_resolved_title=text_resolved_title,
    )


def library_title_of_game(
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str = "",
    text_resolved_title: str = "",
) -> str:
    """The game's title as its notes carry it, worked out the same way; "" when the library does not hold it."""
    titles = _column_for_game(
        "SELECT canonical_title FROM games WHERE game_id = ?", settings,
        app_id=app_id, app_name=app_name, shortcut_name=shortcut_name, text_resolved_title=text_resolved_title,
    )
    return titles[0] if titles else ""


def _column_for_game(
    query: str,
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str,
    text_resolved_title: str,
) -> list[str]:
    """The first column of ``query``, asked for the turn's game; [] when there is no library or no such game."""
    db_path = resolve_corpus_db_path(settings)
    if not db_path:
        return []
    try:
        conn = _get_connection(db_path)
        game_id, _ = _resolve_game_id(
            conn,
            app_id=app_id,
            app_name=app_name,
            shortcut_name=shortcut_name,
            text_resolved_title=text_resolved_title,
        )
        if game_id is None:
            return []
        rows = conn.execute(query, (game_id,)).fetchall()
    except sqlite3.Error:
        return []  # a damaged library: the found notes' names still count
    return [str(row[0]) for row in rows]
