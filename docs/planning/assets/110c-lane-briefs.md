# Plan 110c: the briefs, one per helper (the memory bar shows what is using the memory)

How a brief is assembled: the session hands each helper [110-helper-rules.md](110-helper-rules.md), the section below
with its lane name, the tip hash, the absolute path of its own copy of the repo, and the plan id (110c). Evidence files
are named `plan110c-<ROW>.json` by the driver, never by a helper.

**Line numbers were read at tip `cb88ba1ea` on 2026-12-05 by the plan writer, re-found with `git grep` (where they
differ from [110-code-look.md](110-code-look.md) § 3, these are the newer).** A lane that finds a line has moved
re-greps and says so; a lane that finds its brief wrong stops and reports rather than building the brief's mistake.

The plan: [110c-memory-bar-shows-what-is-using-the-memory.md](../110c-memory-bar-shows-what-is-using-the-memory.md).
Model and effort per lane are in its § 5 and § 9.

## Rules special to this plan

1. **Only numbers leave the back end,** plus one of four fixed words that says why the game's part is missing
   (`read`, `no_game`, `off`, `unreadable`). No process name, start line (`cmdline`), process number, path, user name
   or environment value reaches the reply, a log line, an error message, the screen, a chat file or the AI's prompt.
   The start line is read only inside the one function that recognises Steam's launcher and is dropped there.
2. **Permission first.** Before any file of another process is opened, the back end loads the settings and checks
   both halves of "Read game & screenshot context" with `capability_enabled` (`py_modules/backend/core/capabilities.py`
   L135-148, which also answers false under the Kids lock, L141). With either half off: no `/proc/<pid>` file is
   opened at all, the game's part is `null`, its word is `off`. `/proc/meminfo` (the Deck's own totals) is read either
   way. Each lane proves both directions with a test, and breaks the guard once on purpose to watch the test fail.
3. **No input from the screen.** The bar's method keeps taking no argument (`tests/test_ollama_free_memory_button.py`
   L230-236 pins that). Process numbers come only from listing `/proc` and are digits. No shell, no `subprocess`, no
   `pgrep` or `ps`.
4. **Same user only.** A process is looked at only if `/proc/<pid>` is owned by the user the back end runs as.
5. **Never a guess.** A part that cannot be read is `null` with its word, never a number made up or carried from an
   older reading past its time. A cap reached (below) means `unreadable`.
6. **No new back-end method, no new setting, no new permission, nothing new passed from the main screen to a tab.**
   The bar's existing method, `get_ollama_memory_in_use`, carries the new numbers.
7. **Quiet log.** No log line per read (the bar reads every few seconds). At most one line per plugin run, the first
   time the game's part cannot be read: `memory split: the game's share could not be read (<ExceptionTypeName>)`. No
   `logger.exception` in the new files (a traceback carries paths).

## Facts every section leans on

**Today's bar.** `src/features/ai-connection/OllamaMemoryBar.tsx` (header L1-26, words L79-95, component L105-135;
sizes L14-16: 6-point gap, then a 33-point button, 39 in all; rail L64-73, 4 points, `#77c4da` fill). Mounted only
while "Run AI on this Deck" is on, inside the Keep models loaded row of Connection tuning (`OllamaTab.tsx` L357-376).
Focus: `useOllamaTabFocus.ts` L94-95 (`memoryBarHostRef`), L147-149 (`findMemoryBar`, `findTuningLast`), L176-179
(`downFromKeepAlive`); `docs/focus-graph.md` L1598-1607. State: `useOllamaMemoryBar.ts` (words L45-55; fixed 16 GB
L31-32 and L77-80; read L107-114 with an 8 s deadline L41; read on panel show L171-174; 10 s / 3 s interval, skipped
while hidden, L177-187; press L148-160). Strip words `ollamaTabFolds.ts` L69; Search row
`search-tab/bonsaiSettingsIndex.ts` L71. Sizes use `bytesToGb` (`models/pullModelCatalog.ts` L490-492), 1,024³ bytes.

