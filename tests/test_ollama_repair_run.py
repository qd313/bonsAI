"""Title: "Repair the AI" downloads Ollama and starts it, and touches no model

Purpose: Run the setup the way the Repair button starts it, against the small fake Deck of
test_ollama_update_restart.py, and check what a person is owed by the box's words: "Downloads the AI
program again, about 1.5 GB, and starts it. Your models stay." No model is downloaded, updated or
removed. The program is put in place anew even when the Deck already has the newest one, and the
running AI is stopped and started even when it answers on that same version.

Used for: local_ollama_setup_service.py (the "repair" profile), ollama_server_restart.py
(replace_every_server).

Solves: Repair ran the same job as Update, so it also downloaded newer copies of every installed
model: many gigabytes nobody asked for.

Does not: Download or start anything real. Does not test the download itself
(tests/test_ollama_binary_install.py).
"""

from __future__ import annotations

import asyncio
import unittest
from unittest.mock import patch

from backend.ollama import local_ollama_setup_service as setup
from backend.ollama import ollama_server_restart as restart
from backend.ollama.ollama_routing import is_valid_setup_pull_profile
from test_ollama_update_restart import S, FakeDeck


class RepairDeck(FakeDeck):
    """The same fake Deck, where stopping the start-up service takes its server down."""

    def systemctl(self, args, timeout=45.0, cancelled=None):
        if args[0] == "stop" and self.unit and self.unit_reachable and args[1:] == [restart.AUTOSTART_UNIT_NAME]:
            self.calls.append(("systemctl", *args))
            self.up = self.stuck = False
            self.pids = []
            return 0, ""
        return super().systemctl(args, timeout, cancelled)


def _same_version(deck: FakeDeck) -> FakeDeck:
    deck.server_v = deck.binary_v
    return deck


def run_repair(
    deck: FakeDeck,
    *,
    install: tuple[bool, str] | Exception = (True, ""),
    profile: str = "repair",
    already_there: bool = True,
) -> tuple[dict, dict]:
    """The status the tab reads after a yes to "Repair the AI?" (or to another run's box, `profile`), and what the
    run asked of the world. The models on the disk are a:1 and b:2; `already_there` False starts with no Ollama."""
    state: dict = {"phase": "running"}
    asked: dict = {"installs": 0, "tag_reads": 0, "pulls": [], "removals": []}
    found = ["/x/ollama" if already_there else None]

    def installer(*_a, **_k):
        asked["installs"] += 1
        if isinstance(install, Exception):
            raise install
        found[0] = "/x/ollama"
        return install

    def tags(*_a, **_k):
        asked["tag_reads"] += 1
        return ["a:1", "b:2"]

    async def go():
        with (
            patch(f"{S}.resolve_ollama_executable", side_effect=lambda *_a, **_k: found[0]),
            patch(f"{S}.run_official_linux_install", side_effect=installer),
            patch(f"{S}._prepend_home_local_bin_to_environ"),
            patch(f"{S}.probe_ollama_http_ok", side_effect=lambda *_a, **_k: deck.up and not deck.stuck),
            patch(f"{S}.ensure_ollama_server_listening_before_pull", side_effect=lambda *_a, **_k: deck.up or deck.start_direct(None)),
            patch(f"{S}.ensure_ollama_cli_home_ready", return_value=True),
            patch(f"{S}.list_installed_ollama_tags", side_effect=tags),
            patch(f"{S}.run_ollama_pull", side_effect=lambda _b, tag, *_a, **_k: (asked["pulls"].append(tag), (True, ""))[1]),
            patch(f"{S}.run_ollama_rm", side_effect=lambda _b, tag: (asked["removals"].append(tag), (True, ""))[1]),
            patch(f"{S}.sys.platform", "linux"),
        ):
            await setup.run_local_setup(
                profile=profile,
                state=state,
                logger=type("L", (), {"info": lambda *a, **k: None, "exception": lambda *a, **k: None})(),
                cancel_event=asyncio.Event(),
            )

    with deck:
        asyncio.run(go())
    return state, asked


class RepairRunTests(unittest.TestCase):
    def test_the_back_end_takes_a_repair(self):
        self.assertTrue(is_valid_setup_pull_profile("repair"))

    def test_a_repair_downloads_the_program_and_no_model(self):
        state, asked = run_repair(RepairDeck(unit=True))
        self.assertEqual((state["phase"], state["error"] if "error" in state else ""), ("done", ""))
        self.assertEqual(asked, {"installs": 1, "tag_reads": 0, "pulls": [], "removals": []})
        self.assertEqual(state["pull_tags"], [])
        self.assertEqual(state["result_line"], "Downloaded Ollama 0.40.2 and started it. Your models stay.")

    def test_the_newest_program_is_still_put_in_place_and_started_anew(self):
        """An AI that answers the version question, on the version just downloaded, runs from files that are gone."""
        for unit in (True, False):
            with self.subTest(start_up_service=unit):
                deck = _same_version(RepairDeck(unit=unit))
                state, asked = run_repair(deck)
                self.assertEqual(asked["installs"], 1)
                self.assertNotIn(1669, deck.pids, "the old server is still running")
                self.assertEqual((state["phase"], deck.up), ("done", True))
                self.assertIn("and started it", state["result_line"])
                started = ("systemctl", "start", restart.AUTOSTART_UNIT_NAME) if unit else ("direct", False)
                self.assertIn(started, deck.calls)

    def test_a_hanging_server_is_stopped_and_a_new_one_started(self):
        deck = _same_version(RepairDeck(unit=False))
        deck.stuck = True
        state, _asked = run_repair(deck)
        self.assertIn(("kill", 1669), [c[:2] for c in deck.calls])
        self.assertEqual((state["phase"], deck.stuck, deck.up), ("done", False, True))

    def test_a_server_that_cannot_be_stopped_asks_for_a_restart_of_the_deck(self):
        deck = _same_version(RepairDeck(unit=False, killable=False))
        state, _asked = run_repair(deck)
        self.assertEqual(state["result_line"], "Downloaded Ollama 0.40.2. Restart the Deck to use it.")

    def test_no_internet_leaves_the_old_program_and_the_running_server_alone(self):
        deck = _same_version(RepairDeck(unit=True))
        state, asked = run_repair(deck, install=(False, "Could not resolve host: github.com"))
        self.assertEqual(state["phase"], "failed")
        self.assertIn("github.com", state["error"])
        self.assertEqual((deck.calls, deck.pids, asked["pulls"]), ([], [1669], []))


if __name__ == "__main__":
    unittest.main()
