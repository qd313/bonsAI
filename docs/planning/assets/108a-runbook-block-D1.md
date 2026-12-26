# Plan 108a, Deck block D1: the checks of the motion that landed (B, "a short hop, then a glide")

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full, and so do the
standing rules of [108a-runbook-block-0.md](108a-runbook-block-0.md) and the script in section 0 of
[108a-lane-briefs.md](108a-lane-briefs.md) (lines 135-228; it ends by itself after ten minutes with no `take()`).
Written by the session on 2026-11-27 from section D1 of the briefs, after block 0d.

**What landed, in plain words.** On Search, Ollama, Settings, Permissions, Developer and About, a D-pad press that
turns the page still moves it at once, to the very same place as before. What is new is only how it looks: the page
first hops just far enough for the ringed control to be inside the comfortable band, then the rest of the move is
drawn as a slide over 180 ms (the tab slide's own easing). Nothing is drawn: while a game runs (the "lighter while a
game runs" hold), with Steam's Reduce Motion on, for a move under 20 points, or while a row is held in place by
"Open sections as you walk". Main is not touched.

**Because a box read during the slide is the drawn box, every row that reads a box waits one second after its
press.** The script's frame rows are the exception: they are meant to see the slide.

**The session deploys before you start** and gives you the build hash. You do not deploy. If the bundle's hash on the
Deck (`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`) is not the one you were given, stop and say
so. The first plugin open after a deploy may fail once.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108a-<ROW>.json`, with the frame rows of each
leg in `plan108a-<ROW>-rows.json` (never overwrite; `-try2`). Handover:
`C:\Users\still\Documents\bonsAI-workshop\planning\assets\108a-handover-D1.md`. Every Deck command is exactly
`ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop. Never print a settings value. **Never reload the
plugin while the script is installed or while a game runs.**

**The yardstick for "the same place as today"** is the plain page's walks in block 0d:
`plan108a-P108A-M-PAIRED-try2-rows.json` (the `record` legs, three rounds, Settings and Developer with every section
open, from the tab bar down to the last control and back). Match each press by tab, direction and press number.
**Known and not a finding:** on Developer, Down, the 5th and 8th page turn, the page drifts about 7 to 8 points after the
jump (corrected 2026-11-27: this block measured 122.7 settling to 114.7 and 108.0 settling to 100.7; block 0d's "1 to 3" counted something narrower). The plain page did exactly the same in 0d. Write those presses down with their drift, mark them "known, as the
plain page", and do not count them against a row.

## D1.0 Setup (row P108A-D1-SETUP)

`deck_status` (stop armed; release any old claim of this session); `deck_holdAwake` 90 minutes; **the Deck's own
screen must be live** (if an outside screen is live, stop and report); no game; nothing loaded in the AI; the bundle
hash against the one you were given; Steam's performance overlay as found (leave it). Back up the settings folder to
`/home/deck/p108a-d1-settings-backup.tgz`. Note "Show Developer tab", Developer's "Open sections as you walk", and each
section's fold on Settings, Developer and the Ollama tab as you find them. Turn on "Show Developer tab" if it is off.
**Sections fold again whenever a tab is left and re-entered: press "Open all" each time you arrive.**

Install the script with one `deck_readPage` call (the block from the briefs, copied exactly). It stays in mode
`record` for this whole block (it only reads). Copy what the install returns into the setup evidence (`canDraw`,
`reducedMotion`, the pane's paddings). `take()` after every leg.

## D1.1 P108A-GLIDE-01: the slide on Settings and Developer

Settings, every section open: Down from the tab bar to the last control (about 20 presses), `take()`; Up back to the
tab bar, `take()`. Then Developer the same (about 17 down). Presses one at a time, a second apart (1.2 s is fine).

For every **page-turning press** (the page's place moved 20 points or more):
1. **The page moves once:** `scrollTop` changes in one frame and not again within 1.5 s (1 point or more is a change),
   except the known Developer drift above.
2. **It is drawn:** the ring's top goes on changing after the frame the page moved in, for 180 ms, give or take 40
   ms (first changed frame to last changed frame). Write the drawn length per press.
3. **It ends in the same place:** the ring's top and `scrollTop` one second after the press, within 1 point of the
   same press in the 0d plain walk.
4. **No bigger move than today:** no move larger than the largest page move in the 0d plain walk.
5. **Frames, for the record** (not a pass line here; the paired run settled it): over the 250 ms after each page
   move, the longest frame gap and the count of page turns with a gap over 50 ms. 0d's numbers for comparison: plain
   6 of 72 turns, longest 57.0 ms; B 6 of 72, longest 53.3 ms.

**Pass** when 1 to 4 hold on every page-turning press (the known drift aside). Write the count of page turns per tab
and direction.

## D1.2 P108A-GLIDE-02: fast presses

Settings, every section open, ring on the tab bar. Ten Down presses in one `deck_runSequence` call as fast as the rig
sends them. Wait two seconds. Read the ringed control's label and `scrollTop`. Compare with the label and `scrollTop`
after press 10 of the slow Down walk in D1.1. **Pass** when they match (label equal, `scrollTop` within 1 point) and
the frame rows show no slide still running two seconds after the last press. No film in this row (the recorder would
slow the presses); D1.7 films.

## D1.3 P108A-GLIDE-03: with a game running, nothing is drawn

`stop()` the script and check `typeof window.__p108a` is "undefined". Unload the Deck's AI (`/api/ps` empty). Launch
Deep Rock Galactic: Survivor with the launch tool and stop on a menu. Open the panel; read `document.hasFocus()` and
write it. Install the script again (`record`). Settings, every section open, twelve Down and twelve Up, a second
apart. **Pass** when on every page-turning press the ring's top changes in the same frame as `scrollTop` and is still
on the frames after it (no slide: the motion is held while a game runs; Steam's own glide of a few points over 3 or 4
frames is allowed and written down). `stop()`; exit the game with the exit tool and confirm it is gone. **Never
reload the plugin while the game runs.**

## D1.4 P108A-GLIDE-04: a held row is never drawn sliding

No game. Install the script again (`record`). Developer > Navigation "Open sections as you walk": turn it on (note
it was off). The five landings plan 106 block W1 used (`plan106-P105-SECTIONS-AUTO-01.json`, its `seen`): on the
Ollama tab, Up onto "Use local knowledge base", Down onto "Keep models loaded", Up onto "Custom timeouts", Up onto
"Reply style"; on Settings, Down onto "AI voice and personality". Walk to each the way that row did (single presses,
the ring read after each). **Pass** when on each landing the ringed row's top stays within 2 points on every frame
for 1.5 s after the press, and no frame row shows it sliding. Turn the switch back to off.

## D1.5 P108A-GLIDE-05: the other four tabs

Search, Ollama, Permissions and About, each with every section open where it has "Open all": Down from the tab bar to
the last control and back up. One second after every press, read the ringed control's box. **Pass** when every ringed
control is wholly inside the page (below the pane's top, above its bottom: 454 on the Deck's own screen) and not
under the help strip or "Open all", and `scrollTop` changes once per press (once = one jump, then still for 1.5 s).

## D1.6 P108B-BAR-WORDS-01: the memory bar's new words (plan 108b round 3)

`stop()` the script. On Main, ask once in a chat made for this block (name it "D1 bar words"): "What does the
Engineer turret do in Deep Rock Galactic Survivor?". Wait for the answer to end. Then the route of
[108b-runbook-block-S1.md](108b-runbook-block-S1.md) S1.6 steps 2 and 4 to the memory bar (it reads "AI in memory:
X.X GB"). **A on the bar.** Read the bar's words every 0.5 s for 8 seconds (`deck_readPage`, the bar's text only):
- at once (the first read): "Freeing memory…";
- within about 3 seconds: "Freed X.X GB · next answer about 8 s slower", staying about 4 seconds;
- then "Nothing loaded". `/api/ps` is empty.

A screenshot while the freed line shows. **Pass** when all three are seen in that order, word for word. Then A on the
bar once more with nothing loaded: "Nothing was loaded" for a moment, then "Nothing loaded". (These replace S1.6 step
8's older words.) Delete the "D1 bar words" chat through the plugin's own Delete chat box. LB back to Main.

## D1.7 P108A-FILM-AFTER: the same film as block F0, now with the slide

For the maintainer's before-and-after drawing, for looks only; nothing is measured while it runs. No script
installed. Settings, every section open, ring on the tab bar. In a background shell, from the repo's main folder:
`node scripts/deck_film_check.mjs --plan 108a --row P108A-FILM-AFTER --seconds 30 --quality full`. On `READY`, wait
one second, then press Down one at a time, 1.2 seconds apart, the same presses as block F0 (its handover,
`108a-handover-F0.md`, says how many). Copy the film's notes into the evidence, as F0 did.

## D1.8 QA-LOOK-01: the look check on the six tabs

On the Deck's own screen, `scripts/probe_deck_ui_look.py` the way its header says, once per tab (Search, Ollama,
Settings, Permissions, Developer, About), each with every section open. Exit code 0 means no finding; write any
finding as it is. If an outside screen is live at this point, also run it there; if not, write the outside-screen
half as COULD NOT RUN (no outside screen live).

## D1.9 Put back, and the handover

`stop()` called (`typeof window.__p108a` reads "undefined"); "Show Developer tab", "Open sections as you walk" and
every section as you found them; the settings folder compared with the backup, key by key, no difference you cannot
name; the block's chat deleted; no game; nothing loaded; the hold and any claim released; the safety stop armed. The
handover: each row's verdict with its numbers, the drawn lengths, the known drift presses, the films, anything that
could not run.
