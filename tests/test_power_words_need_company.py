"""One word must not turn a game question into a question about the Deck's power.

Seen on the Deck 2026-12-20: "In Portal 2 what is the thermal discouragement beam" got five
performance notes and a 15 W suggestion, because "thermal" alone counted as a power word. These
tests ask ten game questions and ten Deck questions and read what each one really gets: which notes
are searched, whether the AI is told about power, and whether a power suggestion reaches the screen.
The suggestion buttons are held to the same twenty questions in presets.test.ts.
"""

import unittest

from backend.knowledge.knowledge_base_service import should_retrieve_knowledge
from backend.power.tdp_intent import parse_tdp_recommendation
from backend.prompts.ask_topic_instructions import (
    _user_asks_sweet_spot_tuning,
    user_wants_power_or_performance_topic,
)
from backend.prompts.ollama_prompts import build_system_prompt
from test_tdp_suggestion_needs_power_talk import _ask

BEAM_QUESTION = "In Portal 2 what is the thermal discouragement beam"

GAME_QUESTIONS = [
    (BEAM_QUESTION, "Portal 2"),
    ("How do I raise the water in the water temple?", "Ocarina of Time"),
    ("How do I get past the giant fan in this level?", "Portal 2"),
    ("Where does the battery go in the battery puzzle?", "Half-Life 2"),
    ("How do I get a speed boost in this race?", "Mario Kart 8"),
    ("Why does my plasma rifle overheat so fast?", "Halo Infinite"),
    ("Which overclock is best for the Gunner?", "Deep Rock Galactic"),
    ("How do I earn Watts at the dens?", "Pokemon Sword"),
    ("How do I get a better performance rank on this mission?", "Devil May Cry 5"),
    ("How do I beat the loud summon in Final Fantasy?", "FINAL FANTASY X"),
]

# (question, told about power, told to give numbers, gets the Deck tips): what each one got before
# the words needed company, so this change takes nothing away.
DECK_QUESTIONS = [
    ("My Deck runs hot in Portal 2", False, False, False),
    ("How do I save battery life?", True, True, False),
    ("game stutters on my Deck", False, False, True),
    ("Is my Deck thermal throttling in Elden Ring?", True, False, True),
    ("What TDP should I use for this game?", True, True, True),
    ("My battery drains too fast, what can I change?", True, True, True),
    ("How can I improve performance in Cyberpunk 2077?", True, False, False),
    ("Why does the fps drop in the city?", True, False, True),
    ("Why is my Deck's fan so loud?", False, False, True),
    ("My Deck overheats when I play Baldur's Gate 3", False, False, True),
]

BLOCK = '\n\n```json\n{"tdp_watts": 15, "gpu_clock_mhz": null}\n```'
BEAM_ANSWER = (
    "The thermal discouragement beam is a laser. Use a redirection cube to bend it into the "
    "receiver on the far wall. It burns turrets and hurts you, so step around it and never through it."
    + BLOCK
)
HEAT_ANSWER = (
    "Your Steam Deck gets hot because the chip is working hard in this game. Keep the vent at the "
    "top clear, take the case off while you play, and bring the temperature down with a lower limit."
    + BLOCK
)


def _notes_domain(question: str, game: str) -> str:
    return should_retrieve_knowledge(
        use_local_knowledge_base=True, ask_mode="speed", question=question, app_id="1", app_name=game
    )[1]


def _prompt(question: str, game: str, mode: str) -> str:
    return build_system_prompt(
        question=question,
        app_id="1",
        app_name=game,
        normalized_attachments=[],
        prepared_images=[],
        lookup_app_name=lambda _a: "",
        lookup_screenshot_vdf_metadata=lambda _p: {},
        ask_mode=mode,
    )


class GameQuestions(unittest.TestCase):
    def test_they_search_the_games_notes_and_not_the_deck_tips(self):
        for question, game in GAME_QUESTIONS:
            with self.subTest(question=question):
                self.assertEqual(_notes_domain(question, game), "strategy")

    def test_the_ai_is_not_told_the_question_is_about_power(self):
        for question, game in GAME_QUESTIONS:
            with self.subTest(question=question):
                self.assertFalse(user_wants_power_or_performance_topic(question))
                self.assertNotIn("DECK TUNING", _prompt(question, game, "speed"))
                strategy = _prompt(question, game, "strategy")
                self.assertIn("The user did not ask about performance", strategy)
                self.assertNotIn("TDP JSON ON THIS FIRST STRATEGY TURN", strategy)

    def test_more_game_things_spelled_like_power_words(self):
        for question in (
            "How do I stutter step in StarCraft 2?",
            "What are the best fps games on sale?",
            "How do I make my flashlight battery last longer in Alan Wake?",
            "Where is the sweet spot on this boss?",
            "Which overclock gives the best efficiency in Satisfactory?",
            "What frequency in MHz do I call Meryl on?",
            "Where is Apu in Simpsons Hit and Run?",
            "Where is the best efficiency farming spot?",
        ):
            with self.subTest(question=question):
                self.assertFalse(user_wants_power_or_performance_topic(question))
                self.assertFalse(_user_asks_sweet_spot_tuning(question))
                self.assertEqual(_notes_domain(question, "A Game"), "strategy")


class DeckQuestions(unittest.TestCase):
    def test_they_get_what_they_got_before(self):
        for question, power, numbers, tips in DECK_QUESTIONS:
            with self.subTest(question=question):
                self.assertEqual(user_wants_power_or_performance_topic(question), power)
                self.assertEqual("DECK TUNING" in _prompt(question, "A Game", "speed"), numbers)
                self.assertEqual(_notes_domain(question, "A Game") == "compat", tips)

    def test_more_real_power_questions_still_count(self):
        for question in (
            "What's the efficiency sweet spot for this game?",
            "How do I fix stuttering?",
            "Is thermal throttling hurting my frames?",
            "How many watts should I use?",
            "Is 8 watts enough here?",
            "Should I overclock my Steam Deck?",
            "Does the battery last longer at 40 Hz?",
            "What are the best performance settings?",
            "How do I hold 60 fps?",
            "How much battery does Hollow Knight use?",
            "Where are the performance sliders in Quick Access?",
            "How do I set a battery charging limit?",
        ):
            with self.subTest(question=question):
                self.assertTrue(user_wants_power_or_performance_topic(question))


class AnswersThatEndInAPowerBlock(unittest.TestCase):
    """The power reader looks at the answer's words, so it is tested with answers."""

    def test_an_answer_about_the_beam_shows_no_power_suggestion(self):
        self.assertIsNone(parse_tdp_recommendation(BEAM_ANSWER, 3, 15, 200, 1600))
        applied = _ask(BEAM_ANSWER, BEAM_QUESTION).get("applied") or {}
        self.assertFalse(applied.get("suggestion"), applied)

    def test_an_answer_about_the_decks_heat_keeps_its_suggestion(self):
        applied = _ask(HEAT_ANSWER, "My Deck runs hot in Portal 2").get("applied") or {}
        self.assertEqual((applied.get("suggestion") or {}).get("tdp_watts"), 15)


if __name__ == "__main__":
    unittest.main()
