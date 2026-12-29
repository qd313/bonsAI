"""Title: Ask the stand-in AI a Strategy question through the plugin, and keep every text the screen was handed

Purpose: A base for tests that run the plugin's own background Ask against `scripts/deck/stand_in_ai.py` over
real HTTP, then read the finished state, the saved chat and every live text that was published on the way.
Used for: the tests of a box the AI wrote badly (tests/test_words_after_a_cut_choice_box.py and its neighbours).
Solves: "No covered word is readable" has to hold while the answer arrives too, not only when it is done.
Does not: Hold any test of its own, or fake a network call: the stream is only handed out one line a read.

How it works: every live text goes through `Plugin._update_partial_response`, which is wrapped to keep a copy.
With `every_letter`, the stand-in sends one letter a piece, the stream hands one piece a read, and the two waits
that bunch pieces together are set to nothing, so the screen is handed a text after each letter.
"""

from __future__ import annotations

import asyncio
import re
import threading
import time
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from script_loader import load_script  # noqa: E402

from backend.ask import ollama_chat_stream  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.knowledge.ollama_embed_service import reset_embed_availability_cache  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402

stand_in = load_script("stand_in_ai")

_REAL_OPEN = ollama_chat_stream.open_reporting_socket


def reply(words: str, **more) -> dict:
    """One scripted reply of the stand-in: the words, sent whole unless ``more`` says otherwise."""
    return {"words": words, "reason": "stop", "then": "done", "size": 7, "pause": 0, **more}


def readable_outside_a_cover(shown: str, words: str) -> bool:
    """True when ``words`` can be read on screen: written anywhere but inside a ``bonsai-spoiler`` block.

    Blocks are read as the screen's markdown reader reads them: only a bare mark, at least as long as the
    one that opened the block, closes it.
    """
    opened = None  # (the opening marks, the name after them)
    for line in shown.split("\n"):
        mark = re.match(r"^\s{0,3}(`{3,}|~{3,})(.*)$", line)
        if opened is None:
            if mark and not (mark[1][0] == "`" and "`" in mark[2]):
                opened = (mark[1], mark[2].strip())
            elif words in line:
                return True
        elif mark and mark[1][0] == opened[0][0] and len(mark[1]) >= len(opened[0]) and not mark[2].strip():
            opened = None
        elif words in line and opened[1] != "bonsai-spoiler":
            return True
    return False


class _OneLineARead:
    def __init__(self, response):
        self._response = response

    def __getattr__(self, name):
        return getattr(self._response, name)

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        return self._response.__exit__(*exc)

    def read1(self, _most: int) -> bytes:
        return self._response.readline()


class StandInAsk(PluginSettingsFileMixin):
    """Mix in before ``unittest.IsolatedAsyncioTestCase``. ``self.frames`` holds every live text of the last Ask."""

    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        reset_embed_availability_cache()
        for how in (
            patch.object(type(self.plugin), "_chat_slots_settings_dir", return_value=self.settings_dir),
            patch("main.spawn_ollama_stop_thread"),  # would run this PC's own `ollama stop`
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = chat_slot_service.create_slot(self.settings_dir, first_question="q")["id"]
        self.frames: list[str] = []

    def _keep_every_frame(self, every_letter: bool) -> None:
        kind = type(self.plugin)
        real = kind._update_partial_response

        def update(plugin, request_id, text, *args, **kwargs):
            self.frames.append(str(text or ""))
            return real(plugin, request_id, text, *args, **kwargs)

        patches = [patch.object(kind, "_update_partial_response", update)]
        if every_letter:
            patches += [
                patch.object(kind, "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0),
                patch.object(ollama_chat_stream, "OLLAMA_DELTA_PARSE_INTERVAL_S", 0),
                patch.object(
                    ollama_chat_stream, "open_reporting_socket",
                    lambda *a, **kw: _OneLineARead(_REAL_OPEN(*a, **kw)),
                ),
            ]
        for how in patches:
            how.start()
            self.addCleanup(how.stop)

    async def ask(
        self, replies: list[dict], *, stop: bool = False, every_letter: bool = False,
        question: str = "how do i reach the city",
    ) -> dict:
        """The finished state of one Strategy Ask; ``stop`` presses Stop once the stand-in falls silent."""
        if every_letter:
            replies = [{**r, "size": 1} for r in replies]
        self._keep_every_frame(every_letter)
        server = stand_in.StandIn(0, {"chat": replies})
        thread = threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.02}, daemon=True)
        thread.start()

        def end() -> None:
            server.end()
            thread.join(5)
            server.server_close()

        self.addCleanup(end)
        address = f"127.0.0.1:{server.server_port}"
        await self.plugin.save_settings(
            {"ollama_local_on_deck": False, "named_ollama_hosts": [{"label": "Stand-in", "host": address}]}
        )
        accepted = await self.plugin.start_background_game_ai(
            {"question": question, "PcIp": address, "ask_mode": "strategy",
             "chat_slot_id": self.chat}
        )
        self.assertTrue(accepted.get("accepted"), accepted)
        task = self.plugin._background_task  # Stop lets go of the plugin's own handle on it
        if stop:
            until = time.monotonic() + 30
            while not any("now saying nothing" in line for line in server.lines):
                self.assertLess(time.monotonic(), until, server.lines)
                await asyncio.sleep(0.02)
            await self._until_the_words_are_in(replies[-1]["words"])
            await self.plugin.abort_background_game_ai()
        done, _pending = await asyncio.wait([task], timeout=60)
        self.assertTrue(done, "the Ask did not end")
        return await self.plugin.get_background_game_ai_status()

    async def _until_the_words_are_in(self, words: str) -> None:
        """The words are on the wire. Wait until the plugin has read them, however busy the PC is: the first plain
        line of the last reply is on screen (or never will be, 8 seconds on), and for a second nothing new came."""
        lines = [line.strip() for line in words.split("\n")]
        first = next((line for line in lines if len(line) > 3 and line[0] not in "`~<{"), "")
        began = time.monotonic()
        while first and time.monotonic() - began < 8 and not any(first in frame for frame in self.frames):
            await asyncio.sleep(0.02)
        seen, since = len(self.frames), time.monotonic()
        while time.monotonic() - since < 1.0:
            await asyncio.sleep(0.05)
            if len(self.frames) != seen:
                seen, since = len(self.frames), time.monotonic()

    def shown(self, state: dict) -> str:
        """The answer on screen, which the saved chat must hold too."""
        shown = str(state.get("response"))
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]["text"]
        self.assertEqual(saved, shown, "the saved chat and the screen must hold the same words")
        return shown
