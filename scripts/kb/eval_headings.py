#!/usr/bin/env python3
"""Title: Does the AI write headings when asked?

Purpose: Ask the Deck's own model the same questions twice on this PC, once with the instruction that asks for a
         short title above each part of a long answer and once without it, through the real Ask pipeline with the
         notes library, and count how many long answers got two or more titles.
Used for: test T4 of plan 117 (docs/planning/117-nine-features-and-0-7-0.md, section 5). The bar is fixed there:
          7 of 10 long answers have two or more titles, and no more wrong facts than without.
Solves: The model almost never writes titles by itself, and folding long answers by their titles only works if
        it does.
Does not: Touch the Deck, judge wrong facts (a person reads the shuffled answers from ``blind`` for that), or
          commit anything: every file it writes goes to ``--out``, which is never committed.

Every question is a chat of its own: the follow-up memory is cleared before each, and no earlier answer is sent.
Both arms use the same seed for the same question. A title is what folding reads: a line starting with ``#``, or a
line that is only bold. Long means more than 600 characters after the menu and checklist boxes are taken off.

Usage:
  python scripts/kb/eval_headings.py run --arm without --limit 5 --out <folder>   # the next 5 not yet asked
  python scripts/kb/eval_headings.py run --arm with --limit 5 --out <folder>
  python scripts/kb/eval_headings.py report --out <folder>
  python scripts/kb/eval_headings.py blind --out <folder>    # the answers shuffled, arm hidden, for reading

Needs: Ollama on this PC with the Deck's model, and a built library at build/knowledge-base.
The ``with`` arm also needs the instruction in ``answer_depth_blocks.HEADINGS_BLOCK``; without it only the
``without`` arm runs.
"""

from __future__ import annotations

import argparse
import asyncio
import json
import random
import re
import sys
from pathlib import Path
from typing import Any, Optional

ROOT = next(p for p in Path(__file__).resolve().parents if (p / "main.py").is_file())
DEFAULT_FIXTURE = ROOT / "tests" / "fixtures" / "headings_eval.json"
DEFAULT_OUT = ROOT / "build" / "kb-answer-eval" / "headings"
ARMS = ("with", "without")
LONG_CHARS = 600

_STATUS_RE = re.compile(r"<bonsai-status>.*?</bonsai-status>", re.S)
_BOX_RE = re.compile(r"```[ \t]*(?:bonsai-strategy-branches|bonsai-strategy-checklist|bonsai-cite|json)\b.*?```", re.S)
_HASH_RE = re.compile(r"^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$")
_BOLD_RE = re.compile(r"^\s{0,3}(\*\*|__)(?!\s)((?:(?!\1).)+?)(?<!\s)\1\s*:?\s*$")


def visible_text(reply: str) -> str:
    """The answer a person reads: no status line, no menu, checklist or power boxes."""
    return _BOX_RE.sub("", _STATUS_RE.sub("", reply or "")).strip()


def is_long(reply: str) -> bool:
    return len(visible_text(reply)) > LONG_CHARS


def titles(reply: str) -> list[tuple[str, str]]:
    """(shape, words) for every title outside a code box; shape is ``##`` and so on, or ``bold``."""
    found: list[tuple[str, str]] = []
    in_box = False
    for line in visible_text(reply).splitlines():
        if line.lstrip().startswith("```"):
            in_box = not in_box
            continue
        if in_box:
            continue
        hashed = _HASH_RE.match(line)
        if hashed and hashed.group(2):
            found.append((hashed.group(1), hashed.group(2).strip().strip("*").rstrip(":").strip()))
            continue
        bold = _BOLD_RE.match(line)
        if bold:
            found.append(("bold", bold.group(2).strip().rstrip(":").strip()))
    return found


def load_questions(path: Path) -> list[dict[str, Any]]:
    return json.loads(path.read_text(encoding="utf-8"))["questions"]


def raw_path(out: Path, arm: str) -> Path:
    return out / f"raw-{arm}.jsonl"