**Today's back end.** `main.py` L1247-1249 → `ollama_game_unload.memory_in_use` (`py_modules/backend/ollama/
ollama_game_unload.py` L302-313) → `_loaded_models(say_silence=False)` (L115-131) → `probe_ollama_health`
(`ollama_health_probe.py` L85-119; its rows also carry `size_vram_bytes`, L55-60). Reply `{reachable, loaded_bytes,
waiting}`, pinned exactly by `tests/test_ollama_free_memory_button.py` L202-227; `PluginMethodTests` L239-249 reads
only `loaded_bytes`. `read_available_mb` (`ollama_memory_guard.py` L114-123) reads `MemAvailable` in MiB.
`check_memory_for_model(ollama_base, model)` L189-216 is the warning's test; the Ask builds its model list with
`resolve_ask_model_routing` (`ask/ollama_ask_extras.py` L77, called at `ask/ollama_ask_service.py` L275-289) and
checks `models_to_try[0]` (L330). The limit file `ask_memory_limit_mb` in the settings folder raises the 2,000 MB line
for a test (`ollama_memory_guard.py` L76-77, L126-143).

**Patterns for a `/proc` walk.** `ollama/ollama_locate.py` L25-49 (`proc_root` parameter, `comm` first, then one more
read; its tests build a fake `/proc` in a temp folder, `tests/test_ollama_locate.py` L90-112).
`ask/ollama_stop_service.py` L380-424 (same-user filter, start-line match) and L463-473 (parent and ticks read after
the **last** `)` of `/proc/<pid>/stat`: the name in brackets may hold spaces or brackets).

**The Deck (measured earlier, to be re-read in step 0).** `MemTotal` 14,804 MiB (archived roadmap notes); free with
nothing running about 11,962 MB; the AI about 5.9 GB loaded; Deep Rock Galactic: Survivor about 3.3 GB; God of War
about 7.1 GB plus 2,172 MB pushed to swap (`docs/planning/108b-keep-alive-and-smart-unload.md` L96-100). Steam starts
each game through `~/.local/share/Steam/ubuntu12_32/reaper` with `SteamLaunch AppId=<id> -- …` (Steam's own launcher;
to be confirmed in step 0). The Deck's graphics share 1 GB of carved-out memory that is **not** in `MemTotal`; graphics
memory taken from system memory ("GTT") is.

---

## S0 — Step 0: the test to find out, on the Deck (the Deck driver, Sonnet medium)

Nothing is installed, deployed or reloaded; no plugin code changes. Read which screen is live first. Never print a
settings value, a process name, a start line or an environment value. The lines to pass are in the plan's § 6; they
were written before any of this was run. Block 0 (front page § 6) comes first: nobody else driving, keep-awake held,
battery at least 20 percent, the Steam account free to start a game.

**S0-0, the probe.** Write this file with the Write tool in your own scratch folder as `memsplit_probe.py` (also in
the session's scratch folder under that name). It reads only and prints numbers only. Run every reading as
`ssh deck@192.168.86.52 'python3 - <word> [model]' < memsplit_probe.py` (the plain form; nothing between).

```python
"""Plan 110c step 0: what is using the Deck's memory. Reads only; prints numbers only, never a name or a start line.
<word>: a state letter (A to F) reads once; "time" times ten reads; "load <model>" / "unload <model>" for the Deck's
own Ollama (an empty generate call loads a model; keep_alive 0 lets it go)."""
import glob, json, os, statistics, sys, time, urllib.request

OLLAMA = "http://127.0.0.1:11434"

