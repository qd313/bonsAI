# Plan 118 in the code: bugs first, and a guide for the next person

Written 27 December 2026, for [plan 118](../118-bugs-first-and-settings-by-asking.md). Version 0.7.1,
27 December 2026. What was seen on the Deck is in [the Deck rows](../../testing-plan-118.md). What a player
reads is in [the changelog](../../../CHANGELOG.md). The longer code list is in [the code summary](118-code-summary.md).

## 1. What a player notices

- Hidden story words stay hidden in many more cases. Also when the AI writes a name oddly or breaks its own cover.
- Words you can already read stay put while the rest of an answer is written. Stray code and tags no longer show.
- The question box keeps what you typed. A double press no longer opens the keyboard over the answer.
- A question sent with a screenshot carries a small picture sign.
- When something fails you get plain words, and the real error small below.
- "Repair the AI" fixes a silent AI without downloading any model.
- Asked about a game's Proton data, bonsAI asks which game, then names the folder that game really uses.
- The D-pad works again in many places after you close and reopen Quick Access.
- "Watcher knights are destroying me" gets a boss answer. "My Deck runs hot" gets the heat tips.
- A new chat takes no place until you ask something in it.

**Not in it:** changing settings by asking, although the plan's name promises it. Also not in it: asking the AI first
whether a question is about a story's ending, and the new notes about Portal 2. Section 4 says why.

## 2. The pieces

### Hidden words

A name gets a cover when it is a protected one. The names come from the titles of the boss notes found for the
question. Many titles are more than a name, like "Doopliss (Chapter 4 boss)" or "Hornet in Greenpath". Those are
sorted out by hand in one list. A name you typed opens that one note's covers; of a pair, only the typed one. It never opens a cover over an ending. Until
an answer's notes are known, its covers stay shut. "Suggest as a tip" holds what Copy gives.

The name is then looked for the way a person reads it. Bold letters in the middle, a hyphen, a curly apostrophe or a
line break between two words no longer get past. The same names are covered while the answer is written, when it is
finished, in the thinking, in the line that says what the AI is doing, in buttons, step lists and a suggested chat name.

- `py_modules/backend/spoilers/strategy_spoiler_policy.py` (which names, this question)
- `py_modules/backend/spoilers/name_in_place_titles.py` (the hand-made title list)
- `py_modules/backend/spoilers/name_reading.py` and `src/features/spoilers/readNamesAsSeen.ts` (reading a name)
- `py_modules/backend/answer/response_verify.py` (the cover, live and finished)
- `py_modules/backend/spoilers/set_covers_apart.py` and `src/features/spoilers/shutLeftOpenBlocks.ts` (broken covers)

**Before you change it:**

- A change may shut a cover too early. It never opens one, not for a moment.
- Look at four moments: while written, finished, after Stop, and in the thinking.
- Look with a name to protect and with none.
- The screen and the back end each have a copy of some rules. The shared case files in `tests/contracts/` hold them
  together (`protected-name-spellings.json` and `covers-beside-broken-marks.json`).
- The proof is a comparison: every saved answer and about 3,000 made-up ones, before and after. It must say that
  nothing opened. The tool, `scripts/hidden_words/compare.py`, plants a leak first. It is on branch
  `refactor/p118-after`, **not in this version**.
- With no note found there is no name. Then only the AI's own cover marks hide anything.

### Answers while they are written

The screen gets the answer in pieces and draws it at once. Several clean-ups run on every piece. A power setting meant
for the plugin is taken out before you can read it. Sentences that only copy the Deck's power limits are cut, when the
question was not about power. Half a status tag is held back. A broken list of choices no longer eats what follows.

- `src/features/answer/bubble/buildAnswerSections.tsx` (finished words stay above the words still coming)
- `src/features/answer/stream/undecidedFenceOpener.ts` (hold back a mark that may still become a cover)
- `py_modules/backend/power/tdp_block.py` and `copied_range.py`
- `py_modules/backend/strategy/box_left_open.py` (a code box the AI never closed)
- `py_modules/backend/answer/stray_status_closers.py` and `copied_status_example.py`

**Before you change it:** words on screen only grow. Test letter by letter, not only the finished answer. A search
pattern that can read a row of blanks in many ways can hold the whole plugin still. Ten patterns did (section 4).

### The question box, Stop, X and pictures

Some buttons write their own words into the box. What you had typed, and your picture, are now kept aside and come
back. A choice under an answer uses that answer's picture. For half a second after a button has moved the highlight to
the box, A does nothing there. Stop works from the first moment. X leaves "Stopped." under the question, as Stop does.
Stop pressed while you look at another chat changes nothing in that chat.

