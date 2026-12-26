"""Plan 109 lane KF1: a bare follow-up after "I have no notes on X" is not handed loose notes.

Run through the real ask path against a small real library and a real chat file on disk, with only
the model stood in for. What a person would notice on the Deck: ask about a made-up boss, get "I have
no notes on that" with "No close match" under it, then ask "what about its weak spot?" -- and the
second answer also says it has no notes and ends "No close match", instead of describing a real
boss's weak spot from a note that was never about the made-up one.

Every question is about Deep Rock Galactic: Survivor, running, in Strategy. The made-up boss attaches
two loosely related notes and has them held back (plan 107 lane KC). The bare follow-up, on its own,
finds the Glyphid Dreadnought's note by the words "weak spot" and today is sent it with no mark.

Plan 111 lane KF2: a follow-up that turns to a topic of its own ("what about swarms and swarmers?", as "what about
weapons?" in the real library) keeps its note; only one that carries on about the made-up boss is held back.
"""

import asyncio
import json
import os
import shutil
import tempfile
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.ask.game_ai_request import run_game_ai_request  # noqa: E402
from backend.chats import chat_slot_service  # noqa: E402
from backend.knowledge import kb_followup_memory  # noqa: E402
from backend.prompts import ollama_prompts  # noqa: E402
from backend.prompts.ollama_prompts import (  # noqa: E402
    TURN_FLAG_NAMED_THING_NOT_IN_NOTES,
    TURN_FLAG_NOTES_DO_NOT_COVER,
)
from test_game_ai_request_story_game_named import (  # noqa: E402
    _DRG_APP_ID,
    _DRG_APP_NAME,
    _HK_APP_ID,
    _HK_APP_NAME,
    SmallLibraryAskSetup,
    _FakePlugin,
)

_MADE_UP = "How do I defeat the boss named Grimthak in this game"
_REAL_BOSS = "How do I beat the Glyphid Dreadnought boss in Deep Rock Galactic Survivor?"
_BARE = "what about its weak spot?"
_NAMES_A_REAL_THING = "what about the Glyphid Dreadnought?"
_OWN_TOPIC = "what about swarms and swarmers?"
_NAMED = frozenset({TURN_FLAG_NOTES_DO_NOT_COVER, TURN_FLAG_NAMED_THING_NOT_IN_NOTES})


def _carry(on: bool):
    # create=True: before this change the switch does not exist, and the tests must fail on what a
    # turn does, not on a missing name.
    return patch.object(kb_followup_memory, "HELD_BACK_CARRY_ON", on, create=True)


class _ChatPlugin(_FakePlugin):
    """The stand-in plugin, with one saved chat per request read through the real chat file loader."""

    def __init__(self, settings, chats_dir, chat_id):
        super().__init__(settings)
        self._dir = chats_dir
        self._chat_id = chat_id
        self._chat_slots_store_lock = asyncio.Lock()
        self.reply = "I have no notes on that."

    def _chat_slots_settings_dir(self):
        return self._dir

    def _active_request_id(self):
        return 1

    def chat_for_request(self, _request_id):
        slot = chat_slot_service.load_slot(self._dir, self._chat_id)
        if not isinstance(slot, dict):
            return {}
        return {"id": slot["id"], "turns": slot.get("turns") or [], "subject": slot.get("subject")}


class _Turn:
    def __init__(self, plugin, result):
        self.call = plugin.ask_calls[0]
        self.result = result

    @property
    def context(self) -> str:
        return self.call.get("proton_log_attachment") or ""

    @property
    def reply(self) -> str:
        return str(self.result["response"])

    @property
    def listed(self) -> list:
        return [n["name"] for n in self.result["kb_attached_notes"]]


