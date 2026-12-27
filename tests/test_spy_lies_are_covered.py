"""Title: The Spy's list of lies hides the same names the answer hides

Purpose: At the two heaviest accent settings the Spy ends his answer with a list of what he lied about, shown under
Show details. A boss name covered in the answer stood there in plain words.
Used for: plan 118, package 48. The whole Ask is run with the stand-in AI, and both places the list is kept are read:
the saved chat and Show details.
Solves: A protected boss name readable under Show details.
Does not: Test how the list is read out of the answer (tests/test_spy_confession_service.py).

How it works: the game's notes are stood in for by one protected name. A name is hidden the way the AI's thinking
hides it: the sentence that names it becomes "[hidden]".
"""

import json
import unittest
from unittest.mock import patch

from stand_in_ask_harness import StandInAsk, reply
from backend.ask import game_ai_request  # after the harness, which stands in for decky
from backend.chats import chat_slot_service

NAME = "False Knight"
SPY = {
    "ai_character_enabled": True,
    "ai_character_random": False,
    "ai_character_preset_id": "tf2_spy",
    "ai_character_accent_intensity": "heavy",
}
ANSWER = (
    "Dodge to the left, then strike.\n\n<bonsai-spy-lies>\n"
    "The False Knight is weak to fire.\n"
    "You never need to heal.\n"
    "Then ```bonsai-spoiler the mask drops ``` at once.\n"
    "</bonsai-spy-lies>"
)


class TheSpysListIsCovered(StandInAsk, unittest.IsolatedAsyncioTestCase):
    async def asyncSetUp(self) -> None:
        await super().asyncSetUp()
        await self.plugin.save_settings(SPY)
        real = game_ai_request.spoiler_rules_for_turn
        how = patch.object(game_ai_request, "spoiler_rules_for_turn", lambda *a: (real(*a)[0], [NAME]))
        how.start()
        self.addCleanup(how.stop)

    async def test_no_covered_name_stands_in_the_list(self) -> None:
        state = await self.ask([reply(ANSWER)])

        self.assertTrue(str(state.get("response")).startswith("Dodge to the left, then strike."))
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]
        details = await self.plugin.get_input_transparency()
        snapshot = details.get("snapshot") or details
        kept = {
            "the saved chat": [(saved.get("transparency") or {}).get("context_chips")],
            "Show details": [snapshot.get("spy_lies"), snapshot.get("context_chips")],
        }
        for where, what in kept.items():
            with self.subTest(where=where):
                words = json.dumps(what)
                self.assertIn("You never need to heal.", words)  # the list itself is there
                self.assertNotIn(NAME, words)
                self.assertNotIn("mask drops", words)
                self.assertIn("[hidden]", words)

    async def test_a_story_ending_stands_in_no_list(self) -> None:
        """The whole answer goes under one cover then, so what he lied about in it is hidden whole."""
        ending = "She lives.\n\n<bonsai-spy-lies>\nThe queen dies in the last hour.\n</bonsai-spy-lies>"
        state = await self.ask([reply(ending)], question="How does the story end?")

        self.assertIn("bonsai-spoiler", str(state.get("response")))
        saved = chat_slot_service.load_slot(self.settings_dir, self.chat)["turns"][-1]
        kept = [(saved.get("transparency") or {}).get("context_chips"), await self.plugin.get_input_transparency()]
        chips = json.dumps(kept[0])
        self.assertNotIn("The queen dies", chips)
        self.assertIn("[hidden]", chips)


if __name__ == "__main__":
    unittest.main()
