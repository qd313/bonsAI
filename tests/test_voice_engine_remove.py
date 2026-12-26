"""Title: Removing the voice engine and the speech model for a Reinstall leaves a folder Install can recover from

Purpose: Plan 107, lane R1, step 1. Pins, at the level the Deck check looks at (the folders on disk after the
removal), that: the engine's files go first, then the record, and the "was recorded" marker is the last file to
go; the "CPU safe" marker, the shared server's pid file, the build-tools file and an aside folder a crash left all
go with it; the shared server is stopped before any file is removed; a file that will not go keeps the record and
the marker, so the folder reads "changed" (never "trusted once") and the person is told in plain words; a link is
removed and what it points at is left alone; the engine-files lock is never left held (after a success, a failure
or a Cancel) and a Cancel waiting for it is heard; the speech model's own file and half file go and the other
model stays; a model download in progress means nothing is removed; no podman means nothing is removed; the build
image is removed last, by its exact name, and a podman that says no does not fail the removal; a voice_bin or
voice_models folder that is a link, not a folder or not ours is refused with nothing removed (the real-link test skips
on a machine that may not make links; stand-ins always run).

Used for: voice_engine_remove (remove_voice_engine, remove_voice_model, remove_build_image, remove_before_reinstall)
and voice_model_download_service.model_files_guard.
Does not: Run podman, build or download anything; the Reinstall call itself is tests/test_voice_reinstall.py.
"""

from __future__ import annotations

import os
import threading
import time
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_voice_engine_swap as base  # noqa: E402
from backend.voice import voice_engine_remove as remove  # noqa: E402
from backend.voice import voice_engine_swap as swap  # noqa: E402
from backend.voice import voice_model_download_service as models  # noqa: E402
from backend.voice.voice_engine_record import RECORD_NAME, RECORDED_MARKER_NAME, check_voice_engine  # noqa: E402
from backend.voice.voice_stoppable_run import CANCELLED_MESSAGE  # noqa: E402

LOOSE = {"whisper-server.pid": b"4242\n", ".bonsai_cpu_safe": b"1\n"}


def refusing_to_delete(name: str):
    """An `os.remove` that refuses the one file called `name` (as a folder the Deck user cannot write would)."""
    real_remove = os.remove

    def refuses(path, *args, **kwargs):
        if os.path.basename(path) == name:
            raise PermissionError("not allowed")
        return real_remove(path, *args, **kwargs)

    return patch.object(remove.os, "remove", side_effect=refuses)


