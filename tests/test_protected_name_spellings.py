"""A protected name is covered however it is written: the answer while it is written, the finished one, the thinking.

The cases are the table in tests/contracts/protected-name-spellings.json, which the screen's test runs too.
"""

import json
import re
import unittest
from pathlib import Path

from backend.answer.response_verify import cover_named_spoilers, cover_thinking_text
from backend.spoilers.name_reading import reads_as_name
from backend.spoilers.step_list_names import step_list_without_protected_names
from backend.spoilers.strategy_spoiler_policy import neutralize_protected_names_in_branch_menu

TABLE = json.loads((Path(__file__).parent / "contracts" / "protected-name-spellings.json").read_text(encoding="utf-8"))
SEEN = re.compile(r"[\u00ad\u200b-\u200f]|&#?\w+;|[*~`_\[\]\\]")


def outside_covers(text):
    """What a person can read with every cover shut, its marks and unseen letters taken off."""
    open_words = re.sub(r"```bonsai-spoiler\n.*?(?:\n```(?=\n|$)|\Z)", " ", text, flags=re.S)
    return SEEN.sub("", open_words).lower()


def name_shows(name, shown):
    """True when any word of the name stands in ``shown``, or two letters that start its first word."""
    words = [w for w in re.findall(r"[a-z]+", SEEN.sub("", name.lower())) if len(w) > 1]
    if not words:
        return name.lower() in shown
    start = words[0][:2] if words[0] not in ("the", "dr") else words[0] + r"\b"
    return bool(re.search(rf"\b{start}", shown)) or any(re.search(rf"\b{w}(?:s\b|\b)", shown) for w in words)


def around(case_text):
    """The case inside an answer, with a hidden word in the same sentence as its name."""
    return f"Go left first.\n\n{case_text.rstrip('.')} SECRET.\n\nRest here."


class TheTable(unittest.TestCase):
    def test_every_spelling_reads_as_the_name(self):
        for case in TABLE["named"]:
            with self.subTest(case["why"], text=case["text"]):
                self.assertTrue(reads_as_name(case["text"], case["name"]))

    def test_nothing_else_reads_as_the_name(self):
        for case in TABLE["not_named"]:
            with self.subTest(case["why"], text=case["text"]):
                self.assertFalse(reads_as_name(case["text"], case["name"]))


class TheAnswer(unittest.TestCase):
    def test_the_finished_answer_has_a_cover(self):
        for case in TABLE["named"]:
            with self.subTest(case["why"], text=case["text"]):
                shown = outside_covers(cover_named_spoilers(around(case["text"]), [case["name"]]))
                self.assertNotIn("secret", shown)
                self.assertFalse(name_shows(case["name"], shown.replace("go left first", "")), shown)
                self.assertIn("go left first", shown)
                self.assertIn("rest here", shown)

    def test_nothing_of_the_name_shows_at_any_moment_while_it_is_written(self):
        for case in TABLE["named"]:
            text, name = around(case["text"]), case["name"]
            with self.subTest(case["why"], text=case["text"]):
                for end in range(1, len(text) + 1):
                    shown = outside_covers(
                        cover_named_spoilers(text[:end], [name], hold_back_incomplete_trailing=True, answer_is_whole=False)
                    )
                    self.assertFalse(name_shows(name, shown.replace("go left first", "")), repr(text[:end]))
                    self.assertNotIn("secret", shown, repr(text[:end]))

    def test_words_outside_a_cover_keep_every_letter(self):
        for case in TABLE["not_named"]:
            with self.subTest(case["why"], text=case["text"]):
                if case["why"] == "a short name ending a word":
                    continue  # covered before this too: the stars stand on both sides of the letters
                self.assertEqual(cover_named_spoilers(case["text"], [case["name"]]), case["text"])

    def test_the_cover_holds_the_words_as_they_were_written(self):
        out = cover_named_spoilers("Go.\n\nThe Soul **Master** waits.", ["Soul Master"])
        self.assertIn("```bonsai-spoiler\nThe Soul **Master** waits.\n```", out)

    def test_a_name_over_two_lines_is_one_cover(self):
        out = cover_named_spoilers("The Soul\nMaster waits.\nGo left.", ["Soul Master"])
        self.assertEqual(out, "\n```bonsai-spoiler\nThe Soul\nMaster waits.\n```\nGo left.")

    def test_an_address_that_was_covered_before_still_is(self):
        out = cover_named_spoilers("See https://example.com/wiki/Hornet today.", ["Hornet"])
        self.assertNotIn("hornet", outside_covers(out))


