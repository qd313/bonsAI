"""Title: What "Show details" knows about one answer

Purpose: Every Ask reply carries a "Show details" panel that lets a person see what actually
happened behind the answer — was a screenshot sent, did it check the local knowledge base, which
model answered, and so on. This file is where that record gets built, whichever path the
question took. A question can be answered several different ways (a normal trip to Ollama, an
instant local shortcut, blocked by the safety filter, an outright error), and each of those paths
builds its own version of the record here, but they all end up the same shape. This file then
turns that raw record into the small, ordered list of "chips" — Screenshot attached, Knowledge
base used, Routed to such-and-such model, and so on — that the panel actually displays, plus a
catch-all "Developer details" chip with the whole raw record for anyone who wants it.
Used for: Called at the end of every Ask question, whichever path it took, to build what Show
details displays; also used when trimming a turn down to the handful of fields worth keeping in
saved chat history.
Solves: One shared shape for this record, so every path through Ask (a real model call, a
blocked question, an instant shortcut, an error) produces a Show details panel that looks and
behaves the same way, instead of each path inventing its own fields.
Does not: Save anything to disk, or draw the panel itself — everything here is a plain dict of
facts; the frontend is what turns it into the on-screen panel.

How it works:
1. One of several snapshot-building functions builds the raw record first, depending on which
   path answered the question: `build_ollama_route_snapshot()` for a normal trip to Ollama (by
   far the most detailed one — see the note on that function below), `build_immediate_command_snapshot()`
   and `build_sanitizer_command_snapshot()` for the fast local shortcuts that never call Ollama at
   all, `build_sanitizer_block_snapshot()` and `build_capability_denied_snapshot()` for a question
   that got refused before it went anywhere, `build_error_route_snapshot()` for an outright
   failure, and `build_voice_transcribe_snapshot()` for a voice question.
2. `build_context_chips_manifest()` turns that raw record into the ordered list of chips Show
   details actually displays — one chip per fact worth surfacing (a screenshot, the knowledge
   base, which model answered, and so on), each numbered in display order, ending with a
   "Developer details" chip that carries the whole raw record as JSON via
   `_developer_chip_snapshot_summary()`. A handful of small helpers format the text inside
   individual chips — `kb_retrieval_chip_label()`, `kb_coverage_chip_label()`,
   `source_display_name()` (turns a source URL into the wiki name a reader would recognise), and
   `build_attribution_entries()` (groups knowledge-base credits so the same wiki is not printed
   three times in a row).
3. `ensure_context_chips_on_snapshot()` is a safety net: three of the snapshot builders above
   build their chips lazily, only when something later reads them, rather than up front. This
   function fills the chips in on demand for those, so nothing downstream has to know which
   builders were lazy about it.
4. `transparency_snapshot_for_chat_slot()` trims a full record down to the few fields worth
   keeping in saved chat history — a stored turn only ever needs its route, whether it succeeded,
   and its chips; keeping the rest (the full prompt text, the raw model reply) would make every
   saved chat many times bigger for fields nothing re-reads later.
"""

from __future__ import annotations

from typing import Any, Optional

from backend.answer.auto_mode_chip import auto_mode_chips

# The chip builders and the words they use live in context_chip_builders.py. The wording helpers are
# imported here as well, so every name other files and tests already import from this file still
# comes from this file.
from backend.answer.context_chip_builders import (  # noqa: F401
    ANSWER_CHIP_BUILDERS,
    _chip_body,
    build_attribution_entries,
    kb_coverage_chip_label,
    kb_coverage_detail_bullets,
    kb_retrieval_chip_label,
    kb_retrieval_detail_label,
    local_command_chip,
    reasoning_chip_label,
    source_display_name,
)


# The route of a typed "remember …" / "note: …" turn (plan 92): answered here, never sent to the AI.
NOTE_COMMAND_ROUTE = "note_command"


def _base_snapshot_fields() -> dict[str, Any]:
    return {
        "ollama_model": None,
        "system_prompt": None,
        "user_text_for_model": None,
        "user_image_count": 0,
        "attachment_paths": [],
        "assistant_raw": None,
        "assistant_after_attachment_format": None,
        "model_policy_disclosure": None,
    }


