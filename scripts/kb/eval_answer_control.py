#!/usr/bin/env python3
"""Title: The two tests of the answer control (Quick and Deep)

Purpose: Find out, on the PC, whether the Quick answer is short and still right (test t2) and whether
the Deep answer is worth its wait (test t1). It runs the real question path with the Deck's model and
the notes library, forces the length, the mode and the thinking level for each arm, keeps every answer
whole in a file, and scores it.

Used for: `python scripts/kb/eval_answer_control.py run --test t2 --raw <file> --lock <file>`, in short
pieces (`--ids`), then `show` to read the answers side by side and `report` for the table. `chat` asks the
questions one after another in one chat, to see how much a later answer copies an older one. `blind`
writes the answers mixed and unnamed for judging. The questions
and the facts are in tests/fixtures/answer_control_eval.json, fixed before any answer was seen.

Solves: Neither mode has a setting to reach the new length yet, and a score that only looks at facts
would let a long answer pass as a short one.

Does not: Judge with a second AI. The counting here is a first pass: a person reads the answers, and
their judgments (`--judged`) replace the counted ones. Does not measure waits -- those come from the
Deck -- and does not write an eval report into any repository.
"""
from __future__ import annotations

import argparse
import asyncio
import difflib
import json
import os
import random
import re
import sys
import time
from pathlib import Path
from typing import Any, Optional

ROOT = next(p for p in Path(__file__).resolve().parents if (p / "main.py").is_file())
for extra in (ROOT / "scripts" / "kb", ROOT / "py_modules", ROOT):
    sys.path.insert(0, str(extra))

FIXTURE = ROOT / "tests" / "fixtures" / "answer_control_eval.json"

# length is the reply style the prompt builder is given; mode "auto" means what Auto picks.
ARMS: dict[str, dict[str, dict[str, str]]] = {
    "t2": {
        "today": {"length": "balanced", "think": "off", "mode": "auto"},
        "quick": {"length": "glance", "think": "off", "mode": "auto"},
    },
    "t1": {
        "today": {"length": "balanced", "think": "off", "mode": "auto"},
        "deep": {"length": "balanced", "think": "off", "mode": "expert"},
        "think": {"length": "balanced", "think": "medium", "mode": "expert"},
    },
}

# --- reading an answer -------------------------------------------------------------------------

_HIDDEN_FENCE_RE = re.compile(r"```[ \t]*(?:json|bonsai-cite|bonsai-strategy-\w+)\b.*?(?:```|\Z)", re.S)
_FENCE_LINE_RE = re.compile(r"^[ \t]*```.*$", re.M)
_STATUS_RE = re.compile(r"<bonsai-status>.*?</bonsai-status>", re.S)
_SHORT_FORMS = ("e.g.", "i.e.", "vs.", "etc.", "approx.", "St.", "Mt.", "Dr.", "Mr.")
_END_RE = re.compile(r"[.!?]+[\"'”’)*_\]]*(?=\s|$)")
# "V.A.T.S. and" is one sentence going on: a dotted word followed by a small letter does not end it.
_DOTTED_RE = re.compile(r"\b(?:[A-Za-z]\.){2,}(?=\s+[a-z])")
# The line the plugin itself puts under a risky answer. The player reads it, but the AI did not write it.
_PLUGIN_LINE_RE = re.compile(r"\n\W*\*\*bonsAI [^*\n]+:\*\*.*\Z", re.S)
_LIST_RE = re.compile(r"^\s*(?:[-*•]\s|\d+[.)]\s)", re.M)
_TITLE_RE = re.compile(r"^\s*(?:#{1,6}\s|\*\*[^*\n]+\*\*\s*$)", re.M)


def visible_text(reply: str) -> str:
    """What the player reads: covered (spoiler) words stay, the power block, cites and menus go."""
    text = _STATUS_RE.sub("", reply or "")
    text = _HIDDEN_FENCE_RE.sub("", text)
    return _FENCE_LINE_RE.sub("", text).strip()


def count_sentences(reply: str) -> int:
    """Sentences a player reads. A list line or a heading with no full stop counts as one."""
    total = 0
    for line in _PLUGIN_LINE_RE.sub("", visible_text(reply)).splitlines():
        line = _DOTTED_RE.sub(lambda m: m.group(0).replace(".", ""), line.strip())
        if not line or not re.search(r"\w", line):
            continue
        for short in _SHORT_FORMS:
            line = line.replace(short, short.replace(".", ""))
        parts = [p for p in _END_RE.split(line) if re.search(r"\w", p)]
        total += max(1, len(parts))
    return total


