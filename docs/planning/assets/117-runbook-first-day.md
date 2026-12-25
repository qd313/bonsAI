# "The first day with 0.7.0", step by step (plan 117, Deck block 10)

Written on paper on 2026-12-25, against commit `4a00d3574`, Decky Loader 4.0.0 (its source was read) and the Deck as it stood at 14:45. Nothing was pressed. For one Deck driver, Opus 5.6 medium, from step 0 to step 6 with no hand-over in the middle.
**This page stands alone for the order and the commands.** It replaces [plan 114's wipe list](114-runbook-block-8-wipe.md) and [plan 116's changes to it](116-runbook-wipe.md). The page reads named in capitals (READ-RING, READ-TAB, READ-KEYS-FULL, BOXWATCH, FIRSTRUN-READ) are in `C:\Users\still\Documents\bonsAI-workshop\planning\assets\107-runbook-W.md`.

**Before it runs:** the second opinion reads this page against the code of the day, the real 0.7.0 zip exists, and the maintainer has been told the hour. They must not open bonsAI on the Deck while it runs.

**The second opinion has read it once: go after six changes. They are in, and the commands for them were tried on made-up files (see the end).**

| Part | What | Minutes | May the block pause after it? |
|---|---|---|---|
| 0 | What must be true | 20 | Yes, nothing has changed |
| 1 | The backup, compared, and the put-back done once for real | 50 | Yes. After a pause of more than an hour, 1.4 again |
| 2 | The AI aside, the wipe, 0.6.0, two questions | 80 | No. In need: go to step 6 |
| 3 | 0.7.0 over it | 20 | Up to an hour, with the Deck awake |
| 4 | Has left this block | | |
| 5 | The first start, filmed | 40 | No. In need: go to step 6 |
| 6 | Everything back, compared | 45 | It is the end |

**255 minutes, four and a quarter hours.** An estimate. The older plan said 150, without the full compare and without the rehearsal. With the three ASK FIRST steps: about 55 more. **From step 2 to the end of step 6 the maintainer's bonsAI is not on the Deck, so do not start without five free hours. The put-back alone needs 45 minutes, so keep them in reserve.**

## What the maintainer said yes to, and what not

**Yes (24 December):** one full wipe of bonsAI, backed up before and put back after. The released 0.6.0, then 0.7.0 over it, through Decky, with Decky's Developer mode on for that and back.

**Not yet. Each is a step of its own at the end, marked ASK FIRST, and nothing else leans on it:** the new notes library under 0.6.0 (A), removing the notes library once (B), made-up Steam entries (C).

## Never

- Press "Clear all data" but for the one press in 2.2. **While `~/p117-firstday/WIPED` is there, nobody presses it again,** in 0.6.0 or in 0.7.0.
- Press "OK, install on this Deck", "Install Ollama", "Update", "Download", "Remove" in the AI models box, or switch on "Internet downloads". Nothing is downloaded but the two bonsAI zips.
- Reload, disable, enable, install or uninstall the plugin while a game runs. Look first, each time: `ssh deck@192.168.86.52 'pgrep -af "[S]teamLaunch AppId"'` prints nothing. No game is started in this block.
- Set Steam's Friends to offline. There is no yes for it yet.
- Use the rig's own settings snapshot tools. A snapshot puts itself back when its time is up, also over a finished put-back.
- Put a copy of the plugin's folder into `~/homebrew/plugins`. Decky loads every folder there that holds a `plugin.json`.
- Use sudo, type a password, a PIN or a key, or press Allow in a box of Claude's own. If something asks for one: Cancel, write it down, tell the session.
- Print a settings value, a browser value or the PC's address into evidence. Names and fingerprints only. In evidence write "<the PC address>".
- Touch the old files in the home folder (`.ollama.p99`, `ollama.p99`, `bonsai-*`, `p109*`, `p110w*` and so on).
- Look for a way round when Claude Code's permission check refuses a command. Say COULD NOT RUN and tell the session.

**If a part goes wrong and its row says nothing else: stop pressing, take a picture, go to step 6.**

## Where are we?

**After each step one line** in a file on the Deck: time, step, result.

```bash
ssh deck@192.168.86.52 'echo "$(date +%T) 1.4 SAME" >> ~/p117-firstday/steps.txt'
```

**`~/p117-firstday/WIPED` is the mark for "the data may be gone".** It is made as the last thing before the one press in 2.2, not after it. If the line breaks between the two, a mark without a wipe costs nothing, a wipe without a mark would.

**Coming back after a break, a lost connection or a new driver:** read `steps.txt`, take a new awake hold, look for a game, then:

| What is there | What to do |
|---|---|
| No `WIPED` | Nothing was deleted. 6.0, 6.2, **"own back"** (below), 6.5, 6.6, end of the block |
| `WIPED`, but no line "6.4 SAME" | Step 6 from the top, with a new name under `made` in 6.3 |
| A line "6.4 SAME" | Go on at 6.5 |

**"Own back".** After 1.6 the maintainer's own files lie in `~/p117-firstday/own`. This moves them home and sets aside whatever stands there. Nothing is deleted, and it may be run twice. The plugin must be off.

```bash
ssh deck@192.168.86.52 'cd ~; M=~/p117-firstday/made/was-there-$(date +%H%M%S); for p in homebrew/settings/bonsAI homebrew/data/bonsAI homebrew/logs/bonsAI .bonsai; do if [ -e ~/p117-firstday/own/$p ]; then mkdir -p $M/$(dirname $p); if [ -e $p ]; then mv -nT $p $M/$p; fi; mv -nT ~/p117-firstday/own/$p $p && echo back $p; fi; done'
```

**"SAME" is one line, everywhere in this page.** Only the word SAME counts. A missing file, a new one and a changed one all show, and so does a broken connection.

```bash
ssh deck@192.168.86.52 'python3 - ~ homebrew/settings/bonsAI homebrew/data/bonsAI .bonsai .config/systemd/user' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/own-now.txt; diff /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/own-before.txt /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/own-now.txt && echo SAME
```

## Where everything lives, and what the wipe does to it

Read in the code of 0.7.0. The voice engine and the chats are inside the settings folder in 0.6.0 as well.

