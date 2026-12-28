"""Tests for the folder watch behind the notice after a Steam screenshot (plan 110d, lane NA).

Level: the real watch task (real asyncio, a 0.05 s tick) over a temp tree shaped like Steam's
``userdata/<digits>/760/remote/<app>/screenshots/``, with a recording ``emit`` standing in for the message to
the screen. The pass-by-pass rules (settle, burst, freshness, own capture) call one ``look()`` at a time with a
clock the test moves. The wiring tests drive the real ``Plugin`` methods the watch hangs off.
"""
from __future__ import annotations

import asyncio
import os
import tempfile
import time
import types
import unittest
from typing import Any, Optional
from unittest.mock import AsyncMock, patch

from backend_module_stubs import install_fcntl_and_decky_stubs

install_fcntl_and_decky_stubs()  # before anything below imports decky or main

from backend.core.capabilities import set_kids_lock_active  # noqa: E402
from backend.media import screenshot_watch as sw  # noqa: E402
from plugin_settings_file_harness import PluginSettingsFileMixin  # noqa: E402

USER = "76543210"
APP = "1168310"
PICTURE_NAME = "20261210093015_1.jpg"
ALLOWED = {"screenshot_notice_enabled": True, "capabilities": {"media_library_access": True}}


class _Tree:
    """A throwaway Steam folder: ``<tmp>/userdata/<USER>/760/remote/<app>/screenshots``."""

    def __init__(self) -> None:
        self._tmp = tempfile.TemporaryDirectory()
        self.root = os.path.join(self._tmp.name, "userdata")
        self.remote = os.path.join(self.root, USER, "760", "remote")
        os.makedirs(self.remote)

    def close(self) -> None:
        self._tmp.cleanup()

    def shots(self, app: str = APP) -> str:
        path = os.path.join(self.remote, app, "screenshots")
        os.makedirs(path, exist_ok=True)
        return path

    def add(self, name: str = PICTURE_NAME, *, size: int = 10, age: float = 1.0, app: str = APP) -> str:
        path = os.path.join(self.shots(app), name)
        with open(path, "wb") as f:
            f.write(b"x" * size)
        stamp = time.time() - age
        os.utime(path, (stamp, stamp))
        return path


class _Clock:
    def __init__(self) -> None:
        self.now = 1000.0

    def __call__(self) -> float:
        return self.now


class _Log:
    """Stands in for the plugin's log: keeps every formatted line."""

    def __init__(self) -> None:
        self.lines: list[str] = []

    def _add(self, msg: str, *args: Any, **_kw: Any) -> None:
        self.lines.append(msg % args if args else msg)

    info = debug = warning = error = exception = _add


class _TreeCase(unittest.IsolatedAsyncioTestCase):
    def setUp(self) -> None:
        self.tree = _Tree()
        self.addCleanup(self.tree.close)
        self.log = _Log()
        patcher = patch.object(sw, "logger", self.log)
        patcher.start()
        self.addCleanup(patcher.stop)
        sw._seq = 0
        sw._lock_reported = False
        set_kids_lock_active(False)
        self.addCleanup(set_kids_lock_active, False)
        self.sent: list[dict] = []

    async def _record(self, payload: dict) -> None:
        self.sent.append(payload)

    def _watch(self, **kw: Any) -> sw.ScreenshotWatch:
        kw.setdefault("tick_s", 0.05)
        return sw.ScreenshotWatch(self._record, [self.tree.root], **kw)


