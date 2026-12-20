"""Title: Whether an Ask question is about the Deck's power setting, and what it is now

Purpose: A question about power, battery or performance is answered better when the AI is told the
Deck's real power limit instead of guessing one. This file works out whether the question is that
kind (a plain "what is my TDP" question, or a power or performance topic that is not about where the
AI itself runs), and when it is, reads the current limit from the Deck so it can go to the AI with
the question.

Used for: Called once per question by ``run_game_ai_request`` in game_ai_request.py, after the notes
are gathered and before the question is sent.

Solves: Three yes/no facts and one reading, needed by the question to the AI and by the answer's
power-suggestion step, were four loose values in the middle of a long function.

Does not: Change the power setting. Ask only ever suggests one; nothing here or later writes to the
Deck's power files.
"""

from __future__ import annotations

import asyncio
from typing import Any, NamedTuple, Optional

from backend.power.tdp_intent import is_current_tdp_read_intent
from backend.power.tdp_service import read_current_tdp_watts
from backend.prompts.ollama_prompts import (
    user_asks_ollama_bonsai_host_or_latency,
    user_wants_power_or_performance_topic,
)


class PowerFacts(NamedTuple):
    """``read_tdp``: the person asked what the limit is now. ``tdp_grounding_requested``: the AI gets
    the real limit. ``pre_cap``: that limit in watts, or None when it was not read or could not be."""

    read_tdp: bool
    tdp_grounding_requested: bool
    pre_cap: Optional[int]


async def power_facts_of_this_turn(
    plugin: Any,
    settings: dict,
    question_for_model: str,
    app_name: str,
    ask_mode: str,
    active_rid: Any,
    rp_meta: Any,
    logger: Any,
) -> PowerFacts:
    """Whether this question is about the Deck's power, and the Deck's power limit when it is.

    Needs the question as the AI will read it (a refine button's earlier question in front, which
    does not change the answer to "is this about power"). The limit is read off the main thread.
    """
    read_tdp = is_current_tdp_read_intent(question_for_model)
    wants_grounding = user_wants_power_or_performance_topic(question_for_model)
    ollama_host_topic = user_asks_ollama_bonsai_host_or_latency(question_for_model)
    tdp_grounding_requested = (read_tdp or wants_grounding) and not ollama_host_topic
    pre_cap: Optional[int] = None
    if tdp_grounding_requested:
        if isinstance(active_rid, int) and hasattr(plugin, "_publish_thinking_phase_key"):
            plugin._publish_thinking_phase_key(
                active_rid,
                "tdp_read",
                app_name=app_name,
                ask_mode=ask_mode,
                question=question_for_model,
                character_enabled=bool(settings.get("ai_character_enabled")),
                character_preset_id=rp_meta.resolved_preset_id,
            )
        _loop = asyncio.get_running_loop()

        def _read_cap():
            return read_current_tdp_watts(logger)

        pre_cap = await _loop.run_in_executor(None, _read_cap)
    return PowerFacts(read_tdp, tdp_grounding_requested, pre_cap)
