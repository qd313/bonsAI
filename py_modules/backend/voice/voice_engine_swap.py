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
fails, the engine's programs are removed so a half-swapped engine is never started, the build ends with
`ENGINE_NOT_PUT_BACK_LINE` (what happened, then what to do) and the next Install voice engine builds it again. A plugin crash while the old engine waits aside leaves that spare folder; the next
build (and the first readiness check after the plugin starts) puts the old engine back if the engine folder does
not read "ok", and lets the spare folder go if it does (`recover_engine_left_aside`). A full build moves the "CPU safe" marker aside with the old engine (the caller sets it again once the new engine
has decoded); the swap never touches the shared server's pid file.

Gotchas:
 - The spare folder sits beside the engine folder (same disk) so a move is a rename, never a copy.
 - A whisper-server-only build keeps the libraries: only the server, the record and the build-tools file are
   replaced. Only a full build empties the engine folder of programs and libraries.
 - A staging folder left behind by a plugin crash is removed at the start of the next build once it is two hours old
   (a compile runs outside the lock, so a younger one may belong to a build still running). An aside folder needs no
   age: the lock covers its whole life, so one found while the lock is held was left by a crash. It carries a small
   plan file naming what was moved aside, which is how it is put back.
 - A recovery reads a plan and moves files only out of a real folder this user owns. A link or a file in an aside
   folder's place is removed, never followed; a folder someone else owns is never read (only the two-hour rule applies).
 - The engine-files lock (voice_engine_record.py) is taken when the old engine is first set aside and let go only
   by `discard()` or `restore()`; a Cancel that is waiting for it is heard every 0.2 seconds. The caller must
   always end the returned object, or nothing else could record or swap the engine again.
