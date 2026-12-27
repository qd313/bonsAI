"""Title: A full chat drops its oldest entry, not the newest -- plan 118, package 34

Purpose: A saved chat holds 200 entries. Add one to a full chat and read what is left: the oldest went, the
new one is there, and it is the same after reading the chat from disk again.
Used for: chat_slot_service.py (append_turn, MAX_TURNS_PER_SLOT).
Solves: No test held the trim. Saving a chat keeps the first 200 entries it is given, so without the trim
the entry just added is the one that would vanish.
Does not: Say which end a chat file longer than the plugin ever writes keeps when it is read.
"""

import shutil
import tempfile
import unittest

from backend.chats.chat_slot_service import append_turn, create_slot, load_slot, save_slot


class FullChatKeepsNewest(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.dir, True)

    def _chat_of(self, count: int) -> str:
        slot = create_slot(self.dir, label="chat")
        slot["turns"] = [
            {"id": f"t{n}", "role": "user" if n % 2 == 0 else "assistant", "text": f"entry {n}"} for n in range(count)
        ]
        self.assertEqual(len(save_slot(self.dir, slot)["turns"]), count)
        return slot["id"]

    def _add(self, chat: str, n: int) -> list:
        """Add entry ``n``; the entries given back, after checking a fresh read holds the same."""
        saved = append_turn(self.dir, chat, role="user" if n % 2 == 0 else "assistant", text=f"entry {n}")
        texts = [turn["text"] for turn in saved["turns"]]
        self.assertEqual([turn["text"] for turn in load_slot(self.dir, chat)["turns"]], texts)
        return texts

    def test_the_two_hundredth_entry_drops_nothing(self):
        self.assertEqual(self._add(self._chat_of(199), 199), [f"entry {n}" for n in range(200)])

    def test_each_entry_past_200_drops_the_oldest(self):
        chat = self._chat_of(200)
        for newest in (200, 201, 202):
            with self.subTest(newest=newest):
                self.assertEqual(self._add(chat, newest), [f"entry {n}" for n in range(newest - 199, newest + 1)])


if __name__ == "__main__":
    unittest.main()
