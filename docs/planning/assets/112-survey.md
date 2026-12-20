# Plan 112 — the survey: what the repo looks like today

Facts for whoever runs [plan 112](../112-clean-up-round-four.md). Measured on `experimental` at `f8bb8a102`
(2026-12-14) by one read-only script ([112-measure.py](112-measure.py), run as
`python docs/planning/assets/112-measure.py <repo path>`) and six read-only Sonnet helpers. Nothing was changed
and no test set was run. **Plan 111 lands before plan 112 starts, so every list here is a starting point:
re-measure in phase 0 and trust the code over this page.** Line numbers are lines at `f8bb8a102`.

**Freshness check at go, 2026-12-19, `f20a9cfa1`.** Every wrong statement in § 2 that was looked up again still stands, and
the guides it names are unchanged except for small additions. What moved: the story that stays word for word is now at
lines 748-773 of the lessons file (**find it by its first words, "Never wait for a usage window to reset"**); the D-pad
guide grew by 129 lines, most of it after line 332; `gamepadAndPullModels.ts` gave its filter strip's styles to
`pullModelsStripStylesheet.ts` (899 lines then, 826 now), so split 1 is what is left; plans 110 and 111 are finished, and
boards 10 and 11 and `testing-plan-111.md` are new. Two new tests keep semicolons out of every sentence the plugin shows.
`ollama_ask_service.py` is in `ask/`. New line counts are in the plan's § 2.

The paperwork inventory, file by file, is its own page: [112-survey-paperwork.md](112-survey-paperwork.md).

## 1. Sizes

| Area | Files | Lines | Notes |
|---|---:|---:|---|
| Screen code (`src`, no tests) | 572 | 93,941 | 33 % of lines are explanation |
| Screen tests and test helpers | 707 | 121,107 | 667 test files |
| Back-end code (`main.py`, `py_modules`) | 192 | 50,391 | 28 % explanation |
| Back-end tests | 358 | 82,377 | |
| Scripts | 118 | 40,657 | 27 added since 2026-10-17, about 7,900 lines |
| Documents, top level and root guides | 35 | 14,466 | |
| `docs/planning` | 125 | 37,862 | 38 plans, 87 asset files |
| `docs/demos` (mock-up boards) | 185 | 32,193 | |
| `docs/audit` | 32 | 24,106 | |
| `docs/archive` | 19 | 20,395 | |
| `.claude/agents` | 19 | 886 | |
| Whole repo | 2,591 | — | 96 MB, 59 MB of it the README's pictures |

The project's own numbers (`python scripts/ratchet.py measure`): 28 files over 400 code lines; 705 copy-pasted
lines in app code; 1,801 in back-end tests; 21 unused exports; 201 things handed from the main screen to its
tabs; 1 back-end method with no caller.

**Nearly every living document is at its size limit:** roadmap 98.57 of 100 KB, testing 161.18 of 165, the
knowledge-base roadmap 24.71 of 25, the shelved list 19.73 of 20, the long notes 93.74 and 87.97 of 100,
AGENTS.md 25.98 of 26.

## 2. Documents: what is wrong today

### Player guides

`README.md` and `docs/guide.md` are mostly right. None of October's removed features is still described.

| Where | Says | True |
|---|---|---|
| troubleshooting.md 612-614 | bonsAI writes the power limit to the system | Suggestions only (`game_ai_request.py:926`); guide.md 81-83 already says so |
| troubleshooting.md 157 | The library is "~5 GB" with an internal or SD card choice | About 3.5 MB (knowledge-base.md:360); no SD wording on any screen; whether a picker exists is unknown |
| troubleshooting.md 275, 277 | An "Install Gemma 4" button, an "Essentials only" filter | Neither is in `src/` |
| troubleshooting.md 261-269 | A "Policy / Browse & pull / Advanced" hub | The Policy section went on 2026-09-20 |
| troubleshooting.md 279, 365, 383 | "Settings → Advanced" | The section is called Data |
| troubleshooting.md 567-579 | "Attachment quality: Low/Mid/Max" | "Screenshot quality: Save memory / Balanced / Best detail" |
| troubleshooting.md 432, 434 | Custom timeouts on the Developer tab, then on the Ollama tab | The Ollama tab |
| troubleshooting.md 637 | A README section "Open bonsAI quickly" | No such section |
| troubleshooting.md 133 | The permissions list | Leaves out Internet downloads |
| troubleshooting.md 444; guide.md 101, 303 | Reply style has three stops; Terse is a Settings switch | Four stops, Terse first (`replyVerbosity.ts:24-30`) |
| design-tokens.md 93, 262 | The mode table; text sizes | No Auto; no Tiny (0.8) |
| design-tokens.md 298-306, 331, 345, 370 | Column 400 wide in one place, 300 in another; two "UI-size setting" lines; a link to `answerBubbleCorners.ts` | 300; UI scale is gone; the file is gone |
| README.md 67; guide.md 111 | "38 games" | `data/kb/notes/` holds 35; the published count is unknown: check before changing |

