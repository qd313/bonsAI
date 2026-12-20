"""Title: One builder for each chip in "Show details", and the words they use

Purpose: The "Show details" panel under an answer shows a row of chips: Screenshot attached,
Knowledge base used, Routed to such-and-such model, and so on. Each chip is made by one small
function here. A builder looks at the record of the answer and either makes its chip or says there
is nothing to show (it gives back None). The row's order is the order of `ANSWER_CHIP_BUILDERS`,
and each chip that is made takes the next number in that order. Above the builders are the small
text-in, text-out functions they use for the words: how a knowledge-base search is named, how long
the model thought, what the knowledge base covered for this game, and the credit line for each wiki
the answer drew on.
Used for: `transparency_service.build_context_chips_manifest`, which calls the builders in order and
numbers the chips, and the typed "remember ..." answer, which uses `local_command_chip` on its own.
`transparency_service.py` also offers every wording helper here to the files that already import
it from there (`kb_not_in_notes_notice.py`, the knowledge base's credit lines).
Solves: One 330-line function that built every chip, so that finding the words of one chip meant
reading all of them.
Does not: Decide the order of the row beyond `ANSWER_CHIP_BUILDERS`, make the Auto chip (that is
`auto_mode_chip.py`) or the Developer details chip at the end (that stays in `transparency_service.py`
with the raw record it summarises), or change any word a chip shows.

How it works:
1. `transparency_service.build_context_chips_manifest()` walks `ANSWER_CHIP_BUILDERS` from the top.
2. Each builder (`proton_logs_chip`, `journal_chip`, `screenshot_chip`, `user_notes_chip`, `kb_chip`,
   `kb_coverage_chip`, `tdp_chip`, `reply_verbosity_chip`, `reasoning_chip`, `spoiler_risk_chip`,
   `model_chip`, `spy_chip`) reads the record and is handed the number the chip would take. It gives
   back the chip, or None when its fact is not in the record.
3. A chip that comes back takes that number and the next chip gets the one after; None uses none.
4. The builders get their words from the helpers above them (`kb_retrieval_chip_label()`,
   `reasoning_chip_label()`, `kb_coverage_chip_label()`, `build_attribution_entries()` and the rest).
"""

from __future__ import annotations

import re
from typing import Any, Callable, Optional

from backend.answer import chip_short_labels as short
from backend.knowledge.knowledge_base_cards import _COMPAT_GAME_TITLE
from backend.spoilers.spoiler_risk_service import (
    compute_spoiler_risk_band,
    parse_bonsai_spoiler_risk_tag,
    spoiler_risk_chip_label,
    spoiler_risk_detail_bullets,
    spoiler_risk_signals_from_snapshot,
)


def kb_retrieval_chip_label(retrieval_method: str) -> str:
    """User-facing chip label for KB retrieval method."""
    if retrieval_method == "hybrid":
        return "Keyword + meaning"
    return "Keyword search"


def kb_retrieval_detail_label(retrieval_method: str) -> str:
    """Full retrieval label for Show details bullets."""
    if retrieval_method == "hybrid":
        return "Keyword + meaning"
    if retrieval_method == "keyword_embed_unavailable":
        return "Keyword search (embed unavailable)"
    # Deliberately not the same string as embed-unavailable (Decision 5): this one is a
    # setting someone chose, and reads as a bug if it is reported as a missing model.
    if retrieval_method == "keyword_hybrid_disabled":
        return "Keyword search (hybrid disabled)"
    return "Keyword search"


# Plan 57: the same four words the Thinking row on the Ollama tab shows
# (``src/features/settings/askThinkEffort.ts`` on the screen side) -- kept here as a plain copy rather than an
# import so this backend file does not reach into ``src/``. An effort key this map does not know
# (or "off") falls back to "Thinking" in ``reasoning_chip_label`` below.
REASONING_EFFORT_LEVEL_WORDS = {
    "low": "Brief",
    "medium": "Balanced",
    "high": "Deep",
}


