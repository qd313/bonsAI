# Testing: plan 114 rows (the sixth sweep, one row per fix lane)

Written 2026-12-23 by the bookkeeper for [plan 114](planning/114-bugs-and-verify-toward-zero-sixth-sweep.md). Every row starts as **OWED**: nothing has run.
"What it must show" is the plan's own pass sentence (section 7). Plan 113's nine leftover rows stay in [testing-plan-113.md](testing-plan-113.md).

| Row | What it must show | Status |
|-----|-------------------|--------|
| P114-GH | The whole back-end set passes three times in a row here, and GitHub's run is green after the next push | OWED. No Deck check, its test is the proof. Landed 2026-12-23: `b215b9bc7` to `6e48556ea`, `f8c060d7a`, `5bca23fa2`. Not a pass yet: three runs and the GitHub run are still to do |
| P114-TH | The Portal 2 beam question gets no power notes, no power buttons and no wattage. "My Deck runs hot in Portal 2" still gets them | OWED |
| P114-YS | A game started under that name uses a Yoshi note, and no other game's match changes unless it is on the lane's list | OWED. Waits for the new notes library on the Deck (block 6). Landed 2026-12-23: `cdfe1893a` |
| P114-GS | "Gunner or scout" shows the note without the "No close match" line, with the session's test library | OWED. Waits for the new notes library on the Deck (block 6). Landed 2026-12-23: `f1e257969` |
| P114-MQ | 30 of 30 marked questions, and the script does what the plugin does | OWED. No Deck check, its test is the proof. Landed 2026-12-23: `e185ff1a0`, `5d9b952fc`. Its test is the proof |
| P114-FR | It keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones. If not, nothing lands. It stays switched off either way | OWED. No Deck check, its test is the proof |
| P114-HK | Each test is seen to fail once. The plugin opens and answers after the next deploy | OWED. Landed 2026-12-23: `21a792609`, `cad641e07`, `dc4270d0d` |
| P114-DC | A wrong setting put there on purpose turns the check red | OWED. No Deck check, its test is the proof |
| P114-UC | The Deck's walk of Main and the Ollama tab is the same as before | OWED |
| P114-SM | With the stand-in AI, the words show while the answer is written, with no mark and no uncovered spoiler on any frame | OWED |
| P114-SA | The plugin asks it a question and shows its words | OWED. Landed 2026-12-23: `0e35d33b9`, `7178abd60` |
| P114-CS | The cover stays open and the highlight stays on it, with the list made to arrive late | OWED. Landed 2026-12-23: `9c2dd7b90`, `4a53c261d`, `c3ecc82df` |
| P114-UR | Up lands on the question's text 5 times of 5 after changing chat and back, and 3 of 3 after an answer finishes. Left from the question still reaches Retry | OWED. Before the fix: Retry 4 of 4. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-UP-RETRY-BEFORE.json` |
| P114-UR-RIGHT | Right from Retry with the panel's focus lost lands on the question | OWED |
| P114-FN | The highlight stays where it was after the second press. "From the notes" is in view when opened | OWED. Landed 2026-12-23: `c47954d83`, `ac7678053`, `b3a2ef362`, `0aac83a99`, `1f270ec51` |
| P114-RD | The reason stays until the next press. Steps: Ollama tab, Update AI & models, Left, A, then Cancel on the card. Permissions: downloads off. Ollama tab: A on Update AI & models, A on Cancel, wait 10 seconds. The "Failed" line is still there. Downloads on: the line is gone | OWED. Landed 2026-12-23: `f8c41a562`, `2a4f28190` |
| P114-LC | No finding on the game buttons, and a button cut by mistake is still found | OWED. Before the lane: nothing on five tabs, only Search's game buttons. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-LOOK.json`. Landed 2026-12-23: `6c6731737` |
| P114-DK | Ten presses from the middle of a long answer leave the page where it was | OWED. Before the fix: 72 points a press, and 321 more onto the mic. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-DOCK.json`. A live-page trial of the built rule: FAIL as written, only its step 5 (the keyboard, the same without the style) and a small step 6; the walk in the row under the box moved 0 on 13 presses (Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B2-DOCK-PADDING.json`). A margin rule first tried moved 53 a press (`workshop:test-evidence/plan114-B1-DOCK-MARGIN.json`). The row on the real build is still owed |
| P114-KS | The ring's middle is within 1 point of the dot's | **CLOSED 2026-12-23, not a bug.** The drawn ring is centred on the dot to the pixel at three places; the 3.5 points were the invisible control's box (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`) |
| P114-HS | The cover shows while the answer is being written | OWED, nothing built. Measured 2026-12-23: the file says UNCLEAR, the auditor reads it as 2 of 2 good, lane HS has nothing to fix now (`workshop:test-evidence/plan114-B1-HADES.json`). HADES-UNNAMED-STREAM-01 stays open |
| P114-MN | The Accent menu opens upward and all four choices are whole, at Normal and at Large. The chats menu says "Save to Desktop", whole at every size, and still saves the note | OWED. Before the fix: Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-ACCENT-BEFORE.json`, `workshop:test-evidence/plan114-B1-CHATS-BEFORE.json` |
| P114-MN-ACCENT | At Normal and at Large, A on Accent intensity, Down three times. Every choice is wholly between the pane's top and the bar. "Wild" ends about 7 points above the button. Down on "Wild" holds, B and Up from "Light" go back to the button | OWED |
| P114-MN-CHATS | "Save to Desktop" is whole at Normal and at Large, A opens the save box, B there returns to the chat's name | OWED |
| P114-ST | The star is dimmed and the right one of the three reasons stands under the name. A does nothing and saves nothing. A PC that cannot be reached is not called "missing". With the PC on, a model it has can still be starred | OWED. Landed 2026-12-23: `1dddfa904` |
| P114-WD | The picked words, everywhere they appear, the troubleshooting guide too | OWED. Landed 2026-12-23: `c217053ba`, `bf60589be` |
| P114-AW | The picked pop-up shows once, and only then | OWED. Landed 2026-12-23: `a3c4d111a` |
| P114-DC-DEAD | In the AI models box, Left on a star holds. Up from the first row reaches the strip of filters. Right walks the filters one by one. Write each press with where the highlight was and went | OWED (lanes UC and DC, not landed) |
| P114-KS2-SLIDER | A slider at its lowest and highest place: the ring stays inside its card (before: ring 1561 to 1894, card 1564 to 1891). Normal and Large, look check on both tabs | OWED (lane KS2, not landed) |
| P114-KS2-TEST | With the AI on a PC at 127.0.0.1:1, Test says "Could not reach Ollama" and does not claim it started Ollama | OWED (lane KS2, not landed) |
| P114-YS2 | A game started as "Yoshi's Story (USA)" gets its notes. "Hollow Knight (USA)" uncovers no late boss | OWED (lane YS2, not landed) |
| P114-YS-SHORTCUT | A game started under the Yoshi name, asked "how do I beat Don Bongo", uses a Yoshi note | OWED |
| P114-FN-NOTES | Opening "From the notes" brings its first line to the top, five tries | OWED |
| P114-FN-PAPERCLIP | After a screenshot finishes, the highlight in the paperclip's menu does not move by itself | OWED |
| P114-FN-SEARCH | Two games' rows on Search: after the rows change places no press is dead | OWED |
| P114-ST-REASONS | Each of the dimmed star's three reasons shows under the name, at Normal and at Large | OWED |
| P114-DK-S2 | With the fix on the Deck: tab strip, menus, a three-line question, Up out and back with and without the panel's focus, keyboard, screenshot picker, an answer being written (watch the new question's row after Ask) | OWED (lane DK, not landed) |
| P114-PA | After a story question with a game running, two game buttons then "How well does this game run on Deck?". A dimmed star with no PC address says "No PC address" | OWED (lane PA, board 17 picks, not landed) |
| P114-PB | A question stopped before any words says "Stopped." and has its round arrow | OWED (lane PB, board 17 pick, not landed) |
| P114-WC | A greyed paperclip row's words look faded and its highlight stays bright. The ring on the last picture in the picker is whole | OWED (lane WC, not landed) |
| P114-WA | Right from Steam's menu comes back to the answer part you left. The highlighted question stays readable under the chat's title while its answer is written | OWED (lane WA, not landed) |
| P114-KY | With Steam's keyboard open, the question box and its buttons stay above it, and the answer keeps its place | OWED (lane KY, not landed). A trial script: FAIL, 1 and 3 do not hold, 2 only in part (Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B2-KEYBOARD.json`) |
