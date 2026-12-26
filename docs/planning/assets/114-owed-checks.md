# Plan 114: every check that is still owed, sorted by what it needs

A read-only lookup of 22 December 2026 for [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md), copied as it came. The steps
of older checks are in [111-owed-checks.md](111-owed-checks.md). **Two things changed after it was written:** the monitor stays plugged
in, so every "own screen" item waits for the cable, and the maintainer allowed one more try at the checks that could not be made (the
plan's section 3).

**Sorting result.** I changed nothing and did not touch the Deck.

| Group | Entries |
|---|---|
| A. Rig can run it now | 8 |
| B. Already proven, paperwork missed | 2 |
| C. Rig cannot make the case | 13 |
| D. Needs the maintainer | 43 |
| E. Waits for something | 7 |
| **Total** | **73** |

D is large mostly because many entries need only one short yes, look or touch.

**How to read this**
- V = bugs to verify (37). F = features to verify (15). K = knowledge-base Deck checks (8). Q = calls waiting (10). P = partly built features (3).
- Evidence files are in `workshop:test-evidence/`. "p111-" below is short for `plan111-`.
- **Screen warning.** On 20 December the monitor cable was still in (`plan112-B1c-STEP5-OWN-SCREEN.json`). Anything marked "own screen" needs the maintainer to pull the cable (1 minute).
- Plan 113 is closed since 22 December and has let go of the Deck. Its nine unfinished rows are group G below, on top of the 73.
- "My idea" means a setup nobody has tried. I have not shown that it works.

## A. The rig can run it now (8)

- **V3 Cancel on the download bar** (P107-X2-CANCEL-ROUTES-01)
  - Setup: a download of 3 GB or more (**over 1 GB**), and one kept note.
  - Read: the focus on Search with a no-match word, then with a note open, then after closing and reopening the menu.
  - Pass: Down lands on a whole Cancel and Up returns; after reopening, the ring is on a visible control.
  - Parental controls are not part of the pass line.
- **V4 Remove the library shows nothing** (CANCEL1118-LIB-REMOVE)
  - Setup: back up the library, pad its folder with many dummy files so removal is slow (my idea), film, then restore.
  - Pass: "Removing the library…" shows at once and a second Remove does nothing.
  - **Library build or restore.** One honest try so far.
- **V13 Download boxes name the storage site** (P107-N1-SHORT-BOX-01, P103-STARTER-BOX-01)
  - Setup: move the AI models aside, open Browse models, "Install the starter set", downloads on and off, then Cancel.
  - Pass: the box fits without scrolling, names the storage site, and Cancel installs no model.
- **V14 Log after Clear all data** (P111-LOG-AFTER-WIPE)
  - Setup: **wipe**, with backup and restore.
  - Pass: the log folder holds a new log with lines in it.
- **V20 "Suggested" model was dimmed** (P111-TL-SUGGESTED-FOSS)
  - Setup: **own screen**, no AI model (move them aside), "Open source only" on, then off.
  - Pass: with it on, the suggested model is open source and not dimmed; with it off, as before.
- **V21 Stray mark on a stopped answer** (P111-PARTIAL-STRAY-MARK)
  - Setup: a small scripted stand-in AI on the PC that sends known text (**AI on the PC**). It needs writing first (my idea).
  - Pass: after Stop inside a bold mark, the screen and saved chat end with no lone mark and no lost word.
- **V22 PC address box has no name** (P111-PC-ADDRESS-LABEL, first-run popup)
  - Setup: same **wipe** as V14; open the box from the popup.
  - Pass: the box is named "PC address".
- **V32 AI models box shows one row** (P111-MR-MODELS-IN-VIEW-01)
  - Setup: **own screen**, AI on the Deck, Tiny and Large text, ten-row walk.
  - Pass: at least four whole model names at every step, five at the top, and the ringed row whole.

**Rig pieces inside entries held by another group.** Run these too.

| Entry | What to run | Pass line | Needs |
|---|---|---|---|
| V1 | Layout check and pictures of every tab | No findings except the known Search chips | Own screen |
| V8 | Read one model's date in the list | Gemma 3 270M says August 2025 | |
| V12 | Pull a community copy over SSH, then read the list (may not tag it that way; unknown) | Tagged; used from the middle level; skipped at "Open source only" | Download, size unknown |
| V17 | Count presses from the Session chip to the question box | Fewer than 29 (likely already met) | Chat with 21+ questions (row says 25) |
| F3 | Frame rate in a real fight (SCR-10) | At least 30 a second with a game running | Deep Rock Galactic: Survivor; maintainer starts the mission |
| F11 | Leave out the note-search model, then use the library (P105-FIRST-RUN-STEPS-01 part h) | An offer to get it is shown | About 270 MB |
| F15 | Walk the Search tab's own notes list | Each note's on and off switch is reached | One kept note |
| K2 | P111-K-BORROWED-01 and the made-up-boss half of P107-KC-BORROWED-ADVICE-01 | Made-up bosses get the honest opening and borrow no note; the real boss gets its note | AI; test library may be needed (unknown). Could fail: one echo seen 16 December |
| P1 | Headline first: pictures and popup over a light game (P105-HEADLINE-01) | One short opening line that carries the point | A light game |
| P2 | Chats menu: New chat, Save to Desktop, Sum up, unread dots | Each does what the old row did | |
| P2 | Reduce Motion look; every plan-84 row on the monitor | Each row's own line | Monitor |
| P3 | Second evening of the night run (P108E-NIGHT-RUN) | Ends by itself and writes its report | |

## B. Already proven (2). All files confirmed to exist.

- **V9 Lopsided buttons, look check.** `p111-QA-LOOK-01.json` (own screen, six tabs clean), `p111-QA-LOOK-01-about-O.json` and the other `-O` files (monitor). Search's chip findings are filed separately (V16). These builds are older than the clean-up, so V1's run is a cheap recheck.
- **V19 White dropdown on About.** `p111-P111-LK-DROPDOWN-01.json`, with `screenshots/p111-…-ring-off.png` and `-ring-on.png`. Both states read dark. The list-open and Back readings were unclear, but the entry does not ask for them.

**Smaller pieces also proven**

| Entry | What is proven | File |
|---|---|---|
| V13 | Downloads-on box on the Ollama tab | `p111-P111-W23-STARTER-BOX-ON.json` |
| V30 | Notes line with no cover (one odd dash noted) | `p111-P111-NW-NOTES-LINE-p11b.json` |
| P2 | Delete chat with its box | `p111-P111-CONFIRM-GAP-z.json` |

## C. The rig cannot make the case (13)

| Entry | Tries | Evidence | New setup that could? |
|---|---|---|---|
| V2 note offer after screen-only reload | **1 block, 2 routes** (below your bar of two) | `plan97-P93-B6-NOTE-OFFER.json` | Maybe: reload only the plugin's screen code through the debug page (my idea) |
| V10 "Asking…" button's place | 3 | `plan107-`, `plan109-P107-A1-ASKING-01.json`, `p111-…-1Ba.json` | Yes: film the press |
| V11 "Removing…" and buttons change together | 3 | `plan107-P107-D2-LIBRARY-REMOVE-01.json`, `p111-…-v2.json`, `-v3.json` | Yes: V4's slow removal (my idea) |
| V23 Down stuck, focus lost | 3 | `p111-P111-XD-LONG-ANSWER-TRAP.json`, `-d1e`, `-d1f` | No. The auditor says keep it open |
| V24 details tab strip, focus lost | 5 nights | `plan104-P104-M-LOSTFOCUS-try2.json`, `p111-P103-DETAILS-STRIP-01.json` | No |
| V25 early Cancel on a download | 3 nights | `p111-CANCEL1118-PULL-EARLY-1Ab.json` | Unknown: a stand-in that answers, then stalls |
| V28 stopped answer, round 3 | 2 unclear | `p111-P107-FL-STOPPED-DOWN-01-S1.json`, `-v1.json` | **Yes: use the monitor.** Its taller panel fits the part that was too tall |
| V29 "No response text." | 1 run of 8 questions | `p111-P111-M7-NO-RESPONSE-TEXT.json` | Yes: V21's stand-in AI |
| V30 two odd-answer wordings | 8 | file for the 8 tries: unknown | Yes: V21's stand-in AI |
| V31 star on a model Ask skips | 2 | `p111-P111-BX-STAR-DIMMED.json`, `-v2.json` | Maybe: the memory-limit test file to make a model "too big" |
| V33 half-second guard on "are you sure?" | 2 | `p111-P111-CONFIRM-GAP-s4.json`, `-z.json` | **Yes: script A, Left, A inside half a second.** I saw no try of this |
| K6 notes block, focus lost | 5 nights (same test as V24) | same as V24 | No |
| K7 Down after Undo | 3 not reproduced, plus 1 could not run | `p111-P111-N2-UNDO-DOWN.json` | No |

## D. Needs the maintainer (43)

| Entry | Min | Do this |
|---|---|---|
| V1 own-screen look | 5 | Pull the cable, open each tab, look for cut text or a lost highlight |
| V5 Enter from Steam's keyboard | 1 | Type a question, press its Enter, press Down once: it reaches Stop |
| V6 parental-lock leftover (P77) | 3 | On the child account, press the three refused buttons, then close an unrelated box: the ring stays |
| V7 "2 jobs" half-second wait | 1 | Say yes to tests only |
| V8 made-up model names | 3 | Type "someone/mistral:7b" (not marked open source); say yes to the tests for the rest |
| V12 community copy | 3 | Type a slash name and check the download notice (P107-M1) |
| V15 unused style | 1 | Say the two pictures (`p111-P109-X1-DEAD-STYLE-01-card.png`, `-bar.png`) look the same |
| V17 long Session list | 1 | Decide whether the memory card's extra stop is wanted |
| V18 Kids switch | 2 | With the lock on, the screenshot switch is grey, off, and A does nothing |
| V26 second language in first popup | 1 | Say "close it": there are no translated words to read |
| V27 type a model name | 3 | Type a name by hand and pull it (P107-P1) |
| V34 freeze beside a heavy game | 1 | Yes or no: is the 16 December result enough |
| V35 scroll jitter | 2 | Watch `plan110-P110-JITTER-AFTER-b5.mkv` |
| V36 ghost tab bar | 1 | With a game on, tap Show details, Session, then scroll by finger (also P84-TABS-02) |
| V37 graphics-memory crash | 1 | Decide: leave open (auditor's advice) or accept |
| F1 install from the README | 10 | Install from the README's address and use it |
| F2 chips | 2 | Look at the chip pictures (CHIP-BUTTON-05, 06) |
| F3 smooth answers | 3 | Judge the look; start a fight for the rig |
| F4 screenshot notice | 6 | In a game press Steam+R1, tap the notice by finger, repeat with the Kids lock; choose 2 or 3 stars |
| F5 summary spoiler rating | 5 | Sum up a long chat of yours; judge rating and readability (P108C) |
| F6 screenshot offer | 4 | Steam+R1, attach and ask; repeat with the lock (P108F) |
| F7 "Ask anyway" in the bubble | 1 | Look at `p111-P107-L1-…-1Ba-L1-place.png` |
| F8 sections open as you walk | 1 | Decide whether ring jumps between rows count (N8) |
| F9 smooth scrolling | 5 | Walk Settings and Developer; then again with Reduce Motion |
| F10 keep-alive | 5, in an evening | Say whether the first answer's wait in a game is fine |
| F11 first-time setup | 1 | Accept that there is no second language |
| F12 memory bar | 5, in an evening | Finger tap frees the AI; Kids lock; is the game's number believable |
| F13 Kids lock | 10 | Run KIDS-LOCK-01, 02, FOCUS-01 and the live Steam check |
| F14 Auto mode | 3, in an evening | Note any odd pick; tap the Auto line by finger |
| F15 Search tab | 1 | With Steam's keyboard open, press Y |
| K2 borrowed advice | 2 | Accept the honest-opening row (P109-KH1) as tested; it cannot be measured properly |
| K4 honest opening with Headline first | 1 | Say yes to the tests (auditor says the wiring is covered) |
| K8 hidden spoiler box | 1 | Does a shortcut's own number count as "no Steam ID"? |
| Q1 monthly ten replies | 15 | Read and judge them |
| Q2 plan 100 wording | 10 | Read the notes and tips |
| Q3 honest answer in Speed mode | 2 | Keep it off or not |
| Q4 borrowed-advice fix is on | 1 | Say keep it or turn it off |
| Q5 two samples of ten | 20 | Read them (whether the files exist: unknown) |
| Q6 focus-lost checks | 1 | Say yes to tests only (settles V24, K6, K7) |
| Q7 leftover backups | 2 | Say which to delete |
| Q9 Paper Mario titles | 2 | Keep or change four titles |
| Q10 ten unanswered notes | 10 | Answer them |
| P1 Headline first | 2 | Judge whether the ending-question opening gives too much away |

The child-account items (V6, V18, F4, F6, F13) fit one sitting. F10, F12 and F14 fit one evening of play.

## E. Waits for something (7)

| Entry | Waits for |
|---|---|
| V16 Search chip fade | The layout checker must learn that a sideways row is cut on purpose (or a yes closes it) |
| K1 released plugin with the new library | Publish day |
| K3 bare follow-up | A switch that is off (also the maintainer's call) |
| K5 "load order" search | A switch that is off |
| Q8 Left 4 Dead 2 words | A published library |
| P2 more room for the answer | Reading mode (step 9) is not planned yet; the finger tap is also owed |
| P3 finish the test rig | Ten good nights before the schedule. Also the maintainer's report read (5 min) and safety-stop check (3 min) |

## G. Left over from plan 113 (9 rows)

Added 22 December, when plan 113 closed. The rows, with what each must show, are in [testing-plan-113.md](../../testing-plan-113.md). Results go
there too. All on the outside monitor.

| Part | Row | What is left | Needs |
|---|---|---|---|
| G1, block 1 | P113-SEARCH-TYPED | Type "man" on Search, then walk every row | |
| G1, block 1 | P113-SEARCH-ROWS-MOVE | One word, then another that shares a match, walked both ways | More than 120 presses each way |
| G1, block 1 | P113-SEARCH-WORD-TWICE | The lit word again, then a note's switch. A jump is expected before lane FN | One kept note. Again after FN lands |
| G1, block 1 | P113-PERMISSIONS-WALK | The walk with Back showing. The parental lock part is the maintainer's | |
| G1, block 1 | P113-PAPERCLIP-FIRST-ROW | Both rows greyed, and the first row greyed during a capture | Screenshot permission off for the first, then put back |
| G1, block 1 | P113-LEFT-RIGHT-MENU | Three tries from "N earlier", and two more from an answer paragraph | A chat long enough to show "N earlier". Lefts at a person's pace |
| G1, block 1 | P113-RETRY-AFTER-FINISH | The highlight waits on the question's text while an answer finishes | Again after lane UR lands |
| G2, every deploy | P113-FIRST-OPEN-DEPLOY | The first open after a deploy puts the highlight on the question box | A deploy, no game running |
| G3, block 4 | P113-UPDATE-BOX-YES | Yes on "Update Ollama?", read at 0.5 and 3 seconds, then Cancel | About 1.5 GB, and an update on offer. Ollama's version is read before and after |

A block holds at most 12 light checks, so block 1 is run as two if G1 does not fit.

## Closing lists

**Close completely if every A piece passes (8):** V3, V4, V13, V14, V20, V21, V22, V32. V9 and V19 close with paperwork alone. V21 needs the stand-in AI written first. V4 rests on my untested slow-removal idea.

**Close if the maintainer says "the tests are enough" for group C (13):** V2, V10, V11, V23, V24, V25, V28, V29, V30, V31, V33, K6, K7. The auditor advised against it for V23 and called V33's test weak. Try V10, V28 and V33 on the rig first. A yes would also close V7, V26, V34, K4 and Q6.

## Roadmap text that is out of date

| Entry | Roadmap says | Testing files say |
|---|---|---|
| V13 | "the downloads-on form is still owed" | "both Ollama-tab forms PASS… Still owed: the forms under Browse models" |
| V9 | "Owes the look check QA-LOOK-01 on the new build, on every tab and both screens" | "PASS for six tabs, the two known findings on Search" (19 December) |
| V19 | "Owed: two Deck pictures, ring on and off" | "Ring-on half passed", and both pictures are on file |
| V26 | "Still owed: the second language" | "there was no second language to read" |
| F7 | "Passed in part on the Deck 2026-11-20" | "2026-12-15: place and reloaded look PASSED; the colours cannot run as written" |
| F8 | title: "the tab-end case is still owed"; body: it "was made on 2026-12-15" | P105 row: "COULD NOT RUN: no way found to set it up" |
| K8 | "two boss questions got general answers with no box" (9 November) | "half 2 PASSES, half 1 UNCLEAR" (15 December) |
| P2 | still owed: "the chats menu's actions" | Rename passed by hand 18 October; Delete passed 16 December |

One is the other way round. K2's roadmap says the typo half passed on 15 December, but the P107-KC row still says it is owed.

## Unticked rows in `docs/testing-manual.md` that neither roadmap file names

| ID | What it checks |
|---|---|
| FOCUS-GRAPH-01 to 05 | Blank checklist for new controls |
| P97-L11-PC-PACE-EYE | Judge PC answer pacing recording |
| STRAT-SPOIL-DRG-01 | Boss names wrongly hidden |
| HADES-UNNAMED-STREAM-01 | **Marked FAIL, open**: spoilers while streaming |
| HADES-UNNAMED-01 | Unnamed story detail stays hidden |
| DRG-01e, 01f | Spoiler checks, streaming off |
| THINKING-OPENER-01 | Settled; keep as regression |
| KB-CANCEL-01 | Cancel during library download |
| KB-FORMAT-REFUSE-01 | Old plugin refuses new library |
| OLLAMA-KEEPALIVE-FOCUS-01 | Slider ring position. Closed 2026-12-23, not a bug |
| ROUTING-FOCUS-01 | Try-order box looks right |
| PRESET-ONE-LINE-04 | Chip scrolling calm and cheap |
| QAMP-DECK-01 to 05 | Withdrawn; feature was removed |

There are also unticked lines with no ID: line 312 (summary card hidden behind the bar), 435, 470, 484 and 496.

**Limits of this sort.** I opened only some evidence files and leaned on the testing rows for the rest. I found no answers from the maintainer's checks page after 16 December; whether any exist is unknown.
