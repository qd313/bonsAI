"""Plain words first, the real error below: the smaller spots of the back end.

The startup entry ("Start the AI with the Deck"), the address search and the two setup messages that used to send a
person to Konsole.
"""

from __future__ import annotations

import asyncio
import contextlib
import logging
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend.core.failure_words import file_error
from backend.ollama import local_ollama_setup_service as setup
from backend.ollama import ollama_local_autostart_service as autostart
from backend.ollama import ollama_mdns_discovery_service as mdns

S = "backend.ollama.local_ollama_setup_service"
A = "backend.ollama.ollama_local_autostart_service"


class TheRealErrorOfAFile(unittest.TestCase):
    def test_it_keeps_the_name_and_words_and_leaves_the_path_out(self):
        error = PermissionError(13, "Permission denied", "/home/deck/.config/systemd/user/x.service")
        self.assertEqual(file_error(error), "PermissionError: Permission denied")


class TheStartupEntry(unittest.TestCase):
    def test_a_write_that_throws_keeps_the_plain_words_and_gives_the_real_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = Path(tmp) / "home"
            (home / ".local" / "bin").mkdir(parents=True)
            (home / ".local" / "bin" / "ollama").write_text("x", encoding="utf-8")

            def refuse(*_a, **_k):
                raise PermissionError(13, "Permission denied", str(home))

            with patch.object(Path, "home", staticmethod(lambda: home)), \
                    patch(f"{A}._ollama_bin_path", return_value=home / ".local" / "bin" / "ollama"), \
                    patch(f"{A}._systemctl_available", return_value=True), \
                    patch(f"{A}._dir_writable", return_value=True), \
                    patch.object(Path, "write_text", refuse):
                out = autostart.apply_ollama_local_autostart(True)
        self.assertEqual(out["reason"], "Could not write the startup entry.")
        self.assertEqual(out["error"], "PermissionError: Permission denied")


class TheAddressSearch(unittest.TestCase):
    def test_a_socket_that_will_not_open_says_so_and_gives_the_real_error(self):
        with patch.object(mdns.socket, "socket", side_effect=OSError(19, "No such device")):
            out = mdns.discover_mdns_ollama_hosts(2)
        self.assertEqual(out["error"], "This Deck could not search your network. Type the PC's address.")
        self.assertIn("No such device", out["detail"])


class TheSetupMessages(unittest.TestCase):
    def _run(self, **answers) -> str:
        state: dict = {"phase": "running"}
        patches = {
            "_install_or_update_ollama_binary": "/x/ollama",
            "probe_ollama_http_ok": True,
            "ensure_ollama_server_listening_before_pull": True,
            "ensure_ollama_cli_home_ready": True,
            "list_installed_ollama_tags": [],
            **answers,
        }

        async def go():
            with contextlib.ExitStack() as stack:
                for name, value in patches.items():
                    stack.enter_context(patch(f"{S}.{name}", return_value=value))
                stack.enter_context(patch(f"{S}.sys.platform", "linux"))
                await setup.run_local_setup(
                    profile="tier1_essentials", state=state, logger=logging.getLogger("test"),
                    cancel_event=asyncio.Event(),
                )

        asyncio.run(go())
        return state["error"]

    def test_an_ai_that_does_not_start(self):
        plain, real = self._run(ensure_ollama_server_listening_before_pull=False).split("\n\n")
        self.assertEqual(plain, "The AI on this Deck did not start. Restart the Deck and try again.")
        self.assertEqual(real, "ollama serve did not answer, and ollama pull needs it.")

    def test_keys_that_were_not_made(self):
        plain, real = self._run(ensure_ollama_cli_home_ready=False).split("\n\n")
        self.assertEqual(plain, "The AI on this Deck could not finish setting up. Restart the Deck and try again.")
        self.assertEqual(real, "Its key file id_ed25519 was not made.")


if __name__ == "__main__":
    unittest.main()
