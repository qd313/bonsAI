"""Title: The words and small labels behind each "Show details" chip

Purpose: Each chip in the "Show details" panel has a label, a short label and a few lines of
detail. The small functions here make those words: how a knowledge-base search is named, how long
the model thought, what the knowledge base covered for this game, and the credit line for each
wiki the answer drew on. They are plain text-in, text-out functions, so they can be used and
tested without building a whole record.
Used for: `transparency_service.py`, which builds the chips from them and still offers every name
here to the files that already import it from there; `kb_not_in_notes_notice.py` and the knowledge
base's credit lines reach them through it.
Solves: One file holding both the record of an answer and every word on every chip.
Does not: Decide which chips an answer gets or in what order (that is `build_context_chips_manifest`
in `transparency_service.py`), or look at a record of an answer: it is handed plain values.
"""

from __future__ import annotations

import re
from typing import Any, Optional

from backend.knowledge.knowledge_base_cards import _COMPAT_GAME_TITLE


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
