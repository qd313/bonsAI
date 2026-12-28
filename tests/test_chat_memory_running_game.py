"""A bare question asked while another game runs is not handed the last game's answers (plan 78, round 3).

Seen on the Deck: with Deep Rock Galactic: Survivor running, three questions that named Hollow
Knight were asked, then "how do I dodge enemy projectiles in this game". The answer got Deep Rock's
notes (right) but carried Hollow Knight wording ("soul orbs") from the earlier answers, because the
new question names no game and only a NAMED game counted as the new turn's game. The new turn's
game is now the game its question names, else the game running for it, read from its own saved
app name, and a previous turn is read the same way. A saved turn keeps the running game's name even
when the spoiler exception set that game aside inside the ask, so a turn that named Hollow Knight
with Deep Rock running is about Hollow Knight.
"""

import unittest

from test_chat_memory_borrowed_wording import _Log, _library_title as _base_title

from backend.chats.chat_memory_service import (
    MEMORY_HEADER,
    MEMORY_QUESTIONS_ONLY_HEADER,
    apply_chat_memory_to_prompt,
    plan_and_build_chat_memory,
)
from backend.chats.chat_summary_plan import plan_summary

DRG = "Deep Rock Galactic: Survivor"
HK_QUESTIONS = (
    "In Hollow Knight how do I beat the Soul Master",
    "In Hollow Knight where do I find more soul",
    "In Hollow Knight what do the soul orbs do",
)
HK_ANSWERS = (
    "Dodge the first dive, then strike twice. The Soul Master teleports after each volley.",
    "Soul comes from striking enemies, and the shaman upgrades make each pickup larger.",
    "Soul orbs drift towards you and refill your focus when you pick them up.",
)
DRG_QUESTIONS = (
    "How do I beat the Glyphid Dreadnought",
    "Where do I find more nitra",
    "What do the upgrade cards do",
)
DRG_ANSWERS = (
    "Circle the Dreadnought and shoot the weak spot on its back.",
    "Nitra drops from the grey rocks, so mine those between waves.",
    "Upgrade cards add a permanent boost for the rest of the run.",
)
BARE = "how do I dodge enemy projectiles in this game"


def _library_title(text: str) -> str:
    if "deep rock" in text.lower():
        return DRG
    return _base_title(text)


def _chat(questions, answers, app_name, live_question, live_app_name):
    turns = []
    for i, (q, a) in enumerate(zip(questions, answers)):
        turns.append({"id": f"u{i}", "role": "user", "text": q, "app_name": app_name})
        turns.append({"id": f"a{i}", "role": "assistant", "text": a, "app_name": app_name})
    turns.append({"id": "live", "role": "user", "text": live_question, "app_name": live_app_name})
    return turns


def _prompt(turns, question):
    return apply_chat_memory_to_prompt(
        system_content="THE RULES",
        question=question,
        chat_turns=turns,
        ask_mode="speed",
        think_effort="off",
        room_tokens=16384,
        attached_chars=0,
        logger=_Log(),
        library_title=_library_title,
    )


class SummedUpThenAnotherGameThenBackTests(unittest.TestCase):
    """A chat summed up while about one game, asked about another, then back (found 2026-12-27, plan 118): the
    summary must not stand under the heading that says the new question is about something else."""

    SUMMARY = "You asked how to beat the Soul Master and were told to dodge the first dive."

    def _prompt_with_summary(self, question, running):
        turns = _chat(HK_QUESTIONS[:1], HK_ANSWERS[:1], "", DRG_QUESTIONS[0], DRG)
        turns[-1]["id"] = "u-drg"
        turns.append({"id": "a-drg", "role": "assistant", "text": DRG_ANSWERS[0], "app_name": DRG})
        turns.append({"id": "live", "role": "user", "text": question, "app_name": running})
        summary = {"text": self.SUMMARY, "covers_through_turn_id": "a0", "turns_covered": 2, "games": ["Hollow Knight"]}
        return apply_chat_memory_to_prompt(
            system_content="THE RULES", question=question, chat_turns=turns, ask_mode="speed", think_effort="off",
            room_tokens=16384, attached_chars=0, logger=_Log(), summary=summary, library_title=_library_title,
        )

    def test_the_summary_is_told_ahead_of_the_something_else_heading(self):
        prompt = self._prompt_with_summary("In Hollow Knight where is the Mantis Claw", "")
        self.assertIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)
        self.assertIn(self.SUMMARY, prompt)
        self.assertLess(prompt.index(self.SUMMARY), prompt.index(MEMORY_QUESTIONS_ONLY_HEADER))
        self.assertIn(DRG_QUESTIONS[0], prompt[prompt.index(MEMORY_QUESTIONS_ONLY_HEADER):])

    def test_a_follow_up_of_the_same_game_keeps_the_usual_order(self):
        prompt = self._prompt_with_summary("How do I beat the Glyphid Dreadnought faster", DRG)
        self.assertNotIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)
        self.assertNotIn(self.SUMMARY, prompt)  # a summary of another game stays out, as before


