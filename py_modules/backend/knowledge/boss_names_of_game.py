"""Title: The boss notes of the game a question is about

Purpose: A boss the person has not named stays hidden, also when his note was not among the few found for the
question. This reads the names of every boss note the installed library holds for the turn's game.

Used for: ask/ask_spoiler_rules.py, once per turn, and only on a turn that covers names at all.

Solves: The names to cover came from the found notes alone. Asked about a boss no note knows, the AI named a
third one from its own memory and he stood in plain view (seen on the Deck).

A title of one word that the library also writes in small letters ("Bear") comes marked as an ordinary word: it
counts only where it is written as a name (spoilers/ordinary_word_names.py).

Does not: Decide whether covers are on, or which of these names the question typed (spoilers/
strategy_spoiler_policy.py does both). Read enemy notes: covering every kind of enemy would shut half of every
answer. Search the notes, send anything to the AI or reach the network.
"""

from __future__ import annotations

import re
import sqlite3

from backend.knowledge.knowledge_base_cards import _get_connection
from backend.knowledge.knowledge_base_game_match import _resolve_game_id
from backend.knowledge.knowledge_base_schema import resolve_corpus_db_path
from backend.spoilers.ordinary_word_names import OrdinaryWordTitle

_ONE_WORD_RE = re.compile(r"[A-Za-z]+")


def _written_small(conn: sqlite3.Connection, title: str) -> bool:
    """True when some note of the library writes ``title`` in small letters: "a bear", "gladiators"."""
    word = title.lower()
    written = re.compile(rf"(?<![A-Za-z0-9]){word}s?(?![A-Za-z0-9])")
    try:
        cards = conn.execute("SELECT card FROM sections WHERE instr(card, ?) > 0", (word,))
        return any(written.search(str(card)) for (card,) in cards)
    except sqlite3.Error:
        return False  # not told: the name counts everywhere, as any other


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
        mark_ordinary_words=True,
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


def other_names_of_game(settings: dict, **where: str) -> list[str]:
    """What else the library calls the turn's game ("hk"), worked out the same way."""
    return _column_for_game("SELECT alias_normalized FROM aliases WHERE game_id = ?", settings, **_asked(where))


# A place as a note writes one: "in the City of Tears", "at the Lake of Unn", "of Greenpath".
_PLACE_RE = re.compile(
    r"\b(?:in|at|near|of)(?: the)? ((?:[A-Z][\w'\u2019]+)(?: (?:of (?:the )?)?[A-Z][\w'\u2019]+)*)"
)


def place_names_of_game(settings: dict, **where: str) -> list[str]:
    """Places of the turn's game: the titles of its area notes and the places its boss notes write."""
    areas = _column_for_game(
        "SELECT name FROM sections WHERE game_id = ? AND section_type = 'area'", settings, **_asked(where)
    )
    cards = _column_for_game(
        "SELECT card FROM sections WHERE game_id = ? AND section_type = 'boss'", settings, **_asked(where)
    )
    return sorted({*areas, *(place for card in cards for place in _PLACE_RE.findall(card))})


def _asked(where: dict) -> dict:
    """The game of a turn, with every part it may leave out."""
    return {"app_id": "", "app_name": "", "shortcut_name": "", "text_resolved_title": "", **where}


def _column_for_game(
    query: str,
    settings: dict,
    *,
    app_id: str,
    app_name: str,
    shortcut_name: str,
    text_resolved_title: str,
    mark_ordinary_words: bool = False,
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
        names = [str(row[0]) for row in conn.execute(query, (game_id,)).fetchall()]
        if not mark_ordinary_words:
            return names
        return [
            OrdinaryWordTitle(name) if _ONE_WORD_RE.fullmatch(name) and _written_small(conn, name) else name
            for name in names
        ]
    except sqlite3.Error:
        return []  # a damaged library: the found notes' names still count
