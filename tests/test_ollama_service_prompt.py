"""Title: Ollama service tests, the system prompt, game, picture, mode and power lines

Purpose: Checks the reply's text cleanup and the system prompt's game, picture, mode and power lines.
Used for: format_ai_response and build_system_prompt (backend/ask/ollama_service.py): the game, picture, mode and power lines.
Does not: Call Ollama; the prompt is only built, never sent. Shared stand-ins are in tests/ollama_service_support.py.
"""

import unittest

from backend.ask.ollama_service import (
    build_system_prompt,
    format_ai_response,
)
from ollama_service_support import OllamaServiceHelpers


class OllamaServicePromptTests(OllamaServiceHelpers, unittest.TestCase):
    """Service tests for the reply's text cleanup and the system prompt's game, picture, mode and power lines."""

    def test_format_ai_response_never_shows_the_attach_debug_line(self):
        """D104: the debug counts must never reach the reply, whether or not anything failed."""
        output = format_ai_response(
            "Base response",
            normalized_attachments=[{"path": "/tmp/a.png"}],
            prepared_images=[{"image_b64": "abc"}],
            attachment_errors=["too large"],
        )
        self.assertNotIn("AttachDebug", output)
        self.assertEqual(output, "Base response\n\ntoo large")

    def test_format_ai_response_never_shows_the_attach_debug_line_with_no_errors(self):
        output = format_ai_response(
            "Base response",
            normalized_attachments=[{"path": "/tmp/a.png"}],
            prepared_images=[{"image_b64": "abc"}],
            attachment_errors=[],
        )
        self.assertNotIn("AttachDebug", output)
        self.assertEqual(output, "Base response")

    def test_build_system_prompt_includes_game_and_attachment_context(self):
        """Ensure generated system prompts include game, attachment, and policy context lines."""
        def lookup_app_name(app_id: str) -> str:
            return "Test Game" if app_id == "123" else ""

        def lookup_vdf(_path: str) -> dict:
            return {"caption": "boss room", "shortcut_name": "Shortcut Name"}

        prompt = build_system_prompt(
            question="How do I beat this boss?",
            app_id="123",
            app_name="Game Name",
            normalized_attachments=[{"path": "/tmp/a.png", "app_id": "123"}],
            prepared_images=[{"image_b64": "abc"}],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("The currently running game is: Game Name (AppID: 123).", prompt)
        self.assertIn("Resolved game-title hints from attachment AppIDs: 123=Test Game.", prompt)
        self.assertIn("Visual context attachments provided: 1.", prompt)
        self.assertIn("Your primary expertise is Steam Deck", prompt)
        self.assertIn("Hardware appendix (apply only when relevant)", prompt)
        self.assertIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        self.assertNotIn("STRATEGY GUIDE MODE", prompt)
        self.assertIn("RULE: Ship of Harkinian (SoH)", prompt)
        i_dyn = prompt.index("The currently running game is:")
        i_gp = prompt.index("Your primary expertise is Steam Deck")
        i_hw = prompt.index("Hardware appendix (apply only when relevant)")
        self.assertLess(i_dyn, i_gp)
        self.assertLess(i_gp, i_hw)

    def test_build_system_prompt_screenshot_rules_absent_without_an_image(self):
        """The three screenshot-only rule lines cost tokens on every Ask, image or not.
        They should only join the prompt when there is something to look at."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="How do I fix stutter?",
            app_id="123",
            app_name="Game Name",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("No visual context attachments provided.", prompt)
        self.assertNotIn("prioritize identifying gameplay/world content", prompt)
        self.assertNotIn("Use recognizable in-game HUD motifs", prompt)
        self.assertNotIn("Minimize Steam overlay/plugin UI mentions", prompt)
        self.assertNotIn("prioritize game-specific visual cues over Steam UI", prompt)

    def test_build_system_prompt_screenshot_rules_present_with_an_image(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="How do I fix stutter?",
            app_id="123",
            app_name="Game Name",
            normalized_attachments=[],
            prepared_images=[{"image_b64": "abc"}],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("Visual context attachments provided: 1.", prompt)
        self.assertIn("prioritize identifying gameplay/world content", prompt)
        self.assertIn("Use recognizable in-game HUD motifs", prompt)
        self.assertIn("RULE: Ship of Harkinian (SoH)", prompt)

    def test_build_system_prompt_speed_includes_qam_sweet_spot_line(self):
        """Efficiency / sweet spot questions get QAM Performance lever instructions."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="What's the efficiency sweet spot for this game?",
            app_id="123",
            app_name="Deep Rock Galactic: Survivor",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("DECK TUNING (power / battery / efficiency)", prompt)
        self.assertIn("Quick Access", prompt)
        self.assertIn("Framerate limit", prompt)

    def test_build_system_prompt_strategy_first_turn(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Stuck in the Water Temple",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("STRATEGY GUIDE MODE (active — first turn)", prompt)
        self.assertIn("STRATEGY SPOILER POLICY (default)", prompt)
        self.assertIn("bonsai-spoiler", prompt)
        self.assertIn("bonsai-strategy-branches", prompt)
        self.assertIn("DECK POWER / TDP (strategy first turn)", prompt)
        self.assertNotIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        i_mode = prompt.index("STRATEGY GUIDE MODE (active — first turn)")
        i_deck = prompt.index("DECK POWER / TDP (strategy first turn)")
        self.assertLess(i_mode, i_deck)

    def test_build_system_prompt_strategy_followup_turn(self):
        from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question=f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: mid.",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("STRATEGY GUIDE MODE (active — follow-up turn)", prompt)
        self.assertIn("STRATEGY SPOILER POLICY (default)", prompt)
        self.assertIn("bonsai-spoiler", prompt)
        self.assertIn("If you want to cheat", prompt)
        self.assertIn("CONCRETE solo-player examples", prompt)
        self.assertIn("Do NOT output a", prompt)
        self.assertIn("bonsai-strategy-checklist", prompt)
        self.assertIn("DECK POWER / TDP (strategy follow-up)", prompt)
        self.assertNotIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)

    def test_build_system_prompt_strategy_followup_includes_checklist_state(self):
        from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question=f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: mid.",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
            strategy_checklist_state={
                "title": "Mid dungeon",
                "items": [{"id": "1", "label": "Get key"}, {"id": "2", "label": "Open door"}],
                "checked_ids": ["1"],
            },
        )
        self.assertIn("PLUGIN CHECKLIST STATE", prompt)
        self.assertIn("Get key", prompt)
        self.assertIn("Open door", prompt)

    def test_a_short_follow_up_is_still_told_what_was_tried(self):
        from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

        state = {"title": "Mid dungeon", "items": [{"id": "1", "label": "Get key"}], "checked_ids": ["1"]}
        for length in ("terse", "glance"):
            prompt = build_system_prompt(
                question=f"{STRATEGY_FOLLOWUP_PREFIX} I'm at: mid.",
                app_id="",
                app_name="",
                normalized_attachments=[],
                prepared_images=[],
                lookup_app_name=lambda _app_id: "",
                lookup_screenshot_vdf_metadata=lambda _path: {},
                ask_mode="strategy",
                strategy_checklist_state=state,
                reply_verbosity=length,
            )
            self.assertIn("done: Get key", prompt, length)
            self.assertIn("already tried", prompt, length)

    def test_build_system_prompt_strategy_first_turn_includes_tdp_when_power_asked(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Stuck in the Water Temple — what TDP should I use?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("TDP JSON ON THIS FIRST STRATEGY TURN", prompt)
        self.assertIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        i_strat = prompt.index("STRATEGY GUIDE MODE (active — first turn)")
        i_first_json = prompt.index("TDP JSON ON THIS FIRST STRATEGY TURN")
        i_hw = prompt.index("IMPORTANT: When you recommend or apply a TDP or GPU clock change")
        self.assertLess(i_strat, i_first_json)
        self.assertLess(i_first_json, i_hw)

    def test_build_system_prompt_strategy_followup_includes_tdp_when_power_asked(self):
        from backend.strategy.strategy_guide_parse import STRATEGY_FOLLOWUP_PREFIX

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question=f"{STRATEGY_FOLLOWUP_PREFIX} Also cap my TDP at 9W.",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        i_cheat = prompt.index("If you want to cheat")
        i_hw = prompt.index("IMPORTANT: When you recommend or apply a TDP or GPU clock change")
        self.assertLess(i_cheat, i_hw)

    def test_build_system_prompt_speed_includes_triple_resolution_for_fps_preset(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="What are the best settings for 60fps?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("DISPLAY TARGETS: This ask is about graphics", prompt)
        self.assertIn("1280×800", prompt)
        self.assertIn("1080p", prompt)
        self.assertIn("4K", prompt)

    def test_build_system_prompt_strategy_fps_asks_resolution_first(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="What are the best settings for 60fps?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="strategy",
        )
        self.assertIn("DISPLAY TARGETS: Do **not** give full triple-resolution", prompt)
        self.assertIn("exactly four", prompt)
        self.assertIn('"d"', prompt)
        self.assertIn("1280×800", prompt)
        self.assertIn("1080p", prompt)
        self.assertIn("4K", prompt)

    def test_build_system_prompt_expert_includes_triple_resolution_then_followup(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="What GPU clock should I use?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="expert",
        )
        self.assertIn("DISPLAY TARGETS: Give **concrete recommendations", prompt)
        self.assertIn("(1) 1280×800 (2) 1080p (3) 4K (4) Enter your own", prompt)

    def test_build_system_prompt_includes_deck_troubleshoot_game_gotchas_with_title(self):
        """Compatibility / crash / Proton style presets get game-specific Deck community-guidance when a title is known."""

        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Why is my game crashing?",
            app_id="123",
            app_name="Deep Rock Galactic: Survivor",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("DECK TROUBLESHOOTING (game in focus)", prompt)
        self.assertIn("cannot run a web browser", prompt)
        self.assertIn("ProtonDB", prompt)
        i_game = prompt.index("The currently running game is:")
        i_trouble = prompt.index("DECK TROUBLESHOOTING (game in focus)")
        i_appendix = prompt.index("Hardware appendix (Deck TDP/GPU JSON): **Skipped for this topic**")
        self.assertLess(i_game, i_trouble)
        self.assertLess(i_trouble, i_appendix)
        self.assertNotIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)

    def test_build_system_prompt_troubleshoot_without_game_skips_tdp_appendix(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="deck sleep resume proton black screen",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("Hardware appendix (Deck TDP/GPU JSON): **Skipped for this topic**", prompt)
        self.assertIn("troubleshooting/compat ask", prompt)
        self.assertNotIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)

    def test_build_system_prompt_power_ask_keeps_tdp_appendix(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="best tdp for 60fps on deck",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertIn("IMPORTANT: When you recommend or apply a TDP or GPU clock change", prompt)
        self.assertNotIn("troubleshooting/compat ask", prompt)

    def test_build_system_prompt_omits_deck_troubleshoot_gotchas_without_game_name(self):
        def lookup_app_name(_app_id: str) -> str:
            return ""

        def lookup_vdf(_path: str) -> dict:
            return {}

        prompt = build_system_prompt(
            question="Why is my game crashing?",
            app_id="",
            app_name="",
            normalized_attachments=[],
            prepared_images=[],
            lookup_app_name=lookup_app_name,
            lookup_screenshot_vdf_metadata=lookup_vdf,
            ask_mode="speed",
        )
        self.assertNotIn("DECK TROUBLESHOOTING (game in focus)", prompt)


if __name__ == "__main__":
    unittest.main()
