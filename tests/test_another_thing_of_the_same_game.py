"""Title: A question about another boss of the same game does not get the last boss's answer to copy

Purpose: Read what goes to the AI when a chat about one game goes on to a boss, a place or an item of its own,
and when it does not: a follow-up that names nothing, points back, or names both must keep the answers.
Used for: plan 117, the Deck evidence "EXTRA, copied inside one game" (results-3.md).
Solves: "How do I beat Nosk in Hollow Knight?" got the Soul Master answer of four questions before, word for word
(64 of 64 words), because an answer about the same game always went along and the small AI copies what it is shown.
Does not: Ask a model, or measure the rule on many questions. It misses some names on purpose rather than drop a
follow-up's answer (see new_named_thing.py).
"""

from __future__ import annotations

import unittest

from test_chat_memory_borrowed_wording import _Log
from test_chat_memory_running_game import _chat, _prompt

from backend.chats.chat_memory_service import (
    MEMORY_HEADER,
    MEMORY_QUESTIONS_ONLY_HEADER,
    apply_chat_memory_to_prompt,
    plan_and_build_chat_memory,
)
from backend.chats.new_named_thing import named_words

HK = "Hollow Knight"
MASTER, MASTER_ANSWER = "How do I beat Soul Master in Hollow Knight?", "Hit him from below while he is conjuring orbs."
HORNET, HORNET_ANSWER = "How do I beat Hornet in Hollow Knight?", "Trade a few nail hits when she lunges."
NOSK = "How do I beat Nosk in Hollow Knight?"


def _after(question: str, questions=(MASTER, HORNET), answers=(MASTER_ANSWER, HORNET_ANSWER), app_name: str = "") -> str:
    return _prompt(_chat(questions, answers, app_name, question, app_name), question)


class AnotherThing(unittest.TestCase):
    def test_nosk_gets_no_answer_about_another_boss_and_knows_what_was_asked(self) -> None:
        for app_name in ("", HK):
            for question in (NOSK, "how do i beat nosk", "any tips for nosk", "nosk boss fight", "I keep dying to Nosk"):
                with self.subTest(question=question, running=app_name):
                    prompt = _after(question, app_name=app_name)
                    self.assertNotIn(MASTER_ANSWER, prompt)
                    self.assertNotIn(HORNET_ANSWER, prompt)
                    self.assertIn(MEMORY_QUESTIONS_ONLY_HEADER, prompt)
                    self.assertIn(MASTER, prompt)

    def test_a_boss_of_another_game_behaves_the_same(self) -> None:
        questions, answers = ("How do I beat Megaera in Hades?",), ("Punish her recovery windows.",)
        self.assertNotIn(answers[0], _after("How do I beat the Bone Hydra in Hades?", questions, answers))
        self.assertIn(answers[0], _after("more tips please", questions, answers))

    def test_a_question_that_names_one_of_them_gets_that_answer_alone(self) -> None:
        for question in ("How do I beat Nosk and Soul Master in Hollow Knight?", "is Nosk harder than Soul Master",
                         "how do I beat Soul Master without magic"):
            with self.subTest(question):
                prompt = _after(question)
                self.assertIn(MASTER_ANSWER, prompt)
                self.assertNotIn(HORNET_ANSWER, prompt)
                self.assertIn(MEMORY_HEADER, prompt)

    def test_something_the_answer_told_about_is_not_new(self) -> None:
        self.assertIn(MASTER_ANSWER, _after("how do I dodge the orbs"))
        turns = _chat((MASTER,), (MASTER_ANSWER,), "", "where do I find the shaman stone", "")
        self.assertNotIn(MASTER_ANSWER, _prompt(turns, "where do I find the shaman stone"))
        turns[1]["more"] = {"part": "more", "text": "The Shaman Stone helps a lot.", "status": "done"}
        self.assertIn(MASTER_ANSWER, _prompt(turns, "where do I find the shaman stone"))

    def test_the_games_name_in_the_question_is_not_the_boss_that_shares_a_word_with_it(self) -> None:
        questions, answers = ("How do I beat the Doom Hunter in DOOM Eternal?",), ("Break his shield with plasma.",)
        self.assertNotIn(answers[0], _after("How do I beat the Marauder in DOOM Eternal?", questions, answers))
        self.assertIn(answers[0], _after("How do I beat the Doom Hunter fast in DOOM Eternal?", questions, answers))


