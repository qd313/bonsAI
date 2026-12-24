# Mock-up board 21: six small questions

Made on 2026-12-24 for [plan 116](../../planning/116-bugs-and-verify-toward-zero-seventh-sweep.md), to be read on a phone. **Picked the same day: A on tabs 1, 3, 4, 5 and 6. Tab 2 is not built.** The page, private to the maintainer:
https://claude.ai/artifact/Y8XW3a3T1e3kXqQAh3vomc

| Tab | Question | Ways drawn | Suggested | Lane |
|---|---|---|---|---|
| 1, `b21-t1` | You read in the middle of a long answer. Where does Up go from the bottom row? | today the end of the answer, A the words just above | A | RP |
| 2, `b21-t2` | An answer was not saved. How do you find out? | today not at all, A a line under the answer, B a pop-up | A | none |
| 3, `b21-t3` | Which picture does the round arrow send? | today the one that waits now, A the one you asked about, B none | A | RA |
| 4, `b21-t4` | What does the connection line say while the AI starts? | today green "Connected", A amber "Starting the AI" | A | GL |
| 5, `b21-t5` | What does the box say before a model with its maker's own terms? | today "Enable Tier 2", A plain words | A | WO |
| 6, `b21-t6` | What does the "Clear" box say? | today a technical list, A short, B everything | A | WO |

Pick ids: `b21-t1-a1-today`, `b21-t1-a1-A`, and so on, with `a2` to `a6` for tabs 2 to 6. The store has the collections `picks` and `comments`.

**The three comments**

- **Tab 1, on A:** "the focus should go to item #7, not From the notes. However, I do want the screen to auto-scroll slightly [...] it should make #7 in the middle of the screen, with 8 and 9 below, and 5 and 6 above (roughly)". The card does that now.
- **Tab 2:** "This tab seems unlikely to ever be seen by a user." Nothing is built, the bug is accepted. The page says "Not built".
- **All boards:** a tab starts at its top when you switch to it. In the kit now (`mockup-board-2/src/90-boot.js`), so every board built from here on has it.

**What is real and what is not**

- **Tab 1.** The answer is made up. On the Deck the page went from 2900 to 5949, 10 of 10 (23 December).
- **Tab 2.** New words: "Not saved in this chat. Copy it if you want to keep it." and "Answer not saved. It is gone when you leave this chat." Every answer has a Copy button already.
- **Tab 3.** A saved question remembers its picture. **Not drawn:** the picture's file has been deleted since. Then the question goes without it and says so. Those words are still to be made.
- **Tab 4.** The photo is the Deck's own (`workshop:test-evidence/plan114-B3-CANCEL1118-PULL-EARLY-waiting.png`), cut so that nothing private is on it. New words: "Starting the AI", "This takes a few seconds."
- **Tab 5.** Drawn from the box for one model (`usePullModelTier2Confirm.tsx`). The box for several models gets the same words in the plural: "Allow these models?", "Allow and download". The names "Open source only", "Also
  try open-weight models" and "Any installed model" take the place of Tier 1, 2 and 3 wherever a player can read them. Plan 114 changes the Advanced page at the same time (board 20, tab 3), so its words are read again first.
- **Tab 6.** What the button really empties was read in `main.py` (`forget_game_ai_carried_context`) and `useSessionResetActions.tsx`. Saved chats stay.

The boxes and lines are drawn larger than on the Deck, so that they can be read on a phone.

`sh build.sh` joins the parts into `bonsai-board-21.html` (git-ignored). It reads the kit from board 2 and the waiting marks from board 11, so those folders must stay. The four font ids in `build.sh` are this page's own copies. **Changed
in the kit for every later board:** in `mockup-board-2/src/91-phone.js` the row of card names now lights the right card when a tab is opened.
