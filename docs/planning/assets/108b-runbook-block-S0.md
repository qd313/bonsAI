# Plan 108b, Deck block S0: the test to find out (readings only, no new code)

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-23 from section S0 of [108b-lane-briefs.md](108b-lane-briefs.md); where the two differ, this page
wins. **No deploy in this block:** the build on the Deck is the one plan 107 left. Read its hash; do not assume it.

Evidence files go to `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108b-<ROW>.json` (never overwrite;
`-try2` if the name exists), screenshots beside them with the same stem. Every Deck command is exactly
`ssh deck@192.168.86.52 '<command>'`. Pass the row's name as `rowId` on every rig tool call. You commit nothing. Your
handover goes to `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108b-handover-S0.md`. If your memory runs
low, write the handover and stop, naming the readings left.

## The block runs in two halves, one driver each (added 2026-11-23, at go)

The maintainer picked a "Free the AI's memory now" button (board 7, card B), so the screen lane needs a measurement
of the Ollama tab, and the main lane waits only on reading 5. Both come first:

- **S0a (short, about 20 minutes):** S0.0 setup (all of it except step 8: no chat is made in this half), then
  **S0.5** (the notice), then **S0.8** (the Ollama tab measurement), then the put-back for what this half touched.
  Handover: `108b-handover-S0a.md`. Keep the settings backup on the Deck for the second half.
- **S0b (the rest, about 50 minutes):** S0.0 steps 1, 2, 4, 5, 6, 7 and 8 (no new backup: compare against the one
  S0a made), then S0.1, S0.2, S0.3, S0.4, S0.6 and S0.7. Handover: `108b-handover-S0b.md`.

## Standing rules for the whole block

- **Stop line:** if `MemAvailable` reads under 1,500 MB at any moment, unload the AI at once (below), write it down,
  and end that reading.
