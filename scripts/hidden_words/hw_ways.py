"""Title: The ways each made-up answer is run

Purpose: Make the cases out of the answers of hw_answers.py: each answer with a protected name and without one,
    and again with a question that asks about a boss the answer's own words name.
Used for: scripts/hidden_words/compare.py and tests/test_hidden_words_compare.py.
Solves: The screen opens a cover that names what was asked. A cover that runs on over the answer's own words takes
    that name in and opens, and a comparison that never asked about a name could not see it.
Does not: Make answers or judge them.

How it works: the asked-about boss is never protected. Its sentence is put between the answer's parts, below a
cover, between two, or as the next line of a list, so it stands in the answer's own words wherever the marks are
read as meant. The hidden words are numbered last, so each one can be told apart.
"""

from __future__ import annotations

import random
import re
from pathlib import Path

import hw_answers
import hw_slips
from hw_answers import ENDING_QUESTION, NAME, QUESTION
from hw_slips import ASKED

WAYS = ("found", "none", "asked+found", "asked")
DEFAULT_ANSWERS = 600
_FIXED_NAMES = ("Vesk", "Pale Warden")  # made-up bosses, protected in the fixed shapes
# A made-up boss (hw_slips.ASKED): asked about, never protected.
ASKED_QUESTION = f"How do I beat {ASKED}?"
_OWN = [f"{ASKED} is big. Hit his leg.", f"Then {ASKED} jumps.", f"**{ASKED}** is slow.", f"{ASKED} waits."]
_LIST = ("- ", "* ", "1. ", "10. ", "> ")


def number_secrets(raw: str) -> str:
    """Each marked word gets its own number, so a word that opens can be told from one that was open already."""
    seen = [0]

    def _next(match: "re.Match[str]") -> str:
        seen[0] += 1
        return f"{match.group()}{seen[0]}"

    return re.sub("SECRET|SECNAM", _next, raw)


def assemble(parts: list[str], gaps: list[str]) -> str:
    return parts[0] + "".join(gap + part for gap, part in zip(gaps, parts[1:]))


def with_asked(parts: list[str], gaps: list[str], rng: random.Random) -> str:
    """The answer with the asked boss named in its own words, once or twice, after the first cover."""
    first = next((i for i, p in enumerate(parts) if "SECRET" in p or "bonsai" in p), 0)
    spots = rng.sample(range(first, len(parts)), 2 if rng.random() < 0.4 and len(parts) - first > 1 else 1)
    pieces = list(zip([""] + gaps, parts))
    for i in sorted(spots, reverse=True):
        line = rng.choice(_OWN)
        if pieces[i][1].lstrip().startswith(_LIST):
            pieces.insert(i + 1, ("\n", "- " + line))
        else:
            pieces.insert(i + 1, (rng.choice(["\n", "\n", "\n\n"]), line))
    return "".join(gap + part for gap, part in pieces)


def _name_spans(raw: str) -> list[list[int]]:
    """Where the screen text is looked at letter by letter: around the names."""
    return [[max(0, m.start() - 1), m.end() + 6] for m in re.finditer(rf"Hollow|Hooktail|{ASKED}", raw)][:4]


def ways(base: dict, index: int, seed: int) -> list[dict]:
    """One answer, every way it is run."""
    plain = number_secrets(assemble(base["parts"], base["gaps"]))
    asked = number_secrets(with_asked(base["parts"], base["gaps"], random.Random(f"{seed}/asked/{index}")))
    titles = base.get("titles") or [NAME]
    written = base.get("written") or " ".join(titles)
    question = base.get("question") or (ENDING_QUESTION if index % 25 == 24 else QUESTION)
    out = []
    for way in WAYS:
        raw, ask = (asked, ASKED_QUESTION) if way.startswith("asked") else (plain, question)
        found = way.endswith("found")
        out.append({"set": base["set"], "way": way, "raw": raw, "question": ask, "unfound": [],
                    "titles": titles if found else [], "written": written if found else "",
                    "mode": "speed" if index % 3 == 0 else "strategy",
                    "think": base["set"] in ("spelt", "titles") or index % 5 == 0,
                    "near": (base.get("near") or []) + (_name_spans(raw) if base["set"] == "spelt" or ask == ASKED_QUESTION else [])})
    if index % 4 == 0:
        out += _no_note(out[2], titles, written)
    return out


def _no_note(asked: dict, titles: list, written: str) -> list[dict]:
    """The answer's boss as one no note brought: alone, and beside a found boss the answer also writes."""
    alone = dict(asked, way="unfound", titles=[], written="", unfound=titles, unfound_written=written)
    raw = f"{asked['raw']}\n\n{_FIXED_NAMES[0]} waits SECNAM0."
    return [alone, dict(alone, way="unfound+found", raw=raw, titles=[_FIXED_NAMES[0]], written=_FIXED_NAMES[0])]


def fixed_cases() -> list[dict]:
    """The fixed shapes, every way, looked at letter by letter. Nothing in them hangs on the seed."""
    out = []
    for shape, raw in hw_slips.FIXED:
        numbered = number_secrets(raw)
        both, one, other = list(_FIXED_NAMES), _FIXED_NAMES[0], _FIXED_NAMES[1]
        # way: the question, the found notes' names, the bosses no note brought.
        for way, ask, titles, unfound in (
                ("found", "Where is the key?", both, []), ("none", "Where is the key?", [], []),
                ("asked+found", ASKED_QUESTION, both, []), ("asked", ASKED_QUESTION, [], []),
                ("unfound+found", ASKED_QUESTION, [one], [other]), ("unfound", ASKED_QUESTION, [], [other])):
            out.append({"set": "fixed", "shape": shape, "way": way, "raw": numbered, "question": ask,
                        "titles": titles, "written": " ".join(titles), "unfound": unfound,
                        "unfound_written": " ".join(unfound),
                        "mode": "strategy", "think": False, "near": [[0, len(numbered) + 1]]})
    return out


def made_up(tree: Path, seed: int, answers: int = DEFAULT_ANSWERS) -> list[dict]:
    """Every case: the made-up answers, then the fixed shapes."""
    bases = hw_answers.made_up(tree, seed, answers)
    return [case for index, base in enumerate(bases) for case in ways(base, index, seed)] + fixed_cases()
