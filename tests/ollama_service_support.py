"""Title: Shared set-up for the Ollama service tests

Purpose: The pretend HTTP responses and the one-call helpers the Ollama service test files all use: a plain JSON
response for the GET endpoints, an NDJSON stream, a stream paced on a fake clock, a 400 error, a call into
`post_ollama_chat`, and the lookups the system-prompt tests hand to `build_system_prompt`.
Used for: the tests/test_ollama_service_*.py files, each of which mixes `OllamaServiceHelpers` into its test class.
Solves: These helpers lived inside one 2,600-line test class; splitting that class by topic needed them in one
place so no file kept its own copy.
Does not: Hold a test. Not itself a test file (no test_ prefix).
"""

from __future__ import annotations

import io
import json
import urllib.error
from unittest.mock import MagicMock

from backend.ask.ollama_service import post_ollama_chat
from fake_ollama_stream import ndjson_response


def _http_error_400(body: str) -> urllib.error.HTTPError:
    """An HTTPError whose .read() yields `body`, matching what urlopen raises on a 400."""
    return urllib.error.HTTPError(
        url="http://127.0.0.1:11434/api/chat",
        code=400,
        msg="Bad Request",
        hdrs=None,  # type: ignore[arg-type]
        fp=io.BytesIO(body.encode("utf-8")),
    )


class OllamaServiceHelpers:
    """Methods the Ollama service test classes share; mixed in before `unittest.TestCase`."""

    def _post(
        self,
        _mock_urlopen: MagicMock,
        ask_mode: str,
        *,
        think_effort: str = "off",
        model: str = "vision:test",
        question: str = "q",
        on_delta=None,
    ) -> dict:
        """post_ollama_chat with the boilerplate args this suite never varies."""
        return post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            model,
            [{"role": "user", "content": question}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            ask_mode,
            "5m",
            cancel_requested=lambda: False,
            on_delta=on_delta,
            think_effort=think_effort,
        )

    @staticmethod
    def _json_response(payload: dict):
        """Fake urlopen response for the plain GET endpoints (/api/ps, /api/tags)."""

        class _Rsp:
            def read(self, *_a):
                return json.dumps(payload).encode("utf-8")

            def close(self) -> None:
                pass

            def __enter__(self):
                return self

            def __exit__(self, *_):
                pass

        return _Rsp()

    @staticmethod
    def _ndjson_response(lines: list[str]):
        """Fake urlopen response replaying NDJSON through the same read call the real stream uses."""
        return ndjson_response(lines)

    def _run_chat_collecting_deltas(self, lines: list[str], on_delta=None) -> list[tuple[str, bool]]:
        seen: list[tuple[str, bool]] = []
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "system", "content": "x"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
            on_delta=on_delta or (lambda text, done, _thinking=None, **_kw: seen.append((text, done))),
        )
        return seen

    @staticmethod
    def _paced_ndjson_response(lines: list[str], clock: dict, gap_s: float):
        """Fake urlopen response that plays NDJSON back at a model's pace, on a fake clock.

        One line arrives every ``gap_s`` seconds of ``clock["t"]``, and the clock moves only when a
        line arrives. ``read(n)`` waits the way the real one does, until ``n`` bytes have arrived or
        the stream ends; ``read1(n)`` waits for one line at most and returns what has arrived. Both
        are here so that putting ``read`` back into the stream fails the test below by timing, not
        by a missing method.
        """
        waiting = [(line + "\n").encode("utf-8") for line in lines]
        buf = {"b": b""}

        def _arrive_one() -> bool:
            if not waiting:
                return False
            clock["t"] += gap_s
            buf["b"] += waiting.pop(0)
            return True

        def _take(n: int) -> bytes:
            out, buf["b"] = buf["b"][:n], buf["b"][n:]
            return out

        class _Rsp:
            def read(self, n: int):
                while len(buf["b"]) < n and _arrive_one():
                    pass
                return _take(n)

            def read1(self, n: int):
                if not buf["b"]:
                    _arrive_one()
                return _take(n)

            def close(self) -> None:
                pass

            def __enter__(self):
                return self

            def __exit__(self, *_):
                pass

        return _Rsp()

    def _verbosity_lookup_helpers(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        return lookup_app_name, lookup_vdf
