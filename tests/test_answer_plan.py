"""Every cell of the table that turns Auto and Quick into one decision about an answer."""

from __future__ import annotations

import unittest
from pathlib import Path
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask import answer_plan as ap  # noqa: E402
from backend.ask import auto_mode_join as join  # noqa: E402
from backend.ask.answer_plan import AnswerPlan, decide_answer_plan  # noqa: E402
from backend.ask.ask_payload import AnswerOptions, VALID_ASK_MODES, parse_answer_options  # noqa: E402
from backend.ask.auto_mode_rules import AUTO_REASONS  # noqa: E402
from backend.ask.ollama_ask_budgets import (  # noqa: E402
    ASK_THINKING_BUDGET,
    ASK_VISIBLE_NUM_PREDICT,
    resolve_ask_token_budgets,
)

# control, kind -> mode, length, thinking with a yes, steps, short_first
TABLE = {
    ("auto", "plain"): ("speed", "balanced", "off", False, False),
    ("auto", "steps"): ("strategy", "balanced", "off", True, False),
    ("auto", "trouble"): ("expert", "balanced", "off", False, False),
    ("quick", "plain"): ("speed", "glance", "off", False, False),
    ("quick", "steps"): ("strategy", "glance", "off", False, False),
    ("quick", "trouble"): ("expert", "glance", "off", False, False),
}
QUESTIONS = {
    "plain": "Does this game have cloud saves?",
    "steps": "How do I beat the Dreadnought?",
    "trouble": "The game crashes on launch since the last update.",
}


class TheTableTests(unittest.TestCase):
    def test_every_cell_with_a_yes_to_thinking(self) -> None:
        for (control, kind), (mode, length, thinking, steps, short_first) in TABLE.items():
            with self.subTest(control=control, kind=kind):
                self.assertEqual(
                    decide_answer_plan(control, kind, thinking_ok=True, settings={}),
                    AnswerPlan(control, mode, length, thinking, steps, short_first, kind),
                )

    def test_without_a_yes_the_same_cells_never_think(self) -> None:
        for (control, kind), (mode, length, _thinking, steps, short_first) in TABLE.items():
            with self.subTest(control=control, kind=kind):
                self.assertEqual(
                    decide_answer_plan(control, kind, thinking_ok=False, settings={}),
                    AnswerPlan(control, mode, length, "off", steps, short_first, kind),
                )

    def test_every_mode_and_thinking_level_has_its_own_room(self) -> None:
        # A mode missing from the cap table runs as Speed without a word.
        for (control, kind), (mode, *_rest) in TABLE.items():
            plan = decide_answer_plan(control, kind, thinking_ok=True, settings={})
            self.assertIn(plan.mode, VALID_ASK_MODES)
            budgets = resolve_ask_token_budgets(plan.mode, think_effort=plan.thinking)
            self.assertEqual((budgets["ask_mode"], budgets["think_effort"]), (mode, plan.thinking))
        self.assertEqual(set(ap.TUNE_MODES), {"auto", *ASK_VISIBLE_NUM_PREDICT})
        self.assertEqual(set(ap.TUNE_THINKING), {"auto", *ASK_THINKING_BUDGET})


