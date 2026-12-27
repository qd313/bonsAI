"""Which game the card may ask about, and the line it gives: backend/ask/proton_folder_card.py and
backend/ask/proton_data_which_game.py."""

import re
import unittest
from pathlib import Path
from unittest.mock import patch

from plugin_settings_file_harness import Plugin

from backend.answer.proton_data_advice import append_proton_data_line, proton_data_found_line, proton_data_line
from backend.ask.proton_data_which_game import game_asked_about, words_of
from backend.ask.proton_folder_card import card_for_answer, looked_up_line
from test_proton_data_folder import LOCK, NEW, NEWEST, SteamOnDisk, leftover, prefix

GAMES = {
    "367520": "Hollow Knight",
    "1593500": "God of War",
    "1245620": "ELDEN RING",
    "489830": "The Elder Scrolls V: Skyrim Special Edition",
    "620": "Portal 2",
    "304430": "INSIDE",
}
QUESTION = "How do I reset the Proton prefix for this game?"
ANSWER = append_proton_data_line("1. Verify the game files.\n2. Try another Proton version.")


class WhichGameTests(unittest.TestCase):
    def asked(self, question: str, app_id: str = "367520", app_name: str = "Hollow Knight") -> str:
        return game_asked_about(question, app_id, app_name, GAMES)

    def test_this_game_is_the_one_running(self):
        for question in (
            QUESTION,
            "how do i reset the proton prefix",
            "Where is the compatdata folder of the game?",
            "My game won't start. Should I delete its Proton files, or will I lose my saves?",
            "How do I delete Hollow Knight's compatdata folder?",
            "what's the safe way to wipe the Hollow Knight prefix",
            "No sound since the update. Haven't deleted the prefix yet, should I?",
            "It doesn't open in gaming mode anymore, let's reset the prefix of this Windows game",
        ):
            with self.subTest(question):
                self.assertEqual(self.asked(question), "367520")

    def test_the_game_the_question_names_beats_the_running_one(self):
        self.assertEqual(self.asked("How do I delete the compatdata folder of God of War?"), "1593500")
        self.assertEqual(self.asked("reset the Elden Ring prefix", app_id="", app_name=""), "1245620")

    def test_something_it_does_not_know_gets_no_game(self):
        for question in (
            "How do I reset the Proton prefix for Battle.net?",
            "reset the prefix for the EA app",
            "delete the prefix of my other game",
            "How do I delete that prefix?",
            "reset all my prefixes",
            "delete the compatdata of the launcher",
            "reset the God of War prefix for Battle.net",
            "Comment supprimer le prefix Proton ?",
            "[Strategy follow-up] I'm at: the proton prefix",
        ):
            with self.subTest(question):
                self.assertEqual(self.asked(question, "1245620", "ELDEN RING"), "")

    def test_two_named_games_get_neither(self):
        self.assertEqual(self.asked("do Hollow Knight and God of War share a prefix folder"), "")

    def test_a_game_the_player_added_gets_no_game(self):
        self.assertEqual(self.asked(QUESTION, "3217054920", "Emerald Rogue"), "")
        # Added by hand under the name of a game Steam also lists: the one meant is the added one.
        self.assertEqual(self.asked("reset the Elden Ring prefix", "3217054920", "Elden Ring"), "")
        self.assertEqual(self.asked("reset the Elden Ring prefix", "", "Elden Ring"), "")
        self.assertEqual(self.asked(QUESTION, "", ""), "")
        # An emulator with no Steam number: "this game" is nothing Steam lists, a game it names still is.
        self.assertEqual(self.asked("how do i reset the proton prefix", "", "Emerald Rogue"), "")
        self.assertEqual(self.asked("reset the Elden Ring prefix", "", "Emerald Rogue"), "1245620")

    def test_a_game_steam_does_not_list_is_not_this_game(self):
        self.assertEqual(self.asked(QUESTION, "440", "Team Fortress 2"), "")

    def test_a_short_name_of_the_running_game_keeps_it(self):
        self.assertEqual(self.asked("reset the Skyrim prefix", "489830", GAMES["489830"]), "489830")
        self.assertEqual(self.asked("reset the Skyrim prefix", "367520"), "")

    def test_a_first_part_is_not_the_numbered_part_that_is_running(self):
        self.assertEqual(self.asked("reset the Portal prefix", "620", "Portal 2"), "")
        self.assertEqual(self.asked("reset the Portal 2 prefix", "620", "Portal 2"), "620")
        self.assertEqual(self.asked("reset the Portal 2 prefix", "367520"), "620")

    def test_a_name_that_is_only_everyday_words_is_not_taken_for_a_game(self):
        self.assertEqual(self.asked("delete the files inside the compatdata folder"), "")
        self.assertEqual(self.asked("reset the prefix for this game", "304430", "INSIDE"), "304430")

    def test_words(self):
        self.assertEqual(words_of("The game's prefix won't go, it’s stuck"), "the game prefix wont go it stuck".split())


