"""Title: Small hardening of the voice engine's checks that the security reads of plan 107's lanes V1 and V2 asked for

Purpose: Plan 107, lane R1, step 4. Pins, at the level the Deck check looks at (what the engine folder reads and what
a recovery does), that: an engine file (a program or a library) that is a link whose real target lies outside the
engine folder reads "changed", with a record and without one, so neither the record nor "trusted once" can vouch for
what the link points at, while a link that stays inside the folder is still read as before.

Used for: voice_engine_record.check_voice_engine and the runtime's start checks that rely on it.
Also: an aside folder (where an old engine waits during a swap) is read and its files moved back only when it is a real
folder this user owns; a link or file in its place is removed and never followed, a folder someone else owns is never
read, and a recovery that leaves the engine reading something other than "ok" says so in the log.

Does not: make a link on a machine that is not allowed to (the real-link tests then say so and skip; the stand-in
test below them always runs).
"""

from __future__ import annotations

import os
import time
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

import test_voice_engine_swap as base  # noqa: E402
from backend.voice import voice_engine_record as record  # noqa: E402
from backend.voice import voice_engine_swap as swap  # noqa: E402
from backend.voice import voice_whisper_runtime as runtime  # noqa: E402


class ALinkThatLeavesTheEngineFolder(base.SwapTestCase):
    def link(self, name: str, target: str) -> None:
        path = os.path.join(self.bin_dir, name)
        if os.path.lexists(path):
            os.remove(path)
        try:
            os.symlink(target, path)
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make links")

    def test_a_library_or_a_program_that_is_a_link_to_a_file_outside_reads_changed(self) -> None:
        outside = os.path.join(self.tmp, "elsewhere.so")
        base._write(self.tmp, {"elsewhere.so": b"not the engine's"})
        for name in ("libggml.so.0", "whisper-server", "whisper-cli"):
            with self.subTest(name=name):
                self.fresh_old_engine(with_record=True)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")
                self.link(name, outside)
                self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")

    def test_without_a_record_it_reads_changed_not_trusted_once(self) -> None:
        self.fresh_old_engine(with_record=False)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "unrecorded")
        base._write(self.tmp, {"elsewhere.so": b"x"})
        self.link("libggml.so.0", os.path.join(self.tmp, "elsewhere.so"))
        self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")

    def test_a_link_inside_the_folder_is_read_as_before(self) -> None:
        self.fresh_old_engine(with_record=False)
        self.link("libggml.so.1", "libggml.so.0")
        self.assertTrue(record.write_voice_engine_record(self.bin_dir, "img", []))
        self.assertEqual(record.check_voice_engine(self.bin_dir), "ok")

    def test_the_program_the_runtime_starts_is_refused_for_such_a_link(self) -> None:
        self.fresh_old_engine(with_record=True)
        base._write(self.tmp, {"elsewhere.so": b"x"})
        self.link("libggml.so.0", os.path.join(self.tmp, "elsewhere.so"))
        self.assertIsNone(runtime.whisper_server_binary_usable(self.root, self.settings))
        self.assertIsNone(runtime.whisper_binary_usable(self.root, self.settings))


class TheSameCheckWithStandInLinks(base.SwapTestCase):
    """Runs on every machine: the engine is real files; what a link would resolve to is stood in for."""

    def reads_with(self, link_name: str, resolves_to: str) -> tuple[bool, str]:
        real_islink, real_realpath = os.path.islink, os.path.realpath

        def islink(path: str) -> bool:
            return os.path.basename(path) == link_name or real_islink(path)

        def realpath(path: str, *args, **kwargs) -> str:
            return resolves_to if os.path.basename(path) == link_name else real_realpath(path, *args, **kwargs)

        with patch.object(record.os.path, "islink", side_effect=islink), patch.object(
            record.os.path, "realpath", side_effect=realpath
        ):
            return record._link_leaves_folder(self.bin_dir), record.check_voice_engine(self.bin_dir)

    def test_a_link_that_resolves_outside_reads_changed_and_one_that_resolves_inside_does_not(self) -> None:
        self.old_engine(with_record=False)  # no record: only the new check can make it read "changed"
        elsewhere = os.path.join(self.tmp, "elsewhere.so")
        inside = os.path.realpath(os.path.join(self.bin_dir, "libggml.so.0"))
        self.assertEqual(record.check_voice_engine(self.bin_dir), "unrecorded")
        for name in ("libggml.so.0", "whisper-server", "whisper-cli"):
            with self.subTest(name=name):
                self.assertEqual(self.reads_with(name, elsewhere), (True, "changed"))
                self.assertEqual(self.reads_with(name, inside), (False, "unrecorded"))


