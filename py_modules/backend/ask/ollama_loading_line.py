"""Title: Where a question is while the person waits for its first word

Purpose: Keep, for one question, what the AI is doing now (looking in the knowledge base, reading the log,
    waking, reading), how long this wait usually takes and how long it has been; follow a model that is
    loading; and file the wait once the answer is whole. Also builds the arguments every thinking phase
    is published with, so the Ask path keeps one line for each.
Used for: main.py (the status poll's ``wait``), backend.ask.ollama_ask_service (one watch per model
    attempt) and backend.ask.ollama_chat_stream (the first thought or word, and Ollama's own times).
Solves: After a fresh install the model loads cold and the first word can take 95 to 120 s. A wait like
    that with nothing said about it reads as a hang.
Does not: Choose the words the screen shows, keep the file (backend.ask.answer_wait_times does), or
    start or stop anything in Ollama.

How it works:
1. An ``AnswerWait`` starts when a question is accepted. Phases name the stage: the notes search and the
   log reading. Summing up the chat has a count of its own, so the stage goes blank.
2. ``watch_model_load`` runs beside each model attempt. It asks Ollama whether the model is loaded:
   "reading" if so, else "waking" until Ollama lists it. When Ollama cannot be asked, the usual load time
   ends the waking.
3. The streamed call reports the first thought or visible word, which ends the wait, and the load and
   reading times from Ollama's last message.
4. When the attempt ends, a finished answer is filed. A stopped, failed or retried one is not, nor one
   that first had to sum up the chat: its wait says nothing about the next.
"""
from __future__ import annotations

import asyncio
import sys
import time
from typing import Any, Optional

from backend.answer.bonsai_stream_tags import extract_bonsai_status
from backend.ask.answer_wait_times import (
    add_wait,
    answer_kind,
    last_used,
    model_is_loaded,
    usual_first_ms,
    usual_load_ms,
)
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence

POLL_SECONDS = 0.5
# A load Ollama reports as shorter than this was no load: it takes some milliseconds with the model awake.
AWAKE_LOAD_MS = 1000
_PHASE_STAGES = {"searching_kb": "notes", "proton_logs": "log"}


def _folder() -> str:
    """The settings folder the Decky host names, read at the moment of use; "" files nothing."""
    return str(getattr(sys.modules.get("decky"), "DECKY_PLUGIN_SETTINGS_DIR", "") or "")


class AnswerWait:
    """One question's wait, from the moment it is accepted to its first thought or word."""

    def __init__(self, *, game: str) -> None:
        self.game = str(game or "").strip()  # the running game's name, "" for none
        self.started = time.monotonic()
        self.stage: Optional[str] = None
        self.expected_ms: Optional[int] = None
        self.first_ms: Optional[int] = None
        self.first_ever = False  # True while nothing at all is on file
        self.ordinary = True  # False once this wait is not like the next one
        self.watched = False  # True once the model for this question is known
        self.guess: Optional[asyncio.Task] = None
        # What the look before the answer took of this wait (settings_wish_look.py): its own time, and the load it
        # did when it woke the model. Filed, the wait then says what it would have said with nobody looking.
        self.look_ms = 0
        self.look_load_ms: Optional[int] = None

    def elapsed_ms(self) -> int:
        return int((time.monotonic() - self.started) * 1000)

    def note_phase(self, phase: str) -> None:
        if phase in _PHASE_STAGES:
            self.stage = _PHASE_STAGES[phase]
        elif phase == "summing_up":
            self.stage, self.expected_ms, self.ordinary = None, None, False
        elif phase == "model_retry":
            self.expected_ms, self.ordinary = None, False

    def note_first(self) -> None:
        if self.first_ms is None:
            self.first_ms = self.elapsed_ms()

    def shown(self) -> Optional[dict]:
        """The status poll's ``wait``, or None when there is nothing to say."""
        if self.stage is None or self.first_ms is not None:
            return None
        return {
            "stage": self.stage, "expected_ms": self.expected_ms,
            "elapsed_ms": self.elapsed_ms(), "first_ever": self.first_ever,
        }


async def _guess_the_time(wait: AnswerWait, base: str, model: str) -> None:
    """Before the model for this question is chosen, the last question's is the best guess."""
    loaded = await asyncio.to_thread(model_is_loaded, base, model)
    if not wait.watched and wait.ordinary:
        wait.expected_ms = usual_first_ms(_folder(), model, base, wait.game, loaded is True)


def start_wait(plugin: Any, request_id: int, *, game: str) -> None:
    """Start the clock for an accepted question."""
    wait = AnswerWait(game=game)
    with plugin._partial_response_lock:
        snap = plugin._partial_stream_snapshot
        if snap.get("request_id") != request_id:
            return
        snap["wait"] = wait
    last = last_used(_folder())  # written with every filed wait
    wait.first_ever = last is None
    if last:
        try:
            model, base = last
            wait.guess = asyncio.get_running_loop().create_task(_guess_the_time(wait, base, model))
        except RuntimeError:  # no event loop: no guess, and nothing else is lost
            pass