class CardTests(SteamOnDisk):
    def offered(self, question=QUESTION, app_id="367520", app_name="Hollow Knight", answer=ANSWER) -> dict:
        return card_for_answer(question, app_id, app_name, answer, home=str(self.home))

    def test_the_card_names_the_game_and_the_line_it_will_replace(self):
        self.assertEqual(self.offered(), {"app_id": "367520", "name": "Hollow Knight", "line_now": proton_data_line()})

    def test_no_card_for_an_answer_without_the_plugins_line(self):
        self.assertEqual(self.offered(answer="Delete the prefix."), {})

    def test_no_card_for_another_program_beside_a_game(self):
        self.assertEqual(self.offered("How do I reset the Proton prefix for Battle.net?"), {})

    def test_looking_it_up_gives_the_drawn_line_with_the_folder(self):
        self.assertEqual(
            looked_up_line("367520", "Hollow Knight", home=str(self.home))["line"],
            "**bonsAI safety check:** The Proton data for Hollow Knight is in "
            "`~/.local/share/Steam/steamapps/compatdata/367520`. If you delete it, delete only that folder, never "
            "all of compatdata. Saves can be inside it, so copy it somewhere else first.",
        )

    def test_a_drives_name_is_only_letters_in_the_line(self):
        line = proton_data_found_line("Portal 2", "steamapps/compatdata/620", " on the drive My_*Card*")
        self.assertIn("on the drive My\\_\\*Card\\*.", line)

    def test_looking_up_a_game_with_no_folder_says_there_is_none(self):
        self.assertEqual(
            looked_up_line("413150", "Stardew Valley", home=str(self.home))["line"],
            "**bonsAI safety check:** I found no Proton folder for Stardew Valley on this Deck. Do not delete another "
            "game's folder in its place, and never all of compatdata. Copy your saves somewhere else before you "
            "delete anything.",
        )

    def looked_up(self, app_id: str, name: str) -> str:
        return looked_up_line(app_id, name, home=str(self.home))["line"]

    def test_of_two_real_folders_the_line_names_one_and_says_an_older_one_is_left(self):
        prefix(self.card, "367520", {LOCK: NEWEST})
        self.assertEqual(
            self.looked_up("367520", "Hollow Knight"),
            "**bonsAI safety check:** The Proton data for Hollow Knight is in "
            f"`{self.card.as_posix()}/steamapps/compatdata/367520`. If you delete it, delete only that folder, never "
            "all of compatdata. Saves can be inside it, so copy it somewhere else first. An older one lies in another "
            "Steam library, and the game does not use it now.",
        )

    def test_with_only_a_leftover_the_line_does_not_say_there_is_nothing(self):
        leftover(self.steam, "413150")
        self.assertEqual(
            self.looked_up("413150", "Stardew Valley"),
            "**bonsAI safety check:** I found no Proton folder in use for Stardew Valley on this Deck. A folder with "
            "its Steam number is there, but Proton's own files are not in it. Do not delete another game's folder in "
            "its place, and never all of compatdata. Copy your saves somewhere else before you delete anything.",
        )

    def test_no_card_and_no_folder_when_two_were_used_at_the_same_time(self):
        prefix(self.card, "367520", {LOCK: NEW})
        self.assertEqual(self.offered(), {})
        self.assertEqual(self.looked_up("367520", "Hollow Knight"), "")

    def test_no_card_when_the_times_cannot_be_read(self):
        with patch("backend.ask.proton_data_folder._used_at", side_effect=PermissionError):
            self.assertEqual(self.offered(), {})
            self.assertEqual(self.looked_up("367520", "Hollow Knight"), "")

    def test_a_game_that_left_steams_list_since_the_answer_is_said_to_have_left_it(self):
        # The SD card was pulled, or the game removed, between the card and the press.
        (self.card / "steamapps").rename(self.card / "pulled")
        for app_id, name in (("1593500", "God of War"), ("620", "Portal 2")):
            with self.subTest(name):
                self.assertEqual(
                    self.looked_up(app_id, name),
                    f"**bonsAI safety check:** {name} is no longer in Steam's list of installed games, so I name no "
                    "folder for it. Its Proton folder may still be there. Do not delete another game's folder in its "
                    "place, and never all of compatdata. Copy your saves somewhere else before you delete anything.",
                )

    def test_looking_up_a_game_the_player_added_or_no_number_gives_nothing(self):
        for app_id, name in (("3217054920", "Emerald Rogue"), ("", "Hollow Knight"), ("../1", "x"), ("620", "")):
            with self.subTest(app_id=app_id, name=name):
                self.assertEqual(looked_up_line(app_id, name, home=str(self.home)), {"line": ""})

    def test_the_screens_first_words_of_the_line_are_the_lines(self):
        # The screen only calls when the answer holds these words (src/features/proton-folder/).
        source = Path(__file__).resolve().parents[1] / "src" / "features" / "proton-folder" / "protonFolderCard.ts"
        marker = re.search(r'PROTON_LINE_MARK = "([^"]+)"', source.read_text(encoding="utf-8"))
        self.assertIsNotNone(marker)
        self.assertTrue(proton_data_line().startswith(marker.group(1)))


class PluginMethodTests(SteamOnDisk, unittest.IsolatedAsyncioTestCase):
    """The two methods the screen calls, with its argument order."""

    async def test_the_screen_gets_the_offer_and_then_the_line(self):
        import decky

        with patch.object(decky, "DECKY_USER_HOME", str(self.home), create=True):
            plugin = Plugin()
            offer = await plugin.check_proton_folder_card(QUESTION, "367520", "Hollow Knight", ANSWER)
            self.assertEqual((offer["app_id"], offer["name"]), ("367520", "Hollow Knight"))
            got = await plugin.look_up_proton_folder(offer["app_id"], offer["name"])
            self.assertIn("steamapps/compatdata/367520", got["line"])
            self.assertEqual(await plugin.look_up_proton_folder(None, None), {"line": ""})
            self.assertEqual(await plugin.check_proton_folder_card(None, None, None, None), {})


if __name__ == "__main__":
    unittest.main()
