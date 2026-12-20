# Plan 111: every owed check on the main roadmap, sorted by what it needs

Tip `f8bb8a102` (branch `experimental`), 2026-12-14. Read-only sort by a lookup helper; nothing was run, nothing on the Deck was touched.

**Changed after this sort (plan 110, block 11, the same evening; added by the planning chat).** Three lines below are
no longer true as written, and the plan's own counts already include it (58 entries, 78 pieces: A 7, B 21, C 6, D 4,
E 10, F 22, G 8):
- **B11 (row P110D-OWN-01, second half) is now group C.** It was rechecked and is still unclear; its cause is a new
  Bugs entry ("the picture is not offered on reopening until the first D-pad press"), which needs a pick (board 10,
  tab 7) and a fix (lane SO) before the row can run.
- **Group D, row P110D-WIPE-01 passed** on 2026-12-14 (`workshop:test-evidence/plan110d-P110D-WIPE-01-b11.json`).
- **Group D, row P110E-BG2-TOAST-01:** the words passed on 2026-12-14 by a watcher, and the entry is now in Verify.
  Only the pictures at 1, 2 and 4 seconds are owed, or the maintainer's word that the watcher is enough.

**Sources:** [roadmap.md](../../roadmap.md) "Verify" (lines 211 to 347: 37 bug entries and 20 feature entries, 57 in all), the long notes in
[roadmap-details-2.md](../../roadmap-details-2.md), the row lists
([testing-plan-110.md](../../testing-plan-110.md), [-109](../../testing-plan-109.md), [-108c](../../testing-plan-108c.md),
[-108f](../../testing-plan-108f.md), [-108b](../../testing-plan-108b.md), [-108a](../../testing-plan-108a.md),
[-107](../../testing-plan-107.md), [testing.md](../../testing.md), [testing-manual.md](../../testing-manual.md)), the
sort of two weeks ago ([109-owed-checks.md](../../../../bonsAI-workshop/planning/assets/109-owed-checks.md)), plan 109's report (section 17) and plan 110's run log (section 14),
and [110-code-look.md](110-code-look.md) section 5 (the rig-alone groups). The knowledge-base roadmap
([roadmap-kb.md](../../roadmap-kb.md)) is not in this list: the brief names the main roadmap only.

**What changed since the 109 sort.** The 109 list had 56 Verify entries. Four 109 feature entries are gone (ten chats, the ending cover,
the long answer follow, "Update Ollama?" asks first) and plan 110 added five features (Auto mode, the notice switch, the screenshot
notice, the memory bar, the room bar) and two bugs (the first Down after Enter, the page jitter).
Two things the 109 sort did not have: the **slow library route** (`scripts/deck/deck_netblock.py`, a two-minute bar to work on; it ran
three times in plan 109 block C, step 19c) and the **memory test file** `ask_memory_limit_mb` (it shows the low-memory warning with
no game running, so "Ask anyway" can be pressed safely; used in plan 110 for P110C-WARN-01 and P110B-HAND-WINS-01).

## The groups

- **A. Paperwork only.** Everything owed has passed, or the entry only points at another entry's row.
- **B. The rig can run it now on the Deck's own screen,** no new fix. Each one says what it needs, and if it failed before, how often and why.
- **C. Needs a new fix from this session first.** The bug is named.
- **D. Needs the wipe block** (Clear all data, backed up and put back).
- **E. Needs the outside screen** plugged in (a person must plug it in).
- **F. Only the maintainer:** finger on the screen, Steam's own keyboard, a child or locked account, their eye, an evening's feel.
- **G. Candidate to close on its tests only,** after an independent read. Never produced on a real screen and no new setup known.

**The rules that keep this honest.** A check that "could not run" is never written as passed. A group G entry is closed only after
the auditor's own read and the maintainer's word, and is then written "closed on tests only", never "verified on the Deck". Where no file
gives a number (a time, a limit), the line says "unknown" or marks the figure as an estimate of this list (written with a ~).
Counts are **pieces**: an entry with two owed parts in two groups counts once in each.

**Counts:** A 7, B 22 (about 20 different runs, several share one setup), C 5, D 5, E 10, F 22, G 8. In all 79 pieces over 57 entries.

---

## 1. Every Verify entry, what is owed, and its group

### Bugs that need verification (roadmap.md, 37)