class TheLookRules(_TreeCase):
    """One ``look()`` at a time: what counts as a new picture, and when the message goes."""

    def _looks(self, watch: sw.ScreenshotWatch, times: int = 2) -> list[dict]:
        out = []
        for _ in range(times):
            payload = watch.look()
            if payload:
                out.append(payload)
        return out

    def test_pictures_already_there_at_the_start_are_never_announced(self) -> None:
        self.tree.add("a.jpg")
        self.tree.add("b.png")
        watch = self._watch()
        watch.prime()
        self.assertEqual(self._looks(watch, 4), [])

    def test_one_new_picture_gives_one_message_after_its_size_held_for_a_look(self) -> None:
        watch = self._watch()
        self.tree.add("old.jpg")
        watch.prime()
        path = self.tree.add("new.jpg")
        self.assertIsNone(watch.look())  # found; size noted
        payload = watch.look()  # same size as the look before
        self.assertEqual(set(payload), {"seq", "mtime"})
        self.assertEqual(payload["seq"], 1)
        self.assertEqual(payload["mtime"], os.stat(path).st_mtime)
        self.assertEqual(self._looks(watch, 3), [])  # and never again for the same picture

    def test_a_half_written_picture_waits_until_its_size_stops_moving(self) -> None:
        watch = self._watch()
        watch.prime()
        path = self.tree.add("slow.jpg", size=0)
        self.assertEqual(self._looks(watch, 3), [])  # zero bytes: nothing yet
        with open(path, "wb") as f:
            f.write(b"x" * 5)
        self.assertEqual(self._looks(watch, 1), [])
        with open(path, "wb") as f:
            f.write(b"x" * 9)  # still growing
        self.assertEqual(self._looks(watch, 1), [])
        self.assertEqual(len(self._looks(watch, 1)), 1)  # held still for one look: now it goes

    def test_a_picture_older_than_two_minutes_is_not_announced_but_one_just_inside_is(self) -> None:
        watch = self._watch()
        watch.prime()
        self.tree.add("stale.jpg", age=sw.FRESH_WINDOW_S + 10)
        self.assertEqual(self._looks(watch, 4), [])
        self.tree.add("fresh.jpg", age=sw.FRESH_WINDOW_S - 10)
        self.assertEqual(len(self._looks(watch, 3)), 1)

    def test_a_picture_far_in_the_future_is_not_announced(self) -> None:
        watch = self._watch()
        watch.prime()
        self.tree.add("future.jpg", age=-(sw.CLOCK_ALLOWANCE_S + 30))
        self.assertEqual(self._looks(watch, 4), [])

    def test_a_tmp_file_and_the_thumbnails_folder_give_nothing(self) -> None:
        watch = self._watch()
        watch.prime()
        self.tree.add("half.jpg.tmp")
        self.tree.add("notes.txt")
        thumbs = os.path.join(self.tree.shots(), "thumbnails")
        os.makedirs(thumbs)
        with open(os.path.join(thumbs, PICTURE_NAME), "wb") as f:
            f.write(b"x" * 10)
        self.assertEqual(self._looks(watch, 4), [])

    def test_a_link_to_a_picture_outside_is_skipped(self) -> None:
        outside = os.path.join(self.tree._tmp.name, "outside.jpg")
        with open(outside, "wb") as f:
            f.write(b"x" * 10)
        watch = self._watch()
        watch.prime()
        link = os.path.join(self.tree.shots(), "linked.jpg")
        try:
            os.symlink(outside, link)
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make a symbolic link")
        self.assertEqual(self._looks(watch, 4), [])

    def test_a_game_folder_that_is_a_link_is_not_followed(self) -> None:
        outside = os.path.join(self.tree._tmp.name, "elsewhere")
        os.makedirs(os.path.join(outside, "screenshots"))
        watch = self._watch()
        watch.prime()
        try:
            os.symlink(outside, os.path.join(self.tree.remote, "999"), target_is_directory=True)
        except (OSError, NotImplementedError):
            self.skipTest("this machine cannot make a symbolic link")
        with open(os.path.join(outside, "screenshots", PICTURE_NAME), "wb") as f:
            f.write(b"x" * 10)
        self.assertEqual(self._looks(watch, 4), [])

    def test_a_game_folder_made_in_two_steps_is_caught(self) -> None:
        watch = self._watch()
        watch.prime()
        os.makedirs(os.path.join(self.tree.remote, "4242"))  # step one: the game's folder
        self.assertEqual(self._looks(watch, 2), [])
        self.tree.add("first.jpg", app="4242")  # step two: its screenshots folder, with the picture
        self.assertEqual(len(self._looks(watch, 3)), 1)

    def test_a_game_folder_made_whole_with_its_picture_is_caught(self) -> None:
        watch = self._watch()
        watch.prime()
        self.tree.add("first.jpg", app="5151")
        self.assertEqual(len(self._looks(watch, 3)), 1)

    def test_a_bonsai_placed_picture_is_announced(self) -> None:
        watch = self._watch()
        watch.prime()
        self.tree.add("bonsai-placed-1.png")
        self.assertEqual(len(self._looks(watch, 3)), 1)

    def test_three_pictures_in_ten_seconds_give_one_message_and_a_later_one_gives_a_second(self) -> None:
        mono = _Clock()
        watch = self._watch(mono=mono)
        watch.prime()
        sent = []

        def take(at: float, name: str) -> None:
            mono.now = at
            self.tree.add(name)
            sent.extend(self._looks(watch, 2))

        take(0.0, "p1.jpg")
        take(3.0, "p2.jpg")
        take(6.0, "p3.jpg")
        self.assertEqual([m["seq"] for m in sent], [1])
        take(15.9, "p4.jpg")  # 9.9 s after the last picture: still the same burst
        self.assertEqual([m["seq"] for m in sent], [1])
        take(26.0, "p5.jpg")  # a full ten seconds after the last one
        self.assertEqual([m["seq"] for m in sent], [1, 2])

    def _capture_world(self) -> tuple[_Clock, sw.OwnCapture, sw.ScreenshotWatch]:
        mono = _Clock()
        own = sw.OwnCapture(grace_s=3.0, mono=mono)
        watch = self._watch(mono=mono, own_capture=own)
        watch.prime()
        return mono, own, watch

    def test_a_picture_during_bonsais_own_capture_and_inside_its_grace_gives_nothing(self) -> None:
        mono, own, watch = self._capture_world()
        own.started()
        self.tree.add("20261210-093015.png")  # bonsAI's own file, mid-capture
        self.assertEqual(self._looks(watch, 3), [])
        mono.now = 100.0
        own.ended()
        mono.now = 102.9
        self.tree.add("20261210-093015.jpg")  # the converted file, inside the grace
        self.assertEqual(self._looks(watch, 3), [])

    def test_a_picture_after_the_grace_is_announced(self) -> None:
        mono, own, watch = self._capture_world()
        own.started()
        mono.now = 100.0
        own.ended()
        mono.now = 103.1
        self.tree.add("steam-own.jpg")
        self.assertEqual(len(self._looks(watch, 3)), 1)

    def test_a_vanishing_picture_does_not_break_the_look(self) -> None:
        watch = self._watch()
        watch.prime()
        path = self.tree.add("gone.jpg")
        watch.look()
        os.remove(path)
        self.assertEqual(self._looks(watch, 3), [])


