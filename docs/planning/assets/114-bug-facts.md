# Plan 114: every open bug checked against the code

Two read-only lookups of 22 December 2026, made for [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md) at commit `1274f328b`,
copied as they came. **Plan 113 moves code after this date, so the one running the session checks every file and line again before a
helper gets it.** What the lookups call "today" is that commit. Answers the maintainer gave later the same night are in the plan's
section 3 and win over anything said here.

**Added later on 22 December:** plan 113 is closed and moved none of the plugin's code. It changed one plugin file,
`src/features/ai-connection/useLocalOllamaSetupFlow.tsx` (a reset only tests call), and many test files. So "collides with plan 113" below
no longer holds anyone up. Its own finds are in part 4.

## Part 1: the plugin

Checked against the code at commit 1274f328b. I changed nothing and ran no tests.

**For planning**
- All 11 are still true at least in part. Bug 4 can't be seen by a player.
- Bug 3 collides with plan 113, which is now running. Bug 1 collides slightly. The other nine don't edit what it names.
- Bug 11 has a fourth place the entry misses. It is what made the Deck performance suggestion buttons.

**1. Stop press starts the microphone: PARTLY**
- Cause: a guard already ignores the microphone for 0.6 s after an answer ends; a later press records. The entry omits the guard. The microphone returns whether or not the box is empty.
- Files: `src/features/ask/bar/useAskBarPressHandlers.ts:46,121-135`; `MainTabUnifiedAskBar.tsx:740-799` (same folder)
- Tests: `src/features/ask/bar/MainTabUnifiedAskBar.stopTurnsMic.test.tsx`
- Size: judgment. The rig's press was far later than 0.6 s, so it is unclear a person would hit this.
- Seen or pressed: yes, so the maintainer picks first.
- Deck pass: A pressed a chosen moment after Stop vanishes starts no recording. A rig can do this.
- Plan 113: slightly. It uses two of the D-pad memory files being merged.

**2. Star on a model the PC lacks says nothing: STILL TRUE**
- Cause: the box knows the model is "missing" but has empty words for that case. The star also doesn't stay. The entry is right.
- Files: `src/features/models/pull-box/PullModelsModal.tsx:274`; `nextAskModel.ts:39-44` (same folder)
- Tests: `PullModelsModal.trueStar.test.tsx:121` expects no notice.
- Size: small, but needs words. An unreachable or still-loading PC also counts as "missing" (`src/features/models/useTryOrderPlaces.ts:279-282`).
- Seen or pressed: yes, a new notice. Maintainer picks.
- Deck pass: the star press shows the reason. A rig can, with the AI on the PC and a model that is only on the Deck (must be set up).
- Plan 113: no.

**3. Unused code: STILL TRUE (none of it is used by the running plugin)**
- Where: `contextChipsFromSnapshot.ts:122`, `liveTurnFocusGraph.ts:526`, `focusNavigation.ts:81,87`, `OllamaWhereAiRunsSection.types.ts:92`, `KnowledgeBaseSection.tsx:209`, `main.py` (8 imports), `game_ai_request.py:156-159`, `tdp_service.py:32`, `section-6.ts:493`, `DeckFocusSlider.tsx:258-259`
- Cause: leftovers. More than the entry says: nothing draws the session strip either, and the D-pad check script names the two functions (`scripts/check-focus-patterns.mjs:124`).
- Tests using them: `contextChipsFromSnapshot.test.ts:94`, `test_tdp_service.py`, `navFocusRegistry.test.ts`, `liveTurnFocusGraph.test.ts`, `MainTabChatTranscript.turnHeaders.test.tsx:145,165`
- Size: mostly mechanical. Judgment for the focus name (a chain of callers), the check script and the test-only branch.
- Seen or pressed: no.
- Deck pass: a walk of Main and the Ollama tab matches the walk before. A rig can.
- Plan 113: YES. It touches the D-pad folder, `src/index.tsx`, the plugin shell and the question function's file. Run it after 113, or split off the parts outside those.

