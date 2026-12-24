# Plan 117: how 0.7.0 goes out

Written 2026-12-24 by the planning chat for [plan 117](../117-nine-features-and-0-7-0.md). For the one running the session. The maintainer's word: "Merge, I publish". What worked for 0.6.0 stands in
[plan 99](../99-merge-to-main-and-the-0-6-0-release.md), section 4.

## Two traps, found on 24 December

1. **The release robot publishes by itself.** `.github/workflows/build-plugin-zip.yml` makes a public release as soon as main gets a version in `plugin.json` that has no tag. The maintainer wants to press that button. So it has to make a **draft**
   (`draft:` in the step "Publish GitHub Release"), **whichever way it is started, except by a tag.** Started by hand with publishing on, it goes public at once today. The change reaches main with the merge itself, and that is enough: GitHub runs the file as it is in the pushed commit.
2. **Main has four commits that `experimental` lacks,** the README work of 24 and 25 October (`3036ba9c0`, `3f54103ad`, `c561ba7a9`, and `b5f2ea575`). A try on 24 December clashed in three files: `README.md`, `assets/readme/top-answer.png` and
   `top-details.png`. Lane 10 brings them over at go, as a real merge, so that the README work at the end starts from the README people see and the last merge has no clash.

## Lane 10, the details

- **(a) The tidy-ups.** `"packageManager": "pnpm@11.23.0"` in `package.json`. The pnpm step in `tests.yml` (11.23.0) and `build-plugin-zip.yml` (9) loses its own version, or it refuses two. The zip robot and `validate-mcp.yml` go to Node 24, because pnpm 11 needs it.
  `packages/bonsai-mcp` gets a `pnpm-lock.yaml`, `package-lock.json` goes, `npm ci` becomes `pnpm install --frozen-lockfile` (probably with `--ignore-workspace`, because `pnpm-workspace.yaml` names only the root), and `mcp:install` and `mcp:build` follow. **Lock files are made in a plain clone in a scratch folder.** An install in a copy empties the shared packages.
- **(b) The draft.** For everything but a tag, and with the built commit as its target (`target_commitish`), so that Publish puts the tag on exactly that commit. **Publish makes a tag, and a tag starts the robot again:** then it does nothing when the release has its zip already, or it swaps the zip and the text of a page that is public. The header of the
  file says both. A test reads the file and holds them.
- **(c) Main's README.** `git merge origin/main` on the lane's branch. For the README take main's version and put back what `experimental` changed since. For the two pictures take main's. Proof: `git merge-tree` of the result and `origin/main` shows no clash, and `git diff origin/main`
  shows nothing of main's README lost.

## When

| Step | When | What | Good when |
|---|---|---|---|
| R1 | After round 1 is green in `experimental` | **First push** of `experimental`. GitHub runs its tests with the new package setup (11 minutes). **And the zip robot once by hand, without publishing,** because Decky's own build tool brings its own pnpm and may not like the new line | The gate summary is green. Its step list says "success" even for a failed gate, so read the summary. The zip passes its check |
| R2 | Round 4 is in, all Deck journeys passed or decided | **Freeze.** After this only a fix for: words or chats lost, a hidden spoiler shown, a trap for the D-pad, a permission used without a yes, the first ten minutes broken | Written in the log |
| R3 | At once | `node scripts/bump-version.mjs minor` (0.6.0 to 0.7.0: `plugin.json`, `package.json`, the number in About, the changelog heading). The bookkeeper makes the 0.7.0 text: what a player notices, known problems, one line for people who update. Under 60,000 characters (GitHub's limit is 125,000, today's list has 48,379) | `python scripts/verify.py --full` in `p117-gate`, by its exit code |
| R4 | Then | **Second push** of `experimental`. Then the zip robot by hand, without publishing: `gh workflow run build-plugin-zip.yml --ref experimental -f publish_github_release=false` | GitHub is green. The zip passes `scripts/verify-decky-plugin-zip.sh` |
| R5 | Then | Deck journey 10 with **this zip** ([117-deck-journeys.md](117-deck-journeys.md)): over the old 0.6.0, and on a Deck that never had bonsAI | Both halves pass |
| R6 | Then | Films and pictures, on the same build. Then the README and the guide get them | Below |
| R7 | Films in | `experimental` once more: full checks, third push, green | |
| R8 | Then | **The merge,** in a folder of its own and never in the shared one: `git worktree add ../bonsAI-main main`, there `git pull --ff-only`, `git merge --no-ff experimental -m "Release v0.7.0: merge experimental into main"`. Then `git diff experimental main` must be empty | Empty |
| R9 | Then | Push main. The robot builds, checks the zip and makes the draft | The release page says **Draft**, the zip is there, the text reads well. The tests are green on main |
| R10 | The end | The maintainer presses Publish. Until then the README on main already shows 0.7.0, and its download link still gives 0.6.0 | They know it from the message |

`../bonsAI-main` has no packages folder of its own, so it may be removed with `git worktree remove`. **No other copy may.**

**If the robot fails at R9,** main is already 0.7.0 and nothing is published. `gh run rerun` first. If a file has to change: `experimental`, then main again, and then the robot **by hand** on main with publishing on, which makes the draft too. A second push alone does not start it, it listens only to `plugin.json`.
**If GitHub is red at R1 or R4,** nothing further is pushed. The failing test is repaired first. If only the tidy-ups are to blame and one round does not cure them, commit (a) is taken back and stays on the roadmap.
**If the push is refused** because the switch is off: the session goes on up to R3, gives the maintainer the one command, and waits there.

## The films and pictures (R6), about 90 minutes of Deck

All new, on the final names. The way of filming is in [99-runbook-filming.md](99-runbook-filming.md) and [99-runbook-retakes.md](99-runbook-retakes.md): recorder in the background, presses by script, new words for every take, no avatar, no account name, no address.

| | Shows | Changes against today |
|---|---|---|
| Clip, whole screen (video) | `ask-about-your-game` | The new menu. A short answer, "Tell me more", folded headings |
| | `your-notes`, `ask-about-a-screenshot`, `reply-ready`, `saved-chats` | New look of the box and the tabs |
| | `search` | Four tabs |
| Clip, panel only (WebP) | `wiki-notes`, `spoiler`, `strategy-checklist`, `talk`, `show-details` | The wait line. The checklist clip ends with "I beat ..." |
| | `first-run` | Filmed in journey 10, on the wiped Deck |
| Picture | `top-answer`, `top-details`, `attach-menu`, `knowledge-library`, `ai-models`, `permissions` | New names. Permissions is one section now, so one picture instead of two |
| | `achievements` | New, takes the place of the second permissions picture |

**Before any of them leaves this PC:** the second opinion looks at every picture and at one frame a second of every clip for private things. Then they go into the README with the merge, as the maintainer's go says, and the checks page shows them all side by side. A wrong one is swapped later.
**The six whole-screen clips are uploaded to GitHub** as in October: `gh issue comment 57 --attach` on the closed issue 57 gives each a link. That is public, so the go has to name it.

## Afterwards

The roadmap's nine entries go to Done, or say what is left. Plans 115, 116 and 117 go to the workshop once their reports are read. The push switch goes back (section 9 of the plan). `experimental` stays the working branch.
