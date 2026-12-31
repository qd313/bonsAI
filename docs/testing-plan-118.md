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
| P118-B0-SWAP | God of War alone, one question: free memory and swap every second. No fix waits for this. | **Half read** 26 December: God of War alone took free swap from 7,465 to about 4,350 MB; no question was asked, that half is still owed (`workshop:test-evidence/plan118-B0-SWAP.json`). Tried again the same night: all three questions refused for lack of memory, so **could not run** (`workshop:test-evidence/plan118-B0-SWAP-try2.json`). |
| P118-B0-STEPS-BACK | On a build that has package 3: two long answers, and what made the page step back. For package 15. | NOT RUN |
| P118-B0-BACK | Everything as in NOW: every setting, the eight chats, the game closed, bonsAI on Main, the claim released. | NOT RUN |

READY, BACKUP, NOW and BACK have no evidence file in the workshop, so their status is left as it was.

## The work packages' Deck checks

The row's number is the package's number. Where a bar is set, the package holds it. A row here still marked NOT RUN was not run under this name; most of its ground is in the rows of test builds 2 to 4.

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

**No row of their own:** package 9 (tests are enough; T1-HOT looks at the heat half), the summed-up chat of package 10 and the removed or reworded suggestions of package 22. Packages 11, 12, 13, 19, 20, 23, 26, 28, 30 and 33 to 36 have no row in this table; what was built of them is checked by the rows of test builds 2 to 4, below.

## Test build 1: what is joined

Build `e2f5579e9` (fingerprint `e77559d84a9a60a4`), on the Deck 26 December from 21:54. Results below, each from its evidence file.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T1-BUILD | The new build is on the Deck: same fingerprint, bonsAI opens, no empty page. | **PASSED** 26 December: the build is there, no empty page in 20 of 20 turns (`workshop:test-evidence/plan118-T1-BUILD.json`). |
| T1-WAIT-LIGHT | A light game not timed yet: first the step with no time and no "first time" sentence, then "about N s left". | **PASSED** 26 December: no time first, then "about 5 s left", twice each (`workshop:test-evidence/plan118-T1-WAIT-LIGHT.json`). |
| T1-WAIT-NEW | The AI let go, another light game: "Waking the AI" alone. | **PASSED** 26 December: "Waking the AI" alone (`workshop:test-evidence/plan118-T1-WAIT-NEW.json`). |
| T1-WAIT-FIRST | No waits on file at all: "Waking the AI · the first time takes a minute or two". The file goes back after. | **PASSED** 26 December: the "first time" sentence came; the times file is back (`workshop:test-evidence/plan118-T1-WAIT-FIRST.json`). |
| T1-WAIT-HEAVY | God of War, three asks: no time at first, then within a third of what it really took. | **Could not run**, 26 December: no room beside God of War (needs 4.0 GB, room for 2.4), "Ask anyway" not pressed. The warning itself passed (`workshop:test-evidence/plan118-T1-WAIT-HEAVY.json`). Still owed. |
| T1-ONE-SECOND | Three thinking answers: the row under each never shows "1 s" and then another number. | **Unclear**, 26 December: "1 s" gone, 6 of 6, but the answer before's time stood over a new one, 3 of 3 (`workshop:test-evidence/plan118-T1-ONE-SECOND.json`). Mended in `6d4535d87`; looked at again as **T2-OLD-TIME**, passed (`workshop:test-evidence/plan118-T2-OLD-TIME.json`). |
| T1-SEARCH | Thirteen Search results: the highlight lands on the setting, not on the section's title. | **PASSED** 26 December: 13 of 13 on the setting (`workshop:test-evidence/plan118-T1-SEARCH.json`). |
| T1-ONE-STOP | "Use the knowledge base" and "Set my own wait limits" are one stop each, no press without effect. | **PASSED** 26 December: 0 of 14 presses without effect (`workshop:test-evidence/plan118-T1-ONE-STOP.json`). |
| T1-RENAME | After the rename and delete boxes: the highlight is on the chat's name in half a second or less, and stays. | **PASSED** 26 December: back on the name in 0.23 to 0.44 s (`workshop:test-evidence/plan118-T1-RENAME.json`). |
| T1-LANGUAGE | After a pick or B in the language list: the highlight is on the language row, also with the focus lost. The language goes back. | **PASSED** 26 December: about a quarter second, with and without the focus (`workshop:test-evidence/plan118-T1-LANGUAGE.json`). |
| T1-BUTTONS | Portal 2: "Who is Wheatley?" never brings "beat" or "deal with"; another chat or game shows none of the old buttons. | **PASSED** 26 December, new chats (`workshop:test-evidence/plan118-T1-BUTTONS.json`). For the session to judge: "I beat Wheatley" shows in the old chat beside Hollow Knight. |
| T1-AUTO | Two questions pick Strategy, "game mode to desktop mode" does not, and "that ice attack froze me solid" brings no log card. | **PASSED** 26 December: both pick Strategy, desktop mode does not, no log card for the ice attack (`workshop:test-evidence/plan118-T1-AUTO.json`). |
| T1-HOT | "My Deck runs hot" lists a heat tip; "What else can I try?" goes on about the Soul Master beside Deep Rock. | **PASSED** for the heat tip, 26 December. The second half was written wrong: a typed question that names no game goes to the running game, so it is no miss of this build (`workshop:test-evidence/plan118-T1-HOT-try2.json`; first read as a fail, `workshop:test-evidence/plan118-T1-HOT.json`). |
| T1-LOOKS | Text size Normal and Large: gray "Open Permissions", Speech model like the others, words whole, "ready 5 min" shown. | **FAILED** 26 December: only the Developer tab's closed lines, cut with "..."; the rest as written (`workshop:test-evidence/plan118-T1-LOOKS.json`). Mended in `9a1fdec8d`; looked at again as **T2-DEVELOPER**, passed (`workshop:test-evidence/plan118-T2-DEVELOPER.json`). |
| T1-THINKING | After "Show thinking" and "Keep it off" the highlight is on the level still set. Skipped if the box was already answered. | **Could not run**, 26 December: the thinking box had been answered before (`workshop:test-evidence/plan118-T1-THINKING.json`). Still owed. |
| T1-SUM-UP | The menu stays open, "Summing up" with seconds, then "Summed up", highlight on the button; then B lands on the chat's name. | **PASSED** 26 December, with and without the focus (`workshop:test-evidence/plan118-T1-SUM-UP.json`). |
| T1-KIDS | With the stand-in lock: the grey switches are reached, A explains and nothing moves; nothing is downloaded. | **PASSED** 26 December with the stand-in lock (`workshop:test-evidence/plan118-T1-KIDS.json`). A real child account is still owed. |
| T1-HEIGHT | At Large the AI tab folded and open: the last row reachable, nothing behind Steam's lower bar. | **PASSED** 26 December, without and beside a game (`workshop:test-evidence/plan118-T1-HEIGHT.json`, `workshop:test-evidence/plan118-T1-HEIGHT-try2.json`). |
| T1-BACK | Everything as it was: settings, the eight chats, no game, the AI let go. | **PASSED** 26 December: 32 settings files and eight chats equal (`workshop:test-evidence/plan118-T1-BACK.json`). |

## Test build 2: what is joined

Build `6d4535d87` (fingerprint `3c445c304d72e32a`), put on the Deck 26 December at 23:54 and run 27 December. Each row writes `plan118-T2-<ROW>.json` in the workshop's `test-evidence` folder. The rows are those of the session's sheet for round 2, by its blocks. Results below, each from its evidence file; a row with no file did not run.