class TheTuneValuesTests(unittest.TestCase):
    def plan(self, control: str, kind: str, *, thinking_ok: bool = True, **settings: object) -> AnswerPlan:
        return decide_answer_plan(control, kind, thinking_ok=thinking_ok, settings=settings)

    def test_a_tuned_mode_wins_in_every_cell(self) -> None:
        for control, kind in TABLE:
            for mode in ("speed", "strategy", "expert"):
                plan = self.plan(control, kind, tune_mode=mode)
                self.assertEqual((plan.mode, plan.kind), (mode, kind))
                self.assertTrue(plan.mode == "strategy" or not plan.steps, plan)

    def test_a_tuned_length_wins_and_a_full_answer_is_not_a_short_first_part(self) -> None:
        for control, kind in TABLE:
            for length in ("terse", "balanced", "detailed"):
                plan = self.plan(control, kind, tune_length=length)
                self.assertEqual((plan.length, plan.short_first), (length, False))

    def test_a_tuned_thinking_wins_but_never_without_a_yes(self) -> None:
        for control, kind in TABLE:
            for level in ("off", "low", "medium", "high"):
                self.assertEqual(self.plan(control, kind, tune_thinking=level).thinking, level)
                self.assertEqual(self.plan(control, kind, thinking_ok=False, tune_thinking=level).thinking, "off")

    def test_auto_and_anything_damaged_leave_the_table_alone(self) -> None:
        for control, kind in TABLE:
            untouched = self.plan(control, kind)
            for odd in ("auto", "", None, 7, ["expert"], "glance", "caveman", "deepest"):
                self.assertEqual(self.plan(control, kind, tune_mode=odd, tune_length=odd, tune_thinking=odd), untouched)

    def test_the_old_settings_are_not_read_once_there_is_a_plan(self) -> None:
        old = {"ask_mode": "expert", "reply_verbosity": "terse", "ask_think_effort": "high"}
        plan = self.plan("auto", "plain", **old)
        self.assertEqual(plan, self.plan("auto", "plain"))
        self.assertEqual(ap.length_and_thinking(plan, old), ("balanced", "off"))

    def test_without_a_plan_the_old_settings_are_read_as_today(self) -> None:
        read = ap.length_and_thinking
        self.assertEqual(read(None, {}), ("balanced", "off"))
        self.assertEqual(read(None, {"reply_verbosity": "terse", "ask_think_effort": "high"}), ("terse", "high"))
        self.assertEqual(read(None, {"reply_verbosity": "short", "ask_think_effort": ""}), ("caveman", "off"))
        self.assertEqual(read(None, {"reply_verbosity": "glance"}), ("balanced", "off"))


class TheThreePayloadFieldsTests(unittest.TestCase):
    def test_nothing_sent_means_nothing_chosen(self) -> None:
        for payload in ({}, {"question": "hi", "ask_mode": "auto"}, "hi", None):
            self.assertEqual(parse_answer_options(payload), AnswerOptions(None, False, None))

    def test_only_the_two_words_are_a_control(self) -> None:
        for word in ("auto", "quick", " Quick "):
            self.assertEqual(parse_answer_options({"answer_control": word}).control, word.strip().lower())
        for odd in ("", "expert", "deepest", None, True, 3, ["deep"]):
            self.assertIsNone(parse_answer_options({"answer_control": odd}).control)

    def test_an_older_screens_deep_is_answered_as_auto(self) -> None:
        for word in ("deep", " Deep "):
            self.assertEqual(parse_answer_options({"answer_control": word}).control, "auto")

    def test_thinking_needs_a_real_yes(self) -> None:
        for yes in (True, "true"):
            self.assertTrue(parse_answer_options({"thinking_ok": yes}).thinking_ok)
        for no in (False, None, "", "no", "false", 0, 1, {}, []):
            self.assertFalse(parse_answer_options({"thinking_ok": no}).thinking_ok)

    def test_an_achievement_is_one_plain_line_each_and_never_long(self) -> None:
        got = parse_answer_options({"achievement": {"name": " True\nHunter ", "description": "Fill\tthe\r\njournal", "x": 1}})
        self.assertEqual(got.achievement, {"name": "True Hunter", "description": "Fill the journal"})
        long = parse_answer_options({"achievement": {"name": "n" * 999, "description": "d" * 9999}}).achievement
        assert long is not None
        self.assertEqual((len(long["name"]), len(long["description"])), (120, 400))
        self.assertEqual(parse_answer_options({"achievement": {"name": "Hidden"}}).achievement,
                         {"name": "Hidden", "description": ""})
        for odd in (None, "True Hunter", [], {}, {"name": " "}, {"name": 5}, {"description": "no name"}):
            self.assertIsNone(parse_answer_options({"achievement": odd}).achievement)