| What | Path on the Deck | "Clear all data" |
|---|---|---|
| Settings | `~/homebrew/settings/bonsAI/settings.json` | Deleted, then a **new file with the defaults is written** |
| Chats | `.../settings/bonsAI/chat_slots/` | Deleted |
| Own notes | `.../settings/bonsAI/user_notes.json` | Deleted |
| Ticked steps, ratings, waiting times, search words, loaded sizes, notes marked down | single files in the same folder | Deleted |
| Voice engine and speech models (about 220 MB) | `.../settings/bonsAI/voice_bin`, `voice_models` | Deleted |
| The test library waiting for install | `.../settings/bonsAI/seed-knowledge-base` | Deleted |
| **Notes library** (6 MB) | **`~/.bonsai/rag`, outside the settings folder.** The real place is the setting `rag_corpus_path` | Deleted. This is the folder a backup missed on 24 December |
| Cache and an old journal | `~/.bonsai/cache`, `~/.bonsai/proton_experiment_journal.json` | Deleted. Neither is there today |
| Working folder, log | `~/homebrew/data/bonsAI`, `~/homebrew/logs/bonsAI` | Emptied, a new log begins |
| AI models and the AI's own key pair (4.3 GB) | `~/.ollama`, or where `OLLAMA_MODELS` points | Deleted |
| AI program (2.5 GB) | `~/.local/bin/ollama`, `~/.local/lib/ollama` | Deleted |
| Copies an AI update left | `~/.local/.bonsai-ollama-KEPT-*`, `~/.local/.bonsai-ollama-update-*` | Deleted. None today |
| Every running program named `ollama` | | **Ended, wherever it was started from** |
| Open chat, last tab, PC address, "popup seen" | Steam's browser storage, all names starting with `bonsai` | Deleted |
| The AI's start-up file | `~/.config/systemd/user/bonsai-ollama-autostart.service` | Stays |
| Files saved for the person | `~/Desktop/bonsAI_logs` | Stays |
| The plugin itself | `~/homebrew/plugins/bonsAI` | Stays |
| Decky's own settings | `~/homebrew/settings/loader.json` | Stays |

**How a first start is told:** the plugin's back end starts and there is **no `settings.json`**. The screen asks for that once, clears the `bonsai` names from the browser and shows the popup. Two things follow:

1. After "Clear all data" there *is* a settings file again. A 0.6.0 installed on top of that would find the defaults of 0.7.0 and would not take itself for new. So the folder is moved away before 0.6.0 goes in.
2. Every start without the file empties the browser storage. So the saved browser names go back last.

**What 0.7.0 does with a 0.6.0 file:** it reads the old choices as long as there is no `answer_control` in the file. Terse becomes Quick. Everything else becomes Auto, also Expert, Detailed and thinking. The Caveman style switches the Caveman character on. The first change of any setting writes `answer_control`, and from then on the old values do not count. So a test needs a file that only 0.6.0 has written.

---

## Step 0. What must be true (20 minutes)

Work in **Git Bash**, not in PowerShell: PowerShell's `>` spoils a binary file. **Write full paths. A name like `$B` is empty again in the next command.** Make two folders: `/c/Users/still/Documents/bonsAI-private-backups/plan117/firstday` for the backup, `/c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday` for the scripts at the end of this page. On the Deck: `mkdir -p ~/p117-firstday`.

| # | Look | Good when | If not |
|---|---|---|---|
| 0.1 | `deck_status`, take the claim. **No other chat or driver works on the Deck.** The session says that enough usage is left for five hours | Free, and yours until the end. The rig's safety stop is off | Wait. A set safety stop needs the maintainer |
| 0.1b | Steam: Settings, System, look only | No update of Steam or SteamOS waits. One would restart Steam in the middle | Ask the session |
| 0.2 | `deck_holdAwake` for 7 hours. Battery: `upower -i $(upower -e \| grep BAT)` | Over 60 percent and on the charger. One fresh picture shows no "Slow Charger" box | A person has to close that box |
| 0.3 | Game: the `pgrep` line from "Never". And no game on the PC with the same account | Nothing | Wait |
| 0.4 | Disk: `df -h /home` | 20 GB free (709 GB on the 25th) | Stop |
| 0.5 | `ls ~/homebrew/settings/bonsAI` | No `pull_in_flight.json` (a start would take that download up again), no `*.tmp`. No answer, setup or voice install running | Let it end, then look again |
| 0.6 | **First a copy:** `cp -a ~/homebrew/settings/bonsAI/chat_slots ~/p117-firstday/chats-before`. Then delete the test chats of earlier drivers, by id (`b4/del.sh`), never one that is not in `ours.txt`. Then the check under this table | The maintainer's eight and `index.json` are left. There were ten chats at 14:45 on the 25th, nine a little later | A chat of the eight is missing or different: put it back from `chats-before`, stop, tell the session |
| 0.7 | The zip: `gh run download` of the robot's run, into a new folder. `sha256sum`, `bash scripts/verify-decky-plugin-zip.sh`, and the version in its `plugin.json` | The fingerprint is the one in the task text, the check passes, 0.7.0. **All files stand under one folder named `bonsAI`** | Stop. No zip, no block |
| 0.8 | **The file is called exactly `bonsAI.zip`** | Yes, letter for letter | Rename the file. Why: Decky takes the plugin's name from the end of the link. With another name it does not see that bonsAI is installed, does not remove the old one, and unpacks over it |
| 0.9 | `gh api repos/qd313/bonsAI/releases/latest --jq .tag_name` | `v0.6.0`, and the Deck is online. The README's link gives "the latest" | If 0.7.0 is published already, use `.../releases/download/v0.6.0/bonsAI.zip` and write that down |
| 0.10 | 0.6.0 for comparing: `gh release download v0.6.0 -R qd313/bonsAI -p bonsAI.zip` into its own folder | 3,017,192 bytes, sha256 `5cd16a1b9f9b0bffa8fda244087473a7595b25a22ca4518339b5af28f88616e8` | Stop |
| 0.12 | `cat ~/homebrew/settings/loader.json` | Write down `developer.enabled`. **On the 25th it was already `true`,** and in the backup of 23 December too. "As it was" then means: on | |
| 0.13 | Which build is on: fingerprints of `dist/index.js` and `main.py` | As the task text says. **The number does not help: the test build calls itself 0.6.0 as well** | Ask the session |

**The check for 0.6,** against the list of 24 December:

```bash
ssh deck@192.168.86.52 'cd ~ && sha256sum --quiet -c - 2>&1' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/start.sha256
```