class TheDeckCaseTests(unittest.TestCase):
    def test_bare_question_with_another_game_running_drops_the_answers_and_keeps_the_questions(self):
        prompt = _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, DRG, BARE, DRG), BARE)
        self.assertNotIn("soul orbs drift", prompt.lower())
        self.assertNotIn("Soul Master teleports", prompt)
        for q in HK_QUESTIONS:
            self.assertIn(q, prompt)
        self.assertIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)
        self.assertNotIn(MEMORY_HEADER, prompt)

    def test_a_turn_saved_with_no_app_name_that_named_the_game_is_read_the_same_way(self):
        prompt = _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, "", BARE, DRG), BARE)
        self.assertNotIn("Soul orbs drift", prompt)
        self.assertIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)


class WhatMustStillBeKeptTests(unittest.TestCase):
    def test_the_same_bare_question_after_turns_about_the_running_game_keeps_the_answers(self):
        prompt = _prompt(_chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, BARE, DRG), BARE)
        self.assertIn("Upgrade cards add a permanent boost", prompt)
        self.assertIn(MEMORY_HEADER, prompt)
        self.assertNotIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)

    def test_what_else_can_i_try_with_the_same_game_running_keeps_the_answers(self):
        q = "what else can I try"
        prompt = _prompt(_chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, q, DRG), q)
        self.assertIn("Circle the Dreadnought", prompt)
        self.assertIn(MEMORY_HEADER, prompt)

    def test_what_else_can_i_try_with_nothing_running_after_a_named_game_keeps_the_answers(self):
        q = "what else can I try"
        prompt = _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, "", q, ""), q)
        self.assertIn("Soul orbs drift towards you", prompt)
        self.assertIn(MEMORY_HEADER, prompt)

    def test_a_bare_question_when_the_previous_turn_ran_no_game_keeps_the_answers(self):
        turns = _chat(("any tips for the second boss",), ("Watch the pattern.",), "", BARE, DRG)
        self.assertIn("Watch the pattern.", _prompt(turns, BARE))

    def test_a_bare_question_that_names_the_running_game_after_a_turn_naming_it_keeps_them(self):
        turns = _chat(HK_QUESTIONS, HK_ANSWERS, "Hollow Knight", BARE, "Hollow Knight")
        self.assertIn("Soul orbs drift towards you", _prompt(turns, BARE))


TROLL = "How do I beat the first troll?"
TROLL_ANSWER = "Focus on the enemy attack patterns and use the Leviathan Axe well. Dodge, parry, then attack."
GOW_QUESTIONS = (TROLL, "What about his second phase")
GOW_ANSWERS = (TROLL_ANSWER, "He stomps twice, then swings the pillar.")
HADES_QUESTIONS = (
    "does the main character get what he wants when the story is over",
    "who is the last one I meet before the credits",
    "how do I survive the first room",
    "what is the best weapon for the first area",
)
HADES_ANSWERS = ("He does, in a way.", "You meet Nyx.", "Keep moving and dash through the wretches.", "The bow is easiest.")


