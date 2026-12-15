"""Title: The memory sizes the low-memory guard has learned, kept in a small file

Purpose: The low-memory warning learns how much memory a model really took once Ollama has loaded it
(``ollama_memory_guard``). That lesson used to live only in memory, so after every plugin reload the first
question guessed again from the installed size and could say "AI needs about 1,840 MB" for a model that takes
5,100. This file keeps each lesson in one small file in the plugin's settings folder, next to the settings.
Each saved size is tied to the model's name AND its installed size in bytes: a model that was downloaded
again or changed has another installed size, so its old number is not used.
Used for: ``ollama_memory_guard`` only: it reads the file once per plugin start (``read_sizes``) and writes it
again whenever it learns a new size (``write_sizes``). "Clear all data" removes the file with the rest of the
settings folder (``wipe_settings_dir_contents`` in settings/plugin_data_reset.py empties that folder).
Solves: A warning that guesses too little for the first question after every reload (plan 111, lane MG).
Does not: Raise. A missing, broken, hostile, huge or wrong-version file reads as "nothing saved" and a write
that fails answers False; the guard then simply guesses from the installed size as before. It reads and writes
whole numbers and model names only: no process name, no command line, nothing under /sys or /proc, no root.

How it works: the file is JSON, ``{"version": 1, "sizes": {name: {"installed_bytes": n, "loaded_mb": n}}}``.
A read refuses a link, anything that is not a plain file, a file over ``MAX_FILE_BYTES`` and a wrong version;
it keeps at most ``MAX_ENTRIES`` entries, and only those with a short name, whole numbers (no true/false), a
loaded size from 1 to ``MAX_LOADED_MB`` MB and not more than ``MAX_TIMES_INSTALLED`` times the installed size.
A write goes to a new temporary file in the same folder, is flushed to disk, then renamed over the real file in
one step, so a plugin stopped half way leaves the old file or the new one, never half of one.
"""

from __future__ import annotations

import json
import logging
import os
import tempfile
from typing import Any

STORE_FILENAME = "ollama_loaded_sizes.json"
STORE_VERSION = 1
MAX_FILE_BYTES = 32 * 1024
MAX_ENTRIES = 64
MAX_NAME_CHARS = 200
# The Deck has 16 GB (16,384 MB); nothing a model takes can be more. A larger number in the file is damage, not a measurement.
MAX_LOADED_MB = 16384
# The biggest measured ratio is 3.9; ten times the installed size is generous and still catches a typo.
MAX_TIMES_INSTALLED = 10
_MIB = 1024 * 1024

Sizes = dict[str, tuple[int, int]]  # model name -> (installed size in bytes, loaded size in MB)


def _whole(value: Any) -> int:
    """A real whole number above zero, else 0 (true and false are not numbers here)."""
    return value if isinstance(value, int) and not isinstance(value, bool) and value > 0 else 0


def _clean_entry(name: Any, installed_bytes: Any, loaded_mb: Any) -> bool:
    installed, loaded = _whole(installed_bytes), _whole(loaded_mb)
    if not isinstance(name, str) or not 0 < len(name) <= MAX_NAME_CHARS or not installed or not loaded:
        return False
    return loaded <= MAX_LOADED_MB and loaded * _MIB <= installed * MAX_TIMES_INSTALLED


def _path(folder: str) -> str:
    return os.path.join(folder, STORE_FILENAME)


def read_sizes(folder: str) -> Sizes:
    """The saved sizes, or ``{}`` for anything missing, damaged, hostile or too big. Never raises."""
    if not folder:
        return {}
    path = _path(folder)
    try:
        if os.path.islink(path) or not os.path.isfile(path):
            return {}
        with open(path, "rb") as handle:
            raw = handle.read(MAX_FILE_BYTES + 1)
        if len(raw) > MAX_FILE_BYTES:
            return {}
        data = json.loads(raw.decode("utf-8"))
        rows = data.get("sizes") if isinstance(data, dict) and data.get("version") == STORE_VERSION else None
        if not isinstance(rows, dict):
            return {}
        found: Sizes = {}
        for name, row in rows.items():
            if len(found) >= MAX_ENTRIES:
                break
            if isinstance(row, dict) and _clean_entry(name, row.get("installed_bytes"), row.get("loaded_mb")):
                found[name] = (row["installed_bytes"], row["loaded_mb"])
        return found
    except Exception:  # noqa: BLE001 - a hostile file (too deep, odd bytes, unreadable) must never stop a question
        logging.getLogger("bonsai.loaded_size_store").info("%s could not be read; ignoring it", STORE_FILENAME)
        return {}


def write_sizes(folder: str, sizes: Sizes) -> bool:
    """Save ``sizes`` (the newest ``MAX_ENTRIES`` valid ones) safely. True when saved; never raises."""
    if not folder:
        return False
    keep = [(n, i, m) for n, (i, m) in sizes.items() if _clean_entry(n, i, m)][-MAX_ENTRIES:]
    document = {"version": STORE_VERSION, "sizes": {n: {"installed_bytes": i, "loaded_mb": m} for n, i, m in keep}}
    temp = ""
    try:
        os.makedirs(folder, exist_ok=True)
        handle, temp = tempfile.mkstemp(dir=folder, prefix=f".{STORE_FILENAME}.", suffix=".tmp")
        with os.fdopen(handle, "w", encoding="utf-8") as out:
            json.dump(document, out, sort_keys=True)
            out.flush()
            os.fsync(out.fileno())
        os.replace(temp, _path(folder))
        return True
    except Exception:  # noqa: BLE001 - a failed save only means the next reload guesses again
        if temp:
            try:
                os.remove(temp)
            except OSError:
                pass
        return False
