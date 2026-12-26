"""Title: A speech-model download pressed again right after a Cancel runs (row P111-VOICE-DL-AFTER-CANCEL)

Purpose: The library download had a fault (fixed in plan 111, row P111-LIBRARY-AFTER-CANCEL): a Cancel
leaves a failed write in the secure-connection library's per-thread error list, and the next download that
ran on the same pooled thread was told "Broken pipe" at once. The voice install's speech-model download
reads a secure site the same way (its own downloader, used when curl is missing or fails), and it ran on a
pooled thread too. This test presses Install voice engine through the real call the Settings button makes,
cancels it in the middle of the model, presses Install again at once, and the second must finish.
Used for: voice_rpc.install_voice_engine and the shared run_in_own_thread it now uses.
Solves: a second press of Install dying with a message no player understands.
Does not: make the real Cancel leave the leftover (on this PC it leaves none); the leftover is put in by hand
at the moment the Cancel-woken read ends, as test_rag_corpus_download_after_cancel does. Skipped where no
OpenSSL 3 library or no way to make a certificate is available.
"""

from __future__ import annotations

import asyncio
import hashlib
import os
import tempfile
import threading
import time
import unittest
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest import mock

from test_rag_corpus_download_after_cancel import _SlowThenFastServer, _error_list_planter, _make_certificate

from backend.core.own_thread_call import run_in_own_thread  # noqa: E402
from backend.voice import voice_model_download_service as models  # noqa: E402
from backend.voice import voice_rpc  # noqa: E402


class _Plugin:
    """Just what install_voice_engine reads from the plugin object."""

    def __init__(self) -> None:
        self._voice_install_lock = asyncio.Lock()
        self._voice_install_task = None
        self._voice_install_cancel = None
        self._voice_install_state = models.new_voice_install_state()

    async def load_settings(self) -> dict:
        return {"capabilities": {"microphone_access": True, "internet_downloads": True}}

    async def _maybe_app_log(self, *_a, **_k) -> None:
        pass


class VoiceModelDownloadAfterACancelTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_install_pressed_again_after_a_cancel_finishes(self) -> None:
        await self._cancel_then_press_again(leave_the_leftover=True)

    async def test_the_same_two_installs_finish_when_the_cancel_leaves_nothing(self) -> None:
        await self._cancel_then_press_again(leave_the_leftover=False)  # the control

    async def _wait_for(self, check, what: str, seconds: float = 20.0) -> None:
        end = time.monotonic() + seconds
        while time.monotonic() < end:
            if check():
                return
            await asyncio.sleep(0.05)
        self.fail(what)

    async def _cancel_then_press_again(self, *, leave_the_leftover: bool) -> None:
        plant = _error_list_planter()
        with tempfile.TemporaryDirectory() as tmp:
            certificate, key = _make_certificate(tmp)
            body = os.urandom(300_000)
            server = _SlowThenFastServer(certificate, key, body)
            self.addCleanup(server.close)
            spec = {
                "filename": "ggml-tiny.en.bin",
                "url": f"https://127.0.0.1:{server.port}/ggml-tiny.en.bin",
                "sha256": hashlib.sha256(body).hexdigest(),
                "bytes": 0,  # no size cap: the slow stand-in announces a huge body
            }
            import ssl
            import urllib.request

            client = ssl.create_default_context(cafile=certificate)

            def open_secure(request, *, timeout, give_up=None):
                return urllib.request.urlopen(request, timeout=timeout, context=client)

            # One pooled thread, as one busy plugin gives the same worker back for the next job.
            asyncio.get_running_loop().set_default_executor(ThreadPoolExecutor(max_workers=1))
            cancelled_one = threading.Event()
            real_read = models.read_some

            def read_then_leave_the_leftover(resp, size):
                try:
                    return real_read(resp, size)
                finally:
                    if leave_the_leftover and cancelled_one.is_set():
                        plant()  # what the read woken by the Cancel leaves behind on this thread

            plugin = _Plugin()
            part = Path(tmp, "voice_models", "ggml-tiny.en.bin.part")
            with mock.patch.dict(models.VOICE_STT_MODEL_SPECS, {"tiny.en": spec}), mock.patch.object(
                models.shutil, "which", return_value=None  # no curl: the downloader under test is the one that runs
            ), mock.patch.object(models, "urlopen_with_ca_fallback", open_secure), mock.patch.object(
                models, "read_some", read_then_leave_the_leftover
            ), mock.patch.object(voice_rpc, "install_whisper_cli", lambda *_a, **_k: None), mock.patch.object(
                voice_rpc.decky, "DECKY_PLUGIN_SETTINGS_DIR", tmp, create=True
            ):
                first = await voice_rpc.install_voice_engine(plugin, tmp, "tiny.en")
                self.assertTrue(first["accepted"], first)
                await self._wait_for(lambda: part.exists() and part.stat().st_size > 0, "the first download never got going")
                cancelled_one.set()
                await voice_rpc.cancel_voice_install(plugin)
                await asyncio.wait_for(plugin._voice_install_task, 10)
                self.assertEqual(plugin._voice_install_state["phase"], "cancelled")
                cancelled_one.clear()  # only the first download's Cancel leaves a leftover

                server.mode = "fast"  # the player presses Install again at once
                second = await voice_rpc.install_voice_engine(plugin, tmp, "tiny.en")
                self.assertTrue(second["accepted"], second)
                await asyncio.wait_for(plugin._voice_install_task, 20)
                state = plugin._voice_install_state
                self.assertEqual((state["phase"], state["error"]), ("done", ""), "the second try died after the Cancel")
                self.assertTrue(Path(tmp, "voice_models", "ggml-tiny.en.bin").is_file())


class StarterSetSpeechDownloadTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_starter_sets_speech_download_runs_on_a_thread_of_its_own(self) -> None:
        from backend.ollama.starter_set_extras import run_starter_downloads

        seen: list[tuple[int, str]] = []

        def speech_download(_log, _progress, _cancel) -> dict:
            seen.append((threading.get_ident(), threading.current_thread().name))
            return {}

        pooled = await asyncio.to_thread(threading.get_ident)
        await run_starter_downloads(
            state={}, tags=[], list_installed=list, pull_one=lambda _t: (True, ""), log=lambda _l: None,
            cancelled=lambda: False, speech_download=speech_download, cancel_event=threading.Event(),
        )
        self.assertEqual(len(seen), 1)
        self.assertNotEqual(seen[0][0], pooled)
        self.assertEqual(seen[0][1], "speech-model-download")


class RunInOwnThreadTests(unittest.IsolatedAsyncioTestCase):
    async def test_each_call_gets_a_thread_of_its_own_that_is_not_the_pools(self) -> None:
        names = [await run_in_own_thread(lambda: threading.current_thread().name, "my-job") for _ in range(2)]
        # Compare the threads themselves, not their numbers: Linux gives a finished thread's number to the next one.
        threads = [await run_in_own_thread(threading.current_thread, "my-job") for _ in range(2)]
        self.assertEqual(names, ["my-job", "my-job"])
        self.assertIsNot(threads[0], threads[1])
        pooled = await asyncio.to_thread(threading.current_thread)
        self.assertNotIn(pooled, threads)

    async def test_the_answer_and_a_raised_error_both_reach_the_waiter(self) -> None:
        self.assertEqual(await run_in_own_thread(lambda: 41 + 1, "my-job"), 42)

        def boom():
            raise ValueError("no luck")

        with self.assertRaises(ValueError):
            await run_in_own_thread(boom, "my-job")


if __name__ == "__main__":
    unittest.main()
