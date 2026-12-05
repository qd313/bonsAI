# Plan 110: the rules every helper reads

One page, read before your brief. Your task text is your brief: it gives the lane's name, the tip hash, the absolute
path of your own copy of the repo, the files you own, and the check your work must pass. It also points you at your
lane's section in the briefs file for your feature (`110a-lane-briefs.md` to `110e-lane-briefs.md`, beside this
page). Where this page and your helper definition file disagree, the stricter one wins.

**Plan 109's rules are kept.** Read [109-helper-rules.md](109-helper-rules.md) in full and follow it, reading "plan
110" for "plan 109" and "board 9" for "board 8", and through it the older rule pages it names. The lines below are
this plan's and win where they differ.

## New for plan 110

1. **Your brief's facts were looked up on 2026-12-05 at tip `cb88ba1ea`,** and are collected in
   [110-code-look.md](110-code-look.md). Re-find every file, function and line anyway (`git -C <copy> grep`). If the
   thing your brief describes is no longer true, **stop and report**; do not build the brief's mistake.
2. **Never type, print, log or store a real key, password or PIN.** Tests use a made-up key that exists only in the
   test. No test, fixture, log line, error message, commit message or report carries a real one. If you find a real
   one anywhere, stop and report where, without repeating it.
3. **A lane that talks to the internet** (WA, WB, WD) names in its report every host it can contact, what it sends to
   each, the time and size limits, and what happens on Stop, on a refusal and when the Kids lock comes on. Nothing is
   queued or retried after a refusal. The security reviewer and the second opinion read it before it lands.
4. **The search key lives in a file of its own in the plugin's settings folder, and leaves it only for the one
   request that needs it.** It is never in `settings.json` (that whole file is sent to the screen on every load).
   It is never returned to the screen in full (the last four characters at most), never put in an error message, a
   log, a chat file, Show details or a report.
5. **A lane that reads the process list or watches a folder** (MA, NA) hands the screen numbers and file names it
   already may see, and nothing else: no process name, no command line, no path outside Steam's screenshot folders.
   It checks its permission before it reads. The security reviewer reads it before it lands.
6. **A lane built from a board 9 pick builds the picked card's words exactly,** read from the live page, not from
   the plan's summary of them. If the card's words cannot be built as drawn, stop and report.
7. **A screen or D-pad lane starts from the Deck's measurement,** which your task text carries. No measurement in
   your task text means you were started too early: stop and say so.
8. **Settings belong to lane S1.** No other lane adds, renames or removes a stored value. If your work needs one that
   S1 did not add, stop and report.
9. **Your work is audited before it lands** (a second reader, Fable at high). In your report, name the one test that
   fails without your change at the level the Deck check looks at, and the line it guards.
10. **Never touch** plan 110, its asset files (this page included), the roadmap files, the testing documents, the
    changelog, the decisions file, `docs/demos/`, or the Steam Deck. Never `git stash`, never switch branches, never
    push. The bookkeeper is the exception for the roadmap, testing, changelog and decisions files.
11. **Plain words** in every label, message, commit message and report. Your report ends with one line the
    maintainer could read: what a person will notice.
12. **Two ratchet counts are at their best today** (measured 2026-12-05 with `scripts/ratchet.py`'s own functions):
    back-end methods the screen never calls, 1; screen exports nobody uses, 21. So a new back-end method lands with
    its screen caller, and a new screen export with its first user, in the same landing. A Python module with no
    caller yet is fine.
13. **Nothing new is passed to a tab** (`105-helper-rules.md` rule 4: the count may only shrink; 201 today by
    `node scripts/shell_seam.mjs`). A value reaches a tab through a published-value file in the shape of
    `src/features/settings/openSectionsAsYouWalkSignal.ts`, written by the lane whose row first reads it. If that
    cannot work, stop and report.
14. **Three files are nearly full, and each lane has a share** (`scripts/growth_limits.json`; code lines, comments
    and docstrings not counted): `main.py` 1685 of 1710 (AJ 8, NA 6, MA 3, WE 2);
    `py_modules/backend/ask/game_ai_request.py` 792 of 800 (WD 5, AJ 2);
    `py_modules/backend/answer/transparency_service.py` 793 of 800 (AF1 3, WF 3). A lane not named there adds
    nothing to those files. Going over your share means stop and report; never raise a limit. New code goes into a
    new file.
