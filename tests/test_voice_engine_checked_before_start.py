"""Title: A changed voice engine is not run, and an engine from before the record still works

Purpose: Before any voice engine program is run, its files are compared with the record the build wrote
(a SHA-256 for each program and library). These tests pin, at the level the Deck check looks at (the engine
is asked to start and the program is not run), that: a changed or cut-off program or library refuses the
start and the program is never executed; the shared background engine's start refuses too; a build from
before the record existed keeps working and gets its record on its first good start ("trusted once"), after
which a change is caught; and the person is told in plain words how to rebuild.
Used for: voice_engine_record.check_voice_engine, voice_whisper_runtime.whisper_binary_usable and
whisper_server_binary_usable, voice_whisper_daemon.WhisperEngine._start_server,
voice_transcription_service.engine_readiness and VoiceTranscriptionSession.start, voice_rpc's mic press.
Does not: Run a real whisper program or podman.
"""

from __future__ import annotations

import json
import os
import shutil
import subprocess
import tempfile
import threading
import time
import unittest
from types import SimpleNamespace
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import decky  # noqa: E402 -- the stub installed above, or the real one

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.voice import voice_engine_record as record  # noqa: E402
from backend.voice import voice_rpc  # noqa: E402
from backend.voice import voice_whisper_daemon as daemon  # noqa: E402
from backend.voice import voice_whisper_runtime as runtime  # noqa: E402
from backend.voice import voice_transcription_service as service  # noqa: E402


def _make_engine(tmp: str, with_record: bool) -> tuple[str, str, str]:
    """A fake built engine: both programs and the four libraries the runtime asks for."""
    plugin_root, settings_dir = os.path.join(tmp, "plugin"), os.path.join(tmp, "settings")
    os.makedirs(plugin_root)
    bin_dir = runtime.voice_bin_dir(plugin_root, settings_dir)
    os.makedirs(bin_dir)
    for name in ("whisper-cli", "whisper-server", *runtime.WHISPER_REQUIRED_SONAMES):
        path = os.path.join(bin_dir, name)
        with open(path, "wb") as f:
            f.write(("built " + name).encode())
        os.chmod(path, 0o755)
    if with_record:
        assert record.write_voice_engine_record(bin_dir, "image@sha256:abc", ["g++: g++ 11.4.0"])
    return plugin_root, settings_dir, bin_dir


def _change(bin_dir: str, name: str, data: bytes = b"tampered") -> None:
    with open(os.path.join(bin_dir, name), "wb") as f:
        f.write(data)


def _usage_run(*_a, **_k):
    return SimpleNamespace(returncode=0, stdout="usage: whisper-cli [options]", stderr="")


