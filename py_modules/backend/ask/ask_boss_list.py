"""Title: The turn whose question asks for the list of bosses

Purpose: When the question asks which bosses there are, or who the first or the next one is, the turn's names to
cover carry what a list may show, so the answer to this one question names the bosses.

Used for: ``run_game_ai_request`` in game_ai_request.py, right after the turn's names to cover are settled. The
live cover reads the same names, so a word is treated the same while written and at the end.

Solves: Every boss of a story game was covered unless the question typed his name, also when the names were what was
asked for.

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
from backend.spoilers.ending_question_cover import speaks_of_an_ending
from backend.spoilers.name_in_place_titles import names_inside


def names_for_a_boss_list(
    names: list[str], question: str, *, settings: dict, game: GameOfTurn, shortcut_name: str = ""
) -> list[str]:
    """``names``, the turn's names to cover: as a ``TurnNames`` when ``question`` asks for the list of bosses.

    ``question``: the person's own words in this turn, and nothing remembered from an earlier one.
    """
    if not names:
        return names
    where: dict[str, Any] = {
        "app_id": game.app_id, "app_name": game.app_name, "shortcut_name": shortcut_name,
        "text_resolved_title": game.text_resolved_title or game.named_story_game,
    }
    bosses = boss_titles_of_game(settings, **where)
    if not bosses:
        return names
    title = library_title_of_game(settings, **where)
    called = [
        title, title.split(":")[0], game.app_name, game.text_resolved_title, game.named_story_game,
        *other_names_of_game(settings, **where),
    ]
    every = [*bosses, *(one for boss in bosses for one in names_inside(boss))]
    if not asks_for_the_boss_list(question, [one for one in called if one], every):
        return names
    listed = names_a_list_may_show(bosses)
    if not listed:
        return names
    hidden = {one.lower() for one in every if one not in listed}
    places = [
        place for place in place_names_of_game(settings, **where)
        if place.lower() not in hidden and not tells_of_a_story(place, speaks_of_an_ending)
    ]
    return TurnNames(names, BossList(listed, speaks_of_an_ending, places, tuple(one for one in called if one)))


def mark_listed_notes(notes: list[dict[str, Any]], names: list[str]) -> None:
    """Mark the notes whose names this answer may show, so that the chat's summary is not told them later
    (chats/chat_summary_spoiler_chance.py). An older version drops the mark when it reads the chat."""
    boss_list = getattr(names, "boss_list", None)
    for note in notes if boss_list else []:
        if note.get("spoiler_protected") and note.get("name") in boss_list.listed:
            note["in_a_list"] = True
