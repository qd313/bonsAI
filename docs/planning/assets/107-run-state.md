# Plan 107: where the run stands (the pick-up file)

Written by the chat running [plan 107](../107-bugs-and-verify-toward-zero-third-sweep.md), at the maintainer's request
(2026-11-19: "write down the state of the plan implementation so it can pick up where it left off"). It is rewritten
after every landing batch and every Deck block. A chat that picks the run up reads this file, then the plan's run
log (section 15), then carries on from "What to do next".

**Last written: 2026-11-19, 23:55 EST.**

## Newest changes (read these before the sections below, which they overrule)

**LAST NOTE (20 Nov, about 21:15 EST): PLAN 107 IS FINISHED. Nothing below this note needs doing. The report is section 16 of the plan.**

- Forty-four pieces are on `experimental`; nothing is pushed; the library is not published. The Deck carries build `34dfb8d91fac` (commit `b7711f8e3`; later commits changed only tests and documents).
- The Deck is handed back: the maintainer's four chats, settings and notes are there (checked by fingerprint after the put-back), the Hollow Knight chat is open, the mode chip reads Speed, the performance overlay is at level 3, the AI is unloaded, no hold is left. Left on the Deck on purpose: `~/p107w-backup.tgz`, `~/p107w-notes.json`, `~/p107w-logs.tgz` and day one's `~/p107-settings-backup.*` and `~/p107-chat-slots-backup`; copies on this PC in `C:\Users\still\p107-deck-backup\`.
- The checks page has the round "Plan 107 (20 Nov)".
- What is open is listed in the report (16.1 what needs the maintainer, 16.3 Deck checks still owed, 16.4 what could not run, 16.6 the yes-or-no list).
- Working copies under `.claude/worktrees/p107-*` are all landed; they can be pruned with the repo's own tool when the maintainer wishes (never with `git worktree remove`).


**Ninth note, 20 Nov 20:05 EST: the put-back is done and checked; VE landed and is on the Deck (deployed 20:08, hash 34dfb8d91fac); Deck driver S3 runs the small rows since 20:10 (folded from the newest-state file).**

**Written 2026-11-20, real clock 20:05 EST. THE PUT-BACK IS DONE AND CHECKED. The maintainer's data is back on the Deck.**

- **W3 (19:56 to 20:02), handover `107-handover-W3.md`, evidence `plan107-P107-W-PUTBACK.json`: every line PASS.** Models, the
  library 2026.11.10 through the plugin's own button, 45 settings keys with nothing differing from the notes taken before the
  wipe, five chats, the notes file, the four permission switches ON, mode chip Strategy, the help chip dismissed, chips
  drawing, ten browser keys back (written by script AFTER the reload: a write before the reload was lost). One reload.
  **The session checked it itself at 20:02:** the settings file, the notes file, the index and all five chat files on the
  Deck have the same fingerprints as in the archive.
- **The outside screen was live during W3** (Big Picture page 1500 x 844); W1 and W2 had the Deck's own screen. Every later
  driver reads the screen first. Block Z's ring part wants the Deck's own screen.
- **W2b (19:44 to 19:55):** P105-STARTER-VOICE-01 PASS; P107-SM-SPEECH-PROGRESS-01 PASS (0, 41, 108 of 148 MB);
  P107-VOICE-MODEL-STOP-01 stop half PASS (script click at 59 of 148 MB, card gone 376 ms later, no part file);
  P107-SLOW-ANSWER-LINE-01 UNCLEAR (the first answer took 10 s, the line rightly did not show; picture still owed).
  New finding, fixed by lane VE: after that stop the section said "Engine: whisper-cli not installed" with a whole engine.
- **W2a (19:37 to 19:42):** P105-FIRST-RUN-STEPS-01 all seven letters PASS (3.5 minutes; N1 21 presses, N2 24); the second
  Clear all data PASS, "from the press" UNCLEAR. New finding, fixed by lane O3: the setup card's site list left out
  githubusercontent.com.
- **Landed since the eighth note:** O3 `773c1c180` (deployed 19:55, hash `34dfb8d91fac`); VE `b7711f8e3` (security read: safe
  to land as is; its landing checks were still running at 20:05: read `land-queue-ve.out` in the session's scratch folder;
  NOT yet on the Deck). Forty-one pieces once VE's checks pass.
- **Usage at 19:57:** five-hour window 14 percent (resets 00:10; timer at 00:12); the week 69; Fable's own week 92.
- **Still on the Deck for the session to delete at the very end** (only after the report is written): `~/p107w-stage`,
  `~/p107w-postwipe`, `~/p107w-dryrun`, `~/p107-voice-bin-backup`, `~/p107-voice-models-backup`. The archive
  `~/p107w-backup.tgz`, its notes and logs, block 0's `~/p107-*` backups and the PC copies STAY for the maintainer.
- **Next, in order:**
  1. When VE's landing ends: deploy (no driver on the Deck), read the hash.
  2. One driver for small owed rows: VE's check (Reinstall, script stop at the model, the section must read "Engine:
     whisper-cli ready" and "Model: base.en not downloaded", then Install to the end); A2's row 15 ("Sum up this chat" reads
     "Summing up" at the press) and row 16 (ten chats, none open) from `107-runbook-A2.md` lines 229-249 and 276-318.
  3. Block Z from `107-runbook-Z.md` (God of War, app 1593500).
  4. The end block: overlay back to level 3, mode chip back to Speed (block 0's state), the maintainer's chat open, the test
     chat and test chips deleted, the scratch above deleted, AI unloaded, holds released (`deck_restorePowerSettings`).
  5. Bookkeeper sweep K6 (W1, W2a, W2b, W3, O3, SM's proof, VE, Z, the end); `verify.py --quick`; the report (plan section
     16; it must say the dry run replaced the stand-in rehearsal); the checks page round "Plan 107".
  6. Left for the report's "not done" list unless time allows: A2's row 19, second opinion 4's cases 5 and 3-4, the free-play
     sweep, the ghost-strip try, block R (README clips), the slow-answer picture, 36b, the LT route of the unreadable chat.


**Eighth note (20 Nov, real clock 19:40 EST). THE DECK IS WIPED AND IS BEING SET UP AGAIN. Thirty-nine pieces are in (lane SM `350db9c5c`, sweep K5 `ea30fe65e`). Nothing is pushed. The Deck carries build `ea30fe65e`, hash `e7478cc84df3` (the page file did not change; SM is back-end only).**

- **THE MAINTAINER'S DATA IS IN THE BACKUP UNTIL W3 PUTS IT BACK.** On the Deck: `~/p107w-backup.tgz` (217,724,381 bytes, sha256 starts `2fa11d2c8964`, made 19:14:14), `~/p107w-notes.json`, `~/p107w-logs.tgz`, `~/p107w-dryrun` (the dry run's scratch folder). On this PC: `C:\Users\still\p107-deck-backup\wipe\` (the same archive, the notes, the logs, `p107w-browser-keys.json`). The session checked the PC copy itself: five readable chats, the settings file there. Block 0's older `~/p107-*` backups also still exist. **If this chat stops here, the next one must run W3 (the put-back) before anything else on the Deck.**
- **Usage at 19:12:** the five-hour window reset (3 percent); next reset 00:10, a timer wakes the chat at 00:12. Fable's own week 90.
- **W1 (19:13 to 19:25), handover `107-handover-W1.md`:** P107-W-BACKUP PASS (the dry run of the put-back passed: it replaced the stand-in rehearsal); CANCEL1118-CLEAR-ALL PASS, "within 100 ms of the press" UNCLEAR (press not stamped; the whole wipe took under a second); P104-M5-WARNING-FOCUS other half PASS; the starter box with downloads off (P103-STARTER-BOX-01 path b, P107-N1-SHORT-BOX-01): fits, nothing scrolls, every site named, 102 words against the step list's 59 to 95 (for the report, not a bug), the ring's return after Cancel UNCLEAR, 36b not run. Learned: "Clear all data..." is to the RIGHT of "Clear cache...", not below.
- **Lane SM landed:** the speech model's line read "0 of 148 MB" because curl does the download and reported nothing; a watcher of the half file's size now reports the percent. Deck proof is asked of W2a (row `P107-SM-SPEECH-PROGRESS-01`).
- **Running since 19:37:** Deck driver W2a (the second Clear all data, then row 34, the whole first-time setup, about 7 GB; it stops when the card says the AI is ready; it asks no question). Handover `107-handover-W2.md`.
- **Next, in order:**
  1. W2b, a fresh driver: rows 37 (the starter set's voice engine; the microphone) and 38 (the first, cold answer and its "prefer GPU" line), "W2 end of part". Runbook W lines for rows 37, 38.
  2. W3, a fresh driver: row 39, the put-back. Task text must say: "browser keys may be written by script"; "restore the chat that was open at W1 (the test chat)"; the list of names the dry run restored (`bonsai_feedback.jsonl chat_slots intent_packs.json rag_demote.json seed-knowledge-base settings.json strategy_checklist_session.json user_notes.json`); the archive and notes names `p107w-backup.tgz` and `p107w-notes.json`.
  3. Then the session checks the put-back itself (five chats, 45 keys, the library 2026.11.10).
  4. A driver for the small owed rows; block Z (`107-runbook-Z.md`); the end block (overlay back to level 3: the wipe may have changed it, read it; the mode chip back to Speed; the maintainer's chat open; test chat and chips deleted; the `~/p107w-*` scratch and the two voice copies deleted only after the put-back is checked; AI unloaded; hold released).
  5. Bookkeeper sweep K6 (W1, W2, W3, Z, lane SM's Deck proof); `verify.py --quick`; the report; the checks page round.


**Seventh note (20 Nov, real clock 16:25 EST; the sixth note's "16:35" ran ten minutes ahead). WAITING FOR THE 19:10 RESET: the five-hour window is at 76 percent, past the plan's 75 line, so no helper starts before the reset. A timer wakes the chat at 19:12. Nothing is running. The week 67; Fable's own week 90.**

- **Deck block C2c (16:12 to 16:24), handover `107-handover-C2c.md`, build `e7478cc84df3`:** CANCEL1118-PULL-EARLY PASS (click 655 ms after the Cancel control existed, no megabytes yet, card gone 326 ms later, nothing left; press made by script); P107-O2-CARD-SITES-01 PASS ("From ollama.com, github.com and 3 more"); P107-X2-CANCEL-ROUTES-01 About half PASS (one Down from the last link lands on Cancel, Up returns, A cancels, nothing left); P107-VOICE-MODEL-STOP-01: the stop half UNCLEAR, the finish half PASS. **New finding:** during a Reinstall the speech model's line read "0 of 148 MB" for the whole 3.6 seconds and never moved, so the timed stop never fired. Owed: file it (bookkeeper) and give it one helper look after the reset.
- **Second opinion 5 (Opus high), saved as `107-second-opinion-5-wipe.md`: run the wipe, with six changes.** All six are written into `107-runbook-W.md` (its top section lists them): a dry run of the put-back in a scratch folder (row 32 step 6b; it replaces the stand-in rehearsal: SAY SO IN THE REPORT), a second small archive with the logs and Ollama's key pair (step 3b), one archive name all the way through, no "late copy" (repeat row 32 instead), the put-back skips `pull_in_flight.json` and `*.tmp`, the library version is checked before the files are restored, and the compare script runs before any second copy of the settings file.
- **At 19:12, in this order:**
  1. Read usage. Start Deck driver W1 (Sonnet medium): `107-runbook-W.md` facts box, W1.0 and row 32 only, to the STOP LINE. Task text: build `e7478cc84df3` (commit `2369ed392`); read `107-handover-C2c.md`; do not go past the stop line.
  2. Read W1's backup numbers at once (the wipe must start within 60 minutes of the archive). If they are right, send the same driver on (or start a fresh one) with the sentence "the session has read the backup numbers" for rows 33, 35, 36a and 36b.
  3. W2 (a fresh driver): the second Clear all data, row 34 (first-time setup, about 7 GB), rows 37 and 38.
  4. W3 (a fresh driver): row 39, the put-back; its task text says "browser keys may be written by script" and "restore the chat that was open at W1".
  5. While the Deck downloads in W2 nothing else can use it. In parallel (no Deck): one Sonnet medium helper for the "0 of 148 MB" line; the bookkeeper sweep K5 for everything after K4 (C2a, C2b, C2c, lane O2, second opinion 5).
  6. Then: a driver for the small owed rows (A2's rows 15, 19, 16; second opinion 4's cases 5 and 3-4; free play; the ghost strip); block Z from `107-runbook-Z.md` (read it first; the session has not); the end block; the last bookkeeper sweep; `verify.py --quick`; the report; the checks page round.


**Sixth note (20 Nov, real clock 16:35 EST). Thirty-seven pieces are in: lane O2 landed as `2369ed392` (the download card's small line now ends "and 3 more"). Nothing is pushed. The Deck carries build `2369ed392`, hash `e7478cc84df3` (deployed 16:10, no driver was on the Deck).**

- **Usage at 16:33:** five-hour window 73 percent (resets 19:10; the timer wakes the chat at 19:12): NO NEW HELPER until the reset once it passes 75. The week 67. Fable's own week 89 (the maintainer was asked again at 15:50; no answer).
- **Deck block C2b (16:00 to 16:06), handover `107-handover-C2b.md`:** CANCEL1118-VOICE-CANCEL PASS (669 ms; nothing left); P107-R1-REINSTALL-01 PASS on both halves, the size line UNCLEAR (the 500 MB build image was already on the Deck, so only the 148 MB speech model downloaded); P107-V1-VOICE-BUILD-01 PASS; P107-V2-VOICE-RECORD-01 PASS (voice input recorded right after the build). Whole Reinstall: about 91 seconds. For the report: a cancelled Reinstall leaves no engine and no speech model (the line says to press Install); the plain Install after the cancel opened no download box (the sites were seen seconds before); `deck_walkTo` "Voice input" misses the microphone control (it is one Left of Ask).
- **Running:** Deck driver C2c since 16:12 (row 28 early cancel with `qwen3:1.7b`; the About tab's Cancel route; lane O2's card line, row `P107-O2-CARD-SITES-01`; row 31 the speech model stop through Reinstall; handover `107-handover-C2c.md`). Second opinion 5 (Opus high, to spare Fable's week): is `107-runbook-W.md` safe without the stand-in rehearsal; its answer goes to `107-second-opinion-5-wipe.md` in the workshop.
- **New step lists, written by a compiler helper, read by the session only in part so far:** `107-runbook-W.md` (the wipe in three parts W1, W2, W3, with a STOP LINE after the backup: the session reads the backup's numbers before the wipe) and `107-runbook-Z.md` (God of War; app id 1593500). The session's answers to W's open questions: keep the second Clear all data at the start of W2; allow 36b; the browser keys may be written back by one page script (say "browser keys may be written by script" in W3's task text); W3 restores the chat open at W1 and the end block switches to the maintainer's chat.
- **Next, in order (after the 19:10 reset unless the window still has room):** read C2c's results; apply second opinion 5's changes to runbook W; W1 (backup, STOP, the session reads the numbers, then the wipe and rows 35, 36), W2 (first-time setup, about 7 GB), W3 (put back); a driver for the small owed rows (A2's rows 15, 19, 16; second opinion 4's cases 5 and 3-4; free play; the ghost strip); Z; the end block; the last bookkeeper sweep (everything after K4: C2a, C2b, C2c, O2, W, Z); `verify.py --quick`; the report; the checks page round.
- **On the Deck to delete at the very end (the session's word needed):** `~/p107-voice-bin-backup`, `~/p107-voice-models-backup`, and later the `~/p107w-*` files of the wipe. Block 0's `~/p107-*` backups stay for the maintainer.


**Fifth note (20 Nov, real clock 16:10 EST). Thirty-six pieces are in (K4, the paperwork up to block B4, landed as `aa57ac2d9`). Nothing is pushed. The Deck still carries build `606388d72` (hash `42be46176abc`): K4 was documents only.**

- **Usage at 15:57:** five-hour window 64 percent (resets 19:10; a timer wakes the chat at 19:12); the week 65; Fable's own week 88. The maintainer has been asked again whether a fresh Opus chat takes over; no answer. This chat was compacted at about 15:45 and is small again.
- **Deck block B4 (15:33 to 15:47), handover `107-handover-B4.md`:** "AI & models" PASS; "Update Ollama?" PASS; Cancel routes PASS on Permissions and Search; X stops nothing PASS; the unreadable chat by the + route PASS (the LT new-chat-spot route is still not shown on the Deck). All written into the testing rows by K4.
- **Deck block C2a (about 15:50 to 16:00), handover `107-handover-C2a.md`:**
  - The one real Ollama update is USED: `P105-OLLAMA-BUTTONS-01` second half PASS (box named five sites and about 1.5 GB, 51 seconds, ring back on Update, 0.40.16 before and after, both models kept, spare folder gone, the log names release-assets.githubusercontent.com, the AI answered).
  - `P107-O1-UPDATE-CARD-01` FAIL on one point: megabytes rose (36 to 1513 of 1545 MB) but the card's small line read "From ollama.com, github.com and ollama.ai" and left out githubusercontent.com and cloudflarestorage.com. Lane O2 (Sonnet medium, `refactor/p107-o2`, base `aa57ac2d9`) makes that line end "and N more"; land with `land_queue2.sh refactor/p107-o2@aa57ac2d9`. Whether the card should have room for every name is a call for the maintainer (needs a drawing).
  - About tab's Cancel route: the bar picture PASSES (a Cancel button, no X sign); the route itself is UNCLEAR: the 0.5 GB test model downloads in 9 to 15 seconds, too fast. Use `qwen3:1.7b` (1.4 GB) next time, together with row 28.
- **Running since 16:05:** Deck driver C2b (the voice engine: Reinstall, Cancel while building, then to the end; rows CANCEL1118-VOICE-CANCEL, P107-R1-REINSTALL-01, P107-V1-VOICE-BUILD-01, P107-V2-VOICE-RECORD-01; handover `107-handover-C2b.md`; it makes safety copies `~/p107-voice-bin-backup` and `~/p107-voice-models-backup` on the Deck, to delete at the very end). Lane O2.
- **Next, in order:**
  1. Land O2; deploy only when no driver is on the Deck (never under a driver).
  2. Deck driver C2c: row 28 (early cancel of a model download, `107-runbook-C2.md` lines 162-224), the About route with the same 1.4 GB model, row 31 (the speech model hears a stop: plan it from C2b's stage times; with R1 in the build Reinstall removes the model itself), the starter box (N1) if its button shows.
  3. Deck driver for the small owed rows: A2's rows 15, 19 and 16 (`107-runbook-A2.md` lines 229-318), second opinion 4's cases 5 and 3-4, the free-play sweep, the ghost-strip one-way try.
  4. Blocks W (the wipe; a second opinion first), Z (God of War, "Ask anyway" with L1's measurements), the end (overlay back to level 3, mode chip back to Speed, test chat and chips and the Deck's `~/p107-*` copies deleted only at the maintainer's word for the old backups, AI unloaded, hold released).
  5. A last bookkeeper sweep (everything after K4: C2a, C2b and later blocks, lane O2), `python scripts/verify.py --quick`, the report (plan section 16), the checks page round "Plan 107".


**Fourth window (20 Nov, afternoon), folded in when its landings ended, about 18:40 EST. EVERY PICK FROM MOCK-UP BOARD 6 HAS LANDED. Thirty-five pieces are in; nothing is pushed. Tip `606388d72`, deployed to the Deck: `dist/index.js` hash starts `42be46176abc` (this replaces every older hash below).**

- Landed this window: L1 ("Ask anyway" inside the bubble), R1 (Reinstall really reinstalls; nine commits), K3 (docs), X1 first half ("Update Ollama?" asks first), A4b (the "+ then a broken chat" words), X2 (a Down route to the bar's Cancel on Search, Permissions and About; then X stops nothing), N1 (the short starter box; `cloudflarestorage.com` named on every model download surface), M2 ("AI & models": four sections on the Ollama tab; its branch was rebased onto `0e8070006` after one clash in a test file).
- **No fix helper is running. What is left is Deck work, paperwork and the report:**
  1. Deck checks on this build, in small drivers of three or four checks: X2 (its seven measurements, below); M2 (both states of the first section, the box and the return of the ring, Search for "models", a picture of both states for the maintainer); N1 and X1 (the starter box in its forms with no "More below"; "Update Ollama?" with the ring on Cancel, B returns); A4b (both routes: + and LT; the words "You are still on a new chat."); T1 (needs a chat that really summed itself up: a real long chat, or the maintainer); R1 with V1 and V2 inside block C2 (Reinstall end to end, a Cancel at each of three moments, the record file deleted then the mic refuses); O1's megabytes during the one real Ollama update (block C2); the early-cancel setups; A2 rows 15, 19 and 16; second opinion 4's cases 5 and 3-4; the free-play sweep; the ghost-strip one-way try.
  2. Then blocks R (README clips, if time), W (the wipe, rehearsal on this PC is not possible while the stand-in is parked: the second opinion before the wipe must weigh that), Z (God of War: "Ask anyway", with L1's six extra measurements and the picture on two character colours), and the end (put back: performance overlay to level 3, mode chip to Speed, test chats and models gone, the hold released).
  3. Bookkeeper sweep K4 for everything since K3 (this window's landings and Deck results), then the report (plan section 16), `python scripts/verify.py --quick`, the checks page round "Plan 107".
- **Open with the maintainer (asked, not answered by 18:40):** whether a fresh Opus chat takes over (Fable's own week passed 80 percent; this chat's memory passed 90 percent and compacts by itself at 97).

*(the notes written during the window follow, oldest decisions lower down)*

**Written 2026-11-20, 14:25 EST.** Usage at 14:12: five-hour 0 (resets about 19:10; a timer wakes the chat at
19:12), the week 57, Fable's own week 80 (past the plan's 75 line; the maintainer has been asked and has not
answered). This chat's memory is at 83 percent. The Deck carries build `794f77093` (hash `f34d4993c5ff`).

- **Working since 14:15:** X1 (Sonnet high, `refactor/p107-x1`, base `0452413e7`; needs a security read, then lands,
  then M2 and N1 start); R1's security read (the branch `refactor/p107-r1`, base `db9ed4d1c`, lands after it);
  bookkeeper K3 (`refactor/p107-k3`, base `0452413e7`; docs only); the Deck driver "B2" (the stopped-answer loop,
  the unreadable chat by the LT route, P104-HONEST-03, P104-CROWDING-01; handover `107-handover-B2.md`).
- **L1's second opinion (Fable medium): land as built.** It is queued to land (`refactor/p107-l1`@`db9ed4d1c`, own
  background job). Not blocking, to file: Left from Copy on a warning goes to the words, not back to the button.
  **L1's Deck check (block Z, a heavy game to produce the warning) must also measure:** (1) against the dock: the
  button's rectangle and its ring with the warning as the lowest answer, after Up from the question box and after
  Down from the words, with a picture; (2) after the press: where Steam says the ring is while "Asking…" shows
  and again once the question starts and the button is gone, then that the first Down and Up do something; watch
  for one tall ring round the whole bubble; (3) after the ring has been on the button once, enter the answer from
  above (Down from Retry): it must land on the words; (4) a reloaded warning: leave the chat and reopen: does the
  button show, does Up from the chips reach it; (5) the focused look: the ringed button beside a ringed Helpful on
  two character colours, and Copy's height against the button; (6) Right to Copy, Left back, three Lefts from the
  button, A and B on the button, read from Steam's own report.
- **15:10. L1 has landed. R1 (nine commits, three review fixes in) is landing** (`refactor/p107-r1`@`1eddf9a85`: the
  first try used the wrong base and stopped on an empty pick; it was aborted cleanly and started again).
- **Deck block B2 done on build `794f77093`** (handover `107-handover-B2.md`):
  - The stopped-answer loop: PASS in substance (stop, leave, come back: nothing is drawn under the answer; twelve
    Downs go through the question, the answer's parts and its glossary words to a chip that can be seen, the
    question box, then Ask; never Retry, never the hidden Show details copy, no stop twice). The driver wrote
    UNCLEAR because one landing inside the answer sat 70 px above the one before it (a paragraph after a glossary
    word, after the page scrolled): the session reads that as the normal order inside an answer. Up from the
    question box went chip, Retry, "35 earlier", the chat's name: the answer is skipped going Up (the follow-up
    entry). Control passes (Down from a finished answer's last part lands on Helpful).
  - Made-up bosses (P104-HONEST-03): Grimthak, Zorblax, Quillgrave all open with "I have no specific notes on ...",
    no borrowed words, the "No close match" line, no notes block: PASS. The real-boss control: PASS. **Finding for
    the maintainer:** for Zorblax ("final boss called ...") and Quillgrave the WHOLE answer sits inside a spoiler
    cover, so the admission is hidden until tapped. The typo row ("vortigant in Black Mesa"): the Vortigaunt note
    was not attached and the line showed: first check whether the Deck's published library (2026.11.10) holds a
    Vortigaunt note at all (plan 104's Black Mesa notes may not be published); if it does not, the row could not
    run on this library and is not a fail of the fix.
  - The right note takes third place (P104-CROWDING-01): PASS for both questions by the log ("Lung capacity and
    oysters" third; "Monowire" third). **Finding:** on screen the Cyberpunk notes line read "Quickhacks (+1 more)":
    two of three attached notes shown.
  - The unreadable chat by the LT route: could not run: the chats menu did not list a chat placed by script after
    the plugin loaded (it showed after the + icon in the earlier block). Third try: let the plugin make the chat
    (ask a question in a new chat), then break THAT chat's file, then LT to the new-chat spot and pick it.
  - More findings to file: the chats menu does not list a chat placed after the plugin loaded until + is pressed
    (a rig matter, maybe also a refresh gap); Down on the question box sometimes needs two presses.
- **15:50.** Landed since 15:10: R1 (nine commits), X1's first half "Update Ollama?" (`ba2be01b7`); K3 (docs) is
  landing. **X1's second half did not run:** Search, Permissions and About have no D-pad route to the bar's Cancel,
  so X cannot go yet. Lane **X2** (Opus high, `refactor/p107-x2`, base `40fcc98ae`) builds that route and then
  removes X; it needs a second opinion (Fable medium) and a Deck measurement. Started at 15:35: **M2** (Opus medium,
  `refactor/p107-m2`, base `ba2be01b7`; second opinion) and **N1** (Sonnet medium, `refactor/p107-n1`, base
  `ba2be01b7`; security read; it also names `cloudflarestorage.com`).
- **Deck block B3 done** (handover `107-handover-B3.md`, build `794f77093`): the bar's Cancel on Main PASSES (Down,
  Down from the question box lands on Cancel; Up returns to Ask; A on Cancel could not be judged because the small
  download had finished); "Library ready." goes after a removal and returns after an install: PASS; the "summed
  itself up" row could not run (the placed 94-turn chat did not sum itself up: needs a real long chat or the
  maintainer's eye); **the unreadable chat: the header stays "New chat" and the ring stays, but the toast still
  says "You are back in the chat you were in." on the real Deck, twice: lane A4b is started to find why**
  (evidence `plan107-P107-A4-CHAT-UNREADABLE-01-try3.json`). The driver's broken test chat was removed by the
  session (the Deck holds the maintainer's four chats and the test chat). Findings: in the models box every model
  row that holds the ring is 67 percent visible (the box's legend covers it); pressing + saves an empty "New chat"
  slot that the plugin drops later; Download first asks "Choose download location" with the ring on "Not now".
- **17:10.** Landed: K3, A4b the "+ then a broken chat" words (`991ed4da5` picked). **X2 is finished (four commits on
  `refactor/p107-x2`, base `40fcc98ae`) and its second opinion (Fable medium) says land as is: queued.** It gives
  Search, Permissions and About a Down route from the tab's last stop to the bar's Cancel, then removes X
  everywhere. No state without a D-pad route was found in the code; three are unproven: Permissions under parental
  controls (greyed switches: does the ring land on them on the Deck), Main with the mode or paperclip menu open (B
  first), a tab rebuilt while the ring is on Cancel (the way back may lose the ring). Tidy-up to file: the unused
  X-sign style in `jobLook.ts` lines 123-136; `docs/roadmap.md` lines 64 and 247 still say "Cancel X" (bookkeeper).
  **X2's Deck check (use a larger model or "Update AI & models" so the bar lasts a minute; A on Cancel is ignored
  for the first half second):** (1) Permissions: Down from Internet downloads lands on Cancel and is still there
  300 ms later; Up returns; Down and B returns; (2) Search in three shapes (notes listed; a word that matches
  nothing; a note open): Down from the last stop lands on Cancel, Up returns to it; (3) About: Down from "Bugs &
  Feature Requests" and from the QR code each land on Cancel, Up returns to the one left; (4) A on Cancel stops the
  job; (5) X on Cancel, on the job card's Cancel, in a tab body and on Main while a job runs: the job keeps
  running, nothing opens, the ring does not move; a picture with no X sign beside either Cancel; (6) Quick Access
  closed and reopened mid-job with the ring on Cancel; (7) parental controls: not measurable by the rig (no PIN):
  the maintainer's list.
- **N1 is finished** (two commits on `refactor/p107-n1`, base `ba2be01b7`) and with the security reviewer. It may
  clash with M2 in `OllamaWhereAiRunsSection.constants.tsx` (N1 removed two unused hint constants): land N1 first,
  re-read M2 against it. **M2** is still working (Opus medium; then a second opinion).

---

**Third window, folded in at the end of its landings (20 Nov, about 11:20 EST). Everything queued has landed: C1, K2, FL, V2, D3, M3, KC switched on, KB switched on, M1. Tip `794f77093`. That tip was deployed to the Deck: `dist/index.js` hash starts `f34d4993c5ff` (this replaces every older hash below). Twenty-eight pieces are in; nothing is pushed. Waiting: L1 (second opinion), R1 (security read), X1 then M2 and N1 (not started).**

**Written 2026-11-20, 09:50 EST.** Usage: five-hour 58 (resets about 14:10; a timer wakes the chat at 14:12), the
week 52, **Fable's own week 75: the plan's line.** The maintainer has been asked whether a fresh Opus chat should
take over from this file. This chat's memory is at 78 percent (the maintainer wanted a compact at 75; only they can
type `/compact`). Until they answer: no new Fable work except what the plan requires before a landing.

## If a fresh chat takes over

Read this file, then `107-run-state.md`, then the plan's run log. The old chat's helpers cannot be resumed from a
new chat: their work is in their copies (`.claude/worktrees/p107-<lane>`, branch `refactor/p107-<lane>`). First
check that no landing job is running (`tasklist | grep -i bash` is not enough: look for a file `queue.busy` in the
old chat's scratch folder and for `.git/CHERRY_PICK_HEAD`), that nobody drives the Deck (`deck_status`), and tell
the maintainer to stop the old chat.

## The Deck

Build `07d48537d` (hash `83f8057afdba`), library 2026.11.10, Ollama 0.40.16, two models, Internet downloads ON,
notes 0, test chat "Say hello in one short sentence for plan 107." (id `18ee83cd-1a2f-4db0-9303-3a2545de1262`),
AI unloaded, hold to about 17:35 EST. **To put back at the very end:** Steam's performance overlay to level 3 (it is
Off), the mode chip to Speed (it is Strategy). Backups: `~/p107-settings-backup.tgz`, `.json`,
`~/p107-chat-slots-backup` on the Deck; `C:\Users\still\p107-deck-backup\` on this PC.
**Drivers run out of working memory after about four checks:** give each driver three or four checks, named
sections of a runbook only, single presses and small reads.

## Landing line (each its own background job, taking turns; `land_queue2.sh <branch>@<base>`)

Landed this window: C1 the card line, the bookkeeper's K2, FL the stopped-answer loop (tip `c86ff0af6` or later).
Waiting in line or landing: KC's switch-on commit (`refactor/p107-kc`@`2f347da2a`), V2 (`refactor/p107-v2`@
`02f689114`, eleven commits), D3 the leftover "Library ready." line (`refactor/p107-d3`@`1b3f6b335`).
**After they land: deploy the tip to the Deck (no driver running, no landing running) and give the hash to the next
driver.**

## Helpers still working

- **M1** community copies (`refactor/p107-m1`, base `333de0ade`): making the two reviewers' changes (Update skips
  community copies; truer words; a reason line on the reply's chip; the guide and the troubleshooting table). Then
  it lands. For the maintainer, not fixed: a copy counts as "a copy of a known family" when its name only starts
  like one (`someone/phi-anything`).
- **M3** the bar's Cancel on Main (`refactor/p107-m3`, base `885c331b4`): second opinion said land; making two
  additions (Cancel reachable with a screenshot attached; the way back does not cross tabs). Then it lands, then
  **X1 starts** (Update asks first, with the size, the ring on Cancel, and it must ask about or skip community
  copies; X stops nothing on any tab and the small X sign goes; Sonnet high; security read), then M2 and N1.
- **The official search measurements for KB** run as a background script (`kb_confirm.sh` in the old chat's scratch
  folder; results in its `kb-confirm` folder: `eval-on.txt`, `gate-off.txt`, `gate-on.txt`). KB's one commit is
  `a757c482a` on `refactor/p107-kb` (base `244f4b211`), switched on. **Land it only if the official numbers agree
  with the helper's:** search test, right note in the first three 1,411 of 1,537 and first 1,170; the plugin's own
  search +15 right-note asks, 0 lost, 0 new "No close match" lines. If they agree: land switched on, Deck row
  P104-CROWDING-01 (two questions in the helper's report: GTA San Andreas "hold my breath longer" attaches "Lung
  capacity and oysters" third; Cyberpunk 2077 "glowing wire" attaches "Monowire" third). If not: land nothing, the
  bug stays open with the numbers.

## Deck results since the saved file (evidence `plan107-*.json`; handovers `107-handover-C1.md`, `-C1b.md`, `-A2b.md`)

- Pass: Clear keeps "Was this helpful?" (A2, both tries); the typed-name field (P1: two Lefts reach it, the third
  holds, A brings the keyboard, nothing downloads, B closes the row); "Library ready." with one tick after an
  install; Remove dims a note's row at once (23 ms); the notes list by D-pad and a note for another game not read
  (P90-NOTE-READ, both halves); a game with no notes gets no card and no borrowed words (Stardew Valley, twice).
- Measured: Stop mid-answer: words stay, notice within about 0.4 s (press not stamped, so not a strict pass);
  M-WATCH nothing late; M-BAR partly.
- Unclear or could not run: "Saving…" on Keep and the switch flip (the press could not be stamped); "Removing the
  library…" (the menu closes while the box is up and the removal is over before it reopens); a cover the plugin
  opens itself (not produced, third night: maintainer's list); cancel part way through a library download (5.9 MB,
  1.5 s: cannot be produced); the Pyro chip (not run yet); typing a model name by the rig (not possible).
- Findings: after a removal "Library ready." stayed (fixed in D3); in the typed-name row Up or Down out of the
  field and back lands on the close button, not the field; the notes sheet lists all notes, not only the ones the
  answer read (check if by design); a Steam friend popup can cover the panel's bottom edge in a picture.

## Still to do

- **Deck, small drivers:** (1) after the deploy: FL's check and T1's check (state file entries above and in the
  saved file), D3's check, KC's P104-HONEST-03 rows and the "vortigant" typo row; (2) S1's Pyro answers and the
  agent chip picture, A4 the unreadable chat, KA's Hunter question if the library holds the note; (3) A2's rows 15,
  19 and 16; (4) M3's bar check after it lands (start a small model pull for the bar; about eight seconds of bar);
  (5) second opinion 4's cases 1, 5 and 3-4, the free-play sweep; (6) block C2 (`107-runbook-C2.md`: the real
  Ollama update with O1's megabytes, the voice engine with V1 and V2 and then R1, the speech model, the early
  cancel); (7) the ghost-strip one-way try; (8) R, W, Z and the end as the plan orders them.
- **Lanes not started:** R1 (after V2 lands; notes in `workshop:planning/assets/107-r1-notes-from-reviews.md`), X1
  (after M3), M2 (after X1; Opus medium; second opinion), N1 (after M1 and X1; must name the Cloudflare storage
  site), L1 (FL has landed, so it can start: Opus medium; second opinion; "Ask anyway" inside the warning's bubble).
- **Bookkeeper sweep K3:** everything since K2 (landings, the Deck results above, findings, KB and KC's outcomes).
- **For the maintainer:** the Opus question; the job card's "From ..." line (to be drawn); the ending cover's
  follow-up choice outside the cover; community-copy family matching; KC switched on costs two right notes; KB's
  one-question margin; the checks only tests can prove (the yes-or-no list).

## 10:20 update (five-hour 75: no new helpers until the 14:10 reset; Fable's week 76; this chat's memory 82)

- Landed since 09:50: FL, V2, D3 (tip moves on; read `git log`). Landing in turn, own background jobs: M3
  (`refactor/p107-m3`@`885c331b4`, three commits), then KC's switch-on (`refactor/p107-kc`@`2f347da2a`), KB
  (`refactor/p107-kb`@`244f4b211`, one commit, switched on: the official measurements agreed: 1,526 to 1,541
  right-note asks, 0 lost, the first note changed on 0 asks, 0 new lines; search test 92.7 percent), M1
  (`refactor/p107-m1`@`333de0ade`, nine commits, both reviewers' changes in).
- **L1 is finished and waits for its second opinion** (Fable medium; the change is saved as `l1-code.diff` in the
  old chat's scratch folder; branch `refactor/p107-l1`, base `db9ed4d1c`, three commits `7b50df36f`, `b4bd46e77`,
  `29d5b1830`). Ask: does the button inside the bubble hold on the Deck (the foot slot, the ring, the walk both
  ways, the newest-turn rule), then land. Its Deck check needs the low-memory warning (a heavy game): block Z, and a
  picture on two character colours for the maintainer.
- **Working:** R1 Reinstall (Sonnet high, `refactor/p107-r1`, base `db9ed4d1c`; needs a security read), and the
  Deck driver "B1" (the Pyro chip, the unreadable chat, the Hunter question, second opinion 4's case 1; handover
  `107-handover-B1.md`). The Deck still carries build `07d48537d`.
- **At the reset, in this order:** L1's second opinion; X1 (after M3 has landed: Update asks first with the size and
  the ring on Cancel, and must ask about or skip community copies; X stops nothing on any tab and the small X sign
  goes; check every Cancel is reachable by the D-pad first; Sonnet high; security read); R1's security read;
  deploy the tip and run the Deck checks for FL, T1, D3, KC (P104-HONEST-03 and the "vortigant" row), KB
  (P104-CROWDING-01), M3's bar and M1's name box; bookkeeper sweep K3; then M2 and N1 after X1.
- **10:45.** R1 is finished (six commits on `refactor/p107-r1`, base `db9ed4d1c`: `9e5a7ecb9` to `9303e28cc`) and
  waits for its security read at the reset (the change is saved as `r1-code-py.diff` and `r1-code-src.diff` in the
  old chat's scratch folder). Reinstall now asks every time ("Reinstall the voice engine?", about 650 MB in all),
  removes the engine and the chosen speech model and the build image, then runs the same install. It touched
  `main.py` (one new argument) and three screen files outside the voice folder. Its Deck check: list `voice_bin/`,
  `voice_models/`, the aside and staging folders and `podman images` before and after; a Cancel at each of three
  moments (removal, build, model download) then Install recovers; also `ls -ld` on `voice_bin` to see who owns it.
- **11:05. Deck block B1 done** (handover `107-handover-B1.md`; evidence `plan107-P107-S1-PYRO-CHIP-01.json`,
  `-A4-CHAT-UNREADABLE-01.json`, `-KA-HUNTER-01.json`, `plan107-P106-SECTIONS-ABOVE-RING-01.json`). M3 has landed.
  - Pyro chip: PASS (none of six answers ends with one of the five fixed lines; a chip on one of six; two chip
    pictures saved, which also serve CHIP-BUTTON-06). **For the maintainer:** three of the six Pyro answers end
    with the AI's own sentence telling the player to "check out the bonsAI repository" (not one of the five lines).
  - Unreadable chat: the header stayed "New chat" and the ring stayed on the chat's name, and a healthy chat opened
    after. But the toast's second line read "You are back in the chat you were in.", not "You are still on a new
    chat.": the driver reached "New chat" with the + icon (an unsaved new chat), not with LT past the newest chat
    (the new-chat spot the fix covers). **To do:** run the check again by the LT route; and a small follow-up: after
    + the words should also say "You are still on a new chat." (`useChatSlots.ts`, `goBackTo`).
  - Hunter note: the fix's own question attaches "Playing as the Hunter" first: PASS. A second wording with no
    "on the infected team" phrase put it second: that is outside the fix's rule, not a fail of it; note it.
  - Second opinion 4's case 1 (a section opening above the ring at the page's end): not produced in three rounds
    (the page was never at its end): the maintainer's yes-or-no list.
  - Driver notes: the character row read "Random" with no character picked (Random had to be turned off to pick
    Pyro and was turned back on); the library's notes table has a `name` column (the runbook's query guessed
    wrong); the chat counter read "chat 2 of 6" for a while after a placed chat was removed, then corrected itself
    (a finding to file).

---

*(older entries follow)*

- **09:15 (20 Nov), after the second reset.** Everything queued landed while paused: O1, KE, S1, T9, KC with its switch off (`8e1179eac`), T1 (tip `07d48537d`). The tip was deployed to the Deck at 09:13 (hash below in the Deck driver task texts). The entries just below (04:55 to 05:25) were written during that window and are folded in here as they stood:
- **05:05.** T1 is finished (three commits, `8582a8d96`, `d5ffef0ff`, `5d5e631c9`) and queued to land after the
  four (second background job). **The Deck's block A2 driver stopped after rows 11 and 12 (memory low); the Deck is
  idle.** Row 12 (a note steps the headline aside) passes on all three parts. Row 11 (ending cover): the opening
  sentence passes twice (104 and 76 characters) and the control passes; one closed cover each time, BUT the
  follow-up choice ("What is your current focus ...?" with two buttons) is drawn outside the cover on both tries:
  a finding for the maintainer (does that choice count as part of the answer?). Rows 13, 14, 17, 18, 15, 19 are
  left: a fresh driver starts at row 13a from `107-handover-A2.md`. No test note and no placed chat is on the Deck;
  the AI is unloaded; the hold runs to 12:38 EST. Finding: the notes sheet also closes Quick Access when it opens.
- **05:25. V2 finished before the cut-off** (nine commits on `refactor/p107-v2`, `5f74706af` to `cf1e076df`, base
  `02f689114`). It needs the security read (Sonnet high; write the diff of `py_modules` to a file for the reviewer)
  before it lands. It found and fixed a regression from V1 (a second Install after a failed model download rebuilt
  the whole engine). For lane R1 it exports `engine_files_locked(cancel_event)` in `voice_engine_record.py` and
  `remove_engine_left_aside(bin_dir)` in `voice_engine_swap.py`: remove the record and its "was recorded" marker
  together, inside the lock. Left for a follow-up: on Cancel plus a failed put-back the install card says only
  "Install cancelled." (a few lines in `voice_rpc.py`); `bin/README.md` lines 5 and 8 and
  `docs/troubleshooting.md` line 212 still describe a program in `bin`; the whisper-server path is not checked for
  being inside the engine folder. Its Deck checks: delete the record file and press the mic (must refuse and say
  to tap Install voice engine); a program dropped in the plugin's `bin` is ignored; a second Install after a
  cancelled model download does not rebuild. Only KB is still unfinished.
- **05:18. The five-hour window is at 100 percent** (the week 45, Fable's week 64); it resets at about 09:10.
  Landed by then: O1, KE, S1, T9 (tip after them, then `refactor/p107-kc-off` landing since 05:12, then
  `refactor/p107-t1`@`64cb8e56b` waiting in its own background job). The landing jobs are plain scripts and keep
  going without the AI; read their logs first after the reset. KB and V2 were still working when the window ran
  out: resume each with one short message. The Deck is idle on build `ecbfaf7bb`, hold to 12:38 EST.
- **05:10. KC is finished: it says "met", with a judgement call.** Six commits on `refactor/p107-kc`; the last
  (`f117d7ee8`) switches the fix on. The session queued the first five to land with the switch OFF (branch
  `refactor/p107-kc-off` at `2f347da2a`, third background job, waits for the two before it). **The switch-on commit
  waits for two things:** (1) a second reader (Sonnet high, not the author) checks the by-hand count of borrowed
  detail in the twelve made-up-boss answers (the ten report files with `-p107-kc-` in the workshop's research
  folder; KC's notes in `p107-kc/.scratch/KC-notes.md`), because the answer test's own count still reads 4 and 3 of
  6 "borrowed" (KC says all seven hits are the words "knowledge", "bonsai" and "slightly" from the notes block's
  header, which the AI was never sent) while KC's hand count reads 0 of 6 twice; (2) the maintainer is told the
  cost in plain words: 2 of 1,524 questions with a right note lose it ("gunner or scout", "romance a woman"), and
  invented detail still follows the admission on some made-up bosses. KC's other numbers: the admission opens 6 of
  6 answers (was 1 and 3); "No close match" over a right note falls from 27 to 10 of 1,524 with none gained; facts
  kept unchanged (68.4, 66.7); 69 of 71 prompts byte-identical. Deck rows it expects: P104-HONEST-03 (three
  made-up-boss questions, a real-boss control, and a new typo row "vortigant" in Black Mesa). Found and not fixed:
  Headline-first weakens the honest opening on marked turns that keep their notes
  (`reply_style_blocks.py:86`); the answer test counts the notes block's header as note text
  (`scripts/kb/eval_kb_answers.py` about line 1315); the meaning search switches itself off for 30 s after one slow
  reply (`ollama_embed_service.py:91`), which voided one of KC's runs; a bare follow-up can still be handed loose
  notes (`kb_notes_footers.py` about line 87).
- **Usage:** five-hour 72 percent (resets about 09:10), the week 41, Fable's own week 58. **No new helper until the
  reset** (the 75 percent line). Two timers wake the chat at 09:12 and 09:14.
- **Landed since the saved file:** V1 (tip `244f4b211`), the bookkeeper's K1 (three docs commits), the state file.
- **Landing now (background job `land_queue2.sh`, started 04:50):** O1@`c06ce4027`, KE@`c06ce4027`,
  S1@`64cb8e56b`, T9@`64cb8e56b`, in that order. Logs `land-refactor-p107-<lane>.log` in the session's scratch
  folder. If it stopped, its last line says at which branch.
- **Still working (resume each with one short message if the limit stopped it):**
  - T1 (Opus medium, `refactor/p107-t1`, base `64cb8e56b`): making the second opinion's one change (Up from the
    answer's top becomes a fixed move onto the row). When it reports: read the new commit, land it, then start lane
    FL (the stopped-answer loop; Opus high; brief in `workshop:planning/assets/107-second-opinion-2-down-loop.md`;
    note that T1 makes that loop easier to enter on a summed-up turn, so FL must cover that turn too; Fable max
    reads FL's fix before it lands).
  - The Deck driver for block A2 (rows 11, 12, 13, 14, 17, 18, 15, 19; handover `107-handover-A2.md`). If it was cut
    off: check its two test notes (words start `plan107`) are gone and no "Placed:" chat is left before anything else.
  - KC (Fable max; told at 04:35 to save `.scratch/KC-notes.md` in `p107-kc` and bring its verdict quickly).
  - KB (Fable max, `refactor/p107-kb`, cut from `244f4b211`; notes in its `.scratch/KB-notes.md`).
  - V2 (Sonnet high, `refactor/p107-v2`, cut from `02f689114`): the second voice-safety set plus the reviewer's
    leftovers from V1; needs a security read before landing.
- **Next, in order, once usage allows:** read and land T1; deploy the tip to the Deck (only when no driver is
  running and no landing is running), write the hash into the next driver's task; block C1 (`107-runbook-C1.md`,
  not yet read by the session: read it first); start FL, C1 the card line (Haiku; O1 will have landed) and M1; then
  blocks B, row 16 of A2, C2, and the rest as the saved file lists.
- **For the next bookkeeper sweep:** landed V1 (eight commits, `d9b68efb6` to `244f4b211`), KD, KA (the Hunter fix
  only), and whatever of O1, KE, S1, T9 the queue finished; the Deck results of block A1 (both halves, evidence
  `plan107-*.json`); the findings listed in the saved file's 04:35 and 04:45 entries; the Down loop's cause
  (second opinion 2) for its roadmap entry; KE's numbers (about 18 wrong claims in 16 of about 90 notes; the entry
  closes only on the maintainer's word).

- **04:45 (20 Nov).** Usage 68 / 40 / Fable 57. Started at 04:42: the Deck driver for block A2 (rows 11, 12, 13,
  14, 17, 18, 15, 19; NOT 16, 20, 21; handover `107-handover-A2.md`; still on build `ecbfaf7bb`), and lane KB (Fable
  max, copy `p107-kb` cut from `244f4b211`, notes in its `.scratch/KB-notes.md`). T1 is making one change from its
  second opinion (Up from the answer's top becomes a fixed move onto the row), then lands; FL starts after it.
  **Block A1 second half is done** (handover `107-handover-A1b.md`): the twenty B-then-A tries on Show details pass
  20 of 20 on the Deck's own screen; the short closed question passes; Left on the dock's own Show details copy
  passes on a second try; the starter box could not run (the button is not drawn on this Deck); Update with
  downloads off: the box opens and B closes it, nothing downloads, but the ring was not back on Update because
  **Quick Access closes itself when a box opens on the Deck's own screen** (file as a finding; unclear if by design).
  More findings to file: the dock's Show details copy can hold the ring while hidden (opacity 0); the chip gap
  measured 2.7 px where 8 px was expected; a chunk read 96 percent visible under the dock's slot; the agent-chip
  picture needs the "AI voice & personality" switch turned on (allow it in a later block, put back after).
- **04:35 (20 Nov). READ THIS FIRST.** Usage is burning fast again: five-hour 59 percent 25 minutes after the
  reset, the week 39, Fable's own week 55. The big costs: lane KC (Fable max, about 700,000 tokens a request; told
  to save notes to `.scratch/KC-notes.md` in its copy and wrap up) and this chat itself (about 600,000 tokens a
  turn; the maintainer was asked to type `/compact`).
  - **Landed since 04:12:** KD (`64cb8e56b`), KA (`ec5ba236e`). **Landing now:** V1 (background job; started 04:30).
  - **Written, read, waiting to land, in this order** (use `land_queue2.sh <branch>@<base>` in the scratch folder, or
    `scripts/land_lane.sh` one at a time): O1 `refactor/p107-o1`@`c06ce4027` (six commits, review fixes in);
    KE `refactor/p107-ke`@`c06ce4027` (fourteen commits, second reader's changes in; data and glossary only);
    S1 `refactor/p107-s1`@`64cb8e56b`; T9 `refactor/p107-t9`@`64cb8e56b`. Then the bookkeeper's K1
    (`refactor/p107-k1`, three docs commits: cherry-pick `64cb8e56b..refactor/p107-k1` and run the quick check)
    and commit this state file.
  - **Still working:** T1 (Opus medium; given five more files; moving the row above the answer), the Deck driver for
    the second half of block A1 (rows 4, 6, 5, 10, 8, 9 and the put-back; handover `107-handover-A1b.md`), KC.
  - **The Deck's first half of A1 is done** (handover `107-handover-A1a.md`): M-TAIL not seen; M-LOOP no loop while
    staying in the chat; Up from "Open all" passes on Settings and Ollama (spread 0 px); the look check clean on six
    tabs, two edge findings on Search's game chips. Steam's performance overlay was level 3 and is now Off: **the
    last block must set it back to 3.** The mode chip is on Strategy (it was Speed): put back at the end.
  - **Second opinion 2 (saved as `workshop:planning/assets/107-second-opinion-2-down-loop.md`): the Down loop is
    real** after stop, leave the chat, come back. Lane FL starts from a failing test once T1 has landed (same
    files), Opus high; its Deck pass is rewritten in that file.
  - **Step lists written, not yet read by the session:** `107-runbook-C1.md` (library block, with M-BAR and
    M-WATCH), `107-runbook-B.md`, `107-runbook-C2.md`. Session's rulings on their open points: removing the voice
    engine by deleting its one folder over SSH is allowed (the maintainer allowed remove and rebuild); `qwen3:0.6b`
    ticked from the list counts as the small test model; setup B's pause helper is allowed.
  - **KE's result:** about 18 wrong claims fixed in 16 of about 90 older notes read, 11 games; five glossary entries
    corrected; Portal 2 not swept (its wiki refused); four games skipped for their wikis' licences.
  - **New findings to file (next bookkeeper sweep):** model downloads are handed to a Cloudflare storage host
    (`*.r2.cloudflarestorage.com`) no screen names (lane N1 should name it); S1 also stops the Heavy character's
    "bad advice" line being put at the answer's end (the maintainer was told); RB and LB do nothing while the ring is
    on the question box (check if by design); the Search tab's game chips touch the panel edge (look check).
  - **Next Deck order:** A1 second half (running) → deploy the tip once the landing queue is quiet → C1 → A2 → B →
    C2 → R, W, Z, the end. **Ready to start when usage allows:** KB (Fable max; KA and KD have landed), V2 (after V1
    lands), C1 the card line and M1 (after O1 lands), FL (after T1 lands).
- **04:25 (20 Nov), after the usage reset.** Landed since the list below was written: D1, A2, A4, D2, P1 (tip
  `746e865f3`). Landing now, one background job: KD, KA, V1 (V1 has all five review fixes in). The four helpers the
  limit stopped were resumed with one message each: the Deck's first-half A1 driver (it was in the middle of
  M-LOOP), KC, O1 (review fixes), KE (waiting for its one library build). New helpers started at 04:15, cut from tip
  `64cb8e56b` (land each with that as its base): bookkeeper sweep K1 (`refactor/p107-k1`), lane S1 the Pyro chip
  (`refactor/p107-s1`), lane T9 the test that leaves a timer running (`refactor/p107-t9`), and a writer for the
  step lists of blocks B, C1 (the library block, with M-BAR for lane M3) and C2 (the big downloads).
- **M-TAIL is measured: the Developer tab's last row is NOT hidden** (it clears the band by 46 to 64 px;
  `plan107-M-TAIL.json`). Lane FT does not run; the entry goes to the maintainer as "measured, not seen".
- **Second opinions 3 and 4 are answered and saved** in `workshop:planning/assets/107-second-opinion-3-ghost.md`
  and `107-second-opinion-4-setups.md` (steps a driver can follow).
- **Next Deck order:** finish A1 first half (M-LOOP starts lane FL; Fable max reads the measurement) → deploy the
  new tip → block C1 (M-BAR starts lane M3) → A1 second half → A2 → B → C2 → R, W, Z, the end.
- **Waiting to start:** V2 (after V1 lands), KB on Fable max (after KA and KD land), C1 the card line and M1 (after
  O1 lands), FL (after M-LOOP).
- **Usage at 04:12:** five-hour 7, the week 32, **Fable's own week 46** (the plan says: past 75 the session tells
  the maintainer and asks whether a fresh Opus chat should take over from this file).
- **23:58. The stand-in block is parked.** After the Steam restart Decky's error is gone, but Steam no longer acts
  on the virtual controller's Guide button: the Quick Access chord and a bare Guide press both do nothing, while a
  D-pad press moves the ring (session's own reads, and `plan107-standin-P107-S0-SETUP-STANDIN-try2.json`). Before the
  restart the chord worked. Nothing on this PC was changed. Not tried: re-plugging the virtual controller (no tool
  for it was found). Until that is solved, the stand-in checks stay owed; most of them were reaction checks the
  Deck's own blocks also cover.
- **23:55.** Deck block 0 passed (evidence `plan107-P107-B0-*.json`, handover `107-handover-0.md`): build hash
  `8249e0ca5b5e`, own screen, battery 100, backups made (Deck: `~/p107-settings-backup.tgz`, `.json`,
  `~/p107-chat-slots-backup`; PC: `C:\Users\still\p107-deck-backup\`), library on the Deck is 2026.10.25, Ollama
  0.40.16, no notes, Internet downloads on, mode chip Speed, no character picked, parental lock off. The test chat
  is "Say hello in one short sentence for plan 107." (id `18ee83cd-1a2f-4db0-9303-3a2545de1262`); the
  maintainer's chat is "Hollow Knight: which areas should I ..." (chat 2 of 5). The no-notes game for row 18 is
  Stardew Valley. **Steam's performance overlay was on**: the A1 driver turns it off and writes the old level; the
  last block puts it back. The hold now runs to 07:44 EST.
- **23:55.** Deck block A1 is split in two drivers. The first half is running: M-TAIL, M-LOOP, then rows 3 and 7
  (handover `107-handover-A1a.md`). The second half (rows 4, 6, 5, 10, 8, 9 and the put-back) is not started.
- **23:50.** Steam on this PC was restarted offline at 23:48; Big Picture is in front. The stand-in driver was
  started again (handover `107-handover-S2.md`). It may wipe this PC's plugin data once (backup first) and may
  download the library and two speech models (about 230 MB).
- **23:52.** O1 is written (three commits on `refactor/p107-o1`) and with the security reviewer. **A call for the
  maintainer, to be drawn before it is asked:** the card's short site line cannot name the fourth site in its 46
  characters without naming fewer sites than today; the box and the log name it. Three choices: a wider line after
  a Deck measurement; a line per stage; leave it.
- **23:50.** KA is written (`fc9b6209c`). Usage at 23:52: five-hour 68, week 27, Fable's week 37.

## How to pick up

1. Read the usage counters. No new helper past 75 percent of the five-hour window or 90 percent of the week.
2. `git -C C:\Users\still\Documents\BonsAI log --oneline -15` and `git status --short`: see what has landed. If a
   file named `.git/CHERRY_PICK_HEAD` exists, a landing stopped half way: read its log first (below).
3. Check nobody else drives the Deck (`deck_status`, `deck_listMachines`), and that no other chat is landing.
4. Helpers that were running in the old chat cannot be resumed from a new chat. Their work is in their own copies
   of the repo (`.claude/worktrees/p107-<lane>`, branch `refactor/p107-<lane>`): committed work lands as it is;
   uncommitted work is handed to a fresh helper with the copy's path.
5. The task texts' common part is in "Task text pattern" at the end.

## The base

- Every helper copy was cut from `c06ce4027` (the tip at go). Landing is `scripts/land_lane.sh <branch> c06ce4027
  <log folder>` one at a time, with `LAND_COAUTHOR="Claude Fable 5.2 <noreply@anthropic.com>"`.
- A lane that starts later is cut from the tip of that moment (`python scripts/worktree.py create p107-<lane> --base
  experimental`) and lands with that tip as its base.
- Landing logs and the session's scratch files:
  `C:\Users\still\AppData\Local\Temp\claude\8badb4d3ce7859c7\8be63b7f-bc66-4a76-a5d1-49b202682aff\scratchpad\`
  (`land-refactor-p107-<lane>.log`, `land_queue.sh`, `helper_size.py`). A reboot can clear that folder; nothing in it
  is needed to pick up.

## Landed on `experimental` (nothing pushed)

| What | Commits |
|---|---|
| Run log, go | `b9b4eacef` |
| Bookkeeper K0: decision D144, two calls closed, the Accepted list, community-copy wording, 37 owed rows in `docs/testing-plan-107.md` | `9f0442098`, `953483794`, `dabf7763c` |
| A1 "Ask anyway" reads "Asking…" | `ecbfaf7bb` |
| A3 Stop cannot hang on a stalled answer (two commits) | `ff81c978c`, `f2e714a01` (picked; its checks were still running at the time of writing) |

## The landing queue (one background job, started 23:43)

Order: **A3, D1, A2, A4, D2, P1**, each with the full checks. It stops at the first failure and says which.
After it: **KD** (`refactor/p107-kd`, two commits, not yet read by the session), **KA** (`refactor/p107-ka`,
`fc9b6209c`, read the report first: the Hunter fix only; row V2-S-L4D2-29 was not fixed), then V1 and O1 when their
reads are done. After KA and KD have landed, lane KB may start (it shares their search path).

## Each lane

| Lane | State | Notes |
|---|---|---|
| K0 | landed | |
| A1 | landed | Deck check owed (block B) |
| A2 | written, read, in the queue | Haiku: 15 tool calls, largest request about 75,000 tokens, no step-in (log in plan 33 § 4d) |
| A3 | landing | tests only on the Deck side (Stop still ends at once in normal use) |
| A4 | written, read, in the queue | new words: "You are still on a new chat." Deck check needs one chat file made unreadable |
| D1 | written, security read: land as is, in the queue | follow-ups to file, both ★: a cap on abandoned connection threads; the lookup step does not get the "give up" check. The Deck can only prove the lookup step; the rest is proven by socket tests |
| D2 | written, read, in the queue | Haiku: 28 tool calls, largest request about 94,000 tokens (over the 80,000 stop line, under 100,000), no step-in. The line is "Library ready." with the tick drawn by the code |
| P1 | written, second opinion: land as is, in the queue | The Deck must check the first two Lefts first. If either does nothing, the fallback is to make the row's Left and Right its own moves (the second opinion's text is in the session log below) |
| V1 | written; security read found four things; helper is fixing them | must not land before those fixes. Left for V2: accept only a record made by a build; the lock; an old engine left aside by a crash. Left for R1: take the same lock, remove leftover spare folders, the "CPU safe" marker and the pid file, and check the folder is really gone |
| O1 | being written | then a security read |
| KA | written, not yet read by the session | lock mishap: it measured for two minutes without the lock and removed lane KC's lock; KC was told |
| KC | being written (Fable max) | |
| KD | written, not yet read by the session | the fix is in the mod lookup's file, not the router; switch stays off |
| KE | being written | bounded at twelve games or three hours |
| V2 | not started | waits for V1 landed |
| KB | not started (Fable max) | waits for KA and KD landed |
| FL, FT | not started | wait for the Deck measurements M-LOOP and M-TAIL (block A1) |
| FW | not started | only if block C measures something late |
| C1, S1, M1, R1, T1, M3, X1, M2, L1, N1 | not started | each waits for what plan section 7 names; S1 waits for nothing and can start any time |

## Reviews and second opinions so far

1. **Second opinion 1 (the task texts), Fable medium:** five corrections sent to helpers (KD's files could not hold
   its fix; D2 would have drawn two ticks; P1's walk test; KA's pass sentence passed with no fix; O1's card limits).
2. **P1 before landing, Fable medium:** land as is, but the tests cannot prove Steam steps sideways in that row;
   the Deck decides. Extra presses for the Deck check: Left, Left from the × with nothing typed and with a name
   typed; Right, Right back; Up and Down from the field move one stop; A on the field brings the keyboard and starts
   no pull; where the ring sits after the keyboard closes; B with the keyboard up, then B again; A on Pull with a
   valid name; whether the greyed Pull takes the ring.
3. **Security read of V1, Sonnet high:** land after fixes (a failed move-aside could delete the old engine; the real
   "does it run" test ran after the old engine was thrown away; a failed record write counted as success; the apt
   guard missed a tab, number spellings and one more option name).
4. **Security read of D1, Sonnet high:** land as is.
5. **Second opinions 3 and 4 (Fable max), asked at 23:45, not yet answered:** is a touch made through the debug
   port a fair test for the tab-bar ghost; prepared setups for five checks that never produced their case.

## The Deck

- Build on it: commit `ecbfaf7bb` (deployed 23:43), `dist/index.js` hash starts `8249e0ca5b5e`.
- Held awake until 07:24 EST (taken 23:25, eight hours). Own screen live, outside screen unplugged, battery 100,
  charger in (read 23:24).
- Block 0 (setup) is being run by a driver. Its step list: `workshop:planning/assets/107-runbook-0.md`; its handover
  will be `107-handover-0.md` beside it. The PC copy of the Deck's settings backup goes to
  `C:\Users\still\p107-deck-backup\`.
- Step lists already written: `107-runbook-A1.md`, `107-runbook-A2.md` (rows 20 and 21 of A2 are stubs until second
  opinions 3 and 4 answer). Blocks B, C, R, W, Z and the end are not written yet.
- **Drivers must not deploy or compare the build with the checkout** while landings run; the session deploys
  between landings and gives the driver the hash.

## This PC (the stand-in)

- Build on it: `ecbfaf7bb` (deployed 23:42). The deploy restarted Decky, and Decky then drew its own error screen
  ("Cannot read properties of undefined (reading 'Title')" in Decky's own code) for every plugin. Same as plan 105.
- The maintainer said yes (23:50) to the session restarting Steam by command. After the restart: Big Picture in
  front, then start the stand-in driver again with `workshop:planning/assets/107-runbook-S.md`.
- Nothing on this PC was changed. A copy of the plugin folder is in `C:\Users\still\p107-standin-backup\`.
- **Lesson for the next deploy to this PC:** a deploy needs a Steam restart afterwards.

## The maintainer's words since go

- "BPM in front on this PC, check now" (23:30): it was.
- "Yes rename was with an external Bluetooth controller": the rename hand check is filed as passed by the
  maintainer's hand (the bookkeeper has not yet written it into the roadmap).
- "Yes" to restarting Steam by command; a timer for the usage reset (two set, for 04:12 and 04:14); this file;
  "compact the session once it hits 75%".
- Not answered: the old backups in the Deck's home folder (kept).

## Found on the way (not yet filed by the bookkeeper)

- A test leaves a timer running after it ends and fails a landing's first test run under load
  (`kbDemoteRows.lostFocus.test.tsx`; the timer is in `handRingOnWhenGone.ts`). The landing script's retry passed.
  One small helper round.
- A deploy to this PC breaks Decky's own screen until Steam restarts (above).

## Usage

At go: five-hour 2, week 18, Fable's week 25. At 23:45: five-hour 55, week 25, Fable's week 34. The five-hour
window resets at 04:10 EST. Two timers wake the chat after the reset.

## What to do next, in order

1. Land the queue; read KD and KA; land them; start KB.
2. Block 0's report: fix anything it found, then start the driver for block A1 (M-LOOP and M-TAIL first: lanes FL
   and FT wait for them).
3. Restart Steam on this PC and run the stand-in block.
4. V1's fixes: read, land; start V2. O1: security read, land; start C1.
5. A bookkeeper sweep for everything landed so far and the maintainer's rename answer.
6. After the first-wave landings: one deploy, then block B (one check per fix). Then wave 3 and blocks C, R, W, Z
   as plan section 9 orders them.

## Task text pattern (every fix helper)

Lane letter and model; its own copy's absolute path; the tip hash and the "is the tip an ancestor" first act; a
scratch folder inside the copy; read `107-helper-rules.md` and the lane's paragraph in `107-lane-briefs.md`; the
corrections from the second opinion; "install nothing, no baseline, never the quick check or the full test sets;
before every commit the list in `103-helper-rules.md`"; commit with `-c core.hooksPath=.githooks`, files by name;
the never-list; the report's fields. A Haiku helper gets everything inline with exact line ranges and reads no
rules page. Every start names the model and the effort by hand.
