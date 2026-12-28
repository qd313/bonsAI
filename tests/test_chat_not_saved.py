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
from backend.chats import chat_slot_service, chat_turn_recorder  # noqa: E402

LIST_REFUSED = "Failed to save the chat list: "
FULL = "OSError: No space left on device"


def full_disk():
    """Every file the chats write refuses, as a full storage does."""
    return mock.patch.object(chat_slot_service.os, "fsync", side_effect=OSError(28, "No space left on device"))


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

    async def ask_in(self, chat_id: str, question: str, answer: str, while_answering=None) -> dict:
        """One whole question, as the screen asks it ("" for a new chat that could not be made). Gives back the
        status the screen reads."""

        async def answered(*_args, **_kwargs):
            if while_answering is not None:
                while_answering()
            return {"success": True, "response": answer, "elapsed_seconds": 0.1}

        with mock.patch.object(main.Plugin, "_execute_game_ai_request", side_effect=answered), \
                mock.patch.object(main.Plugin, "load_settings", return_value={}), \
                mock.patch.object(main.Plugin, "_compose_opening_thinking_blurb", return_value=("Thinking", None)):
            payload = {"question": question, "PcIp": "127.0.0.1:11434"}
            ack = await self.plugin.start_background_game_ai({**payload, **({"chat_slot_id": chat_id} if chat_id else {})})
            self.assertTrue(ack.get("accepted"), ack)
            await self.plugin._background_task
            return await self.plugin.get_background_game_ai_status()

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


class SavedChatThatCannotBeWrittenTests(ChatFolderTests):
    """The chat is there already, and its file cannot be written."""

    def setUp(self) -> None:
        super().setUp()
        self.sid = chat_slot_service.create_slot(self.dir, label="kept")["id"]

    def saved(self) -> list:
        return [(t["role"], t["text"]) for t in chat_slot_service.load_slot(self.dir, self.sid)["turns"]]

    def ask(self, question: str, answer: str, while_answering=None):
        return self.ask_in(self.sid, question, answer, while_answering)

    def test_the_question_is_still_asked_and_answered_and_the_status_says_why(self) -> None:
        with full_disk():
            status = self._run(self.ask("where is it", "Behind the mill."))
        self.assertEqual((status["status"], status["response"]), ("completed", "Behind the mill."))
        self.assertEqual((status["save_error"], status["kept_in_chat"]), (FULL, False))
        self.assertEqual(self.saved(), [])

    def test_both_go_in_at_the_next_question_once_saving_works(self) -> None:
        with full_disk():
            self._run(self.ask("where is it", "Behind the mill."))
        status = self._run(self.ask("and then", "Go north."))
        self.assertNotIn("save_error", status)
        self.assertTrue(status["kept_in_chat"])
        self.assertEqual(self.saved(), [
            ("user", "where is it"), ("assistant", "Behind the mill."), ("user", "and then"), ("assistant", "Go north.")])

    def test_the_storage_filling_in_the_middle_of_an_answer_loses_nothing(self) -> None:
        disk = full_disk()
        status = self._run(self.ask("where is it", "Behind the mill.", while_answering=disk.start))
        disk.stop()
        self.assertEqual((status["status"], status["save_error"]), ("completed", FULL))
        self.assertEqual(self.saved(), [("user", "where is it")])
        self._run(self.ask("and then", "Go north."))
        self.assertEqual([text for _role, text in self.saved()], ["where is it", "Behind the mill.", "and then", "Go north."])

    def test_an_answer_is_never_written_in_without_its_question(self) -> None:
        disk = full_disk()
        disk.start()
        status = self._run(self.ask("where is it", "Behind the mill.", while_answering=disk.stop))
        self.assertNotIn("save_error", status)  # saving came back before the answer: both are in
        self.assertEqual(self.saved(), [("user", "where is it"), ("assistant", "Behind the mill.")])

    def test_stop_still_stops_while_the_chat_cannot_be_written(self) -> None:
        async def run():
            async def waits(*_args, **_kwargs):
                await asyncio.sleep(30)

            with full_disk(), mock.patch.object(main.Plugin, "_execute_game_ai_request", side_effect=waits), \
                    mock.patch.object(main.Plugin, "load_settings", return_value={}), \
                    mock.patch.object(main.Plugin, "_compose_opening_thinking_blurb", return_value=("Thinking", None)):
                await self.plugin.start_background_game_ai(
                    {"question": "where is it", "PcIp": "127.0.0.1:11434", "chat_slot_id": self.sid})
                await self.plugin.abort_background_game_ai()
                return await self.plugin.get_background_game_ai_status()

        status = self._run(run())
        self.assertEqual((status["status"], status["save_error"]), ("cancelled", FULL))

    def test_the_chats_running_subject_failing_to_save_costs_no_answer(self) -> None:
        """It is written while the question is answered: an error there turned the answer into an error."""
        with full_disk():
            self._run(chat_turn_recorder.save_chat_subject(self.plugin, self.sid, {"name": "Hornet"}))

    def test_the_chat_list_alone_refusing_is_not_a_chat_that_was_not_saved(self) -> None:
        """The question and the answer are in the chat's own file, and are not written twice later."""
        blocked = self.block_the_chat_list()
        status = self._run(self.ask("where is it", "Behind the mill."))
        self.assertNotIn("save_error", status)
        os.rmdir(blocked)
        self._run(self.ask("and then", "Go north."))
        self.assertEqual([text for _role, text in self.saved()], ["where is it", "Behind the mill.", "and then", "Go north."])


class NewChatSavedLaterTests(ChatFolderTests):
    """The new chat could not be made at all; its screen still holds the question and the answer."""

    def make_a_chat(self, keep_unsaved: bool) -> str:
        made = self._run(self.plugin.create_chat_slot(
            {"first_question": "and then", **({"keep_unsaved": True} if keep_unsaved else {})}))
        return made["slot"]["id"]

    def texts(self, chat_id: str) -> list:
        return [turn["text"] for turn in chat_slot_service.load_slot(self.dir, chat_id)["turns"]]

    def ask_while_no_chat_can_be_made(self) -> None:
        blocked = self.block_the_chat_list()
        with self.assertRaises(RuntimeError):
            self.make_a_chat(keep_unsaved=False)
        status = self._run(self.ask_in("", "where is it", "Behind the mill."))
        self.assertEqual((status["status"], status["kept_in_chat"]), ("completed", False))
        os.rmdir(blocked)

    def test_what_is_on_screen_goes_into_the_chat_made_for_the_next_question(self) -> None:
        self.ask_while_no_chat_can_be_made()
        chat = self.make_a_chat(keep_unsaved=True)
        self.assertEqual(self.texts(chat), ["where is it", "Behind the mill."])
        self.assertEqual(chat_slot_service.list_slot_summaries(self.dir)[0]["label"], "where is it")
        self._run(self.ask_in(chat, "and then", "Go north."))
        self.assertEqual(self.texts(chat), ["where is it", "Behind the mill.", "and then", "Go north."])

    def test_a_new_chat_left_behind_goes_into_no_other(self) -> None:
        self.ask_while_no_chat_can_be_made()
        chat = self.make_a_chat(keep_unsaved=False)
        self.assertEqual(self.texts(chat), [])
        self.assertEqual(self.texts(self.make_a_chat(keep_unsaved=True)), [])

    def test_clear_session_forgets_it(self) -> None:
        self.ask_while_no_chat_can_be_made()
        self._run(self.plugin.forget_background_game_ai())
        self.assertEqual(self.texts(self.make_a_chat(keep_unsaved=True)), [])


if __name__ == "__main__":
    unittest.main()
