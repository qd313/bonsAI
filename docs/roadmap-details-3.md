# Roadmap details, third file: long notes of open entries, moved word for word (plan 112, 2026-12-19)

This is the third long-notes file. The first two ([roadmap-details.md](roadmap-details.md), [roadmap-details-2.md](roadmap-details-2.md)) were full, so on 2026-12-19 (plan 112 step 2) the dated Deck notes of open entries and some older bundles of notes moved here, word for word. Each entry in the roadmap keeps its short text and one link here. New long notes go here first.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Dated Deck notes moved from the roadmap, 2026-12-19 (plan 112 step 2)](#dated-deck-notes-moved-from-the-roadmap-2026-12-19-plan-112-step-2)
  - [On Search, Permissions and About, the D-pad could not reach the download bar's Cancel](#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel)
  - [The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring](#the-2-jobs-chip-on-the-download-bar-has-no-hand-over-if-it-vanishes-under-the-ring)
  - ["Ask anyway" shows no sign it was pressed until the question starts](#ask-anyway-shows-no-sign-it-was-pressed-until-the-question-starts)
  - [On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first](#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away-with-a-long-session-list-the-ring-walks-all-of-it-first)
  - [On the About tab, the "Follow system" dropdown is drawn white among dark controls](#on-the-about-tab-the-follow-system-dropdown-is-drawn-white-among-dark-controls)
  - [The PC address box has no name a screen reader can read](#the-pc-address-box-has-no-name-a-screen-reader-can-read)
  - [The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)](#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine)
  - [After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box](#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box)
  - [The AI models box: four looks picked on board 11, for the Deck's own screen](#the-ai-models-box-four-looks-picked-on-board-11-for-the-decks-own-screen)
  - [On the Deck's own screen, the AI models box shows one model row at a time under its filters](#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters)
  - [In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel](#in-every-are-you-sure-box-the-ring-starts-for-a-moment-on-the-button-that-wipes-before-it-moves-to-cancel)
  - [A question asked while a heavy game runs can use all the Deck's memory and freeze it](#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it)
  - [An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it](#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it)
  - [A spoiler-chance rating for the chat's own summary](#a-spoiler-chance-rating-for-the-chats-own-summary)
  - [SteamOS Share path: the screenshot you just took is offered by the question box](#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box)
  - ["Ask anyway" sits inside the warning's own bubble](#ask-anyway-sits-inside-the-warnings-own-bubble)
  - [Smoother D-pad scrolling: the page slides to its new place instead of jumping](#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping)
  - [First-time setup: bring back the starter set and make it simpler](#first-time-setup-bring-back-the-starter-set-and-make-it-simpler)
  - [The memory bar shows what is using the memory](#the-memory-bar-shows-what-is-using-the-memory)
  - [Auto mode: bonsAI picks the mode and the model for you](#auto-mode-bonsai-picks-the-mode-and-the-model-for-you)
  - [Reading the focus ring from a picture](#reading-the-focus-ring-from-a-picture)
  - [After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do](#after-remove-on-the-library-succeeds-the-removing-line-goes-a-moment-before-the-update-and-remove-buttons-do)
  - [An unused X-sign style is left in jobLook.ts](#an-unused-x-sign-style-is-left-in-joblookts)
  - [A kept half answer could end with a stray mark, such as a lone bold mark](#a-kept-half-answer-could-end-with-a-stray-mark-such-as-a-lone-bold-mark)
  - [Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all](#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all)
- [Bundles of older notes moved from roadmap-details.md, 2026-12-19 (plan 112 step 2)](#bundles-of-older-notes-moved-from-roadmap-detailsmd-2026-12-19-plan-112-step-2)
- [Plan 107 sweep K4 notes moved from the roadmap (2026-11-20)](#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20)
- [Plan 108 notes moved from the roadmap (2026-11-23)](#plan-108-notes-moved-from-the-roadmap-2026-11-23)
<!-- /toc -->

## Dated Deck notes moved from the roadmap, 2026-12-19 (plan 112 step 2)

### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel

Entry: **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel**

**Deck 2026-12-16 (block V2, build `ca27b38b6218`): could not run** (moondream came down in 17 seconds, too short to walk Search or reopen; a model of 3 GB or more is needed; `workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-v2.json`).

### The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring

Entry: **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring**

**Deck 2026-12-01 (plan 109 block C): row P107-TWO-JOBS-CHIP-01 PASS** (the chip reads "2 jobs"; the ring went to the bar's Cancel right after the chip left, never null; `workshop:test-evidence/plan109-P107-TWO-JOBS-CHIP-01.json`); the Cancel's half-second wait is tests only.

### "Ask anyway" shows no sign it was pressed until the question starts

Entry: **"Ask anyway" shows no sign it was pressed until the question starts**

**Deck's own screen 2026-12-01 (plan 109 block B2): UNCLEAR:** one ask was made and a second A did nothing (PASS), but "Asking…" was not caught (the ring left the page at the press; `workshop:test-evidence/plan109-P107-A1-ASKING-01.json`). **Deck's own screen 2026-12-15 (plan 111 block 1Ba): "Asking…" PASS** (24.5 ms after a real press, one ask made); its place against the button UNCLEAR (the box was gone by the first read; `workshop:test-evidence/plan111-P107-A1-ASKING-01-1Ba.json`).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first

Entry: **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first**

**Deck 2026-12-15:** the list itself passes; the seven-press line could not hold, because a chat that has summed itself up has a "What the AI remembers" card that takes 6 presses first, and whether that stop is wanted is the maintainer's call ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3); `workshop:test-evidence/plan111-P111-SD-SESSION-LIST-01.json`).

### On the About tab, the "Follow system" dropdown is drawn white among dark controls

Entry: **On the About tab, the "Follow system" dropdown is drawn white among dark controls**

**Deck 2026-12-15:** ring on, the dropdown is dark with the line whole (pass); with the list open the button could not be read, and after B the ring went to the tab strip, not back to the dropdown (both unclear); on the outside screen with the new Steam, 2026-12-19, the open list is dark with light words, readable, and after B the ring again lands on the tab strip (the same as 2026-12-15, so not new; `workshop:test-evidence/plan111-O-NEW-STEAM-MENUS-O2.json`); your eye is the last word on the look ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

### The PC address box has no name a screen reader can read

Entry: **The PC address box has no name a screen reader can read**

**Deck 2026-12-15 (block S2):** on the Ollama tab the ring is on the box and its name reads exactly "PC address" (`workshop:test-evidence/plan111-P111-PC-ADDRESS-LABEL-s2.json`).

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)

Entry: **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)**

**Deck 2026-12-16 (plan 111 blocks Wb2 and Wc2, build `4e0f28664942`):** the popup read "about 6.9 GB in all", then 6.6 GB with the note-search model unticked, grey OK started nothing, and the press counts were 12 to OK and 13 to the card (`workshop:test-evidence/plan111-P111-W25-FIRST-RUN-STEPS.json`).

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box

Entry: **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box**

**Deck 2026-12-15 (plan 111 block 1Aa): round 1 PASS** (no loop, 12 of 12 landings visible, never on Retry; `workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-1Aa.json`). **Blocks S1 and S3, later the same day:** rounds 2, 4, 5 and 6 PASS (no loop, never on Retry, every landing visible). **Round 3 is UNCLEAR in the file:** one landing, "Answer part 1", was 94 percent visible, clipped by a box, and the S3 run did not repeat it (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-S1.json`, `workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-s3.json`). **Deck 2026-12-16 (block V1, build `ca27b38b6218`): round 3 once more, no loop, UNCLEAR:** Down reached the question box in 7 presses, never on Retry, and the "Stopped - partial answer kept." line sat above the answer. "Answer part 1" is 375 points, taller than the pane, so it showed 67 and 79 percent on two landings and took two presses; a clean reading cannot be had for a part taller than the pane, and the file leaves it to the owner (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-v1.json`).

### The AI models box: four looks picked on board 11, for the Deck's own screen

Entry: **The AI models box: four looks picked on board 11, for the Deck's own screen**

**Passed on the Deck 2026-12-15** (`workshop:test-evidence/plan111-P111-BX-B-FOLDS.json` and the files beside it): tab 2, B folds the words first and a second B closes the box (**P111-BX-B-FOLDS**); tab 3, at Large text five whole rows (**P111-BX-LARGE-LINES**); tab 4, the PC line at Normal and Large (**P111-BX-PC-LINE**, read as card A; the maintainer can say otherwise); and the full star follows the model the next question will use (**P111-BX-STAR-AFTER-REMOVE**). **Deck 2026-12-16 (block Wb2, build `4e0f28664942`), tab 1 passed** (**P111-BX-STARTER-OUT**): with no AI model on the Deck the words "No AI model is installed yet. This downloads one that can chat, read screenshots and plan." and the button "Install the starter set" showed once, the second Down from the opening landed on the button, and five whole model rows lay below it (`workshop:test-evidence/plan111-P111-BX-STARTER-OUT.json`; B was not pressed, so closing the box was not read).

### On the Deck's own screen, the AI models box shows one model row at a time under its filters

Entry: **On the Deck's own screen, the AI models box shows one model row at a time under its filters**

**Passed on the Deck's own screen 2026-12-15, your bar ("Yes, that bar"):** five whole names at open and at least four at every step of a ten-row walk, AI on the Deck and on this PC. **Below the bar:** with the word list open, and with the ring on Done and the closing lines showing, 3 whole rows. **Outside screen 2026-12-19 (plan 111 block O1, build `ca27b38b6218`): passed.** 12 whole rows at the opening and at each of ten presses at Normal, 12 at Tiny and at Large, and 10 with the word list open (`workshop:test-evidence/plan111-MR-MODELS-IN-VIEW-01-O.json`).

### In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel

Entry: **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel**

**Deck 2026-12-16 (block Z):** one A on Delete after more than a second's rest deleted the own test chat (`workshop:test-evidence/plan111-P111-CONFIRM-GAP-z.json`).

### A question asked while a heavy game runs can use all the Deck's memory and freeze it

Entry: **A question asked while a heavy game runs can use all the Deck's memory and freeze it**

**Deck's own screen 2026-12-02 (plan 109 block Z, build `063dbbe27`):** with God of War running the warning showed (about 3,131 MB free, the AI needs about 5,872 MB), "Ask anyway" was read and not pressed, nothing was loaded and nothing froze (`workshop:test-evidence/plan109-P109-Z-HEAVY-PICTURE-01.json`, row P109-Z-HEAVY-PICTURE-01 closed). **Deck 2026-12-16 (plan 111 block H, build `4e0f28664942`, God of War at its title menu; measured, not a pass line):** the warning read "Too big by 2.8 GB: needs 4.0, room for 1.2." and one A on "Ask anyway" gave an answer in 63.6 seconds with no freeze. The lowest free memory was 1,831 MB and the highest graphics memory 5,907 MB. The ordinary low-memory line fired and the graphics line did not (1,391 MB left, limit 1,300). On 2026-11-20 the same case ran 180 seconds with no answer (`workshop:test-evidence/plan111-P107-ASK-ANYWAY-HEAVY-01.json`).

### An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it

Entry: **An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it**

**Deck 2026-12-15:** row **P111-GM-GRAPHICS-WARN-01** passed (no game, with a raised line, and beside Deep Rock Galactic: Survivor, where the question went through) and row **P111-GM-MODEL-SWITCH-01** was measured (no warning on the switch): `workshop:test-evidence/plan111-P111-GM-GRAPHICS-WARN-01.json`, `workshop:test-evidence/plan111-P111-GM-GRAPHICS-WARN-01-beside-game.json`, `workshop:test-evidence/plan111-P111-GM-MODEL-SWITCH-01.json`. Nothing else is owed on the Deck. Whether the crash is gone cannot be shown, so the entry stays for your yes or no.

### A spoiler-chance rating for the chat's own summary

Entry: **A spoiler-chance rating for the chat's own summary**

**On the Deck, 2026-12-01:** the high and low lines, the card, the D-pad rows, Stop and an old summary all passed ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

**Deck 2026-12-15 (plan 111 block 1Ab, a chat of 40 long turns):** the old chat was rated again after "Sum up again" (the menu read "Sum up this chat", then "Sum up again"; PASS on the chat file, `workshop:test-evidence/plan111-P108C-OLD-CHAT-1Ab.json`), but the on-screen line was never in the page text (older turns fold): UNCLEAR. **Outside screen 2026-12-19 (plan 111 block O2, build `ca27b38b6218`):** the line "Summary's spoiler chance: low" was read on screen at the foot of the card, on a chat summed up on the new build (row P108C-OLD-CHAT; the old chat's own new rating was seen in the chat file only), and the free-play sweep and the look check on the Session view passed (`workshop:test-evidence/plan111-QA-FREE-PLAY-01-p108c-O.json`).

### SteamOS Share path: the screenshot you just took is offered by the question box

Entry: **SteamOS Share path: the screenshot you just took is offered by the question box**

**Outside screen 2026-12-19 (plan 111 block O2, build `ca27b38b6218`):** the offer stood in the chips' place, Up from the question box reached it, every stop was visible and the look check found nothing; B on the offer did not remove it (it moved the ring to the tab strip, and the offer was still there 31 seconds later; it is meant to leave by itself after two minutes, call f2) (`workshop:test-evidence/plan111-P108F-OFFER-O.json`).

### "Ask anyway" sits inside the warning's own bubble

Entry: **"Ask anyway" sits inside the warning's own bubble**

**Deck's own screen 2026-12-01 (plan 109 block B2): UNCLEAR:** the place inside the bubble, the ring routes, B and three Lefts, and the reloaded warning PASS; the two other character colours COULD NOT RUN (the Character row is hidden while "AI voice & personality" is off; `workshop:test-evidence/plan109-P107-L1-ASK-ANYWAY-LOOK-01.json`). **Deck's own screen 2026-12-15 (plan 111 block 1Ba): the place PASS** (button 255.6 to 287.6 inside the bubble 150.6 to 295.6, the same after leaving the chat) **and the reloaded look PASS** (`workshop:test-evidence/plan111-P107-L1-ASK-ANYWAY-LOOK-01-1Ba.json`); the two other character colours cannot run as written (the Character row opens a catalogue of characters, not three colours).

### Smoother D-pad scrolling: the page slides to its new place instead of jumping

Entry: **Smoother D-pad scrolling: the page slides to its new place instead of jumping**

**Again 2026-12-15 (`workshop:test-evidence/plan111-P108A-GLIDE-04.json`):** P108A-GLIDE-04 PASS, four of four landings, 0.1 point at most; one reading outside the row: landing on the Connection tuning line with "Open sections as you walk" on moved up to 32.8 points a frame (for the owner). **Re-run on the Deck 2026-12-02:** most legs PASS, the landings leg UNCLEAR ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

### First-time setup: bring back the starter set and make it simpler

Entry: **First-time setup: bring back the starter set and make it simpler**

**Deck 2026-12-02 (plan 109 block W2, build `063dbbe27`):** a run with the note-search model unticked passed, with its "Left out, as you chose" line and no button, and the press counts (12 to OK, 13 to the card) beat the old counts (21 and 24). **Deck 2026-12-16 (plan 111 blocks Wb2 and Wc2, build `4e0f28664942`):** parts a to g passed again (the popup fits, grey OK starts nothing, 6.9 then 6.6 GB, the switch saves, 12 presses to OK, the card shows, one pull, speech and voice lines, "The AI is ready on this Deck" 8.5 minutes after OK); part h is unclear: the end card says "Left out, as you chose: the note-search model. The knowledge base offers it when you use it.", but no offering line or button was seen (`workshop:test-evidence/plan111-P111-W25-FIRST-RUN-STEPS.json`).

### The memory bar shows what is using the memory

Entry: **The memory bar shows what is using the memory**

**Outside screen 2026-12-19 (plan 111 block O, build `ca27b38b6218`):** the bar read 6.5 of 14.5 GB with the AI's part 1.9 GB and A emptied it; with Deep Rock Galactic: Survivor running, the sweep and the look check on Main and on the Ollama tab passed and the bar agreed with the Deck's own memory reading (`workshop:test-evidence/plan111-P110C-MEMORY-BAR-O.json`, `workshop:test-evidence/plan111-P110C-O.json`); the words "Freeing memory" were not caught that time (they passed on 2026-12-15).

### Auto mode: bonsAI picks the mode and the model for you

Entry: **Auto mode: bonsAI picks the mode and the model for you**

**Outside screen 2026-12-19 (plan 111 block O2, build `ca27b38b6218`):** with the mode menu open all four lines (Auto, Speed, Strategy, Expert) were reached and whole, B closed it with the mode unchanged, and the look check found nothing; the low-memory warning and its box passed the same way ("Too big by 4.0 GB: needs 4.0, room for 0"), and "Ask anyway" then answered about the question (`workshop:test-evidence/plan111-P110B-MODE-MENU-O.json`, `workshop:test-evidence/plan111-P110B-LOWMEM-O.json`). With the answer at its middle and at Large text all four lines were whole, and the page and the question box did not move (`workshop:test-evidence/plan111-P110B-MODE-MENU-O3.json`).

### Reading the focus ring from a picture

Entry: **Reading the focus ring from a picture**

A script looked for the D-pad ring in a screenshot of each stop. It found the ring at 34 of 64 stops, 53 percent against the 95 needed; it never called a ring where there was none (56 of 56) and two runs agreed on every stop. It sees only a bright white ring, and on some tabs the ring is grey or sits on a white control. Nothing was built; the script stays in the workshop (`archive/research/plan108e-ring-reader/`) for a later try. Evidence `workshop:test-evidence/plan108e-P108E-RING-READ.json`; row **P108E-RING-READ** in [testing-plan-108e.md](testing-plan-108e.md).

### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do

Entry: **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do**

**Deck 2026-12-16 (plan 111 block V3, build `ca27b38b6218`): the same-frame half is UNCLEAR, the download half PASSES.** A recorder on the page saw one frame with "Removing", "Download knowledge base" and "Not installed" and no Update or Remove, and the "Removing" line went 34 ms later, so the line did not leave first. When Update and Remove left cannot be seen, because Quick Access is not drawn while the box is up. The download gave 2026.11.10, 38 games, the same fingerprint as before, settings unchanged (`workshop:test-evidence/plan111-P107-D2-LIBRARY-REMOVE-01-v3.json`).

### An unused X-sign style is left in jobLook.ts

Entry: **An unused X-sign style is left in `jobLook.ts`**

**Deck 2026-12-15 (plan 111 block 2a, `workshop:test-evidence/plan111-P109-X1-DEAD-STYLE-01.json`):** the numbers pass (card 110 high, bar 56, the word Cancel on both).

### A kept half answer could end with a stray mark, such as a lone bold mark

Entry: **A kept half answer could end with a stray mark, such as a lone bold mark**

**Deck 2026-12-16 (block V1, build `ca27b38b6218`): the result is clean but UNCLEAR as proof.** After one real Stop in the middle of a bold item, the kept text on screen and in the saved chat ended "* [Charm Name 7", with no lone mark and no word lost. The raw text before the cut is not logged, so the cut inside a mark is inferred from the line above, not seen (`workshop:test-evidence/plan111-P111-PARTIAL-STRAY-MARK-v1.json`).

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all

Entry: **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all**

**Deck 2026-12-15 (plan 111 block 1Ab): row CANCEL1118-PULL-EARLY could not run, a third night** (the plugin restarts a frozen Ollama after about 17 seconds, so the waiting steps cannot be stretched; `workshop:test-evidence/plan111-CANCEL1118-PULL-EARLY-1Ab.json`). It is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no).

## Bundles of older notes moved from roadmap-details.md, 2026-12-19 (plan 112 step 2)

These sections came over whole, with their own headings, from the first long-notes file.

## Plan 107 sweep K4 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word; a short note of the same entry stays in the roadmap. Nothing deleted.

**Other size watchers made in the plugin's own window may react late on the Deck** (the older dated notes):
  **Measured 2026-11-20 (plan 107 block C1, build `07d48537d`, the Deck's own screen; one 8.5 s bar from a small model pull, since the library is too short):** nothing answered late. The question box moved 56 px in the same frame as the bar, both ways, and no later jump was seen. The chip row was not on screen, and the help strip, the card and the panel height guard were not measured. **Measured, not seen; lane FW did not run.** It goes to the maintainer as a yes-or-no: close as not reproduced? Row **P107-FW-LATE-WATCHERS-01**: not run. Evidence `workshop:test-evidence/plan107-P107-M-WATCH-01.json`.

**On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** (the older dated notes):
  **Measured 2026-11-19 (plan 107, build `ecbfaf7bb`, the Deck's own screen, no test chips pinned, logging section open):** the last row clears the help strip by 99.9 px and the "Open all" band by 63.9 px at the first landing, and the band by 45.9 px after coming back from "Open all"; no negative gap at any stop; the help strip is 117.7 px tall on that row (`workshop:test-evidence/plan107-M-TAIL.json`). **Measured, not seen; no fix lane ran.** It goes to the maintainer as a yes-or-no: close as not reproduced? Row **P107-FT-DEV-TAIL-01** in [testing-plan-107.md](testing-plan-107.md): no lane ran.

**Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** (the older dated notes):
  **Plan 97 (call 1, [D134](audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** out of plan 97: a filming job for the maintainer's PC and camera settings, not a helper's. Stays open. **Plan 105 (lane DF): not refilmed (weekly budget); stays open.**

**Headline first: every answer opens with one line that stands alone** (the older dated notes):
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`):** two questions opened with one short sentence that carries the point (PASS); the ending question's opening names the final boss and an outcome (UNCLEAR: the question asked for it); no pictures (`workshop:test-evidence/plan106-P105-HEADLINE-01.json`). An ending question's whole answer now sits inside one spoiler cover ([D143](audit/maintainer-decisions-locked.md#d143--locked-2026-11-17-raised-2026-11-17--plan-106-plan-105s-wrap-up-the-eight-calls) addendum, `2eef601e2`; row **P106-ENDING-COVER-01**).

**If only the screen side reloads, the last answer's note offer can show again** (the older dated notes):
  **Fixed 2026-10-14 (plan 93, `0e619d7c`):** a kept or dismissed offer is remembered across a screen-only reload. Owes row **P93-B6-NOTE-OFFER** on the Deck; proven by its tests only so far (the rig cannot reload only the screen side; a possible route is reloading only Steam's Quick Access page, not run).

**Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** (the older dated notes):
  **Fixed 2026-10-18 (plan 96 F25, commits `098e8a08`, `a978d095`, `0fd1818b`, `a29f9eb0`):** the Developer tab's rows got the Settings side gap, About's long link wraps, the Ask pill takes its content's width (measured: `workshop:test-evidence/plan96-P96-F25-ASK-PILL.json`, content 56 px in 51), and the look check skips full-bleed rows and the chat's own rows. Owes **QA-LOOK-01** on the new build, on every tab.

**The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block A2b, build `07d48537d`): Remove PASSED** (the row dims to 0.45 within 23 ms of the press and is gone at 56 ms; the count fell by one; both test notes removed through the sheet). **UNCLEAR:** Keep reading "Saving…" and the switch flipping at the press (the press could not be stamped). Still owed (`workshop:test-evidence/plan107-CANCEL1118-NOTES.json`).

**Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`, the Deck's own screen): measured, not a strict pass.** Two tries: the words already written stayed (232 and 561 characters) and the "Stopped - partial answer kept." notice came with the Stop button gone in one frame, 413 ms and 360 ms after the stopwatch started. The press itself could not be stamped, so those are upper bounds, not a pass of the one-second part (`workshop:test-evidence/plan107-P107-A3-STOP-STALL-01.json`).

**The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** (the older dated notes):
  **Fixed 2026-11-17 (plan 105 lane D3, commits `646ae39b4` to `66dc60bfe`):** the first-time setup is one screen with a checklist of the downloads, and its totals are put right (about 6.9 GB in all, counting Ollama and the voice engine). Owes row **P105-FIRST-RUN-STEPS-01** (landed 2026-11-17; the box half passed on the Deck in block D3a, the maintainer's own run is owed).

**In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** (the older dated notes):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`, the Deck's own screen): the walk passed.** After A on the chip the ring sat on the close x; two Lefts reached the field (the greyed Pull took the ring on the way), the third Left held, Right twice came back to the x, A on the field brought Steam's keyboard and nothing downloaded, B closed the keyboard and the second B closed only the row. **Failed:** Up or Down out of the field and back lands on the close x, not the field (filed in Bugs). **Could not run:** the typed-name and slash-name halves (the rig cannot type into that field). Row **P107-P1-TYPED-NAME-01** stays open for those (`workshop:test-evidence/plan107-P107-P1-TYPED-NAME-01.json`).

**A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** (the older dated notes):
  **Deck 2026-11-17 (block W1c):** turning Internet downloads off in the middle of a run ended it in under about 3 s with nothing left (`workshop:test-evidence/plan106-P106-OLLAMA-CANCEL-01.json`, row **P106-OLLAMA-CANCEL-01**). **Tests only:** a failed Cancel putting the button back (not made to happen on the Deck), the parental lock stopping a download, a stopped library download leaving no half file and the speech model download hearing a stop.

**On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** (the older dated notes):
  **Fixed 2026-11-09:** the box has a fixed height; its title and site lines stay put, and Down and Up scroll the rest with a "More below" line. Proven by its tests' arithmetic (fits at Normal and at Large text). Owes **P103-STARTER-BOX-01** on the maintainer's checks page (needs a fresh install). **Deck 2026-11-20 (plan 107 block A1b): COULD NOT RUN:** the "Install the starter set" button is not drawn on a Deck that has its models (`workshop:test-evidence/plan107-P103-STARTER-BOX-01.json`). Open point for you: the paragraph explaining "Turn on and download" sits last, hidden until Down.

**A faded ghost of the tab bar is left drawn over the chip row after touching the screen** (the older dated notes):
  **Still owed: the maintainer's touch check** (**TAB-BAR-GHOST-01**); the rig cannot touch the screen, so the pop-up route is all the Deck run could show. The maintainer's call of 2026-10-18, the plan 96 hand check and the older notes: [roadmap-details.md](archive/roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22); scoping note [plan96-scope-ghost-tab-bar.md](../../bonsAI-workshop/audit/plan96-scope-ghost-tab-bar.md).

**Developer option: sections open and close by themselves as the D-pad walks through them** (the older dated notes):
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`): five landings PASS**, within 0.4 px on every one of 91 to 92 frames; the 4 px settle on Reply style was not seen (`workshop:test-evidence/plan106-P105-SECTIONS-AUTO-01.json`). **Still owed:** a section opening above the ring with the tab scrolled to its end (could not run; **not produced in three more rounds on 2026-11-20, plan 107 block B1: the page was never at its end, so it goes to the maintainer's yes-or-no list**, `workshop:test-evidence/plan107-P106-SECTIONS-ABOVE-RING-01.json`); row **P105-SECTIONS-AUTO-01**.

**First-time setup: bring back the starter set and make it simpler** (the older dated notes):
  **Built 2026-11-17:** one first screen with a checklist of five downloads (sizes, sites, tick boxes), the real Internet downloads switch, OK grey until the switch is on and saved, "Use the AI on my PC" and "Not now"; the totals are put right (about 6.9 GB in all); what was left out stays out later; the run shows on the empty chat as a card with Stop; the first mic press offers its downloads. **Deck 2026-11-17 (block D3a, build `94a561bbf`): the box half PASSED on the Deck's own screen** (the box fits the screen, the ring starts on "Not now", grey OK starts nothing and moves the ring to the switch, no line wraps; `workshop:test-evidence/plan105-P105-FIRST-RUN-STEPS-01.json`; after that run the header read "New chat" until the test chat was picked again, and block D3b's put-back check found the maintainer's chat open). **Still owed:** the full flow by the maintainer's hands. **Not run this plan:** the stand-in block S2 (Decky's panel crashes on this PC until Steam is restarted). Row **P105-FIRST-RUN-STEPS-01**.
**Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** (the older dated note):
  Deck 2026-11-19 (build `bf446f1bc`): a Cancel part way through a download ended the card in 382 ms (`workshop:test-evidence/cancel1118-PULL-MID.json`). **Row CANCEL1118-PULL-EARLY COULD NOT RUN** (`workshop:test-evidence/cancel1118-PULL-EARLY.json`): the rig cannot get the ring onto Cancel in the download's first second (megabytes show about 1.4 s after the card), so that case is proven by tests only and stays owed, by hand if ever. Steps in `workshop:planning/assets/cancel1118-runbook-A.md`.

**Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** (the older dated note):
  **Deck 2026-11-20 (plan 107 block B1, build `07d48537d`): half passed.** The header stayed "New chat", the ring stayed on the chat's name and a healthy chat opened afterwards. But the toast's second line read "You are back in the chat you were in." instead of "You are still on a new chat.": the driver reached "New chat" with the + icon (an unsaved new chat), not with LT past the newest chat, which is the spot the fix covers. **Still owed:** run it again by the LT route (`workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01.json`; the + case is filed in Bugs).

**After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** (the older dated note):
  **Deck 2026-11-20 (plan 107 block C1b, build `07d48537d`):** the done-line half read "✓ Library ready." with one tick (not two), also after closing and reopening Quick Access, but that line was already on screen before the download, so it proves the end state and not a fresh write. The same-frame half is UNCLEAR: Quick Access is not drawn while the Remove box is up, so the recorder never saw the line (`workshop:test-evidence/plan107-P107-D2-LIBRARY-REMOVE-01.json`). Still owed.

**On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens, and afterwards the ring is on the tab strip** (the older notes):
  Seen with the "Turn on internet downloads?" box, the AI models box and the notes sheet. After the box closes, Quick Access has to be opened again and the ring starts on the tab strip, not on the control that opened the box, so "the ring is back on Update after B" could not be observed. Not yet known whether this is Steam's own behaviour on the small screen. Evidence `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01.json`; handovers `workshop:planning/assets/107-handover-A1b.md` and `107-handover-A2.md`.
  **Also seen 2026-11-20 (plan 107 block C1b):** with the "Remove knowledge base?" box and with the AI models box after a pull; it made the "Removing the library…" line impossible to catch.

## Plan 108 notes moved from the roadmap (2026-11-23)

Moved word for word by the plan 108 bookkeeper (round 1 close), to make room in the roadmap. Each block names the entry it stood in; the entry keeps a shorter note and a link here. Nothing deleted.

**A question asked while a heavy game runs can use all the Deck's memory and freeze it (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block Z, the OUTSIDE screen live, build `34dfb8d91fac`, God of War running):** the warning showed (about 3,871 MB free, about 5,872 MB needed) and the ring part PASSES (one Down then one Up reaches "Ask anyway"; Down from the warning's words reaches it). **The press, MEASURED:** the AI loaded, free memory fell to 1,323 MB with about 6,600 MB of swap in use, and after 180.2 seconds the plugin showed "Ollama did not finish within 180 seconds for model gemma4:e2b-it-qat." No answer; the Deck did not freeze; the game was closed afterwards. **An open call for the maintainer:** is a three-minute wait ending in a failure acceptable, and should the warning say an answer is unlikely; it needs a drawing first. **Still owed:** the Deck's own screen half of "Ask anyway" (`workshop:test-evidence/plan107-P107-ASK-ANYWAY-HEAVY-01.json`, `workshop:test-evidence/plan107-P107-ASK-ANYWAY-HEAVY-01-press.json`).

**The box before the first downloads (the Deck note of 2026-11-20, as it stood):**
  **Fixed 2026-11-09 (plan 103 lane F2).** **Plan 107 lane N1 (2026-11-20, `a1f0e8534`) shortened the box to 59 to 95 words in its four forms, nothing to scroll: "More below" no longer shows.** **Deck 2026-11-20 (plan 107 block W1, the Deck's own screen, build `e7478cc84df3`), the downloads-off form ("Turn on internet downloads?"):** it fits (124 to 410 inside 40 to 492), nothing scrolls, all six sites are named and Cancel installs nothing; its body is 102 words, above the 95 the step list expected (N1's pick said about 80): a point for the maintainer, not a new bug (`workshop:test-evidence/plan107-P103-STARTER-BOX-01-try2.json`). **Still owed:** the downloads-on form ("Also install the starter models?") and the ring's return after Cancel; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Full note](roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

**The voice engine's Reinstall (the Deck note of 2026-11-20, as it stood):**
  Owes row **P107-R1-REINSTALL-01** in [testing-plan-107.md](testing-plan-107.md), the size line only. **Deck 2026-11-20 (plan 107 block C2b, build `606388d72`): both halves PASS** (about 91 s; a Cancel while building left a state Install recovered from). **Size line UNCLEAR:** the 500 MB build image was already on the Deck; it needs a Deck with no build image (the wipe keeps podman's images). **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed (the line under the button says so) (`workshop:test-evidence/plan107-P107-R1-REINSTALL-01.json`).

**Show details strip (the Deck note of 2026-11-09, as it stood):**
  The strip and the chip grid now have their own D-pad stops, and a chip-to-chip step moves the ring while the page lacks focus. **Deck 2026-11-09 (plan 103 block D0b, old build, 15 tries):** the strip was reached by one Down when the newest answer had no notes line above it; with one, the first Down landed on the notes line and the second on the strip. The page never lost focus, so the strip was always reachable and the sighting's "cannot be reached" did not happen (`workshop:test-evidence/plan103-P103-M-DETAILS-STRIP.json`).

**After you stop an answer, leave and come back (the Deck note of 2026-11-20, as it stood):**
  **Deck 2026-11-20 (plan 107 block B2, build `794f77093`): passed by the session's reading, the driver's note kept.** After stop, leave and return, nothing was drawn under the answer; twelve Downs reached a visible chip, the question box and Ask, never Retry, never the hidden Show details copy; the control passes. **The driver wrote UNCLEAR** because one landing inside the answer (after the page scrolled) sat 70 px above the one before; **the session reads that as the normal order inside an answer.** Evidence `workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`.
