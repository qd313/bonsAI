"""Title: The game names that may stand in a question

Purpose: Gathers the names whose words are never things inside a game: the running game, the games
of the chat the question is asked in, and every title of the knowledge base.
Used for: background_ask_rpc.py before Auto picks, and ask_game_logs.py before the log offer and the
log read. The names go to game_title_words.py through the rules.
Solves: The rules read no file, so somebody who may has to hand them the names.
Does not: Decide which game a question is about, or change what is sent to the AI.

How it works: `titles_around()` takes the running game's name and a saved chat and adds the knowledge
base's titles. `titles_for_ask()` reads that chat first. Anything that cannot be read adds nothing.
"""

from __future__ import annotations

from typing import Any

from backend.chats.chat_slot_service import load_slot
from backend.knowledge.knowledge_base_game_match import titles_and_names as library_titles


def titles_around(settings: dict, app_name: str = "", chat: Any = None) -> tuple[str, ...]:
    """The running game's name, the chat's games and the knowledge base's titles. Never raises."""
    names = [str(app_name or "").strip()]
    try:
        names.append(str((chat or {}).get("origin_app_name") or "").strip())
        names += [str(turn.get("app_name") or "").strip() for turn in (chat or {}).get("turns") or []]
    except (AttributeError, TypeError):
        pass
    try:
        names += library_titles(settings)
    except Exception:  # noqa: BLE001 -- reading a title list must never stop a question
        pass
    return tuple(dict.fromkeys(name for name in names if name))


def titles_for_ask(plugin: Any, settings: dict, app_name: str, chat_slot_id: str) -> tuple[str, ...]:
    """`titles_around()` for a question as it arrives, reading the chat it is asked in. Never raises."""
    chat = None
    if chat_slot_id:
        try:
            chat = load_slot(plugin._chat_slots_settings_dir(), chat_slot_id)
        except Exception:  # noqa: BLE001 -- a chat that cannot be read names no game
            chat = None
    return titles_around(settings, app_name, chat)
