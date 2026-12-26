"""The Quick answer (length ``glance``): what the AI is told.

What a person sees: a Quick answer is two or three short sentences with the one thing to do first, and
nothing else -- no list, no menu of choices, no steps, no title. A warning about losing files stays.
These tests pin the instructions that ask for that, in every Ask mode, and that the other lengths are
asked for as before.
"""

import sys
import types
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

if "decky" not in sys.modules:  # pragma: no cover - the stub installer above normally owns this
    sys.modules["decky"] = types.ModuleType("decky")

from backend.prompts.answer_depth_blocks import EXPERT_DEPTH_BLOCK, build_answer_depth_blocks  # noqa: E402
from backend.prompts.ollama_prompts import build_system_prompt  # noqa: E402
from backend.prompts.reply_style_blocks import HEADLINE_FIRST_LINE, glance_reply_applies  # noqa: E402

BRANCH_FENCE = "bonsai-strategy-branches"
CHECKLIST_FENCE = "```bonsai-strategy-checklist"
QUICK_HEADER = "QUICK ANSWER ("
SENTENCES = "two or three short sentences"
FOLLOWUP = "[Strategy follow-up] the second phase"


DRG = ("548430", "Deep Rock Galactic")


def _prompt(question="how do i beat the dreadnought", *, ask_mode="speed", length="glance", game=DRG, **more):
    """The system prompt for one turn, with no pictures and no files to read a game name from."""
    return build_system_prompt(
        question, *game, [], [], lambda _a: "", lambda _p: {},
        ask_mode=ask_mode, reply_verbosity=length, **more
    )


class WhenItApplies(unittest.TestCase):
    def test_only_the_glance_length_counts(self):
        self.assertTrue(glance_reply_applies("glance"))
        for value in ("balanced", "terse", "caveman", "detailed", "short", "", "Glance", None, True):
            self.assertFalse(glance_reply_applies(value), repr(value))


class QuickInEveryAskMode(unittest.TestCase):
    def test_every_mode_asks_for_two_or_three_sentences_and_no_menu_list_steps_or_title(self):
        for mode in ("speed", "expert", "strategy"):
            p = _prompt(ask_mode=mode)
            self.assertIn(QUICK_HEADER, p, mode)
            self.assertIn(SENTENCES, p, mode)
            self.assertIn("The first sentence is the one thing", p, mode)
            self.assertIn("no list", p, mode)
            self.assertIn("no menu of choices", p, mode)
            self.assertIn("no title or heading", p, mode)

    def test_no_mode_is_told_to_write_a_menu_or_a_checklist(self):
        for mode in ("speed", "expert", "strategy"):
            p = _prompt(ask_mode=mode)
            self.assertNotIn("```" + BRANCH_FENCE + "\n{", p, mode)
            self.assertNotIn("the branch picker is mandatory", p, mode)
            self.assertNotIn("you MUST end the reply", p, mode)
            self.assertNotIn(CHECKLIST_FENCE + "\n{", p, mode)

    def test_the_warning_about_losing_files_is_asked_for(self):
        for mode in ("speed", "expert", "strategy"):
            p = _prompt("the game keeps crashing, what do i do", ask_mode=mode)
            self.assertIn("delete, wipe, format", p, mode)
            self.assertIn("Never leave that warning out", p, mode)

    def test_the_answer_must_follow_the_hidden_status_line(self):
        p = _prompt()
        self.assertIn("After the status line, write two or three", p)
        self.assertIn("The status line is not one of them", p)

    def test_asking_for_detail_does_not_loosen_it(self):
        p = _prompt("walk me through it step by step")
        self.assertIn(SENTENCES, p)
        self.assertNotIn("loosened", p)

    def test_the_headline_first_line_goes(self):
        for mode in ("speed", "expert", "strategy"):
            self.assertNotIn(HEADLINE_FIRST_LINE, _prompt(ask_mode=mode), mode)
            self.assertIn(HEADLINE_FIRST_LINE, _prompt(ask_mode=mode, length="balanced"), mode)

    def test_expert_is_not_also_asked_for_the_fuller_answer(self):
        self.assertIn(EXPERT_DEPTH_BLOCK, _prompt(ask_mode="expert", length="balanced"))
        self.assertNotIn(EXPERT_DEPTH_BLOCK, _prompt(ask_mode="expert"))

    def test_the_depth_blocks_count_quick_as_a_short_length(self):
        out = build_answer_depth_blocks("the game crashes, why", ask_mode="expert", reply_verbosity="glance")
        self.assertNotIn(EXPERT_DEPTH_BLOCK, out)

    def test_the_other_lengths_are_not_given_the_quick_block(self):
        for length in ("balanced", "terse", "caveman", "detailed"):
            for mode in ("speed", "expert", "strategy"):
                self.assertNotIn(QUICK_HEADER, _prompt(ask_mode=mode, length=length), (length, mode))


