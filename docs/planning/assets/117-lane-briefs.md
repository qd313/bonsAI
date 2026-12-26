# Plan 117: the task texts for the helpers

Written 2026-12-24 by the planning chat for [plan 117](../117-nine-features-and-0-7-0.md), at `11d55a640`. For helpers and for the one running the session, so it uses code names. What was read in the code stands
in [117-feature-facts.md](117-feature-facts.md). **Every file and line is checked again before a helper starts,** because plan 114 and round 1 move them.

A start message is short: the lane's name, the copy's path, the tip it was cut from, the scratch folder, "read `docs/planning/assets/117-lane-briefs.md`: the two sections before the lanes, then your own lane", the model and the effort.

## For every helper

1. [lane-rules.md](../../agents/lane-rules.md) holds. Your copy is cut from `refactor/p117-all` (round 1: from the tip in your message). One commit per step, the test first, light checks only.
2. **The drawing is the design.** Words on screen are copied letter for letter from the board source your lane names (`docs/demos/mockup-board-22/src/`). The `settled` list in that file counts too.
3. **New names from the first day.** A new text never holds an old name. The table is `F_NAMES` in `78-four-tabs.js`: AI, Game notes, Waiting and memory, Spoilers, Speech model, Characters, Screenshots and game logs, Reset and developer, Answer
   language. A place is written "in Settings, under Permissions" and "on the AI tab".
4. **Keep to your lines in a shared file.** The table says which are yours. If you need others, stop and report.
5. **New pieces go in new files.** `MainTabChatTranscript.tsx` has 48 code lines left for everybody. No limit is raised.
6. A new hook in the Ask hook: `tests/test_ask_hook_order.py` and `tests/contracts/ask-hook-order.json` in the same commit. A new back-end method: the word its area already uses in its name.
7. A new D-pad stop: a line in `docs/focus-graph.md`, a walk test with Steam's scroll, and one with the panel's focus lost (`src/test-harness/lostFocusPanel.tsx`).
8. The PC's Ollama has one graphics card. A test run takes the lock file `.scratch/p117/gpu.lock` in the shared folder first and removes it after.
9. Your report ends with the exact Deck steps for the rows your lane names ([117-deck-journeys.md](117-deck-journeys.md)).

## Promises between lanes

These names are fixed, so that lanes can be built side by side. Changing one is the session's call.

**A. New saved settings (G1 makes them, everybody reads them).** The old ones (`ask_mode`, `reply_verbosity`, `ask_think_effort`, `preset_single_chip`) stay in the file as they are, so going back to 0.6.0 loses nothing.

| Name | Values | Default | Read once from the old ones, only while the new one is missing |
|---|---|---|---|
| `answer_control` | auto, quick, deep | auto | Terse: quick. Else Expert, Detailed or thinking on: deep. Else auto |
| `tune_mode` | auto, speed, strategy, expert | auto | never |
| `tune_length` | auto, terse, balanced, detailed | auto | never |
| `tune_thinking` | auto, off, low, medium, high | auto | never |
| `suggestion_chips` | two, one, off | two | `preset_single_chip` true: one |
| `log_question_off` | on/off switch | off | never. "Not now" sets it. Turning the permission on clears it |

A saved style of Caveman turns the character "caveman" on and Random off, unless a character is on already. **Lane 4e does that one,** because the character has to be in the list first, or its name is thrown away.

**B. One decision (G4).** `py_modules/backend/ask/answer_plan.py`: `AnswerPlan(control, mode, length, thinking, steps, short_first, kind)`. `kind` is `plain`, `steps` or `trouble`, from Auto's own pick. It is made right after
`resolve_auto_choice` and handed down. Nothing further down reads the style or thinking setting again. It is saved with the answer.

| Control | An ordinary question | A boss, a place, "I'm stuck" | A crash or a log |
|---|---|---|---|
| auto | speed, **glance**, off, `short_first` | strategy, balanced, off, steps | expert, balanced, off |
| quick | speed, glance, off | strategy, glance, off, no steps | expert, glance, off |
| deep | expert, balanced, medium | strategy, balanced, medium, steps | expert, balanced, medium |

- **The new length is called `glance`.** `short` is taken: the settings and the style code read it as Caveman (`settings_service.py:306`, `reply_style_blocks.py:239`, `answer_depth_blocks.py:50`).
- **Thinking only with a yes.** "medium" holds only when the payload says `thinking_ok` (promise C). Without it deep answers at the same length and does not think. That is the maintainer's rule of 16 September: thinking is not checked for spoilers, so a notice comes first.
- **"steps"** means the list of steps in the first answer when a boss or a place is named (lane 4s). With no name ("I'm stuck") the choice buttons come, as today.

A `tune_*` value that is not auto wins over its column. **No `answer_control` in the payload means: exactly today's behaviour,** letter for letter. (Tab 9: `b9-A`, a boss gets the steps at once.)

**C. Three new optional fields in the ask payload, both sides (G4):** `answer_control`, `achievement` (`{name, description}`) and `thinking_ok` (the person once said yes to the thinking notice, `bonsai:thinking-notice-accepted-v1`, which only the browser knows). Not set: not sent. Later lanes only
fill the arguments.

**D. The second part of an answer: G5 saves it, 9a makes it, 4f shows it.**

- **Saved:** an AI turn may hold `more`: `{part: more|steps, text, status: done|stopped|failed, reasoning, details}`. The finished status of an answer holds its `turn_id` (today the screen never gets it).
- **It is a job of its own kind beside the answer,** as summing up is (`kind: "sum_up"`, which the Ask screen passes over). Status: `kind: "second_part"`, `turn_id`, `part`, `status`, `wait`, and the text only when it is done. The answer itself stays "completed". So the short answer is not wiped, Ask is not
  greyed out, no second pop-up comes, and the chat's last mode does not change (`remember_answered` is not called).
- **The back end starts it,** right after the short answer is saved, because no screen code runs while the panel is closed. One small function decides, `starts_by_itself(plan, game_running)`. Only after an answer the AI wrote, that ended well and is in a chat. Never after a thank-you, a command, a stop,
  a failure or "Ask anyway". Its own memory check, also when the AI is loaded already.
