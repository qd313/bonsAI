# Plan 108c, Deck block C: the spoiler-chance line on the summary card

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-12-01 from the plan's section 6 and the maintainer's picks on board 7, tab 8 (look A, decision
D145). Block M measured the card on the old build on 2026-11-30 (`plan108c-P108C-M-CARD.json`); this block checks the
new build.

**The build.** The session deploys step C before this block and gives you its bundle hash. The hash on the Deck
(`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`) must match it. If it does not, stop and say so. You
do not deploy.

**What changed, in plain words.** After a chat is summed up, the summary card ("What the AI remembers") has one new
line at the **top of its foot**, inside the text that scrolls: "Summary's spoiler chance: low", "Summary's spoiler chance:
medium" or "Summary's spoiler chance: high", in bold and coloured by level (low green #9fd8a8, medium amber #f2cf84, high red #ff9a8a). At
medium and high it goes on with " · " and one reason, one of: "An ending was answered in the open." / "It names a boss
you did not ask about." / "Some answers were given with spoilers on." / "Some risky answers had nothing covered."
Then today's foot follows ("Plus the newest 2 turns, word for word", and "· 1 hidden note left out" when it applies).
The words name the summary because the newest answer's own chip ("Spoilers: low") sits just above the card (the maintainer's pick, 2026-12-01). A summary written before this build has **no line at all**. On a long summary the line is seen only after scrolling
the card's text to its end (Down twice on block M's chat). Nothing else on the card changed: Down and Up scroll its
text 96 points at a time, **A still does nothing on the card**, there is no tag in the head and no cover.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108c-<ROW>.json` (never overwrite; `-try2`),
pictures beside them. Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108c-handover-C.md`, written
as you go. Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop. Never print
a settings value. Never write the Steam user's folder number: write `<user>`. No game is needed or launched. A chat's
summary may be read over SSH only for its `written_at` time and its `spoiler_chance` (level and codes); its words are
from made-up chats and may be written in the evidence too.

## C.0 Setup (row P108C-C-SETUP)

`deck_status` (stop armed; release any old claim); `deck_holdAwake` 75 minutes; which screen is live (if an outside
screen is live, run C.2 to C.6 on the Deck's own screen and C.7 on both, and say which numbers are which); the bundle
hash; no game running. Back up the settings folder to `/home/deck/p108c-c-settings-backup.tgz`. Note the chat list as
it is (how many chats, which is open; names only). Note the text size and UI size (the words on screen). Check that
block M's chat is still there: **"Placed: 108c risky test"**, id `placed-p108c-chat-risky-8b91df97`, summed up on the
old build. If it is gone, say so; C.2 then could not run.

## C.1 Place two fresh test chats

From the shared checkout `C:\Users\still\Documents\BonsAI`, one at a time, writing the id each prints:

- `python scripts/deck_place_chat.py --host deck@192.168.86.52 C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\p108c-chat-risky-new.json`
  shows as **"Placed: 108c risky test, new build"** (32 questions about Portal; one ending answered with spoilers
  allowed).
- `python scripts/deck_place_chat.py --host deck@192.168.86.52 C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\p108c-chat-clean.json`
  shows as **"Placed: 108c clean test"** (32 questions about Deep Rock Galactic: Survivor, nothing about a story).

Switch to a placed chat **from another chat** every time (the plugin does not reload the open one).

## C.2 P108C-OLD-CHAT: a chat summed up before this build

1. Open "Placed: 108c risky test" (the old one). Show details, then the Session chip. **Do not press Sum up yet.**
2. Read the card: the head, the turn count line, the foot's words. Measure the card's box as block M did (top,
   bottom, height in points). **Pass when:** there is no "Summary's spoiler chance" line anywhere on the card, the foot reads
   as it did in block M, the card's height is within 2 points of block M's 245.8, and nothing looks broken. One
   screenshot.
3. Then press "Sum up again" (ring on it, A). If it is greyed out (nothing new to sum up since block M), write the
   words it shows, ask one short real question in this chat ("What is a good first tip for Portal on the Deck?"),
   wait for the answer to end, and try again. Wait for the card (up to 3 minutes), scroll the card's text to its end
   and read the foot's first line. Write the words and the colour (computed `color` of the bold part). Over SSH, read
   this chat's summary `written_at` and `spoiler_chance`. **Expected:** the line now shows, at high (the chat holds an
   ending answered with spoilers allowed). This is the plan's call c7: no rating until a chat is summed up again. (The fix landed with this build counts the old summary's turns too when the old summary has no rating; before it, this would have read low.)

## C.3 P108C-CARD-HIGH: the risky chat on the new build

1. Open "Placed: 108c risky test, new build". Show details, the Session chip. Press "Sum up this chat". Write how long
   it took and whether anything said it was working.
