"""The user guide and troubleshooting wording about the model tiers must agree with the code.

Licence labels pass (plan 77): the docs used to call Gemma a Tier 2 family and the one small
default model "FOSS", while the code puts Gemma 4 in Tier 1 and the Qwen 3B sizes are under
Qwen's own licence on Qwen's cards.
"""

from __future__ import annotations

import unittest
from pathlib import Path

from backend.ollama.ollama_routing import no_installed_routing_models_message
from backend.ollama.model_policy import classify_ollama_model_name
from src_paths import find_src_file

ROOT = Path(__file__).resolve().parent.parent


def _read(rel: str) -> str:
    return (ROOT / rel).read_text(encoding="utf-8").replace("\r\n", "\n")


class ModelPolicyDocsTests(unittest.TestCase):
    def test_guide_says_where_gemma_sits(self):
        self.assertEqual(classify_ollama_model_name("gemma4:e2b-it-qat"), "foss")
        self.assertEqual(classify_ollama_model_name("gemma3:4b"), "open_weight")
        guide = _read("docs/guide.md")
        self.assertNotIn("such as the Gemma family", guide)
        open_source = next(line for line in guide.splitlines() if line.startswith("| **Open source only**"))
        open_weight = next(line for line in guide.splitlines() if line.startswith("| **Also try open-weight models**"))
        self.assertIn("Gemma 4", open_source)
        self.assertIn("Gemma 3", open_weight)

    def test_guide_and_troubleshooting_say_what_a_community_copy_is_and_what_bonsai_cannot_check(self):
        """Plan 107 (lane M1): the middle level uses community copies; bonsAI goes by the name and checks nothing else."""
        guide = _read("docs/guide.md")
        self.assertIn("**community copies**", guide)
        self.assertIn("hf.co", guide)
        self.assertIn("goes by the name only", guide)
        self.assertIn("**Open source only** never uses a community copy", guide)
        self.assertIn("type a model's name by hand, including one from hf.co", guide)
        self.assertIn("shows where the model comes from and asks first", guide)
        row = next(line for line in _read("docs/troubleshooting.md").splitlines() if line.startswith("| A community copy"))
        self.assertIn("does not check it", row)
        self.assertTrue(row.rstrip().endswith("Never Open source |"))

    def test_guide_heading_matches_the_link_the_app_uses(self):
        """modelPolicy.ts links to docs/guide.md#ai-models-and-licences; the heading must produce it.

        The README rewrite for 0.6.0 moved the model policy table from the README to the user guide.
        """
        self.assertIn("docs/guide.md#ai-models-and-licences", find_src_file("modelPolicy.ts").read_text(encoding="utf-8"))
        self.assertIn("\n## AI models and licences\n", _read("docs/guide.md"))

    def test_guide_names_the_qwen_3b_licence(self):
        self.assertIn("Qwen Research", _read("docs/guide.md"))

    def test_troubleshooting_agrees_with_the_code(self):
        text = _read("docs/troubleshooting.md")
        self.assertNotIn("one FOSS multimodal model", text)
        self.assertNotIn("Tier 1 policy only allows FOSS tags — use Tier 2 for Gemma.", text)
        self.assertIn("Qwen Research", text)
        self.assertIn("Gemma 4", text)

    def test_no_model_message_does_not_call_the_default_foss(self):
        for installed in ([], ["llama3:latest"], ["someone/mystery:7b"]):
            msg = no_installed_routing_models_message(installed, "open_source_only", False, False)
            self.assertNotIn("FOSS", msg)


if __name__ == "__main__":
    unittest.main()
