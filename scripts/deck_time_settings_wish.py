#!/usr/bin/env python3
"""Title: How long "was that a wish about a setting?" takes, and whether the next question starts later

Purpose: Times the check the plugin makes behind a finished answer, on the machine it runs on, with the AI loaded.
Then times how long a question takes to say its first word: asked with no check before it, after a check that
finished, and after a check that was cut off halfway (what happens when the next question is asked at once).
Used for: the Deck, run by the one driving it, with the panel idle and no question being asked:
    ssh deck@<ip> 'python3 - --rounds 5' < scripts/deck_time_settings_wish.py
and on a PC, where `--plugin .` points it at this copy of the repo.
Solves: The check's cost on the Deck was never measured: only the PC's numbers were known.
Does not: Press anything, read or write a chat or a setting, or change the plugin. It asks the AI made-up questions
of its own, over Ollama's own address, and leaves the AI loaded as a question would.
How it works: The prompt of the check comes from the installed plugin's own file, so what is timed is what runs.
The loaded AI is used with the room it is loaded with; with none loaded, the first question loads `--model`. Each
round asks a long first question (so the AI is left as after a real answer), then times the follow-up's first word
in one of the three ways, in turn. A cut check has its connection shut, as the plugin's Stop does it.
"""
from __future__ import annotations

import argparse
import http.client
import importlib.util
import json
import os
import socket
import statistics
import sys
import threading
import time
from urllib.parse import urlparse

_PROMPT_FILE = os.path.join("py_modules", "backend", "settings", "settings_wish.py")
_WISH = "i'm on the tv and can't read a thing, blow the words right up"
# A question and its follow-up, with a system prompt about as long as a real one with notes in it.
_SYSTEM = "You answer questions about a game. Notes:\n" + "\n".join(
    f"- Room {n}: the door at the {('north', 'south', 'east', 'west')[n % 4]} end opens after lever {n} is pulled." for n in range(1, 71)
)
_FIRST = "how do i get through room 12?"
_FOLLOW = "and what about room 13?"


def prompt_module(plugin_folder: str):
    path = os.path.join(os.path.expanduser(plugin_folder), _PROMPT_FILE)
    spec = importlib.util.spec_from_file_location("bonsai_settings_wish", path)
    if spec is None or not os.path.exists(path):
        raise SystemExit(f"no settings_wish.py under {plugin_folder}; give --plugin")
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


class Ollama:
    def __init__(self, address: str) -> None:
        url = urlparse(address if "//" in address else f"http://{address}")
        self.host, self.port = url.hostname, url.port or 11434
        self.sock = None

    def open(self) -> http.client.HTTPConnection:
        conn = http.client.HTTPConnection(self.host, self.port, timeout=300)
        conn.connect()
        self.sock = conn.sock
        return conn

    def send(self, method: str, path: str, body=None):
        conn = self.open()
        conn.request(method, path, body=None if body is None else json.dumps(body), headers={"Content-Type": "application/json"})
        return conn, conn.getresponse()

    def loaded(self, model: str) -> int:
        conn, reply = self.send("GET", "/api/ps")
        rows = json.load(reply).get("models") or []
        conn.close()
        return next((int(r.get("context_length") or 0) for r in rows if r.get("name") == model), 0)


def question(ai: Ollama, model: str, window: int, messages: list) -> float:
    """Seconds until the first word (or thought) of the reply."""
    started = time.perf_counter()
    conn, reply = ai.send("POST", "/api/chat", {
        "model": model, "messages": messages, "stream": True, "think": False, "keep_alive": "5m",
        "options": {"num_predict": 24, "temperature": 0.4, "num_ctx": window},
    })
    first = None
    for line in reply:
        piece = json.loads(line)
        if "error" in piece:
            raise SystemExit(f"Ollama: {piece['error']}")
        if first is None and (piece.get("message") or {}).get("content"):
            first = time.perf_counter() - started
    conn.close()
    return first if first is not None else time.perf_counter() - started


def check(ai: Ollama, model: str, window: int, wish, cut_after: float | None = None) -> tuple[float, str]:
    """The plugin's own check. Out: seconds and the reply. With `cut_after`, its connection is shut that long in."""
    body = {
        "model": model, "messages": wish.wish_messages(_WISH, "Hades"), "stream": False, "think": False, "keep_alive": "5m",
        "options": {"temperature": 0, "seed": 1, "num_predict": 14, "num_ctx": window},
    }
    started = time.perf_counter()
    conn = ai.open()
    cutter = None
    if cut_after is not None:
        sock = conn.sock
        cutter = threading.Timer(cut_after, lambda: _shut(sock))
        cutter.start()
    said = ""
    try:
        conn.request("POST", "/api/chat", body=json.dumps(body), headers={"Content-Type": "application/json"})
        said = json.load(conn.getresponse())["message"]["content"]
    except (OSError, ValueError, KeyError, http.client.HTTPException):
        if cut_after is None:
            raise
    finally:
        if cutter:
            cutter.cancel()
        conn.close()
    return time.perf_counter() - started, said


def _shut(sock) -> None:
    try:
        sock.shutdown(socket.SHUT_RDWR)
        if sys.platform == "win32":
            sock.close()
    except OSError:
        pass


def main(argv: list[str] | None = None) -> dict:
    parser = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    parser.add_argument("--ollama", default="http://127.0.0.1:11434")
    parser.add_argument("--model", default="gemma4:e2b-it-qat")
    parser.add_argument("--plugin", default="~/homebrew/plugins/bonsAI", help="the folder that holds py_modules")
    parser.add_argument("--rounds", type=int, default=5)
    args = parser.parse_args(argv)

    wish = prompt_module(args.plugin)
    ai = Ollama(args.ollama)
    window = ai.loaded(args.model) or 4096
    first = [{"role": "system", "content": _SYSTEM}, {"role": "user", "content": _FIRST}]
    follow = first + [{"role": "assistant", "content": "Pull lever 12, then go through the south door."}, {"role": "user", "content": _FOLLOW}]
    question(ai, args.model, window, first)  # loads the AI when it was not
    window = ai.loaded(args.model) or window

    checks: list[float] = []
    starts: dict[str, list[float]] = {"no check": [], "after a check": [], "after a check cut off": []}
    reply = ""
    for round_number in range(args.rounds):
        for way, seen in starts.items():
            question(ai, args.model, window, first)
            if way == "after a check":
                seconds, reply = check(ai, args.model, window, wish)
                checks.append(seconds)
            elif way == "after a check cut off":
                check(ai, args.model, window, wish, cut_after=statistics.median(checks) / 2)
            seen.append(question(ai, args.model, window, follow))
        print(f"round {round_number + 1} of {args.rounds} done", file=sys.stderr)

    out = {
        "model": args.model,
        "room": window,
        "check_seconds": round(statistics.median(checks), 2),
        "check_longest": round(max(checks), 2),
        "check_said": reply,
        "first_word_seconds": {way: round(statistics.median(seen), 2) for way, seen in starts.items()},
    }
    print(json.dumps(out, indent=1))
    return out


if __name__ == "__main__":
    main()
