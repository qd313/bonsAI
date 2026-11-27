# Plan 108a, Deck block F0: film today's page before the new motion goes on

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-27 while lane G builds the motion. **This is a film for the maintainer's before-and-after
drawing, for looks only.** It measures nothing and passes nothing: the recorder costs the Deck most of one core
(plan 108e, block D0), so no frame numbers are read while it runs.

Evidence, in `C:\Users\still\Documents\bonsAI-workshop\test-evidence\`: the film `plan108a-P108A-FILM-BEFORE.mkv` and
its notes `plan108a-P108A-FILM-BEFORE-film.json` (both written by the film command), and your own
`plan108a-P108A-FILM-BEFORE.json` (setup, presses, what the film shows, put-back). Handover:
`C:\Users\still\Documents\bonsAI-workshop\planning\assets\108a-handover-F0.md`. Every Deck command is exactly
`ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop. Never print a settings value. Nothing is deployed.

## F0.0 Setup

`deck_status` (stop armed; release any old claim of this session); `deck_holdAwake` 30 minutes. If the Deck does not
answer or its screen is off, stop and say so (the maintainer wakes it). **The Deck's own screen must be live** (if an
outside screen is live, stop and report). No game running; nothing loaded in the AI (`curl -s
http://127.0.0.1:11434/api/ps` on the Deck shows no models; if one is loaded, write its name and leave it). The bundle
hash: `sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`. Note whether each section of Settings is open
or folded as you find it.

## F0.1 The take (row P108A-FILM-BEFORE)

1. Open the plugin (the first open after a deploy may fail once; there was no deploy today). Go to the Settings tab.
   Press A on the floating "Open all" button so every section is open. Press Up until the ring is on the tab bar
   (Settings' tab), one press at a time.
2. In a background shell, from the repo's main folder: `node scripts/deck_film_check.mjs --plan 108a --row
   P108A-FILM-BEFORE --seconds 30 --quality full`. Wait for its one line `READY <time>` on standard output.
3. On READY: wait one second, then press **Down** one press at a time, **1.2 seconds apart**, until the ring reaches
   the last control on Settings (about 20 presses; the 0d handover counted 20). Never two press calls in one message.
   Stop pressing when the take's 30 seconds are nearly over, even if the last control is not reached; write how many
   presses went in.
4. Wait for the film command to finish. Its exit code: 0 filmed, 4 nothing on the screen moved (an answer, write it),
   anything else: write the error and try once more as `P108A-FILM-BEFORE-try2`.
5. Open the film's notes file and copy into your evidence: seconds, bytes, the READY and end times, and the press
   times from its ledger if it has one. Do not open or convert the film itself.

## F0.2 Put back, and the handover

Every Settings section as you found it (fold back the ones that were folded). LB back to Main. No game; the AI as
found; the hold and any claim released; the safety stop left armed. The handover: the film's name and size, how many
Down presses went in and whether the last control was reached, the bundle hash, and anything that could not run.
