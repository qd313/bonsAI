"""Title: The reply's model chip says a community copy was not checked (plan 107, lane M1)

Purpose: When the model that answered has a part before the slash (hf.co/someone/qwen3-4b-gguf, someone/mistral:7b), the
"Show details" model chip carries one short reason line: "Community copy: bonsAI did not check who made it or its
licence." bonsAI goes by the name only, so it must not leave a reply looking as if the model was vouched for. A model in
Ollama's own library gets no such line. Tested at the level the screen receives for a reply: the disclosure the ask path
attaches on success (disclosure_for_model), turned into the chips the screen reads (ensure_context_chips_on_snapshot).
Used for: model_policy.py (disclosure_for_model), transparency_service.py (the "model" chip).
Does not: Draw the chip.
"""

import unittest

from backend.answer.transparency_service import ensure_context_chips_on_snapshot
from backend.ollama.model_policy import disclosure_for_model

LINE = "Community copy: bonsAI did not check who made it or its licence."


def _model_chip(model: str) -> dict:
    snapshot = {"route": "ollama", "success": True, "ollama_model": model, "model_policy_disclosure": disclosure_for_model(model)}
    chips = {c["id"]: c for c in ensure_context_chips_on_snapshot(snapshot)["context_chips"]}
    return chips["model"]


class CommunityCopyChipTests(unittest.TestCase):
    def test_a_reply_from_a_community_copy_carries_the_reason_line(self):
        for model in ("hf.co/someone/qwen3-4b-gguf:latest", "someone/mistral:7b", "huggingface.co/x/y:Q4_K_M"):
            chip = _model_chip(model)
            self.assertEqual(chip["body"]["bullets"], [LINE], model)

    def test_a_reply_from_a_model_in_ollamas_own_library_has_no_such_line(self):
        for model in ("qwen3:8b", "library/mistral:7b", "gemma4:e2b-it-qat"):
            chip = _model_chip(model)
            self.assertNotIn(LINE, chip["body"]["bullets"], model)
            self.assertEqual(chip["body"]["bullets"], [chip["label"]], model)

    def test_the_disclosure_itself_names_the_reason_only_for_a_copy(self):
        self.assertEqual(disclosure_for_model("someone/mistral:7b")["rationale"], LINE)
        self.assertNotIn("rationale", disclosure_for_model("mistral:7b"))
        self.assertEqual(disclosure_for_model("someone/mistral:7b")["source_class"], "open_weight")


if __name__ == "__main__":
    unittest.main()
