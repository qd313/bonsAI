"""Title: The Ask question's early exits, before the AI is asked

Purpose: Three things can end an Ask question before any thinking is done. The input cleaner may
recognise the question as one of its own keyword commands and answer it on the spot. A screenshot
may be attached while media library access is off. Or the input cleaner may block the question. This
file checks those three, in that order, writes the "Show details" record for whichever one fires, and
hands back the finished reply. When none fires it hands back the cleaned question instead.

Used for: Called once per question by ``run_game_ai_request`` in game_ai_request.py, right after the
settings are read.

Solves: The three exits were the first 70 lines of a thousand-line function. Named and kept apart,
the main function reads as "answer early, or go on".

Does not: Search the notes, ask the AI, or build the reply of a question that goes on. It never raises
for a refused question: refusing is a normal answer.
"""

from __future__ import annotations

import time
from typing import Any, Optional

from backend.answer.transparency_service import (
    build_capability_denied_snapshot,
    build_sanitizer_block_snapshot,
    build_sanitizer_command_snapshot,
    transparency_snapshot_for_chat_slot,
)
from backend.commands.input_sanitizer_service import apply_input_sanitizer_lane
from backend.core.capabilities import capability_enabled


def _refusal_result(
    response: str,
    app_id: str,
    app_name: str,
    app_context: str,
    elapsed_seconds: float,
    snapshot: dict,
) -> dict:
    """The result when a question is refused before the AI is asked (screenshot permission off, or
    the input cleaner blocked it): not a success, no answer fields, and the saved snapshot's chat copy.

    The failure reply in ask_turn_result.py (``error_result``) has the same fields plus ``note_offer``;
    it keeps its own dict so that one extra field stays visible where it is returned.
    """
    return {
        "success": False,
        "response": response,
        "app_id": app_id,
        "app_name": app_name,
        "app_context": app_context,
        "applied": None,
        "elapsed_seconds": elapsed_seconds,
        "strategy_guide_branches": None,
        "strategy_checklist": None,
        "model_policy_disclosure": None,
        "strategy_spoiler_consent_effective": False,
        "strategy_spoiler_asked_entity": "",
        "kb_attached_notes": [],
        "transparency": transparency_snapshot_for_chat_slot(snapshot),
    }


async def refuse_or_answer_early(
    plugin: Any,
    settings: dict,
    question: str,
    pc_ip: str,
    app_id: str,
    app_name: str,
    atts: list,
    start: float,
    logger: Any,
) -> tuple[Optional[dict], Any]:
    """``(reply, lane)``: ``reply`` is the finished result when the question ends here, else None.

    Needs the settings already loaded and ``start`` (the time the question arrived, for the elapsed
    seconds). ``lane`` is the input cleaner's verdict on the question, whose text the rest of the
    question uses; it is None when ``reply`` is set. The order is fixed: keyword command, screenshot
    permission, then the cleaner's block.
    """
    app_context = "active" if app_id else "none"
    keyword_result = await plugin._try_handle_sanitizer_keyword_command(question, app_id)
    if keyword_result is not None:
        elapsed = round(time.time() - start, 1)
        out = {**keyword_result, "elapsed_seconds": elapsed}
        logger.info("run_game_ai_request: sanitizer keyword command handled (elapsed=%.1fs)", elapsed)
        keyword_snapshot = build_sanitizer_command_snapshot(
            raw_question=question,
            final_response=str(out.get("response", "") or ""),
            app_id=app_id,
            app_name=app_name,
            pc_ip=pc_ip,
            elapsed_seconds=elapsed,
        )
        await plugin._persist_input_transparency(keyword_snapshot)
        return {
            **out,
            "app_name": app_name,
            "model_policy_disclosure": None,
            "strategy_guide_branches": None,
            "strategy_checklist": None,
            "strategy_spoiler_consent_effective": False,
            "strategy_spoiler_asked_entity": "",
            "kb_attached_notes": [],
            "transparency": transparency_snapshot_for_chat_slot(keyword_snapshot),
        }, None

    if atts and not capability_enabled(settings, "media_library_access"):
        elapsed = round(time.time() - start, 1)
        msg = (
            "To attach screenshots, turn on Screenshots and game logs in Settings, under Permissions. "
            "Then try again."
        )
        capability_denied_snapshot = build_capability_denied_snapshot(
            raw_question=question,
            attachment_paths=[str(a.get("path", "") or "") for a in atts if isinstance(a, dict)],
            final_response=msg,
            app_id=app_id,
            app_name=app_name,
            pc_ip=pc_ip,
            elapsed_seconds=elapsed,
        )
        await plugin._persist_input_transparency(capability_denied_snapshot)
        return _refusal_result(
            msg, app_id, app_name, app_context, elapsed, capability_denied_snapshot
        ), None

    user_sanitizer_disabled = bool(settings.get("input_sanitizer_user_disabled"))
    lane = apply_input_sanitizer_lane(question, user_sanitizer_disabled)
    if lane.action == "block":
        elapsed = round(time.time() - start, 1)
        logger.info("run_game_ai_request: input blocked by sanitizer (%s)", lane.reason_codes)
        um = str(lane.user_message or "")
        sanitizer_block_snapshot = build_sanitizer_block_snapshot(
            raw_question=question,
            sanitizer_action=str(lane.action),
            sanitizer_reason_codes=list(lane.reason_codes),
            text_after_sanitizer=str(lane.text or ""),
            final_response=um,
            app_id=app_id,
            app_name=app_name,
            pc_ip=pc_ip,
            elapsed_seconds=elapsed,
        )
        await plugin._persist_input_transparency(sanitizer_block_snapshot)
        return _refusal_result(
            um, app_id, app_name, app_context, elapsed, sanitizer_block_snapshot
        ), None
    return None, lane