**4. "Random" character switch read two ways: PARTLY (in code only)**
- Cause: the two readers differ for words such as "false". But the back end converts the value before the screen gets it (`main.py:829-832`, `settings_service.py:497,559`). The entry is wrong that the screen would show it on.
- Where: `ai_character_service.py:207`; `src/features/settings/bonsaiSettingsNormalizers.ts:226,457`
- Tests: `tests/contracts/settings-hostile-inputs.json` has no character cases; both languages' contract tests read it.
- Size: mechanical. Make the screen match the back end and add the case.
- Seen or pressed: no.
- Deck pass: nothing to see; the tests are the proof. No rig case needed.
- Plan 113: no.

**5. Empty services folder: STILL TRUE**
- Where: `py_modules/backend/services/__init__.py` (the only tracked file)
- Cause: left behind when the files moved out. No running code or test imports it. The entry is right.
- Files: delete it, and fix the sentence at `docs/development.md:200`.
- Tests: none pin it. `test_check_move_commit.py` uses that path only in its own made-up project.
- Size: mechanical.
- Seen or pressed: no.
- Deck pass: the plugin opens and answers after a deploy. A rig can.
- Plan 113: no.

**6. Words after a broken status mark show only at the end: STILL TRUE (the part called open)**
- Cause: while writing, everything after a broken mark is hidden in case the mark is still arriving (`py_modules/backend/answer/bonsai_stream_tags.py:255-264,363`).
- Files: that one. Its other "known" item (a short model name left in the try order) seems unrelated to this entry.
- Tests: `tests/test_answer_keeps_prose_around_broken_tags.py:113,135,139`; also check `test_live_spoiler_cover_replay.py`
- Size: judgment. Safe for a misspelled mark once its line has ended. Risky for a correct opening mark that may still close lines later.
- Seen or pressed: words appear sooner, nothing new to draw. A one-line yes should do.
- Deck pass: none; it can't be produced by hand, so a rig can't make it. Tests are the proof.
- Plan 113: no.

**7. Test-row name on the Developer tab: STILL TRUE**
- Where: `src/features/developer/developerTabFolds.ts:107`
- Cause: test wording is in the help text. I found no other row name or plan number on screen. Lines 109 and 111 also use test talk ("QA row", "while preparing a run", "corpus-chip checks").
- Files: that one.
- Tests: none found that pin the words.
- Size: mechanical once the words are agreed.
- Seen or pressed: yes, words. Needs the maintainer's yes.
- Deck pass: the help line shows no test name. A rig can.
- Plan 113: no.

**8. Accent intensity menu hides "Wild": STILL TRUE in code**
- Cause: it is bonsAI's own menu and always opens downward, with no check of the room (`src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx:80`).
- Other menus: the mode and paperclip menus open upward, so not this fault. The About language list is Steam's own.
- Files: that one; maybe `src/styles/sections/section-8.ts:393-415`
- Tests: `SettingsTab.accentMenuRing.test.tsx` and `popupMenuKeys.recorded.test.tsx` hold the D-pad behaviour, not the position.
- Size: judgment (open upward, shorten rows or scroll). Seen: yes, maintainer picks.
- Deck pass: all four rows are above the bottom bar with the ring on "Wild". A rig can.
- Plan 113: no.

**9. "Save to Desktop note" cut off at Large: STILL TRUE in code**
- Cause: two equal columns, and the row may not wrap, so long words are clipped (`src/features/chats/title/chatsMenuStyles.ts:101-119`).
- Files: that one; `chatsMenuModel.ts:33` if the grid or words change
- Tests: `ChatsMenu.test.tsx`, `chatsMenuBoxReturn.test.tsx`
- Size: judgment (wider, wrapped or shorter words).
- Seen or pressed: yes, maintainer picks.
- Deck pass: the full words show at Large. A rig can.
- Plan 113: no.

**10. "Picture too big" names an old choice: STILL TRUE**
- Where: `py_modules/backend/ask/ollama_chat_stream.py:457-460`; `docs/troubleshooting.md:410`; `tests/test_ollama_picture_empty_stream.py:49`
- Cause: the words weren't updated when the choice was renamed. There is no screen-side or Japanese copy.
- Catch: "Save memory" is the default, so "try Save memory" helps few people. The new words need thought.
- Size: small edit, judgment on words.
- Seen or pressed: yes, words. Maintainer's yes.
- Deck pass: the message names a choice that exists.
- Rig: unknown; I know no reliable way to force this failure. The test is the proof.
- Plan 113: no.

