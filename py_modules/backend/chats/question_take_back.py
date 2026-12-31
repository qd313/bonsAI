"""Title: A question that got an offer instead of an answer leaves no trace in its chat

Purpose: A question is saved into its chat the moment it is accepted. When the look before the answer finds an offer
to change a setting, no answer is written, and this takes the question out again: the chat is as it stood before,
and a chat that was made only for this question is deleted.
Used for: background_ask_rpc.py (`note_chat_before`, before the question is saved), settings_wish_look.py
(`take_question_back`, when the offer is found) and chat_slot_rpc.py (`note_new_chat`).
Solves: A chat that ended on a question nobody answered, or an empty chat named after a request for larger letters.
Does not: Delete a chat that holds any turn, that was there before the question, or that the person has named.
How it works: Saving first and taking back later keeps one way of saving for every question: a Stop, a failure or
a restart of the plugin finds the question where it always is, and an answer after a look that found nothing reads
the same chat as one with no look. Only an offer is undone.
Gotchas: "Made for this question" is known from `create_chat_slot` in this run of the plugin: the chat was asked for
with these words, or as an unnamed one. That note is used once, by the first question the chat gets.
"""

from __future__ import annotations

import asyncio
import os
from dataclasses import dataclass
from typing import Any, Optional

import decky

from backend.chats import chat_slot_service, unsaved_turns
from backend.core.failure_words import file_error
from backend.knowledge import kb_followup_memory

logger = decky.logger


@dataclass
class ChatBefore:
    """How the chat stood before the question was saved into it."""

    chat_id: str
    slot: Optional[dict]  # None: it did not exist
    made_for_this: bool
    remembered: Any  # kb_followup_memory's record
    order: list[str]  # the chat list's ids as they stood


def _new_chats(plugin: Any) -> dict[str, str]:
    notes = getattr(plugin, "_new_chats_for_a_question", None)
    if notes is None:
        notes = plugin._new_chats_for_a_question = {}
    return notes


def note_new_chat(plugin: Any, chat_id: str, first_question: str) -> None:
    """A chat has just been made. ``first_question``: the words it was made for, "" for an unnamed one."""
    _new_chats(plugin)[chat_id] = first_question


def made_for(plugin: Any, chat_id: str, question: str) -> bool:
    """Whether this chat was made for this question. Asked once for every accepted question, which ends the note."""
    words = _new_chats(plugin).pop(chat_id, None)
    return words is not None and words in ("", question)


async def note_chat_before(plugin: Any, chat_id: str, new_for_this: bool) -> Optional[ChatBefore]:
    """Before the question is saved. None when it cannot be taken back again, so nothing should be looked for: there
    is no chat to save into, or words are still waiting to be written into it."""
    if not chat_id or unsaved_turns.holds(plugin, chat_id):
        return None
    settings_dir = plugin._chat_slots_settings_dir()
    problems: list[str] = []
    async with plugin._chat_slots_store_lock:
        slot = await asyncio.to_thread(chat_slot_service.load_slot, settings_dir, chat_id, logger, problems)
        rows = await asyncio.to_thread(chat_slot_service.list_slot_summaries, settings_dir, logger)
    if problems:
        return None
    order = [str(row.get("id") or "") for row in rows]
    return ChatBefore(chat_id, slot, new_for_this or slot is None, kb_followup_memory.copy_record(chat_id), order)


async def take_question_back(plugin: Any, before: ChatBefore, request_id: int) -> tuple[bool, str]:
    """Undo the saved question. Out: whether the chat made for it is gone now, and "" or the real error of a write
    that failed (no folder path). A chat whose file is gone while the list could not be written counts as gone."""
    kb_followup_memory.put_back_record(before.chat_id, before.remembered)
    settings_dir = plugin._chat_slots_settings_dir()
    async with plugin._chat_slots_store_lock:
        try:
            gone = await asyncio.to_thread(
                chat_slot_service.remove_question_turn, settings_dir, before.chat_id, request_id, before.slot,
                delete_if_empty=before.made_for_this, order=before.order, logger=logger,
            )
            return gone, ""
        except (OSError, RuntimeError) as exc:
            logger.exception("chat_slots: the question an offer replaced could not be taken out of its chat again")
            file_left = os.path.exists(chat_slot_service.slot_path(settings_dir, before.chat_id))
            return before.made_for_this and not file_left, file_error(exc.__cause__ or exc)
