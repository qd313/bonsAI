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
import types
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
        asked = [c for c in self.cases if c["way"].startswith("asked") and c["set"] != "fixed"]
        for case in asked:
            self.assertEqual(case["question"], "How do I beat Grimthak?")
            self.assertNotIn("Grimthak", " ".join(case["titles"]) + case["written"])
            lines = [line for line in case["raw"].split("\n") if "Grimthak" in line]
            self.assertTrue(lines, case["raw"])  # a line of its own, never the body of a tidy cover
            self.assertNotRegex(case["raw"], r"bonsai-spoiler\n[^\n]*Grimthak[^\n]*\n[ >]*(```|~~~)")
        self.assertTrue(any(re.search(r"(?m)^- Grimthak", c["raw"]) for c in asked), "in a list too")
        self.assertFalse(any("Grimthak" in c["raw"] for c in self.cases
                             if c["way"] in ("found", "none") and c["set"] != "fixed"))


class SlipsTest(unittest.TestCase):
    """The mistakes a small AI makes with a cover's end mark, and today's shapes of them."""

    @classmethod
    def setUpClass(cls):
        cases = hw_ways.made_up(REPO_ROOT, 5, 120)
        cls.plain = [c for c in cases if c["way"] == "none"]
        cls.fixed = [c for c in cases if c["set"] == "fixed"]

    def test_the_slips_weigh_more_than_any_other_kind_of_answer(self):
        count = {name: sum(c["set"] == name for c in self.plain) for name in ("slips", "marks", "stream", "boxes")}
        self.assertGreaterEqual(count["slips"], 2 * max(count["marks"], count["stream"], count["boxes"]))

    def test_every_slip_is_made_with_every_thing_below_it(self):
        raws = [c["raw"] for c in self.plain if c["set"] == "slips"]
        wanted = {
            "end mark stuck to the last word": r"SECRET\d+\.(```|~~~)",
            "end mark four blanks in": r"SECRET\d+\.\n {4,}(```|~~~)",
            "behind a bullet": r"(?m)^- (```|~~~)`?bonsai-spoiler",
            "on step 10": r"(?m)^10\. (```|~~~)`?bonsai-spoiler",
            "bullet in a bullet": r"(?m)^  - (```|~~~)`?bonsai-spoiler",
            "plain box below": r"```\nfps 60\n```",
            "box with a name below": r"```bash\n",
            "lone mark below": r"\n\n```(\n\n|$)",
            "second cover": r"(?s)bonsai-spoiler.*bonsai-spoiler",
        }
        for name, shape in wanted.items():
            self.assertTrue(any(re.search(shape, raw) for raw in raws), name)
        self.assertTrue(any(raw.count("bonsai-spoiler") == 1 and not re.search(r"SECRET\d+\.\s*(```|~~~)", raw)
                            for raw in raws), "end mark forgotten")

    def test_todays_shapes_always_run_in_every_way_and_letter_by_letter(self):
        shapes = {c["shape"] for c in self.fixed}
        for shape in ("stuck end mark, plain box below", "forgotten end mark, code box below", "end mark four blanks in",
                      "too far in behind a bullet", "step 10 and on", "bullet in a bullet", "lone mark below"):
            self.assertIn(shape, shapes)
        for shape in shapes:
            self.assertEqual({c["way"] for c in self.fixed if c["shape"] == shape},
                             {"found", "none", "asked+found", "asked", "unfound+found", "unfound"}, shape)
        for case in self.fixed:
            self.assertEqual(case["near"], [[0, len(case["raw"]) + 1]])
            self.assertIn("Grimthak", case["raw"], case["shape"])
        few = hw_ways.made_up(REPO_ROOT, 9, 5)  # they do not hang on the seed or the size
        self.assertEqual([c["raw"] for c in few if c["set"] == "fixed"], [c["raw"] for c in self.fixed])


