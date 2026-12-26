"""Plan 107 lane KC: on a turn whose notes are held back, the honest sentence is the only order about
how the reply opens.

What a person sees on the Deck: asked about a boss that does not exist, the reply's first sentence
says the notes do not cover it. Since plan 105 every prompt ends with the Headline-first order ("open
the answer with one short sentence that tells the player the main thing ... keeping every detail from
the notes"), which comes after the honest sentence and asks for a different first sentence. The small
model obeys the later one: measured on this PC on 2026-11-20, a made-up Hollow Knight boss got a
headline about how to beat it in 6 answers of 6. On a held-back turn there are no notes to keep
details from, so the Headline-first order is left out of that turn and nothing else changes.

Plan 109 lane KH1: the same later order also outranked the honest sentence on a marked turn that keeps its
notes (the two scores doubt the match, no named thing). Behind its own switch the order now leaves every
turn that carries the honest sentence; the notes on such a turn are not touched.

The prompt builder and its stand-in notes are the honest-opening test's.
"""

import unittest
from unittest.mock import patch

from test_ollama_prompts_honest_unknown import _FLAGGED, _FLAGGED_AND_NAMED, _PLAIN_CARD, _build, _switch

from backend.prompts import ollama_prompts, reply_style_blocks
from backend.prompts.ollama_prompts import HONEST_UNKNOWN_WORDINGS
from spoiler_default_tier_matrix import build_prompt, prompt_cases

_HEADLINE = "HEADLINE FIRST:"
_GAP = HONEST_UNKNOWN_WORDINGS["g"]


def _held_back(on: bool):
    return patch.object(ollama_prompts, "NOTES_LEFT_OUT_ON", on)


def _every_marked_turn(on: bool):
    return patch.object(ollama_prompts, "HEADLINE_ASIDE_ON_EVERY_MARKED_TURN", on)


class HeldBackTurnOpeningTests(unittest.TestCase):
    def setUp(self):
        # The hold-back tests read the headline order's rule as plan 107 left it; the plan 109 switch has its own
        # tests below, which turn it on inside the test.
        for target in (
            patch.object(reply_style_blocks, "HEADLINE_FIRST_ON", True),
            _switch(True, "g"),
            _every_marked_turn(False),
        ):
            target.start()
            self.addCleanup(target.stop)

    def test_a_held_back_turn_carries_the_honest_sentence_and_no_headline_order(self):
        for mode in ("strategy", "expert"):
            with self.subTest(mode=mode), _held_back(True):
                # Held back: the AI is sent no notes block.
                text = _build("", ask_mode=mode, turn_flags=_FLAGGED_AND_NAMED)
                self.assertIn(_GAP, text)
                self.assertNotIn(_HEADLINE, text)

    def test_leaving_the_order_out_is_the_only_difference(self):
        with _held_back(True):
            held = _build("", turn_flags=_FLAGGED_AND_NAMED)
        with _held_back(False):
            kept = _build("", turn_flags=_FLAGGED_AND_NAMED)
        self.assertIn(_HEADLINE, kept)
        self.assertEqual(held, kept.replace(f"\n\n{reply_style_blocks.HEADLINE_FIRST_LINE}\n", ""))

    def test_the_hold_back_switch_changes_nothing_on_a_turn_only_the_scores_doubt(self):
        # Its notes stay with the AI, and they may be the right ones: the hold-back switch leaves its prompt alone.
        with _every_marked_turn(False), _held_back(True):
            on = _build(_PLAIN_CARD, turn_flags=_FLAGGED)
        with _every_marked_turn(False), _held_back(False):
            off = _build(_PLAIN_CARD, turn_flags=_FLAGGED)
        self.assertIn(_HEADLINE, on)
        self.assertEqual(on, off)

    def test_a_turn_only_the_scores_doubt_loses_the_headline_order_when_the_every_marked_turn_switch_is_on(self):
        # Plan 109 lane KH1: the honest sentence is on this prompt, so the later Headline-first order must not
        # outrank it. The notes stay in the prompt; only the one order leaves.
        with _held_back(True), _every_marked_turn(True):
            text = _build(_PLAIN_CARD, turn_flags=_FLAGGED)
        self.assertIn(_GAP, text)
        self.assertIn("Some tactics text here.", text)
        self.assertNotIn(_HEADLINE, text)

    def test_the_every_marked_turn_switch_removes_only_the_headline_order_from_a_scores_only_turn(self):
        with _every_marked_turn(True):
            aside = _build(_PLAIN_CARD, turn_flags=_FLAGGED)
        with _every_marked_turn(False):
            kept = _build(_PLAIN_CARD, turn_flags=_FLAGGED)
        self.assertIn(_HEADLINE, kept)
        self.assertEqual(aside, kept.replace(f"\n\n{reply_style_blocks.HEADLINE_FIRST_LINE}\n", ""))

    def test_with_the_every_marked_turn_switch_off_a_scores_only_turn_keeps_the_headline_order(self):
        with _every_marked_turn(False):
            self.assertIn(_HEADLINE, _build(_PLAIN_CARD, turn_flags=_FLAGGED))

    def test_a_turn_the_plugin_does_not_mark_keeps_the_headline_order_whatever_the_switch_says(self):
        for on in (True, False):
            with self.subTest(on=on), _every_marked_turn(on):
                self.assertIn(_HEADLINE, _build(_PLAIN_CARD))

    def test_with_the_honest_sentence_off_a_marked_turn_keeps_the_headline_order(self):
        # No honest sentence on the turn means nothing for the headline to outrank.
        with _switch(False, "g"), _every_marked_turn(True):
            self.assertIn(_HEADLINE, _build(_PLAIN_CARD, turn_flags=_FLAGGED))

    def test_with_the_hold_back_switch_off_a_named_turn_keeps_the_headline_order(self):
        with _held_back(False):
            self.assertIn(_HEADLINE, _build(_PLAIN_CARD, turn_flags=_FLAGGED_AND_NAMED))

    def test_every_saved_fingerprint_reads_the_same_with_the_hold_back_switch_on(self):
        # A turn the plugin does not mark is byte for byte what it was, whatever the switch says.
        for name, kw in prompt_cases():
            with self.subTest(case=name):
                with _held_back(False):
                    before = build_prompt(**kw)
                with _held_back(True):
                    self.assertEqual(build_prompt(**kw), before)


class HeadlineStepsAsideOnEveryMarkedTurnStaysOnTests(unittest.TestCase):
    """Plan 109 lane KH1, pinned the way the other prompt switches are: nothing here patches the new switch."""

    def test_the_switch_is_on(self):
        self.assertTrue(ollama_prompts.HEADLINE_ASIDE_ON_EVERY_MARKED_TURN)

    def test_a_scores_only_marked_turn_has_no_headline_order_in_each_of_the_nine_saved_cases(self):
        # Marked by the two scores alone, so the notes stay; with the switch as shipped, the one order leaves.
        with patch.object(reply_style_blocks, "HEADLINE_FIRST_ON", True), _switch(True, "g"):
            for name, kw in prompt_cases():
                with self.subTest(case=name):
                    self.assertIn(_HEADLINE, build_prompt(**kw))
                    marked = build_prompt(turn_flags=_FLAGGED, **kw)
                    self.assertIn(_GAP, marked)
                    self.assertNotIn(_HEADLINE, marked)


if __name__ == "__main__":
    unittest.main()
