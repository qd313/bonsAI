"""Title: A question that says it is about another game than the one running

Purpose: "How do I beat the first troll in God of War?" asked beside Hollow Knight is about God of War. This
tells such a turn apart, gives the words that tell the AI which game is meant, and reads the running game's
notes for one thing only: the boss names that stay covered.
Used for: game_ai_request.py, right after it has found the chat and the running game.
Solves: The running game picks the notes, so that question was answered with Hollow Knight's first boss. This
is the one exception the maintainer picked (plan 118, board 25). The question has to say "in" and the name of a
game on the list in kb_other_game_named.py. A game the library has notes on does not count: the line under the
answer says there are none for this game, and that would not be true.
Does not: Send a note of either game to the AI, or remember the turn for the running game's next follow-up.
"""

from __future__ import annotations

import asyncio
import re
import unicodedata
from typing import Any, NamedTuple, Optional

from backend.chats.chat_turn_game import same_game
from backend.knowledge.kb_other_game_named import other_game_meant_in
from backend.knowledge.knowledge_base_game_match import resolve_title_from_question
from backend.knowledge.knowledge_base_schema import normalize_alias
from backend.knowledge.knowledge_base_service import retrieve_knowledge_context, should_retrieve_knowledge
from backend.spoilers.spoiler_title_profiles import questions_the_answer_above_answered

# Spellings that are one game, so "in cs2" beside Counter-Strike 2 is the running game.
_SAME_SPELLING = {
    "ii": "2", "iii": "3", "iv": "4", "v": "5", "vi": "6", "vii": "7", "viii": "8", "ix": "9",
    "gta": "grand theft auto", "cs2": "counter strike 2",
}


class AnotherGame(NamedTuple):
    """``name``: the other game, as the person typed it, or "" when the turn is about the running game.
    ``running_app_id`` and ``running_app_name``: the game on the screen, kept for its boss names."""

    name: str
    running_app_id: str
    running_app_name: str


def _spelled(name: str) -> str:
    plain = unicodedata.normalize("NFKD", name)
    plain = "".join(c for c in plain if not unicodedata.combining(c) and c not in "'’")
    return " ".join(_SAME_SPELLING.get(word, word) for word in normalize_alias(plain).split())


def _meant(settings: dict, app_name: str, question: str) -> str:
    """The other game one question says it means, or ""."""
    named = other_game_meant_in(question)
    if not named or same_game(_spelled(named), _spelled(app_name)):
        return ""
    # A question that names the running game too compares the two.
    if re.search(rf"(?<!\w){re.escape(_spelled(app_name))}(?!\w)", _spelled(question)):
        return ""
    return "" if resolve_title_from_question(settings, named) else named


def another_game_of_this_turn(
    settings: dict,
    app_id: str,
    app_name: str,
    question: str,
    reply_followup: Optional[dict],
    chat: dict,
    log: Any,
) -> AnotherGame:
    """Whether this turn is about another game than the one running. A button pressed under such an answer
    ("Tell me more", a choice) names no game and keeps that answer's game. With no game running there is
    nothing to set aside: the title lookup of game_ai_request.py already follows the question."""
    none = AnotherGame("", app_id, app_name)
    if not str(app_name or "").strip():
        return none
    earlier = questions_the_answer_above_answered(question, reply_followup, chat.get("turns"))
    for asked in (question, *earlier):
        named = _meant(settings, app_name, asked)
        if named:
            log.info(
                "another game: the question is about %r, not %r, so that game's notes are not sent",
                named,
                app_name,
            )
            return none._replace(name=named)
    return none


def which_game_block(name: str) -> str:
    """What the AI is told, where a game's notes would stand."""
    return f"WHICH GAME: this question is about {name}. Answer about {name} only, not about any other game."


async def running_games_notes(
    settings: dict, other: AnotherGame, ask_mode: str, question: str, pc_ip: str
) -> Optional[str]:
    """None on an ordinary turn. On a turn about another game, the text of the running game's notes this
    question would have found: never sent to the AI, only read for the boss names to cover, since the AI can
    still name one from its own knowledge."""
    if not other.name:
        return None
    should, domain = should_retrieve_knowledge(
        use_local_knowledge_base=settings.get("use_local_knowledge_base") is True,
        ask_mode=ask_mode,
        question=question,
        app_id=other.running_app_id,
        app_name=other.running_app_name,
    )
    if not should or domain != "strategy":
        return ""
    found = await asyncio.get_running_loop().run_in_executor(
        None,
        lambda: retrieve_knowledge_context(
            settings,
            ask_mode=ask_mode,
            question=question,
            app_id=other.running_app_id,
            app_name=other.running_app_name,
            domain=domain,
            pc_ip=pc_ip,
        ),
    )
    return found.text_block if found.attached else ""
