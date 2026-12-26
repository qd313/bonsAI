"""Title: A saved answer has its own id, and an older chat reads back as it was

Purpose: Read and write a chat file as an earlier version wrote it and compare the bytes: people have such chats
on disk, and nothing about them may change. Open one whose answer holds a field this version does not keep. And
ask a question the real way, to see that the finished status names the answer it saved.
Used for: backend.chats.chat_slot_service and the background Ask's last status. CHAT_BEFORE is also the chat
that test_answer_how_it_went_saved.py marks.
Solves: A new field on a saved answer could rewrite, or stop opening, every chat a person already has.
Does not: Draw a chat, or mark an answer.
"""

from __future__ import annotations

import json
import os
import unittest
from typing import Any

from test_auto_mode_join import Plugin, _RealAskHarness  # also installs the stubs

from backend.chats.chat_slot_service import append_turn, load_slot, save_slot, slot_path  # noqa: E402

SHORT = "Bait the lunge, then hit him twice."
THOUGHT = {"text": "He is a boss in the Soul Sanctum.", "seconds": 7, "tokens": 12}
DETAILS = {"route": "ollama", "success": True, "context_chips": [{"id": "model", "label": "gemma"}], "overflow_skips": [],
           "kb_attached_notes": []}

# A chat file as an earlier version wrote it, with the marks a turn can carry.
_PLAIN = {"app_id": "367520", "app_name": "Hollow Knight", "asked_entity": "", "attachment_refs": [], "created_at": 1750000000,
          "display_text": "", "request_id": None, "spoiler_consent": False, "transparency": None}
CHAT_BEFORE: dict[str, Any] = {
    "created_at": 1750000000, "declined_title": "", "id": "an-older-chat", "label": "Soul Master tips",
    "label_by_hand": False, "origin_app_id": "367520", "origin_app_name": "Hollow Knight", "subject": None, "summary": None,
    "updated_at": 1750000100,
    "turns": [
        {**_PLAIN, "id": "q1", "role": "user", "text": "Soul Master tips", "request_id": 3,
         "attachment_refs": [{"name": "a.jpg", "path": "/x/a.jpg", "source": "recent"}]},
        {**_PLAIN, "id": "a1", "role": "assistant", "text": SHORT, "asked_entity": "Soul Master", "spoiler_consent": True,
         "transparency": {**DETAILS, "user_notes_attached": [], "user_notes_off_count": 0},
         "reasoning": THOUGHT, "chat_summary": "written",
         "auto_pick": {"mode": "strategy", "reason_key": "boss", "reason": "this reads like a boss question."},
         "strategy_guide_branches": {"question": "Where are you?", "options": [{"id": "a", "label": "At his door"},
                                                                               {"id": "b", "label": "Second phase"}]}},
        {**_PLAIN, "id": "q2", "role": "user", "text": "and then \u201cGrubfriend\u201d?", "display_text": "I'm at: grubs"},
        {**_PLAIN, "id": "a2", "role": "assistant", "text": "Go to", "outcome": "stopped", "rest_missing": "lost"},
        {**_PLAIN, "id": "q3", "role": "user", "text": "again"},
        {**_PLAIN, "id": "a3", "role": "assistant", "text": "Ollama request failed.", "outcome": "failed",
         "low_memory": {"available_mb": 3000, "needed_mb": 4000, "left_mb": -1000, "limit_mb": 1500}},
    ],
}


def _as_saved(chat: dict[str, Any]) -> bytes:
    return json.dumps(chat, indent=2, sort_keys=True).replace("\n", os.linesep).encode("utf-8")


class AnOlderChatFile(_RealAskHarness):
    def _write(self, chat: dict[str, Any]) -> bytes:
        os.makedirs(os.path.dirname(slot_path(self.tmp, "x")), exist_ok=True)
        data = _as_saved(chat)
        with open(slot_path(self.tmp, chat["id"]), "wb") as f:
            f.write(data)
        return data

    def _bytes(self, chat: str) -> bytes:
        with open(slot_path(self.tmp, chat), "rb") as f:
            return f.read()

    async def test_it_is_byte_for_byte_as_before(self) -> None:
        before = self._write(CHAT_BEFORE)
        slot = load_slot(self.tmp, CHAT_BEFORE["id"])
        assert slot is not None
        self.assertEqual(slot, CHAT_BEFORE)
        save_slot(self.tmp, slot)
        self.assertEqual(self._bytes(CHAT_BEFORE["id"]), before)

    async def test_an_answer_that_holds_a_more_opens_with_its_first_part_as_before(self) -> None:
        # A test build kept a longer second part under "more", inside the answer. It is not read any more.
        chat = json.loads(json.dumps(CHAT_BEFORE))
        chat["turns"][1]["more"] = {"part": "more", "text": "He has three attacks.", "status": "done"}
        self._write(chat)
        opened = (await Plugin().get_chat_slot(chat["id"]))["slot"]
        self.assertEqual(opened["turns"], CHAT_BEFORE["turns"])

    async def test_a_new_answer_has_only_the_fields_it_always_had(self) -> None:
        chat = self.new_chat()
        append_turn(self.tmp, chat, role="user", text="Soul Master tips")
        saved = append_turn(self.tmp, chat, role="assistant", text=SHORT)
        assert saved is not None
        self.assertEqual(set(saved["turns"][-1]), {*_PLAIN, "id", "role", "text"})


class TheFinishedStatusNamesItsAnswer(_RealAskHarness):
    """The finished status says which saved answer it is."""

    async def test_the_finished_status_holds_the_id_of_the_answer_in_the_chat(self) -> None:
        chat = self.new_chat()
        for question in ("Soul Master tips", "and Hornet?"):
            seen = await self.ask(question, "speed", chat)
            self.assertIsNone(seen["pending"].get("turn_id"), "an answer still being written has none")
            saved = self.saved_answer(chat)
            self.assertEqual((seen["done"]["status"], seen["done"]["turn_id"]), ("completed", saved["id"]))
            self.assertIs(seen["done"]["kept_in_chat"], True)

    async def test_an_answer_that_is_in_no_chat_has_none(self) -> None:
        done = (await self.ask("Soul Master tips", "speed"))["done"]
        self.assertEqual((done["status"], done["turn_id"], done["kept_in_chat"]), ("completed", None, False))


if __name__ == "__main__":
    unittest.main()
