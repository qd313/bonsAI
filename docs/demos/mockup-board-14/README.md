# Mock-up board 14: the simpler app

Made on 2026-12-22. The maintainer liked all three simplifying ideas on [board 12](../mockup-board-12/README.md) and chose
"the simpler app" as the first route to explore. This board draws those three in detail, with choices to pick from.
Nothing here is built.

Live page (private): https://claude.ai/artifact/9WLFMWHUNrw2Ca1EDrD3ZJ

| Question | Ways drawn | Suggested | Pick |
|---|---|---|---|
| 1. What do you pick from? | Today, A Auto/Quick/Deep, B one Deep switch, C the four modes with a line each | A | waiting |
| 2. When Auto misses that you are stuck | Today, A "Give me steps" under the answer, B the same as a chip | A | waiting |
| 3. Where do the old controls go? | A Developer tab, B a folded line in the Ollama tab, C gone | A | waiting |
| 4. When does it ask for a permission? | Today, A right after Ask, B after a first answer, C while typing | A | waiting |
| 5. Which switches ask this way? | Today, A all of them, B only logs and screenshots | A | waiting |
| 6. How many tabs? | Today, A four, B three with headings, C three with a short list first | A | waiting |
| 7. The names | Today, A plain names everywhere | A | waiting |

The words and rows on the "Today" cards are the plugin's own, read from the code that day. The answers in the chats are
examples. In question 2, the three questions were run through the plugin's real Auto rules on 2026-12-22.

`sh build.sh` joins the parts into `bonsai-board-14.html` (git-ignored). It reads the kit from board 2, the D-pad from
board 6, the waiting marks from board 11, the idea pieces from board 12 and the folded rows from board 13, so those
folders must stay.
