"""Title: Stop in a later piece of a long answer keeps what that piece had written

Purpose: Run a real question with a fake model that hits the length wall once (so the plugin asks it to
go on), press Stop while the second piece is being written, and read the answer a person is left with
(shown on screen and saved in the chat): the finished first piece plus what had arrived of the second,
with no "going on" cue, and no word of a cover or a choice block ever showing.
Used for: plan 111 (row P111-STOP-SECOND-PIECE, "Stop in a later piece lost what that piece wrote").
Solves: At the length wall the plugin clears the "going on" cue when Stop lands, and it cleared it by
handing the screen the finished pieces only, so everything written in the piece being stopped vanished.
Does not: Test a Stop in the first piece (tests/test_stop_keeps_prose_around_broken_tags.py does).

How it works: `run_ask_ollama` runs for real with the model's HTTP reply faked: the first request ends
with `done_reason` length, the second streams one line per read and is never finished. A wrapper around
the real on_delta sets the plugin's own abort flag once the wanted words have gone through it, which is
what the Stop button does. Then the real `abort_background_game_ai` writes the stopped state, and the
test reads its "response" (what the screen is handed) and the saved chat turn.
"""

from __future__ import annotations

import asyncio
import contextlib
import json
import threading
import time
import unittest
from typing import Any, Callable
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.ask import ollama_ask_service, ollama_service  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402

RID = 11
F = "`" * 3
FIRST = "Go left to the bridge, then cross it and turn right at the tree."
_REAL_POST = ollama_service.post_ollama_chat


def _line(text: str, **more: Any) -> str:
    return json.dumps({"message": {"role": "assistant", "content": text}, **more})


def _piece(text: str, bits: int, *, done_reason: str | None):
    """One reply: the text in small lines, ended by a done line only when ``done_reason`` is given."""
    lines = [_line(text[at:at + bits]) for at in range(0, len(text), bits)]
    if done_reason:
        lines.append(_line("", done=True, done_reason=done_reason))
    body = [(ln + "\n").encode() for ln in lines]
    at = {"i": 0}

    class _Rsp:
        def read1(self, _n: int) -> bytes:  # one line a read, so a Stop lands between two lines
            if at["i"] >= len(body):
                return b""
            at["i"] += 1
            return body[at["i"] - 1]

        def close(self) -> None:
            pass

        def __enter__(self):
            return self

        def __exit__(self, *_):
            pass

    return _Rsp()


