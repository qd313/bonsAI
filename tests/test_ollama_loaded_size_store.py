"""The saved loaded sizes (plan 111, lane MG): a small file that never raises and never says a wrong number.

Used for: ollama_loaded_size_store.py. A missing, broken, hostile, huge or wrong-version file reads as nothing saved;
a write that is stopped half way leaves the old file whole; "Clear all data" removes the file.
"""

from __future__ import annotations

import json
import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()

from backend.ollama import ollama_loaded_size_store as store  # noqa: E402
from backend.settings.plugin_data_reset import wipe_settings_dir_contents  # noqa: E402

NAME = "qwen3:1.7b"
INSTALLED = 1_359_293_444


class _Folder(unittest.TestCase):
    def setUp(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self._tmp.cleanup)
        self.folder = self._tmp.name
        self.path = os.path.join(self.folder, store.STORE_FILENAME)

    def _write_document(self, sizes: object, version: object = 1) -> None:
        Path(self.path).write_text(json.dumps({"version": version, "sizes": sizes}), encoding="utf-8")


class ReadTests(_Folder):
    def test_what_was_written_reads_back(self) -> None:
        self.assertTrue(store.write_sizes(self.folder, {NAME: (INSTALLED, 5106)}))
        self.assertEqual(store.read_sizes(self.folder), {NAME: (INSTALLED, 5106)})

    def test_a_missing_file_or_folder_reads_as_nothing(self) -> None:
        self.assertEqual(store.read_sizes(self.folder), {})
        self.assertEqual(store.read_sizes(os.path.join(self.folder, "nope")), {})
        self.assertEqual(store.read_sizes(""), {})

    def test_damaged_files_read_as_nothing(self) -> None:
        for raw in (b"", b"{", b"\xff\xfe", b"null", b"[1]", b'{"version": 1}', b'{"version": 1, "sizes": []}', b"[" * 9000):
            Path(self.path).write_bytes(raw)
            self.assertEqual(store.read_sizes(self.folder), {}, raw[:12])

    def test_another_version_reads_as_nothing(self) -> None:
        self._write_document({NAME: {"installed_bytes": INSTALLED, "loaded_mb": 5106}}, version=2)
        self.assertEqual(store.read_sizes(self.folder), {})

    def test_a_file_over_the_cap_reads_as_nothing(self) -> None:
        document = json.dumps({"version": 1, "sizes": {NAME: {"installed_bytes": INSTALLED, "loaded_mb": 5106}}})
        Path(self.path).write_text(document + " " * store.MAX_FILE_BYTES, encoding="utf-8")
        self.assertEqual(store.read_sizes(self.folder), {})

    def test_a_folder_in_the_files_place_reads_as_nothing(self) -> None:
        os.mkdir(self.path)
        self.assertEqual(store.read_sizes(self.folder), {})

    def test_a_link_in_the_files_place_is_not_followed(self) -> None:
        target = os.path.join(self.folder, "elsewhere.json")
        self._write_document({NAME: {"installed_bytes": INSTALLED, "loaded_mb": 5106}})
        os.rename(self.path, target)
        try:
            os.symlink(target, self.path)
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make a link")
        self.assertEqual(store.read_sizes(self.folder), {})

    def test_each_wrong_entry_is_left_out_and_the_good_one_kept(self) -> None:
        good = {"installed_bytes": INSTALLED, "loaded_mb": 5106}
        self._write_document(
            {
                NAME: good,
                "zero": {"installed_bytes": INSTALLED, "loaded_mb": 0},
                "negative": {"installed_bytes": INSTALLED, "loaded_mb": -5},
                "words": {"installed_bytes": INSTALLED, "loaded_mb": "5106"},
                "truth": {"installed_bytes": True, "loaded_mb": True},
                "fraction": {"installed_bytes": INSTALLED, "loaded_mb": 5106.5},
                "no_installed": {"loaded_mb": 5106},
                "huge": {"installed_bytes": INSTALLED, "loaded_mb": 10**12},
                "too_many_times_installed": {"installed_bytes": INSTALLED, "loaded_mb": 40000},
                "over_16_gb": {"installed_bytes": 4_336_358_185, "loaded_mb": 20000},
                "a" * 500: good,
                "row_is_a_number": 5,
            }
        )
        self.assertEqual(store.read_sizes(self.folder), {NAME: (INSTALLED, 5106)})

    def test_only_the_first_entries_up_to_the_cap_are_kept(self) -> None:
        row = {"installed_bytes": INSTALLED, "loaded_mb": 5106}
        self._write_document({f"m{i}": row for i in range(store.MAX_ENTRIES + 20)})
        self.assertEqual(len(store.read_sizes(self.folder)), store.MAX_ENTRIES)


