# Plan 117: the checks on the Deck

Written 2026-12-24 by the planning chat for [plan 117](../117-nine-features-and-0-7-0.md). For the one running the session and the Deck drivers. The driver's own rules are in `.claude/agents/deck-driver.md`. Row names start with `P117-`. The bookkeeper copies the
rows into `docs/testing-plan-117.md` at go, each as "OWED".

**The Deck walks journeys, not features.** One evening against a boss answers rows of five features. That saves the setting up, which was half of the time in plan 114. A journey is one driver, a fresh one each time, with a handover note.

**Exact presses are written on the day,** from each lane's own report, because the screens do not exist yet. What counts as a pass is fixed here and is not changed after a result.

**Drivers:** Opus 5.6 medium for a journey nobody has walked (3 to 8, 10). Sonnet 5.6 medium for the rest and for repeats.

## The order

| Block | What | Build | Minutes |
|---|---|---|---|
| 0 | Setup. Nobody else holds the Deck, plan 114's handover says YES, Steam online, awake hold, backup checked, battery, a new test chat (**not** one of the maintainer's) | as found | 25 |
| 1 | Readings for the builders | as found | 50 |
| 2 | Backlog, until round 1 is joined | as found | up to 40 |
| 3 | "What am I missing?" and the bug fixes of round 1 | 1 | 60 |
| 4 | "My game crashed", the wait, the menu, long answers | 2 | 75 |
| 5 | "A boss evening", "an ordinary question", the other three cards | 3 | 80 |
| 6 | "Every tab once", links, old names | 4 | 80 |
| 7 | Second rounds | newest | 60 |
| 8 | Beside a heavy game, once | newest | 40 |
| 9 | The Deck's own screen, **when the cable is out** | newest | 45 |
| 10 | "The first day with 0.7.0", from the real zip | the zip | 150 |
| 11 | Films and pictures | the zip | 90 |
| 12 | The end: smoke test, everything back, compared, night run | the zip | 35 |

**13 hours and 50 minutes on paper, about 15 with the changes of build and driver between them.** Blocks 0 to 2 start at go and wait for nobody. Block 9 goes in whenever the cable is out. Block 10 is never the last.

---

## 0 and 1. Setting up, and readings for the builders

**Written out already: [117-runbook-block-1.md](117-runbook-block-1.md).** The driver starts with it in the first minute. It reads what lanes KE, RP, 2a and 7a and the test of Deep wait for, and the one time the maintainer asked about that nobody has measured.

## 2. Backlog

From plan 116's block 1A what is left (the download bar after a reopen, a picture taken at Home, whose movement a tab change is). Then its block 1B from the top: what plan 114 left open, Down in a very long answer with the focus lost, details after a chat change, eight questions about borrowed advice, Y with the keyboard open. It stops the moment build 1 is ready.

## 3. "What am I missing?" (a light game with achievements, then one without)

| Row | Passes when |
|---|---|
| ACH-BUTTON | The game's name is a button. Left and Right meet it once each way, Up goes to the text field. While an answer is written it is no stop |
| ACH-LIST | The number equals Steam's own achievements page. Every row met going down and up, LB closes the list |
| ACH-HIDDEN | No hidden name or word can be read before its press, on the screen and in the page. One press opens one |
| ACH-ASK | A on a row: the chat, the question, an answer about that thing. Steam's words are not in the question. No cover over the thing asked for |
| ACH-BACK | B: back in the chat, highlight on the game's name, 3 of 3 |
| ACH-NONE | A game without achievements, and Steam offline: plain name, no stop, no error |
| BUGS-1 | Lanes RA (four cases), RP (Up five of five in the middle of the screen, LB and RB five of five), FO, PB, CB (stand-in AI) by plan 116's pass lines |
| LOGS-ASKED | Switch on, light game: five everyday crash questions, "Show details" says each time that the log was read |

