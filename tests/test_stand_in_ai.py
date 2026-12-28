"""Title: The stand-in AI sends what it is told, and the plugin's own ask code takes it for an Ollama

Purpose: Run `scripts/deck/stand_in_ai.py` on a real local port and let the plugin's own code talk to it over
real HTTP: the background Ask with its address saved in settings, the connection test, every ready-made
script, the scripted downloads, and the file piped into Python the way it is sent to the Deck.
Used for: plan 114, the Deck checks that need an AI to say or do something on purpose.
Solves: A check made with a stand-in proves nothing unless the plugin really accepts it and each script really
makes the case it is named after.
Does not: Start, stop or talk to any real Ollama. The one call that would start one is replaced and watched.

How it works: no network call is faked. The stand-in listens on a port the machine picks, never 11434.
"""

from __future__ import annotations

import asyncio
import json
import os
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import urllib.request
from functools import partial
from pathlib import Path
from unittest.mock import MagicMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import no_real_network  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402
from script_loader import find_script, load_script  # noqa: E402

from backend.ask.ollama_service import post_ollama_chat  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.chats.chat_memory_service import strip_fenced_blocks  # noqa: E402
from backend.knowledge.ollama_embed_service import reset_embed_availability_cache  # noqa: E402
from backend.ollama import local_ollama_setup_service as setup_service  # noqa: E402
from backend.ollama import ollama_connection_test as connection_test  # noqa: E402
from backend.ollama import ollama_memory_guard as guard  # noqa: E402

stand_in = load_script("stand_in_ai")

TESTS = Path(__file__).resolve().parent
NO_WORDS = json.loads((TESTS / "contracts" / "no-words-answers.json").read_text(encoding="utf-8"))
SAVED_LOOP = json.loads((TESTS / "fixtures" / "answer_loop_real_looping.json").read_text(encoding="utf-8"))["reply"]
PROSE = stand_in.PROSE


def _start(case: unittest.TestCase, name: str, *, pause: float | None = 0, **changes):
    """A stand-in on a free port running the ready script ``name``; ends with the test."""
    script = stand_in.load_script(name)
    for reply in script["chat"]:
        if pause is not None:
            reply["pause"] = pause
        reply.update(changes)
    server = stand_in.StandIn(0, script)
    thread = threading.Thread(target=server.serve_forever, kwargs={"poll_interval": 0.02}, daemon=True)
    thread.start()

    def stop() -> None:
        server.end()
        thread.join(5)
        server.server_close()

    case.addCleanup(stop)
    server.address = f"127.0.0.1:{server.server_port}"
    return server


def _noted(server, words: str, seconds: float = 5.0) -> bool:
    """True once the stand-in's log holds ``words``."""
    until = time.monotonic() + seconds
    while time.monotonic() < until:
        if any(words in line for line in server.lines):
            return True
        time.sleep(0.02)
    return False


