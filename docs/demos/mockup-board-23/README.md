# Mock-up board 23: should Deep stay?

Made on 2026-12-24 for plan 117, to be read on a phone. One question, three ways. **Not picked yet.** The page, private to the maintainer:
https://claude.ai/artifact/JoeduJHLiQdhDqEQUf8nPE (slug `902ec3c9-9020-4c1d-a23f-7312f47593f5`)

| Way | What it is | Pick id | Suggested |
|---|---|---|---|
| A | Only Auto and Quick. Expert becomes Auto, "Tell me more" under a Quick answer asks again as Auto, thinking only on the Developer tab | `b23-t1-d1-A` | ★ |
| B | Auto, Quick and Deep. Deep no longer thinks and opens no notice | `b23-t1-d1-B` | |
| C | As built now: Deep thinks first | `b23-t1-d1-C` | |

"Like" reads **Build this**. The store has the collections `picks` and `comments`. A note about the whole page has the key `b23-t1-overall`.

## What is real and what is not

- **The numbers** are test T1 of plan 117: 20 questions with 100 known facts, three answers each. The 87 to 111 seconds were read on the Deck beside a game, the 8 and
  31 without one. "About 15 seconds" for Deep without thinking came with the order for this board. No Deck reading of it was found.
- **The answers** are real, cut with "…" and otherwise word for word: `today|D09|1`, `deep|D09|1` and `think|D09|3`. The red mark is the board's, not the plugin's. FP
  are Flower Points. The clearest mistake was chosen. Of three answers to this question, one, two and three held something wrong (A, B, C).
- **Allowed to think is not the same as thinking.** The AI thought for 27 of the 60 answers of way C, and for none of the three to this question. The 27 got 91 of 100
  facts right with 8 mistakes. The same places without thinking got 93 with 8.
- **The menu's words** are the plugin's own (`src/features/ask/bar/answerControlLook.ts`). New for way B: "Says more. Slower." and the grey hint "Ask something big."
- **The short Quick answer** in way A is an example. The box about thinking opens over the whole screen on the Deck, not inside the panel.

`sh build.sh` joins the parts into `bonsai-board-23.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11 and the drawn pieces from board
22, so those folders must stay. The four font ids in `build.sh` are this page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`.
