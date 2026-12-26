#!/usr/bin/env python3
"""Title: The list of plain on/off settings

Purpose: Write the plain on/off settings once. `scripts/settings_list.json` names each one, says
    whether it starts on or off for a fresh install, and gives one sentence of why. This script
    turns that list into the two small files the two sides read: the back end's
    `py_modules/backend/settings/plain_switches.py` and the screen's
    `src/features/settings/plainSwitches.ts`. It also writes each switch's line in
    `tests/contracts/settings-defaults.json`, the fresh-install file both sides are tested against.
Used for: `python scripts/settings_list.py write` after a change to the list; `--check` to fail
    (exit 1) when a written file or a switch's line in the defaults file is not what the list
    makes, or the list itself breaks a rule, without changing a file; `--json` with `--check` for
    one machine-readable object. `scripts/verify.py --quick` runs the check.
Solves: A switch written by hand in both languages can be changed in one and forgotten in the
    other, and the two sides then read the same saved file differently. Here the name and the
    starting value are written once, and a check fails when a written file has drifted.
Does not: Hold any rule about a value. The rule for a plain on/off setting ("off unless saved as
    exactly true", "on unless saved as exactly false") is in `settings_service.py` and
    `bonsaiSettingsNormalizers.ts`, which build one table row per name in the written files. A
    setting that is a choice, a number, a piece of text, or has a rule of its own is not on the
    list and stays written by hand on both sides. Never touches a line of the defaults file that
    is not a switch on the list, and never adds a key that is not a switch on the list.

How it works:
    1. `read_list()` reads `scripts/settings_list.json` and `list_problems()` finds what is wrong
       with it: a row with no name, a name that is not snake_case, a name twice, a starting value
       that is not "on" or "off", a missing reason.
    2. A name on the list must not also have a rule of its own on either side. Both sides lay the
       special rules over the table afterwards, so a list row for such a name would do nothing.
       `names_with_rules_of_their_own()` finds the usual shapes: a name written as a key in the
       back end's field table or special rules, or as a key at the start of a line in the screen's
       field table or `normalizeSettings`, and the check refuses any it finds on the list. It does
       not find every shape (`out["name"] = ...`, `out.update(name=...)`, a quoted name, two names
       on one line). The tests find those: one test on each side (`tests/test_settings_list.py` and
       `src/features/settings/plainSwitches.test.ts`) sends every name in the written file through
       the real clean-up with a dozen values and fails, naming the setting, when it does not get the
       plain rule.
    3. `render_python()` and `render_typescript()` make the two files, always with Unix line
       endings. `--check` compares the bytes on disk with what the list makes. A file that matches
       except for Windows line endings gets its own sentence, because that is a wrong checkout and
       not a hand edit, and the cure is different.
    4. `render_defaults()` takes the defaults file as it is, sets the line of each switch on the list
       to its starting value, and writes the whole file in the form it already has (two-space
       indent, keys in order). The 29 settings that are not plain switches keep the lines they
       have, so a first run on an unchanged file changes nothing.

Gotchas:
  - The written files import nothing. The file that takes a table in imports the written file, so any
    import the other way round would make two files import each other and the back end fail to load.
  - `.gitattributes` pins the list and both written files to Unix line endings. Without that, a
    Windows checkout would turn them into CRLF and `--check` would fail on a file nobody touched.
  - The defaults file is not pinned: git already stores it with Unix line endings, a checkout on
    Windows makes it CRLF, and the tests read it as JSON either way. So the check ignores its line
    endings, and `write` leaves it with the ones it has.
"""

from __future__ import annotations

import argparse
import ast
import json
import re
import sys
import textwrap
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

LIST_REL = "scripts/settings_list.json"
PYTHON_OUT_REL = "py_modules/backend/settings/plain_switches.py"
TYPESCRIPT_OUT_REL = "src/features/settings/plainSwitches.ts"
DEFAULTS_REL = "tests/contracts/settings-defaults.json"
PYTHON_RULES_REL = "py_modules/backend/settings/settings_service.py"
TYPESCRIPT_RULES_REL = "src/features/settings/bonsaiSettingsNormalizers.ts"

WRITE_COMMAND = "python scripts/settings_list.py write"

# The same rule `settingsPayload.ts` holds for a saved name: lowercase letters and digits in parts
# joined by single underscores, starting with a letter.
NAME_SHAPE = re.compile(r"^[a-z][a-z0-9]*(_[a-z0-9]+)*$")
ROW_KEYS = {"name", "fresh_install", "why"}
COMMENT_WIDTH = 96

Row = tuple[str, bool, str]  # saved name, on for a fresh install, why


