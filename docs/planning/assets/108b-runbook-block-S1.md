# Plan 108b, Deck block S1: the checks of what landed

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full, and so do the
standing rules and commands of [108b-runbook-block-S0.md](108b-runbook-block-S0.md) (the stop line at 1,500 MB, never
reload under a game, unload before a launch, never print settings values, every question worded once). Written by the
session on 2026-11-23 from the plan's § 6 and section S1 of the briefs.

**The session deploys before you start** and gives you the build hash. You do not deploy. If the bundle's hash on the
Deck (`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`) is not the one you were given, stop and say so.
The first plugin open after a deploy may fail once.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108b-<ROW>.json` (never overwrite; `-try2`).
Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108b-handover-S1.md`. Scratch folder: the one in
your task. Any run file a rig tool writes goes there; if one lands in the repo's `runs` folder, move it out.

**What landed, in plain words** (each row checks one):

- When a game starts, the Deck's own AI is let go once no answer is being written. The log line reads
  `game_unload: a game started; let go <names>; free <before> -> <after> MB`. Other endings:
  `…; nothing loaded, nothing let go`, `…; the game ended first, nothing let go`,
  `…; still busy after 600 s, nothing let go`, and a warning `…; Ollama would not let go <names>`.
- After "Ask anyway", the Deck's AI is let go once that answer is written: `game_unload: asked anyway; let go …`.
  This needs no game.
- The two warm-ups now carry the slider's hold: `keep_alive 15m: setting [warm-up]`, then
  `preload_ask_model: warmed <model>`; at the slider's "0", `preload_ask_model: the hold is 0, skipping`.
- (Only if the session says the button landed) the Ollama tab's new button and line: row P108B-TAB-LINE-01 below.

**Log:** `tail -n 80 ~/homebrew/logs/bonsAI/*.log`. Copy only the lines named above, with their times.

---

## S1.0 Setup (row P108B-S1-SETUP)

`deck_status` (stop switch armed, no lease); `deck_holdAwake` 90 minutes; which screen is live; the bundle hash
against the one you were given; back up the settings folder to `/home/deck/p108b-s1-settings-backup.tgz`; count the
saved chats (stop if 10); `ollama_keep_alive` and `dev_preload_ask_model` values; `/api/ps`; memory. No game running.
Open the plugin on Main and start a new chat for this block; you delete it at the end.

## S1.1 P108B-GAME-START-01: a starting game frees the AI

1. Unload. With no game, ask one question on Main: "What is a good first build in Deep Rock Galactic Survivor for a
   new player?". Wait for the answer to end. `/api/ps` shows the model loaded, with `expires_at` about the slider's
   time out; memory.
2. Close the panel. Within 60 seconds of the answer's end, note the Deck's clock and launch Deep Rock Galactic:
   Survivor. Read `/api/ps` and memory every 3 seconds for 30 seconds.
3. **Pass when:** `/api/ps` is empty within 15 seconds of the launch; free memory rose by roughly the AI's size
   (about 5,000 to 6,000 MB, while the game is also loading, so write what you see); one `game_unload: a game
   started; let go …` line. Exit the game; wait for Home.

## S1.2 P108B-GAME-START-02: a game started mid-answer, the answer is never cut short

1. Unload. No game. Ask: "Give me a long, detailed guide to every class in Deep Rock Galactic Survivor, with their
   strengths and weaknesses.". As soon as the answer starts writing, close the panel and launch the game.
2. Read `/api/ps` every 3 seconds. When the model is gone, note the time.
3. Exit the game; wait for Home; open the plugin; read the whole answer in the chat (its last lines, and whether it
   ends mid-sentence). Read the log: the answer's end and the `game_unload` line, with their times.
4. **Pass when:** the answer is whole (it ends as an answer ends, not mid-sentence, and no "stopped" note); the AI was
   gone within 15 seconds of the answer's last word, never before it.

## S1.3 P108B-ASK-ANYWAY-01: after "Ask anyway" the AI leaves when the answer ends. **No game in this row**

1. Unload. No game. Memory (`free -m`). Write the test switch file so the warning shows with nothing running: the
   number must be at least 2,000 above what `free -m` leaves available, for example
   `echo 10000 > /home/deck/homebrew/settings/bonsAI/ask_memory_limit_mb`. Put it in the put-back list first.
2. Ask: "Which weapon upgrades matter most for the Driller in Deep Rock Galactic Survivor?". The warning shows
   ("Not enough free memory to start the AI."). Walk to "Ask anyway" (it sits inside the warning's bubble; read the
   ring), A once. The answer arrives.
3. Read `/api/ps` every 3 seconds from the answer's end.
4. **Pass when:** `/api/ps` is empty within 15 seconds of the answer's end, and the log has
   `game_unload: asked anyway; let go …`.
5. Delete the switch file; `ls` to confirm it is gone. Ask one more question: "What does the Gunner do in Deep Rock
   Galactic Survivor?". **Pass when:** no warning, an ordinary answer, and **no** `asked anyway` line for it. Unload.

## S1.4 P108B-WARMUP-01: the warm-up keeps the slider's time. **No game in this row**

