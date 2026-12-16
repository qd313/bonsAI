"""Clear all data and the plugin's own log file (row P111-LOG-AFTER-WIPE).

On the Deck, twice on 16 December, the log folder stayed empty after Clear all data although the
plugin kept working: the wipe deleted the file the running logger still held open, so every
later line went into a deleted file. These tests use a real logging handler on a real file, the
way Decky's logger is built, and ask the level the Deck check looks at: after the wipe, a line
the plugin writes can be read in the log folder, and no line from before the wipe is there.
"""

import io
import logging
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock

from backend.settings.plugin_data_reset import reset_plugin_disk_and_defaults
from backend.settings.settings_service import load_settings, save_settings
from test_plugin_data_reset import _sanitize


def _wipe(root: Path, log_dir: Path, logger) -> None:
    settings_dir = root / "settings"
    runtime_dir = root / "runtime"
    for folder in (settings_dir, runtime_dir):
        folder.mkdir(exist_ok=True)
    paths = {
        "settings_path": str(settings_dir / "settings.json"),
        "settings_dir": str(settings_dir),
        "runtime_dir": str(runtime_dir),
        "log_dir": str(log_dir),
    }
    functions = {
        "sanitize_func": _sanitize,
        "load_settings": load_settings,
        "save_settings": save_settings,
    }
    reset_plugin_disk_and_defaults(**paths, **functions, logger=logger)


def _read_all_logs(log_dir: Path) -> str:
    return "".join(p.read_text(encoding="utf-8") for p in sorted(log_dir.iterdir()) if p.is_file())


class LogAfterWipeTests(unittest.TestCase):
    def _run_case(self, mode: str, with_old_files: bool) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            log_dir = root / "logs"
            log_dir.mkdir()
            if with_old_files:
                (log_dir / "old-rotated.log").write_text("rotated before\n", encoding="utf-8")
            handler = logging.FileHandler(str(log_dir / "plugin.log"), mode=mode, encoding="utf-8")
            handler.setFormatter(logging.Formatter("%(message)s"))
            logger = logging.getLogger(f"p111-log-after-wipe-{mode}-{with_old_files}")
            logger.setLevel(logging.INFO)
            logger.propagate = False
            logger.addHandler(handler)
            try:
                logger.info("line before the wipe")
                _wipe(root, log_dir, logger)
                logger.info("line after the wipe")
                handler.flush()
                text = _read_all_logs(log_dir)
                self.assertIn("line after the wipe", text)
                self.assertNotIn("line before the wipe", text)
                self.assertNotIn("rotated before", text)
                self.assertNotIn("\x00", text, "no hole of zero bytes where the old lines were")
            finally:
                logger.removeHandler(handler)
                handler.close()

    def test_a_line_written_after_the_wipe_is_in_the_log_folder_append_handler(self):
        self._run_case("a", with_old_files=True)

    def test_a_line_written_after_the_wipe_is_in_the_log_folder_write_handler(self):
        self._run_case("w", with_old_files=False)

    def test_the_log_built_the_way_decky_builds_it_survives_the_wipe(self) -> None:
        # Decky: basicConfig(filename=..., format=..., force=True) on the root logger (append mode), and the
        # plugin's own logger propagates to it; a stream handler sits on the same logger.
        root = logging.getLogger()
        saved_handlers, saved_level = list(root.handlers), root.level
        try:
            with tempfile.TemporaryDirectory() as tmp:
                root_dir = Path(tmp)
                log_dir = root_dir / "logs"
                log_dir.mkdir()
                logging.basicConfig(
                    filename=str(log_dir / "decky.log"), format="[%(module)s][%(levelname)s]: %(message)s",
                    level=logging.INFO, force=True,
                )
                root.addHandler(logging.StreamHandler(io.StringIO()))
                plugin_logger = logging.getLogger("p111-decky-style")
                plugin_logger.info("line before the wipe")
                (log_dir / "older.log").write_text("rotated before\n", encoding="utf-8")
                _wipe(root_dir, log_dir, plugin_logger)
                plugin_logger.info("line after the wipe")
                for handler in root.handlers:
                    handler.flush()
                text = _read_all_logs(log_dir)
                self.assertIn("line after the wipe", text)
                self.assertNotIn("line before the wipe", text)
                self.assertNotIn("rotated before", text)
                for handler in list(root.handlers):
                    if isinstance(handler, logging.FileHandler):
                        handler.close()
        finally:
            root.handlers[:] = saved_handlers
            root.setLevel(saved_level)

    def test_a_log_that_cannot_be_reopened_never_stops_the_wipe(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            root_dir = Path(tmp)
            log_dir = root_dir / "logs"
            log_dir.mkdir()
            handler = logging.FileHandler(str(log_dir / "plugin.log"), mode="a", encoding="utf-8")
            logger = logging.getLogger("p111-log-reopen-fails")
            logger.propagate = False
            logger.addHandler(handler)
            try:
                with mock.patch.object(handler, "_open", side_effect=ValueError("not an OSError")):
                    _wipe(root_dir, log_dir, logger)
                self.assertTrue((root_dir / "settings" / "settings.json").is_file(), "fresh settings not written")
                got: list[bool] = []

                def try_the_lock() -> None:
                    got.append(handler.lock.acquire(timeout=2))
                    if got[0]:
                        handler.lock.release()

                other = threading.Thread(target=try_the_lock)
                other.start()
                other.join(5)
                self.assertEqual(got, [True], "the handler's lock was left taken")
            finally:
                logger.removeHandler(handler)
                handler.close()

    def test_wipe_with_no_open_log_handler_still_empties_the_folder(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            log_dir = root / "logs"
            log_dir.mkdir()
            (log_dir / "a.log").write_text("x", encoding="utf-8")
            logger = logging.getLogger("p111-log-after-wipe-none")
            logger.propagate = False
            _wipe(root, log_dir, logger)
            self.assertEqual(list(log_dir.iterdir()), [])


if __name__ == "__main__":
    unittest.main()
