"""The check behind a finished answer: was that question a wish about one of bonsAI's settings?

Level: the plugin's own two methods the screen calls, against a small stand-in for Ollama on a free port of this PC:
what reaches it, what comes back to the screen, and whether a Stop, the next question or a game really lets go of the
connection.
"""
from __future__ import annotations

import asyncio
import json
import select
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from unittest.mock import AsyncMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask.background_request_state import new_background_state  # noqa: E402
from backend.ollama import ollama_game_unload, ollama_keep_alive_rule, token_accounting_service  # noqa: E402
from backend.settings import settings_wish_look  # noqa: E402
from main import Plugin  # noqa: E402
from no_ai_here import stand_in_for_side_questions  # noqa: E402

_MODEL = "gemma4:e2b-it-qat"
# Kept before any test stands in for it: here the loaded models are read for real, from the stand-in below.
_READ_LOADED = token_accounting_service._read_loaded_windows
_WISH = "make the letters bigger"


class FakeOllama:
    """Answers /api/ps and /api/chat. With `hang` set, a chat request is read and then never answered."""

    def __init__(self) -> None:
        self.loaded = [{"name": _MODEL, "context_length": 4096}]
        self.reply = "Text size = Large"
        self.status = 200
        self.hang = False
        self.asked: list[dict] = []
        self.got_chat = threading.Event()
        self.client_gone = threading.Event()
        fake = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, *_args):
                pass

            def _send(self, code, body):
                data = json.dumps(body).encode()
                self.send_response(code)
                self.send_header("Content-Length", str(len(data)))
                self.end_headers()
                self.wfile.write(data)

            def do_GET(self):
                self._send(200, {"models": fake.loaded})

            def do_POST(self):
                body = self.rfile.read(int(self.headers["Content-Length"]))
                if self.path != "/api/chat":
                    return self._send(404, {})
                fake.asked.append(json.loads(body))
                fake.got_chat.set()
                if fake.hang:
                    for _ in range(100):  # until the plugin lets go of the connection
                        ready, _w, _x = select.select([self.connection], [], [], 0.1)
                        if ready:
                            fake.client_gone.set()
                            break
                    self.close_connection = True
                    return
                self._send(fake.status, {"message": {"content": fake.reply}})

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.address = f"127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, daemon=True).start()

    def close(self) -> None:
        self.server.shutdown()
        self.server.server_close()


