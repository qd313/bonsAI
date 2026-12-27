"""Title: The hidden-words comparison can still see

Purpose: In a few seconds, check the parts of scripts/hidden_words/compare.py that decide whether it would see a
    word open: the made-up answers, the counting and the leak it puts in on purpose.
Used for: the ordinary back-end test run.
Solves: The comparison is only run by hand, on a change to the covers. A change elsewhere (a moved function, a new
    mark) could leave it blind until someone trusted its zero.
Does not: Run the whole comparison, or start the screen reader (the comparison checks its own reader each run).
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

from script_loader import REPO_ROOT, find_script, load_script

compare = load_script("compare", "hidden_words_compare")
hw_drive = load_script("hw_drive", "hidden_words_drive")
hw_answers = sys.modules["hw_answers"]
hw_ways = sys.modules["hw_ways"]
hw_count = sys.modules["hw_count"]


def _read(open_text: str, shut_text: str = ""):
    return hw_count.reading(open_text, shut_text)


def _outside_covers(raw: str) -> str:
    """The answer without its tidy covers: a mark on its own line, words, the same mark on its own line."""
    return re.sub(r"(```|~~~)bonsai-spoiler\n.*?\n\W*\1", "", raw, flags=re.S)


class AnswersTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.cases = hw_ways.made_up(REPO_ROOT, 5, 60)

    def test_the_same_seed_makes_the_same_answers(self):
        self.assertEqual(self.cases, hw_ways.made_up(REPO_ROOT, 5, 60))
        self.assertNotEqual(self.cases, hw_ways.made_up(REPO_ROOT, 6, 60))

    def test_every_answer_is_run_with_a_protected_name_and_without(self):
        by_way = {way: [c for c in self.cases if c["way"] == way] for way in ("found", "none", "asked+found", "asked")}
        self.assertEqual(len({len(cases) for cases in by_way.values()}), 1)
        self.assertEqual([c["raw"] for c in by_way["found"]], [c["raw"] for c in by_way["none"]])
        self.assertEqual([c["raw"] for c in by_way["asked+found"]], [c["raw"] for c in by_way["asked"]])
        for way, cases in by_way.items():
            self.assertTrue(all(bool(c["titles"]) == way.endswith("found") for c in cases), way)

    def test_every_answer_is_also_run_asking_about_a_name_its_own_words_say(self):
        asked = [c for c in self.cases if c["way"].startswith("asked")]
        for case in asked:
            self.assertEqual(case["question"], "How do I beat Grimthak?")
            self.assertNotIn("Grimthak", " ".join(case["titles"]) + case["written"])
            self.assertIn("Grimthak", _outside_covers(case["raw"]), case["raw"])
        self.assertTrue(any(re.search(r"(?m)^- Grimthak", c["raw"]) for c in asked), "in a list too")
        self.assertFalse(any("Grimthak" in c["raw"] for c in self.cases if not c["way"].startswith("asked")))


class CountingTest(unittest.TestCase):
    def _moment(self, before, after, end=None, written="Hollow Knight", live=False):
        secret = hw_count.secret_test(written)
        return hw_count.compare_moment(before, after, end or before, secret, live)

    def test_a_hidden_word_that_opens_is_counted(self):
        found = self._moment(_read("Go left.", "SECRET1"), _read("Go left. SECRET1"))
        self.assertEqual(found["opened_new"], ["SECRET1"])
        found = self._moment(_read("", "Hollow Knight"), _read("Hollow Knight"))
        self.assertEqual(sorted(found["opened_new"]), ["Hollow", "Knight"])

    def test_without_a_name_the_names_words_are_no_secret(self):
        found = self._moment(_read(""), _read("The Hollow Knight SECNAM1 wakes."), written="")
        self.assertEqual(found["opened_new"], [])

    def test_what_the_old_finished_answer_showed_is_told_apart(self):
        end = _read("Go. SECRET12 now.")
        for half_typed_or_whole in ("Go. SECRET12", "Go. SECRET1"):
            found = self._moment(_read("Go."), _read(half_typed_or_whole), end, live=True)
            self.assertEqual(found["opened_new"], [], half_typed_or_whole)
            self.assertEqual(len(found["opened_seen"]), 1)

    def test_covered_more_and_words_gone(self):
        found = self._moment(_read("Rest at the bench."), _read("Rest", "at the"))
        self.assertEqual(sorted(found["shut"]), ["at", "the"])
        self.assertEqual(found["lost"], ["bench"])

    def test_a_saved_answers_hidden_words_are_the_ones_the_old_code_covered(self):
        before = _read("The boss is", "Nosk")
        found = hw_count.compare_moment(before, _read("The boss is Nosk"), before, None, live=False)
        self.assertEqual(found["opened_new"], ["Nosk"])

    def test_a_leak_that_is_not_seen_is_named(self):
        tally = hw_count.Tally()
        self.assertEqual(len(compare.plant_not_seen(tally)), 10)
        case = {"set": "marks", "raw": "SECRET1", "titles": ["Hollow Knight"], "written": "Hollow Knight"}
        shut, seen = (*_read("", "SECRET1"), "a"), (*_read("SECRET1"), "b")
        hw_count.count_case(tally, case, "answer", [7], shut, [shut], seen, [seen])
        self.assertNotIn("answer, finished, with a name", compare.plant_not_seen(tally))
        self.assertIn("answer, finished, without a name", compare.plant_not_seen(tally))
        self.assertIn("answer, finished, with a name, asking about a boss", compare.plant_not_seen(tally))


class LeakInTheDriverTest(unittest.TestCase):
    """The leak goes in where the product hands a text on, after the product's own steps have run."""

    def test_the_planted_leak_reaches_the_finished_and_the_live_texts(self):
        raw = "Go left.\n```bonsai-spoiler\nSECRET1 one\n```\nHollow Knight SECNAM2 wakes."
        cases = [{"set": "marks", "raw": raw, "titles": ["Hollow Knight"], "written": "Hollow Knight",
                  "question": "How do I beat Grimthak?", "mode": "strategy", "think": True, "near": []}]
        with tempfile.TemporaryDirectory() as tmp:
            asked = Path(tmp) / "cases.json"
            asked.write_text(json.dumps(cases), encoding="utf-8")
            runs = []
            for name, flags in (("clean", []), ("planted", ["--plant"])):
                out = Path(tmp) / f"{name}.json"
                subprocess.run([sys.executable, "-B", str(find_script("hw_drive")), str(REPO_ROOT), str(asked),
                                str(out), *flags], check=True, capture_output=True, timeout=60)
                driven = json.loads(out.read_text(encoding="utf-8"))
                row, texts = driven["rows"][0], driven["texts"]
                self.assertEqual(row["asked"], "Grimthak")  # the screen is told, as the plugin tells it
                runs.append((texts[row["fin"]], [texts[t] for t in row["live"]], texts[row["think_fin"]]))
        (fin, live, thinking), (bad_fin, bad_live, bad_thinking) = runs
        self.assertIn("bonsai-spoiler", fin)
        self.assertNotIn("bonsai-spoiler", bad_fin)
        self.assertIn("SECRET1", bad_fin)
        self.assertGreater(len(live), 5)
        self.assertTrue(any("SECRET1" in t and "bonsai-spoiler" in t for t in live))
        self.assertFalse(any("bonsai-spoiler" in t for t in bad_live))
        self.assertNotIn("SECNAM2", thinking)
        self.assertIn("SECNAM2", bad_thinking)


class OlderCodeTest(unittest.TestCase):
    def test_a_released_version_gets_as_many_values_as_it_knows(self):
        """0.7.0's last cleaning step took no earlier questions: the run stopped there with nothing compared."""
        self.assertEqual(hw_drive.as_many_as_it_takes(lambda a, b: (a, b), 1, 2, 3), (1, 2))
        self.assertEqual(hw_drive.as_many_as_it_takes(lambda a, b, c: (a, b, c), 1, 2, 3), (1, 2, 3))


if __name__ == "__main__":
    unittest.main()
