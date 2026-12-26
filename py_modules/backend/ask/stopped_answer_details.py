"""Title: What "Show details" holds for an answer that was stopped

Purpose: A stopped answer keeps the words it had written, so it keeps what went into them too: the notes
it was given, the model, the mode and the other facts already settled when the AI was asked. This file
keeps those facts while the answer is written and, at the Stop, builds the record the screen reads right
away and the shorter form the chat file keeps. An answer that broke off on its own gets the same record.
Used for: game_ai_request.py (keeps the facts just before the AI is asked) and background_ask_rpc.py
(notes the model at the Stop, then builds the record from the words that were kept). chat_turn_recorder.py
does the same for an answer that "Clear session" stops.
Solves: The full record is built only when an answer ends, so a stopped one had none: the screen read the
previous answer's details, and after a chat change there were none at all.
Does not: Report anything only an answer that ended can say (reading speed, token counts, time taken,
what the Spy made up, the thinking), or give details to an answer stopped before any words. It never
raises: losing the details is the worst a failure here can do, never the answer or the Stop.

The facts are kept on the plugin beside the number of their question (``_stop_facts``), not in the live
snapshot the screen is painted from: they are nothing the screen reads while the answer is written.
"""

from __future__ import annotations

from typing import Any, Optional

import decky

from backend.answer.transparency_service import (
    build_ollama_route_snapshot,
    transparency_snapshot_for_chat_slot,
)
from backend.ask.answer_plan import AnswerPlan, length_and_thinking
from backend.ollama.model_policy import disclosure_for_model

logger = decky.logger

_FACTS_KEY = "facts"
_MODEL_KEY = "model"


def keep_facts_for_a_stop(
    plugin: Any,
    request_id: Optional[int],
    *,
    settings: dict,
    attachments: list,
    facts: dict,
    kb_attached_notes: list,
    answer_plan: Optional[AnswerPlan] = None,
    **snapshot_args: Any,
) -> None:
    """Keep what is settled before the AI is asked. ``facts`` are the parts of the AI's result already known;
    ``snapshot_args`` are the question, app and safety-check values ``build_ollama_route_snapshot`` takes."""
    try:
        kept = {
            "facts": {
                **facts,
                "reply_verbosity": length_and_thinking(answer_plan, settings)[0],
                "attachment_paths": [str(a.get("path")) for a in attachments if isinstance(a, dict) and a.get("path")],
            },
            "notes": kb_attached_notes,
            "args": snapshot_args,
        }
        _write(plugin, request_id, _FACTS_KEY, kept)
    except Exception:
        logger.exception("stopped_answer_details: could not keep this question's facts")


def note_model_at_stop(plugin: Any) -> None:
    """Call as Stop is pressed, while the model being asked is still named."""
    try:
        model = getattr(plugin, "_active_ollama_chat_model", None)
        if model:
            _write(plugin, plugin._background_state.get("request_id"), _MODEL_KEY, str(model))
    except Exception:
        logger.exception("stopped_answer_details: could not note the model at Stop")


def details_of_a_stopped_answer(plugin: Any, request_id: Any, words: str) -> Optional[dict]:
    """Make the screen's "Show details" this stopped answer's own, and give back what the chat file keeps.

    ``words`` is what the answer kept. With none, both are empty: an earlier answer's details must not stay
    up under this question. A stopped "Sum up" is not a question and touches nothing. A record that cannot be
    built is logged and leaves both empty, so the Stop still finishes.
    """
    try:
        return _build(plugin, request_id, words)
    except Exception:
        logger.exception("stopped_answer_details: could not build the stopped answer's record")
        plugin._last_input_transparency = None
        return None


def _build(plugin: Any, request_id: Any, words: str) -> Optional[dict]:
    if plugin._background_state.get("kind") == "sum_up":
        return None
    stored = _stored(plugin, request_id)
    kept, model = stored.get(_FACTS_KEY), stored.get(_MODEL_KEY)
    if not words or kept is None:
        plugin._last_input_transparency = None
        return None
    result = {**kept["facts"], "success": False}
    if model:
        result.update(model=model, model_policy_disclosure=disclosure_for_model(model))
    record = build_ollama_route_snapshot(
        ollama_result=result,
        base_response_text=words,
        response_text=words,
        applied=None,
        err_tail="",
        elapsed_seconds=None,
        **kept["args"],
    )
    plugin._last_input_transparency = {**record, "kb_attached_notes": kept["notes"]}
    return {**transparency_snapshot_for_chat_slot(record), "kb_attached_notes": kept["notes"]}


def _stored(plugin: Any, request_id: Any) -> dict:
    stored = getattr(plugin, "_stop_facts", None)
    return stored if isinstance(stored, dict) and stored.get("request_id") == request_id else {}


def _write(plugin: Any, request_id: Any, key: str, value: Any) -> None:
    """Keep one value for this question, dropping an earlier question's. Never awaits, so it needs no lock:
    the event loop is the only writer and reader."""
    if isinstance(request_id, int):
        plugin._stop_facts = {**_stored(plugin, request_id), "request_id": request_id, key: value}
