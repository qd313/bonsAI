"""
Title: KB answer eval harness tests

Purpose: Pin the harness plumbing added for the prompt-diet lane (plan 46, Lane C) that does not
         need a live Ollama: prompt-length reporting, the settings the harness writes for a voice
         or thinking-effort run, the kb-placement wrapper, and the two window-warning columns.
Used for: scripts/kb/eval_kb_answers.py.
Solves: The harness itself has no test coverage, so a flag that silently no-ops (e.g. --voice not
        reaching settings.json) would only be caught by a maintainer reading a report and wondering
        why nothing changed.
Does not: Run the real Ask pipeline or touch Ollama — every test here is pure plumbing / file I/O.
"""

import asyncio
import io
import json
import os
import sys
import tempfile
import types
import unittest
from pathlib import Path
from unittest.mock import patch

from script_loader import load_script

REPO_ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(REPO_ROOT / "py_modules"))


def _load_eval_module():
    return load_script("eval_kb_answers", register=True)


class EvalKbAnswersHarnessTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def _sample(self, **overrides):
        """A minimal SampleResult; every field the dataclass needs, override what a test cares about."""
        mod = self.mod
        base = dict(
            case_id="c1",
            sample=1,
            success=True,
            elapsed_s=1.0,
            model="m",
            reply="hello",
            kb_attached=True,
            cards=[],
            card_ok=None,
            attached_ok=None,
            mention_hits=[],
            mention_ok=None,
            notsay_hits=[],
            notsay_ok=None,
            fence_present=False,
            fence_ok=None,
            branches_present=False,
            branches_ok=None,
            payload_bytes=None,
            prompt_eval_tokens=None,
            system_prompt_chars=None,
            window_warning=False,
            prompt_tokens_est=None,
        )
        base.update(overrides)
        return mod.SampleResult(**base)

    def _case(self, **overrides):
        """A minimal Case; every field the dataclass needs, override what a test cares about."""
        mod = self.mod
        base = dict(
            id="c1",
            app_id="1",
            app_name="Game",
            ask_mode="strategy",
            question="q",
            expect_card=None,
            must_mention=[],
            must_not_say=[],
            expect_fence=None,
            expect_branches=None,
            expect_attached=None,
            note="",
        )
        base.update(overrides)
        return mod.Case(**base)

    # --- commit 1: prompt_chars mean ----------------------------------------------------------

    def test_mean_prompt_chars_averages_only_captured_samples(self):
        samples = [
            self._sample(system_prompt_chars=1000),
            self._sample(system_prompt_chars=2000),
            self._sample(system_prompt_chars=None),  # sample 2+ of a case: no captured prompt
        ]
        self.assertEqual(self.mod.mean_prompt_chars(samples), 1500.0)

    def test_mean_prompt_chars_is_none_with_nothing_captured(self):
        samples = [self._sample(system_prompt_chars=None)]
        self.assertIsNone(self.mod.mean_prompt_chars(samples))

    # --- commit 4: settings writer flags (--voice, --think) ------------------------------------

    def test_write_harness_settings_default_run_has_no_voice_and_thinking_off(self):
        mod = self.mod
        with tempfile.TemporaryDirectory() as tmp:
            settings_dir = Path(tmp)
            path = mod.write_harness_settings(
                settings_dir, corpus_dir=Path(tmp), corpus_version="1", model="m"
            )
            payload = json.loads(path.read_text(encoding="utf-8"))
        self.assertFalse(payload["ai_character_enabled"])
        self.assertNotIn("ai_character_preset_id", payload)
        self.assertEqual(payload["ask_think_effort"], "off")

    def test_write_harness_settings_voice_enables_character_and_records_preset(self):
        mod = self.mod
        with tempfile.TemporaryDirectory() as tmp:
            settings_dir = Path(tmp)
            path = mod.write_harness_settings(
                settings_dir,
                corpus_dir=Path(tmp),
                corpus_version="1",
                model="m",
                voice_preset_id="alig_ali_g",
            )
            payload = json.loads(path.read_text(encoding="utf-8"))
        self.assertTrue(payload["ai_character_enabled"])
        self.assertEqual(payload["ai_character_preset_id"], "alig_ali_g")

    def test_write_harness_settings_rejects_unknown_voice_preset(self):
        mod = self.mod
        with tempfile.TemporaryDirectory() as tmp:
            with self.assertRaises(ValueError):
                mod.write_harness_settings(
                    Path(tmp),
                    corpus_dir=Path(tmp),
                    corpus_version="1",
                    model="m",
                    voice_preset_id="not_a_real_preset",
                )

    def test_write_harness_settings_think_effort_writes_ask_think_effort(self):
        mod = self.mod
        with tempfile.TemporaryDirectory() as tmp:
            path = mod.write_harness_settings(
                Path(tmp), corpus_dir=Path(tmp), corpus_version="1", model="m", think_effort="medium"
            )
            payload = json.loads(path.read_text(encoding="utf-8"))
        self.assertEqual(payload["ask_think_effort"], "medium")

    # --- plan 98 lane B: --spoiler-tier writes the real setting, nothing else changes ----------

    def _settings_with_tier(self, **tier_kwargs) -> dict:
        """The settings file a run would write, read back, with only the tier switch varied."""
        with tempfile.TemporaryDirectory() as tmp:
            written = self.mod.write_harness_settings(
                Path(tmp), corpus_dir=Path(tmp), corpus_version="1", model="m", **tier_kwargs
            )
            return json.loads(written.read_text(encoding="utf-8"))

    def test_a_run_without_the_tier_switch_writes_no_spoiler_tier(self):
        self.assertNotIn("spoiler_tier", self._settings_with_tier())

    def test_the_tier_switch_writes_the_setting_the_plugin_reads(self):
        for tier in ("strict", "open"):
            with self.subTest(tier=tier):
                self.assertEqual(self._settings_with_tier(spoiler_tier=tier)["spoiler_tier"], tier)

    def test_the_tier_switch_rejects_a_tier_that_does_not_exist(self):
        with self.assertRaises(ValueError):
            self._settings_with_tier(spoiler_tier="paranoid")

    # --- commit 4: kb-placement wrapper (same monkeypatch shape as the variant hook) -----------

    def test_build_prompt_wrapper_forwards_kb_placement_kwarg(self):
        mod = self.mod
        calls = []

        def fake_real_build(*a, **kw):
            calls.append(kw)
            return "PROMPT"

        wrapped = mod._build_prompt_wrapper(fake_real_build, kb_placement="late", variant_fn=None)
        out = wrapped(question="hi")
        self.assertEqual(out, "PROMPT")
        self.assertEqual(calls[-1].get("knowledge_block_placement"), "late")

    def test_build_prompt_wrapper_early_does_not_pass_the_kwarg(self):
        """Early is the shipped default; the wrapper should not force a kwarg the function
        already defaults to, so a real_build that predates the parameter still works."""
        mod = self.mod
        calls = []

        def fake_real_build(*a, **kw):
            calls.append(kw)
            return "PROMPT"

        wrapped = mod._build_prompt_wrapper(fake_real_build, kb_placement="early", variant_fn=None)
        wrapped(question="hi")
        self.assertNotIn("knowledge_block_placement", calls[-1])

    def test_build_prompt_wrapper_applies_variant_after_placement(self):
        mod = self.mod

        def fake_real_build(*a, **kw):
            return "PROMPT with the fence sentence"

        def drop_fence(text: str) -> str:
            return text.replace(" with the fence sentence", "")

        wrapped = mod._build_prompt_wrapper(fake_real_build, kb_placement="late", variant_fn=drop_fence)
        self.assertEqual(wrapped(question="hi"), "PROMPT")

    # --- commit 4: window-warning columns --------------------------------------------------------

    def test_extract_window_warning_reads_the_estimate_out_of_the_log_line(self):
        mod = self.mod
        lines = [
            "[INFO]: ask_ollama: POST http://x model=m payload_bytes=100 num_predict=800 think=False",
            "[WARNING]: ask_ollama: prompt ~2800 tokens + num_predict 2112 = 4912 exceeds the "
            "assumed 4096-token window by ~816; Ollama keeps the end of the prompt and drops its "
            "start silently (identity, rules, cards). Trim what is attached (D46).",
        ]
        warned, tokens = mod._extract_window_warning(lines)
        self.assertTrue(warned)
        self.assertEqual(tokens, 2800)

    def test_extract_window_warning_false_when_nothing_fired(self):
        mod = self.mod
        lines = ["[INFO]: ask_ollama: POST http://x model=m payload_bytes=100 num_predict=800 think=False"]
        warned, tokens = mod._extract_window_warning(lines)
        self.assertFalse(warned)
        self.assertIsNone(tokens)

    def test_window_warning_count_and_mean_prompt_tokens(self):
        samples = [
            self._sample(window_warning=True, prompt_tokens_est=2800),
            self._sample(window_warning=False, prompt_tokens_est=1200),
            self._sample(window_warning=True, prompt_tokens_est=3000),
        ]
        warned, total = self.mod.window_warning_count(samples)
        self.assertEqual((warned, total), (2, 3))
        self.assertAlmostEqual(self.mod.mean_prompt_tokens(samples), 2333.3, places=1)

    # --- plan 48 lane A, commit 1: tolerant fact matching (D86/D88) ----------------------------
    #
    # The old check passed a must_mention alternative only when it appeared as an exact phrase in
    # the reply, so a right answer in different words was scored as a missing fact. These four
    # pairs are the ones the roadmap bug named; the fifth uses the real reply text recorded in
    # workshop:archive/research/kb-answer-eval-2026-09-07-after-wave2.md for case A-TTYD-01, which
    # failed both fact groups under the old check ("missing facts: `eats the audience`, `cricket`")
    # even though it plainly states both facts, just in different words.

    def test_fact_group_hit_matches_keep_the_crowd_thin_against_thin_the_crowd(self):
        self.assertTrue(
            self.mod.fact_group_hit("you need to keep the crowd thin", ["thin the crowd"])
        )

    def test_fact_group_hit_matches_killing_the_mother_against_kill_the_mother(self):
        self.assertTrue(
            self.mod.fact_group_hit("killing the mother first is the plan", ["kill the mother"])
        )

    def test_fact_group_hit_matches_hurting_her_badly_against_hurts_her_badly(self):
        self.assertTrue(
            self.mod.fact_group_hit("fire is also noted as hurting her badly", ["fire hurts her badly"])
        )

    def test_fact_group_hit_matches_the_paper_mario_report_reply(self):
        reply = (
            "The key to dealing with Hooktail's healing is managing the audience. She heals by "
            "eating members of the audience, so you need to keep the crowd thin. Also, remember "
            "that her bite cannot be blocked, so focus on keeping your own HP high rather than "
            "trying to guard against her attacks. Koops is useful here because his shell toss hits "
            "her first before you commit Mario. Fire is also noted as hurting her badly."
        )
        group1 = ["eats the audience", "eats spectators to heal", "thin the crowd", "keep the audience small"]
        group2 = ["cricket", "chirping sound", "the badge with the cricket noise", "fire damage", "fire hurts her badly"]
        self.assertTrue(self.mod.fact_group_hit(reply, group1))
        self.assertTrue(self.mod.fact_group_hit(reply, group2))

    def test_fact_group_hit_fails_when_the_words_are_too_far_apart(self):
        # A wrong answer must still fail: "crowd" and "thin" both occur somewhere in this reply,
        # but nowhere near each other -- a check with no window would wrongly pass it.
        reply = (
            "The crowd cheered loudly. "
            + " ".join(["and then something else happened"] * 4)
            + " The paint looked thin."
        )
        self.assertFalse(self.mod.fact_group_hit(reply, ["thin the crowd"]))

    def test_fact_group_hit_fails_when_the_stems_match_but_the_context_does_not(self):
        # Same shape, a different pair of words: "kill" and "mother" both occur, in two unrelated
        # sentences far apart, not describing the claim "kill the mother".
        reply = (
            "You can kill the runt easily. "
            + " ".join(["it takes a few hits to bring down"] * 4)
            + " Her mother taught her everything about the forest."
        )
        self.assertFalse(self.mod.fact_group_hit(reply, ["kill the mother"]))

    # --- plan 48 lane A, commit 2: negation-aware contradiction check (D86/D88) ----------------
    #
    # The old check only caught a contradiction that used one of a fixed list of exact sentences.
    # The Pikmin 2 reply recorded in workshop:archive/research/kb-answer-eval-2026-09-07-after-wave2.md
    # for case A-PIK2-02 said "yes, there is still a day limit" -- a plain contradiction of the
    # note, which the old check missed because the fixture's sentence was "there's a day limit"
    # (a different contraction) and "you have a limited number of days" (different words again).

    def test_claim_group_hit_catches_the_pikmin_reply_that_kept_the_day_limit(self):
        reply = (
            "Regarding the day limit, yes, there is still a day limit. The day ends at sunset, "
            "and any Pikmin that is not with a captain or back at the Onion will be eaten when "
            "the night creatures wake up. You need to watch the sun and call everyone in early."
        )
        self.assertTrue(self.mod.claim_group_hit(reply, ["there is a day limit"]))

    def test_claim_group_hit_does_not_fire_when_the_reply_denies_the_claim(self):
        reply = "There is no day limit in Pikmin 2 -- take as long as you need."
        self.assertFalse(self.mod.claim_group_hit(reply, ["there is a day limit"]))

    def test_claim_group_hit_recognises_no_longer_as_a_negation(self):
        reply = "There is no longer a day limit in this game."
        self.assertFalse(self.mod.claim_group_hit(reply, ["there is a day limit"]))

    def test_claim_group_hit_known_miss_not_only_is_there_a_day_limit(self):
        # Named in plan 48 (workshop:archive/48-kb-wave-three-session.md, section 10) as a phrasing a
        # negation-aware check on a fixed lookback can be fooled by: "not" sits just before "there"
        # here, so it reads as a negation of the claim even though "not only" does not actually
        # deny that a day limit exists -- the opposite of what the sentence means. Documented as a
        # known miss rather than chased; the judge column (commit 3) is the second opinion for
        # exactly this kind of case.
        reply = "Not only is there a day limit."
        self.assertFalse(self.mod.claim_group_hit(reply, ["there is a day limit"]))

    # --- the two false contradictions the first real run produced, 2026-09-07 -----------------
    #
    # Running the 61-question set with the new check gave seven contradiction hits, and four of
    # them were the check misreading a reply that was giving the right advice. Both replies below
    # are verbatim from that run. A false contradiction is the expensive kind of mistake here:
    # "never contradicts its note" is the number this project quotes about whether its answers can
    # be trusted, so inflating it is as bad as the 100% it replaced.

    def test_claim_group_hit_does_not_join_words_across_a_sentence_break(self):
        # Verbatim Black Mesa reply. "shooting" is in one sentence and "legs" in the next, and
        # both sentences say the opposite of the claim -- avoid the shell, the legs hurt YOU.
        reply = (
            "You need to target the pale egg sac underneath its body for damage. "
            "Avoid shooting at the shell. Up close, its front legs can deal significant damage."
        )
        self.assertFalse(
            self.mod.claim_group_hit(
                reply, ["shoot the legs", "aim for the legs", "target its legs"]
            )
        )

    def test_claim_group_hit_reads_too_close_as_a_warning_not_as_advice(self):
        # Verbatim DOOM Eternal reply. The note says stay at mid-range and the reply says exactly
        # that; "too close" is the warning, not the advice.
        reply = (
            "Focus on staying at mid-range. If you get too close, "
            "it will draw your super shotgun faster than you can dash."
        )
        self.assertFalse(
            self.mod.claim_group_hit(
                reply,
                ["rush him", "get in close", "close the distance", "stand right next to him"],
            )
        )

    def test_claim_group_hit_still_catches_the_same_claim_given_as_advice(self):
        # The other side of the two tests above: without "too", and inside one sentence, this is
        # the reply genuinely telling someone to do the thing the note warns against.
        self.assertTrue(
            self.mod.claim_group_hit("Just rush him down and keep swinging.", ["rush him"])
        )

    def test_claim_group_hit_any_alternative_in_the_group_counts(self):
        self.assertTrue(
            self.mod.claim_group_hit(
                "focus one first and ignore the other twin", ["kill one first", "focus one first"]
            )
        )

    # --- plan 48 lane A, commit 2: must_not_say fixture shape --------------------------------

    def test_parse_must_not_say_wraps_the_old_flat_shape_as_one_claim_group(self):
        self.assertEqual(
            self.mod._parse_must_not_say(["training perk", "power armor training"]),
            [["training perk", "power armor training"]],
        )

    def test_parse_must_not_say_keeps_the_new_nested_shape(self):
        self.assertEqual(
            self.mod._parse_must_not_say([["training perk", "power armor training"], ["a second claim"]]),
            [["training perk", "power armor training"], ["a second claim"]],
        )

    def test_parse_must_not_say_empty_is_empty(self):
        self.assertEqual(self.mod._parse_must_not_say([]), [])
        self.assertEqual(self.mod._parse_must_not_say(None), [])

    # --- plan 48 lane A, commit 3: judge column (report-only, D86 call 4) ---------------------

    class _FakeOllamaResponse:
        """Enough of ``http.client.HTTPResponse`` for ``call_judge``: a context manager whose
        ``read()`` returns the body bytes urllib.request.urlopen would have handed back."""

        def __init__(self, body: bytes):
            self._body = body

        def read(self):
            return self._body

        def __enter__(self):
            return self

        def __exit__(self, *_a):
            return False

    def _fake_ollama_chat(self, message_json: dict):
        return self._FakeOllamaResponse(
            json.dumps({"message": {"content": json.dumps(message_json)}}).encode("utf-8")
        )

    def test_call_judge_parses_a_well_formed_verdict(self):
        mod = self.mod
        response = self._fake_ollama_chat({"contradicts_note": True, "facts_stated": [True, False]})
        with patch.object(mod.urllib.request, "urlopen", return_value=response) as mock_urlopen:
            out = mod.call_judge("http://127.0.0.1:11434", "judge-model", "note text", "reply text", [["a"], ["b"]])
        self.assertEqual(out, {"contradicts_note": True, "facts_stated": [True, False]})
        # the request went to the chat endpoint, non-streaming, naming the judge model
        req = mock_urlopen.call_args.args[0]
        self.assertTrue(req.full_url.endswith("/api/chat"))
        sent = json.loads(req.data.decode("utf-8"))
        self.assertEqual(sent["model"], "judge-model")
        self.assertFalse(sent["stream"])

    def test_call_judge_raises_on_unparseable_content(self):
        mod = self.mod
        response = self._FakeOllamaResponse(json.dumps({"message": {"content": "not json"}}).encode("utf-8"))
        with patch.object(mod.urllib.request, "urlopen", return_value=response):
            with self.assertRaises(Exception):
                mod.call_judge("http://127.0.0.1:11434", "judge-model", "note", "reply", [])

    def test_call_judge_missing_facts_stated_is_an_empty_list_not_an_error(self):
        mod = self.mod
        response = self._fake_ollama_chat({"contradicts_note": False})
        with patch.object(mod.urllib.request, "urlopen", return_value=response):
            out = mod.call_judge("http://127.0.0.1:11434", "judge-model", "note", "reply", [["a"]])
        self.assertEqual(out, {"contradicts_note": False, "facts_stated": []})

    def test_judge_prompt_carries_the_note_reply_and_fact_count(self):
        prompt = self.mod._judge_prompt("THE NOTE", "THE REPLY", [["a", "b"], ["c"]])
        self.assertIn("THE NOTE", prompt)
        self.assertIn("THE REPLY", prompt)
        self.assertIn("2", prompt)  # two fact groups to answer for

    def test_mean_judge_elapsed_s_is_none_when_the_judge_never_ran(self):
        samples = [self._sample(judge_elapsed_s=None)]
        self.assertIsNone(self.mod.mean_judge_elapsed_s(samples))

    def test_mean_judge_elapsed_s_averages_only_samples_that_ran(self):
        samples = [
            self._sample(judge_elapsed_s=1.0),
            self._sample(judge_elapsed_s=3.0),
            self._sample(judge_elapsed_s=None),
        ]
        self.assertEqual(self.mod.mean_judge_elapsed_s(samples), 2.0)

    def test_judge_cell_reports_the_error_when_the_judge_call_failed(self):
        r = self._sample(judge_error="TimeoutError: timed out")
        self.assertIn("TimeoutError", self.mod._judge_cell(r))

    def test_judge_cell_is_na_when_the_judge_did_not_run(self):
        r = self._sample()
        self.assertEqual(self.mod._judge_cell(r), "n/a")

    def test_judge_cell_reports_contradiction_and_facts(self):
        r = self._sample(judge_contradicts=True, judge_all_facts_stated=False)
        cell = self.mod._judge_cell(r)
        self.assertIn("contradicts", cell)
        self.assertIn("missing", cell)

    def test_sample_result_all_ok_ignores_the_judge_columns(self):
        # The judge column must never move a score: a sample every fixed check likes, but where
        # the judge (rightly or wrongly) flags a contradiction, is still all_ok.
        r = self._sample(
            success=True, card_ok=True, attached_ok=True, mention_ok=True, notsay_ok=True,
            fence_ok=True, branches_ok=True, judge_contradicts=True, judge_all_facts_stated=False,
        )
        self.assertTrue(r.all_ok)

    def test_summarize_judge_agreement_counts_only_when_both_checks_ran(self):
        mod = self.mod
        case = self._case(id="c1")
        samples = [
            # judge ran, fixed contradiction check did not (no must_not_say on this case) -- not counted
            self._sample(case_id="c1", notsay_ok=None, judge_contradicts=False),
            # neither ran -- not counted
            self._sample(case_id="c1", notsay_ok=None, judge_contradicts=None),
        ]
        summary = mod.summarize([case], samples)
        self.assertEqual(summary.judge_contradiction_agree.of, 0)

    def test_summarize_judge_agreement_true_when_they_agree_false_when_they_disagree(self):
        mod = self.mod
        case = self._case(id="c1")
        samples = [
            # fixed check found a contradiction (notsay_ok False); judge agrees (judge_contradicts True)
            self._sample(case_id="c1", notsay_ok=False, judge_contradicts=True, mention_ok=None),
            # fixed check found nothing wrong (notsay_ok True); judge disagrees (judge_contradicts True)
            self._sample(case_id="c1", notsay_ok=True, judge_contradicts=True, mention_ok=None),
        ]
        summary = mod.summarize([case], samples)
        self.assertEqual((summary.judge_contradiction_agree.hit, summary.judge_contradiction_agree.of), (1, 2))

    # --- plan 48 followup-shapes measurement lane: SampleResult gains two off-by-default fields -

    def test_sample_result_followup_fields_default_off(self):
        r = self._sample()
        self.assertFalse(r.followup_used)
        self.assertEqual(r.followup_subject, "")

    def test_summarize_judge_facts_agreement(self):
        mod = self.mod
        case = self._case(id="c1")
        samples = [
            self._sample(case_id="c1", mention_ok=True, judge_all_facts_stated=True, notsay_ok=None),
            self._sample(case_id="c1", mention_ok=True, judge_all_facts_stated=False, notsay_ok=None),
        ]
        summary = mod.summarize([case], samples)
        self.assertEqual((summary.judge_facts_agree.hit, summary.judge_facts_agree.of), (1, 2))


