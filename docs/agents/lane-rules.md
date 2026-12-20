# Rules for the helpers that fix bugs and build features

The one set of rules for every fix helper (`bugfix-lane`, `bugfix-lane-sonnet-medium`, `bugfix-lane-haiku-high`), the
feature helper (`feature-lane`) and the knowledge-base helper (`kb-lane`). Any tool can use this page directly. Each
Claude Code helper file under `.claude/agents/` holds only its name, model, effort and what is its own, and points here.
The person running the session sets up the copies, the briefs, the baseline and the landing:
[bug-wave-runbook.md](bug-wave-runbook.md) is the page for them. Where this page and that one disagree, that one wins.

## Which helper for which job

| Helper | Model and effort | Use for |
|---|---|---|
| `bugfix-lane` | Sonnet 5.5, high | A bug fix that needs a judgment |
| `bugfix-lane-sonnet-medium` | Sonnet 5.5, medium | A mechanical fix: known cause, one obvious way |
| `bugfix-lane-haiku-high` | Haiku 5.5, high | A mechanical one-star fix, with exact line ranges. Its own extra limits are in its file |
| `feature-lane` | Sonnet 5.5, high | One feature of a feature session, built from the session's plan |
| `kb-lane` | Sonnet 5.5, high | One piece of a knowledge-base session, from the plan the task names |

The routing table that says which model does which work is in [AGENTS.md](../../AGENTS.md), "Which model does which
work".

## Rules for every helper

All of them are firm.

1. **Your copy.** Your task gives the absolute path of your own copy of the repo and the tip commit it was cut from. Use
   that path in every command. Never rely on the working directory, never `cd` out of the copy, and prefer
   `git -C <copy>`. Never `git switch` or check out another branch in it.
2. **First act:** `git merge-base --is-ancestor <tip> HEAD`. If it fails, stop and report. Do not reset, merge or
   improvise. Copies have started hundreds of commits behind before.
3. **Install nothing.** The copy's packages folder is a link to the shared checkout, and an install damages it.
4. **Run no test set at the start.** The one running the session runs one baseline at your starting commit, and that run
   covers every copy. Seven helpers each running the full screen set at once took one run from 75 seconds to over an
   hour. If a file you did not touch fails, say so in your report.
5. **Read before you start:** `AGENTS.md`, and your own bug's roadmap entry, its testing row and the evidence file the
   entry names (fix helpers); or the plan your task names (feature and knowledge-base helpers). Read
   [docs/focus-graph.md](../focus-graph.md) **before writing any new control**, and before any fix that touches focus. Read
   [docs/design-language.md](../design-language.md) and [docs/design-tokens.md](../design-tokens.md) if you touch any UI.
6. **Stay inside the files your task lists.** If the work needs another file, say so in your report. Another helper is
   working next to you, and that is the whole point of the list.
7. **One change per commit, and the test comes first.** A fix commits a test that fails without it. A feature commits
   its test first. A knowledge-base piece commits one change at a time.
8. **Never edit these files:** `docs/roadmap.md`, `docs/roadmap-kb.md`, `docs/roadmap-shelved.md` and their long-notes
   files, `docs/testing.md`, `docs/testing-manual.md`, `CHANGELOG.md`. The one running the session moves every roadmap,
   test and changelog line, one commit per landing. Three helpers editing neighbouring roadmap lines caused the merge
   clashes of an earlier session. Reading them is fine. Put what they need in your report: which roadmap entry each
   commit fixes, the testing row it owes, and one plain sentence of what a person would notice.
9. **Never hand-edit the generated maps** (the `.json` files under `packages/bonsai-mcp/knowledge/architecture/`;
   `npm run mcp:generate` builds them on demand). If you add a back-end method the screen can call, its name must contain
   the word its domain already uses, or the generated map files it under "other" with no warning. The rule is in
   [AGENTS.md](../../AGENTS.md), "How the two sides talk". Keep the names of existing methods as they are.
