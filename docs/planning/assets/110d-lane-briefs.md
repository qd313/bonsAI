# Plan 110d: the briefs, one per helper (a notice after a Steam screenshot)

How a brief is assembled: the session hands each helper [110-helper-rules.md](110-helper-rules.md) (and through it
the older rule pages it names), the section below with its letter, the tip hash, the absolute path of its own copy of
the repo, the picks that apply, and the plan id (110d). Evidence files are named `plan110d-<ROW>.json` by the Deck
driver, never by a helper.

**Line numbers were read at tip `cb88ba1ea` on 2026-12-05 by one reader (plan writer d).** Re-find every one in your
own copy (`git -C <copy> grep -n`). A lane that finds a line moved says so; a lane that finds its brief wrong stops
and reports rather than building the mistake.

The plan: [110d-notice-after-a-steam-screenshot.md](../110d-notice-after-a-steam-screenshot.md). Models: § 5 there.

## Rules special to this plan

1. **Four gates, all in the back end, all required.** The watch runs only while: the setting
   `screenshot_notice_enabled` is exactly `True`; `capability_enabled(settings, "media_library_access")` is true
   (this already denies everything under the back end's Kids lock flag, `capabilities.py:141`); the Kids lock has
   been reported since this load and was last reported off; and the plugin is loaded. A closed gate means **no stat,
   no listing, no task**. Every gate is tested in both directions (a test that fails with the guard removed: break it
   once, see it fail, name the failure in the commit).
2. **Nothing about a picture leaves the back end except `{ "seq", "mtime" }`.** No path, file name, folder, game id
   or Steam user number in the message, a log line, an exception text or a report. Write `<user>` in anything you
   write by hand.
3. **A path that becomes an attachment comes only from the back end's own listing** (`list_recent_screenshots`), as
   in plan 108f (its rule 3). The message carries no path, so the screen cannot build one from it.
4. **Never skip a picture by a "bonsai" name prefix.** The rig's placed pictures are named `bonsai-placed-…`
   (`scripts/deck_place_picture.py:35`); a prefix rule would make every rig row go silent. bonsAI's own capture is
   skipped by time: while `take_steam_screenshot` runs, and for a short grace after it returns.
5. **No new back-end method under call d5-A.** The arming rides on the existing `set_kids_lock_state`. Under d5-B one
   new method is added, and then NA and NB land together: the ratchet `be_methods_with_no_caller` is at its best of 1
   (`scripts/ratchet.json`), so a method with no screen caller fails the landing.
6. **No raw `call()`** (ratchet `raw_call_sites`, best 0): the screen uses `callDeckyWithTimeout`
   (`src/shared/deckyCall.ts`). `addEventListener` from `@decky/api` is not a call.
7. **Nothing new is installed or imported from outside the standard library.** No `ctypes`, no inotify, no package.
8. **A gate closing stops the watch at once** (its task cancelled), and nothing is queued or retried after it.

## Facts every section leans on

**The contract between NA and NB (fixed here, so both can build at once):**

- Event name `bonsai_new_screenshot`; one argument, a dict `{"seq": <int, from 1, counting up since this load>,
  "mtime": <float, the newest new picture's file time in seconds>}`. Sent with `await decky.emit(name, payload)`.
- Setting key `screenshot_notice_enabled` (bool; true only when explicitly `True`; default false, pick d2-off on 2026-12-06). Lane S1
  adds it to both settings sides (schema, normalizers, payload, contracts); NA only reads it. S1 writes **no**
  published-value file for it: a file nobody reads yet fails the unused-exports count. Lane NC writes that file and
  its one publish line, with the row that reads it (helper rules 12 and 13; S1's brief is the S1 section of
  `110b-lane-briefs.md` since searching the web was shelved on 2026-12-06).
- Constants, in the back end's new module: `WATCH_TICK_S = 1.0`; `BURST_QUIET_S = 10.0` (a picture within 10 s of
  the last message sends nothing and restarts the 10 s); `OWN_CAPTURE_GRACE_S = 3.0`; `FRESH_WINDOW_S = 120.0` and
  `CLOCK_ALLOWANCE_S = 5.0`, the same as the screen's `FRESH_SCREENSHOT_WINDOW_MS` and `CLOCK_ALLOWANCE_S`
  (`src/features/media/freshScreenshot.ts:50`, `:59`). A picture older than the window is not announced: the tap
  could not find it.

**Where Steam's pictures are.** Roots `~/.local/share/Steam/userdata` and `~/.steam/steam/userdata`
(`py_modules/backend/media/screenshot_media.py:129-133`; on the Deck the second is a link to the first, so compare
real paths). Pictures in `<root>/<user digits>/760/remote/<app>/screenshots/`, endings
`SUPPORTED_IMAGE_EXTENSIONS` (`:109`). A game's `<app>` folder and its `screenshots` folder appear with its first
screenshot, in two steps, so the watch looks at `760/remote`, each `<app>` folder and each `screenshots` folder.
`thumbnails/` sits inside `screenshots/` and is not a picture. On the Deck (plan 108f): 830 files in 8 game folders.

