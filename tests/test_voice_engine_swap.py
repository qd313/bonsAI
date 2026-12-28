"""Title: Install voice engine builds in a spare folder and only then replaces the old engine

Purpose: These tests pin, at the level the Deck check looks at (the engine folder after a build, a Cancel or a
failure), that: a library left by an earlier build is gone after a new full build and is not in the new record,
so the engine's library path holds only what the build made; a Cancel or a failed build during the copy-out
leaves the old engine exactly as it was (same files, same record, still "ok"), and a half-copied file never
reaches the engine folder where an engine with no record yet would trust it once; a whisper-server-only build
replaces the server and keeps the libraries; a new engine that fails its test (or is cancelled while tried) is
replaced by the old one, put back as it was, and nothing is left aside after a success, a failure or a Cancel; a
move that fails midway puts the old engine back, and if even that fails no program is left that could be started.
A server-only build refuses an engine whose record does not read "ok".
Used for: voice_engine_build_service._build_whisper_cli_in_container, _build_whisper_server_in_container and
voice_engine_swap.
Does not: Run podman or compile anything. What a real build leaves on a Deck is only proven by a real build.
"""

from __future__ import annotations

import json
import os
import shutil
import tempfile
import threading
import time
import unittest
from contextlib import ExitStack
from types import SimpleNamespace
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ollama.starter_voice_engine import plain_engine_reason  # noqa: E402
from backend.voice import voice_engine_build_service as build  # noqa: E402
from backend.voice import voice_engine_record as record  # noqa: E402
from backend.voice import voice_engine_swap as swap  # noqa: E402
from backend.voice import voice_transcription_service as service  # noqa: E402
from backend.voice import voice_whisper_runtime as runtime  # noqa: E402
from backend.voice.voice_stoppable_run import CANCELLED_MESSAGE  # noqa: E402

OLD = {
    "whisper-cli": b"old cli",
    "whisper-server": b"old server",
    "libggml.so.0": b"old ggml",
    "libstray.so.9": b"left by an earlier build",
}
NEW = {"whisper-cli": b"new cli", "whisper-server": b"new server", "libggml.so.0": b"new ggml"}


def _write(folder: str, files: dict[str, bytes]) -> None:
    for name, data in files.items():
        with open(os.path.join(folder, name), "wb") as f:
            f.write(data)


def _contents(folder: str) -> dict[str, bytes]:
    out = {}
    for name in sorted(os.listdir(folder)):
        with open(os.path.join(folder, name), "rb") as f:
            out[name] = f.read()
    return out


class FakeContainer:
    """Writes the built files into the folder the build mounted as /out, like the container does."""

    def __init__(self, files: dict[str, bytes], then_raise: Exception | None = None):
        self.files, self.then_raise, self.out_dirs = files, then_raise, []

    def __call__(self, podman, env, out_dir, script, cancel_event=None):
        self.out_dirs.append(out_dir)
        _write(out_dir, self.files)
        _write(out_dir, {record.BUILD_TOOLS_NAME: b"g++: g++ 11.4.0\n"})
        if self.then_raise:
            raise self.then_raise


class SwapTestCase(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)
        self.root, self.settings = os.path.join(self.tmp, "plugin"), os.path.join(self.tmp, "settings")
        os.makedirs(self.root)
        self.bin_dir = build.voice_bin_dir(self.root, self.settings)
        os.makedirs(self.bin_dir)

    def old_engine(self, with_record: bool = True) -> dict[str, bytes]:
        _write(self.bin_dir, OLD)
        if with_record:
            self.assertTrue(record.write_voice_engine_record(self.bin_dir, "old-image", ["g++: old"]))
        return _contents(self.bin_dir)

    def fresh_old_engine(self, with_record: bool) -> dict[str, bytes]:
        shutil.rmtree(self.bin_dir, True)
        os.makedirs(self.bin_dir)
        return self.old_engine(with_record)

    def run_build(
        self,
        fn_name: str,
        container: FakeContainer,
        usable: object = "x",
        usable_effect=None,
        decode: object = None,
        server_usable: object = "x",
        server_effect=None,
    ) -> None:
        """`decode`: None when no speech model is on the Deck (the full build runs no decode test); otherwise what the
        decode test answers (True or False) or the exception it raises."""
        args: tuple = ("podman", {}, self.root, self.settings)
        with patch.object(build, "_run_whisper_container_build", side_effect=container), patch.object(
            build, "whisper_binary_usable", return_value=usable, side_effect=usable_effect
        ), patch.object(
            build, "whisper_server_binary_usable", return_value=server_usable, side_effect=server_effect
        ), ExitStack() as stack:
            if decode is not None:
                model = os.path.join(self.tmp, "model.bin")
                _write(self.tmp, {"model.bin": b"model"})
                failing = isinstance(decode, Exception)
                self.decode_test = stack.enter_context(
                    patch.object(
                        build,
                        "_whisper_inference_ok",
                        side_effect=decode if failing else None,
                        return_value=None if failing else decode,
                    )
                )
                args += (None, model)
            getattr(build, fn_name)(*args)

    def no_spare_folder_left(self) -> None:
        """Neither the spare folder the build was made in nor the one the old engine waits in is left behind."""
        left = [
            n
            for n in os.listdir(os.path.dirname(self.bin_dir))
            if n.startswith((swap.STAGING_PREFIX, swap.ASIDE_PREFIX))
        ]
        self.assertEqual(left, [])


class FullBuildEmptiesTheOldEngine(SwapTestCase):
    def test_a_library_from_an_earlier_build_is_gone_and_not_recorded(self) -> None:
        self.old_engine()
        _write(self.bin_dir, {"whisper-server.pid": b"123", ".bonsai_cpu_safe": b"1\n"})
        container = FakeContainer(NEW)
        self.run_build("_build_whisper_cli_in_container", container, decode=True)
        names = os.listdir(self.bin_dir)
        self.assertNotIn("libstray.so.9", names)
        self.assertEqual(
            sorted(names),
            sorted([*NEW, record.RECORD_NAME, record.RECORDED_MARKER_NAME, "whisper-server.pid", ".bonsai_cpu_safe"]),
        )
        self.assertEqual(_contents(self.bin_dir)["libggml.so.0"], b"new ggml")
        with open(record.record_path(self.bin_dir), encoding="utf-8") as f:
            self.assertEqual(sorted(json.load(f)["files"]), sorted(NEW))
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.assertNotIn(record.BUILD_TOOLS_NAME, names)
        self.no_spare_folder_left()

    def test_the_container_never_wrote_into_the_engine_folder(self) -> None:
        self.old_engine()
        container = FakeContainer(NEW)
        self.run_build("_build_whisper_cli_in_container", container)
        self.assertEqual(len(container.out_dirs), 1)
        self.assertNotEqual(os.path.abspath(container.out_dirs[0]), os.path.abspath(self.bin_dir))
        self.assertEqual(os.path.dirname(container.out_dirs[0]), os.path.dirname(self.bin_dir))


