"""Title: What stands between the question and its answer, told before the answer's first word

Purpose: Some lines are drawn between a question and its answer, such as "The chat summed itself up before
this answer". What they say is settled before the AI writes, so it is put where the screen's next status
poll reads it, and given back for an answer that is stopped.
Used for: chat_memory_step.py publishes the summing-up mark; main.py copies the facts onto a pending status;
background_ask_rpc.py and chat_turn_recorder.py read the mark back when an answer ends early.
Solves: The mark used to arrive with the finished answer only. Its line then came in above an answer
already on screen, and the page moved.
Does not: Decide any of these facts, or save them into the chat file.
"""
from __future__ import annotations

from typing import Any

# The snapshot key holding the facts, each under the name the status carries it by.
LINES_ABOVE_KEY = "lines_above_answer"


def publish_lines_above(plugin: Any, request_id: Any, **facts: Any) -> None:
    """Put ``facts`` into the live snapshot of ``request_id``. Another question by now: nothing is written."""
    lock = getattr(plugin, "_partial_response_lock", None)
    if not isinstance(request_id, int) or lock is None:
        return
    with lock:
        snap = getattr(plugin, "_partial_stream_snapshot", None)
        if isinstance(snap, dict) and snap.get("request_id") == request_id:
            snap[LINES_ABOVE_KEY] = {**(snap.get(LINES_ABOVE_KEY) or {}), **facts}


def summary_mark_of_a_stopped_answer(plugin: Any, request_id: Any, words: str) -> str:
    """The summing-up mark a stopped answer keeps, so its line stays where it was. ``words`` is what the
    answer kept; with none there is no answer to stand above, and no mark. Call it before the snapshot goes."""
    lock = getattr(plugin, "_partial_response_lock", None)
    if not words or lock is None:
        return ""
    with lock:
        snap = plugin._partial_stream_snapshot
        facts = snap.get(LINES_ABOVE_KEY) if snap.get("request_id") == request_id else None
        return str((facts or {}).get("chat_summary") or "")
