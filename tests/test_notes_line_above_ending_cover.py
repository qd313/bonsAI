"""Title: The plugin's own notes line stands above an ending question's cover

Purpose: Proves, on the text a person is sent, that a covered answer to an ending question ("who is the
final boss ...?") carries the plugin's fixed notes line ("No close match in my notes ...", "Not in my
notes ...", "No notes for this game ...") ABOVE the cover, with nothing under it, and that no word the
AI wrote is outside the cover. Also that every other answer keeps the line at its end, after a dash.
Used for: backend/knowledge/kb_notes_footers.py and kb_not_in_notes_notice.put_notes_line_above_cover,
through the real ask path with the model stood in for.
Solves: Deck, 2026-11-20, a made-up boss ("Grimthak"): the line sat under the cover and the AI's honest
"I have no specific notes" was hidden, so nothing said so first (board 10, tab 5, card A; plan 111).
Does not: draw the answer (MainTabChatTranscript.notesLine.test.tsx draws the same strings,
read from tests/contracts/ending-cover-answers.json) or decide which line a turn earns.
"""

from __future__ import annotations

import json
import unittest
from pathlib import Path

from test_game_ai_request_story_game_named import (  # sets up the stand-ins the back end needs
    _DRG_APP_ID,
    _DRG_APP_NAME,
    SmallLibraryAskSetup,
    _FakePlugin,
)
from test_kb_no_notes_for_game_line import _NOTHING_FOUND, _ask  # noqa: E402
from test_game_ai_request_spoiler_cover import _run  # noqa: E402

from backend.chats.chat_memory_service import build_memory_lines  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.knowledge.kb_not_in_notes_notice import put_notes_line_above_cover  # noqa: E402
from backend.knowledge.knowledge_base_service import KbCoverageSummary  # noqa: E402

_CONTRACT = json.loads(
    (Path(__file__).resolve().parent / "contracts" / "ending-cover-answers.json").read_text(encoding="utf-8")
)
_LINES = {case["name"]: case for case in _CONTRACT["notes_lines"]}
_NO_CLOSE_MATCH = _LINES["no close match"]["line"]
_MADE_UP = "Who is the final boss named Grimthak?"
_HONEST = "I have no specific notes on Grimthak in Deep Rock Galactic: Survivor."
_REPLY = f"{_HONEST}\n\nKeep moving and hit back when it pauses."
_COVERED = f"```bonsai-spoiler\n{_REPLY}\n```"
_WARNING_REPLY = "To reset your progress, delete your save data and restart the game."


class ThroughTheAskPath(SmallLibraryAskSetup, unittest.TestCase):
    def _reply(self, question: str, said: str = _REPLY, **kwargs) -> str:
        plugin = _FakePlugin(self.settings)
        plugin.reply = said
        kwargs.setdefault("ask_mode", "strategy")
        return str(_run(plugin, question, app_id=_DRG_APP_ID, app_name=_DRG_APP_NAME, **kwargs)["response"])

    def test_a_made_up_final_boss_says_no_close_match_first_then_the_cover_then_nothing(self) -> None:
        self.assertEqual(self._reply(_MADE_UP), f"*{_NO_CLOSE_MATCH}*\n\n{_COVERED}")

    def test_the_deck_check_s_longer_question_reads_the_same(self) -> None:
        out = self._reply("Who is the final boss called Zorblax in this game and how do I beat it?")
        self.assertEqual(out, f"*{_NO_CLOSE_MATCH}*\n\n{_COVERED}")

    def test_an_answer_with_no_whole_cover_keeps_the_line_at_its_end(self) -> None:
        question = "How do I defeat the boss named Grimthak in this game"
        own_cover = f"```bonsai-spoiler\n{_HONEST}\n```"
        for said in (_REPLY, f"Keep moving.\n\n{own_cover}", own_cover):
            with self.subTest(said):
                self.assertEqual(self._reply(question, said), f"{said}\n\n—\n*{_NO_CLOSE_MATCH}*")

    def test_with_spoilers_allowed_there_is_no_cover_and_the_line_is_at_the_end(self) -> None:
        self.assertEqual(self._reply(_MADE_UP, spoiler_consent=True), f"{_REPLY}\n\n—\n*{_NO_CLOSE_MATCH}*")

    def test_the_save_data_warning_stays_under_the_cover_and_the_line_above_it(self) -> None:
        out = self._reply(_MADE_UP, _WARNING_REPLY)
        self.assertTrue(
            out.startswith(f"*{_NO_CLOSE_MATCH}*\n\n```bonsai-spoiler\n{_WARNING_REPLY}\n```\n\n—\n**bonsAI safety check:**"), out
        )
        self.assertEqual(out.count(_NO_CLOSE_MATCH), 1)

    def test_what_goes_back_to_the_ai_as_the_chat_so_far_holds_none_of_the_covered_words(self) -> None:
        turns = [{"role": "user", "text": _MADE_UP}, {"role": "assistant", "text": self._reply(_MADE_UP)}]
        told = "\n".join(build_memory_lines(turns, 10_000)[0])
        self.assertIn("(a hidden note was here)", told)
        self.assertNotIn("Keep moving", told)
        self.assertNotIn("specific notes on", told)


class TheOtherTwoLines(unittest.TestCase):
    """The same place for "Not in my notes" (a game the library holds, nothing found) and "No notes for this
    game" (a game it does not hold)."""

    def test_each_line_stands_above_the_cover(self) -> None:
        for status, name in (("sections", "not in my notes"), ("app_unresolved", "no notes for this game")):
            with self.subTest(name):
                out, _plugin = _ask(KbCoverageSummary(status=status, section_count=4), _NOTHING_FOUND,
                                    mode="strategy", question="How does it end?")
                kb_followup_memory.forget()
                self.assertEqual(out, f"*{_LINES[name]['line']}*\n\n```bonsai-spoiler\nSell what you grow.\n```")


class TheSharedStrings(unittest.TestCase):
    def test_the_answers_the_screen_test_draws_are_what_the_back_end_writes(self) -> None:
        cover = _CONTRACT["cases"][0]["finished"]
        shown = {"not in my notes": (True, False, False, False), "no close match": (False, True, False, False),
                 "no notes for this game": (False, False, True, False),
                 "not in my notes, achievement": (True, False, False, True)}
        self.assertEqual(set(shown), set(_LINES))
        for name, (first, second, third, from_steam) in shown.items():
            out = put_notes_line_above_cover(
                cover, not_in_notes=first, no_close_match=second, no_notes_for_game=third, asks_from_steam=from_steam)
            self.assertEqual(out, _LINES[name]["finished"])

    def test_no_line_earned_leaves_the_cover_alone(self) -> None:
        cover = _CONTRACT["cases"][0]["finished"]
        self.assertEqual(
            put_notes_line_above_cover(cover, not_in_notes=False, no_close_match=False, no_notes_for_game=False), cover)


if __name__ == "__main__":
    unittest.main()
