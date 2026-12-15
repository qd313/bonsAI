"""Title: A stopped or broken-off answer gets the same risky-advice warning a finished one gets

Purpose: Ask a real question with a fake model whose words advise deleting the save data with no backup
step, then press Stop (or let a later part fail) and read what a person is left with: the answer on
screen and the saved chat. A finished answer with those words carries the plugin's safety warning; the
kept words of a stopped or broken-off one must carry the very same warning in the very same place.
Used for: plan 111, row P111-GUARD-ON-PARTIAL.
Solves: The check ran only on a finished answer, so risky advice in an answer the person stopped, or whose
later part failed, stood on screen and in the saved chat with no warning.
Does not: Draw the warning (it is part of the answer's text, as for a finished answer).

How it works: the background Ask runs whole (the harness of test_auto_mode_join.py) with only the HTTP
reply faked. A held reply streams its words and then waits until the plugin's own abort flag is set,
which is what the Stop button does, and `abort_background_game_ai` is the real Stop.
"""

from __future__ import annotations

import asyncio
import threading
import time
from typing import Any
from unittest.mock import patch

from test_auto_mode_join import MODEL, _RealAskHarness  # noqa: E402  (also installs the stubs)
from test_late_part_failure_keeps_the_answer import FIRST, F, _line, _reply  # noqa: E402

from backend.answer.destructive_advice_guard import (  # noqa: E402
    append_destructive_advice_notice,
    check_destructive_advice,
)
from backend.ask import ollama_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402

QUESTION = "the game will not start anymore"
RISKY = "Close the game first. To fix it, delete your save data and start over. Then try again."
BACKED_UP = "Close the game first. Back up your saves, then delete your save data and start over."
HARMLESS = "Close the game first. Then open the settings and lower the shadows."
_REAL_POST = ollama_service.post_ollama_chat
NOTICE_MARK = "bonsAI safety check"


def _the_notice_a_finished_answer_gets(text: str) -> str:
    """What the finished-answer path appends to ``text``: its words, and where they go."""
    return append_destructive_advice_notice(text, check_destructive_advice(text))[len(text.rstrip()):]


def _held(text: str, stopped: Any):
    """A reply that writes ``text`` and then waits, as a model still writing does, until the Stop flag is set."""
    body = [_line(text[at:at + 7]) for at in range(0, len(text), 7)]

    class _Rsp:
        def read1(self, _n: int) -> bytes:
            if body:
                return body.pop(0)
            for _ in range(500):
                if stopped():
                    break
                time.sleep(0.01)
            return b""

        def close(self) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

    return _Rsp()


