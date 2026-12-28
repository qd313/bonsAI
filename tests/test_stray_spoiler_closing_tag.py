"""Title: A stray "</bonsai-spoiler>" tag is not printed as words

Purpose: The AI sometimes writes the closing tag of a cover that no tag opened. The panel drew it as words.
Used for: plan 118, package 48. Each made-up answer goes through the answer path with a fake stream, and the finished
text and every live text are read.
Solves: The tag in the answer and in the saved chat.
Does not: Make a cover out of words the AI only wrapped in tags.

How it works: the shapes are the ones a model wrote in the answer tests (a long paragraph between two tags, whose
opening tag the plugin already takes out) and the places a tag can stand near a cover. In the last group the tag must
stay: without it a mark would end a cover early and show hidden words.
"""

import unittest

from fake_ollama_stream import ask_with_fake_pieces
from stand_in_ask_harness import readable_outside_a_cover
from backend.answer.stray_spoiler_closers import drop_stray_spoiler_closers

F = "```"
TAG = "</bonsai-spoiler>"
LONG = (
    "Legendary enemies are tough because at about half their health they heal completely and gain a new ability. "
    "Do not waste your time on them in the first half of the fight, and keep your best chems and your critical hits "
    "for the second half, when the fight is decided. That is usually the mistake people make."
)
COVER = f"{F}bonsai-spoiler\nSECRET one\n{F}"

# (what was written, what is shown)
SHOWN = {
    "a paragraph between two tags": (f"<bonsai-spoiler>{LONG}{TAG}\n\nAre you in a fight?", f"{LONG}\n\nAre you in a fight?"),
    "in the middle of a sentence": (f"Go left.{TAG} Then heal.", "Go left. Then heal."),
    "another spelling": ("Go left.</Bonsai_Spoiler> Then heal.", "Go left. Then heal."),
    "under a cover": (f"{COVER}\n{TAG}\nThen heal.", f"{COVER}\n\nThen heal."),
    "inside a cover": (f"{F}bonsai-spoiler\nSECRET one\n{TAG}\n{F}\nThen heal.", f"{F}bonsai-spoiler\nSECRET one\n\n{F}\nThen heal."),
}
STAYS = {
    "beside a closing mark": f"{F}bonsai-spoiler\nSECRET one\n{F} {TAG}\nSECRET two",
    "stuck to a closing mark": f"{F}bonsai-spoiler\nSECRET one\n{F}{TAG}\nSECRET two",
    "a sentence and the tag beside a closing mark": f"{F}bonsai-spoiler\nSECRET one\n{F} Then heal.{TAG}\nSECRET two",
    "in front of a bare mark": f"{F}bonsai-spoiler\nSECRET one\n{TAG}{F}\nSECRET two",
}


def asked(written: str, mode: str) -> tuple[str, list[str]]:
    frames: list[str] = []
    out = ask_with_fake_pieces(written, mode=mode, chunk=4, on_delta=lambda text, *a, **kw: frames.append(text))
    return out["response"].strip(), frames


class TheTagGoes(unittest.TestCase):
    def test_the_words_stay_and_the_tag_does_not(self) -> None:
        for how, (written, shown) in SHOWN.items():
            for mode in ("speed", "strategy"):
                with self.subTest(how=how, mode=mode):
                    answer, frames = asked(written, mode)
                    self.assertEqual(answer, shown)
                    self.assertFalse(readable_outside_a_cover(answer, "SECRET"), answer)
                    for live in frames:
                        self.assertNotIn(TAG[:-1].lower(), live.lower())
                        self.assertFalse(readable_outside_a_cover(live, "SECRET"), live)

    def test_a_cover_under_the_tag_is_still_a_cover(self) -> None:
        for written in (f"Intro.\n\n{TAG}\n{COVER}", f"Intro.\n\n{TAG}{COVER}"):
            with self.subTest(written=written[:30]):
                answer, _frames = asked(written, "speed")
                self.assertNotIn(TAG, answer)
                self.assertFalse(readable_outside_a_cover(answer, "SECRET"), answer)

    def test_it_goes_out_of_a_cover_written_on_one_line(self) -> None:
        answer, _frames = asked(f"{F}bonsai-spoiler SECRET one{TAG} {F}", "speed")
        self.assertEqual(answer, f"{F}bonsai-spoiler SECRET one {F}")  # the screen reads this as a cover


class TheTagStaysWhereItHoldsACoverShut(unittest.TestCase):
    def test_nothing_is_uncovered(self) -> None:
        for how, written in STAYS.items():
            with self.subTest(how=how):
                answer, frames = asked(written, "speed")
                for text in (answer, *frames):
                    self.assertFalse(readable_outside_a_cover(text, "SECRET"), text)

    def test_a_tag_with_its_opening_tag_or_quoted_as_code_is_left(self) -> None:
        for text in (f"<bonsai-spoiler>words{TAG}", f"The tag `{TAG}` ends it."):
            with self.subTest(text=text):
                self.assertEqual(drop_stray_spoiler_closers(text), text)


if __name__ == "__main__":
    unittest.main()