class QuickStrategy(unittest.TestCase):
    def test_first_turn_has_no_menu_anywhere_but_keeps_coaching_and_the_spoiler_rules(self):
        p = _prompt(ask_mode="strategy")
        self.assertIn("STRATEGY GUIDE MODE (active", p)
        self.assertIn("STRATEGY SPOILER POLICY", p)
        self.assertNotIn(BRANCH_FENCE, p)
        self.assertNotIn("branch fence", p)

    def test_first_turn_about_power_keeps_the_tdp_block_and_still_has_no_menu(self):
        p = _prompt("how do i get better fps in the boss fight", ask_mode="strategy")
        self.assertIn('"tdp_watts"', p)
        self.assertNotIn(BRANCH_FENCE, p)

    def test_first_turn_about_the_screen_size_asks_for_no_four_button_menu(self):
        p = _prompt("what gpu clock should i use", ask_mode="strategy")
        self.assertNotIn(BRANCH_FENCE, p)
        self.assertNotIn("DISPLAY TARGETS", p)

    def test_a_question_about_the_deck_itself_with_no_game_has_no_menu_text(self):
        p = _prompt("how do i open the steam overlay", ask_mode="strategy", game=("", ""))
        self.assertNotIn(BRANCH_FENCE, p)

    def test_follow_up_has_no_checklist_and_no_cheat_section(self):
        p = _prompt(FOLLOWUP, ask_mode="strategy")
        self.assertIn("follow-up turn", p)
        self.assertIn(SENTENCES, p)
        self.assertNotIn(CHECKLIST_FENCE, p)
        self.assertNotIn("End your reply with a clearly marked section", p)


class QuickStrategyOrdersNoMenuAnywhere(unittest.TestCase):
    def test_no_turn_in_any_spoiler_setting_names_a_menu_or_checklist_panel(self):
        questions = ("how do i beat the dreadnought", "what gpu clock for the boss fight", FOLLOWUP,
                     FOLLOWUP + " and my fps")
        for question in questions:
            for profile in ("", "story", "strict_tier", "open_tier"):
                for consent in (False, True):
                    p = _prompt(question, ask_mode="strategy", strategy_title_profile=profile,
                                strategy_spoiler_consent=consent)
                    case = (question, profile, consent)
                    self.assertNotIn(BRANCH_FENCE, p, case)
                    self.assertNotIn("bonsai-strategy-checklist", p, case)


class QuickWithNotesAndACharacter(unittest.TestCase):
    def test_knowledge_base_coaching_in_speed_asks_for_no_menu(self):
        p = _prompt(strategy_domain_guidance=True)
        self.assertIn("STRATEGY SPOILER CONSTITUTION", p)
        self.assertNotIn("The branch menu the reply-length rules ask for", p)

    def test_a_character_picks_the_words_but_not_the_length(self):
        p = _prompt(character_roleplay_on=True)
        self.assertIn("A character voice is active", p)
        self.assertIn(SENTENCES, p)


class NoWordsAboutButtonsThatNeverCome(unittest.TestCase):
    """Plan 118: the spoiler rule said "until the player picks a branch", and Quick has no choice buttons."""

    HOLLOW_KNIGHT = ("367520", "Hollow Knight")

    def _rule(self, length, **more):
        return _prompt("where do i go in greenpath", length=length, game=self.HOLLOW_KNIGHT, strategy_domain_guidance=True, **more)

    def test_quick_makes_no_exception_for_a_menu_and_still_asks_to_hide(self):
        for mode in ("speed", "expert", "strategy"):
            for profile in ("protect_progression", "strict_tier", "low_narrative"):
                for named in ("", "Hornet"):
                    p = self._rule("glance", ask_mode=mode, strategy_title_profile=profile, strategy_spoiler_asked_entity=named)
                    where = (mode, profile, named)
                    self.assertNotIn("picks a branch", p, where)
                    self.assertNotIn("essential for branching", p, where)
                    self.assertRegex(p, r"Avoid story (endings|events), [^\n]* in plain text\.\n", where)

    def test_the_answers_with_buttons_keep_the_words(self):
        for length in ("balanced", "terse"):
            p = self._rule(length, ask_mode="strategy", strategy_title_profile="protect_progression")
            self.assertIn("prefer vague labels until the player picks a branch.", p, length)


if __name__ == "__main__":
    unittest.main()
