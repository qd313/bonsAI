# 86 — Clean-up round three: a smaller repo, simpler wiring, a folder per feature

Written 2026-10-10 by the planning session, after a survey of the whole repo and four rounds of questions with the
maintainer. The plan is written so it can wait: on the day it starts, step 0 checks it against the code as it is then
(§ 5).

**Status:** STARTED 2026-10-16 with steps 0 and 1 (one Opus chat). The freshness check found only small changes (§ 5,
"Freshness check, 2026-10-16"); the maintainer's go-day calls are 13 to 16 in § 4. Step 2 (read every file) finished the
same day, and the maintainer approved its cut lists and folder map (D133). Step 3 (remove five features) DONE 2026-10-17.
Step 4 (a folder per feature) DONE 2026-10-17 (tip `a1b00906`, Deck check running). Step 5 (merge the tests) is next.
Progress is in § 12.

**When it starts (the maintainer's call, 2026-10-11):** after [plan 89](../../../bonsAI-workshop/planning/89-bugs-to-zero-and-verify-sweep.md) has
finished, and after [plan 92](../../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md) has built plans 90 and 91. Never alongside
another session.

**Written against:** `experimental` at `efecab1` (2026-10-10). Every number below was measured on that commit.

Read first: [CLAUDE.md](../../CLAUDE.md); [AGENTS.md](../../AGENTS.md), the focus-graph section and "Which model does
which work"; [docs/lessons-learned.md](../lessons-learned.md); the last clean-up's
[postmortem](../../../bonsAI-workshop/audit/refactor-round-two/postmortem.md) and [ledger](../../../bonsAI-workshop/audit/refactor-round-two/ledger.md); and the
Haiku trial's results, [plan 83](../../../bonsAI-workshop/planning/83-haiku-5-5-trial.md) § 8 and § 10.

**One sentence:** cut the repo from 3,638 files and 289 MB to about 1,200 files and 25 MB, remove five features the
maintainer chose, move the glossary words into the knowledge library, give every feature its own folder, merge the
test files, and untangle the three knots that make the plugin hard to change, while every other part of the plugin
stays exactly as a player knows it.

---

## 1. Why (plain language)

The plugin works well. Working **on** it has become the problem:

- **The repo is mostly not the plugin.** Of 3,638 files, about 1,900 are test screenshots, logs and recordings. They
  grow every session: from about 220 MB to about 250 MB in the three days of plans 83 to 85.
- **Finding things is slow.** The screen code is sorted by kind, not by feature: one folder holds 217 files (helpers
  and their tests), another 205 (screen parts and their tests). Everything about one feature is spread across them.
- **Three knots make every change cost more than it should.** A new setting is still written out by hand in about eight
  places across two languages. Eight separate helpers each keep their own list of places the D-pad can stop. The main
  screen hands 214 separate things down to its tabs.
- **Some features cost upkeep and give little back** (§ 2).
- **The paperwork grows back.** The testing document was cut to 114 KB in the last clean-up; it is 163 KB now.

## 2. What a player notices

Only the removed features, and one change to the glossary:

- **Gone: the Steam ban lookup**, its Ask-box command and the Steam key field. It needed another player's 17-digit
  Steam number, which is hard to get in a game; Steam's own profile page already shows any ban; it needed a developer
  key, which the Developer tab showed in plain text.
- **Gone: read aloud**, the speaker under answers. It used the Deck's basic built-in voice. If the Steam Frame work
  needs a voice, it starts fresh with a better one.
- **Gone: UI scale**, the section on the Settings tab. Everyone gets the normal handheld size, which is what "Auto"
  already picked for everyone. This also closes the roadmap bug "the UI scale section says UI scale twice".
- **Gone, and nobody will see it: the weekly model-list refresh.** The online file it downloaded has been empty since
  2026-06-15. Model descriptions now change only with a plugin update.
- **Changed: the glossary chips come from the knowledge library** instead of being built in, so they show only for
  people who downloaded the library. The words stay the same two ("kiting" and "overclock", for Deep Rock Galactic:
  Survivor). More words and more games can come later as library work, with no plugin update.
- **Gone, for developers only: the in-panel preview test tool**, shelved because it never got past its loading
  screen. A copy goes to the workshop repo, and an issue in the Deck tool's repo describes it.

Every other screen, setting and D-pad route stays as it is.

## 3. What the maintainer and future sessions notice

| | Today | Expected after | Mainly by |
|---|---|---|---|
| Files in the repo | 3,638 | about 1,100 to 1,300 | the workshop repo |
| Size of the files | 289 MB | about 20 to 25 MB | screenshots and recordings to the workshop |
| Download size of the repo | 250 MB and more | about 15 to 25 MB | the fresh history, the last step |
| Plugin code | about 110,000 lines | about 101,000 to 104,000 | the removals and the untangling |
| Tests | about 107,000 lines | about 87,000 to 93,000 | one shared test setup, merged files, removed features' tests |
| Tools in this repo | about 29,000 lines | about 18,000 to 22,000 | old one-offs to the workshop, clean-up-only checkers retired |
| Documents in this repo | about 107,000 lines | about 15,000 to 20,000 | finished plans, audits and the archive to the workshop |
| Places a new setting is written | about 8, by hand | 2 or 3 | one list of settings |
| Helpers tracking D-pad stops | 8 | 1 | one shared helper |
| Things the main screen hands to its tabs | 214 | a small fraction (goal set in step 2) | shared state the tabs read directly |
| Screen folders | by kind, up to 217 files each | one per feature | scripted moves |

**Said plainly: the plugin's own code shrinks only about 5 to 10%.** The explanations in the code stay (about 3 in
10 lines, the maintainer's call) and most features stay. The gain is everything around the code, and how much easier
the code is to change.

## 4. The maintainer's calls (2026-10-10)

1. The explanations in the code stay as they are.
2. Remove the Steam ban lookup, the weekly model-list refresh, read aloud, UI scale and the in-panel preview tool.
3. Move the glossary words into the knowledge library. It saves little code, but that is where they belong.
4. Keep AI characters.
5. A private workshop repo for everything that is history rather than the plugin (step 1). The roadmap and the
   testing documents stay with the plugin.
6. A fresh start for the repo's saved history at the very end, in this same repo, so its address, stars, issues
   and releases stay; the old history goes to a private archive repo first.
7. From the "outside the box" list: the workshop repo, the fresh history, no more tool-made maps saved in the repo,
   each setting written once, fewer rule-checking scripts. Not chosen: moving the roadmap to GitHub Issues; hiding a
   feature for one release before deleting it.
8. A folder per feature; merge the test files; untangle the middle.
9. While this plan runs: no new features and no other sessions on the branch.
10. Many more helpers at once than today's caps allow (§ 7).
11. The next release happens in its own session. The README's broken install link is on the roadmap for later.
12. Accepted defaults: the five-star "show who you're playing against" idea moves to the shelved list; the glossary
    move carries today's two words only.

**The go-day calls (2026-10-16, before step 0; [D132](../audit/maintainer-decisions-locked.md)):**

13. **The Steam ban lookup is removed completely** in step 3, as call 2 says. The plan 93 report's answer of the same
    morning ("hide it for now, the code stays") is replaced by this; the hiding was never built.
14. **The two Hollow Knight wording swaps are saved for later**, as patch files in the workshop (step 0 item 3).
15. **The session creates the workshop repo:** private, named `bonsAI-workshop`, under the maintainer's GitHub account,
    kept in a folder next to this repo.
16. **Push both repos at the end of steps 0 and 1**, once every check passes. The push guard stays on for the session,
    so the session hands the maintainer the push commands.

**One change the planning session made after call 5:** the knowledge-library build tools stay in this repo, in their
own folder, instead of moving to the workshop. They share code with the plugin's back end (the library's layout, and
how text is prepared for search), so splitting them across two repos would make every library change a two-repo
change. Their research results and big output files still move.