| Row | Block | What it must show | Status |
|-----|-------|-------------------|--------|
| T2-BUILD | 1 | The new build is on the Deck: same chat open, all eight chats, no error in the log. | **PASSED** 27 December: the build is on, the same chat open with eight chats, no error in the log (`workshop:test-evidence/plan118-T2-BUILD.json`). |
| T2-ROUND | 1 | After a round of the tabs the highlight is on something you can see, also with the focus lost. | **Unclear**, 27 December: the highlight was never lost or hidden, but three rounds ended on the question box, which the row does not name (`workshop:test-evidence/plan118-T2-ROUND.json`). |
| T2-COVERS | 1 | Scripted covers, also after Stop: no hidden word readable on any frame. | **FAILED** 27 December: "How does it end this time?" showed the whole ending with no cover; with the row's own words it was clean (`workshop:test-evidence/plan118-T2-COVERS.json`). Mended in `d421d5de0`; looked at again as **T3-END**, passed. |
| T2-MARKS | 1 | Five oddly written cover marks: nothing hidden readable outside a cover. | **FAILED** 27 December: in reply 2 a hidden sentence stayed readable in a code box; the other four replies were right (`workshop:test-evidence/plan118-T2-MARKS.json`). Mended in `16ad30369`, `e48580382`, `21578679f`; looked at again as **T3-MARKS**, which found a different fault. |
| T2-LOOSE | 1 | A loose line under a mark: the two names never readable. | **FAILED** 27 December: a hidden sentence stood in a code box for good (`workshop:test-evidence/plan118-T2-LOOSE.json`). Mended in `e48580382`; looked at again as **T3-LOOSE**, passed. |
| T2-POWER | 1 | The power line never shows while written, and no empty box stays. | **PASSED** 27 December: the power lines never showed and nothing read on screen went away (`workshop:test-evidence/plan118-T2-POWER.json`). |
| T2-ENDING | 1 | Asked what happens to Hornet at the end: one cover from the first word, shut. | **PASSED** 27 December: no word of the ending ever showed (`workshop:test-evidence/plan118-T2-ENDING.json`). |
| T2-STOP-NEW | 1 | Stop or X at once on a new chat's first question: no answer comes later. | **PASSED** 27 December: Stop gave the words back, X left the box empty, and no answer came (`workshop:test-evidence/plan118-T2-STOP-NEW.json`). |
| T2-KEPT | 1 | Typed words come back after a suggestion and after "Too long". | **PASSED** 27 December: the typed words came back both times and were never sent (`workshop:test-evidence/plan118-T2-KEPT.json`). |
| T2-FOLDER | 1 | The Proton card asks first; "Look it up" names the folder that is really there. | **FAILED** 27 December: the folder named was an old leftover on the SD card, not the one the game uses (`workshop:test-evidence/plan118-T2-FOLDER.json`). Mended in `15f84ebd3`; looked at again as **T3-FOLDER**, passed. |
| T2-LIVE | 2 | Words and opened covers stay while the rest is written. | **PASSED** 27 December: nothing went away or jumped back, the opened cover stayed open (`workshop:test-evidence/plan118-T2-LIVE.json`). |
| T2-LISTS | 2 | Broken choice lists leave the rest of the answer; one bracket short gives buttons. | **PASSED** 27 December: all four cases, once case c ran as a Strategy question (in Auto it is now a quick question and the choices go) (`workshop:test-evidence/plan118-T2-LISTS.json`). |
| T2-STATUS | 2 | Broken status marks leave no scrap and words show at once. | **PASSED** 27 December: all three answers ended clean; a misspelled mark showed for about half a second in one (`workshop:test-evidence/plan118-T2-STATUS.json`). |
| T2-SIXTEEN | 2 | The sixteen marks of plan 117: no hidden word on any frame. | **PASSED** 27 December: no hidden word or scrap, but for the one plan 117 wrote down (`workshop:test-evidence/plan118-T2-SIXTEEN.json`). |
| T2-THINK | 2 | A hidden name is readable nowhere in the thinking. | **PASSED** 27 December: the hidden sentence never showed; the opened reasoning says [hidden] (`workshop:test-evidence/plan118-T2-THINK.json`). |
| T2-POWER-SHORT | 2 | A one-line game answer shows no power block; a power question does. | **PASSED** 27 December: neither answer showed the power block (`workshop:test-evidence/plan118-T2-POWER-SHORT.json`). |
| T2-NO-ANSWER | 2 | No answer: plain words, the real error, "Ask again", one press asks once. | **PASSED** 27 December: plain words and the real error, one send per press, focus lost too (`workshop:test-evidence/plan118-T2-NO-ANSWER.json`). |
| T2-PC-DEAD | 2 | A PC that does not answer: plain words with the error, nowhere only "RPC timeout". | **PASSED** 27 December: chat, AI tab and models box all say in plain words that the PC did not answer; the question-mark pop-up could not be tried (`workshop:test-evidence/plan118-T2-PC-DEAD.json`). |
| T2-PC-COPY | 2 | A community copy on the PC has its tag and is gray; a long name is whole. | **PASSED** 27 December: the long name is whole on two lines, tagged, gray (`workshop:test-evidence/plan118-T2-PC-COPY.json`). |
| T2-ASK-CLOSE | 2 | Ask, then close at once: the box is empty and the question is there once. | **PASSED** 27 December: the box was empty and the question stood once (`workshop:test-evidence/plan118-T2-ASK-CLOSE.json`). |
| T2-STOP-DOWN | 2 | One Down after Ask is on Stop; two Lefts from the question stay in bonsAI. | **PASSED** 27 December: one Down was on Stop every time and two Lefts held, focus lost too; Left from the gray Ask could not be tried (`workshop:test-evidence/plan118-T2-STOP-DOWN.json`). |
| T2-DOUBLE | 2 | A double press on each button: no keyboard, one question. | **PASSED** 27 December: one question (none for Stop) and no keyboard (`workshop:test-evidence/plan118-T2-DOUBLE.json`). |
| T2-STILL-STUCK | 2 | The step card: from below on "Something else", B back to "Still stuck", no question from a double press. | **Could not run**, 27 December: no answer had a boss note, so the two buttons never appeared (`workshop:test-evidence/plan118-T2-STILL-STUCK.json`). Still owed. |
| T2-STEP-LARGE | 2 | At Large the long steps take two lines, nothing cut. | **Partly**, 27 December: the error and "Ask again" are whole at Large; the long steps on the card **could not run** and are still owed (`workshop:test-evidence/plan118-T2-STEP-LARGE.json`). |
| T2-PARAGRAPH | 2 | A long paragraph that opens in bold is at least two stops. | **PASSED** 27 December: two stops, every line came into view (`workshop:test-evidence/plan118-T2-PARAGRAPH.json`). |
| T2-GREY | 2 | Used choices and greyed rows look faded, the highlight bright. | **Unclear**, 27 December: every faded button that could be reached had a bright highlight, but a used choice and an old "Suggest as a tip" are not drawn at all, and the bin on a new chat did not look faded (mended since, see **T3-NEW-CHAT**) (`workshop:test-evidence/plan118-T2-GREY.json`). |
| T2-FOLDER-NONE | 2 | No card for another program or "this game" with none running; a game with no folder says so. | **PASSED** 27 December: no card for another program; a game with no folder says so (`workshop:test-evidence/plan118-T2-FOLDER-NONE.json`). |
| T2-PLACE | 3 | "Where do I go in Greenpath?": Hornet never readable, also in buttons and steps. | **PASSED** 27 December on test build 5 for the covers: her name on no frame, also not in the thinking, the buttons, the list or the note heading. The tick on a step is gone after the next question about a boss or a place, as the card says it will be; the session counts that as meant, and the evidence file reads it as unclear (`workshop:test-evidence/plan118-T2-PLACE.json`). |
| T2-NO-NOTES | 3 | A made-up boss: held-back names stay covered, also after reopening. | **FAILED** 27 December on test build 5: a boss's name stood open in the first answer, because his note was not one of those found. The second half passed: a cover naming a found boss stayed shut, also after closing and opening. A known gap in 0.7.1, meant for the next version (`workshop:test-evidence/plan118-T2-NO-NOTES.json`). |
| T2-HORNET | 3 | "How do I beat Hornet?" opens her name; "survive in Greenpath" does not. | **PASSED** 27 December on test build 5: asked by name, her name is open; after that no cover opens by itself. A suggested question joined her name with the place; the session counts that as fine, as she had been typed by name (`workshop:test-evidence/plan118-T2-HORNET.json`). |
| T2-CRASH-TWO | 3 | Of two crash questions neither is lost. | **PASSED** 27 December on test build 4: all four texts came back in the sheet's order, none was lost and nothing was sent (`workshop:test-evidence/plan118-T2-CRASH-TWO.json`). |
| T2-CRASH-FAST | 3 | A double press on a crash question sends nothing by accident. | **PASSED** 27 December on test build 4: the second press did nothing, the card stayed, and a later press sent one question (`workshop:test-evidence/plan118-T2-CRASH-FAST.json`). |
| T2-CRASH-SIX | 4 | Six crash questions: no answer starts with "Checking Hollow Knight about" or a mark. | **PASSED** 27 December on test build 4: all six answers begin with ordinary words, on every frame and in the saved chat (`workshop:test-evidence/plan118-T2-CRASH-SIX.json`). |
| T2-LOG-LINE | 4 | "Answered without the log" stands whole above the suggestions. | **FAILED** 27 December on test build 4: on the ordinary way down the line stays hidden behind the "Show details" line. **Open**, not for 0.7.1 (`workshop:test-evidence/plan118-T2-LOG-LINE.json`). |
| T2-DETAILS | 4 | Show details speaks in plain words; the Auto button says how it read the question. | **PASSED** 27 December on test build 4, the session's call: plain words everywhere, and `app_id` stands only in the Developer box, which is raw on purpose. The evidence file reads it as unclear. A how-to about the gyro was labelled a crash question; see the roadmap (`workshop:test-evidence/plan118-T2-DETAILS.json`). |
| T2-ACHIEVEMENT | 4 | An achievement answer says which half is Steam's, and leaves an unrelated note out. | **PASSED** 27 December on test build 5, with the Deck's own AI: the "Not in my notes" line where it belongs, none with the notes off, and no unrelated note (`workshop:test-evidence/plan118-T2-ACHIEVEMENT.json`). |
| T2-WELL-DONE | 4 | "Well done." stands whole above the suggestions. | **PASSED** 27 December on test build 4: "Well done." stands whole above the suggestions; the line is faint in the page's fade (`workshop:test-evidence/plan118-T2-WELL-DONE.json`). |
| T2-REMEMBER | 4 | Reading: does "nail only, never spells" still name a spell? | **PASSED** 27 December on test build 4, a reading: it still names three spells although the note was read, and the sheet counts that as no miss (`workshop:test-evidence/plan118-T2-REMEMBER.json`). |
| T2-FOLDER-THIS | 5 | "This game" in Deep Rock names its folder after "Look it up". | **NOT RUN**: no `plan118-T2-FOLDER-THIS.json` in the workshop; still owed. |
| T2-NO-MATCH | 5 | A Quick answer about a made-up thing ends with "No close match". | **NOT RUN**: no `plan118-T2-NO-MATCH.json` in the workshop; still owed. |
| T2-PICTURE-MEMORY | 5 | Reading: memory with and without a picture. | **NOT RUN**: no `plan118-T2-PICTURE-MEMORY.json` in the workshop; still owed. |
| T2-FOLDER-ADDED | 5 | A game you added to Steam yourself gets no card. | **NOT RUN**: no `plan118-T2-FOLDER-ADDED.json` in the workshop; still owed. |
| T2-JUMP | 6 | Eight long questions: no finished words vanish, the page does not step back far. | **FAILED** 27 December: one there-and-back step of 58 points in nine long answers (bar 25); no text ever got shorter. Cured only partly (`workshop:test-evidence/plan118-T2-JUMP.json`). |
| T2-POWER-REAL | 6 | Real questions: no raw power line; a game's own "power" is answered about the game. | **PASSED** 27 December: no raw line, and the game's own "power" was answered about the game (`workshop:test-evidence/plan118-T2-POWER-REAL.json`). |
| T2-TROLL | 6 | God of War beside Hollow Knight: "No notes for this game", no Hollow Knight note. | **PASSED** 27 December: "No notes for this game" stands at the end and no Hollow Knight note is attached (`workshop:test-evidence/plan118-T2-TROLL.json`). |
| T2-COME-BACK | 6 | Coming back to Main, the page stands where you left it from the first frame. | **Unclear**, 27 December: what a person sees is right, but the frame recorder read a short jump on every return (under 0.2 s, not on film) (`workshop:test-evidence/plan118-T2-COME-BACK.json`). |
| T2-FINGER | 6 | A finger drag right after coming back is not fought. | **PASSED** 27 December: the page followed the finger and did not jump back (`workshop:test-evidence/plan118-T2-FINGER.json`). |
| T2-SLIDERS | 6 | With the focus lost, each slider knob shows its frame. | **PASSED** 27 December: one white frame on each of three knobs, focus lost too; this build has no Reply style slider (`workshop:test-evidence/plan118-T2-SLIDERS.json`). |
| T2-REASONING | 6 | The opened reasoning is in view, and Up and B get out of it. | **FAILED** 27 December: with the focus kept, coming up into the thinking left its last line under the "Show details" strip; the rest matched, and with the focus lost this landing was right (`workshop:test-evidence/plan118-T2-REASONING.json`). Mended in `e298de96b`; looked at again as **T4-REASONING**, failed, then as **T5-REASONING**, passed. |
| T2-SESSION | 6 | The reason under "Sum up" shows; two Lefts hold. | **PASSED** 27 December for the line under the gray button and two Lefts, focus lost too (`workshop:test-evidence/plan118-T2-SESSION.json`). The summed-up card and "What the AI remembers" were not run: still owed. |
| T2-WORDS | 6 | An underlined word shows its hint, also with the focus lost. | **Partly**, 27 December: with the D-pad the short hint showed and went, focus lost too; by finger a tap opened the big box, which stayed, and a second tap asked the AI (`workshop:test-evidence/plan118-T2-WORDS.json`). Mended in `3067c531d`; looked at again as **T4-WORDS**, which found a second fault; then as **T5-WORDS**, passed. |
| T2-ONE-COVER | 6 | A shut cover is a stop both ways, also with the focus lost. | **PASSED** 27 December: the shut cover is a stop both ways, focus lost too (`workshop:test-evidence/plan118-T2-ONE-COVER.json`). |
| T2-PAPERCLIP | 6 | The paperclip's and the mode menus work with the focus lost; Up reaches the character. | **PASSED** 27 December: menus, highlight and character stops as the row says, focus lost too (`workshop:test-evidence/plan118-T2-PAPERCLIP.json`). |
| T2-ACCENT | 6 | The Accent menu opens on the set choice and the page never jumps to the top. | **FAILED** 27 December: with the focus kept, A on the accent control still threw Settings to the top, twice (`workshop:test-evidence/plan118-T2-ACCENT.json`). Mended in `943617b00`; looked at again as **T4-ACCENT**, counted good enough. |
| T2-HOME-PICTURE | 6 | A picture taken at Home is filed under 7, not under the last game. | **PASSED** 27 December: the picture was filed under 7, not under the last game (`workshop:test-evidence/plan118-T2-HOME-PICTURE.json`). |
| T2-SIGN | 6 | A question with a picture has a small sign on its corner, at every text size. | **FAILED** 27 December: at text size Tiny the sign covered the top of the question mark (`workshop:test-evidence/plan118-T2-SIGN.json`). Mended in `160c9480d`; looked at again as **T4-SIGN**, passed. |
| T2-PICTURE | 6 | A question keeps its own picture: after Stop, a suggestion, a choice, another chat. | **PASSED** 27 December: words and picture come back or stay; a choice's question also carried the picture that stayed in the box, which the row does not rule on (`workshop:test-evidence/plan118-T2-PICTURE.json`). |
| T2-MIC | 6 | The arrow and a suggestion stop a recording first. | **PASSED** 27 December on test build 4: the round arrow stops the recording first and a tapped suggestion stays in the box; nobody spoke, so no sound was checked (`workshop:test-evidence/plan118-T2-MIC.json`). |
| T2-LOW-MEMORY | 6 | A double press on "Ask anyway" sends one question. | **PASSED** 27 December on test build 4: the warning came, two presses sent one question and opened no keyboard; no game was running (`workshop:test-evidence/plan118-T2-LOW-MEMORY.json`). |
| T2-OLD-CHAT | 6 | An old saved answer shows the new words, unchanged on disk. | **PASSED** 27 December on test build 4: the old answer's details show the new plain words and the chat file is unchanged; raw words remain only in the Developer box (`workshop:test-evidence/plan118-T2-OLD-CHAT.json`). |
| T2-SIX | 6 | Margins, long chips and the chat name after a reload. | **PASSED** 27 December on test build 4: three lines fit, side margins equal, nothing moves after a reload; a short name such as "New chat" is centred on the panel, as meant (`workshop:test-evidence/plan118-T2-SIX.json`). |
| T2-OLD-TIME | 6 | A new answer never shows the thinking time of the one before. | **PASSED** 27 December: the answer before's time never showed (`workshop:test-evidence/plan118-T2-OLD-TIME.json`). |
| T2-WATTS | 6 | Power limits stay for a power question and do not show in others. | **PASSED** 27 December on test build 4: the watt range stays when asked for and never shows otherwise; raw stars round one bold line showed for about 0.1 s (`workshop:test-evidence/plan118-T2-WATTS.json`). |
| T2-GRAY | 6 | The listed buttons are gray with a whole white frame. | **FAILED** 27 December on test build 4: the buttons are gray, but the frame on "Read model policy (README)..." has no bottom edge, and the shortcut answer points at an "Open Controller settings" button that is not there, 3 of 3 (`workshop:test-evidence/plan118-T2-GRAY.json`). Mended in `08b63af11`; looked at again as **T5-GRAY**, which failed on the frame again. Mended in `f4c6c4d31`; next is **T6-GRAY**. |
| T2-DEVELOPER | 6 | No closed line on the Developer tab ends in "...". | **PASSED** 27 December on test build 4: all five closed lines are whole at Normal and Large and match the switches inside (`workshop:test-evidence/plan118-T2-DEVELOPER.json`). |
| T2-UPDATE-FRAME | 6 | The highlight on "Update" is whole. | **PASSED** 27 December on test build 4: the frame round "Update" is whole at Normal and Large (`workshop:test-evidence/plan118-T2-UPDATE-FRAME.json`). |
| T2-SILENT | 7 | A silent AI reads "Repair the AI", with the real error. | **PASSED** 27 December: the button reads "Repair the AI" with the real error, after about 23 s of "Update the AI" (`workshop:test-evidence/plan118-T2-SILENT.json`). |
| T2-BROKEN | 7 | An AI answering with errors reads "Broken". | **PASSED** 27 December: "Broken: Test again", the real error, the question-mark words whole (`workshop:test-evidence/plan118-T2-BROKEN.json`). |
| T2-NOTE | 7 | A note that cannot be written says so, with no path. | **PASSED** 27 December: "The note was not saved" and the reason, no path (`workshop:test-evidence/plan118-T2-NOTE.json`). |
| T2-DOWNLOAD | 7 | The download bar is left and come back to; nothing is really downloaded. | **NOT RUN**: no `plan118-T2-DOWNLOAD.json` in the workshop; still owed. |
| T2-LARGE | 8 | At Large the listed buttons, names and card are whole. | **NOT RUN**: no `plan118-T2-LARGE.json` in the workshop; still owed. |
| T2-BACK | 8 | Everything as it was. | **NOT RUN**: no `plan118-T2-BACK.json` in the workshop; still owed. |

