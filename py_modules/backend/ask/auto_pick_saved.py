"""Title: Auto's pick as a saved answer keeps it

Purpose: Cleans the Auto pick (the mode, its reason key and the reason's words) that a saved chat
answer carries, so Show details can say why that mode was chosen after the chat is reopened.
Used for: `chat_slot_service._normalize_turn`, for every turn written to or read from a chat file
(plan 110b, lane AJ). The pick itself is made in `auto_mode_join.py`.
Solves: A chat file is plain text on the Deck and can hold anything. Only a pick with a known mode
and one of Auto's own reason keys comes back, and its words are re-read from the fixed table.
Does not: Make a pick, read the question, or write anything.

How it works: `saved_auto_pick()` checks the mode against the three answer modes and the key
against `AUTO_REASONS`, and rebuilds the pick from those two; anything else gives None, and the
turn is kept without a pick. A file of its own so the chat files' cleaner does not import the
question path (which imports the chat recorder, which imports the chat files' cleaner).
"""

from __future__ import annotations

from typing import Any, Optional

from backend.ask.ask_payload import VALID_ASK_MODES
from backend.ask.auto_mode_rules import AUTO_REASONS


def saved_auto_pick(raw: Any) -> Optional[dict[str, str]]:
    """Auto's pick as a saved answer keeps it, or None.

    Kept only when the mode is one of the three and the reason key is one of Auto's own. The
    reason's words are always taken from the fixed table, never from the file, so nothing else
    written there can come back on the screen.
    """
    if not isinstance(raw, dict):
        return None
    mode = raw.get("mode")
    key = raw.get("reason_key")
    if not isinstance(mode, str) or mode not in VALID_ASK_MODES:
        return None
    if not isinstance(key, str) or key not in AUTO_REASONS:
        return None
    return {"mode": mode, "reason_key": key, "reason": AUTO_REASONS[key]}
