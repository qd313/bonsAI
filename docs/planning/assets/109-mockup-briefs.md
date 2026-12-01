# Plan 109: briefs for mock-up board 8 (open "bugs" that are really choices, drawn)

Board folder: `docs/demos/mockup-board-8`. One tab per open call. The maintainer picks on the live page; the
bug-fix session builds only what is picked. Rule this serves: a call that changes what a person sees or presses is
shown as a mock-up of each choice before it is asked (AGENTS.md, "Writing to the maintainer").

Written 2026-12-01 by the planning chat, from seven read-only lookups of the code at tip `35337a716`.

## Rules for every helper

1. **You own only the files named in your section**, all inside `docs/demos/mockup-board-8/src/`. Do not edit the
   kit (`docs/demos/mockup-board-2/src`), board 6's pad, another tab's files, `build.sh`, `50-body.html`, or
   anything outside the board folder. Run no git command that changes anything (no add, commit, stash, checkout).
   Do not touch the Steam Deck. Install nothing. Other chats share this checkout.
2. **Learn the board from what exists, reading as little as you can** (Grep first, then read ranges):
   `docs/demos/mockup-board-7/README.md` ("Adding a tab"), the kit in `docs/demos/mockup-board-2/src`
   (`20-kit.js`, `21-kit2.js`, `30-core.js`: `h()`, `deckFrame()`, `reviewBlock()`, the D-pad engine driven by
   `data-stop` and `data-row`, and the `TABS` list), and the worked example named in your section. Earlier tab
   files are large; copy only the pieces you need, renamed. Functions defined in board 6 or board 7 tab files are
   **not** loaded on board 8: only the kit (board 2) and board 6's pad are.
3. **A tab is two files:** `6N-name.css` (plain CSS wrapped in `<style>` … `</style>`, exactly as board 7's files
   are) and `7N-name.js` (ends with one `TABS.push(...)`; copy the shape of that call from a board 7 tab). Every
   class, function and constant starts with `b8tN` (N is your tab number) so nothing clashes. The tab's store id is
   `p109-tN`; its `n` is N.
4. **True size, real words.** The plugin's column is 300 points wide. Every word on a "Today" panel is copied from
   the plugin's code at the file and line given (open it and copy exactly). Words on a new option are yours: keep
   them plain and say on the card that they are new. Draw the part of the screen that changes plus enough around it
   to recognise where you are; do not rebuild a whole tab.
5. **Each option is a card** with an id (`t3-today`, `t3-A`, …), a short plain title, and one or two sentences
   saying what a person would notice and what it costs (for example "adds one D-pad stop", "the answer loses 6
   points of height"). **"Today" is always the first card**, and says in one line that it is what the plugin does
   now. Each card carries the kit's Like / Not this and comment block (`reviewBlock`), keyed by the option id.
   Never rename an id once written.
6. **A choice about what a press does is pressable** through the kit's D-pad engine (arrow keys, Enter is A, Esc is
   B), so the difference is felt, not described. A choice about a look or about words is a still drawing.
7. **Plain language** in every word a person reads on the page: short sentences, no file names, no code names, no
   internal ids, no row numbers. Say what a person would notice first. The maintainer has sent back drawings that
   needed explaining ("I have no idea what you are trying to show me there"): every card must be understood without
   reading this file. Put one sentence at the top of the tab saying what the choice is and why it is being asked.
8. **Small.** Aim under 25 KB of JS and 8 KB of CSS per tab.
9. **Check before you report:** `node --check` each JS file, then from the board folder run
   `sh build.sh check-<your-name>.html` and confirm it writes a file. Do not open a browser; the planning chat
   checks the look and sends fixes back.
10. **Report (under 300 words):** files written; each option id with one line; anything you could not draw from
    the code and why. Never invent a fact about the plugin: write "unknown" and say what you looked at.

---

## Tab 1 `61-gap.css` + `71-gap.js`: the gap under the suggestion chips

- **The call:** a test row expected 8 points between the suggestion chips and the question box. The Deck measured
  2.7. The code's own number is 2 (`src/shared/constants.ts` lines 26-30, `DOCK_ROW_GAP_PX = 2`, set as polish in
  plan 72; styles in `src/styles/sections/section-4.ts` lines 160-173). So the plugin is as designed and the test
  row is stale, unless the maintainer wants more air.
- **Draw:** the foot of the Main tab (the last lines of an answer, the chips row, the question box, the Ask row),
  three still cards: `t1-today` (2 points, as built; say "measured 2.7 on the Deck"), `t1-A` (5 points), `t1-B`
  (8 points). Each card says how many points of answer height it costs against today (0, 3, 6).
- **Worked example:** the kit's `dock()` / `dock2()` and `mainTab2()`.

