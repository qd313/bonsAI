# Mock-up board 14: the simpler app

Made on 2026-12-22. The maintainer liked all three simplifying ideas on [board 12](../mockup-board-12/README.md) and chose
"the simpler app" as the first route to explore. This board draws those three in detail, with choices to pick from.
Nothing here is built. The picks were read the same day; there were no comments.

Live page (private): https://claude.ai/artifact/9WLFMWHUNrw2Ca1EDrD3ZJ

| Question | Ways drawn | Suggested | Pick |
|---|---|---|---|
| 1. What do you pick from? | Today, A Auto/Quick/Deep, B one Deep switch, C the four modes with a line each | A | **A.** B and C: not this |
| 2. When Auto misses that you are stuck | Today, A "Give me steps" under the answer, B the same as a chip | A | **A and B both liked** |
| 3. Where do the old controls go? | A Developer tab, B a folded line in the Ollama tab, C gone | A | **A and B both liked.** C: not this |
| 4. When does it ask for a permission? | Today, A right after Ask, B after a first answer, C while typing | A | **A and B both liked.** C: not this |
| 5. Which switches ask this way? | Today, A all of them, B only logs and screenshots | A | **A.** B: not this |
| 6. How many tabs? | Today, A four, B three with headings, C three with a short list first | A | **A.** B: not this. C: no mark |
| 7. The names | Today, A plain names everywhere | A | **A** |

Where two ways were liked (questions 2, 3 and 4), the roadmap goes with A, the suggested one, unless the maintainer says
otherwise. The building plan is
[plan 115](../../planning/115-the-simpler-app.md). The Developer tab drawing was corrected after the picks: each row starts on Auto.

The words and rows on the "Today" cards are the plugin's own, read from the code that day. The answers in the chats are
examples. In question 2, the three questions were run through the plugin's real Auto rules on 2026-12-22.

`sh build.sh` joins the parts into `bonsai-board-14.html` (git-ignored). It reads the kit from board 2, the D-pad from
board 6, the waiting marks from board 11, the idea pieces from board 12 and the folded rows from board 13, so those
folders must stay.
