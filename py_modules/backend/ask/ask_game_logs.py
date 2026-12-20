"""Title: Steam's game logs for a troubleshooting question

Purpose: A question like "why does it crash on startup" is easier to answer from the game's own log
lines. When the question reads as troubleshooting, a game is running and the permission to read game
and screenshot context is on, this file collects the end of the game's Proton and Steam logs so they
can be put in front of the AI. When the permission is off it notes that the logs were skipped and
why, so the "Show details" panel can say so. Either way it hands back the log text (empty when there
is none) and the "Show details" facts about it.

Used for: Called once per question by ``run_game_ai_request`` in game_ai_request.py, after the
question's game and wording are settled and before the notes are searched.

Solves: Collecting logs is a self-contained stretch that needs the question, the game and the
permission and gives back two things. Naming it keeps the main question function readable.

Does not: Decide how much of the log fits in the AI's budget (the stacking step does that), search
the notes, or read any file when the question is not about troubleshooting.
"""

from __future__ import annotations

import asyncio
from typing import Any, NamedTuple

from backend.answer.transparency_service import build_proton_log_transparency
from backend.ask.proton_troubleshooting_logs import collect_proton_troubleshooting_logs
from backend.core.capabilities import capability_enabled
from backend.prompts.ask_topic_instructions import question_matches_troubleshooting_log_context


class GameLogs(NamedTuple):
    """The log text for the AI (empty when none) and the "Show details" facts about it."""

    text: str
    transparency: dict


async def collect_game_logs(
    plugin: Any,
    settings: dict,
    question_for_model: str,
    app_id: str,
    app_name: str,
    ask_mode: str,
    active_rid: Any,
    rp_meta: Any,
) -> GameLogs:
    """The end of the running game's logs, when this question wants them and the permission is on.

    Needs the game and character settled (``rp_meta`` names the voice the "reading the logs" progress
    line speaks in) and the request id the live progress line is published under. Reading the files
    happens off the main thread, so a slow disk never holds the screen's poll.
    """
    proton_attachment_text = ""
    proton_sources: list = []
    proton_notes_parts: list[str] = []
    want_proton_logs = (
        capability_enabled(settings, "steam_logs_read")
        and question_matches_troubleshooting_log_context(question_for_model)
        and bool(str(app_id or "").strip())
    )
    if want_proton_logs:
        if isinstance(active_rid, int) and hasattr(plugin, "_publish_thinking_phase_key"):
            plugin._publish_thinking_phase_key(
                active_rid,
                "proton_logs",
                app_name=app_name,
                ask_mode=ask_mode,
                question=question_for_model,
                character_enabled=bool(settings.get("ai_character_enabled")),
                character_preset_id=rp_meta.resolved_preset_id,
            )
        _loop_pl = asyncio.get_running_loop()

        def _collect_logs() -> dict:
            return collect_proton_troubleshooting_logs(app_id)

        pl_result = await _loop_pl.run_in_executor(None, _collect_logs)
        proton_attachment_text = str(pl_result.get("text") or "")
        proton_sources = list(pl_result.get("sources") or [])
        for w in pl_result.get("warnings") or []:
            if isinstance(w, str) and w.strip():
                proton_notes_parts.append(w.strip())
    elif (
        question_matches_troubleshooting_log_context(question_for_model)
        and bool(str(app_id or "").strip())
        and not capability_enabled(settings, "steam_logs_read")
    ):
        proton_notes_parts.append(
            "Proton log excerpts skipped: enable Read game & screenshot context in Permissions."
        )

    proton_log_transparency = build_proton_log_transparency(
        excerpt_attached=bool(proton_attachment_text.strip()),
        sources=proton_sources,
        notes=" ".join(note if note.endswith(".") else f"{note}." for note in proton_notes_parts),
    )
    return GameLogs(proton_attachment_text, proton_log_transparency)
