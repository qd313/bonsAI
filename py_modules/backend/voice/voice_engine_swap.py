"""Title: Building the voice engine in a spare folder, then swapping it in

Purpose: The voice engine is compiled inside a podman container that copies the finished programs out to a
folder on this Deck. This file gives that copy-out a fresh spare ("staging") folder beside the engine folder,
and, only after the compile has finished well, swaps the new files into the engine folder in one quick step:
the old programs, every old library, the old record and the old build-tools file are moved aside first (not
deleted), then the new files are moved in. The caller tries the new engine and then either lets the old one go
or puts it back.

Used for: voice_engine_build_service.py (both the full build and the whisper-server-only build).

Solves: Two things the 2026-11-17 security review found. The build used to copy over the engine folder and
never emptied it, so a library left by an earlier build stayed there, was loaded by the engine programs
before anything else, and was then written into the record as approved. And a Cancel in the middle of the
copy could leave cut-off files that an engine with no record yet would "trust once". Now the engine folder
only changes after a good compile; a Cancel or a failed build deletes the spare folder and leaves the old
engine exactly as it was.

Does not: Run the compile or the test of the new engine, write the record or tell the person anything
(voice_engine_build_service.py does). If a file cannot be moved in, the old engine is put back; if even that
fails, the engine's programs are removed so a half-swapped engine is never started, and the next Install
voice engine builds it again. A plugin crash while the old engine waits aside leaves that spare folder, which
the next build removes once it is two hours old (the old engine is then gone; Install voice engine rebuilds it).
A full build moves the "CPU safe" marker aside with the old engine (the caller sets it again once the new engine
has decoded); the swap never touches the shared server's pid file.

Gotchas:
 - The spare folder sits beside the engine folder (same disk) so a move is a rename, never a copy.
 - A whisper-server-only build keeps the libraries: only the server, the record and the build-tools file are
   replaced. Only a full build empties the engine folder of programs and libraries.
 - A spare folder (or an aside folder) left behind by a plugin crash is removed at the start of the next build.
"""

from __future__ import annotations

import os
import shutil
import time
import uuid

from backend.voice.voice_engine_record import BUILD_TOOLS_NAME, RECORD_NAME

STAGING_PREFIX = ".bonsai-engine-staging-"
# The folder the old engine waits in while the new one is tried (same sweep rule as the spare folder).
ASIDE_PREFIX = ".bonsai-engine-old-"
# A spare folder younger than this may belong to a build still running (the starter set's voice step and the
# Settings install do not share a lock; a build may take up to 30 minutes), so the crash sweep leaves it alone.
STAGING_SWEEP_AGE_S = 2 * 60 * 60
# "This engine decoded on this Deck's CPU". A full build moves it aside with the old engine (a failed try puts it
# back); the build sets it again only after the new engine has decoded.
CPU_SAFE_MARKER = ".bonsai_cpu_safe"
CLI_NAME = "whisper-cli"
SERVER_NAME = "whisper-server"


def _remove_path(path: str) -> None:
    if os.path.isdir(path) and not os.path.islink(path):
        shutil.rmtree(path, ignore_errors=True)
    else:
        os.remove(path)


def remove_staging(staging: str) -> None:
    shutil.rmtree(staging, ignore_errors=True)


def new_staging_dir(bin_dir: str) -> str:
    """A fresh, empty spare folder beside `bin_dir`; spare folders left by an earlier crash (older than two hours,
    so never one a build still running is using) are removed first."""
    parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
    os.makedirs(parent, exist_ok=True)
    try:
        now = time.time()
        for name in os.listdir(parent):
            path = os.path.join(parent, name)
            if name.startswith((STAGING_PREFIX, ASIDE_PREFIX)) and now - os.lstat(path).st_mtime > STAGING_SWEEP_AGE_S:
                remove_staging(path)
    except OSError:
        pass
    staging = os.path.join(parent, STAGING_PREFIX + uuid.uuid4().hex[:8])
    os.mkdir(staging)
    return staging


def _is_engine_file(name: str) -> bool:
    return name in (CLI_NAME, SERVER_NAME) or ".so" in name


def _old_engine_names(bin_dir: str, full: bool) -> list[str]:
    """What a build replaces: the record and tools file always; programs and libraries on a full build."""
    return [
        name
        for name in os.listdir(bin_dir)
        if name in (RECORD_NAME, BUILD_TOOLS_NAME)
        or (name == CPU_SAFE_MARKER and full)
        or (_is_engine_file(name) if full else name == SERVER_NAME)
    ]


def _remove_programs(bin_dir: str) -> None:
    for name in (CLI_NAME, SERVER_NAME):
        try:
            os.remove(os.path.join(bin_dir, name))
        except OSError:
            pass


class OldEngineAside:
    """The old engine's files, kept in a spare folder beside the engine folder while the new engine is tried.

    `restore()` puts the old engine back exactly as it was; `discard()` lets it go once the new one has passed.
    Either one removes the spare folder, so nothing is left aside after a success, a failure or a Cancel.
    """

    def __init__(self, bin_dir: str, full: bool) -> None:
        self.bin_dir, self.full = bin_dir, full
        self.planned: list[str] = []  # what take() means to move aside
        self.names: list[str] = []  # what take() has moved so far
        parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
        self.folder = os.path.join(parent, ASIDE_PREFIX + uuid.uuid4().hex[:8])
        os.mkdir(self.folder)

    def take(self) -> None:
        self.planned = _old_engine_names(self.bin_dir, self.full)
        for name in self.planned:
            os.replace(os.path.join(self.bin_dir, name), os.path.join(self.folder, name))
            self.names.append(name)

    def restore(self) -> bool:
        """Remove what the new build put in, move the old files back. If a file cannot be moved back, the engine's
        programs are removed (best effort) so a half-restored engine is never started; returns False then."""
        ok = True
        try:
            # A file that was planned but not moved aside is still the OLD engine's own file: it stays.
            still_old = set(self.planned) - set(self.names)
            for name in _old_engine_names(self.bin_dir, self.full):
                if name not in still_old:
                    _remove_path(os.path.join(self.bin_dir, name))
            for name in self.names:
                os.replace(os.path.join(self.folder, name), os.path.join(self.bin_dir, name))
        except OSError:
            ok = False
            _remove_programs(self.bin_dir)
        self.discard()
        return ok

    def discard(self) -> None:
        shutil.rmtree(self.folder, ignore_errors=True)


def swap_in_staged_engine(staging: str, bin_dir: str, full: bool) -> OldEngineAside:
    """Replace the engine in `bin_dir` with the files in `staging` (only programs and libraries are taken).

    `full` True: every old program and library goes. `full` False: only whisper-server is replaced. The old
    files are not deleted: they wait in the returned `OldEngineAside` until the caller has tried the new engine
    and calls `discard()` (it passed) or `restore()` (it did not). If a file cannot be moved in, the old engine
    is put back here and the error is raised.
    """
    os.makedirs(bin_dir, exist_ok=True)
    wanted = [n for n in sorted(os.listdir(staging)) if (_is_engine_file(n) if full else n == SERVER_NAME)]
    aside = OldEngineAside(bin_dir, full)
    try:
        aside.take()
        for name in wanted:
            os.replace(os.path.join(staging, name), os.path.join(bin_dir, name))
    except OSError:
        aside.restore()
        raise
    return aside
