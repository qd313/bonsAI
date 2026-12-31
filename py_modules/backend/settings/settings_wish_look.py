"""Title: Before a typed question is answered, ask the AI whether it was a wish to change a setting

Purpose: The look that may put an offer in the place of an answer. The screen sends along what may be offered; the
look asks the small AI what the words name, and hands the name back only when it is one of those. Also the one
`stop_settings_wish()` that ends a running look, and, for a screen that still asks behind a finished answer,
`check_settings_wish()`.
Used for: ollama_ask_service.py (`look_before_the_answer`), background_ask_rpc.py (`plan_a_look`, and what becomes
of the question when an offer is found), main.py (Stop's neighbours: clearing and unloading).
Solves: An answer that knew nothing of the offer under it contradicted it. An offer found first needs no answer.
Does not: Change a setting, write into a chat, or decide what may be offered (the screen's list of settings does).
It never makes a question wait for anything but its own one short request.
How it works: 1. `plan_a_look()` keeps, for one question, its words and the offers the screen allows; only for a
line that may be a wish (settings_wish_words.py). 2. Run inside the question's own run, after the model is chosen
and the memory warning: not for a crash question beside a game. 3. The model is asked as it will be asked for the
answer: the same room and the same keep_alive, so a model that is not loaded yet is loaded once. The waiting line
says "waking" and "reading" meanwhile, and the load is filed with the answer's own wait. 4. The reply is read
strictly (settings_wish.py). Nothing named, something not allowed, a failure or a time-out: None, and the answer
is written as if nobody had looked. A failure goes to the log with its real error.
Gotchas: There is at most one look. Stopping it shuts the connection, which is what makes Ollama stop working on
it, a load included. The log never holds the question's words.
"""

from __future__ import annotations

import asyncio
import json
import threading
import time
import urllib.request
from dataclasses import dataclass
from typing import Any, Optional

import decky

from backend.ask.answer_wait_times import model_is_loaded
from backend.ask.game_titles_around import titles_around
from backend.ask.log_question_rule import question_wants_game_log
from backend.ask.ollama_loading_line import AWAKE_LOAD_MS, wait_of, watch_model_load
from backend.ask.ollama_window_fit import ollama_base_from_chat_url
from backend.core.abort_blocked_read import shut_socket
from backend.core.early_socket_connection import open_reporting_socket
from backend.ollama.ollama_keep_alive_rule import effective_keep_alive
from backend.ollama.ollama_reply_limits import read_json_capped
from backend.ollama.ollama_urls import OllamaAddressRefused, normalize_ollama_base
from backend.ollama.token_accounting_service import choose_window_tokens, loaded_window_tokens
from backend.settings.settings_wish import SETTING_IDS, read_wish, wish_messages
from backend.settings.settings_wish_words import may_be_a_wish

logger = decky.logger

# A Deck that has the model loaded and has not said a word in this long is busy with something else; the offer is
# not worth the wait. A model that still has to load is given the answer's own time limit.
_LOADED_SECONDS = 20
# What the screen may send as allowed offers: far more than its list of languages, and no long texts.
_MAX_ALLOWED_PER_SETTING = 200
_MAX_ALLOWED_CHARS = 40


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


def _request(check: _Check, base: str, body: dict, timeout: float) -> dict:
    """Blocking. One short request whose socket the check holds, so a stop ends it at once."""
    request = urllib.request.Request(
        f"{base}/api/chat", data=json.dumps(body).encode("utf-8"), headers={"Content-Type": "application/json"}, method="POST"
    )
    with open_reporting_socket(request, timeout, check.opened) as reply:
        return read_json_capped(reply, what="/api/chat reply")


def _body(model: str, question: str, game: str, keep_alive: str, window: int) -> dict:
    """The measured question, word for word, with the room and keep_alive it is to be asked with."""
    return {
        "model": model,
        "messages": wish_messages(question, game),
        "stream": False,
        "think": False,
        "keep_alive": keep_alive,
        "options": {"temperature": 0, "seed": 1, "num_predict": 14, **({"num_ctx": window} if window > 0 else {})},
    }


def _ask(check: _Check, base: str, model: str, question: str, game: str, keep_alive: str) -> Optional[dict]:
    """Blocking. Out: what the AI named, or None; None too when the model is not loaded or the check was stopped."""
    window = loaded_window_tokens(base, model)
    if not window or check.stopped.is_set():
        return None
    said = _request(check, base, _body(model, question, game, keep_alive, window), _LOADED_SECONDS)
    return read_wish(said["message"]["content"])