def build_immediate_command_snapshot(
    *,
    route: str,
    parsed_question: str,
    resp: str,
    sanitizer_action: str,
    sanitizer_reason_codes: list,
    app_id: str,
    app_name: str,
    pc_ip: str,
) -> dict[str, Any]:
    """Transparency row for sanitizer/shortcut/note paths that finish inside ``start_background_game_ai``."""
    return ensure_context_chips_on_snapshot(
        {
            "route": route,
            "raw_question": parsed_question,
            "sanitizer_action": sanitizer_action,
            "sanitizer_reason_codes": list(sanitizer_reason_codes),
            "text_after_sanitizer": parsed_question,
            **_base_snapshot_fields(),
            "final_response": resp,
            "applied": None,
            "success": True,
            "app_id": app_id,
            "app_name": app_name,
            "pc_ip": pc_ip,
            "error_message": "",
            "elapsed_seconds": 0.0,
        }
    )


def build_sanitizer_block_snapshot(
    *,
    raw_question: str,
    sanitizer_action: str,
    sanitizer_reason_codes: list,
    text_after_sanitizer: str,
    final_response: str,
    app_id: str,
    app_name: str,
    pc_ip: str,
    elapsed_seconds: float = 0.0,
) -> dict[str, Any]:
    return {
        "route": "sanitizer_block",
        "raw_question": raw_question,
        "sanitizer_action": sanitizer_action,
        "sanitizer_reason_codes": list(sanitizer_reason_codes),
        "text_after_sanitizer": text_after_sanitizer,
        **_base_snapshot_fields(),
        "final_response": final_response,
        "applied": None,
        "success": False,
        "app_id": app_id,
        "app_name": app_name,
        "pc_ip": pc_ip,
        "error_message": "",
        "elapsed_seconds": elapsed_seconds,
    }


def build_capability_denied_snapshot(
    *,
    raw_question: str,
    attachment_paths: list[str],
    final_response: str,
    app_id: str,
    app_name: str,
    pc_ip: str,
    elapsed_seconds: float,
) -> dict[str, Any]:
    return {
        "route": "capability_denied",
        "raw_question": raw_question,
        "sanitizer_action": "n/a",
        "sanitizer_reason_codes": [],
        "text_after_sanitizer": raw_question,
        **_base_snapshot_fields(),
        "attachment_paths": list(attachment_paths),
        "final_response": final_response,
        "applied": None,
        "success": False,
        "app_id": app_id,
        "app_name": app_name,
        "pc_ip": pc_ip,
        "error_message": "media_library_access",
        "elapsed_seconds": elapsed_seconds,
        "proton_log_excerpt_attached": False,
        "proton_log_sources": [],
        "proton_log_notes": "",
    }


def build_sanitizer_command_snapshot(
    *,
    raw_question: str,
    final_response: str,
    app_id: str,
    app_name: str,
    pc_ip: str,
    elapsed_seconds: float,
) -> dict[str, Any]:
    return {
        "route": "sanitizer_command",
        "raw_question": raw_question,
        "sanitizer_action": "command",
        "sanitizer_reason_codes": [],
        "text_after_sanitizer": raw_question,
        **_base_snapshot_fields(),
        "final_response": final_response,
        "applied": None,
        "success": True,
        "app_id": app_id,
        "app_name": app_name,
        "pc_ip": pc_ip,
        "error_message": "",
        "elapsed_seconds": elapsed_seconds,
        "proton_log_excerpt_attached": False,
        "proton_log_sources": [],
        "proton_log_notes": "",
    }


