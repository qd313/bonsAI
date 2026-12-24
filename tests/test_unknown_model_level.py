"""Title: A model bonsAI does not know answers once a person allows it, and never before

Purpose: The Advanced switch "Use models bonsAI does not know" saves the level "Any installed model" with its unlock.
These checks go from what the screen saves, through the settings clean-up, to the list of models an Ask will try.
Used for: settings_service.py, model_policy.py, ollama_ask_extras.py (resolve_ask_model_routing).
Solves: The clean-up drops the unlock when the level does not come with it, so the switch alone once did nothing.
Does not: Draw the switch (OllamaModelsHubModal.unknownModels.test.tsx is the screen's half).
"""

import unittest

from backend.ask.ollama_ask_extras import resolve_ask_model_routing
from backend.ollama.ollama_routing import no_installed_routing_models_message
from backend.settings.settings_service import sanitize_settings

from test_settings_contract import PLUGIN_SANITIZE_ARGS

MINE = "my-model:latest"
SWITCH_ON = {"model_policy_tier": "non_foss", "model_policy_non_foss_unlocked": True}


def tried(settings, installed, vision=False):
    return resolve_ask_model_routing(
        requires_vision=vision,
        settings=sanitize_settings(settings, **PLUGIN_SANITIZE_ARGS),
        installed_tags=installed,
        preferred_model=None,
        attachment_warnings=[],
        attachment_errors=[],
        prepared_image_count=0,
    )[0]


class UnknownModelLevel(unittest.TestCase):
    def test_what_the_switch_saves_is_kept(self):
        kept = sanitize_settings(SWITCH_ON, **PLUGIN_SANITIZE_ARGS)
        self.assertEqual((kept["model_policy_tier"], kept["model_policy_non_foss_unlocked"]), ("non_foss", True))

    def test_allowed_it_is_the_one_tried(self):
        self.assertEqual(tried(SWITCH_ON, [MINE, "nomic-embed-text:latest"]), [MINE])
        self.assertEqual(tried(SWITCH_ON, [MINE], vision=True), [MINE])

    def test_allowed_and_first_in_the_order_it_goes_before_a_known_model(self):
        got = tried({**SWITCH_ON, "text_model_routing_order": [MINE, "gemma4:e2b-it-qat"]}, ["gemma4:e2b-it-qat", MINE])
        self.assertEqual(got[0], MINE)

    def test_nobody_gets_it_without_the_switch(self):
        for settings in (
            {},
            {"model_policy_tier": "open_source_only"},
            {"model_policy_tier": "open_weight"},
            {"model_policy_tier": "non_foss"},
            {"model_policy_tier": "open_weight", "model_policy_non_foss_unlocked": True},
            {"model_policy_tier": "non_foss", "model_policy_non_foss_unlocked": "true"},
        ):
            with self.subTest(settings):
                self.assertEqual(tried({**settings, "text_model_routing_order": [MINE]}, [MINE]), [])

    def test_the_answer_names_the_way(self):
        text = no_installed_routing_models_message([MINE], "open_source_only", False, False)
        self.assertEqual(text, "my-model:latest was not used. bonsAI does not know this model. Allow it in AI models, under Advanced.")


if __name__ == "__main__":
    unittest.main()