class StopInALaterPiece(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings({})
        plugin = self.plugin
        self.slot_id = chat_slot_service.create_slot(self.settings_dir, first_question="q")["id"]
        plugin._chat_slot_by_request[RID] = self.slot_id
        plugin._background_state = {"status": "pending", "request_id": RID, "response": "...", "started_at": time.time()}
        plugin._reset_partial_stream_snapshot(RID)
        # The screen's flush wait stays at its real value: a stopped answer must not depend on it being zero.
        fast = {"backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S": 0}
        for target, value in fast.items():
            patcher = patch(target, value)
            patcher.start()
            self.addCleanup(patcher.stop)
        patcher = patch.object(type(plugin), "_chat_slots_settings_dir", return_value=self.settings_dir)
        patcher.start()
        self.addCleanup(patcher.stop)

    async def _stop_in_second_piece(
        self, second: str, stop_when: Callable[[str, str], bool], first: str = FIRST, *, press_first: bool = False
    ) -> str:
        """Run the question; Stop as soon as ``stop_when(on_delta text, raw text)`` is true; what the screen is left with.

        ``press_first``: the press is handled (the stopped state written, the chat saved) while the worker is held
        just before it joins the stopped piece, the other order a real Stop can take.
        """
        plugin = self.plugin
        pressed, release = threading.Event(), threading.Event()
        self.post_results: list[dict[str, Any]] = []
        replies = [_piece(first, 9, done_reason="length"), _piece(second, 6, done_reason=None)]
        asked: list[str] = []

        def fake_urlopen(req: Any, *a: Any, **kw: Any):
            asked.append(getattr(req, "full_url", str(req)))
            return replies[len([u for u in asked if u.endswith("/api/chat")]) - 1]

        def fake_post(*args: Any, **kwargs: Any) -> dict[str, Any]:
            real_on_delta = kwargs["on_delta"]

            def on_delta(text: str, *a: Any, **kw: Any) -> None:
                real_on_delta(text, *a, **kw)
                if stop_when(text, kw.get("raw_text") or ""):
                    plugin._abort_current_ollama_chat.set()
                    if press_first:
                        pressed.set()
                        release.wait(10)

            kwargs["on_delta"] = on_delta
            kwargs["choose_window"] = False
            kwargs["on_connection_opened"] = None  # the real call would open its own socket
            self.post_results.append(_REAL_POST(*args, **kwargs))
            return self.post_results[-1]

        patches = {
            "backend.ask.ollama_ask_service.list_installed_ollama_tags": {"return_value": ["gemma4:e2b-it-qat"]},
            "backend.ask.ollama_ask_service.probe_ollama_http_ok": {"return_value": True},
            "backend.media.screenshot_media.prepare_attachment_images": {"return_value": ([], [], [])},
            "backend.ask.ollama_ask_service.post_ollama_chat": {"side_effect": fake_post},
            "backend.ask.ollama_service.urllib.request.urlopen": {"side_effect": fake_urlopen},
        }
        with contextlib.ExitStack() as stack:
            for target, how in patches.items():
                stack.enter_context(patch(target, **how))
            asking = asyncio.ensure_future(ollama_ask_service.run_ask_ollama(
                plugin, "how do i get to the tree", "127.0.0.1:11434", "", "",
                request_timeout_seconds=30, token_stream_request_id=RID,
            ))
            if press_first:
                while not pressed.is_set():
                    await asyncio.sleep(0.01)
                await plugin.abort_background_game_ai()
                release.set()
            result = await asking
        self.result = result
        self.assertTrue(result.get("cancelled"), result)
        if not press_first:
            await plugin.abort_background_game_ai()
        state = plugin._background_state
        self.assertEqual(state.get("status"), "cancelled")
        shown = str(state.get("response"))
        turns = chat_slot_service.load_slot(self.settings_dir, self.slot_id)["turns"]
        self.assertEqual(turns[-1]["text"], shown, "the saved chat and the screen must hold the same words")
        self.assertNotIn("Continuing", shown)
        return shown

    async def test_stop_in_the_second_piece_keeps_the_first_piece_and_the_words_written_of_the_second(self) -> None:
        # The line the Deck check looks at: the answer on screen after Stop holds the stopped piece's words.
        shown = await self._stop_in_second_piece(
            " Then wait for the guard to walk away and run past him.", lambda _t, raw: "walk away" in raw
        )
        self.assertTrue(shown.startswith(FIRST), shown)
        self.assertIn("Then wait for the guard to walk away", shown)

    async def test_the_screen_flushing_every_word_makes_no_difference(self) -> None:
        # With no flush wait the live text already holds the second piece; the cue clear must not take it away.
        with patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0):
            shown = await self._stop_in_second_piece(
                " Then wait for the guard to walk away and run past him.", lambda _t, raw: "walk away" in raw
            )
        self.assertIn("Then wait for the guard to walk away", shown)

    async def test_a_press_handled_before_the_worker_joins_keeps_the_words_on_screen_and_no_cue(self) -> None:
        with patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0):
            shown = await self._stop_in_second_piece(
                " Then wait for the guard to walk away and run past him.", lambda _t, raw: "walk away" in raw, press_first=True
            )
        self.assertTrue(shown.startswith(FIRST), shown)
        self.assertIn("Then wait for the guard to walk away", shown)

    async def test_a_press_handled_while_the_going_on_cue_shows_saves_no_cue(self) -> None:
        with patch.object(type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0):  # the cue is on screen, as it is live
            shown = await self._stop_in_second_piece(" Then wait.", lambda text, _raw: "Continuing" in text, press_first=True)
        self.assertEqual(shown, FIRST)

    async def test_the_raw_stopped_piece_does_not_ride_out_of_the_ask(self) -> None:
        await self._stop_in_second_piece(
            " Then wait for the guard to walk away and run past him.", lambda _t, raw: "walk away" in raw
        )
        self.assertEqual(len(self.post_results), 1)
        self.assertNotIn("stopped_raw", self.post_results[0])
        self.assertNotIn("stopped_raw", self.result)

    async def test_stop_before_the_second_piece_wrote_a_word_keeps_the_first_piece_and_no_cue(self) -> None:
        shown = await self._stop_in_second_piece(" Then wait.", lambda text, _raw: "Continuing" in text)
        self.assertEqual(shown, FIRST)

    async def test_a_cover_opened_in_the_second_piece_never_shows_its_inside(self) -> None:
        second = f"\n\nAfter that:\n{F}bonsai-spoiler\nThe boss is your father and he is blind."
        shown = await self._stop_in_second_piece(second, lambda _t, raw: "your fa" in raw)
        self.assertIn("After that", shown)
        self.assertIn(F + "bonsai-spoiler", shown)  # the words are still inside their cover, closed
        self.assertNotIn("father", strip_fenced_blocks(shown)[0], shown)

    async def test_a_broken_mark_in_the_second_piece_keeps_its_sentences_and_no_mark(self) -> None:
        second = "\n<bonsai-status>Checking the bridge\nThe guard sleeps at noon, so wait until then."
        shown = await self._stop_in_second_piece(second, lambda _t, raw: "sleeps at noon" in raw)
        self.assertIn("The guard sleeps at noon", shown)
        self.assertNotIn("<", shown)
        self.assertNotIn("Checking", shown)


if __name__ == "__main__":
    unittest.main()