| It may name | Because |
|---|---|
| `index.json`, `ollama_loaded_sizes.json`, `strategy_checklist_session.json` | Every question writes them |
| `settings.json` | Only if this build has added new names. `names.py` tells: the file of 24 December (in `plan117/start-settings-library.tar`, as `settings/bonsAI/settings.json`) against today's. **"changed" and "gone" are empty.** "new" holds only names out of `answer_control`, `suggestion_chips`, `tune_mode`, `tune_length`, `tune_thinking`, `log_question_off`. It prints no value |
| `bonsai_feedback.jsonl` | **It did on the 25th.** Its first 2,538 bytes are still those of the 24th (`head -c 2538 ... \| sha256sum` gives `54581ec9f767...`), and 204 bytes were added since. The file holds ratings. The session says whether it was a driver's. Take nothing out |

Any other name: stop.

**Way back from here:** release the claim and the awake hold.

## Step 1. The backup, and the put-back once for real (50 minutes)

**A failure in this step stops the block.** Nothing is deleted in it.

**1.1** Let the AI go (AI tab). Close bonsAI and Quick Access. Wait until `find ~/homebrew/settings/bonsAI -newermt "-60 seconds"` prints nothing.

**1.2 Is there a place nobody thought of?**

- `rag_corpus_path` in the settings file is `/home/deck/.bonsai/rag` (print only equal or not equal). If not, that folder goes into every list below.
- `OLLAMA_MODELS` is not set, neither for the plugin nor for the AI: look for the name in `/proc/<number>/environ` of both.
- `find ~ -maxdepth 4 -iname "*bonsai*" -newermt "2026-12-16" -not -path "*/Desktop/*"`: every hit is in the table above, or it is explained in writing.

**1.3 The browser names,** saved by script, never copied by hand:

```bash
node /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/keys.mjs save C:/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys.json
node /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/keys.mjs save C:/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys-2.json
cmp /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys.json /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys-2.json && echo TWICE EQUAL
```

Then, is the open chat one that lies on the Deck? It prints only yes or no:

```bash
ssh deck@192.168.86.52 'ls ~/homebrew/settings/bonsAI/chat_slots' | node -e 'const f=require("fs"),k=JSON.parse(f.readFileSync(process.argv[1],"utf8")).localStorage["bonsai:active-chat-slot"];console.log(k&&f.readFileSync(0,"utf8").split(/\s+/).includes(k+".json")?"YES, the Deck":"NO")' C:/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys.json
```

**Good when** TWICE EQUAL and YES. That proves that the Deck was read and not the PC's own Steam, which also has a page on port 8080. Write down the open chat's title and the last tab. The PC address lives only here. It is in the file and is never printed. If no chat is open there, open one of the eight and save again.

**1.4 List, archive, list again.**

```bash
ssh deck@192.168.86.52 'python3 - ~ homebrew/settings/bonsAI homebrew/settings/loader.json homebrew/data/bonsAI homebrew/logs/bonsAI homebrew/plugins/bonsAI .bonsai .config/systemd/user' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/before.txt
ssh deck@192.168.86.52 'tar -C /home/deck -cf ~/p117-firstday/backup.tar homebrew/settings/bonsAI homebrew/settings/loader.json homebrew/data/bonsAI homebrew/logs/bonsAI homebrew/plugins/bonsAI .bonsai .config/systemd/user; echo exit $?; sha256sum ~/p117-firstday/backup.tar'
ssh deck@192.168.86.52 'cat ~/p117-firstday/backup.tar' > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/backup.tar
ssh deck@192.168.86.52 'python3 - ~ homebrew/settings/bonsAI homebrew/settings/loader.json homebrew/data/bonsAI homebrew/logs/bonsAI homebrew/plugins/bonsAI .bonsai .config/systemd/user' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/before-2.txt
ssh deck@192.168.86.52 'python3 - ~ homebrew/settings/bonsAI homebrew/data/bonsAI .bonsai .config/systemd/user' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/own-before.txt
sha256sum /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/backup.tar
python /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_pc.py C:/Users/still/Documents/bonsAI-private-backups/plan117/firstday/backup.tar > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/archive.txt
diff /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/before.txt /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/archive.txt && diff /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/before.txt /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/before-2.txt && echo ALL EQUAL
```

**Good when:** tar says `exit 0`. ALL EQUAL. The archive has the same fingerprint on the Deck and on the PC. No line in any list says MISSING. The SAME line says SAME. Only a file under `homebrew/logs` may have grown. If anything else differs, once more. A second time: stop.

**1.5 Count what must be in it,** in `archive.txt`: `settings.json`, eight chats and `index.json`, `user_notes.json`, `whisper-server`, two speech models, `.bonsai/rag/corpus.db`, `plugins/bonsAI/main.py`, `loader.json`, `bonsai-ollama-autostart.service` and the folder `default.target.wants` beside it. A list that agrees with itself can still lack a folder. This is the line that would have caught it on 24 December.

**1.6 The rehearsal: the put-back once, before anything is wiped (25 minutes).** Do 6.2 to 6.6 exactly as written there, with one difference: **in 6.3 the folder is `own` in place of `made/last`.** So the maintainer's own files lie in `~/p117-firstday/own`, and an unpacked copy runs in their place. The wipe will only ever meet that copy.

- **Uninstall stands right above Disable. Read the highlight before A.**
- **Claude's own permission check has refused writes to the settings folder before** (lessons learned, section 6). If it does so here, that is the answer: better now than after the wipe.
- **Good when** 6.4 says SAME, and after 6.6 the open chat, the last tab and the PC address are those of 1.3. Close Quick Access and run the SAME line once more: still SAME.
- **Refused, or not SAME:** plugin off, "own back", 6.5, 6.6, SAME, **end of the block.**
- `own` stays until point of no return 4.

**1.7 The AI, a list only.**

```bash
ssh deck@192.168.86.52 'python3 - ~ .ollama .local/bin/ollama .local/lib/ollama' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py > /c/Users/still/Documents/bonsAI-private-backups/plan117/firstday/ai-before.txt
ssh deck@192.168.86.52 'cd ~ && sha256sum --quiet -c -' < /c/Users/still/Documents/bonsAI-private-backups/plan114/start-ollama.sha256
```

The second line compares with the full copy of 23 December that is on this PC already (`plan114/start-ollama.tar`, 7.3 GB). Silent: that copy is as good as today's. It may name a file under `.ollama/cache`, the AI writes that itself, and the small file `sha256-377ac4d7...` (487 bytes, a leftover the AI sweeps away when it starts). If it names another model file or the program, ask the session whether a new copy is made first (about 15 minutes).