- **Anything else stops it first, within a second, and is never told "busy":** a new question, `stop_answer_second_part`, Clear session, deleting the chat, Clear all data, summing up. A stopped part keeps its words.
- **It takes from the question** its picture, game, character, spoiler yes and `thinking_ok`. The AI gets the same notes, and the short answer as "the player has read this already, go on from there and do not say it again". `more` runs as deep, `steps` as strategy with the list.
- `start_answer_second_part(turn_id, part)` starts one by hand ("Tell me more", "Give me steps").

**E. The wait (2a).** The status poll holds `wait`: `{stage: notes|log|waking|reading, expected_ms: number|null, elapsed_ms}`. The method `get_answer_wait_estimates` gives the usual whole time for `quick`, `steps` and `deep` as things are now (game or not).

**F. The row (1a).** `MainTabPresetRow` takes `suggestionCount: 0|1|2` and `pair: {left, right} | null`, each `{label, onPress}`. A pair always shows both, whatever the count.

**G. Places in the chat (G2).** `ChatEndSlot`: one card at a time at the end of the chat, order: held question, "Which step goes wrong?", today's notes. `UnderAnswerSlot`: one button row at a time between the answer and "Was this helpful?". Both register
their D-pad stops, and with nothing in them they take no room and no stop.

**H. Sections (G3).** `src/features/settings/sections/PermissionsSection.tsx` and `AboutSection.tsx`, section ids `permissions` and `about`.

**I. Achievements (7a).** `useGameAchievements(appId)` gives `{state: none|loading|ready, missing}`. `openAchievements(appId, name)` and `closeAchievements()` in `achievementsStore.ts`.

---

## Round 1, from go

**S0. The landing scripts move into `scripts/`** (Sonnet medium, 15 min, first of all). From `.scratch/p114/`: `land_gates.sh` becomes `scripts/land_checks.sh <folder>` (today the folder is written into it), with `py_parts.py`, `screen_retry.py`,
`deploy_from.mjs`. Copy `.scratch/p116/fr-scripts/` to the workshop. **Passes when** a full run in a copy (`p117-gate`) is green and its copy-paste figure is the shared folder's.

**G1. Every new saved setting, in one go** (Sonnet high, 45 min). Promise A without Caveman. AGENTS.md, "Settings", lists the places. The values and their setters also go through `src/index.tsx` and `useMainTabPayload.tsx`, not used by anything yet.
**Passes when** every line of table A is a test on both sides, a second start changes nothing, a damaged file gives the defaults, and the old values are still in the saved file. Facts: "Answer control: back end" 2, "Suggestion row" 2.

**G2. Two empty places in the chat** (Opus medium, 45 min). Promise G. `ChatEndSlot` takes over the place of today's log note (`MainTabChatTranscript.tsx:1691`) and holds that note at first. `UnderAnswerSlot` joins the three chains down from the answer, the
chain up from the rating row, and `replyStopRegistry.ts`. **Passes when** a person sees and feels no change: the walk tests of Main are untouched and green. A stand-in button in each place is reached by Down and Up, with and without the panel's focus.

**G3. Two empty sections in Settings** (Sonnet high, 25 min). Promise H, wired through `SettingsTab.tsx`, `settingsTabFolds.ts`, `useSettingsTabFocus.ts`, `useSettingsTabPayload.tsx` and `src/index.tsx`. They stay hidden behind one constant until 8a and 8b
fill them. The values both need are listed in the facts, "Four tabs" 9. **Passes when** Settings looks and walks as before, and with the constant on both sections open, close and are met by the D-pad.

**G4. One decision at the start of a question** (Opus medium, 55 min, second opinion reads). Promises B and C. **First a test that does not exist yet:** the whole text sent to the AI for twelve questions, today's settings, before and after. **Passes when** those
twelve are the same letter for letter, every cell of table B is a test, and a sum-up job still uses its own settings. Trap: a mode name missing from the cap table runs as Speed without a word.

**G5. An answer can have a second part** (Opus medium, 60 min, second opinion reads). First commit: 116's lane SV (`116-bug-facts.md`, read `039449442` first). Then the first point of promise D, back end only: the field, saving a part into a turn found by its id, `turn_id` in the finished status. The next question's memory gets both parts. A turn that was summed up
already is not read again, so the sum-up takes the long part only when it came first. **Passes when** a saved chat with a second part survives a restart, a chat without one is byte for byte as before, Stop in the second part leaves the first one finished, and the
200-answer cap counts one answer.

**1a. The row above the question box** (Opus medium, 45 min). Promise F, option `b1-B`. With 0: **an empty chat has no row at all. From the first question on, the row's place is there** (28 points), with the copy of "Show details" while the real line is out of
sight and nothing else otherwise. It never comes or goes while somebody scrolls. The help button and the screenshot offer still show. The AI's extra suggestion and its placeholder go. Up from the question box then reaches the chat, Down from the answer
the box (today both are dead ends with 0). **Passes when** a walk with 0, 1, 2 and a pair meets every stop once each way. Row: CHIPS-OFF.

**2a. What the AI is doing, and how long it took last time** (Sonnet high, 45 min). Promise E. The stage has a name already (`thinking_phase_key` in `main.py`), it is only never sent. Ollama's last message holds the load and reading times, and today they are dropped
(`ollama_chat_stream.py:376`). Keep the last ten waits per AI model, game or no game, loaded or not, in `answer_waits.json` beside the settings, and let "Clear all data" remove it. The usual time is the middle of the last five. **First, ten minutes on this PC:** does
`/api/ps` show a model while it loads? If yes that is the end of "waking". If not, the usual load time is. The chatty waiting lines go, the ones in a character's voice too. The summing-up line stays. The comment that forbids guessing the time left is rewritten, because
the maintainer decided it. **Passes when** the stages come in order in a replayed run, and a third wait has a time and a first has none.

