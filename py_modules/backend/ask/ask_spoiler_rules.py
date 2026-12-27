"""Title: The spoiler facts of one Ask turn

Purpose: A question about a boss or a story can give away what the person has not reached yet, so
before the AI is asked the turn has to be judged: does the question name a particular thing (a boss,
an item) that a found note also covers, which game profile fences it, and which names must be covered
if the AI writes them. This file works those out and tells the screen's live poll the thing the
question names, so it can open a spoiler box on the first streamed word.

Used for: Called by ``run_game_ai_request`` in game_ai_request.py, after the notes are found and
before the question is sent.

The names are those of the boss notes found for the question and of every other boss note the library holds for
this game, so a boss the person has not named is hidden also when his note was not found.

Solves: The spoiler judgements were a long stretch in the middle of the question function, each
reading the question, the notes and the game. Named steps say what each one needs and what it hands back.

Does not: Cover anything itself (the cover is put on the finished answer later), search the notes or
read the person's consent from the screen (the consent arrives as a value).
"""

from __future__ import annotations

from typing import Any, NamedTuple

from backend.ask.ask_turn_facts import GameOfTurn
from backend.knowledge.boss_names_of_game import boss_titles_of_game
from backend.knowledge.knowledge_base_service import lookup_game_genres
from backend.prompts.ollama_prompts import (
    extract_strategy_asked_entity,
    kb_card_names,
    kb_text_covers_asked_entity,
)
from backend.spoilers.strategy_spoiler_policy import resolve_turn_spoiler_protected_names
from backend.spoilers.spoiler_title_profiles import apply_spoiler_tier, resolve_turn_title_spoiler_profile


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
    asked_about: str = "",
) -> NamedThing:
    """The thing the question names, whether the notes cover it, and the game's genres.

    ``asked_about``: a name already known to be what is asked about (an achievement), used as it is.

    Needs the notes text (empty when nothing attached) and the question before the remembered
    previous turn is added to it, so that turn's own boss name is never read as if the person had
    just typed it. The named thing is handed to the live poll here, before the AI is asked.
    """
    strategy_spoiler_game_genres = lookup_game_genres(settings, app_id)
    # Card titles from the attached block are a gazetteer, so a question that names one is
    # resolved as a fact rather than guessed from phrasing. Empty when nothing attached,
    # which just falls the extractor back to its patterns.
    strategy_spoiler_asked_entity = asked_about or extract_strategy_asked_entity(
        question_for_model,
        known_entities=kb_card_names(kb_text),
        # A game whose own name doubles as one of its own entities' names (Hollow Knight is
        # both the game and its final boss) must not have that name alone read as naming a
        # note -- see extract_strategy_asked_entity's ``game_name`` doc.
        game_name=app_name or text_resolved_title,
    )
    # Hand the named thing to the live poll before ask_ollama runs (guarded the same way as
    # _publish_thinking_phase_key), so the screen can open a spoiler box on the first
    # streamed word instead of waiting for completion.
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


class SpoilerRules(NamedTuple):
    """``title_profile``: how strictly this turn's game is fenced. ``protected_names``: the names to
    cover wherever the AI writes them."""

    title_profile: str
    protected_names: Any


def spoiler_rules_for_turn(
    settings: dict,
    ask_mode: str,
    question: str,
    question_for_retrieval: str,
    kb_text: str,
    game: GameOfTurn,
    strategy_spoiler_consent_effective: bool,
    strategy_domain_guidance: bool,
    shortcut_name: str = "",
) -> SpoilerRules:
    """The game's spoiler profile for this turn, and the names to protect in the answer.

    Needs the person's spoiler setting (which also says where the library is), the notes text, the game (with
    ``shortcut_name``, the one an attached screenshot names) and whether this turn carries spoiler guidance
    and consent. Decided once, before the AI is asked, so the prompt, the cover check and the chip
    all follow the same profile.
    """
    # A title recognised from the question gets that title's spoiler profile, so asking about
    # Ocarina of Time by name is fenced like Ocarina of Time even with nothing running.
    # `app_name` stays empty everywhere else on purpose -- the reply must not start claiming
    # a game is running when none is. Computed once and reused for the prompt, so the chip and
    # the prompt can never disagree about which game this is.
    # A story game the question names outranks a running no-story game's profile -- see
    # resolve_turn_title_spoiler_profile.
    # When the named story game picked the notes (``named_story_game`` in ``ChatAndGame``,
    # ask_turn_facts.py) it is the game this turn is about even if the library has no title
    # for it, so it is judged as itself -- "unknown" there would be a weaker fence than a
    # story game gets.
    # The spoiler tiers setting: Hide more and Hide less replace this profile for the turn,
    # so the prompt, the cover check and the chip all follow the person's pick.
    strategy_title_profile = apply_spoiler_tier(
        resolve_turn_title_spoiler_profile(
            game.app_id, game.app_name or game.text_resolved_title or game.named_story_game, question_for_retrieval
        ),
        settings.get("spoiler_tier"),
    )
    # This turn's protected names, decided once, here, before the model is called -- the
    # attached notes are marked with them before they are published live, so the "From
    # the notes" block never names a protected note in plain text. Reused later, by
    # run_game_ai_request in game_ai_request.py, for the finished answer, its thinking and the
    # branch menu. See resolve_turn_spoiler_protected_names's own doc for what it decides and why.
    spoiler_protected_names_for_turn = resolve_turn_spoiler_protected_names(
        question, kb_text, spoiler_consent_effective=strategy_spoiler_consent_effective,
        strategy_domain_guidance=strategy_domain_guidance, ask_mode=ask_mode, app_id=game.app_id,
        app_name=game.app_name, title_profile=strategy_title_profile,
        library_titles=lambda: boss_titles_of_game(
            settings, app_id=game.app_id, app_name=game.app_name, shortcut_name=shortcut_name,
            text_resolved_title=game.text_resolved_title or game.named_story_game,
        ),
    )
    return SpoilerRules(strategy_title_profile, spoiler_protected_names_for_turn)
