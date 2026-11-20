"""Title: A leftover pid file never makes the plugin stop a program that is not the voice engine's server

Purpose: Plan 107, lane R1 (security read of the six commits). The shared whisper-server writes its process number to a
pid file; a later start, and now every Reinstall, reads that number and stops that process. After a power loss the file
survives and another program of the person's may hold the number. These tests pin that a process is signalled only
when its command line says it is the whisper server on the engine's own port (read from `/proc/<pid>/cmdline`, never
from the program's path, which reads "(deleted)" once the engine files are gone), that pid 1 and below are never
signalled, and that a command line that cannot be read means no signal at all. The pid file itself is still removed.

Used for: voice_whisper_daemon._kill_pid_best_effort and _reap_stale_server_pid.
Does not: start a server or touch a real process: the signal and the process table are stood in for.
"""

from __future__ import annotations

import os
import signal
import tempfile
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.voice import voice_whisper_daemon as daemon  # noqa: E402

PORT = str(daemon.WHISPER_SERVER_PORT)
SERVER = ["/home/deck/homebrew/settings/bonsAI/voice_bin/whisper-server", "-m", "m.bin", "--host", "127.0.0.1", "--port", PORT]


class OnlyTheEnginesOwnServerIsStopped(unittest.TestCase):
    def setUp(self) -> None:
        self.proc = tempfile.TemporaryDirectory()
        self.addCleanup(self.proc.cleanup)
        patcher = patch.object(daemon, "_PROC_DIR", self.proc.name)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.alive = True
        alive = patch.object(daemon, "_process_alive", side_effect=lambda _pid: self.alive)
        alive.start()
        self.addCleanup(alive.stop)
        self.signals: list[tuple[int, int]] = []

        def kill(pid: int, sig: int) -> None:
            self.signals.append((pid, sig))
            self.alive = False  # the process ends on the polite signal

        killer = patch.object(daemon.os, "kill", side_effect=kill)
        killer.start()
        self.addCleanup(killer.stop)

    def command_line(self, pid: int, args: list[str]) -> None:
        os.makedirs(os.path.join(self.proc.name, str(pid)), exist_ok=True)
        with open(os.path.join(self.proc.name, str(pid), "cmdline"), "wb") as f:
            f.write(b"\0".join(a.encode() for a in args) + b"\0")

    def test_a_process_that_is_another_program_is_not_signalled(self) -> None:
        self.command_line(4242, ["/usr/lib/steam/steam", "-silent"])
        daemon._kill_pid_best_effort(4242)
        self.assertEqual(self.signals, [])

    def test_a_whisper_server_on_another_port_is_not_signalled(self) -> None:
        self.command_line(4242, [SERVER[0], "-m", "m.bin", "--port", "8080"])
        daemon._kill_pid_best_effort(4242)
        self.assertEqual(self.signals, [])

    def test_a_program_that_only_mentions_the_server_in_its_arguments_is_not_signalled(self) -> None:
        self.command_line(4242, ["/usr/bin/vim", SERVER[0], "--port", PORT])
        daemon._kill_pid_best_effort(4242)
        self.assertEqual(self.signals, [])

    def test_the_engines_whisper_server_is_signalled_even_though_its_files_are_gone(self) -> None:
        # The program's own path is not tested: after a Reinstall deleted the engine it reads "(deleted)".
        self.command_line(4242, SERVER)
        daemon._kill_pid_best_effort(4242)
        self.assertEqual(self.signals, [(4242, signal.SIGTERM)])

    def test_pid_one_zero_and_below_are_never_signalled(self) -> None:
        for pid in (1, 0, -1, -5):
            with self.subTest(pid=pid):
                self.command_line(pid, SERVER)  # even with the right command line
                daemon._kill_pid_best_effort(pid)
        self.assertEqual(self.signals, [])

    def test_a_command_line_that_cannot_be_read_means_no_signal(self) -> None:
        daemon._kill_pid_best_effort(4242)  # no entry at all
        os.makedirs(os.path.join(self.proc.name, "4243", "cmdline"))  # a name that cannot be read as a file
        daemon._kill_pid_best_effort(4243)
        with patch.object(daemon, "_PROC_DIR", os.path.join(self.proc.name, "no-such-proc")):
            daemon._kill_pid_best_effort(4244)
        self.assertEqual(self.signals, [])

    def test_the_stale_pid_file_is_removed_whether_or_not_the_process_was_ours(self) -> None:
        with tempfile.TemporaryDirectory() as root:
            bin_dir = daemon.voice_bin_dir(root, root)
            os.makedirs(bin_dir)
            pid_path = os.path.join(bin_dir, daemon.WHISPER_SERVER_PID_FILE)
            for args, expected in ((["/usr/lib/steam/steam"], []), (SERVER, [(4242, signal.SIGTERM)])):
                self.signals.clear()
                self.alive = True
                self.command_line(4242, args)
                daemon._write_pid_file(pid_path, 4242)
                daemon._reap_stale_server_pid(root, root)
                self.assertEqual(self.signals, expected)
                self.assertFalse(os.path.exists(pid_path))


if __name__ == "__main__":
    unittest.main()
