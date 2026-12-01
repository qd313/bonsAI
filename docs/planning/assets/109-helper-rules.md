# Plan 109: the rules every helper reads

One page, read before your brief. Your task text is your brief: it gives the lane letter, the tip hash, the absolute
path of your own copy of the repo, the files you own, and the check your work must pass. It also points you at your
lane's paragraph in [109-lane-briefs.md](109-lane-briefs.md). Where this page and your helper definition file
disagree, the stricter one wins.

**Plan 107's rules are kept.** Read [107-helper-rules.md](107-helper-rules.md) in full and follow it, reading "plan
109" for "plan 107", and through it the older rule pages it names. The lines below are this plan's and win where they
differ.

## New for plan 109

1. **Your brief's facts were looked up on 2026-12-01 at tip `35337a716`.** Re-find every file, function and line
   anyway (`git -C <copy> grep`). If the thing your brief describes is no longer true, **stop and report**; do not
   build the brief's mistake.
2. **Your work is audited before it lands.** A second reader (Fable, high) reads your whole change against your
   brief's pass sentence and asks one thing: does a test fail without the fix, at the level the Deck check looks at?
   Make that easy: in your report, name that one test and the line of the fix it guards. A change the auditor cannot
   follow is sent back.
3. **Never search or read `.claude/worktrees/`** from the shared checkout: it holds hundreds of old copies and every
   search there returns the same hit many times. Work only inside your own copy, by absolute path.
4. **Light checks only, before every commit:** the typecheck, the build, the focus check, your own test files by
   name with `--maxWorkers=2`, the Python tests only if a `.py` changed, and the header, ratchet and growth checks.
   Never the full test sets and never `verify.py --quick`: those run once, at landing. Run the unused-exports count
   before you commit if you added or removed an export.
5. **One measurement at a time on this PC's AI.** Before any command that asks this PC's Ollama a question, take the
   lock: create the folder `.scratch/ollama-lock` in the **shared** checkout (`mkdir` fails if another lane holds it;
   wait two minutes and try again), write your lane letter into a file in it, and remove the folder the moment your
   measurement ends, also when it fails.
6. **A fix that misses its bar is not dressed up.** Say what was measured, land it switched off if your brief allows
   that, or hand back nothing. A bug that is not fixed is reported as not fixed.
7. **A D-pad or layout lane starts from the Deck's measurement,** which your task text carries. No measurement in
   your task text means you were started too early: stop and say so. Your walk test models Steam's own scroll on
   focus and visits no stop twice. Your report gives the exact presses and the expected landing of each, so the Deck
   check can be written from it.
8. **A download, build or install change** (lanes SC1, TA1, and G8-d) is read by the security reviewer before it
   lands or is used. Your report names exactly which hosts are contacted, what is run, and what is left on disk
   after a stop, a failure and a success.
9. **A lane built from a board 8 pick builds the picked card's words exactly,** read from the live page, not from
   this plan's summary of them. If the card's words cannot be built as drawn, stop and report.
10. **Never touch** plan 109, its asset files (this page included), the roadmap files, the testing documents, the
    changelog, the decisions file, `docs/demos/`, or the Steam Deck. Never `git stash`, never switch branches, never
    push. The bookkeeper is the exception for the roadmap, testing, changelog and decisions files.
11. **Plain words** in every label, message, commit message and report. A new message on screen says what happened,
    then what to do next. Your report ends with one line the maintainer could read: what a person will notice.
