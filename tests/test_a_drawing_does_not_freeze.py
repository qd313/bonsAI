"""Title: A drawing made of signs and blanks takes no time to read

Purpose: A row such as "+     +     +     +" is read by every rule that looks for list marks at the start of a line.
Written the wrong way, such a rule tries every way of sharing out the blanks: 12 plus signs with five blanks between them
held the back end for a minute, for each piece of the answer that arrived.
Used for: the rules in py_modules/backend and src that skip list and quote marks before a mark of backticks.
Solves: The plugin standing still while an answer with a small map or grid is written. 0.7.0 could do that too.
Does not: Try every pattern of the plugin.
"""

import time
import unittest
from pathlib import Path

from backend.answer.bonsai_stream_tags import extract_bonsai_status
from backend.spoilers.set_covers_apart import set_covers_apart
from backend.strategy.strategy_guide_parse import hide_incomplete_strategy_branch_fence

REPO = Path(__file__).resolve().parents[1]
# Blanks, then blanks again, inside a part that repeats: the same row can be read in 5 to the power of its signs ways.
SHARED_OUT_BLANKS = r"[ \t]+[ \t>]*"
ROW = "     ".join("+" * 30)
ANSWER = f"The map:\n```\n{ROW}\n{ROW.replace('+', '*')} x\n{ROW.replace('+', '1.')} x\n```\nOptions: stand on the middle one.\n\n```bonsai-spoiler\nx\n```\n"


class DrawingsAreReadAtOnce(unittest.TestCase):
    def test_no_rule_shares_out_blanks_in_more_than_one_way(self):
        files = [*(REPO / "py_modules" / "backend").rglob("*.py"), *(REPO / "src").rglob("*.ts"), *(REPO / "src").rglob("*.tsx")]
        self.assertGreater(len(files), 500)
        found = [str(path.relative_to(REPO)) for path in files if SHARED_OUT_BLANKS in path.read_text(encoding="utf-8")]
        self.assertEqual(found, [], r"write [ \t][ \t>]* instead: it means the same and is read in one way only")

    def test_an_answer_with_many_small_boxes_is_read_in_a_moment(self):
        boxes = "Run this:\n```\nls\n```\n" * 230
        started = time.perf_counter()
        self.assertEqual(hide_incomplete_strategy_branch_fence(boxes), boxes)
        self.assertLess(time.perf_counter() - started, 0.2)

    def test_an_answer_with_a_drawing_is_read_in_a_moment(self):
        for read in (set_covers_apart, hide_incomplete_strategy_branch_fence, extract_bonsai_status):
            started = time.perf_counter()
            read(ANSWER)
            self.assertLess(time.perf_counter() - started, 1.0, read.__name__)


if __name__ == "__main__":
    unittest.main()
