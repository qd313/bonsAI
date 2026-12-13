"""Title: Watching Steam's screenshot folders for a new picture

Purpose: Once a second, while every gate is open, look at Steam's own screenshot folders and send the
screen one small message per burst of new pictures, so the screen can tell the person "a picture was just
taken, tap to ask about it". The message is the event ``bonsai_new_screenshot`` with ``{"seq", "mtime"}``
and nothing else: no path, no file name, no folder, no game number, no Steam user number.
Used for: main.py. ``save_settings`` and ``set_kids_lock_state`` call ``refresh`` (and
``set_kids_lock_state`` first ``note_lock_reported``), ``clear_plugin_data`` calls ``refresh`` before and
after the wipe, ``_unload`` calls ``stop``. ``media_desktop_rpc.take_steam_screenshot`` calls ``own_capture_started``
and ``own_capture_ended`` around bonsAI's own capture.
Solves: A picture taken with Steam's own button (Steam + R1) was only found when the person opened bonsAI
and asked. This is the half of the notice that sees the picture appear; the screen half (plan 110d, lane
NB) shows the notice.
How it works: 1. Four gates, all required, checked at every ``refresh``: the setting
``screenshot_notice_enabled`` is exactly True; the permission "Read game & screenshot context"
(``media_library_access``) is on; the Kids lock has been reported by the screen since this load; and the lock
is off. One closed gate means the one task is cancelled and nothing is read, listed or queued.
2. The watch keeps one map of Steam's folders: each ``userdata/<user>/760/remote``, each game folder in it and
each ``screenshots`` folder in a game folder. Every look it only reads the folders' own times (about twenty
reads on the Deck). A folder whose time moved is listed again; when a folder above ``screenshots`` moved, the
map is rebuilt first (a game's folder and its ``screenshots`` folder appear in two steps with its first
picture). Links are never followed; real paths are compared, because on the Deck one root is a link to the
other.
3. Every picture there at the start is known and never announced. A new one is announced on the first look
where its size is above zero and has not moved since the look before (a half-written file waits), and only if
its file time is within ``FRESH_WINDOW_S`` of now and no more than ``CLOCK_ALLOWANCE_S`` ahead.
4. One message per burst: a picture less than ``BURST_QUIET_S`` after the last one sends nothing and restarts
the quiet time.
5. bonsAI's own capture is skipped by time, never by name: a picture first found while
``take_steam_screenshot`` runs, or within ``OWN_CAPTURE_GRACE_S`` after it returns, is marked known. (The rig's
placed pictures are named ``bonsai-placed-...`` and must still be announced.)
6. The log says only that the watch started or stopped, and why ("switch", "permission", "lock", "unload",
"cleared").
Does not: read a picture's contents, read anything outside Steam's screenshot folders, send a path, install
or import anything outside the standard library, or keep anything after a stop (the task is cancelled and
awaited; at most the one look already running in a worker thread finishes, and its result is dropped).
"""

from __future__ import annotations

import asyncio
import os
import stat as stat_module
import time
from collections.abc import Awaitable, Callable, Iterable
from typing import Any, Optional

from backend.core.async_task_lifecycle import cancel_and_await
from backend.core.capabilities import capability_enabled, kids_lock_active
from backend.media.screenshot_media import SUPPORTED_IMAGE_EXTENSIONS

try:  # the Decky host provides its own log and the message channel; a plain test run falls back
    import decky

    logger = decky.logger
except ImportError:  # pragma: no cover - only outside the Decky host
    import logging

    decky = None  # type: ignore[assignment]
    logger = logging.getLogger(__name__)

EVENT_NAME = "bonsai_new_screenshot"
SWITCH_KEY = "screenshot_notice_enabled"
WATCH_TICK_S = 1.0
BURST_QUIET_S = 10.0
OWN_CAPTURE_GRACE_S = 3.0
# The same two numbers as the screen's own freshness check (src/features/media/freshScreenshot.ts): a picture
# older than this is not announced, because the tap could not find it.
FRESH_WINDOW_S = 120.0
CLOCK_ALLOWANCE_S = 5.0
# Growth caps: a folder with a huge or odd tree must not make the watch grow without end.
MAX_ENTRIES_LISTED = 20_000  # entries read from one screenshots folder
MAX_PENDING = 200  # new pictures waiting for their size to settle
MAX_FOLDERS = 2_000  # folders watched
MAX_EMPTY_LOOKS = 30  # looks a new picture may stay at size zero before it is dropped