class EngineCheckedBeforeStart(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def _run_patch(self):
        return mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run)

    def test_an_unchanged_engine_starts(self) -> None:
        root, settings, _bin = _make_engine(self.tmp, with_record=True)
        with self._run_patch() as run:
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            self.assertTrue(runtime.whisper_server_binary_usable(root, settings))
        self.assertGreaterEqual(run.call_count, 2)

    def test_a_changed_program_is_never_run(self) -> None:
        for victim in ("whisper-cli", "whisper-server"):
            with self.subTest(victim=victim):
                shutil.rmtree(self.tmp, True)
                self.tmp = tempfile.mkdtemp()
                root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
                _change(bin_dir, victim)
                with self._run_patch() as run:
                    self.assertIsNone(runtime.whisper_binary_usable(root, settings))
                    self.assertIsNone(runtime.whisper_server_binary_usable(root, settings))
                self.assertEqual(run.call_count, 0, "the program was run although it had changed")
                self.assertTrue(record.voice_engine_changed(bin_dir))

    def test_a_changed_cut_off_missing_or_extra_library_refuses_too(self) -> None:
        cases = {
            "changed": lambda b: _change(b, "libggml.so.0"),
            "cut off": lambda b: _change(b, "libwhisper.so.1", b""),
            "missing": lambda b: os.remove(os.path.join(b, "libggml-cpu.so.0")),
            "extra": lambda b: _change(b, "libevil.so.9", b"x"),
            "extra program": lambda b: None,
        }
        for label, mutate in cases.items():
            with self.subTest(case=label):
                shutil.rmtree(self.tmp, True)
                self.tmp = tempfile.mkdtemp()
                root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
                if label == "extra program":
                    os.remove(os.path.join(bin_dir, "whisper-server"))
                    record.write_voice_engine_record(bin_dir, "img", [])
                    _change(bin_dir, "whisper-server", b"slipped in later")
                else:
                    mutate(bin_dir)
                with self._run_patch() as run:
                    self.assertIsNone(runtime.whisper_binary_usable(root, settings))
                self.assertEqual(run.call_count, 0)

    def test_a_damaged_record_refuses_the_start(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        with open(record.record_path(bin_dir), "w", encoding="utf-8") as f:
            f.write("{not json")
        with self._run_patch() as run:
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(run.call_count, 0)

    def test_the_shared_engine_does_not_start_a_changed_server(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        _change(bin_dir, "whisper-server")
        engine = daemon.WhisperEngine()
        with self._run_patch(), mock.patch.object(daemon.subprocess, "Popen") as popen:
            self.assertFalse(engine.acquire("mic", os.path.join(self.tmp, "model.bin"), root, settings))
        self.assertEqual(popen.call_count, 0, "the changed whisper-server was started")

    def test_a_rebuild_makes_the_engine_usable_again(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        _change(bin_dir, "whisper-cli")
        with self._run_patch():
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
            record.write_voice_engine_record(bin_dir, "image@sha256:abc", ["g++: g++ 11.4.0"])  # what a build does
            self.assertTrue(runtime.whisper_binary_usable(root, settings))


class InstallRebuildsAChangedEngine(unittest.TestCase):
    """The cure the plain words name: Install voice engine builds the engine again instead of calling it ready."""

    def test_install_pulls_and_builds_again_when_the_files_changed(self) -> None:
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, True)
        root, settings, bin_dir = _make_engine(tmp, with_record=True)
        # An engine that was proven on this CPU: only the changed file stands between it and "ready".
        with open(os.path.join(bin_dir, ".bonsai_cpu_safe"), "w", encoding="utf-8") as f:
            f.write("1")
        _change(bin_dir, "whisper-cli")
        stages: list[str] = []
        pulled = SimpleNamespace(returncode=0, stdout="", stderr="")
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run), mock.patch.object(
            service.shutil, "which", return_value="/usr/bin/podman"
        ), mock.patch.object(service, "run_stoppable", return_value=pulled) as pull, mock.patch.object(
            service, "_build_whisper_cli_in_container", return_value=os.path.join(bin_dir, "whisper-cli")
        ) as full_build, mock.patch.object(service, "_build_whisper_server_in_container") as server_build:
            service.install_whisper_cli(root, settings, {}, threading.Event(), lambda name, _f: stages.append(name))
        self.assertEqual(pull.call_count, 1)
        self.assertEqual(full_build.call_count, 1)
        self.assertEqual(server_build.call_count, 0)
        self.assertNotEqual(stages[0], "binary_ready")


class ATrustedOnceEngineGetsAFullInstallNotAServerOnlyBuild(unittest.TestCase):
    """A record the start-up check wrote from whatever files were there ("first_use") is not a record of a build. A
    server-only build keeps the libraries and records the whole folder, so on such an engine it would turn files
    nobody built into a "build" record. The cure the person is given (Install voice engine) must be the full build."""

    def _install(self, with_record: bool, source: str = "build") -> tuple[mock.MagicMock, mock.MagicMock, list[str]]:
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, True)
        root, settings, bin_dir = _make_engine(tmp, with_record=False)
        os.remove(os.path.join(bin_dir, "whisper-server"))  # the one thing missing: the server beside the program
        if with_record:
            self.assertTrue(record.write_voice_engine_record(bin_dir, "img", [], source=source))
        with open(os.path.join(bin_dir, ".bonsai_cpu_safe"), "w", encoding="utf-8") as f:
            f.write("1")  # proven on this CPU: only the missing server stands between it and "ready"
        stages: list[str] = []
        pulled = SimpleNamespace(returncode=0, stdout="", stderr="")
        with mock.patch.object(runtime, "run_stoppable", side_effect=_usage_run), mock.patch.object(
            service.shutil, "which", return_value="/usr/bin/podman"
        ), mock.patch.object(service, "run_stoppable", return_value=pulled), mock.patch.object(
            service, "_build_whisper_cli_in_container", return_value=os.path.join(bin_dir, "whisper-cli")
        ) as full_build, mock.patch.object(service, "_build_whisper_server_in_container") as server_build:
            # (the engine's own -h test is run through the stoppable call when the install passes its cancel flag)
            service.install_whisper_cli(root, settings, {}, threading.Event(), lambda name, _f: stages.append(name))
        return full_build, server_build, stages

    def test_an_engine_with_no_record_is_trusted_once_and_then_built_in_full(self) -> None:
        full_build, server_build, _stages = self._install(with_record=False)
        self.assertEqual((full_build.call_count, server_build.call_count), (1, 0))

    def test_an_engine_with_a_first_use_record_is_built_in_full(self) -> None:
        full_build, server_build, _stages = self._install(with_record=True, source="first_use")
        self.assertEqual((full_build.call_count, server_build.call_count), (1, 0))

    def test_an_engine_a_build_recorded_still_gets_only_its_server_built(self) -> None:
        full_build, server_build, _stages = self._install(with_record=True, source="build")
        self.assertEqual((full_build.call_count, server_build.call_count), (0, 1))


