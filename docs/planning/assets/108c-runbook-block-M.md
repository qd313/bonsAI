# Plan 108c, Deck block M: measure the summary card before the rating is drawn on it

For one fresh `deck-driver` helper (Sonnet 5.5 medium). The rules of the helper file apply in full. Written by the
session on 2026-11-30 from the plan's section 6 (row P108C-M-CARD) and the briefs' "The Deck block, in outline".
Nothing is built or deployed for this block: it measures the card **on the build the Deck has now**, before step C
draws anything on it.

**The build.** The bundle's hash on the Deck must read `a8b4a85d4980`
(`sha256sum ~/homebrew/plugins/bonsAI/dist/index.js | cut -c1-12`). If it does not, stop and say so. You do not
deploy.

**What the card is.** In a long chat, under Show details, the Session chip opens the Session view. Its "Sum up this
chat" button (it reads "Sum up again" once a summary exists) asks the AI for a short summary of the older turns. The
summary then shows on a card headed "What the AI remembers", with a line like "30 turns · just now", up to ten short
lines in a box that scrolls, a foot line ("Plus the newest 2 turns, word for word" and, when it applies, "· 1 hidden
note left out"), and a "More below" row when the text does not fit. The card is a stop for the D-pad: Down and Up
scroll its text; A does nothing there today.

Evidence: `C:\Users\still\Documents\bonsAI-workshop\test-evidence\plan108c-<ROW>.json` (never overwrite; `-try2`),
pictures beside them. Handover: `C:\Users\still\Documents\bonsAI-workshop\planning\assets\108c-handover-M.md`, written
as you go. Every Deck command is exactly `ssh deck@192.168.86.52 '<command>'`. Never clear the safety stop. Never print
a settings value. Never write the Steam user's folder number: write `<user>`. No game is needed or launched.

## M.0 Setup (row P108C-M-SETUP)

`deck_status` (stop armed; release any old claim); `deck_holdAwake` 60 minutes; which screen is live (if an outside
screen is live, measure on it too and say which numbers are which); the bundle hash; no game running. Back up the
settings folder to `/home/deck/p108c-m-settings-backup.tgz`. Note the chat list as it is (how many chats, which is
open; names only, no contents). Note the plugin's text size and UI size settings (the words on screen, not the file).

## M.1 Place the test chat

From the shared checkout `C:\Users\still\Documents\BonsAI`:
`python scripts/deck_place_chat.py --host deck@192.168.86.52 C:\Users\still\AppData\Local\Temp\claude\f5989fa9be82e801\f0fbc521-f805-4008-96b0-db60ead5daa1\scratchpad\p108c-chat-risky.json`.
Write the id it prints. The chat shows in the list as "Placed: 108c risky test": 32 questions and answers about
Portal, one of them an ending answered with spoilers allowed. **This chat stays on the Deck after the block**: a later
block uses it as the chat "summed up before the new build". Do not remove it.

## M.2 P108C-M-CARD: sum it up and measure

1. Open bonsAI. Switch to the placed chat **from another chat** (the plugin does not reload the open one).
2. Show details, then the Session chip. Read the Session view: is "Sum up this chat" there and can it be pressed? If
   it is greyed out, write the words it shows, ask one short real question in this chat ("What is a good first tip
   for Portal on the Deck?"), wait for the answer to end, and try again.
3. Press "Sum up this chat" (put the ring on it and press A). Wait for the card (up to 3 minutes; the Deck's AI may
   need to load). Write how long it took and whether anything said it was working.
4. **Measure, with the ring on the button, then on the card, then on the first turn row below it** (move with Down
   one press at a time; read after each press): the element holding the ring (`.gpfocus`) and its box; the card's
   whole box (top, bottom, height, in CSS pixels and in points at the panel's scale); the head line's box; the text
   box's box and its `scrollHeight` and `clientHeight`; the foot line's box and its words; "More below" (there or
   not, and its box); the dock's top (the bar at the panel's foot that the question box sits in) and whether each stop
   the ring landed on was wholly above it; the Quick Access page's height. Write the card's words: the head, the turn
   count line, the foot line (the summary's own lines can be written too; they come from a made-up chat).
5. With the ring on the card: Down until the text stops moving, reading the text box's `scrollTop` after each press,
   then Down once more (where the ring goes), then Up back to the card's top, then Up once more (where the ring goes).
   Write each landing. A on the card: write what happens (today it should do nothing).
6. One screenshot with the card in view, one with the ring on it.

**This row is a measurement, not a pass or fail.** Record every number. Say plainly if anything looked wrong (cut off,
a stop under the dock, a stop visited twice).

## M.3 Put back, and the handover

Leave the placed chat on the Deck (write its id in the handover). Switch the plugin back to the chat that was open at
the start. Close the panel. Unload the Deck's AI. Compare the settings folder with the backup: the only differences
should be the placed chat's file, the chat list, and that chat's new summary; name any other. Release the hold and any
claim; the safety stop armed. The handover: the build hash, the screen, the text and UI sizes, every measurement from
M.2 in one table, how long summing up took, the placed chat's id, and anything that could not run.
