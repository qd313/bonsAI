"""Title: "Did it work?" is kept on the answer, and a chat without it is untouched

Purpose: Mark an answer as asked about, and as worked, then read the chat file back as a restarted plugin
would. Then read and write a chat with neither mark and compare the bytes: people have such chats on disk.
Used for: plan 117, lane 5a.
Solves: Without a saved mark the same boss would be asked about again after every restart, and the green
tick on the answer that worked would be gone.
Does not: Decide when to ask, or draw anything.
"""

from __future__ import annotations

import json
import tempfile
import unittest

from test_answer_second_part_saved import CHAT_BEFORE  # also installs the stubs

from backend.chats.chat_slot_service import (  # noqa: E402
    append_turn,
    ensure_slot,
    index_path,
    load_slot,
    save_how_it_went,
    save_slot,
    slot_path,
)

CHAT_ID = "an-older-chat"


def _bytes(path: str) -> bytes:
    with open(path, "rb") as f:
        return f.read()


class HowItWentIsSavedTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = tmp.name
        ensure_slot(self.dir, CHAT_ID)
        with open(slot_path(self.dir, CHAT_ID), "w", encoding="utf-8") as f:
            json.dump(CHAT_BEFORE, f)
        save_slot(self.dir, load_slot(self.dir, CHAT_ID))

    def _turn(self, turn_id: str) -> dict:
        return next(t for t in load_slot(self.dir, CHAT_ID)["turns"] if t["id"] == turn_id)

    def test_a_chat_with_neither_mark_is_byte_for_byte_as_before(self):
        before = _bytes(slot_path(self.dir, CHAT_ID))
        save_slot(self.dir, load_slot(self.dir, CHAT_ID))
        self.assertEqual(_bytes(slot_path(self.dir, CHAT_ID)), before)
        self.assertNotIn(b"worked", before)
        self.assertNotIn(b"asked_how_it_went", before)

    def test_being_asked_is_kept_without_saying_it_worked(self):
        self.assertIsNotNone(save_how_it_went(self.dir, CHAT_ID, "a1", worked=False))
        self.assertIs(self._turn("a1")["asked_how_it_went"], True)
        self.assertNotIn("worked", self._turn("a1"))

    def test_worked_is_kept_and_counts_as_asked(self):
        save_how_it_went(self.dir, CHAT_ID, "a1", worked=True)
        turn = self._turn("a1")
        self.assertIs(turn["worked"], True)
        self.assertIs(turn["asked_how_it_went"], True)

    def test_being_asked_again_does_not_take_worked_away(self):
        save_how_it_went(self.dir, CHAT_ID, "a1", worked=True)
        save_how_it_went(self.dir, CHAT_ID, "a1", worked=False)
        self.assertIs(self._turn("a1")["worked"], True)

    def test_only_a_finished_answer_is_marked(self):
        before = _bytes(slot_path(self.dir, CHAT_ID))
        for turn_id in ("q1", "a2", "a3", "no-such-turn"):
            self.assertIsNone(save_how_it_went(self.dir, CHAT_ID, turn_id, worked=True), turn_id)
        self.assertIsNone(save_how_it_went(self.dir, "no-such-chat", "a1", worked=True))
        self.assertEqual(_bytes(slot_path(self.dir, CHAT_ID)), before)

    def test_marking_does_not_move_the_chat_up_the_list(self):
        append_turn(self.dir, CHAT_ID, role="user", text="one more")
        before = (load_slot(self.dir, CHAT_ID)["updated_at"], _bytes(index_path(self.dir)))
        save_how_it_went(self.dir, CHAT_ID, "a1", worked=True)
        self.assertEqual((load_slot(self.dir, CHAT_ID)["updated_at"], _bytes(index_path(self.dir))), before)

    def test_only_a_real_yes_is_read_back(self):
        chat = load_slot(self.dir, CHAT_ID)
        chat["turns"][1].update({"worked": "yes", "asked_how_it_went": 1})
        save_slot(self.dir, chat)
        self.assertNotIn("worked", self._turn("a1"))
        self.assertNotIn("asked_how_it_went", self._turn("a1"))


class HowItWentFromTheScreenTests(unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.dir = tmp.name
        import asyncio

        from main import Plugin

        self.plugin = Plugin()
        self.plugin._chat_slots_settings_dir = lambda: self.dir
        self.plugin._chat_slots_store_lock = asyncio.Lock()
        ensure_slot(self.dir, CHAT_ID)
        self.turn_id = append_turn(self.dir, CHAT_ID, role="assistant", text="Bait the lunge.")["turns"][-1]["id"]

    async def test_the_screen_marks_an_answer(self):
        result = await self.plugin.save_chat_slot_how_it_went(
            {"slot_id": CHAT_ID, "turn_id": self.turn_id, "worked": True}
        )
        self.assertEqual(result, {"ok": True})
        self.assertIs(load_slot(self.dir, CHAT_ID)["turns"][-1]["worked"], True)

    async def test_a_request_with_no_such_answer_says_no(self):
        for payload in (None, {}, {"slot_id": CHAT_ID}, {"slot_id": CHAT_ID, "turn_id": "gone", "worked": True}):
            self.assertEqual((await self.plugin.save_chat_slot_how_it_went(payload))["ok"], False, payload)


if __name__ == "__main__":
    unittest.main()
