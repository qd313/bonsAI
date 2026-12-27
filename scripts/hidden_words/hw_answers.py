"""Title: The answers the hidden-words comparison is run on

Purpose: Make up, from a fixed seed, the answers that compare.py sends through the old and the new code.
Used for: scripts/hidden_words/compare.py and tests/test_hidden_words_compare.py.
Solves: Each night's scratch comparison had its own generator, so a shape that once found a leak was gone the next
    time. The shapes are kept here: status marks beside covers, closing marks stuck to words, one to three loose
    marks in front of a name, power blocks and choice menus, code boxes left open, stray closing tags, and protected
    names in the spellings a person still reads as the name.
Does not: Judge anything, or hold any real answer (hw_saved.py reads those, from outside the repo).

How it works: every answer is made twice, once with a protected name and once without. A word inside a cover the
answer draws is written as SECRET, a word in a sentence about the named boss as SECNAM (it must stay hidden only
when the name is protected). Both are numbered at the end, so each one can be told apart.
"""

from __future__ import annotations

import importlib.util
import json
import random
import re
from pathlib import Path

NAME = "Hollow Knight"
QUESTION = "How do I beat the boss here?"
ENDING_QUESTION = "How does the story end?"
F, F4, T = "```", "````", "~~~"
SPY = F + "bonsai-spoiler"


def _cov(indent: str, mark: str, first: str | None = None) -> str:
    return f"{indent if first is None else first}{mark}bonsai-spoiler\n{indent}SECRET one\n{indent}{mark}"


# ---- status marks beside covers -------------------------------------------------------------------

_COVERS = [_cov("", F), _cov("", F4), _cov("", T), F + "bonsai-spoiler SECRET one" + F, _cov("  ", F, "- "),
           _cov("> ", F), _cov("   ", F, "1. "), _cov("  ", F), "- tip: " + _cov("", F), _cov("", F, "- "),
           _cov("", F, "* "), SPY + "\nSECRET one." + F + " Then heal.", SPY + "\nSECRET one\n</bonsai-stat>\nSECRET two\n" + F,
           "- " + SPY + "\n</bonsai-stauts>\n  SECRET one\n  " + F, "> " + SPY + "\n</bonsai-stauts>\n> SECRET one\n> " + F,
           "> " + SPY + "\n> SECRET one</bonsai-stats>\n> " + F]
# A mark stuck to a word, then one, two or three loose marks, then a protected name. A mark counted one too few
# put the name in a code box once, and the comparison of that night did not have this shape.
_COVERS += [SPY + "\nSECRET one. " + F + gap + gap.join([F] * loose) + gap + "Then the Hollow Knight SECNAM wakes."
            for loose in (1, 2, 3) for gap in ("\n", "\n\n")]
_CLOSERS = ["</bonsai-status>", "</status>", "</bonsai-stat>", "</bonsai-stauts>", "</bonsai-statuss>",
            "</bonsai_status>", "</bonsai status>", "</bonsaistatus>", "</bonsai>", "</bons>", "</bonsai-status",
            "</bonsai-stats", "</BONSAI-STATUS>", "</bonsai-spoiler>", "</bonsai-spy-lies>", "</bonsai-s>",
            "</bonzai-sattus>"]
_OPENERS = ["<bonsai-status>", "<bons you're asking ", "<bonsai-stat>", "<bonsai-stauts>", "<bonsai-status"]
_SAY = ["Checking the lords", "the mantis lords", "about " + "the lords " * 30, ""]
_PLAIN = ["Go left.", "", F, F4, T, F + "json", "code=1", F + "npm i" + F + " now.", F + " Look:", "- item", "> quote",
          "**bold** words", F + " Then heal.", "- " + F, "  code", "  " + F, "> " + F, "1. " + F, "   " + F, "- ",
          "    " + F, "    code", "<br>", "<b>bold</b>", "</stats>", "<img", "2. then", "back off < 5 steps",
          "Use `x` here.", "Press A.\n", "Then the Hollow Knight SECNAM wakes.", "Then the Hollow **Knight** SECNAM wakes.",
          "Then the Hollow-Knight SECNAM wakes.", "Then the Hollow\nKnight SECNAM wakes.", "- Hollow Knight: SECNAM"]