def read_setting_offers(payload: Any) -> dict[str, frozenset[str]]:
    """What the screen says may be offered for this question, by setting: "where", values in small letters, and "*"
    for any value. Anything that is not exactly that is nothing at all: it comes from outside."""
    raw = payload.get("setting_offers") if isinstance(payload, dict) else None
    if not isinstance(raw, dict):
        return {}
    allowed: dict[str, frozenset[str]] = {}
    for setting, said in raw.items():
        if setting not in SETTING_IDS or not isinstance(said, list) or len(said) > _MAX_ALLOWED_PER_SETTING:
            return {}
        if not all(isinstance(value, str) and 0 < len(value) <= _MAX_ALLOWED_CHARS for value in said):
            return {}
        allowed[setting] = frozenset(value.lower() for value in said)
    return allowed


def _is_allowed(offers: dict[str, frozenset[str]], wish: dict) -> bool:
    said = offers.get(wish["setting"], frozenset())
    if wish["kind"] == "where":
        return "where" in said
    return "*" in said or str(wish.get("value") or "").lower() in said


@dataclass
class SettingLook:
    """The look that one accepted question may get, and how its chat stood before it."""

    request_id: int
    words: str
    offers: dict[str, frozenset[str]]
    before: Any = None  # question_take_back.ChatBefore, set by the Ask that keeps it


def plan_a_look(request_id: int, words: str, offers: dict[str, frozenset[str]]) -> Optional[SettingLook]:
    """The look to make for this question, or None: nothing may be offered, or the line is no wish."""
    return SettingLook(request_id, words, offers) if offers and may_be_a_wish(words) else None


def _planned(plugin: Any, request_id: Any) -> Optional[SettingLook]:
    look = getattr(plugin, "_setting_look", None)
    return look if look is not None and look.request_id == request_id else None


def _stopped_reply() -> dict:
    """What a Stop during the look makes of the answer: the shape a Stop mid-answer returns."""
    return {"success": False, "response": "Request stopped (connection closed).", "model_policy_disclosure": None,
            "cancelled": True}


async def look_before_the_answer(
    plugin: Any,
    request_id: Any,
    *,
    url: str,
    model: str,
    keep_alive: str,
    settings: Any,
    app_id: str,
    app_name: str,
    limit: float,
) -> Optional[dict]:
    """In the question's own run, once its model is chosen. Out: None, and the answer is to be written; or what the
    run returns in its place: the offer (``setting_offer``), or a Stop. Writes nothing anywhere."""
    global _running
    look = _planned(plugin, request_id)
    if look is None:
        return None
    if app_id and question_wants_game_log(look.words, titles_around(settings, app_name)):
        return None
    stop_settings_wish()
    check = _running = _Check()
    wait = wait_of(plugin, request_id)
    base = ollama_base_from_chat_url(url)
    started = time.monotonic()
    watch = None
    try:
        window = await asyncio.to_thread(choose_window_tokens, base, model, logger=logger)
        loaded = await asyncio.to_thread(loaded_window_tokens, base, model)
        awake = await asyncio.to_thread(model_is_loaded, base, model)
        watch = watch_model_load(wait, base=base, model=model)
        body = _body(model, look.words, str(app_name or ""), keep_alive, window)
        seconds = _LOADED_SECONDS if loaded and loaded >= window else limit
        if check.stopped.is_set():
            return _stopped_reply()
        said = await asyncio.to_thread(_request, check, base, body, seconds)
        if check.stopped.is_set():
            return _stopped_reply()
        if wait is not None:
            took_ms = int((time.monotonic() - started) * 1000)
            load_ms = int(said.get("load_duration") or 0) // 1_000_000
            if awake is False and load_ms >= AWAKE_LOAD_MS:
                wait.look_load_ms, wait.look_ms = load_ms, max(0, took_ms - load_ms)
            else:
                wait.look_ms = took_ms
        wish = read_wish(said["message"]["content"])
        offered = wish is not None and _is_allowed(look.offers, wish)
        logger.info(
            "settings wish: looked in %.1f s, %s",
            time.monotonic() - started,
            "nothing to offer" if wish is None
            else f"named {wish['kind']} {wish['setting']}, {'offered' if offered else 'not one to offer now'}",
        )
        if not offered:
            return None
        return {"success": False, "response": "", "model_policy_disclosure": None, "setting_offer": wish}
    except Exception as exc:
        if check.stopped.is_set():
            return _stopped_reply()
        if wait is not None:
            wait.ordinary = False  # a wait with a failed look in it says nothing about the next one
        logger.error(
            "settings wish: the look failed after %.1f s (%s: %s); the question goes to the AI",
            time.monotonic() - started, type(exc).__name__, exc,
        )
        return None
    finally:
        if watch is not None:
            watch.cancel()
        if _running is check:
            _running = None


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
