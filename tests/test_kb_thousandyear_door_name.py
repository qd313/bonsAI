"""Title: The Thousand-Year Door gets its notes when its name is run together

Purpose: Pin that a game started as "Paper Mario The ThousandYear Door", or without the "The",
gets Paper Mario: The Thousand-Year Door's notes.
Used for: the nicknames for game 23 in data/kb/strategy_seed.json.
Solves: Plan 114 lane KS2. The running name has to equal a title or a nickname once punctuation is
gone, and no nickname held "ThousandYear" as one word, so no notes attached.
Does not: Cover a file name that still carries its region, such as "(USA)", or a name with no
spaces at all.
"""

import unittest

from backend.knowledge.knowledge_base_service import retrieve_knowledge_context
from test_kb_typed_game_name_search import _CorpusCase

# A non-Steam shortcut's AppID is a large number Steam makes up; the library cannot know it.
SHORTCUT_APP_ID = "3000000000"

GAME_NAMES = (
    "Paper Mario The ThousandYear Door",
    "Paper Mario: The ThousandYear Door",
    "Paper Mario - ThousandYear Door",
    "ThousandYear Door",
    "Paper Mario Thousand Year Door",
)


class RunTogetherNameTests(_CorpusCase):
    def test_each_spelling_of_the_running_game_gets_its_notes(self):
        for name in GAME_NAMES:
            with self.subTest(name=name):
                result = retrieve_knowledge_context(
                    self.settings,
                    ask_mode="strategy",
                    question="how do action commands work when i attack",
                    app_id=SHORTCUT_APP_ID,
                    app_name=name,
                    domain="strategy",
                    pc_ip="",
                )
                self.assertIn("Paper Mario: The Thousand-Year Door", result.text_block or "")


if __name__ == "__main__":
    unittest.main()
