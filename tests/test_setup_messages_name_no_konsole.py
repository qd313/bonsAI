"""The setup messages that sent a person to Konsole, a shell or a key file say what to do on a Deck, with the real
error under them."""

import asyncio
import subprocess
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ollama import local_ollama_setup_service as setup  # noqa: E402

INSTALL_PLAIN = "The AI could not be installed on this Deck. Check the internet connection, then try again."
STDERR = "  % Total\n curl: (6) Could not resolve host: ollama.com\n/home/deck/.cache/x: No space left on device\n\n"


def _run(profile: str, state: dict) -> dict:
    asyncio.run(
        setup.run_local_setup(
            profile=profile, state=state, logger=mock.Mock(), cancel_event=asyncio.Event(),
        )
    )
    return state


class SetupMessagesNameNoKonsoleTests(unittest.TestCase):
    def setUp(self) -> None:
        for name, value in (
            ("resolve_ollama_executable", mock.Mock(return_value="")),
            ("probe_ollama_http_ok", mock.Mock(return_value=False)),
            ("sys", mock.Mock(platform="linux")),
        ):
            patcher = mock.patch.object(setup, name, value)
            patcher.start()
            self.addCleanup(patcher.stop)

    def _install_fails(self, err: str) -> str:
        with mock.patch.object(setup, "run_official_linux_install", return_value=(False, err)):
            return _run("update_installed", {})["error"]

    def test_a_failed_install_says_plain_words_and_the_installers_last_line(self) -> None:
        self.assertEqual(self._install_fails(STDERR), f"{INSTALL_PLAIN}\n\n~/.cache/x: No space left on device")

    def test_an_install_that_ran_out_of_time_says_so(self) -> None:
        late = subprocess.TimeoutExpired(cmd="sh", timeout=600)
        with mock.patch.object(setup, "_prefer_user_prefix_ollama_install_linux", return_value=False), \
                mock.patch.object(setup.subprocess, "run", side_effect=OSError("no sudo here")), \
                mock.patch.object(setup, "run_cancellable", side_effect=late):
            ok, err = setup.run_official_linux_install(lambda _line: None, lambda: False)
        self.assertFalse(ok)
        self.assertEqual(err, "The installer did not finish in 10 minutes.")

    def test_a_download_with_no_ai_on_the_deck_says_to_press_install(self) -> None:
        state = _run("custom", {"pull_tags": ["qwen3:4b"]})
        self.assertEqual(
            state["error"],
            "The AI is not installed on this Deck. Press Install Ollama on the AI tab, then try again."
            "\n\nThe ollama program was not found.",
        )

    def test_an_ai_that_installed_but_cannot_be_found_says_to_restart_the_deck(self) -> None:
        with mock.patch.object(setup, "run_official_linux_install", return_value=(True, "")):
            error = _run("update_installed", {})["error"]
        self.assertEqual(
            error,
            "The AI was installed but could not be found. Restart the Deck and try again."
            "\n\nThe installer finished, but the ollama program was not found on PATH.",
        )

    def test_a_download_that_cannot_make_the_key_file_says_to_restart_the_deck(self) -> None:
        with mock.patch.object(setup, "ensure_ollama_cli_home_ready", return_value=False):
            ok, error = setup.run_ollama_pull("/x/ollama", "tiny:1b", lambda _line: None, lambda: False)
        self.assertFalse(ok)
        self.assertEqual(
            error,
            "The AI on this Deck could not finish setting up. Restart the Deck and try again."
            "\n\nIts key file id_ed25519 was not made.",
        )


if __name__ == "__main__":
    unittest.main()