**STOP LINE. Send the session: ALL EQUAL, the rehearsal's SAME, the number of lines, the archive's fingerprint, the names counted in 1.5. Wait for "go on".**

## Step 2. The wipe, then the released 0.6.0 (80 minutes)

### 2.1 The AI aside (5 minutes)

1. `systemctl --user stop bonsai-ollama-autostart.service`. Then `pgrep -a -x ollama` prints nothing. If one is left, end that one by its number. **None may run during the wipe:** the wipe finds the program through a running one and asks it to delete its models, also from the new place.
2. Move. `mv` on the same disk takes no time.

   ```bash
   ssh deck@192.168.86.52 'set -e; N=~/p117-firstday/ai; mkdir -p $N/.local/bin $N/.local/lib; mv -n ~/.ollama $N/.ollama; mv -n ~/.local/bin/ollama $N/.local/bin/ollama; mv -n ~/.local/lib/ollama $N/.local/lib/ollama; ls -a ~/.local | grep bonsai-ollama || true'
   ```
   A folder shown by the last command is moved to `$N/.local/` too.
3. **Good when** the three old places are empty, `du -sb` and the number of files in the new place equal `ai-before.txt`, and 30 seconds later nothing has made a new `~/.ollama`.

The new place is safe: the wipe goes by fixed names, and `~/p117-firstday` is none of them. It must never be put under `~/.local`, `~/.bonsai` or the settings folder.
**Fails:** 6.0, start the service, stop the block. **Way back:** the same.

### 2.2 The wipe (10 minutes)

1. Settings, section "Reset and developer". "Clear all data..." stands to the RIGHT of "Clear cache...". READ-RING before every A.
2. A. The box says "Clear all plugin data?" and the ring stands on Cancel. BOXWATCH on. Left. The ring must read "Clear all data".
3. **Now, with the box open and the ring there, the check before the point of no return.** All of it, or B:
   - the SAME line says SAME. What the wipe is about to delete is what the backup holds
   - the fingerprint of `backup.tar` on the Deck and on the PC is that of 1.4
   - `ls ~/p117-firstday/own/homebrew/settings/bonsAI/settings.json` finds the file
   - `pgrep -a -x ollama` and the game line print nothing
   - the session's "go on" is there
4. `ssh deck@192.168.86.52 'touch ~/p117-firstday/WIPED && ls ~/p117-firstday/WIPED'`. READ-RING once more: still "Clear all data".
5. **A. POINT OF NO RETURN 1. It deletes the unpacked copy. The maintainer's own files are in `own`, in the archive on the Deck and in the archive on the PC.** If the press is not made after all: B, then `rm ~/p117-firstday/WIPED`.
6. **Good when** "Clearing…" shows, the box closes, and the popup "Welcome to bonsAI. Where should the AI run?" comes. By SSH: no chats, no `voice_bin`, no `~/.bonsai/rag`. `du -sb ~/p117-firstday/ai ~/p117-firstday/own` is as before.

**Fails:** the note "Clear failed" or a box that hangs for five minutes: picture, no second press, step 6. If something in `~/p117-firstday` is gone: stop everything, tell the session. The PC has the backup, and the copy of the AI that 1.7 compared.

### 2.3 Three small reads while bonsAI is empty (10 minutes, may be left out)

| Row | Do | Passes when |
|---|---|---|
| P111-LOG-AFTER-WIPE | Read the log folder after one minute, and after one small action | A new log with lines in it |
| P111-PC-ADDRESS-LABEL | Popup, "Use the AI on my PC", read, Back. **No picture: it may show the PC's name** | The box's own name is "PC address". Nothing typed |
| P111-TL-SUGGESTED-FOSS | "Not now". The AI models box, "Open source only" on, off, on. No Pull | On: the suggested model is an open source one and is not grey |

### 2.4 The test build out (5 minutes)

A new person has no bonsAI. Decky (`...`, the plug, the gear), Plugins, the three dots beside bonsAI, **Uninstall**, confirm.
**POINT OF NO RETURN 2, a small one:** the test build's folder is gone. It is in the backup, and the session can deploy it again. **Check before:** no game, and 1.5 counted `plugins/bonsAI/main.py`.
**Good when** `ls ~/homebrew/plugins` is empty and `pgrep -af "^bonsAI "` prints nothing.
**Fails:** leave it. Do 2.5 with the plugin still there and call `deck_reloadPlugin` right after it. 0.6.0 then goes over it, and README-INSTALL is marked "not as a new person".

### 2.5 The leftover settings aside (2 minutes)

`mkdir -p ~/p117-firstday/made/after-wipe`, then `mv` the folders `settings/bonsAI`, `data/bonsAI` and `logs/bonsAI` of `~/homebrew` into it, each under its own name (`settings`, `data`, `logs`), and `~/.bonsai` too if it is there.
**Good when** `~/homebrew/settings/bonsAI` does not exist. The reason is point 1 under "How a first start is told".

### 2.6 The AI back (5 minutes)

**As linked copies.** The same files get a second name in the old places, and the real ones stay in `~/p117-firstday/ai` until step 6. So a wrong press on "Clear all data" would cost only the second names. No disk is used and it takes a second.

Look first that `~/.ollama` and the other two places are empty. A new `~/.ollama` is moved to `made/`, never merged.

```bash
ssh deck@192.168.86.52 'cd ~/p117-firstday/ai && cp -al .ollama ~/ && cp -al .local/bin/ollama ~/.local/bin/ && cp -al .local/lib/ollama ~/.local/lib/'
```

Compare before the start: the first command of 1.7, into `ai-now.txt`, equals `ai-before.txt` but for `.ollama/cache`. Then `systemctl --user start bonsai-ollama-autostart.service`, and `curl -s 127.0.0.1:11434/api/tags` names both models. If the 487-byte file `sha256-377ac4d7...` goes at the start, all is well.
A file changed in place through one name is changed under the other too. The AI does that only with its cache.
**Fails:** 6.0, compare. Still different: the PC's copy of 23 December, and tell the session. Go on without questions, the opening of 0.7.0 can still be tested.

### 2.7 0.6.0 as the README tells it. Row README-INSTALL (15 minutes)

