# Roadmap details, second file

More long notes for roadmap entries that are still open, in Verify or on the watch list. The first file,
[roadmap-details.md](roadmap-details.md), was near its size limit, so the roadmap's consolidation of 2026-11-24 put
its moved text here. Each roadmap entry links to its own block. The same rules hold as in the first file: nothing is
deleted, and notes for finished work go word for word to [archive/roadmap-details-closed.md](archive/roadmap-details-closed.md).

A third file, [roadmap-details-3.md](roadmap-details-3.md), takes new long notes now, and holds some bundles that moved there on 2026-12-19 (plan 112 step 2).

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
- [Notes moved from the roadmap 2026-12-15 (plan 111 sweep K2)](#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k2)
  - [A Strategy answer can show No response text although the model wrote text](#a-strategy-answer-can-show-no-response-text-although-the-model-wrote-text)
  - [The AI models box shows one model row at a time on the Deck's own screen](#the-ai-models-box-shows-one-model-row-at-a-time-on-the-decks-own-screen)
- [Moved from the roadmap 2026-12-24 (plan 114), word for word](#moved-from-the-roadmap-2026-12-24-plan-114-word-for-word)
  - [Give the room under Steam's button-hint bar to bonsAI (moved by plan 114)](#give-the-room-under-steams-button-hint-bar-to-bonsai-moved-by-plan-114)
  - [The first Up from the top of an answer lands on Retry instead of the question (moved by plan 114)](#the-first-up-from-the-top-of-an-answer-lands-on-retry-instead-of-the-question-moved-by-plan-114)
  - [Developer option: sections open and close by themselves as the D-pad walks through them (moved by plan 114)](#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-moved-by-plan-114)
  - [While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends (moved by plan 114)](#while-an-answer-with-a-broken-status-mark-is-still-being-written-the-words-after-the-mark-show-only-when-the-answer-ends-moved-by-plan-114)
  - [A question asked while a heavy game runs can use all the Deck's memory and freeze it (moved by plan 114)](#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-moved-by-plan-114)
  - [A notice after a Steam screenshot: "Ask about this screenshot" (moved by plan 114)](#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-moved-by-plan-114)
  - [Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it (moved by plan 114)](#players-whose-steam-has-the-december-2026-update-need-decky-loader-400-and-nothing-tells-them-the-released-060-has-not-been-tried-on-it-moved-by-plan-114)
  - [On the Deck's own screen, the AI models box shows one model row at a time under its filters (moved by plan 114)](#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters-moved-by-plan-114)
  - [On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns (moved by plan 114)](#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns-moved-by-plan-114)
  - [Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened (moved by plan 114)](#down-can-get-stuck-inside-a-very-long-answer-and-frees-only-after-quick-access-is-closed-and-reopened-moved-by-plan-114)
  - [Dynamic keep-alive / smart unload (moved by plan 114)](#dynamic-keep-alive--smart-unload-moved-by-plan-114)
  - [Swap boss names the player never typed out of a chat before it is summed up (moved by plan 114)](#swap-boss-names-the-player-never-typed-out-of-a-chat-before-it-is-summed-up-moved-by-plan-114)
  - [On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens (moved by plan 114)](#on-the-decks-own-screen-quick-access-closes-itself-when-one-of-bonsais-boxes-opens-moved-by-plan-114)
  - [A Strategy answer can show "No response text." although the log says the model wrote text (moved by plan 114)](#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-moved-by-plan-114)
  - ["Ask anyway" sits inside the warning's own bubble (moved by plan 114)](#ask-anyway-sits-inside-the-warnings-own-bubble-moved-by-plan-114)
  - [An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it (moved by plan 114)](#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it-moved-by-plan-114)
  - [A spoiler-chance rating for the chat's own summary (moved by plan 114)](#a-spoiler-chance-rating-for-the-chats-own-summary-moved-by-plan-114)
- [Verify entries as they stood on 27 December 2026 (plan 118)](#verify-entries-as-they-stood-on-27-december-2026-plan-118)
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
  **Fixed 2026-10-14 (plan 93, `0e619d7c`).** Owes row **P93-B6-NOTE-OFFER** on the Deck (tests only so far). [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).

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

#### Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** — **VERIFY, fixed 2026-10-18 (plan 96 F25, `098e8a08`, `a978d095`, `0fd1818b`, `a29f9eb0`). Was OPEN, asked 2026-10-17 (plan 95 filming).**
  Seen: "Test connection" and the PC address box sit flush right while the box's left gap is 16 px; on the About tab the three links hug the left with the QR code on the right, and "Bugs & Feature Requests" needs 172 px in a 158 px button. Run the new look check (row QA-LOOK-01) on every tab and both screens, fix each finding.
  **Fixed 2026-10-18 (plan 96 F25).** Owes **QA-LOOK-01** on the new build, on every tab. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).

#### "Ask anyway" shows no sign it was pressed until the question starts

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **VERIFY, fixed 2026-11-19 (plan 107 lane A1, `ecbfaf7bb`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  A second press was already harmless (the double-press fix). Now the button reads "Asking…" from the press and ignores a second press. Found by reading the code.
  Row **P107-A1-ASKING-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (plan 107 block Z, the OUTSIDE screen live, build `34dfb8d91fac`): passed in part.** "Asking…" with its turning ring on the first frame after the press, the button did not move, a second A added nothing (the "asked anyway" count went 0 to 1); "within one frame" UNCLEAR (the page drew 2 frames under the game's load). **Still owed:** the Deck's own screen (`workshop:test-evidence/plan107-P107-A1-ASKING-01.json`). Its look changed again in lane L1 (Features below).

#### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do

The lines that left the roadmap entry, word for word:

- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **VERIFY, fixed 2026-11-19 (plan 107 lane D2, `bc62b316c`, `a696a9e4f`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Now the buttons change in the same update as the line. The done-line is one sentence, "Library ready." (the maintainer's pick, D144), after a first install or an update. Found by reading the code. Unit-tested; Deck result below.
  Owes row **P107-D2-LIBRARY-REMOVE-01** in [testing-plan-107.md](testing-plan-107.md) (Deck; a second half checks the line after an Update and a reload).
  **Deck 2026-11-20 (plan 107 block C1b):** the done-line half passed but stale; the same-frame half UNCLEAR (Quick Access is not drawn while the Remove box is up). [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): the removal half PASSES** (Done: "After the library is removed, the green 'Library ready.' line stayed"); the same-frame half stays owed.

#### The model licence rule now counts community copies as "unknown" under "Open source only"

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107 lane M1, nine commits `982f32397` to `794f77093`; the maintainer's pick, D144). Was OPEN, a visible change chosen on purpose in plan 106 lane R4 (`5a9a9e045`).**
  A name with a slash can now be typed in the name box (from Ollama's own registry, hf.co or huggingface.co only); the box always asks first and names the site; the list tags such a model "Community copy"; a copy of a known family is used from "Also try open-weight models" up and never at "Open source only", and a message says why; a reply from one says on its model chip "Community copy: bonsAI did not check who made it or its licence."; "Update AI & models" skips community copies and says so. The licence read and the security read are done and their changes are in. Unit-tested only so far.
  **For the maintainer, not changed:** a copy counts as "a copy of a known family" when its name only starts like one (for example `someone/phi-anything`).
  Owes row **P107-M1-COMMUNITY-COPY-01** in [testing-plan-107.md](testing-plan-107.md) (Deck). The rig cannot type into the name box, so this check needs a person's hand (see the rig entry in Features).

#### AI model downloads are handed on to a storage site (*.r2.cloudflarestorage.com) that no download box names

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **VERIFY, fixed in code 2026-11-20 (plan 107 lane N1, `1eac2ff6e`). Was OPEN, found 2026-11-20 (plan 107 lane O1).**
  Every model download surface now names `cloudflarestorage.com`. The security read said land as is; two wording fixes were taken. The Deck look is owed with the box: row **P107-N1-SHORT-BOX-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block W1):** the "Turn on internet downloads?" box and the first-time popup named all six sites; the other forms are not yet seen (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Still owed.

#### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel

The lines that left the roadmap entry, word for word:

- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, fixed 2026-11-20 (plan 107 lane X2, `13aa41e83`, `97c27e437`, `7185b67fc`; the maintainer's pick, D144). Was OPEN, found by lane X1's helper before it removed X: three tabs had no route to Cancel.**
  Down from each tab's last control lands on the bar's Cancel; Up or B goes back. The second opinion said land as is. **Unproven, for the maintainer:** Permissions under parental controls (greyed switches). Owes row **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](testing-plan-107.md) (Deck). **Deck 2026-11-20 (blocks B4 and C2): Permissions, Search and About PASS** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). **Still not measured:** Search's other two shapes, About from the QR code, X in three more places, Quick Access reopened mid-job. [Full note](roadmap-details.md#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20).

#### Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed

The lines that left the roadmap entry, word for word:

- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **VERIFY, fixed 2026-11-10 (plan 103 lane F1, `7f9fa7df`, `b1827281`); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half rests on tests. Was OPEN, found 2026-10-22 (plan 99 filming, build `8c23813e`).**
  The strip and the chip grid now have their own D-pad stops, and a chip-to-chip step moves the ring while the page lacks focus. **Deck 2026-11-09 (plan 103 block D0b, 15 tries):** the strip was always reachable, so the sighting's "cannot be reached" did not happen (`workshop:test-evidence/plan103-P103-M-DETAILS-STRIP.json`). [Full note](roadmap-details-3.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)

#### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `e198798d8`, `cc3ce43b7`).**
  Now a watcher ends the download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel. Left on purpose: the old Ollama's stop in the keys step (up to about 45 s) and the restart after an update are not interrupted; a Cancel is honoured when they end.
  Deck 2026-11-19: a Cancel part way ended the card in 382 ms. **Row CANCEL1118-PULL-EARLY: the early-click case PASSED 2026-11-20 (plan 107 block C2c, build `2369ed392`, press made by script):** click 655 ms after the Cancel control existed, no megabytes showing; card gone 326 ms later (`workshop:test-evidence/plan107-CANCEL1118-PULL-EARLY.json`). The setup steps before the download (waking Ollama, the keys warm-up) are not proved by it and stay owed, by hand. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **VERIFY, fixed 2026-11-17 (plan 105 lane D3, `646ae39b4` to `66dc60bfe`). Was OPEN, found 2026-11-16 (found by plan 105's planning chat).**
  The popup said "about 4.6 GB", which is the two models alone; the real download is about 6.1 GB, and about 6.9 GB with the speech models and the voice engine's image. Lane D3 replaced both texts. Older note, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k7-notes-moved-from-the-roadmap-2026-11-20).
  **Fixed 2026-11-17 (plan 105 lane D3).** **Deck 2026-11-20 (plan 107 block W2a): the whole first-time setup passed by the rig** (row P105-FIRST-RUN-STEPS-01; full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Row **P105-FIRST-RUN-STEPS-01** keeps a few other parts owed. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### In Browse models, "Type a model name by hand": the D-pad cannot reach the text field

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107 lane P1, `746e865f3`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`, row CANCEL1118-PULL-EARLY).**
  Before: from the close X Left did nothing (twice), Up went to a chip, Down went back to the X. Evidence `workshop:test-evidence/cancel1118-PULL-EARLY.json`. Now Left from the X steps to Pull and then to the field.
  A second opinion said land, but the tests cannot prove that Steam steps sideways in that row: the Deck decides. Owes row **P107-P1-TYPED-NAME-01** in [testing-plan-107.md](testing-plan-107.md) (Deck), with a fallback if a Left does nothing: make the row's Left and Right its own moves.
  **Deck 2026-11-20 (plan 107 block C1b): the walk passed;** Up or Down out of the field and back fails (filed in Bugs); the typed-name halves could not run, so row **P107-P1-TYPED-NAME-01** stays open (`workshop:test-evidence/plan107-P107-P1-TYPED-NAME-01.json`). [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **VERIFY, fixed 2026-11-20 (plan 107 lane FL, `c86ff0af6`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`, row CANCEL1118-CHATS, step 3); cause read in the code 2026-11-20 (plan 107, second opinion 2).**
  Down from a stopped answer's end now goes on to the chips and the question box and never back up to Retry. The second opinion on the fix said land as is; three small gaps it found are filed in Bugs. The 20 November Deck measurement (row P107-M-LOOP-01) stayed in the chat, where a Show details line under the answer catches the press, and saw no loop. Unit-tested; Deck result below.
  Owes row **P107-FL-STOPPED-DOWN-01** in [testing-plan-107.md](testing-plan-107.md) (Deck: stop an answer, press + for a new chat, pick the test chat again, then Down twelve times). Evidence `workshop:test-evidence/plan107-M-LOOP.json`, `workshop:test-evidence/cancel1118-CHATS.json`, older `workshop:test-evidence/plan86-FINDING-STOPPED-ANSWER-DOWN-LOOP.json`; reasoning `workshop:planning/assets/107-second-opinion-2-down-loop.md`.
  **Deck 2026-11-20 (plan 107 block B2): passed by the session's reading, the driver's note kept.** Twelve Downs reached a visible chip, the question box and Ask, never Retry; the driver wrote UNCLEAR for one landing 70 px higher, which the session reads as the normal order inside an answer. Evidence `workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`. [Full note](roadmap-details-3.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### A question asked while a heavy game runs can use all the Deck's memory and freeze it

The lines that left the roadmap entry, word for word:

- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104 lane G1, landed 2026-11-15, `5f1daca95` to `a9bdf9fe1`); this is not proof the freeze is fixed; unit-tested; on the Deck P104-MEMORY-01 showed the warning and P104-MEMORY-02 passed, with the ring part of MEMORY-01 UNCLEAR, since fixed and passed on the outside screen on 2026-11-16. Was OPEN, found 2026-11-09 about 20:15 EST (plan 103 block D0a).**
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)
  **Deck 2026-11-20 (plan 107 block Z, God of War running):** the warning showed and the ring part passes; the press loaded the AI, left 1,323 MB free and ended after 180 seconds with "Ollama did not finish" (no answer, no freeze). **Open call for the maintainer:** is a three-minute wait ending in a failure acceptable; it needs a drawing first. **Still owed:** the Deck's own screen half. [Full note](roadmap-details-3.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### A faded ghost of the tab bar is left drawn over the chip row after touching the screen

The lines that left the roadmap entry, word for word:

- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97 L15, `f969378d`). Was OPEN, failed by hand 2026-09-23 and 2026-10-18; raised to three stars 2026-10-18.**
  Not a root fix. A watcher keeps Steam's own tab row hidden if it ever shows, and writes one log line (`tabBar.steamRowShown`) with the whole page state when it does, so the failing condition gets a name; the rule change waits for that log. The cause is not known; the maintainer's touch check settles it (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md)).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  **Still owed: the maintainer's touch check** (**TAB-BAR-GHOST-01**); the rig cannot touch the screen. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  **2026-11-19 (plan 107):** the hand check's steps were out of date (they described a strip removed on 2026-10-08) and are rewritten as a one-minute check in row **TAB-BAR-GHOST-01** of [testing-manual.md](testing-manual.md). Status unchanged: still the maintainer's finger.

### Verify: features that need verification

#### "Ask anyway" sits inside the warning's own bubble

The lines that left the roadmap entry, word for word:

- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107 lane L1, `3e965aca4`, `c8994e700`, `0119d4f86`; the maintainer's pick, D144, Look E).**
  "Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble as a lighter button; "Asking…" with a small turning ring from the press; only the newest turn draws it. The second opinion said land as built. **To file:** Left from Copy on a warning goes to the words, not back to the button (seen again on the Deck, 2026-11-20).
  Row **P107-L1-ASK-ANYWAY-LOOK-01** in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block Z): passed in part.** The button sits inside the bubble and the ring routes PASS. **Owed:** the Deck's own screen, the maintainer's eye on the picture and four smaller checks (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)).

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
  The newest line now follows into view while a long answer writes, even with the ring on the answer. Case A passed on the Deck 2026-11-17 (row **P105-ANSWER-FOLLOW-01**); case B stays put by design. A related Bugs entry covers the page stopping 147 px short at the end. [Full note](roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20) · [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17) · [plan 69](../../bonsAI-workshop/planning/69-streamed-answers-scramble.md).

#### The streamed answer's own redraws were costing most of the panel's frame rate

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25 (`bb8d7e5b`, `aae5add6`).**
  With no game running the panel drew about 19–24 frames a second while an answer streamed; it now draws 56–58 with the scramble off and 44–50 with it on (the maintainer's floor was 45). Evidence `workshop:test-evidence/plan69-answer-frame-rate-2026-09-25.json`.
  With a game in a live mission (stopped on a menu, 2026-10-02) the panel drew about 69 a second while answers arrived (`workshop:test-evidence/plan79-SCR-10-MISSION.json`).
  Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md).
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).

#### A on Update opens a box first: "Update Ollama?"

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **A on Update opens a box first: "Update Ollama?"** — **VERIFY, built 2026-11-20 (plan 107 lane X1, first half, `ba2be01b7`; the maintainer's pick, D144; brings back the box taken away on 10 October).**
  The box names the size and the sites, counts the community copies that will not be updated, and starts with the ring on Cancel. The security read said land as is. Unit-tested; Deck result below. Owes row **P107-X1-UPDATE-ASK-X-01** (first half) in [testing-plan-107.md](testing-plan-107.md). **Deck 2026-11-20 (block B4, build `606388d72`): the first half PASSES** (the box names all five sites and the ring starts on Cancel; B closes it with nothing downloaded; `workshop:test-evidence/plan107-P107-X1-UPDATE-ASK-01.json`).

#### Developer option: sections open and close by themselves as the D-pad walks through them

The lines that left the roadmap entry, word for word:

- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plan 105 lane C2; plan 106 lane F1, `7484d71f2`, `d4ecd119f`); the landings passed on the Deck, the tab-end case is still owed. Was OPEN, asked 2026-11-11 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), lane C2 after the tab-sections bug.**
  A new switch on the Developer tab, "Open sections as you walk", off by default. Walking Down, when the ring reaches the last setting in a section, the next section opens too; Down onto that section's first setting keeps both open, and Down onto its second setting closes the first. The same in reverse walking Up. Ties in with the Done entry on the ring going wrong after sections are opened.
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  **Deck 2026-11-17 (plan 106 block W1):** five landings PASS (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was not produced, so it goes to the maintainer's yes-or-no list. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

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
  **Built 2026-11-17 (plan 105 lane D3).** **Deck 2026-11-20 (plan 107 block W2a): the whole first-time setup passed by the rig on all seven lettered parts of row P105-FIRST-RUN-STEPS-01** (full reading in [Detail](roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). **Still owed:** a run with something unticked and the offer it should show later, the second language, and a press count to beat (none was written down before). [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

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
  **Deck 2026-11-17 (plan 106 block W1):** two questions PASS, the ending question UNCLEAR (`workshop:test-evidence/plan106-P105-HEADLINE-01.json`). [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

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
  Older notes, word for word: [Detail](archive/roadmap-details-closed.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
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

#### Other size watchers made in the plugin's own window may react late on the Deck

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106 lane F1's finding).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher can answer a moment late; lane F1 had to change the sections walk for that. The other watchers built the same way may do the same on the Deck: the help strip's placement, the download card, the Main tab's layout and the panel height guard. Nothing seen yet; no row.
  **Measured 2026-11-20 (plan 107 block C1):** nothing answered late; measured, not seen, and lane FW did not run. A yes-or-no for the maintainer. Row **P107-FW-LATE-WATCHERS-01**: not run. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page

The lines that left the roadmap entry, word for word:

- ★ `[tabs]` **On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** — **OPEN, found 2026-11-17 (plan 105 lane C2's walk tests); measured on the Deck 2026-11-19: not seen.**
  It happens with the new "Open sections as you walk" switch off too. Since the Animations section was removed, "Logging & exports" is the last section, and it is a long one. Found in the lane's tests; no Deck run yet.
  **Measured 2026-11-19 (plan 107):** the last row clears the band by 45.9 px at least; measured, not seen, no fix lane ran. A yes-or-no for the maintainer. Row **P107-FT-DEV-TAIL-01**: no lane ran. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second

The lines that left the roadmap entry, word for word:

  Today's clips were filmed with the recorder's default setting, which saves an older video format (VP8): at most 45 frames a second, with flat colours smeared. The GIFs are cut further, to 10 frames a second and 128 colours.
  **Block R of plan 107 (the clips) was not run on 2026-11-20; still owed.** **Refilm with the recorder's full-quality setting and the AI on the PC.** Tested 2026-10-17 on the monitor: 60 frames a second while idle and about 33 while an answer writes (the PC writes one in about 4 s, so clips stay short). The 33 is likely the screen's own drawing limit, not the recorder's: the old setting got about 31 on the same monitor. With the AI on the Deck, it fell to about 12.
  Animated WebP looked best for the README: the spoiler clip at quality 90 and 30 frames a second was 5.6 MB, against 3.2 MB for today's GIF.
  **Plans 97 and 105:** not refilmed; stays open. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip

The lines that left the roadmap entry, word for word:

- ★★ `[focus]` **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip** — **OPEN, found 2026-11-20 on the Deck (plan 107 blocks A1b and A2, build `ecbfaf7bb`).**
  Seen with the "Turn on internet downloads?" box, the AI models box, the "Remove knowledge base?" box and the notes sheet; the ring starts on the tab strip afterwards. Not yet known whether it is Steam's own behaviour on the small screen. (Block B4 saw Quick Access come back by itself after the AI models box closed.) [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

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

## Notes moved from the roadmap 2026-12-15 (plan 111 sweep K2)

Older text of Bugs entries that moved to Verify in this sweep, kept word for word as they stood in Bugs, to keep the roadmap inside its size ceiling.

### A Strategy answer can show No response text although the model wrote text

- ★★ `[ollama]` `[ui]` **A Strategy answer can show "No response text." although the log says the model wrote text** — **OPEN, seen twice 2026-12-10 (plan 110 Deck test, `qwen2.5:1.5b` beside Deep Rock Galactic: Survivor).**
  Two Strategy answers showed "No response text." while the log said the model had written 341 and 127 characters. Not yet looked into. Evidence `workshop:test-evidence/plan110b-P110B-S0-MODEL-C.json`. **Deck 2026-12-14 (plan 111 M7): UNCLEAR.** Eight Strategy questions on `qwen2.5:1.5b`; none showed "No response text.". One answer was only a choice block (191 characters, nothing visible) and drew "Choose where you are stuck below.", as designed. The log of 10 December is gone (rotated; not in plan 110's log backup). Evidence `workshop:test-evidence/plan111-P111-M7-NO-RESPONSE-TEXT.json`. Next: the second opinion (S4).

### The AI models box shows one model row at a time on the Deck's own screen

- ★★ `[ollama]` `[ui]` **On the Deck's own screen, the AI models box shows one model row at a time under its filters** — **OPEN, found 2026-12-14 on board 10 (the maintainer's comment on tab 4); the box has looked like this since at least 2026-12-01.**
  Under the title, the two switches, the word chips and "Try order for", the list shows the column names and one model row, cut at the bottom; the rest is seen by walking (about seven rows show on an outside screen). **Picked on board 10, tab 4 (D148): n1-D,** the tools in one row and the count line beside the title; lanes MR, then MP.
  **Pass, confirmed by the maintainer ("Yes, that bar"):** on the Deck's own screen at least four model names whole in view at every step of a ten-row walk and five with the list at its top, with the AI on the Deck and with the AI on a PC, at each text size the box answers to; fewer is a fail. Evidence: the Deck's own pictures `workshop:test-evidence/screenshots/plan109-P109-P-AI-ON-PC-01-models-box.png` (1 December) and `workshop:test-evidence/screenshots/plan109-P109-PB2-HEADER-STRIP-01-open.png` (2 December); outside screen `workshop:test-evidence/plan105-P105-MODELS-BOX-01-top.png`. Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md).
  **Measured on the Deck's own screen 2026-12-14 (plan 111 M5, build `45d20b3aaaab`):** with the AI on the Deck, 1 whole model row at open and at each of 9 presses; with the AI on this PC, 0 whole rows at open and at each of 10 presses (the ringed row cut by 2 to 3 points). Neither meets the bar (`workshop:test-evidence/plan111-P111-M5-MODELS-ROWS.json`).

#### Back-end tests that use the real Ollama or a short time limit

Noted 2026-12-23 (plan 114, lane GH). Read-only calls to this PC's Ollama to list models: internet_downloads_permission, ollama_cancelled_download_cleanup, ollama_deaf_steps_cancel, ollama_missing_keys_stop, ollama_pull_failure_words, ollama_setup_engine_marker.
Limits of 1 to 2 seconds: ollama_abort_transport, auto_mode_rules, ollama_chat_hears_stop_before_first_word, ollama_deaf_steps_cancel, ollama_pull_cancel, picture_guess_stop_before_first_word, rag_corpus_cancel_during_lookup, rag_corpus_cancel_during_stalled_download, screenshot_watch, stop_before_first_word_ends_the_ai_work, stop_never_blocks_the_loop, sum_up_stop_before_first_word, voice_engine_checked_before_start, voice_engine_swap, voice_model_download_stalled, voice_stoppable_run.

#### Leftovers of lane UC's clean-up

Noted 2026-12-23 (plan 114, lane UC). The D-pad check still cannot see the spread settings at PullModelsStarterSetChip line 124, PullModelsCustomTagEntry line 118, PullModelsTryOrder line 188, BonsaiChatSecondaryButton line 63, presetChipButton line 452 and presetDecodeChipButton line 88.
Unused and still there: focusUpPastSessionContextStripKbNotesBlock, and the names "session-context-clear" and "session-tab-clear" in modalReturnFocusRegistry. focus-graph.md lines 171 to 201 still describe the session context strip.

## Moved from the roadmap 2026-12-24 (plan 114), word for word

### Give the room under Steam's button-hint bar to bonsAI (moved by plan 114)

Entry, as it stood: **Give the room under Steam's button-hint bar to bonsAI**

Under the Quick Access page Steam draws its own bar of button hints ("A Select", "B Back"): 40 of the panel's 454 points on the Deck's own screen (measured in a film of 27 November). bonsAI does not draw it. A plugin can hide it with a style rule on Steam's page, as theme plugins do. The test: hide it only while bonsAI's panel is open, on both screens, and read whether Steam gives the 40 points to the panel or leaves a blank gap, and what is lost without the hints. A Steam update could undo it; the bar would just come back. Then drawn before it is asked. **Tested on the Deck 2026-12-20 (outside monitor, no game running):** with the bar hidden by a style rule the Quick Access window stays 766 points high and a blank strip of 42 points is left where the bar was, also after closing and reopening Quick Access. Steam sizes that window itself, so gaining the room would mean changing Steam's own sizing, not a style rule. The same test showed that the controller rig does not cause the bar: with the rig unplugged and the panel opened by hand, the bar is still there and the panel is the same height. The rig changes only the button pictures in the bar (the Xbox logo instead of the Steam button). Not checked: over a running game, and the Deck's own screen. Evidence `workshop:test-evidence/2026-12-20-hintbar-test.json`, five pictures beside it.

### The first Up from the top of an answer lands on Retry instead of the question (moved by plan 114)

Entry, as it stood: **The first Up from the top of an answer lands on Retry instead of the question**

It happens when the chat has just been drawn: after an answer finishes, or after changing chats and back (2 of 2). Once the question has been visited it is right (6 of 6). The rule is that only Left reaches Retry, and an A there asks the question again. Cause: with the answer's top on screen, `handleAnswerBubbleMoveUp` (`answerBubbleNavigation.ts`) leaves the press to Steam, and Steam enters the question's row on its first control unless it has been there before. Likely fix: name the question's text (`focusOpenQuestionText`), as Up from the Show reasoning line does. Evidence: `workshop:test-evidence/plan113-B1-UP-RETRY.json`.
**Before the fix, 2026-12-23:** Retry 4 times of 4 after a chat change; once Retry had been visited, Up went to the question (`workshop:test-evidence/plan114-B1-UP-RETRY-BEFORE.json`).
**Seen on a test build (`d2960bb6c419`):** Up reached the question 5 of 5 after a chat change and 3 of 3 after a new answer, but that file says FAIL, since Left did not reach Retry with the page's focus lost (`workshop:test-evidence/plan114-B7-FIRST-UP.json`). That half is the lost-focus entry below. Owes row **P114-UR** in [testing-plan-114.md](testing-plan-114.md).

### Developer option: sections open and close by themselves as the D-pad walks through them (moved by plan 114)

Entry, as it stood: **Developer option: sections open and close by themselves as the D-pad walks through them**

A switch on the Developer tab, "Open sections as you walk", off by default: walking Down or Up opens the next section and closes the one left behind. Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was made on 2026-12-15 (the "AI voice & personality" section opened above the ring on the second Up; row **P111-N8-SECTION-ABOVE-RING**, `workshop:test-evidence/plan111-P111-N8-SECTION-ABOVE-RING.json`); the file gives no pass or fail word for its 2-point line, because every big jump was the ring moving to another control, and that is left to the maintainer. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-3.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-plan-112-third-pass)
**2026-12-23:** no movement under an opening section, passed on the Deck, confirmed by the auditor; a heading sliding with no section opening is UNCLEAR, your call (`plan114-B2-P105-SECTIONS-AUTO-01.json`).

### While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends (moved by plan 114)

Entry, as it stood: **While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends**

The mark no longer shows raw while the answer streams (`78b48f4ae`, `e31b6dd32`), and Stop no longer loses the words after it (`cd9a7c336`; its own entry is in Done). **Still open:** the bubble stays blank until the end (then shows whole). **Known, written down, not fixed:** a status written over two lines and stopped midway leaves its second line as the answer; a short model name saved by the old star stays in the try order beside the new one. It cannot be produced by hand, so there is no Deck row; the log line "answer shape" is watched in every later block. The fix that keeps the sentences at the end is under "A Strategy answer can show No response text." in Verify.
**2026-12-23:** a misspelled mark now shows its words while the answer is written (`99db8b37e`). Other broken forms still wait.

### A question asked while a heavy game runs can use all the Deck's memory and freeze it (moved by plan 114)

Entry, as it stood: **A question asked while a heavy game runs can use all the Deck's memory and freeze it**

With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). **The open call is answered (board 8, tab 7, 2026-12-01, "Today"): the three-minute wait is accepted as it is.** **Lane G7 is not built (the pick was Today).** **Deck 2026-12-16 (plan 111 block H, build `4e0f28664942`, God of War at its title menu; measured, not a pass line):** the warning read "Too big by 2.8 GB: needs 4.0, room for 1.2." and one A on "Ask anyway" gave an answer in 63.6 seconds with no freeze. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-3.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-plan-112-third-pass)

### A notice after a Steam screenshot: "Ask about this screenshot" (moved by plan 114)

Entry, as it stood: **A notice after a Steam screenshot: "Ask about this screenshot"**

With the switch on, a new picture in Steam's screenshot folder brings one bonsAI notice (the bonsAI logo, "Ask about this screenshot") about 2 seconds later; three pictures at once give one notice; none shows with the panel open (the offer shows by the question box), with the switch off, or with "Read game & screenshot context" off. **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). **The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? [Long notes](roadmap-details-3.md#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-plan-112-third-pass)

### Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it (moved by plan 114)

Entry, as it stood: **Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it**

Steam updated itself on 2026-12-19 (client 1797451042, SteamOS 3.9.8). With Decky Loader 3.3.1 the Decky tab does not show and the plugin cannot be opened; reloading the plugin did not help (`workshop:test-evidence/plan111-O-OPEN-PLUGIN-O.json`). After Decky Loader 4.0.0 was installed with its official installer the plugin opened and Main looked as before. It is not the plugin's fault and no code changed. **The README note is answered: no note, 2026-12-20** ("every plugin needs it with this Steam"; [D153](audit/maintainer-decisions-locked.md)). Left: try the released 0.6.0 once on the new Steam and Loader (plan 114's wipe block). Row **P111-O-STEAM-UPDATE** in [testing-plan-111.md](testing-plan-111.md).

### On the Deck's own screen, the AI models box shows one model row at a time under its filters (moved by plan 114)

Entry, as it stood: **On the Deck's own screen, the AI models box shows one model row at a time under its filters**

[Dated notes](roadmap-details-3.md#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters). **Still owed (own screen):** Tiny with the AI on the Deck and most of the Large walk with it ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md).
Pictures `workshop:screenshots/plan111-D2-A-open.png`, `workshop:screenshots/plan111-D2-B-open.png`. Before: [Long notes](roadmap-details-2.md#the-ai-models-box-shows-one-model-row-at-a-time-on-the-decks-own-screen).

### On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns (moved by plan 114)

Entry, as it stood: **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns**

On some page turns the page goes 8 points too far and eases back within 52 ms; with the slide on nobody sees it, with the slide off a 52-ms settle. The cause and evidence: [long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3). **The maintainer's call:** watch that page turn with Reduce Motion on, then park the entry or keep it open. **D148 call 3 holds: parked; plan 111 films one page turn with Reduce Motion on first.** [Long notes](roadmap-details-3.md#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns-plan-112-third-pass)

### Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened (moved by plan 114)

Entry, as it stood: **Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened**

Down stopped inside a very long answer and worked again only after Quick Access was closed and reopened (`workshop:test-evidence/plan111-P111-M7-NO-RESPONSE-TEXT.json`). The one loop the code reading found (the page without focus) is cured. With the page focused, 38 Downs each reached a new stop and nothing swung (`workshop:test-evidence/plan111-P111-XD-LONG-ANSWER-TRAP-d1f.json`). **Still owed:** the half with the page's focus lost cannot be made by the rig; it is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). Row **P111-XD-LONG-ANSWER-TRAP**.

### Dynamic keep-alive / smart unload (moved by plan 114)

Entry, as it stood: **Dynamic keep-alive / smart unload**

Starting a game now frees the AI's memory, "Ask anyway" lets the AI go when its answer ends, and a memory bar on the Ollama tab shows and frees the AI's memory. Holding the AI longer beside a game was a no-go, so the one-minute rule stays. Five rows passed on the Deck 2026-11-23. **Still owed:** P108B-HAND-01, the maintainer's evening feel. **P108B-GAME-START-PC passed on the Deck 2026-12-15** (plan 111 block 2b): a game started while the AI ran on a PC, the PC's model stayed loaded with the same expiry, and the log said nothing was loaded or let go (`workshop:test-evidence/plan111-P108B-GAME-START-PC.json`). [Rows](testing-plan-108b.md) · [Long notes](roadmap-details-2.md#dynamic-keep-alive--smart-unload).

### Swap boss names the player never typed out of a chat before it is summed up (moved by plan 114)

Entry, as it stood: **Swap boss names the player never typed out of a chat before it is summed up**

Plan 108c measured that when a chat's summary names a boss the player never typed, the Deck's AI repeats the name in later plain answers (6 of 18 follow-ups), and a sentence asking it not to did not help (7 and 6 of 18). Covered parts are already swapped for "(a hidden note was here)" before summing up; doing the same for boss notes marked protected on a saved answer, when the player never named them, would keep the names out of the summary itself without asking the AI to behave.
It must not change the summary instruction (its own comment says it needs the September desk test re-run). Plan 108c's two scripts measure it before and after.

### On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens (moved by plan 114)

Entry, as it stood: **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens**

Measured on the Deck 2026-12-14 (plan 111 M6): TabMaster 2.15.1's own box closes Quick Access exactly as bonsAI's boxes do. After either box closes, Quick Access comes back by itself within about 1.4 seconds and the ring is on the control that opened the box; the old note that the ring lands on the tab strip did not show on this build. Evidence `workshop:test-evidence/plan111-P111-M6-SECOND-PLUGIN-BOX.json`. Nothing built. [Long notes](roadmap-details-2.md#on-the-decks-own-screen-quick-access-closes-itself-when-one-of-bonsais-boxes-opens-and-afterwards-the-ring-is-on-the-tab-strip)

### A Strategy answer can show "No response text." although the log says the model wrote text (moved by plan 114)

Entry, as it stood: **A Strategy answer can show "No response text." although the log says the model wrote text**

Two shapes ended in "No response text." although the AI wrote text: a choice block that does not parse, and a status mark that is never closed or is broken (the sentences after it were thrown away). Now the answer keeps its sentences, the status words go with their broken mark, and a broken opener no longer shows raw while the answer streams. [Long notes](roadmap-details-3.md#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-plan-112-third-pass)

### "Ask anyway" sits inside the warning's own bubble (moved by plan 114)

Entry, as it stood: **"Ask anyway" sits inside the warning's own bubble**

"Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble, and "Asking…" shows from the press. Passed in part on the Deck 2026-11-20; on 2026-12-15 the place and the reloaded look passed, and the two other colours cannot run as written (`workshop:test-evidence/plan111-P107-L1-ASK-ANYWAY-LOOK-01-1Ba.json`). [Dated notes](roadmap-details-3.md#ask-anyway-sits-inside-the-warnings-own-bubble). **Owed:** the maintainer's eye on the picture; row **P107-L1-ASK-ANYWAY-LOOK-01** in [the plan 107 test list](testing-plan-107.md). Left from Copy on a warning now goes back to "Ask anyway" (lane FA, `2f5797f3c`, see Verify). [Long notes](roadmap-details-2.md#ask-anyway-sits-inside-the-warnings-own-bubble).

### An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it (moved by plan 114)

Entry, as it stood: **An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it**

The low-memory check now also reads graphics memory and warns when under 1,300 MB would be left after the need; a reading over full counts as full, the bar shows the shorter memory's numbers, and both readings go in the log. **The crash being gone cannot be proven safely** (it needs a near-full graphics load beside a game), so the entry stays here. [Dated notes](roadmap-details-3.md#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it).

### A spoiler-chance rating for the chat's own summary (moved by plan 114)

Entry, as it stood: **A spoiler-chance rating for the chat's own summary**

After a chat sums itself up, the card says "Summary's spoiler chance: low", "medium" or "high", coloured by level, with one short reason at medium and high. It sits at the foot of the card's scrolling text. **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. [Long notes](roadmap-details-3.md#a-spoiler-chance-rating-for-the-chats-own-summary-plan-112-third-pass)

## Verify entries as they stood on 27 December 2026 (plan 118)

#### The streamed answer's redraws

- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  With no game running the panel now draws 56–58 frames a second while an answer streams (44–50 with the scramble on), against about 19–24 before; the maintainer's floor was 45. Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-own-redraws-were-costing-most-of-the-panels-frame-rate).

#### Notice after a screenshot

- ★★ `[ui]` **A notice after a Steam screenshot: "Ask about this screenshot"** — **VERIFY, built 2026-12-12 (plan 110d; the notice and the tap `ed5ea5ab5`, the logo `b3e42c110`, the Kids lock told at load `8beee6fd0` and `fb3116cfe`, the wipe stop `48bf6bcc6`); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). **The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? [Long notes](roadmap-details-2.md#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-moved-by-plan-114)

#### Spoiler chance on a summary

- ★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **VERIFY, built 2026-12-01 ([Plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); [D118](audit/maintainer-decisions-locked.md#d118--locked-2026-09-24-raised-2026-09-24--plan-68-the-chat-sums-itself-up-the-calls-from-discovery) call 14; [D145](audit/maintainer-decisions-locked.md) c1 to c8; the card line in `c106a14d2`).**
  **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. [Long notes](roadmap-details-2.md#a-spoiler-chance-rating-for-the-chats-own-summary-moved-by-plan-114)

#### The screenshot offered by the question box

- ★★★ `[ui]` **SteamOS Share path: the screenshot you just took is offered by the question box** — **VERIFY, built 2026-11-29 (plan 108f, lanes A and C); passed on the Deck in part.**
  Right after you take a screenshot, bonsAI offers it in the row above the question box, in the suggestion chips' place: Up, then A attaches it. The offer stays for two minutes, shows only with "Read game & screenshot context" on, and is not offered twice. bonsAI's own screenshot is offered the same way. **Still owed:** your hand checks P108F-HAND-01 and P108F-KIDS-01. [Long notes](roadmap-details-3.md#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box-plan-112-third-pass)

#### Auto or Quick

- ★★★ `[ask]` **One control for answers: Auto or Quick** — **VERIFY, built 2026-12-24 (plan 117, `84b0810e2`, `e936f6def`); "Deep" is gone ([D155](audit/maintainer-decisions-locked.md)).**
  "Tell me more" under a Quick answer asks again as Auto, and Caveman is a character. Old settings (`workshop:test-evidence/plan117-B4-OLD-SETTINGS.json`), Caveman (`workshop:test-evidence/plan117-B4-CAVEMAN.json`) and the Developer tab's first two steps (`workshop:test-evidence/plan117-B4-TUNING.json`) passed.
  Still owed: rows **P117-MENU**, **-OLD-DEEP**, **-QUICK**, **-MORE**, **-CHIP-AUTO**, **-ARROW**, **-ANSWER-*** and more in [testing-plan-117.md](testing-plan-117.md). [Long notes](roadmap-details-3.md#one-control-for-answers-entry-as-it-stood-before-plan-117-third-sweep)
  **2026-12-25:** **-MENU**, **-OLD-DEEP**, **-QUICK**, **-CHIP-AUTO**, **-ARROW** and **-TUNING** passed; **-MORE** failed only with the panel's focus lost. Owed: **-ANSWER-AUTO**, **-ANSWER-QUICK**.

#### Sections open by themselves

- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plans 105 and 106); the landings passed on the Deck; the tab-end case was made 2026-12-15 and its pass or fail is your call.**
  Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was made on 2026-12-15 (the "AI voice & personality" section opened above the ring on the second Up; row **P111-N8-SECTION-ABOVE-RING**, `workshop:test-evidence/plan111-P111-N8-SECTION-ABOVE-RING.json`); the file gives no pass or fail word for its 2-point line, because every big jump was the ring moving to another control, and that is left to the maintainer. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-moved-by-plan-114)

#### Smoother D-pad scrolling

- ★★★ `[focus]` **Smoother D-pad scrolling: the page slides to its new place instead of jumping** — **VERIFY, built 2026-11-27 ([Plan 108a](planning/108a-smoother-dpad-scrolling.md)); every Deck row passed the same day.**
  Reported 2026-10-13. On the six plain tabs a D-pad page turn is now drawn as a short hop and then a 180 ms slide (the maintainer's pick B, call a2); the page ends in the same place at the same press. The glide is accepted from a film (the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026; P108A-EYE-01 closed). **Still owed: the Reduce Motion hand check, P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)); the look check's outside-screen half passed 2026-12-19 on all six tabs (row QA-LOOK-01). [Long notes](roadmap-details-3.md#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping-plan-112-third-pass)

#### First-time setup

- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105).**
  The starter set comes first, as one checklist with tick boxes. The whole first-time setup passed on the Deck 2026-11-20 (row **P105-FIRST-RUN-STEPS-01**). [Dated notes](roadmap-details-3.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler). **Still owed:** the second language (not made: reading the code shows no translated words, and the Deck's language was never switched) and the offer itself, when the knowledge base is used. [Long notes](roadmap-details-2.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler).

#### Long answers fold

- ★★★ `[reply]` **Long answers show their start and "Show the rest"** — **VERIFY, built 2026-12-24 (plan 117, `5499564d4`); on the second test build.**
  A finished long answer folds one second after your next press, not by itself.
  Owes rows **P117-FOLD-*** in [testing-plan-117.md](testing-plan-117.md).
  **2026-12-25:** **P117-FOLD-REST**, **-COPY** and **-COVER** passed; **-READING** is unclear in one case, accepted by the session (`workshop:test-evidence/plan117-C5-FOLD-READING.json`).