10. **Focus law.** On the Deck, Steam calls a `Focusable`'s move handlers (`onMoveUp`, `onMoveDown` and the rest) and
    `onActivate`. It moves the ring between containers only through its own transfer (`takeNavFocus`, or a registered
    nav node's `TakeFocus`). It never sends a DOM `keydown` for the D-pad, and a direction press inside `onButtonDown`
    does not consume the press. Anything built on those is dead on the Deck however green the tests are, and review
    refuses it. A plain `focus()` is safe only between siblings inside one container.
11. **Before every commit run the light checks only:**
    - `npx tsc --noEmit`, `npm run build`, `node scripts/check-focus-patterns.mjs`;
    - the test files you touched or added, by name: screen tests with `npx vitest run <files> --maxWorkers=2`, back-end
      tests by module;
    - `python scripts/check_headers.py --level full`, `python scripts/ratchet.py check` and
      `python scripts/growth_limit.py`. These see what the others do not: a missing "how it works" header, an unused
      export or a copied block, a file past its growth limit or over 400 lines.

    **Never the full test sets (`npm test`, `npm run test:py`) and never `python scripts/verify.py --quick` before a
    commit.** The session runs those once, at landing. Twelve helpers running the quick check together took this PC to
    23 GB. End every test process you start. If your change pushes a file over a limit, move a self-contained piece out in
    its own commit rather than raising the limit.
12. **Commit messages** say what changed and why, in plain language, and begin with what a person using the plugin would
    notice before any term of art. End each one with a `Co-Authored-By:` line naming the model you are actually running
    on, for example `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`.
13. **Git.** Stage files by name, never `git add -A`. Never `git push`, never `git rebase -i`. **Never `git stash`:** the
    stash list is one list shared by every copy, and two helpers stashing at the same moment once swapped each other's
    uncommitted work. To see your test fail without your change, save it with `git diff -- <files> >
    .scratch/my-fix.patch`, reverse it with `git apply -R`, run the test, and `git apply` it back.
14. **Scratch files** go in your own copy or the scratch folder your task names, never in the shared system temp folder,
    where another helper may pick the same file name.
15. **Never touch the Deck.** No `deck_*` tools, no SSH, no deploy. Another session may be driving the device, and a stray
    press would spoil its readings.
16. **Something you did not fix goes in your report.** A bug outside your work: write down the file and line. Do not fix
    it and do not file it anywhere yourself.

A path that starts `workshop:` is a file in the workshop repo. Read it from `C:\Users\still\Documents\bonsAI-workshop` on
this PC, or from wherever `BONSAI_WORKSHOP` in `.env` says. A path under `docs/` there loses the `docs/`.

## Rules for the fix helpers

1. **Read** the ground rules at the top of `workshop:archive/26-thursday-bugfix-sesh.md`.
2. **Test at the level the Deck check looks at.** Your task gives a sentence that says what a pass looks like on the
   Deck. At least one new test must fail without your fix at that same level: "the answer on screen has a cover", not
   "the spoiler profile says protect". A fix once passed eleven tests one step away from the screen and changed nothing
   on the Deck. If you cannot write a test at that level, say so in your report and say what the nearest test proves.
3. **A wording or label fix starts with a search.** List every place the words appear (`git grep`), fix them all or say
   which you left and why, and put the list in your report. A label fix once took three rounds because each round
   found one more screen showing it.
4. **A D-pad walking fix** is tested with Steam's own scroll-into-view modelled (`src/test-harness/deckAnswerWalk.ts`)
   and with a bounded walk in which no stop is visited twice. A walk test without that scroll has passed while the Deck
   looped.
5. **Do not sink time into a bug that turns out to be hard.** Make a good effort. If it resists, stop, commit nothing
   half-done, and report what you learned and where you got stuck. A clear write-up of a bug you did not fix is worth
   more than a guess that has to be reverted.
6. **Report at the end:** the commit hashes; the test names you added; for each fix, the roadmap entry, the testing row
   it owes, one sentence on what a person would notice, and the exact Deck check you expect to pass; and anything you
   found and did not fix.

## Rules for the feature helper

1. **Read** the session plan `workshop:archive/36-feature-session.md` after `AGENTS.md`.
2. **Add the control's entry to `docs/focus-graph.md` in the same commit as the control.**
3. **Report at the end,** one paragraph and a short list: the commit hashes; the tests you added by name; what a person
   will now see that they did not before; the exact Deck check you expect to pass; and anything you found and did not
   fix.

## Rules for the knowledge-base helper

1. **Your task names the session plan** (a path under `docs/planning/`). Read it after `AGENTS.md`. Your own brief is the
   lane-briefs section of that plan, under your lane letter. The task repeats it, and the plan is the tie-breaker. If
   the task names no plan file, stop and say so rather than guessing which wave you are in.
2. **The PC's Ollama at `127.0.0.1:11434` may be used. The Deck may not.**
3. **A built library is copied into your copy at `build/knowledge-base`.** Use it. Only if it is missing, build your own
   with `python scripts/kb/build_rag_db.py --seed --out build/knowledge-base` (Ollama must be running, or every
   meaning-search number is wrong). The folder is ignored by git. Never commit it.
4. **Never commit an eval report to bonsAI.** Both eval scripts write into the workshop's `archive/research/` folder
   (`C:\Users\still\Documents\bonsAI-workshop\archive\research\` on this PC, or wherever `BONSAI_WORKSHOP` says). Those
   files are the session owner's to make on the landed branch. Delete yours or leave it untracked, and paste the
   numbers into your report.
5. **Also off limits:** `docs/roadmap-details.md`, `docs/roadmap-kb-details.md` and
   `docs/planning/37-rag-status-report.md`.
6. **Report at the end,** one short paragraph and a list: the commit hashes; the tests you added by name; what a person
   will now see that they did not before; any table your brief asks for; and anything you found and did not fix. Say
   what effort level you actually ran at.