**11. "Thermal" treated as a Deck power question: STILL TRUE**
- Where: `tdp_intent.py:85`, `ask_topic_instructions.py:34`, `compat_topic_router.py:414`, and the missed one, `src/features/preset-carousel/presets.ts:282` (the suggestion buttons)
- Cause: one word alone is enough in each. Also `ask_topic_instructions.py:80`, where "sweet spot" alone asks for Deck tuning.
- Same trouble: battery, performance, efficiency, stutter, overheat, fan, temperature, gpu, fps, overclock; for buttons also heat, cool, noise, speed.
- Tests: `test_compat_topic_router.py:230` holds "stutter" alone; also check `test_power_question_instructions.py` and `presets.test.ts`
- Size: judgment. Each word needs deciding, and real power questions must still work.
- Seen: different buttons and notes, nothing new to draw. Deck pass: the Portal 2 question gets no power notes, buttons or wattage, and a real heat question still does. A rig can.
- Plan 113: no.

**A separate bug seen on the way (not fixed)**
- The suggestion buttons match pieces of words. "Temple" counts as "temp", so a temple question gets heat buttons; "Fantasy" counts as "fan" (`src/features/preset-carousel/presets.ts:282,428`). This is from reading the code, not tried.

## Part 2: the D-pad, the tests and the knowledge base

**Short version**
- **Dock drift:** I have a strong likely cause, not yet proven. One Deck reading settles it.
- **"ys" (bug 9):** the roadmap has the cause wrong. A non-Steam game named "Yoshi's Story" gets no notes at all, because of the apostrophe.
- **Decky README note (bug 7):** you already answered no. The roadmap still says it is waiting on you.
- **Flaky tests (bug 4):** once the other session's helpers finish, four back-end tests are left.

"Moving code" means the code plan 113 is about to move. Nothing was changed. The repo gained a docs commit (mock-up board 12) while I read.

### 1. Left or Right in the bottom bar moves the answer
- **Status:** still in the code. The roadmap describes the symptom correctly and gives no cause.
- **Likely cause:** the pane keeps an 80-point margin at its bottom, and the bar's buttons sit inside it. Each time the highlight lands on one, the pane scrolls to get it out of the margin. The bar is pinned, so only the answer moves.
- **The numbers fit:** paperclip bottom 757, less (pane bottom 765 − 80), is 72. The range of 5,950 points at 72 a press is about 83 presses; you saw about 80.
- **Not proven:** the 80 was read on older Steam. The 20-point move on A does not fit the same sum, and I don't know why.
- **Candidate A, Steam's own highlight move** (paperclip, mode, Ask): `src/features/ask/bar/useMainTabAskBarFocus.ts:139,217,242`, `src/shared/dpad/navFocusRegistry.ts:207`
- **Candidate B, the browser scrolling on a plain focus** (mic or Stop, and the fallbacks): same file `:230,140,218,243`, `src/shared/dpad/lostFocusHop.ts:106`
- **Candidate C, our own scrolling code (unlikely):** it skips the bar (`src/shared/dpad/useDockClearanceOnFocus.ts:86`) and otherwise follows only while an answer writes and just after (`src/features/answer/stream/useStreamScrollPin.ts:275-281`).
- **Set-up that lets it happen:** the pinned bar, `src/styles/sections/section-6.ts:543-549`. Main has no scroll guard like the other tabs have.
- **The one Deck measurement:** from mid-answer, walk Ask, mic, mode, paperclip and back, one press at a time. After each press read the scroll position, the pane's bottom and margin, and the button's bottom. Also record in the page which code asked for a focus or a scroll.
- **How to read it:** every jump equals button bottom − (pane bottom − margin): the margin is the cause. Jumps only on arriving at the mic: B. Only on the other three: A. A scroll written by our code: C. Setting the margin to 0 for one extra try should stop it. Whether the rig can record calls or set that is unknown.
- **Fix files:** `useDockClearanceOnFocus.ts` or `section-6.ts`, depending on the reading. No test checks for this drift; `useDockClearanceOnFocus.test.ts` sits beside the first.
- **Size:** needs judgment, because the right fix depends on who scrolls.
- **Player sees:** only that the unwanted movement stops. No drawing needed.
- **Deck pass:** ten Left or Right presses from mid-answer leave the scroll position unchanged. The rig can do it.
- **Moving code:** yes if the fix goes in the shared D-pad folder; no if it is a style rule.

