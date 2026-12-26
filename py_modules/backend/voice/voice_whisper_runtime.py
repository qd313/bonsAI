"""Title: Where the speech-to-text program lives, and two things both of its callers need

Purpose: Two different files turn recorded audio into text using the
whisper.cpp program: one runs it fresh for a few seconds at a time while you
are speaking (voice_transcription_service), the other runs it as one
long-lived background server that several recordings can share without
restarting it each time (voice_whisper_daemon). Both need the same handful of
things -- where the program and its model files are saved on disk, whether
the installed copy actually works on this Deck's processor, and two small
conversions between raw recorded sound and the text/audio shapes whisper
expects. This file holds those shared pieces once, so the two callers agree
with each other without needing to import one another directly.
Used for: voice_transcription_service, for capturing from the microphone, and
voice_whisper_daemon, for running the shared background server.
Solves: before this file existed, the two callers imported each other
directly for these shared pieces, and the background-server file had to hide
that behind imports written inside a function instead of at the top, just to
avoid the two files trying to load each other at the same time. Moving the
shared parts out to their own file removes the reason for that.
Does not: capture audio, run a decode, or start or stop the whisper program
itself -- this only says where things are and whether a copy can be trusted;
running it is left to the two files that use this one.

Gotchas:
 - The shared background server's rules live one level up, in
   voice_whisper_daemon, not here: it runs one speech model at a time, first
   come first served. A second asker wanting a different model while the
   server is held is told no (acquire() returns False) and the server is left
   alone, so whoever already uses it is never cut off. This file only supplies
   the pieces the server is built from.
 - Only the whisper-cli inside the engine folder (voice_bin) is ever used. The record and the check before a start
   vouch for that folder alone, so a program in the plugin's bin folder, on the search path or in a system
   folder is ignored, and so is a link in the engine folder that leads out of it.
"""

from __future__ import annotations

import io
import logging
import os
import re
import subprocess
import wave
from typing import Any, Optional

from backend.ollama.local_ollama_setup_service import _env_for_host_system_tools
from backend.voice.voice_engine_record import (
    check_voice_engine,
    engine_files_if_free,
    engine_left_aside,
    marker_path,
    write_recorded_marker,
    write_voice_engine_record,
)
from backend.voice.voice_stoppable_run import raise_if_cancelled, run_stoppable


def _log() -> Any:
    try:
        import decky  # type: ignore[import-not-found]

        return decky.logger
    except Exception:  # noqa: BLE001 -- a missing or half-built decky never stops a recording
        return logging.getLogger("bonsai.voice_engine")


SAMPLE_RATE = 16000
CHANNELS = 1
SAMPLE_WIDTH = 2
WHISPER_THREADS = 4
WHISPER_REQUIRED_SONAMES = (
    "libwhisper.so.1",
    "libggml.so.0",
    "libggml-base.so.0",
    "libggml-cpu.so.0",
)


def _sanitize_whisper_transcript(text: str) -> str:
    """Drop subtitle-style junk (>>, [INAUDIBLE]) from whisper-cli stdout."""
    if not (text or "").strip():
        return ""
    out = text.strip()
    out = re.sub(r"^>+\s*", "", out)
    out = re.sub(r"\[(?:INAUDIBLE|BLANK_AUDIO|MUSIC|APPLAUSE|SILENCE|NOISE)[^\]]*\]", "", out, flags=re.IGNORECASE)
    out = re.sub(r"\s+", " ", out).strip()
    return out


def _pcm_to_wav_bytes(pcm: bytes) -> bytes:
    buf = io.BytesIO()
    with wave.open(buf, "wb") as wf:
        wf.setnchannels(CHANNELS)
        wf.setsampwidth(SAMPLE_WIDTH)
        wf.setframerate(SAMPLE_RATE)
        wf.writeframes(pcm)
    return buf.getvalue()


def voice_bin_dir(plugin_root: str, settings_dir: str) -> str:
    base = settings_dir or os.path.join(plugin_root, "data")
    return os.path.join(base, "voice_bin")


def voice_whisper_cli_path(plugin_root: str, settings_dir: str) -> str:
    return os.path.join(voice_bin_dir(plugin_root, settings_dir), "whisper-cli")


def voice_whisper_server_path(plugin_root: str, settings_dir: str) -> str:
    return os.path.join(voice_bin_dir(plugin_root, settings_dir), "whisper-server")


def _is_inside_folder(path: str, folder: str) -> bool:
    """True when `path` really lies in `folder` (links are followed, so a link that leads out of it does not count)."""
    real, root = os.path.realpath(path), os.path.realpath(folder)
    try:
        return os.path.commonpath([real, root]) == root
    except ValueError:  # another drive
        return False