def read_raw(out: Path, arm: str) -> dict[str, dict[str, Any]]:
    path = raw_path(out, arm)
    if not path.is_file():
        return {}
    rows = [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]
    return {r["id"]: r for r in rows}


def _ask(args: argparse.Namespace, questions: list[dict[str, Any]]) -> int:
    """Run ``questions`` through the real Ask pipeline and append each raw answer as it comes."""
    sys.path.insert(0, str(ROOT))
    sys.path.insert(0, str(ROOT / "py_modules"))
    sys.path.insert(0, str(ROOT / "scripts" / "kb"))
    import eval_kb_answers as kb  # noqa: E402

    corpus = args.corpus.resolve()
    manifest = json.loads((corpus / "corpus-manifest.json").read_text(encoding="utf-8"))
    work = args.out.resolve() / f"work-{args.arm}"
    _decky, capture = kb.install_fake_decky(work)
    kb.write_harness_settings(
        work / "settings", corpus_dir=corpus, corpus_version=str(manifest.get("version") or "?"), model=args.model
    )

    import main as plugin_main  # noqa: E402
    from backend.ask import game_ai_request as gar  # noqa: E402
    from backend.ask import ollama_chat_stream  # noqa: E402
    from backend.prompts import answer_depth_blocks  # noqa: E402
    from backend.prompts.ollama_prompts import kb_card_names  # noqa: E402

    block = getattr(answer_depth_blocks, "HEADINGS_BLOCK", "")
    if args.arm == "with" and not block:
        print("the instruction is not in answer_depth_blocks.py, so there is no 'with' arm to run", file=sys.stderr)
        return 2
    if args.arm == "without":
        answer_depth_blocks.HEADINGS_BLOCK = ""

    plugin = plugin_main.Plugin()
    kb.install_try_seed(ollama_chat_stream)
    retrieval_log: list[Any] = []
    real_retrieve = gar.retrieve_knowledge_context

    def _recording_retrieve(*a: Any, **kw: Any) -> Any:
        out = real_retrieve(*a, **kw)
        retrieval_log.append(out)
        return out

    gar.retrieve_knowledge_context = _recording_retrieve

    for row in questions:
        case = kb.Case(
            id=row["id"], app_id=row["app_id"], app_name=row["app_name"], ask_mode="expert",
            question=row["question"], expect_card=None, must_mention=[], must_not_say=[],
            expect_fence=None, expect_branches=None, expect_attached=None, note="",
        )
        result = asyncio.run(
            kb.run_sample(
                plugin, case, sample_idx=1, ollama_base=args.ollama, retrieval_log=retrieval_log,
                capture=capture, kb_card_names=kb_card_names, run_game_ai_request=gar.run_game_ai_request,
            )
        )
        if not result.success:
            print(f"{row['id']} FAILED {result.error or result.reply[:200]}")
            continue
        sent = bool(block) and block.strip() in result.system_prompt
        if sent != (args.arm == "with"):
            print(f"{row['id']}: the instruction was {'sent' if sent else 'not sent'} in the {args.arm} arm", file=sys.stderr)
            return 3
        record = {
            "id": row["id"], "arm": args.arm, "reply": result.reply, "elapsed_s": result.elapsed_s,
            "cards": result.cards, "model": result.model, "prompt_tokens": result.prompt_eval_tokens,
        }
        with raw_path(args.out, args.arm).open("a", encoding="utf-8") as fh:
            fh.write(json.dumps(record, ensure_ascii=False) + "\n")
        print(
            f"{row['id']} {result.elapsed_s:>5.1f}s chars={len(visible_text(result.reply))} "
            f"titles={len(titles(result.reply))} cards={len(result.cards)}",
            flush=True,
        )
    return 0