1. By presses, from the README's words: `...`, Decky, the gear, General. "Developer mode" is on already: **look, do not switch.** If it is off, switch it on and note it for step 6. Developer, "Install Plugin from URL". Write down every word that differs from the README.
2. The link goes in by `deck_typeText` or by script ("written by script" in the evidence): `https://github.com/qd313/bonsAI/releases/latest/download/bonsAI.zip`. Read it back letter by letter.
3. Install. First box: "Third-Party Plugin Installation", Continue is grey for five seconds. Second box: "Install bonsAI", with the red line "This plugin does not have a hash". Both are Decky's own. Confirm.
4. **Passes when** Decky's list shows one bonsAI, and the files on the Deck are those of the 0.6.0 zip (`sums_pc.py` on the zip, see the end). It opens: the Beta Notice, then "Where should the AI run?". Press "Not now". Six tabs open. D-pad once up and down on Main.

An empty panel or an error is an answer about 0.6.0 in today's Steam, not a slip of the driver. Then pictures, skip 2.8, and in step 3 install 0.7.0 over it all the same.
**Decky refuses, or the box asks for something else:** picture, Cancel. Second try with "Install Plugin from ZIP File" and the same file, copied to the Deck as `bonsAI.zip`. README-INSTALL is then a miss, the rest goes on.
Decky also tells its own shop's counter that a "bonsAI" was installed. Every player's Decky does that.

### 2.8 Two questions and a half-ticked list (25 minutes)

Leave "Internet downloads" off, although the README says to switch it on. The AI is there already. No apostrophe in a question.

1. The menu beside the box: **Expert**. Ollama tab, Reply style: **Detailed**. Leave Thinking off.
2. **Chat A:** "What is Nitra used for in Deep Rock Galactic Survivor". The first answer can take two minutes. Note both times.
3. New chat. **Chat B**, menu on Strategy: "How do I beat the Soul Master in Hollow Knight". If choice buttons come, press one. A list with at least two steps must come. **Tick half of them.** No list after two wordings: mark LIST-UPDATE as COULD NOT RUN and go on.
4. Menu back on **Expert**. Chat B stays open. Wait five seconds.
5. Permissions tab, last of all, no switch touched. Close Quick Access from there.
6. **Read the file:** `ask_mode` is `expert`, `reply_verbosity` is `detailed`, **there is no `answer_control`,** `strategy_checklist_session.json` holds the ticks, two chat files. In the browser `bonsai:last-tab` is `permissions`.
7. **Keep this state:** `cp -a ~/homebrew/settings/bonsAI ~/p117-firstday/made/060`, and the browser names once more: `keys.mjs save` into `browser-keys-060.json`. Step 3 can be repeated from it.

**Way back from anywhere in step 2:** step 6.

## Step 3. 0.7.0 over it. Rows UPDATE and LIST-UPDATE (20 minutes)

**Check before:** no game. `made/060` exists and holds two chats. The last tab is Permissions.

1. The zip goes to the Deck and is served there, to the Deck alone. `scp` it to `/tmp/p117zip/bonsAI.zip` (a folder with nothing else in it). Then **in the background, and keep this call open until the install is done.** In October the server died together with its call:

   ```bash
   ssh deck@192.168.86.52 'cd /tmp/p117zip && python3 -m http.server 8765 --bind 127.0.0.1'
   ```
   From a second call `curl -s http://127.0.0.1:8765/bonsAI.zip | sha256sum` gives the zip's fingerprint.
2. The same Decky page as in 2.7, the link `http://127.0.0.1:8765/bonsAI.zip`. Read it back, look at the last word: `bonsAI.zip`.
3. Install, both boxes as in 2.7. **POINT OF NO RETURN 3: Decky removes 0.6.0 first, then unpacks.** Without the zip it stops before removing anything. Should it stop between the two, there is no bonsAI: install the same link again, the data is not touched.
4. By SSH: the files on the Deck are those of the 0.7.0 zip, **and there are no others** (`__pycache__` aside). Other files mean the old version was not removed. One folder in `~/homebrew/plugins`, one process, `bonsAI` once in `pluginOrder`.
5. Open bonsAI. **Before any press,** read and take a picture:

| Row | Passes when |
|---|---|
| UPDATE | It opens on **Settings** (Permissions is a section there now). No popup, no box, no note about the change. On Main the menu beside the box reads **"Auto"**. Both chats are there, their files equal those in `made/060` |
| LIST-UPDATE | Chat B, on Auto: the list is drawn with its ticks. Then Quick: the same. Then Auto again. In chat A, which is about another game: no list. **Look at all of it before asking anything** |

6. End the call with the server. Remove `/tmp/p117zip/bonsAI.zip` and its folder.

**The plugin does not start, or a chat or tick is lost:** picture, log, tell the session. **It is the release's stop sign.** Then step 6. After a fix this step can be run again: put 0.6.0 in (2.7), put `made/060` and its browser names back, go on.

## Step 4. The old settings files. Has left this block

Row OLD-SETTINGS is run by the driver of the candidate, as a row of its own. That pays for the rehearsal in 1.6. What it must show, so that nothing gets lost: the base is a file only 0.6.0 has written, **without `answer_control`** (the settings file of 24 December is one). The menu then reads:

| In the file | Menu | And |
|---|---|---|
| Speed. Strategy with thinking on medium. Expert. Detailed: each opened once | Auto | |
| Terse | **Quick** | |
| Caveman style, character switched off | Auto | **The Caveman character is on** |

---

## Step 5. The first start, filmed. Row FRESH (40 minutes)

Camera, rules, the check for private things and the cutting are in [117-runbook-films.md](117-runbook-films.md), sections 1, 6 and 7. **It wants the Deck's own screen, 1280x800, with the monitor's lead out.** So the maintainer pulls the cable before step 5 and is asked for that at the start of the block. Read which screen is live. If it is the monitor and nobody can pull the cable: run the reads of 5.4 without a film, and say so.

**5.1 Make it new.** No game. Quick Access closed. Decky's settings, Plugins, three dots, **Disable**, confirm. No `bonsAI` process is left. `mv ~/homebrew/settings/bonsAI ~/p117-firstday/made/070-first`, the data folder beside it. `~/.bonsai` must not exist. Then **Enable** on the same page.
**Good when** the process runs and there is **no** `settings.json`. That is the first start, and it is spent by the first opening. **Enable has not been rehearsed.** If it does nothing: 6.5 switches bonsAI on as well.

**5.2 What the camera needs**

