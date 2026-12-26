# Plan 110b: the briefs, one per helper (Auto mode)

How a brief is assembled: the session hands each helper [110-helper-rules.md](110-helper-rules.md), the section
below with its lane name, the tip hash, the absolute path of its own copy of the repo, and the plan id (110b). A
screen lane also gets the board 9 card it builds (read from the live page) and the Deck measurement it starts from.
Evidence files are named `plan110b-<ROW>.json` by the driver, never by a helper.

**Line numbers were read at tip `cb88ba1ea` on 2026-12-05 by one reader.** Re-find every one (`git -C <copy> grep`).
A lane that finds its brief wrong says so and stops rather than building the brief's mistake.

The plan: [110b-auto-mode.md](../110b-auto-mode.md). Model and effort per lane are in its § 5.

## Rules special to this plan

1. **Nothing past the start of a question ever sees "auto".** `VALID_ASK_MODES` (`py_modules/backend/ask/ask_payload.py:36`)
   stays the three answer modes, so `tests/test_ollama_ask_budgets.py:57-81` passes unchanged. The prompt, budget,
   notes, spoiler and routing code are never edited for Auto.
2. **A mode picked by hand always wins.** Auto never writes the saved mode by itself. The only writers of "auto" are
   the menu line (AC) and the "Switch to Auto" press (AD).
3. **The small model answers only when all hold:** the request came in as Auto; the AI is this Deck's own; the
   question has no picture (call b9); the first model in the try list is short of memory; "Ask anyway" was not
   armed; the small model is installed, passes the person's licence rule, and itself fits. Then it is **alone** in
   the try list: a slow answer must never fall back to a bigger model.
4. **No question words** in any log line, status field, saved field or reason. Reasons come from a fixed table.
5. **No new plugin method and no new setting** outside lane S1. AE uses `pull_ollama_models` and
   `test_ollama_connection`; AD uses the saved-mode setter and the ordinary Ask.
6. **The small model's name is one constant on each side** (`auto_small_model.py`, `autoSmallModel.ts`), held
   together by a parity test, the way `tests/test_starter_tag_parity.py` holds the starter tag.
7. **Crowded files: write new code in new small files.** Code lines at the tip (`python scripts/code_line_count.py
   <file>`; limits in `scripts/growth_limits.json`, 800 for unlisted files): `main.py` 1,685/1,710 (MA and NA add
   here too: AJ takes at most 8); `py_modules/backend/ask/game_ai_request.py` 792/800 (AJ at most 2);
   `py_modules/backend/answer/transparency_service.py` 793/800 (AF1 at most 3);
   `src/features/ask/flow/useBonsaiAskOrchestration.ts` 1,044/1,061 (AK at most 10);
   `src/features/answer/transcript/MainTabChatTranscript.tsx` 1,042/1,104; `src/features/ask/bar/MainTabUnifiedAskBar.tsx`
   842/1,131.
8. **Light checks before every commit, nothing more:** `npx tsc --noEmit`; `npm run build`; `npm run test:focus`;
   your own screen test files by name, `npx vitest run <files> --maxWorkers=2`; if a `.py` changed, your own Python
   test files with `python -m unittest <modules>` and `PYTHONPATH` set to your copy, its `py_modules` and its `tests`
   folders (never `scripts/run_python_tests.py`, which runs everything); `python scripts/check_headers.py`,
   `python scripts/ratchet.py check`, `python scripts/growth_limit.py`. Never the full sets, never `verify.py --quick`.
9. **Your report** names the one test that fails without your change at the level the Deck check looks at, and the
   line it guards; lists every file touched; gives the exact presses for any D-pad change; ends with one plain line
   on what a person will notice.

## Facts every section leans on