class _FakeEntry:
    def __init__(self, name: str, *, link: bool = False, file: bool = True, directory: bool = False) -> None:
        self.name, self._link, self._file, self._dir = name, link, file, directory

    def is_symlink(self) -> bool:
        return self._link

    def is_file(self, follow_symlinks: bool = True) -> bool:
        return self._file and (follow_symlinks or not self._link)

    def is_dir(self, follow_symlinks: bool = True) -> bool:
        return self._dir and (follow_symlinks or not self._link)

    def stat(self, follow_symlinks: bool = True) -> Any:
        return types.SimpleNamespace(st_size=7)


class _FakeScan:
    def __init__(self, entries: list) -> None:
        self._entries = entries

    def __enter__(self) -> Any:
        return iter(self._entries)

    def __exit__(self, *_a: Any) -> None:
        return None


class LinksAreNeverFollowed(unittest.TestCase):
    """Made with stand-in folder entries, so it runs on a machine that cannot make a real link."""

    def test_a_linked_picture_is_left_out_of_a_listing(self) -> None:
        entries = [_FakeEntry("real.jpg"), _FakeEntry("linked.jpg", link=True), _FakeEntry("notes.txt")]
        with patch.object(os, "scandir", lambda _p: _FakeScan(entries)):
            self.assertEqual(sw._list_pictures("any"), {"real.jpg": 7})

    def test_a_linked_folder_is_left_out_of_the_folders_to_watch(self) -> None:
        entries = [
            _FakeEntry("1168310", file=False, directory=True),
            _FakeEntry("999", link=True, file=False, directory=True),
        ]
        with patch.object(os, "scandir", lambda _p: _FakeScan(entries)):
            self.assertEqual(sw._subdirs("any"), ["1168310"])


