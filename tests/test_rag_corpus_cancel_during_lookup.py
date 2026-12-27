"""A Cancel while the newest library is being looked up ends the run at once.

The lookup of the newest library asks two sites in turn, up to 60 seconds each, and the run used to wait
for the answer before it looked at the Cancel flag. On a slow connection the card said "Stopping the
download" for up to two minutes. The lookup writes nothing to disk, so the run now stops waiting for it.
"""

import asyncio
import ssl
import threading
import time
import unittest
import urllib.error
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.knowledge import rag_corpus_download_service as svc  # noqa: E402


class _Logger:
    def __init__(self):
        self.exceptions = 0

    def info(self, *_a, **_k):
        pass

    def exception(self, *_a, **_k):
        self.exceptions += 1


class CancelDuringTheLookupTests(unittest.IsolatedAsyncioTestCase):
    async def test_cancel_ends_the_run_while_the_lookup_is_still_blocked(self) -> None:
        release = threading.Event()
        self.addCleanup(release.set)
        started = []

        def slow_lookup(**_kw):
            started.append(1)
            release.wait(30)
            raise RuntimeError("late failure from an abandoned lookup")

        def must_not_run(*_a, **_k):
            raise AssertionError("a download was started after Cancel")

        state = svc.new_rag_corpus_download_state()
        cancel = asyncio.Event()
        logger = _Logger()
        with patch.object(svc, "fetch_remote_manifest", slow_lookup), patch.object(
            svc, "install_corpus_from_manifest", must_not_run
        ):
            task = asyncio.create_task(
                svc.run_rag_corpus_download(install_dir="x", state=state, logger=logger, cancel_event=cancel)
            )
            for _ in range(2000):  # until the lookup is under way, however long the PC takes to start it
                if started:
                    break
                await asyncio.sleep(0.01)
            self.assertFalse(state["done"])
            t0 = time.monotonic()
            cancel.set()
            await asyncio.wait_for(task, timeout=20)
            took = time.monotonic() - t0
            self.assertEqual(started, [1])
            # The lookup is held for 30 s: a Cancel that waited for it could not be over within 10.
            self.assertLess(took, 10, "the card kept saying 'Stopping the download' while the lookup was waited on")
            self.assertEqual(state["phase"], "cancelled")
            self.assertTrue(state["done"])
            self.assertEqual(logger.exceptions, 0)
            # Let the abandoned lookup fail now; nothing may come back from it.
            release.set()
            await asyncio.sleep(0.2)
            self.assertEqual(state["phase"], "cancelled")
            self.assertEqual(logger.exceptions, 0)


class _CertFailingSites:
    """Every secure open fails on its certificate; `calls` holds the context each open was made with."""

    def __init__(self, hold: threading.Event | None = None) -> None:
        self.calls: list = []
        self.hold = hold

    def urlopen(self, _request, timeout=None, context=None):
        self.calls.append(context)
        if self.hold is not None and len(self.calls) == 1:
            self.hold.wait(30)  # the first site has not answered when the Cancel is pressed
        raise urllib.error.URLError(ssl.SSLCertVerificationError("CERTIFICATE_VERIFY_FAILED"))

    def patches(self):
        return (
            patch("backend.core.tls_ca_fallback.urllib.request.urlopen", side_effect=self.urlopen),
            patch("backend.core.tls_ca_fallback.os.path.isfile", return_value=True),
            patch("backend.core.tls_ca_fallback.ssl.create_default_context", return_value=object()),
        )


class ACancelledLookupMakesNoFurtherConnectionTests(unittest.IsolatedAsyncioTestCase):
    """The lookup is abandoned on Cancel, but its thread runs on: it must not retry or ask the second site."""

    async def test_a_lookup_cancelled_while_waiting_makes_no_certificate_retry_and_asks_no_second_site(self) -> None:
        release = threading.Event()
        self.addCleanup(release.set)
        sites = _CertFailingSites(hold=release)
        state = svc.new_rag_corpus_download_state()
        cancel = asyncio.Event()
        p1, p2, p3 = sites.patches()
        with p1, p2, p3:
            task = asyncio.create_task(
                svc.run_rag_corpus_download(
                    install_dir="x",
                    state=state,
                    logger=_Logger(),
                    cancel_event=cancel,
                    manifest_url_hf="https://first.invalid/m.json",
                    manifest_url_github="https://second.invalid/m.json",
                )
            )
            for _ in range(400):
                await asyncio.sleep(0.05)
                if sites.calls:
                    break
            self.assertEqual(len(sites.calls), 1, "the lookup never reached the first site")
            cancel.set()
            await asyncio.wait_for(task, timeout=20)
            self.assertEqual(state["phase"], "cancelled")
            release.set()  # the abandoned lookup's connect now fails on its certificate
            await asyncio.sleep(0.5)
        self.assertEqual(len(sites.calls), 1, "the abandoned lookup made another connection after the Cancel")

    def test_without_a_cancel_the_lookup_still_retries_and_still_asks_the_second_site(self) -> None:
        sites = _CertFailingSites()
        p1, p2, p3 = sites.patches()
        with p1, p2, p3, self.assertRaises(RuntimeError):
            svc.fetch_remote_manifest(hf_url="https://first.invalid/m.json", github_url="https://second.invalid/m.json")
        self.assertEqual(len(sites.calls), 4)  # each site: the normal open, then the retry with the system's list

    def test_the_give_up_check_stops_the_retry_and_the_second_site(self) -> None:
        sites = _CertFailingSites()
        p1, p2, p3 = sites.patches()
        with p1, p2, p3, self.assertRaises(RuntimeError):
            svc.fetch_remote_manifest(
                hf_url="https://first.invalid/m.json", github_url="https://second.invalid/m.json", give_up=lambda: True
            )
        self.assertEqual(len(sites.calls), 1)


if __name__ == "__main__":
    unittest.main()
