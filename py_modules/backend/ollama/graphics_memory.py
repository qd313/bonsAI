"""Title: How full the Deck's graphics memory is

Purpose: Read two numbers, the graphics memory the Deck has in all and how much of it is in use, so the
low-memory check can refuse a load that would not fit there. On 2026-12-10 an AI model loading beside a game
used up the graphics memory and took Steam and the game down; only ordinary memory was read then.
Used for: ``ollama_memory_guard`` only, at every question to the Deck's own AI.
Solves: The graphics memory's own counters are the one honest way to see that room; free ordinary memory does
not show it.
Does not: Look at any program (no process, no name, no per-program file), write anything, need root, follow a
link out of ``/sys``, or raise. Anything it cannot read for certain is "unreadable", with one fixed word of
reason, and the caller then leaves graphics memory out of its decision.

How it works: the graphics driver keeps ``mem_info_gtt_total`` and ``mem_info_gtt_used`` (bytes, as text) in the
card's own folder, ``/sys/class/drm/card<number>/device``. ``read_graphics_memory()`` looks at each such folder,
takes the real path of both files (``/sys`` is made of links) and leaves out any that ends up outside ``/sys`` or
is not a plain file. Exactly one card must hold both; with two there is no telling which one the AI loads on. Each
file gives a whole number or nothing. More in use than there is in all reads as full: nothing is free.
"""

from __future__ import annotations

import os
import re
from dataclasses import dataclass
from typing import Optional

DRM_FOLDER = "/sys/class/drm"
SYS_ROOT = "/sys"
_TOTAL_FILE = "mem_info_gtt_total"
_USED_FILE = "mem_info_gtt_used"
_CARD = re.compile(r"card[0-9]+")  # the card itself, not its screens ("card0-eDP-1")
_MAX_DIGITS = 19  # a counter of bytes; anything longer is not one
_MIB = 1024 * 1024


@dataclass(frozen=True)
class GraphicsReading:
    """Graphics memory in MB. Both numbers are there, or neither is and ``problem`` says why in one fixed phrase.

    One reading has both and a ``problem``: more in use than there is in all, which counts as full."""

    total_mb: Optional[int] = None
    used_mb: Optional[int] = None
    problem: str = "not read"

    @property
    def free_mb(self) -> Optional[int]:
        return None if self.total_mb is None or self.used_mb is None else self.total_mb - self.used_mb


def _file_inside(card: str, name: str, root: str) -> Optional[str]:
    """The real path of one counter, or None when it is missing, not a plain file, or outside ``root``."""
    real = os.path.realpath(os.path.join(card, "device", name))
    return real if real.startswith(root + os.sep) and os.path.isfile(real) else None


def _whole_mb(path: str) -> Optional[int]:
    with open(path, "rb") as handle:
        raw = handle.read(_MAX_DIGITS + 2).strip()
    return int(raw) // _MIB if raw.isdigit() and len(raw) <= _MAX_DIGITS else None


def read_graphics_memory(drm_folder: str = DRM_FOLDER, sys_root: str = SYS_ROOT) -> GraphicsReading:
    """The one card's graphics memory, total and in use. Never raises; see ``problem`` when there is no reading."""
    try:
        root = os.path.realpath(sys_root)
        cards: list[tuple[str, str]] = []
        for name in os.listdir(drm_folder):
            if not _CARD.fullmatch(name):
                continue
            folder = os.path.join(drm_folder, name)
            total_file, used_file = _file_inside(folder, _TOTAL_FILE, root), _file_inside(folder, _USED_FILE, root)
            if total_file and used_file:
                cards.append((total_file, used_file))
        if len(cards) != 1:
            return GraphicsReading(problem="two cards" if cards else "missing")
        total, used = _whole_mb(cards[0][0]), _whole_mb(cards[0][1])
    except Exception:  # noqa: BLE001 - the caller has no guard of its own, and a question must never stop on this
        return GraphicsReading(problem="missing")
    if not total or used is None:
        return GraphicsReading(problem="not a number")
    if used > total:  # fullest of all, so it must not read as "unreadable" and drop out of the decision
        return GraphicsReading(total, total, "more in use than in all")
    return GraphicsReading(total, used, "")
