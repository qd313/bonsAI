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
3. **Drawn things are copied letter for letter** from the board's source: `docs/demos/mockup-board-25/src/` and, for package 32, `docs/demos/mockup-board-24/src/`. The tab's `settled` list counts too. No pick, no build.
4. New names only: AI, Waiting and memory, Spoilers, Speech model, Characters. The library's name is whatever board 24, tab 1 says by then.
5. New code goes in new files. No growth limit is raised. A new hook in the Ask hook: `tests/test_ask_hook_order.py` and `tests/contracts/ask-hook-order.json` in the same commit.
6. Anything that moves the highlight: a walk test with Steam's own scroll, one with the panel's focus lost (`src/test-harness/lostFocusPanel.tsx`), a line in `docs/focus-graph.md`.
7. Anything that changes what is sent to the AI is measured on this PC, one change at a time: the questions are written first, by a helper who has not seen the change, and kept from the builder. Three answers each, before and after, judged without knowing which is
   which. The bar is in the package. The PC's one graphics card is shared: take `.scratch/p118/gpu.lock` first.
8. A bug that turns out different from the facts: stop, say so, do not improvise.
9. The report ends with the exact Deck steps for your bugs, and one line a player would understand for the changelog.

**Who builds what.** S = Sonnet 5.6, O = Opus 5.6. The effort is one step higher than our table says, as a trial (plan, section 5): S-xh = extra-high, S-h = high, O-h = high.

**Second opinion before landing:** packages 1, 2, 4, 6, 7, 27, 29, 30, 37.

## Order, because of shared files

| File | One after the other |
|---|---|
| `ask/ollama_chat_stream.py` | 5, then 1, then 23 (words for a PC), then 18 (no answer arrived) |
| `ask/game_ai_request.py` | 6, then 27, then 26 |
| `useBonsaiAskOrchestration.ts` | 7, then 37 |
| `MainTabChatTranscript.tsx`, `buildTurnHeaderElement.tsx` | 3, then 15, then 16, then 23 (picture mark) |
| `prompts/ollama_prompts.py`, `ask_topic_instructions.py` | 9, then 11 |
| `spoilers/strategy_spoiler_policy.py` | 6 alone |
| `chats/chat_memory_service.py` | 10 alone |
| `kb_not_in_notes_notice.py`, `notesLineAboveCover.ts` | 27, then 26 |
| `useDidItWork.tsx`, `ChatEndSlot.tsx` | 16, then 20 ("Well done.") |
| `knowledge_base_chips.py`, `presets.ts` | 22 alone |
| `docs/focus-graph.md` | 36 last |

---

## The first half

**1. The power line. HW. S-xh. At go, right after 5.** Two bugs left, one file. **The third, a cover opened by the clean-up, is cured in 0.7.0 (`15f163da8`): read that commit first and build on it.** Walk the marks in order, as the cover reader does: a power block is taken out only as a line of its own outside every box, or as a box that OPENS
and holds nothing else, also `"tdp_watts": null`. The same walk hides it in the live text, also half written, so no waiting box comes for it. `.scratch/p118/check_power_cover.py` holds eight orders of box, line and cover. All must come out right, live and finished.
Deck: a stand-in reply with code box, power line, cover. A real question that brings the block in the middle: nothing vanishes, no raw line.

**2. Cover marks. HW. S-xh. At go.** Stuck mark: it ends the cover only if no mark alone on its line follows before the next cover. Bullet: way (b), after a mark thrown away as too far in, no later lone mark ends the cover. Missing sentence: way (b), on the screen.
If the comparison shows one saved answer that hides more than half of its open words, stop and ask. Deck: the covers script again.

**3. The live screen. O-h. At go.** `buildAnswerSections.tsx`: the last part draws its finished words and covers with the live words or the waiting box under them, in one D-pad stop. It cures two bugs. Then the half-typed cover name at the end of a line. "Watch out" stays as it is.
Test at the Deck's level: replay the recorded frames of build 6 (`plan117-C6-JUMP-*`). Text never gets shorter, page never steps back more than 25 points. Deck: JUMP WHILE WRITING again. **Then the "page steps back" reading for package 15.**

**4. Broken choice lists. HW. S-xh. At go.** The put-back step runs for every way of answering. When nothing else is left, the sentence that exists already. A cover after every broken shape is a test. Deck: the list-scrap stand-in as a plain question.

