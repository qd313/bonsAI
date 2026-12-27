# Testing: plan 118 rows (bugs first, and settings by asking)

Written 2026-12-26 by the bookkeeper for [plan 118](planning/118-bugs-first-and-settings-by-asking.md), from the Deck sentences of [the work packages](planning/assets/118-lane-briefs.md) and from [Deck block 0](planning/assets/118-runbook-block-0.md). Every row starts as **NOT RUN**.
A row is **passed** only when the Deck has shown it and the evidence file is named in the row. Passing tests on the PC is not a Deck pass.

## Block 0: setting up, and the readings the builders wait for

Readings, not checks: they have no pass line. Evidence is named `plan118-B0-<ROW>.json` in the workshop's `test-evidence` folder.

| Row | What is read | Status |
|-----|--------------|--------|
| P118-B0-READY | The Deck, Steam and the PC before the start: nobody else on the Deck, which screen is live. | NOT RUN |
| P118-B0-BACKUP | A backup of settings, chats and the notes library, equal to what is on the Deck. | NOT RUN |
| P118-B0-NOW | The settings as they are, so they can be put back. | NOT RUN |
| P118-B0-STEAM-CALL | With the panel's focus lost, a D-pad walk onto the chat's name and on: is there a white frame, and after how long. The same once with the focus kept. For packages 13 and 14. | Read 26 December: with the focus lost the white frame is there, 12 of 12 arrivals on the chat's name, the plus and the bin (`workshop:test-evidence/plan118-B0-STEAM-CALL.json`). |
| P118-B0-LOST-MENUS | With the panel's focus lost: the paperclip's menu, Down after Ask, the Accent menu. Where the highlight is after each press. For package 14. | Read 26 December: the paperclip's menu opens and the highlight stays on the paperclip; one Down after Ask goes to the greyed Ask button; the Accent menu jumps the page to its top (`workshop:test-evidence/plan118-B0-LOST-MENUS.json`). |
| P118-B0-SWALLOW-A | A script stops A on the question box for half a second: does the first press open Steam's keyboard. For package 16. | Read 26 December: a script that stops the press before the box sees it makes the first A open no keyboard; the second A opens it (`workshop:test-evidence/plan118-B0-SWALLOW-A.json`). |
| P118-B0-COME-BACK | LB and RB in the middle of an old answer and of one being written: every frame for a second. For package 15. | Read 26 December: an old answer shows its top, then its end, then the right place; an answer that ends while you are away loses the place, 3 of 3 (`workshop:test-evidence/plan118-B0-COME-BACK.json`). |
| P118-B0-PLACES | The page's place on every frame: Up onto a suggestion, the second Up into the answer, one round through all tabs five times. For packages 15 and 24. | Read 26 December: the second Up from an empty box jumps the page from 0 to 131; the 29-point move was not seen; after one round of the tabs opened on Main nothing has the highlight, 4 of 4 (`workshop:test-evidence/plan118-B0-PLACES.json`). |
| P118-B0-PICTURE | No game: a screenshot and a question with and without it. Which folder Steam uses, and the free memory. The test pictures are deleted. For package 23. | Read 26 December: at Home Steam files a picture under app number 7; a picture needs no extra memory here (`workshop:test-evidence/plan118-B0-PICTURE.json`). |
| P118-B0-SWAP | God of War alone, one question: free memory and swap every second. No fix waits for this. | **Half read** 26 December: God of War alone took free swap from 7,465 to about 4,350 MB; no question was asked, that half is still owed (`workshop:test-evidence/plan118-B0-SWAP.json`). |
| P118-B0-STEPS-BACK | On a build that has package 3: two long answers, and what made the page step back. For package 15. | NOT RUN |
| P118-B0-BACK | Everything as in NOW: every setting, the eight chats, the game closed, bonsAI on Main, the claim released. | NOT RUN |

READY, BACKUP, NOW and BACK have no evidence file in the workshop, so their status is left as it was.

## The work packages' Deck checks

The row's number is the package's number. Where a bar is set, the package holds it.