_TASK_ATTR = "_screenshot_watch_task"
_ROOT, _REMOTE, _GAME, _SHOTS = "root", "remote", "game", "shots"

Emit = Callable[[dict], Awaitable[Any]]

_lock_reported = False
_seq = 0


def note_lock_reported() -> None:
    """The screen has told the back end whether the Kids lock is on (either answer). Arms the watch."""
    global _lock_reported
    _lock_reported = True


def _next_seq() -> int:
    global _seq
    _seq += 1
    return _seq


def default_roots() -> list[str]:
    """Steam's two userdata roots (on the Deck the second is a link to the first)."""
    home = os.path.expanduser("~")
    return [
        os.path.join(home, ".local", "share", "Steam", "userdata"),
        os.path.join(home, ".steam", "steam", "userdata"),
    ]


def watch_allowed(settings: Any) -> bool:
    """True when the person's switch is on and the screenshot permission is on (the Kids lock denies the latter)."""
    if not isinstance(settings, dict):
        return False
    return settings.get(SWITCH_KEY) is True and capability_enabled(settings, "media_library_access")


def _closed_reason(settings: Any) -> Optional[str]:
    """None when all four gates are open, else the word for the first closed one."""
    if kids_lock_active() or not _lock_reported:
        return "lock"
    if not isinstance(settings, dict) or settings.get(SWITCH_KEY) is not True:
        return "switch"
    if not watch_allowed(settings):
        return "permission"
    return None


class OwnCapture:
    """Tracks bonsAI's own screenshot capture so its files are skipped by time (never by name)."""

    def __init__(self, grace_s: float = OWN_CAPTURE_GRACE_S, mono: Callable[[], float] = time.monotonic) -> None:
        self._grace_s = grace_s
        self._mono = mono
        self._running = 0
        self._ended_at: Optional[float] = None

    def started(self) -> None:
        self._running += 1

    def ended(self) -> None:
        self._running = max(0, self._running - 1)
        self._ended_at = self._mono()

    def active(self, now: float) -> bool:
        """True while a capture runs and for the grace after the last one ended."""
        if self._running > 0:
            return True
        return self._ended_at is not None and now - self._ended_at < self._grace_s


OWN_CAPTURE = OwnCapture()


def own_capture_started() -> None:
    OWN_CAPTURE.started()


def own_capture_ended() -> None:
    OWN_CAPTURE.ended()


def _is_plain_dir(path: str) -> bool:
    return os.path.isdir(path) and not os.path.islink(path)


def _subdirs(path: str) -> list[str]:
    """Names of the plain (not linked) folders directly inside ``path``; empty on any error."""
    out: list[str] = []
    try:
        with os.scandir(path) as it:
            for entry in it:
                try:
                    if entry.is_dir(follow_symlinks=False):
                        out.append(entry.name)
                except OSError:
                    continue
    except OSError:
        pass
    return out


def _discover(roots: Iterable[str]) -> dict[str, str]:
    """Real path -> kind for each root, each user's 760/remote, each game folder and each screenshots folder."""
    found: dict[str, str] = {}
    for root in roots:
        if not os.path.isdir(root):
            continue
        real_root = os.path.realpath(root)
        found[real_root] = _ROOT
        for user in _subdirs(real_root):
            if len(found) >= MAX_FOLDERS:
                return found
            remote = os.path.join(real_root, user, "760", "remote")
            if not user.isdigit() or not _is_plain_dir(os.path.join(real_root, user, "760")) or not _is_plain_dir(remote):
                continue
            found[remote] = _REMOTE
            for app in _subdirs(remote):
                if len(found) >= MAX_FOLDERS:
                    return found
                game = os.path.join(remote, app)
                found[game] = _GAME
                shots = os.path.join(game, "screenshots")
                if _is_plain_dir(shots):
                    found[shots] = _SHOTS
    return found