**Missing from the player guides:** Auto mode (first line of the mode menu, `askMode.ts:31-50`); the memory bar
on the Ollama tab; Text size (Tiny, Small, Normal, Large); the spoiler levels (Hide more, Default, Hide less);
the Settings switch "Offer to ask about new screenshots"; the underlined glossary words; the Developer tab in
the tabs table.

### Builder guides and helper files

| Where | Says | True |
|---|---|---|
| AGENTS.md 67 | development.md lists "the 25" feature folders | 24 |
| AGENTS.md 165 | "23 other files call Steam's transfer directly" | 38 non-test files (41 call lines in 25 files by another count: re-measure) |
| AGENTS.md 346, 355; advisor.md 11; runbook 20; `.claude/agents/advisor.md:5`; `model-routing-check.py:49` | Fable 5.1 | Fable 5.2 |
| AGENTS.md 353; `model-routing-check.py:59` | Haiku 4.5 for lookups | Haiku 5.5 |
| AGENTS.md 341, 348, 367; advisor.md 3-5 | Haiku and the advisor "on trial" | 67 and 62 days; no adopt-or-drop call recorded (call 8) |
| AGENTS.md 116-118 | "18 files and 30 edits" for a setting | Out of date by its own words; see § 4 |
| AGENTS.md 154, 181 | "the two shared builder functions", "the two gamepad-aware helpers" | Never named; name them |
| mcp-setup.md 185 | A session-start hook injects the bootstrap | No such hook; AGENTS.md 385 is right |
| mcp-setup.md 61-143 | The findings log | 53 KB of the file's 62 KB, 12 rows about the removed preview tool |
| development.md 302 | testing.md has "Regression gates §1, Device QA runbook" | Its headings are different now |
| development.md 349-381 | Line counts dated 2026-07-05; "extract `SettingsTabPanel.tsx`" | Stale; that file never existed |
| development.md 252-285 | The module table; `backend/ollama_routing` | Bare names from before the folder move; `ollama/` (39 files) and `knowledge/` (25) are missing |
| DOCUMENTATION_INDEX.md 3, 15, 26 | CLAUDE.md orients; decisions "D1–D15"; the RAG plan is active | CLAUDE.md holds hooks and agents only; the file holds D90 to D147; the plan looks finished |
| glossary.md 10, 14; mcp-setup.md 8, 27, 131-142 | Preview mocks and tools | Removed in plan 86 |
| testing-automated.md 30, 36, 42 | `src/utils/`, `src/data/`, "ROUTING-01…04" | None exist |
| `bugfix-lane*.md`, `feature-lane.md`, `kb-lane.md` (rules 2 and 7) | Run a full baseline first and `verify.py --quick` before every commit; install packages unless the task says the packages folder is a link | The runbook (39-53) and clean-up-helpers (29-35): one baseline for all helpers, never the quick check, never an install. **Since this survey:** the two rules were corrected in all nine files on 2026-12-14 (light checks before a commit; no test set at the start when the session already ran the baseline). The install line is as it was |
| four lane files | "Read CLAUDE.md" for the method-naming rule | It is in AGENTS.md 101-103 |
| `bookkeeper-guard.py` 5, 106 | The bookkeeper is "Sonnet 5 high" | Sonnet 5.5 medium |
| `deck-driver.md` 170 | `scripts/probe_deck_*.py` | One file: `probe_deck_ui_look.py` |

