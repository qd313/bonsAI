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
- [Roadmap entry notes moved out 2026-12-20 (plan 112 step 2, third pass)](#roadmap-entry-notes-moved-out-2026-12-20-plan-112-step-2-third-pass)
  - [After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box (plan 112, third pass)](#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box-plan-112-third-pass)
  - [Some back-end tests failed once for reasons that are not bugs in the plugin (plan 112, third pass)](#some-back-end-tests-failed-once-for-reasons-that-are-not-bugs-in-the-plugin-plan-112-third-pass)
  - [A notice after a Steam screenshot: "Ask about this screenshot" (plan 112, third pass)](#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-plan-112-third-pass)
  - [Auto mode: bonsAI picks the mode and the model for you (plan 112, third pass)](#auto-mode-bonsai-picks-the-mode-and-the-model-for-you-plan-112-third-pass)
  - [On the About tab, the "Follow system" dropdown is drawn white among dark controls (plan 112, third pass)](#on-the-about-tab-the-follow-system-dropdown-is-drawn-white-among-dark-controls-plan-112-third-pass)
  - [On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first (plan 112, third pass)](#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away-with-a-long-session-list-the-ring-walks-all-of-it-first-plan-112-third-pass)
  - [Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch (plan 112, third pass)](#code-nothing-uses-a-colour-function-one-focus-name-two-leftover-props-unused-imports-and-an-old-branch-plan-112-third-pass)
  - [A spoiler-chance rating for the chat's own summary (plan 112, third pass)](#a-spoiler-chance-rating-for-the-chats-own-summary-plan-112-third-pass)
  - [Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second (plan 112, third pass)](#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second-plan-112-third-pass)
  - [A question asked while a heavy game runs can use all the Deck's memory and freeze it (plan 112, third pass)](#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-plan-112-third-pass)
  - [The memory bar shows what is using the memory (plan 112, third pass)](#the-memory-bar-shows-what-is-using-the-memory-plan-112-third-pass)
  - [A Strategy answer can show "No response text." although the log says the model wrote text (plan 112, third pass)](#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-plan-112-third-pass)
  - [While an answer is being written, the page jitters and flickers as it scrolls (plan 112, third pass)](#while-an-answer-is-being-written-the-page-jitters-and-flickers-as-it-scrolls-plan-112-third-pass)
  - [Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all (plan 112, third pass)](#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all-plan-112-third-pass)
  - [On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns (plan 112, third pass)](#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns-plan-112-third-pass)
  - [In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel (plan 112, third pass)](#in-every-are-you-sure-box-the-ring-starts-for-a-moment-on-the-button-that-wipes-before-it-moves-to-cancel-plan-112-third-pass)
  - [SteamOS Share path: the screenshot you just took is offered by the question box (plan 112, third pass)](#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box-plan-112-third-pass)
  - [The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine) (plan 112, third pass)](#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine-plan-112-third-pass)
  - [Smoother D-pad scrolling: the page slides to its new place instead of jumping (plan 112, third pass)](#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping-plan-112-third-pass)
  - [After a question sent with Enter, the first Down reaches Stop (plan 112, third pass)](#after-a-question-sent-with-enter-the-first-down-reaches-stop-plan-112-third-pass)
  - [On Search, Permissions and About, the D-pad could not reach the download bar's Cancel (plan 112, third pass)](#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel-plan-112-third-pass)
  - [Developer option: sections open and close by themselves as the D-pad walks through them (plan 112, third pass)](#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-plan-112-third-pass)
  - [In Browse models, "Type a model name by hand": the D-pad cannot reach the text field (plan 112, third pass)](#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field-plan-112-third-pass)
- [Entry notes moved out of the parked-work file 2026-12-20 (plan 112 step 2, third pass)](#entry-notes-moved-out-of-the-parked-work-file-2026-12-20-plan-112-step-2-third-pass)
  - [KB visual maps (your screenshot, marked) (plan 112, third pass)](#kb-visual-maps-your-screenshot-marked-plan-112-third-pass)
  - [The licence file says nothing about the game characters or what is downloaded later (plan 112, third pass)](#the-licence-file-says-nothing-about-the-game-characters-or-what-is-downloaded-later-plan-112-third-pass)
  - [The changelog says nothing about the old chip and answer animation settings (plan 112, third pass)](#the-changelog-says-nothing-about-the-old-chip-and-answer-animation-settings-plan-112-third-pass)
  - [KB download Cancel, the Deck check (plan 112, third pass)](#kb-download-cancel-the-deck-check-plan-112-third-pass)
  - [The characters document does not cover the small character pictures (plan 112, third pass)](#the-characters-document-does-not-cover-the-small-character-pictures-plan-112-third-pass)
  - [Search packs imported in versions 0.4.6 to 0.4.9 can no longer be removed (plan 112, third pass)](#search-packs-imported-in-versions-046-to-049-can-no-longer-be-removed-plan-112-third-pass)
  - [Web permission (plan 112, third pass)](#web-permission-plan-112-third-pass)
  - [Possible faults the new D-pad tests point at, none seen (plan 113)](#possible-faults-the-new-d-pad-tests-point-at-none-seen-plan-113)
- [Change bonsAI's own settings by asking (filed 2026-12-24)](#change-bonsais-own-settings-by-asking-filed-2026-12-24)
- [On Hades, story detail shows as plain text while an answer is being written (moved by plan 114, sweep 6)](#on-hades-story-detail-shows-as-plain-text-while-an-answer-is-being-written-moved-by-plan-114-sweep-6)
- [While a game runs, suggested questions name late bosses and areas (moved by plan 114, sweep 6)](#while-a-game-runs-suggested-questions-name-late-bosses-and-areas-moved-by-plan-114-sweep-6)
- [Asked in the same chat, the small AI gives an older answer again (moved by plan 117)](#asked-in-the-same-chat-the-small-ai-gives-an-older-answer-again-moved-by-plan-117)
- [One control for answers (entry as it stood before plan 117 third sweep)](#one-control-for-answers-entry-as-it-stood-before-plan-117-third-sweep)
- [The word "Tier" still shows where a player reads it (entry as it stood before plan 117 third sweep)](#the-word-tier-still-shows-where-a-player-reads-it-entry-as-it-stood-before-plan-117-third-sweep)
- [Verify entries as they stood on 27 December 2026 (plan 118)](#verify-entries-as-they-stood-on-27-december-2026-plan-118)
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

## Roadmap entry notes moved out 2026-12-20 (plan 112 step 2, third pass)

Moved by the bookkeeper to make room in the roadmap. Each block is the whole body of the entry named, word for word as it stood below the entry's title line. The entry keeps its title line, its first sentences and a link here. Nothing reworded.

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box (plan 112, third pass)

Entry: **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box**

Down from a stopped answer now goes on to the chips and the question box, never back up to Retry; the three small gaps that followed (Up from the chips, Down from Copy, Left from Copy on a warning) were fixed and passed on the Deck 2026-12-02 (plan 109 lane FA, row P109-FA-STOPPED-GAPS-01, `workshop:test-evidence/plan109-P109-FA-STOPPED-GAPS-01.json`). Row **P107-FL-STOPPED-DOWN-01** in [the plan 107 test list](testing-plan-107.md): passed on the Deck 2026-11-20 by the session's reading, with the driver's "unclear" note kept. [Long notes](roadmap-details-2.md#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box).

[Dated notes](roadmap-details-3.md#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box). **Deck 2026-12-16 (block V1, build `ca27b38b6218`): round 3 once more, no loop, UNCLEAR:** Down reached the question box in 7 presses, never on Retry, and the "Stopped - partial answer kept." line sat above the answer. "Answer part 1" is 375 points, taller than the pane, so it showed 67 and 79 percent on two landings and took two presses; a clean reading cannot be had for a part taller than the pane, and the file leaves it to the owner (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-v1.json`). **Still owed:** a clean round 3 reading. The session's list counts six passes, the files count five passes and one unclear. On the checks page for your yes or no (2026-12-16). **Deck 2026-12-01 (plan 109 block A2): UNCLEAR overall** (five of six rounds passed; [long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

### Some back-end tests failed once for reasons that are not bugs in the plugin (plan 112, third pass)

Entry: **Some back-end tests failed once for reasons that are not bugs in the plugin**

**2026-12-22:** (1) is fixed (`d30d46f83`) and so is (4) (`6bbdfc8da`). Still open: (2), (3), (5) and (6).

(1) In `FreshScreenshotChip.ownCapture.test.tsx` ("a press between two tries stops the move") the test really waits 120 ms (line 200) and failed once on a busy PC: use the test's own clock. (2) A settings-file test (the retired Steam key in `test_settings_service`, and `test_delete_model_cleans_routing_orders`, which runs through `tests/plugin_settings_file_harness.py`) failed once on Windows with "Access is denied" while `settings.json.tmp` was renamed under load (`settings_service.py`, lines 551 to 556 and 599 to 604). (3) `test_ollama_ask_service.py` and `test_ollama_memory_guard.py`, run as a pair, give two errors about a missing Decky setting; each passes alone and the whole set passes. (4) `MainTabChatTranscript.coveredEndingChoice.test.tsx` fails in some shuffled orders. (5) `test_ollama_deaf_steps_cancel.py`, "a stop during the systemd wake up ends the run as cancelled": wants the run to end within 2.5 seconds of real time (line 125) and took 3.0 on a busy PC, with two full checks running side by side (2026-12-20 05:36). Fix: a stand-in clock, or compare with the wait it must cut short. (6) `test_voice_engine_hardening.py`, "a real folder this user owns is put back as before": `old_engine()` runs twice in the one test (once for `before`, once inside `crash_with_the_old_engine_aside`), and each run writes the time to the second into the engine's record. When the clock ticks over in between, the two differ (05:42:56 against 05:42:57). Fix: take `before` from the one engine that is really set aside, or hold the clock still.

### A notice after a Steam screenshot: "Ask about this screenshot" (plan 112, third pass)

Entry: **A notice after a Steam screenshot: "Ask about this screenshot"**

With the switch on, a new picture in Steam's screenshot folder brings one bonsAI notice (the bonsAI logo, "Ask about this screenshot") about 2 seconds later; three pictures at once give one notice; none shows with the panel open (the offer shows by the question box), with the switch off, or with "Read game & screenshot context" off. A tap opens Decky's list; A on bonsAI's row opens bonsAI with the picture already attached (your pick e1-A, [D147](audit/maintainer-decisions-locked.md)). Rows NOTICE-01, NOTICE-02, BURST-01, OPEN-01, TAP-01, OFF-01, PERM-01, COST-01 and WIPE-01 passed, and OWN-01's first half ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). A picture whose file name was already offered is not offered again.

**Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). The second half of **P110D-OWN-01** rests on row P111-SO-OWN-SHOT-01, which passed on 2026-12-16 (the session's reading). Rows in [testing-plan-110.md](testing-plan-110.md); [plan](planning/110d-notice-after-a-steam-screenshot.md).

**The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? The notice's own plan reads it as three: a job that runs all day, the first message pushed from it, and a change to how the Kids lock reaches it.

### Auto mode: bonsAI picks the mode and the model for you (plan 112, third pass)

Entry: **Auto mode: bonsAI picks the mode and the model for you**

Auto is the first line of the mode menu. A question asked as Auto runs in Speed, Strategy or Expert, picked from its words in about 2 ms, and a mode picked by hand always wins. Show details names the pick and why; Strategy's checklist and choice buttons follow each answer's own mode; a short follow-up keeps the last answer's mode. When memory is short the plugin shows today's warning. Passed on the Deck 2026-12-11 (blocks 5 to 7) and on this PC; the row-by-row list is in [the long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0).

[Dated notes](roadmap-details-3.md#auto-mode-bonsai-picks-the-mode-and-the-model-for-you). **Still owed:** your hand checks P110B-HAND-01 and P110B-TOUCH-01 (the Auto line). The older hidden Strategy list is fixed and passed (see Done). Rows P110B-* in [testing-plan-110.md](testing-plan-110.md); the known misses and what version one leaves out: [long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3).

[Full notes and the starting ideas](roadmap-details.md#auto-mode-bonsai-picks-the-mode-and-the-model-for-you) · [the direction set 2026-11-24](roadmap-details.md#the-direction-the-maintainer-set-2026-11-24): fourth mode or separate setting is settled (a fourth line, call b1); models and modes come apart if it works.

### On the About tab, the "Follow system" dropdown is drawn white among dark controls (plan 112, third pass)

Entry: **On the About tab, the "Follow system" dropdown is drawn white among dark controls**

Measured on the Deck 2026-12-14: the white fill is Steam's own look for a button with the ring on it, not bonsAI's code (`workshop:test-evidence/plan111-P111-M9-ABOUT-DROPDOWN-PAINT.json`). Your pick (board 10, tab 6, A): dark like the controls around it, with the ring drawn outside the edge like the link buttons'. It overrides Steam's colour on Steam's own control, so a Steam update can undo it. **Owed:** two Deck pictures, ring on and off, row **P111-LK-DROPDOWN-01**, and the look check **QA-LOOK-01** in [testing-manual.md](testing-manual.md). **Deck 2026-12-15:** ring on, the dropdown is dark with the line whole (pass); with the list open the button could not be read, and after B the ring went to the tab strip, not back to the dropdown (both unclear); on the outside screen with the new Steam, 2026-12-19, the open list is dark with light words, readable, and after B the ring again lands on the tab strip (the same as 2026-12-15, so not new; `workshop:test-evidence/plan111-O-NEW-STEAM-MENUS-O2.json`); your eye is the last word on the look ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). [Dated notes](roadmap-details-3.md#on-the-about-tab-the-follow-system-dropdown-is-drawn-white-among-dark-controls).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first (plan 112, third pass)

Entry: **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first**

The Session box now lists the newest five questions and a line "Show all 25"; A on it shows every question with the ring on the first one that was hidden. The note between "Hide details" and the chips stays a stop (D148, board 10, tab 1: Today; nothing built for it). Before: about 29 Downs for a 25-row list (`workshop:test-evidence/plan110-P110B-PICK-01-b5.json`). **Deck 2026-12-15:** the list itself passes; the seven-press line could not hold, because a chat that has summed itself up has a "What the AI remembers" card that takes 6 presses first, and whether that stop is wanted is the maintainer's call ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3); `workshop:test-evidence/plan111-P111-SD-SESSION-LIST-01.json`). Owes row **P111-SD-SESSION-LIST-01** (the Deck): fewer than 29 presses from the Session chip to the question box. Earlier notes: [Long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1). [Dated notes](roadmap-details-3.md#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away-with-a-long-session-list-the-ring-walks-all-of-it-first). On the checks page for your yes or no (2026-12-16).

### Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch (plan 112, third pass)

Entry: **Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch**

`tierBackground` (`contextChipsFromSnapshot.ts`, line 122) is called only by its own test. The focus name `session-context-strip` is taken in `liveTurnFocusGraph.ts` (line 553) but nothing registers it, so that Steam hand-over never runs. `onApplyTier2MultimodalPolicy` is handed to the where-the-AI-runs section, which never reads it. `onMoveDownFromRemove` (`KnowledgeBaseSection.tsx`, line 209) says itself it is unused. Unused imports in `main.py` (`base64`, `Tuple` and six more) and `game_ai_request.py`. The `DECKY_SANDBOX_ROOT` branch in `power/tdp_service.py` (line 32) is used only by `tests/test_tdp_service.py`. The style rule `.bonsai-save-chat-desktop-row` (`src/styles/sections/section-6.ts`, line 493) is drawn by nothing any more; two tests check that it is absent (`MainTabChatTranscript.turnHeaders.test.tsx`). `DeckFocusSlider.tsx` keeps the props `thumbFocusedExternal` and `thumbEditingExternal` (lines 258 and 259) and header words about a focus "bridge" above the slider; no caller passes the props (searched 2026-12-20), so check the header against how the sliders are wired now. Fix: remove each, then run all gates.

### A spoiler-chance rating for the chat's own summary (plan 112, third pass)

Entry: **A spoiler-chance rating for the chat's own summary**

After a chat sums itself up, the card says "Summary's spoiler chance: low", "medium" or "high", coloured by level, with one short reason at medium and high. It sits at the foot of the card's scrolling text. Older summaries show nothing until summed up again. On this PC's copy of the Deck's AI (36 summaries) no summary that held a spoiler was rated low, no clean chat was rated medium or high, and nothing hidden reached a summary (`workshop:test-evidence/plan108c-P108C-RULE-01.json` and `plan108c-P108C-HIDDEN-00.json`).

Older chats and the dropped AI warning: [long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3).

[Dated notes](roadmap-details-3.md#a-spoiler-chance-rating-for-the-chats-own-summary). **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. Rows in [testing-plan-108c.md](testing-plan-108c.md); the Deck block is [108c-runbook-block-C.md](planning/assets/108c-runbook-block-C.md).

[Detail](archive/roadmap-completed.md#the-chat-sums-itself-up-instead-of-being-cleared-closed-2026-09-26).

### Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second (plan 112, third pass)

Entry: **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second**

Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. **Filmed 2026-12-15 (plan 111 block R), not yet in place:** clips 01, 03, 05, 07, 08 and 10 at full quality, one take each; 02 and 06 without the finished answer, 09 without the plus; 04 (no cover drawn) and the Reduce Motion film not made. The old clips stay (`workshop:test-evidence/plan111-P111-R-CLIP-01-ask-about-your-game.json` and its siblings 02 to 10, `workshop:test-evidence/plan111-P111-R-REDUCE-MOTION-FILM.json`). Every film shows the test chat's name "Say hello in one sho..."; 08 shows the maintainer's Steam picture and profile name, and 07 word chips from their questions. Still owed: the missing films, and the maintainer's yes to replace the old clips. [Long notes](roadmap-details-2.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second).

### A question asked while a heavy game runs can use all the Deck's memory and freeze it (plan 112, third pass)

Entry: **A question asked while a heavy game runs can use all the Deck's memory and freeze it**

With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). **The open call is answered (board 8, tab 7, 2026-12-01, "Today"): the three-minute wait is accepted as it is.** **Lane G7 is not built (the pick was Today).** **Deck 2026-12-16 (plan 111 block H, build `4e0f28664942`, God of War at its title menu; measured, not a pass line):** the warning read "Too big by 2.8 GB: needs 4.0, room for 1.2." and one A on "Ask anyway" gave an answer in 63.6 seconds with no freeze. [Dated notes](roadmap-details-3.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it). The entry stays: one game, one run, and this is still not proof the freeze is fixed. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it).

### The memory bar shows what is using the memory (plan 112, third pass)

Entry: **The memory bar shows what is using the memory**

The Ollama tab's bar now reads "Memory: X of Y GB in use" and splits the Deck's memory into bonsAI's AI, everything else and free. The game is counted in "Everything else" (your answer to c7, [D147](audit/maintainer-decisions-locked.md)). A on the bar frees the AI. Rows in [testing-plan-110.md](testing-plan-110.md): BAR-01, BAR-02, BAR-03, BAR-OFF-01 and COST-01 passed (`workshop:test-evidence/plan110-P110C-BAR-01-b8.json` and its siblings); FREE-01 passed in part, then in full 2026-12-15 ("Freeing memory…" 25.6 ms after the press, the AI's part empty by about 2 seconds, 3,422 MB freed; `workshop:test-evidence/plan111-P110C-FREE-01.json`).

[Dated notes](roadmap-details-3.md#the-memory-bar-shows-what-is-using-the-memory). **Still owed:** P110C-HAND-01 (your hands: a finger tap, an evening of play). The room bar inside the low-memory warning is its own entry below.

[Full note](roadmap-details.md#the-memory-bar-shows-what-is-using-the-memory)

### A Strategy answer can show "No response text." although the log says the model wrote text (plan 112, third pass)

Entry: **A Strategy answer can show "No response text." although the log says the model wrote text**

Two shapes ended in "No response text." although the AI wrote text: a choice block that does not parse, and a status mark that is never closed or is broken (the sentences after it were thrown away). Now the answer keeps its sentences, the status words go with their broken mark, and a broken opener no longer shows raw while the answer streams. A log line "answer shape" records any answer that still ends empty. **Row P111-NR-NO-RESPONSE-TEXT-01 cannot be produced by hand:** the log line is watched in every later block. **Left:** the two cases that need new words were picked 2026-12-15 (D150, board 11, tab 6; entry in Bugs, lane NW); the streaming half is its own entry in Bugs. A broken status mark on the same line as a cover no longer uncovers its words (`e82ef836c`, `837de6a01`; see the Stop entry in Done). Before: [Long notes](roadmap-details-2.md#a-strategy-answer-can-show-no-response-text-although-the-model-wrote-text).

### While an answer is being written, the page jitters and flickers as it scrolls (plan 112, third pass)

Entry: **While an answer is being written, the page jitters and flickers as it scrolls**

The page now follows a writing answer line by line instead of in hops every 0.4 seconds, and no longer pulls back when the answer gets shorter for a moment. On the Deck 2026-12-11 (build `928f0c438`), over 150 samples in 15 seconds the page never stepped back, and the longest pause between steps was about 0.43 seconds (row **P110-JITTER-AFTER**, `workshop:test-evidence/plan110-P110-JITTER-AFTER.json`). **Block 5 (no game):** 0 step-backs in 31 steps ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). **Still owed: your eyes on the film.** It also shows two jumps outside the writing: the page goes back 615 px when you press Enter, and settles 360 px up when the answer ends. Related: the finish-of-answer flicker fixed in plan 93 ([closed entry](archive/roadmap-bugs-fixed.md#when-an-answer-finishes-streaming-the-screen-flickers-and-then-jumps-to-the-end-closed-2026-10-14)).

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all (plan 112, third pass)

Entry: **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all**

Now a watcher ends a download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel; two slow steps are left uninterrupted on purpose. A Cancel part way and an early Cancel both passed on the Deck. **Deck 2026-12-15 (plan 111 block 1Ab): row CANCEL1118-PULL-EARLY could not run, a third night** (the plugin restarts a frozen Ollama after about 17 seconds, so the waiting steps cannot be stretched; `workshop:test-evidence/plan111-CANCEL1118-PULL-EARLY-1Ab.json`). It is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). [Dated notes](roadmap-details-3.md#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all). [Long notes](roadmap-details-2.md#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all).

### On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns (plan 112, third pass)

Entry: **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns**

On some page turns the page goes 8 points too far and eases back within 52 ms; with the slide on nobody sees it, with the slide off a 52-ms settle. The cause and evidence: [long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3).

**A narrow fix is known, and lane DR is not built.** The second opinion advised not to build it. **The maintainer's call:** watch that page turn with Reduce Motion on, then park the entry or keep it open. The test numbers for the fix are in the long notes and in row **P109-DR-DEV-DRIFT-01** ([testing-plan-109.md](testing-plan-109.md)). **D148 call 3 holds: parked; plan 111 films one page turn with Reduce Motion on first.** Earlier notes: [Long notes](roadmap-details-2.md#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns).

### In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel (plan 112, third pass)

Entry: **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel**

Nothing was cleared or deleted in any run: three fast As 80 and 100 ms apart, and A held for 2 seconds, on "Clear cache..." and on "Delete chat" of an own empty chat (`workshop:test-evidence/plan111-P111-CONFIRM-GAP-s4.json`). **The file says FAIL** against the step list's line "the box stays open": the second fast A lands on Cancel, which reacts at once by the maintainer's rule, so the line was wrong. [Dated notes](roadmap-details-3.md#in-every-are-you-sure-box-the-ring-starts-for-a-moment-on-the-button-that-wipes-before-it-moves-to-cancel). **Still owed:** no press was shown landing inside the half second, and the rig cannot make one. It is on the maintainer's yes-or-no list ([testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no)). Row **P111-CONFIRM-GAP**. [Earlier detail](archive/roadmap-bugs-fixed.md#sweep-k6-closes)

### SteamOS Share path: the screenshot you just took is offered by the question box (plan 112, third pass)

Entry: **SteamOS Share path: the screenshot you just took is offered by the question box**

Right after you take a screenshot, bonsAI offers it in the row above the question box, in the suggestion chips' place: Up, then A attaches it. The offer stays for two minutes, shows only with "Read game & screenshot context" on, and is not offered twice. bonsAI's own screenshot is offered the same way. Passed on the Deck 2026-11-29 and 2026-11-30 ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). [Dated notes](roadmap-details-3.md#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box). **Still owed:** your hand checks P108F-HAND-01 and P108F-KIDS-01. Picker speed was fast, so lane B (small copies for the picker) is kept on branch refactor/p108f-b, not landed. Rows in [testing-plan-108f.md](testing-plan-108f.md) · [Plan](planning/108f-steamos-share-path.md) section 10.

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine) (plan 112, third pass)

Entry: **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)**

The popup now gives the real totals. The whole first-time setup passed on the Deck 2026-11-20; row **P105-FIRST-RUN-STEPS-01** passed again on 2026-12-02 (plan 109 block W2) and keeps only the second language owed. [Dated notes](roadmap-details-3.md#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine). **Still owed:** the second language. It has not been made: reading the code shows no translated words for this popup, and the Deck's language was never switched (`workshop:test-evidence/plan111-P111-W25-SECOND-LANGUAGE.json`). On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine).

### Smoother D-pad scrolling: the page slides to its new place instead of jumping (plan 112, third pass)

Entry: **Smoother D-pad scrolling: the page slides to its new place instead of jumping**

Reported 2026-10-13. On the six plain tabs a D-pad page turn is now drawn as a short hop and then a 180 ms slide (the maintainer's pick B, call a2); the page ends in the same place at the same press. It is held while a game runs and with Reduce Motion on. Passed on the Deck: rows **P108A-GLIDE-01** to **-05** ([testing-plan-108a.md](testing-plan-108a.md)). **Still owed: the maintainer's two hand checks, P108A-EYE-01 and P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)); the look check's outside-screen half passed 2026-12-19 on all six tabs (row QA-LOOK-01). [Round report](planning/108a-smoother-dpad-scrolling.md#10-round-report-2026-11-27-what-was-built-what-the-deck-showed-and-how-it-was-done).

[Dated notes](roadmap-details-3.md#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping).

**2026-12-24:** the glide is accepted from a film (the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026; P108A-EYE-01 closed). Only P108A-REDUCED-01 is still owed.

### After a question sent with Enter, the first Down reaches Stop (plan 112, third pass)

Entry: **After a question sent with Enter, the first Down reaches Stop**

A question sent with Enter now leaves the ring on the question box, as the Ask button does, so one Down reaches "Stop generation". On the Deck 2026-12-11 (build `928f0c438`) 3 of 3 Enter tries passed and the Ask-button control too (row **P110E-BG3-ENTER-RING-01**, `workshop:test-evidence/plan110-P110E-BG3-ENTER-RING-01.json`). The first read came 1 to 2 seconds after Enter, and when the answer ended the ring moved to the Voice input button. Before the fix the first Down stayed on the box (`workshop:test-evidence/plan110-P110-BG3-SEEN.json`).

**Still owed:** **P110E-BG3-HAND-01**, the maintainer's check: type a question with Steam's own keyboard, press its Enter; the keyboard closes and one Down reaches Stop (the rig types without the keyboard). Rows in [testing-plan-110.md](testing-plan-110.md).

### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel (plan 112, third pass)

Entry: **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel**

Down from the last control lands on a whole Cancel and Up returns: on Permissions, on Search in one shape, and on About from the last link and from the QR code (`workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-second-half-2b.json`). A close and reopen with the job running kept the card and a drawn ring (block P11b). [Dated notes](roadmap-details-3.md#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel). **Still owed:** Search with no match and with a note open, and a reopening with the ring on Cancel (it did not go back to Cancel by itself). Unproven, for the maintainer: Permissions under parental controls. Row **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](testing-plan-107.md). [Earlier detail](archive/roadmap-bugs-fixed.md#sweep-k5-closes)

### Developer option: sections open and close by themselves as the D-pad walks through them (plan 112, third pass)

Entry: **Developer option: sections open and close by themselves as the D-pad walks through them**

A switch on the Developer tab, "Open sections as you walk", off by default: walking Down or Up opens the next section and closes the one left behind. Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was made on 2026-12-15 (the "AI voice & personality" section opened above the ring on the second Up; row **P111-N8-SECTION-ABOVE-RING**, `workshop:test-evidence/plan111-P111-N8-SECTION-ABOVE-RING.json`); the file gives no pass or fail word for its 2-point line, because every big jump was the ring moving to another control, and that is left to the maintainer. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them).

### In Browse models, "Type a model name by hand": the D-pad cannot reach the text field (plan 112, third pass)

Entry: **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field**

Now Left from the close X steps to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back now lands on the field (plan 109 lane PB; passed on the Deck 2026-12-02, row P109-PB-MODELS-BOX-01, `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). The typed-name halves (typing a name and pulling it) have not run, so row **P107-P1-TYPED-NAME-01** stays open for them. On the outside screen 2026-12-19 (block O1) the field, Pull and the close x stood in one line and the D-pad reached them in two presses from the word chips; nothing was typed (`workshop:test-evidence/plan111-P107-P1-TYPED-NAME-01-O.json`). [Long notes](roadmap-details-2.md#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field).

## Entry notes moved out of the parked-work file 2026-12-20 (plan 112 step 2, third pass)

Moved by the bookkeeper to make room. Each block is the text of the entry named after its status, word for word as it stood (the rest of the entry's first line, then its lines below). The entry keeps its title, its status, its first sentences and a link here. Nothing reworded.

### KB visual maps (your screenshot, marked) (plan 112, third pass)

Entry: **KB visual maps (your screenshot, marked)**

Nothing draws anything in a reply today. The marks test (this PC, 22 boss pictures, four picture models, three tries each, graded by two Opus helpers by one written rule) needed 7 out of 10 or more on at least 15 pictures; the best average over 66 tries was 2.95 (`qwen3.5:4b`) and at most 5 of 22 pictures had any try at 7 or more. Grades `workshop:screenshots/plan103-marks/qwen3.5-4b/grades.json`; the test is `scripts/kb/eval_screenshot_marks.py`. [Detail](roadmap-kb-details.md#kb-visual-maps) · [Mock-up board, tab 5](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR)

### The licence file says nothing about the game characters or what is downloaded later (plan 112, third pass)

Entry: **The licence file says nothing about the game characters or what is downloaded later**

A reader of the licence file would not learn that the 31 characters' names belong to their games' owners and that the plugin is not linked to them, nor the licences of what it downloads when asked (Ollama, the speech engine and models, the two starter models). Nothing in the zip needs this: it is a gap in what people are told, not a breach. The fix is two short paragraphs in `NOTICE`. [Review report](../../bonsAI-workshop/planning/assets/105-review-report.md#the-findings-most-important-first), entry 4.

### The changelog says nothing about the old chip and answer animation settings (plan 112, third pass)

Entry: **The changelog says nothing about the old chip and answer animation settings**

Someone who had set static chips or turned the letter scramble off on the Developer tab now gets decoding chips and scrambled answers (Decode is the default and the settings left the Developer tab, on purpose). Reduced motion and a running game still turn the effects off. The open part is one line in the changelog. [Review report](../../bonsAI-workshop/planning/assets/105-review-report.md#the-findings-most-important-first), entry 12.

### KB download Cancel, the Deck check (plan 112, third pass)

Entry: **KB download Cancel, the Deck check**

The Cancel button stays; the maintainer said keep it. It was shipped 2026-08-05 and has six passing unit tests, but the real download takes about a second, too fast to press Cancel in. The D-pad reaching Cancel has never been seen on the Deck. Row [KB-CANCEL-01](testing.md) · [Decision D113](audit/maintainer-decisions-locked.md#d113--locked-2026-09-19-raised-2026-09-18--plan-61-automated-verification-session-the-thirteen-questions).

### The characters document does not cover the small character pictures (plan 112, third pass)

Entry: **The characters document does not cover the small character pictures**

The document covers voices only; the small emblems that still ship (a letter, a prop and a colour per character) are not reviewed in it. Nothing changes on the Deck. The fix is one sentence on what ships now and one saying the emblems were not reviewed. [Review report](../../bonsAI-workshop/planning/assets/105-review-report.md#the-findings-most-important-first), entry 13.

### Search packs imported in versions 0.4.6 to 0.4.9 can no longer be removed (plan 112, third pass)

Entry: **Search packs imported in versions 0.4.6 to 0.4.9 can no longer be removed**

Only someone who imported a settings-search pack in those versions is touched (0.6.0 had no import screen). Their pack still loads, and nothing removes it except Clear all data. The fix would be to drop imported packs once, on load; or leave it. [Review report](../../bonsAI-workshop/planning/assets/105-review-report.md#the-findings-most-important-first), entry 9.

### Web permission (plan 112, third pass)

Entry: **Web permission**

An opt-in so Ask can fetch live answers about patches and news. Nothing was built; the finished plan is kept: [plan 110a](planning/110a-web-permission.md). It needs the person's own search key or their own search server. [Discovery](planning/web-permission-discovery.md) · [Detail](roadmap-details.md#permissions--safety-items-as-filed).

### Possible faults the new D-pad tests point at, none seen (plan 113)

Entry: **Possible faults the new D-pad tests point at, none seen**

Noted 2026-12-22 by plan 113's test helpers. None has been seen, and none is fixed.

- (a) After yes on "Update Ollama?" the rebuilt tab may show Update for up to about 1.5 seconds, and an A then would open the box again.
- (b) A Search row that moves up the list could give a dead press if Steam fills a navigation node only once.
- (c) A screenshot finishing while the paperclip's menu is open may pull the highlight to the first row.
- (d) An answer replaced while the panel has lost focus could put the highlight on Retry instead of the question's text.

## Change bonsAI's own settings by asking (filed 2026-12-24)

Entry: **Change bonsAI's own settings by asking**. Asked for by the maintainer on 2026-12-24. Nothing is built. The findings below come from reading the code; nothing was tried on the Deck.

**Verdict: feasible.** Most of the parts exist. The hard part is understanding free wording reliably with the small models a Deck can run.

**What is already there**

- A few typed phrases are answered without the AI today (`ask_local_commands.py`). One of them already changes a saved setting: the phrase that turns the input clean-up on or off.
- "remember ..." already answers with an offer card under the question that waits for a press. The settings card can follow the same path.
- The Search tab has an index of bonsAI's own settings (`bonsaiSettingsIndex.ts`) with the everyday words people use for each. It says where a setting lives, not which values it accepts.
- Saving goes through one place that cleans up every value (`settings_service.py`), so a bad value cannot reach the file.

**What is missing**

- One list that says, for each setting that may be changed this way: its saved name, its allowed values in everyday words, and whether it is allowed at all.
- A way for the open screen to learn of a change made elsewhere. The screen loads the settings once and keeps its own copy, so a change saved behind its back would show the old value. The simplest answer is for the card's yes to go through the screen's own setters, as a press on the Settings tab does.
- A way for the AI to hand back a choice instead of prose. Ollama can hold an answer to a fixed shape; no Ask uses that today.

**The three steps**

1. **Common wordings, no AI (★★★).** Plain matching against the list, instant, and it works with no model loaded. Covers text size, spoilers, suggestion chips, reply style, thinking, character, screenshot notice and the like. When two settings fit, it lists both.
2. **Any wording (★★★★).** Only when step 1 finds nothing and the question looks like it is about bonsAI. The AI may only pick from the list, and an unsure pick becomes a question back. Measure first: a set of about 100 phrasings, half of them game questions that must not trigger it ("turn off the lights in the reactor", "make it harder").
3. **Advice that ends in an offer (★★★★).** "Answers are too slow" gets an answer plus a card for the one setting that would help.

**Rules proposed, for the maintainer to confirm**

- Nothing changes without a press on the card. The ring starts on the button that changes nothing.
- Never offered: any permission, the Kids lock, Clear cache and Clear all data, installs and downloads, the network address, the input clean-up, and the Developer tab's switches. For these the card only takes you to the right row.
- Only the player's own typed or spoken words can start it. Text from a screenshot, a log, a note or the knowledge base never can.
- Steam's own settings are out of scope. For the power limit, frame cap and refresh rate, bonsAI's guide already promises it never changes them.

**Open questions, from a drawing:** what the card looks like, whether Undo stays on the card or fades, and whether harmless settings such as text size may skip the yes.

**Order:** after [plan 115](planning/115-the-simpler-app.md). It merges Mode, Reply style and Thinking into one control, renames rows and adds the permission card in the chat, so a list written before it would be written twice.

**The entry's words before 26 December 2026,** when the pick on board 25 changed them:

> Type or say "make the text bigger" or "hide more spoilers" and bonsAI offers the change on a small card under the question: the setting, what it is now, what it would become. Nothing changes until you press yes, and Undo puts it back.

## On Hades, story detail shows as plain text while an answer is being written (moved by plan 114, sweep 6)

The reply streamed as plain text with no cover at any point. It was only in the hand-testing pages: row
**HADES-UNNAMED-STREAM-01** in [testing-manual.md](testing-manual.md);
`workshop:test-evidence/plan61-HADES-UNNAMED-STREAM-01-retry2.json`.

**Measured again 2026-12-23:** the file says UNCLEAR, the auditor reads 2 of 2 as good; nothing to fix then. Three more
questions were owed before it could close (`workshop:test-evidence/plan114-B1-HADES.json`).

## While a game runs, suggested questions name late bosses and areas (moved by plan 114, sweep 6)

Hades showed Theseus and Asterius and the Temple of Styx. Of 932 notes in 38 games, none says how late it comes; in 18 story games 90 of 180 buttons name a boss, an enemy or a place.

## Asked in the same chat, the small AI gives an older answer again (moved by plan 117)

Filed 2026-12-24 (plan 114), word for word:

Also after the game has changed: a Hades question got the God of War answer (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`).
Also when the right rule was attached, 2 of 2 (`workshop:test-evidence/plan114-B6B-NUMBER-10.json`), and after a test answer (`workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01.json`).
Look at what of the chat goes along when the running game changes. Nothing on screen says the answer is an old one.

## One control for answers (entry as it stood before plan 117 third sweep)

- ★★★ `[ask]` **One control for answers: Auto, Quick or Deep** — **PARTIAL: built (plan 117, `9b6e08ffe`, `369df6462`); "Tell me more" is not built, and whether Deep stays is open.**
  Picked on [board 22](demos/mockup-board-22/README.md). Test T1 missed both ways, so board 23 asks about Deep. Auto answers stay as long as today (you may overrule, D154). "Give me steps" is dropped.
  Caveman is now a character (`03e90da2b`). Owes rows **P117-MENU**, **-TUNING**, **-ANSWER-*** and **-MORE-*** in [testing-plan-117.md](testing-plan-117.md).

## The word "Tier" still shows where a player reads it (entry as it stood before plan 117 third sweep)

- ★ `[ui]` **The word "Tier" still shows where a player reads it** — **PARTIAL, to draw, plan 117; found 2026-12-23.**
  The AI models box is clear of it (`workshop:test-evidence/plan114-B7F-NB-UNKNOWN.json`), sixth test build `12ed9a046bbb`. A suggestion still asks about "model policy tiers" (`workshop:test-evidence/plan114-B7F-NB-UNKNOWN-2.json`), and the box before a model with other terms says "Tier 2" (picked: plain words, [board 21](demos/mockup-board-21/README.md)).

## Verify entries as they stood on 27 December 2026 (plan 118)

#### Remove on the library

- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now "Removing the library…" shows at once and a second Remove is ignored. On the Deck 2026-11-20 the first half was unclear and the second could not run. Still owed: **CANCEL1118-LIB-REMOVE, by hand** (it removes the library). [Long notes](roadmap-details-2.md#remove-on-the-knowledge-library-showed-nothing-until-the-answer-was-back).
  **2026-12-23:** the second press opens no box: passed (`workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json`). The "at once" reading is **still owed**.

#### First Down reaches Stop after Enter

- ★ `[focus]` **After a question sent with Enter, the first Down reaches Stop** — **VERIFY, fixed 2026-12-11 (plan 110, lane BG3, `945d448f1`); passed on the Deck with the rig; the maintainer's Steam-keyboard check is owed.**
  A question sent with Enter now leaves the ring on the question box, as the Ask button does, so one Down reaches "Stop generation". On the Deck 2026-12-11 (build `928f0c438`) 3 of 3 Enter tries passed and the Ask-button control too (row **P110E-BG3-ENTER-RING-01**, `workshop:test-evidence/plan110-P110E-BG3-ENTER-RING-01.json`). **Still owed:** **P110E-BG3-HAND-01**, the maintainer's check: type a question with Steam's own keyboard, press its Enter; the keyboard closes and one Down reaches Stop (the rig types without the keyboard). [Long notes](roadmap-details-3.md#after-a-question-sent-with-enter-the-first-down-reaches-stop-plan-112-third-pass)

#### A box that never opens

- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** — **VERIFY, fixed for all buttons 2026-09-29 (plan 77).**
  A press that opens no box no longer leaves a note that throws the ring back later. The box half passed on the Deck 2026-09-29. Still owed: the parental-lock half, which needs a child account with a PIN (row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md)). [Long notes](roadmap-details-2.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).

#### Community copies count as unknown

- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107).**
  A model name with a slash can now be typed from a few named sites; such a model is tagged "Community copy", asks first, and is never used at "Open source only". **For the maintainer, not changed:** a copy counts as a known family when its name only starts like one. Unit-tested only. Owes row **P107-M1-COMMUNITY-COPY-01** in [the plan 107 test list](testing-plan-107.md), by a person's hand (the rig cannot type into the name box). [Long notes](roadmap-details-2.md#the-model-licence-rule-now-counts-community-copies-as-unknown-under-open-source-only).
  **2026-12-23:** a copy is tagged, never asked at "Open source only" and asked at the middle level (`workshop:test-evidence/plan114-B46-COMMUNITY-COPY.json`). Typing a name by hand is **still owed**.

#### Search tab filter chips at the edge

- ★ `[ui]` **On the Search tab, the game filter chips touch the edge of the panel** — **VERIFY, fixed 2026-12-01 (plan 109 lane G2, `5d0373da8`, test `1b0ead435`; the maintainer's pick, board 8 tab 2, A); was OPEN, found 2026-11-20 on the Deck (plan 107 block A1a).**
  A soft fade shows at the right edge while more chips wait that way; it goes at the end of the row, never shows when every chip fits, and takes no ring or press. Proven by tests only. The two Deck looks of 2026-12-01 and 2026-12-02 are in [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0): the fade passed, one-or-two games closed on tests only (the maintainer's word of 2026-12-01), and the look probe still flags the row. **Still owed:** that, row **P109-G2-SEARCH-FADE-01** in [testing-plan-109.md](testing-plan-109.md). On the checks page for your yes or no (2026-12-16).

#### Screenshot switch under the Kids lock

- ★ `[ui]` **Under the Kids lock, the new Settings switch "Offer to ask about new screenshots" still looks usable** — **VERIFY, fixed 2026-12-14 (plan 111 lane KL, `e169a289b`, `0cdb9cae4`); was OPEN, noted 2026-12-11 (plan 110).**
  With the lock on, the switch is greyed and shows off, with the line "Parental controls keep screenshot notices off." under it, and A on it changes nothing; the saved choice comes back when the lock ends. The back end has heard the lock from load since 2026-12-12 (`8beee6fd0`, `fb3116cfe`). Tests only: **only your Kids-lock account can show it**, row **P111-KL-KIDS-SWITCH-01**.

#### The word Tier

- ★ `[ui]` **The word "Tier" still showed where a player reads it** — **VERIFY, fixed 2026-12-24 (`40ae61230`, `4baecc8bb`, `6957c7a44`); not yet tried.**
  The box now asks "Allow this model?", and no suggestion names tiers. Owes row **P117-NAMES-LOOK** in [testing-plan-117.md](testing-plan-117.md). [Long notes](roadmap-details-3.md#the-word-tier-still-shows-where-a-player-reads-it-entry-as-it-stood-before-plan-117-third-sweep)
  **2026-12-25:** the box says "Allow this model?" on the Deck (`workshop:test-evidence/plan117-C6-NAMES-LOOK-MODEL-BOX.json`); the row is still open for cut words.

#### Down stuck in a very long answer

- ★★ `[focus]` **Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened** — **VERIFY, fixed 2026-12-15 (plan 111 lane XF, `c14f015d7`, `0facc51af`; tests only); seen once on the Deck 2026-12-14 (plan 111 block M, the test chat of M7).**
  **Still owed:** the half with the page's focus lost cannot be made by the rig; it is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). Row **P111-XD-LONG-ANSWER-TRAP**. [Long notes](roadmap-details-2.md#down-can-get-stuck-inside-a-very-long-answer-and-frees-only-after-quick-access-is-closed-and-reopened-moved-by-plan-114)

#### Typing a model name by hand

- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now Left from the close X steps to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back now lands on the field (plan 109 lane PB; passed on the Deck 2026-12-02, row P109-PB-MODELS-BOX-01, `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). The typed-name halves (typing a name and pulling it) have not run, so row **P107-P1-TYPED-NAME-01** stays open for them. [Long notes](roadmap-details-3.md#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field-plan-112-third-pass)

#### One model row on the Deck's own screen

- ★★ `[ollama]` `[ui]` **On the Deck's own screen, the AI models box shows one model row at a time under its filters** — **VERIFY, fixed 2026-12-15 (plan 111 lane MR, `34575111f`, `2b7489d66`, `15c045ccd`); was OPEN, found 2026-12-14 on board 10 (the maintainer's comment on tab 4); looked like this since at least 2026-12-01.**
  **Still owed (own screen):** Tiny with the AI on the Deck and most of the Large walk with it ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters-moved-by-plan-114)

#### Suggested questions name late bosses

- ★★ `[chips]` **While a game runs, suggested questions name late bosses and areas** — **VERIFY, fixed 2026-12-23 (plan 114, `df40c9a6e`, `a9889b38b`, `ddece7714`, `c3f64cfbc`, `edf039769`); was found 2026-12-23 (plan 114, Deck).**
  **2026-12-24:** the button list passed with no game running (`workshop:test-evidence/plan114-B6B-PN-MARKS.json`), on screen beside a game could not run.
  [Buttons that give a boss away](https://claude.ai/artifact/MXWEkEMVKDd8wvh1gcbsfQ). [What was seen](roadmap-details-3.md#while-a-game-runs-suggested-questions-name-late-bosses-and-areas-moved-by-plan-114-sweep-6).
  Built as picked on board 18, no names until you say one (D153). Owes row **P114-PN** in [testing-plan-114.md](testing-plan-114.md). The Hades button naming "Heat and the Pact of Punishment" (seen 24 December) is marked late only in the new library. The Deck's 2026.11.10 lacks the mark, so it closes after a library is published, and so does the on-screen look.

#### A heavy game and a freeze

- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104); this is not proof the freeze is fixed.**
  With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-moved-by-plan-114)
  **2026-12-24:** number 24 passed, no freeze, answer in 45 s (`workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01-try2.json`, ninth test build `e946aaea47a7`). Its limit: God of War stood at its main menu, no save loaded. Not shown for real play.

#### Ghost of the tab bar

- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  Not a root fix: a watcher hides Steam's own tab row if it ever shows, and writes one log line when it does. The cause is not known. **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md), now a one-minute check). [Long notes](roadmap-details-2.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).

#### Say what the wait is for

- ★★ `[ask]` **Say what the wait is for** — **VERIFY, built 2026-12-24 (plan 117, `6275d9805` "While you wait, one line names the step and how long is left"); on the first test build.**
  One line under the question: the step, then about how many seconds are left, from this Deck's own last waits. Picked on [board 22](demos/mockup-board-22/README.md).
  No line at all while a PC does not answer. **P117-WAIT-STAGES**, **-TIME**, **-LATE** and **-MOTION** passed on the Deck (`workshop:test-evidence/plan117-B3-WAIT-STAGES.json` and its neighbours); **-FRAMES** is still owed.
