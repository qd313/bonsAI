"""Plan 111 lane KF2: which follow-ups after "I have no notes on X" turn to a topic of their own.

A follow-up that does keeps its notes; one that only carries on about X is held back. Both directions
are pinned on questions as a player types them, for several games.
"""

import unittest

from backend.knowledge.kb_followup_topic import names_its_own_topic


class NamesItsOwnTopicTests(unittest.TestCase):
    def test_a_topic_of_its_own(self):
        for question in (
            "what about weapons?",
            "What about the weapons then?",
            "how about charms",
            "and the side jobs?",
            "what about skill points?",
            "what about attack speed?",
            "what about that new armor?",
            "what about potions, where do I find them?",
            "what about armor and how do I upgrade it?",
            "what about moving around the map?",
        ):
            with self.subTest(question=question):
                self.assertTrue(names_its_own_topic(question))

    def test_still_about_the_thing_before(self):
        for question in (
            "what about the second phase?",
            "what about its weak spot?",
            "and its weak spot?",
            "what about it?",
            "what about that?",
            "how about his attacks?",
            "What about the boss's attacks?",
            "what about phase 2?",
            "what about weapons against it?",
            "what about the best weapon to use on him?",
            "which weapons work on it?",
            "how do I dodge that?",
            "what about dodging the slam attack?",
            "what about the last part of the fight?",
            "how about a tip?",
            "how about beating the big guy?",
            "what about the scary boss fight?",
            "how about avoiding its spikes?",
            "what about phase two strategy?",
            "how many shots does that take?",
            "",
        ):
            with self.subTest(question=question):
                self.assertFalse(names_its_own_topic(question))


if __name__ == "__main__":
    unittest.main()
