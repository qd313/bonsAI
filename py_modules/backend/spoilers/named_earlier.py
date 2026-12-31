"""Title: A boss the person typed earlier in this chat stays in the open

Purpose: "How do I beat the Soul Master?" opens his covers. "and in the second phase?" does not hold his name, so
its answer hid what the answer above had already said. This file says which of the chat's questions the person
typed, which names those open, and which names must still keep a cover shut.

Used for: game_ai_request.py, which counts the names those questions typed beside the one asked when it decides the
names to cover, and tells the screen. response_verify.py covers the answer by them while it is written.

Solves: A name typed once in a chat is no surprise to the person who typed it.

Does not: Judge whether a text names somebody (strategy_spoiler_policy.py does, the same test as for this
question), cover a sentence (response_verify.py, with beside_a_hidden_name.py for one that also names a hidden
boss), or read an answer, a summary, a note's title or another chat for names.

How it works: only the person's own words count. A button that sends words of the AI's, of the game's or of its
own types no name, also with words added to it: a choice or "Still stuck", a missing achievement, a tapped word's
"Explain". Neither do the
words such a button shows in the chat when Retry or "Ask anyway" sends them again. A suggestion under an answer
writes its own sentence in front of the question it asks about, so only that question counts.

And only about the same game: a chat can hold several, and a name typed about one is still a surprise in another.
Each question's game is worked out as the chat's memory does it (chats/chat_turn_game.py). Titles are then
compared whole, not one inside the other: "Hollow Knight: Silksong" is not "Hollow Knight".

What typing counts for differs with what a slip would cost. A boss with a note counts once his name was typed. A
last or secret boss without one counts only after a question about how to fight him: "my father" and "smoke
grenades" name nobody. The game's own title never counts, though a boss may be called by it.

The screen is told two lists on a name-only entry of the turn's note list: the names a cover the AI wrote itself
may open for, which are the bosses with a note whom the person asked how to fight, and the names this chat's game
still hides. Such a cover opens only when it holds none of the second.
"""

from __future__ import annotations

import re
from typing import Any, NamedTuple

from backend.ask.ask_turn_facts import GameOfTurn
from backend.chats.chat_turn_game import games_of
from backend.knowledge.boss_names_of_game import boss_titles_of_game, library_title_of_game
from backend.knowledge.game_file_names import without_file_tags
from backend.knowledge.knowledge_base_game_match import resolve_title_from_question
from backend.knowledge.knowledge_base_schema import normalize_alias
from backend.spoilers.beside_a_hidden_name import Beside, carrying
from backend.spoilers.boss_list_unnoted import unnoted_names_of
from backend.spoilers.strategy_entity_extraction import asks_how_to_fight
from backend.spoilers.strategy_spoiler_policy import (
    boss_like_card_names,
    name_appears_in_text,
    protected_spoiler_names,
    spoiler_cover_required,
)
from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

# src/features/achievements/askedAchievement.ts and src/features/glossary/glossaryAsk.ts write these.
_BUTTONS_WORDS = re.compile(r'How do I get “.+”\?|Explain ".+" further\b')
_QUOTES = "Original question: "


def _users(turns: list) -> list[dict]:
    return [turn for turn in turns if isinstance(turn, dict) and turn.get("role") == "user"]


def _asked_about(whole: str) -> str:
    """The question in ``whole``: what follows a suggestion's own sentence, or all of it."""
    return whole.rsplit(_QUOTES, 1)[-1].strip()


def _sent_by_a_button(whole: str) -> bool:
    # The mark is looked for before anything is cut off: a choice button quotes the question before it, a
    # suggestion's line and all, and the cut would take its mark away with its start.
    return STRATEGY_FOLLOWUP_PREFIX in whole or bool(_BUTTONS_WORDS.search(whole))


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


def _names_of_the_game(
    notes_text: str, turns: list, settings: dict, game: GameOfTurn, shortcut_name: str
) -> tuple[list[str], list[str], str]:
    """Every boss or enemy name the plugin knows for this turn's game, the names inside a note's title among them.
    With them, those of the last and secret bosses that have no note, and the game's title."""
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
    title = library_title_of_game(settings, **where) or ""
    unnoted: list[str] = []
    if title:
        names += boss_titles_of_game(settings, **where)
        unnoted = list(unnoted_names_of(title))
    every = protected_spoiler_names("", [name for name in dict.fromkeys([*names, *unnoted]) if name])
    return every, unnoted, title


class Typed(NamedTuple):
    """What the earlier questions typed. ``names``: the names they open in sentences and lists, one a line.
    ``unnoted``: those of them without a note, one a line. ``boxes``: those a cover the AI wrote may open for.
    ``every``: all names of the game. ``hidden``: those not typed, neither earlier nor in this question."""

    names: str = ""
    unnoted: str = ""
    boxes: frozenset = frozenset()
    every: tuple = ()
    hidden: tuple = ()


