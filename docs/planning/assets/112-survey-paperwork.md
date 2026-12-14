# Paperwork survey (read-only), 2026-12-14, branch experimental, tip f8bb8a102

Method: git ls-files + git grep by file name (src tests scripts packages .claude .github .githooks main.py py_modules), living docs
(AGENTS.md, CLAUDE.md, README.md, CHANGELOG.md, docs/*.md top level), and reading each plan's first 30 / last lines. Name searches can
miss a path built in code; I also searched for "docs/planning", "docs/audit", "docs/archive", "docs/demos" in code. Untracked files
(plan 111 and its assets, docs/demos/mockup-board-10) are left alone and not counted.

## 1. docs/planning

Today: 125 tracked files, 37,862 lines = 38 plan files (16,740 lines) + 87 files in assets/ (21,122 lines).
Plan 111 (4+ untracked files) and plan 110 are being worked in other chats: leave both.

Important: many headers are STALE (103, 104, 105, 107 still say "READY, waiting for go"; 98 says "RUNNING"). The real status is the
report section at the end (13 / 16 / 17). Status below comes from those reports, memory notes and the roadmap.

| File | Lines | Status | Evidence | Verdict | Code/test reader |
|---|---|---|---|---|---|
| 100-kb-finish-the-partial-phases.md | 910 | FINISHED | "Status: DONE 2026-10-26" | MOVE |  |
| 101-deep-mod-ai-hints.md | 637 | WAITING | "READY ... nothing is built"; roadmap "Deep mod AI hints" OPEN | stay |  |
| 102-kb-wave-five.md | 868 | FINISHED | "Status: DONE 2026-11-03" | MOVE |  |
| 103-kb-wave-six-finish-the-half-done-phases.md | 1260 | FINISHED | section 13 report (header still says READY, stale) | MOVE |  |
| 104-kb-wave-seven-honest-answers-and-the-leftovers.md | 1099 | FINISHED | section 13 report (header stale) | MOVE |  |
| 105-main-roadmap-wave-bugs-verify-and-features.md | 1082 | FINISHED | report at end; plan 106 is its wrap-up (header stale) | MOVE |  |
| 106-plan-105-wrap-up.md | 278 | FINISHED | "Status: RAN 2026-11-17, report 13" | MOVE |  |
| 107-bugs-and-verify-toward-zero-third-sweep.md | 661 | FINISHED | section 16 report dated 2026-11-20 (header stale) | MOVE |  |
| 108-seven-feature-plans.md | 101 | LIVING REFERENCE | umbrella table for 108a-g | stay |  |
| 108a-smoother-dpad-scrolling.md | 295 | WAITING | BUILT; two maintainer hand checks owed | stay |  |
| 108b-keep-alive-and-smart-unload.md | 360 | WAITING | BUILT 2026-11-23; evening feel check owed | stay |  |
| 108c-spoiler-chance-for-the-chat-summary.md | 357 | WAITING | BUILT; roadmap entry in Verify | stay |  |
| 108d-steam-input-layout-parse.md | 289 | WAITING | "READY ... nothing built"; roadmap entry OPEN | stay |  |
| 108e-finish-the-controller-test-rig.md | 346 | WAITING | round 2 built; second night owed | stay |  |
| 108f-steamos-share-path.md | 284 | WAITING | built, passed in part; lane B kept unlanded | stay |  |
| 108g-wake-word-listening.md | 312 | WAITING | "READY ... nothing built"; roadmap entry OPEN | stay |  |
| 109-bugs-and-verify-toward-zero-fourth-sweep.md | 675 | FINISHED | "RAN 2026-12-01 to 12-02; report 17" (open calls in 17.1; plan 111 builds on it) | MOVE-LATER |  |
| 110-four-features-and-a-deck-check-wave.md | 509 | RUNNING | report section 15 "(Written at the end.)"; other chat running it | leave |  |
| 110a-web-permission.md | 309 | WAITING | SHELVED 2026-12-06; kept for a later start | stay |  |
| 110b-auto-mode.md | 353 | RUNNING | part of plan 110 (Auto fixes are in "Done after v0.6.0"); header stale | leave |  |
| 110c-memory-bar-shows-what-is-using-the-memory.md | 308 | RUNNING | part of plan 110; memory room bar built and Deck-checked (commit f8bb8a102) | leave |  |
| 110d-notice-after-a-steam-screenshot.md | 284 | RUNNING | part of plan 110; screenshot notice built and Deck-checked (commit e7ea6cdd2) | leave |  |
| 17-kb-online-versus-strategy-content.md | 391 | WAITING | "IN PROGRESS", stage 1 landed; linked from roadmap-kb | stay |  |
| 18-phase4-track3-per-game-compat-tips.md | 134 | WAITING | "BLOCKED on a schema change" (2026-08-19); comment in knowledge_base_game_tip.py | stay | py_modules/backend/knowledge/knowledge_base_game_tip.py |
| 19-controller-macro-test-rig.md | 248 | LIVING REFERENCE | built and in daily use; remaining pieces are plan 108e; roadmap + roadmap-details link it | stay |  |
| 28-phase5-corpus-depth.md | 120 | unknown | Aug 2026 plan, no status line, not on the roadmap; likely finished | ask |  |
| 30-kb-answer-quality-plan.md | 621 | LIVING REFERENCE | eval_kb_answers.py docstring names it; roadmap-kb link | stay | scripts/kb/eval_kb_answers.py |
| 33-model-routing.md | 571 | LIVING REFERENCE | policy since 2026-09-05; the model-routing hook and AGENTS.md name it | stay | .claude/hooks/model-routing-check.py |
| 37-rag-status-report.md | 445 | LIVING REFERENCE | KB status report; kb-lane agent file and roadmap-kb name it | stay | .claude/agents/kb-lane.md |
| 66-quick-tab-own-menu-icon.md | 199 | WAITING | "Nothing built" (2026-09-23); roadmap entry open | stay |  |
| 67-stand-in-decks.md | 296 | WAITING | one stand-in exists (PC), plan not finished; roadmap entry open | stay |  |
| 73-maintainer-checks-before-0.6.0.md | 181 | WAITING | check 3 (parental lock seen locked) still blank in its table | stay |  |
| 85-reading-mode-test.md | 62 | unknown | written 2026-10-09, "waiting on the maintainer's calls"; not on the roadmap | ask |  |
| 86-clean-up-round-three.md | 682 | WAITING | steps 0-4 done; "Next: step 5" (merge the tests) never run; its audit baselines wait for step 5 | stay |  |
| 98-kb-feature-wave-and-deck-test-wave.md | 665 | FINISHED | report in section 13 (header still says RUNNING, stale); library published 2026-10-25 | MOVE | scripts/kb/eval_screenshot_reading.py |
| 99-merge-to-main-and-the-0-6-0-release.md | 283 | FINISHED | "RELEASED 2026-10-24"; progress log to 16:18; videos uploaded 25 Oct | MOVE |  |
| spoiler-constitution.md | 219 | LIVING REFERENCE | tests/test_ollama_prompts_honest_unknown.py READS it (open + read_text) | stay (code reads it) | tests/test_ollama_prompts_honest_unknown.py |
| web-permission-discovery.md | 46 | unknown | 2026-07-30 discovery, 46 lines; looks replaced by plan 110a | ask |  |
Files that code or a test reads (must stay, or the reader changes):
- spoiler-constitution.md: tests/test_ollama_prompts_honest_unknown.py line 143 opens it and reads the text. MUST STAY (or the test's path changes).
- 33-model-routing.md: named inside the model-routing hook text (.claude/hooks/model-routing-check.py line 47, a message only, not a read) and AGENTS.md. Stay (living).
- 30, 18, 98, 37: named only in a docstring or comment (scripts/kb/eval_kb_answers.py, knowledge_base_game_tip.py, eval_screenshot_reading.py, .claude/agents/kb-lane.md). Nothing opens them. 98 is the only "FINISHED" one; moving it means repointing ONE docstring (eval_screenshot_reading.py line 16) to a "workshop:planning/98-..." label.
- assets/84-vertical-room.html and 84-today-deck.png: named in 8 source comments (AskStripGameTag, AskStripSendButtons, chatTitleStyles, chatsMenuIcons, constants.ts, section-8.ts, chatTitleTestFixtures, nameRowBalance). Only comments, but they point at "the drawing"; move only with 8 comment edits. Plan 84 itself is already in the workshop.
- assets/108b-lane-briefs.md: one source comment (useOllamaMemoryBar.ts line 8). Plan 108b is not finished, so it stays.
- .github/workflows/tests.yml:170 and scripts/check-focus-patterns.mjs:3 name plan 21 (already in the workshop; a dead path in a message). scripts/move_backend_file.py, move_screen_file.mjs and move_tools_config.json LIST docs/planning/ as "history, never touch": harmless if the folder is smaller.
- No script globs docs/planning (docs_toc.py reads only a fixed list of 19 living docs; closed_rows_check.py reads none of planning).

Plans I call FINISHED and propose to move: 98, 99, 100, 102, 103, 104, 105, 106, 107 (now) and 109 (after plan 111 is done, because plan 110/111 rule pages name 107's and 109's helper rules, lane briefs, mock-up briefs and 109-owed-checks.md).
Links that would need repointing for the 9 "now" plans (by file name): living docs 0 (107 has 1 from docs/testing-plan-107.md, 109 has 1 from testing-plan-109.md), kept history (audit decisions and archive files) 16 occurrences, code 1 (the 98 docstring). Plan 106 is linked 6 times from kept history. All of those are plain links to the same folder name; the convention is to leave the old words and add a "workshop:" label or a ../bonsAI-workshop/ link.

### Assets per plan number (tracked files, lines)
84: 2 / 2,177   98: 8 / 1,028   99: 3 / 280   100: 8 / 1,170   101: 4 / 449   102: 4 / 946   103: 6 / 1,755   104: 8 / 2,047
105: 3 / 704   106: 1 / 32   107: 4 / 1,183   108: 1 / 67   108a: 5 / 771   108b: 3 / 780   108c: 3 / 729   108d: 1 / 729
108e: 5 / 744   108f: 5 / 819   108g: 1 / 580   109: 4 / 623   110: 3 / 842   110a: 1 / 684   110b: 1 / 658   110c: 1 / 575
110d: 1 / 536   110e: 1 / 214   (total 87 files, 21,122 lines)
Assets of the finished plans: 98-106 = 41 files, 7,962 lines (move now); 107 = 4 files / 1,183 (three of them named by 110/111 pages: helper-rules, lane-briefs, mockup-briefs; 107-run-state.md is free); 109 = 4 files / 623 (hold). The workshop already has planning/assets (152 files), so there is a place for them.

## 2. Who reads the "history" files
See the "Code/test reader" column above and the lists after it. In short: only ONE planning file is truly read by a test (spoiler-constitution.md). Every other mention is a comment or docstring. No script, hook or workflow opens a plan file.

## 3. docs/archive (19 files, 20,395 lines, 3.7 MB) and docs/audit (32 files, 24,106 lines)

scripts/closed_rows_check.py (lines 49-54) READS: docs/roadmap.md, docs/archive/roadmap-done-v0.5.0.md, roadmap-completed.md, roadmap-bugs-fixed.md, testing-closed-2026.md, testing-manual-closed-2026.md (and docs/testing.md, docs/testing-manual.md, and it diffs "docs" and CHANGELOG.md). tests/test_closed_rows_check.py tests it. THOSE 5 ARCHIVE FILES (4,419+2,206+2,557+1,617+748 lines) MUST NOT MOVE.
scripts/docs_toc.py reads a fixed list of 19 living files: README.md, AGENTS.md, CHANGELOG.md, docs/guide, troubleshooting, testing, testing-manual, roadmap, roadmap-details, roadmap-details-2, roadmap-kb-details, knowledge-base, development, lessons-learned, design-language, design-tokens, mcp-setup, code-clarity (and README inline). None of them lives in archive/audit/planning. scripts/docs_archive.py reads workshop:archive/INDEX.md (already in the workshop).
Other readers: src/shared/dpad/useDockClearanceOnFocus(.test).ts comments name archive/roadmap-bugs-fixed.md (stays anyway); preset-carousel code comments name archive/major-redesign.md (+ DOCUMENTATION_INDEX.md); check_headers.py and code_map.py just skip docs/archive.

### docs/archive table (lines / KB / who reads)
| File | Lines | KB | Reader |
|---|---|---|---|
| roadmap-bugs-fixed.md | 4,419 | 746 | closed_rows_check; 2 source comments; STAY |
| roadmap-completed.md | 2,206 | 315 | closed_rows_check; STAY |
| roadmap-done-v0.5.0.md | 2,557 | 483 | closed_rows_check; STAY |
| testing-closed-2026.md | 1,617 | 1,133 | closed_rows_check; STAY (largest file in the repo) |
| testing-manual-closed-2026.md | 748 | 139 | closed_rows_check; STAY |
| roadmap-details-closed.md | 2,261 | 270 | 8 doc links (archive files, roadmap notes); STAY (roadmap's own archive) |
| roadmap-shelved.md | 170 | 17 | linked from the closed archives; STAY |
| testing-failures-2026 / testing-results-2026 / testing-row-history-2026 | 69 / 64 / 214 | 5 / 11 / 85 | linked from testing.md and each other; STAY |
| major-redesign.md | 386 | 25 | 2 source comments + DOCUMENTATION_INDEX; STAY |
| roadmap-trimmed-2026-10-roadmap.md / -roadmap-details / -roadmap-kb-details / -roadmap-kb / -roadmap-shelved | 843 / 1,410 / 1,046 / 242 / 299 | 80 / 136 / 101 / 21 / 31 | frozen copies; no code; links: roadmap-details*.md etc. (live-doc 37 occurrences: kb-details 19, roadmap 9, details 8, shelved 1; kept history 39) |
| roadmap-planning-questions.md | 642 | 65 | 1 link in DOCUMENTATION_INDEX (+1 doc) |
| testing-full-pre-2026-07-30.md | 1,049 | 71 | 4 links, from testing-manual.md |
| testing-manual-history-2026.md | 153 | 14 | 8 links, from testing-manual.md |
Could move (workshop archive/ already exists and holds "the old document archive"): the 5 trimmed copies, roadmap-planning-questions, testing-full-pre, testing-manual-history = 8 files, 5,684 lines. Cost: about 53 live-doc occurrences and 49 kept-history occurrences to repoint (many link the files to each other). Recommendation: LOW VALUE, HIGH LINK COST: leave these in this round, or move only the trimmed copies in one pass with a link rewrite.
Everything else in archive is the roadmap's / testing documents' OWN archive: the workshop README says those stay in bonsAI.

### docs/audit table
| Item | Files | Lines | Verdict | Readers |
|---|---|---|---|---|
| maintainer-decisions-locked.md / -archive.md | 2 | 7,517 | STAY: the maintainer's decisions (D numbers); locked is named in 4 code files (spawn-line.py, ollama_prompts.py, publish_corpus.py, a test) and 27 docs | repoint nothing |
| clean-up-round-three/ | 25 | 15,681 | Looks finished BUT plan 86 step 5 (merge the tests) never ran, and its baseline-test-names-*.txt and step-3-test-name-changes.txt exist "for step 5's comparison" (commit 788c901e9). STAY until step 5 is done, then move whole folder. Workshop already has audit/clean-up-round-three/step-2 only | only a cleanup-area-reviewer.md description names it; no script reads it. NOTE: baseline.json in it is a name clash with scripts/focus-baseline.json, which is NOT this file |
| plan96-scope-ghost-tab-bar.md | 1 | 333 | finished plan-96 audit; move now | 1 source comment (useSteamTabRowGuard.ts:8) + 2 live-doc links (roadmap-details.md) |
| plan96-scope-reply-language.md | 1 | 129 | same | 1 test comment (AboutReplyLanguage.savedAfterPick.test.tsx:7), 2 kept-history links |
| plan96-scope-screenshot-answer.md | 1 | 185 | same | 2 kept-history links |
| bundled-characters-voices.md | 1 | 166 | looks finished (unknown: confirm) | 4 kept-history links (archive closed rows) |
| cancel-and-slow-controls-2026-11-18.md | 1 | 95 | looks finished (unknown: confirm); NEW since the last clean-up | none |
Note: the rule from plan 86 puts "finished audits" in the workshop; these five are the only loose ones. Move now: 5 files, 908 lines; comment repoints: 2; link repoints: 2 live + 10 kept.


## 4. docs/demos (mock-up boards): 185 tracked files, 32,193 lines, about 2.2 MB

Workshop has NO demos/ folder today (top folders: archive audit checks data design held-back planning screenshots scripts test-evidence). design/handoffs holds 4 finished design hand-offs only. A new top folder `demos/` would be needed (rule: docs/demos/x becomes demos/x), plus a row in the workshop README table.
Untracked and not counted: docs/demos/mockup-board-10 (build.sh + src; plan 111 is drawing it). Leave alone.

Tests that READ board files (they open the file at test time; the move would break them):
1. src/features/about/AboutTab.test.tsx:51 reads the folder docs/demos/mockup-board-2/src
2. src/features/developer/DeveloperTab.folded.test.tsx:129 reads mockup-board-2/src/42-tabs-data.js
3. src/features/developer/developerTabFolds.test.ts:46 reads mockup-board-2/src/42-tabs-data.js
4. src/features/settings/settingsTabFolds.test.ts:26 reads mockup-board-2/src/42-tabs-data.js and :111 reads mockup-board-9/src/76-shot-notice.js
(So it is four test files, not three; boards 2 and 9 only.) Others only mention boards in comments: sectionSummary.test.ts and AboutTab.walk.test.tsx (board 2), foldedTabsShade.test.ts + jobLook.ts + foldedTabs.ts (board 5), SettingsTabScreenshotNoticeRow.test.tsx + OllamaMemorySplit.tsx + lowMemoryRoomBar.tsx (board 9), useOllamaMemoryBar.ts + ollamaTabFolds.ts (board 7), scripts/kb/eval_screenshot_marks.py (board 1, "mockup-board/src/45b-maps-r2.js"), questionBubble.ts + questionCutCue.test.tsx (question-bubble-cue-mockups.html), tabGlide.ts (tab-switch-mockups.html). In total 33 code files contain the text "demos/" or "mockup-board-N".

| Folder | Files | Lines | KB | Last changed | Code reads it? | Open picks? | Verdict |
|---|---|---|---|---|---|---|---|
| mockup-board (board 1, the kit) | 30 | 5,210 | 350 | 2026-10-11 | comment only (eval_screenshot_marks.py names it); "mockup-board" is a substring of all names so the 30-file hit is noise | no | settled; unknown whether later boards copy its kit (memory says "never copy the kit"). Move after 111 |
| mockup-board-2 | 17 | 2,570 | 187 | 2026-10-24 | YES, 4 tests read it | no (settled, tests pin it) | STAY |
| mockup-board-3 | 6 | 537 | 42 | 2026-10-27 | no | YES: plan 101 (deep mod hints) READY, not run | STAY |
| mockup-board-4 | 6 | 854 | 74 | 2026-10-28 | no | YES: same plan 101 | STAY |
| mockup-board-5 | 14 | 4,399 | 322 | 2026-11-16 | 3 comments | no (plan 105 shipped) | settled; move after 111 (comments repoint) |
| mockup-board-6 | 24 | 2,074 | 160 | 2026-11-19 | no | no (plan 107 settled; "board 6c-A not built" is recorded in roadmap-details) | settled; named by 110 mock-up briefs; move after 111 |
| mockup-board-7 | 27 | 5,139 | 370 | 2026-12-01 | 2 comments | YES: roadmap-details auto mode / memory bar ideas, plan 108a/c/f picks, roadmap line 133 | STAY |
| mockup-board-8 | 22 | 2,085 | 141 | 2026-12-01 | no | picks settled by plan 109, but plan 111 cites board 8 tab 3 card A and tab 6; roadmap lines 78, 101, 289 | STAY until 111 done |
| mockup-board-9 | 22 | 5,824 | 401 | 2026-12-11 | YES (settingsTabFolds.test.ts) + 6 comments | live: plan 110 and 111 | STAY |
| mockup-headline-first | 4 | 191 | 12 | 2026-11-16 | no | no (plan 105 shipped) | move now |
| readme-board | 9 | 1,029 | 74 | 2026-10-24 | no | no (README refresh done) | move now |
| context-transparency-mockup.html | 1 | 715 | 27 | 2026-07-17 | no | no | move now |
| token-stream-md-remount-demo.html | 1 | 775 | 23 | 2026-07-15 | no | no | move now |
| question-bubble-cue-mockups.html | 1 | 448 | 20 | 2026-09-05 | 2 comments | no | settled; move with 2 comment edits |
| tab-switch-mockups.html | 1 | 343 | 54 | 2026-10-22 | 1 comment (tabGlide.ts) | plan 108a hand checks owed | settled; move after 108a's checks |
Move now: readme-board, mockup-headline-first, the two no-reader html files and question-bubble = 16 files, 3,158 lines. Move later (after plan 111 / plan 108a's checks): boards 1, 5, 6, 8 and tab-switch = 91 files, 14,111 lines. Stay: boards 2, 3, 4, 7, 9 = 78 files, 14,924 lines.

## 5. Roadmap and testing family

Sizes today (bytes; ceiling from scripts/ratchet.json in KiB; the ratchet "best" numbers are stale, e.g. roadmap best 62.6):
| File | Bytes | KiB | Ceiling KiB | Room |
|---|---|---|---|---|
| docs/roadmap.md | 100,939 | 98.6 | 100 | 1.4 KiB (tight) |
| docs/roadmap-kb.md | 25,406 | 24.8 | 25 | 0.2 KiB (full) |
| docs/roadmap-shelved.md | 20,381 | 19.9 | 20 | 0.1 KiB (full) |
| docs/roadmap-details.md | 95,986 | 93.7 | 100 | 6.3 |
| docs/roadmap-details-2.md | 90,741 | 88.6 | 100 | 11.4 |
| docs/roadmap-kb-details.md | 275,012 | 268.6 | none | no ceiling |
| docs/testing.md | 165,380 | 161.5 | 165 | 3.5 |
| docs/testing-manual.md | 133,791 | 130.7 | none | no ceiling |
| docs/testing-automated.md | 3,363 | 3.3 | none | |
| docs/testing-plan-*.md (8 files) | 196,113 | 191.5 | none | no ceiling |
| CHANGELOG.md | 77,980 | 76.2 | none | |
| docs/changelog-0.6.0-full.md | 234,152 | 228.7 | none | a frozen record |
| AGENTS.md (for reference) | 27,004 | 26.4 | 26 | SEEMS OVER by 0.4 KiB; unknown whether the gate counts differently (memory says "at its ceiling") |
Entries (top-level bullets; roadmap.md section sizes in bytes):
- roadmap.md: Bugs 22 entries (17.4 KB); Features 39 (21.5 KB); Verify 57 = 37 bugs (28.4 KB) + 20 features (21.8 KB); Knowledge base and RAG: pointer only (7 lines); Shelved: pointer only; Done after v0.6.0: 11 entries (6.1 KB, all 2 to 12 Dec); Done for v0.6.0: a 6-line pointer (no entries; the record is in archive/roadmap-done-v0.5.0.md).
- roadmap-kb.md: Calls waiting on you 13; Bugs 2; Deck check owed 8; Accepted 7; Next 6.
- roadmap-shelved.md: Parked on purpose 13; Watched sightings 29.
- roadmap-details.md has 40+ sections; the "Plan 105 / 107 K4-K6 / 108 notes moved from the roadmap" sections (lines 608-785, about 180 lines) are notes of finished work. roadmap-details-2.md holds the 2026-11-24 consolidation (Verify bug notes); many carry "Closed 2026-12-02" lines.
Done entries that could move: ONLY the 11 in "Done after v0.6.0" (6.1 KB; the section itself says its older blocks move to an archive file when over the limit). Safe because closed_rows_check reads roadmap.md AND docs/archive/roadmap-completed.md / roadmap-done-v0.5.0.md alike, as long as they move word for word. That frees about 6 KiB of roadmap.md. The roadmap has little else closed in it. In the long-notes files, notes under entries that are already DONE (sections "Closed ... plan 109 sweep 5", the plan 105/107/108 "moved from the roadmap" blocks) could go to docs/archive/roadmap-details-closed.md; I did not count them line by line (unknown, roughly 300 lines / 30 KB).
Testing: docs/testing.md has 130 table rows by my crude read: about 15 closed-looking, 62 open/partial/failed, 53 other. docs/testing-manual.md: 46 ticked boxes and 38 unticked. Ticked boxes / closed rows already move to archive/testing-closed-2026.md and testing-manual-closed-2026.md (the process exists; closed_rows_check guards it). A closed row may move ONLY if its ID is not still open in testing.md or testing-manual.md (the check refuses that).
Testing-plan files: YES, one per plan: 107, 108a, 108b, 108c, 108e, 108f, 109, 110 = 8 files, 159 table rows, 196 KB (110: 59.9 KB, 107: 53.1 KB, 109: 38.0 KB). By my crude status read, closed-looking rows: 107: 6 of 24; 108a 5 of 5; 108b 5 of 9; 108c 10 of 13; 108e 1 of 7; 108f 5 of 11; 109 8 of 30; 110 32 of 60 = 72 of 159 (crude; "other" rows with long notes need a human). Plan 108a's rows are all closed-looking but two hand checks are owed. Header of 107 already says closed rows go to the closed archive. No script or test reads them; docs link to them 14 times in the roadmap family (roadmap-details-2.md alone 20 links), so a whole-file move costs about 40 link edits; moving only closed rows to testing-closed-2026.md costs none.

## 6. assets/ (23 tracked files, 58.9 MB)
Referenced by README.md (the GIFs, pictures, QR code): ask-about-a-screenshot.gif 9.9 MB, ask-about-your-game.gif 5.0 MB, first-run.gif 3.2 MB, reply-ready.gif 4.4 MB, saved-chats.gif 5.6 MB, search.gif 6.0 MB, show-details.gif 2.3 MB, spoiler.gif 4.2 MB, strategy-checklist.gif 2.4 MB, talk.gif 0.8 MB, wiki-notes.gif 3.7 MB, your-notes.gif 10.8 MB, top-answer.png 120 KB, top-details.png 56 KB, qrcode.png 12 KB (also src/features/about/AboutLinks.tsx).
Referenced only by docs/guide.md (and a filming runbook): readme/ai-models.png 70 KB, attach-menu.png 94 KB, knowledge-library.png 76 KB, permissions.png 77 KB, permissions-2.png 78 KB.
Referenced by NOTHING (no tracked file names them): assets/logo.png 20 KB, assets/named-chat-slot-idea.png 6 KB, assets/readme-hero.png 30 KB. (logo.png appears in one archived old note as a path only. Check the plugin zip build and the release page before deleting: scripts/stage_zip_extras.py and plugin.json do not name them.) Together 56 KB: nothing to gain.
The 12 GIFs are 57.6 MB of the 58.9 MB and are all in use by the README. scripts/readme_gifs.py writes into assets/readme. Savings would only come from shrinking GIFs (unknown).

## 7. Workshop repo (C:\Users\still\Documents\bonsAI-workshop)
It is a git repo with other people's uncommitted changes (modified checks/*.json, untracked archive/research/*). Do not run moves there while other chats work.
Places that exist: planning/ (40 files) with planning/assets/ (152 files); audit/ (clean-up-round-three/step-2, refactor-round-two, others); archive/ (99 items, archive/research); design/handoffs (4); checks; test-evidence; screenshots; held-back; data; scripts.
Missing: demos/ (needs creating, and a row in README.md).
Convention (README + TSV header): MOVED-FROM-BONSAI.tsv has the header "bonsAI path<TAB>workshop path" and 2,678 rows, one per moved file. A path under docs/ loses "docs/" (docs/planning/98-x.md goes to planning/98-x.md; docs/planning/assets/x goes to planning/assets/x; docs/demos/mockup-board-6/... goes to demos/mockup-board-6/...). Other paths keep their name. In bonsAI documents and comments a moved file is written "workshop:planning/98-x.md" and links into ../bonsAI-workshop/... ; links inside the moved files stay as written (they break relative to the plugin; that is accepted). Two old pre-plan-86 files in planning (e.g. 17, 18) already show links like ../../../bonsAI-workshop/archive/x.md.

## Totals (lines are tracked files; "later" = after plan 111 ends, plan 86 step 5 runs, or a named hand check closes)
| Folder | Files / lines today | Can move NOW | Can move LATER | Stays | Links / readers to repoint (move-now part) |
|---|---|---|---|---|---|
| docs/planning (plans + assets) | 125 / 37,862 | 51 files, about 15,100 lines (plans 98, 99, 100, 102, 103, 104, 105, 106, 107 and their 42 assets) | about 8 files, about 2,400 lines (plan 109 + its 4 assets + 3 of 107's assets named by plans 110/111); 108a-g, 110a, 101, 66, 67, 73, 86 after they finish | about 66 files, about 20,400 lines (incl. spoiler-constitution.md, which a test reads) | 1 docstring; about 16 links in kept history; 0 living-doc links |
| docs/audit | 32 / 24,106 | 5 files, 908 lines (plan96-scope x3, bundled-characters-voices, cancel-and-slow-controls) | 25 files, 15,681 lines (clean-up-round-three, after plan 86 step 5) | 2 files, 7,517 lines (maintainer decisions) | 2 code comments, 2 living-doc links (roadmap-details.md), about 10 kept-history links |
| docs/archive | 19 / 20,395 | 0 | optional 8 files, 5,684 lines (5 trimmed copies, planning-questions, testing-full-pre, testing-manual-history) | 11 files, 14,711 lines (the 5 files closed_rows_check reads + the roadmap/testing archives) | if moved: about 53 living-doc and 49 kept-history link occurrences; no code |
| docs/demos | 185 / 32,193 | 16 files, 3,158 lines | 91 files, 14,111 lines (boards 1, 5, 6, 8, tab-switch) | 78 files, 14,924 lines (boards 2 and 9 are read by 4 tests; 3, 4, 7 have open picks) | 2 comments now; about 6 more comments later; workshop needs a new demos/ folder |
| docs top level (35 files) | 35 / about 14,500 | 0 files; 72 closed test rows (crude) and 11 "Done" roadmap entries (6 KB) can go to the existing archive files, no new file | the plan-by-plan testing-plan-*.md files (8, 196 KB) once their rows close | all 35 | none for row moves (closed_rows_check guards) |
| assets/ | 23 / 58.9 MB | 0 (3 files of 56 KB are unreferenced, not worth it) | 0 | 23 | none |
| TOTAL (the four moving folders) | 361 / 114,000 lines | 72 files, about 19,200 lines | 132 files, about 37,900 lines | 157 files, about 57,000 lines | |
Rounded: after the "now" moves the paperwork would be about 109,000 lines; after the "later" moves about 71,000.

## Things that must NOT move
1. docs/planning/spoiler-constitution.md: a Python test reads it.
2. The 5 archive files closed_rows_check reads (and docs/roadmap.md, testing.md, testing-manual.md).
3. docs/demos/mockup-board-2 and mockup-board-9: four tests read their files.
4. docs/audit/maintainer-decisions-locked.md and -archive.md: the decisions record, named in code and 27 docs.
5. docs/audit/clean-up-round-three: plan 86 step 5 still needs its baselines.
6. Plans 110 and 111 and everything they name (107's and 109's helper-rules, lane-briefs, mock-up-briefs, 109-owed-checks); boards 8 and 9; untracked board 10.
7. README GIFs and pictures in assets/.
