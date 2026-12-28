"""Title: A line the plugin adds never stands under a cover

Purpose: An answer whose hidden block was never ended gets its end mark from the plugin, and then the plugin's own
lines: the safety line among them. The end mark must be the block's own, or the lines stand under the cover.
Used for: soft_continue_spoiler_join.end_cut_answer_cleanly, on the whole road an answer takes to the saved chat.
Solves: A block opened with six backticks, or with tildes, got "```" as its end: it ended nothing, and the warning
to back up saves was hidden under the cover.
Does not: Draw the chat (src/features/spoilers/pluginLinesBelowALongMark.test.tsx does, for chats saved before).

How it works: the reading is the panel's: only a bare mark of the block's own kind, at least as long, ends it.
"""

from __future__ import annotations

import unittest

from stand_in_ask_harness import StandInAsk, reply

from backend.answer.response_verify import _fence_opener_is_spoiler, _split_fenced_segments
from backend.answer.soft_continue_spoiler_join import end_cut_answer_cleanly

HIDDEN = "The boss is your father."
RISK = "Delete your save files to start again."
LINE = "bonsAI safety check"
MARKS = [mark * length for mark in "`~" for length in range(3, 10)]
LEADS = (("", ""), ("- ", "  "), ("10. ", "    "), ("> ", "> "))


def _unended(mark: str, first: str, rest: str) -> list[str]:
    """A block the AI never ended: no mark at all, a shorter one, the other kind, or words beside it."""
    block = f"{first}{mark}bonsai-spoiler\n{rest}{HIDDEN}"
    other = ("~" if mark[0] == "`" else "`") * len(mark)
    tails = ["", f"\n{rest}{other}", f"\n{rest}{mark} and then"]
    if len(mark) > 3:
        tails.append(f"\n{rest}{mark[1:]}")
    return [f"{block}{tail}\n\n{rest}{RISK}" for tail in tails]


def _reader_sees_the_block(written: str) -> bool:
    """Behind a bullet or a quote mark the back end's reader sees no block of tildes: there the list or the quote ends
    it above the lines. The screen test checks that its words stay shut."""
    return written.lstrip().startswith(("`", "~"))


def _under_a_cover(saved: str, words: str) -> bool:
    inside = [c for kind, c in _split_fenced_segments(saved + "\n") if kind == "fence" and _fence_opener_is_spoiler(c)]
    return any(words in chunk for chunk in inside)


class TheEndMarkIsTheBlocksOwn(unittest.TestCase):
    def test_a_line_put_below_a_tidied_answer_stands_outside_every_cover(self) -> None:
        for mark in MARKS:
            for first, rest in LEADS:
                for written in _unended(mark, first, rest):
                    for whole in (True, False):
                        with self.subTest(written=written, whole=whole):
                            tidy = end_cut_answer_cleanly(written, answer_is_whole=whole)
                            saved = f"{tidy}\n\n\u2014\n**{LINE}:** Back up."
                            self.assertFalse(_under_a_cover(saved, LINE), saved)
                            if mark[0] == "`" or _reader_sees_the_block(written):
                                self.assertTrue(_under_a_cover(saved, HIDDEN), saved)


class AskedThroughThePlugin(StandInAsk, unittest.IsolatedAsyncioTestCase):
    """The finished answer, a Stop and the length limit, as the saved chat holds them."""

    SHAPES = [_unended(mark, first, rest)[0] for mark in ("`" * 6, "~" * 5, "~" * 3) for first, rest in LEADS[:2]]

    async def _saved(self, words: str, how: str) -> str:
        if how == "stop":
            return self.shown(await self.ask([reply(words, then="stall")], stop=True))
        if how == "length":
            return self.shown(await self.ask([reply(words, reason="length"), *[reply(" x", reason="length")] * 8]))
        return self.shown(await self.ask([reply(words)]))

    async def test_the_safety_line_is_saved_outside_the_cover(self) -> None:
        for how in ("done", "stop", "length"):
            for words in self.SHAPES if how == "done" else self.SHAPES[:3]:
                with self.subTest(how=how, words=words):
                    saved = await self._saved(words, how)
                    self.assertIn(LINE, saved)
                    self.assertNotIn("The boss", saved.split("\u2014")[-1], saved)
                    self.assertFalse(_under_a_cover(saved, LINE), saved)
                    if "~" not in words or _reader_sees_the_block(words):
                        self.assertTrue(_under_a_cover(saved, "The boss"), saved)


if __name__ == "__main__":
    unittest.main()
