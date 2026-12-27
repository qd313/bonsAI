"""The "No close match" line reads British and American spelling as one word, as the search does.

The search adds the American form of a British word to what it looks for, and newer notes are written
in American spelling. The line compared the two letter for letter, so it could stand over the very
note that answered. Each test is one finished reply, with the line the plugin does or does not add.
"""

from __future__ import annotations

import unittest

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.knowledge.kb_notes_footers import append_kb_notes_footers  # noqa: E402

REPLY = "Look behind the wall."


def reply_to(question: str, card: str, name: str = "Guard post") -> str:
    """The finished reply of a step-by-step turn that attached one note."""
    return append_kb_notes_footers(
        REPLY,
        ask_mode="strategy",
        kb_transparency={
            "kb_attached": True,
            "kb_domain": "strategy",
            "kb_notes": "",
            "kb_sources": [{"title": f"Black Mesa — {name}"}],
            "kb_best_meaning": 0.80,
            "kb_top_card_keyword_score": 2.0,
        },
        kb_coverage_transparency={"kb_coverage_status": "sections"},
        text_resolved_title="",
        question_for_kb_search=question,
        kb_attached_notes=[{"name": name, "card": card, "game_title": "Black Mesa"}],
    )


class BothSpellingsAreOneWordTests(unittest.TestCase):
    def test_an_american_question_finds_its_word_in_a_british_note(self) -> None:
        self.assertEqual(reply_to("How do I get the armor", "The heavy armour is behind the wall."), REPLY)

    def test_a_british_question_finds_its_word_in_an_american_note(self) -> None:
        self.assertEqual(reply_to("How do I get the armour", "The heavy armor is behind the wall."), REPLY)

    def test_a_short_word_in_a_note_name_counts_too(self) -> None:
        self.assertEqual(reply_to("How do I beat the grey", "It charges twice.", name="Gray brute"), REPLY)

    def test_a_thing_in_neither_spelling_still_gets_the_line(self) -> None:
        self.assertIn("No close match", reply_to("How do I get the harpoon", "The heavy armor is behind the wall."))


if __name__ == "__main__":
    unittest.main()