- A take of five seconds first, on the page behind. Look at one frame. **The top bar of Steam can show the picture and the account's name.** Decky's own settings page is a calm background. The cut keeps only the panel and the popup: note the popup's place from FIRSTRUN-READ.
- Nothing comes up by itself: no friend's note, no "Slow Charger" box. The overlay with the frame numbers is at 0, note the old value. No screenshot call during a take, its note would be in the film.
- **On camera never:** "Use the AI on my PC" (it looks for PCs at home and shows them), the AI tab, the link field, the clipboard.
- The recorder in the background, presses only when it says it runs. It drops still pictures, so keep something moving. At most 150 seconds a take. The masters go to `recordings/p117/`.
- The dimmed screen swallows the first press: press once before the take.

**5.3 The takes**

| Take | Seconds | On screen |
|---|---|---|
| 1 | 90 | Open bonsAI from Decky's list. The popup. Up slowly through the list of downloads and the switch, press nothing there, back to "Not now", A. Main: "Auto", the help button |
| 2 | 150 | "What does the word parry mean in games", already in the box. A on Ask, the line about waiting, the first words. The AI may need two minutes to wake: the pause is cut out |
| 3 | 30 | A on the microphone. The card "May bonsAI use the microphone?" with the ring on "Not now". A on "Not now" |

A second take 1 needs 5.1 again (into `made/070-second`), about eight minutes. One retake at most.

**5.4 What passes,** read beside the film:

| Read | Passes when |
|---|---|
| Popup | "Welcome to bonsAI. Where should the AI run?", ring on "Not now", the beta line, the button to install grey. One popup, not two |
| Names | Tabs: Search, bonsAI, AI, Settings. No Permissions, About or Developer tab. No old name on any of the four |
| Menu | "Auto" |
| Permissions | Settings, Permissions: every switch off. All five values in the file are `false` |
| First question | An answer. Nothing was downloaded |
| First card | It comes from the press on the microphone, the ring is on "Not now", and after "Not now" the switch is still off |

**5.5** Every take: one frame a second looked at for a name, a picture of a person, an address. A take that shows one is deleted here and on the PC. **Fails:** a popup twice, a permission on, or no answer: picture and log, tell the session, go on to step 6.

## Step 6. Everything back (45 minutes)

**The order matters: plugin off, files in, compared, Decky's settings in, plugin on, browser names last.** So nothing of 0.6.0 or 0.7.0 is alive to write into a restored file.

**6.0 The AI's real files home.** Always first, also when coming here early. It may be run twice.

1. `systemctl --user stop bonsai-ollama-autostart.service`, then `pgrep -a -x ollama` prints nothing.
2. The linked copies go aside, the real files go home:

   ```bash
   ssh deck@192.168.86.52 'cd ~; A=~/p117-firstday/ai; L=~/p117-firstday/made/ai-links-$(date +%H%M%S); mkdir -p $L/.local/bin $L/.local/lib; for p in .ollama .local/bin/ollama .local/lib/ollama; do if [ -e $A/$p ]; then if [ -e $p ]; then mv -nT $p $L/$p; fi; mv -nT $A/$p $p; fi; done; find $A -type f 2>/dev/null | wc -l'
   ```
3. **It must print 0:** no file is left in `ai`. The list alone would not tell, because a linked copy looks just like the real file.
4. Compare: the first command of 1.7 into `ai-now.txt` equals `ai-before.txt`, but for `.ollama/cache`. **Only then** start the service. After the start the 487-byte file may go.

**6.1 Which bonsAI stays?** As this page is written: **the 0.7.0 from the zip,** because the films and the smoke test come next on it. If the session wants the test build, it deploys now, before 6.2, never after. If no bonsAI is installed, install the zip now.

**6.2 Off.** No game, no answer running, Quick Access closed. Decky, Plugins, the three dots, **Disable** (Uninstall stands right above it: read the highlight), confirm. `pgrep -af "^bonsAI "` prints nothing. Wait ten seconds, look again.
**If Disable fails or presses are impossible:** with Quick Access closed, end the one bonsAI process by its number (`kill <number>`), look that none is left and none comes back, and go on with 6.3 and 6.4 without a pause. Decky does not start it again by itself.

**6.3 What is there goes aside, the backup goes in.** First: the archive on the Deck still has the fingerprint of 1.4. What stands there now is moved, not deleted. `mkdir` refuses a name that was used before: then take a new one, `made/last-2`.

```bash
ssh deck@192.168.86.52 'cd ~; M=~/p117-firstday/made/last; mkdir -p ~/p117-firstday/made; if mkdir $M; then for p in homebrew/settings/bonsAI homebrew/data/bonsAI homebrew/logs/bonsAI .bonsai; do if [ -e $p ]; then mkdir -p $M/$(dirname $p); mv -nT $p $M/$p; fi; if [ -e $p ]; then echo STILL THERE $p; fi; done; echo done; fi'
ssh deck@192.168.86.52 'tar -C /home/deck -xpf ~/p117-firstday/backup.tar homebrew/settings/bonsAI homebrew/data/bonsAI homebrew/logs/bonsAI .bonsai .config/systemd/user; echo exit $?; systemctl --user daemon-reload'
```

The first must say `done` and nothing else. With "STILL THERE" or "File exists", do not run the second.

**6.4 Compare while the plugin is off.** The SAME line says **SAME**. Write "6.4 SAME" into `steps.txt` (in the rehearsal: "1.6 SAME").
**Fails:** 6.3 again with a new name. A second time: the archive from the PC, or "own back". Do not switch the plugin on before it says SAME.

**6.5 Decky's own file, and on again.** The block has added things to it (`disabled_plugins`, "warning seen"). `ssh deck@192.168.86.52 'tar -C /home/deck -xpf ~/p117-firstday/backup.tar homebrew/settings/loader.json'`, and **at once** `deck_reloadPlugin`: Decky reads the file at its start, and an older Decky in memory would write over it. This also switches bonsAI on, because the old file does not call it disabled.
**Good when** `loader.json` equals step 1 letter for letter, Developer mode is as it was, there is one folder with a `plugin.json` in `~/homebrew/plugins`, one process, and Decky's list shows one bonsAI (picture).

**6.6 The browser names,** after the reload and before bonsAI is opened:

```bash
node /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/keys.mjs put C:/Users/still/Documents/bonsAI-private-backups/plan117/firstday/browser-keys.json
```

It takes every name that starts with `bonsai` off the page, writes the saved ones, reads them back and says SAME. Then open bonsAI, close and open Quick Access once.
**Good when** no popup comes, the open chat and tab are those of 1.3, the address in the PC address box is right (look, no picture), the suggestions are drawn, all permissions are as before, and the voice engine reads ready.

