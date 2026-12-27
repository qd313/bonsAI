"""Title: How long the last answers took, kept and read back

Purpose: Prove the small file of past waits: a first wait has no usual time, a third one does; the usual
time is the middle of the last five; each game and no game, loaded and not loaded, each AI and each machine
are kept apart; Clear all data removes the file.

Used for: backend.ask.answer_wait_times.

Solves: A time shown to a person has to come from their own machine's waits, not from a mix of unlike ones.

Does not: Run a question or draw anything (tests/test_answer_wait_status.py does the run).
"""

from __future__ import annotations

import json
import os
import socket
import tempfile
import threading
import unittest
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Any

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask import answer_wait_times as waits  # noqa: E402
from backend.settings.plugin_data_reset import wipe_settings_dir_contents  # noqa: E402

MODEL = "gemma4:e2b-it-qat"
DECK = "http://127.0.0.1:11434"
HOLLOW = "Hollow Knight"


class _Folder(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = tmp.name

    def add(self, first_ms: int, *, kind: str = "quick", game: str = "",
            loaded: bool = True, model: str = MODEL, base: str = DECK, load_ms: int = 5) -> None:
        self.assertTrue(
            waits.add_wait(
                self.folder, model=model, base=base, game=game, loaded=loaded, kind=kind,
                first_ms=first_ms, load_ms=load_ms,
            )
        )

    def usual(self, *, game: str = "", loaded: bool = True, model: str = MODEL, base: str = DECK):
        return waits.usual_first_ms(self.folder, model, base, game, loaded)


class TheUsualTime(_Folder):
    def test_a_first_wait_has_no_time_and_a_third_one_does(self) -> None:
        self.assertIsNone(self.usual(loaded=False))  # the first question ever
        self.add(9000, loaded=False)
        self.assertIsNone(self.usual(loaded=True))  # the second finds the AI awake: nothing like it yet
        self.add(1300)
        self.assertEqual(self.usual(), 1300)  # the third has a time

    def test_it_is_the_middle_of_the_last_five(self) -> None:
        for ms in (90000, 80000, 1000, 5000, 3000, 2000, 4000):
            self.add(ms)
        self.assertEqual(self.usual(), 3000)  # 1000 5000 3000 2000 4000, the two oldest are left out

    def test_unlike_waits_are_never_mixed(self) -> None:
        self.add(1000)
        for other in ({"game": HOLLOW}, {"loaded": False}, {"model": "qwen3.5:4b"}, {"base": "http://192.168.1.5:11434"}):
            with self.subTest(other=other):
                self.assertIsNone(self.usual(**other))
        self.add(24500, game=HOLLOW)
        self.assertEqual(self.usual(), 1000)
        self.assertEqual(self.usual(game=HOLLOW), 24500)

    def test_each_game_has_its_own_times(self) -> None:
        self.add(9000, game=HOLLOW)
        self.assertIsNone(self.usual(game="God of War"))  # a light game says nothing about a heavy one
        self.add(30000, game="God of War")
        self.assertEqual(self.usual(game="God of War"), 30000)
        self.assertEqual(self.usual(game=HOLLOW), 9000)

    def test_a_file_from_before_still_gives_its_times_with_no_game(self) -> None:
        row = {"at": 1, "kind": "quick", "first_ms": 4000, "load_ms": 5, "read_ms": None}
        sorts = {f"{MODEL}|{DECK}|game|loaded": [dict(row, first_ms=8000)], f"{MODEL}|{DECK}|no game|loaded": [row]}
        with open(os.path.join(self.folder, waits.WAITS_FILENAME), "w", encoding="utf-8") as handle:
            json.dump({"last": {"model": MODEL, "base": DECK}, "waits": sorts}, handle)
        self.assertEqual(self.usual(), 4000)
        self.assertEqual(waits.last_used(self.folder), (MODEL, DECK))
        self.assertIsNone(self.usual(game=HOLLOW))  # "game" was any game at all, so it speaks for none
        self.add(2000, game=HOLLOW)
        self.assertEqual(self.usual(game=HOLLOW), 2000)

    def test_a_name_without_a_tag_is_the_same_ai_as_its_latest(self) -> None:
        self.add(1000, model="llama3")
        self.assertEqual(self.usual(model="llama3:latest"), 1000)

    def test_ten_of_each_kind_are_kept(self) -> None:
        self.add(70000, kind="deep")
        for ms in range(1, 25):
            self.add(ms * 100)
        with open(os.path.join(self.folder, waits.WAITS_FILENAME), encoding="utf-8") as handle:
            [bucket] = json.load(handle)["waits"].values()
        self.assertEqual([r["first_ms"] for r in bucket if r["kind"] == "quick"], [ms * 100 for ms in range(15, 25)])
        self.assertEqual(len([r for r in bucket if r["kind"] == "deep"]), 1)  # many quick ones do not push it out

    def test_how_long_the_ai_usually_takes_to_load(self) -> None:
        self.assertIsNone(waits.usual_load_ms(self.folder, MODEL, DECK, ""))
        for load_ms in (6000, 7000, 8000):
            self.add(9000, loaded=False, load_ms=load_ms)
        self.add(1000, loaded=True, load_ms=5)
        self.assertEqual(waits.usual_load_ms(self.folder, MODEL, DECK, ""), 7000)

    def test_a_damaged_file_gives_no_time_and_is_replaced(self) -> None:
        path = os.path.join(self.folder, waits.WAITS_FILENAME)
        for damaged in ("{not json", "[1, 2]", '{"waits": {"a": 3}, "last": 7}',
                        '{"waits": {"%s": [{"first_ms": "soon"}, 4]}}' % waits.bucket_key(MODEL, DECK, "", True)):
            with self.subTest(damaged=damaged):
                with open(path, "w", encoding="utf-8") as handle:
                    handle.write(damaged)
                self.assertIsNone(self.usual())
                self.assertIsNone(waits.last_used(self.folder))
                self.add(1000)
                self.assertEqual(self.usual(), 1000)
                os.remove(path)

    def test_no_folder_saves_nothing_and_says_so(self) -> None:
        self.assertFalse(waits.add_wait("", model=MODEL, base=DECK, game="", loaded=True, kind="quick",
                                        first_ms=1))

    def test_clear_all_data_removes_the_file(self) -> None:
        self.add(1000)
        wipe_settings_dir_contents(self.folder, type("Log", (), {"warning": lambda *a: None})())
        self.assertFalse(os.path.exists(os.path.join(self.folder, waits.WAITS_FILENAME)))
        self.assertIsNone(self.usual())


class TheKinds(unittest.TestCase):
    def test_which_kind_an_answer_is(self) -> None:
        for mode, think, kind in (
            ("speed", False, "quick"), ("speed", "off", "quick"), ("strategy", False, "steps"),
            ("expert", False, "deep"), ("speed", True, "deep"), ("strategy", "medium", "deep"),
        ):
            with self.subTest(mode=mode, think=think):
                self.assertEqual(waits.answer_kind(mode, think), kind)


class OllamaList(BaseHTTPRequestHandler):
    """A stand-in for Ollama's list of loaded models, and nothing else."""

    loaded: list[str] = []

    def do_GET(self) -> None:  # noqa: N802
        body = json.dumps({"models": [{"name": name} for name in self.loaded]}).encode()
        self.send_response(200 if self.path == "/api/ps" else 404)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args: Any) -> None:
        pass


class IsTheAiLoaded(unittest.TestCase):
    def test_it_reads_what_the_ai_says_is_loaded(self) -> None:
        server = HTTPServer(("127.0.0.1", 0), OllamaList)
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        base = f"http://127.0.0.1:{server.server_port}"
        OllamaList.loaded = []
        self.assertIs(waits.model_is_loaded(base, MODEL), False)
        OllamaList.loaded = [MODEL, "llama3:latest"]
        self.assertIs(waits.model_is_loaded(base, MODEL), True)
        self.assertIs(waits.model_is_loaded(base, "llama3"), True)

    def test_an_ai_that_cannot_be_asked_is_neither(self) -> None:
        # A port this test has just let go of: nothing listens there.
        with socket.socket() as free:
            free.bind(("127.0.0.1", 0))
            port = free.getsockname()[1]
        self.assertIsNone(waits.model_is_loaded(f"http://127.0.0.1:{port}", MODEL, timeout=5))


if __name__ == "__main__":
    unittest.main()