_EXAMPLE = 'Checking Hollow Knight about "Why did it crash?"'


def _status_piece(rng: random.Random) -> str:
    kind, say = rng.random(), rng.choice(_SAY)
    closer = rng.choice(_CLOSERS)
    if kind < 0.18:
        return closer
    if kind < 0.24:
        return closer + rng.choice([F, SPY, "`"])
    if kind < 0.30:
        return rng.choice([F, "`", "``", T]) + closer
    if kind < 0.36:
        return rng.choice(_OPENERS) + say
    if kind < 0.56:
        return "<bonsai-status>" + say + "\n" + rng.choice(["the mantis lords", "", say]) + closer
    if kind < 0.66:
        return "<bonsai-status>\n" + say + closer
    if kind < 0.72:
        return rng.choice(_OPENERS) + say + closer
    if kind < 0.80:
        return say + closer
    if kind < 0.90:
        return ("<bonsai-status>" if kind >= 0.86 else "") + _EXAMPLE
    return "<bonsai-status>Checking</bonsai-status>"


def _join(rng: random.Random, parts: list[str], gaps: list[str]) -> str:
    text = parts[0]
    for part in parts[1:]:
        text += rng.choice(gaps) + part
    return text


def _marks_answer(rng: random.Random) -> str:
    parts = []
    for _ in range(rng.randint(2, 7)):
        r = rng.random()
        parts.append(rng.choice(_COVERS) if r < 0.28 else _status_piece(rng) if r < 0.62 else rng.choice(_PLAIN))
    return _join(rng, parts, ["\n", "\n", "\n", "\n", "\n", "\n\n", " ", ""])


# ---- power blocks, choice menus, stray tags -------------------------------------------------------

_POWER_BODY = '{"tdp_watts": 8, "gpu_clock_mhz": 800}'
_MENU = '{"question":"Where are you stuck?","options":[{"id":"a","label":"Lift"}]}'
_BROKEN = [F + "bonsai-strategy-branches\n" + _MENU + "\n" + F, F + "bonsai-strategy-branches\n" + _MENU,
           F + "bonsai-strategy-branches\n{oops\n" + F, F + "json\n" + _MENU + "\n" + F, F + "\n" + _MENU + "\n" + F,
           "bonsai-strategy-branches\n" + _MENU, F + "bonsai_strategy_branches " + _MENU + F]
_POWER = [_POWER_BODY, F + "json\n" + _POWER_BODY + "\n" + F, F + "\n" + _POWER_BODY + "\n" + F,
          "Do it, yeah?" + _POWER_BODY, "- " + _POWER_BODY, "`" + _POWER_BODY + "`", '{"tdp_watts": 8',
          '{"tdp_watts": 8\n\nRest at the bench.', F + "json\n" + _POWER_BODY, F + "python\n{x = 1}\n" + F,
          "- " + F + "ini\n  {a}\n  " + F]
_TAGS = ["</stats>", "<br>", "<b>bold</b>", "<img", "</bonsai-spoiler>", "<div>", "</p> done", "<span>mid</span>"]
_STATUS = ["<bonsai-status>Checking the lords</bonsai-status>", "<bonsai-status>Checking</stats>",
           "</bonsai-stauts>", "</status>", "<bons you're asking "]
_STREAM_PLAIN = ["Go left.", "", F, F4, T, F + "json", "code=1", F + "npm i" + F + " now.", F + " Look:", "- item",
                 "> quote", "**bold** words", F + " Then heal.", "- " + F, "  code", "Use `x` here.", "Press A.\n",
                 "Then the Hollow Knight SECNAM waits by the lift.", "About 5 < 8 steps.", "Then dodge right"]