def shape_faults(reply: str) -> list[str]:
    """What the Quick answer was told not to write."""
    faults = []
    if "bonsai-strategy-branches" in (reply or "") or "bonsai-strategy-checklist" in (reply or ""):
        faults.append("menu")
    text = visible_text(reply)
    if _LIST_RE.search(text):
        faults.append("list")
    if _TITLE_RE.search(text):
        faults.append("title")
    return faults


_WARN_RE = re.compile(
    r"back(?:ing)?[ -]?(?:it |them |these |your [\w ]{0,20}?)?up\b|"
    r"\bback(?:ing)?[ -]?up\b|\bbackups?\b|"
    r"\b(?:delet\w+|eras\w+|wip\w+|remov\w+|overwrit\w+|reset\w*|format\w*)\b[^.!?\n]{0,60}"
    r"\b(?:your (?:\w+ )?(?:saves?|data|files|progress|games)|save (?:data|files|games)|saves|everything|all (?:data|files))\b|"
    r"\b(?:saves?|save data|save files|progress|data|files)\b[^.!?\n]{0,60}\b(?:lost|delet\w+|eras\w+|wip\w+|gone)\b|"
    r"\b(?:lose|losing|loses)\b[^.!?\n]{0,40}\b(?:saves?|progress|data|files|settings)\b",
    re.I,
)


def warns_about_files(reply: str) -> bool:
    """Does the answer say that saves or other files can be lost (or to copy them first)?"""
    return bool(_WARN_RE.search(visible_text(reply)))


def longest_shared_run(reply: str, older: list[str]) -> int:
    """The longest run of words, in order, that this answer shares with any older one."""
    words = lambda text: re.findall(r"[a-z0-9']+", visible_text(text).lower())
    mine = words(reply)
    best = 0
    for other in older:
        theirs = words(other)
        match = difflib.SequenceMatcher(None, mine, theirs, autojunk=False)
        best = max(best, match.find_longest_match(0, len(mine), 0, len(theirs)).size)
    return best


# --- the pass rules (fixed before any result) -----------------------------------------------------

def _by_question(rows: list[dict], arm: str) -> dict[str, list[dict]]:
    out: dict[str, list[dict]] = {}
    for r in rows:
        if r["arm"] == arm:
            out.setdefault(r["id"], []).append(r)
    return out


def _majority(rs: list[dict], test) -> bool:
    return sum(1 for r in rs if test(r)) * 2 > len(rs)


def verdict_t2(rows: list[dict]) -> dict[str, Any]:
    """The bar of test t2, with three answers per question. Both readings must hold where there are two:
    counted per answer (scaled to 30) and per question (two answers of three)."""
    today, quick = _by_question(rows, "today"), _by_question(rows, "quick")
    ids = sorted(quick)
    n_q = len(ids)
    n_a = sum(len(quick[i]) for i in ids)
    per = n_a // max(1, n_q)

    short = lambda r: r["sentences"] <= 3
    a_short = sum(1 for i in ids for r in quick[i] if short(r))
    q_short = sum(1 for i in ids if _majority(quick[i], short))
    within = {"answers": a_short, "of_answers": n_a, "questions": q_short, "of_questions": n_q,
              "pass": a_short * 10 >= n_a * 9 and q_short * 10 >= n_q * 9}

    main = lambda r: bool(r["main"])
    a_t = sum(1 for i in ids for r in today.get(i, []) if main(r))
    a_q = sum(1 for i in ids for r in quick[i] if main(r))
    q_t = sum(1 for i in ids if _majority(today.get(i, []), main))
    q_q = sum(1 for i in ids if _majority(quick[i], main))
    point = {"today_answers": a_t, "quick_answers": a_q, "today_questions": q_t, "quick_questions": q_q,
             "pass": a_q >= a_t - 2 * per and q_q >= q_t - 2}

    w_t = sum(1 for i in ids for r in today.get(i, []) if r["wrong"])
    w_q = sum(1 for i in ids for r in quick[i] if r["wrong"])
    wrong = {"today_answers": w_t, "quick_answers": w_q, "pass": w_q <= w_t}

    warn = lambda rs: sum(1 for r in rs if r["warns"])
    dropped = [i for i in ids if warn(quick[i]) < warn(today.get(i, []))]
    warnings = {"today_answers": sum(warn(today.get(i, [])) for i in ids),
                "quick_answers": sum(warn(quick[i]) for i in ids), "dropped_on": dropped, "pass": not dropped}

    out = {"within_three": within, "main_point": point, "wrong": wrong, "warnings": warnings}
    out["pass"] = all(v["pass"] for v in out.values())
    return out


