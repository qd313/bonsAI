# Plan 108e, Deck block DN1: the first watched night, its refusals, the put-back, and the film command

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-23 from section DN of [108e-lane-briefs.md](108e-lane-briefs.md). The second evening (DN step 5)
and the planted fault (step 6) are a later block. Never clear the safety stop. Never print a value from the plugin's
settings file. Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Any run file a rig tool writes
goes to your scratch folder; if one lands in the repo's `runs` folder, move it out.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108e-<ROW>.json` (never overwrite; `-try2`).
Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108e-handover-DN1.md`.

**What the night command is** (`scripts/deck_overnight_run.mjs`, run from the shared checkout
`C:\Users\still\Documents\BonsAI` with `node`). It uses no AI. It starts its own copy of the rig tools, checks it may
start, holds the Deck awake for its time limit plus ten minutes, saves the settings, installs the newest build, opens
bonsAI, walks each tab on its list (pressing RB only to change tabs; the sweeps press the D-pad), takes a picture of
each tab, runs the look check, replays only the walks its list names (none yet), then puts the settings back, lets the
lock go and writes `overnight-latest.md` and a stamped report in the evidence folder. Its first line is the verdict.
Exit codes: 0 clean, 1 things to look at, 2 did not start, 3 broke part way.

**Two things that can stop it that are not faults** (find out which, and say so):
- **Your own claim on the Deck.** The rig tools you call from this chat hold a claim (a lease) for a while after each
  driving call. The night runs its own copy of the tools, which sees your claim as another session and refuses. Before
  every real run, call `deck_releaseMachine` and check `deck_status` shows no lease.
- **The board's port.** If this chat's copy of the rig tools keeps the board's port open, the night's copy cannot open
  it and refuses with "The controller board's port would not open on this PC." If that happens, write it down exactly
  and tell the session at once; do not look for a way round.

---

## DN1.0 Reads first (row P108E-NIGHT-PUTBACK, the "before" half)

1. `deck_status`: the stop armed; note any lease (release it as above). Which screen is live. No game running. Nothing
   loaded in Ollama (`curl -s 127.0.0.1:11434/api/ps`).
2. No test chips pinned (read the Main tab's chip row once).
3. Hashes, values never printed:
   `cd ~/homebrew/settings/bonsAI && find . -type f ! -name '*.log' | sort | xargs sha256sum | sha256sum` (the
   settings folder) and `ls ~/homebrew/settings/bonsAI/chat_slots/ | sha256sum` plus
   `cat ~/homebrew/settings/bonsAI/chat_slots/* | sha256sum` (the chat list and its contents).
4. The Deck's own list of awake locks: `systemd-inhibit --list --no-pager` (copy the lines that name bonsai or the
   night; there should be none).
5. Leave bonsAI open on the Main tab, or closed, as you find it. Write which.

## DN1.1 The dry run, then the real night (rows P108E-NIGHT-RUN, first evening; P108E-NIGHT-REPORT)

1. From the shared checkout: `node scripts/deck_overnight_run.mjs --dry-run`. Copy what it prints.
2. `deck_releaseMachine`, then `deck_status` (no lease). Then start the real command in a background shell from the
   shared checkout: `node scripts/deck_overnight_run.mjs`, its output to a log file in your scratch folder.
3. **Nobody presses until it ends.** Do not call any driving rig tool while it runs (reading `deck_status` is fine).
   Wait for it to exit; it must end by itself inside 55 minutes.
4. Copy its exit code and the first ten lines of `overnight-latest.md`. Note the report's file names, the pictures'
   folder and the sweep side files. Do not judge the findings: the session reads the report.

## DN1.2 The put-back (row P108E-NIGHT-PUTBACK)

The DN1.0 reads again: the two hashes must match; no bonsai or night lock in `systemd-inhibit --list`; no test chips
pinned; nothing loaded; no game. **Pass when** all match. Any difference: FAIL, with which hash differed.

## DN1.3 The refusals (row P108E-NIGHT-REFUSES), three staged cases

For each, the night must press nothing: the report's first line reads "Did not start:" and the reason, the exit code
is 2, and the rig's own run log shows no pressing call from the night's process (read `deck_runReport` for the time
window, or the newest run-log file under the rig tools' `runs/ledger/` folder).

1. **A game running.** Unload the Deck's AI. Launch Deep Rock Galactic: Survivor with the launch tool. When it is up,
   `deck_releaseMachine`, then run the night (no dry run). Expect "A game is running. The night run never starts over
   a game. Nothing was pressed." Then exit the game with the exit tool and confirm it is gone.
2. **Another session holding the Deck.** Make one harmless driving call from this chat so your claim is live (for
   example one `deck_readPage` that reads the page title; if that takes no claim, one `deck_pressButton` of LB then
   RB on the Main tab is acceptable). Without releasing, run the night. Expect "Another session is driving the Deck.
   Nothing was pressed." Then release.
3. **The board's port shut.** If DN1.1 already met the port refusal, that run counts as this case: say so. Otherwise
   write NOT RUN for this case with the reason "no safe way to hold the port from this chat"; the case rests on the
   night command's tests.

## DN1.4 The film command (rows P108E-FILM-WALK and P108E-FILM-STILL)

Read `scripts/deck_film_check.mjs`'s header for its usage first.

1. **FILM-WALK.** bonsAI open on the Main tab (its chips move, so the recorder gets frames). Find the newest rig
   run-log file under the rig tools' `runs/ledger/` folder. From Git Bash in the shared checkout, start in the
   background: `node scripts/deck_film_check.mjs --plan 108e --row P108E-FILM-WALK --seconds 60 --ledger <that file>`.
   Wait for its `READY <time>` line, never a fixed delay. Then ten Down presses, one rig call each, each alone in its
   own message, finished inside 60 seconds. Wait for it to exit (0). **Pass when:** `plan108e-P108E-FILM-WALK.mkv` and
   `-film.json` are in the evidence folder, `ready` and `ended` are about 60 seconds apart, `result.pluginUi` reads
   `expected`, and the side file's press list holds the ten presses, each between `ready` and `ended`.
2. **FILM-STILL.** bonsAI on the About tab (nothing animates there). Make sure no screensaver is due.
   `node scripts/deck_film_check.mjs --plan 108e --row P108E-FILM-STILL --seconds 15`. After `READY`, press nothing.
   **Pass when:** it exits 4 and says "Nothing on the screen moved, so the Deck sent no frames. No film was made.", no
   `plan108e-P108E-FILM-STILL.mkv` exists, and it says it cleaned up the Deck afterwards. If it sends frames instead,
   report what its result line said.

## DN1.5 Put back, and the handover

bonsAI as you found it; no game; nothing loaded; no lease held; no hold left. The handover: the dry run's text; the
night's exit code and the report's first ten lines and file names; the put-back hashes before and after; each refusal
case with its reason line and the run-log proof; the two film rows; anything that stopped the night that was not a
fault (your claim, the port), with the exact words.