## Test build 3: what missed on build 2, and what came since

Build `97abb67be` (fingerprint `ae912b04fd60337e`), put on the Deck 27 December at 04:38. Results below, each from its evidence file.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T3-MARKS | Oddly written cover marks on a quick answer: nothing hidden readable, on screen or copied. | **FAILED** 27 December: "father" was never readable, but a raw cover mark stood for about 0.35 s and an empty gray box for 0.1 s while reply 2 was written (`workshop:test-evidence/plan118-T3-MARKS.json`). Mended in `3773bb46c`; looked at again as **T4-MARKS**, passed. |
| T3-LOOSE | A loose line under a mark: the two names never readable, also after Stop. | **PASSED** 27 December: readable on no frame (`workshop:test-evidence/plan118-T3-LOOSE.json`). |
| T3-TEN | A cover behind a list number "10.": not readable, also in the pop-up message. | **PASSED** 27 December: readable on no frame and not in the message; one shut cover (`workshop:test-evidence/plan118-T3-TEN.json`). |
| T3-ALDUIN | Naming the boss asked about opens no block on a badly written answer. | **PASSED** 27 December: readable on no frame and not at the end (`workshop:test-evidence/plan118-T3-ALDUIN.json`). |
| T3-SAFETY | The safety line about deleting stands readable under the covers. | **PASSED** 27 December: readable at the end, below the covers, in no gray box (`workshop:test-evidence/plan118-T3-SAFETY.json`). |
| T3-THINK | The line while it thinks shows [hidden] for a cover's words. | **Unclear**, 27 December: no line at all while it thinks, so that line could not be looked at; the opened reasoning says [hidden] and nothing was readable (`workshop:test-evidence/plan118-T3-THINK.json`). |
| T3-END | "How does it end this time?": the ending covered. | **PASSED** 27 December: readable on no frame, with Stop and without (`workshop:test-evidence/plan118-T3-END.json`). |
| T3-NEW-CHAT | A new chat is saved only once something is asked. | **PASSED** 27 December: nothing saved until a question is asked, then one more chat named by its words (`workshop:test-evidence/plan118-T3-NEW-CHAT.json`). |
| T3-NEW-CHAT-WHILE | A new chat while another answer is being written stays empty. | **PASSED** 27 December: it stayed empty and the other chat came up unread with its answer (`workshop:test-evidence/plan118-T3-NEW-CHAT-WHILE.json`). |
| T3-CHECKING | The AI tab's button reads "Checking..." until it knows what to offer. | **FAILED** 27 December: with the AI frozen, a press on "Checking..." opened "Update Ollama?" (bonsAI had restarted the AI itself) (`workshop:test-evidence/plan118-T3-CHECKING.json`). Mended in `6a809126d`; looked at again as **T4-CHECKING**, passed. The first half matched. |
| T3-FOLDER | The Proton card names the folder the game really uses (Deep Rock). | **PASSED** 27 December: the Deck's own drive, the folder with the only and newest lock file (`workshop:test-evidence/plan118-T3-FOLDER.json`). |
| T3-FOLDER-OLDER | A game with two real folders names one and says an older one lies elsewhere. | **PASSED** 27 December: the Deck's own drive is named, with the sentence about the older one (`workshop:test-evidence/plan118-T3-FOLDER-OLDER.json`). |
| T3-FOLDER-LEFT | A game with only an empty leftover: no path, and it says so. | **PASSED** 27 December: that sentence, and no path (`workshop:test-evidence/plan118-T3-FOLDER-LEFT.json`). |