def reasoning_chip_label(*, effort_key: str, seconds: Any, tokens: Any) -> str:
    """The Show details chip for a turn the model thought about: ``Thinking: Balanced · 41 s ·
    ~380 tokens``. Only ever built when there is reasoning text to show; the caller checks that.
    """
    level = REASONING_EFFORT_LEVEL_WORDS.get(str(effort_key or "").strip().lower(), "Thinking")
    seconds_num = int(seconds) if isinstance(seconds, (int, float)) and not isinstance(seconds, bool) else 0
    tokens_num = int(tokens) if isinstance(tokens, (int, float)) and not isinstance(tokens, bool) else 0
    return f"Thinking: {level} · {seconds_num} s · ~{tokens_num} tokens"


def kb_coverage_chip_label(*, status: str, section_count: int = 0) -> str:
    """Short Show-details chip for offline corpus coverage (distinct from Ask-turn kb chip)."""
    if status == "kb_off":
        return "KB: off"
    if status == "corpus_missing":
        return "KB: no corpus"
    if status == "no_app":
        return "KB: no game running"
    if status in ("no_sections", "app_unresolved"):
        return "KB: none for this game"
    if status == "corpus_error":
        return "KB: unreadable"
    if status == "sections":
        count = max(0, int(section_count or 0))
        if count == 1:
            return "KB: 1 section"
        return f"KB: {count} sections"
    return "KB: ?"


def kb_coverage_detail_bullets(*, status: str, section_count: int = 0, reason: str = "") -> list[str]:
    if status == "kb_off":
        return ["Local knowledge base is disabled in Settings."]
    if status == "corpus_missing":
        return ["No knowledge-base corpus is installed."]
    if status == "no_app":
        return ["No game is running, so there is nothing to look up."]
    if status == "app_unresolved":
        return ["Running game could not be matched to corpus entries."]
    if status == "no_sections":
        return ["Corpus has no strategy sections for this game."]
    if status == "corpus_error":
        detail = str(reason or "").strip()
        return [detail or "Corpus could not be read."]
    if status == "sections":
        count = max(0, int(section_count or 0))
        noun = "section" if count == 1 else "sections"
        return [f"{count} strategy {noun} in corpus for this game."]
    return []


def _chip_body(
    *,
    title: str,
    paths: Optional[list[str]] = None,
    bullets: Optional[list[str]] = None,
    attribution: Optional[list[dict[str, Any]]] = None,
    dev_json: Any = None,
) -> dict[str, Any]:
    body: dict[str, Any] = {"title": title, "paths": list(paths or []), "bullets": list(bullets or [])}
    if attribution:
        body["attribution"] = list(attribution)
    if dev_json is not None:
        body["dev_json"] = dev_json
    return body


def source_display_name(url: str) -> str:
    """Host a reader would recognise as the author: ``zelda.fandom.com``.

    Deliberately the host and not the page title. Credit has to be legible at a glance on a
    handheld, and every CC BY / BY-SA source in scope is a wiki whose host *is* its name.
    """
    raw = str(url or "").strip()
    if not raw:
        return ""
    match = re.match(r"^[a-z][a-z0-9+.\-]*://([^/?#]+)", raw, flags=re.IGNORECASE)
    host = (match.group(1) if match else raw.split("/", 1)[0]).strip().lower()
    host = host.rsplit("@", 1)[-1].split(":", 1)[0]
    return host[4:] if host.startswith("www.") else host


def _captured_date(value: Any) -> str:
    """Reduce a capture stamp to ``YYYY-MM-DD``.

    Seed rows carry a snapshot date; rows that never stated one inherit the build's ISO
    timestamp. Both are useful to a reader only down to the day.
    """
    raw = str(value or "").strip()
    match = re.match(r"^(\d{4}-\d{2}-\d{2})", raw)
    return match.group(1) if match else ""


