"""Title: A finished answer keeps no hidden part without words

Purpose: The AI sometimes ends an answer with a hidden part that it opens and closes with nothing between. Kept, it
drew an empty stop for the D-pad, added "[Spoiler hidden]" to Copy and held the notes back for nothing to show.
Checks what the plugin saves, and that taking such a part out never changes how the marks around it pair up.
Used for: end_cut_answer_cleanly (backend/answer/soft_continue_spoiler_join.py) and drop_empty_covers
(backend/spoilers/empty_covers.py). The screen's half is src/features/spoilers/emptyCovers.test.tsx.
Solves: A box with nothing in it stayed in the saved chat.
Does not: Draw the answer.
"""

import unittest

from stand_in_ask_harness import StandInAsk, reply

from backend.answer.soft_continue_spoiler_join import end_cut_answer_cleanly

F = "`" * 3
BOX = f"{F}bonsai-spoiler\n{F}"
A = "Watch the floor.\n\nThen rest at the bench."


def cover(words: str) -> str:
    return f"{F}bonsai-spoiler\n{words}\n{F}"


GONE = {
    "at the end": (f"{A}\n\n{BOX}", A),
    "blank lines between": (f"{A}\n\n{F}bonsai-spoiler\n\n  \n{F}", A),
    "straight under a line": (f"{A}\n{BOX}", A),
    "in the middle": (f"One.\n\n{BOX}\n\nTwo.", "One.\n\nTwo."),
    "in the middle, no empty lines": (f"One.\n{BOX}\nTwo.", "One.\n\nTwo."),
    "at the start": (f"{BOX}\n\n{A}", A),
    "two in a row": (f"{A}\n\n{BOX}\n\n{BOX}", A),
    "tildes": (f"{A}\n\n~~~bonsai-spoiler\n~~~", A),
    "four marks": (f"{A}\n\n{F}`bonsai-spoiler\n{F}`", A),
    "a longer closing mark": (f"{A}\n\n{F}bonsai-spoiler\n{F}{F}", A),
    "another spelling of the name": (f"{A}\n\n{F}bonsai_spoilers\n{F}", A),
    "set in three blanks": (f"{A}\n\n   {F}bonsai-spoiler\n   {F}", A),
    "a bullet": (f"{A}\n\n- {F}bonsai-spoiler\n  {F}", A),
    "step 10": (f"{A}\n\n10. {F}bonsai-spoiler\n    {F}", A),
    "under a step's words": (f"10. Go left.\n\n    {BOX.replace(chr(10), chr(10) + '    ')}\n\nRest.",
                             "10. Go left.\n\nRest."),
    "a quote": (f"{A}\n\n> {F}bonsai-spoiler\n> {F}", A),
    "inside a longer quote": (f"> One.\n> {F}bonsai-spoiler\n> {F}\n> Two.", "> One.\n>\n> Two."),
    "after a part with words": (f"{cover('He falls.')}\n\n{BOX}", cover("He falls.")),
    "after a part on one line": (f"{F}bonsai-spoiler He falls. {F}\n\n{BOX}", f"{F}bonsai-spoiler He falls. {F}"),
    "after a code box": (f"{F}\nfps 60\n{F}\n\n{BOX}", f"{F}\nfps 60\n{F}"),
    "a closing tag inside": (f"{A}\n\n{F}bonsai-spoiler\n</bonsai-spoiler>\n{F}", A),
    "a closing tag beside the end mark": (f"{A}\n\n{F}bonsai-spoiler\n{F}</bonsai-spoiler>", A),
    "a closing tag beside, a blank between": (f"{A}\n\n{F}bonsai-spoiler\n{F} </bonsai-spoiler>\n{F}", A),
    "nothing else in the answer": (BOX, ""),
}

