# Plan 111: the rules every helper reads

One page, read before your brief. Your task text is your brief: it gives the lane's name, the tip hash, the absolute
path of your own copy of the repo, the files you own, and the check your work must pass. It also points you at your
lane's section in the briefs files beside this page (`111-lane-briefs-a.md`, `111-lane-briefs-b.md`,
`111-kb-look.md`). Where this page and your helper definition file disagree, the stricter one wins.

**Plan 110's rules are kept.** Read [110-helper-rules.md](110-helper-rules.md) in full and follow it, reading "plan
111" for "plan 110" and "board 10" for "board 9", and through it the older rule pages it names. Its rules 12 to 14
carry numbers from 5 December: use the numbers in your task text instead. The lines below are this plan's and win
where they differ.

## New for plan 111

1. **Your brief's facts were looked up on 2026-12-14 at tip `f8bb8a102`.** Re-find every file, function and line
   anyway (`git -C <copy> grep`). If the thing your brief describes is no longer true, or the bug no longer happens
   in the code as written, **stop and report**; do not build the brief's mistake.
2. **A bug whose brief says "cause not known" is a find-out job first.** Your first hand-back is the cause with its
   proof (the line, and a test that fails because of it), not a fix. A fix built on a guess is sent back.
3. **A bug is fixed only when your test fails without the change, at the level the Deck check looks at.** Name that
   one test and the line it guards in your report. If you cannot write such a test, say so plainly; nothing in this
   plan may be closed on its tests alone without the maintainer's own yes.
4. **Fix only the bug.** No renames, no moves, no tidy-ups, no new shared helpers beyond what the fix needs: a
   refactor session follows this one and owns all of that. If the fix is only clean after a tidy-up, stop and report.
5. **Four files in the shared folder belong to another chat and are not committed:**
   `py_modules/backend/knowledge/ollama_embed_service.py`, `scripts/kb/eval_kb_embed_models.py`,
   `tests/test_eval_kb_arms.py`, `tests/test_ollama_embed_service.py`. Your own copy does not have their changes.
   If your fix needs one of these files, stop and report before you edit it.
6. **A lane that changes what a person sees or presses builds a picked card from board 10 and nothing else,** with
   the card's words exactly, read from the live page. No pick in your task text means you were started too early:
   stop and say so.
7. **The memory lanes read numbers only.** They may read the Deck's own memory and graphics-memory counters and
   Ollama's own figures. They never read a process name, a command line or another program's files, never need
   root, and never write under `/sys` or `/proc`. The security reviewer reads them before they land.
8. **A stop for a runaway answer must never cut a good long answer.** Your tests carry both: the looping answer from
   the evidence file is stopped, and a long real answer (a walkthrough with repeated list shapes) is not.
9. **Sizes and counts are measured at go** by the one running the session (`python scripts/growth_limit.py --json`,
   `scripts/ratchet.py`, `node scripts/shell_seam.mjs`; 201 values passed to tabs on 2026-12-14). Your task text
   gives your share of any file that is nearly full. Over your share: stop and report; never raise a limit.
10. **Your report gives the exact presses for the Deck check** and the expected result of each, in numbers where
    there is one, and says what must be true before the first press (a game running, a download in flight, a chat of
    a certain length). Say also how the case can be made if the AI's own wording decides it.
11. **Never touch** plan 111, its asset files (this page included), the roadmap files, the testing documents, the
    changelog, the decisions file, `docs/demos/`, or the Steam Deck. Never `git stash`, never switch branches, never
    push. The bookkeeper is the exception for the roadmap, testing, changelog and decisions files.