**3a. Crash questions get the game's log** (Opus medium, 40 min). This is 116's lane CR. A rule of its own in `auto_mode_rules.py`, from Auto's own words, without the Ollama and slow-AI ones. **Leave the old function alone,** five other things use it. A method
`check_ask_log_permission(question, app_id)` answers `{ask: true|false}`: a crash question, a game running, the switch off, `log_question_off` off. **Passes when** the twelve questions of plan 115 count and twenty others do not.

**4b. Quick's words, and the tests of Quick and Deep** (Sonnet high, 60 min). A new length `glance` beside Terse: two or three short sentences, the one thing to do first, no list, no menu, no steps, no title. Warnings about losing files stay. For Strategy it also
switches off the menu (`ollama_prompts.py:896-933`). The "Headline first" line goes with it, because it asks to keep every detail (`reply_style_blocks.py:86-90`). Then tests T1 and T2 of the plan's section 6, on this PC, with a script on top of `eval_kb_answers.py`. The bar is in the plan and is not changed after a result.

**6t. Does the AI write headings when asked?** (Sonnet high, 50 min). Test T4. One added instruction for Expert and for the second part: one or two sentences first, then a short title of two to five words on its own line starting with `## ` for each part, and a title
never gives a story secret away. Lands only if the test passes.

**7a. The list of missing achievements** (Sonnet high, 50 min). Promise I, drawing `gList` in `77-achievements.js`. The reader copies the shape of `steamParental.ts`, with a 10 second limit. Built as a view in the Search tab, like the game note page. Order: nearly
finished first, then the share of players. **Steam hands over the names and words of hidden ones too, so the plugin covers them:** one line "24 hidden ones", opened to covered rows, each uncovered by its own press. With "Hide spoilers until I tap" off they are open.
Pictures only from Steam's own address and only while internet downloads are allowed, else a plain trophy. LB or RB closes the list. B goes to the question box with the highlight on the game's name. **Passes when** a stand-in with 63 entries walks top to bottom and back, no
hidden name is in the page before its press, and no answer from Steam gives no list and no error.

**7b. The game's name becomes a button** (Opus medium, 45 min). Drawing `gName`. A button only when the running game has a missing achievement, else plain text and no stop, as today. Between the paperclip and the mode. Its own Left, Right, Up and Down. While an
answer is written it rests, like the paperclip. The style class `scripts/deck_kb_readback.py` reads stays. **Passes when** the strip's walk tests without achievements are unchanged, and with them Left and Right meet the name once each way.

**10. Build tidy-ups, the release robot, main's README** (Sonnet high, 45 min). It is joined with `git merge`, because the pick script stops at a merge commit. Three commits, details in [117-release.md](117-release.md). **(a)** `packageManager` in `package.json`, the three workflows on the same pnpm and Node, `packages/bonsai-mcp` on
pnpm. Lock files are made in a plain clone in your scratch folder, never in a copy. **(b)** Everything but a tag makes a **draft** release. **(c)** The four commits main has and we do not, as a real merge. **Passes when** `git merge-tree` of the result and `origin/main` shows no
clash. The rest is proven by one run on GitHub.

**PL. The pretend Kids lock** (Sonnet high, 30 min). The first half of 116's lane PF ([116-owed-checks.md](116-owed-checks.md), "four new ways", number 3): a script that makes the plugin's screen hear "locked" from Steam's own function, ends by itself after ten minutes
and leaves nothing behind. Everything found with it is written as "pretend lock".

**RA, RP, FO, PB, CB.** Plan 116's lanes, unchanged: [its section 6](../116-bugs-and-verify-toward-zero-seventh-sweep.md) has the model and the pass line, [its facts page](116-bug-facts.md) the cause. RP gets a second-opinion read before it lands.
RP leaves the reading place in one small function, because 6a uses it.

## Round 2, each as soon as what it needs is in the joint copy

**1b. Settings: Two, One or Off** (Sonnet high, 25 min, after G1, G3, 1a). Option `a1-A`. One row, section line "Two", "One" or "Off". The Search row follows. Row: CHIPS-OFF.

**2b. The wait in one line** (Sonnet high, 35 min, after 2a). Option `a2-B`: **bold** stage, then "about 17 s left". Words: "Looking in your game notes", "Reading the log", "Waking the AI", "Reading the notes" (without notes: "Reading your question"). The very
first time: "Waking the AI · the first time takes a minute or two". Nothing to go by: the stage alone. Over time: "longer than usual". Nothing shows in the first 1.2 seconds. The seconds tick in a small piece of their own, so the chat is not drawn again each second.
Rows: WAIT-*.

**3b. The card, and the question it holds back** (Opus medium, 60 min, second opinion reads, after G1, G2, 3a, RA). Drawing `pCrash` and `pKids`. The hold sits right after the ten-chat hold. The question shows above the card. Allow: save first, then send, once. Not
now: set `log_question_off`, send once. B, closing the panel, another chat, Clear or a second question: the words are back in the box, nothing is sent. The highlight starts on Not now. No quick answer from the back end within a second: just send. The safe save of the
downloads box moves to `savePermission.ts` and both use it. The old note and `troubleshootingAskHeuristic.ts` go. Rows: PERM-*.