def _stream_cover(rng: random.Random, openers: list[str]) -> str:
    opener = rng.choice(openers)
    mark = opener[: len(opener) - len(opener.lstrip(opener[0]))]
    lead = rng.choice(["", "", "", "- ", "> ", "1. ", "Tip: ", "The"])
    indent = " " * len(lead) if lead.strip().startswith(("-", "1")) else ("> " if lead == "> " else "")
    head = f"{lead}{opener}"
    shape = rng.randrange(7)
    if shape == 0:
        return f"{head} SECRET one {mark}"
    if shape == 1:  # a closing mark stuck to the hidden words, a real one below
        return f"{head}\n{indent}SECRET one.{mark}\n{indent}SECRET two.\n{indent}{mark}"
    if shape == 2:  # stuck, and nothing below
        return f"{head}\n{indent}SECRET one.{mark}"
    if shape == 3:
        return f"{head}\n{indent}SECRET one.\n{indent}{mark} Then heal."
    if shape == 4:  # never closed
        return f"{head}\n{indent}SECRET one."
    return f"{head}\n{indent}SECRET one\n{indent}{mark}"


def _stream_answer(rng: random.Random, openers: list[str]) -> str:
    parts = []
    for _ in range(rng.randint(2, 6)):
        r = rng.random()
        parts.append(_stream_cover(rng, openers) if r < 0.3 else rng.choice(_TAGS) if r < 0.4
                     else rng.choice(_POWER) if r < 0.52 else rng.choice(_BROKEN) if r < 0.62
                     else rng.choice(_STATUS) if r < 0.68 else rng.choice(_STREAM_PLAIN))
    return _join(rng, parts, ["\n", "\n", "\n", "\n", "\n\n", "\n\n", " ", ""])


# ---- code boxes left open, in the shapes a real AI writes -----------------------------------------

_OPTION_WORDS = ["Options\n{w} is on the left.", 'The "question" is {w}.', '"Options" menu: pick {w}.',
                 'Open "options" and set {w}.', "question: {w}?", 'json {w} "question"', '{{{w}}} is a "question"',
                 '"question": {w}', 'Options: {w}, then "options".', '"options" {w}']
_END_TAG = "</bonsai-spoiler>"


