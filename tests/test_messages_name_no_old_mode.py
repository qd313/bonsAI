"""Messages a person reads name no old mode.

Speed, Strategy and Expert are no longer a choice on the Ask screen, so advice to switch them leads nowhere.
"""

import unittest

from backend.ask.ollama_stream_failures import timed_out_reply
from backend.ollama.model_policy import empty_filter_user_message


class MessagesNameNoOldModeTests(unittest.TestCase):
    def test_no_model_allowed(self) -> None:
        words = empty_filter_user_message("non_foss", True, False)
        self.assertNotIn("Ask mode", words)
        self.assertTrue(words.endswith("Add a matching model on your Ollama host."))

    def test_the_answer_took_too_long(self) -> None:
        words = timed_out_reply("qwen3.5:9b", 120)["response"]
        self.assertNotIn("Speed", words)
        self.assertIn("qwen2.5:1.5b", words)


if __name__ == "__main__":
    unittest.main()