**6.7 Compare again, then one question.** The SAME line says SAME. Then a new chat: one question about Portal 2. **An answer comes, with its line about the notes.** Delete this chat by its id, go back to the maintainer's open chat.
Run the SAME line a last time. **Only these four may show now,** because a question was asked: `index.json`, `answer_waits.json`, `ollama_loaded_sizes.json` and `strategy_checklist_session.json`. Name them in the report.

**6.8 Tidy.** `rmdir` the empty folders under `~/p117-firstday/ai`: it refuses if something is left, and that is the point. The server is off. The frame-number overlay is as it was. AI let go, awake hold and claim released.
**`own`, `backup.tar`, `chats-before` and `made` in `~/p117-firstday` stay until the maintainer has opened bonsAI once and the films are accepted.** Deleting them is **POINT OF NO RETURN 4**, a step for the session, not for this driver. Before it: 6.0 printed 0, 6.7 passed, and the PC's archive still has its fingerprint. Then each is removed by its full name, never with a star. `WIPED` goes last. The archive on the PC stays.

---

## ASK FIRST. Three steps that wait for the maintainer's yes

Without a yes, skip them. No step above needs them.

**A. The new notes library under 0.6.0 (25 minutes, after 2.8, before step 3).** It shows whether people who stay on 0.6.0 can use the new library. The copy and its steps are in `.scratch/p114/testlib/install-steps.md`, part 2, without a download. Five questions from the list there. **Passes when** each gets an answer, each names its note, and the log has no error. **Then the 0.6.0 state must come back:** Disable, move the settings folder and `~/.bonsai` into `made/with-library`, `cp -a made/060` to its place, Enable, `keys.mjs put` with `browser-keys-060.json`. Look at 2.8, point 6 again. If that does not agree, step 3 starts from a new 2.7.

**B. Removing the notes library once (15 minutes, after step 5, before step 6).** On a copy, so the maintainer's own is never removed. Disable, unpack only `.bonsai` from the archive, write the three library values into the made-up settings file, Enable. AI tab, Game notes, Remove. **Passes when** "Removing the library…" shows at once, read in the first 0.3 seconds, and a second press does nothing (row CANCEL1118-LIB-REMOVE). Step 6 brings the real one back in any case.

**C. Made-up Steam entries (15 minutes, better on another day).** Three entries named like Yoshi's Story and Paper Mario that start a harmless program (rows P114-YS, YS2, YS-SHORTCUT). They change the Steam list, not bonsAI, and they need a "game" to run, which this block forbids. So after 6.8 at the earliest, with a copy of Steam's `shortcuts.vdf` made before and compared after.

## What can go wrong, and where it is caught

| Trouble | Caught in |
|---|---|
| The backup misses a folder | 1.2 looks for unknown places, 1.5 counts by name, 1.6 lives on the unpacked copy |
| The wipe takes what was moved aside | 2.1: no program named `ollama` runs, and the place is none the wipe knows |
| "Clear all data" pressed later, with the AI back | `WIPED` forbids it, and it would only meet linked copies |
| The put-back does not work, or is refused | 1.6, before anything is deleted |
| The line breaks in the middle | "Where are we?" |
| The AI's real files forgotten in the side folder | 6.0 prints how many are left |
| 0.6.0 does not take itself for new | 2.5 |
| The "old" settings file has been saved by 0.7.0 | 2.8 point 6: no `answer_control` |
| Two bonsAIs, or old files between new ones | 0.8 the zip's name, 3.4 no other files, 6.5 one folder |
| A restore over a running plugin, or 0.6.0 writing into it | 6.2 off first, 6.4 compared while off |
| A restored folder lands inside the old one | 6.3 says `done` and no "STILL THERE" |
| A reload under a game | The game is looked for before each |
| The browser names wiped by a start without a file | 6.6 comes last |
| The maintainer opens bonsAI in the middle | They were told the hour. A popup on their screen then is ours |

## Open doubts, and how the driver settles each safely

1. **Decky's Disable and Enable were read in its source, never pressed on this Deck.** 1.6 rehearses Disable before the wipe, and the way round is ending the process. Enable comes first in 5.1, on made-up data, and 6.5 does the same without it.
2. **The 0.7.0 zip does not exist yet.** Its folder name, file name and version are looked at in 0.7 and 0.8.
3. **The browser script has only met a made-up page.** 1.3 only reads and is done twice. Its first writing is in 1.6, with the same values that are there already.
4. **The linked copies were tried on the PC, not on the Deck.** 2.6 compares before the AI starts, and the real files are not touched.
5. **Developer mode was already on.** The maintainer's yes speaks of "on and back". It stays as found. The session may tell them in one line.
6. **0.6.0 has never been opened with Decky 4.0.0 on this Steam.** If it fails, 2.8 falls away, and with it both chats and the list. UPDATE then only shows that 0.7.0 starts. That would also be news for everybody who has 0.6.0.
7. **Whether 0.6.0 gives a list to tick** depends on the AI. Two wordings, then COULD NOT RUN.
8. **"First card"** is not named anywhere more closely. This page takes the microphone's card, because it needs no game. The session may choose another.
9. **Which bonsAI stays at the end** (6.1). The session decides before the block starts. "Equal to step 1" is not claimed for the plugin's folder.
10. **The film needs the Deck's own screen,** so the maintainer's hand on the cable in the middle of the block. The session asks for it together with the hour.
11. **What was added to `bonsai_feedback.jsonl`** since 24 December (0.6). A driver's rating, or the maintainer's?

## Evidence and report

Files `plan117-C10-<ROW>.json` with pictures, build fingerprint, screen and time. Films as the film page says. Report: one short paragraph per step in everyday words, what a person would see, possible new bugs, and the proof of step 6 in numbers: lines compared, lines different, which.

## The four scripts

Three only read: `sums_deck.py`, `sums_pc.py`, `names.py`. `keys.mjs put` writes to the browser storage. Take them out of this page by machine, not by hand. From the folder of the repo that holds this page:

```bash
mkdir -p /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday; python - <<'E'
import re
t = open("docs/planning/assets/117-runbook-first-day.md", encoding="utf-8").read()
for name, body in re.findall(r"\n`(\w+\.\w+)`, .*?\n\n```\w+\n(.*?)```", t, re.S):
    open("C:/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/" + name, "w", encoding="utf-8", newline="\n").write(body); print(name)
E
```

It must print four names.

**Tried on 25 December.** The two lists, on the real plugin folder, notes library and voice engine, reading only: 606 lines, equal between Deck and archive, links included. The rest on made-up files on the PC, because the permission check refused the trial folder in the Deck's `/tmp`:

