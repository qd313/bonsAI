"""Tests for ``<bonsai-status>`` stream tag extraction and the summing-up line."""

import unittest

from backend.answer.bonsai_stream_tags import (
    extract_bonsai_status,
    partial_stream_has_content,
    sanitize_thinking_summary,
    summing_up_line,
)


class BonsaiStreamTagsTests(unittest.TestCase):
    def test_extract_and_strip(self):
        raw = "<bonsai-status>Checking GPU</bonsai-status>\n\nHello there."
        summary, stripped = extract_bonsai_status(raw)
        self.assertEqual(summary, "Checking GPU")
        self.assertEqual(stripped, "Hello there.")

    def test_extract_strips_lazy_yeah_opener(self):
        raw = "<bonsai-status>Yeah, checking GPU</bonsai-status>\n\nHello."
        summary, stripped = extract_bonsai_status(raw)
        self.assertEqual(summary, "checking GPU")
        self.assertEqual(stripped, "Hello.")

    def test_sanitize_thinking_summary_strips_yeah_variants(self):
        self.assertEqual(sanitize_thinking_summary("Yeah, on it"), "on it")
        self.assertEqual(sanitize_thinking_summary("Yeah — another crisis"), "another crisis")
        self.assertEqual(sanitize_thinking_summary("Fine. Sure. Working"), "Working")

    def test_sanitize_thinking_summary_parity(self):
        """Same table as composeThinkingBlurb.test.ts.

        Both sanitizers run on the same string in series — Python on the model tag, TS again on
        the polled result — so a divergence does not merely differ, it blanks the thinking line.
        """
        self.assertEqual(sanitize_thinking_summary("Sure."), "Sure.")
        self.assertEqual(sanitize_thinking_summary("Yeah"), "Yeah")
        self.assertEqual(sanitize_thinking_summary("Fine. Sure."), "Fine. Sure.")
        self.assertEqual(sanitize_thinking_summary(""), "")
        self.assertEqual(sanitize_thinking_summary("   "), "")

    def test_sanitize_thinking_summary_is_idempotent(self):
        for text in ("Sure.", "Yeah, checking GPU", "Fine. Sure. Working", "Working"):
            once = sanitize_thinking_summary(text)
            self.assertEqual(sanitize_thinking_summary(once), once)
            self.assertNotEqual(once, "")

    def test_no_tag_passthrough(self):
        raw = "Plain answer."
        summary, stripped = extract_bonsai_status(raw)
        self.assertIsNone(summary)
        self.assertEqual(stripped, raw)

    def test_incomplete_tag_hidden_from_visible(self):
        raw = "<bonsai-status>Checking GPU"
        summary, stripped = extract_bonsai_status(raw)
        self.assertIsNone(summary)
        self.assertEqual(stripped, "")

    def test_partial_open_prefix_hidden(self):
        """Streaming tokens like '<bons' must not leak into the reply bubble."""
        summary, stripped = extract_bonsai_status("<bons")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "")
        summary, stripped = extract_bonsai_status("Hi\n<bonsai-stat")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "Hi")

    def test_bare_trailing_angle_bracket_hidden(self):
        """Deck 2026-08-04: Stop within the first second kept a one-character '<' as the answer.

        `<bons` was already hidden but a lone `<` was not, so the very first streamed token of a
        status tag leaked — into the live bubble for one frame, and permanently into the reply if
        the user pressed Stop on that frame.
        """
        summary, stripped = extract_bonsai_status("<")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "")

        summary, stripped = extract_bonsai_status("Here is the answer so far <")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "Here is the answer so far")

    def test_real_less_than_in_prose_is_kept(self):
        """The guard that makes hiding a bare '<' safe: anything after it that is not the opener."""
        for raw in (
            "set it if a < b",
            "use a value < 60 for battery",
            "compare x <= y",
            "a < b and c < d",
        ):
            summary, stripped = extract_bonsai_status(raw)
            self.assertIsNone(summary, raw)
            self.assertEqual(stripped, raw, raw)

    def test_hidden_bracket_returns_once_the_next_token_diverges(self):
        """Streaming a real '<': hidden for one token, then back. No content is lost."""
        self.assertEqual(extract_bonsai_status("if a <")[1], "if a")
        self.assertEqual(extract_bonsai_status("if a < ")[1], "if a <")
        self.assertEqual(extract_bonsai_status("if a < b")[1], "if a < b")

    def test_partial_stream_has_content_rejects_markup_debris(self):
        """Deck 2026-08-04: an early Stop kept '<', then '```', as the whole answer."""
        for debris in ("", "   ", "<", "```", "```\n", "- ", "**", "#", "\n\n", "<<<", "|"):
            self.assertFalse(partial_stream_has_content(debris), repr(debris))
        self.assertFalse(partial_stream_has_content(None))

    def test_partial_stream_has_content_keeps_short_real_answers(self):
        """No minimum length: '42' and 'Yes' are complete answers to plenty of questions."""
        for real in ("42", "Yes", "a", "```python\nx = 1", "Here is the answer so far"):
            self.assertTrue(partial_stream_has_content(real), repr(real))

    def test_broken_open_prefix_with_prose_hidden(self):
        """Deck: model emits '<bons you're asking…' then corrects once the tag completes."""
        summary, stripped = extract_bonsai_status("<bons you're asking about settings")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "")
        summary, stripped = extract_bonsai_status("Hi\n<bons you're asking")
        self.assertIsNone(summary)
        self.assertEqual(stripped, "Hi")

    def test_extract_strips_multiple_status_tags_and_reports_the_latest(self):
        """The newest complete tag wins; every tag is still stripped from the reply body.

        This used to return "One". Keeping the first meant the thinking line froze as soon as the
        opening tag closed and stayed frozen for the rest of the generation.
        """
        raw = "<bonsai-status>One</bonsai-status>\n\nBody\n\n<bonsai-status>Two</bonsai-status>\n\nTail."
        summary, stripped = extract_bonsai_status(raw)
        self.assertEqual(summary, "Two")
        self.assertEqual(stripped, "Body\n\nTail.")

    def test_incomplete_later_tag_does_not_replace_the_live_summary(self):
        """A half-arrived tag must not flicker onto the line -- the previous one stays up."""
        settled = "<bonsai-status>One</bonsai-status>\n\nBody"
        mid_tag = settled + "\n\n<bonsai-status>Tw"
        self.assertEqual(extract_bonsai_status(settled)[0], "One")
        self.assertEqual(extract_bonsai_status(mid_tag)[0], "One")
        # ...and the partial markup is hidden from the reply body while it arrives.
        self.assertEqual(extract_bonsai_status(mid_tag)[1], "Body")

    def test_summary_advances_delta_by_delta_over_a_stream(self):
        """Replays a stream the way ollama_service does: re-extract from the full joined text."""
        deltas = [
            "<bonsai-status>Reading the logs</bonsai-status>",
            "\n\nFirst part of the answer.",
            "\n\n<bonsai-status>Now checking your settings</bonsai-status>",
            "\n\nSecond part.",
        ]
        seen: list[str] = []
        joined = ""
        for delta in deltas:
            joined += delta
            summary, _ = extract_bonsai_status(joined)
            if summary:
                seen.append(summary)
        self.assertEqual(seen[0], "Reading the logs")
        self.assertEqual(seen[-1], "Now checking your settings")
        self.assertEqual(
            extract_bonsai_status(joined)[1],
            "First part of the answer.\n\nSecond part.",
        )

    def test_summing_up_line_appends_whole_seconds(self):
        """Plan 68 step 4: the wait line while the chat sums itself up counts up in whole
        seconds, in the exact words the drawing shows -- "Summing up the chat so far · 12 s"."""
        self.assertEqual(summing_up_line(12.4), "Summing up the chat so far · 12 s")
        self.assertEqual(summing_up_line(0), "Summing up the chat so far · 0 s")
        self.assertEqual(summing_up_line(0.9), "Summing up the chat so far · 0 s")

    def test_summing_up_line_never_shows_a_negative_count(self):
        self.assertEqual(summing_up_line(-3), "Summing up the chat so far · 0 s")

if __name__ == "__main__":
    unittest.main()
