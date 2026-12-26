"""Title: The answer when no installed model may be used (Python half) -- plan 114, lane MW

Purpose: When the AI is there but none of its models may be used, the answer names the one passed over and says why
(mock-up board 19, tab 3, card B). tests/contracts/passed-over-messages.json holds the exact words for each case; this
half checks the back end writes them, and that each case really is one where no model is left to try.
Used for: ollama_routing.py (no_installed_routing_models_message), ollama_ask_extras.py (resolve_ask_model_routing).
Solves: The screen finds these answers by their words to draw "Open the Ollama tab" under them
(noAiSetUpNotice.ts); words changed on one side only would lose the button.
Does not: Draw anything (MainTabChatTranscript.noAiRow.test.tsx is the screen's half).
"""

import json
import unittest
from pathlib import Path

from backend.ask.ollama_ask_extras import resolve_ask_model_routing
from backend.ollama.ollama_routing import no_installed_routing_models_message

CONTRACT = json.loads((Path(__file__).resolve().parent / "contracts" / "passed-over-messages.json").read_text(encoding="utf-8"))


class PassedOverMessageContract(unittest.TestCase):
    def test_every_case_is_worded_as_the_contract_says(self):
        for case in CONTRACT["cases"]:
            with self.subTest(case["label"]):
                got = no_installed_routing_models_message(case["installed"], case["tier"], False, case["on_pc"])
                self.assertEqual(got, case["message"])

    def test_every_case_really_leaves_no_model_to_try(self):
        for case in CONTRACT["cases"]:
            with self.subTest(case["label"]):
                models_to_try = resolve_ask_model_routing(
                    requires_vision=False,
                    settings={"model_policy_tier": case["tier"]},
                    installed_tags=case["installed"],
                    preferred_model=None,
                    attachment_warnings=[],
                    attachment_errors=[],
                    prepared_image_count=0,
                )[0]
                self.assertEqual(models_to_try, [])


if __name__ == "__main__":
    unittest.main()