- `src/features/ask/flow/questionBox.ts` (keeps typed words while a button fills the box)
- `src/features/ask/flow/picturesAskedWith.ts` and `questionPictures.ts`
- `src/shared/dpad/ignoreFastA.ts` and `src/features/ask/bar/questionBoxFastPress.ts`
- `src/features/ask/flow/useBonsaiAskOrchestration.ts` (every question goes out here)
- `src/features/answer/transcript/pictureBadge.tsx` (the picture sign)

**Before you change it:** a new button that fills the box must use `fillQuestionBox`. A new button that sends or stops
and lands on the box needs the half second too. Adding a hook to the Ask flow means updating the recorded order in
`tests/contracts/ask-hook-order.json`.

### Chats and the summary

A chat now knows which game each question was about. A summed-up chat no longer hands its summary over after a change
of game. "What else can I try?" remembers the answer above it, also while another game runs. A new chat is saved only
once something is asked. "Sum up" keeps the chats menu open and the button says how it goes. A saved chat that is too
long shows its newest 200 entries.

- `py_modules/backend/chats/chat_turn_game.py` (which game a question is about)
- `py_modules/backend/chats/chat_memory_service.py` (what goes along with a new question)
- `py_modules/backend/chats/chat_slot_service.py` (saving and loading)
- `src/features/chats/slots/useChatSlots.ts`
- `src/features/chats/sum-up/useMenuSumUpView.ts`

**Before you change it:** a typed follow-up that names no game is answered for the game that runs. That is your earlier
choice, not a fault.

### The highlight, when the panel has lost its focus

Close Quick Access with the keyboard open, open it again, and the page may no longer have the browser's focus. Then an
ordinary "focus this" does nothing, and focus events stop coming. Sliders showed no frame, menus could not be used,
and the opened thinking could trap you. The cure is always the same: use Steam's own move and listen to Steam's own call.

Steam also scrolls every control it lights. It does so after our own code has placed the page. A block that places
itself must tell Steam not to.