**4c. The menu with three choices** (Opus medium, 50 min, after G1, G4, 7b). Drawing `oMenu`, words `O_ALL` and `O_HINT`. Opens on the current choice. Fits at Tiny and Large. A dot when a `tune_*` value overrules it (`oDev`). The screen then sends `answer_control` and `thinking_ok`, and its
own `askMode` is auto or the tuned one, so everything that knows "Auto" today keeps working. **That worked-out mode is never saved,** or the old setting is lost. Choosing Deep in the menu shows today's thinking notice. "Keep it off" gives the longer answer without thinking. Somebody whose Expert became Deep
with the update sees no notice and gets what they had, until they choose Deep themselves. Option `b4-B`: **nothing tells the person about the change.** The late placing
of this menu (116's MH) is cured here. Rows: MENU, OLD-SETTINGS.

**4d. The old controls move to the Developer tab** (Sonnet high, 40 min, after G1). Drawing `oDev`: "Answer tuning" with three rows, each starting on Auto. Five choices fit in a row at 10.5 points. Hiding the Developer tab puts all three back on Auto. The section
"Reply style" leaves the other tab. Row: TUNING.

**4e. Caveman, and texts that name old modes** (Sonnet high, 40 min, after G1). Drawing `oCave`. An entry on both sides, its own instruction ("speak as X from Y" does not fit), picture, colour. Random never picks it. Then the last line of promise A, on both sides. A suggestion that wanted another mode gets it for that
one question and no longer changes the setting. "Switch Ask mode" messages get new words. **Passes when** names, numbers and warnings are exact in ten answers. Row: CAVEMAN.

**5a. What is saved for "Did it work?"** (Sonnet high, 45 min, after G5). The saved checklist gets the chat's id and the answer's id (six places rebuild it field by field and would drop them). A turn may hold `worked` and `asked_how_it_went`. The text about the
checklist gets one more line for the AI: what was tried already, leave it out. With the short length too. **Passes when** an old list without a link still loads and never leads to the question.

**4s. A boss gets the steps at once** (Sonnet high, 50 min, second opinion reads, after G4, 4b, CB). Picked on tabs 4 and 9 (`O_ANS.Auto`), and not so today: the first answer about a boss ends with choice buttons ("Where are you at?"), and the list comes only after a press
(`ollama_prompts.py:896-933` against `:878-891`). With `steps` and a named boss or place, the list takes the buttons' place, without the "If you want to cheat" part. With no name the buttons stay. The later steps stay covered. Then test T6. If it says no, the buttons stay as they are today, and "Give me
steps" and "Did it work?" live with the list that comes after a press. Row: STEPS-FIRST.

**9a. The long part, the AI's side** (Opus medium, 65 min, second opinion reads, after G4, G5, 2a, 4b). Promise D, all but the saving. Trap by trap: the busy answer (`background_ask_rpc.py:399-413`), Stop (`:102-166`), the last mode (`:268`), the memory check that lets a loaded AI through
(`ollama_memory_guard.py:342`). The stage and the time come as in promise E. Then test T7. **Passes when** a replayed evening holds: short answer, part by itself, a new question in the middle, a chat change, a closed panel, a plugin reload (the part is lost, the short answer is not), and the main status never
leaves "completed". Rows: MORE-*.

**6a. Folded headings and "Show the rest"** (Opus high, 75 min, second opinion reads, after G2, RP, FO, PB, 6t). Options `a6-A` and `b6-B`, drawings `hFold` and `hRest`. Only a finished answer taller than the room it has. Titles: `#` lines and lines that are only bold. With two or more titles: the text before the
first, then one line per title. Without: the first paragraph (up to about 300 letters, never cut inside a list, a cover or a code box), then "Show the rest". The steps and the choice buttons under an answer are not folded. A title inside a cover stays covered. It never
folds while the highlight is in the answer. When it folds, the answer's top stays where it was. Copy and Save take all. Older answers fold too. If 6t says no, "Show the rest" is built alone. Rows: FOLD-*.

**7c. Asking about an achievement** (Sonnet high, 45 min, after 7a, G4, RA). Drawing `gAsk`. The question is `How do I get “Grubfriend”?`. Steam's description goes in the field `achievement`, not in the question's text. The name counts as asked about, so no cover hides it. Retry keeps the
field. Without a matching note the answer says that it guesses, with the honest line that exists. Then test T5. Rows: ACH-*.

**8a. Permissions inside Settings, and every link to them** (Opus high, 60 min, after G3). Drawing `fPerm`. Every link opens Settings, opens the section, puts the highlight on the row. **B goes back to where the link was,** also when that was Settings itself. The Kids
lock's banner and grey switches come along. A cut link is a bug: the list of callers is in the facts, "Four tabs" 5. Rows: TABS-JUMP, TABS-KIDS.

**8b. About inside Settings** (Sonnet high, 40 min, after G3). Drawing `fAbout`, its shorter words. The language list keeps its handling of Steam's redraw, and the section is still open after it. The support picture and the links keep their moves.

**KE** (after block 1A, RA, 1a, 7b), **CV, MK** (after 2a). Plan 116's lanes, unchanged, each with a second-opinion read.

## Round 3

**3c. Microphone, saving and screenshots** (Sonnet high, 45 min, after 3b, 8a). Drawings `pMic`, `pShots`, `pSave`. The same card. Allow goes on by itself: it listens, the pictures load, the save box opens. The function that is called again still believes the switch
is off (facts, "Permission card" 7), so it is told. These three ask every time. Row: PERM-PRESSED.

**4f. The rest by itself, "Tell me more" and "Give me steps", on the screen** (Opus medium, 60 min, second opinion reads, after G2, 2b, 4b, 4c, 6a, 9a). Picked: `a9-B` and `b9-A`, drawing `sAlone` in `78z-short-first.js`. 9a's job runs beside the finished answer. The screen keeps asking for its state once a
second while it runs, and draws no words before it is done. One place in the answer has three faces: "Writing the rest · about 40 s left" (A stops it), "Show the rest", and after a stop or a failure "Tell me more · about 40 s", which starts it again. The microphone and Ask stay usable meanwhile, and either one stops the part.
The AI gets the short answer as "already said" and goes on from there. The part folds like any long answer. A stopped part stays and says so. Copy and Save take both, Show details names both. "Give me steps" stands under an answer that names a boss or a place and
has no steps. Test T3 first. Rows: MORE-*, STEPS.

**5b. "Did it work?" on the screen** (Opus medium, 50 min, after 5a, 1a, G2, 3b). Option `a5-B`, drawing `dFlow("B")`. The pair shows when: the newest answer finished, a note of kind boss is attached and its name is the thing asked about, five minutes have passed since the
answer (the saved time), the panel was closed since, nobody was asked about this boss in this chat. It also shows with the suggestions off. **Words: "I beat Soul Master" and "Still stuck"** ("on him" is wrong for Hornet or the Mantis Lords). Beat: the steps close, a green
tick "Worked for you", counted as Helpful without the pop-up, the rating row is not asked again. Stuck: the card "Which step goes wrong?" with the saved steps and "Something else", then the question goes out with what was tried. Rows: WORK-*.

**8c. Four tabs** (Opus high, 50 min, after 8a, 8b, 1b, 4d). Drawing `fNew` and `fAi`. The two pages go, their ids stay known. A saved tab that is not there opens Settings. Sections in the drawn order, "Chat" joins text size, suggestion chips and "Remember what I typed".
Not drawn, so as today: accent intensity under Characters, the PC's address under "AI and models", the memory bar under "Waiting and memory". The night set follows. Rows: TABS-*.

## Round 4

**8d. The plain names on the screen** (Sonnet high, 45 min, after 8c, 3c, 4f, 5b, 4e). `F_NAMES`, and the picked words of board 21 (tabs 5 and 6, 116's lane WO). Trap: `MainTabUnifiedAskBar.types.ts:68` looks for a name inside a message, change both. **Passes when** a search for each old name
finds only the Search tab's words, history pages and "Built on Ollama!".

**8e. The plain names in the back end** (Sonnet high, 40 min, after 8c, 7c, 3a). The messages and what the AI is told about tabs, modes and "tiers". Then twenty of T1's questions once more: no answer may be worse.

**11. The guide, the help page, the README's words** (Sonnet high, 45 min, after 8c, 10). About 75 places in `troubleshooting.md`, 35 in `guide.md`, 9 in the README. New short parts for what is new. Pictures come later, by the films' list in the release page.

## After the release candidate, never in it

Plan 116's DQ, GL, MH (without the mode menu), LF, JB, SF, KN, BF, RL, TS, PF (the pretend finger), CL. They are built in a second joint copy and go to `experimental` after the merge.

## The lanes at a glance

Made by a script from one list on 2026-12-24. It checked that every file exists, that nothing waits for a lane of its own round or a later one, and that two lanes of one round never have the same lines. **43 lanes, no clash. The longest chain is 230 minutes of building**
(RP, 6a, 4f, 8d). Minutes are the middle time of helpers of that kind on 23 and 24 December.

| Lane | What | Model | Minutes | Waits for |
|---|---|---|---|---|
| | **Round 1** | | | |
| S0 | The landing scripts of plan 114 move into scripts/ | Sonnet medium | 15 | go |
| G1 | Every new saved setting, in one go | Sonnet high | 45 | go |
| G2 | Two empty places in the chat | Opus medium | 45 | go |
| G3 | Two empty sections in Settings | Sonnet high | 25 | go |
| G4 | One decision at the start of a question | Opus medium | 55 | go |
| G5 | An answer can have a second part (and 116's SV) | Opus medium | 60 | go |
| 1a | The row above the question box takes two, one, none or a pair | Opus medium | 45 | go |
| 2a | What the AI is doing, and how long it took last time | Sonnet high | 45 | go |
| 3a | Crash questions get the game's log (116's CR) | Opus medium | 40 | go |
| 4b | Quick's words, and the tests of Quick and Deep | Sonnet high | 60 | go |
| 6t | Does the AI write headings when asked? | Sonnet high | 50 | go |
| 7a | The list of missing achievements | Sonnet high | 50 | go |
| 7b | The game's name becomes a button | Opus medium | 45 | go |
| 10 | Build tidy-ups, the release robot, main's README | Sonnet high | 45 | go |
| PL | 116: the pretend Kids lock (first half of PF) | Sonnet high | 30 | go |
| RA | 116: the round arrow and the question box | Sonnet high | 40 | go |
| RP | 116: Up, LB and RB keep the reading place | Opus medium | 50 | go |
| FO | 116: the page while an answer is written | Opus medium | 30 | go |
| PB | 116: no line break inside a paragraph | Sonnet high | 20 | go |
| CB | 116: words lost after a cut choice box | Sonnet high | 30 | go |
| | **Round 2** | | | |
| 1b | Settings: Two, One or Off | Sonnet high | 25 | G1, G3, 1a |
| 2b | The wait in one line | Sonnet high | 35 | 2a |
| 3b | The card, and the question it holds back | Opus medium | 60 | G1, G2, 3a, RA |
| 4c | The menu with three choices | Opus medium | 50 | G1, G4, 7b |
| 4d | The old controls move to the Developer tab | Sonnet high | 40 | G1 |
| 4e | Caveman, and texts that name old modes | Sonnet high | 40 | G1 |
| 5a | What is saved for "Did it work?" | Sonnet high | 45 | G5 |
| 6a | Folded headings and "Show the rest" | Opus high | 75 | G2, RP, FO, PB, 6t |
| 7c | Asking about an achievement | Sonnet high | 45 | 7a, G4, RA |
| 4s | A boss gets the steps at once | Sonnet high | 50 | G4, 4b, CB |
| 9a | The long part, the AI's side | Opus medium | 65 | G4, G5, 2a, 4b |
| 8a | Permissions inside Settings, and every link to them | Opus high | 60 | G3 |
| 8b | About inside Settings | Sonnet high | 40 | G3 |
| KE | 116: Steam's keyboard closes after Enter | Opus medium | 45 | RA, 1a, 7b |
| CV | 116: covers in three rare shapes | Opus medium | 45 | go |
| MK | 116: scraps of hidden marks | Opus medium | 45 | 2a |
| | **Round 3** | | | |
| 3c | Microphone, saving and screenshots ask the same way | Sonnet high | 45 | 3b, 8a |
| 4f | The rest by itself, "Tell me more", "Give me steps" (tab 9) | Opus medium | 60 | G2, 2b, 4b, 4c, 6a, 9a |
| 5b | "Did it work?" on the screen | Opus medium | 50 | 5a, 1a, G2, 3b |
| 8c | Four tabs | Opus high | 50 | 8a, 8b, 1b, 4d |
| | **Round 4** | | | |
| 8d | The plain names on the screen (and 116's WO) | Sonnet high | 45 | 8c, 3c, 4f, 5b, 4e |
| 8e | The plain names in the back end and in what the AI is told | Sonnet high | 40 | 8c, 7c, 3a |
| 11 | The guide, the help page, the README's words | Sonnet high | 45 | 8c, 10 |

## Whose lines, in files that several lanes of one round touch

Line numbers of `11d55a640`. They move, the neighbourhood does not. A file that is not here belongs to one lane per round.

| File | Round | Lane and lines |
|---|---|---|
| `main.py` | 1 | **G5** 1520-1600; **2a** 530-725; **3a** 820-860 |
| `main.py` | 2 | **5a** 900-1100; **9a** 640-725, 1520-1600 |
| `py_modules/backend/ask/background_ask_rpc.py` | 1 | **G4** 466-480; **G5** 210-300, 500-520 |
| `py_modules/backend/ask/background_ask_rpc.py` | 2 | **7c** 480-512; **9a** 95-172, 255-330, 392-420 |
| `py_modules/backend/ask/game_ai_request.py` | 2 | **7c** 395-640; **9a** 321-394, 820-904 |
| `py_modules/backend/ask/ollama_ask_service.py` | 1 | **G4** 170-352, 445-455; **2a** 405-432 |
| `py_modules/backend/prompts/ollama_prompts.py` | 1 | **G4** 528-560; **4b** 820-1000 |
| `py_modules/backend/prompts/ollama_prompts.py` | 2 | **7c** 560-800; **4s** 896-935 |
| `py_modules/backend/strategy/strategy_guide_parse.py` | 2 | **5a** 570-640; **4s** 1-569 |
| `answer/bubble/buildAnswerBubbleElement.tsx` | 3 | **4f** 240-350; **5b** 460-557 |
| `answer/reply-actions/buildReplyActionsElement.tsx` | 1 | **G2** 660-760; **RP** 580-595 |
| `answer/transcript/MainTabChatTranscript.tsx` | 1 | **G2** 1000-1010, 1420-1430, 1610-1625, 1685-1695; **RA** 1505-1520 |
| `ask/bar/useMainTabAskBarFocus.ts` | 1 | **1a** 165-200; **7b** 245-300 |
| `ask/flow/useBonsaiAskOrchestration.ts` | 1 | **G4** 880-895; **RA** 640-652, 768-800, 955-965, 1080-1102 |
| `ask/flow/useBonsaiAskOrchestration.ts` | 2 | **3b** 565-605, 690-700, 1050-1062; **4e** 783-793; **7c** 1082-1100; **KE** 655-668 |
| `main-tab/MainTab.tsx` | 3 | **3c** 412-432; **5b** 385-411 |
| `plugin-shell/tabs/useMainTabPayload.tsx` | 1 | **G1** 150-220; **1a** 265-390 |
| `search-tab/bonsaiSettingsIndex.ts` | 2 | **1b** 48-54; **4d** 64-70; **8a** 36-46, 72-100 |
| `src/index.tsx` | 1 | **G1** 290-320; **G3** 940-1020 |
| `src/index.tsx` | 2 | **4c** 300-312, 486-494, 766-778, 868-882; **8a** 622-632, 746-756, 850-860, 944-952, 1010-1020 |

## Files per lane

Paths start in `src/features/`, `py_modules/backend/` (written B/) or at the root. Tests beside the code are the lane's too.

- **S0:** New: `scripts/land_checks.sh`, `scripts/py_parts.py`, `scripts/screen_retry.py`, `scripts/deploy_from.mjs`.
- **G1:** `settings/bonsaiSettingsSchema.ts`, `settings/bonsaiSettingsNormalizers.ts`, `settings/usePluginSettings.ts`, `B/settings/settings_service.py`, `scripts/settings_list.json`, `tests/contracts/settings-defaults.json`, `tests/contracts/settings-hostile-inputs.json`, `src/index.tsx` 290-320, `plugin-shell/tabs/useMainTabPayload.tsx` 150-220.
- **G2:** `answer/transcript/MainTabChatTranscript.tsx` 1000-1010, `answer/transcript/MainTabChatTranscript.tsx` 1420-1430, `answer/transcript/MainTabChatTranscript.tsx` 1610-1625, `answer/transcript/MainTabChatTranscript.tsx` 1685-1695, `answer/bubble/buildAnswerBubbleElement.tsx` 350-360, `src/shared/dpad/liveTurnFocusGraph.ts`, `src/shared/dpad/replyStopRegistry.ts`, `answer/reply-actions/buildReplyActionsElement.tsx` 660-760, `answer/transcript/usePermHintNavTargets.ts`. New: `answer/transcript/ChatEndSlot.tsx`, `answer/transcript/UnderAnswerSlot.tsx`.
- **G3:** `settings/SettingsTab.tsx`, `settings/settingsTabFolds.ts`, `settings/useSettingsTabFocus.ts`, `plugin-shell/tabs/useSettingsTabPayload.tsx`, `src/index.tsx` 940-1020. New: `settings/sections/PermissionsSection.tsx`, `settings/sections/AboutSection.tsx`.
- **G4:** `B/ask/background_ask_rpc.py` 466-480, `B/ask/auto_mode_join.py`, `B/ask/ask_payload.py`, `B/ask/game_ai_request.py`, `B/ask/ollama_ask_service.py` 170-352, `B/ask/ollama_ask_service.py` 445-455, `B/ask/ollama_ask_budgets.py`, `B/prompts/ollama_prompts.py` 528-560, `B/chats/chat_sum_up_job.py`, `ask/flow/useBonsaiAskOrchestration.ts` 880-895, `ask/flow/askOrchestrationArgs.ts`. New: `B/ask/answer_plan.py`.
- **G5:** `B/ask/background_ask_rpc.py` 210-300, `B/ask/background_ask_rpc.py` 500-520, `B/chats/chat_slot_service.py`, `B/chats/chat_turn_recorder.py`, `B/chats/chat_memory_service.py`, `B/ask/stopped_answer_details.py`, `chats/slots/chatSlotTurns.ts`, `main.py` 1520-1600.
- **1a:** `preset-carousel/MainTabPresetRow.tsx`, `answer/details/DetailsSlot.tsx`, `answer/details/detailsSlotStore.ts`, `preset-carousel/presetRowLayout.ts`, `ask/bar/useMainTabAskBarFocus.ts` 165-200, `main-tab/MainTab.tsx` 385-410, `plugin-shell/tabs/useMainTabPayload.tsx` 265-390.
- **2a:** `main.py` 530-725, `B/answer/bonsai_stream_tags.py` 840-1150, `B/ask/ollama_chat_stream.py`, `B/ask/ollama_loading_line.py`, `B/ask/ollama_ask_service.py` 405-432. New: `B/ask/answer_wait_times.py`.
- **3a:** `B/ask/auto_mode_rules.py`, `B/ask/ask_game_logs.py`, `main.py` 820-860.
- **4b:** `B/prompts/reply_style_blocks.py`, `B/prompts/ollama_prompts.py` 820-1000. New: `scripts/kb/eval_answer_control.py`.
- **6t:** `B/prompts/answer_depth_blocks.py`. New: `scripts/kb/eval_headings.py`.
- **7a:** `search-tab/SearchTab.tsx`, `search-tab/searchTabStyles.ts`, `search-tab/searchJumpStore.ts`, `plugin-shell/tabs/useSearchTabPayload.tsx`. New: `achievements/steamAchievements.ts`, `achievements/achievementsStore.ts`, `achievements/AchievementsView.tsx`.
- **7b:** `ask/bar/AskStripGameTag.tsx`, `ask/bar/AskStripSendButtons.tsx`, `ask/bar/MainTabUnifiedAskBar.tsx` 565-700, `ask/bar/useMainTabAskBarFocus.ts` 245-300, `src/shared/dpad/navFocusRegistry.ts`, `src/styles/sections/section-8.ts`.
- **10:** `package.json`, `.github/workflows/tests.yml`, `.github/workflows/build-plugin-zip.yml`, `.github/workflows/validate-mcp.yml`, `packages/bonsai-mcp/package.json`, `README.md`.
- **PL:** New: `scripts/deck/pretend_lock.mjs`.
- **RA:** `ask/flow/useBonsaiAskOrchestration.ts` 640-652, `ask/flow/useBonsaiAskOrchestration.ts` 768-800, `ask/flow/useBonsaiAskOrchestration.ts` 955-965, `ask/flow/useBonsaiAskOrchestration.ts` 1080-1102, `ask/flow/applyBackgroundStatus.ts` 505-530, `answer/transcript/MainTabChatTranscript.tsx` 1505-1520.
- **RP:** `src/shared/dpad/chatTranscriptNavHelpers.ts`, `answer/bubble/answerBubbleUpFromWhole.ts`, `answer/bubble/answerBubbleReturn.ts`, `src/shared/dpad/answerPartLeft.ts`, `plugin-shell/useBonsaiPluginShell.ts` 185-200, `answer/reply-actions/buildReplyActionsElement.tsx` 580-595.
- **FO:** `answer/stream/useStreamScrollPin.ts`, `answer/stream/questionStaysReadable.ts`.
- **PB:** `answer/markdown/splitResponseIntoChunks.ts`.
- **CB:** `B/ask/ollama_service.py`, `B/strategy/strategy_guide_parse.py`.
- **1b:** `settings/SettingsTab.tsx` 270-300, `settings/settingsTabFolds.ts` 95-110, `preset-carousel/MainTabPresetAnimatedChips.tsx`, `preset-carousel/presetDecodeSlots.tsx`, `search-tab/bonsaiSettingsIndex.ts` 48-54.
- **2b:** `answer/reasoning/buildWaitingLineElement.tsx`, `answer/transcript/MainTabChatTranscript.tsx` 1510-1550, `ask/flow/applyBackgroundStatus.ts` 1-200. New: `answer/reasoning/waitWords.ts`.
- **3b:** `ask/flow/useBonsaiAskOrchestration.ts` 565-605, `ask/flow/useBonsaiAskOrchestration.ts` 690-700, `ask/flow/useBonsaiAskOrchestration.ts` 1050-1062, `answer/transcript/ChatEndSlot.tsx`, `answer/transcript/ChatTranscriptHintRows.tsx`, `downloads/downloadNotice.tsx`, `ask/flow/useAskSessionSnapshotActions.ts`. New: `permissions/AllowCard.tsx`, `permissions/savePermission.ts`, `ask/flow/heldLogQuestion.ts`.
- **4c:** `src/index.tsx` 300-312, `src/index.tsx` 486-494, `src/index.tsx` 766-778, `src/index.tsx` 868-882, `ask/bar/MainTabAskModeMenuPopover.tsx`, `ask/bar/askMode.ts`, `ask/bar/askModeHints.ts`, `ask/bar/useAskBarMenuToggles.ts`, `ask/bar/MainTabUnifiedAskBar.tsx` 330-440, `ask/bar/MainTabUnifiedAskBar.tsx` 705-860, `ai-connection/useThinkingNoticeGate.tsx`, `src/styles/sections/section-8.ts`.
- **4d:** `developer/developerTabFolds.ts`, `developer/DeveloperTab.tsx`, `ai-connection/OllamaTab.tsx`, `ai-connection/ollamaTabFolds.ts`, `plugin-shell/tabs/useOllamaTabPayload.tsx`, `plugin-shell/tabs/useDeveloperTabPayload.tsx`, `search-tab/bonsaiSettingsIndex.ts` 64-70.
- **4e:** `ask/flow/useBonsaiAskOrchestration.ts` 783-793, `B/settings/settings_service.py` 296-330, `settings/bonsaiSettingsNormalizers.ts` 350-370, `characters/characterCatalog.ts`, `characters/characterUiAccent.ts`, `characters/characterPropGlyphAppearance.ts`, `B/characters/ai_character_service.py`, `preset-carousel/presets.ts`, `preset-carousel/presetChipButton.tsx`, `preset-carousel/presetDecodeChipButton.tsx`, `B/knowledge/knowledge_base_chips.py`, `models/pull-box/PullModelsModal.tsx`, `models/pull-box/usePullModelDeleteConfirm.tsx`.
- **5a:** `B/strategy/strategy_checklist_session_service.py`, `B/strategy/strategy_checklist_rpc.py`, `B/strategy/strategy_guide_parse.py` 570-640, `B/chats/chat_slot_service.py`, `strategy/strategyChecklist.ts`, `strategy/strategyChecklistAnswer.ts`, `strategy/strategyChecklistPersistence.ts`, `chats/slots/chatSlotTurns.ts`, `main.py` 900-1100.
- **6a:** `answer/bubble/buildAnswerSections.tsx`, `answer/markdown/splitResponseIntoChunks.ts`, `answer/bubble/answerBubbleUpFromWhole.ts`, `src/shared/dpad/answerPartLeft.ts`, `answer/bubble/buildAnswerBubbleElement.tsx` 360-460. New: `answer/headings/splitAnswerByHeadings.ts`, `answer/headings/FoldedPart.tsx`, `answer/headings/useFoldWhenDone.ts`.
- **7c:** `B/ask/ask_payload.py`, `B/ask/game_ai_request.py` 395-640, `B/prompts/ollama_prompts.py` 560-800, `B/spoilers/strategy_entity_extraction.py`, `ask/flow/useBonsaiAskOrchestration.ts` 1082-1100, `B/ask/background_ask_rpc.py` 480-512. New: `scripts/kb/eval_achievements.py`.
- **4s:** `B/prompts/ollama_prompts.py` 896-935, `B/strategy/strategy_guide_parse.py` 1-569. New: `scripts/kb/eval_boss_steps.py`.
- **9a:** `B/ask/background_ask_rpc.py` 95-172, `B/ask/background_ask_rpc.py` 255-330, `B/ask/background_ask_rpc.py` 392-420, `B/ask/game_ai_request.py` 321-394, `B/ask/game_ai_request.py` 820-904, `main.py` 640-725, `main.py` 1520-1600, `B/ollama/ollama_memory_guard.py`. New: `B/ask/second_part_job.py`, `B/prompts/second_part_blocks.py`, `scripts/kb/eval_second_part.py`.
- **8a:** `permissions/PermissionsTab.tsx`, `permissions/usePermissionJump.ts`, `permissions/permissionJumpRegistry.ts`, `permissions/permissionDeepLink.ts`, `settings/sections/PermissionsSection.tsx`, `search-tab/bonsaiSettingJump.ts`, `search-tab/bonsaiSettingsIndex.ts` 36-46, `search-tab/bonsaiSettingsIndex.ts` 72-100, `src/index.tsx` 622-632, `src/index.tsx` 746-756, `src/index.tsx` 850-860, `src/index.tsx` 944-952, `src/index.tsx` 1010-1020.
- **8b:** `about/AboutTab.tsx`, `about/AboutLinks.tsx`, `about/AboutReplyLanguageSection.tsx`, `about/aboutTabStyles.ts`, `plugin-shell/tabs/useAboutTabPayload.tsx`, `settings/sections/AboutSection.tsx`.
- **KE:** `ask/flow/useBonsaiAskOrchestration.ts` 655-668, `ask/bar/useMainTabAskBarFocus.ts` 120-200.
- **CV:** `B/spoilers/fence_marks_on_own_line.py`, `answer/markdown/markdownFenceReader.ts`, `spoilers/expandOneLineSpoilerFences.ts`.
- **MK:** `B/answer/bonsai_stream_tags.py` 200-330, `B/answer/answer_pieces_join.py`.
- **3c:** `main-tab/MainTabMicPermissionHintRow.tsx`, `voice/useVoiceAskInput.ts`, `voice/VoiceInputSettingsSection.tsx`, `media/MainTabScreenshotBrowser.tsx`, `media/useScreenshotBrowser.ts`, `user-notes/useDesktopNoteSaveModal.tsx`, `permissions/PermissionDenyAction.tsx`, `main-tab/MainTab.tsx` 412-432, `ask/bar/MainTabUnifiedAskBar.tsx` 875-895.
- **4f:** `ask/flow/useBackgroundGameAi.ts`, `answer/transcript/UnderAnswerSlot.tsx`, `ask/flow/useBonsaiAskOrchestration.ts` 1161-1219, `ask/flow/applyBackgroundStatus.ts` 200-505, `answer/bubble/buildAnswerBubbleElement.tsx` 240-350, `answer/bubble/buildAnswerCornerSlots.tsx`, `developer/saveReplyToDesktopNote.ts`. New: `answer/second-part/useExtendAnswer.ts`, `answer/second-part/MoreButton.tsx`.
- **5b:** `answer/transcript/ChatEndSlot.tsx`, `main-tab/MainTab.tsx` 385-411, `plugin-shell/tabs/useMainTabPayload.tsx`, `answer/bubble/buildAnswerBubbleElement.tsx` 460-557, `answer/reply-actions/useReplyFeedbackChips.ts`, `strategy/useStrategyBranchActions.ts`. New: `strategy/didItWork.ts`, `strategy/WhichStepCard.tsx`.
- **8c:** `plugin-shell/tabTitles.tsx`, `plugin-shell/useDeckyTabs.tsx`, `plugin-shell/pluginStorage.ts`, `plugin-shell/useBonsaiPluginShell.ts`, `plugin-shell/tabs/usePermissionsTabPayload.tsx`, `plugin-shell/tabs/useAboutTabPayload.tsx`, `src/index.tsx`, `settings/SettingsTab.tsx`, `settings/settingsTabFolds.ts`, `scripts/deck_nightly_set.json`.
- **8d:** `ai-connection/ollamaTabFolds.ts`, `ai-connection/OllamaTab.tsx`, `settings/settingsTabFolds.ts`, `permissions/permissionDeepLink.ts`, `models/modelPolicy.ts`, `knowledge-library/KnowledgeBaseSection.tsx`, `search-tab/bonsaiSettingsIndex.ts`, `about/pluginQuickStartInstructions.tsx`, `src/shared/i18n/catalog.ts`.
- **8e:** `B/core/constants.py`, `B/prompts/ask_topic_instructions.py`, `B/prompts/answer_depth_blocks.py`, `B/ollama/local_ollama_setup_service.py`, `B/ollama/ollama_routing.py`, `B/answer/context_chip_builders.py`.
- **11:** `docs/guide.md`, `docs/troubleshooting.md`, `README.md`.