**5. Status marks. S-xh. First of all.** Take `b93f7d16e` as it is (it applies), run its tests. Then the misspelled closing mark: only spellings of the status mark, never the cover's or the Spy's. Then a wrong closing mark on the next line, while writing. Deck: six crash questions beside Hollow Knight.

**6. Names of bosses. HW. O-h. At go.** Order: "Name in Place" titles (the name counts, **the place alone stops counting**, that is a leak today), the everyday words, the same swap in a list's title and steps, the sentence about buttons in Quick. Of the 75 titles with " in " a list of all of them goes into
the report, each marked name-and-place or not, for the session to read. A swapped step must not lose its tick: compare the words before the swap. The last one changes what is sent: rule 7, no more open story words than before on 20 new questions.
Deck: "where do I go in Greenpath?", then the buttons above the box.

**7. The question box. O-h. At go.** One builder, in this order, one commit each: typed words (`ed7167d48`, mend the one import line and the recorded order, and a picture attached after the press wins), two crash questions, the refused second question, busy (not cleared before it is accepted), Stop gives the picture back,
a choice button and "Explain" send their own question's picture and leave the box alone, "no picture" is written as an empty list and forgotten on a chat change, recording: stop it first on every button, and place the highlight after the send has started.
The test at line 516 of `retryKeepsBox` changes: a picture in the box stays there. Deck: type, press each kind of button, look at the box. Stop with a picture. Two crash questions.

**8. Crash and boss words. S-xh. At go.** `e932abc26` with the eleven sentences of the facts as "no", "stopped" and "ended" only for the game or "it", a named thrower only with Steam, the desktop, the library or the game. Then forty new sentences by somebody else, half yes, half no: at most two wrong. Then "destroying, killing, wrecking, crushing me" as a boss question,
"the lag is killing me" stays trouble. Deck: the roadmap's sentence beside a game brings the card.

**14. The box's own row and menus. O-h. After readings 1 and 2.** Down after Ask: Steam's move first, as the paperclip's hop does. The paperclip's menu and the Accent menu get the mode menu's cure (`1463b696c`), one small shared hook, and start on the chosen row. Up from the paperclip with a character on.
The Accent menu's page jump only if reading 2 shows who moves the page. Deck: each with the focus lost and not.

**15. The reading place. O-h. After reading 4, and after package 3.** First: when a written answer becomes a saved one, the place moves to its new name. Then one lasting handle for each answer. Then the flashes on coming back: set the page before the first drawing. If Steam still jumps, stop and report the frames, do not hide the chat.
Steps back while writing and the 107 points: only with a cause from the reading. The 29 points were not measured in the right case, so reading 5 comes first. Deck: PLACE-2 with a film, 0 frames at a wrong place.

**16. The step card, and fast presses. O-h. After 15 in the shared files.** A second way into the card from below, onto the last button. B from the card goes back to "Still stuck". Left from the question: way (a), held twice, the third Left leaves, as everywhere. Fast second press: way (a), the box ignores A for half a second after bonsAI moved the highlight there,
only if reading 3 shows that it can. Else the highlight goes to Stop, and that is asked with a drawing. Deck: two presses 0.15 s apart, no keyboard.

**18. AI tab and AI models box. O-h. After the picks on board 25, tabs 2 and 3, after 1 and 5, and after the first piece of 23.** One builder, two stretches. The AI tab: the button while the AI is silent, amber while bonsAI restarts it (board 21), a back-end mark that tells refused, timed out and bad reply apart, "Check PC IP" only for a PC, no "Starter setup", the reason on two lines.
The box: raw timeouts, the "?" words, the PC's community copies, long names. **One place turns an internal text into plain words**, and every spot on the facts' list uses it. `KnowledgeBaseSection.tsx:761` looks for the raw words, so it changes in the same commit. Then "No answer arrived" in the chat.
Deck: a silent stand-in, a broken stand-in, a PC address that does not answer, each at Normal and Large.

**21. Waiting times. S-h. At go.** Waits are filed for each game, and no time is shown for a game not seen yet. "The first time takes a minute or two" only when nothing at all is on file. Old files stay readable. "1 s": find the step in a test first, then cure it. Deck: beside a light game, then a heavy one.

