"""The Update AI & models button must leave the SERVER on the new version, not just the file.

Found on the Deck 2026-10-09: the program file was 0.40.2 but the server that answered had run
for three days and said 0.34.1, so the tab never showed the update. These tests use a small fake
world: updating writes a new program file, and the fake server keeps answering with the OLD
version until something stops and starts it. A pass means the version the server reports after
the run is the new one.
"""

from __future__ import annotations

import asyncio
import signal
import unittest
from unittest.mock import patch

from backend.ollama import local_ollama_setup_service as setup
from backend.ollama import ollama_server_restart as restart

R = "backend.ollama.ollama_server_restart"
S = "backend.ollama.local_ollama_setup_service"


class FakeDeck:
    """Old server running, new program file on disk. Only a stop+start (or a unit restart) fixes it."""

    def __init__(self, *, unit: bool, unit_reachable: bool = True, pids: list[int] | None = None, killable: bool = True):
        self.binary_v = "0.40.2"
        self.server_v = "0.34.1"
        self.up = True
        self.unit = unit
        self.unit_reachable = unit_reachable
        self.pids = [1669] if pids is None else list(pids)
        self.killable = killable
        self.stuck = False  # up, holding its port, and giving no model list
        self.calls: list[tuple] = []
        self.t = 0.0

    def fetch(self, timeout_seconds: float = 2.5) -> str:
        return self.server_v if self.up else ""

    def systemctl(self, args, timeout=45.0, cancelled=None):
        self.calls.append(("systemctl", *args))
        if not self.unit_reachable:
            return 1, "Failed to connect to bus: No medium found"
        if args[0] in ("restart", "start") and args[1:] == [restart.AUTOSTART_UNIT_NAME]:
            self.up, self.server_v = True, self.binary_v
            self.pids = [4242]
            return 0, ""
        return 5, "Unit ollama.service not found."

    def kill(self, pid, sig):
        self.calls.append(("kill", pid, sig))
        if self.killable and pid in self.pids:
            self.up = self.stuck = False
            self.pids.remove(pid)

    def control(self) -> restart.ServeControl:
        return restart.ServeControl(self.start_direct, lambda: None, lambda: None)

    def start_direct(self, unit_env):
        self.calls.append(("direct", unit_env is not None))
        self.up, self.server_v = True, self.binary_v
        self.pids = [4343]
        return True

    def patches(self):
        return [
            patch(f"{R}.fetch_server_version", side_effect=self.fetch),
            patch(f"{R}.read_binary_version", side_effect=lambda _b, _e=None: self.binary_v),
            patch(f"{R}._unit_installed", side_effect=lambda: self.unit),
            patch(f"{R}._run_user_systemctl", side_effect=self.systemctl),
            patch(f"{R}.find_ollama_serve_pids", side_effect=lambda: list(self.pids)),
            patch(f"{R}._send_signal", side_effect=self.kill),
            patch(f"{R}._model_list_answers", side_effect=lambda *_a: self.up and not self.stuck),
            patch(f"{S}._serve_control", side_effect=lambda _l, _b: self.control()),
            patch(f"{R}._now", side_effect=lambda: self.t),
            patch(f"{R}._sleep", side_effect=lambda s: setattr(self, "t", self.t + s)),
        ]

    def __enter__(self):
        for p in self.patches():
            p.start()
        return self

    def __exit__(self, *_a):
        patch.stopall()


def run_restart(deck: "FakeDeck") -> dict:
    with deck:
        return restart.restart_server_onto_new_binary(lambda _m: None, "/x/ollama", deck.control())