| # | Entry (short, stars and tag) | What is still owed | Group |
|---|---|---|---|
| 1 | ★ ask: note offer back after a screen-only reload (P93-B6-NOTE-OFFER) | The screen-only case; one Deck try on file, route closed | G |
| 2 | ★ ask: two double presses did the thing twice (Paste clipboard, "Ask anyway") | Roadmap: "Proven by tests only; no Deck row" | G |
| 3 | ★ chat: chat controls that did not react (CANCEL1118-CHATS) | A true double press on +. "Sum up" busy at the press is already closed on tests only (maintainer's word of 2026-12-01) | B |
| 4 | ★ KB: Remove on the library showed nothing (CANCEL1118-LIB-REMOVE) | "Removing the library…" at once and a second Remove ignored; Quick Access closes under the box on the own screen | E |
| 5 | ★ focus: after Enter, the first Down reaches Stop (P110E-BG3-HAND-01) | The maintainer types with Steam's own keyboard | F |
| 6 | ★ focus: stale "return the ring here" note, parental lock on (P77-OLLAMA-NOBOX-NOTE) | Child account with a PIN | F |
| 7 | ★ ollama: Main's download bar says "Cancel X" (P105-JOB-CARD-ELSEWHERE-01) | Nothing: card, bar and ring return passed 2026-12-01 | A |
| 8 | ★ ollama: the "2 jobs" chip's hand-over (P107-TWO-JOBS-CHIP-01) | Passed 2026-12-01; only the bar Cancel's half-second wait is "tests only" | A and G |
| 9 | ★ ollama: made-up model name, release months, chat-placing script | "Tests only; no Deck row filed" | G |
| 10 | ★ ui: lopsided and cramped buttons sweep (QA-LOOK-01) | Own-screen look on every tab on the final build; outside half; the maintainer's eye on the pictures | B, E, F |
| 11 | ★ ui: notes list switch, Remove, Keep (CANCEL1118-NOTES) | Keep "Saving…" and the switch at the press (Remove passed) | B |
| 12 | ★ ask: "Ask anyway" shows no sign it was pressed (P107-A1-ASKING-01) | "Asking…" and the button's place on the own screen | B |
| 13 | ★ ask: Stop cannot wait on a stalled stream (P107-A3-STOP-STALL-01) | The stalled stream itself; only a normal Stop was measured | B |
| 14 | ★ chat: unreadable chat picked from the new-chat spot (P107-A4-CHAT-UNREADABLE-01) | The LT route from a new-chat spot (the + route passed three times) | G |
| 15 | ★ KB: "Removing…" and the buttons change together (P107-D2-LIBRARY-REMOVE-01) | The same-frame half, same obstacle as entry 4 | E |
| 16 | ★ ollama: Main's bar Cancel by D-pad (P107-M3-BAR-CANCEL-01) | Down from Clear, the mic and the mode button; A on Cancel | B |
| 17 | ★ ollama: community copies of models (P107-M1-COMMUNITY-COPY-01) | Typing a name with a slash: "by a person's hand (the rig cannot type into the name box)" | F |
| 18 | ★ chat: after +, an unreadable chat's words (P107-A4-CHAT-UNREADABLE-01) | Only points at entry 14's row (the LT route) | A |
| 19 | ★ voice and ollama: Reinstall on a ready voice engine (P107-R1-REINSTALL-01) | The size line (a megabyte figure) | B |
| 20 | ★ ollama and ui: storage site named in every download box (P107-N1-SHORT-BOX-01) | The downloads-on form, "Also install the starter models?" | D |
| 21 | ★ focus and ollama: Cancel reachable on Search, Permissions, About (P107-X2-CANCEL-ROUTES-01) | X on the bar on Main, Search's two other shapes, About from the QR code, Quick Access closed and reopened mid-job; parental controls | B and F |
| 22 | ★ voice and ollama: security leftovers from plan 106 | Only points at the entries that fixed its nine points | A |
| 23 | ★ platform: unused X-sign style in jobLook (P109-X1-DEAD-STYLE-01) | Download card and bar look the same with a download running | B |
| 24 | ★ ui: Search game chips touch the edge (P109-G2-SEARCH-FADE-01) | The look probe flags a sideways row that is cut on purpose | C |
| 25 | ★ focus and ui: ring outline on a tall answer (P109-RO1-RING-OUTLINE-01) | The look check on Main; the maintainer's call on the frame 17 to 33 points under the bar | B and F |
| 26 | ★ focus: ending cover, Up from the follow-up's first button (P109-G5B-COVER-UP-01) | Retry failed 2026-12-02 | C |
| 27 | ★★ focus and chat: Show details strip (P103-DETAILS-STRIP-01) | The out-of-focus half | G |
| 28 | ★★ ollama: Cancel on a model download hears it early (CANCEL1118-PULL-EARLY) | A Cancel in the setup steps before the download | B |
| 29 | ★★ ollama: first popup says 4.6 GB (P105-FIRST-RUN-STEPS-01) | The box in the second language | D |
| 30 | ★★ ollama and ui: "Type a model name by hand" (P107-P1-TYPED-NAME-01) | The typed-name halves (the rig cannot type). The Up/Down half is already seen (stale line, § 9) | F |
| 31 | ★★ ui: Down loops after stop, leave, come back (P107-FL-STOPPED-DOWN-01) | Six of six rounds, three in a row, two chats | B |
| 32 | ★★ ollama: a Cancel that fails leaves "Stopping" (P106-OLLAMA-CANCEL-01) | The failed-Cancel half ("tests only") | G |
| 33 | ★★ ui and first-run: starter-models box taller than the screen (P103-STARTER-BOX-01) | The downloads-on form | D |
| 34 | ★★ voice: voice build compiler check, sites named (P105-JOB-CARD-ELSEWHERE-01) | Nothing: the row passed | A |
| 35 | ★★★ ask and ollama: heavy game freeze (P107-ASK-ANYWAY-HEAVY-01) | The press of "Ask anyway" on the Deck's own screen. The ring half passed 2026-12-02; the entry stays by design | B (held: freeze risk) |
| 36 | ★★★ reply: page jitters while an answer writes (P110-JITTER-AFTER) | The maintainer's eyes on the film | F |
| 37 | ★★★ tabs: ghost of the tab bar after touch (TAB-BAR-GHOST-01) | A finger, one minute | F |

### Features that need verification (roadmap.md, 20)

| # | Entry (short, stars and tag) | What is still owed | Group |
|---|---|---|---|
| F1 | ★★ chips: chips look like chips (CHIP-BUTTON-05, -06) | Eye on the pictures (05); the agent chip (06) | F and B |
| F2 | ★★ reply: streamed answer's frame rate (SCR-09, SCR-10) | The eye, and a real fight | F |
| F3 | ★★ ollama and focus: X stops nothing (P107-X1, P107-X2) | Only points at entry 21's rows | A |
| F4 | ★★ ui and ollama: "AI & models" first on the Ollama tab (P107-M2-AI-MODELS-01) | Search for "models"; a picture of both states for the eye | B and F |
| F5 | ★★ ui: the short box before the first downloads (P107-N1-SHORT-BOX-01) | Only points at the starter-box entry (33) | A |
| F6 | ★★ ui and perms: Settings switch for the screenshot notice (P110D-SWITCH-01) | The sweep and the look check on the outside screen. Under the Kids lock the switch still looks usable | E and C |
| F7 | ★★ ui: the notice after a Steam screenshot (P110D-*) | The maintainer's hands (HAND-01, -KIDS, -TOUCH); the wipe row WIPE-01; the second half of OWN-01 | F, D and B |
| F8 | ★★★ ask: spoiler chance for the chat's summary (P108C-*) | "Sum up again" on an old chat; outside halves; two hand checks | B, E and F |
| F9 | ★★★ ui: SteamOS Share path (P108F-*) | Outside halves; HAND-01 and KIDS-01 | E and F |
| F10 | ★ ask and ui: "Ask anyway" in the warning's bubble (P107-L1-ASK-ANYWAY-LOOK-01) | Two other character colours; the maintainer's eye | B and F |
| F11 | ★★★ focus and tabs: sections open as you walk (P105-SECTIONS-AUTO-01) | A section opening above the ring at the tab's end | G |
| F12 | ★★★ focus: smoother D-pad scrolling (P108A-*) | GLIDE-04 landings; the outside look check; EYE-01 and REDUCED-01 | B, E and F |
| F13 | ★★★ ollama: keep-alive and smart unload (P108B-*) | P108B-HAND-01 (evening); P108B-GAME-START-PC is also not run | F and B |
| F14 | ★★★ ollama: first-time setup's starter set (P105-FIRST-RUN-STEPS-01) | The second language | D |
| F15 | ★★★ ollama and ui: the Ollama tab's job card and Cancel (P105-OLLAMA-BUTTONS-01) | The "Turn on internet downloads?" box and the ring back on Update (the roadmap line names no row, § 9) | E |
| F16 | ★★★ ollama and ui: the memory bar (P110C-*) | HAND-01; the bar on the outside screen; "Freeing memory…" at the press; sweep and look check with a game | F, E and B |
| F17 | ★★★ ask and ui: the room bar in the warning (P110C-WARN-01) | The Large text size; the question scrolls out of view with the ring on "Ask anyway" | B and C |
| F18 | ★★★ perms: Kids master lock (KIDS-LOCK-01, -02, KIDS-FOCUS-01) | A child account | F |
| F19 | ★★★★ ask and ollama: Auto mode (P110B-*) | HAND-01 and TOUCH-01; both sweeps on the outside screen; an older Strategy list stays hidden after a Speed answer | F, E and C |
| F20 | ★★★★ chat and tabs: the Search tab and your notes | Y on Main with Steam's keyboard open | F |

---

## 2. Group A: paperwork only (7)

Each line says which roadmap line proves it. The bookkeeper still needs a per-entry call on whether to move the entry out of Verify.

- **Entry 7, Main's bar says "Cancel X".** Roadmap line 232: "the card and the bar PASS, no 'Cancel X' hint, the ring comes back on the tab's first stop". Evidence
  `workshop:test-evidence/plan109-P105-JOB-CARD-ELSEWHERE-01.json` (the file's own verdict lines: card half PASS, bar half PASS, ring return PASS).
  The one UNCLEAR (the bar lingers about 4 seconds after "Download cancelled") is filed as the maintainer's call in Bugs (roadmap lines 94 and 95), not a check.
- **Entry 8, the "2 jobs" chip.** Roadmap line 234: "row P107-TWO-JOBS-CHIP-01 PASS", evidence `workshop:test-evidence/plan109-P107-TWO-JOBS-CHIP-01.json`. The bar Cancel's half-second wait is "tests only" (the G piece, § 8).
- **Entry 18, after +.** Roadmap line 254: "the + route passed ... Still owed: the route with LT ... row P107-A4-CHAT-UNREADABLE-01". Same row as entry 14.
- **Entry 22, security leftovers.** Roadmap line 262: "The other eight were fixed by three lanes of plan 107, each with its own Verify entry." Nothing of its own.
- **Entry 34, voice build.** Roadmap line 287 names row P105-JOB-CARD-ELSEWHERE-01. That row passed: the voice install's card on 2026-11-17 (`workshop:test-evidence/plan106-P105-JOB-CARD-ELSEWHERE-01-w1e-V1.json` and V2 to V4), the library card, bar and ring return on 2026-12-01 (same plan 109 file as entry 7), two jobs on 2026-12-01 (entry 8's file).
- **F3, X stops nothing.** Roadmap line 302: "Owes rows P107-X1-UPDATE-ASK-X-01 (second half) and P107-X2-CANCEL-ROUTES-01". Both are entry 21's pieces.
- **F5, the short box.** Roadmap line 306: "the downloads-on form is still owed (see the starter-box entry above)". Entry 33's piece.

---

## 3. Group B: the rig can run it now on the Deck's own screen (22 pieces, about 20 runs)

All on the Deck's own screen. "Test chat" means the one named in the session's start step; the Deck's chat files, the open chat and the test chats left behind by plan 109 and 110 must be read first (**unknown today**; plan 110 used the chat "Say hello in one short sentence."). Times with a ~ are this list's estimates; no file gives them.

**One new setup is proposed for several "at the press" checks** (notes switch, Keep, "Asking…", "Freeing memory…", Stop): the film command (`node scripts/deck_film_check.mjs --plan 111 --row <ROW> --seconds <N> --ledger <file>`, deck-driver.md rule 20) films the screen and its ledger lists the rig calls made inside the window. The film shows the first frame that carries the new words; the ledger gives the time the press was sent. It is **untried for press timing** (it was used for the answer-writing films of plans 109 and 110). The rig cannot stamp the instant of a press itself, which is why four earlier tries came back UNCLEAR.

### B1. A true double press on + (entry 3, row CANCEL1118-CHATS)
- **Before:** no game; the Deck's own screen; fewer than ten saved chats (at ten, + asks which chat to delete first); a test chat open.
- **Presses:** two scripted clicks on the + icon a few milliseconds apart. First one single scripted click, to prove a scripted click on + makes a chat (a scripted click did nothing on "Clear all data" on 2026-12-02).
- **Pass:** exactly one new chat: saved chat files up by one, one new "not saved yet" chat in the chats menu ("one chat per press", testing.md row CANCEL1118-CHATS). Then delete the new chat with the Delete chat box (pad A).
- **Time:** ~5 minutes. **Needs:** nothing.
- **History:** one try, 2026-11-19 (`workshop:test-evidence/cancel1118-CHATS.json`): the rig's presses were hundreds of ms apart, so "NOT PROVEN". The true case was never tried. Fallback: G, test `src/features/chats/slots/useStartNewChat.inFlight.test.tsx`.

### B2. Keep "Saving…" and the notes switch at the press (entry 11, row CANCEL1118-NOTES)
- **Before:** no game; two test notes made with "remember …" (the plugin's command that makes a note with no AI call; passed 2026-10-12, P90-NOTE-COMMAND); a note card showing Keep after an answer that offers one.
- **Presses:** on the Search tab flip a test note's switch with A; on the note card press Keep. Film each with the ledger. Remove the two test notes at the end through the sheet (Remove passed 2026-11-20 and is not owed).
- **Pass:** the first film frame with the new state comes within about 100 ms of the ledger's press time (**the row gives no number; Remove's earlier reading was 23 ms; the 100 ms is this list's proposal**).
- **Time:** ~15 minutes. **Needs:** the film recorder; test notes only (never the maintainer's own notes).
- **History: could not make its case twice.** 2026-11-19 COULD NOT RUN (the Deck had no notes, `workshop:test-evidence/cancel1118-NOTES.json`); 2026-11-20 UNCLEAR (the press could not be stamped, `workshop:test-evidence/plan107-CANCEL1118-NOTES.json`). New setup: the film with the ledger (above). If a second try is UNCLEAR the same way: no new setup known, move to G (tests: the commits `58d4e88be`, `341905dc3`, `0917bb3ad`; their test file names were not read).

### B3. "Asking…" and the button's place, both own-screen pieces (entry 12, row P107-A1-ASKING-01; F10, row P107-L1-ASK-ANYWAY-LOOK-01)
- **Before:** **no game.** Unload the AI. Write the memory test file `/home/deck/homebrew/settings/bonsAI/ask_memory_limit_mb` holding a whole number from 1 to 64,000 (plan 104 runbook D1, line 112). The warning shows when free memory minus that number is under 2,000 MB; for example 64000. The test switch is ignored while the AI is loaded. Put the file in the put-back list; delete it at the end and read that the plugin log shows the limit back at 2,000. For the colours: the Character row is hidden while "AI voice & personality" is off, so that switch must be turned on and put back off (**the maintainer's call, 2026-11-20 and 2026-12-01; unknown whether it is granted for this session**).
- **Presses:** a question (Speed); with the warning showing, Down then Up to "Ask anyway" (read the ring), A as its own step with the film running. Then, in the warning: B on the button and three Lefts; Right to Copy and Left back; leave the chat and reopen it (the reloaded warning). Repeat the warning with the other two character colours. (A warning has no Helpful row, so "the button beside a ringed Helpful row" of the 2026-11-20 run cannot be made; not asked here.)
- **Pass (A1):** "Asking…" with its turning ring on the first frame after the press; the button's top and left unchanged; a second A adds nothing (the log's ask count goes up by exactly one). **Pass (L1):** the button 305.6 to 337.6 inside the bubble 145.9 to 346.3 (the numbers of 2026-12-01), the ring routes, B and three Lefts, the reloaded warning, two other accent colours with a picture each.
- **Time:** ~25 minutes. **Needs:** the AI on the Deck (the press loads it for real; memory is really free, so this is safe); the film recorder.
- **History:** A1 two tries (2026-11-20 outside screen, part passed, "within one frame" UNCLEAR; 2026-12-01 own screen UNCLEAR: "Asking…" shows about 130 ms and "the ring left the page at the press, so the sampler wrote nothing"). L1 two tries (same dates): own screen passed the place, ring routes, B and Lefts, and the reloaded warning; the two colours COULD NOT RUN (switch off). New setup: the warning made with the test file instead of a heavy game, and the film. The row's piece "about 308 points above the dock" cannot be read without a game (no dock element); not asked here.

### B4. Stop on a stalled stream (entry 13, row P107-A3-STOP-STALL-01)
- **Before:** no game; the AI loaded and warm; the test chat open.
- **Presses:** ask a long question; while words are arriving, pause the AI's process over SSH (`kill -STOP` of the Ollama runner process; `kill -CONT` afterwards, in the put-back list); press Stop; film with the ledger.
- **Pass:** Stop gone and "Stopped - partial answer kept." within one second of the press (the row's line: "Stop returning in under a second"). A normal Stop was measured at 413 and 360 ms upper bounds (`workshop:test-evidence/plan107-P107-A3-STOP-STALL-01.json`).
- **Time:** ~10 minutes. **Needs:** SSH rights to pause a process as the user `deck` (unknown: Ollama may run as another user).
- **History:** one try, 2026-11-20: only a normal Stop, "MEASURED, not a strict pass". The row says "the rig cannot make a dead network on the Deck's screen, so this stays a tests-only pass"; a paused process is a different stand-in and has never been tried. If unfair or impossible: G, tests `tests/test_ollama_abort_transport.py` and `tests/test_stop_never_blocks_the_loop.py`.

### B5. Down no longer loops after stop, leave, come back (entry 31, row P107-FL-STOPPED-DOWN-01)
- **Before:** no game; the AI warm; two test chats.
- **Presses:** per the row (rewritten 2026-11-20): stop an answer part way; + for a new chat; pick the test chat again from the chats menu; read that nothing is drawn under the answer; then Down twelve times from the chat's name. Three rounds in each of two chats.
- **Pass:** every round reaches the question box with no stop twice, the ring never on Retry or on the hidden Show details copy, every landing visible (six of six).
- **Time:** ~25 minutes. **Needs:** an answer long enough that Stop can land before it ends (use an Expert or Strategy question).
- **History:** two runs. 2026-11-20 UNCLEAR (one chat, passed by the session's reading). 2026-12-01 block A2: five of six rounds made the case and passed; round a2 "could not make the case twice (the answer finished before Stop)" (`workshop:test-evidence/plan109-P107-FL-STOPPED-DOWN-01.json`). Only the sixth round failed to make its case. New setup: press Stop while the first words are arriving.

### B6. The slow library route: one setup, three rows (entries 16, 21, 23)
- **Before:** no game; Internet downloads on (record how the maintainer had it, put it back); the library installed and the maintainer's published library backed up, as in plan 109 block C (the library was put back "byte for byte"); the test chat open; text typed in the question box (without sending) so a Clear button shows (there is "no Clear control on the strip while the question box is empty").
- **Setup:** remove the library (pad A in the box), press Download; at once run `ssh deck@192.168.86.52 'python3 - slow --seconds 120' < scripts/deck/deck_netblock.py` (flags inside the quotes; "the Deck must have had setup-dev run once"). It slows the library's sites to about 50 KB a second for at most 120 seconds, touches only the fixed site list, undoes itself and has been through a security read. It does not touch Ollama's model sites. Read `deck_netblock.py undo` and a site check at the end.
- **Row P107-M3-BAR-CANCEL-01 (entry 16).** Presses: LB to Main (the bar showed on Main in plan 109, "bar half PASS" after LB); then Down from Clear, from the mic and from the mode button, reading the ring after each, then Up from the bar; then A on the bar's Cancel as its own step. **Pass:** each lands on a label starting "Cancel:" fully visible, Up goes back to the stop it came from, A on Cancel ends the job with "Download cancelled" within about a second; the bar is 56 high with one Cancel and no X sign.
- **Row P107-X2-CANCEL-ROUTES-01 (entry 21, the rig half).** Presses: X on the bar's Cancel on Main (nothing opens, the job runs on, the ring does not move); Search in its other two shapes (a word that matches nothing; a note open): Down from the last stop lands on Cancel, Up returns; About: Down from the QR code lands on Cancel, Up returns to the stop left; Quick Access closed and reopened with the ring on Cancel. **Pass:** as the row's items (2), (3), (5) and (6). X on the card passed 2026-12-01.
- **Row P109-X1-DEAD-STYLE-01 (entry 23).** One look at the card (about 110 high) and the bar (56 high) with a picture each, no X sign; the plan 109 block C numbers (card 110, bar 56) are the "before" (**unknown whether block C ran before or after the deletion `7e603f49e`**).
- **Free rider (a Bugs entry, not Verify):** the help strip's size watcher (P107-FW-LATE-WATCHERS-01) can be read while the bar comes and goes on Settings or Ollama.
- **Time:** ~40 minutes for all three. A run of the slow route lasts at most two minutes; plan the presses in two or three runs. **Needs:** Internet downloads on, the 5.9 MB library download, this PC's `scripts/deck/deck_netblock.py`, the page logger.
- **History: M3 could not make its case twice.** 2026-11-20 and 2026-12-01: the pull gave a bar for only 31 to 35 seconds ("the 34 s pull is too short for a ring walk of 10 presses plus reads"); Clear, the mode button and A on Cancel COULD NOT RUN; the mic UNCLEAR ("the page logger lagged by seconds"). X2: 2026-11-20 about half; 2026-12-01 only "X on the card PASS". **New setup: this one** (a library bar lasts up to two minutes; the plan 109 file shows the bar up for 23 seconds on a slow run).

### B7. Reinstall's size line (entry 19, row P107-R1-REINSTALL-01)
- **Before:** no game; Internet downloads on; the voice engine ready; remove the build image **and every layer** before pressing, so the 500 MB image really downloads (`podman rmi -a` then read `podman images -a` empty; **unknown whether the Deck allows it**: on 2026-12-01 the image came back in about 2 seconds "from layers already on the Deck").
- **Presses:** Reinstall, read the box (it must say about 650 MB: ghcr.io, ubuntu.com hosts, huggingface.co, 500 MB image, 150 MB model), confirm, watch the size line, wait for the end.
- **Pass:** a megabyte figure appears on the size line while the image comes down; the box words, the end state (engine and model back; the record ok; the model sha equal to the pinned value) stay as passed.
- **Time:** ~15 minutes (a download of about 650 MB and a build of about 91 seconds). **Needs:** Internet downloads on.
- **History: could not make its case twice.** 2026-11-20 (the image already on the Deck) and 2026-12-01 (layers already on the Deck): both UNCLEAR on the size line only. New setup: remove all layers first, as above. If that still shows no figure: no new setup known.

### B8. Cancel in the setup steps before a model download (entry 28, row CANCEL1118-PULL-EARLY)
- **Before:** no game; Internet downloads on; the Ollama service running.
- **Presses (new, never tried):** stop the Ollama service over SSH so the "waking Ollama" step lasts seconds; press a small pull; click Cancel as soon as the card's Cancel exists (a scripted click at 655 ms after the control existed worked on 2026-11-20); read "Cancelled." and that no model was listed.
- **Pass:** the setup ends at the Cancel, within a second (the row: "the setup steps end at the Cancel"); model files equal to before.
- **Time:** ~10 minutes. **Needs:** SSH rights to stop and start the service (unknown); a small model name.
- **History:** 2026-11-19 COULD NOT RUN (the ring cannot reach Cancel in the first second); 2026-11-20 the early click during a download PASSED. The pre-download steps themselves were never tried. Likelihood of success is low. If it fails: G, test `tests/test_ollama_deaf_steps_cancel.py` (commit `cc3ce43b7`).

### B9. The agent chip's blue fill (F1, row CHIP-BUTTON-06)
- **Before:** the "AI voice & personality" switch on (and put back off), so the Character row shows; an agent suggestion chip showing.
- **Presses:** walk to the agent chip; read its fill and focus ring; a picture.
- **Pass:** the focused agent chip carries the blue fill under the ring (the 2026-11-17 fix `8d39cdc84`; the help chip's half already passed on 2026-10-22, plan 97 block E9, row P97-HR-HELP-CHIP-RING).
- **Time:** ~10 minutes. **Needs:** the switch (the maintainer's call, as in B3).
- **History:** one try, 2026-11-20, UNCLEAR: the switch was off, the route could not start (`workshop:test-evidence/plan107-CHIP-BUTTON-06.json`). The roadmap line "Rows 02 to 09 passed" is stale (§ 9).

### B10. Search for "models" (F4, row P107-M2-AI-MODELS-01)
- **Presses:** on the Search tab pick the word "models" and open the "AI models" result; read that the ring lands on the AI models button.
- **Pass:** the ring on the AI models button (commit `606388d72`).
- **Time:** ~5 minutes. **Needs:** unknown whether the rig can fill Search's find box (word buttons need no typing; "models" may not be one). If it cannot: F (2 minutes).
- **History:** never run (skipped as optional on 2026-12-01).

### B11. The notice row's second half (F7, row P110D-OWN-01)
- **Before:** the notice switch on; "Read game & screenshot context" on; a light game at its title screen (Deep Rock Galactic: Survivor); the AI unloaded before the launch.
- **Presses:** bonsAI's "Close menu & take screenshot"; reopen the panel with **the ring on the question box** (not on the chips); read the offer.
- **Pass:** no bonsAI notice in 10 seconds (already passed); on reopening the picture is offered within about 4 seconds of the panel appearing (the 60-second delay of 2026-12-12 looked like the rule that holds an offer back while the ring is on the chips).
- **Time:** ~10 minutes. **Needs:** the game; clean up the real screenshot left in the game's folder.
- **History:** one try 2026-12-12 (block 10): first half PASS, second half UNCLEAR.

### B12. "Sum up again" on an old chat (F8, row P108C-OLD-CHAT second half)
- **Before:** no game; the AI warm; a chat summed up on the old build, or a chat made with `scripts/deck_place_chat.py` whose turns are very long (this list's idea, from the 109 note "a placed chat with very long turns"), so the turns the old summary does not cover no longer fit in the AI's memory.
- **Presses:** open the chat, press "Sum up this chat" / "Sum up again" (it stays greyed with "This chat is already summed up" until the uncovered turns no longer fit), read the line "Summary's spoiler chance: …" on the new summary.
- **Pass:** the old summary, summed up again, shows a rating line (the row: "see it rated").
- **Time:** ~15 minutes. **Needs:** the AI on the Deck; a placed chat (chats placed on disk are not listed until the menu re-reads; plan 109 made the menu re-read on open).
- **History: could not make its case twice.** 2026-12-01: "two more questions and a reload were not enough (34 uncovered turns still fit)". If very long turns do not unlock the button: no new setup known; G (tests `OlderSummaryWithoutARatingTests` in `tests/test_chat_summary_spoiler_chance.py`; `test_an_old_unrated_summary_with_an_early_ending_is_rated_high_when_summed_again` in `tests/test_chat_summary_service.py`).

### B13. The Developer tab's page turns: GLIDE-04 (F12, row P108A-GLIDE-04)
- **Before:** no game; Reduce Motion off; "Show Developer tab" on (and put back off), every section open.
- **Presses:** the landings leg of the route in the 108a runbook; **the route no longer matches the tab** (2026-12-02: "two of four landings could be reached and both pass"), so the runbook needs the route rewritten first (the "two new stops" were the captured-error Clear button, which BG1 removed on 2026-12-11).
- **Pass:** each landing within 0.5 points of the plan (the 2026-12-02 values were 0.1 and 0.0).
- **Time:** ~15 minutes. **Needs:** a corrected route.

### B14. The memory bar: "Freeing memory…" and the sweep with a game (F16, rows P110C-FREE-01, QA-FREE-PLAY-01 and QA-LOOK-01 on the Ollama tab)
- **Freeing:** no game; the AI loaded; the bar's row visible. A on the bar with the film and the ledger. **Pass:** "Freeing memory…" on a frame between the press and "Freed X GB · next answer about 8 s slower"; the AI's part empty within 5 seconds; free memory up by at least 80 percent of the AI's size within 10 seconds (over SSH). Passed except "Freeing memory…" (first read came about a second after the press).
- **Sweep and look with a game:** a light game running (the AI unloaded before the launch; no plugin reload with the game up), the Ollama tab: every stop in view, none twice, the look probe empty. 2026-12-12: passed with no game.
- **Time:** ~25 minutes. **Needs:** the film for the first; the game for the second.
- **History:** "Freeing memory…" one try (2026-12-12 block 8). The sweep and look with a game: never run.

### B15. Large text size on the warning (F17, row P110C-WARN-01)
- **Before:** the memory test file as in B3; the warning showing; Large text on.
- **Pass:** the numbers in the room bar still agree with the sentence to 0.1 GB, and the question stays in view with the ring on "Ask anyway" (this meets the open bug in § 4, C3).
- **Time:** ~10 minutes. **Needs:** a way to set Large text.
- **History:** "the ring would not rest on Large in the tries made; the text size stayed Normal" (several tries, 2026-12-12 block 10). New setup: write the size into the settings file (deck-driver.md rule 7; "Claude Code's own permission check may refuse an SSH edit of that file"). If refused: no new setup known; it becomes F (2 minutes).

### B16. A game starts with the AI on a PC (F13, row P108B-GAME-START-PC)
- **Before:** this PC's Ollama running with a model loaded; the Deck's AI pointed at this PC (back up the settings; "bonsai:pc-ip" is left behind by that setting); a light game not yet running.
- **Presses:** launch the game; read this PC's Ollama (still loaded) and the plugin log line "nothing was done".
- **Pass:** "a game starts on the Deck and the PC's model is still loaded, and a log line says nothing was done" (testing-plan-108b.md).
- **Time:** ~15 minutes. **Needs:** the AI on this PC; the roadmap's Verify entry does not name this row (§ 9).
- **History:** "NOT RUN 2026-11-23, the session's call".

### B17. Look check on every tab (entries 10 and 25, row QA-LOOK-01)
- **Before:** the final build; no game; Developer tab shown. **Presses:** the probe `scripts/probe_deck_ui_look.py` on Main (answer with a notes line, and a taller answer for RO1), Search, Ollama, Settings, Permissions, About, Developer; a picture each.
- **Pass:** an empty findings list on each tab, except Search's five "touches the panel's edge" while C1 stands. The pictures go to the checks page (F).
- **Time:** ~15 minutes.
- **History:** last full reading 2026-12-02 (`workshop:test-evidence/plan109-P109-D-LOOK-01.json`): Main, Ollama, Settings, Permissions, About clean; Search five findings; the Developer tab was not in the list. Plan 110 added clean readings of Settings, Ollama and Main with the menu.

### B18. The press of "Ask anyway" beside a heavy game (entry 35, row P107-ASK-ANYWAY-HEAVY-01): HELD
- **Before:** everything else finished and put back; the AI unloaded; God of War started; a question asked so the warning shows; **the maintainer's yes (D144 answer 3 said the press "may freeze the Deck"; unknown whether it stands today).**
- **Pass:** written exactly as it is: the 2026-11-20 outside-screen press loaded the AI, left 1,323 MB free, and ended after 180.2 seconds with "Ollama did not finish within 180 seconds" and no freeze; the maintainer then accepted the three-minute wait ("Today", 2026-12-01).
- **Time:** ~15 minutes. **Hold:** with nobody there to restart a frozen Deck, do not run it unattended. The entry stays in Verify by design either way ("not proof the freeze is fixed").
- **History:** one press (2026-11-20, outside screen). The own screen was read, not pressed, on 2026-12-02 (`workshop:test-evidence/plan109-P109-Z-HEAVY-PICTURE-01.json`).

---

## 4. Group C: needs a new fix from this session first (5)

1. **Entry 24 (Search chips touch the edge, P109-G2-SEARCH-FADE-01):** the look probe flags the sideways game-chip row as "touches the panel's edge" and does not know the row is cut on purpose. Fix: teach `scripts/probe_deck_ui_look.py` about a sideways row. Then B17's Search reading can come clean. No Bugs entry yet (unknown; the pass line of the row asks for it).
2. **Entry 26 (ending cover, Up from the follow-up's first button, P109-G5B-COVER-UP-01):** the 2026-12-02 retry FAILED: Down stops on "tap to hide", then on an underlined word, then on the first button; Up skips the underlined word and goes to "tap to hide"; the second button was never reached; Down and Up are not mirror images. Also open: Down from the question box into a covered answer skips "tap to hide". Whether the underlined word's stop belongs in the walk is the maintainer's call. No Bugs entry exists (Verify line 270 only).
3. **F17 (room bar):** the Bugs entry "With the ring on 'Ask anyway' in the low-memory warning, the question above scrolls out of view" (roadmap line 64). After the fix, B15 and a new look on the warning.
4. **F19 (Auto mode):** the Bugs entry "Under Auto, after a Speed answer the older Strategy list stays hidden" (roadmap line 62). It has "no Deck row yet": the fix brings a new row.
5. **F6 (notice switch):** "Under the Kids lock, the new Settings switch still looks usable" (roadmap line 96). After the fix the look under the lock needs the locked account (group F).

---

## 5. Group D: the wipe block (5)

The block is: back up (settings, chats, notes, the `bonsai:` browser keys) outside both repos (`Documents/bonsAI-private-backups/`), Clear all data with the pad (a scripted click does nothing), the first-run popup, the setup download (about 6.9 GB; 2026-11-20: "The AI is ready on this Deck" after 3.5 minutes), then put everything back. Never `Clear all data` on the maintainer's library without the backup.

| Entry | Row | What | Pass |
|---|---|---|---|
| 20 and 33 (and F5 points here) | P107-N1-SHORT-BOX-01, P103-STARTER-BOX-01 | The downloads-on form, "Also install the starter models?" (needs a Deck with no models) | 59 to 95 body words (the downloads-off form passed at 83, limit 84), nothing scrolls, no "More below", every site named including cloudflarestorage.com, Cancel installs nothing and the ring comes back on "Install Ollama on this Deck" |
| 29 and F14 | P105-FIRST-RUN-STEPS-01 | The box in the second language | The box fits and nothing wraps in both languages. **Unknown** how to switch language for the box: the plan 109 row says "only if the driver finds a language switch it may use; else the maintainer's list" (F) |
| F7 | P110D-WIPE-01 | After Clear all data the notice switch reads its start (off) and a placed picture gives no notice | Switch off; no notice in 10 seconds |
| (not in Verify; Bugs line 92 is stale, § 9) | P110E-BG2-TOAST-01 | "Plugin data cleared" shows after Clear all data | Pictures at about 1, 2 and 4 seconds after "Clearing…" show "Plugin data cleared", not "Session cleared", in every wipe. The fix landed as `93aba29f4`; the row says "Not run" |

History: P107-N1 and P103-STARTER-BOX each ran the downloads-off form only (2026-11-20, 2026-12-02), "which could not run (skipped after 60 tool calls)". The 2026-12-02 wipe took two wipes. No driver has yet seen the downloads-on form.

---

## 6. Group E: the outside screen (10)

A person plugs the screen in. Evidence from the outside screen was possible in plan 107 block S and Z; the rig then reads the page at 1500 wide.

| Entry | Row | What |
|---|---|---|
| 4 | CANCEL1118-LIB-REMOVE | "Removing the library…" at once, a second Remove ignored (the library is removed: back it up first) |
| 15 | P107-D2-LIBRARY-REMOVE-01 | The same press: the line and the buttons change in the same frame. If the panel is still not drawn under the box there: tests only |
| 10 | QA-LOOK-01 | The look check, outside half |
| F6 | QA-FREE-PLAY-01 and QA-LOOK-01 | Settings with the new switch, outside half (P110D-SWITCH-01's leftover) |
| F8 | QA-FREE-PLAY-01-p108c, QA-LOOK-01-p108c | Both sweeps on the Session view with the rating |
| F9 | QA-FREE-PLAY-01, QA-LOOK-01 (plan 108f) | Both sweeps on Main with the offer showing |
| F12 | QA-LOOK-01 (plan 108a) | The six tabs, outside half |
| F15 | P105-OLLAMA-BUTTONS-01 | "Turn on internet downloads?" box: B closes it and the ring is back on Update (Quick Access closes under a box on the own screen) |
| F16 | the Ollama tab sweep and look | The memory bar on the outside screen, with the sweep and the look check |
| F19 | QA-FREE-PLAY-01 and QA-LOOK-01 (Auto) | Both sweeps on Main with the mode menu open (the room is 225 points spare on the own screen) |

~60 to 90 minutes on the outside screen once it is plugged in (this list's estimate). Needs the library backed up for the two library rows and Internet downloads off for F15's box.

---

## 7. Group F: only the maintainer (22 pieces, minutes are this list's estimates)

**Times marked "(109)" come from the 109 list** (it gave group totals only: child account 30 to 45 minutes, finger or keyboard 15, eye 25, a game 20, an evening 50).

| Piece | Entry | What | Min |
|---|---|---|---|
| TAB-BAR-GHOST-01 | 37 | Game running: tap "Show details", tap "Session", scroll with a finger; no second strip; one D-pad press and look again | 1 |
| P110B-TOUCH-01 | F19 | A finger on the Auto line of the mode menu | 1 |
| P110D-HAND-TOUCH | F7 | A finger on the screenshot notice opens bonsAI | 2 |
| P108C-LOOK-01 | F8 | Is the rating line easy to read | 2 |
| P110E-BG3-HAND-01 | 5 | Type with Steam's own keyboard, press its Enter: the keyboard closes and one Down reaches Stop | 3 |
| Search Y with Steam's keyboard | F20 | Y on Main with the keyboard open (109: three minutes) | 3 |
| P110-JITTER-AFTER film | 36 | Watch the 20-second film (`workshop:test-evidence/plan110-P110-JITTER-AFTER-b5.mkv`, 7.8 MB; "nobody has watched it yet"); judge the follow and the two jumps | 3 |
| CHIP-BUTTON-05 pictures | F1 | The gap and the shadow, `workshop:test-evidence/plan107-CHIP-BUTTON-05.json` | 3 |
| Typed model name, community copy | 17, 30 | Type `owner/name` in the Browse models name box; the notice names the real site; the list tags "Community copy"; Pull; check "Open source only" passes it over. (The rig cannot type there. A script-set name might be fair; that is a call for the auditor. Then B, ~15 min.) | 5 |
| P108C-EYES-01 | F8 | A long chat of your own, Sum up: does the rating match what you remember | 5 |
| P108F-HAND-01 | F9 | In a game: Steam + R1, open bonsAI within two minutes, attach, ask about it | 5 |
| P110D-HAND-01 | F7 | In a game: Steam's notice, then bonsAI's, tap, ask "What is on this screen?" | 5 |
| P108A-REDUCED-01 and P108A-EYE-01 | F12 | Reduce Motion on: Settings in one go; off: the hop and glide; with a game: one go | 10 |
| Look pictures on the checks page | 10, 25, F4, F10 | The look-check pictures, the room-bar pictures, the AI models picture, the character colours, the ring frame 17 to 33 points under the bar (RO1) | 10 |
| X2 parental | 21 | Permissions under parental controls: does the ring land on the greyed switches | 5 |
| P77-OLLAMA-NOBOX-NOTE | 6 | Child account with a PIN: Update and the Tier 1 and 2 install buttons refuse with no box; open and close an unrelated box; the ring does not jump | 10 |
| KIDS-LOCK-01, KIDS-LOCK-02, KIDS-FOCUS-01 and the live Steam check | F18 | Family View locked, a Steam Families child account | 20 |
| P108F-KIDS-01 | F9 | With the Kids lock on, no screenshot offer | 5 |
| P110D-HAND-KIDS | F7 | With the lock on, no notice; then the switch is greyed | 5 |
| SCR-09 and SCR-10 | F2 | The look of the streamed answer, and a real fight | 15 |
| P110C-HAND-01 | F16 | A finger tap on the memory bar frees the AI; the lock folds the game in; an evening of play | 20 |
| P110B-HAND-01 | F19 | Auto over an evening of play | 30 |
| P108B-HAND-01 | F13 | An evening's feel: the wait for a first answer in a game | 30 |

The Kids-lock pieces share one setup (a child or locked account): entries 6 and 21, F7, F9, F16, F18, about 50 minutes in one go. Total of every row: about 3 hours 15 minutes, 109's older set was about 2 hours 30 minutes.

---

## 8. Group G: candidates to close on their tests only (8)

None of these may be written as "verified on the Deck". Each needs the auditor's own read, then the maintainer's word.

| Entry | What the Deck could not show | Tests that carry it (file names from the fix commits; contents not read) |
|---|---|---|
| 1, note offer (P93-B6-NOTE-OFFER) | One try on file (2026-10-22, plan 97 block C, `workshop:test-evidence/plan97-P93-B6-NOTE-OFFER.json`): reloading only Quick Access left it blank. Testing.md: "Do not use that route again." **Not yet two tries; no new setup known** | `src/features/user-notes/NoteOfferCard.test.tsx`, `src/features/user-notes/userNotesStore.test.ts` (commit `0e619d7c9`) |
| 2, double presses | "Paste clipboard" and "Ask anyway" pressed twice at true speed. Roadmap: "Proven by tests only; no Deck row". (A second A did nothing in the 2026-12-01 try, but with presses about half a second apart.) If B1's scripted double click works on +, the same trick could be tried on "Ask anyway": untried | `src/features/media/MainTabScreenshotBrowser.test.tsx` (commit `7f852eb6a`), `src/features/answer/transcript/MainTabChatTranscript.lowMemoryRow.test.tsx` (commit `c35f98734`) |
| 8, the bar Cancel's half-second wait | "the Cancel's half-second wait is tests only" (roadmap line 234) | `src/features/downloads/JobBar.shownJobChanges.test.tsx`, `src/features/downloads/JobBar.chipHandOver.test.tsx` (commit `04d4346ea`) |
| 9, made-up model name, release months, chat-placing script | "Tests only; no Deck row filed". No screen shows it | `tests/test_model_policy.py` (commit `5a9a9e045`), `tests/test_deck_place_chat.py` (commit `50adcb979`); the release months: test file unknown |
| 14, the LT route (and 18) | **Three tries, never produced:** 2026-11-20 run 2 (the menu listed only the five older chats), 2026-11-20 run 4 (the broken chat was the neighbour, so the other words were right), 2026-12-01 (LT from the new-chat spot did nothing in 3 presses). New setup, none known; first read whether LT from a new-chat spot moves at all (if it does not, that is a bug for group C, not a failed check) | `src/features/chats/slots/openAnotherChat.test.tsx`, `src/features/chats/title/useChatSwitchActions.limit.test.ts` (commits `0b5ef4760`, `35dc66218`) |
| 27, Show details strip, out-of-focus | "COULD NOT RUN" three times (2026-11-10, 2026-11-15 D0c: the launcher refused; D1b: the page kept the window's focus). The page reads out of focus only while Steam's own "Delete chat?" box is open, and that box takes the presses. No new setup known | `src/features/answer/transcript/MainTabChatTranscript.detailsStripLostFocus.test.tsx` (commits `7f9fa7df7`, `b1827281a`) |
| 32, a Cancel that fails | The failed-Cancel half cannot be made on the Deck | `src/features/downloads/cancelThatFails.test.tsx` (commit `0a9151c88`) |
| F11, a section opening above the ring at the tab's end | Not produced in 2026-11-17 (no way to set it up) or in three rounds on 2026-11-20 ("the page was never at its end when the section opened"). No new setup known | `src/features/folded-tabs/autoFold.test.ts` (commit `035f71250`) |

---

## 9. The three lists you asked for

### (1) Group B checks that can share one setup: proposed Deck blocks

**Heavy** here means a download over 100 MB, a running game, a wipe, a freeze risk or the AI on this PC. **Light** is anything else. Every block starts with the same setup: keep-awake hold read back (480 minutes), the live screen named (own: 854 wide), battery and charger, the build equal to the tip, a backup of settings, chats, notes and `bonsai:` keys outside both repos, the test chat named; and ends with a put-back that is read, not assumed (deck-driver.md rule 16 handover note).

**Order that never reloads the plugin under a running game:** 1A, 1B, 2 (no game anywhere), then 3, 4 (a game, no reload), then 5 (the wipe, which closes the game first). Plugin reloads are used only in blocks 1A, 1B, 2 and 5.

| Block | Holds (rows) | Heavy | Light | Needs |
|---|---|---|---|---|
| **1A** No game, chats and the AI | B2 notes at the press (film); B1 double press on +; B5 stopped-answer Down; B12 "Sum up again" on an old chat; B4 Stop on a paused AI; B8 Cancel in the setup steps (last, it stops Ollama) | 0 | 6 | The AI on the Deck, a test chat, test notes, SSH, the film recorder |
| **1B** No game, the warning and the walks | B3 "Asking…" and the Ask anyway look (memory test file, the AI unloaded first); B9 agent chip and the colours (the switch); B10 Search "models"; B13 GLIDE-04; B14 "Freeing memory…"; B15 Large text; B17 look check on every tab | 0 | 7 | The memory test file, the "AI voice & personality" switch (a call), the film |
| **2** No game, downloads | B6 the slow library route: M3, X2 (rig half) and the dead-style look, with the help-strip watcher as a rider; B7 Reinstall size line | 2 (the slow-library run; the 650 MB reinstall) | 4 | Internet downloads on, `deck_netblock.py`, the library backed up, `podman` layers removed |
| **3** A light game | B11 notice OWN-01 second half; B14's sweep and look with a game | 1 (the game) | 2 | Deep Rock Galactic: Survivor, the AI unloaded before the launch, no plugin reload |
| **4** The AI on this PC | B16 a game starts with the PC's model loaded | 2 (this PC's AI; the game start) | 0 | This PC's Ollama with a model, the settings backed up |
| **5** The wipe, last | D: the downloads-on box and the starter box, the second language if a switch exists, P110D-WIPE-01, P110E-BG2-TOAST-01 | 2 (the wipe; the 6.9 GB setup) | 4 | The full backup; Internet downloads as the maintainer had them; the library 2026.11.10 put back |
| **Held** | B18 "Ask anyway" beside God of War | 1 | 0 | The maintainer present |
| **Outside** | Group E | n/a | 10 pieces | A person plugs the screen in |

A block over the limit (4 heavy or 12 light) was split on purpose: 1A and 1B each stay under 12. The **new-setup** checks (B2, B3, B4, B6, B7, B8, B12) each need a plain "not as it was done before" line in the runbook, so a failed case is written "could not run", not "passed".

**The five checks most likely to fail to make their case again**, and why:
1. **B2, the notes switch and Keep at the press.** Two tries failed because the press cannot be stamped; the film with the ledger has never been used for press timing, and the notes have to exist.
2. **B3, "Asking…".** It shows about 130 ms, and "the ring left the page at the press, so the sampler wrote nothing" on the last try. The film must catch it.
3. **B12, "Sum up again" on an old chat.** It stays greyed until the uncovered turns do not fit; two tries could not break it; "very long turns" is a guess.
4. **B7, the Reinstall size line.** Two tries; the layers survive an image removal. It may need `podman` rights the driver does not have.
5. **B8, Cancel in the setup steps.** Never tried; the steps last seconds and the rig has to hit them; it needs the Ollama service stopped on purpose.

### (2) Lines in the roadmap's Verify section that look out of date or contradict another line

1. **Line 278 (typed name):** "Up or Down out of the field and back still fails (in Bugs)". The Bugs section has no such entry now, and plan 109's report (17.2) says "Up or Down back to the typed-name field lands on it"; the Deck walk is `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json` (Down, Up, Up, Down, landing on the field). Only the typed halves are owed.
2. **Line 298 (chips):** "Rows 02 to 09 passed on the Deck by 2026-10-02". testing-manual.md row CHIP-BUTTON-05 says "owed ... the maintainer's own eye" and row CHIP-BUTTON-06 says "PARTIAL ... the agent chip UNCLEAR" (plan 107, `plan107-CHIP-BUTTON-06.json`).
3. **Lines 221 and 223 (double presses):** line 221 says "no Deck row, because the rig cannot press fast enough"; line 223 says "a true double press on + (tests only ...)"; 110-code-look.md section 5.2 lists "CANCEL1118-CHATS, the true double press on + (two scripted clicks)" as a rig check. The two lines in the roadmap say "tests only", the code look says the rig can try it.
4. **Lines 231, 232 and 287 (the job-card entries):** all three still say "Still owed / Owes: row P105-JOB-CARD-ELSEWHERE-01", directly after saying it passed on 2026-12-01 (testing.md row P105-JOB-CARD-ELSEWHERE-01: card, bar and ring return PASS; only the 4-second linger is a call, filed in Bugs lines 94 and 95).
5. **Line 331 (the Ollama tab looks dated):** names no owed row. testing.md row P105-OLLAMA-BUTTONS-01 still owes the "Turn on internet downloads?" box and the ring back on Update after B (group E).
6. **Line 327 (keep-alive):** "Still owed: P108B-HAND-01" only. testing-plan-108b.md also lists P108B-GAME-START-PC as "NOT RUN 2026-11-23, the session's call", and the code look section 5.6 lists it as a rig check.
7. **Line 326 (smoother scrolling):** "two new stops there, see the error entry in Bugs". That entry (the captured "ResizeObserver loop" line) is DONE on 2026-12-11 (roadmap line 374; lane BG1). The route in the runbook may match the tab again.
8. **Line 264 (jobLook dead style):** "look check, block D". Block D2 on 2026-12-02 ran with no download ("The download card and bar look ... was not seen", testing-plan-109.md line 68), so block D can no longer be the route; a download must run (B6).
9. **Line 260 (cancel routes):** "All three tabs passed on the Deck 2026-11-20". The testing-plan-107 row says Search passed in one shape only; Search's two other shapes, About from the QR code, X in a tab body, Quick Access closed mid-job and parental controls were "not made".
10. **Line 289 (heavy game):** the row P107-ASK-ANYWAY-HEAVY-01 in testing-plan-107.md (line 30) still says "the Deck's own screen half is still owed", while the entry says it was read on 2026-12-02 and the row P109-Z-HEAVY-PICTURE-01 is closed. Only the press is not done.
11. **Bugs line 92 (outside Verify, but it hides a missing Verify entry):** "'Plugin data cleared' never shows ... OPEN". Commit `93aba29f4` ("Clear all data shows 'Plugin data cleared', not 'Session cleared'") landed; no Verify entry carries it, and row P110E-BG2-TOAST-01 is "Not run" in testing-plan-110.md.
12. **Line 316 (spoiler chance):** "'Sum up again' stays greyed on the Deck; proven by its tests only, awaiting your word". The code look section 5.3 lists "P108C-OLD-CHAT second half (M:577)" as a rig check "No game, the AI held or slow". The row has a new setup idea now (B12) before it goes to the maintainer as tests only.

Twelve lines in all (11 inside Verify, one just outside it).

### (3) The maintainer's hand checks, shortest first (about 3 hours 15 minutes, estimates)

1. TAB-BAR-GHOST-01, 1 min
2. P110B-TOUCH-01, 1 min
3. P110D-HAND-TOUCH, 2 min
4. P108C-LOOK-01, 2 min
5. P110E-BG3-HAND-01, 3 min
6. Search Y with Steam's keyboard (F20), 3 min
7. The jitter film (P110-JITTER-AFTER), 3 min
8. CHIP-BUTTON-05 pictures, 3 min
9. P108C-EYES-01, 5 min
10. P108F-HAND-01, 5 min (in a game)
11. P110D-HAND-01, 5 min (in a game)
12. Typed model name and community copy (entries 17 and 30), 5 min
13. X2 parental, 5 min (a child account)
14. P108F-KIDS-01, 5 min (the Kids lock)
15. P110D-HAND-KIDS, 5 min (the Kids lock)
16. P108A-REDUCED-01 and P108A-EYE-01, 10 min
17. P77-OLLAMA-NOBOX-NOTE, 10 min (a child account)
18. The look pictures on the checks page (look check, room bar, AI models, colours, RO1's frame), 10 min
19. SCR-09 and SCR-10, 15 min
20. KIDS-LOCK-01, -02, KIDS-FOCUS-01 and the live check, 20 min (a child account)
21. P110C-HAND-01, 20 min (an evening)
22. P110B-HAND-01, 30 min (an evening)
23. P108B-HAND-01, 30 min (an evening)

Setting up a Steam Families child account is not counted (one setup serves items 13, 14, 15, 17 and 20, and part of 21).

---

## 10. Calls waiting on the maintainer (not checks; listed because a block waits on them)

- The "AI voice & personality" switch turned on and off for B3 and B9 (the maintainer's call of 2026-11-20 and 2026-12-01; unknown if granted).
- The press of "Ask anyway" beside God of War (B18): the freeze risk.
- A real download of a community model from hf.co or the Ollama library for the typed-name check.
- The two small things about the download bar (the 4-second linger and the question box jump), Bugs line 94.
- Whether the underlined word's stop belongs in the covered-ending walk (C2).