class EngineFromBeforeTheRecord(unittest.TestCase):
    """The rule chosen: trust once. An engine with no record keeps working; its first good start writes the record."""

    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def test_it_starts_and_the_record_is_written_on_the_first_good_start(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        self.assertFalse(os.path.exists(record.record_path(bin_dir)))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
        with open(record.record_path(bin_dir), encoding="utf-8") as f:
            saved = json.load(f)
        self.assertEqual(saved["source"], "first_use")
        self.assertIn("whisper-cli", saved["files"])
        self.assertIn("whisper-server", saved["files"])
        self.assertEqual(record.check_voice_engine(bin_dir), "ok")

    def test_one_line_is_logged_when_the_record_is_written_this_way(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run), mock.patch.object(
            decky.logger, "info"
        ) as log_info:
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            self.assertEqual(log_info.call_count, 1)
            line = log_info.call_args.args[0] % log_info.call_args.args[1:]
            self.assertIn("trusted once", line)
            self.assertIn("voice engine", line)
            # The record now exists, so the next start is an ordinary one and writes nothing more.
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            self.assertEqual(log_info.call_count, 1)

    def test_no_line_is_logged_when_the_engine_fails_its_test_or_already_has_a_record(self) -> None:
        with mock.patch.object(decky.logger, "info") as log_info:
            root, settings, _bin = _make_engine(self.tmp, with_record=True)
            with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
                self.assertTrue(runtime.whisper_binary_usable(root, settings))
            shutil.rmtree(self.tmp, True)
            self.tmp = tempfile.mkdtemp()
            root, settings, _bin = _make_engine(self.tmp, with_record=False)
            broken = SimpleNamespace(returncode=1, stdout="", stderr="illegal instruction")
            with mock.patch.object(runtime.subprocess, "run", return_value=broken):
                self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(log_info.call_count, 0)

    def test_after_the_record_is_written_a_change_is_caught(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run) as run:
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            _change(bin_dir, "whisper-cli")
            before = run.call_count
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(run.call_count, before)

    def test_an_engine_that_fails_its_own_start_up_test_is_not_trusted_or_recorded(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        broken = SimpleNamespace(returncode=1, stdout="", stderr="illegal instruction")
        with mock.patch.object(runtime.subprocess, "run", return_value=broken):
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertFalse(os.path.exists(record.record_path(bin_dir)))

    def test_no_engine_at_all_is_not_a_change(self) -> None:
        self.assertEqual(record.check_voice_engine(os.path.join(self.tmp, "nothing")), "none")
        self.assertFalse(record.voice_engine_changed(os.path.join(self.tmp, "nothing")))


def _make_program(path: str) -> str:
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "wb") as f:
        f.write(b"a whisper-cli from somewhere else")
    os.chmod(path, 0o755)
    return path


class OnlyAProgramInsideTheEngineFolderIsEverRun(unittest.TestCase):
    """The record vouches only for the engine folder, so a whisper-cli found anywhere else (a bin folder in the
    plugin, the search path, a symlink that leads out) is not used: it would be run with no check at all."""

    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def _engine_without_a_cli(self) -> tuple[str, str, str]:
        """The engine folder as a checked engine whose whisper-cli is missing: libraries, server and a good record."""
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        os.remove(os.path.join(bin_dir, "whisper-cli"))
        self.assertTrue(record.write_voice_engine_record(bin_dir, "img", []))
        return root, settings, bin_dir

    def test_a_program_in_the_plugins_bin_folder_is_not_found_and_not_run(self) -> None:
        root, settings, _bin = self._engine_without_a_cli()
        for name in ("whisper-cli", "main"):
            _make_program(os.path.join(root, "bin", name))
        self.assertIsNone(runtime.resolve_whisper_cli(root, settings))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run) as run:
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(run.call_count, 0, "a program outside the engine folder was run")

    def test_a_program_on_the_search_path_is_not_found_and_not_run(self) -> None:
        root, settings, _bin = self._engine_without_a_cli()
        for name in ("whisper-cli", "whisper-cpp"):  # the .exe names are what a search finds on Windows
            other = os.path.dirname(_make_program(os.path.join(self.tmp, "somewhere", name)))
            _make_program(os.path.join(other, name + ".exe"))
        with mock.patch.dict(os.environ, {"PATH": other}), mock.patch.object(
            runtime.subprocess, "run", side_effect=_usage_run
        ) as run:
            self.assertIsNone(runtime.resolve_whisper_cli(root, settings))
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(run.call_count, 0)

    def test_a_link_in_the_engine_folder_that_leads_outside_it_is_not_used(self) -> None:
        root, settings, bin_dir = self._engine_without_a_cli()
        outside = _make_program(os.path.join(self.tmp, "somewhere", "whisper-cli"))
        try:
            os.symlink(outside, os.path.join(bin_dir, "whisper-cli"))
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make symlinks")
        self.assertIsNone(runtime.resolve_whisper_cli(root, settings))

    def test_the_program_inside_the_engine_folder_is_still_found_with_or_without_a_settings_folder(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        self.assertEqual(runtime.resolve_whisper_cli(root, settings), os.path.join(bin_dir, "whisper-cli"))
        bare = os.path.join(self.tmp, "bare")
        inside = _make_program(os.path.join(bare, "data", "voice_bin", "whisper-cli"))  # no settings folder: <plugin>/data
        self.assertEqual(runtime.resolve_whisper_cli(bare, ""), inside)


class ADeletedRecordIsNotTrustedAgain(unittest.TestCase):
    """The level the Deck check looks at: delete the record file and ask the engine to start."""

    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def test_the_start_is_refused_the_program_is_not_run_and_no_new_record_is_made(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        os.remove(record.record_path(bin_dir))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run) as run:
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))
            self.assertIsNone(runtime.whisper_server_binary_usable(root, settings))
            ready = service.engine_readiness(root, settings, "base.en")
        self.assertEqual(run.call_count, 0, "the program was run although its record had been deleted")
        self.assertFalse(os.path.exists(record.record_path(bin_dir)), "a deleted record was written again from the files")
        self.assertFalse(ready["binary_ready"])
        self.assertTrue(ready["engine_changed"])  # so the person is told how to rebuild, not "not installed"

    def test_an_engine_recorded_before_the_marker_existed_gets_it_on_its_next_good_start(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=True)
        os.remove(os.path.join(bin_dir, record.RECORDED_MARKER_NAME))  # what a record from the older version looks like
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            self.assertTrue(os.path.exists(os.path.join(bin_dir, record.RECORDED_MARKER_NAME)))
            os.remove(record.record_path(bin_dir))
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))

    def test_an_engine_that_never_had_a_record_still_works_and_is_marked_once_it_is_recorded(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        self.assertFalse(os.path.exists(os.path.join(bin_dir, record.RECORDED_MARKER_NAME)))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertTrue(runtime.whisper_binary_usable(root, settings))  # trusted once
        self.assertTrue(os.path.exists(os.path.join(bin_dir, record.RECORDED_MARKER_NAME)))
        os.remove(record.record_path(bin_dir))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertIsNone(runtime.whisper_binary_usable(root, settings))  # and now a deleted record is caught


class NothingIsRecordedWhileAnOldEngineWaitsAside(unittest.TestCase):
    """An old engine waiting in a spare folder means a swap is under way or was cut off: no record and no marker are
    written from the files in the engine folder until the spare folder has been dealt with."""

    def test_neither_the_trusted_once_record_nor_the_marker_is_written(self) -> None:
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, True)
        root, settings, bin_dir = _make_engine(tmp, with_record=False)
        os.makedirs(os.path.join(os.path.dirname(bin_dir), record.ASIDE_PREFIX + "deadbeef"))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
        self.assertFalse(os.path.exists(record.record_path(bin_dir)))
        shutil.rmtree(os.path.join(os.path.dirname(bin_dir), record.ASIDE_PREFIX + "deadbeef"))
        self.assertTrue(record.write_voice_engine_record(bin_dir, "img", []))
        os.remove(record.marker_path(bin_dir))  # a record from before the marker existed
        os.makedirs(os.path.join(os.path.dirname(bin_dir), record.ASIDE_PREFIX + "deadbeef"))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
        self.assertFalse(os.path.exists(record.marker_path(bin_dir)))


