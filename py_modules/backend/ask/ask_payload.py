"""Title: Reading what the screen sent for one Ask

Purpose: When you type a question and hit Ask, the screen sends it to the back end as a
small bundle of fields -- the question text, the address of the PC running the AI, which
game you are asking about, any screenshots you attached, and so on. This file turns that
bundle into the plain values the rest of the Ask code actually works with. It also holds
the one list of the three question styles you can pick (fast, strategy, in-depth) and
which one is used when you have not chosen.
Used for: Both ways of asking -- the one that waits for a full reply and the one that
answers in the background while you keep using the Deck -- read the screen's message
through here, and the checks that clean up screenshot attachments run through here too.
Solves: Over time the screen has sent the same piece of information under more than one
name (the PC address has arrived as PcIp, pcIp and pc_ip; the question style as askMode
and ask_mode). Reading those variants is not something either Ask path should have to do
for itself, and doing it in one place keeps the two paths reading the message the same
way.
Does not: Decide anything about the question itself, or talk to the AI.

It also holds the one definition of the three question styles, so that no other file has to
reach back into the plugin's own class just to read that list.
"""

from __future__ import annotations

import os
from dataclasses import dataclass
from typing import Any, Optional, Tuple

from backend.ask.answer_plan import ANSWER_CONTROLS
from backend.core.capabilities import capability_enabled
from backend.settings.settings_service import sanitize_ask_mode
from backend.strategy.strategy_checklist_session_service import normalize_ask_checklist_state

# The three ways of asking. Kept here rather than on the plugin class because services
# need it, and a service should not reach back into the entry point for it.
# main.py re-exports it, so Plugin.VALID_ASK_MODES still works.
VALID_ASK_MODES = {"speed", "strategy", "expert"}
DEFAULT_ASK_MODE = "speed"
# "auto" is a choice the person can save for the panel's mode, not a fourth way of answering:
# VALID_ASK_MODES stays the three, so nothing past the start of a question ever sees it.
# The settings file may hold it. A question sent as "auto" is read as a Speed question
# by parse_ask_payload in this file; what Auto itself does is worked out in auto_mode_join.py.
AUTO_ASK_MODE = "auto"
SAVED_ASK_MODES = VALID_ASK_MODES | {AUTO_ASK_MODE}


def coerce_payload_bool(value: Any) -> bool:
    """True only for a real True or one of the three words the screen sends for it."""
    if value is True:
        return True
    if isinstance(value, str) and value.strip().lower() in ("true", "1", "yes"):
        return True
    return False


def sanitize_attachments(raw_attachments: Any) -> list:
    """Keep only valid attachment fields and discard malformed entries."""
    if not isinstance(raw_attachments, list):
        return []
    sanitized: list = []
    for raw in raw_attachments:
        if not isinstance(raw, dict):
            continue
        path = str(raw.get("path", "") or "").strip()
        if not path:
            continue
        name = str(raw.get("name", "") or "").strip()
        source = str(raw.get("source", "unknown") or "unknown").strip().lower()
        app_id = str(raw.get("app_id", "") or "").strip()
        sanitized.append(
            {
                "path": path,
                "name": name or os.path.basename(path),
                "source": source,
                "app_id": app_id,
            }
        )
    return sanitized


MEDIA_ACCESS_REFUSAL = (
    "To attach screenshots, turn on Screenshots and game logs in Settings, under Permissions. "
    "Then try again."
)


def screen_ask_attachments(settings: dict, raw_attachments: Any) -> Tuple[list, list, Optional[dict]]:
    """Clean one Ask's attachments, and refuse them when pictures are not allowed.

    Out: (cleaned attachments, their file paths, None), or a ready refusal as the third item
    when there are attachments and media library access is off (the parental lock turns it
    off too). ask_ollama is a public plugin method, so the screen can reach it without
    run_game_ai_request's own check; this keeps that route from reading any picture or sending
    anything. The normal Ask path has already passed the same check, so it never sees a refusal.
    """
    cleaned = sanitize_attachments(raw_attachments or [])
    if cleaned and not capability_enabled(settings, "media_library_access"):
        refusal = {"success": False, "response": MEDIA_ACCESS_REFUSAL, "model_policy_disclosure": None}
        return cleaned, [], refusal
    return cleaned, [a["path"] for a in cleaned], None