class EngineRemoval(base.SwapTestCase):
    def ready_engine(self) -> None:
        """A built, recorded engine that has decoded, with the shared server's pid file next to it."""
        self.old_engine()
        base._write(self.bin_dir, LOOSE)
        base._write(self.bin_dir, {"bonsai-engine-record-ab12cd.tmp": b"{"})

    def remove_engine(self, cancel_event=None, stop_server=lambda: None) -> None:
        with patch.object(remove, "_reap_stale_server_pid"):
            remove.remove_voice_engine(self.root, self.settings, cancel_event, stop_server)

    def test_the_engine_files_go_then_the_record_and_the_marker_is_last(self) -> None:
        self.ready_engine()
        order: list[str] = []
        real = remove._remove_one

        def spy(path: str) -> bool:
            order.append(os.path.basename(path))
            return real(path)

        with patch.object(remove, "_remove_one", side_effect=spy):
            self.remove_engine()
        engine = [n for n in order if n in base.OLD]
        self.assertEqual(sorted(engine), sorted(base.OLD))
        self.assertLess(max(order.index(n) for n in engine), order.index(RECORD_NAME))
        self.assertEqual(order[-1], RECORDED_MARKER_NAME)
        self.assertEqual(order.index(RECORD_NAME), len(order) - 2)
        self.assertEqual(os.listdir(self.bin_dir), [])
        self.assertEqual(check_voice_engine(self.bin_dir), "none")
        self.no_spare_folder_left()

    def test_an_old_engine_a_crash_left_aside_goes_too_so_no_build_puts_it_back(self) -> None:
        self.old_engine()
        os.makedirs(os.path.join(os.path.dirname(self.bin_dir), swap.ASIDE_PREFIX + "deadbeef"))
        self.remove_engine()
        self.no_spare_folder_left()

    def test_the_shared_server_is_stopped_before_any_file_is_removed_and_the_lock_is_held_meanwhile(self) -> None:
        self.ready_engine()
        seen: dict = {}

        def stop_server() -> None:
            seen["files"] = sorted(os.listdir(self.bin_dir))
            seen["lock_free_for_others"] = base.lock_is_free_for_another_thread()

        self.remove_engine(stop_server=stop_server)
        self.assertIn("whisper-cli", seen["files"])
        self.assertFalse(seen["lock_free_for_others"], "the removal must hold the engine-files lock the whole time")

    def test_a_file_that_will_not_go_keeps_the_record_and_the_marker_so_the_folder_reads_changed(self) -> None:
        self.ready_engine()
        with refusing_to_delete("whisper-server"):
            with self.assertRaises(remove.VoiceEngineNotRemoved) as raised:
                self.remove_engine()
        self.assertEqual(str(raised.exception), remove.ENGINE_NOT_REMOVED_LINE)
        names = os.listdir(self.bin_dir)
        self.assertIn(RECORD_NAME, names)
        self.assertIn(RECORDED_MARKER_NAME, names)
        self.assertIn("whisper-server", names)
        self.assertEqual(check_voice_engine(self.bin_dir), "changed")  # never "unrecorded": it is not trusted once
        self.assertTrue(base.lock_is_free_for_another_thread())

    def test_a_marker_that_will_not_go_is_reported_not_assumed_gone(self) -> None:
        self.ready_engine()
        with refusing_to_delete(RECORDED_MARKER_NAME):
            with self.assertRaises(remove.VoiceEngineNotRemoved):
                self.remove_engine()
        self.assertTrue(base.lock_is_free_for_another_thread())

    def test_a_link_is_removed_and_what_it_points_at_is_left_alone(self) -> None:
        self.ready_engine()
        outside = os.path.join(self.tmp, "keep-me.txt")
        base._write(self.tmp, {"keep-me.txt": b"not the engine's"})
        link = os.path.join(self.bin_dir, "libpointing.so.1")
        try:
            os.symlink(outside, link)
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make links")
        self.remove_engine()
        self.assertFalse(os.path.lexists(link))
        self.assertTrue(os.path.isfile(outside))

    def test_the_lock_is_let_go_after_a_success_and_after_a_cancel(self) -> None:
        self.ready_engine()
        cancel = threading.Event()

        def stop_server() -> None:
            cancel.set()  # the person pressed Cancel as the shared server was being stopped

        with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
            self.remove_engine(cancel, stop_server)
        self.assertTrue(base.lock_is_free_for_another_thread())
        self.assertEqual(check_voice_engine(self.bin_dir), "ok")  # nothing was removed: the engine is as it was
        self.remove_engine()
        self.assertTrue(base.lock_is_free_for_another_thread())

    def test_a_cancel_waiting_for_a_busy_lock_is_heard_and_nothing_is_removed(self) -> None:
        self.ready_engine()
        before = base._contents(self.bin_dir)
        with base.LockHeldElsewhere():
            cancel = threading.Event()
            threading.Timer(0.4, cancel.set).start()
            started = time.monotonic()
            with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
                self.remove_engine(cancel)
            self.assertLess(time.monotonic() - started, 3)
        self.assertEqual(base._contents(self.bin_dir), before)

    def test_an_engine_folder_that_is_not_there_is_not_an_error(self) -> None:
        os.rmdir(self.bin_dir)
        self.remove_engine()