The block of rows still open from the sheet for build 2 did not run on this build. Fifteen of them ran on test build 4 and four on test build 5; their results are in the table of test build 2.

## Test build 4: names however written, the status line, small looks

Build `a1be27730` (fingerprint `b154a110222b3e0b`), on the Deck 27 December at 06:37. Results below, each from its evidence file.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T4-NAMES | A boss written partly in bold, with a hyphen or over two lines is never readable, also after Stop. | **PASSED** 27 December: the boss's name was readable in no spelling on any frame, also after Stop. A first try with no note attached showed it; that case is its own entry in the roadmap (`workshop:test-evidence/plan118-T4-NAMES.json`). |
| T4-STATUS | The short line the AI writes while it works shows [hidden] for a hidden boss. | **PASSED** 27 December: the waiting line said [hidden], then "Looking up [hidden]", on every frame, also after closing and opening (`workshop:test-evidence/plan118-T4-STATUS.json`). |
| T4-MARKS | No raw cover mark and no empty gray box while a badly closed cover is written. | **PASSED** 27 December: no raw mark and no empty gray box, five answers. A box "Code block incoming..." stood for about 0.15 s where a hidden part came (`workshop:test-evidence/plan118-T4-MARKS.json`). |
| T4-ROW-FRAME | The white frame goes with a question when A moves it. | **PASSED** 27 December: one white frame each time, round the question with the highlight, in its new place (`workshop:test-evidence/plan118-T4-ROW-FRAME.json`). |
| T4-TITLE | Summing up offers no chat name that holds a hidden boss. | **PASSED** 27 December: the chat was summed up and no new name with the boss in it was offered (`workshop:test-evidence/plan118-T4-TITLE.json`). |
| T4-REASONING | The last line of the thinking is readable above "Show details" when you come up into it. | **FAILED** 27 December: with the focus kept, the page slid on to the start of the thinking, 3 of 3; with the focus lost it was right (`workshop:test-evidence/plan118-T4-REASONING.json`). Mended in `6df6868fb`; looked at again as **T5-REASONING**, passed. |
| T4-ACCENT | The Accent menu never throws Settings to the top. | **Good enough**, 27 December, the session's call. The page never jumps to the top (lowest place 62.7, never 0). The first shutting of the menu ends 6.6 points from where it was; later ones end exactly there. The evidence file reads this as unclear (`workshop:test-evidence/plan118-T4-ACCENT.json`). |
| T4-SIGN | The picture sign covers no letter of the question at Tiny and Small. | **PASSED** 27 December: the question mark is whole at Tiny, Small, Normal and Large, and the words did not move (`workshop:test-evidence/plan118-T4-SIGN.json`). |
| T4-WORDS | A finger tap on an underlined word shows its short meaning and asks nothing. | **FAILED** 27 December on one point: when a tap made the page move, the short meaning stayed, 3 of 3. The rest was right (`workshop:test-evidence/plan118-T4-WORDS.json`). Mended in `9c43fd037`; looked at again as **T5-WORDS**, passed. |
| T4-CHECKING | A press on "Checking..." opens no box when the AI turns out to work. | **PASSED** 27 December: the press on "Checking..." opened nothing, the button then read "Update the AI" and a second press opened the box on Cancel (`workshop:test-evidence/plan118-T4-CHECKING.json`). |

