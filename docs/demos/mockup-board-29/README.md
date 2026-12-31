# Mock-up board 29: the answer and the offer should fit together

Made on 2026-12-31 for [plan 118](../../planning/118-bugs-first-and-settings-by-asking.md), to be read on a phone. One page, one question. **Picked on 2026-12-31: A, the offer is the answer.** No notes. The page: https://claude.ai/artifact/Xr5bDs1i4VKp2DVWh7FAYv (private).

The maintainer tried the next version on 2026-12-28 and wrote: "I think the response from the ai should match the offers that the plugin gives. They seem like they are not working together or the ai is not aware of the offers". That is so: the check for a wish runs behind the finished answer, and the answering AI is never told.

| Way (`a1`, ★ = suggested) | What a person sees |
|---|---|
| A The offer is the answer ★ | The check runs first. "Change Text size to Large?" stands in the place of an answer, with "Change it", "Leave it" and "Ask the AI instead" |
| B The AI knows about the offer | The check runs first, and the AI is told what the line under its answer will offer |
| C As it is now | The answer, and a moment later the offer under it ([board 27](../mockup-board-27/README.md), picked way C) |

"Like" reads **Build this**. Pick ids: `b29-t1-a1-A` to `b29-t1-a1-C`. The store has the collections `picks` and `comments`. A note about the whole page has the key `b29-t1-overall`.

## What was counted

On the PC, with the model the Deck uses (`gemma4:e2b-it-qat`), one try each. The requests are the plugin's own, caught from its code (a new chat, the game running), with one note added. The sentences are those for which the check named a setting: 48 wishes, and 35 sentences that are no wish (31 written to trick it, 4 ordinary questions).

- **The note at the end of the player's message** (way B on the board): 33 of 48 answers speak of the button rightly. 7 of these say it oddly ("the note in the app"). 15 of 48 miss the point or send the person into the game's menus. For 21 of the 35 that are no wish, the answer speaks of the button and not of the game.
- **The note at the end of the instructions**, tried on half of the sentences: worse, about half of the wishes missed.
- **Without a note**, on the same half: none of the 24 answers to a wish speaks of the setting as bonsAI's.
- One person sorted the answers by reading them, and knew which way was which.

## What is real and what is not

- The answers are the AI's own words. The two long ones are cut at the end. In B they did not go through the plugin's own tidying afterwards.
- The first sentence and its answer today are board 27's. All sentences are from the tests.
- The card in A is the one that shows the way to a setting (`SettingWayCard.tsx`), with other words and two even buttons. A quarter of a second for the check was measured on the Deck with the AI loaded.
- **Not measured:** the check as the first thing after the AI was let go. The AI must be loaded then, but the answer needs that too.

`sh build.sh` joins the parts into `bonsai-board-29.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11, the drawn pieces from board 22, the card and the line with "Undo" from board 25 and the panel from board 27, so those folders must stay. The four font ids in `build.sh` are the page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`.
