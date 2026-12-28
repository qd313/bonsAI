#!/usr/bin/env python3
"""Title: Stand-in AI (a scripted Ollama that sends exactly the words we choose)

Purpose: Answers the requests the plugin makes to Ollama, but with words we picked, stopping or stalling where
    we say. It can also accept a model download and then say nothing, hold one open at a percent, or drop it.
Used for: the plan 114 checks that a real model cannot be made to produce on purpose (a looping answer, choices
    or a checklist alone, broken status marks, a stop inside a bold word, a slow or held download). Evidence made
    with it says "stand-in AI".
Solves: a real model writes what it likes, so those cases were tried many times and never happened.
Does not: run any model, listen on anything but 127.0.0.1, start or stop the real Ollama, change any plugin
    setting, or stay on: it ends by itself after --minutes. Standard library only, one file, safe to pipe.

Run on the Deck from the PC (stays up until --minutes or --stop; --detach lets the ssh command return at once):

    ssh deck@<ip> 'python3 - --script loop --detach'  < scripts/deck/stand_in_ai.py
    ssh deck@<ip> 'python3 - --stop'                  < scripts/deck/stand_in_ai.py
    ssh deck@<ip> 'cat /tmp/stand_in_ai.log'

`--list` names the ready scripts and `--show NAME` prints one as JSON, the shape a `--script FILE` takes:

    {"chat": {"words": "...", "size": 6, "pause": 0.05, "wait": 0, "then": "done", "reason": "stop"},
     "pull": {"mode": "ok", "seconds": null, "percent": 40}}

A chat reply may also hold "thinking": text sent before the words as a thinking AI sends it, in the same pieces,
"think_pause" seconds apart. Turn Thinking on in the plugin first, or it asks for none and shows none.

`words` is cut into `size`-letter pieces, `pause` seconds apart; a list is sent piece by piece as written (a
piece may be [text, pause]). `wait` is the silence before the first piece. `then` is what happens after the
last word: done, stall (keep the line open and say nothing, for `seconds` or until the other side leaves) or
drop (cut the connection). A list of chat replies is used in turn and starts over. A download's `mode` is ok,
silent (accept, say nothing for `seconds`, then finish), hold (wait at `percent`) or drop; a list of
downloads is used in turn and its last one repeats.
"""
from __future__ import annotations

import argparse
import copy
import json
import os
import select
import socket
import sys
import tempfile
import threading
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

# Not 11434, so the real Ollama keeps running beside it.
DEFAULT_PORT = 11500
DEFAULT_MINUTES = 30.0
DEFAULT_MODELS = ("gemma4:e2b-it-qat", "qwen2.5:1.5b", "nomic-embed-text:latest")
VERSION = "0.0.0-stand-in"
DIGEST = "sha256:" + "5a" * 32

PROSE = "Hit the weak point on the head twice, then back off and heal."
_F = "`" * 3
_MORE = (" Watch for the slam and roll behind it. Keep your stamina above half, and drink before the second"
         " phase starts. If the fight drags on, step back to the ledge and wait for the opening.")

