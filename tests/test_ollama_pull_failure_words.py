"""Title: A failed model download says why in one plain sentence

Purpose: When a download of the models a person picked fails, the Ollama tab and the bar say "Could not download <name>"
and then one plain sentence: no connection, no room on the Deck, a name that is not in the library, missing key files,
or (when nothing more is known) that it did not finish. These tests feed the sentence the real failure text of
format_ollama_pull_failure (the shape the setup run really writes) and check the status the run ends with.
Used for: ollama_pull_failure_words.py through run_local_setup in local_ollama_setup_service.py.
Does not: Run Ollama, or draw the words (src/features/ai-connection/pullWords.test.tsx does).
"""

from __future__ import annotations

import asyncio
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from ollama_fake_ai import FakeAI, run_custom_setup  # noqa: E402

from backend.ollama.ollama_pull_failure_text import format_ollama_pull_failure  # noqa: E402
from backend.ollama.ollama_pull_failure_words import plain_pull_failure  # noqa: E402

TAG = "qwen3:1.7b"


def _failure(*tail: str) -> str:
    return format_ollama_pull_failure(TAG, 1, list(tail))


class EachFailureGetsItsOwnSentence(unittest.TestCase):
    def test_no_route_and_other_network_trouble_is_no_connection(self):
        for tail in (
            "Error: max retries exceeded: no route to host",
            'Error: pull model manifest: Get "https://registry.ollama.ai/v2/library/qwen3/manifests/1.7b": dial tcp: lookup registry.ollama.ai: no such host',
            "Error: Post: dial tcp 1.2.3.4:443: i/o timeout",
            "Error: read tcp: connection reset by peer",
            "Error: net/http: TLS handshake timeout",
            "Error: network is unreachable",
        ):
            with self.subTest(tail=tail):
                self.assertEqual(plain_pull_failure(_failure("pulling manifest ⠋", tail)), "No connection to the download site. Try again.")

    def test_a_full_disk_says_so(self):
        out = plain_pull_failure(_failure("pulling 4a1e: 44%", "Error: write /home/deck/.ollama/models/blobs/sha256-x-partial: no space left on device"))
        self.assertIn("room", out)
        self.assertNotIn("connection", out)

    def test_a_name_that_is_not_in_the_library_says_so(self):
        out = plain_pull_failure(_failure("pulling manifest", "Error: pull model manifest: file does not exist"))
        self.assertEqual(out, "That name is not in the Ollama library. Check the spelling and try again.")

    def test_missing_key_files_say_what_to_press(self):
        out = plain_pull_failure(_failure("Error: could not read /home/deck/.ollama/id_ed25519: no such file or directory"))
        self.assertIn("Install Ollama", out)

    def test_an_unknown_failure_does_not_claim_a_cause(self):
        out = plain_pull_failure(_failure("Error: something odd happened"))
        self.assertEqual(out, "The download did not finish. Try again.")

    def test_a_full_disk_is_not_called_a_lost_connection_even_when_both_words_are_there(self):
        out = plain_pull_failure(_failure("Error: connection reset by peer", "Error: no space left on device"))
        self.assertIn("room", out)

    def test_errors_from_before_the_download_keep_their_own_words(self):
        for msg in (
            "Ollama server is not running on localhost:11434 — ``ollama pull`` needs the API. Opening Desktop Konsole and running ``ollama serve`` once fixes this.",
            "Cancelled.",
            "Custom pull profile requires pull_tags.",
            "",
        ):
            with self.subTest(msg=msg):
                self.assertEqual(plain_pull_failure(msg), "")


class TheStatusCarriesTheSentence(unittest.TestCase):
    def _run(self, pull, profile="custom", cancel=None):
        return run_custom_setup(FakeAI(up=True), pull, cancel or asyncio.Event(), profile=profile)

    def test_a_failed_pull_ends_with_error_plain_next_to_its_own_error(self):
        state = self._run(lambda *_a: (False, _failure("Error: max retries exceeded: no route to host")))
        self.assertEqual(state["phase"], "failed")
        self.assertEqual(state["error_plain"], "No connection to the download site. Try again.")
        self.assertIn("no route to host", state["error"])

    def test_a_cancel_carries_no_sentence(self):
        cancel = asyncio.Event()

        def pull(*_a):
            cancel.set()
            return False, "Cancelled."

        state = self._run(pull, cancel=cancel)
        self.assertEqual(state["phase"], "cancelled")
        self.assertEqual(state.get("error_plain", ""), "")

    def test_a_finished_pull_carries_none(self):
        state = self._run(lambda *_a: (True, ""))
        self.assertEqual(state["phase"], "done")
        self.assertEqual(state.get("error_plain", ""), "")


if __name__ == "__main__":
    unittest.main()