- **Never reload the plugin with a game starting or running.** With a game up, close and reopen Quick Access instead.
- Unload the Deck's AI before every game launch, except in reading 4b.
- **God of War is not launched in this block** (the maintainer's call b7: skip it). Only Deep Rock Galactic: Survivor.
- **Never press "Ask anyway".** If the low-memory warning shows, record its numbers and end that reading.
- Never print the values of the plugin's settings file. Key names only.
- Never press A on the question box. Questions go in with `deck_typeText` (ring on the question box, `clear: true`,
  `submit: true`) or the fallback script, as your helper file says.
- **Every question is worded once.** Use the six below in order; never repeat one. A repeated question is answered
  from memory and measures nothing.

## Commands (over SSH, on the Deck)

- **Loaded models, names only:** `curl -s 127.0.0.1:11434/api/ps`
- **Unload:** for each model listed, `curl -s 127.0.0.1:11434/api/generate -d "{\"model\":\"<name>\",\"keep_alive\":0}"`;
  read `/api/ps` again until it is empty.
- **Memory:** `grep -E "MemAvailable|^Cached|SwapTotal|SwapFree" /proc/meminfo; cat /proc/pressure/memory`
- **The timed load** (straight to Ollama, so no answer memory is involved):
  `curl -s 127.0.0.1:11434/api/generate -d '{"model":"<T>","prompt":"Say the single word ready.","stream":false,"keep_alive":"10m","options":{"num_ctx":<W>,"num_predict":4}}'`
  Record `load_duration`, `prompt_eval_duration`, `eval_duration` and `total_duration` from the reply (they are in
  nanoseconds; write seconds too). If `load_duration` is missing, time the call with `date +%s.%N` before and after
  and say so. `<T>` is the answering model's name and `<W>` its window: in reading 1, after the first panel question,
  read both from `/api/ps` (`name`, `context_length`) and use those same two values for every timed load after. A
  load at another window makes the next panel question load the model again.
- **The plugin's log:** `tail -n 80 ~/homebrew/logs/bonsAI/*.log` (if the folder differs, `ls ~/homebrew/logs/`).
- **The timed panel question:** Main tab only. Start time is the log's `keep_alive … [ask]` line for that question.
  First word is the first page read in which the new answer has text (read every second). Write both times and the
  gap in seconds.

**The six questions, in this order:**

1. What does the Scout class do best in Deep Rock Galactic Survivor?
2. Which upgrade should I take first as an Engineer in Deep Rock Galactic Survivor?
3. How do overclocks work in Deep Rock Galactic Survivor?
4. What is the fastest way to mine gold in Deep Rock Galactic Survivor?
5. How do I beat the first dreadnought in Deep Rock Galactic Survivor?
6. What do the different biomes change in Deep Rock Galactic Survivor?

---

## S0.0 Setup (row P108B-S0-SETUP)

1. `deck_status`: the stop switch armed, no other chat's lease. `deck_holdAwake` for 100 minutes; write `expiresAt`.
   You release it at the end (S0.7).
2. Which screen is live (the Deck's own or an outside one) and the window size. Plan 107 ended with an outside screen
   live; say which it is now. Do not change it.
3. Back up the settings folder: `tar czf /home/deck/p108b-settings-backup.tgz -C /home/deck/homebrew/settings bonsAI`.
4. The build: `sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`. Write it into every evidence file.
5. Ollama's version (`curl -s 127.0.0.1:11434/api/version`), `/api/tags` (names only), `/api/ps`, the memory command.
6. The saved chats: count the files in `~/homebrew/settings/bonsAI/chat_slots/`. **If there are 10 (the cap), stop
   here and tell the session before going on;** a new chat at the cap could push out one of the maintainer's own.
7. The settings, key names only, except these values: `ollama_keep_alive`, `ask_mode`, `dev_preload_ask_model`.
8. No game running. Open the plugin on the Main tab (the first open after a reload may fail once). Start a new chat
   for this block and write its name into the evidence: you delete it at the end, through the plugin's own Delete
   chat box.

## S0.1 Reading 1, no game (row P108B-S0-COLD-WARM, first half)

1. Unload. Memory.
2. **Panel question 1, cold.** Read `<T>` and `<W>` from `/api/ps` right after it; memory.
3. **Panel question 2, warm,** within 40 seconds of the first answer ending. Memory.
4. Unload. Timed load, cold. Timed load again at once, warm. Memory after each.
5. Unload. The same pair of timed loads once more. Unload.

## S0.2 Reading 2, a light game (same row, second half)

1. Unload. Launch Deep Rock Galactic: Survivor from Home. Wait 30 seconds with it in front. Get into a mission the way
   the earlier mission run did: read `plan79-SCR-10-MISSION.json` in the workshop's test-evidence folder for the
   route. Write exactly where the game stands: live, paused on an upgrade pick, or the title screen. A picture.
2. Memory. **Panel question 3, cold.** Memory.
3. **Panel question 4, warm,** within 40 seconds of the third answer ending. Memory.
4. Unload. The two timed loads, cold then warm. Memory after each.
5. If the low-memory warning shows instead of an answer: record its numbers, take a picture, end this reading.

**The number the plan reads:** question 3's wait minus question 4's wait, in seconds. The timed loads are the
cross-check.

## S0.3 Reading 3, the idle AI beside the game (row P108B-S0-IDLE-HOLD)

1. Game in front, panel closed. Turn on Steam's performance overlay so it shows the frame rate (Quick Access, the
   battery page, Performance Overlay Level; the mission run read the rate from it). If it cannot be shown, write
   UNCLEAR for frames and keep going with memory only.
2. AI unloaded: three screenshots 20 seconds apart (frame rate), and memory.
3. One timed load (nobody asks afterwards). Wait 30 seconds. Then screenshots and memory at 0, 2.5 and 5 minutes.
4. Unload. Three screenshots and memory once more.

**The numbers the plan reads:** the game's frame rate with and without the idle AI; the lowest `MemAvailable` with
it loaded; how much swap in use grew over the five minutes (SwapTotal minus SwapFree, start against end).

Turn the overlay back off at the end of this reading.

## S0.4 Reading 4, a game starting (row P108B-S0-GAME-START)

1. Exit the game. Wait until Home shows.
2. **4a, clean.** AI unloaded. Note the Deck's clock (`date +%s.%N`). Launch the game. A screenshot and the memory
   command every 5 seconds until the title screen shows. Record the seconds to the title screen and the lowest
   `MemAvailable`. Exit; wait for Home.
3. **4b, on top of a loaded AI.** One timed load (it holds for ten minutes). The same launch and the same reads, with
   the stop line armed. Exit; wait for Home. Unload.

## S0.5 Reading 5, Steam's "a game started" notice with the panel closed (row P108B-S0-NOTICE)

This is the reading that decides whether the main piece can be built. Pass: a `running: true` entry within 5 seconds
of each of three launches, with the panel closed.

1. **How to run a line in Steam's page.** Copy `scripts/deck_send_ask.py` into your scratch folder. Keep its
   connection code (`ws_connect`, `ws_send`, `ws_recv`, `evaluate`). Change only two things: the target it picks
   from `http://127.0.0.1:8080/json/list` (prefer the one whose title is `SharedJSContext`; if there is none, the
   QuickAccess one; write which you used), and the expression it evaluates (taken from its command line). Run it as
   `ssh deck@192.168.86.52 'python3 - --expr "<line>"' < <your copy>`, or put the line inside the copy if the quotes
   will not survive. **If no target accepts the line, do not look for another way:** write COULD NOT RUN with the
   error and tell the session.
2. With no game running, evaluate once:
   `window.__p108b = []; window.__p108bStop = SteamClient.GameSessions.RegisterForAppLifetimeNotifications(function (n) { window.__p108b.push({t: Date.now(), id: n.unAppID, running: n.bRunning}); }); "ok"`
3. Close the panel. Note the Deck's clock in milliseconds (`date +%s%3N`). Launch the game. Wait 30 seconds. Read
   `JSON.stringify(window.__p108b)`.
4. Exit the game; wait for Home; read it again.
5. Three launches in all (steps 3 and 4 three times).
6. At the end: `window.__p108bStop.unregister(); delete window.__p108b; delete window.__p108bStop; "clean"`.

Record, for each launch: the gap from the launch to the `running: true` entry, in milliseconds. Also whether each exit
gave a `running: false` entry, and any entry whose id is not the game's (Deep Rock Galactic: Survivor is Steam app
2321470; check the id you see against the game's own page if unsure).

## S0.6 Reading 6, sleep (row P108B-S0-SLEEP). Only if the block has taken under 50 minutes so far

No game. One timed load with `"keep_alive":"5m"` in place of `"10m"`. Read the model's `expires_at` from `/api/ps`.
Release the hold, `deck_sleepAndWake` for 120 seconds, take the hold again. Read `/api/ps` again, then one timed
load. Record: still loaded or not, whether `expires_at` moved, and the load time. If skipped for time, say so.

## S0.8 The Ollama tab, where a new button would go (row P108B-M-TAB). No game running

A measurement only, for the lane that builds the button. Write which screen is live; do not change it.

1. Open the plugin's Ollama tab. Open the section "Connection tuning" if it is folded (its title row, A).
2. Walk the D-pad to the "Keep models loaded" slider's knob, one press at a time, and write each landing's label.
   Count the presses from the tab's first stop.
3. With the ring on the knob, read the box (top, bottom, height, in the page's own points) of: the knob's whole row,
   the slider itself, the "Keep models loaded: …" line, the "Open all" button, the help strip at the bottom of the
   panel (its text too), and the panel's visible bottom edge. Also the row above the slider ("Custom timeouts" or
   whatever is there) and its box. A screenshot.
4. Press Down once. Write where the ring landed, its box, and whether it is fully visible above the help strip and
   the panel's bottom. A screenshot. Press Up once and confirm the ring is back on the knob.
5. Press Down from the knob until the ring stops moving, then Up back to the knob, writing each landing. No stop may
   be pressed more than twice.
6. Leave the tab where you found it.

## S0.7 Put back (in the handover)

- Nothing loaded (`/api/ps` empty), no game running, the performance overlay off.
- The block's chat deleted through the plugin's own Delete chat box; the chat count back to what S0.0 read.
- The settings compared key by key with the backup (`tar xzf` into a scratch folder on the Deck, then `cmp`): only
  differences you can name, and none in the values you were told not to change. Delete the scratch copy; keep the
  backup file and name it in the handover.
- `deck_holdAwake` released.

**The handover:** the build hash; for each reading, its numbers written beside the line the plan reads them against
(below); anything that could not run and why; the put-back list.

| Reading | The line it is read against (set before measuring) |
|---|---|
| 2 | A cold start beside the game costs at least 20 seconds more than a warm one (the panel questions' gap) |
| 3 | The idle AI costs the game nothing seen: within 2 frames a second, at least 3,000 MB free, swap in use grows under 200 MB in five minutes |
| 5 | A `running: true` entry within 5 seconds of each of three launches, panel closed |

You do not judge go or no-go. You report the numbers; the session reads them against the lines.
