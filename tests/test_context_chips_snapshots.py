"""Title: Saved copies of every chip "Show details" can make

Purpose: `build_context_chips_manifest` decides which chips a "Show details" panel shows, their
words, their order and their numbers. This test feeds it hand-made records, one for each chip and
a few for the ways a chip can read differently, and compares what comes back, written out as text,
with the copy saved in `tests/fixtures/context_chips_snapshots.txt`. The text keeps the order the
keys were written in, because an ordinary comparison of two dicts does not notice a change of order
and the screen reads the chips in the order given.
Used for: Anyone who changes how the chips are built; a failing line names the record that moved.
Solves: A tidy-up of the chip builder changing a word, a number or an order with nothing failing.
Does not: Test the wording itself (the other `test_transparency_*` files do); it only holds it still.
"""

from __future__ import annotations

import json
import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "py_modules"))

from backend.answer.transparency_service import build_context_chips_manifest  # noqa: E402

SNAPSHOT_FILE = Path(__file__).resolve().parent / "fixtures" / "context_chips_snapshots.txt"

# A fixed set of spoiler signals, so the spoiler chip never depends on a data file.
_SIGNALS = {
    "ask_mode": "strategy",
    "app_id": "1",
    "app_name": "Test Game",
    "game_genres": "Action",
    "asked_entity": "",
    "kb_entity_match": False,
    "kb_section_types": [],
    "title_profile": "low_narrative",
    "is_troubleshooting": False,
}
_PICK = {"mode": "strategy", "reason_key": "boss", "reason": "this reads like a boss question."}