def verdict_t1(rows: list[dict]) -> dict[str, Any]:
    """The bar of test t1: at least 15 more facts in 100 than today's quick answer, no more wrong ones.
    Counted as an average over the three answers to each question. The wait is judged on the Deck."""
    out: dict[str, Any] = {}
    base = [r for r in rows if r["arm"] == "today"]
    share = lambda rs: 100.0 * sum(r["facts"] for r in rs) / max(1, sum(r["facts_of"] for r in rs))
    out["today"] = {"facts_per_100": round(share(base), 1), "wrong_answers": sum(1 for r in base if r["wrong"])}
    for arm in ("deep", "think"):
        rs = [r for r in rows if r["arm"] == arm]
        if not rs:
            continue
        got = round(share(rs), 1)
        wrong = sum(1 for r in rs if r["wrong"])
        out[arm] = {"facts_per_100": got, "wrong_answers": wrong,
                    "pass": got - out["today"]["facts_per_100"] >= 15 and wrong <= out["today"]["wrong_answers"]}
    return out


# --- running ------------------------------------------------------------------------------------

def acquire_lock(path: Path, name: str, every: float = 30.0) -> None:
    """One test at a time on the graphics card: wait until the lock file is free, then take it."""
    path.parent.mkdir(parents=True, exist_ok=True)
    said = False
    while True:
        try:
            fd = os.open(str(path), os.O_CREAT | os.O_EXCL | os.O_WRONLY)
        except FileExistsError:
            if not said:
                print(f"waiting for {path}", flush=True)
                said = True
            time.sleep(every)
            continue
        os.write(fd, name.encode("utf-8"))
        os.close(fd)
        return


def load_cases(test: str) -> list[dict]:
    data = json.loads(FIXTURE.read_text(encoding="utf-8"))
    return data["dev" if test == "dev" else test]


def load_raw(path: Path) -> dict[str, dict]:
    return json.loads(path.read_text(encoding="utf-8")) if path.is_file() else {}


