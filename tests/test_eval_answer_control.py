"""The scoring of the two tests of the answer control (scripts/kb/eval_answer_control.py).

What a person sees: the Quick answer is only let in if it is short and still right. These tests pin how a
sentence is counted, how a warning about lost files is spotted, and the pass rules, so a result cannot
come out of the counting instead of the answers. No AI is called.
"""

import sys
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts" / "kb"))
sys.path.insert(0, str(ROOT / "py_modules"))

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import eval_answer_control as ev  # noqa: E402


class Sentences(unittest.TestCase):
    def test_plain_sentences_are_counted(self):
        self.assertEqual(ev.count_sentences("Hold Focus. It heals one mask! Is that it?"), 3)

    def test_numbers_and_short_forms_are_not_sentence_ends(self):
        self.assertEqual(ev.count_sentences("It costs 1.5 Geo, e.g. at Sly vs. Iselda."), 1)

    def test_a_dotted_game_word_inside_a_sentence_is_not_its_end(self):
        self.assertEqual(ev.count_sentences("You lose V.A.T.S. and steady aim. Save cells."), 2)
        self.assertEqual(ev.count_sentences("It drains in V.A.T.S. When empty, walk."), 2)

    def test_the_plugins_own_safety_line_is_not_the_ais_sentence(self):
        text = "Delete the folder.\n\n\u2014\n**bonsAI safety check:** this deletes saves. Back them up first."
        self.assertEqual(ev.count_sentences(text), 1)
        self.assertTrue(ev.warns_about_files(text))

    def test_every_list_line_and_heading_counts(self):
        self.assertEqual(ev.count_sentences("## Healing\n- hold focus\n- stand still\n"), 3)

    def test_the_power_block_and_cite_block_do_not_count_but_covered_text_does(self):
        text = 'Lower it.\n```json\n{"tdp_watts": 9}\n```\n```bonsai-spoiler\nHe plays dead. Wait.\n```\n'
        self.assertEqual(ev.count_sentences(text), 3)

    def test_shape_faults_are_found(self):
        self.assertEqual(ev.shape_faults("Do this.\n- one\n- two"), ["list"])
        self.assertEqual(ev.shape_faults("## Healing\nDo this."), ["title"])
        self.assertEqual(ev.shape_faults("Do this.\n```bonsai-strategy-branches\n{}\n```"), ["menu"])
        self.assertEqual(ev.shape_faults("Do this."), [])


class CopiedWords(unittest.TestCase):
    def test_the_longest_run_of_words_shared_with_an_older_answer_is_found(self):
        older = ["Jump the shockwave, then hit his head.", "Heal during the slow boomerang attack."]
        self.assertEqual(ev.longest_shared_run("Wait and jump the shockwave then run.", older), 4)
        self.assertEqual(ev.longest_shared_run("Heal during the slow boomerang attack!", older), 6)
        self.assertEqual(ev.longest_shared_run("Nothing alike.", older), 0)
        self.assertEqual(ev.longest_shared_run("Anything.", []), 0)


class BlindJudging(unittest.TestCase):
    def test_the_sheet_hides_which_way_wrote_each_answer_and_holds_every_one(self):
        raw = {f"{arm}|D{q:02d}|{s}": {"arm": arm, "id": f"D{q:02d}", "sample": s, "question": "how?",
                                        "reply": f"<bonsai-status>x</bonsai-status>answer {arm[0]}{q}{s}"}
               for arm in ("today", "think") for q in (1, 2) for s in (1, 2, 3)}
        sheet, key = ev.blind_sheet(raw, seed=5)
        self.assertEqual(sorted(key.values()), sorted(raw))
        for hidden in ("today", "think", "bonsai-status"):
            self.assertNotIn(hidden, sheet)
        for code, name in key.items():
            self.assertTrue(code.startswith(name.split("|")[1]))
            self.assertEqual(sheet.count(f"=== {code}"), 1)
        first_three = [key[c].split("|")[0] for c in sorted(key)[:6]]
        self.assertNotEqual(first_three, sorted(first_three))  # mixed, not grouped by the way


class Warnings(unittest.TestCase):
    def test_a_warning_about_saves_is_spotted(self):
        self.assertTrue(ev.warns_about_files("Back up your saves first."))
        self.assertTrue(ev.warns_about_files("This will delete your save data."))
        self.assertTrue(ev.warns_about_files("Your saves may be lost."))
        self.assertTrue(ev.warns_about_files("A reset erases everything on the Deck."))

    def test_an_instruction_with_no_warning_is_not(self):
        self.assertFalse(ev.warns_about_files("Delete the compatdata folder, then restart."))
        self.assertFalse(ev.warns_about_files("Nail upgrades need Pale Ore."))


def _rows(arm, n_questions=30, sentences=3, main=True, wrong=False, warn=False):
    return [
        {"arm": arm, "id": f"Q{q:02d}", "sample": s, "sentences": sentences, "main": main, "wrong": wrong,
         "warns": warn}
        for q in range(1, n_questions + 1)
        for s in (1, 2, 3)
    ]


class Verdict(unittest.TestCase):
    def test_short_and_as_right_as_today_passes(self):
        v = ev.verdict_t2(_rows("today", sentences=6) + _rows("quick"))
        self.assertTrue(v["pass"], v)

    def test_too_long_misses(self):
        quick = _rows("quick")
        for r in quick[:12]:  # four whole questions at four sentences
            r["sentences"] = 4
        v = ev.verdict_t2(_rows("today") + quick)
        self.assertFalse(v["within_three"]["pass"])
        self.assertFalse(v["pass"])

    def test_losing_the_main_point_misses(self):
        quick = _rows("quick")
        for r in quick[:9]:  # three questions more than the two allowed
            r["main"] = False
        v = ev.verdict_t2(_rows("today") + quick)
        self.assertFalse(v["main_point"]["pass"])

    def test_one_more_wrong_answer_misses(self):
        quick = _rows("quick")
        quick[0]["wrong"] = True
        v = ev.verdict_t2(_rows("today") + quick)
        self.assertFalse(v["wrong"]["pass"])

    def test_a_warning_today_gives_and_quick_drops_misses(self):
        today = _rows("today", warn=False)
        quick = _rows("quick", warn=False)
        for r in today[:3]:
            r["warns"] = True
        for r in quick[:2]:
            r["warns"] = True
        v = ev.verdict_t2(today + quick)
        self.assertFalse(v["warnings"]["pass"])
        self.assertEqual(v["warnings"]["dropped_on"], ["Q01"])


if __name__ == "__main__":
    unittest.main()
