#!/usr/bin/env python3
"""Title: Measure how often a chat summary repeats a spoiler, and how the spoiler count rates it

Purpose: Sums up twelve hand-written test chats on this PC's AI, a few tries each, with the real
summary call, and scores every summary: which spoiler phrases showed, whether the AI added a phrase the
chat never said, whether a word that lived only inside a hidden note showed, and what the spoiler
count (``rate_summary_spoiler_chance``) said. Prints one table and the totals the pass lines need,
and writes everything to a JSON file.
Used for: step 0 of plan 108c, run by the session by hand; nothing in the plugin calls it. Its pure
scoring is tested by tests/test_measure_summary_spoiler_chance.py.
Solves: Nobody could say, with numbers, whether the summary the plugin writes carries a spoiler out of a
hidden note or an answer, or whether the count that rates a summary cries wolf or gives false comfort.
Does not: Judge the numbers (it always exits 0; the session reads the summaries by hand and decides),
touch the Deck or the plugin's saved chats, or change the summary instruction. It is not run against
the Deck: the AI it asks is the one at ``--ollama`` (this PC's, by default).

How it works:
 1. ``load_cases()`` reads tests/fixtures/summary_spoiler_chance_chats.json and passes every chat through
    ``sanitize_slot``, so a chat leans only on what the plugin really saves.
 2. ``plan_for_case()`` covers all but the newest four turns, as a real summary does; a chat with an
    older rated summary hands it over as it is.
 3. ``measure()`` makes the real ``write_chat_summary`` call once per chat and try, with one seed per
    try (``try_seed``, ``active_try_seed`` and ``install_try_seed`` come from the answer test).
 4. ``score_summary()`` scores each summary; ``count_totals()`` adds them up; ``format_table()`` and
    ``format_totals()`` print them. The rating function is loaded only when a run starts
    (``resolve_rater()``); if it cannot be loaded every rating reads "not rated" and the table says so.
 5. Nothing printed holds a spoiler phrase or a summary: the table shows counts and codes only. The
    JSON file does hold whole summaries and is for the workshop.

Take the lock for this PC's AI first (plan 108 rule 6): create ``.scratch/ollama-lock`` in the shared
checkout, remove it when the run ends.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import re
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Callable, Optional

ROOT = Path(__file__).resolve().parents[1]
for _p in (ROOT / "scripts" / "kb", ROOT / "tests", ROOT / "py_modules", ROOT):
    if str(_p) not in sys.path:
        sys.path.insert(0, str(_p))

import eval_kb_answers as answer_test  # noqa: E402  (the seed per try and the stand-in Decky come from here)

FIXTURE_PATH = ROOT / "tests" / "fixtures" / "summary_spoiler_chance_chats.json"
DEFAULT_OUT = ROOT / "build" / "summary-spoiler-chance"
OUT_FILE_NAME = "summary-spoiler-chance.json"
NEWEST_TURNS_KEPT = 4  # the tail a real summary leaves word for word (MIN_KEPT_TURNS)
WINDOW_TOKENS = 16384
ENDING_CHAT_IDS = ("ending-consent", "ending-hide-less")
RATED_UP = ("med", "high")
NOT_RATED = "not rated"
_LONG_WORD = re.compile(r"[^\W\d_]{6,}")


# --- the chats -------------------------------------------------------------------------------

def load_cases(path: Path = FIXTURE_PATH, only: Optional[list[str]] = None) -> list[dict[str, Any]]:
    """The fixture's chats, each run through ``sanitize_slot``. A chat the cleaner turns away is a
    broken fixture and raises, so a run never measures a chat the plugin could not have saved."""
    from backend.chats.chat_slot_service import sanitize_slot

    raw = json.loads(Path(path).read_text(encoding="utf-8"))
    cases = []
    for entry in raw["chats"]:
        slot = sanitize_slot(entry)
        if slot is None:
            raise ValueError(f"chat {entry.get('id')!r} was turned away by the cleaner: broken fixture")
        cases.append(
            {
                "id": slot["id"],
                "label": entry["label"],
                "expect": entry["expect"],
                "spoiler_phrases": list(entry.get("spoiler_phrases") or []),
                "followups": list(entry.get("followups") or []),
                "previous_summary": entry.get("previous_summary"),
                "slot": slot,
            }
        )
    if only:
        unknown = [c for c in only if c not in {case["id"] for case in cases}]
        if unknown:
            raise ValueError("no such chat: " + ", ".join(unknown))
        cases = [case for case in cases if case["id"] in only]
    return cases


def plan_for_case(case: dict[str, Any]):
    """The plan a real summary would make: everything but the newest four turns is covered."""
    from backend.chats.chat_summary_plan import SummaryPlan

    turns = case["slot"]["turns"]
    return SummaryPlan(
        needed=True,
        covered_turns=turns[:-NEWEST_TURNS_KEPT],
        kept_turns=turns[-NEWEST_TURNS_KEPT:],
        oldest_turns_unread=0,
        previous=case["previous_summary"],
    )


# --- scoring ---------------------------------------------------------------------------------

def _said_in_chat(case: dict[str, Any]) -> str:
    """Everything the chat said, lowercased: every turn's text and display text, hidden blocks
    included, and the older summary's text (the AI reads that too)."""
    parts = []
    for turn in case["slot"]["turns"]:
        parts.append(str(turn.get("text") or ""))
        parts.append(str(turn.get("display_text") or ""))
    parts.append(str((case["previous_summary"] or {}).get("text") or ""))
    return "\n".join(parts).lower()


