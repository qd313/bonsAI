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

Build `e2f5579e9` (fingerprint `e77559d84a9a60a4`), on the Deck 26 December from 21:54. Results below, each from its evidence file.

| Row | What it must show | Status |
|-----|-------------------|--------|
| T1-BUILD | The new build is on the Deck: same fingerprint, bonsAI opens, no empty page. | **PASSED** 26 December: the build is there, no empty page in 20 of 20 turns (`workshop:test-evidence/plan118-T1-BUILD.json`). |
| T1-WAIT-LIGHT | A light game not timed yet: first the step with no time and no "first time" sentence, then "about N s left". | **PASSED** 26 December: no time first, then "about 5 s left", twice each (`workshop:test-evidence/plan118-T1-WAIT-LIGHT.json`). |
| T1-WAIT-NEW | The AI let go, another light game: "Waking the AI" alone. | **PASSED** 26 December: "Waking the AI" alone (`workshop:test-evidence/plan118-T1-WAIT-NEW.json`). |
| T1-WAIT-FIRST | No waits on file at all: "Waking the AI · the first time takes a minute or two". The file goes back after. | **PASSED** 26 December: the "first time" sentence came; the times file is back (`workshop:test-evidence/plan118-T1-WAIT-FIRST.json`). |
| T1-WAIT-HEAVY | God of War, three asks: no time at first, then within a third of what it really took. | **Could not run**, 26 December: no room beside God of War (needs 4.0 GB, room for 2.4), "Ask anyway" not pressed. The warning itself passed (`workshop:test-evidence/plan118-T1-WAIT-HEAVY.json`). Still owed. |
| T1-ONE-SECOND | Three thinking answers: the row under each never shows "1 s" and then another number. | **Unclear**, 26 December: "1 s" gone, 6 of 6, but the answer before's time stood over a new one, 3 of 3 (`workshop:test-evidence/plan118-T1-ONE-SECOND.json`). Mended in `6d4535d87`; still owed, as **T2-OLD-TIME**. |
| T1-SEARCH | Thirteen Search results: the highlight lands on the setting, not on the section's title. | **PASSED** 26 December: 13 of 13 on the setting (`workshop:test-evidence/plan118-T1-SEARCH.json`). |
| T1-ONE-STOP | "Use the knowledge base" and "Set my own wait limits" are one stop each, no press without effect. | **PASSED** 26 December: 0 of 14 presses without effect (`workshop:test-evidence/plan118-T1-ONE-STOP.json`). |
| T1-RENAME | After the rename and delete boxes: the highlight is on the chat's name in half a second or less, and stays. | **PASSED** 26 December: back on the name in 0.23 to 0.44 s (`workshop:test-evidence/plan118-T1-RENAME.json`). |
| T1-LANGUAGE | After a pick or B in the language list: the highlight is on the language row, also with the focus lost. The language goes back. | **PASSED** 26 December: about a quarter second, with and without the focus (`workshop:test-evidence/plan118-T1-LANGUAGE.json`). |
| T1-BUTTONS | Portal 2: "Who is Wheatley?" never brings "beat" or "deal with"; another chat or game shows none of the old buttons. | **PASSED** 26 December, new chats (`workshop:test-evidence/plan118-T1-BUTTONS.json`). For the session to judge: "I beat Wheatley" shows in the old chat beside Hollow Knight. |
| T1-AUTO | Two questions pick Strategy, "game mode to desktop mode" does not, and "that ice attack froze me solid" brings no log card. | **PASSED** 26 December: both pick Strategy, desktop mode does not, no log card for the ice attack (`workshop:test-evidence/plan118-T1-AUTO.json`). |
| T1-HOT | "My Deck runs hot" lists a heat tip; "What else can I try?" goes on about the Soul Master beside Deep Rock. | **PASSED** for the heat tip, 26 December. The second half was written wrong: a typed question that names no game goes to the running game, so it is no miss of this build (`workshop:test-evidence/plan118-T1-HOT-try2.json`; first read as a fail, `workshop:test-evidence/plan118-T1-HOT.json`). |
| T1-LOOKS | Text size Normal and Large: gray "Open Permissions", Speech model like the others, words whole, "ready 5 min" shown. | **FAILED** 26 December: only the Developer tab's closed lines, cut with "..."; the rest as written (`workshop:test-evidence/plan118-T1-LOOKS.json`). Mended in `9a1fdec8d`; still owed, as **T2-DEVELOPER**. |
| T1-THINKING | After "Show thinking" and "Keep it off" the highlight is on the level still set. Skipped if the box was already answered. | **Could not run**, 26 December: the thinking box had been answered before (`workshop:test-evidence/plan118-T1-THINKING.json`). Still owed. |
| T1-SUM-UP | The menu stays open, "Summing up" with seconds, then "Summed up", highlight on the button; then B lands on the chat's name. | **PASSED** 26 December, with and without the focus (`workshop:test-evidence/plan118-T1-SUM-UP.json`). |
| T1-KIDS | With the stand-in lock: the grey switches are reached, A explains and nothing moves; nothing is downloaded. | **PASSED** 26 December with the stand-in lock (`workshop:test-evidence/plan118-T1-KIDS.json`). A real child account is still owed. |
| T1-HEIGHT | At Large the AI tab folded and open: the last row reachable, nothing behind Steam's lower bar. | **PASSED** 26 December, without and beside a game (`workshop:test-evidence/plan118-T1-HEIGHT.json`, `workshop:test-evidence/plan118-T1-HEIGHT-try2.json`). |
| T1-BACK | Everything as it was: settings, the eight chats, no game, the AI let go. | **PASSED** 26 December: 32 settings files and eight chats equal (`workshop:test-evidence/plan118-T1-BACK.json`). |