class AnAsideFolderMustBeARealFolderWeOwn(base.SwapTestCase):
    def crash_with_the_old_engine_aside(self) -> str:
        """What a crash leaves: the old engine moved aside, nothing ended. Returns the aside folder, and keeps what
        the engine folder held in `self.set_aside` (writing the engine a second time would stamp a new time)."""
        self.set_aside = self.old_engine()
        aside = swap.OldEngineAside(self.bin_dir, True)
        try:
            aside.take()
        finally:
            aside._let_go_of_lock()
        self.assertEqual(os.listdir(self.bin_dir), [])
        return aside.folder

    def test_a_real_folder_this_user_owns_is_put_back_as_before(self) -> None:
        folder = self.crash_with_the_old_engine_aside()
        self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))
        self.assertEqual(base._contents(self.bin_dir), self.set_aside)
        self.assertFalse(os.path.exists(folder))

    def test_a_folder_someone_else_owns_is_never_read_and_goes_only_by_the_two_hour_rule(self) -> None:
        folder = self.crash_with_the_old_engine_aside()
        with patch.object(swap, "_owned_by_us", return_value=False):
            self.assertTrue(swap.recover_engine_left_aside(self.bin_dir))
            self.assertEqual(os.listdir(self.bin_dir), [], "files were moved out of a folder someone else owns")
            self.assertTrue(os.path.isdir(folder))
            long_ago = time.time() - 3 * 60 * 60
            os.utime(folder, (long_ago, long_ago))
            swap.recover_engine_left_aside(self.bin_dir)
        self.assertFalse(os.path.exists(folder))

    def test_the_owner_check_compares_the_files_owner_with_this_process(self) -> None:
        with patch.object(swap.os, "geteuid", create=True, return_value=1000):
            self.assertTrue(swap._owned_by_us(SimpleNamespace(st_uid=1000)))
            self.assertFalse(swap._owned_by_us(SimpleNamespace(st_uid=0)))

    def test_a_link_in_a_folders_place_is_removed_and_what_it_points_at_is_never_moved(self) -> None:
        folder = self.crash_with_the_old_engine_aside()
        # The plan and the old engine now live here. The name must not start like an aside folder's, or the
        # recovery rightly takes it for one and puts the engine back from it, link or no link.
        kept = os.path.join(os.path.dirname(folder), "kept-old-engine")
        os.rename(folder, kept)
        self.assertEqual(swap._aside_folders(self.bin_dir), [], "a recovery would read the kept folder by its name")
        try:
            os.symlink(kept, folder)  # a link wearing the aside folder's own name leads to them
        except (OSError, NotImplementedError):
            os.rename(kept, folder)
            self.skipTest("this machine cannot make links")
        swap.recover_engine_left_aside(self.bin_dir)
        self.assertEqual(os.listdir(self.bin_dir), [], "files were moved out of a folder a link led to")
        self.assertFalse(os.path.lexists(folder))
        self.assertTrue(os.path.isfile(os.path.join(kept, "whisper-cli")))

    def test_a_name_that_is_not_a_real_folder_is_taken_for_a_link_and_not_followed(self) -> None:
        folder = self.crash_with_the_old_engine_aside()
        with patch.object(swap.os.path, "islink", side_effect=lambda p: p == folder):
            self.assertEqual(swap._aside_kind(folder), "stray")
            swap.recover_engine_left_aside(self.bin_dir)
        self.assertEqual(os.listdir(self.bin_dir), [], "files were moved out of what looks like a link")

    def test_a_recovery_that_leaves_the_engine_reading_changed_says_so_in_the_log(self) -> None:
        folder = self.crash_with_the_old_engine_aside()
        os.remove(os.path.join(folder, record.RECORD_NAME))  # the marker comes back without its record: "changed"
        with patch.object(swap, "_log") as log:
            swap.recover_engine_left_aside(self.bin_dir)
        self.assertEqual(record.check_voice_engine(self.bin_dir), "changed")
        self.assertTrue(any("changed" in str(call) for call in log.return_value.warning.call_args_list))


if __name__ == "__main__":
    unittest.main()