def read_list(root: Path) -> tuple[list[Row], list[str]]:
    """The rows of the list, and every sentence about what is wrong with it."""
    path = root / LIST_REL
    if not path.exists():
        return [], [f"{LIST_REL} is missing. It is the list of plain on/off settings."]
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [], [f"{LIST_REL} is not valid JSON: {exc}."]
    return rows_of(data)


def rows_of(data: object) -> tuple[list[Row], list[str]]:
    """Check the parsed list row by row. A row with a problem is left out of the rows."""
    if not isinstance(data, list) or not data:
        return [], [f"{LIST_REL} must be a list with one row for each plain on/off setting."]
    rows: list[Row] = []
    problems: list[str] = []
    seen: set[str] = set()
    for number, entry in enumerate(data, start=1):
        if not isinstance(entry, dict):
            problems.append(f"Row {number} of the list is not an object with a name, fresh_install and why.")
            continue
        name = entry.get("name")
        if not isinstance(name, str) or not name:
            problems.append(f"Row {number} of the list has no name.")
            continue
        extra = sorted(set(entry) - ROW_KEYS)
        if extra:
            problems.append(f'The row for "{name}" has {", ".join(extra)}, which the list does not use.')
        if not NAME_SHAPE.match(name):
            problems.append(
                f'The name "{name}" is not snake_case: use lowercase letters and digits joined by single '
                "underscores, starting with a letter."
            )
            continue
        if name in seen:
            problems.append(f'The name "{name}" is on the list twice.')
            continue
        seen.add(name)
        start = entry.get("fresh_install")
        if start not in ("on", "off"):
            problems.append(f'The row for "{name}" says fresh_install is {json.dumps(start)}; it must be "on" or "off".')
            continue
        why = entry.get("why")
        if not isinstance(why, str) or not why.strip() or "\n" in why:
            problems.append(f'The row for "{name}" needs its reason in "why", as one sentence on one line.')
            continue
        rows.append((name, start == "on", why.strip()))
    return rows, problems


def _back_end_keys(source: str) -> set[str]:
    """String keys of the dicts in the field table and in `sanitize_settings`, where the rules are written.

    A dict anywhere else in the module (a constant, a type table) is left out, so a harmless line that
    names a listed switch is not reported. If neither place is found, every dict in the module counts.
    """
    tree = ast.parse(source)
    places: list[ast.AST] = []
    for node in ast.walk(tree):
        if isinstance(node, ast.FunctionDef) and node.name == "sanitize_settings":
            places.append(node)
        elif isinstance(node, (ast.Assign, ast.AnnAssign)):
            targets = node.targets if isinstance(node, ast.Assign) else [node.target]
            if any(isinstance(t, ast.Name) and t.id == "_SIMPLE_FIELDS" for t in targets):
                places.append(node)
    keys: set[str] = set()
    for place in places or [tree]:
        for node in ast.walk(place):
            if isinstance(node, ast.Dict):
                keys.update(k.value for k in node.keys if isinstance(k, ast.Constant) and isinstance(k.value, str))
    return keys


def _screen_keys(source: str) -> set[str]:
    """Keys at the start of a line from the field table onward, where the screen's rules are written.

    Lines before the table (a return type, a helper's object) are left out. If the table is not found,
    the whole file counts.
    """
    start = re.search(r"^const SIMPLE_FIELDS\b", source, re.M)
    text = source[start.start():] if start else source
    return set(re.findall(r"^\s*([A-Za-z_][A-Za-z0-9_]*)\s*:", text, re.M))


def names_with_rules_of_their_own(root: Path) -> dict[str, set[str]]:
    """The names each side writes as a key where its rules are: {"back end": {...}, "screen": {...}}.

    Both sides build their table from the written file and then lay the special rules over it. A
    name found here as well as on the list would have a list row that does nothing. This finds the
    usual shapes only; the tests that send every listed name through the real clean-up find the rest.
    """
    found: dict[str, set[str]] = {"back end": set(), "screen": set()}
    rules = root / PYTHON_RULES_REL
    if rules.exists():
        found["back end"] = _back_end_keys(rules.read_text(encoding="utf-8"))
    screen = root / TYPESCRIPT_RULES_REL
    if screen.exists():
        found["screen"] = _screen_keys(screen.read_text(encoding="utf-8"))
    return found


def list_problems(root: Path) -> tuple[list[Row], list[str]]:
    """The rows, and every problem with the list itself, including a name with a rule of its own."""
    rows, problems = read_list(root)
    own = names_with_rules_of_their_own(root)
    for name, _on, _why in rows:
        for side, names in own.items():
            if name in names:
                problems.append(
                    f'"{name}" is on the list and also has a rule of its own on the {side}. The special rules are '
                    "laid over the table afterwards, so its list row would do nothing. Take it off the list, or "
                    "take its own rule away."
                )
    return rows, problems


