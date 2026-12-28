"""Title: What the status poll says while a person waits for an answer

Purpose: Replays whole questions through the real Ask code against a stand-in Ollama and reads the
    status the screen polls: the stages come in order (notes, waking, reading, then nothing), a first
    wait has no usual time and a third one does, and only a finished, ordinary answer is filed.

Used for: backend.ask.ollama_loading_line and the pieces it is wired into (main.py's status merge, the
    Ask path, the streamed call).

Solves: A wait with nothing said about it reads as a hang, and a time that is not from this machine's own
    waits would be a guess.

Does not: Draw the line, or need an Ollama of its own to be installed.
"""

from __future__ import annotations

import asyncio
import json
import os
import threading
import time
import unittest
from http.server import ThreadingHTTPServer
from typing import Any
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from test_answer_wait_times import OllamaList  # noqa: E402

from backend.ask import answer_wait_times as waits  # noqa: E402
from backend.ask import ollama_ask_service, ollama_loading_line  # noqa: E402

MODEL = "gemma4:e2b-it-qat"
LOAD_NS, READ_NS = 6_000_000_000, 2_000_000_000


class _Ollama:
    """A stand-in: it loads when told to, speaks when told to, and lists a model only once loaded."""

    def __init__(self) -> None:
        self.loaded = False
        self.load = threading.Event()
        self.speak = threading.Event()
        self.pieces: list[dict] = [{"content": "Hello there."}]
        self.broken = False
        outer = self

        class Handler(OllamaList):
            @property
            def loaded(self) -> list[str]:
                return [MODEL] if outer.loaded else []

            def do_POST(self) -> None:  # noqa: N802
                self.rfile.read(int(self.headers.get("Content-Length") or 0))
                if self.path != "/api/chat":
                    self.send_response(404)
                    self.end_headers()
                    return
                was_loaded = outer.loaded
                if not was_loaded:
                    outer.load.wait(10)
                    outer.loaded = True
                outer.speak.wait(10)
                self.send_response(200)
                self.end_headers()
                for piece in outer.pieces:
                    self.wfile.write((json.dumps({"message": piece}) + "\n").encode())
                    self.wfile.flush()
                    time.sleep(0.05)
                if not outer.broken:
                    done = {"done": True, "done_reason": "stop", "load_duration": 5_000_000 if was_loaded else LOAD_NS,
                            "prompt_eval_duration": READ_NS}
                    self.wfile.write((json.dumps(done) + "\n").encode())

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.address = f"127.0.0.1:{self.server.server_port}"
        self.base = f"http://{self.address}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self) -> None:
        self.load.set()
        self.speak.set()
        self.server.shutdown()
        self.server.server_close()