class HeldBackFollowupTests(SmallLibraryAskSetup, unittest.TestCase):
    def setUp(self):
        super().setUp()
        self.chats = tempfile.mkdtemp(prefix="p109-kf1-chats-")
        self.chat_a = chat_slot_service.create_slot(self.chats, label="chat a")["id"]
        self.chat_b = chat_slot_service.create_slot(self.chats, label="chat b")["id"]

    def tearDown(self):
        shutil.rmtree(self.chats, ignore_errors=True)
        super().tearDown()

    def _ask(self, question, chat_id=None, app_id=_DRG_APP_ID, app_name=_DRG_APP_NAME) -> _Turn:
        plugin = _ChatPlugin(self.settings, self.chats, chat_id or self.chat_a)
        result = asyncio.run(
            run_game_ai_request(
                plugin, question, "127.0.0.1:11434", app_id=app_id, app_name=app_name,
                ask_mode="strategy",
            )
        )
        return _Turn(plugin, result)

    def _saved_subject(self, chat_id=None):
        return chat_slot_service.load_slot(self.chats, chat_id or self.chat_a)["subject"]

    def _assert_held_back(self, turn: _Turn):
        """What the Deck shows on a held-back turn: no note reached the AI, none is listed, the AI was
        told the notes do not cover it, and the reply ends "No close match"."""
        for fragment in ("Glyphid Dreadnought", "weak spot", "Local knowledge base"):
            self.assertNotIn(fragment, turn.context)
        self.assertEqual(turn.listed, [])
        self.assertEqual(turn.call["turn_flags"], _NAMED)
        self.assertIn("No close match in my notes", turn.reply)

    def _assert_given_the_note(self, turn: _Turn):
        self.assertIn("Glyphid Dreadnought", turn.context)
        self.assertIn("Glyphid Dreadnought", turn.listed)
        self.assertNotIn("No close match", turn.reply)

    # -- the bug ---------------------------------------------------------------------------

    def test_a_bare_follow_up_after_a_held_back_turn_is_sent_no_notes_and_ends_no_close_match(self):
        with _carry(True):
            self._assert_held_back(self._ask(_MADE_UP))
            self._assert_held_back(self._ask(_BARE))

    def test_with_the_switch_off_nothing_changes_the_bare_follow_up_still_gets_the_note(self):
        with _carry(False):
            self._assert_held_back(self._ask(_MADE_UP))
            self._assert_given_the_note(self._ask(_BARE))
            # And the chat file holds what it always did: the top note's name, no mark.
            self.assertEqual(self._saved_subject(), {"game_key": f"appid:{_DRG_APP_ID}", "subject": "Glyphid Dreadnought"})

    def test_the_switch_is_off_as_shipped(self):
        self.assertIs(kb_followup_memory.HELD_BACK_CARRY_ON, False)
        self._assert_held_back(self._ask(_MADE_UP))
        self._assert_given_the_note(self._ask(_BARE))
        self.assertNotIn("held_back", self._saved_subject())

    def test_a_follow_up_about_a_topic_of_its_own_keeps_its_note(self):
        """Nothing in it is a note's title, so only the topic word itself can save the note."""
        with _carry(False):
            self._ask(_MADE_UP)
            today = self._ask(_OWN_TOPIC)
        kb_followup_memory.forget()
        with _carry(True):
            self._assert_held_back(self._ask(_MADE_UP, chat_id=self.chat_b))
            turn = self._ask(_OWN_TOPIC, chat_id=self.chat_b)
        self.assertIn("Hollow Bough", turn.listed)
        self.assertIn("Kill the swarmers first", turn.context)
        self.assertNotIn(TURN_FLAG_NAMED_THING_NOT_IN_NOTES, turn.call["turn_flags"])
        self.assertEqual(turn.listed, today.listed)
        self.assertEqual(turn.reply, today.reply)

    # -- what clears the mark, and what keeps it ---------------------------------------------

    def test_a_follow_up_naming_a_real_thing_gets_its_note_and_clears_the_mark(self):
        with _carry(True):
            self._ask(_MADE_UP)
            self.assertTrue(self._saved_subject()["held_back"])
            self._assert_given_the_note(self._ask(_NAMES_A_REAL_THING))
            self.assertEqual(self._saved_subject(), {"game_key": f"appid:{_DRG_APP_ID}", "subject": "Glyphid Dreadnought"})

    def test_a_cleared_mark_stays_cleared_on_the_next_request(self):
        with _carry(True):
            self._ask(_MADE_UP)
            self._ask(_NAMES_A_REAL_THING)
            # A restart in between: the next request reads the chat file, which must not hold the old mark.
            kb_followup_memory.forget()
            self._assert_given_the_note(self._ask(_BARE))
            self.assertNotIn("held_back", self._saved_subject())

    def test_a_thank_you_and_a_second_bare_follow_up_keep_the_mark(self):
        with _carry(True):
            self._ask(_MADE_UP)
            self._ask("thank you very much")
            self._assert_held_back(self._ask(_BARE))
            self._assert_held_back(self._ask("and its weak spot?"))
            self.assertTrue(self._saved_subject()["held_back"])

    def test_real_boss_then_made_up_boss_then_a_bare_follow_up_is_not_handed_the_real_boss(self):
        with _carry(True):
            self._assert_given_the_note(self._ask(_REAL_BOSS))
            self._assert_held_back(self._ask(_MADE_UP))
            self._assert_held_back(self._ask(_BARE))

    # -- saved with the chat -------------------------------------------------------------------

    def test_the_mark_survives_a_restart_through_the_real_chat_loader(self):
        with _carry(True):
            self._ask(_MADE_UP)
            self.assertEqual(self._saved_subject(), {"game_key": f"appid:{_DRG_APP_ID}", "subject": "", "held_back": True})
            kb_followup_memory.forget()  # a plugin restart loses every in-memory record
            self._assert_held_back(self._ask(_BARE))

    def test_a_question_about_another_game_clears_the_saved_mark_too(self):
        # The auditor's case: a Strategy question about another game that names nothing (and finds no
        # note) dropped the mark in memory only, so after a restart the first game's bare follow-up was
        # still treated as held back.
        with _carry(True):
            self._ask(_MADE_UP)
            self._ask("how do I get more money", app_id=_HK_APP_ID, app_name=_HK_APP_NAME)
            self.assertIsNone(self._saved_subject())
            kb_followup_memory.forget()  # a plugin restart: the next request reads the chat file
            self._assert_given_the_note(self._ask(_BARE))

    def test_an_old_chat_file_without_the_mark_behaves_as_today(self):
        path = chat_slot_service.slot_path(self.chats, self.chat_a)
        with open(path, encoding="utf-8") as f:
            slot = json.load(f)
        slot["subject"] = {"game_key": f"appid:{_DRG_APP_ID}", "subject": "Hollow Bough"}
        with open(path, "w", encoding="utf-8") as f:
            json.dump(slot, f)
        with _carry(True):
            turn = self._ask(_BARE)
        self.assertIn("Glyphid Dreadnought", turn.context)
        self.assertNotIn("held_back", self._saved_subject())

    def test_chat_a_mark_never_reaches_chat_b(self):
        with _carry(True):
            self._ask(_MADE_UP, chat_id=self.chat_a)
            self._assert_given_the_note(self._ask(_BARE, chat_id=self.chat_b))
            self._assert_held_back(self._ask(_BARE, chat_id=self.chat_a))
        self.assertTrue(os.path.isfile(chat_slot_service.slot_path(self.chats, self.chat_b)))

    # -- the instruction and the closing line agree ---------------------------------------------

    def test_the_ai_is_told_what_the_closing_line_says(self):
        with _carry(True):
            self._ask(_MADE_UP)
            turn = self._ask(_BARE)
        honest = ollama_prompts._honest_unknown_line(turn.call["turn_flags"])
        self.assertIn("NOTES GAP", honest)
        self.assertTrue(ollama_prompts._headline_steps_aside(turn.call["turn_flags"]))
        self.assertIn("No close match in my notes", turn.reply)
        self.assertNotIn("Not in my notes", turn.reply)


