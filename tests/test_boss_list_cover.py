"""Title: What an answer to "which bosses are there" opens, and what it keeps covered

Purpose: With a list of bosses asked for, a sentence that names one is readable unless it tells a story or names a
boss a list may not show. A hidden part the AI drew opens only when it holds nothing but the list.
Used for: backend/spoilers/boss_list_cover.py, through answer/response_verify.cover_named_spoilers.
Solves: The rule has many edges, and each wrong one shows a hidden word.
Does not: Test which question asks (test_boss_list_question.py) or the whole ask (test_boss_list_answer.py).
"""

from __future__ import annotations

import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from test_unfound_boss_is_covered import _readable  # noqa: E402

from backend.answer.response_verify import cover_named_spoilers  # noqa: E402
from backend.spoilers.boss_list_cover import BossList, TurnNames  # noqa: E402
from backend.spoilers.ending_question_cover import speaks_of_an_ending  # noqa: E402

F = "```"
BOSSES = ["False Knight", "Hornet", "Gruz Mother"]
NAMES = TurnNames(
    [*BOSSES, "The Radiance"],
    BossList(frozenset(BOSSES), speaks_of_an_ending, ("Forgotten Crossroads", "Greenpath"), ("Left 4 Dead",)),
)


def _hidden(words: str) -> str:
    return f"{F}bonsai-spoiler\n{words}\n{F}"


class SentencesOfAListAnswer(unittest.TestCase):
    def _shows(self, text: str) -> str:
        return _readable(cover_named_spoilers(text, NAMES))

    def test_names_show_also_one_that_holds_a_story_word(self) -> None:
        shown = self._shows("- False Knight\n- Gruz Mother\nLeft 4 Dead has no Hornet.")
        for name in ("false knight", "gruz mother", "hornet"):
            self.assertIn(name, shown)

    def test_the_order_of_the_fights_is_not_a_story(self) -> None:
        for sentence in (
            "After beating Hornet, the next boss is the Gruz Mother.", "Once you defeat Hornet you face False Knight.",
            "Hornet is a story boss.", "Hornet is one of the main story fights.",
        ):
            with self.subTest(sentence=sentence):
                self.assertIn("hornet", self._shows(sentence))

    def test_a_story_sentence_stays_covered(self) -> None:
        for sentence in (
            "Hornet is your sister.", "Hornet dies there.", "Hornet turns out to be SECRET.",
            "Once you beat Hornet the city floods.", "Hornet is secretly SECRET.", "Hornet betrays you.",
            "Hornet is the final boss.", "The traitor is someone you trust.\nIt is Hornet.",
            "After beating Hornet, you get the SECRET.", "Once you beat Hornet you face your father.",
            "Hornet knows the story of the king.", "Hornet is the Knight's sibling.", "Hornet was born there.",
            "Hornet served the Pale King.", "Hornet works for them.", "Hornet was created by them.",
            "Hornet is in fact one of them.",
        ):
            with self.subTest(sentence=sentence):
                self.assertNotIn("hornet", self._shows(sentence))

    def test_a_story_sentence_that_only_points_at_him_is_covered(self) -> None:
        for text in (
            "False Knight waits. He is your SECRET father. Hornet jumps.", "- Hornet\nShe dies, SECRET.",
            "- Hornet\n\nLater she is killed by SECRET.", "- Hornet\nSoon his daughter is SECRET.",
            "- Hornet\nThe boss is your SECRET mother.", "- Hornet\nIn truth it was SECRET all along.",
            f"- Hornet\n{_hidden('x')}\nShe dies, SECRET.",
        ):
            with self.subTest(text=text):
                self.assertNotIn("secret", self._shows(text))
                self.assertIn("hornet", self._shows(text))
                for end in range(1, len(text) + 1):
                    live = cover_named_spoilers(text[:end], NAMES, hold_back_incomplete_trailing=True)
                    self.assertNotIn("secret", _readable(live), text[:end])
                    self.assertNotIn("daughter", _readable(live), text[:end])

    def test_a_plain_sentence_that_points_at_him_stays(self) -> None:
        self.assertIn("she is very fast.", self._shows("- Hornet\nShe is very fast."))
        self.assertIn("it is your father's game.", self._shows("It is your father's game.\n- Hornet"))

    def test_a_boss_a_list_may_not_show_takes_his_sentence_with_him(self) -> None:
        shown = self._shows("Hornet guards The Radiance.\n- False Knight")
        self.assertNotIn("radiance", shown)
        self.assertNotIn("hornet", shown)
        self.assertIn("false knight", shown)

    def test_a_sentence_still_growing_waits(self) -> None:
        for so_far in ("- False Knight\n- Hornet", "- False Knight\n- Hornet is your fa"):
            shown = _readable(cover_named_spoilers(so_far, NAMES, hold_back_incomplete_trailing=True))
            self.assertIn("false knight", shown)
            self.assertNotIn("hornet", shown)