- `src/shared/dpad/highlightCalls.ts` (hear the highlight arrive, whoever says it first)
- `src/shared/dpad/useMenuUnderButton.ts` (the three small menus)
- `src/shared/dpad/coverRing.ts` (a spoiler cover and its "tap to hide" line)
- `src/features/answer/bubble/holdPlaceOnReturn.ts` (no flash when you come back to the tab)
- `src/features/answer/reasoning/reasoningBlockReading.ts` (`fnScrollIntoViewHandler` switches Steam's scroll off)

**Before you change it:** test once with the focus and once without (`src/test-harness/lostFocusPanel.tsx`). Write the
rule into [the focus notes](../../focus-graph.md). Do not touch the four files that set the panel's height. They took
four repairs in 0.7.0.

### The AI tab, and saying what failed

The Deck's own AI is read as one of five states. While nothing is known the button reads "Checking…". A silent AI is
offered "Repair the AI" instead of an install. A repair puts the AI program in place again and restarts it. It touches no
model. Everywhere something fails, one place builds the pair: plain words on top, the real error below. A message sent as a box
closes waits a second, or Quick Access slides over it (`src/shared/onceThePanelIsBack.ts`).

- `src/features/ai-connection/deckAiState.ts`
- `py_modules/backend/ollama/local_ollama_setup_service.py` (install, update, repair)
- `py_modules/backend/core/failure_words.py` and `src/shared/failureWords.tsx` (the pair)
- `src/shared/failureToast.ts` (the same pair in a pop-up)
- `src/features/answer/transcript/noAnswerNotice.ts` (an answer that never came, with "Ask again")

**Before you change it:** a new failure spot uses these files and writes no mix of its own. A test reads both languages
to keep the opening words alike (`tests/test_no_answer_arrived.py`).

### The exact Proton folder

Under an answer about a game's Proton data stands a card. The highlight starts on "Another game". Only "Look it up"
names a folder. The check for which game is meant is strict: one unknown word in the question and there is no card.

A game's Proton folder is where its data is, which is often not where the game is installed. A folder counts only when
Proton set it up. Of several, the one used last is named, with a line that an older one exists.

- `py_modules/backend/ask/proton_data_which_game.py` (which game, or none)
- `py_modules/backend/ask/proton_data_folder.py` (which folder)
- `py_modules/backend/ask/proton_folder_card.py` (the two steps)
- `src/features/proton-folder/useProtonFolderCard.tsx`

**Before you change it:** never name a folder nobody confirmed. A wrong one deletes somebody's saves. Games added to
Steam by hand get no card.

### How a question is read, and what stands under the answer

Auto knows more ways of asking about a boss or a place. A freeze inside a game no longer brings the log card. A
stutter counts as a speed question. A game's own "power" no longer brings battery settings. Under an answer: the
warning about losing files stays when the answer only says to copy a command. A Quick answer about a made-up thing says
"No close match". An achievement answer says which part comes from Steam. "Show details" uses everyday words.
The waiting time is now kept for each game.

- `py_modules/backend/ask/auto_mode_play_shapes.py` and `log_question_rule.py`
- `py_modules/backend/power/tdp_intent.py`
- `py_modules/backend/answer/copy_as_backup.py` and `destructive_advice_guard.py`
- `py_modules/backend/knowledge/kb_achievement_notes.py` and `kb_not_in_notes_notice.py`
- `src/features/answer/details/plainChipWords.ts`

**Before you change it:** word rules need questions written by somebody else. A rule that fits its own examples often
fails on new ones. The warning about losing files must never end up under a cover.

### Tests that never reach a real address

Some tests talked to the AI on the PC without anybody seeing it. Now every test run refuses any address it did not open
itself. A refused test fails by name, even when the code swallowed the refusal.

- `tests/no_real_network.py` (back end)
- `src/test-harness/noRealNetwork.ts` (screen)

**Before you change it:** one way through is left open, on purpose. Six library test files ask the PC's AI for meaning
numbers and skip where there is none.

## 3. How it was checked

- **A failing test came first** for each fix. One fix, one commit.
- **A second reader** (Opus) went through the riskier pieces before they landed. It found real faults, among them a
  safety warning that could slip under a cover, and the freeze.
- **The hidden-words comparison** ran on the joined code, not only on each piece.
- **Changes to what the AI is told** were measured on the PC. Another helper wrote the questions first and kept them
  from the builder. Answers were judged without knowing which was which. The pass line was written beforehand.
- **The full check** grew from 10,243 to 11,460 screen tests and from 6,163 to 6,562 back-end tests, all passing on the
  final build (`50e7f1caa`).
- **The Deck.** Eight test builds went on it, with stand-in AIs for scripted answers. It found misses no test had shown.
- **Test build 5:** of 27 rows, 22 passed, one ran half, four failed: a lost highlight with an unreadable long note, a
  hidden pop-up, a cut frame (all mended) and a follow-up after the game is closed (next version).
- **The last round:** build 7 missed two highlight rows of ten, the newest question and the long note. Both passed on
  build 8. Build 9 holds two cover mends of a second reader; both hold on the Deck.

## 4. What a next person should know

**Traps met on the way.** The longer form is in [the lessons](../../lessons-learned.md).

- A comparison that looks at the wrong thing prints the same good line as one that found nothing. Ours did, twice.
  Once it saw, it found a fault of 0.7.1 that 0.7.0 did not have: a name left in a code box.
- The first copy of the last build to the Deck broke off and nothing said so. Only the fingerprint showed it.
- A pop-up made as a box closes is drawn under Quick Access.
- What holds with a name to protect may not hold without one.
- Ten search patterns could freeze the plugin on a row like `+     +     +`. Five of them were in 0.7.0.
- The first cure for the opened thinking made the page slide to the start. Steam's scroll starts after ours.
- A repair used the update's job, and the update also fetches new copies of every model.

**Tried and left out.** Each had a pass line written before the result.

| What | Result | Needed |
|---|---|---|
| Settings by asking, plain word lists | 0 of 55 requests worked, then 5 of 60 | 30 |
| Asking the AI whether a question is about an ending | 38, then 39 of 50 covered. 11, then 6 of 100 covered for nothing | 40 covered, at most 4 |
| A wider rule for crash questions | 7 of 40 wrong | at most 2 |
| A rule for questions about mods | 5 of 15 | 12 |
| A follow-up after "I have no notes on that" | 21 of 50 loose notes held back | about 35 |
| Noticing that a question means another game | 8 of 30 wrong | at most 1 |
| Three ideas for what a chat remembers | changed too little | each had its own line |
| A new heading over the notes | the AI quoted the new words in 8 of 60 answers (4 before) | none |

The good half of settings by asking was safe: no sentence about a game changed a setting. So the list stayed strict and
missed most ways people ask.

**Waiting for you.** Nothing below is built into this version.

- Settings by asking: four ways to go on are drawn (board 27). The matching code is on branch `refactor/p118-37a`.
- Three small calls on board 28: the starter models box, a line while the AI thinks, a failed search. Today "Cancel" on
  the starter models box still installs the AI program.
- Story endings in or out. The work is on branch `refactor/p118-29`.
- The new Portal 2 notes, for you to read. They are on branch `refactor/p118-28-notes`.
- "What else can I try?" typed: should it stay with the answer above? Start on branch `refactor/p118-10b`.
- "Where do I start in Hollow Knight?": should Auto treat it as a Strategy question?

**Also open.**

- Built for the next version, on `refactor/p118-after`: words after a cover in a list, six small finds and the
  comparison tool.
- Deck rows are still owed, marked in [the Deck rows](../../testing-plan-118.md). The saved Deck walks and the
  README clips of this plan are not done.
- Plan 119 (a better "Deep", on its own branch) changes `name_reading.py`, `protected_name_matching.py` and the
  summary's spoiler rating. Read its work before you change those.
- Smaller faults found on the way are on [the roadmap](../../roadmap.md).
