"""A Cancel in the middle of a download that has stalled ends it at once.

The download reads 256 KB at a time and only looks at the Cancel flag between reads, so a connection that
sent a few bytes and then went quiet kept the card on "Stopping the download" until the 120-second limit.
This runs the real download against a small local server that sends its headers and a few bytes and then
stalls, presses Cancel, and checks the card ends within about a second and leaves nothing on disk.

The same goes for a Cancel pressed before the site has answered at all (a connect that never returns, a secure
handshake that never finishes, a server that takes the request and answers only after the Cancel): the card ends
within a second, and the connection that answers late writes nothing.
"""

import asyncio
import os
import socket
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.knowledge import rag_corpus_download_service as svc  # noqa: E402


class _Logger:
    def info(self, *_a, **_k):
        pass

    def exception(self, *_a, **_k):
        pass


class _StallingServer:
    """Sends the headers and a few bytes of a large file, then says nothing until stopped."""

    def __init__(self) -> None:
        self.sock = socket.socket()
        self.sock.bind(("127.0.0.1", 0))
        self.sock.listen(4)
        self.port = self.sock.getsockname()[1]
        self.stop = threading.Event()
        self.conns: list = []
        threading.Thread(target=self._serve, daemon=True).start()

    def _serve(self) -> None:
        while not self.stop.is_set():
            try:
                conn, _ = self.sock.accept()
            except OSError:
                return
            self.conns.append(conn)
            self._handle(conn)

    def _handle(self, conn) -> None:
        try:
            conn.recv(4096)
            conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 5000000\r\n\r\n" + b"z" * 100)
        except OSError:
            pass

    def close(self) -> None:
        self.stop.set()
        for c in self.conns:
            try:
                c.close()
            except OSError:
                pass
        self.sock.close()


def _manifest_for(base: str) -> dict:
    return {
        "version": "t",
        "chunks": [{"filename": "corpus.db.zlib", "sha256": "ab" * 32, "bytes": 3000}],
        "db_sha256": "cd" * 32,
        "uncompressed_bytes": 1,
        "urls": {"huggingface": f"{base}/manifest.json", "github_release": f"{base}/manifest.json"},
    }


class _RunAndCancel:
    """Starts the download against a stand-in site, presses Cancel once `wait_until(state)` is true."""

    async def _run_and_cancel(self, server_url: str, wait_until, release) -> tuple[dict, float, list]:
        state = svc.new_rag_corpus_download_state()
        cancel = asyncio.Event()
        self.addCleanup(release)  # also when an assertion fails: never leave the stand-in server waiting
        with tempfile.TemporaryDirectory() as d, patch.object(
            svc, "fetch_remote_manifest", lambda **_k: _manifest_for(server_url)
        ), patch.object(svc, "_free_bytes", return_value=0):
            task = asyncio.create_task(
                svc.run_rag_corpus_download(install_dir=d, state=state, logger=_Logger(), cancel_event=cancel)
            )
            self.addCleanup(task.cancel)
            for _ in range(60):  # the connection is open and waiting for the site's first reply
                await asyncio.sleep(0.05)
                if wait_until(state):
                    break
            self.assertTrue(wait_until(state), "the download never reached the site")
            await asyncio.sleep(0.3)
            self.assertFalse(state["done"])
            t0 = time.monotonic()
            cancel.set()
            await asyncio.wait_for(asyncio.shield(task), timeout=4)
            took = time.monotonic() - t0
            self.assertEqual(state["phase"], "cancelled")
            self.assertEqual(state["error"], "Cancelled.")
            self.assertTrue(state["done"])
            release()  # now the abandoned connection finally gets its answer
            await asyncio.sleep(0.8)
            left = [f for _r, _ds, files in os.walk(d) for f in files]
        return state, took, left


class CancelDuringAStalledDownloadTests(_RunAndCancel, unittest.IsolatedAsyncioTestCase):
    async def test_cancel_wakes_a_read_that_has_no_data_coming(self) -> None:
        server = _StallingServer()
        self.addCleanup(server.close)
        _state, took, left = await self._run_and_cancel(  # the first bytes have arrived; the read is now blocked
            f"http://127.0.0.1:{server.port}/lib", lambda st: st["bytes_downloaded"] >= 100, lambda: None
        )
        self.assertLess(took, 1.5, "the card kept saying 'Stopping the download' on a stalled connection")
        # Nothing may be written after the run reports cancelled either: a new download could already be
        # using the same folder.
        self.assertEqual(left, [])


class _SilentThenLateServer(_StallingServer):
    """Takes the request and says nothing until `release` is set; then it answers with a whole small file, as a
    site that was only slow would. A secure address gets the client's hello and never an answer."""

    def __init__(self, secure: bool = False) -> None:
        self.release = threading.Event()
        self.accepted = threading.Event()
        self.answered = threading.Event()
        self.secure = secure
        super().__init__()

    def _handle(self, conn) -> None:
        self.accepted.set()
        threading.Thread(target=self._answer_late, args=(conn,), daemon=True).start()

    def _answer_late(self, conn) -> None:
        try:
            conn.recv(4096)
            self.release.wait(30)
            if not self.secure:
                conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 3000\r\n\r\n" + b"q" * 3000)
                self.answered.set()
        except OSError:
            pass

    def close(self) -> None:
        self.release.set()
        super().close()