def wait_of(plugin: Any, request_id: int) -> Optional[AnswerWait]:
    lock = getattr(plugin, "_partial_response_lock", None)
    if lock is None:
        return None
    with lock:
        snap = plugin._partial_stream_snapshot
        return snap.get("wait") if snap.get("request_id") == request_id else None


class ModelCall:
    """What one model attempt reports while it streams."""

    def __init__(self, wait: Optional[AnswerWait], base: str, model: str) -> None:
        self.wait, self.base, self.model = wait, base, model
        self.asked_kind = "quick"
        self.loaded_at_start: Optional[bool] = None
        self.finished = False
        self.load_ms: Optional[int] = None
        self.read_ms: Optional[int] = None

    def stream_started(self, ask_mode: str, think: Any) -> None:
        self.finished = False
        self.asked_kind = answer_kind(ask_mode, think)

    def heard(self, thought: bool, answer_pieces: list[str]) -> None:
        """A piece has arrived. A thought or anything the screen can show ends the wait."""
        if self.wait is None or self.wait.first_ms is not None:
            return
        if not thought:
            status, visible = extract_bonsai_status("".join(answer_pieces))
            if not (status or hide_incomplete_strategy_branch_fence(visible or "").strip()):
                return
        self.wait.note_first()

    def stream_ended(self, done: dict) -> None:
        """The stream ran to its end. The load is the first piece's: a later piece finds the model awake."""
        self.finished = True
        if self.load_ms is None and isinstance(done.get("load_duration"), int):
            self.load_ms = done["load_duration"] // 1_000_000
        if self.read_ms is None and isinstance(done.get("prompt_eval_duration"), int):
            self.read_ms = done["prompt_eval_duration"] // 1_000_000

    def file_it(self) -> None:
        wait = self.wait
        if not (self.finished and wait is not None and wait.ordinary and wait.first_ms is not None):
            return
        load_ms = self.load_ms if wait.look_load_ms is None else wait.look_load_ms
        loaded = load_ms < AWAKE_LOAD_MS if load_ms is not None else self.loaded_at_start is True
        add_wait(
            _folder(), model=self.model, base=self.base, game=wait.game, loaded=loaded,
            kind=self.asked_kind, first_ms=wait.first_ms - wait.look_ms, load_ms=load_ms, read_ms=self.read_ms,
        )


class _NobodyListening:
    """For a streamed call that is not an answer being waited for, such as summing up a chat."""

    def heard(self, thought: bool, answer_pieces: list[str]) -> None:
        pass

    def stream_ended(self, done: dict) -> None:
        pass


_listening: Optional[ModelCall] = None


def start_model_stream(ask_mode: str, think: Any) -> Any:
    """Called by the streamed call as it starts: who to tell about its first word and its end."""
    call = _listening
    if call is None:
        return _NobodyListening()
    call.stream_started(ask_mode, think)
    return call


async def _follow_the_load(call: ModelCall) -> None:
    wait = call.wait
    began = wait.elapsed_ms()
    loaded = call.loaded_at_start = await asyncio.to_thread(model_is_loaded, call.base, call.model)
    if wait.first_ms is not None:
        return
    wait.stage = "reading" if loaded else "waking"
    if wait.ordinary:  # a model the look has just woken makes this the wait of a cold one
        warm = loaded is True and wait.look_load_ms is None
        wait.expected_ms = usual_first_ms(_folder(), call.model, call.base, wait.game, warm)
    usual = usual_load_ms(_folder(), call.model, call.base, wait.game)
    while wait.stage == "waking" and wait.first_ms is None:
        await asyncio.sleep(POLL_SECONDS)
        now = await asyncio.to_thread(model_is_loaded, call.base, call.model)
        if now or (now is None and usual is not None and wait.elapsed_ms() - began >= usual):
            wait.stage = "reading"


class _Watch:
    def __init__(self, call: ModelCall) -> None:
        self.call = call
        self.task = asyncio.get_running_loop().create_task(_follow_the_load(call))

    def cancel(self) -> None:
        """The attempt is over, however it ended."""
        global _listening
        if _listening is self.call:
            _listening = None
        self.task.cancel()
        self.call.file_it()


def watch_model_load(wait: Optional[AnswerWait], *, base: str, model: str) -> Optional[_Watch]:
    """Listen to the model attempt about to be made for this wait. Call ``cancel`` when it is over."""
    global _listening
    if wait is None:
        return None
    wait.watched = True
    _listening = ModelCall(wait, base, model)
    return _Watch(_listening)


def thinking_phase_args(settings: Any, app_name: Any, ask_mode: Any, display_question: Any, preset_id: Any) -> dict:
    """The keyword arguments every thinking phase of one Ask is published with."""
    return dict(
        app_name=app_name,
        ask_mode=ask_mode,
        question=display_question,
        character_enabled=bool(settings.get("ai_character_enabled")),
        character_preset_id=preset_id,
    )
