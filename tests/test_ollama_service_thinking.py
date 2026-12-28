"""Title: Ollama service tests, the thinking switch and the pace of partial parses

Purpose: Checks the answer's budgets, the thinking fallback, how often partial text is parsed, a stream that ends early.
Used for: the thinking switch, the answer budgets and the partial-parse pace in post_ollama_chat (backend/ask/ollama_service.py).
Does not: Run Ollama; the server and its clock are fakes. Shared stand-ins are in tests/ollama_service_support.py.
"""

import json
import unittest
from unittest.mock import MagicMock, patch

from backend.ask import ollama_service
from backend.ask.ollama_ask_budgets import (
    ASK_VISIBLE_NUM_PREDICT,
    mark_model_without_thinking,
    model_supports_thinking,
    reset_thinking_support_cache,
)
from backend.ask.ollama_service import (
    OLLAMA_DELTA_PARSE_INTERVAL_S,
    post_ollama_chat,
)
from ollama_service_support import OllamaServiceHelpers, _http_error_400


class OllamaServiceThinkingAndPaceTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the answer's budgets, the thinking switch and its fallback, how often partial text is parsed, and a stream that ends early."""

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_returns_ask_budgets(self, mock_urlopen: MagicMock) -> None:
        """The ask_budgets contract Thinking effort control (Phase 1) will build on."""
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"Hi"},"done":true,"done_reason":"stop"}']
        )

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "hi"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
            on_delta=None,
        )

        self.assertTrue(out.get("success"))
        budgets = out.get("ask_budgets") or {}
        self.assertEqual(
            set(budgets.keys()),
            {"visible_num_predict", "thinking_budget", "num_predict", "think", "think_effort"},
        )
        self.assertIs(budgets.get("think"), False)
        self.assertEqual(budgets.get("think_effort"), "off")
        self.assertEqual(budgets.get("visible_num_predict"), ASK_VISIBLE_NUM_PREDICT["speed"])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_sends_think_true_for_low_effort(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Low effort asks for thinking and buys it headroom on top of the mode cap."""
        reset_thinking_support_cache()
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"Hi"},"done":true,"done_reason":"stop"}']
        )

        out = self._post(mock_urlopen, "expert", think_effort="low")

        body = json.loads(mock_urlopen.call_args_list[0][0][0].data.decode("utf-8"))
        self.assertIs(body.get("think"), True)
        self.assertEqual(
            body.get("options", {}).get("num_predict"),
            ASK_VISIBLE_NUM_PREDICT["expert"] + 256,
        )
        self.assertTrue(out.get("success"))
        self.assertFalse(out.get("thinking_unsupported"))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_falls_back_when_model_cannot_think(
        self, mock_urlopen: MagicMock
    ) -> None:
        """A model that rejects think still answers, instead of surfacing a bare HTTP 400."""
        reset_thinking_support_cache()
        mock_urlopen.side_effect = [
            _http_error_400('{"error":"\\"gemma3:4b\\" does not support thinking"}'),
            self._ndjson_response(
                ['{"message":{"role":"assistant","content":"Plain answer"},"done":true,"done_reason":"stop"}']
            ),
        ]

        out = self._post(mock_urlopen, "speed", think_effort="high", model="gemma3:4b")

        self.assertEqual(mock_urlopen.call_count, 2)
        first = json.loads(mock_urlopen.call_args_list[0][0][0].data.decode("utf-8"))
        second = json.loads(mock_urlopen.call_args_list[1][0][0].data.decode("utf-8"))
        self.assertIs(first.get("think"), True)
        self.assertIs(second.get("think"), False)
        self.assertTrue(out.get("success"))
        self.assertEqual(out.get("response"), "Plain answer")
        self.assertTrue(out.get("thinking_unsupported"))
        # The retry is not a soft continue and must not be counted as one.
        self.assertEqual(out.get("soft_continue_count"), 0)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_skips_thinking_for_a_known_bad_model(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Once a model has refused, later Asks cost one round trip, not two."""
        reset_thinking_support_cache()
        mark_model_without_thinking("gemma3:4b")
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"Direct"},"done":true,"done_reason":"stop"}']
        )

        out = self._post(mock_urlopen, "speed", think_effort="high", model="gemma3:4b")

        self.assertEqual(mock_urlopen.call_count, 1)
        body = json.loads(mock_urlopen.call_args_list[0][0][0].data.decode("utf-8"))
        self.assertIs(body.get("think"), False)
        self.assertEqual(
            body.get("options", {}).get("num_predict"), ASK_VISIBLE_NUM_PREDICT["speed"]
        )
        self.assertTrue(out.get("success"))
        # It fell back before trying, so there is nothing new to tell the user this Ask.
        self.assertFalse(out.get("thinking_unsupported"))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_does_not_retry_an_unrelated_400(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Only a thinking-shaped 400 triggers the fallback; anything else fails as before."""
        reset_thinking_support_cache()
        mock_urlopen.side_effect = [_http_error_400('{"error":"invalid options.num_predict"}')]

        out = self._post(mock_urlopen, "speed", think_effort="high", model="qwen3:4b")

        self.assertEqual(mock_urlopen.call_count, 1)
        self.assertFalse(out.get("success"))
        self.assertTrue(model_supports_thinking("qwen3:4b"))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_throttles_partial_parses_during_a_burst(
        self, mock_urlopen: MagicMock
    ) -> None:
        """A fast burst parses once, not once per token — the per-delta cost grew with the answer."""
        lines = [
            '{"message":{"role":"assistant","content":"tok%d "}}' % i for i in range(20)
        ]
        lines.append('{"message":{"role":"assistant","content":"end"},"done":true}')
        mock_urlopen.return_value = self._ndjson_response(lines)

        seen = self._run_chat_collecting_deltas(lines)

        partials = [d for d in seen if not d[1]]
        terminal = [d for d in seen if d[1]]
        # 20 in-memory deltas land well inside one 0.1s window, so only the first one parses.
        self.assertEqual(len(partials), 1, partials)
        self.assertEqual(partials[0][0], "tok0")
        # Throttling partials must not cost the final answer: it comes from its own call site.
        self.assertEqual(len(terminal), 1)
        self.assertEqual(terminal[0][0], "".join(f"tok{i} " for i in range(20)) + "end")

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_parses_again_once_the_interval_elapses(
        self, mock_urlopen: MagicMock
    ) -> None:
        """The throttle is a rate limit, not a one-shot: a delta past the interval parses again."""
        lines = [
            '{"message":{"role":"assistant","content":"a"}}',
            '{"message":{"role":"assistant","content":"b"}}',
            '{"message":{"role":"assistant","content":"c"},"done":true}',
        ]
        mock_urlopen.return_value = self._ndjson_response(lines)

        # One monotonic call per content delta: inside the window, then past it.
        clock = [1000.0, 1000.05, 1000.0 + (OLLAMA_DELTA_PARSE_INTERVAL_S * 2)]
        with patch.object(ollama_service.time, "monotonic", side_effect=clock):
            seen = self._run_chat_collecting_deltas(lines)

        partials = [text for text, done in seen if not done]
        self.assertEqual(partials, ["a", "abc"])
        self.assertEqual([d for d in seen if d[1]], [("abc", True)])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_passes_each_piece_on_without_waiting_for_4_kb(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Plan 69 step 1: text reaches the panel as the model writes it, not in 4 KB lumps.

        Shaped like the Deck's own stream (gemma4, measured 2026-09-24): one line of about 135 bytes
        every 50 ms or so. The stream used to read with ``read(4096)``, which waits for 4 KB -- about
        30 lines -- before handing anything over, so the first words were published nearly two
        seconds after the model wrote them, and the rest came in lumps.
        """
        pieces = [f" w{i:02d}" for i in range(40)]
        lines = [
            json.dumps(
                {
                    "model": "gemma4:e2b-it-qat",
                    "created_at": "2026-09-24T17:34:12.123456789Z",
                    "message": {"role": "assistant", "content": piece},
                    "done": False,
                },
                separators=(",", ":"),
            )
            for piece in pieces
        ]
        lines.append('{"message":{"role":"assistant","content":""},"done":true,"done_reason":"stop"}')
        self.assertGreater(sum(len(line) + 1 for line in lines[:30]), 4096)
        # A power of two keeps the fake clock's sums exact, so the throttle's comparisons are too.
        gap_s = 0.0625
        clock = {"t": 1000.0}
        mock_urlopen.return_value = self._paced_ndjson_response(lines, clock, gap_s)
        published: list[tuple[float, str, bool]] = []

        with patch.object(ollama_service.time, "monotonic", side_effect=lambda: clock["t"]):
            self._run_chat_collecting_deltas(
                lines,
                on_delta=lambda text, done, _thinking=None, **_kw: published.append(
                    (clock["t"] - 1000.0, text, done)
                ),
            )

        partials = [(t, text) for t, text, done in published if not done]
        self.assertTrue(partials, "no text was published while the answer streamed")
        first_t, first_text = partials[0]
        self.assertEqual(first_text, "w00")
        self.assertLessEqual(
            first_t,
            gap_s,
            f"the first words were published {first_t:.2f} s in; the model wrote them at {gap_s:.2f} s",
        )
        worst_gap = max(later[0] - earlier[0] for earlier, later in zip(partials, partials[1:]))
        self.assertLessEqual(
            worst_gap, 0.25, f"text was held back for {worst_gap:.2f} s between two hand-overs"
        )
        self.assertEqual(published[-1][1:], ("".join(pieces).strip(), True))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_fails_when_stream_eof_without_done(
        self, mock_urlopen: MagicMock
    ) -> None:
        """TCP/proxy EOF before Ollama's final ``done: true`` line must not return success with truncated text."""
        body = ('{"message":{"role":"assistant","content":"truncated"}}\n').encode("utf-8")
        idx = {"i": 0}

        class _Rsp:
            def read1(self, n: int):
                chunk = body[idx["i"] : idx["i"] + n]
                idx["i"] += len(chunk)
                return chunk

            def close(self) -> None:
                pass

            def __enter__(self):
                return self

            def __exit__(self, *_):
                pass

        mock_urlopen.return_value = _Rsp()
        lg = MagicMock()
        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "qwen:test",
            [{"role": "system", "content": "x"}],
            60,
            [],
            [],
            [],
            [],
            lg,
            "speed",
            "5m",
            cancel_requested=lambda: False,
            on_delta=None,
        )
        self.assertFalse(out.get("success"))
        self.assertIn("before the answer was complete", str(out.get("response") or ""))


if __name__ == "__main__":
    unittest.main()