class _Base(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        stand_in_for_side_questions(self)
        real = patch.object(token_accounting_service, "_read_loaded_windows", _READ_LOADED)
        real.start()
        self.addCleanup(real.stop)
        ollama_keep_alive_rule.note_game_running(False)
        self.ai = FakeOllama()
        self.addCleanup(self.ai.close)
        self.addCleanup(settings_wish_look.stop_settings_wish)
        self.plugin = Plugin()
        self.finished(_WISH)

    def finished(self, question: str, **over) -> None:
        self.plugin._background_state = {
            **new_background_state(),
            "status": "completed",
            "success": True,
            "request_id": 7,
            "question": question,
            "model": _MODEL,
            **over,
        }

    async def check(self, request_id=7):
        return await self.plugin.check_settings_wish(request_id, self.ai.address)


class WhatIsAsked(_Base):
    async def test_a_finished_wish_is_asked_the_measured_way_of_the_loaded_model(self):
        self.ai.loaded = [{"name": _MODEL, "context_length": 8192}]
        self.assertEqual(await self.check(), {"wish": {"kind": "change", "setting": "textSize", "value": "Large"}})
        (body,) = self.ai.asked
        self.assertEqual(body["model"], _MODEL)
        self.assertEqual(body["options"], {"temperature": 0, "seed": 1, "num_predict": 14, "num_ctx": 8192})
        self.assertIs(body["stream"], False)
        self.assertIs(body["think"], False)
        self.assertEqual(body["keep_alive"], "5m")
        self.assertEqual(body["messages"][-1]["content"], f"Game being played: none\nTyped: {_WISH}")

    async def test_beside_a_game_the_ai_is_held_no_longer_than_a_question_holds_it(self):
        ollama_keep_alive_rule.note_game_running(True)
        self.addCleanup(ollama_keep_alive_rule.note_game_running, False)
        self.finished(_WISH, app_id="1145360", app_name="Hades")
        await self.check()
        self.assertEqual(self.ai.asked[0]["keep_alive"], "1m")
        self.assertIn("Game being played: Hades\n", self.ai.asked[0]["messages"][-1]["content"])

    async def test_no_model_is_loaded_for_it(self):
        for loaded in ([], [{"name": "nomic-embed-text:latest", "context_length": 2048}], [{"name": _MODEL}]):
            self.ai.loaded = loaded
            self.assertEqual(await self.check(), {"wish": None})
        self.assertEqual(self.ai.asked, [])

    async def test_only_a_finished_answer_to_that_very_question(self):
        for over in (
            {"status": "pending", "success": None},
            {"status": "cancelled", "success": False},
            {"status": "failed", "success": False},
            {"model": None},
            {"kind": "sum_up"},
            {"low_memory": {"available_mb": 1}},
            {"rest_missing": {"why": "broke off"}},
        ):
            self.finished(_WISH, **over)
            self.assertEqual(await self.check(), {"wish": None}, over)
        self.finished(_WISH)
        self.assertEqual(await self.check(request_id=6), {"wish": None})
        self.assertEqual(await self.check(request_id=None), {"wish": None})
        self.assertEqual(self.ai.asked, [])

    async def test_a_game_question_and_a_crash_question_are_not_asked_about(self):
        self.finished("which way now")
        await self.check()
        self.finished("the screen goes black when i open the settings", app_id="1145360")
        await self.check()
        self.assertEqual(self.ai.asked, [])

    async def test_an_https_address_is_never_asked(self):
        self.assertEqual(await self.plugin.check_settings_wish(7, "https://" + self.ai.address), {"wish": None})
        self.assertEqual(self.ai.asked, [])

    async def test_a_reply_that_names_nothing_gives_nothing(self):
        self.ai.reply = "GAME"
        self.assertEqual(await self.check(), {"wish": None})

    async def test_a_failed_check_shows_nothing_and_goes_to_the_log(self):
        self.ai.status = 500
        with patch.object(settings_wish_look, "logger") as log:
            self.assertEqual(await self.check(), {"wish": None})
        self.assertIn("settings wish", log.error.call_args.args[0])


class ItNeverGetsInTheWay(_Base):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.ai.hang = True
        self.running = asyncio.create_task(self.check())
        self.assertTrue(await asyncio.to_thread(self.ai.got_chat.wait, 5))

    async def assert_let_go(self) -> None:
        started = time.monotonic()
        self.assertEqual(await asyncio.wait_for(self.running, 3), {"wish": None})
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")
        self.assertLess(time.monotonic() - started, 2)

    async def test_the_screens_own_stop(self):
        self.assertEqual(await self.plugin.stop_settings_wish(), {"ok": True})
        await self.assert_let_go()

    async def test_the_next_question(self):
        await self.plugin.start_background_game_ai({"question": "bonsai:shortcut-setup-deck", "PcIp": self.ai.address})
        await self.assert_let_go()

    async def test_stop(self):
        await self.plugin.abort_background_game_ai()
        await self.assert_let_go()

    async def test_sum_up_this_chat(self):
        await self.plugin.sum_up_chat_slot("", self.ai.address)
        await self.assert_let_go()

    async def test_a_game_that_starts(self):
        self.addCleanup(ollama_keep_alive_rule.note_game_running, False)
        with patch.object(ollama_game_unload, "_wait_task", new=AsyncMock()):
            await self.plugin.note_ollama_game_session("1145360", True, True)
        await self.assert_let_go()

    async def test_a_game_that_ends_is_no_reason_to_stop(self):
        await self.plugin.note_ollama_game_session("1145360", False, False)
        self.assertFalse(await asyncio.to_thread(self.ai.client_gone.wait, 0.3))
        settings_wish_look.stop_settings_wish()
        await self.assert_let_go()

    async def test_letting_the_ai_go(self):
        await ollama_game_unload._unload_all([], "button")
        await self.assert_let_go()

    async def test_clearing_the_chat(self):
        await self.plugin.forget_background_game_ai()
        await self.assert_let_go()

    async def test_a_second_check_ends_the_first(self):
        second = asyncio.create_task(self.check())
        self.assertEqual(await asyncio.wait_for(self.running, 3), {"wish": None})
        settings_wish_look.stop_settings_wish()
        await asyncio.wait_for(second, 3)


if __name__ == "__main__":
    unittest.main()
