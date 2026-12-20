"""Title: Tests of scripts/test_names.py (the counted list of test names)

Purpose: The tool exists so that merging or splitting test files cannot quietly run fewer tests.
    These tests check each way it could fail to notice: a repeated name that drops to one, a file
    that only changed its name, a test module that fails to import, an expected change that did
    not happen, and a vitest run that could not collect a file. They use small fixtures in a
    temporary folder and a stand-in for vitest; no real test set is listed or run.
Used for: scripts/test_names.py, and the ratchet number in scripts/ratchet.py that counts test names written
    twice in tests/ (the last class here).
Solves: A comparison that only passes when nothing is wrong proves nothing; each guard here has a
    test that would fail if the guard were removed (checked by breaking it on purpose).
Does not: Run vitest (the screen side is tested through a stand-in runner) or list the repo's own tests.
"""

from __future__ import annotations

import contextlib
import io
import json
import sys
import tempfile
import textwrap
import unittest
from pathlib import Path

from script_loader import load_script

tn = load_script("test_names", "test_names_under_test")


def write(path: Path, text: str) -> Path:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(textwrap.dedent(text).lstrip("\n"), encoding="utf-8", newline="\n")
    return path


def run_main(*argv: str) -> tuple[int, str, str]:
    out, err = io.StringIO(), io.StringIO()
    with contextlib.redirect_stdout(out), contextlib.redirect_stderr(err):
        code = tn.main(list(argv))
    return code, out.getvalue(), err.getvalue()


class TempDirCase(unittest.TestCase):
    def setUp(self):
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.tmp = Path(self._tmp.name)

    def lists(self, name: str, screen: list[str] | None = None, python: list[str] | None = None) -> Path:
        folder = self.tmp / name
        folder.mkdir()
        if screen is not None:
            write(folder / "screen.txt", "\n".join(screen) + "\n")
        if python is not None:
            write(folder / "python.txt", "\n".join(python) + "\n")
        return folder


