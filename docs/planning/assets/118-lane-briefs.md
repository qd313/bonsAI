# Plan 118: the work packages for the helpers

Written 2026-12-25 for [plan 118](../118-bugs-first-and-settings-by-asking.md), at `4db30ed26`. For helpers and for the one running the session, so it uses code names. Causes, files, tests and Deck checks of every bug stand in
[118-bug-facts.md](118-bug-facts.md) (search for the bug's title there), the feature's in [118-settings-facts.md](118-settings-facts.md). The list with the numbers: [118-bug-list.md](118-bug-list.md).
**This page says only what is decided, what goes together and in which order. Where it differs from the facts, it wins.**

**Before any helper starts, every file and line is checked again** at the tip the copies are cut from. 0.7.0 may still get a new panel height, a new name for the library (about 100 lines) and new pictures.

A start message is short: the package's number, the copy's path, the tip it was cut from, the scratch folder, "read `docs/planning/assets/118-lane-briefs.md`: the first section, then your package, then its bugs in the facts page", the model and the effort.

## For every helper

1. [lane-rules.md](../../agents/lane-rules.md) holds. One commit per bug, the failing test first, light checks only.
2. **The hidden-words rule:** a change may shut a cover too early. It never opens one, not for a moment, not while the answer is being written. A package marked **HW** proves it with the made-up-answer comparison plan 117's cover lane used
   (every old answer and 3,000 made-up ones, before and after), and the second opinion reads it before it lands.
3. **Drawn things are copied letter for letter** from the board's source: `docs/demos/mockup-board-25/src/` and, for package 32, `docs/demos/mockup-board-24/src/`. The tab's `settled` list counts too. Board 24 and 25 are all picked (26 December).
4. New names only: AI, Waiting and memory, Spoilers, Speech model, Characters. The library is called **Knowledge base** (picked on 25 December, in 0.7.0). Where the facts page proposes "Game notes", write "Knowledge base".
5. New code goes in new files. No growth limit is raised. A new hook in the Ask hook: `tests/test_ask_hook_order.py` and `tests/contracts/ask-hook-order.json` in the same commit.
6. Anything that moves the highlight: a walk test with Steam's own scroll, one with the panel's focus lost (`src/test-harness/lostFocusPanel.tsx`), a line in `docs/focus-graph.md`.
7. Anything that changes what is sent to the AI is measured on this PC, one change at a time: the questions are written first, by a helper who has not seen the change, and kept from the builder. Three answers each, before and after, judged without knowing which is
   which. The bar is in the package. The PC's one graphics card is shared: take `.scratch/p118/gpu.lock` first.
8. A bug that turns out different from the facts: stop, say so, do not improvise.
9. **Hands off the panel's height:** `deckyHeaderShape.ts`, `useQamPanelHeightGuard.ts`, `tabBodyViewport.ts`, `pageFit.ts`. 0.7.0 settled them after four repairs: whole in 16 of 16 ended games and 16 of 16 openings from another page (26 December, `c388ab055`). If your fix needs one of them, stop and say so: then that whole Deck block runs again (`.scratch/p117/deck/runbook-height.md`).
10. The report ends with the exact Deck steps for your bugs, and one line a player would understand for the changelog.

**Who builds what.** S = Sonnet 5.6, O = Opus 5.6. The effort is one step higher than our table says, as a trial (plan, section 5): S-xh = extra-high, S-h = high, O-h = high.

**Second opinion before landing:** packages 1 to 7, 11, 27, 29, 30, 37.

**This page was read by the second opinion on 25 December** ("go after changes", fifteen of them, all in). Not read closely by it: 4, 10, 12, 18 to 24, 26, 28, 30 to 36, 39, 40.

**How a name gets its cover, because four packages touch it:** the names come from the titles of the notes found for the question (`strategy_spoiler_policy.py:422-491`). The finished answer takes them from the found notes, **the live answer from the text sent to the AI** (`response_verify.py:555`). So a note that was not sent took its cover away while the answer was written. **The 0.7.0 chat cured that the same evening (`fb0c81137`).** Read that commit before 6 and 27. 27 leaves notes out in a new way, so it must hand its names over the same way.

## Order, because of shared files

| File | One after the other |
|---|---|
| `ask/ollama_chat_stream.py`, the live answer and its clean-up | 5, then 1, then 23 (words for a PC), then 18 (no answer arrived), then 11 |
| `ask/ollama_ask_service.py` | 29, then 18, then 23 |
| `power/tdp_intent.py` | 1, then 9 |
| `knowledge/compat_topic_router.py` | 9, then 12 |
| `KnowledgeBaseSection.tsx` | 17, then 18 |
| `ask/game_ai_request.py` | 6, then 27, then 26 |
| `useBonsaiAskOrchestration.ts` | 7, then 37 |
| `MainTabChatTranscript.tsx`, `buildTurnHeaderElement.tsx` | 3, then 21, then 15, then 16, then 37, then 23 (picture mark) |
| The round arrow, "Tell me more", "Still stuck" (the same calls) | 7, then 16 |
| `prompts/ollama_prompts.py`, `ask_topic_instructions.py` | 9, then 11 |
| `spoilers/strategy_spoiler_policy.py` | 6 alone |
| `chats/chat_memory_service.py` | 10 alone |
| `kb_not_in_notes_notice.py`, `notesLineAboveCover.ts` | 27, then 26 |
| `useDidItWork.tsx`, `ChatEndSlot.tsx` | 16, then 37, then 20 ("Well done.") |
| `knowledge_base_chips.py`, `presets.ts` | 22 alone |
| `docs/focus-graph.md` | 36 last |

---

## The first half

**1. The power line. HW. S-xh. At go, right after 5.** Two bugs left, one file. **The third, a cover opened by the clean-up, is cured in 0.7.0 (`15f163da8`): read that commit first and build on it.** Walk the marks in order, as the cover reader does: a power block is taken out only as a line of its own outside every box, or as a box that OPENS
and holds nothing else, also `"tdp_watts": null`. The same walk hides it in the live text, also half written, so no waiting box comes for it. `.scratch/p118/check_power_cover.py` holds eight orders of box, line and cover. All must come out right, live, finished **and stopped** (today only finished answers are cleaned).
Deck: a stand-in reply with code box, power line, cover. A real question that brings the block in the middle: nothing vanishes, no raw line.

**2. Cover marks. HW. S-xh. At go.** Stuck mark: it ends the cover only if no mark alone on its line follows before the next cover. **While the answer is written that later mark has not come yet, so a stuck mark does not end the cover then:** the words after it wait until a new cover opens or the answer ends. First count in the saved answers how often that would hold words up. More than a few: cure only the finished answer and say so in the entry. The old comparison counts this case as "still", not "worse", so report both. Bullet: way (b), after a mark thrown away as too far in, no later lone mark ends the cover. Missing sentence: way (b), on the screen.
If the comparison shows one saved answer that hides more than half of its open words, stop and ask. Deck: the covers script again.

**3. The live screen. HW. O-h. At go.** `buildAnswerSections.tsx`: the last part draws its finished words and covers with the live words or the waiting box under them, in one D-pad stop. It cures two bugs. Then the half-typed cover name at the end of a line. "Watch out" stays as it is.
Test at the Deck's level: replay the recorded frames of build 6 (`plan117-C6-JUMP-*`). Text never gets shorter, page never steps back more than 25 points. Deck: JUMP WHILE WRITING again. **Then the "page steps back" reading for package 15.**

**4. Broken choice lists. HW. S-xh. At go.** The put-back step runs for every way of answering. When nothing else is left, the sentence that exists already. A cover after every broken shape is a test. Deck: the list-scrap stand-in as a plain question.

**5. Status marks. HW. S-xh. First of all.** Take `b93f7d16e` as it is (it applies), run its tests. Then the misspelled closing mark: only spellings of the status mark, never the cover's or the Spy's. Then a wrong closing mark on the next line, while writing, **never reading past a cover's marks.** Deck: six crash questions beside Hollow Knight.

**6. Names of bosses. HW. O-h. At go.** Order: "Name in Place" titles first, **both halves together:** the short name counts as asked for, the place alone stops counting (a leak today), and the short name is what gets covered in the answer, the thinking, the buttons and the list. Title by title: "Dragons in Skyrim" must not cover every dragon. **The one opening that is allowed:** a name the person typed opens that one note. Then the everyday words, the same swap in a list's title and steps, the sentence about buttons in Quick. Of the 75 titles with " in " a list of all of them goes into
the report, each marked name-and-place or not, for the session to read. A swapped step must not lose its tick: compare the words before the swap. The last one changes what is sent: rule 7, no more open story words than before on 20 new questions.
Deck: "where do I go in Greenpath?" with a scripted answer that names Hornet, read letter by letter as it comes. Then the buttons above the box. And the row the 0.7.0 chat still owes: notes held back, a scripted answer that names a boss, read while it is written.

**7. The question box. O-h. At go.** One builder, in this order, one commit each: typed words (`ed7167d48`, mend the one import line and the recorded order, and a picture attached after the press wins), two crash questions, the refused second question, busy (not cleared before it is accepted), Stop gives the picture back together with the words, never without them and never a button's own picture,
a choice button and "Explain" send their own question's picture and leave the box alone, "no picture" is written as an empty list and forgotten on a chat change, recording: stop it first on every button, and place the highlight after the send has started.
The test at line 516 of `retryKeepsBox` changes: a picture in the box stays there. Deck: type, press each kind of button, look at the box. Stop with a picture. Two crash questions.

**8. Crash and boss words. S-xh. At go.** `e932abc26` with the eleven sentences of the facts as "no", "stopped" and "ended" only for the game or "it", a named thrower only with Steam, the desktop, the library or the game. Then forty new sentences by somebody else, half yes, half no: at most two wrong. A miss gets one more try, then `e932abc26` stays out. Then "destroying, killing, wrecking, crushing me" as a boss question,
"the lag is killing me" stays trouble. **New on 26 December:** "Where are you at?" came for 1 of 3 boss and place questions on the Deck (`plan117-H12-ANSWER-AUTO.json`). "How do I get from Greenpath to Fungal Wastes?" was read as a plain question: that is a rule, mend it. "I keep dying to Hornet" was read right, and the AI left the choices out: find out how often on 20 questions, and say what it would take, before anything is built. Deck: the roadmap's sentence beside a game brings the card.

**14. The box's own row and menus. O-h. After readings 1 and 2.** Down after Ask: Steam's move first, as the paperclip's hop does. The paperclip's menu and the Accent menu get the mode menu's cure (`1463b696c`), one small shared hook, and start on the chosen row. Up from the paperclip with a character on.
The Accent menu's page jump only if reading 2 shows who moves the page. Deck: each with the focus lost and not.

**15. The reading place. O-h. After reading 4, and after package 3.** First: when a written answer becomes a saved one, the place moves to its new name. Then one lasting handle for each answer. Then the flashes on coming back: set the page before the first drawing. If Steam still jumps, stop and report the frames, do not hide the chat.
Steps back while writing and the 107 points: only with a cause from the reading. The 29 points were not measured in the right case, so reading 5 comes first. Deck: PLACE-2 with a film, 0 frames at a wrong place.

**16. The step card, and fast presses. O-h. After 15 in the shared files.** A second way into the card from below, onto the last button. B from the card goes back to "Still stuck". Left from the question: way (a), held twice, the third Left leaves, as everywhere. Fast second press: way (a), the box ignores A for half a second, **counted from the moment the highlight arrives, not from the press, with the same listener reading 3 used,**
only if reading 3 shows that it can. Else the highlight goes to Stop, and that is asked with a drawing. Deck: two presses 0.15 s apart, no keyboard.

**18. AI tab and AI models box. O-h. After 1 and 5, and after the first piece of 23.** Picked on board 25: "Repair the AI", the short "?" words, the tag on the PC's copies, long names on two lines. One builder, two stretches. The AI tab: the button while the AI is silent (**a silent AI must stop counting as "no models"**, or the press first offers 6.9 GB of starter models: `OllamaWhereAiRunsSection.tsx:550-569`), amber while bonsAI restarts it (board 21), a back-end mark that tells refused, timed out and bad reply apart, "Check PC IP" only for a PC, no "Starter setup", the reason on two lines.
The box: raw timeouts, the "?" words, the PC's community copies, long names. **The rule for every failure, the maintainer's word of 25 December:** "When it fails, give the error message. Sugar coating it can be annoying for advanced users. We will cater to both." So a person always sees both: plain words AND the real error. The plain words stand on top, the error right below in small letters (picked on board 25, tab 2, `c2-A`).
**Today's text is not the real error:** `request_failed_reply` says "Check the Deck plugin log" and `http_error_reply` says that the body is not copied. The exception's own name and words, or the first words of the AI's error body, go into the reply: at most 240 letters, line breaks and code taken out, the model and the address behind it. The whole text goes to the log, as today. "Ask again" stands under it. "Copy" takes the error along. It never goes to the AI with the chat.
**One place makes the pair of plain words and error,** and every spot on the facts' list uses it, also the AI models box. The raw text is not replaced, it gets its plain words. `KnowledgeBaseSection.tsx:761` looks for the raw words, so check it in the same commit. In a pop-up with one line the plain words stand alone.
Deck: a silent stand-in, a broken stand-in, a PC address that does not answer, each at Normal and Large.

**21. Waiting times. S-h. At go.** Waits are filed for each game, and no time is shown for a game not seen yet. "The first time takes a minute or two" only when nothing at all is on file. Old files stay readable. "1 s": find the step in a test first, then cure it. Deck: beside a light game, then a heavy one.

**27. Which game is meant. HW. S-xh. After 6.** Picked on board 25, tab 6: yes, as drawn. A question that says "in <another game>" gets none of the running game's notes, the AI is told which game is meant, and the line "No notes for this game" shows. **The covers stay on:** the running game's boss names are still covered, live too, and the turn counts as one about a story game whatever runs ("Hide less" still wins). The report lists which game names count. **This is an exception to a locked rule (the running game picks the notes), and the pick allows it.** The two name bugs of the notes roadmap go in as well:
"god of war" counts unless "the" or "a" stands before it, three names keep their tag. Thirty new questions, half of them with in-game things that sound like a game: at most one wrong. A miss gets one more try, then only the two name bugs go in. Deck: the troll question beside Hollow Knight.

**29. Story endings. HW. O-h. At go.** Picked: way B (board 25, tab 5), **the AI itself is asked first whether the question is about how the story turns out.** Only in story games, only when the phrase list has not said yes already, and never when the person allowed spoilers. A yes adds the cover, nothing ever takes one away.
One short call to the chat model that is loaded anyway, yes or no, a few words at most. The waiting line says "Checking for spoilers". Stop ends it within a second. No clear yes or no, an error, or more than five seconds: go on as today.
**Watch the whole wait, not only the check:** the check pushes the prompt the AI has read out of its memory, so the answer after it may take longer to begin. Measure both, with and without, on the Deck.
Bar, fixed here: on 50 new ways of asking about an ending at least 40 covered (11 of 25 today). On 100 ordinary questions at most 4 more covered for nothing than the list alone covers on the same 100. The first word at most 3 seconds later than today with no game, at most 5 beside a light game.
A miss gets one more try with the second opinion, then it stays out and the maintainer hears it with the numbers. Way A (compare with examples) is then drawn again with what was learned. Deck: five new wordings, covered from the first word, and the wait of five ordinary questions.

**17 (its rows) before 37.** See the second half.

**32. Board 24's looks. S-h. At go.** Tabs 2 to 6 are all picked as drawn (25 December). Tab 6, in the 0.7.0 chat: "yes, move ready 5 min to a second line". The white button is one component used in four places. Deck: a look at Normal and Large.

**37. Settings by asking. Two builders. After 7 and the rows of 17.** Cut down by the second opinion: no back-end part, nothing written into the chat.

- **Picked on board 25, tab 1: way B, it changes at once, with "Undo".** A card comes only when nothing is changed: "where is ..." and "show me the spoilers" ("Take me there"). After "Undo" only the line stands there (picked, `c1-B`), no "Ask the AI instead". That button is only on the two cards.
- **37a, the list and the matching. S-xh.** A new file in `src/features/settings/`: for each setting its saved name, its values in the screen's words, its setter, whether it may be changed this way or only shown the way to. A test ties it to the Settings rows and to the Search index, so a moved row turns it red. The matching: the whole sentence must be the request, apart from small words. A game's name, "in game" or one extra noun: no match.
  Only words typed or spoken into the box count, never a suggestion, a choice button or a follow-up. Two settings fit: no match. Showing more spoilers only takes you there.
  **Bar, stricter because nothing is asked first:** two sets of 60 game sentences by two different writers (the twenty of the facts are examples, not the test), and every game question in the project's test lists. **Not one may change a setting or bring a card.** One miss: that wording comes off the list, and a third set of 60 is written. At least 30 of 60 requests must work.
- **37b, the line, the card and the wiring. O-h.** As drawn. It matches on the screen, before the checks for an AI address and for ten saved chats. Never with a picture attached, and never while an answer is being written (Ask is grey then, as today). It saves through the screen's own setter and checks the Kids lock at that moment.
  The line names the setting and what it is now. "Undo" puts back exactly what was there before and stays until the next question. Nothing goes into the chat or to the AI, and the typed sentence never becomes a turn or the chat's name. The highlight goes to the question box, "Undo" is on the way up from it.
  The two cards are built on the crash question's card (`heldLogQuestion.ts`, `useLogQuestionCard.tsx`): that one holds the words before anything is sent, lets them go only once, and puts them back when the panel was closed. "Ask the AI instead" sends the held words as an ordinary question. The card that shows more spoilers starts on "Leave it", because the place it leads to is the switch itself.
  "No spoilers please" and the like: covers on if they are off, else "Hide more". Not the note card. Walks with the focus lost and not.
- Second opinion on both together before landing. Deck: each setting once, "Undo", a game sentence, the panel closed while the card waits, the Kids lock (stand-in), Text size Large, the focus lost.

## The second half

**9. Deck or game. S-xh.** Four of the five gaps. "My deck" in a card game stays. The heat test that wants today's behaviour changes. Deck: tests are enough.

**10. What a chat remembers. O-h.** Two sure ones first (a question that only points back takes the game of the question before it, a summary knows its games). Then three trials under rule 7, each alone: the last two questions written into "which of the two", earlier crash questions without their answers, less of a short earlier answer.
Bars: "asks which two" from 4 of 4 to at most 3 of 15 new chats, the longest shared run under 20 words in 9 of 10 chains, no more wrong answers than before. A trial that misses stays out and its entry is accepted with its numbers.

**11. What the AI is told. HW. S-xh.** "copy" counts as a backup only for saves, files, data or a folder. The word-list note says nothing of screens or tapping. The heading over the notes changes after all: on 26 December an answer kept telling the reader what "the local knowledge base indicates". New words that nobody would quote ("FACTS ABOUT THIS GAME"), in all three places (`ollama_prompts.py:740` reads the old words as a signal). Bar: on 20 questions no answer speaks of a knowledge base, notes or cards, and no more wrong facts than before. One line after the game notes: the person's own notes win.
**The power range: way (2), copied sentences are cut out of the answer, live and finished,** when the question is not about power. Only plain text outside every box and cover is cut, with the marks read in order: a clean-up of this kind opened a cover before. `6132f9c23` and `e99f77c38` are not used, because they lose the limits on 5 of 30 power questions. Bar: no saved leak left, no power question changed.

**12. Mods. S-xh.** A question about a mod and a crash gets the "switch off half" tip first and not the overlay tip. "A mod broke my game" and "my modded Skyrim crashes" count as mod questions. Bar: on 15 new questions the first advice is about mods in 12.

**13. Highlight after the panel lost its focus. O-h. After reading 1.** If Steam's call arrives: one shared cure for the slider, the opened reasoning, the reason under "Sum up" and the short hint, with both calls arriving placed only once. Covers and "tap to hide" get a handle of their own. Out of opened reasoning by Steam's own move. Left on the three rows of the Session panel is held twice.
"Other tabs move in big steps" is left unless the reading shows more than a third of the panel in one step.

**17. Search. S-h. At go, because 37 waits for its rows.** All fourteen rows hand Steam a handle, with a test that fails when a new row has none. Then the way back is kept outside the tab.

**19. Show details and note cards. S-h.** Plain words or no line at all, never a code word. **The Auto button and its box as picked on board 25, tab 6 (`d6`).** The log's box: "The last lines of this log went to the AI with your question." Saved chats keep the old words in their chip lists: draw them with the new ones. A small list of proper names for tips, only for what is drawn: "mark as wrong" uses the raw name.

**20. Small looks. S-h.** Thirteen entries, one commit each. No vowels among the scramble effect's random letters. The highlight on Update gets the room the other buttons have. The license heading takes the new name. Look first: the title of the library's download card, and the six measures the height work named (they may be taken while bonsAI is hidden). "Needs" is rounded up and "room" down. "Clear session..." for the button, because the box's title was picked. The step card may take two lines.

**22. Suggestion buttons. S-xh.** Old lists are emptied, the open chat is sent along and the buttons are asked for again on a chat change. Two suggestions go ("think", "token streaming"), and "What does my model policy allow?" gets the words of the AI models box. "How do I beat ...?" becomes "What should I know about ...?" in games whose names are hidden, until the person has asked how to beat somebody (picked, tab 5).

**23. Pictures. S-xh.** At go: the words for a PC. After reading 6: the folder for a picture with no game, and the memory a picture needs. The picture sign in the bubble is picked (tab 4). **It sits on the bubble's upper right corner, half outside, as a small badge** (picked, `b4-B`, after "We should put the screenshot logo elsewhere in the prompt block"). The same on older questions, with the number when there are two. No D-pad stop, a name for screen readers ("1 screenshot"). It must not be cut by the row above it. Last in the shared file.

**24. Where the highlight comes back. O-h.** The rename box: draw the name at once from a kept copy, bar half a second. The language list: a note at the pick, the highlight goes to the row. The empty round of tabs: only if reading 5 sees it again.

**26. Honest lines under an answer. S-xh. After 27.** For an achievement a note counts only if its title shares a word with the name or Steam's words. The achievement line as picked on tab 6. **No line when the notes are off** (picked: leave it). Two trials: the line on Quick answers for a named thing (bar: not over more than 10 of 1,524 right notes),
and the bare follow-up with plan 116's newer rule (bar: 47 of 48 good notes kept, 38 of 55 loose ones held back, at most 2 of 183 harmed, on about 100 new questions). A miss is accepted with its numbers.

**28. Words of the notes. S-xh (`kb-lane`).** American spelling in the notes (not in names), plain words in the nail note, "blue gel" and "orange gel, run faster", the gels' other forms, short "who they are" notes for Portal 2 with early facts only. And one trial: "How do I beat the False Knight without taking a hit?" gave three poor answers on the Deck (`plan117-PIC-TOP-ANSWER.json`): find out whether the note did not come or was read badly, reword it, ask five times. A short note on Grubs (friendly, to be freed). The SD card question: it was read as a crash question and the tip was turned around ("move games onto the card"). The tip says first what frees space, removing games you do not play. One rebuild, one search test before and after: nothing may fall. **The new Portal 2 words go to the maintainer to read. Publishing is theirs.**

**30. The exact Proton folder. S-xh.** Picked on tab 7: it asks first. Branch `p117-dl-exact`, with the question first. The highlight starts on "Another game". Not for a game the player added.

**31. Kids lock and summing up. S-h.** Both picked. Under the lock both switches stay as they were left and cannot be pressed. They are not put to "off": "Open source only" switched off would allow more. The words are the board's, not those of Permissions. Summing up, way B: the menu stays open after the press, the button says "Summing up ..." and then "Summed up", the chat does not move.

**33 to 36, tests and tidying.** 33 the PC's own AI and short limits, S-xh: proof is a run in which any call to port 11434 fails. 34 the three gaps, S-h. **35 the late highlight, S-xh: the first to go if time is short,** about 51 tests need work. 36 tidying, S-h, last.

**39. Saved Deck walks.** The Deck driver, at the end: four old ones go, two night walks are saved again on the last build.

**40. Films, and two leftover Deck checks. Last, on the finished build.** The ten clips the 0.7.0 chat did not film (search, your notes, checklist, spoiler, screenshot, answer ready, chats, talk, show details, wiki notes): [its runbook](117-runbook-films.md), in its newest form, at full quality as the maintainer asked on 17 October (60 to 90 frames a second), looked at by the second opinion for private things, shown to the maintainer before they go in.
The P84 rows for the Deck's own screen (search P84 in the testing pages, the touch half too), and PLUG-IN: bonsAI open while somebody plugs the monitor in. One question of P117-LOGS-ASKED is owed (the first one, its answer was lost by the driver). In the same go: a panel first opened on the monitor, then used on the own screen beside a game. By the code it may run to 534 instead of 494. Read first, no fix without the reading.

## The test for Deep (on this PC, no building)

**26 December: not run by plan 118. Do not build or run it.** Another chat of the maintainer does it, as plan 119 on branch `refactor/deep-b26`. What follows is how it was planned here.

Deep stands grey in the menu. Plan 117's test: 91 of 100 facts with thinking and 92 without, against 85 for Auto, but 22 and 19 answers of 60 with something wrong, against 13. Two things were wrong with that test. The bar was 15 more facts, which 85 made impossible. And the questions were easy enough for Auto.

- **Questions:** 30 new ones that need two notes or more ("which of these two builds suits a beginner", "what should I do between these two bosses"), with five known facts each, written from the notes by a helper who builds nothing. Another ten to try things on, which do not count.
- **Four ways, the same 30, three answers each:** Auto today. *Fewer notes:* long, but only the notes that match closely. *Second look:* long, then the AI gets its own answer and the notes and strikes what no note says. *Two steps:* first the facts from the notes as a list, then the answer from the list alone.
- **Bar, fixed here:** at least 10 more of 100 facts than Auto on the same questions, **and the question itself answered at least as often** (a blind yes or no, because counting facts from the notes favours "Two steps"), and done within 60 seconds with no game. The wait beside a light game is read too and told, both only for a way that passed the rest.
- **Wrong answers:** Auto answers the 30 questions twice. The gap between its two runs is what luck does. A way may have no more wrong answers than Auto's worse run.
- A way that passes answers 15 fresh questions once more before anybody calls it a winner.
- Judged blind, by a reader who did not write the questions. A way that passes is drawn and planned for a later session. None passes: the maintainer hears it with the numbers, and whether the grey row stays is their call.
- One builder, S-xh. Plan 117's scripts are in `.scratch/p117/4b2/`. Eleven of its wrong answers are read first, to see whether mixed-up notes are the cause.
