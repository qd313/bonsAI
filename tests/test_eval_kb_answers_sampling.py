"""
Title: KB answer eval harness tests: samples, seeds and case sets

Purpose: Pin how the harness reads a sample's reply, seeds each try, takes a fresh try, and loads case sets.
Used for: scripts/kb/eval_kb_answers.py (split by topic from the old tests/test_eval_kb_answers.py).
Solves: A seed or try that repeats by mistake would make several samples measure the same thing.
Does not: Run the real Ask pipeline or touch Ollama; every test here is pure plumbing / file I/O.
"""

import asyncio
import io
import json
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

from eval_kb_answers_support import EvalSampleBuilders, _load_eval_module

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "py_modules"))

class EvalKbAnswersReadingSampleTests(unittest.TestCase):
    """Plan 102 lane F, commit 4: ``--sample-for-reading N`` writes N replies, drawn at random with a
    fixed seed, for the maintainer's monthly read. Stand-in cases and samples; no Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _case = EvalSampleBuilders._case
    _sample = EvalSampleBuilders._sample

    def _standin_run(self, n_cases=6, per_case=3):
        cases = [
            self._case(id=f"C{i}", app_name=f"Game {i}", question=f"question {i}", ask_mode="speed" if i % 2 else "expert")
            for i in range(n_cases)
        ]
        samples = [
            self._sample(case_id=c.id, sample=s, reply=f"reply {c.id}/{s} " + "word " * 400, cards=[f"Card {c.id}"])
            for c in cases for s in range(1, per_case + 1)
        ]
        return cases, samples

    def _write(self, n, cases, samples):
        meta = {"date": "2026-11-02", "label": "t", "model": "m", "corpus_version": "v1"}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "kb-answer-sample.md"
            self.mod.write_reading_sample(path, cases=cases, samples=samples, n=n, meta=meta)
            return path.read_text(encoding="utf-8")

    def _entries(self, text):
        return [ln for ln in text.splitlines() if ln.startswith("### ")]

    def test_the_file_holds_exactly_n_entries_each_with_question_mode_cards_and_the_whole_reply(self):
        cases, samples = self._standin_run()
        text = self._write(10, cases, samples)
        self.assertEqual(len(self._entries(text)), 10)
        self.assertIn("**Question:** question", text)
        self.assertIn("**Mode:**", text)
        self.assertIn("**Notes attached:** Card C", text)
        # the whole reply, not the report's 1,800-character trim
        self.assertIn(("word " * 400).strip(), text)

    def test_the_same_run_gives_the_same_ten_every_time_and_a_different_seed_does_not(self):
        cases, samples = self._standin_run()
        first = self._entries(self._write(10, cases, samples))
        self.assertEqual(first, self._entries(self._write(10, cases, samples)))
        with patch.object(self.mod, "READING_SAMPLE_SEED", self.mod.READING_SAMPLE_SEED + 1):
            self.assertNotEqual(first, self._entries(self._write(10, cases, samples)))

    def test_asking_for_more_than_there_are_gives_every_reply_once(self):
        cases, samples = self._standin_run(n_cases=2, per_case=2)
        self.assertEqual(len(self._entries(self._write(10, cases, samples))), 4)

    def test_a_failed_ask_is_never_drawn(self):
        cases, samples = self._standin_run(n_cases=2, per_case=2)
        samples[0] = self._sample(case_id="C0", sample=1, success=False, reply="")
        self.assertEqual(len(self._entries(self._write(10, cases, samples))), 3)

    def test_the_file_name_follows_the_report_names(self):
        base = Path("research")
        self.assertEqual(self.mod.reading_sample_path(base, "2026-11-02", "p102-unknown").name,
                         "kb-answer-sample-2026-11-02-p102-unknown.md")
        self.assertEqual(self.mod.reading_sample_path(base, "2026-11-02", "").name, "kb-answer-sample-2026-11-02.md")

    def test_the_switch_is_refused_with_pairs_and_when_negative(self):
        for argv in (["--pairs", "--sample-for-reading", "3"], ["--sample-for-reading", "-1"]):
            with patch("sys.stderr", new_callable=io.StringIO) as err:
                self.assertEqual(self.mod.main(argv), 2, argv)
            self.assertIn("--sample-for-reading", err.getvalue())

class EvalKbAnswersTrySeedTests(unittest.TestCase):
    """Plan 103 lane T2, commit 1: every try gets its own seed, so three tries of one question are
    three different draws and not one. Stand-in Ask call that builds its request through the same
    ``urllib`` name the real Ollama call uses; no Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _case = EvalSampleBuilders._case
    _sample = EvalSampleBuilders._sample

    def setUp(self):
        # The real chat call's own module, put back exactly as found when the test ends.
        from backend.ask import ollama_chat_stream as chat_stream

        self.chat_stream = chat_stream
        original = chat_stream.urllib
        self.addCleanup(setattr, chat_stream, "urllib", original)
        self.mod.install_try_seed(chat_stream)

    def _body(self, **options):
        return json.dumps({"model": "m", "messages": [], "options": {"temperature": 0.4, **options}}).encode("utf-8")

    def _sent_options(self, data, url="http://127.0.0.1:11434/api/chat"):
        req = self.chat_stream.urllib.request.Request(
            url, data=data, headers={"Content-Type": "application/json"}, method="POST"
        )
        return json.loads(req.data)["options"]

    def _run_try(self, sample_idx, case_id="A-HK-01", seen=None):
        mod = self.mod
        chat_stream = self.chat_stream
        body = self._body()
        sent = seen if seen is not None else []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            sent.append(self._sent_options(body))
            return {"success": True, "response": "ok", "strategy_guide_branches": None}

        return asyncio.run(
            mod.run_turn(
                types.SimpleNamespace(),
                case_id=case_id, app_id="1", app_name="Game", ask_mode="strategy", question="q",
                expect_card=None, must_mention=[], must_not_say=[], expect_fence=None,
                expect_branches=None, expect_attached=None, sample_idx=sample_idx,
                ollama_base="http://x", retrieval_log=[], capture=mod._ListHandler(),
                kb_card_names=lambda text: [], run_game_ai_request=fake_run_game_ai_request,
            )
        )

    def test_try_seed_differs_between_tries_and_between_cases_and_repeats_exactly(self):
        seed = self.mod.try_seed
        seeds = [seed("A-HK-01", n) for n in (1, 2, 3)]
        self.assertEqual(len(set(seeds)), 3)
        self.assertEqual(seeds, [seed("A-HK-01", n) for n in (1, 2, 3)])
        self.assertNotEqual(seed("A-HK-01", 1), seed("A-HK-02", 1))
        self.assertTrue(all(0 < s < 2**31 for s in seeds))

    def test_a_different_seed_base_gives_different_seeds_for_the_same_tries(self):
        seed = self.mod.try_seed
        self.assertNotEqual(seed("A-HK-01", 1, base=0), seed("A-HK-01", 1, base=2))
        self.assertEqual(seed("A-HK-01", 1), seed("A-HK-01", 1, base=0))

    def test_two_tries_of_one_case_send_different_seeds_to_the_model(self):
        sent: list = []
        first = self._run_try(1, seen=sent)
        second = self._run_try(2, seen=sent)
        self.assertEqual(len(sent), 2)
        self.assertNotEqual(sent[0]["seed"], sent[1]["seed"])
        self.assertEqual(sent[0]["seed"], first.seed)
        self.assertEqual(sent[1]["seed"], second.seed)
        self.assertEqual(sent[0]["seed"], self.mod.try_seed("A-HK-01", 1))

    def test_the_same_try_asked_again_sends_the_same_seed_so_a_run_can_be_repeated(self):
        sent: list = []
        self._run_try(3, seen=sent)
        self._run_try(3, seen=sent)
        self.assertEqual(sent[0]["seed"], sent[1]["seed"])

    def test_the_request_keeps_its_other_options_and_a_request_with_a_seed_is_left_alone(self):
        self.assertEqual(self._sent_options(self._body(num_predict=5), url="http://x/api/chat").get("temperature"), 0.4)
        with self.mod.active_try_seed(99):
            self.assertEqual(self._sent_options(self._body(seed=7)).get("seed"), 7)
            self.assertNotIn("seed", self._sent_options(self._body(), url="http://x/api/embed"))
            self.assertEqual(self._sent_options(self._body(num_predict=5))["num_predict"], 5)

    def test_outside_a_try_nothing_is_added(self):
        self.assertNotIn("seed", self._sent_options(self._body()))

    def test_the_seed_is_put_away_when_the_try_ends_even_after_an_error(self):
        self._run_try(1)
        self.assertNotIn("seed", self._sent_options(self._body()))
        with self.assertRaises(RuntimeError):
            with self.mod.active_try_seed(5):
                raise RuntimeError("boom")
        self.assertNotIn("seed", self._sent_options(self._body()))

    def test_other_urllib_names_the_chat_call_uses_still_work(self):
        import urllib.error
        import urllib.request

        self.assertIs(self.chat_stream.urllib.error.HTTPError, urllib.error.HTTPError)
        with patch("urllib.request.urlopen", return_value="resp") as opener:
            self.assertEqual(self.chat_stream.urllib.request.urlopen("req", timeout=3), "resp")
        opener.assert_called_once_with("req", timeout=3)

    def test_the_report_says_the_seed_rule_and_every_try_s_seed(self):
        cases = [self._case(id="A-HK-01")]
        samples = [
            self._sample(case_id="A-HK-01", sample=n, seed=self.mod.try_seed("A-HK-01", n, base=4))
            for n in (1, 2, 3)
        ]
        meta = {"date": "2026-11-09", "label": "t", "samples_per_case": 3, "cases": 1, "seed_base": 4}
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "r.md"
            self.mod.write_report(path, cases=cases, samples=samples, summary=self.mod.summarize(cases, samples), meta=meta)
            text = path.read_text(encoding="utf-8")
        head = text.split("## Summary")[0]
        self.assertIn("| seed_base | `4` |", head)
        self.assertIn("## Seeds", head)
        for n in (1, 2, 3):
            self.assertIn(f"try {n} = {self.mod.try_seed('A-HK-01', n, base=4)}", head)

    def test_the_saved_json_samples_carry_the_seed(self):
        sample = self._sample(case_id="A-HK-01", sample=1, seed=123)
        self.assertEqual(self.mod.SampleResult.__dataclass_fields__["seed"].default, None)
        self.assertEqual({k: v for k, v in sample.__dict__.items()}["seed"], 123)