## 5. Keeping the plan fresh while it waits

- **The plan holds decisions and rules, not file lists.** The exact lists are made in step 2, on the day, so they
  always match the code.
- **It records the commit it was written against:** `efecab1`.
- **Step 0 starts with a freshness check.** A short script lists the commits since `efecab1` and what each one touched
  in the areas this plan changes: the five removals, the glossary, the eight D-pad helpers, the settings plumbing, the
  main screen, and any new code that uses something being removed. It re-measures the numbers in § 3.
  - **Nothing important changed:** carry on.
  - **Small changes:** update this plan in the same commit, then carry on.
  - **A big change**, such as a new feature built on UI scale or read aloud, or a ninth D-pad helper: stop and ask
    the maintainer.
- **A rough guide:** after two weeks of normal work, expect the check to need about an hour of updating. After a
  month, expect to redo part of step 2.
- **Known changes since `efecab1`, from plan 89 (the bug night of 2026-10-11), so step 0 does not have to find them:**
  - **Text size now scales every word on every tab** through one number on the plugin's root (the maintainer's pick,
    option B). Step 3's UI-scale removal must keep that number: a scaled size becomes a plain number **times the text
    scale**, not a plain number. (**Corrected by step 2:** that holds for letter sizes only. Box sizes were never
    multiplied by the text scale, so they become plain numbers; see the UI scale cut list.) The sentence in § 2
    saying the UI-scale removal closes the "UI scale twice" bug is stale: that bug closes in plan 89.
  - **The Settings, Ollama, Permissions, Developer and About tabs scroll differently under the D-pad** (the scroll
    helper and its plan changed; focus work). Step 6b's measurements start from the new behaviour.
  - **The Deck's AI may leave memory sooner while a game runs** (a back-end rule, possibly one new setting), so 6a's
    count of settings may be one higher.
  - **About 30 to 50 new evidence files** and one re-recorded saved walk, all of which move to the workshop in step 1.
  - Changes to the test rig's own project do not touch this repo.
- **Known changes coming from plan 91 (the denser tabs, planned 2026-10-12, built under plan 92 after plan 89):**
  the Ollama, Settings and Developer tabs fold each section to one line, keep several sections open at once, show the
  ringed setting's longer text in a strip at the bottom of the panel, and gain a floating open-all button; the About
  tab becomes one line per row with its links beside a smaller QR code; Permissions is untouched. Step 3's UI-scale
  removal and step 6b's measurements must be re-checked against that layout before this plan starts: the UI scale
  section will sit inside a folded section, and every row's longer text will live in a data attribute the strip reads,
  not under the row. Plan 91 § 7 says the same from its side.
  - **Update 2026-10-12 (plan 92 bookkeeping):** plan 91's denser tabs have started. The Ollama tab is already folded (plan 92, `5377006b` to `5ea2a26b`) and the About tab is rebuilt (`5d67f9d9`); the Settings tab (and Developer) will change on a second night. Plan 86's Settings-tab steps need a re-check against that layout before it starts.
  - Expected cost of the freshness check after plan 89: about an hour, mostly in step 3's UI-scale brief. The plan is
    not stale.

### Freshness check, 2026-10-16 (step 0 item 1)

Run on `experimental` at `adddc2a7`: 329 commits since `efecab1`, from plans 87 to 93. **Verdict: small changes only;
carry on.** No new D-pad helper (still the eight in § 11), and no new feature built on a removal.

- **UI scale:** its sizes are now used in 36 files (253 uses), up from 32 (215). The four new files are the Search
  tab's back line and styles, the notes' styles, and the Text size test. The Settings and Developer tabs are folded
  (plan 91, built by plan 92), so the UI scale section sits inside a folded section with its longer text in the strip.
  Step 3's brief starts from that layout and from Text size's one number on the root.
- **Read aloud:** one new code file mentions it (the chat-slot back-end calls), plus a voice test. Voice input changed
  under plan 88 (one full read at Stop), in code read aloud shares; step 3's split starts from that.
- **The ban lookup and its key:** seven new code files name them, all from the folded Developer tab and the local
  command handlers.
- **The weekly refresh:** the models box's Refresh button is already gone (`9679d7d7`); the on-open catalog call stays.
  Step 3 keeps that call and the installed-models part, as planned.
- **The glossary:** untouched since `efecab1`.
- **Settings plumbing:** touched by 9 commits; the main screen by 10. Both are re-listed in step 2 anyway.
- **The numbers in § 3, measured again:**

| | On `efecab1` | On `adddc2a7` |
|---|---|---|
| Files in the repo | 3,638 | 4,332 |
| Size of the files | 289 MB | 358 MB |
| Test evidence | 1,890 files, 248 MB | 2,263 files, 312 MB |
| Pictures and recordings | 380, 252.5 MB | 489, 303.6 MB |
| Screen code / back end (lines, no tests) | 71,673 / 38,334 | 83,012 / 40,603 |
| Screen tests / back-end tests (lines) | 63,744 / 43,593 | 78,574 / 48,142 |
| Scripts | 100 files, 27,172 lines | 104 files, 27,292 lines |
| The saved history on disk | — | 462 MB |

  What this means for § 3's "expected after": the plugin's own code grew about 13,600 lines (mostly the Search tab,
  notes and the denser tabs), so after the removals expect about 113,000 to 117,000 lines, not 101,000 to 104,000. The
  repo's size after step 1 is nearer 25 to 35 MB than 20 to 25: the README's pictures alone are 11.6 MB. Step 1 measures
  it again once the moves are done.