**Said in several places** (keep one, link the rest): the plain-language rule (AGENTS, CLAUDE, the hook,
bookkeeper, advisor); the mock-up rule; helper caps and the usage lines (AGENTS and the runbook); the documents
to update when done (AGENTS, development, testing-automated); "lanes never edit the roadmap" and "never
`git stash`" (six files); the routing table (AGENTS, the hook, plan 33); the persona text (`docs/agents`,
`.claude/agents`, `packages/bonsai-mcp/knowledge/personas`); npm in AGENTS but pnpm in two other guides (the
repo has only `pnpm-lock.yaml`).

**Missing for a new builder:** one line of purpose for each of the 24 feature folders and 17 packages (to
replace the stale module table); a table of helpers by name; where plans and decisions live; the five hooks, in
AGENTS.md, so other tools learn that a push is refused; the move tools.

### The two long working documents

| | Lines | Rules | Worked examples | History or duplicated by tests | Out of date | After |
|---|---:|---:|---:|---:|---:|---:|
| focus-graph.md | 2,014 | 8 % | 15 % | 65 % | 10 % | about 500 |
| lessons-learned.md | 944 | 40 % | 8 % | 42 % | 10 % | about 340 |

- focus-graph.md: keep the four worked examples (8-82, 83-107, 155-183, 1932-1974), a rules sheet, and one line
  per control naming the test that pins it. Out of date: 283 (read aloud), 1090 ("Browse models"), ten named
  files that do not exist. The middle (160-1880) was only partly checked.
- lessons-learned.md: about 150 lessons. Said more than once: the scheduled check (601, 689, 889); helpers
  starving the PC (703, 725); the copy-paste count in a helper's copy (98, 744); a popup rebuilds the tab (333,
  446). Out of date: 685 (Steam key), 830-835 (read aloud), 930 (ban lookup). A shape a builder can scan: one
  row per lesson (situation, do, why in one sentence, what enforces it, link to the story), a "read these
  twelve first" box, four or five worked examples. **The entry that starts "Never wait for a usage window to reset" (lines 748-773 at go) stays word for word** (the maintainer asked
  for that on 2026-10-25).

## 3. Code: how readable it is

From a sample of eleven app files and two test files (the worst files were chosen on purpose, so these are
ceilings).

1. **Comments that tell how the code got here.** App code has 2,473 comment lines naming a plan, a date, a
   decision or a test row (1,778 screen, 695 back end); tests have 2,164 more. "Used to", "no longer", "moved
   to" sit on 503 screen and 342 back-end lines. About one comment line in six would change. Of forty history
   lines sorted by hand: 16 pure history (drop), 18 history round a real reason (keep the reason), 6 pointers a
   reader needs (keep). Most history notes: `MainTabChatTranscript.tsx` 61, `liveTurnFocusGraph.ts` 41,
   `buildReplyActionsElement.tsx` 41, `knowledge_base_service.py` 73, `game_ai_request.py` 52,
   `kb_not_in_notes_notice.py` 47.
2. **Giant functions with no named parts.** The transcript is one function of about 1,350 lines with 52 props;
   `Content` in `src/index.tsx` about 1,015; two callbacks of about 405 and 425 lines in the Ask hook;
   `run_game_ai_request` about 1,000 lines with 13 parameters.
3. **Pasted blocks.** "Clear the answer extras" 8 or 9 times in the Ask hook; a 16-line early-return dict four
   times in `run_game_ai_request`.
4. **Stale notes.** The "Split note" in `src/index.tsx` 51-65 (three of its paths are wrong); four comments
   point at `src/hooks`, which does not exist; at least five comments sit over code that is gone
   (`MainTabChatTranscript.tsx` 1713-1728, `buildReplyActionsElement.tsx` 532-538).
5. **One explanation told again and again.** "A plain focus() moves the page, not Steam's ring" in 37 files;
   "the summed-up row, since plan 107" in 11.