def _comment_lines(why: str, prefix: str, indent: str) -> list[str]:
    width = COMMENT_WIDTH - len(indent) - len(prefix)
    return [f"{indent}{prefix}{line}" for line in textwrap.wrap(why, width=width)]


def render_python(rows: list[Row]) -> str:
    """The back end's file: names and True or False only, one comment of why above each."""
    out = [
        '"""Title: The plain on/off settings (written by a script, do not edit)',
        "",
        "Purpose: A script writes this file from the list in scripts/settings_list.json. Do not edit it by",
        f"hand: change the list and run `{WRITE_COMMAND}`. It holds the saved name of every",
        "plain on/off setting and whether that setting is on for a fresh install.",
        "",
        "Used for: settings_service.py builds one row of its field table for each name here. A setting that",
        "starts off stays off unless it was saved as exactly True. A setting that starts on stays on unless",
        "it was saved as exactly False. Both rules are in settings_service.py, not here.",
        "",
        "Solves: A plain on/off setting is named once, in the list, instead of by hand on both sides. The",
        "screen reads the same list through plainSwitches.ts.",
        "",
        "Does not: Hold a rule or import anything. It has names and True or False only, because",
        "settings_service.py imports this file, and an import the other way round would make the two files",
        "import each other and the back end fail to load.",
        '"""',
        "",
        "PLAIN_SWITCHES: dict[str, bool] = {",
    ]
    for name, on, why in rows:
        out.extend(_comment_lines(why, "# ", "    "))
        out.append(f'    "{name}": {"True" if on else "False"},')
    out.append("}")
    return "\n".join(out) + "\n"


def render_typescript(rows: list[Row]) -> str:
    """The screen's file: names and true or false only, one comment of why above each."""
    out = [
        "/**",
        " * Title: The plain on/off settings (written by a script, do not edit)",
        " *",
        " * Purpose: A script writes this file from the list in scripts/settings_list.json. Do not edit it by",
        f" * hand: change the list and run `{WRITE_COMMAND}`. It holds the saved name of every",
        " * plain on/off setting and whether that setting is on for a fresh install.",
        " *",
        " * Used for: bonsaiSettingsNormalizers.ts builds one row of its field table for each name here. A",
        " * setting that starts off stays off unless it was saved as exactly true. A setting that starts on",
        " * stays on unless it was saved as exactly false. Both rules are in bonsaiSettingsNormalizers.ts,",
        " * not here.",
        " *",
        " * Solves: A plain on/off setting is named once, in the list, instead of by hand on both sides. The",
        " * back end reads the same list through plain_switches.py.",
        " *",
        " * Does not: Hold a rule or import anything. It has names and true or false only, because",
        " * bonsaiSettingsNormalizers.ts imports this file.",
        " */",
        "",
        "export const PLAIN_SWITCHES = {",
    ]
    for name, on, why in rows:
        out.extend(_comment_lines(why, "// ", "  "))
        out.append(f"  {name}: {'true' if on else 'false'},")
    out.append("} as const;")
    return "\n".join(out) + "\n"


def _values_in(text: str) -> dict[str, str]:
    """Each switch a written file holds, with "on" or "off", read back from the rows `render_*` writes."""
    found = re.findall(r'^\s+"?([a-z][a-z0-9_]*)"?: (True|False|true|false),$', text, re.M)
    return {name: "on" if value in ("True", "true") else "off" for name, value in found}


def written_file_problems(root: Path, rel: str, expected: str, wanted_values: dict[str, str]) -> list[str]:
    """What is wrong with one written file: missing, wrong line endings, or not what the list makes."""
    path = root / rel
    if not path.exists():
        return [f"{rel} is missing. Run `{WRITE_COMMAND}` to make it."]
    actual = path.read_bytes()
    wanted = expected.encode("utf-8")
    if actual == wanted:
        return []
    if b"\r" in actual and actual.replace(b"\r\n", b"\n") == wanted:
        return [
            f"{rel} has Windows line endings (CRLF), and it must have Unix line endings (LF). Run "
            f"`{WRITE_COMMAND}` to write it again. If it comes back with Windows line endings after a "
            "checkout, check that .gitattributes pins this file with `text eol=lf`."
        ]
    have = _values_in(actual.decode("utf-8", errors="replace"))
    sentences = [f"{rel} is not what the list makes: the list changed and write was not run, or the file was edited by hand."]
    only_list = sorted(set(wanted_values) - set(have))
    only_file = sorted(set(have) - set(wanted_values))
    flipped = sorted(n for n in set(have) & set(wanted_values) if have[n] != wanted_values[n])
    if only_list:
        sentences.append(f"The list has {', '.join(only_list)}, which the file does not.")
    if only_file:
        sentences.append(f"The file has {', '.join(only_file)}, which the list does not.")
    for name in flipped:
        sentences.append(f'"{name}" starts {have[name]} in the file, but the list says {wanted_values[name]}.')
    sentences.append(f"Run `{WRITE_COMMAND}` to write it from the list. To change a switch, change the list, not the file.")
    return [" ".join(sentences)]