class StopOrFailureLeavesTheOldEngine(SwapTestCase):
    def test_a_cancel_during_the_copy_leaves_the_engine_as_it_was(self) -> None:
        for with_record in (True, False):
            with self.subTest(with_record=with_record):
                before = self.fresh_old_engine(with_record)
                cut_off = FakeContainer({"whisper-cli": b"cut", "libggml.so.0": b"cut"}, RuntimeError(CANCELLED_MESSAGE))
                with self.assertRaises(RuntimeError):
                    self.run_build("_build_whisper_cli_in_container", cut_off)
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok" if with_record else "unrecorded")
                self.no_spare_folder_left()

    def test_a_compile_that_finished_without_its_programs_leaves_the_engine_as_it_was(self) -> None:
        before = self.old_engine()
        with self.assertRaisesRegex(RuntimeError, "missing"):
            self.run_build("_build_whisper_cli_in_container", FakeContainer({"libggml.so.0": b"only a lib"}))
        self.assertEqual(_contents(self.bin_dir), before)
        self.no_spare_folder_left()

    def test_a_server_build_that_is_cut_off_leaves_the_engine_as_it_was(self) -> None:
        before = self.old_engine()
        with self.assertRaises(RuntimeError):
            self.run_build(
                "_build_whisper_server_in_container",
                FakeContainer({"whisper-server": b"cut"}, RuntimeError(CANCELLED_MESSAGE)),
            )
        self.assertEqual(_contents(self.bin_dir), before)
        self.no_spare_folder_left()

    def test_a_spare_folder_left_by_a_crash_is_removed_by_the_next_build(self) -> None:
        old_spare = os.path.join(os.path.dirname(self.bin_dir), swap.STAGING_PREFIX + "deadbeef")
        os.makedirs(old_spare)
        _write(old_spare, {"whisper-cli": b"half"})
        three_hours_ago = time.time() - 3 * 60 * 60
        os.utime(old_spare, (three_hours_ago, three_hours_ago))
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))
        self.assertFalse(os.path.exists(old_spare))

    def test_a_fresh_spare_folder_of_another_running_build_is_left_alone(self) -> None:
        busy_spare = os.path.join(os.path.dirname(self.bin_dir), swap.STAGING_PREFIX + "cafef00d")
        os.makedirs(busy_spare)
        _write(busy_spare, {"whisper-cli": b"still being built"})
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))
        self.assertTrue(os.path.isdir(busy_spare))


class ServerOnlyBuildKeepsTheLibraries(SwapTestCase):
    def test_it_replaces_the_server_and_the_record_only(self) -> None:
        self.old_engine()
        self.run_build("_build_whisper_server_in_container", FakeContainer({"whisper-server": b"new server"}))
        now = _contents(self.bin_dir)
        self.assertEqual(now["whisper-server"], b"new server")
        for name in ("whisper-cli", "libggml.so.0", "libstray.so.9"):
            self.assertEqual(now[name], OLD[name])
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.assertNotIn(record.BUILD_TOOLS_NAME, now)
        self.no_spare_folder_left()


class ServerOnlyBuildNeedsARecordedEngine(SwapTestCase):
    """The server-only build writes a new record for the whole folder, so it only goes ahead on an engine whose
    record already reads "ok"; otherwise whatever happens to be in the folder would be written down as approved."""

    def refuse(self, container: FakeContainer) -> None:
        with self.assertRaisesRegex(RuntimeError, "Install voice engine"):
            self.run_build("_build_whisper_server_in_container", container)

    def test_files_with_no_record_are_refused_and_not_recorded(self) -> None:
        before = self.old_engine(with_record=False)
        container = FakeContainer({"whisper-server": b"new server"})
        self.refuse(container)
        self.assertEqual(container.out_dirs, [])  # nothing was downloaded or compiled
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertFalse(os.path.exists(record.record_path(self.bin_dir)))
        self.no_spare_folder_left()

    def test_files_that_no_longer_match_their_record_are_refused(self) -> None:
        self.old_engine()
        _write(self.bin_dir, {"libstray.so.9": b"slipped in after the record was written"})
        before = _contents(self.bin_dir)
        container = FakeContainer({"whisper-server": b"new server"})
        self.refuse(container)
        self.assertEqual(container.out_dirs, [])
        self.assertEqual(_contents(self.bin_dir), before)

    def test_a_record_the_start_up_check_wrote_from_the_files_is_refused_too(self) -> None:
        self.old_engine(with_record=False)
        self.assertTrue(record.write_voice_engine_record(self.bin_dir, "unknown", [], source="first_use"))
        before = _contents(self.bin_dir)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")  # it reads fine, but no build made it
        container = FakeContainer({"whisper-server": b"new server"})
        self.refuse(container)
        self.assertEqual(container.out_dirs, [])  # nothing was downloaded or compiled
        self.assertEqual(_contents(self.bin_dir), before)
        self.no_spare_folder_left()

    def test_an_empty_engine_folder_is_refused(self) -> None:
        container = FakeContainer({"whisper-server": b"new server"})
        self.refuse(container)
        self.assertEqual(container.out_dirs, [])
        self.assertEqual(os.listdir(self.bin_dir), [])

    def test_a_library_changed_while_the_build_ran_is_refused_before_the_swap(self) -> None:
        self.old_engine()

        class ChangesALibraryMidBuild(FakeContainer):
            def __call__(inner, podman, env, out_dir, script, cancel_event=None):  # noqa: N805
                super().__call__(podman, env, out_dir, script, cancel_event)
                _write(self.bin_dir, {"libggml.so.0": b"changed by something else"})

        with self.assertRaisesRegex(RuntimeError, "Install voice engine"):
            self.run_build("_build_whisper_server_in_container", ChangesALibraryMidBuild({"whisper-server": b"new server"}))
        now = _contents(self.bin_dir)
        self.assertEqual(now["whisper-server"], OLD["whisper-server"])  # the old server was not replaced
        self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")  # and nothing re-approved the change
        self.no_spare_folder_left()

    def test_a_recorded_engine_still_gets_its_new_server(self) -> None:
        self.old_engine()
        self.run_build("_build_whisper_server_in_container", FakeContainer({"whisper-server": b"new server"}))
        self.assertEqual(_contents(self.bin_dir)["whisper-server"], b"new server")
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")


