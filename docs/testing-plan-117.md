# Testing: plan 117 rows (the nine features and version 0.7.0, with plan 116)

Written 2026-12-24 by the bookkeeper for [plan 117](planning/117-nine-features-and-0-7-0.md), from [its Deck checks](planning/assets/117-deck-journeys.md) and the session's log. Every row started as **OWED**.
A row is **passed** only when the Deck has shown it and the evidence file is named in the row. Passing tests on the PC is not a Deck pass. Screens in the rows are from the outside monitor unless a row says otherwise.

**Test builds:** block 3 ran on the first (`ea1a44136`). Block 4, part one, ran on the second (`1b1360c50`, 24 December) and the third (`096f64791`, 25 December). The fourth (`4a00d3574`, the release candidate) has no result written here.

**Deck block 3 is finished** (first build, outside monitor). It failed on: One suggestion chip (crashed), the empty chips row height, one needless sum-up and a four-line question under Retry. The driver also saw an older answer copied for another boss. All are cured in later builds. The chips rows have since passed. The others are to be run again. The line break check is unclear.

**Deck block 4, part one,** has no failed row so far. What it showed is beside each row. Deep and the second part of an answer are taken out, so their rows are struck or rewritten.

## Block 1: readings for the builders (24 December, plan 114's eleventh test build `35e537e3b6f6`)

Readings, not checks: they had no pass line. All on the outside monitor.

| Row | What was read | Status |
|-----|---------------|--------|
| P117-B1-READY | The Deck, Steam and the PC before the start | READING TAKEN: nobody held the Deck, Steam online, no game on the Deck or the PC (`workshop:test-evidence/plan117-B1-READY.json`) |
| P117-B1-BACKUP | Backup of settings, chats and the notes library | READING TAKEN: 31 files on the Deck, 31 in the copy, all equal by fingerprint (`workshop:test-evidence/plan117-B1-BACKUP.json`) |
| P117-B1-NOW | The settings as they were | READING TAKEN: 46 settings read (`workshop:test-evidence/plan117-B1-NOW.json`) |
| P117-B1-PLACE | LB, RB in the middle of a long answer | READING TAKEN, 3 of 3 the same: the answer is drawn anew, the page went to 5717 and the highlight round the whole answer (`workshop:test-evidence/plan117-B1-PLACE.json`) |
| P117-B1-UP-BOTTOM | Up from the bottom row in the middle of a long answer | READING TAKEN: the third Up from the dragged page jumped from 2900 to 5949, three times the same (`workshop:test-evidence/plan117-B1-UP-BOTTOM.json`) |
| P117-B1-ENTER | Enter on Steam's keyboard | READING TAKEN: in bonsAI's box the keyboard stays open, 3 of 3. The box gets the highlight again 18 to 65 ms after Enter. In Steam's own search field it closes (`workshop:test-evidence/plan117-B1-ENTER.json`) |
| P117-B1-LOADING | The AI let go, then three short questions | READING TAKEN: first word after 6.1 to 6.8 s (`workshop:test-evidence/plan117-B1-LOADING.json`) |
| P117-B1-DEEP-WAITS | No game, the AI awake, ten Auto and ten Expert with thinking | READING TAKEN, means: Auto first word 3.0 s, end 8.3 s; Expert first thought 2.7 s, first word 21.9 s, end 31.3 s (`workshop:test-evidence/plan117-B1-DEEP-WAITS.json`) |
| P117-B1-BESIDE | Questions beside Deep Rock Galactic: Survivor | READING TAKEN: boss answer with the AI awake, first word 12.4 s, end 31.8 s; asleep 20.6 and 30.3 s; with thinking, first word 59 to 70 s, end 87 to 111 s. The AI stays only 1 minute beside a game. The second boss answer began with two sentences of the first, word for word (`workshop:test-evidence/plan117-B1-BESIDE.json`) |
| P117-B1-ACH | Steam's own achievement list, every installed game | READING TAKEN: 49 games asked, 40 give a list, 9 nothing. All 465 hidden ones come with name and words. The share of players is gone after a Steam restart for all games but one (`workshop:test-evidence/plan117-B1-ACH.json`) |
| P117-B1-BACK | Everything put back | READING TAKEN: 46 of 46 settings equal, the eight chats of the maintainer equal by fingerprint (`workshop:test-evidence/plan117-B1-BACK.json`) |

