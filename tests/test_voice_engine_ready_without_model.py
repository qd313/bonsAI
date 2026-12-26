"""Title: A built engine reads as installed while its speech model is missing

Purpose: A Reinstall removes the engine and the speech model, builds the engine again, then downloads the model. A
Cancel during that download leaves the whole engine on the Deck (built, recorded, ok) and no model. The status the
Voice input section reads (`engine_readiness`, shown as "Engine: whisper-cli ready / not installed") said the
engine was not installed, because the "it starts on this CPU" mark is written only by a test decode and no model was
there to decode with. These tests pin the status in that state.
Used for: voice_transcription_service.engine_readiness (what get_voice_engine_status returns).
Does not: Run a real whisper program or podman; the program's usage check is a stand-in.
"""

from __future__ import annotations

import os
import shutil
import tempfile
import unittest
from unittest import mock

from backend_module_stubs import install_fcntl_and_decky_stubs, install_pwd_stub

install_fcntl_and_decky_stubs()
install_pwd_stub()

from backend.voice import voice_engine_record as record  # noqa: E402
from backend.voice import voice_whisper_runtime as runtime  # noqa: E402
from backend.voice import voice_transcription_service as service  # noqa: E402
from voice_fake_engine_harness import change, make_engine, usage_run  # noqa: E402


class EngineReadWithoutModel(unittest.TestCase):
    def setUp(self) -> None:
        self.tmp = tempfile.mkdtemp()
        self.addCleanup(shutil.rmtree, self.tmp, True)

    def _ready(self, root: str, settings: str) -> dict:
        with mock.patch.object(runtime.subprocess, "run", side_effect=usage_run):
            return service.engine_readiness(root, settings, "base.en")

    def test_a_build_with_no_model_says_the_engine_is_ready_and_the_model_is_not(self) -> None:
        root, settings, _bin = make_engine(self.tmp, with_record=True)  # a build's own record, ok; no model, no mark
        self.assertFalse(service._voice_bin_is_cpu_safe(root, settings))  # no decode ever marked it
        ready = self._ready(root, settings)
        self.assertTrue(ready["binary_ready"])
        self.assertFalse(ready["model_ready"])
        self.assertFalse(ready["ready"])
        self.assertFalse(ready["engine_changed"])

    def test_an_engine_the_start_up_check_only_trusted_is_not_called_ready_without_a_model(self) -> None:
        root, settings, bin_dir = make_engine(self.tmp, with_record=False)
        with mock.patch.object(runtime.subprocess, "run", side_effect=usage_run):
            record.write_voice_engine_record(bin_dir, "image", [], source="first_use")
        self.assertFalse(self._ready(root, settings)["binary_ready"])

    def test_a_changed_engine_is_still_not_ready_without_a_model(self) -> None:
        root, settings, bin_dir = make_engine(self.tmp, with_record=True)
        change(bin_dir, "whisper-cli")
        ready = self._ready(root, settings)
        self.assertFalse(ready["binary_ready"])
        self.assertTrue(ready["engine_changed"])

    def test_no_engine_at_all_is_not_ready(self) -> None:
        root, settings = os.path.join(self.tmp, "p"), os.path.join(self.tmp, "s")
        os.makedirs(root)
        ready = self._ready(root, settings)
        self.assertFalse(ready["binary_ready"])
        self.assertFalse(ready["model_ready"])


if __name__ == "__main__":
    unittest.main()
