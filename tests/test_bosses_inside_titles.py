"""Title: Bosses inside a longer title are covered by their own names

Purpose: Ask through the real ask path beside notes titled with a bracket and notes holding several bosses. A boss
the question did not name is covered under the name an answer writes, live and finished, in the thinking, on the
choice buttons, in the step list and in the notes the screen is told of; naming him opens him, and only him.
Used for: name_in_place_titles.py, by way of game_ai_request.py and build_live_spoiler_cover.
Solves: Only the whole title was looked for, "Doopliss (Chapter 4 boss)". An answer never writes that.
Does not: Draw anything, or decide what a title's names are (test_name_in_place_titles.py).

How it works: test_boss_titled_with_a_place.py's setup with other notes in the small library.
"""

from __future__ import annotations

import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_boss_titled_with_a_place as place  # noqa: E402
import test_game_ai_request_story_game_named as library  # noqa: E402
from test_game_ai_request_spoiler_cover import _text_outside_spoiler_fences  # noqa: E402

from backend.chats.chat_slot_service import _normalize_kb_attached_notes  # noqa: E402
from backend.chats.chat_summary_spoiler_chance import title_names_a_hidden_boss  # noqa: E402

STEEPLE = "Doopliss (Chapter 4 boss)"
JOINT = "Rawk Hawk, Magnus von Grapple and Cortez"
TOWER = "Victor and Shadowbeak (Tower boss)"
NOTES = (
    (2, "boss", STEEPLE, "Where to go past Greenpath: Doopliss waits in the steeple past Greenpath. Go there."),
    (2, "boss", JOINT, "Where to go past Greenpath: Rawk Hawk, Magnus von Grapple and Cortez wait past Greenpath."),
    (2, "boss", TOWER, "Where to go past Greenpath: Victor rides Shadowbeak in the tower past Greenpath."),
)
# Notes on other things, so the word search tells these notes' words apart.
UNRELATED = tuple((2, "item", f"Charm {n}", f"Charm {n} fills a notch and costs geo at the shop.") for n in range(12))
PROSE = (
    "Go west. Doopliss is fought in the steeple. Cortez has three forms. Rawk Hawk throws things. "
    "Shadowbeak hits hard. Bring full health."
)
MENU = (
    '\n\n```bonsai-strategy-branches\n{"question":"Have you met Doopliss yet?","options":['
    '{"id":"a","label":"Before Cortez"},{"id":"b","label":"Not yet"}]}\n```'
)
STEPS = {"title": "Past Greenpath", "items": [{"id": "1", "label": "Heal before Doopliss"}, {"id": "2", "label": "Go"}]}
THINKING = "The player asks about Greenpath. Doopliss is near. Cortez too."
HIDDEN_NAMES = ("Doopliss", "Cortez", "Rawk Hawk", "Shadowbeak")