# The start of the looping answer seen on the Deck (tests/fixtures/answer_loop_real_looping.json).
LOOP_START = (
    "To build a Scout in Deep Rock Galactic Survivor, follow this comprehensive upgrade order:\n"
    "\n"
    "1. **Gold (G)**: Start with the Gold upgrade. This is the most valuable resource in the game, and it pays "
    "for weapons, armor, and upgrades. It's crucial for early game progression and survivability.\n"
    "\n"
    "2. **Exploder (E)**: After Gold, the Exploder upgrade is essential. It provides a powerful burst of damage "
    "that can take out enemies quickly, especially useful for clearing waves.\n"
    "\n"
    "3. **Nitra (N)**: Nitra is the resource that pays for weapons rather than for your dwarf. It's important to "
    "keep mining it for the best weapons, as it ensures you have a balanced build without overreliance on any "
    "single resource.\n"
    "\n"
    "4. **Red Sugar (R)**: Red Sugar, the only healing during a stage, is the only healing during a stage, apart "
    "from the gold heal at the shop between stages. It cannot be banked, so leave a node standing near where you "
    "fight and come back once a wave has hurt you.\n"
    "\n"
    "5. **Mactera (M)**: Mactera is the resource that pays for armor. It's important to keep mining it to ensure "
    "you have a balanced and effective armor build.\n"
    "\n"
    "6. **Praetorian (P)**: Praetorian is the resource that pays for the Praetorian class. This class provides a "
    "unique set of abilities that can be crucial for survival and offense.\n"
    "\n"
    "7. **Acid Spitter (A)**: The Acid Spitter resource is the only resource that pays for the Acid Spitter "
    "class. This class provides a unique set of abilities that can be crucial for survival and offense.\n"
    "\n"
    "8. **Kiting (K)**: Kiting is a strategy where you move in and out of enemy fire to avoid taking damage. "
    "This is essential for dealing with the Dreadnought and other enemies that can dig through terrain.\n"
    "\n"
    "9. **Overclock (O)**: Overclock is a strategy where you use your weapons to damage the enemy, then switch "
    "to your armor to take the damage. This is useful for dealing with the Dreadnought and other enemies that "
    "can dig through terrain.\n"
    "\n"
)
LOOP_LINE = (
    "**Nitra (N)**: Nitra is the resource that pays for weapons rather than for your dwarf. It's important to "
    "keep mining it for the best weapons, as it ensures you have a balanced build without overreliance on any "
    "single resource."
)
LOOP_ANSWER = LOOP_START + "".join(f"{n}. {LOOP_LINE}\n\n" for n in range(10, 201))


def _chat(words, then="done", reason="stop", size=6, pause=0.05):
    return {"words": words, "then": then, "reason": reason, "size": size, "pause": pause, "wait": 0}


def _download(mode, seconds=None, percent=40):
    return {"mode": mode, "seconds": seconds, "percent": percent}


_STATUS = "<bonsai-status>Checking the mantis lords"
_COVERED = "The boss is your father"
_MENU = _F + "bonsai-strategy-branches\n"
_CHECKLIST = (_F + 'bonsai-strategy-checklist\n{"title":"Reach the City of Tears","items":['
              '{"id":"1","label":"Take the lift down"},{"id":"2","label":"Cross the Fungal Wastes"}]}\n' + _F)

# Thinking for the line under the question (plan 118): with no heading, about 22 seconds at this pace; a hidden block
# whose words must never be read; a marked word; a boss a note may know.
_THINK_START = ("The user asks where to go next.\n"
                "Money stays with your ghost where you fell, so go and get it first.\n")
_THINK_LINES = (_THINK_START + _F + "bonsai-spoiler\n" + _COVERED + ".\n" + _F + "\n"
                "Hornet waits at the end of Greenpath.\n"
                "[[spoiler]]The queen[[/spoiler]] comes much later in the game.\n"
                "The bench is the safe place to change your setup. Rest there before the long walk.\n"
                "Keep the tone dry.\n"
                "I will name the way and stop there.\n")
_THINK_HEADINGS = (_THINK_START + "1.  **Analyze the Request:**\n    *   Where to go next.\n"
                   "2.  **Consult Knowledge Base:**\n    *   The bench is near.\n"
                   "3.  **Determine Expert Depth:**\n    *   Keep it short.\n")


def _thinks(thinking, pause):
    return {**_chat(PROSE), "thinking": thinking, "think_pause": pause, "size": 8}