"""

from __future__ import annotations

import json
import os
import shutil
import time
import uuid
from typing import Any, Callable, Optional

from backend.voice.voice_engine_record import (
    ASIDE_PREFIX,
    BUILD_TOOLS_NAME,
    RECORD_NAME,
    RECORDED_MARKER_NAME,
    acquire_engine_files,
    check_voice_engine,
    engine_files_if_free,
    engine_files_locked,
    release_engine_files,
)
from backend.voice.voice_whisper_runtime import _log

STAGING_PREFIX = ".bonsai-engine-staging-"
# The folder the old engine waits in while the new one is tried. The plan file inside names what was moved aside.
PLAN_NAME = ".bonsai-aside-plan.json"
# A spare folder younger than this may belong to a build still running (the starter set's voice step and the
# Settings install do not share a lock; a build may take up to 30 minutes), so the crash sweep leaves it alone.
STAGING_SWEEP_AGE_S = 2 * 60 * 60
# "This engine decoded on this Deck's CPU". A full build moves it aside with the old engine (a failed try puts it
# back); the build sets it again only after the new engine has decoded.
CPU_SAFE_MARKER = ".bonsai_cpu_safe"
CLI_NAME = "whisper-cli"
SERVER_NAME = "whisper-server"
# What the person reads when the old engine could not be put back: what happened, then what to do. (One line under
# 160 characters: the starter set's summary keeps only a first line that long.)
ENGINE_NOT_PUT_BACK_LINE = (
    "The voice engine could not be put back as it was, so there is no voice engine now. "
    "Open Settings, Voice input and tap Install voice engine."
)


class OldEngineNotPutBack(RuntimeError):
    """The old engine could not be moved back; its programs were removed so no half-restored engine can start."""


def _remove_path(path: str) -> None:
    if os.path.isdir(path) and not os.path.islink(path):
        shutil.rmtree(path, ignore_errors=True)
    else:
        os.remove(path)


def remove_staging(staging: str) -> None:
    shutil.rmtree(staging, ignore_errors=True)


def new_staging_dir(bin_dir: str) -> str:
    """A fresh, empty spare folder beside `bin_dir`; spare folders left by an earlier crash (older than two hours,
    so never one a build still running is using) are removed first. (Aside folders are not swept here: the next
    build puts the old engine back from them first, see `recover_engine_left_aside`.)"""
    parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
    os.makedirs(parent, exist_ok=True)
    try:
        now = time.time()
        for name in os.listdir(parent):
            path = os.path.join(parent, name)
            if name.startswith(STAGING_PREFIX) and now - os.lstat(path).st_mtime > STAGING_SWEEP_AGE_S:
                remove_staging(path)
    except OSError:
        pass
    staging = os.path.join(parent, STAGING_PREFIX + uuid.uuid4().hex[:8])
    os.mkdir(staging)
    return staging


def _is_engine_file(name: str) -> bool:
    return name in (CLI_NAME, SERVER_NAME) or ".so" in name


def _old_engine_names(bin_dir: str, full: bool) -> list[str]:
    """What a build replaces: the record, its "was recorded" marker and the tools file always; programs and
    libraries on a full build. (The marker moves aside and back with the record, never apart from it.)"""
    return [
        name
        for name in os.listdir(bin_dir)
        if name in (RECORD_NAME, RECORDED_MARKER_NAME, BUILD_TOOLS_NAME)
        or (name == CPU_SAFE_MARKER and full)
        or (_is_engine_file(name) if full else name == SERVER_NAME)
    ]


def _is_old_engine_name(name: str) -> bool:
    """A plain file name a build can move aside (never a path)."""
    return (
        name == os.path.basename(name)
        and name not in ("", ".", "..")
        and (name in (RECORD_NAME, RECORDED_MARKER_NAME, BUILD_TOOLS_NAME, CPU_SAFE_MARKER) or _is_engine_file(name))
    )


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

    def __init__(self, bin_dir: str, full: bool, cancel_event: Any = None) -> None:
        self.bin_dir, self.full = bin_dir, full
        self.planned: list[str] = []  # what take() means to move aside
        self.names: list[str] = []  # what take() has moved so far
        parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
        self.folder = os.path.join(parent, ASIDE_PREFIX + uuid.uuid4().hex[:8])
        # The engine-files lock is held from here until discard() or restore(): nothing else may record or swap in
        # between. Waiting for it hears a Cancel.
        acquire_engine_files(cancel_event)
        self._holds_lock = True
        try:
            os.mkdir(self.folder)
        except BaseException:
            self._let_go_of_lock()
            raise

    def _let_go_of_lock(self) -> None:
        if self._holds_lock:
            self._holds_lock = False
            release_engine_files()

    @classmethod
    def adopt(cls, bin_dir: str, folder: str, planned: list[str], full: bool) -> "OldEngineAside":
        """The aside folder a crash left, read back: `restore()` on it puts the old engine back (the caller holds the
        engine-files lock). Only names a build could have moved aside are taken from the plan."""
        aside = cls.__new__(cls)
        aside.bin_dir, aside.full, aside.folder, aside._holds_lock = bin_dir, full, folder, False
        aside.planned = [n for n in planned if isinstance(n, str) and _is_old_engine_name(n)]
        # What is in the folder was moved aside; a planned name that is not there is still in the engine folder
        # (never moved) or already back (a put-back that was cut off): either way it stays.
        aside.names = [n for n in aside.planned if os.path.lexists(os.path.join(folder, n))]
        return aside

    def _write_plan(self) -> None:
        with open(os.path.join(self.folder, PLAN_NAME), "w", encoding="utf-8") as f:
            json.dump({"bin_dir": os.path.normpath(self.bin_dir), "full": self.full, "planned": self.planned}, f)

    def take(self) -> None:
        self.planned = _old_engine_names(self.bin_dir, self.full)
        self._write_plan()  # before the first move: a crash from here on can be put right by the next start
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

    def put_back(self) -> None:
        """`restore()`, and say so when it failed: raises `OldEngineNotPutBack` with the words the person reads."""
        if not self.restore():
            _log().warning("voice engine: the old engine could not be put back, so its programs were removed")
            raise OldEngineNotPutBack(ENGINE_NOT_PUT_BACK_LINE)

    def discard(self) -> None:
        """Remove the spare folder and let go of the engine-files lock (also what `restore()` ends with)."""
        try:
            shutil.rmtree(self.folder, ignore_errors=True)
        finally:
            self._let_go_of_lock()


def swap_in_staged_engine(
    staging: str,
    bin_dir: str,
    full: bool,
    cancel_event: Any = None,
    before_swap: Optional[Callable[[], None]] = None,
) -> OldEngineAside:
    """Replace the engine in `bin_dir` with the files in `staging` (only programs and libraries are taken).

    `full` True: every old program and library goes. `full` False: only whisper-server is replaced. The old
    files are not deleted: they wait in the returned `OldEngineAside` until the caller has tried the new engine
    and calls `discard()` (it passed) or `restore()` (it did not). If a file cannot be moved in, the old engine
    is put back here and the error is raised.

    The engine-files lock is taken first (a Cancel is heard while it waits) and stays held until the caller ends
    the returned object. `before_swap`, if given, runs once the lock is held and before anything is moved; if it
    raises, nothing has changed and the lock is let go.
    """
    os.makedirs(bin_dir, exist_ok=True)
    wanted = [n for n in sorted(os.listdir(staging)) if (_is_engine_file(n) if full else n == SERVER_NAME)]
    aside = OldEngineAside(bin_dir, full, cancel_event)
    if before_swap is not None:
        try:
            before_swap()
        except BaseException:
            aside.discard()  # nothing was moved: the old engine is untouched
            raise
    try:
        aside.take()
        for name in wanted:
            os.replace(os.path.join(staging, name), os.path.join(bin_dir, name))
    except OSError:
        aside.put_back()  # raises its own error (the person must be told) if even that fails
        raise
    return aside


def _read_plan(folder: str) -> Optional[dict]:
    try:
        with open(os.path.join(folder, PLAN_NAME), encoding="utf-8") as f:
            plan = json.load(f)
    except (OSError, ValueError, RecursionError):
        return None
    ok = isinstance(plan, dict) and isinstance(plan.get("bin_dir"), str) and isinstance(plan.get("planned"), list)
    return plan if ok and isinstance(plan.get("full"), bool) else None


def _owned_by_us(path_stat: os.stat_result) -> bool:
    """True when this process's user owns it (no owner to ask on a system without users: then true)."""
    geteuid = getattr(os, "geteuid", None)
    return geteuid is None or path_stat.st_uid == geteuid()


