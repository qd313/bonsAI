"""Title: A full chat drops its oldest entry, not the newest -- plan 118, package 34

Purpose: A saved chat holds 200 entries. Add one to a full chat and read what is left: the oldest went, the
new one is there, and it is the same after reading the chat from disk again. A file that holds more than
200 already is read as its newest 200, and reading it writes nothing.
Used for: chat_slot_service.py (append_turn, MAX_TURNS_PER_SLOT).
Solves: No test held the trim. Without it the entry just added could be the one that vanishes, or go unread.
Does not: Say how a file longer than the plugin ever writes comes to be.
"""

import json
import shutil
import tempfile
import unittest

from backend.chats.chat_slot_service import append_turn, create_slot, load_slot, save_slot, slot_path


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

    def test_a_longer_file_is_read_as_its_newest_200_and_reading_changes_nothing(self):
        chat = self._chat_of(2)
        path = slot_path(self.dir, chat)
        with open(path, "r", encoding="utf-8") as f:
            saved = json.load(f)
        saved["turns"] = [
            {"id": f"t{n}", "role": "user" if n % 2 == 0 else "assistant", "text": f"entry {n}"} for n in range(206)
        ]
        with open(path, "w", encoding="utf-8") as f:
            json.dump(saved, f)
        with open(path, "rb") as f:
            before = f.read()

        texts = [turn["text"] for turn in load_slot(self.dir, chat)["turns"]]

        self.assertEqual(texts, [f"entry {n}" for n in range(6, 206)])
        with open(path, "rb") as f:
            self.assertEqual(f.read(), before)


if __name__ == "__main__":
    unittest.main()