READY = {
    "plain": _chat(PROSE + _MORE),
    "think-lines": _thinks(_THINK_LINES, 0.4),
    "think-headings": _thinks(_THINK_HEADINGS, 0.4),
    "loop": _chat(LOOP_ANSWER, reason="length", size=8, pause=0.02),
    # Ask these four in Strategy mode: that is where the plugin reads choices and checklists.
    "unread-choices": _chat(_MENU + '{"question":"Where are you stuck?","options":'
                            '[{"id":"a","label":"The Vasha ending"}]}\n' + _F),
    "unread-choices-cut": _chat(_MENU + '{"question":"Where are you stuck?","opt'),
    "checklist-only": _chat(_CHECKLIST),
    "mark-never-closed": _chat(_STATUS + "\n" + PROSE),
    "mark-then-words": _chat(_STATUS + "\n" + PROSE + _MORE, pause=0.2),
    "mark-broken-opener": _chat("<bons you're asking about the mantis lords>\n" + PROSE),
    "mark-broken-opener-open": _chat("<bons you're asking about the mantis lords\n" + PROSE),
    "mark-closer-only": _chat("<bons you're asking</bonsai-status>\n" + PROSE),
    "mark-wrong-closer": _chat(_STATUS + "</status>\n" + PROSE),
    "mark-after-words": _chat(PROSE + "\n<bonsai-status>Done"),
    "mark-long-line": _chat("<bonsai-status>" + ((PROSE + " ") * 8).strip()),
    "mark-cut-by-length": [_chat("<bonsai-status>Checking the mantis", reason="length"), _chat("\n" + PROSE)],
    "mark-on-cover-line": _chat("<bonsai-status>Checking the ending" + _F + "bonsai-spoiler\n" + _COVERED),
    "mark-one-line-cover": _chat("<bonsai-status>Checking the ending " + _F + "bonsai-spoiler the boss is your"
                                 " father" + _F + "\n" + PROSE),
    "mark-arrow-on-cover": _chat("<bonsai-stat Checking " + _F + "bonsai-spoiler the boss -> your father\nand he"
                                 " is blind\n" + _F + "\n" + PROSE),
    "mark-two-then-cover": _chat("<bonsai-status>Checking <bons asking " + _F + "bonsai-spoiler\n" + _COVERED
                                 + "\n" + _F + "\n" + PROSE),
    "mark-open-then-closed": _chat(_STATUS + "\n" + PROSE + "\n<bonsai-status>Checking the way out</bonsai-status>\n"
                                   "Rest at the bench."),
    "mark-open-then-cut-cover": [
        _chat(PROSE + "\n" + _STATUS + "\n" + _F + "bonsai-spoiler\nThe boss is your", reason="length"),
        _chat("<bonsai-status>Checking the ending</bonsai-status>\n" + _COVERED + " and he is blind.\n" + _F
              + "\nRest at the bench.")],
    "mark-on-choice-line": _chat("<bonsai-status>Checking the ending" + _MENU + '{"question":"Wh'),
    "stop-in-bold": _chat(PROSE + "\n\n- Watch for the slam.\n- Then use the **Mothwing Cl", then="stall"),
    "stop-lone-bold": _chat(PROSE + " **", then="stall"),
    "silent": _chat("", then="stall"),
    "drop": _chat(PROSE + _MORE[:60], then="drop"),
    "pull-silent": {"pull": _download("silent", seconds=30)},
    "pull-hold": {"pull": [_download("hold"), _download("ok")]},
    "pull-drop": {"pull": _download("drop")},
}


def load_script(name):
    """A ready script by name, or a JSON file. In: the name or path. Out: {"chat": [...], "pull": [...]}."""
    if name in READY:
        entry = copy.deepcopy(READY[name])
        script = entry if isinstance(entry, dict) and "pull" in entry else {"chat": entry}
    elif os.path.isfile(name):
        with open(name, encoding="utf-8") as handle:
            script = json.load(handle)
    else:
        raise SystemExit(f"No ready script or file named {name!r}. Ready: {', '.join(READY)}")
    for key, spare in (("chat", _chat(PROSE)), ("pull", _download("ok"))):
        entry = script.get(key) or spare
        script[key] = entry if isinstance(entry, list) else [entry]
    bad = [r for r in script["chat"] if r.get("then", "done") not in ("done", "stall", "drop") or "words" not in r]
    bad += [p for p in script["pull"] if p.get("mode") not in ("ok", "silent", "hold", "drop")]
    if bad:
        raise SystemExit(f"This part of the script cannot be read: {json.dumps(bad[0])[:200]}")
    return script


def pieces_of(reply, part="words", pause_key="pause"):
    """The reply's words (or its thinking) as (text, seconds of pause after it)."""
    words, pause = reply.get(part) or "", reply.get(pause_key, 0.05)
    if isinstance(words, str):
        size = max(1, int(reply.get("size", 6)))
        return [(words[at:at + size], pause) for at in range(0, len(words), size)]
    return [(w, pause) if isinstance(w, str) else (w[0], w[1]) for w in words]