1. Note `ollama_keep_alive` and `dev_preload_ask_model` as found.
2. On the Ollama tab, Connection tuning, set "Keep models loaded" to 15m with the D-pad (Right on the knob; read the
   value line "Keep models loaded: 15m"). Turn on the Developer warm-up the way the Developer tab names it (if the
   Developer tab is hidden, Settings has "Show Developer tab"; note it and put it back). Write each change into the
   put-back list as you make it.
3. Unload. Reload the plugin (no game running): `deck_reloadPlugin`. Wait 20 seconds.
4. Read `/api/ps`: the warmed model's `expires_at` against the Deck's clock. Read the log lines.
5. **Pass when:** `expires_at` is about 15 minutes out (14 to 16), not 5, and the log has
   `keep_alive 15m: setting [warm-up]` and `preload_ask_model: warmed …`.
6. Put the slider, the Developer switch and "Show Developer tab" back exactly as found. Unload. Reload the plugin
   once more (no game) so the warm-up setting takes its old value; confirm nothing is loaded 20 seconds later unless
   the warm-up was on when you arrived.

## S1.5 P108B-GAME-START-PC: the AI on a PC is never touched. Only if the session says so

The session tells you whether to run this row and gives the PC's address. If it does not, write NOT RUN.

## S1.6 P108B-TAB-LINE-01: the Ollama tab's new help line and the memory bar. No game in this row

The maintainer picked a memory bar (board 7, card 2C): with the AI on this Deck, a thin bar under the "Keep models
loaded" slider reads "AI in memory: X.X GB" or "Nothing loaded", and A on it frees the AI's memory. The slider's help
text is new and runs to five lines. Read every box (top, bottom) after **waiting one second** after each press. Write
which screen is live. Pass only when every landing below is fully visible: wholly above the page's bottom edge (454
on the Deck's own screen) and not under the help strip or "Open all".

1. Ask one question on Main first so the AI is loaded: "What does the Engineer turret do in Deep Rock Galactic
   Survivor?". Wait for the answer to end.
2. From Main, RB once to the Ollama tab, then Down once: the "AI & models" line. Down 8 more to the "Connection
   tuning" line; A to open it (note if it was already open). Down to Custom timeouts (press 9), Down to the slider's
   knob (press 10). Write each landing's label.
3. **The knob:** its box (it was 272 to 301 on the Deck's own screen today, before this build). The help strip's text
   must read, word for word: "How long the AI stays in memory after an answer. Longer means the next answer starts
   sooner. While a game runs, the Deck's own AI is let go about a minute after each answer, and at once when a game
   starts." If the strip is not on screen yet, read it after step 7.
4. **Down (press 11): the bar.** Its box, its words ("AI in memory: X.X GB"), and the strip's label ("AI in memory")
   and text ("How much memory the AI is holding now. Press A to free it. The next answer then takes longer to
   start."). Fully visible, as above. A screenshot.
5. **Down (press 12): Open all.** Its box (426 to 454 today). Down once more: the ring stays on Open all.
6. **Up:** back on the bar, fully visible. **Up:** the knob.
7. Down, Down, Up, Up: the knob's strip text is readable now; read it if step 3 could not.
8. **A on the bar with the AI loaded.** Within about 3 seconds it reads "Freed about X.X GB", then "Nothing loaded".
   `/api/ps` is empty. The log has `game_unload: button; let go <model>; free A -> B MB`. A screenshot.
9. **A on the bar again, nothing loaded.** It reads "Nothing was loaded" for a moment, then "Nothing loaded". The log
   has `game_unload: button; nothing loaded, nothing let go`.
9b. **A on the bar while an answer is being written** (the second reviewer's ask). Ask: "Write me a long guide to
   every biome in Deep Rock Galactic Survivor, with what each changes.". As soon as it starts writing, walk back to the
   bar (LB/RB to the Ollama tab, the route above) and press A. The bar reads "The AI is answering. It will be let go
   when it finishes." (it may take two lines). Read the bar's box against the strip's top: the bar wholly above it. A
   screenshot. When the answer ends, within about 15 seconds `/api/ps` is empty and the log has
   `game_unload: button; let go …`; the bar then reads "Nothing loaded". Back on Main, the answer is whole.
10. Down, Up, Up: bar, knob, Custom timeouts; each fully visible. No stop pressed more than twice in this row except
    where the steps say so.
11. Fold Connection tuning back if it was folded when you arrived; LB back to Main.
12. **The look check on the Ollama tab** (row QA-LOOK-01): run `scripts/probe_deck_ui_look.py` the way its header
    says, with Connection tuning open and the ring on the bar. Exit code 0 means no finding; write any finding as it
    is.

## S1.5b P108B-GAME-START-PC

Not run by the rig in this round: the session's call. The unload's address is a fixed constant, its tests prove a PC
is never contacted, and the security reviewer confirmed it. Write NOT RUN with that reason.

## S1.7 Put back (in the handover)

Nothing loaded; no game; the switch file gone; the block's chat deleted through the plugin's own Delete chat box; the
settings compared with your backup key by key, with no difference you cannot name; every hold released; the
performance overlay as you found it.

**The handover:** the bundle hash; each row PASS, FAIL or UNCLEAR with the numbers and log lines that decide it; the
put-back list.
