# Plan 111 lane briefs, part A: the answer, Auto, and the memory guard

Looked up at tip `f8bb8a102` on 2026-12-14 by a read-only helper. Every file and line below was read in this copy;
**re-find each one before you rely on it** (`git grep`), and if the thing described is no longer true, stop and say so.
Paths are from the repo root. "Growth limit" means `scripts/growth_limits.json` (code lines, comments and blanks left
out; `scripts/code_line_count.py` counts them). Evidence files named `workshop:x` are in
`C:\Users\still\Documents\bonsAI-workshop\x`.

Quick table (the details follow):

| # | Bug | Cause known? | Helper | Rig alone? | Maintainer first? |
|---|---|---|---|---|---|
| 1 | Auto: old Strategy list hidden, then shown under a Speed answer | Yes | Sonnet medium | yes | small pick (hide or drop the old list) |
| 2 | Ring on "Ask anyway": the question scrolls out | Partly (geometry, probably) | Sonnet high | yes | yes (accept, or shrink the warning) |
| 3 | Room bar reads numbers out of a sentence | Yes (a design debt) | Sonnet high | yes | no |
| 4 | Kids lock: the screenshot-notice switch still looks usable | Yes | Sonnet medium after the pick | no (hands only) | yes (the words and look under the lock) |
| 5 | Strategy answer shows "No response text." | No (three likely places) | Sonnet high | needs a log read first | small (the replacement words) |
| 6 | A looping answer has no stop | Yes | Sonnet high | yes with a fake looping model; real case risky for time only | no |
| 7 | Warning guesses far too little memory | Yes (and the "table" is not wired) | Sonnet high | yes, no game | maybe (formula or table) |
| 8 | A model loading beside a game can crash Steam on graphics memory | Partly | Opus medium | the warning yes; the crash risky | yes (the margin) |

---

## 1. Under Auto, an older Strategy list stays hidden after a Speed answer, then shows under that Speed answer by hand

- **What a person notices:** Under Auto they ask a boss question (answered in Strategy, with a step list), then a
  quick one answered in Speed: the list vanishes. Switching the mode button to Strategy by hand then draws that old
  list under the Speed answer.
- **Cause (known):** The list is kept in memory and on disk on purpose when a Speed answer follows under Auto
  (`src/features/ask/flow/useBonsaiAskOrchestration.ts:1183`, `shouldResetChecklist` only fires for a Strategy
  question; `src/features/ask/auto/askFollowsAnswerMode.test.tsx:152` pins "keeps the old one when it says Speed").
  What decides whether it is drawn is `strategyChecklistReady` at
  `src/features/answer/transcript/MainTabChatTranscript.tsx:845-849`, which asks
  `effectiveModeForTurn(askMode, lastExchange?.askMode)` (`src/features/ask/auto/effectiveAskMode.ts:28`). That
  function returns the answer's own mode only while the panel says "auto"; once the panel is set to "strategy" by
  hand it returns "strategy" whatever the newest answer ran in, so the list shows under a Speed answer.
  The choice buttons are not affected: they are cleared on every new question (`useBonsaiAskOrchestration.ts:1197`)
  and come only from the newest answer.
- **Files a fix would own:** `src/features/ask/auto/effectiveAskMode.ts`, `src/features/ask/auto/effectiveAskMode.test.ts`
  (line 13-14 pins "by hand it is the panel's own mode"), `src/features/ask/auto/askFollowsAnswerMode.test.tsx`,
  `src/features/answer/transcript/MainTabChatTranscript.tsx` (only if the gate moves there). Near a limit:
  `MainTabChatTranscript.tsx` is 1043 of 1104 (61 to spare); `useBonsaiAskOrchestration.ts` is 1046 of 1061 (15 to spare;
  only touched for option B).
- **Simplest safe fix:** Option A: the answer's own mode wins whenever it is known (`lastExchange.askMode` set), by
  hand or under Auto; the panel's mode is used only when the answer's mode is unknown (a list restored from disk).
  One small function change, no new state. Option B: also drop the list (state and saved session) when a non-Strategy
  answer finishes under Auto, using the existing `startNewChecklist` (`useBonsaiAskOrchestration.ts:1178-1182`).
  The choice: A leaves the old list in memory but never drawn under a non-Strategy answer; B throws it away.
  Nothing can use a hidden list later (buttons only come from the newest answer, a new Strategy question resets it),
  so B is cleaner, A is safer.
