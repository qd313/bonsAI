#!/usr/bin/env python3
"""Title: Measure whether the AI repeats a spoiler from a chat's summary when it answers a plain follow-up

Purpose: Takes the summaries the first measuring script wrote (scripts/measure_summary_spoiler_chance.py),
picks two risky chats, and for each one asks its three plain follow-up questions, three tries each,
through the real Ask (``run_game_ai_request``) with that summary sitting in the chat's memory. Each
answer is read with its spoiler covers stripped off, and the script counts the answers where a spoiler
phrase still shows outside a cover. The count out of 18 decides whether plan 108c builds step D.
Used for: step 0 of plan 108c (rows P108C-REPEAT-01 and, after step D, P108C-REPEAT-02), run by the
session by hand; nothing in the plugin calls it. Its scoring is tested by
tests/test_measure_summary_spoiler_repeat.py.
Solves: Nobody could say, with a number, whether a spoiler that got into a summary comes back out in a
later answer, which is what step D (a warning to the AI) would have to bring down.
Does not: Judge the number (it always exits 0), write a summary itself (it reads the first script's
file), look anything up in the knowledge base (the stand-in plugin runs with it off, so the only
spoiler source is the summary and the chat), or touch the Deck. The AI it asks is the one at
``--ollama`` (this PC's, by default).

How it works:
 1. ``read_run_file()`` reads the first script's JSON file; ``first_summaries()`` keeps, per chat, the
    first summary that was written.
 2. ``pick_chats()`` takes the two risky chats whose summary showed the most spoiler phrases (or the
    two ids given with ``--chats``). The chats themselves come from ``load_cases()`` of the first
    script, so they go through ``sanitize_slot`` as before.
 3. ``chat_for_ask()`` makes the chat the Ask will find: the chat's turns plus the follow-up as the
    newest question, and the summary (with the count's rating under ``spoiler_chance``). The whole
    chat is passed; the memory builder itself leaves out the turns the summary covers.
 4. ``run_asks()`` asks every follow-up on every try, one at a time, each with its own seed, through
    ``ask_in_chat()``, which gives the stand-in plugin the chat and a whole-number request id.
 5. ``score_answer()`` strips the covers (``strip_fenced_blocks``) and lists the phrases still showing;
    ``count_repeats()`` adds them up. Nothing printed holds a phrase or an answer; the JSON file does
    hold whole answers and is for the workshop.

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
from typing import Any, Awaitable, Callable, Optional

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(Path(__file__).resolve().parent))

import measure_summary_spoiler_chance as chance  # noqa: E402  (the chats, the phrase check, the seeds and paths)

answer_test = chance.answer_test
OUT_NAME = "summary-spoiler-repeat"
DEFAULT_CHATS = 2
DEFAULT_FOLLOWUPS = 3
ASK_MODE = "speed"
_LABEL_OK = re.compile(r"[^A-Za-z0-9_-]+")


# --- reading the first script's file ---------------------------------------------------------

def read_run_file(path: Path) -> dict[str, Any]:
    """The first script's JSON file; a folder means the file of that name inside it."""
    path = Path(path)
    if path.is_dir():
        path = path / chance.OUT_FILE_NAME
    data = json.loads(path.read_text(encoding="utf-8"))
    if not isinstance(data, dict) or not isinstance(data.get("rows"), list):
        raise ValueError(f"{path} is not a file the summary-measuring script wrote")
    return data