class AnOlderAnswerOfAnotherGameTests(unittest.TestCase):
    """Seen on the Deck: the third question in a row about Hades got the God of War troll answer back."""

    def _before(self, asked: int, gow_name: str = "God of War", hades_name: str = "Hades") -> tuple[list, str]:
        """The chat as it is when Hades question number ``asked`` goes out: its turns and that question."""
        question = HADES_QUESTIONS[asked]
        turns = _chat(GOW_QUESTIONS, GOW_ANSWERS, gow_name, "", "")[:-1]
        turns += _chat(HADES_QUESTIONS[:asked], HADES_ANSWERS[:asked], hades_name, question, hades_name)
        return turns, question

    def test_no_god_of_war_answer_goes_along_in_any_of_four_hades_questions(self):
        for asked in range(4):
            with self.subTest(asked + 1):
                prompt = _prompt(*self._before(asked))
                for answer in GOW_ANSWERS:
                    self.assertNotIn(answer, prompt)
                for answer in HADES_ANSWERS[:asked]:
                    self.assertIn(answer, prompt)
                # With no Hades answer yet, what was asked before goes alone; later it would only confuse.
                self.assertEqual(MEMORY_QUESTIONS_ONLY_HEADER in prompt, asked == 0)
                self.assertEqual(TROLL in prompt, asked == 0)

    def test_a_follow_up_that_names_no_game_belongs_to_the_question_before_it(self):
        turns, question = self._before(2, gow_name="")
        turns[0]["text"] = "In Hollow Knight how do I beat the Soul Master?"
        prompt = _prompt(turns, question)
        self.assertNotIn(GOW_ANSWERS[1], prompt)
        self.assertIn(HADES_ANSWERS[1], prompt)

    def test_back_in_the_first_game_its_answers_are_there_again(self):
        turns, _question = self._before(3)
        turns[-1].update(text="and the second troll?", app_name="God of War")
        prompt = _prompt(turns, "and the second troll?")
        self.assertIn(TROLL_ANSWER, prompt)
        self.assertNotIn(HADES_ANSWERS[0], prompt)

    def test_a_question_with_no_game_known_keeps_every_answer_as_before(self):
        turns, question = self._before(3)
        turns[-1]["app_name"] = ""
        prompt = _prompt(turns, question)
        for answer in (*GOW_ANSWERS, *HADES_ANSWERS[:3]):
            self.assertIn(answer, prompt)

    def test_only_the_turns_after_a_sum_up_are_judged_and_told(self):
        turns, question = self._before(3)
        asked: list = []

        def lookup(text: str) -> str:
            asked.append(text)
            return ""

        summary = {"text": "They asked about a troll.", "covers_through_turn_id": turns[1]["id"]}
        turns[2]["id"], turns[3]["id"] = "later-q", "later-a"
        for i, turn in enumerate(turns[4:]):
            turn["id"] = f"h{i}"
        memory = plan_and_build_chat_memory(
            system_content="THE RULES", question=question, chat_turns=turns, ask_mode="speed", think_effort="off",
            room_tokens=16384, summary=summary, library_title=lookup,
        )[1]
        self.assertNotIn(TROLL, asked)
        self.assertNotIn(GOW_ANSWERS[1], memory.text)
        self.assertEqual((memory.turns_carried, memory.turns_left_out, memory.answers_left_out), (6, 0, True))


