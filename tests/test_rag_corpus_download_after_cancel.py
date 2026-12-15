"""Title: A library download pressed again right after a Cancel runs

Purpose: On the Deck, after a library download was cancelled the NEXT try ended within a second with
"[Errno 32] Broken pipe" from both sites, and the try after that worked (plan 111, row
P111-LIBRARY-AFTER-CANCEL). Cause: the Cancel shuts the connection under a read that is waiting inside the
secure-connection library; that library then tries to answer on the dead socket, and the failed write stays
in its per-thread error list. CPython does not clear that list when it reports the failure, so the next
secure read on the same thread (the pool thread that ran the download) is told the old failure: its first
wait for data comes back as "Broken pipe". This test runs the real download twice in one process against a
local secure server (a certificate made in its own temporary folder): Cancel the first in the middle of the
body, press Download again at once, and the second must install.
Used for: rag_corpus_download_service.run_rag_corpus_download (the transfer must not run on a pooled thread).
Solves: the second press of Download dying with a message no player understands.
Does not: make the real Cancel leave the leftover (on this PC the real Cancel leaves none: the Windows close
path differs and its OpenSSL does not queue the failed write), so the leftover is put in by hand, with the
library's own call, at the moment the Cancel-woken read ends. Skipped where no OpenSSL library, no way to
make a certificate or no way to reach the error list is available.
"""

from __future__ import annotations

import asyncio
import ctypes
import ctypes.util
import datetime
import hashlib
import ipaddress
import os
import shutil
import socket
import sqlite3
import ssl
import subprocess
import sys
import tempfile
import threading
import time
import unittest
import zlib
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.knowledge import rag_corpus_download_service as svc  # noqa: E402

CHUNK = "corpus.db.zlib"


def _make_certificate(folder: str) -> tuple[str, str]:
    cert, key = os.path.join(folder, "cert.pem"), os.path.join(folder, "key.pem")
    try:
        from cryptography import x509
        from cryptography.hazmat.primitives import hashes, serialization
        from cryptography.hazmat.primitives.asymmetric import rsa
        from cryptography.x509.oid import NameOID
    except ImportError:
        openssl = shutil.which("openssl")
        if not openssl:
            raise unittest.SkipTest("no way to make a test certificate (no cryptography package, no openssl)")
        subprocess.run(
            [openssl, "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-keyout", key, "-out", cert, "-days", "2",
             "-subj", "/CN=127.0.0.1", "-addext", "subjectAltName=IP:127.0.0.1"],
            check=True, capture_output=True,
        )
        return cert, key
    private = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    name = x509.Name([x509.NameAttribute(NameOID.COMMON_NAME, "127.0.0.1")])
    now = datetime.datetime.now(datetime.timezone.utc)
    built = (
        x509.CertificateBuilder().subject_name(name).issuer_name(name).public_key(private.public_key())
        .serial_number(1).not_valid_before(now - datetime.timedelta(days=1)).not_valid_after(now + datetime.timedelta(days=2))
        .add_extension(x509.SubjectAlternativeName([x509.IPAddress(ipaddress.ip_address("127.0.0.1"))]), False)
        .sign(private, hashes.SHA256())
    )
    Path(cert).write_bytes(built.public_bytes(serialization.Encoding.PEM))
    Path(key).write_bytes(private.private_bytes(
        serialization.Encoding.PEM, serialization.PrivateFormat.TraditionalOpenSSL, serialization.NoEncryption()))
    return cert, key


def _error_list_planter():
    """A function that leaves one failed-socket-write in the calling thread's OpenSSL error list."""
    names = ["libcrypto-3.dll", "libcrypto-3-x64.dll"] if sys.platform == "win32" else ["libcrypto.so.3", "libcrypto.so"]
    folder = os.path.join(os.path.dirname(sys.executable), "DLLs")  # the copy the ssl module itself loaded
    found = [os.path.join(folder, n) for n in names if os.path.isfile(os.path.join(folder, n))]
    found += names + [ctypes.util.find_library("crypto") or ""]
    for candidate in found:
        try:
            lib = ctypes.CDLL(candidate)
            lib.ERR_new, lib.ERR_set_error = lib.ERR_new, lib.ERR_set_error  # OpenSSL 3 only: else AttributeError
        except (OSError, AttributeError):
            continue

        def plant(lib=lib) -> None:
            lib.ERR_new()
            lib.ERR_set_error(2, 32, None)  # ERR_LIB_SYS, errno 32: what a failed write on a shut socket queues

        return plant
    raise unittest.SkipTest("no OpenSSL 3 library to reach the error list")


