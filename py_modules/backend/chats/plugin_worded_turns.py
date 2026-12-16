"""Title: Which turns of a chat the AI never answered

Purpose: Some turns of a chat were answered by the plugin and not by the AI: the low-memory warning, an error line
("Ollama request failed ...", "The AI is not set up ..."), a refused attachment, and the replies to the questions the
Deck answers by itself ("remember ...", the input-check switch, the shortcut guide). This file says which turns of a
saved chat those are, so the chat's history can leave each one out, question and reply together.
Used for: chat_memory_service.build_memory_lines, the one walk that builds what the AI is told of the chat before a
question, and what the chat's running summary and "Sum up this chat" read (they use the same walk).
Solves: Plan 111, row P111-ASK-ANYWAY-OFF-TOPIC. The warning was handed to the AI as its own earlier answer, so after
"Ask anyway" it answered about free memory, and the question went in twice (once from the first try, once as the new
question). A question the AI never saw, or never answered, is not something the person would expect it to remember.
Does not: Judge a stopped answer ("Request cancelled." or the words that had arrived, which are the AI's own and stay) or
an answer the AI wrote no sentences in ("No response text.", no_words_answers.py: the question stays there, the AI did
get it). It does not change what the screen shows or what the chat file keeps.

How it works: a saved assistant turn marked ``outcome: "failed"`` holds the plugin's error text, never AI words (a
half answer is saved as "stopped"). A turn from before that mark existed is known by the warning's own words. A user
turn that is one of the Deck's own commands never went to the AI, so it and the reply under it are left out. The
question above a left-out answer goes with it: it was refused or failed, so it is not history the AI took part in, and
a person who asks it again (Retry, "Ask anyway") sends it once, as the new question.
"""

from __future__ import annotations

from typing import Optional

from backend.answer.no_words_answers import is_low_memory_warning
from backend.commands.ask_local_commands import detect_local_ask_commands


def _role(turn: dict) -> str:
    return str(turn.get("role") or "").strip().lower()


def _plugin_answered(turn: dict) -> bool:
    """True for an assistant turn whose words are the plugin's own error or warning."""
    return turn.get("outcome") == "failed" or is_low_memory_warning(str(turn.get("text") or ""))


def turns_the_ai_never_answered(rows: list[dict]) -> set[int]:
    """The positions in ``rows`` of every turn to leave out of what the AI is told of the chat.

    A plugin-worded answer and the question just above it, and a question for the Deck itself and the reply just
    under it. ``rows`` is not changed, so callers that cut it by position keep their numbers.
    """
    out: set[int] = set()
    for i, turn in enumerate(rows):
        role = _role(turn)
        before: Optional[dict] = rows[i - 1] if i else None
        after: Optional[dict] = rows[i + 1] if i + 1 < len(rows) else None
        if role == "assistant" and _plugin_answered(turn):
            out.add(i)
            if before is not None and _role(before) == "user":
                out.add(i - 1)
        elif role == "user" and detect_local_ask_commands(str(turn.get("text") or "")).any:
            out.add(i)
            if after is not None and _role(after) == "assistant":
                out.add(i + 1)
    return out