def build_knowledge_base_transparency(
    *,
    attached: bool,
    trust_tier: str,
    sources: list,
    notes: str,
    timing_ms: dict,
    unavailable_reason: str = "",
    retrieval_method: str = "keyword",
    kb_domain: str = "",
    best_meaning: float | None = None,
    top_card_keyword_score: float = 0.0,
    best_meaning_without_game_name: float | None = None,
) -> dict[str, Any]:
    """Collect one turn's knowledge-base facts into the dict the rest of the turn reads.

    ``best_meaning`` and ``top_card_keyword_score`` say how well the winning note actually
    matched, not just whether one attached -- see KnowledgeRetrievalResult for both, and
    kb_not_in_notes_notice.should_show_no_close_match_notice for the one thing that reads them.
    ``best_meaning`` is None whenever the meaning half never ran, which is a different fact from
    a low score and must stay tellable apart from one.

    ``best_meaning_without_game_name`` (HONESTY-TEXT-GAME-01, part two, plan 56 lane K) is the
    same meaning score measured again with the resolved game's own name stripped out of the
    question -- see KnowledgeRetrievalResult.best_meaning_without_game_name for when it is
    filled in. None on every turn that predates this field, same reading as `best_meaning`.
    """
    return {
        "kb_attached": attached,
        "kb_trust_tier": trust_tier,
        "kb_sources": list(sources or []),
        "kb_notes": notes or "",
        "kb_timing_ms": dict(timing_ms or {}),
        "kb_unavailable_reason": unavailable_reason or "",
        "kb_retrieval_method": retrieval_method or "keyword",
        "kb_domain": str(kb_domain or ""),
        "kb_best_meaning": best_meaning,
        "kb_top_card_keyword_score": float(top_card_keyword_score or 0.0),
        "kb_best_meaning_without_game_name": best_meaning_without_game_name,
    }


def build_proton_log_transparency(
    *,
    excerpt_attached: bool,
    sources: list,
    notes: str,
) -> dict[str, Any]:
    return {
        "proton_log_excerpt_attached": excerpt_attached,
        "proton_log_sources": list(sources),
        "proton_log_notes": notes,
    }


def _developer_chip_snapshot_summary(snapshot: dict[str, Any]) -> dict[str, Any]:
    """Lightweight dev chip payload — avoids duplicating full prompts in RPC responses."""
    return {
        "route": snapshot.get("route"),
        "success": snapshot.get("success"),
        "app_id": snapshot.get("app_id"),
        "app_name": snapshot.get("app_name"),
        "ollama_model": snapshot.get("ollama_model"),
        "elapsed_seconds": snapshot.get("elapsed_seconds"),
        "kb_attached": snapshot.get("kb_attached"),
        "user_image_count": snapshot.get("user_image_count"),
        "reply_verbosity": snapshot.get("reply_verbosity"),
        "note": "Enable Desktop Ask verbose logging for full prompt dump.",
    }


def ensure_context_chips_on_snapshot(snapshot: dict[str, Any]) -> dict[str, Any]:
    """Attach ranked context chips when missing (legacy/error/immediate-command rows)."""
    if isinstance(snapshot.get("context_chips"), list) and snapshot["context_chips"]:
        return snapshot
    manifest = build_context_chips_manifest(
        snapshot=snapshot,
        overflow_skips=snapshot.get("overflow_skips") or [],
    )
    out = dict(snapshot)
    out["context_chips"] = manifest["context_chips"]
    out["overflow_skips"] = manifest["overflow_skips"]
    return out


def transparency_snapshot_for_chat_slot(snapshot: dict[str, Any]) -> dict[str, Any]:
    """Trim a full transparency snapshot to what a persisted chat-slot turn needs.

    Chat slots keep up to 200 turns per slot (``MAX_TURNS_PER_SLOT`` in chat_slot_service.py).
    The session context strip only ever reads ``route``, ``success`` and ``context_chips`` off a
    stored turn (``SessionContextStrip.tsx``, ``chipsFromSnapshot``) — storing the rest (raw
    prompts, system prompt text, the developer chip's dev_json) would multiply slot size on disk
    for fields no persisted-turn UI reads. ``ensure_context_chips_on_snapshot`` runs first because
    some snapshot builders (sanitizer block, capability denied, sanitizer command) build chips
    lazily at RPC-read time rather than at build time.
    """
    enriched = ensure_context_chips_on_snapshot(snapshot)
    return {
        "route": enriched.get("route"),
        "success": bool(enriched.get("success")),
        "context_chips": enriched.get("context_chips") or [],
        "overflow_skips": enriched.get("overflow_skips") or [],
        # Plan 92: the notes that went in, so a saved chat can say so (always a key).
        "user_notes_attached": list(enriched.get("user_notes_attached") or []),
        "user_notes_off_count": int(enriched.get("user_notes_off_count") or 0),
    }