class TheSameQuestionAgainTests(unittest.TestCase):
    def test_it_does_not_get_its_own_old_answer(self):
        for again in (DRG_QUESTIONS[0], "how do i beat the glyphid DREADNOUGHT?!", "How do I beat the  Glyphid Dreadnought..."):
            with self.subTest(again):
                prompt = _prompt(_chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, again, DRG), again)
                self.assertNotIn(DRG_ANSWERS[0], prompt)
                self.assertNotIn(DRG_QUESTIONS[0], prompt)
                self.assertIn(DRG_QUESTIONS[1], prompt)  # what else was asked is still known

    def test_nor_when_no_game_is_known_or_nothing_else_was_asked(self):
        question = DRG_QUESTIONS[0]
        prompt = _prompt(_chat((question,), (DRG_ANSWERS[0],), "", question, ""), question)
        self.assertEqual(prompt, "THE RULES")

    def test_asking_for_more_twice_keeps_the_first_reply_so_the_next_one_is_new(self):
        for more in ("What else can I try?", "Any more tips for this?", "What do I do next?", "And what now?",
                     "What do I do then?", "Go on", "Why?"):
            with self.subTest(more):
                questions, answers = (DRG_QUESTIONS[0], more), (DRG_ANSWERS[0], "Bring the flamethrower.")
                self.assertIn("Bring the flamethrower.", _prompt(_chat(questions, answers, DRG, more, DRG), more))

    def test_the_caption_the_question_was_shown_under_counts_too(self):
        turns = _chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, DRG_QUESTIONS[0], DRG)
        turns[0].update(text="[Strategy follow-up] " + DRG_QUESTIONS[0], display_text=DRG_QUESTIONS[0])
        self.assertNotIn(DRG_ANSWERS[0], _prompt(turns, DRG_QUESTIONS[0]))

    def test_the_same_words_in_another_order_are_another_question(self):
        turns = _chat(("Does the Dreadnought beat the Praetorian?",), ("It does.",), DRG, "", DRG)
        turns[-1]["text"] = question = "Does the Praetorian beat the Dreadnought?"
        self.assertIn("It does.", _prompt(turns, question))

    def test_one_more_word_is_another_question(self):
        question = "How do I beat the second Glyphid Dreadnought"
        self.assertIn(DRG_ANSWERS[0], _prompt(_chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, question, DRG), question))


class AQuestionThatOnlyPointsBackTests(unittest.TestCase):
    """"What else can I try?" is about the game of the question before it, whatever is running."""

    POINTS_BACK = ("What else can I try?", "Why?", "go on", "Any more tips for this?", "that didn't work", "And then?",
                   "I'm still stuck", "What about his second phase?", "how do I beat him", "Tell me more about that")

    def test_the_answers_before_it_go_along_while_another_game_runs(self):
        for question in self.POINTS_BACK:
            with self.subTest(question):
                prompt = _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, DRG, question, DRG), question)
                for answer in HK_ANSWERS:
                    self.assertIn(answer, prompt)
                self.assertIn(MEMORY_HEADER, prompt)

    def test_two_in_a_row_stay_with_the_same_game(self):
        questions = (HK_QUESTIONS[0], "What else can I try?")
        prompt = _prompt(_chat(questions, HK_ANSWERS[:2], DRG, "Why?", DRG), "Why?")
        self.assertIn(HK_ANSWERS[0], prompt)
        self.assertIn(HK_ANSWERS[1], prompt)

    def test_the_answers_of_the_running_game_stay_out_when_the_last_question_was_about_another(self):
        turns = _chat(DRG_QUESTIONS, DRG_ANSWERS, DRG, "", "")[:-1]
        turns += _chat(HK_QUESTIONS[:1], HK_ANSWERS[:1], DRG, "what else can I try", DRG)
        prompt = _prompt(turns, "what else can I try")
        self.assertIn(HK_ANSWERS[0], prompt)
        for answer in DRG_ANSWERS:
            self.assertNotIn(answer, prompt)

    def test_a_question_with_something_of_its_own_is_still_about_the_running_game(self):
        for question in (BARE, "how do I dodge this", "how do I survive the first room", "what do I do next",
                         "what is the best weapon", "any tips", "why does this game stutter", "how do I beat this boss",
                         "what else can I craft in this game"):
            with self.subTest(question):
                prompt = _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, DRG, question, DRG), question)
                for answer in HK_ANSWERS:
                    self.assertNotIn(answer, prompt)

    def test_one_that_names_the_running_game_is_about_it(self):
        question = "what else can I try in Deep Rock Galactic"
        self.assertNotIn(HK_ANSWERS[0], _prompt(_chat(HK_QUESTIONS, HK_ANSWERS, DRG, question, DRG), question))


