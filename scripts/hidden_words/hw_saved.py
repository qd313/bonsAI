"""Title: Saved real answers for the hidden-words comparison

Purpose: Read real answers out of a folder outside the repo, so a change to the covers is also run on what the AI
    really wrote.
Used for: scripts/hidden_words/compare.py.
Solves: Made-up answers only hold the shapes somebody thought of.
Does not: Write anything, or let a real answer into the repo. They are the maintainer's own and private.
"""

from __future__ import annotations

import json
import os
import random
from pathlib import Path

from hw_answers import NAME, QUESTION


def saved_texts(where: Path, limit: int = 600) -> list[str]:
    """Real answers with a cover or a status mark, out of every .json and .jsonl under ``where``."""
    seen: dict[str, None] = {}
    marks = ("bonsai-", "<bons", "</status")

    def _walk(value: object) -> None:
        if isinstance(value, dict):
            value = list(value.values())
        if isinstance(value, list):
            for one in value:
                _walk(one)
        elif isinstance(value, str) and any(m in value.lower() for m in ("bonsai-spoiler", "<bons", "</bons", "</status")):
            if value.lstrip()[:1] in "{[":
                try:
                    _walk(json.loads(value))
                    return
                except ValueError:
                    pass
            if len(value) < 40000:
                seen.setdefault(value, None)

    where = Path(where)
    files = [where] if where.is_file() else []
    for folder, dirs, names in os.walk(where):
        dirs[:] = sorted(d for d in dirs if d not in (".git", "node_modules"))
        files += [Path(folder) / n for n in sorted(names) if n.endswith((".json", ".jsonl"))]
    for path in files:
        try:
            text = path.read_text(encoding="utf-8", errors="replace")
        except OSError:
            continue
        if not any(m in text.lower() for m in marks):
            continue
        for chunk in text.splitlines() if path.suffix == ".jsonl" else [text]:
            try:
                _walk(json.loads(chunk))
            except ValueError:
                pass
    found = list(seen)
    return found if len(found) <= limit else random.Random(limit).sample(found, limit)


def saved_cases(texts: list[str]) -> list[dict]:
    """Each saved answer twice. Its hidden words are not marked: the old code's covers say which they are."""
    out = []
    for text in texts:
        shared = {"set": "saved", "raw": text, "question": QUESTION, "mode": "strategy", "think": False, "near": [],
                  "unfound": []}
        out += [dict(shared, titles=[NAME], written=NAME), dict(shared, titles=[], written="")]
    return out