def _developer_chip(snapshot: dict[str, Any], skips: list[str]) -> dict[str, Any]:
    """The last chip: the raw record (a summary of it, not the full prompts) and anything skipped."""
    return {
        "id": "developer",
        "rank": 999,
        "label": "Developer details",
        "short_label": "Developer",
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Full transparency snapshot",
            bullets=["Raw RPC snapshot JSON below"] + ([f"Skipped: {s}" for s in skips] if skips else []),
            dev_json=_developer_chip_snapshot_summary(snapshot),
        ),
    }


def build_context_chips_manifest(
    *,
    snapshot: dict[str, Any],
    overflow_skips: Optional[list[str]] = None,
) -> dict[str, Any]:
    """Assemble ranked context chips for F11 Option C UI from a near-complete snapshot."""
    chips: list[dict[str, Any]] = auto_mode_chips(snapshot.get("auto_pick"))  # Auto answers: its chip, first
    rank = 1

    if snapshot.get("route") == NOTE_COMMAND_ROUTE:
        # Plan 92: a typed "remember …" never reached the AI, so the only things to show are that
        # fact and the raw record; the answer chips (spoiler band, model, knowledge base) do not apply.
        chips.append(local_command_chip(rank))
        return {"context_chips": chips + [_developer_chip(snapshot, [])], "overflow_skips": []}

    for build_chip in ANSWER_CHIP_BUILDERS:
        chip = build_chip(snapshot, rank)
        if chip is not None:
            chips.append(chip)
            rank += 1

    skips = [str(s) for s in (overflow_skips or []) if str(s).strip()]
    chips.append(_developer_chip(snapshot, skips))

    return {"context_chips": chips, "overflow_skips": skips}