6. **Pointers into the private workshop repo:** `workshop:test-evidence` on 121 screen and 34 back-end lines.
7. **Names that need their comment:** `a` for the arguments (57 uses in the Ask hook), `pcls`, `tmin`/`tmax`.

**Worth keeping and spreading:** headers that open with what a person gets; "Does not" and "Gotchas" sections;
drawings in headers; measured numbers with their table; named constants; test names that say behaviour; "do not
fix this" notes.

**Size effect:** files get only 2 to 3 % shorter. The gain is in reading, not in line counts.

## 4. Code: the three knots, then and now

| Knot | 2026-10-16 | Today | Trend |
|---|---|---|---|
| Places a simple new setting is written | about 12 | 9 for a single switch (the screenshot notice); still about 12 when two tabs read it (the spoiler level: `src/index.tsx` 292, 898, 931, 942, both hand-over files, `MainTab.tsx`) | A little better |
| Settings in all | 53 | 46 (24 back-end table rows, 32 screen rows) | |
| Files that spell out a whole settings object in tests | 8 | 4, plus `src/test-harness/ringTestProps.ts` | Better |
| D-pad helpers named in plan 86 | 8 files, 1,443 lines | 8 files, 1,495 lines; 67 files import the base one (51 then) | Grew |
| New files keeping their own memory of stops | — | 5: `freshShotChipNav.ts`, `bonsaiSettingRowNav.ts`, `strategyChecklistNav.ts`, `lostFocusHop.ts`, `useFirstRunPopupNav.ts` | Grew |
| Direct calls to Steam's focus transfer | 20 in 17 files | 41 lines in 25 files | Grew |
| Things the main screen hands to its tabs | 211 (218 with Search) | 201 (208): Main 105, Ollama 31, Settings 28, Developer 26, About 6, Permissions 5, Search 7 | Removals only |

Silent places for a setting (nothing fails if forgotten): the optional hostile-input cases, and one hand-wired
line (`usePluginSettings.ts:370`).

## 5. Code: sizes, copies, leftovers

**Over 400 code lines, the biggest.** Screen: `useBonsaiAskOrchestration.ts` 1,046, `MainTabChatTranscript.tsx`
1,043, `src/index.tsx` 1,000, `MainTabUnifiedAskBar.tsx` 842, `styles/sections/section-6.ts` 797,
`gamepadAndPullModels.ts` 788. Back end: `main.py` 1,702 (118 methods in one class),
`local_ollama_setup_service.py` 795, `transparency_service.py` 795, `game_ai_request.py` 794,
`knowledge_base_service.py` 789, `screenshot_media.py` 750.

**Splits, safest first:** (1) `gamepadAndPullModels.ts`, nearly all style text; (2) `screenshot_media.py` into
finding paths, capturing, encoding; (3) `transparency_service.py`, its 331-line chip builder into one builder
per chip; (4) the tab list in `src/index.tsx`, about 85 lines; (5) the 400-line status mapper in the Ask hook
(469-875) as a plain function; (6) `main.py`'s background-ask block (about 1537-2018) into a service module,
medium risk. **Leave for the session with Deck measurements:** the transcript and the Ask bar (D-pad wiring),
and the Ask hook's submit callback.

**Copy-paste, biggest wins:** three popup menus share a button list (`MainTabAskModeMenuPopover`,
`MainTabAttachMenuPopover`, `SettingsTabAccentIntensityMenuPopover`, about 58 lines); `main.py` 2212-2239 repeats
`ollama_ask_service.py` 108-134 (28 lines); the two sliders share about 33 lines (only two places, so the
three-places rule says leave them). In back-end tests most copies sit inside one file
(`test_ollama_ask_service.py`, `test_settings_service.py`, `test_knowledge_base_service.py`,
`test_extract_wiki_notes.py`), so one shared set-up per file removes them.

**Unused:** knip reports 20 unused exports and 28 unused types (for example `resolveAnswerBubbleEl`,
`hasBalancedFences`, `FirstRunSetupCard`, `useDeveloperTabShown`, four reply-language lists, two stylesheet
builders). The back-end method with no caller is `ask_game_ai` (`main.py:1488`): only tests call it, and
`scripts/ratchet.py` notes it as held for now.