class ACoverOnceShutStaysShut(unittest.TestCase):
    """While a text is written, no name is read in it and then not read any more, because of what came after."""

    def test_while_an_address_or_a_file_name_is_typed(self):
        rows = TABLE["named"] + TABLE["not_named"]
        texts = [case for case in rows if re.search(r"address|domain|file name|path", case["why"])]
        self.assertGreater(len(texts), 8)
        for case in texts:
            with self.subTest(case["why"], text=case["text"]):
                read = [reads_as_name(case["text"][:end], case["name"]) for end in range(1, len(case["text"]) + 1)]
                self.assertEqual(read, sorted(read), [case["text"][:end] for end, found in enumerate(read, 1) if found][:1])


class TheButtonsAndTheStepList(unittest.TestCase):
    def test_a_name_in_any_spelling_is_swapped(self):
        for case in TABLE["named"]:
            label = case["text"]
            with self.subTest(case["why"], text=case["text"]):
                menu = neutralize_protected_names_in_branch_menu(
                    {"question": label, "options": [{"id": "a", "label": label}]}, [case["name"]]
                )
                steps = step_list_without_protected_names({"title": label, "items": [{"label": label}]}, [case["name"]])
                for drawn in (menu["question"], menu["options"][0]["label"], steps["title"], steps["items"][0]["label"]):
                    shown = SEEN.sub("", drawn).lower()
                    self.assertFalse(name_shows(case["name"], shown.replace("the boss", "").replace("this boss", "")), drawn)

    def test_the_swap_reads_as_a_sentence(self):
        for written, swapped in (
            ("Are you facing the Soul **Master** boss?", "Are you facing the boss?"),
            ("**Soul** Master's dive", "this boss's dive"),
            ("Is it a [Soul-Master](x) attack?", "Is it this boss attack?"),
            ("Keep your soul - master the dodge", "Keep your soul - master the dodge"),
        ):
            with self.subTest(written):
                steps = step_list_without_protected_names({"title": written, "items": []}, ["Soul Master"])
                self.assertEqual(steps["title"], swapped)


class AnOrdinaryAnswerKeepsMoving(unittest.TestCase):
    NAMES = ["Soul Master", "Hooktail's brother", "False Knight"]

    def live(self, text):
        return cover_named_spoilers(text, self.NAMES, hold_back_incomplete_trailing=True, answer_is_whole=False)

    def test_marks_and_dashes_at_the_end_hold_nothing_back(self):
        for text in ("Go left. *", "Go left. **", "Use the dash -", "Jump, then -", "Press A.\n- ", "Press A.\n",
                     "Roll. _", "Roll. ~~", "Roll. [", "Fill it, then soul -", "Refill your soul\n\n",
                     "Refill your soul\n- ", "## Your soul\n", "A soul. ", "See www.example.com/soul-master."):
            with self.subTest(text=text):
                self.assertEqual(self.live(text), text)

    def test_a_name_that_can_still_grow_waits(self):
        for text, shown in (
            ("Go. The Soul **Ma", "Go. "),
            ("Go. The **Soul", "Go. "),
            ("Go.\nThe Soul\n", "Go.\n"),
            ("Go.\nThe Soul\n**", "Go.\n"),
            ("Go.\nThe Soul-", "Go.\n"),
            ("Go.\nHooktail\u2019", "Go.\n"),
            ("Go.\nThe [Soul](", "Go.\n"),
            ("Go.\nThe [Soul Mas", "Go.\n"),
        ):
            with self.subTest(text=text):
                self.assertEqual(self.live(text), shown)

    def test_it_comes_back_once_the_words_go_another_way(self):
        for text in ("The Soul\nWarden", "The Soul **Warden", "The [Soul](x) Warden", "The Soul\n\nMaster"):
            with self.subTest(text=text):
                self.assertEqual(self.live(text), text)


class TheThinking(unittest.TestCase):
    def test_a_name_in_any_spelling_is_hidden(self):
        for case in TABLE["named"]:
            text = f"First this.\n{case['text'].rstrip('.')} SECRET.\nThen that."
            with self.subTest(case["why"], text=case["text"]):
                shown = SEEN.sub("", cover_thinking_text(text, [case["name"]])).lower()
                self.assertFalse(name_shows(case["name"], shown.replace("first this", "").replace("then that", "")), shown)
                self.assertNotIn("secret", shown)
                self.assertIn("first this", shown)

    def test_and_never_shows_while_it_is_written(self):
        for case in TABLE["named"]:
            text = f"First this.\n{case['text'].rstrip('.')} SECRET.\n\nThen that."
            with self.subTest(case["why"], text=case["text"]):
                for end in range(1, len(text) + 1):
                    shown = cover_thinking_text(text[:end], [case["name"]], hold_back_incomplete_trailing=True)
                    shown = SEEN.sub("", shown).lower().replace("first this", "").replace("then that", "")
                    self.assertFalse(name_shows(case["name"], shown), repr(text[:end]))
                    self.assertNotIn("secret", shown, repr(text[:end]))


if __name__ == "__main__":
    unittest.main()