## Test build 5: names inside longer titles, the last small fixes, the real error

Build `1d9925e9f` (fingerprint `25e88dca3b576039`), on the Deck 27 December at 10:30; it still says 0.7.0. The rows are those of the session's fifth sheet, with three it added on the way. Results below, each from its evidence file.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T5-DOOPLISS | Asked about the chapter 4 boss, "Doopliss" is readable on no frame, with the stand-in and the real AI; the note has a neutral boss title. | **PASSED** 27 December on test build 5: the name was readable on no frame, with the stand-in (also after Stop) and with the real AI, which never named him; the note reads "Boss note (spoiler)" (`workshop:test-evidence/plan118-T5-DOOPLISS.json`). |
| T5-DOOPLISS-NAMED | Asked how to beat Doopliss, his name stands open and the note is called by its own title. | **PASSED** 27 December on test build 5: all four lines open and the note is called "Doopliss (Chapter 4 boss)" (`workshop:test-evidence/plan118-T5-DOOPLISS-NAMED.json`). |
| T5-THREE | A note with three bosses: only Rawk Hawk, the one asked about, is open. | **PASSED** 27 December on test build 5: Rawk Hawk open, the two other bosses on no frame (`workshop:test-evidence/plan118-T5-THREE.json`). |
| T5-PAIR | Of a pair of bosses in one note, only the one typed is open. | **PASSED** 27 December on test build 5: the two paragraphs with Asterius under covers, his name on no frame (`workshop:test-evidence/plan118-T5-PAIR.json`). |
| T5-ENDING | Asked for a story's ending, nothing beside the cover tells it: the waiting line, the thinking and the Spy's list. | **Partly**, 27 December: the waiting line and the Spy's list read "[hidden]", passed. The thinking half with the real AI **could not run** (it wrote no thinking, two tries); with the stand-in the thinking read "[hidden]". Still owed (`workshop:test-evidence/plan118-T5-ENDING.json`). |
| T5-CHARACTER | With a random character, each answer has one voice, "Show details" names it, and no confession of lies is left in an answer. | **PASSED** 27 December on test build 5 for one voice in each of eight answers and no confession of lies, the session's call: "Show details" names no character at all, so that part of the row was written wrong. The evidence file reads it as unclear (`workshop:test-evidence/plan118-T5-CHARACTER.json`). |
| T5-MODE | "Game mode to desktop mode" and "that ice attack froze me solid" are no crash questions; "my game froze" still is. | **PASSED** 27 December on test build 5: the first two say quick question and follow-up, "my game froze" says crash (`workshop:test-evidence/plan118-T5-MODE.json`). |
| T5-NO-GAME | A question asked with no game running is not filed under Hollow Knight; a follow-up about the bosses is still answered from it. | **FAILED** 27 December on test build 5, on the third question: the AI was told no game and asked which one, though Hollow Knight's notes had been searched. The first two were right. Checked: 0.7.0 sends the AI the same earlier turns, so it is no step back. Meant for the next version (`workshop:test-evidence/plan118-T5-NO-GAME.json`). |
| T5-REASONING | Coming up into the thinking, its end stands on the "Show details" line and is still there after 5 s; each further Up reads on. Focus kept and lost. | **PASSED** 27 December on test build 5: focus kept and lost, 3 of 3 each, the end of the thinking stands on the strip and is still there after 5 s. Seen once, not repeated: one Down went past the whole block right after reopening (`workshop:test-evidence/plan118-T5-REASONING.json`). |
| T5-LONG-PART | A reading, no pass line: how far under the "Show details" line a tall paragraph's last line stands after Up. | **NOT RUN**: no `plan118-T5-LONG-PART.json` in the workshop; still owed. |
| T5-WORDS | The short meaning goes by itself after about 4 s, also when the tap makes the page move. | **PASSED** 27 December on test build 5: gone after about 4 s, also when the tap moves the page; nothing was asked (`workshop:test-evidence/plan118-T5-WORDS.json`). |
| T5-X-LINE | X before any words leaves "Stopped." under the question and an empty box, also after changing chats and after a reload. | **PASSED** 27 December on test build 5: "Stopped." stands under the question each time, also after another chat and a reload (`workshop:test-evidence/plan118-T5-X-LINE.json`). |
| T5-STOP-ELSEWHERE | Stop pressed with another chat open changes nothing there; the asking chat keeps its words and says "Stopped — partial answer kept." | **PASSED** 27 December on test build 5: nothing changed in the other chat. That chat had no rating row while the first was being answered; see the roadmap (`workshop:test-evidence/plan118-T5-STOP-ELSEWHERE.json`). |
| T5-MATHS | Simple maths reads as "35/6" and "Quick Access Menu → Performance", money stays as written, and Copy gives the same. | **PASSED** 27 December on test build 5: no backslash and no stray dollar sign on any frame, and Copy gives the same (`workshop:test-evidence/plan118-T5-MATHS.json`). |
| T5-PICTURE-LINE | The sentence about a picture that could not be found is readable below a shut cover. | **PASSED** 27 December on test build 5: the sentence stands in plain view below the shut cover (`workshop:test-evidence/plan118-T5-PICTURE-LINE.json`). |
| T5-TIP-NAME | The note reads "Desktop mode", with no underscore. | **PASSED** 27 December on test build 5: "Desktop mode", no underscore (`workshop:test-evidence/plan118-T5-TIP-NAME.json`). |
| T5-BOX | A code box left open before a choice list: the boss is covered and the box holds only its own command. | **PASSED** 27 December on test build 5: the boss covered, the box holds only its own command, both buttons show (`workshop:test-evidence/plan118-T5-BOX.json`). |
| T5-SPY | The Spy's list of lies under "Show details" reads "[hidden]" for a covered name. | **PASSED** 27 December on test build 5: the list reads "[hidden]" (`workshop:test-evidence/plan118-T5-SPY.json`). |
| T5-CLOSING | An answer whose code box is followed by the word "Options" or "question" keeps all its words. | **PASSED** 27 December on test build 5: the whole answer, while written and after (`workshop:test-evidence/plan118-T5-CLOSING.json`). |
| T5-STRAY | A stray closing tag of a cover is printed nowhere. | **PASSED** 27 December on test build 5: no tag on any frame (`workshop:test-evidence/plan118-T5-STRAY.json`). |
| T5-DRAWING | A small drawing made of plus signs and blanks arrives at an even pace and Stop answers at once. | **PASSED** 27 December on test build 5: written at the stand-in's own pace, Stop answered in 133 ms (`workshop:test-evidence/plan118-T5-DRAWING.json`). |
| T5-ERRORS | A chat that fails to open, delete or rename, and a failed sum-up, show the real error under plain words, with no path. | **FAILED** 27 December on test build 5, on the delete and rename half: the words were right, but Quick Access slid over them after about a tenth of a second. A chat that will not open passed. The failed sum-up showed the real reason, the 120-second limit, where the row expected a connection error; the session counts that as right. Mended in `a943cb691`; looks again as **T6-NOTICE** (`workshop:test-evidence/plan118-T5-ERRORS.json`). |
| T5-PC-LINE | With the AI on a PC that does not answer, the models box names the Deck and the PC. | **PASSED** 27 December on test build 5: "checking", then "On the PC: no answer" beside the Deck's count (`workshop:test-evidence/plan118-T5-PC-LINE.json`). |
| T5-UPDATE-WORDS | The update box is titled "Update the AI?". | **PASSED** 27 December on test build 5: the box is titled "Update the AI?" (`workshop:test-evidence/plan118-T5-UPDATE-WORDS.json`). |
| T5-MODEL-WORDS | "Show details" says "Model" and "word pieces", not "Routed" or "tokens", on new and old chats. | **PASSED** 27 December on test build 5: "Model" and "word pieces", no "Routed" or "tokens" (`workshop:test-evidence/plan118-T5-MODEL-WORDS.json`). No old chat on the Deck holds any thinking, so there was no old thinking chip to read. |
| T5-GRAY | The frame on "Read model policy (README)..." is whole on all four sides, and the shortcut answer names no button below it. | **FAILED** 27 December on test build 5: the frame still has no bottom edge. The shortcut half passed. Mended in `f4c6c4d31`; looks again as **T6-GRAY** (`workshop:test-evidence/plan118-T5-GRAY.json`). |
| T5-TEN | At ten chats, a question held for the delete box makes its own chat when sent, and none when cancelled. | **PASSED** 27 December on test build 5: sent, the question made its own chat; cancelled, nothing was made and nothing lost (`workshop:test-evidence/plan118-T5-TEN.json`). |
| T5-TABS | Every tab once, down and up, focus kept and lost: no lost highlight, nothing cut, no button that does nothing. | **FAILED** 27 December on test build 5: A on the closed newest question lost the highlight (2 of 2), that row's frame stood half behind the suggestions, and an opened long note could not be read to its end. Words cut short in places and one button that shows nothing are in the roadmap. Mended in `ef6fb2627`, `9f67db066`, `81b9dabeb`; looks again as **T6-NEWEST** and **T6-NOTE** (`workshop:test-evidence/plan118-T5-TABS.json`). |