def summary(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """The T4 numbers for one arm."""
    long_rows = [r for r in rows if is_long(r["reply"])]
    shapes: dict[str, int] = {}
    for r in rows:
        for shape, _ in titles(r["reply"]):
            shapes[shape] = shapes.get(shape, 0) + 1
    return {
        "answers": len(rows),
        "long": len(long_rows),
        "long_with_two_titles": sum(len(titles(r["reply"])) >= 2 for r in long_rows),
        "long_with_two_hash_two": sum(sum(s == "##" for s, _ in titles(r["reply"])) >= 2 for r in long_rows),
        "shapes": shapes,
        "median_chars": sorted(len(visible_text(r["reply"])) for r in rows)[len(rows) // 2] if rows else 0,
        "median_s": sorted(r["elapsed_s"] for r in rows)[len(rows) // 2] if rows else 0,
    }


def _report(out: Path) -> int:
    for arm in ARMS:
        rows = list(read_raw(out, arm).values())
        print(f"{arm}: {json.dumps(summary(rows), ensure_ascii=False)}")
    for r in read_raw(out, "with").values():
        print(f"{r['id']} chars={len(visible_text(r['reply']))} " + " | ".join(f"{s} {t}" for s, t in titles(r["reply"])))
    return 0


def unmarked(reply: str) -> str:
    """The answer with its title marks taken off, so a reader cannot see at once which arm wrote it."""
    lines = []
    for line in visible_text(reply).splitlines():
        hashed = _HASH_RE.match(line)
        bold = _BOLD_RE.match(line)
        if hashed:
            line = hashed.group(2).strip().strip("*")
        elif bold:
            line = bold.group(2)
        lines.append(line.replace("**", ""))
    return "\n".join(line for line in lines if line.strip())


def _blind(out: Path, fixture: Path) -> int:
    facts = {r["id"]: r for r in load_questions(fixture)}
    items = [(arm, r) for arm in ARMS for r in read_raw(out, arm).values()]
    random.Random(6).shuffle(items)
    # Group by question so one question's notes are read once; the two arms inside stay in shuffled order.
    items.sort(key=lambda pair: list(facts).index(pair[1]["id"]))
    key, parts, last = {}, [], None
    for number, (arm, r) in enumerate(items, 1):
        tag = f"A{number:03d}"
        key[tag] = {"id": r["id"], "arm": arm}
        if r["id"] != last:
            last = r["id"]
            row = facts[r["id"]]
            parts.append(f"\n===== {r['id']} {row['question']}\nFACTS: " + "; ".join(row["facts"]))
        parts.append(f"--- {tag}\n{unmarked(r['reply'])}")
    (out / "blind.txt").write_text("\n".join(parts) + "\n", encoding="utf-8")
    (out / "blind-key.json").write_text(json.dumps(key, indent=1), encoding="utf-8")
    print(f"{len(items)} answers written to {out / 'blind.txt'}")
    return 0


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=("run", "report", "blind"))
    parser.add_argument("--arm", choices=ARMS)
    parser.add_argument("--only", default="", help="comma-separated question ids")
    parser.add_argument("--limit", type=int, default=0, help="ask only the next N questions not yet asked")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT)
    parser.add_argument("--fixture", type=Path, default=DEFAULT_FIXTURE)
    parser.add_argument("--corpus", type=Path, default=ROOT / "build" / "knowledge-base")
    parser.add_argument("--ollama", default="http://127.0.0.1:11434")
    parser.add_argument("--model", default="gemma4:e2b-it-qat")
    args = parser.parse_args(argv)
    args.out.mkdir(parents=True, exist_ok=True)
    try:
        sys.stdout.reconfigure(encoding="utf-8")  # Windows console
    except Exception:
        pass

    if args.command == "report":
        return _report(args.out)
    if args.command == "blind":
        return _blind(args.out, args.fixture)
    if not args.arm:
        parser.error("run needs --arm with or without")

    only = {s.strip() for s in args.only.split(",") if s.strip()}
    done = read_raw(args.out, args.arm)
    todo = [r for r in load_questions(args.fixture) if r["id"] not in done and (not only or r["id"] in only)]
    if args.limit:
        todo = todo[: args.limit]
    return _ask(args, todo) if todo else 0


if __name__ == "__main__":
    sys.exit(main())
