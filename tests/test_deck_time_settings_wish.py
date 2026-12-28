"""The script that times "was that a wish about a setting?" runs through against a stand-in Ollama.

Level: one whole run of scripts/deck_time_settings_wish.py, with this copy of the repo as the plugin.
"""
from __future__ import annotations

import io
import json
import threading
import unittest
from contextlib import redirect_stderr, redirect_stdout
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

from script_loader import REPO_ROOT, load_script


class FakeOllama(BaseHTTPRequestHandler):
    asked: list[dict] = []

    def log_message(self, *_args):
        pass

    def _send(self, data: bytes):
        self.send_response(200)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        self._send(json.dumps({"models": [{"name": "gemma4:e2b-it-qat", "context_length": 8192}]}).encode())

    def do_POST(self):
        body = json.loads(self.rfile.read(int(self.headers["Content-Length"])))
        FakeOllama.asked.append(body)
        self._send((json.dumps({"message": {"content": "Text size = Large"}}) + "\n").encode())


class OneRun(unittest.TestCase):
    def test_times_the_check_and_the_next_question_three_ways(self):
        server = ThreadingHTTPServer(("127.0.0.1", 0), FakeOllama)
        threading.Thread(target=server.serve_forever, daemon=True).start()
        self.addCleanup(server.server_close)
        self.addCleanup(server.shutdown)
        script = load_script("deck_time_settings_wish")
        with redirect_stdout(io.StringIO()), redirect_stderr(io.StringIO()):
            out = script.main(["--ollama", f"127.0.0.1:{server.server_address[1]}", "--plugin", str(REPO_ROOT), "--rounds", "1"])
        self.assertEqual(set(out["first_word_seconds"]), {"no check", "after a check", "after a check cut off"})
        self.assertEqual(out["check_said"], "Text size = Large")
        self.assertEqual({body["options"]["num_ctx"] for body in FakeOllama.asked}, {8192})


if __name__ == "__main__":
    unittest.main()
