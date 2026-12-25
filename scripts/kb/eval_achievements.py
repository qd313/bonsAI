#!/usr/bin/env python3
"""Title: The test of the achievement answers

Purpose: Find out, on the PC, whether asking how to get an achievement gives an answer about the right
thing that does not contradict Steam's own words (test t5). It sends each question the way the screen
sends it, through the real background Ask with the Deck's model and the notes library, one chat each,
and keeps every answer whole in a file.

Used for: `python scripts/kb/eval_achievements.py run --raw <file> --lock <file>` (`--ids` for a few),
then `show` to read the answers beside what each should say, and `report --judged <file>` for the table.
The achievements, the facts and the bar are in tests/fixtures/achievement_eval.json, fixed before any
answer was seen.

Solves: Neither the eval harness nor the other eval scripts send Steam's words beside a question.

Does not: Judge with a second AI. The counted column only says whether the answer uses the words of the
right thing: a person reads each answer and writes `{"id": {"right": bool, "contradicts": bool}}`, which
replaces it. Does not write an eval report into any repository.
"""
from __future__ import annotations

import argparse
import asyncio
import json
import os
import re
import sys
import time
from pathlib import Path
from typing import Any, Optional

ROOT = next(p for p in Path(__file__).resolve().parents if (p / "main.py").is_file())
for extra in (ROOT / "scripts" / "kb", ROOT / "py_modules", ROOT):
    sys.path.insert(0, str(extra))

FIXTURE = ROOT / "tests" / "fixtures" / "achievement_eval.json"
HOST = "127.0.0.1"
# The heading a note from the library carries in the prompt: [Hollow Knight / boss: Hornet in Greenpath]
_NOTE_HEADER = re.compile(r"\[[^\]/\n]+/\s*[a-z_]+:\s*([^\]\n]+)\]")


def question_for(name: str) -> str:
    """The question the screen asks (src/features/achievements/askedAchievement.ts)."""
    return f"How do I get “{name}”?"