class ASummaryOfAnotherGameTests(unittest.TestCase):
    """The chat's own summary goes along only when it speaks of the new question's game."""

    TEXT = "The player learned to dodge the Soul Master's dive."

    def _summed_up(self, question: str, running: str, games: object = ("Hollow Knight",), later=(), cover="a2") -> str:
        turns = _chat(HK_QUESTIONS, HK_ANSWERS, "Hollow Knight", "", "")[:-1]
        for q, a, app in later:
            turns += [{"id": q, "role": "user", "text": q, "app_name": app}, {"id": a, "role": "assistant", "text": a}]
        turns.append({"id": "live", "role": "user", "text": question, "app_name": running})
        summary = {"text": self.TEXT, "covers_through_turn_id": cover, "turns_covered": 6}
        if games is not None:
            summary["games"] = list(games)
        return apply_chat_memory_to_prompt(
            system_content="THE RULES", question=question, chat_turns=turns, ask_mode="speed", think_effort="off",
            room_tokens=16384, attached_chars=0, logger=_Log(), library_title=_library_title, summary=summary,
        )

    def test_it_stays_out_after_a_change_of_game_and_so_do_the_turns_it_covers(self):
        prompt = self._summed_up(DRG_QUESTIONS[0], DRG)
        self.assertEqual(prompt, "THE RULES")

    def test_the_new_games_own_turns_after_it_still_go_along(self):
        prompt = self._summed_up(DRG_QUESTIONS[1], DRG, later=[(DRG_QUESTIONS[0], DRG_ANSWERS[0], DRG)])
        self.assertNotIn(self.TEXT, prompt)
        self.assertNotIn(HK_ANSWERS[0], prompt)
        self.assertIn(DRG_ANSWERS[0], prompt)
        self.assertIn(MEMORY_HEADER, prompt)

    def test_it_stays_out_too_when_the_turns_it_covers_are_no_longer_in_the_chat(self):
        prompt = self._summed_up(DRG_QUESTIONS[1], DRG, cover="long gone", later=[(DRG_QUESTIONS[0], DRG_ANSWERS[0], DRG)])
        self.assertNotIn(self.TEXT, prompt)
        self.assertIn(DRG_ANSWERS[0], prompt)

    def test_it_goes_along_for_a_game_it_covers(self):
        self.assertIn(self.TEXT, self._summed_up("how do I get more soul", "Hollow Knight"))
        self.assertIn(self.TEXT, self._summed_up(DRG_QUESTIONS[0], DRG, games=(DRG, "Hollow Knight")))
        self.assertIn(self.TEXT, self._summed_up("in Hollow Knight how do I get more soul", DRG))

    def test_it_goes_along_when_no_game_can_be_told(self):
        self.assertIn(self.TEXT, self._summed_up("how do I get more soul", ""))
        self.assertIn(self.TEXT, self._summed_up(DRG_QUESTIONS[0], DRG, games=()))

    def test_an_old_summary_that_names_no_games_goes_along_as_before(self):
        self.assertIn(self.TEXT, self._summed_up(DRG_QUESTIONS[0], DRG, games=None))

    def test_what_else_right_after_a_sum_up_is_about_the_last_game_it_covers(self):
        prompt = self._summed_up("What else can I try?", DRG, games=("Hades", "Hollow Knight"))
        self.assertIn(self.TEXT, prompt)


class AnExchangeLeftOutMakesNoSumUpDueTests(unittest.TestCase):
    """The chat is no longer than it was, so it has not outgrown its room."""

    def _assert_none_is_due(self, turns: list) -> None:
        # As the Ask does it: how much room the memory asks for, then whether the chat outgrew that.
        plan, _memory = plan_and_build_chat_memory(
            system_content="THE RULES", question=turns[-1]["text"], chat_turns=turns, ask_mode="speed",
            think_effort="off", room_tokens=16384,
        )
        self.assertFalse(plan_summary({"turns": turns}, memory_allowance_tokens=plan.memory_tokens, model_name="").needed)

    def test_the_last_question_asked_again(self):
        answers = ["word " * 80] * 3
        self._assert_none_is_due(_chat(DRG_QUESTIONS, answers, DRG, DRG_QUESTIONS[-1], DRG))

    def test_a_chat_about_two_games(self):
        long = "word " * 80
        turns = _chat((TROLL,), (long,), "God of War", "", "")[:-1]
        turns += _chat(HADES_QUESTIONS[:2], (long, long), "Hades", HADES_QUESTIONS[2], "Hades")
        self._assert_none_is_due(turns)


if __name__ == "__main__":
    unittest.main()
