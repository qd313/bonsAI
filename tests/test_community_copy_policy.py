"""Title: A community copy of an open-source model and the licence level (plan 107, lane M1)

Purpose: A community copy is a model whose name has a part before the slash (someone/qwen3:8b, or with a site
in front, hf.co/someone/qwen3-4b-gguf). The maintainer picked, on mock-up board 6 (tab 4, B): it is used from the
middle level ("Also try open-weight models") up, as copies of open-weight families (a Mistral or Llama copy) already
are, and "Open source only" still passes it over.
Used for: Pinning that at the level a question is answered at: which models a question may try, per level.
Solves: A copy of an open-source family sat in "unknown", which only the top level with its switch lets through, so
the middle level never used it and nothing said why.
Does not: Test the name box or the list (src/features/models/pull-box has those tests).
"""

import unittest

from backend.ask.ollama_ask_extras import resolve_ask_model_routing
from backend.ollama.model_policy import classify_ollama_model_name, filter_model_list

COPY = "hf.co/someone/qwen3-4b-gguf:latest"
STARTER = "gemma4:e2b-it-qat"
LEVELS = ("open_source_only", "open_weight", "non_foss")


def _models_a_question_may_try(installed, tier, unlocked=False):
    # A pulled model joins the saved try order (merge_pulled_tags_into_routing_orders), so the order names all of them.
    settings = {"model_policy_tier": tier, "model_policy_non_foss_unlocked": unlocked, "text_model_routing_order": list(installed)}
    out = resolve_ask_model_routing(
        requires_vision=False, settings=settings, installed_tags=list(installed), preferred_model=None,
        attachment_warnings=[], attachment_errors=[], prepared_image_count=0)
    return out[0]


class CommunityCopyPolicyTests(unittest.TestCase):
    def test_a_copy_of_an_open_source_family_is_used_from_the_middle_level_up(self):
        for name in (COPY, "someone/qwen3:8b", "hf.co/someone/gemma4:latest", "someone/granite4.2:8b", "huggingface.co/someone/gpt-oss-gguf:Q4_K_M"):
            self.assertEqual(filter_model_list([name], "open_source_only", False), [], name)
            self.assertEqual(filter_model_list([name], "open_weight", False), [name], name)
            self.assertEqual(filter_model_list([name], "non_foss", True), [name], name)

    def test_a_question_with_only_the_copy_on_the_deck_is_answered_from_the_middle_level_up(self):
        self.assertEqual(_models_a_question_may_try([COPY], "open_source_only"), [])
        self.assertEqual(_models_a_question_may_try([COPY], "open_weight"), [COPY])
        self.assertEqual(_models_a_question_may_try([COPY], "non_foss", True), [COPY])

    def test_open_source_only_still_uses_the_starter_model_and_passes_the_copy_over(self):
        self.assertEqual(_models_a_question_may_try([COPY, STARTER], "open_source_only"), [STARTER])
        self.assertIn(COPY, _models_a_question_may_try([COPY, STARTER], "open_weight"))

    def test_a_made_up_name_is_not_open_source_at_any_level_and_is_not_helped_by_the_new_rule(self):
        for name in ("someone/mistral:7b", "someone/qwen3:8b", "hf.co/someone/qwen3-4b-gguf", "someone/zzz-made-up:1b"):
            self.assertNotEqual(classify_ollama_model_name(name), "foss", name)
            self.assertNotIn(name, filter_model_list([name], "open_source_only", False), name)
        # A copy of a name no family list knows stays "unknown": only the top level with its switch lets it through.
        unknown = "someone/zzz-made-up:1b"
        self.assertEqual(classify_ollama_model_name(unknown), "unknown")
        self.assertEqual(filter_model_list([unknown], "open_weight", False), [])
        self.assertEqual(filter_model_list([unknown], "non_foss", False), [])
        self.assertEqual(filter_model_list([unknown], "non_foss", True), [unknown])

    def test_the_names_in_ollamas_own_library_are_unchanged(self):
        self.assertEqual(classify_ollama_model_name("qwen3:8b"), "foss")
        self.assertEqual(classify_ollama_model_name("library/qwen3:8b"), "foss")
        self.assertEqual(classify_ollama_model_name("gemma4:latest"), "foss")
        self.assertEqual(classify_ollama_model_name("llama3:latest"), "open_weight")


if __name__ == "__main__":
    unittest.main()