class AFollowUp(unittest.TestCase):
    def test_a_question_that_names_nothing_or_points_back_keeps_every_answer(self) -> None:
        for question in (
            "what about his second phase", "and with fewer charms?", "which of the two is harder?", "how do I heal in the fight",
            "I can't beat the boss, what else can I try", "where do I find the armour for that", "how do I beat him with a nail build",
            "how do I get to the second phase", "how do I dodge projectiles in this game", "tell me more", "Was ist mit seiner zweiten Phase?",
            # As typed with a controller: a pointing word, a number or a complaint is no name.
            "more tips please", "this boss is too hard, any ideas?", "how do I get there?", "any tips for phase two?",
            "any other tips", "his fight is so long", "some strategy pls", "how do i get back up", "stuck in phase 2 again",
            "still dying any tips", "not working, better strategy?", "how do i dodge the big jump thing", "how to avoid the slam",
            "too hard help me beat it", "where do i go", "how do I fight without healing", "where is that again", "cant find the stairs anywhere",
        ):
            with self.subTest(question):
                prompt = _after(question)
                self.assertIn(MASTER_ANSWER, prompt)
                self.assertIn(HORNET_ANSWER, prompt)

    def test_after_the_new_boss_its_own_answer_goes_along_with_a_follow_up(self) -> None:
        prompt = _after("what about his second phase", (MASTER, NOSK), (MASTER_ANSWER, "Stand on the ledge."))
        self.assertIn("Stand on the ledge.", prompt)


class WhatCountsAsAName(unittest.TestCase):
    def test_the_words_that_are_read_as_the_name(self) -> None:
        for question, words in {
            NOSK: {"nosk"}, "where is the City of Tears": {"city", "tears"}, "stuck at the crystal peak": {"crystal", "peak"},
            "Watcher Knights tips": {"watcher", "knights"}, "how do I beat the final boss": set(), "": set(), "???": set(),
            "HOW DO I BEAT IT": set(), "Dung Defender fight": {"dung", "defender"}, "how do i beat the 2 watcher knights": {"watcher", "knights"},
        }.items():
            with self.subTest(question):
                self.assertEqual(named_words(question, HK), words)


class TheLogSaysWhy(unittest.TestCase):
    """The Deck check reads this line."""

    def _line(self, question: str, *chat) -> str:
        lines: list[str] = []

        class Log(_Log):
            def info(self, message, *args, **_k):
                lines.append(message % args)

        from test_chat_memory_running_game import _library_title

        apply_chat_memory_to_prompt(
            system_content="THE RULES", question=question, chat_turns=_chat(*chat, "", question, ""), ask_mode="speed",
            think_effort="off", room_tokens=16384, attached_chars=0, logger=Log(), library_title=_library_title,
        )
        return lines[-1].split("earlier answers ")[1]

    def test_each_reason_is_named(self) -> None:
        chat = ((MASTER, HORNET), (MASTER_ANSWER, HORNET_ANSWER))
        self.assertEqual(self._line(NOSK, *chat), "left out=True (another thing of this game)")
        self.assertEqual(self._line("How do I beat Megaera in Hades?", *chat), "left out=True (another game)")
        self.assertEqual(self._line(MASTER, *chat), "left out=True (asked again, another thing of this game)")
        self.assertEqual(self._line("what about his second phase", *chat), "left out=False")

    def test_the_memory_itself_says_it_too(self) -> None:
        turns = _chat((MASTER,), (MASTER_ANSWER,), "", NOSK, "")
        memory = plan_and_build_chat_memory(system_content="", question=NOSK, chat_turns=turns, ask_mode="speed",
                                            think_effort="off", room_tokens=16384)[1]
        self.assertEqual((memory.answers_left_out, memory.left_out_why), (True, "another thing of this game"))


if __name__ == "__main__":
    unittest.main()