def post(path, body, timeout=180):
    req = urllib.request.Request(OLLAMA + path, data=json.dumps(body).encode(), method="POST",
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        r.read(1 << 20)

def ollama_loaded():
    try:
        with urllib.request.urlopen(OLLAMA + "/api/ps", timeout=3) as r:
            rows = json.loads(r.read(1 << 20)).get("models") or []
    except Exception:
        return None
    return {"models": len(rows), "size_mb": sum(int(m.get("size") or 0) for m in rows) // 2**20,
            "size_vram_mb": sum(int(m.get("size_vram") or 0) for m in rows) // 2**20}

def meminfo():
    want, out = {"MemTotal", "MemAvailable", "MemFree", "SwapTotal", "SwapFree"}, {}
    with open("/proc/meminfo") as f:
        for line in f:
            key, _, rest = line.partition(":")
            if key in want:
                out[key] = int(rest.split()[0]) // 1024
    out["SwapUsed"] = out.get("SwapTotal", 0) - out.get("SwapFree", 0)
    return out

def device_mb():
    out = {}
    for name in ("mem_info_vram_total", "mem_info_vram_used", "mem_info_gtt_total", "mem_info_gtt_used"):
        vals = []
        for p in sorted(glob.glob("/sys/class/drm/card*/device/" + name)):
            try:
                with open(p) as f:
                    vals.append(int(f.read().strip()) // 2**20)
            except (OSError, ValueError):
                pass
        out[name] = vals
    return out

def kib(text):
    parts = (text or "").split()
    if not parts or not parts[0].isdigit():
        return 0
    n, unit = int(parts[0]), (parts[1] if len(parts) > 1 else "")
    return {"KiB": n, "MiB": n * 1024, "GiB": n * 1024 * 1024}.get(unit, n // 1024)

def status_kb(pid, keys):
    got = dict.fromkeys(keys, 0)
    with open("/proc/%d/status" % pid) as f:
        for line in f:
            k = line.split(":", 1)[0]
            if k in got:
                got[k] = int(line.split()[1])
    return got

def pss_kb(pid):
    with open("/proc/%d/smaps_rollup" % pid) as f:
        for line in f:
            if line.startswith("Pss:"):
                return int(line.split()[1])
    return 0

def read_once():
    t0, c0 = time.perf_counter(), time.process_time()
    uid, parent = os.getuid(), {}
    for name in os.listdir("/proc"):
        if not name.isdigit():
            continue
        try:
            if os.stat("/proc/" + name).st_uid != uid:
                continue
            with open("/proc/%s/stat" % name, "rb") as f:
                text = f.read().decode("utf-8", "replace")
            parent[int(name)] = int(text.rsplit(")", 1)[1].split()[1])
        except (OSError, ValueError, IndexError):
            continue
    launchers, exe, ai = [], set(), []
    for pid in parent:
        try:
            with open("/proc/%d/comm" % pid) as f:
                comm = f.read().strip()
        except OSError:
            continue
        if comm.lower().endswith(".exe"):
            exe.add(pid)
        if comm == "ollama":
            ai.append(pid)
        if comm != "reaper":
            continue
        try:
            with open("/proc/%d/cmdline" % pid, "rb") as f:
                argv = f.read(16384).split(b"\0")
        except OSError:
            continue
        if b"SteamLaunch" in argv and any(a.startswith(b"AppId=") and a[6:].isdigit() for a in argv):
            launchers.append(pid)
        argv = None  # the start line is dropped at once
    kids = {}
    for pid, ppid in parent.items():
        kids.setdefault(ppid, []).append(pid)
    tree, todo = set(), list(launchers)
    while todo and len(tree) < 2000:
        pid = todo.pop()
        if pid not in tree:
            tree.add(pid)
            todo.extend(kids.get(pid, []))
    t_find = time.perf_counter()
    refused, rss, swap = {"status": 0, "smaps_rollup": 0, "fd": 0}, 0, 0
    for pid in tree:
        try:
            got = status_kb(pid, ("VmRSS", "VmSwap"))
            rss, swap = rss + got["VmRSS"], swap + got["VmSwap"]
        except (OSError, ValueError, IndexError):
            refused["status"] += 1
    t_rss = time.perf_counter()
    pss = 0
    for pid in tree:
        try:
            pss += pss_kb(pid)
        except (OSError, ValueError, IndexError):
            refused["smaps_rollup"] += 1
    t_pss = time.perf_counter()
    gtt = vram = fds = drm = 0
    clients, keys = set(), set()
    for pid in tree:
        try:
            names = os.listdir("/proc/%d/fd" % pid)
        except OSError:
            refused["fd"] += 1
            continue
        for fd in names:
            fds += 1
            try:
                if not os.readlink("/proc/%d/fd/%s" % (pid, fd)).startswith("/dev/dri/"):
                    continue
                with open("/proc/%d/fdinfo/%s" % (pid, fd)) as f:
                    text = f.read(8192)
            except OSError:
                continue
            drm += 1
            fields = {}
            for line in text.splitlines():
                k, _, v = line.partition(":")
                fields[k.strip()] = v.strip()
            keys.update(k for k in fields if k.startswith(("drm-memory-", "drm-total-", "drm-resident-", "drm-shared-")))
            client = (fields.get("drm-pdev"), fields.get("drm-client-id")) if fields.get("drm-client-id") else (pid, fd)
            if client in clients:
                continue
            clients.add(client)
            gtt += kib(fields.get("drm-total-gtt") or fields.get("drm-memory-gtt"))
            vram += kib(fields.get("drm-total-vram") or fields.get("drm-memory-vram"))
    t_gtt = time.perf_counter()
    cpu_ms = (time.process_time() - c0) * 1000
    ai_rss = ai_pss = 0
    for pid in ai:
        try:
            ai_rss += status_kb(pid, ("VmRSS",))["VmRSS"]
            ai_pss += pss_kb(pid)
        except (OSError, ValueError, IndexError):
            pass
    ms = lambda a, b: round((b - a) * 1000, 1)  # noqa: E731
    return {"launchers": len(launchers), "processes_under": len(tree), "exe_outside": len(exe - tree),
            "game_rss_mb": rss // 1024, "game_pss_mb": pss // 1024, "game_swap_mb": swap // 1024,
            "game_gtt_mb": gtt // 1024, "game_vram_mb": vram // 1024, "drm_clients": len(clients),
            "drm_fds": drm, "fds_scanned": fds, "drm_keys": sorted(keys), "refused": refused,
            "ai_proc_rss_mb": ai_rss // 1024, "ai_proc_pss_mb": ai_pss // 1024,
            "ms": {"find": ms(t0, t_find), "rss": ms(t_find, t_rss), "pss": ms(t_rss, t_pss),
                   "gtt": ms(t_pss, t_gtt), "all": ms(t0, t_gtt)}, "cpu_ms": round(cpu_ms, 1)}

def main():
    word = sys.argv[1] if len(sys.argv) > 1 else "unnamed"
    if word in ("load", "unload"):
        post("/api/generate", {"model": sys.argv[2], "keep_alive": "5m" if word == "load" else 0})
        time.sleep(10 if word == "load" else 5)
        print(json.dumps({"did": word, "ollama": ollama_loaded(), "mem_mb": meminfo()}))
        return
    if word == "time":
        runs, mid = [read_once() for _ in range(10)], statistics.median
        print(json.dumps({"state": "time", "runs": len(runs),
                          "ms_mid": {k: mid([r["ms"][k] for r in runs]) for k in ("find", "rss", "pss", "gtt", "all")},
                          "ms_max_all": max(r["ms"]["all"] for r in runs),
                          "cpu_ms_mid": mid([r["cpu_ms"] for r in runs]), "cpu_ms_max": max(r["cpu_ms"] for r in runs),
                          "launchers": runs[-1]["launchers"], "processes_under": runs[-1]["processes_under"],
                          "fds_scanned": runs[-1]["fds_scanned"]}))
        return
    print(json.dumps({"state": word, "at": time.strftime("%H:%M:%S"), "mem_mb": meminfo(), "device_mb": device_mb(),
                      "ollama": ollama_loaded(), "read": read_once()}))

main()
```

The model for `load` is the Deck's starter model as block 0 read it (`ollama list`; expected `gemma4:e2b-it-qat`).
If plan 110b's step 0 has added small models, use the starter, not one of those.

**S0-1, bonsAI's back end runs as `deck` (row P110C-S0-FIND).** Over SSH, find the plugin's back-end process and
print only its owner's name and how many matched, for example
`ssh deck@192.168.86.52 'for p in /proc/[0-9]*; do grep -qas bonsAI "$p/cmdline" && stat -c %U "$p"; done | sort | uniq -c'`.
Record the counts per owner, nothing else. "Could not tell" is an acceptable answer; the plugin's `"flags": []`
already says it is not root.

**S0-2, the six states (rows P110C-S0-FIND and P110C-S0-ADD).** Run in this order; the AI is never loaded beside
God of War (plan 108b, D145 call b7), and the plugin is never reloaded under a running game.

1. **A, no game, AI not loaded.** `unload <model>`, wait 20 s, then read `A` three times, 10 s apart.
2. **B, no game, AI loaded.** `load <model>`, then read `B` three times within 60 s. Then `unload <model>`.
3. **C, the light game.** Start Deep Rock Galactic: Survivor from the Recent Games row (`deck_launchGame`); get into
   a run if the presses are known from plan 108b's step 0, else wait at its main menu; say which. 60 s after it
   settles, read `C` three times, 10 s apart.
4. **D, the light game and the AI.** Only if C's `MemAvailable` is at least 8,000: `load <model>`, read `D` twice
   within 40 s, then `unload <model>` at once. Otherwise write "skipped, only N MB free".
5. Exit the game (`deck_exitGame`), wait 30 s.
6. **E, the heavier game.** Start God of War (if it is not installed, the heaviest game on the Recent Games row; name
   it). Wait 90 s at its title screen; press nothing in the game. Read `E` three times, 10 s apart, then `time` once
   (row P110C-S0-COST). Exit the game.
7. **F, no game again.** Wait 60 s; read `F` twice.

**S0-3, the sizes the bar needs (row P110C-S0-ROOM).** On the Deck's own screen: panel open, Ollama tab ("Run AI on
this Deck" on), Connection tuning open, the ring walked onto the bar. With `deck_readPage` on the Quick Access page,
read the rectangles of `[data-bonsai-memory-bar]` (the button), its row host, the slider's row above it,
`.bonsai-fold-all-host[data-bonsai-fold-all="ollama"]`, `.bonsai-fold-strip[data-bonsai-help-strip="ollama"]`,
`.bonsai-fold-tail`, and `window.innerWidth` and `innerHeight`. Read them again with the ring on Open all. Record all.
Derived and reported: the points between the bar's bottom and the top of the Open all band with the ring on the bar.

**Working out the lines** (write the numbers into the evidence, then each line as pass or fail). Use the middle of
each state's reads. `total` = MemTotal, `free` = MemAvailable, `ai` = Ollama's `size_mb` (0 with nothing loaded).
Do it for four ways of counting the game: `rss`, `pss`, `rss + gtt`, `pss + gtt` (never `vram`: it is outside
MemTotal).

- **Line 1:** C, D and E show `launchers` 1, `processes_under` at least 2 and `exe_outside` 0; A, B and F show
  `launchers` 0. S0-1 shows `deck`.
- **Line 2:** for each way of counting, the matching `refused` count is 0 in at least two of three reads of C and E
  (`status` for `rss`; `smaps_rollup` for `pss`; `fd` as well for the `+ gtt` ways).
- **Line 3:** `rest` = total − free − ai − game. It is above 0 in every state. With swap counted back,
  `rest(C)` is within 0.05 × total of `rest(A)`; `rest(D)` of `rest(B)`; `rest(E) + (SwapUsed(E) − SwapUsed(A)) −
  game_swap_mb(E)` of `rest(A)`. Report how far F's `rest` is from A's (the drift with nothing changed).
- **Line 4:** `vanished(C)` = (free(A) − free(C)) + (SwapUsed(C) − SwapUsed(A)); game(C) / vanished(C) is between
  0.50 and 1.10. The same for E.
- **Line 5:** ai(B) / (free(A) − free(B)) is between 0.85 and 1.15. Report `ai_proc_rss_mb` and `ai_proc_pss_mb` too.
- **Line 6:** in the `time` output, `ms_mid.find` + the chosen way's parts (`rss` or `pss`, plus `gtt` for a `+ gtt`
  way) is at most 50, and `cpu_ms_mid` at most 30 (it covers all four ways, so it is an upper bound).

**Report** one table: the six states × the numbers; then lines 1 to 6 each as pass or fail with its numbers, per way
of counting; then the cheapest way that passes lines 1 to 4, or "none". Pass nothing the line does not support. Put
the game's name and the model's name in the evidence; never a process name or a start line.

---

## MA — The back end hands the bar the four parts (★★ `[ollama]` `[platform]`, Sonnet high; no look)

**Goal.** The bar's existing reading also carries the Deck's total, its free memory, the game's share and the rest,
as numbers only, with the game read only under the permission.

**What a pass looks like on the Deck, and the test at that level.** On the Deck, with Deep Rock Galactic: Survivor
running and "Read game & screenshot context" on, the reply of `get_ollama_memory_in_use` says `game_state: "read"`,
its `game_bytes` is within 10 percent of the step 0 probe's chosen-way number taken the same minute, and
`loaded_bytes + game_bytes + other_bytes + free_bytes == total_bytes`; with the switch off it says `"off"` and
carries `game_bytes: null`. **Test at that level:** `tests/test_memory_split.py` drives `Plugin.get_ollama_memory_in_use`
(the real method) over a fake `/proc` folder and a fake meminfo with a stand-in Ollama, and asserts the five numbers
add up and the word is `read`; the same with the permission off asserts `off`, `game_bytes` `None`, and that no file
under the fake `/proc/<pid>` was opened.

**Waits on.** S0: the way of counting that passed lines 1 to 4 (the session puts it in your task text: `rss`, `pss`,
`rss + gtt` or `pss + gtt`), and line 6. No measurement in the task text: stop and say so.

**What to build.**

1. **New `py_modules/backend/ollama/game_memory.py`:** `read_game_memory(proc_root: str = "/proc", uid: int | None =
   None, way: str = <S0's way>) -> tuple[str, int | None]` returning `("read", bytes)`, `("no_game", None)` or
   `("unreadable", None)`. Blocking; pure reads.
   - Off a machine with `os.getuid` or with no `proc_root`: `("unreadable", None)` at once.
   - List `proc_root`; keep digit names whose folder is owned by `uid` (default `os.getuid()`); parent from `stat`
     read after the last `)` (copy `ollama_stop_service.py` L463-473's parsing).
   - A launcher: `comm` exactly `reaper`, then its `cmdline` (read at most 16 KiB) holds an element `SteamLaunch` and
     an element `AppId=` followed by 1 to 10 digits. The start line lives only inside the one function that answers
     yes or no.
   - Every process under any launcher (a visited set; at most 1,000 processes, else `unreadable`).
   - Its memory per S0's way: `VmRSS` from `status`, or `Pss` from `smaps_rollup`; for a `+ gtt` way, the `/dev/dri/`
     descriptors' `fdinfo` (each read at most 8 KiB; at most 8,192 descriptors per process, else `unreadable`), one
     count per DRM client (`drm-pdev` with `drm-client-id`), `drm-total-gtt` or else `drm-memory-gtt`; never VRAM.
   - A process that vanishes mid-walk is skipped. A refusal on a process still alive makes the whole answer
     `unreadable` (rule 5).
2. **New `py_modules/backend/ollama/memory_split.py`:** `async def read_memory_split(plugin, ai_bytes: int) -> dict`,
   never raises.
   - `MemTotal` and `MemAvailable` from `/proc/meminfo` (extend nothing in `ollama_memory_guard.py`; a small reader
     here, or reuse `read_available_mb` and add a total reader beside it in this file).
   - Permission (rule 2): `await plugin.load_settings()` then both keys through `capability_enabled`; a failed load
     counts as off. Off: `game_state "off"`, no walk, the cached reading dropped.
   - On: `read_game_memory` through `asyncio.to_thread`, **at most once every 9 seconds** (a module-level last
     reading with a `time.monotonic` stamp; a call inside 9 s reuses it; tests can reset it).
   - The reply's new keys: `total_bytes`, `free_bytes`, `game_bytes`, `other_bytes` (total − free − ai − game, with
     a missing game counted as 0 so it folds into the rest; clamped at 0; `None` when total or free is unknown),
     `game_state`. **Only if c3 is A or B** (the session says): `room_for_ai`: `"enough"`, `"short"` or `"unknown"`,
     from `check_memory_for_model(DEFAULT_OLLAMA_BASE_URL, first)` where `first` is the first model
     `resolve_ask_model_routing` gives for a text question with no pin (call it as `ollama_ask_service.py` L275-289
     does; never rebuild the order). Computed only while `ai_bytes` is 0; with the AI loaded it is `"enough"`. If that
     call needs more than reading the installed list, return `"unknown"` and say so.
3. **`main.py` L1247-1249 only:** `reading = await ollama_game_unload.memory_in_use(self)`, then return it merged with
   `await memory_split.read_memory_split(self, reading.get("loaded_bytes", 0))`; the docstring says the reply now
   carries the four parts. `memory_in_use` itself is not changed, so its exact-reply tests stay as they are.

**Files owned.** The two new modules; `main.py` (that method only); new `tests/test_game_memory.py` and
`tests/test_memory_split.py`; `tests/test_ollama_free_memory_button.py` (additions only, and only if the real-method
test needs a stand-in for the new read). **Not yours:** `ollama_game_unload.py`, `ollama_memory_guard.py`,
`capabilities.py`, any screen file, `src/types/rpcMethods.ts` (no new method, so it does not change).

**Tests.** `tests/test_game_memory.py`, on a fake `proc_root` built like `tests/test_ollama_locate.py` L90-112 (write
`stat`, `comm`, `cmdline`, `status`, `smaps_rollup`, `fd` links and `fdinfo` as the way needs): a launcher with
children and grandchildren gives their sum; a `reaper` without `SteamLaunch`, or with `AppId=` not digits, is not a
launcher; a launcher owned by another `uid` is skipped; no launcher gives `no_game`; a parent loop ends; the
1,000-process cap gives `unreadable`; two descriptors of one DRM client count once. `tests/test_memory_split.py`:
permission off makes **no** `/proc/<pid>` read (patch `game_memory.read_game_memory` to raise `AssertionError`) and
gives `off`; on gives `read` (the pair; break the guard once, see the test fail, name the failure in the commit); the
Kids lock on gives `off`; **a marker name** planted in a fake process's `comm` and `cmdline` (for example
`P110C-MARKER-NAME`) appears in neither `json.dumps(reply)` nor any captured log record; every value in the reply is
an `int`, `None`, a `bool` or one of the fixed words; two calls inside 9 s walk once and a call after 9 s walks again;
total or free unreadable gives `None` for `other_bytes`; `other_bytes` never below 0. Run the existing
`tests/test_ollama_free_memory_button.py` and `tests/test_ollama_game_unload.py` unchanged.

**Searches before you start.** `git grep -n "memory_in_use\|get_ollama_memory_in_use\|loaded_bytes" -- tests src
scripts`; `git grep -n "ollama_game_unload\|memory_split\|game_memory" tests/test_seam_contracts.py` (nothing pinned
at the tip: confirm); `git grep -n "capability_enabled" -- py_modules` to copy the check's shape.

**Light checks before each commit.** `npx tsc --noEmit`; `npm run build`; `node scripts/check-focus-patterns.mjs`;
your Python test files by name with `python -m unittest` and `PYTHONPATH` set to your copy, its `py_modules` and its
`tests` (never `scripts/run_python_tests.py`, which runs the whole suite); `python scripts/check_headers.py --level
full` (each new file gets the house header: Title, Purpose, Used for, Solves, Does not); `python scripts/ratchet.py
check`; `python scripts/growth_limit.py`. Never the full sets, never `verify.py --quick`.

**Report.** Commits; the way of counting built; the one test that fails without the permission guard and the line it
guards; every file the back end now opens and how often; that no host is contacted beyond the Deck's own Ollama at
`127.0.0.1:11434` (as today); what is in the reply; one line: what a person will notice.

---

## MB — The bar as picked (★★★ `[ui]` `[focus]`, Opus medium)

**The drawing is the design.** Board 9, tab 5, the cards picked for c1, c2 and c3 (and c5's words if answered). Open
the live page and build what is drawn, with the picked card's words exactly; the sizes come from the drawing and from
S0-ROOM, not from sums. Where the drawing and this brief disagree, the drawing wins and your report says so. The
drawn example numbers (5.9, 3.3, 2.8, 2.8 "of 14.8 GB") are examples: real sizes use `bytesToGb`, so the Deck's
total reads about 14.5 GB.

**Goal.** The Ollama tab's memory bar shows the parts the back end reports, as picked, and stays one D-pad stop that
frees the AI on A.

**What a pass looks like on the Deck, and the test at that level.** On the Deck, with a light game running and the AI
loaded, the bar shows four parts whose sizes match the back end's numbers to 0.1 GB, the game's part named as Steam
names the running game, a head line of total minus free out of the total; the bar is still one stop between the
slider's knob and Open all, and A still frees the AI with today's words. **Test at that level:** a screen test on the
fake back end answering a four-part reading renders the Ollama tab and finds four parts with those sizes, the game's
name, the head line, and in the tab's walk (`OllamaTab.memoryBarWalk.test.tsx`, Steam's own scroll modelled by
`src/test-harness/deckAnswerWalk.ts`) one stop for the bar, no stop twice, and the bar clear of the Open all band.

**Waits on.** MA landed; picks c1 to c3; S0-ROOM's numbers in your task text. Missing any: stop and say so.

**What to build.**

1. `useOllamaMemoryBar.ts`: read the new keys (`total_bytes`, `free_bytes`, `game_bytes`, `other_bytes`,
   `game_state`, and `room_for_ai` if built); keep every word and timing of today (L45-55, L33-42) and the press
   untouched. The fill's full length is `total_bytes`; **a reply without `total_bytes` (an older back end, the stand-in
   PC) draws exactly today's bar.** The game's name: `Router.MainRunningApp?.display_name` (as
   `useBonsaiAskOrchestration.ts` L831-832 reads it), read in the hook, never from the back end; with no name, the
   drawing's fallback word.
2. `OllamaMemoryBar.tsx`, and a new small file for the key if the bar file would grow past its header's promise: the
   head line, the thicker four-colour rail, the key, as drawn. Colours: the AI `#77c4da`, the game `#f0a35e`, Steam and
   the Deck `#5c6573`, free as the drawing's soft green stripes; never the Speed green `#4ade80` or the Expert red
   `#f87171`. States: four parts; no game (three); the AI not loaded (its part empty, head line kept); "Freeing
   memory…"; the freed line; with `game_state` `off`, `unreadable` or `no_game`, the game is folded per c2's pick
   (c2-A: "Everything else" = `other_bytes`, which already holds the game). Each part's element carries
   `data-bonsai-memory-part="ai|game|other|free"` and `data-bytes="<n>"` so the rig reads exact numbers; keep
   `data-bonsai-memory-bar` and `data-bonsai-memory-bar-fill`.
3. c3 A: the line under the bar when `room_for_ai` is `"short"`, the picked card's words. c3 B adds a button: a new
   stop after the bar (Down from the bar → the button → Open all; Up the reverse): `useOllamaTabFocus.ts`
   `findTuningLast` (L149) must return it, the walk test covers it, and `docs/focus-graph.md` L1598-1607 gains its
   route (run `python scripts/docs_toc.py`). With c3 A or today, no focus file changes.
4. c5 if answered: the strip words at `ollamaTabFolds.ts` L69 and the label `MEMORY_BAR_WORDS.label`; then Search's
   row label at `bonsaiSettingsIndex.ts` L71 and its test; add "game memory" to that row's words.
5. The fake back end's reply at `src/test-harness/fakeDeckyRpc.ts` L136 gains the new keys with zeros and `null`
   game (so every other test keeps today's look).

**Files owned.** `OllamaMemoryBar.tsx`, `useOllamaMemoryBar.ts`, a new key file if needed, their tests
(`OllamaMemoryBar.test.tsx`, `OllamaTab.memoryBarWalk.test.tsx`), `fakeDeckyRpc.ts` (that one reply), and only with
the picks named above: `ollamaTabFolds.ts` L69, `bonsaiSettingsIndex.ts` L71 and its test, `useOllamaTabFocus.ts`,
`docs/focus-graph.md`. **Not yours:** any Python file, `OllamaTab.tsx` (if the mount must change, stop and report),
the answer bubble, `src/index.tsx`, what the main screen passes to tabs (`scripts/ratchet.json` counts it).

**Tests.** Extend `OllamaMemoryBar.test.tsx`: four parts from a four-part reply (sizes, colours by part, the game's
name from a stubbed `Router.MainRunningApp`); three without a game; folded with `off` (and the same with
`unreadable`); a reply with no total draws today's words and fill (the pair that guards the stand-in); today's
freeing and freed words unchanged; the c3 line on `short` only. `OllamaTab.memoryBarWalk.test.tsx`: Up and Down
around the bar unchanged, no stop twice, the taller bar clear of the band under Steam's modelled scroll. Note the
test setup's `useQuickAccessVisible` is mocked to `false` (`src/test-harness/setup.ts` L13): set it where a read is
needed. **Searches:** `git grep -n "loaded_bytes\|get_ollama_memory_in_use\|AI in memory\|data-bonsai-memory-bar"
-- src scripts packages docs/focus-graph.md`; `OllamaTab.foldedWalk.test.tsx` and `bonsaiSettingsIndex.test.ts`
pin the bar and its row; run them.

**Light checks before each commit.** `npx tsc --noEmit`; `npx vitest run <your test files> --maxWorkers=2` (with
`OllamaTab.foldedWalk.test.tsx` and `bonsaiSettingsIndex.test.ts`); `npm run build`;
`node scripts/check-focus-patterns.mjs`; `python scripts/check_headers.py --level full`; `python scripts/ratchet.py
check`; `python scripts/growth_limit.py`. No Python tests unless a `.py` changed (none should). Never the full sets,
never `verify.py --quick`.

**Report.** Commits; the bar's height in points beside today's 39 and the room left above the band on the Deck's
screen from S0-ROOM's numbers; the exact presses around the bar and where each lands, so the Deck checks can be
written from them; anything in the drawing you could not build; one line: what a person will notice.

---

## MC — The room bar inside the low-memory warning (Opus medium; after 110b's lanes AJ and AD)

**Picked: c4 "now" (2026-12-06) and the look `b5-room` (2026-12-07, board 9's tab 8). The drawing is the design;**
where it and these words disagree, the drawing wins and your report says so. This is not the Ollama tab's four-part
bar made small, and it reads nothing from lanes MA and MB.

**Goal.** Inside the low-memory warning's bubble, under its two sentences and above its buttons: one outlined bar
that is the room beside the game; the AI's bar inside it, breaking out through its right end; the stretch outside
the outline in red; and one line under it, the card's words with the turn's own numbers: "Too big by 1.3 GB: needs
5.9, room for 4.6."

**The numbers are the warning's own** (the turn's `low_memory`: the live status, or the saved turn, which keeps
them since 110b's lane AJ): need = `needed_mb`; room = `available_mb - limit_mb`, never under 0; over = need - room.
Shown in GB to one decimal, MB / 1024, rounded the way the Ollama tab's bar rounds (use its helper if lane MB has
landed; do not wait for it). The outline's length is room / need of the line and the red stretch is over / need,
both from the numbers, never by eye. Clamp every share to 0 to 100 percent, so strange saved numbers can only draw a
bar of bounded length.

**The pass on the Deck.** P110C-WARN-01: memory made short with the test switch (110b, § 6), a question asked in
Speed. Pass: under the two sentences the bar and its line show; the line's three numbers agree with the warning's
own to 0.1 GB; the red stretch's share of the bar is over / need to within one point of length; the two buttons and
the D-pad route are as lane AD left them (the bar is not a stop); after the panel is closed and reopened, the same
bar and the same numbers show. **Test at that level:** a turn with `notice: "low_memory"` and the Deck's own
numbers (6,601 free, 5,872 needed, 729 left, 2,000 kept) draws an outline 78.4 percent of the line (4,601 / 5,872),
a red stretch of 21.6 percent, and the line "Too big by 1.2 GB: needs 5.7, room for 4.5."; the same turn read back
from a saved chat draws the same; a turn with the notice and no numbers (a chat saved before, or numbers dropped as
strange) draws no bar and no line; the bar and its line add no focusable, and a bounded walk through the turn visits
no stop twice.

**States the drawing does not show.** Room 0 (free memory at or under what is kept back): the outline is a stub
8 points long at the left, all of the AI's bar is red, and the line reads "Too big by 5.7 GB: needs 5.7, room for
0." One button (`offer_auto` false): the bar and its line are the same. Say in your report how each looks on the
Deck's screen.

**What to build.** One small new file beside `lowMemoryNotice.ts` (`src/features/answer/transcript/`), pure:
numbers in, the bar and its line out; mounted in the warning's bubble after the words, where lane AD left the body
(`buildAnswerBubbleElement.tsx`). Colours and sizes from the board (`docs/demos/mockup-board-9/src/68-warning-simpler.css`,
the room bar): the AI's `#77c4da` (the Ollama tab's bar), the red `#f87171` (re-find it in `askMode.ts`, where the
drawer took it from Expert's colour), the outline 12 points high with the AI's bar 6 inside it, the line in the foot
line's type. Check them against P110B-M-FOOT's measured sizes.

**Files you own:** the new file and its test; the one mount in the bubble. **Not yours:** the warning's words and
buttons (AD), the marker and the saved numbers (AJ), the Ollama tab's bar (MB). No D-pad stop is added, so
`docs/focus-graph.md` does not change; say so in the report. **Busy file:** the answer bubble, one at a time with AD
and AF2, each re-read against the last. **Before landing:** the security reviewer's question 5 (110b's briefs).

---

## K — The bookkeeper's paperwork (Sonnet medium)

- **At go:** this plan's share of D147 (c1 to c7 as answered).
- **Rows for `docs/testing-plan-110.md`, each naming its machine:** P110C-S0-FIND, P110C-S0-ADD, P110C-S0-COST,
  P110C-S0-ROOM (the Deck, the driver, over SSH); P110C-BAR-01, P110C-BAR-02, P110C-BAR-03, P110C-BAR-OFF-01,
  P110C-FREE-01, P110C-COST-01 (the Deck, the rig); P110C-GIVE-MORE-01 only with c3 A or B; P110C-WARN-01 only with
  MC; P110C-HAND-01 (the maintainer's hands; also on the "checks only you can do" page). The stand-in PC cannot run
  any of them: it has no Deck memory counters.
- **The roadmap entry:** to Verify, naming the rows, in the sweep after MB lands; to Done as one line when the rows
  and P110C-HAND-01 pass.
- **`docs/troubleshooting.md`:** one line: the memory bar counts the game only with "Read game & screenshot context"
  on; otherwise the game is in "Everything else".
- **The changelog:** one line when MB lands.

## The security reviewer's questions (lane MA, before it lands; Sonnet high, model passed by hand)

1. Is the permission check (both halves of "Read game & screenshot context", through `capability_enabled`, which
   also covers the Kids lock) explicit and run before the first open of any `/proc/<pid>` file? With it off, is truly
   nothing of another process opened?
2. Can a process name, a start line, a process number, a path, a user name or an environment value reach the reply,
   a log line, an error message, the screen or the AI's prompt? (The test plants a marker name: check it is the right
   test.)
3. Is any screen input used in a path or a shell? (The method takes none; confirm nothing reads one from a setting
   either, and that there is no `subprocess`.)
4. Can an odd or hostile same-user process make the walk misbehave: a fake `reaper` with `SteamLaunch AppId=1` (the
   harm should be only a wrong number on screen), a parent loop, a huge start line, thousands of descriptors, a file
   that never ends? Are the caps real?
5. Do errors leak internals (a traceback with paths in the log, an exception's text in the reply)?
6. Is every read limited to processes of the same user, and is anything written anywhere?
