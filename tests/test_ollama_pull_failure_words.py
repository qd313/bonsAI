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
import tempfile
import unittest
from unittest.mock import patch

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

    def test_missing_key_files_say_to_restart_the_deck(self):
        raw = _failure("Error: could not read /home/deck/.ollama/id_ed25519: no such file or directory")
        self.assertEqual(
            plain_pull_failure(raw),
            "The AI on this Deck could not finish setting up. Restart the Deck and try again.",
        )
        # A run that draws this line whole leads with what to do, and names no button that is not on the tab then.
        self.assertTrue(raw.startswith("The AI on this Deck could not finish setting up"), raw)
        self.assertIn("Restart the Deck", raw)
        self.assertNotIn("Install Ollama", raw)

    def test_an_unknown_failure_does_not_claim_a_cause(self):
        out = plain_pull_failure(_failure("Error: something odd happened"))
        self.assertEqual(out, "The download did not finish. Try again.")

    def test_a_stop_of_the_decks_own_ai_is_not_a_lost_connection(self):
        for tail in (
            'Error: Post "http://127.0.0.1:11434/api/pull": dial tcp 127.0.0.1:11434: connect: connection refused',
            "Error: Get http://localhost:11434/api/tags: connection reset by peer",
            "Error: Get http://[::1]:11434/api/tags: connection refused",
            "Error: unexpected EOF",
        ):
            with self.subTest(tail=tail):
                self.assertEqual(plain_pull_failure(_failure(tail)), "The download did not finish. Try again.")

    def test_a_name_lookup_that_times_out_prints_the_bare_address_and_is_a_lost_connection(self):
        out = plain_pull_failure(_failure("Error: dial tcp: lookup registry.ollama.ai on 127.0.0.1:53: read udp 127.0.0.1: i/o timeout"))
        self.assertEqual(out, "No connection to the download site. Try again.")

    def test_max_retries_always_means_no_connection_with_an_end_of_file_or_without(self):
        for tail in ("Error: max retries exceeded: unexpected EOF", "Error: max retries exceeded: EOF", "Error: max retries exceeded"):
            with self.subTest(tail=tail):
                self.assertEqual(plain_pull_failure(_failure(tail)), "No connection to the download site. Try again.")

    def test_an_end_of_file_with_a_real_network_clue_is_still_a_lost_connection(self):
        out = plain_pull_failure(_failure("Error: unexpected EOF", "dial tcp 1.2.3.4:443: no route to host"))
        self.assertEqual(out, "No connection to the download site. Try again.")

    def test_a_full_disk_is_not_called_a_lost_connection_even_when_both_words_are_there(self):
        out = plain_pull_failure(_failure("Error: connection reset by peer", "Error: no space left on device"))
        self.assertIn("room", out)

    def test_errors_from_before_the_download_keep_their_own_words(self):
        for msg in (
            "The AI on this Deck did not start. Restart the Deck and try again.\n\nollama serve did not answer, and ollama pull needs it.",
            "Cancelled.",
            "Custom pull profile requires pull_tags.",
            "",
        ):
            with self.subTest(msg=msg):
                self.assertEqual(plain_pull_failure(msg), "")


class TheStatusCarriesTheSentence(unittest.TestCase):
    def setUp(self) -> None:
        # A cancelled run cleans its models folder: point that at a throwaway one, never the real one.
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        patcher = patch.dict("os.environ", {"OLLAMA_MODELS": tmp.name})
        patcher.start()
        self.addCleanup(patcher.stop)

    def _run(self, pull, profile="custom", cancel=None):
        return run_custom_setup(FakeAI(up=True), pull, cancel or asyncio.Event(), profile=profile)

    def test_a_failed_pull_ends_with_error_plain_next_to_its_own_error(self):
        state = self._run(lambda *_a: (False, _failure("Error: max retries exceeded: no route to host")))
        self.assertEqual(state["phase"], "failed")
        self.assertEqual(state["error_plain"], "No connection to the download site. Try again.")
        self.assertIn("no route to host", state["error"])

    def _cancelled(self, installed, tags=("qwen3:1.7b",), pull=None):
        from backend.ollama.ollama_tags_read_state import failed_read

        cancel = asyncio.Event()

        def stop(*_a):
            cancel.set()
            return False, "Cancelled."

        def read(*_a, **_k):
            return failed_read() if installed is None else list(installed)

        S = "backend.ollama.local_ollama_setup_service"
        return run_custom_setup(FakeAI(up=True), pull or stop, cancel, tags=tags, extra={f"{S}.list_installed_ollama_tags": {"side_effect": read}})

    def test_a_cancel_says_the_model_is_not_installed_when_it_is_not(self):
        state = self._cancelled(["other:1"])
        self.assertEqual(state["phase"], "cancelled")
        self.assertEqual(state["still_installed"], [])

    def test_a_cancel_says_so_when_the_model_was_already_installed(self):
        self.assertEqual(self._cancelled(["qwen3:1.7b", "other:1"])["still_installed"], ["qwen3:1.7b"])

    def test_a_download_that_finished_as_cancel_landed_counts_as_installed(self):
        cancel_holder = {}

        def pull(*_a):
            cancel_holder["e"].set()
            return True, ""

        cancel = asyncio.Event()
        cancel_holder["e"] = cancel
        from backend.ollama.ollama_tags_read_state import failed_read  # noqa: F401

        S = "backend.ollama.local_ollama_setup_service"
        state = run_custom_setup(FakeAI(up=True), pull, cancel, tags=("qwen3:1.7b",), extra={f"{S}.list_installed_ollama_tags": {"return_value": ["qwen3:1.7b"]}})
        self.assertEqual(state["phase"], "cancelled")
        self.assertEqual(state["still_installed"], ["qwen3:1.7b"])

    def test_a_latest_suffix_is_the_same_model(self):
        self.assertEqual(self._cancelled(["nomic-embed-text:latest"], tags=("nomic-embed-text",))["still_installed"], ["nomic-embed-text"])

    def test_no_answer_from_ollama_leaves_the_field_out(self):
        state = self._cancelled(None)
        self.assertEqual(state["phase"], "cancelled")
        self.assertNotIn("still_installed", state)

    def test_a_failed_pull_carries_no_installed_list(self):
        state = self._run(lambda *_a: (False, _failure("Error: no route to host")))
        self.assertNotIn("still_installed", state)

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