## 4. "My game crashed", the wait, the menu, long answers

| Row | Passes when |
|---|---|
| PERM-ALLOW | A crash question beside a light game, switch off: the card with the highlight on "Not now". Left, A: one answer, one question in the chat, "You allowed it just now", the log was read |
| PERM-NOT-NOW | A at once: one answer, "Answered without the log", switch still off. The next crash question does not ask |
| PERM-HELD | Card up, then in turn: panel closed, B, another chat, a second question. The words are back in the box, nothing was sent, switch off |
| PERM-TWICE | Two fast presses on Allow: one question, one answer |
| PERM-NO-GAME | No game: no card |
| PERM-KIDS | Pretend lock: no card, the line about parental controls, nothing saved |
| WAIT-STAGES | The AI let go: notes, waking, reading, each named once and in order. An AI that is awake: no line at all |
| WAIT-TIME | The first question has no time. From the third on the time is right within a third, with no game and beside a light one, kept apart |
| WAIT-LATE | Stand-in AI stalls: "longer than usual" |
| WAIT-FRAMES | Beside a light game the counting line costs 2 frames a second at most |
| MENU | Opens on the current choice, three rows whole at Tiny and Large, B closes it, the grey words follow. The first Deep shows the notice once |
| TUNING | A row changed: the dot shows. Developer tab hidden: all on Auto, no dot |
| CAVEMAN | In the list, answers in his voice, numbers and names exact |
| FOLD-HEADINGS | A long Deep answer: opening words, then titles. Each opens and shuts. Down and Up meet every stop once, with the focus lost too |
| FOLD-REST | A long answer without titles: first paragraph and "Show the rest" |
| FOLD-READING | Highlight inside while the answer ends: it does not fold. After leaving it does, and the answer's top moves 0 |
| FOLD-COVER | A spoiler title stays covered, folded and open |
| FOLD-COPY | Copy and Save hold the whole answer |
| CHIPS-OFF | Off: empty chat without the row. After a question 28 points, "Show details" shows while the real line is out of sight, the page moves 0 when it comes in sight. Up from the box and Down from the answer are never dead. Help button and screenshot offer show |
| BUGS-2 | Lanes KE, CV, MK by plan 116's pass lines |

## 5. "A boss evening", "an ordinary question", the other cards

**The evening:** a light game with a boss in the notes. Ask, tick one step, close bonsAI, play or wait six minutes, open.

| Row | Passes when |
|---|---|
| STEPS-FIRST | A named boss in Auto: the first line, then the list to tick in the same answer, no "Where are you at?" buttons. Three bosses. "I'm stuck" without a name: the buttons, as today |
| WORK-ASKS | "I beat ..." and "Still stuck" stand where the suggestions were, also with the suggestions off. The highlight is where it always is |
| WORK-STUCK | The card with the saved steps. One press sends one question. The new answer repeats no ticked step, 2 of 2 |
| WORK-BEAT | Steps closed, green tick, no rating question, no pop-up. Still there after closing and opening, and after a chat change |
| WORK-QUIET | Not before five minutes, not in another chat, not twice for one boss, not for a place, and gone after another question |
| MORE-SHORT | Five ordinary questions in Auto: three sentences at most, then "Writing the rest · about N s left" by itself. A boss: the first line, then the steps in the same go |
| MORE-LONG | Then "Show the rest". One press opens the long part under the short one, folded. It does not say the short part again, 4 of 5. The time was right within a third |
| MORE-CLOSED | bonsAI closed right after Ask: one pop-up, after the short answer. Opened a minute later: the long part is there |
| MORE-YES | On a Deck where nobody said yes to the thinking notice: the long part comes, and "Show details" says it did not think. After Deep was chosen and allowed: it does |
| MORE-STOP | A on the line: it stops within a second, the short answer is untouched, "Tell me more" stands there and works. Another question midway, typed or spoken: it stops, one new question |
| MORE-COST | **The answer to the maintainer's question.** Three ordinary questions and one boss, with no game and beside a light one: seconds to the first line, to the end of the short answer or the steps, to the end of the long part, and the game's frames a second in each stretch. A measurement, no pass line. Under 30 frames in the light game: ask the maintainer before the freeze |
| MORE-KEEPS | Chat change, plugin reload: both parts are there. Copy and Save hold both. The next question knows both. The chat counts one answer |
| STEPS | "Soul Master tips" in Quick: "Give me steps", one press, a list to tick |
| ANSWER-AUTO, -QUICK, -DEEP | Five questions of different kinds each, as table B of the task texts says |
| PERM-PRESSED | Microphone, save, screenshot list: Allow, and it goes on by itself. "Not now": nothing happens, and it asks again next time |

