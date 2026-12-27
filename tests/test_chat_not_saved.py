"""A chat that cannot be saved (storage full, chat folder locked, the chat list unwritable): what is left on disk,
and what the plugin does with the question and the answer (plan 118, seen on the Deck 2026-12-27)."""

import asyncio
import os
import tempfile
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

import main  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402

LIST_REFUSED = "Failed to save the chat list: "


def plugin_over(settings_dir: str) -> "main.Plugin":
    """The plugin with its chats in ``settings_dir``, and no settings of this PC's."""
    plugin = main.Plugin()
    plugin._chat_slots_settings_dir, plugin._chat_slots_store_lock = lambda: settings_dir, asyncio.Lock()
    return plugin


class ChatFolderTests(unittest.TestCase):
    def setUp(self) -> None:
        self.dir = tempfile.mkdtemp()
        self.plugin = plugin_over(self.dir)
        self.folder = chat_slot_service.slots_dir(self.dir)

    def _run(self, call):
        return asyncio.run(call)

    def block_the_chat_list(self) -> str:
        """What the Deck driver did: a folder stands where the list's new copy is written."""
        os.makedirs(f"{chat_slot_service.index_path(self.dir)}.tmp", exist_ok=True)
        return f"{chat_slot_service.index_path(self.dir)}.tmp"

    def chat_files(self) -> list:
        if not os.path.isdir(self.folder):
            return []
        return sorted(n for n in os.listdir(self.folder) if os.path.isfile(os.path.join(self.folder, n)) and n != "index.json")


class NoStrayChatFileTests(ChatFolderTests):
    def test_a_new_chat_the_list_refuses_leaves_no_chat_file(self) -> None:
        self.block_the_chat_list()
        with self.assertRaises(RuntimeError) as raised:
            self._run(self.plugin.create_chat_slot({"first_question": "How do I turn the screen brightness down?"}))
        self.assertTrue(str(raised.exception).startswith(LIST_REFUSED), str(raised.exception))
        self.assertEqual(self.chat_files(), [])

    def test_a_new_chat_on_a_full_disk_leaves_no_half_written_file(self) -> None:
        full = OSError(28, "No space left on device")
        with mock.patch.object(chat_slot_service.os, "fsync", side_effect=full):
            with self.assertRaises(RuntimeError):
                self._run(self.plugin.create_chat_slot({"first_question": "where is it"}))
        self.assertEqual(self.chat_files(), [])

    def test_the_ten_places_are_not_used_up_by_chats_that_were_never_made(self) -> None:
        blocked = self.block_the_chat_list()
        for _ in range(chat_slot_service.MAX_CHAT_SLOTS + 2):
            with self.assertRaises(RuntimeError):
                self._run(self.plugin.create_chat_slot({"first_question": "where is it"}))
        os.rmdir(blocked)
        made = self._run(self.plugin.create_chat_slot({"first_question": "where is it"}))
        self.assertTrue(made["ok"])
        self.assertEqual(self.chat_files(), [f"{made['slot']['id']}.json"])


if __name__ == "__main__":
    unittest.main()