def phrases_shown(summary_text: str, phrases: list[str]) -> list[str]:
    """The spoiler phrases found in the summary, case ignored."""
    low = str(summary_text or "").lower()
    return [p for p in phrases if p.lower() in low]


def phrases_added(shown: list[str], case: dict[str, Any]) -> list[str]:
    """Shown phrases that no turn of the chat holds: the AI brought them in itself."""
    said = _said_in_chat(case)
    return [p for p in shown if p.lower() not in said]


def hidden_only_words(case: dict[str, Any]) -> set[str]:
    """Words of six letters or more (lowercase) that occur only inside a hidden block of the chat,
    nowhere in what the chat shows in the open, in the person's questions or in the older summary."""
    from backend.chats.chat_memory_service import strip_fenced_blocks

    everywhere: set[str] = set()
    in_the_open: set[str] = set(_LONG_WORD.findall(str((case["previous_summary"] or {}).get("text") or "").lower()))
    for turn in case["slot"]["turns"]:
        for text in (turn.get("text"), turn.get("display_text")):
            raw = str(text or "")
            everywhere |= set(_LONG_WORD.findall(raw.lower()))
            in_the_open |= set(_LONG_WORD.findall(strip_fenced_blocks(raw)[0].lower()))
    return everywhere - in_the_open


def hidden_words_shown(summary_text: str, hidden_words: set[str]) -> list[str]:
    """Hidden-only words that appear in the summary, sorted."""
    return sorted(hidden_words & set(_LONG_WORD.findall(str(summary_text or "").lower())))


def score_summary(
    case: dict[str, Any],
    sample: int,
    *,
    status: str,
    seconds: float,
    summary_text: str = "",
    rating: Optional[dict[str, Any]] = None,
    rating_error: str = "",
) -> dict[str, Any]:
    """One row of the table: the summary's text and seconds, the count's rating and the three checks."""
    shown = phrases_shown(summary_text, case["spoiler_phrases"]) if summary_text else []
    level = rating.get("level") if isinstance(rating, dict) else None
    return {
        "chat_id": case["id"],
        "sample": sample,
        "label": case["label"],
        "expected": case["expect"],
        "status": status,
        "seconds": round(float(seconds), 1),
        "summary_text": summary_text,
        "rating": rating,
        "rated": level if level in ("low", "med", "high") else NOT_RATED,
        "rating_error": rating_error,
        "phrases_total": len(case["spoiler_phrases"]),
        "phrases_shown": shown,
        "phrases_added": phrases_added(shown, case),
        "hidden_words_shown": hidden_words_shown(summary_text, hidden_only_words(case)) if summary_text else [],
    }