class CancelWhileTheSiteHasNotAnsweredYetTests(_RunAndCancel, unittest.IsolatedAsyncioTestCase):
    """The open call waits for the site's first reply (up to 120 s); a Cancel in that time must not wait too."""

    async def _cancel_before_the_answer(self, scheme: str, secure: bool) -> None:
        server = _SilentThenLateServer(secure=secure)
        self.addCleanup(server.close)
        state, took, left = await self._run_and_cancel(
            f"{scheme}://127.0.0.1:{server.port}/lib", lambda _s: server.accepted.is_set(), server.release.set
        )
        self.assertLess(took, 1.0, f"Cancel waited for the {scheme} site's first reply")
        self.assertEqual(left, [], "the connection that answered after the Cancel wrote a file")
        self.assertEqual((state["bytes_downloaded"], state["phase"]), (0, "cancelled"))
        if not secure:
            self.assertTrue(server.answered.is_set(), "the stand-in server never made its late answer")

    async def test_cancel_while_the_site_has_not_answered_ends_the_card_at_once(self) -> None:
        await self._cancel_before_the_answer("http", secure=False)

    async def test_cancel_during_a_secure_handshake_that_never_finishes_ends_the_card_at_once(self) -> None:
        await self._cancel_before_the_answer("https", secure=True)  # the hello is taken, no reply ever comes

    async def test_cancel_while_the_connect_itself_has_not_returned_ends_the_card_at_once(self) -> None:
        stuck, entered = threading.Event(), threading.Event()
        late_opens: list = []

        def never_connects(*_a, **_k):
            entered.set()
            stuck.wait(30)
            late_opens.append(1)  # the connect finally gives up after the Cancel
            raise OSError("timed out")

        with patch.object(svc, "urlopen_with_ca_fallback", never_connects):
            state, took, left = await self._run_and_cancel("http://x.invalid/lib", lambda _s: entered.is_set(), stuck.set)
        self.assertLess(took, 1.0, "Cancel waited for a connect that never returned")
        self.assertEqual(left, [])
        self.assertEqual(late_opens, [1])  # it did end on its own, and nothing came of it


class AnAbandonedOpenDoesNotStartASecondConnection(unittest.TestCase):
    """On the Deck the first secure attempt fails on its certificate and is retried with the system's list."""

    @staticmethod
    def _run(give_up):
        import ssl
        import urllib.error
        import urllib.request
        from unittest import mock

        from backend.core.tls_ca_fallback import urlopen_with_ca_fallback

        calls = []

        def _urlopen(request, timeout=None, context=None):
            calls.append(context)
            if context is None:
                raise urllib.error.URLError(ssl.SSLCertVerificationError("CERTIFICATE_VERIFY_FAILED"))
            return "answer"

        req = urllib.request.Request("https://example.invalid/x")
        with mock.patch("backend.core.tls_ca_fallback.urllib.request.urlopen", side_effect=_urlopen), mock.patch(
            "backend.core.tls_ca_fallback.os.path.isfile", return_value=True
        ), mock.patch("backend.core.tls_ca_fallback.ssl.create_default_context", return_value=object()):
            try:
                result = urlopen_with_ca_fallback(req, timeout=5, give_up=give_up)
            except urllib.error.URLError:
                result = "error"
        return calls, result

    def test_after_a_cancel_the_certificate_retry_is_not_made(self):
        calls, result = self._run(lambda: True)
        self.assertEqual((len(calls), result), (1, "error"))

    def test_without_a_cancel_the_certificate_retry_still_happens(self):
        calls, result = self._run(lambda: False)
        self.assertEqual((len(calls), result), (2, "answer"))


class _EmptyAfterCancel:
    """A read the Cancel cut short comes back empty, exactly like a finished file does."""

    headers = {"Content-Length": "1000"}

    def __init__(self, cancel: threading.Event):
        self.cancel = cancel

    def read(self, _n):
        self.cancel.set()
        return b""

    def __enter__(self):
        return self

    def __exit__(self, *_a):
        return False


class AnEmptyReadAfterCancelIsNotAFinishedDownload(unittest.TestCase):
    def test_the_half_file_is_not_renamed_into_place(self):
        cancel = threading.Event()
        with tempfile.TemporaryDirectory() as d, patch.object(
            svc, "urlopen_with_ca_fallback", lambda *_a, **_k: _EmptyAfterCancel(cancel)
        ):
            dest = os.path.join(d, "corpus.db.zlib")
            with self.assertRaises(RuntimeError) as ctx:
                svc._download_file("http://x.invalid/a", dest, cancel_event=cancel)
            self.assertEqual(str(ctx.exception), "Cancelled.")
            self.assertFalse(os.path.exists(dest))

    def test_a_response_whose_socket_cannot_be_reached_is_left_alone(self):
        from backend.core.abort_blocked_read import LiveResponse

        holder = LiveResponse()
        holder.abort()
        holder.register(object())  # registered after the Cancel and with no socket: no crash
        holder.abort()


if __name__ == "__main__":
    unittest.main()