## Tab 2 `62-chips-edge.css` + `72-chips-edge.js`: the game chips on the Search tab

- **The call:** on the Search tab the row of game filter chips scrolls sideways, so the last chip in view is cut by
  the panel's right edge. The look check flags it ("touches the panel edge": Doom 64: Retribution, God of War).
  The night list already treats it as "cut at the edge on purpose".
- **Code:** `src/features/search-tab/SearchGameRow.tsx` lines 27-48; styles `src/features/search-tab/searchTabStyles.ts`
  lines 55-79 (one row, no wrap, 4 px gap, chips 22 px high, at most 130 wide).
- **Draw:** the top of the Search tab with six or seven game chips (use real titles from the roadmap: Hollow
  Knight, Hades, Doom 64: Retribution, God of War, Cyberpunk 2077, Left 4 Dead 2, Stardew Valley). Cards:
  `t2-today` (cut at the edge), `t2-A` (the same row with a soft fade at the right edge, so it reads as "more this
  way"), `t2-B` (chips wrap onto a second line; say it costs about 26 points of height). Make the row scroll
  sideways with Left and Right in today and A, so the cut is seen moving.

## Tab 3 `63-counts.css` + `73-counts.js`: two counts that can mislead

- **Call one, the notes line.** Under an answer, the "From the notes" block read "Quickhacks (+1 more)" when three
  notes had been attached (Quickhacks, Cyberdeck, Monowire). The count is of the notes the answer actually used
  (two), not the notes attached (three): by design, the maintainer's rule of 2026-09-24.
  Code: `src/features/knowledge-library/buildKbNotesBlockElement.tsx` lines 118-122, 424 and 505-507;
  the "used" rule in `src/features/knowledge-library/kbNoteUsedByAnswer.ts`.
  Cards: `t3-today` ("Quickhacks (+1 more)"), `t3-A` (the line also says how many were handed over, for example
  "Quickhacks (+1 more) · 2 of 3 used"), `t3-B` (leave the line; the three names are listed only under Show
  details, as today, and the card says so). Stills.
- **Call two, the chat counter.** After pressing + for a new chat, the chat's name row counts the empty new chat
  at once ("chat 7 of 7", sub-line "not saved yet"); the empty one is dropped later if no question is asked, so the
  count can read one too many for a while. Code: `src/features/chats/title/ChatTitleView.tsx` lines 70-72;
  `src/features/chats/title/useChatTitlePublisher.ts` lines 64-89.
  Cards: `t3-c-today` (the empty new chat is counted), `t3-c-A` (only chats that hold a question are counted; a
  new empty chat reads "New chat · not saved yet" with no number). Stills, both showing the name row before and
  after +.
- **Worked example:** the kit's `nameRow2()`; board 6 `79-notes.js` for a notes block (copy what you need).

## Tab 4 `64-notes-sheet.css` + `74-notes-sheet.js`: the notes sheet opened from an answer

- **The call:** an answer that read one of your notes says so in a line ("Read 1 of your notes"). A on that line
  opens a sheet that lists **every** note you have kept (here two: one for Hades, one for Hollow Knight), though
  the answer read only the Hollow Knight one. Is that right?
- **Code:** `src/features/user-notes/UserNotesSheet.tsx` (header lines 4-13: the sheet is "every note the person
  kept, newest first", with each note's switch and Remove); opened from `src/features/user-notes/NotesReadLine.tsx`
  lines 141-144. Copy the sheet's real words (title, switch labels, Remove) from the component.
- **Draw (pressable: A on the line opens the sheet, B closes it):** `t4-today` (all notes), `t4-A` (all notes, the
  ones this answer read come first under a small heading such as "Read for this answer", the rest under "Your other
  notes"), `t4-B` (only the notes this answer read, with one row at the end, "Show all notes", that opens the full
  list). Use two or three short sample notes, one of them for another game.
- **Worked example:** board 6 `79-notes.js` and `69-notes.css`.

## Tab 5 `65-ending.css` + `75-ending.js`: a covered ending and its follow-up choice

- **The call:** for a question about a game's ending, the whole answer sits inside one closed spoiler cover. But
  the follow-up choice the plugin offers under a strategy answer ("What is your current focus ...?" with two
  buttons) is drawn outside the cover, under it. Does that choice count as part of the answer?
- **Code:** the choice is `renderStrategyBranchPicker` in `src/features/answer/transcript/MainTabChatTranscript.tsx`
  lines 962-1060 (the question's words near line 1010; copy the real words and the two button labels' shape). The
  cover's words are in `src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx` near lines 495 and 570
  (grep for "Spoiler"). The cover is added by the back end (`py_modules/backend/spoilers/ending_question_cover.py`).
- **Draw (pressable: A on the cover opens it):** `t5-today` (closed cover, the choice under it), `t5-A` (the choice
  shows only after the cover is opened), `t5-B` (no follow-up choice on an ending question; the card says the
  choice is simply not offered for these). Say on each what a person sees before opening the cover.
- **Worked example:** board 7 `7a-spoiler-chance.js` draws an answer with covers (copy what you need).

## Tab 6 `66-madeup.css` + `76-madeup.js`: a made-up "final boss"

- **The call:** asked about a final boss that does not exist ("How do I beat Grimthak, the final boss?"), the AI
  rightly opens with "I have no specific notes on Grimthak…". Because the question says "final boss", the whole
  answer is put behind a spoiler cover, the honest sentence included, so the person sees only "Spoiler" until they
  tap. On 2026-11-17 the maintainer asked that an ending answer be covered whole.
- **Code:** `py_modules/backend/spoilers/ending_question_cover.py` (`ending_cover_applies`, `cover_whole_answer`);
  the fixed "No close match" and "No notes for this game" lines are drawn outside the cover already
  (`py_modules/backend/knowledge/kb_not_in_notes_notice.py`).
- **Draw (pressable: A opens the cover):** `t6-today` (everything covered), `t6-A` (the honest first sentence is
  shown above the cover; the rest stays covered), `t6-B` (when the AI says it has no notes, no cover at all: there
  is nothing to spoil). On A and B, say in one line what could go wrong (A: the first sentence must never give
  anything away; B: an answer that admits no notes can still guess at an ending).
- **Worked example:** board 7 `7a-spoiler-chance.js`.

## Tab 7 `67-heavy.css` + `77-heavy.js`: "Ask anyway" beside a heavy game

- **The call:** with a heavy game running there is not enough free memory for the AI. The plugin warns and offers
  "Ask anyway". On the Deck with God of War (2026-11-20) the press waited 180 seconds and ended with "Ollama did
  not finish within 180 seconds for model gemma4:e2b-it-qat." No answer; the Deck did not freeze. Is a
  three-minute wait that ends in a failure acceptable?
- **Code:** grep `src/features` for "Ask anyway" and "Open the Ollama tab" to find the warning's bubble and copy its
  real words (the numbers on the Deck were about 3,871 MB free and 5,872 MB needed); the button reads "Asking…"
  after the press. The failure sentence is quoted above; find its source with a grep for "did not finish within".
- **Draw (pressable, with time speeded up and a line saying so):** `t7-today` (warning, Ask anyway, Asking…, three
  minutes, the failure sentence), `t7-A` (the warning itself says an answer is unlikely with this little memory,
  and names the way out: close the game, or ask from a PC), `t7-B` (the wait is cut to one minute and ends with a
  plain sentence and what to do next), `t7-C` (A and B together). New words are yours; keep them short.
- **Worked example:** board 6 `77-press.js` (a press that starts something, with a log line under the panel).

## Tab 8 `68-firstrun.css` + `78-firstrun.js`: first-time setup, four small things

Four small calls on one tab, each its own row of cards. Stills unless noted.

- **(a) How big is Ollama?** The first-time popup says Ollama is "about 1.5 GB". That is the download; unpacked on
  the Deck it takes about 2.5 GB. Code: `src/features/downloads/downloadSizes.ts` line 28. Cards: `t8-a-today`
  ("about 1.5 GB"), `t8-a-A` ("about 1.5 GB to download, 2.5 GB on the Deck").
- **(b) After OK.** OK in the first-time popup starts the setup, whose progress card is on the Main tab. If you were
  on another tab, Quick Access stays there and you see nothing happening. Code:
  `src/features/first-run/FirstRunWhereAiRunsModal.tsx`; the card is `src/features/main-tab/FirstRunSetupCard.tsx`.
  Cards (pressable: OK, then see where you are): `t8-b-today` (stays on the tab you were on), `t8-b-A` (jumps to
  Main, where the setup card is).
- **(c) The setup card while the speech models download.** The card names each step for the AI, then shows no line
  of its own while the two speech models download and the voice engine builds. Code:
  `src/features/ai-connection/localSetupStageLine.ts` lines 16-35 (copy the existing step lines exactly). Cards:
  `t8-c-today` (no line for those steps), `t8-c-A` (two new lines in the same style: "Downloading the speech
  models…" and "Building the voice engine…").
- **(d) The box before the first downloads, with Internet downloads off.** It was meant to be about 80 words and
  reads 102. Code: grep `src/features` for "starter" and "localOllamaStarterSet" to find the box's words; copy the
  downloads-off form exactly. Cards: `t8-d-today` (the 102 words), `t8-d-A` (your trim to about 80 words that keeps
  every fact and every site name; print the word count under each).
- **Worked example:** board 6 `72-card.js` (download cards and boxes) and `78-small.js` (several small calls on one
  tab).
