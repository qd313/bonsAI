"""The plugin's own line about a game's Proton folder, down to the answer a person reads.

A player once could be told to delete the whole compatdata folder, or a folder in the game's install
directory. These drive run_game_ai_request with a stand-in for the AI and read the finished answer.
The plugin names no game's folder and no number: a question can be about another game than the one
running, and a wrong folder named with certainty is worse than none.
"""

import unittest

from test_destructive_advice_wiring import _FakePlugin, _run

from backend.answer.no_words_answers import said_to_the_ai
from backend.answer.proton_data_advice import (
    answer_tells_to_clear_proton_data,
    proton_data_line,
    question_is_about_proton_data,
)

BAD_ADVICE = "Delete the compatdata folder inside the game's installation folder."
ELDEN_ID = "1245620"
BATTLE_NET = "How do I reset the Proton prefix for Battle.net?"


class _ListeningPlugin(_FakePlugin):
    """The neighbouring test's stand-in, also keeping what the AI was handed."""

    def __init__(self, reply: str):
        super().__init__({"latency_timeouts_custom_enabled": False, "capabilities": {}})
        self._ollama_result = {"success": True, "response": reply, "model": "test-model"}
        self.asked_with: dict = {}

    async def ask_ollama(self, *args, **kwargs):
        self.asked_with = kwargs
        return await super().ask_ollama()


def _ask(question: str, reply: str, app_id: str = ELDEN_ID, app_name: str = "Elden Ring"):
    plugin = _ListeningPlugin(reply)
    result = _run(plugin, question, app_id=app_id, app_name=app_name)
    return str(result.get("response", "")), plugin


def _line(answer: str) -> str:
    return answer.split("bonsAI safety check:**")[1]


class TheLineUnderTheAnswerTests(unittest.TestCase):
    def test_the_battle_net_question_beside_elden_ring_gets_no_games_folder_or_number(self):
        answer, _ = _ask(BATTLE_NET, "Delete the prefix.")
        line = _line(answer)
        self.assertNotIn(ELDEN_ID, line)
        self.assertNotRegex(line, r"\d")
        self.assertNotIn("compatdata/", line)
        self.assertNotIn("~", line)
        self.assertNotIn("Elden Ring", line)

    def test_the_line_says_how_to_find_the_folder_and_what_never_to_delete(self):
        answer, _ = _ask("how do I delete the Proton prefix for this game?", BAD_ADVICE)
        self.assertIn("Properties, under Updates", _line(answer))
        self.assertIn("For a game you added yourself, do not guess.", _line(answer))
        self.assertIn("Never delete all of compatdata", _line(answer))
        self.assertIn("copy it somewhere else first", _line(answer))

    def test_the_old_general_warning_is_not_said_a_second_time(self):
        answer, _ = _ask("how do I delete the Proton prefix for this game?", BAD_ADVICE)
        self.assertEqual(answer.count("bonsAI safety check"), 1)

    def test_a_sentence_that_also_names_saves_keeps_the_general_warning(self):
        long_one = "Delete the Proton prefix " + "for the game you are having trouble with " * 5 + "and your save files."
        for reply in (
            "Delete the Proton prefix and your save files.",
            "Delete the compatdata folder and your saves.",
            long_one,
        ):
            with self.subTest(reply):
                answer, _ = _ask("my game keeps crashing", reply)
                self.assertIn("Never delete all of compatdata", answer)
                self.assertIn("Back up your saves and files before", answer)

    def test_saving_space_is_not_a_save(self):
        answer, _ = _ask("my game keeps crashing", "Delete the Proton prefix to save space.")
        self.assertEqual(answer.count("bonsAI safety check"), 1)

    def test_advice_nobody_asked_for_gets_the_line_too(self):
        answer, _ = _ask("my game keeps crashing", "Back up first. Then delete the compatdata folder.")
        self.assertIn("Never delete all of compatdata", answer)

    def test_a_factory_reset_still_gets_the_general_warning_as_well(self):
        answer, _ = _ask("should I factory reset my Deck?", "Delete the compatdata folder, then factory reset.")
        self.assertIn("Never delete all of compatdata", answer)
        self.assertIn("Back up your saves and files before", answer)

    def test_an_ordinary_answer_is_left_alone(self):
        answer, plugin = _ask("how do I heal in a fight?", "Remove your armour and roll away.")
        self.assertNotIn("safety check", answer)
        self.assertIsNone(plugin.asked_with.get("proton_log_attachment"))

    def test_the_line_is_not_shown_to_the_ai_again(self):
        answer, _ = _ask("how do I delete the Proton prefix for this game?", BAD_ADVICE)
        self.assertEqual(said_to_the_ai(answer).count("safety check"), 0)