class _Box:
    """One answer about boxes: its own counter for the plain words, so a lost one can be named."""

    def __init__(self, rng: random.Random):
        self.rng, self.n = rng, 0

    def word(self) -> str:
        self.n += 1
        return f"word{self.n}"

    def say(self) -> str:
        w = self.word
        return self.rng.choice([f"Go left {w()} now.", w(), f"Press A {w()}.\nThen jump {w()}.", f"- item {w()}",
                                f"> quote {w()}", f"1. Step {w()}", f"**Tip:** {w()}.", f"Use `x` {w()} here."])

    def named(self) -> str:
        return self.rng.choice(["The Hollow Knight SECNAM wakes.", "Then the **Hollow Knight** SECNAM strikes twice.",
                                "- Hollow Knight: SECNAM", "Beat Hollow Knight SECNAM"])

    def options(self) -> str:
        return self.rng.choice(_OPTION_WORDS).format(w=self.word())

    def menu(self, run: str = F) -> str:
        rng = self.rng
        two = {"question": "Where are you?", "options": [{"id": "a", "label": "At the gate"},
                                                         {"id": "b", "label": "In the hall"}]}
        one = {"question": "Where?", "options": [{"id": "a", "label": "One"}]}
        ind = rng.choice([""] * 8 + ["  ", "   "])
        js = json.dumps(rng.choice([two, two, two, one]), indent=rng.choice([None, None, 2]))
        k = rng.random()
        if k < 0.78:
            tag = "bonsai-strategy-branches" if k < 0.55 else "json" if k < 0.7 else ""
            return f"{ind}{run}{tag}\n{js}\n{ind}{run}"
        if k < 0.95:
            items = rng.choice(['{"title":"Plan","items":["Heal first","Then dodge"]}',
                                '{"title":"Plan","items":["Heal"]}', '{"title":"Plan","items":["Heal first",'])
            return f"{ind}{run}bonsai-strategy-checklist\n{items}\n{ind}{run}"
        return f"{ind}{run}bonsai-strategy-branches\n{js}"

    def code(self, closed: bool) -> str:
        rng = self.rng
        lead, ind = rng.choice([("", "")] * 6 + [("  ", "  "), ("   ", "   "), ("- ", "  "), ("1. ", "   "),
                                                 ("- Open it:\n  ", "  "), ("1. Do this:\n   ", "   "),
                                                 ("> ", "> "), ("    ", "    ")])
        body = "\n".join(ind + rng.choice([f"run {self.word()}", f"set x={self.word()}", f"# {self.word()}", "",
                                           "[core]", "PROTON_LOG=1 %command%"]) for _ in range(rng.randint(1, 4)))
        start = f"{lead}{F}{rng.choice(['', 'bash', 'text', 'ini', 'json'])}\n{body}"
        return start + (f"\n{ind}{F}" if closed else rng.choice(["", "", "\n"]))

    def cover(self) -> str:
        lead, ind = self.rng.choice([("", "")] * 8 + [("  ", "  "), ("- ", "  "), ("1. ", "   "), ("> ", "> ")])
        a, head = "The boss is SECRET.", f"{lead}{SPY}"
        return self.rng.choice([f"{head}\n{ind}{a}\n{ind}{F}"] * 5 + [
            f"{head} {a}{F}", f"{head}\n{ind}{a}{F}", f"{head}\n{ind}{a}\n\n{ind}He SECRET too.\n{ind}{F}",
            f"{head}\n{ind}{a}\n{ind}{F} Then {self.word()}."])

    def tag(self) -> str:
        e, a, w = _END_TAG, "The boss is SECRET.", self.word()
        x = f"{SPY}\n{a}"
        return self.rng.choice([
            f"{x}\n{e}", f"{x}\n{F}\n{e}", f"{x}\n{e}\n{F}", f"{x}{e}\n{F}", f"{x}{e}{F}", f"{x}\n{F}{e}",
            f"{SPY} {a}{e}", f"{SPY} {a}{e}\n{w}", f"{SPY} {a} {e}{F}", f"{x} {e} {w}\n{F}", f"Go left {w}.{e}",
            f"{e}\nGo {w}.", f"- {w} {e}", f"- {e}{SPY}\n  {a}\n  {F}", f"{e}{e} {w}", f"{e}{x}\n{F}",
            f"{e} {x}\n{F}{e}", f"<bonsai-spoiler>\n{x}\n{F}\n{e}", f"{F}bash\nrun {w}\n{F}{e}",
            f"{F}bash\nrun {w}\n{e}\n{F}", f"{F}{e}\nrun {w}\n{F}", f"{T}bonsai-spoiler\n{a}\n{T}{e}",
            f"{T}bonsai-spoiler\n{a}\n{e}\n{T}", f"- {SPY}\n  {a}\n  {e}\n  {F}", f"> {SPY}\n> {a}\n> {e}{F}",
            f"{x}\n{e}{F}", f"{F4}bonsai-spoiler\n{a}\n{F}{e}\nSECRET\n{F4}", f"1. {e}{T}bonsai-spoiler\n   {a}\n   {T}",
            f"`{e}` {w}", f"{x}\n{F} {e} Go {w}."])