class ThePluginsOwnAskTalksToIt(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        guard.reset_for_tests()
        self.addCleanup(guard.reset_for_tests)
        reset_embed_availability_cache()
        self.start_real = MagicMock(return_value=False)
        for how in (
            patch.object(type(self.plugin), "_chat_slots_settings_dir", return_value=self.settings_dir),
            patch("backend.ask.ollama_ask_service.recover_loopback_ollama_listening", self.start_real),
            # The connection test on this Deck: Ollama counts as installed and running. These are bound when
            # its tools are built, so patching the module's names would not reach them.
            patch.object(connection_test, "ConnectionTestTools", partial(
                connection_test.ConnectionTestTools, installed_here=lambda: True,
                already_running=lambda: True, start_it=self.start_real,
            )),
            patch("main.spawn_ollama_stop_thread"),  # would run this PC's own `ollama stop`
        ):
            how.start()
            self.addCleanup(how.stop)
        self.chat = chat_slot_service.create_slot(self.settings_dir, first_question="q")["id"]

    async def _saved_address(self, server) -> str:
        """Save the stand-in as the PC, AI on this Deck off, and read the address back from the settings."""
        await self.plugin.save_settings(
            {"ollama_local_on_deck": False, "named_ollama_hosts": [{"label": "Stand-in", "host": server.address}]}
        )
        saved = await self.plugin.load_settings()
        self.assertFalse(saved["ollama_local_on_deck"])
        return saved["named_ollama_hosts"][0]["host"]

    async def _send(self, address: str) -> None:
        accepted = await self.plugin.start_background_game_ai(
            {"question": "how do i beat the mantis lords", "PcIp": address, "ask_mode": "speed",
             "chat_slot_id": self.chat}
        )
        self.assertTrue(accepted.get("accepted"), accepted)

    async def _finished(self) -> dict:
        await asyncio.wait_for(self.plugin._background_task, 30)
        return await self.plugin.get_background_game_ai_status()

    async def test_an_ask_gets_its_words_on_a_port_other_than_11434(self) -> None:
        server = _start(self, "plain")
        address = await self._saved_address(server)
        self.assertNotEqual(server.server_port, 11434)

        await self._send(address)
        done = await self._finished()

        self.assertEqual(done["status"], "completed", done)
        self.assertIn(PROSE, done["response"])
        self.assertTrue(any("chat question" in line and "mantis lords" in line for line in server.lines))
        self.start_real.assert_not_called()

    async def test_the_connection_test_finds_it(self) -> None:
        server = _start(self, "plain")

        found = await self.plugin.test_ollama_connection(await self._saved_address(server), 10)

        self.assertTrue(found["reachable"], found)
        self.assertEqual(found["version"], stand_in.VERSION)
        self.assertIn("gemma4:e2b-it-qat", found["models"])
        self.start_real.assert_not_called()

    async def test_a_stall_then_stop_keeps_the_words_and_starts_no_real_ai(self) -> None:
        server = _start(self, "stop-in-bold")
        with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0), patch.object(
            type(self.plugin), "PARTIAL_RESPONSE_FLUSH_INTERVAL_S", 0
        ):
            await self._send(await self._saved_address(server))
            self.assertTrue(await asyncio.to_thread(_noted, server, "now saying nothing", 20))
            await asyncio.sleep(0.3)
            await self.plugin.abort_background_game_ai()

        kept = (await self.plugin.get_background_game_ai_status())["response"]
        self.assertIn("Then use the Mothwing Cl", kept)
        self.assertNotIn("**", kept)
        self.assertTrue(await asyncio.to_thread(_noted, server, "closed the connection"))
        self.start_real.assert_not_called()

    async def test_a_dropped_answer_starts_no_real_ai(self) -> None:
        server = _start(self, "drop")

        await self._send(await self._saved_address(server))
        await self._finished()

        self.assertTrue(_noted(server, "dropped the connection"))
        self.start_real.assert_not_called()

    async def test_a_dropped_answer_keeps_the_words_that_were_on_screen(self) -> None:
        server = _start(self, "drop")

        await self._send(await self._saved_address(server))
        done = await self._finished()

        self.assertEqual((done["status"], done["rest_missing"]), ("cancelled", "lost"), done)
        self.assertIn(PROSE, done["response"])
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]
        self.assertEqual((saved["text"], saved["rest_missing"]), (done["response"], "lost"))
        self.assertIs(done["kept_in_chat"], True)
        self.assertIsNotNone(saved["transparency"], "the chat file keeps no details")

    async def test_only_a_stand_in_that_answers_nothing_makes_the_plugin_look_for_a_real_one(self) -> None:
        server = _start(self, "plain")
        address = await self._saved_address(server)
        server.end()
        time.sleep(0.3)
        server.server_close()

        await self._send(address)
        await self._finished()

        self.start_real.assert_called_once()

    async def test_and_that_look_leaves_a_real_ai_that_is_answering_alone(self) -> None:
        with patch.object(setup_service, "local_ollama_cli_home_ready", return_value=True), patch.object(
            setup_service, "probe_ollama_http_ok", return_value=True
        ) as probe, patch.object(setup_service, "try_restart_ollama_user_service") as restart, patch.object(
            setup_service, "ensure_ollama_server_listening_before_pull"
        ) as serve:
            self.assertTrue(setup_service.recover_loopback_ollama_listening(lambda _line: None))

        self.assertEqual(probe.call_args.args[0], "http://127.0.0.1:11434")
        restart.assert_not_called()
        serve.assert_not_called()