class TheGrowthCaps(_TreeCase):
    """Each limit, with a small number patched in so the test needs only a few files."""

    def _looks(self, watch: sw.ScreenshotWatch, times: int) -> list[dict]:
        return [m for m in (watch.look() for _ in range(times)) if m]

    def test_a_folder_is_read_only_up_to_the_entry_cap(self) -> None:
        for i in range(8):
            self.tree.add(f"p{i}.jpg")
        with patch.object(sw, "MAX_ENTRIES_LISTED", 3):
            self.assertEqual(len(sw._list_pictures(self.tree.shots())), 3)
        self.assertEqual(len(sw._list_pictures(self.tree.shots())), 8)

    def test_no_more_new_pictures_wait_than_the_pending_cap(self) -> None:
        watch = self._watch()
        watch.prime()
        for i in range(6):
            self.tree.add(f"p{i}.jpg")
        with patch.object(sw, "MAX_PENDING", 2):
            watch.look()
        self.assertEqual(len(watch._pending), 2)

    def test_no_more_folders_are_watched_than_the_folder_cap(self) -> None:
        for app in range(8):
            self.tree.add(app=str(100 + app))
        self.assertGreater(len(sw._discover([self.tree.root])), 10)
        with patch.object(sw, "MAX_FOLDERS", 5):
            self.assertLessEqual(len(sw._discover([self.tree.root])), 6)

    def test_no_more_user_folders_are_watched_than_the_folder_cap(self) -> None:
        for user in range(8):
            os.makedirs(os.path.join(self.tree.root, str(1000 + user), "760", "remote"))
        self.assertEqual(len(sw._discover([self.tree.root])), 10)
        with patch.object(sw, "MAX_FOLDERS", 4):
            self.assertLessEqual(len(sw._discover([self.tree.root])), 4)

    def test_a_picture_that_stays_empty_is_dropped_and_never_announced_later(self) -> None:
        watch = self._watch()
        watch.prime()
        path = self.tree.add("empty.jpg", size=0)
        with patch.object(sw, "MAX_EMPTY_LOOKS", 3):
            self._looks(watch, 5)
            self.assertEqual(watch._pending, {})
        with open(path, "wb") as f:
            f.write(b"x" * 10)
        self.assertEqual(self._looks(watch, 4), [])

    def test_a_picture_empty_for_fewer_looks_than_the_cap_still_goes_when_it_fills(self) -> None:
        watch = self._watch()
        watch.prime()
        path = self.tree.add("slow.jpg", size=0)
        with patch.object(sw, "MAX_EMPTY_LOOKS", 5):
            self._looks(watch, 2)
            with open(path, "wb") as f:
                f.write(b"x" * 10)
            self.assertEqual(len(self._looks(watch, 3)), 1)


