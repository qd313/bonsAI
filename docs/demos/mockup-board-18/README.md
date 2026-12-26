# Mock-up board 18: suggestion buttons that give the story away

Made on 2026-12-23 for plan 114. Nothing here is built, and picked on 2026-12-23: way A. Lane PN of plan 114 builds it. The page: https://claude.ai/artifact/MXWEkEMVKDd8wvh1gcbsfQ

| Question | Ways drawn | Suggested | Pick |
|---|---|---|---|
| May a suggestion button name a boss, an enemy or a place you have not asked about? | today (every name shows), A no names until you say one, B the button hides the name until you press it | A | **A** |

**What was seen.** Hades, on the Deck, 2026-12-23 (`workshop:test-evidence/plan114-B1-HADES.json`). The three buttons came after
two questions about the ending. Theseus and Asterius and the Temple of Styx are among Hades' ten everyday buttons anyway. Heat is
not: it came forward as a note close to the question.

**What the notes can tell** (`strategy_seed.json` and `data/kb/notes/` together, counted on 2026-12-23):

- 932 notes in 38 games: 103 boss, 258 enemy, 46 area, 1 dungeon, 1 quest. There is no kind for an ending.
- No note carries a mark for how late it comes or how much it spoils. The note's kind is all there is. The plugin also has a list of
  games: 18 with a story to protect, 20 without.
- The 38 games offer 380 buttons: 62 boss, 37 area, 1 dungeon, 1 quest, 89 enemy. In the 18 story games it is 90 of 180.
- With A, four story games drop under ten buttons: Ocarina of Time 7, Half-Life 2 8, Paper Mario 8, Baldur's Gate 3 9.
- Heat is stored as an ordinary game rule. With A and no mark it would join Hades' ten everyday buttons, so A and B are both drawn
  with a "comes late" mark that does not exist yet. The 236 other notes of the 18 story games need one read-through for it.

**Older decisions that touch this.** None answers it. A game offers ten of its own buttons (2 October), which A lowers for four games.
Naming a boss unlocks it in every spoiler setting, which A follows. After an answer, the closest notes lead the buttons, which stays.
The code already holds back boss, enemy and area notes there, but only those outside the everyday ten (`_HELD_BACK_KINDS`).

**Drawn freely:** which general button stands on the left, the order in which the buttons come by, and A's buttons right after the
ending question. Boss names not in the evidence are left out and said in words. The wording of B's buttons is new.

`sh build.sh` joins the parts into `bonsai-board-18.html` (git-ignored). It reads the kit from board 2, the D-pad from board 6, the
waiting marks and one helper from board 11, the idea pieces from board 12, the chat from board 16 and the suggestion buttons from
board 17, so those folders must stay. The four font ids in `build.sh` are this page's own copies.