**27. Which game is meant. S-xh. After the pick on board 25, tab 6.** A question that says "in <another game>" gets none of the running game's notes, the AI is told which game is meant, and the line "No notes for this game" shows. **This bends a locked rule (the running game picks the notes), so nothing is built without the pick.** The two name bugs of the notes roadmap go in either way:
"god of war" counts unless "the" or "a" stands before it, three names keep their tag. Thirty new questions, half of them with in-game things that sound like a game: at most one wrong. Deck: the troll question beside Hollow Knight.

**29. Story endings. O-h. After the pick on board 25, tab 5.** Way A: the note-search model compares the question with examples. It only adds covers. Bar, fixed here: on 50 new ways of asking about an ending at least 40 covered (11 of 25 today), on 100 ordinary questions at most 4 covered for nothing (2 of 38 today), and under a quarter of a second.
A miss gets one more try with the second opinion, then it stays out. Deck: five new wordings, covered from the first word.

**32. Board 24's looks. S-h. After its picks.** Tabs 2 to 6 as picked. Read the picks first: slug `2956aa4d-ccaf-446f-ac14-859b05bb5282`. The white button is one component used in four places. Deck: a look at Normal and Large.

**37. Settings by asking. Three builders. After the pick on board 25, tab 1, and after 7.**

- **37a, the list and the matching. S-xh.** A new file in `src/features/settings/`: for each setting its saved name, its values in the screen's words, its setter, whether the card may change it or only take you there. A test ties it to the Settings rows and to the Search index, so a moved row turns it red. The matching: the whole sentence must be the request, apart from small words. A game's name, "in game" or one extra noun: no match.
  Only words typed or spoken into the box count, never a suggestion, a choice button or a follow-up. **Bar, fixed here:** 120 sentences written by somebody else, 60 requests and 60 game sentences (the twenty of the facts are examples, not the test). None of the 60 game sentences may bring a card. At least 45 of the 60 requests must.
- **37b, the card. O-h.** As drawn. It starts on the button that changes nothing, saves through the screen's own setter, checks the Kids lock again at the press. "Undo" stays while it is the newest reply, until a restart. Places and D-pad as `NoteOfferCard.tsx`, walks with the focus lost and not.
- **37c, the wiring. O-h.** Match on the screen before anything is sent, also with no AI address. The back end only writes the question and the one line of the outcome into the chat, marked as the plugin's own words, so the AI is never told of it as its own answer. No "Was this helpful?", no round arrow. The chat's name does not come from it. After a reopen the line is there, without "Undo".
  While an answer is being written nothing changes: Ask is grey as today. "No spoilers please" and the like go to this card, not to the note card.
- Second opinion on all three together before landing. Deck: each setting once, "Undo", a game sentence, the Kids lock (stand-in), Text size Large, the focus lost, a reopened chat.

## The second half

**9. Deck or game. S-xh.** Four of the five gaps. "My deck" in a card game stays. The heat test that wants today's behaviour changes. Deck: tests are enough.

**10. What a chat remembers. O-h.** Two sure ones first (a question that only points back takes the game of the question before it, a summary knows its games). Then three trials under rule 7, each alone: the last two questions written into "which of the two", earlier crash questions without their answers, less of a short earlier answer.
Bars: "asks which two" from 4 of 4 to at most 3 of 15 new chats, the longest shared run under 20 words in 9 of 10 chains, no more wrong answers than before. A trial that misses stays out and its entry is accepted with its numbers.

**11. What the AI is told. S-xh.** "copy" counts as a backup only for saves, files, data or a folder. The word-list note says nothing of screens or tapping. The heading takes the library's name of board 24 (three places, `ollama_prompts.py:740` reads it as a signal). One line after the game notes: the person's own notes win.
**The power range: way (2), copied sentences are cut out of the answer, live and finished,** when the question is not about power. `6132f9c23` and `e99f77c38` are not used, because they lose the limits on 5 of 30 power questions. Bar: no saved leak left, no power question changed.

**12. Mods. S-xh.** A question about a mod and a crash gets the "switch off half" tip first and not the overlay tip. "A mod broke my game" and "my modded Skyrim crashes" count as mod questions. Bar: on 15 new questions the first advice is about mods in 12.

**13. Highlight after the panel lost its focus. O-h. After reading 1.** If Steam's call arrives: one shared cure for the slider, the opened reasoning, the reason under "Sum up" and the short hint, with both calls arriving placed only once. Covers and "tap to hide" get a handle of their own. Out of opened reasoning by Steam's own move. Left on the three rows of the Session panel is held twice.
"Other tabs move in big steps" is left unless the reading shows more than a third of the panel in one step.