class TheRunningWatch(_TreeCase):
    """The real task: ``refresh`` starts it, a gate closing ends it, nothing is read while a gate is closed."""

    async def asyncSetUp(self) -> None:
        self.plugin = types.SimpleNamespace(load_settings=AsyncMock(return_value=ALLOWED))
        for attr, value in (("WATCH_TICK_S", 0.05), ("default_roots", lambda: [self.tree.root])):
            p = patch.object(sw, attr, value)
            p.start()
            self.addCleanup(p.stop)
        self._count_ticks()
        self.addAsyncCleanup(sw.stop, self.plugin)

    def _count_ticks(self) -> None:
        """The watcher's own clock: one tick for the start-up pass, one for each later look, however slow the PC is."""
        self.ticks = 0
        for name in ("prime", "look"):
            def counted(watch, _real=getattr(sw.ScreenshotWatch, name)):
                try:
                    return _real(watch)
                finally:
                    self.ticks += 1
            p = patch.object(sw.ScreenshotWatch, name, counted)
            p.start()
            self.addCleanup(p.stop)

    async def _until(self, met, what: str = "the watcher got there") -> None:
        for _ in range(2000):  # 20 s, only so that a watcher that stopped fails instead of hanging
            if met():
                return
            await asyncio.sleep(0.01)
        self.fail(f"never: {what}, after {self.ticks} ticks")

    async def _open_gates(self, settings: Optional[dict] = None) -> None:
        sw.note_lock_reported()
        await sw.refresh(self.plugin, ALLOWED if settings is None else settings, emit=self._record)

    def _task(self) -> Optional[asyncio.Task]:
        return getattr(self.plugin, "_screenshot_watch_task", None)

    async def _wait_for(self, count: int) -> None:
        await self._until(lambda: len(self.sent) >= count, f"{count} messages")

    async def test_a_new_picture_brings_exactly_one_message_within_three_ticks(self) -> None:
        self.tree.add("old.jpg")
        await self._open_gates()
        await self._until(lambda: self.ticks >= 2)  # the start-up pass has taken its note of what is there
        placed_at = self.ticks
        self.tree.add()
        await self._wait_for(1)
        sent_at = self.ticks
        await self._until(lambda: self.ticks >= sent_at + 8)  # and no second message for the same picture
        self.assertEqual([m["seq"] for m in self.sent], [1])
        self.assertEqual(set(self.sent[0]), {"seq", "mtime"})
        # One tick may be under way when the picture lands, one sees it, one finds it unchanged and sends.
        self.assertLessEqual(sent_at - placed_at, 3, "a placed picture should show within a few ticks")

    async def test_a_message_that_cannot_be_sent_does_not_end_the_watch(self) -> None:
        calls = []

        async def flaky(payload: dict) -> None:
            calls.append(payload)
            if len(calls) == 1:
                raise RuntimeError("the channel is not ready")

        sw.note_lock_reported()
        watch = sw.ScreenshotWatch(flaky, [self.tree.root], tick_s=0.02, quiet_s=0.0)
        task = asyncio.create_task(watch.run())
        self.addCleanup(task.cancel)
        await self._until(lambda: self.ticks >= 2)
        self.tree.add("one.jpg")
        await self._until(lambda: len(calls) >= 1, "the first message")
        self.tree.add("two.jpg")
        await self._until(lambda: len(calls) >= 2, "the second message")
        self.assertEqual(len(calls), 2)
        self.assertFalse(task.done())
        self.assertEqual(sum("could not be sent" in line for line in self.log.lines), 1)

    async def test_each_closed_gate_means_no_task_and_no_read_of_the_tree(self) -> None:
        scans = {"n": 0}
        real_scandir, real_stat = os.scandir, os.stat

        def inside_tree(path: Any) -> bool:
            return os.path.normcase(str(path)).startswith(os.path.normcase(self.tree._tmp.name))

        def count_scandir(path: Any = ".", *a: Any, **k: Any):
            scans["n"] += inside_tree(path)
            return real_scandir(path, *a, **k)

        def count_stat(path: Any, *a: Any, **k: Any):
            scans["n"] += inside_tree(path)
            return real_stat(path, *a, **k)

        closed = {
            "switch off": dict(ALLOWED, screenshot_notice_enabled=False),
            "switch missing": {"capabilities": {"media_library_access": True}},
            "switch only 1": dict(ALLOWED, screenshot_notice_enabled=1),
            "permission off": dict(ALLOWED, capabilities={"media_library_access": False}),
        }
        self.tree.add("old.jpg")
        sw.note_lock_reported()
        with patch.object(os, "scandir", count_scandir), patch.object(os, "stat", count_stat):
            for name, settings in closed.items():
                with self.subTest(name):
                    await sw.refresh(self.plugin, settings, emit=self._record)
                    await asyncio.sleep(0.15)
                    self.assertIsNone(self._task())
            sw._lock_reported = False  # the screen has not reported the lock yet
            await sw.refresh(self.plugin, ALLOWED, emit=self._record)
            await asyncio.sleep(0.15)
            self.assertIsNone(self._task(), "lock never reported")
            sw.note_lock_reported()
            set_kids_lock_active(True)
            await sw.refresh(self.plugin, ALLOWED, emit=self._record)
            await asyncio.sleep(0.15)
            self.assertIsNone(self._task(), "lock on")
            self.assertEqual(scans["n"], 0)
        set_kids_lock_active(False)
        await sw.refresh(self.plugin, ALLOWED, emit=self._record)  # the same settings, every gate open
        self.assertIsNotNone(self._task())

    async def test_a_gate_closing_ends_the_task_at_once_and_nothing_more_is_sent(self) -> None:
        sw.note_lock_reported()
        for reason, close in (
            ("switch", lambda: self.plugin.load_settings.return_value.update(screenshot_notice_enabled=False)),
            ("permission", lambda: self.plugin.load_settings.return_value["capabilities"].update(media_library_access=False)),
            ("lock", lambda: set_kids_lock_active(True)),
        ):
            with self.subTest(reason):
                self.plugin.load_settings.return_value = {
                    "screenshot_notice_enabled": True,
                    "capabilities": {"media_library_access": True},
                }
                set_kids_lock_active(False)
                self.log.lines.clear()
                self.sent.clear()
                await sw.refresh(self.plugin, None, emit=self._record)
                task = self._task()
                self.assertIsNotNone(task)
                await asyncio.sleep(0.2)
                close()
                await sw.refresh(self.plugin, None, emit=self._record)
                self.assertTrue(task.done(), "the task must be gone as soon as the gate closes")
                self.assertIsNone(self._task())
                self.tree.add(f"after-{reason}.jpg")
                await asyncio.sleep(0.3)
                self.assertEqual(self.sent, [])
                self.assertIn(f"screenshot_watch: stopped ({reason})", self.log.lines)

    async def test_a_tick_after_the_kids_lock_goes_on_sends_nothing_even_with_no_refresh(self) -> None:
        await self._open_gates()
        task = self._task()
        await asyncio.sleep(0.2)
        set_kids_lock_active(True)  # the report arrives; refresh has not been called yet
        self.tree.add()
        await asyncio.wait({task}, timeout=20)
        self.assertEqual(self.sent, [])
        self.assertTrue(task.done(), "the loop ends itself at the next tick")
        self.assertIsNone(self._task(), "and clears its own place on the plugin")

    async def test_a_message_is_not_sent_if_the_lock_went_on_while_the_look_ran(self) -> None:
        watch = self._watch()

        def look_then_lock() -> dict:
            set_kids_lock_active(True)
            return {"seq": 1, "mtime": 1.0}

        with patch.object(watch, "prime", lambda: None), patch.object(watch, "look", look_then_lock):
            await asyncio.wait_for(watch.run(), 1.0)
        self.assertEqual(self.sent, [])

    async def test_a_failure_in_the_first_look_is_logged_by_type_only_and_ends_the_task(self) -> None:
        watch = self._watch()

        def broken() -> None:
            raise OSError(f"cannot read {self.tree.root}")

        with patch.object(watch, "prime", broken):
            await asyncio.wait_for(watch.run(), 1.0)
        text = " ".join(self.log.lines)
        self.assertIn("OSError", text)
        self.assertNotIn(self.tree.root, text)

    async def test_asking_twice_keeps_one_task(self) -> None:
        await self._open_gates()
        first = self._task()
        await sw.refresh(self.plugin, ALLOWED, emit=self._record)
        self.assertIs(self._task(), first)
        self.assertEqual(self.log.lines.count("screenshot_watch: started"), 1)

    async def test_stop_ends_the_task_and_clear_all_data_names_its_reason(self) -> None:
        await self._open_gates()
        task = self._task()
        await sw.stop(self.plugin)
        self.assertTrue(task.done())
        self.assertIsNone(self._task())
        await self._open_gates()
        task = self._task()
        await sw.refresh(self.plugin, {}, cleared=True, emit=self._record)
        self.assertTrue(task.done())
        self.assertIn("screenshot_watch: stopped (unload)", self.log.lines)
        self.assertIn("screenshot_watch: stopped (cleared)", self.log.lines)

    async def test_the_log_and_the_message_carry_no_user_number_or_file_name(self) -> None:
        await self._open_gates()
        await self._until(lambda: self.ticks >= 2)
        path = self.tree.add()
        await self._wait_for(1)
        await sw.stop(self.plugin)
        text = " ".join(self.log.lines) + repr(self.sent)
        for secret in (USER, APP, PICTURE_NAME, os.path.dirname(path), self.tree.root):
            self.assertNotIn(secret, text)
        self.assertEqual(set(self.sent[0]), {"seq", "mtime"})


