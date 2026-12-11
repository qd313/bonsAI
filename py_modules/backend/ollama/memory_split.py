"""Title: What the Ollama tab's memory bar is handed: the Deck's total, its free memory and the AI's share

Purpose: The bar used to measure the AI against a fixed 16 GB. It now needs the Deck's real total, the memory
the Deck can hand out at once, and how much of the rest the AI holds, so it can draw "the AI", "everything
else" and "free" that add up to the total. The game is never counted on its own (plan 110c, call c7 answered
(a) on 2026-12-11: no honest way to read a game's memory was found on the Deck), so it stays inside
"everything else" and the reply says so with ``game_bytes`` None and ``game_state`` "off".
Used for: ``main.Plugin.get_ollama_memory_in_use`` merges ``add_memory_split`` into the reading
``ollama_game_unload.memory_in_use`` gives (``reachable``, ``loaded_bytes``, ``waiting``).
Solves: A bar whose parts add up to the Deck's own total, with free memory the same number the low-memory
warning reads (``MemAvailable``).
How it works: ``/proc/meminfo`` gives ``total_bytes`` (MemTotal) and ``free_bytes`` (MemAvailable); each is
None when unreadable. ``loaded_bytes`` is Ollama's own number unless the AI is loaded and its processes can be
found here, then the working memory of the Ollama server and everything under it
(``ollama_tree_memory``), which is what the Deck's free memory really lost. ``other_bytes`` is total minus free
minus the AI, never below 0, None when the total or free is unknown. The Ollama processes are looked at only
while something is loaded.
Does not: Read any process other than Ollama's own beyond the one-line ``stat`` that names it, look at a game,
log a line, raise, or carry a name or a process number in the reply. Numbers and fixed words only.
"""

from __future__ import annotations

import asyncio
from typing import Any, Optional

from backend.ollama import ollama_tree_memory

_MEMINFO = "/proc/meminfo"
_PROC_ROOT = "/proc"

# The game's share is always folded into "everything else"; the screen reads the word, not a number.
GAME_STATE = "off"


def _read_meminfo(path: str) -> tuple[Optional[int], Optional[int]]:
    """``MemTotal`` and ``MemAvailable`` of the Deck in bytes; each None when the file or its line is missing."""
    total: Optional[int] = None
    free: Optional[int] = None
    try:
        with open(path, encoding="ascii", errors="replace") as handle:
            for line in handle:
                if line.startswith("MemTotal:"):
                    total = int(line.split()[1]) * 1024
                elif line.startswith("MemAvailable:"):
                    free = int(line.split()[1]) * 1024
    except (OSError, ValueError, IndexError):
        return None, None
    return total, free


def _plain_bytes(value: Any) -> int:
    """A size in bytes from the reading: a whole number above zero, else 0."""
    return value if isinstance(value, int) and not isinstance(value, bool) and value > 0 else 0


def _measure(ollama_bytes: int) -> tuple[Optional[int], Optional[int], int]:
    total, free = _read_meminfo(_MEMINFO)
    ai = ollama_bytes
    if ollama_bytes > 0:
        tree = ollama_tree_memory.read_ollama_tree_bytes(_PROC_ROOT)
        if tree is not None:
            ai = tree
    return total, free, ai


async def add_memory_split(reading: dict) -> dict:
    """``reading`` (Ollama's own report) with the bar's parts added; never raises, takes no address."""
    merged = dict(reading)
    try:
        total, free, ai = await asyncio.to_thread(_measure, _plain_bytes(reading.get("loaded_bytes")))
    except Exception:
        total, free, ai = None, None, _plain_bytes(reading.get("loaded_bytes"))
    merged["loaded_bytes"] = ai
    merged["total_bytes"] = total
    merged["free_bytes"] = free
    merged["other_bytes"] = None if total is None or free is None else max(0, total - free - ai)
    merged["game_bytes"] = None
    merged["game_state"] = GAME_STATE
    return merged