| Tried | Result |
|---|---|
| The SAME line: nothing changed | SAME |
| One file gone, one new, one changed, at once | All three show, no SAME. Put right: SAME |
| A whole folder gone, an empty answer | Both show, no SAME |
| The AI as linked copies, then the way back | Equal. Run a second time: still equal |
| The linked copies lost, as after a wrong press | The real files whole, the way back equal |
| The way back in a second round | **The first wording left the real files in the side folder and said nothing.** Now each run has a folder name of its own and prints how many files are left. Two rounds: 0 and equal |
| 6.3 twice with one name | The second refuses |
| "Own back": broken in the middle, with a spoiled copy, half moved, and twice | Equal each time |
| `keys.mjs` with made-up names, one of 9,000 letters, one empty, quotes and line ends | Read twice equal, written back twice SAME, a name of Steam's own untouched |

`sums_deck.py`, run on the Deck. First word: the folder to stand in. Then the paths.

```python
import hashlib, os, stat, sys
os.chdir(os.path.expanduser(sys.argv[1]))
def line(p):
    s = os.lstat(p)
    if stat.S_ISLNK(s.st_mode): return "L %s -> %s" % (p, os.readlink(p))
    if stat.S_ISDIR(s.st_mode): return "D %s %o" % (p, s.st_mode & 0o777)
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return "F %s %o %d %s" % (p, s.st_mode & 0o777, s.st_size, h.hexdigest())
out = []
for top in sys.argv[2:]:
    if not os.path.lexists(top): out.append("MISSING " + top); continue
    out.append(line(top))
    if os.path.isdir(top) and not os.path.islink(top):
        for d, ds, fs in os.walk(top): out += [line(os.path.join(d, n)) for n in ds + fs]
print("\n".join(sorted(out)))
```

`sums_pc.py`, run on the PC on an archive or on a zip.

```python
import hashlib, sys, tarfile, zipfile
sys.stdout.reconfigure(encoding="utf-8", newline="\n")
def sha(f):
    h = hashlib.sha256()
    for b in iter(lambda: f.read(1 << 20), b""): h.update(b)
    return h.hexdigest()
out, a = [], sys.argv[1]
if a.endswith(".zip"):
    z = zipfile.ZipFile(a)
    out = ["%s homebrew/plugins/%s" % (sha(z.open(i)), i.filename) for i in z.infolist() if not i.is_dir()]
else:
    for m in (t := tarfile.open(a)):
        n = m.name.rstrip("/")
        if m.issym(): out.append("L %s -> %s" % (n, m.linkname))
        elif m.isdir(): out.append("D %s %o" % (n, m.mode & 0o777))
        else: out.append("F %s %o %d %s" % (n, m.mode & 0o777, m.size, sha(t.extractfile(m))))
print("\n".join(sorted(out)))
```

`names.py`, run on the PC on two settings files, the older first. Prints names, never values.

```python
import json, sys
old, now = (json.load(open(p, encoding="utf-8")) for p in sys.argv[1:3])
print("changed:", sorted(k for k in old if k in now and old[k] != now[k]))
print("gone:", sorted(set(old) - set(now)))
print("new:", sorted(set(now) - set(old)))
```

`keys.mjs`, run on the PC. It uses the rig through `b4/drive.mjs`, so the claim must be free or ours.

```js
// save FILE: writes every "bonsai" name and value to FILE. put FILE: makes the page hold exactly these. Prints names' count and a fingerprint, never a value.
import fs from "node:fs"; import crypto from "node:crypto";
const [what, file, driver = "file:///C:/Users/still/Documents/BonsAI/.scratch/p117/deck/b4/drive.mjs"] = process.argv.slice(2);
const { Rig } = await import(driver);
const N = 2000, J = JSON.stringify, g = new Rig(); await g.start("KEYS");
const sorted = o => J(Object.fromEntries(Object.entries(o).sort().map(([s, v]) => [s, Object.fromEntries(Object.entries(v).sort())])), null, 1);
const names = async s => JSON.parse(await g.page(`JSON.stringify(Object.keys(window.${s}).filter(k=>k.startsWith("bonsai")).map(k=>[k,window.${s}.getItem(k).length]))`));
async function read() {
  const o = { localStorage: {}, sessionStorage: {} };
  for (const s in o) for (const [k, len] of await names(s)) {
    let v = ""; while (v.length < len) { const c = JSON.parse(await g.page(`JSON.stringify(window.${s}.getItem(${J(k)}).slice(${v.length},${v.length + N}))`)); if (!c) break; v += c; }
    if (v.length !== len) throw new Error("not whole: " + k); o[s][k] = v;
  }
  return sorted(o);
}
const say = (w, t) => { const o = JSON.parse(t); console.log(w, Object.keys(o.localStorage).length, "+", Object.keys(o.sessionStorage).length, "names", crypto.createHash("sha256").update(t).digest("hex").slice(0, 16)); };
try {
  if (what === "save") { const t = await read(); if (fs.existsSync(file)) throw new Error("the file is there already"); fs.writeFileSync(file, t); say("saved", t); }
  else if (what === "put") {
    const want = fs.readFileSync(file, "utf8"), o = JSON.parse(want);
    for (const s in o) {
      for (const [k] of await names(s)) await g.page(`(window.${s}.removeItem(${J(k)}),1)`);
      for (const [k, v] of Object.entries(o[s])) { await g.page(`(window.${s}.setItem(${J(k)},""),1)`); for (let i = 0; i < v.length; i += N) await g.page(`(window.${s}.setItem(${J(k)},window.${s}.getItem(${J(k)})+${J(v.slice(i, i + N))}),1)`); }
    }
    const now = await read(); say("page", now); console.log(now === want ? "SAME" : "DIFFERENT");
  } else throw new Error("save or put");
} catch (e) { console.log("ERR", e.message.slice(0, 200)); process.exitCode = 1; } finally { await g.close(); }
```

The plugin's folder against a zip. No output means equal:

```bash
ssh deck@192.168.86.52 'python3 - ~ homebrew/plugins/bonsAI' < /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_deck.py | awk '$1=="F" && !/__pycache__/{print $5, $2}' | sort > on-deck.txt
python /c/Users/still/Documents/BonsAI/.scratch/p117/deck/firstday/sums_pc.py <the zip> | sort > in-zip.txt; diff on-deck.txt in-zip.txt
```