2. Ring on the card. Down until the text stops moving (read the text box's `scrollTop` after each press). Then read:
   the foot's first line, its words exactly, the computed `color` of its bold part, its box, and whether that box is
   wholly inside the text box's visible area; the card's box; the text box's box, `scrollHeight` and `clientHeight`;
   the dock's top. Over SSH, the chat's `spoiler_chance`.
3. **Pass when:** the line reads "Summary's spoiler chance: high · An ending was answered in the open." (or, if the saved
   codes differ, the first reason in the order ending, boss, spoilers on, nothing covered: write which), in the high
   colour; the line names no boss and says nothing of the story beyond the fixed sentence; it is in view at the
   text's end; the card's bottom is above the dock. One screenshot with the line in view.

## C.4 P108C-CARD-DPAD: the D-pad on the card

On the same chat: ring on "Sum up again". Then, one press at a time, reading the element holding the ring
(`.gpfocus`) and its box after each: Down (onto the card), Down until the text stops, Down once more (where the ring
goes), Up back to the card's top, Up once more (where the ring goes). Then ring on the card and **A** once: write what
happens. **Pass when:** A does nothing (as before this build); every stop the ring landed on was wholly above the
dock; no stop was visited twice in a row unless the text moved; the rating line came into view at the text's end.
Compare each landing with block M's (the handover `108c-handover-M.md`): name any difference.

## C.5 P108C-CARD-LOW: the clean chat

Open "Placed: 108c clean test". Show details, the Session chip, "Sum up this chat". Scroll the card's text to its end.
**Pass when:** the foot's first line reads "Summary's spoiler chance: low" and nothing after it on that line, in the low
colour. Over SSH, its `spoiler_chance` (expected level `low`, no codes). One screenshot with the line in view.

## C.6 P108C-STOP: Stop during a summary saves nothing

On the clean chat: over SSH, note its summary's `written_at`. Press "Sum up again"; as soon as it shows it is working,
press **Stop** (while a summary runs, the Ask bar's button is Stop; put the ring on it and press A). Then over SSH read
`written_at` and `spoiler_chance` again. **Pass when:** both are unchanged (no new summary, no new rating), and
pressing "Sum up again" once more completes and shows the line again. Write how long it took from the press to Stop's
effect.

## C.6b P108C-STOP, second way: Stop the first summary of a fresh chat (added 2026-12-01 after block C)

Block C's C.6 could not run: right after a summary, "Sum up again" stays greyed ("This chat is already summed up. Ask
more, then you can sum up again.") until the turns the summary does not cover no longer fit in the AI's memory, so
there was nothing to Stop. A fresh chat's **first** summary can be stopped instead. One fresh `deck-driver`, about 40
minutes; the build is the same (hash `0219952433c8`), the rules above apply.

1. **Setup.** `deck_status` (stop armed, no claim); `deck_holdAwake` 40 minutes; the hash; no game running; the live
   screen. Back up the settings folder to `/home/deck/p108c-c6b-settings-backup.tgz`. Note which chat is open.
2. **Place a fresh chat** from the shared checkout:
   `python scripts/deck_place_chat.py --host deck@192.168.86.52 C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\p108c-chat-clean.json`
   ("Placed: 108c clean test"). Write the id. Switch to it from another chat. Over SSH, read whether its saved chat
   has a summary (expected: none).
3. **Find the way to Stop first, without starting anything.** Show details, the Session chip, ring on "Sum up this
   chat" (do not press A). Find the shortest presses from there to the Ask bar's button (one way: Up to "Hide details",
   A to close the box, then Down to the question box and Right to the button; **never A on the question box**). Write
   the presses, then walk back to "Sum up this chat" and open the Session view again if you closed it.
4. **Start and Stop.** A on "Sum up this chat"; as soon as it reads "Summing up", run the presses from step 3 in one
   `deck_runSequence`, the last one A on the Ask bar's button while it reads Stop. Write the times: the A on Sum up,
   the A on Stop, and when the button stopped saying "Summing up". The Deck's AI is unloaded at the start, so the first
   summary takes longer than block C's 9 seconds (the model has to load), which leaves room.
5. **Read.** Over SSH: the chat's summary (expected: still none, so no rating either). On screen: no card "What the AI
   remembers", and the button reads "Sum up this chat" and can be pressed again. One screenshot.
6. **Then once more without Stop.** A on "Sum up this chat", wait for the card (up to 3 minutes), scroll its text to
   the end: the foot's first line reads "Summary's spoiler chance: low". Over SSH: the summary's `written_at` and
   `spoiler_chance` (expected `low`, no codes).
7. **Pass when:** after Stop nothing was saved (no summary, no rating), nothing on screen says a summary exists, and
   the next press completes with the line. If the summary finished before Stop landed, write it as **too slow**, place
   the chat file once more (a second fresh chat), and try steps 3 to 6 again as `-try2`; after two too-slow tries,
   stop and say so.
8. **Put back.** Remove each chat placed here with `--remove <id>`; switch back to the chat that was open; close the
   panel; unload the Deck's AI; compare the settings folder with this backup (name any difference beyond the placed
   chats); release the hold and any claim; the safety stop armed. Add a "C.6b" part to the handover
   `108c-handover-C.md` (do not rewrite block C's part). Evidence `plan108c-P108C-STOP-C6b.json`.

## C.7 QA-FREE-PLAY-01 and QA-LOOK-01 on the Session view (rows QA-FREE-PLAY-01-p108c, QA-LOOK-01-p108c)

On the risky chat's Session view: the free-play sweep (`deck_sweep`) and the look probe, as the helper file describes
them. **Pass when:** the sweep finds no stop under the dock, no trap and no stop it cannot leave; the look probe
returns no findings on the Session view; one picture of the view for the maintainer. If an outside screen is live, do
both on it too and say which is which; if not, write that the outside-screen half is still owed.

## C.8 Put back, and the handover

Remove all three placed chats, each by the id it was placed with:
`python scripts/deck_place_chat.py --host deck@192.168.86.52 --remove <id>` for the two from C.1 and for
`placed-p108c-chat-risky-8b91df97` (its record is in the shared checkout's `.scratch/deck-placed-chats/`). Switch the
plugin back to the chat that was open at the start. Clear any pinned test chips. Close the panel. Unload the Deck's
AI. Compare the settings folder with the backup: the only differences should be the chat list and anything the three
placings and removals left (there should be none once removed); name any other. Release the hold and any claim; the
safety stop armed. The handover: the build hash, the screen, the text and UI sizes, each row's verdict with its
readings (the line's words and colour, the boxes, each D-pad landing, the summing-up times, the Stop timing), the ids
placed and removed, and anything that could not run.
