"""
Title: KB answer eval harness tests: follow-up pairs

Purpose: Pin the two-turn follow-up runs: reading the pair fixture, narrowing the notes to the first turn's
         subject, capturing what the follow-up added, and the environment switches for the follow-up shapes.
Used for: scripts/kb/eval_kb_answers.py (split by topic from the old tests/test_eval_kb_answers.py).
Solves: A follow-up run that quietly measures the wrong shape would mislead every report built on it.
Does not: Run the real Ask pipeline or touch Ollama; every test here is pure plumbing / file I/O.
"""

import asyncio
import json
import os
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

from eval_kb_answers_support import _load_eval_module

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "py_modules"))

class EvalKbAnswersFollowupPairTests(unittest.TestCase):
    """Plan 48 D98 measurement lane: two-turn ``followup_pairs`` support.

    Nothing here touches Ollama or the Deck. ``load_followup_pairs`` and ``_narrow_text_block_to_
    subject`` are pure functions; ``run_sample``/``run_turn``/``run_followup_pair`` are exercised
    with a fake ``run_game_ai_request`` so the plumbing (turn order, case-id suffixes, memory reset
    between pairs, follow-up capture reset between turns) is pinned without a live model. The one
    test that calls the real ``kb_followup_memory.augment_search_words`` proves the reset-per-turn
    behaviour against the actual shipped function, not a stand-in for it.
    """

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def setUp(self):
        self.mod._reset_followup_capture()

    def tearDown(self):
        self.mod._reset_followup_capture()

    def _fixture_path(self, tmp_dir, pairs_raw):
        path = Path(tmp_dir) / "fixture.json"
        path.write_text(json.dumps({"cases": [], "followup_pairs": pairs_raw}), encoding="utf-8")
        return path

    def _fake_capture(self):
        return self.mod._ListHandler()

    # --- load_followup_pairs -------------------------------------------------------------------

    def test_load_followup_pairs_reads_turns_in_order(self):
        mod = self.mod
        pairs_raw = [
            {
                "id": "P-TEST-01",
                "app_id": "123",
                "app_name": "Some Game",
                "ask_mode": "strategy",
                "turns": [
                    {"question": "how do i beat the boss", "expect_card": "Boss"},
                    {"question": "what about its second phase", "expect_card": "Boss"},
                ],
                "note": "test pair",
            }
        ]
        with tempfile.TemporaryDirectory() as tmp:
            pairs = mod.load_followup_pairs(self._fixture_path(tmp, pairs_raw), None)
        self.assertEqual(len(pairs), 1)
        pair = pairs[0]
        self.assertEqual(pair.id, "P-TEST-01")
        self.assertEqual(pair.app_id, "123")
        self.assertEqual(pair.ask_mode, "strategy")
        self.assertEqual(len(pair.turns), 2)
        self.assertEqual(pair.turns[0].question, "how do i beat the boss")
        self.assertEqual(pair.turns[0].expect_card, "Boss")
        self.assertEqual(pair.turns[1].question, "what about its second phase")

    def test_load_followup_pairs_only_filters_by_id(self):
        mod = self.mod
        pairs_raw = [
            {"id": "P-A", "app_id": "1", "app_name": "G1", "ask_mode": "strategy",
             "turns": [{"question": "q1"}, {"question": "q2"}]},
            {"id": "P-B", "app_id": "2", "app_name": "G2", "ask_mode": "strategy",
             "turns": [{"question": "q1"}, {"question": "q2"}]},
        ]
        with tempfile.TemporaryDirectory() as tmp:
            pairs = mod.load_followup_pairs(self._fixture_path(tmp, pairs_raw), {"P-B"})
        self.assertEqual([p.id for p in pairs], ["P-B"])

    def test_load_followup_pairs_rejects_fewer_than_two_turns(self):
        mod = self.mod
        pairs_raw = [
            {"id": "P-SHORT", "app_id": "1", "app_name": "G", "ask_mode": "strategy",
             "turns": [{"question": "only one turn"}]}
        ]
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(SystemExit):
                mod.load_followup_pairs(self._fixture_path(tmp, pairs_raw), None)

    def test_a_pair_turn_can_score_made_up_names_and_found_note_detail(self):
        # Plan 109 lane KF1: the bare follow-up after a made-up boss is scored for detail from the
        # found notes whether or not the plugin marked the turn; an unmarked turn reads as before.
        mod = self.mod
        pairs_raw = [
            {"id": "P-A", "app_id": "1", "app_name": "G", "ask_mode": "strategy",
             "turns": [{"question": "q1"},
                       {"question": "q2", "expect_unknown": True, "unknown_names": ["Zorblax"],
                        "measure_borrowed": True}]}
        ]
        with tempfile.TemporaryDirectory() as tmp:
            first, second = mod.load_followup_pairs(self._fixture_path(tmp, pairs_raw), None)[0].turns
        self.assertEqual((first.expect_unknown, first.unknown_names, first.measure_borrowed), (False, [], False))
        self.assertEqual((second.expect_unknown, second.unknown_names, second.measure_borrowed),
                         (True, ["Zorblax"], True))

    def test_the_fixture_has_the_held_back_follow_up_pairs(self):
        pairs = {p.id: p for p in self.mod.load_followup_pairs(self.mod.DEFAULT_FIXTURE, None)}
        for tag in ("ZORBLAX", "QUILLGRAVE"):
            self.assertTrue(pairs[f"P-{tag}-PHASE-01"].turns[1].measure_borrowed)
            self.assertTrue(pairs[f"P-{tag}-REAL-01"].turns[1].expect_card)
            self.assertEqual(pairs[f"P-{tag}-WEAPONS-01"].turns[1].question, "what about weapons?")

    def test_load_followup_pairs_unknown_id_raises(self):
        mod = self.mod
        pairs_raw = [
            {"id": "P-A", "app_id": "1", "app_name": "G", "ask_mode": "strategy",
             "turns": [{"question": "q1"}, {"question": "q2"}]}
        ]
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(SystemExit):
                mod.load_followup_pairs(self._fixture_path(tmp, pairs_raw), {"NOPE"})

    # --- _narrow_text_block_to_subject (shape B, "narrow_notes") --------------------------------

    _BLOCK = (
        "--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---\n"
        "Domain: strategy\n"
        "\n[Deep Rock Galactic: Survivor / boss: Glyphid Dreadnought] (trust: high)\n"
        "Kite between waves.\n"
        "\n[Deep Rock Galactic: Survivor / boss: Dreadnought Twins] (trust: high)\n"
        "Split fire evenly.\n"
        "\n--- End local knowledge base ---"
    )

    def test_narrow_keeps_only_the_matching_card(self):
        out, kept = self.mod._narrow_text_block_to_subject(self._BLOCK, "Glyphid Dreadnought")
        self.assertEqual(kept, ["Glyphid Dreadnought"])
        self.assertIn("Kite between waves.", out)
        self.assertNotIn("Split fire evenly.", out)
        self.assertIn("--- End local knowledge base ---", out)

    def test_narrow_is_case_insensitive(self):
        out, kept = self.mod._narrow_text_block_to_subject(self._BLOCK, "dreadnought twins")
        self.assertEqual(kept, ["Dreadnought Twins"])
        self.assertIn("Split fire evenly.", out)
        self.assertNotIn("Kite between waves.", out)

    def test_narrow_no_matching_card_drops_everything(self):
        # The shape's own choice: a subject with no matching card in this turn's pool gets
        # nothing, not a fallback to the unfiltered set.
        out, kept = self.mod._narrow_text_block_to_subject(self._BLOCK, "Exploder")
        self.assertEqual(out, "")
        self.assertEqual(kept, [])

    def test_narrow_blank_subject_is_unchanged(self):
        out, kept = self.mod._narrow_text_block_to_subject(self._BLOCK, "")
        self.assertEqual(out, self._BLOCK)
        self.assertEqual(kept, [])

    def test_narrow_block_with_no_card_headers_is_unchanged(self):
        block = "--- Local knowledge base ... ---\n\n[Genre/compat fallback] (trust: fallback)\ntext"
        out, kept = self.mod._narrow_text_block_to_subject(block, "Anything")
        self.assertEqual(out, block)
        self.assertEqual(kept, [])

    # --- _wrap_augment_search_words_for_capture (diagnostic, every shape) -----------------------

    def test_capture_wrap_records_when_the_real_fn_augments(self):
        mod = self.mod
        real = lambda q, *, remembered_subject: f"{q} {remembered_subject}"
        wrapped = mod._wrap_augment_search_words_for_capture(real)
        out = wrapped("what about its second phase", remembered_subject="Glyphid Dreadnought")
        self.assertEqual(out, "what about its second phase Glyphid Dreadnought")
        self.assertTrue(mod._followup_capture.is_followup_turn)
        self.assertEqual(mod._followup_capture.remembered_subject, "Glyphid Dreadnought")

    def test_capture_wrap_does_not_record_when_the_real_fn_leaves_it_unchanged(self):
        mod = self.mod
        real = lambda q, *, remembered_subject: q
        wrapped = mod._wrap_augment_search_words_for_capture(real)
        wrapped("how do i beat the glyphid dreadnought", remembered_subject="Glyphid Dreadnought")
        self.assertFalse(mod._followup_capture.is_followup_turn)
        self.assertEqual(mod._followup_capture.remembered_subject, "")

    def test_capture_wrap_never_changes_the_return_value(self):
        mod = self.mod
        real = lambda q, *, remembered_subject: f"{q} {remembered_subject}"
        wrapped = mod._wrap_augment_search_words_for_capture(real)
        self.assertEqual(
            wrapped("q", remembered_subject="Subject"), real("q", remembered_subject="Subject")
        )

    # --- _variant_no_subject_note (shape: strips the now-shipped sentence back out) -------------

    def test_no_subject_note_strips_the_shipped_sentence_when_followup_used(self):
        mod = self.mod
        note = mod.FOLLOWUP_SUBJECT_NOTE_TEMPLATE.format(subject="Glyphid Dreadnought")
        prompt = f"Intro text.\n{mod._KB_BLOCK_HEADER_MARKER}{note}Domain: strategy\nbody"
        mod._followup_capture.is_followup_turn = True
        mod._followup_capture.remembered_subject = "Glyphid Dreadnought"
        out = mod._variant_no_subject_note(prompt)
        self.assertNotEqual(out, prompt)
        self.assertNotIn("FOLLOW-UP CONTEXT", out)
        self.assertNotIn("Glyphid Dreadnought", out)
        self.assertIn(mod._KB_BLOCK_HEADER_MARKER, out)

    def test_no_subject_note_noop_when_not_a_followup_turn(self):
        mod = self.mod
        note = mod.FOLLOWUP_SUBJECT_NOTE_TEMPLATE.format(subject="Glyphid Dreadnought")
        prompt = f"Intro.\n{mod._KB_BLOCK_HEADER_MARKER}{note}body"
        mod._followup_capture.is_followup_turn = False
        mod._followup_capture.remembered_subject = ""
        self.assertEqual(mod._variant_no_subject_note(prompt), prompt)

    def test_no_subject_note_noop_when_the_sentence_was_never_inserted(self):
        mod = self.mod
        prompt = f"Intro.\n{mod._KB_BLOCK_HEADER_MARKER}\nbody -- no follow-up sentence here"
        mod._followup_capture.is_followup_turn = True
        mod._followup_capture.remembered_subject = "Glyphid Dreadnought"
        self.assertEqual(mod._variant_no_subject_note(prompt), prompt)

    # --- run_sample still delegates to run_turn with this case's own fields ---------------------

    def test_run_sample_delegates_to_run_turn_with_case_fields(self):
        mod = self.mod
        case = mod.Case(
            id="c1", app_id="1", app_name="Game", ask_mode="strategy", question="q",
            expect_card=None, must_mention=[], must_not_say=[], expect_fence=None,
            expect_branches=None, expect_attached=None, note="",
        )
        retrieval_log: list = []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            retrieval_log.append(types.SimpleNamespace(attached=False, text_block=""))
            return {"success": True, "response": "an answer", "strategy_guide_branches": None}

        r = asyncio.run(
            mod.run_sample(
                types.SimpleNamespace(),
                case,
                sample_idx=1,
                ollama_base="http://x",
                retrieval_log=retrieval_log,
                capture=self._fake_capture(),
                kb_card_names=lambda text: [],
                run_game_ai_request=fake_run_game_ai_request,
            )
        )
        self.assertEqual(r.case_id, "c1")
        self.assertEqual(r.reply, "an answer")
        self.assertTrue(r.success)
        self.assertFalse(r.followup_used)  # ordinary cases never touch the followup-pair fields

    # --- run_followup_pair: turn order, case-id suffixes, memory reset between pairs ------------

    def _two_turn_pair(self, q1="q1", q2="what about its second phase"):
        mod = self.mod
        return mod.FollowupPair(
            id="P-TEST",
            app_id="1",
            app_name="Game",
            ask_mode="strategy",
            turns=[
                mod.FollowupTurn(question=q1, expect_card=None, must_mention=[], must_not_say=[],
                                  expect_fence=None, expect_branches=None, expect_attached=None),
                mod.FollowupTurn(question=q2, expect_card=None, must_mention=[], must_not_say=[],
                                  expect_fence=None, expect_branches=None, expect_attached=None),
            ],
        )

    def test_run_followup_pair_runs_turns_in_order_with_suffixed_case_ids(self):
        mod = self.mod
        pair = self._two_turn_pair()
        retrieval_log: list = []
        asked: list[str] = []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            asked.append(question)
            retrieval_log.append(types.SimpleNamespace(attached=True, text_block=""))
            return {"success": True, "response": f"reply to {question}", "strategy_guide_branches": None}

        results = asyncio.run(
            mod.run_followup_pair(
                types.SimpleNamespace(),
                pair,
                sample_idx=1,
                ollama_base="http://x",
                retrieval_log=retrieval_log,
                capture=self._fake_capture(),
                kb_card_names=lambda text: [],
                run_game_ai_request=fake_run_game_ai_request,
            )
        )
        self.assertEqual([r.case_id for r in results], ["P-TEST-T1", "P-TEST-T2"])
        self.assertEqual(asked, ["q1", "what about its second phase"])

    def test_run_followup_pair_clears_memory_before_the_first_turn(self):
        mod = self.mod
        from backend.knowledge import kb_followup_memory

        pair = self._two_turn_pair()
        retrieval_log: list = []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            retrieval_log.append(types.SimpleNamespace(attached=False, text_block=""))
            return {"success": True, "response": "reply", "strategy_guide_branches": None}

        with patch.object(kb_followup_memory, "forget") as mock_forget:
            asyncio.run(
                mod.run_followup_pair(
                    types.SimpleNamespace(),
                    pair,
                    sample_idx=1,
                    ollama_base="http://x",
                    retrieval_log=retrieval_log,
                    capture=self._fake_capture(),
                    kb_card_names=lambda text: [],
                    run_game_ai_request=fake_run_game_ai_request,
                )
            )
        mock_forget.assert_called_once()

    def test_run_followup_pair_resets_followup_capture_between_turns(self):
        """Uses the real ``kb_followup_memory.augment_search_words`` (wrapped for capture, not
        replaced) so this proves the reset-per-turn behaviour against shipped logic: turn 1's
        plain question does not look like a follow-up, turn 2's "what about ..." does."""
        mod = self.mod
        from backend.knowledge import kb_followup_memory

        real_augment = kb_followup_memory.augment_search_words
        pair = self._two_turn_pair()
        retrieval_log: list = []
        captured_states: list = []

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            # Stands in for the one call site in game_ai_request.py that can add the remembered
            # subject to the search words -- this is the real function, only wrapped.
            kb_followup_memory.augment_search_words(question, remembered_subject="Glyphid Dreadnought")
            captured_states.append(
                (mod._followup_capture.is_followup_turn, mod._followup_capture.remembered_subject)
            )
            retrieval_log.append(types.SimpleNamespace(attached=True, text_block=""))
            return {"success": True, "response": "reply", "strategy_guide_branches": None}

        with patch.object(
            kb_followup_memory,
            "augment_search_words",
            mod._wrap_augment_search_words_for_capture(real_augment),
        ):
            asyncio.run(
                mod.run_followup_pair(
                    types.SimpleNamespace(),
                    pair,
                    sample_idx=1,
                    ollama_base="http://x",
                    retrieval_log=retrieval_log,
                    capture=self._fake_capture(),
                    kb_card_names=lambda text: [],
                    run_game_ai_request=fake_run_game_ai_request,
                )
            )
        self.assertEqual(
            captured_states,
            [
                (False, ""),                             # turn 1: "q1" does not read as a follow-up
                (True, "Glyphid Dreadnought"),            # turn 2: "what about ..." does
            ],
        )

