"""Title: Ollama service tests, the strategy spoiler policy block

Purpose: Checks when the fence stays, relaxes or is replaced.
Used for: _strategy_spoiler_policy_block in backend/prompts/ollama_prompts.py, and the consent phrases it reads.
Does not: Call Ollama; only the text of the block is checked. Shared stand-ins are in tests/ollama_service_support.py.
"""

import unittest

from backend.ask.ollama_service import (
    user_consents_strategy_spoilers,
)
from backend.prompts.ollama_prompts import (
    _strategy_spoiler_policy_block,
    extract_strategy_asked_entity,
    kb_text_covers_asked_entity,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServiceSpoilerPolicyTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the strategy spoiler policy block: when the fence stays, relaxes or is replaced."""

    def test_user_consents_strategy_spoilers_phrases(self):
        self.assertTrue(user_consents_strategy_spoilers("full spoilers please"))
        self.assertTrue(user_consents_strategy_spoilers("Spoilers are okay"))
        self.assertFalse(user_consents_strategy_spoilers("no spoilers please"))

    def test_extract_strategy_asked_entity_beat_boss(self):
        self.assertEqual(
            extract_strategy_asked_entity("How do I beat Glyphid Dreadnought?"),
            "Glyphid Dreadnought",
        )

    def test_kb_text_covers_asked_entity(self):
        kb = "## Glyphid Dreadnought\nFocus fire the glowing weak points."
        self.assertTrue(kb_text_covers_asked_entity(kb, "Glyphid Dreadnought"))

    def test_strategy_spoiler_policy_low_risk_genre_skips_fence_for_named_boss(self):
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Glyphid Dreadnought",
            kb_entity_match=False,
            app_id="2321470",
        )
        self.assertIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertIn("Glyphid Dreadnought", block)
        self.assertIn("do NOT wrap routine boss/enemy guidance", block)

    def test_strategy_spoiler_policy_low_risk_genre_with_no_entity_still_forbids_fencing(self):
        """The branch reached when extraction names nothing on a low-risk title.

        Confirmed on device 2026-08-22: this was the one branch of the three with no explicit
        "do not fence" instruction, and it fired for exactly the questions whose entity
        extraction missed (e.g. "how do i deal with the exploders" before that gap was closed).
        """
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="2321470",
        )
        self.assertIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertIn("Do NOT wrap routine boss/enemy guidance", block)

    def test_strategy_spoiler_policy_story_game_keeps_default_fence(self):
        """No named entity on a story title — the conservative default has to survive intact."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="1145360",
        )
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertNotIn("NAMED-ENTITY CONSENT", block)
        self.assertIn("```bonsai-spoiler", block)
        self.assertIn("late-game boss names", block)

    def test_strategy_spoiler_policy_low_risk_title_replaces_fence_format_sentences(self):
        """Measured 2026-09-02 (kb-answer-eval fence-subtractive): the placement rule made the
        model fence a harmless opening line on every sample for Left 4 Dead 2. On a low-risk
        title the two fence-format sentences are replaced by one plain "do not fence" line."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="550",
        )
        self.assertIn("Do not use ```bonsai-spoiler fences in this reply", block)
        self.assertNotIn("Put unavoidably spoilery detail", block)
        self.assertNotIn("must appear **above**", block)
        self.assertIn("LOW-SPOILER-RISK CONTEXT", block)

    def test_strategy_spoiler_policy_named_entity_on_story_title_replaces_fence_format_sentences(self):
        """Same measurement, story title: the thing the user named is never fenced, and the only
        fence still allowed is for a story event they did not ask about."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Theseus and Asterius",
            kb_entity_match=True,
            app_id="1145360",
        )
        self.assertIn("Do not put anything about “Theseus and Asterius” inside a ```bonsai-spoiler fence", block)
        self.assertIn("place it above the branch fence", block)
        self.assertNotIn("Put unavoidably spoilery detail", block)
        self.assertNotIn("must appear **above**", block)
        self.assertIn("NAMED-ENTITY CONSENT", block)
        # The compact constitution (Speed/Expert) has no branch fence to place anything above.
        compact = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Theseus and Asterius",
            kb_entity_match=True,
            app_id="1145360",
            include_strategy_ui_fences=False,
        )
        self.assertNotIn("branch fence", compact)
        self.assertIn("Do not put anything about “Theseus and Asterius”", compact)

    def test_strategy_spoiler_policy_story_title_no_entity_keeps_fence_format_sentences(self):
        """The subtraction is scoped: a story title with nothing named keeps both original
        sentences, because that is the arm that protected 8 of 9 ending questions."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="1091500",
        )
        self.assertIn("Put unavoidably spoilery detail only inside ```bonsai-spoiler", block)
        self.assertIn("must appear **above**", block)
        self.assertNotIn("Do not use ```bonsai-spoiler fences", block)

    def test_strategy_spoiler_policy_low_risk_app_id_without_corpus_signals(self):
        """AppID alone must carry the signal: lookup_game_genres is empty with no KB corpus."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Glyphid Dreadnought",
            kb_entity_match=False,
            app_id="2321470",
        )
        self.assertIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertIn("Glyphid Dreadnought", block)

    def test_strategy_spoiler_policy_low_risk_drops_boss_name_prohibition(self):
        """The addendum must REPLACE the boss-name clause, not argue with it in the same block."""
        low = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Glyphid Dreadnought",
            kb_entity_match=False,
            app_id="2321470",
        )
        self.assertNotIn("late-game boss names", low)
        self.assertIn("LOW-SPOILER-RISK CONTEXT", low)
        # Story spoilers stay off-limits — only the boss-name clause is subtracted.
        self.assertIn("story endings", low)
        self.assertIn("major twists", low)

    def test_strategy_spoiler_policy_without_low_risk_keeps_boss_name_prohibition(self):
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="413150",
        )
        self.assertIn("late-game boss names", block)

    def test_strategy_spoiler_policy_named_entity_alone_fires_on_story_title(self):
        """spoiler-constitution rule 7: naming the boss is consent-in-fact for that boss.

        Required ship-gate case from 04-strategy-spoiler-false-positive.md §7: empty genres,
        no KB, no allowlisted AppID — the named entity alone has to carry the signal.
        """
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Megaera",
            kb_entity_match=False,
            app_id="1145360",  # Hades — narrative roguelike
        )
        self.assertIn("NAMED-ENTITY CONSENT", block)
        self.assertIn("Megaera", block)

    def test_strategy_spoiler_policy_named_entity_does_not_relax_the_rest(self):
        """The genre over-relax guard: consent is scoped to the named thing, nothing else."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="Megaera",
            kb_entity_match=False,
            app_id="1145360",
        )
        # Not the title-level wording — that would license every other Hades boss.
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertIn("keeps the default spoiler treatment", block)
        # The boss prohibition stays, carved out for the named entity only.
        self.assertIn("late-game boss names other than", block)

    def test_strategy_spoiler_policy_low_risk_followup_drops_boss_clause(self):
        low = _strategy_spoiler_policy_block(
            False,
            True,
            asked_entity="Glyphid Dreadnought",
            kb_entity_match=False,
            app_id="2321470",
        )
        self.assertNotIn("boss spoilers", low)
        self.assertIn("story endings", low)

    def test_strategy_spoiler_policy_narrative_app_id_without_entity_stays_fenced(self):
        """An unnamed ask on OoT gets neither arm — no AppID entry, no genres, no entity."""
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="413150",
        )
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertNotIn("NAMED-ENTITY CONSENT", block)
        self.assertIn("```bonsai-spoiler", block)

    def test_strategy_spoiler_policy_hades_without_entity_stays_conservative(self):
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=False,
            app_id="1145360",
        )
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertIn("late-game boss names", block)

    def test_strategy_spoiler_policy_kb_entity_match_does_not_title_relax(self):
        block = _strategy_spoiler_policy_block(
            False,
            False,
            asked_entity="",
            kb_entity_match=True,
            app_id="1145360",
        )
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", block)
        self.assertNotIn("NAMED-ENTITY CONSENT", block)


if __name__ == "__main__":
    unittest.main()
