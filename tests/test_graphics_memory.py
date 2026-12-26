"""Reading the Deck's graphics memory counters (plan 111, lane GM), from a fake ``/sys`` folder.

Used for: graphics_memory.py. The Deck's own shape (one card, its screens beside it, two counters in bytes) reads as
total and in use; more in use than in all reads as full; every other shape reads as "unreadable" with its reason, and
nothing raises.
"""

from __future__ import annotations

import os
import sys
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend.ollama import graphics_memory as gm

MB = 1024 * 1024


def _link_folder(target: Path, link: Path) -> None:
    """A link to a folder; on Windows a junction, which needs no special right."""
    if sys.platform == "win32":
        import _winapi

        _winapi.CreateJunction(str(target), str(link))
    else:
        os.symlink(target, link, target_is_directory=True)


class GraphicsMemoryTests(unittest.TestCase):
    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name, "sys")
        self.drm = self.root / "class" / "drm"
        self.drm.mkdir(parents=True)

    def _card(self, name: str, total: object = 8192 * MB, used: object = 1889 * MB) -> Path:
        device = self.drm / name / "device"
        device.mkdir(parents=True)
        for file, value in (("mem_info_gtt_total", total), ("mem_info_gtt_used", used)):
            if value is not None:
                (device / file).write_bytes(value if isinstance(value, bytes) else f"{value}\n".encode())
        return device

    def _read(self) -> gm.GraphicsReading:
        return gm.read_graphics_memory(str(self.drm), str(self.root))

    def test_the_decks_shape_reads_as_total_and_in_use(self) -> None:
        self._card("card0")
        self._card("card0-eDP-1")  # a screen of the same card: not a second card
        self._card("renderD128")
        (self.drm / "version").write_text("drm 1.1.0", encoding="utf-8")
        reading = self._read()
        self.assertEqual((reading.total_mb, reading.used_mb, reading.free_mb, reading.problem), (8192, 1889, 6303, ""))

    def test_a_second_card_without_the_counters_does_not_confuse_it(self) -> None:
        self._card("card0", total=None, used=None)
        self._card("card1", used=219 * MB)
        self.assertEqual(self._read().used_mb, 219)

    def test_nothing_in_use_is_a_reading(self) -> None:
        self._card("card0", used=0)
        self.assertEqual(self._read().free_mb, 8192)

    def _unreadable(self, why: str) -> None:
        reading = self._read()
        self.assertEqual((reading.total_mb, reading.used_mb, reading.free_mb), (None, None, None))
        self.assertEqual(reading.problem, why)

    def test_no_folder_no_card_or_half_the_counters_is_missing(self) -> None:
        self._unreadable("missing")
        self._card("card0", used=None)
        self._unreadable("missing")
        self._card("card1", total=None)
        self._unreadable("missing")
        self.assertEqual(gm.read_graphics_memory(str(self.drm / "nope"), str(self.root)).problem, "missing")
        self.assertEqual(gm.read_graphics_memory("\0", str(self.root)).problem, "missing")

    def test_two_cards_is_unreadable(self) -> None:
        self._card("card0")
        self._card("card1")
        self._unreadable("two cards")

    def test_more_in_use_than_in_all_reads_as_full(self) -> None:
        """The moment memory is fullest is not the moment to stop counting it: nothing is free, and the reading says why."""
        self._card("card0", used=8193 * MB)
        reading = self._read()
        self.assertEqual((reading.total_mb, reading.used_mb, reading.free_mb), (8192, 8192, 0))
        self.assertEqual(reading.problem, "more in use than in all")

    def test_a_counter_that_is_not_a_whole_number_is_unreadable(self) -> None:
        for bad in (b"", b"abc", b"-5", b"1.5", b"1_000", b"0x10", b"9" * 500, b"\xff\xfe", "\u0663".encode(), b"5 6"):
            for total, used in ((bad, MB), (8192 * MB, bad)):
                device = self._card("card0", total, used)
                self._unreadable("not a number")
                for file in device.iterdir():
                    file.unlink()
                device.rmdir()
                device.parent.rmdir()

    def test_a_total_of_zero_is_unreadable(self) -> None:
        self._card("card0", total=0, used=0)
        self._unreadable("not a number")

    def test_a_folder_in_a_counters_place_is_not_opened(self) -> None:
        device = self._card("card0", total=None)
        (device / "mem_info_gtt_total").mkdir()
        self._unreadable("missing")

    def test_a_counter_that_cannot_be_opened_is_unreadable(self) -> None:
        self._card("card0")
        with patch.object(gm, "open", create=True, side_effect=PermissionError("no")):
            self._unreadable("missing")

    def test_any_other_failure_while_reading_is_unreadable_too_and_never_raises(self) -> None:
        self._card("card0")
        with patch.object(gm, "_whole_mb", side_effect=RuntimeError("something nobody thought of")):
            self._unreadable("missing")

    def test_counters_outside_the_sys_folder_are_never_opened(self) -> None:
        self._card("card0")
        elsewhere = self.root / "kernel"
        elsewhere.mkdir()
        with patch.object(gm, "open", create=True, side_effect=AssertionError("must not open it")):
            self.assertEqual(gm.read_graphics_memory(str(self.drm), str(elsewhere)).problem, "missing")

    def test_a_link_inside_sys_is_followed_and_one_leading_out_is_not(self) -> None:
        outside = Path(self.root.parent, "outside")
        outside.mkdir()
        inside = self.root / "devices"
        inside.mkdir()
        for folder, used in ((inside, 219), (outside, 5000)):
            (folder / "mem_info_gtt_total").write_text(str(8192 * MB), encoding="utf-8")
            (folder / "mem_info_gtt_used").write_text(str(used * MB), encoding="utf-8")
        for name, target in (("card0", inside), ("card1", outside)):
            (self.drm / name).mkdir()
            _link_folder(target, self.drm / name / "device")
        self.assertEqual(gm.read_graphics_memory(str(self.drm), str(self.root.parent)).problem, "two cards")  # both are there
        self.assertEqual(self._read().used_mb, 219)


if __name__ == "__main__":
    sys.exit(unittest.main())