class ANewEngineThatFailsItsTestLeavesTheOldOne(SwapTestCase):
    """The new engine is tried after the swap. If it does not start, or a Cancel arrives while it is tried, the old
    engine is put back exactly as it was: its files, its record and its "ok" reading."""

    def build_that_fails(self, usable: object = None, usable_effect=None) -> None:
        with self.assertRaises(RuntimeError):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), usable, usable_effect)

    def test_a_new_engine_that_does_not_start_leaves_the_old_engine_as_it_was(self) -> None:
        for with_record in (True, False):
            with self.subTest(with_record=with_record):
                before = self.fresh_old_engine(with_record)
                self.build_that_fails(usable=None)
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok" if with_record else "unrecorded")
                self.no_spare_folder_left()

    def test_the_new_engine_really_is_the_one_tried(self) -> None:
        self.old_engine()
        seen = {}

        def look(*_args):
            seen.update(_contents(self.bin_dir))
            return None

        self.build_that_fails(usable_effect=look)
        self.assertEqual(seen["whisper-cli"], b"new cli")  # the check ran on the new files, so restoring is real
        self.assertEqual(_contents(self.bin_dir)["whisper-cli"], OLD["whisper-cli"])

    def test_a_cancel_while_the_new_engine_is_tried_leaves_the_old_engine_as_it_was(self) -> None:
        before = self.old_engine()
        self.build_that_fails(usable_effect=RuntimeError(CANCELLED_MESSAGE))
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.no_spare_folder_left()

    def old_engine_comes_back_when_the_finish_fails(self, step: str, error: type, **patched) -> None:
        """Make `step` (a build-service function, run after the new files are in) fail, in both kinds of build."""
        for fn_name, files in (
            ("_build_whisper_cli_in_container", NEW),
            ("_build_whisper_server_in_container", {"whisper-server": b"new server"}),
        ):
            with self.subTest(build=fn_name):
                before = self.fresh_old_engine(True)
                with patch.object(build, step, **patched), self.assertRaises(error):
                    self.run_build(fn_name, FakeContainer(files))
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                self.no_spare_folder_left()

    def test_a_failure_while_the_new_files_are_put_in_order_leaves_the_old_engine_as_it_was(self) -> None:
        self.old_engine_comes_back_when_the_finish_fails("_finalize_voice_bin", OSError, side_effect=OSError("cannot chmod"))

    def test_a_record_that_cannot_be_written_leaves_the_old_engine_as_it_was(self) -> None:
        self.old_engine_comes_back_when_the_finish_fails("write_voice_engine_record", RuntimeError, return_value=False)

    def test_a_good_new_engine_leaves_nothing_aside(self) -> None:
        self.old_engine()
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))
        self.assertEqual(_contents(self.bin_dir)["whisper-cli"], b"new cli")
        self.no_spare_folder_left()

    def test_an_old_engine_left_aside_by_a_crash_is_removed_by_the_next_build(self) -> None:
        parent = os.path.dirname(self.bin_dir)
        stale, busy = (os.path.join(parent, swap.ASIDE_PREFIX + tag) for tag in ("deadbeef", "cafef00d"))
        for folder in (stale, busy):
            os.makedirs(folder)
            _write(folder, {"whisper-cli": b"an old engine"})
        three_hours_ago = time.time() - 3 * 60 * 60
        os.utime(stale, (three_hours_ago, three_hours_ago))
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))
        self.assertFalse(os.path.exists(stale))
        self.assertTrue(os.path.isdir(busy))  # a young one may belong to a build still running


class TheDecodeTestRunsBeforeTheOldEngineGoes(SwapTestCase):
    """A build that starts (`-h` works) but crashes when it decodes on this CPU must not replace a working engine, and
    the "CPU safe" marker only says safe after a real decode of the new engine."""

    def old_engine_with_marker(self) -> dict[str, bytes]:
        before = self.old_engine()
        _write(self.bin_dir, {".bonsai_cpu_safe": b"1\n"})
        return {**before, ".bonsai_cpu_safe": b"1\n"}

    def test_a_new_engine_that_starts_but_cannot_decode_leaves_the_old_engine_and_its_marker(self) -> None:
        before = self.old_engine_with_marker()
        with self.assertRaisesRegex(RuntimeError, "inference smoke test"):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), decode=False)
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.no_spare_folder_left()

    def test_a_cancel_during_the_decode_test_leaves_the_old_engine_and_its_marker(self) -> None:
        before = self.old_engine_with_marker()
        with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), decode=RuntimeError(CANCELLED_MESSAGE))
        self.assertEqual(_contents(self.bin_dir), before)
        self.no_spare_folder_left()

    def test_the_decode_test_runs_on_the_new_files_and_a_pass_sets_the_marker(self) -> None:
        self.old_engine()  # no marker before
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), decode=True)
        program, _env, _model, _cancel = self.decode_test.call_args.args
        self.assertEqual(program, os.path.join(self.bin_dir, "whisper-cli"))
        self.assertEqual(_contents(self.bin_dir)["whisper-cli"], b"new cli")
        self.assertIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))
        self.no_spare_folder_left()

    def test_with_no_speech_model_nothing_is_marked_safe(self) -> None:
        self.old_engine_with_marker()
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))  # no decode test is possible
        names = os.listdir(self.bin_dir)
        self.assertNotIn(".bonsai_cpu_safe", names)  # the old marker went with the old engine; nothing proved the new one
        self.assertEqual(_contents(self.bin_dir)["whisper-cli"], b"new cli")
        self.no_spare_folder_left()

    def test_a_server_only_build_keeps_the_marker(self) -> None:
        self.old_engine_with_marker()
        self.run_build("_build_whisper_server_in_container", FakeContainer({"whisper-server": b"new server"}))
        self.assertIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))


