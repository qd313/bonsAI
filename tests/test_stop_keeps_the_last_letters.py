"""Title: The last letters of an answer are kept when the AI falls silent and Stop is pressed

Purpose: A real question against a small server on this PC that writes some pieces close together and
then says nothing. Without Stop, the screen must soon show every letter sent. With Stop, the screen
and the saved chat must both hold every letter sent, cleaned like any stopped answer.
Used for: plan 114 lane LS (the Deck lost "ng Cl" of "Mothwing Cl" three times in three).
Solves: The answer is handed to the screen at most every tenth of a second, and only when another
piece arrives, so the last pieces before a silence waited and Stop lost them.
Does not: Fake the reply object: the real network read, the real Stop and the real timings are used,
because the fault was in the timing between them.

How it works: `run_ask_ollama` runs for real against `_QuietAfterPieces`; `abort_background_game_ai`
is what the Stop button calls. Only the thread that would watch and unload the PC's AI is replaced.
"""

from __future__ import annotations

import asyncio
import json
import socket
import threading
import time
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

from backend.ask import ollama_ask_service  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402

RID = 7
FIRST = "Hit the weak point on the head twice, then back off and heal."


class _QuietAfterPieces:
    """Answers each chat request with the next list of pieces, then ends it or goes silent."""

    def __init__(self, *replies: tuple[list[str], str]) -> None:
        self._replies = list(replies)  # (pieces, done_reason); done_reason "" means: go silent
        self._listener = socket.socket()
        self._listener.bind(("127.0.0.1", 0))
        self._listener.listen(8)
        self.port = self._listener.getsockname()[1]
        self.silent = threading.Event()  # set once the last piece of a silent reply has been sent
        self._conns: list[socket.socket] = []
        threading.Thread(target=self._accept, daemon=True).start()

    def _accept(self) -> None:
        while True:
            try:
                conn, _ = self._listener.accept()
            except OSError:
                return
            self._conns.append(conn)
            threading.Thread(target=self._serve, args=(conn,), daemon=True).start()

    def _serve(self, conn: socket.socket) -> None:
        def send(obj: dict) -> None:
            line = (json.dumps(obj) + "\n").encode("utf-8")
            conn.sendall(b"%x\r\n%s\r\n" % (len(line), line))

        try:
            buf = b""
            while b"\r\n\r\n" not in buf:
                piece = conn.recv(65536)
                if not piece:
                    return
                buf += piece
            head, _, body = buf.partition(b"\r\n\r\n")
            want = 0
            for header in head.split(b"\r\n"):
                if header.lower().startswith(b"content-length:"):
                    want = int(header.split(b":", 1)[1])
            while len(body) < want:
                body += conn.recv(65536)
            if not head.startswith(b"POST /api/chat "):  # the ask's side lookups get a quick empty answer
                conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Type: application/json\r\nContent-Length: 13\r\n"
                             b"Connection: close\r\n\r\n" + b'{"models":[]}')
                conn.close()
                return
            pieces, done_reason = self._replies.pop(0)
            conn.sendall(b"HTTP/1.1 200 OK\r\nContent-Type: application/x-ndjson\r\n"
                         b"Transfer-Encoding: chunked\r\nConnection: close\r\n\r\n")
            for text in pieces:
                send({"message": {"role": "assistant", "content": text}, "done": False})
                time.sleep(0.005)
            if done_reason:
                send({"message": {"role": "assistant", "content": ""}, "done": True, "done_reason": done_reason})
                conn.sendall(b"0\r\n\r\n")
                conn.close()
                return
            self.silent.set()
            while conn.recv(65536):  # returns only when the plugin lets go
                pass
        except OSError:
            pass

    def close(self) -> None:
        for sock in [self._listener, *self._conns]:
            try:
                sock.close()
            except OSError:
                pass