## Block 3: "What am I missing?" and the bug fixes of round 1

| Row | What it must show | Status |
|-----|-------------------|--------|
| P117-OPEN | Every tab draws after the deploy, no error in the log, the open chat and the maintainer's eight chats are there | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, `workshop:test-evidence/plan117-B3-OPEN.json`). One oddity: after the first round of tabs nothing held the highlight on Main until one press Down. Run again on build 2: 4 of 4 tabs, no error lines, 8 chats (`workshop:test-evidence/plan117-B4-OPEN.json`) |
| P117-ACH-BUTTON | The game's name is a button. Left and Right meet it once each way, Up goes to the text field. While an answer is written it is no stop | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-ACH-BUTTON.json`) |
| P117-ACH-LIST | The number equals Steam's own achievements page. Every row met going down and up, LB closes the list | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-ACH-LIST.json`). 61 missing, as Steam's own page says |
| P117-ACH-HIDDEN | No hidden name or word can be read before its press, on the screen and in the page. One press opens one | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-ACH-HIDDEN.json`) |
| P117-ACH-ASK | A on a row: the chat, the question, an answer about that thing. Steam's words are not in the question. No cover over the thing asked for | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-ACH-ASK.json`). 3 of 3 right, no description shown, typed words stayed. One answer says "from the model's own knowledge" though the fact came from Steam |
| P117-ACH-BACK | B: back in the chat, highlight on the game's name, 3 of 3 | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-ACH-BACK.json`). Highlight on the game's name 3 of 3 |
| P117-ACH-NONE | A game without achievements: plain name, no stop, no error. With Steam offline the list still works, so only a game without achievements, or no answer from Steam, gives no list | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-ACH-NONE.json`). Passed for a non-Steam game. A Steam game without a list could not be run |
| P117-BUGS-1 | Plan 116's fixes: the five cases of the round arrow's work (A to E), Up five of five in the middle of the screen, LB and RB five of five, the lines below. Stand-in AI where a row says so | OWED. Read so far: Up from the bottom and LB, RB (rows below) and the round arrow (next row) |
| P117-BUGS-1-RA | The round arrow (cases A to E of the helper's report). Typed words stay in the box after Stop, also with the panel closed and opened in between. A stopped or finished suggested reply is asked again as the whole question. A picture that is gone is said in one plain sentence, with no path | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-RA-TYPED.json`, `workshop:test-evidence/plan117-B3-RA-REPLY.json`, `workshop:test-evidence/plan117-B3-RA-PICTURE.json`). Typed words stay, a choice button's answer is asked again whole, a gone picture is said in one sentence. The evidence does not name the report's cases A to E |
| P116-FO-PART-STAYS | With the highlight on a part of an answer still being written (a 30 second answer, a part near its end), the part's top stays at 72 points or lower and the page never steps back. Film it. If it fails with one big move, the fix is in the follow of the highlight | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-FO-PART.json`). Two answers, never above 24 points below the title, never a step back, filmed |
| P116-FO-RETRY-STAYS | With the highlight on the round arrow while a long answer is written, the question's top stays where it was. Film it | **FAILED on the Deck 2026-12-24** (test build `ea1a44136`, `workshop:test-evidence/plan117-B3-FO-RETRY.json`). A three-line question passed. A four-line one had its first line hidden at the end, when "The chat summed itself up" came in above the answer. On the round arrow: could not run |
| P117-UP-BOTTOM | Five times, page dragged to 2900, Up from Show details: a part on screen, equal room above and below within 2 points, page moves under one screen | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-UP-BOTTOM.json`). 13 points of page movement, where it was 3,049. Room above and below within 0.6 point |
| P117-PLACE | LB, RB five times: same part, same top within 2 points. FAIL looks like the page at 5717 with the whole answer highlighted | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-PLACE.json`). 6 of 6, 0 points |
| P117-PB | The 24 December Portal 2 text has two parts, not three. No new line in the middle of a paragraph. Every word met going Down and Up, also with a game running | **2026-12-24:** unclear (test build `ea1a44136`, stand-in AI, `workshop:test-evidence/plan117-B3-PB-PARTS.json`): two parts of the AI's words and no new line, but a third stop is the plugin's own "Not in my notes" line. The session ruled it a pass. The status keeps the evidence's word. A game running was not tried |
| P117-LIST-BRACES | A boss question (Soul Master), press a choice button: while the list is written no braces or code show | OWED. Not on the first test build |
| P117-KE-ENTER | With the real keyboard and the right trigger: the keyboard is gone after 1 s and one Down is on Stop, 3 of 3, the chat's name unchanged. Also A on the Enter key, B with words typed, and a finger on Ask | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-KE-ENTER.json`). 6 of 6, keyboard gone within 1 s, sent once, rig with the right trigger |
| P117-KE-CARD | A crash question sent with the right trigger while the keyboard is up: the card comes, the keyboard goes, the highlight stays on "Not now" | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-KE-CARD.json`) |
| P117-RP-RECORD | One recording, a 22-part answer, part 11: LB, RB, LB 0.3 s later, RB, wait 2 s, one Down, three times, the third beside a light game, every frame. Wrong if the highlight is not on part 11 after 2 s, the top is over 4 points off, the page arrives, leaves and comes back, or Down does not reach part 12. Up from the bottom is recorded the same way | OWED. Needs a later test build |
| P117-CB-CUT-BOX | A choice box cut by the length limit, then a cover: all the words are there, the cover too, after Stop and after a dropped connection (stand-in AI, `.scratch/p117/cb/cut-box-then-cover.json`) | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, stand-in AI, `workshop:test-evidence/plan117-B3-CB-CUT.json`). The same whole, after Stop, after a drop and after leaving the chat: 0 of 1369 frames showed the hidden sentence |
| P117-CB-BROKEN-CHECKLIST | A half-written checklist, then a cover: no covered word readable while it arrives, the cover shut at the end, and it opens to "The boss is your father." (stand-in AI, `.scratch/p117/cb/broken-box-then-cover.json`, "how do i reach the city" in a new chat) | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, stand-in AI, `workshop:test-evidence/plan117-B3-CB-BROKEN.json`). The hidden sentence showed on 0 of 561 frames. A scrap of code could be read for 2.6 s while the answer arrived, gone at the end |
| P117-CB-BROKEN-CHOICES | The same for a half-written choice box ("where is the bench" in a new chat) | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, stand-in AI, `workshop:test-evidence/plan117-B3-CB-BROKEN.json`). The hidden sentence showed on 0 of 612 frames, no scrap |
| P117-COPIED | The copied-answer fault: Hades questions after a God of War one in the same chat (the EC-HADES-3 case again), no sentence of the older answer, and the same question asked twice gets a new answer | **FAILED on the Deck 2026-12-24** (test build `ea1a44136`, `workshop:test-evidence/plan117-B3-COPIED.json`): nothing was copied (longest run of shared words 3) and the repeated question got a new answer, but one sum-up was written before the fourth question. Cured after the build (`1fd10c680`), run again |
| P117-COPIED-BOSS | New chat, no game: Soul Master, Hornet Protector, Dung Defender, Broken Vessel, then Nosk ("How do I beat ... in Hollow Knight?"): nothing of the others' advice, and the log says earlier answers were left out. Then "what about his second phase": not left out | OWED |
| P117-LIST-OF-CHAT | In one game, take steps in chat B first, then chat A's steps with a tick. B shows none of them. B's new list has no tick, and it stays after a follow-up | OWED |
| P116-MK-MARKS | The 16 "mark-..." scripts of the stand-in AI, one question each, every frame: no part of a mark, no "Checking" or "asking", no hidden word outside a cover | OWED |
| P117-CV-COVERS | Stand-in AI, covers beside broken code marks: no covered word readable while it arrives, the covers shut at the end | OWED. On build 2 three shapes are left out |
| P117-LOGS-ASKED | Switch on, light game: five everyday crash questions, "Show details" says each time that the log was read | OWED |

## Block 4: a crashed game, the wait, the menu, long answers

| Row | What it must show | Status |
|-----|-------------------|--------|
| P117-PERM-ALLOW | A crash question beside a light game, switch off: the card with the highlight on "Not now". Left, A: one answer, one question in the chat, "You allowed it just now", the log was read | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-ALLOW.json`). The game writes no log, so a small made-up one was put there |
| P117-PERM-NOT-NOW | A at once: one answer, "Answered without the log", switch still off. The next crash question does not ask | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-NOT-NOW.json`) |
| P117-PERM-HELD | Card up, then in turn: panel closed, B, another chat, a second question. The words are back in the box, nothing was sent, switch off | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-HELD.json`, `workshop:test-evidence/plan117-B4-PERM-SECOND.json`). Look: the card's last line was hidden behind the suggestions, cured since (`55013f503`, row P117-PERM-WHOLE) |
| P117-PERM-TWICE | Two fast presses on Allow: one question, one answer | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-TWICE.json`). One question, one answer. The second press filled the question box with a suggestion, cured since (`470be4404`). Fast presses on build 3 passed (P117-PERM-DOUBLE) |
| P117-PERM-NO-GAME | No game: no card | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-NO-GAME.json`) |
| P117-PERM-KIDS | Pretend lock: no card, the line about parental controls, nothing saved | OWED |
| P117-WAIT-STAGES | The AI let go: notes, waking, reading, each named once and in order ("Looking in your game notes" may be over within 1.2 s and never show). An AI that is awake: no line at all, which holds only without a game | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-WAIT-STAGES.json`). "Looking in your game notes" never showed, being over within 1.2 s |
| P117-WAIT-TIME | The first question has no time. From the third on the time is right within a third, with no game and beside a light one, kept apart | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-WAIT-TIME.json`). Within 11 percent from the third question on. Beside a game no time was shown |
| P117-WAIT-LATE | Stand-in AI stalls: "longer than usual" | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-WAIT-LATE.json`). Stand-in AI |
| P117-WAIT-MOTION | With Steam's Reduce Motion on, the small ring stands still; off, it turns | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-WAIT-MOTION.json`) |
| P117-WAIT-FRAMES | Beside a light game the counting line costs 2 frames a second at most | OWED |
| P117-MENU | Two whole rows, Auto and Quick, at Tiny, Normal and Large. Opens on the current choice, Down and Up move between them, B closes it, the grey words follow. No notice about thinking | OWED |
| P117-OLD-DEEP | Old settings with Expert, then Detailed, then thinking on, and a saved "deep": each opens as Auto, with no box, and the old values stay in the file | OWED |
| P117-QUICK | Quick, five new questions of different kinds: three sentences at most, 4 of 5. "Tell me more" under the newest only. None under the reply to "thanks" | OWED |
| P117-MORE | "Tell me more": one press asks again as Auto, the typed word stays, the highlight is on the question box, the longer answer has no button, the menu still says Quick. Two fast presses, and with the focus lost | OWED |
| P117-MORE-FOLD | A long Quick answer, and a boss question: never "Show the rest" and "Tell me more" together. The boss answer gets its choices or steps | OWED |
| P117-CHIP-AUTO | Quick chosen. A boss suggestion, one of its choices, then the round arrow: steps to tick off, the menu says Quick all the time | OWED |
| P117-ARROW | A Quick answer, then Auto chosen, the round arrow. Then the other way round: the arrow follows the choice of now | OWED |
| P117-TOO-SHORT | "Too short" under a Quick answer, send: a longer answer | OWED |
| P117-SUMMED-JUMP | A chat long enough to sum itself up: the line stands there before the first word, the question does not move at the end. Also with one note, and after a Stop | OWED |
| P117-STOP-WORDS | A choice button and "Still stuck", Stop before any word: the box is empty. A typed question, Stop: it comes back | OWED |
| P117-WORDS-STAY | Type, press a choice button: the words stay. The same with "Explain", and Ask then Stop at once | OWED |
| P117-LIST-UPDATE | A half-ticked list of 0.6.0 is there after the update, on Auto and on Quick (journey 10) | OWED |
| P117-NOTES-WORDS | "Use the game notes" off, a question, "Show details"; then Quick. "How do I set a longer timeout in bonsAI?": the words name the AI tab, "Waiting and memory" | OWED |
| P117-RING-BESIDE-GAME | Quick Access opened beside a game, nothing pressed: does anything carry Steam's mark | READING TAKEN: nothing does, 0 of 585 readings, no later cure; without a game the box is marked within 0.34 s (`workshop:test-evidence/plan117-B4-RING-BESIDE-GAME.json`) |
| P117-RING-STEAM | The same on Steam's own pages | READING TAKEN: their pages carry none either until the first press, 0 of 309 readings on Performance, none on Notifications. It is Steam's way, nothing is built (`workshop:test-evidence/plan117-B4-RING-STEAM.json`) |
| P117-TUNING | A row changed: the dot shows. Developer tab hidden: all on Auto, no dot | OWED: steps 1 and 2 **passed** 2026-12-25 (build 3, `workshop:test-evidence/plan117-B4-TUNING.json`): the box opens, B leaves Auto, the dot shows 3 of 3 and goes on Auto. Step 4 and the look at the menu with thinking off are still owed |
| P117-CAVEMAN | In the list, answers in his voice, numbers and names exact | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-CAVEMAN.json`). One backup warning, not two |
| P117-FOLD-HEADINGS | A long Deep answer: opening words, then titles. Each opens and shuts. Down and Up meet every stop once, with the focus lost too | **STRUCK 2026-12-24**, not to be run: the headings test (T4) missed for good, so every long answer folds as "Show the rest" |
| P117-FOLD-REST | A long answer without titles: first paragraph and "Show the rest" | OWED |
| P117-FOLD-READING | Highlight inside while the answer ends: it does not fold. After leaving it does, and the answer's top moves 0 | OWED. **2026-12-24:** a finished long answer now folds one second after your next press, not by itself (D154, note of that evening) |
| P117-FOLD-COVER | A spoiler title stays covered, folded and open | OWED. The titles are struck, so read it for a cover under "Show the rest" |
| P117-FOLD-COPY | Copy and Save hold the whole answer | OWED |
| P117-CHIPS-OFF | Off: empty chat without the row. After a question 28 points, "Show details" shows while the real line is out of sight, the page moves 0 when it comes in sight. Up from the box and Down from the answer are never dead. Help button and screenshot offer show | **PASSED on the Deck 2026-12-24** (test build 2, `1b1360c50`, outside monitor, `workshop:test-evidence/plan117-B4-CHIPS-LIVE.json`, `workshop:test-evidence/plan117-B4-CHIPS-ONE.json`). Two, One, Off show 2, 1 and 0, the row is 28 points in all three, One opened 12 of 12 times. Before this, **FAILED** on build 1 (`workshop:test-evidence/plan117-B3-CHIPS-OFF.json`) |
| P117-BUGS-2 | Plan 116's fixes for Steam's keyboard, the covers and the status marks, by their own pass lines | OWED. Not on the first test build |
| P117-CLEAR-KEEPS | A question that gets notes, "Clear session" while the words arrive, then the chat opened again: the words are there, marked stopped, with "Show details" | **PASSED on the Deck 2026-12-24** (test build `ea1a44136`, outside monitor, `workshop:test-evidence/plan117-B3-CLEAR-KEEPS.json`). The button is "Clear cache..." |

## Block 5: a boss evening, an ordinary question, the other cards

**The second part of an answer is gone, and Deep too.** The test that asks whether a long second part goes on, or says it again, missed. "Tell me more" is a whole new answer on a press: the same question asked again as Auto. Its rows are **P117-MORE** and **-MORE-FOLD** in block 4. The seven older `MORE-*` rows are struck. The test of steps in a boss's first answer (T6) also missed: the choice buttons stay.

| Row | What it must show | Status |
|-----|-------------------|--------|
| P117-STEPS-FIRST | A named boss in Auto: the first line, then the list to tick in the same answer, no "Where are you at?" buttons. Three bosses. "I'm stuck" without a name: the buttons, as today | **STRUCK 2026-12-24**, not to be run: T6 missed (11 of 20 lists good, 16 needed), so the choice buttons stay and steps come after a press, as today |
| P117-WORK-ASKS | "I beat ..." and "Still stuck" stand where the suggestions were, also with the suggestions off. The highlight is where it always is | OWED |
| P117-WORK-STUCK | The card with the saved steps. One press sends one question. The new answer repeats no ticked step, 2 of 2 | OWED. The list now comes only after a press. With no saved list, "Still stuck" sends the follow-up with what the person says |
| P117-WORK-BEAT | Steps closed, green tick, no rating question, no pop-up. Still there after closing and opening, and after a chat change | OWED |
| P117-WORK-QUIET | Not before five minutes, not in another chat, not twice for one boss, not for a place, and gone after another question | OWED |
| P117-MORE-SHORT | Five ordinary questions in Auto keep their length of today and nothing follows by itself. A boss still gets the choice buttons, as today | **STRUCK 2026-12-25**, not to be run: Auto keeps its length of today, seen by P117-ANSWER-AUTO |
| P117-MORE-LONG | "Tell me more" shows under a Quick answer. One press asks the same question again as Deep, and a second question and answer stand in the chat | **STRUCK 2026-12-25**, not to be run: "Tell me more" asks as Auto now, not Deep: see P117-MORE |
| P117-MORE-CLOSED | Nothing starts by itself, so one pop-up per answer, and the second answer comes only after a press | **STRUCK 2026-12-25**, not to be run: there is no second part that could start by itself |
| P117-MORE-YES | On a Deck where nobody said yes to the thinking notice, the pressed answer does not think and "Show details" says so. After Deep was chosen and allowed, it does | **STRUCK 2026-12-25**, not to be run: Deep and its thinking are gone from the press |
| P117-MORE-STOP | Stop on the pressed answer stops it as for any answer, and the first answer is untouched | **STRUCK 2026-12-25**, not to be run: the pressed answer is an ordinary answer: no second part to stop |
| P117-MORE-COST | Seconds to the first line, to the end of the Quick answer and to the end of the answer asked by "Tell me more", with no game and beside a light one, and the game's frames a second in each. A measurement, no pass line | **STRUCK 2026-12-25**, not to be run: there is no second part to time |
| P117-MORE-KEEPS | Chat change, plugin reload: both answers are there. Copy and Save work on each | **STRUCK 2026-12-25**, not to be run: there is no second part to keep |
| P117-STEPS | "Soul Master tips" in Quick: "Give me steps", one press, a list to tick | **STRUCK 2026-12-24**, not to be run: "Give me steps" is dropped after T6 missed |
| P117-ANSWER-AUTO | Five questions of different kinds, as table B of the task texts says | OWED |
| P117-ANSWER-QUICK | The same for Quick | OWED |
| P117-ANSWER-DEEP | The same for Deep | **STRUCK 2026-12-25**, not to be run: Deep is gone (D155) |
| P117-PERM-PRESSED | Microphone, save, screenshot list: Allow, and it goes on by itself. "Not now": nothing happens, and it asks again next time | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-PRESSED.json`) |
| P117-PERM-DOUBLE | A finger twice on the screenshot button, then two fast presses on the crash card, the microphone, the screenshot list and Save | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-PERM-DOUBLE.json`). Two small things: after two finger taps nothing is lit until a button press, and Up from "Not now" goes to Allow first |
| P117-PERM-WHOLE | The crash card in a long chat and in an empty one, and "Which step goes wrong?": the whole card stands above the suggestions | OWED |
| P117-PERM-BACK | Pretend Kids lock: B from the microphone's link. With "Open sections as you walk" on: B from "Open Permissions" | OWED: the second half **passed** 2026-12-25 (build 3, `workshop:test-evidence/plan117-B4-PERM-BACK.json`), the Kids lock half is still owed |
| P117-NOT-NOW-FAST | A within half a second on "Not now": the next crash question still asks | OWED |

## Block 6: every tab once

| Row | What it must show | Status |
|-----|-------------------|--------|
| P117-TABS-WALK | Four tabs by LB and RB, five with Developer on. Every section opened, walked down and up, shut, at Normal and Large | OWED: a first part was walked on build 3 (Settings and AI at Normal), with no evidence file yet |
| P117-TABS-JUMP | Every link to a permission opens the section with the highlight on its row. B is back at the link, 9 of 9 callers | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-TABS-JUMP.json`). 9 of 9 links there are. Look: "Open Permissions" is a white button |
| P117-TABS-OLD | Last tab saved as Permissions, then About: the panel opens on Settings | OWED |
| P117-TABS-LANGUAGE | Another answer language chosen in About: the section is still open, the choice is kept | OWED |
| P117-TABS-KIDS | Pretend lock: banner, grey switches, nothing saved | OWED |
| P117-NAMES-SEARCH | "ollama", "knowledge base", "stt", "permissions", "reply language": each jumps to the right row | **PASSED on the Deck 2026-12-25** (test build 3, `096f64791`, outside monitor, `workshop:test-evidence/plan117-B4-NAMES-SEARCH.json`). 7 of 7. "Use the game notes" lands on the section line, not the switch |
| P117-NAMES-LOOK | Every section on AI and Settings, Normal and Large, one picture each. The box before a model with other terms, "Clear cache...", and the screenshot button with "Screenshots and game logs" off. No old name, no cut word | OWED |