class TrustOnceNeverOverwritesABuildsRecord(unittest.TestCase):
    """The start-up test of an engine with no record takes a moment; a build that finishes in that moment has
    written its own record, and the "trusted once" write must not replace it (the shared lock, and a second look
    at the folder once the lock is held)."""

    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def _saved(self, bin_dir: str) -> dict:
        with open(record.record_path(bin_dir), encoding="utf-8") as f:
            return json.load(f)

    def test_a_record_a_build_wrote_while_the_start_up_test_ran_stays(self) -> None:
        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        in_test, go_on = threading.Event(), threading.Event()
        answer: dict = {}

        def slow_test(*_a, **_k):
            in_test.set()
            go_on.wait(5)
            return _usage_run()

        with mock.patch.object(runtime.subprocess, "run", side_effect=slow_test):
            start = threading.Thread(target=lambda: answer.update(path=runtime.whisper_binary_usable(root, settings)))
            start.start()
            self.assertTrue(in_test.wait(5))  # the verdict was read ("unrecorded") and the test is running
            with record.engine_files_locked():  # the build finishing: it writes its own record under the lock
                self.assertTrue(record.write_voice_engine_record(bin_dir, "built-image@sha256:abc", ["g++: g++ 11.4.0"]))
            go_on.set()
            start.join(5)
        self.assertTrue(answer["path"])  # the start itself was fine
        saved = self._saved(bin_dir)
        self.assertEqual((saved["source"], saved["image"]), ("build", "built-image@sha256:abc"))
        self.assertEqual(saved["build_tools"], ["g++: g++ 11.4.0"])

    def test_nothing_is_written_while_a_build_swaps_files_and_the_start_does_not_wait(self) -> None:
        from test_voice_engine_swap import LockHeldElsewhere

        root, settings, bin_dir = _make_engine(self.tmp, with_record=False)
        with LockHeldElsewhere(), mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            started = time.monotonic()
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
            self.assertLess(time.monotonic() - started, 2)
        self.assertFalse(os.path.exists(record.record_path(bin_dir)))
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):  # the build is over: now it is recorded
            self.assertTrue(runtime.whisper_binary_usable(root, settings))
        self.assertEqual(self._saved(bin_dir)["source"], "first_use")


