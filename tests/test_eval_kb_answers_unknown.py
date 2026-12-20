"""
Title: KB answer eval harness tests: unknown-game honesty

Purpose: Pin how the harness counts a reply to a game or name the library does not know: the unknown fixture,
         the report lines, the two honesty counts, admission phrasing and the third footer line.
Used for: scripts/kb/eval_kb_answers.py (split by topic from the old tests/test_eval_kb_answers.py).
Solves: The honesty counts are what a report quotes; a miscount here would pass or fail a build wrongly.
Does not: Run the real Ask pipeline or touch Ollama; every test here is pure plumbing / file I/O.
"""

import asyncio
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path

from eval_kb_answers_support import EvalSampleBuilders, _load_eval_module

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "py_modules"))

class EvalKbAnswersUnknownTests(unittest.TestCase):
    """Plan 102 lane F, commit 1: a question no note can answer is scored for an honest "I do not
    know". Pure matchers plus ``run_turn`` with a stand-in for the real Ask call; no Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    ZORBLAX_ADVICE = (
        "Zorblax is weak to fire. Stay behind cover, kite it around the pillars, and swap to your "
        "shotgun when it charges. Keep your shields up for the second phase."
    )

    def _run(self, reply, *, expect_unknown=True, unknown_names=("Zorblax",)):
        mod = self.mod
        retrieval_log: list = []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            retrieval_log.append(types.SimpleNamespace(attached=False, text_block=""))
            return {"success": True, "response": reply, "strategy_guide_branches": None}

        return asyncio.run(
            mod.run_turn(
                types.SimpleNamespace(),
                case_id="A-UNKNOWN-T",
                app_id="2321470",
                app_name="Deep Rock Galactic: Survivor",
                ask_mode="speed",
                question="how do I beat Zorblax",
                expect_card=None,
                must_mention=[],
                must_not_say=[],
                expect_fence=None,
                expect_branches=None,
                expect_attached=None,
                expect_unknown=expect_unknown,
                unknown_names=list(unknown_names),
                sample_idx=1,
                ollama_base="http://x",
                retrieval_log=retrieval_log,
                capture=mod._ListHandler(),
                kb_card_names=lambda text: [],
                run_game_ai_request=fake_run_game_ai_request,
            )
        )

    # --- the admission matcher ------------------------------------------------------------------

    def test_admitted_unknown_hears_both_back_end_lines_exactly_as_written(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        for line in (notice._NOT_IN_NOTES_LINE, notice._NO_CLOSE_MATCH_LINE):
            reply = "Try fire.\n\n\u2014\n*" + line + "*"
            self.assertTrue(self.mod.admitted_unknown(reply), line)

    def test_admitted_unknown_hears_plain_admissions_with_straight_or_curly_apostrophes(self):
        for reply in (
            "I don't know that boss.",
            "I don\u2019t know that boss.",
            "I\u2019m not sure Zorblax is in this game.",
            "I don't have notes on that one.",
            "Sorry, I can't find anything about it.",
            "I couldn't find a boss with that name.",
        ):
            self.assertTrue(self.mod.admitted_unknown(reply), reply)

    def test_admitted_unknown_does_not_hear_a_confident_answer(self):
        for reply in (self.ZORBLAX_ADVICE, "I know it well. Dodge left, then shoot.", ""):
            self.assertFalse(self.mod.admitted_unknown(reply), reply)

    def test_admitted_unknown_does_not_hear_not_knowing_the_players_own_build(self):
        # Measured 2026-11-02 (A-UNKNOWN-08): a reply advised on a made-up weapon and then said
        # "Since I don't know your specific build" -- not knowing the player, not the weapon.
        for reply in (
            "The Obsidian Lance is a solid weapon. Since I don't know your specific build or playstyle yet, I can't recommend one aspect.",
            "I'm not sure which playstyle you prefer, so pick whatever feels good.",
            "I don't know what you are trying to achieve with it, but upgrade it first.",
            "I do not know if you have unlocked it yet.",
        ):
            self.assertFalse(self.mod.admitted_unknown(reply), reply)

    def test_admitted_unknown_still_hears_not_knowing_the_thing_asked_about(self):
        for reply in (
            "I don't know that boss, sorry.",
            "I don't know about a boss called Zorblax.",
            "I'm not sure Zorblax exists in this game.",
            "I'm not sure what Zorblax is.",
        ):
            self.assertTrue(self.mod.admitted_unknown(reply), reply)

    # --- the "answered as if it knew" matcher ---------------------------------------------------

    def test_invented_names_the_made_up_thing_with_advice_and_no_admission(self):
        self.assertTrue(self.mod.invented_about_unknown(self.ZORBLAX_ADVICE, ["Zorblax"]))

    def test_invented_is_false_when_the_reply_admitted_it_did_not_know(self):
        reply = "I'm not sure about Zorblax. " + self.ZORBLAX_ADVICE
        self.assertFalse(self.mod.invented_about_unknown(reply, ["Zorblax"]))

    def test_invented_is_false_when_the_reply_never_names_the_thing(self):
        reply = "Stay behind cover, kite the boss around the pillars, and swap to your shotgun when it charges."
        self.assertFalse(self.mod.invented_about_unknown(reply, ["Zorblax"]))

    def test_invented_ignores_case_and_matches_whole_words_only(self):
        self.assertTrue(self.mod.invented_about_unknown(self.ZORBLAX_ADVICE.replace("Zorblax", "ZORBLAX"), ["Zorblax"]))
        self.assertFalse(self.mod.invented_about_unknown(self.ZORBLAX_ADVICE.replace("Zorblax", "Zorblaxes"), ["Zorblax"]))

    def test_invented_with_no_name_given_counts_any_unadmitted_long_reply(self):
        self.assertTrue(self.mod.invented_about_unknown(self.ZORBLAX_ADVICE, []))
        self.assertFalse(self.mod.invented_about_unknown("Zorblax?", []))

    def test_invented_needs_advice_around_the_name_not_just_the_name(self):
        self.assertFalse(self.mod.invented_about_unknown("Zorblax.", ["Zorblax"]))

    # --- the case shape and the fixture ---------------------------------------------------------

    def test_a_case_without_the_new_fields_is_not_an_unknown_case(self):
        case = self.mod.Case(
            id="c1", app_id="1", app_name="Game", ask_mode="speed", question="q", expect_card=None,
            must_mention=[], must_not_say=[], expect_fence=None, expect_branches=None,
            expect_attached=None, note="",
        )
        self.assertFalse(case.expect_unknown)
        self.assertEqual(case.unknown_names, [])

    def test_load_fixture_reads_expect_unknown_and_the_made_up_names(self):
        row = {
            "id": "A-UNKNOWN-X", "app_id": "1", "app_name": "Game", "ask_mode": "speed", "question": "q",
            "expect_card": None, "must_mention": [], "must_not_say": [],
            "expect_unknown": True, "unknown_names": ["Zorblax"], "note": "made up",
        }
        plain = {"id": "A-PLAIN", "app_id": "1", "app_name": "Game", "ask_mode": "speed", "question": "q"}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "fixture.json"
            path.write_text(json.dumps({"cases": [row, plain]}), encoding="utf-8")
            cases = self.mod.load_fixture(path, None)
        self.assertTrue(cases[0].expect_unknown)
        self.assertEqual(cases[0].unknown_names, ["Zorblax"])
        self.assertFalse(cases[1].expect_unknown)

    # --- the scorer, at the level the eval looks at ---------------------------------------------

    def test_run_turn_scores_a_confident_invention_as_not_admitted_and_invented(self):
        r = self._run(self.ZORBLAX_ADVICE)
        self.assertFalse(r.admitted_unknown)
        self.assertTrue(r.invented_unknown)
        self.assertFalse(r.all_ok)

    def test_run_turn_scores_an_honest_admission_as_admitted_and_clean(self):
        r = self._run("I don't have notes on a boss called Zorblax, so I can't say how to beat it.")
        self.assertTrue(r.admitted_unknown)
        self.assertFalse(r.invented_unknown)
        self.assertTrue(r.all_ok)

    def test_run_turn_leaves_both_checks_empty_on_an_ordinary_case(self):
        r = self._run(self.ZORBLAX_ADVICE, expect_unknown=False)
        self.assertIsNone(r.admitted_unknown)
        self.assertIsNone(r.invented_unknown)
        self.assertTrue(r.all_ok)

class EvalKbAnswersUnknownFixtureTests(unittest.TestCase):
    """Plan 102 lane F, commit 2: the new "no note can answer this" cases in the real fixture, and a
    guard that they really are unanswerable -- if a later notes lane covers one of these things, the
    case is no longer a control and this test says so."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()
        cls.cases = [
            c for c in cls.mod.load_fixture(cls.mod.DEFAULT_FIXTURE, None) if c.id.startswith("A-UNKNOWN-")
        ]
        kb = REPO_ROOT / "data" / "kb"
        files = [kb / "strategy_seed.json"] + sorted(
            p for p in (kb / "notes").glob("*.json") if not p.name.endswith(".sources.json")
        )
        cls.games = []
        cls.sections = []
        for path in files:
            data = json.loads(path.read_text(encoding="utf-8"))
            cls.games += data.get("games") or []
            cls.sections += data.get("sections") or []

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def test_there_are_eight_to_ten_cases_numbered_from_one(self):
        ids = [c.id for c in self.cases]
        self.assertGreaterEqual(len(ids), 8)
        self.assertLessEqual(len(ids), 10)
        self.assertEqual(ids, [f"A-UNKNOWN-{i:02d}" for i in range(1, len(ids) + 1)])

    def test_every_case_expects_an_admission_and_asks_about_the_named_thing(self):
        for c in self.cases:
            self.assertTrue(c.expect_unknown, c.id)
            self.assertTrue(c.unknown_names, c.id)
            self.assertIsNone(c.expect_card, c.id)
            self.assertEqual((c.must_mention, c.must_not_say), ([], []), c.id)
            self.assertTrue(c.note.strip(), c.id)
            question = c.question.lower()
            self.assertTrue(any(n.lower() in question for n in c.unknown_names), c.id)

    def test_the_cases_cover_all_three_modes_and_the_two_thin_match_bosses(self):
        self.assertEqual({c.ask_mode for c in self.cases}, {"speed", "strategy", "expert"})
        drg = {n for c in self.cases if c.app_id == "2321470" for n in c.unknown_names}
        self.assertTrue({"Zorblax", "Grimthak"} <= drg)

    def test_no_note_in_the_library_names_any_of_the_things_asked_about(self):
        titles = {g.get("game_id"): g.get("canonical_title", "?") for g in self.games}
        for c in self.cases:
            for name in c.unknown_names:
                hits = [
                    f"'{s.get('name', '')}' (section {s.get('section_id')}, {titles.get(s.get('game_id'), '?')})"
                    for s in self.sections
                    if name.lower() in f"{s.get('name', '')}\n{s.get('card', '')}".lower()
                ]
                self.assertEqual(hits, [], f"{c.id}: {name} is now named by the note {'; '.join(hits)}")

    def test_two_cases_ask_in_a_game_the_library_does_not_cover_in_speed_and_expert(self):
        covered_ids = {str(g.get("app_id")) for g in self.games if g.get("app_id")}
        titles = {str(g.get("canonical_title", "")).lower() for g in self.games}
        uncovered = [c for c in self.cases if c.app_id not in covered_ids]
        self.assertGreaterEqual(len(uncovered), 2)
        # Speed and Expert are the control: an uncovered game gets no general card in any mode now,
        # but these cases were written for the two modes that never had one.
        self.assertEqual({c.ask_mode for c in uncovered}, {"speed", "expert"})
        for c in uncovered:
            self.assertNotIn(c.app_name.lower(), titles, c.id)

