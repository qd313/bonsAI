"""Title: A Cancel ends the speech model's second-choice download even when the connection has gone quiet

Purpose: When curl is missing or fails, the speech model is fetched by Python's own download. It looked at the
Cancel flag between reads, but a read on a stalled connection (the very case where curl has just failed) waits up
to 120 seconds, and so did the Cancel. These pin, with a real local server that sends a few bytes and then goes
quiet, that a Cancel ends the download within about a second as "Download cancelled.", leaves no `.part` file, and
is never taken for a finished file. They also pin that a Cancel pressed before the site has answered at all (a
server that takes the request and answers only after the Cancel, or a connect that never returns) ends it the same
way within about a second, and that the connection that answers late writes nothing.

Used for: voice_model_download_service._download_model_file (the fallback after curl),
abort_blocked_read.abort_when_cancelled.
Does not: Test curl (see test_voice_model_download_stop), reach the network or check the file's hash.
"""

from __future__ import annotations

import os
import tempfile
import threading
import time
import unittest
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from unittest.mock import MagicMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.core.abort_blocked_read import LiveResponse, abort_when_cancelled  # noqa: E402
from backend.voice import voice_model_download_service as svc  # noqa: E402


class _SendsAFewBytesThenGoesQuiet(BaseHTTPRequestHandler):
    release = threading.Event()

    def do_GET(self):  # noqa: N802 -- the name http.server looks for
        self.send_response(200)
        self.send_header("Content-Length", str(10_000_000))
        self.end_headers()
        self.wfile.write(b"x" * 2048)
        self.wfile.flush()
        self.release.wait(30)

    def log_message(self, *_args):
        pass


class _AnswersOnlyAfterRelease(_SendsAFewBytesThenGoesQuiet):
    """Takes the request, says nothing until released, then sends a whole small file (a site that was only slow)."""

    answered = threading.Event()

    def do_GET(self):  # noqa: N802
        self.release.wait(30)
        self.send_response(200)
        self.send_header("Content-Length", "4000")
        self.end_headers()
        self.wfile.write(b"w" * 4000)
        self.answered.set()


class _Server:
    def __init__(self, handler=_SendsAFewBytesThenGoesQuiet):
        self.handler = handler

    def __enter__(self):
        self.handler.release = threading.Event()
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), self.handler)
        self.httpd.daemon_threads = True
        threading.Thread(target=self.httpd.serve_forever, daemon=True).start()
        return f"http://127.0.0.1:{self.httpd.server_address[1]}/model.bin"

    def __exit__(self, *_exc):
        self.handler.release.set()
        self.httpd.shutdown()
        self.httpd.server_close()


class TheSecondChoiceDownloadHearsACancelOnAStalledConnection(unittest.TestCase):
    def test_a_cancel_after_a_third_of_a_second_ends_the_download_within_about_a_second(self):
        cancel = threading.Event()
        with _Server() as url, tempfile.TemporaryDirectory() as folder:
            part = os.path.join(folder, "ggml.bin.part")
            threading.Timer(0.3, cancel.set).start()
            started = time.monotonic()
            with patch.object(svc.shutil, "which", return_value=None):  # no curl: Python's own download
                with self.assertRaises(RuntimeError) as ctx:
                    svc._download_model_file(url, part, cancel, None, 20_000_000)
            elapsed = time.monotonic() - started
            self.assertEqual(str(ctx.exception), svc.CANCELLED_LINE)
            self.assertLess(elapsed, 10)  # the site stays silent for 30 s
            self.assertFalse(os.path.exists(part))

    def test_a_download_that_is_not_cancelled_still_finishes(self):
        class Whole(BaseHTTPRequestHandler):
            def do_GET(self):  # noqa: N802
                self.send_response(200)
                self.send_header("Content-Length", "5000")
                self.end_headers()
                self.wfile.write(b"y" * 5000)

            def log_message(self, *_args):
                pass

        httpd = ThreadingHTTPServer(("127.0.0.1", 0), Whole)
        threading.Thread(target=httpd.serve_forever, daemon=True).start()
        try:
            with tempfile.TemporaryDirectory() as folder, patch.object(svc.shutil, "which", return_value=None):
                part = os.path.join(folder, "ggml.bin.part")
                svc._download_model_file(f"http://127.0.0.1:{httpd.server_address[1]}/m", part, threading.Event(), None, 20_000_000)
                self.assertEqual(os.path.getsize(part), 5000)
        finally:
            httpd.shutdown()
            httpd.server_close()