class ANewServerThatFailsItsTestLeavesTheOldOne(SwapTestCase):
    """The server-only build also tries the new whisper-server (it starts) while the old one waits aside."""

    def build_server(self, **checks) -> None:
        self.run_build("_build_whisper_server_in_container", FakeContainer({"whisper-server": b"new server"}), **checks)

    def test_a_new_server_that_does_not_start_leaves_the_old_server_and_record(self) -> None:
        before = self.old_engine()
        with self.assertRaisesRegex(RuntimeError, "whisper-server"):
            self.build_server(server_usable=None)
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.no_spare_folder_left()

    def test_a_cancel_while_the_new_server_is_tried_leaves_the_old_server_and_record(self) -> None:
        before = self.old_engine()
        with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
            self.build_server(server_effect=RuntimeError(CANCELLED_MESSAGE))
        self.assertEqual(_contents(self.bin_dir), before)
        self.no_spare_folder_left()

    def test_the_new_server_really_is_the_one_tried(self) -> None:
        self.old_engine()
        seen = {}

        def look(*_args):
            seen.update(_contents(self.bin_dir))
            return "x"

        self.build_server(server_effect=look)
        self.assertEqual(seen["whisper-server"], b"new server")
        self.assertEqual(_contents(self.bin_dir)["whisper-server"], b"new server")
        self.no_spare_folder_left()


class AMoveThatFailsMidway(SwapTestCase):
    def build_whose_second_move_in_fails(self, also_fails_putting_back: bool = False) -> None:
        """The second file moved in from the spare folder fails ("disk full"); optionally so does putting back."""
        real_replace = os.replace
        calls = {"n": 0}

        def flaky(src, dst):
            if swap.STAGING_PREFIX in src:
                calls["n"] += 1
                if calls["n"] == 2:
                    raise OSError("disk full")
            if also_fails_putting_back and swap.ASIDE_PREFIX in src:
                raise OSError("disk gone")
            return real_replace(src, dst)

        error = swap.OldEngineNotPutBack if also_fails_putting_back else OSError  # (a failed put-back says so itself)
        with patch.object(swap.os, "replace", side_effect=flaky), self.assertRaises(error):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))

    def test_the_old_engine_is_put_back_not_a_half_swapped_one(self) -> None:
        before = self.old_engine()
        self.build_whose_second_move_in_fails()
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.no_spare_folder_left()

    def test_when_the_old_engine_cannot_be_put_back_no_program_is_left_to_be_started(self) -> None:
        self.old_engine()
        self.build_whose_second_move_in_fails(also_fails_putting_back=True)
        names = os.listdir(self.bin_dir)
        self.assertNotIn("whisper-cli", names)
        self.assertNotIn("whisper-server", names)
        self.assertNotIn(record.RECORD_NAME, names)
        self.no_spare_folder_left()


class AMoveAsideThatFails(SwapTestCase):
    """The old engine is moved aside one file at a time. However far that gets before a move fails, the files not
    moved yet are still the old engine and must not be deleted by the put-back."""

    def build_whose_nth_move_aside_fails(self, fn_name: str, files: dict[str, bytes], n: int) -> None:
        real_replace = os.replace
        calls = {"n": 0}

        def flaky(src, dst):
            if swap.ASIDE_PREFIX in dst:
                calls["n"] += 1
                if calls["n"] == n:
                    raise OSError("cannot move")
            return real_replace(src, dst)

        with patch.object(swap.os, "replace", side_effect=flaky), self.assertRaises(OSError):
            self.run_build(fn_name, FakeContainer(files))

    def test_the_old_engine_is_whole_after_any_move_aside_fails(self) -> None:
        # The full build moves five things aside (four engine files and the record); the server-only build two.
        for fn_name, files, moves in (
            ("_build_whisper_cli_in_container", NEW, 5),
            ("_build_whisper_server_in_container", {"whisper-server": b"new server"}, 2),
        ):
            for n in range(1, moves + 1):  # the first, the middle ones and the last
                with self.subTest(build=fn_name, failing_move=n):
                    before = self.fresh_old_engine(True)
                    self.build_whose_nth_move_aside_fails(fn_name, files, n)
                    self.assertEqual(_contents(self.bin_dir), before)
                    self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                    self.no_spare_folder_left()


class TheWasRecordedMarkerTravelsWithTheRecord(SwapTestCase):
    """The "was recorded" marker moves aside with the old record and comes back with it, in both kinds of build."""

    def aside_listing(self) -> list[str]:
        parent = os.path.dirname(self.bin_dir)
        folders = [n for n in os.listdir(parent) if n.startswith(swap.ASIDE_PREFIX)]
        return sorted(os.listdir(os.path.join(parent, folders[0]))) if folders else []

    def builds(self):
        return (
            ("_build_whisper_cli_in_container", NEW, "usable_effect"),
            ("_build_whisper_server_in_container", {"whisper-server": b"new server"}, "server_effect"),
        )

    def test_the_old_marker_waits_aside_with_the_old_record_and_comes_back_when_the_new_engine_fails(self) -> None:
        for fn_name, files, hook in self.builds():
            with self.subTest(build=fn_name):
                before = self.fresh_old_engine(True)
                self.assertIn(record.RECORDED_MARKER_NAME, before)
                seen: dict[str, list[str]] = {}

                def look(*_args: object) -> None:
                    seen["aside"] = self.aside_listing()
                    return None  # "the new engine does not start"

                with self.assertRaises(RuntimeError):
                    self.run_build(fn_name, FakeContainer(files), **{hook: look})
                self.assertIn(record.RECORD_NAME, seen["aside"])
                self.assertIn(record.RECORDED_MARKER_NAME, seen["aside"])
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                self.no_spare_folder_left()

    def test_an_engine_whose_record_was_deleted_stays_changed_after_a_failed_build_and_is_made_whole_by_a_good_one(self) -> None:
        for fn_name, files, hook in self.builds():
            with self.subTest(build=fn_name):
                self.fresh_old_engine(True)
                os.remove(record.record_path(self.bin_dir))
                self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")
                if fn_name == "_build_whisper_cli_in_container":  # a server-only build refuses such an engine at once
                    with self.assertRaises(RuntimeError):
                        self.run_build(fn_name, FakeContainer(files), **{hook: lambda *_a: None})
                    self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")
                    self.run_build(fn_name, FakeContainer(files))
                    self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                    self.assertIn(record.RECORDED_MARKER_NAME, os.listdir(self.bin_dir))
                else:
                    with self.assertRaisesRegex(RuntimeError, "Install voice engine"):
                        self.run_build(fn_name, FakeContainer(files))
                    self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")


class LockHeldElsewhere:
    """Another thread (another build) holds the engine-files lock for as long as the block runs."""

    def __enter__(self) -> "LockHeldElsewhere":
        self.release, held = threading.Event(), threading.Event()

        def hold() -> None:
            record.acquire_engine_files()
            held.set()
            self.release.wait(60)
            record.release_engine_files()

        self.thread = threading.Thread(target=hold)
        self.thread.start()
        assert held.wait(5)
        return self

    def __exit__(self, *_exc: object) -> None:
        self.release.set()
        self.thread.join(5)


