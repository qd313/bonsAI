# Testing: plan 114 rows (the sixth sweep, one row per fix lane)

Written 2026-12-23 by the bookkeeper for [plan 114](planning/114-bugs-and-verify-toward-zero-sixth-sweep.md). Every row started as **OWED**.
"What it must show" is the plan's own pass sentence (section 7). Plan 113's nine leftover rows stay in [testing-plan-113.md](testing-plan-113.md).

| Row | What it must show | Status |
|-----|-------------------|--------|
| P114-GH | The whole back-end set passes three times in a row here, and GitHub's run is green after the next push | **DONE 2026-12-24.** GitHub's run 51649722137 on `f7eb74f88` was green (8,996 screen, 5,703 back-end, 24 skipped). The three runs here in a row are not needed any more (the session's word). |
| P114-TH | The Portal 2 beam question gets no power notes, no power buttons and no wattage. "My Deck runs hot in Portal 2" still gets them | **PASSED on the Deck 2026-12-24** (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-THERMAL.json`). |
| P114-YS | A game started under that name uses a Yoshi note, and no other game's match changes unless it is on the lane's list | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, test library 2026.12.23-test, `workshop:test-evidence/plan114-B6B-P114-YS.json`). Landed: `cdfe1893a`. |
| P114-GS | "Gunner or scout" shows the note without the "No close match" line, with the session's test library | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, test library 2026.12.23-test, `workshop:test-evidence/plan114-B6B-P114-GS.json`). Landed: `f1e257969`. |
| P114-MQ | 30 of 30 marked questions, and the script does what the plugin does | OWED. No Deck check, its test is the proof. Landed 2026-12-23: `e185ff1a0`, `5d9b952fc`. Its test is the proof |
| P114-FR | It keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones. If not, nothing lands. It stays switched off either way | OWED. No Deck check, its test is the proof |
| P114-HK | Each test is seen to fail once. The plugin opens and answers after the next deploy | **PASSED 2026-12-24**: the tests were seen to fail first (commits `cad641e07`, `21a792609`; the deleted folder has no test), and the plugin opened and answered after a later deploy (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-THERMAL.json`). |
| P114-DC | A wrong setting put there on purpose turns the check red | DONE, its test is the proof, no Deck check (`d4f4a5fab`; the commit says the new tests failed first). |
| P114-UC | The Deck's walk of Main and the Ollama tab is the same as before | **PASSED on the Deck 2026-12-24**: Main and the Ollama tab show the same stops (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-WALKS.json`). The models box was walked with no earlier list to set it against. |
| P114-SM | With the stand-in AI, the words show while the answer is written, with no mark and no uncovered spoiler on any frame | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`): no mark and no uncovered spoiler on any frame (`workshop:test-evidence/plan114-B7I-N7.json`, `workshop:test-evidence/plan114-B7I-SPY.json`); words showed during a silence in a stand-in answer (`workshop:test-evidence/plan114-B7I-LAST-WORDS.json`). |
| P114-SA | The plugin asks it a question and shows its words | **PASSED on the Deck 2026-12-23** (build `09f81fb38ab9`, `workshop:test-evidence/plan114-B3-P114-SA.json`). |
| P114-CS | The cover stays open and the highlight stays on it, with the list made to arrive late | **PASSED on the Deck 2026-12-24**, 10 of 10 from 1.4 s after the end (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-COVER-LATE.json`). The late word list was not forced on the Deck, its test holds that. |
| P114-UR | Up lands on the question's text 5 times of 5 after changing chat and back, and 3 of 3 after an answer finishes. Left from the question still reaches Retry | **PASSED on the Deck 2026-12-24** (the auditor's word). Up reached the question 5 of 5 and 3 of 3 (`workshop:test-evidence/plan114-B7-FIRST-UP.json`); Left with lost focus passed after the later fix (test build `4bb2e160bc73`, `workshop:test-evidence/plan114-B7-LP-RETRY.json`). |
| P114-UR-RIGHT | Right from Retry with the panel's focus lost lands on the question | **PASSED on the Deck 2026-12-23** with lost page focus, Right from Retry lands on the question (test build `4bb2e160bc73`, `workshop:test-evidence/plan114-B7-LP-RETRY.json`). |
| P114-FN | The highlight stays where it was after the second press. "From the notes" is in view when opened | **PASSED on the Deck 2026-12-24** (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-SEARCH-TWO.json`, `workshop:test-evidence/plan114-B7-NOTES-TOP.json`). |
| P114-RD | The reason stays until the next press. Steps: Ollama tab, Update AI & models, Left, A, then Cancel on the card. Permissions: downloads off. Ollama tab: A on Update AI & models, A on Cancel, wait 10 seconds. The "Failed" line is still there. Downloads on: the line is gone | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-REFUSED.json`). |
| P114-LC | No finding on the game buttons, and a button cut by mistake is still found | **PASSED on the Deck 2026-12-24**: no finding on six tabs at two sizes, a button pushed aside was found (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-LOOK.json`, `workshop:test-evidence/plan114-B7I-N16.json`). |
| P114-DK | Ten presses from the middle of a long answer leave the page where it was | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-DOCK-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`). 50 presses at Normal and Large, the page did not move. |
| P114-KS | The ring's middle is within 1 point of the dot's | **CLOSED 2026-12-23, not a bug.** The drawn ring is centred on the dot to the pixel at three places; the 3.5 points were the invisible control's box (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`) |
| P114-HS | The cover shows while the answer is being written | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`): the cover shows while the answer is written (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`; question 1 on the ninth build, `workshop:test-evidence/plan114-BG-HADES-UNNAMED-STREAM-01.json`). Nothing was built for this row itself. |
| P114-MN | The Accent menu opens upward and all four choices are whole, at Normal and at Large. The chats menu says "Save to Desktop", whole at every size, and still saves the note | **PASSED on the Deck 2026-12-23** (test builds `4bb2e160bc73` and `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-ACCENT.json`, `workshop:test-evidence/plan114-B7-CHATS.json`). The row at the pane's top cannot be set up on the monitor, a test holds it. |
| P114-MN-ACCENT | At Normal and at Large, A on Accent intensity, Down three times. Every choice is wholly between the pane's top and the bar. "Wild" ends about 7 points above the button. Down on "Wild" holds, B and Up from "Light" go back to the button | **PASSED on the Deck 2026-12-23** (test build `4bb2e160bc73`, `workshop:test-evidence/plan114-B7-ACCENT.json`). Normal and Large. The file's top verdict is UNCLEAR only for the case with the row at the pane's top, which could not be set up. |
| P114-MN-CHATS | "Save to Desktop" is whole at Normal and at Large, A opens the save box, B there returns to the chat's name | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-CHATS.json`). |
| P114-ST | The star is dimmed and the right one of the three reasons stands under the name. A does nothing and saves nothing. A PC that cannot be reached is not called "missing". With the PC on, a model it has can still be starred | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). The file shows the three reasons and that A saves nothing. It does not say a model the PC has can still be starred. **The half "a model the PC has can still be starred" is still owed.** |
| P114-WD | The picked words, everywhere they appear, the troubleshooting guide too | **PASSED on the Deck 2026-12-24** for the pop-ups, the Developer tab's rows and the picture message (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-WORDS.json`). The troubleshooting page is not a Deck check. |
| P114-AW | The picked pop-up shows once, and only then | **PASSED on the Deck 2026-12-24** (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-WORDS.json`). |
| P114-DC-DEAD | In the AI models box, Left on a star holds. Up from the first row reaches the strip of filters. Right walks the filters one by one. Write each press with where the highlight was and went | **PASSED on the Deck 2026-12-23** (build `09f81fb38ab9`, `workshop:test-evidence/plan114-B2-P114-DC-DEAD.json`). No dead press seen. |
| P114-KS2-SLIDER | A slider at its lowest and highest place: the ring stays inside its card (before: ring 1561 to 1894, card 1564 to 1891). Normal and Large, look check on both tabs | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-SLIDER-END.json`). |
| P114-KS2-TEST | With the AI on a PC at 127.0.0.1:1, Test says "Could not reach Ollama" and does not claim it started Ollama | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-TEST-WORDS.json`). |
| P114-YS2 | A game started as "Yoshi's Story (USA)" gets its notes. "Hollow Knight (USA)" uncovers no late boss | OWED. The shortcut on the Deck is named exactly "Yoshi's Story", with no "(USA)", so it could not run (`workshop:test-evidence/plan114-B6B-P114-YS.json`). Landed: `3a2f33bcb` to `5bb32c93e`. |
| P114-YS-SHORTCUT | A game started under the Yoshi name, asked "how do I beat Don Bongo", uses a Yoshi note | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, test library 2026.12.23-test, `workshop:test-evidence/plan114-B6B-P114-YS.json`). The shortcut's name is exactly "Yoshi's Story". |
| P114-FN-NOTES | Opening "From the notes" brings its first line to the top, five tries | **PASSED on the Deck 2026-12-24**, 5 of 5 (test build `a24f75596f0b`, `workshop:test-evidence/plan114-B7-NOTES-TOP.json`). |
| P114-FN-PAPERCLIP | After a screenshot finishes, the highlight in the paperclip's menu does not move by itself | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-P114-FN-PAPERCLIP.json`). |
| P114-FN-SEARCH | Two games' rows on Search: after the rows change places no press is dead | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-P114-FN-SEARCH.json`). |
| P114-ST-REASONS | Each of the dimmed star's three reasons shows under the name, at Normal and at Large | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). |
| P114-DK-S2 | With the fix on the Deck: tab strip, menus, a three-line question, Up out and back with and without the panel's focus, keyboard, screenshot picker, an answer being written (watch the new question's row after Ask) | OWED. **2026-12-23:** parts were seen (`workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`, `workshop:test-evidence/plan114-B7-NORMAL-WALKS.json`); not all of the list. |
| P114-PA | After a story question with a game running, two game buttons then "How well does this game run on Deck?". A dimmed star with no PC address says "No PC address" | **PASSED on the Deck.** Buttons 2026-12-24 (ninth test build `e946aaea47a7`, `workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`); "No PC address" 2026-12-23 (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). |
| P114-PB | A question stopped before any words says "Stopped." and has its round arrow | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-STOPPED.json`). |
| P114-WC | A greyed paperclip row's words look faded and its highlight stays bright. The ring on the last picture in the picker is whole | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-PAPERCLIP.json`, `workshop:test-evidence/plan114-B7-PICKER-END.json`). The picker at Normal text only. |
| P114-WA | Right from Steam's menu comes back to the answer part you left. The highlighted question stays readable under the chat's title while its answer is written | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-MENU-BACK.json`, `workshop:test-evidence/plan114-B7-QUESTION-TOP.json`, `workshop:test-evidence/plan114-B7-DOWN-WHOLE.json`). |
| P114-KY | With Steam's keyboard open, the question box and its buttons stay above it, and the answer keeps its place | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-KEYBOARD-OTHER.json`). Outside monitor. The Deck's own screen is not looked at. |
| P114-NL | A numbered list keeps the AI's numbers in every part of a long answer | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-LIST-NUMBERS.json`). |
| P114-SN | A stopped answer keeps Show details and its notes card after a chat change | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-P114-SN.json`). Right after Stop passed on the 23rd (`workshop:test-evidence/plan114-B7-STOP-DETAILS.json`). |
| P114-LG | Greyed "Helpful" and "Not really" look greyed, and their highlight stays bright | **PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-STOP-FACE.json`). |
| P114-LP | With the panel's focus lost, every Session panel line, Left to Retry and the KB search chip answer | **PASSED on the Deck 2026-12-24**: Retry and KB search carry on the auditor's word (`workshop:test-evidence/plan114-B7-LP-RETRY.json`, `workshop:test-evidence/plan114-B7-LP-KB-SEARCH.json`); the underlined word passed (`workshop:test-evidence/plan114-B7-LW-WORD-2.json`, test build `a24f75596f0b`); Session lines from the Session half of `workshop:test-evidence/plan114-B7-LP-LOST.json`. |
| P114-RR | The highlight is not lost when the library's removal ends, and the note's highlight is whole | **The note half PASSED on the Deck 2026-12-24** (tenth test build `e1767f0294ba`, `workshop:test-evidence/plan114-B7I-NOTES-SHEET-RING.json`). **The removal half PASSED too,** with and without the panel's focus: the highlight lands on "Download knowledge base" (eleventh test build `35e537e3b6f6`, `workshop:test-evidence/plan114-B6B-RING-AFTER-REMOVE.json`). |
| P114-PN | In a story game the suggestion buttons name no boss, enemy or place until you have | **The list half PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, test library 2026.12.23-test, `workshop:test-evidence/plan114-B6B-PN-MARKS.json`). On screen beside a running game **could not run**, and needs the published library. Landed: `df40c9a6e`, `a9889b38b`, `ddece7714`, `c3f64cfbc`, `edf039769`. |
| P114-AA | A question asked again, by "Ask anyway" or the round arrow, sends its own picture. A new picture in the box stays there | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`): one picture for every ask (`workshop:test-evidence/plan114-B7J-AA-ARROW.json`, `workshop:test-evidence/plan114-B7J-AA-PICTURE-HEAVY.json`, `workshop:test-evidence/plan114-B7J-AA-NEXT-PICTURE.json`). The new picture in the box was tried with "Ask anyway". Beside God of War at its main menu there was no freeze, but on the first try free swap fell from 5,764 MB to 0. Landed: `a25beb1eb`. |
| P114-NF | With the game notes off, no suggestion button comes from the notes | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, `workshop:test-evidence/plan114-B7J-NF-NOTES-OFF.json`). Landed: `261f6f177`, `e6483d615`. |
| P114-EC | A question about how a story turns out is covered from the first words | **PASSED on the Deck 2026-12-24** (eleventh test build `35e537e3b6f6`, `workshop:test-evidence/plan114-B7J-EC-HADES-3.json`): two story questions covered from the first words, two beginner questions not covered. The list of phrases still misses ways of asking. Landed: `59a5ab260`, `6174dac15`. |

## Every Deck row of 23 December (blocks 3, 46, 5 and 7)

One line for each evidence file, with its own verdict word for word and the build it ran on. Files are `workshop:test-evidence/`. All on the outside monitor.

| File | Build | Verdict |
|------|-------|---------|
| `workshop:test-evidence/plan114-B3-BACK-A.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B3-BACK-A2.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B3-BACK.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B3-CANCEL1118-PULL-EARLY.json` | `09f81fb38ab9` | PASS: cancelled 367 ms after the press while Ollama was still being started, no pull began, model list the same. The words on the screen are "Download cancelled.", the log says "Cancelled." |
| `workshop:test-evidence/plan114-B3-FOCUS-BACK-2.json` | `09f81fb38ab9` | PASS (measured). None of vis, blur or the key report prevents the lost focus. |
| `workshop:test-evidence/plan114-B3-FOCUS-BACK.json` | `09f81fb38ab9` | PASS (measured). Nothing asked for afterwards ends the state. Both preventions keep it from starting. |
| `workshop:test-evidence/plan114-B3-P107-FL-STOPPED-DOWN-01.json` | `09f81fb38ab9` | PASS: both parts whole at first landing, no stop twice before the end, never Retry, question box at press 6 |
| `workshop:test-evidence/plan114-B3-P111-LP-LOOP-STOP-01.json` | `09f81fb38ab9` | PASS: all four. It proves the cut, not that a real model loops. |
| `workshop:test-evidence/plan114-B3-P111-NW-LIST-ALONE.json` | `09f81fb38ab9` | PASS: the list stands alone. The look is for the maintainer's eye. |
| `workshop:test-evidence/plan114-B3-P111-NW-UNREAD-CHOICES.json` | `09f81fb38ab9` | PASS: exact words, both scripts, no raw brackets |
| `workshop:test-evidence/plan114-B3-P111-PARTIAL-STRAY-MARK.json` | `09f81fb38ab9` | PASS: no star. With spaced pieces, both cases end exactly as expected on the screen and in the chat file (d, e). Known raw text: it ended "**Mothwing Cl" and " **".; FAIL: a lost word with the shipped scripts (a, b, c). The last few letters that had arrived are missing when the AI goes silent and the person presses Stop. A separate fault, not the stray star. |
| `workshop:test-evidence/plan114-B3-P114-SA.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B3-PLACE-CHAT-TOOL-BUSY.json` | `09f81fb38ab9` | PASS: 10 of 10 rounds lost nothing. 8 were placed and removed, 2 were refused by the tool itself and left nothing behind (round 2 "the list changed twice", round 8 see below). |
| `workshop:test-evidence/plan114-B3-PULL-STAND-IN.json` | `09f81fb38ab9` | PASS: ollama pull over SSH talks to the stand-in and hangs at 40 percent; FAIL as written: a made-up name typed in the plugin never starts, because the plugin asks Ollama's own library about the name first. This is the plugin working as built, not a fault.; PASS with a real name: the bar shows, stays as long as wanted, and Cancel works, with nothing downloaded. Usable for the owed "Cancel on the download bar" check. |
| `workshop:test-evidence/plan114-B46-BACK.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B46-CHATS-MENU.json` | `09f81fb38ab9` | PASS: New chat; PASS: unread dot; PASS: Sum up (grey and working); PASS: Save to Desktop; PASS: Delete chat (extra) |
| `workshop:test-evidence/plan114-B46-COMMUNITY-COPY.json` | `09f81fb38ab9` | PASS: tagged in the list; PASS: not asked at "Open source only"; PASS: asked at the middle level |
| `workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json` | `09f81fb38ab9` | PASS: P107-D2-LIBRARY-REMOVE-01 (try 2); PASS: CANCEL1118-LIB-REMOVE second press opens no box |
| `workshop:test-evidence/plan114-B46-MODEL-DATE.json` | `09f81fb38ab9` | COULD NOT RUN: the date is not shown on any screen. In the code it only sorts the list (pullModelCatalog.ts line 433), where it is set to 2025-08. |
| `workshop:test-evidence/plan114-B46-NOTES-LIST.json` | `09f81fb38ab9` | PASS: both notes, down and up |
| `workshop:test-evidence/plan114-B46-REDUCE-MOTION.json` | `09f81fb38ab9` | FAIL: on each tab change the page still slides and fades for a third of a second; PASS: nothing is cut off |
| `workshop:test-evidence/plan114-B46-SESSION-WALK.json` | `09f81fb38ab9` | PASS: 12 presses |
| `workshop:test-evidence/plan114-B46-STARTER-BOX.json` | `09f81fb38ab9` | PASS: downloads on; PASS: downloads off |
| `workshop:test-evidence/plan114-B5-BACK.json` | `09f81fb38ab9` | PASS |
| `workshop:test-evidence/plan114-B5-HADES-UNNAMED-STREAM-01.json` | `09f81fb38ab9` | COULD NOT RUN: the maintainer was playing on the PC with the same account. Continue would have ended that session. The session owner will plan the three questions for later. |
| `workshop:test-evidence/plan114-B5-STRAT-SPOIL-NAME-01.json` | `09f81fb38ab9` | PASS: both live answers, the first one opened again, and after leaving the chat and returning; PASS: control, "Spoiler hidden until complete" while writing, then the shut cover "Spoiler - tap to show"; the sentence was never on screen |
| `workshop:test-evidence/plan114-B5-V3-CANCEL-ON-THE-BAR.json` | `09f81fb38ab9` | PASS: Cancel with a note open; PASS: Cancel after Quick Access was closed and opened again; PASS: Search with a word that matches nothing (extra, the row still owed it) |
| `workshop:test-evidence/plan114-B7-ACCENT.json` | test build `4bb2e160bc73` | UNCLEAR. The Normal and Large halves match. The third case could not be set up as written. |
| `workshop:test-evidence/plan114-B7-BACK-7D.json` | test build `4bb2e160bc73` | PASS. Settings the same, plugin on Main in chat 1 of 9, one test question added to the test chat. |
| `workshop:test-evidence/plan114-B7-BACK.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-CHATS.json` | test build `e2ba2a0b8c02` | PASS: the words are whole at both sizes, A opens the save box and B returns to the chat's name |
| `workshop:test-evidence/plan114-B7-DETAILS-LOST.json` | test build `d2960bb6c419` | FAIL for the Session panel, twice from a clean start. PASS for notes line, chips rows and the KB search panel, with one extra press on KB search |
| `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-DOCK-REAL.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-DOWN-WHOLE.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-FIRST-OPEN.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-FIRST-UP.json` | test build `d2960bb6c419` | FAIL for the lost-focus half (LEFT to Retry is dead, twice from a clean start). PASS for the rest |
| `workshop:test-evidence/plan114-B7-KEYBOARD-OTHER.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json` | test build `d2960bb6c419` | PASS. The panel ends at 567.4, 1.4 more than the page, nothing is cut |
| `workshop:test-evidence/plan114-B7-LARGE.json` | test build `e2ba2a0b8c02` | UNCLEAR: two places look cut at Large (Search word chips, the Test connection button); the rest is whole |
| `workshop:test-evidence/plan114-B7-LP-KB-SEARCH.json` | test build `4bb2e160bc73` | PASS. 3 of 3, one Down moves it to the gemma4 row. |
| `workshop:test-evidence/plan114-B7-LP-LOST.json` | test build `4bb2e160bc73` | FAIL. The Session panel half passes. One stop of the walk is not met: the underlined word in the answer is skipped both ways while the page focus is lost. |
| `workshop:test-evidence/plan114-B7-LP-NORMAL.json` | test build `4bb2e160bc73` | PASS. Every up and down stop matches the old build, shut, open and in the Session panel with Rename showing. Left and Right: the recorded ones match, the others have no old record to compare. |
| `workshop:test-evidence/plan114-B7-LP-RETRY.json` | test build `4bb2e160bc73` | PASS. Four presses, four moves in the expected order. |
| `workshop:test-evidence/plan114-B7-LW-WORD-2.json` | test build `a24f75596f0b` | UNCLEAR: stops, ring, A and B PASS in both states; the page jump on reaching the last word from below is for the owner to judge. |
| `workshop:test-evidence/plan114-B7-LW-WORD.json` | test build `a24f75596f0b` | UNCLEAR: the normal-focus half matches. Lost focus, the long two-part answer and the notes-box word were not run (usage limit). |
| `workshop:test-evidence/plan114-B7-MENU-BACK.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-NORMAL-WALKS.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-NUMBER-1.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-NUMBER-21.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-PAPERCLIP.json` | test build `e2ba2a0b8c02` | PASS: faded rows with a bright highlight with the permission off; after a screenshot the menu opens with the highlight on a usable row |
| `workshop:test-evidence/plan114-B7-PICKER-END.json` | test build `e2ba2a0b8c02` | PASS: the ring round the last picture is whole |
| `workshop:test-evidence/plan114-B7-QUESTION-TOP.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-REFUSED.json` | test build `e2ba2a0b8c02` | PASS: the line stayed after Cancel and 10 seconds, and was gone once downloads were on again |
| `workshop:test-evidence/plan114-B7-RENAME-MEASURE.json` | test build `a24f75596f0b` | UNCLEAR: measured; none of the four ends on the chat name, all four end on the tab heading and the return was not claimed. |
| `workshop:test-evidence/plan114-B7-RW-BOX.json` | test build `a24f75596f0b` | PASS: all as expected. |
| `workshop:test-evidence/plan114-B7-RW-RING.json` | test build `a24f75596f0b` | PASS: highlight on the question box in both cases, no keyboard. |
| `workshop:test-evidence/plan114-B7-RW-SESSION.json` | test build `a24f75596f0b` | PASS: 78 both times. |
| `workshop:test-evidence/plan114-B7-SLIDER-END.json` | test build `e2ba2a0b8c02` | PASS: inside the card at both ends on all three sliders at Normal and Large |
| `workshop:test-evidence/plan114-B7-STAR.json` | test build `e2ba2a0b8c02` | PASS: each of the three words showed, and A on the star saved nothing |
| `workshop:test-evidence/plan114-B7-STOP-ARROW.json` | test build `d2960bb6c419` | PASS. Possible new bug: the words typed in the box are lost |
| `workshop:test-evidence/plan114-B7-STOP-DETAILS.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-STOPPED.json` | test build `d2960bb6c419` | PASS |
| `workshop:test-evidence/plan114-B7-TEST-WORDS.json` | test build `e2ba2a0b8c02` | PASS: says it could not reach Ollama, never that anything was started |

## Every Deck row of 24 December (blocks 7B2, 7E, 7F, 7G and FU-CLOSE-ALL)

One line for each evidence file, with its own verdict word for word and the build it ran on. All on the outside monitor. An older
FAIL that was fixed and passed later the same day is left as it was: see HS-WORDS-LOST-2 (the page) and FU-CLOSE-ALL (Close all).

| Row | File | Build | Verdict |
|-----|------|-------|---------|
| LP-RETRY | `workshop:test-evidence/plan114-B7-LP-RETRY.json` | `4bb2e160bc73` | PASS. Four presses, four moves in the expected order. |
| LP-KB-SEARCH | `workshop:test-evidence/plan114-B7-LP-KB-SEARCH.json` | `4bb2e160bc73` | PASS. 3 of 3, one Down moves it to the gemma4 row. |
| LW-WORD-2 | `workshop:test-evidence/plan114-B7-LW-WORD-2.json` | `a24f75596f0b` | UNCLEAR: stops, ring, A and B PASS in both states; the page jump on reaching the last word from below is for the owner to judge. |
| RW-BOX | `workshop:test-evidence/plan114-B7-RW-BOX.json` | `a24f75596f0b` | PASS: all as expected. |
| RW-RING | `workshop:test-evidence/plan114-B7-RW-RING.json` | `a24f75596f0b` | PASS: highlight on the question box in both cases, no keyboard. |
| RW-SESSION | `workshop:test-evidence/plan114-B7-RW-SESSION.json` | `a24f75596f0b` | PASS: 78 both times. |
| RENAME-MEASURE | `workshop:test-evidence/plan114-B7-RENAME-MEASURE.json` | `a24f75596f0b` | UNCLEAR: measured; none of the four ends on the chat name, all four end on the tab heading and the return was not claimed. |
| NO-ANSWER-BOX | `workshop:test-evidence/plan114-B7-NO-ANSWER-BOX.json` | `a24f75596f0b` | PASS: measured. To note: with the Deck AI silent the box ends up saying no AI model is installed and offers the starter set, although models are installed. |
| THERMAL | `workshop:test-evidence/plan114-B7-THERMAL.json` | `a24f75596f0b` | PASS. |
| COVER-LATE | `workshop:test-evidence/plan114-B7-COVER-LATE.json` | `a24f75596f0b` | PASS: 10 of 10. |
| WORDS | `workshop:test-evidence/plan114-B7-WORDS.json` | `a24f75596f0b` | PASS: the changed words read as picked. The words lost on a cut in the first piece are noted for the owner. |
| NOTES-TOP | `workshop:test-evidence/plan114-B7-NOTES-TOP.json` | `a24f75596f0b` | PASS: 5 of 5. |
| SEARCH-TWO | `workshop:test-evidence/plan114-B7-SEARCH-TWO.json` | `a24f75596f0b` | PASS. This also covers the missing half of P113-SEARCH-WORD-TWICE. |
| AH-HINT | `workshop:test-evidence/plan114-B7E-AH-HINT.json` | `2807ca49a886` | PASS: layout, sizes and no jump as described. |
| LT-WORDS | `workshop:test-evidence/plan114-B7E-LT-WORDS.json` | `2807ca49a886` | PASS for the words. |
| LW2-NO-JUMP | `workshop:test-evidence/plan114-B7E-LW2-NO-JUMP.json` | `2807ca49a886` | PASS: no page move onto the last word in both states, same stops, covered words not stops while shut. |
| MW-PASSED | `workshop:test-evidence/plan114-B7E-MW-PASSED.json` | `2807ca49a886` | PASS: all three. |
| MW-PINNED | `workshop:test-evidence/plan114-B7E-MW-PINNED.json` | `2807ca49a886` | PASS: words match the drawing; list cleared. |
| RW2-RENAME | `workshop:test-evidence/plan114-B7E-RW2-RENAME.json` | `2807ca49a886` | UNCLEAR: normal focus passes; lost focus could not be run. |
| SU-LINE | `workshop:test-evidence/plan114-B7E-SU-LINE.json` | `2807ca49a886` | PASS: as picked, line and note below the visible part after a long answer; all other halves as expected. |
| ACH-LIST | `workshop:test-evidence/plan114-B7E-ACH-LIST.json` | `2807ca49a886` | PASS: Steam gives a plugin the list (measured, online). |
| CM-MENU-LOST | `workshop:test-evidence/plan114-B7F-CM-MENU-LOST.json` | `12ed9a046bbb` | PASS: Down works in the Chats menu with lost page focus, same stops as with focus, every row whole, all four Rename exits end on the chat name. |
| CM-RETURN-TIME | `workshop:test-evidence/plan114-B7F-CM-RETURN-TIME.json` | `12ed9a046bbb` | PASS: all twelve runs end on the name in 1648 to 1886 ms; every case median is below its earlier time by 130 to 350 ms (one B-on-field run was 17 ms over its earlier one). Never pulled back after an own press. |
| CW-EARLY-CUT | `workshop:test-evidence/plan114-B7F-CW-EARLY-CUT.json` | `12ed9a046bbb` | PASS: words kept, the line and the pop-up shown, still there after a chat change, and also when the cut came right after the first piece. |
| NB-PC | `workshop:test-evidence/plan114-B7F-NB-PC.json` | `12ed9a046bbb` | FAIL: with the Deck AI silent the PC half says "RPC timeout after 13000ms: test_ollama_connection" instead of the plain "Could not reach Ollama" sentence. |
| NB-SILENT | `workshop:test-evidence/plan114-B7F-NB-SILENT.json` | `12ed9a046bbb` | PASS: every part matched, at Normal and Large. |
| NB-UNKNOWN | `workshop:test-evidence/plan114-B7F-NB-UNKNOWN.json` | `12ed9a046bbb` | PASS: every part matched. |
| NB-UNKNOWN-2 | `workshop:test-evidence/plan114-B7F-NB-UNKNOWN-2.json` | `12ed9a046bbb` | UNCLEAR: the AI models box has no "Tier" anywhere, but a suggested question under the chat still reads "...model policy tiers". |
| RC-CLEAR-RING | `workshop:test-evidence/plan114-B7F-RC-CLEAR-RING.json` | `12ed9a046bbb` | PASS (highlight and empty list): normal and lost focus, every run. |
| RC-CLEAR-ERRORS | `workshop:test-evidence/plan114-B7F-RC-CLEAR-ERRORS.json` | `12ed9a046bbb` | PASS: normal and lost focus, ring on Jump to Steam Input, "No errors captured.", Steam Input stayed shut. |
| AM-MODELS-LOST | `workshop:test-evidence/plan114-B7G-AM-MODELS-LOST.json` | `6e6dac435da7` | PASS |
| CA-OLD-RESULT | `workshop:test-evidence/plan114-B7G-CA-OLD-RESULT.json` | `6e6dac435da7` | PASS: the old result goes as soon as the address differs, both ways, and no stale result came back after reopening. |
| HS-WORDS-LOST | `workshop:test-evidence/plan114-B7G-HS-WORDS-LOST.json` | `3a6b4bdeafe5` | FAIL for the page movement. Words half: PASS on Ollama and Settings, not walked elsewhere. |
| HS-JUMP | `workshop:test-evidence/plan114-B7G-HS-JUMP.json` | `3a6b4bdeafe5` | FAIL: with lost page focus the page moves twice and back in this one press. |
| HS-JUMP-SETTINGS | `workshop:test-evidence/plan114-B7G-HS-JUMP-SETTINGS.json` | `3a6b4bdeafe5` | FAIL: with lost page focus the page moves, goes back and slides. |
| HS-WORDS-LOST-2 | `workshop:test-evidence/plan114-B7G-HS-WORDS-LOST-2.json` | `6e6dac435da7` | PASS |
| LR-CHOICES-LOST | `workshop:test-evidence/plan114-B7G-LR-CHOICES-LOST.json` | `6e6dac435da7` | PASS |
| LR-CHOICES-LOST-try2 | `workshop:test-evidence/plan114-B7G-LR-CHOICES-LOST-try2.json` | `6e6dac435da7` | PASS |
| LR-COVER-UP-LOST | `workshop:test-evidence/plan114-B7G-LR-COVER-UP-LOST.json` | `6e6dac435da7` | PASS: both cases. |
| LR-MARK-TIME | `workshop:test-evidence/plan114-B7G-LR-MARK-TIME.json` | `6e6dac435da7` | PASS: measured (no verdict asked). The mark arrives about 17 ms after the focus change on the cover, within the same frame. |
| FLOAT-UP-LOST | `workshop:test-evidence/plan114-B7G-FLOAT-UP-LOST.json` | `3a6b4bdeafe5` | FAIL: with lost page focus Up from "Close all" lands on the last section line instead of the last row, on all three tabs. |
| FU-CLOSE-ALL | `workshop:test-evidence/plan114-B7H-FU-CLOSE-ALL.json` | `e946aaea47a7` | PASS: with lost focus Up from "Close all" now lands on the last row on all three tabs, and on the section line when it is closed. Both Clear buttons are met. |

## Every Deck row of blocks G, 7H, 7I, 7J and 6B (24 December)

FU-CLOSE-ALL, the one row of block 7H, is in the table above. All on the outside monitor.

| Row | File | Build | Result |
|-----|------|-------|--------|
| ACH-LIST | `workshop:test-evidence/plan114-BG-ACH-LIST.json` | `e946aaea47a7` | PASS: Steam gives the list offline, 63 entries. |
| BACK | `workshop:test-evidence/plan114-BG-BACK.json` | `e946aaea47a7` | PASS. |
| FREE-PLAY | `workshop:test-evidence/plan114-BG-FREE-PLAY.json` | `e946aaea47a7` | PASS: nothing lost, nothing dead. |
| HADES-UNNAMED-STREAM-01 | `workshop:test-evidence/plan114-BG-HADES-UNNAMED-STREAM-01.json` | `e946aaea47a7` | FAIL for one of three, two PASS: the third answer gave the outcome away in plain view. |
| HEAVY-PICTURE-CLAIM | `workshop:test-evidence/plan114-BG-HEAVY-PICTURE-CLAIM.json` | `e946aaea47a7` | PASS for the claim: beside a heavy game the picture question does not work. "Ask anyway" dropped the picture. |
| OFFLINE | `workshop:test-evidence/plan114-BG-OFFLINE.json` | `e946aaea47a7` | PASS. |
| P105-HEADLINE-01 | `workshop:test-evidence/plan114-BG-P105-HEADLINE-01.json` | `e946aaea47a7` | Answer PASS (3 of 3). Pop-up UNCLEAR (1 of 2). |
| P107-ASK-ANYWAY-HEAVY-01, first try | `workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01.json` | `e946aaea47a7` | No freeze: PASS. Answer UNCLEAR: copied from a test answer in the same chat. |
| P107-ASK-ANYWAY-HEAVY-01, second try | `workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01-try2.json` | `e946aaea47a7` | PASS (number 24, confirmed by the auditor). The game stood at its main menu, no save loaded. |
| SCREENSHOT-GAME | `workshop:test-evidence/plan114-BG-SCREENSHOT-GAME.json` | `e946aaea47a7` | PASS. |
| STORY-BUTTONS | `workshop:test-evidence/plan114-BG-STORY-BUTTONS.json` | `e946aaea47a7` | PASS. Two new faults noted. |
| N7 | `workshop:test-evidence/plan114-B7I-N7.json` | `e1767f0294ba` | PASS: 16 of 16 runs (number 7, confirmed by the auditor). |
| N16 | `workshop:test-evidence/plan114-B7I-N16.json` | `e1767f0294ba` | PASS (number 16, confirmed by the auditor). |
| LIST-NUMBERS | `workshop:test-evidence/plan114-B7I-LIST-NUMBERS.json` | `e1767f0294ba` | PASS. |
| LAST-WORDS | `workshop:test-evidence/plan114-B7I-LAST-WORDS.json` | `e1767f0294ba` | PASS. Stop was not pressed in this run. |
| STOP-FACE | `workshop:test-evidence/plan114-B7I-STOP-FACE.json` | `e1767f0294ba` | PASS: all three halves. |
| CHATS-LIST-RING | `workshop:test-evidence/plan114-B7I-CHATS-LIST-RING.json` | `e1767f0294ba` | PASS: a clear whole ring on all ten rows. |
| NOTES-SHEET-RING | `workshop:test-evidence/plan114-B7I-NOTES-SHEET-RING.json` | `e1767f0294ba` | PASS. |
| SPY | `workshop:test-evidence/plan114-B7I-SPY.json` | `e1767f0294ba` | PASS. |
| P114-SN | `workshop:test-evidence/plan114-B7I-P114-SN.json` | `e1767f0294ba` | PASS. |
| P114-FN-SEARCH | `workshop:test-evidence/plan114-B7I-P114-FN-SEARCH.json` | `e1767f0294ba` | PASS. |
| P114-FN-PAPERCLIP | `workshop:test-evidence/plan114-B7I-P114-FN-PAPERCLIP.json` | `e1767f0294ba` | PASS. |
| WALKS | `workshop:test-evidence/plan114-B7I-WALKS.json` | `e1767f0294ba` | PASS for Main and the Ollama tab. The models box is measured only. |
| LOOK | `workshop:test-evidence/plan114-B7I-LOOK.json` | `e1767f0294ba` | PASS. |
| AA-ARROW | `workshop:test-evidence/plan114-B7J-AA-ARROW.json` | `35e537e3b6f6` | PASS. |
| AA-PICTURE-HEAVY | `workshop:test-evidence/plan114-B7J-AA-PICTURE-HEAVY.json` | `35e537e3b6f6` | PASS: the picture went both times, no freeze. |
| AA-NEXT-PICTURE | `workshop:test-evidence/plan114-B7J-AA-NEXT-PICTURE.json` | `35e537e3b6f6` | PASS: the first picture went, the second stayed in the box. |
| EC-HADES-3 | `workshop:test-evidence/plan114-B7J-EC-HADES-3.json` | `35e537e3b6f6` | PASS. The third question got another game's old answer (filed). |
| NF-NOTES-OFF | `workshop:test-evidence/plan114-B7J-NF-NOTES-OFF.json` | `35e537e3b6f6` | PASS. |
| BACK (7J) | `workshop:test-evidence/plan114-B7J-BACK.json` | `35e537e3b6f6` | PASS. |
| NEW-NOTES | `workshop:test-evidence/plan114-B6B-NEW-NOTES.json` | `35e537e3b6f6` | PASS, test library. |
| NUMBER-10 | `workshop:test-evidence/plan114-B6B-NUMBER-10.json` | `35e537e3b6f6` | PASS with limits, switch on in a test build, test library. |
| P114-GS | `workshop:test-evidence/plan114-B6B-P114-GS.json` | `35e537e3b6f6` | PASS, test library. |
| P114-YS | `workshop:test-evidence/plan114-B6B-P114-YS.json` | `35e537e3b6f6` | PASS, test library. P114-YS2 could not run. |
| PN-MARKS | `workshop:test-evidence/plan114-B6B-PN-MARKS.json` | `35e537e3b6f6` | PASS for the list. On screen beside a game COULD NOT RUN. |
| RING-AFTER-REMOVE | `workshop:test-evidence/plan114-B6B-RING-AFTER-REMOVE.json` | `35e537e3b6f6` | PASS, with and without the panel's focus. |

**The 26 hard checks** ([the list](planning/assets/114-second-opinion-26-checks.md)): all settled on 24 December. 23 passed
(1 to 11, 13, 15 to 17, 19 to 26) and 3 closed (12, 14, 18). Number 10 passed last, confirmed by the auditor
(`workshop:test-evidence/plan114-B6B-NUMBER-10.json`), with limits: one clean chat, one mod, one of nine names left out, test library, and the
switch is off in what has landed.
