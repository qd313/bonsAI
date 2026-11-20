"""Title: The record kept of the voice engine, and the check that the engine is still what was built

Purpose: After the voice engine is compiled, this file writes a small record next to the built
programs: which build image was used, the exact compiler and make versions the build installed,
the package servers it used, and a SHA-256 of every built file (the two programs and their
libraries). Before the engine is run, `check_voice_engine()` reads the files again and compares.
Used for: voice_engine_build_service.py (writes the record after a build, reads the compiler
lines the build script left behind), voice_whisper_runtime.py (checks before any engine program
is run) and voice_transcription_service.py (says why the engine was refused).
Solves: Two things the 2026-11-17 review found. The build fetches its compiler at whatever
version the package servers have that day, so two Decks can build different engines: the record
now says which. And nothing noticed if a built program was changed or cut off after the build:
now it is not run, and the person is told in plain words how to rebuild it.
Does not: Prove the build itself was clean (the sums are taken right after the compile, so a
bad package that was installed during the build is recorded as it is), and does not stop
someone who can write both the program and this record. It catches a program that was changed
or damaged later, and a build that was cut off.

Gotchas:
 - An engine built before this record existed has no record. It keeps working: the first time
   it passes its own start-up test, the record is written from what is on disk ("trusted once").
   A written record is never overwritten by a check; only a build replaces it.
 - The record says who wrote it: "build" or "first_use" (the trusted-once check). A server-only build, which keeps the
   libraries and records the whole folder, runs only on a "build" record (`built_by_a_build`); an engine that was
   only trusted once gets the full build instead.
 - Every written record also leaves a "was recorded" marker beside it. An engine whose record is later deleted
   (marker still there) reads "changed", never "unrecorded": only an engine that never had a record is trusted once.
   An engine recorded before the marker existed gets it on its next good start.
 - A file symlink (libfoo.so.1 pointing at libfoo.so.1.8.6) is recorded by where it points, not
   by content, so pointing it somewhere else counts as a change. An engine file that is a link whose real target lies
   outside the engine folder reads "changed" whatever the record says (`_link_leaves_folder`): the record vouches for
   the folder alone, and the link's target is not covered by it.
 - One lock (`engine_files_locked`, `acquire_engine_files`, `engine_files_if_free`) covers every change to the
   engine files or the record: a build holds it from the first move aside to the end of its own test of the new
   engine, and the "trusted once" write takes it only if free and looks at the folder again first. Anything that
   removes the engine (a reinstall) must hold it too. A reader never waits for it; a Cancel never waits behind it.
"""

from __future__ import annotations

import hashlib
import json
import os
import tempfile
import threading
import time
from contextlib import contextmanager
from typing import Any, Iterator, Optional

from backend.voice.voice_stoppable_run import raise_if_cancelled

RECORD_NAME = "bonsai-engine-record.json"
# Written beside the record the first time it is made and never removed by a check. A folder with engine files, no
# record and this marker has had its record deleted (or cut off): it reads "changed", not "unrecorded", so deleting
# the record can never make the files "trusted once" again. No dot in the name (".so" would make it an engine file).
RECORDED_MARKER_NAME = "bonsai-engine-was-recorded"
# The build script writes the compiler lines here (inside the mounted out folder); the host reads
# them once, folds them into the record and deletes the file.
BUILD_TOOLS_NAME = "bonsai-build-tools.txt"
RECORD_FORMAT = 1

ENGINE_CHANGED_LINE = (
    "The voice engine was not started because its files are not the ones bonsAI built "
    "(something changed them, or a build was cut off). To fix it, open Settings, Voice input "
    "and tap Install voice engine: it builds the engine again, which needs the internet and a few minutes."
)

_PROGRAMS = ("whisper-cli", "whisper-server")

# The folder an old engine waits in beside the engine folder while a new one is tried (voice_engine_swap.py makes it;
# the name lives here because the checks below, and the runtime file, must know of it without importing the swap file).
ASIDE_PREFIX = ".bonsai-engine-old-"


def engine_left_aside(bin_dir: str) -> bool:
    """True when an old engine waits in a spare folder beside `bin_dir`: a swap is under way, or a crash cut one off and
    nothing has put the old engine back yet. The folder holds the engine's real state, so nothing may be recorded as
    trusted from the files now in the engine folder until it is dealt with."""
    parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
    try:
        return any(name.startswith(ASIDE_PREFIX) for name in os.listdir(parent))
    except OSError:
        return False

# One lock for everything that changes which engine files are on disk or what the record says. A build holds it
# from the moment it starts swapping files in until the old engine is let go or put back; the "trusted once" write
# takes it too, so that write can never land in the middle of a swap and overwrite the build's own record.
# Re-entrant: the build's own tests of the new engine run on the thread that holds it.
_ENGINE_FILES_LOCK = threading.RLock()
LOCK_POLL_SECONDS = 0.2


def acquire_engine_files(cancel_event: Any = None) -> None:
    """Wait for the engine-files lock. With a cancel flag, a Cancel is heard every 0.2 seconds and raises the Cancel
    error, so a Cancel never waits behind another build's swap. Pair with `release_engine_files()`."""
    while not _ENGINE_FILES_LOCK.acquire(timeout=LOCK_POLL_SECONDS):
        raise_if_cancelled(cancel_event)
    try:
        raise_if_cancelled(cancel_event)  # a Cancel pressed just as the lock came free
    except BaseException:
        _ENGINE_FILES_LOCK.release()
        raise


def release_engine_files() -> None:
    _ENGINE_FILES_LOCK.release()


@contextmanager
def engine_files_locked(cancel_event: Any = None) -> Iterator[None]:
    """Hold the engine-files lock for a block (for example, removing the engine). Hears a Cancel while it waits."""
    acquire_engine_files(cancel_event)
    try:
        yield
    finally:
        release_engine_files()


