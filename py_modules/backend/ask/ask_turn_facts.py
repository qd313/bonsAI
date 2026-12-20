"""Title: The facts of one Ask turn: which chat, which game, and the follow-up wording

Purpose: Before an Ask question can be searched or answered, a few plain facts about it have to be
settled. Which saved chat it belongs to and which game it is about (usually the game Steam says is
running; a question that names a story game while a different game runs is answered about the named
one, for that one turn). What the question looks like once a "refine my last answer" button's earlier
question and answer are put in front of it. Which character voice speaks, picked exactly once. And
the name of a non-Steam game that an attached screenshot's folder tells us. This file settles them,
one named step each, and hands each answer back as one record.

Used for: Called once per question, in order, by ``run_game_ai_request`` in game_ai_request.py, right
after the early exits.

Solves: These facts were the first stretch of a thousand-line function and every later step reads
them. A named step, with what it needs and what it hands back, makes the order they run in easy to see.

Does not: Search the notes, read the game's logs or ask the AI. It never decides what the person's
words mean beyond which game they name.
"""

from __future__ import annotations

from typing import Any, NamedTuple, Optional

from backend.characters.ai_character_service import build_roleplay_system_suffix_meta
from backend.knowledge import kb_followup_memory
from backend.media.screenshot_listing import lookup_screenshot_vdf_metadata
from backend.prompts.ollama_prompts import build_reply_followup_context_block
from backend.spoilers.spoiler_title_profiles import (
    questions_the_answer_above_answered,
    set_aside_running_game_for_named_story_game,
)


class GameOfTurn(NamedTuple):
    """The facts that say which game a turn is about: the running game's id and name, the title the
    question or the chat names when nothing runs (``text_resolved_title``), and a story game the
    question named while another game ran (``named_story_game``). Built once the title is known."""

    app_id: str
    app_name: str
    text_resolved_title: str
    named_story_game: str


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
    # did not come from a saved chat. It goes on to ``follow_up_and_character_of_this_turn``
    # for this chat's own remembered follow-up subject, and to the main function for the
    # chat's-own-game fallback when nothing is running and the question names nothing.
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


class FollowUpFacts(NamedTuple):
    """The question as the AI will read it, the chat's id, the model a button asked for, the voice."""

    question_for_model: str
    preferred_model: Optional[str]
    chat_id: str
    rp_meta: Any


def follow_up_and_character_of_this_turn(
    question_for_model: str,
    reply_followup: Optional[dict],
    request_chat: dict,
    settings: dict,
    ask_mode: str,
    roleplay_meta: Any,
) -> FollowUpFacts:
    """The question with a refine button's earlier question and answer in front of it, the model
    that button asked for, the chat's id (its remembered subject is loaded back into memory here),
    and the character voice.

    Needs the chat found by ``chat_and_game_of_this_turn``. The voice is the one the caller already
    picked (``roleplay_meta``) or, when none was handed in, it is picked here, once.
    """
    if reply_followup:
        followup_block = build_reply_followup_context_block(
            str(reply_followup.get("chip_id") or ""),
            str(reply_followup.get("parent_question") or ""),
            str(reply_followup.get("parent_answer") or ""),
        )
        question_for_model = f"{followup_block}\n{question_for_model}"

    preferred_model = (
        str(reply_followup.get("preferred_model") or "").strip() or None
        if isinstance(reply_followup, dict)
        else None
    )

    chat_id = str(request_chat.get("id") or "")
    # A restart loses every in-memory subject, so the chat's own saved one is seeded back in
    # here, once, before the notes search might read it -- never overwriting a subject this
    # process already worked out by asking (see seed()'s guard).
    kb_followup_memory.seed(chat_id, request_chat.get("subject"))
    # The opening blurb is composed by start_background_game_ai and published before this task
    # runs, so there is no second opener here -- a duplicate compose is what made the line
    # rewrite itself from one generic opener to another within the first poll.
    rp_meta = roleplay_meta or build_roleplay_system_suffix_meta(settings, ask_mode)
    return FollowUpFacts(question_for_model, preferred_model, chat_id, rp_meta)


def shortcut_name_from_pictures(atts: list) -> str:
    """The name of the non-Steam game an attached screenshot belongs to, or "" when none says.

    Needs the attachments as the screen sent them (dictionaries with a ``path``; anything else is
    skipped). The first picture whose folder names a shortcut wins.
    """
    shortcut_name = ""
    for attachment in atts:
        if isinstance(attachment, dict):
            hint = lookup_screenshot_vdf_metadata(str(attachment.get("path", "") or ""))
            sn = str(hint.get("shortcut_name", "") or "").strip()
            if sn:
                shortcut_name = sn
                break
    return shortcut_name