MAX_ACHIEVEMENT_NAME_CHARS = 120
MAX_ACHIEVEMENT_WORDS_CHARS = 400


@dataclass(frozen=True)
class AnswerOptions:
    """The newer fields of a question. A screen that does not set one does not send it."""

    control: Optional[str]  # "auto" or "quick"; None means the older way: mode, style and thinking apart
    thinking_ok: bool  # the person once said yes to the notice that thinking is not checked for spoilers
    achievement: Optional[dict[str, str]]  # {"name", "description"}: the achievement the question is about
    this_once: bool = False  # `control` was picked for this question alone; the saved choice may be the other one


def _one_line(value: Any, limit: int) -> str:
    return " ".join(value.split())[:limit].strip() if isinstance(value, str) else ""


def _achievement_asked_about(raw: Any) -> Optional[dict[str, str]]:
    """The achievement's name and words, one line each and cut to a limit: they go into the AI's instructions."""
    name = _one_line(raw.get("name"), MAX_ACHIEVEMENT_NAME_CHARS) if isinstance(raw, dict) else ""
    if not name:
        return None
    return {"name": name, "description": _one_line(raw.get("description"), MAX_ACHIEVEMENT_WORDS_CHARS)}


def parse_answer_options(payload: Any) -> AnswerOptions:
    """Read `answer_control`, its `answer_control_once`, `thinking_ok` and `achievement` from what the screen sent."""
    if not isinstance(payload, dict):
        return AnswerOptions(None, False, None)
    raw_control = payload.get("answer_control")
    control = raw_control.strip().lower() if isinstance(raw_control, str) else None
    if control == "deep":  # a screen from the days of a third choice: answered as Auto, never refused
        control = "auto"
    return AnswerOptions(
        control=control if control in ANSWER_CONTROLS else None,
        thinking_ok=coerce_payload_bool(payload.get("thinking_ok")),
        achievement=_achievement_asked_about(payload.get("achievement")),
        this_once=coerce_payload_bool(payload.get("answer_control_once")),
    )


def parse_ask_payload(
    question: Any, PcIp: str
) -> Tuple[str, str, str, str, list, str, bool, Optional[dict], Optional[dict]]:
    """Normalize ask payload variants into canonical question/ip/context values."""
    app_id = ""
    app_name = ""
    attachments: list = []
    ask_mode_raw: Any = None
    spoiler_consent_raw: Any = None
    checklist_state_raw: Any = None
    reply_followup_raw: Any = None
    if isinstance(question, dict):
        payload = question
        question = payload.get("question", "")
        PcIp = payload.get("PcIp", payload.get("pcIp", payload.get("pc_ip", PcIp)))
        app_id = str(payload.get("appId", "") or "").strip()
        app_name = str(payload.get("appName", "") or "").strip()
        attachments = sanitize_attachments(payload.get("attachments", []))
        ask_mode_raw = payload.get("askMode", payload.get("ask_mode", ask_mode_raw))
        spoiler_consent_raw = payload.get("spoiler_consent", payload.get("spoilerConsent", spoiler_consent_raw))
        checklist_state_raw = payload.get(
            "strategy_checklist_state", payload.get("strategyChecklistState", checklist_state_raw)
        )
        reply_followup_raw = payload.get("reply_followup", payload.get("replyFollowup", reply_followup_raw))
    normalized_question = str(question or "").strip()
    normalized_pc_ip = str(PcIp or "").strip()
    ask_mode = sanitize_ask_mode(ask_mode_raw, VALID_ASK_MODES, DEFAULT_ASK_MODE)
    spoiler_consent = coerce_payload_bool(spoiler_consent_raw)
    strategy_checklist_state = normalize_ask_checklist_state(checklist_state_raw)
    from backend.prompts.ollama_prompts import sanitize_reply_followup

    reply_followup = sanitize_reply_followup(reply_followup_raw)
    return (
        normalized_question,
        normalized_pc_ip,
        app_id,
        app_name,
        attachments,
        ask_mode,
        spoiler_consent,
        strategy_checklist_state,
        reply_followup,
    )