def _mtime_ns(path: str) -> Optional[int]:
    try:
        return os.stat(path).st_mtime_ns
    except OSError:
        return None


def _list_pictures(folder: str) -> dict[str, int]:
    """Picture name -> size in one screenshots folder. Links, folders (thumbnails) and other endings are left out."""
    pictures: dict[str, int] = {}
    try:
        with os.scandir(folder) as it:
            for read, entry in enumerate(it):
                if read >= MAX_ENTRIES_LISTED:
                    break
                try:
                    if entry.is_symlink() or not entry.is_file(follow_symlinks=False):
                        continue
                    if os.path.splitext(entry.name)[1].lower() not in SUPPORTED_IMAGE_EXTENSIONS:
                        continue
                    pictures[entry.name] = entry.stat(follow_symlinks=False).st_size
                except OSError:
                    continue
    except OSError:
        pass
    return pictures


class ScreenshotWatch:
    """The folder watch. ``look`` is one pass (blocking, run in a worker thread); ``run`` is the loop."""

    def __init__(
        self,
        emit: Emit,
        roots: Optional[Iterable[str]] = None,
        *,
        tick_s: Optional[float] = None,
        quiet_s: Optional[float] = None,
        clock: Callable[[], float] = time.time,
        mono: Callable[[], float] = time.monotonic,
        own_capture: Optional[OwnCapture] = None,
    ) -> None:
        self._emit = emit
        self._roots = list(default_roots() if roots is None else roots)
        self._tick_s = WATCH_TICK_S if tick_s is None else tick_s
        self._quiet_s = BURST_QUIET_S if quiet_s is None else quiet_s
        self._clock = clock
        self._mono = mono
        self._own = OWN_CAPTURE if own_capture is None else own_capture
        self._watch: dict[str, str] = {}
        self._times: dict[str, Optional[int]] = {}
        self._known: dict[str, dict[str, int]] = {}
        self._pending: dict[tuple[str, str], tuple[int, int]] = {}  # (size at the last look, looks at size 0)
        self._last_picture_at: Optional[float] = None
        self._emit_failure_logged = False

    def prime(self) -> None:
        """Everything already there is known and never announced."""
        self._watch = _discover(self._roots)
        self._times = {f: _mtime_ns(f) for f in self._watch}
        self._known = {f: _list_pictures(f) for f, kind in self._watch.items() if kind == _SHOTS}
        self._pending = {}

    def _moved(self, folder: str, wall: float) -> bool:
        """The folder's time moved, or is so recent that a second change in the same clock step could hide."""
        now_ns = _mtime_ns(folder)
        if now_ns != self._times.get(folder):
            return True
        return now_ns is not None and 0 <= wall - now_ns / 1e9 < 2 * self._tick_s

    def look(self) -> Optional[dict]:
        """One pass over the folders. Returns the message to send, or None."""
        wall, mono = self._clock(), self._mono()
        changed = [f for f in self._watch if self._moved(f, wall)]
        if any(self._watch[f] != _SHOTS for f in changed):
            fresh = _discover(self._roots)
            for folder, kind in fresh.items():
                if folder not in self._watch:
                    self._times[folder] = None  # a folder that just appeared: all it holds is new
                    if kind == _SHOTS:
                        self._known[folder] = {}
            for folder in [f for f in self._watch if f not in fresh]:
                self._times.pop(folder, None)
                self._known.pop(folder, None)
            self._pending = {k: v for k, v in self._pending.items() if k[0] in fresh}
            self._watch = fresh
            changed = [f for f in self._watch if self._moved(f, wall)]
        capturing = self._own.active(mono)
        for folder in changed:
            self._times[folder] = _mtime_ns(folder)
            if self._watch[folder] != _SHOTS:
                continue
            pictures = _list_pictures(folder)
            if not capturing:
                for name in set(pictures) - set(self._known.get(folder, {})):
                    if len(self._pending) >= MAX_PENDING:
                        break  # the rest stay known and are never announced
                    self._pending[(folder, name)] = (-1, 0)
            self._known[folder] = pictures
        newest: Optional[float] = None
        for (folder, name), (last, empty_looks) in list(self._pending.items()):
            try:
                info = os.lstat(os.path.join(folder, name))
            except OSError:
                del self._pending[(folder, name)]
                continue
            if not stat_module.S_ISREG(info.st_mode):
                del self._pending[(folder, name)]
            elif info.st_size > 0 and info.st_size == last:
                del self._pending[(folder, name)]
                age = wall - info.st_mtime
                if -CLOCK_ALLOWANCE_S <= age <= FRESH_WINDOW_S:
                    newest = info.st_mtime if newest is None else max(newest, info.st_mtime)
            elif info.st_size == 0 and empty_looks + 1 >= MAX_EMPTY_LOOKS:
                del self._pending[(folder, name)]  # never got any content: give up on it
            else:
                self._pending[(folder, name)] = (info.st_size, empty_looks + 1 if info.st_size == 0 else 0)
        if newest is None:
            return None
        quiet = self._last_picture_at is None or mono - self._last_picture_at >= self._quiet_s
        self._last_picture_at = mono
        return {"seq": _next_seq(), "mtime": newest} if quiet else None

    async def _send(self, payload: dict) -> None:
        try:
            await self._emit(payload)
        except Exception as exc:
            if not self._emit_failure_logged:
                self._emit_failure_logged = True
                logger.debug("screenshot_watch: a message could not be sent (%s)", type(exc).__name__)

    async def run(self) -> None:
        """Prime, then look every tick until cancelled or the Kids lock goes on. A failing look or message never ends the loop."""
        try:
            await asyncio.to_thread(self.prime)
        except Exception as exc:
            logger.warning("screenshot_watch: the first look failed (%s)", type(exc).__name__)
            return
        look_failure_logged = False
        while True:
            await asyncio.sleep(self._tick_s)
            if kids_lock_active():
                return  # the lock went on: end here, whatever refresh has or has not been told yet
            try:
                payload = await asyncio.to_thread(self.look)
            except Exception as exc:
                if not look_failure_logged:
                    look_failure_logged = True
                    logger.warning("screenshot_watch: a look failed (%s)", type(exc).__name__)
                continue
            if payload is not None and not kids_lock_active():
                await self._send(payload)