def lock_is_free_for_another_thread() -> bool:
    answer: list[bool] = []

    def probe() -> None:
        with record.engine_files_if_free() as free:
            answer.append(free)

    thread = threading.Thread(target=probe)
    thread.start()
    thread.join(5)
    return answer[0]


class TheEngineFilesLockCoversTheWholeSwap(SwapTestCase):
    """Nothing else may record or swap between the first move aside and the old engine being let go or put back."""

    def staged(self, files: dict[str, bytes]) -> str:
        staging = swap.new_staging_dir(self.bin_dir)
        _write(staging, files)
        return staging

    def test_it_is_held_from_the_swap_until_the_old_engine_is_let_go_or_put_back(self) -> None:
        for end in ("discard", "restore"):
            with self.subTest(end=end):
                self.fresh_old_engine(True)
                aside = swap.swap_in_staged_engine(self.staged(NEW), self.bin_dir, True)
                self.assertFalse(lock_is_free_for_another_thread())
                getattr(aside, end)()
                self.assertTrue(lock_is_free_for_another_thread())

    def test_it_is_let_go_when_a_move_fails_or_the_check_before_the_swap_refuses(self) -> None:
        self.old_engine()
        staging = self.staged(NEW)
        with patch.object(swap.os, "replace", side_effect=OSError("disk full")), self.assertRaises(OSError):
            swap.swap_in_staged_engine(staging, self.bin_dir, True)
        self.assertTrue(lock_is_free_for_another_thread())
        refuse = RuntimeError("the record no longer reads ok")
        before = self.fresh_old_engine(True)
        with self.assertRaises(RuntimeError):
            swap.swap_in_staged_engine(self.staged(NEW), self.bin_dir, True, None, lambda: (_ for _ in ()).throw(refuse))
        self.assertTrue(lock_is_free_for_another_thread())
        self.assertEqual(_contents(self.bin_dir), before)  # the refusal came before anything was moved
        parent = os.path.dirname(self.bin_dir)
        self.assertEqual([n for n in os.listdir(parent) if n.startswith(swap.ASIDE_PREFIX)], [])

    def test_the_lock_is_held_while_the_new_engine_is_tried_and_free_after_a_pass_or_a_failure(self) -> None:
        during: list[bool] = []

        def look(*_args: object) -> str:
            during.append(lock_is_free_for_another_thread())
            return "x"

        self.old_engine()
        self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), usable_effect=look)
        self.assertEqual(during, [False])
        self.assertTrue(lock_is_free_for_another_thread())
        self.fresh_old_engine(True)
        during.clear()
        with self.assertRaises(RuntimeError):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), usable_effect=lambda *a: look() and None)
        self.assertEqual(during, [False])
        self.assertTrue(lock_is_free_for_another_thread())

    def test_the_cpu_safe_marker_is_on_disk_before_the_lock_is_let_go(self) -> None:
        """A second build waiting for the lock must not be able to swap its engine in between the first build's
        discard and its marker, and so get marked as having decoded when it has not."""
        self.old_engine()
        seen: dict[str, bool] = {}
        real_discard, real_mark = swap.OldEngineAside.discard, build._voice_bin_mark_cpu_safe

        def discard(aside: swap.OldEngineAside) -> None:
            seen["marker_when_the_old_engine_goes"] = os.path.isfile(os.path.join(self.bin_dir, ".bonsai_cpu_safe"))
            real_discard(aside)

        def mark(bin_dir: str) -> None:
            seen["lock_free_at_the_marker"] = lock_is_free_for_another_thread()
            real_mark(bin_dir)

        with patch.object(swap.OldEngineAside, "discard", discard), patch.object(build, "_voice_bin_mark_cpu_safe", mark):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), decode=True)
        self.assertTrue(seen["marker_when_the_old_engine_goes"])
        self.assertFalse(seen["lock_free_at_the_marker"])
        self.assertIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))
        self.assertTrue(lock_is_free_for_another_thread())

    def test_a_failed_decode_leaves_no_marker_and_the_lock_free(self) -> None:
        before = self.old_engine()
        with self.assertRaises(RuntimeError):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), decode=False)
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertTrue(lock_is_free_for_another_thread())

    def test_a_server_only_build_checks_the_record_again_only_once_it_holds_the_lock(self) -> None:
        self.old_engine()
        seen: list[bool] = []
        real = build._require_recorded_engine

        def spy(bin_dir: str) -> None:
            seen.append(lock_is_free_for_another_thread())
            real(bin_dir)

        with patch.object(build, "_require_recorded_engine", side_effect=spy):
            self.run_build("_build_whisper_server_in_container", FakeContainer({"whisper-server": b"new server"}))
        self.assertEqual(seen, [True, False])  # first: before the compile, no lock; second: inside the lock

    def test_a_cancel_while_another_build_holds_the_lock_ends_at_once_and_changes_nothing(self) -> None:
        before = self.old_engine()
        for fn_name, files in (
            ("_build_whisper_cli_in_container", NEW),
            ("_build_whisper_server_in_container", {"whisper-server": b"new server"}),
        ):
            with self.subTest(build=fn_name), LockHeldElsewhere():
                cancel = threading.Event()
                threading.Timer(0.4, cancel.set).start()
                started = time.monotonic()
                with patch.object(build, "_run_whisper_container_build", side_effect=FakeContainer(files)), patch.object(
                    build, "whisper_binary_usable", return_value="x"
                ), patch.object(build, "whisper_server_binary_usable", return_value="x"):
                    with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
                        getattr(build, fn_name)("podman", {}, self.root, self.settings, cancel)
                self.assertLess(time.monotonic() - started, 20)  # the lock is held for 60 s
                self.assertEqual(_contents(self.bin_dir), before)
                self.no_spare_folder_left()


