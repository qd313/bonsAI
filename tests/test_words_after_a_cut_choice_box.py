"""Title: Words after a choice box the length limit cut are all on screen, covers included

Purpose: Ask a real Strategy question of the stand-in AI, which opens a choice box (or a checklist), hits the
length wall inside it, and then goes on with plain words, a cover or a code block. Read the answer a person is
left with, on screen and in the saved chat: every word of the next part is there, the covered words stay
covered, and the dead box is gone.
Used for: plan 116 lane CB.
Solves: The plugin took any three backticks in the next part as the rest of the box. A cover or a code block has
them, so the dead box stayed and swallowed "Then heal." and the whole cover from the finished answer.
Does not: Test the live view while the next part is being written (the words wait behind the box until then).

How it works: the plugin's own background Ask talks to `scripts/deck/stand_in_ai.py` over real HTTP. The first
reply ends with the reason "length", so the plugin asks it to go on. No network call is faked.
"""

from __future__ import annotations

import asyncio
import threading
import time
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from script_loader import load_script  # noqa: E402

from backend.chats import chat_slot_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402
from backend.knowledge.ollama_embed_service import reset_embed_availability_cache  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402

stand_in = load_script("stand_in_ai")

F = "`" * 3
FIRST = "Go left to the bridge, then cross it."
CUT_CHOICES = F + 'bonsai-strategy-branches\n{"question":"Where are you stuck?","opt'
CUT_CHECKLIST = F + 'bonsai-strategy-checklist\n{"title":"Reach the city","items":[{"id":"1","lab'
CUT_JSON_CHOICES = F + 'json\n{"question":"Where are you stuck?","options":[{"id":"a","label":"At the'
SECRET = "The boss is your father."
COVER = f"{F}bonsai-spoiler\n{SECRET}\n{F}"
CODE = f"{F}\nPROTON_LOG=1 %command%\n{F}"
WITH_COVER = f"Then heal.\n\n{COVER}\n\nThen rest at the bench."


def _reply(words: str, **more) -> dict:
    return {"words": words, "reason": "stop", "then": "done", "size": 7, "pause": 0, **more}