- **Also found:** this plan's own change of 2026-10-11 (step 0 item 3, the start order) sat unmerged on the readiness
  chat's branch; it landed first, as `b7748b37`. Besides the 13 old copies, 48 copies from plans 92 and 93 sit on the PC;
  every commit in them is on `experimental` by title, and the one uncommitted edit (a tidy-up in the Search tab's calls)
  had already landed the same way.

## 6. The steps

Every step ends with all checks green, its commits, and the technical summary the maintainer asked for in AGENTS.md:
the changed files, how it works, what came up, and what the maintainer could have done differently. Every step that
changes what a player sees ends with a Deck block. Moving code and changing code never share a commit.

### Step 0 — Get ready (one session, together with step 1)

1. The freshness check (§ 5).
2. The freeze starts: no other sessions, no new features.
3. **Land the work left in the thirteen old helper copies** (the maintainer's call, 2026-10-11; the
   [roadmap entry](../archive/roadmap-details-closed.md#merge-the-unlanded-work-left-in-thirteen-old-helper-copies-into-experimental)
   lists each copy and its commits). It goes here, before the starting point is saved and before anything moves: once
   steps 1 and 4 have moved files, this work gets much harder to merge.
   - **Check each copy against `experimental` first.** The list matched commits by title, so some work may already be
     in under another title, and plans 89 and 92 will have changed some of the same code since. Drop what has landed or
     no longer fits, and write down which and why. Work that touches the five removals, the glossary, the D-pad
     helpers, the settings plumbing or the main screen is weighed the way the freshness check weighs a commit.
   - **Land the rest one copy at a time**, every check green after each. This is changing code, so it never shares a
     commit with a move.
   - **The new knowledge-library notes** (five games, the Skyrim notes and the fact-check fixes) reach players only with
     a library release, so they ride along with step 3's rebuild and point release.
   - **The two Hollow Knight wording swaps** are marked by their own commits as waiting for the maintainer's pick: ask.
     If the answer is still "wait", save them as patch files in the workshop in step 1, so step 8's fresh history
     cannot lose them.
   - **The two loose files** (a one-off script and a research note) go to the workshop with step 1.
   - **Then delete the copies** the junction-safe way in
     [lessons learned § 1](../lessons-learned.md#1-before-you-start), counting the shared
     packages folder before and after. The copy helper's own prune command will not offer them, because it only
     recognises work merged under its original commit.
   - The bookkeeper closes the roadmap entry, naming the commits that landed and the ones dropped.
4. Save the starting point, to compare against later: every test's name and the count, coverage on both sides, the
   size of the built plugin, the list of back-end methods the screen can call, and the § 3 numbers.
5. **Stop saving tool-made maps in the repo.** The architecture maps and the code map are rewritten on every commit
   today, so helpers working side by side clash over them. Build them when needed instead: the tool server builds its
   maps when it starts, and a script makes the code map on request. The commit hook drops those steps. While here: the
   hook files are stored without the "runnable" mark, so on Linux and Mac they never run at all.
6. **Tools for moving files:** one command that moves a screen file and fixes every import and every explanation that
   names it, and the same for back-end files; plus a "nothing changed by accident" check for every move commit.
7. **Helper files for this plan** (§ 7), and this plan's helper caps written into AGENTS.md for its duration.
8. **Fix the usage guard first.** It counts every token the same, whatever the model, so a big Haiku read-through
   would stop new helpers early. Weigh tokens by model.

### Step 1 — The workshop repo (same session as step 0)

1. The maintainer creates a private workshop repo, or tells the session to create it.
2. **Moves there:** the test screenshots, logs and recordings; the saved Deck walks; the archive of finished
   documents; finished plans and their pictures; finished audits; finished design hand-offs; research results; old
   one-off scripts and Deck probes; the SteamVR bench scripts; the model bake-off data.
3. **Stays:** the plugin and its tests; the build, release and Deck tools; the knowledge-library tools in their own
   folder; the README's pictures; and the living documents. Those are the user guide, troubleshooting, the development
   guide, the design rules, the focus graph, lessons learned, the roadmap and testing documents, AGENTS.md, CLAUDE.md,
   the changelog and any open plan.
4. A script rewrites every reference to a moved file so it points into the workshop. The roadmap and testing documents
   cite evidence by name with a "workshop:" label.
5. Everything that writes evidence (the Deck helper's runbook, the capture and recording scripts, the bookkeeper's
   rules) writes into the workshop from now on. One setting says where the workshop sits on disk.
6. Check: every link in the remaining documents resolves, and every check is green.

### Step 2 — Read every file (one session; reading only, nothing changes)

1. **A script goes first, with no AI:** for every code file, its size, how much of it is explanation, who imports it,
   what it imports, its tests, which features it mentions, and when it last changed.
2. **About 75 Haiku readers, 20 to 30 at a time,** each given 10 to 20 named files. For each file: what it is for,
   which feature it belongs to, who uses it (checked against the script's list), anything unused or written twice, and
   which new folder it belongs in.
3. **Spot checks:** the one running the session checks about one answer in ten against the code, and logs every miss.
4. **Five to eight Sonnet reviewers, one per area,** turn the answers into:
   - the exact list of what each removal deletes, in every file it touches;
   - the glossary move: what goes into the library and what changes in the plugin;
   - the new folder map, file by file;
   - the groups of test files to merge, and the tests that check the code's text instead of what it does;
   - the untangling targets: every place a setting is written, every D-pad helper and who uses it, every hand-down
     from the main screen;
   - which scripts stay, move or retire.
5. **Stop and ask the maintainer:** approve the cut list and the folder map before anything is deleted or moved.

### Step 3 — Remove five features, move the glossary words (one session and a Deck block)

1. **One Sonnet helper per removal,** each with its exact list from step 2:
   - the ban lookup and its Steam key setting;
   - the weekly refresh, keeping the part that learns which models are installed and how big they are;
   - read aloud, with voice input still working (they share code, which is split with care);
   - UI scale, where every scaled size becomes a plain number;
   - the preview tool.
2. **The glossary:** the library learns a "glossary" kind of entry; the two words move into the library's source data;
   the plugin reads the running game's words from the library; the code loses its one-game names. The library is
   rebuilt, and the maintainer publishes it as a point release.
3. **Shared files** (the settings lists, the main screen, the back end's front door, the Developer and Permissions
   tabs, the AI's instructions) are touched by several helpers. Their work lands one at a time, and each later helper
   puts its change on top of what already landed.
4. The preview tool's copy goes to the workshop. An issue in the Deck tool's repo describes it, opened with the
   maintainer's OK at the time.
5. **Paperwork, by the bookkeeper:** the roadmap, including the five-star idea moving to the shelved list and a new
   library entry for glossary words for every game; the changelog; the testing rows; the README's feature list.
6. **Deck block:**
   - the Settings, Permissions and Developer tabs;
   - voice input from start to finish;
   - the models box;
   - a Deep Rock Galactic: Survivor answer with a glossary word, with and without the library downloaded;
   - the answer's D-pad walk;
   - the free-play sweep.

### Step 4 — A folder per feature (one session and a short Deck check)

- The folder map from step 2, applied one area per commit with the move tool. Tests move with their code. The back
  end's services folder, 108 files in one place today, splits into a few packages. The entry files Decky needs stay
  where they are.
- After each commit: types, every test, the built plugin, the list of back-end methods, and no explanation naming a
  file that has moved.
- **Short Deck check:** every tab opens, one question is answered, the free-play sweep.

### Step 5 — Merge the tests (one session; no Deck block)

- **One shared test setup for the screen side.** The same stand-ins for Decky's screen parts are written out in 124
  test files today.
- **Merge the many small test files** for each screen part into a few, by topic. The chat transcript alone has 34, and
  the answer's D-pad helper 24.
- **Shared stand-ins for the back-end tests,** where the same setup is written out again and again.
- **Tests that check the code's text instead of what it does** become behaviour tests where they can.
- **Proof:** the list of test names before and after matches, except removals listed by name; coverage does not drop.

### Step 6 — Untangle the middle (three sessions, each with a Deck block)

The riskiest step, so it comes last. The safe wins land first.

- **6a — each setting written once.** One list describes every setting: its name, kind, default, rule and tab. A
  script makes the Python table, the screen table, the two shared check files and the plumbing from it. A new setting
  then means one line in the list plus its control on screen. The test that saves every setting and loads it again
  guards it. Deck block: every setting on every tab survives a close and reopen, and a fresh install shows the defaults.
- **6b — one D-pad helper instead of eight.** One shared helper knows every kind of stop; each of the eight becomes a
  thin use of it, then disappears. Opus does this itself, with Deck measurements in hand, as AGENTS.md requires for
  focus work. Deck block: every documented D-pad walk, and the free-play sweep.
- **6c — the main screen hands down less.** The tabs read shared state directly instead of receiving 214 separate
  things. Deck block: every tab, and the free-play sweep.
- **Stop and ask the maintainer before 6b:** stopping after 6a is a fair choice if the earlier Deck blocks say so.

### Step 7 — Documents and handover (one session)

- AGENTS.md, CLAUDE.md, the development guide and the documents index updated for the new folders and rules. The
  helper caps go back to normal or stay; the maintainer's call.
- **Rule-checking scripts.** Keep the ones that catch real mistakes: the D-pad pattern check, the header check, the
  closed-rows check, the contents-list check, and the gate itself. Retire the ones that only served clean-ups: the
  size ratchet and growth limit, the old map and seam counters, the comment strippers. **Stop and ask the maintainer**
  before retiring any.
- The plain-words guide to how the plan went into the code, which the maintainer asked for in AGENTS.md.

### Step 8 — The fresh history (after the next release; stop and ask the maintainer first)

1. Scan the whole old history for secrets. Anything real gets changed at its source first.
2. Copy the whole old history, every branch and tag, to a private archive repo.
3. Restart this repo from one commit holding the current files, on both main and experimental.
4. **Releases.** The old release tags point at the old history, and their source downloads still contain the file
   removed on 2026-10-10. Remove the old plugin releases, keeping their zips and notes in the archive. Re-make the
   knowledge library's release under the same name, so the plugin's download addresses keep working. Check the README's
   install link.
5. **Honest limits:** GitHub can keep old commits reachable for a while (its support can purge them), and anyone who
   copied the repo before keeps the old history. Every copy on the maintainer's PC, old helper copies included, has to
   be cloned fresh.

## 7. Who does what: models, effort, and how many at once

Based on the maintainer's own trials: Sonnet 5.5 in [plan 75](../../../bonsAI-workshop/planning/75-sonnet-5-5-trial.md), and Haiku 5.5 in
[plan 83](../../../bonsAI-workshop/planning/83-haiku-5-5-trial.md), which ran 20 helpers at once.

| Work | Model and effort | At once | Why |
|---|---|---|---|
| Running the session: briefs, reviews, landing, the D-pad merge, the settings design | Opus 5.5, extra-high | 1 | Plans and lands. Max effort bought nothing measurable over extra-high |
| Reports to the maintainer | Opus 5.5, medium | — | Explanations |
| Reading files and reporting facts (step 2) | Haiku 5.5, high | 20 to 30, about 75 in all | Cheap, and the answers can be checked. Plan 83 named this as Haiku's next job |
| First look at a helper's finished work: what changed, did the checks pass | Haiku 5.5, high, on trial | 1 per landing | Plan 83 § 10. Opus still decides |
| Mechanical moves and deletions that a script checks afterwards | Haiku 5.5 high on trial, or Sonnet 5.5 medium | up to 15 | Haiku high won the mechanical job in plan 83 |
| Removing a feature, merging tests, anything with a choice in it | Sonnet 5.5, high | up to 10 | Best all-round in both trials |
| Area reviewers in step 2 | Sonnet 5.5, high | 5 to 8 | Judgment |
| Bookkeeping: roadmap, testing documents, changelog | the bookkeeper, Sonnet 5.5 medium | 1 | Won the paperwork job; Haiku lost sentences there |
| Deck checks | the Deck helper, Sonnet 5.5 medium | 1 | Never Haiku |

Rules that go with it:

- **For this plan only, the helper caps rise** (the maintainer's call): up to 30 at once when they only read, up to 15
  when they edit, as long as every editing helper owns its own files.
- **Haiku jobs stay small:** under about 100,000 tokens each. Past that its price goes up five times, and in plan 83
  it took about twice as many steps as Sonnet.
- **Haiku never edits documents or bookkeeping.** Every Haiku use is logged in the routing evidence, misses included.
- **Helpers run only the tests for what they touched.** The full suites run when the one running the session lands
  work. With 15 to 20 helpers running full suites, the PC slowed until tests timed out (plans 79 and 83).
- **Steps that don't need the Deck** (0, 1, 2, 4 and 5) can run in cloud sessions, each on its own machine, so the PC
  is not the limit.
- **Workflows:** Claude Code's multi-helper runs aim for fewer than 10 helpers unless "Dynamic workflow size" is
  raised in its settings. Raise it for step 2.
- **No max effort anywhere.**

## 8. Cost and time

Estimates at list prices, built from the measured costs in plans 80 and 83 (the Haiku trial cost about $88 with 24
helper runs). The account is on a subscription, so these show how fast the usage window fills, not a bill.

| Step | Sessions | Rough cost | Deck time |
|---|---|---|---|
| 0 and 1 | 1 | $70 to $120 | none |
| 2 | 1 | $50 to $90 | none |
| 3 | 1 | $70 to $120 | one block, 1 to 2 hours |
| 4 | 1 | $50 to $90 | a short check |
| 5 | 1 | $60 to $110 | none |
| 6 | 3 | $150 to $260 | three blocks |
| 7 | 1 | $30 to $50 | none |
| 8 | part of one | $10 to $20 | none |
| **All** | **about 9** | **about $500 to $850** | **about five blocks** |

The least predictable part is 6b: D-pad work often needs a second round after a Deck check. The cheapest part for its
size is step 2: reading every file on Haiku costs less than one Sonnet helper on a large feature.

## 9. Risks, and what guards against each

| Risk | Guard |
|---|---|
| The plan goes stale while it waits | The freshness check in step 0; file lists made on the day |
| The old helper copies' work is lost in the moves or the fresh history | Step 0 lands it, or saves it in the workshop, before anything moves |
| A removed feature turns out to be used somewhere | Step 2 lists every use; the type check and tests catch the rest; the Deck block after step 3 |
| A move quietly changes something | Moves and changes never share a commit; the "nothing changed" check; test names and coverage compared |
| Merged tests lose a case | The test-name lists before and after must match |
| D-pad behaviour breaks in 6b | Opus does it with Deck measurements; every documented walk; the pattern check |
| Settings stop saving in 6a | The read-back test; a Deck check of every setting |
| Haiku gets a fact wrong | One answer in ten spot-checked; no document edits; Sonnet steps in |
| Helpers clash over shared files | No more saved tool-made maps; one owner per shared file per round; landing one at a time |
| The PC slows to a crawl | Helpers run only their own tests; steps without the Deck run in the cloud |
| The usage limit stops a step midway | Every step ends in commits; helpers resume by message |
| The fresh history breaks downloads or links | Done last, after a release, with the archive made first and a checklist |
| Two repos make Deck sessions clumsier | One setting for where the workshop sits; the Deck helper and the bookkeeper updated in step 1 |
| The library's glossary release is late | Without it the chips simply don't show; nothing breaks |

## 10. Lessons from the last clean-up, applied

From its [postmortem](../../../bonsAI-workshop/audit/refactor-round-two/postmortem.md):

- **Scripts do the mechanical work; models only judge.** Its two cheapest phases did the most deleting.
- **Every helper gets exact files, never categories.**
- **Every helper is told what is allowed to stay.** A tool's list of findings is not a target to drive to zero.
- **When a measure fights the work, check the measure first.**
- **Write down the shape of every seam before moving anything.**
- **Check every claim against the code before writing it down.**

## 11. For the builders: where things are on `efecab1`

- **The removals' own files** (step 2 makes the full lists):
  - Steam ban lookup: `py_modules/backend/services/steam_vac_service.py`, `vac_check_commands.py`,
    `tests/test_steam_vac_service.py`, the transcript's vac-row test. The Steam key setting appears in about 16 files.
  - Weekly refresh: `py_modules/backend/services/pull_model_catalog_service.py`, `src/utils/pullModelCatalogRefresh.ts`,
    `data/pull-model-catalog-overlay.json`, `tests/test_pull_model_catalog_*.py`. Careful:
    `src/hooks/usePullModelCatalogRefresh.ts` also learns which models are installed and their sizes; that part stays.
  - Read aloud: `voice_read_aloud_service.py`, `useReadAloud.ts`, `useReadAloudAutoStop.ts`,
    `useVoiceAskWithReadAloud.ts` (shared with voice input), the speaker button, `workshop:scripts/probe_deck_read_aloud.py`.
    About 13 own files and 3,000 lines with tests; mentioned in about 23 more.
  - UI scale: `src/context/UiScaleContext.tsx`, `src/data/uiScaleProfile.ts`, `useUiScaleProfile.ts`, `uiScalePx.ts`,
    `uiScaleScopeBridge.ts`, the two Settings sections. About 209 call sites in 31 files.
  - Preview tool: `src/preview/`, `tests/preview-suite/`, `scripts/run-preview-suite.mjs`, `scripts/build-preview.mjs`,
    `.decky/preview.json`, the `test:preview` scripts in `package.json`, the preview-tiers map, the tool server's
    preview workflow.
  - Glossary: `src/data/drgGlossaryTerms.ts` (the two words), `drgGlossaryTermMatch.ts`, `DrgGlossaryTermChip.tsx`,
    `drgGlossaryTermRegistry.ts`, `drgGlossaryTooltipPlacement.ts`, `drgGlossaryAsk.ts`, and the glossary clause in
    `ollama_prompts.py`. The library's layout is in `knowledge_base_schema.py`; its builder is `scripts/build_rag_db.py`.
- **The eight D-pad helpers** (1,424 lines together): `navFocusRegistry.ts`, `answerBubbleElRegistry.ts`,
  `answerStopRegistry.ts`, `replyStopRegistry.ts`, `spoilerFenceRegistry.ts`, `permissionJumpRegistry.ts`,
  `drgGlossaryTermRegistry.ts`, `src/features/plugin-shell/modalReturnFocusRegistry.ts`.
- **Tool-made maps saved today:** `packages/bonsai-mcp/knowledge/architecture/*.json` and `docs/code-map.md`. Written by
  `.githooks/pre-commit`; checked by `npm run mcp:validate` and the `validate-mcp` workflow; read by the tool server and
  `scripts/ratchet.py`.
- **The knowledge-library tools import the back end:** `knowledge_base_schema`, `ollama_embed_service`,
  `ollama_prompts`, `ollama_service`, `transparency_service`, `ai_character_service`.
- **Shared test stand-ins today:** `src/test-harness/`. `vi.mock("@decky/ui")` is written out in 124 test files.
- **Checks and timings:** `python scripts/verify.py --quick` takes about 40 to 60 seconds; `npm test` about 155
  seconds; `npm run test:py` about 21 seconds. All green on `efecab1`.
- **The size snapshot** behind § 3 came from `git ls-files` on `efecab1`: plugin 519 files (screen side 71,673 lines,
  back end 38,334); tests 568 files (63,744 and 43,593 lines); scripts 100 files (27,172 lines); 380 pictures and
  recordings (252.5 MB); 1,890 files under `workshop:test-evidence/` (248 MB).

## 12. Progress log

- **2026-10-16, about 13:00:** readiness check, then the maintainer's go and calls 13 to 16. The 2026-10-11 plan change
  landed (`b7748b37`). Freshness check done (§ 5): small changes only. The freeze starts now: no other sessions and no
  new features until this plan says otherwise. Budget at go: 3 % of the five-hour window, 20 % of the week.
- **2026-10-16, step 0 item 3, the 13 old copies:** nothing needed landing. Each leftover commit was checked by content
  against `experimental`, not by title:
  - **Already in, under other titles:** the five games' notes (Grand Theft Auto III DE, Super Smash Bros., Diddy Kong
    Racing, Yoshi's Story, Donkey Kong 64: every added line present); Skyrim's 15 notes, the three "getting started"
    notes and their fact-check fixes (every line present in its checked form); Skyrim's spoiler caution; the shared
    tip's credit-line fix (as `4ce37bc`, its code now in the attached-notes module); the preset-chip cycle break and
    un-export; the voice header fix; the follow-up test file's shared setup; the carried subject's forget step (it is
    already an internal method).
  - **Dropped, with the reason:** the settings-snapshot move out of the main screen (`c4ffa676`): three weeks stale,
    and step 6a replaces that memo with the generated settings plumbing, so moving it now would be undone. Plan 81's
    revert copy (`d8671410`): a "before" copy made to measure lane F against, never meant to land.
  - **Saved for the workshop:** the two Hollow Knight wording swaps as patch files (call 14), the where-panel proof
    script and the plan 77 answer-test cases note (step 1 carries them).
  - **Removed:** all 62 copies (the 13, 48 from plans 92 and 93, and the readiness chat's), each link stripped
    first; the shared packages folder counted the same before and after. Their branches are kept for step 8's archive.
  - The library notes were already in its source data, so step 3's rebuild carries nothing extra from these copies.
- **2026-10-16, step 0 item 4, the starting point:** saved on `dd481869` in
  [audit/clean-up-round-three](../../../bonsAI-workshop/audit/clean-up-round-three/README.md): 4,836 screen tests and 2,885 back-end tests,
  all passing; coverage 90.85 % of screen lines and 80.91 % of back-end statements; the built plugin 3,378,277 bytes;
  68 back-end methods. The screen tests' coverage tool was added for it (`dd481869`).
- **2026-10-16, step 0 items 5 to 8, four helpers (Sonnet 5.5 high), each in its own copy:**
  - **Item 8, the usage guard** (landed first, `0113c5ea`): it now counts list-price dollars (tokens times the price of
    that model and kind of token), reads helpers' own transcripts (818 of 970 transcripts on this PC sit one folder
    down, and the old pattern missed every one), and reads the whole window in about 0.1 s. `--calibrate <percent>`
    gives the budget to set. Not calibrated yet: that needs the usage screen's figure late in a five-hour window.
  - **Item 6, the move tools:** `scripts/move_screen_file.mjs` (ts-morph; fixes imports, `vi.mock` paths, dynamic
    imports, document mentions and links; `--with-tests`, `--map`), `scripts/move_backend_file.py` (every import form,
    dotted strings in `patch(...)`, mixed import lines split, new packages get a headed `__init__.py`) and
    `scripts/check_move_commit.py` (a move commit passes only if nothing but paths changed, untouched stale importers
    included). Tried on scratch clones of the real code: the full type check and test sets passed after moving a
    68-importer screen file and a 25-importer back-end service.
  - **Item 5, the tool-made maps:** no longer saved. The seven architecture maps and the code map are built when
    needed: the tool server builds them when it starts, the ratchet builds what it reads, `python scripts/code_map.py`
    writes the code map on request. The commit hook only refreshes `src/types/rpcMethods.ts`, which stays saved (the
    type check needs it in a fresh clone). Both hook files are now marked runnable.
  - **Item 7:** five helper roles for steps 2 to 5 (`docs/agents/clean-up-helpers.md` and five wrappers), and the
    plan's caps in AGENTS.md (30 reading, 15 editing).
- **2026-10-16, step 1, the workshop:** the private repo `qd313/bonsAI-workshop` was made (call 15) and filled next
  to this folder: 2,659 files, byte for byte (every blob hash checked), plus the two Hollow Knight swaps and the two
  loose files. The repo went from 4,344 files and about 358 MB to 1,685 files. 292 files had their references
  pointed at the workshop: links open `../bonsAI-workshop/...`, written paths read `workshop:<path>`; in code only
  comments and docstrings changed. No link that worked before broke.
- **2026-10-16, step 1, calls made on the day** (none changes a decision in § 4):
  - **The workshop drops `docs/` from paths** (`docs/test-evidence/x` is `workshop:test-evidence/x`), so written
    references stay about as long as before; links between files that moved together still work.
  - **Links point at the folder next to this repo** (`../bonsAI-workshop/...`), not at GitHub, so they open on this
    PC and for every AI tool; on GitHub's own pages they do not. The roadmap's size limits ruled out full addresses.
  - **What stayed although it looks like history:** the roadmap's and testing documents' own archives (the
    closed-rows check reads them), `docs/archive/major-redesign.md` (the agreed look), the decisions files, the
    mock-up boards (three screen tests read them), and these plans, which are open or living: 17, 18, 19, 28, 30, 33,
    37, 66, 67, 73, 85, 86, the spoiler constitution and the web-permission discovery.
  - **Scripts:** only the clear-cut ones moved (the archived one-offs, the SteamVR bench, six Deck probes, the
    bake-off report). The knowledge-library probe (it has tests) and everything else wait for step 2's verdicts.
    The knowledge-library tools get their own folder in step 4, with the move tools, not here.
  - **The shelved list's size ceiling** went from 20 to 21 KB: the longer references alone took it over (reason in
    `scripts/ratchet.json`). Step 3's read-aloud removal shrinks it again.
  - **The landing script kept one map** on a clash (`test-inventory.json`); a follow-up commit stopped tracking it.
    The updated landing script handles that clash now.
- **2026-10-16, step 1 item 5, evidence writers** (a Sonnet 5.5 high helper, landed `028db628`): one setting,
  `BONSAI_WORKSHOP` (the environment, then `.env`, then the folder `bonsAI-workshop` next to the repo; a helper copy
  counts as its main checkout), read through `scripts/lib/workshop.py` and `.mjs`. The overnight Deck run reads saved
  walks from and writes its report to the workshop; both knowledge-library eval scripts write their reports there and
  stop at the start when it is missing. The Deck helper saves evidence to the workshop by absolute path and passes
  `checksDir` to every saved-walk call (the Deck tool's own default still points into the repo: worth raising
  upstream); the bookkeeper cites `workshop:test-evidence/<name>` after checking the file exists. Local screenshots
  and recordings still go to the repo's ignored scratch folders.
- **2026-10-16, end of steps 0 and 1** (tip `86589cf3`, 26 commits since `adddc2a7`): every check green, the full
  test sets last run at the final landing. The repo is **1,693 files and 31.7 MB** (from 4,332 and 358 MB this
  morning); documents 36,183 lines (from 109,484); scripts 92 files and 25,304 lines. The workshop holds 2,671 files.
  Budget: 5 % of the five-hour window used since its 13:20 reset, 22 % of the week. **Nothing pushed:** the push guard
  stays on, so the maintainer runs the two pushes (both repos). **Next: step 2** (read every file), its own session.
  Before it: raise "Dynamic workflow size" if step 2 runs as a workflow; calibrate the usage guard once with
  `python .claude/hooks/spawn-line.py --calibrate <percent>` late in a five-hour window.
- **2026-10-16, step 2, read every file** (one Opus 5.5 chat, extra-high, on `b5ce2768`; the maintainer confirmed both
  pushes and the freeze first). Nothing in the plugin changed. The lists are in
  [audit/clean-up-round-three](../../../bonsAI-workshop/audit/clean-up-round-three/README.md#step-2-every-file-read-and-the-lists-the-next-steps-work-from):
  five cut lists, the glossary move, five folder maps (`.md` plus a `.tsv` the move tools read), the scripts and tools
  verdicts, and the untangling targets.
  - **How:** a script with no AI wrote the facts for all 1,498 code files; 93 Haiku 5.5 high readers (92 batches of 1 to
    20 files, plus one for 3 files the first readers skipped) wrote one record per file; the session checked 162 records
    by hand (about one in ten) and every record mechanically; eight Sonnet 5.5 high reviewers wrote the lists from the
    code, checking about 640 records and finding about 70 wrong or incomplete. Haiku's misses are logged in plan 33 § 4d.
  - **The code differed from the plan in three places** (each in D133 call 1): the weekly refresh and the models box's
    on-open catalog call are one download, so the call goes too (the installed-models and sizes lookup stays); UI
    scale's box sizes become plain numbers and only letter sizes follow Text size (the § 5 sentence is corrected);
    `.decky/preview.json` stays, because the Deck tool reads it.
  - **The folder map:** 916 files move, 503 stay, 74 go with a removal, 5 go to the workshop; checked as one set (every
    code file once, no two on one path, case-blind). The session renamed the shared D-pad folder to `src/shared/dpad/`
    (the D-pad pattern check treats any path with "focus" in it as D-pad code) and settled 21 rows between the maps.
  - **Found for later steps:** about 11 tests and scripts find files by counting folders or by paths built from pieces,
    so step 4 needs a small "folder-proof" commit first; `scripts/verify-decky-plugin-zip.sh` counts files in the old
    `services/` folder; the D-pad merge is ten helpers, not eight (two near-copies written since); a new setting is
    written by hand in about 12 places, not 8; the main screen hands its tabs 218 things (210 after the removals); the
    size ratchet also holds the documents' size ceilings, so step 7 must move those before retiring it.
  - **Budget:** the five-hour window went from 12 % to 78 % (the readers about 40 points, the reviewers about 25), the
    week from 22 % to 31 %. Readers averaged about 160,000 tokens each, over the 100,000 the plan aimed for (big files
    and repo-wide searches); no reader was stopped for it. The working files (facts, records, checks, the spot-check log)
    are in `workshop:audit/clean-up-round-three/step-2/`.
  - **Next:** the maintainer answers D133 (calls 1 and 2 before step 3). Nothing pushed.
- **2026-10-16, evening: D133 answered.** The maintainer approved the five cut lists, the glossary move and the folder
  map (calls 1 and 2), and the defaults for calls 3 to 12. **Next: step 3** (remove five features, move the glossary
  words), its own session and a Deck block, working from the cut lists. Nothing pushed.
- **2026-10-16, about 22:10 UTC: step 3 starts** (one Opus 5.5 chat, extra-high, on `8553cc99`). The maintainer
  confirmed steps 0 to 2 are pushed, the freeze holds, and the Deck is free tonight with the rig armed; the
  Deck-tool issue about the preview tool is written to a file and the maintainer posts it. Every check green at
  `8553cc99`. Six Sonnet 5.5 high helpers started together, each in its own copy (preview tool, weekly refresh, ban
  lookup, read aloud, UI scale, glossary move); they land one at a time in that order, each later one rebased on what
  landed. Budget at go: 91 % of the five-hour window (the maintainer said to start before its 22:20 reset), 33 % of
  the week.
  - **Landed 1, the preview tool** (`ebd791d0`..`ca436256`, 22:20 UTC, every check green): 4 tests deleted, as listed.
    Its copy is in `workshop:held-back/preview-tool/` with a patch that puts it back and the Deck-tool issue text
    (workshop `c569687`); the old run reports that sat ignored in `tests/preview-results/` went there too.
  - **Landed 2, the weekly refresh** (`5283c0b3`..`3970a4b0`, 22:29 UTC, every check green): 11 tests deleted, as
    listed; 67 back-end methods. The helper's back-end and screen commits were folded into one, because either alone
    fails a check (a call to a method that is gone, or a method nobody calls); a stale comment fixed after it.
  - **Deck, block A** (build `ca436256` deployed 22:22; 20 of 20 rows passed): the size and spacing of every part of
    the panel recorded on every tab, at Small and Large text, so the UI scale removal can be compared number by number
    afterwards (`workshop:test-evidence/plan86-A1-MAIN-IDLE.json` to `plan86-A12-UI-SCALE-SECTION.json`, setup rows
    `plan86-S0-*.json`). The Deck's real settings file still held all four removed keys, so the "old settings file"
    checks need no hand edit.
  - **Landed 3, the ban lookup** (`357e5b55`, 22:42 UTC, every check green): 40 tests deleted, 13 renamed, 3 added (the
    key scrub's test among them). The helper's three commits folded into one: the shared contract files are read by
    both sides, so any split leaves a red contract test.
  - **Landed 4, read aloud** (`8bcf0160`, `181c30ef`, 22:46 UTC, every check green): 161 tests deleted (127 screen, 34
    back end), 5 renamed, 2 added; 64 back-end methods. Voice input's glue was traced by the helper and its tests pass
    unchanged: Ask pressed while the mic listens still waits for the final text.
  - **Landed 5, UI scale** (`4c8e726c`..`435dfac3`, 22:54 UTC, every check green): 220 box sizes in code became plain
    pixels, letter sizes keep following Text size; the helper built 14 stylesheets before and after and every one is
    identical once `calc(Npx * ui-scale)` reads `Npx`. 36 tests deleted, 5 renamed. The screen tests failed once at
    this landing (the Ollama tab's "Install Ollama" box test, `OllamaWhereAiRunsSection.starterOffer.test.tsx`) and
    passed on the retry; 20 more runs, 8 alone and 12 at once, all passed. Put on the roadmap to watch.
  - **Landed 6, the glossary move** (`447fc2af`, `cf724c9f`, 23:00 UTC, every check green): the library's new
    `glossary_terms` table and the new call; 65 back-end methods. The helper's commits 2 to 4 folded into one (the
    call had no caller until the screen used it). The seed library rebuilt with the two rows.
  - **Documents** (`fd56e160` and the five before it, 23:06 UTC): the guides, the focus graph, the design notes, the
    tool server's notes and AGENTS.md (which only shrank) describe the plugin without the five features.
  - **The full sets at the end** (`fd56e160`): 4,651 screen tests and 2,948 back-end tests, all passing; 65 back-end
    methods; the built plugin 3,277,158 bytes (from 3,378,277). **Test names:** against the names at `8553cc99`,
    289 went and 80 are new; every one is named by a helper's list except one, the contract case "api key rejects a
    non-string", which the ban lookup's cut list names (the case in `settings-hostile-inputs.json`).
- **2026-10-17, about 00:30 UTC: step 3 finished.** The Deck block (build `cf724c9f`, the Deck's own screen, four
  Deck helpers one after another, evidence `workshop:test-evidence/plan86-B*.json`) passed every row the step asks for:
  the Settings, Permissions and Developer tabs; voice input from start to finish; the models box; the glossary words
  with the rebuilt library, without one, with the older published one, with the switch off and in another game; the
  answer's D-pad walk; the free-play sweep with and without a game; and the size record, where every style value
  matched the record taken before the changes except the answer box's bottom padding (the read-aloud speaker's band,
  removed with it on purpose). Two maintainer calls on the night: install the Deck's missing speech program through the
  plugin's own button so voice could be checked (it was missing before tonight's build), and leave the restored
  library on the Deck's own drive (the plugin's update put it there, not on the SD card it came from).
  - **Found, older than step 3** (on the roadmap): after a stopped answer, Down loops between the question, the answer
    and Retry (the answer's Down falls back to a helper that tries Retry first; unchanged tonight); Down from "Open
    Permissions" on the troubleshooting hint lands on "Dismiss"; some stops read 83 to 92 % visible under the header
    strip; the Voice input section not refreshing after the engine installs; the library update treating any
    different version as newer. One finding was withdrawn the same night: "Hollow Bough", read on the Deck as a note
    from another game, is one of Deep Rock Galactic: Survivor's own notes (the library's note list shows it).
  - **Also done:** rows in the step 4 folder map for the nine files the glossary move added (`74dd3067`); the list of
    test names that went and came for step 5 (`788c901e`); the paperwork (`697d1e82` and the round after it).
  - **The summaries** the maintainer asks for are in
    [audit/clean-up-round-three/step-3-summary.md](../../../bonsAI-workshop/audit/clean-up-round-three/step-3-summary.md): what changed in plain
    words, what the maintainer needs to do (publish the rebuilt library, post the Deck-tool issue, push both repos),
    and the technical summary.
  - **Budget:** the five-hour window was at 91 % at go and reset at 22:20; the new window ended at 31 %. The week went
    from 33 % to 38 %.
  - **After the maintainer's "do all that":** the library was rebuilt at the final code (version 2026.10.17) and passed
    the publish check, but this chat's safety check refused to publish it, to post the Deck-tool issue, or to push; the
    maintainer has each as one command (the step 3 report page and `step-3-summary.md`). One finding was withdrawn the
    same night (see "Found, older than step 3" above). Publish it before the next plugin release: with the 2026-09-26 library the new plugin underlines no words.
    Nothing pushed. **Next: step 4** (a folder per feature), its own session.
- **2026-10-17, evening: step 4 done** (one Fable 5.1 chat with the maintainer's go; 26 commits, `bdbb7d3d..a1b00906`).
  Nothing a player can see changes: every commit is a pure move or a test or tool change.
  - **Preparation, in landing order** (six commits, Sonnet 5.5 high helpers). `f81655af` and `49ed21cf`: a helper
    (`src/test-harness/repoPaths.ts`) finds a source file by name, so 18 screen tests no longer depend on folder depth.
    `b42fd60e`, `273d5104`, `bc9e7e14`, `bdbb7d3d`: Python tests find a screen file by name (`tests/src_paths.py`); the
    five knowledge scripts find the repo root by searching for `main.py` and each other by name; tests load a script by
    name (`tests/script_loader.py`); the zip check and the tool server's size ranking stop naming `services/` as a whole.
  - **The back end** (16 move commits with `scripts/move_backend_file.py`, one per package, by the `cleanup-mover`
    helper on Haiku 5.5 high): core `bff8567e`, characters `858b0216`, power `afd14960`, strategy `d9363b1e`, prompts
    `83f0d39f`, spoilers `b1c5c548`, answer `e4dbba42`, ollama `d22a145d`, voice `5b8a6f63`, media `74ec4e9c`, settings
    `144d1c9f`, commands `2a77d977`, chats `752bd717`, ask `a20eaaea`, knowledge (one file) `ad7390fb`, then the
    knowledge area (knowledge, notes, search) `2a372c4c`. 127 files moved. The 2,582 back-end tests named from the
    moved files passed at the end.
  - **The screen side and scripts** (5 move commits with `scripts/move_screen_file.mjs`, same helper): the eight
    knowledge scripts into `scripts/kb/` `9c2b43ce`; knowledge, search and notes screen files (49) `c7d8ff2c`; tabs,
    settings and models (305) `69cf0a03`; ask, answer and chats (430) `8f7be517`; the Deck restart script into
    `scripts/deck/` (1) `74c96511`. The type check was clean after each screen commit; the moved tests passed: 146,
    980 and 2,857.
  - **The move checker** (`scripts/check_move_commit.py`) needed four fixes on the way, each its own commit with tests
    (Sonnet 5.5 medium; the last on Sonnet high): `6257ee70` an added code-free `__init__.py` is part of a move;
    `bbfefdea` the short path forms the back-end tool rewrites are blanked too; `441cf2c7` the `py_modules.` prefix is
    mapped; `daa48326` a from-import split over two lines pairs up. With the finished checker, 20 of the 21 move
    commits print ok. The 21st, `8f7be517`, reports only the five folder links in `docs/development.md`
    (`../src/components/` and the like): no tool can rewrite a link to a folder, and `a1b00906` replaced them by hand.
  - **The guides** (`a1b00906`): AGENTS.md's table and its import sentence, docs/development.md's screen and back-end
    sections, the back-end package notes and the tool server's platform contract describe the new layout. AGENTS.md was
    trimmed to stay under its 26 KB ceiling.
  - **Whole range:** 920 files renamed, 17 added, 349 edited for paths. A search of every tracked file for every old path
    finds none (history folders, CHANGELOG.md and README.md are left as written on purpose).
  - **The full gate** (`verify.py --full`) at `a1b00906`: PASS, 224.6 seconds, exit code 0: the type check, every screen
    test, every back-end test, the headers, ratchet, growth and closed-rows checks, the production build and the
    tool-server map check.
  - **The Deck check:** Deck check at `a1b00906` on the live screen (the monitor, 855 x 766; evidence `workshop:test-evidence/plan86-S4-*.json`): PASS. The back-end log has no error after the move. All seven tabs open and draw every section and row (Ollama 5 sections, Settings 8, Permissions 4 switches, Developer 5, About its version and links; the Developer tab switched on and off). One question was answered in 26 s, with Show details naming gemma4:e2b-it-qat and the note "Charms and notches". The free-play sweeps on all seven tabs had no dead press, no loop and nothing behind the dock; the partly hidden stops are the known ones (section lines at 92 %, the chat name row at 83 %, the About link text). UNCLEAR, and not caused by the move: the saved plan 94 walks could not be replayed like for like (different chat and switch states); on Main one chip read 67 % visible and one answer stop had no label.
  - **Budget:** not read.
  - **Summary** for the maintainer: [audit/clean-up-round-three/step-4-summary.md](../../../bonsAI-workshop/audit/clean-up-round-three/step-4-summary.md).
    Nothing pushed. **Next: step 5** (merge the tests), its own session.
