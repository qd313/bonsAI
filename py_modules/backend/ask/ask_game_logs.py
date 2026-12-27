"""Title: Steam's game logs for a troubleshooting question

Purpose: A question like "why does it crash on startup" is easier to answer from the game's own log
lines. When the question is about a crash, a freeze or a stutter, a game is running and the
permission to read game and screenshot context is on, this file collects the end of the game's
Proton and Steam logs so they can be put in front of the AI. When the permission is off it notes
that the logs were skipped and why, so the "Show details" panel can say so. Either way it hands back
the log text (empty when there is none) and the "Show details" facts about it.

Used for: Called once per question by ``run_game_ai_request`` in game_ai_request.py, after the
question's game and wording are settled and before the notes are searched. The screen asks
``should_ask_for_logs`` (through ``check_ask_log_permission`` in main.py) before it sends.

Solves: Collecting logs is a self-contained stretch that needs the question, the game and the
permission and gives back two things. Naming it keeps the main question function readable.

Does not: Decide how much of the log fits in the AI's budget (the stacking step does that), search
the notes, or decide which words mean a crash (log_question_rule.py does).
"""

from __future__ import annotations

import asyncio
import re
from typing import Any, NamedTuple

from backend.answer.transparency_service import build_proton_log_transparency
from backend.ask.game_titles_around import titles_around
from backend.ask.log_question_rule import question_wants_game_log
from backend.ask.proton_troubleshooting_logs import collect_proton_troubleshooting_logs
from backend.core.capabilities import capability_enabled, kids_lock_active


class GameLogs(NamedTuple):
    """The log text for the AI (empty when none) and the "Show details" facts about it."""

    text: str
    transparency: dict


# What build_reply_followup_context_block() puts between the earlier question and the new one.
_EARLIER_ANSWER = re.compile(r"\nPrevious answer:\n.*\n\nAddress the refinement request[^\n]*\n", re.DOTALL)


def _log_would_help(question: Any, app_id: Any, titles: tuple[str, ...]) -> bool:
    """A game is running and the question is about it crashing, freezing or stuttering.

    A button under an answer ("too long") sends the earlier question and answer in front of the new
    words. The earlier question counts, so a shorter crash answer still has the log. The earlier
    answer does not: advice about a boss that "crashes into the wall" is not a broken game. ``titles``:
    game names, whose words are not things in a game (game_title_words.py).
    """
    if not str(app_id or "").strip():
        return False
    return question_wants_game_log(_EARLIER_ANSWER.sub("\n", str(question or "")), titles)


def should_ask_for_logs(settings: dict, question: Any, app_id: Any, app_name: Any = "") -> bool:
    """Should the screen offer the logs switch before it sends this question?

    Yes only when the log would help, the switch is off, and nobody has said "Not now" to it
    (``log_question_off``). Never under the Kids lock, where the switch may not be turned on.
    """
    return (
        not kids_lock_active()
        and not capability_enabled(settings, "steam_logs_read")
        and settings.get("log_question_off") is not True
        and _log_would_help(question, app_id, titles_around(settings, app_name))
    )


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
    log_would_help = _log_would_help(question_for_model, app_id, titles_around(settings, app_name))
    want_proton_logs = log_would_help and capability_enabled(settings, "steam_logs_read")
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
    elif log_would_help:
        proton_notes_parts.append(
            "Proton log not read: turn on Screenshots and game logs in Settings, under Permissions."
        )

    proton_log_transparency = build_proton_log_transparency(
        excerpt_attached=bool(proton_attachment_text.strip()),
        sources=proton_sources,
        notes=" ".join(note if note.endswith(".") else f"{note}." for note in proton_notes_parts),
    )
    return GameLogs(proton_attachment_text, proton_log_transparency)