## Block 10: the first day with 0.7.0, from the real zip

The full order is in [the Deck checks](planning/assets/117-deck-journeys.md). It needs the one wipe the maintainer said yes to.

| Row | What it must show | Status |
|-----|-------------------|--------|
| P117-README-INSTALL | The released 0.6.0 installed the way the README tells a new person, through Decky's own "Install Plugin from URL" | OWED |
| P117-UPDATE | The 0.7.0 zip over it opens on Settings, the control reads "Auto", both chats are there, and nothing announces the change | OWED |
| P117-OLD-SETTINGS | Four saved files from table A of the task texts, each opened once: Speed, Strategy with thinking on, Terse, Caveman | OWED: **passed on build 2** 2026-12-24 (`workshop:test-evidence/plan117-B4-OLD-SETTINGS.json`) for Speed, Strategy with thinking off, Expert, Terse and Caveman, with Deep still in the menu. Strategy with thinking on was not opened, and Deep has since gone (P117-OLD-DEEP) |
| P117-FRESH | The settings folder moved aside: 0.7.0 starts as on a new Deck, with the popups, the new names, "Auto", permissions all off, first question, first card | OWED |

## Blocks with no row of their own

Block 2 (backlog), block 7 (second rounds), block 8 (beside a heavy game, once), block 9 (the Deck's own screen, when the cable is out), block 11 (films and pictures) and block 12 (the end) are described in [the Deck checks](planning/assets/117-deck-journeys.md). Rows they add land here.