def resolve_whisper_cli(plugin_root: str, settings_dir: str = "") -> Optional[str]:
    """The engine folder's whisper-cli, or None. Only a program inside the engine folder counts: the record and
    the check before a start vouch for that folder alone, so a program found elsewhere (a bin folder in the plugin,
    the search path, a system folder, a link that leads out) would be run with no check at all."""
    cand = voice_whisper_cli_path(plugin_root, settings_dir)
    if not _is_inside_folder(cand, voice_bin_dir(plugin_root, settings_dir)):
        return None
    if os.path.isfile(cand) and os.access(cand, os.X_OK):
        return cand
    return None


def voice_whisper_runtime_env(plugin_root: str, settings_dir: str) -> dict[str, str]:
    env = dict(_env_for_host_system_tools())
    bin_dir = voice_bin_dir(plugin_root, settings_dir)
    if os.path.isdir(bin_dir):
        prev = env.get("LD_LIBRARY_PATH", "")
        env["LD_LIBRARY_PATH"] = bin_dir + (f":{prev}" if prev else "")
    return env


def _run_help(path: str, env: dict[str, str], cancel_event: Any) -> "subprocess.CompletedProcess[str]":
    """Run the engine program with -h. With a cancel flag (the voice install's) a Cancel ends it within a second."""
    if cancel_event is not None:
        return run_stoppable([path, "-h"], env=env, timeout=15, cancel_event=cancel_event)
    return subprocess.run([path, "-h"], capture_output=True, text=True, timeout=15, env=env)


def whisper_binary_usable(plugin_root: str, settings_dir: str, cancel_event: Any = None) -> Optional[str]:
    """The program's path when it starts. With `cancel_event` (the voice install's), a Cancel raises the Cancel error."""
    path = resolve_whisper_cli(plugin_root, settings_dir)
    if not path:
        return None
    bin_dir = voice_bin_dir(plugin_root, settings_dir)
    for lib in WHISPER_REQUIRED_SONAMES:
        lib_path = os.path.join(bin_dir, lib)
        if not os.path.isfile(lib_path) and not os.path.islink(lib_path):
            return None
    # Before any engine program is run, the files must be the ones the build recorded. An engine
    # built before the record existed is trusted once: it is recorded after it passes the test below.
    verdict = check_voice_engine(bin_dir)
    if verdict == "changed":
        return None
    env = voice_whisper_runtime_env(plugin_root, settings_dir)
    try:
        proc = _run_help(path, env, cancel_event)
        out = (proc.stdout or "") + (proc.stderr or "")
        if proc.returncode != 0 and "usage:" not in out:
            return None
    except Exception:
        raise_if_cancelled(cancel_event)  # a Cancel is a Cancel, never "not usable" (that would start a rebuild)
        return None
    if verdict == "unrecorded":
        _record_trusted_once(bin_dir)
    elif verdict == "ok" and not os.path.lexists(marker_path(bin_dir)):
        _mark_record_as_kept(bin_dir)
    return path


def _mark_record_as_kept(bin_dir: str) -> None:
    """A record made before the "was recorded" marker existed gets the marker on its next good start, so deleting
    that record later reads "changed" too. Same rule as the trusted-once write: only if the lock is free, and only
    if the record still reads ok once it is held."""
    with engine_files_if_free() as free:
        if free and not engine_left_aside(bin_dir) and check_voice_engine(bin_dir) == "ok":
            try:
                write_recorded_marker(bin_dir)
            except OSError:
                pass  # the engine works; the marker is tried again on the next start


def _record_trusted_once(bin_dir: str) -> None:
    """Write the "trusted once" record for an engine built before records existed.

    Done only when no build is changing the files (the shared lock is free) and only if the folder still has no
    record once the lock is held: a build that finished while the start-up test ran has written its own record,
    and that one must stay. When a build holds the lock this writes nothing; the next start records it."""
    with engine_files_if_free() as free:
        # An old engine waiting aside means a swap was cut off: the files here are half new, and recovery (which
        # puts the old engine back) must see the folder as it is. Nothing is recorded until it has run.
        if not free or engine_left_aside(bin_dir) or check_voice_engine(bin_dir) != "unrecorded":
            return
        if write_voice_engine_record(
            bin_dir, "unknown (this engine was built before the record was kept)", [], source="first_use"
        ):
            # One line, so a record made this way (the files were trusted as they were) can be found in the log later.
            _log().info("voice engine: no record existed, so the files on disk were trusted once and recorded as they are")


def whisper_server_binary_usable(plugin_root: str, settings_dir: str, cancel_event: Any = None) -> Optional[str]:
    path = voice_whisper_server_path(plugin_root, settings_dir)
    if not os.path.isfile(path) or not os.access(path, os.X_OK):
        return None
    if not whisper_binary_usable(plugin_root, settings_dir, cancel_event):
        return None
    env = voice_whisper_runtime_env(plugin_root, settings_dir)
    try:
        proc = _run_help(path, env, cancel_event)
        out = (proc.stdout or "") + (proc.stderr or "")
        if proc.returncode != 0 and "usage:" not in out:
            return None
    except Exception:
        raise_if_cancelled(cancel_event)
        return None
    return path