@contextmanager
def engine_files_if_free() -> Iterator[bool]:
    """Take the lock only if nobody holds it; yields whether it was taken. For a reader that must never wait."""
    got = _ENGINE_FILES_LOCK.acquire(blocking=False)
    try:
        yield got
    finally:
        if got:
            _ENGINE_FILES_LOCK.release()


def _engine_file_names(bin_dir: str) -> list[str]:
    try:
        names = sorted(os.listdir(bin_dir))
    except OSError:
        return []
    return [n for n in names if n in _PROGRAMS or ".so" in n]


def _sha256_of(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def _fingerprint(bin_dir: str) -> dict[str, dict[str, str]]:
    """name -> {"sha256": ...} for a file, {"link": target} for a symlink."""
    out: dict[str, dict[str, str]] = {}
    for name in _engine_file_names(bin_dir):
        path = os.path.join(bin_dir, name)
        if os.path.islink(path):
            out[name] = {"link": os.readlink(path)}
        elif os.path.isfile(path):
            out[name] = {"sha256": _sha256_of(path)}
    return out


def _link_leaves_folder(bin_dir: str) -> bool:
    """True when an engine file (a program or a library) is a link whose real target lies outside `bin_dir`."""
    root = os.path.realpath(bin_dir)
    for name in _engine_file_names(bin_dir):
        path = os.path.join(bin_dir, name)
        if not os.path.islink(path):
            continue
        try:
            if os.path.commonpath([os.path.realpath(path), root]) != root:
                return True
        except ValueError:  # another drive
            return True
    return False


def record_path(bin_dir: str) -> str:
    return os.path.join(bin_dir, RECORD_NAME)


def take_build_tools(bin_dir: str) -> list[str]:
    """Read the compiler lines the build script left behind, delete the file, return the lines."""
    path = os.path.join(bin_dir, BUILD_TOOLS_NAME)
    try:
        with open(path, encoding="utf-8", errors="replace") as f:
            lines = [ln.strip()[:300] for ln in f if ln.strip()]
    except OSError:
        lines = []
    try:
        os.remove(path)
    except OSError:
        pass
    return lines[:60]


def write_voice_engine_record(bin_dir: str, image: str, tool_lines: Optional[list[str]] = None, source: str = "build") -> bool:
    """Write the record for the files now in `bin_dir`. False if the record could not be saved."""
    record: dict[str, Any] = {
        "format": RECORD_FORMAT,
        "source": source,
        "image": image,
        "recorded_at": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "build_tools": list(tool_lines or []),
        "files": _fingerprint(bin_dir),
    }
    path = record_path(bin_dir)
    tmp = ""
    made_marker = False
    try:
        # The marker goes first: a cut-off between the two writes then reads "changed" (the cure is a rebuild),
        # never "unrecorded" (which would be trusted).
        made_marker = write_recorded_marker(bin_dir)
        # Its own temporary file for every write: the status poll and a build can both write the record, and a
        # shared name let one overwrite or move the other's half-written file. No dot before the random part, so
        # the name can never contain ".so" (which would make it count as an engine file).
        fd, tmp = tempfile.mkstemp(dir=bin_dir, prefix="bonsai-engine-record-", suffix=".tmp")
        with os.fdopen(fd, "w", encoding="utf-8") as f:
            json.dump(record, f, indent=2, sort_keys=True)
            f.write("\n")
        os.replace(tmp, path)
        return True
    except OSError:
        for leftover in (tmp, marker_path(bin_dir) if made_marker else ""):
            if leftover:
                try:
                    os.remove(leftover)
                except OSError:
                    pass
        return False


def marker_path(bin_dir: str) -> str:
    return os.path.join(bin_dir, RECORDED_MARKER_NAME)


def write_recorded_marker(bin_dir: str) -> bool:
    """Make the "was recorded" marker if it is not there. True only when this call made it; raises OSError if it
    cannot be written (the record's own write then fails too)."""
    path = marker_path(bin_dir)
    if os.path.lexists(path):
        return False
    with open(path, "w", encoding="utf-8") as f:
        f.write("1\n")
    return True


def check_voice_engine(bin_dir: str) -> str:
    """"none" (no engine files), "unrecorded" (built before the record), "ok" or "changed"."""
    if not _engine_file_names(bin_dir):
        return "none"
    if _link_leaves_folder(bin_dir):
        return "changed"
    path = record_path(bin_dir)
    if not os.path.lexists(path):
        # No record: either it never existed (built before records were kept: trusted once) or it was deleted.
        return "changed" if os.path.lexists(marker_path(bin_dir)) else "unrecorded"
    try:
        with open(path, encoding="utf-8") as f:
            saved = json.load(f).get("files")
        if not isinstance(saved, dict):
            return "changed"
        return "ok" if saved == _fingerprint(bin_dir) else "changed"
    except (OSError, ValueError, AttributeError, RecursionError):
        return "changed"


def engine_record_source(bin_dir: str) -> str:
    """Who wrote the record: "build" (a build did), "first_use" (the start-up check wrote it from the files it
    found), or "" (no record, or one that cannot be read)."""
    try:
        with open(record_path(bin_dir), encoding="utf-8") as f:
            source = json.load(f).get("source")
    except (OSError, ValueError, AttributeError, RecursionError):
        return ""
    return source if isinstance(source, str) else ""


def built_by_a_build(bin_dir: str) -> bool:
    """True when the record reads "ok" and a build wrote it (not the "trusted once" check)."""
    return check_voice_engine(bin_dir) == "ok" and engine_record_source(bin_dir) == "build"


def voice_engine_changed(bin_dir: str) -> bool:
    return check_voice_engine(bin_dir) == "changed"