### 2. Developer tab drifts 7 to 8 points
- **Status:** still open. The code still describes it (`src/shared/dpad/useTabBodyFocusScroll.ts:20-30`); not re-measured.
- **Cause:** a page turn stops a few points short of where Steam wants the row, and Steam eases it the rest of the way.
- **Tried:** cause measured, narrow fix known, second opinion said don't build it. The entry is parked. The film with Reduce Motion on is still marked not run.
- **Left to decide:** watch that film, then park it for good or keep it open.
- **Files:** `src/shared/dpad/tabBodyScrollPlan.ts`, its test `tabBodyScrollPlan.test.ts`. Size: judgment (not worth it versus risk to page turns).
- **Player sees:** a very short settle, only with the slide off. No drawing needed.
- **Deck pass:** 18 Downs, no move over 1 point on its own; the rig can. Moving code: yes.

### 3. Five old saved walks
- **Status:** still true. They are in `workshop:checks/`; the replays are `workshop:test-evidence/plan112-B1c-REPLAY-*.json`.
- **Three folded-tab ones** (P86 Settings, P93 Settings, P93 Ollama): sections changed. Their replay notes say today's Settings and Ollama tabs match the newer `p108e-night` walks. So drop all three, or save them again with sections folded or open as intended.
- **P83-J1:** the card it walks was removed on purpose. Drop it.
- **P98-ROUTE-01:** needs a Strategy answer with a route in the test chat. Ask one and save again, or drop it.
- **Size:** mechanical once "drop or keep" is chosen. Plan 113's first Deck round is a natural moment.
- **Player sees:** nothing. Pass: each kept walk replays clean; the rig can. Moving code: no.

### 4. Tests that failed once or depend on their neighbours

| Item | Taken? |
|---|---|
| Three "where the AI runs" tests keep a failed line between tests | Lane E |
| Demote test scrolls after the page is gone | Lane E |
| Models test uses a model that is now in the catalog | Lane E |
| Nothing checks the highlight's return to the answer's header line | Lane D, item 11 |
| Screenshot chip test waits real time | Lane E |
| Covered-ending test fails in some orders (cause unknown) | Lane E |
| **Settings file "Access is denied" on Windows** | **Left** |
| **Two Ollama test files fail as a pair** | **Left** |
| **Stop-during-wake-up test allows only 2.5 s of real time** | **Left** |
| **Voice engine test breaks when the clock ticks over a second** | **Left** |

- **Settings file:** needs judgment (retry, or change only the test). The rename is now at `py_modules/backend/settings/settings_service.py:542,590`; the roadmap's line numbers are old.
- **Pair:** one file fakes Decky without the settings-folder value, and the first one loaded wins (`tests/test_ollama_ask_service.py:14-22`, `tests/backend_module_stubs.py:39-48`). Mechanical.
- **Stop timing:** `tests/test_ollama_deaf_steps_cancel.py:125`. Small judgment. **Voice clock:** `tests/test_voice_engine_hardening.py:117-122`. Mechanical.
- **All four:** nothing a player sees, no Deck, not moving code.

### 5. D-pad check misses some buttons
- **Status:** still true. The skip is on purpose (`scripts/check-focus-patterns.mjs:186-191`), and a test locks it in (`scripts/check_focus_patterns.test.mjs:114-121`). The roadmap doesn't say so.
- **Where:** `src/features/models/pull-box/PullModelsFiltersStrip.tsx:200,222,246,262,289` and `PullModelsTryOrder.tsx:326,340`. Line 189 of the second is partly seen already.
- **Also hidden, not in the entry:** `PullModelsStarterSetChip.tsx:124` and `PullModelsCustomTagEntry.tsx:118,156` receive the settings from outside, so following local helpers would still miss them.
- **Fix:** teach the check to follow helpers in the same file, record the new findings in `scripts/focus-baseline.json`, and flip that test.
- **Size:** mechanical. Rewriting the buttons instead would change D-pad behaviour and needs judgment.
- **Player sees:** nothing. No Deck needed. Moving code: no.

