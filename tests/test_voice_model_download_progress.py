"""Plan 107, lane SM: the speech model's card shows megabytes going up while curl downloads it.

On the Deck the download is curl's, and curl says nothing while it works, so the install's status held "progress_pct": 0
for the whole download and the card read "0 of 148 MB" until it ended. Now the half file's size is turned into a percent
while curl runs. These tests read the status the back end really sends (the install state a full install shares with
the download), the same dict `get_voice_install_status` returns.
"""

import os
import tempfile
import threading
import time
import unittest
from unittest.mock import patch

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.voice import voice_file_growth  # noqa: E402
from backend.voice import voice_model_download_service as svc  # noqa: E402

SPEC = svc.VOICE_STT_MODEL_SPECS["base.en"]


def _slow_curl_in_three_steps(seen, state):
    """Stands in for run_stoppable running curl: the half file grows in steps, and the status is read between them."""

    def fake_run(cmd, **_kwargs):
        part = cmd[cmd.index("-o") + 1]
        total = SPEC["bytes"]
        with open(part, "wb") as fh:
            for share in (0.25, 0.5, 0.75):
                fh.truncate(int(total * share))
                time.sleep(0.15)
                seen.append(int(state["progress_pct"]))
            fh.truncate(total)

        class Done:
            returncode, stdout, stderr = 0, "", ""

        return Done()

    return fake_run


class CurlsDownloadReportsItsProgress(unittest.TestCase):
    def test_a_full_install_status_climbs_while_curl_downloads(self):
        state = svc.new_voice_install_state()
        seen: list[int] = []
        with tempfile.TemporaryDirectory() as d, patch.object(svc.shutil, "which", return_value="curl"), patch.object(
            svc, "run_stoppable", _slow_curl_in_three_steps(seen, state)
        ), patch.object(
            svc, "_check_downloaded_model"
        ), patch.object(voice_file_growth, "WATCH_SECONDS", 0.03):
            svc.download_voice_model(d, d, "base.en", state, threading.Event())
        # The status the screen reads moved while the file arrived, in steps that only go up.
        self.assertEqual(seen, sorted(seen))
        self.assertGreaterEqual(seen[0], 20)
        self.assertGreaterEqual(seen[1], 45)
        self.assertGreaterEqual(seen[2], 70)
        self.assertEqual(state["phase"], "done")
        self.assertEqual(state["progress_pct"], 100)

    def test_the_watcher_reports_only_real_growth_and_never_100(self):
        with tempfile.TemporaryDirectory() as d:
            part = os.path.join(d, "x.part")
            got: list[int] = []
            with voice_file_growth.report_file_growth(part, 1000, got.append, 0.02):
                time.sleep(0.1)  # no file yet: nothing is reported, not even a 0
                with open(part, "wb") as fh:
                    fh.write(b"x" * 1000)  # a whole file: capped at 99 until the install says 100
                time.sleep(0.1)
            self.assertEqual(got, [99])

    def test_no_known_size_means_no_watcher(self):
        with tempfile.TemporaryDirectory() as d:
            got: list[int] = []
            with voice_file_growth.report_file_growth(os.path.join(d, "x"), None, got.append, 0.01):
                time.sleep(0.05)
            self.assertEqual(got, [])


if __name__ == "__main__":
    unittest.main()