def read_defaults(root: Path) -> tuple[bytes, dict | None, list[str]]:
    """The defaults file as bytes and as an object, and the sentences if it cannot be read."""
    path = root / DEFAULTS_REL
    if not path.exists():
        return b"", None, [f"{DEFAULTS_REL} is missing. It is the settings a fresh install gets."]
    raw = path.read_bytes()
    try:
        data = json.loads(raw.decode("utf-8"))
    except (UnicodeDecodeError, json.JSONDecodeError) as exc:
        return raw, None, [f"{DEFAULTS_REL} is not valid JSON: {exc}."]
    if not isinstance(data, dict):
        return raw, None, [f"{DEFAULTS_REL} must be one object with a line for each setting."]
    return raw, data, []


def render_defaults(data: dict, rows: list[Row]) -> str:
    """The defaults file with each switch on the list set to its starting value, and nothing else changed."""
    merged = dict(data)
    for name, on, _why in rows:
        merged[name] = on
    return json.dumps(merged, indent=2, sort_keys=True, ensure_ascii=False) + "\n"


def defaults_problems(raw: bytes, data: dict, rows: list[Row]) -> list[str]:
    """What is wrong with the switches' lines in the defaults file. Line endings are not compared."""
    sentences = []
    for name, on, _why in rows:
        start = "on" if on else "off"
        if name not in data:
            sentences.append(f'It has no line for "{name}", which starts {start}.')
        elif data[name] is not on:
            sentences.append(f'It has "{name}" as {json.dumps(data[name])}, but the list says it starts {start}.')
    if not sentences and raw.replace(b"\r\n", b"\n") != render_defaults(data, rows).encode("utf-8"):
        sentences.append("It is not in the form the script writes: two-space indent, keys in order.")
    if not sentences:
        return []
    return [f"{DEFAULTS_REL} does not agree with the list. {' '.join(sentences)} Run `{WRITE_COMMAND}` to write the lines again."]


def check(root: Path) -> list[str]:
    """Every problem, in plain sentences. An empty list means the list, both files and the defaults agree."""
    rows, problems = list_problems(root)
    if problems:
        return problems
    values = {name: "on" if on else "off" for name, on, _why in rows}
    problems += written_file_problems(root, PYTHON_OUT_REL, render_python(rows), values)
    problems += written_file_problems(root, TYPESCRIPT_OUT_REL, render_typescript(rows), values)
    raw, data, defaults_unreadable = read_defaults(root)
    problems += defaults_unreadable
    if data is not None:
        problems += defaults_problems(raw, data, rows)
    return problems


def write(root: Path) -> list[str]:
    """Write the two files and the switches' lines in the defaults file. Returns the problems and
    writes nothing if the list or the defaults file is not fit to work from."""
    rows, problems = list_problems(root)
    raw, data, defaults_unreadable = read_defaults(root)
    problems += defaults_unreadable
    if problems:
        return problems
    assert data is not None
    # The defaults file keeps the line endings it has: git converts them, and the tests read JSON.
    newline = b"\r\n" if b"\r\n" in raw else b"\n"
    outputs = [
        (PYTHON_OUT_REL, render_python(rows).encode("utf-8")),
        (TYPESCRIPT_OUT_REL, render_typescript(rows).encode("utf-8")),
        (DEFAULTS_REL, render_defaults(data, rows).encode("utf-8").replace(b"\n", newline)),
    ]
    for rel, content in outputs:
        path = root / rel
        if path.exists() and path.read_bytes() == content:
            print(f"unchanged {rel}")
            continue
        path.write_bytes(content)
        print(f"wrote {rel}")
    return []


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="Write or check the files and lines made from the list of plain on/off settings.")
    parser.add_argument("command", nargs="?", choices=["write"], help="write the files from the list")
    parser.add_argument("--check", action="store_true", help="fail if the list, a written file or a defaults line is wrong; change nothing")
    parser.add_argument("--json", action="store_true", help="with --check, print one JSON object")
    args = parser.parse_args(argv)
    if bool(args.command) == args.check:
        parser.error("give either `write` or `--check`")

    if args.check:
        problems = check(ROOT)
        if args.json:
            print(json.dumps({"ok": not problems, "problems": problems}))
        elif problems:
            print("\n".join(problems))
        return 1 if problems else 0

    problems = write(ROOT)
    if problems:
        print("\n".join(problems))
        print("Nothing was written.")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