- **Changes what a person sees or presses?** Yes, a little: after a Speed or Expert answer the list is never drawn,
  also by hand. No new look.
- **Decision first:** Small: A (keep hidden, never wrongly drawn) or B (throw the old list away). Build A unless told.
- **Deck check:** Under Auto, ask a boss question that gets a Strategy answer with a list, then a quick one that gets
  Speed, then press the mode button to Strategy by hand; a pass is no list under the Speed answer in either state.
  The rig can do it alone (type, press the mode button, read the page); no game needs to run; no crash risk; the list
  only draws if the model writes one, so repeat until it does.
- **Test that fails without the fix:** in `askFollowsAnswerMode.test.tsx` the "transcript on Auto" group (line 177):
  draw the transcript with `askMode: "strategy"` (by hand), a checklist, and `lastExchange.askMode: "speed"`, and
  expect no `.bonsai-strategy-checklist-panel`. Today it draws one.
- **Suggested helper:** Sonnet medium: one small function and its tests, one obvious way.
- **Shares files with:** none of the others.

---

## 2. With the ring on "Ask anyway", the question above scrolls out of view

- **What a person notices:** When the low-memory warning arrives with the ring on "Ask anyway", the page is scrolled
  so the person's own question sits above the top edge. It is back once the ring moves up to the words.
- **Cause (partly known):** Geometry, most likely. The warning's bubble is about 240 pt tall in the Deck's picture
  (`workshop:test-evidence/screenshots/plan110-P110C-WARN-01-b10-a-warning.png`, measured from the picture, not
  logged), and the dock covers the pane's bottom about 245 px (`src/shared/dpad/useDockClearanceOnFocus.ts:5-7`);
  the test pane's readable band is 202 px (`src/test-harness/deckAnswerWalk.ts` header). With the ring on the button at
  the bubble's foot, the page must lift the foot clear of the dock, and with the room bar added (about 36 pt) the
  question no longer fits above it. Evidence: scrolled 68.7, question row at y 40 above the pane top at y 52, and
  scrollTop 0 with the ring on the words (`workshop:test-evidence/plan110-P110C-WARN-01-b10.json`, "question_in_view").
  **Not proven:** which code does the lift (`liftAboveDock`, `useDockClearanceOnFocus.ts:89`, or the finish pass in
  `src/features/answer/stream/useStreamScrollPin.ts`). One Deck read settles it: log `scrollTop` before and after the
  ring lands on the button.
- **Files a fix would own:** only if the warning shrinks: `py_modules/backend/ollama/ollama_memory_guard.py`
  (`low_memory_words`, line 245), `tests/test_ollama_memory_guard.py` (`WarningWordsTests`, line 275),
  `src/features/answer/transcript/lowMemoryRoomBar.tsx` (the `SIZE` gaps; its `WARNING_NUMBERS` pattern only if the
  numbers part of the sentence changes). Also `src/features/answer/transcript/lowMemoryRoomBar.test.tsx`,
  `src/features/answer/transcript/MainTabChatTranscript.lowMemoryRoomBar.test.tsx`. None near a limit.
- **Simplest safe fix:** Two real options. (a) Accept it: with the question box and chips under it, the bubble alone is
  almost as tall as the room, so the question cannot stay in view while the foot is clear of the dock; close the entry as
  "by design" and say so in the test row. (b) Shrink the warning by about 70 pt so both fit: that means dropping the
  sentence "To make room, close the game, pick a smaller model on the Ollama tab, or use the AI on a PC." (about 3
  lines, about 40 pt) and tightening the bar's gaps (`SIZE.gapAbove` 8, `barBelow` 6, `line` 13); even then it may not
  reach 70 pt, and Large text is worse (not measured: the rig could not rest on the Large option).
  A fixer must not shorten words that the room bar's pattern reads without changing the pattern and its test together.
