"""Title: A boss the person typed earlier in this chat stays in the open

Purpose: "How do I beat the Soul Master?" opens his covers. "and in the second phase?" does not hold his name, so
its answer hid what the answer above had already said. This file says which of the chat's questions the person
typed, which names those open, and which names must still keep a cover shut.

Used for: game_ai_request.py, which reads those questions beside the one asked when it decides the names to cover,
and tells the screen. response_verify.py covers the answer by them while it is written.

Solves: A name typed once in a chat is no surprise to the person who typed it.

Does not: Judge whether a text names somebody (strategy_spoiler_policy.py does, the same test as for this
question), or read an answer, a summary, a note's title or another chat for names.

How it works: only the person's own words count. A button that sends words of the AI's, of the game's or of its
own types no name: a choice or "Still stuck", a missing achievement, a tapped word's "Explain". Neither do the
words such a button shows in the chat when Retry or "Ask anyway" sends them again. A suggestion under an answer
writes its own sentence in front of the question it asks about, so only that question counts.

And only about the same game: a chat can hold several, and a name typed about one is still a surprise in another.
Each question's game is worked out as the chat's memory does it (chats/chat_turn_game.py). Titles are then
compared whole, not one inside the other: "Hollow Knight: Silksong" is not "Hollow Knight".

The screen is told two lists on a name-only entry of the turn's note list: the names typing opens, and the names
this chat's game still hides. A cover the AI wrote itself opens for a name of the first only when it holds none of
the second.
"""

from __future__ import annotations

import re
from typing import Any, NamedTuple

from backend.ask.ask_turn_facts import GameOfTurn
from backend.chats.chat_turn_game import games_of
from backend.knowledge.boss_names_of_game import boss_titles_of_game, library_title_of_game
from backend.knowledge.knowledge_base_game_match import resolve_title_from_question
from backend.knowledge.knowledge_base_schema import normalize_alias
from backend.spoilers.boss_list_unnoted import unnoted_names_of
from backend.spoilers.strategy_spoiler_policy import (
    boss_like_card_names,
    protected_spoiler_names,
    spoiler_cover_required,
)
from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

# src/features/achievements/askedAchievement.ts and src/features/glossary/glossaryAsk.ts write these.
_BUTTONS_WORDS = re.compile(
    r'How do I get “.+”\?|Explain ".+" further(?: for .+)? — what does it mean and how should I use it\?'
)
_QUOTES = "Original question: "


def _users(turns: list) -> list[dict]:
    return [turn for turn in turns if isinstance(turn, dict) and turn.get("role") == "user"]


def _asked_about(whole: str) -> str:
    """The question in ``whole``: what follows a suggestion's own sentence, or all of it."""
    return whole.rsplit(_QUOTES, 1)[-1].strip()


def _sent_by_a_button(whole: str) -> bool:
    # The mark is looked for before anything is cut off: a choice button quotes the question before it, a
    # suggestion's line and all, and the cut would take its mark away with its start.
    return STRATEGY_FOLLOWUP_PREFIX in whole or bool(_BUTTONS_WORDS.fullmatch(_asked_about(whole)))


def questions_typed_in(chat_turns: Any, all_turns: Any = None) -> str:
    """The questions the person typed among ``chat_turns``, one a line, so no name runs from one into the next.

    ``all_turns``: the whole chat, where ``chat_turns`` is only a part of it. It is read for the words buttons
    have shown."""
    turns = chat_turns if isinstance(chat_turns, list) else []
    shown = {
        str(turn.get("display_text") or "").strip()
        for turn in _users(all_turns if isinstance(all_turns, list) else turns)
        if _sent_by_a_button(str(turn.get("text") or ""))
    } - {""}
    typed = []
    for turn in _users(turns):
        whole = str(turn.get("text") or "")
        text = _asked_about(whole)
        if text and not _sent_by_a_button(whole) and text not in shown and whole.strip() not in shown:
            typed.append(text)
    return "\n".join(typed)


def _holds(longer: str, shorter: str) -> bool:
    a, b = normalize_alias(longer), normalize_alias(shorter)
    return bool(b) and a != b and f" {b} " in f" {a} "


