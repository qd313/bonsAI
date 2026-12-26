"""The list of plain on/off settings must fail, in a plain sentence that names the problem, whenever
the list or one of the two files written from it is wrong. It must also write only Unix line
endings, and the two written files must hold names and True or False only."""

from __future__ import annotations

import ast
import contextlib
import io
import json
import re
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "scripts"))
sys.path.insert(0, str(ROOT / "py_modules"))

import settings_list  # noqa: E402
from backend.ask.ask_payload import SAVED_ASK_MODES  # noqa: E402
from backend.settings.plain_switches import PLAIN_SWITCHES  # noqa: E402
from backend.settings.settings_service import sanitize_settings  # noqa: E402

TWO_SWITCHES = [
    {"name": "switch_a", "fresh_install": "off", "why": "The first one."},
    {"name": "switch_b", "fresh_install": "on", "why": "The second one."},
]
BACK_END_RULES = 'RULES = {"some_choice": 1}\n'
SCREEN_RULES = "const RULES = {\n  some_choice: 1,\n};\n"
# The fresh-install file as the script writes it: other settings (one nested) and the two switches.
DEFAULTS = {"some_choice": "x", "switch_a": False, "switch_b": True, "nested": {"k": [], "a": 1}, "other_switch": True}


# What `Plugin` (main.py) passes into the sanitizer; the same values the contract tests use.
SANITIZE_ARGS = {
    "default_latency_warning_seconds": 60,
    "default_request_timeout_seconds": 180,
    "min_latency_warning_seconds": 5,
    "max_latency_warning_seconds": 300,
    "min_request_timeout_seconds": 10,
    "max_request_timeout_seconds": 600,
    "valid_persistence_modes": {"persist_all", "persist_search_only", "no_persist"},
    "default_persistence_mode": "no_persist",
    "valid_ask_modes": SAVED_ASK_MODES,
    "default_ask_mode": "speed",
}
NO_VALUE = object()
SAVED_VALUES = [True, False, "true", "false", "off", "", 0, 1, [], {}, None, NO_VALUE]