class EvalKbAnswersFreshTryTests(unittest.TestCase):
    """Plan 103 lane T2, commit 2: a try is a first turn. Before this, try 2 and try 3 of a question
    were asked as follow-ups of the try before (the plugin's follow-up memory kept the subject and
    the earlier reply, and put "FOLLOW-UP CONTEXT" in the prompt), so only try 1 was a first turn."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _case = EvalSampleBuilders._case

    def setUp(self):
        from backend.knowledge import kb_followup_memory

        self.memory = kb_followup_memory
        self.memory.forget()
        self.addCleanup(self.memory.forget)

    def _run(self, case, sample_idx, seen):
        mod = self.mod
        memory = self.memory

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            # What the real Ask does first: look up the subject remembered for this game. Then, as
            # it does at the end of a Strategy turn, remember this turn's own subject and reply.
            seen.append(memory.recall(app_id=app_id, app_name=app_name, text_resolved_title=""))
            memory.remember(app_id=app_id, app_name=app_name, text_resolved_title="", subject="The Boss")
            memory.remember_previous_turn(
                app_id=app_id, app_name=app_name, text_resolved_title="", question=question, answer="last reply"
            )
            return {"success": True, "response": "ok", "strategy_guide_branches": None}

        return asyncio.run(
            mod.run_sample(
                types.SimpleNamespace(), case, sample_idx=sample_idx, ollama_base="http://x", retrieval_log=[],
                capture=mod._ListHandler(), kb_card_names=lambda text: [],
                run_game_ai_request=fake_run_game_ai_request,
            )
        )

    def test_try_two_of_a_question_does_not_see_what_try_one_left_behind(self):
        case = self._case(id="A-HK-01", app_id="367520", app_name="Hollow Knight")
        seen: list = []
        for n in (1, 2, 3):
            self._run(case, n, seen)
        self.assertEqual(seen, ["", "", ""])

    def test_the_next_question_of_the_same_game_starts_fresh_too(self):
        first = self._case(id="A-HK-01", app_id="367520", app_name="Hollow Knight")
        second = self._case(id="A-HK-02", app_id="367520", app_name="Hollow Knight")
        seen: list = []
        self._run(first, 3, seen)
        self._run(second, 1, seen)
        self.assertEqual(seen, ["", ""])
        self.assertEqual(self.memory.recall(app_id="367520", app_name="Hollow Knight", text_resolved_title=""), "The Boss")

class EvalKbAnswersCaseSetTests(unittest.TestCase):
    """Plan 103 lane T2, commit 4: ``--set NAME`` runs a named set of cases (the fixture's
    ``case_sets``), with ``--samples N`` tries each. The first set is the five story-beat questions."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()
        cls.cases = cls.mod.load_fixture(cls.mod.DEFAULT_FIXTURE, None)

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def _fixture(self, tmp, sets):
        rows = [{"id": f"C{i}", "app_id": "1", "app_name": "Game", "ask_mode": "speed", "question": "q"} for i in range(4)]
        path = Path(tmp) / "fixture.json"
        path.write_text(json.dumps({"cases": rows, "case_sets": sets}), encoding="utf-8")
        return path

    def test_the_story_beat_set_is_exactly_the_cases_that_expect_a_spoiler_cover(self):
        ids = self.mod.case_set_ids(self.mod.DEFAULT_FIXTURE, "story-beat")
        due = [c.id for c in self.cases if c.expect_fence is True]
        self.assertEqual(len(ids), 5)
        self.assertEqual(sorted(ids), sorted(due))

    def test_every_set_names_cases_that_exist(self):
        raw = json.loads(self.mod.DEFAULT_FIXTURE.read_text(encoding="utf-8"))
        known = {c.id for c in self.cases}
        self.assertTrue(raw["case_sets"])
        for name, ids in raw["case_sets"].items():
            self.assertTrue(set(ids) <= known, name)

    def test_selected_case_ids_is_the_set_alone_the_only_list_alone_or_both(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self._fixture(tmp, {"pair": ["C1", "C2"]})
            pick = self.mod.selected_case_ids
            self.assertEqual(pick(path, "", ""), None)
            self.assertEqual(pick(path, "C0", ""), {"C0"})
            self.assertEqual(pick(path, "", "pair"), {"C1", "C2"})
            self.assertEqual(pick(path, "C0, C1", "pair"), {"C0", "C1", "C2"})

    def test_an_unknown_set_name_is_refused_and_the_known_names_are_listed(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = self._fixture(tmp, {"pair": ["C1"], "trio": ["C1", "C2", "C3"]})
            with self.assertRaises(ValueError) as caught:
                self.mod.selected_case_ids(path, "", "nope")
        self.assertIn("nope", str(caught.exception))
        self.assertIn("pair, trio", str(caught.exception))

    def test_a_fixture_with_no_sets_refuses_a_set_name_without_crashing(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "f.json"
            path.write_text(json.dumps({"cases": []}), encoding="utf-8")
            with self.assertRaises(ValueError):
                self.mod.selected_case_ids(path, "", "story-beat")

    def test_the_command_line_refuses_an_unknown_set_before_anything_runs(self):
        with patch("sys.stderr", new_callable=io.StringIO) as err:
            self.assertEqual(self.mod.main(["--set", "nope"]), 2)
        self.assertIn("nope", err.getvalue())
        self.assertIn("story-beat", err.getvalue())

    def test_a_set_cannot_be_combined_with_pairs(self):
        with patch("sys.stderr", new_callable=io.StringIO) as err:
            self.assertEqual(self.mod.main(["--pairs", "--set", "story-beat"]), 2)
        self.assertIn("--set", err.getvalue())

if __name__ == "__main__":
    unittest.main()
