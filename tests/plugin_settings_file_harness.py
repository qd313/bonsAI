"""Title: A real Plugin reading and writing a throwaway settings.json

Purpose: The set-up that tests driving Plugin RPCs against a settings file on disk share: a temporary
folder, Plugin._settings_path pointed at a settings.json inside it, and decky's settings folder
pointed at the same place, plus the two one-line helpers for writing and reading that file, and a chat
with a question waiting for its answer.
Used for: test_merge_pulled_tags_rpc.py, test_delete_model_cleans_routing_orders.py and the Stop tests
(test_stop_keeps_prose_around_broken_tags.py, test_stop_keeps_the_last_letters.py).
Solves: each of those files carried its own copy of these lines, which the copy-paste gate counts.
Does not: stub anything a single test needs on top (the local-Ollama gate, `ollama rm`); each test
file patches those itself.
"""

import json
import os
import tempfile
import time
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, ride_out_held_files

install_fcntl_and_decky_stubs()

from main import Plugin  # noqa: E402

from backend.chats import chat_slot_service  # noqa: E402


class PluginSettingsFileMixin:
    """Mix into an IsolatedAsyncioTestCase and call start_plugin_with_settings_file() in asyncSetUp."""

    def start_plugin_with_settings_file(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        ride_out_held_files(self.addCleanup)
        self.settings_dir = tmp.name
        self.settings_path = os.path.join(self.settings_dir, "settings.json")
        os.makedirs(self.settings_dir, exist_ok=True)

        self.plugin = Plugin()
        patcher = patch.object(Plugin, "_settings_path", return_value=self.settings_path)
        patcher.start()
        self.addCleanup(patcher.stop)

        import decky

        decky.DECKY_PLUGIN_SETTINGS_DIR = self.settings_dir

    def start_waiting_question(self, request_id: int) -> None:
        """A plugin with a new chat and a question waiting for its answer, as the Ask button leaves them."""
        self.start_plugin_with_settings_file()
        self._write_settings({})
        self.slot_id = chat_slot_service.create_slot(self.settings_dir, first_question="q")["id"]
        self.plugin._background_state = {
            "status": "pending", "request_id": request_id, "response": "Thinking...", "started_at": time.time(),
        }
        self.plugin._chat_slot_by_request[request_id] = self.slot_id
        self.plugin._reset_partial_stream_snapshot(request_id)
        slots = patch.object(Plugin, "_chat_slots_settings_dir", return_value=self.settings_dir)
        slots.start()
        self.addCleanup(slots.stop)

    def _write_settings(self, data: dict) -> None:
        with open(self.settings_path, "w", encoding="utf-8") as f:
            json.dump(data, f)

    def _read_settings(self) -> dict:
        with open(self.settings_path, encoding="utf-8") as f:
            return json.load(f)
