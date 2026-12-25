"""Title: An answer's second part is kept in its chat, and a chat without one is untouched

Purpose: Save a second part ("the rest", or the steps) into an answer that is already in a chat, and read the
chat file back as a restarted plugin would. Then read and write a chat that has no second part and compare the
bytes: people have such chats on disk, and nothing about them may change.
Used for: plan 117, lane G5.
Solves: A second part as an answer of its own would have been dropped by the screen, counted against the 200
answers a chat keeps, and could have marked the finished short answer as stopped.
Does not: Write a second part with an AI, or draw one.
"""

from __future__ import annotations

import json
import os
import unittest
from typing import Any, Optional

from test_auto_mode_join import Plugin, _RealAskHarness  # also installs the stubs

from backend.chats import chat_turn_recorder  # noqa: E402
from backend.chats.chat_slot_service import (  # noqa: E402
    MAX_TURN_TEXT_LEN,
    MAX_TURNS_PER_SLOT,
    append_turn,
    index_path,
    load_slot,
    save_slot,
    slot_path,
)

SHORT = "Bait the lunge, then hit him twice."
LONG = "He has three attacks.\n\n1. The lunge.\n2. The slam.\n\nHeal only after the slam."
THOUGHT = {"text": "He is a boss in the Soul Sanctum.", "seconds": 7, "tokens": 12}
DETAILS = {"route": "ollama", "success": True, "context_chips": [{"id": "model", "label": "gemma"}], "overflow_skips": [],
           "kb_attached_notes": []}

# A chat file as this plugin wrote it before an answer could have a second part, with every mark a turn can carry.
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