class ModelAndImageRemoval(base.SwapTestCase):
    def setUp(self) -> None:
        super().setUp()
        self.models_dir = models.voice_models_dir(self.root, self.settings)
        os.makedirs(self.models_dir)
        base._write(self.models_dir, {"ggml-base.en.bin": b"a", "ggml-base.en.bin.part": b"b", "ggml-tiny.en.bin": b"t"})

    def test_the_chosen_models_file_and_half_file_go_and_the_other_model_stays(self) -> None:
        remove.remove_voice_model(self.root, self.settings, "base.en")
        self.assertEqual(os.listdir(self.models_dir), ["ggml-tiny.en.bin"])

    def test_a_model_file_that_will_not_go_is_reported(self) -> None:
        with refusing_to_delete("ggml-base.en.bin"):
            with self.assertRaises(remove.VoiceEngineNotRemoved) as raised:
                remove.remove_voice_model(self.root, self.settings, "base.en")
        self.assertEqual(str(raised.exception), remove.MODEL_NOT_REMOVED_LINE)

    def test_the_build_image_is_removed_by_its_exact_name_and_a_podman_that_says_no_is_fine(self) -> None:
        for answer in (SimpleNamespace(returncode=0, stdout="", stderr=""), SimpleNamespace(returncode=1, stdout="", stderr="no such image")):
            with patch.object(remove, "run_stoppable", return_value=answer) as run:
                remove.remove_build_image("/usr/bin/podman")
            self.assertEqual(run.call_args.args[0], ["/usr/bin/podman", "rmi", remove.WHISPER_CPP_IMAGE])

    def test_a_cancel_while_the_image_is_removed_is_heard(self) -> None:
        with patch.object(remove, "run_stoppable", side_effect=RuntimeError(CANCELLED_MESSAGE)):
            with self.assertRaisesRegex(RuntimeError, CANCELLED_MESSAGE):
                remove.remove_build_image("/usr/bin/podman", threading.Event())

    def test_everything_goes_in_order_the_engine_then_the_model_then_the_image(self) -> None:
        self.old_engine()
        steps: list[str] = []
        with patch.object(remove.shutil, "which", return_value="/usr/bin/podman"), patch.object(
            remove, "remove_voice_engine", side_effect=lambda *a, **k: steps.append("engine")
        ), patch.object(remove, "remove_voice_model", side_effect=lambda *a, **k: steps.append("model")), patch.object(
            remove, "remove_build_image", side_effect=lambda *a, **k: steps.append("image")
        ):
            remove.remove_before_reinstall(self.root, self.settings, "base.en", None, lambda name, _f: steps.append(name))
        self.assertEqual(steps, [remove.REMOVE_STAGE, "engine", "model", "image"])

    def test_with_no_podman_nothing_is_removed(self) -> None:
        before = self.old_engine()
        with patch.object(remove.shutil, "which", return_value=None):
            with self.assertRaises(remove.VoiceEngineNotRemoved) as raised:
                remove.remove_before_reinstall(self.root, self.settings, "base.en")
        self.assertEqual(str(raised.exception), remove.NO_PODMAN_LINE)
        self.assertEqual(base._contents(self.bin_dir), before)
        self.assertIn("ggml-base.en.bin", os.listdir(self.models_dir))

    def test_a_model_download_in_progress_means_nothing_is_removed(self) -> None:
        before = self.old_engine()
        with patch.object(remove.shutil, "which", return_value="/usr/bin/podman"), models.model_files_guard():
            holder_done = threading.Event()
            answer: list[str] = []

            def other_thread() -> None:
                try:
                    remove.remove_before_reinstall(self.root, self.settings, "base.en")
                except remove.VoiceEngineNotRemoved as exc:
                    answer.append(str(exc))
                holder_done.set()

            thread = threading.Thread(target=other_thread)
            thread.start()
            self.assertTrue(holder_done.wait(5))
            thread.join(5)
        self.assertEqual(answer, [remove.MODEL_BUSY_LINE])
        self.assertEqual(base._contents(self.bin_dir), before)
        self.assertIn("ggml-base.en.bin", os.listdir(self.models_dir))
        self.assertTrue(base.lock_is_free_for_another_thread())