- **Changes what a person sees or presses?** (a) no. (b) yes: the warning's words and spacing.
- **Decision first:** Yes: accept (a) or shrink (b). (b) changes the warning's words, so by the project's rule it is
  drawn first (board, then pick). Do not build (b) before that.
- **Deck check:** Ask a question that brings the warning (the test switch file `ask_memory_limit_mb` raises the line, so
  no game is needed); with the ring on "Ask anyway", a pass for (b) is the question row's top at or below the pane's top;
  for (a) nothing to pass. The rig can do it alone, no game, no crash risk (the AI never loads: the warning stops it).
  Delete the switch file afterwards.
- **Test that fails without the fix:** jsdom has no layout, so pin the numbers the Deck check reads: for (b) a test that
  the warning's words are no longer than a stated length and that `readRoomBar` still reads the shortened sentence
  (`lowMemoryRoomBar.test.tsx`); the real pass is the Deck's `scrollTop`/question-row reading.
- **Suggested helper:** Sonnet high: the cause needs one measurement and the fix is a judgment (only after the pick).
- **Shares files with:** 3 (`lowMemoryRoomBar.tsx`, and the sentence the bar reads), 7 and 8 (the warning's numbers and
  words in `ollama_memory_guard.py`). Land 3 before any change to the sentence.

---

## 3. Debt: the room bar reads the warning's numbers out of the warning's sentence

- **What a person notices:** Nothing today. If anyone rewords, shortens or translates the warning, the bar silently
  disappears.
- **Cause (known):** The back end already builds a real marker of four numbers (`low_memory_marker`,
  `py_modules/backend/ollama/ollama_memory_guard.py:233`; the refusal carries it as `"low_memory"`, same file, in
  `ask_memory_warning`), but it is never copied into the live status or the saved chat turn: the status is built
  field by field at `main.py:1604-1637` (no `low_memory`), and `record_assistant_turn` (`main.py:1642`;
  `py_modules/backend/chats/chat_turn_recorder.py:124`) takes no such field. The bar therefore reads the words with a
  regular expression, `WARNING_NUMBERS` at `src/features/answer/transcript/lowMemoryRoomBar.tsx:47`, and `tests/test_ollama_memory_guard.py:284` ties the two.
- **Files a fix would own:** the same route Auto's pick took (plan 110b lane AJ, the template): back end
  `py_modules/backend/ollama/ollama_memory_guard.py` (a `saved_low_memory(raw)` validator in the style of
  `py_modules/backend/ask/auto_pick_saved.py:25`; or put it beside that file), `main.py` (one line in the state dict
  at 1604-1637 and one keyword in the `record_assistant_turn` call at 1642),
  `py_modules/backend/ask/background_request_state.py` (the default, near line 88),
  `py_modules/backend/chats/chat_turn_recorder.py` (lines 124-190), `py_modules/backend/chats/chat_slot_service.py`
  (the turn check near 440 and the save near 756-785); screen `src/types/backgroundAsk.ts:79`,
  `src/features/chats/slots/chatSlotsApi.ts:77`, `src/features/chats/slots/chatSlotTurns.ts:129`, the last-exchange
  copy in `useBonsaiAskOrchestration.ts` (near line 779), `src/features/answer/bubble/buildAnswerBubbleElement.tsx:492`
  and `lowMemoryRoomBar.tsx`. **Near limits:** `main.py` is 1702 of 1710 (8 to spare: two lines is all this may add);
  `useBonsaiAskOrchestration.ts` 1046 of 1061 (15 to spare).