class AnOldEngineThatCannotBePutBackIsReported(SwapTestCase):
    """When the new engine fails and the old one cannot be moved back either, the person has no engine: the build ends
    with the words that say what happened and what to do (and not with the new engine's own failure, or a Cancel)."""

    def fails_putting_back(self):
        real_replace = os.replace

        def flaky(src: str, dst: str) -> None:
            if swap.ASIDE_PREFIX in src:
                raise OSError("disk gone")
            real_replace(src, dst)

        return patch.object(swap.os, "replace", side_effect=flaky)

    def no_program_left(self) -> None:
        names = os.listdir(self.bin_dir)
        self.assertEqual([n for n in names if n in ("whisper-cli", "whisper-server")], [])
        self.no_spare_folder_left()

    def test_the_words_say_what_happened_then_what_to_do_in_one_short_line(self) -> None:
        line = swap.ENGINE_NOT_PUT_BACK_LINE
        self.assertLess(line.index("could not be put back"), line.index("Install voice engine"))
        for word in ("Settings", "Voice input", "Install voice engine"):
            self.assertIn(word, line)
        self.assertLessEqual(len(line), 160)  # the starter set's summary keeps a first line of up to 160 characters
        self.assertEqual(len(line.splitlines()), 1)

    def test_every_way_the_new_engine_can_fail_ends_with_the_put_back_words_when_the_put_back_fails(self) -> None:
        cases = {
            "the new engine does not start": ("_build_whisper_cli_in_container", NEW, {"usable": None}),
            "a Cancel while it is tried": (
                "_build_whisper_cli_in_container",
                NEW,
                {"usable_effect": RuntimeError(CANCELLED_MESSAGE)},
            ),
            "it fails to decode": ("_build_whisper_cli_in_container", NEW, {"decode": False}),
            "the new server does not start": (
                "_build_whisper_server_in_container",
                {"whisper-server": b"new server"},
                {"server_usable": None},
            ),
        }
        for label, (fn_name, files, how) in cases.items():
            with self.subTest(case=label):
                self.fresh_old_engine(True)
                with self.fails_putting_back(), self.assertRaises(swap.OldEngineNotPutBack) as caught:
                    self.run_build(fn_name, FakeContainer(files), **how)
                self.assertEqual(str(caught.exception), swap.ENGINE_NOT_PUT_BACK_LINE)
                self.no_program_left()
                self.assertTrue(lock_is_free_for_another_thread())  # and the lock is let go all the same

    def test_a_record_that_cannot_be_written_and_a_failed_put_back_end_with_the_put_back_words(self) -> None:
        self.fresh_old_engine(True)
        with self.fails_putting_back(), patch.object(build, "write_voice_engine_record", return_value=False):
            with self.assertRaises(swap.OldEngineNotPutBack):
                self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW))
        self.no_program_left()

    def test_the_person_reads_the_words_from_the_install_and_from_the_starter_set(self) -> None:
        self.fresh_old_engine(True)
        stand_ins = (
            patch.object(service.shutil, "which", return_value="/usr/bin/podman"),
            patch.object(service, "run_stoppable", return_value=SimpleNamespace(returncode=0, stdout="", stderr="")),
            patch.object(service, "_voice_binary_ready_for_inference", return_value=None),
            patch.object(service, "whisper_binary_usable", return_value=None),
            patch.object(build, "_run_whisper_container_build", side_effect=FakeContainer(NEW)),
            patch.object(build, "whisper_binary_usable", return_value=None),  # the new engine does not start
        )
        with ExitStack() as stack, self.fails_putting_back():
            for stand_in in stand_ins:
                stack.enter_context(stand_in)
            with self.assertRaises(RuntimeError) as install:
                service.install_whisper_cli(self.root, self.settings, {}, threading.Event())
        self.assertEqual(str(install.exception), swap.ENGINE_NOT_PUT_BACK_LINE)
        self.assertEqual(plain_engine_reason(install.exception), swap.ENGINE_NOT_PUT_BACK_LINE)  # the starter set's words
        self.no_program_left()

    def test_a_put_back_that_works_still_ends_with_the_original_failure(self) -> None:
        self.old_engine()
        with self.assertRaisesRegex(RuntimeError, "failed to run") as caught:
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), usable=None)
        self.assertNotIsInstance(caught.exception, swap.OldEngineNotPutBack)


class AFreshInstallBuildsTheEngineBeforeTheModelArrives(SwapTestCase):
    """Settings' Install voice engine builds the engine first and downloads the model after it, so a fresh engine is
    built with no model on the Deck: nothing can be decoded, and the "CPU safe" marker is not set. This follows that
    order through the install flow: a model download that fails or is cancelled must not make the next Install build
    the engine again, and once the model is there the first readiness check decodes and sets the marker."""

    def setUp(self) -> None:
        super().setUp()
        self.model = os.path.join(self.tmp, "base.en.bin")
        self.compiles = self.decodes = 0
        self.stages: list[str] = []

    def run_with_stand_ins(self, step):
        """Run `step` with the slow things stood in for: the compile, the engine's -h and decode tests, the pull."""

        def compile_into(_podman, _env, out_dir, _script, _cancel=None) -> None:
            self.compiles += 1
            _write(out_dir, {**NEW, **{name: b"lib" for name in runtime.WHISPER_REQUIRED_SONAMES}})

        def decode_ok(*_args, **_kwargs) -> bool:
            self.decodes += 1
            return True

        starts = SimpleNamespace(returncode=0, stdout="usage: whisper-cli", stderr="")
        stand_ins = (
            patch.object(service, "voice_model_path", return_value=self.model),
            patch.object(service, "model_file_complete", side_effect=lambda *_a: os.path.isfile(self.model)),
            patch.object(service.shutil, "which", return_value="/usr/bin/podman"),
            patch.object(service, "run_stoppable", return_value=SimpleNamespace(returncode=0, stdout="", stderr="")),
            patch.object(runtime, "run_stoppable", return_value=starts),
            patch.object(runtime.subprocess, "run", return_value=starts),
            patch.object(build, "_run_whisper_container_build", side_effect=compile_into),
            patch.object(build, "_whisper_inference_ok", side_effect=decode_ok),
            patch.object(service, "_whisper_inference_ok", side_effect=decode_ok),
        )
        with ExitStack() as stack:
            for stand_in in stand_ins:
                stack.enter_context(stand_in)
            return step()

    def install(self) -> None:
        self.run_with_stand_ins(
            lambda: service.install_whisper_cli(
                self.root, self.settings, {}, threading.Event(), lambda name, _fields: self.stages.append(name)
            )
        )

    def ready(self) -> dict:
        return self.run_with_stand_ins(lambda: service.engine_readiness(self.root, self.settings, "base.en"))

    def test_the_second_install_after_a_failed_model_download_does_not_build_again(self) -> None:
        self.install()  # the engine is built; the model download that follows in the real flow then fails
        self.assertEqual((self.compiles, self.decodes), (1, 0))  # no model, so no decode
        self.assertNotIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))
        self.stages.clear()
        self.install()  # the person taps Install voice engine again
        self.assertEqual(self.compiles, 1, "the engine was built again only because the model is not there yet")
        self.assertEqual(self.stages[-1], "binary_ready")

    def test_once_the_model_is_there_the_first_readiness_check_decodes_and_marks_the_engine(self) -> None:
        self.install()
        _write(self.tmp, {"base.en.bin": b"model"})  # the model download finished
        ready = self.ready()
        self.assertTrue(ready["binary_ready"] and ready["model_ready"] and ready["ready"])  # the microphone works
        self.assertEqual(self.decodes, 1)
        self.assertIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))
        self.ready()
        self.assertEqual(self.decodes, 1)  # marked: not decoded again
        self.install()
        self.assertEqual(self.compiles, 1)

    def test_an_engine_built_with_the_model_already_there_is_marked_by_the_build_itself(self) -> None:
        _write(self.tmp, {"base.en.bin": b"model"})  # the starter set: both speech models come before the engine
        self.install()
        self.assertIn(".bonsai_cpu_safe", os.listdir(self.bin_dir))
        decodes = self.decodes
        ready = self.ready()
        self.assertTrue(ready["ready"])
        self.assertEqual(self.decodes, decodes)  # the readiness check did not need to decode again

    def test_an_engine_nobody_built_and_no_model_is_still_built_in_full(self) -> None:
        self.old_engine(with_record=False)  # files only: no record, no marker, no model to prove them with
        _write(self.bin_dir, {name: b"lib" for name in runtime.WHISPER_REQUIRED_SONAMES})
        os.chmod(os.path.join(self.bin_dir, "whisper-cli"), 0o755)
        self.install()
        self.assertEqual(self.compiles, 1)