# A card `build_attribution_entries` groups with no source page to credit -- a shared
# troubleshooting tip, or a note written from bonsAI's own memory with no wiki behind it.
# These used to be dropped from the credit line entirely (`if not url: continue`), so the one
# line under a reply that says what it was built on never once named them, even on a reply
# that plainly used one. See docs/roadmap.md, "The credit line under a reply never names a
# note with no source page, or a shared tip." Kept in its own group, separate from any real
# wiki: a citation for an actual third party must never be diluted by one with nothing to cite.
_NO_SOURCE_LABEL = "No source page"


def _kb_tip_source_line(kb_sources: Any) -> str:
    """The knowledge-base card's "Source:" line on a tips turn.

    Each source title is "<game> — <tip>"; a shared tip's game is ``_COMPAT_GAME_TITLE``, a game's
    own tip's is that game (``_label_own_game_tips``). Seen on the Deck (plan 72): this line said
    "shared troubleshooting tips" over Deep Rock Galactic: Survivor's own tip.
    """
    games: list[str] = []
    shared = False
    for item in kb_sources or []:
        title = str(item.get("title") or "") if isinstance(item, dict) else ""
        game = title.rsplit(" — ", 1)[0].strip() if " — " in title else ""
        if not game or game == _COMPAT_GAME_TITLE:
            shared = True
        elif game not in games:
            games.append(game)
    if not games:
        return "Source: shared troubleshooting tips"
    line = f"Source: Deck tips for {' and '.join(games)}"
    return f"{line}, and shared troubleshooting tips" if shared else line


def build_attribution_entries(sources: Any) -> list[dict[str, Any]]:
    """Group per-card sources into one credit line per (source, licence).

    One entry per card would print the same wiki three times for a three-card block, which
    reads as noise and gets skipped -- the opposite of crediting anyone. Grouping keeps the
    card titles, so the per-work part of a ShareAlike attribution survives.

    A card with no ``source_url`` -- a shared troubleshooting tip, or a note written from
    bonsAI's own memory -- is grouped under ``_NO_SOURCE_LABEL`` rather than skipped: it still
    named the notes that shaped the reply, it just cannot credit a third party for them (see
    ``_NO_SOURCE_LABEL`` above for why this used to drop them instead).
    """
    grouped: dict[tuple[str, str], dict[str, Any]] = {}
    for item in sources or []:
        if not isinstance(item, dict):
            continue
        title = str(item.get("title") or "").strip()
        if not title:
            continue
        url = str(item.get("url") or "").strip()
        if url:
            source = source_display_name(url)
            if not source:
                continue
            license_value = str(item.get("license") or "").strip()
        else:
            source = _NO_SOURCE_LABEL
            license_value = ""
        key = (source, license_value)
        entry = grouped.setdefault(
            key, {"source": source, "license": license_value, "url": url, "cards": [], "captured": ""}
        )
        if title not in entry["cards"]:
            entry["cards"].append(title)
        captured = _captured_date(item.get("captured"))
        # Cards grouped under one wiki can come from different snapshots. Show the oldest --
        # it is the honest bound on how current the credited text is.
        if captured and (not entry["captured"] or captured < entry["captured"]):
            entry["captured"] = captured
    return list(grouped.values())


def _tier_class_from_source_class(source_class: str) -> str:
    sc = str(source_class or "").strip().lower()
    if sc == "foss":
        return "foss"
    if sc in ("open_weight", "open-weight", "openweight"):
        return "open_weight"
    if sc in ("non_foss", "non-foss", "nonfoss"):
        return "non_foss"
    return ""


def local_command_chip(rank: int) -> dict[str, Any]:
    """The one chip of a typed "remember ..." turn: it was answered here and never reached the AI."""
    return {
        "id": "local_command", "rank": rank, "label": "Local note command", "short_label": "",
        "attached": True, "tier_class": "",
        "body": _chip_body(title="Local note command", bullets=["Answered on this Deck. The AI was not asked."]),
    }