class RestartOntoNewBinaryTests(unittest.TestCase):
    def test_a_unit_started_server_is_restarted_through_its_real_unit_name(self):
        deck = FakeDeck(unit=True)
        out = run_restart(deck)
        self.assertEqual(out["how"], "unit")
        self.assertEqual(out["server_version"], "0.40.2")
        self.assertIn(("systemctl", "restart", "bonsai-ollama-autostart.service"), deck.calls)
        # the old code only ever asked for a unit called "ollama"
        self.assertNotIn(("systemctl", "restart", "ollama"), deck.calls)

    def test_the_unit_name_here_matches_the_one_the_plugin_writes(self):
        from backend.ollama.ollama_local_autostart_service import UNIT_NAME

        self.assertEqual(restart.AUTOSTART_UNIT_NAME, UNIT_NAME)

    def test_a_server_the_plugin_started_is_stopped_and_started_again(self):
        deck = FakeDeck(unit=False)
        out = run_restart(deck)
        self.assertEqual(out["how"], "direct")
        self.assertEqual(out["server_version"], "0.40.2")
        self.assertIn(("kill", 1669, signal.SIGTERM), deck.calls)
        self.assertIn(("direct", False), deck.calls)

    def test_a_unit_that_cannot_be_reached_falls_back_to_stopping_the_process(self):
        deck = FakeDeck(unit=True, unit_reachable=False)
        out = run_restart(deck)
        self.assertEqual(out["server_version"], "0.40.2")
        self.assertIn(("kill", 1669, signal.SIGTERM), deck.calls)
        # restarted with the startup unit's own settings so the memory limit does not change
        self.assertIn(("direct", True), deck.calls)

    def test_a_server_that_cannot_be_identified_is_left_alone_and_says_so(self):
        deck = FakeDeck(unit=False, pids=[])
        out = run_restart(deck)
        self.assertTrue(out["needs_device_restart"])
        self.assertEqual(out["server_version"], "0.34.1")
        self.assertFalse([c for c in deck.calls if c[0] in ("kill", "direct")])

    def test_nothing_is_touched_when_the_server_already_runs_the_new_version(self):
        deck = FakeDeck(unit=True)
        deck.server_v = "0.40.2"
        out = run_restart(deck)
        self.assertEqual(out["how"], "current")
        self.assertEqual(deck.calls, [])

    def test_nothing_is_done_when_no_server_is_running(self):
        deck = FakeDeck(unit=True)
        deck.up = False
        out = run_restart(deck)
        self.assertEqual(out["how"], "not-running")
        self.assertEqual(deck.calls, [])


class RepairStopsAStuckServerTests(unittest.TestCase):
    """"Repair the AI": an AI that hangs, or answers with an error, is stopped so that a new one can start."""

    def _stop(self, deck: FakeDeck) -> bool:
        with deck:
            return restart.stop_stuck_server(lambda _m: None, deck.control())

    def test_a_server_that_hangs_outside_the_service_is_stopped(self):
        deck = FakeDeck(unit=False)
        deck.stuck = True
        self.assertTrue(self._stop(deck))
        self.assertEqual([c[:2] for c in deck.calls], [("kill", 1669)])
        self.assertEqual(deck.pids, [])

    def test_one_that_answers_is_left_alone(self):
        deck = FakeDeck(unit=False)
        self.assertTrue(self._stop(deck))
        self.assertEqual((deck.calls, deck.pids), ([], [1669]))

    def test_one_that_will_not_stop_is_said_so(self):
        deck = FakeDeck(unit=False, killable=False)
        deck.stuck = True
        self.assertFalse(self._stop(deck))


class VersionReadingTests(unittest.TestCase):
    def test_the_client_line_wins_when_the_server_is_older(self):
        text = "ollama version is 0.34.1\nWarning: client version is 0.40.2\n"
        self.assertEqual(restart.parse_binary_version(text), "0.40.2")

    def test_a_single_line_is_the_version(self):
        self.assertEqual(restart.parse_binary_version("ollama version is 0.40.2"), "0.40.2")


class ResultLineTests(unittest.TestCase):
    def test_an_update_with_no_models_points_at_the_ai_models_button(self):
        """Browse models is gone from the Ollama tab (plan 107 lane M2): the line names the button that is there."""
        line = restart.update_result_line("update_installed", [], {"how": "unit"}, server_v="0.40.2", binary_v="0.40.2")
        self.assertIn("Updated to Ollama 0.40.2 and restarted it.", line)
        self.assertIn("Use AI models (on the AI tab) to download one", line)
        self.assertNotIn("Browse models", line)

    def test_a_first_install_says_what_is_ready(self):
        line = restart.update_result_line("tier1_essentials", ["a:1"], {}, server_v="0.40.2", binary_v="0.40.2")
        self.assertEqual(line, "Ollama 0.40.2 is ready. Downloaded 1 model.")


