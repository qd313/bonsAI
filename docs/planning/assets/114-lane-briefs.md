# Plan 114: the helpers' instructions, wave one

Written 2026-12-23 by the one running [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md). Every helper first reads
[lane-rules.md](../../agents/lane-rules.md), then its own part here, then its bug's part of [the facts page](114-bug-facts.md) and the
bug's roadmap entry. A D-pad or layout helper also reads [the D-pad guide](../../focus-graph.md), sections 1 and 4.

## What holds for all

- **Your copy** is `.claude/worktrees/p114-<lane>` on the branch `refactor/p114-<lane>`. Your task gives the tip commit. First act: check your
  copy holds that commit. Install nothing. Work with absolute paths and `git -C <copy>`.
- **The facts page was read at an older commit.** The plugin's code has not moved since, but find every place by its words, not by a line
  number, and say so if a cause turns out to be different from what is written.
- **Test first, at the level the pass line looks at.** The test must fail without your fix. Say in the commit message how you saw it fail.
- **Only your own files.** They are named in your part, with their test files. Another file is needed: stop on that item and report.
- **Never run the D-pad check with `--update`.** Only the UC and DC helper does. If it turns red on your file, stop and report. No lane here
  adds a control. If yours must, stop and report.
- **Own tests only**, by name, `--maxWorkers=2`. Never the full sets, never `verify.py --quick`. End what you start.
- **Never edit** the roadmaps, the testing pages, the changelog or `docs/focus-graph.md`. Put the words for them in your report.
- **No Deck.** No `deck_*` tool and no SSH.
- **Never `git stash`, never push, never `git add -A`.**
- **A hard one:** one honest round. If it resists, commit nothing half-done and write down what you learned.
- **Report:** commits, test names, what a person would notice, the exact Deck check you expect to pass, what you found and did not fix. Plain
  words, under 400 words.

## GH: the test run on GitHub, and four tests that fail by chance

Facts: part 3, and part 2 item 4. Files: the test files named there, `tests/backend_module_stubs.py`,
`.github/workflows/tests.yml` only for the missing package. The plugin's code does not change.

- The twelve: give the tests a temporary folder inside a pretend home folder of their own. Do not loosen the rule that refuses a library
  outside the home folder. Prove it with the command on the facts page: red before, green after, and green without the pretend home too.
- `yaml`: prefer making the test skip nothing and need nothing. If the script under test truly needs the package, add it to the workflow's
  install step and say so.
- The voice engine link test: a folder name the plugin does not read. The thread test: compare the threads, not their numbers.
- The four that fail by chance: "Access is denied" on the settings file, the two Ollama files that fail as a pair, the Stop test with 2.5 s of
  real time, the clock that ticks over. **For "Access is denied", change only the test.** If you think a player could lose a setting to it,
  report that and do not fix it.
- One commit per cause. Pass: these files pass three times in a row, alone and in one run together, also with the pretend home folder.

## TH: one word that turns a game question into a power question

Facts: part 1 item 11 and the separate bug under it. Files: `py_modules/backend/power/tdp_intent.py`,
`py_modules/backend/prompts/ask_topic_instructions.py`, `py_modules/backend/knowledge/compat_topic_router.py`,
`src/features/preset-carousel/presets.ts`, their tests.

- Make one table first, in your report: every single word that counts alone in each of the four places, and your decision. A word counts alone
  only when it has no other meaning in games ("TDP", "wattage"). Any other word needs a second power word beside it or the Deck named.
- Whole words only in the suggestion buttons: "Temple" is not "temp", "Fantasy" is not "fan".
- Write twenty questions as tests: ten about games ("In Portal 2 what is the thermal discouragement beam", a water temple, a fan in a level, a
  battery puzzle, a speed boost), ten about the Deck ("My Deck runs hot in Portal 2", "how do I save battery", "game stutters on my Deck").
  The first ten get no power notes, no power buttons and no wattage. The last ten get what they get today.
- **Do not touch** the rule that decides whether a question gets the game's log. That is plan 115's.

## YS: "Yoshi's Story" gets no notes

Facts: part 2 item 9. File: `py_modules/backend/knowledge/knowledge_base_game_match.py` and its tests.