class PluginDied(BaseException):
    """Stands for the plugin being killed: no clean-up in the build runs for it, so what is on disk is what a crash leaves."""


class AnOldEngineLeftAsideByACutOffBuildIsPutBack(SwapTestCase):
    """A crash while the old engine waits aside must not cost the person their working engine: the next build, and
    the first readiness check after the plugin starts, put it back (nothing is waited for two hours)."""

    def staged_new(self) -> str:
        staging = swap.new_staging_dir(self.bin_dir)
        _write(staging, NEW)
        return staging

    def dies_at(self, move: int):
        real_replace, count = os.replace, {"n": 0}

        def replace(src: str, dst: str) -> None:
            count["n"] += 1
            if count["n"] == move:
                raise PluginDied()
            real_replace(src, dst)

        return patch.object(swap.os, "replace", side_effect=replace)

    def crash(self, state: str, full: bool = True) -> None:
        """Leave the folders as a crash at `state` would: nothing ends the aside object, the lock dies with the process."""
        aside = swap.OldEngineAside(self.bin_dir, full)
        try:
            if state == "mid-take":
                with self.dies_at(3), self.assertRaises(PluginDied):
                    aside.take()
                return
            aside.take()
            if state in ("new files in", "new record written", "mid-put-back"):
                staging = self.staged_new()
                for name in os.listdir(staging):
                    os.replace(os.path.join(staging, name), os.path.join(self.bin_dir, name))
            if state == "new record written":
                self.assertTrue(record.write_voice_engine_record(self.bin_dir, "new-image", []))
            if state == "mid-put-back":
                with self.dies_at(3), self.assertRaises(PluginDied):
                    aside.restore()
        finally:
            aside._let_go_of_lock()

    def aside_folders(self) -> list[str]:
        return [n for n in os.listdir(os.path.dirname(self.bin_dir)) if n.startswith(swap.ASIDE_PREFIX)]

    def old_engine_that_decoded(self, startable: bool = False) -> dict[str, bytes]:
        """The old engine with its record and its "CPU safe" marker; `startable` also gives it the libraries a start asks for."""
        self.fresh_old_engine(True)
        _write(self.bin_dir, {".bonsai_cpu_safe": b"1\n"})
        if startable:
            _write(self.bin_dir, {name: b"lib" for name in runtime.WHISPER_REQUIRED_SONAMES})
            for program in ("whisper-cli", "whisper-server"):
                os.chmod(os.path.join(self.bin_dir, program), 0o755)
            self.assertTrue(record.write_voice_engine_record(self.bin_dir, "old-image", []))
        return _contents(self.bin_dir)

    def half_swapped_engine(self) -> dict[str, bytes]:
        """The plugin was cut off with the new files in and no new record yet; returns the old engine as it was."""
        before = self.old_engine_that_decoded(startable=True)
        self.crash("new files in")
        _write(self.bin_dir, {name: b"new lib" for name in runtime.WHISPER_REQUIRED_SONAMES})  # the new build's libraries
        for program in ("whisper-cli", "whisper-server"):
            os.chmod(os.path.join(self.bin_dir, program), 0o755)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "unrecorded")
        return before

    def test_a_start_check_before_the_recovery_does_not_record_the_half_swapped_files(self) -> None:
        before = self.half_swapped_engine()
        starts = SimpleNamespace(returncode=0, stdout="usage: whisper-cli", stderr="")
        with patch.object(runtime.subprocess, "run", return_value=starts):
            self.assertTrue(runtime.whisper_binary_usable(self.root, self.settings))  # what Install's first check does
            self.assertTrue(runtime.whisper_server_binary_usable(self.root, self.settings))  # and the shared server's start
        self.assertFalse(os.path.exists(record.record_path(self.bin_dir)), "half-swapped files were recorded as trusted")
        self.assertFalse(os.path.exists(record.marker_path(self.bin_dir)))
        self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))
        self.assertEqual(_contents(self.bin_dir), before)  # the old engine came back, whole
        self.assertEqual((record.check_voice_engine(self.bin_dir), record.engine_record_source(self.bin_dir)), ("ok", "build"))

    def test_the_installs_first_step_puts_the_old_engine_back_before_it_looks_at_anything(self) -> None:
        before = self.half_swapped_engine()
        stages: list[str] = []
        starts = SimpleNamespace(returncode=0, stdout="usage: whisper-cli", stderr="")
        with patch.object(runtime, "run_stoppable", return_value=starts), patch.object(
            runtime.subprocess, "run", return_value=starts
        ):
            service.install_whisper_cli(self.root, self.settings, {}, threading.Event(), lambda name, _f: stages.append(name))
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(self.aside_folders(), [])
        self.assertEqual(stages, ["binary_ready"])  # the old engine, back, is the one found ready

    def test_the_old_engine_comes_back_from_every_cut_off_state(self) -> None:
        for state in ("after the move aside", "mid-take", "new files in", "mid-put-back"):
            with self.subTest(state=state):
                before = self.old_engine_that_decoded()
                self.crash(state)
                self.assertTrue(self.aside_folders())
                self.assertNotEqual(record.check_voice_engine(self.bin_dir), "ok")
                self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                self.assertEqual(self.aside_folders(), [])

    def test_a_finished_new_engine_stays_and_only_the_old_copy_is_let_go(self) -> None:
        self.old_engine_that_decoded()
        self.crash("new record written")
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
        self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))
        self.assertEqual(_contents(self.bin_dir)["whisper-cli"], b"new cli")
        self.assertEqual(self.aside_folders(), [])

    def test_the_plan_is_written_before_the_first_file_moves(self) -> None:
        self.old_engine()
        aside = swap.OldEngineAside(self.bin_dir, True)
        with patch.object(swap.os, "replace", side_effect=PluginDied()), self.assertRaises(PluginDied):
            aside.take()
        aside._let_go_of_lock()
        folder = os.path.join(os.path.dirname(self.bin_dir), self.aside_folders()[0])
        self.assertIn(swap.PLAN_NAME, os.listdir(folder))

    def test_the_next_build_starts_by_putting_the_old_engine_back(self) -> None:
        for fn_name, files, full in (
            ("_build_whisper_cli_in_container", NEW, True),
            ("_build_whisper_server_in_container", {"whisper-server": b"new server"}, False),
        ):
            with self.subTest(build=fn_name):
                before = self.old_engine_that_decoded()
                self.crash("after the move aside", full)
                seen: dict[str, object] = {}

                class Looks(FakeContainer):
                    def __call__(inner, podman, env, out_dir, script, cancel_event=None):  # noqa: N805
                        seen["engine"], seen["verdict"] = _contents(self.bin_dir), record.check_voice_engine(self.bin_dir)
                        super().__call__(podman, env, out_dir, script, cancel_event)

                with self.assertRaises(RuntimeError):  # the new engine fails its try, so the old one is put back again
                    self.run_build(fn_name, Looks(files), usable=None, server_usable=None)
                self.assertEqual(seen["engine"], before)  # the compile started on the old engine, back in place
                self.assertEqual(seen["verdict"], "ok")
                self.assertEqual(_contents(self.bin_dir), before)
                self.assertEqual(self.aside_folders(), [])

    def test_a_folder_that_is_not_ours_to_read_is_left_alone_until_it_is_two_hours_old(self) -> None:
        parent = os.path.dirname(self.bin_dir)
        foreign, no_plan = (os.path.join(parent, swap.ASIDE_PREFIX + tag) for tag in ("f0f0f0f0", "e1e1e1e1"))
        for folder in (foreign, no_plan):
            os.makedirs(folder)
            _write(folder, {"whisper-cli": b"not this engine's program"})
        with open(os.path.join(foreign, swap.PLAN_NAME), "w", encoding="utf-8") as f:
            json.dump({"bin_dir": os.path.join(parent, "another_voice_bin"), "full": True, "planned": ["whisper-cli"]}, f)
        self.old_engine()
        before = _contents(self.bin_dir)
        swap.recover_engine_left_aside(self.bin_dir)
        self.assertTrue(os.path.isdir(foreign) and os.path.isdir(no_plan))
        self.assertEqual(_contents(self.bin_dir), before)
        long_ago = time.time() - 3 * 60 * 60
        os.utime(no_plan, (long_ago, long_ago))
        swap.recover_engine_left_aside(self.bin_dir)
        self.assertFalse(os.path.exists(no_plan))
        self.assertTrue(os.path.isdir(foreign))

    def test_a_reinstall_that_removes_the_engine_on_purpose_does_not_get_the_old_one_back(self) -> None:
        self.old_engine_that_decoded()
        self.crash("after the move aside")
        with record.engine_files_locked():  # what the reinstall does: remove the engine, files and record, under the lock
            shutil.rmtree(self.bin_dir)
            os.makedirs(self.bin_dir)
            swap.remove_engine_left_aside(self.bin_dir)
        self.assertEqual(self.aside_folders(), [])
        with self.assertRaises(RuntimeError):
            self.run_build("_build_whisper_cli_in_container", FakeContainer(NEW), usable=None)  # a build that fails its try
        self.assertEqual(os.listdir(self.bin_dir), [])  # the engine the person removed did not come back
        self.no_spare_folder_left()

    def test_a_busy_lock_is_not_waited_for_by_the_start_check_and_a_cancel_is_heard_by_a_build(self) -> None:
        before = self.old_engine_that_decoded()
        self.crash("after the move aside")
        with LockHeldElsewhere():
            started = time.monotonic()
            self.assertFalse(swap.recover_engine_left_aside(self.bin_dir, wait=False))
            self.assertLess(time.monotonic() - started, 20)
            self.assertTrue(self.aside_folders())  # nothing was touched
            cancel = threading.Event()
            threading.Timer(0.4, cancel.set).start()
            started = time.monotonic()
            with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
                swap.recover_engine_left_aside(self.bin_dir, cancel)
            self.assertLess(time.monotonic() - started, 20)  # the lock is held for 60 s
            self.assertTrue(self.aside_folders())
        self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))  # the lock is free again: now it is put back
        self.assertEqual(_contents(self.bin_dir), before)

    def test_the_first_readiness_check_after_the_plugin_starts_puts_the_engine_back(self) -> None:
        before = self.old_engine_that_decoded(startable=True)
        self.crash("after the move aside")
        starts =SimpleNamespace(returncode=0, stdout="usage: whisper-cli", stderr="")
        with LockHeldElsewhere(), patch.object(runtime.subprocess, "run", return_value=starts):
            started = time.monotonic()
            service.engine_readiness(self.root, self.settings, "base.en")
            self.assertLess(time.monotonic() - started, 20)  # a build is swapping right now: it is not waited for
            self.assertTrue(self.aside_folders())
        with patch.object(runtime.subprocess, "run", return_value=starts):
            ready = service.engine_readiness(self.root, self.settings, "base.en")  # it asks again
        self.assertEqual(_contents(self.bin_dir), before)
        self.assertEqual(self.aside_folders(), [])
        self.assertTrue(ready["binary_ready"])  # and the "CPU safe" marker came back with the engine


if __name__ == "__main__":
    unittest.main()
