"""Title: Which turns of a chat the AI never answered

Purpose: Some turns of a chat were answered by the plugin and not by the AI: the low-memory warning, an error line
("Ollama request failed ...", "The AI is not set up ..."), a refused attachment, and the replies to the questions the
Deck answers by itself ("remember ...", the input-check switch, the shortcut guide). This file says which turns of a
saved chat those are, so the chat's history can leave them out.
Used for: chat_memory_service.build_memory_lines, the one walk that builds what the AI is told of the chat before a
question, and what the chat's running summary and "Sum up this chat" read (they use the same walk).
It also holds the one rule for "the same question again", which chat_memory_service uses for old answers too.
Solves: The warning was handed to the AI as its own earlier answer, so after
"Ask anyway" it answered about free memory, and the question went in twice (once from the first try, once as the new
question).
Does not: Judge a stopped answer ("Request cancelled." or the words that had arrived, which are the AI's own and stay) or
an answer the AI wrote no sentences in ("No response text.", no_words_answers.py: the question stays there, the AI did
get it). It does not change what the screen shows or what the chat file keeps.

How it works: a saved assistant turn marked ``outcome: "failed"`` holds the plugin's error text, never AI words (a
half answer is saved as "stopped"). A turn from before that mark existed is known by the warning's own words. Such a
reply is always left out. The question above it stays, so "the same again" or "and the second one?" still has
something to point at, except when the next question in the chat (or the one being asked now) is the same words: that
is a retry or "Ask anyway", and the question then reaches the AI once, as the new one. The reply under one of the Deck's
own commands is left out too; the person's own "remember ..." line stays.
"""

from __future__ import annotations

import re

from backend.answer.no_words_answers import is_low_memory_warning
from backend.commands.ask_local_commands import detect_local_ask_commands


def _role(turn: dict) -> str:
    return str(turn.get("role") or "").strip().lower()


def _plugin_answered(turn: dict) -> bool:
    """True for an assistant turn whose words are the plugin's own error or warning."""
    return turn.get("outcome") == "failed" or is_low_memory_warning(str(turn.get("text") or ""))


def question_words(text: object) -> str:
    """A question as its words alone, so capitals, spaces and marks do not make it another one. The order
    counts: "does A beat B" is not "does B beat A". One of marks only ("???") stays as it is."""
    said = str(text or "").casefold()
    return " ".join(re.findall(r"[^\W_]+", said) or said.split())


def asked_as(turn: dict) -> set[str]:
    """The words a person may have typed for this question: the text sent and the caption it was shown under.
    A question is asked again when its ``question_words`` are among them."""
    return {w for w in (question_words(turn.get("text")), question_words(turn.get("display_text"))) if w}


def turns_the_ai_never_answered(rows: list[dict], asked_now: str = "") -> set[int]:
    """The positions in ``rows`` of every turn to leave out of what the AI is told of the chat.

    A plugin-worded answer, and the question above it only when it is asked again straight after (the next
    question in ``rows``, else ``asked_now``, the question being asked now, which is not among ``rows``). The
    reply under a question for the Deck itself. ``rows`` is not changed, so callers that cut it by position keep
    their numbers.
    """
    out: set[int] = set()
    for i, turn in enumerate(rows):
        role = _role(turn)
        if role == "assistant" and _plugin_answered(turn):
            out.add(i)
            above = rows[i - 1] if i else None
            if above is None or _role(above) != "user":
                continue
            below = next((t for t in rows[i + 1 :] if _role(t) == "user"), None)
            again = asked_as(below) if below is not None else {question_words(asked_now)}
            if asked_as(above) & again:
                out.add(i - 1)
        elif role == "user" and detect_local_ask_commands(str(turn.get("text") or "")).any:
            if i + 1 < len(rows) and _role(rows[i + 1]) == "assistant":
                out.add(i + 1)
    return out