class StandIn(ThreadingHTTPServer):
    """The listening server and what it has been told to do."""

    daemon_threads = True
    # On Windows "reuse" lets two programs hold one port; on the Deck it only skips the wait after a restart.
    allow_reuse_address = os.name != "nt"

    def __init__(self, port, script, models=DEFAULT_MODELS, log_path=""):
        super().__init__(("127.0.0.1", port), _Handler)
        self.script, self.models, self.log_path = script, list(models), log_path
        self.ending = threading.Event()
        self.lines = []
        self._lock = threading.Lock()
        self._used = {"chat": 0, "pull": 0}

    def note(self, line):
        line = f"{time.strftime('%H:%M:%S')}.{int(time.time() * 1000) % 1000:03d} {line}"
        with self._lock:
            self.lines.append(line)
            if self.log_path:
                with open(self.log_path, "a", encoding="utf-8") as handle:
                    handle.write(line + "\n")

    def next_entry(self, kind):
        with self._lock:
            entries, used = self.script[kind], self._used[kind]
            self._used[kind] += 1
        return entries[used % len(entries)] if kind == "chat" else entries[min(used, len(entries) - 1)]

    def end(self):
        """Stop listening and let every stalled reply go. Safe to call from any thread."""
        if not self.ending.is_set():
            self.ending.set()
            threading.Thread(target=self.shutdown, daemon=True).start()

    def handle_error(self, request, client_address):
        self.note(f"trouble while answering: {sys.exc_info()[1]!r}")


class _Gone(Exception):
    """The other side closed the connection, or the stand-in is ending."""