**bonsAI's own capture** (`media_desktop_rpc.py:238-277` → `screenshot_media.py:418-464`) writes
`YYYYMMDD-HHMMSS.png` into the game's Steam folder (`:439-440`), may delete and retry it (`:373-411`), then writes a
`.jpg` and deletes the `.png` (`:302-336`). Up to three files come and go; all inside the capture's run.

**The message channel.** `decky.emit(event, *args)` (`decky.pyi:181`); `addEventListener(event, listener)` returns the
listener, `removeEventListener(event, listener)` (`node_modules/@decky/api/dist/index.d.ts:12-13`). Never used in this
repo (searched `main.py`, `py_modules`, `src`). The tests' `@decky/api` mock (`src/test-harness/setup.ts:10-20`) has
neither; the Python `decky` stand-in (`tests/backend_module_stubs.py:39-48`) has no `emit`, so the back end passes
`emit` into the watch as a function and tests hand in a recorder.

**The Kids lock today.** `useKidsLock` (`src/features/permissions/useKidsLock.ts:71-115`) runs only inside the panel
(`src/index.tsx:376`) and pushes `set_kids_lock_state` only when its value changes from its starting `false`
(`:79-85`); `pushKidsLockState` (`:50-62`, not exported) retries once. `subscribeSteamParental`
(`steamParental.ts`) works outside React: it calls back with `{locked}` or `undefined` for "not known yet". The back
end's flag (`py_modules/backend/core/capabilities.py:88-99`) is set off at every load (`main.py:354`);
`set_kids_lock_state` is `main.py:1036-1043`.

**Code that runs with the panel closed:** `definePlugin` (`src/index.tsx:1222-1238`) starts `startGameSessionWatch()`
(`src/features/ai-connection/gameSessionWatch.ts:60-100`) and stops it in `onDismount`; its entry test is
`src/index.gameSessionWatch.test.tsx`.