| Row | What it must show | Status |
|-----|-------------------|--------|
| P118-01 | **The power line.** A stand-in reply with a code box, the power line and a cover, while written, finished and stopped: nothing hidden can be read. A real question that brings the block in the middle: nothing vanishes and no raw line shows. | NOT RUN |
| P118-02 | **Cover marks.** The covers script again: no hidden word can be read. | NOT RUN |
| P118-03 | **The live screen.** JUMP WHILE WRITING again: no finished words vanish and the page does not step back. After it, the "page steps back" reading for package 15. | NOT RUN |
| P118-04 | **Broken choice lists.** The list-scrap stand-in asked as a plain question: the rest of the answer is there. | NOT RUN |
| P118-05 | **Status marks.** Six crash questions beside Hollow Knight: no stray line or mark at the start. | NOT RUN |
| P118-06 | **Names of bosses.** "Where do I go in Greenpath?" with a scripted answer that names Hornet, read letter by letter as it comes, then the buttons above the box. Also with the notes held back and a scripted answer that names a boss, read while it is written (the row 0.7.0 still owed). | NOT RUN |
| P118-07 | **The question box.** Type, then press each kind of button and look at the box. Stop with a picture attached. Two crash questions one after the other. | NOT RUN |
| P118-08 | **Crash and boss words.** The roadmap's sentence "Hollow Knight closed by itself" beside a game brings the card. | NOT RUN: the rule for this stayed out of the build. The parts of package 8 that are in are row T1-AUTO. |
| P118-14 | **The box's own row and menus.** Down after Ask, the paperclip's menu, the Accent menu and Up from the paperclip with a character on, each with the panel's focus lost and not. | NOT RUN |
| P118-15 | **The reading place.** PLACE-2 with a film: no frame at a wrong place. | NOT RUN |
| P118-16 | **The step card, and fast presses.** Two presses 0.15 seconds apart open no keyboard. | NOT RUN |
| P118-17-BAR | **The download bar.** Start a long download, put the highlight on Cancel from the Search tab, close and open the panel, then Up, and again Cancel: the highlight goes back to where it was. | NOT RUN |
| P118-18 | **AI tab and AI models box.** A silent stand-in, a broken stand-in and a PC address that does not answer, each at Normal and Large: plain words and the real error below them. | NOT RUN |
| P118-21 | **Waiting times.** The waiting time beside a light game, then beside a heavy one. | Now rows T1-WAIT-LIGHT and T1-WAIT-HEAVY, below. |
| P118-27 | **Which game is meant.** The troll question of God of War asked beside Hollow Knight. | NOT RUN |
| P118-29 | **Story endings.** Five new ways of asking about an ending are covered from the first word. The wait of five ordinary questions, with and without the check. | NOT RUN |
| P118-32 | **Board 24's looks.** A look at Normal and Large. | Now row T1-LOOKS, below. |
| P118-37 | **Settings by asking.** Each setting once, "Undo", a sentence about a game, the panel closed while a card waits, the Kids lock (stand-in), Text size Large, the panel's focus lost. | NOT RUN |
| P118-39 | **Saved Deck walks.** On the last build: the four old walks are gone and the two night walks are saved again. | NOT RUN |
| P118-40 | **Two leftover checks, at the end.** The P84 rows on the Deck's own screen (the touch half too), bonsAI open while the monitor is plugged in, the one owed question of the log check, and a panel first opened on the monitor and then used on the Deck beside a game. | NOT RUN |

**No row of their own:** package 9 (tests are enough; T1-HOT looks at the heat half), the summed-up chat of package 10 and the removed or reworded suggestions of package 22. **No row yet** for packages 11, 12, 13, 19, 20, 23, 26, 28, 30 and 33 to 36: rows are added when they are joined or get their Deck sentence.

## Test build 1: what is joined

Build `e2f5579e9`, on the Deck since 26 December at 21:54. Each row will write `plan118-T1-<ROW>.json` in the workshop's `test-evidence` folder. No result is written here yet, so every row is still owed.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T1-BUILD | The new build is on the Deck: same fingerprint, bonsAI opens, no empty page. | running |
| T1-WAIT-LIGHT | A light game not timed yet: first the step with no time and no "first time" sentence, then "about N s left". | running |
| T1-WAIT-NEW | The AI let go, another light game: "Waking the AI" alone. | running |
| T1-WAIT-FIRST | No waits on file at all: "Waking the AI · the first time takes a minute or two". The file goes back after. | running |
| T1-WAIT-HEAVY | God of War, three asks: no time at first, then within a third of what it really took. | running |
| T1-ONE-SECOND | Three thinking answers: the row under each never shows "1 s" and then another number. | running |
| T1-SEARCH | Thirteen Search results: the highlight lands on the setting, not on the section's title. | running |
| T1-ONE-STOP | "Use the knowledge base" and "Set my own wait limits" are one stop each, no press without effect. | running |
| T1-RENAME | After the rename and delete boxes: the highlight is on the chat's name in half a second or less, and stays. | running |
| T1-LANGUAGE | After a pick or B in the language list: the highlight is on the language row, also with the focus lost. The language goes back. | running |
| T1-BUTTONS | Portal 2: "Who is Wheatley?" never brings "beat" or "deal with"; another chat or game shows none of the old buttons. | running |
| T1-AUTO | Two questions pick Strategy, "game mode to desktop mode" does not, and "that ice attack froze me solid" brings no log card. | running |
| T1-HOT | "My Deck runs hot" lists a heat tip; "What else can I try?" goes on about the Soul Master beside Deep Rock. | running |
| T1-LOOKS | Text size Normal and Large: gray "Open Permissions", Speech model like the others, words whole, "ready 5 min" shown. | running |
| T1-THINKING | After "Show thinking" and "Keep it off" the highlight is on the level still set. Skipped if the box was already answered. | running |
| T1-SUM-UP | The menu stays open, "Summing up" with seconds, then "Summed up", highlight on the button; then B lands on the chat's name. | running |
| T1-KIDS | With the stand-in lock: the grey switches are reached, A explains and nothing moves; nothing is downloaded. | running |
| T1-HEIGHT | At Large the AI tab folded and open: the last row reachable, nothing behind Steam's lower bar. | running |
| T1-BACK | Everything as it was: settings, the eight chats, no game, the AI let go. | running |
