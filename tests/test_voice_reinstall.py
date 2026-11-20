"""Title: Reinstall voice engine, pressed on an engine that is already there, really removes it and installs it again

Purpose: Plan 107, lane R1, step 2. Pins, at the level the Deck check looks at (what is on disk and what the install
did), that: Reinstall on a ready engine removes the engine, the record, the "CPU safe" marker and the speech model
BEFORE the build and the download start, and then really starts both; the Install button's call (no reinstall)
changes nothing, on a Deck with both, with neither, or with only one of the two; Reinstall with only the engine or
only the model there removes what is there and fetches both; a Reinstall refused by a permission removes nothing; a
removal that cannot delete a file ends the install as failed, in plain words, with the record kept (the folder reads
"changed") and no build started; a Cancel during the removal, during the build and during the model download each
leaves a folder from which pressing Install again ends with a working engine; the engine-files lock is never left
held; a Cancel plus an old engine that could not be put back puts those words on the card; a recording is ended first; the removal runs on a worker thread, not on the screen's loop.

Used for: voice_rpc.install_voice_engine (reinstall=True), voice_engine_remove and the engine's own install steps.
Does not: run podman, build or download anything: the compile, the engine's own tests and the download are stand-ins.
"""

from __future__ import annotations

import asyncio
import os
import threading
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_voice_engine_swap as base  # noqa: E402
from test_voice_engine_remove import refusing_to_delete  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.voice import voice_engine_remove as remove  # noqa: E402
from backend.voice import voice_model_download_service as models  # noqa: E402
from backend.voice import voice_rpc  # noqa: E402
from backend.voice.voice_engine_record import RECORD_NAME, RECORDED_MARKER_NAME, check_voice_engine  # noqa: E402
from backend.voice.voice_engine_swap import ENGINE_NOT_PUT_BACK_LINE, OldEngineNotPutBack  # noqa: E402
from backend.voice.voice_stoppable_run import CANCELLED_MESSAGE  # noqa: E402

ALLOWED = {"capabilities": {"microphone_access": True, "internet_downloads": True}, "voice_stt_model": "base.en"}
MODEL_FILE = "ggml-base.en.bin"


class PluginDied(BaseException):
    """The plugin process went away in the middle of the removal."""


