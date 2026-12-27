"""Title: A question asked with no game running says so in the saved chat -- plan 118, package 50

Purpose: The screen files a turn that saved no game under the game its chat was started under. That guess is for
chats saved before turns carried their game; a turn asked now with nothing running is marked, so it is not guessed.
Used for: chat_slot_service.py (append_turn, the ``no_game`` mark), read by chatSlotTurns.ts.
Solves: An old save and a question asked with no game both came back as two empty strings, and could not be told apart.
Does not: Say what a typed follow-up with nothing running is about; that is the back end's own rule
(chat_own_game_title.py) and reads the saved names as before.
"""

import shutil
import tempfile
import unittest

from backend.chats.chat_slot_service import append_turn, create_slot, load_slot, slot_to_rpc_payload


class NoGameMark(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.dir, True)
        self.chat = create_slot(self.dir, label="chat", origin_app_id="367520", app_name="Hollow Knight")["id"]

    def _screen_question(self, **game):
        append_turn(self.dir, self.chat, role="user", text="what TDP should I start with", **game)
        return slot_to_rpc_payload(load_slot(self.dir, self.chat))["turns"][-1]

    def test_a_question_with_nothing_running_is_marked_and_keeps_the_mark_through_a_save(self):
        self.assertIs(self._screen_question()["no_game"], True)
        append_turn(self.dir, self.chat, role="assistant", text="Start at 9 watts.")
        self.assertEqual([t.get("no_game") for t in load_slot(self.dir, self.chat)["turns"]], [True, None])

    def test_a_question_with_a_game_is_not_marked(self):
        for game in ({"app_id": "367520", "app_name": "Hollow Knight"}, {"app_name": "Yoshi's Story"}):
            with self.subTest(game=game):
                self.assertNotIn("no_game", self._screen_question(**game))


if __name__ == "__main__":
    unittest.main()
