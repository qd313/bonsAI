# Plan 112 — the briefs, wave one

Written at go, 2026-12-19, by the one running [plan 112](../112-clean-up-round-four.md). Every helper first reads
[the rules page](112-helper-rules.md) and rules 1 to 11 of [clean-up-helpers.md](../../agents/clean-up-helpers.md), then
its own brief here, and nothing it does not need. Facts come from [the survey](112-survey.md): line numbers there are
from five days before, so **find every place by its words, not by its line number**.

## What every brief carries

- Your copy's path and the commit it was cut from are in your task. First act: confirm it (clean-up-helpers rule 1).
- Nothing a player sees or presses changes. You install nothing, run only light checks, and end every test run you start.
- You edit only the files under "Yours". Anything else that needs a change goes in your report.
- Scratch files go in your copy's `.scratch/`. Text that leaves a document for the workshop is written as ONE new file at
  the path your brief names under `C:\Users\still\Documents\bonsAI-workshop\`. You do not commit there; the session does.
- Commit titles start with the kind of change (rules page, rule 2). Commits end with the `Co-Authored-By:` line of the
  model you run on.
- A document helper saves its fact list as `.scratch/facts-<document>.md` in its copy (rules page, rule 4) and says so.

## One home for every rule that is now said twice

| Rule | Its one home | What the others keep |
|---|---|---|
| Plain language to the maintainer; the drawing rule | `AGENTS.md` | `CLAUDE.md` and the hook: their one line, because the hook repeats it by machine |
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
to reach it.

### D-A. The D-pad guide (Sonnet 5.5, high)
**Yours:** `docs/focus-graph.md`; new `workshop:archive/focus-graph-history-2026-12.md`.
2,143 lines, about two thirds of it what the tests already check or how it came to be. The new shape: (1) a rules sheet,
every rule with one sentence of why; (2) the four worked examples kept in full (the "From the notes" block, the Text size
row, the Story spoilers tier row, the two-button confirm box), corrected where the code moved on; (3) where the ring
starts when the plugin opens; (4) one line per control: its stops in order, the file that owns them, **and the test
that pins them** (open the test and confirm it does); a control no test pins keeps its full description and is listed in
your report. The old text goes to the workshop file word for word. Keep the three headings AGENTS.md links to
("Where the ring starts when the plugin opens", "Three controls from plan 62", "The AI models box's Filters column"),
or list the links. Plan 111 changed four places last week (the opened cover's "tap to hide" line, Down when the page has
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
396 lines, at its size limit of 26 KB. Use the home table above: keep the rule, link the rest. Correct what the survey's
"Builder guides" table lists for it. Name the two slider builder functions and the two gamepad-aware helpers, with their
files. Re-measure the count of files that call Steam's transfer directly, or say it without a number. Say the five hooks
exist (one line each), so other tools learn that a push is refused. The maintainer's decision of 14 December: the Haiku
helper for mechanical one-star fixes and the second-opinion helper are **adopted**, so the word "trial" goes. Models: Fable
5.2 and Haiku 5.5 where it says Fable 5.1 and Haiku 4.5. **Keep word for word** the paragraph that starts "Note from
maintainer". Add one line to "Conventions" for the comment rule (a comment says what the code does now and why; no plan
numbers, dates or row names; details in code-clarity.md). Must end under 20.5 KB, because the limit is meant to have room
again; if a rule would have to go to reach that, stop and say which. About 300 lines.

### D-D. Troubleshooting (Sonnet 5.5, high)
**Yours:** `docs/troubleshooting.md`; new `workshop:archive/troubleshooting-history-2026-12.md` for builder stories.
For players first. The survey's "Player guides" table lists about twelve wrong passages; look for more as you go, reading
the screen's real words in `src/`. The plugin never changes the power limit; it suggests. Builder material (the plugin's
own development, the debug tunnel) moves to a short section at the end or to the development guide: if it belongs in the
development guide, put the text in your report for that helper. Keep the four headings the survey's link list names. The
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
the advisor (adopted). Models as in D-C: the advisor's file names `claude-fable-5-1`; the maintainer's pick is Fable 5.2, and the exact
name is `claude-fable-5-2`. The bookkeeper is Sonnet 5.5 medium everywhere. `clean-up-helpers.md` and the five
`cleanup-*` files stay until this plan ends: correct nothing in them but broken links. The runbook keeps its shape, its
rules lose their stories (the story stays in the lessons file or plan it came from).
Run the hooks' own tests and start each changed hook once by hand with a sample input.

### D-L. History out (Sonnet 5.5, medium)
**Yours:** `docs/planning/` (not 33, 86, 112, 111 or `spoiler-constitution.md`, and no `112-*` or `111-*` asset), `docs/demos/`,
the five loose files in `docs/audit/` the inventory names, the source comments that name a moved file (listed below),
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
moves). Links in `docs/archive/` and the decisions file: repoint them with a script you keep in `.scratch/`, and prove with
the link check that no link that worked before is broken after.
The workshop has four uncommitted files that are not yours; do not touch them. You do not commit in the workshop.

### K1. The bookkeeper (Sonnet 5.5, medium)
**Yours:** `docs/roadmap*.md`, `docs/testing*.md`, `docs/archive/`, `docs/audit/maintainer-decisions-locked.md`, `CHANGELOG.md`.
1. Plan 112 onto the roadmap as running (one entry, plain words). The maintainer's twelve answers as decision D151
   (read the file's tail first; take the next free number), copied from the plan's § 3, with their words at go: "Go,
   keep the 65 percent line".
2. Make room: **every one of the seven size-limited documents ends under 80 percent of its limit** (`python scripts/ratchet.py
   measure` prints them; the limits are in `scripts/ratchet.json`). Closed entries and closed rows move word for word to the
   archive files that exist for them. Long notes of entries that are still open move word for word to the long-notes
   file that has room; if neither has, start `docs/roadmap-details-3.md` with a first line that says what it is, and link
   it where the second file is linked. No open entry is deleted, merged or shortened in meaning. **The proof:** a script
   in `.scratch/` that lists every entry title and every row name before and after, with where each one is now, and shows
   none is missing and none is in two places.
3. `scripts/closed_rows_check.py` and `scripts/docs_toc.py --check` pass.

---

## Code that can start at once

**For every code brief.** Read the survey's § 3 to § 5 for your files. Comments stay as they are in your files unless the
code under them goes: the comment pass comes later. A finding is reported, not fixed.

### C-A. Unused exports, screen side (Sonnet 5.5, medium)
**Yours:** the files named in the list your task gives (made with `npx knip` at go), their tests when a test is the only user.
For each name: search every tracked file, scripts and documents included. Three outcomes: not used anywhere, delete the
thing; used only inside its own file, take the word `export` off; used only by its test, report it and leave it
(deleting a test is the session's call). Tools that find dead code are wrong in three known ways (lessons file): they
count a comment as a use, they miss `scripts/`, and they miss names built at run time.

### C-B. One button list for the three popup menus (Sonnet 5.5, high)
**Yours:** `src/features/ask/bar/MainTabAskModeMenuPopover.tsx`, `src/features/ask/bar/MainTabAttachMenuPopover.tsx`,
`src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx`, one new file beside the shared helpers, its test.
About 58 lines are written three times. **The page they draw must be the same to the last attribute, and so must every
handler.** First write a test that draws each menu in each of its states and saves the markup and the list of handlers per
button, on the old code; then share; the saved results must not change. If one menu needs a special case that makes the
shared piece harder to read than the copies, stop, keep the copies, and say so. You may not change any move handler.

### C-C. The Ask hook (Sonnet 5.5, high)
**Yours:** `src/features/ask/flow/useBonsaiAskOrchestration.ts`, new files beside it, its tests.
Three commits. (1) `Share:` the "clear the answer extras" lines, written eight or nine times, become one named
function; each copy is compared line by line first, and one that differs keeps its difference in plain sight. (2)
`Change:` the argument `a` becomes `args`, nothing else in that commit. (3) `Move:` the status mapper inside
`applyBackgroundStatusToUi` becomes a plain function in its own file, with everything it reads passed in and everything it
sets returned or handed in as named setters. The order of the state changes must not move: write down the order before
and after. If (3) cannot be done without changing when something happens, stop after (2) and say why.

### C-D. The back end's ask, first pass (Sonnet 5.5, high)
**Yours:** `py_modules/backend/ask/game_ai_request.py`, its tests.
Two commits. `Share:` the sixteen-line early return, written four times, becomes one function. `Change:` `pcls` becomes
`plugin_class`. The big split of this function is a later job; leave its shape alone.

### C-E. The screenshot file into three (Sonnet 5.5, high)
**Yours:** `py_modules/backend/media/screenshot_media.py`, new files beside it, every file that imports from it, their tests.
Finding paths, capturing, and shrinking for the AI. Moving only: every function's body stays the same. `main.py`
imports from it: change only those import lines there.

### C-F. The "Show details" chips (Sonnet 5.5, high)
**Yours:** `py_modules/backend/answer/transparency_service.py`, a new file beside it, its tests.
`build_context_chips_manifest` is 331 lines: one builder per chip, then a short function that calls them in today's
order. First save the manifest it makes for at least twenty varied snapshots taken from the tests, on the old code; the
new code must give the same ones, key order included.

### C-G. Scripts nothing calls (Sonnet 5.5, medium)
**Yours:** `scripts/`, and the documents' lines that name a moved script go in your report, not in your commits.
The maintainer's rule (call 9): keep everything `verify.py` runs; move one-off scripts that nothing calls to
`workshop:scripts/`; delete nothing. The starting list is October's "Moves to the workshop" table and its "nobody runs it"
rows ([scripts-and-tools.md](../../audit/clean-up-round-three/scripts-and-tools.md), 1.2 and 1.3), checked again today: a script
moves only if no code, hook, workflow, test, package script or other script names it and no guide tells a person to run
it. **These stay whatever the count says:** `comment_only_check.py`, `strip_ts_comments.mjs`, `check_move_commit.py`,
`move_*`, `land_lane.sh`, `keep_awake.py`, `worktree.py`, `code_line_count.py`, everything named by `.claude/agents/` or
`docs/agents/`, and `scripts/kb/` (the knowledge library's tools: list candidates, move none). A moved script's own test
moves with it; list each test name.