## Test build 2: what is joined

Build `6d4535d87` (fingerprint `3c445c304d72e32a`), put on the Deck 26 December at 23:54. Each row writes `plan118-T2-<ROW>.json` in the workshop's `test-evidence` folder. The rows are those of the session's sheet for round 2, by its blocks; the first driver has blocks 1 and 2, and 7 if there is time. No result is written here yet, so every row is still owed.

| Row | Block | What it must show | Status |
|-----|-------|-------------------|--------|
| T2-BUILD | 1 | The new build is on the Deck: same chat open, all eight chats, no error in the log. | running |
| T2-ROUND | 1 | After a round of the tabs the highlight is on something you can see, also with the focus lost. | running |
| T2-COVERS | 1 | Scripted covers, also after Stop: no hidden word readable on any frame. | running |
| T2-MARKS | 1 | Five oddly written cover marks: nothing hidden readable outside a cover. | running |
| T2-LOOSE | 1 | A loose line under a mark: the two names never readable. | running |
| T2-POWER | 1 | The power line never shows while written, and no empty box stays. | running |
| T2-ENDING | 1 | Asked what happens to Hornet at the end: one cover from the first word, shut. | running |
| T2-STOP-NEW | 1 | Stop or X at once on a new chat's first question: no answer comes later. | running |
| T2-KEPT | 1 | Typed words come back after a suggestion and after "Too long". | running |
| T2-FOLDER | 1 | The Proton card asks first; "Look it up" names the folder that is really there. | running |
| T2-LIVE | 2 | Words and opened covers stay while the rest is written. | running |
| T2-LISTS | 2 | Broken choice lists leave the rest of the answer; one bracket short gives buttons. | running |
| T2-STATUS | 2 | Broken status marks leave no scrap and words show at once. | running |
| T2-SIXTEEN | 2 | The sixteen marks of plan 117: no hidden word on any frame. | running |
| T2-THINK | 2 | A hidden name is readable nowhere in the thinking. | running |
| T2-POWER-SHORT | 2 | A one-line game answer shows no power block; a power question does. | running |
| T2-NO-ANSWER | 2 | No answer: plain words, the real error, "Ask again", one press asks once. | running |
| T2-PC-DEAD | 2 | A PC that does not answer: plain words with the error, nowhere only "RPC timeout". | running |
| T2-PC-COPY | 2 | A community copy on the PC has its tag and is gray; a long name is whole. | running |
| T2-ASK-CLOSE | 2 | Ask, then close at once: the box is empty and the question is there once. | running |
| T2-STOP-DOWN | 2 | One Down after Ask is on Stop; two Lefts from the question stay in bonsAI. | running |
| T2-DOUBLE | 2 | A double press on each button: no keyboard, one question. | running |
| T2-STILL-STUCK | 2 | The step card: from below on "Something else", B back to "Still stuck", no question from a double press. | running |
| T2-STEP-LARGE | 2 | At Large the long steps take two lines, nothing cut. | running |
| T2-PARAGRAPH | 2 | A long paragraph that opens in bold is at least two stops. | running |
| T2-GREY | 2 | Used choices and greyed rows look faded, the highlight bright. | running |
| T2-FOLDER-NONE | 2 | No card for another program or "this game" with none running; a game with no folder says so. | running |
| T2-PLACE | 3 | "Where do I go in Greenpath?": Hornet never readable, also in buttons and steps. | running |
| T2-NO-NOTES | 3 | A made-up boss: held-back names stay covered, also after reopening. | running |
| T2-HORNET | 3 | "How do I beat Hornet?" opens her name; "survive in Greenpath" does not. | running |
| T2-CRASH-TWO | 3 | Of two crash questions neither is lost. | running |
| T2-CRASH-FAST | 3 | A double press on a crash question sends nothing by accident. | running |
| T2-CRASH-SIX | 4 | Six crash questions: no answer starts with "Checking Hollow Knight about" or a mark. | running |
| T2-LOG-LINE | 4 | "Answered without the log" stands whole above the suggestions. | running |
| T2-DETAILS | 4 | Show details speaks in plain words; the Auto button says how it read the question. | running |
| T2-ACHIEVEMENT | 4 | An achievement answer says which half is Steam's, and leaves an unrelated note out. | running |
| T2-WELL-DONE | 4 | "Well done." stands whole above the suggestions. | running |
| T2-REMEMBER | 4 | Reading: does "nail only, never spells" still name a spell? | running |
| T2-FOLDER-THIS | 5 | "This game" in Deep Rock names its folder after "Look it up". | running |
| T2-NO-MATCH | 5 | A Quick answer about a made-up thing ends with "No close match". | running |
| T2-PICTURE-MEMORY | 5 | Reading: memory with and without a picture. | running |
| T2-FOLDER-ADDED | 5 | A game you added to Steam yourself gets no card. | running |
| T2-JUMP | 6 | Eight long questions: no finished words vanish, the page does not step back far. | running |
| T2-POWER-REAL | 6 | Real questions: no raw power line; a game's own "power" is answered about the game. | running |
| T2-TROLL | 6 | God of War beside Hollow Knight: "No notes for this game", no Hollow Knight note. | running |
| T2-COME-BACK | 6 | Coming back to Main, the page stands where you left it from the first frame. | running |
| T2-FINGER | 6 | A finger drag right after coming back is not fought. | running |
| T2-SLIDERS | 6 | With the focus lost, each slider knob shows its frame. | running |
| T2-REASONING | 6 | The opened reasoning is in view, and Up and B get out of it. | running |
| T2-SESSION | 6 | The reason under "Sum up" shows; two Lefts hold. | running |
| T2-WORDS | 6 | An underlined word shows its hint, also with the focus lost. | running |
| T2-ONE-COVER | 6 | A shut cover is a stop both ways, also with the focus lost. | running |
| T2-PAPERCLIP | 6 | The paperclip's and the mode menus work with the focus lost; Up reaches the character. | running |
| T2-ACCENT | 6 | The Accent menu opens on the set choice and the page never jumps to the top. | running |
| T2-HOME-PICTURE | 6 | A picture taken at Home is filed under 7, not under the last game. | running |
| T2-SIGN | 6 | A question with a picture has a small sign on its corner, at every text size. | running |
| T2-PICTURE | 6 | A question keeps its own picture: after Stop, a suggestion, a choice, another chat. | running |
| T2-MIC | 6 | The arrow and a suggestion stop a recording first. | running |
| T2-LOW-MEMORY | 6 | A double press on "Ask anyway" sends one question. | running |
| T2-OLD-CHAT | 6 | An old saved answer shows the new words, unchanged on disk. | running |
| T2-SIX | 6 | Margins, long chips and the chat name after a reload. | running |
| T2-OLD-TIME | 6 | A new answer never shows the thinking time of the one before. | running |
| T2-WATTS | 6 | Power limits stay for a power question and do not show in others. | running |
| T2-GRAY | 6 | The listed buttons are gray with a whole white frame. | running |
| T2-DEVELOPER | 6 | No closed line on the Developer tab ends in "...". | running |
| T2-UPDATE-FRAME | 6 | The highlight on "Update" is whole. | running |
| T2-SILENT | 7 | A silent AI reads "Repair the AI", with the real error. | running |
| T2-BROKEN | 7 | An AI answering with errors reads "Broken". | running |
| T2-NOTE | 7 | A note that cannot be written says so, with no path. | running |
| T2-DOWNLOAD | 7 | The download bar is left and come back to; nothing is really downloaded. | running |
| T2-LARGE | 8 | At Large the listed buttons, names and card are whole. | running |
| T2-BACK | 8 | Everything as it was. | running |