class BossesInsideTitles(place.AskBesideNotes, unittest.IsolatedAsyncioTestCase):
    reply = PROSE + MENU
    steps = STEPS
    thinking = THINKING

    def setUp(self) -> None:
        with patch.object(library, "_SECTIONS", (*library._SECTIONS, *NOTES, *UNRELATED)):
            super().setUp()

    async def test_unnamed_bosses_are_covered_from_the_first_letter(self) -> None:
        polls, result, sent = await self._ask("where do I go past Greenpath?")

        for title in (STEEPLE, JOINT, TOWER):
            self.assertIn(title, sent, "the test needs the note to be found")
        for poll in polls:
            answer = str(poll.get("partial_response") or "").split("```bonsai-str")[0]
            outside = _text_outside_spoiler_fences(answer + "\n```\n")
            for start in ("Doop", "Cort", "Rawk", "Shadow"):
                self.assertNotIn(start, outside, answer)
                self.assertNotIn(start, str(poll.get("reasoning_partial") or ""))
        shown = _text_outside_spoiler_fences(str(result["response"]))
        for name in HIDDEN_NAMES:
            self.assertIn(name, str(result["response"]), "covered, not dropped")
            self.assertNotIn(name, shown)
            self.assertNotIn(name, str(result["reasoning_text"]))
            self.assertNotIn(name, repr(result["strategy_guide_branches"]))
        self.assertIn("Go west.", shown)
        self.assertEqual(result["strategy_checklist"]["items"][0]["label"], "Heal before this boss")

        listed = self._notes_named(result)
        for title in (STEEPLE, JOINT, TOWER):
            self.assertIs(listed[title].get("spoiler_protected"), True, title)
        # Each name also stands as an entry of its own: the check of a chat's summary reads only names.
        for name in (*HIDDEN_NAMES, "Victor", "Magnus von Grapple"):
            self.assertIs(listed[name].get("spoiler_protected"), True, name)

    async def test_naming_one_boss_opens_him_and_not_the_others_in_his_note(self) -> None:
        polls, result, _sent = await self._ask("how do I beat Cortez past Greenpath?")

        shown = _text_outside_spoiler_fences(str(result["response"]))
        self.assertIn("Cortez has three forms.", shown)
        for name in ("Doopliss", "Rawk Hawk", "Shadowbeak"):
            self.assertNotIn(name, shown)
        self.assertIn("Cortez has three forms.", str(polls[-1].get("partial_response")))
        listed = self._notes_named(result)
        self.assertIs(listed[JOINT].get("spoiler_protected"), True, "two of its three bosses are still unnamed")
        self.assertNotIn("Cortez", self._held(result))

    async def test_the_bracket_never_needs_typing(self) -> None:
        _polls, result, _sent = await self._ask("how do I beat Doopliss past Greenpath?")

        self.assertIn("Doopliss is fought in the steeple.", _text_outside_spoiler_fences(str(result["response"])))
        self.assertNotIn("spoiler_protected", self._notes_named(result)[STEEPLE])

    async def test_of_a_pair_only_the_typed_one_opens(self) -> None:
        _polls, result, _sent = await self._ask("how do I beat Victor past Greenpath?")

        self.assertNotIn("Shadowbeak", _text_outside_spoiler_fences(str(result["response"])))
        self.assertTrue(self._notes_named(result)[TOWER]["spoiler_protected"])

    async def test_a_pair_opens_when_both_are_typed(self) -> None:
        _polls, result, _sent = await self._ask("how do I beat Victor and Shadowbeak past Greenpath?")

        self.assertIn("Shadowbeak hits hard.", _text_outside_spoiler_fences(str(result["response"])))
        self.assertNotIn("spoiler_protected", self._notes_named(result)[TOWER])

    async def test_a_new_name_for_the_chat_may_not_name_him(self) -> None:
        _polls, result, _sent = await self._ask("where do I go past Greenpath?")
        turns = [{"role": "assistant", "transparency": {"kb_attached_notes": result["kb_attached_notes"]}}]

        for name in HIDDEN_NAMES:
            self.assertTrue(title_names_a_hidden_boss(f"Beating {name}", turns), name)
            typed = [{"role": "user", "text": f"who is {name}"}, *turns]
            self.assertFalse(title_names_a_hidden_boss(f"Beating {name}", typed), name)

    async def test_a_saved_chat_keeps_every_name(self) -> None:
        _polls, result, _sent = await self._ask("where do I go past Greenpath?")
        saved = _normalize_kb_attached_notes(result["kb_attached_notes"])

        self.assertEqual(self._held({"kb_attached_notes": saved}), self._held(result))

    @staticmethod
    def _held(result: dict) -> set[str]:
        """The names the screen keeps shut, read as protectedNamesFromNotes reads the notes."""
        return {
            name
            for note in result["kb_attached_notes"]
            if note.get("spoiler_protected") is True
            for name in (note["name"], note.get("spoiler_short_name"))
            if name
        }

if __name__ == "__main__":
    unittest.main()
