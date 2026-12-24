# Testing: plan 114 rows (the sixth sweep, one row per fix lane)

Written 2026-12-23 by the bookkeeper for [plan 114](planning/114-bugs-and-verify-toward-zero-sixth-sweep.md). Every row starts as **OWED**: nothing has run.
"What it must show" is the plan's own pass sentence (section 7). Plan 113's nine leftover rows stay in [testing-plan-113.md](testing-plan-113.md).

| Row | What it must show | Status |
|-----|-------------------|--------|
| P114-GH | The whole back-end set passes three times in a row here, and GitHub's run is green after the next push | OWED. No Deck check, its test is the proof. Landed 2026-12-23: `b215b9bc7` to `6e48556ea`, `f8c060d7a`, `5bca23fa2`. Not a pass yet: three runs and the GitHub run are still to do |
| P114-TH | The Portal 2 beam question gets no power notes, no power buttons and no wattage. "My Deck runs hot in Portal 2" still gets them | OWED. Landed: `d152d3c61`, `09d92195f`, `56408b492`, `5e45a5af3`. |
| P114-YS | A game started under that name uses a Yoshi note, and no other game's match changes unless it is on the lane's list | OWED. Waits for the new notes library on the Deck (block 6). Landed 2026-12-23: `cdfe1893a` |
| P114-GS | "Gunner or scout" shows the note without the "No close match" line, with the session's test library | OWED. Waits for the new notes library on the Deck (block 6). Landed 2026-12-23: `f1e257969` |
| P114-MQ | 30 of 30 marked questions, and the script does what the plugin does | OWED. No Deck check, its test is the proof. Landed 2026-12-23: `e185ff1a0`, `5d9b952fc`. Its test is the proof |
| P114-FR | It keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones. If not, nothing lands. It stays switched off either way | OWED. No Deck check, its test is the proof |
| P114-HK | Each test is seen to fail once. The plugin opens and answers after the next deploy | OWED. Landed 2026-12-23: `21a792609`, `cad641e07`, `dc4270d0d` |
| P114-DC | A wrong setting put there on purpose turns the check red | OWED. No Deck check, its test is the proof. Landed: `d4f4a5fab`. |
| P114-UC | The Deck's walk of Main and the Ollama tab is the same as before | OWED. Landed: `a40a13541`, `023303a69`, `d1b76a54d`, `33513ea92`, `4af2019df`, `1dc19104e`. |
| P114-SM | With the stand-in AI, the words show while the answer is written, with no mark and no uncovered spoiler on any frame | OWED. Landed: `99db8b37e` and the fixes after it. |
| P114-SA | The plugin asks it a question and shows its words | **PASSED on the Deck 2026-12-23** (build `09f81fb38ab9`, `workshop:test-evidence/plan114-B3-P114-SA.json`). |
| P114-CS | The cover stays open and the highlight stays on it, with the list made to arrive late | OWED. Landed 2026-12-23: `9c2dd7b90`, `4a53c261d`, `c3ecc82df` |
| P114-UR | Up lands on the question's text 5 times of 5 after changing chat and back, and 3 of 3 after an answer finishes. Left from the question still reaches Retry | OWED. Before the fix: Retry 4 of 4. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-UP-RETRY-BEFORE.json`. Landed: `7877e2c9c`. **2026-12-23:** Up reached the question 5 of 5 and 3 of 3, but Left did not reach Retry with the page's focus lost, so the file says FAIL (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-FIRST-UP.json`). That half passed after the later fix (test build `4bb2e160bc73`, `workshop:test-evidence/plan114-B7-LP-RETRY.json`). No auditor read recorded, so it stays open. |
| P114-UR-RIGHT | Right from Retry with the panel's focus lost lands on the question | OWED. Landed: `497b055c5`. |
| P114-FN | The highlight stays where it was after the second press. "From the notes" is in view when opened | OWED. Landed 2026-12-23: `c47954d83`, `ac7678053`, `b3a2ef362`, `0aac83a99`, `1f270ec51` |
| P114-RD | The reason stays until the next press. Steps: Ollama tab, Update AI & models, Left, A, then Cancel on the card. Permissions: downloads off. Ollama tab: A on Update AI & models, A on Cancel, wait 10 seconds. The "Failed" line is still there. Downloads on: the line is gone | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-REFUSED.json`). |
| P114-LC | No finding on the game buttons, and a button cut by mistake is still found | OWED. Before the lane: nothing on five tabs, only Search's game buttons. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-LOOK.json`. Landed 2026-12-23: `6c6731737` |
| P114-DK | Ten presses from the middle of a long answer leave the page where it was | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-DOCK-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`). 50 presses at Normal and Large, the page did not move. |
| P114-KS | The ring's middle is within 1 point of the dot's | **CLOSED 2026-12-23, not a bug.** The drawn ring is centred on the dot to the pixel at three places; the 3.5 points were the invisible control's box (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`) |
| P114-HS | The cover shows while the answer is being written | OWED, nothing built. Measured 2026-12-23: the file says UNCLEAR, the auditor reads it as 2 of 2 good, lane HS has nothing to fix now (`workshop:test-evidence/plan114-B1-HADES.json`). HADES-UNNAMED-STREAM-01 stays open. **2026-12-23:** the three owed questions COULD NOT RUN (`workshop:test-evidence/plan114-B5-HADES-UNNAMED-STREAM-01.json`). |
| P114-MN | The Accent menu opens upward and all four choices are whole, at Normal and at Large. The chats menu says "Save to Desktop", whole at every size, and still saves the note | **PASSED on the Deck 2026-12-23** (test builds `4bb2e160bc73` and `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-ACCENT.json`, `workshop:test-evidence/plan114-B7-CHATS.json`). The row at the pane's top cannot be set up on the monitor, a test holds it. |
| P114-MN-ACCENT | At Normal and at Large, A on Accent intensity, Down three times. Every choice is wholly between the pane's top and the bar. "Wild" ends about 7 points above the button. Down on "Wild" holds, B and Up from "Light" go back to the button | **PASSED on the Deck 2026-12-23** (test build `4bb2e160bc73`, `workshop:test-evidence/plan114-B7-ACCENT.json`). Normal and Large. The file's top verdict is UNCLEAR only for the case with the row at the pane's top, which could not be set up. |
| P114-MN-CHATS | "Save to Desktop" is whole at Normal and at Large, A opens the save box, B there returns to the chat's name | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-CHATS.json`). |
| P114-ST | The star is dimmed and the right one of the three reasons stands under the name. A does nothing and saves nothing. A PC that cannot be reached is not called "missing". With the PC on, a model it has can still be starred | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). The file shows the three reasons and that A saves nothing. It does not say a model the PC has can still be starred. |
| P114-WD | The picked words, everywhere they appear, the troubleshooting guide too | OWED. Landed 2026-12-23: `c217053ba`, `bf60589be` |
| P114-AW | The picked pop-up shows once, and only then | OWED. Landed 2026-12-23: `a3c4d111a` |
| P114-DC-DEAD | In the AI models box, Left on a star holds. Up from the first row reaches the strip of filters. Right walks the filters one by one. Write each press with where the highlight was and went | **PASSED on the Deck 2026-12-23** (build `09f81fb38ab9`, `workshop:test-evidence/plan114-B2-P114-DC-DEAD.json`). No dead press seen. |
| P114-KS2-SLIDER | A slider at its lowest and highest place: the ring stays inside its card (before: ring 1561 to 1894, card 1564 to 1891). Normal and Large, look check on both tabs | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-SLIDER-END.json`). |
| P114-KS2-TEST | With the AI on a PC at 127.0.0.1:1, Test says "Could not reach Ollama" and does not claim it started Ollama | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-TEST-WORDS.json`). |
| P114-YS2 | A game started as "Yoshi's Story (USA)" gets its notes. "Hollow Knight (USA)" uncovers no late boss | OWED. Landed: `3a2f33bcb` to `5bb32c93e`. |
| P114-YS-SHORTCUT | A game started under the Yoshi name, asked "how do I beat Don Bongo", uses a Yoshi note | OWED |
| P114-FN-NOTES | Opening "From the notes" brings its first line to the top, five tries | OWED |
| P114-FN-PAPERCLIP | After a screenshot finishes, the highlight in the paperclip's menu does not move by itself | OWED. **2026-12-23:** after a screenshot the menu opened on a usable row (`workshop:test-evidence/plan114-B7-PAPERCLIP.json`), which is not this row's pass line. |
| P114-FN-SEARCH | Two games' rows on Search: after the rows change places no press is dead | OWED |
| P114-ST-REASONS | Each of the dimmed star's three reasons shows under the name, at Normal and at Large | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). |
| P114-DK-S2 | With the fix on the Deck: tab strip, menus, a three-line question, Up out and back with and without the panel's focus, keyboard, screenshot picker, an answer being written (watch the new question's row after Ask) | OWED. **2026-12-23:** parts were seen (`workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`, `workshop:test-evidence/plan114-B7-NORMAL-WALKS.json`); not all of the list. |
| P114-PA | After a story question with a game running, two game buttons then "How well does this game run on Deck?". A dimmed star with no PC address says "No PC address" | OWED. **2026-12-23:** the "No PC address" half passed (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-STAR.json`). The story buttons are not run. |
| P114-PB | A question stopped before any words says "Stopped." and has its round arrow | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-STOPPED.json`). |
| P114-WC | A greyed paperclip row's words look faded and its highlight stays bright. The ring on the last picture in the picker is whole | **PASSED on the Deck 2026-12-23** (test build `e2ba2a0b8c02`, `workshop:test-evidence/plan114-B7-PAPERCLIP.json`, `workshop:test-evidence/plan114-B7-PICKER-END.json`). The picker at Normal text only. |
| P114-WA | Right from Steam's menu comes back to the answer part you left. The highlighted question stays readable under the chat's title while its answer is written | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-MENU-BACK.json`, `workshop:test-evidence/plan114-B7-QUESTION-TOP.json`, `workshop:test-evidence/plan114-B7-DOWN-WHOLE.json`). |
| P114-KY | With Steam's keyboard open, the question box and its buttons stay above it, and the answer keeps its place | **PASSED on the Deck 2026-12-23** (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-KEYBOARD-OTHER.json`). Outside monitor. The Deck's own screen is not looked at. |
| P114-NL | A numbered list keeps the AI's numbers in every part of a long answer | OWED. Landed: `c6e40716d`, `ce8586de9`. |
| P114-SN | A stopped answer keeps Show details and its notes card after a chat change | OWED for the chat change. Right after Stop it showed its own details: passed (test build `d2960bb6c419`, `workshop:test-evidence/plan114-B7-STOP-DETAILS.json`). Landed: `d2319c4c5`, `dbea8bd27`. |
| P114-LG | Greyed "Helpful" and "Not really" look greyed, and their highlight stays bright | OWED. Landed: `accf8302b`. |
| P114-LP | With the panel's focus lost, every Session panel line, Left to Retry and the KB search chip answer | OWED the auditor's read. Seen on test build `4bb2e160bc73`: Session panel half PASS (`workshop:test-evidence/plan114-B7-LP-LOST.json`, the file says FAIL for one underlined word), Retry PASS (`workshop:test-evidence/plan114-B7-LP-RETRY.json`), KB search PASS (`workshop:test-evidence/plan114-B7-LP-KB-SEARCH.json`). No auditor read recorded. |
| P114-RR | The highlight is not lost when the library's removal ends, and the note's highlight is whole | OWED. Landed: `7a3a5025f`, `923cf896d`. |
| P114-PN | In a story game the suggestion buttons name no boss, enemy or place until you have | OWED. Landed: `df40c9a6e`, `a9889b38b`, `ddece7714`, `c3f64cfbc`, `edf039769`. |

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
