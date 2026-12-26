# Mock-up board 20: three small questions

Made on 2026-12-24 for plan 114, to be read on a phone. Picked on 2026-12-24: 1 A, 2 C, 3 A. The page: https://claude.ai/artifact/1zeWSJX3E8StA9D9yem1ri

| Tab | Question | Ways drawn | Suggested | Pick |
|---|---|---|---|---|
| 1, `b20-t1` | The Deck's AI does not answer. What does the AI models box say? | today "(0)", A "no answer" with a question mark at each model and Try again, B the list from last time | A | **A** (lane NB) |
| 2, `b20-t2` | Where does the hint under the PC address go? | today beside the buttons, A across, above the buttons, B under two half-width buttons, C a shorter hint above two half-width buttons | C | **C** (lane AH) |
| 3, `b20-t3` | How do you allow a model bonsAI does not know? | today a switch that does nothing, A the switch works, B no switch, and the list says why the model is not used | A | **A** (lane NB) |

**Tab 1** is board 19's tab 1, drawn again. Its A is board 19's B, its B is board 19's C. Board 19's A (the number left out, and a
line) is dropped: it says the least, because the list still looks as if nothing is installed. What the code does today is in board
19's README. It is told with two photos from the Deck of 24 December, the same two models both times (`src/photos/`: the count line
for a phone, the top of the box for a wide page). The box asked for 38 seconds before it said 0. The drawing of "Try again" is
quicker than that. The cards show the first two lines of the list as on the photos, larger than on the Deck, with one column. The
second installed model, the one that searches notes, stands at the end of the real list and is not drawn.

**Tab 2** is drawn at the Deck's own size. The number beside a drawing is measured on the page, from the address box to the end of the
hint and the buttons:

| | Today | A | B | C |
|---|---|---|---|---|
| Normal text | 122 | 100 | 100 | 67 |
| Large text | 178 | 127 | 127 | 89 |

Measured with a stand-in font made as wide as the Deck's letters. The Deck's pictures show the same line counts for today: 7 at
Normal (`workshop:test-evidence/plan114-B7-KEYBOARD-OTHER-address.png`), 9 at Large (`plan114-B7-TEST-WORDS.png`). The first-run
screen for a PC uses the same hint words (`FirstRunPcScreen.tsx`), so C changes them there too, unless it gets its own.

**Tab 3**, read in the code, not seen on the Deck: the switch is saved without the level, so the save puts it back to off
(`reconcileModelPolicySettings`). A has to set the level together with the switch. That level also lets in every other licence, so
"Open source only" goes off with it, and the card says so. With A or B these texts change too: the line at the top of the Advanced
page, the guide's table, the words about community copies (`communityCopy.ts`, `downloadSites.ts`) and the "Unlock required"
message. A third way, allowing one model at a time from its line in the list, is not drawn: it needs a new saved list.

`sh build.sh` joins the parts into `bonsai-board-20.html` (git-ignored). It reads the kit from board 2 and the waiting marks from board
11, so those folders must stay. The four font ids in `build.sh` are this page's own copies.