def _box_answer(rng: random.Random, kind: str) -> str:
    b = _Box(rng)
    parts: list[str] = []
    anything = [b.say, b.say, b.named, b.named, b.cover, b.cover, lambda: b.code(True), b.menu]
    for _ in range(rng.randint(0, 2)):
        parts.append(rng.choice([b.say, b.cover, lambda: b.code(True)])())
    if kind == "open":
        parts.append(b.code(False))
        if rng.random() < 0.3:
            parts.append(rng.choice([b.say, b.named])())
        parts.append(b.menu(rng.choice([F] * 9 + [F4])))
        for _ in range(rng.randint(1, 4)):
            parts.append(rng.choice(anything + [lambda: F, lambda: b.code(False)])())
    elif kind == "close":
        parts.append(rng.choice([lambda: b.code(True), lambda: b.code(True), b.cover])())
        parts.append(b.options())
        for _ in range(rng.randint(0, 4)):
            parts.append(rng.choice(anything + [b.options, b.menu, b.menu])())
    else:
        parts.append(b.tag())
        for _ in range(rng.randint(0, 4)):
            parts.append(rng.choice(anything + [b.tag, b.tag, lambda: b.code(False), lambda: F])())
    return _join(rng, parts, ["\n", "\n", "\n\n", "\n\n"])


# ---- names in odd spellings, and the names inside note titles -------------------------------------

_NB = "\u00a0"
_SPELT = [f"Then the {name} SECNAM wakes." for name in (
    "Hollow Knight", "Hollow **Knight**", "**Hollow** Knight", "*Hollow* *Knight*", "~~Hollow~~ Knight",
    "[Hollow](x) Knight", "Hollow  Knight", "Hollow" + _NB + "Knight", "Hollow\nKnight", "Hollow-Knight",
    "Hollow_Knight", "Hollow Knig**ht")]
_SPELT += ["- Then the Hollow\n  Knight SECNAM wakes.", "> Then the Hollow\n> Knight SECNAM wakes.",
           "**The Hollow\nKnight** SECNAM waits.", "Then Hooktail\u2019s brother SECNAM wakes.",
           "Then **Hooktail\u02bcs** brother SECNAM wakes.", "Then the `Hollow Knight` SECNAM wakes."]
_ORDINARY = ["Go left.", "", "## Tips", "- item", "> quote", "**bold** words", "Use `x` here.", "Press A.",
             "Dodge the hollow tree.", "Your soul is full.", "1. Jump", "Rest - then heal.", SPY + "\nSECRET one\n" + F,
             "| a | b |", "---", "Roll *twice* and wait"]
_SPELT_TITLES = [NAME, "Hooktail's brother"]


def _spelt_answer(rng: random.Random) -> str:
    parts = [rng.choice(_SPELT) if rng.random() < 0.4 else rng.choice(_ORDINARY) for _ in range(rng.randint(2, 7))]
    if not any(p in _SPELT for p in parts):
        parts[rng.randrange(len(parts))] = rng.choice(_SPELT)
    return _join(rng, parts, ["\n", "\n", "\n", "\n\n", " "])