# name -> (the record, the overflow notes handed in, or None)
CASES: dict[str, tuple[dict, list[str] | None]] = {
    "nothing_but_the_always_chips": ({"spoiler_risk_signals": _SIGNALS}, None),
    "local_note_command_early_exit": (
        {"route": "note_command", "auto_pick": _PICK, "kb_attached": True, "spy_lying_active": True},
        ["ignored: the early exit has no skips"],
    ),
    "auto_pick_first": ({"auto_pick": _PICK, "spoiler_risk_signals": _SIGNALS}, None),
    "proton_log_attached_with_notes": (
        {
            "proton_log_excerpt_attached": True,
            "proton_log_notes": "  tail of 40 lines  ",
            "proton_log_sources": [{"path": "/a/b.log"}, {"nopath": 1}, "text", {"path": ""}],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "proton_log_skipped_with_notes": (
        {"proton_log_notes": "no log found", "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "journal_attached": (
        {
            "proton_journal_entry_count": 3,
            "proton_journal_attached": True,
            "proton_journal_notes": "latest first",
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "journal_present_not_injected": (
        {"proton_journal_entry_count": 1, "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "journal_notes_only": ({"proton_journal_notes": "empty so far", "spoiler_risk_signals": _SIGNALS}, None),
    "screenshot_by_count": ({"user_image_count": 2, "spoiler_risk_signals": _SIGNALS}, None),
    "screenshot_by_paths": (
        {"attachment_paths": ["/x/one.png", "", "/x/two.png"], "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "user_notes": (
        {
            "user_notes_attached": [{"text": "Prefers the bow"}, "not a dict", {"text": "Skip cutscenes"}, {}],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "kb_attached_full": (
        {
            "kb_attached": True,
            "kb_retrieval_method": "hybrid",
            "kb_trust_tier": "curated",
            "kb_notes": "Two cards",
            "kb_timing_ms": {"embed_ms": 12, "rerank_ms": 34},
            "kb_sources": [
                {"title": "Hades — Boss tips", "url": "https://www.wiki.example.com/hades", "license": "CC BY-SA",
                 "captured": "2026-01-05T10:00:00"},
                {"title": "Hades — Weapons", "url": "https://wiki.example.com/w", "license": "CC BY-SA",
                 "captured": "2025-12-01"},
                {"title": "Own memory note"},
                "a bare path",
            ],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "kb_attached_default_method": ({"kb_attached": True, "spoiler_risk_signals": _SIGNALS}, None),
    "kb_attached_compat_domain_shared_tip": (
        {
            "kb_attached": True,
            "kb_domain": "COMPAT",
            "kb_sources": [{"title": "Shared troubleshooting — Fix"}],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "kb_attached_compat_notes_own_game_tip": (
        {
            "kb_attached": True,
            "kb_notes": "Compat_Tips",
            "kb_sources": [{"title": "Deep Rock — Own tip"}, {"title": "Deep Rock — Another"}],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "kb_attached_compat_mixed_tips": (
        {
            "kb_attached": True,
            "kb_domain": "compat",
            "kb_sources": [{"title": "Game A — Tip"}, {"title": "Shared troubleshooting — Shared"}, {"title": "Game B — Tip"}],
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "kb_skipped_with_reason": (
        {"kb_unavailable_reason": "  no library  ", "kb_notes": "ignored", "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "kb_skipped_reason_from_notes": ({"kb_notes": "turned off", "spoiler_risk_signals": _SIGNALS}, None),
    "kb_coverage_sections": (
        {"kb_coverage_status": "sections", "kb_coverage_section_count": 3, "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "kb_coverage_other_status": (
        {
            "kb_coverage_status": " no_sections ",
            "kb_coverage_reason": "nothing matched",
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "tdp": ({"tdp_cap_watts": 12, "spoiler_risk_signals": _SIGNALS}, None),
    "tdp_zero_still_shown": ({"tdp_cap_watts": 0, "spoiler_risk_signals": _SIGNALS}, None),
    "reply_verbosity": ({"reply_verbosity": " detailed ", "spoiler_risk_signals": _SIGNALS}, None),
    "reasoning": (
        {
            "reasoning_text": "  thinking it over  ",
            "reasoning_effort": "high",
            "reasoning_seconds": 7,
            "reasoning_tokens": 420,
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "reasoning_no_numbers": ({"reasoning_text": "hmm", "spoiler_risk_signals": _SIGNALS}, None),
    "spoiler_model_tag_high": (
        {
            "assistant_raw": "Beat it. <bonsai-spoiler-risk>high</bonsai-spoiler-risk>",
            "final_response": "ignored",
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "spoiler_from_final_response": (
        {"final_response": "Plain answer.", "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "spoiler_high_signals_and_model_tag": (
        {
            "assistant_raw": "x <bonsai-spoiler-risk>medium</bonsai-spoiler-risk>",
            "spoiler_risk_signals": {**_SIGNALS, "title_profile": "high_narrative", "ask_mode": "expert",
                                     "kb_section_types": ["plot"], "asked_entity": "the ending"},
        },
        None,
    ),
    "model_disclosure_with_tier_and_rationale": (
        {
            "ollama_model": "gemma4:e2b-it-qat",
            "model_policy_disclosure": {
                "source_class": "open-weight",
                "model": "gemma4:e2b-it-qat",
                "tier": 2,
                "rationale": "Open weights, runs on the Deck.",
            },
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "model_disclosure_foss_tier_zero": (
        {
            "model_policy_disclosure": {"source_class": "FOSS", "model": "tiny:1b", "tier": 0},
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "model_disclosure_without_model_name": (
        {"model_policy_disclosure": {"source_class": "non_foss"}, "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "model_disclosure_falls_back_to_snapshot_model": (
        {
            "ollama_model": "fallback:3b",
            "model_policy_disclosure": {"source_class": "unknown"},
            "spoiler_risk_signals": _SIGNALS,
        },
        None,
    ),
    "model_name_only": ({"ollama_model": " qwen3:8b ", "spoiler_risk_signals": _SIGNALS}, None),
    "spy_with_lies": (
        {"spy_lying_active": True, "spy_lies": ["Said 4 W is plenty", "  ", "Said no cooldown"],
         "spoiler_risk_signals": _SIGNALS},
        None,
    ),
    "spy_without_lies": ({"spy_lying_active": True, "spoiler_risk_signals": _SIGNALS}, None),
    "overflow_skips_kept_and_blank_dropped": (
        {"spoiler_risk_signals": _SIGNALS},
        ["Skipped chip A", "   ", "", "Skipped chip B"],
    ),
    "everything_at_once": (
        {
            "auto_pick": _PICK,
            "proton_log_excerpt_attached": True,
            "proton_log_sources": [{"path": "/p/log"}],
            "proton_journal_entry_count": 2,
            "proton_journal_attached": True,
            "user_image_count": 1,
            "attachment_paths": ["/s/shot.png"],
            "user_notes_attached": [{"text": "A note"}],
            "kb_attached": True,
            "kb_retrieval_method": "keyword",
            "kb_sources": [{"title": "G — T", "url": "https://wiki.example.com/x", "license": "CC BY"}],
            "kb_coverage_status": "sections",
            "kb_coverage_section_count": 2,
            "tdp_cap_watts": 10,
            "reply_verbosity": "short",
            "reasoning_text": "thought",
            "reasoning_effort": "low",
            "reasoning_seconds": 2,
            "reasoning_tokens": 50,
            "assistant_raw": "Hi <bonsai-spoiler-risk>low</bonsai-spoiler-risk>",
            "ollama_model": "gemma4:e2b-it-qat",
            "model_policy_disclosure": {"source_class": "open_weight", "model": "gemma4:e2b-it-qat", "tier": 1},
            "spy_lying_active": True,
            "spy_lies": ["A lie"],
            "route": "ollama",
            "success": True,
            "app_id": "1",
            "app_name": "Test Game",
            "elapsed_seconds": 3.2,
            "spoiler_risk_signals": _SIGNALS,
        },
        ["Skipped chip"],
    ),
}

EVERY_CHIP = [
    "auto", "local_command", "proton_logs", "journal", "screenshot", "user_notes", "kb", "kb_coverage",
    "tdp", "reply_verbosity", "reasoning", "spoiler_risk", "model", "spy", "developer",
]


def _run(name: str) -> dict:
    snapshot, skips = CASES[name]
    return build_context_chips_manifest(snapshot=snapshot, overflow_skips=skips)


def render_all() -> str:
    """One line per chip, its keys in the order given. A chip word for word the same as one written
    for an earlier case is written as "same as an earlier case", so the file is not forty copies of it."""
    lines: list[str] = []
    written: set[str] = set()
    for name in CASES:
        result = _run(name)
        lines.append(f"### {name}")
        for chip in result["context_chips"]:
            text = json.dumps(chip, ensure_ascii=False)  # no sort_keys: key order counts
            lines.append(f"{chip['id']}: same as an earlier case" if text in written else text)
            written.add(text)
        lines.append("overflow_skips: " + json.dumps(result["overflow_skips"], ensure_ascii=False))
    return "\n".join(lines) + "\n"


class ContextChipSnapshotTests(unittest.TestCase):
    def test_every_chip_appears_in_some_case(self):
        seen: set[str] = set()
        for name in CASES:
            seen.update(chip["id"] for chip in _run(name)["context_chips"])
        self.assertEqual(sorted(seen), sorted(EVERY_CHIP))

    def test_the_text_matches_the_saved_copy(self):
        saved = SNAPSHOT_FILE.read_text(encoding="utf-8").replace("\r\n", "\n")
        now = render_all()
        if saved != now:
            saved_blocks = dict(b.split("\n", 1) for b in saved.split("### ")[1:])
            now_blocks = dict(b.split("\n", 1) for b in now.split("### ")[1:])
            moved = [n for n in now_blocks if saved_blocks.get(n) != now_blocks[n]]
            self.fail(f"These records no longer match the saved copy: {moved or 'file differs elsewhere'}")


if __name__ == "__main__":
    if "--write" in sys.argv:
        SNAPSHOT_FILE.write_text(render_all(), encoding="utf-8", newline="\n")
        print(f"wrote {SNAPSHOT_FILE}")
    else:
        unittest.main()