class ReinstallRpc(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        self._write_settings(ALLOWED)
        self.plugin._maybe_app_log = mock.AsyncMock()
        self.plugin._stop_voice_transcription_internal = mock.AsyncMock()
        self.bin_dir = os.path.join(self.settings_dir, "voice_bin")
        self.models_dir = os.path.join(self.settings_dir, "voice_models")
        os.makedirs(self.bin_dir)
        os.makedirs(self.models_dir)
        self.events: list[tuple] = []
        self.loop_thread = threading.get_ident()
        self.removal_threads: list[int] = []
        self.addCleanup(mock.patch.stopall)
        mock.patch.object(remove.shutil, "which", return_value="/usr/bin/podman").start()
        mock.patch.object(remove, "remove_build_image", side_effect=lambda *_a, **_k: self.events.append(("image",))).start()
        mock.patch.object(voice_rpc, "install_whisper_cli", self._build).start()
        mock.patch.object(voice_rpc, "download_voice_model", self._download).start()
        real_aside = remove.remove_engine_left_aside

        def aside_in_lock(*args, **kwargs):
            self.removal_threads.append(threading.get_ident())  # called inside the lock: its thread is the lock's
            self.events.append(("lock held", not base.lock_is_free_for_another_thread()))
            return real_aside(*args, **kwargs)

        mock.patch.object(remove, "remove_engine_left_aside", side_effect=aside_in_lock).start()

    # What the build and the download stand-ins look at the moment they are started.
    def _build(self, _root, _dir, _state, cancel_event, _on_stage) -> None:
        self.events.append(("build", self.engine_names(), self.model_there()))

    def _download(self, _root, _dir, _model, _state, _cancel, _on_stage) -> None:
        self.events.append(("download", self.engine_names(), self.model_there()))

    def engine_names(self) -> list[str]:
        return sorted(os.listdir(self.bin_dir))

    def model_there(self) -> bool:
        return os.path.isfile(os.path.join(self.models_dir, MODEL_FILE))

    def put_engine_and_model(self, engine: bool = True, model: bool = True, empty_first: bool = False) -> None:
        for folder in (self.bin_dir, self.models_dir) if empty_first else ():
            for name in os.listdir(folder):
                os.remove(os.path.join(folder, name))
        if engine:
            base._write(self.bin_dir, base.OLD)
            base._write(self.bin_dir, {"whisper-server.pid": b"1\n", ".bonsai_cpu_safe": b"1\n"})
            self.assertTrue(base.record.write_voice_engine_record(self.bin_dir, "old-image", ["g++: old"]))
        if model:
            base._write(self.models_dir, {MODEL_FILE: b"model"})

    async def press(self, reinstall: bool) -> dict:
        out = await self.plugin.install_voice_engine("base.en", reinstall)
        if out.get("accepted"):
            await asyncio.wait_for(self.plugin._voice_install_task, timeout=10)
        return out

    def names_of(self, kind: str) -> list[str]:
        return [e[0] for e in self.events if e[0] == kind]

    # ---- Reinstall on a ready engine: removed first, then really built and downloaded again ----

    async def test_reinstall_on_a_ready_engine_removes_it_and_then_builds_and_downloads_again(self) -> None:
        self.put_engine_and_model()
        out = await self.press(True)
        self.assertTrue(out["accepted"])
        builds = [e for e in self.events if e[0] == "build"]
        downloads = [e for e in self.events if e[0] == "download"]
        self.assertEqual(len(builds), 1, "the build must really start")
        self.assertEqual(len(downloads), 1, "the speech model download must really start")
        # Both started on an empty folder: the engine, its record, its markers and the model were removed first.
        self.assertEqual(builds[0][1:], ([], False))
        self.assertEqual(downloads[0][1:], ([], False))
        self.assertLess(self.events.index(builds[0]), self.events.index(downloads[0]))
        self.assertIn(("image",), self.events)
        self.assertEqual(check_voice_engine(self.bin_dir), "none")
        self.assertTrue(base.lock_is_free_for_another_thread())

    async def test_the_removal_runs_in_a_worker_thread_holding_the_lock_and_a_recording_is_ended_first(self) -> None:
        self.put_engine_and_model()
        await self.press(True)
        self.assertEqual(len(self.removal_threads), 1)
        self.assertNotEqual(self.removal_threads[0], self.loop_thread)
        self.assertIn(("lock held", True), self.events)
        self.plugin._stop_voice_transcription_internal.assert_awaited_once()

    async def test_reinstall_with_only_the_engine_or_only_the_model_removes_it_and_fetches_both(self) -> None:
        for engine, model in ((True, False), (False, True)):
            with self.subTest(engine=engine, model=model):
                self.events.clear()
                self.put_engine_and_model(engine, model, empty_first=True)
                await self.press(True)
                self.assertEqual(self.names_of("build"), ["build"])
                self.assertEqual(self.names_of("download"), ["download"])
                self.assertEqual(self.engine_names(), [])
                self.assertFalse(self.model_there())

    # ---- The Install button is unchanged ----

    async def test_install_without_reinstall_removes_nothing_with_both_one_or_neither_there(self) -> None:
        for engine, model in ((True, True), (True, False), (False, True), (False, False)):
            with self.subTest(engine=engine, model=model):
                self.events.clear()
                self.put_engine_and_model(engine, model, empty_first=True)
                before = (self.engine_names(), self.model_there())
                await self.press(False)
                self.assertEqual((self.engine_names(), self.model_there()), before)
                self.assertEqual(self.names_of("build"), ["build"])
                self.assertEqual(self.names_of("download"), ["download"])
                self.assertNotIn(("image",), self.events)
                self.assertNotIn("lock held", [e[0] for e in self.events])
        self.plugin._stop_voice_transcription_internal.assert_not_awaited()

    async def test_only_the_real_true_asks_for_a_reinstall_the_string_false_removes_nothing(self) -> None:
        for flag in ("false", "true", "False", 1, "1", [1], {"x": 1}):
            with self.subTest(flag=flag):
                self.events.clear()
                self.put_engine_and_model(empty_first=True)
                before = (self.engine_names(), self.model_there())
                await self.press(flag)
                self.assertEqual((self.engine_names(), self.model_there()), before)
                self.assertNotIn(("image",), self.events)
                self.assertNotIn("lock held", [e[0] for e in self.events])
        self.plugin._stop_voice_transcription_internal.assert_not_awaited()

    # ---- Gates and failures ----

    async def test_a_reinstall_refused_by_a_permission_removes_nothing(self) -> None:
        self.put_engine_and_model()
        before = (self.engine_names(), self.model_there())
        for caps in ({"microphone_access": False, "internet_downloads": True}, {"microphone_access": True, "internet_downloads": False}):
            self._write_settings({"capabilities": caps, "voice_stt_model": "base.en"})
            out = await self.plugin.install_voice_engine("base.en", True)
            self.assertFalse(out["accepted"])
            self.assertEqual((self.engine_names(), self.model_there()), before)
        self.assertEqual(self.events, [])

    async def test_a_file_that_cannot_be_removed_fails_the_install_in_plain_words_and_starts_no_build(self) -> None:
        self.put_engine_and_model()
        with refusing_to_delete("whisper-server"):
            await self.press(True)
        state = self.plugin._voice_install_state
        self.assertEqual((state["phase"], state["error"]), ("failed", remove.ENGINE_NOT_REMOVED_LINE))
        self.assertEqual(self.names_of("build") + self.names_of("download"), [])
        names = self.engine_names()
        self.assertTrue({RECORD_NAME, RECORDED_MARKER_NAME, "whisper-server"} <= set(names))
        self.assertEqual(check_voice_engine(self.bin_dir), "changed")  # not "trusted once"
        self.assertTrue(self.model_there(), "the speech model is only removed once the engine is gone")
        self.assertTrue(base.lock_is_free_for_another_thread())

    async def test_without_podman_nothing_is_removed_and_the_person_is_told(self) -> None:
        self.put_engine_and_model()
        before = (self.engine_names(), self.model_there())
        with mock.patch.object(remove.shutil, "which", return_value=None):
            await self.press(True)
        state = self.plugin._voice_install_state
        self.assertEqual((state["phase"], state["error"]), ("failed", remove.NO_PODMAN_LINE))
        self.assertEqual((self.engine_names(), self.model_there()), before)
        self.assertEqual(self.events, [])

    # ---- A Cancel at any moment leaves a state Install recovers from ----

    async def test_a_cancel_plus_an_old_engine_that_could_not_be_put_back_puts_those_words_on_the_card(self) -> None:
        def cancelled_then_no_engine(*_a) -> None:
            self.plugin._voice_install_cancel.set()
            raise OldEngineNotPutBack(ENGINE_NOT_PUT_BACK_LINE)

        with mock.patch.object(voice_rpc, "install_whisper_cli", cancelled_then_no_engine):
            await self.press(False)
        state = self.plugin._voice_install_state
        self.assertEqual((state["phase"], state["error"]), ("cancelled", ENGINE_NOT_PUT_BACK_LINE))
        self.assertIn("Install voice engine", state["error"])  # what to do next, in the words the card shows

    async def test_a_plain_cancel_still_says_only_install_cancelled(self) -> None:
        def cancelled(*_a) -> None:
            self.plugin._voice_install_cancel.set()
            raise RuntimeError(CANCELLED_MESSAGE)

        with mock.patch.object(voice_rpc, "install_whisper_cli", cancelled):
            await self.press(False)
        self.assertEqual(self.plugin._voice_install_state["error"], "Install cancelled.")

    async def test_a_cancel_during_the_removal_ends_cancelled_with_nothing_started_and_the_lock_free(self) -> None:
        self.put_engine_and_model()
        real_aside = remove.remove_engine_left_aside

        def cancelled_in_lock(*args, **kwargs):
            self.plugin._voice_install_cancel.set()  # the person pressed Cancel while the removal held the lock
            return real_aside(*args, **kwargs)

        with mock.patch.object(remove, "remove_engine_left_aside", side_effect=cancelled_in_lock):
            await self.press(True)
        state = self.plugin._voice_install_state
        self.assertEqual((state["phase"], state["error"]), ("cancelled", "Install cancelled."))
        self.assertEqual(self.names_of("build") + self.names_of("download"), [])
        self.assertEqual(check_voice_engine(self.bin_dir), "ok")  # nothing had been removed yet: still a working engine
        self.assertTrue(self.model_there())
        self.assertTrue(base.lock_is_free_for_another_thread())


class InstallAfterACancel(base.SwapTestCase):
    """The real install steps (with the compile, the pull and the engine's own tests stood in for) after a Reinstall
    was stopped at each of its three moments: pressing Install voice engine again ends with a working engine."""

    run_with_stand_ins = base.AFreshInstallBuildsTheEngineBeforeTheModelArrives.run_with_stand_ins
    install = base.AFreshInstallBuildsTheEngineBeforeTheModelArrives.install
    ready = base.AFreshInstallBuildsTheEngineBeforeTheModelArrives.ready

    def setUp(self) -> None:
        super().setUp()
        self.stages: list[str] = []
        self.compiles, self.decodes = 0, 0
        self.model = os.path.join(self.tmp, "base.en.bin")

    def assert_install_gives_a_working_engine(self) -> None:
        self.install()
        base._write(self.tmp, {"base.en.bin": b"model"})  # the model download that follows in the real flow
        ready = self.ready()
        self.assertTrue(ready["binary_ready"] and ready["ready"])
        self.assertEqual(check_voice_engine(self.bin_dir), "ok")
        self.no_spare_folder_left()
        self.assertTrue(base.lock_is_free_for_another_thread())

    def test_install_alone_on_a_ready_engine_builds_nothing_but_after_the_removal_it_builds_again(self) -> None:
        self.install()
        base._write(self.tmp, {"base.en.bin": b"model"})
        self.assertTrue(self.ready()["ready"])  # a working engine with its model, as on the Deck
        self.install()
        self.assertEqual(self.compiles, 1, "Install alone finds everything there and builds nothing: the old no-op")
        remove.remove_voice_engine(self.root, self.settings, None, lambda: None)  # what Reinstall does first
        self.assertEqual(check_voice_engine(self.bin_dir), "none")
        self.install()
        self.assertEqual(self.compiles, 2, "after the removal the same install really builds again")
        self.assertTrue(self.ready()["ready"])

    def test_a_removal_cut_off_part_way_leaves_a_folder_a_full_build_replaces(self) -> None:
        self.old_engine()
        base._write(self.bin_dir, {"whisper-server.pid": b"1\n", ".bonsai_cpu_safe": b"1\n"})
        real, removed = remove._remove_one, []

        def dies_after_two(path: str) -> bool:
            if len(removed) == 2:
                raise PluginDied()
            removed.append(path)
            return real(path)

        with mock.patch.object(remove, "_remove_one", side_effect=dies_after_two), mock.patch.object(remove, "_reap_stale_server_pid"):
            with self.assertRaises(PluginDied):
                remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.assertTrue(base.lock_is_free_for_another_thread())
        self.assertEqual(check_voice_engine(self.bin_dir), "changed")  # a half-removed engine is never run or trusted
        self.assert_install_gives_a_working_engine()
        self.assertEqual(self.compiles, 1)
        self.assertEqual(sorted(os.listdir(self.bin_dir)).count("libstray.so.9"), 0)

    def test_a_cancel_during_the_build_after_the_removal_leaves_an_empty_folder_install_builds_into(self) -> None:
        self.old_engine()
        remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.assertEqual(os.listdir(self.bin_dir), [])
        cut_off = base.FakeContainer({"whisper-cli": b"cut"}, RuntimeError(CANCELLED_MESSAGE))
        with self.assertRaises(RuntimeError):
            self.run_build("_build_whisper_cli_in_container", cut_off)
        self.assertEqual(os.listdir(self.bin_dir), [])  # the cut-off files never reached the engine folder
        self.assertTrue(base.lock_is_free_for_another_thread())
        self.assert_install_gives_a_working_engine()

    def test_a_cancel_during_the_model_download_leaves_a_built_engine_install_does_not_build_again(self) -> None:
        self.old_engine()
        remove.remove_voice_engine(self.root, self.settings, None, lambda: None)
        self.install()  # the engine is built; the model download that follows is then cancelled
        self.assertEqual(self.compiles, 1)
        cancel = threading.Event()

        def cut_off(_url, tmp_path, cancel_event, *_rest, **_more) -> None:
            base._write(os.path.dirname(tmp_path), {os.path.basename(tmp_path): b"half"})
            cancel_event.set()
            raise RuntimeError(models.CANCELLED_LINE)

        with mock.patch.object(models, "_download_model_file", side_effect=cut_off):
            with self.assertRaises(RuntimeError):
                models.download_voice_model(self.root, self.settings, "base.en", {}, cancel)
        self.assertEqual(os.listdir(models.voice_models_dir(self.root, self.settings)), [])  # no half file is kept
        self.assertTrue(base.lock_is_free_for_another_thread())
        self.assert_install_gives_a_working_engine()
        self.assertEqual(self.compiles, 1, "a cancelled model download must not make Install build the engine again")


if __name__ == "__main__":
    unittest.main()