def proton_logs_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    if not (snapshot.get("proton_log_excerpt_attached") or snapshot.get("proton_log_notes")):
        return None
    sources = snapshot.get("proton_log_sources") or []
    paths = [str(s.get("path", "")) for s in sources if isinstance(s, dict) and s.get("path")]
    bullets: list[str] = []
    if snapshot.get("proton_log_excerpt_attached"):
        bullets.append("Excerpt attached to system prompt")
    else:
        bullets.append("No excerpt attached")
    notes = str(snapshot.get("proton_log_notes") or "").strip()
    if notes:
        bullets.append(notes)
    return {
        "id": "proton_logs",
        "rank": rank,
        "label": "Read Proton log tail" if snapshot.get("proton_log_excerpt_attached") else "Proton logs (skipped)",
        "short_label": "Proton log" if snapshot.get("proton_log_excerpt_attached") else "",
        "attached": bool(snapshot.get("proton_log_excerpt_attached")),
        "tier_class": "",
        "body": _chip_body(title="Proton / Steam logs", paths=paths, bullets=bullets),
    }


def journal_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    journal_count = int(snapshot.get("proton_journal_entry_count") or 0)
    if not (journal_count > 0 or snapshot.get("proton_journal_notes")):
        return None
    bullets_j: list[str] = []
    if snapshot.get("proton_journal_attached"):
        bullets_j.append(f"{journal_count} prior attempt(s) injected")
    else:
        bullets_j.append("Journal present but not injected this Ask")
    jnotes = str(snapshot.get("proton_journal_notes") or "").strip()
    if jnotes:
        bullets_j.append(jnotes)
    return {
        "id": "journal",
        "rank": rank,
        "label": f"Inject {journal_count} prior tries" if journal_count else "Experiment journal",
        "short_label": short.journal_short_label(journal_count),
        "attached": bool(snapshot.get("proton_journal_attached")),
        "tier_class": "",
        "body": _chip_body(title="Proton experiment journal", bullets=bullets_j),
    }


def screenshot_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    img_count = int(snapshot.get("user_image_count") or 0)
    att_paths = [str(p) for p in (snapshot.get("attachment_paths") or []) if p]
    if not (img_count > 0 or att_paths):
        return None
    return {
        "id": "screenshot",
        "rank": rank,
        "label": f"Attach {img_count or len(att_paths)} screenshot(s)",
        "short_label": short.screenshot_short_label(img_count or len(att_paths)),
        "attached": img_count > 0 or len(att_paths) > 0,
        "tier_class": "",
        "body": _chip_body(
            title="Screenshot attachment",
            paths=att_paths,
            bullets=[f"{img_count or len(att_paths)} image(s) sent to vision model"],
        ),
    }


def user_notes_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    user_notes = [n for n in (snapshot.get("user_notes_attached") or []) if isinstance(n, dict)]
    if not user_notes:
        return None
    return {
        "id": "user_notes",
        "rank": rank,
        "label": f"Your notes ({len(user_notes)})",
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Your notes",
            bullets=[str(n.get("text") or "") for n in user_notes],
        ),
    }