class ASecondPartInAChatFile(_RealAskHarness):
    def _chat(self) -> tuple[str, str]:
        """A chat with one question and its finished short answer: the chat's id and the answer's."""
        chat = self.new_chat()
        append_turn(self.tmp, chat, role="user", text="Soul Master tips")
        saved = append_turn(self.tmp, chat, role="assistant", text=SHORT)
        assert saved is not None
        return chat, saved["turns"][-1]["id"]

    def _bytes(self, chat: str) -> bytes:
        with open(slot_path(self.tmp, chat), "rb") as f:
            return f.read()

    def _answer(self, chat: str) -> dict[str, Any]:
        slot = load_slot(self.tmp, chat)
        assert slot is not None
        return [t for t in slot["turns"] if t["role"] == "assistant"][-1]

    async def _save(self, chat: str, turn: str, text: str = LONG, part: str = "more", status: str = "done",
                    reasoning: Optional[dict] = None, details: Optional[dict] = None) -> bool:
        return await chat_turn_recorder.record_second_part(
            self.plugin, slot_id=chat, turn_id=turn, part=part, text=text, status=status, reasoning=reasoning,
            details=details)

    async def test_a_chat_without_a_second_part_is_byte_for_byte_as_before(self) -> None:
        os.makedirs(os.path.dirname(slot_path(self.tmp, "x")), exist_ok=True)
        before = _as_saved(CHAT_BEFORE)
        with open(slot_path(self.tmp, CHAT_BEFORE["id"]), "wb") as f:
            f.write(before)
        slot = load_slot(self.tmp, CHAT_BEFORE["id"])
        assert slot is not None
        self.assertEqual(slot, CHAT_BEFORE)
        save_slot(self.tmp, slot)
        self.assertEqual(self._bytes(CHAT_BEFORE["id"]), before)

    async def test_a_new_answer_without_one_has_only_the_fields_it_always_had(self) -> None:
        chat, _turn = self._chat()
        self.assertEqual(set(self._answer(chat)), {*_PLAIN, "id", "role", "text"})

    async def test_a_second_part_survives_a_restart(self) -> None:
        chat, turn = self._chat()
        self.assertIs(await self._save(chat, turn, reasoning=THOUGHT, details=DETAILS), True)
        restarted = Plugin()
        opened = (await restarted.get_chat_slot(chat))["slot"]
        answer = opened["turns"][-1]
        self.assertEqual(answer["more"],
                         {"part": "more", "text": LONG, "status": "done", "reasoning": THOUGHT, "details": DETAILS})
        self.assertEqual((answer["id"], answer["text"]), (turn, SHORT))
        # And through the next question's own save.
        append_turn(self.tmp, chat, role="user", text="and Hornet?")
        slot = load_slot(self.tmp, chat)
        assert slot is not None
        self.assertEqual(slot["turns"][1], answer)

    async def test_only_the_answer_it_belongs_to_changes(self) -> None:
        chat, turn = self._chat()
        append_turn(self.tmp, chat, role="user", text="and Hornet?")
        append_turn(self.tmp, chat, role="assistant", text="Jump over her needle.")
        before = load_slot(self.tmp, chat)
        with open(index_path(self.tmp), "rb") as f:
            index_before = f.read()
        self.assertTrue(await self._save(chat, turn, part="steps"))
        after = load_slot(self.tmp, chat)
        assert before is not None and after is not None
        self.assertEqual(after["turns"][1].pop("more"), {"part": "steps", "text": LONG, "status": "done"})
        self.assertEqual(after, before)
        with open(index_path(self.tmp), "rb") as f:
            self.assertEqual(f.read(), index_before)

    async def test_a_stop_in_the_second_part_leaves_the_first_one_finished(self) -> None:
        for status in ("stopped", "failed"):
            with self.subTest(status):
                chat, turn = self._chat()
                self.assertTrue(await self._save(chat, turn, text="He has three", status=status))
                answer = self._answer(chat)
                self.assertNotIn("outcome", answer)
                self.assertEqual(answer["text"], SHORT)
                self.assertEqual(answer["more"], {"part": "more", "text": "He has three", "status": status})

    async def test_with_no_words_nothing_is_written(self) -> None:
        chat, turn = self._chat()
        before = self._bytes(chat)
        for nothing in ("", "  \n"):
            self.assertIs(await self._save(chat, turn, text=nothing, status="stopped"), False)
        self.assertEqual(self._bytes(chat), before)

    async def test_a_second_try_takes_the_place_of_a_stopped_one_but_never_of_a_finished_one(self) -> None:
        chat, turn = self._chat()
        self.assertTrue(await self._save(chat, turn, text="He has", status="stopped"))
        self.assertFalse(await self._save(chat, turn, text="", status="failed"))
        self.assertEqual(self._answer(chat)["more"]["text"], "He has")
        self.assertTrue(await self._save(chat, turn))
        for part, status in (("more", "stopped"), ("more", "done"), ("steps", "done")):
            self.assertFalse(await self._save(chat, turn, text="He", part=part, status=status))
        self.assertEqual(self._answer(chat)["more"], {"part": "more", "text": LONG, "status": "done"})

    async def test_a_part_with_no_finished_answer_to_belong_to_is_not_saved(self) -> None:
        chat, turn = self._chat()
        slot = load_slot(self.tmp, chat)
        assert slot is not None
        question = slot["turns"][0]["id"]
        append_turn(self.tmp, chat, role="user", text="and Hornet?")
        append_turn(self.tmp, chat, role="assistant", text="Jump ov", outcome="stopped")
        stopped = self._answer(chat)["id"]
        before = self._bytes(chat)
        for where in ((chat, question), (chat, stopped), (chat, "gone"), (chat, ""), ("no-such-chat", turn), ("", turn)):
            with self.subTest(where):
                self.assertIs(await self._save(*where), False)
        self.assertIs(await self._save(chat, turn, part="other"), False)
        self.assertIs(await self._save(chat, turn, status="pending"), False)
        self.assertEqual(self._bytes(chat), before)
        self.assertFalse(os.path.exists(slot_path(self.tmp, "no-such-chat")))

    async def test_the_cap_counts_one_answer(self) -> None:
        chat, _turn = self._chat()
        slot = load_slot(self.tmp, chat)
        assert slot is not None
        pair = slot["turns"]
        slot["turns"] = [{**t, "id": f"{t['id'][:30]}-{n}"} for n in range(MAX_TURNS_PER_SLOT // 2) for t in pair]
        save_slot(self.tmp, slot)
        for turn in [t["id"] for t in slot["turns"] if t["role"] == "assistant"][:3]:
            self.assertTrue(await self._save(chat, turn))
        after = load_slot(self.tmp, chat)
        assert after is not None
        self.assertEqual([t["id"] for t in after["turns"]], [t["id"] for t in slot["turns"]])
        self.assertEqual(len(after["turns"]), MAX_TURNS_PER_SLOT)

    async def test_an_unreadable_second_part_in_a_file_is_dropped_and_the_answer_kept(self) -> None:
        good = {"part": "more", "text": LONG, "status": "done"}
        for raw in (None, "x", [], {}, {**good, "text": " "}, {**good, "text": 5}, {**good, "part": "all"},
                    {**good, "part": ["more"]}, {**good, "status": ""}, {**good, "status": {}}):
            with self.subTest(raw):
                self.assertEqual(self._read_back(raw), None)
        self.assertEqual(self._read_back({**good, "reasoning": "x", "details": 3, "other": 1}), good)
        self.assertEqual(len(self._read_back({**good, "text": "a" * (MAX_TURN_TEXT_LEN + 5)})["text"]), MAX_TURN_TEXT_LEN)

    def _read_back(self, raw: Any) -> Any:
        chat = json.loads(json.dumps(CHAT_BEFORE))
        chat["turns"][1]["more"] = raw
        chat["turns"][0]["more"] = {"part": "more", "text": LONG, "status": "done"}  # a question never has one
        chat["turns"][3]["more"] = chat["turns"][0]["more"]  # nor an answer that is not a finished one
        os.makedirs(os.path.dirname(slot_path(self.tmp, "x")), exist_ok=True)
        with open(slot_path(self.tmp, chat["id"]), "w", encoding="utf-8") as f:
            json.dump(chat, f)
        slot = load_slot(self.tmp, chat["id"])
        assert slot is not None
        more = slot["turns"][1].pop("more", None)
        self.assertEqual(slot, CHAT_BEFORE)
        return more


class TheFinishedStatusNamesItsAnswer(_RealAskHarness):
    """The screen, and whoever writes the second part, need to say which answer they mean."""

    async def test_the_finished_status_holds_the_id_of_the_answer_in_the_chat(self) -> None:
        chat = self.new_chat()
        for question in ("Soul Master tips", "and Hornet?"):
            seen = await self.ask(question, "speed", chat)
            self.assertIsNone(seen["pending"].get("turn_id"), "an answer still being written has none")
            saved = self.saved_answer(chat)
            self.assertEqual((seen["done"]["status"], seen["done"]["turn_id"]), ("completed", saved["id"]))
            self.assertIs(seen["done"]["kept_in_chat"], True)
            self.assertIs(await chat_turn_recorder.record_second_part(
                self.plugin, slot_id=seen["done"]["chat_slot_id"], turn_id=seen["done"]["turn_id"], part="more",
                text=LONG, status="done"), True)
            self.assertEqual(self.saved_answer(chat)["more"]["text"], LONG)

    async def test_an_answer_that_is_in_no_chat_has_none(self) -> None:
        done = (await self.ask("Soul Master tips", "speed"))["done"]
        self.assertEqual((done["status"], done["turn_id"], done["kept_in_chat"]), ("completed", None, False))


if __name__ == "__main__":
    unittest.main()
