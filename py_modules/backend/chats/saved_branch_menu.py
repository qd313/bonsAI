"""Title: A Strategy answer's choice buttons as a saved answer keeps them

Purpose: Cleans the choice buttons (a question and two or more labelled options) that a saved chat
answer carries, so a chat reopened after the plugin restarts can draw them under its newest answer.
Used for: `chat_slot_service._normalize_turn`, for every turn written to or read from a chat file
(plan 110, the reopen bug seen on the Deck 2026-12-11). The buttons themselves are read out of the
model's reply by `strategy_guide_parse.extract_strategy_guide_branches`.
Solves: The buttons used to live only in the plugin's memory, so a reload dropped them while the
answer above them came back from the file. A chat file is plain text on the Deck and can hold
anything, so only a set with a real question and at least two real options comes back, cut to size.
Does not: Read a model reply, cover spoilers (the set saved is the one the screen was given, already
covered), or decide whether the screen shows the set.

How it works: `saved_branch_menu()` checks the question and each option's id and label are text,
drops options with no label, gives an option with no id the letter of its place, and keeps the set
only when two or more options are left; anything else gives None, and the turn is kept without it.
"""

from __future__ import annotations

from typing import Any, Optional

MAX_QUESTION_CHARS = 300
MAX_OPTIONS = 8
MAX_LABEL_CHARS = 200
MAX_ID_CHARS = 32


def saved_branch_menu(raw: Any) -> Optional[dict[str, Any]]:
    """The choice buttons as a saved answer keeps them, or None for anything less than a real set."""
    if not isinstance(raw, dict):
        return None
    question = raw.get("question")
    if not isinstance(question, str) or not question.strip():
        return None
    options_raw = raw.get("options")
    if not isinstance(options_raw, list):
        return None
    options: list[dict[str, str]] = []
    for item in options_raw[:MAX_OPTIONS]:
        if not isinstance(item, dict):
            continue
        label = item.get("label")
        if not isinstance(label, str) or not label.strip():
            continue
        oid = item.get("id")
        oid = oid.strip()[:MAX_ID_CHARS] if isinstance(oid, str) else ""
        options.append({"id": oid or chr(ord("a") + len(options)), "label": label.strip()[:MAX_LABEL_CHARS]})
    if len(options) < 2:
        return None
    return {"question": question.strip()[:MAX_QUESTION_CHARS], "options": options}