def kb_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    if not (snapshot.get("kb_attached") or snapshot.get("kb_notes") or snapshot.get("kb_unavailable_reason")):
        return None
    kb_sources = snapshot.get("kb_sources") or []
    kb_bullets: list[str] = []
    retrieval_method = str(snapshot.get("kb_retrieval_method") or "keyword")
    if snapshot.get("kb_attached"):
        kb_bullets.append(f"Retrieval: {kb_retrieval_detail_label(retrieval_method)}")
        kb_domain = str(snapshot.get("kb_domain") or "").strip().lower()
        kb_notes = str(snapshot.get("kb_notes") or "").strip().lower()
        if kb_domain == "compat" or kb_notes == "compat_tips":
            kb_bullets.append(_kb_tip_source_line(kb_sources))
        tier = str(snapshot.get("kb_trust_tier") or "").strip()
        if tier:
            kb_bullets.append(f"Trust tier: {tier}")
        kb_notes = str(snapshot.get("kb_notes") or "").strip()
        if kb_notes:
            kb_bullets.append(kb_notes)
        timing = snapshot.get("kb_timing_ms") or {}
        embed_ms = timing.get("embed_ms")
        rerank_ms = timing.get("rerank_ms")
        if embed_ms:
            kb_bullets.append(f"Embed: {embed_ms} ms")
        if rerank_ms:
            kb_bullets.append(f"Re-rank: {rerank_ms} ms")
    else:
        reason = str(snapshot.get("kb_unavailable_reason") or snapshot.get("kb_notes") or "").strip()
        kb_bullets.append(reason or "Not attached")
    chip_label = (
        kb_retrieval_chip_label(retrieval_method)
        if snapshot.get("kb_attached")
        else "Knowledge base (skipped)"
    )
    return {
        "id": "kb",
        "rank": rank,
        "label": chip_label,
        "short_label": short.kb_short_label(bool(snapshot.get("kb_attached"))),
        "attached": bool(snapshot.get("kb_attached")),
        "tier_class": "",
        "body": _chip_body(
            title="Local knowledge base",
            bullets=kb_bullets,
            # `paths` only ever held plain strings, and retrieval has always emitted
            # dicts, so every source was filtered out here and no card was ever
            # credited in the UI. Structured attribution now has its own field; the
            # string branch stays for any caller still passing bare paths.
            paths=[str(s) for s in kb_sources if isinstance(s, str)],
            attribution=build_attribution_entries(kb_sources),
        ),
    }


def kb_coverage_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    kb_coverage_status = str(snapshot.get("kb_coverage_status") or "").strip()
    if not kb_coverage_status:
        return None
    kb_section_count = int(snapshot.get("kb_coverage_section_count") or 0)
    kb_coverage_reason = str(snapshot.get("kb_coverage_reason") or "").strip()
    return {
        "id": "kb_coverage",
        "rank": rank,
        "label": kb_coverage_chip_label(
            status=kb_coverage_status,
            section_count=kb_section_count,
        ),
        "short_label": short.kb_coverage_short_label(kb_coverage_status, kb_section_count),
        "attached": kb_coverage_status == "sections" and kb_section_count > 0,
        "tier_class": "",
        "body": _chip_body(
            title="Knowledge base coverage",
            bullets=kb_coverage_detail_bullets(
                status=kb_coverage_status,
                section_count=kb_section_count,
                reason=kb_coverage_reason,
            ),
        ),
    }


def tdp_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    tdp_w = snapshot.get("tdp_cap_watts")
    if tdp_w is None:
        return None
    return {
        "id": "tdp",
        "rank": rank,
        "label": "Read current TDP",
        "short_label": short.tdp_short_label(tdp_w),
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Power context",
            bullets=[f"{tdp_w} W cap read for this reply"],
        ),
    }


def reply_verbosity_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    reply_verbosity = str(snapshot.get("reply_verbosity") or "").strip()
    if not reply_verbosity:
        return None
    return {
        "id": "reply_verbosity",
        "rank": rank,
        "label": f"Reply style: {reply_verbosity}",
        "short_label": short.reply_style_short_label(reply_verbosity),
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Reply verbosity",
            bullets=[f"Active style: {reply_verbosity}"],
        ),
    }


def reasoning_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    # Plan 57: the model's own thinking, if it thought at all. Nothing shown on a turn with
    # thinking Off, or on a model that cannot think -- ``reasoning_text`` is "" in both cases.
    reasoning_text = str(snapshot.get("reasoning_text") or "").strip()
    if not reasoning_text:
        return None
    return {
        "id": "reasoning",
        "rank": rank,
        "label": reasoning_chip_label(
            effort_key=str(snapshot.get("reasoning_effort") or ""),
            seconds=snapshot.get("reasoning_seconds"),
            tokens=snapshot.get("reasoning_tokens"),
        ),
        "short_label": short.reasoning_short_label(snapshot.get("reasoning_seconds")),
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Reasoning",
            bullets=[
                "The token count is an estimate — Ollama's own count does not separate "
                "thinking from the answer.",
            ],
        ),
    }


