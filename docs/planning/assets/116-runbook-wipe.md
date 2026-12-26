# Plan 116, the wipe block: what is different from plan 114's list

Written 2026-12-24 by the planning chat. **The steps are plan 114's**, [114-runbook-block-8-wipe.md](114-runbook-block-8-wipe.md) (from `.scratch/p114/runbook-block-8.md`, read by the
auditor on 23 December: go, with seven changes, all put in). This page only holds what changes. Where the two disagree, this page wins. Driver: Opus 5.6 medium, one driver from
start to end.

**Before go, the auditor reads both pages against the code of that day.** The wipe itself did not change between 23 December and `050cef178`: the only commits that touched its files are `33513ea92` (unused
imports) and `df9b0c97d` (Stop). To check again: `git log 050cef178..HEAD -- main.py py_modules/backend/ollama/local_ollama_teardown_service.py py_modules/backend/search/intent_pack_service.py`.

## The maintainer's go must name these

- A full wipe of bonsAI on the Deck, backed up first and put back after.
- The released bonsAI 0.6.0, downloaded by Decky from the project's own GitHub page (3 MB), and today's build put back after.
- Decky's own settings: Developer mode is switched on for this, and back to how it was.
- The new notes library (the test copy, not published), put on for ten minutes under 0.6.0.

Without a yes for the second and third line, step 6 runs as plan 114 wrote it.

## Changes, step by step

**Step 0.** The build in the old text is old. The task text names the build of the day. Plan 114 must have finished: section 1 of its handover says YES. Steam must be online again (plan 114 used Steam's offline mode on
24 December): read it, change nothing without the session's word.

**Step 1.** The archive's name is `Documents\bonsAI-private-backups\plan116\wipe-<HHMM>.tar`. Two more things go into it: `~/homebrew/plugins/bonsAI` (the test build as it stands) and Decky's own settings file
(`~/homebrew/settings/loader.json`). If the first cannot be read whole, the build's fingerprint and the copy on this PC are enough.

**Step 4, one more read: P111-TL-SUGGESTED-FOSS.** With no AI model on the Deck, open the AI models box after "Not now". "Open source only" on: the suggested model is open source (`qwen3.5:4b` when this was written) and not
dimmed. Switch it off: the suggestion is as before. Switch it back on. No "Pull". The row asks for the Deck's own screen. Write "outside monitor" and leave that half open, unless the cable is out at that moment.

**Step 6 becomes README-INSTALL-01: the install as a new person would do it.**
1. Still wiped. The test build's plugin folder is in the archive and on this PC.
2. By presses, from the README's own words: `...`, Decky, the gear, General, "Developer mode" on, Developer, "Install Plugin from URL". Write down every word that is different from the README. That is a finding too.
3. The link goes into the field by script, with "written by script" in the evidence: `https://github.com/qd313/bonsAI/releases/latest/download/bonsAI.zip`. Read it back, letter for letter. Press Install, read what
   Decky asks, confirm.
4. **Pass, first half:** Decky says it is installed, bonsAI stands in the list, and it opens in this Steam. Pictures: the list, its first popup, every tab once, a D-pad walk on Main. An empty panel or an error is the answer
   and not a fault of the try. Then go to step 7.
5. The AI back in its place now, not in step 7: everything from `~/p114-aside` as plan 114's step 7.1 says. In the first popup: what does it offer when the AI is already there? Read only.
6. **Pass, second half:** one ordinary question gets an answer on 0.6.0.
7. **"Works with the released plugin".** The new library goes in from the copy (block 6B's install steps, part 2, without a download). Five questions from the list the helper made (lane RL). **Pass:** each gets an answer, each names the note the list says,
   no error in the log. The library goes out again.
8. Developer mode in Decky as it was. The session puts today's build back. Fingerprint checked.

**Step 7 and 8** as written. The AI is already back, so 7.1 is only read again. In step 8 also: Decky's list shows one bonsAI, not two.

## If it goes wrong

- **Decky refuses the link or asks for something not written here:** picture, Cancel, plan 114's step 6 instead.
- **0.6.0 starts a download by itself:** Stop on its bar, write it down, go to step 7.
- **Anything asks for a password or a PIN:** Cancel and tell the session.