class ACancelBeforeTheSiteHasAnsweredEndsTheSecondChoiceDownloadAtOnce(unittest.TestCase):
    """Python's own open waits for the site's first reply (up to 120 s) before a response exists to shut."""

    def _cancel_after(self, seconds, url, part, opener=None):
        cancel = threading.Event()
        threading.Timer(seconds, cancel.set).start()
        started = time.monotonic()
        with patch.object(svc.shutil, "which", return_value=None):  # no curl: Python's own download
            with patch.object(svc, "urlopen_with_ca_fallback", opener or svc.urlopen_with_ca_fallback):
                with self.assertRaises(RuntimeError) as ctx:
                    svc._download_model_file(url, part, cancel, None, 20_000_000)
        self.assertEqual(str(ctx.exception), svc.CANCELLED_LINE)
        self.assertLess(time.monotonic() - started, 10, "the Cancel waited for the site's first reply")
        self.assertFalse(os.path.exists(part))

    def test_a_site_that_answers_only_after_the_cancel_is_walked_away_from_and_writes_nothing(self):
        with _Server(_AnswersOnlyAfterRelease) as url, tempfile.TemporaryDirectory() as folder:
            _AnswersOnlyAfterRelease.answered = threading.Event()
            part = os.path.join(folder, "ggml.bin.part")
            self._cancel_after(0.3, url, part)
            _AnswersOnlyAfterRelease.release.set()  # the abandoned connection now gets its answer
            self.assertTrue(_AnswersOnlyAfterRelease.answered.wait(20), "the stand-in site never made its late answer")
            time.sleep(0.6)
            self.assertEqual(os.listdir(folder), [], "the connection that answered after the Cancel wrote a file")

    def test_a_connect_that_never_returns_is_walked_away_from_too(self):
        stuck = threading.Event()
        self.addCleanup(stuck.set)
        with tempfile.TemporaryDirectory() as folder:
            part = os.path.join(folder, "ggml.bin.part")

            def never_connects(*_a, **_k):
                stuck.wait(30)
                raise OSError("timed out")

            self._cancel_after(0.3, "https://x.invalid/model.bin", part, never_connects)
            stuck.set()
            time.sleep(0.3)
            self.assertEqual(os.listdir(folder), [])


class PastFourAbandonedConnectionsTheSecondChoiceDownloadIsRefusedInPlainWords(unittest.TestCase):
    """Each Cancel on a connect that never returns leaves one thread waiting; a fifth open is not started."""

    def test_the_fifth_open_is_refused_and_no_connection_is_started(self):
        from backend.core.call_unless_cancelled import CancelledWhileWaiting
        from backend.core.open_unless_cancelled import open_unless_cancelled

        stuck, opened = threading.Event(), []
        self.addCleanup(stuck.set)

        def never_connects(*_a, **_k):
            opened.append(1)
            stuck.wait(30)
            raise OSError("timed out")

        gone = threading.Event()
        gone.set()
        for _ in range(4):  # four Cancels, each leaving its connect waiting
            with self.assertRaises(CancelledWhileWaiting):
                open_unless_cancelled(never_connects, gone)
        with tempfile.TemporaryDirectory() as folder, patch.object(svc.shutil, "which", return_value=None):
            part = os.path.join(folder, "ggml.bin.part")
            with patch.object(svc, "urlopen_with_ca_fallback", never_connects):
                with self.assertRaises(RuntimeError) as ctx:
                    svc._download_model_file("https://x.invalid/model.bin", part, threading.Event(), None, 20_000_000)
            self.assertEqual(str(ctx.exception), "Still closing earlier connections. Try again in a minute.")
            self.assertEqual(os.listdir(folder), [])
        self.assertLessEqual(len(opened), 4, "a fifth connection was started while four were still being waited on")
        stuck.set()
        deadline = time.monotonic() + 5  # leave no waiting thread counted for the next test
        while time.monotonic() < deadline and any(t.name == "open-unless-cancelled" for t in threading.enumerate()):
            time.sleep(0.02)


class TheWatcherThatWakesABlockedRead(unittest.TestCase):
    def test_a_cancel_aborts_the_live_response_and_the_watcher_ends_with_the_block(self):
        cancel, connection = threading.Event(), LiveResponse()
        with patch.object(connection, "abort") as abort:
            with abort_when_cancelled(cancel, connection):
                cancel.set()
                deadline = time.monotonic() + 20
                while not abort.called and time.monotonic() < deadline:
                    time.sleep(0.01)
        abort.assert_called_once()

    def test_leaving_the_block_without_a_cancel_aborts_nothing_and_stops_the_watcher(self):
        cancel, connection = threading.Event(), MagicMock()
        before = threading.active_count()
        with abort_when_cancelled(cancel, connection):
            pass
        time.sleep(0.05)
        connection.abort.assert_not_called()
        deadline = time.monotonic() + 20  # the watching thread may need a moment to end on a busy PC
        while time.monotonic() < deadline and threading.active_count() > before:
            time.sleep(0.01)
        self.assertLessEqual(threading.active_count(), before)


if __name__ == "__main__":
    unittest.main()
