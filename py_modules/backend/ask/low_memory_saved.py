"""Title: The low-memory warning's four numbers as a saved answer keeps them

Purpose: Cleans the marker (free, needed, left and kept-back memory, whole numbers in MB) that the
low-memory warning carries, so the room bar under the warning can be drawn from the numbers
themselves, live and after the chat is reopened, and not from the warning's own sentence.
Used for: `chat_slot_service._normalize_turn`, for every turn written to or read from a chat file
(plan 111, lane RN). The marker itself is built in `ollama_memory_guard.low_memory_marker`.
Solves: A chat file is plain text on the Deck and can hold anything. Only four real, whole, sensible
numbers that add up come back, so nothing else written there can reach the screen.
Does not: Build the marker, read the Deck's memory, or write anything.

How it works: `saved_low_memory()` checks that all four values are whole numbers (a yes/no is not one)
in range, that the AI needs something, and that "left" is "free" minus "needed"; it rebuilds the marker
from those four and nothing else. Anything else gives None and the turn is kept without a marker. A
file of its own, beside `auto_pick_saved.py`, so the chat files' cleaner does not import the question path.
"""

from __future__ import annotations

from typing import Any, Optional

MAX_MB = 1_048_576  # 1 TB: no Deck has more, so a bigger number is not a reading (the screen's bar says the same)
_KEYS = ("available_mb", "needed_mb", "left_mb", "limit_mb")


def _whole(value: Any) -> Optional[int]:
    """The value when it is a whole number (not a yes/no, not a float, not text), else None."""
    return value if isinstance(value, int) and not isinstance(value, bool) else None


def saved_low_memory(raw: Any) -> Optional[dict[str, int]]:
    """The warning's four numbers as a saved answer keeps them, or None.

    Kept only when every one is a whole number within 1 TB, free and kept-back memory are not negative,
    the AI needs more than 0 and the kept-back amount is above 0, and "left" is "free" minus "needed"
    (it is negative when the AI needs more than is free).
    """
    if not isinstance(raw, dict):
        return None
    numbers = {key: _whole(raw.get(key)) for key in _KEYS}
    if any(n is None for n in numbers.values()):
        return None
    free, need, left, kept = (numbers[k] for k in _KEYS)
    if not (0 <= free <= MAX_MB and 0 < need <= MAX_MB and 0 < kept <= MAX_MB):
        return None
    if left != free - need:
        return None
    return {"available_mb": free, "needed_mb": need, "left_mb": left, "limit_mb": kept}