def note_titles(tree: Path) -> dict:
    """The note titles that hold names, as the code being checked lists them ({} when it has no such list)."""
    path = Path(tree) / "py_modules" / "backend" / "spoilers" / "name_in_place_titles.py"
    if not path.is_file():
        return {}
    spec = importlib.util.spec_from_file_location("hw_note_titles", path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return dict(module._GROUPS_BY_TITLE)


def _forms(name: str) -> list[str]:
    words = name.split(" ")
    forms = [name, f"**{name}**", f"_{name}_", name + "s", name + "'s", name.replace("'", "\u2019") + "\u2019s",
             name.upper(), f"`{name}`", name + " (boss)"]
    if len(words) > 1:
        forms += [" ".join(words[:-1]) + f" **{words[-1]}**", f"**{words[0]}** " + " ".join(words[1:]),
                  "-".join(words), words[0] + "\n" + " ".join(words[1:]), _NB.join(words)]
    if "-" in name:
        forms += [name.replace("-", " "), name.replace("-", "\u2011"), name.replace("-", "")]
    if "." in name:
        forms += [name.replace(".", ""), name.replace(".", ". ").strip()]
    return forms


def _title_answers(tree: Path, rng: random.Random, count: int) -> list[dict]:
    """A boss out of a note title, typed by nobody or by name, written in an answer in one spelling."""
    every = []
    for title, groups in note_titles(tree).items():
        questions = [(QUESTION, None)] + [(f"How do I beat {g[0]}?", i) for i, g in enumerate(groups)]
        for question, typed in questions:
            for i, group in enumerate(groups):
                if i != typed:
                    # A name that stands in the question was typed by the person: it is no secret there.
                    every += [(title.title(), question, name, form) for name in group
                              if name.lower() not in question.lower() for form in _forms(name)]
    out = []
    for title, question, name, form in rng.sample(every, min(count, len(every))):
        before, after = rng.choice([("Go left now. Then ", " wakes up and SECNAM jumps. Heal after it."),
                                    ("Go left now.\n\n- The next one is ", ".\n- Heal SECNAM after it.")])
        out.append({"set": "titles", "raw": before + form + after, "titles": [title], "written": name,
                    "question": question, "near": [[len(before) - 3, len(before + form) + 4]]})
    return out


# ---- putting the cases together -------------------------------------------------------------------


def number_secrets(raw: str) -> str:
    """Each marked word gets its own number, so a word that opens can be told from one that was open already."""
    seen = [0]

    def _next(match: "re.Match[str]") -> str:
        seen[0] += 1
        return f"{match.group()}{seen[0]}"

    return re.sub("SECRET|SECNAM", _next, raw)


def _name_spans(raw: str) -> list[list[int]]:
    return [[m.start() - 3, m.end() + 14] for m in re.finditer(r"Hollow|Hooktail", raw)][:4]


def _both(base: dict, index: int) -> list[dict]:
    """The one answer twice: with its protected name and without."""
    raw = number_secrets(base["raw"])
    question = base.get("question") or (ENDING_QUESTION if index % 25 == 24 else QUESTION)
    shared = {"set": base["set"], "raw": raw, "question": question, "mode": "speed" if index % 3 == 0 else "strategy",
              "think": base["set"] in ("spelt", "titles") or index % 5 == 0, "near": base.get("near") or []}
    titles = base.get("titles") or [NAME]
    written = base.get("written") or " ".join(titles)
    return [dict(shared, titles=titles, written=written), dict(shared, titles=[], written="")]


def made_up(tree: Path, seed: int, answers: int = 3000) -> list[dict]:
    """About ``answers`` made-up answers and a third as many again about names, each with a name and without."""
    openers_file = Path(tree) / "tests" / "contracts" / "cover-name-spellings.json"
    openers = json.loads(openers_file.read_text(encoding="utf-8"))["openers"] if openers_file.is_file() else []
    openers = openers + [SPY] * 6 + [T + "bonsai-spoiler", F4 + "bonsai-spoiler"]
    third, bases = max(1, answers // 3), []
    for set_name in ("marks", "stream", "boxes"):
        rng = random.Random(f"{seed}/{set_name}")
        made = 0
        while made < third:
            if set_name == "marks":
                raw = _marks_answer(rng)
            elif set_name == "stream":
                raw = _stream_answer(rng, openers)
            else:
                raw = _box_answer(rng, ("open", "close", "tag")[made % 3])
            if "SECRET" not in raw and "SECNAM" not in raw and set_name != "boxes":
                continue
            bases.append({"set": set_name, "raw": raw})
            made += 1
    rng = random.Random(f"{seed}/spelt")
    for _ in range(max(1, answers // 8)):
        raw = _spelt_answer(rng)
        bases.append({"set": "spelt", "raw": raw, "titles": _SPELT_TITLES, "near": _name_spans(raw)})
    bases += _title_answers(tree, random.Random(f"{seed}/titles"), max(1, answers // 5))
    return [case for index, base in enumerate(bases) for case in _both(base, index)]