**Scripts:** of October's verdicts (`docs/audit/clean-up-round-three/scripts-and-tools.md`) only two were
carried out. Named by nothing: `scripts/readme_gifs.py`. Named only in documents: 18 scripts, 2,357 lines.
`verify.py --quick` runs the type check, related tests, Python tests, the header check, the ratchet (which
runs jscpd and knip), the growth limit, the closed-rows check and the contents-list check.

## 6. Tests

- **A shared Decky stand-in already exists and is on for every test** (`vitest.config.ts` line 6 loads
  `src/test-harness/setup.ts`, which mocks `@decky/ui` with `fakeDeckyUi.tsx`). The 314 files that write their
  own `vi.mock("@decky/ui"` block are overrides built on it: 2,942 lines, 130 shapes. The common ones: 72 files
  with a one-liner that changes nothing; 22 with a five-line "Steam ring" override, 10 with that plus one more;
  43 that add a `showModal` handing the opened box to the test; 7 that record props.
- **Many small files per screen part:** `MainTabChatTranscript` 57, `answerBubbleNavigation` 26,
  `KnowledgeBaseSection` 23, `OllamaWhereAiRunsSection` 22, `PullModelsModal` 19 (147 files, 25,862 lines).
  Merged by topic, with files of about 600 lines at most: about 23, 7, 6, 6 and 7. A `vi.mock` covers a whole
  file, so files with different stand-ins, different mocked modules, or fake timers cannot merge.
  `answerBubbleNavigation` is the easiest: one set-up kit, one mock shape.
- **Tiny files:** 86 under 60 lines; about 35 fold into a neighbour, the rest test one small function each.
- **Tests that read the code's text:** 27 screen files read from disk (about 13 read real source or mock-up
  boards), 14 assert on style text, 15 back-end files read screen or script source, and five of those
  hard-code `src/features/...` paths. Of fifteen sampled: nine are fair guards, three could be behaviour tests,
  three only pin the code's shape (a `toString()` check, the `section-4` and `section-6` wording files).
- **Back end:** no `conftest.py`; `backend_module_stubs.py` is already shared by 137 files. The copy-paste is
  inside the big files (`test_knowledge_base_service.py` 3,861 lines; `test_ollama_service.py` 2,624;
  `test_eval_kb_answers.py` 2,238). Splitting them by topic adds files and removes no lines.
- **Guards that are missing:** no script writes the list of test names (October's lists were made by hand from
  a recipe and are stale: 4,836 screen tests and 2,885 Python tests then); coverage has no command of its own;
  the "defined twice" check skips test files, so a merged Python test class with a repeated name would drop
  tests without a word.

**Honest estimate:**

| Stage | Screen test files | Screen test lines | Back-end files | Back-end lines |
|---|---:|---:|---:|---:|
| Today | 667 | about 121,000 | 358 | 82,400 |
| Named shared overrides, no-op lines out | 667 | 1,000 to 1,400 fewer | 358 | same |
| Plus merging by topic | 420 to 470 | a further 3,000 to 5,000 fewer | 358 | same |
| Plus back-end splits and per-file set-up | same | same | about 375 | 300 to 800 fewer |

## 7. Paperwork

Summary of [112-survey-paperwork.md](112-survey-paperwork.md): of 361 files and about 114,000 lines in the four
folders that can shrink, 72 files and about 19,200 lines can move to the workshop now; 132 files and about
37,900 lines can move once plan 111 is done, the test step has run, or a named hand check has closed. Plans 98,
103, 104, 105 and 107 still say "RUNNING" or "READY" in their headers though each has a finished report. The
workshop needs a new `demos/` folder for mock-up boards. The roadmap has only 11 closed entries (about 6 KB)
left to archive; the eight `testing-plan-*.md` files hold about 159 rows, about 72 of them closed.

**Must not move:** `docs/planning/spoiler-constitution.md` (a test reads it); the five archive files
`scripts/closed_rows_check.py` reads; mock-up boards 2 and 9 (four tests read them) and 3, 4 and 7 (open
picks); the two decisions files; the README's pictures; anything plans 110 and 111 still name.