class SettingsListTests(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.root = Path(self._tmp.name)

    def build(self, rows=None, back_end_rules=BACK_END_RULES, screen_rules=SCREEN_RULES, defaults=DEFAULTS) -> None:
        """A small stand-in repo: the list, the two source files the check reads, and the defaults file."""
        for rel, text in (
            (settings_list.LIST_REL, json.dumps(TWO_SWITCHES if rows is None else rows)),
            (settings_list.PYTHON_RULES_REL, back_end_rules),
            (settings_list.TYPESCRIPT_RULES_REL, screen_rules),
            (settings_list.DEFAULTS_REL, defaults if isinstance(defaults, str) else json.dumps(defaults, indent=2, sort_keys=True) + "\n"),
        ):
            path = self.root / rel
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_text(text, encoding="utf-8", newline="\n")

    def write_files(self) -> None:
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual(settings_list.write(self.root), [])

    def problems(self) -> str:
        return "\n".join(settings_list.check(self.root))

    def test_a_list_that_was_written_passes_the_check(self) -> None:
        self.build()
        self.write_files()
        self.assertEqual(settings_list.check(self.root), [])

    def test_the_files_are_written_with_unix_line_endings_and_hold_the_values(self) -> None:
        self.build()
        self.write_files()
        python_bytes = (self.root / settings_list.PYTHON_OUT_REL).read_bytes()
        screen_bytes = (self.root / settings_list.TYPESCRIPT_OUT_REL).read_bytes()
        self.assertNotIn(b"\r", python_bytes + screen_bytes)
        self.assertIn(b'"switch_a": False,', python_bytes)
        self.assertIn(b'"switch_b": True,', python_bytes)
        self.assertIn(b"switch_a: false,", screen_bytes)
        self.assertIn(b"switch_b: true,", screen_bytes)

    def test_a_row_with_no_name_fails(self) -> None:
        self.build([TWO_SWITCHES[0], {"fresh_install": "on", "why": "No name."}])
        self.assertIn("Row 2 of the list has no name.", self.problems())

    def test_a_name_taken_off_the_list_is_named_as_still_in_the_file(self) -> None:
        self.build()
        self.write_files()
        self.build([TWO_SWITCHES[0]])
        self.assertIn("The file has switch_b, which the list does not.", self.problems())

    def test_a_name_added_to_the_list_is_named_as_missing_from_the_file(self) -> None:
        self.build([TWO_SWITCHES[0]])
        self.write_files()
        self.build()
        self.assertIn("The list has switch_b, which the file does not.", self.problems())

    def test_a_name_with_a_rule_of_its_own_on_the_back_end_fails_and_nothing_is_written(self) -> None:
        self.build(back_end_rules='RULES = {"switch_a": 1}\n')
        message = self.problems()
        self.assertIn('"switch_a" is on the list and also has a rule of its own on the back end', message)
        # `write` refuses with the same sentences the check gives.
        self.assertEqual(settings_list.write(self.root), settings_list.check(self.root))
        self.assertFalse((self.root / settings_list.PYTHON_OUT_REL).exists())

    def test_a_name_with_a_rule_of_its_own_on_the_screen_fails(self) -> None:
        self.build(screen_rules="const RULES = {\n  switch_b: 1,\n};\n")
        self.assertIn('"switch_b" is on the list and also has a rule of its own on the screen', self.problems())

    def test_a_written_file_changed_by_hand_fails_and_names_the_switch(self) -> None:
        self.build()
        self.write_files()
        path = self.root / settings_list.PYTHON_OUT_REL
        path.write_bytes(path.read_bytes().replace(b'"switch_a": False', b'"switch_a": True'))
        message = self.problems()
        self.assertIn("plain_switches.py is not what the list makes: the list changed and write was not run, or the file was edited by hand.", message)
        self.assertIn('"switch_a" starts on in the file, but the list says off.', message)
        self.assertIn("To change a switch, change the list, not the file.", message)

    def test_a_comment_changed_by_hand_fails_too(self) -> None:
        self.build()
        self.write_files()
        path = self.root / settings_list.TYPESCRIPT_OUT_REL
        path.write_bytes(path.read_bytes().replace(b"The first one.", b"Something else."))
        self.assertIn("plainSwitches.ts is not what the list makes", self.problems())

    def test_a_missing_written_file_fails(self) -> None:
        self.build()
        self.assertIn("plain_switches.py is missing. Run `python scripts/settings_list.py write`", self.problems())

    def test_a_name_that_is_not_snake_case_fails(self) -> None:
        for bad in ("SwitchA", "switch-a", "_switch_a", "switch__a", "1switch", "switch_"):
            with self.subTest(name=bad):
                self.build([{"name": bad, "fresh_install": "off", "why": "Bad name."}])
                self.assertIn(f'The name "{bad}" is not snake_case', self.problems())

    def test_a_name_on_the_list_twice_fails(self) -> None:
        self.build([TWO_SWITCHES[0], TWO_SWITCHES[0]])
        self.assertIn('The name "switch_a" is on the list twice.', self.problems())

    def test_a_starting_value_that_is_not_on_or_off_fails(self) -> None:
        self.build([{"name": "switch_a", "fresh_install": "maybe", "why": "Odd."}])
        self.assertIn('The row for "switch_a" says fresh_install is "maybe"; it must be "on" or "off".', self.problems())

    def test_a_row_with_no_reason_or_an_unknown_key_fails(self) -> None:
        self.build([{"name": "switch_a", "fresh_install": "off", "why": " "}])
        self.assertIn('The row for "switch_a" needs its reason in "why"', self.problems())
        self.build([{"name": "switch_a", "fresh_install": "off", "why": "Fine.", "extra": 1}])
        self.assertIn('The row for "switch_a" has extra, which the list does not use.', self.problems())

    def test_a_list_that_is_not_json_fails(self) -> None:
        self.build()
        (self.root / settings_list.LIST_REL).write_text("[{", encoding="utf-8")
        self.assertIn("scripts/settings_list.json is not valid JSON", self.problems())

    def test_files_with_windows_line_endings_fail_with_the_cure(self) -> None:
        self.build()
        self.write_files()
        for rel in (settings_list.PYTHON_OUT_REL, settings_list.TYPESCRIPT_OUT_REL):
            path = self.root / rel
            path.write_bytes(path.read_bytes().replace(b"\n", b"\r\n"))
        message = self.problems()
        for name in ("plain_switches.py", "plainSwitches.ts"):
            self.assertIn(f"{name} has Windows line endings (CRLF), and it must have Unix line endings (LF).", message)
        self.assertIn("Run `python scripts/settings_list.py write` to write it again.", message)
        self.assertIn("`text eol=lf`", message)
        self.assertNotIn("edited by hand", message)

    def test_writing_again_fixes_windows_line_endings(self) -> None:
        self.build()
        self.write_files()
        path = self.root / settings_list.PYTHON_OUT_REL
        path.write_bytes(path.read_bytes().replace(b"\n", b"\r\n"))
        self.write_files()
        self.assertEqual(settings_list.check(self.root), [])

    def defaults_bytes(self) -> bytes:
        return (self.root / settings_list.DEFAULTS_REL).read_bytes()

    def test_a_first_write_leaves_a_defaults_file_that_already_agrees_exactly_as_it_was(self) -> None:
        self.build()
        before = self.defaults_bytes()
        self.write_files()
        self.assertEqual(self.defaults_bytes(), before)

    def test_write_changes_only_the_switches_lines_and_adds_no_other_key(self) -> None:
        wrong = {**DEFAULTS, "switch_a": True}
        del wrong["switch_b"]
        self.build(defaults=wrong)
        self.write_files()
        after = json.loads(self.defaults_bytes())
        self.assertEqual(after, DEFAULTS)
        self.assertEqual(set(after) - set(wrong), {"switch_b"})

    def test_a_switch_turned_round_by_hand_in_the_defaults_file_is_named(self) -> None:
        self.build(defaults={**DEFAULTS, "switch_b": False})
        message = self.problems()
        self.assertIn("settings-defaults.json does not agree with the list.", message)
        self.assertIn('It has "switch_b" as false, but the list says it starts on.', message)

    def test_a_switch_with_no_line_in_the_defaults_file_is_named(self) -> None:
        without = {k: v for k, v in DEFAULTS.items() if k != "switch_a"}
        self.build(defaults=without)
        self.assertIn('It has no line for "switch_a", which starts off.', self.problems())

    def test_a_defaults_file_not_in_the_form_the_script_writes_fails(self) -> None:
        self.build(defaults=json.dumps(DEFAULTS))
        self.assertIn("It is not in the form the script writes: two-space indent, keys in order.", self.problems())

    def test_the_defaults_file_may_have_windows_line_endings_and_keeps_them(self) -> None:
        self.build()
        path = self.root / settings_list.DEFAULTS_REL
        path.write_bytes(path.read_bytes().replace(b"\n", b"\r\n"))
        crlf = path.read_bytes()
        self.assertEqual([p for p in settings_list.check(self.root) if "defaults" in p], [])
        self.write_files()
        self.assertEqual(path.read_bytes(), crlf)

    def test_a_missing_or_broken_defaults_file_fails_and_nothing_is_written(self) -> None:
        self.build()
        path = self.root / settings_list.DEFAULTS_REL
        path.write_text("{", encoding="utf-8")
        self.assertIn("settings-defaults.json is not valid JSON", self.problems())
        refused = settings_list.write(self.root)
        self.assertEqual(len(refused), 1)
        self.assertIn("settings-defaults.json is not valid JSON", refused[0])
        self.assertFalse((self.root / settings_list.PYTHON_OUT_REL).exists())
        path.unlink()
        self.assertIn("settings-defaults.json is missing.", self.problems())

    def test_a_name_written_only_where_it_is_harmless_is_not_reported(self) -> None:
        # A dict elsewhere in the back end and a type line before the screen's table name the switch,
        # but neither is a rule, so the check must stay quiet.
        self.build(
            back_end_rules='OTHER = {"switch_a": 1}\n_SIMPLE_FIELDS = {"some_choice": 1}\n\ndef sanitize_settings():\n    return {}\n',
            screen_rules="type T = {\n  switch_a: boolean;\n};\nconst SIMPLE_FIELDS = {\n  some_choice: 1,\n};\n",
        )
        self.write_files()
        self.assertEqual(settings_list.check(self.root), [])

    def test_a_rule_written_in_the_special_rules_is_reported(self) -> None:
        self.build(
            back_end_rules='_SIMPLE_FIELDS = {}\n\ndef sanitize_settings():\n    out = {}\n    out.update({"switch_a": 1})\n    return out\n',
            screen_rules="const SIMPLE_FIELDS = {};\nfunction normalizeSettings() {\n  return {\n    switch_b: 1,\n  };\n}\n",
        )
        message = self.problems()
        self.assertIn('"switch_a" is on the list and also has a rule of its own on the back end', message)
        self.assertIn('"switch_b" is on the list and also has a rule of its own on the screen', message)

    def test_every_listed_switch_reads_the_plain_rule_through_the_real_clean_up(self) -> None:
        """Whatever shape a rule of its own is written in, a listed switch must still get the plain rule:
        off unless saved as exactly True, or on unless saved as exactly False."""
        self.assertTrue(PLAIN_SWITCHES)
        for name, on_for_fresh_install in PLAIN_SWITCHES.items():
            for saved in SAVED_VALUES:
                with self.subTest(setting=name, saved="(no value)" if saved is NO_VALUE else saved):
                    data = {} if saved is NO_VALUE else {name: saved}
                    got = sanitize_settings(data, **SANITIZE_ARGS)[name]
                    plain = (saved is not False) if on_for_fresh_install else (saved is True)
                    self.assertIs(got, plain, f'"{name}" must read the plain rule, but did not for {saved!r}')

    def test_the_command_line_needs_exactly_one_of_write_and_check(self) -> None:
        for argv in ([], ["write", "--check"]):
            with self.subTest(argv=argv), contextlib.redirect_stderr(io.StringIO()):
                with self.assertRaises(SystemExit) as caught:
                    settings_list.main(argv)
                self.assertEqual(caught.exception.code, 2)

    def test_check_json_reports_the_state_of_this_repo(self) -> None:
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = settings_list.main(["--check", "--json"])
        report = json.loads(out.getvalue())
        self.assertEqual(report, {"ok": True, "problems": []})
        self.assertEqual(code, 0)

    def test_the_two_written_files_of_this_repo_import_nothing(self) -> None:
        python_file = ROOT / settings_list.PYTHON_OUT_REL
        imports = [n for n in ast.walk(ast.parse(python_file.read_text(encoding="utf-8"))) if isinstance(n, (ast.Import, ast.ImportFrom))]
        self.assertEqual(imports, [], "plain_switches.py is imported by settings_service.py, so it must import nothing")
        screen_text = (ROOT / settings_list.TYPESCRIPT_OUT_REL).read_text(encoding="utf-8")
        self.assertIsNone(re.search(r"^\s*import\b", screen_text, re.M), "plainSwitches.ts must import nothing")

    def test_this_repos_files_have_unix_line_endings_where_the_check_needs_them(self) -> None:
        # Set by .gitattributes; a fresh Windows checkout must not turn these into CRLF.
        for rel in (settings_list.LIST_REL, settings_list.PYTHON_OUT_REL, settings_list.TYPESCRIPT_OUT_REL):
            with self.subTest(file=rel):
                self.assertNotIn(b"\r", (ROOT / rel).read_bytes())


if __name__ == "__main__":
    unittest.main()
