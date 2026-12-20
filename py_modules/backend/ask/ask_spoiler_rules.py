"""Title: The spoiler facts of one Ask turn

Purpose: A question about a boss or a story can give away what the person has not reached yet, so
before the AI is asked the turn has to be judged: does the question name a particular thing (a boss,
an item) that a found note also covers, which game profile fences it, and which names must be covered
if the AI writes them. This file works those out and tells the screen's live poll the thing the
question names, so it can open a spoiler box on the first streamed word.

Used for: Called by ``run_game_ai_request`` in game_ai_request.py, after the notes are found and
before the question is sent.

Solves: The spoiler judgements were a long stretch in the middle of the question function, each
reading the question, the notes and the game. Named steps say what each one needs and what it hands back.

Does not: Cover anything itself (the cover is put on the finished answer later), search the notes or
read the person's consent from the screen (the consent arrives as a value).
"""

from __future__ import annotations

from typing import Any, NamedTuple

from backend.knowledge.knowledge_base_service import lookup_game_genres
from backend.prompts.ollama_prompts import (
    extract_strategy_asked_entity,
    kb_card_names,
    kb_text_covers_asked_entity,
)


class NamedThing(NamedTuple):
    """What the question names. ``asked_entity``: the boss, item or place it names (empty when none).
    ``kb_entity_match``: whether the found notes cover that thing. ``game_genres``: the running
    game's genres from the library."""

    asked_entity: str
    kb_entity_match: bool
    game_genres: Any


def what_the_question_names(
    plugin: Any,
    settings: dict,
    question_for_model: str,
    kb_text: str,
    app_id: str,
    app_name: str,
    text_resolved_title: str,
    active_rid: Any,
) -> NamedThing:
    """The thing the question names, whether the notes cover it, and the game's genres.

    Needs the notes text (empty when nothing attached) and the question before the remembered
    previous turn is added to it, so that turn's own boss name is never read as if the person had
    just typed it. The named thing is handed to the live poll here, before the AI is asked.
    """
    strategy_spoiler_game_genres = lookup_game_genres(settings, app_id)
    # Card titles from the attached block are a gazetteer, so a question that names one is
    # resolved as a fact rather than guessed from phrasing. Empty when nothing attached,
    # which just falls the extractor back to its patterns.
    strategy_spoiler_asked_entity = extract_strategy_asked_entity(
        question_for_model,
        known_entities=kb_card_names(kb_text),
        # A game whose own name doubles as one of its own entities' names (Hollow Knight is
        # both the game and its final boss) must not have that name alone read as naming a
        # note -- see extract_strategy_asked_entity's ``game_name`` doc.
        game_name=app_name or text_resolved_title,
    )
    # Plan 54 gap 2, streaming: hand the named thing to the live poll before ask_ollama runs,
    # the same guard shape _publish_thinking_phase_key already uses, so the screen can open a
    # spoiler box on the first streamed word instead of waiting for completion.
    if (
        strategy_spoiler_asked_entity
        and isinstance(active_rid, int)
        and hasattr(plugin, "_publish_asked_entity")
    ):
        plugin._publish_asked_entity(active_rid, strategy_spoiler_asked_entity)
    strategy_spoiler_kb_entity_match = kb_text_covers_asked_entity(
        kb_text, strategy_spoiler_asked_entity
    )
    return NamedThing(
        strategy_spoiler_asked_entity, strategy_spoiler_kb_entity_match, strategy_spoiler_game_genres
    )
