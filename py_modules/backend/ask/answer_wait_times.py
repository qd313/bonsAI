"""Title: How long the last answers took

Purpose: Keep a few of this machine's own waits for an answer in ``answer_waits.json`` beside the
    settings, and say from them how long the next one usually takes.
Used for: The waiting line's time (backend.ask.ollama_loading_line).
Solves: A wait of 25 seconds with nothing said about it reads as a hang. How long it will be depends on the
    machine, the AI, which game is running and whether the AI is already loaded, so only waits of the same
    sort are ever put together. A heavy game slows the AI far more than a light one.
Does not: Time anything itself, or decide what the screen shows.

The screen may say how long is left -- the maintainer decided it. The number is only ever this
machine's own recent waits, so the screen says "about", and says when a wait runs longer than usual.
With nothing to go by, no time is given.

How it works:
1. A wait is one line: what kind of answer, how long to the first thought or word, and what the AI said
   about loading and reading. It is filed under the AI's name, where it runs, the running game's name or
   no game, and loaded or not. A game never timed has no time. An older file says only "game" for every
   game, so those waits speak for none and drop out as newer sorts push them out.
2. Ten of each kind are kept for each of those. The usual time is the middle of the last five.
3. ``model_is_loaded`` asks Ollama what it holds. Ollama lists a model once it has finished loading and
   not before, so the answer also says when a load is over.

Clear all data removes the file with the rest of the settings folder.
"""

from __future__ import annotations

import json
import os
import statistics
import tempfile
import threading
import time
import urllib.request
from typing import Any, Optional

from backend.ollama.ollama_reply_limits import read_json_capped

WAITS_FILENAME = "answer_waits.json"
# "deep" is the file's own word for an answer that thought first or ran as Expert (a crash, a log).
KINDS = ("quick", "steps", "deep")
KEEP_PER_KIND = 10
MIDDLE_OF_LAST = 5
# Each game is its own sorts; past this the one used longest ago goes.
MAX_SORTS = 100
PS_TIMEOUT_SECONDS = 2.0

# An opener of its own: a plain read of what is loaded, apart from the calls that carry a question.
_opener = urllib.request.build_opener()
_lock = threading.Lock()


def _name(model: str) -> str:
    model = str(model or "").strip()
    return model if not model or ":" in model.rsplit("/", 1)[-1] else f"{model}:latest"


def bucket_key(model: str, base: str, game: str, loaded: bool) -> str:
    """The sort of a wait. ``game`` is the running game's name, "" for none."""
    where = f"game: {game}" if game else "no game"
    return "|".join((_name(model), str(base or ""), where, "loaded" if loaded else "not loaded"))


def answer_kind(ask_mode: str, think: Any) -> str:
    """Which of the three kinds an answer is, from what was asked of the AI."""
    if think not in (False, None, "", "off") or ask_mode == "expert":
        return "deep"
    return "steps" if ask_mode == "strategy" else "quick"


def _good(record: Any) -> bool:
    if not isinstance(record, dict) or record.get("kind") not in KINDS:
        return False
    return type(record.get("first_ms")) is int and record["first_ms"] >= 0


def _read(folder: str) -> dict:
    """The file as ``{"last": ..., "waits": {sort: [wait, ...]}}``; anything damaged is left out."""
    try:
        with open(os.path.join(folder, WAITS_FILENAME), encoding="utf-8") as handle:
            raw = json.loads(handle.read(1024 * 1024))
    except (OSError, ValueError):
        raw = None
    raw = raw if isinstance(raw, dict) else {}
    waits = raw.get("waits") if isinstance(raw.get("waits"), dict) else {}
    kept = {str(key): [r for r in rows if _good(r)] for key, rows in waits.items() if isinstance(rows, list)}
    last = raw.get("last")
    if not (isinstance(last, dict) and all(isinstance(last.get(k), str) and last[k] for k in ("model", "base"))):
        last = None
    return {"last": last, "waits": {key: rows for key, rows in kept.items() if rows}}


def add_wait(
    folder: str,
    *,
    model: str,
    base: str,
    game: str,
    loaded: bool,
    kind: str,
    first_ms: int,
    load_ms: Optional[int] = None,
    read_ms: Optional[int] = None,
) -> bool:
    """File one finished wait. True when saved; never raises."""
    record = {"at": int(time.time()), "kind": kind, "first_ms": int(first_ms), "load_ms": load_ms, "read_ms": read_ms}
    if not folder or not _good(record):
        return False
    temp = ""
    with _lock:
        try:
            document = _read(folder)
            key = bucket_key(model, base, game, loaded)
            # Taken out and put back, so the sorts stay in the order they were last used.
            rows = document["waits"].pop(key, []) + [record]
            newest = {k: [r for r in rows if r["kind"] == k][-KEEP_PER_KIND:] for k in KINDS}
            document["waits"][key] = [r for r in rows if r in newest[r["kind"]]]
            document["waits"] = dict(list(document["waits"].items())[-MAX_SORTS:])
            document["last"] = {"model": _name(model), "base": str(base)}
            os.makedirs(folder, exist_ok=True)
            handle, temp = tempfile.mkstemp(dir=folder, prefix=f".{WAITS_FILENAME}.", suffix=".tmp")
            with os.fdopen(handle, "w", encoding="utf-8") as out:
                # Sorts are written as made, not by name: their order says which to drop.
                json.dump(document, out)
            os.replace(temp, os.path.join(folder, WAITS_FILENAME))
            return True
        except Exception:  # noqa: BLE001 - a wait that is not saved only means a time is missing
            if temp and os.path.exists(temp):
                os.remove(temp)
            return False


def _middle(values: list[int]) -> Optional[int]:
    return int(statistics.median(values[-MIDDLE_OF_LAST:])) if values else None


def _rows(folder: str, model: str, base: str, game: str, loaded: bool) -> list[dict]:
    return _read(folder)["waits"].get(bucket_key(model, base, game, loaded), []) if folder else []


def usual_first_ms(folder: str, model: str, base: str, game: str, loaded: bool) -> Optional[int]:
    """How long the first thought or word usually takes from the Ask; None with nothing to go by."""
    return _middle([r["first_ms"] for r in _rows(folder, model, base, game, loaded)])


def usual_load_ms(folder: str, model: str, base: str, game: str) -> Optional[int]:
    """How long this AI usually takes to load, from the waits that had to load it."""
    return _middle([r["load_ms"] for r in _rows(folder, model, base, game, False) if type(r.get("load_ms")) is int])


def last_used(folder: str) -> Optional[tuple[str, str]]:
    """The AI of the newest wait and where it ran, as ``(model, base)``."""
    last = _read(folder)["last"] if folder else None
    return (last["model"], last["base"]) if last else None


def model_is_loaded(base: str, model: str, timeout: float = PS_TIMEOUT_SECONDS) -> Optional[bool]:
    """True or False from Ollama's own list of loaded models; None when it cannot be asked. Blocking."""
    try:
        with _opener.open(f"{base}/api/ps", timeout=timeout) as reply:
            rows = read_json_capped(reply, what="/api/ps reply").get("models") or []
        return any(_name(row.get("name") or row.get("model")) == _name(model) for row in rows)
    except Exception:  # noqa: BLE001 - not knowing is an ordinary answer here
        return None