class HeldBackMarkRecordTests(unittest.TestCase):
    """The mark in the follow-up memory itself, below the ask path."""

    _GAME = {"app_id": "1", "app_name": "", "text_resolved_title": ""}

    def tearDown(self):
        kb_followup_memory.forget()

    def test_switch_off_record_turn_is_remember_exactly(self):
        with _carry(False):
            changed = kb_followup_memory.record_turn(**self._GAME, subject="", chat_id="c", held_back=True)
        self.assertFalse(changed)
        self.assertIsNone(kb_followup_memory.snapshot("c"))

    def test_a_blank_subject_with_the_mark_is_seeded_back_and_a_cleared_mark_saves_as_none(self):
        kb_followup_memory.seed("c", {"game_key": "appid:1", "subject": "", "held_back": True})
        with _carry(True):
            self.assertTrue(kb_followup_memory.held_back_carries_on(
                "what about it", names_a_thing=False, chat_id="c", **self._GAME))
            self.assertTrue(kb_followup_memory.record_turn(**self._GAME, subject="", chat_id="c"))
        self.assertIsNone(kb_followup_memory.snapshot("c"))

    def test_another_game_does_not_carry_the_mark(self):
        kb_followup_memory.seed("c", {"game_key": "appid:2", "subject": "", "held_back": True})
        with _carry(True):
            self.assertFalse(kb_followup_memory.held_back_carries_on(
                "what about it", names_a_thing=False, chat_id="c", **self._GAME))

    def test_the_chat_file_keeps_a_marked_record_and_drops_an_unmarked_blank_one(self):
        clean = chat_slot_service._normalize_subject
        self.assertEqual(clean({"game_key": "appid:1", "subject": "", "held_back": True}),
                         {"game_key": "appid:1", "subject": "", "held_back": True})
        self.assertIsNone(clean({"game_key": "appid:1", "subject": "", "held_back": False}))
        self.assertEqual(clean({"game_key": "appid:1", "subject": "x"}), {"game_key": "appid:1", "subject": "x"})


if __name__ == "__main__":
    unittest.main()