class UnitSettingsTests(unittest.TestCase):
    def test_the_unit_files_own_environment_is_what_a_direct_start_uses(self):
        import tempfile
        from pathlib import Path

        from backend.ollama.ollama_local_autostart_service import _unit_file_contents

        with tempfile.TemporaryDirectory() as td:
            unit_dir = Path(td) / ".config" / "systemd" / "user"
            unit_dir.mkdir(parents=True)
            (unit_dir / restart.AUTOSTART_UNIT_NAME).write_text(_unit_file_contents(Path("/h/ollama")), encoding="utf-8")
            with patch.object(Path, "home", return_value=Path(td)):
                env = restart._unit_environment()
        self.assertEqual(env["OLLAMA_MAX_LOADED_MODELS"], "2")
        self.assertEqual(env["OLLAMA_VULKAN"], "1")


class WakingAStoppedServerTests(unittest.TestCase):
    def test_the_wake_up_helper_asks_for_the_unit_the_plugin_writes(self):
        asked: list[list[str]] = []
        with patch(f"{R}._run_user_systemctl", side_effect=lambda a, timeout=0, cancelled=None: asked.append(a) or (0, "")):
            restart.try_restart_ollama_user_service(lambda _m: None)
        self.assertIn(["try-restart", "bonsai-ollama-autostart.service"], asked)
        self.assertIn(["start", "bonsai-ollama-autostart.service"], asked)

    def test_the_session_bus_variables_are_filled_in_when_the_socket_exists(self):
        with (
            patch.object(restart.os, "getuid", create=True, return_value=1000),
            patch.dict(restart.os.environ, {}, clear=True),
            patch(f"{R}.os.path.isdir", return_value=True),
            patch(f"{R}.os.path.exists", return_value=True),
        ):
            env = restart.user_bus_env()
        self.assertTrue(env["XDG_RUNTIME_DIR"].startswith("/run/user/"))
        self.assertTrue(env["DBUS_SESSION_BUS_ADDRESS"].startswith("unix:path=/run/user/"))


class UpdateRunReportsTheNewVersionTests(unittest.TestCase):
    """Level of the Deck check: the status the tab reads after pressing Update."""

    def _run(self, deck: FakeDeck, installed: tuple[str, ...] = ("a:1", "b:2"), pulled: list[str] | None = None, log_lines: list[str] | None = None) -> dict:
        state: dict = {"phase": "running"}

        async def fake_install(**kw):
            # what the real installer does: marks the stage, replaces the program file
            kw["state"]["stage"] = "install"
            return "/x/ollama"

        async def go():
            with (
                patch(f"{S}._install_or_update_ollama_binary", side_effect=fake_install),
                patch(f"{S}.probe_ollama_http_ok", side_effect=lambda *_a, **_k: deck.up),
                patch(f"{S}.ensure_ollama_server_listening_before_pull", side_effect=lambda *_a, **_k: deck.up or deck.start_direct(None)),
                patch(f"{S}.ensure_ollama_cli_home_ready", return_value=True),
                patch(f"{S}.list_installed_ollama_tags", return_value=list(installed)),
                patch(f"{S}.run_ollama_pull", side_effect=lambda _bin, tag, *_a, **_k: (pulled.append(tag) if pulled is not None else None, (True, ""))[1]),
                patch(f"{S}.sys.platform", "linux"),
            ):
                await setup.run_local_setup(
                    profile="update_installed",
                    state=state,
                    logger=type("L", (), {"info": lambda *a, **k: None, "exception": lambda *a, **k: None})(),
                    cancel_event=asyncio.Event(),
                    on_verbose_line=(log_lines.append if log_lines is not None else None),
                )

        with deck:
            asyncio.run(go())
        return state

    def test_update_leaves_the_server_on_the_new_version_and_says_so(self):
        deck = FakeDeck(unit=True)
        state = self._run(deck)
        self.assertEqual(state["phase"], "done")
        self.assertEqual(deck.server_v, "0.40.2")
        self.assertEqual(state["ollama_version"], "0.40.2")
        self.assertIn("0.40.2", state["result_line"])
        self.assertIn("restarted", state["result_line"])
        self.assertFalse(state["needs_device_restart"])

    def test_the_repair_run_stops_a_stuck_server_of_the_same_version_and_starts_one(self):
        """The program file is already the newest, so the restart onto a new one leaves the stuck server alone."""
        deck = FakeDeck(unit=True)
        deck.stuck, deck.server_v = True, deck.binary_v
        state = self._run(deck)
        self.assertIn(("kill", 1669), [c[:2] for c in deck.calls])
        self.assertEqual((state["phase"], deck.stuck), ("done", False))

    def test_update_that_cannot_restart_the_server_does_not_claim_success(self):
        deck = FakeDeck(unit=False, pids=[])
        state = self._run(deck)
        self.assertTrue(state["needs_device_restart"])
        self.assertIn("Restart the Deck", state["result_line"])
        self.assertIn("0.40.2", state["result_line"])