class CompareScreenTests(TempDirCase):
    def test_a_dropped_copy_of_a_repeated_name_is_caught_and_called_a_fewer_copy(self):
        before = self.lists("b", screen=["src/a.test.ts > Walk > Down holds", "src/a.test.ts > Walk > Down holds", "src/a.test.ts > Walk > Up"])
        after = self.lists("a", screen=["src/a.test.ts > Walk > Down holds", "src/a.test.ts > Walk > Up"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("COUNT CHANGED", out)
        self.assertIn("1 copy fewer of the same name", out)
        self.assertIn("before 3, after 2", out)

    def test_two_fewer_copies_are_named_as_two(self):
        before = self.lists("b", screen=["f.test.ts > t"] * 4)
        after = self.lists("a", screen=["f.test.ts > t"] * 2)
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("2 copies fewer of the same name", out)

    def test_a_whole_name_that_went_and_one_that_came_are_listed(self):
        before = self.lists("b", screen=["f.test.ts > old name", "f.test.ts > kept"])
        after = self.lists("a", screen=["f.test.ts > new name", "f.test.ts > kept"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("- old name", out)
        self.assertIn("+ new name", out)

    def test_a_test_moved_to_a_merged_file_passes_but_strict_refuses_it(self):
        before = self.lists("b", screen=["src/a.test.ts > A > one", "src/b.test.ts > B > two"])
        after = self.lists("a", screen=["src/merged.test.ts > A > one", "src/merged.test.ts > B > two"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 0, out)
        self.assertIn("OK", out)
        code, out, _ = run_main("compare", str(before), str(after), "--strict")
        self.assertEqual(code, 1)
        self.assertIn("--strict", out)

    def test_a_file_renamed_with_nothing_else_changed_passes(self):
        before = self.lists("b", screen=["src/old.test.tsx > S > t1", "src/old.test.tsx > S > t2"])
        after = self.lists("a", screen=["src/new.test.tsx > S > t1", "src/new.test.tsx > S > t2"])
        self.assertEqual(run_main("compare", str(before), str(after))[0], 0)

    def test_identical_lists_pass_strict_too(self):
        lines = ["src/a.test.ts > S > t", "src/a.test.ts > S > t"]
        before, after = self.lists("b", screen=lines), self.lists("a", screen=lines)
        self.assertEqual(run_main("compare", str(before), str(after), "--strict")[0], 0)

    def test_the_same_name_in_two_files_counts_twice_so_merging_into_one_copy_is_caught(self):
        before = self.lists("b", screen=["src/a.test.ts > S > shared name", "src/b.test.ts > S > shared name"])
        after = self.lists("a", screen=["src/m.test.ts > S > shared name"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("1 copy fewer", out)


class CompareGuardTests(TempDirCase):
    def test_two_empty_lists_are_a_tool_error_not_identical(self):
        before, after = self.lists("b", screen=[]), self.lists("a", screen=[])
        write(before / "screen.txt", "")
        write(after / "screen.txt", "")
        code, out, err = run_main("compare", str(before), str(after))
        self.assertEqual(code, 2)
        self.assertIn("both lists are empty, nothing was compared", err)
        self.assertNotIn("identical", out)

    def test_a_list_that_emptied_is_still_a_difference_not_an_error(self):
        before = self.lists("b", screen=["f.test.ts > t"])
        after = self.lists("a", screen=[])
        write(after / "screen.txt", "")
        self.assertEqual(run_main("compare", str(before), str(after))[0], 1)

    def test_a_name_lost_on_the_screen_side_is_not_cancelled_by_the_same_name_gained_on_the_back_end_side(self):
        before = self.lists("b", screen=["f.test.ts > X", "f.test.ts > keep"], python=["test_a.T.test_k"])
        after = self.lists("a", screen=["f.test.ts > keep"], python=["test_a.T.test_k", "test_a.T.X"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1, out)
        self.assertIn("(screen): 'X' (-1 copies)", out)
        self.assertIn("(python): 'X' (+1 copies)", out)

    def test_an_allowed_loss_on_one_side_does_not_excuse_a_gain_of_the_same_name_on_the_other(self):
        before = self.lists("b", screen=["f.test.ts > X", "f.test.ts > keep"], python=["test_a.T.test_k"])
        after = self.lists("a", screen=["f.test.ts > keep"], python=["test_a.T.test_k", "test_a.T.X"])
        allow = write(self.tmp / "allow.txt", "- X\n")
        code, out, _ = run_main("compare", str(before), str(after), "--allow", str(allow))
        self.assertEqual(code, 1, out)
        self.assertIn("on the python side is +1", out)

    def test_a_skip_mark_added_to_a_back_end_test_shows_as_a_change(self):
        before = self.lists("b", python=["test_a.T.test_x", "test_a.T.test_y"])
        after = self.lists("a", python=["test_a.T.test_x [skip]", "test_a.T.test_y"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("- test_x\n", out)
        self.assertIn("+ test_x [skip]", out)


class CompareAllowTests(TempDirCase):
    def setUp(self):
        super().setUp()
        self.before = self.lists("b", screen=["f.test.ts > keep", "f.test.ts > old", "f.test.ts > dup", "f.test.ts > dup"])

    def allow(self, text: str) -> Path:
        return write(self.tmp / "allow.txt", text)

    def test_the_expected_change_makes_the_run_pass(self):
        after = self.lists("a", screen=["g.test.ts > keep", "g.test.ts > new", "g.test.ts > dup", "g.test.ts > dup"])
        allow = self.allow("# renamed\n- old\n+ new\n")
        code, out, _ = run_main("compare", str(self.before), str(after), "--allow", str(allow))
        self.assertEqual(code, 0, out)
        self.assertIn("exactly as --allow expected", out)

    def test_an_expected_change_that_did_not_happen_fails(self):
        after = self.lists("a", screen=["g.test.ts > keep", "g.test.ts > old", "g.test.ts > dup", "g.test.ts > dup"])
        allow = self.allow("- old\n")
        code, out, _ = run_main("compare", str(self.before), str(after), "--allow", str(allow))
        self.assertEqual(code, 1)
        self.assertIn("did not happen", out)

    def test_a_change_the_allow_file_does_not_list_still_fails(self):
        after = self.lists("a", screen=["g.test.ts > keep", "g.test.ts > dup", "g.test.ts > dup"])
        code, out, _ = run_main("compare", str(self.before), str(after), "--allow", str(self.allow("# nothing expected\n")))
        self.assertEqual(code, 1)
        self.assertIn("does not list", out)

    def test_a_copy_dropped_beyond_what_was_allowed_fails(self):
        after = self.lists("a", screen=["g.test.ts > keep", "g.test.ts > old", "g.test.ts > dup"])
        allow = self.allow("- dup\n")
        code, out, _ = run_main("compare", str(self.before), str(after), "--allow", str(allow))
        self.assertEqual(code, 0, out)  # one copy of dup went, one was allowed
        after2 = self.lists("a2", screen=["g.test.ts > keep", "g.test.ts > old"])
        code, out, _ = run_main("compare", str(self.before), str(after2), "--allow", str(allow))
        self.assertEqual(code, 1)
        self.assertIn("--allow said -1 for 'dup' but the real change on the screen side is -2", out)

    def test_a_badly_written_allow_line_is_a_tool_error_not_a_pass(self):
        after = self.lists("a", screen=["f.test.ts > keep", "f.test.ts > old", "f.test.ts > dup", "f.test.ts > dup"])
        code, _, err = run_main("compare", str(self.before), str(after), "--allow", str(self.allow("old\n")))
        self.assertEqual(code, 2)
        self.assertIn("allow.txt:1", err)


class CompareShapeTests(TempDirCase):
    def test_python_lists_drop_the_module_and_class_when_comparing_names(self):
        before = self.lists("b", python=["test_a.OneTests.test_x", "test_a.OneTests.test_y"])
        after = self.lists("a", python=["test_merged.AllTests.test_x", "test_merged.AllTests.test_y"])
        self.assertEqual(run_main("compare", str(before), str(after))[0], 0)
        self.assertEqual(run_main("compare", str(before), str(after), "--strict")[0], 1)

    def test_a_python_test_that_vanished_is_caught(self):
        before = self.lists("b", python=["test_a.T.test_x", "test_a.T.test_y"])
        after = self.lists("a", python=["test_a.T.test_x"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("- test_y", out)

    def test_two_files_can_be_compared_and_the_kind_is_guessed(self):
        b = write(self.tmp / "one.txt", "src/a.test.ts > S > t\n")
        a = write(self.tmp / "two.txt", "src/b.test.ts > S > t\n")
        self.assertEqual(run_main("compare", str(b), str(a))[0], 0)

    def test_a_side_in_only_one_folder_is_an_error_not_a_silent_skip(self):
        before = self.lists("b", screen=["f.test.ts > t"], python=["test_a.T.test_x"])
        after = self.lists("a", screen=["f.test.ts > t"])
        code, _, err = run_main("compare", str(before), str(after))
        self.assertEqual(code, 2)
        self.assertIn("python.txt", err)

    def test_a_folder_against_a_file_is_an_error(self):
        folder = self.lists("b", screen=["f.test.ts > t"])
        single = write(self.tmp / "x.txt", "f.test.ts > t\n")
        self.assertEqual(run_main("compare", str(folder), str(single))[0], 2)

    def test_both_sides_are_compared_when_both_exist(self):
        before = self.lists("b", screen=["f.test.ts > t"], python=["test_a.T.test_x"])
        after = self.lists("a", screen=["f.test.ts > t"], python=["test_a.T.test_x", "test_a.T.test_z"])
        code, out, _ = run_main("compare", str(before), str(after))
        self.assertEqual(code, 1)
        self.assertIn("== screen ==", out)
        self.assertIn("== python ==", out)
        self.assertIn("+ test_z", out)


class PythonListingTests(TempDirCase):
    def setUp(self):
        super().setUp()
        self.tests_dir = self.tmp / "tests"
        write(self.tests_dir / "test_names_fx_good.py", """
            import unittest

            class FirstTests(unittest.TestCase):
                def test_one(self):
                    self.fail("must never run")

                def test_two(self):
                    self.fail("must never run")

            class SecondTests(unittest.TestCase):
                def test_one(self):
                    self.fail("must never run")
        """)

    def test_every_test_is_listed_as_module_class_name_and_none_is_run(self):
        lines, warnings = tn.python_test_names(self.tests_dir)
        self.assertEqual(lines, [
            "test_names_fx_good.FirstTests.test_one",
            "test_names_fx_good.FirstTests.test_two",
            "test_names_fx_good.SecondTests.test_one",
        ])
        self.assertEqual(warnings, [])

    def test_a_module_that_fails_to_import_stops_the_tool_and_is_named(self):
        write(self.tests_dir / "test_names_fx_broken.py", "import a_module_that_does_not_exist_anywhere\n")
        with self.assertRaises(tn.ToolError) as ctx:
            tn.python_test_names(self.tests_dir)
        message = str(ctx.exception)
        self.assertIn("test_names_fx_broken", message)
        self.assertIn("a_module_that_does_not_exist_anywhere", message)

    def test_a_broken_module_is_an_error_also_when_only_named_files_are_listed(self):
        write(self.tests_dir / "test_names_fx_broken.py", "raise RuntimeError('boom at import')\n")
        with self.assertRaises(tn.ToolError) as ctx:
            tn.python_test_names(self.tests_dir, ["test_names_fx_broken.py"])
        self.assertIn("boom at import", str(ctx.exception))

    def test_only_the_named_files_are_listed(self):
        write(self.tests_dir / "test_names_fx_other.py", """
            import unittest

            class OtherTests(unittest.TestCase):
                def test_other(self):
                    pass
        """)
        lines, _ = tn.python_test_names(self.tests_dir, ["test_names_fx_other.py"])
        self.assertEqual(lines, ["test_names_fx_other.OtherTests.test_other"])

    def test_a_test_method_written_twice_in_a_class_is_listed_once(self):
        # This is the quiet loss the ratchet's "written twice" number exists to catch.
        write(self.tests_dir / "test_names_fx_twice.py", """
            import unittest

            class TwiceTests(unittest.TestCase):
                def test_same(self):
                    pass

                def test_same(self):
                    pass
        """)
        lines, _ = tn.python_test_names(self.tests_dir, ["test_names_fx_twice.py"])
        self.assertEqual(lines, ["test_names_fx_twice.TwiceTests.test_same"])

    def test_a_method_with_a_skip_mark_stays_listed_with_the_mark_after_its_name(self):
        write(self.tests_dir / "test_names_fx_skips.py", """
            import unittest

            class MethodTests(unittest.TestCase):
                @unittest.skip("not now")
                def test_marked(self): pass

                @unittest.skipIf(True, "yes")
                def test_marked_if(self): pass

                @unittest.skipIf(False, "no")
                def test_not_marked_if(self): pass

                def test_plain(self): pass

                def test_skips_while_running(self):
                    self.skipTest("decided at run time; cannot be seen")
        """)
        lines, _ = tn.python_test_names(self.tests_dir, ["test_names_fx_skips.py"])
        self.assertEqual(lines, [
            "test_names_fx_skips.MethodTests.test_marked [skip]",
            "test_names_fx_skips.MethodTests.test_marked_if [skip]",
            "test_names_fx_skips.MethodTests.test_not_marked_if",
            "test_names_fx_skips.MethodTests.test_plain",
            "test_names_fx_skips.MethodTests.test_skips_while_running",
        ])

    def test_every_test_of_a_class_with_a_skip_mark_carries_the_mark(self):
        write(self.tests_dir / "test_names_fx_classskip.py", """
            import unittest

            @unittest.skip("whole class")
            class OffTests(unittest.TestCase):
                def test_a(self): pass
                def test_b(self): pass

            class OnTests(unittest.TestCase):
                def test_c(self): pass
        """)
        lines, _ = tn.python_test_names(self.tests_dir, ["test_names_fx_classskip.py"])
        self.assertEqual(lines, [
            "test_names_fx_classskip.OffTests.test_a [skip]",
            "test_names_fx_classskip.OffTests.test_b [skip]",
            "test_names_fx_classskip.OnTests.test_c",
        ])

    def test_loading_leaves_no_fixture_module_behind(self):
        tn.python_test_names(self.tests_dir)
        self.assertNotIn("test_names_fx_good", sys.modules)
        self.assertNotIn(str(self.tests_dir.resolve()), sys.path)

    def test_a_module_with_no_tests_gets_a_warning_not_a_failure(self):
        write(self.tests_dir / "test_names_fx_empty.py", "X = 1\n")
        lines, warnings = tn.python_test_names(self.tests_dir, ["test_names_fx_empty.py"])
        self.assertEqual(lines, [])
        self.assertTrue(any("test_names_fx_empty" in w for w in warnings))


def fake_runner(entries=None, code=0, text="", raw=None):
    """A stand-in for `vitest list`: writes the given entries (or raw text) to the --json path."""

    def runner(root, json_path, filters):
        runner.filters = filters
        Path(json_path).write_text(raw if raw is not None else json.dumps(entries or []), encoding="utf-8")
        return code, text

    runner.filters = None
    return runner


class ScreenListingTests(TempDirCase):
    def setUp(self):
        super().setUp()
        self.root = self.tmp / "repo"
        for rel in ("src/a.test.ts", "src/b.test.tsx"):
            write(self.root / rel, "// test file\n")
        self.work = self.tmp / "work"

    def entry(self, rel: str, name: str) -> dict:
        return {"name": name, "file": str(self.root / rel).replace("\\", "/")}

    def listing(self, runner, files=None):
        return tn.screen_test_names(self.root, files, runner, self.work)

    def test_repeated_names_stay_repeated_and_each_line_carries_its_file(self):
        runner = fake_runner([
            self.entry("src/a.test.ts", "Walk > holds"),
            self.entry("src/a.test.ts", "Walk > holds"),
            self.entry("src/b.test.tsx", "Other > goes"),
        ])
        lines, warnings = self.listing(runner)
        self.assertEqual(lines, [
            "src/a.test.ts > Walk > holds",
            "src/a.test.ts > Walk > holds",
            "src/b.test.tsx > Other > goes",
        ])
        self.assertEqual(warnings, [])

    def test_vitest_failing_to_collect_a_file_is_an_error_naming_the_file(self):
        runner = fake_runner(code=1, text="FAIL src/b.test.tsx [ src/b.test.tsx ]\nError: boom at import\n")
        with self.assertRaises(tn.ToolError) as ctx:
            self.listing(runner)
        self.assertIn("src/b.test.tsx", str(ctx.exception))
        self.assertIn("boom at import", str(ctx.exception))

    def test_an_empty_answer_is_not_read_as_zero_tests(self):
        with self.assertRaises(tn.ToolError):
            self.listing(fake_runner(raw=""))

    def test_a_file_that_lists_nothing_gets_a_warning_naming_it(self):
        runner = fake_runner([self.entry("src/a.test.ts", "Walk > holds")])
        lines, warnings = self.listing(runner)
        self.assertEqual(len(lines), 1)
        self.assertEqual(len(warnings), 1)
        self.assertIn("src/b.test.tsx", warnings[0])

    def test_a_substring_match_on_another_file_is_cut_away(self):
        # vitest's filters are substrings: asking for src/a.test.ts would also list src/a.test.tsx.
        write(self.root / "src/a.test.tsx", "// a second file\n")
        runner = fake_runner([
            self.entry("src/a.test.ts", "mine"),
            self.entry("src/a.test.tsx", "not asked for"),
        ])
        lines, _ = self.listing(runner, ["src/a.test.ts"])
        self.assertEqual(lines, ["src/a.test.ts > mine"])
        self.assertEqual(runner.filters, ["src/a.test.ts"])

    def test_the_temporary_list_file_is_removed(self):
        self.listing(fake_runner([self.entry("src/a.test.ts", "t")]))
        self.assertEqual(list(self.work.iterdir()), [])

    def test_the_real_runner_always_uses_the_equals_form_of_json(self):
        # `--json <path>` would take the next word as the output file and overwrite a test file.
        import subprocess
        from unittest import mock

        seen = {}

        def fake_run(cmd, **kwargs):
            seen["cmd"] = cmd
            return subprocess.CompletedProcess(cmd, 0, "", "")

        with mock.patch.object(tn.subprocess, "run", fake_run), mock.patch.object(tn.shutil, "which", lambda _n: "node"):
            vitest = self.root / "node_modules" / "vitest" / "vitest.mjs"
            write(vitest, "// stand-in\n")
            tn.run_vitest_list(self.root, self.tmp / "out.json", ["src/a.test.ts"])
        cmd = seen["cmd"]
        json_args = [c for c in cmd if c.startswith("--json")]
        self.assertEqual(len(json_args), 1)
        self.assertTrue(json_args[0].startswith("--json="))
        self.assertIn("--maxWorkers=2", cmd)
        self.assertEqual(cmd[-1], "src/a.test.ts")


class WriteTests(TempDirCase):
    def test_nothing_is_written_when_one_side_fails(self):
        from unittest import mock

        out_dir = self.tmp / "out"
        with mock.patch.object(tn, "screen_test_names", return_value=(["src/a.test.ts > t"], [])), \
             mock.patch.object(tn, "python_test_names", side_effect=tn.ToolError("test_broken: ImportError: nope")), \
             mock.patch.object(tn, "prepare_python_path", lambda _root: None):
            with self.assertRaises(tn.ToolError) as ctx:
                tn.write_lists(self.tmp, out_dir, ["screen", "python"], None)
        self.assertIn("test_broken", str(ctx.exception))
        self.assertFalse(out_dir.exists())

    def test_a_written_list_is_sorted_and_keeps_repeats(self):
        from unittest import mock

        out_dir = self.tmp / "out"
        with mock.patch.object(tn, "python_test_names", return_value=(["test_a.T.test_b", "test_a.T.test_b", "test_a.T.test_c"], [])), \
             mock.patch.object(tn, "prepare_python_path", lambda _root: None):
            tn.write_lists(self.tmp, out_dir, ["python"], None)
        self.assertEqual((out_dir / "python.txt").read_text(encoding="utf-8"),
                         "test_a.T.test_b\ntest_a.T.test_b\ntest_a.T.test_c\n")

    def test_files_of_the_wrong_kind_or_missing_are_refused(self):
        stray = write(self.tmp / "repo" / "notes.txt", "x\n")
        with self.assertRaises(tn.ToolError) as ctx:
            tn.split_requested_files(self.tmp / "repo", [str(stray), str(self.tmp / "repo" / "src" / "gone.test.ts")])
        self.assertIn("not a test file", str(ctx.exception))
        self.assertIn("no such file", str(ctx.exception))

    def test_files_are_sorted_into_the_two_sides(self):
        root = self.tmp / "repo"
        s = write(root / "src" / "x" / "a.test.tsx", "//\n")
        p = write(root / "tests" / "test_q.py", "#\n")
        split = tn.split_requested_files(root, [str(s), str(p)])
        self.assertEqual(split, {"screen": ["src/x/a.test.tsx"], "python": ["tests/test_q.py"]})


class TestNamesWrittenTwiceInRatchetTests(TempDirCase):
    """The ratchet's "written twice" number also looks in tests/, where a repeated test method silently never runs."""

    def setUp(self):
        super().setUp()
        self.ratchet = load_script("ratchet", "ratchet_under_test")
        from unittest import mock

        patcher = mock.patch.object(self.ratchet, "ROOT", self.tmp)
        patcher.start()
        self.addCleanup(patcher.stop)
        self.tests_dir = self.tmp / "tests"

    def test_a_clean_tests_folder_measures_zero(self):
        write(self.tests_dir / "test_ok.py", """
            import unittest

            class OneTests(unittest.TestCase):
                def test_a(self): pass
                def test_b(self): pass

            class TwoTests(unittest.TestCase):
                def test_a(self): pass
        """)
        self.assertEqual(self.ratchet.metric_be_test_names_defined_twice(), (0, None))

    def test_a_test_method_written_twice_in_one_class_is_counted(self):
        write(self.tests_dir / "test_twice.py", """
            import unittest

            class OneTests(unittest.TestCase):
                def test_a(self): pass
                def test_a(self): pass
                def test_a(self): pass
        """)
        self.assertEqual(self.ratchet.metric_be_test_names_defined_twice(), (2, None))

    def test_a_test_class_written_twice_in_one_file_is_counted(self):
        write(self.tests_dir / "test_twice_class.py", """
            import unittest

            class SameTests(unittest.TestCase):
                def test_a(self): pass

            class SameTests(unittest.TestCase):
                def test_b(self): pass
        """)
        self.assertEqual(self.ratchet.metric_be_test_names_defined_twice(), (1, None))

    def test_helpers_in_a_subfolder_of_tests_are_looked_at_too(self):
        write(self.tests_dir / "support" / "helper.py", "def make(): pass\n\ndef make(): pass\n")
        self.assertEqual(self.ratchet.metric_be_test_names_defined_twice(), (1, None))

    def test_the_app_number_does_not_look_in_tests(self):
        write(self.tests_dir / "test_twice.py", "def f(): pass\n\ndef f(): pass\n")
        write(self.tmp / "main.py", "def g(): pass\n")
        self.assertEqual(self.ratchet.metric_be_names_defined_twice(), (0, None))

    def test_the_number_is_registered_and_has_a_ceiling_of_zero_in_ratchet_json(self):
        self.assertIn("be_test_names_defined_twice", self.ratchet.MEASURERS)
        data = json.loads((Path(__file__).resolve().parent.parent / "scripts" / "ratchet.json").read_text(encoding="utf-8"))
        entry = data["be_test_names_defined_twice"]
        self.assertEqual(entry["best"], 0)
        self.assertEqual(entry["direction"], "lower_is_better")


if __name__ == "__main__":
    unittest.main()
