# Mock-up board 19: wrong words, or no words

Made on 2026-12-23 for plan 114. Picked on 2026-12-24, tab 1 is drawn again on board 20. Four tabs, one call each. The page: https://claude.ai/artifact/T5tKjSKcGbhS8vSB8mHewZ

| Tab | Question | Ways drawn | Suggested | Pick |
|---|---|---|---|---|
| 1, `b19-t1` | What does the AI models box say when the AI does not answer? | today "Installed (0)", A the number left out and a line, B "no answer" with a question mark at each model and Try again, C the list from last time | B | none: "I don't know what this tab is asking or doing". Drawn again, simpler, on board 20 |
| 2, `b19-t2` | How does the chat tell you that it is summing up? | today no words, A a line at the chat's end, B under the chat's name, C two pop-ups | B | **A** (lane SU builds it) |
| 3, `b19-t3` | What does the message say when the only model is a community copy? | today, A the reason and both ways out, B shorter with a button | B | **B** (lane MW) |
| 4, `b19-t4` | What does "Frozen test chips" say with one or two in the list? | today "1 pinned", A "too few", B "1 of 3 pinned" | B | **B** (lane MW) |

**What the code does today** (read in the copy that holds every waiting fix of plan 114):

- Tab 1. The list of installed models starts empty and stays empty when the Deck's own AI does not answer. With the AI on this Deck
  the box then also says "No AI model is installed yet" and offers the starter set. The same 0 shows while it is still asking. Asking
  also starts the Deck's AI when it is off, so "Try again" can help. When Ollama is not on the Deck at all, 0 is right, and the
  answer the box gets does say so. Not seen on the Deck.
- Tab 2. The seconds are known and are shown in two places, "Summing up · 12 s": on the button under Show details, and in the chats
  menu when it is opened again. Neither is in sight after a start from the menu. The line in the chat, "Summing up the chat so far",
  comes only with a question. Failure and low memory already have a pop-up.
- Tab 3. The message is made from the installed names only. It is not told the level, so it cannot say why a model was passed over.
  Switching "Open source only" off helps for a copy of a model family bonsAI knows. A copy of an unknown one needs "Any installed
  model" on the Advanced page, so it needs other words, which are not drawn.
- Tab 4. A list works from three questions on. The row and the strip only look at whether the list is empty, so with one or two they
  say that the buttons show these questions. That is wrong.

**Evidence:** `workshop:test-evidence/plan114-B46-CHATS-MENU.json`, `plan114-B46-COMMUNITY-COPY.json` and their pictures.

**Drawn freely:** every word on the cards A, B and C, the seconds a note or a pop-up stays, the models and sizes in the box (board
11's examples), the answers about Portal 2, and the usual suggestion buttons.

`sh build.sh` joins the parts into `bonsai-board-19.html` (git-ignored). It reads the kit and the pieces from boards 2, 6, 11, 12, 13,
16 and 17, so those folders must stay. The four font ids in `build.sh` are this page's own copies.
