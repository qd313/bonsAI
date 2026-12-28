"""Title: Questions and answers that could not be written into their chat yet

Purpose: When a chat's file cannot be written (the storage is full, the chat folder locked), the question or
answer that was to go into it is held here, in memory. The next write to that chat puts what is held in first, so
the file gets them in the order they were said.

Used for: chat_turn_recorder.py, which writes every question and answer through ``write_in_order``.

Solves: An answer that could not be written was gone from the chat for good, though the person had read it, and
an answer whose question had failed would have been written in alone.

Does not: Try again by itself, or outlive the plugin: what is held is lost with a restart, as the words on the
screen are. It does not decide what the person is told; the caller does that with the error raised here.
"""

import asyncio
from typing import Any, Callable

# Ten questions and their answers. A disk that stays full lets the oldest go.
MAX_HELD = 20

Write = Callable[[str], Any]  # in: the chat's id


def _held(plugin) -> dict[str, list[Write]]:
    held = getattr(plugin, "_unsaved_chat_turns", None)
    if held is None:
        held = plugin._unsaved_chat_turns = {}
    return held


async def write_in_order(plugin, chat_id: str, write: Write) -> Any:
    """Run what is held for this chat, then ``write``, under the store's lock. Gives back what ``write`` gives.

    A write that fails is held, with everything after it, and its error is raised."""
    async with plugin._chat_slots_store_lock:
        waiting = [*_held(plugin).pop(chat_id, []), write]
        result = None
        while waiting:
            try:
                result = await asyncio.to_thread(waiting[0], chat_id)
            except Exception:
                _held(plugin)[chat_id] = waiting[-MAX_HELD:]
                raise
            waiting.pop(0)
        return result