## 6. "Every tab once"

| Row | Passes when |
|---|---|
| TABS-WALK | Four tabs by LB and RB, five with Developer on. Every section opened, walked down and up, shut, at Normal and Large |
| TABS-JUMP | Every link to a permission opens the section with the highlight on its row. B is back at the link, 9 of 9 callers |
| TABS-OLD | Last tab saved as Permissions, then About: the panel opens on Settings |
| TABS-LANGUAGE | Another answer language chosen in About: the section is still open, the choice is kept |
| TABS-KIDS | Pretend lock: banner, grey switches, nothing saved |
| NAMES-SEARCH | "ollama", "knowledge base", "stt", "permissions", "reply language": each jumps to the right row |
| NAMES-LOOK | Look check and one picture of each tab, Normal and Large. No old name anywhere, no word cut off |

## 8. Beside a heavy game, once

God of War, only while nobody plays on the maintainer's account and as the last game. The AI let go first. One boss question with the wait line, "Tell me more" once, lowest free memory. **Passes when** nothing freezes and the times stay honest. If the Deck does not answer for two minutes, no more
presses, and the session decides.

## 9. The Deck's own screen (the maintainer pulls the cable, 45 minutes, then puts it back)

Plan 116's block 2, plus: the menu with three choices, the folded answer, the achievement list and the Permissions section, each at Normal and Large.

## 10. "The first day with 0.7.0"

Takes the place of plan 116's wipe block. The steps are [114-runbook-block-8-wipe.md](114-runbook-block-8-wipe.md) with [116-runbook-wipe.md](116-runbook-wipe.md), and this order. **The second opinion reads all three against the code of the day before it runs.** One wipe is enough for all of it.

1. Everything backed up and compared: settings, chats, notes library, the plugin's folder, Decky's own settings. The AI program and its models are moved aside, so nothing is deleted or downloaded.
2. "Clear all data". 116's rows for the log and the first popup.
3. **The released 0.6.0,** installed as the README tells a new person, through Decky's own "Install Plugin from URL" (**README-INSTALL**). The AI back in its place. Expert and Detailed chosen, two questions, last tab Permissions. The new notes library under it for ten minutes
   (116's step 6.7).
4. **The 0.7.0 zip over it** (**UPDATE**), from this PC's own small web server through the same Decky page. **Passes when** it opens on Settings, the control reads "Deep", both chats are there, and nothing announces the change.
5. **OLD-SETTINGS:** four more saved files from table A of the task texts, each opened once: Speed, Strategy with thinking on, Terse, Caveman.
6. **FRESH:** the settings folder moved aside. 0.7.0 starts as on a new Deck: the popups, the new names in them, "Auto", permissions all off, first question, first card. **Filmed** as the README's `first-run` clip.
7. All back, compared with step 1 file by file, one bonsAI in Decky's list, Developer mode in Decky as it was.

**If the zip does not start,** that is the release's stop sign: put back, then the fix.

## 12. The end

Smoke test on the released build. Test chats, pinned questions and test models gone. Every settings key compared, names only. Steam online as found. The game closed, the holds released. The night run last.