class CutChoiceBox(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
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

    async def _ask(self, cut_box: str, second: str, *, then: str = "done", stop: bool = False) -> dict:
        """The finished state of one Ask whose first part was cut inside ``cut_box``; ``stop`` presses Stop."""
        script = {"chat": [_reply(f"{FIRST}\n\n{cut_box}", reason="length"), _reply(second, then=then)]}
        server = stand_in.StandIn(0, script)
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
            {"question": "how do i reach the city", "PcIp": address, "ask_mode": "strategy",
             "chat_slot_id": self.chat}
        )
        self.assertTrue(accepted.get("accepted"), accepted)
        task = self.plugin._background_task  # Stop lets go of the plugin's own handle on it
        if stop:
            until = time.monotonic() + 30
            while not any("now saying nothing" in line for line in server.lines):
                self.assertLess(time.monotonic(), until, server.lines)
                await asyncio.sleep(0.02)
            await asyncio.sleep(1.0)  # the words are on the wire; give the plugin time to read them
            await self.plugin.abort_background_game_ai()
        done, _pending = await asyncio.wait([task], timeout=30)
        self.assertTrue(done, "the Ask did not end")
        return await self.plugin.get_background_game_ai_status()

    def _shown(self, state: dict) -> str:
        shown = str(state.get("response"))
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]["text"]
        self.assertEqual(saved, shown, "the saved chat and the screen must hold the same words")
        return shown

    def _assert_every_word_and_the_cover(self, shown: str) -> None:
        for words in (FIRST, "Then heal.", F + "bonsai-spoiler", SECRET, "Then rest at the bench."):
            self.assertIn(words, shown)
        self.assertNotIn("father", strip_fenced_blocks(shown)[0], shown)
        for scrap in ("bonsai-strategy", '"question"', '"title"'):
            self.assertNotIn(scrap, shown)

    async def test_every_word_and_the_cover_after_a_cut_choice_box_are_on_screen(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER)

        self.assertEqual(state.get("status"), "completed", state)
        self._assert_every_word_and_the_cover(self._shown(state))

    async def test_every_word_and_the_code_block_after_a_cut_choice_box_are_on_screen(self) -> None:
        state = await self._ask(CUT_CHOICES, f"Then heal.\n\n{CODE}\n\nThen rest at the bench.")

        shown = self._shown(state)
        for words in (FIRST, "Then heal.", CODE, "Then rest at the bench."):
            self.assertIn(words, shown)
        self.assertNotIn("bonsai-strategy", shown)

    async def test_a_cut_checklist_does_not_open_the_cover_that_follows_it(self) -> None:
        state = await self._ask(CUT_CHECKLIST, WITH_COVER)

        self._assert_every_word_and_the_cover(self._shown(state))

    async def test_a_cut_json_choice_box_does_not_swallow_the_words_after_it(self) -> None:
        state = await self._ask(CUT_JSON_CHOICES, WITH_COVER)

        self._assert_every_word_and_the_cover(self._shown(state))

    async def test_a_stop_after_a_cover_keeps_every_word_and_the_cover(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER, then="stall", stop=True)

        self.assertEqual(state.get("status"), "cancelled", state)
        self._assert_every_word_and_the_cover(self._shown(state))

    async def test_a_dropped_connection_after_a_cover_keeps_every_word_and_the_cover(self) -> None:
        state = await self._ask(CUT_CHOICES, WITH_COVER, then="drop")

        self.assertTrue(state.get("rest_missing"), state)
        self._assert_every_word_and_the_cover(self._shown(state))

    async def test_a_box_the_next_part_really_finishes_still_gives_its_buttons(self) -> None:
        rest = f'ions":[{{"id":"a","label":"At the lift"}},{{"id":"b","label":"At the gate"}}]}}\n{F}\n'
        state = await self._ask(CUT_CHOICES, rest)

        self.assertEqual(self._shown(state), FIRST)
        labels = [o["label"] for o in state["strategy_guide_branches"]["options"]]
        self.assertEqual(labels, ["At the lift", "At the gate"])

    async def test_a_whole_box_with_only_its_closing_mark_missing_still_gives_its_buttons(self) -> None:
        whole = (CUT_CHOICES + 'ions":[{"id":"a","label":"At the lift"},{"id":"b","label":"At the gate"}]}')
        state = await self._ask(whole, f"\n{F}\n")

        self.assertEqual(self._shown(state), FIRST)
        self.assertEqual(len(state["strategy_guide_branches"]["options"]), 2)

    async def test_a_box_closed_without_being_finished_does_not_open_the_cover_that_follows(self) -> None:
        state = await self._ask(CUT_CHOICES, f"{F}\n\n{WITH_COVER}")

        self._assert_every_word_and_the_cover(self._shown(state))

    def _assert_no_cover_inside_a_code_block(self, shown: str) -> None:
        inside = False
        for line in shown.split("\n"):
            if inside and line.startswith(F) and line != F:
                self.fail(f"a cover sits inside a code block, so its words can be read: {shown!r}")
            if line.startswith(F):
                inside = not inside

    async def test_a_stray_closing_mark_after_words_does_not_box_the_cover_in_as_code(self) -> None:
        state = await self._ask(CUT_CHOICES, f"Then heal.\n{F}\n\n{COVER}\n\nThen rest at the bench.")

        shown = self._shown(state)
        self._assert_every_word_and_the_cover(shown)
        self._assert_no_cover_inside_a_code_block(shown)

    async def test_a_stray_closing_mark_before_a_code_block_does_not_box_the_cover_in(self) -> None:
        state = await self._ask(CUT_CHOICES, f"{F}\n\nThen heal.\n{CODE}\n\n{COVER}\n\nThen rest at the bench.")

        shown = self._shown(state)
        self._assert_every_word_and_the_cover(shown)
        self._assert_no_cover_inside_a_code_block(shown)
        self.assertIn(CODE, shown)


if __name__ == "__main__":
    unittest.main()