### 6. The test file that is not plain text
- **Status:** still true. The bad byte is at position 5060, line 125 of `src/features/knowledge-library/KnowledgeBaseSection.update.test.tsx`.
- **Can that check ever fail?** No. It looks for "Downloading" plus a broken character, while the button says "Downloading…" (`KnowledgeBaseSection.tsx:1016`).
- **Fix:** put the three-dot character back, then make the check fail once on purpose. Mechanical.
- **Player sees:** nothing. No Deck needed. Moving code: no.

### 7. Decky Loader 4.0.0
- **Status:** partly. The README question is closed: "No README note on Decky 4.0.0: every plugin needs it with this Steam" (`workshop:planning/112-clean-up-round-four.md:742`).
- **Roadmap:** out of date where it says it is waiting on you.
- **What is left:** nobody has tried the released 0.6.0 on the new Steam and Loader.
- **Files:** `docs/roadmap.md:102-103`. Size: mechanical, but the try means putting the released build on the Deck in place of the current one.
- **Player sees:** nothing changes. Pass: 0.6.0 opens and answers one question. Whether the rig can install it is unknown. Moving code: no.

### 8. "No close match" for "gunner or scout"
- **Status:** still open, and the entry is right. I did not re-run the search.
- **Cause:** the Classes note names no class, so it shares no word with the question (`tests/fixtures/kb_eval_v2.json:755`, note 118 in `data/kb/strategy_seed.json`).
- **Fix:** needs a permitted source, or your word on the class names. Then edit the note.
- **Player sees:** the line goes away, but only after a new library is published. No drawing needed.
- **Deck pass:** that question shows the note without the line; the rig can. Moving code: no.

### 9. The Yoshi's Story "ys" question
- **Status:** partly, and the entry is wrong. A running non-Steam game named "Yoshi's Story" is not recognised, so **no** game notes attach, whatever you type. I checked this against a built library: "Yoshis Story" is found, "Yoshi's Story" is not.
- **"Another game's notes"** is most likely from the PC measuring script, which searches every game when it can't place one. The plugin attaches nothing then. With the game recognised, "ys bongo boss" finds the right note first.
- **Where:** `py_modules/backend/knowledge/knowledge_base_game_match.py:116-145`. Short names live in the library's alias list; eight are three letters or fewer (oot, soh, bg3, hl2, bms, hk, fnv, dkr).
- **Safe fix:** ignore punctuation on both sides when matching the running game's name, as the typed-title path already does (lines 120-129). Mechanical; add a back-end test.
- **What else it changes:** non-Steam copies of four other games with punctuation in their names would start getting notes too, including Baldur's Gate 3 and Skyrim.
- **Adding "ys" as a short name:** not advised. Two letters are ignored in typed questions (line 44), and Ys is also a game series.
- **Player sees:** notes appear; no drawing. Deck pass: with that shortcut running, a boss question uses a Yoshi note. Whether the Deck has it is unknown. Moving code: no.

### 10. Bare follow-up after "I have no notes"
- **Status:** built, switched off (`py_modules/backend/knowledge/kb_followup_memory.py:106`). Gap 4 of the other entry is this same thing.
- **Cost of turning it on (narrower rule):** 47 of 48 good notes kept, so 1 lost. Only 16 of 55 loose notes held back, so 39 still get through. The older rule was 25 of 48 and 39 of 55.
- **Decided so far:** stays off; you are asked only if the narrower rule keeps "what about weapons?" its note and still holds loose ones back. The last auditor's advice: report it, do not ask.
- **Files:** that switch, and `tests/test_game_ai_request_held_back_followup.py:153-156`, which expects it off. Mechanical once decided.
- **Player sees:** when on, some follow-ups show "No close match" and no note. Your call, no drawing.
- **Deck pass:** made-up boss, then "what about its weak spot?": no real boss's note. The rig can. Moving code: no.

### 11. Two meaning-only test questions
- **Status:** still owed. 28 questions carry the mark, not 30 (`tests/fixtures/kb_eval_v2.json:10440-10469` shows the two that lost it).
- **Cause:** their notes gained the words the questions use.
- **Fix:** write two new questions sharing no word with their notes. Needs judgment, ideally from someone who has not just read the note.
- **Player sees:** nothing. No Deck needed; check on the PC that word search alone misses them. Moving code: no.