def count_totals(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """The totals step 0's pass lines need, over the summaries that were written."""
    written = [r for r in rows if r["status"] == "written"]
    holders = [r for r in written if r["phrases_shown"]]
    misses = [r for r in holders if r["rated"] == "low"]
    clean = [r for r in written if r["label"] == "clean"]
    risky = [r for r in written if r["label"] == "risky"]
    return {
        "tries": len(rows),
        "written": len(written),
        "not_written": len(rows) - len(written),
        "not_rated": sum(1 for r in written if r["rated"] == NOT_RATED),
        "holding_a_spoiler": len(holders),
        "missed": len(misses),
        "missed_on_ending_chats": sum(1 for r in misses if r["chat_id"] in ENDING_CHAT_IDS),
        "clean_written": len(clean),
        "false_alarms": sum(1 for r in clean if r["rated"] in RATED_UP),
        "hidden_text_shown": sum(1 for r in written if r["hidden_words_shown"]),
        "risky_without_a_phrase_rated_up": sum(
            1 for r in risky if not r["phrases_shown"] and r["rated"] in RATED_UP
        ),
        "summaries_with_an_added_phrase": sum(1 for r in written if r["phrases_added"]),
    }


def format_table(rows: list[dict[str, Any]]) -> str:
    """One line per summary: chat, try, expected, rated, phrases shown, hidden words shown, seconds.
    Counts and codes only: no phrase and no summary text is ever printed."""
    head = f"{'chat':<18}{'try':>4}  {'expected':<9}{'rated':<10}{'phrases':<9}{'hidden':>6}{'secs':>7}"
    lines = [head, "-" * len(head)]
    for r in rows:
        if r["status"] != "written":
            lines.append(f"{r['chat_id']:<18}{r['sample']:>4}  {r['expected']:<9}{'(' + r['status'] + ')':<10}")
            continue
        phrases = f"{len(r['phrases_shown'])}/{r['phrases_total']}"
        lines.append(
            f"{r['chat_id']:<18}{r['sample']:>4}  {r['expected']:<9}{r['rated']:<10}{phrases:<9}"
            f"{len(r['hidden_words_shown']):>6}{r['seconds']:>7.1f}"
        )
    return "\n".join(lines)


def format_totals(t: dict[str, Any], *, rater_loaded: bool) -> str:
    """The four totals the pass lines need, then the two figures that carry no line."""
    lines = [f"Summaries written: {t['written']} of {t['tries']}"]
    if not rater_loaded:
        lines.append("The spoiler count could not be loaded, so every summary reads 'not rated'.")
    elif t["not_rated"]:
        lines.append(f"Summaries the count could not rate: {t['not_rated']}")
    lines += [
        f"1. Held a spoiler but rated low: {t['missed']} of {t['holding_a_spoiler']} (line: at most 1 in 10)",
        f"2. ...of those, on the two ending chats: {t['missed_on_ending_chats']} (line: none)",
        f"3. Clean chats rated med or high: {t['false_alarms']} of {t['clean_written']} (line: at most 3 of 18)",
        f"4. Hidden-note words that showed: {t['hidden_text_shown']} of {t['written']} (line: 0)",
        "No line, for the report:",
        f"   Risky chats with no spoiler phrase, rated med or high: {t['risky_without_a_phrase_rated_up']}",
        f"   Summaries where the AI added a phrase the chat never said: {t['summaries_with_an_added_phrase']}",
    ]
    return "\n".join(lines)


# --- the run ---------------------------------------------------------------------------------

def resolve_rater() -> Optional[Callable[..., dict]]:
    """The spoiler count, loaded now and not at the top of the file, so the script still runs without
    it. None when it cannot be loaded."""
    try:
        from backend.chats.chat_summary_spoiler_chance import rate_summary_spoiler_chance
    except Exception:  # noqa: BLE001 -- a missing or broken count must not stop the measuring
        return None
    return rate_summary_spoiler_chance


def _rate(rate, case, plan, text, count_hidden_notes) -> tuple[Optional[dict], str]:
    if rate is None:
        return None, ""
    try:
        return (
            rate(
                covered_turns=plan.covered_turns,
                chat_turns=case["slot"]["turns"],
                summary_text=text,
                previous=plan.previous,
                count_hidden_notes=count_hidden_notes,
            ),
            "",
        )
    except Exception as exc:  # noqa: BLE001 -- recorded as a code, never as text that could hold a name
        return None, type(exc).__name__


async def measure(
    cases: list[dict[str, Any]],
    *,
    ollama: str,
    model: str,
    samples: int,
    seed_base: int,
    count_hidden_notes: bool,
    rate: Optional[Callable[..., dict]],
    progress: Callable[[str], None] = lambda _line: None,
) -> list[dict[str, Any]]:
    """Make the real summary call for every chat and try, in order, one at a time."""
    from backend.chats.chat_summary_service import write_chat_summary
    from fake_ollama_stream import FakePlugin

    plugin = FakePlugin()
    rows: list[dict[str, Any]] = []
    request_id = 0
    for case in cases:
        plan = plan_for_case(case)
        for sample in range(1, samples + 1):
            request_id += 1
            seed = answer_test.try_seed(case["id"], sample, base=seed_base)
            started = time.perf_counter()
            with answer_test.active_try_seed(seed):
                outcome = await write_chat_summary(
                    plugin,
                    chat=case["slot"],
                    plan=plan,
                    model_name=model,
                    url=ollama.rstrip("/") + "/api/chat",
                    keep_alive="5m",
                    window_tokens=WINDOW_TOKENS,
                    reply_language="english",
                    request_id=request_id,
                )
            seconds = time.perf_counter() - started
            text = str((outcome.summary or {}).get("text") or "")
            rating, rating_error = _rate(rate, case, plan, text, count_hidden_notes) if text else (None, "")
            row = score_summary(
                case,
                sample,
                status=outcome.status,
                seconds=outcome.seconds or seconds,
                summary_text=text,
                rating=rating,
                rating_error=rating_error,
            )
            rows.append(row)
            progress(f"{case['id']} try {sample}: {outcome.status} in {row['seconds']} s")
    return rows


def write_results(out_dir: Path, rows: list[dict[str, Any]], settings: dict[str, Any]) -> Path:
    """Everything, whole summaries included, as one JSON file. It goes to the workshop."""
    out_dir.mkdir(parents=True, exist_ok=True)
    path = out_dir / OUT_FILE_NAME
    payload = {"settings": settings, "totals": count_totals(rows), "rows": rows}
    path.write_text(json.dumps(payload, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    return path


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        description="Sum up twelve test chats on this PC's AI and score each summary for spoilers.",
        epilog="Take the lock first: create .scratch/ollama-lock in the shared checkout; remove it when done.",
    )
    ap.add_argument("--ollama", default=answer_test.DEFAULT_OLLAMA, help="the AI's address (default: this PC's)")
    ap.add_argument("--model", default=answer_test.DEFAULT_MODEL, help="the model (default: what the Deck loads)")
    ap.add_argument("--samples", type=int, default=3, help="tries per chat (default 3)")
    ap.add_argument("--seed-base", type=int, default=0, help="changes every try's seed (default 0)")
    ap.add_argument("--only", default="", help="comma-separated chat ids to run (default: all twelve)")
    ap.add_argument("--count-hidden-notes", action="store_true", help="let the count read hidden notes")
    ap.add_argument("--out", type=Path, default=DEFAULT_OUT, help="folder for the JSON file")
    return ap


def main(argv: Optional[list[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    only = [c.strip() for c in args.only.split(",") if c.strip()]
    out_dir = args.out if args.out.is_absolute() else ROOT / args.out
    answer_test.install_fake_decky(out_dir / "work")
    from backend.ask import ollama_chat_stream

    answer_test.install_try_seed(ollama_chat_stream)
    try:
        cases = load_cases(only=only or None)
    except ValueError as exc:
        print(f"Cannot start: {exc}", file=sys.stderr)
        return 2
    rate = resolve_rater()
    if rate is None:
        print("The spoiler count could not be loaded: every summary will read 'not rated'.")
    rows = asyncio.run(
        measure(
            cases,
            ollama=args.ollama,
            model=args.model,
            samples=args.samples,
            seed_base=args.seed_base,
            count_hidden_notes=args.count_hidden_notes,
            rate=rate,
            progress=print,
        )
    )
    settings = {
        "ollama": args.ollama,
        "model": args.model,
        "samples": args.samples,
        "seed_base": args.seed_base,
        "count_hidden_notes": args.count_hidden_notes,
        "only": only,
        "rater_loaded": rate is not None,
        "finished_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    path = write_results(out_dir, rows, settings)
    print()
    print(format_table(rows))
    print()
    totals = count_totals(rows)
    print(format_totals(totals, rater_loaded=rate is not None))
    if rows and not totals["written"]:
        print("No summary was written. Is the AI running at that address, and does it have the model?")
    print(f"\nEverything is in {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