def build_ollama_route_snapshot(
    *,
    raw_question: str,
    sanitizer_action: str,
    sanitizer_reason_codes: list,
    text_after_sanitizer: str,
    ollama_result: dict[str, Any],
    base_response_text: str,
    response_text: str,
    applied: Any,
    app_id: str,
    app_name: str,
    pc_ip: str,
    err_tail: str,
    elapsed_seconds: float,
    verify_result: Optional[dict] = None,
    reply_followup: Optional[dict] = None,
) -> dict[str, Any]:
    """Build the Show details record for an ordinary trip to the AI.

    In: the question as asked, what the safety check did to it, the full result
    of the trip to Ollama, the reply text before and after attachments were
    formatted in, and the app and timing details around the call. A background
    fact-check result and the follow-up chip that started this turn are both
    optional extras.

    Out: the whole Show details record for a normal turn, successful or not,
    with its chips already worked out. This is the one builder here that does
    not leave its chips until something asks for them.

    Watch out for: when this turn was started by a follow-up chip, the route
    name stops being plain "ollama" and becomes the chip's own name instead.
    Anything elsewhere that checks for the route being exactly "ollama" will
    not see those turns.
    """
    route = "ollama"
    if isinstance(reply_followup, dict):
        chip_id = str(reply_followup.get("chip_id") or "").strip()
        if chip_id:
            route = f"reply_followup:{chip_id}"
    base: dict[str, Any] = {
        "route": route,
        "raw_question": raw_question,
        "sanitizer_action": sanitizer_action,
        "sanitizer_reason_codes": list(sanitizer_reason_codes),
        "text_after_sanitizer": text_after_sanitizer,
        "ollama_model": ollama_result.get("model"),
        "system_prompt": ollama_result.get("system_prompt"),
        "user_text_for_model": ollama_result.get("user_text_for_model"),
        "user_image_count": int(ollama_result.get("user_image_count") or 0),
        "attachment_paths": ollama_result.get("attachment_paths") or [],
        "assistant_raw": ollama_result.get("assistant_raw"),
        "assistant_after_attachment_format": base_response_text,
        "final_response": response_text,
        "applied": applied,
        "success": bool(ollama_result.get("success", False)),
        "app_id": app_id,
        "app_name": app_name,
        "pc_ip": pc_ip,
        "error_message": err_tail,
        "elapsed_seconds": elapsed_seconds,
        "model_policy_disclosure": ollama_result.get("model_policy_disclosure"),
        "proton_log_excerpt_attached": bool(ollama_result.get("proton_log_excerpt_attached")),
        "proton_log_sources": ollama_result.get("proton_log_sources") or [],
        "proton_log_notes": str(ollama_result.get("proton_log_notes") or ""),
        "proton_journal_attached": bool(ollama_result.get("proton_journal_attached")),
        "proton_journal_entry_count": int(ollama_result.get("proton_journal_entry_count") or 0),
        "proton_journal_notes": str(ollama_result.get("proton_journal_notes") or ""),
        "tdp_cap_watts": ollama_result.get("tdp_cap_watts"),
        "kb_attached": bool(ollama_result.get("kb_attached")),
        "kb_trust_tier": str(ollama_result.get("kb_trust_tier") or ""),
        "kb_sources": ollama_result.get("kb_sources") or [],
        "kb_notes": str(ollama_result.get("kb_notes") or ""),
        "kb_timing_ms": ollama_result.get("kb_timing_ms") or {},
        "kb_unavailable_reason": str(ollama_result.get("kb_unavailable_reason") or ""),
        "kb_retrieval_method": str(ollama_result.get("kb_retrieval_method") or "keyword"),
        "kb_domain": str(ollama_result.get("kb_domain") or ""),
        "kb_coverage_status": str(ollama_result.get("kb_coverage_status") or ""),
        "kb_coverage_section_count": int(ollama_result.get("kb_coverage_section_count") or 0),
        "kb_coverage_reason": str(ollama_result.get("kb_coverage_reason") or ""),
        "ask_diagnostics": ollama_result.get("ask_diagnostics"),
        "response_verify": verify_result,
        "reply_verbosity": str(ollama_result.get("reply_verbosity") or "balanced"),
        "ask_mode": str(ollama_result.get("ask_mode") or "speed"),
        "auto_pick": ollama_result.get("auto_pick"),  # plan 110b: Auto's mode and reason, or None
        # Plan 57: the model's own thinking for this turn. "" / null / 0 on a turn with no
        # thinking (thinking Off, or a model that cannot think) -- the chip below is skipped
        # entirely in that case.
        "reasoning_text": str(ollama_result.get("reasoning_text") or ""),
        "reasoning_seconds": ollama_result.get("reasoning_seconds"),
        "reasoning_tokens": ollama_result.get("reasoning_tokens"),
        "reasoning_effort": str(
            (ollama_result.get("ask_budgets") or {}).get("think_effort") or ""
        ),
        "spoiler_risk_signals": ollama_result.get("spoiler_risk_signals"),
        "spy_lying_active": bool(ollama_result.get("spy_lying_active")),
        "spy_lies": list(ollama_result.get("spy_lies") or []),
        # Plan 92: which of the person's own notes went into this question (always a key).
        "user_notes_attached": list(ollama_result.get("user_notes_attached") or []),
        "user_notes_off_count": int(ollama_result.get("user_notes_off_count") or 0),
    }
    chip_manifest = build_context_chips_manifest(
        snapshot=base,
        overflow_skips=ollama_result.get("overflow_skips") or [],
    )
    base["context_chips"] = chip_manifest["context_chips"]
    base["overflow_skips"] = chip_manifest["overflow_skips"]
    return base


def build_error_route_snapshot(
    *,
    raw_question: str,
    final_response: str,
    app_id: str,
    app_name: str,
    pc_ip: str,
    elapsed_seconds: float,
) -> dict[str, Any]:
    return ensure_context_chips_on_snapshot(
        {
            "route": "error",
            "raw_question": raw_question,
            "sanitizer_action": "error",
            "sanitizer_reason_codes": [],
            "text_after_sanitizer": raw_question,
            **_base_snapshot_fields(),
            "final_response": final_response,
            "applied": None,
            "success": False,
            "app_id": app_id,
            "app_name": app_name,
            "pc_ip": pc_ip,
            "error_message": "Internal error (details logged on device).",
            "elapsed_seconds": elapsed_seconds,
            "proton_log_excerpt_attached": False,
            "proton_log_sources": [],
            "proton_log_notes": "",
        }
    )


def build_voice_transcribe_snapshot(*, model_id: str) -> dict[str, Any]:
    return {
        "route": "voice.transcribe",
        "raw_question": None,
        "sanitizer_action": None,
        "sanitizer_reason_codes": [],
        "text_after_sanitizer": None,
        **_base_snapshot_fields(),
        "final_response": None,
        "voice_local_only": True,
        "voice_model_id": model_id,
        "voice_audio_persisted": False,
    }
