"""Title: The working memory of the Deck's own AI, counted from its programs

Purpose: Ollama's own report of what it holds reads low on the Deck (0.72 of what the Deck's free memory
really lost when a model loaded, measured 2026-12-11, check P110C-S0-AI-2). The memory the Deck gives up is
the working memory (VmRSS) of the Ollama server and every program started under it: the model runner, a
child of the server, holds about 2.35 GB of it. Summed together that came within 5 percent of what free
memory lost (0.96, 1.05 and 0.96 across three loads). This adds those up.
Used for: ``memory_split.add_memory_split`` (the Ollama tab's memory bar), through ``main.Plugin.get_ollama_memory_in_use``.
Solves: The bar's AI part and its "Everything else" part add up with the Deck's own memory counters.
How it works: Lists ``/proc`` once. For each folder owned by the user the plugin runs as (a ``stat`` of the
folder, no file opened), reads that one process's ``stat`` file (its short program name and its parent)
and nothing else of it. A server is a process named ``ollama`` whose parent is not named ``ollama``;
its tree is every process that has it, directly or further up, as an ancestor. Only the processes of those
trees get their ``status`` file opened, for the ``VmRSS`` line. At most ``MAX_PROCESSES`` processes are
looked at; more than that, or no server, or a machine with no ``/proc``, gives ``None`` and the caller
keeps Ollama's own number.
Does not: Open the ``cmdline``, ``environ``, ``smaps``, ``fd`` or ``status`` file of any process that is not
Ollama's, keep or return a process number, a name or a path, write a log line, start a program, or look at
another user's processes. The one file of an unrelated program that is read is its ``stat``: that is the
only place its short name and its parent are written.
"""

from __future__ import annotations

import os
from typing import Optional

_PROC_ROOT = "/proc"
# More same-user processes than this is not a Deck; the walk gives up instead of reading on.
MAX_PROCESSES = 4000
_STAT_READ = 4096
_STATUS_READ = 8192
_SERVER_NAME = "ollama"


def _name_and_parent(text: str) -> Optional[tuple[str, int]]:
    """The short program name and the parent's number from one ``stat`` line.

    The name sits in brackets and may itself hold spaces or brackets, so it runs from the first ``(`` to the
    *last* ``)``; the fields after it are state, then the parent.
    """
    open_at, close_at = text.find("("), text.rfind(")")
    if open_at < 0 or close_at < open_at:
        return None
    try:
        return text[open_at + 1 : close_at], int(text[close_at + 1 :].split()[1])
    except (IndexError, ValueError):
        return None


def _rss_bytes(status_text: str) -> int:
    """``VmRSS`` of one ``status`` file in bytes; 0 when the line is missing (a process that has no memory left)."""
    for line in status_text.splitlines():
        if line.startswith("VmRSS:"):
            try:
                return int(line.split()[1]) * 1024
            except (IndexError, ValueError):
                return 0
    return 0


def read_ollama_tree_bytes(proc_root: str = _PROC_ROOT, uid: Optional[int] = None) -> Optional[int]:
    """Working memory, in bytes, of the Ollama server and everything under it; ``None`` when it cannot be counted.

    ``None`` means no server of this user was found, there is no ``/proc`` here, or there are too many processes
    to walk. Blocking; run it off the event loop.
    """
    if uid is None:
        try:
            uid = os.getuid()
        except AttributeError:
            return None
    try:
        entries = os.listdir(proc_root)
    except OSError:
        return None
    names: dict[int, str] = {}
    parent_of: dict[int, int] = {}
    for entry in entries:
        if not entry.isdigit():
            continue
        folder = os.path.join(proc_root, entry)
        try:
            if os.stat(folder).st_uid != uid:
                continue
            with open(os.path.join(folder, "stat"), encoding="utf-8", errors="replace") as handle:
                parsed = _name_and_parent(handle.read(_STAT_READ))
        except OSError:
            continue
        if parsed is None:
            continue
        if len(names) >= MAX_PROCESSES:
            return None
        names[int(entry)] = parsed[0]
        parent_of[int(entry)] = parsed[1]
    servers = [pid for pid, name in names.items() if name == _SERVER_NAME and names.get(parent_of[pid]) != _SERVER_NAME]
    if not servers:
        return None
    children: dict[int, list[int]] = {}
    for pid, parent in parent_of.items():
        children.setdefault(parent, []).append(pid)
    tree: set[int] = set()
    waiting = list(servers)
    while waiting:
        pid = waiting.pop()
        if pid in tree:
            continue
        tree.add(pid)
        waiting.extend(children.get(pid, ()))
    total = 0
    for pid in tree:
        try:
            with open(os.path.join(proc_root, str(pid), "status"), encoding="utf-8", errors="replace") as handle:
                total += _rss_bytes(handle.read(_STATUS_READ))
        except OSError:
            continue
    return total if total > 0 else None