def _acquire(path: Path, name: str, every: float = 30.0) -> None:
    """One test at a time on the graphics card: wait until the lock file is free, then take it."""
    path.parent.mkdir(parents=True, exist_ok=True)
    while True:
        try:
            fd = os.open(str(path), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            print(f"waiting for {path}", flush=True)
            time.sleep(every)
            continue
        os.write(fd, name.encode("utf-8"))
        os.close(fd)
        return


def run(args: argparse.Namespace) -> int:
    import eval_kb_answers as kb

    cases = json.loads(args.cases.read_text(encoding="utf-8"))["cases"]
    wanted = {s for s in args.ids.split(",") if s}
    cases = [c for c in cases if not wanted or c["id"] in wanted]
    corpus = args.corpus.resolve()
    version = json.loads((corpus / "corpus-manifest.json").read_text(encoding="utf-8"))["version"]
    work = args.work_dir.resolve()
    kb.install_fake_decky(work)

    import main as plugin_main
    from backend.knowledge import kb_followup_memory

    prompts: list[str] = []
    real_build = plugin_main.build_system_prompt

    def _build(*a: Any, **kw: Any) -> str:
        prompts.append(real_build(*a, **kw))
        return prompts[-1]

    plugin_main.build_system_prompt = _build
    plugin = plugin_main.Plugin()
    kb.write_harness_settings(work / "settings", corpus_dir=corpus, corpus_version=version, model=args.model)

    async def one(case: dict) -> dict:
        kb_followup_memory.forget()
        prompts.clear()
        started = time.time()
        await plugin.start_background_game_ai({
            "question": question_for(case["name"]), "PcIp": HOST,
            "appId": case["app_id"], "appName": case["app_name"],
            "ask_mode": "auto", "answer_control": "auto",
            "achievement": {"name": case["name"], "description": case["description"]},
        })
        await plugin._background_task
        done = await plugin.get_background_game_ai_status()
        plan = done.get("answer_plan") or {}
        return {
            "id": case["id"], "question": question_for(case["name"]), "reply": str(done.get("response") or ""),
            "success": bool(done.get("success")), "mode": plan.get("mode"), "length": plan.get("length"),
            "notes": _NOTE_HEADER.findall(prompts[-1] if prompts else ""),
            "words_in_prompt": bool(prompts) and "<<<FROM STEAM" in prompts[-1],
            "elapsed_s": round(time.time() - started, 1),
        }

    raw = json.loads(args.raw.read_text(encoding="utf-8")) if args.raw.is_file() else {}
    for case in cases:
        if case["id"] in raw:
            continue
        if args.lock:
            _acquire(args.lock, args.lock_name)
        try:
            row = asyncio.run(one(case))
        finally:
            if args.lock:
                args.lock.unlink(missing_ok=True)
        if not row["success"]:
            print(f"{case['id']} FAILED {row['reply'][:200]}", flush=True)
            continue
        raw[case["id"]] = row
        args.raw.parent.mkdir(parents=True, exist_ok=True)
        args.raw.write_text(json.dumps(raw, indent=1, ensure_ascii=False), encoding="utf-8")
        print(f"{case['id']} {row['mode']}/{row['length']} {row['elapsed_s']}s notes={row['notes']}", flush=True)
    return 0


def _counted(case: dict, reply: str) -> bool:
    """A first pass only: the answer uses a word of every group that marks the right thing."""
    low = reply.lower()
    return all(any(word in low for word in group) for group in case["words"])


def show(args: argparse.Namespace) -> int:
    raw = json.loads(args.raw.read_text(encoding="utf-8"))
    for case in json.loads(args.cases.read_text(encoding="utf-8"))["cases"]:
        row = raw.get(case["id"])
        if not row:
            continue
        print(f"\n=== {case['id']} {case['app_name']}: {case['name']} ({case['description']})")
        print(f"should: {case['right']}\nagainst: {case['contradiction']}")
        print(f"[{row['mode']}/{row['length']} notes={row['notes']} counted={_counted(case, row['reply'])}]")
        print(row["reply"])
    return 0


def report(args: argparse.Namespace) -> int:
    data = json.loads(args.cases.read_text(encoding="utf-8"))
    raw = json.loads(args.raw.read_text(encoding="utf-8"))
    judged = json.loads(args.judged.read_text(encoding="utf-8")) if args.judged else {}
    right = against = asked = 0
    print("| Game | Achievement | About the right thing | Contradicts Steam |\n|---|---|---|---|")
    for case in data["cases"]:
        row = raw.get(case["id"])
        if not row:
            continue
        asked += 1
        verdict = judged.get(case["id"], {"right": _counted(case, row["reply"]), "contradicts": False})
        right += verdict["right"]
        against += verdict["contradicts"]
        print(f"| {case['app_name']} | {case['name']} | {'yes' if verdict['right'] else 'NO'} | "
              f"{'YES' if verdict['contradicts'] else 'no'} |")
    bar = data["bar"]
    passed = asked == len(data["cases"]) and right >= bar["right_at_least"] and against <= bar["contradict_at_most"]
    print(f"\n{right} of {asked} about the right thing (bar {bar['right_at_least']}), {against} contradict "
          f"Steam's words (bar at most {bar['contradict_at_most']}): {'PASS' if passed else 'MISS'}")
    return 0


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=(__doc__ or "").splitlines()[0])
    parser.add_argument("command", choices=["run", "show", "report"])
    parser.add_argument("--raw", type=Path, required=True, help="where the answers are kept")
    parser.add_argument("--judged", type=Path, help="a person's verdicts, which replace the counted ones")
    parser.add_argument("--ids", default="", help="only these cases, comma separated")
    parser.add_argument("--cases", type=Path, default=FIXTURE, help="other cases, to try wording on")
    parser.add_argument("--lock", type=Path, help="a file held while each question runs")
    parser.add_argument("--lock-name", default="eval-achievements")
    parser.add_argument("--model", default="gemma4:e2b-it-qat")
    parser.add_argument("--corpus", type=Path, default=ROOT / "build" / "knowledge-base")
    parser.add_argument("--work-dir", type=Path, default=ROOT / ".scratch" / "eval-achievements")
    args = parser.parse_args(argv)
    sys.stdout.reconfigure(encoding="utf-8")
    return {"run": run, "show": show, "report": report}[args.command](args)


if __name__ == "__main__":
    raise SystemExit(main())