class EveryReadyScriptMakesItsCase(unittest.TestCase):
    def _ask(self, name: str, **changes):
        server = _start(self, name, **changes)
        out = post_ollama_chat(
            f"http://{server.address}/api/chat", "qwen2.5:1.5b", [{"role": "user", "content": "q"}],
            20, [], [], [], [], MagicMock(), "strategy", "5m", cancel_requested=lambda: False, think_effort="off",
        )
        return out, server

    def _chats(self, server) -> int:
        return sum("chat question" in line for line in server.lines)

    def test_every_chat_script_has_a_test_here(self) -> None:
        marks = {name for name in stand_in.READY if name.startswith("mark-")}
        other = {"plain", "loop", "unread-choices", "unread-choices-cut", "checklist-only", "stop-in-bold",
                 "stop-lone-bold", "silent", "drop", "think-lines", "think-headings",
                 "pull-silent", "pull-hold", "pull-drop"}
        self.assertEqual(set(stand_in.READY), marks | other)

    def test_the_loop_is_the_saved_one_and_the_plugin_cuts_it_short(self) -> None:
        self.assertTrue(stand_in.LOOP_ANSWER.startswith(SAVED_LOOP))

        out, server = self._ask("loop")

        self.assertTrue(out["response"].startswith("To build a Scout"))
        self.assertLess(len(out["response"]), len(stand_in.LOOP_ANSWER) // 5)
        self.assertEqual(self._chats(server), 1)
        self.assertTrue(_noted(server, "closed the connection"))

    def test_choices_nobody_can_read_and_a_checklist_alone(self) -> None:
        for name in ("unread-choices", "unread-choices-cut"):
            with self.subTest(name):
                self.assertEqual(self._ask(name)[0]["response"], NO_WORDS["unread_choices"])
        self.assertEqual(self._ask("checklist-only")[0]["response"], NO_WORDS["checklist_alone"])

    def test_each_broken_mark_leaves_the_words_and_no_mark(self) -> None:
        covered = {"mark-on-cover-line", "mark-one-line-cover", "mark-arrow-on-cover", "mark-two-then-cover",
                   "mark-open-then-cut-cover"}
        for name in (n for n in stand_in.READY if n.startswith("mark-")):
            with self.subTest(name):
                out, _server = self._ask(name)
                shown = out["response"]
                for never in ("<bons", "bonsai-status", "Checking"):
                    self.assertNotIn(never, shown)
                if name in covered:
                    self.assertIn("bonsai-spoiler", shown)
                    self.assertNotIn("father", strip_fenced_blocks(shown)[0])
                elif name == "mark-on-choice-line":
                    self.assertEqual(shown, NO_WORDS["unread_choices"])
                else:
                    self.assertIn(PROSE, shown)

    def test_the_mark_cut_by_the_length_limit_takes_two_replies(self) -> None:
        out, server = self._ask("mark-cut-by-length")

        self.assertEqual(out["response"], PROSE)
        self.assertEqual(self._chats(server), 2)

    def test_a_drop_ends_the_answer_unfinished(self) -> None:
        out, _server = self._ask("drop")

        self.assertFalse(out["success"], out)

    def test_a_stall_holds_until_the_plugin_stops_it(self) -> None:
        for name in ("stop-lone-bold", "silent"):
            with self.subTest(name):
                server = _start(self, name)
                out = post_ollama_chat(
                    f"http://{server.address}/api/chat", "qwen2.5:1.5b", [{"role": "user", "content": "q"}],
                    2, [], [], [], [], MagicMock(), "speed", "5m", cancel_requested=lambda: False,
                    think_effort="off",
                )
                self.assertFalse(out["success"], out)  # the plugin's own time limit ran out on the silence

    def test_thinking_arrives_as_thinking_and_the_answer_after_it(self) -> None:
        for name in ("think-lines", "think-headings"):
            with self.subTest(name):
                server = _start(self, name, think_pause=0)
                out = post_ollama_chat(
                    f"http://{server.address}/api/chat", "qwen2.5:1.5b", [{"role": "user", "content": "q"}],
                    30, [], [], [], [], MagicMock(), "speed", "5m", think_effort="low",
                )
                self.assertEqual(out["response"], PROSE)
                self.assertEqual(out["reasoning_text"], stand_in.READY[name]["thinking"])
        self.assertNotRegex(stand_in.READY["think-lines"]["thinking"], r"(?m)^\d+\.")
        self.assertRegex(stand_in.READY["think-headings"]["thinking"], r"(?m)^1\.  \*\*")

    def test_stall_can_be_put_after_any_script(self) -> None:
        script = stand_in._changed(
            stand_in.load_script("mark-never-closed"), stand_in._options(["--then", "stall", "--pause", "1"])
        )

        self.assertEqual((script["chat"][-1]["then"], script["chat"][-1]["pause"]), ("stall", 1.0))
        self.assertEqual(stand_in.READY["mark-never-closed"]["then"], "done")


class Downloads(unittest.TestCase):
    def _pull(self, server, model: str = "moondream"):
        return urllib.request.urlopen(
            urllib.request.Request(f"http://{server.address}/api/pull",
                                   data=json.dumps({"model": model}).encode(), method="POST"),
            timeout=10,
        )

    def _statuses(self, reply) -> list:
        return [json.loads(line) for line in reply.read().splitlines()]

    def _tags(self, server) -> list[str]:
        with urllib.request.urlopen(f"http://{server.address}/api/tags", timeout=5) as reply:
            return [m["name"] for m in json.load(reply)["models"]]

    def test_an_ordinary_download_ends_with_the_model_listed(self) -> None:
        server = _start(self, "plain")

        with self._pull(server) as reply:
            lines = self._statuses(reply)

        self.assertEqual(lines[-1]["status"], "success")
        self.assertIn("moondream", self._tags(server))

    def test_a_silent_one_is_accepted_and_then_says_nothing(self) -> None:
        server = _start(self, "pull-silent")
        server.script["pull"][0]["seconds"] = 0.5

        started = time.monotonic()
        with self._pull(server) as reply:
            self.assertEqual(reply.status, 200)
            first = reply.readline()
        self.assertGreaterEqual(time.monotonic() - started, 0.45)
        self.assertIn(b"pulling manifest", first)

    def test_a_held_one_stops_at_the_percent_until_the_other_side_leaves(self) -> None:
        server = _start(self, "pull-hold")
        server.script["pull"][0]["percent"] = 30

        reply = self._pull(server)
        seen = [json.loads(reply.readline()) for _ in range(4)]
        self.assertEqual(seen[-1]["completed"] * 100 // seen[-1]["total"], 30)
        self.assertTrue(_noted(server, "held at 30 percent"))
        reply.close()

        self.assertTrue(_noted(server, "closed the connection"))
        self.assertNotIn("moondream", self._tags(server))

    def test_a_dropped_one_never_says_success(self) -> None:
        server = _start(self, "pull-drop")

        with self._pull(server) as reply, self.assertRaises(Exception):
            reply.read()
        self.assertNotIn("moondream", self._tags(server))


class SentAsOnePipedFile(unittest.TestCase):
    """The way it reaches the Deck: the file's text on Python's input, Windows line ends and all."""

    SOURCE = find_script("stand_in_ai").read_bytes().replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")

    def _run(self, *args: str) -> subprocess.Popen:
        folder = tempfile.mkdtemp()
        self.log = os.path.join(folder, "stand_in_ai.log")
        running = subprocess.Popen(
            [sys.executable, "-", "--log", self.log, *args], stdin=subprocess.PIPE, stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT, cwd=folder,
        )
        self.addCleanup(running.stdout.close)
        self.addCleanup(running.wait, 10)
        self.addCleanup(running.kill)
        running.stdin.write(self.SOURCE)
        running.stdin.close()
        return running

    def test_it_listens_and_a_second_piped_copy_stops_it(self) -> None:
        running = self._run("--port", "0", "--script", "loop", "--minutes", "1")
        port = running.stdout.readline().decode().split("127.0.0.1:")[1].split()[0]
        no_real_network.allow_port(int(port))  # the stand-in runs as a second program, on a port of its own
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/version", timeout=20) as reply:
            self.assertEqual(json.load(reply)["version"], stand_in.VERSION)

        stopper = self._run("--stop", "--port", port)

        self.assertEqual(stopper.wait(30), 0)
        self.assertEqual(running.wait(30), 0)

    def test_it_ends_by_itself(self) -> None:
        running = self._run("--port", "0", "--minutes", "0.01")

        self.assertEqual(running.wait(10), 0)
        self.assertIn("ended", Path(self.log).read_text(encoding="utf-8"))


if __name__ == "__main__":
    unittest.main()
