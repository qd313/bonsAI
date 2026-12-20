"""Title: The facts of one Ask turn: which chat and which game it is about

Purpose: Before an Ask question can be searched or answered, it has to be settled which saved chat
it belongs to and which game it is about. Usually that is the game Steam says is running. A question
that names a story game while a different game runs is answered about the named one, for that one
turn. This file settles both and hands them back as one record.

Used for: Called once per question by ``run_game_ai_request`` in game_ai_request.py, right after the
early exits.

Solves: These facts were the first stretch of a thousand-line function and every later step reads
them. A named step, with what it needs and what it hands back, makes the order they run in easy to see.

Does not: Search the notes, read the game's logs or ask the AI. It never decides what the person's
words mean beyond which game they name.
"""

from __future__ import annotations

from typing import Any, NamedTuple, Optional

from backend.spoilers.spoiler_title_profiles import (
    questions_the_answer_above_answered,
    set_aside_running_game_for_named_story_game,
)


class ChatAndGame(NamedTuple):
    """Which saved chat and which game one Ask turn is about."""

    active_rid: Optional[int]
    request_chat: dict
    app_id: str
    app_name: str
    named_story_game: str
    title_text: str


def chat_and_game_of_this_turn(
    plugin: Any,
    question_for_retrieval: str,
    reply_followup: Optional[dict],
    app_id: str,
    app_name: str,
    logger: Any,
) -> ChatAndGame:
    """The request id, the saved chat and the game this turn is about, once a named story game has
    been given its turn (see ``set_aside_running_game_for_named_story_game``).

    Needs the cleaned question text and the game Steam reports (both may be empty). The game is
    settled here, before anything else reads ``app_id``: a step that read it earlier would see the
    running game instead of the named one.
    """
    active_rid = plugin._active_request_id() if hasattr(plugin, "_active_request_id") else None
    # Plan 68 step 2: the chat this request belongs to, loaded once here -- {} when the Ask
    # did not come from a saved chat. Used below for this chat's own remembered follow-up
    # subject, and (task 3) for the chat's-own-game fallback when nothing is running and the
    # question names nothing. A restart loses every in-memory subject, so the chat's own
    # saved one is seeded back in here, once, before anything below might read it -- never
    # overwriting a subject this process already worked out by asking (see seed()'s guard).
    request_chat = (
        plugin.chat_for_request(active_rid) if hasattr(plugin, "chat_for_request") else {}
    )
    # Plan 78 helper A, the maintainer's call D121 item 1 (an exception to D19): a no-story
    # game is running and the question names a protected story game, so for this one turn the
    # named game picks the notes, covers and menu, as if nothing were running. Plan 79 helper
    # AE (D122 item 9): a button or chip pressed under that answer names no game but keeps
    # the answer's game; a typed question that names none still goes to the running game. The
    # rules and the log line live in spoiler_title_profiles.py.
    app_id, app_name, named_story_game, title_text = set_aside_running_game_for_named_story_game(
        app_id,
        app_name,
        question_for_retrieval,
        logger,
        questions_the_answer_above_answered(
            question_for_retrieval, reply_followup, request_chat.get("turns")
        ),
    )
    return ChatAndGame(active_rid, request_chat, app_id, app_name, named_story_game, title_text)