class TheWiringInMain(PluginSettingsFileMixin, unittest.IsolatedAsyncioTestCase):
    """The six lines in main.py: each one reaches the watch."""

    async def asyncSetUp(self) -> None:
        self.start_plugin_with_settings_file()
        set_kids_lock_active(False)
        self.addCleanup(set_kids_lock_active, False)

    async def test_set_kids_lock_state_reports_the_lock_then_refreshes(self) -> None:
        order: list[str] = []
        with patch.object(sw, "note_lock_reported", lambda: order.append("noted")), patch.object(
            sw, "refresh", AsyncMock(side_effect=lambda *a, **k: order.append("refreshed"))
        ), patch("main.stop_running_downloads_if_turned_off", AsyncMock(side_effect=lambda *a: order.append("downloads"))):
            await self.plugin.set_kids_lock_state(True)
        self.assertEqual(order, ["noted", "refreshed", "downloads"], "the watch is told before anything else is awaited")

    async def test_save_settings_refreshes_with_what_was_saved(self) -> None:
        order: list[str] = []
        with patch.object(sw, "refresh", AsyncMock(side_effect=lambda *a, **k: order.append("refreshed"))) as refresh, patch(
            "main.stop_running_downloads_if_turned_off", AsyncMock(side_effect=lambda *a: order.append("downloads"))
        ):
            saved = await self.plugin.save_settings({"capabilities": {"media_library_access": True}})
        self.assertEqual(order, ["refreshed", "downloads"], "the watch is told right after the save")
        refresh.assert_awaited_once()
        self.assertEqual(refresh.await_args.args[:2], (self.plugin, saved))

    async def test_unload_stops_the_watch(self) -> None:
        with patch.object(sw, "stop", AsyncMock()) as stop:
            await self.plugin._unload()
        stop.assert_awaited_once_with(self.plugin)

    async def test_clear_all_data_stops_the_watch_first_as_cleared(self) -> None:
        import decky as decky_module

        defaults = {"screenshot_notice_enabled": False}
        order: list[str] = []
        with patch.object(sw, "refresh", AsyncMock(side_effect=lambda *a, **k: order.append("refreshed"))) as refresh, patch(
            "main.reset_plugin_disk_and_defaults", side_effect=lambda **_k: order.append("wiped") or (defaults, 0)
        ), patch("main.should_teardown_local_ollama_on_clear", return_value=False), patch.object(
            decky_module, "DECKY_PLUGIN_RUNTIME_DIR", "unused", create=True
        ), patch.object(decky_module, "DECKY_PLUGIN_LOG_DIR", "unused", create=True), patch(
            "main.reset_intent_packs_file"
        ), patch("main.reset_session_file"), patch("main.wipe_all_slots"), patch(
            "backend.settings.plugin_data_reset.wipe_bonsai_cache_dir", return_value=False
        ), patch("backend.settings.plugin_data_reset.wipe_proton_experiment_journal", return_value=False):
            await self.plugin.clear_plugin_data()
        self.assertEqual(refresh.await_count, 2)
        self.assertEqual(
            order,
            ["refreshed", "wiped", "refreshed"],
            "the watch is stopped before the wipe starts and again after it, so a save or lock report in between cannot leave it running",
        )
        self.assertEqual(refresh.await_args_list[0].kwargs, {"cleared": True})
        self.assertEqual(refresh.await_args_list[1].args[1:], (defaults,), "the second refresh reads the wiped defaults")
        self.assertEqual(refresh.await_args_list[1].kwargs, {"cleared": True})

    async def test_a_lock_report_starts_and_a_lock_on_ends_the_real_watch(self) -> None:
        tree = _Tree()
        self.addCleanup(tree.close)
        sw._lock_reported = False
        with patch.object(self.plugin, "load_settings", AsyncMock(return_value=ALLOWED)), patch.object(
            sw, "default_roots", lambda: [tree.root]
        ), patch.object(sw, "_decky_emit", AsyncMock()):
            await self.plugin.set_kids_lock_state(False)
            task = getattr(self.plugin, "_screenshot_watch_task", None)
            self.assertIsNotNone(task)
            await self.plugin.set_kids_lock_state(True)
            self.assertTrue(task.done())
            await self.plugin.set_kids_lock_state(False)
            task = getattr(self.plugin, "_screenshot_watch_task", None)
            self.assertIsNotNone(task)
            await self.plugin._unload()
            self.assertTrue(task.done())


