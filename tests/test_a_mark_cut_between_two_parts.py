"""Title: A mark cut in two by the length limit reads like the same mark uncut

Purpose: Cut whole answers (correct and broken status marks, covers, a list of choices) at every letter
into two parts, run each through the real answer call the way a long answer arrives, and compare what the
person is left with to the same answer in one part.
Used for: plan 114, lane SM (a part ending in "<bo" lost every word after the mark from the finished answer).
Solves: The two halves of a mark were read as two texts, so neither the live view nor the finish knew it.
Does not: Test the joining of repeated text (tests/test_soft_continue_repeat_trim.py does).

How it works: `_ask_in_parts()` streams the parts through post_ollama_chat and keeps every text the screen is
handed. A cut inside a mark's name must change nothing at all. A cut anywhere else may only leave more: words the
model wrote after the cut on a broken mark's line are kept, since a new part often starts a new sentence.
"""

import re
import unittest
from unittest.mock import patch

from backend.answer.answer_pieces_join import pieces_for_finished_answer, pieces_for_live_view
from backend.chats.chat_memory_service import strip_fenced_blocks
from fake_ollama_stream import ask_with_fake_pieces
from test_words_after_a_broken_mark_show_while_streaming import CORRECT, HELD, RELEASED

# Left out: the mark on a line longer than a status can be. Cut in two, its first half is short enough to be one.
SAMPLES = [a for a in (*RELEASED[:10], *RELEASED[10:35:6], *HELD, *CORRECT) if max(map(len, a.split("\n"))) < 240]
# A mark's name with its "<", and the ">" when it has one: a cut in here splits the mark itself.
_NAME_RE = re.compile(r"</?(?:bonsai-[a-z-]*|bons|status)>?", re.IGNORECASE)


def _ask_in_parts(*parts: str) -> tuple[str, str]:
    """(the finished answer, the last text on the screen before the finish)"""
    seen: list[str] = []
    with patch("backend.ask.ollama_chat_stream.OLLAMA_DELTA_PARSE_INTERVAL_S", 0):
        out = ask_with_fake_pieces(*parts, chunk=9, on_delta=lambda text, done, *_a, **_k: None if done else seen.append(text))
    return out["response"], seen[-1]


def _marks(text: str) -> list[str]:
    return re.findall(r"</?bons|</?status|(?<![\w-])(?:n?s?ai-|-)?sta?t?u?s?>", text, re.IGNORECASE)


def _words(text: str) -> list[str]:
    return re.findall(r"\w+", re.sub(r"</?\w[\w-]*>?", " ", text))


class AMarkCutBetweenTwoParts(unittest.TestCase):
    def test_every_answer_cut_at_every_letter(self) -> None:
        for answer in SAMPLES:
            whole, whole_live = _ask_in_parts(answer)
            names = {k for m in _NAME_RE.finditer(answer) for k in range(m.start() + 1, m.end())}
            for k in range(1, len(answer)):
                parts = (answer[:k], answer[k:])
                if not all(part.strip() for part in parts):
                    continue
                with self.subTest(parts=parts):
                    finished, live = _ask_in_parts(*parts)
                    if k in names:
                        self.assertEqual((finished, live), (whole, whole_live))
                        continue
                    left = iter(_words(finished))
                    self.assertTrue(all(word in left for word in _words(whole)), (finished, whole))
                    self.assertLessEqual(len(_marks(finished)), len(_marks(whole)), finished)
                    if "father" not in strip_fenced_blocks(whole)[0]:
                        self.assertNotIn("father", strip_fenced_blocks(finished)[0])

    def test_a_new_part_that_starts_a_sentence_is_never_taken_for_the_rest_of_a_mark(self) -> None:
        for first in ("<bons", "<bonsai-st", "<bonsai-stat", "<bons asking"):
            for sentence in ("A boss waits there.", "Use the door on the left.", "a boss waits there.", "Spend it all."):
                with self.subTest(first=first, sentence=sentence):
                    self.assertEqual(_ask_in_parts(first, sentence + "\nThen heal.")[0], sentence + "\nThen heal.")

    def test_a_part_that_starts_with_a_dash_keeps_its_line(self) -> None:
        for first in ("<bonsai", "<bons"):
            for second in ("- Dodge left.", "-stage two is next.", "ai helpers wait."):
                with self.subTest(first=first, second=second):
                    self.assertEqual(_ask_in_parts(first, second + "\nThen heal.")[0], second + "\nThen heal.")

    def test_a_misspelled_name_cut_early_is_still_one_mark(self) -> None:
        for first in ("<", "<b", "<bo", "<bon", "<bonsai-"):
            answer = "<bonsai-stsatus>Checking the lords\nDodge left.\nThen heal."
            with self.subTest(first=first):
                self.assertEqual(_ask_in_parts(first, answer[len(first):]), _ask_in_parts(answer))

    def test_a_mark_cut_into_three_parts(self) -> None:
        parts = ["Hi.\n<bo", "nsai-", "status>Checking</bonsai-status>\nHit it."]
        self.assertEqual(pieces_for_finished_answer(parts), "".join(parts))
        self.assertEqual(pieces_for_live_view(parts), "".join(parts))


if __name__ == "__main__":
    unittest.main()