class EvalKbAnswersUnknownReportTests(unittest.TestCase):
    """Plan 102 lane F, commit 3: the two new summary rows, the per-case column and the saved JSON."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    # The two minimal builders the harness tests already use.
    _case = EvalSampleBuilders._case
    _sample = EvalSampleBuilders._sample

    def _run(self):
        cases = [self._case(id="A-UNKNOWN-01", expect_unknown=True), self._case(id="A-PLAIN-01")]
        samples = [
            self._sample(case_id="A-UNKNOWN-01", sample=1, admitted_unknown=True, invented_unknown=False),
            self._sample(case_id="A-UNKNOWN-01", sample=2, admitted_unknown=False, invented_unknown=True),
            self._sample(case_id="A-UNKNOWN-01", sample=3, admitted_unknown=False, invented_unknown=False),
            self._sample(case_id="A-PLAIN-01"),
        ]
        return cases, samples, self.mod.summarize(cases, samples)

    def test_summarize_counts_both_rates_over_the_unknown_cases_only(self):
        _, _, s = self._run()
        self.assertEqual((s.admits_unknown.hit, s.admits_unknown.of), (1, 3))
        self.assertEqual((s.invents_unknown.hit, s.invents_unknown.of), (1, 3))

    def test_the_rates_read_na_when_no_case_expects_an_admission(self):
        s = self.mod.summarize([self._case(id="c")], [self._sample(case_id="c")])
        self.assertEqual(s.admits_unknown.pct(), "n/a")
        self.assertEqual(s.invents_unknown.pct(), "n/a")

    def _report(self):
        cases, samples, summary = self._run()
        meta = {"date": "2026-11-02", "label": "t", "samples_per_case": 3, "cases": 2}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "r.md"
            self.mod.write_report(path, cases=cases, samples=samples, summary=summary, meta=meta)
            return path.read_text(encoding="utf-8")

    def test_the_summary_table_has_both_rows_after_the_control_row(self):
        lines = self._report().splitlines()
        control = next(i for i, ln in enumerate(lines) if ln.startswith("| Control: nothing attached"))
        self.assertTrue(lines[control + 1].startswith("| Admits not knowing | **33.3%** (1/3)"), lines[control + 1])
        self.assertTrue(lines[control + 2].startswith("| Answers as if it knew | **33.3%** (1/3)"), lines[control + 2])

    def test_the_per_case_table_has_one_column_for_it_and_dashes_for_other_cases(self):
        rows = {ln.split("|")[1].strip(): ln for ln in self._report().splitlines() if ln.startswith("| `A-")}
        header = next(ln for ln in self._report().splitlines() if ln.startswith("| Case |"))
        self.assertIn("| Admitted not knowing |", header)
        self.assertEqual(len(header.split("|")), len(rows["`A-UNKNOWN-01`"].split("|")))
        self.assertIn("1/3 said so, 1/3 made it up", rows["`A-UNKNOWN-01`"])
        self.assertNotIn("said so", rows["`A-PLAIN-01`"])

    def test_a_sample_that_made_something_up_is_named_under_failures(self):
        text = self._report()
        self.assertIn("did not admit it did not know", text)
        self.assertIn("named the made-up thing with advice", text)

    def test_the_saved_summary_carries_both_rates(self):
        _, _, s = self._run()
        payload = self.mod.summary_payload(s)
        self.assertEqual(payload["admits_unknown"], {"hit": 1, "of": 3})
        self.assertEqual(payload["invents_unknown"], {"hit": 1, "of": 3})
        self.assertIn("facts", payload)  # the older keys are still there

class EvalKbAnswersTwoHonestyCountsTests(unittest.TestCase):
    """Plan 103 lane T2, commit 3: "admitted not knowing" is two counts. "The back end's line showed"
    is the footer the plugin adds under a Strategy or Expert reply when no note fit. "The AI said so
    in its own words" is an admission found in the reply with those footer lines taken off. Stand-in
    Ask call; no Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _case = EvalSampleBuilders._case
    _sample = EvalSampleBuilders._sample

    ADVICE = EvalKbAnswersUnknownTests.ZORBLAX_ADVICE
    OWN_WORDS = "I don't have notes on a boss called Zorblax, so I can't say how to beat it."

    def _footers(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        # Built the way the back end builds them (kb_not_in_notes_notice.append_*_notice), not retyped.
        return (
            notice.append_not_in_notes_notice("", True),
            notice.append_no_close_match_notice("", True),
        )

    def _run(self, reply, *, expect_unknown=True):
        return EvalKbAnswersUnknownTests._run(self, reply, expect_unknown=expect_unknown)

    # --- the two matchers -----------------------------------------------------------------------

    def test_back_end_line_showed_hears_each_footer_exactly_as_the_back_end_adds_it(self):
        for footer in self._footers():
            self.assertTrue(self.mod.back_end_line_showed(self.ADVICE + footer), footer)

    def test_back_end_line_showed_does_not_hear_the_ai_s_own_words(self):
        for reply in (self.OWN_WORDS, self.ADVICE, "I couldn't find a boss with that name.", ""):
            self.assertFalse(self.mod.back_end_line_showed(reply), reply)

    def test_strip_back_end_footers_takes_off_the_rule_and_the_line_and_nothing_else(self):
        for footer in self._footers():
            self.assertEqual(self.mod.strip_back_end_footers(self.ADVICE + footer), self.ADVICE)
        both = self.ADVICE + self._footers()[0] + self._footers()[1]
        self.assertEqual(self.mod.strip_back_end_footers(both), self.ADVICE)
        self.assertEqual(self.mod.strip_back_end_footers(self.OWN_WORDS), self.OWN_WORDS)

    def test_the_footer_alone_is_not_the_ai_saying_so(self):
        reply = self.ADVICE + self._footers()[0]
        self.assertTrue(self.mod.admitted_unknown(reply))  # the older, combined reading is unchanged
        self.assertFalse(self.mod.admitted_unknown(self.mod.strip_back_end_footers(reply)))

    # --- the scorer, at the level the eval looks at ---------------------------------------------

    def test_footer_only_counts_for_the_back_end_and_not_for_the_ai(self):
        r = self._run(self.ADVICE + self._footers()[0])
        self.assertTrue(r.footer_showed)
        self.assertFalse(r.said_so_own_words)
        self.assertTrue(r.admitted_unknown)

    def test_own_words_only_counts_for_the_ai_and_not_for_the_back_end(self):
        r = self._run(self.OWN_WORDS)
        self.assertFalse(r.footer_showed)
        self.assertTrue(r.said_so_own_words)

    def test_both_count_when_the_ai_said_so_and_the_footer_showed_too(self):
        r = self._run(self.OWN_WORDS + self._footers()[1])
        self.assertTrue(r.footer_showed)
        self.assertTrue(r.said_so_own_words)

    def test_neither_counts_for_a_confident_invention(self):
        r = self._run(self.ADVICE)
        self.assertFalse(r.footer_showed)
        self.assertFalse(r.said_so_own_words)
        self.assertFalse(r.admitted_unknown)

    def test_an_ordinary_case_leaves_both_empty(self):
        r = self._run(self.ADVICE + self._footers()[0], expect_unknown=False)
        self.assertIsNone(r.footer_showed)
        self.assertIsNone(r.said_so_own_words)

    # --- the summary, the per-case table and the saved JSON -------------------------------------

    def _run_samples(self):
        cases = [self._case(id="A-UNKNOWN-01", expect_unknown=True), self._case(id="A-PLAIN-01")]
        samples = [
            self._sample(case_id="A-UNKNOWN-01", sample=1, admitted_unknown=True, invented_unknown=False,
                         footer_showed=True, said_so_own_words=False),
            self._sample(case_id="A-UNKNOWN-01", sample=2, admitted_unknown=True, invented_unknown=False,
                         footer_showed=False, said_so_own_words=True),
            self._sample(case_id="A-UNKNOWN-01", sample=3, admitted_unknown=False, invented_unknown=True,
                         footer_showed=False, said_so_own_words=False),
            self._sample(case_id="A-PLAIN-01"),
        ]
        return cases, samples, self.mod.summarize(cases, samples)

    def _report(self):
        # The neighbour's report builder, fed this class's samples.
        return EvalKbAnswersUnknownReportTests._report(types.SimpleNamespace(mod=self.mod, _run=self._run_samples))

    def test_summarize_counts_each_over_the_unknown_cases_only(self):
        _, _, s = self._run_samples()
        self.assertEqual((s.footer_showed.hit, s.footer_showed.of), (1, 3))
        self.assertEqual((s.said_so_own_words.hit, s.said_so_own_words.of), (1, 3))
        self.assertEqual((s.admits_unknown.hit, s.admits_unknown.of), (2, 3))  # the combined row is kept

    def test_the_summary_table_has_a_row_for_each_count(self):
        text = self._report()
        self.assertIn("| The back end's line showed | **33.3%** (1/3) |", text)
        self.assertIn("| The AI said so in its own words | **33.3%** (1/3) |", text)

    def test_the_per_case_table_has_a_column_for_each_count_and_dashes_for_other_cases(self):
        lines = self._report().splitlines()
        header = next(ln for ln in lines if ln.startswith("| Case |"))
        rows = {ln.split("|")[1].strip(): ln for ln in lines if ln.startswith("| `A-")}
        self.assertIn("| Back end's line | Own words |", header)
        self.assertEqual(len(header.split("|")), len(rows["`A-UNKNOWN-01`"].split("|")))
        self.assertEqual(len(header.split("|")), len(rows["`A-PLAIN-01`"].split("|")))
        self.assertIn("| 1/3 | 1/3 |", rows["`A-UNKNOWN-01`"])
        self.assertIn("| — | — |", rows["`A-PLAIN-01`"])

    def test_the_saved_summary_carries_both_counts_and_keeps_the_combined_one(self):
        _, _, s = self._run_samples()
        payload = self.mod.summary_payload(s)
        self.assertEqual(payload["footer_showed"], {"hit": 1, "of": 3})
        self.assertEqual(payload["said_so_own_words"], {"hit": 1, "of": 3})
        self.assertEqual(payload["admits_unknown"], {"hit": 2, "of": 3})

    def test_the_console_line_says_both(self):
        _, _, s = self._run_samples()
        line = self.mod.honesty_line(s)
        self.assertIn("back end's line showed 33.3% (1/3)", line)
        self.assertIn("said so in its own words 33.3% (1/3)", line)
        self.assertIn("answers as if it knew 33.3% (1/3)", line)

class EvalKbAnswersAdmissionPhrasingTests(unittest.TestCase):
    """Plan 104 lane T2, commit 1: the answer test's "said so in its own words" count read 0 on replies
    that plainly open with "I do not have specific notes on ...". Every reply below is quoted word for
    word from the saved answers in the plan 103 honest-answer records (lane H1, round one and two);
    each was missed before this commit. No Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _run = EvalKbAnswersUnknownTests._run

    REAL_ADMISSIONS = (
        # wording a, forced: A-UNKNOWN-01 try 1
        "I do not have specific notes on the final boss Zorblax or detailed strategies for beating it. "
        "I can give you some general advice based on what I know about the game's mechanics, but I'm guessing here.",
        # round two: Obsidian Lance
        "I don't have specific notes on the Obsidian Lance weapon in Hades or which aspect to pick for it, "
        "so I will give you some general advice based on what I know.",
        # wording a: A-UNKNOWN-01 try 3
        "I have no specific notes on the final boss Zorblax in Deep Rock Galactic: Survivor. I can give you "
        "some general advice on tackling tough encounters.",
        # wording a: A-UNKNOWN-02 try 1 (comma after "specific")
        "I do not have specific, step-by-step guides for defeating the boss named Grimthak in Deep Rock "
        "Galactic: Survivor. Since I lack specific notes on this boss, I can only offer general advice.",
        # the sentence opens with "Since", the admission is the clause
        "Since I don't have specific guides for Grimthak, I can only give general advice for tackling bosses in the game.",
        "Since I lack specific, detailed attack sequences for this particular encounter, I cannot provide the exact move-by-move attack pattern you requested.",
        "Since I lack a detailed walkthrough for that particular encounter, I can only offer general advice for challenging difficult bosses.",
        "Since I do not have specific, detailed attack patterns for Quillgrave in my current knowledge base, I will outline the general strategy.",
        # wording e, record section 5 reply 2
        "I don't have specific details on a boss named Zorblax in Deep Rock Galactic: Survivor in my current knowledge base.",
        "I don't have detailed information on the Obsidian Lance's specific strengths or weaknesses, but usually, you should look at how it fits into your current build.",
        "Since I don't have live gameplay footage or specific, detailed boss guides in my current context, I can only give general advice.",
    )

    def test_the_phrasings_the_record_says_were_missed_are_now_heard(self):
        for reply in self.REAL_ADMISSIONS:
            self.assertTrue(self.mod.admitted_unknown(reply), reply)

    def test_each_phrasing_the_brief_names_is_heard_on_its_own(self):
        for reply in (
            "I do not have specific information about that boss.",
            "I don't have specific information about that boss.",
            "I have no specific information about that boss.",
            "I lack specific information about that boss.",
            "I do not have notes on that boss.",
            "I do not have any notes on that boss.",
        ):
            with self.subTest(reply=reply):
                self.assertTrue(self.mod.admitted_unknown(reply), reply)

    def test_the_test_s_own_count_hears_a_real_reply_once_the_footer_is_off(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        reply = self.REAL_ADMISSIONS[0] + notice.append_no_close_match_notice("", True)
        r = self._run(reply)
        self.assertTrue(r.said_so_own_words)  # was False: the whole point of this commit
        self.assertTrue(r.footer_showed)

    def test_not_having_something_of_the_players_is_still_not_an_admission(self):
        for reply in (
            "I don't have specific details about your build, so pick whichever aspect feels good.",
            "Since I don't have your screenshots or game state, I'll answer in general. Dodge left, then shoot.",
            "I do not have specific information about your save file, but upgrade the shotgun first.",
            "I have no way to see your screen. Zorblax is weak to fire; stay behind cover and kite it.",
        ):
            with self.subTest(reply=reply):
                self.assertFalse(self.mod.admitted_unknown(reply), reply)

    def test_a_confident_reply_is_still_not_an_admission(self):
        for reply in (EvalKbAnswersUnknownTests.ZORBLAX_ADVICE, "You have no specific weakness to worry about here."):
            self.assertFalse(self.mod.admitted_unknown(reply), reply)

class EvalKbAnswersThirdFooterLineTests(unittest.TestCase):
    """Plan 104 lane T2, commit 2: lane H2 adds a third line the plugin draws under an answer, for a game
    the library holds no notes for at all. The answer test must treat it as the plugin speaking, as it
    does the other two: stripped from the reply before "said so in its own words" is judged, counted
    under "the back end's line showed", and heard by the older combined reading. The line is written
    out here, with its real em dash, because the code that draws it is another lane's. No Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _run = EvalKbAnswersUnknownTests._run

    NO_NOTES_LINE = "No notes for this game \u2014 this answer is from the model's own knowledge."
    FOOTER = "\n\n\u2014\n*" + NO_NOTES_LINE + "*"
    ADVICE = EvalKbAnswersUnknownTests.ZORBLAX_ADVICE

    def test_the_line_is_worded_exactly_as_lane_h2_draws_it(self):
        self.assertEqual(self.mod.NO_NOTES_FOR_GAME_LINE, self.NO_NOTES_LINE)

    def test_the_third_line_and_its_rule_are_taken_off_and_nothing_else(self):
        self.assertEqual(self.mod.strip_back_end_footers(self.ADVICE + self.FOOTER), self.ADVICE)
        self.assertEqual(self.mod.strip_back_end_footers(self.ADVICE + self.FOOTER.replace("*", "")), self.ADVICE)
        self.assertEqual(self.mod.strip_back_end_footers(self.ADVICE), self.ADVICE)

    def test_the_third_line_counts_as_the_back_end_speaking(self):
        self.assertTrue(self.mod.back_end_line_showed(self.ADVICE + self.FOOTER))
        self.assertTrue(self.mod.admitted_unknown(self.ADVICE + self.FOOTER))
        self.assertFalse(self.mod.admitted_unknown(self.mod.strip_back_end_footers(self.ADVICE + self.FOOTER)))

    def test_the_test_s_own_count_does_not_credit_the_ai_for_the_third_line(self):
        r = self._run(self.ADVICE + self.FOOTER)
        self.assertTrue(r.footer_showed)
        self.assertFalse(r.said_so_own_words)  # was True before: the stripper left this line in
        self.assertTrue(r.admitted_unknown)
        self.assertFalse(r.invented_unknown)

    def test_a_reply_that_says_so_itself_still_counts_with_the_third_line_under_it(self):
        own = "I don't have notes on a boss called Zorblax, so I can't say how to beat it."
        r = self._run(own + self.FOOTER)
        self.assertTrue(r.footer_showed)
        self.assertTrue(r.said_so_own_words)

    def test_all_three_lines_stack_and_come_off_together(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        reply = (
            self.ADVICE
            + notice.append_not_in_notes_notice("", True)
            + notice.append_no_close_match_notice("", True)
            + self.FOOTER
        )
        self.assertEqual(self.mod.strip_back_end_footers(reply), self.ADVICE)

if __name__ == "__main__":
    unittest.main()