class ATopFolderThatIsNotARealFolderWeOwn(base.SwapTestCase):
    """If voice_bin or voice_models itself is a link (or a file, or not ours), nothing is removed: the removal would work in
    the folder the link points to. The words say what happened and what to do."""

    def setUp(self) -> None:
        super().setUp()
        self.models_dir = models.voice_models_dir(self.root, self.settings)
        os.makedirs(self.models_dir)
        base._write(self.models_dir, {"ggml-base.en.bin": b"model"})

    def a_link(self, folder: str):
        """A stand-in for `folder` being a link (this PC may not make links; the real-link test below tries)."""
        real = os.path.islink
        return patch.object(remove.os.path, "islink", side_effect=lambda p: p == folder or real(p))

    def test_an_engine_folder_that_is_a_link_is_refused_and_nothing_is_removed(self) -> None:
        before = self.old_engine()
        with self.a_link(self.bin_dir), self.assertRaises(remove.VoiceEngineNotRemoved) as raised:
            remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.assertEqual(str(raised.exception), remove.ENGINE_FOLDER_NOT_PLAIN_LINE)
        self.assertEqual(base._contents(self.bin_dir), before)
        self.assertTrue(base.lock_is_free_for_another_thread())

    def test_an_engine_folder_someone_else_owns_or_that_is_a_file_is_refused(self) -> None:
        before = self.old_engine()
        with patch.object(remove, "_owned_by_us", return_value=False), self.assertRaises(remove.VoiceEngineNotRemoved):
            remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.assertEqual(base._contents(self.bin_dir), before)
        shutil_target = os.path.join(self.tmp, "a-file-where-a-folder-should-be")
        base._write(self.tmp, {"a-file-where-a-folder-should-be": b"x"})
        with self.assertRaises(remove.VoiceEngineNotRemoved):
            remove._require_plain_folder(shutil_target, remove.ENGINE_FOLDER_NOT_PLAIN_LINE)

    def test_a_model_folder_that_is_a_link_or_not_ours_is_refused(self) -> None:
        with self.a_link(self.models_dir), self.assertRaises(remove.VoiceEngineNotRemoved) as raised:
            remove.remove_voice_model(self.root, self.settings, "base.en")
        self.assertEqual(str(raised.exception), remove.MODEL_FOLDER_NOT_PLAIN_LINE)
        with patch.object(remove, "_owned_by_us", return_value=False), self.assertRaises(remove.VoiceEngineNotRemoved):
            remove.remove_voice_model(self.root, self.settings, "base.en")
        self.assertEqual(os.listdir(self.models_dir), ["ggml-base.en.bin"])

    def test_a_reinstall_with_such_a_model_folder_removes_nothing_at_all(self) -> None:
        before = self.old_engine()
        with patch.object(remove.shutil, "which", return_value="/usr/bin/podman"), self.a_link(self.models_dir):
            with self.assertRaises(remove.VoiceEngineNotRemoved):
                remove.remove_before_reinstall(self.root, self.settings, "base.en", None, None, lambda: None)
        self.assertEqual(base._contents(self.bin_dir), before)  # the engine was not removed before the model was refused

    def test_a_real_link_to_another_folder_is_refused_and_that_folder_is_left_alone(self) -> None:
        elsewhere = os.path.join(self.tmp, "elsewhere")
        os.makedirs(elsewhere)
        base._write(elsewhere, base.OLD)
        os.rmdir(self.bin_dir)
        try:
            os.symlink(elsewhere, self.bin_dir)
        except (OSError, NotImplementedError):
            os.makedirs(self.bin_dir)
            self.skipTest("this machine cannot make links")
        with self.assertRaises(remove.VoiceEngineNotRemoved):
            remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.assertEqual(sorted(os.listdir(elsewhere)), sorted(base.OLD))

    def test_a_folder_that_is_not_there_is_still_fine(self) -> None:
        os.rmdir(self.bin_dir)
        remove.remove_voice_engine(self.root, self.settings, None, lambda: None)


class ModelDownloadsTakeTheGuard(unittest.TestCase):
    def test_a_download_waits_for_the_guard_and_hears_a_cancel_meanwhile(self) -> None:
        cancel = threading.Event()
        with models.model_files_guard():
            result: list[BaseException] = []

            def download() -> None:
                try:
                    models.download_voice_model("root", "settings", "base.en", {}, cancel)
                except BaseException as exc:  # noqa: BLE001
                    result.append(exc)

            holder = threading.Thread(target=download)
            holder.start()
            time.sleep(0.5)
            self.assertTrue(holder.is_alive(), "the download must wait while a removal holds the guard")
            cancel.set()
            holder.join(5)
        self.assertEqual([str(r) for r in result], [models.CANCELLED_LINE])

    def test_the_guard_is_let_go_when_the_download_ends(self) -> None:
        with patch.object(models, "_download_voice_model", side_effect=RuntimeError("boom")):
            with self.assertRaises(RuntimeError):
                models.download_voice_model("root", "settings", "base.en", {}, threading.Event())
        with models.model_files_guard(wait=False) as free:
            self.assertTrue(free)


if __name__ == "__main__":
    unittest.main()
