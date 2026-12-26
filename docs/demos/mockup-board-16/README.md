# Mock-up board 16: Down from the chat's name

Made on 2026-12-23 for plan 114. It draws the open roadmap entry "Down from the chat's name skips past a question in two
small cases". Picked on 2026-12-23: both stay as they are, so nothing here is built.
The page: https://claude.ai/artifact/Xm1yXZANwLLasvFfGZzXhr

| Question | Ways drawn | Suggested | Pick |
|---|---|---|---|
| 1. Two questions, the older one open | A stays as it is (the newer question), B the open question first | B | **A, stays as it is** |
| 2. One question, stopped before any words | A stays as it is (the question box), B the question first | A | **A, stays as it is** |

Where the highlight goes today was read from `takeFirstChatStop.ts` and its test (`nameRowWayIn.test.tsx`), and walked once
through the real Main tab in the test harness on 2026-12-23. Two moves are Steam's own and are drawn as the nearest stop, not
measured on the Deck: Up and Down from the newer, closed question in case 1.

The words in the panels are the plugin's own. The questions, the long answer and the chat's name are examples.

`sh build.sh` joins the parts into `bonsai-board-16.html` (git-ignored). It reads the kit from board 2, the D-pad from board 6,
the waiting marks from board 11 and the idea pieces from board 12, so those folders must stay. The four font ids in `build.sh`
are this page's own copies.