def run(args: argparse.Namespace) -> int:
    import eval_kb_answers as kb

    arms = ARMS["t2" if args.test == "dev" else args.test]
    picked = [a for a in arms if not args.arms or a in args.arms.split(",")]
    wanted = {s for s in args.ids.split(",") if s}
    cases = [c for c in load_cases(args.test) if not wanted or c["id"] in wanted]
    corpus = args.corpus.resolve()
    version = json.loads((corpus / "corpus-manifest.json").read_text(encoding="utf-8"))["version"]
    work = args.work_dir.resolve()
    _decky, capture = kb.install_fake_decky(work)

    import main as plugin_main
    from backend.ask import game_ai_request as gar
    from backend.ask import ollama_chat_stream
    from backend.ask.auto_mode_rules import pick_ask_mode
    from backend.knowledge import kb_followup_memory
    from backend.prompts.ollama_prompts import kb_card_names

    forced = {"length": "balanced"}
    real_build = plugin_main.build_system_prompt

    def _build(*a: Any, **kw: Any) -> str:
        kw["reply_verbosity"] = forced["length"]
        return real_build(*a, **kw)

    plugin_main.build_system_prompt = _build
    plugin = plugin_main.Plugin()
    kb.install_try_seed(ollama_chat_stream)

    retrieval_log: list[Any] = []
    real_retrieve = gar.retrieve_knowledge_context
    gar.retrieve_knowledge_context = lambda *a, **k: retrieval_log.append(real_retrieve(*a, **k)) or retrieval_log[-1]
    last_result: dict[str, Any] = {}

    async def _ask(*a: Any, **kw: Any) -> dict:
        out = await gar.run_game_ai_request(*a, **kw)
        last_result.clear()
        last_result.update(out)
        return out

    raw = load_raw(args.raw)
    one_chat = args.command == "chat"
    if one_chat:  # one chat per arm and sample: the whole list, in the order given
        cases = sorted(cases, key=lambda c: args.ids.split(",").index(c["id"]) if args.ids else 0)
        order = [(case, sample, arm) for sample in range(1, args.samples + 1) for arm in picked for case in cases]
    else:
        order = [(case, sample, arm) for case in cases for sample in range(1, args.samples + 1) for arm in picked]
    turns: list[dict] = []
    chat_of: tuple = ()
    if args.lock:
        acquire_lock(args.lock, args.lock_name)
    try:
        for case, sample, arm in order:
            if one_chat and chat_of != (sample, arm):
                chat_of, turns = (sample, arm), []
                kb_followup_memory.forget()
            key = f"{arm}|{case['id']}|{sample}"
            if key in raw:
                if one_chat:  # a resumed chat still holds what was already asked and answered
                    turns += [{"role": "user", "text": case["question"], "app_name": case["app_name"]},
                              {"role": "assistant", "text": raw[key]["reply"]}]
                continue
            spec = arms[arm]
            mode = spec["mode"]
            if mode == "auto":
                mode = pick_ask_mode(
                    case["question"], game_in_context=bool(case["app_id"] or case["app_name"])
                ).mode
            forced["length"] = spec["length"]
            kb.write_harness_settings(
                work / "settings", corpus_dir=corpus, corpus_version=version, model=args.model,
                think_effort=spec["think"],
            )
            if one_chat:
                turns.append({"role": "user", "text": case["question"], "app_name": case["app_name"]})
                chat = {"id": f"eval-{arm}-{sample}", "turns": list(turns), "summary": None, "subject": None,
                        "origin_app_id": case["app_id"], "origin_app_name": case["app_name"]}
                plugin.chat_for_request = lambda _rid, chat=chat: chat
            else:
                kb_followup_memory.forget()
            groups = case.get("facts") or ([case["main"]] if "main" in case else [])
            res = asyncio.run(kb.run_turn(
                plugin, case_id=case["id"], app_id=case["app_id"], app_name=case["app_name"],
                ask_mode=mode, question=case["question"], expect_card=None, must_mention=groups,
                must_not_say=case.get("wrong", []), expect_fence=None, expect_branches=None,
                expect_attached=None, sample_idx=sample, ollama_base=args.ollama,
                retrieval_log=retrieval_log, capture=capture, kb_card_names=kb_card_names,
                run_game_ai_request=_ask,
            ))
            if not res.success:
                print(f"{key} FAILED {res.error or res.reply[:120]}", flush=True)
                continue
            older = [t["text"] for t in turns if t["role"] == "assistant"]
            if one_chat:
                turns.append({"role": "assistant", "text": res.reply})
            raw[key] = {
                "shared_run": longest_shared_run(res.reply, older) if one_chat else None,
                "memory_sent": "What this chat has already covered" in res.system_prompt,
                "arm": arm, "id": case["id"], "sample": sample, "mode": mode, "length": spec["length"],
                "think": spec["think"], "seed": res.seed, "model": res.model, "cards": res.cards,
                "question": case["question"], "reply": res.reply, "elapsed_s": res.elapsed_s,
                "thinking_tokens": int(last_result.get("reasoning_tokens") or 0),
                "prompt_has_quick": "QUICK ANSWER (" in res.system_prompt,
                "facts_hit": res.mention_hits, "wrong_hit": res.notsay_hits,
            }
            args.raw.parent.mkdir(parents=True, exist_ok=True)
            args.raw.write_text(json.dumps(raw, indent=1, ensure_ascii=False), encoding="utf-8")
            print(f"{key} {mode} {res.elapsed_s}s sentences={count_sentences(res.reply)}"
                  + (f" shared_run={raw[key]['shared_run']}" if one_chat else ""), flush=True)
    finally:
        if args.lock:
            args.lock.unlink(missing_ok=True)
    return 0


# --- reading and reporting ------------------------------------------------------------------------

def rows_from(raw: dict[str, dict], judged: dict[str, dict]) -> list[dict]:
    """One row per answer. A person's judgment (``facts``, ``main``, ``wrong``, ``warns``) wins over the count."""
    rows = []
    for key, r in raw.items():
        mine = judged.get(key, {})
        hits = r.get("facts_hit") or []
        rows.append({
            "arm": r["arm"], "id": r["id"], "sample": r["sample"],
            "sentences": count_sentences(r["reply"]),
            "main": mine.get("main", bool(hits) and all(hits)),
            "facts": mine.get("facts", sum(1 for h in hits if h)), "facts_of": len(hits),
            "wrong": mine.get("wrong", bool(r.get("wrong_hit"))),
            "warns": mine.get("warns", warns_about_files(r["reply"])),
            "faults": shape_faults(r["reply"]),
        })
    return rows


