# Plan 117, the feature session for 0.7.0: the maintainer's answers so far

Written 2026-12-24 by the planning chat. **This is not the plan.** The plan is written when the maintainer says "ready to plan". The nine features are
in the Features list of [the roadmap](../../roadmap.md); eight are drawn on [board 22](../../demos/mockup-board-22/README.md) and each waits for its "Build this".

## Said in the first message (24 December, 13:20)

- Nine features: fewer tabs and plainer names, achievement helper, long answers fold into headings, "Did it work?", one control for answers, ask for a
  permission in the chat, a switch that turns the suggestion chips off, say what the wait is for, the two build tidy-ups.
- The least clock time counts. Helpers run side by side. **Usage limits are ignored for this plan only.**
- Opus 5.6 high runs the session, Sonnet 5.6 high builds, Opus 5.6 medium where a part needs it. Opus 5.6 max is the second opinion. Lean on it.
- While helpers build, the Deck works through owed checks. Finished features get their Deck check as they come in. The Deck stays on.
- New bugs and new checks go on the roadmap, in a report, and get a try in the same session.
- At the end: version 0.7.0, everything on experimental, then a merge to main. The roadmap follows every step. Plain words everywhere.
- The session should need no babysitting. The maintainer is away and looks in from the phone.

## Answered in the chat (24 December, before 13:53)

| # | Question | Answer |
|---|---|---|
| 1 | How does plan 116 (bugs and owed checks) fit? | **One session does both.** The features lead, plan 116 is the backlog that fills the waiting time. The plan 116 chat does not start by itself |
| 2 | How far may the session go at the end? | **Merge, and the maintainer publishes.** It pushes, waits for GitHub's tests to turn green, merges to main, and prepares the 0.7.0 page as a draft |
| 3 | A test says no (achievements, headings, Deep) | **One more try with the second opinion, then 0.7.0 goes out without it,** and it stays on the roadmap with the reason |
| 4 | On the Deck alone | **Yes to all four:** start games, download test models (up to about 5 GB, removed again), restart Steam, wipe bonsAI once (backed up and put back) |
| 5 | README and guide | **Pictures and clips, all before the merge** (12 clips, 7 pictures) |
| 6 | The Deck's own screen | **The cable comes out once, for 45 minutes.** The session tells the phone when to pull it and when to put it back |
| 7 | Who builds headings and the four tabs | **Opus 5.6 high,** only for these two |

## Found while asking, for whoever writes the plan

- **The release robot publishes by itself.** `.github/workflows/build-plugin-zip.yml` makes the tag and a public release as soon as main gets a new version in `plugin.json`.
  Answer 2 needs it to make a draft (`draft: true` for a push to main). The change reaches main with the merge itself, so it is part of the merge.
- **The first tidy-up can break that robot.** It asks for pnpm 9 by hand, and the tests' workflow for its own version. With a `packageManager` line in `package.json`, two versions are
  named, and the install step may refuse. Both workflows change with it, and one run on GitHub proves it before the merge.
- **Pushing is locked** on this PC until the app is started with `BONSAI_ALLOW_PUSH=1`. The hook that stops new helpers at 65 percent has its own switch (`BONSAI_SPAWN_LINE`).
- **Plan 116 is fully answered already** (its section 4, on `experimental` since `70d314660`): board 21 is picked (A on tabs 1, 3, 4, 5 and 6, tab 2 is not built), and its five
  questions are "All as suggested". So a pretend Kids lock counts and is named as one, the second reader goes through the pile of 40 first, and four small things stay as they are.
  Earlier the order was 114, 116, 115. **Answer 1 here is newer: one session does both.** Its films waited for the simpler app, and answer 5 puts them before the merge. The cable is the same
  one pull as answer 6. Its wipe page and the things the rig may do alone go with answer 4.
- **Three facts from the code** that change the size of a feature are in the board's notes: nothing saves past waits, the checklist is not tied to an answer, and the Deck's AI
  almost never writes headings.
- **Achievements:** the plan 114 chat runs one read-only line on the Deck and writes what it prints in section 6 of its handover (`.scratch/p114/HANDOFF.md`).
- **Not yet allowed, so the go message has to name them.** Answer 4 covers one wipe of bonsAI (backed up and put back), games, test models up to about 5 GB, and a Steam restart. Plan 116's section 4 C
  asks for more, and nobody has said yes to it: installing the released 0.6.0 with Decky's own "Install Plugin from URL", Decky's Developer mode on for that, the new notes library under 0.6.0 for
  ten minutes, three made-up entries in the Steam list, and removing the notes library once. Its ten small calls (section 12) also wait for the go. Handover: `.scratch/p116/FOR-117.md`.