class AStoppedAnswerIsChecked(_RealAskHarness):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        for how in (
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=[MODEL]),
            patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
            patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = self.new_chat()

    async def _run(self, *replies: Any, press_after: str = "", question: str = QUESTION, chat: str = "") -> dict:
        """Ask with these replies in order; when ``press_after`` is given, press the real Stop once those
        words have arrived. The status the screen is left with."""
        waiting = list(replies)
        arrived = threading.Event()

        def fake_urlopen(*_a: Any, **_k: Any):
            return waiting.pop(0)

        def real_post(*args: Any, **kwargs: Any) -> dict[str, Any]:
            kwargs.update(choose_window=False, on_connection_opened=None)
            real = kwargs["on_delta"]

            def watch(text: str, *a: Any, **kw: Any) -> None:
                real(text, *a, **kw)
                if press_after and press_after in (kw.get("raw_text") or text):
                    arrived.set()

            kwargs["on_delta"] = watch
            return _REAL_POST(*args, **kwargs)

        with patch("backend.ask.ollama_service.urllib.request.urlopen", side_effect=fake_urlopen), patch(
            "backend.ask.ollama_ask_service.post_ollama_chat", side_effect=real_post
        ):
            payload = {"question": question, "PcIp": "127.0.0.1:11434", "ask_mode": "speed", "appId": "1234",
                       "appName": "Deep Rock Galactic: Survivor", "chat_slot_id": chat or self.chat}
            await self.plugin.start_background_game_ai(payload)
            if press_after:
                while not arrived.is_set():
                    await asyncio.sleep(0.01)
                await self.plugin.abort_background_game_ai()
            if self.plugin._background_task is not None:
                await self.plugin._background_task
            return await self.plugin.get_background_game_ai_status()

    def _stopped(self, text: str):
        return _held(text, lambda: self.plugin._abort_current_ollama_chat.is_set())

    async def test_a_stopped_answer_with_risky_advice_carries_the_finished_answers_warning(self) -> None:
        # The line the Deck check looks at: the answer on screen after Stop ends with the safety warning.
        done = await self._run(self._stopped(RISKY), press_after="try again")
        self.assertEqual(done["status"], "cancelled")
        shown = str(done["response"])
        self.assertEqual(shown, RISKY + _the_notice_a_finished_answer_gets(RISKY))
        self.assertEqual(shown.count(NOTICE_MARK), 1)
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"]), (shown, "stopped"))
        # The same words finished: one and the same answer, so one place and one wording for the warning.
        finished = await self._run(_reply(RISKY, "stop"), chat=self.new_chat())
        self.assertEqual(finished["status"], "completed")
        self.assertEqual(str(finished["response"]), shown)

    async def test_a_stop_before_the_risky_sentence_ends_and_a_backed_up_answer_get_no_warning(self) -> None:
        done = await self._run(self._stopped(RISKY[:RISKY.index("data")]), press_after="your save", chat=self.new_chat())
        self.assertIn("delete your save", str(done["response"]))
        self.assertNotIn(NOTICE_MARK, str(done["response"]))
        done = await self._run(self._stopped(BACKED_UP), press_after="start over", chat=self.new_chat())
        self.assertNotIn(NOTICE_MARK, str(done["response"]))

    async def test_an_ordinary_stopped_answer_is_unchanged_to_the_letter(self) -> None:
        done = await self._run(self._stopped(HARMLESS), press_after="shadows")
        self.assertEqual(done["status"], "cancelled")
        self.assertEqual(done["response"], HARMLESS)
        self.assertEqual(self.saved_answer(self.chat)["text"], HARMLESS)

    async def test_a_stop_in_a_later_part_checks_the_whole_kept_answer(self) -> None:
        second = " To fix it, delete your save data and start over. Then try"
        done = await self._run(_reply(FIRST, "length"), self._stopped(second), press_after="Then try")
        shown = str(done["response"])
        self.assertTrue(shown.startswith(FIRST), shown)
        self.assertEqual(shown.count(NOTICE_MARK), 1)
        self.assertTrue(shown.endswith(_the_notice_a_finished_answer_gets(shown[:shown.index("\n\n—")])), shown)
        self.assertEqual(self.saved_answer(self.chat)["text"], shown)

    async def test_a_later_part_that_fails_keeps_the_answer_and_checks_it(self) -> None:
        second = " To fix it, delete your save data and start over. Then try"
        done = await self._run(_reply(FIRST, "length"), _reply(second, TimeoutError()))
        self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", "too_slow"))
        shown = str(done["response"])
        kept = shown[:shown.index("\n\n—")]
        self.assertIn("delete your save data", kept)
        self.assertEqual(shown, kept + _the_notice_a_finished_answer_gets(kept))
        saved = self.saved_answer(self.chat)
        self.assertEqual((saved["text"], saved["outcome"], saved["rest_missing"]), (shown, "stopped", "too_slow"))

    async def test_a_later_part_that_fails_with_nothing_risky_is_unchanged(self) -> None:
        done = await self._run(_reply(FIRST, "length"), _reply(" Then wait for the guard and", TimeoutError()))
        self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", "too_slow"))
        self.assertEqual(done["response"], FIRST + " Then wait for the guard and")

    async def test_the_warning_stays_outside_a_cover_the_answer_was_cut_inside(self) -> None:
        cover = f"\n\nAfter that:\n{F}bonsai-spoiler\nThe boss is weak. Delete your save data and start over. Then try"
        done = await self._run(_reply(FIRST, "length"), _reply(cover, TimeoutError()))
        shown = str(done["response"])
        self.assertIn(NOTICE_MARK, shown)
        outside, hidden = strip_fenced_blocks(shown)
        self.assertEqual(hidden, 1, shown)
        self.assertIn(NOTICE_MARK, outside)
        self.assertNotIn("weak", outside)
        self.assertEqual(shown.count(F), 2, "one cover, opened and closed, the warning after it")
        self.assertTrue(shown.index(NOTICE_MARK) > shown.rindex(F))

    async def test_an_ending_answer_keeps_its_one_cover_and_the_warning_sits_outside_it(self) -> None:
        text = "The ending is sad. Delete your save data and start over for the good one. Then try"
        done = await self._run(self._stopped(text), press_after="Then try", question="How does Hollow Knight end?")
        shown = str(done["response"])
        outside, hidden = strip_fenced_blocks(shown)
        self.assertEqual(hidden, 1, shown)
        self.assertNotIn("sad", outside)
        self.assertIn(NOTICE_MARK, outside)
        self.assertEqual(shown.count(NOTICE_MARK), 1)

    async def test_the_warning_is_shown_once_and_a_finished_answer_after_it_carries_none_of_it(self) -> None:
        first = await self._run(self._stopped(RISKY), press_after="try again")
        self.assertEqual(str(first["response"]).count(NOTICE_MARK), 1)
        after = await self._run(_reply(HARMLESS, "stop"))
        self.assertEqual(after["status"], "completed")
        self.assertEqual(after["response"], HARMLESS)
        slot = [t for t in self.plugin_chat_turns() if t["role"] == "assistant"]
        self.assertEqual([t["text"].count(NOTICE_MARK) for t in slot], [1, 0])

    def plugin_chat_turns(self) -> list[dict[str, Any]]:
        from backend.chats.chat_slot_service import load_slot

        slot = load_slot(self.tmp, self.chat)
        assert slot is not None
        return slot["turns"]

    async def test_a_code_block_cut_open_does_not_swallow_the_warning(self) -> None:
        text = f"Run this:\n{F}bash\nrm -rf ~/.steam/steam/steamapps/compatdata/1234"
        done = await self._run(self._stopped(text), press_after="compatdata/1234")
        shown = str(done["response"])
        self.assertIn(NOTICE_MARK, shown)
        self.assertTrue(shown.index(NOTICE_MARK) > shown.rindex(F), "the warning is under the code, not in it")
        self.assertEqual(shown.count(F), 2)
