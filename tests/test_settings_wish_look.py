"""The look before an answer: was the typed question a wish about one of bonsAI's settings?

Level: the plugin's own background Ask, against a small stand-in for Ollama on a free port of this PC: what reaches
it, what the screen's status poll reads, what stands in the chat's file afterwards, and whether a Stop lets go.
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

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.ask import answer_wait_times, ollama_ask_service  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.ollama import ollama_game_unload, ollama_keep_alive_rule, token_accounting_service  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402
from backend.ollama.graphics_memory import GraphicsReading  # noqa: E402
from backend.settings import settings_wish_look  # noqa: E402
from backend.settings.settings_wish import wish_messages  # noqa: E402
from main import Plugin  # noqa: E402

MODEL = "gemma4:e2b-it-qat"
WISH = "make the letters bigger please, i cannot read them"
OFFERS = {"textSize": ["where", "tiny", "small", "large"], "answerLanguage": ["where", "german"]}
LARGE = {"kind": "change", "setting": "textSize", "value": "Large"}
ANSWER = "Hit the weak spot."


class FakeOllama:
    """The server: it says what is loaded, answers the look (not streamed) and the answer (streamed).

    With ``loaded`` False a chat request waits for ``load`` to be set, as a model loading would."""

    def __init__(self) -> None:
        self.loaded = True
        self.load = threading.Event()
        self.names = "Text size = Large"
        self.look_status = 200
        self.look_hangs = False
        self.answer_hangs = False
        self.looks: list[dict] = []
        self.answers: list[dict] = []
        self.got_look = threading.Event()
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

            def _wait_while(self, waiting) -> bool:
                """False when the plugin let go of the connection meanwhile."""
                for _ in range(100):
                    if not waiting():
                        return True
                    ready, _w, _x = select.select([self.connection], [], [], 0.05)
                    if ready:
                        fake.client_gone.set()
                        self.close_connection = True
                        return False
                return True

            def do_GET(self):
                if self.path == "/api/ps":
                    there = [{"name": MODEL, "context_length": 16384, "size": 10}] if fake.loaded else []
                    return self._send(200, {"models": there})
                if self.path == "/api/tags":
                    return self._send(200, {"models": [{"name": MODEL, "details": {"context_length": 131072}}]})
                return self._send(200, {"version": "0.40.0"})

            def do_POST(self):
                body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
                if self.path != "/api/chat":
                    return self._send(404, {})
                look = body.get("stream") is False
                (fake.looks if look else fake.answers).append(body)
                if look:
                    fake.got_look.set()
                woke = not fake.loaded
                if woke:
                    if not self._wait_while(lambda: not fake.load.is_set()):
                        return
                    fake.loaded = True
                load_ns = 6_000_000_000 if woke else 4_000_000
                if not self._wait_while(lambda: fake.look_hangs if look else fake.answer_hangs):
                    return
                if look:
                    return self._send(fake.look_status, {"message": {"content": fake.names}, "load_duration": load_ns})
                self.send_response(200)
                self.end_headers()
                done = {"done": True, "done_reason": "stop", "load_duration": load_ns}
                for piece in ({"message": {"content": ANSWER}}, done):
                    self.wfile.write((json.dumps(piece) + "\n").encode())
                    self.wfile.flush()

        self.server = ThreadingHTTPServer(("127.0.0.1", 0), Handler)
        self.server.daemon_threads = True
        self.address = f"127.0.0.1:{self.server.server_address[1]}"
        threading.Thread(target=self.server.serve_forever, kwargs={"poll_interval": 0.02}, daemon=True).start()

    def close(self) -> None:
        self.look_hangs = self.answer_hangs = False
        self.load.set()
        self.server.shutdown()
        self.server.server_close()


class _Base(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings({})
        ollama_keep_alive_rule.note_game_running(False)
        kb_followup_memory.forget()
        for reset in (guard.reset_for_tests, token_accounting_service.reset_token_accounting):
            reset()
            self.addCleanup(reset)
        self.ai = FakeOllama()
        self.addCleanup(self.ai.close)
        self.addCleanup(settings_wish_look.stop_settings_wish)
        for target in (
            patch.object(Plugin, "_chat_slots_settings_dir", return_value=self.settings_dir),
            patch("main.spawn_ollama_stop_thread"),
            patch.object(guard, "read_available_mb", return_value=12000),
            patch.object(guard, "read_graphics_memory", return_value=GraphicsReading()),
        ):
            target.start()
            self.addCleanup(target.stop)

    def chat_with_a_turn(self) -> str:
        chat = chat_slot_service.create_slot(self.settings_dir, label="chat")["id"]
        chat_slot_service.append_turn(self.settings_dir, chat, role="user", text="where is the boss")
        chat_slot_service.append_turn(self.settings_dir, chat, role="assistant", text="In the cave.")
        return chat

    async def chat_made_for(self, question: str) -> str:
        reply = await self.plugin.create_chat_slot({"first_question": question})
        return reply["slot"]["id"]

    def slot(self, chat: str):
        return chat_slot_service.load_slot(self.settings_dir, chat)

    def said(self, chat: str) -> list[str]:
        return [turn["text"] for turn in self.slot(chat)["turns"]]

    async def press(self, chat: str, question: str = WISH, offers=OFFERS, **payload) -> dict:
        body = {"question": question, "PcIp": self.ai.address, "ask_mode": "speed", "chat_slot_id": chat, **payload}
        if offers is not None:
            body["setting_offers"] = offers
        return await self.plugin.start_background_game_ai(body)

    async def finished(self) -> dict:
        await asyncio.wait_for(self.plugin._background_task, 8)
        return await self.plugin.get_background_game_ai_status()

    async def ask(self, chat: str, question: str = WISH, offers=OFFERS, **payload) -> dict:
        self.assertTrue((await self.press(chat, question, offers, **payload))["accepted"])
        return await self.finished()

    async def until(self, true) -> None:
        for _ in range(200):
            if await true():
                return
            await asyncio.sleep(0.02)
        self.fail("never happened")


class AnOfferIsFound(_Base):
    async def test_no_answer_is_written_and_the_chat_keeps_nothing_of_it(self):
        chat = self.chat_with_a_turn()
        before = self.slot(chat)
        order_before = [row["id"] for row in chat_slot_service.list_slot_summaries(self.settings_dir)]
        done = await self.ask(chat)
        self.assertEqual(done["status"], "setting_offer")
        self.assertEqual(done["setting_offer"], {"wish": LARGE, "chat_id": chat, "chat_gone": False})
        self.assertEqual((done["question"], done["chat_slot_id"], done["response"]), (WISH, chat, ""))
        self.assertEqual(self.ai.answers, [])
        self.assertEqual(self.slot(chat), before)
        self.assertEqual([row["id"] for row in chat_slot_service.list_slot_summaries(self.settings_dir)], order_before)

    async def test_the_measured_question_is_asked_with_the_room_and_keep_alive_of_an_answer(self):
        await self.ask(self.chat_with_a_turn())
        (look,) = self.ai.looks
        self.assertEqual(look["messages"], wish_messages(WISH, ""))
        self.assertEqual(look["options"], {"temperature": 0, "seed": 1, "num_predict": 14, "num_ctx": 16384})
        self.assertEqual((look["model"], look["think"], look["keep_alive"]), (MODEL, False, "5m"))

    async def test_a_chat_made_only_for_this_question_is_not_left_behind(self):
        chat = await self.chat_made_for(WISH)
        done = await self.ask(chat)
        self.assertEqual(done["setting_offer"], {"wish": LARGE, "chat_id": chat, "chat_gone": True})
        self.assertIsNone(done["chat_slot_id"])
        self.assertIsNone(self.slot(chat))
        self.assertEqual(chat_slot_service.list_slot_summaries(self.settings_dir), [])

    async def test_a_new_chat_the_screen_named_for_the_question_it_holds_at_the_limit_goes_too(self):
        chat = (await self.plugin.create_chat_slot({"label": "New chat"}))["slot"]["id"]
        self.assertTrue((await self.ask(chat))["setting_offer"]["chat_gone"])
        self.assertIsNone(self.slot(chat))

    async def test_a_chat_that_was_there_before_is_never_deleted_even_empty(self):
        chat = chat_slot_service.create_slot(self.settings_dir, label="New chat")["id"]
        done = await self.ask(chat)
        self.assertFalse(done["setting_offer"]["chat_gone"])
        self.assertEqual((self.slot(chat)["label"], self.said(chat)), ("New chat", []))

    async def test_a_chat_made_for_an_earlier_question_is_not_deleted_for_a_later_one(self):
        chat = await self.chat_made_for("something else")
        self.assertFalse((await self.ask(chat))["setting_offer"]["chat_gone"])
        self.assertIsNotNone(self.slot(chat))

    async def test_a_full_chat_gets_its_oldest_turn_back(self):
        chat = self.chat_with_a_turn()
        slot = self.slot(chat)
        slot["turns"] = [
            {**slot["turns"][i % 2], "id": str(i), "text": f"turn {i}"} for i in range(chat_slot_service.MAX_TURNS_PER_SLOT)
        ]
        chat_slot_service.save_slot(self.settings_dir, slot)
        before = self.slot(chat)
        await self.ask(chat)
        self.assertEqual(self.slot(chat), before)

    async def test_where_is_it_is_an_offer_too(self):
        self.ai.names = "WHERE = Answer language"
        done = await self.ask(self.chat_with_a_turn(), "where do i change the language you answer in")
        self.assertEqual(done["setting_offer"]["wish"], {"kind": "where", "setting": "answerLanguage"})

    async def test_what_the_notes_search_remembered_for_the_question_is_forgotten_again(self):
        chat = self.chat_with_a_turn()
        kb_followup_memory.remember(app_id="1", app_name="", text_resolved_title="", subject="Old boss", chat_id=chat)
        real = settings_wish_look.look_before_the_answer

        async def remembers_then_looks(*args, **kwargs):
            kb_followup_memory.remember(app_id="1", app_name="", text_resolved_title="", subject="New", chat_id=chat)
            return await real(*args, **kwargs)

        with patch.object(ollama_ask_service, "look_before_the_answer", remembers_then_looks):
            await self.ask(chat)
        self.assertEqual(kb_followup_memory.snapshot(chat)["subject"], "Old boss")


class AnOfferThatIsOver(_Base):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.chat = self.chat_with_a_turn()
        self.done = await self.ask(self.chat)

    async def status(self) -> str:
        return (await self.plugin.get_background_game_ai_status())["status"]

    async def test_the_screen_ends_it_by_its_number_and_no_other(self):
        self.assertEqual(await self.plugin.end_setting_offer(self.done["request_id"] + 1), {"ok": True})
        self.assertEqual(await self.status(), "setting_offer")
        await self.plugin.end_setting_offer(self.done["request_id"])
        self.assertEqual(await self.status(), "idle")

    async def test_stop_and_the_x_end_it_and_hand_back_what_it_was(self):
        reply = await self.plugin.abort_background_game_ai()
        self.assertEqual(reply["offer_ended"]["question"], WISH)
        self.assertEqual(reply["offer_ended"]["setting_offer"], self.done["setting_offer"])
        self.assertEqual(await self.status(), "idle")
        self.assertEqual(self.said(self.chat)[-1], "In the cave.")  # no "Request cancelled." turn
        self.assertEqual(await self.plugin.abort_background_game_ai(), {"ok": True})

    async def test_clearing_the_session_ends_it(self):
        await self.plugin.forget_background_game_ai()
        self.assertEqual(await self.status(), "idle")

    async def test_ending_it_never_touches_a_question_being_answered(self):
        self.ai.look_hangs = True
        await self.press(self.chat)
        await self.plugin.end_setting_offer(self.plugin._background_state["request_id"])
        self.assertEqual(await self.status(), "pending")
        self.ai.look_hangs = False
        await self.finished()


class TakingTheQuestionOutAgain(_Base):
    async def looked_at_with(self, chat: str, target: str) -> dict:
        """The offer is found while ``target`` of the chat store fails."""
        self.ai.look_hangs = True
        await self.press(chat)
        self.assertTrue(await asyncio.to_thread(self.ai.got_look.wait, 5))
        with patch.object(chat_slot_service, target, side_effect=OSError(28, "No space left on device")):
            self.ai.look_hangs = False
            return await self.finished()

    async def test_a_chat_that_cannot_be_written_says_so_with_the_real_error(self):
        chat = self.chat_with_a_turn()
        done = await self.looked_at_with(chat, "save_slot")
        self.assertEqual((done["status"], done["setting_offer"]["chat_gone"]), ("setting_offer", False))
        self.assertIn("No space left", done["save_error"])
        self.assertEqual(self.said(chat)[-1], WISH)

    async def test_a_chat_deleted_but_still_in_the_list_is_called_gone(self):
        chat = await self.chat_made_for(WISH)
        done = await self.looked_at_with(chat, "save_index")
        self.assertIsNone(self.slot(chat))
        self.assertEqual((done["setting_offer"]["chat_gone"], done["chat_slot_id"]), (True, None))
        self.assertIn("No space left", done["save_error"])

    async def test_two_chats_of_the_same_second_keep_their_places(self):
        with patch.object(chat_slot_service.time, "time", return_value=1000):
            first, _second = self.chat_with_a_turn(), self.chat_with_a_turn()
            before = chat_slot_service.list_slot_summaries(self.settings_dir)
            for chat in (first, _second):
                await self.ask(chat)
                self.assertEqual(chat_slot_service.list_slot_summaries(self.settings_dir), before)


class TheTimeLimit(_Base):
    """Look and answer share one time limit: a load the look waited for is not waited for again."""

    async def limit_of_the_answer(self) -> float:
        seen: list[float] = []
        real = ollama_ask_service.post_ollama_chat

        def keeps(url, model, messages, limit, *args, **kwargs):
            seen.append(limit)
            return real(url, model, messages, limit, *args, **kwargs)

        with patch.object(ollama_ask_service, "post_ollama_chat", keeps):
            await self.ask(self.chat_with_a_turn())
        return seen[0]

    async def whole_limit(self) -> float:
        self.ai.names = "GAME"
        return await self.limit_of_the_answer()

    async def test_a_look_that_had_to_load_is_taken_off_the_answers_limit(self):
        whole = await self.whole_limit()
        self.ai.loaded = False
        asyncio.get_running_loop().call_later(1.2, self.ai.load.set)
        left = await self.limit_of_the_answer()
        self.assertLess(left, whole)
        self.assertGreater(left, whole - 10)

    async def test_a_look_with_the_model_loaded_changes_nothing(self):
        whole = await self.whole_limit()
        self.assertEqual(await self.limit_of_the_answer(), whole)

    async def test_only_the_model_the_look_waited_for_gets_the_shorter_limit(self):
        real = ollama_ask_service.resolve_ask_model_routing
        seen: list[tuple[str, float]] = []

        def two_models(**kwargs):
            first, *rest = real(**kwargs)
            return ([*first, "another:4b"], *rest)

        def first_is_not_there(url, model, messages, limit, *args, **kwargs):
            seen.append((model, limit))
            if model == MODEL:
                return {"success": False, "status": 404, "body": "model not found", "response": "not found"}
            return {"success": True, "response": ANSWER, "model": model}

        self.ai.names, self.ai.loaded = "GAME", False
        asyncio.get_running_loop().call_later(1.2, self.ai.load.set)
        with patch.object(ollama_ask_service, "resolve_ask_model_routing", two_models), patch.object(
            ollama_ask_service, "post_ollama_chat", first_is_not_there
        ):
            done = await self.ask(self.chat_with_a_turn())
        self.assertEqual(done["status"], "completed")
        (first, short), (second, whole) = seen
        self.assertEqual((first, second), (MODEL, "another:4b"))
        self.assertGreaterEqual(whole - short, 1)

    def test_never_under_ten_seconds_and_never_more_than_it_was(self):
        left = settings_wish_look._time_left
        self.assertEqual((left(180, 180.4), left(180, 30.0), left(5, 4.0), left(180, 0.0)), (10, 150, 5, 180))


class TheAiIsNotLoaded(_Base):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.ai.loaded = False

    async def stage(self) -> str | None:
        status = await self.plugin.get_background_game_ai_status()
        return (status.get("wait") or {}).get("stage")

    async def test_the_waiting_line_says_waking_and_the_look_loads_it_with_the_answers_room(self):
        await self.press(self.chat_with_a_turn())

        async def waking() -> bool:
            return await self.stage() == "waking"

        await self.until(waking)
        self.ai.load.set()
        self.assertEqual((await self.finished())["status"], "setting_offer")
        self.assertEqual(self.ai.looks[0]["options"]["num_ctx"], 16384)
        self.assertEqual(self.ai.answers, [])

    async def test_the_load_is_filed_once_with_the_answer_as_a_load(self):
        self.ai.names = "GAME"
        self.ai.load.set()
        with patch.object(answer_wait_times, "add_wait") as filed, patch(
            "backend.ask.ollama_loading_line.add_wait", filed
        ):
            done = await self.ask(self.chat_with_a_turn())
        self.assertEqual(done["status"], "completed")
        (call,) = filed.call_args_list
        self.assertEqual((call.kwargs["loaded"], call.kwargs["load_ms"]), (False, 6000))

    async def test_stop_while_it_loads_lets_go_at_once_and_writes_no_answer(self):
        chat = self.chat_with_a_turn()
        await self.press(chat)
        self.assertTrue(await asyncio.to_thread(self.ai.got_look.wait, 5))
        started = time.monotonic()
        await self.plugin.abort_background_game_ai()
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")
        self.assertLess(time.monotonic() - started, 2)
        status = await self.plugin.get_background_game_ai_status()
        self.assertEqual(status["status"], "cancelled")
        self.assertEqual(self.said(chat)[-2:], [WISH, "Request cancelled."])  # as every Stop before any words
        await asyncio.sleep(0.2)
        self.assertEqual(self.ai.answers, [])


class TheAnswerComesAsAlways(_Base):
    async def answer_without_a_look(self) -> dict:
        await self.ask(self.chat_with_a_turn(), offers=None)
        self.assertEqual(self.ai.looks, [])
        token_accounting_service.reset_token_accounting()
        return self.ai.answers.pop()

    async def test_nothing_found_and_the_request_to_the_ai_is_the_same_letter_for_letter(self):
        plain = await self.answer_without_a_look()
        self.ai.names = "GAME"
        chat = self.chat_with_a_turn()
        done = await self.ask(chat)
        self.assertEqual((done["status"], done["response"]), ("completed", ANSWER))
        self.assertEqual(len(self.ai.looks), 1)
        self.assertEqual(self.ai.answers, [plain])
        self.assertEqual(self.said(chat)[-2:], [WISH, ANSWER])

    async def test_the_same_after_the_look_woke_the_ai(self):
        self.ai.load.set()
        self.ai.loaded = False
        plain = await self.answer_without_a_look()
        self.ai.loaded = False
        self.ai.names = "GAME"
        await self.ask(self.chat_with_a_turn())
        self.assertEqual(self.ai.answers, [plain])

    async def test_an_offer_the_screen_would_not_make_is_no_offer(self):
        chat = self.chat_with_a_turn()
        done = await self.ask(chat, offers={"textSize": ["where", "tiny"]})
        self.assertEqual((done["status"], len(self.ai.looks)), ("completed", 1))

    async def test_a_failed_look_goes_to_the_log_with_its_error_and_never_the_words(self):
        self.ai.look_status = 500
        with patch.object(settings_wish_look, "logger") as log:
            done = await self.ask(self.chat_with_a_turn())
        self.assertEqual((done["status"], done["response"]), ("completed", ANSWER))
        said = log.error.call_args.args[0] % log.error.call_args.args[1:]
        self.assertIn("500", said)
        self.assertNotIn("letters", str(log.mock_calls))

    async def test_a_look_that_takes_too_long_is_given_up(self):
        self.ai.look_hangs = True
        with patch.object(settings_wish_look, "_LOADED_SECONDS", 0.3), patch.object(settings_wish_look, "logger") as log:
            done = await self.ask(self.chat_with_a_turn())
        self.assertEqual((done["status"], done["response"]), ("completed", ANSWER))
        self.assertTrue(log.error.called)

    async def test_no_look_without_the_field_or_with_a_bad_one(self):
        for offers in (None, {}, [], "textSize", {"textSize": "large"}, {"textSize": [1]}, {"nothing": ["large"]},
                       {"textSize": ["large"] * 500}, {"textSize": ["x" * 80]}):
            done = await self.ask(self.chat_with_a_turn(), offers=offers)
            self.assertEqual(done["status"], "completed", offers)
        self.assertEqual(self.ai.looks, [])

    async def test_no_look_for_a_game_question_a_crash_question_or_a_suggested_reply(self):
        await self.ask(self.chat_with_a_turn(), "which way now")
        await self.ask(
            self.chat_with_a_turn(), "the screen goes black when i open the settings", appId="1145360", appName="Hades"
        )
        await self.ask(
            self.chat_with_a_turn(),
            reply_followup={"chip_id": "too_long", "parent_question": "q", "parent_answer": "a"},
        )
        self.assertEqual(self.ai.looks, [])

    async def test_no_look_with_a_picture(self):
        self._write_settings({"capabilities": {"media_library_access": True}})
        await self.press(self.chat_with_a_turn(), attachments=[{"path": "/nowhere/shot.jpg"}])
        await self.finished()
        self.assertEqual(self.ai.looks, [])

    async def test_the_low_memory_warning_comes_first(self):
        async def short(_base, _model, _diagnostics, extras):
            return {"success": False, "response": "Not enough memory.", "low_memory": None, **extras}

        with patch.object(ollama_ask_service, "ask_memory_warning", short):
            done = await self.ask(self.chat_with_a_turn())
        self.assertEqual(done["response"], "Not enough memory.")
        self.assertEqual(self.ai.looks, [])


class WhileItLooks(_Base):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        self.ai.look_hangs = True
        self.addAsyncCleanup(self.over)

    async def over(self) -> None:
        """The question's run writes its end into the chat: the folder may go only after that."""
        settings_wish_look.stop_settings_wish()
        if self.plugin._background_task is not None:
            await asyncio.wait([self.plugin._background_task], timeout=5)

    async def looking(self, chat: str) -> None:
        await self.press(chat)
        self.assertTrue(await asyncio.to_thread(self.ai.got_look.wait, 5))

    async def test_stop_ends_it_at_once(self):
        chat = self.chat_with_a_turn()
        await self.looking(chat)
        await self.plugin.abort_background_game_ai()
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")
        self.assertEqual((await self.plugin.get_background_game_ai_status())["status"], "cancelled")
        self.assertEqual(self.said(chat)[-2:], [WISH, "Request cancelled."])
        self.assertEqual(self.ai.answers, [])

    async def test_a_second_press_is_turned_away_and_the_look_goes_on(self):
        chat = self.chat_with_a_turn()
        await self.looking(chat)
        again = await self.press(chat, "and a second question")
        self.assertEqual(again["status"], "busy")
        self.assertFalse(self.ai.client_gone.wait(0.2))
        self.ai.look_hangs = False
        done = await self.finished()
        self.assertEqual((done["status"], done["question"]), ("setting_offer", WISH))

    async def test_clearing_the_session_lets_go(self):
        chat = self.chat_with_a_turn()
        await self.looking(chat)
        await self.plugin.forget_background_game_ai()
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")
        self.assertEqual((await self.plugin.get_background_game_ai_status())["status"], "idle")

    async def test_unloading_the_plugin_lets_go(self):
        await self.looking(self.chat_with_a_turn())
        await self.plugin._unload()
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")

    async def test_a_game_that_starts_leaves_it_alone_as_it_leaves_an_answer_being_written(self):
        await self.looking(self.chat_with_a_turn())
        self.addCleanup(ollama_keep_alive_rule.note_game_running, False)
        with patch.object(ollama_game_unload, "_wait_task", new=AsyncMock()):
            await self.plugin.note_ollama_game_session("1145360", True, True)
        self.assertFalse(await asyncio.to_thread(self.ai.client_gone.wait, 0.3))

    async def test_a_deleted_chat_stays_deleted(self):
        chat = await self.chat_made_for(WISH)
        await self.looking(chat)
        await self.plugin.delete_chat_slot(chat)
        self.assertTrue(await asyncio.to_thread(self.ai.client_gone.wait, 2), "the connection is still open")
        self.assertIsNone(self.slot(chat))

    async def test_a_chat_renamed_meanwhile_keeps_its_name_and_stays(self):
        chat = await self.chat_made_for(WISH)
        await self.looking(chat)
        await self.plugin.rename_chat_slot({"slot_id": chat, "label": "Mine"})
        self.ai.look_hangs = False
        self.assertFalse((await self.finished())["setting_offer"]["chat_gone"])
        self.assertEqual((self.slot(chat)["label"], self.said(chat)), ("Mine", []))


if __name__ == "__main__":
    unittest.main()
