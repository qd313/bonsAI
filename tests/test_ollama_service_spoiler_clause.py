"""Title: Ollama service tests, the spoiler lines of the system prompt

Purpose: Checks the player's consent, the library clause and the citation fence.
Used for: the spoiler consent and the library clause in build_system_prompt (backend/ask/ollama_service.py).
Does not: Call Ollama; the prompt is only built, never sent. Shared stand-ins are in tests/ollama_service_support.py.
"""

import unittest

from backend.ask.ollama_service import (
    build_system_prompt,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServiceSpoilerClauseTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the spoiler lines of the system prompt: the player's consent, the library clause and the citation fence."""

    def test_build_system_prompt_strategy_spoiler_consent_opt_in(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Stuck",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
            strategy_spoiler_consent=True,
        )
        self.assertIn("STRATEGY SPOILER POLICY (user opted in)", prompt)
        self.assertNotIn("STRATEGY SPOILER POLICY (default)", prompt)

    def _strategy_prompt_with_kb(self, app_id: str, asked_entity: str = "") -> str:
        """Strategy prompt carrying attached KB cards, which is what gates the KB spoiler clause."""
        return build_system_prompt(
            question="Where do I go next?",
            app_id=app_id,
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="strategy",
            early_context_suffix="--- Local knowledge base ---\nFocus the weak points.",
            strategy_spoiler_asked_entity=asked_entity,
        )

    def test_build_system_prompt_low_risk_drops_kb_spoiler_clause(self):
        """The KB clause fires only when cards attach — exactly where over-fencing is worst."""
        prompt = self._strategy_prompt_with_kb("2321470")
        self.assertIn("KNOWLEDGE BASE (offline corpus)", prompt)
        self.assertNotIn("Put spoilery walkthrough detail inside", prompt)

    def test_build_system_prompt_named_entity_drops_kb_spoiler_clause(self):
        prompt = self._strategy_prompt_with_kb("413150", asked_entity="King Dodongo")
        self.assertNotIn("Put spoilery walkthrough detail inside", prompt)

    def test_build_system_prompt_narrative_game_keeps_kb_spoiler_clause(self):
        prompt = self._strategy_prompt_with_kb("413150")
        self.assertIn("Put spoilery walkthrough detail inside", prompt)

    # Gap 3 (plan 54): a game recognised only from the question (nothing running, no app_id/
    # app_name) still gets the relaxed prompt when the chip's own resolved profile says
    # low_narrative — one argument, reusing the profile already computed for the chip.
    def test_build_system_prompt_low_risk_title_profile_relaxes_with_nothing_running(self):
        prompt = build_system_prompt(
            question="what class should I play",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="strategy",
            early_context_suffix="--- Local knowledge base ---\nSurvivor class notes.",
            strategy_title_profile="low_narrative",
        )
        self.assertIn("LOW-SPOILER-RISK CONTEXT", prompt)
        self.assertNotIn("Put spoilery walkthrough detail inside", prompt)

    def test_build_system_prompt_protect_progression_title_profile_does_not_relax(self):
        prompt = build_system_prompt(
            question="what should I do next",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="strategy",
            early_context_suffix="--- Local knowledge base ---\nStory notes.",
            strategy_title_profile="protect_progression",
        )
        self.assertNotIn("LOW-SPOILER-RISK CONTEXT", prompt)
        self.assertIn("Put spoilery walkthrough detail inside", prompt)

    def test_build_system_prompt_title_profile_never_changes_the_game_line(self):
        """The wording still must not claim a game is running when nothing is -- only the
        spoiler policy relaxes, never the identity block naming the game."""
        kwargs = dict(
            question="what class should I play",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lambda _app_id: "",
            lookup_screenshot_vdf_metadata=lambda _path: {},
            ask_mode="strategy",
        )
        baseline = build_system_prompt(**kwargs)
        relaxed = build_system_prompt(**kwargs, strategy_title_profile="low_narrative")
        game_line_end = baseline.index("\n\n")
        self.assertEqual(baseline[:game_line_end], relaxed[:game_line_end])

    def test_build_system_prompt_kb_clause_drops_citation_fence_instruction(self):
        """The citation fence was obeyed once in 89 recorded asks and nothing reads it — gone.

        The grounding instruction itself stays; only the fence-wrapping ask is removed."""
        prompt = self._strategy_prompt_with_kb("2321470")
        self.assertIn(
            "Ground answers in the attached strategy/compat cards when relevant.", prompt
        )
        self.assertNotIn("bonsai-cite", prompt)
        self.assertNotIn("trust tier", prompt)

    def test_build_system_prompt_thin_context_drops_citation_fence_offer(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Anything I should know?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("LIMITED CONTEXT", prompt)
        self.assertNotIn("bonsai-cite", prompt)

    def test_build_system_prompt_reply_verbosity_fence_list_drops_citation_fence(self):
        lookup_app_name, lookup_vdf = self._verbosity_lookup_helpers()
        prompt = build_system_prompt(
            question="Quick tip?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            reply_verbosity="caveman",
        )
        self.assertIn("REPLY VERBOSITY", prompt)
        self.assertNotIn("bonsai-cite", prompt)


if __name__ == "__main__":
    unittest.main()
