# Plan 118, Deck block 0: setting up, and the readings the builders wait for

Written 2026-12-25 for [plan 118](../118-bugs-first-and-settings-by-asking.md), so that the Deck works from the first minute after go. Driver: Opus 5.6, high. About 90 minutes. **Nothing here is judged. The numbers are the point.**
The session fills in `<...>` in its task text: the build's fingerprint, the backup's folder, the test chat. Scripts to start from: `.scratch/p117/deck/b6/` and `n1/`, and the quirks in `.scratch/p117/deck/handover.md`.

**For every row**

- Commands to the Deck are exactly `ssh deck@192.168.86.52 '<command>'`. Your own driver rules hold for everything not said here. Do not deploy.
- Write down which screen is live, and `document.hasFocus()` of the Quick Access page before every row.
- **How the focus is lost on purpose:** the keyboard open on the question box, close Quick Access, open it again. `hasFocus()` then reads false.
- Evidence: `plan118-B0-<ROW>.json` in the workshop's `test-evidence` folder. Scratch: `.scratch/p118/deck/`. No address, account name or avatar in any of it.
- Ask only in the test chat `<name>`. Stepping through the maintainer's chats can write into them: compare the eight files at the end and put them back.

| Row | For | What to do | What to write down |
|---|---|---|---|
| READY, BACKUP, NOW | all | As in [plan 117's block 0](117-runbook-block-1.md) | The same |
| 1 STEAM-CALL | 13, 14 | Focus lost. Walk with the D-pad onto the chat's name, then on. It was built to listen to Steam's own call (`048d4ae13`) and was never looked at | Is there a white frame, and after how many milliseconds. A picture. The same once with the focus kept |
| 2 LOST-MENUS | 14 | Focus lost. Open the paperclip's menu, press Down twice. Ask something, press Down once from the box. Open the Accent menu with "Default" chosen | Where the highlight is after each press, the plugin's log lines about a hop not followed. For the Accent menu the page's place on every frame |
| 3 SWALLOW-A | 16 | Put a listener on the question box that stops A for half a second, by script, for this row only. Highlight on the box, press A, wait a second, press A again | Does the first press open Steam's keyboard or not. Both presses in the log |
| 4 COME-BACK | 15 | An old answer, only to read: highlight on a middle part. LB, RB. Then a test question: highlight on a middle part while it is being written, LB, wait for its end, RB | Every frame for a second: the page's place, who has the highlight, folded or not. Three times each |
| 5 PLACES | 15, 24 | The Deck's own screen if it is live. The box at full height with a screenshot attached, Up onto a suggestion. The second Up from the box into the answer. Then, right after a plugin load, one round through all tabs, five times | The page's place on every frame. After each arrival on Main: who has the highlight |
| 6 PICTURE | 23 | No game: one screenshot with Steam's own buttons at Home. Then one question with a picture and the same without, the AI let go before each | The folder Steam used. Free memory before, lowest while answering, after. Delete the test pictures |
| 7 SWAP | 23 | God of War alone for five minutes, one question, a minute after | Free swap and memory every second. No fix waits for this, it says whether one is needed |
| 8 STEPS-BACK | 15 | On a build that has package 3: two long answers | Every frame: page, height, and which line above the answer came or went when the page stepped back |
| BACK | all | Everything as in NOW. Every key compared, the eight chats compared, the game closed, the plugin on Main, the claim released | Same keys and values, and a handover note |

**If time runs short:** stop after a finished row and hand over. 1, 2, 3 and 4 first: 21 bugs wait for them.