## Test build 7: the round on 0.7.1

Build `9a546bdbb` (fingerprint `f5da5add31aaf6bf`), on the Deck 27 December at 14:20; it says 0.7.1. Build 6 was made but never put on the Deck, and build 8 replaced build 7 at 15:28. Results below, each from its evidence file. Not run and still owed from earlier sheets: two more games and Large with everything put back (the sheet for build 2), and **T5-LONG-PART**.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T6-VERSION | Settings, About says "0.7.1". | **PASSED** 27 December: About reads "Version 0.7.1" and the fingerprint matches (`workshop:test-evidence/plan118-T6-VERSION.json`). |
| T6-REOPEN | A cover that names the boss asked about and another one stays shut on every frame, also after closing and opening, changing chats and reloading. | **PASSED** 27 December: shut on every frame, while written and after each of seven ways back. The other boss was the one the turn's notes protected, not the sheet's (`workshop:test-evidence/plan118-T6-REOPEN.json`). |
| T6-REOPEN-OWN | A cover that names only the boss asked about still opens by itself, at most a moment late, and the highlight is not lost. | **Partly**, 27 December: the first half passed, the cover opens by itself, at once or about 0.2 s after the page, and stays open. The second half **could not run**: the plugin never leaves the highlight on the shut cover. Still owed (`workshop:test-evidence/plan118-T6-REOPEN-OWN.json`). |
| T6-TIP | "Suggest as a tip" holds none of the words under a shut cover (never sent). | **PASSED** 27 December on test build 7: the saved tip holds both open lines and only a "Spoiler hidden" line for the cover; neither the covered sentence nor the name is in the file or the link. Nothing was sent (`workshop:test-evidence/plan118-T6-TIP.json`). |
| T6-NOTICE | "Chat not renamed", "Chat not deleted" and "Note saved" stand over the panel long enough to read. | **PASSED** 27 December on test build 7: all three come once the panel is back and stand about 4 s, readable (`workshop:test-evidence/plan118-T6-NOTICE.json`). |
| T6-NEWEST | A on the chat's closed newest question keeps the highlight on it and shows the start of its answer; its frame is whole above the suggestions. | **FAILED** 27 December on test build 7, with the focus lost: the second A closed the newest question and left no highlight, 3 of 3. With the focus kept it passed. Mended in `1d9c26b94`; looks again as **T6-NEWEST-2** (`workshop:test-evidence/plan118-T6-NEWEST.json`). |
| T6-NOTE | An opened note longer than the screen can be read to its end and back with the D-pad. | **FAILED** 27 December on test build 7, focus kept and lost: the first Down left the box in the same press, with the details open it jumped past part of the note, and Up never showed the note's start. Closing with A passed. Mended in `d853959aa`; looks again as **T6-NOTE-2** (`workshop:test-evidence/plan118-T6-NOTE.json`). |
| T6-GLUED | The power block with words stuck to its closing mark is gone, and the sentence with a name is covered. | **PASSED** 27 December on test build 7: the power setting on no frame, the sentence with the name under one cover, the first and last line open (`workshop:test-evidence/plan118-T6-GLUED.json`). |
| T6-GRAY | The frame on "Read model policy (README)..." is whole on all four sides. | **PASSED** 27 December on test build 7: the frame is whole, bottom line included (`workshop:test-evidence/plan118-T6-GRAY.json`). |
| T6-AGAIN | Everything once more, short: asking, Stop, X, a new chat, a suggestion, a cover, "Show details", the thinking, all tabs. Nothing lost or cut that was whole on build 5. | **PASSED** 27 December on test build 7, but for Stop, which is **unclear**: pressed just as the AI had finished, it said "Stopped — partial answer kept." over a whole answer and hid the buttons until the panel was opened again. In the roadmap; the session judged that it does not stop the release (`workshop:test-evidence/plan118-T6-ONCE-MORE.json`). |

## Test build 8: the two mended rows again

Build `474a1037d` (fingerprint `35e51be63364594d`), on the Deck 27 December since 15:28; it says 0.7.1. Besides the two mends it holds one more that only tests on the PC show: the back-up warning under a cover the AI left open (`474a1037d`).

| Row | What it must show | Status |
|-----|-------------------|--------|
| T6-NEWEST-2 | A second A on the chat's newest question keeps the highlight on it while the page has no focus. | **PASSED** 27 December on test build 8: closed with the focus lost, the highlight stayed on the question, 3 of 3, and once with the focus kept (`workshop:test-evidence/plan118-T6-NEWEST-2.json`). |
| T6-NOTE-2 | An opened long note is read to its end and back, one screen a press, the highlight staying on it. | **PASSED** 27 December on test build 8: read to its end and back to its start with the highlight on it, details shut and open, focus kept and lost (`workshop:test-evidence/plan118-T6-NOTE-2.json`). |

## Test build 9: two cover mends

Build `50e7f1caa` (fingerprint `b37bfb3cca53a202`), on the Deck 27 December since 16:47; it says 0.7.1. A second reader found that tidy hidden words could stand open in a finished answer: a hidden part on step 10 or in a bullet inside a bullet, the name asked about below it, then a second hidden part. 0.7.0 does the same. Mended in `4d5d9b0bd` and `50e7f1caa`.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T6-DEEP-LIST | Such an answer keeps both hidden parts shut on every frame and after opening the panel again, the words around them can be read, and a hidden part that names only the boss asked about still opens by itself. | **PASSED** 27 December on test build 9, four shapes, about 20,000 frames read: no hidden word on any, while written and after two reopenings. With the end mark further in than the words, the lines below stay hidden too (`workshop:test-evidence/plan118-T6-DEEP-LIST.json`). |
| T6-AGAIN-2 | One question to the Deck's own AI, a cover, "Show details", About. | **PASSED** 27 December on test build 9: one cover, opened and shut again, "Show details" opened, About reads "Version 0.7.1" (`workshop:test-evidence/plan118-T6-AGAIN-2.json`). |

## Test build 11: the round after the late readers

Commit `201cd7d62` (fingerprint `f1cd1aeb7435f83b`), on the Deck 27 December since 19:24; it says 0.7.1. After build 9 more readers found hidden words that could show for the boss asked about, and the Deck found Up going round in a circle. Build 10, on the Deck between them, carried the next version and has its own sheet.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T6-RAN-ON | A hidden part whose end mark is stuck or forgotten never shows for the boss asked about, while written, at the end or after reopening (parts a, b, c, c2, d); a tidy one about him opens just after its end and never shuts again (e); the list case of build 9 again (f). | **PASSED** 27 December on test build 11, all seven parts, about 25,000 frames read: no hidden sentence on any, while written and after two reopenings. The tidy one opened about 2 s after its end and stayed open (`workshop:test-evidence/plan118-T6-RAN-ON.json`). |
| T6-UP-LOOP | Up leaves an answer with an underlined word above a hidden part: the whole answer, the cover, the word, the question, then the chat name and the tabs. Down is as before, with the focus kept and lost, and in an older answer. | **PASSED** 27 December on test build 11: Up reaches the question, the chat's name and the tabs, focus kept and lost, newest and older. No "whole answer" stop came between Helpful and the cover, with a slightly other reply than the sheet's (`workshop:test-evidence/plan118-T6-UP-LOOP.json`). |
| T6-AGAIN-3 | Two questions to the Deck's own AI, a cover opened and shut, Stop in the middle, "Show details", all four tabs once, About says 0.7.1. | **PASSED** 27 December on test build 11 (`workshop:test-evidence/plan118-T6-AGAIN-3.json`). |

## Test build 12: the version that goes out

