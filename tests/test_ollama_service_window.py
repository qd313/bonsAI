"""Title: Ollama service tests, the context window the answer asks for

Purpose: Checks the window the server is asked for and how the reply budget shrinks to fit.
Used for: the window request and the reply-budget clamp in post_ollama_chat (backend/ask/ollama_service.py).
Does not: Run Ollama; the server and its answers are fakes. Shared stand-ins are in tests/ollama_service_support.py.
"""

import json
import unittest
from unittest.mock import MagicMock, patch

from backend.ask.ollama_ask_budgets import (
    ASK_VISIBLE_NUM_PREDICT,
)
from backend.ask.ollama_service import (
    post_ollama_chat,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServiceWindowTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the context window the answer asks the server for, and how the reply budget shrinks to fit it."""

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_choose_window_asks_the_server_for_room_instead_of_taking_its_default(
        self, mock_urlopen: MagicMock
    ) -> None:
        """The Deck's server loads the model with 4,096 while the model itself holds 131,072.
        With ``choose_window`` on, the plugin says how much room it needs on the wire.

        Measured 2026-09-20: four times the room costs 0.6 GB of memory, nothing in answer speed
        (21.7 tokens a second at every size, with a game running) and nothing in frame rate.
        """
        from backend.ollama.token_accounting_service import (
            PREFERRED_WINDOW_TOKENS,
            reset_token_accounting,
        )

        reset_token_accounting()
        self.addCleanup(reset_token_accounting)

        def _route(req, *_a, **_k):
            url = req.full_url if hasattr(req, "full_url") else str(req)
            if url.endswith("/api/ps"):
                return self._json_response({"models": [{"name": "m:test", "context_length": 4096}]})
            if url.endswith("/api/tags"):
                return self._json_response(
                    {"models": [{"name": "m:test", "details": {"context_length": 131072}}]}
                )
            return self._ndjson_response(
                ['{"message":{"role":"assistant","content":"ok"},"done":true,"done_reason":"stop"}']
            )

        mock_urlopen.side_effect = _route
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "m:test",
            [{"role": "user", "content": "short question"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
            choose_window=True,
        )
        chat_bodies = [
            json.loads(c[0][0].data.decode("utf-8"))
            for c in mock_urlopen.call_args_list
            if getattr(c[0][0], "data", None)
        ]
        self.assertEqual(len(chat_bodies), 1)
        self.assertEqual(chat_bodies[0]["options"]["num_ctx"], PREFERRED_WINDOW_TOKENS)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_without_choose_window_no_size_is_sent_at_all(self, mock_urlopen: MagicMock) -> None:
        """Saying nothing leaves the server doing exactly what it would have done. Sending a
        size at a server we have not looked at could reload its model for no reason."""
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"ok"},"done":true,"done_reason":"stop"}']
        )
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "m:test",
            [{"role": "user", "content": "short question"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
        )
        body = json.loads(mock_urlopen.call_args[0][0].data.decode("utf-8"))
        self.assertNotIn("num_ctx", body["options"])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_a_soft_continue_asks_for_the_very_same_room(self, mock_urlopen: MagicMock) -> None:
        """A DIFFERENT size makes the server reload the model -- measured 5.7 to 8.1 seconds idle
        and 10 to 16 with a game running. A soft continue is a second request inside one answer,
        so if it varied the size the person would wait through a reload mid-reply."""
        from backend.ollama.token_accounting_service import reset_token_accounting

        reset_token_accounting()
        self.addCleanup(reset_token_accounting)
        replies = [
            ['{"message":{"role":"assistant","content":"part one"},"done":true,"done_reason":"length"}'],
            ['{"message":{"role":"assistant","content":" part two"},"done":true,"done_reason":"stop"}'],
        ]

        def _route(req, *_a, **_k):
            url = req.full_url if hasattr(req, "full_url") else str(req)
            if url.endswith("/api/ps"):
                return self._json_response({"models": [{"name": "m:test", "context_length": 4096}]})
            if url.endswith("/api/tags"):
                return self._json_response(
                    {"models": [{"name": "m:test", "details": {"context_length": 131072}}]}
                )
            return self._ndjson_response(replies.pop(0) if replies else replies_last)

        replies_last = ['{"message":{"role":"assistant","content":""},"done":true,"done_reason":"stop"}']
        mock_urlopen.side_effect = _route
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "m:test",
            [{"role": "user", "content": "a question"}],
            60,
            [],
            [],
            [],
            [],
            MagicMock(),
            "speed",
            "5m",
            cancel_requested=lambda: False,
            choose_window=True,
        )
        sizes = [
            json.loads(c[0][0].data.decode("utf-8"))["options"].get("num_ctx")
            for c in mock_urlopen.call_args_list
            if getattr(c[0][0], "data", None)
        ]
        self.assertGreaterEqual(len(sizes), 2)
        self.assertEqual(len(set(sizes)), 1, f"the size changed between requests: {sizes}")

    def test_prompt_window_warning_fires_only_when_prompt_plus_reply_would_not_fit(self):
        """D46: the Deck runs a 4,096-token window and nothing sets num_ctx; an overlong prompt
        loses its start silently. The POST site now logs a warning instead of saying nothing.

        Re-measured on the Deck 2026-09-20: the loss is a cliff, not a slope. 4,220 tokens into a
        4,096-token window delivered 2,051 of them, and so did 19,620. The warning has to say
        that, because "over by ~124" reads like a small problem and it is not one."""
        from backend.ask.ollama_service import (
            ASSUMED_CONTEXT_WINDOW_TOKENS,
            estimate_prompt_tokens,
            prompt_window_warning,
        )

        small = [{"role": "system", "content": "x" * 3500}, {"role": "user", "content": "how do i beat the boss"}]
        self.assertLess(estimate_prompt_tokens(small), 1100)
        self.assertIsNone(prompt_window_warning(small, 800))

        # ~96 KiB of attached logs, the old cap: about 28,000 tokens.
        huge = [{"role": "system", "content": "e" * (96 * 1024)}, {"role": "user", "content": "it crashes"}]
        warning = prompt_window_warning(huge, 800)
        self.assertIsNotNone(warning)
        self.assertIn(str(ASSUMED_CONTEXT_WINDOW_TOKENS), warning)
        # Names the part that is lost, and how little survives however far over it goes.
        self.assertIn("START", warning)
        self.assertIn("2048 tokens survive", warning)

        # The reply budget counts too: a prompt that fits alone can still overflow with num_predict.
        edge = [{"role": "system", "content": "x" * int(3.5 * 3500)}]
        self.assertIsNone(prompt_window_warning(edge, 500))
        self.assertIsNotNone(prompt_window_warning(edge, 800))
        self.assertEqual(ASSUMED_CONTEXT_WINDOW_TOKENS, 4096)

    def test_clamp_num_predict_to_window_leaves_a_fitting_prompt_untouched(self):
        """D46 follow-up: a prompt that already fits gets its num_predict back unchanged."""
        from backend.ask.ollama_service import clamp_num_predict_to_window

        messages = [{"role": "system", "content": "x" * 3500}, {"role": "user", "content": "q"}]
        self.assertEqual(clamp_num_predict_to_window(messages, 800, 0), 800)
        self.assertEqual(clamp_num_predict_to_window(messages, 1600, 512), 1600 + 512)

    def test_clamp_num_predict_to_window_shrinks_visible_keeps_thinking_whole(self):
        """A ~2,800-token Strategy prompt with thinking medium (visible 1600 + thinking 512 =
        2112) overflows the 4,096 window by 816. The clamp must take that 816 out of the visible
        share only — thinking stays the full 512 the setting promised."""
        from backend.ask.ollama_service import clamp_num_predict_to_window

        messages = [{"role": "system", "content": "x" * int(2800 * 3.5)}]
        clamped = clamp_num_predict_to_window(messages, 1600, 512)
        self.assertEqual(clamped, 784 + 512)  # room = 4096 - 2800 - 512

    def test_clamp_num_predict_to_window_never_goes_below_the_visible_floor(self):
        """A prompt so large even the 600-token visible floor cannot make it fit still gets the
        floor — a short reply beats no reply, and the caller's warning still fires."""
        from backend.ask.ollama_service import clamp_num_predict_to_window

        messages = [{"role": "system", "content": "x" * int(4000 * 3.5)}]
        clamped = clamp_num_predict_to_window(messages, 1600, 512)
        self.assertEqual(clamped, 600 + 512)

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_fitting_prompt_sends_unclamped_num_predict(
        self, mock_urlopen: MagicMock
    ) -> None:
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"ok"},"done":true}']
        )
        logger = MagicMock()
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            [{"role": "user", "content": "short question"}],
            60,
            [],
            [],
            [],
            [],
            logger,
            "speed",
            "5m",
            cancel_requested=lambda: False,
        )
        body = json.loads(mock_urlopen.call_args[0][0].data.decode("utf-8"))
        self.assertEqual(body["options"]["num_predict"], ASK_VISIBLE_NUM_PREDICT["speed"])
        clamp_lines = [c for c in logger.warning.call_args_list if "clamping num_predict" in str(c)]
        self.assertEqual(clamp_lines, [])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_overlong_strategy_prompt_shrinks_visible_keeps_thinking(
        self, mock_urlopen: MagicMock
    ) -> None:
        """The exact bug shape: Strategy + thinking medium (visible 1600 + thinking 512 = 2112)
        on a ~2,800-token prompt would drop the identity/rules/cards silently. The clamp instead
        sends a smaller visible budget that fits, keeping the full thinking budget."""
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"ok"},"done":true}']
        )
        logger = MagicMock()
        messages = [{"role": "system", "content": "x" * int(2800 * 3.5)}, {"role": "user", "content": "q"}]
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            messages,
            60,
            [],
            [],
            [],
            [],
            logger,
            "strategy",
            "5m",
            cancel_requested=lambda: False,
            think_effort="medium",
        )
        body = json.loads(mock_urlopen.call_args[0][0].data.decode("utf-8"))
        # 783, not the 784 this asserted until 2026-09-20. The prompt is 9,801 characters -- the
        # 9,800 of padding plus the one-character question -- which is 2,800.3 tokens. That used
        # to be rounded DOWN to 2,800, which is the wrong direction next to a cliff: a token
        # under-counted is a token over the edge, and going over costs half of everything sent.
        # It is rounded up now, so one token comes off the visible reply instead.
        self.assertEqual(body["options"]["num_predict"], 783 + 512)
        self.assertTrue(body["think"])
        clamp_lines = [c for c in logger.warning.call_args_list if "clamping num_predict" in str(c)]
        self.assertEqual(len(clamp_lines), 1)
        self.assertIn("2112", str(clamp_lines[0]))
        self.assertIn(str(783 + 512), str(clamp_lines[0]))
        window_lines = [c for c in logger.warning.call_args_list if "exceeds the" in str(c)]
        self.assertEqual(window_lines, [])

    @patch("backend.ask.ollama_service.urllib.request.urlopen")
    def test_post_ollama_chat_past_the_floor_sends_floor_and_still_warns(
        self, mock_urlopen: MagicMock
    ) -> None:
        """Even the 600-token visible floor cannot rescue this one — it still sends the floor
        (a short reply beats none) and the D46 warning still fires, since nothing else can be
        trimmed from here."""
        mock_urlopen.return_value = self._ndjson_response(
            ['{"message":{"role":"assistant","content":"ok"},"done":true}']
        )
        logger = MagicMock()
        messages = [{"role": "system", "content": "x" * int(4000 * 3.5)}]
        post_ollama_chat(
            "http://127.0.0.1:11434/api/chat",
            "vision:test",
            messages,
            60,
            [],
            [],
            [],
            [],
            logger,
            "strategy",
            "5m",
            cancel_requested=lambda: False,
            think_effort="medium",
        )
        body = json.loads(mock_urlopen.call_args[0][0].data.decode("utf-8"))
        self.assertEqual(body["options"]["num_predict"], 600 + 512)
        clamp_lines = [c for c in logger.warning.call_args_list if "clamping num_predict" in str(c)]
        self.assertEqual(len(clamp_lines), 1)
        window_lines = [c for c in logger.warning.call_args_list if "exceeds the" in str(c)]
        self.assertEqual(len(window_lines), 1)


if __name__ == "__main__":
    unittest.main()