**The Deck.** `deck@192.168.86.52`; every command is exactly `ssh deck@192.168.86.52 '<command>'`. The game is Deep
Rock Galactic: Survivor (its app id from the launch tool's game list; never God of War). Steam's notice layer is the
page target `notificationtoasts_uid2` (read there before: `docs/archive/roadmap-bugs-fixed.md:1732`, `:1747`). Placing
a picture: `python scripts/deck_place_picture.py --host deck@192.168.86.52 --app <app id> <picture> [<picture> ...]`,
any picture from the workshop's screenshots folder; the copy's time is its file time, so it counts as just taken.
The script refuses to place again until `--remove` has run for that game (`:128-130`). Allowed by D140 call 6
(`docs/audit/maintainer-decisions-locked.md:2525-2528`).

---

## S0 — Step 0: the test to find out (the Deck driver, Sonnet 5.5 medium; one press by the maintainer)

Nothing is installed, deployed or reloaded. Any recent build may be on the Deck. Read which screen is live first.
Never print a settings value; never write the Steam user's folder number. The lines are in the plan's § 6, written
before any of this was run.

**The twin.** Write this file with the Write tool in your scratch folder as `p110d_probe.py`. It reads only, prints
one JSON line per event, and leaves nothing on the Deck. It was tried on a fake Steam tree on 2026-12-05 (an old
picture ignored, a placed picture seen in 0.8 s, a game folder made in two steps caught, bonsAI's own capture named).

```python
"""Plan 110d step 0: a twin of the planned screenshot watch. Reads only; prints JSON lines; changes nothing."""
import json, os, sys, time

DUR = float(sys.argv[1]) if len(sys.argv) > 1 else 600.0
TICK = float(sys.argv[2]) if len(sys.argv) > 2 else 1.0
EXT = (".png", ".jpg", ".jpeg", ".webp")
HOME = os.path.expanduser("~")
ROOTS = [os.path.join(HOME, ".local", "share", "Steam", "userdata"),
         os.path.join(HOME, ".steam", "steam", "userdata")]


def say(**kw):
    print(json.dumps(kw), flush=True)


def folders():
    """Real path -> (kind, app) for the userdata roots, each 760/remote, each game folder, each screenshots folder."""
    out = {}
    for root in ROOTS:
        if not os.path.isdir(root):
            continue
        real = os.path.realpath(root)
        out[real] = ("root", "")
        for user in os.listdir(real):
            remote = os.path.join(real, user, "760", "remote")
            if not user.isdigit() or not os.path.isdir(remote):
                continue
            out[os.path.realpath(remote)] = ("remote", "")
            for app in os.listdir(remote):
                game = os.path.join(remote, app)
                if not os.path.isdir(game) or os.path.islink(game):
                    continue
                out[os.path.realpath(game)] = ("game", app)
                shots = os.path.join(game, "screenshots")
                if os.path.isdir(shots) and not os.path.islink(shots):
                    out[os.path.realpath(shots)] = ("shots", app)
    return out


def mtime_ns(path):
    try:
        return os.stat(path).st_mtime_ns
    except OSError:
        return None


def listing(path):
    """(pictures {name: size}, other entry names) in one screenshots folder; links are skipped."""
    pics, other = {}, set()
    try:
        with os.scandir(path) as it:
            for e in it:
                if e.is_symlink():
                    continue
                if e.is_file() and e.name.lower().endswith(EXT):
                    pics[e.name] = e.stat().st_size
                else:
                    other.add(e.name)
    except OSError:
        pass
    return pics, other


def kind(name):
    if name.startswith("bonsai-placed-"):
        return "placed"
    stem = name.split(".")[0]
    if len(stem) > 15 and stem[:14].isdigit() and stem[14] == "_":
        return "steam"
    if len(stem) == 15 and stem[:8].isdigit() and stem[8] == "-" and stem[9:].isdigit():
        return "bonsai-own"
    return "other"


watch = folders()
times = {f: mtime_ns(f) for f in watch}
known = {f: listing(f) for f, (k, _) in watch.items() if k == "shots"}
pending = {}  # (folder, name) -> size at the last look (-1 when just found)
say(event="start", at=round(time.time(), 3), tick_s=TICK,
    folders={k: sum(1 for v in watch.values() if v[0] == k) for k in ("root", "remote", "game", "shots")},
    pictures=sum(len(p) for p, _ in known.values()))
cpu0, t0, looks, worst = time.process_time(), time.time(), 0, 0.0
while time.time() - t0 < DUR:
    time.sleep(TICK)
    a = time.perf_counter()
    looks += 1
    changed = [f for f in watch if mtime_ns(f) != times.get(f)]
    if any(watch[f][0] != "shots" for f in changed):
        fresh = folders()
        for f, (k, _) in fresh.items():
            if f not in watch:
                times[f] = None  # a folder that just appeared: all it holds is new
                if k == "shots":
                    known[f] = ({}, set())
        watch = fresh
        changed = [f for f in watch if mtime_ns(f) != times.get(f)]
    for f in changed:
        times[f] = mtime_ns(f)
        if watch[f][0] != "shots":
            continue
        pics, other = listing(f)
        old_pics, old_other = known.get(f, ({}, set()))
        for name in set(pics) - set(old_pics):
            pending[(f, name)] = -1
        for name in other - old_other:
            say(event="other_entry", ext=os.path.splitext(name)[1] or "(none)", app=watch[f][1],
                at=round(time.time(), 3))
        known[f] = (pics, other)
    for (f, name), last in list(pending.items()):
        try:
            st = os.stat(os.path.join(f, name))
        except OSError:
            del pending[(f, name)]
            say(event="gone_before_settled", kind=kind(name))
            continue
        if st.st_size > 0 and st.st_size == last:
            del pending[(f, name)]
            now = time.time()
            k = kind(name)
            say(event="seen", kind=k, name=name if k != "other" else "(other)", app=watch[f][1],
                size=st.st_size, file_time=round(st.st_mtime, 3), seen_at=round(now, 3),
                lag_s=round(now - st.st_mtime, 3))
        else:
            pending[(f, name)] = st.st_size
    worst = max(worst, (time.perf_counter() - a) * 1000)
say(event="end", looks=looks, wall_s=round(time.time() - t0, 1), cpu_s=round(time.process_time() - cpu0, 3),
    worst_look_ms=round(worst, 2))
```

Run it in a background shell on the PC so you can place pictures meanwhile:
`ssh deck@192.168.86.52 'python3 - 600' < p110d_probe.py > p110d_probe_run1.jsonl`. Wait for its `start` line.

**S0-1, row P110D-S0-SEEN.** No game. Ten times: place one picture
(`python scripts/deck_place_picture.py --host deck@192.168.86.52 --app <DRG:S app id> <picture>`), wait 20 s, run the
same with `--remove`, wait 10 s. Record each `seen` line with `kind` "placed": `lag_s`. **Line: ten `seen` lines, every
`lag_s` 3.0 or less.** A `gone_before_settled` line counts as not seen.

**S0-2, row P110D-S0-COST.** The same run's `end` line: `cpu_s` and `worst_look_ms`. **Line: `cpu_s` 0.6 or less and
`worst_look_ms` 50 or less.** If Auto mode's test has the light game running in this block, run the twin a second
time for 600 s with the game in front and no placing; judge the line on the worse run. Record `looks` and the
folder counts.

**S0-3, row P110D-S0-TAP (recorded).** Can a script tap a Steam notice, and where does a notice tap open? Use the
reply notice, the only bonsAI notice with a tap today (`bonsaiReplyReadyToast.ts:60-68`; its title is the answer's
first words, else "Reply ready"). No game. In the block's test chat, ask "Say hello in one short sentence." Close
Quick Access with B, reading the page after each press, and stop the moment it is closed (plan 64 needed four
presses; bonsAI's panel was gone after two). Read `notificationtoasts_uid2` every 200 ms for 90 s. When the notice
shows, run one `.click()` on the notice's own element in that page. Record: whether Quick Access opened (and how long
after the click); whether it shows bonsAI or Decky's own list; the tab; the element holding the ring (`.gpfocus`)
and `document.activeElement`. **Second try:** open bonsAI, ask the same, press B until Decky's own list shows, then
close Quick Access from there; the same wait, click and reading. No line: this decides only whether the tap rows are
the rig's or the maintainer's. Never press A while a notice shows.

**S0-4, row P110D-S0-ROOM (recorded).** Settings tab, first section ("Screenshot quality") opened from its line. On
the live screen read the rectangles of: that section's line, its choice row, the next section's line, the tab's
scroll pane, and `window.innerHeight`. No line; NC builds from these numbers.

**S0-5, row P110D-S0-STEAM (recorded; only if the maintainer is at the Deck).** With the light game running, start a
second run of the twin (`600` seconds) and run plan 108f's Steam-side listener exactly as written in
[108f-lane-briefs.md](108f-lane-briefs.md), section S0-4, steps 1 and 2. Tell the maintainer you are ready; they press
Steam + R1 once. Then step 3, then always step 4 (it removes everything it set). Record: whether Steam's signal
arrived and its fields (leave out any web address's value); the twin's `seen` and `other_entry` lines around the press
(does Steam write one file, or a temporary one first); the `lag_s` of the real picture. If the maintainer is not at
hand: "press not made". Nothing waits on this.

**S0-6, row P110D-S0-FACTS (recorded).** `ssh deck@192.168.86.52 'pgrep -a -f PluginLoader | head -5'` for the loader's
version; `ssh deck@192.168.86.52 'ps -eo pid,etimes,times,args | grep -i -e bonsai -e sandbox | grep -v grep | head'` to
see whether bonsAI's back end is its own process (write the lines with any user number replaced by `<user>`);
`ssh deck@192.168.86.52 'command -v inotifywait || echo none'`.

**At the end:** `--remove` for every game a picture was placed in; the panel and Quick Access closed; the test chat
deleted. **Report** each row as its numbers and one plain sentence.

---

## NA — The hidden half: the folder watch (Sonnet 5.5 high; no look)

**Goal.** The back end watches Steam's screenshot folders once a second, only while all four gates are open, and
sends the screen one `bonsai_new_screenshot` message per burst of new pictures, never for bonsAI's own capture.

**The pass on the Deck, and one test at that level.** On the Deck, with the switch and the permission on and the lock
reported off, a placed picture brings exactly one message within 3 s, and with any gate closed none (rows
P110D-NOTICE-01, -OFF-01, -PERM-01, after NB). **The test:** `tests/test_screenshot_watch.py` runs the real watch task
(real `asyncio`, a 0.05 s tick) over a temp tree shaped `userdata/<digits>/760/remote/<app>/screenshots/`, with a
recording `emit`: one payload `{seq: 1, mtime}` within three ticks of a new file; none with each gate closed.

**What to build.**

1. New `py_modules/backend/media/screenshot_watch.py`, with a purpose header:
   - `watch_allowed(settings) -> bool`: `settings.get("screenshot_notice_enabled") is True and
     capability_enabled(settings, "media_library_access")`.
   - Module state `_lock_reported = False`; `note_lock_reported()` sets it. The watch may run only when it is true and
     `kids_lock_active()` is false.
   - `class ScreenshotWatch` with `emit` (an async function taking the payload), `roots` (defaults to the two Steam
     roots), `clock` and `tick_s` injectable for tests. It holds the same folder map, times and listings as the step-0
     twin above (copy its logic, not its prints): on start, every picture already there is known and never announced;
     a new picture is announced on the first look where its size is above zero and unchanged since the look before;
     its `mtime` must be inside `FRESH_WINDOW_S` and no more than `CLOCK_ALLOWANCE_S` ahead; links are skipped and
     real paths compared; a folder that appears is watched and everything in it is new.
   - Burst: send when the last message is `BURST_QUIET_S` or more ago; otherwise send nothing and restart the quiet
     time. Under pick d4-B, a constant turns the burst rule off.
   - Own capture: `own_capture_started()` / `own_capture_ended()`. Any picture first found while a capture runs, or
     within `OWN_CAPTURE_GRACE_S` after it ends, is marked known and never announced. Not by name (rule 4).
   - `async def refresh(plugin)`: loads settings and starts or stops the one task kept on the plugin (attribute
     `_screenshot_watch_task`), the way `ollama_game_unload.py:240-262` keeps `_game_unload_task`. Starting twice
     keeps one task. `async def stop(plugin)` cancels it with `cancel_and_await`
     (`py_modules/backend/core/async_task_lifecycle.py:20`).
   - One log line when the watch starts and one when it stops, with a reason word ("switch", "permission", "lock",
     "unload", "cleared"). No path, name or count of a user's files.
   - A failing `emit` is logged once at debug level and the watch carries on.
2. `main.py`, about six code lines (25 left before the limit, shared with lanes WD and MA): the import; in
   `save_settings` after `stop_running_downloads_if_turned_off` (`:867`) `await screenshot_watch.refresh(self)`; in
   `set_kids_lock_state` (`:1036-1043`) `screenshot_watch.note_lock_reported()` and `await
   screenshot_watch.refresh(self)`; at the end of `clear_plugin_data` (`:889` on) `await screenshot_watch.refresh(self)`;
   in `_unload` (`:413-430`) `await screenshot_watch.stop(self)`. The watch's `emit` is
   `lambda payload: decky.emit("bonsai_new_screenshot", payload)`. Nothing in `_main`: the watch waits for the first
   lock report.
3. `py_modules/backend/media/media_desktop_rpc.py`, `take_steam_screenshot` (`:238-277`): `own_capture_started()`
   before the executor call (`:256-260`) and `own_capture_ended()` in a `finally`.

**Files owned.** The new module and `tests/test_screenshot_watch.py`; `main.py` (the lines above only);
`media_desktop_rpc.py` (`take_steam_screenshot` only). **Not yours:** any screen file, `screenshot_media.py`,
`capabilities.py`, the settings files (lane S1), `decky.pyi`.

**Patterns.** The step-0 twin above (the folder logic); `ollama_game_unload.py:240-262` (one task on the plugin);
`py_modules/backend/core/stop_downloads_when_off.py:29` (a reaction called from `save_settings` and
`set_kids_lock_state`); `tests/test_ollama_game_unload.py` and `tests/test_stop_downloads_when_off.py` (a fake plugin
and an awaited task); `tests/test_screenshot_media.py:29-46` (temp Steam paths built with `os.sep`).

**Tests** (each guard as a pair, rule 1): old pictures at start give nothing; one new picture gives one payload, with
`seq` 1 and the file's `mtime`, after its size held for one look; a half-written file (size changing) waits; three
pictures inside 10 s give one payload, a fourth after 10 s quiet gives a second; a picture older than 120 s gives
nothing; a `.tmp` file and a `thumbnails` folder give nothing; a link to a picture outside is skipped; a game folder
made in two steps is caught; a picture during an own capture and inside its grace gives nothing, one after the grace
gives a payload; a `bonsai-placed-` picture is announced; each gate closed means no task and no `os.stat` on the tree
(patch `os.scandir` and count); lock not yet reported means no task; `stop` ends the task at once; a raising `emit`
does not end the loop; no log record holds the temp tree's user digits or a file name.

**Searches before you commit.** `git grep -n "set_kids_lock_state\|clear_plugin_data\|_unload\|save_settings" -- tests`
(at the tip: `test_stop_downloads_when_off.py`, `test_settings_save_lock.py`, `test_settings_first_run.py`,
`test_local_ollama_teardown.py`, and others that build a `Plugin`); `git grep -n "take_steam_screenshot" -- tests src`;
`tests/test_seam_contracts.py` (it does not pin `media` or `capabilities` at the tip; adding names needs no change
there); `scripts/ratchet.py` (`be_methods_with_no_caller`: you add no method).

**Light checks before each commit** (in your copy): `python -m unittest tests.test_screenshot_watch` and every test
file the searches named, with `PYTHONPATH` set to your copy, its `py_modules` and its `tests` folders (never
`scripts/run_python_tests.py`: it ignores the file named and runs everything); `python scripts/check_headers.py
--level full`; `python scripts/ratchet.py check`; `python scripts/growth_limit.py` (main.py). No screen files change,
so no typecheck or build is needed. Never `verify.py --quick` or a full set.

**Report.** Commits; the one test that fails without the gate code, and the line it guards; the exact log lines the
watch writes; what is left running after a stop, an unload and Clear all data (nothing); main.py's code-line count
after your change; what a person will notice (nothing yet: the switch arrives with NC).

**Deck measurement it waits for.** It may be built at once. It lands only after P110D-S0-SEEN and P110D-S0-COST pass,
and after the security reviewer's read.

---

## NB — The notice and the tap (Opus 5.5 medium; D-pad: the attach on open, the offer while open)

**Goal.** A listener started with the plugin hears NA's message and shows bonsAI's notice (pick d1) while the panel
is closed and the Kids lock reads off; a tap opens bonsAI's Main tab with the newest fresh picture attached (d3-B) or
offered (d3-A); with the panel open it shows no notice and refreshes the offer instead (d4-A).

**The pass on the Deck, and one test at that level.** With the switch on and the panel closed, a placed picture
brings one notice with the picked words within 4 s; tapping it opens bonsAI's Main tab with that picture attached
(rows P110D-NOTICE-01/-02, -TAP-01). **The test:** a new `src/index.screenshotNotice.test.tsx`, modelled on
`src/index.gameSessionWatch.test.tsx`: load the plugin entry with a Steam stub whose parental subscription answers
unlocked; expect `set_kids_lock_state` called with `[false]`; fire the listener captured by the `addEventListener` mock
with `{seq: 1, mtime: now}`; expect one `toaster.toast` with the d1 words and an `onClick`; call it; expect
`Navigation.OpenQuickAccessMenu`; mount the row (`MainTabPresetRow`, as `FreshScreenshotChip.test.tsx` does) with
`list_recent_screenshots` answering one fresh item; expect the attachment set to that item's path (d3-B).

**What to build.**

1. New `src/features/permissions/kidsLockAtLoad.ts` (pick d5-A): `startKidsLockReport()` subscribes with
   `subscribeSteamParental` for the plugin's lifetime and pushes `set_kids_lock_state` on every explicit answer
   (`locked` true or false), never on "not known yet". The first report is retried until the back end answers (at most
   four tries in 30 s), because the back end may still be starting. Export `pushKidsLockState` from `useKidsLock.ts`
   (one word) rather than copying it. Returns its stop function. Under d5-B: this pushes a new method instead (see
   rule 5).
2. New `src/features/media/screenshotNoticeWatch.ts`: `startScreenshotNoticeWatch()` registers
   `addEventListener("bonsai_new_screenshot", …)` and returns a stop that calls `removeEventListener`. On a message:
   - drop it while its own lock read says locked or not known (a second subscription, or a getter exported by
     `kidsLockAtLoad.ts`);
   - while bonsAI's panel shows: no notice; ask the store for a re-check (point 3), so the offer appears where the
     ring rules of plan 108f allow;
   - otherwise show the notice with `toaster.toast` on its own handle (not `showPhaseToast`, which would dismiss a
     waiting "Reply ready"), replacing only its own earlier notice: words from pick d1 (d1-A: title "bonsAI", body
     "Ask bonsAI about this screenshot"; d1-B: body "Ask about this screenshot"), `duration: 5000`, the logo as drawn
     (pass `logo` only if Decky does not draw it by itself), `onClick` as below.
   - `onClick`: ask the store for a re-check; under d3-B also mark "attach the newest fresh picture on the next open"
     (expires after 30 s); then `openBonsaiReplyFromToast()` (`bonsaiReplySurface.ts:53-60`).
3. `src/features/media/freshScreenshot.ts`: `requestFreshScreenshotRecheck()` (clears the 5 s throttle and notifies)
   and the attach-on-open mark (`markAttachNextOffer(now)` / `takeAttachNextOffer(now)`), next to the existing
   `pendingOwn` (`:65`, `:153-158`). Every path still comes from `list_recent_screenshots`.
4. `src/features/media/useFreshScreenshotOffer.ts`: when the store asks for a re-check, run `refreshFreshScreenshot`
   with the hook's own `allowed`; after a refresh, if the attach mark is live, `allowed` is true and not asking, attach
   the offer in `attachmentFromItem`'s shape (`:60-69`), mark it handled, no extra notice. If a picture is already
   attached, the tapped one takes its place (the plan's d3 note). Hold the ring rules of 108f: the offer chip never
   appears under the ring by itself (`useFreshShotHeldForRing`, `MainTabPresetRow.tsx:46`).
5. `src/features/answer/notices/bonsaiReplySurface.ts`: a second flag, "bonsAI's panel shows" (any tab), with its
   own `useLayoutEffect` setter that clears on unmount, beside `useReplySurfaceVisibility` (`:43-51`). Fed from
   `useQuickAccessVisible()` at `src/index.tsx:228`.
6. `src/index.tsx`: in `definePlugin` (`:1222-1238`) start both (`startKidsLockReport()`,
   `startScreenshotNoticeWatch()`) and stop both in `onDismount`; one line feeding the panel flag near `:230`.
7. `src/test-harness/setup.ts:10-20`: add `addEventListener: vi.fn((_e, fn) => fn)` and `removeEventListener: vi.fn()`
   to the `@decky/api` mock.

**Files owned.** The two new files and their tests (`kidsLockAtLoad.test.ts`, `screenshotNoticeWatch.test.ts`), the
new entry test; `useKidsLock.ts` (the one export); `freshScreenshot.ts`, `useFreshScreenshotOffer.ts` and their
tests; `bonsaiReplySurface.ts` and its test; `src/index.tsx` (the lines above); `src/test-harness/setup.ts` (the two
mock entries). **Not yours:** any Python file, `MainTabPresetRow.tsx`, `FreshScreenshotChip.tsx`, the settings files,
the Settings tab, `bonsaiReplyReadyToast.ts`, `bonsaiPhaseToast.ts`.

**Patterns.** `gameSessionWatch.ts:60-100` (a plugin-lifetime listener with a safe stop);
`src/index.gameSessionWatch.test.tsx` (the entry test); `useKidsLock.ts:71-115` (the lock's latch);
`useFreshScreenshotOffer.ts:94-103` (the attach-on-mount branch to copy); `bonsaiReplyReadyToast.ts:60-68` (a notice
with a tap).

**Tests** (pairs): the notice shows with the lock read off, and not with it on or not known; not while the panel shows
(and a re-check is asked instead); its tap opens Quick Access and, under d3-B, attaches once, only with `allowed` true
(pair), not after 30 s, replacing an older attachment; a second message replaces bonsAI's own earlier notice and
leaves another bonsAI notice alone; stop removes the listener and the parental subscription, and no notice shows
after; `startKidsLockReport` pushes true and false on explicit answers, nothing on "not known", and retries the first
push; the forced re-check makes one back-end call inside the 5 s throttle where an unforced one makes none.

**Searches before you commit.** Every test that mocks `@decky/api` itself (`git grep -n "vi.mock(\"@decky/api\"" --
src`): any that loads `src/index.tsx` now needs `addEventListener`. Tests that count back-end calls on load or mount
(`git grep -n "toHaveBeenCalledTimes\|set_kids_lock_state\|list_recent_screenshots" -- src`): the entry now pushes
the lock at load. `useKidsLock.test.ts`, `steamParental.test.ts`, `bonsaiReplySurface.test.ts`,
`freshScreenshot.test.ts`, `useFreshScreenshotOffer.test.ts`, `FreshScreenshotChip.test.tsx`,
`useScreenshotBrowser.captureNotice.test.ts`, `src/index.gameSessionWatch.test.tsx`. `tests/test_seam_contracts.py`
needs no change (no Python).

**Light checks before each commit:** `npx tsc --noEmit`; `npx vitest run <your files and every file the searches
named> --maxWorkers=2`; `npm run build`; `node scripts/check-focus-patterns.mjs`; `python scripts/check_headers.py
--level full`; `python scripts/ratchet.py check` (unused exports: your new exports all have users); `python
scripts/growth_limit.py` (`src/index.tsx`).

**Report.** Commits; the entry test and the line it guards; the exact presses after a tap and where the ring lands in
the stand-in; what happens with a picture already attached; what a person will notice.

**Deck measurement it waits for.** P110D-S0-TAP (where a tap-opened panel puts the ring). Picks d1, d3, d4, d5.

---

## NC — The switch in Settings (Opus 5.5 medium; D-pad: a new Settings stop)

**The drawing is the design.** Board 9, tab 6, call d2's picked card and its state strip. Build the drawn words and
place exactly. Where the drawing and this brief disagree, the drawing wins and your report says so. The board brief
told the drawer to put the switch "after the reply notice's switch"; no such switch exists (the reply notice always
shows), so read where the drawing actually put it. This section is written for the Settings tab's first section.

**Goal.** "Offer to ask about new screenshots" (small line "A notice after each Steam screenshot. Needs 'Read game &
screenshot context'.") is a switch in Settings that saves `screenshot_notice_enabled`, greyed with "Turn on 'Read game &
screenshot context' first." while that permission is off.

**The pass on the Deck, and one test at that level.** On the Deck's Settings tab the switch shows where drawn, starts
as d2 says, flips with A and stays flipped after the panel is closed and reopened; greyed with its line while the
permission is off; the walk through Settings visits it once and always in view (P110D-SWITCH-01, QA-FREE-PLAY-01 and
QA-LOOK-01 on Settings, P110D-PERM-01). **The test:** a walk in the style of `SettingsTab.foldedWalk.test.tsx`, under
the stand-in's model of Steam's scroll, visiting the new stop once, with the permission on and off (pair).

**What to build.** A row in its own small file (`SettingsTabScreenshotNoticeRow.tsx`, in the shape of
`SettingsTabChatTextSizeRow.tsx`) inside the drawn section (`SettingsTab.tsx:210-225` for the first section); the
greyed state with a way to the permission, copied from `VoiceInputSettingsSection.tsx:264-266`, `:346-352`
(`PermissionDenyAction`); the value and setter from a published-value file **you write** (the shape of
`openSectionsAsYouWalkSignal.ts`, commit `4621169fe`, published at `usePluginSettings.ts` L361-363: your one publish
line goes there, landed after S1); the gated permission through that same file or an object the tab already receives
(look at how `microphoneAccessEnabled` reaches it: `src/index.tsx:946`,
`plugin-shell/tabs/useSettingsTabPayload.tsx:51`, `:85`, `:109`). **No new tab property:** the count of things passed
to a tab may only shrink (`workshop:planning/assets/105-helper-rules.md` rule 4; 201 today by `node scripts/shell_seam.mjs`). If the permission
cannot reach the row without one, stop and report; the session decides. The section's summary and help words in `settingsTabFolds.ts`
(`:36-43`, `:84-85`, `:121-122`) as drawn; one entry in `search-tab/bonsaiSettingsIndex.ts` (the shape of `:74`).

**Files owned.** The new row file and its test; the new published-value file and its test; the one publish line in
`usePluginSettings.ts`; `SettingsTab.tsx`; `settingsTabFolds.ts`; `bonsaiSettingsIndex.ts`. **Not yours:** the settings schema, normalizers,
payload and contract files (lane S1), `PermissionsTab.tsx` (lane WE), `SettingsTabDataSection.tsx` and
`useSessionResetActions.tsx` (lane BG2), any Python file.

**Searches before you commit.** `SettingsTabScreenshotHeading.test.tsx` (pins the first section's heading once),
`SettingsTab.foldedWalk.test.tsx`, `SettingsTab.focusRing.test.tsx`, `settingsTabFolds.test.ts`,
`SearchTab.bonsaiJump.test.tsx`, `bonsaiSettingJump.test.ts`, `bonsaiSettingsIndex.test.ts`,
`src/test-harness/tabBodyDeckGeometry.ts` (Deck sizes the walks use); `git grep -n "Screenshot quality" -- src` if the
drawing renames the section.

**Light checks before each commit:** as NB, with your own test files; `node scripts/shell_seam.mjs` (201 today; it
must not grow).

**Report.** Commits; the walk test and the line it guards; the exact presses from the tab's top to the switch and the
landing of each; how the permission reaches the row; what a person will notice.

**Deck measurement it waits for.** P110D-S0-ROOM. Lane S1 landed. Pick d2.

---

## K — The bookkeeper's notes for this plan

- **At go (K0):** this plan's share of D147 (d1 to d5 as answered). The roadmap entry (`docs/roadmap.md:128-129`): the
  "waits on step 0 showing that Steam's 'screenshot written' signal arrives" and "asked then, with a drawing" words are
  stale (the maintainer chose a folder watch, front page answer 4; the switch is asked on board 9). Replace them with
  the plan link.
- **Rows** into `docs/testing-plan-110.md`, each naming its machine: P110D-S0-SEEN, -S0-COST, -S0-TAP, -S0-ROOM,
  -S0-STEAM, -S0-FACTS (the Deck; the last four "recorded"); P110D-NOTICE-01, -02, -BURST-01, -OPEN-01, -TAP-01,
  -OWN-01, -OFF-01, -PERM-01, -SWITCH-01, -WIPE-01, -COST-01 (the Deck, the rig, a placed picture). Into
  `docs/testing-manual.md`: P110D-HAND-01, P110D-HAND-KIDS, and P110D-HAND-TOUCH if S0-TAP found no rig tap. The
  stand-in PC cannot run any of them.
- **The entry moves** to Verify, naming the rows, when NA, NB, NC and S1 are all landed; to Done when the rig rows
  and P110D-HAND-01 pass.
- **`docs/troubleshooting.md`:** one line: no notice after a screenshot? The switch in Settings and "Read game &
  screenshot context" must both be on, and the Kids lock off.
- **`docs/mcp-setup.md`:** whether a script can tap a Steam notice (S0-TAP) and what Steam's signal did (S0-STEAM),
  beside the Steam + R1 finding.

## The reviewers' questions

**The security reviewer** reads NA and NB before each lands:

1. With the switch off, the permission off, the Kids lock on, or the lock never reported since load, is Steam's folder
   never looked at (no stat, no listing, no task)? Is each tested in both directions?
2. Does anything that leaves the back end (the message, a log line, an exception) carry a path, a file name, a Steam
   user number or a game id?
3. Can the watch be steered outside Steam's screenshot folders (a link, a crafted folder name, a huge folder)?
4. The lock pushed at load (d5-A): can a missing, late or failed Steam answer ever unlock what the open panel had
   locked? Can the two senders (the panel and the load listener) leave the back end in a state Steam did not report?
5. Does the tap's attachment always come from the back end's own listing (plan 108f's rule 3)?
6. Is anything left running after the plugin unloads, after Clear all data, or after the switch or permission goes
   off?

**The licence reviewer** is not needed: nothing is installed or downloaded, and nothing leaves the Deck.