class _SlowThenFastServer:
    """A secure site. In "slow" mode the body trickles forever; in "fast" mode it comes whole after a short pause."""

    def __init__(self, certificate: str, key: str, body: bytes) -> None:
        context = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        context.load_cert_chain(certificate, key)
        context.num_tickets = 0  # a ticket would make the client's read clear the error list by itself
        self.context, self.body, self.mode = context, body, "slow"
        self.stop = threading.Event()
        self.sock = socket.socket()
        self.sock.bind(("127.0.0.1", 0))
        self.sock.listen(8)
        self.port = self.sock.getsockname()[1]
        threading.Thread(target=self._accept, daemon=True).start()

    def _accept(self) -> None:
        while not self.stop.is_set():
            try:
                raw, _ = self.sock.accept()
            except OSError:
                return
            threading.Thread(target=self._serve, args=(raw, self.mode), daemon=True).start()

    def _serve(self, raw, mode: str) -> None:
        try:
            conn = self.context.wrap_socket(raw, server_side=True)
            conn.recv(4096)
            if mode == "slow":
                conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: 500000000\r\n\r\n")
                while not self.stop.is_set():
                    time.sleep(0.05)
                    conn.sendall(b"z" * 20000)
            else:
                conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Length: %d\r\n\r\n" % len(self.body))
                time.sleep(0.4)  # the client's first wait for the body: the read that reports the leftover
                for i in range(0, len(self.body), 4000):
                    conn.sendall(self.body[i:i + 4000])
                    time.sleep(0.02)
                conn.close()
        except (OSError, ssl.SSLError):
            pass

    def close(self) -> None:
        self.stop.set()
        self.sock.close()


class _Logger:
    def info(self, *_a, **_k):
        pass

    def exception(self, *_a, **_k):
        pass


class LibraryDownloadAfterACancelTests(unittest.IsolatedAsyncioTestCase):
    async def test_the_download_pressed_again_after_a_cancel_installs(self) -> None:
        await self._cancel_then_press_again(leave_the_leftover=True)

    async def test_the_same_two_downloads_install_when_the_cancel_leaves_nothing(self) -> None:
        # The control: the stand-in server and the second download are fine by themselves.
        await self._cancel_then_press_again(leave_the_leftover=False)

    async def _cancel_then_press_again(self, *, leave_the_leftover: bool) -> None:
        plant = _error_list_planter()
        with tempfile.TemporaryDirectory() as tmp:
            certificate, key = _make_certificate(tmp)
            with sqlite3.connect(os.path.join(tmp, "mini.db")) as db:
                db.execute("CREATE TABLE t(x)")
            db.close()
            raw = Path(tmp, "mini.db").read_bytes()
            packed = zlib.compress(raw)
            server = _SlowThenFastServer(certificate, key, packed)
            self.addCleanup(server.close)
            manifest = {
                "version": "t",
                "chunks": [{"filename": CHUNK, "sha256": hashlib.sha256(packed).hexdigest(), "bytes": len(packed)}],
                "db_sha256": hashlib.sha256(raw).hexdigest(),
                "uncompressed_bytes": len(raw),
                "urls": {"huggingface": f"https://127.0.0.1:{server.port}/{CHUNK}"},  # one site: no second try hides the failure
            }
            client = ssl.create_default_context(cafile=certificate)

            def open_secure(request, *, timeout, give_up=None):
                import urllib.request
                return urllib.request.urlopen(request, timeout=timeout, context=client)

            # One pooled thread, as one busy plugin gives the same worker back for the next download.
            asyncio.get_running_loop().set_default_executor(ThreadPoolExecutor(max_workers=1))
            fake_home = Path(tmp, "home")
            fake_home.mkdir()
            install_dir = str(fake_home / ".bonsai" / "rag")
            cancel_one = asyncio.Event()
            real_read = svc.read_some

            def read_then_leave_the_leftover(resp, size):
                try:
                    return real_read(resp, size)
                finally:
                    if leave_the_leftover and cancel_one.is_set():
                        plant()  # what the read woken by the Cancel leaves behind on this thread

            with mock.patch("pathlib.Path.home", return_value=fake_home), mock.patch.object(
                svc, "fetch_remote_manifest", lambda **_k: manifest
            ), mock.patch.object(svc, "_free_bytes", return_value=0), mock.patch.object(
                svc, "urlopen_with_ca_fallback", open_secure
            ), mock.patch.object(svc, "read_some", read_then_leave_the_leftover):
                first = svc.new_rag_corpus_download_state()
                task = asyncio.create_task(svc.run_rag_corpus_download(
                    install_dir=install_dir, state=first, logger=_Logger(), cancel_event=cancel_one))
                for _ in range(100):
                    await asyncio.sleep(0.05)
                    if first.get("bytes_downloaded", 0) > 0:
                        break
                self.assertGreater(first.get("bytes_downloaded", 0), 0, "the first download never got going")
                cancel_one.set()
                await asyncio.wait_for(task, 8)
                self.assertEqual(first["phase"], "cancelled")

                server.mode = "fast"  # the player presses Download again at once
                second = svc.new_rag_corpus_download_state()
                await asyncio.wait_for(svc.run_rag_corpus_download(
                    install_dir=install_dir, state=second, logger=_Logger(), cancel_event=asyncio.Event()), 20)
            self.assertEqual((second["phase"], second["error"]), ("done", ""), "the second try died after the Cancel")
            self.assertTrue(os.path.isfile(os.path.join(install_dir, "corpus.db")))


if __name__ == "__main__":
    unittest.main()
