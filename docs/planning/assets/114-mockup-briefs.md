# Plan 114: the briefs the drawings on board 13 are made from

Written 2026-12-22 by the planning chat. Board 13 lives in `docs/demos/mockup-board-13/`. Six tabs, one call each. Take every word
on a card from the code, not from this page. The rules for every tab are the ones in
[111-mockup-briefs.md](111-mockup-briefs.md), "Rules for every tab": true size, Steam's font, works by tap on a phone, "Today" is the
first card, the difference is shown and not told, few semicolons.

**Added 2026-12-24, after board 19 was "almost unusable on phone":** every board loads the kit's phone files (board 2's `src/18-phone.css`
after its own CSS, `src/91-phone.js` after the boot file, as in board 19's `build.sh`). It is looked at as a phone shows it, one screen of
412 by 760 at a time while scrolled, never only as one long picture, and the page is exactly as wide as the phone.

| Tab | Store id | The call | Cards |
|---|---|---|---|
| 1 | `b13-t1` | In Settings, the Accent intensity menu runs under the bottom bar, so its last choice, "Wild", cannot be seen. It always opens downward (`src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx`, near line 80). Deck picture: `workshop:test-evidence/plan112-B0c2-MENU-ACCENT-c-ring-on-wild.png` | `a1-today`. `a1-A`: it opens upward, as the mode and paperclip menus do. `a1-B`: it opens to whichever side has room. Draw it on the Deck's own screen and on the monitor (855 by 766), and say which pages still go wrong with A |
| 2 | `b13-t2` | At Text size Large the chats menu cuts "Save to Desktop note" to "Save to Desktop no" (`src/features/chats/title/chatsMenuStyles.ts`, lines 101 to 119). Deck picture: `workshop:test-evidence/plan112-B0-LARGE-chats-menu.png` | `b1-today`. `b1-A`: the words wrap onto a second line. `b1-B`: that row takes the menu's whole width. `b1-C`: shorter words that say the same. Measure each at Tiny, Normal and Large |
| 3 | `b13-t3` | With the AI on a PC, a star on a model the PC does not have gives no notice, and the star does not stay (`src/features/models/pull-box/PullModelsModal.tsx`, near line 274, `nextAskModel.ts`, lines 39 to 44) | `c1-today`. `c1-A`: one short line in the notice the box already uses, saying the PC does not have this model. `c1-B`: no star can be pressed there, it is dimmed with the same words under it. A PC that is off or still loading also reads as "missing" today: draw what that case says too, since it must not claim the PC lacks the model |
| 4 | `b13-t4` | The "picture too big" message tells you to try "the Low screenshot quality". That choice is now called "Save memory", and it is the default, so the advice helps few people (`py_modules/backend/ask/ollama_chat_stream.py`, lines 457 to 460) | `d1-today`. `d1-A`: names "Save memory" only when a higher quality is set, and otherwise says what does help. Find out from the code what does help before writing the words. `d1-B`: one sentence for both cases |
| 5 | `b13-t5` | On the Developer tab a test row's name can be read: "For verifying SESSION-RAG-CHIPS-01 without waiting on the roll" (`src/features/developer/developerTabFolds.ts`, lines 107 to 111, where two more lines use test talk) | `e1-today`. `e1-A`: the same lines in everyday words, saying what the switch does |
| 6 | `b13-t6` | When an answer breaks off while the panel is closed, the pop-up says "Ask failed" with a technical sentence (`src/features/answer/notices/bonsaiReplyReadyToast.ts`, lines 79 and 92) | `f1-today`. `f1-A`: says the answer stopped early and that what arrived is kept. `f1-B`: the same and the reason in plain words. Draw both cases: some text arrived, and none did |

**Hand back:** the page's link, the option ids with your suggestion for each tab, every word you had to invent, and anything a card
shows that the code cannot do today.
