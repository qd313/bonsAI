"""Title: The next question never carries the words of a cover, however its name is spelled

Purpose: A chat remembers earlier answers for the AI. A cover's words must be left out of that, and the screen draws
a cover for every spelling in tests/contracts/cover-name-spellings.json, so each of them must be left out too.
Used for: chats/chat_memory_service.strip_fenced_blocks, which the chat's memory and its summary go through.
Solves: An answer whose only cover was spelled with an underscore was told to the AI again, hidden words and all.
Does not: Draw anything.
"""

import json
import unittest
from pathlib import Path

from backend.chats.chat_memory_service import HIDDEN_NOTE_PLACEHOLDER, build_chat_memory, strip_fenced_blocks

OPENERS = json.loads(
    (Path(__file__).parent / "contracts" / "cover-name-spellings.json").read_text(encoding="utf-8")
)["openers"]


class MemoryLeavesOutEveryCoverSpelling(unittest.TestCase):
    def test_an_answer_that_is_only_a_cover(self) -> None:
        for opener in OPENERS:
            mark = opener[: len(opener) - len(opener.lstrip(opener[0]))]
            answer = f"{opener}\nThe boss is Grey Prince Zote.\n{mark}"
            with self.subTest(opener):
                self.assertNotIn("Zote", strip_fenced_blocks(answer)[0])
                turns = [{"role": "user", "text": "who is it?"}, {"role": "assistant", "text": answer}]
                told = build_chat_memory(turns, 5000).text
                self.assertNotIn("Zote", told)
                self.assertIn(HIDDEN_NOTE_PLACEHOLDER, told)


if __name__ == "__main__":
    unittest.main()