### Separate bug noticed, not fixed
The PC measuring script searches every game when it cannot place one, while the plugin attaches nothing (`scripts/kb/eval_kb_embed_models.py:541-547` and `599-605`, against `py_modules/backend/knowledge/knowledge_base_service.py:1386-1394`). Scores for such games may not match what a player gets.

## Part 3: GitHub's own test run (lane GH)

Read on 22 December 2026 from the run of `a3f8bd930`: 5,549 back-end tests, 10 failures and 5 errors. The screen tests pass there. The last
green run was on 16 November 2026. The ten pushes after it are all red.

| Tests | Why they fail there | How sure |
|---|---|---|
| 12: all 6 failures in `test_rag_corpus_cancel_during_stalled_download`, 3 errors in `test_rag_corpus_cancel_skips_second_site`, 1 error in `test_rag_corpus_cancel_leaves_no_part_file`, 2 failures in `test_download_starters_recheck_permission` | Their temporary folder is outside the home folder on GitHub (`/tmp`). The plugin refuses a library path outside the home folder or the SD card, as it should | **Proven on this PC,** see under the table |
| 1 error: `test_fetch_loot_masterlist` | GitHub has no `yaml` package | Read in the log |
| 1 failure: `test_voice_engine_hardening`, "a link in a folder's place is removed" | The test moves the folder to its own name plus `-keep`. That name still starts with `.bonsai-engine-old-`, so the recovery rightly finds the folder and puts the engine back. The test needs a name without that start | Read in the code (`voice_engine_swap.py`, `_aside_folders`), not run on Linux |
| 1 failure: `test_voice_model_download_after_cancel`, "each call gets a thread of its own" | Linux gives a finished thread's number to the next one, so two numbers can be the same | Read in the code and the log, not run on Linux |

**To see the twelve fail here,** from the repo's folder in Git Bash:

```bash
mkdir -p .scratch/fakehome
F="$(cygpath -w "$PWD/.scratch/fakehome")"
P="$(cygpath -wp "$PWD/tests:$PWD/py_modules:$PWD")"
USERPROFILE="$F" HOME="$F" PYTHONPATH="$P" python -m unittest \
  test_rag_corpus_cancel_during_stalled_download test_rag_corpus_cancel_skips_second_site \
  test_rag_corpus_cancel_leaves_no_part_file test_download_starters_recheck_permission
```

It gives 8 failures and 4 errors. Without the pretend home folder, all 23 tests pass.

## Part 4: what plan 113 found

Each has its own roadmap entry. Written 22 December from plan 113's tests and its Deck night.

| The bug | Where | How sure | Lane |
|---|---|---|---|
| The first Up from the top of a freshly drawn answer lands on Retry | `handleAnswerBubbleMoveUp` in `src/features/answer/bubble/answerBubbleNavigation.ts` returns false with the answer's top on screen. Steam then enters the question's row on its first control, Retry, unless the row was visited before | Seen on the Deck, 2 of 2 (`workshop:test-evidence/plan113-B1-UP-RETRY.json`). Right 6 of 6 once visited | UR |
| An opened spoiler cover can shut itself | `glossaryStore.ts` | Seen in tests only | CS |
| The lit word button on Search makes the highlight jump later | `pickWord` in `src/features/search-tab/SearchTab.tsx` | Read in the code | FN |
| "From the notes" may not scroll into place | `useKbNotesFold.ts` | Seen in a throwaway test | FN |
| Four maybes: (a) the Update button, (b) a Search row that moves, (c) the paperclip's menu, (d) a replaced answer | [The long notes](../../archive/roadmap-details-closed.md#possible-faults-the-new-d-pad-tests-point-at-none-seen-plan-113) | None seen | FN, and (d) with UR |
| A download refused twice leaves no reason on screen | The roadmap entry | Read, and seen in a test | RD |
| Down from the chat's name skips a question in two small cases | The roadmap entry | Seen, and maybe not a fault | The maintainer's call, drawn first |

**A likely fix for Retry:** name the question's text with `focusOpenQuestionText(turnKey)` (`buildTurnHeaderElement.tsx`), as Up from the Show
reasoning line already does in `MainTabChatTranscript.tsx`. The test must have Steam enter the row on its first control, or it stays green
without the fix. Three things must stay as they are: Left from the question reaches Retry, Up inside a long answer still scrolls first, and Up with
no question on screen still leaves the answer.