class ApplyFollowupShapeEnvTests(unittest.TestCase):
    """Plan 70 helper K: the maintainer picked send_prev_qa, so it is now on by default in real
    code, and --followup-shape's "shipped" (real defaults) must show that -- while the two older,
    pre-finish-3 comparison shapes (no_subject_note/narrow_notes) must still turn it off, or the
    now-default finish would leak into what used to be a clean, single-variable comparison.
    """

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def setUp(self):
        from backend.knowledge import kb_followup_memory

        self.kb_followup_memory = kb_followup_memory
        os.environ.pop(kb_followup_memory.DROP_RUNNERUP_ENV, None)
        os.environ.pop(kb_followup_memory.SEND_PREV_QA_ENV, None)

    def tearDown(self):
        os.environ.pop(self.kb_followup_memory.DROP_RUNNERUP_ENV, None)
        os.environ.pop(self.kb_followup_memory.SEND_PREV_QA_ENV, None)

    def test_shipped_matches_todays_real_defaults(self):
        self.mod.apply_followup_shape_env("shipped", kb_followup_memory=self.kb_followup_memory)
        self.assertFalse(self.kb_followup_memory.drop_runnerup_notes_enabled())
        self.assertTrue(self.kb_followup_memory.send_prev_qa_enabled())

    def test_drop_runnerup_turns_on_that_switch_on_top_of_the_real_defaults(self):
        self.mod.apply_followup_shape_env(
            "drop_runnerup", kb_followup_memory=self.kb_followup_memory
        )
        self.assertTrue(self.kb_followup_memory.drop_runnerup_notes_enabled())
        self.assertTrue(self.kb_followup_memory.send_prev_qa_enabled())

    def test_send_prev_qa_names_the_default_explicitly(self):
        self.mod.apply_followup_shape_env(
            "send_prev_qa", kb_followup_memory=self.kb_followup_memory
        )
        self.assertTrue(self.kb_followup_memory.send_prev_qa_enabled())
        self.assertFalse(self.kb_followup_memory.drop_runnerup_notes_enabled())

    def test_switching_from_drop_runnerup_back_to_shipped_clears_it(self):
        self.mod.apply_followup_shape_env(
            "drop_runnerup", kb_followup_memory=self.kb_followup_memory
        )
        self.mod.apply_followup_shape_env("shipped", kb_followup_memory=self.kb_followup_memory)
        self.assertFalse(self.kb_followup_memory.drop_runnerup_notes_enabled())
        self.assertTrue(self.kb_followup_memory.send_prev_qa_enabled())

    def test_no_subject_note_and_narrow_notes_turn_send_prev_qa_off(self):
        for shape in ("no_subject_note", "narrow_notes"):
            self.mod.apply_followup_shape_env(shape, kb_followup_memory=self.kb_followup_memory)
            self.assertFalse(self.kb_followup_memory.drop_runnerup_notes_enabled(), shape)
            self.assertFalse(self.kb_followup_memory.send_prev_qa_enabled(), shape)

if __name__ == "__main__":
    unittest.main()