class PersonIsToldHowToRebuild(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    def test_the_words_say_what_happened_then_what_to_do(self) -> None:
        line = record.ENGINE_CHANGED_LINE
        self.assertLess(line.index("was not started"), line.index("Install voice engine"))
        for word in ("Settings", "Voice input", "Install voice engine", "internet"):
            self.assertIn(word, line)

    def test_readiness_and_session_start_say_the_engine_changed(self) -> None:
        tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, tmp, True)
        root, settings, bin_dir = _make_engine(tmp, with_record=True)
        _change(bin_dir, "whisper-server")
        with mock.patch.object(runtime.subprocess, "run", side_effect=_usage_run):
            ready = service.engine_readiness(root, settings, "base.en")
            self.assertFalse(ready["binary_ready"])
            self.assertTrue(ready["engine_changed"])
            session = service.VoiceTranscriptionSession(root, settings, "base.en", mock.MagicMock())
            out = session.start()
        self.assertFalse(out["accepted"])
        self.assertEqual(out["error"], record.ENGINE_CHANGED_LINE)

    async def test_the_mic_press_is_refused_with_its_own_code_and_the_words(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings({"capabilities": {"microphone_access": True}, "voice_stt_model": "tiny.en"})
        with mock.patch.object(voice_rpc, "engine_readiness", return_value={"binary_ready": False, "engine_changed": True}):
            out = await self.plugin.start_voice_transcription()
        self.assertFalse(out["accepted"])
        self.assertEqual(out["error"], "engine_changed")
        self.assertEqual(out["reason"], record.ENGINE_CHANGED_LINE)


if __name__ == "__main__":
    unittest.main()
