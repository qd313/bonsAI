"""Title: The small model Auto answers with is the same tag and label on the screen and in the back end

Purpose: Auto's small model is named once in the back end (py_modules/backend/ollama/auto_small_model.py) and once on
the screen (src/features/ask/auto/autoSmallModel.ts), and no code links the two. This fails if either is changed alone.
Used for: keeping the small model one choice. The Deck test of plan 110b step 0 confirms or changes the tag; the
swap is one line on each side.
Does not: check the model is installed or fits in memory (test_auto_small_model.py does).
"""

from __future__ import annotations

import re
import unittest

from backend.ollama import auto_small_model as back
from src_paths import find_src_file


def _screen_constant(name: str) -> str:
    text = find_src_file("autoSmallModel.ts").read_text(encoding="utf-8")
    match = re.search(rf'export const {name} = "([^"]+)"', text)
    assert match, f"{name} not found in autoSmallModel.ts"
    return match.group(1)


class TestAutoSmallModelParity(unittest.TestCase):
    def test_the_tag_is_the_same_on_both_sides(self):
        self.assertEqual(_screen_constant("AUTO_SMALL_MODEL_TAG"), back.AUTO_SMALL_MODEL_TAG)

    def test_the_download_label_is_the_same_on_both_sides(self):
        self.assertEqual(_screen_constant("AUTO_SMALL_MODEL_DOWNLOAD_LABEL"), back.AUTO_SMALL_MODEL_DOWNLOAD_LABEL)

    def test_the_small_model_is_not_the_starter(self):
        # The swap is only worth anything if it is a different, smaller model than the first one tried.
        self.assertNotEqual(back.AUTO_SMALL_MODEL_TAG, "gemma4:e2b-it-qat")


if __name__ == "__main__":
    unittest.main()