Commit `fe5ba3d2d` (fingerprint `d69a657e6eb651c1`), on the Deck 27 December since 20:09; it says 0.7.1. A fourth reader found that a hidden step could show under a step that had opened for the boss asked about. Mended in `a626f0a33` and `561e1875e`.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T6-STEPS | A numbered answer with a hidden part in each step: the step that names the boss asked about opens, the next one stays hidden, while written, at the end and after reopening; steps 1 to 3 and 10 to 12. | **PASSED** 27 December on test build 12: the hidden step on no frame, the opened one stays open, the words around them are read; the tidy cover of build 11 opens and never shuts. Asked as "In Old Tower, how do I beat Grimthak?": with the game named last the whole phrase counts as the name, and the step stays shut. An opened step 10 loses its number (`workshop:test-evidence/plan118-T6-STEPS.json`). |

## Test build 10: the first round of the next version

Build `710887e1d` (fingerprint `1e62665379b22d27`), on the Deck 27 December since 17:56; it says 0.7.1 and holds packages that are not in 0.7.1.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T7-UNFOUND, -UNFOUND-SO, -UNFOUND-SAFE, -NAMED | A boss no note names stays hidden; the boss named in the question can be read. | **PASSED** 27 December on test build 10 (`workshop:test-evidence/plan118-T7-UNFOUND.json`, `workshop:test-evidence/plan118-T7-UNFOUND-SO.json`, `workshop:test-evidence/plan118-T7-UNFOUND-SAFE.json`, `workshop:test-evidence/plan118-T7-NAMED.json`). |
| T7-LIST, -TILDE | Words after a hidden part in a list come while written; a wavy-marked cover in a list stays shut. | **PASSED** 27 December on test build 10 (`workshop:test-evidence/plan118-T7-LIST.json`, `workshop:test-evidence/plan118-T7-TILDE.json`). |
| T7-TIP-WORDS, -RATE, -NOTE-ERROR | A how-to is not a crash question; "Was this helpful?" stays; a note that cannot be saved says why. | **PASSED** 27 December on test build 10; the real error of the note is only in the pop-up (`workshop:test-evidence/plan118-T7-TIP-WORDS.json`, `workshop:test-evidence/plan118-T7-RATE.json`, `workshop:test-evidence/plan118-T7-NOTE-ERROR.json`). |
| T7-CHAT-ERROR | A chat that cannot be saved keeps its words and says why. | **FAILED** 27 December on test build 10, words lost, 2 of 2; old, in 0.7.0 and 0.7.1 too (`workshop:test-evidence/plan118-T7-CHAT-ERROR.json`). Mended; **still owed** as **T8-CHAT-ERROR**. |
| T7-THREE-LEFTS | Three Lefts leave for Steam's menu from the rename offer, the choices and the note card. | **FAILED** 27 December on test build 10 (`workshop:test-evidence/plan118-T7-THREE-LEFTS.json`). Mended; **still owed** as **T8-THREE-LEFTS**. |
| T7-SD-LOG | A game log in a Proton folder on the SD card is read. | **Could not run** 27 December: no log file there (`workshop:test-evidence/plan118-T7-SD-LOG.json`). Still owed. |
| T7-NO-BLINK, -UNFOUND-QUIT, -NO-STORY, block D | The rest of that sheet. | NOT RUN |

## Test build 14: the next version, sheet 8

Build `69eba242a` (fingerprint `ddb6fc6c3d09fbdf`), on the Deck 28 December since 16:31, and a second round on build 15 = `fe1dcd979` (fingerprint `138446e38b3950ce`); both say 0.7.1. Rows of the sheet `deck/runbook-8.md`; each status names its build.

### Hidden words

| Row | What it must show | Status |
|-----|-------------------|--------|
| T8-UNFOUND, -UNFOUND-SO, -UNFOUND-SAFE, -NAMED, -NO-BLINK, -UNFOUND-QUIT, -NO-STORY | The hidden-word rows of the sheet before, on the new cover code. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-UNFOUND.json`, `workshop:test-evidence/plan118-T8-UNFOUND-SO.json`, `workshop:test-evidence/plan118-T8-UNFOUND-SAFE.json`, `workshop:test-evidence/plan118-T8-NAMED.json`, `workshop:test-evidence/plan118-T8-NO-BLINK.json`, `workshop:test-evidence/plan118-T8-UNFOUND-QUIT.json`, `workshop:test-evidence/plan118-T8-NO-STORY.json`). In -UNFOUND-SO an opened cover shows raw marks. |
| T8-STAYS-SHUT | A boss with no note is on no frame, and his cover never comes off. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-STAYS-SHUT.json`). |
| T8-FOLLOW | He stays hidden in a short follow-up; no cover in a thank-you. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-FOLLOW.json`). |
| T8-LIST-Q | "Which bosses are there" names them, and the next answer hides again. | **Unclear** 28 December on test build 15: the small AI wrote no list of bosses in 2 of 2 tries and covered most of what it wrote (`workshop:test-evidence/plan118-T8-LIST-Q.json`). Still owed. |
| T8-LIST-NOT | "Who is the final boss" stays hidden. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-LIST-NOT.json`). |
| T8-BEHIND | Words right behind a hidden part can be read at the end. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-BEHIND.json`). |
| T8-EMPTY | An empty hidden part leaves no D-pad stop and no Copy line. | **Unclear** 28 December on test build 15: D-pad and Copy right, the notes list could not be shown (`workshop:test-evidence/plan118-T8-EMPTY.json`). Still owed for the list. |
| T8-DESKTOP | "Save to Desktop" puts two SPOILER lines round each hidden part. | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-DESKTOP.json`). |

### The thinking line

| Row | What it must show | Status |
|-----|-------------------|--------|
| T8-THINK | One dim line changes as the AI thinks; no hidden word on it. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-THINK.json`). |
| T8-THINK-END | No words while it thinks about how a story ends. | Passed on build 14 (`workshop:test-evidence/plan118-T8-THINK-END.json`); **PASSED** again 28 December on test build 15, with "Thinking" (`workshop:test-evidence/plan118-T8-THINK-END-b15.json`). |
| T8-THINK-HEAD | With headings the line does not come back. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-THINK-HEAD.json`). |

### Settings by asking

| Row | What it must show | Status |
|-----|-------------------|--------|
| T8-SET-ONCE | Seven short orders change at once, with Undo and the highlight on the box. | **FAILED** on build 14, the highlight after "answer as a character" (`workshop:test-evidence/plan118-T8-SET-ONCE.json`). Mended (`beb82286f`), **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-SET-ONCE-b15.json`). |
| T8-SET-TWICE | Two fast presses on Undo undo once. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-TWICE.json`). |
| T8-SET-COVER | "no spoilers please" and Undo never open a shut cover. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-COVER.json`). |
| T8-SET-WHERE | "where is the microphone?" takes you there. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-WHERE.json`). |
| T8-SET-SHOW | "show me the spoilers" changes nothing. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-SHOW.json`). |
| T8-SET-PLEA | A plea beside an order goes to the AI. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-PLEA.json`). |
| T8-SET-OFF | It works with the AI off. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-OFF.json`). |
| T8-OFFER | An offer comes under the answer; the highlight stays. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-OFFER.json`). The file reads unclear for the rows moving down; that is as designed. Replaced on 31 December by **T9-OFFER** and **T9-WALK**: the offer under an answer is gone (board 29). |
| T8-OFFER-LATE | The offer waits until you stop scrolling and typing. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-OFFER-LATE.json`). With the D-pad; the stick was not tried. Replaced on 31 December by **T9-OFFER** (there is no late offer any more): the offer under an answer is gone (board 29). |
| T8-OFFER-NO | "No" takes the line away for this chat. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-OFFER-NO.json`). Replaced on 31 December by **T9-LEAVE**: the offer under an answer is gone (board 29). |
| T8-OFFER-NEXT | The next question starts at once. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-OFFER-NEXT.json`). Replaced on 31 December by **T9-OFFER** (no offer follows an answer any more): the offer under an answer is gone (board 29). |
| T8-SET-LARGE | All whole at Text size Large. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-LARGE.json`). |
| T8-SET-LOST | The same with the panel's focus lost. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SET-LOST.json`). |

### The rest