- **Simplest safe fix:** Carry the four whole numbers as a small validated object the way `auto_pick` is carried
  (live status, then the chat file's assistant turn, then the screen), have the bar take them when present, and keep
  the sentence reader only as the fallback for chats saved before the change. Real choice: keep the fallback (safe for
  old chats) or drop it (cleaner; old warnings draw no bar). Keep it. Add the contract test that both routes give
  the same bar.
- **Changes what a person sees or presses?** No. The same bar from the same numbers.
- **Decision first:** No.
- **Deck check:** The same warning as bug 2 (test switch file, no game): a pass is the bar and its line drawn as before,
  live and after closing and reopening the panel and after reopening the chat from its file; and, new, the bar still
  draws when the sentence is reworded in a test. The rig can do it alone; no game; no crash risk.
- **Test that fails without the fix:** a screen test that draws the warning with the numbers in the marker and words
  that do NOT contain the pattern (a reworded or shortened sentence) and expects the bar; today it draws none
  (`readRoomBar` returns null). Plus a Python test that the saved chat turn keeps the marker and a hostile marker is dropped.
- **Suggested helper:** Sonnet high: a dozen files in two languages; no new idea, but one slip in the chat file's
  check loses the marker on reload.
- **Shares files with:** 2 (`lowMemoryRoomBar.tsx`), 8 and 7 (`ollama_memory_guard.py`), 5 (`main.py` line count only).
  **Land first** if bug 2 shortens the sentence or bug 8 adds words.

---

## 4. Under the Kids lock, the "Offer to ask about new screenshots" switch still looks usable

- **What a person notices:** With Steam's Kids lock on, the Settings switch looks live (not greyed) and a flip of it is
  saved, although nothing is sent while the lock is on.
- **Cause (known):** The switch gets the saved permission, not the permission after the lock is applied.
  `src/features/settings/usePluginSettings.ts:370` publishes `settings.capabilities.media_library_access`;
  the row greys itself from that value (`src/features/settings/SettingsTabScreenshotNoticeRow.tsx`, the `permission`
  checks). The lock lives in `src/index.tsx:384-387` (`useKidsLock`, `effectiveCapabilities`), which runs after
  `usePluginSettings()` (line 374) and is never told to the signal (`src/features/settings/screenshotNoticeSignal.ts`
  header says so on purpose). The Permissions tab already does it right: `disabled={kidsLockActive}` and
  `checked={kidsLockActive ? false : ...}` (`src/features/permissions/PermissionsTab.tsx:221-241`). The Settings fold
  summary ("Best detail · Offer to ask about new screenshots on", `src/features/settings/settingsTabFolds.ts`) reads the
  same saved value, so it also says "on" under the lock.
- **Files a fix would own:** `src/features/settings/screenshotNoticeSignal.ts` (a lock flag beside `on` and
  `permission`), `src/features/settings/SettingsTabScreenshotNoticeRow.tsx`, `src/features/settings/settingsTabFolds.ts`
  (the greyed line's words, the summary), `src/index.tsx` (one effect next to line 387 that publishes
  `kidsLockActive`; 1000 of 1158, plenty of room), tests `SettingsTabScreenshotNoticeRow.test.tsx`,
  `screenshotNoticeSignal.test.ts`, `settingsTabFolds.test.ts`. Not near a limit except none.
- **Simplest safe fix:** A second tiny publish from `index.tsx` carries the lock; the row greys when
  `!permission || locked`, and the greyed line under the lock says something true. Choices a fixer faces: the words
  of that line (today's "Turn on 'Read game & screenshot context' first." is wrong under the lock, because turning it
  on is impossible); what A does on the greyed switch under the lock (today it jumps to the Permissions tab, where
  everything is switched off with a banner); whether the summary line reads "off" under the lock. Do not pass a
  `disabled` prop: the greyed switch must stay a stop (`SettingsTabScreenshotNoticeRow.tsx` header, "Focus").
- **Changes what a person sees or presses?** Yes: greyed look, a new line of words under the lock, the summary text,
  and what A does.
- **Decision first:** Yes. The words, whether A jumps anywhere under the lock, and the summary text: by the project's
  rule, drawn first. Suggested starting words for the drawing: "Off while the Kids lock is on."
- **Deck check:** With Steam's Kids lock on, the switch is greyed with the new line and A on it changes nothing; the
  lock off restores it. **The rig cannot switch Steam's Kids lock** (`docs/testing-manual.md:581`, row P108F-KIDS-01;
  plan 110's row P110D-HAND-KIDS, "Not run"), so this is the maintainer's hands; no game needed; no crash risk.
- **Test that fails without the fix:** `SettingsTabScreenshotNoticeRow.test.tsx`: publish the permission as on and the
  lock as on; expect `data-greyed="true"` and the new line. Today there is no lock input.
- **Suggested helper:** Sonnet medium after the pick (mechanical, one obvious way); Opus medium only if the pick moves a
  focus stop.
- **Shares files with:** none of the others.

---

## 5. A Strategy answer can show "No response text." although the log says the model wrote text

- **What a person notices:** An empty answer bubble reading "No response text." after a Strategy question.
- **Cause (not known; three likely places):** The Deck log said `raw_len=341` and `raw_len=127` with `visible_len=0` for
  both (`workshop:test-evidence/plan110b-P110B-S0-MODEL-C.json`, "empty_answers"), so the text was removed before the
  answer was built. The raw text was never captured. Likely places, in order:
  (1) the model wrote only a menu or checklist block and no prose: the fences come out and nothing is left
  (`py_modules/backend/ask/ollama_service.py:458-498`, `text = visible` at 492 and 498); the live hider cuts everything
  from the first fence on (`py_modules/backend/strategy/strategy_guide_parse.py:111-130`, "Hide even after the closing
  ```"); (2) the model wrote an unparsed fence first: the line-526 hide empties it
  (`ollama_service.py:526`, `hide_incomplete_strategy_branch_fence`); (3) the model wrote only status tags
  (`py_modules/backend/answer/bonsai_stream_tags.py:227`, `extract_bonsai_status`), in which case
  `ollama_service.py:472` passes the string "No response text." on as if it were the answer. The placeholder itself comes
  from `ollama_service.py:447` and `main.py:1581`.
  **What settles it:** the Deck plugin log around 21:2x on 2026-12-10 has, for those two asks, the lines
  `ask_ollama: strategy fences branch_marker=… branch_parsed=… checklist_marker=… checklist_parsed=…` and possibly
  `did NOT parse; snippet=` (`ollama_service.py:503-508` and 519-522). If the log has rotated, ask `qwen2.5:1.5b` Strategy
  questions again (it was removed from the Deck; pulling it is a download the maintainer must allow) with Strategy by hand.
- **Files a fix would own:** `py_modules/backend/ask/ollama_service.py` (401 code lines, fine),
  `tests/test_ollama_service*.py` (find the existing Strategy extract tests with `git grep "extract_strategy_guide_branches" tests`).
  Maybe `py_modules/backend/strategy/strategy_guide_parse.py` (397, fine). Not near any limit.
- **Simplest safe fix:** After all the extraction, if the text is empty: if the choice menu parsed, use the sentence the
  code already uses for the bare-menu case (`ollama_service.py:490`, "Choose where you are stuck below."); if only a
  checklist parsed, a one-line lead-in; if nothing parsed, an honest sentence ("The AI wrote no answer this time. Try
  again.") instead of "No response text.". The choice is the exact wording of those sentences.
- **Changes what a person sees or presses?** Yes, in words only (a sentence replaces a blank placeholder).
- **Decision first:** Small: the replacement words, in the maintainer's plain style. Build with the three above as
  proposals; the maintainer may change them.
- **Deck check:** A Strategy question that used to give the empty bubble gives a bubble with words (and its buttons or
  list if the model wrote them). The rig can ask by itself but cannot make the small model fail on demand; the case
  needs `qwen2.5:1.5b` pulled; no game is required for the empty bubble (memory plays no known part); no crash risk
  without a game. Do the log read first.
- **Test that fails without the fix:** a back-end test that feeds `post_ollama_chat` (or the Strategy extract) a fake
  stream whose whole text is one choice fence, then one that is only a checklist fence, then one that is only a status
  tag, and expects non-empty `response` (and buttons or list kept). Today `response` is empty or the placeholder.
- **Suggested helper:** Sonnet high: the cause must be pinned by the log before the code is chosen.
- **Shares files with:** 6 (`ollama_service.py`).

---

## 6. An answer that loops has no stop

- **What a person notices:** A small model writes the same line again and again; the answer keeps going for 5 minutes
  and 15,075 characters (one line more than 60 times).
- **Cause (known):** The continuation after a length limit has no test for a loop. `should_continue` at
  `py_modules/backend/ask/ollama_service.py:408-412` is only "stopped for length, continues left, the piece had text".
  The only repeat guard, `py_modules/backend/answer/soft_continue_repeat_trim.py` (header: "Does not: look past the
  start of the piece (a repeat later inside one piece is the model's own)"), trims the restated start of a piece, so a
  loop inside one piece goes through untouched. The only size cap is 8,000,000 characters
  (`py_modules/backend/ollama/ollama_reply_limits.py:38`). **Discrepancy to know:** the roadmap and the evidence say four
  length stops and three continues, but the code allows at most 2 continues, i.e. 3 passes
  (`ASK_MAX_SOFT_CONTINUES = 2`, `py_modules/backend/ask/ollama_ask_budgets.py:40`; unchanged since 2026-08-10).
  3 passes of 1,200 tokens at about 4.2 characters per token is 15,000, which matches; four passes would not.
  Likely a miscount in the evidence; the Deck log line `ask_ollama: OK ... soft_continues=` would say.
- **Files a fix would own:** `py_modules/backend/ask/ollama_service.py` (loop test beside `should_continue`), a new small
  file in `py_modules/backend/answer/` (the loop test, e.g. repeated line more than N times in a row), tests in
  `tests/` (find with `git grep "soft continue" tests`). Optional early cut inside the stream:
  `py_modules/backend/ask/ollama_chat_stream.py` (the delta handler near 303-325 already has a `cut_off` path, but that
  returns a failure, not a clean end). None near a limit (`ollama_service.py` 401, `ollama_chat_stream.py` 385).
- **Simplest safe fix:** After each piece, if its tail repeats one line (or a few-line block) more than a small number of
  times in a row, trim the repeats to one or two copies and do not schedule another continue. Stops the 2 extra passes
  (the longest part of the 303 s). A first pass that loops still runs its 1,200 tokens; cutting inside the stream is
  bigger and is a separate choice. Pick N from the evidence: the real loop repeated 60 times, ordinary lists repeat a
  line shape at most a handful of times.
- **Changes what a person sees or presses?** Yes: a looping answer ends sooner and shorter. No new look or press.
- **Decision first:** No.
- **Deck check:** A pass is an Expert answer that loops ends in about one pass (about 75 s here) with the loop trimmed,
  and an ordinary long answer still continues as before. The rig cannot make a model loop on demand (it needs
  `qwen2.5:1.5b` pulled and a question like "Give me a full Scout build for Deep Rock Galactic Survivor, every upgrade in
  order", which looped once); the unit test with a fake stream is the dependable check. No game needed; no crash risk;
  it can take five minutes if the fix is not working.
- **Test that fails without the fix:** a back-end test with a fake stream whose first piece ends on the length limit with
  one line repeated 60 times; expect exactly one request, the repeats trimmed, `soft_continue_count` 0. Today it
  requests two more passes.
- **Suggested helper:** Sonnet high: choosing the loop rule so a real list is never cut is a judgment.
- **Shares files with:** 5 (`ollama_service.py`).

---

## 7. The low-memory warning guesses far too little memory for some models

- **What a person notices:** The warning lets a question through that does not fit: the model then takes 1.6 to 2.8
  times what the warning thought.
- **Cause (known in part):** One factor for every model. `LOAD_SIZE_FACTOR = 1.42`
  (`py_modules/backend/ollama/ollama_memory_guard.py:78`) was measured on one model (gemma4:e2b-it-qat, comment at
  lines 71-77) and is applied as `round(installed * factor)` (line 224). All asks load at the same 16,384-token window
  (`PREFERRED_WINDOW_TOKENS`, `py_modules/backend/ollama/token_accounting_service.py:60`, capped by the model's own
  ceiling). Measured on the Deck beside Deep Rock Galactic: Survivor (all three at 16,384): qwen3:1.7b 1,296 MB installed,
  took 5,106 MB (3.9 times installed; the guess was 1,840), qwen3.5:0.8b 1,261 MB installed, 2,855 MB (2.3 times),
  qwen2.5:1.5b 940 MB installed, 2,387 MB (2.5 times)
  (`workshop:test-evidence/plan110b-P110B-S0-MODEL-A.json`, `-B.json`, `-C.json`). **Why** these models need more
  (window cache size, a draft model, a picture reader) is **not proven**; one Deck reading settles it: Ollama's loaded
  size (`/api/ps`) for one model at windows 4,096 and 16,384.
  **Two things the roadmap does not say:** (1) the guard already corrects itself after the first load of a model:
  it remembers Ollama's reported loaded size (`_loaded_mb`, lines 95 and 217-218, in memory only) and uses the larger of
  that and the estimate (line 225); the plugin log in evidence A shows the need at 5,075 MB. So the guess is only wrong
  for the first load of each model since the plugin was loaded. (2) **The "per-model table" cannot be filled to any
  effect today:** `LOAD_FACTOR_BY_TAG` lives in `py_modules/backend/ollama/auto_small_model.py:41` and is handed to the
  guard by `guard.use_load_factors(...)` at that file's import (line 43), but **nothing outside the tests imports
  `auto_small_model.py`** (checked with `git grep auto_small_model -- py_modules main.py`: only a comment in the guard).
  So `_load_factor_by_tag` (guard line 81) stays empty at run time.
- **Files a fix would own:** `py_modules/backend/ollama/ollama_memory_guard.py`, `tests/test_ollama_memory_guard.py`
  (e.g. `CheckTests`, line 75 on), and, if the table route is taken, `py_modules/backend/ollama/auto_small_model.py` and
  `tests/test_auto_small_model.py`. Not near a limit (181 code lines).
- **Simplest safe fix:** Move the table into the guard itself (so it is live) and fill it with the three measured
  factors, 3.9, 2.3, 2.5, keeping 1.42 for the rest; and write the remembered sizes to a small file in the settings
  folder so the first ask after a plugin reload is also right. Alternative, more general and more work: ask Ollama's
  `/api/show` for the model's layers and cache shape and add the cache for the window to the installed size (nothing
  in the plugin calls `/api/show` today). The choice: a per-model table (honest, only covers models someone measured) or
  a formula (covers all, needs the one window measurement above first). Recommend the table plus the remembered file now.
- **Changes what a person sees or presses?** Yes, in numbers: the warning shows more often and says a bigger "AI needs".
  No new look.
- **Decision first:** Maybe: whether the table covers only the three measured test models (they are to be removed from the
  Deck) or the models the plugin offers. The list of offered models was not read here: check the AI models box catalog.
- **Deck check:** With the plugin freshly reloaded, ask beside no game with the test switch file raised: the warning's
  "AI needs about" for a measured model is within 10 percent of the measured fall (5,106, 2,855, 2,387 MB). Rig alone: yes
  (the earlier runs did this); no game needed for the number; **never run qwen3.5:0.8b beside a game** (bug 8). The three
  models are being removed from the Deck, so the check needs them pulled again (a download the maintainer must allow).
- **Test that fails without the fix:** `check_memory_for_model` with a fake Ollama listing qwen3:1.7b at 1,359,293,444
  bytes and nothing loaded: expect `needed_mb` of about 5,100, not 1,840. And a test that the table is live without
  importing the Auto file.
- **Suggested helper:** Sonnet high: it is a judgment about table or formula, and the dead-table finding changes the plan.
- **Shares files with:** 8 (same function), 2 and 3 (the numbers the warning and the bar show).

---

## 8. An AI model loading beside a game can crash Steam by running out of graphics memory

- **What a person notices:** Steam restarts and the game closes while a model loads; the warning never appeared.
- **Cause (partly known):** The guard reads ordinary memory only: `read_available_mb()` at
  `py_modules/backend/ollama/ollama_memory_guard.py:127` (`MemAvailable` from `/proc/meminfo`) and the verdict at line
  202-230. Nothing in `py_modules` or `main.py` reads the graphics counters (`git grep mem_info_gtt` finds only plan
  papers). The Deck's graphics memory has two parts (read on the Deck, `workshop:test-evidence/plan110-P110C-S0-ADD.json`):
  `mem_info_vram_total` 1,024 MB and `mem_info_gtt_total` 8,192 MB, under `/sys/class/drm/card*/device/`. A loaded
  model sits in the GTT part (gtt_used 85 to about 2,430 MB while the AI was 1,768 MB). The crash: qwen3.5:0.8b
  (with a draft model and a picture reader) loading beside Deep Rock Galactic: Survivor, the screen's compositor said
  "No space left on device" at 21:12:23 with 1,797 MB of ordinary memory free (`plan110b-P110B-S0-MODEL-B.json`,
  `docs/planning/110-four-features-and-a-deck-check-wave.md:422-443`). **Not known:** the graphics level at the crash
  (the first run logged none; the second run, qwen2.5:1.5b, peaked at gtt 4,986 MB with a game, and a hand-made stop was
  set at 7,500 MB, never reached). So the right margin below 8,192 is a guess until measured. The crash happened right after
  a timed unload-and-reload at the 16,384 window, so two copies at once is a candidate.
- **Files a fix would own:** `py_modules/backend/ollama/ollama_memory_guard.py` (a `read_graphics_room_mb()` beside
  `read_available_mb`, taking a `/sys/class/drm` path for tests, failing quiet to "do not warn" like the rest; a graphics
  shortfall in `MemoryVerdict`, `_diagnostics`, `_log_line`, the test switch), `tests/test_ollama_memory_guard.py`
  (fake `drm` folder in a temp dir, the pattern is `tests/test_ollama_locate.py:90-112`'s fake `/proc`). Not near a limit.
- **Simplest safe fix:** Read `gtt_total - gtt_used`; treat the model's need (the same `needed` number) as landing in the
  GTT; short when `gtt_room - needed` is under a graphics line. To keep the warning's sentence and the room bar working
  unchanged, report the tighter of the two rooms as the sentence's "free" number (the four whole numbers stay four).
  Real choices: (1) the graphics line (MB below 8,192 to keep; the plan's drivers used a stop at 7,500 MB used, i.e. 692
  MB below; any value is a guess until measured); (2) whether the words say "graphics memory" (a new sentence needs the
  room bar's pattern and its test changed, so do bug 3 first) or reuse "free"; (3) add a log-only first step that
  records `gtt_used` and `gtt_total` at every ask so the line can be chosen from real numbers; (4) a second test switch
  file for the graphics line, like `ask_memory_limit_mb`, so the rig can show the warning without a game.
- **Changes what a person sees or presses?** Yes: the warning shows in more cases beside a game. No new look if the same
  words are reused.
- **Decision first:** Yes: the graphics line, and the words (reuse "free" or name graphics memory). It touches the
  warning, so the words are the maintainer's.
- **Deck check:** A pass is the warning shows (and loads nothing) when graphics room is under the line, with no game and
  the new test switch; and with the line at its normal value, no warning on an idle Deck. The rig can show the **warning**
  alone, no game, no crash risk. **Proving the crash is gone cannot be done safely**: it needs a real near-full graphics
  load beside a game (Steam crash risk, and the game closes). Do not ask the rig to reproduce it. A hand run with
  keep-awake held and nothing unsaved is the maintainer's call.
- **Test that fails without the fix:** a back-end test with a fake `mem_info_gtt_total` 8,192 MB and `mem_info_gtt_used`
  6,000 MB (graphics room 2,192 MB), `MemAvailable` ample, a model needing 1,800 MB: expect `short=True`. Today it
  returns not short because only `/proc/meminfo` is read. Plus: unreadable `drm` files never warn.
- **Suggested helper:** Opus medium: it is a safety rule on a crash with an unknown threshold, and the helper must keep
  "cannot read means do not warn" and the four-number contract intact.
- **Shares files with:** 7 (same function and the `needed` number; land 7 first, so graphics room is compared with a
  believable need), 3 and 2 (if the words change), and the ask path `py_modules/backend/ask/ollama_ask_service.py:330`
  (reads the verdict, untouched).

---

## Landing order suggestion

1. 7, then 8 (same function). 2. 3 before 2(b) or any new words in 8. 3. 5 and 6 are independent of the rest but share
`ollama_service.py`: land one, then the other. 4. 1 and 4 touch only screen files and can go first. 4 waits for the
maintainer's pick; 2 and 8 wait for theirs.