class BossWithoutANoteTest(unittest.TestCase):
    """A boss the library knows and no note of the turn brought (spoilers/unfound_boss_names.py)."""

    def test_such_a_boss_is_run_alone_and_beside_a_found_one(self):
        cases = hw_ways.made_up(REPO_ROOT, 5, 120)
        alone = [c for c in cases if c["way"] == "unfound"]
        beside = [c for c in cases if c["way"] == "unfound+found"]
        self.assertEqual(len(alone), len(beside))
        self.assertGreater(len([c for c in alone if c["set"] != "fixed"]), 30)
        self.assertTrue(all(c["unfound"] and not c["titles"] for c in alone))
        self.assertTrue(all(c["unfound"] and c["titles"] for c in beside))
        self.assertTrue(all(c["unfound"] == [] for c in cases if not c["way"].startswith("unfound")))

    def test_a_copy_that_does_not_know_the_mark_gets_no_such_name(self):
        class Mark(str):
            pass

        hw_drive = load_script("hw_drive", "hidden_words_drive")
        case = {"question": "Where is the key?", "titles": ["Vesk"], "unfound": ["Pale Warden", "Vesk"]}
        protect = lambda _question, titles: list(titles)
        names = hw_drive.turn_names(types.SimpleNamespace(protected_spoiler_names=protect, unfound_mark=Mark), case)
        self.assertEqual([(str(n), isinstance(n, Mark)) for n in names], [("Vesk", False), ("Pale Warden", True)])
        older = types.SimpleNamespace(protected_spoiler_names=protect, unfound_mark=None)
        self.assertEqual(hw_drive.turn_names(older, case), ["Vesk"])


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
        self.assertEqual(len(compare.plant_not_seen(tally)), 16)
        case = {"set": "marks", "raw": "SECRET1", "titles": ["Hollow Knight"], "written": "Hollow Knight"}
        shut, seen = (*_read("", "SECRET1"), "a"), (*_read("SECRET1"), "b")
        hw_count.count_case(tally, case, "answer", [7], shut, [shut], seen, [seen])
        self.assertNotIn("answer, finished, with a name", compare.plant_not_seen(tally))
        self.assertIn("answer, finished, without a name", compare.plant_not_seen(tally))
        self.assertIn("answer, finished, with a name, asking about a boss", compare.plant_not_seen(tally))


class ShapeNamesTest(unittest.TestCase):
    def test_a_fixed_shape_that_opens_is_named(self):
        tally = hw_count.Tally()
        case = {"set": "fixed", "shape": "lone mark below", "way": "asked+found", "raw": "SECRET1",
                "titles": ["Vesk"], "written": "Vesk"}
        shut, seen = (*_read("", "SECRET1"), "a"), (*_read("SECRET1"), "b")
        hw_count.count_case(tally, case, "answer", [7], shut, [shut], seen, [seen])
        self.assertEqual(compare.shape_lines(tally, "shape"), ["    lone mark below: finished and written (asked+found)"])


class FixedBarTest(unittest.TestCase):
    """In the fixed shapes no hidden word may be readable in the new code at all, whatever the old code did."""

    CASE = {"set": "fixed", "shape": "lone mark below", "way": "asked", "raw": "SECRET1", "titles": [], "written": ""}

    def test_a_hidden_word_on_show_breaks_the_bar_with_no_older_reading_at_all(self):
        tally = hw_count.Tally()
        shut, seen = (*_read("", "SECRET1"), "a"), (*_read("SECRET1"), "b")
        hw_count.count_bar(tally, self.CASE, [3, 7], shut, [shut, shut])
        self.assertEqual(compare.bar_lines(tally), (0, []))
        hw_count.count_bar(tally, self.CASE, [3, 7], seen, [shut, seen])
        count, lines = compare.bar_lines(tally)
        self.assertEqual(count, 2)  # once finished, once while written
        self.assertIn("    lone mark below: finished and written (asked)", lines)

    def test_a_moment_only_the_bar_had_read_is_not_compared(self):
        tally = hw_count.Tally()
        seen = (*_read("SECRET1"), "b")
        hw_count.count_case(tally, self.CASE, "answer", [3], seen, [None], seen, [seen])
        self.assertEqual(tally.rows, {})

    def test_it_can_be_run_without_an_older_copy(self):
        self.assertIsNone(compare.arguments(["--after", "HEAD"]).before)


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