def names_typed(
    earlier: TypedEarlier, question: str, notes_text: str, settings: dict, game: GameOfTurn, shortcut_name: str
) -> Typed:
    """What the earlier questions of ``earlier`` count as having typed. ``question``: the person's own words now."""
    if not earlier.typed:
        return Typed()
    every, unnoted, title = _names_of_the_game(notes_text, earlier.turns, settings, game, shortcut_name)
    titles = {
        one for name in (title, game.app_name, game.text_resolved_title, game.named_story_game) if name
        for one in (name, name.split(":")[0], without_file_tags(name)) if one.strip()
    }
    # The game's title is in the questions about it, and is no boss typed there, whatever he is called.
    text, now = earlier.typed, question
    for one in sorted(titles, key=len, reverse=True):
        title_in = rf"(?<![A-Za-z0-9]){re.escape(one.strip())}(?![A-Za-z0-9])"
        text, now = (re.sub(title_in, "|", said, flags=re.IGNORECASE) for said in (text, now))
    called = {normalize_alias(one) for one in titles}
    bare = {name.lower() for name in unnoted}
    noted = tuple(name for name in every if name.lower() not in bare)

    def _asked(name: str, lines: str) -> bool:
        alone = name.lower() in bare
        longer = tuple(other for other in noted if _holds(other, name)) if alone else ()
        return any(asks_how_to_fight(line, name, alone=alone, longer=longer) for line in lines.split("\n"))

    counted, boxes, hidden = [], set(), []
    not_said_now = set(protected_spoiler_names(question, every))
    for name in every:
        if any(f" {normalize_alias(name).removeprefix('the ')} " in f" {one} " for one in called):
            hidden.append(name)
        elif name.lower() in bare:
            if _asked(name, text):
                counted.append(name)
            elif not _asked(name, now):  # a mention now opens nothing beside an earlier name either
                hidden.append(name)
        elif name_appears_in_text(text, name):
            counted.append(name)
            if _asked(name, text):
                boxes.add(name)
        elif name in not_said_now:
            hidden.append(name)
    return Typed(
        "\n".join(counted), "\n".join(name for name in counted if name.lower() in bare), frozenset(boxes),
        tuple(every), tuple(hidden),
    )


def _own_names(names: list[str], hidden: tuple) -> list[str]:
    """Those of ``names`` that hold a hidden one and are not it: "Phantom Ganon" beside "Ganon"."""
    return [name for name in names if any(_holds(name, one) for one in hidden)]


def beside_the_typed(typed: Typed, names: list[str], without_typing: list[str]) -> list[str]:
    """``names``, the turn's names to cover, carrying what stays covered beside the names typed earlier.

    ``without_typing``: the names this turn would cover had nothing been typed earlier. A sentence stays covered
    where it names one of those that ``names`` no longer has, and a name still hidden. A list of bosses lets the
    answer show some names; the thinking, the buttons and the steps never do, so they are judged without it."""
    if not typed.names:
        return names
    listed = getattr(getattr(names, "boss_list", None), "listed", frozenset())
    before = [*without_typing, *getattr(getattr(without_typing, "boss_list", None), "hidden", ())]
    now = {*names, *getattr(getattr(names, "boss_list", None), "hidden", ()), *listed}

    def _beside(opened: list, hidden: tuple) -> Any:
        if not opened or not hidden:
            return None
        own = tuple(_own_names(typed.names.split("\n"), hidden))
        return Beside(tuple(str(name) for name in opened), hidden, own, without_typing)

    return carrying(
        names, typed.names,
        _beside([name for name in before if name not in now], tuple(n for n in typed.hidden if n not in listed)),
        _beside([name for name in without_typing if name not in names], typed.hidden),
    )


def telling_the_screen(
    notes: list, typed: Typed, question: str, settings: dict, game: GameOfTurn,
    *, consent: bool, title_profile: str,
) -> list:
    """``notes``, the turn's note list, with a name-only entry in front where an earlier question opens a cover.

    ``question``: the person's own words in this turn. The entry carries ``spoiler_typed_names``, what typing
    opens and ``question`` alone would not, and ``spoiler_still_hidden``, what keeps a cover shut beside them.
    ``everyday_word`` keeps a later follow-up from taking the entry for what the chat was about. The list handed
    in is not changed."""
    if not typed.boxes or not spoiler_cover_required(
        consent, strategy_domain=True, app_id=game.app_id, app_name=game.app_name, title_profile=title_profile
    ):
        return notes
    opened = [name for name in protected_spoiler_names(question, typed.every) if name in typed.boxes]
    if not opened:
        return notes
    entry = {
        "name": opened[0], "kind": "", "card": "", "names_only": True, "everyday_word": True,
        "spoiler_typed_names": opened, "spoiler_still_hidden": list(typed.hidden),
    }
    return [entry, *notes]