class StopKeepsTheLastLetters(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        self.start_waiting_question(RID)
        for p in (
            patch("main.spawn_ollama_stop_thread"),
            patch("backend.ask.ollama_ask_service.list_installed_ollama_tags", return_value=["gemma4:e2b-it-qat"]),
            patch("backend.ask.ollama_ask_service.probe_ollama_http_ok", return_value=True),
            patch("backend.ask.ollama_service.choose_window_tokens", return_value=0),
            patch("backend.ask.ollama_chat_stream.known_window_tokens", return_value=131072),
            patch("backend.media.screenshot_media.prepare_attachment_images", return_value=([], [], [])),
        ):
            p.start()
            self.addCleanup(p.stop)

    async def _ask(self, *replies: tuple[list[str], str]) -> "asyncio.Task":
        """Start the question and wait until the server has said its last word."""
        server = _QuietAfterPieces(*replies)
        self.addCleanup(server.close)
        task = asyncio.create_task(ollama_ask_service.run_ask_ollama(
            self.plugin, "how do i beat the mantis lords", f"127.0.0.1:{server.port}", "", "",
            request_timeout_seconds=20, token_stream_request_id=RID,
        ))
        self.addCleanup(task.cancel)
        self.assertTrue(await asyncio.to_thread(server.silent.wait, 10), "the server never got the question")
        return task

    def _on_screen(self) -> str:
        state = self.plugin._merge_partial_into_background_status(self.plugin._background_state)
        return str(state.get("partial_response") or "")

    async def _stop(self, task: "asyncio.Task") -> str:
        """Press Stop; the words the screen is left with, the same as the saved chat's."""
        await asyncio.sleep(0.03)  # the pieces have arrived; well inside the pause before the screen catches up
        await self.plugin.abort_background_game_ai()
        result = await asyncio.wait_for(task, 10)
        self.assertTrue(result.get("cancelled"), result)
        shown = str(self.plugin._background_state.get("response"))
        saved = chat_slot_service.load_slot(self.settings_dir, self.slot_id)["turns"][-1]["text"]
        self.assertEqual(saved, shown)
        return shown

    async def test_in_a_silence_the_screen_soon_holds_every_letter(self) -> None:
        task = await self._ask(([FIRST, "\nThen use the ", "Mothwi", "ng Cl"], ""))
        await asyncio.sleep(0.6)
        self.assertEqual(self._on_screen(), FIRST + "\nThen use the Mothwing Cl")
        await self._stop(task)

    async def test_a_piece_the_screen_refused_as_too_soon_still_arrives(self) -> None:
        # Handed over a tenth of a second after the one before, which the screen's own limit (0.12 s) refuses.
        task = await self._ask(([FIRST], ""))
        self.plugin._partial_stream_snapshot["last_flush_monotonic"] = time.monotonic() + 0.1
        self.plugin._partial_stream_snapshot["partial_response"] = "Hit"
        await asyncio.sleep(0.6)
        self.assertEqual(self._on_screen(), FIRST)
        await self._stop(task)

    async def test_stop_keeps_every_letter_and_no_stray_star_after_a_bold_name(self) -> None:
        task = await self._ask(([FIRST, "\nThen use the ", "**Mothwi", "ng Cl"], ""))
        self.assertEqual(await self._stop(task), FIRST + "\nThen use the Mothwing Cl")

    async def test_stop_keeps_every_letter_and_no_lone_star(self) -> None:
        task = await self._ask((["Hit the weak point, ", "then back off ", "and heal.", " **"], ""))
        self.assertEqual(await self._stop(task), "Hit the weak point, then back off and heal.")

    async def test_stop_in_a_later_part_of_a_long_answer_keeps_every_letter(self) -> None:
        task = await self._ask(([FIRST, "\nWatch for"], "length"), ([" the slam.\n", "Then use the Mothwi", "ng Cl"], ""))
        self.assertEqual(await self._stop(task), FIRST + "\nWatch for the slam.\nThen use the Mothwing Cl")

    async def test_stop_before_the_next_part_says_anything_keeps_the_part_before(self) -> None:
        task = await self._ask(([FIRST, "\nWatch for", " the slam."], "length"), ([], ""))
        self.assertEqual(await self._stop(task), FIRST + "\nWatch for the slam.")


if __name__ == "__main__":
    unittest.main()
