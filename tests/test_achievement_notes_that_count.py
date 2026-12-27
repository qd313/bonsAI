"""An achievement press: which found notes count, and the line under an answer with none.

A note counts only when its title shares a word with the achievement's name or with Steam's words.
Without one, the answer ends with the line that says which half comes from Steam (board 25, tab 6).
Leaving a note out never takes its cover away: a boss named in it stays covered, while the answer is
written too. Each test runs the whole Ask and reads what reaches the AI and what the person sees.
"""

from __future__ import annotations

import time
import unittest
from typing import Any
from unittest.mock import patch

from whole_ask_support import GAME, WholeAskHarness

from test_asking_about_an_achievement import HOLLOW_KNIGHT, asked, found, note  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402

LINE = (
    "Not in my notes. What it asks for comes from Steam. How to get it is from the model's own knowledge."
)
ORDINARY_LINE = "Not in my notes — this answer is from the model's own knowledge."
GRUB = {"name": "Grubfriend", "description": "Rescue half of the imprisoned grubs"}
NAIL = "Nail upgrades and Pale Ore"


def _search_finding(test: unittest.TestCase, *cards: Any) -> None:
    """The library on for a game it holds, and a search that always finds ``cards``."""
    for how in (
        patch("backend.ask.game_ai_request.retrieve_knowledge_context", side_effect=lambda *a, **k: found(*cards)),
        patch("backend.ask.game_ai_request.summarize_kb_coverage"),
        patch("backend.ask.game_ai_request.kb_coverage_to_transparency",
              return_value={"kb_coverage_status": "sections"}),
    ):
        how.start()
        test.addCleanup(how.stop)


class WhichNotesCount(WholeAskHarness):
    async def press(self, achievement: dict[str, str], *cards: Any, **payload: Any) -> dict[str, Any]:
        self.settings.setdefault("use_local_knowledge_base", True)
        _search_finding(self, *cards)
        body = {"ask_mode": "speed", "answer_control": "auto", "achievement": achievement, **payload}
        return await self.ask(asked(achievement["name"]), game=HOLLOW_KNIGHT, **body)

    async def test_a_note_that_shares_no_word_is_left_out_and_the_line_says_which_half_is_steams(self) -> None:
        got = await self.press(GRUB, note(NAIL, "Some grubs hold Pale Ore."))
        system = got["request"]["messages"][0]["content"]
        self.assertNotIn("Pale Ore", system)
        self.assertEqual(got["done"]["response"], f"Hit the weak spot.\n\n—\n*{LINE}*")
        self.assertNotIn(NAIL, got["done"]["response"])

    async def test_a_word_of_steams_keeps_the_note_and_no_line_is_added(self) -> None:
        got = await self.press({"name": "Test of Resolve", "description": "Defeat Hornet Protector"},
                               note("Hornet in Greenpath", "She dashes twice."))
        self.assertIn("She dashes twice.", got["request"]["messages"][0]["content"])
        self.assertNotIn("Not in my notes", got["done"]["response"])

    async def test_a_word_of_the_name_keeps_it_too_and_so_does_another_form_of_a_word(self) -> None:
        cases = (
            ({"name": "Mantis Respect", "description": "Win their favour down in the arena"}, "Mantis Lords"),
            ({"name": "Charmed", "description": "Acquire the very first one you see"}, "Charms and notches"),
        )
        for achievement, title in cases:
            with self.subTest(title):
                got = await self.press(achievement, note(title, "The kept words."))
                self.assertIn("The kept words.", got["request"]["messages"][0]["content"])
                self.assertNotIn("Not in my notes", got["done"]["response"])

    async def test_a_filler_word_shared_is_no_reason_to_keep_a_note(self) -> None:
        got = await self.press(GRUB, note("Of the deep", "Unrelated words."))
        self.assertNotIn("Unrelated words.", got["request"]["messages"][0]["content"])

    async def test_without_steams_words_the_ordinary_line_stands(self) -> None:
        got = await self.press({"name": "Grubfriend", "description": ""}, note(NAIL, "Grubfriend is not about ore."))
        self.assertIn(ORDINARY_LINE, got["done"]["response"])
        self.assertNotIn("comes from Steam", got["done"]["response"])

    async def test_with_the_knowledge_base_off_there_is_no_line(self) -> None:
        self.settings["use_local_knowledge_base"] = False
        got = await self.ask(asked("Grubfriend"), game=HOLLOW_KNIGHT, ask_mode="speed", achievement=GRUB)
        self.assertEqual(got["done"]["response"], "Hit the weak spot.")

    async def test_a_left_out_boss_stays_covered_and_the_screen_keeps_its_name(self) -> None:
        self.answer = "Free the grubs first. Broken Vessel waits further on."
        chat = self.new_chat()
        got = await self.press(GRUB, note("Broken Vessel", "It leaps."), chat=chat)
        self.assertNotIn("It leaps.", got["request"]["messages"][0]["content"])
        self.assertNotIn("Broken Vessel", _text_outside_spoiler_fences(got["done"]["response"]))
        self.assertIn("Broken Vessel", got["done"]["response"])
        # The saved chat is what the screen reads once the answer has finished.
        saved = self.saved_answers(chat)[-1]["transparency"]["kb_attached_notes"]
        self.assertEqual([(n["name"], n.get("names_only"), n.get("spoiler_protected")) for n in saved],
                         [("Broken Vessel", True, True)])

    async def test_leaving_a_note_out_sends_the_same_spoiler_rules_as_before(self) -> None:
        kept = await self.press({"name": "Ore", "description": "Spend Pale Ore"}, note(NAIL, "Some words."))
        left = await self.press(GRUB, note(NAIL, "Some words."))
        for got in (kept, left):
            self.assertIn("bonsai-spoiler", got["request"]["messages"][0]["content"])


class TheCoverWhileTheAnswerIsWritten(WholeAskHarness):
    async def test_a_left_out_boss_is_never_readable_in_the_answer_as_it_arrives(self) -> None:
        answer = "Free the grubs first. Broken Vessel waits further on. Then rest."
        self.settings["use_local_knowledge_base"] = True
        _search_finding(self, note("Broken Vessel", "It leaps."))
        self.plugin._reset_partial_stream_snapshot(9)
        self.plugin._background_state = {**self.plugin._background_state, "request_id": 9, "achievement": GRUB}
        polls: list[str] = []

        def speaks(*args: Any, **kw: Any) -> dict[str, Any]:
            for end in range(4, len(answer) + 4, 4):
                kw["on_delta"](answer[:end], end >= len(answer))
                pending = {"status": "pending", "request_id": 9, "started_at": time.time()}
                polls.append(str(self.plugin._merge_partial_into_background_status(pending).get("partial_response") or ""))
            return {"success": True, "status": 200, "model": "gemma4:e2b-it-qat", "response": answer,
                    "assistant_raw": answer}

        service = "backend.ask.ollama_ask_service"
        with (
            patch(f"{service}.post_ollama_chat", side_effect=speaks),
            patch("main.load_settings", return_value=self.settings, create=True),
        ):
            await run_game_ai_request(
                self.plugin, asked("Grubfriend"), "127.0.0.1:11434", app_id=HOLLOW_KNIGHT["appId"],
                app_name=HOLLOW_KNIGHT["appName"], ask_mode="speed", token_stream_request_id=9,
            )
        self.assertGreater(len(polls), 5)
        for shown in polls:
            self.assertNotIn("Broken", _text_outside_spoiler_fences(shown + "\n```\n"), shown)
        self.assertIn("Broken Vessel", polls[-1])


del GAME

if __name__ == "__main__":
    unittest.main()
