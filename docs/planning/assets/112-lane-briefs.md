# Plan 112 — the briefs, wave one

Written at go, 2026-12-19, by the one running [plan 112](../112-clean-up-round-four.md). Every helper first reads
[the rules page](112-helper-rules.md) and rules 1 to 11 of [clean-up-helpers.md](../../agents/clean-up-helpers.md), then
its own brief here, and nothing it does not need. Facts come from [the survey](112-survey.md): line numbers there are
from five days before, so **find every place by its words, not by its line number**.

## What every brief carries

- Your copy's path and the commit it was cut from are in your task. First act: confirm it (clean-up-helpers rule 1).
- Nothing a player sees or presses changes. You install nothing, run only light checks, and end every test run you start.
- You edit only the files under "Yours". For this plan that line replaces rule 9 of the older rules page: a file named
  under "Yours" is yours even if rule 9 lists it, and every other file rule 9 lists stays closed to you. Anything else that
  needs a change goes in your report.
- Scratch files go in your copy's `.scratch/`. Text that leaves a document for the workshop is written as ONE new file at
  the path your brief names under `C:\Users\still\Documents\bonsAI-workshop\`. You do not commit there; the session does.
- Commit titles start with the kind of change (rules page, rule 2). Commits end with the `Co-Authored-By:` line of the
  model you run on.
- A file that leaves this repo for the workshop is a `Docs:` commit (a document) or a `Remove:` commit (code), never `Move:`:
  the move check fails on a file with no new home here. A split that gives code a new signature is `Change:`.
- A document helper saves its fact list as `.scratch/facts-<document>.md` in its copy (rules page, rule 4) and says so.

## One home for every rule that is now said twice

| Rule | Its one home | What the others keep |
|---|---|---|
| Plain language to the maintainer; the drawing rule | `AGENTS.md` | `CLAUDE.md`: its one line. The hook: its full text exactly as it is today |
| How many helpers, the usage lines, landing, Deck blocks | `docs/agents/bug-wave-runbook.md` | `AGENTS.md`: five lines and a link |
| Which documents to update when work is done | `AGENTS.md` | a link |
| Which model does which work | the table in `AGENTS.md` | the hook's short form; the evidence stays in plan 33 |
| What a fix helper may and may not do | the new `docs/agents/lane-rules.md` (brief D-K) | each helper file: name, model, effort, one link |
| Commands | `AGENTS.md`, "Commands" | a link. Packages are installed with `pnpm` (the lock file is pnpm's); `npm run x` and `pnpm x` both run a script |
| D-pad rules for anybody adding a control | `docs/focus-graph.md` | `AGENTS.md`: the eight or so rules that cost the most, one or two sentences each, and a link |
| Where things live | `docs/development.md` (folders, packages, purposes) | `AGENTS.md`: the short table |
| Traps already hit | `docs/lessons-learned.md` | a link |

Two names everybody uses: the fast check is "the quick check" (`python scripts/verify.py --quick`); the private repo is
"the workshop" and its files are written `workshop:<path>`.

---

## Documents

**For every document brief.** The order of work: (1) fact list from the old text; (2) check each fact against the code,
marking what is wrong today; (3) rewrite; (4) mark every fact kept, moved or dropped on purpose; (5) read your own text
once as a person who has never seen this project. Everyday words, short sentences, full stops rather than semicolons. A
heading that another file links to keeps its name, or you list the link to fix (the survey's link lists were made at
go: `git grep -n "<document>.md#"`). Run `python scripts/docs_toc.py` after changing headings in a document it covers.
The length in each brief is an estimate of what is left when stories go, **not a limit**: never cut a rule or a reason
to reach it. Plans 98, 99, 100 and 102 to 107, their side pages, five audit files and sixteen board files leave this repo
during this wave (brief D-L). Do not link to them: write `workshop:planning/<file name>` as plain text. Link to another
document as a whole, not to a heading inside it, unless your brief says that heading is kept. **Nothing about Steam's
December update or Decky Loader 4.0.0 goes into any document:** it waits for the maintainer's yes.

### D-A. The D-pad guide (Sonnet 5.5, high)
**Yours:** `docs/focus-graph.md`; new `workshop:archive/focus-graph-history-2026-12.md`.
2,143 lines, about two thirds of it what the tests already check or how it came to be. The new shape: (1) a rules sheet,
every rule with one sentence of why; (2) the four worked examples kept in full (the "From the notes" block, the Text size
row, the Story spoilers tier row, the two-button confirm box), corrected where the code moved on; (3) where the ring
starts when the plugin opens; (4) one line per control: its stops in order, the file that owns them, **and the test
that pins them** (open the test and confirm it does); a control no test pins keeps its full description and is listed in
your report. The old text goes to the workshop file word for word. Keep three headings character for character, plan numbers included, because AGENTS.md's links are built from every word:
"Where the ring starts when the plugin opens", "Three controls from plan 62" and "The AI models box's filters column
(plan 91, M1)". Plan 111 changed four places last week (the opened cover's "tap to hide" line, Down when the page has
lost focus, the AI models box's order, Up out of a very tall answer): those are the newest facts and the likeliest to be
right. About 500 lines.

### D-B. The lessons file (Sonnet 5.5, high)
**Yours:** `docs/lessons-learned.md`; new `workshop:archive/lessons-history-2026-12.md`.
About 150 lessons in 946 lines. The new shape: "Read these twelve first", then one row or short paragraph per lesson,
grouped by when a person needs it (before you start, the D-pad, layout, tests and checks, helpers and landings, the
Deck, the knowledge library, documents): what to do, one sentence of why, what enforces it if anything does, and the name
of its story in the workshop file. Lessons said more than once become one (the survey lists four sets). Lessons that
are out of date are dropped on purpose and named. **The entry that begins "Never wait for a usage window to reset before
starting helpers" stays exactly as it is, every character, quotes included:** the maintainer asked for that. Prove it in
your report by comparing the old and new bytes of that entry. About 340 lines.

### D-C. The main guide (Sonnet 5.5, high)
**Yours:** `AGENTS.md`. (`CLAUDE.md` only if a link in it breaks; it may not grow.)
396 lines, at its size limit of 26 KB. Use the home table above: keep the rule, link the rest. **Before you cut anything
to a link, find it in its home as that file is in your copy;** if the home does not say it, keep it here and report it. Correct what the survey's
"Builder guides" table lists for it. Name the slider builder and the two gamepad-aware helpers, with their files. There is
one slider builder today, not two (the second left with the UI scale in October): use the `DeckFocusSlider` component, or
`buildDeckThumbNavHandlers` from the same file, `src/features/ai-connection/DeckFocusSlider.tsx`. The ring helpers are
`elementHasGamepadFocus` and `uiGamepadFocusElement` in `src/shared/dpad/uiDocument.ts`. Re-measure the count of files that call Steam's transfer directly, or say it without a number. Say the five hooks
exist (one line each), so other tools learn that a push is refused. The maintainer's decision of 14 December: the Haiku
helper for mechanical one-star fixes and the second-opinion helper are **adopted**, so the word "trial" goes: only in the
"One exception" sentence, the Haiku cell and its rule, and the second-opinion row, and only the word; the limits and the
logging stay. "A blind trial" in the Sonnet sentence is history and stays. Tool-server findings now go to
`workshop:archive/mcp-setup-findings-log.md`: correct that sentence. Models: Fable
5.2 and Haiku 5.5 where it says Fable 5.1 and Haiku 4.5. **Keep word for word** the paragraph that starts "Note from
maintainer", its own word "trial" included; prove it by comparing the old and new bytes. Add one line to "Conventions" for the comment rule (a comment says what the code does now and why; no plan
numbers, dates or row names; details in code-clarity.md). Aim to end under 20.5 KB, because the limit is meant to have
room again. If a rule would have to go for that, keep it, finish at the size you reach, and say which. About 300 lines.

### D-D. Troubleshooting (Sonnet 5.5, high)
**Yours:** `docs/troubleshooting.md`; new `workshop:archive/troubleshooting-history-2026-12.md` for builder stories.
For players first. The survey's "Player guides" table lists about twelve wrong passages; look for more as you go, reading
the screen's real words in `src/`. The plugin never changes the power limit; it suggests. Builder material (the plugin's
own development, the debug tunnel) moves to a short section at the end or to the development guide: what belongs in the development guide
stays in your end section for now, and your report says which parts it is. Keep the four headings the survey's link list names. The
entry plan 111 added on 15 December about free memory is new and right. **Do not add anything about Steam's December
update and Decky Loader 4.0.0:** that sentence waits for the maintainer's yes. About 520 lines.

### D-E. The knowledge-base guide (Sonnet 5.5, high)
**Yours:** `docs/knowledge-base.md`; new `workshop:archive/knowledge-base-history-2026-12.md`.
720 lines, much of it the story of phases. What a builder needs: what the library holds, how a question finds its notes
(each step, with its file), the numbers that decide (from the code), how notes are written, built, checked and published,
the rules about licences and spoilers, how answers are measured, and what is known to be weak. About 300 lines.

### D-F. The development guide (Sonnet 5.5, high)
**Yours:** `docs/development.md`; new `workshop:archive/development-history-2026-12.md`.
The survey's "Builder guides" table lists what is stale: the module table, the 5 July line counts, files that never
existed, the testing headings. New: one line of purpose for each of the 24 folders under `src/features/` and each
package under `py_modules/backend/`, read from the files' own headers; a table of the shared helpers by name; where plans
and decisions live; the move tools. No line counts. Keep the heading "Change-risk hotspots" or list its link.

### D-G. The player guide (Sonnet 5.5, high)
**Yours:** `docs/guide.md`.
Mostly right. Add what is missing, in a player's words, with the screen's real labels read from `src/`: Auto mode, the
memory bar on the Ollama tab, Text size (four sizes), the spoiler levels, "Offer to ask about new screenshots", the
underlined glossary words, the Developer tab in the tabs table. Correct Reply style (four stops, Terse first). "38 games":
find the published library's own count before touching it; if it cannot be known from this PC, leave it and say so.
`tests/test_model_policy_docs.py` reads this file: run it. Keep the headings others link to.

### D-H. The design pages and the code rules (Sonnet 5.5, medium)
**Yours:** `docs/design-tokens.md`, `docs/design-language.md`, `docs/code-clarity.md`.
Correct every fact the survey lists for `design-tokens.md`, then check each value in it against `src/styles/` and fix what
differs. `design-language.md`: correct facts, take out dates and plan numbers that carry nothing. `code-clarity.md`: the
same, and add the new rule "What a comment says" in the words of the rules page's rule 3, shortened to what a builder
needs. `src/` is not yours.

### D-I. The tool-server guide (Sonnet 5.5, medium)
**Yours:** `docs/mcp-setup.md`; new `workshop:archive/mcp-setup-findings-log.md`.
62 KB, 53 of it a findings log. The log goes to the workshop word for word, newest first, and the guide says where it is
and how to add to it. Findings that are still true and still bite stay as a short list in the guide: for each, check
whether a newer tool version fixed it, or write "not checked". The preview tool is gone from the guide. No hook runs the
bootstrap. Keep the heading "Decky Plugin Studio source of truth". Check whether anything reads this file by name
(`AGENTS.md` says findings are written there; the new place must be said in your report for the main guide's helper).

### D-J. The index, the glossary, the testing guide, the README (Sonnet 5.5, medium)
**Yours:** `docs/DOCUMENTATION_INDEX.md`, `docs/glossary.md`, `docs/testing-automated.md`, `README.md`, `docs/how-to-help.md`.
Correct what the survey lists. The index: one line per document that exists, what it is for, who reads it. The glossary:
terms still used, in everyday words. The testing guide: paths that exist. The README: facts only, no new sections, no
picture changes, **nothing about Steam's December update** (it waits for the maintainer's yes), and the "38 games" line
only if D-G's helper can prove another number (put your own finding in your report instead).

### D-K. Helper files, the runbook and the hooks' wording (Sonnet 5.5, medium)
**Yours:** `.claude/agents/*.md`, `docs/agents/*.md`, `.claude/hooks/bookkeeper-guard.py`, `.claude/hooks/model-routing-check.py`
(wording only), their tests if they pin the wording; new `docs/agents/lane-rules.md`.
The maintainer's decision (call 8): the seven `bugfix-lane*` files become one rules page (`docs/agents/lane-rules.md`)
and three short files (`bugfix-lane` Sonnet 5.5 high, `bugfix-lane-sonnet-medium`, `bugfix-lane-haiku-high` with its extra
limits); the four Opus versions are deleted after a search shows nothing names them outside history. `feature-lane` and
`kb-lane` point at the same rules page and keep only what is theirs. Rules in the old files that differ between them: keep
the one the runbook states and list the difference. The naming rule for back-end methods is in `AGENTS.md`, not
`CLAUDE.md`. No helper installs packages: a copy's packages folder is a link. "On trial" goes for the Haiku helper and
the advisor (adopted): only the words; limits and logging stay. The hook's other trial, Haiku for read-only lookups, is not
part of that decision: leave it and say so. Models as in D-C: the advisor's file names `claude-fable-5-1`; the maintainer's pick is Fable 5.2, and the exact
name is `claude-fable-5-2`. The bookkeeper is Sonnet 5.5 medium everywhere. `clean-up-helpers.md` and the five
`cleanup-*` files stay until this plan ends: correct nothing in them but broken links. The runbook keeps its shape, its
rules lose their stories (the story stays in the lessons file or plan it came from).
The two hooks have no tests. Run each with the same sample inputs before and after and put both outputs in your report: only
model names, the two "on trial" wordings and helper file names may differ. The hook's plain-language and drawing rules stay
to the letter.

### D-L. History out (Sonnet 5.5, medium)
**Yours:** `docs/planning/` (not 33, 86, 112, 111 or `spoiler-constitution.md`, and no `112-*` or `111-*` asset), `docs/demos/`,
the five loose files in `docs/audit/` the inventory names, five comments that name a moved file
(`src/features/plugin-shell/useSteamTabRowGuard.ts` line 8, `src/features/about/AboutReplyLanguage.savedAfterPick.test.tsx`
line 7, `src/features/answer/transcript/questionBubble.ts` line 241, `src/features/answer/transcript/questionCutCue.test.tsx`
line 3, `scripts/kb/eval_screenshot_reading.py` line 16: those lines only),
and in the workshop: the moved files, `MOVED-FROM-BONSAI.tsv`, its README's folder table.
Work from [the inventory](112-survey-paperwork.md), sections 1, 3, 4 and 7, in this order, one commit each:
1. Correct the headers of plans 98, 103, 104, 105 and 107 (each has a finished report; say "FINISHED <date>, report in §
   n", with the date read from the report), and of 110, 110b, 110c and 110d (built; read plan 110's report).
2. Move the nine finished plans (98, 99, 100, 102 to 107) and their assets. **Not** the three assets of plan 107 that
   plans 110 and 111 name.
3. Move the five finished audits, after checking the two marked "looks finished (confirm)": move one only if every item in
   it is closed or carried by the roadmap, and say how you know.
4. Move the sixteen board files marked "move now" (a new `demos/` folder in the workshop).
For each move: copy to the workshop, compare the bytes, add the row to the list, `git rm` here, then repoint. **Nothing is
moved that a test, a script or a hook opens:** search for the file's name and its folder first, every time. Source comments
that name a moved file: change the path to `workshop:...` and nothing else in the line (`Comments:` commits, apart from the
moves). **You edit no file outside "Yours" to fix a link.** Write one script that rewrites every link to a moved file into the workshop
form, and one that lists every relative link in the tracked documents and whether it opens (no such check exists in the repo).
Run them on your own files. Hand both back by path, with the list of other files that still link to what you moved: the
session runs them once, after the other document helpers have landed.
The workshop has four uncommitted files that are not yours; do not touch them. You do not commit in the workshop.

### K1. The bookkeeper (Sonnet 5.5, medium)
Two runs: step 1 is a short run that lands first; step 2 follows, and nothing else writes the roadmap until it has landed.
**Yours:** `docs/roadmap*.md`, `docs/testing.md`, `docs/testing-manual.md`, `docs/testing-plan-*.md`, `docs/archive/`, `docs/audit/maintainer-decisions-locked.md`, `CHANGELOG.md`.
1. Plan 112 onto the roadmap as running (one entry, plain words). The maintainer's twelve answers as decision D151
   (read the file's tail first; take the next free number), copied from the plan's § 3, with their words at go: "Go,
   keep the 65 percent line". And the finds in the plan's run log ("Found so far"), as bugs.
2. Make room: **bring each of the six that are yours (the five roadmap files and `docs/testing.md`) as far under 80 percent
   of its limit as closed text and long notes allow.** An open entry or row always wins over the number: if a document cannot
   get there without shortening one, stop and report the size reached. (`python scripts/ratchet.py
   measure` prints them; the limits are in `scripts/ratchet.json`.) Closed entries and closed rows move word for word to the
   archive files that exist for them. Long notes of entries that are still open move word for word to the long-notes
   file that has room; if neither has, start `docs/roadmap-details-3.md` with a first line that says what it is, and link
   it where the second file is linked. No open entry is deleted, merged or shortened in meaning. **The proof:** a script
   in `.scratch/` that lists every entry title and every row name before and after, with where each one is now, and shows
   none is missing and none is in two places (an entry's line and its long note count as one place). It also records whether
   each is marked open or closed, and shows none marked open is in an archive file. **And it compares the text itself:** every
   line that was in these files before is in exactly one of them after, unchanged, apart from the lines your report lists.
3. `scripts/closed_rows_check.py` and `scripts/docs_toc.py --check` pass.

---

## Code that can start at once

**For every code brief.** Read the survey's § 3 to § 5 for your files. Comments stay as they are in your files unless the
code under them goes: the comment pass comes later. A finding is reported, not fixed.

### C-A. Unused exports, screen side (Sonnet 5.5, medium)
**Yours:** the files named in the list your task gives (made with `npx knip` at go), their tests when a test is the only user.
Not the Ask hook's file (C-C has it) and not a file another brief here names. For each name: search every tracked file,
scripts and documents included. Three outcomes: not used anywhere, delete the
thing; used only inside its own file, take the word `export` off; used only by its test, report it and leave it
(deleting a test is the session's call). Tools that find dead code are wrong in three known ways (lessons file): they
count a comment as a use, they miss `scripts/`, and they miss names built at run time.

### C-B. One button list for the three popup menus (Sonnet 5.5, high)
**Yours:** `src/features/ask/bar/MainTabAskModeMenuPopover.tsx`, `src/features/ask/bar/MainTabAttachMenuPopover.tsx`,
`src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx`, one new file beside the shared helpers, its test.
**Only the four move handlers are the same in all three.** The accent menu's rows are a different element, have no cancel
handler of their own and have an extra activate handler. The attach menu's rows can be disabled, and after a pick it does
not hand the ring back, while the ask-mode menu does. Share only what is truly the same. First a `Tests:` commit on the old
code: draw each menu in each of its states and save the markup, then call every handler of the first, a middle, the last and
a disabled row with stand-ins, and save the order of the calls and what each returns. Then share; the saved results must not
change. What any handler does must not change. If a special case makes the shared piece harder to read than the copies, stop,
keep the copies, and say so. This is D-pad code: it lands only after the second opinion has read it.

### C-C. The Ask hook (Sonnet 5.5, high)
**Yours:** `src/features/ask/flow/useBonsaiAskOrchestration.ts`, new files beside it, its tests, and
`tests/test_ask_hook_order.py` with `tests/contracts/ask-hook-order.json` (they pin the order of the hook's parts: read them
first; the order they pin does not change).
Three commits. (1) `Share:` the "clear the answer extras" lines, written eight or nine times, become one named
function; each copy is compared line by line first (the comparison goes in your report), and one that differs keeps its
difference in plain sight. (2)
`Change:` the argument `a` becomes `args`, nothing else in that commit. (3) First a `Tests:` commit on the old code that feeds the mapper each status and records which setters are called, in
order. Then `Change:` the status mapper inside
`applyBackgroundStatusToUi` becomes a plain function in its own file, with everything it reads passed in and everything it
sets returned or handed in as named setters. The recorded order must not change. If (3) cannot be done without changing when something happens, stop after (2) and say why.

### C-D. The back end's ask, first pass (Sonnet 5.5, high)
**Yours:** `py_modules/backend/ask/game_ai_request.py`, its tests.
First a `Tests:` commit that pins the exact result of each of the four early returns, or name the tests that already do.
**Only two are the same:** the "needs media library access" return and the blocked-question return. The first return spreads
`keyword_result` and must keep every key it carries; the last, in the `except`, also carries the note offer. `Share:` the two
that match; add the others only if each keeps its difference in plain sight. `Change:` `pcls` becomes
`plugin_class`. The big split of this function is a later job; leave its shape alone.

### C-E. The screenshot file into three (Sonnet 5.5, high; after C-D has landed)
**Yours:** `py_modules/backend/media/screenshot_media.py`, new files beside it, and only the import lines in the six files that
import from it (`main.py`, `ask/game_ai_request.py`, `ask/ollama_ask_service.py`, `ask/picture_guess.py`,
`media/media_desktop_rpc.py`, `media/screenshot_watch.py`) and in the 17 test files that name it.
Finding paths, capturing, and shrinking for the AI. Moving only: every function's body stays the same. Prove it with a script
you hand back: every top-level function, class and constant of the old file is in exactly one of the three files, with the same
text. Let the part that shrinks pictures keep the old file name, so the many test lines that replace that function at its old
address need no change. The old file passes nothing on under an old name. An import inside a function stays inside it. Run every
test file that names the screenshot file.

### C-F. The "Show details" chips (Sonnet 5.5, high)
**Yours:** `py_modules/backend/answer/transparency_service.py`, a new file beside it, its tests.
`build_context_chips_manifest` is 331 lines: one builder per chip, then a short function that calls them in today's
order. First a `Tests:` commit on the old code: enough snapshots that every chip the function can make appears at least once, and so
does the early exit near its top; build one by hand where the tests hold none. Save and compare as text, written without
sorting keys, because a plain comparison in Python does not see key order. Then `Change:`. Mind the counter set at its top.

### C-G. Scripts nothing calls (Sonnet 5.5, medium)
**Yours:** `scripts/`, and the documents' lines that name a moved script go in your report, not in your commits.
The maintainer's rule (call 9): keep everything `verify.py` runs; move one-off scripts that nothing calls to
`workshop:scripts/`; delete nothing. The starting list is October's "Moves to the workshop" table and its "nobody runs it"
rows ([scripts-and-tools.md](../../audit/clean-up-round-three/scripts-and-tools.md), 1.2 and 1.3), checked again today: a script
moves only if no code, hook, workflow, test, package script or other script names it and no guide tells a person to run
it. **These stay whatever the count says:** `comment_only_check.py`, `strip_ts_comments.mjs`, `check_move_commit.py`,
`move_*`, `land_lane.sh`, `keep_awake.py`, `worktree.py`, `code_line_count.py`, everything named by `.claude/agents/` or
`docs/agents/`, and `scripts/kb/` (the knowledge library's tools: list candidates, move none). A moved script's own test
moves with it; list each test name. Do not write to the workshop's list of moved files (D-L is writing it): put your rows in
your report. The two tools being built now (`test_names.py` and the landing queue) also stay.

### C-H. The models box's style file (Sonnet 5.5, medium; after C-A)
**Yours:** `src/features/models/pull-box/gamepadAndPullModels.ts`, new files beside it, every file that imports from it.
The file says itself that it holds three things with no home. Give each one: the white focus ring
(`buildGamepadFocusRingStylesheet`), the bundle a popup carries (`buildModalPortalStylesheet`), and the models table
(`buildPullModelsStylesheet` with its measures). `Move:` only. Proof beyond the usual: a script in `.scratch/` writes each
builder's whole text before and after, and they are the same to the byte.

### C-I. The tab list (Sonnet 5.5, high; after C-A)
**Yours:** `src/index.tsx`, one new file under `src/features/plugin-shell/`, the main screen's tests.
The list of tabs (`deckyTabs`, about 85 lines) moves into its own hook or function. The hand-over objects the main screen
builds for each tab stay where they are. What each `useMemo` watches may not change: list it before and after. Also goes:
the "Split note" in the file's header, which lists where things moved to and is already wrong.

### C-J. The background question block of `main.py` (Sonnet 5.5, high; after C-E)
**Yours:** `main.py`, one new module under `py_modules/backend/ask/`, its tests.
The bodies of `_run_background_request`, `start_background_game_ai`, `get_background_game_ai_status` and
`abort_background_game_ai` move into a service module that takes the plugin object. **Every method stays in `main.py` with
its name, its arguments and its docstring,** because the screen calls it by name. Which thing holds the lock, and for how
long, does not change: write down each `async with self._background_lock` block before and after. Tests that reach into the
plugin object by name keep working unchanged; if one cannot, stop and report it.

### C-K. The thousand-line question function (Sonnet 5.5, high; the last code job, after C-D and C-E; its own second opinion)
**Yours:** `py_modules/backend/ask/game_ai_request.py`, new files beside it, new tests.
`run_game_ai_request` runs one question from start to finish in about 950 lines. It becomes a short function that calls named
steps in today's order, none over about 150 lines. **What decides where a step may live:** 32 test files replace names at this
file's address, and only five: `retrieve_knowledge_context` (54 times), `should_retrieve_knowledge` (28), `logger` (7),
`summarize_kb_coverage` and `resolve_title_from_question` (a few each). A name that moves away while a test still replaces it here leaves
a test that passes and checks nothing. So: **the note search (game title, coverage, follow-up memory, retrieval) and the main
thread stay in this file;** the others may go to files beside it. The file is at 796 code lines and may not pass 800, so a step
that leaves must leave before anything is added.
The steps, as the code has them today: refuse or answer before asking (the four early returns, done by C-D); the facts of this
turn (a named story game, the chat, the follow-up block); Steam's game logs; the note search; what is handed to the AI;
power facts; the spoiler rules for this turn; the question to the AI; what is done to the answer (power suggestion taken out, the
ending cover, the risky-advice notice, the checker, the notes lines, protected names covered), in exactly that order; the record
for "Show details" and the result.
**How:** one step per commit. First a `Tests:` commit on the old code that runs at least twelve varied questions through the whole
function with a stand-in AI (each mode, with and without a game, notes found and not found, a picture, a follow-up, a cover, risky
advice, a failed answer, an error in the middle) and saves the result, the saved record, the text handed to the AI and the log
lines, in order. Every later commit must give the same four. Values that travel between steps go in one small named record per
group, not in a bag that holds everything. Two things must keep their place and their reason in words: the previous turn's text is
added to the question only after the spoiler checks have read it; and the set-aside game is worked out before anything reads the
game's id.
**Stop** if a step needs more than about eight values handed in and four handed out: leave it in the main function and say so.

---

## Tests (these start when `scripts/test_names.py` has landed)

**For every test brief.** Before you touch a file, save the counted list of test names for your files with
`python scripts/test_names.py write .scratch/before --files <your files>`; after, save it again and compare. A test that
goes, comes or is renamed is named in your report with the reason. A stand-in that differs from the shared one in any
way stays in its file. A test that cannot fail is reported, not deleted.

### T-1. One-line stand-ins that change nothing (Sonnet 5.5, medium)
**Yours:** every `src/**/*.test.tsx` whose own `vi.mock("@decky/ui", ...)` hands back exactly the shared stand-in, and a
script in `.scratch/`.
The shared stand-in is on for every test already (`src/test-harness/setup.ts`). About 72 files repeat it in one line. The
script removes a block only when its text, spaces aside, is one of the exact forms you list in your report; anything
else it prints and leaves. Then remove an import that nothing uses any more. Proof: the counted list is identical, and
every changed file passes.

### T-2. Named overrides (Sonnet 5.5, high; after T-1)
**Yours:** `src/test-harness/`, and three files that show the new helpers in use.
Three overrides are written again and again on top of the shared stand-in: the one that shows where Steam's ring is (22
files with the same five lines, ten more with those plus one), the one that hands the opened box to the test (43), and the
one that records props (7). Each becomes a named helper beside the shared stand-in, with a header that says when to use
it. `vi.mock` is lifted to the top of a file before its imports, so check that the helper works from there, and write down
the exact two or three lines a test file will use. Show it on one file of each kind. A list of every file that could
switch, by feature folder, with the ones that differ marked "keep its own", goes in your report: the next helpers work
from it.

### T-4a, b, c. The three giant back-end test files (Sonnet 5.5, medium, one helper each)
**Yours:** (a) `tests/test_knowledge_base_service.py` (3,861 lines); (b) `tests/test_ollama_service.py` (2,624); (c)
`tests/test_eval_kb_answers.py` (2,238); the new files each becomes.
Split by topic into files of about 600 lines at most, classes whole, names unchanged. Set-up repeated inside the old file
becomes one shared helper per family (`tests/<family>_support.py`), only where the copies are the same. The module part
of a test's name changes; nothing else does. `python scripts/test_names.py compare` without `--strict` must be equal, and
each new file must pass on its own and in the group. Search for the old file's name in every tracked file (documents
name it); list those places in your report.

### T-5. Tests that find screen files by a fixed folder (Sonnet 5.5, medium)
**Yours:** the back-end test files that open a screen file by a fixed `src/features/...` path. Seven at go:
`test_ask_hook_order.py`, `test_download_sites_match_backend.py`, `test_model_policy_docs.py`, `test_ollama_ask_service.py`,
`test_ollama_download_progress.py`, `test_ollama_memory_guard.py`, `test_pull_tag_shape_contract.py` (a path in a comment or a
message is not one).
They use the by-name helper the other tests use (find it in `tests/`), so a moved file does not break them. A test that
only pins the code's wording is reported under "Found", with what it would miss if it went; none is deleted.

### T-3. Merging by topic, the pilot (reviewer Sonnet 5.5 high, then Sonnet 5.5 medium applies)
**The reviewer's part, read only:** the test files for `answerBubbleNavigation` (29 today). A grouping: which files go
together, by what a person would look for; the new names; every file that cannot merge and why (another stand-in, another
mocked module, fake timers, state kept at module level). Files of about 600 lines at most. Then the same for the test
files of `MainTabChatTranscript`, `KnowledgeBaseSection`, `OllamaWhereAiRunsSection` and `PullModelsModal`, one page each.
**The applier's part:** one group per commit. A merged file keeps each old file's `describe`, with the old header's
purpose as a line above it. Proof per group: the counted names match, one assertion broken on purpose fails, and one run
with `--sequence.shuffle` passes.

---

## Who lands before whom (from the second opinion, consult 1)

1. The two tools, then K1 step 1. 2. D-K before D-C. 3. C-D before C-E, C-E before C-J. 4. C-B only after its own second
opinion. 5. D-L last of the documents; then its two scripts run once over every document. 6. K1 step 2 before anything else
writes the roadmap. 7. While C-C, C-E and C-F are open, no test helper touches their test files.

---

## Comments (phase 4; a folder's comments start when its tests and its splits have landed)

**For every comment brief.** The rules page's rule 3 is the whole job; read examples 11 to 16 of
[the wording page](112-wording-examples.md) before the first file. **Yours:** the app files (not the tests) of the folders
named. One commit per folder, `Comments:`. The counts are comment lines that name a plan, a date, a decision or a test row
at go; they show where the work is, they are not a target: a line that needs its pointer keeps it. Read each comment
**against the code under it**: a comment that is wrong today is put right, and one over code that is gone goes. Proof:
`python scripts/comment_only_check.py <base> HEAD`. Headers: a list of where things moved to goes; purpose, "Does not" and
"Gotchas" stay.

| Helper (Sonnet 5.5, medium) | Folders | History lines |
|---|---|---:|
| M-1 | `features/answer/transcript` | about 240 |
| M-2 | the rest of `features/answer` | about 250 |
| M-3 | `src/shared`, `src/types` | 289 |
| M-4 | `features/chats`, `spoilers`, `user-notes` | 191 |
| M-5 | `features/ask`, `main-tab`, `strategy`, `glossary` | 159 |
| M-6 | `features/models`, `downloads` | 138 |
| M-7 | `features/ai-connection`, `knowledge-library`, `search-tab` | 172 |
| M-8 | `features/plugin-shell`, `folded-tabs`, `src/styles`, `src/index.tsx` | 212 |
| M-9 | `features/preset-carousel`, `settings`, `about`, `developer`, `permissions`, `media`, `characters`, `voice`, `power` | 227 |
| M-10 | `backend/knowledge` | 248 |
| M-11 | `backend/ask`, `prompts` | 194 |
| M-12 | `backend/ollama`, `answer`, `voice`, `main.py` | 151 |
| M-13 | `backend/chats`, `spoilers`, `settings`, `strategy`, and every package not named above | about 150 |

---

## Phase 5: each setting written once (Sonnet 5.5, high, after everything above is landed and green)

**The design (the session's).** One list, `settings/settings-list.json`, holds one entry per **plain** setting: its saved name,
its kind (`switch`, `choice`, `number`, `text`), its default, its choices or its limits, and one sentence of why. The screen's name
is made from the saved one by the rule `usePluginSettings.readBack.test.ts` already uses. A script, `scripts/settings_list.py`, writes
three saved files from it, each with a first line that says it is written by a script:

1. the back end's table of plain rules, which `settings_service.py` imports in place of `_SIMPLE_FIELDS`;
2. the screen's one file: the plain part of both types, of `SIMPLE_FIELDS`, of the save translation and of
   `SETTINGS_FIELD_BACKEND_KEY`, which the four files that hold them today take in and add their own rows to;
3. `tests/contracts/settings-defaults.json`, plain settings from the list, the others from a short hand-written part of the list.

`--check` fails when a saved file is not what the list makes; the quick check runs it. Nothing reads the list while the plugin runs.

**What stays written by hand, on purpose:** every setting with a rule of its own (a move from an old name, two values that depend on
each other, permissions, the model order lists); the hostile-input file and the read-back test's `NON_DEFAULT` table, because they are
the outside check on the list; the control on its tab. Where the two languages differ today (the two waiting times, permissions),
**neither side changes**: those settings are not plain.

**A new plain switch is then written in:** the list, its control on the tab, the read-back test's row, and, only when another tab or
the back end reads it, that one place. The two silent places: `--check` covers the hand-over of a value that reaches a tab through a
signal; a hostile case becomes required for every setting whose kind is not a plain switch.

**Proof:** the settings tests on both sides, unchanged; a script that loads, cleans and saves about 200 made-up settings files
(empty, old, broken, every value at its edges) through the old and the new code on both sides and gets the same bytes; the Deck's
block 2. It is built in three landings: the back end, the screen, the defaults file with the check.