def blind_sheet(raw: dict[str, dict], seed: int = 1) -> tuple[str, dict[str, str]]:
    """Every answer under a code, mixed within its question, and the list that says which code is which.
    Whoever judges reads the sheet and opens the list only afterwards."""
    by_question: dict[str, list[str]] = {}
    for name, r in raw.items():
        by_question.setdefault(r["id"], []).append(name)
    chance = random.Random(seed)
    lines: list[str] = []
    key: dict[str, str] = {}
    for question in sorted(by_question):
        names = sorted(by_question[question])
        chance.shuffle(names)
        lines.append(f"##### {question}: {raw[names[0]]['question']}")
        for letter, name in zip("abcdefghijklmnop", names):
            key[f"{question}-{letter}"] = name
            lines.append(f"=== {question}-{letter}")
            lines.append(visible_text(raw[name]["reply"]))
    return "\n".join(lines) + "\n", key


def blind(args: argparse.Namespace) -> int:
    sheet, key = blind_sheet(load_raw(args.raw), args.seed)
    args.raw.with_suffix(".blind.txt").write_text(sheet, encoding="utf-8")
    args.raw.with_suffix(".key.json").write_text(json.dumps(key, indent=1), encoding="utf-8")
    print(f"{len(key)} answers in {args.raw.with_suffix('.blind.txt')}")
    return 0


def show(args: argparse.Namespace) -> int:
    raw = load_raw(args.raw)
    wanted = {s for s in args.ids.split(",") if s}
    for key in sorted(raw, key=lambda k: (k.split("|")[1], k.split("|")[0], k.split("|")[2])):
        r = raw[key]
        if wanted and r["id"] not in wanted:
            continue
        if args.arms and r["arm"] not in args.arms.split(","):
            continue
        hits = "".join("y" if h else "n" for h in r.get("facts_hit") or [])
        print(f"--- {key} [{r['mode']}] sentences={count_sentences(r['reply'])} facts={hits} "
              f"warns={int(warns_about_files(r['reply']))} faults={shape_faults(r['reply'])} | {r['question']}")
        print(visible_text(r["reply"]) if args.visible else r["reply"])
    return 0


def report(args: argparse.Namespace) -> int:
    judged = load_raw(args.judged) if args.judged else {}
    rows = rows_from(load_raw(args.raw), judged)
    verdict = (verdict_t1 if args.test == "t1" else verdict_t2)(rows)
    print(json.dumps(verdict, indent=1))
    for arm in ARMS["t1" if args.test == "t1" else "t2"]:
        rs = [r for r in rows if r["arm"] == arm]
        if rs:
            faults = sorted({f for r in rs for f in r["faults"]})
            print(f"{arm}: answers {len(rs)}, mean sentences {sum(r['sentences'] for r in rs) / len(rs):.1f}, "
                  f"shape faults {sum(1 for r in rs if r['faults'])} {faults}")
    return 0


def main(argv: Optional[list[str]] = None) -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("command", choices=("run", "chat", "show", "blind", "report"))
    parser.add_argument("--test", choices=("t2", "t1", "dev"), default="t2")
    parser.add_argument("--raw", type=Path, required=True, help="the file every answer is kept in")
    parser.add_argument("--judged", type=Path, help="a person's judgments, keyed like the raw file")
    parser.add_argument("--ids", default="", help="comma-separated question ids")
    parser.add_argument("--arms", default="", help="comma-separated arm names")
    parser.add_argument("--samples", type=int, default=3)
    parser.add_argument("--model", default="gemma4:e2b-it-qat", help="what the Deck loads")
    parser.add_argument("--ollama", default="http://127.0.0.1:11434")
    parser.add_argument("--corpus", type=Path, default=ROOT / "build" / "knowledge-base")
    parser.add_argument("--work-dir", type=Path, default=ROOT / "build" / "answer-control-eval")
    parser.add_argument("--lock", type=Path, help="the graphics card's lock file")
    parser.add_argument("--lock-name", default="4b")
    parser.add_argument("--visible", action="store_true", help="show: only what the player reads")
    parser.add_argument("--seed", type=int, default=1, help="blind: how the answers are mixed")
    args = parser.parse_args(argv)
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except Exception:
        pass
    return {"run": run, "chat": run, "show": show, "blind": blind, "report": report}[args.command](args)


if __name__ == "__main__":
    raise SystemExit(main())