class UpdateSkipsCommunityCopiesTests(unittest.TestCase):
    """Update AI & models re-pulls only what Ollama's own library publishes. A community copy (a name with an owner or a
    site in front) is left as it is: pulling it again would contact the site it came from, under a box that names only
    Ollama's registry, and fetch whatever the owner has put there since (plan 107, the security review of lane M1)."""

    COPIES = ("hf.co/someone/model:Q4_K_M", "someone/mistral:7b", "evil.example/a/b:latest", "huggingface.co/x/y:latest")
    _run = UpdateRunReportsTheNewVersionTests._run

    def _update(self, installed):
        pulled: list[str] = []
        lines: list[str] = []
        state = self._run(FakeDeck(unit=True), installed=installed, pulled=pulled, log_lines=lines)
        return state, pulled, lines

    def test_only_names_from_ollamas_own_library_are_pulled_again(self):
        state, pulled, _ = self._update(("a:1", "library/b:2", *self.COPIES, "c:3"))
        self.assertEqual(pulled, ["a:1", "library/b:2", "c:3"])
        self.assertEqual(state["phase"], "done")

    def test_the_step_count_and_the_list_the_tab_reads_are_the_kept_names(self):
        state, _, _ = self._update(("a:1", *self.COPIES, "c:3"))
        self.assertEqual(state["pull_tags"], ["a:1", "c:3"])
        self.assertEqual(state["total_pull_steps"], 2)
        self.assertEqual(state["pull_step"], 2)

    def test_the_result_line_says_how_many_copies_were_not_updated(self):
        state, _, _ = self._update(("a:1", *self.COPIES))
        self.assertIn("1 model refreshed.", state["result_line"])
        self.assertIn("4 community copies were not updated.", state["result_line"])
        one, _, _ = self._update(("a:1", "someone/mistral:7b"))
        self.assertIn("1 community copy was not updated.", one["result_line"])

    def test_the_log_says_it_in_one_plain_line(self):
        _, _, lines = self._update(("a:1", *self.COPIES))
        said = [ln for ln in lines if "community cop" in ln]
        self.assertEqual(len(said), 1, lines)
        self.assertIn("4 community copies", said[0])
        self.assertIn("not updated", said[0])

    def test_with_only_copies_installed_nothing_is_pulled_and_the_line_still_says_so(self):
        state, pulled, _ = self._update(self.COPIES[:2])
        self.assertEqual(pulled, [])
        self.assertEqual(state["phase"], "done")
        self.assertEqual(state["total_pull_steps"], 0)
        self.assertIn("2 community copies were not updated.", state["result_line"])

    def test_with_nothing_to_update_the_log_points_at_the_ai_models_button(self):
        """Browse models is gone from the Ollama tab (plan 107 lane M2): the log names the button that is there."""
        _, _, lines = self._update(self.COPIES[:2])
        said = [ln for ln in lines if "to update" in ln]
        self.assertEqual(len(said), 1, lines)
        self.assertIn("AI models (on the AI tab)", said[0])
        self.assertNotIn("Browse models", said[0])

    def test_with_no_copies_the_line_and_the_pulls_are_as_before(self):
        state, pulled, lines = self._update(("a:1", "b:2"))
        self.assertEqual(pulled, ["a:1", "b:2"])
        self.assertNotIn("community", state["result_line"])
        self.assertFalse([ln for ln in lines if "community cop" in ln])


if __name__ == "__main__":
    unittest.main()
