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
| P118-B0-STEAM-CALL | With the panel's focus lost, a D-pad walk onto the chat's name and on: is there a white frame, and after how long. The same once with the focus kept. For packages 13 and 14. | NOT RUN |
| P118-B0-LOST-MENUS | With the panel's focus lost: the paperclip's menu, Down after Ask, the Accent menu. Where the highlight is after each press. For package 14. | NOT RUN |
| P118-B0-SWALLOW-A | A script stops A on the question box for half a second: does the first press open Steam's keyboard. For package 16. | NOT RUN |
| P118-B0-COME-BACK | LB and RB in the middle of an old answer and of one being written: every frame for a second. For package 15. | NOT RUN |
| P118-B0-PLACES | The page's place on every frame: Up onto a suggestion, the second Up into the answer, one round through all tabs five times. For packages 15 and 24. | NOT RUN |
| P118-B0-PICTURE | No game: a screenshot and a question with and without it. Which folder Steam uses, and the free memory. The test pictures are deleted. For package 23. | NOT RUN |
| P118-B0-SWAP | God of War alone, one question: free memory and swap every second. No fix waits for this. | NOT RUN |
| P118-B0-STEPS-BACK | On a build that has package 3: two long answers, and what made the page step back. For package 15. | NOT RUN |
| P118-B0-BACK | Everything as in NOW: every setting, the eight chats, the game closed, bonsAI on Main, the claim released. | NOT RUN |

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
| P118-08 | **Crash and boss words.** The roadmap's sentence "Hollow Knight closed by itself" beside a game brings the card. | NOT RUN |
| P118-14 | **The box's own row and menus.** Down after Ask, the paperclip's menu, the Accent menu and Up from the paperclip with a character on, each with the panel's focus lost and not. | NOT RUN |
| P118-15 | **The reading place.** PLACE-2 with a film: no frame at a wrong place. | NOT RUN |
| P118-16 | **The step card, and fast presses.** Two presses 0.15 seconds apart open no keyboard. | NOT RUN |
| P118-18 | **AI tab and AI models box.** A silent stand-in, a broken stand-in and a PC address that does not answer, each at Normal and Large: plain words and the real error below them. | NOT RUN |
| P118-21 | **Waiting times.** The waiting time beside a light game, then beside a heavy one. | NOT RUN |
| P118-27 | **Which game is meant.** The troll question of God of War asked beside Hollow Knight. | NOT RUN |
| P118-29 | **Story endings.** Five new ways of asking about an ending are covered from the first word. The wait of five ordinary questions, with and without the check. | NOT RUN |
| P118-32 | **Board 24's looks.** A look at Normal and Large. | NOT RUN |
| P118-37 | **Settings by asking.** Each setting once, "Undo", a sentence about a game, the panel closed while a card waits, the Kids lock (stand-in), Text size Large, the panel's focus lost. | NOT RUN |
| P118-39 | **Saved Deck walks.** On the last build: the four old walks are gone and the two night walks are saved again. | NOT RUN |
| P118-40 | **Two leftover checks, at the end.** The P84 rows on the Deck's own screen (the touch half too), bonsAI open while the monitor is plugged in, the one owed question of the log check, and a panel first opened on the monitor and then used on the Deck beside a game. | NOT RUN |

**No row yet** for packages 10, 11, 12, 13, 17, 19, 20, 22, 23, 24, 26, 28, 30, 31 and 33 to 36: the work packages give no Deck sentence for them. Their helpers' reports give the Deck steps, and rows are added then. Package 9 has none because its tests are enough.