def spoiler_risk_chip(snapshot: dict[str, Any], rank: int) -> dict[str, Any]:
    """Always made: every answer carries a spoiler estimate."""
    spoiler_signals = spoiler_risk_signals_from_snapshot(snapshot)
    assistant_for_tag = str(
        snapshot.get("assistant_raw") or snapshot.get("final_response") or ""
    )
    model_band = parse_bonsai_spoiler_risk_tag(assistant_for_tag)
    spoiler_band = compute_spoiler_risk_band(spoiler_signals, assistant_text=assistant_for_tag)
    return {
        "id": "spoiler_risk",
        "rank": rank,
        "label": spoiler_risk_chip_label(spoiler_band),
        "short_label": short.spoiler_short_label(spoiler_band),
        "attached": True,
        "tier_class": "",
        "body": _chip_body(
            title="Spoiler likelihood estimate",
            bullets=spoiler_risk_detail_bullets(
                spoiler_band,
                spoiler_signals,
                model_band=model_band,
            ),
        ),
    }


def model_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    disclosure = snapshot.get("model_policy_disclosure")
    model_name = str(snapshot.get("ollama_model") or "").strip()
    if not (isinstance(disclosure, dict) or model_name):
        return None
    src_class = ""
    label = "Model routing"
    short_model = short.model_short_label(model_name)
    if isinstance(disclosure, dict):
        src_class = str(disclosure.get("source_class") or "")
        m = str(disclosure.get("model") or model_name or "").strip()
        tier_num = disclosure.get("tier")
        label = f"Routed {m}" if m else "Model policy"
        short_model = short.model_short_label(m)
        if tier_num is not None:
            label += f" · Tier {tier_num}"
    elif model_name:
        label = f"Routed {model_name}"
    bullets_m: list[str] = []
    if isinstance(disclosure, dict) and disclosure.get("rationale"):
        bullets_m.append(str(disclosure.get("rationale")))
    return {
        "id": "model",
        "rank": rank,
        "label": label,
        "short_label": short_model,
        "attached": bool(model_name),
        "tier_class": _tier_class_from_source_class(src_class),
        "body": _chip_body(title="Model source policy", bullets=bullets_m or [label]),
    }


def spy_chip(snapshot: dict[str, Any], rank: int) -> Optional[dict[str, Any]]:
    # Only shown at all when the Spy actually lied this turn (Heavy/Unleashed accent) -- below
    # that he is the ordinary smooth voice and this chip never appears, the same way the safety
    # notice above only shows up when the destructive-advice guard actually fired.
    if not snapshot.get("spy_lying_active"):
        return None
    spy_lies = [str(s).strip() for s in (snapshot.get("spy_lies") or []) if str(s).strip()]
    bullets_spy = ["The Spy was on"] + spy_lies if spy_lies else [
        "The Spy was on and did not confess"
    ]
    return {
        "id": "spy",
        "rank": rank,
        "label": "Spy",
        "short_label": "",
        "attached": True,
        "tier_class": "",
        "body": _chip_body(title="The Spy was lying", bullets=bullets_spy),
    }


# The row, in the order the screen shows it. A builder that gives back None adds nothing and
# does not use up a number.
ANSWER_CHIP_BUILDERS: tuple[Callable[[dict[str, Any], int], Optional[dict[str, Any]]], ...] = (
    proton_logs_chip,
    journal_chip,
    screenshot_chip,
    user_notes_chip,
    kb_chip,
    kb_coverage_chip,
    tdp_chip,
    reply_verbosity_chip,
    reasoning_chip,
    spoiler_risk_chip,
    model_chip,
    spy_chip,
)