class TheAiIsToldTests(unittest.TestCase):
    def _told(self, question: str) -> str:
        _, plugin = _ask(question, "Verify the game files first.")
        return str(plugin.asked_with.get("proton_log_attachment") or "")

    def test_the_battle_net_question_beside_elden_ring_sends_no_games_folder_or_number(self):
        told = self._told(BATTLE_NET)
        self.assertNotIn(ELDEN_ID, told)
        self.assertNotIn("Elden Ring", told)
        self.assertNotIn("compatdata/", told)
        self.assertNotIn("~", told)
        self.assertIn("Never write a Steam number or an AppID, not even the running game's", told)

    def test_the_safe_steps_and_what_never_to_delete_are_sent(self):
        told = self._told("how do I reset the Proton prefix?")
        self.assertIn("For a game you added yourself, do not guess.", told)
        self.assertIn("Never say it can be deleted", told)
        self.assertIn("Back up: copy that game's Proton folder", told)
        self.assertIn("delete that one folder and nothing else", told)

    def test_a_question_that_says_compatdata_gets_the_sentence_to_open_with(self):
        opener = "Begin your answer with this sentence: Do not delete the compatdata folder itself"
        self.assertIn(opener, self._told("how do I delete the compatdata folder?"))
        self.assertNotIn(opener, self._told("where is the compatdata folder for this game?"))
        self.assertNotIn(opener, self._told("how do I reset the Proton prefix?"))

    def test_an_ordinary_question_sends_nothing_new(self):
        self.assertEqual(self._told("my game crashes on launch"), "")
        self.assertEqual(self._told("how do I heal in a fight?"), "")


class WhichQuestionsCountTests(unittest.TestCase):
    def test_questions_about_the_folder(self):
        for question in (
            "my game does not start, should I delete the prefix?",
            "should I delete that prefix then?",
            "how do I reset Elden Ring's Proton files?",
            BATTLE_NET,
            "someone said to delete the compatdata folder. how do I do that?",
            "where is the compatdata folder for this game?",
            "the Wine prefix of my non-Steam game seems corrupted, how do I fix it?",
            "can I just wipe the prefix and start fresh?",
            "is it safe to delete compatdata?",
        ):
            with self.subTest(question):
                self.assertTrue(question_is_about_proton_data(question))

    def test_other_questions(self):
        for question in (
            "how do I heal in a fight?",
            "which weapon prefix should I reroll?",
            "can I remove the prefix from my gun?",
            "what is a wine prefix?",
            "which Proton version works best?",
            "how do I delete a mod?",
            "my game crashes on launch",
            "In Path of Exile 2, how do I remove a prefix without losing the suffixes?",
            "how do I reset the prefix but keep the suffix?",
            "how do I remove a prefix in this game?",
            "is it safe to clear the prefix?",
            "",
        ):
            with self.subTest(question):
                self.assertFalse(question_is_about_proton_data(question))

    def test_answers_that_tell_to_clear_the_folder(self):
        for answer in (
            "Delete the compatdata folder for that game.",
            "Try resetting the Proton prefix.",
            "Deleting the `compatdata` folder is a last resort.",
            "With Proton, delete the prefix and let Steam rebuild it.",
            "Delete the Proton files, then start the game.",
        ):
            with self.subTest(answer):
                self.assertTrue(answer_tells_to_clear_proton_data(answer))

    def test_answers_that_do_not(self):
        for answer in (
            "Do not delete the compatdata folder.",
            "The compatdata folder moves with the game.",
            "Delete the shader cache.",
            "Remove the prefix from your gun by rerolling it.",
            "The compatibility data clearly shows it runs well.",
            "With Proton you can remove a prefix from the file name.",
            "On Proton, reset the prefix and keep the suffix.",
        ):
            with self.subTest(answer):
                self.assertFalse(answer_tells_to_clear_proton_data(answer))

    def test_the_words(self):
        self.assertEqual(
            proton_data_line(),
            "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata, named with the game's "
            "Steam number. The number is in the game's Properties, under Updates. For a game you added yourself, do "
            "not guess. Never delete all of compatdata. Saves can be inside the folder, so copy it somewhere else first.",
        )


if __name__ == "__main__":
    unittest.main()
