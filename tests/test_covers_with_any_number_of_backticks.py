"""Title: A spoiler cover stays a cover however many backticks it is written with

Purpose: Write a cover with three to eight backticks, at the start of a line, after a word and right after
another cover, and check on every step of the live answer and on the finished one that the hidden words are
outside no cover, with and without a protected name in the answer.
Used for: plan 114, lane SM (a cover of six backticks came out as a plain code block with its words in view).
Solves: The step that gives each opening mark its own line cut a run of six backticks into two marks.
Does not: Draw the answer (src/features/spoilers/gluedSpoilerOpener.test.tsx does, for the same shapes).

How it works: `_uncovered()` reads the text the way the panel does, block by block, and returns what stands
outside a block labelled as a cover.
"""

import unittest

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments, cover_named_spoilers

SECRET = "He is your father."
TICKS = [("`" * n) for n in range(3, 9)]


def _uncovered(text: str) -> str:
    return "".join(c for kind, c in _split_fenced_segments(text) if kind == "text" or not _fence_opener_is_spoiler(c))


def _answers(t: str) -> dict[str, str]:
    cover = f"{t}bonsai-spoiler\n{SECRET}\n{t}\n"
    return {
        "start of the answer": f"{cover}Then heal.",
        "start of a line": f"Go left.\n{cover}Then heal.",
        "after a word": f"Go left. {cover}Then heal.",
        "stuck to a word": f"Go{cover}Then heal.",
        "words on the opening line": f"Go left.\n{t}bonsai-spoiler {SECRET}\nAnd blind.\n{t}\nThen heal.",
        "all on one line": f"Go left.\n{t}bonsai-spoiler {SECRET}{t}\nThen heal.",
        "a shorter mark inside": f"Go left.\n`{t}bonsai-spoiler\nOne.\n{t}\n{SECRET}\n`{t}\nThen heal.",
        "stuck to the end of another cover": f"```bonsai-spoiler\nOne.\n```{cover}Then heal.",
        "a protected name before it": f"The Grey Prince waits.\n{cover}Then heal.",
    }


class CoversWithAnyNumberOfBackticks(unittest.TestCase):
    def test_the_words_of_a_cover_are_never_outside_it(self) -> None:
        for t in TICKS:
            for name, answer in _answers(t).items():
                with self.subTest(ticks=len(t), shape=name):
                    for end in range(1, len(answer) + 1):
                        live = cover_named_spoilers(answer[:end], ["Grey Prince"], hold_back_incomplete_trailing=True)
                        self.assertNotIn("He is", _uncovered(live + "\n"), live)
                    finished = cover_named_spoilers(answer, ["Grey Prince"])
                    self.assertNotIn("father", _uncovered(finished), finished)
                    self.assertIn("father", finished)
                    self.assertIn("Then heal.", _uncovered(finished), finished)


if __name__ == "__main__":
    unittest.main()