class HiddenPartsTheAiDrew(unittest.TestCase):
    def _opens(self, text: str) -> bool:
        return "false knight" in _readable(cover_named_spoilers(text, NAMES))

    def test_a_plain_list_opens(self) -> None:
        for words in (
            "False Knight", "1. False Knight\n2. Hornet (optional)", "- **False Knight** (Forgotten Crossroads)",
            "False Knight, the Gruz Mother and Hornet", "Optional bosses:\n* False Knight - Greenpath",
            "Greenpath:\n\u2022 False Knight in the Forgotten Crossroads",
        ):
            with self.subTest(words=words):
                self.assertTrue(self._opens(f"Bosses:\n{_hidden(words)}\nEnjoy."))
        self.assertTrue(self._opens(f"Bosses:\n{F}bonsai-spoiler False Knight, Hornet{F}\nEnjoy."))

    def test_anything_else_stays_shut(self) -> None:
        for words in (
            "False Knight is your brother", "False Knight\nThen the city falls", "False Knight\n- The Radiance",
            "False Knight\n- Dung Defender", "False Knight (dies)", "False Knight, Greenpath, SECRET",
            "False Knight??", "Forgotten Crossroads",
        ):
            with self.subTest(words=words):
                shown = _readable(cover_named_spoilers(f"Bosses:\n{_hidden(words)}\nEnjoy.", NAMES))
                self.assertNotIn(words.split("\n")[-1].lower(), shown)

    def test_a_name_that_answers_a_story_line_beside_it_stays_shut(self) -> None:
        self.assertFalse(self._opens(f"The traitor is:\n{_hidden('False Knight')}\nEnjoy."))
        self.assertFalse(self._opens(f"{_hidden('False Knight')}\nbetrays you."))
        self.assertFalse(self._opens(f"{F}bonsai-spoiler False Knight{F} betrays you.\n"))

    def test_words_behind_a_hidden_list_written_on_one_line_stay_as_they_were(self) -> None:
        """The plugin keeps what follows such a part covered too, so the part is not opened."""
        for text in (
            f"{F}bonsai-spoiler Hornet{F} SECRET knows.\nGood luck.",
            f"- {F}bonsai-spoiler Hornet{F} then SECRET.\nDone.",
            f"Look: {F}bonsai-spoiler Hornet{F}\nDone.",
        ):
            with self.subTest(text=text):
                self.assertEqual(cover_named_spoilers(text, NAMES), cover_named_spoilers(text, list(NAMES)))

    def test_unusual_marks_are_left_as_they_were(self) -> None:
        for text in (
            f"Go. {F}bonsai-spoiler\nFalse Knight{F}\nSECRET",
            f"{_hidden('False Knight')}\nRun `SECRET`.",
            f"~~~bonsai-spoiler\nFalse Knight\n~~~",
        ):
            with self.subTest(text=text):
                plain = cover_named_spoilers(text, list(NAMES))
                self.assertEqual(cover_named_spoilers(text, NAMES), plain)

    def test_a_menu_with_words_after_it_is_no_menu_at_the_end(self) -> None:
        """Left out of the look for unusual marks, only what stands at the very end of the answer."""
        menu = f'{F}bonsai-strategy-branches\n{{"question":"Where?"}}\n{F}'
        for text in (
            f"{menu} and\n<spoiler>Gruz Mother SECRET</spoiler>",
            f"{menu}\n<spoiler>Gruz Mother SECRET</spoiler>",
            f"{F}bonsai-strategy-branches\n<spoiler>Gruz Mother SECRET</spoiler>",
        ):
            with self.subTest(text=text):
                self.assertEqual(cover_named_spoilers(text, NAMES), cover_named_spoilers(text, list(NAMES)))
        self.assertNotIn("hornet", _readable(cover_named_spoilers("Spoiler: Hornet is there.", NAMES)))

    def test_a_choice_menu_below_changes_nothing(self) -> None:
        menu = f'{F}bonsai-strategy-branches\n{{"question":"Where?"}}\n{F}'
        for tail in (menu, menu[:14], menu[:30]):
            self.assertTrue(self._opens(f"{_hidden('False Knight')}\nEnjoy.\n{tail}"), tail)


if __name__ == "__main__":
    unittest.main()