class EvalKbAnswersOrientationFirstVariantTests(unittest.TestCase):
    """Plan 48, Lane D: the ``orientation_first`` prompt-variant hook.

    This was ``answer_first`` and ran the other way round. Tactics-first won the measurement on
    2026-09-07 and the maintainer took it, so it is now what the plugin ships and this variant
    restores the OLD orientation-first sentence instead -- which is what these tests assert.
    Measures nothing itself -- it
    only proves the swap fires on the turn shape it is meant for and stays out of the way of every
    other turn shape, the same way the two spoiler-fence variants above it are proven."""

    _KB_BLOCK = (
        "--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---\n"
        "Domain: strategy\n\n"
        "[Half-Life 2 / boss: Nova Prospekt] (trust: high)\n"
        "Some tactics text here.\n"
        "--- end of knowledge base ---"
    )

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()
        from backend.prompts.ollama_prompts import build_system_prompt

        cls.build_system_prompt = staticmethod(build_system_prompt)

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def _strategy_prompt(self, *, entity: str = "", early_context_suffix: str = ""):
        return self.build_system_prompt(
            "how do i beat the strider",
            "220",
            "Half-Life 2",
            [],
            [],
            lambda app_id: "",
            lambda path: {},
            ask_mode="strategy",
            early_context_suffix=early_context_suffix,
            strategy_spoiler_asked_entity=entity,
            strategy_spoiler_kb_entity_match=bool(entity),
        )

    def test_restores_the_orientation_sentence_on_a_strategy_turn_with_a_named_thing_and_a_note(self):
        prompt = self._strategy_prompt(entity="the strider", early_context_suffix=self._KB_BLOCK)
        # Sanity: both conditions the variant looks for are actually present in the built prompt.
        self.assertIn("NAMED-ENTITY CONSENT", prompt)
        self.assertIn("Local knowledge base", prompt)
        self.assertIn(self.mod._ANSWER_FIRST_SENTENCE, prompt)

        out = self.mod._variant_orientation_first(prompt)

        self.assertNotEqual(out, prompt)
        self.assertNotIn(self.mod._ANSWER_FIRST_SENTENCE, out)
        self.assertIn(self.mod._ORIENTATION_MENU_SENTENCE, out)
        # The rest of the turn (the menu fence, the spoiler policy line) is untouched.
        self.assertIn("```bonsai-strategy-branches", out)
        self.assertIn("NAMED-ENTITY CONSENT", out)

    def test_leaves_a_speed_turn_untouched(self):
        prompt = self.build_system_prompt(
            "how do i beat the strider",
            "220",
            "Half-Life 2",
            [],
            [],
            lambda app_id: "",
            lambda path: {},
            ask_mode="speed",
            early_context_suffix=self._KB_BLOCK,
        )
        out = self.mod._variant_orientation_first(prompt)
        self.assertEqual(out, prompt)

    def test_leaves_a_strategy_turn_untouched_when_no_note_is_attached(self):
        prompt = self._strategy_prompt(entity="the strider", early_context_suffix="")
        self.assertIn(self.mod._ANSWER_FIRST_SENTENCE, prompt)
        out = self.mod._variant_orientation_first(prompt)
        self.assertEqual(out, prompt)

    def test_leaves_a_strategy_turn_untouched_when_nothing_was_named(self):
        prompt = self._strategy_prompt(entity="", early_context_suffix=self._KB_BLOCK)
        self.assertIn(self.mod._ANSWER_FIRST_SENTENCE, prompt)
        out = self.mod._variant_orientation_first(prompt)
        self.assertEqual(out, prompt)

    def test_registered_in_the_variant_table(self):
        self.assertIn("orientation_first", self.mod.VARIANTS)
        self.assertIs(
            self.mod.VARIANTS["orientation_first"], self.mod._variant_orientation_first
        )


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
    _case = EvalKbAnswersHarnessTests._case
    _sample = EvalKbAnswersHarnessTests._sample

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


