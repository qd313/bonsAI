"""Title: Behind a finished answer, ask the AI whether the question was a wish to change a setting

Purpose: The two methods the screen calls for "settings by asking": check one finished question, and stop the check.
The answer is what the AI named (a change or "where is"), or nothing.
Used for: main.py's check_settings_wish and stop_settings_wish. Everything that wants the AI for something else
calls stop_settings_wish() first: the next question, Stop, "Sum up this chat", a starting game, letting the AI go,
clearing, and unloading the plugin.
Solves: "Make the letters bigger" got a written answer and nothing to press.
Does not: Change a setting, write into a chat, its memory or its name, take the one-question-at-a-time slot, or load
an AI. It never makes anything wait.
How it works: 1. Only the question of the answer that has just finished, read from the back end's own record, so the
screen cannot have it ask about other words. 2. Not a game question (settings_wish_words.py), not a crash question
beside a game, not an answer that failed, broke off or was refused. 3. Only the model that answered, only if Ollama
still has it loaded, with the room it is loaded with: another number would load it again. 4. One short request on a
thread of its own. 5. The reply is read strictly (settings_wish.py). A failure shows nothing and goes to the log.
Gotchas: There is at most one check. Stopping it shuts the connection, which is what makes Ollama stop working on it;
it does not wait for the thread. A check that was stopped says nothing and logs no error. The log never holds the
question's words.
"""
from __future__ import annotations

import asyncio
import json
import threading
import time
import urllib.request
from typing import Any, Optional

import decky

from backend.ask.game_titles_around import titles_around
from backend.ask.log_question_rule import question_wants_game_log
from backend.core.abort_blocked_read import shut_socket
from backend.core.early_socket_connection import open_reporting_socket
from backend.ollama.ollama_keep_alive_rule import effective_keep_alive
from backend.ollama.ollama_reply_limits import read_json_capped
from backend.ollama.ollama_urls import OllamaAddressRefused, normalize_ollama_base
from backend.ollama.token_accounting_service import loaded_window_tokens
from backend.settings.settings_wish import read_wish, wish_messages
from backend.settings.settings_wish_words import may_be_a_wish

logger = decky.logger

# A Deck that has not said a word in this long is busy with something else; the offer is not worth the wait.
_TIMEOUT_SECONDS = 20


class _Check:
    """One check: whether it was told to stop, and the socket it is waiting on."""

    def __init__(self) -> None:
        self.stopped = threading.Event()
        self.sock: Any = None

    def opened(self, sock: Any) -> None:
        self.sock = sock
        if self.stopped.is_set():
            shut_socket(sock)

    def stop(self) -> None:
        self.stopped.set()
        shut_socket(self.sock)


_running: Optional[_Check] = None


def stop_settings_wish() -> None:
    """End the running check, if there is one. Returns at once."""
    global _running
    check, _running = _running, None
    if check is not None:
        check.stop()


def _ask(check: _Check, base: str, model: str, question: str, game: str, keep_alive: str) -> Optional[dict]:
    """Blocking. Out: what the AI named, or None; None too when the model is not loaded or the check was stopped."""
    window = loaded_window_tokens(base, model)
    if not window or check.stopped.is_set():
        return None
    body = {
        "model": model,
        "messages": wish_messages(question, game),
        "stream": False,
        "think": False,
        "keep_alive": keep_alive,
        "options": {"temperature": 0, "seed": 1, "num_predict": 14, "num_ctx": window},
    }
    request = urllib.request.Request(
        f"{base}/api/chat", data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST"
    )
    with open_reporting_socket(request, _TIMEOUT_SECONDS, check.opened) as reply:
        said = read_json_capped(reply, what="/api/chat reply")
    return read_wish(said["message"]["content"])


def _finished_question(state: dict, request_id: Any) -> str:
    """The question of the finished answer with this number, or "" when there is no such answer to look behind."""
    finished = (
        state.get("status") == "completed"
        and state.get("success") is True
        and state.get("kind", "ask") == "ask"
        and state.get("request_id") == request_id
        and state.get("model")
        and not state.get("low_memory")
        and not state.get("rest_missing")
    )
    return str(state.get("question") or "") if finished else ""


async def check_settings_wish(plugin: Any, request_id: Any = None, pc_ip: str = "") -> dict:
    """In: the finished answer's number and the address it was asked at. Out: {"wish": what the AI named, or None}."""
    global _running
    stop_settings_wish()
    check = _running = _Check()
    nothing = {"wish": None}
    try:
        state = dict(plugin._background_state)
        question = _finished_question(state, request_id)
        if not may_be_a_wish(question):
            return nothing
        settings = await plugin.load_settings()
        app_id, game = str(state.get("app_id") or ""), str(state.get("app_name") or "")
        if app_id and question_wants_game_log(question, titles_around(settings, game)):
            return nothing
        try:
            base = normalize_ollama_base(str(pc_ip or ""))[2]
        except OllamaAddressRefused:
            return nothing
        if check.stopped.is_set():
            return nothing
        keep_alive = effective_keep_alive(settings.get("ollama_keep_alive"), base, source="settings wish")
        started = time.monotonic()
        wish = await asyncio.to_thread(_ask, check, base, str(state["model"]), question, game, keep_alive)
        if check.stopped.is_set():
            logger.info("settings wish: stopped after %.1f s", time.monotonic() - started)
            return nothing
        logger.info(
            "settings wish: checked in %.1f s, %s",
            time.monotonic() - started,
            f"named {wish['kind']} {wish['setting']}" if wish else "nothing to offer",
        )
        return {"wish": wish}
    except Exception as exc:  # the answer is on screen; a failed check shows nothing
        if not check.stopped.is_set():
            logger.error("settings wish: the check failed (%s: %s)", type(exc).__name__, exc)
        return nothing
    finally:
        if _running is check:
            _running = None
