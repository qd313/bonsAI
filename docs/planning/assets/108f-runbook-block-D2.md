# Plan 108f, Deck block D2: the two checks that need a game

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-30. Block D1 ran everything else on 2026-11-29; these two rows could not run then, because Steam
said the account was already playing a game on another computer. **The maintainer says the account is free now.**

**The build.** No code changed since block D1. The bundle's hash on the Deck must read `a8b4a85d4980`
(`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`). If it does not, stop and say so. You do not deploy.

**What the feature does, in plain words.** For two minutes after a screenshot, the row above the question box on Main
shows one chip in place of the two suggestion chips: a small copy of the picture, then "Attach the screenshot you just
took". **Up** from the question box reaches it; **A** attaches the picture (the picture's row appears under the box,
the paperclip shows "1"), the suggestion chips come back, and the ring is on the question box. After bonsAI's own
"Close menu & take screenshot", the notice says "Open bonsAI again: it is offered by the question box.", and reopening
shows the offer. It is not attached by itself.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108f-<ROW>.json`. Block D1 may already have
written a file of the same name: never overwrite; add `-try2` (or `-try3`). Pictures beside them. Handover:
`C:\Users\still\Documents\bonsAI-workshop\planning\assets\108f-handover-D2.md`, written as you go. Every Deck command
is exactly `ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop. Never print a settings value. **Never
write the Steam user's folder number: write `<user>`.** Never reload the plugin under a running game. The game is Deep
Rock Galactic: Survivor, app id 2321470 (never God of War).

**If Steam warns that the account is playing on another computer, or that launching will disconnect another session:
press B at once, launch nothing, and end the block** (put back, then hand over). Launching would throw the maintainer
out of their game.

## D2.0 Setup (row P108F-D2-SETUP)

`deck_status` (stop armed; release any old claim); `deck_holdAwake` 45 minutes; which screen is live; the bundle
hash; no game running; nothing loaded in the Deck's AI. Back up the settings folder to
`/home/deck/p108f-d2-settings-backup.tgz`. Read "Read game & screenshot context" (true or false only); turn it on if
it is off, and note it. Note the newest file in Steam's screenshot folders and its time (write `<user>`), so the
picture bonsAI takes later can be told apart.

## D2.1 The game

Unload the Deck's AI. Launch Deep Rock Galactic: Survivor **by its app id** (2321470) with the launch tool. Wait for
its title screen or first menu; stop there. Confirm it runs (`RunningApps`, or `deck_listGames`).

## D2.2 P108F-S0-NEWEST-try2: finding the newest screenshot, with a game running

Run block S0's probe once:
`ssh deck@192.168.86.52 'python3 -' < C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\s0f-driver\newest_probe.py`.
Record the file count, the five times and the middle one. **The line, set before anything was run: the middle time
with a game running is 300 ms or less.** (Block S0 read 16.0 ms with no game, over 830 files.)

## D2.3 P108F-OWN-01: bonsAI's own screenshot is offered, with a game running

1. Open the Quick Access menu on bonsAI's Main tab. Read `document.hasFocus()` and the element holding the ring.
2. Left to the paperclip, **A**, then **A** on "Close menu & take screenshot": the menu closes. Take one screenshot
   at once and write the notice's words if they show.
3. Over SSH, find the new picture (newer than the one noted in D2.0): write its file name and time (`<user>`).
4. Reopen the Quick Access menu on Main. Read the row: the offer chip (`aria-label` "Attach the screenshot you just
   took") in the suggestion chips' place, the chips gone, nothing attached yet (the paperclip shows no "1").
5. **Up:** the ring on the offer, its box wholly visible. **A:** read 0.5 s later and a second later: the picture's row
   under the box with the new picture's name, the chips back, the ring and `document.activeElement` both on the
   question box, no on-screen keyboard.
6. Remove the attachment with its X.

**Pass** when the offer shows on reopening, is not attached by itself, and attaches in two presses as in step 5.

## D2.4 Put back, and the handover

Close the menu. Exit the game with the exit tool and confirm it is gone. Remove the one picture bonsAI took in D2.3,
by its noted name, nothing else. "Read game & screenshot context" as found. Nothing loaded in the Deck's AI. Compare
the settings folder with the backup: no difference you cannot name. Release the hold and any claim; the safety stop
armed. The handover: each row's verdict with its readings (the probe's five times and middle; the notice's words; the
picture's name with `<user>`; what the row showed at each step), and anything that could not run and why.