def _aside_kind(path: str) -> str:
    """"ours" for a real folder this user owns (the only kind a recovery reads a plan from and moves files out of),
    "foreign" for a real folder someone else owns, "stray" for a link or a file wearing an aside folder's name (never
    followed: a link in a folder's place could lead a put-back to files anywhere)."""
    try:
        st = os.lstat(path)
    except OSError:
        return "stray"
    if not os.path.isdir(path) or os.path.islink(path):
        return "stray"
    return "ours" if _owned_by_us(st) else "foreign"


def _remove_stray(path: str) -> None:
    """Take away a link or a file in an aside folder's place: only the link itself goes, never what it points at."""
    try:
        os.remove(path)
    except OSError:
        pass


def _aside_folders(bin_dir: str) -> list[str]:
    """Every name beside `bin_dir` that wears an aside folder's prefix (`_aside_kind` says which are real folders)."""
    parent = os.path.dirname(bin_dir.rstrip(os.sep)) or "."
    try:
        names = os.listdir(parent)
    except OSError:
        return []
    return [os.path.join(parent, n) for n in sorted(names) if n.startswith(ASIDE_PREFIX)]


def _put_right_what_a_crash_left(bin_dir: str) -> None:
    """With the engine-files lock held: deal with every aside folder beside `bin_dir`."""
    for folder in _aside_folders(bin_dir):  # listed again now that the lock is held
        kind = _aside_kind(folder)
        if kind == "stray":
            _remove_stray(folder)
            continue
        plan = _read_plan(folder) if kind == "ours" else None  # a folder someone else owns is never read for a plan
        if plan is None or os.path.normpath(plan["bin_dir"]) != os.path.normpath(bin_dir):
            # Not ours to read (no plan, or another engine folder): only the old rule, two hours without a change.
            try:
                if time.time() - os.lstat(folder).st_mtime > STAGING_SWEEP_AGE_S:
                    shutil.rmtree(folder, ignore_errors=True)
            except OSError:
                pass
            continue
        if check_voice_engine(bin_dir) == "ok":
            # The engine folder is whole and matches its record: the new engine was finished (or the old one was
            # never touched). The old copy is not needed, and a half-removed one must never be put over it.
            shutil.rmtree(folder, ignore_errors=True)
            continue
        aside = OldEngineAside.adopt(bin_dir, folder, plan["planned"], plan["full"])
        if aside.restore():
            _log().info("voice engine: a build was cut off while the old engine waited aside, so the old engine was put back")
            verdict = check_voice_engine(bin_dir)
            if verdict not in ("ok", "unrecorded", "none"):
                _log().warning("voice engine: after the old engine was put back the folder reads %s, so it will not be started", verdict)
        else:
            _log().warning("voice engine: the old engine left aside by a cut-off build could not be put back")


def recover_engine_left_aside(bin_dir: str, cancel_event: Any = None, wait: bool = True) -> bool:
    """Put the old engine back if a build was cut off (a crash) while it waited aside, before anything else changes.

    A spare folder with a plan file is read with the engine-files lock held: if the engine folder does not read "ok",
    the files moved aside come back and what the cut-off build had put in goes; if it reads "ok", the spare folder
    is just removed. With `wait` False a busy lock (a build in this plugin is swapping right now) means nothing is
    done and False is returned; with `wait` True it waits, hearing a Cancel. True when there was nothing to do or it
    was done."""
    if not _aside_folders(bin_dir):
        return True
    if wait:
        with engine_files_locked(cancel_event):
            _put_right_what_a_crash_left(bin_dir)
        return True
    with engine_files_if_free() as free:
        if free:
            _put_right_what_a_crash_left(bin_dir)
        return free


_looked_at_after_start: set[str] = set()


def recover_engine_once_after_start(bin_dir: str) -> None:
    """The first readiness check after the plugin starts: put right a build that was cut off while the old engine
    waited aside, so the microphone does not wait for the next Install. Looks once per engine folder; never waits
    for a busy lock (it asks again at the next check) and never lets a problem here break the readiness check."""
    if bin_dir in _looked_at_after_start:
        return
    try:
        if recover_engine_left_aside(bin_dir, wait=False):
            _looked_at_after_start.add(bin_dir)
    except Exception:  # noqa: BLE001 -- the readiness check goes on; the next build tries again
        _looked_at_after_start.add(bin_dir)
        _log().warning("voice engine: could not look for an old engine left aside by a cut-off build")


def remove_engine_left_aside(bin_dir: str, cancel_event: Any = None) -> None:
    """For a reinstall that removes the engine on purpose: let go of any spare folder an earlier crash left, so the next
    build does not put that old engine back. Takes the engine-files lock (re-entrant, so a caller that already holds it
    for the removal may call this inside it); a Cancel waiting for the lock is heard."""
    with engine_files_locked(cancel_event):
        for folder in _aside_folders(bin_dir):
            if _aside_kind(folder) == "stray":
                _remove_stray(folder)
            else:
                shutil.rmtree(folder, ignore_errors=True)
