"""Title: The chat's earlier subject keeps its cover in a follow-up

Purpose: A short follow-up ("and in the second phase?") names no boss and often finds no note, but the AI is
sent the earlier turns and names the boss from them. This adds that boss, and the game's other bosses, to the
names to cover. A boss the chat was about is covered wherever he is written, also when his name is an everyday word.

Used for: ``run_game_ai_request`` in game_ai_request.py, right after the turn's own spoiler rules.

Solves: In Quick and Deep a turn's covers come with the notes its search finds. A follow-up that finds none
covered nothing, so the boss of the question before stood in plain view.

Does not: Change what is sent to the AI, search the notes, or list a note as used: the names go the same way as
those of a left-out note (``with_left_out_names``). Add a name on a Strategy turn, which covers every boss of
the game already; it only gives the chat's boss the harder rule there.

How it works: the saved chat is the memory. Its newest answer about this game that had a boss, an enemy or a
hidden name on its note list is the earlier subject. A new chat and a cleared one have none. An answer is about
this game when a note on it comes from this game's notes, or a bare hidden name on it is one of this game's
bosses, so another game in the same chat lends nothing. A name listed only because the game has a boss by that
everyday word (``everyday_word``) was no subject: "Bear in mind" stays as it is after a chat about something else.

Gotcha: the names go in as ``UnfoundBossName``. Such a name changes nothing in an answer that does not write it,
so no cover the AI drew itself is tidied, and opened, on its account.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.ask.ask_turn_facts import GameOfTurn
from backend.knowledge.boss_names_of_game import boss_titles_of_game, library_title_of_game
from backend.spoilers.strategy_spoiler_policy import protected_spoiler_names, spoiler_cover_required
from backend.spoilers.ordinary_word_names import OrdinaryWordName
from backend.spoilers.unfound_boss_names import UnfoundBossName, names_with_unfound

_HIDDEN_KINDS = ("boss", "enemy")


def _notes_of_answers(turns: Optional[list]) -> list[list[dict]]:
    """The note list of each saved answer that has one, newest first."""
    found: list[list[dict]] = []
    for turn in reversed(turns or []):
        if not isinstance(turn, dict) or turn.get("role") != "assistant":
            continue
        notes = (turn.get("transparency") or {}).get("kb_attached_notes")
        if notes:
            found.append(notes)
    return found


def _earlier_subject(answers: list[list[dict]], game_title: str, bosses: list[str]) -> list[str]:
    """The names on the newest answer about this game that had any to hide, or []."""
    for listed in answers:
        notes = [note for note in listed if not note.get("everyday_word")]
        if not any(
            note.get("game_title") == game_title or note.get("names_only") and note.get("name") in bosses
            for note in notes
        ):
            continue
        subject = [
            str(note.get("name") or "")
            for note in notes
            if note.get("names_only")
            or note.get("kind") in _HIDDEN_KINDS and note.get("game_title") == game_title
        ]
        if subject:
            return subject
    return []


def names_with_the_chats_earlier_subject(
    names: list[str],
    question: str,
    *,
    settings: dict,
    turns: Optional[list],
    game: GameOfTurn,
    shortcut_name: str,
    ask_mode: str,
    game_question: bool,
    consent: bool,
    title_profile: str,
) -> list[str]:
    """``names``, the turn's own names to cover, plus what the chat's earlier subject adds to them.

    ``question``: the person's own words in this turn. A boss typed in them stays in view. ``turns``: the saved
    chat's turns. ``game_question``: a question about the game, so no thank-you, no off-topic or
    troubleshooting one, and the library is on. ``consent``: this question allows spoilers.
    """
    if not game_question:
        return names
    if not spoiler_cover_required(
        consent, strategy_domain=True, app_id=game.app_id, app_name=game.app_name, title_profile=title_profile
    ):
        return names
    answers = _notes_of_answers(turns)
    if not answers:
        return names
    where: dict[str, Any] = {
        "app_id": game.app_id, "app_name": game.app_name, "shortcut_name": shortcut_name,
        "text_resolved_title": game.text_resolved_title or game.named_story_game,
    }
    game_title = library_title_of_game(settings, **where)
    if not game_title:
        return names
    bosses = boss_titles_of_game(settings, **where)
    subject = _earlier_subject(answers, game_title, bosses)
    if not subject:
        return names
    chats_own = protected_spoiler_names(question, subject)
    names = [UnfoundBossName(one) if isinstance(one, OrdinaryWordName) and one in chats_own else one for one in names]
    if ask_mode == "strategy":
        return names
    names += [UnfoundBossName(one) for one in chats_own if one not in names]
    others = names_with_unfound(question, [], bosses, protected_spoiler_names)
    return [*names, *(one for one in others if one not in names)]