- Ignore punctuation on both sides when the running game's name is matched, as the typed title already does.
- Before the change, write out what every game name in the seed library matches, with and without its punctuation. Do it again after. Report
  every name whose match changed. Only the expected ones may change (Yoshi's Story, and names with a comma, colon or apostrophe).
- Do not add "ys" as a short name.

## GS and MQ: the class names, two test questions, the measuring script (one helper, in this order)

Facts: part 2 items 8 and 11, and "Separate bug noticed". Files: `data/kb/strategy_seed.json` (one note),
`tests/fixtures/kb_eval_v2.json`, `scripts/kb/eval_kb_embed_models.py` and its tests.

1. **GS.** The maintainer gave the four class names: Gunner, Scout, Engineer, Driller. Write them into the Classes note of Deep Rock Galactic:
   Survivor. Names only: no fact about a class that the note does not already hold. Follow whatever the seed's own checks ask for.
2. **MQ, the questions.** Two new questions whose meaning fits a note and whose words do not appear in it. Pick the notes before reading them
   closely, write the question from the subject, then check by the word search alone that it misses. That brings the marked questions to 30.
3. **MQ, the script.** When it cannot place a game, attach nothing, as the plugin does. Run it before and after on this PC and report which
   scores moved. Never commit a report file.

## FR: one more try at the follow-up rule after "I have no notes"

Facts: part 2 item 10. Files: `py_modules/backend/knowledge/kb_followup_memory.py` and its tests. This PC only.

- The bar: keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones, on the sets the last try used. Find them through
  the roadmap entry and the workshop's plan 109 to 111 files.
- Do not tune on the numbers alone. Split each set in two, choose the rule on one half, and report both halves.
- **The switch stays off either way.** If the bar is missed, commit nothing and hand back the numbers and the three best ideas.

## HK: three small ones

Facts: part 1 items 4 and 5, part 2 item 6. One commit each.

1. "Random" read two ways: the screen follows the back end. Files: `src/features/settings/bonsaiSettingsNormalizers.ts`,
   `tests/contracts/settings-hostile-inputs.json` (new cases, read by both languages).
2. The stray byte in `src/features/knowledge-library/KnowledgeBaseSection.update.test.tsx`: put the three-dot character back, then make that
   check fail once on purpose.
3. The empty `py_modules/backend/services/` folder goes, with its sentence in `docs/development.md`. Search first for anything that names it.

## UC and DC: code nothing uses, and buttons the D-pad check cannot see (one helper, in this order)

Facts: part 1 item 3, part 2 item 5.

1. **UC.** Remove what the list names, one commit per kind. Search outward for each name first: comments are not uses, and `scripts/` counts.
   The names the D-pad check itself mentions go together with their line in `scripts/check-focus-patterns.mjs`. Anything a test alone uses
   goes with its test, unless the test proves something about running code. Leave anything doubtful and say why.
2. **DC.** The check follows a helper in the same file that hands settings to a button. New findings go into `scripts/focus-baseline.json`
   through its own `--update`, and the test that locks today's skip is turned round. Do not change any button. Name the places that still
   stay hidden because the settings come from outside the file.

## SM: words after a broken status mark (Opus reads this one twice)

Facts: part 1 item 6. File: `py_modules/backend/answer/bonsai_stream_tags.py` and its tests.

- Today everything after a broken mark is held until the answer ends. Show the words once it is certain the mark will never become a real one.
- **What must never happen, on any frame:** a half-written mark on screen, or words from a spoiler whose cover has not arrived. When in doubt,
  hold the words back.
- Test every frame, not the end: replay each broken form the tests know, cut at every single character, and check each step for a mark or an
  uncovered spoiler. The same for correct marks, whose behaviour must not change by one frame.

## SA: a stand-in AI

Files: a new `scripts/deck/stand_in_ai.py` and its test in `tests/`. Built from the ideas in `tests/fake_ollama_stream.py` and
`tests/silent_ollama_server.py`. Standard library only, Python 3.11, one file that can be piped to the Deck.

- It answers what the plugin asks an Ollama before and during a question: version, tags, show, ps, chat (streamed), pull (streamed), and an
  empty yes to the rest. Find the full list in `py_modules/backend/ollama/` and `py_modules/backend/ask/`.
- It takes a small script file: the words to send, the size and pause of each piece, and where to stop or stall. It also has: accept a pull,
  then send nothing for N seconds; hold one pull open at a given percent; drop the connection in the middle.
- Ready-made scripts for: the saved looping answer, an answer with only choices bonsAI cannot read, only a checklist, each broken status mark
  the tests know, a stop inside a bold word, and a broken mark with ordinary words after it.
- It listens on 127.0.0.1 and a port you choose, writes a log of what it was asked, and ends by itself after `--minutes`.
- Pass: a back-end test in which the plugin's own ask code talks to it and gets its words.

## CS: an opened spoiler cover shuts itself

Facts: part 4. Files: `src/features/glossary/glossaryStore.ts`, and the files under `src/features/answer/` that draw the answer from it.

- Make it happen in a test first: A on the cover, then the word list arrives. The cover must stay open and the highlight must stay on it, with
  words in the list and with none.
- Find why the answer is drawn afresh and stop that, instead of remembering and re-opening the cover. If only remembering works, say why.
- The underlined words must still appear when the list arrives late.

## UR: the first Up from a fresh answer lands on Retry

Facts: part 4, and "A likely fix for Retry" under it. Files: `src/features/answer/bubble/answerBubbleNavigation.ts`,
`src/features/answer/transcript/` (the header line and the transcript), their tests.

- Your test must play Steam's part: Steam enters a row on its first control unless the row was visited before. Without that it stays green
  while the bug is there.
- Three things stay: Left from the question reaches Retry, Up inside a long answer still scrolls first, Up with no question on screen still
  leaves the answer.
- With it, maybe (d): an answer replaced while the panel has lost focus puts the highlight on Retry. Make it happen first. If you cannot, say
  "not so" and what you tried.

## FN: three highlight bugs, two of them maybes

Facts: part 4, and the long notes on "Possible faults". Files: `src/features/search-tab/SearchTab.tsx`, the file that holds
`useKbNotesFold`, `src/features/ask/bar/MainTabAttachMenuPopover.tsx`, their tests.

1. Search: pressing the word button that is already lit must not make the highlight jump later.
2. "From the notes" is scrolled into view when it is opened.
3. Maybes (b) a Search row that moves, and (c) a screenshot that finishes while the paperclip's menu is open. Each is made to happen in a test
   first, or closed as "not so" with what you tried.
4. Maybe (a), the Update button: look and report only. Its file belongs to RD.

## RD: a download refused twice leaves no reason

Facts: part 4, the roadmap entry. File: `src/features/ai-connection/useLocalOllamaSetupFlow.tsx` and its tests. The reason stays until the
next press, or until downloads are allowed. No new words and no new look: the same line, kept.

## LC: the look check and a row that is cut on purpose

File: `scripts/probe_deck_ui_look.py` and `scripts/probe_deck_ui_look.test.mjs`. A row that scrolls sideways may cut its last button at the
edge. Read that from the page (the row can scroll sideways, and the button lies partly outside it), not from a list of names. A button cut
inside a row that cannot scroll must still be found, and so must words cut inside a whole button.

## ST: the dimmed star

Picks: the plan's section 4, tab 3. Facts: part 1 item 2. Files: `src/features/models/pull-box/PullModelsModal.tsx`, `nextAskModel.ts`,
`src/features/models/useTryOrderPlaces.ts`, their tests, and the model row's style.

- With the AI on a PC and a model the PC lacks: the star is dimmed and "Not on the PC" stands under the name. PC off: "PC did not answer".
  Still asking: "Checking the PC…". While the PC is off, every star is dimmed. Letter for letter.
- The ring can land on the dimmed star. A does nothing **and saves nothing**. Today it saves.
- The second line makes the row taller: check that the ringed row still scrolls into view whole.
- With the PC on, a model it has can be starred as today. With the AI on the Deck, nothing changes.

## WD: two sets of words

Picks: the plan's section 4, tabs 4 and 5.

1. "Picture too big": the picked message, in `py_modules/backend/ask/ollama_chat_stream.py`, `docs/troubleshooting.md` and the test.
2. The Developer tab: the three texts under `A` in `docs/demos/mockup-board-13/src/75-developer.js`, into
   `src/features/developer/developerTabFolds.ts`. The number in the third stays a real count. The rows' names stay.

Search for every place the old words appear and list them in your report. Letter for letter, a test for each.

## AW: the pop-up for an answer that broke off

Pick: the plan's section 4, tab 6, and the note under it. Files: `src/features/answer/notices/bonsaiReplyReadyToast.ts`,
`src/features/ask/flow/bonsaiAskCompletionWatch.ts`, their tests.

- Three cases, letter for letter: some of it arrived, nothing arrived, not known. "Kept" is said only when the words really are in the chat.
  When the first part breaks off its words are lost today, and that is "nothing arrived". Do not change what is kept.
- The pop-up shows once, and only when the panel was closed. A stopped answer shows none, as today.
- No technical sentence in the pop-up. The reason stays where it is in the chat.

## MN: two menus (starts after Deck block 1)

Picks: the plan's section 4, tabs 1 and 2. Files: `src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx`,
`src/styles/sections/section-8.ts`, `src/features/chats/title/chatsMenuStyles.ts`, `chatsMenuModel.ts`, their tests.

- Accent opens upward always, as the two menus in the question bar do. The D-pad order inside the menu stays.
- The chats menu's button reads "Save to Desktop". It still saves the note. The save window's title also reads "Save to Desktop note"
  (`src/features/user-notes/DesktopNoteSaveModal.tsx`). It is not in the pick. Leave it and name it in the report.

## Who starts when, and who lands when

| Helper | Model | Lands |
|---|---|---|
| GH | Sonnet 5.6 high | First |
| TH, SM, CS, UR, FN, ST, MN, FR | Opus 5.6 medium | SM only after the second opinion has read it |
| YS, GS with MQ, HK, UC with DC, SA, RD, LC, WD, AW | Sonnet 5.6 high | UC before any fix for the dock |

At most ten at once, two minutes apart. First ten: GH, SA, TH, SM, UR, CS, FN, UC with DC, ST, AW. Then, as places free up: YS, GS with MQ, HK,
RD, LC, WD, FR, MN.