# Left exactly as written: a part with words, marks nobody can place, or a place where taking the marks out could
# change how the lines below are read. The screen shows an empty part here as not there.
KEPT = {
    "a part with words": f"{A}\n\n{cover('He falls.')}",
    "words beside the opening mark": f"{A}\n\n{F}bonsai-spoiler He falls.\n{F}",
    "one stray sign": f"{A}\n\n{cover('!')}",
    "an empty part inside a code box": f"{F}\n{BOX}\nShe dies.\n{F}",
    "an empty part inside a longer box": f"{F}`\n{BOX}\n{F}`",
    "a part whose words start below a closing tag": f"{F}bonsai-spoiler\n{F}</bonsai-spoiler>\nShe dies.\n{F}",
    "indented lines below": f"- Step.\n\n{F}bonsai-spoiler\n{F}\n    {F}\n    She dies.",
    "a numbered step with more below": f"1. Go.\n2. {F}bonsai-spoiler\n   {F}\n3. Rest.",
    "indented as code": f"{A}\n\n    {F}bonsai-spoiler\n    {F}",
    # The screen took the part on step 10 for broken and kept the one above shut; gone, that one opened by its name.
    "a step under a part with words": f"{cover('She falls.')}\n\n    Rest.\n\n10. {F}bonsai-spoiler\n    {F}",
    # The screen read the step below as the cover's own words and hid it; without the part it stood in view.
    "set further in than the list item": f"* Go.\n\n    {F}bonsai-spoiler\n    \n    {F}\n* She dies.",
    "a mark stuck to a word above": f"He falls.{F}\n\n{BOX}\n\n{cover('She dies.')}",
    "a long row of marks above": f"{F}{F}bonsai\n\n{BOX}\nShe dies.",
    "the second mark starts a box": f"{F}bonsai-spoiler\n{F}ini\nShe dies.\n{F}",
    "a step's mark under words, which starts no list": f"Go.\n10. {F}bonsai-spoiler\n    {F}",
    # The screen covers the words in a box a stray mark opened only because a hidden part stands above it.
    "a stray mark below": f"{BOX}\n{F}\nShe dies.",
    "a stray mark below, after words": f"{A}\n\n{BOX}\n\n{F}\nShe dies.",
    "a stray mark below a second, empty part": f"{cover('He falls.')}\n\n~~~bonsai-spoiler\n~~~\n\n{F}\nShe dies.",
    "a code box below": f"{A}\n\n{BOX}\n\n{F}\nfps 60\n{F}",
    "a part with words below": f"{BOX}\n\n{cover('He falls.')}",
    # Taken out, the empty line left in its place let the screen number the list on, and "11." held no cover.
    "a list below that the screen would number on": f"10. Step.\n{BOX}\n1. {F}bonsai-spoiler\n   She dies.\n   {F}",
    "a mark set far in below": f"{A}\n\n{BOX}\nShe dies.\n    {F}",
}


class AFinishedAnswerKeepsNoEmptyHiddenPart(unittest.TestCase):
    def test_an_empty_part_is_taken_out_wherever_it_stands(self) -> None:
        for name, (written, kept) in GONE.items():
            for whole in (True, False):
                with self.subTest(name, whole=whole):
                    self.assertEqual(end_cut_answer_cleanly(written, answer_is_whole=whole), kept)

    def test_where_the_marks_cannot_be_placed_the_text_stays(self) -> None:
        for name, written in KEPT.items():
            with self.subTest(name):
                self.assertEqual(end_cut_answer_cleanly(written, answer_is_whole=True), written)

    def test_twice_is_the_same_as_once(self) -> None:
        for name, (written, kept) in GONE.items():
            with self.subTest(name):
                self.assertEqual(end_cut_answer_cleanly(kept, answer_is_whole=True), kept)


class TheAskSavesNoEmptyHiddenPart(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def test_the_saved_answer_has_no_empty_part(self) -> None:
        state = await self.ask([reply(f"{A}\n\n{BOX}")])
        self.assertNotIn("bonsai-spoiler", self.shown(state))
        self.assertIn("rest at the bench", self.shown(state))

    async def test_an_answer_that_was_only_an_empty_part_says_there_was_none(self) -> None:
        state = await self.ask([reply(BOX)])
        self.assertNotIn("bonsai-spoiler", self.shown(state))
        self.assertIn("No response text.", self.shown(state))

    async def test_a_part_with_words_is_still_saved(self) -> None:
        state = await self.ask([reply(f"{A}\n\n{cover('He falls.')}\n\n{BOX}")])
        self.assertEqual(self.shown(state).count("bonsai-spoiler"), 1)
        self.assertIn("He falls.", self.shown(state))


if __name__ == "__main__":
    unittest.main()