class WriteTests(_Folder):
    def test_a_write_makes_the_folder_and_leaves_no_temporary_file(self) -> None:
        inner = os.path.join(self.folder, "new")
        self.assertTrue(store.write_sizes(inner, {NAME: (INSTALLED, 5106)}))
        self.assertEqual(os.listdir(inner), [store.STORE_FILENAME])

    def test_a_write_stopped_half_way_leaves_the_old_file_whole(self) -> None:
        store.write_sizes(self.folder, {NAME: (INSTALLED, 5106)})
        before = Path(self.path).read_bytes()

        def stopped(document: object, out: object, **_k: object) -> None:
            out.write('{"version": 1, "siz')  # type: ignore[attr-defined]
            raise OSError("the plugin was stopped")

        with patch.object(store.json, "dump", side_effect=stopped):
            self.assertFalse(store.write_sizes(self.folder, {NAME: (INSTALLED, 9999)}))
        self.assertEqual(Path(self.path).read_bytes(), before)
        self.assertEqual(os.listdir(self.folder), [store.STORE_FILENAME])

    def test_a_failed_swap_into_place_leaves_the_old_file_and_no_temporary_file(self) -> None:
        store.write_sizes(self.folder, {NAME: (INSTALLED, 5106)})
        with patch.object(store.os, "replace", side_effect=OSError("disk full")):
            self.assertFalse(store.write_sizes(self.folder, {NAME: (INSTALLED, 9999)}))
        self.assertEqual(store.read_sizes(self.folder), {NAME: (INSTALLED, 5106)})
        self.assertEqual(os.listdir(self.folder), [store.STORE_FILENAME])

    def test_the_file_is_flushed_to_disk_before_it_replaces_the_old_one(self) -> None:
        order: list[str] = []
        real_fsync, real_replace = os.fsync, os.replace
        with patch.object(store.os, "fsync", side_effect=lambda fd: (order.append("fsync"), real_fsync(fd))[1]), patch.object(
            store.os, "replace", side_effect=lambda a, b: (order.append("replace"), real_replace(a, b))[1]
        ):
            store.write_sizes(self.folder, {NAME: (INSTALLED, 5106)})
        self.assertEqual(order, ["fsync", "replace"])

    def test_a_write_saves_only_good_entries_and_the_newest_up_to_the_cap(self) -> None:
        sizes = {f"m{i}": (INSTALLED, 5106) for i in range(store.MAX_ENTRIES + 5)}
        sizes["bad"] = (INSTALLED, 10**12)
        store.write_sizes(self.folder, sizes)
        found = store.read_sizes(self.folder)
        self.assertEqual(len(found), store.MAX_ENTRIES)
        self.assertNotIn("bad", found)
        self.assertIn(f"m{store.MAX_ENTRIES + 4}", found)

    def test_a_write_to_no_folder_does_nothing(self) -> None:
        self.assertFalse(store.write_sizes("", {NAME: (INSTALLED, 5106)}))

    def test_clear_all_data_removes_the_file(self) -> None:
        """Clear all data empties the whole settings folder (plugin_data_reset.wipe_settings_dir_contents)."""
        store.write_sizes(self.folder, {NAME: (INSTALLED, 5106)})
        logger = type("Log", (), {"warning": staticmethod(lambda *a, **k: None)})()
        wipe_settings_dir_contents(self.folder, logger)
        self.assertFalse(os.path.exists(self.path))
        self.assertEqual(store.read_sizes(self.folder), {})


if __name__ == "__main__":
    sys.exit(unittest.main())