class TheKindTests(unittest.TestCase):
    def setUp(self) -> None:
        join.reset_for_tests()
        self.addCleanup(join.reset_for_tests)

    def resolve(self, question: str, payload: dict, settings: dict | None = None):
        body = {"question": question, "ask_mode": "speed", "chat_slot_id": "c1", **payload}
        parsed = "speed" if body["ask_mode"] == "auto" else body["ask_mode"]  # as parse_ask_payload gives it
        return join.resolve_answer_plan(body, question, parsed, settings or {})

    def test_the_kind_comes_from_autos_own_pick_whatever_mode_was_sent(self) -> None:
        for (control, kind), (mode, length, thinking, steps, short_first) in TABLE.items():
            for sent in ("auto", "speed", "expert"):
                got_mode, pick, plan = self.resolve(
                    QUESTIONS[kind], {"answer_control": control, "thinking_ok": True, "ask_mode": sent})
                self.assertEqual(plan, AnswerPlan(control, mode, length, thinking, steps, short_first, kind))
                self.assertEqual(got_mode, mode)
                # "Auto picked ..." is only said when Auto picked the mode the answer runs in.
                self.assertEqual(pick["mode"] if pick else None, mode if control == "auto" else None)

    def test_every_reason_auto_can_give_has_a_kind(self) -> None:
        self.assertEqual(set(ap.KIND_OF_REASON) | {"carry"}, set(AUTO_REASONS))
        self.assertEqual({r for r, k in ap.KIND_OF_REASON.items() if k == "trouble"}, {"trouble", "detail"})
        self.assertEqual({r for r, k in ap.KIND_OF_REASON.items() if k == "plain"}, {"quick"})

    def test_a_question_for_every_detail_gets_the_full_answer(self) -> None:
        # Expert today; as an ordinary question it would shrink to three sentences.
        got = {c: self.resolve("Explain in full detail how damage works.", {"answer_control": c})[2]
               for c in ("auto", "quick")}
        self.assertEqual({c: (p.mode, p.length, p.short_first) for c, p in got.items()}, {
            "auto": ("expert", "balanced", False),
            "quick": ("expert", "glance", False),
        })

    def test_the_suggestion_about_quick_is_an_ordinary_question(self) -> None:
        # "When should I pick A instead of B?" reads as a choice between upgrades and gets a list of steps.
        shown = (Path(__file__).parents[1] / "src/features/preset-carousel/presets.ts").read_text(encoding="utf-8")
        question = "When is Quick better than Auto?"
        self.assertIn(question, shown)
        self.assertEqual(self.resolve(question, {"answer_control": "auto"})[2].kind, "plain")

    def test_a_tuned_mode_is_not_called_autos_pick(self) -> None:
        mode, pick, _plan = self.resolve(QUESTIONS["steps"], {"answer_control": "auto"}, {"tune_mode": "expert"})
        self.assertEqual((mode, pick), ("expert", None))

    def test_a_followup_keeps_the_kind_of_the_last_question_not_the_mode_it_ran_in(self) -> None:
        for kind, question in QUESTIONS.items():
            join.reset_for_tests()
            mode, _pick, plan = self.resolve(question, {"answer_control": "auto"}, {"tune_mode": "expert"})
            join.remember_answered({"chat_slot_id": "c1", "ask_mode": mode, "question": question,
                                    "answer_plan": plan.as_dict()}, True)
            after = self.resolve("And its second phase?", {"answer_control": "auto"})[2]
            self.assertEqual((after.kind, after.mode), (kind, TABLE["auto", kind][0]))

    def test_a_followup_after_an_old_answer_goes_by_its_mode(self) -> None:
        for mode, kind in (("speed", "plain"), ("strategy", "steps"), ("expert", "trouble")):
            join.reset_for_tests()
            join.remember_mode("c1", mode)
            self.assertEqual(self.resolve("And its second phase?", {"answer_control": "auto"})[2].kind, kind)

    def test_the_marks_say_what_was_for_this_question_only_and_what_was_small_talk(self) -> None:
        for sent, marked in ((True, True), (None, False), ("no", False)):
            plan = self.resolve(QUESTIONS["plain"], {"answer_control": "auto", "answer_control_once": sent})[2]
            self.assertEqual((plan.this_once, plan.small_talk), (marked, False))
        for said in ("thanks!", "hello", "what time is it", "got him"):
            self.assertTrue(self.resolve(said, {"answer_control": "quick"})[2].small_talk, said)

    def test_a_refine_chip_stays_with_the_answer_it_refines(self) -> None:
        chip = {"answer_control": "auto", "ask_mode": "strategy",
                "reply_followup": {"chip_id": "too_long", "parent_question": "q", "parent_answer": "a"}}
        mode, pick, plan = self.resolve("That was too long", chip)
        self.assertEqual((mode, pick, plan.kind), ("strategy", None, "steps"))

    def test_without_a_control_it_is_todays_choice_and_no_plan(self) -> None:
        for sent in ("auto", "speed", "strategy", "expert"):
            for question in QUESTIONS.values():
                body = {"question": question, "ask_mode": sent, "thinking_ok": True}
                parsed = "speed" if sent == "auto" else sent
                today = join.resolve_auto_choice(body, question, parsed)
                self.assertEqual(join.resolve_answer_plan(body, question, parsed, {"tune_mode": "expert"}), (*today, None))

    def test_an_error_inside_falls_back_to_todays_choice(self) -> None:
        with patch.object(join, "decide_answer_plan", side_effect=RuntimeError("boom")):
            mode, pick, plan = self.resolve(QUESTIONS["steps"], {"answer_control": "auto", "ask_mode": "auto"})
        self.assertEqual((mode, pick["reason_key"], plan), ("strategy", "boss", None))


