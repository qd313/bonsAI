# Plan 108f, Deck block S0: the test to find out (nothing built, nothing deployed)

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-29 from section S0 of [108f-lane-briefs.md](108f-lane-briefs.md) (lines 120-209). **Read that
section whole: its scripts, steps and lines are not repeated here.** Where this page differs, it wins. The lines to
pass are in the plan's § 5 and were written before anything was run; you report numbers against them and the session
decides.

Evidence, in `C:\Users\still\Documents\bonsAI-workshop\test-evidence\`: `plan108f-P108F-S0-NEWEST.json`,
`-S0-PICKER.json`, `-S0-ROOM.json`, `-S0-NOTIFY.json`, `-S0-SHARE.json` (pictures beside them, same names, `.png`).
Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108f-handover-S0.md`, written as you go. Every Deck
command is exactly `ssh deck@192.168.86.52 '<command>'` (or `… 'python3 -' < file` for S0-1). Never clear the safety
stop. Never print a settings value. **Never write the Steam user's folder number anywhere: write `<user>`.** Nothing is
deployed or reloaded. God of War is never launched; the game is Deep Rock Galactic: Survivor.

## S0.0 Setup

`deck_status` (stop armed; release any old claim of this session); `deck_holdAwake` 75 minutes. If the Deck does not
answer or its screen stays off, stop and say so in one line (the maintainer wakes it). Which screen is live (the Deck's
own, 854 by 454, is expected). The bundle hash (`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`;
`3f89c8bcb78c` is expected, any recent build is fine). No game; nothing loaded in the AI. Back up the settings folder
to `/home/deck/p108f-s0-settings-backup.tgz`. Read whether `media_library_access` ("Read game & screenshot context")
is on, as true or false only. **If it is off, turn it on** in the Permissions tab by D-pad, and note it for the
put-back.

## S0.1 to S0.5

Run the briefs' S0-1 to S0-5 in this order: **S0-2, S0-3, S0-5** (no game), then **S0-1** (once with no game, then
once with the game running: unload the Deck's AI first, launch the game with the launch tool, stop on a menu), then
**S0-4** with the game still running, then exit the game with the exit tool and confirm it is gone.

Notes for this session:
- **S0-2:** "Note the time, press A" means: read `performance.now()` with one `deck_readPage` just before the A, and
  poll with `deck_waitFor` (every 100 ms) right after. The rig's own call time is part of what you measure; write
  both the page's time to the first tile and the wall-clock time from your A call to the first tile. Three tries,
  closing with B between them.
- **S0-3:** a suggestion chip must be showing on Main. If none shows (the help chip owns the row, or the chips are
  empty), write which and read the sizes as they are. The other screen half is COULD NOT RUN unless an outside
  screen is live.
- **S0-4:** do the rig's own try first (at Steam's home screen, no game: hold GUIDE, tap RB; expected to save
  nothing), then, with the game running, **write in the handover "maintainer press not made"**: the maintainer is
  not at the Deck for this block. Read the recorder (step 3) and always run the clean-up (step 4); check after it
  that `typeof window.__p108f` reads "undefined" on that page.
- **S0-5:** Steam's Media screen, any screenshot, Options, Share. One `deck_captureScreenshot` and the menu's lines
  in words. B back out to Main of the plugin, or wherever you started. COULD NOT RUN is a fine answer.

## S0.6 Put back, and the handover

`media_library_access` as found; no game; nothing loaded; the settings folder compared with the backup, no
difference you cannot name; the S0-4 variables gone; the hold and any claim released; the safety stop armed; the
plugin open on Main as found. The handover: each row's numbers and one plain sentence against its line, and anything
that could not run.