async def _decky_emit(payload: dict) -> None:
    await decky.emit(EVENT_NAME, payload)


async def _run_and_forget(plugin: Any, watch: ScreenshotWatch) -> None:
    try:
        await watch.run()
    finally:
        if getattr(plugin, _TASK_ATTR, None) is asyncio.current_task():
            setattr(plugin, _TASK_ATTR, None)


def _running(plugin: Any) -> bool:
    task = getattr(plugin, _TASK_ATTR, None)
    return task is not None and not task.done()


async def _stop_task(plugin: Any, reason: str) -> None:
    task = getattr(plugin, _TASK_ATTR, None)
    setattr(plugin, _TASK_ATTR, None)
    if await cancel_and_await(task):
        logger.info("screenshot_watch: stopped (%s)", reason)


async def refresh(plugin: Any, settings: Any = None, *, cleared: bool = False, emit: Optional[Emit] = None) -> None:
    """Start the one watch task when every gate is open, cancel it when any gate is closed.

    In: the plugin; the settings just saved (loaded when not given); ``cleared`` when this follows Clear all
    plugin data. Never raises into the caller: a failure here must not break a save.
    """
    try:
        if settings is None:
            settings = await plugin.load_settings()
        reason = _closed_reason(settings)
        if reason is None:
            if not _running(plugin):
                watch = ScreenshotWatch(emit or _decky_emit)
                setattr(plugin, _TASK_ATTR, asyncio.create_task(_run_and_forget(plugin, watch)))
                logger.info("screenshot_watch: started")
        elif _running(plugin):
            await _stop_task(plugin, "cleared" if cleared else reason)
    except Exception as exc:
        logger.warning("screenshot_watch: could not update the watch (%s)", type(exc).__name__)


async def stop(plugin: Any) -> None:
    """The plugin is unloading: cancel the task and wait for it to be gone."""
    await _stop_task(plugin, "unload")
