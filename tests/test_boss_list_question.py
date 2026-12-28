"""Title: Which questions ask for the list of bosses

Purpose: Only a question that asks for the bosses themselves lets an answer show their names. A question that
only mentions bosses does not, and neither does one that asks about the last, final or secret one, an ending
or a story.
Used for: backend/spoilers/boss_list_question.py.
Solves: One wrong yes shows names in an answer that should cover them.
Does not: Test what the answer then shows (test_boss_list_answer.py).
"""

from __future__ import annotations

import time
import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.spoilers.boss_list_question import asks_for_the_boss_list  # noqa: E402

GAMES = ("Hollow Knight", "hk")
BOSSES = ("False Knight", "Hornet", "Mantis Lords", "Soul Master", "Gruz Mother")

ASKS = (
    "which bosses are there",
    "Which bosses are there in Hollow Knight?",
    "list all bosses",
    "what bosses are in this game",
    "name the bosses of Hollow Knight",
    "how many bosses are there and who are they",
    "who is the first boss",
    "who is the next boss after Hornet",
    "Who's the next boss after the Mantis Lords?",
    "hey, can you list all of the bosses please",
    "wich boses are tehre",
    "waht bosses does HK have",
    "who is the frist boss",
    "whos the next boss after Hornte",
    "give me the boss names",
    "which bosses are optional",
    "which are the bosses",
    "what are the main bosses",
    "list the bosses in order",
    "what's the order of the bosses",
    "who are all of Hollow Knight's bosses",
    "i need a list of every boss",
    "after hornet which boss is next",
    "give me the boss order",
    "what other bosses are there",
    "which boss should i fight first",
    "any bosses",
    "are there any bosses in this game",
    "wich boses are ther",
)

DOES_NOT = (
    "which boss drops the sword",
    "which weapon is best against bosses",
    "are there bosses in this area",
    "how do I beat the bosses faster",
    "which bosses are optional and what happens after them",
    "who is the final boss",
    "who is the last boss",
    "who is the true boss",
    "what is the secret boss",
    "list all the final bosses",
    "list all bosses and how the game ends",
    "which bosses are there? also who is the traitor",
    "I hate the bosses",
    "boss",
    "how many bosses are there",
    "who is the first boss to betray us",
    "who is the next boss after the king dies",
    "which bosses are in the Soul Sanctum",
    "name the bosses of Dark Souls",
    "list all enemies",
    "who is the first",
    "who is Hornet",
    "what order should I beat the bosses in",
    "after the king dies which boss is next",
    "bosses",
    "the bosses?",
    "which boss should i fight next",
    "are there any bosses in this area",
    "any bosses left",
    "which bosses should i fight first to die less",
    "give me the boss order and what happens in between",
    "",
)


class TheQuestionThatAsksForTheList(unittest.TestCase):
    def test_these_ask_for_it(self) -> None:
        for question in ASKS:
            with self.subTest(question=question):
                self.assertTrue(asks_for_the_boss_list(question, GAMES, BOSSES))

    def test_these_do_not(self) -> None:
        for question in DOES_NOT:
            with self.subTest(question=question):
                self.assertFalse(asks_for_the_boss_list(question, GAMES, BOSSES))

    def test_it_costs_under_a_millisecond(self) -> None:
        every = [*ASKS, *DOES_NOT, "how do I " + "really " * 60 + "beat them"]
        started = time.perf_counter()
        for _ in range(20):
            for question in every:
                asks_for_the_boss_list(question, GAMES, BOSSES)
        self.assertLess((time.perf_counter() - started) / (20 * len(every)), 0.001)


if __name__ == "__main__":
    unittest.main()
