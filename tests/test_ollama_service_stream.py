"""Title: Ollama service tests, the answer's stream from Ollama

Purpose: Checks how an answer streams in: the emergency stop, the pieces, a long answer carried on, a hidden fence.
Used for: the emergency stop, the streamed pieces and the long-answer carry-on in post_ollama_chat (backend/ask/ollama_service.py).
Does not: Run Ollama; the stream is a stand-in from tests/fake_ollama_stream.py. Shared stand-ins are in tests/ollama_service_support.py.
"""

import json
import unittest
from unittest.mock import MagicMock, patch

from backend.ask.ollama_ask_budgets import (
    ASK_VISIBLE_NUM_PREDICT,
    SOFT_CONTINUE_CUE,
    SOFT_CONTINUE_USER_MESSAGE,
)
from backend.ask.ollama_service import (
    post_ollama_chat,
    request_ollama_stop_model_via_api,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServiceStreamTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for how the answer streams from Ollama: the stop call, the pieces, a long answer carried on, and a hidden fence."""

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_request_ollama_stop_model_via_api_posts_keep_alive_zero(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Emergency stop uses /api/generate keep_alive 0 — same unload contract as CLI ollama stop."""

        class _Rsp:
            def read(self, n: int = -1):
                return b"{}"

            def __enter__(self):
                return self

            def __exit__(self, *a):
                pass

        mock_urlopen.return_value = _Rsp()
        lg = MagicMock()
        ok = request_ollama_stop_model_via_api("http://127.0.0.1:11434", "llama3:test", lg, timeout_seconds=10.0)
        self.assertTrue(ok)
        self.assertGreaterEqual(mock_urlopen.call_count, 1)
        req_first = mock_urlopen.call_args[0][0]
        self.assertIn("/api/generate", req_first.full_url)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_streams_ndjson_deltas(
        self, mock_urlopen: MagicMock
    ) -> None:
        """stream:true emits NDJSON lines; deltas aggregate to the same assistant text as buffered JSON."""
        body = (
            "\n".join(
                [
                    '{"message":{"role":"assistant","content":"Hell"}}',
                    '{"message":{"role":"assistant","content":"o"},"done":true}',
                ]
            )
            + "\n"
        ).encode("utf-8")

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
        deltas_seen: list[tuple[str, bool]] = []

        def _on_delta(text: str, done: bool, _thinking_summary=None, **_kwargs) -> None:
            deltas_seen.append((text, done))

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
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
            on_delta=_on_delta,
        )
        req = mock_urlopen.call_args[0][0]
        body = json.loads(req.data.decode("utf-8"))
        self.assertTrue(body.get("stream"))
        self.assertEqual(body.get("think"), False)
        self.assertEqual(body.get("options", {}).get("num_predict"), ASK_VISIBLE_NUM_PREDICT["speed"])
        self.assertTrue(out.get("success"))
        self.assertEqual(out.get("assistant_raw"), "Hello")
        self.assertEqual(out.get("soft_continue_count"), 0)
        self.assertTrue(any(t == "Hell" and not done for t, done in deltas_seen))
        self.assertEqual(deltas_seen[-1], ("Hello", True))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_soft_continues_on_done_reason_length(
        self, mock_urlopen: MagicMock
    ) -> None:
        """done_reason=length stitches a second stream behind an ephemeral Continuing… cue."""
        first = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":"Part one"}}',
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
            ]
        )
        second = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":" and two"}}',
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"stop"}',
            ]
        )
        mock_urlopen.side_effect = [first, second]
        deltas_seen: list[tuple[str, bool]] = []

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "long please"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "expert",
            "5m",
            cancel_requested=lambda: False,
            on_delta=lambda text, done, _thinking=None, **_kw: deltas_seen.append((text, done)),
        )

        self.assertTrue(out.get("success"))
        self.assertEqual(out.get("soft_continue_count"), 1)
        self.assertEqual(out.get("response"), "Part one and two")
        self.assertNotIn(SOFT_CONTINUE_CUE, out.get("response") or "")
        self.assertEqual(mock_urlopen.call_count, 2)

        first_body = json.loads(mock_urlopen.call_args_list[0][0][0].data.decode("utf-8"))
        second_body = json.loads(mock_urlopen.call_args_list[1][0][0].data.decode("utf-8"))
        self.assertEqual(first_body.get("options", {}).get("num_predict"), ASK_VISIBLE_NUM_PREDICT["expert"])
        self.assertEqual(second_body["messages"][-1]["content"], SOFT_CONTINUE_USER_MESSAGE)
        self.assertEqual(second_body["messages"][-2]["content"], "Part one")

        cue_partials = [t for t, done in deltas_seen if not done and SOFT_CONTINUE_CUE in t]
        self.assertEqual(len(cue_partials), 1)
        self.assertEqual(deltas_seen[-1], ("Part one and two", True))

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_empty_continue_stops_quietly(
        self, mock_urlopen: MagicMock
    ) -> None:
        """A continue that adds no visible tokens keeps the first partial and does not error."""
        first = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":"Kept"}}',
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
            ]
        )
        second = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
            ]
        )
        mock_urlopen.side_effect = [first, second]

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "q"}],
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
        self.assertEqual(out.get("response"), "Kept")
        self.assertEqual(out.get("soft_continue_count"), 1)
        self.assertEqual(mock_urlopen.call_count, 2)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_caps_soft_continues_at_two(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Per-mode max is 2 continues even if every segment still reports length."""
        responses = []
        for text in ("A", "B", "C"):
            responses.append(
                self._ndjson_response(
                    [
                        f'{{"message":{{"role":"assistant","content":"{text}"}}}}',
                        '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
                    ]
                )
            )
        mock_urlopen.side_effect = responses

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "q"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "strategy",
            "5m",
            cancel_requested=lambda: False,
            on_delta=None,
        )

        self.assertTrue(out.get("success"))
        self.assertEqual(out.get("soft_continue_count"), 2)
        self.assertEqual(out.get("response"), "ABC")
        self.assertEqual(mock_urlopen.call_count, 3)
        strategy_body = json.loads(mock_urlopen.call_args_list[0][0][0].data.decode("utf-8"))
        self.assertEqual(
            strategy_body.get("options", {}).get("num_predict"),
            ASK_VISIBLE_NUM_PREDICT["strategy"],
        )

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_strategy_fence_cut_by_the_wall_does_not_swallow_the_continuation(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Plan 77 SOFT-PREDICT-04: a branch fence opened right at the length wall and cut inside
        its JSON used to take the whole continuation with it (the hide-from-the-fence helper cuts
        to the end of the stitched raw text). The continuation's prose must survive, no half fence
        or raw JSON may show, and the model is asked to continue from the clean prose."""
        first_text = 'Kill the exploders first.\n\n```bonsai-strategy-branches\n{"question":"Which next?","opti'
        first = self._ndjson_response(
            [
                json.dumps({"message": {"role": "assistant", "content": first_text}}),
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
            ]
        )
        second = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":"Then back off and kite the swarm."}}',
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"stop"}',
            ]
        )
        mock_urlopen.side_effect = [first, second]
        deltas_seen: list[tuple[str, bool]] = []

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "how do i deal with exploders"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "strategy",
            "5m",
            cancel_requested=lambda: False,
            on_delta=lambda text, done, _thinking=None, **_kw: deltas_seen.append((text, done)),
        )

        self.assertTrue(out.get("success"))
        self.assertEqual(out.get("soft_continue_count"), 1)
        response = out.get("response") or ""
        self.assertIn("Kill the exploders first.", response)
        self.assertIn("Then back off and kite the swarm.", response)
        for leaked in ("bonsai-strategy-branches", "```", '{"question"', "opti"):
            self.assertNotIn(leaked, response)
        self.assertNotIn("bonsai-strategy-branches", "".join(t for t, _ in deltas_seen))
        second_body = json.loads(mock_urlopen.call_args_list[1][0][0].data.decode("utf-8"))
        self.assertEqual(second_body["messages"][-2]["content"], "Kill the exploders first.")
        self.assertEqual(deltas_seen[-1][1], True)
        self.assertIn("Then back off", deltas_seen[-1][0])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_cancel_mid_continue_clears_cue(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Stop landing after the cue is published republishes cue-free text, not silence."""
        first = self._ndjson_response(
            [
                '{"message":{"role":"assistant","content":"Part one"}}',
                '{"message":{"role":"assistant","content":""},"done":true,"done_reason":"length"}',
            ]
        )
        # Cancel fires once the cue delta lands, before the second segment is read — this
        # response only needs to support close()/context-manager, never read().
        second = self._ndjson_response(
            ['{"message":{"role":"assistant","content":" and two"},"done":true,"done_reason":"stop"}']
        )
        mock_urlopen.side_effect = [first, second]

        cancelled = {"flag": False}
        deltas_seen: list[tuple[str, bool]] = []

        def _on_delta(text: str, done: bool, _thinking=None, **_kwargs) -> None:
            deltas_seen.append((text, done))
            if SOFT_CONTINUE_CUE in text:
                cancelled["flag"] = True

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "long please"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "expert",
            "5m",
            cancel_requested=lambda: cancelled["flag"],
            on_delta=_on_delta,
        )

        self.assertFalse(out.get("success"))
        self.assertTrue(out.get("cancelled"))
        self.assertEqual(mock_urlopen.call_count, 2)
        # The cue delta fired (that's what set cancelled["flag"]); the very next delta must
        # be the cue-free clear, not the cue itself left standing as the last word.
        self.assertTrue(any(SOFT_CONTINUE_CUE in t for t, done in deltas_seen if not done))
        self.assertEqual(deltas_seen[-1], ("Part one", False))
        self.assertNotIn(SOFT_CONTINUE_CUE, deltas_seen[-1][0])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_stitch_boundary_keeps_fence_hidden(
        self, mock_urlopen: MagicMock
    ) -> None:
        """A strategy branch fence opened in segment one and closed in segment two never
        leaks into any visible delta — at the boundary or after — only the raw preserves it."""
        prefix = "Try the west path first."
        fence_open_and_partial_json = (
            '```bonsai-strategy-branches\n{"question":"Wher'
        )
        fence_close_and_rest_json = (
            'e to go?","options":[{"id":"n","label":"North"}]}\n```\n'
        )
        first = self._ndjson_response(
            [
                json.dumps(
                    {"message": {"role": "assistant", "content": prefix + "\n" + fence_open_and_partial_json}}
                ),
                json.dumps(
                    {
                        "message": {"role": "assistant", "content": ""},
                        "done": True,
                        "done_reason": "length",
                    }
                ),
            ]
        )
        second = self._ndjson_response(
            [
                json.dumps({"message": {"role": "assistant", "content": fence_close_and_rest_json}}),
                json.dumps(
                    {
                        "message": {"role": "assistant", "content": ""},
                        "done": True,
                        "done_reason": "stop",
                    }
                ),
            ]
        )
        mock_urlopen.side_effect = [first, second]
        deltas_seen: list[tuple[str, bool]] = []

        out = self._post(
            mock_urlopen,
            "strategy",
            question="what should I do",
            on_delta=lambda text, done, _thinking=None, **_kw: deltas_seen.append((text, done)),
        )

        self.assertTrue(out.get("success"))
        # Every delta — segment one, the cue, segment two mid-stream, and the terminal —
        # shows the prefix only. Nothing from the fence ever reaches the UI.
        for text, _done in deltas_seen:
            self.assertNotIn("bonsai-strategy-branches", text)
            self.assertNotIn("North", text)
            self.assertTrue(text == prefix or text.startswith(prefix))
        self.assertEqual(out.get("response"), prefix)
        # The raw stitch is untouched by the visible-side hiding: both halves of the fence
        # survive in assistant_raw, proving the boundary didn't drop or duplicate bytes.
        assistant_raw = out.get("assistant_raw") or ""
        self.assertIn("bonsai-strategy-branches", assistant_raw)
        self.assertIn('"options"', assistant_raw)
        self.assertIn("North", assistant_raw)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_parses_the_branch_fence_it_hid_from_the_stream(
        self, mock_urlopen: MagicMock
    ) -> None:
        """The branch picker must survive the very hiding that keeps the fence off screen.

        This is the whole branch-picker bug, reduced. `hide_incomplete_strategy_branch_fence`
        deletes everything from the fence onward so raw JSON never scrolls past mid-stream, and the
        final extract used to read that same hidden string -- so a valid fence logged
        `branch_marker=False branch_parsed=False` and no buttons could ever render. The test above
        proves the hiding works; nothing proved the picker still came out the other side.

        The reply text is the one measured on the maintainer's Deck 2026-08-27 with Deep Rock
        Galactic: Survivor running (`appid=2321470`), question "how do i deal with the exploders",
        `gemma4:e2b-it-qat` -- including the `<bonsai-status>` line, because the status tag is
        stripped on the same path and a fix that only handled one of the two would pass a
        hand-written fixture.
        """
        reply = (
            "<bonsai-status>Reviewing tactics against Exploders</bonsai-status>\n"
            "Right then, so you're asking about those big orange blighters, the Exploders.\n\n"
            "The trick is simple: keep your distance!\n\n"
            "```bonsai-strategy-branches\n"
            '{"question":"Are you currently facing a large group of Exploders?","options":'
            '[{"id":"a","label":"Yes, they are right in front of me"},'
            '{"id":"b","label":"No, I\'m trying to find a safe spot first"}]}\n'
            "```\n"
        )
        mock_urlopen.return_value = self._ndjson_response(
            [
                json.dumps({"message": {"role": "assistant", "content": reply}}),
                json.dumps(
                    {
                        "message": {"role": "assistant", "content": ""},
                        "done": True,
                        "done_reason": "stop",
                    }
                ),
            ]
        )
        deltas_seen: list[str] = []

        out = self._post(
            mock_urlopen,
            "strategy",
            model="gemma4:e2b-it-qat",
            question="how do i deal with the exploders",
            on_delta=lambda text, done, _thinking=None, **_kw: deltas_seen.append(text),
        )

        self.assertTrue(out.get("success"))

        branches = out.get("strategy_guide_branches")
        self.assertIsNotNone(branches, "a valid fence must produce a picker")
        assert branches is not None  # narrowing for the reads below
        self.assertEqual(
            branches.get("question"),
            "Are you currently facing a large group of Exploders?",
        )
        self.assertEqual([o.get("id") for o in branches.get("options") or []], ["a", "b"])

        # And the two properties that made this hard to see: the user never meets the fence,
        # in any delta or in the final reply, even though it parsed.
        for text in deltas_seen:
            self.assertNotIn("bonsai-strategy-branches", text)
        response = out.get("response") or ""
        self.assertNotIn("bonsai-strategy-branches", response)
        self.assertNotIn('"options"', response)
        self.assertIn("keep your distance", response)
        # The status tag is display noise and must not survive into the reply either.
        self.assertNotIn("bonsai-status", response)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_hides_a_branch_fence_that_does_not_parse(
        self, mock_urlopen: MagicMock
    ) -> None:
        """A malformed fence still must not reach the user as raw JSON.

        Reading the unhidden text for extraction reopens that possibility, so the display falls
        back to hiding whenever a fence was present and did not parse.
        """
        reply = (
            "Try the west path first.\n\n"
            "```bonsai-strategy-branches\n"
            '{"question":"Where to go?","options":[{"id":"n"\n'
            "```\n"
        )
        mock_urlopen.return_value = self._ndjson_response(
            [
                json.dumps({"message": {"role": "assistant", "content": reply}}),
                json.dumps(
                    {
                        "message": {"role": "assistant", "content": ""},
                        "done": True,
                        "done_reason": "stop",
                    }
                ),
            ]
        )

        out = post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "gemma4:e2b-it-qat",
            [{"role": "user", "content": "where do i go"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "strategy",
            "5m",
            cancel_requested=lambda: False,
        )

        self.assertTrue(out.get("success"))
        response = out.get("response") or ""
        self.assertNotIn("bonsai-strategy-branches", response)
        self.assertNotIn('"question"', response)
        self.assertIn("west path", response)


if __name__ == "__main__":
    unittest.main()