def _turns_about_this_game(turns: list, settings: dict, game: GameOfTurn, shortcut_name: str) -> list:
    """The chat's turns about the same game as this question, in their order.

    This question's game is the one its notes come from. When the library holds none, it is the title or running
    game handed in, and failing both the game of the chat's newest turn."""
    if not turns:
        return []
    games = games_of(turns, lambda text: resolve_title_from_question(settings, text))
    ids = {str(t.get("app_name") or "").strip(): str(t.get("app_id") or "") for t in turns if t.get("app_id")}
    titles: dict[str, str] = {}

    def whole_title(name: str) -> str:
        if name not in titles:
            found = library_title_of_game(settings, app_id=ids.get(name, ""), app_name=name)
            titles[name] = normalize_alias(found or name)
        return titles[name]

    title = game.text_resolved_title or game.named_story_game
    this_game = whole_title(
        library_title_of_game(
            settings, app_id=game.app_id, app_name=game.app_name, shortcut_name=shortcut_name,
            text_resolved_title=title,
        )
        or title or game.app_name or games[-1]
    )
    kept, asked_in = [], ""
    for turn, of_turn in zip(turns, games):
        if turn.get("role") == "user":
            running = str(turn.get("app_name") or "").strip()
            # "Hollow Knight" named while "Hollow Knight: Silksong" runs may mean either: it stays the running one.
            asked_in = running if _holds(running, of_turn) else of_turn
        if this_game and whole_title(asked_in or of_turn) == this_game:
            kept.append(turn)
    return kept


class TypedEarlier(NamedTuple):
    """``typed``: the questions the person typed about this game, one a line. ``turns``: the chat's turns about
    this game, whose saved answers name more of its bosses."""

    typed: str
    turns: list


def typed_earlier(chat_turns: Any, settings: dict, game: GameOfTurn, shortcut_name: str) -> TypedEarlier:
    """What an earlier question of this chat may open for this one. The chat's turns may hold this question too."""
    turns = [turn for turn in chat_turns if isinstance(turn, dict)] if isinstance(chat_turns, list) else []
    of_game = _turns_about_this_game(turns, settings, game, shortcut_name)
    return TypedEarlier(questions_typed_in(of_game, turns), of_game)


class _NamesAfterTyping(list):
    """A turn's names to cover, with the questions they were judged by beside this one."""

    typed_before = ""


def with_what_was_typed(names: list[str], typed: str) -> list[str]:
    """``names``, carrying ``typed`` for the cover put on the answer while it is written
    (response_verify.build_live_spoiler_cover reads ``typed_before``)."""
    if not typed:
        return names
    if type(names) is list:
        names = _NamesAfterTyping(names)
    names.typed_before = typed  # a TurnNames keeps its own list of bosses
    return names


def _names_of_the_game(
    notes_text: str, turns: list, settings: dict, game: GameOfTurn, shortcut_name: str
) -> list[str]:
    """Every boss or enemy name the plugin knows for this turn's game."""
    names = list(boss_like_card_names(notes_text))
    for turn in turns:
        record = turn.get("transparency")
        notes = (record.get("kb_attached_notes") or []) if isinstance(record, dict) else []
        names += [
            str(note.get("name") or "")
            for note in notes
            if note.get("kind") in ("boss", "enemy")
            or note.get("spoiler_protected") and not note.get("everyday_word")
        ]
    where: dict[str, Any] = {
        "app_id": game.app_id, "app_name": game.app_name, "shortcut_name": shortcut_name,
        "text_resolved_title": game.text_resolved_title or game.named_story_game,
    }
    title = library_title_of_game(settings, **where)
    if title:
        names += boss_titles_of_game(settings, **where)
        # "Hollow Knight" is a boss and the game: the game's name is in every other answer.
        names += [name for name in unnoted_names_of(title) if name.lower() not in title.lower()]
    return [name for name in dict.fromkeys(names) if name]


def telling_the_screen(
    notes: list, earlier: TypedEarlier, question: str, notes_text: str, settings: dict, game: GameOfTurn,
    shortcut_name: str, *, consent: bool, title_profile: str,
) -> list:
    """``notes``, the turn's note list, with a name-only entry in front where an earlier question opens a name.

    ``question``: the person's own words in this turn. The entry carries ``spoiler_typed_names``, what typing
    opens and ``question`` alone would not, and ``spoiler_still_hidden``, what keeps a cover shut beside them.
    ``everyday_word`` keeps a later follow-up from taking the entry for what the chat was about. The list handed
    in is not changed."""
    if not earlier.typed or not spoiler_cover_required(
        consent, strategy_domain=True, app_id=game.app_id, app_name=game.app_name, title_profile=title_profile
    ):
        return notes
    names = _names_of_the_game(notes_text, earlier.turns, settings, game, shortcut_name)
    hidden = protected_spoiler_names(f"{question}\n{earlier.typed}", names)
    opened = [name for name in protected_spoiler_names(question, names) if name not in hidden]
    if not opened:
        return notes
    entry = {
        "name": opened[0], "kind": "", "card": "", "names_only": True, "everyday_word": True,
        "spoiler_typed_names": opened, "spoiler_still_hidden": hidden,
    }
    return [entry, *notes]
