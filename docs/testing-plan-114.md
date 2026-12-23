# Testing: plan 114 rows (the sixth sweep, one row per fix lane)

Written 2026-12-23 by the bookkeeper for [plan 114](planning/114-bugs-and-verify-toward-zero-sixth-sweep.md). Every row starts as **OWED**: nothing has run.
"What it must show" is the plan's own pass sentence (section 7). Plan 113's nine leftover rows stay in [testing-plan-113.md](testing-plan-113.md).

| Row | What it must show | Status |
|-----|-------------------|--------|
| P114-GH | The whole back-end set passes three times in a row here, and GitHub's run is green after the next push | OWED. No Deck check, its test is the proof |
| P114-TH | The Portal 2 beam question gets no power notes, no power buttons and no wattage. "My Deck runs hot in Portal 2" still gets them | OWED |
| P114-YS | A game started under that name uses a Yoshi note, and no other game's match changes unless it is on the lane's list | OWED. Waits for the new notes library on the Deck (block 6) |
| P114-GS | "Gunner or scout" shows the note without the "No close match" line, with the session's test library | OWED. Waits for the new notes library on the Deck (block 6) |
| P114-MQ | 30 of 30 marked questions, and the script does what the plugin does | OWED. No Deck check, its test is the proof |
| P114-FR | It keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones. If not, nothing lands. It stays switched off either way | OWED. No Deck check, its test is the proof |
| P114-HK | Each test is seen to fail once. The plugin opens and answers after the next deploy | OWED |
| P114-DC | A wrong setting put there on purpose turns the check red | OWED. No Deck check, its test is the proof |
| P114-UC | The Deck's walk of Main and the Ollama tab is the same as before | OWED |
| P114-SM | With the stand-in AI, the words show while the answer is written, with no mark and no uncovered spoiler on any frame | OWED |
| P114-SA | The plugin asks it a question and shows its words | OWED |
| P114-CS | The cover stays open and the highlight stays on it, with the list made to arrive late | OWED |
| P114-UR | Up lands on the question's text 5 times of 5 after changing chat and back, and 3 of 3 after an answer finishes. Left from the question still reaches Retry | OWED. Before the fix: Retry 4 of 4. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-UP-RETRY-BEFORE.json` |
| P114-UR-RIGHT | Right from Retry with the panel's focus lost lands on the question | OWED |
| P114-FN | The highlight stays where it was after the second press. "From the notes" is in view when opened | OWED |
| P114-RD | The reason stays until the next press. Steps: Ollama tab, Update AI & models, Left, A, then Cancel on the card. Permissions: downloads off. Ollama tab: A on Update AI & models, A on Cancel, wait 10 seconds. The "Failed" line is still there. Downloads on: the line is gone | OWED |
| P114-LC | No finding on the game buttons, and a button cut by mistake is still found | OWED. Before the lane: nothing on five tabs, only Search's game buttons. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-LOOK.json` |
| P114-DK | Ten presses from the middle of a long answer leave the page where it was | OWED. Before the fix: 72 points a press, and 321 more onto the mic. Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-DOCK.json` |
| P114-KS | The ring's middle is within 1 point of the dot's | **CLOSED 2026-12-23, not a bug.** The drawn ring is centred on the dot to the pixel at three places; the 3.5 points were the invisible control's box (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`) |
| P114-HS | The cover shows while the answer is being written | OWED |
| P114-MN | The Accent menu opens upward and all four choices are whole, at Normal and at Large. The chats menu says "Save to Desktop", whole at every size, and still saves the note | OWED. Before the fix: Outside monitor, build `09f81fb38ab9`, `workshop:test-evidence/plan114-B1-ACCENT-BEFORE.json`, `workshop:test-evidence/plan114-B1-CHATS-BEFORE.json` |
| P114-MN-ACCENT | At Normal and at Large, A on Accent intensity, Down three times. Every choice is wholly between the pane's top and the bar. "Wild" ends about 7 points above the button. Down on "Wild" holds, B and Up from "Light" go back to the button | OWED |
| P114-MN-CHATS | "Save to Desktop" is whole at Normal and at Large, A opens the save box, B there returns to the chat's name | OWED |
| P114-ST | The star is dimmed and the right one of the three reasons stands under the name. A does nothing and saves nothing. A PC that cannot be reached is not called "missing". With the PC on, a model it has can still be starred | OWED |
| P114-WD | The picked words, everywhere they appear, the troubleshooting guide too | OWED |
| P114-AW | The picked pop-up shows once, and only then | OWED |
