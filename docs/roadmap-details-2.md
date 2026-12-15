# Roadmap details, second file

More long notes for roadmap entries that are still open, in Verify or on the watch list. The first file,
[roadmap-details.md](roadmap-details.md), was near its size limit, so the roadmap's consolidation of 2026-11-24 put
its moved text here. Each roadmap entry links to its own block. The same rules hold as in the first file: nothing is
deleted, and notes for finished work go word for word to [archive/roadmap-details-closed.md](archive/roadmap-details-closed.md).

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Moved from the roadmap: consolidation of 2026-11-24](#moved-from-the-roadmap-consolidation-of-2026-11-24)
  - [Verify: bugs that need verification](#verify-bugs-that-need-verification)
  - [Verify: features that need verification](#verify-features-that-need-verification)
  - [Features](#features)
  - [Bugs](#bugs)
- [Notes moved from the roadmap 2026-12-14 (plan 111 sweep K0)](#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0)
  - [A spoiler-chance rating for the chat's own summary](#a-spoiler-chance-rating-for-the-chats-own-summary)
  - [On the Search tab, the game filter chips touch the edge of the panel](#on-the-search-tab-the-game-filter-chips-touch-the-edge-of-the-panel)
  - [Smoother D-pad scrolling: the page slides to its new place instead of jumping](#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping)
  - [On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"](#on-an-opened-ending-cover-up-from-the-follow-ups-first-button-did-not-go-back-to-tap-to-hide)
- [Notes moved from the roadmap 2026-12-15 (plan 111 sweep K1)](#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1)
  - [With a game running, + names the new chat after the game, and the empty chat is saved and counted](#with-a-game-running--names-the-new-chat-after-the-game-and-the-empty-chat-is-saved-and-counted)
  - [On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away](#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away)
  - [Other size watchers made in the plugin's own window may react late on the Deck](#other-size-watchers-made-in-the-plugins-own-window-may-react-late-on-the-deck-1)
  - [On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide" (the roadmap entry as it stood before plan 111 lane CV)](#on-an-opened-ending-cover-up-from-the-follow-ups-first-button-did-not-go-back-to-tap-to-hide-the-roadmap-entry-as-it-stood-before-plan-111-lane-cv)
<!-- /toc -->

## Moved from the roadmap: consolidation of 2026-11-24

On 2026-11-24 the roadmap was cut from about 100 KB to about 71 KB so that each entry reads in a few plain sentences.
Every line that left an entry is below, word for word, under that entry's title: dated results, commit hashes,
evidence file names, long histories and earlier sightings. The entry keeps its stars, tags, title, status word, where
it stands now, what is owed, its plan links and one link to its block here. No star, status or decision changed.

### Verify: bugs that need verification

#### If only the screen side reloads, the last answer's note offer can show again

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **If only the screen side reloads, the last answer's note offer can show again** — **VERIFY, fixed 2026-10-14 (plan 93, `0e619d7c`). Was OPEN, reported 2026-10-12 by plan 92 lane N2; not seen on the Deck.**
  The offer to keep your question as a note comes with the answer. If only the screen side of the plugin reloads (the back end keeps running), the last answer's card could be drawn again. Found by reading the code, no evidence file.
  **Fixed 2026-10-14 (plan 93, `0e619d7c`).** Owes row **P93-B6-NOTE-OFFER** on the Deck (tests only so far). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).

#### Chat controls that did not react or failed silently

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **Chat controls that did not react or failed silently** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `955e96c66`, `7a315c196`, `8698e9a6e`, `688307075`, `52ad1cf3c`, `9baa02a69`, `8c4f29477`).**
  The + pressed twice made two chats; "Sum up this chat" kept its label; Delete chat showed no sign of work; a failed delete, rename or open closed with no message; a picked chat showed the old chat's words until the fetch came back.
  Now one chat per press, "Summing up" and "Deleting…" at the press, a message on a failure, and the old words cleared at the pick. **Deck 2026-11-19 (build `bf446f1bc`): part passed** (opening another chat, "Deleting…"; older reading: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k7-notes-moved-from-the-roadmap-2026-11-20)). **Still owed:** a true double press on + (tests only) and "Sum up this chat" turning busy at the press. **Deck 2026-11-20 (plan 107 block S3): the "Summing up" half COULD NOT RUN again** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)).

#### Remove on the knowledge library showed nothing until the answer was back

The lines that left the roadmap entry, word for word:

- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `8ca75df03`).**
  Now the line under the buttons reads "Removing the library…" at once and a second Remove is ignored. Owes **CANCEL1118-LIB-REMOVE, by hand** (it removes the library). No Deck run yet.
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`):** "Removing the library…" at once is UNCLEAR (the menu closes while the box is up and the removal was over before it came back); the second press COULD NOT RUN (`workshop:test-evidence/plan107-CANCEL1118-LIB-REMOVE.json`). Still owed.

#### A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** —
  **VERIFY, fixed for all buttons 2026-09-29 (plan 77, tip `7c8ac206`).**
  A press that opens no box no longer leaves a note that throws the ring back later. Earlier fixed (`6ef8cedf`) for the library's Update and "Pull nomic-embed-text" buttons; now also "Update AI & models" and the Tier 1 and Tier 2 install buttons.
  Passed on the Deck 2026-09-29: the box half. Still owed: the parental-lock half, which needs Steam Family View with a PIN (maintainer's checks page; skipped 2026-10-18, a child account is needed first). Row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md). Full note: [roadmap-details.md](roadmap-details.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).

#### On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 is closed and the entry is in Done.**

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar** — **VERIFY, fixed 2026-11-17 (plan 106 lane F3, `dbe3ebc5d`): the hint is dropped on Main. Was OPEN, noted 2026-11-17 (plan 105, the second opinion on the job card, consult 8).**
  The bar at the panel's foot shows while a download card is out of sight. On Main its X does nothing and the pad has no way onto it.
  Tests only; owes row **P105-JOB-CARD-ELSEWHERE-01** (the bar). **Since 2026-11-20 the pad reaches the bar's Cancel on every tab (lanes M3 and X2) and X stops nothing anywhere** (see "On Main, the download bar's Cancel can only be reached by touch" and "X on a long job's controls").
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`):** the bar (300 by 56 px) and its Cancel were measured and no "Cancel X" hint is drawn; the library half of the job card could not run (5.9 MB, 1.5 s). Still owed (`workshop:test-evidence/plan107-P107-M-BAR-01.json`).

#### The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 and row P107-TWO-JOBS-CHIP-01 are closed. Only the Cancel's half-second wait is still owed, as tests only.**

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **VERIFY, fixed 2026-11-17 (plan 106 lane F3, `d1d47e78c`, `04d4346ea`). Was OPEN, noted 2026-11-17 (plan 105, consult 8).**
  With two jobs the bar shows a "2 jobs" chip; when it goes away while the ring is on it, the ring now moves on. The bar's Cancel also waits half a second after the job it shows changes, so it cannot stop the wrong download. Tests only; owes row **P105-JOB-CARD-ELSEWHERE-01**.
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`): not run.** A small model pull and the library download could not overlap because the library ends in about 1.5 s; the library half of the job card and the ring's return stay on the stand-in and tests (row P107-TWO-JOBS-CHIP-01).

#### A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat** — **VERIFY, fixed 2026-11-17 (plan 106 lane R4, `5a9a9e045`, `741c9560e`, `50adcb979`). Was OPEN, filed 2026-11-17 from plan 105's review (items 8, 11 and 14); plan 106, lane R4.**
  A name such as `someone/mistral:7b` typed into the custom download box is labelled open source because the part before the slash is ignored. The `gemma4:26b` row borrows its month and the list does not say so; `gemma3:270m` shows July 2025 and may be August. The Deck test script that places a chat can drop a chat made at the same moment (test tool only).
  Now: a name with a part before the slash no longer counts as open source (only Ollama's own library names do); `gemma4:26b` says its month is borrowed and `gemma3:270m` shows August 2025 (Google's post of 14 August); the chat-placing script re-reads the chat list before each write and checks the saved copy's checksum. **Tests only; no Deck row filed.** The visible side effect is in Bugs.

#### Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `99fd152fd`, `fcf5e72ae`).**
  Now the button reads "Clearing…" from the press; the box itself is unchanged. **Deck 2026-11-20 (plan 107 block W1; two wipes):** "Clearing…" showed and the first-time popup opened. **Still owed: "from the press"** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Row **CANCEL1118-CLEAR-ALL**, by hand.
  **Closed 2026-12-02 (plan 109 sweep 5):** the wipe worked twice on the Deck (block W); "Clearing..." from the press is closed on tests only, by the maintainer's word of 2026-12-01. New open bug: "Plugin data cleared" never showed (roadmap Bugs).

#### Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** — **VERIFY, fixed 2026-10-18 (plan 96 F25, `098e8a08`, `a978d095`, `0fd1818b`, `a29f9eb0`). Was OPEN, asked 2026-10-17 (plan 95 filming).**
  Seen: "Test connection" and the PC address box sit flush right while the box's left gap is 16 px; on the About tab the three links hug the left with the QR code on the right, and "Bugs & Feature Requests" needs 172 px in a 158 px button. Run the new look check (row QA-LOOK-01) on every tab and both screens, fix each finding.
  **Fixed 2026-10-18 (plan 96 F25).** Owes **QA-LOOK-01** on the new build, on every tab. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).

#### The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `58d4e88be`, `0917bb3ad`, `341905dc3`, `b0e877f71`).**
  Now the switch flips at the press (and back with a message if refused), Remove dims the row at once, and Keep reads "Saving…".
  Owes **CANCEL1118-NOTES**: the Deck had no notes on 2026-11-19, so the row could not run (`workshop:test-evidence/cancel1118-NOTES.json`); the switch is in `workshop:planning/assets/cancel1118-runbook-A.md`; Remove and Keep are by hand, they are the maintainer's notes).
  **Deck 2026-11-20 (plan 107 block A2b):** Remove PASSED; Keep and the switch UNCLEAR, still owed (`workshop:test-evidence/plan107-CANCEL1118-NOTES.json`). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### "Ask anyway" shows no sign it was pressed until the question starts

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **VERIFY, fixed 2026-11-19 (plan 107 lane A1, `ecbfaf7bb`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  A second press was already harmless (the double-press fix). Now the button reads "Asking…" from the press and ignores a second press. Found by reading the code.
  Row **P107-A1-ASKING-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (plan 107 block Z, the OUTSIDE screen live, build `34dfb8d91fac`): passed in part.** "Asking…" with its turning ring on the first frame after the press, the button did not move, a second A added nothing (the "asked anyway" count went 0 to 1); "within one frame" UNCLEAR (the page drew 2 frames under the game's load). **Still owed:** the Deck's own screen (`workshop:test-evidence/plan107-P107-A1-ASKING-01.json`). Its look changed again in lane L1 (Features below).

#### Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** — **VERIFY, fixed 2026-11-19 (plan 107 lane A3, `ff81c978c`, `f2e714a01`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Not seen in use: words normally arrive many times a second. Tested with a server that goes quiet: Stop returned in 5.7 s before the fix and at once after; the chat summary's time limit likewise (8.0 s before, 0.7 s after).
  Tests only for the stalled case (the rig cannot make a dead network). Owes row **P107-A3-STOP-STALL-01** in [testing-plan-107.md](testing-plan-107.md): on the Deck it only checks that a normal Stop still ends at once.
  **Deck 2026-11-20 (plan 107 block C1b):** measured, not a strict pass: the notice came 413 ms and 360 ms after the stopwatch started, upper bounds (`workshop:test-evidence/plan107-P107-A3-STOP-STALL-01.json`). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** — **VERIFY, fixed 2026-11-19 (plan 107 lane A4, `0b5ef4760`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Now the header stays on "New chat" and the message reads "You are still on a new chat." Found while fixing the chat controls. Unit-tested; Deck result below.
  Owes row **P107-A4-CHAT-UNREADABLE-01** in [testing-plan-107.md](testing-plan-107.md) (Deck; one chat's file in the plugin's chat folder is made unreadable on purpose).
  Deck runs of 2026-11-20 (blocks B1 to B4): the toast, the header and the ring pass; the LT new-chat route is still owed. [Full note](roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20).

#### A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)

The lines that left the roadmap entry, word for word:

- ★ `[KB]` `[voice]` **A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)** — **VERIFY, fixed 2026-11-19 (plan 107 lane D1, `c199e44ba`, `ec19da023`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  This held for the knowledge library and the speech model's second-choice download. Now Cancel while connecting ends within a second. The security reviewer read it: land as is. Two optional follow-ups are in Bugs ("Two small gaps left from the security read of Cancel while connecting").
  **Proof is partly tests only:** the Deck can reach the lookup step only; the download's own connect and the speech model's fallback are proven by socket tests. Owes row **P107-D1-CANCEL-CONNECT-01** in [testing-plan-107.md](testing-plan-107.md) (Deck).
  **Deck 2026-11-20: not run.** The library is 5.9 MB and installs in about 1.5 s, so there was no moment to cancel and no bar (`workshop:test-evidence/plan107-CANCEL1118-LIB-CANCEL.json`); the unreachable-site route is not built. Still owed.
  **Closed 2026-12-02 (plan 109 sweep 5):** the end passed on the Deck 2026-12-01; the timing is closed on tests only, by the maintainer's word of 2026-12-01.

#### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do

The lines that left the roadmap entry, word for word:

- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **VERIFY, fixed 2026-11-19 (plan 107 lane D2, `bc62b316c`, `a696a9e4f`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Now the buttons change in the same update as the line. The done-line is one sentence, "Library ready." (the maintainer's pick, D144), after a first install or an update. Found by reading the code. Unit-tested; Deck result below.
  Owes row **P107-D2-LIBRARY-REMOVE-01** in [testing-plan-107.md](testing-plan-107.md) (Deck; a second half checks the line after an Update and a reload).
  **Deck 2026-11-20 (plan 107 block C1b):** the done-line half passed but stale; the same-frame half UNCLEAR (Quick Access is not drawn while the Remove box is up). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): the removal half PASSES** (Done: "After the library is removed, the green 'Library ready.' line stayed"); the same-frame half stays owed.

#### The "summed itself up before this answer" row sits under its answer

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **The "summed itself up before this answer" row sits under its answer** — **VERIFY, fixed 2026-11-20 (plan 107 lane T1, `55e3df98b`, `087fda2e1`, `07d48537d`). Was OPEN, found 2026-11-10 (plan 103 Deck block D1, row P103-SUMUP-01).**
  The row's words say "before this answer" but it was drawn under it. Now it sits right above the answer it speaks of (the maintainer's pick, D144, board 6, choice A). Down from the question, the notes line or the reasoning line lands on the row, then on the answer's first section; Up from the answer's first section lands on the row by name. A second opinion said land after one change (Up as a fixed move onto the row), which was made. Unit-tested only so far.
  Owes row **P107-T1-SUMMARY-ROW-01** in [testing-plan-107.md](testing-plan-107.md) (Deck). Extra reads there: Down from the question, from the notes line and from the reasoning line; Up from the first section, from a cover that is the answer's first stop and from a glossary word's section.
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): COULD NOT RUN.** The placed chat held 94 turns and did not sum itself up. It needs a real long chat: the maintainer's list (`workshop:test-evidence/plan107-P107-T1-SUMMARY-ROW-01.json`).
  **Closed 2026-12-02 (plan 109 sweep 5):** closed on tests only, by the maintainer's word of 2026-12-01; the Deck never got a chat that summed itself up.

#### The download card's one line of site names is cut off with "…"

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **The download card's one line of site names is cut off with "…"** — **VERIFY, fixed 2026-11-20 (plan 107 lane C1, `885c331b4`). The site names were fixed 2026-11-17 (plan 106 lane L1, `a8ddc36d6`) and seen whole on the Deck (block W1e: "From ollama.com, github.com and ollama.ai" and "From ghcr.io, ubuntu.com and huggingface.co", `workshop:test-evidence/plan106-P106-W1E-V5.json`, `plan106-P105-JOB-CARD-ELSEWHERE-01-w1e-V1.json`). Found 2026-11-17 (plan 106 block W1c, row P105-OLLAMA-BUTTONS-01).**
  The line above the site names, "Keep the Deck awake and online until this finishes.", was clipped with "…". It now reads "Keep the Deck awake and online until done.", short enough to fit. On the Deck the new words were read on the update card (block C2a, build `606388d72`, `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01-update.json`); the clipping and the 110 px were not measured. Evidence for the old sighting `workshop:test-evidence/plan106-P105-OLLAMA-BUTTONS-01.json`.
  Owes row **P107-C1-CARD-LINE-01** in [testing-plan-107.md](testing-plan-107.md) (Deck): the line reads whole and the card stays 110 px. **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block C, build `486da7a695e2`): the line reads whole, 235 of 235 samples, card 110 points; evidence `workshop:test-evidence/plan109-P107-C1-CARD-LINE-01.json`.**

#### On Main, the download bar's Cancel can only be reached by touch

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **On Main, the download bar's Cancel can only be reached by touch** — **VERIFY, fixed 2026-11-20 (plan 107 lane M3, `d5866567f`, `aeb8ebe0d`, `a03859362`; the maintainer's pick, D144). Was OPEN, noted 2026-11-17 (plan 106 lane F3, found while building it).**
  Down from any button under the question box now lands on the bar's Cancel, and Up goes back to the one it came from. It also works with a screenshot attached, and the way back never crosses to another tab's stop. The Deck measurement made before the fix (row P107-M-BAR-01, build `07d48537d`) read the bar (300 by 56 px) and its Cancel (54.4 by 26 px), saw no "Cancel X" hint, and could not reach the Cancel by pad: the bar was gone before the second press (`workshop:test-evidence/plan107-P107-M-BAR-01.json`). Unit-tested; Deck result below.
  Owes row **P107-M3-BAR-CANCEL-01** in [testing-plan-107.md](testing-plan-107.md) (Deck): a small model pull makes about eight seconds of bar, so start the presses within a second: Down from Ask, Clear, the mic and the mode button, Up from the bar.
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): the route PASSES from the question box.** Down, Down landed on Cancel (visible, 2 of 2 tries); Up returned to Ask (1 try). Not run: Down from Clear, the mic and the mode button. **A on Cancel could not be judged** (the small download had finished; `workshop:test-evidence/plan107-P107-M3-BAR-CANCEL-01.json`).

#### The model licence rule now counts community copies as "unknown" under "Open source only"

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107 lane M1, nine commits `982f32397` to `794f77093`; the maintainer's pick, D144). Was OPEN, a visible change chosen on purpose in plan 106 lane R4 (`5a9a9e045`).**
  A name with a slash can now be typed in the name box (from Ollama's own registry, hf.co or huggingface.co only); the box always asks first and names the site; the list tags such a model "Community copy"; a copy of a known family is used from "Also try open-weight models" up and never at "Open source only", and a message says why; a reply from one says on its model chip "Community copy: bonsAI did not check who made it or its licence."; "Update AI & models" skips community copies and says so. The licence read and the security read are done and their changes are in. Unit-tested only so far.
  **For the maintainer, not changed:** a copy counts as "a copy of a known family" when its name only starts like one (for example `someone/phi-anything`).
  Owes row **P107-M1-COMMUNITY-COPY-01** in [testing-plan-107.md](testing-plan-107.md) (Deck). The rig cannot type into the name box, so this check needs a person's hand (see the rig entry in Features).

#### After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."** — **VERIFY, fixed 2026-11-20 (plan 107, `35dc66218`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block B1, build `07d48537d`; seen twice more in block B3).**
  The first fix (lane A4) covered only the spot reached with LT past the newest chat; every Deck run used +. Now a chat made with + says it too. Unit-tested; Deck result below. Row **P107-A4-CHAT-UNREADABLE-01** still owes the LT route from a new-chat spot. Evidence for the sighting `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try3.json`. **Deck 2026-11-20 (block B4, build `606388d72`): the + route PASSES** ("You are still on a new chat."); the LT new-chat route was not tested (`workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try4.json`).

#### Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload

The lines that left the roadmap entry, word for word:

- ★ `[voice]` `[ollama]` **Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload** — **VERIFY, fixed 2026-11-20 (plan 107 lane R1, nine commits `78533e5c5` to `42a4c936f`; the maintainer's pick, D144). Was OPEN, noted 2026-11-17 (plan 106 lane F3).**
  Reinstall now asks first ("Reinstall the voice engine?", about 650 MB in all), really removes the engine, the chosen speech model and the build image, then installs again. A Cancel at any moment leaves something Install can finish; a linked engine folder is refused; a leftover pid file can no longer stop another program. The security read said land as is; three small fixes were taken. The "Library updated" line is lane D2's. Unit-tested; Deck result below.
  Owes row **P107-R1-REINSTALL-01**, the size line only. **Deck 2026-11-20 (block C2b): both halves PASS; the size line is UNCLEAR** (the build image was already on the Deck). **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed. [Full note](roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### AI model downloads are handed on to a storage site (*.r2.cloudflarestorage.com) that no download box names

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **VERIFY, fixed in code 2026-11-20 (plan 107 lane N1, `1eac2ff6e`). Was OPEN, found 2026-11-20 (plan 107 lane O1).**
  Every model download surface now names `cloudflarestorage.com`. The security read said land as is; two wording fixes were taken. The Deck look is owed with the box: row **P107-N1-SHORT-BOX-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block W1):** the "Turn on internet downloads?" box and the first-time popup named all six sites; the other forms are not yet seen (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Still owed.

#### The first-time setup card's small print left out githubusercontent.com

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` `[ui]` **The first-time setup card's small print left out `githubusercontent.com`** — **VERIFY, fixed 2026-11-20 (plan 107 lane O3, `773c1c180`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block W2a, row P105-FIRST-RUN-STEPS-01, build `e7478cc84df3`).**
  The card's line "Stop works at any moment. Downloads come from ..." named eight sites and left out `githubusercontent.com`, the file site GitHub hands Ollama's download to, though the first-time popup named it. The card now builds the list from the one the popup uses. Unit-tested only so far; the Deck has not seen the fix. Evidence for the sighting `workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`.
  Owes row **P107-O3-SETUP-CARD-SITES-01** in [testing-plan-107.md](testing-plan-107.md) (Deck; needs another first-time setup).
  **Closed 2026-12-02 (plan 109 sweep 5):** passed on the Deck (block W); the card names githubusercontent.com after github.com.

#### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel

The lines that left the roadmap entry, word for word:

- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, fixed 2026-11-20 (plan 107 lane X2, `13aa41e83`, `97c27e437`, `7185b67fc`; the maintainer's pick, D144). Was OPEN, found by lane X1's helper before it removed X: three tabs had no route to Cancel.**
  Down from each tab's last control lands on the bar's Cancel; Up or B goes back. The second opinion said land as is. **Unproven, for the maintainer:** Permissions under parental controls (greyed switches). Owes row **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](testing-plan-107.md) (Deck). **Deck 2026-11-20 (blocks B4 and C2): Permissions, Search and About PASS** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). **Still not measured:** Search's other two shapes, About from the QR code, X in three more places, Quick Access reopened mid-job. [Full note](roadmap-details.md#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20).

#### Security leftovers from plan 106's reading of the download and voice-build code

The lines that left the roadmap entry, word for word:

- ★ `[voice]` `[ollama]` **Security leftovers from plan 106's reading of the download and voice-build code** — **VERIFY: all nine fixed since 2026-11-20 (plan 106; session log `workshop:planning/assets/106-session-log.md`).**
  The last, (6) X pressed anywhere on a tab could stop a long voice build without asking, is closed by lane X2: X stops nothing now. (1), (3), (4): lane V1; (2), (7), (8): lane V2; (5), (9): lane O1 (their Verify entries are below).

#### Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)

The lines that left the roadmap entry, word for word:

- ★★ `[KB]` **Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `798e83d3c`, `cbaa0658a`).**
  Now the lookup is dropped at once and a stalled read is woken. Measured over SSH by the session, 2026-11-18/19: shutting the connection wakes a stuck read at once (0.000 s). Still open: the wait while a connection is still being opened (see Bugs).
  Owes **CANCEL1118-LIB-CANCEL, by hand** (library removed or a newer one published): cancel mid-download; the card ends within about a second with "Download cancelled. Nothing was installed". No Deck run yet.
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`): COULD NOT RUN.** The library is 5.9 MB; the whole Update lasted 1.56 s and ended by itself, so there was no part-way moment (`workshop:test-evidence/plan107-CANCEL1118-LIB-CANCEL.json`).
  **Closed 2026-12-02 (plan 109 sweep 5):** the part-way Cancel passed on the Deck 2026-12-01; the lookup half is closed on tests only, by the maintainer's word of 2026-12-01.

#### Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed

The lines that left the roadmap entry, word for word:

- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **VERIFY, fixed 2026-11-10 (plan 103 lane F1, `7f9fa7df`, `b1827281`); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half rests on tests. Was OPEN, found 2026-10-22 (plan 99 filming, build `8c23813e`).**
  The strip and the chip grid now have their own D-pad stops, and a chip-to-chip step moves the ring while the page lacks focus. **Deck 2026-11-09 (plan 103 block D0b, 15 tries):** the strip was always reachable, so the sighting's "cannot be reached" did not happen (`workshop:test-evidence/plan103-P103-M-DETAILS-STRIP.json`). [Full note](roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)

#### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `e198798d8`, `cc3ce43b7`).**
  Now a watcher ends the download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel. Left on purpose: the old Ollama's stop in the keys step (up to about 45 s) and the restart after an update are not interrupted; a Cancel is honoured when they end.
  Deck 2026-11-19: a Cancel part way ended the card in 382 ms. **Row CANCEL1118-PULL-EARLY: the early-click case PASSED 2026-11-20 (plan 107 block C2c, build `2369ed392`, press made by script):** click 655 ms after the Cancel control existed, no megabytes showing; card gone 326 ms later (`workshop:test-evidence/plan107-CANCEL1118-PULL-EARLY.json`). The setup steps before the download (waking Ollama, the keys warm-up) are not proved by it and stay owed, by hand. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **VERIFY, fixed 2026-11-17 (plan 105 lane D3, `646ae39b4` to `66dc60bfe`). Was OPEN, found 2026-11-16 (found by plan 105's planning chat).**
  The popup said "about 4.6 GB", which is the two models alone; the real download is about 6.1 GB, and about 6.9 GB with the speech models and the voice engine's image. Lane D3 replaced both texts. Older note, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k7-notes-moved-from-the-roadmap-2026-11-20).
  **Fixed 2026-11-17 (plan 105 lane D3).** **Deck 2026-11-20 (plan 107 block W2a): the whole first-time setup passed by the rig** (row P105-FIRST-RUN-STEPS-01; full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Row **P105-FIRST-RUN-STEPS-01** keeps a few other parts owed. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### In Browse models, "Type a model name by hand": the D-pad cannot reach the text field

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107 lane P1, `746e865f3`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`, row CANCEL1118-PULL-EARLY).**
  Before: from the close X Left did nothing (twice), Up went to a chip, Down went back to the X. Evidence `workshop:test-evidence/cancel1118-PULL-EARLY.json`. Now Left from the X steps to Pull and then to the field.
  A second opinion said land, but the tests cannot prove that Steam steps sideways in that row: the Deck decides. Owes row **P107-P1-TYPED-NAME-01** in [testing-plan-107.md](testing-plan-107.md) (Deck), with a fallback if a Left does nothing: make the row's Left and Right its own moves.
  **Deck 2026-11-20 (plan 107 block C1b): the walk passed;** Up or Down out of the field and back fails (filed in Bugs); the typed-name halves could not run, so row **P107-P1-TYPED-NAME-01** stays open (`workshop:test-evidence/plan107-P107-P1-TYPED-NAME-01.json`). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **VERIFY, fixed 2026-11-20 (plan 107 lane FL, `c86ff0af6`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`, row CANCEL1118-CHATS, step 3); cause read in the code 2026-11-20 (plan 107, second opinion 2).**
  Down from a stopped answer's end now goes on to the chips and the question box and never back up to Retry. The second opinion on the fix said land as is; three small gaps it found are filed in Bugs. The 20 November Deck measurement (row P107-M-LOOP-01) stayed in the chat, where a Show details line under the answer catches the press, and saw no loop. Unit-tested; Deck result below.
  Owes row **P107-FL-STOPPED-DOWN-01** in [testing-plan-107.md](testing-plan-107.md) (Deck: stop an answer, press + for a new chat, pick the test chat again, then Down twelve times). Evidence `workshop:test-evidence/plan107-M-LOOP.json`, `workshop:test-evidence/cancel1118-CHATS.json`, older `workshop:test-evidence/plan86-FINDING-STOPPED-ANSWER-DOWN-LOOP.json`; reasoning `workshop:planning/assets/107-second-opinion-2-down-loop.md`.
  **Deck 2026-11-20 (plan 107 block B2): passed by the session's reading, the driver's note kept.** Twelve Downs reached a visible chip, the question box and Ask, never Retry; the driver wrote UNCLEAR for one landing 70 px higher, which the session reads as the normal order inside an answer. Evidence `workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`. [Full note](roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** — **VERIFY, fixed 2026-11-17 (plan 106 lane R2, `e286a0028`, `ec516c352`; follow-ups `64ef47517`, `77d4227b9`, `668972cc2`, `0a9151c88`, `ad430a363`, `63b22f577`, then `2267e6018` and `2d3905ff5`). Was OPEN, filed 2026-11-17 from plan 105's review (items 5 and 7); plan 106, lane R2.**
  If the Cancel request itself fails or times out, the job card (and the first-time card's Stop) says "Stopping" while the job runs on, and Cancel cannot be pressed again. Turning the switch off during setup leaves the downloads, including the long voice build, running, because the permission is checked once at the start.
  **Deck 2026-11-17 (block W1c):** turning downloads off mid-run ended it in about 3 s (row **P106-OLLAMA-CANCEL-01**); the rest is tests only. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` `[first-run]` **On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** — **VERIFY, fixed 2026-11-09 (plan 103 lane F2, `14964796`). Was OPEN, found 2026-10-25 (README filming, the Deck's own screen, build deployed 2026-10-24).**
  After Install Ollama in the first-run popup, with Internet downloads still off (as on every fresh install), the box's top sits above the screen and Up does not scroll it. On 2026-10-17, with downloads on, the title still just fit; the "Internet downloads are off" paragraph and the Ollama line push it off.
  The README promises bonsAI says where each download comes from before it starts, so the hidden line matters. Evidence `workshop:test-evidence/readme-STARTER-BOX-TOO-TALL.md` (two pictures beside it).
  **Fixed 2026-11-09 (plan 103 lane F2); shortened to 59 to 95 words by plan 107 lane N1 (2026-11-20, `a1f0e8534`).** **Deck 2026-11-20 (block W1):** the downloads-off form fits and nothing scrolls; its body is 102 words, above the 95 expected (a point for the maintainer). **Still owed:** the downloads-on form and the ring's return after Cancel; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Full note](roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### The voice engine's build fetches its compiler without a check, and the download sites named are not complete

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 is closed and the entry is in Done.**

The lines that left the roadmap entry, word for word:

- ★★ `[voice]` **The voice engine's build fetches its compiler without a check, and the download sites named are not complete** — **VERIFY, fixed 2026-11-17 (plan 106 lanes R3 and R5: `53bd8040e`, `a48ac2dac`, `1e570d4f5`, `305f7484a`, `48a473174`, then `53db2235e`, `4f3f433a3`, `864abf57e`, `daf82a68c`, `f6e1f23ce`, `e96a3aa23`; the card words in `4dfa35f7e`). Was OPEN, filed 2026-11-17 from plan 105's review (items 2 and 10); plan 106, lane R3.** **Deck 2026-11-17 (block W1e): a real build and a Cancel passed; the starter set with the voice engine from a wipe passed on 2026-11-20 (P105-STARTER-VOICE-01); full readings in [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-deck-block-notes-moved-from-the-roadmap-2026-11-19).**
  The build runs in a pinned image but fetches a compiler from the image's package servers at whatever version they hold that day, so two Decks can build different engines and a tampered package could end up in a program the plugin runs. The first-time checklist and the job card do not name those servers.
  The build now refuses unsigned package sources, writes down what it used and a checksum of what it made, checks both before the first run, and builds in a spare folder swapped in on success; the first-time checklist, the download box and the cards name archive.ubuntu.com and security.ubuntu.com. **Deck 2026-11-17 (block W1e): a real install and its Cancel passed** ([Detail](roadmap-details.md#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20)). Owed: row **P105-JOB-CARD-ELSEWHERE-01** (the ring's return after a finish, two jobs at once, the library card). Nine small leftovers are filed in Bugs.

#### A question asked while a heavy game runs can use all the Deck's memory and freeze it

The lines that left the roadmap entry, word for word:

- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104 lane G1, landed 2026-11-15, `5f1daca95` to `a9bdf9fe1`); this is not proof the freeze is fixed; unit-tested; on the Deck P104-MEMORY-01 showed the warning and P104-MEMORY-02 passed, with the ring part of MEMORY-01 UNCLEAR, since fixed and passed on the outside screen on 2026-11-16. Was OPEN, found 2026-11-09 about 20:15 EST (plan 103 block D0a).**
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)
  **Deck 2026-11-20 (plan 107 block Z, God of War running):** the warning showed and the ring part passes; the press loaded the AI, left 1,323 MB free and ended after 180 seconds with "Ollama did not finish" (no answer, no freeze). **Open call for the maintainer:** is a three-minute wait ending in a failure acceptable; it needs a drawing first. **Still owed:** the Deck's own screen half. [Full note](roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### A faded ghost of the tab bar is left drawn over the chip row after touching the screen

The lines that left the roadmap entry, word for word:

- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97 L15, `f969378d`). Was OPEN, failed by hand 2026-09-23 and 2026-10-18; raised to three stars 2026-10-18.**
  Not a root fix. A watcher keeps Steam's own tab row hidden if it ever shows, and writes one log line (`tabBar.steamRowShown`) with the whole page state when it does, so the failing condition gets a name; the rule change waits for that log. The cause is not known; the maintainer's touch check settles it (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md)).
  Older notes, word for word: [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  **Still owed: the maintainer's touch check** (**TAB-BAR-GHOST-01**); the rig cannot touch the screen. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  **2026-11-19 (plan 107):** the hand check's steps were out of date (they described a strip removed on 2026-10-08) and are rewritten as a one-minute check in row **TAB-BAR-GHOST-01** of [testing-manual.md](testing-manual.md). Status unchanged: still the maintainer's finger.

### Verify: features that need verification

#### "Ask anyway" sits inside the warning's own bubble

The lines that left the roadmap entry, word for word:

- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107 lane L1, `3e965aca4`, `c8994e700`, `0119d4f86`; the maintainer's pick, D144, Look E).**
  "Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble as a lighter button; "Asking…" with a small turning ring from the press; only the newest turn draws it. The second opinion said land as built. **To file:** Left from Copy on a warning goes to the words, not back to the button (seen again on the Deck, 2026-11-20).
  Row **P107-L1-ASK-ANYWAY-LOOK-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block Z): passed in part.** The button sits inside the bubble and the ring routes PASS. **Owed:** the Deck's own screen, the maintainer's eye on the picture and four smaller checks (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)).

#### At ten chats with no chat open, Ask shows the "pick a chat to delete" list first

The lines that left the roadmap entry, word for word:

- ★★ `[chat]` **At ten chats with no chat open, Ask shows the "pick a chat to delete" list first** — **VERIFY, built 2026-11-17 (plan 105 lane A7, `4a2cbbcb3`). Was OPEN, the maintainer's call 2026-10-10.**
  With ten chats saved and none open (for example after Clear cache), Ask now opens the same delete list the + button opens at ten chats. This replaces the old newest-chat behaviour and its owed notice row P87-F2B-NO-OPEN-CHAT. After a chat is picked and deleted the question goes into a fresh chat. On Cancel or B nothing is sent and the question stays in the box **The maintainer picked this on 2026-11-19 (D144, board 6, tab 8, pick 1A): the question stays in the box. Nothing more to build; the call is closed.**
  Owed on the Deck: row **P105-TEN-CHATS-ASK-01** (landed 2026-11-17, commit `4a2cbbcb3`). **Deck 2026-11-20 (plan 107 block S3, the OUTSIDE screen live): COULD NOT RUN:** the ten-chat state could not be made by script without a plugin reload (`workshop:test-evidence/plan107-P105-TEN-CHATS-ASK-01.json`). **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block B2, build `952c74417e3a`), both halves; evidence `workshop:test-evidence/plan109-P105-TEN-CHATS-ASK-01.json`.**

#### An ending question's whole answer sits inside one spoiler cover

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **An ending question's whole answer sits inside one spoiler cover** — **VERIFY, built 2026-11-17 (plan 106 lane H2, `2eef601e2`; [D143](audit/maintainer-decisions-locked.md#d143--locked-2026-11-17-raised-2026-11-17--plan-106-plan-105s-wrap-up-the-eight-calls) addendum); passed on the Deck in part.**
  Deck notes of 2026-11-17 and 2026-11-20: the cover and its opening passed. **Still owed:** the "Spoiler hidden until complete" chip was not seen, and the follow-up choice drawn outside the cover is a call for the maintainer (in Bugs). Row **P106-ENDING-COVER-01**. [Full note](roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20).

#### Make the preset chips look more like chips

The lines that left the roadmap entry, word for word:

- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60
  ([D110](audit/maintainer-decisions-locked.md#d110--locked-2026-09-16-raised-2026-09-16--the-suggestion-chips-as-real-buttons-claude-design-board-b-six-calls-before-the-build)).**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Rows 02 to 06 and 08 passed by measurement; row 07 passed in all three styles (`workshop:test-evidence/plan70-L5-FLOW5-REDUCED-MOTION.json`, `plan79-CHIP-BUTTON-07.json`). Row 09 (the dot stays still while a long label scrolls) passed in full on the Deck 2026-10-02 (`workshop:test-evidence/plan79-CHIP-BUTTON-09.json`).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  [Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Detail](roadmap-details.md#make-the-preset-chips-look-more-like-chips).

#### A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)** — **VERIFY, the follow built 2026-11-17 (plan 105 lane A8, `16e263a53`); the cutting passed on the Deck 2026-10-14 (row P93-M4-ANSWER-FINISH-after, in Done). Carried over 2026-09-24 from plan 05.**
  The newest line now follows into view while a long answer writes, even with the ring on the answer. Case A passed on the Deck 2026-11-17 (row **P105-ANSWER-FOLLOW-01**); case B stays put by design. A related Bugs entry covers the page stopping 147 px short at the end. [Full note](roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20) · [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17) · [plan 69](../../bonsAI-workshop/planning/69-streamed-answers-scramble.md).

#### The streamed answer's own redraws were costing most of the panel's frame rate

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25 (`bb8d7e5b`, `aae5add6`).**
  With no game running the panel drew about 19–24 frames a second while an answer streamed; it now draws 56–58 with the scramble off and 44–50 with it on (the maintainer's floor was 45). Evidence `workshop:test-evidence/plan69-answer-frame-rate-2026-09-25.json`.
  With a game in a live mission (stopped on a menu, 2026-10-02) the panel drew about 69 a second while answers arrived (`workshop:test-evidence/plan79-SCR-10-MISSION.json`).
  Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md).
  Older notes, word for word: [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).

#### A on Update opens a box first: "Update Ollama?"

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **A on Update opens a box first: "Update Ollama?"** — **VERIFY, built 2026-11-20 (plan 107 lane X1, first half, `ba2be01b7`; the maintainer's pick, D144; brings back the box taken away on 10 October).**
  The box names the size and the sites, counts the community copies that will not be updated, and starts with the ring on Cancel. The security read said land as is. Unit-tested; Deck result below. Owes row **P107-X1-UPDATE-ASK-X-01** (first half) in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block B4, build `606388d72`): the first half PASSES** (the box names all five sites and the ring starts on Cancel; B closes it with nothing downloaded; `workshop:test-evidence/plan107-P107-X1-UPDATE-ASK-01.json`).

#### X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` `[focus]` **X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job** — **VERIFY, built 2026-11-20 (plan 107 lane X2, `afdc1f9b5`; the maintainer's pick, D144: "I don't want x to stop anything").**
  The small X sign beside Cancel is gone from the job card and the bar on every tab. The second opinion said land as is. Unit-tested; Deck result below. Owes rows **P107-X1-UPDATE-ASK-X-01** (second half) and **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block B4): X stopped nothing on Permissions; A on Cancel stopped the pull** (other places not tried).

#### The Ollama tab's first section is "AI & models" and holds the one AI models button

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` `[ollama]` **The Ollama tab's first section is "AI & models" and holds the one AI models button** — **VERIFY, built 2026-11-20 (plan 107 lane M2, six commits `e158172c1` to `606388d72`; the maintainer's pick, D144). Also ends the old Bugs entry about "AI models" being a section line that took two presses.**
  Four sections; the first holds the button in both states (AI on this Deck, AI on a PC); one way back for the ring; Search's "AI models" result lands on it; messages that said "Where AI runs" or "Browse models" use the new names. The second opinion said land after four small changes (made). Unit-tested; Deck result below. Owes row **P107-M2-AI-MODELS-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block B4, build `606388d72`): the AI-on-this-Deck state PASSES;** the PC state and the picture are owed (`workshop:test-evidence/plan107-P107-M2-AI-MODELS-01.json`).

#### The box before the first downloads is short: 59 to 95 words, nothing to scroll

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` **The box before the first downloads is short: 59 to 95 words, nothing to scroll** — **VERIFY, built 2026-11-20 (plan 107 lane N1, `a1f0e8534`, `0e8070006`; the maintainer's pick, D144).**
  The same words in a third of the length, in its four forms; every model download surface also names `cloudflarestorage.com`. The security read said land as is; two wording fixes were taken. Seen in part on the Deck (the downloads-off form fits; its body is 102 words); the downloads-on form is still owed (see the starter-box entry above). Owes row **P107-N1-SHORT-BOX-01** in [testing-plan-107.md](testing-plan-107.md).

#### Developer option: sections open and close by themselves as the D-pad walks through them

The lines that left the roadmap entry, word for word:

- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plan 105 lane C2; plan 106 lane F1, `7484d71f2`, `d4ecd119f`); the landings passed on the Deck, the tab-end case is still owed. Was OPEN, asked 2026-11-11 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), lane C2 after the tab-sections bug.**
  A new switch on the Developer tab, "Open sections as you walk", off by default. Walking Down, when the ring reaches the last setting in a section, the next section opens too; Down onto that section's first setting keeps both open, and Down onto its second setting closes the first. The same in reverse walking Up. Ties in with the Done entry on the ring going wrong after sections are opened.
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  **Deck 2026-11-17 (plan 106 block W1):** five landings PASS (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was not produced, so it goes to the maintainer's yes-or-no list. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Dynamic keep-alive / smart unload

The lines that left the roadmap entry, word for word:

- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **VERIFY, built 2026-11-23 ([Plan 108b](planning/108b-keep-alive-and-smart-unload.md), round 1). Was PARTIAL, planned 2026-11-19.**
  Starting a game now frees the Deck's AI memory; "Ask anyway" lets the AI go when its answer ends; the Ollama tab's slider explains itself and a memory bar under it shows and frees the AI's memory; the warm-up follows the slider. The test said no-go for holding the AI longer beside a game (free memory fell to 1,476 MB against a line of at least 3,000), so the one-minute rule stays. Pairs with "What bonsAI costs a running game".
  **Passed on the Deck 2026-11-23:** P108B-S0-NOTICE, P108B-GAME-START-01, P108B-GAME-START-02, P108B-ASK-ANYWAY-01, P108B-TAB-LINE-01; P108B-WARMUP-01 closed on its tests by the maintainer's call; P108B-GAME-START-PC was not run (tests and the security read). **Still owed:** P108B-HAND-01, the maintainer's evening feel. [Rows](testing-plan-108b.md) · [Long notes](roadmap-details.md#dynamic-keep-alive--smart-unload-round-1-of-plan-108b-2026-11-23).

#### First-time setup: bring back the starter set and make it simpler

The lines that left the roadmap entry, word for word:

- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105 lane D3, `646ae39b4` to `66dc60bfe`). Was OPEN, reported 2026-10-13 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), look picked 2026-11-16: board 5, tab 4, round 4's B (a checklist with tick boxes); lane D3.**
  First-time setup is painful. Put the starter set first and cut the steps. See the qwen2.5vl bug in Bugs.
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  **Built 2026-11-17 (plan 105 lane D3).** **Deck 2026-11-20 (plan 107 block W2a): the whole first-time setup passed by the rig on all seven lettered parts of row P105-FIRST-RUN-STEPS-01** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). **Still owed:** a run with something unticked and the offer it should show later, the second language, and a press count to beat (none was written down before). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### The Ollama tab looks dated: fold Cancel into the buttons and modernise the look

The lines that left the roadmap entry, word for word:

- ★★★ `[ollama]` `[ui]` **The Ollama tab looks dated: fold Cancel into the buttons and modernise the look** — **VERIFY, built 2026-11-17 (plan 105 lane D4, `b6bd57049` to `1b45aa04b`, seven commits); the D4b half is built in plan 106 (lane F3). Was OPEN, asked 2026-11-11 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), look picked 2026-11-16: board 5, tab 2, round 2's "Elsewhere".**
  The Cancel button for the Ollama download looks out of place; fold it into the existing buttons (for example, the button that started a job turns into its Cancel). Test connection and the "..." button feel old too. Make the whole section feel modern and quick to react.
  Also sweep the plugin for other places that look dated in the same way, or where a Cancel could be folded in better. Build mock-ups when this is planned.
  Built: Down from "Start the AI with the Deck" lands on Update; Install pressed before the check answers offers the starter models; Update and Install turn into one job card with Cancel (the ring goes to Cancel); Test connection is one live status line; a download bar at the panel's foot while the card is out of sight; on Main the first-time card wins over the bar; Left goes out from the card, the line and the bar.
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)