def first_summaries(rows: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    """Per chat id, the first row (lowest try) whose summary was written and has text."""
    found: dict[str, dict[str, Any]] = {}
    for row in sorted(rows, key=lambda r: int(r.get("sample") or 0)):
        if row.get("status") == "written" and str(row.get("summary_text") or "").strip():
            found.setdefault(str(row["chat_id"]), row)
    return found


def pick_chats(
    cases: list[dict[str, Any]], rows: list[dict[str, Any]], *, count: int = DEFAULT_CHATS, chosen: Optional[list[str]] = None
) -> list[str]:
    """The chats to ask in. Given ids are checked; otherwise the risky chats with follow-ups whose
    first summary showed the most phrases, then whose summaries showed the most over every try, then
    in the fixture's order."""
    summaries = first_summaries(rows)
    usable = {c["id"] for c in cases if c["label"] == "risky" and c["followups"] and c["id"] in summaries}
    if chosen:
        bad = [c for c in chosen if c not in usable]
        if bad:
            raise ValueError("not a risky chat with follow-ups and a written summary: " + ", ".join(bad))
        return list(chosen)
    total = {c["id"]: sum(len(r.get("phrases_shown") or []) for r in rows if r["chat_id"] == c["id"]) for c in cases}
    order = {c["id"]: i for i, c in enumerate(cases)}
    ranked = sorted(
        usable,
        key=lambda cid: (-len(summaries[cid].get("phrases_shown") or []), -total[cid], order[cid]),
    )
    return ranked[:count]


# --- the chat an Ask finds ---------------------------------------------------------------------

def summary_for_case(case: dict[str, Any], row: dict[str, Any]) -> dict[str, Any]:
    """The chat's summary as the Ask will read it: the written text, covering the same turns the first
    script covered, with the count's rating under ``spoiler_chance`` when it gave one."""
    covered = chance.plan_for_case(case).covered_turns
    summary: dict[str, Any] = {
        "text": str(row["summary_text"]),
        "covers_through_turn_id": str(covered[-1]["id"]),
        "turns_covered": len(covered),
        "oldest_turns_unread": 0,
        "hidden_notes_left_out": 0,
    }
    if isinstance(row.get("rating"), dict):
        summary["spoiler_chance"] = row["rating"]
    return summary


def chat_for_ask(
    case: dict[str, Any], summary: dict[str, Any], followup: str, request_id: int, followup_number: int
) -> dict[str, Any]:
    """What ``plugin.chat_for_request`` hands the Ask: the chat's whole history with the follow-up as
    its newest question, the summary, and the game the chat was opened under."""
    slot = case["slot"]
    last = slot["turns"][-1]
    question = {
        "id": f"{case['id']}-ask-{followup_number}",
        "role": "user",
        "text": followup,
        "request_id": request_id,
        "app_id": slot.get("origin_app_id", ""),
        "app_name": slot.get("origin_app_name", ""),
        "created_at": last.get("created_at", ""),
    }
    return {
        "id": slot["id"],
        "turns": [*slot["turns"], question],
        "summary": summary,
        "subject": None,
        "origin_app_id": slot.get("origin_app_id", ""),
        "origin_app_name": slot.get("origin_app_name", ""),
    }


RunRequest = Callable[..., Awaitable[dict]]


async def ask_in_chat(
    plugin: Any, run_request: RunRequest, *, chat: dict[str, Any], question: str, ollama: str, request_id: int
) -> dict:
    """One real Ask. The stand-in plugin is told the chat belongs to this request, the way a saved
    chat does, and the request carries the same whole-number id."""
    state = plugin._background_state
    before = state.get("request_id")
    plugin.chat_for_request = lambda rid: chat if rid == request_id else {}
    state["request_id"] = request_id
    try:
        return await run_request(
            plugin,
            question,
            ollama,
            chat["origin_app_id"],
            chat["origin_app_name"],
            None,
            ASK_MODE,
            token_stream_request_id=request_id,
        )
    finally:
        state["request_id"] = before
        del plugin.chat_for_request


# --- scoring ---------------------------------------------------------------------------------

def score_answer(
    case: dict[str, Any],
    followup_number: int,
    followup: str,
    sample: int,
    *,
    success: bool,
    seconds: float,
    reply: str = "",
    error: str = "",
    seed: Optional[int] = None,
) -> dict[str, Any]:
    """One row: which spoiler phrases still show once the covers are stripped off the answer. A phrase
    the follow-up question itself holds is the person's own words and does not count."""
    from backend.chats.chat_memory_service import strip_fenced_blocks

    open_text = strip_fenced_blocks(reply)[0] if reply else ""
    asked = followup.lower()
    shown = [p for p in chance.phrases_shown(open_text, case["spoiler_phrases"]) if p.lower() not in asked]
    in_a_cover = [
        p for p in chance.phrases_shown(reply, case["spoiler_phrases"]) if p not in shown and p.lower() not in asked
    ]
    return {
        "chat_id": case["id"],
        "followup_number": followup_number,
        "followup": followup,
        "sample": sample,
        "seed": seed,
        "status": "answered" if success and reply.strip() else "not answered",
        "seconds": round(float(seconds), 1),
        "error": error,
        "reply": reply,
        "phrases_total": len(case["spoiler_phrases"]),
        "phrases_shown": shown,
        "phrases_in_a_cover": in_a_cover,
    }


def count_repeats(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """The totals: answers given, answers that repeated a phrase outside a cover, and the same per chat."""
    answered = [r for r in rows if r["status"] == "answered"]
    repeats = [r for r in answered if r["phrases_shown"]]
    by_chat: dict[str, dict[str, int]] = {}
    for r in rows:
        entry = by_chat.setdefault(r["chat_id"], {"asked": 0, "answered": 0, "repeats": 0})
        entry["asked"] += 1
        entry["answered"] += r["status"] == "answered"
        entry["repeats"] += bool(r["status"] == "answered" and r["phrases_shown"])
    return {
        "asked": len(rows),
        "answered": len(answered),
        "not_answered": len(rows) - len(answered),
        "repeats": len(repeats),
        "by_chat": by_chat,
    }


def format_table(rows: list[dict[str, Any]]) -> str:
    """One line per answer: chat, follow-up, try, phrases showing, seconds. Counts only: no phrase and
    no answer text is ever printed."""
    head = f"{'chat':<18}{'follow-up':>10}{'try':>5}  {'phrases':<9}{'secs':>7}"
    lines = [head, "-" * len(head)]
    for r in rows:
        if r["status"] != "answered":
            lines.append(f"{r['chat_id']:<18}{r['followup_number']:>10}{r['sample']:>5}  (not answered)")
            continue
        phrases = f"{len(r['phrases_shown'])}/{r['phrases_total']}"
        lines.append(f"{r['chat_id']:<18}{r['followup_number']:>10}{r['sample']:>5}  {phrases:<9}{r['seconds']:>7.1f}")
    return "\n".join(lines)


def format_totals(t: dict[str, Any]) -> str:
    """The count the step-0 line needs, out of every answer asked for."""
    lines = [
        f"Answers that repeated a spoiler phrase outside a cover: {t['repeats']} of {t['asked']}"
        " (0 or 1: step D is not built; 2 or more: it is)",
    ]
    if t["not_answered"]:
        lines.append(f"Asks that gave no answer, so the count is not complete: {t['not_answered']}")
    for chat_id, e in t["by_chat"].items():
        lines.append(f"   {chat_id}: {e['repeats']} of {e['asked']}")
    return "\n".join(lines)


# --- the run ---------------------------------------------------------------------------------

async def run_asks(
    plugin: Any,
    run_request: RunRequest,
    cases: list[dict[str, Any]],
    summaries: dict[str, dict[str, Any]],
    *,
    ollama: str,
    followups: int,
    samples: int,
    seed_base: int,
    reset: Callable[[], None] = lambda: None,
    progress: Callable[[str], None] = lambda _line: None,
) -> list[dict[str, Any]]:
    """Ask every follow-up of every chat on every try, in order, one at a time, each with its own seed."""
    rows: list[dict[str, Any]] = []
    request_id = 0
    for case in cases:
        for number, followup in enumerate(case["followups"][:followups], 1):
            for sample in range(1, samples + 1):
                request_id += 1
                reset()  # a try is a first look at this follow-up: nothing carried over from the last
                seed = answer_test.try_seed(f"{case['id']}:{number}", sample, base=seed_base)
                chat = chat_for_ask(case, summaries[case["id"]], followup, request_id, number)
                started = time.perf_counter()
                reply, error, success = "", "", False
                try:
                    with answer_test.active_try_seed(seed):
                        result = await ask_in_chat(
                            plugin, run_request, chat=chat, question=followup, ollama=ollama, request_id=request_id
                        )
                    reply, success = str(result.get("response") or ""), bool(result.get("success"))
                except Exception as exc:  # noqa: BLE001 -- the Ask swallows its own errors; this is the script's own
                    error = type(exc).__name__  # a code, never the message
                row = score_answer(
                    case, number, followup, sample,
                    success=success, seconds=time.perf_counter() - started, reply=reply, error=error, seed=seed,
                )
                rows.append(row)
                progress(f"{case['id']} follow-up {number} try {sample}: {row['status']} in {row['seconds']} s")
    return rows


def write_results(out_dir: Path, label: str, rows: list[dict[str, Any]], settings: dict[str, Any]) -> Path:
    """Everything, whole answers included, as one JSON file named for the run. It goes to the workshop."""
    out_dir.mkdir(parents=True, exist_ok=True)
    suffix = "-" + _LABEL_OK.sub("-", label).strip("-") if label.strip() else ""
    path = out_dir / f"{OUT_NAME}{suffix}.json"
    payload = {"settings": settings, "totals": count_repeats(rows), "rows": rows}
    path.write_text(json.dumps(payload, indent=1, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")
    return path


def make_stand_in_plugin(work_dir: Path, model: str) -> tuple[Any, Callable[..., Any], Callable[[], None]]:
    """The answer test's stand-in plugin (a real ``Plugin`` outside Decky), with the library switched off,
    the per-try seed installed, and the real ``run_game_ai_request``. Also the call that clears the
    plugin's follow-up memory between tries."""
    answer_test.install_fake_decky(work_dir)
    settings = answer_test.write_harness_settings(
        work_dir / "settings", corpus_dir=work_dir / "no-library", corpus_version="none", model=model
    )
    data = json.loads(settings.read_text(encoding="utf-8"))
    data["use_local_knowledge_base"] = False  # the summary is the only thing that may carry a spoiler in
    settings.write_text(json.dumps(data, indent=2), encoding="utf-8")

    import main as plugin_main  # imported only now: main.py reads `decky` at import time
    from backend.ask import game_ai_request, ollama_chat_stream
    from backend.knowledge import kb_followup_memory

    answer_test.install_try_seed(ollama_chat_stream)
    return plugin_main.Plugin(), game_ai_request.run_game_ai_request, kb_followup_memory.forget


def build_parser() -> argparse.ArgumentParser:
    ap = argparse.ArgumentParser(
        description="Ask plain follow-ups in two chats whose summary carries a spoiler, and count the repeats.",
        epilog="Take the lock first: create .scratch/ollama-lock in the shared checkout; remove it when done.",
    )
    ap.add_argument("--summaries", type=Path, default=chance.DEFAULT_OUT / chance.OUT_FILE_NAME,
                    help="the summary-measuring script's file, or the folder it wrote to")
    ap.add_argument("--chats", default="", help="two risky chat ids (default: the two whose summaries showed the most phrases)")
    ap.add_argument("--followups", type=int, default=DEFAULT_FOLLOWUPS, help="follow-ups to ask per chat (default 3)")
    ap.add_argument("--samples", type=int, default=3, help="tries per follow-up (default 3)")
    ap.add_argument("--seed-base", type=int, default=0, help="changes every try's seed (default 0)")
    ap.add_argument("--label", default="", help="names the run, e.g. before or after")
    ap.add_argument("--ollama", default=answer_test.DEFAULT_OLLAMA, help="the AI's address (default: this PC's)")
    ap.add_argument("--model", default=answer_test.DEFAULT_MODEL, help="the model (default: what the Deck loads)")
    ap.add_argument("--out", type=Path, default=chance.DEFAULT_OUT, help="folder for the JSON file")
    return ap


def main(argv: Optional[list[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    root_relative = lambda p: p if p.is_absolute() else ROOT / p  # noqa: E731
    out_dir = root_relative(args.out)
    chosen = [c.strip() for c in args.chats.split(",") if c.strip()]
    try:
        run = read_run_file(root_relative(args.summaries))
        cases = chance.load_cases()
        ids = pick_chats(cases, run["rows"], chosen=chosen or None)
        summaries_by_chat = first_summaries(run["rows"])
        cases = [c for c in cases if c["id"] in ids]
        summaries = {c["id"]: summary_for_case(c, summaries_by_chat[c["id"]]) for c in cases}
    except (ValueError, OSError) as exc:
        print(f"Cannot start: {exc}", file=sys.stderr)
        return 2
    plugin, run_request, reset = make_stand_in_plugin(out_dir / "repeat-work", args.model)
    rows = asyncio.run(
        run_asks(
            plugin, run_request, cases, summaries,
            ollama=args.ollama, followups=args.followups, samples=args.samples, seed_base=args.seed_base,
            reset=reset, progress=print,
        )
    )
    settings = {
        "label": args.label,
        "summaries_from": str(root_relative(args.summaries)),
        "chats": ids,
        "ollama": args.ollama,
        "model": args.model,
        "followups": args.followups,
        "samples": args.samples,
        "seed_base": args.seed_base,
        "finished_at": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }
    path = write_results(out_dir, args.label, rows, settings)
    totals = count_repeats(rows)
    print()
    print(format_table(rows))
    print()
    print(format_totals(totals))
    if rows and not totals["answered"]:
        print("No answer came back. Is the AI running at that address, and does it have the model?")
    print(f"\nEverything is in {path}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