class TheSavedPlanTests(unittest.TestCase):
    def test_a_saved_plan_comes_back_the_same(self) -> None:
        for control, kind in TABLE:
            plan = decide_answer_plan(control, kind, thinking_ok=True, settings={})
            self.assertEqual(ap.saved_answer_plan(plan.as_dict()), plan.as_dict())

    def test_the_two_marks_are_kept_and_an_older_plan_has_neither(self) -> None:
        plan = decide_answer_plan("quick", "plain", thinking_ok=False, settings={}).as_dict()
        self.assertEqual((plan.pop("this_once"), plan.pop("small_talk")), (False, False))
        self.assertEqual(ap.saved_answer_plan(plan), {**plan, "this_once": False, "small_talk": False})
        kept = ap.saved_answer_plan({**plan, "this_once": True, "small_talk": True}) or {}
        self.assertEqual((kept["this_once"], kept["small_talk"]), (True, True))
        odd = ap.saved_answer_plan({**plan, "this_once": "yes", "small_talk": 1}) or {}
        self.assertEqual((odd["this_once"], odd["small_talk"]), (False, False))

    def test_a_damaged_one_does_not(self) -> None:
        good = decide_answer_plan("auto", "steps", thinking_ok=True, settings={}).as_dict()
        for name in ("control", "mode", "length", "thinking", "kind"):
            for odd in ("<b>x</b>", "", None, 5, ["speed"]):
                self.assertIsNone(ap.saved_answer_plan({**good, name: odd}))
        for name in ("steps", "short_first"):
            self.assertIsNone(ap.saved_answer_plan({**good, name: "yes"}))
        self.assertIsNone(ap.saved_answer_plan("auto"))
        self.assertEqual(ap.saved_answer_plan({**good, "extra": "words"}), good)


if __name__ == "__main__":
    unittest.main()
