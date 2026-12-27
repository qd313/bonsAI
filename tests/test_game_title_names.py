"""Title: A game's own name is never a thing in the game

Purpose: Holds Auto and the log offer to it: "Baldur's Gate keeps freezing" is a crash question,
"how do I open the gate in Baldur's Gate" is not.
Used for: backend/ask/game_title_words.py, through pick_ask_mode() and question_wants_game_log().
Solves: The "Gate" of a title counted as a door and the "Knight" as a character (plan 118).
Does not: Read a library file or a chat (the last class hands those in as stand-ins).
"""

from __future__ import annotations

import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ask import game_title_words, game_titles_around
from backend.ask.auto_mode_join import resolve_auto_choice
from backend.ask.auto_mode_rules import pick_ask_mode
from backend.ask.log_question_rule import question_wants_game_log


def read_as_crash(question: str, titles: tuple[str, ...] = ()) -> tuple[bool, bool]:
    """(Auto calls it a crash or log question, the log is offered)."""
    picked = pick_ask_mode(question, titles=titles)
    return picked.reason_key == "trouble", question_wants_game_log(question, titles=titles)


class ATitleIsNotAThingTests(unittest.TestCase):
    def test_a_well_known_title_with_an_ordinary_word_in_it(self) -> None:
        for question in (
            "Baldur's Gate 3 crashes on start",
            "Baldur's Gate keeps freezing",
            "baldurs gate freezes when i pause",
            "Hollow Knight keeps freezing when I pause",
            "hollow knight wont launch",
            "my hollow knight keeps freezing",
            "slay the spire keeps freezing",
            "red dead crashes on start",
        ):
            with self.subTest(question=question):
                self.assertEqual(read_as_crash(question), (True, True))

    def test_a_title_the_caller_names_counts_in_part_and_without_its_number(self) -> None:
        for title, question in (
            ("Dragon Age: Inquisition", "dragon age crashes on start"),
            ("Dead Space 2", "dead space keeps freezing"),
            ("Guild Wars 2", "guild wars 2 freezes when i pause"),
            ("The Elder Scrolls V: Skyrim Special Edition", "elder scrolls keeps freezing"),
            ("Shadow of the Guardians", "shadow of the guardians wont launch"),
        ):
            with self.subTest(question=question):
                self.assertEqual(read_as_crash(question, (title,)), (True, True))

    def test_a_thing_in_a_game_that_is_named_is_still_a_thing(self) -> None:
        for question in (
            "how do i open the gate in baldurs gate 3",
            "the knight in hollow knight freezes me",
            "the knight from hollow knight froze me solid",
            "how do i beat the dragon in dragon age",
            "doom eternal freeze grenade upgrade",
        ):
            with self.subTest(question=question):
                self.assertEqual(read_as_crash(question, ("Dragon Age: Inquisition",)), (False, False))

    def test_a_one_word_title_is_still_an_ordinary_word_after_the(self) -> None:
        asked = "the portal won't open"
        self.assertEqual(game_title_words.without_titles(asked, ("Portal",)), asked)
        self.assertEqual(read_as_crash("portal keeps closing", ("Portal",)), (True, True))

    def test_an_everyday_phrase_is_not_taken_for_part_of_a_title(self) -> None:
        asked = "how do i escape from the cell"
        self.assertEqual(game_title_words.without_titles(asked), asked)

    def test_a_door_that_will_not_open_brings_no_log_offer(self) -> None:
        for question, titles in (("the gate in Baldur's Gate won't open", ()), ("the portal won't open", ("Portal",))):
            with self.subTest(question=question):
                self.assertFalse(question_wants_game_log(question, titles=titles))


class TheCallersHandTheNamesInTests(unittest.TestCase):
    def test_the_library_the_running_game_and_the_chat(self) -> None:
        chat = {"origin_app_name": "Dead Space", "turns": [{"role": "user", "app_name": "Guild Wars 2"}, {"role": "assistant"}]}
        with patch.object(game_titles_around, "library_titles", return_value=("Black Mesa",)):
            names = game_titles_around.titles_around({}, "Dragon Age: Inquisition", chat)
        self.assertEqual(set(names), {"Dragon Age: Inquisition", "Guild Wars 2", "Dead Space", "Black Mesa"})

    def test_a_library_or_a_chat_that_cannot_be_read_names_nothing_more(self) -> None:
        with patch.object(game_titles_around, "library_titles", side_effect=RuntimeError("no file")):
            self.assertEqual(game_titles_around.titles_around({}, "Hades", {"turns": "broken"}), ("Hades",))

    def test_auto_is_handed_the_names(self) -> None:
        _mode, pick = resolve_auto_choice(
            {"ask_mode": "auto"}, "dragon age crashes on start", "speed", titles=("Dragon Age: Inquisition",)
        )
        self.assertEqual(pick["reason_key"], "trouble")


if __name__ == "__main__":
    unittest.main()