**17. Search. S-h.** The way back is kept outside the tab. All fourteen rows hand Steam a handle, with a test that fails when a new row has none.

**19. Show details and note cards. S-h.** Plain words or no line at all, never a code word. A small list of proper names for tips, only for what is drawn: "mark as wrong" uses the raw name.

**20. Small looks. S-h.** Nine entries, one commit each. "Needs" is rounded up and "room" down. "Clear session..." for the button, because the box's title was picked. The step card may take two lines.

**22. Suggestion buttons. S-xh.** Old lists are emptied, the open chat is sent along and the buttons are asked for again on a chat change. Two suggestions go ("think", "token streaming"). "How do I beat ...?" after the pick on board 25, tab 5.

**23. Pictures. S-xh.** At go: the words for a PC. After reading 6: the folder for a picture with no game, and the memory a picture needs. After the pick on tab 4: the mark in the bubble, last in the shared file.

**24. Where the highlight comes back. O-h.** The rename box: draw the name at once from a kept copy, bar half a second. The language list: a note at the pick, the highlight goes to the row. The empty round of tabs: only if reading 5 sees it again.

**26. Honest lines under an answer. S-xh. After 27.** For an achievement a note counts only if its title shares a word with the name or Steam's words. After the picks on tab 6: the achievement line, the line with the notes off. Two trials: the line on Quick answers for a named thing (bar: not over more than 10 of 1,524 right notes),
and the bare follow-up with plan 116's newer rule (bar: 47 of 48 good notes kept, 38 of 55 loose ones held back, at most 2 of 183 harmed, on about 100 new questions). A miss is accepted with its numbers.

**28. Words of the notes. S-xh (`kb-lane`).** American spelling in the notes (not in names), plain words in the nail note, "blue gel" and "orange gel, run faster", the gels' other forms, short "who they are" notes for Portal 2 with early facts only. One rebuild, one search test before and after: nothing may fall. **The new Portal 2 words go to the maintainer to read. Publishing is theirs.**

**30. The exact Proton folder. S-xh. After the pick on tab 7.** Branch `p117-dl-exact`, with the question first. Not for a game the player added.

**31. Kids lock and summing up. S-h. After the picks on tabs 8 and 9.**

**33 to 36, tests and tidying.** 33 the PC's own AI and short limits, S-xh: proof is a run in which any call to port 11434 fails. 34 the three gaps, S-h. **35 the late highlight, S-xh: the first to go if time is short,** about 51 tests need work. 36 tidying, S-h, last.

**39. Saved Deck walks.** The Deck driver, at the end: four old ones go, two night walks are saved again on the last build.

**40. Films, and two leftover Deck checks. Last, on the finished build.** The ten clips the 0.7.0 chat did not film: [its runbook](117-runbook-films.md), at full quality as the maintainer asked on 17 October (60 to 90 frames a second), looked at by the second opinion for private things, shown to the maintainer before they go in.
The P84 rows for the Deck's own screen (search P84 in the testing pages, the touch half too), and PLUG-IN: bonsAI open while somebody plugs the monitor in.

## The test for Deep (on this PC, no building)

Deep stands grey in the menu. Plan 117's test: 91 of 100 facts with thinking and 92 without, against 85 for Auto, but 22 and 19 answers of 60 with something wrong, against 13. Two things were wrong with that test. The bar was 15 more facts, which 85 made impossible. And the questions were easy enough for Auto.

- **Questions:** 30 new ones that need two notes or more ("which of these two builds suits a beginner", "what should I do between these two bosses"), with five known facts each, written from the notes by a helper who builds nothing. Another ten to try things on, which do not count.
- **Four ways, the same 30, three answers each:** Auto today. *Fewer notes:* long, but only the notes that match closely. *Second look:* long, then the AI gets its own answer and the notes and strikes what no note says. *Two steps:* first the facts from the notes as a list, then the answer from the list alone.
- **Bar, fixed here:** at least 10 more of 100 facts than Auto on the same questions, no more wrong answers than Auto, and done within 60 seconds with no game (one reading on the Deck, only for a way that passed the rest).
- Judged blind, by a reader who did not write the questions. A way that passes is drawn and planned for a later session. None passes: the maintainer hears it with the numbers, and whether the grey row stays is their call.
- One builder, S-xh. Plan 117's scripts are in `.scratch/p117/4b2/`. Eleven of its wrong answers are read first, to see whether mixed-up notes are the cause.
