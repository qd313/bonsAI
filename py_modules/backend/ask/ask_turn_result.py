"""Title: What an Ask question hands back when it ends

Purpose: Every Ask question ends by handing back one dictionary the screen reads: the reply, which
game it was about, the "Show details" facts and the fields for the answer's side panels. When the
whole question function fails in the middle, a person still gets a normal-shaped reply (a plain
"something went wrong" message) with its own "Show details" record, instead of an error the screen
has to guard against. This file builds that failure reply.

Used for: Called by ``run_game_ai_request`` in game_ai_request.py from its error handler.

Solves: The failure reply is a long dictionary of its own. Kept here, the main function's error
handler is two lines and the dictionary has a name.

Does not: Log the failure (the caller does, while the error is still being handled) or decide what
went wrong.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.answer.transparency_service import (
    build_error_route_snapshot,
    transparency_snapshot_for_chat_slot,
)


async def error_result(
    plugin: Any,
    question: str,
    pc_ip: str,
    app_id: str,
    app_name: str,
    app_context: str,
    note_offer: Optional[dict],
    elapsed: float,
) -> dict:
    """The reply for a question that failed in the middle: not a success, a plain message, its own
    "Show details" record (saved through the plugin), and the note offer when one was worked out
    before the failure.

    Needs the facts known at the moment of failure (the game and its context may be the originals or
    the ones a named story game replaced them with) and the seconds since the question arrived.
    """
    error_route_snapshot = build_error_route_snapshot(
        raw_question=question,
        final_response=(
            "Something went wrong while processing your Ask. "
            "If this repeats, check the plugin log on the Deck."
        ),
        app_id=app_id,
        app_name=app_name,
        pc_ip=pc_ip,
        elapsed_seconds=elapsed,
    )
    await plugin._persist_input_transparency(error_route_snapshot)
    return {
        "success": False,
        "response": (
            "Something went wrong while processing your Ask. "
            "If this repeats, check the plugin log on the Deck."
        ),
        "app_id": app_id,
        "app_name": app_name,
        "app_context": app_context,
        "applied": None,
        "elapsed_seconds": elapsed,
        "strategy_spoiler_asked_entity": "",
        "kb_attached_notes": [],
        "note_offer": note_offer,
        "transparency": transparency_snapshot_for_chat_slot(error_route_snapshot),
        "strategy_guide_branches": None,
        "strategy_checklist": None,
        "model_policy_disclosure": None,
        "strategy_spoiler_consent_effective": False,
    }
