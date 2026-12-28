"""Title: What stands between the question and its answer, told before the answer's first word

Purpose: Some lines are drawn between a question and its answer, such as "The chat summed itself up before
this answer". What they say is settled before the AI writes, so it is put where the screen's next status
poll reads it, and given back for an answer that is stopped.
Used for: game_ai_request.py publishes which of the person's own notes the answer reads, chat_memory_step.py
the summing-up mark; main.py copies the facts onto a pending status and background_ask_rpc.py onto the ended
one, which chat_turn_recorder.py reads the mark from for an answer that "Clear session" stops.
Solves: These facts used to arrive after the answer. Their lines then came in above an answer already on
screen, and the page moved.
Does not: Decide any of these facts, or save them into the chat file.
"""
from __future__ import annotations

from typing import Any

from backend.spoilers.ending_question_cover import ASKED_FOR_THE_ENDING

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


def lines_above(plugin: Any, request_id: Any) -> dict[str, Any]:
    """The facts published for ``request_id``, so the status that ends it still carries them. Empty when none."""
    lock = getattr(plugin, "_partial_response_lock", None)
    if lock is None:
        return {}
    with lock:
        snap = plugin._partial_stream_snapshot
        return dict(snap.get(LINES_ABOVE_KEY) or {}) if snap.get("request_id") == request_id else {}


def ending_mark_of_a_stopped_answer(plugin: Any, request_id: Any) -> str:
    """``ASKED_FOR_THE_ENDING`` when the stopped answer was under the cover for an ending, else "". Without it a
    name in the question would open the cover over the words that were kept."""
    lock = getattr(plugin, "_partial_response_lock", None)
    if lock is None:
        return ""
    with lock:
        snap = plugin._partial_stream_snapshot
        covered = snap.get("request_id") == request_id and snap.get("asked_entity") == ASKED_FOR_THE_ENDING
    return ASKED_FOR_THE_ENDING if covered else ""


def summary_mark_of_a_stopped_answer(plugin: Any, request_id: Any, words: str) -> str:
    """The summing-up mark a stopped answer keeps, so its line stays where it was. ``words`` is what the
    answer kept; with none there is no answer to stand above, and no mark. Call it before the snapshot goes."""
    return str(lines_above(plugin, request_id).get("chat_summary") or "") if words else ""
