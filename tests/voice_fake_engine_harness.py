"""Title: A fake built voice engine for the voice engine tests

Purpose: Several voice tests need a folder that looks like a built whisper engine (both programs and the
libraries the runtime asks for), with or without the build's record, plus a way to change one file and a
stand-in for the program's usage check. They are written once here so the tests do not repeat them.
Used for: test_voice_engine_checked_before_start and test_voice_engine_ready_without_model.
Does not: Run a real whisper program or podman.
"""

from __future__ import annotations

import os
from types import SimpleNamespace

from backend.voice import voice_engine_record as record
from backend.voice import voice_whisper_runtime as runtime


def make_engine(tmp: str, with_record: bool) -> tuple[str, str, str]:
    """A fake built engine: both programs and the libraries the runtime asks for."""
    plugin_root, settings_dir = os.path.join(tmp, "plugin"), os.path.join(tmp, "settings")
    os.makedirs(plugin_root)
    bin_dir = runtime.voice_bin_dir(plugin_root, settings_dir)
    os.makedirs(bin_dir)
    for name in ("whisper-cli", "whisper-server", *runtime.WHISPER_REQUIRED_SONAMES):
        path = os.path.join(bin_dir, name)
        with open(path, "wb") as f:
            f.write(("built " + name).encode())
        os.chmod(path, 0o755)
    if with_record:
        assert record.write_voice_engine_record(bin_dir, "image@sha256:abc", ["g++: g++ 11.4.0"])
    return plugin_root, settings_dir, bin_dir


def change(bin_dir: str, name: str, data: bytes = b"tampered") -> None:
    with open(os.path.join(bin_dir, name), "wb") as f:
        f.write(data)


def usage_run(*_a, **_k):
    return SimpleNamespace(returncode=0, stdout="usage: whisper-cli [options]", stderr="")
