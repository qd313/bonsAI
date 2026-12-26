"""Title: When the answer being written is handed to the screen

Purpose: Hand the answer so far to the screen at most every short interval while pieces arrive, once
    more when the AI falls silent, and at once when Stop is pressed or the request ends, so no piece
    is left waiting for a next one that may never come.
Used for: backend.ask.ollama_chat_stream (one per streamed request that has a live view).
Solves: The answer was handed on only when a piece arrived and the interval had passed. The last
    pieces before a silence stayed behind, off the screen, and a Stop then lost them.
Does not: Clean, cover or store anything: `publish` does that. Does not read the network.

How it works: `piece()` is called for each arriving piece. A small thread, started with the first
piece, waits until no piece has come for `TRAILING_PAUSE_S` and publishes once; each piece starts
that wait again, so the thread never reads the clock. `catch_up()` is what
Stop calls, through the live-view callback's `hold_for_stop`; `close()` ends it. One lock makes sure
only one publish runs at a time and none runs after `close()`.
"""
from __future__ import annotations

import threading
import time
from typing import Any, Callable

# How long the AI has been silent before the screen is given what is still waiting. Longer than the
# gap the live view's own store asks for between two writes (0.12 s).
TRAILING_PAUSE_S = 0.2


class LiveAnswerFeed:
    """``publish()`` hands the answer so far to ``on_delta``; ``on_delta`` may be None (no live view).

    ``has_earlier_text``: this request continues an answer, so a Stop before its first piece still has
    words to hand on.
    """

    def __init__(
        self, publish: Callable[[], None], interval_s: float, on_delta: Any, has_earlier_text: bool,
        logger: Any, model_name: str,
    ) -> None:
        self._publish = publish
        self._interval_s = interval_s
        self._has_earlier_text = has_earlier_text
        self._logger = logger
        self._model_name = model_name
        # Both are optional extras of the plugin's own callback; other callers have neither.
        self._hold_for_stop = getattr(on_delta, "hold_for_stop", None)
        self._store_at_once = getattr(on_delta, "store_at_once", None)
        self._live = on_delta is not None
        self._wake = threading.Condition()
        # 0.0 so the first piece is always published: it is what flips the snapshot's ``streaming``
        # flag, which is the frontend's only cue to switch to the fast poll.
        self._last_publish = 0.0
        self._got_piece = False
        self._waiting = False
        self._closed = False
        self._watcher: threading.Thread | None = None
        if self._live and self._hold_for_stop:
            self._hold_for_stop(self.catch_up)

    def piece(self) -> None:
        """A piece of the answer or of the thinking has arrived."""
        with self._wake:
            if self._closed or not self._live:
                return
            self._got_piece = True
            now = time.monotonic()
            if now - self._last_publish >= self._interval_s:
                self._last_publish = now
                self._publish_safely()
            self._waiting = True
            self._wake.notify()  # starts the watcher's wait for silence again
            if self._watcher is None:
                self._watcher = threading.Thread(target=self._watch, name="bonsai-live-answer", daemon=True)
                self._watcher.start()

    def catch_up(self) -> None:
        """Hand on everything that has arrived, now. Safe from any thread; does nothing after ``close``."""
        with self._wake:
            if self._closed or not (self._got_piece or self._has_earlier_text):
                return
            self._publish_now()

    def close(self, *, publish_last: bool) -> None:
        """No publish after this. ``publish_last``: the answer ended or was stopped, so hand on the rest first."""
        with self._wake:
            if self._closed or not self._live:
                return
            if publish_last and self._got_piece:
                self._publish_now()
            self._closed = True
            if self._hold_for_stop:
                self._hold_for_stop(None)
            self._wake.notify()

    def _publish_now(self) -> None:
        """Publish past the store's own limit on how often it takes a new text."""
        self._waiting = False
        if self._store_at_once:
            self._store_at_once()
        self._publish_safely()

    def _publish_safely(self) -> None:
        try:
            self._publish()
        except Exception:
            self._logger.exception("ask_ollama: on_delta hook failed model=%s", self._model_name)

    def _watch(self) -> None:
        with self._wake:
            while not self._closed:
                if not self._waiting:
                    self._wake.wait()
                elif not self._wake.wait(TRAILING_PAUSE_S) and not self._closed:  # silence
                    self._publish_now()
