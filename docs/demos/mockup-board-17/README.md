# Mock-up board 17: three small questions

Page: https://claude.ai/artifact/X9Zny48LA1pAzpHUHmrwWN

Made on 2026-12-23 for plan 114. Picked on 2026-12-23: the suggested way on all three tabs, no comments. Lanes PA and PB of plan 114 build them.

| Question | Ways drawn | Suggested | Pick |
|---|---|---|---|
| 1. The suggestion buttons after a story question, with a game running | today (the general set), A only game buttons, B two game buttons and then one general | B | **B** |
| 2. A question stopped before any words came | today ("Request cancelled." as an answer, no round arrow), A "Stopped." under the question and the arrow back, B only the arrow | A | **A** |
| 3. The words on a dimmed star with no PC address typed in | today "PC did not answer", A "No PC address", B "Add the PC address" | A | **A** |

Tab 1 follows the real rule and the real list (`presets.ts`, `nextChipRule.ts`, `sessionRagComposer.ts`): every ready button's
text exists. The three buttons marked as coming from Portal 2's notes are examples in the plugin's own wording. With game
notes on, up to two buttons from the notes already come first after an answer, so the fault shows mostly with notes off or in a
game without notes. The tab has a switch for both.

Tab 2 reads `MainTabChatTranscript.tsx`. "Stopped." is a line the plugin already has for a stop with no words. If A is picked,
an older stopped question needs the line too, because only the newest question has the arrow.

Tab 3 draws the row as built on `refactor/p114-st` (commit 6ec5b734a). The line beside "Try order for" is the plugin's own for a
missing address. All three wordings fit the 125 points under the name: at most 83 at Normal text and 95 at Large, measured in
Chrome with a stand-in font. "No PC address yet" was tried first: at Large the tail of its "y" is cut off, because the line is 11
points tall. "Checking the PC…", already built, should lose the tail of its "g" the same way (not drawn).

`sh build.sh` joins the parts into `bonsai-board-17.html` (git-ignored). It reads the kit from board 2, the D-pad from board 6,
the AI models box and the waiting marks from board 11, the idea pieces from board 12, the dimmed star from board 13 and the chat
from board 16, so those folders must stay. The four font ids in `build.sh` are this page's own copies. A new page needs its own when it
is published, then build again.