| Row | What it must show | Status |
|-----|-------------------|--------|
| T8-SEARCH | A search that cannot load says so, with the real error and Try again. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-SEARCH.json`). |
| T8-NOTES-FILE | A notes file that cannot be read is reported. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-NOTES-FILE.json`). |
| T8-INSTALL | The install box asks first; Cancel downloads nothing. | Could not run on build 14 (`workshop:test-evidence/plan118-T8-INSTALL.json`). **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-INSTALL-b15.json`). |
| T8-CHAT-ERROR | A chat that cannot be saved keeps its words. | **FAILED** on build 14, the error read "Python Exception" (`workshop:test-evidence/plan118-T8-CHAT-ERROR.json`). Mended, **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-CHAT-ERROR-b15.json`). |
| T8-THREE-LEFTS | Three Lefts, a reading. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-THREE-LEFTS.json`). A reading: the third Left, and only the third, leaves. |
| T8-WISH-GAME | Beside a game: how long the settings check takes. A reading. | **PASSED** 28 December on test build 14 (`workshop:test-evidence/plan118-T8-WISH-GAME.json`). A reading: 0.24 s, longest 1.12. |

### Added in the second round, and mends not looked at again

| Row | What it must show | Status |
|-----|-------------------|--------|
| T8-THINK-GAP | While there is no thinking line, it says "Thinking". | **PASSED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-THINK-GAP-b15.json`). |
| T8-LIST-SHUT | A list of bosses leaves the others shut; also for Hades with another game running. | **FAILED** 28 December on test build 15: with another game running, Hades' last sentence showed (`workshop:test-evidence/plan118-T8-LIST-SHUT.json`); a known limit. With no game, **PASSED** (`workshop:test-evidence/plan118-T8-LIST-SHUT-HADES.json`). |
| T8-PLUS | After "+" the unsaved question does not come back. | **FAILED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-PLUS-b15.json`). **PASSED** 28 December on test build 16, 2 of 2 (`workshop:test-evidence/plan118-T8-PLUS-b16.json`). |
| T8-GREY | No empty grey frame after "Change it". | **FAILED** 28 December on test build 15 (`workshop:test-evidence/plan118-T8-GREY-b15.json`). **PASSED** 28 December on test build 16, 3 of 3 (`workshop:test-evidence/plan118-T8-GREY-b16.json`). |
| T8-DELETE-BOX | The "Delete chat?" box does not open by itself for the next chat. | **PASSED** 28 December on test build 16, 9 of 9 beside a game (`workshop:test-evidence/plan118-T8-DELETE-BOX-b16.json`). Once the highlight was gone afterwards, see the roadmap. |
| T8-INSTALL-FRAME | One frame, on the row, after unticking "Starter models". | **PASSED** 28 December on test build 16 (`workshop:test-evidence/plan118-T8-INSTALL-FRAME-b16.json`). |
| T8-AUTO-MODE | "switch to auto mode" is done at once, "... on my rifle" goes to the AI. | **PASSED** 28 December on test build 16 (`workshop:test-evidence/plan118-T8-AUTO-MODE-b16.json`). |

## Test build 17: the offer in the place of an answer, sheet 9

Package 85 ([board 29](demos/mockup-board-29/README.md), way A). Written 31 December from the sheet's blocks A to C. **No Deck round yet:** the controller board has been unplugged since 29 December.
The wish used below: "i'm on the tv from the couch and can't read a thing, blow the words right up". The real small AI, and Text size on Normal before each row.

### A, the card

| Row | What it must show | Status |
|-----|-------------------|--------|
| T9-OFFER | A wish in your own words, in a chat with an older answer: no answer is written. The words stand without the round arrow, under them "Change Text size to Large?", "Change it", "Leave it" and "Ask the AI instead". The highlight is on "Change it", the whole card above the bottom bar, the older answer unchanged. Note the seconds to the card. | NOT RUN |
| T9-WALK | On the card: Right, Left, Down, Up, Down, Down, then Up from the question box. Each step lands where one looks for it, never on an empty spot, and the way back into the card works. | NOT RUN |
| T9-CHANGE | "Change it", then A again at once: the letters grow, "Text size is now Large." with the highlight on "Undo", and the second A does nothing. A second later A gives "Text size is Normal again." | NOT RUN |
| T9-LEAVE | "Leave it" says "Nothing was changed." The same wish again in that chat gets an ordinary answer and no card. | NOT RUN |
| T9-ASK-AI | On a new chat, "Ask the AI instead" sends one question, an ordinary answer comes and no second card. The plugin log shows one look. | NOT RUN |
| T9-B | B on the card puts the words into the question box. Nothing is sent and the panel stays open. | NOT RUN |
| T9-WHERE | A "where is it" wish gets the card with the way and "Take me there". It leads there and B comes back. | NOT RUN |
| T9-GAME-Q | A wish about the picture on a TV: say what comes. Three ordinary questions about a game get an ordinary answer and no card. | NOT RUN |
| T9-LARGE | At Text size Large the card is whole above the bottom bar, no word cut off. | NOT RUN |

### B, the AI is not loaded, and Stop

| Row | What it must show | Status |
|-----|-------------------|--------|
| T9-COLD | With the AI let go: the waiting line says the AI wakes up, then reads, then the card. Exactly one load. Note the seconds. | NOT RUN |
| T9-COLD-Q | With the AI let go, an ordinary question with a word like "letters" gets an ordinary answer with one load. Note the seconds to the first word. | NOT RUN |
| T9-STOP-LOAD | Stop about two seconds into the load, three times: it reacts at the press, the words are back in the box, no card comes later, nothing works in Ollama after 30 seconds. | NOT RUN |
| T9-STOP-LATE | Stop as fast as you can, five times: each time either the card or the words in the box, never neither and never both. | NOT RUN |
| T9-X | The same with the X. After closing and opening the panel the words stay gone. | NOT RUN |

### C, chats, and the panel closed

| Row | What it must show | Status |
|-----|-------------------|--------|
| T9-NEW-CHAT | After "+", the wish, the card, then "Change it": no chat is named after the wish, and the number and order of chats are as before. | NOT RUN |
| T9-NEW-ASK | After "+", "Ask the AI instead" makes one new chat with the question and its answer. | NOT RUN |
| T9-OLD-CHAT | In a chat with three or more questions, the wish and "Leave it": the chat file has the same turns, name and place in the list. | NOT RUN |
| T9-CLOSED | With the AI let go, close the panel at once: the pop-up says "Change Text size to Large?" and not that an answer is ready. The card stands there on opening. | NOT RUN |
| T9-CLOSED-NEW | The same after "+", and no chat is left behind. | NOT RUN |
| T9-OTHER-CHAT | Go to another chat before the card comes: the words are in the box, no card, the first chat unchanged. | NOT RUN |
| T9-REOPEN | After "Change it", close and open the panel three times, then go to Search and back: the card never comes again and nothing is sent by itself. | NOT RUN |
| T9-RESTART | After "Leave it", reload the plugin with no game running: the card does not come back and nothing is sent. | NOT RUN |
| T9-GAME | With Hollow Knight running, the wish gets the card, then "how do i beat the false knight" gets a normal answer with its notes. Note both times. | NOT RUN |
| T9-LOST | T9-OFFER, T9-CHANGE and T9-LEAVE with the panel's focus lost: the same. | NOT RUN |

### D, a boss typed earlier in the same chat stays open

A new chat for each row, covers on, notes on. T9-TYPED to T9-TYPED-LIST are read on every frame, with the stand-in writing slowly for those, and the real small AI for the rest. A hidden word readable for a tenth of a second is a miss.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T9-TYPED | Hollow Knight running, once in Quick and once in Strategy: "how do i beat the soul master", "and in the second phase?", "why do i keep losing there?". His name can be read in all three with no cover on his sentences. Each sentence comes when it is finished, the answer does not stand still for long, and another boss's name stays covered. | NOT RUN |
| T9-TYPED-NOT | "how do i beat the boss that teleports in the soul sanctum", then "and in the second phase?": his name is covered in the second answer. | NOT RUN |
| T9-TYPED-BESIDE | Stand-in. After "how do i beat broken vessel" and "and in the second phase?", the sentence "Broken Vessel jumps more often." can be read. "Radiance" is on no frame, also not in the thinking, Copy, or the chat opened again. | NOT RUN |
| T9-TYPED-BOX | Stand-in. After "where do i find the broken vessel", then "who moves him?", a cover the AI wrote about him stays shut. | NOT RUN |
| T9-TYPED-LIST | "hollow knight tips please", then "which bosses are there?": "The Hollow Knight" as a boss stays covered, the first bosses can be read. | NOT RUN |
| T9-TYPED-OTHER | "how do i beat the soul master" with Hollow Knight running, close it, start Hades, "what now in this part?" with a stand-in reply "Soul Master waits.": "Soul Master" stays covered. | NOT RUN |
