# Plan 108a, Deck block 0: how the page moves today, and whether Steam leaves a drawn glide alone

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-24 from section 0 of [108a-lane-briefs.md](108a-lane-briefs.md); **the script, its calls and the
lines are there (lines 125-305) and are not repeated here: read that section whole first.** Where this page differs, it
wins. **The maintainer picked B, "a short hop, then a glide"** (the script's mode `flipband`), on board 7, tab 4.
The only verdicts are "measured" and COULD NOT RUN; you report the numbers against the lines and the session decides.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108a-P108A-M-TODAY.json`,
`…-M-PROBE.json`, `…-M-GAME.json`, with the raw rows of each leg in a side file beside each
(`plan108a-<ROW>-rows.json`). Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108a-handover-0.md`.
Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Any run file a rig tool writes goes to your
scratch folder. Never clear the safety stop. Never print a settings value.

## 0.0 Setup

`deck_status` (stop armed; release any old claim of this session with `deck_releaseMachine`); `deck_holdAwake` 100
minutes; **the Deck's own screen must be live** (if an outside screen is live, stop and report); the bundle hash;
nothing loaded; no game; how Steam's performance overlay is set (leave it as found). Back up the settings folder to
`/home/deck/p108a-settings-backup.tgz`. Note `show_developer_tab` and whether each section of Settings, Developer and
the Ollama tab is open or folded as you find it; you put all of these back at the end.

**The script.** Install it with one `deck_readPage` call whose expression is the whole block from the briefs (lines
137-225), on the Quick Access page. Copy what the install returns into the evidence. Calls afterwards, each one
`deck_readPage` call: `window.__p108a.set("<mode>", 180)`, `window.__p108a.take()`, `window.__p108a.stop()`. If the
install throws or returns `ok: false`, write the error, do 0a by hand reads only, and do not do 0b or 0c.

Presses: one at a time, at least a second apart, D-pad only, except the one A on "Open all" where the steps say.
`take()` after every leg (after every eight presses if a take comes back cut short). The second opinion read the script
before this block; its answer (2026-11-24) was "run it", with two changes now in the briefs' script: it ends by itself after ten
minutes with no `take()`, and it no longer reads the whole page's text when nothing holds the ring. **A reload of the
plugin does not remove the script**; only `stop()` does (or a Steam restart). Never reload the plugin while it is
installed. After every `stop()`, read `typeof window.__p108a` and expect "undefined".

## 0a Today, as it is (row P108A-M-TODAY), mode `record`

The briefs' 0a, steps 2 to 6: Settings as found (down and up); Settings with every section open (A on "Open all";
26 down, 26 up); Developer with every section open (turn on "Show Developer tab" if it is off; note it for the
put-back) and the Ollama tab as found (down and up each); Main, a chat with a long last answer (D-pad only, through the
answer to the question box and back; never A on the question box; do not ask anything); Main, Show details open on
that answer, Right along the chips and back. Per press and per leg, the readings the briefs name. **The line:** a snap
to fix exists if any press on Settings, Developer or the Ollama tab is a jump (20 points or more in one frame). If none
is, stop after 0a, put everything back, and report.

## 0b Each choice, drawn by the script (row P108A-M-PROBE)

Settings with every section open, Down 26 and Up 26, in this order: **`flipband` at 180** (the maintainer's pick),
`flip` at 180, `fade` at 180, `blur` at 180. (The briefs' extra speeds, 120 and 260, are not needed: the pick names
the drawing's middle speed.) Then ten Down presses as fast as the rig sends them, in **`flipband`**. `take()` after
every leg. End with `stop()` and one plain walk of eight presses to see the page behaves as in 0a. The four readings and
the lines are the briefs' (lines 275-290): shown from the first frame; Steam adds no move in the next 1.5 s; the same
end place as 0a within 1 point; frames (45 a second or more, no gap over 50 ms).

## 0c With a game running (row P108A-M-GAME)

Unload the Deck's AI. Launch Deep Rock Galactic: Survivor with the launch tool and stop on a menu. Open the panel; read
`document.hasFocus()`. Re-install the script. Settings with every section open, twelve presses down and twelve up, in
`record`, then in each mode that passed 0b (always including `flipband` if it passed). Reading 4 (frames) against
`record`. `stop()`. Exit the game with the exit tool and confirm it is gone. **The line:** a mode may cost no more than
5 frames a second against `record`.

## 0.9 Put back, and the handover

`stop()` called (check `window.__p108a` is gone with one read); "Show Developer tab" and every section as you found
them; the settings folder compared with the backup, key by key, no difference you cannot name; no game; nothing
loaded; the hold and any claim released. The handover: what the install returned; 0a's per-leg table and the line; 0b's
four readings per mode with each line; 0c's frames per mode; anything that could not run.