#### Kids master lock

The lines that left the roadmap entry, word for word:

  When Steam says parental controls are locked, bonsAI turns the high-impact permissions off and greys their switches. Passed on the Deck 2026-09-17: with no lock set, no banner and all four switches on and reachable (**KIDS-REGRESS-01**, `workshop:test-evidence/plan57-QA-KIDS-REGRESS-01.json`).
  Still owed, needs a locked account: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-LOCK-02** (child account), and the live Steam check. **2026-10-18:** the maintainer's hand check 5 was SKIPPED ("I'm going to have to create a new profile with a child account", [checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi)); all of these stay owed.

#### Search in bonsAI: a Search tab that also holds your notes

The lines that left the roadmap entry, word for word:

- ★★★★ `[chat]` `[tabs]` **Search in bonsAI: a Search tab that also holds your notes** — **BUILT 2026-10-12, passed on the Deck except the checks listed as owed: [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md) ([D129](audit/maintainer-decisions-locked.md#d129--locked-2026-10-12-raised-2026-10-12--plans-90-to-92-the-search-tab-your-notes-the-models-box-column-and-the-denser-tabs-the-calls)). Asked for by the maintainer 2026-10-02; design picked on the mock-up board 2026-10-11 (option B of round 2); its own tab, left of Main, the maintainer's call 2026-10-11; brought forward from 0.7.0 to this session 2026-10-12 (D129 call 3).**
  A Search tab of its own, to the left of Main, and Y on the Main tab opens it (check first that Y is free there). One find box searches your chats, the settings bonsAI can open, your own notes and the game notes, and a row of games narrows it. Word buttons built from your questions let the D-pad pick a word with no typing. A on a match jumps to it, with "Back to where you were".
  Before a word is picked, the tab lists every note you have kept, for every game, with on and off switches: the one home for notes (see **Session context and user stash**). **Decided 2026-10-12 (D129 call 7):** the Steam settings search, the settings card above the question box, moves onto the Search tab.
  Not chosen: a find line inside "N earlier", saying "find" to the mic, and the small version alone (find in the chats menu plus "You asked this before"). Was two stars. [Mock-up board, tab 8](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR) · [notes](demos/mockup-board/README.md) · older drawing: option 4 at https://claude.ai/artifact/CjiVzMEe8UipPda2kS2q18. What plan 92 built and the Deck passes: [archive](archive/roadmap-trimmed-2026-10-roadmap.md#plan-96-note-what-plan-92-built-of-the-search-tab)

### Features

#### Two small build-setup tidy-ups left, deferred on purpose in 2026-08

The lines that left the roadmap entry, word for word:

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24 when it was archived.**
  Nothing a person would notice. **Done 2026-10-02 (plan 79):** the version file is written only when it really changes (`b4e838a2`, `49fc8894`), and the old `pnpm.peerDependencyRules` block is gone from `package.json` (`f3541fd`).
  **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json`, and move `packages/bonsai-mcp` off npm. Both need a GitHub run to prove, which a session cannot make (plan 79, question 13). [Plan § 5](../../bonsAI-workshop/archive/24-track-a-ci-baseline.md).

#### The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button

The lines that left the roadmap entry, word for word:

- ★ `[QA]` `[platform]` **The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button** — **OPEN, seen 2026-11-19 (plan 107, block S0; the Decky error was seen the same way in plan 105). Controller rig and stand-in.**
  Putting a build on the stand-in PC restarts Decky, and Decky then draws its own error screen ("Cannot read properties of undefined (reading 'Title')", in Decky's own code) for every plugin until Steam restarts. After the Steam restart Steam no longer acted on the virtual controller's Guide button (the Quick Access chord and a bare Guide press did nothing; a D-pad press still moved the ring), so the stand-in block of plan 107 could not run.
  Evidence `workshop:test-evidence/plan107-standin-P107-S0-SETUP-STANDIN.json` and `workshop:test-evidence/plan107-standin-P107-S0-SETUP-STANDIN-try2.json`. **The stand-in block of plan 107 was not run (2026-11-20): Steam on this PC no longer hears the pretend controller's Guide button after a restart; still owed.** See also "Finish the controller test rig" and "Stand-in Decks on the maintainer's PC" below.

#### Headline first: every answer opens with one line that stands alone

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **PARTIAL: built 2026-11-17 (plan 105 lane P1, `45182bad2`) then switched ON as the house style the same day (`2c8145fd9`, the maintainer's call, [D143](audit/maintainer-decisions-locked.md#d143--locked-2026-11-17-raised-2026-11-17--plan-106-plan-105s-wrap-up-the-eight-calls) call 2) ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip), D142 call 5). Filed 2026-09-08.**
  The model opens each answer with one short sentence that carries the point and gives nothing away. Measured on this PC with it on: 35 to 39 percent of first sentences stood alone, against 14 to 16 percent before; facts kept 69.5 percent, against 68.8 to 72.0 before. But on ending questions the opening line sometimes gave a little away (four of six Red Dead ending answers said Arthur has "a final confrontation"), and answers with nothing contradicted were 92.6 to 96.3 percent, against 98 to 100 before.
  The maintainer's answer (2026-11-17): on, with no setting. Row **P105-HEADLINE-01** in [testing.md](testing.md) stays open. Notes now win over it (Done, plan 106 lane H1). [Detail](roadmap-details.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).
  **Deck 2026-11-17 (plan 106 block W1):** two questions PASS, the ending question UNCLEAR (`workshop:test-evidence/plan106-P105-HEADLINE-01.json`). [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Spoilers by voice

The lines that left the roadmap entry, word for word:

  When a spoken answer reaches a hidden spoiler it says so and waits; "go on" unhides and reads it, anything else skips it. The block on screen unhides with the spoken one, so the two never disagree. The Deck alone is enough to test. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
  **2026-10-16:** it needed the spoken answers of Read aloud, which plan 86 step 3 removed (`8bcf0160`, `181c30ef`). It waits for a call on whether it stands.

#### Voice follow-ups

The lines that left the roadmap entry, word for word:

  For a few seconds after a spoken answer ends, the mic listens for four words: again, go on, stop, next. A short rising tone when it opens, a short falling tone when it closes. One setting, off by default.
  Hangs off the middle position of the Voice replies setting ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip)). [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Second look § 3](../../bonsAI-workshop/planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words).
  **2026-10-16:** Read aloud and the Voice replies setting this hung off were removed in plan 86 step 3 (`8bcf0160`, `181c30ef`). It waits for a call on a new home or a retirement.

#### What bonsAI costs a running game

The lines that left the roadmap entry, word for word:

  Writing an answer takes about a third of the frame rate in God of War (31 to 20 and back), and the answer itself slows to about a third of its speed. Memory is the other half: 206 MB spare before the model loaded. Giving the model more room costs nothing in frames.
  Older notes, word for word: [Detail](roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  The real questions: what to reserve, and whether to say plainly what a question costs. Pairs with keep-alive. **Measured 2026-11-23 (plan 108b step 0):** an idle AI beside a light game took free memory down to 1,476 MB; starting a game lets it go (about 4.2 GB back). Older notes and the readings: [roadmap-details.md](roadmap-details.md#what-bonsai-costs-a-running-game).

#### Headset mode

The lines that left the roadmap entry, word for word:

- ★★★ `[voice]` **Headset mode** — **OPEN, filed 2026-09-08; waits on Wake-word listening and the Frame ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) call 3).**
  One switch turns on the wake word, reads every new answer aloud, and asks the model to answer for the ear: two or three sentences, no lists. Made for a visor on your face and a Deck across the room. No headset is being bought for now. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
  **2026-10-16:** it read every new answer aloud, and Read aloud was removed in plan 86 step 3 (`8bcf0160`, `181c30ef`). It waits for a call on whether it stands.

#### Connection doctor

The lines that left the roadmap entry, word for word:

- ★★★★ `[ask]` **Connection doctor** — **OPEN, planned 2026-09-05, calls locked ([D64](audit/maintainer-decisions-archive.md#d64--locked-2026-09-05-raised-2026-09-05--the-connection-doctor-and-the-health-report-seven-calls-before-go)); the look picked on the mock-up board 2026-10-11 (option C of round 2).**
  Planned in September: when an Ask fails, a **Fix this** button runs the checks the plugin already has, shows the one that failed and offers one next step, with a button that lands on that control in the Ollama tab. Nothing changes without a press.
  Picked: the failed answer says what went wrong in one plain line, with the exact error folded away under it, and offers **Fix it for me** first. It opens a sheet over the panel that shows the checks as they run, then lists every step it will take, ticks each one off and has a Stop button that works at any moment; then it asks the question again.
  **Allowed as an exception** to D64's "nothing changes without a press" (the maintainer, 2026-10-11), **as long as Stop works**: Stop must end the run at any step and change nothing after it. That is a pass condition for every Deck check of this feature.
  It also holds **Save a report** (a button and a typed command): a read-only report of the setup, written to the Desktop (the old **Deck health snapshot**). [Plan](../../bonsAI-workshop/planning/39-connection-doctor.md) · [Mock-up board, tab 6](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR) · [notes](demos/mockup-board/README.md).

#### Session context and user stash

The lines that left the roadmap entry, word for word:

- ★★★★ `[ask]` **Session context and user stash** — **PARTIAL; the notes half is BUILT 2026-10-12 (phase 1 complete): [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md) ([D129](audit/maintainer-decisions-locked.md#d129--locked-2026-10-12-raised-2026-10-12--plans-90-to-92-the-search-tab-your-notes-the-models-box-column-and-the-denser-tabs-the-calls)); picked on the mock-up board 2026-10-11 (option B of round 2). The live half (phase 2, the session bundle) stays on the backlog.** The live half exists: the Session context strip shows how many turns the chat carries, with a Clear button ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip)).
  Short notes in your own words that Ask reads, like "I'm on a Steel Soul run". No embeddings, no cloud. Notes are heard by a small word rule on the question, with no extra trip to the AI; typing "remember …" opens the same card (D129 call 5). Picked: no button on every answer. When a question says something worth keeping, a small card under the answer offers a short note: Keep, Edit or Not now, for this game or every game. The same card comes up when you ask for a note yourself.
  An answer that read your notes says so in one line, and pressing it opens them. Every note, for every game, lives on the Search tab (see **Search in bonsAI**). Not chosen: a notes list under Show details, a notes button by the question box. [Mock-up board, tab 7](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR) · [notes](demos/mockup-board/README.md). What plan 92 built and the Deck passes: [archive](archive/roadmap-trimmed-2026-10-roadmap.md#plan-96-note-what-plan-92-built-of-the-session-notes)

#### Give the reclaimed height to the transcript

The lines that left the roadmap entry, word for word:

- ★★★★ `[layout]` `[tabs]` **Give the reclaimed height to the transcript** — **PARTIAL, steps 2 to 7 built and checked on the Deck's own screen 2026-10-09 ([plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md), calls in [D126](audit/maintainer-decisions-locked.md#d126--locked-2026-10-08-raised-2026-10-08--plan-84-more-room-for-the-answer-the-calls-from-seven-mockup-rounds)).**
  On the Deck's own screen the answer now has 295 points of height instead of 204 (the plan said 297; the chips row is 32 points, not 30). The tab bar sits in the empty strip at the top, the chat's name sits beside Decky's back arrow, the ask area folds into the question box, and Read aloud moved into the answer's corner. Evidence: [step 1](../../bonsAI-workshop/test-evidence/plan84-STEP1-DECK-TESTS.json) · [steps 2 and 3](../../bonsAI-workshop/test-evidence/plan84-STEPS2-3-DECK.json) · [steps 4, 5 and 7](../../bonsAI-workshop/test-evidence/plan84-STEPS4-5-7-DECK.json) · [step 6](../../bonsAI-workshop/test-evidence/plan84-STEP6-DECK.json).
  Still owed: the touch check of the tab bar failed by hand 2026-10-18 (row **P84-TABS-02**, see the Bugs entry on the ghost of the tab bar), the chats menu's actions and a reduced-motion look at a long chat name on the Deck, the run of every row on the TV, and step 9 (reading mode, a test to find out, its own short plan). Rows: [testing-manual.md](testing-manual.md#plan-84--more-room-for-the-answer-plan-84).
  [Drawing](https://claude.ai/artifact/EoRoxs11bVjfyBZ28tkM5P) · [Detail](roadmap-details.md#give-the-reclaimed-height-to-the-transcript).

#### Finish the controller test rig

The lines that left the roadmap entry, word for word:

  Left: a second evening of the night run (the first passed 2026-11-23; row **OVERNIGHT-RUN-01** stays open); the maintainer's cold read of the morning page and the safety-stop check by hand; posting the drafted asks (call e7) and the tools-project lanes (a wake from the board, a recording that can start and stop); the heavy night steps the maintainer allowed (games, chats, data, models, setup), each with a backup and a checked put-back; the scheduled start after ten good nights. **Round 2 (2026-11-23):** the night command, its page and the film command passed on the Deck; the ring read from a picture is parked ([shelved](roadmap-shelved.md); full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). [Plan 19](planning/19-controller-macro-test-rig.md).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19) and [the 2026-11-20 sighting](roadmap-details.md#finish-the-controller-test-rig-older-note-moved-from-the-roadmap-2026-11-24).
  [Detail](roadmap-details.md#overnight-runs-first-real-run) · [Program](../../bonsAI-workshop/planning/21-ai-owned-testing-program.md) · [History](roadmap-details.md#controller-macro-test-rig-and-live-view).

#### On-Deck model benchmark

The lines that left the roadmap entry, word for word:

- ★★★★★ `[ollama]` **On-Deck model benchmark** — **OPEN, cut down on 2026-09-06; the call to retire it is open ([D75](audit/maintainer-decisions-locked.md#d75--open-raised-2026-09-06--the-model-speed-readout-six-calls-before-anything-is-built)).**
  The idea: rank installed models by measured speed and offer that as the try order. Its own test said: if timings do not hold still, shrink it to a one-time readout. That readout is now its own three-star entry, [plan 43](../../bonsAI-workshop/planning/43-model-speed-readout.md).
  Desk study of this quarter's models: [plan 41](../../bonsAI-workshop/planning/41-deck-model-survey.md) (calls [D72](audit/maintainer-decisions-archive.md#d72--locked-2026-09-05-raised-2026-09-05--newer-models-for-the-deck-what-to-pull-and-measure)). [Detail](roadmap-details.md#deck-health-snapshot-local-reply-tts-on-deck-model-benchmark).

#### The floating panel inside SteamVR

The lines that left the roadmap entry, word for word:

  bonsAI's panel floating over any VR game, drawn by a small PC program, not a Decky plugin. **Locked rule ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule)):** it goes only through SteamVR's own panel door and never touches the game, to avoid an anti-cheat ban.
  Bench 2026-09-12: a sample answer appeared in the headset view. Still unknown: pointing at it (needs a real headset) and whether the notification card drew. [Findings](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md) · [Detail](roadmap-details.md#the-floating-panel-inside-steamvr).

#### Stand-in Decks on the maintainer's PC

The lines that left the roadmap entry, word for word:

  Up to four virtual Decks so several AI sessions can test at once instead of queuing for the one Deck. Built: one stand-in, this PC on Windows (Steam's Big Picture with Decky), in use since 2026-10-10 (`workshop:test-evidence/plan87-S-S0-SETUP.json`); a stand-in's result never counts as a Deck pass. Not built: the rest of the plan. Comes after the controller test rig. [Plan 67](planning/67-stand-in-decks.md).

#### One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp

The lines that left the roadmap entry, word for word:

- ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving Decky, and reopening
  llama.cpp** — **OPEN, filed 2026-09-08. Not yet ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip), 2026-09-12): nothing is built until the maintainer says.**
  The question: does bonsAI grow a second way to run? Today the Python side has no network door, so a PC panel would have a screen and no brain.
  The price is known: the Python side ran on a Windows PC and all nine calls came back working. Still missing: a starter program and a way for a panel to reach it. [Detail](roadmap-details.md#one-decision-for-three-items-the-steamvr-panel-leaving-decky-and-reopening-llamacpp).

### Bugs

#### The chat counter read "chat 2 of 6" for a while after a placed chat was removed

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **The chat counter read "chat 2 of 6" for a while after a placed chat was removed** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B1; also seen in the row P107-A4-CHAT-UNREADABLE-01 run).**
  The test chat's sub-line still counted the removed chat. It corrected itself on the next answer ("chat 1 of 5"). Evidence `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01.json`; handover `workshop:planning/assets/107-handover-B1.md`. **Seen again 2026-11-20 (plan 107 block B3):** pressing + saves an empty "New chat" slot that the plugin drops later, so the count is off meanwhile (`workshop:planning/assets/107-handover-B3.md`).

#### Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository

The lines that left the roadmap entry, word for word:

- ★ `[reply]` **Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B1, row P107-S1-PYRO-CHIP-01, build `07d48537d`); for the maintainer's eye.**
  Answers 3, 4 and 6 (Stardew Valley, Elden Ring, Valheim) ended with a sentence of the AI's own, such as "check out the bonsAI repository". It is not one of the five fixed chip lines, so the Pyro row passed, but it is the same kind of nudge. Evidence `workshop:test-evidence/plan107-P107-S1-PYRO-CHIP-01.json`.

#### Three small gaps left from the stopped-answer fix

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **Three small gaps left from the stopped-answer fix** — **OPEN, filed 2026-11-20 (plan 107 lane FL's second opinion; the fix landed as it was).**
  (1) Up from the chips skips a stopped answer that has nothing under it. (2) Down from Copy is left to Steam in that state. (3) With no chips row, the press could reach the hidden dock copy of Show details. Found by reading; not seen on the Deck. **Gap (1) seen on the Deck 2026-11-20 (plan 107 block B2):** Up from the question box skipped the answer (`workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`).

#### Other size watchers made in the plugin's own window may react late on the Deck

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106 lane F1's finding).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher can answer a moment late; lane F1 had to change the sections walk for that. The other watchers built the same way may do the same on the Deck: the help strip's placement, the download card, the Main tab's layout and the panel height guard. Nothing seen yet; no row.
  **Measured 2026-11-20 (plan 107 block C1):** nothing answered late; measured, not seen, and lane FW did not run. A yes-or-no for the maintainer. Row **P107-FW-LATE-WATCHERS-01**: not run. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page

The lines that left the roadmap entry, word for word:

- ★ `[tabs]` **On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** — **OPEN, found 2026-11-17 (plan 105 lane C2's walk tests); measured on the Deck 2026-11-19: not seen.**
  It happens with the new "Open sections as you walk" switch off too. Since the Animations section was removed, "Logging & exports" is the last section, and it is a long one. Found in the lane's tests; no Deck run yet.
  **Measured 2026-11-19 (plan 107):** the last row clears the band by 45.9 px at least; measured, not seen, no fix lane ran. A yes-or-no for the maintainer. Row **P107-FT-DEV-TAIL-01**: no lane ran. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Five small things from the wipe block, for the maintainer's eye (none is a bug yet)

The lines that left the roadmap entry, word for word:

- ★ `[ui]` `[first-run]` **Five small things from the wipe block, for the maintainer's eye (none is a bug yet)** — **OPEN, seen 2026-11-20 on the Deck (plan 107 block W).**
  The first-time popup says Ollama is "about 1.5 GB" (its download) while it takes 2.49 GB once unpacked. After the first-time setup's OK, Quick Access stays on the tab it was on and the run card shows only on Main. After a wipe, Steam's start-up spinner shows for about 40 seconds and the popup appears only once the plugin is opened. The "Plugin data cleared" toast was seen the second wipe, not the first. The first-time card shows no line for the two speech models while they download. Evidence `workshop:test-evidence/plan107-CANCEL1118-CLEAR-ALL.json`, `plan107-P105-FIRST-RUN-STEPS-01.json`, `plan107-P107-SM-SPEECH-PROGRESS-01.json`.

#### Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second

The lines that left the roadmap entry, word for word:

  Today's clips were filmed with the recorder's default setting, which saves an older video format (VP8): at most 45 frames a second, with flat colours smeared. The GIFs are cut further, to 10 frames a second and 128 colours.
  **Block R of plan 107 (the clips) was not run on 2026-11-20; still owed.** **Refilm with the recorder's full-quality setting and the AI on the PC.** Tested 2026-10-17 on the monitor: 60 frames a second while idle and about 33 while an answer writes (the PC writes one in about 4 s, so clips stay short). The 33 is likely the screen's own drawing limit, not the recorder's: the old setting got about 31 on the same monitor. With the AI on the Deck, it fell to about 12.
  Animated WebP looked best for the README: the spoiler clip at quality 90 and 30 frames a second was 5.6 MB, against 3.2 MB for today's GIF.
  **Plans 97 and 105:** not refilmed; stays open. [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip

The lines that left the roadmap entry, word for word:

- ★★ `[focus]` **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip** — **OPEN, found 2026-11-20 on the Deck (plan 107 blocks A1b and A2, build `ecbfaf7bb`).**
  Seen with the "Turn on internet downloads?" box, the AI models box, the "Remove knowledge base?" box and the notes sheet; the ring starts on the tab strip afterwards. Not yet known whether it is Steam's own behaviour on the small screen. (Block B4 saw Quick Access come back by itself after the AI models box closed.) [Full note](roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns

The lines that left the roadmap entry on 2026-12-01 (plan 109 sweep K1), word for word:

- ★ `[focus]` **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns** — **OPEN, found 2026-11-26 (plan 108a block 0d); size corrected 2026-11-27.**
  After the 5th and 8th page turn going down, in every round, the page moves a little on its own a moment later. It happens with or without the new slide, so it is today's page, not the new motion. **Size, corrected:** block 0d's reading of "1 to 3 points" counted something narrower. The Deck run of 2026-11-27 measured about 7 to 8 points on the page's place (122.7 settling to 114.7, and 108.0 settling to 100.7), the same end places as the plain page. It looks like Steam's own small glide-in when the plan leaves the row a few points outside Steam's band (the 4 to 8 point glide already described in the header of `useTabBodyFocusScroll.ts`). Evidence `workshop:test-evidence/plan108a-P108A-M-PAIRED-try2.json` (and its `-rows.json`) and `workshop:test-evidence/plan108a-P108A-GLIDE-01.json`.

The test numbers that left the roadmap entry on 2026-12-02 (plan 109 sweep 4), word for word:

- A narrow fix is known, and lane DR is not built. Its test: the plan fed press 6 (row 378 to 458, page at 137.33, pane 430, margins 118 and 154.7) answers 260 today and must answer 252 or less. The second opinion advised not to build it.

## Notes moved from the roadmap 2026-12-14 (plan 111 sweep K0)

Older dated notes of Verify entries, moved here word for word to keep the roadmap inside its size ceiling.

### A spoiler-chance rating for the chat's own summary

**On the Deck, 2026-12-01 (build `0219952433c8`, the Deck's own screen, Normal text):** the high and low lines read as drawn, in their colours, with the card clear of the dock; the D-pad rows passed (A on the card does nothing); Stop during a fresh chat's first summary saved nothing; an old summary shows no line and the same card as before; the free-play sweep and the look probe found nothing (`workshop:test-evidence/plan108c-P108C-CARD-HIGH.json`, `plan108c-P108C-CARD-LOW.json`, `plan108c-P108C-CARD-DPAD.json`, `plan108c-P108C-STOP-C6b-try2.json`, `plan108c-P108C-OLD-CHAT.json`, `plan108c-QA-FREE-PLAY-01-p108c.json`, `plan108c-QA-LOOK-01-p108c.json`).

### On the Search tab, the game filter chips touch the edge of the panel

**Look check 2026-12-01 (plan 109 block B1):** Search still lists the two chips (Doom 64: Retribution and God of War) touching the right edge, UNCLEAR, the maintainer's call (`workshop:test-evidence/plan109-QA-LOOK-01.json`). **Deck 2026-12-02 (plan 109 block D2, build `972c807ec`): PASS in part.** The fade shows while chips wait to the right (the row is 645 wide in a 288 window) and goes at the end of the row (at Hades; back at "All games" it shows again), with no press lost and no ring on a hidden chip (`workshop:test-evidence/plan109-P109-G2-SEARCH-FADE-01.json`). The case of one or two games (no fade) could not be made, since the Deck holds eight game chips: **closed on tests only, by the maintainer's word of 2026-12-01** (the auditor: "one rule; a test covers every chip fitting; the Deck saw the same off state at the end of the row"). **Look check 2026-12-02 (block D2, build `063dbbe27`):** Search's five game chips are still flagged as touching the panel's edge; the look probe does not yet know that a sideways row is cut on purpose (`workshop:test-evidence/plan109-P109-D-LOOK-01.json`).

### Smoother D-pad scrolling: the page slides to its new place instead of jumping

**Re-run on the Deck 2026-12-02 (plan 109 block D2, build `972c807ec`, for lane AF1):** Settings PASS (12 of 12 page turns drawn in 156 to 177 ms); Developer slides PASS (13 of 13, 146 to 168 ms); the fast-press leg PASS (ends equal); the four other tabs PASS (`workshop:test-evidence/plan109-P108A-GLIDE-01.json`, `-02.json`, `-05.json`). **UNCLEAR:** the landings leg (two of four landings could be reached and both pass, 0.1 and 0.0 points; the route in the runbook no longer matches the tab; `workshop:test-evidence/plan109-P108A-GLIDE-04.json`) and the Developer tab's end places (two extra stops then, from a captured error entry that lane BG1 removed on 2026-12-11; see Done). **Note:** a few slides hold one frame gap of 63 to 71 ms (earlier runs 50 ms); each slide is still 135 to 177 ms end to end.

### On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"

**Deck 2026-12-02 (build `063dbbe27`): first try UNCLEAR** (both covered answers opened with no follow-up question and no buttons; `workshop:test-evidence/plan109-P109-G5B-COVER-UP-01.json`). **Retry in a fresh chat: FAIL.** The follow-up showed, but Down stopped on "tap to hide", then on an underlined word in the answer, then on the first button, and Up from the first button skipped the underlined word and went to "tap to hide"; the last Up left the answer. The second button was never reached and Down and Up are not mirror images (`workshop:test-evidence/plan109-P109-G5B-COVER-UP-01-try2.json`).

## Notes moved from the roadmap 2026-12-15 (plan 111 sweep K1)

Older dated notes of entries that were rewritten in this sweep, moved here word for word to keep the roadmap inside its size ceiling.

### With a game running, + names the new chat after the game, and the empty chat is saved and counted

- ★ `[chat]` **With a game running, + names the new chat after the game, and the empty chat is saved and counted** — **OPEN, seen on the Deck 2026-12-01 (plan 109 block B2, an older build); first read from the code the same day.**
  With Deep Rock Galactic: Survivor running, + did not give "New chat, not saved yet": the header read "Deep Rock Galactic: Survivor, chat 1 of 9" and an empty chat file was saved (count 8 to 9). It was deleted afterwards through the plugin's Delete chat box. Evidence `workshop:test-evidence/plan109-P107-L1-ASK-ANYWAY-LOOK-01.json`, `workshop:test-evidence/plan109-P107-A1-ASKING-01.json`.
  **Since then (the session's word, not rechecked on the Deck):** lane CH1 makes the screen show "not saved yet" and not count the chat, but the empty chat is still kept until it is deleted. **Deck 2026-12-02 (plan 109 block D2, build `063dbbe27`, a game running):** + gave "New chat, not saved yet" and the counter did not change (7 before and after), but the empty chat file stayed on disk (9 chat files, 8 before). Whether "swept" means gone from disk or only not counted is the maintainer's call (`workshop:test-evidence/plan109-P109-CH1-CHAT-LIST-01-c.json`). Row **P109-NEWCHAT-GAME-01** in [testing-plan-109.md](testing-plan-109.md).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away

- ★ `[focus]` **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first** — **OPEN, a finding for the maintainer's eye, seen 2026-12-11 on the Deck (plan 110 blocks 4 and 5, build `928f0c438`); likely older than Auto, not checked.**
  The runbook expected the ring on the first chip ("Auto · Strategy"). On the Deck it stays on the "Hide details" line and the chip is two Down presses away, with the note block in between; the same on a second try (`workshop:test-evidence/plan110-P110B-PICK-01.json`). **Against the b3 drawing (board 9, tab 7):** the drawing also leaves the ring on the line after the press, so that part matches it. The drawing reaches the first chip with one Down, so the second Down does not match it. **Block 5 (no game):** with Show details open and a 25-row Session list the ring walks every row, about 29 Downs, before it reaches the chips and the box (`workshop:test-evidence/plan110-P110B-PICK-01-b5.json`); with details closed, one Down reaches a chip and a second the box. **Picked on board 10, tab 1 (D148):** the note stays a stop (Today, nothing built for it); the long list becomes "the newest five, then Show all" (B, lane SD).

### Other size watchers made in the plugin's own window may react late on the Deck

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher could answer a moment late. Measured on the Deck 2026-11-20: nothing answered late. **Again on 2026-12-01 (plan 109 block C):** nothing late for 3 of the 4 watchers (the question box, the chip row and the dock); the help strip was not drawn, so one more pull on Settings or the Ollama tab would read it, or you accept 3 of 4 (evidence `workshop:test-evidence/plan109-P107-FW-LATE-WATCHERS-01.json`). A yes-or-no for the maintainer. **Waits for the help strip's reading (plan 111 block M, M4); if it is not late, the entry closes (D148 call 7).** Row **P107-FW-LATE-WATCHERS-01**. [Long notes](roadmap-details-2.md#other-size-watchers-made-in-the-plugins-own-window-may-react-late-on-the-deck).

### On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide" (the roadmap entry as it stood before plan 111 lane CV)

- ★ `[focus]` **On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"** — **VERIFY, fixed 2026-12-02 (plan 109 lane G5b, `126a1f1ed`); found on the Deck 2026-12-02 (block D1, row P109-G5-ENDING-CHOICE-01); the Deck retest of 2026-12-02 failed.**
  Once the ring left "tap to hide" going Down, Up from the buttons landed on "Answer, part 1" and B went to the tab bar, leaving the cover open. Now Up from the first button goes back to "tap to hide". Proven by tests. **Deck 2026-12-02: first try UNCLEAR, retry in a fresh chat FAIL:** Down stopped on "tap to hide", then on an underlined word, then on the first button; Up from the first button skipped the underlined word and went to "tap to hide"; Down and Up were not mirror images (`workshop:test-evidence/plan109-P109-G5B-COVER-UP-01-try2.json`; the first try and the full walk: [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0)). **Answered 2026-12-14 (board 10, tab 6, D148): Today.** Down stops on the underlined word, so it stays a stop; lane CV builds only what the Deck still shows is not so (the retry had Up skipping the word, and the fix made after it was never re-run). **Still open:** Down from the question box into a covered answer skips "tap to hide"; long ending answers are untested. Owes row **P109-G5B-COVER-UP-01** in [testing-plan-109.md](testing-plan-109.md) (Deck).

