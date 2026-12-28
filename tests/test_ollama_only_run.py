"""Title: "Ollama only" downloads Ollama and starts it, and leaves every model alone

Purpose: The box "Install the AI on this Deck?" promises about 1.5 GB when "Starter models" is unticked. Run
the setup the way that press starts it (profile "ollama_only"), through the harness of
test_ollama_repair_run.py, with models still on the disk: none is downloaded, updated or removed.

Used for: local_ollama_setup_service.py (the "ollama_only" profile).

Solves: The press ran the same job as Update, so models still on the disk from an earlier install were
downloaded again where newer copies existed: far more than the box said.

Does not: Download or start anything real. Does not test the download itself
(tests/test_ollama_binary_install.py).
"""

from __future__ import annotations

import unittest

from backend.ollama.ollama_routing import is_valid_setup_pull_profile
from test_ollama_repair_run import run_repair
from test_ollama_update_restart import FakeDeck

NOTHING_BUT_OLLAMA = {"installs": 1, "tag_reads": 0, "pulls": [], "removals": []}


class OllamaOnlyRunTests(unittest.TestCase):
    def test_the_back_end_takes_it(self):
        self.assertTrue(is_valid_setup_pull_profile("ollama_only"))

    def test_a_deck_without_ollama_gets_ollama_and_no_model(self):
        state, asked = run_repair(FakeDeck(unit=True), profile="ollama_only", already_there=False)
        self.assertEqual((state["phase"], state.get("error", "")), ("done", ""))
        self.assertEqual(asked, NOTHING_BUT_OLLAMA)
        self.assertEqual(state["pull_tags"], [])
        self.assertEqual(state["result_line"], "Ollama 0.40.2 is ready.")

    def test_an_ollama_with_no_model_is_fetched_anew_and_no_model_is_touched(self):
        """Update the AI on a Deck with no model opens the same box, and the box says Ollama downloads."""
        state, asked = run_repair(FakeDeck(unit=True), profile="ollama_only")
        self.assertEqual(state["phase"], "done")
        self.assertEqual(asked, NOTHING_BUT_OLLAMA)


if __name__ == "__main__":
    unittest.main()
