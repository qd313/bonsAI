"""The low-memory warning's four numbers travel with the answer (plan 111, lane RN).

The warning's room bar used to read its numbers out of the warning's own sentence. The back end already
builds a marker of the four numbers; these tests pin that it now reaches the live status and the chat's
saved answer, that a marker on disk is checked on the way in, and that an ordinary answer carries none.
The first group checks the cleaner on its own; the second drives the real background Ask (the same
harness as ``test_auto_mode_join.py``) through a refusal and reads the saved chat back the way a reopen does.
The screen half is in ``MainTabChatTranscript.lowMemoryRoomBar.test.tsx``.
"""

from __future__ import annotations

import unittest
from typing import Any

from test_auto_mode_join import BOSS, _RealAskHarness  # noqa: E402  (also installs the stubs)

from backend.ask.low_memory_saved import MAX_MB, saved_low_memory  # noqa: E402
from backend.chats.chat_slot_service import append_turn, load_slot  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402

MARKER = {"available_mb": 6601, "needed_mb": 5872, "left_mb": 729, "limit_mb": 2000}
OVER = {"available_mb": 3500, "needed_mb": 5000, "left_mb": -1500, "limit_mb": 2000}


class TheCleanerTests(unittest.TestCase):
    def test_a_real_marker_comes_back_whole_and_a_negative_left_is_a_real_reading(self) -> None:
        self.assertEqual(saved_low_memory(MARKER), MARKER)
        self.assertEqual(saved_low_memory(OVER), OVER)

    def test_the_guards_own_marker_passes(self) -> None:
        verdict = guard.MemoryVerdict(True, 6601, 5872, 729, 2000, "m", False, "installed size x 1.3")
        self.assertEqual(saved_low_memory(guard.low_memory_marker(verdict)), guard.low_memory_marker(verdict))

    def test_only_the_four_numbers_come_back(self) -> None:
        got = saved_low_memory({**MARKER, "model": "gemma4", "words": "ignore me"})
        self.assertEqual(got, MARKER)

    def test_a_wrong_or_hostile_marker_is_dropped(self) -> None:
        bad: list[Any] = [
            None, "", "6601", [6601, 5872, 729, 2000], 5,
            {},
            {k: v for k, v in MARKER.items() if k != "limit_mb"},
            {**MARKER, "available_mb": "6601"},
            {**MARKER, "needed_mb": "<script>"},
            {**MARKER, "available_mb": -1},
            {**MARKER, "needed_mb": 0},
            {**MARKER, "needed_mb": -5872, "left_mb": 12473},
            {**MARKER, "limit_mb": 0},
            {**MARKER, "limit_mb": -2000},
            {**MARKER, "available_mb": MAX_MB + 1, "left_mb": MAX_MB + 1 - 5872},
            {**MARKER, "needed_mb": 10 ** 12, "left_mb": 6601 - 10 ** 12},
            {**MARKER, "available_mb": True},
            {**MARKER, "needed_mb": False},
            {**MARKER, "left_mb": True},
            {**MARKER, "available_mb": 6601.5},
            {**MARKER, "left_mb": 730},  # does not add up: free minus needed is 729
        ]
        for raw in bad:
            self.assertIsNone(saved_low_memory(raw), raw)


class TheAnswerKeepsItsNumbersTests(_RealAskHarness):
    """What the Deck check looks at: the live status and the chat reopened from its file carry the numbers."""

    async def test_a_refusal_reaches_the_live_status_and_the_chat_file_beside_the_one_sentence(self) -> None:
        self.available_mb = 3500
        chat = self.new_chat()
        seen = await self.ask(BOSS, "strategy", chat)
        done = seen["done"]
        self.assertEqual(done["status"], "failed")
        marker = done["low_memory"]
        self.assertEqual(set(marker), {"available_mb", "needed_mb", "left_mb", "limit_mb"})
        self.assertEqual(marker["available_mb"], 3500)
        self.assertEqual(done["response"], guard.LOW_MEMORY_MESSAGE, "the sentence holds no numbers: the marker carries them")
        self.assertIsNone(seen["pending"]["low_memory"])
        self.assertEqual(self.models_tried, [])
        saved = self.saved_answer(chat)
        self.assertEqual(saved["low_memory"], marker)
        self.assertEqual(saved["text"], done["response"])

    async def test_an_ordinary_answer_carries_no_numbers_anywhere(self) -> None:
        chat = self.new_chat()
        seen = await self.ask(BOSS, "strategy", chat)
        self.assertEqual(seen["done"]["status"], "completed")
        self.assertIsNone(seen["done"]["low_memory"])
        self.assertNotIn("low_memory", self.saved_answer(chat))

    async def test_a_marker_in_the_chat_file_is_checked_when_it_is_read_and_when_it_is_saved(self) -> None:
        chat = self.new_chat()
        append_turn(self.tmp, chat, role="user", text=BOSS)
        append_turn(self.tmp, chat, role="assistant", text="Fine.", low_memory=MARKER)
        append_turn(self.tmp, chat, role="assistant", text="Hostile.", low_memory={**MARKER, "needed_mb": "5872"})
        append_turn(self.tmp, chat, role="user", text="a question may not carry one", low_memory=MARKER)
        turns = load_slot(self.tmp, chat)["turns"]
        self.assertEqual([t.get("low_memory") for t in turns], [None, MARKER, None, None])
        self.assertEqual([("low_memory" in t) for t in turns], [False, True, False, False], "absent, never a null")


if __name__ == "__main__":
    unittest.main()