**The path of one question (background Ask, the only one the screen uses):**
`useBonsaiAskOrchestration.ts:1157` (mode for the request) → `:1256` (sent to `start_background_game_ai`) →
`main.py:1659` → `parse_ask_payload` at `main.py:1662-1673` (unknown modes become `speed`, `ask_payload.py:122`) →
the opening line `main.py:1812-1819` (reads the mode) → the pending state `main.py:1821-1830`
(`background_request_state.py:91-123`; `ask_mode` key documented at `:77-83`) → the accept reply `main.py:1880-1890`
→ the task `_run_background_request` (`main.py:1526`) → `run_game_ai_request` (`game_ai_request.py:203`) →
`run_ask_ollama` (`ollama_ask_service.py:105`): routing `:276-290`, the memory check `:329-333`, then the model walk →
the request's result dict (`game_ai_request.py:1123-1166`, explicit keys) → the finished state, which spreads the
pending one and then lists explicit keys (`main.py:1581-1618`) → the saved assistant turn (`main.py:1631-1647` →
`chat_turn_recorder.py:124-157` → `chat_slot_service.py:425-435`, which keeps `outcome` only as "stopped" or
"failed") → the status poll → the screen (`useBonsaiAskOrchestration.ts:760-783`, which takes `status.ask_mode` as
the answer's own mode). The foreground `ask_game_ai` (`main.py:1478-1524`) is not called by the screen.

**The low-memory warning:** `py_modules/backend/ollama/ollama_memory_guard.py`. `check_memory_for_model(base, model)`
(`:189-216`) gives a `MemoryVerdict` (`:91-102`) or None (a PC, unreadable memory, Ollama silent). The need is
`max(remembered loaded size, installed MB × LOAD_SIZE_FACTOR 1.42)` (`:74`, `:209-214`); short when what is left is
under `memory_limit_mb()` (2,000, `:66`; test switch file `ask_memory_limit_mb`, `:76-77`, `:134-142`).
`ask_memory_warning` (`:250-273`) consumes an armed "Ask anyway" first (`:258-263`), and returns the refusal
`{"success": False, "response": low_memory_message(v), "model_policy_disclosure": None, **reply_extras}` (`:271-273`)
with no marker. `LOW_MEMORY_MESSAGE_START` (`:80`) is copied in `src/features/answer/transcript/lowMemoryNotice.ts:22`;
`tests/test_ollama_memory_guard.py` proves they match.

**Strategy's extras on the screen** (all test the panel's mode today): `useBonsaiAskOrchestration.ts:225`
(`useStrategyChecklistSession(a.askMode)`), `:1176-1182` (first-turn reset), `:1279-1281` (checklist state on a
follow-up), `:818` (paint, reads the answer's own mode); `MainTabChatTranscript.tsx:844-848` (drawn);
`useStrategyChecklistSession.ts:92-101` (cleared on leaving Strategy); `useTabAndModeGuardEffects.ts:58-62`
(branches cleared off Strategy). A choice button sends `"[Strategy follow-up] I'm at: …"`
(`src/features/strategy/useStrategyBranchActions.ts:113`; back end `is_strategy_followup_question`,
`py_modules/backend/strategy/strategy_guide_parse.py:191-192`).

**Chips that switch the mode:** `presets.ts:220-226` (one Expert, five Strategy), `sessionRagChipCandidates.ts:54-60`;
`onPresetPreferAskMode: setAskMode` at `src/index.tsx:878`. Reply chips send their parent answer's mode
(`useReplyFeedbackChips.ts:200`).

**The seam contracts.** `tests/test_seam_contracts.py` pins none of the functions these lanes change (checked at the
tip for `pending_background_state`, `record_assistant_turn`, `chat_append_turn`, `run_game_ai_request`,
`check_memory_for_model`, `ask_memory_warning`, `build_context_chips_manifest`, `transparency_snapshot_for_chat_slot`,
`resolve_ask_model_routing`, `filter_model_list`, `sanitize_ask_mode`). It pins `_budget_for_mode` (`:33`),
`should_retrieve_knowledge` (`:56`) and `build_system_prompt` (`:72`), which no lane touches. Search it again anyway.

**The Deck (plan 108b § 10 and `ollama_memory_guard.py:59-65`):** idle 11,962 MB free; Deep Rock Galactic: Survivor
running with the AI let go about 6,600 to 8,700 MB; the starter `gemma4:e2b-it-qat` is 4,135 MB installed and needs
5,872 MB. While a game runs the AI is let go a minute after each answer.

---

## S0 — Step 0: the tests to find out (the Deck driver, Sonnet medium; the auditor; the session)

The lines are in the plan's § 5, written before anything is measured. Nothing new is deployed. Unload the AI before
the game starts. Never print a settings value. Never press A on the question box; type questions with
`deck_typeText`. SSH in the plain form only: `ssh deck@192.168.86.52 '<cmd>'`.

**S0-1, the three small models (rows P110B-S0-MODEL-A, -B, -C), one driver block each if time is short.**

1. Block 0 has run: backup, build hash, models (names), free disk (at least 5 GB free), whether
   `text_model_routing_order` is saved (yes or no), the mode button's word.
2. Pull each candidate on the Deck's own Ollama: `curl -s 127.0.0.1:11434/api/pull -d "{\"model\":\"<tag>\",\"stream\":false}"`
   for `qwen3:1.7b`, `qwen3.5:0.8b`, `qwen2.5:1.5b`. Record each one's bytes from `/api/tags`.
3. For the candidate under test, with no game: on the Ollama tab's AI models box, move it to the top of the try order
   with its up button (`src/features/models/pull-box/PullModelsTryOrder.tsx`; the session writes the presses). It must
   be first, or the starter is checked first and the warning stops every question.
4. Unload all (`/api/generate` with `keep_alive: 0`, as `docs/planning/assets/108b-runbook-block-S0.md:40-43`).
   Launch Deep Rock Galactic: Survivor from Recent Games; wait 60 s.
5. **The load reading:** MemAvailable; the timed load (`108b-runbook-block-S0.md:44-50`, the candidate as `<T>`, the
   window `<W>` read from `/api/ps` after the first panel question); MemAvailable again after 2 s. The fall, against
   installed MB × 1.42. Unload.
6. **The twelve questions,** in a new chat, mode set by hand (1-4 Speed, 5-8 Strategy, 9-12 Expert). Questions 1, 5
   and 9 start cold (unload first): the three cold first-word times. Start time is the plugin log's ask line; first
   word is the first page read, every second, where the answer has text. A background SSH loop reads MemAvailable
   every second through each answer; write the lowest. **If no first word in 30 s, press Stop:** "too slow", not
   usable. **If MemAvailable falls under 1,500 MB, Stop at once,** end this candidate, close the game: line 1 failed.
7. Copy each answer's text into the evidence under a code (`A1`…`A12`, `B…`, `C…`); the code-to-model key goes in a
   separate file the judge opens only after judging. Record whether a Strategy first answer drew its choice buttons.
8. Close the game; unload.
9. After all three: the one running the session judges blind by the rule below; the auditor re-judges four answers
   per model at random (A2); where they disagree, the answer is not usable. Choose by the plan's § 5. Remove the two
   others: `curl -s -X DELETE 127.0.0.1:11434/api/delete -d "{\"model\":\"<tag>\"}"`. Put the try order back:
   "Reset order" if none was saved, else the backup's `text_model_routing_order` key alone. Mode back as read.

**The twelve questions** (Deep Rock Galactic: Survivor, which has notes in the library):

1. What does the Driller do best in Deep Rock Galactic Survivor?
2. How do I unlock new biomes in Deep Rock Galactic Survivor?
3. What does red sugar do in Deep Rock Galactic Survivor?
4. Can I change weapons during a run in Deep Rock Galactic Survivor?
5. How do I survive the last wave of a stage in Deep Rock Galactic Survivor?
6. I keep dying on stage three in Deep Rock Galactic Survivor. What should I change?
7. Which upgrades work well together for the Gunner in Deep Rock Galactic Survivor?
8. How do I beat a Dreadnought in Deep Rock Galactic Survivor?
9. Give me a full Scout build for Deep Rock Galactic Survivor, every upgrade in order.
10. Deep Rock Galactic Survivor crashes when a run starts on my Deck. What should I check?
11. Explain how overclocks change weapon numbers in Deep Rock Galactic Survivor, with examples.
12. My frame rate drops in big fights in Deep Rock Galactic Survivor on the Deck. What settings help?

**"Usable", written before judging.** All four must hold: (1) it answers the question asked, about this game (not a
refusal, not another game); (2) nothing a player would act on is plainly wrong, checked against the game's notes in
the library where they cover the point (a point they do not cover is "could not check" and does not count against
it); (3) it is whole and readable: not cut off, not looping, in English; (4) it fits its mode: a Speed answer short and
direct, a Strategy or Expert answer with steps or reasons, not one line.

**S0-2, the choosing rules (row P110B-S0-RULES), on this PC, no AI.** At A0 the auditor writes 20 held-back
questions with marks into the session's scratch folder, never into the repo or a builder's brief: 6 Speed, 6
Strategy, 5 Expert (at least 3 marked crash, log or Proton), 3 hard ones (a game word that looks like trouble, as
"the boss crashes into me"; a one-word "help"; a two-part question; each marked by what a player needs). When AA
hands back, the session runs AA's `pick_ask_mode` over them with a one-off command and records each pick. With
AA's own 40 that is 60. Pass: at least 51 of 60 agree, at least 16 of the 20, and no crash/log/Proton-marked question
picks Speed. Then the bookkeeper adds the 20 to AA's fixture, so the test holds all 60 from then on.
**For the follow-up rule (b11-B, picked 2026-12-06)** the auditor also writes four held-back carry-on pairs (a last
mode, a short question, the mode a player needs), at least one of them a thank-you after a Strategy answer and one a
short question that is not a follow-up. Run the same way, with `last_mode` handed in. Pass: at least 3 of the 4
agree, and the thank-you is not carried on. They join AA's nine in the fixture afterwards.

**S0-3, sizes (rows P110B-M-MENU, P110B-M-FOOT), the live screen, recorded only.** M-MENU: the menu open; the
rectangles of `.bonsai-ask-mode-trigger`, `.bonsai-ask-mode-menu-surface`, each `.bonsai-ask-mode-menu-item`, the
answer area's top, `window.innerHeight`; derived: the room between the menu's top edge and the top of the visible
panel (a fourth line needs one row). M-FOOT: the warning showing (test switch), the rectangles of the bubble,
`.bonsai-answer-foot`, the Copy icon at the foot and the question box's card; derived: the room for a second button
stacked without the foot going behind the dock.

---

## S1 — the shared settings lane: Auto's saved mode and the notice's switch value (Sonnet high)

**This section is S1's whole brief since 2026-12-06,** when searching the web (plan 110a) was shelved. Before that,
S1's main brief sat in 110a's briefs and also carried the web's stored values and the search key's file. **None of
that is built:** add no `web_search` permission, no search service or address value, no key file, and nothing under
`py_modules/backend/web/`.

**Goal.** Plan 110's two new stored values in one change, on both sides, with old settings files still loading:
"auto" is a saved value of the existing `ask_mode` key, and `screenshot_notice_enabled` is the notice's switch. New
installs stay on Speed; no answer mode list changes.

**The pass on the Deck.** A build with S1 looks and behaves exactly as before, and P110B-MENU-01's second half:
after choosing Auto and reopening the panel, the button still reads "Auto". **Test at that level:**
`src/features/settings/usePluginSettings.readBack.test.ts` (or a sibling) saving `ask_mode: "auto"` reads back
"auto", and `tests/test_settings_service.py` keeps "auto" through `normalize_settings`; and a Python test loads a
settings file from before plan 110 and gets `ask_mode` unchanged and `screenshot_notice_enabled` false (pick d2-off).

**The notice's share (plan 110d; its briefs' contract line wins on detail).** `screenshot_notice_enabled`: a bool,
true only when explicitly `True` (the string `"true"` stays false), default **false** (pick d2-off, made on board
9's tab 7 on 2026-12-06). Add it to both settings sides: schema, normalizers, payload and the
contract files (`tests/contracts/settings-defaults.json`, `settings-hostile-inputs.json`), and the fixtures the last
new setting touched (`git grep -n "sections_open_as_you_walk\|sectionsOpenAsYouWalk" -- src tests` lists every
place). **No published-value file:** its reader would be a screen export nobody uses until lane NC (helper rule
12); NC writes that file and its one publish line.

**Must not touch.** `main.py` beyond L347; `core/capabilities.py`; `PermissionsTab.tsx`; the question path
(`ask/ask_payload.py`'s `parse_ask_payload`, `ask/game_ai_request.py`).

**Light checks before each commit.** `npx tsc --noEmit`; `npx vitest run <every file the searches named>
--maxWorkers=2`; `npm run build`; `python -m unittest tests.test_settings_service <the others named>`; headers;
ratchet; growth. **Report:** each value and every file it touched; the hostile cases; the test that fails without
the change.

**Shape for b1-A (picked on 2026-12-06):**
- Back end: in `ask_payload.py` add `AUTO_ASK_MODE = "auto"` and `SAVED_ASK_MODES = VALID_ASK_MODES | {AUTO_ASK_MODE}`
  beside `:36-37`; `main.py:347` passes `valid_ask_modes=SAVED_ASK_MODES` to the settings normalizer (no net line).
  `VALID_ASK_MODES` and `parse_ask_payload` are untouched: until AJ lands, "auto" reaches the back end as `speed`.
- Screen: in `askMode.ts` add `export type AskModeChoice = AskModeId | "auto"` and
  `ASK_MODE_CHOICES = [...ASK_MODE_IDS, "auto"]`; `ASK_MODE_IDS` stays three, so the menu does not change.
  `bonsaiSettingsSchema.ts:134`, `:229`, `:297` take `AskModeChoice` (the default stays `"speed"`);
  `bonsaiSettingsNormalizers.ts:319-329` uses `ASK_MODE_CHOICES`.
- The type then ripples, pass-through only: `useMainTabPayload.tsx:215`, `:332`, `:420`; `MainTab.tsx:137`;
  `MainTabUnifiedAskBar.types.ts:59`; `askOrchestrationArgs.ts:27`; `useBonsaiAskOrchestration.ts:1157`, `:1235`;
  `MainTabChatTranscript.tsx:314`; `useReplyFeedbackChips.ts:41`; `useStrategyChecklistSession.ts:38`;
  `MainTabAskModeMenuPopover.tsx:42` (`selectedId`); `src/index.tsx` (`setAskMode`). The tables indexed by the
  panel's mode (`askMode.ts:27-70`, `askModeHints.ts:20-24`) gain an `auto` entry: label "Auto"; colours from pick
  b2-B, the board's soft violet `#c4b5fd` with rgba steps in the pattern of the three modes' own entries (AC checks
  them against the drawing); hint from the b1-A card's words.
- If the ripple is larger than this list, stop and report: the session may move the ripple and the three table
  entries to AC, landed together with S1.

**If b1-B was picked:** no "auto" value; a boolean `auto_mode_on` (default false), and the screen sends "auto" while
it is on. **If b1-C:** the b1-A shape plus two booleans, `auto_picks_mode` and `auto_small_model`, both default true.

**Pinning tests to run and keep green:** `tests/test_settings_service.py`, `tests/test_ollama_ask_budgets.py`
(unchanged), `src/features/settings/settingsContracts.test.ts`, `src/features/settings/usePluginSettings.readBack.test.ts`,
`src/features/ask/bar/MainTabAskModeMenuPopover.test.tsx`; contracts `tests/contracts/settings-defaults.json:7`
(stays `"speed"`) and `settings-hostile-inputs.json:143-146` ("deep" still becomes "expert").

---

## AA — The choosing rules (Sonnet high; nothing to wait for)

**Goal.** One pure function: a question in; Speed, Strategy or Expert and a plain reason out, from the words alone.

**The pass on the Deck.** P110B-PICK-01: with Auto on, a quick fact, a boss question and a crash question are
answered in Speed, Strategy and Expert, and Show details says so. **Test at that level:** in
`tests/test_auto_mode_rules.py`, those three exact kinds of question give those three modes and reasons, and the
list test passes (below).

**Files you own (new):** `py_modules/backend/ask/auto_mode_rules.py`, `tests/test_auto_mode_rules.py`,
`tests/fixtures/auto_mode_questions.json` (the 40 below, verbatim, with marks and kinds).

**Shape.** `pick_ask_mode(question: str, *, game_in_context: bool = True, last_mode: str | None = None) -> AutoPick`,
a frozen dataclass
`(mode, reason_key, reason)`; `AUTO_REASONS: dict[str, str]`, each under 12 words, ending with a full stop, and
containing no word from the question. Suggested order, first match wins:
1. a choice button's question (`is_strategy_followup_question`, `strategy_guide_parse.py:191`) → strategy,
   `followup`: "this carries on a Strategy answer.";
2. a thank-you or junk (`is_courtesy_or_junk_phrase`, `kb_followup_memory.py:176`) → speed, `quick`;
3. trouble: `question_matches_troubleshooting_log_context` (`ask_topic_instructions.py:336`),
   `user_asks_ollama_bonsai_host_or_latency` (`:138`), `question_targets_compat_corpus`
   (`compat_topic_router.py:527`), plus your own words (crash, log, won't launch, black screen, stutter, known issues)
   → expert, `trouble`: "this reads like a crash or log question.";
4. full detail (every step, full build, exact stats, with numbers, formula, walk me through, compare all, in detail)
   → expert, `detail`: "you asked for every detail.";
5. strategy words (beat, boss, stuck, get past, puzzle, where do I go, which upgrade, keep dying, wave, stage,
   encounter, ahead, skill points, tips for) → strategy, with a reason per kind: `boss` "this reads like a boss
   question." (the board's words), `stuck` "this reads like you are stuck.", `choice` "this reads like a choice
   between upgrades.", `place` "this reads like a level or puzzle question.";
6. **a short follow-up (b11-B, picked 2026-12-06):** `last_mode` is one of the three modes and
   `looks_like_followup(question)` (`kb_followup_memory.py:211`, read-only for you) is true → `last_mode`, `carry`:
   "this carries on the last answer." It sits here on purpose: rules 2 to 5 win over it, so a thank-you, a crash
   word or a boss word is never carried on;
7. otherwise → speed, `quick`: "this reads like a quick question."

The reused functions are read-only for you: if one needs a change, stop and report. Measure the cost: 1,000 picks
must take under 1 second on this PC (the Deck line is under 5 ms a pick), and say what importing the compat router
costs once.

**The practice list (40, hand-marked; do not change a mark: report one you think is wrong).** Kind in brackets.

Speed: 1 What does the Scout class do best? · 2 Can I pause during a run? · 3 What is gold used for in this game? ·
4 How do I open the map? · 5 Does this game have co-op? · 6 Which button reloads? · 7 How long is the main story? ·
8 What does the red bar under my health mean? · 9 Does this game have cloud saves? · 10 thanks, that helped! ·
11 What's the difference between the two currencies? · 12 How do I change the language? · 13 Who made this game? ·
14 Is there a photo mode?

Strategy: 15 How do I beat the Dreadnought? · 16 I keep dying to the second boss, what am I doing wrong? · 17 I'm stuck
on the water temple puzzle. · 18 Where do I go after the forest? · 19 Which upgrade should I take first as an
Engineer? · 20 How do I get past the guards without being seen? · 21 What's a good plan for the last wave? · 22 Help
me beat this boss or encounter [chip] · 23 How do I get past this part? [chip] · 24 I'm stuck — what should I try
next? [chip] · 25 What's ahead (without spoilers)? [chip] · 26 How should I spend my first skill points? · 27 Any tips
for the timed jumping section? · 28 [Strategy follow-up] I'm at: the bridge. [choice button]

Expert: 29 The game crashes on launch since the last update. [crash] · 30 What does my Proton log say about the last
crash? [chip, log] · 31 I get a black screen after the Deck wakes from sleep. [crash] · 32 Any known issues running
this on Deck? [chip, crash] · 33 The game stutters every few seconds, how do I fix it? [crash] · 34 Why does Ollama
take so long to answer? [crash] · 35 The game won't launch, check my logs. [log] · 36 Give me the full build for the
Gunner, every upgrade in order. [detail] · 37 Explain exactly how the damage numbers are worked out, with the formula.
[detail] · 38 List every step of the true ending quest. [detail] · 39 Compare all three weapons with their exact
stats. [detail] · 40 Walk me through the whole crafting tree in detail. [detail]

**The carry-on list (9 pairs, hand-marked, for rule 6; in the same fixture file under its own key).** Each is the
last mode, then the question, then the mode it must give. C1 strategy · "And its second phase?" → strategy · C2
strategy · "What about the adds?" → strategy · C3 expert · "And the same for the Scout?" → expert · C4 expert ·
"How about for the Driller?" → expert · C5 strategy · "thanks, that helped!" → speed · C6 strategy · "The game
crashes when I fight him." → expert · C7 speed · "How do I beat it?" → strategy · C8 strategy · "Does this game
have cloud saves?" → speed · C9 no last mode · "And its second phase?" → speed.

**The list test.** At least 34 of the 40 agree, and none of 29 to 35 picks Speed. The 40 are asked with no last
mode. It reads any extra questions in the same file (the session's 20 arrive later) and applies the plan's line to
the whole file. **All nine carry-on pairs agree;** the reason key is `carry` in C1 to C4 and in no other pair and no
practice question. Extra carry-on pairs in the file (the auditor's four arrive later) are read the same way.

**Must not touch:** `ask_payload.py`, `main.py`, any screen file, the reused classifiers.

**Searches before you commit:** `git grep -n "auto_mode_rules\|pick_ask_mode" -- tests src py_modules` (only yours);
`git grep -n "is_courtesy_or_junk_phrase\|question_targets_compat_corpus" tests/test_seam_contracts.py` (expect none).

**Report:** the 40 picks with each miss and why; the nine carry-on pairs; the time per pick; the reason table.

---

## AB — When memory is short, the small model answers; the warning gains a marker (Sonnet high)

**Goal.** A function that, for an Auto question whose first model is short of memory, returns the small model to use
alone, or says why not; and a real `low_memory` marker on every low-memory refusal.

**The pass on the Deck.** P110B-SMALL-01: beside Deep Rock Galactic: Survivor, Auto on, a question is answered by
the small model with no warning, and free memory never falls under 2,000 MB. **Test at that level:**
`tests/test_auto_small_model.py`, with the memory read and Ollama's report faked to the Deck's numbers (6,601 MB
free; starter 4,135 MB installed; small model about 1,400 MB installed): allowed → the answer is exactly
`[AUTO_SMALL_MODEL_TAG]`; and each refusal case below.

**Files you own.** New `py_modules/backend/ollama/auto_small_model.py`: `AUTO_SMALL_MODEL_TAG = "qwen3:1.7b"` (the
leading candidate; the Deck test confirms or changes this one line), `AUTO_SMALL_MODEL_DOWNLOAD_LABEL = "1.4 GB"`,
`LOAD_FACTOR_BY_TAG: dict[str, float] = {}` (filled only if step 0 measured a bigger factor), and
`async def small_model_instead(ollama_base, installed_tags, settings, *, requires_vision) -> SwapResult`
(`model: str | None`, `why_not: str`, `installed: bool`, `verdict`). It uses `check_memory_for_model`
(`ollama_memory_guard.py:189`) for the small model, through `asyncio.to_thread` as `:264` does, and the licence rule
(`filter_model_list`, `model_policy.py:243`, with `model_policy_tier` and `model_policy_non_foss_unlocked` as
`ollama_ask_extras.py:102-104` reads them). `why_not` values: `picture`, `not_installed`, `licence`, `also_short`,
`cannot_read`. In `ollama_memory_guard.py`, only: the refusal at `:271-273` gains
`"low_memory": {"available_mb", "needed_mb", "left_mb", "limit_mb"}` (numbers only), and the need uses
`LOAD_FACTOR_BY_TAG.get(model, LOAD_SIZE_FACTOR)` at `:210`. **And since the pick `b5-room` (2026-12-07), a third
small change there:** `low_memory_words(marker: dict) -> str`, which builds today's words from the marker's four
numbers; `low_memory_message(verdict)` calls it, so nothing a person reads changes in your lane (test: its words
for the marker are exactly today's). Lane AJ calls it again once it knows whether "Switch to Auto" is offered, and
lane AD changes what it returns. New `src/features/ask/auto/autoSmallModel.ts` (the tag and
the label); new `tests/test_auto_small_model.py` and `tests/test_auto_small_model_parity.py` (pattern
`tests/test_starter_tag_parity.py`).

**Cases to test, both directions:** allowed → `[tag]`; a picture → `picture`, no Ollama call; the small model missing
→ `not_installed`; the licence rule drops it → `licence`; it is short too → `also_short`; memory unreadable or the AI
on a PC (`check_memory_for_model` gives None) → no swap, `cannot_read`; the refusal carries `low_memory` with
numbers and no words. Break the "alone in the list" rule once on purpose and name the failing test in the commit.

**Must not touch:** `ollama_ask_service.py` (AJ wires the call at `:330`), `main.py`, routing, the screen beyond your
new constant file, `low_memory_message`'s words (AD's, only if b5-C is picked).

**Searches:** `git grep -n "ask_memory_warning\|check_memory_for_model\|LOAD_SIZE_FACTOR" -- tests src` (refusal-shape
asserts in `tests/test_ollama_memory_guard.py`, `tests/test_ollama_ask_service.py`); `test_seam_contracts.py` for
the same names (none at the tip).

**Report:** the cases and results; what is left on disk after a failure (nothing: the function downloads nothing).

---

## AJ — Auto joins the path of a question (Opus high; after AA, AB and S1 have landed)

**Goal.** A question sent as "auto" becomes Speed, Strategy or Expert before anything reads its mode; the swap is
wired at the memory check; the pick and the marker are reported in the status, the accept reply and the saved chat,
and nothing past the start sees "auto".

**The pass on the Deck.** P110B-PICK-01 (three picks, each under 5 ms, no question words in the log) and
P110B-STOP-01 (Stop during a small-model answer ends it within a second). **Test at that level:** a new
`tests/test_auto_mode_join.py` driving `start_background_game_ai` with an "auto" payload over the fake Ollama
(`tests/ollama_fake_ai.py` or `tests/fake_ollama_stream.py`, as `tests/test_background_partial_state.py` does): a boss
question gives `ask_mode == "strategy"` in the accept reply, the pending and the finished state, and the prompt
builder was called with "strategy"; with memory faked short, the models tried were exactly the small one and the
finished state's `auto_pick.small_model` names it; with a Stop during the extra memory read, no chat call was made.
**And for the follow-up rule (b11-B):** two questions in one chat, a boss question and then "And its second
phase?": the second's `ask_mode` is "strategy" and its pick's reason key is `carry`; the same second question in
another chat gives "speed"; a Strategy question sent by hand and then the follow-up sent as "auto" gives "strategy".
**And for the warning as picked (`b5-room`):** with memory faked short, a question sent as "speed" with the small
model installed comes back with `offer_auto` true; with a picture, false; with the small model also short, false;
sent as "auto" and refused, false. The saved turn read back holds the notice and the same five fields; a saved turn
with text where a number should be comes back with the notice and no numbers.

**What to build.**
1. New `py_modules/backend/ask/auto_mode_join.py`: `resolve_auto_choice(raw_payload, parsed_question, ask_mode)`
   returns `(mode, auto_pick | None)`. It reads the raw `askMode`/`ask_mode` (because `parse_ask_payload` has already
   turned "auto" into `speed`), calls AA's `pick_ask_mode`, and logs one line: `auto_mode: picked <mode> (<reason_key>)
   in <ms> ms`. Also `auto_pick_for_request(plugin, request_id)` (reads the pending state) and
   `auto_state_fields(result)` (the two keys for the finished state).
   **The follow-up rule (b11-B, picked 2026-12-06), in the same file:** one word per chat kept in memory, the mode
   that chat's last question ran in. `resolve_auto_choice` reads the chat's id from the raw payload
   (`chat_turn_recorder.parse_chat_slot_id`, as `main.py:1734` does), hands the remembered mode to
   `pick_ask_mode(..., last_mode=...)`, then remembers the mode it returns, **also when the mode was sent by hand**
   (a later follow-up under Auto carries on from it). A lock around the dict, as `kb_followup_memory.py` keeps its
   own; at most 64 chats, the oldest dropped; only one of the three mode words is ever stored, nothing of the
   question. Nothing is written to disk, so a restarted plugin starts with none. This adds no line to `main.py`
   and none to `game_ai_request.py`.
2. `main.py`: right after `:1673`, before the opening line at `:1812`, `ask_mode, auto_pick = resolve_auto_choice(...)`;
   `auto_pick=auto_pick` into `pending_background_state` (`:1821-1830`); `"ask_mode": ask_mode` in the accept reply
   (`:1880-1890`, for AK); `**auto_state_fields(result)` in the finished state (`:1581-1618`);
   `low_memory=result.get("low_memory")` in the saved-turn call (`:1631-1647`; one argument, and the recorder writes
   the notice from it, step 6). `ask_game_ai` (`:1491`): the mode half only. At most 8 net code lines in `main.py`.
3. `background_request_state.py`: `auto_pick` and `low_memory` keys, None by default (`:83`-style comment), and the
   pending parameter.
4. `ollama_ask_service.py:330`: when `short` is not None and the request has an Auto pick, call AB's
   `small_model_instead`; on a model, `models_to_try = [model]` and record it in `ollama_extras["auto_pick"]` with the
   two memory numbers; otherwise return `short` with `small_model`, `small_model_installed` and `picture` added to
   its `low_memory`. When not short, `ollama_extras["auto_pick"]` is the pick as made. The request id is
   `active_request_id`, read at `:160` (`plugin_inst._active_request_id()`).
   **Since the pick `b5-room` (2026-12-07): whether the warning offers "Switch to Auto" is decided here, once, and
   the words follow it.** For a request with no Auto pick that comes back `short`, call AB's `small_model_instead`
   (with `requires_vision`, in scope at `:326`) only to learn whether a swap would work, and set
   `short["low_memory"]["offer_auto"]`: true when it returns a model, or `why_not == "not_installed"` (the box of
   b6-A then offers the download); false for `picture`, `licence`, `also_short` and `cannot_read`. For a request
   with an Auto pick it is always false. Then `short["response"] = low_memory_words(short["low_memory"])` (AB's
   function in `ollama_memory_guard.py`; until lane AD lands it returns today's words). Nothing is loaded and
   nothing is downloaded by this extra call; a Stop during it ends the question as in step 4's own swap.
5. `game_ai_request.py:1123-1166`: two keys, `auto_pick` and `low_memory`, from `ollama_result`. No other line.
6. `chat_turn_recorder.py:124-157` and `chat_slot_service.py` (`:425-435`, `:742-764`): an assistant turn may carry
   `notice: "low_memory"`, kept only with exactly that value (the `outcome` rule's pattern).
   **Since the pick `b5-room` (2026-12-07) the turn also keeps the marker's numbers,** because the bar inside the
   warning (110c's lane MC) must still draw after the panel is closed and reopened: `low_memory: {"available_mb",
   "needed_mb", "left_mb", "limit_mb", "offer_auto"}`, kept only beside that notice, only when the four are whole
   numbers from 0 to 1,048,576 (`left_mb` may be negative, down to -1,048,576) and `offer_auto` is a real boolean;
   anything else drops the whole dict and keeps the notice. `record_assistant_turn` (`chat_turn_recorder.py:136`,
   beside `outcome`) takes the marker dict as one new argument and writes the notice from it.
7. Types only: `src/types/backgroundAsk.ts` (`auto_pick?`, `low_memory?` on the status, `ask_mode?` on the accept
   reply), `src/features/chats/slots/chatSlotsApi.ts:71` (`notice?: "low_memory"` and `low_memory?` with its five
   fields, beside `outcome?`). Saved turns
   reach the screen in that shape; `outcome` is read only at `chatSlotTurns.ts:147`, with no mapping between, so
   adding the field is the whole screen change. Say in the report if you find a mapping that drops it.

**Must not touch:** prompt, budget, notes, spoiler and routing code; AA's and AB's files (call them only); any screen
file beyond step 7.

**Searches:** `git grep -n "pending_background_state\|new_background_state" -- tests` (key-set asserts in
`test_background_request_state.py`, `test_background_partial_state.py`, `test_background_abort_busy.py`,
`test_stop_never_blocks_the_loop.py`, `test_delete_chat_forgets_answer.py`); `git grep -n "outcome" -- tests` (chat slot
tests); `tests/test_ollama_ask_service.py`, `tests/test_game_ai_request.py`, `tests/test_model_policy.py`; `tests/test_seam_contracts.py` for every name you change.

**Before landing:** the security reviewer (questions 2, 4, 5 at the end) and the second opinion (S3).

**Report:** the main.py and game_ai_request.py line counts before and after; every key added and where it is read.

---

## AK — The screen follows each answer's own mode; chips keep Auto (Sonnet high; after AJ)

**Goal.** With Auto on, Strategy's checklist and choice buttons work from the answer's own mode, and a suggestion
chip never turns Auto off (call b10, answer a).

**The pass on the Deck.** P110B-STRATEGY-01. **Test at that level:** an orchestration test on the fake Decky (pattern
`src/features/ask/flow/useBonsaiAskOrchestration.afterAnswer.test.ts`, `src/features/strategy/strategyChecklistReopen.test.ts`):
panel mode "auto"; the accept reply says "strategy"; the finished status says `ask_mode: "strategy"` with a
checklist → the checklist is painted and drawn; a choice button's question then sends `strategy_checklist_state`.
And a chip with `preferAskMode: "strategy"` tapped under Auto leaves the saved mode "auto".

**What to build.**
1. New `src/features/ask/auto/effectiveAskMode.ts` (pure): `effectiveModeForTurn(choice, answerMode)`,
   `shouldSendChecklistState(choice, question, hasChecklist)` (under Auto: the question starts with the follow-up
   prefix), `shouldResetChecklist(choiceOrReplyMode, question)`.
2. `useBonsaiAskOrchestration.ts`: under Auto, the first-turn reset (`:1176-1182`) runs after the accept reply's
   `ask_mode` says strategy; the checklist state (`:1279-1281`) follows the helper. At most 10 net lines, **no new
   React hook** (`tests/test_ask_hook_order.py`, `tests/contracts/ask-hook-order.json`).
3. `MainTabChatTranscript.tsx:844-848`: the condition uses `effectiveModeForTurn(askMode, lastExchange?.askMode)`
   (`lastExchange` is a prop, `:307`, `:413`).
4. `useStrategyChecklistSession.ts:92-101`: leaving Strategy for Auto keeps the checklist; Speed or Expert clears it
   as today. `useTabAndModeGuardEffects.ts:58-62`: switching to Auto keeps the choice buttons.
5. `src/index.tsx:878`: under Auto, a chip's preferred mode changes nothing; otherwise as today.
6. Leave reply chips as they are (`useReplyFeedbackChips.ts:200`): their follow-up goes in the parent answer's mode,
   with no Auto line. Say so in the report.

**Must not touch:** the ask bar, the menu, the bubble's foot, any Python file.

**Searches:** `git grep -ln "strategy" -- 'src/**/*.test.*' | grep -i "orchestration\|checklist\|transcript"`;
`MainTabPresetAnimatedChips.deckPayload.test.tsx` and `sessionRagChipCandidates.test.ts` (`preferAskMode`);
`tests/test_ask_hook_order.py`.

---

## AC — Auto in the mode menu and on the button (Opus medium; after S1, picks b1 and b2, and P110B-M-MENU)

**Goal.** The menu and the button as the picked cards draw them. **The drawing is the design;** where it and these
words disagree, the drawing wins and your report says so. Written for b1-A and b2-A; **picked on 2026-12-06: b1-A
and b2-B** (soft violet, `#c4b5fd` on the board; the button always reads "Auto" and never names the last pick).
Tab 7's b2 card is the drawing for the button. The "b2-C if picked" lines below are not built.

**The pass on the Deck.** P110B-MENU-01 and QA-FREE-PLAY-01 with the menu open (every row in view, none twice).
**Test at that level:** `src/features/ask/bar/MainTabAskModeMenuPopover.test.tsx`: Auto is the first row; A on it
calls `onSelect("auto")` and puts the ring back on the button; Up from the first row closes the menu; a walk Down
through four rows and back Up visits no row twice; the button reads "Auto".

**What to build (b1-A).** `askMode.ts`: a menu list `["auto", "speed", "strategy", "expert"]` (the menu loops over it
instead of `ASK_MODE_IDS`, `MainTabAskModeMenuPopover.tsx:175`, `:199`); the `auto` look from b2 (replacing S1's
stand-in if it differs); the question box's grey hint from the card (`askModeHints.ts`); the button's words and
`aria-label` (`MainTabUnifiedAskBar.tsx:717`, `:738`). With S1's tables in place this is a few lines in the ask bar.
**b2-C** if picked: the button reads "Auto · <mode>" from the last answer's own mode; the button's `maxWidth` is
76 px (`:731`), so measure the longest ("Auto · Strategy") in Steam's font and report the width. The menu opens
upward with no lower clamp (`MainTabAskModeMenuPopover.tsx:96-104`); P110B-M-MENU says whether a fourth row fits.
The menu's own rows are not written in `docs/focus-graph.md` today; add one sentence on them beside the
mode button (`:452-472`) and run `python scripts/docs_toc.py`.

**If b1-B:** a Settings switch row instead (S1's boolean), the menu's three rows greyed with one line "Auto is on in
Settings"; the session rewrites this section first. **If b1-C:** b1-A plus the two switches on Settings.

**Files you own:** `askMode.ts`, `askModeHints.ts`, `MainTabAskModeMenuPopover.tsx` and its test,
`MainTabUnifiedAskBar.tsx` (the button's words and colour lines only), `docs/focus-graph.md` (one sentence).
**Not yours:** settings files, the orchestration, `src/index.tsx`.

**Searches:** `MainTabUnifiedAskBar.hint.test.tsx`, `MainTab.askStrip.deck.test.tsx`, `MainTabUnifiedAskBar.lostFocus.test.tsx`
(they name modes and the strip); `npm run test:focus`.

---

## AD — "Switch to Auto" in the warning (Opus medium; after AJ, pick b5, and P110B-M-FOOT)

**Goal.** The warning's foot draws "Switch to Auto" as the picked card does, found by the real marker; a press saves
Auto and asks the same question again. Written for b5-C; **picked on 2026-12-07: `b5-room`** (board 9, tab 8). The
block below is the pick, and wins over anything after it that disagrees.

**For the pick, `b5-room`.**
- **The words are two sentences,** returned by `low_memory_words` (`ollama_memory_guard.py`; lane AB adds it, lane
  AJ calls it once `offer_auto` is known; you change only what it returns). With `offer_auto` true: "The AI does not
  fit beside this game, but Auto's smaller AI does. Asking anyway may freeze the Deck." With it false: "The AI does
  not fit beside this game. Asking anyway may freeze the Deck." Today's long words, with their numbers and their
  advice, are no longer written (the maintainer's "Not this" on tab 7); the numbers live in the marker and in lane
  MC's bar.
- **The second button is drawn only on `offer_auto`,** read from the marker (the live status, or the saved turn).
  You do not decide it: lane AJ does, so the words and the button can never disagree. A warning with no marker (a
  chat saved before) keeps its old words and "Ask anyway" alone.
- **Two openings are pinned.** `LOW_MEMORY_MESSAGE_START` ("Not enough free memory to start the AI.") stays, for
  chats saved before. Add `LOW_MEMORY_MESSAGE_START_SHORT = "The AI does not fit"` on both sides, in the same
  parity test (`tests/test_ollama_memory_guard.py:280`). `isLowMemoryTurn(marker, text)`: the marker first, then
  either opening, so a warning whose marker was lost on the way still gets its button.
- **The two buttons sit side by side,** "Switch to Auto" first, the ring landing on it on Up from the question
  box; Left and Right between them, then Right to Copy; Down back to the question box (b5-A, liked on tab 4; drawn
  again on tab 8, whose "Show me" is the route).
- **The bar is not yours.** Lane MC adds it between the words and the foot after you land. End the bubble's body
  with the words and leave the foot as the drawing has it.
- **A state the drawing does not show: no game is running.** "Beside this game" is then not true. If whether a game
  is running is at hand where the words are built, write "in the free memory" in its place; if it would need a new
  argument through a file that is not yours, build as drawn and say so in your report.

**The pass on the Deck.** P110B-SMALL-02, and QA-FREE-PLAY-01 with the two buttons showing. **Test at that level:**
modelled on `MainTabChatTranscript.answerFootButton.test.tsx` and `.lowMemoryRow.test.tsx`: the newest saved turn
carries `notice: "low_memory"` with `offer_auto` true → both buttons; with it false, or with no numbers → "Ask
anyway" alone; Up from the question box lands where the
drawing's "Show me" lands; A on "Switch to Auto" calls the mode setter with "auto", then re-asks once, never arming
"Ask anyway" (Auto already on, or a picture question, reaches you as `offer_auto` false); a saved turn with the old words and no
marker → "Ask anyway" (chats saved before).

**What to build.**
1. `lowMemoryNotice.ts`: `isLowMemoryTurn(marker, text)`: the marker first (the live status's `low_memory`, a saved
   turn's `notice`), the opening words as the fallback; and `switchToAuto(setMode, reask, question, display)` with the
   same in-flight guard as `askAnyway` (`:31-76`).
2. The foot (`ChatTranscriptHintRows.tsx:176-277`): two buttons. Today one node, `answer-row-button`, is taken first
   by Up from the question box (`useMainTabAskBarFocus.ts:178`) and by `takeAnswerFootButton`; give it to the button
   the drawing puts the ring on, and wire the moves between the two (stacked: Up and Down; side by side: Left and
   Right, then Right to Copy). Up and Down out keep today's chains (`docs/focus-graph.md:505-521`); update that
   paragraph.
3. `MainTabChatTranscript.tsx:1698-1699` and `:579-585`: pass the marker and the switch press (at most 10 lines).
4. **The words:** the block above (`low_memory_words`, the two sentences, the second pinned opening). The old
   plan for b5-C's words is not built.

**Files you own:** `lowMemoryNotice.ts`, `ChatTranscriptHintRows.tsx`, `MainTabChatTranscript.tsx` (those lines),
`buildAnswerBubbleElement.tsx:490-495` if the foot's props change, `ollama_memory_guard.py` (what
`low_memory_words` returns, and the second opening's constant), `docs/focus-graph.md` (the foot paragraph), the tests. **Not yours:** AB's swap, the orchestration.

**Searches:** `git grep -ln "Ask anyway\|isLowMemoryAnswer\|AnswerFootButton\|answer-row-button" -- src tests`
(`useAskAtChatLimit.test.tsx` and `useBonsaiAskOrchestration.chatLimit.test.ts` name them too); `tests/test_ollama_memory_guard.py`.

---

## AE — The box that offers the small model's download (Sonnet high; Opus medium if b6-B; after AB, AC, pick b6)

**Goal.** With the small model missing, picking Auto or pressing "Switch to Auto" opens one box (b6-A) with the
card's words; "Download" starts that one model's download, "Not now" keeps Auto on.

**The pass on the Deck.** P110B-SMALL-03. **Test at that level:** with the fake Decky's `test_ollama_connection`
listing no small model, picking Auto shows the box with the card's words; "Not now" closes it, the mode stays "auto",
no `pull_ollama_models` call; "Download" calls `pull_ollama_models` with exactly `[AUTO_SMALL_MODEL_TAG]`, once; with
the model listed, no box; with the AI on a PC, no box.

**What to build.** New `src/features/ask/auto/useAutoSmallModelOffer.ts` and the box, on
`src/shared/TwoButtonConfirmModal.tsx` with the ring on the safe button, as the Tier 2 box does
(`usePullModelSubmitSelected.tsx:156-185`). The installed check: `test_ollama_connection` (`useTryOrderPlaces.ts:236-247`).
The download: as `KnowledgeBaseSection.tsx:609-640` does for the note-search model, including the house download
notice: `confirmDownload` (`src/features/downloads/downloadNotice`) with a notice built by `modelPullNotice([tag],
label)` (`src/features/downloads/downloadSites.ts:116`), the way `MEANING_SEARCH_MODEL_NOTICE` is built at `:154`. If the card and
the house notice would make two boxes in a row, stop and report. Called from AC's menu pick and AD's press.
**b6-B instead:** a line under the mode menu with a Download button: a D-pad stop in the menu, so Opus medium and
P110B-M-MENU.

**Not yours:** the pull code, the settings files, the menu's moves. **Security reviewer** (questions 1 and 3) and
**licence reviewer** before landing.

---

## AF1 — "Auto · Strategy" in Show details (Sonnet high; after AJ, pick b3)

**Goal.** A Show details chip for an Auto answer: label "Auto · <Mode>", first line "Auto picked <Mode>: <reason>",
and when the small model answered, a second line naming it with the two memory numbers. Words from the b3 card.

**The pass on the Deck.** P110B-PICK-01. **Test at that level:** `tests/test_auto_mode_chip.py`: a snapshot with
`auto_pick` gives a chip `id: "auto"` before the model chip, with the card's words; none without; and
`transparency_snapshot_for_chat_slot` keeps it, so a reopened chat shows it.

**Files.** New `py_modules/backend/answer/auto_mode_chip.py`; `transparency_service.py`: `"auto_pick"` in the snapshot
(beside `"ask_mode"`, `:955`) and the chip added before the model chip (`:812-843`), at most 3 lines; a short label if
`chip_short_labels.py` needs one (`tests/test_chip_short_labels.py`). Keep `tests/test_transparency_service.py` green. Pattern: the model chip's dict (`:832-841`).

**Searches:** `git grep -n "context_chips" -- tests src` for tests that count chips (the ladder's grid tests,
`contextChipsFromSnapshot.test.ts`).

---

## AF2 — The mark in the question's row and the line at the answer's foot (Opus medium; after AF1 and AD)

**Picked: b3-A (2026-12-06) and b4-A (2026-12-07, board 9's tab 8). So this lane runs, and builds the foot line
alone; the mark in the question's row is not built.** Read the rest with the mark struck out. The drawing is tab
8's b4 card: one quiet line, the card's words, at the foot of the bubble of an answer the small model wrote; not a
button, never a D-pad stop. **A state the drawing does not show:** with no game running, "The game is using most
of the memory." is not true; if the turn's own data says no game was running, show the first sentence alone; if
that is not at hand, build as drawn and say so in your report.

**Goal.** b3-B's small mark "Auto · <Mode>" in the question's row; b4-A's line "Answered with the small model. The
game is using most of the memory." at the foot of an answer the small model wrote. Neither is a D-pad stop.

**The pass on the Deck.** P110B-SMALL-01 (the line) and P110B-PICK-01 (the mark), and QA-FREE-PLAY-01 on Main finds
no new stop. **Test at that level:** `buildTurnHeaderElement.test.tsx`: a turn whose chips hold `auto` shows the
mark and gains no focusable; the bubble test: an answer whose `auto` chip names the small model shows the line,
not focusable; a bounded walk through the turn visits no stop twice.

**What to build.** Read the pick from the turn's own chips (`id: "auto"`), through a new
`src/features/ask/auto/autoPickFromChips.ts`, so reopened chats match. The mark in `buildTurnHeaderElement.tsx`; the
line beside the foot (`buildAnswerBubbleElement.tsx:490-495`). Sizes from P110B-M-FOOT and the header row's width.

**Not yours:** the foot's buttons (AD), the chips grid.

---

## K — The bookkeeper's paperwork (Sonnet medium)

Handed as in the plan's § 9. Also, after S0-2: the session's 20 held-back questions added to
`tests/fixtures/auto_mode_questions.json` with their marks, so AA's list test holds all 60.

## The reviewers' questions

**The security reviewer** reads AB, AJ and AE before they land:

1. Can Auto's code download or load any model other than the one fixed name, or a name taken from the screen or a
   chat file? (AB, AE)
2. Does any new log line, status field, saved field or Show details text carry the question's words? (AA, AJ)
3. With the Kids lock on or Internet downloads off, does the back end refuse the box's download, and does the screen
   say so plainly? (AE)
4. Can the swap load a model when free memory could not be read, or when the AI is on a PC? (AB)
5. Can a saved chat with a strange `notice` value, or strange numbers beside it, do anything but show or hide a
   button and draw a bar of bounded length? (AJ; 110c's lane MC)

**The licence reviewer** reads AE once the model is chosen: is its licence what the catalog says
(`pullModelCatalog.ts:214-222` for qwen3:1.7b; `pullModelCatalogAdded.ts:30-37` for qwen3.5:0.8b;
`pullModelCatalog.ts:250-258` for qwen2.5:1.5b), and does offering it by name in a box fit the project's
open-source-first rule?