class _Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"
    disable_nagle_algorithm = True

    def log_message(self, *_args):
        pass

    def _wait(self, seconds):
        """Stay silent for ``seconds`` (None: with no limit), watching that the other side is still there."""
        end = None if seconds is None else time.monotonic() + seconds
        while not self.server.ending.is_set():
            left = 0.1 if end is None else end - time.monotonic()
            if left <= 0:
                return
            if select.select([self.connection], [], [], min(left, 0.1))[0]:
                try:
                    if not self.connection.recv(1, socket.MSG_PEEK):
                        break
                except OSError:
                    break
                time.sleep(min(left, 0.1))
        raise _Gone

    def _json(self, data, status=200):
        body = json.dumps(data).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Connection", "close")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(body)

    def _open_stream(self):
        self.send_response(200)
        self.send_header("Content-Type", "application/x-ndjson")
        self.send_header("Transfer-Encoding", "chunked")
        self.send_header("Connection", "close")
        self.end_headers()

    def _line(self, data):
        body = (json.dumps(data) + "\n").encode("utf-8")
        self.wfile.write(b"%x\r\n%s\r\n" % (len(body), body))

    def _close_stream(self):
        self.wfile.write(b"0\r\n\r\n")

    def _drop(self):
        """Cut the line with the reply unfinished, as a killed Ollama does."""
        self.server.note("dropped the connection on purpose")
        try:
            self.connection.shutdown(socket.SHUT_RDWR)
        except OSError:
            pass

    def _body(self):
        raw = self.rfile.read(int(self.headers.get("Content-Length") or 0))
        try:
            data = json.loads(raw or b"{}")
        except ValueError:
            return {}
        return data if isinstance(data, dict) else {}

    def _model_rows(self, loaded=False):
        # No sizes on purpose: the plugin remembers the sizes of loaded models, and made-up ones must not be kept.
        extra = {"size": 0, "size_vram": 0, "expires_at": "2099-01-01T00:00:00Z"} if loaded else {}
        return [{"name": n, "model": n, "digest": DIGEST[7:], "modified_at": "2026-01-01T00:00:00Z",
                 "details": {"family": "stand-in"}, **extra} for n in self.server.models]

    def do_HEAD(self):
        self.server.note(f"asked HEAD {self.path}")
        self._json({})

    def do_GET(self):
        self.server.note(f"asked GET {self.path}")
        if self.path == "/api/version":
            self._json({"version": VERSION})
        elif self.path == "/api/tags":
            self._json({"models": self._model_rows()})
        elif self.path == "/api/ps":
            # Every model reads as already in memory, so the plugin's low-memory warning stays out of the way.
            self._json({"models": self._model_rows(loaded=True)})
        else:
            self._json({})

    def do_DELETE(self):
        body = self._body()
        gone = body.get("model") or body.get("name")
        self.server.note(f"asked DELETE {self.path} model={gone}")
        self.server.models = [m for m in self.server.models if m != gone]
        self._json({})

    def do_POST(self):
        body = self._body()
        name = str(body.get("model") or body.get("name") or "")
        self.server.note(f"asked POST {self.path} model={name}")
        try:
            if self.path == "/api/chat":
                self._chat(name, body)
            elif self.path == "/api/pull":
                self._pull(name, body)
            elif self.path == "/api/show":
                self._json({"details": {"family": "stand-in"}, "model_info": {}, "capabilities": ["completion"]})
            elif self.path == "/api/embed":
                given = body.get("input")
                count = len(given) if isinstance(given, list) else 1
                self._json({"model": name, "embeddings": [[1.0] + [0.0] * 767 for _ in range(count)]})
            elif self.path == "/api/generate":
                self._json({"model": name, "response": "", "done": True})
            elif self.path == "/stand-in/quit":
                self._json({"ok": True})
                self.server.end()
            else:
                self._json({})
        except _Gone:
            why = "the stand-in is ending" if self.server.ending.is_set() else "the other side closed the connection"
            self.server.note(f"POST {self.path} cut short: {why}")
        except OSError:
            self.server.note(f"POST {self.path} cut short: the other side closed the connection")

    def _chat(self, name, body):
        messages = body.get("messages") or [{}]
        asked = str(messages[-1].get("content") or "")[:80]
        if body.get("stream") is False:  # a side check, not the answer: an empty yes, and no reply is used up
            self.server.note(f"chat without streaming, sent nothing back: {asked!r}")
            self._json({"model": name, "message": {"role": "assistant", "content": ""}, "done": True})
            return
        reply = self.server.next_entry("chat")
        self.server.note(f"chat question {asked!r}")
        self._wait(reply.get("wait") or 0)
        sent, opened = 0, False
        pieces = [("thinking", *piece) for piece in pieces_of(reply, "thinking", "think_pause")]
        pieces += [("content", *piece) for piece in pieces_of(reply)]
        for field, text, pause in pieces:
            if not opened:  # the headers go with the first word, as Ollama sends them
                self._open_stream()
                opened = True
            message = {"role": "assistant", "content": "", field: text}
            self._line({"model": name, "message": message, "done": False})
            sent += len(text)
            self._wait(pause)
        then = reply.get("then", "done")
        if then == "stall":
            self.server.note(f"sent {sent} letters, now saying nothing")
            self._wait(reply.get("seconds"))
        if then == "drop":
            self._drop()
            return
        if not opened:
            self._open_stream()
        self._line({"model": name, "message": {"role": "assistant", "content": ""}, "done": True,
                    "done_reason": reply.get("reason", "stop")})
        self._close_stream()
        self.server.note(f"sent {sent} letters and the end mark ({reply.get('reason', 'stop')})")

    def _pull(self, name, body):
        if body.get("stream") is False:
            self._json({"status": "success"})
            return
        plan = self.server.next_entry("pull")
        mode, seconds, percent = plan["mode"], plan.get("seconds"), int(plan.get("percent", 40))
        self.server.note(f"download of {name}: {mode}")
        self._open_stream()

        def progress(upto, after=0):
            total = 1_000_000_000
            for done in range(after + 10, upto + 10, 10):
                self._line({"status": "pulling " + DIGEST[7:19], "digest": DIGEST, "total": total,
                            "completed": total * min(done, upto) // 100})
                self._wait(0.2)

        if mode == "silent":
            self._wait(seconds)
        self._line({"status": "pulling manifest"})
        if mode in ("hold", "drop"):
            progress(percent)
            if mode == "drop":
                self._drop()
                return
            self.server.note(f"download of {name}: held at {percent} percent")
            self._wait(seconds)
            progress(100, percent)
        else:
            progress(100)
        for status in ("verifying sha256 digest", "writing manifest", "success"):
            self._line({"status": status})
        self._close_stream()
        if name not in self.server.models:
            self.server.models.append(name)
        self.server.note(f"download of {name}: finished")


def _options(argv):
    parser = argparse.ArgumentParser(description="A scripted stand-in for Ollama on 127.0.0.1.")
    parser.add_argument("--script", default="plain", help="a ready script's name, or a JSON file")
    parser.add_argument("--port", type=int, default=DEFAULT_PORT)
    parser.add_argument("--minutes", type=float, default=DEFAULT_MINUTES, help="end by itself after this long")
    parser.add_argument("--log", default=os.path.join(tempfile.gettempdir(), "stand_in_ai.log"))
    parser.add_argument("--model", action="append", help="a model to list as installed (repeat; replaces the list)")
    parser.add_argument("--then", choices=("done", "stall", "drop"), help="what follows the last reply's words")
    parser.add_argument("--size", type=int, help="letters in each piece")
    parser.add_argument("--pause", type=float, help="seconds between pieces")
    parser.add_argument("--wait", type=float, help="seconds of silence before the first word")
    parser.add_argument("--seconds", type=float, help="how long a silent or held download waits")
    parser.add_argument("--percent", type=int, help="where a held or dropped download stops")
    parser.add_argument("--detach", action="store_true", help="keep running and give the shell back (Linux)")
    parser.add_argument("--stop", action="store_true", help="end the stand-in listening on --port")
    parser.add_argument("--list", action="store_true", help="name the ready scripts")
    parser.add_argument("--show", metavar="NAME", help="print a script as JSON")
    return parser.parse_args(argv)


def _changed(script, args):
    for key in ("size", "pause", "wait"):
        if getattr(args, key) is not None:
            for reply in script["chat"]:
                reply[key] = getattr(args, key)
    if args.then:
        script["chat"][-1]["then"] = args.then
    for key in ("seconds", "percent"):
        if getattr(args, key) is not None:
            for plan in script["pull"]:
                plan[key] = getattr(args, key)
    return script


def _stop(port):
    try:
        request = urllib.request.Request(f"http://127.0.0.1:{port}/stand-in/quit", data=b"{}", method="POST")
        with urllib.request.urlopen(request, timeout=5) as reply:
            stopped = bool(json.load(reply).get("ok"))
    except (OSError, ValueError):
        stopped = False
    print(f"stopped the stand-in on port {port}" if stopped else f"no stand-in answered on port {port}")
    return 0 if stopped else 1


def main(argv=None):
    args = _options(argv)
    if args.list:
        print("\n".join(READY))
        return 0
    if args.show:
        print(json.dumps(load_script(args.show), indent=2))
        return 0
    if args.stop:
        return _stop(args.port)
    if args.detach and not hasattr(os, "fork"):
        raise SystemExit("--detach needs Linux")
    script = _changed(load_script(args.script), args)
    try:
        server = StandIn(args.port, script, args.model or DEFAULT_MODELS, args.log)
    except OSError as exc:
        print(f"cannot listen on 127.0.0.1:{args.port}: {exc}", file=sys.stderr)
        return 1
    server.note(f"listening on 127.0.0.1:{server.server_port}, script {args.script}, ends in {args.minutes} min")
    print(f"listening on 127.0.0.1:{server.server_port} with script {args.script}, log {args.log}", flush=True)
    if args.detach:
        if os.fork():
            os._exit(0)  # the parent leaves the listening socket to the child and gives the shell back
        os.setsid()
        quiet = os.open(os.devnull, os.O_RDWR)
        for stream in (0, 1, 2):
            os.dup2(quiet, stream)
    timer = threading.Timer(args.minutes * 60, server.end)
    timer.daemon = True
    timer.start()
    try:
        server.serve_forever(poll_interval=0.1)
    except KeyboardInterrupt:
        server.ending.set()
    server.server_close()
    server.note("ended")
    return 0


if __name__ == "__main__":
    sys.exit(main())
