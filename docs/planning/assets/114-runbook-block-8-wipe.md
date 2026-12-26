# The full wipe of bonsAI on the Deck, step by step (written for plan 114, moved to the next bug plan)

**Moved on 2026-12-24 by the maintainer. Before it runs: a new go from the maintainer, the build and the folder names of the day, and a look by the auditor if the reset code has changed.**

Written 2026-12-23 by the one running plan 114. **Read by the auditor on 2026-12-23: GO, with seven changes, all put in.** Driver: Opus 5.6 medium, one driver from step 0 to step 9, no hand-over in the middle.
The older step list that worked twice: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\107-runbook-W.md`. Its page reads (READ-RING, READ-TAB, READ-KEYS-FULL, FIRSTRUN-READ, BOXWATCH) are used here as written.
The maintainer's go names: a full wipe of bonsAI on the Deck, backed up first and put back after, and the released 0.6.0 for one try.

**What is different this time:** the Deck's AI program and its models are MOVED aside before the wipe and moved back after. The wipe then never deletes them, and nothing big is downloaded.

## Never
- Press "Clear" before every line of step 1 and 2 is true. If one is not: stop, put back, report.
- Delete anything of the maintainer's. Moving with `mv` inside /home is the only thing done to `~/.ollama`, `~/.local/bin/ollama`, `~/.local/lib/ollama`. `ollama.p99`, `~/bonsai-*`, `~/p94-aside` and the other old files in the home folder are not touched.
- Start a Steam game (the maintainer plays on the PC with the same account), use sudo, print a settings VALUE, type a key or a PIN.
- Press OK, "Install", "Update" or "Pull" anywhere. "Internet downloads" stays off while the Deck is wiped.
- Put a backup into a repo.

**If any step from 3 to 6 breaks or the Deck acts oddly, go straight to step 7.**

## Step 0. Before anything
No game (`pgrep -af "[S]teamLaunch AppId"` empty). No answer, download or setup running. **No `pull_in_flight.json` in the settings folder. If there is one, stop** (a plugin reload starts that download again by itself). Outside monitor. Awake hold longer than three hours. Battery over 40 and charging or full. Over 20 GB free on /home. Build fingerprint as in the task text.

## Step 1. The backup, made now
1. Stop asking. Wait until no write has come to the settings folder for 30 seconds.
2. One archive to this PC, `C:\Users\still\Documents\bonsAI-private-backups\plan114\block8-<HHMM>.tar`: `~/homebrew/settings/bonsAI`, `~/homebrew/data/bonsAI`, `~/homebrew/logs/bonsAI`, `~/.bonsai`, `~/.config/systemd/user/bonsai-ollama-autostart.service` and its `*.wants` link, with owner and mode.
3. A list of sha256, size and mode of every file in it, made on the Deck, compared with the archive unpacked in a new empty folder on this PC. **Every line equal.**
4. The browser's `bonsai` keys, names and values, to a file beside the archive (READ-KEYS-FULL). Values never go into evidence.
5. The start list: settings key names with short hashes, chat list, open chat's name, mode, level, model list, stored bytes and file count under `~/.ollama`, `sha256sum ~/.local/bin/ollama`, count and bytes of `~/.local/lib/ollama`. Two more reads:
   - `OLLAMA_MODELS` is not set for the plugin or the autostart unit. If it is, that folder is moved too in step 2.
   - The library's saved path lies inside `~/.bonsai` (compare without printing it). If not, that folder goes into the archive too.
6. **A dry run of the put-back:** unpack the archive in a scratch folder ON THE DECK (`~/p114-dryrun`), compare with the live files, then remove that scratch folder.

## Step 2. The AI out of the way
1. `systemctl --user stop bonsai-ollama-autostart.service`, then end the Ollama that is left, by its process number.
2. `mkdir ~/p114-aside`, then `mv` `~/.ollama`, `~/.local/bin/ollama` and `~/.local/lib/ollama` into it, keeping their names. Same disk, so this is instant. Also every `~/.local/.bonsai-ollama-KEPT-*` and `~/.local/.bonsai-ollama-update-*` folder, if there is one: the wipe deletes those as well.
3. Read back: stored bytes and file count in `~/p114-aside` equal the start list. Nothing left at the three old places.
4. Wait 30 seconds: nothing has made a new `~/.ollama`. If something has, find out what, write it down, stop that and look again.

**STOP LINE. Write down that steps 0 to 2 are true, with the numbers. Send them to the session in one message and wait for its "go on".**

## Step 3. The wipe, and V14 (P111-LOG-AFTER-WIPE)
1. Settings tab, "Clear all data..." is to the RIGHT of "Clear cache...". Read the ring's label before each A. BOXWATCH on. The box: title, words, the ring starts on Cancel. Then Clear.
2. Times: "Clearing...", box closed, first popup up.
3. **V14:** the log folder one minute after, then after one small action in the plugin. **Pass:** a new log with lines in it.
4. What the wipe left behind, by name: settings folder, `~/.bonsai`, data folder, browser keys, `~/.local`. `~/p114-aside` untouched: bytes and count once more.

## Step 4. The first popup, and V22 (P111-PC-ADDRESS-LABEL)
1. Read the popup: words, ticks, total, whether it fits (monitor).
2. Choose "Use the AI on my PC". **V22 pass:** the box for the address has the name "PC address" on the input itself. Type nothing in it. Back.
3. "Not now".

## Step 5. Setup without the note-search model (F11, P105-FIRST-RUN-STEPS-01 part h)
No download. The stand-in AI on 127.0.0.1:11434 with one model, `gemma4:e2b-it-qat`, and no note-search model. Put the library in through a COPY from the archive only if the plugin offers no other way; the button "Download knowledge base" needs the internet switch and is not pressed.
Read every place that should offer the missing model: Knowledge base tab, Ollama tab with its sections open, the line under an answer that used notes. **Pass:** an offer to get it is shown, with its words. No offer anywhere: FAIL, with pictures.

## Step 6. The released 0.6.0, one try
Still wiped, so the old version never sees the maintainer's data.
1. On this PC: `gh release download v0.6.0 -p bonsAI.zip` into a new empty folder outside both repos. 3,017,192 bytes. Fingerprint written down. Look at the file list before unpacking.
2. Keep the test build's plugin folder: archive to this PC, compared by fingerprint.
3. Put 0.6.0's files in the plugin's folder in the way the deploy does it (read `mcp-server/src/tools/deck.ts`, deployRemote, in `C:\Users\still\decky-plugin-studio`). If that needs a password or sudo that is not already allowed: COULD NOT RUN, go on.
4. Restart the plugin loader as the deploy does. No game is running: look once more.
5. **Read:** does 0.6.0 open in this Steam with Decky 4.0.0? Its popup, every tab once, the D-pad on Main. An empty panel or an error is the answer, not a fault of the try. Pictures.
6. Tell the session: it puts the test build back. Then check the fingerprint.

## Step 7. The put-back
1. Stand-in stopped. `mv` everything back from `~/p114-aside` to its old place, the KEPT and update folders too. A new `~/.ollama` made meanwhile is moved to `~/p114-made-by-test`, never merged. Compare the autostart unit file and its link with the archive, put them back if they differ (0.6.0 may have written it anew), then `systemctl --user daemon-reload`. Start the service. Bytes, count, fingerprint and model list equal the start list.
2. Quick Access closed. All four present folders (settings, data, logs, `~/.bonsai`) are moved to `~/p114-wiped-state`, not deleted. The archive's folders go back in one go, owner and mode as before, WITHOUT `pull_in_flight.json` and `*.tmp`.
3. The plugin reloaded at once (no game: look). Then compare key by key. If the plugin wrote over something, once more from 2.
4. The library: files equal, and the version setting names the same version.
5. **After** the reload, never before: the browser keys: first remove every `bonsai` key now present, then write the saved ones, by one page script, "written by script" in the evidence. Close and open Quick Access.
6. The open chat, the mode and the level as in the start list. The suggestion chips are drawn (if the help chip hides them: open it once, A, B).

## Step 8. Proof that all is back
Settings 0 keys different. Nine chats with the same fingerprints. Own notes the same. Voice engine "ready". A Portal 2 question in the test chat brings an answer from the real AI and its notes card. The log folder has the old logs and a new one.

## Step 9. Tidy
`~/p114-aside` is empty: remove the empty folder with rmdir. `~/p114-wiped-state` and `~/p114-made-by-test` hold only what the test made: list their content in the evidence, then remove them. The archive stays on this PC.

Evidence `plan114-B8-<STEP>.json` with pictures, build and "outside monitor" in each.
Report: one paragraph per step, what a person would see, possible new bugs, the proof of step 8 in numbers.
