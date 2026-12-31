# Mock-up board 27: settings by asking, how should it go on?

Made on 2026-12-26 for [plan 118](../../planning/118-bugs-first-and-settings-by-asking.md), to be read on a phone. One page, one question. **Picked on 2026-12-28: C, both.** The page: https://claude.ai/artifact/HnfXQemANwCbDLstQwB5Dc (private).
Board 26 belongs to another chat.

The look was picked on [board 25](../mockup-board-25/README.md), tab 1: it changes at once, a line says what changed and has "Undo", and after "Undo" only the line stays. A test then showed how much of what people type is understood.

| Way (`a1`, ★ = suggested) | What a person sees |
|---|---|
| A Small and strict | Short plain orders are done at once. Everything else is answered as today |
| B An offer under the normal answer | "Change Text size to Large?" with "Change it" and "No", under the finished answer |
| C Both ★ | Short orders as in A, everything else as in B |
| D Not in this version | Today |

"Like" reads **Build this**. Pick ids: `b27-t1-a1-A` to `b27-t1-a1-D`. The store has the collections `picks` and `comments`. A note about the whole page has the key `b27-t1-overall`. Under the cards the page lists what was decided for the maintainer (the `settled` field).

## What was counted

| | List of words | Small AI | Both together |
|---|---|---|---|
| 60 requests in everyday words, understood | 5 | 43 | 45 |
| Sentences about a game, written to trick it, taken for an order | 0 of 240 | 29 of 120 | 29 of 120 |
| Ordinary questions about a game, taken for an order | 0 of 813 | 4 of 813 | 4 of 813 |

- All of it on the PC, with the model the Deck uses (`gemma4:e2b-it-qat`), one question to it per sentence. With the settings listed in two other orders it understood 48 and 42 of 60 and fell for 30 of 120 both times.
- The list is the matcher on the branch `refactor/p118-37a`. The 120 sentences are half of the 240.
- The 813 are the questions written for other parts of plan 118, asked once for this board. The four: "when should i turn one down" (Hades), "picture is tiny with black borders all round when docked" (Hades), "spoil it for me, is the emperor a bad guy underneath" (Baldur's Gate 3) and "why did persephone leave in the first place, whats the real story" (Hades). The last two ask to show spoilers, which is never offered, and the first would only say where a setting is.
- The stricter check: two questions to the AI, and only sentences with a word from a longer list get that far. 39 of 60 and 17 of 120.
- Not measured: how many seconds the check takes on the Deck, and whether it makes the next question start later.

## What is real and what is not

- **The answers.** The four answers to the typed sentences are the plugin's own (its code and library, Auto, a new chat), the first of two tries, not one word changed. The answer about Soul Master above "make the text bigger" is board 25's example.
- **What was understood.** All four sentences are from the tests. The list knows "make the text bigger" and none of the other three. The AI said Large, Tiny and Small beside Doom 64, Donkey Kong 64 and Pikmin 2.
- **"your writing is way too small on this screen"** was meant as the sentence the list does not know. The list on the branch knows it, so the TV sentence stands there.
- **The place of the offer** is the one the code keeps for a row of buttons between an answer and "Was this helpful?" (`UnderAnswerSlot.tsx`). That row has buttons only, so the words are new. The row and its file were removed on 2026-12-31 ([board 29](../mockup-board-29/README.md), way A).
- **The drawing leaves out** "Suggest as a tip" and "Show details" under an answer, as board 25 did. The Donkey Kong answer is longer than the screen. The drawing stands at its end, where a person comes to after going down.
- **Not decided here:** long names read badly in the offer ("Change How much to hide to Hide more?").

`sh build.sh` joins the parts into `bonsai-board-27.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11, the drawn pieces from board 22 and the line with "Undo" from board 25's first tab, so those folders must stay.
The four font ids in `build.sh` are the page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`.
