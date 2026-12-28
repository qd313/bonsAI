"""A chat that cannot be opened, renamed or deleted, and a note that cannot be saved, answer with the real
error, and no folder path in it."""

import asyncio
import os
import tempfile
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

import main  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.notes import user_notes_rpc, user_notes_service  # noqa: E402


class ChatSlotRealErrorTests(unittest.TestCase):
    def setUp(self) -> None:
        self.dir = tempfile.mkdtemp()
        self.plugin = main.Plugin()
        self.plugin._chat_slots_settings_dir = lambda: self.dir
        self.plugin._chat_slots_store_lock = asyncio.Lock()
        self.sid = chat_slot_service.create_slot(self.dir, label="kept")["id"]

    def _run(self, call):
        return asyncio.run(call)

    def test_a_damaged_chat_file_says_what_is_wrong_with_it(self) -> None:
        with open(chat_slot_service.slot_path(self.dir, self.sid), "w", encoding="utf-8") as f:
            f.write("{ not a chat")
        answer = self._run(self.plugin.get_chat_slot(self.sid))
        self.assertFalse(answer["ok"])
        self.assertIn("JSONDecodeError", answer["error"])

    def test_a_delete_the_disk_refuses_names_the_error_without_the_path(self) -> None:
        refused = PermissionError(13, "Permission denied", os.path.join(self.dir, "secret.json"))
        with mock.patch.object(chat_slot_service.os, "remove", side_effect=refused):
            answer = self._run(self.plugin.delete_chat_slot(self.sid))
        self.assertEqual(answer, {"ok": False, "error": "PermissionError: Permission denied"})

    def test_a_rename_the_disk_refuses_names_the_error_without_the_path(self) -> None:
        full = OSError(28, "No space left on device", os.path.join(self.dir, "secret.json"))
        with mock.patch.object(chat_slot_service.os, "replace", side_effect=full):
            answer = self._run(self.plugin.rename_chat_slot({"slot_id": self.sid, "label": "new"}))
        self.assertEqual(answer, {"ok": False, "error": "OSError: No space left on device"})

    def test_a_note_save_the_disk_refuses_gives_plain_words_and_the_error(self) -> None:
        full = OSError(28, "No space left on device", "/home/deck/secret/notes.json")
        with mock.patch.object(user_notes_rpc, "save_note", side_effect=full):
            answer = self._run(self.plugin.save_user_note({"id": "", "text": "a note"}))
        self.assertEqual(
            answer,
            {"ok": False, "error": "That note could not be saved.", "real_error": "OSError: No space left on device"},
        )

    def test_a_note_the_disk_will_not_switch_or_remove_says_why(self) -> None:
        """The disk fails under the real notes file, the way it really fails (plan 118)."""
        note = self._run(self.plugin.save_user_note({"id": "", "text": "a note"}))["note"]
        full = OSError(28, "No space left on device", "/home/deck/secret/user_notes.json")
        with mock.patch.object(user_notes_service.os, "replace", side_effect=full):
            switched = self._run(self.plugin.save_user_note({"id": note["id"], "on": False}))
            removed = self._run(self.plugin.delete_user_note(note["id"]))
        self.assertEqual(
            [(a["ok"], a["error"], a.get("real_error")) for a in (switched, removed)],
            [
                (False, "That note could not be saved.", "OSError: No space left on device"),
                (False, "That note could not be removed.", "OSError: No space left on device"),
            ],
        )

    def test_a_chat_that_cannot_be_saved_puts_no_folder_in_the_error(self) -> None:
        """What reaches the screen when a new chat or a question cannot be written (plan 118). The new chat is
        refused; the question is asked all the same, and its status carries the error."""
        full = OSError(28, "No space left on device", "/home/deck/homebrew/settings/bonsAI/chat_slots/a.json")

        async def ask() -> dict:
            await self.plugin.start_background_game_ai(
                {"question": "where is it", "chat_slot_id": self.sid, "PcIp": "127.0.0.1:11434"})
            status = dict(self.plugin._background_state)
            await self.plugin.abort_background_game_ai()
            return status

        with mock.patch.object(chat_slot_service.os, "replace", side_effect=full), \
                mock.patch("backend.ask.answer_wait_times._opener"):
            with self.assertRaises(RuntimeError) as raised:
                self._run(self.plugin.create_chat_slot({"first_question": "where is it"}))
            self.assertEqual(str(raised.exception), "Failed to save the chat: OSError: No space left on device")
            self.assertEqual(self._run(ask())["save_error"], "OSError: No space left on device")

    def test_a_chat_folder_that_cannot_be_made_puts_no_folder_in_the_error(self) -> None:
        refused = PermissionError(13, "Permission denied", "/home/deck/homebrew/settings/bonsAI/chat_slots")
        with mock.patch.object(chat_slot_service.os, "makedirs", side_effect=refused):
            with self.assertRaises(RuntimeError) as raised:
                self._run(self.plugin.create_chat_slot({"first_question": "where is it"}))
        self.assertEqual(str(raised.exception), "Failed to save the chat: PermissionError: Permission denied")


if __name__ == "__main__":
    unittest.main()