class TheWaitInTheStatusPoll(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings({})
        self.ollama = _Ollama()
        self.addCleanup(self.ollama.close)
        self.rid = 0
        for target, value in (
            ("backend.ask.ollama_ask_service.list_installed_ollama_tags", lambda *a, **k: [MODEL]),
            ("backend.ask.ollama_ask_service.probe_ollama_http_ok", lambda *a, **k: True),
            ("backend.ask.ollama_loading_line.POLL_SECONDS", 0.02),
        ):
            patcher = patch(target, value)
            patcher.start()
            self.addCleanup(patcher.stop)

    # --- the run ---

    def accept(self, *, game: str = "") -> None:
        """What accepting a question does, before any of its work starts."""
        self.rid += 1
        self.plugin._background_state = {"status": "pending", "request_id": self.rid, "started_at": time.time()}
        self.plugin._reset_partial_stream_snapshot(self.rid)
        self.plugin._compose_opening_thinking_blurb(self.rid, "how do I start", app_name=game, settings={})

    def phase(self, key: str) -> None:
        self.plugin._publish_thinking_phase_key(self.rid, key)

    def wait_now(self) -> Any:
        return self.plugin._merge_partial_into_background_status(self.plugin._background_state)["wait"]

    async def until(self, holds: Any, what: str) -> Any:
        for _ in range(500):
            now = self.wait_now()
            if holds(now):
                return now
            await asyncio.sleep(0.01)
        self.fail(f"never happened: {what} (last wait: {self.wait_now()})")

    async def stage(self, name: str) -> dict:
        return await self.until(lambda w: w is not None and w["stage"] == name, f"stage {name}")

    def answer(self) -> "asyncio.Future[dict]":
        return asyncio.ensure_future(
            ollama_ask_service.run_ask_ollama(
                self.plugin, "how do I start", self.ollama.address, "", "",
                request_timeout_seconds=30, token_stream_request_id=self.rid,
            )
        )

    async def ask_to_the_end(self, *, game: str = "") -> dict:
        self.ollama.load.set()
        self.ollama.speak.set()
        self.accept(game=game)
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            return await self.answer()

    def filed(self) -> dict:
        try:
            with open(os.path.join(self.settings_dir, waits.WAITS_FILENAME), encoding="utf-8") as handle:
                return json.load(handle)["waits"]
        except FileNotFoundError:
            return {}

    # --- the stages ---

    async def test_notes_then_waking_then_reading_then_nothing(self) -> None:
        self.accept()
        self.assertIsNone(self.wait_now())  # nothing is known yet
        self.phase("searching_kb")
        first = self.wait_now()
        self.assertEqual((first["stage"], first["expected_ms"]), ("notes", None))
        self.assertIsInstance(first["elapsed_ms"], int)
        self.phase("building_context")
        self.assertEqual(self.wait_now()["stage"], "notes")
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            asked = self.answer()
            waking = await self.stage("waking")
            self.assertIsNone(waking["expected_ms"])  # a first wait has no time
            self.ollama.load.set()
            await self.stage("reading")
            self.ollama.speak.set()
            await self.until(lambda w: w is None, "the wait ending at the first word")
            self.assertTrue((await asked)["success"])
        [(sort, [record])] = self.filed().items()
        self.assertEqual(sort, waits.bucket_key(MODEL, self.ollama.base, "", False))
        self.assertEqual((record["kind"], record["load_ms"], record["read_ms"]), ("quick", 6000, 2000))

    async def test_a_third_wait_has_a_time(self) -> None:
        await self.ask_to_the_end()  # loads the AI
        self.ollama.speak.clear()
        self.accept()
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            asked = self.answer()
            second = await self.stage("reading")  # awake now: no "waking"
            self.assertIsNone(second["expected_ms"])
            self.ollama.speak.set()
            await asked
        self.ollama.speak.clear()
        self.accept()
        self.phase("searching_kb")
        # The last question's AI is the best guess for this one, so even the notes stage has a time.
        await self.until(lambda w: w and w["expected_ms"] is not None, "a time while the notes are searched")
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            asked = self.answer()
            third = await self.stage("reading")
            self.assertIsInstance(third["expected_ms"], int)
            self.assertGreater(third["expected_ms"], 0)
            self.ollama.speak.set()
            await asked

    async def test_beside_a_game_the_times_are_their_own(self) -> None:
        await self.ask_to_the_end()
        await self.ask_to_the_end()
        self.ollama.speak.clear()
        self.accept(game="Hades")
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            asked = self.answer()
            self.assertIsNone((await self.stage("reading"))["expected_ms"])
            self.ollama.speak.set()
            await asked

    async def test_another_game_has_no_time_until_it_has_been_timed(self) -> None:
        await self.ask_to_the_end(game="Hollow Knight")
        await self.ask_to_the_end(game="Hollow Knight")
        for game, timed in (("God of War", False), ("Hollow Knight", True)):
            with self.subTest(game=game):
                self.ollama.speak.clear()
                self.accept(game=game)
                with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
                    asked = self.answer()
                    reading = await self.stage("reading")
                    self.assertEqual(reading["expected_ms"] is not None, timed)
                    self.ollama.speak.set()
                    await asked

    async def test_it_is_the_first_time_only_while_nothing_at_all_is_on_file(self) -> None:
        self.accept()
        self.phase("searching_kb")
        self.assertIs(self.wait_now()["first_ever"], True)
        await self.ask_to_the_end()
        self.accept(game="God of War")  # never timed, but not the first time
        self.phase("searching_kb")
        self.assertIs(self.wait_now()["first_ever"], False)

    async def test_reading_the_log(self) -> None:
        self.accept()
        self.phase("proton_logs")
        self.assertEqual(self.wait_now()["stage"], "log")

    async def test_a_thought_ends_the_wait_as_a_word_does(self) -> None:
        self.ollama.loaded = True
        self.ollama.pieces = [{"thinking": "Let me see."}, {"content": "Hello."}]
        self.ollama.broken = True  # cut off later: the wait was over at the thought all the same
        self.accept()
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            asked = self.answer()
            await self.stage("reading")
            self.ollama.speak.set()
            await asked
        self.assertIsNone(self.wait_now())

    async def test_a_finished_status_has_no_wait(self) -> None:
        self.accept()
        self.phase("searching_kb")
        self.plugin._background_state = {"status": "completed", "request_id": self.rid}
        self.assertIsNone(self.wait_now())

    # --- what is filed, and what is not ---

    async def test_an_answer_that_broke_off_is_not_filed(self) -> None:
        self.ollama.broken = True
        await self.ask_to_the_end()
        self.assertEqual(self.filed(), {})

    async def test_a_question_that_summed_up_the_chat_first_is_not_filed(self) -> None:
        self.ollama.loaded = True
        self.ollama.speak.set()
        self.accept()
        self.phase("summing_up")
        self.assertIsNone(self.wait_now())  # the summing-up line has its own count
        with patch.object(self.plugin, "_active_request_id", return_value=self.rid):
            await self.answer()
        self.assertEqual(self.filed(), {})


class WhenOllamaCannotBeAsked(unittest.IsolatedAsyncioTestCase):
    async def test_the_usual_load_time_ends_the_waking(self) -> None:
        wait = ollama_loading_line.AnswerWait(game="")
        with (
            patch.object(ollama_loading_line, "model_is_loaded", return_value=None),
            patch.object(ollama_loading_line, "usual_load_ms", return_value=60),
            patch.object(ollama_loading_line, "POLL_SECONDS", 0.01),
        ):
            watch = ollama_loading_line.watch_model_load(wait, base="http://127.0.0.1:9", model=MODEL)
            try:
                for _ in range(200):
                    if wait.stage == "waking":
                        break
                    await asyncio.sleep(0.005)
                self.assertEqual(wait.stage, "waking")
                for _ in range(200):
                    if wait.stage == "reading":
                        break
                    await asyncio.sleep(0.01)
                self.assertEqual(wait.stage, "reading")
                self.assertGreaterEqual(wait.elapsed_ms(), 60)
            finally:
                watch.cancel()


if __name__ == "__main__":
    unittest.main()
