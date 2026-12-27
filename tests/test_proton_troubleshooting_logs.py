"""Tests for bounded Proton / Steam log discovery and path allowlisting."""

import os
import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from backend.ask import proton_troubleshooting_logs as ptl
from backend.ask import steam_libraries as libraries
from backend.ask.proton_troubleshooting_logs import (
    collect_proton_troubleshooting_logs,
    path_allowed_for_proton_log,
    read_file_tail_bytes,
)


class ProtonTroubleshootingLogsTests(unittest.TestCase):
    """Path safety and tail-read helpers for log attachment."""

    def test_path_allowed_home_steam_app_log(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = tmp
            aid = "12345"
            p = os.path.join(home, f"steam-{aid}.log")
            Path(p).write_text("wine: ok\n", encoding="utf-8")
            self.assertTrue(path_allowed_for_proton_log(p, aid, home))

    def test_path_allowed_rejects_app_id_mismatch(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = tmp
            aid = "12345"
            p = os.path.join(tmp, "steam-99999.log")
            Path(p).write_text("x", encoding="utf-8")
            self.assertFalse(path_allowed_for_proton_log(p, aid, home))

    def test_path_allowed_compatdata_direct_child(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = tmp
            aid = "42"
            steam = os.path.join(home, ".local", "share", "Steam")
            cdir = os.path.join(steam, "steamapps", "compatdata", aid)
            os.makedirs(cdir, exist_ok=True)
            p = os.path.join(cdir, "game.log")
            Path(p).write_text("err: boom\n", encoding="utf-8")
            self.assertTrue(path_allowed_for_proton_log(p, aid, home))

    def test_path_allowed_rejects_nested_under_compatdata(self):
        with tempfile.TemporaryDirectory() as tmp:
            home = tmp
            aid = "42"
            steam = os.path.join(home, ".local", "share", "Steam")
            cdir = os.path.join(steam, "steamapps", "compatdata", aid)
            nested = os.path.join(cdir, "pfx", "drive_c", "x.log")
            os.makedirs(os.path.dirname(nested), exist_ok=True)
            Path(nested).write_text("nope", encoding="utf-8")
            self.assertFalse(path_allowed_for_proton_log(nested, aid, home))

    def test_attached_excerpt_is_capped_to_the_window_budget_keeping_newest_errors(self):
        """D46: 96 KiB of logs was ~25,000 tokens against a 4,096-token window, and Ollama drops
        the start of an overlong prompt silently. The collector still scans up to
        RAW_READ_BUDGET_BYTES but attaches at most TOTAL_LOG_BUDGET_BYTES, error-ish lines first,
        newest last."""
        from unittest.mock import patch

        from backend.ask import proton_troubleshooting_logs as ptl

        with tempfile.TemporaryDirectory() as tmp:
            aid = "777"
            p = os.path.join(tmp, f"steam-{aid}.log")
            lines = []
            for i in range(1, 401):
                lines.append(f"info: frame {i:04d} rendered fine with nothing to report here")
                lines.append(f"err: failure number {i:04d} in the renderer")
            Path(p).write_text("\n".join(lines) + "\n", encoding="utf-8")
            self.assertGreater(os.path.getsize(p), 4 * ptl.TOTAL_LOG_BUDGET_BYTES)

            with patch.object(ptl.sys, "platform", "linux"):
                out = ptl.collect_proton_troubleshooting_logs(aid, home=tmp)

        text = out["text"]
        self.assertTrue(text, "an allowed log under home must be attached")
        body = text.replace(ptl._ATTACHMENT_HEADER, "").replace(ptl._ATTACHMENT_FOOTER, "")
        self.assertLessEqual(len(body.encode("utf-8")), ptl.TOTAL_LOG_BUDGET_BYTES)
        self.assertIn("failure number 0400", text)  # newest error line survives
        self.assertNotIn("failure number 0001", text)  # oldest does not
        self.assertNotIn("rendered fine", text)  # noise lines were filtered before the cut
        self.assertGreater(out["sources"][0]["bytes_read"], ptl.TOTAL_LOG_BUDGET_BYTES)  # scanned more than attached

    def test_read_file_tail_bytes_truncates(self):
        with tempfile.TemporaryDirectory() as tmp:
            p = os.path.join(tmp, "big.bin")
            body = b"a" * 5000
            Path(p).write_bytes(body)
            tail = read_file_tail_bytes(p, 100)
            self.assertEqual(len(tail), 100)
            self.assertTrue(tail.endswith(b"a" * 100))

    def test_collect_non_linux_warns(self):
        from unittest.mock import patch

        with patch("backend.ask.proton_troubleshooting_logs.sys.platform", "win32"):
            out = collect_proton_troubleshooting_logs("730")
            self.assertEqual(out["text"], "")
            self.assertEqual(out["sources"], [])
            self.assertTrue(any("not Linux" in w for w in out["warnings"]))


class LogsInAnotherSteamLibraryTests(unittest.TestCase):
    """A game on the SD card keeps its Proton folder there (plan 118). Steam's own list names the library."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.root = Path(tmp.name)
        self.home = self.root / "alice"
        main = self.home / ".local" / "share" / "Steam" / "steamapps"
        main.mkdir(parents=True)
        self.card = self.root / "run" / "media" / "alice" / "card"
        (self.card / "steamapps").mkdir(parents=True)
        listed = str(self.card).replace("\\", "\\\\")
        (main / "libraryfolders.vdf").write_text(f'"libraryfolders"\n{{ "1" {{ "path" "{listed}" }} }}\n', encoding="utf-8")
        self._card_is("/dev/mmcblk0p1")

    def _card_is(self, device: str) -> None:
        """A made-up mount list: which device the library outside the home folder is on."""
        table = self.root / "mounts"
        at = os.path.realpath(self.card).replace(os.sep, "/")
        table.write_text(f"{device} {at} ext4 rw 0 0\n", encoding="utf-8")
        patcher = patch.object(libraries, "MOUNTS_FILE", str(table))
        patcher.start()
        self.addCleanup(patcher.stop)

    def _log(self, library: Path, name: str, words: str) -> Path:
        folder = library / "steamapps" / "compatdata" / "730"
        folder.mkdir(parents=True, exist_ok=True)
        (folder / name).write_text(words, encoding="utf-8")
        return folder / name

    def _collect(self) -> dict:
        with patch.object(ptl.sys, "platform", "linux"):
            return ptl.collect_proton_troubleshooting_logs("730", home=str(self.home))

    def test_the_cards_log_is_read(self) -> None:
        self._log(self.card, "game.log", "err: the card game fell over\n")
        out = self._collect()
        self.assertIn("err: the card game fell over", out["text"])
        self.assertEqual(out["warnings"], [])

    def test_no_folder_of_a_person_is_shown_or_sent(self) -> None:
        self._log(self.card, "game.log", "err: one\n")
        (self.home / "steam-730.log").write_text("err: two\n", encoding="utf-8")
        out = self._collect()
        self.assertEqual(
            sorted(s["path"] for s in out["sources"]),
            ["steamapps/compatdata/730/game.log on the SD card", "~/steam-730.log"],
        )
        self.assertNotIn("alice", out["text"] + repr(out["sources"]) + repr(out["warnings"]))

    def test_a_usb_drive_is_not_listed_as_the_sd_card(self) -> None:
        self._card_is("/dev/sda1")
        self._log(self.card, "game.log", "err: one\n")
        self.assertEqual([s["path"] for s in self._collect()["sources"]], ["steamapps/compatdata/730/game.log on another drive"])

    def test_a_folder_steam_does_not_list_is_not_read(self) -> None:
        other = self.root / "somewhere"
        (other / "steamapps").mkdir(parents=True)
        stray = self._log(other, "game.log", "err: not Steam's\n")
        self.assertEqual(self._collect()["text"], "")
        self.assertFalse(ptl.path_allowed_for_proton_log(str(stray), "730", str(self.home)))


class TheNewestLogIsCutLastTests(unittest.TestCase):
    """Only 4 KB reaches the AI. A leftover log must not crowd out the one of today's crash (plan 118)."""

    def setUp(self) -> None:
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.home = Path(tmp.name)
        self.compat = self.home / ".local" / "share" / "Steam" / "steamapps" / "compatdata" / "730"
        self.compat.mkdir(parents=True)

    def _log(self, path: Path, lines: list[str], written: int) -> None:
        path.write_text("\n".join(lines) + "\n", encoding="utf-8")
        os.utime(path, (written, written))

    def _errors(self, word: str, count: int) -> list[str]:
        return [f"err: {word} number {i:04d} in the renderer" for i in range(1, count + 1)]

    def _sent(self) -> str:
        with patch.object(ptl.sys, "platform", "linux"):
            text = ptl.collect_proton_troubleshooting_logs("730", home=str(self.home))["text"]
        body = text.replace(ptl._ATTACHMENT_HEADER, "").replace(ptl._ATTACHMENT_FOOTER, "")
        self.assertLessEqual(len(body.encode("utf-8")), ptl.TOTAL_LOG_BUDGET_BYTES)
        return body

    def test_todays_log_is_not_cut_for_an_old_one_in_the_home_folder(self) -> None:
        self._log(self.home / "steam-730.log", self._errors("old", 300), written=1_600_000_000)
        self._log(self.compat / "game.log", self._errors("today", 300), written=1_700_000_000)
        sent = self._sent()
        self.assertIn("today number 0300", sent)
        self.assertNotIn("old number", sent)  # today's alone fills the room
        self.assertNotIn("today number 0001", sent)  # its own start is what goes
        self.assertIn("=== game.log", sent)

    def test_of_three_logs_the_older_ones_get_what_the_newer_ones_leave(self) -> None:
        self._log(self.compat / "new.log", self._errors("new", 20), written=1_700_000_000)
        self._log(self.compat / "middle.log", self._errors("middle", 300), written=1_600_000_000)
        self._log(self.compat / "oldest.log", self._errors("oldest", 20), written=1_500_000_000)
        sent = self._sent()
        for i in (1, 20):
            self.assertIn(f"new number {i:04d}", sent)
        self.assertIn("middle number 0300", sent)
        self.assertNotIn("middle number 0001", sent)
        self.assertNotIn("oldest number", sent)
        self.assertLess(sent.index("=== new.log"), sent.index("=== middle.log"))

    def test_a_newest_log_with_no_error_words_still_keeps_its_end(self) -> None:
        self._log(self.compat / "new.log", [f"frame {i:04d} then a segmentation fault" for i in range(1, 301)], written=1_700_000_000)
        self._log(self.home / "steam-730.log", self._errors("old", 300), written=1_600_000_000)
        sent = self._sent()
        self.assertIn("frame 0300 then a segmentation fault", sent)
        self.assertNotIn("old number", sent)

    def test_logs_that_fit_are_sent_whole_newest_first(self) -> None:
        self._log(self.home / "steam-730.log", ["info: from last month"], written=1_600_000_000)
        self._log(self.compat / "game.log", ["info: from today"], written=1_700_000_000)
        sent = self._sent()
        self.assertLess(sent.index("info: from today"), sent.index("info: from last month"))


if __name__ == "__main__":
    unittest.main()
