"""Title: Headings measurement tests (plan 117, lane 6t)

Purpose: Pin scripts/kb/eval_headings.py, which counts whether the AI writes a title above each part of a long
         answer when it is asked to: what counts as a title (a line starting with #, or a line that is only bold,
         the two things folding reads), what counts as a long answer, and that menu and checklist boxes are not
         part of the answer.
Used for: test T4 of plan 117 ("does the AI write headings when asked?").
Solves: A counter that took a bold word in a sentence or a numbered list item for a title would pass a test that
        a person reading the answer would call a failure.
Does not: Start Ollama, read the library or ask anything: only the counting is tested here.
"""

import json
import sys
import unittest
from pathlib import Path

from script_loader import load_script

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "py_modules"))

headings = load_script("eval_headings")


class WhatCountsAsATitle(unittest.TestCase):
    def test_hash_lines_and_bold_only_lines_are_titles_and_their_shape_is_named(self):
        reply = "Short answer.\n\n## Get the map\ntext\n\n### Bench rules\n\n**Healing safely:**\ntext\n"
        self.assertEqual(
            headings.titles(reply),
            [("##", "Get the map"), ("###", "Bench rules"), ("bold", "Healing safely")],
        )

    def test_bold_words_in_a_sentence_and_bold_list_items_are_not_titles(self):
        reply = "Use **Quick Focus** here.\n1. **Dodge** first.\n- **Heal** later.\n**Tip:** wait.\n"
        self.assertEqual(headings.titles(reply), [])

    def test_a_hash_inside_a_code_box_is_not_a_title(self):
        reply = "```\n# a comment\n```\ntext\n```bonsai-strategy-branches\n{}\n```\n"
        self.assertEqual(headings.titles(reply), [])


class WhatCountsAsALongAnswer(unittest.TestCase):
    def test_the_menu_and_checklist_boxes_are_not_part_of_the_answer(self):
        reply = "a" * 500 + "\n```bonsai-strategy-branches\n" + "b" * 500 + "\n```"
        self.assertFalse(headings.is_long(reply))
        self.assertTrue(headings.is_long("a" * 601))
        self.assertFalse(headings.is_long("a" * 600))

    def test_the_status_line_is_not_part_of_the_answer(self):
        self.assertEqual(headings.visible_text("<bonsai-status>Looking</bonsai-status>\nHi."), "Hi.")


class TheQuestions(unittest.TestCase):
    def test_every_question_has_facts_from_the_notes_and_its_own_id(self):
        rows = json.loads((REPO_ROOT / "tests" / "fixtures" / "headings_eval.json").read_text(encoding="utf-8"))["questions"]
        self.assertGreaterEqual(len(rows), 40)
        self.assertEqual(len({r["id"] for r in rows}), len(rows))
        for r in rows:
            self.assertTrue(r["facts"] and r["app_id"] and r["question"], r["id"])


if __name__ == "__main__":
    unittest.main()