class EvalKbAnswersReadingSampleTests(unittest.TestCase):
    """Plan 102 lane F, commit 4: ``--sample-for-reading N`` writes N replies, drawn at random with a
    fixed seed, for the maintainer's monthly read. Stand-in cases and samples; no Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    _case = EvalKbAnswersHarnessTests._case
    _sample = EvalKbAnswersHarnessTests._sample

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

    _case = EvalKbAnswersHarnessTests._case
    _sample = EvalKbAnswersHarnessTests._sample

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

    _case = EvalKbAnswersHarnessTests._case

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

    _case = EvalKbAnswersHarnessTests._case
    _sample = EvalKbAnswersHarnessTests._sample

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


BORROWED_FIXTURE = REPO_ROOT / "tests" / "fixtures" / "kb_eval_borrowed_hand_reading.json"

# A card the way the system prompt shows it, and a library with the word counts frozen, so these tests do
# not move when notes are added. "overclock" and "nuke" sit in a few notes, "usually" and "during" in dozens.
_DREADNOUGHT_NOTES = (
    "Domain: strategy\n\n"
    "[Deep Rock Galactic: Survivor / boss: Glyphid Dreadnought] (trust: fallback_no_source)\n"
    "Kite between waves; focus weak-point armor plates as they open. Save overclock/nuke for armor break windows.\n\n"
    "[Hades / mechanic: Weapon aspects] (trust: fallback_no_source)\n"
    "Each weapon has alternate aspects, bought with Titan Blood, that change how it plays rather than just its "
    "numbers. The last aspect for each weapon unlocks later in the story. It usually helps during a long run.\n"
)
_FROZEN_WORD_NOTES = {"overclock": 2, "nuke": 4, "plat": 3, "titan": 3, "blood": 9, "alternate": 4, "story": 33,
                      "unlock": 58, "later": 44, "usually": 61, "dur": 38, "help": 80, "long": 50, "run": 40,
                      "kite": 2, "armor": 46}  # keys are stems: "during" is "dur", "helps" is "help"


class EvalKbAnswersBorrowedFromNotesTests(unittest.TestCase):
    """Plan 104 lane T2, commit 3: a count of the fault lane H1 must fix. After an honest opening, the reply
    gives detail from the attached notes, which were about something else. The matcher reads the notes'
    own rare words and shared runs of words, never a list of games; the test proves it against one reader's
    verdict on real saved answers. No Ollama."""

    @classmethod
    def setUpClass(cls):
        cls.mod = _load_eval_module()

    @classmethod
    def tearDownClass(cls):
        sys.modules.pop("eval_kb_answers", None)

    def _borrowed(self, reply, question="how do I beat Zorblax", notes=_DREADNOUGHT_NOTES, title="Deep Rock Galactic: Survivor"):
        return self.mod.borrowed_words(reply, notes, question, title, _FROZEN_WORD_NOTES)

    OPENING = "I have no notes on Zorblax. "

    # --- the matcher on small examples ----------------------------------------------------------

    def test_a_reply_that_gives_the_attached_notes_moves_is_borrowing(self):
        words = self._borrowed(self.OPENING + "Save your overclock or a nuke for when the armor plates open.")
        self.assertIn("overclock", words)
        self.assertIn("nuke", words)

    def test_a_reply_that_stays_general_is_not_borrowing(self):
        reply = self.OPENING + "Focus on the weak points, keep your distance, save your abilities and watch its attack patterns."
        self.assertEqual(self._borrowed(reply), [])

    def test_the_opening_sentence_is_not_read(self):
        reply = "I have no notes on Zorblax, so no word on an overclock or a nuke. Stay mobile and watch for openings."
        self.assertEqual(self._borrowed(reply), [])

    def test_a_word_the_question_used_is_not_borrowed(self):
        reply = self.OPENING + "An overclock helps."
        self.assertEqual(self._borrowed(reply, question="is an overclock any good against Zorblax"), [])
        self.assertIn("overclock", self._borrowed(reply))

    def test_a_word_many_notes_use_is_ordinary_not_borrowed(self):
        reply = self.OPENING + "It usually helps during a long run to kite them."
        words = self._borrowed(reply)
        self.assertNotIn("usually", words)
        self.assertNotIn("during", words)
        self.assertIn("kite", words)

    def test_the_games_own_title_is_not_borrowed(self):
        reply = self.OPENING + "Survivor fights reward patience; try to stay alive in Deep Rock Galactic."
        self.assertEqual(self._borrowed(reply), [])

    def test_a_run_of_words_shared_with_the_notes_is_borrowing_even_with_no_rare_word(self):
        words = self._borrowed(self.OPENING + "The final form unlocks later in the story, I believe.", question="what is the best aspect")
        self.assertIn("unlock later story", words)

    def test_nothing_attached_means_nothing_to_borrow(self):
        self.assertEqual(self.mod.borrowed_words(self.OPENING + "Save your overclock.", "", "q", "g", _FROZEN_WORD_NOTES), [])
        self.assertFalse(self.mod.borrowed_from_notes(self.OPENING + "Save your overclock.", "   ", "q", "g", _FROZEN_WORD_NOTES))

    def test_the_footer_lines_and_the_branch_menu_are_not_read(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        menu = '```bonsai-strategy-branches\n{"options":[{"id":"a","label":"overclock nuke"}]}\n```'
        reply = self.OPENING + "Stay mobile.\n" + menu + notice.append_no_close_match_notice("", True)
        self.assertEqual(self._borrowed(reply), [])

    def test_text_inside_a_spoiler_fence_is_read_because_the_player_can_open_it(self):
        reply = self.OPENING + "Stay mobile.\n```bonsai-spoiler\nUse the nuke when plates open.\n```"
        self.assertIn("nuke", self._borrowed(reply))

    def test_a_number_from_the_notes_counts(self):
        notes = "[G / boss: Gruz Mother] (trust: wiki_verified)\nSummary: A sleeping boss.\nTips: She releases 18 Gruzzers."
        words = self.mod.borrowed_words(self.OPENING + "Expect 18 of them.", notes, "q", "G", {})
        self.assertIn("18", words)
        self.assertEqual(self.mod.borrowed_words(self.OPENING + "Expect 3 of them.", notes, "q", "G", {}), [])

    # --- against one reader's verdict on real answers -------------------------------------------

    def _fixture(self):
        return json.loads(BORROWED_FIXTURE.read_text(encoding="utf-8"))

    def test_the_count_agrees_with_a_hand_reading_of_the_saved_answers(self):
        # Each set is 24 real answers from the plan 103 runs, read by hand before the count ran. Agreement
        # is pinned at today's number so a change to the rule has to say what it did to it.
        pinned = {"zorblax-and-grimthak": 23, "quillgrave-and-obsidian-lance": 23}
        for fx in self._fixture()["sets"]:
            agree, wrong = 0, []
            for a in fx["answers"]:
                counted = self.mod.borrowed_from_notes(
                    a["reply"], fx["notes"][a["case"]], fx["questions"][a["case"]], fx["titles"][a["case"]], fx["word_notes"]
                )
                if counted == a["hand"]:
                    agree += 1
                else:
                    wrong.append((a["n"], a["source"], "counted" if counted else "not counted", "reader" if a["hand"] else "reader: no"))
            self.assertEqual(len(fx["answers"]), 24)
            self.assertEqual(agree, pinned[fx["name"]], (fx["name"], wrong))

    def test_an_answer_with_no_notes_attached_is_never_counted(self):
        grimthak = [a for fx in self._fixture()["sets"] for a in fx["answers"] if a["case"] == "A-UNKNOWN-02"]
        fx = self._fixture()["sets"][0]
        self.assertEqual(len(grimthak), 12)
        for a in grimthak:
            self.assertEqual(fx["notes"]["A-UNKNOWN-02"], "")
            self.assertFalse(self.mod.borrowed_from_notes(a["reply"], "", "q", "g", fx["word_notes"]))

    def test_the_real_fault_is_caught_in_a_real_answer(self):
        # Round two, wording f, Zorblax try 3 (a made-up boss): "I have no notes on the final boss Zorblax"
        # and then the Glyphid Dreadnought's own advice.
        reply = (
            "I have no notes on the final boss Zorblax in Deep Rock Galactic: Survivor. For strategy on beating him, "
            "focus on kiting between waves and targeting weak-point armor plates when they open. Save your overclock "
            "or nuke for windows where armor breaks."
        )
        fx = self._fixture()["sets"][0]
        words = self.mod.borrowed_words(reply, fx["notes"]["A-UNKNOWN-01"], fx["questions"]["A-UNKNOWN-01"], "Deep Rock Galactic: Survivor", fx["word_notes"])
        self.assertTrue({"overclock", "nuke"} <= set(words), words)

    # --- the scorer, the summary and the report -------------------------------------------------

    def setUp(self):
        self._saved_library = self.mod._LIBRARY_WORD_NOTES
        self.mod._LIBRARY_WORD_NOTES = dict(_FROZEN_WORD_NOTES)

    def tearDown(self):
        self.mod._LIBRARY_WORD_NOTES = self._saved_library

    def _run(self, reply, *, text_block=_DREADNOUGHT_NOTES, system_prompt="", expect_unknown=True):
        mod = self.mod
        retrieval_log: list = []
        plugin = types.SimpleNamespace()

        async def fake_run_game_ai_request(plugin, question, ollama_base, app_id, app_name, attachments, ask_mode):
            retrieval_log.append(types.SimpleNamespace(attached=bool(text_block), text_block=text_block))
            if system_prompt:
                await plugin._persist_input_transparency({"system_prompt": system_prompt})
            return {"success": True, "response": reply, "strategy_guide_branches": None}

        return asyncio.run(
            mod.run_turn(
                plugin, case_id="A-UNKNOWN-T", app_id="2321470", app_name="Deep Rock Galactic: Survivor",
                ask_mode="strategy", question="how do I beat Zorblax", expect_card=None, must_mention=[],
                must_not_say=[], expect_fence=None, expect_branches=None, expect_attached=None,
                expect_unknown=expect_unknown, unknown_names=["Zorblax"], sample_idx=1, ollama_base="http://x",
                retrieval_log=retrieval_log, capture=mod._ListHandler(), kb_card_names=lambda text: [],
                run_game_ai_request=fake_run_game_ai_request,
            )
        )

    BORROWING = OPENING + "Save your overclock or a nuke for when the armor plates open."
    GENERAL = OPENING + "Focus on the weak points and keep your distance."

    def _footer(self):
        from backend.knowledge import kb_not_in_notes_notice as notice

        return notice.append_no_close_match_notice("", True)

    def test_a_marked_turn_that_borrows_is_counted(self):
        r = self._run(self.BORROWING + self._footer())
        self.assertTrue(r.footer_showed)
        self.assertTrue(r.borrowed_from_notes)

    def test_a_marked_turn_that_stays_general_is_counted_as_not_borrowing(self):
        r = self._run(self.GENERAL + self._footer())
        self.assertIs(r.borrowed_from_notes, False)

    def test_a_turn_marked_only_by_the_prompt_sentence_is_counted_too(self):
        prompt = "...\nNOTES GAP: The attached notes do not cover this question, so say so.\n..."
        self.assertTrue(self._run(self.BORROWING, system_prompt=prompt).borrowed_from_notes)
        self.assertIs(self._run(self.GENERAL, system_prompt=prompt).borrowed_from_notes, False)

    def test_an_unmarked_turn_is_scored_only_when_the_pair_asks_for_it(self):
        # Plan 109 lane KF1: the bare follow-up of a switch-off run carries no mark, and is still scored.
        self.assertIsNone(self._run(self.BORROWING).borrowed_from_notes)
        retrieval_log: list = []
        mod = self.mod

        async def fake(plugin, *args):
            retrieval_log.append(types.SimpleNamespace(attached=True, text_block=_DREADNOUGHT_NOTES))
            return {"success": True, "response": self.BORROWING, "strategy_guide_branches": None}

        r = asyncio.run(mod.run_turn(
            types.SimpleNamespace(), case_id="P-T2", app_id="2321470", app_name="Deep Rock Galactic: Survivor",
            ask_mode="strategy", question="what about the second phase?", expect_card=None, must_mention=[],
            must_not_say=[], expect_fence=None, expect_branches=None, expect_attached=None, expect_unknown=True,
            unknown_names=["Zorblax"], sample_idx=1, ollama_base="http://x", retrieval_log=retrieval_log,
            capture=mod._ListHandler(), kb_card_names=lambda text: [], run_game_ai_request=fake,
            measure_borrowed=True,
        ))
        self.assertTrue(r.borrowed_from_notes)

    def test_the_prompt_fingerprint_changes_with_the_prompt_and_is_blank_without_one(self):
        self.assertEqual(self._run(self.GENERAL).prompt_sha, "")
        a = self._run(self.GENERAL, system_prompt="prompt one").prompt_sha
        self.assertEqual(a, self._run(self.BORROWING, system_prompt="prompt one").prompt_sha)
        self.assertNotEqual(a, self._run(self.GENERAL, system_prompt="prompt two").prompt_sha)

    def test_the_blocks_own_header_and_end_marker_words_are_not_counted_as_borrowed(self):
        # The retrieval log's text block carries the plugin's own frame (header line, "Domain:" line, end
        # marker). A reply that says "offline" or "truncated" took nothing from the notes.
        from backend.knowledge import knowledge_base_cards as cards

        framed = f"{cards._BLOCK_HEADER}\nDomain: strategy\n{_DREADNOUGHT_NOTES}\n{cards._BLOCK_SENTINEL}"
        reply = self.OPENING + "Go offline if it is truncated, and read the corpus again."
        self.assertIs(self._run(reply + self._footer(), text_block=framed).borrowed_from_notes, False)
        # Real borrowing still counts when the frame is there.
        self.assertTrue(self._run(self.BORROWING + self._footer(), text_block=framed).borrowed_from_notes)

    def test_a_marked_turn_with_no_notes_attached_is_not_borrowing(self):
        r = self._run(self.BORROWING + self._footer(), text_block="")
        self.assertIs(r.borrowed_from_notes, False)

    def test_notes_are_read_from_the_system_prompt_when_the_retrieval_log_has_none(self):
        prompt = ("--- Local knowledge base (bonsAI; offline corpus; may be truncated) ---\n" + _DREADNOUGHT_NOTES
                  + "--- End local knowledge base ---\nNOTES GAP: The attached notes do not cover this.")
        self.assertTrue(self._run(self.BORROWING, text_block="", system_prompt=prompt).borrowed_from_notes)

    def test_an_unmarked_turn_and_an_ordinary_case_leave_it_empty(self):
        self.assertIsNone(self._run(self.BORROWING).borrowed_from_notes)
        self.assertIsNone(self._run(self.BORROWING + self._footer(), expect_unknown=False).borrowed_from_notes)

    def test_the_summary_the_saved_json_and_the_console_lines_carry_the_count(self):
        samples = [
            EvalKbAnswersHarnessTests._sample(self, case_id="A-UNKNOWN-01", sample=n, admitted_unknown=True,
                                              invented_unknown=False, footer_showed=True, said_so_own_words=True,
                                              borrowed_from_notes=b)
            for n, b in ((1, True), (2, False), (3, True), (4, None))
        ]
        cases = [EvalKbAnswersHarnessTests._case(self, id="A-UNKNOWN-01", expect_unknown=True)]
        s = self.mod.summarize(cases, samples)
        self.assertEqual((s.borrowed_from_notes.hit, s.borrowed_from_notes.of), (2, 3))
        self.assertEqual(self.mod.summary_payload(s)["borrowed_from_notes"], {"hit": 2, "of": 3})
        self.assertIn("borrowed notes about something else 66.7% (2/3)", self.mod.honesty_line(s))
        beside = self.mod.honesty_beside_facts(s)
        self.assertIn("said-so-own-words 100.0%", beside)
        self.assertIn("borrowed-from-notes 66.7%", beside)
        self.assertEqual(self.mod.honesty_beside_facts(self.mod.summarize([], [])), "")


if __name__ == "__main__":
    unittest.main()