class TheOwnCaptureCalls(unittest.IsolatedAsyncioTestCase):
    async def test_take_steam_screenshot_marks_the_capture_and_always_ends_it(self) -> None:
        from backend.media import media_desktop_rpc

        events: list[str] = []
        plugin = types.SimpleNamespace(
            load_settings=AsyncMock(return_value={"capabilities": {"media_library_access": True}}),
            _clean_env=lambda: {},
        )

        def capture(*_a: Any, **_k: Any) -> dict:
            events.append("capture")
            raise RuntimeError("the compositor said no")

        with patch.object(sw, "own_capture_started", lambda: events.append("started")), patch.object(
            sw, "own_capture_ended", lambda: events.append("ended")
        ), patch.object(media_desktop_rpc, "take_steam_game_screenshot", capture):
            with self.assertRaises(RuntimeError):
                await media_desktop_rpc.take_steam_screenshot(plugin, "123")
        self.assertEqual(events, ["started", "capture", "ended"])


class TheGatesAsFunctions(unittest.TestCase):
    def tearDown(self) -> None:
        set_kids_lock_active(False)

    def test_the_switch_and_the_permission_are_both_needed(self) -> None:
        self.assertTrue(sw.watch_allowed(ALLOWED))
        self.assertFalse(sw.watch_allowed(dict(ALLOWED, screenshot_notice_enabled=False)))
        self.assertFalse(sw.watch_allowed(dict(ALLOWED, screenshot_notice_enabled="yes")))
        self.assertFalse(sw.watch_allowed(dict(ALLOWED, capabilities={"media_library_access": False})))
        self.assertFalse(sw.watch_allowed({}))
        self.assertFalse(sw.watch_allowed(None))

    def test_the_kids_lock_denies_through_the_permission(self) -> None:
        set_kids_lock_active(True)
        self.assertFalse(sw.watch_allowed(ALLOWED))


if __name__ == "__main__":
    unittest.main()
