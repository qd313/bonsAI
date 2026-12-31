"""Title: The turn whose question asks for the list of bosses

Purpose: When the question asks which bosses there are, or who the first or the next one is, the turn's names to
cover carry what a list may show, so the answer to this one question names the bosses.

Used for: ``run_game_ai_request`` in game_ai_request.py, right after the turn's names to cover are settled. The
live cover reads the same names, so a word is treated the same while written and at the end.

Solves: Every boss of a story game was covered unless the question typed his name, also when the names were what was
asked for.

The last and secret bosses with no note go along (spoilers/boss_list_unnoted.py): they count in this answer alone.

Does not: Take a name out of the turn's list: the thinking, the choice buttons, the step list, the notes, the
chat's summary and its suggested name cover as always. Change what is sent to the AI. Carry over to the next question, which asks
for itself.
"""

from __future__ import annotations

from typing import Any

from backend.ask.ask_turn_facts import GameOfTurn
from backend.knowledge.boss_names_of_game import (
    boss_titles_of_game,
    library_title_of_game,
    other_names_of_game,
    place_names_of_game,
)
from backend.spoilers.boss_list_cover import BossList, TurnNames, tells_of_a_story
from backend.spoilers.boss_list_question import asks_for_the_boss_list
from backend.spoilers.boss_list_titles import names_a_list_may_show
from backend.spoilers.boss_list_unnoted import set_aside, unnoted_names_of
from backend.spoilers.ending_question_cover import speaks_of_an_ending
from backend.spoilers.name_in_place_titles import names_inside
from backend.spoilers.strategy_spoiler_policy import protected_spoiler_names, spoiler_cover_required


def names_for_a_boss_list(
    names: list[str], question: str, *, settings: dict, game: GameOfTurn, shortcut_name: str = "",
    consent: bool = False, title_profile: str = "", typed_before: str = "",
) -> list[str]:
    """``names``, the turn's names to cover: as a ``TurnNames`` when ``question`` asks for the list of bosses.

    ``question``: the person's own words in this turn, and nothing remembered from an earlier one. ``consent``: this
    question allows spoilers. ``title_profile``: how strictly this turn's game is covered. ``typed_before``: the
    last and secret bosses an earlier question of this chat asked how to fight, one a line; they are not hidden.
    """
    where: dict[str, Any] = {
        "app_id": game.app_id, "app_name": game.app_name, "shortcut_name": shortcut_name,
        "text_resolved_title": game.text_resolved_title or game.named_story_game,
    }
    title = library_title_of_game(settings, **where)
    if not title:
        return names
    bosses = boss_titles_of_game(settings, **where)
    called = [
        one for one in (
            title, title.split(":")[0], game.app_name, game.text_resolved_title, game.named_story_game,
            *other_names_of_game(settings, **where),
        ) if one
    ]
    unnoted = unnoted_names_of(title)
    every = [*bosses, *(one for boss in bosses for one in names_inside(boss)), *unnoted]
    if not asks_for_the_boss_list(question, called, every):
        return names
    listed = names_a_list_may_show(bosses) if names else frozenset()
    hidden: list[str] = []
    if spoiler_cover_required(
        consent, strategy_domain=True, app_id=game.app_id, app_name=game.app_name, title_profile=title_profile
    ):
        # A game's title in the question is no boss typed by name: "the bosses in Hades".
        hidden = protected_spoiler_names(set_aside(f"{question}\n{typed_before}", unnoted, (), called)[0], unnoted)
    if not listed and not hidden:
        return names
    covered = {one.lower() for one in every if one not in listed}
    places = [
        place for place in place_names_of_game(settings, **where)
        if place.lower() not in covered and not tells_of_a_story(place, speaks_of_an_ending)
    ]
    return TurnNames(names, BossList(listed, speaks_of_an_ending, places, tuple(called), tuple(hidden)))


def mark_listed_notes(notes: list[dict[str, Any]], names: list[str]) -> None:
    """Mark the notes whose names this answer may show, so that the chat's summary is not told them later
    (chats/chat_summary_spoiler_chance.py). An older version drops the mark when it reads the chat."""
    boss_list = getattr(names, "boss_list", None)
    for note in notes if boss_list else []:
        if note.get("spoiler_protected") and note.get("name") in boss_list.listed:
            note["in_a_list"] = True
