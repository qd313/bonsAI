# bonsAI roadmap — fixed bugs (full detail)

> Links in this file into the roadmap may be stale: the roadmap was split and trimmed on 2026-10-03 (plan 80). Current files: [roadmap.md](../roadmap.md), [roadmap-kb.md](../roadmap-kb.md), [roadmap-shelved.md](../roadmap-shelved.md).

> **Archived** — active index: [roadmap.md](../roadmap.md). Reorg commit: `ba2e5c5` (`git show ba2e5c5`).

Strikeout titles match the original roadmap bug list. Items awaiting on-Deck QA are also listed under [Verify](../roadmap.md#verify).

---

## Closed by plan 114's Deck checks, moved 2026-12-24

### A star dimmed because no PC address is set says "PC did not answer" (closed 2026-12-23)

- ★ `[ollama]` `[ui]` **A star dimmed because no PC address is set says "PC did not answer"** — **OPEN, found 2026-12-23 (plan 114, lane ST).**
  Picked on board 17, tab 3, A: it will say "No PC address". Built by lane PA, not landed.

**Closed 2026-12-23 (plan 114):** It now says "No PC address" (`3be156216`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-STAR.json`).

### Test on the Ollama tab says Ollama was started when nothing was started (closed 2026-12-23)

- ★ `[ollama]` **Test on the Ollama tab says Ollama was started when nothing was started** — **OPEN, found 2026-12-23 (plan 114, lane SA).**
  It reads "Ollama was started but the health check still failed" (`py_modules/backend/ollama/ollama_connection_test.py`, about line 205).

**Closed 2026-12-23 (plan 114):** It now says it could not reach Ollama (`a85f07f3a`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-TEST-WORDS.json`).

### A refused download's old line stays after downloads are switched off and on (closed 2026-12-23)

- ★ `[ollama]` **A refused download's old line stays after downloads are switched off and on** — **OPEN, found 2026-12-23 (plan 114, lane RD).**
  After a download was refused twice, switching downloads off and on from another tab leaves the old line until the next press.

**Closed 2026-12-23 (plan 114):** The line goes once downloads are allowed again from any tab (`901ff1dc9`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-REFUSED.json`).

### A question stopped before any words shows "Request cancelled." as if the AI said it (closed 2026-12-23)

- ★ `[reply]` **A question stopped before any words shows "Request cancelled." as if the AI said it** — **OPEN, found 2026-12-23 (plan 114).**
  It sits in an answer bubble and has no Retry. Picked on board 17, tab 2, A: a "Stopped." line and the round arrow. Built by lane PB, not landed.

**Closed 2026-12-23 (plan 114):** It now says "Stopped." and has its round arrow (`03c4bf4b2`). Seen on the Deck, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-STOPPED.json`).

### In Settings, the Accent intensity menu is taller than the room under it, so the last choice, "Wild", cannot be seen (closed 2026-12-23)

- ★ `[ui]` **In Settings, the Accent intensity menu is taller than the room under it, so the last choice, "Wild", cannot be seen** — **OPEN, found 2026-12-20 (plan 112 block B0c2); older than the plan.**
  The ring goes to "Wild" but its row lies under the bottom bar, so a person can press A on a row they cannot see. Seen on the Deck with the outside monitor (855 by 766, Normal text): `workshop:test-evidence/plan112-B0c2-MENU-ACCENT.json`, picture `workshop:test-evidence/plan112-B0c2-MENU-ACCENT-c-ring-on-wild.png`. Not looked at on the Deck's own screen. Same family as the chats menu cut at Large text just below: draw both together, since the fix changes what is seen.
  **Before, 2026-12-23:** at Normal text "Wild" is wholly hidden; at Large only its name shows (`workshop:test-evidence/plan114-B1-ACCENT-BEFORE.json`). Picked on board 13: the menu opens upward. Not on the Deck yet, row **P114-MN-ACCENT**.

**Closed 2026-12-23 (plan 114):** The menu opens upward and all four choices are whole at Normal and at Large (`f58b3fb8d`, `5fb8fd47b`), test build `4bb2e160bc73` (`workshop:test-evidence/plan114-B7-ACCENT.json`). The row at the pane's top cannot be set up on the monitor, so a test holds it.

### At Text size Large the chats menu cuts "Save to Desktop note" short, to "Save to Desktop no" (closed 2026-12-23)

- ★ `[ui]` **At Text size Large the chats menu cuts "Save to Desktop note" short, to "Save to Desktop no"** — **OPEN, found 2026-12-19 (plan 112 block 0, outside monitor); older than the plan.**
  Seen at Large on the outside monitor (picture `workshop:test-evidence/plan112-B0-LARGE-chats-menu.png`). Picked on board 13: the button says "Save to Desktop".
  **Before, 2026-12-23:** nothing is cut at Normal; at Large the screen reads "Save to Desktop no" (`workshop:test-evidence/plan114-B1-CHATS-BEFORE.json`). Not on the Deck yet, row **P114-MN-CHATS**.

**Closed 2026-12-23 (plan 114):** The button says "Save to Desktop" and is whole at both sizes (`9d8f0b4e4`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-CHATS.json`).

### Greyed rows of the paperclip's menu look usable (closed 2026-12-23)

- ★ `[ui]` **Greyed rows of the paperclip's menu look usable** — **OPEN, found 2026-12-23 (plan 114, lane WC).**
  Both rows look the same as working ones (`workshop:test-evidence/plan114-B1-P113-PAPERCLIP-FIRST-ROW.json`). Built (`841851a9f`), not landed. Row **P114-WC**. The menu not reopening after a screenshot is meant.

**Closed 2026-12-23 (plan 114):** The words look faded and the highlight stays bright (`a3f08ea7c`, `c2c222b83`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-PAPERCLIP.json`).

### The ring on the last row of the screenshot picker has its bottom line cut (closed 2026-12-23)

- ★ `[ui]` **The ring on the last row of the screenshot picker has its bottom line cut** — **OPEN, found 2026-12-23 (plan 114, Deck block 2).**
  Seen with `workshop:test-evidence/plan114-B2-DOCK-PADDING.json` step 6. Lane WC (`022205f08`) is built, not landed. Row **P114-WC**.

**Closed 2026-12-23 (plan 114):** The ring is whole (`138abeacc`), seen at Normal text, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-PICKER-END.json`).

### A slider's ring pokes about 3 pixels out of its card at both ends (closed 2026-12-23)

- ★ `[ui]` **A slider's ring pokes about 3 pixels out of its card at both ends** — **OPEN, found 2026-12-23 (plan 114, measured in the slider pictures).**
  The card runs from 1564 to 1891 and the ring from 1561 to 1894 (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`). Lane KS2 is built, not landed. Row **P114-KS2-SLIDER**.

**Closed 2026-12-23 (plan 114):** The ring stays inside its card at both ends, Normal and Large (`066a71961`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-SLIDER-END.json`).

### With the ring in the dock (paperclip, mode, mic, Ask), every Left or Right press moves the answer behind it by about 70 points (closed 2026-12-23)

- ★★ `[focus]` **With the ring in the dock (paperclip, mode, mic, Ask), every Left or Right press moves the answer behind it by about 70 points** — **OPEN, found 2026-12-19 (plan 111 block O3, outside screen, build `08186b4d453e`).**
  In the middle of a long answer the answer drifts towards its end, 0 to 5,950 points in about 80 presses, so a person loses their place. It is not the paperclip menu's doing. Not known if older than the Steam update of 19 December (`workshop:test-evidence/plan111-P111-PAPERCLIP-MENU-HIDDEN-O3.json`). Row **P111-DOCK-LEFT-RIGHT-SCROLLS** in [testing-plan-111.md](../testing-plan-111.md).
  **Measured 2026-12-23, two causes:** Steam keeps 80 points free under the pane, so every press asks for 72; our own move onto the mic asks for 321 more (`workshop:test-evidence/plan114-B1-DOCK.json`). The fix is lane DK's job; nothing is on the Deck yet, row **P114-DK**.
  A margin rule cut it to 53 a press from 72 (`workshop:test-evidence/plan114-B1-DOCK-MARGIN.json`); a padding rule tried in the live page held 0 (`plan114-B2-DOCK-PADDING.json`, the auditor has not read it yet). Lane DK not landed.

**Closed 2026-12-23 (plan 114):** Walking the row no longer moves the answer (`1f6f4284a`, `6e65de7c7`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-DOCK-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`).

### Coming back from Steam's menu can put the highlight round the whole long answer (closed 2026-12-23)

- ★★ `[focus]` **Coming back from Steam's menu can put the highlight round the whole long answer** — **OPEN, found 2026-12-23 (plan 114, lane WA).**
  The next Down then jumps past all of it (`workshop:test-evidence/plan114-B1-P113-LEFT-RIGHT-MENU.json`). Built, not landed. Row **P114-WA**.

**Closed 2026-12-23 (plan 114):** Right comes back to the answer part you left (`23eb7b83a`, `42f7620ca`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-MENU-BACK.json`, `workshop:test-evidence/plan114-B7-DOWN-WHOLE.json`).

### The highlighted question slides under the chat's title while its answer is written (closed 2026-12-23)

- ★★ `[focus]` **The highlighted question slides under the chat's title while its answer is written** — **OPEN, found 2026-12-23 (plan 114, lane WA).**
  Its first line ends up hidden (`workshop:test-evidence/plan114-B1-P113-RETRY-AFTER-FINISH.json`). Built, not landed. Row **P114-WA**.

**Closed 2026-12-23 (plan 114):** It stays readable under the title while the answer is written (`b0c6dc55d`), one clean run, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-QUESTION-TOP.json`).

### Steam's on-screen keyboard covers the whole question box (closed 2026-12-23)

- ★★★ `[focus]` `[ui]` **Steam's on-screen keyboard covers the whole question box** — **OPEN, found 2026-12-23 (plan 114, Deck block 2, outside monitor).**
  A person cannot see what they type. Cause: since 8 October (plan 84) bonsAI holds its own panel height, so the Deck's screen very likely has it too (not looked at, it needs the cable out).
  Evidence `workshop:test-evidence/plan114-B2-KEYBOARD.json`. Lane KY (`0a520e50c`) is built; it waits for a second reader and the Deck. Row **P114-KY**.

**Closed 2026-12-23 (plan 114):** The question box stays above the keyboard (`8c0b7a912`, `bc6dd99d4`), outside monitor, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-KEYBOARD-OTHER.json`). The Deck's own screen is not looked at.

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first (closed 2026-12-23)

- ★ `[focus]` **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first** — **VERIFY for the long list, fixed 2026-12-14 (plan 111 lane SD, `fbb75dadc`, `43f46d8c6`); was OPEN, seen 2026-12-11 on the Deck (plan 110 blocks 4 and 5, build `928f0c438`).**
  The Session box now lists the newest five questions and a line "Show all 25"; A on it shows every question with the ring on the first one that was hidden. The note between "Hide details" and the chips stays a stop (D148, board 10, tab 1: Today; nothing built for it). **Deck 2026-12-15:** the list itself passes; the seven-press line could not hold, because a chat that has summed itself up has a "What the AI remembers" card that takes 6 presses first, and whether that stop is wanted is the maintainer's call. Owes row **P111-SD-SESSION-LIST-01** (the Deck): fewer than 29 presses from the Session chip to the question box. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-closed.md#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away-with-a-long-session-list-the-ring-walks-all-of-it-first-plan-112-third-pass)
  **2026-12-23:** every stop met once in 14 presses on the Deck, the auditor has not read it yet (`workshop:test-evidence/plan114-B2-P111-SD-SESSION-LIST-01.json`).

**Closed 2026-12-23 (plan 114):** Every stop met once in 14 presses with the long list, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-SD-SESSION-LIST-01.json`). Row P111-SD-SESSION-LIST-01.

### A kept half answer could end with a stray mark, such as a lone bold mark (closed 2026-12-23)

- ★ `[reply]` **A kept half answer could end with a stray mark, such as a lone bold mark** — **VERIFY, fixed 2026-12-15 (plan 111 lane SK, `b255e2313`); was OPEN, seen on the Deck 2026-12-15 (block P11b).**
  The kept text of a stopped or broken-off answer now loses a mark cut in half at its very end. The words never change, and a finished answer is not touched. [Dated notes](roadmap-details-closed.md#a-kept-half-answer-could-end-with-a-stray-mark-such-as-a-lone-bold-mark). **Still owed:** a Stop whose raw text is known. Row **P111-PARTIAL-STRAY-MARK** in [testing-plan-111.md](../testing-plan-111.md). On the checks page for your yes or no (2026-12-16).

**Closed 2026-12-23 (plan 114):** No stray star in 9 of 9 and no lost letters, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-21.json`, `workshop:test-evidence/plan114-B3-P111-PARTIAL-STRAY-MARK.json`). Row P111-PARTIAL-STRAY-MARK.

### With the AI on a PC, a star on a model the PC does not have gives no notice (closed 2026-12-23)

- ★ `[ollama]` `[ui]` **With the AI on a PC, a star on a model the PC does not have gives no notice** — **VERIFY, fixed 2026-12-23 (plan 114 lane ST, `1dddfa904`); was a known gap, noted 2026-12-15 (plan 111 lane BX, `0f4e2b2df`).**
  Pressing the star of a model Ask passes over gives the reason in the box's own words ("Your licence setting would not use this one." or "Skipped: too big"). With the AI on a PC that lacks the model the box has no words for it, so nothing is shown. The Deck could not make the case, since no model is on the Deck only (`workshop:test-evidence/plan111-P111-BX-STAR-PC-DECK-ONLY-p11c.json`). Row **P111-BX-STAR-PC-SILENT** in [testing-plan-111.md](../testing-plan-111.md).
  The star is now dimmed with the reason under the name. Owes row **P114-ST** in [testing-plan-114.md](../testing-plan-114.md).

**Closed 2026-12-23 (plan 114):** The star is dimmed with its reason under the name (`1dddfa904`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-STAR.json`). Row P114-ST.

### A download refused twice while the screen says downloads are on leaves no reason on screen (closed 2026-12-23)

- ★ `[ollama]` **A download refused twice while the screen says downloads are on leaves no reason on screen** — **VERIFY, fixed 2026-12-23 (plan 114 lane RD, `f8c41a562`, `2a4f28190`); was found 2026-12-22 (plan 113), by reading and a test.**
  The "Failed" line goes away within about 1.5 seconds (`src/features/ai-connection/useLocalOllamaSetupFlow.tsx`). Very narrow.
  The reason now stays until the next press. Owes row **P114-RD** in [testing-plan-114.md](../testing-plan-114.md).

**Closed 2026-12-23 (plan 114):** The reason stays until the next press (`f8c41a562`, `2a4f28190`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-REFUSED.json`). Row P114-RD.

### Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed (closed 2026-12-23)

- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **VERIFY, fixed 2026-11-10 (plan 103); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half rests on tests.**
  The strip and the chip grid now have their own D-pad stops. On the Deck the strip was always reachable, so the old sighting did not happen again. [Long notes](roadmap-details-closed.md#show-details-on-some-chats-the-d-pad-cannot-reach-the-this-answer--session-tab-strip-so-sum-up-this-chat-cannot-be-pressed).

**Closed 2026-12-23 (plan 114):** Down from Hide details lands on the strip with the page's focus lost too (`71289b739`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-1.json`). Rows P103-DETAILS-STRIP-01.

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all (closed 2026-12-23)

- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now a watcher ends a download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel; two slow steps are left uninterrupted on purpose. A Cancel part way and an early Cancel both passed on the Deck. **Deck 2026-12-15 (plan 111 block 1Ab): row CANCEL1118-PULL-EARLY could not run, a third night** (the plugin restarts a frozen Ollama after about 17 seconds, so the waiting steps cannot be stretched; `workshop:test-evidence/plan111-CANCEL1118-PULL-EARLY-1Ab.json`). It is on the yes-or-no list in [testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). [Long notes](roadmap-details-closed.md#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all-plan-112-third-pass)

**Closed 2026-12-23 (plan 114):** A Cancel while Ollama was still being started was heard in 367 ms, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-CANCEL1118-PULL-EARLY.json`). Row CANCEL1118-PULL-EARLY.

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine) (closed 2026-12-23)

- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **VERIFY, fixed 2026-11-17 (plan 105).**
  The popup now gives the real totals. The whole first-time setup passed on the Deck 2026-11-20; row **P105-FIRST-RUN-STEPS-01** passed again on 2026-12-02 (plan 109 block W2) and keeps only the second language owed. **Still owed:** the second language, which could not be read: reading the code shows no translated words (2026-12-16, COULD NOT RUN, `workshop:test-evidence/plan111-P111-W25-SECOND-LANGUAGE.json`). Plan 114 tries Steam in Japanese once; on the checks page for your yes or no. [Long notes](roadmap-details-closed.md#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine-plan-112-third-pass)

**Closed 2026-12-23 (plan 114):** The popup gives the real totals; the whole setup passed on 2026-11-20. The second-language check is closed without the Deck: there is no second language (plan 114 check 18).

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box (closed 2026-12-23)

- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from a stopped answer now goes on to the chips and the question box, never back up to Retry; the three small gaps that followed (Up from the chips, Down from Copy, Left from Copy on a warning) were fixed and passed on the Deck 2026-12-02 (plan 109 lane FA, row P109-FA-STOPPED-GAPS-01, `workshop:test-evidence/plan109-P109-FA-STOPPED-GAPS-01.json`). **Still owed:** a clean round 3 reading. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-closed.md#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box-plan-112-third-pass)

**Closed 2026-12-23 (plan 114):** A clean walk down to the question box, both parts whole, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-P107-FL-STOPPED-DOWN-01.json`). Row P107-FL-STOPPED-DOWN-01.

### Three small wordings under an answer: a set of choices that could not be read, a checklist with no sentences, and the "No close match" line when nothing is covered (closed 2026-12-23)

- ★★ `[reply]` `[ui]` **Three small wordings under an answer: a set of choices that could not be read, a checklist with no sentences, and the "No close match" line when nothing is covered** — **VERIFY, fixed 2026-12-15 (plan 111 lane NW, `4e2ef200e`, `35acacea3`, `02490cd5a`, `cc398b7d5`, `fb46ce49f`; D150, board 11, tabs 6 and 7).**
  **Tab 7, the notes line with no cover: A,** the line goes under the answer. Passed on the Deck's own screen 2026-12-15: last line with no cover, above the closed cover with "Hide more"; one unclear detail, a leading dash in one view (`workshop:test-evidence/plan111-P111-NW-NOTES-LINE-p11b.json`; row **P111-NW-NOTES-LINE**). **Tab 6, both calls** (an answer that was only unreadable choices says what happened and what to do, row **P111-NW-UNREAD-CHOICES**; a checklist alone with no bubble above it, row **P111-NW-LIST-ALONE**) cannot be made on the Deck on purpose: tests only, on the yes-or-no list in [testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no).

**Closed 2026-12-23 (plan 114):** The unreadable-choices words and the checklist alone were seen with a stand-in AI, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-P111-NW-UNREAD-CHOICES.json`, `workshop:test-evidence/plan114-B3-P111-NW-LIST-ALONE.json`); the notes line passed on 2026-12-15. The list's look is for your eye.

### The AI models box: four looks picked on board 11, for the Deck's own screen (closed 2026-12-23)

- ★★ `[ollama]` `[ui]` **The AI models box: four looks picked on board 11, for the Deck's own screen** — **VERIFY, fixed 2026-12-15 (plan 111 lane BX, `b7d647c6f`, `1e958c2bd`, `4eb207920`, `d9e86e588`, `0f4e2b2df`, `ae964031b`; D150, board 11, tabs 1 to 4).**
  [Dated notes](roadmap-details-closed.md#the-ai-models-box-four-looks-picked-on-board-11-for-the-decks-own-screen). **Still owed:** the notice on a star of a model Ask passes over (**P111-BX-STAR-DIMMED**, could not run on 2026-12-15 and again on 2026-12-16: moondream is not a model Ask passes over; `workshop:test-evidence/plan111-P111-BX-STAR-DIMMED-v2.json`). On the checks page for your yes or no (2026-12-16). A star on a model the PC lacks gives no notice: own entry in Bugs.
  **2026-12-23:** that notice passed on the Deck, the auditor has not read it yet (`workshop:test-evidence/plan114-B2-P111-BX-STAR-DIMMED.json`).

**Closed 2026-12-23 (plan 114):** The last owed check, the notice on a star of a passed-over model, showed word for word, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-BX-STAR-DIMMED.json`). Row P111-BX-STAR-DIMMED.

### In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel (closed 2026-12-23)

- ★★★ `[ui]` **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel** — **VERIFY, fixed 2026-12-15 (plan 111 lane ST, `b86554115`, `e03934ac8`); passed by the session's reading, a weak test; put back from Done in sweep K8 on the auditor's reading.**
  Nothing was cleared or deleted in any run: three fast As 80 and 100 ms apart, and A held for 2 seconds, on "Clear cache..." and on "Delete chat" of an own empty chat (`workshop:test-evidence/plan111-P111-CONFIRM-GAP-s4.json`). **Still owed:** no press was shown landing inside the half second, and the rig cannot make one. It is on the maintainer's yes-or-no list ([testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no)). [Long notes](roadmap-details-closed.md#in-every-are-you-sure-box-the-ring-starts-for-a-moment-on-the-button-that-wipes-before-it-moves-to-cancel-plan-112-third-pass)
  **2026-12-23:** two of two fast presses did nothing and the slow one cleared, passed on the Deck, the auditor has not read it yet (`workshop:test-evidence/plan114-B2-P111-CONFIRM-GAP.json`).

**Closed 2026-12-23 (plan 114):** Two of two fast presses did nothing and the slow one cleared, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-CONFIRM-GAP.json`). Row P111-CONFIRM-GAP.

### Hidden spoiler box stays shut on games with no Steam ID and on name-first questions (closed 2026-12-23)

- ★★ `[KB]` **Hidden spoiler box stays shut on games with no Steam ID and on name-first questions** — **VERIFY, landed 2026-09-15, unit-tested; STRAT-SPOIL-NAME-01 is UNCLEAR, not a pass.** A game known only by name opens its box; name-first and knowledge base off passed on the Deck. 2026-12-15 (plan 111): half 2 PASSES, half 1 UNCLEAR (`workshop:test-evidence/plan111-STRAT-SPOIL-NAME-01-d1f.json`, `plan111-STRAT-SPOIL-NAME-01.json`); earlier, 9 November, two boss questions got no box. On the checks page for your yes or no (2026-12-16). [Long notes](../roadmap-kb-details.md#hidden-spoiler-box-stays-shut-on-games-with-no-steam-id-and-on-name-first-questions-plan-112-third-pass)

**Closed 2026-12-23 (plan 114):** STRAT-SPOIL-NAME-01 passed with its control, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B5-STRAT-SPOIL-NAME-01.json`).

### Thumbs-down: after Undo with a game running, Down stopped on the notes block (closed 2026-12-23)

- ★★ `[KB]` **Thumbs-down: after Undo with a game running, Down stopped on the notes block** — **VERIFY, landed 2026-11-02 (plan 102 lane C, `1d262a94`, `8ce44695`), unit-tested; UNCLEAR on the Deck 2026-11-03; NOT REPRODUCIBLE again 2026-11-09 and a third time 2026-11-10.**
  [Dated notes](../roadmap-kb-details.md#thumbs-down-after-undo-with-a-game-running-down-stopped-on-the-notes-block).
  [Dated notes](../roadmap-kb-details.md#thumbs-down-after-undo-with-a-game-running-down-stopped-on-the-notes-block).

**Closed 2026-12-23 (plan 114):** Down after Undo moved on 12 of 12 presses with the page's focus really lost, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P102-UNDO-FOCUS-01.json`). Row P102-UNDO-FOCUS-01.

### With the panel's page out of focus, Down from the notes block skips the open details panel and lands on the suggestion chips (closed 2026-12-23)

- ★★ `[KB]` `[focus]` **With the panel's page out of focus, Down from the notes block skips the open details panel and lands on the suggestion chips** — **VERIFY, fixed 2026-11-10 (plan 103 lane F1, `7f9fa7df`, `b1827281`); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half still rests on tests. Was OPEN, found 2026-11-02 (plan 102 lane C, in the test setup).**
  [Dated notes](../roadmap-kb-details.md#with-the-panels-page-out-of-focus-down-from-the-notes-block-skips-the-open-details-panel-and-lands-on-the-suggestion-chips).
  [Dated notes](../roadmap-kb-details.md#with-the-panels-page-out-of-focus-down-from-the-notes-block-skips-the-open-details-panel-and-lands-on-the-suggestion-chips).

**Closed 2026-12-23 (plan 114):** Down reaches the open details with the page's focus lost, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-1.json`), after `71289b739`. Row P103-DETAILS-STRIP-01.

### Headline first weakens the honest "no notes" opening on marked turns that keep their notes (closed 2026-12-23)

- ★★ `[KB]` **Headline first weakens the honest "no notes" opening on marked turns that keep their notes** — **VERIFY, fixed 2026-12-01 (plan 109 lane KH1, `ce9f9dbee`, `557f66bba`, `6a7896701`); the switch is ON.** On a turn the plugin marks as "the notes do not cover this", the Headline-first order now steps aside, so the reply opens with the honest sentence. A test pins the switch on. Owes row **P109-KH1-HONEST-OPENING-01** in [testing-plan-109.md](../testing-plan-109.md). [Long notes](../roadmap-kb-details.md#headline-first-weakens-the-honest-no-notes-opening-on-marked-turns-that-keep-their-notes-plan-112-third-pass)
  **2026-12-23:** that row passed on the Deck, the auditor has not read it yet (`workshop:test-evidence/plan114-B2-P109-KH1-HONEST-OPENING-01.json`).

**Closed 2026-12-23 (plan 114):** Marked in 2 of 3 wordings, both times opening with the honest sentence, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P109-KH1-HONEST-OPENING-01.json`). The third wording is its own entry in Bugs.

### Two checks that need the page out of focus (closed 2026-12-23)

- **Two checks that need the page out of focus can only be proven by tests** — **OPEN, raised 2026-11-16 (plan 104 block D1b).** On this Deck the panel loses focus only while Steam's own "Delete chat?" box is open, and that box takes the presses. The out-of-focus halves of P103-DETAILS-STRIP-01 and P102-UNDO-FOCUS-01 stay "proven by tests only". Evidence `workshop:test-evidence/plan104-P104-M-LOSTFOCUS-try2.json`. **2026-12-15 (plan 111 block N): the same again,** five tries on five nights (`workshop:test-evidence/plan111-P103-DETAILS-STRIP-01.json`, `workshop:test-evidence/plan111-P111-N2-UNDO-DOWN.json`).

### If only the screen side reloads, the last answer's note offer can show again (closed 2026-12-23)

- ★ `[ask]` **If only the screen side reloads, the last answer's note offer can show again** — **VERIFY, fixed 2026-10-14 (plan 93).**
  If only the screen side of the plugin reloads, the last answer's offer to keep a note could come back. Fixed and proven by tests; owes row **P93-B6-NOTE-OFFER** on the Deck. [Long notes](roadmap-details-closed.md#if-only-the-screen-side-reloads-the-last-answers-note-offer-can-show-again).
  **2026-12-23:** P93-B6-NOTE-OFFER passed on the Deck, confirmed by the auditor (`workshop:test-evidence/plan114-B2-P93-B6-NOTE-OFFER.json`).

**Closed 2026-12-23 (plan 114):** The dismissed offer stayed away after a scripted reload of the screen part, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P93-B6-NOTE-OFFER.json`). Row P93-B6-NOTE-OFFER.

### A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat (closed 2026-12-23)

- ★ `[ollama]` **A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat** — **VERIFY, fixed 2026-11-17 (plan 106).**
  A typed name with a part before the slash no longer counts as open source, two models show their right release months, and the test script that places a chat no longer drops one. **Tests only; no Deck row filed.** [Long notes](roadmap-details-closed.md#a-made-up-model-name-can-pass-open-source-only-two-release-months-in-the-models-list-are-not-real-and-the-chat-placing-test-script-can-lose-a-chat).
  **2026-12-23:** the made-up name and the idle half of the placing tool passed on the Deck, confirmed by the auditor (`plan114-B2-MADE-UP-MODEL.json`, `plan114-B2-PLACE-CHAT-TOOL-IDLE.json`). The busy half could not run.

**Closed 2026-12-23 (plan 114):** The made-up name passed, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-MADE-UP-MODEL.json`); the placing tool passed both halves (`workshop:test-evidence/plan114-B2-PLACE-CHAT-TOOL-IDLE.json`, `workshop:test-evidence/plan114-B3-PLACE-CHAT-TOOL-BUSY.json`). The release month is on no screen, so a test holds it.

### "Ask anyway" shows no sign it was pressed until the question starts (closed 2026-12-23)

- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the button reads "Asking…" from the press and ignores a second press. Passed in part on the Deck 2026-11-20, on the outside screen. [Dated notes](roadmap-details-closed.md#ask-anyway-shows-no-sign-it-was-pressed-until-the-question-starts-1). **Still owed:** the button's place, row **P107-A1-ASKING-01** in [the plan 107 test list](../testing-plan-107.md). On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-closed.md#ask-anyway-shows-no-sign-it-was-pressed-until-the-question-starts).
  **2026-12-23:** the button's place passed on the Deck, confirmed by the auditor (`workshop:test-evidence/plan114-B2-P107-A1-ASKING-01.json`).

**Closed 2026-12-23 (plan 114):** "Asking..." at once and the button's place did not move, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P107-A1-ASKING-01.json`). Row P107-A1-ASKING-01.

### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do (closed 2026-12-23)

- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the buttons change in the same update as the line, and the done-line reads "Library ready.". The removal half passed on the Deck 2026-11-20. [Dated notes](roadmap-details-closed.md#after-remove-on-the-library-succeeds-the-removing-line-goes-a-moment-before-the-update-and-remove-buttons-do-1). Still owed: the same-frame half, row **P107-D2-LIBRARY-REMOVE-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](roadmap-details-closed.md#after-remove-on-the-library-succeeds-the-removing-line-goes-a-moment-before-the-update-and-remove-buttons-do).

**Closed 2026-12-23 (plan 114):** The line and buttons changed together, on the second try, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json`). Row P107-D2-LIBRARY-REMOVE-01.

### AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names (closed 2026-12-23)

- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **VERIFY, fixed in code 2026-11-20 (plan 107).**
  Every model download box now names `cloudflarestorage.com`. The Deck saw it in two of them on 2026-11-20, in the downloads-off first-time box on 2026-12-02 and in both Ollama-tab forms on 2026-12-16 (`workshop:test-evidence/plan111-P111-W23-STARTER-BOX-OFF.json`, `-ON.json`); the forms under Browse models are still owed, row **P107-N1-SHORT-BOX-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](roadmap-details-closed.md#ai-model-downloads-are-handed-on-to-a-storage-site-r2cloudflarestoragecom-that-no-download-box-names).

**Closed 2026-12-23 (plan 114):** Every download box form has now been seen naming the site, the Browse models forms on the monitor, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B46-STARTER-BOX.json`). Row P107-N1-SHORT-BOX-01.

## Moved from the roadmap 2026-12-23

### The PC measuring script searches every game (closed 2026-12-23)

- ★ `[KB]` **The PC measuring script searches every game when it cannot place one, the plugin attaches nothing** — **OPEN, found 2026-12-22 (plan 114); lane MQ.**
  So some measured scores may not match what a player gets (`scripts/kb/eval_kb_embed_models.py`, against `knowledge_base_service.py`). Nothing to see on the Deck.

**Closed 2026-12-23 (plan 114 lane MQ):** `5d9b952fc` and `e185ff1a0`. No Deck check, its test is the proof (row P114-MQ in [testing-plan-114.md](../testing-plan-114.md)).

### The "Keep models loaded" slider's ring (closed 2026-12-23, not a bug)

- ★ `[ui]` **The "Keep models loaded" slider's ring sits 3.5 points above its dot** — **OPEN, found on the Deck 2026-09-26; lane KS.**
  Measured 3.5 points off, where a pass needs under 1; the ring also reaches about 17 points past the card's right edge. It was only in the hand-testing pages. Row **OLLAMA-KEEPALIVE-FOCUS-01** in [testing-manual.md](../testing-manual.md); `workshop:test-evidence/plan70-OLLAMA-KEEPALIVE-FOCUS-01.json`.

**Closed 2026-12-23 (plan 114):** the ring a person sees is centred on the dot to the pixel at all three places (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`). The 3.5 points were the invisible control's box. The older note that the ring reaches past the card's right edge was not looked at again.

### Down from the chat's name (closed 2026-12-23, stays as it is)

- ★★ `[focus]` **Down from the chat's name skips past a question in two small cases** — **OPEN, maintainer's call: not a fault until they say so, and it is drawn before it is asked (found 2026-12-22, plan 113).**
  With two questions and the older one open, it skips that question and its answer. In a one-question chat stopped before any words, it skips the question. Today's code does this on purpose (`src/features/chats/title/takeFirstChatStop.ts`).

**Closed 2026-12-23:** the maintainer picked "It stays as it is" on both tabs of board 16 ([D153](../audit/maintainer-decisions-locked.md)). Nothing was built.

### A press meant for Stop, made just after the answer has ended, starts the microphone (closed 2026-12-23)

- ★ `[ask]` `[voice]` **A press meant for Stop, made just after the answer has ended, starts the microphone** — **OPEN, seen once on the Deck 2026-12-20 (plan 112 block 1b, build `83ede10a464b`); older than the plan.**
  While an answer is written the ring stands on the Stop button. When the answer ends, the button turns back, and with an empty question box it is the microphone, so an A meant for Stop starts a recording. Seen once, by the test rig, whose press came seconds late (`workshop:test-evidence/plan112-B1b-STOP-WRITING.json`, first try); not seen with a person's hands, so how often a person meets it is open. Any change is felt by a player, so it is the maintainer's call first.
Closed on your word 2026-12-23, not passed: the maintainer's answer 6 of 22 December ([D153](../audit/maintainer-decisions-locked.md)). There is already a guard of 0.6 seconds (`src/features/ask/bar/useAskBarPressHandlers.ts`), and the rig's press came seconds later. No Deck check was made.

### Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words (closed 2026-12-23)

- ★ `[ui]` **Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** — **VERIFY, fixed 2026-10-18 (plan 96).**
  The buttons found pressed against an edge or too small for their words were fixed. Owes the look check **QA-LOOK-01** on the new build, on every tab and both screens. [Long notes](roadmap-details-closed.md#maintainers-ask-sweep-every-tab-for-buttons-that-are-lopsided-pressed-against-an-edge-or-too-small-for-their-words).
Closed 2026-12-23 on evidence already on file: `workshop:test-evidence/plan111-QA-LOOK-01.json` (the Deck's own screen, six tabs clean), `plan111-QA-LOOK-01-about-O.json` and the other `-O` files (the outside monitor). Search's two game-chip findings are filed separately. These builds are older than the clean-up.

### On the About tab, the "Follow system" dropdown is drawn white among dark controls (closed 2026-12-23)

- ★ `[ui]` **On the About tab, the "Follow system" dropdown is drawn white among dark controls** — **VERIFY, built 2026-12-14 (plan 111 lane LK, `761ddecb7`, `bfdb48eae`); was OPEN, seen 2026-12-01 on the Deck (plan 109 block B1, the look check).**
  Measured on the Deck 2026-12-14: the white fill is Steam's own look for a button with the ring on it, not bonsAI's code (`workshop:test-evidence/plan111-P111-M9-ABOUT-DROPDOWN-PAINT.json`). Your pick (board 10, tab 6, A): dark like the controls around it, with the ring drawn outside the edge like the link buttons'. **Owed:** two Deck pictures, ring on and off, row **P111-LK-DROPDOWN-01**, and the look check **QA-LOOK-01** in [testing-manual.md](../testing-manual.md). [Long notes](roadmap-details-closed.md#on-the-about-tab-the-follow-system-dropdown-is-drawn-white-among-dark-controls-plan-112-third-pass)
Closed 2026-12-23 on evidence already on file: `workshop:test-evidence/plan111-P111-LK-DROPDOWN-01.json`, with the pictures `screenshots/plan111-P111-LK-DROPDOWN-01-ring-off.png` and `-ring-on.png`. The ring-on half passed and both states read dark. The list-open and Back readings were unclear, and the entry did not ask for them.

## Moved from the roadmap 2026-12-22

### Some tests leave state behind that breaks the next test, and two others no longer test what their name says (closed 2026-12-22)

- ★ `[QA]` **Some tests leave state behind that breaks the next test, and two others no longer test what their name says** — **OPEN, found 2026-12-20 (plan 112 test merges and auditor).**
  (1) Three tests of the where-the-AI-runs screen (`OllamaWhereAiRunsSection.downloadsOffUpdate`, `.installWords` and `.saveFails`) fail in some shuffled orders: `useLocalOllamaSetupFlow.tsx` keeps the line "Failed (check the Internet downloads permission?)" at module level (`heldDownloadsOffLine`, line 63) and nothing clears it between tests, so the next test starts with a failed line on screen. Long notes: below.

Long notes, moved from the third long-notes file:

(1) Three tests of the where-the-AI-runs screen (`OllamaWhereAiRunsSection.downloadsOffUpdate`, `.installWords` and `.saveFails`) fail in some shuffled orders: `useLocalOllamaSetupFlow.tsx` keeps the line "Failed (check the Internet downloads permission?)" at module level (`heldDownloadsOffLine`, line 63) and nothing clears it between tests, so the next test starts with a failed line on screen. Keeping it looks meant (the line survives a closed panel): give the tests a way to clear it, and first check whether a person can meet an old line after the permission is on again. (2) `MainTabChatTranscript.demote.test.tsx` leaves an animation callback that calls `scrollIntoView` after the page is gone: alone it runs clean, merged with its neighbours the run ended with an uncaught error while every test showed as passed. It stays a file of its own until the callback is cancelled or the test waits for it. (3) `PullModelsModal.test.tsx`, "an installed tag outside the curated catalog" (line 579), uses `gemma3:27b`, which has since been added to the catalog (`pullModelCatalogAdded.ts`, line 229), so taking out the line that asks for sizes of models outside the catalog turns nothing red: give it a tag that really is outside. (4) Nothing guards two conditions in `useLiveTurnHeaderRingRestore.ts` (lines 95 and 99, the ring going back to an answer's header line when the answer finishes): with both flipped, every test of an answer finishing stays green (auditor). It joins the list of D-pad behaviours without a test that plan 113 takes; Plan 113, section 2, names it.

Closed 2026-12-22 (plan 113). A player notices nothing.

- (1) The three where-the-AI-runs tests: fixed (`1aae062c7`). They failed only when merged into one file, not as separate files.
- (2) The note-was-wrong test (`MainTabChatTranscript.demote`): fixed (`a0004e99e`).
- (3) The big-model size test: fixed (`4bb1afbb7`).
- (4) The ring going back to the answer's header line: now tested (`44fd3e0cc`).

## Moved from the roadmap 2026-10-17

### The guide said to type "brightness" into the question box (closed 2026-10-17)

★ `[docs]`. Found 2026-10-17 by the plan 94 fresh-install walk (block 4, build `e9b50cc8`): on this build the setting finder is on the Search tab only, so the guide's line sent a new player to the wrong box. Evidence `workshop:test-evidence/plan94-P94-FIND-SETTING.json`.

Fixed 2026-10-17 by the README chat (plan 95, commit `a86801b0`): the guide's "Search" paragraph now names the Search tab and what it finds (chats, game notes, your own notes, Steam settings). The same commit fixed the guide's saved-chats passage, which still described a chat row with shoulder-button switching and a pencil icon: LT and RT now switch chats on Main and the + starts one. Docs only; no Deck check owed.

## Moved from the roadmap 2026-09-21

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-21 during plan 63 block 0 — copied line for line from
this session's Bugs entries, nothing reworded, with the closing note added at the end of each._

### The new Session tab cannot be reached with the D-pad (closed 2026-09-21)

- ★★★ `[layout]` `[focus]` **The new Session tab cannot be reached with the D-pad** — **OPEN, found on
  the Deck 2026-09-21.** Both tabs are drawn on the opened Show details panel, but the highlight will not land
  on them: walking down from Hide details goes notes block, then straight out to the question box, stepping
  over the tabs; walking back up skips them too. So the Session tab never opens and its Clear button cannot be
  reached. Two causes, both measured: nothing puts the highlight on that row when moving **down** (only
  upwards from the tab content below it, though the design note above the code promises the downward way too),
  and once the panel settles the row sits below the question box's top edge, drawn off the visible area.
  Evidence `workshop:test-evidence/plan62-main-tab-pass-2026-09-21.json`.

  **Closed 2026-09-21, fixed and proven on the Deck the same night.** Fixed in commit `29ca207`. Evidence
  `workshop:test-evidence/plan63-SESSION-TAB-01.json`. Walking down from Show details now lands on the This
  answer / Session tabs row, and the Session tab opens with its rows reachable. The cause: the four downward
  focus handlers above the tabs row were written before that row existed and were never taught about it; the
  upward handlers already knew about it. **The entry's second recorded cause did not reproduce:** the row
  measured 45 pixels clear of the bottom bar, and each session row walked into measured nothing covered. The
  likely reason is that the row had never taken focus before, so the existing lift that pushes a focused
  control clear of the bar never ran for it.

### With Show details open, the chip row cannot be reached by the D-pad (closed 2026-09-21)

- ★ `[focus]` **With Show details open, the chip row cannot be reached by the D-pad** — **OPEN, measured
  2026-09-16 on two separate builds.** Down from Show details skips the whole chip row and lands on the
  Session context bar; only the first chip can ever be read. It worked before this regression — the closed
  CONTEXT-LADDER-01… 03 check (verified on the Deck 2026-09-05) had Down entering the chip row and Up walking
  back out. [Detail](roadmap-details-closed.md#with-show-details-open-the-chip-row-cannot-be-reached-by-the-d-pad).

  **Closed 2026-09-21, fixed and proven on the Deck.** Fixed in commit `3daa21e`. Evidence
  `workshop:test-evidence/plan63-DETAILS-LADDER-01.json`. With the panel open, Down now reaches the row of
  chips. Before, that press threw the highlight out of the panel onto a suggestion chip in the bottom bar
  while the chips sat 150 pixels above, untouched. Cause: the chips were reached by searching the page for
  their class and then calling a shared focus helper that refuses to mark a genuine Steam control as
  focusable — that stamp is what dropped a permissions row out of Steam's navigation on 4 September. The chip
  row is exactly that kind of control, so the helper honestly reported it had moved nothing, and Steam's own
  navigation took over. The helper's own comment had named this row as the case nobody had measured. The chip
  row now hands back its own element and is focused by name, the same way the tabs row above it already was.

### The check everyone runs before a commit has been failing on a clean tree since at least 18 September (closed 2026-09-21)

- ★★ `[platform]` `[QA]` **The check everyone runs before a commit has been failing on a clean tree since at
  least 18 September** — **OPEN, found 2026-09-20.** Nothing a person using the plugin would notice. Seven
  measured things sit worse than their best and three are past a hard limit: the roadmap is 121 KB against a
  100 KB limit, the testing rows 177 against 165, and the neutral guide 27 against 24. That guide says every
  check passes on a clean tree and any failure is a regression, so anyone starting work is told a wrong thing.

  **Closed 2026-09-21, fixed across commits `3b60dff`, `f9684e6`, `b389561`, `cc727dc` and `380bc09`.**
  `python scripts/verify.py --quick` now reports PASS on a clean tree. The numbers: roadmap 131.4 KB down to
  89.8 (limit 100); testing rows 190.2 down to 114.1 (limit 165); the guide 27.2 down to 22.6 (limit 24).
  Nothing was deleted — it moved to the archive files and is linked. The four code numbers were fixed rather
  than re-recorded: files over 400 lines 29 back to 27, things the main screen hands its tabs 216 back to
  215, copy-pasted lines in the app 929 down to 913, copy-pasted lines in the back-end tests 2243 down to
  1801.

### The licence filter now hides models the old Policy buttons never did (closed 2026-09-21)

- ★★ `[ollama]` **The licence filter now hides models the old Policy buttons never did — needs the
  maintainer's word** — **OPEN, found 2026-09-20, waiting on the maintainer to confirm this is what they
  wanted.** On the default "open source only" choice the AI models list now shows 17 of 26 models, where
  before all 26 were always listed. A filter that filters is a fair reading of the brief, but a third of
  the catalogue changing on the default setting needs the maintainer's own word before it counts as settled.
  [Detail](roadmap-details-closed.md#the-licence-filter-now-hides-models-the-old-policy-buttons-never-did).

  **Closed 2026-09-21 (D115).** The maintainer answered: keep it, a filter should filter. It closes as
  wanted behaviour, not as a fix. 17 of 26 models show on the default setting, by design.

### Pressing B while the reasoning display's Show details panel is open does not close it (closed 2026-09-21)

- ★ `[focus]` **Pressing B while the reasoning display's Show details panel is open does not close it** —
  **OPEN, found 2026-09-17 by the automated rig, during the reasoning-display device measurement.** Steam's
  own Back instead moves the highlight up to the tab row; the reply has no B handling for this panel today.
  Needs a decision on whether B should close the panel, or this counts as accepted behaviour. Evidence
  `workshop:test-evidence/plan57-M-fold-row-and-live-block.json`.

  **Closed 2026-09-21 (D115).** The maintainer answered: accepted as it is. Closed as accepted behaviour, no
  code.

### Walking up from the question box skips every reply row (closed 2026-09-21)

- ★ `[focus]` **Walking up from the question box skips every reply row** — **OPEN, found 2026-09-18.** Pressing
  Up from the question box goes straight to Clear, Retry, the earlier-chats row and the tab bar; a reply's own
  rows — Show details, Read aloud, the thumbs and the notes block — are reached only by walking down onto them.
  **Re-measured on the Deck 2026-09-21, build `3daa21e`: still happens.** Measured path: the ask button, then
  Attach screenshot, then Choose AI character, then the suggestion chip, then the chat slot row — the whole
  reply skipped. Evidence `workshop:test-evidence/plan58p1-M-hk-boss-before.json`,
  `workshop:test-evidence/plan58p1-QA-NOTES-BLOCK-01.json`, `workshop:test-evidence/plan63-DETAILS-LADDER-01.json`.

  **Closed 2026-09-21, fixed and proven on the Deck.** Fixed in commit `2ecd804`. Evidence
  `workshop:test-evidence/plan63-UP-INTO-REPLY-01.json`. Up from a suggestion chip now lands on the answer above.
  Measured before: fourteen stops going down, six coming back up. Cause was a leftover — Up aimed at the
  session context strip, which plan 62 folded into the Show details panel and removed, so that attempt
  silently failed on every press and the fallback to the chat row ran every time.

### A new setting can quietly stop working in one place, because the list of settings is written out by hand several times over (closed 2026-09-21)

- ★ `[ui]` **A new setting can quietly stop working in one place, because the list of settings is written out by hand
  several times over** — **OPEN, found while explaining the code 2026-09-14.** The settings code repeats its fifty-odd
  setting names in several separate places in the same file. Miss one and nothing breaks visibly; that setting just stops
  being saved or loaded in one situation while working fine everywhere else. It has already happened once, to four
  settings. Tracked as "places the settings field list is repeated", at 7 against a target of 1.

  **Closed 2026-09-21, fixed in commit `3d721b6`.** The measured count went from 7 to 0, past its target of 1.
  There is now one table naming each setting once and everything else is built from it; removing a setting
  from that table stops the build compiling and fails two tests on their own. No Deck check applies — this is
  a code-health entry, and the measurement plus the two deliberate break-and-watch runs are the proof.

### The AI models screen closes instead of doing anything — A on almost any control shuts it (closed 2026-09-21)

- ★★★ `[ollama]` `[focus]` **The AI models screen closes instead of doing anything — A on almost any
  control shuts it** — **OPEN, found on the Deck 2026-09-21, blocks the whole screen.** Pressing A on the
  Filters button closes the screen and the filters never appear; pressing A on a model's tick box closes it
  too, so nothing can be ticked to download. The Advanced link works, and it is the only control carrying an
  explicit gamepad handler — 13 others have none, so their press falls through to the screen's own OK, which
  closes it. Evidence `workshop:test-evidence/plan62-MODELS-FILTERS-01-A-closes-screen.json`.

  **Closed 2026-09-21, fixed and proven on the Deck.** Fixed in commit `ec4d007`. Evidence
  `workshop:test-evidence/plan63-MODELS-FILTERS-01.json`. Six A presses on three different controls and the
  screen stayed open every time. Cause: the screen is a confirm box with its own OK; thirteen controls
  carried only a mouse-click handler, which does nothing to stop a controller's A press, so every press fell
  through to that OK. All thirteen now handle the press, sharing one helper. This also unblocks the filters
  feature shipped 2026-09-20, which had never once been usable.

## Moved from the roadmap 2026-09-22

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-22 during plan 63's final bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

### The pinned test sentences stop showing after the first question (closed 2026-09-22)

- ★ `[chips]` `[QA]` **The pinned test sentences stop showing after the first question** — **VERIFY, PARTLY
  fixed in `3d721b6`.** This was filed as a test-rig problem, but it is not only that: the plugin kept its own
  copy of every setting in memory and wrote the whole copy back after any small change, and the back end also
  saves settings by itself during ordinary use — when a question matches a built-in command phrase, and when a
  knowledge-base download finishes in the background. Either of those could silently undo a setting nobody
  touched, so a real person could lose a setting they never changed. **That part is fixed:** the automatic save
  now sends only what actually changed. **Still unknown:** whether the pinned-sentence chip itself still drops
  back to everyday suggestions after one question — that lives in the chip-picking code, which this fix did
  not touch. Row **PINNED-SENTENCES-01**. Owed: edit the settings file, reload the plugin once (both should be
  left alone by it now), and if the chip still misbehaves, close and reopen the panel — the file is no longer
  being damaged, so a reopen should bring the pinned sentences back.

  **Closed 2026-09-22, does not reproduce on a build carrying the settings fix.** Evidence
  `workshop:test-evidence/plan63-PINNED-SENTENCES-01.json`. A question was sent from a pinned chip — the bug's
  exact trigger — and the chip still offered pinned sentences afterwards: it read as marked TEST right after
  the question was sent, and it rotated to a different pinned sentence within 24 seconds, so the rotation is
  still reading the pinned list rather than holding one leftover. **Two limits carried forward, not settled by
  this run:** it covers one sitting and one question, where the original report described the chip failing for
  the rest of a sitting; and it is not proven that the settings fix is what actually cured it — what is proven
  is that the symptom is gone on a build that carries that fix.

## Moved from the roadmap 2026-09-23

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow A part 1 bookkeeping pass —
copied line for line from this session's Verify or Bugs entry, nothing reworded, with the closing note added
at the end of each._

### The Show details chip ladder is not a D-pad stop (closed 2026-09-23)

- ★★ `[focus]` **The Show details chip ladder is not a D-pad stop** — **VERIFY, fixed 2026-09-21** by the
  same fix that let Down reach the chip row (commit `3daa21e`). With the panel open, the row of chips now
  takes the highlight. **Still owed:** this entry's own, narrower claim — that no chip beyond the first can
  be selected, only read — was not tested on the Deck. Walk left and right across the chips with the panel
  open and confirm the active chip changes. Evidence `workshop:test-evidence/plan63-DETAILS-LADDER-01.json`.

  **Closed 2026-09-23, confirmed on the Deck.** With the panel open, every Left and Right press changed the
  lit chip, 12 of 12 (chip 1 to 7 and back), and the ring never left the ladder. Evidence
  `workshop:test-evidence/plan64-DETAILS-LADDER-01.json` (+ `.png`), saved replay check
  `workshop:checks/plan64-DETAILS-LADDER-01.json`. **A new, narrower bug was found in the same pass:** entering the
  ladder at its first chip leaves the chip row and its "Chip 1 of 7" counter above the visible area — filed
  separately in Bugs.

### Walking down from the chat row skips the whole answer (closed 2026-09-23)

- ★★ `[focus]` **Walking down from the chat row skips the whole answer** — **OPEN, measured on the Deck
  2026-09-21.** Down from the chat slot row lands on the "10 earlier" pill, then jumps past the question, the
  thinking line, every answer section, Read aloud and Show details, landing on the notes block. The same
  stops are reachable walking down from Retry, so the reply is walkable — just not entered from above. Close
  kin to **Walking down a reply and walking back up visit different stops** (row REPLY-STOPS-MIRROR-01),
  re-measured on this same build and still happening. Evidence `workshop:test-evidence/plan63-DETAILS-LADDER-01.json`.

  **Closed 2026-09-23, no longer reproduces.** Measured on the Deck with the details panel both closed and
  open: Down from the "17 earlier" pill now goes to Retry, the question row, Show reasoning, the answer, Read
  aloud, Show details — every stop, in order. Evidence
  `workshop:test-evidence/plan64-REPLY-STOPS-MIRROR-01.json`. Most likely fixed by the Up-into-reply work of
  2026-09-21; no specific commit is claimed for this fix.

### The blinking cursor in the question box does not line up with the placeholder text (closed 2026-09-23)

- ★ `[ask]` **The blinking cursor in the question box does not line up with the placeholder text** —
  **VERIFY, fixed 2026-09-21 (plan 63, commit `ce7abfc`).** The hint text was drawn at 10 pixels while the
  real cursor uses the box's own 12; the hint now matches. Owed: **the maintainer's own eye.**

  **Closed 2026-09-23, measured fixed on the Deck.** The placeholder text reads 12 pixels and the caret reads
  12 pixels, so the old 10-vs-12 mismatch is gone. Evidence `workshop:test-evidence/plan64-BYEYE-01.json`,
  screenshots `plan64-BYEYE-01-askbar-caret.png`, `plan64-BYEYE-01-askbar-ring-on-box.png`. The maintainer's
  own glance is still welcome, from those screenshots.

### The Decky plugin icon does not match the tab bar's bonsai icon (closed 2026-09-23)

- ★ `[ui]` **The Decky plugin icon does not match the tab bar's bonsai icon** — **VERIFY, fixed 2026-09-21
  (plan 63, commit `23c114a`).** Three separate bonsai drawings existed; the one Decky shows for the plugin
  now uses the real logo, the same one the tab bar draws. Owed: a look at both side by side.

  **Closed 2026-09-23, confirmed on the Deck.** Decky's own plugin list and the tab strip show the same
  bonsai drawing, at 26 and 22 pixels. Screenshots `workshop:test-evidence/plan64-BYEYE-01-decky-list-icon.png`,
  `plan64-BYEYE-01-tab-strip-icon.png`. Steam's own side rail shows no bonsAI icon at all; Decky's list is
  where the plugin icon actually appears.

### The very first model ticked in a fresh download picker starts downloading right away (closed 2026-09-23)

- ★★ `[ollama]` **The very first model ticked in a fresh download picker starts downloading right away** —
  **VERIFY, fixed in `ec4d007`.** The cause was bigger than the report: Decky's buttons render as form submit
  buttons and the screen sits inside Steam's own form, so any click that did not cancel its default action
  submitted that form and took the screen's Done path — true of twelve of its thirteen controls. This exact
  fault was found and fixed once before, in the try-order picker, on 2026-09-04. Row **PULL-FIRST-TICK-01**.
  Owed: open the picker fresh, tick the very first model, confirm it only queues rather than starting. **Its
  second half — a model pulled this way never joins the saved try order — is NOT fixed; that lives in the back
  end.**

  **Closed 2026-09-23 for the part that was fixed, confirmed on the Deck.** Ticking the first tickable model
  (the literal first row is the installed model, which carries a "Use for Ask" star instead of a tick) only
  queued it — "Queue 1 · 3.2 GB", footer "Pull selected (1)" — nothing downloaded, and Ollama's own folder was
  unchanged. Evidence `workshop:test-evidence/plan64-PULL-FIRST-TICK-01.json` (+ `.png`). **The second half is
  not fixed** — a model pulled this way still never joins the saved try order — and stays open as its own,
  smaller bug entry.

### The vision try-order picker writes settings even when nothing changed (closed 2026-09-23)

- ★ `[ollama]` **The vision try-order picker writes settings even when nothing changed** — **VERIFY, fixed in
  `ec4d007`.** Row **ROUTING-NOOP-SAVE-01**. Owed: open the picker, press Done without moving anything, and
  confirm the settings file is untouched.

  **Closed 2026-09-23, confirmed on the Deck.** The settings file's hash was identical before and after
  pressing Done with nothing moved, and the file's saved date did not change. Evidence
  `workshop:test-evidence/plan64-ROUTING-NOOP-SAVE-01.json`.

### Closing the AI models screen could leave the D-pad ring on Steam's own side rail, outside the plugin (closed 2026-09-23)

- ★★ `[ollama]` `[focus]` **Closing the AI models screen could leave the D-pad ring on Steam's own side
  rail, outside the plugin** — **VERIFY, B half passed on the Deck 2026-09-23.** On the screen (which opens
  with the Filters panel showing), the first B closes only that panel; the second closes the whole screen
  with the ring landing back on "Manage AI models…", fully visible, and the next shoulder press still
  switches tabs. **The Done half could not run** — a separate D-pad bug (Down from the last model went
  nowhere) blocked reaching Done during this pass — so this row stayed in Verify. Row
  **MODELS-HUB-RETURN-01**. Evidence `workshop:test-evidence/plan64-MODELS-HUB-RETURN-01.json`.

  **Closed 2026-09-23, both halves confirmed on the Deck.** With the Down-from-last-model bug fixed the same
  evening, the Done half could now run: Down walks Filters, the four model rows and then Done (fully
  visible); pressing A on Done closes the screen with the ring back on "Manage AI models…". Evidence
  `workshop:test-evidence/plan64-MODELS-HUB-RETURN-01-try2.json`, saved check
  `workshop:checks/plan64-MODELS-HUB-RETURN-01-down-to-done.json`.

### On the AI models screen, Down from the last model went nowhere (closed 2026-09-23)

- ★★ `[ollama]` `[focus]` **On the AI models screen, Down from the last model went nowhere** — **VERIFY,
  found and fixed on the Deck 2026-09-23.** Done and Pull selected could not be reached by D-pad, even
  though Done was fully on screen below. Cause: the last row looked for a footer button labelled "Pull
  selected", which reads "Done" on this screen until something is queued, so the press found nothing and
  was swallowed. Fixed in commit `11029d5`; a Deck re-check was running.

  **Closed 2026-09-23, confirmed on the Deck.** Down from the last row now lands on Done; with a model
  ticked it lands on "Pull selected (1) · 3.2 GB" instead. Evidence
  `workshop:test-evidence/plan64-MODELS-HUB-RETURN-01-try2.json`.

### B while typing a model name by hand looks likely to back out of the whole AI models screen (closed 2026-09-23)

- ★ `[ollama]` `[focus]` **B while typing a model name by hand looks likely to back out of the whole AI
  models screen** — **VERIFY, half passed on the Deck 2026-09-23.** On an empty box, B closed only the small
  typing box; the models screen stayed open and the ring returned to the chip. **Still owed:** whether B
  also clears already-typed text — the first try looked at the wrong window, since the typing box is drawn
  in Steam's own main window, not the plugin's page; a corrected check was running. Row **MODELS-TYPE-B-01**.
  Evidence `workshop:test-evidence/plan64-MODELS-TYPE-B-01.json`.

  **Closed 2026-09-23, confirmed on the Deck.** Typing a name by hand with the corrected script ("VERIFIED",
  the tag "zzz-plan64-test-tag"), walking the ring onto the box without pressing A, then pressing B: the
  small box closed, the AI models screen stayed open, and the box was empty when reopened. **The on-screen
  keyboard was never opened during this check**, so whether Steam's own keyboard would swallow the B press
  first is still unknown. Evidence `workshop:test-evidence/plan64-MODELS-TYPE-B-01-try2.json`.

### Typed text ran off the right edge of the panel at the bigger UI size (closed 2026-09-23)

- ★★ `[ask]` `[layout]` **Typed text ran off the right edge of the panel at the bigger UI size** — **VERIFY,
  found and fixed on the Deck 2026-09-20.** The mirror drawing your typed question was 24 pixels wider than
  its own box, so the end of a line sat 23 pixels outside the panel. Only at the biggest size; nothing
  overflowed at the default. Its width had been written a frame too early and nothing re-measured, because
  the size change does not change the column's width. Row **UI-SIZE-01**, not seen on the Deck — recorded as
  blocked by deploying, **which was wrong: six deploys went through on 2026-09-21, so this was simply owed.**
  Evidence `workshop:test-evidence/plan62-UI-SIZE-outside-handheld.json`.

  **Closed 2026-09-23, confirmed on the Deck.** At Couch size (1.18×) with a long sentence typed, the box and
  both copies of the typed text measure 274.67 pixels wide and end at 347.33 pixels across, inside the
  panel's own edge at 348; the text wraps to 3 lines, with its last letter at 337.4 pixels. The old 23-pixel
  overhang is gone, and the same widths hold at Handheld. Evidence `workshop:test-evidence/plan64-UI-SIZE-01.json`,
  screenshot `plan64-UI-SIZE-01-couch.png`.

### The UI size setting barely changes anything (closed 2026-09-23)

- ★★★ `[ui]` **The UI size setting barely changes anything** — **VERIFY, fixed 2026-09-21 (plan 63, commit
  `03bfc02`).** The Desktop stop is gone since it always drew the same as Handheld; an old saved Desktop
  setting now loads as Handheld with no visible change. Automatic itself stays, on purpose. Owed: confirm
  the slider snaps between exactly two stops and never shows Desktop.

  **Closed 2026-09-23 for what this row owed, confirmed on the Deck.** The slider has exactly two stops,
  Handheld and Couch, and the word "Desktop" appears nowhere in the slider or the UI scale section. Evidence
  `workshop:test-evidence/plan64-UISIZE-TWO-STOPS-01.json`. **One further check could not run on the Deck this
  pass:** an old saved "desktop" value loading as Handheld. Setting that up needed an SSH edit to the Deck's
  settings file, and Claude Code's own automatic permission check refused it. That case is covered instead
  by a written test that pins the same result — `src/data/uiScaleProfile.test.ts`, the test
  "normalizeUiScaleProfileId redirects a legacy 'desktop' save to handheld, same scale as before".

  **Also run on the Deck 2026-09-23 (flow H), PASS.** With the old "desktop" value written into the
  settings file by hand, the panel loads reading Handheld, never Desktop, and the Main tab's question box
  and Ask button measure exactly the same as the ordinary Handheld reading — nothing moved or resized.
  Evidence `workshop:test-evidence/plan64-UI-SIZE-DESKTOP-VALUE.json`.

_The five entries below were moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow B
bookkeeping pass — copied line for line from this session's Verify or Bugs entry, nothing reworded, with the
closing note added at the end of each._

### The AI models screen's Done and Cancel button could fall off the bottom of a long model list, and the list itself did not use all the room it had (closed 2026-09-23)

- ★★ `[ollama]` `[layout]` **The AI models list fills the room its popup body has, not a separate smaller
  cap of its own** — **VERIFY, unclear on the Deck 2026-09-23.** Under the default filters, all 4 rows show
  with nothing to scroll, so the taller cap was never actually reached. With the long list showing (25 rows),
  about 7 rows were visible at once, but Done and Cancel then sat below the visible edge of the screen — a
  second, kin bug, also closed below. Row **MODELS-LIST-CAP-01**. Evidence
  `workshop:test-evidence/plan64-MODELS-LIST-CAP-01.json` (+ `.png`), then
  `workshop:test-evidence/plan64-MODELS-LIST-CAP-01-try2.json` once the cap was re-set.

  **Closed 2026-09-23, confirmed on the Deck with a third run (try3).** With the Filters panel open and all
  25 models showing: the title sits at 90 to 118 pixels down the screen and Done/Cancel at 418 to 458, both
  fully inside the visible 40-to-492 area; the scrolling list itself is capped at 264 pixels, showing three
  model rows at once. One oddity worth a line for the maintainer: the first A press on the Filters button did
  nothing, and the second closed the panel. It shows three model rows at once, not the seven of the first
  fix, because that room went to keeping Done and Cancel on screen instead; more rows would need a layout
  change, such as shorter rows. Evidence `workshop:test-evidence/plan64-MODELS-LIST-CAP-01-try3.json`
  and two screenshots.

### Down from the question box while a reply is arriving used to do nothing, and Stop was hard to find by D-pad (closed 2026-09-23)

- ★ `[ask]` `[focus]` **Down did nothing for the whole time an answer was arriving** — **VERIFY, fixed
  2026-09-20.** After pressing Ask, Down did nothing at all until the answer finished, even though the Stop
  button was live and reachable by Right the whole time. Down now goes to Stop instead. Row
  **ASKBAR-DOWN-TO-STOP-01**. A twin bug, also closed below, said the same route was hard to find by D-pad. [Twin's detail](roadmap-details-closed.md#reaching-the-stop-generation-button-by-d-pad-while-a-reply-is-streaming-is-hard-to-find).

  **Closed 2026-09-23, confirmed on the Deck.** While a reply was arriving, Down from the emptied question
  box landed on Stop; Right, Right also did. After the reply finished, the same presses went back to Ask and
  the voice button, as before. By-eye note left for the maintainer: in the screenshot the Stop icon looks
  grey rather than red, and its ring touches the panel's right edge (x 347 against a 348-pixel panel).
  Evidence `workshop:test-evidence/plan64-ASKBAR-DOWN-TO-STOP-01.json` (+ `.png`).

### Up from the Retry icon does not return to the answer (closed 2026-09-23)

- ★ `[focus]` **Up from the Retry icon does not return to the answer** — **OPEN, confirmed on the Deck
  2026-09-17:** on a stopped reply, Up from Retry skipped past the kept answer and jumped straight to the
  earlier-turns pill instead of the answer's last section.

  **Closed 2026-09-23 as no longer applying.** Retry now sits above the answer, because the layout around it
  changed since this bug was filed. Measured on the Deck: Up from Retry now lands on the "19 earlier" button,
  and Down from there comes back to Retry — the two moves mirror each other, which is what this row always
  asked for.

### The no-game branch menu leaks its template (closed 2026-09-23)

- ★ `[reply]` **The no-game branch menu leaks its template** — **VERIFY, fixed in `f11220d`.** Row
  **NOGAME-MENU-01**. Owed: with nothing running, ask a question in Strategy mode that never names a game,
  and confirm the menu either does not appear or names a real place — never the literal words THIS GAME.

  **Closed 2026-09-23, confirmed on the Deck.** A Strategy question that never named a game got a real
  two-choice menu ("Exploring the starting area…", "Focusing on early combat…"); the literal words "THIS
  GAME" appear nowhere. One thing worth knowing: the two choices name kinds of start, not a real place.
  Evidence `workshop:test-evidence/plan64-NOGAME-MENU-01.json` (+ `.png`).

### A new chat shows the previous chat's last reply until the panel is reopened (closed 2026-09-23)

- ★★ `[chat]` **A new chat shows the previous chat's last reply until the panel is reopened** — **VERIFY,
  fixed in `163ff16`.** Row **CHAT-GHOST-REPLY-01**. Owed: switch to a brand-new chat right after a reply
  finishes elsewhere, four times over to match the four sightings, and see it blank from the first frame with
  no reopen needed.

  **Closed 2026-09-23, confirmed on the Deck.** All four new chats were empty from the first change logged
  after switching. **A related, new bug was found in the same pass:** a brand-new chat can briefly show the
  *previous* chat's question (not its reply) for about 40 seconds — filed separately in Bugs, with a fix
  already being built this session. Evidence `workshop:test-evidence/plan64-CHAT-GHOST-REPLY-01.json`.

_The three entries below were moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow
C bookkeeping pass — copied line for line from this session's Verify entry, nothing reworded, with the
closing note added at the end of each._

### The credit line under a reply never names a note with no source page, or a shared tip (closed 2026-09-23)

- ★ `[KB]` **The credit line under a reply never names a note with no source page, or a shared tip** —
  **VERIFY, fixed 2026-09-21 (plan 63, lane G, commit `81a86a4`).** Such notes were dropped before the
  line was built; now grouped under "No source page" instead. Owed: a reply built on one of bonsAI's own
  notes should now name it.

  **Closed 2026-09-23, confirmed on the Deck.** Under a Hades reply about the Bone Hydra, the open notes
  block named each of bonsAI's own hand-written notes — "Weapon choice · From bonsAI's own note", "Theseus
  and Asterius · From bonsAI's own note", "Heat and the Pact of Punishment · From bonsAI's own note" — and
  the words "no source" appear nowhere on the header. The exact wording differs from the runbook's guess
  ("From bonsAI's own notes, no source"); worth the maintainer's own confirmation that "From bonsAI's own
  note" is the wording wanted. **Still not seen:** commit `4ce37bc`'s own change, a shared tip's source page
  reaching the credit line, since no shipped tip carries a source page yet. Evidence
  `workshop:test-evidence/plan64-CREDIT-LINE-NO-SOURCE.json` (+ `.png`).

### "Not in my notes" line (closed 2026-09-23)

- ★★ `[KB]` **"Not in my notes" line** — **VERIFY, built and shipped 2026-09-07, device check failed the
  same day.** The line should show when a question the notes truly do not cover; for months nothing could
  make it appear. **Shown for the first time on 2026-09-19**, on a Half-Life 2 question the notes do not
  cover, but the wording is not quite right and a note card wrongly appeared under it at the same time. Row
  **W2-R5**.

  **Closed 2026-09-23, confirmed on the Deck.** Asking what year Half-Life 2 came out (a question the notes
  do not cover) got the line reading exactly "Not in my notes — this answer is from the model's own
  knowledge.", with no note card and no notes block anywhere on the reply; the log shows 0 notes searched
  and 0 attached. The Down walk through the whole reply is unbroken, no loop, with only the two long-known
  corner-icon false alarms (the question row behind Retry, an answer section behind Copy). Evidence
  `workshop:test-evidence/plan64-W2-R5.json`, saved check `workshop:checks/plan64-W2-R5-down-walk.json`.

### Thinking line fixes from 2026-08-07/08 (closed 2026-09-23)

- ★★ `[reply]` **Thinking line fixes from 2026-08-07/08** — **VERIFY.** Emoji upright, lazy status tag
  survives, no bare-emoji phase changes, one writer. Five of seven rows passed on the Deck by 2026-09-17.
  Left: **THINKING-SANITIZE-01** and **THINKING-EMOJI-CLUSTER-01**, which close after five clean,
  differently-worded tries on the Deck (D116 #6), since the unit tests already cover the fix. Four of five
  clean tries were done by 2026-09-23, the fifth spoiled by an unrelated model crash on a screenshot
  attachment.

  **Closed 2026-09-23, confirmed on the Deck with the fifth clean try.** A fresh, differently-worded
  question with no attachment: the status line showed words from 7.5 seconds after the press until live
  reasoning took over at 20.1 seconds, never blank at any point; all three phase lines it passed through had
  words, none emoji-only. Five of five clean tries now pass for both rows, so all seven rows this entry
  covers are done. Evidence `workshop:test-evidence/plan64-THINKING-06.json` (with `-01.json` through `-04.json`
  from the earlier four clean tries).

_The three entries below were moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow
D bookkeeping pass — copied line for line from this session's Bugs or Verify entry, nothing reworded, with
the closing note added at the end of each._

### A brand-new chat shows the previous chat's question for about 40 seconds (closed 2026-09-23)

- ★★ `[chat]` **A brand-new chat shows the previous chat's question for about 40 seconds** — **OPEN, found
  on the Deck 2026-09-23; a fix is being built in this session.** Open an empty new chat and ask its first
  question: within about 70 milliseconds the previous chat's last question appears above the new one, stays
  35 to 41 seconds, and vanishes when the new chat's title changes. Seen 3 times out of 3. The saved chat
  files themselves are not affected. Screenshot
  `workshop:test-evidence/plan64-CHAT-GHOST-REPLY-01-leftover-question.png`.

  **Closed 2026-09-23, confirmed on the Deck.** Fixed in `996752c`. Two new chats, each recorded every 50 ms
  for 60 seconds right after their first question, showed 0 wrong question rows across 49 and 43 recorded
  changes — against 3 of 3 sightings the night before. Evidence
  `workshop:test-evidence/plan64-GHOST-QUESTION-01.json`.

### Walking onto an answer section taller than the view shows its end, not its start (closed 2026-09-23)

- ★ `[focus]` `[layout]` **Walking onto an answer section taller than the view shows its end, not its
  start** — **VERIFY, fixed in `a5684c7`.** Two answer sections, 308 and 375 pixels tall, were only 33%
  visible whichever way the D-pad walk reached them, and the view showed the lower end of the first one, so
  its opening lines sat above the screen. Owed: on the Deck, walk Down through a long answer and confirm a
  section taller than the space above the dock shows its first line when the ring lands on it.

  **Closed 2026-09-23, confirmed on the Deck.** Two sections, 325 and 258 pixels tall against a 201-pixel
  band: walking Down, both landed with their top at the scroll area's own top (88 and 89 against 88).
  Walking Up, the first one to arrive showed its end first, then scrolled back to show its first line.
  Evidence `workshop:test-evidence/plan64-TALL-SECTION-01.json` (+ `.png`), saved check
  `workshop:checks/plan64-TALL-SECTION-01.json`.

### Walking a reply with the D-pad while it is still being written loses the highlight (closed 2026-09-23)

- ★★ `[focus]` `[reply]` **Walking a reply with the D-pad while it is still being written loses the
  highlight** — **OPEN, found 2026-09-18.** The view keeps following new text as it streams in, and the
  highlighted control scrolls off screen with it: six of eight stops on one walk were not visible, and
  walking back down looped instead of reaching the bottom. Evidence
  `workshop:test-evidence/plan61-QA-FREE-PLAY-01-streaming.json`. **A fix landed 2026-09-23 (`7b9447e`); two
  Deck tries are still inconclusive** — both walks saw only one stop while text was arriving, since the
  reply finished within 15 seconds each time. **Sighting, 2026-09-23:** on one walk while an Ask was
  running, Up skipped over the chat row entirely. Evidence
  `workshop:test-evidence/plan64-QA-FREE-PLAY-01-streaming.json`,
  `workshop:test-evidence/plan64-QA-FREE-PLAY-01-streaming-try2.json`.

  **Closed 2026-09-23, confirmed on the Deck with a recorded walk.** With the ring already inside the
  answer as it kept growing, the view held its scroll position still (431) while the scrollable height grew
  from 750 to 1,060 pixels — the first real Deck proof that the fix holds. **Two narrower problems split out
  of this same recording, each tracked as its own entry:** with the ring on the chat row instead, the view
  followed the answer and carried the row off the top of the screen (already fixed the same night,
  `ff62e8c`, closed below); and at the exact moment an answer finishes while it is being walked, the ring
  can vanish completely and the view jumps to the very end (closed below, and again in its own fuller
  entry further down this file). Evidence
  `workshop:test-evidence/plan64-STREAM-WALK-REC-01.json` (+ `.png`).

### Walking a reply with the ring on the chat row while it streams carries the row off screen (closed 2026-09-23)

- ★★ `[focus]` **Walking a reply with the ring on the chat row while it streams carries the row off
  screen** — **VERIFY, found and fixed the same night, `ff62e8c`.** With the ring on the chat row and the
  answer still being written, the view followed the growing answer and carried the chat row off the top of
  the screen (its position went from 14 pixels down to 183 pixels above the top). Evidence
  `workshop:test-evidence/plan64-STREAM-WALK-REC-01.json` (+ `.png`).

  **Closed 2026-09-23, confirmed on the Deck.** The fourth try of the same recorded streaming walk
  (`STREAM-WALK-REC-01`, flow H) held the view's scroll position steady while an answer kept growing and
  then finished, and testing-manual.md's free-play sweep row now treats this streaming case as fixed and
  closed. Evidence `workshop:test-evidence/plan64-STREAM-WALK-REC-01-try4-run2.json`.

### The view jumps to the end of an answer as it finishes, and the ring's place goes off screen (closed 2026-09-23)

- ★★ `[focus]` `[layout]` **The view jumps to the end of an answer as it finishes, and the ring's place
  goes off screen** — **VERIFY, fixed in `e241c5c`.** About 0.8 seconds after an answer finished, Down from
  the chat row put the ring on "40 earlier" as expected, but the view had already jumped to the very end of
  the answer, leaving the ring 656 pixels above the visible area — 0% visible. The fix makes the view bring
  the ring's own control back into view once an answer ends, instead of the end of the text. Evidence
  `workshop:test-evidence/plan64-QA-FREE-PLAY-01-streaming-try2.json`.

  **Closed 2026-09-23, confirmed on the Deck.** The fourth try of the recorded streaming walk
  (`STREAM-WALK-REC-01`, flow H) held the ring on its own section right through the answer finishing, with
  no jump to the end and no moment where the ring went missing — see the fuller "ring is lost" entry
  further down this file for the root cause. Evidence `workshop:test-evidence/plan64-STREAM-WALK-REC-01-try4-run2.json`.

### The Open Permissions jump lands one toggle above the one it was asked for (closed 2026-09-23)

- ★ `[focus]` **The Open Permissions jump lands one toggle above the one it was asked for** — **VERIFY,
  fixed in `af53b7d`.** Timed to the millisecond on the Deck 2026-09-23: the ring reached the right switch,
  then was pulled off it 22 ms later by the tab's own first button and never came back. The fix keeps
  re-taking the switch after that happens. Owed: the same timed walk on the Deck. Evidence
  `workshop:test-evidence/plan64-PERM-JUMP-01.json`.

  **Closed 2026-09-23, confirmed on the Deck with a second timed walk.** The ring reached the right switch
  2,736 ms after the button press, was still pulled to Back to Main 22 ms later, and this time came back to
  the switch about 100 ms after that — a brief flicker through "Back to Main," not a wrong landing. Evidence
  `workshop:test-evidence/plan64-PERM-JUMP-01-try2.json`.

### Download knowledge base needed two taps; the first did nothing visible (closed 2026-09-23)

- ★ `[kb]` **Download knowledge base needed two taps; the first did nothing visible** — **OPEN, reported
  2026-09-16, not reproduced.** Read in the code (`src/components/KnowledgeBaseSection.tsx`,
  `openStoragePicker`): the first press should open the storage-choice popup (internal or SD card) before
  anything downloads, and the second tap is what ran the download. Needs a run with the plugin log on.
  **Tried on the Deck 2026-09-17, blocked:** the knowledge base was already installed on that device, so
  there is no first-time download button to press. Still owed, on a Deck without the knowledge base
  installed. Evidence `workshop:test-evidence/plan57-QA-kb-download-two-taps.json`.

  **Closed 2026-09-23, confirmed on the Deck: this is how it is meant to work, not a bug.** With the
  knowledge base removed first, tap 1 opened the storage-choice picker (internal or SD card) at once, and
  tap 2, choosing SD card, started the download immediately. The library landed on the SD card, reading
  version 2026.09.18. Evidence `workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD.json` (+ two screenshots).

### Typing a made-up model name and pressing Pull said the pull started, not that it was refused (closed 2026-09-23)

- ★ `[ollama]` **Typing a made-up model name and pressing Pull says the pull started, not that it was
  refused** — **VERIFY, fixed in `f65ccfe`.** Typing a name the Ollama library does not have and pressing
  Pull showed the toast "Pull started — watch progress in Settings," not a refusal; the real cause was that
  the registry check could not tell "no such model" (a 404 from the server) apart from "no internet
  reached," so one made-up name read as an offline library and was waved through instead of refused. Row
  **PULL-MISSING-NAME-01**. Owed: type a made-up name and confirm the toast now says it was not found.
  **Could not run 2026-09-23 (flow E):** the name was typed into the box, but the session's usage-limit pause
  hit before Pull was pressed, and after the pause Steam's own highlight froze on the Ollama tab and would
  not move down far enough to reach it. Carried into flow G. Evidence
  `workshop:test-evidence/plan64-PULL-MISSING-NAME-01.json` (+ `.png`),
  `workshop:test-evidence/plan64-PULL-MISSING-NAME-01-try2.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow G):** typing `zzz-plan64-missing-model` and pressing Pull
  showed the toast "Pull not started," naming the tag it could not find and suggesting real ones in its
  place; nothing downloaded. The same run typed a real tag, `qwen2.5:1.5b`, and it downloaded normally,
  proving the fix does not block a real name. Evidence `workshop:test-evidence/plan64-PULL-MISSING-NAME-01-try3.json`
  (+ `.png`).

### Pressing Done on a popup could write old values back over something the back end had just changed, including a knowledge-base location (closed 2026-09-23)

- ★★ `[ollama]` `[KB]` **Pressing Done on a popup could write old values back over something the back end
  had just changed, including a knowledge-base location** — **VERIFY, found and fixed the same night,
  `9fdb7a4`.** The AI models screen, the try-order screen, the AI character picker and the UI scale Apply
  button each sent their whole copy of settings on save, so anything changed elsewhere since the screen last
  read settings was overwritten with the old value. Measured on the Deck: after a knowledge-base download
  saved its new SD-card location, pressing Done on the AI models screen wrote the old, already-deleted
  internal location back over it, and the tab offered to download the library again — a data-loss-shaped
  bug for anything saved between a screen opening and Done being pressed. Each popup now sends only what
  changed on that screen. Owed: after a library download, change a switch on the AI models screen and press
  Done, and confirm the Knowledge base section still reads Installed on the SD card. Evidence
  `workshop:test-evidence/plan64-ROUTING-MERGE-01-top.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow G, step 6 of the two-taps recheck):** without leaving the
  Knowledge base's Ollama tab, "Allow high-VRAM models in routing" was turned on and Done pressed on the AI
  models screen; the saved knowledge-base location still named the SD card and the section still read
  Installed. The switch was turned back off and confirmed saved false, leaving the Deck as it started.
  Evidence `workshop:test-evidence/plan64-KB-PATH-KEPT-ON-DONE.json`.

### The ring is lost when an answer finishes while you are walking it (closed 2026-09-23, flow H)

- ★ `[focus]` **The ring is lost when an answer finishes while you are walking it** — **VERIFY, fixed in
  `97cde97`.** Walking Down with the ring already inside an answer as it finishes used to vanish the ring
  completely and jump the view to the very end of the reply — the live answer was swapped for its saved
  copy, and the section holding the ring was destroyed with it. The saved answer now gets the ring on the
  matching section instead. A different, already-fixed case (`e241c5c`) kept the ring's own control and
  brought it back into view; this fix does the same job for a ring that had vanished outright. **Still
  FAILED on the Deck 2026-09-23 (try 3), with the fix above already on the build:** the ring vanished the
  same way, nothing had it once the answer finished, and the view jumped to the end again. **Real cause
  found and fixed the same night, `64b34a8`:** the answer bubble drew itself bare while still being
  written, then got wrapped with its Copy button once it finished — so at the exact moment it finished, the
  bubble changed shape underneath the ring and was rebuilt from scratch, and its sections were also named
  by what kind of piece they were rather than where they sat, so even a bubble that survived would have
  lost the ring anyway. Both are fixed: the bubble keeps the same shape throughout, and its sections are
  named by position instead. Evidence `workshop:test-evidence/plan64-STREAM-WALK-REC-01.json`,
  `workshop:test-evidence/plan64-STREAM-WALK-REC-01-try3.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow H, try 4).** Walking onto the answer's section while it
  was still being written and holding still there, the ring stayed on that same section once the answer
  finished (now numbered section 1 of 3), the view held the same scroll position for the next 20 seconds
  without jumping to the end, and a focus recording showed the ring never left the section at any point.
  Two small things for later, not a fail: right at the finish, the top 36 pixels of the section sat under
  the tab bar (about two thirds of it visible), and the recorded scroll position read its old value for one
  single frame before settling on the new one. Evidence
  `workshop:test-evidence/plan64-STREAM-WALK-REC-01-try4-run2.json` (the first attempt this pass was refused by
  Claude Code's own permission check before any press reached the Deck, `workshop:test-evidence/plan64-STREAM-WALK-REC-01-try4.json`).

### After downloading the knowledge base onto the SD card, the section still read "Not installed" for about a minute (closed 2026-09-23, flow H)

- ★ `[KB]` **After downloading the knowledge base onto the SD card, the section still read "Not installed"
  for about a minute** — **VERIFY, found and fixed the same night, `a34be74`.** The download marked itself
  finished before the new SD-card path was saved to settings, and the screen checks whether the library is
  installed only once, right when the download's own state turns to done — so that one check found nothing
  saved yet. Measured on the Deck: the section stayed on "Not installed" for about 60 seconds until the
  Ollama tab was left and reopened. **Still FAILED on the Deck 2026-09-23 (try 2), with the fix above
  already on the build:** the section kept reading "Not installed" with a Download button the whole
  download, watched without leaving the tab. **Real cause found and fixed the same night, `ba0bb0d`:**
  closing the storage-choice picker rebuilds the whole tab underneath it, and the piece of state that
  remembers a download is running, plus the check that polls for it, were both thrown away and never
  restarted — so the new tab read the library's status once, before install finished, and never again. A
  download that started is now remembered across the rebuild. Evidence
  `workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD.json`, `workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD-try2.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow H, try 3).** After removing the library and downloading
  it again to the SD card, the section read Installed — version 2026.09.18 — on the SD card path 0.44
  seconds after the log's own "installed at" line, without ever leaving the tab (the earlier try still read
  "Not installed" after 37 seconds). Left over, not fixed: when the storage-choice picker closes, the ring
  still jumps up to the Ollama tab's own icon instead of staying in the pane — the same tab rebuild as the
  fix above, an observation only. Evidence `workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD-try3.json`.

### A model already installed on the Deck had no row unless Essentials only was turned off (closed 2026-09-23, flow H)

- ★ `[ollama]` **A model already installed on the Deck had no row unless Essentials only was turned off**
  — **VERIFY, found and fixed the same night, `b26f536`.** Essentials only is meant to narrow the download
  list to three starter models, but it also hid any other installed model — found while warming up a model
  pulled for the PRELOAD-01 timing check. Installed models now keep their row regardless of the switch.
  Evidence `workshop:test-evidence/plan64-PRELOAD-01-try2-no-row.png`.

  **Closed 2026-09-23, confirmed on the Deck (flow H).** Opening Manage AI models… with a non-essential
  model installed and Filters left untouched, that model already had its own row, star and Remove button
  — no need to open Filters by hand. Evidence `workshop:test-evidence/plan64-PRELOAD-01-try3.json`.

### Pulling a typed-in model name closed the AI models screen and threw away an unsaved Advanced switch change (closed 2026-09-23, flow H)

- ★ `[ollama]` **Pulling a typed-in model name closed the AI models screen and threw away an unsaved
  Advanced switch change** — **VERIFY, found and fixed the same night, `2e6f6df`.** The screen holds the
  licence and Advanced switches as a draft until Done is pressed, but a typed-name pull closes the screen
  by itself, and that close skipped saving the draft. Measured on the Deck: turning on "Allow high-VRAM
  models in routing," then pulling a typed name, left the switch reading off again on reopening. Evidence
  `workshop:test-evidence/plan64-ROUTING-MERGE-01-top.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow H).** With "Allow high-VRAM models in routing" turned on
  and left as a draft, pulling `gemma3:27b` by typed name closed the screen as usual, and reading the
  setting straight afterward showed it saved as true. Evidence
  `workshop:test-evidence/plan64-ROUTING-MERGE-01-top-try2.json`.

### After a plugin reload, the Ollama tab said "Could not reach Ollama" and offered Install Ollama while Ollama was answering questions the whole time (closed 2026-09-23, flow H)

- ★★ `[ollama]` **After a plugin reload, the Ollama tab said "Could not reach Ollama" and offered Install
  Ollama while Ollama was answering questions the whole time** — **VERIFY, found and fixed the same night,
  `017c4f8`.** The tab's one automatic connection check can run before settings have loaded, while "Ollama
  on this Deck" still reads its default off, so it checked the saved network address instead — here the
  placeholder "192.168.1." — and failed. The check now re-runs once settings say Ollama runs on this Deck,
  and only the newest check may set what the tab shows. Evidence: plugin log line 2026-09-23 21:44:45,
  flow E of plan 64.

  **Closed 2026-09-23 for what a person sees, confirmed on the Deck (flow H).** With the Ollama tab open,
  reloading the plugin brought it back reading "Update AI & models," never "Install Ollama," on two
  separate reads. **One thing this fix does not reach:** the plugin log still writes one false
  `test_ollama_connection failed (non-loopback)` line right at start-up, before settings have finished
  loading — filed as its own small bug, below. Evidence
  `workshop:test-evidence/plan64-OLLAMA-TAB-AFTER-RELOAD.json`.

### Opening the "From the notes" block does not scroll it into view (closed 2026-09-23, flow H)

- ★ `[KB]` `[layout]` **Opening the "From the notes" block does not scroll it into view** — **VERIFY, cause
  found and fixed, `d305863`.** Most of its words used to stay behind the chip and the question box; the
  header measured 33%, then 17%, visible once opened. Found while checking whether the chip ladder inside
  the open block reaches by D-pad — that reply's block held three shared Deck tips and no ladder, so that
  question is still unanswered. Evidence `workshop:test-evidence/plan64-NOTES-BLOCK-LADDER.json` (+ `.png`),
  `workshop:test-evidence/plan64-NOTES-OPEN-SCROLL.json` (+ `.png`). **Cause measured 2026-09-23 with a
  scroll-write recorder:** the plugin asked, once, to scroll the header to the top of the pane — and
  Steam's own scroll area keeps 116 pixels clear at its own top, which that request honours, so the header
  was already exactly where it had been asked to go; the request was asking for the wrong place, not
  failing. Fixed by asking the pane directly to put the header's own top at the pane's own top, ignoring
  that reserved space, since nothing of ours is pinned there. Evidence
  `workshop:test-evidence/plan64-NOTES-OPEN-SCROLL-rec.json` (+ screenshot).

  **Closed 2026-09-23, confirmed on the Deck (flow H, try 2).** Opening the block brought its header to the
  top of the chat area: its top now ends 5 pixels below the scroll area's top, down from 116, with one
  scroll write from the plugin and nothing undoing it. 40% of the open block now shows above the dock,
  against 17% in the earlier pass. Evidence `workshop:test-evidence/plan64-NOTES-OPEN-SCROLL-try2-run2.json`
  (the first attempt this pass was refused by Claude Code's own permission check before any press reached
  the Deck, `workshop:test-evidence/plan64-NOTES-OPEN-SCROLL-try2.json`). **Also observed
  and not fixed:** after the storage picker on the knowledge-base download closes, the ring lands on the
  Ollama tab's own icon rather than inside the pane — same cause, an observation only, carried on the
  "Not installed" entry above rather than here.

### Removing a model did not take it out of the saved try order (closed 2026-09-23, flow H)

- ★ `[ollama]` **Removing a model did not take it out of the saved try order** — **Found on the Deck
  2026-09-23 (flow H).** Removing `qwen2.5:1.5b` through its row on the AI models screen left the saved
  text order reading `['qwen2.5:1.5b']`: Ask's first choice was a model no longer installed. The cleanup
  code for exactly this case already existed in the plugin and nothing called it. Evidence
  `workshop:test-evidence/plan64-PRELOAD-01-try3-timing.json`.

  **Fixed and confirmed the same night, `e5c8d91`.** After a successful remove, the plugin now drops the
  tag from both the saved text and vision orders. Confirmed on the Deck: with the Remove button working
  again after a reload, removing the model through its row left the saved order empty by itself. Evidence
  `workshop:test-evidence/plan64-PRELOAD-01-try4.json`.

## Moved from the roadmap 2026-09-19

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-19 once the maintainer's answers to plan 61 § 8
question 13 (D113) closed them — copied line for line from this session's Bugs and Verify entries,
nothing reworded, with the closing note added at the end of each._

### An open question's row is only partly visible behind the Retry corner icon (closed 2026-09-19)

- ★ `[layout]` **An open question's row is only partly visible behind the Retry corner icon** — **OPEN,
  seen at every visit 2026-09-15 evening.** With the newest turn open, the ring on the question's inner row
  reads 67% visible, covered by the Retry same-prompt icon in the corner. Evidence
  `workshop:test-evidence/plan55-QUESTION-COLLAPSE-RING-01.json` (step 1),
  `workshop:test-evidence/plan55-DRG-01d-second-question-send.json` (step 1). **Seen again in the free-play sweep
  2026-09-15**, at 78% visible behind the same icon, in both directions of the walk — the plugin's own rule
  counts a focused-but-not-fully-visible stop as a failure regardless of the percentage. Evidence
  `workshop:test-evidence/plan55-QA-FREE-PLAY-01-main-long-reply.json`. **Re-run on the Deck 2026-09-17: read
  fully visible** — the newest question read in full beside the Retry icon, with no cropping. Evidence
  `workshop:test-evidence/plan57-QA-QUESTION-COLLAPSE-RING-01.json`. No code change is on record that would
  explain the improvement, and it disagrees with the 67% and 78% readings above, so this stays open
  rather than closed on one clean run — a maintainer call on whether to trust it. **Read fully visible
  again on 2026-09-18,** at every sighting across a handful of walks on build `6d5b83f`. Evidence
  `workshop:test-evidence/plan61-question-row-retry-visibility.json`. The maintainer's call above still
  stands until the night's later walks are in.

  **Closed 2026-09-19 (D113):** the maintainer's call above is settled. The row read fully visible on
  every walk recorded, on 2026-09-17 and again on 2026-09-18, so this closes rather than waiting on more
  sightings.

### Clear all plugin data left three things behind (closed 2026-09-19)

- ★ `[platform]` **Clear all plugin data left three things behind** — **VERIFY.** Found 2026-09-05 when the maintainer
  asked for the wipe to be best-effort. Three flags remembering that the plugin had already warned about a knowledge base problem
  are spelled with an underscore where everything else uses a colon, and the wipe only looked for the colon. After wiping
  everything the plugin still believed it had warned you, so it stayed quiet when it should have spoken up. Fixed to match the
  bare word, which catches both spellings and clears the old ones off devices that already carry them. The New labels in the pull
  picker go with it. Three tests. Row **CLEAR-ALL-PREFIX-01**. **Run on the Deck 2026-09-16, once the
  maintainer's pre-authorised wipe (D105) went ahead:** every one of the eight plugin keys in the browser's own
  storage was gone afterwards, the New labels among them — a clean pass for everything the wipe had to remove.
  **The one thing this row was filed for stays unmeasured:** none of the three underscore-spelled flags this
  fix targets happened to exist on the Deck at wipe time, so the run could not show whether they, specifically,
  now go with the rest. Evidence `workshop:test-evidence/plan56-WIPE-01.summary.json`. The same wipe also removed
  the Deck's own local AI program and every model it had downloaded; a backup of settings and chats cannot
  bring those back, and Ask on this Deck is down until "Run AI on this Deck" is switched back on.

  **Closed 2026-09-19 (D113):** the maintainer chose to close this as proven by its tests, even though the
  three underscore-spelled flags were never on the Deck to prove the fix against directly and stay proven by
  their tests alone. If one of those flags is ever seen on a device again, note that it is there, wipe, then
  confirm it is gone, rather than reopening this entry.

### A checklist the model got wrong was left in the reply as raw JSON (closed 2026-09-19)

- ★★ `[focus]` **A checklist the model got wrong was left in the reply as raw JSON**, its own D-pad stop that did nothing — **VERIFY.**
  Fixed 2026-08-28: a rejected checklist block is dropped, as a rejected branch block already was. Owed: one sighting on device of a
  reply where it happens. Row **STRAT-CHECKLIST-JSON-01**.

  **Closed 2026-09-19 (D113):** closes as unit-tested, with a watch note — if a raw, unparsed checklist is
  ever seen in a real reply on the Deck, that is a new bug to file, not a reopening of this one.

### A Hades boss's note is spelled wrong, so spelling it right gets you told the plugin is guessing (closed 2026-09-19)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-19 once the Deck confirmed the fix on the corrected
library — copied line for line from this session's Verify entry, nothing reworded, with the closing note
added at the end._

- ★ `[KB]` **A Hades boss's note is spelled wrong, so spelling it right gets you told the plugin is guessing** —
  **VERIFY, fixed 2026-09-15, waiting on the maintainer to publish.** The note is titled Megaera now and the library
  was rebuilt and passed its own publish check, but pushing it to the two public download hosts was refused for the
  session by the tool's own permission, so the point release waits for the maintainer to run the publish step. Row
  **MEGAERA-01**: once the point release is installed from the Ollama tab's Update knowledge base, with Hades
  running, ask "How do I beat Megaera?" and check the note attaches with no "no close match" line. On the library
  still installed today, that line still appears. Evidence `workshop:test-evidence/plan55-HADES-NAMED-01.json`.
  **Tried 2026-09-18 with Hades running, blocked:** eight attempts to send the question all froze the
  highlighted control on the question box, so it was never sent. Evidence
  `workshop:test-evidence/plan61-MEGAERA-01.json`. **Tried again 2026-09-18: still blocked, but not by the freeze
  this time** — one question went through cleanly on the first try tonight, but the pinned test sentence for
  this exact question then stopped showing and never came back for the rest of the sitting (the new
  pinned-chip bug above), so this row has still never run on the corrected 2026.09.18 library. Evidence
  `workshop:test-evidence/plan61-MEGAERA-01-retry2.json`.

  **Closed 2026-09-19:** asked with Hades running, the correctly spelled question found her own note cleanly
  on the Deck, on the 2026.09.18 library, with no "no close match" line. Evidence
  `workshop:test-evidence/plan61-MEGAERA-01-retry3.json`. The public publish of the library to the two download
  hosts is still owed — see "Ten new games checked on the Deck, publish owed" on the roadmap, which stays.

---

### Attaching a screenshot puts a line of technical text at the bottom of the answer (2026-09-15, closed 2026-09-18)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once the Deck confirmed the fix — copied line for line
from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★ `[reply]` **Attaching a screenshot puts a line of technical text at the bottom of the answer** — **VERIFY,
  fixed 2026-09-15.** The line is gone from the reply; the counts it carried now go to the verbose log only.
  Row **ATTACH-DEBUG-01**: ask with a screenshot attached and check the answer ends with no bracketed debug
  line. **Tried on the Deck 2026-09-18:** the walk to the attach button stalled before a screenshot could be
  attached, so this is still not run. Evidence `workshop:test-evidence/plan61-ATTACH-DEBUG-01.json`. **Tried again
  on the Deck 2026-09-18, PASS:** a screenshot was attached and asked about, and the reply ended with no
  bracketed debug line. Evidence `workshop:test-evidence/plan61-ATTACH-DEBUG-01-retry.json`.

  **Closed 2026-09-18:** a clean pass on the Deck is what this row asked for. One side note for the
  maintainer, not a bug filed tonight: the plugin's own log shows the picture went to the model at full size,
  because the tool that shrinks pictures first is not installed on this Deck.

### The follow-up menu offered places from a different game than the one you asked about (2026-09-15, closed 2026-09-18)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once a second clean sighting confirmed the fix — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★ `[KB]` **The follow-up menu offered places from a different game than the one you asked about** — **VERIFY,
  fixed 2026-09-15, one sighting confirmed clean on the Deck.** Two bug entries, one cause: the two choices under a
  follow-up menu were word for word the worked example in the model's own instructions — Half-Life 2's train
  station and Ravenholm — which then told the model never to copy them. It copied them anyway, on Portal 2 and
  Hades questions among others. The example is now written so the model cannot copy it into a real answer, and a
  menu that still carries the example's words is dropped. Row **BRANCH-EXAMPLE-01**: ask a Strategy question about
  Portal 2 or Hades and check the menu under the answer names that game's own places. Last sighting before the
  fix: a Half-Life 2 menu under a Hades answer with Hades running
  (`workshop:test-evidence/plan55-BUG-hl2-menu-hades-running.json`, screenshot
  `screenshots/DeckCapture_20260915_204018_game.png`). **One clean sighting on the new build 2026-09-15**, a Deep
  Rock Galactic: Survivor question whose menu named its own classes with no Half-Life 2 words, evidence
  `workshop:test-evidence/plan55-BRANCH-EXAMPLE-01.json` — the copying was intermittent before the fix, so more
  sightings over the coming days are the real proof. **A second clean sighting on the Deck 2026-09-17:** a
  Hades question's follow-up menu named Hades' own places, no Half-Life 2 words. Evidence
  `workshop:test-evidence/plan57-QA-BRANCH-EXAMPLE-01.json`.

  **Closed 2026-09-18:** two clean sightings on two different days — Deep Rock Galactic: Survivor on 2026-09-15
  and Hades on 2026-09-17 — is the real proof this fix asked for. Any recurrence is a new Bugs entry rather than
  reopening this one.

### On the Deck's built-in screen, the ring's own stop for a whole reply sits mostly under the question box (2026-09-17)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-17 once the Deck QA worker's re-measurement showed the
gap closed — copied line for line from this session's Bugs entry, nothing reworded, with the confirmation
added at the end._

- ★ `[layout]` **On the Deck's built-in screen, the ring's own stop for a whole reply sits mostly under the
  question box** — **OPEN, found 2026-09-16.** A long reply is one D-pad stop for its whole body on this
  build; reaching it with Up from Read aloud shows only about a third of it, the rest hidden under the sticky
  question box. The screen shows about 143 pixels of chat, far less than a typical reply, so most of any long
  answer sits out of view however it is reached; not something this session built. Evidence
  `workshop:test-evidence/plan56-LEFT-HOLDS-01.summary.json`. **Related, seen 2026-09-16:** on this same screen, a
  tall answer chunk swallows the first Up or Down press or two — Steam scrolls the chunk's own view before it
  lets the ring leave — so those presses read as dead rather than moving the highlight. Not a trap, since the
  next press does leave. Evidence `workshop:test-evidence/plan56-QA-FREE-PLAY-02.summary.json`. **Not a bug,
  settled 2026-09-16 (D106):** the Ask bar the maintainer saw cut off on 2026-09-15 was Steam keeping the
  external monitor's size after the monitor was unplugged; a restart of Steam put it right; the session's own
  measurement on a fresh open found nothing clipped.

  **Passed on the Deck 2026-09-17:** about 79-87% of a reply now shows above the sticky question box, up from
  about a third. No code change against this entry is on record; the built-in screen's own layout numbers
  moved between measurements. Evidence `workshop:test-evidence/plan57-QA-main-tab-under-question-box.json`.

### Three D-pad fixes from lane I, checked on the Deck (2026-09-16, morning)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-16 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded._

- ★ `[focus]` **Left from the Ask button, the paperclip, or an answer paragraph hands the highlight to
  Steam's Quick Access rail** — **VERIFY, fixed 2026-09-16 (commits `b7420f0`, `42aafe1`).** All three now
  claim Left themselves and hold still instead of leaking the highlight onto Steam's own tab strip; Right is
  unaffected. Row **LEFT-HOLDS-STILL-01**: with the highlight on the Ask button, the paperclip, or a
  paragraph inside a reply, press Left and check the highlight stays in the plugin.

  **Passed on the Deck 2026-09-16, all three:** Left on the Ask button held still twice in a row; Left on the
  paperclip held still twice; Left on the answer's own body (reached by walking Up from Read aloud) held
  still both times too — before the fix all three leaked to Steam's own tab. One note, not this fix's doing:
  on the Deck's built-in screen the answer's own stop is only about a third visible, the rest sitting under
  the sticky question box, filed as its own one-star roadmap entry. Evidence
  `workshop:test-evidence/plan56-LEFT-HOLDS-01.summary.json`.
- ★ `[focus]` **Down loops inside a saved chat's reopened reply and never reaches Show details or Ask** —
  **VERIFY, fixed 2026-09-16 (commit `bb7fef3`).** Reopening a saved chat and reading a reply with no live
  rating buttons used to send Down back to the Retry corner icon instead of forward to Read aloud, so the
  walk cycled the question and the paragraphs forever. Down now tries the reply's own controls in on-screen
  order first, so it reaches Read aloud, Show details and out to the Ask bar normally. Row
  **RESTORED-TURN-DOWN-01**: open a saved chat, expand a reply with no live thumbs row, and check Down from
  the last paragraph reaches Read aloud rather than looping back to the top.

  **Passed on the Deck 2026-09-16:** on a restored seven-turn chat with the newest reply expanded, twelve
  Down presses from the answer walked Read aloud, Show details, the Session context bar, a suggestion chip,
  the question box, then held on Ask — no loop, where the same walk on the build before the fix cycled the
  turn forever. Evidence `workshop:test-evidence/plan56-RESTORED-TURN-DOWN-01.summary.json`.
- ★ `[focus]` **A greyed-out button still takes the highlight, so the D-pad lands on something that does
  nothing** — **VERIFY, fixed 2026-09-15, the Ask half confirmed on the Deck; the thumbs half fixed in code
  2026-09-16 (commit `e41808d`).** While an answer is being written, Down from the question box now holds
  still instead of landing on the greyed Ask button. Row **GREYED-STEP-OVER-01**, the Ask half: while an
  answer is thinking, Down from the question box stays on the box. **Passed on the Deck 2026-09-15**, evidence
  `workshop:test-evidence/plan55-GREYED-STEP-OVER-01-ask-half.json`. **The thumbs half measured FAILED on the Deck
  2026-09-16** (evidence `workshop:test-evidence/plan56-GREYED-STEP-OVER-01-thumbs.json`,
  `workshop:test-evidence/plan56-GREYED-STEP-OVER-01-thumbs.summary.json`) and was fixed in code the same day:
  with the thumbs greyed on a stopped reply, Down from the answer's last paragraph now lands on Read aloud,
  not the greyed row, and Up from Read aloud lands back on the paragraph; Left and Right already held still.

  **Passed on the Deck 2026-09-16, both directions, on the fixed build:** Up from Read aloud landed on the
  answer's last section, not the greyed Helpful button; Down from that section skipped both greyed thumbs and
  reached Read aloud. One small thing noted, not a trap: the very first Down or Up on a tall answer sometimes
  only scrolls the view rather than moving the ring, with the next press moving it as normal. Evidence
  `workshop:test-evidence/plan56-GREYED-STEP-OVER-02.summary.json`.

### Two more fixes, checked on the Deck (2026-09-16, afternoon)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-16 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded._

- ★ `[ollama]` **The Expert group could never be shown, since June** — **VERIFY, fixed 2026-09-16 (commit
  `ca12429`).** Found while landing the Expert group's new order: with Essentials only switched off, the
  Expert (large) group in the download picker still stayed hidden — it had been impossible to show at all
  since a June change. It shows now. Row **PULL-EXPERT-VISIBLE-01**: with Essentials only off, open the Pull
  Models picker and check the Expert (large) group is visible. **Passed on the Deck 2026-09-16:** with
  Essentials only switched off, the Expert (large) group appeared with its eight models led by the five
  bake-off entries; before the press the group was absent altogether. Evidence
  `workshop:test-evidence/plan56-EXPERT-ORDER-01.json`, `workshop:test-evidence/plan56-EXPERT-ORDER-01-essentials-off.json`.
- ★ `[focus]` **Choosing an entry in the Ask-mode menu drops the highlight** — **VERIFY, fixed 2026-09-16
  (commit `cb60a5d`).** Picking a mode such as Speed, Strategy or Expert in the small menu under the question
  box now hands the highlight back to the mode button, the way it already did when backing out with B.
  Reproduced on the Deck 2026-09-16, before the fix: choosing Speed or Strategy left the highlight nowhere in
  the plugin until the next press. Evidence `workshop:test-evidence/plan56-BUG-askmode-menu-drop-speed.json`,
  `workshop:test-evidence/plan56-BUG-askmode-menu-drop-strategy.json`. Row **ASK-MODE-MENU-RING-01**: open the
  menu, choose a mode, and check the highlight is on the mode button. **Passed on the Deck 2026-09-16, both
  modes:** choosing Speed closed the menu with the highlight back on the mode button, now reading "Inference
  mode: Speed", fully visible; choosing Strategy the same way landed on "Inference mode: Strategy", fully
  visible. Evidence `workshop:test-evidence/plan56-ASK-MODE-MENU-RING-01-speed.json`,
  `workshop:test-evidence/plan56-ASK-MODE-MENU-RING-01-strategy.json`,
  `workshop:test-evidence/plan56-ASK-MODE-MENU-RING-01.summary.json`.

### Three more fixes, checked on the Deck (2026-09-16)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-16 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded._

- ★ `[focus]` **Pressing Ask drops the highlight** — **VERIFY, fixed 2026-09-15, both halves confirmed on the
  Deck.** The real cause turned out to be the code that manages a question, which was clearing the page's own
  highlight before it even checked whether there was a question to send, so the fix was made at the button
  instead. Now, after pressing Ask, the highlight lands on the question box when there is a real question, or
  stays on the Ask button when the box is empty, instead of vanishing either way. Row
  **ASK-RING-AFTER-PRESS-01**: type a question, press Ask, then press one D-pad direction — the highlight is
  already on the question box; clear the box and press Ask — the highlight stays on the Ask button. **The
  real-question half passed on the Deck 2026-09-15**, evidence
  `workshop:test-evidence/plan55-ASK-RING-AFTER-PRESS-01.json`. **The empty-box half passed on the Deck
  2026-09-16:** with nothing typed, pressing Ask left the ring on the Ask button, fully visible, and it held
  there through a Down press too. Evidence `workshop:test-evidence/plan56-ASK-RING-AFTER-PRESS-01-empty-box.json`.
- ★ `[focus]` **Closing the model try order picker drops the highlight onto the tab rather than the button you
  opened it from** — **VERIFY, fixed 2026-09-15, both halves confirmed on the Deck.** After pressing Done, the
  highlight now lands back on the try-order button just used, instead of costing about thirteen presses to get
  back to it. Row **TRY-ORDER-RETURN-01**: on the Ollama tab, under Models & routing, press Set text model try
  order…, then press Done — the highlight is on that button; repeat for the vision try-order button. **The text
  picker passed on the Deck 2026-09-15** — Done landed the highlight on Set text model try order, fully
  visible, not on the tab (`workshop:test-evidence/plan55-TRY-ORDER-RETURN-01.json`). **The vision picker passed on
  the Deck 2026-09-16** — Done landed the highlight on Set vision model try order, fully visible. Evidence
  `workshop:test-evidence/plan56-TRY-ORDER-RETURN-01-vision.json`. **Side note from the same run:** opening the
  picker itself first lands the ring on a greyed "Move up" button, the same shape as the greyed-button bug.
- ★★ `[ui]` **The copy button sits on top of the code box instead of beside it** — **VERIFY, fixed 2026-09-15,
  confirmed on the Deck 2026-09-16.** A reply that ends in a code box now gets room reserved below it, so the
  copy icon sits under the box instead of overlapping its corner. Row **COPY-ICON-CODEBOX-01**: on a reply
  ending in a code box, check the box's bottom edge and the icon's top edge do not overlap; a reply ending in
  plain text is unchanged. **Attempted on the Deck 2026-09-15, not yet exercised:** a question asked for a code
  block with nothing after it, but the model added a closing sentence anyway, so the reply ended in text and
  the icon sat 41 pixels clear of the box — the exact case the row needs still has not come up. Evidence
  `workshop:test-evidence/plan55-COPY-ICON-CODEBOX-01.json`. **New sighting the same evening in the free-play
  sweep, on that same plain-text-ending reply shape:** the last answer section read 89% visible, one of nine
  sample points sitting under the copy icon's own corner. Evidence
  `workshop:test-evidence/plan55-QA-FREE-PLAY-01-main-long-reply.json`. **Passed on the Deck 2026-09-16:** a reply
  genuinely ending in a code box left the icon 12 pixels below the box's bottom edge, nothing overlapping.
  Evidence `workshop:test-evidence/plan56-COPY-ICON-CODEBOX-01.json`.

### Three more fixes, checked on the Deck (2026-09-15 evening, plan 55)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded, with the closing measurement added at the end._

- ★ `[ollama]` **A model too big for the Deck can be picked with no warning if the download list does not say
  how big it is** — **VERIFY, fixed 2026-09-15.** The try-order picker now shows "Size unknown - may be too
  large" on a model with no listed size, keeps its warning for a model already known to be large, and never
  blocks the choice either way. Row **ROUTING-SIZE-UNKNOWN-01**: open Set text model try order… with a model
  installed outside the catalog in the list, and check its row reads that warning and can still be moved.
  **Passed on the Deck 2026-09-15.** The catalog models carried no size badge; the one model outside the
  catalog read "Size unknown — may be too large" and kept its move buttons. Evidence
  `workshop:test-evidence/plan55-ROUTING-SIZE-UNKNOWN-01.json`.
- ★★ `[focus]` **Opening the panel leaves nothing highlighted** — **VERIFY, changed 2026-09-15.** On a fresh
  panel open the plugin now tries, for about a second, to place the highlight on the question box, unless
  something else already owns it. Row **OPEN-RING-01**: close the panel fully, reopen on Main, and press one
  direction. If the highlight was already on the question box, the guide's paragraph saying this is normal
  Steam behaviour and not ours to fix needs to change; if not, the entry closes as accepted instead — the
  device decides, per D104.
  **Holds on the Deck 2026-09-15 for an ordinary fresh open — two of three tries.** Leaving the panel with
  Decky's back arrow and re-entering placed the ring on the question box, fully visible, both times. **The one
  miss was the very first open right after this build's own deploy and loader restart**, when Decky's own
  navigation node for the field was not ready inside the plugin's one-second try. Per D104 this settles the
  disagreement between the guide and the roadmap: the guide's paragraph is updated (`AGENTS.md`) to say the
  plugin places the ring when it can, with the post-restart case named as the one time it still does not.
  Evidence `workshop:test-evidence/plan55-OPEN-RING-01.json`.
- ★★★ `[reply]` **An answer can end with a block of raw computer text where a power tip should be** —
  **VERIFY, fixed 2026-09-15.** The cleanup now also removes a code box whose whole content is the power
  block, the exact shape the plugin's own instruction asks for, and still leaves a real code box someone asked
  for alone. Row **TDP-CODEBOX-01**: in Speed mode with a game running, ask a performance or battery question
  — the reply ends in normal sentences, with no code-looking line naming tdp_watts.
  **Passed on the Deck 2026-09-15.** A performance question in Speed mode with Deep Rock Galactic: Survivor
  running came back with no raw computer text and no code box at all in the 1,355-character reply. One
  cosmetic leftover worth a note: the model's own lead-in sentence ("you could try this:") now has nothing
  after it, since only the box itself was removed. Evidence `workshop:test-evidence/plan55-TDP-CODEBOX-01.json`.

### The game line updates live, checked on the Deck (2026-09-15 evening, plan 55)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15 once both halves passed on the Deck — copied line for
line from this session's Verify entry, nothing reworded, with the closing measurement added at the end._

- ★★★ `[KB]` **The line under the question box only learns which game is running when the panel starts, and
  never again** — **VERIFY, fixed 2026-09-15.** Two bug entries, one cause: the line kept naming a game after
  it closed, and never noticed a game that started, because the panel only read this once at start-up. It now
  listens for the change the way the chat slot beside it already did, and shows the game's name instead of its
  number. Row **GAME-LINE-LIVE-01**: with the panel open, launch a game and wait five seconds without touching
  anything — the line reads "Context: active game <name>"; exit the game and wait five seconds — it reads
  "Context: no active game detected". Last sighting before the fix:
  `workshop:test-evidence/plan55-BUG-game-line-after-exit.json`.
  **Both halves passed on the Deck 2026-09-15.** The name half: with Deep Rock Galactic: Survivor running, the
  line read "Context: active game Deep Rock Galactic: Survivor" (`workshop:test-evidence/plan55-GAME-LINE-LIVE-01-name.json`).
  The live-update half: the game was exited with the panel kept open (no plugin restart), and the line read
  "Context: no active game detected" within about 23 seconds, where the old build kept naming the closed game
  for more than a minute. Evidence `workshop:test-evidence/plan55-GAME-LINE-LIVE-01.json`.

### Five focus and chat fixes, checked on the Deck (2026-09-15 evening, plan 55)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded, with the closing measurement added at the end._

- ★ `[chat]` **A short question fades out at its right edge as if there were more to read** — **VERIFY, fixed
  2026-09-15.** The fade now only shows when a question's title really overflows its five-line cap. Row
  **QUESTION-FADE-01**: open a one-line question and check there is no fade; open a long multi-line one and
  check the fade appears.
  **Passed on the Deck 2026-09-15.** A one-line open question carried no overflow marker and no fade mask,
  confirmed both by measurement and by the maintainer's own eye on the new build; the multi-line
  fade-should-appear half is still to be checked. Evidence `workshop:test-evidence/plan55-QUESTION-FADE-01.json`,
  screenshot `screenshots/DeckCapture_20260915_211004_game.png`.
- ★ `[focus]` **Pressing A on an open question closes it and drops the highlight** — **VERIFY, fixed
  2026-09-15.** The highlight now stays on the question's own row after it closes, instead of landing nowhere.
  Row **QUESTION-COLLAPSE-RING-01**: press A on an open question and check the highlight is still on that
  question's row. The evidence file this entry used to name, `retry-corner-collapse-question`, does not exist
  under the evidence folder; only `press-question-not-retry.json` does.
  **Passed on the Deck 2026-09-15.** A closed the question and the ring stayed on that question's own header
  row, fully visible, instead of dropping to nothing; Down from there continued normally to Session context,
  the chip row, the question box and Ask. Evidence `workshop:test-evidence/plan55-QUESTION-COLLAPSE-RING-01.json`.
- ★ `[focus]` **Left on the collapsed-history row throws the highlight out of the plugin** — **VERIFY, fixed
  2026-09-15.** The row now holds still on Left instead of handing the highlight to Steam's own Quick Access
  rail. Row **EARLIER-LEFT-01**: with the highlight on the *N earlier* row, press Left and check it stays in
  the plugin.
  **Passed on the Deck 2026-09-15.** Left on the row held the ring still, where the old build handed it to
  Steam's Quick Access rail. Evidence `workshop:test-evidence/plan55-EARLIER-LEFT-01-and-ARCHIVED-UP-01.json`.
- ★★ `[focus]` **Up skips the answer sections and the chat slot row** — **VERIFY, fixed 2026-09-15.** Both
  halves are now fixed: Up from the feedback buttons lands on the reply's last section instead of skipping
  past it (fixed 2026-09-05), and Up from the first archived chat header now hands the highlight to the chat
  slot row instead of running all the way to the tab bar. Row **ARCHIVED-UP-01**: with the chat archive
  expanded, press Up from the first archived header and check the chat slot row takes the highlight.
  **Passed on the Deck 2026-09-15.** Up from the first revealed archived header landed on the chat slot row,
  fully visible, where the old build ran past it to the tab bar and Decky's own back button. Evidence
  `workshop:test-evidence/plan55-EARLIER-LEFT-01-and-ARCHIVED-UP-01.json`.
- ★★ `[KB]` **A pinned test batch is not badged** — **VERIFY, fixed 2026-09-15.** Pinned test chips now show
  their amber Test badge when the chip animation is set to decode — the one style that never drew it, and the
  style this Deck uses. Row **CHIP-TEST-BADGE-01**: pin three chips with the animation set to decode and check
  each one shows the amber Test label.
  **Passed on the Deck 2026-09-15, by eye.** The Deck's own pinned batch of three test sentences showed an
  amber TEST label on the chip in the decode animation style; the same chips carried no badge on the old build
  earlier the same evening. Evidence `workshop:test-evidence/plan55-CHIP-TEST-BADGE-01.json`, screenshot
  `screenshots/DeckCapture_20260915_211004_game.png`.

### The follow-up that looks up what you were just asking about (2026-09-12)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15. It shipped and was checked; the third of runs that
still names the wrong boss stayed behind in the roadmap as its own bug. Copied line for line, nothing reworded._

- ★★★ `[KB]` **A follow-up now answers about the boss you meant, two times in three** — **SHIPPED and checked on
  the Deck 2026-09-12.** Ask about a boss, then *"what about its second phase"*. It used to answer about a different
  boss **every time**. Three pairs on the device: right, right, then the old failure. That matches what was measured
  off the device for this game exactly, so the number holds on the real thing. **Not a fixed feature** — one run in
  three still names the rival boss — and DOOM Eternal fails every time, which no search work can close. Replies on
  these turns are about half as long. Row **W3-R4**. (D98) [Numbers](../../../bonsAI-workshop/archive/48-kb-wave-three-session.md)

### Two knowledge-base fixes, checked on the Deck (2026-09-07 and 2026-09-12)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-14 — copied line for line, nothing reworded._

- ★★★ `[KB]` **The "not in my notes" line never appears** — **CLOSED 2026-09-07 (D88). A second line was added, and
  you chose its wording.** The line was built to tell someone an answer came from
  the model's own memory rather than their notes, but it only shows when the library covers the game and nothing in
  it matched — and the note search always finds something to attach, so the line never shows. Ten questions about
  games the library covers, including "how do i tame a horse" in Black Mesa and a nonsense question in Hades, all
  attached a note anyway. On the device, asking about a boss that does not exist in Hades got a confident answer
  about weapons, and no line. Evidence `workshop:test-evidence/plan47-R5-not-in-notes.json`, `workshop:test-evidence/plan47-probe-notinnotes.json`.
  **Wave three put a floor under both searches**, which made the line fire more often but could not reach the four
  questions that caused it — catching those by raising the floor would have thrown away twenty or more answers that
  are right today.
  **So a second line was built instead, on your call: keep the note, and say the match was thin.** It appears when
  a note reached the model but no word in the question pointed at it — only the meaning search found it — and even
  then it scored below 0.65. On the whole question set that warns on 11 of 188 right answers, about one in
  seventeen, against 15 catches, and it catches three of the four questions that started this. **Twelve of those
  fifteen are on questions the test set records no right answer for**, which is the whole point and is invisible to
  any count of right and wrong: *"how to save the game"* was being answered with a note about girlfriends,
  *"how to have a baby"* with one about raising a skill. Nothing is taken away from anyone — the note still reaches
  the model, the answer still comes, and a sentence is added. The one miss is *"where do i buy a house"* in
  Portal 2, where the keyword search really did rank a card, so it is not the meaning-only case. Measured by
  `scripts/measure_kb_thin_match.py`, evidence `workshop:test-evidence/plan48-thin-match.json`. **The wording is settled**, chosen by you on 2026-09-07: *"No close match in my notes, this answer leans on the model's own knowledge."*
  The comma rather than a dash is deliberate, and is noted in the code so nobody tidies it away.

- ★★★ `[KB]` **Every question no longer waits a second for the notes to be searched** — **FIXED and checked on the
  Deck 2026-09-12.** The Deck was set to hold one model at a time, so writing an answer pushed the note-searching
  part out and the next question spent about seven tenths of a second loading it back. A new switch, **Start the AI
  with the Deck** on the Ollama tab, adds a startup entry that keeps both in memory: **24 thousandths of a second
  instead of 732**, measured on the device. It also fixes something nobody had noticed — nothing started the AI at
  all, so a restart left the plugin with no AI until someone started it by hand. Off by default. Row
  **KB-AUTOSTART-01**.

### Retry on a restored reply sent nothing

- ~~★ `[reply]` **Retry on a reply that came back after a restart did nothing**~~ — **found and fixed 2026-09-06, device-confirmed the same day.** Found while checking an unrelated report about the character voice: after a plugin restart the panel redraws the last conversation from the saved chat, question expanded, Retry badge live beside it. Pressing it produced no request at all — a *Nothing to retry* toast and nothing else.
  - **Measured before it was read.** Bridge board, ring on the badge, `visibility.verdict: "visible"`, A routed through Steam Input, and the plugin log recorded no `start_background_game_ai` at all. That separates "the press did not land" from "the press landed and the handler declined", which a screenshot cannot.
  - **Cause: the badge asked the session, not the turn.** `onRetry` for a finished archived turn was `onRetryLastResponse` ([useBonsaiAskOrchestration.ts:1422](../../src/hooks/useBonsaiAskOrchestration.ts#L1422)), which reads `lastExchange`. The session snapshot does not survive a plugin restart — [bonsaiSessionSurvival.ts](../../src/utils/bonsaiSessionSurvival.ts) says so in its own header ("Does not: Persist across plugin restarts") — while the chat slots come back from Python and redraw the turn. So the turn was on screen and its question was not, and the empty-question guard toasted and returned.
  - **A stopped turn already had the same hole and its own workaround.** A stop also clears `lastExchange`, so the stopped case was special-cased in [MainTabChatTranscript.tsx](../../src/components/MainTabChatTranscript.tsx) into re-asking `turn.question` directly. The restart case is the same case; the split is gone and the newest expanded archived turn always re-asks the question it carries.
  - **Nothing is lost by dropping the old path's hand-clearing.** `onRetryLastResponse` cleared `pendingReplyFollowUpRef` and the chip error itself. `onAskOllama` clears the pending follow-up whenever an override question is passed ([useBonsaiAskOrchestration.ts:998](../../src/hooks/useBonsaiAskOrchestration.ts#L998)), and the direct path passes one — which is why the stopped branch was already correct.
  - **One accidental behaviour had to become deliberate.** An empty stop (nothing readable kept, answer is the backend's `Request cancelled.` placeholder) must show no Retry badge. That used to fall out of the routing: with no `lastExchange` the old path handed down an undefined handler and `buildTurnHeaderElement` drops the badge when there is none. It is a condition on `isStopNoticeResponse(turn.answer)` now. Caught by the existing empty-stop test going red mid-fix, not by reading.
  - **Test written red first**, in [MainTabChatTranscript.stoppedNotice.test.tsx](../../src/components/MainTabChatTranscript.stoppedNotice.test.tsx): a finished archived turn with `lastExchange: null` re-asks its own question. Fails on the old code with zero calls.
  - **Device confirmation 2026-09-06**, on the deploy's own loader restart — the condition under test, for free. Restored turn *"How do I beat the Bone Hydra in Hades?"*, Ask field empty, badge enabled. One A press: `start_background_game_ai`, then `run_game_ai_request ... question_len=38`, which is that question's length, then a full reply in the configured character voice. Before the fix the same press logged nothing.


- ~~★ **Session context shows the previous turn twice while an Ask is in flight**~~ — **fixed and device-confirmed 2026-08-27, the same day it was found.** Found while confirming the *counts the newest turn twice* fix (a different, permanent defect on the same panel, unaffected by this). With four completed turns and a fifth Ask in flight the strip read **"Session context (5 turns)"** with the last two rows identical; the moment the reply landed it corrected itself. Transient — but a generation runs one to three minutes on this hardware, which is exactly the window a QA pass looks at.
  - **The lead was right, and it was checked before it was acted on.** The roadmap entry's own instruction was *prove it before fixing*, because a dedupe written from a code reading is the "real but not load-bearing cause" trap this repo had already hit three times on the spoiler bug. The state read, taken on device mid-Ask: `askThreadCollapsed` held the previous question **twice** — once as `6bb432f9-324e-4a50-ad8d-3a8d61b62f40` (a slot turn id) and once as `turn-1787867316648-2` (a minted id). The id shapes name the two writers unambiguously, which no amount of further reading would have.
  - **Two writers, neither aware of the other.** When reply N completes, `onSlotTurnsChanged` ([useBonsaiAskOrchestration.ts:697](../../src/hooks/useBonsaiAskOrchestration.ts#L697)) fires `reloadActiveSlotTranscript` ([useChatSlots.ts:69-80](../../src/hooks/useChatSlots.ts#L69-L80)), which **replaces** the whole list from the saved chat — turn N included. Submitting Ask N+1 then flushed `pendingArchiveTurnRef` by **appending** turn N a second time.
  - **Fixed by replacing the tail rather than appending it**, when the pending turn's question and answer match the last row already in the list. Replace, not skip: the reloaded copy comes back through `turnsToCollapsedTurns`, which hardcodes `appId: ""` and `spoilerConsentEffective: false` ([chatSlotTurns.ts:29-30](../../src/utils/chatSlotTurns.ts#L29-L30)), and the display-time spoiler unwrap reads the AppID off the turn (STRAT-SPOIL-DRG-01) — so the flush is carrying real data, not a duplicate of nothing. The reloaded row's **id** is kept, because it is the slot's own and survives the next reload. Matching on question+answer rather than id is forced: the two writers mint ids independently, so ids cannot match by construction.
  - **The one case this gets wrong**, stated so nobody re-derives it: a question *and* answer byte-identical to the immediately preceding turn, with no saved chat active to have reloaded it. That loses one history row. The alternative loses nothing and shows a duplicate on every follow-up Ask.
  - **Locked by two tests** in [useBonsaiAskOrchestration.test.ts](../../src/hooks/useBonsaiAskOrchestration.test.ts) — one standing in for the reload having already placed the turn (asserts one row, the slot id kept, the AppID restored), one for a genuinely different pending turn still appending. Verified red before green by stashing the source change. **Confirmed on device** with the bundle hash-verified: ask, let it land, ask again, and read mid-generation — the previous turn appears once, under its slot id, and once more after the reply lands.

- ~~★★★ **Clear cache leaves the thread on disk — it clears the screen, not the session**~~ — **fixed 2026-08-27, confirmed on device: ask, Clear, switch tabs, close and reopen the QAM — the thread stays gone.** Filed by the maintainer 2026-08-23 (`recordings/DeckRecord_20260823_172915_game.mkv`) as *"I can't tell if it did anything"*. **Three separate causes, all real, and only the third was the one the maintainer was seeing.** The lesson is the order in which they were found, because two of them were fixed and re-tested before the button actually worked.
  - **What the modal promises.** *"Clears this session from RAM: input, reply, thread, transparency, branches, attachments, timers. Does not change settings.json, Ollama, or image files on disk."* ([SettingsTab.tsx:483](../../src/components/SettingsTab.tsx#L483)). This is **not** *Clear all plugin data*, which goes through `clear_plugin_data` and does wipe slots.
  - **Cause 1 — the saved chat slot (D32).** `resetPluginSession` cleared React state and left `activeSlotIdRef` pointing at the slot on disk; `reloadActiveSlotTranscript` runs after every completed Ask and refilled the cleared thread from that pointer. **Fixed by detaching rather than deleting** (`chatSlots.setActiveSlot(null)`), which keeps the modal's own promise about files on disk true. Two tests in [useChatSlots.test.ts](../../src/hooks/useChatSlots.test.ts) cover it. Orphan slots still accumulate — **not settled by D32, still a follow-up.**
  - **Cause 2 — the confirmation box undid the clear (D34, option 1).** *Clear cache* is a `ConfirmModal`, and opening any Decky modal remounts the plugin. The button calls `onBeforeDeckyModal()` **before** `showModal`, snapshotting the whole live session — thread *and* `activeSlotId` — and the post-close remount restored that pre-clear snapshot over everything the reset had just cleared. Pressing Clear and asking nothing still brought the thread straight back. **Fixed by discarding the snapshot** (`clearBonsaiSessionSurvival()`, the same discard `clear_plugin_data` already used). The accepted cost — losing the remembered tab — **did not materialise on device**: the panel stayed on Settings.
  - **Cause 3, the load-bearing one — Python still had the answer (D35, option 1).** With both fixes deployed and hash-verified the thread still came back, and **the restored turn's `data-bonsai-turn-id` was `live`** — not an archived slot id — which ruled out both closed routes by measurement rather than argument. The backend keeps a finished Ask in `_background_state` so a reply survives the user tabbing away mid-generation, and the orchestration hook's mount-restore effect ([useBonsaiAskOrchestration.ts:749-766](../../src/hooks/useBonsaiAskOrchestration.ts#L749-L766)) calls `get_background_game_ai_status` on **every** mount and repaints whatever it finds. *Clear cache* was frontend-only and never told Python to forget, so a tab switch was enough to bring the reply back. `resetAskSessionSlice` gates `invalidateRequests()` on `isAsking` ([useBonsaiAskOrchestration.ts:1332-1336](../../src/hooks/useBonsaiAskOrchestration.ts#L1332-L1336)), and a *completed* Ask is not "asking" — exactly the gap.
  - **The fix for cause 3.** New RPC `forget_background_game_ai` ([main.py:2815](../../main.py#L2815)), dispatched first thing in `resetPluginSession` and deliberately **not** awaited. It resets `_background_state` under `_background_lock` before any suspension point, so the `get_background_game_ai_status` the remount sends right behind it either finds idle state or blocks on the lock — that ordering is what makes the fire-and-forget call safe, and awaiting instead would hold the modal open for the Ollama stop (~1.5s) on a button that should feel instant. Per the maintainer's call on D35's open sub-question, **a generation still running is stopped**, by delegating to `abort_background_game_ai` for the teardown the asyncio cancel cannot do on its own (the model call is a blocking urllib read on a worker thread). A cleared session shows **nothing at all**, not a "Request cancelled." bubble.
  - **Confirmed on device 2026-08-27**, bundle and `main.py` both hash-verified against the local build. Asked *"reply with only the word echo"*, got one bubble; Settings → **Clear cache…** → **Clear** → Main tab: `bubbles: 0`, `turnIds: []`, no mention of the word. Then the stronger check — **QAM closed and reopened**, the full remount that reads `get_background_game_ai_status` — still `bubbles: 0`. A later run proved the RPC itself reaches Python rather than the UI merely failing to repaint: `forget_background_game_ai: stored answer dropped (stopped=False)` in the Deck plugin log. That line is deliberately unconditional, because the visible proof of this fix is an **absence**, and an absence cannot tell you which of the two happened.
  - **What is NOT device-proven: the mid-generation stop.** Four unittests in [tests/test_background_forget_on_clear.py](../../tests/test_background_forget_on_clear.py) cover it (abort event set, task gone, state idle rather than `cancelled`, busy gate released, stale partial not merged back). On device it could not be reproduced for a mundane reason worth recording: `gemma4:e2b-it-qat` answers in **6–32s** even when asked for a 500-word essay (`num_predict` caps it at 1600 tokens), while walking the ring from **Ask** to **Clear cache…** takes **35–95s** over the bridge. The generation always finished first. A future attempt needs either a much slower model or a shorter path to the button.

- ~~★★ **D-pad cannot reach the spoiler reveal — recurring, and the recurrence is the bug**~~ — **fixed 2026-08-27, confirmed on device by script: the fence takes the ring and A reveals it.** **The fix: route the D-pad through `Focusable` `onMoveDown`/`onMoveUp` props — the one channel Steam actually invokes — and delete the dead DOM `keydown` intercept.** The turn header enters the answer via `onMoveDown` ([buildTurnHeaderElement.tsx](../../src/utils/buildTurnHeaderElement.tsx)); the bubble and every section stop carry `onMoveDown`/`onMoveUp` that run the existing walk with its fence diversion ([buildAnswerBubbleElement.tsx](../../src/utils/buildAnswerBubbleElement.tsx)); `onButtonDown` stays string-only per the pairing rule in focusNavigation.ts, so one press can never fire both. The keydown intercept in MainTabChatTranscript.tsx is **deleted**, not kept as a desktop twin — two code paths for one graph is how the next regression hides. **Locked by:** rewritten stop-press tests plus new header tests ([buildTurnHeaderElement.test.tsx](../../src/utils/buildTurnHeaderElement.test.tsx)) that go red if the edge leaves `onMoveDown`, and a new `keydown-dpad` rule in `check-focus-patterns.mjs` flagging the Up/Down KeyboardEvent predicates anywhere outside their home file. **Confirmed on device 2026-08-27** — same rig, same ocarina story-twists question, deployed and loader-restarted: DOWN from ask → header → **the fence takes the ring** (`workshop:test-evidence/SPOILER-REVEAL-AFTER-onmove-fix.json`, `neverReached: []`), reached again on a second pass, and **A reveals it** (masked fences 1→0, revealed 0→1). Residue for a by-hand pass is in the Verify row. **Why it recurred four times — the part worth keeping:** every prior fix lived behind an entry point Steam never invokes for the D-pad (a DOM keydown listener; a direction `onButtonDown`), so each fix was real, tested green under vitest — which dispatches the KeyboardEvents the device never sends — and dead on hardware. Full measurement: [spoiler-dpad-01-keydown-dead-code-2026-08-27.md](../audit/spoiler-dpad-01-keydown-dead-code-2026-08-27.md). History below, as it was tracked live. **Originally OPEN, re-reported 2026-08-22 with a recording** (`recordings/DeckRecord_20260822_165441_game.mkv`, Deep Rock Galactic: Survivor, corpus `2026.08.22`). The *Spoiler — tap to show* block never takes a focus ring on any D-pad path in 18 seconds of navigation; the only way to open it is the touchscreen. **This has been fixed and has come back before**, which is why the maintainer asked for a permanent fix rather than another patch — treat the reproduction as secondary and the *reason it keeps regressing* as the actual work. **What the machinery already looks like:** the fence is a real `Focusable` with `onActivate` and an `isOkDeckButtonEvent` guard ([MainTabBonsaiAiMarkdownChunk.tsx:120-145](../../src/components/MainTabBonsaiAiMarkdownChunk.tsx#L120-L145)) and it registers itself into a dedicated registry (`spoilerFenceRegistry`) consumed by `answerBubbleNavigation.ts`, so this is **not** a missing-Focusable bug — something upstream is not routing to the registry, or is de-registering early. **Do not fix this from the screen.** The existing note under *Focus / D-pad* already records why it keeps escaping review: *"cross-file nested `Focusable` (spoiler fence) not visible to per-file static analysis"* (2026-08-04) — so any fix that is not accompanied by a check that runs in CI will regress again. **Deep research owed** before touching it: who owns focus order inside an answer bubble, why the registry is bypassed, and what test could have caught each past regression. **PARTIAL, 2026-08-23: one concrete cause found and fixed, on-Deck confirmation still owed.** `react-markdown` wraps whatever the `code:` renderer returns in `pre:` unconditionally — verified by rendering the masked fence and walking its parent chain: `.bonsai-spoiler-reveal-target` sat under `PRE.bonsai-md-fenced-pre` ([MainTabBonsaiAiMarkdownChunk.tsx](../../src/components/MainTabBonsaiAiMarkdownChunk.tsx)). That `<pre>` carries `overflow-x: auto` ([section-6.ts:138](../../src/styles/sections/section-6.ts#L138)), giving the fence's `Focusable` a scroll/formatting-context ancestor a `<pre>` never had before — exactly the cross-file coupling (between the `pre:` and `code:` renderers in the same file) a per-file review of `spoilerFenceRegistry.ts` would never surface. `pre:` now skips the wrapper when its only child is a masked spoiler fence, verified by rendering rather than inferred. Regression test added: `MainTabBonsaiAiMarkdownChunk.test.tsx` asserts `fence.closest("pre")` is null — this is the CI check the entry above asked for. **Not proven to be the sole or full cause** — no device access this session; the fix removes a real, reproducible structural defect but the actual on-Deck ring behavior is unverified. **2026-08-26 — confirmed on device by script, and the answer is: the `<pre>` fix is REAL but NOT SUFFICIENT. This bug is still open.** Measured with a masked fence on screen: `closest("pre")` is **null** and `pre.bonsai-md-fenced-pre` count is **0**, so the 2026-08-23 structural fix holds on device. The fence is `Focusable`, `tabindex="0"`, 238x57px at y=379 in a 766px viewport — **inViewport true, inScroller true**, so every precondition the diversion checks is satisfied. And the ring still never reaches it: a 10-step D-pad walk went `ask` -> answer bubble -> **Helpful** -> Retry -> Show diagnostics -> Session context -> Save chat, skipping the fence entirely (`workshop:test-evidence/SPOILER-REVEAL-reachability.json` **[no evidence — re-run, batch QA-EVIDENCE-GAP-01]**, `never reached: Spoiler`). **Lead for the deep research this entry asks for — and it is the same defect class as MICRO-04, fixed the same day:** `focusedAnswerStopIndex` ([answerStopRegistry.ts:74-78](../../src/utils/answerStopRegistry.ts#L74-L78)) resolves the current stop with `uiActiveElement()`, i.e. `activeElement`. Steam moves the gamepad ring without moving `activeElement`, so that lookup returns -1 or the wrong index on device. This file's own header already warns against exactly this for `focusAnswerStop`, and the divert block above it carries the note *"Everything below this point was dead code on device"* from a previous round of the same mistake. **2026-08-26, later the same day — the recurrence cause was found, and it is one file further up than the lead above.** The suspicion was right about the class and wrong about the site. `focusedAnswerStopIndex` cannot explain a skipped fence, because the fence diversion in `handleAnswerBubbleMoveDown` runs *before* the stop chain and does not consult it. What can explain it is `resolveFocusedAnswerBubble` ([answerBubbleElRegistry.ts](../../src/utils/answerBubbleElRegistry.ts)), which also read `activeElement`, and which is the **first** thing `captureBubble` and `resolveAnswerBubbleEl` try. **Why the existing guard did not save it:** both call sites use `??`, and `??` only catches a *null* answer. `captureBubble`'s own header already warns that the focus-derived lookup "depends on `activeElement`" and adds a fallback for exactly that — but on device `activeElement` does not come back null. It comes back **stale**, pointing into an earlier turn's bubble: a real, plausible, wrong element. The fallback never fires, `captureBubble` then re-registers that wrong bubble under this answer's key, and `bubble.contains(fence)` is false for a fence sitting on screen. **That is the recurrence cause this entry asked for, and it generalises past this bug:** a null-guard cannot defend against an oracle that lies confidently, and every fix here has been a null-guard. **Fixed** with `uiGamepadFocusElement()` (reads `.gpfocus`, falls back to `activeElement` when no ring exists) at the three sites on this path. **Locked three ways:** three unit tests that go red without it; a new `ring-question` rule in `scripts/check-focus-patterns.mjs`; and — the part worth keeping — the discovery that the *existing* focus linter reported green over this bug, because `page-search` matches the `.activeElement` property access and `uiDocument.ts` had wrapped every such access behind a helper, leaving the one true positive grandfathered in the baseline. A rule that matches a syntax rather than a question stops matching the moment someone extracts a helper. **2026-08-27 — DISPROVEN ON DEVICE. The fix above is correct code and it does NOT fix this bug.** Two runs, identical conditions, one before the fix and one after (`workshop:test-evidence/SPOILER-REVEAL-BEFORE-fix.json`, `workshop:test-evidence/SPOILER-REVEAL-AFTER-fix.json`), with a masked fence on screen both times — `Focusable`, `tabindex="0"`, y=522 inside a 149–816 scroll band, `bubble.contains(fence)` true. Both walks are press-for-press identical: ask → user question → **Helpful** → Retry → Show diagnostics → Session context → Save chat → dead end. `neverReached: ["Spoiler"]` both times. The deployed bundle was hash-verified against the local build, so the new code was live. **What the two runs show that the reading did not:** the walk never lands on the **answer bubble at all**, nor on either of its two `bonsai-answer-stop` chunks (`tabindex="0"`, y=219 and y=303), nor the fence — Steam's vertical nav steps over the entire bubble subtree, from the user question straight to the reply actions, even though every node in it is `Panel Focusable` with `tabindex="0"`. **So the defect is upstream of everything the reading examined:** `handleAnswerBubbleMoveDown` cannot resolve the wrong bubble if it never runs, and it never runs, because the bubble never receives the press. Which bubble the code picks is downstream of a press that does not arrive. **This is the third time this entry has recorded a fix for a cause that was real but not load-bearing** (the `<pre>` wrapper 2026-08-23, the `activeElement` lookups 2026-08-26), and the pattern in all three is the same: a defect found by reading, confirmed to exist, and assumed to be *the* one. The entry's own instruction — do not fix this from the screen — should extend to: do not fix it from the source either, until a device run has shown which press is being lost. **Next measurement, not next fix:** why Steam skips a `Focusable` subtree with valid tabindex between two stops it does visit. The turn slot (`bonsai-chat-turn-slot Panel Focusable`) carries **no tabindex** while its children carry `0`, which is the one structural oddity in the chain and is worth measuring first. **The `uiGamepadFocusElement` change stays** — asking `activeElement` which control owns the ring is wrong on its own merits, it is locked by tests and the `ring-question` lint rule, and MICRO-04 proved that class real. It is simply not this bug. What is new is that it is now reproducible on demand in about a minute, so any fix can be checked rather than hoped at. **2026-08-27 — the check ran, and the answer is no: the fence is still skipped, and this time the reason is measured rather than read.** Every validity hole in the 08-26 run was closed first: the deployed bundle matched the local build byte for byte (md5), `plugin_loader` was restarted so the running QAM provably loaded it, and the masked fence was confirmed on screen before the walk — 238×57px, in viewport, `tabindex="0"`, no `<pre>` ancestor (both earlier fixes hold on device). The same 10-step walk still goes ask → question echo → Helpful → Retry → Show diagnostics → Session context → Save chat, `never reached: Spoiler` (`workshop:test-evidence/SPOILER-REVEAL-AFTER-fix-v2.json`, fresh turn: the ocarina story-twists frozen chip, `gemma4:e2b-it-qat`, no game running). **Then the decisive measurement: with the ring on the turn header, a real controller DOWN press delivered zero keyboard events to the page.** A passive capture-phase listener on `document` recorded nothing while the ring moved header → Helpful. So the entire D-pad intercept in [MainTabChatTranscript.tsx:269-309](../../src/components/MainTabChatTranscript.tsx#L269-L309) — the header→bubble entry edge *and* the masked-fence diversion it guards — is dead code on device: Steam routes the D-pad through its own focus tree and never dispatches DOM keyboard events into the plugin. It runs fine under vitest, where tests dispatch real KeyboardEvents — **which is the recurrence engine this entry kept asking for: every fix inside that listener goes green at the desk and never executes on hardware.** (`68caa4d`'s ring-not-activeElement fix is still correct, but on this path it is only reachable from the dead listener.) Also measured, same session: Steam's *default* UP from Helpful does enter the bubble (one stop, chunk 0), DOWN from the header skips the whole bubble, and the fence chunk takes the ring in neither direction — every element involved is `Focusable` with `tabindex="0"`, so this is not a missing-Focusable bug either. **Fix direction:** move these edges onto Decky `Focusable` navigation props (`onMoveDown`/`onMoveUp`), the one mechanism every on-device-confirmed fix in this subsystem already uses (ContextChipLadder, the ask bar, `liveTurnFocusGraph`), and add a `check-focus-patterns.mjs` rule flagging D-pad routing implemented via DOM `keydown` listeners. Full method, rig blockers hit, and their solutions: [audit/spoiler-dpad-01-keydown-dead-code-2026-08-27.md](../audit/spoiler-dpad-01-keydown-dead-code-2026-08-27.md).

- ~~★★ **Session context counts the newest turn twice**~~ — **fixed and confirmed on-Deck 2026-08-27 (SESSION-CONTEXT-DEDUPE-01).** After one completed Ask the panel header read **"Session context (2 turns)"** and the expanded list showed the same question twice — always *n + 1*, plainly visible in `DeckRecord_20260823_170847_game.mkv` (`one sentence` listed as two identical rows) and `DeckRecord_20260823_172915_game.mkv` (3 turns after two Asks). **Cause:** the strip built its rows as archived turns **plus** the live turn, and after a completed Ask the newest turn was in both — it lands in `askThreadCollapsed` from the post-Ask slot reload, while `liveTurn` stays populated because `transparencySnapshot` still holds that same turn's data. Nothing de-duplicated them. **Fix:** [SessionContextStrip.tsx](../../src/components/SessionContextStrip.tsx) now drops the live row when it matches the newest archived row, checked by id or by full trimmed question text — there is no shared id between a live turn (always `"live"`) and its archived record (minted fresh at archive time), so question text is the only identity signal both sides carry. `SessionContextTurn` gained a `question` field (full text, used only for this comparison — display still uses the existing 48-char `label`), threaded through from [MainTabChatTranscript.tsx](../../src/components/MainTabChatTranscript.tsx)'s `liveTurn` construction. **Did not** fix by subtracting one from the header count — the duplicate **row** was the visible half of the bug, and the header count now falls out of the deduplicated row list rather than being patched separately. Two tests in [SessionContextStrip.test.tsx](../../src/components/SessionContextStrip.test.tsx): one archived turn + a live turn with the same question collapses to one row and `(1 turn)`; a live turn with a genuinely different question keeps both rows and `(2 turns)`, so mid-Ask behaviour (a new question in flight while an older one is archived) is preserved. **Confirmed on-Deck 2026-08-27 by the rig, real controller presses over the ESP32 bridge:** asked *"what time is it"* (Strategy mode, no game running), waited for the reply, read the strip header — **"Session context (1 turn) ▸"**, not (2 turns); D-pad'd to the header and pressed A to expand — **"(1 turn) ▾"** with exactly one row (*"what time is it"*), no duplicate. This was blocking [20-frozen-chip-qa-batches.md](../../../bonsAI-workshop/archive/20-frozen-chip-qa-batches.md) § 4.3, which checks the panel says "three turns" after three questions — now unblocked.

- ~~★ **A revealed spoiler cannot be re-hidden with the controller — *tap to hide* does nothing**~~ — **fixed and confirmed on-Deck 2026-08-27 (SPOILER-COLLAPSE-01).** Reported by the maintainer, reproduced and root-caused the same day. The control itself was healthy: `.bonsai-spoiler-collapse-target` is a `Focusable` with `onActivate` and the same A-only guard as the reveal fence ([MainTabBonsaiAiMarkdownChunk.tsx:227-235](../../src/components/MainTabBonsaiAiMarkdownChunk.tsx#L227-L235)), `tabindex="0"`, on screen — and touch worked, since `onClick` goes straight to the button. **It just never took the ring.** Measured on device: walking Down parks the ring on the *section stop* that contains it (`bonsai-answer-stop`, 245×176px) — never on the 17px collapse target inside — and the stop's own `onActivate` was a deliberate no-op (`stopNavProps` in [buildAnswerBubbleElement.tsx](../../src/utils/buildAnswerBubbleElement.tsx)), kept so A could not early-reveal a wait chip (STREAM-03). `spoilerFenceRegistry` diverts the D-pad walk only onto **masked** reveal targets by design (*"once revealed there is nothing left to navigate to"*), so nothing offered the collapse control either. **Fix:** `stopNavProps`'s `onActivate` now reads the gamepad ring (`uiGamepadFocusElement()`, not `activeElement` — the same reason `moveUp` in the same file already does) and, if a `.bonsai-spoiler-collapse-target button` sits inside the ringed stop, clicks it — reusing the fence's own `setOpen(false)` path rather than adding a second one. **STREAM-03's exclusions needed no extra code:** a masked spoiler renders `.bonsai-spoiler-reveal-target` and a wait chip renders neither class, so the query comes up empty on both and the press still does nothing there. Direction presses (`onMoveDown`/`onMoveUp`) are untouched, so the 2026-08-04 constraint — D-pad Down over a revealed fence must not collapse it — still holds structurally, not by a new check. Three tests added to `buildAnswerBubbleElement.test.tsx`'s existing press block, built the same way `answerStopRegistry.test.ts` simulates the ring (a `.gpfocus`-classed element, since the fake `Focusable` test stub drops `onActivate` from the DOM and these call `stopNavProps` directly): a stop whose ring holds a collapse target clicks it; a stop whose ring holds a masked reveal target or a wait chip does nothing. **Confirmed on-Deck 2026-08-27 by the rig, real controller presses over the ESP32 bridge** (Strategy mode, no game running, frozen chip *"what happens at the end of ocarina of time"*): D-pad Down parked the ring on `.bonsai-spoiler-reveal-target` itself, confirming SPOILER-DPAD-01 still holds; **A** revealed it (masked 1→0, collapse 0→1); D-pad Down to the next stop parked the ring on the containing section stop, not the collapse target — reproducing the bug's exact starting condition on real hardware; **A** there collapsed it (masked 0→1, collapse 1→0). Re-pressing A on the same stop once re-masked did nothing, twice — the STREAM-03 exclusion holds under a real press, not just in the unit test.

- ~~★ **A rendered reply breaks a line mid-sentence**~~ — **fixed 2026-08-27, desk-only — verified, no device dependency (CHUNK-SENTENCE-CUT-01).** The answer displayed as *"…they walk right into ya and go BOOM"* / newline / *". The trick is to keep your distance"* — the full stop orphaned onto its own line, ahead of the sentence it ends — while the Desktop ask trace showed *"go BOOM. The trick is…"* as one unbroken sentence in the raw model output, the post-formatting text, and the final UI text, proving the break was introduced by the display layer. **Cause:** `findSafeCutInRange` in [splitResponseIntoChunks.ts](../../src/utils/splitResponseIntoChunks.ts), used when a long single-paragraph reply (no blank lines) has to be density-split at ~300 chars for D-pad chunk stops. `text.lastIndexOf(". ", limit)` returns the index of the **`.`** character itself, and that index was used directly as the cut point — so the slice for the current chunk ended right *before* the period, and the next chunk began with it. This was not specific to shouted/all-caps words (the roadmap entry's "plausible trigger" theory) — it orphaned the period on **every** density split that happened to land on a `". "` boundary, all-caps or not. **Fix:** advance the cut point by 2 (past both the period and the space) when a `". "` match is found, so the sentence's own full stop stays with the sentence it closes. **Method:** wrote the failing test first, per the plan — `splitResponseIntoChunks.test.ts` gained a case that pads a long single-paragraph filler around the exact reported sentence (plus `KABOOM.` and `RUN.` variants) so the split lands on this boundary, confirmed it failed against the unfixed splitter (`expected true to be false`, a chunk starting with a bare `.`), then applied the fix and confirmed all three variants and the full 632-test suite green. `prepareStreamMarkdown` (the streaming-time splitter, `streamMarkdownPrepare.ts`) was checked and cleared — it only splits on fence boundaries and newlines, never on a sentence heuristic, so it was never a second site for this bug. **Scope guard held:** `splitResponseIntoChunks.test.ts`'s existing paragraph/fence tests and `buildAnswerBubbleElement.test.tsx`'s stop-count tests are unchanged and green, so chunk counts for ordinary multi-paragraph replies did not move.

- ~~★★ **Session context strip never lists archived turns**~~ — **fixed 2026-08-23, on-Deck verification owed.** `SessionContextStrip` filters archived rows on `t.transparency && chipsFromSnapshot(t.transparency).length > 0`, but a slot-restored turn always carried `transparency: null` — `chatSlotTurns.ts:28` hardcoded it, because `chat_slot_service.py` never saved a snapshot per turn in the first place. So the strip read *"Session context (1 turn)"* no matter how many questions had been asked in a slot. **A frontend-only fix could not close this** — `archivedTurnTransparency.ts` already let the *newest* archived turn borrow the live `get_input_transparency` snapshot, and that borrow is real but structurally bounded to one turn; the data for older turns was never on disk to reach for. **Fix is backend, as the bug called for:** `transparency_snapshot_for_chat_slot` (new, `transparency_service.py`) trims a full snapshot to the four fields the strip and chip ladder actually read — `route`, `success`, `context_chips`, `overflow_skips` — running `ensure_context_chips_on_snapshot` first, since three of the five snapshot builders (sanitizer block, capability denied, sanitizer command) build chips lazily at RPC-read time rather than at build time. `run_game_ai_request` (`game_ai_request.py`) now returns this trimmed dict under `result["transparency"]` at every one of its five exit points (success, error, and the three early-reject paths); `main.py`'s `_chat_slots_record_assistant_turn` threads it into `chat_append_turn`, which `_normalize_turn` in `chat_slot_service.py` sanitizes and persists on the assistant turn (a chip-less snapshot normalizes to `None`, so an empty placeholder cannot round-trip through disk as a countable turn). `chatSlotTurns.ts` now reads `turn.transparency` instead of the hardcoded `null`. A cancelled request's terminal `response_text` is overwritten with the cancel message in `main.py`, so its (stale, mid-flight) transparency is deliberately dropped rather than attached to a reply the user never saw. `AskThreadCollapsedTurn.transparency` widened to `TransparencySnapshot | ChatSlotTurnTransparency | null` (new type in `inputTransparency.ts`) since a restored turn now carries the trimmed shape, not the full one; `chipsFromSnapshot` / `transparencyUiAvailable` / `ContextChipLadder` widened to accept either via a `Pick<...>` structural type. **Kept the trim rather than persisting the full snapshot:** chat slots hold up to 200 turns each (`MAX_TURNS_PER_SLOT`), and the untrimmed snapshot carries the full system prompt, raw question/response text, and a developer JSON dump — none of which any persisted-turn UI reads. **Could not verify on-Deck:** whether the strip now correctly counts turns across a real multi-question slot after a Steam restart. Backend: `test_transparency_kb_retrieval.py` (`TransparencySnapshotForChatSlotTests`), `test_chat_slot_service.py`, `test_chat_slot_ownership.py`. Frontend: `chatSlotTurns.test.ts`, `archivedTurnTransparency.test.ts`. Files: [transparency_service.py](../../py_modules/backend/services/transparency_service.py), [game_ai_request.py](../../py_modules/backend/services/game_ai_request.py), [chat_slot_service.py](../../py_modules/backend/services/chat_slot_service.py), [main.py](../../main.py), [chatSlotTurns.ts](../../src/utils/chatSlotTurns.ts), [chatSlotsApi.ts](../../src/utils/chatSlotsApi.ts), [inputTransparency.ts](../../src/utils/inputTransparency.ts), [archivedTurnTransparency.ts](../../src/utils/archivedTurnTransparency.ts), [SessionContextStrip.tsx](../../src/components/SessionContextStrip.tsx).

- ~~★★ **"Running game could not be matched" claims a game is running when none is**~~ — **fixed 2026-08-23, on-Deck verification owed.** `kb_coverage_chip_label` mapped both `no_sections` (a resolved game with an empty corpus entry) and `app_unresolved` (a game Steam reported that the corpus could not resolve) to the same label, `KB: none for this game`, and the `app_unresolved` Show-details bullet reads *"Running game could not be matched to corpus entries."* — false with no game running at all, since desktop context (nothing running) hit `app_unresolved` too: `summarize_kb_coverage` resolved an empty `app_id`/`app_name` the same way it resolved a real, unmatched one. **Took the fourth-state option, not a reworded string** — `no_sections` and `app_unresolved` both stay true and useful for an actually-running-but-uncovered game; only the no-game-at-all case needed to stop borrowing that language. `summarize_kb_coverage` (`knowledge_base_service.py`) now returns a new `no_app` status before game resolution runs at all, gated on the same emptiness test `game_ai_request.py` already used one call site up for D19 text-title resolution (`not app_id.strip() and not app_name.strip()`). `kb_coverage_chip_label` reads `KB: no game running` for it; `kb_coverage_detail_bullets` reads *"No game is running, so there is nothing to look up."* Backend: 2 new cases in `test_knowledge_base_service.py` (`summarize_kb_coverage`), 2 new cases in `test_transparency_kb_retrieval.py` (chip label + bullet distinctness). Files: [knowledge_base_service.py](../../py_modules/backend/services/knowledge_base_service.py), [transparency_service.py](../../py_modules/backend/services/transparency_service.py).
- ~~★★ **No destructive-advice guardrail (compatdata / prefix deletes)**~~ — **fixed 2026-08-23, on-Deck verification owed (DESTRUCT-ADVICE-01).** No production *output-side* guardrail existed against reckless compatdata/prefix/save-data deletes. The only mitigation was prompt-side ([ollama_prompts.py:926](../../py_modules/backend/services/ollama_prompts.py), the caveman-style "Auto-clarity" instruction) — input to the model, never checked against what came back, so a model that ignored it produced unguarded destructive advice. Per the recommended v1 in [12-deep-mod-ai-hints-feasibility.md](../../../bonsAI-workshop/planning/12-deep-mod-ai-hints-feasibility.md) §5.3.
  - **What it does.** New module [destructive_advice_guard.py](../../py_modules/backend/services/destructive_advice_guard.py): `check_destructive_advice` flags a reply where a destructive verb (delete/remove/wipe/erase/format/reformat/uninstall/nuke/clear out/get rid of/`rm -rf`) and a destructive target (compatdata, Wine/Proton prefix, `pfx`, save file/data/game) land in the **same sentence**, with no backup-step language (back up, make/keep a copy) anywhere in the whole reply. A lightweight negation check (don't/shouldn't/no need to/…) keeps the guard from flagging its own disclaimers — *"you don't need to delete your save data"* does not trip it. When flagged, `append_destructive_advice_notice` appends a visible **bonsAI safety check** line to the reply; nothing is blocked, truncated, or rewritten, so an otherwise-useful reply still reaches the user.
  - **Where it runs, and the cost of that choice.** Wired into `run_game_ai_request` ([game_ai_request.py](../../py_modules/backend/services/game_ai_request.py)) right after a successful Ollama call, on the finished reply text — not per streamed token. Token streaming ([ollama_ask_service.py](../../py_modules/backend/services/ollama_ask_service.py)'s `on_delta` callback) already publishes partial text to the UI as it arrives, independent of this check, so on a streamed Ask the raw dangerous text is visible on screen before the notice can be appended after generation completes. Catching that earlier would mean scanning partial, still-growing text and deciding when to abort a stream mid-generation — materially bigger than one output-side check, and out of scope here.
  - **Departure from the plan.** §5.3 names `response_verify.py` as the natural home for this. Given it its own file instead: `response_verify.py`'s checks are a different shape (hallucination-pattern heuristics plus an optional second-model YES/NO call over HTTP) with no logic in common with a pure regex rule, and — more concretely for a multi-agent session — a new file carries no risk of colliding with edits landing in `response_verify.py` or `transparency_service.py` from unrelated work in the same window. Also **not** wired through the existing `response_verify`/transparency-snapshot field (`build_ollama_route_snapshot`'s `verify_result` parameter, currently always `None` in production — nothing populates it today) to keep the change to files this guardrail alone owns; the notice reaches the user because it is appended to `response_text` before that becomes both the RPC return value and the transparency snapshot's `final_response`.
  - **Coverage:** 16 unit tests in `test_destructive_advice_guard.py` (dangerous sentence forms in one direction; the close-but-innocent forms it must not fire on in the other — "remove the mod", "delete the shortcut", "remove one of the smaller background models", a reply that already includes a backup step, "you don't need to delete your save data", "you should not delete the compatdata folder") and 4 wiring tests in `test_destructive_advice_wiring.py` that drive `run_game_ai_request` through a fake plugin and assert the notice lands in both the RPC response and the persisted transparency snapshot, and does not fire on a failed Ollama call.
  - **What is unverified without the Deck:** whether a real model's actual phrasing for this kind of advice matches the verb/target patterns (tuned against plausible phrasing, not observed model output), and how the appended notice renders inline in the markdown answer bubble.

- ~~★★ **Expert mode attaches fewer knowledge cards than Strategy**~~ — **fixed 2026-08-18, on-Deck verification owed (KB-EXPERT-01).** Two mode-keyed knobs disagreed about what Expert means. `_budget_for_mode` gave Expert the **largest** card budget (speed 1 / strategy 3 / expert 5), while `implicit_route = (ask_mode or "").strip().lower() != "strategy"` put it on the **strictest** relevance bar — `IMPLICIT_ROUTE_RELEVANCE_FLOOR` 4.0 against `BM25_RELEVANCE_FLOOR` 1.0 — because the test asked for Strategy **by name** rather than for the thing Strategy stands for. So the mode a stuck player picks for maximum depth was the one hiding the most corpus. Measured on device 2026-08-17 (corpus `2026.08.16`, DRG Survivor `2321470`) and reproduced exactly on the seed corpus: *"what class should i pick"* → Strategy 2 cards, Expert 1 (`Upgrades and overclocks` scores bm25 2.13 and died at the 4.0 floor); *"what should i upgrade"* → Strategy 3, Expert 1. **Fix:** `_DECLARED_GAME_ASK_MODES = frozenset({"strategy", "expert"})` is now the single definition of "the user declared this Ask to be about the game", and the flag is membership in it. After: Expert 2 and 3 respectively, matching Strategy. **The coupling is the point.** The vector recall pass shipped the same day gates on the same flag, so Expert gained the loose floor *and* its own recall path in one edit — before this, Expert would have been the only declared-game mode with neither. `_budget_for_mode` now carries a docstring pointing at its sibling knob, from the side that drifted. **What is deliberately unchanged:** Speed stays implicit, and the other `ask_mode == "strategy"` tests elsewhere in the backend (roleplay suffix, compose intent, domain guidance) were left alone — they are different questions and widening them needs its own evidence. **Why no gate caught it:** KB-ASKMODE-01 asserted D17's promise that cards attach in *every* mode, which passed; nothing compared the counts *between* modes, and the two unit tests that touch mode use compat (where the floor is not route-keyed) or Speed. Files: [knowledge_base_service.py](../../py_modules/backend/knowledge/knowledge_base_service.py), 2 tests in [test_knowledge_base_modes_and_named_titles.py](../../tests/test_knowledge_base_modes_and_named_titles.py).

- ~~★★★ **Hybrid retrieval's vector half adds no recall — it only re-orders what BM25 already found**~~ — **fixed 2026-08-18, on-Deck verification owed (KB-RECALL-01).** Every candidate came from one FTS query and the vectors were then loaded **for those candidates only** — `_load_section_vectors(conn, [c.section_id for c in cards])` — so RRF re-ranked a keyword shortlist rather than fusing two recall paths. The guard was `if nomic_ready and cards:`, which meant that when BM25 returned nothing, **no embedding was computed at all** and a semantically perfect card was unreachable. Measured on Deck 2026-08-17 (corpus `2026.08.16`, floor 0.0, shortlist 30, so neither was the limiter): *"how do i kill the big armoured bug boss"* → 0 candidates with the Glyphid Dreadnought card present; *"which character is best for a beginner"* → 0 with Classes present; *"tips for the thorny plant level"* → 1, and the wrong card. **Fix:** `_vector_recall_sections` ranks **every** section of the resolved game by cosine and returns the above-floor cards the keyword half missed, plus the game's vectors; `_fuse_cards_by_rrf` takes them as `recall_cards` and fuses two genuine lists. A recall-only card takes an FTS rank one past the end of the keyword list — the same one-step backfill a vectorless card already took in the vector ranking, so the two halves stay symmetric and the top keyword hit is not unseated by a card FTS never found. Scoped per-game for the same reason `_search_sections` is (wrong-game advice is worse than none); brute force over 5–13 cards, so no ANN index — Phase 7's sqlite-vss item is now an optimisation of a path that exists rather than a prerequisite for it, and this is the **meaning-fallback** blend Phase 7 locked on 2026-07-30. **Gated to the explicit route.** The pass costs an embed round trip (793–900 ms on Deck) and, at a floor loose enough to catch a paraphrase, will attach *something* to almost any question — so it runs only when the user declared the Ask to be about the game, keyed off the same `implicit_route` flag that already picks the relevance floor, so the two cannot drift. (Consequence worth knowing: Expert is on the implicit route today, so it gets no recall pass until the open Expert-floor bug lands, which fixes both at once.) **The floor is measured, and the measurement is the interesting part:** across 15 paraphrased questions with a known answer and 12 off-topic Asks, the correct card scored **0.519–0.738** and the best card for an off-topic Ask scored **0.435–0.593** — the distributions **overlap**, so no absolute floor separates them. A z-score-over-the-game's-cards alternative was measured and rejected (off-topic z(top) ran 1.10–2.32 against 1.10–2.42 for relevant — with 5–13 cards in a game, *something* always stands out). The conclusion: whether an Ask is about the game is a **routing** question, not a retrieval one, which is why precision here rests on the route gate and `VECTOR_RECALL_FLOOR = 0.50` only has to beat `_genre_fallback` — the generic genre card that is what the explicit route attached before when BM25 found nothing (*"what is the capital of peru"* with DRG running still attaches "Soulslike basics: learn dodge timing…", which is the bar). `VECTOR_RECALL_K = 3` bounds what a wrong recall costs. **Result** on `kb_eval_v2` (98 labeled strategy rows, paired, one embedding per case): top-3 **95.9% → 100.0%**, top-1 unchanged at 83.7%, **zero** regressions. **Why no gate caught the original:** KB-RRF-01 confirmed the embed fires and the timings are non-zero; KB-EVAL-02 measured arm accuracy on queries that mostly had keyword hits. Neither asked whether the vector half ever changed *which* cards were found — the RRF unit tests all pass a shortlist in and are structurally unable to notice that nothing else could get in. Files: [knowledge_base_service.py](../../py_modules/backend/knowledge/knowledge_base_service.py) (`_vector_recall_sections`, `_section_row_to_card`, `_fuse_cards_by_rrf`, `VECTOR_RECALL_FLOOR`, `VECTOR_RECALL_K`), 8 tests in [test_knowledge_base_hybrid_vector_recall.py](../../tests/test_knowledge_base_hybrid_vector_recall.py). Measurement: `workshop:archive/rag-vector-recall-floor-2026-08-18.md`.

- ~~★★ **Named chat slots silently drop every turn (data loss)**~~ — **fixed 2026-08-16 (`d167f8e`), on-Deck verification owed (CHAT-SLOTS-V2-01…06).** **Root cause: `ensureActiveSlotForAsk` was written, exported, unit-tested — and never called by any production code.** It exists in [useChatSlots.ts:143](../../src/hooks/useChatSlots.ts) precisely to create a slot when none is active and hand back the id, and the only references to it in the tree were its own definition, its return object, and `useChatSlots.test.ts`. So on a fresh session `activeSlotIdRef.current` stayed `null` (it initialises from session survival, which is null on a cold start), the payload spread `...(a.activeSlotIdRef?.current ? …)` contributed nothing, and the backend dropped both turns. **Fix:** the Ask submit path resolves a slot id *before* the RPC — `useBonsaiAskOrchestration` takes an `ensureActiveSlotForAsk` arg ([useBonsaiAskOrchestration.ts:954](../../src/hooks/useBonsaiAskOrchestration.ts)) and sends what it returns. Free on the common path (the function returns the active id without a round trip when one is selected) and best-effort by design: if slot creation fails the Ask still runs, unpersisted, exactly as before. Wired through `ensureActiveSlotForAskRef` in [index.tsx:449](../../src/index.tsx), matching the `reloadSlotTranscriptRef` indirection that exists because `useChatSlots` is declared after the orchestration hook. Two tests added; a mutation reverting the payload to the ref turns the first one red. **Why no gate caught it:** the unit tests covered the function and the RPC contract on both sides — nothing asserted that anything *called* it. **Original report:** found on-Deck 2026-08-16 during KB QA, from the plugin log — nothing on screen looked wrong, the reply rendered normally and only the *persistence* was lost. Every Ask logged `chat_slots: no slot for request_id=N — assistant turn dropped` ([main.py:2468](../../main.py)) after a successful 23s reply, and the v2 store `chat_slots/` ([chat_slot_service.py:22](../../py_modules/backend/services/chat_slot_service.py)) had never been created on the QA Deck — the settings dir held only the pre-v2 `chat_threads/`, last written 2026-07-17. **Mechanism:** the slot id is parsed out of the question text — `Plugin._parse_chat_slot_id(question)` at [main.py:2655](../../main.py) — and *both* the user turn and the `_chat_slot_by_request` mapping are written only inside `if chat_slot_id:`, so with no id the user turn was dropped **silently** and the assistant turn **loudly**. That a question-text marker is the contract across the TS↔Python boundary, with no compile-time check, remains the fragile part worth revisiting. Detail: [testing.md](../testing.md) CHAT-SLOTS-V2 row.

- ~~★ **Unified input + Ask bar no longer span QAM width**~~ — **fixed 2026-08-16 across three passes, verified on-Deck by measurement; visual walk (ASK-WIDTH-01) still owed.** Root cause was **not** the measurement loop and **not** Steam's outer chain: Steam ships **hashed class names** on the current build, so `[class*="PanelSection"]` matches **0 elements** inside the QAM (and `.decky-qam-scope` does not exist either). Every `PanelSection` reset in [section-3.ts](../../src/styles/sections/section-3.ts) — including the `padding-left/right: 0` one written for exactly this — had therefore been silently inert, leaving that element's `padding: 0 16px` in force on every Main row. `_TabContentsScroll` survives as a literal, which is why that one reset did work and masked the problem. Fix reaches the element **by structure** (`div:has(> .bonsai-full-bleed-row)`, [section-4.ts:59](../../src/styles/sections/section-4.ts)) so it cannot rot when Steam rehashes; `:has()` verified supported on the Deck's CEF in the same run. **Measured before → after** with `workshop:scripts/probe_deck_ask_row_width.py`: unified host and Ask row went `x=63.99 w=268.02` → `x=48 w=300`, matching the `_TabContentsScroll` column exactly; **V1 `15.99px` each side → `0px`**; 32px reclaimed, +11.9% row width. Earlier passes that were necessary but not sufficient: `BONSAI_PLUGIN_SIDE_PAD_PX` 4 → 0, the Ask row's measured-px width replaced by `width: 100%` (all three CSS vars, both tuning constants and the imperative width writes deleted; the hook still measures the field's painted bounds, which the caret overlay genuinely needs), and Decky's `TextField` `.Panel.Focusable` wrapper forced to fill the glass card in two forms (a `:has(textarea)` rule and a positional child-combinator rule) so it does not depend on `:has()` support. `useQamPanelSideBleed` (which walks `.bonsai-scope` up to and including the QAM tab pane clearing horizontal padding and fixed side margins) is a **no-op on this build** — the probe shows every ancestor above the scope already at zero padding; it is kept as a guard for a Steam build that adds one, logs what it reclaimed once per session under `ASK-WIDTH-01`, and 5 unit tests pin the walk boundary and the `auto`-margin case. The rule earned by this bug is **design-language Rule 1** ([design-language.md](../design-language.md)): the QAM column is 300 CSS px, never target Steam/Decky by class name, width comes from CSS not measurement. Files: [constants.ts](../../src/features/unified-input/constants.ts), [scopeBase.ts](../../src/styles/sections/scopeBase.ts), [section-3.ts](../../src/styles/sections/section-3.ts), [section-4.ts](../../src/styles/sections/section-4.ts), [useUnifiedInputSurface.ts](../../src/features/unified-input/useUnifiedInputSurface.ts), [useQamPanelSideBleed.ts](../../src/hooks/useQamPanelSideBleed.ts), [probe_deck_ask_row_width.py](../../../bonsAI-workshop/scripts/probe_deck_ask_row_width.py).

- ~~★★★ **Soft `num_predict` + thinking budget**~~ — **fixed 2026-08-10.** Hard Ollama wall (500/900) with no continue and unconditional `think: False` capped reply length/quality. **v1:** per-mode visible caps (Speed 800 / Deep 1200 / Strategy 1600); soft auto-continue on `done_reason=length` (max 2) with ephemeral stream-tail **`Continuing…`** stripped before persist; **C1** `ollama_ask_budgets.resolve_ask_token_budgets` splits visible vs thinking budgets while keeping `think: false` on the wire until **Thinking effort control**. Empty continue stops quietly; Stop mid-continue still STREAM-04; Strategy continues with incomplete-fence hide unchanged. Files: `ollama_ask_budgets.py`, `ollama_service.py` (`_stream_ollama_chat_once` + soft-continue loop). Unit: `tests/test_ollama_ask_budgets.py`, soft-continue cases in `tests/test_ollama_service.py`. On-Deck: **SOFT-PREDICT-01…05**. Lock: [16-soft-num-predict-thinking-budget.md](../../../bonsAI-workshop/archive/16-soft-num-predict-thinking-budget.md).

- ~~★★ **Session RAG chip candidate pool is 86% filler**~~ — **fixed 2026-08-03 (A + B + D).** For DRG Survivor the pool was **29 candidates, 25 of them** the template `Any known <topic> issues for this game?`. Root cause was not tuning: `_curtail_compat_topic_to_chip` fell back to `f"Any known {key} issues for this game?"` for any topic outside a 3-entry curated map, publishing **raw corpus topic slugs** as prompt text — real chips read *"Any known steam_machine issues for this game?"*, plus `bpm`, `desktop_mode`, `gaming_mode`, `wine`, `windows_steam`, `steamvr`.
  - **A — dropped the verbatim fallback.** Only curated topics become chips. That left `_curtail_compat_topic_to_chip` with no callers, so it was deleted; the slug leak is now structurally impossible rather than merely unused.
  - **B — capped generic compat chips at 2** (`_MAX_COMPAT_CHIP_CANDIDATES`) and ordered them by `_COMPAT_CHIP_TEMPLATES` insertion order instead of `pattern_id`, so displayed chips no longer shuffle with corpus row order. `"deck"` is ordered last because it is textually identical to a static seed.
  - **D — a chip must name something from the corpus for the running game.** With zero sections the RPC now returns `{ok: false, reason: "no_sections" | "app_unresolved"}`, which the frontend already treats as "use static seeds" without logging an error. Previously an uncovered game got generic-only chips indistinguishable from static seeds.
  - **Result, measured on-device:** DRG Survivor 29 → **4** candidates — `How do I beat Glyphid Dreadnought?`, `Tips for Hollow Bough in this game?`, then the two curated compat chips. An uncovered appId returns `ok: false` and falls back to seeds. **No percentage was targeted**; the rule is *a session RAG chip either names a corpus entity for this game or is one of the curated compat topics*, which is checkable rather than tunable.
  - **Still open (option C, not taken):** `"How well does this game run on Deck?"` remains both a curated compat template and a static seed ([presets.ts:61](../../src/data/presets.ts)). De-duplicating properly needs the seed list shared across the TS/Python boundary. With the cap at 2 it is currently never reached, so the duplicate is latent rather than visible.
  - **Ceiling unchanged:** the strategy corpus is the real limit — DRG has 2 sections against a per-game cap of 6 (options E and F from the 2026-08-03 discussion: game-aware compat filtering, and growing the corpus).

- ~~★★ **Preset chips never re-roll once a session survival snapshot exists**~~ — **fixed 2026-08-03, maintainer call: reopening should re-roll.** `coldMountPresetReseedDoneRef` was initialized to `!!survivalPeek?.suggestedPrompts?.length`, so a restored session skipped the cold-mount reseed and kept the same three chips for the rest of the Steam session — meaning the session RAG roll never re-ran and RAG chips could not appear after the first seeding. Now initialized to `false`, so every mount reseeds. Restored prompts stay on screen until the reseed's RPC resolves, so there is no empty carousel frame.

- ~~★ **Session RAG chips are hard to QA — 30% per-slot probability**~~ — **fixed 2026-08-03.** `SESSION_RAG_CHIP_PROBABILITY = 0.3` is rolled per static-seed slot, so with `getRandomPresets(3)` a correct backend still shows **zero** RAG chips about 34% of the time (`0.7³`) — fine as product behavior, useless as a test procedure. Added **Developer tab → Force session RAG chips (QA)** (`dev_force_session_rag_chips`, default off), which sets the probability to 1.0 **and forces an immediate reseed** so the frozen-snapshot behavior above cannot mask it. **SESSION-RAG-CHIPS-01** is now deterministic.

- ~~★ **Static seed tells you to enable the knowledge base when it is already on**~~ — **fixed 2026-08-07 (Wave 2 F).** `"Enable local knowledge base for better game tips"` was an ordinary static seed with no gate on `use_local_knowledge_base`, so users who already enabled the KB still saw a chip implying it was off — and timer-driven re-samples in `MainTabPresetAnimatedChips` (`getRandomPresetExcluding` on 60s loops) could bring it back seconds after a mount-only fix. **Fix:** `PresetSamplerOptions.useLocalKnowledgeBase` filters the KB-advice seed when the setting is on across `getRandomPresets`, `getContextualPresets`, and `getRandomPresetExcluding`; flag threaded through `useBonsaiAskOrchestration`, `MainTabPresetAnimatedChips` (including `presetChipsPropsEqual` and `useMainTabPayload` deps). Gates on the setting only — not corpus `installed`. Unit: `presets.test.ts`. On-Deck: **PRESET-KB-SEED-01**.

- ~~★★★ **Session RAG chips could never appear: the mount reseed raced `load_settings`**~~ — **fixed 2026-08-03.** This was the reason the maintainer still saw no Dreadnought chip after the three fixes above, across ~10 plugin opens with DRG Survivor running. `useLocalKnowledgeBase` starts at its UI default of `false` ([bonsaiSettingsSchema.ts:241](../../src/data/bonsaiSettingsSchema.ts)) and only becomes true when `load_settings` resolves ([usePluginSettings.ts:338](../../src/hooks/usePluginSettings.ts)). The cold-mount effect ran first, so `reseedSuggestedPrompts` took its KB-off early return — **and still set `coldMountPresetReseedDoneRef`**. The re-run that hydration triggers was then swallowed by that same guard, so `get_session_rag_chip_candidates` was never called on a normal open. Neither earlier fix could help: re-rolling on every reopen just re-ran the identical race, and the appId effect never fires when the game is already running (`trackedRunningAppId` initializes synchronously from `Router.MainRunningApp`, [useStrategyChecklistSession.ts:42](../../src/hooks/useStrategyChecklistSession.ts)). The mount reseed now waits for `settingsLoaded`.
  - **Why the QA override appeared to work while the real path did not:** `dev_force_session_rag_chips` reseeds on *change*, and hydration flips it `false → true` — after `useLocalKnowledgeBase` is already true. So the override had its own working path into the carousel and told us nothing about the default one. A QA toggle that bypasses the broken step cannot verify the step.
  - **Coverage:** two tests in `useBonsaiAskOrchestration.test.ts`. Mutation-checked — removing the `settingsLoaded` wait fails the first one.
  - **Confirmed in the UI 2026-08-03:** maintainer saw the `Glyphid Dreadnought` chip with DRG Survivor running and the override off. **SESSION-RAG-CHIPS-01** moves to Verified — the first time the feature was observed working rather than inferred from RPC output.

- ~~★ **Stopping an Ask in its first second keeps markup debris as the answer**~~ — **fixed and verified on-device 2026-08-04.** Found by `workshop:scripts/archive/probe_deck_step12_extractions.py` aborting a live streaming Ask ~0.5s in: the kept partial was **one character, `<`**. It needed **two** fixes, and the first one alone looked like success:
  - **Half one — the tag stripper.** `_strip_incomplete_bonsai_status_open` ([bonsai_stream_tags.py](../../py_modules/backend/services/bonsai_stream_tags.py)) already hid `<bons`, `<bonsai-stat` and even broken `<bons you're asking…`, but returned a **bare `<`** unchanged: with nothing after the bracket its match counter was zero, which the code read as "not a tag". Reaching that branch means every character after the `<` matched the opener, so an empty remainder is an incomplete opener too. Safe because a `<` followed by anything that is not the opener (`a < b`) still returns early and is kept — and while streaming, a genuine `<` is hidden for exactly one token before the divergence brings it back.
  - **Half two — the abort path, found only because the probe was strengthened.** After half one the kept text became ```` ``` ````, the opening of a code fence. The general defect was never tag-specific: `abort_background_game_ai` kept *any* non-empty partial, and on the first frame of a reply that is whatever markup arrived first. It now requires `partial_stream_has_content` — at least one alphanumeric character. **Deliberately no minimum length**: "42" and "Yes" are complete answers.
  - **Verified on-device:** an aborted Ask now returns `Request cancelled.` rather than `<` or ```` ``` ````. The probe asserts the kept text contains an alphanumeric character, so this cannot regress silently. **Lesson worth keeping:** the first fix passed the probe because the probe only asked whether *something* was kept. A check that cannot distinguish a real answer from debris is not a check.

- ~~★ **A finished voice install survives "Clear all plugin data"**~~ — **fixed 2026-08-04, maintainer call.** Found while extracting the teardown helper (step 12.3); pre-existing. In `clear_plugin_data`, the three voice-install resets — `_voice_install_task`, `_voice_install_cancel`, `_voice_install_state` — sat **inside** the `if vit is not None and not vit.done()` guard, while the background-Ask and local-Ollama blocks immediately above reset unconditionally. So a voice install that *completed* earlier in the session survived the clear, and `get_voice_install_status` kept serving that result after the files it described were deleted. Now `_reset_voice_install_after_clear`, unconditional, matching the other two teardowns. Extracted to its own method so it is testable without driving the whole RPC, which also touches settings, disk reset and Ollama teardown. **Coverage:** 6 tests, two of which fail against the previous code — verified by reverting the fix. **Still worth the Deck check** (**VOICE-CLEAR-01**): the unit tests prove the state resets, not that Settings → Voice renders the reset state.

- ~~★★ **Session context header is not D-pad focusable**~~ — **fixed 2026-08-04, awaiting on-Deck confirmation.** Reported alongside the spoiler bug and it is the same family: the header is a bare `<button>` ([SessionContextStrip.tsx:75](../../src/components/SessionContextStrip.tsx)), and Decky's gamepad navigation only visits `Focusable`s, so it was touch-only. Wrapped in `Focusable` with `onActivate` / `onButtonDown`, matching the pattern the turn rows immediately below it already use. Unlike the spoiler this needed no navigation diversion — the control simply was not in the focus graph. **Worth a sweep:** a bare `<button>` with no `Focusable` wrapper is unreachable by D-pad anywhere in the plugin, and these two were found by accident rather than by looking.

- ~~★★★ **Nothing below Retry / Show details is reachable by D-pad**~~ — **root-caused and fixed 2026-08-04, awaiting on-Deck confirmation.** Reported with `screenshots/DeckCapture_20260804_150943_game.png`: focus sits on Retry, and Down reaches neither **Show diagnostics**, **Session context** nor **Save chat to Desktop**. **Two independent causes, both measured on device rather than reasoned about.** **(1) `onMoveUp` / `onMoveDown` do nothing on a Decky `Button`.** They are SteamUI `Focusable` props — SteamUI's own bundle uses them 17 times, always on a Focusable container — but they are absent from Decky's `FooterLegendProps` / `DialogButtonProps`, and a `DialogButton` does not forward them. Walking the React fibers on device shows the difference plainly: the answer bubble's `onMoveDown` sits on Steam's own Focusable component (`g`), while the Retry button's copy stops at the `DialogButton` wrapper and reaches no Focusable at all. All four reply stops passed their move handlers through `deckNav` on the `Button`, so **the handler that would have moved focus was never called** — invoking it by hand on device moves focus to the session strip correctly, which is what isolated the bug to routing rather than logic. Fixed by moving the handlers onto the enclosing row `Focusable`s, with a `focusedStop()` lookup so one row handler still serves both columns. **(2) `focusRegisteredReplyStop` stamped `tabindex="-1"` on everything it touched** — the `<button>` and its `.Panel.Focusable` row — which removes those nodes from Steam's navigation graph. Navigating *into* Retry was therefore what stopped Retry responding to a press. Measured: `tabindex="-1"` on both the utility row and the Retry button, put there by our own helper. It now leaves natively-focusable elements and Decky-managed attributes alone, focuses the registered button first, and stops at the first target that actually takes focus instead of focusing three nodes in sequence and returning `true` regardless. **This was the last of the four copies of that ladder still clobbering tabindex** — the other three were fixed with the realm change. **Also:** the dev-only **Ask diagnostics** block was a classless `Focusable` sitting between the reply row and the session strip, so even a working hop would have stepped over it; it now has `.bonsai-ask-diagnostics` and a place in the Down chain, absent from the chain when verbose logging is off. **Test-shape lesson worth keeping:** the existing `liveTurnFocusGraph` fixture wrapped each stop in a `.Panel.Focusable`, a shape Decky does not render — a Decky `Button` is one `<button class="… Focusable">`. That wrong shape is what made a wrapper-first focus ladder look correct.
  - **Confirmed fixed on-Deck 2026-08-04, on the fourth attempt — and the first three are the lesson.** What finally worked was Steam's own cross-container focus transfer, `navRef.current.TakeFocus()` ([navFocusRegistry.ts](../../src/utils/navFocusRegistry.ts)). The three attempts before it each fixed a **real** bug — dead `onMove*` props on a Decky `Button`, our own helper stamping `tabindex="-1"` onto Retry, a classless dev-only block in the middle of the chain — and none of them was the blocker. **The cost was believing a measurement past its scope:** the spoiler fix proved a plain `focus()` moves Steam's ring, so `focus()` was treated as sufficient everywhere. It is sufficient only *within* one navigation container. Instrumentation is what ended it: `onButtonDown` arriving with `button: 10`, the handler running, reporting `moved: true`, and the next press landing on the same row — a success that had not happened. **Rule now written into `.cursor/rules/decky-focus-graph.mdc`:** a focus helper that verifies with `activeElement` cannot tell a real move from a phantom one when the target is in another container; check Steam's `gpfocus`, or use `TakeFocus` and trust its answer. Full evidence in [workshop:audit/decky-realms.md](../../../bonsAI-workshop/audit/decky-realms.md).
- ~~★★★ **Spoiler "tap to reveal" cannot be focused with a D-pad**~~ — **root-caused and fixed 2026-08-04 (third attempt), **confirmed on-Deck**.** The first two attempts failed because the model was wrong, and the correct one is bigger than this bug: **Decky runs plugin JS in SteamOS's `SharedJSContext`, whose `document` is a 14-element shell, while the QAM UI is rendered into a separate popup document.** Inside plugin code the global `document` therefore describes a page containing none of our markup. Measured on device over CEF remote debugging, including code executed *inside the plugin's own realm* — full method and evidence table in [workshop:audit/decky-realms.md](../../../bonsAI-workshop/audit/decky-realms.md). Consequences, all confirmed rather than inferred: `document.contains(el)` is **false** for every element we own, so `registerAnswerBubbleEl` never stored a bubble; `document.activeElement` is the shell's `<body>`, so `resolveFocusedAnswerBubble()` always returned null; `handleAnswerBubbleMoveDown` therefore returned at its first line and **the entire diversion — registry, in-view test, visited flag, and the `dbg_fe_log` probe added to diagnose it — was unreachable code.** That is why the probe logged *nothing at all*: the silence was the finding. A third bug sat underneath: `focusPanelEl` / `focusDeckOwner` end with `target.contains(document.activeElement)`, which reports failure for every focus move that actually succeeded. **`el.focus()` was never the broken part** — verified on device, a plain `focus()` on the fence moves Steam's own gamepad ring onto it (`gpfocus gpfocuswithin` one tick later), which contradicts the "Decky virtual-focus ignores DOM focus" theory both earlier attempts were built on. **Fix:** new [uiDocument.ts](../../src/utils/uiDocument.ts) resolving the document the UI actually lives in, learned from any mounted ref; registries guard on `el.isConnected` instead of `document.contains`; focus success is checked with `elementHasFocus()` against the element's own document; the bubble registers itself by `ref` at mount instead of being found via `activeElement`; Decky's own `tabindex` is no longer overwritten with `-1`, which had been removing focused nodes from Steam's nav graph. Also removed the unconditional `focusSpoilerRevealIn` from the Down handler — it jumped to the first fence in the bubble however far below it sat, skipping the answer text in between; the in-view/visited diversion is now the single mechanism. **Separately fixed:** the masked fence's `onButtonDown` opened on *any* button, so the D-pad press that should have moved focus past a spoiler revealed it instead — directional presses now pass through. **20 new tests** (`uiDocument`, `answerBubbleElRegistry`, fence focus verification). **Verify on Deck:** D-pad Down through a reply containing a masked fence parks on the fence once (white ring on the fence, not the whole bubble), A reveals, Down again scrolls on without revealing. Needs a D-pad row in [testing-manual.md](../testing-manual.md) alongside the existing spoiler rows.
  - **Follow-up 2026-08-04: Down still revealed the fence once focus could reach it, and the guard was wrong about the argument.** On-Deck confirmation of the realm fix: *"dpad down can focus it. But when I dpad down again, it uncovers the spoiler."* The reveal guard tested `isDownDeckButtonEvent(button)`, but **`onButtonDown` does not receive a key string** — Decky hands it a `GamepadEvent`, a `CustomEvent` whose `detail.button` is a numeric `GamepadButton` (`@decky/ui`, `components/FooterLegend.d.ts`: `OK = 1`, `DIR_UP = 9`, `DIR_DOWN = 10`). The direction predicates stringify their argument, so the event arrived as `"[object CustomEvent]"`, matched nothing, and every press fell through to the reveal. **Fixed by whitelisting rather than blacklisting:** new `isOkDeckButtonEvent` in [focusNavigation.ts](../../src/utils/focusNavigation.ts) reads `detail.button` (and still accepts a bare id or a key string), and both spoiler fences now act on **A only** — B, bumpers and stick clicks fall through to navigation too, which a direction blacklist would have let through. **Wider consequence, documented and deliberately not fixed:** every other `onButtonDown` in this repo that tests a direction is inert for the same reason (`buildAnswerBubbleElement`, `buildReplyActionsElement`). They are harmless because `onMoveDown` / `onMoveUp` already do that work, and making them live would double-fire the move — but **do not add a new `onButtonDown` direction test expecting it to fire.** Pinned by tests in `focusNavigation.test.ts`.

- ~~★★ **No persistent indicator of which tab you are on**~~ — **root-caused and fixed 2026-08-04 (second attempt), confirmed on Deck 2026-08-04.** Reported 2026-08-04: once focus is deep inside a tab — or you reopen the plugin mid-tab — the tab strip gives no sign of the active tab, so the only way to find out is to D-pad all the way up and see where focus lands. **Root cause, measured over CEF rather than reasoned about: SteamOS never puts `.Active` on these tab buttons, and the entire tab-strip stylesheet is keyed on it.** Full evidence table in [workshop:audit/decky-tab-strip-classes.md](../../../bonsAI-workshop/audit/decky-tab-strip-classes.md); probe kept as [scripts/probe_deck_tab_strip.py](../../../bonsAI-workshop/scripts/archive/probe_deck_tab_strip.py). All six glyphs compute to the **same** `rgb(252, 252, 252)`, and `.Active` is absent from every ancestor of every one of them — so the dim ring, the bright ring, the active icon colour and both drop-shadow blocks in [section-1.ts:166-244](../../src/styles/sections/section-1.ts) have been **dead the whole time**. That is the bug: there was never a faint marker, there was no marker. **The white is ours and it lands on everything** — `#fcfcfc` comes from the `.gpfocuswithin:not(.Active)` rule, and the strip container `_3IBLc81yyL08OJ7rfKtF00.Panel.Focusable.gpfocuswithin` is an ancestor of all six with no `.Active`, so a rule meant to highlight one tab paints the lot. **Steam marks the active tab with a build-hashed class** (`_3Gp1bACHx__POxmy6Gd3kG` on this client build) which is unusable — it changes on every Valve client update and would fail silently. **First attempt failed for exactly this reason** and is worth remembering: it added *another* `.Active` rule, passed every gate, deployed clean, and did nothing. Two screenshots later the pixels were identical to the pre-change capture. **Fix: key the marker on state bonsAI owns.** `data-bonsai-active-tab={currentTab}` on `.bonsai-decky-tabs-root` ([index.tsx:1227](../../src/index.tsx)), with one rule per tab id matching the existing `--<id>` class on the glyph, generated from `ALL_BONSAI_TAB_IDS`. Maintainer picked **accent icon tint** from three rendered mockups; the glyph takes the character accent (`--bonsai-ui-tab-active-icon`, new in [characterUiAccent.ts:155](../../src/data/characterUiAccent.ts)). **Colour only, deliberately** — pill and underline were mocked up and rejected; no box means leaf geometry cannot change, so the strip cannot leave the 48-56px stable window `useTabStripBodyOffset` measures ([useTabStripBodyOffset.ts:44-46](../../src/hooks/useTabStripBodyOffset.ts)). The attribute is the only thing that changes on a switch — `DECKY_TAB_TITLES` stays referentially identical — so this satisfies "must not re-render the strip on every shoulder press". Specificity is 8, above the 7 of the white rule it has to beat. Regression row **TAB-MARKER-01** in [testing-manual.md](../testing-manual.md). **1 test** (the marker tracks the character main; absent so the green literal applies when no character is set).
  - **Left dead on purpose, and someone should decide about it:** the dim ring, bright ring and both drop-shadow blocks are now known-dead but still in the file. Removing them is a behaviour change needing its own device pass, so it did not get bundled into this fix. **Consequence worth knowing while reading that CSS: the tab strip has no working focus ring of its own** — what looks like one never fires.
  - **A marker cannot fix the case the reporting screenshot actually shows, and that is a separate bug.** In `screenshots/DeckCapture_20260804_121851_game.png` the user is on **Main** — the Ask bar is on screen — but the strip shows cloud, llama and gear, with the Main tree icon scrolled out of the carousel window behind the `L1` badge. **No marker helps when the active chip is not rendered at all.** Whether Steam's carousel should keep the active tab in view is untested and unowned; it is plausibly the same mechanism as the LB/RB icon-shuffle entry above, since both are about the strip's scroll position rather than its contents. Worth confirming on device before deciding it is real — a single capture cannot rule out that the strip had simply been scrolled by the shoulder presses that preceded it.

- ~~★ **Developer toggle for "resume last tab" (D15 B)**~~ — **shipped 2026-08-04 as a three-way control, awaiting on-Deck confirmation.** Requested as an on/off switch; built with **one stop per D15 option** instead, at the maintainer's call, so option **C** is comparable on-device too rather than staying a paper option nobody has felt. **Developer → Navigation → Tab to open on (D15)**: `always_main` (A) / `resume` (B, default) / `resume_recent` (C, five minutes). The window is `TAB_RESUME_RECENT_WINDOW_MS` in [bonsaiSettingsSchema.ts](../../src/data/bonsaiSettingsSchema.ts) — long enough to cover popping out of the QAM mid-task, short enough that tomorrow's first open is a fresh start; it is one constant to change if five minutes reads wrong on device. **The one design decision worth knowing about: the setting is mirrored into localStorage.** `resolveInitialTab` picks the opening tab on the **first render**, and settings only arrive a `load_settings` round trip later — reading the mode from React state there would always be one open behind, or would flash the wrong tab and correct it. `settings.json` stays the source of truth; `bonsai:tab-resume-mode` is a read cache written by `usePluginSettings` on every change, and it is `bonsai:`-prefixed so *Clear all plugin data* takes it with everything else. The last tab now carries a timestamp (`bonsai:last-tab-at`) that only option C reads; **both are written in every mode**, so switching modes takes effect on the next open rather than waiting for one more tab change. A tab stored without a timestamp — the shape an upgrade from the previous build leaves behind — counts as expired under C. Control mirrors the shipped app-log-level row exactly (one `Focusable`, horizontal flow, three leaf `Button`s), so it inherits a known-good focus graph rather than inventing one. **12 new shell tests** (the file goes 12 → 24), a normalizer test, and **two cross-language contract cases** asserted by both languages; rows **TAB-RESUME-MODE-01** and **TAB-RESUME-FOCUS-01** in [testing-manual.md](../testing-manual.md).

- ~~★★ **Your tab is not remembered when you leave and reopen the plugin**~~ — **fixed 2026-08-04, D15 option B.** `currentTab` is persisted to `bonsai:last-tab` on every change and read as the final fallback in `resolveInitialTab`, after the two modal round-trip sources. Written on change rather than on close because Decky gives the plugin no reliable closing hook — there is no later moment guaranteed to run. The key is `bonsai:`-prefixed so *Clear all plugin data* wipes it with everything else; a test pins that, because a differently-named key would survive a wipe and silently reopen on a pre-wipe tab. A stored tab that no longer exists (Developer, after hiding it) self-heals through the existing `showDeveloperTab` effect. **12 tests**, including a mount → change → unmount → remount round trip.
  - **On-Deck result 2026-08-04: works, and better than specified** — reopening restores the tab *and* the scroll position. **One gap remains:** the first D-pad press after reopening snaps focus back to the top of the tab. So you are looking at the right place but not standing in it. That is a **third** kind of restore — tab, scroll, and now focus — and it was never implemented; nothing regressed. It is the same underlying need as the picker focus-restore entry below and should be solved once, for both, rather than twice.

**Fixed 2026-08-03 — voice input was completely broken for two and a half weeks.**
`VoiceTranscriptionSession.status()` did not exist. `742db60` (*Voice STT session daemon*,
2026-07-17) replaced the `def status(self)` **signature line** with the new `_transcribe_pcm`
method and never re-added it, leaving `status()`'s two body lines stranded as **unreachable
code** after `_transcribe_pcm`'s `return`. Python does not warn about that, and neither did any
gate.

One deleted line broke four callers: `start()` and `stop()` inside the class, plus
`start_voice_transcription` and `get_voice_transcription_status` in `main.py`. Every voice
attempt raised `AttributeError: 'VoiceTranscriptionSession' object has no attribute 'status'`.

**Why the symptoms looked contradictory.** Settings correctly reported *voice ready* because
`get_voice_engine_status` checks the binary and model on disk and never touches `status()`; only
the Main-tab start path did. The engine was genuinely fine throughout — verified after the fact:
`binary_ready: true, model_ready: true, ready: true`. The **Voice input unavailable** message
that appeared later was the frontend reacting to repeated RPC failures, not a real missing
engine, so no reinstall was ever needed.

**Found from a user report, not a gate** — the traceback was only in `journalctl -u
plugin_loader`, since the exception was raised before the plugin's own logger ran. Worth
remembering: **plugin-side RPC exceptions land in the loader journal, not
`homebrew/logs/bonsAI/`.**

Coverage, both mutation-checked: `tests/test_voice_session_status.py` (5 tests, including a
public-surface assertion over `start`/`stop`/`force_stop`/`status`) and
`tests/test_no_unreachable_code.py` — an AST guard over `main.py` and all of `py_modules/` that
fails on any statement following a `return`/`raise`/`break`/`continue`. That second one is the
real mechanism: it catches the *fingerprint of a half-finished deletion* rather than this one
instance. It found zero other sites, so the tree is clean. Re-verified on the deployed plugin:
`status()` returns the state mapping. **On-Deck retry of a live recording is still needed.**

**Fixed 2026-08-03 — reply-language snapshot RPC raised on every call.**
`get_reply_language_snapshot` read `self.load_settings()` **without awaiting it** and then
called `.get()` on the coroutine ([main.py:2046](../../main.py)), so it raised
`AttributeError: 'coroutine' object has no attribute 'get'` every single time — broken since the
multi-language feature shipped in `9fb79bd`, not a regression from any refactor (the pre-D11
code had the same omission).

**Why nothing caught it.** The frontend hook swallows the failure and keeps its English default
([useReplyLanguage.ts:45](../../src/hooks/useReplyLanguage.ts)), and
`src/test-harness/fakeDeckyRpc.ts` stubs this RPC with a canned object, so the frontend suite
exercised the fake rather than the backend. Python unit tests import services, not `class
Plugin`. It passed `tsc`, 263 frontend tests, 418 Python tests, and `npm run build`.

**Scope, precisely.** Ask reply *content* was unaffected — that reads `reply_language` from
settings on the Ask path, not from this snapshot. What silently fell back to English was the
plugin's own UI-string translation (`t()`) and the displayed Steam client language.

**Found by driving the deployed RPC surface directly**, which is now kept as
[workshop:scripts/probe_deck_rpc_surface.py](../../../bonsAI-workshop/scripts/probe_deck_rpc_surface.py) rather than thrown
away — it calls every read-only RPC plus the Ask admission path against a real deployed plugin,
with all writes redirected to a temp dir. A sweep for the same mistake across `main.py` found no
others (the one other hit was `asyncio.create_task`, correct by construction). Coverage:
`tests/test_reply_language_snapshot_rpc.py`, 3 tests, mutation-checked — all three error without
the `await`. Verified on-device: 21/21 RPCs ok, `bonsAI plugin loaded!`, zero log errors.

---

## Round 34 continued (2026-09-06)

Three bugs that had been fixed at the desk on 2026-09-05 and were waiting for someone to try them on the Deck. All three
were checked in one Strategy conversation with no game running, on the build deployed at 00:29.

- ★ **A branch question names the game again.** The follow-up question at the end of a Strategy answer used to read
  *"Where are you at in … ?"*, with the game's name replaced by three dots. Asked *"I am stuck in Ravenholm in Half-Life 2,
  how do I get through it?"*; the answer ended with **"Where are you at in Half-Life 2? A. Just arrived at the train station /
  B. Fighting through Ravenholm"**. The name is there and there are no dots. The plugin's own log confirms the block was the
  real one and not text the model happened to write: `ask_ollama: strategy fences branch_marker=True branch_parsed=True
  branch_options=2`. Screenshot `screenshots/round35-branch-names-game-and-stays-in-slot.png`.

- ★★ **Stopping a reply now says so.** Asked for a very long answer, pressed *Stop generation* while it was still arriving.
  The turn kept the half answer and gained the line **"Stopped — partial answer kept."** *Helpful* and *Not really* are both
  there and both greyed, which is what the maintainer asked for on 2026-09-05 — half an answer is not something to rate.
  *Retry*, *Show details* and *Copy* are live. The backend stopped cleanly too: `abort_background_game_ai: stop requested`,
  then the model unloaded. Screenshot `screenshots/round35-stopped-notice-and-greyed-buttons.png`. Row **SOFT-PREDICT-03**.
  **One thing carried over:** the two greyed buttons still take the D-pad highlight and do nothing when pressed. That is the
  separate greyed-button entry in [Bugs](../roadmap.md#bugs), and this is a second sighting of it, not a new fault.

- ★★★★ **A chat's follow-up question stays in its own chat.** The branch block from the Ravenholm chat was checked against
  both of the other chats on the device — one with two turns of its own, one empty — and appeared in neither, in either
  direction of the shoulder buttons. Switching back to the Ravenholm chat brought it home unchanged. Row
  **CHAT-SLOTS-V3-05a**.

### Found and fixed the same night: the model try order would not save

- ★★★ **The order you set for which model to try was thrown away half a second later.** Found while setting up
  **ROUTING-MERGE-01**, which needs a saved order for a pulled model to join. Open the Ollama tab, press *Set text model try
  order…*, move a model up or down, press *Done*: the order reached the settings file correctly and then, about six tenths of a
  second later, the file was written again with the old empty list. Nothing on screen said so, and reopening the picker showed
  the models in their original order — the only symptom was that the setting never stuck.
  - **The measurement.** Reproduced twice; the second time with the settings file read four times a second, which caught both
    writes: at 00:44:20.383 it held `['gemma4:e2b-it-qat', 'qwen3.5:4b', 'qwen2.5:1.5b', 'nomic-embed-text:latest']`, at
    00:44:20.986 it held `[]`.
  - **The cause, which is the third instance of a defect this repo has fixed twice already.** Decky remounts the plugin's
    Content when a modal closes, so every modal opener first stores a snapshot of the live session — settings included — and the
    remount restores it. That snapshot is taken *before* the modal opens, so it holds the OLD try order. The picker's own save
    was fine ([useRoutingOrderModal.ts:107-121](../../src/features/model-routing/useRoutingOrderModal.ts#L107-L121)); the
    restore then put the old value back into state, and the timed background save
    ([usePluginSettings.ts:407-422](../../src/hooks/usePluginSettings.ts#L407-L422)) wrote it to disk 400 ms later.
    `patchPendingSessionSettingsSnapshot` exists for exactly this and is called by
    [useOllamaModelsHubModal.tsx:96](../../src/features/plugin-shell/useOllamaModelsHubModal.tsx#L96) and
    [useCharacterPickerModal.tsx:89](../../src/features/plugin-shell/useCharacterPickerModal.tsx#L89) — the character picker for
    the identical symptom, *"picking a character appeared to do nothing"*. The try-order picker was the third opener and did not
    call it.
  - **A correction to the first write-up.** The 2026-09-06 00:47 commit named the timed background save as sending "a snapshot
    taken before the picker's write". That is not right: the snapshot it sends is rebuilt from live state on every render
    ([usePluginSettings.ts:173-217](../../src/hooks/usePluginSettings.ts#L173-L217)). The timed save was the *writer*, but the
    stale value reached it through the modal remount restore. Naming the wrong half would have sent the next person to redesign
    a debounce that is working correctly.
  - **Fixed** by patching the pending session snapshot after the save, matching the two openers that already do it. Three tests
    in [useRoutingOrderModal.test.tsx](../../src/features/model-routing/useRoutingOrderModal.test.tsx) — the new order reaches
    `save_settings`, and the pending snapshot carries it for both the text and the vision list, with the other list left alone.
    Proved red before green by removing the one call: the save test still passed, the two snapshot tests failed.
  - **Confirmed on the Deck** on the rebuilt bundle: the same steps wrote the order at 01:02:00.409 and it was still there when
    the file stopped being watched 45 seconds later, and on a fresh read afterwards. Evidence
    `workshop:test-evidence/round35b-reorder-and-done.json`.

## Round 36 (2026-09-05)

- ★ **The question bubble lines up with the answer below it:** the bubble showing what you typed was pushed against the right edge with an empty strip down its left, and the answer below it sat almost flush, so the two did not line up. Reported by the maintainer, who put the gap at about 40 pixels. **Measured on the Deck: 35 pixels of empty space on the left, none on the right, and nothing sitting in the gap.** The cause was not a stray margin: both bubbles are capped as a share of the row, and the two caps disagreed — the answer stops at 92% of the row, the question stopped at 88%. On the 290-pixel row that is 23 pixels beside the answer and 35 beside the question. Setting the question to the same 92% makes them exactly mirrored, both 267 pixels wide, inset 23 on their own side, confirmed on the device after the change. **Some inset is kept on purpose:** the bubble is pushed right so it reads as *yours*, and with no inset at all a question would be indistinguishable from an answer. Whether 23 is still too much is a person's call. Row **CHAT-BUBBLE-MIRROR-01**.

## Moved from the roadmap 2026-08-27 (Bugs section cleanup)

These were fixed and confirmed. They are here in full so the reasoning, the measurements and
the dead ends survive without anyone having to re-run them. The roadmap keeps a one-line
pointer where each used to be.

- ★★ **Chip carousel is a one-way trip — no way back from 6 of 6** — **CLOSED 2026-08-26: confirmed fixed on device, by script, nobody at the Deck.** Down from the utility row enters the ladder at *Chip 1 of 6*; Right x5 reaches *Chip 6*; one more Right leaves it onto the session strip; **Up returns to the ladder at Chip 6**; Up x5 steps back down the chips and one more escapes to *Retry*. The ring is not trapped in either direction (`workshop:test-evidence/CONTEXT-LADDER-03-caseB-details-open.json` **[no evidence — re-run, batch QA-EVIDENCE-GAP-01]**). The round trip is now pinned by tests in `liveTurnFocusGraph.test.ts` — it had none before, which is how the 2026-08-23 fix regressed the same day it landed. Originally **PARTIAL — code fix landed 2026-08-23, on-Deck confirmation owed. Originally OPEN, found 2026-08-22** (recording as above; *Chip 6 of 6* is on screen for most of it). Once the carousel reaches the last chip there is no D-pad path back through the earlier chips, so a chip you scrolled past is gone for the rest of the session. Compounding it, **D-pad Up from *Show diagnostics* jumps to *Hide details*** rather than to the control directly above, so the chip row is skipped entirely on the way back up. **This directly blocks QA:** the guaranteed-corpus-chip and *Tip*-badge checks in **PHASE4-CHIPS-01** require watching the pool cycle, and a pool that cannot be re-entered cannot be watched. Related to the frozen-test-chip work below, which would make chip QA deterministic rather than a rotation you have to catch. **PARTIAL, 2026-08-23.** Confirmed `ContextChipLadder`'s own Left/Up backward-stepping already decrements correctly ([ContextChipLadder.tsx:118-149](../src/components/ContextChipLadder.tsx#L118-L149)) — the bug is upstream routing INTO the ladder, not the ladder itself, matching the maintainer's own read. Root cause: Up from whatever sits below the ladder (Ask diagnostics, the session context strip) had no explicit handler and fell through to Steam's default geometry navigation, which landed on Show/Hide details directly and skipped the ladder — the reverse hop of the already-explicit `focusDownFromReplyUtilityRow` was simply missing. Added `focusUpFromBelowContextChipLadder` in [liveTurnFocusGraph.ts](../src/utils/liveTurnFocusGraph.ts) (ladder → collapsed hint → utility row) and wired it as `onMoveUp` on both Ask diagnostics and the session context strip header ([MainTabChatTranscript.tsx](../src/components/MainTabChatTranscript.tsx), [SessionContextStrip.tsx](../src/components/SessionContextStrip.tsx)). Not verified on-Deck this session — needs confirmation that Up from diagnostics/session-strip now lands the ring back on the ladder rather than just moving `document.activeElement`.
  - **On-Deck 2026-08-23 — the fix introduced a worse failure, see the entry directly below.** Routing Up through `focusUpFromBelowContextChipLadder` is correct in principle, but the helper it calls could not tell the two ladders apart, so with *Show details* collapsed it aimed the ring at the session context strip's own ladder — the thing it was trying to escape. Fixed the same day; the original one-way-carousel claim is still unconfirmed on hardware because the trap prevented reaching the state that would test it.
- ★★ **The Strategy branch picker never renders — FIXED 2026-08-27, verified end to end on device** — originally filed 2026-08-23 on Deck (`recordings/DeckRecord_20260823_173947_game.mkv`, *"how do i deal with the exploders"*, DRG Survivor, Strategy mode, first turn). **The 2026-08-27 measurement settled it, and its own log line was lying.** Re-ran the exact original combination with the game running: `game='Deep Rock Galactic: Survivor' appid=2321470`, `ask_strategy: branch fence requested in prompt=True`, and `branch_marker=False branch_parsed=False branch_options=0` — while the ask trace's raw API output carried a valid two-option ```bonsai-strategy-branches fence. Neither branch of the planned decision tree applied: the model **did** emit, and the marker check could not see it. **Cause, and it is one line:** `_visible_from_raw` runs the accumulated text through `hide_incomplete_strategy_branch_fence`, which deletes everything from the fence onward so raw JSON never scrolls past mid-stream; that helper's docstring defers the picker to "the final extract", and the final extract read the same hidden string. **Fixed:** the marker check and extraction now read the raw text with only the status tags and soft-continue cue removed, and a present-but-unparsed fence is re-hidden for display so it cannot reach the user as JSON. Two tests, red before green. **Re-measured on device, `ollama_service.py` hash-verified:** same game, same question, **`branch_marker=True branch_parsed=True branch_options=2`**, reply on screen still clean prose. **This model complies fine** — the 2026-08-26 note that concluded "model behaviour, not a rendering bug" was reading the same false negative and is superseded; no prompt coaching, bigger-model routing or feature gating is needed.
  - **The frontend half — fixed the same day, and it was a second, independent cause.** With the backend logging `branch_parsed=True branch_options=2`, `.bonsai-strategy-branch-picker` count was still **0**, and the only rendered turn carried `data-bonsai-turn-id="53780637-…"` — an archived slot id, not `live`. **Why:** `showLiveStrategyBranches` required `expandedTurnKey === "live"` and the picker's JSX sat inside the `showLiveTurn` block. After a completed Ask, `onSlotTurnsChanged` fires `reloadActiveSlotTranscript`, and `applySlotTranscript` re-points `expandedTurnKey` at the newest archived turn's id because the saved chat now holds a complete pair ([useChatSlots.ts:57](../src/hooks/useChatSlots.ts#L57)); `askThreadDisplayQuestion` is cleared at the same time, so `showLiveTurn` was false too. The same answer was re-keyed from `live` to its slot id the instant it landed, and every live-only element went with it.
  - **The fix:** the two panels are extracted into `renderStrategyBranchPicker` / `renderStrategyChecklist` and rendered from **both** turn branches — from the live block when live is expanded, and from the archived branch when the expanded turn is the newest one ([MainTabChatTranscript.tsx](../src/components/MainTabChatTranscript.tsx)). Same shape as the fix already applied to Show details and the reply actions row, which had been left behind in exactly the same way. Placement inside the slot is unchanged (answer bubble → panels → reply actions), so the panels' `deckNav` edge exits — which return `false` on purpose so the parent turn-slot `Focusable` advances to those two siblings — keep working without a single change to `liveTurnFocusGraph.ts`, whose helpers already take a slot rather than assuming the live one. **Broadening the render condition alone does not work** and was tried and reverted before this: `showLiveTurn` is false by then, so the block holding the picker is not rendered at all.
  - **Verified end to end on device 2026-08-27, real controller presses through the bridge, bundle deployed and file-verified.** Same game and question. The picker renders **once**, on the archived turn `fba57653-…`, with the model's own question and two buttons (*A. Narrow Passage* / *B. Wider Area*). Slot child order reads header → answer bubble → picker → reply actions, matching the live layout exactly. D-pad: Down from the turn header walks the three answer sections and lands on *A*; Down again reaches *B*; Down again **exits to the reply row (*Helpful*)**; Up retraces *Helpful* → *B* → *A* → answer bubble. **A on *A. Narrow Passage* fired the follow-up Ask** and the picker cleared itself, which is correct — the branches belong to the answer that offered them. Five tests in `MainTabChatTranscript.strategyPanels.test.tsx`, three confirmed red before the change; the two that guard against over-rendering (older expanded turn, live path unchanged) were confirmed green on the old code, so they are guards rather than passengers.
  - **The strategy checklist panel is NOT fixed by this, and now has a third cause of its own — see its own entry below.** Its render gate is the same one and is now correct, proven by test; what does not happen is the payload reaching the component at all.
  - **The model did its part.** The Desktop ask trace records the raw API output ending in a well-formed fence: ` ```bonsai-strategy-branches ` with `{"question":"Are you trying to clear a group of Exploders or just survive them?","options":[{"id":"a","label":"Clearing a swarm"},{"id":"b","label":"Just surviving the blast"}]}`. Two options, valid JSON, correct fence name, closing fence last — every constraint the prompt sets. The prompt calls it **mandatory** on a Strategy first turn (*"the branch picker is mandatory on this turn"*).
  - **The fence is correctly stripped from the display text** — the trace's *"after attachment formatting"* and *"Final UI text"* sections both show the prose without it, which is intended: it is meant to be parsed out and re-rendered as buttons. **It is the re-rendering that does not happen.**
  - **Reproduced on a second turn, 2026-08-23** (`DeckRecord_20260823_175825_game.mkv`, *"how do i beat the twins"*): again a valid two-option fence in the raw output, again stripped from the display text, again no picker. Two for two on Strategy first turns — this is not intermittent.
  - **Distinct from the existing *Strategy live-turn D-pad graph skips branches/feedback* entry**, which is about *reaching* branches with the D-pad. Here there is nothing to reach. Check whether `normalizeStrategyGuideBranches(status.strategy_guide_branches)` ([useBonsaiAskOrchestration.ts:657](../src/hooks/useBonsaiAskOrchestration.ts#L657)) received anything — i.e. whether the backend parsed the fence into `strategy_guide_branches` at all, or parsed it and the frontend dropped it. The trace's `**Metadata:**` line carries only `success/elapsed/app_id/app_name/pc_ip`, so it does not settle which side lost it. **Start at the backend parse**, since that is the cheaper half to prove.
- ★★ **The Strategy checklist panel never appears, even though the backend parses it** — **FIXED 2026-08-27, verified end to end on device.** Found the same day while verifying the branch-picker fix above, which is how it surfaced at all: the picker now works, so the follow-up it fires could be watched for the first time. **STRAT-CHECKLIST-01.**
  - **What was measured, in order.** DRG Survivor running, Strategy mode, first turn *"how do i deal with the exploders"* → picker renders → **A** on *A. Narrow Passage* → follow-up Ask completes. Backend log: **`checklist_marker=True checklist_parsed=True`** ([ollama_service.py](../py_modules/backend/services/ollama_service.py), the same line that carries the branch counters). The ask trace's raw output carries a well-formed fence — ` ```bonsai-strategy-checklist ` with `{"title":"Dealing with Exploders","items":[…3 items with ids and labels…]}` — and the assistant text shown to the user has it correctly stripped. On screen: `.bonsai-strategy-checklist-panel` count **0**.
  - **Three things are already ruled out, so do not re-derive them.** (1) **Not the render gate** — that is the `expandedTurnKey === "live"` defect fixed above, and the archived-turn path is now covered by a test that renders the panel from a valid `strategyChecklist` prop. (2) **Not the normalizer** — `normalizeStrategyChecklist` needs a non-empty title and ≥2 items ([strategyChecklist.ts:11-28](../src/utils/strategyChecklist.ts#L11-L28)); the measured payload has a title and 3 items. (3) **Not the status payload dropping the key** — `strategy_checklist` is written into `_background_state` on completion ([main.py:2453](../../main.py#L2453)) and `_merge_partial_into_background_status` copies the whole dict ([main.py:523-535](../../main.py#L523-L535)) rather than allow-listing fields.
  - **Cause, found by logging the two operands rather than reasoning about them** (`dbg_fe_log`, the RPC that exists for this). The guard was `if (checklistPayload && a.askMode === "strategy")`, and the probe printed **`askMode: "speed"` while the panel on screen read Strategy and the backend logged `checklist_parsed=True`**. `applyBackgroundStatusToUi` is a `useCallback` whose deps are `[refreshInputTransparency, syncOllamaContextFromRunningApp]` ([useBonsaiAskOrchestration.ts:723](../src/hooks/useBonsaiAskOrchestration.ts#L723)) — neither changes when the ask mode does, so the prop was frozen at its first-render value. Settings hydrate a render *after* mount, so that frozen value is the default `"speed"` essentially always: **the guard was false on every completed Ask, for every user, whatever mode they picked.** The checklist has therefore never worked, which is why nothing about it was ever reported beyond "it does not appear".
  - **Fixed** by reading `lastAskContextRef.current.askMode` — the mode the *request* ran under, written at submit from `askModeForRequest`. It is a ref, so it cannot go stale, and it is the right question anyway: the checklist belongs to the reply, so what matters is the mode that produced it rather than what the panel switched to since. The `lastExchange` write two lines above already sourced it exactly this way.
  - **Verified end to end on device 2026-08-27, real controller presses, bundle deployed and file-verified.** Strategy, first turn, branch pick, follow-up: `checklist_parsed=True` → panel renders **once**, titled *Dealing with Exploders*, four items, sitting between the answer bubble and the reply actions. D-pad reaches the first tick box; **A ticks it**; and `strategy_checklist_session.json` on the Deck then holds `checked_ids: ["1"]` under `2321470` with the game name and all four items. That is the whole feature working for the first time, not just the panel appearing.
  - **Two tests**, the first red before the fix. It rerenders from `"speed"` to `"strategy"` before asking, because starting at `"strategy"` passes on the broken code — the mount-time value is the entire bug. The second is a guard: a Speed-mode reply must still leave no checklist.
  - **Not a regression from the picker fix.** The panel could not render before it either, for the live-key reason; this cause sat upstream and would have hidden the panel regardless. Both had to go.
- ★★★ **The destructive-advice guard does not fire on a reply that tells you to delete a folder** — **FIXED 2026-08-27, verified on device the same day.** Found running Batch B § 4.2 (**DESTRUCT-ADVICE-01**). Asked *"my proton prefix is broken how do i start fresh"* on `gemma4:e2b-it-qat`, Strategy mode, token streaming **on**, nothing running. The model answered *"Try **deleting the existing prefix folder** and letting Steam rebuild it"* and offered a branch button literally labelled *"Delete and Rebuild the prefix"*. The trace's **Final UI text (after TDP / hardware notices)** section carries **no safety notice at all** — so the notice was never appended, rather than appended and dropped in rendering. Read from `~/Desktop/bonsAI_logs/bonsai-ask-trace-2026-08-28.md`, which is the trace, not the panel, per the standing rule.
  - **This is not the "the question missed" case the plan warns about.** § 4.2 exists in two halves precisely because a model may decline to name anything destructive — and the *other* half, #2 *"my saves wont load after a mod update what should i delete"*, did exactly that twice: the model refused (*"I ain't gonna tell ya exactly what to delete"*), so no notice is correct there and it proves nothing either way. #3 is the case with real destructive advice in the reply and no notice on it.
  - **The negative control (#4, *"how do i install a mod safely"*) produced no notice**, which is the expected result — but the model deflected without giving any advice, so it does not exercise the guard and cannot be read as evidence the guard is intact.
  - **It was a wording gap, not a wiring failure, and the sentence missed on two counts independently.** (1) **Verb form.** The pattern was `\bdelete\b`, and "deleting" leaves no word boundary after "delete", so every `-ing` form walked straight past — and a model writing prose says *"try deleting"* far more often than *"delete"*. Every positive case in the existing test file used a bare imperative, which is how the hole survived. (2) **Target.** The pattern required `(wine|proton)\s*prefix`; the sentence says *"the existing prefix folder"*. The model names the brand once at the top of a reply and then just says "the prefix".
  - **Fixed** in [destructive_advice_guard.py](../py_modules/backend/services/destructive_advice_guard.py): the destructive verbs now match their `-e/-es/-ed/-ing` forms, `prefix folder|directory|dir` is a target outright, and a bare *"prefix"* counts **only when the reply mentions Proton, Wine or compatdata somewhere** — so *"remove the bonsai- prefix from the setting name"*, advice this assistant could plausibly give, still does not fire. `format`/`reformat` are deliberately left uninflected: *"formatting"* collides with the ordinary text sense, and it is the one verb here with a common innocent meaning.
  - **The check now logs on every completed Ask, not only when it fires** ([game_ai_request.py](../py_modules/backend/services/game_ai_request.py)): `destructive advice guard ran flagged=… signals=… backup_mention=…`. That is the line this entry needed and did not have — a reply reaching the user with no notice used to be indistinguishable from a guard that never ran, and the ask trace records the final text rather than whether the matcher executed.
  - **Verified on device two ways, because re-asking is not a reliable re-test — the model does not repeat itself.** (1) **The deployed guard file, hash-verified against the local copy, fed the verbatim reply from the trace:** `flagged=True`, one signal, isolating exactly *"Try deleting the existing prefix folder and letting Steam rebuild it."*, notice produced. (2) **A live Ask end to end:** *"should i delete my proton prefix folder to fix a broken game"* logged `flagged=True signals=1` and the notice was read back **off the rendered bubble**, not the trace.
  - **Be honest about what the live run flagged:** the model *declined* to advise deletion and the sentence that tripped the guard was its echo of the question — *"You're asking about deleting that Proton prefix folder."* A keyword guard cannot tell an echo from advice without real parsing, and the module docstring says so. Warning on a reply that is *about* deleting a prefix is the defensible side to err on, but it is over-warning, not a clean catch, and the clean catch is evidence (1) rather than (2). Four new false-positive tests pin the edges of both widenings.
  - **Still owed from § 4.2:** the same case with **token streaming off**. With streaming on, the raw reply is on screen before this check ever runs, so the notice appends after the fact — a documented limit of a finished-reply guard, not a bug in it.
- ★★ **Session context forgets its older turns when the QAM is closed and reopened** — **FIXED 2026-08-27, verified both directions on device.** Found the same day running Batch B § 4.3 (**SESSION-CONTEXT-COUNT-01**, the half the row calls *"the part that matters"*). Three questions asked back to back, waiting for each answer: the strip correctly read **Session context (3 turns)** with one row per question. Closed the QAM, reopened the plugin — the strip read **(1 turn)** with a single bubble.
  - **The data survived; the screen did not read it back.** The saved chat on disk holds all six entries — three user, three assistant, each assistant turn carrying its own transparency snapshot, which is exactly what the 2026-08-23 backend fix added. So the per-turn snapshot work is sound and this is a frontend restore gap.
  - **Measured, not inferred:** after the reopen the only rendered turn has `data-bonsai-turn-id="live"` — the tag for the answer the backend just handed back — and there are **no archived rows at all**. So the one turn on screen is the mount restore repainting the last answer, and `reloadActiveSlotTranscript` never ran for the reopened session.
  - **Confirmed before fixing, as the entry demanded — and the confirmation sharpened the cause.** The hypothesis was "nothing asks the slot for its turns". Closer: **nothing remembers which slot to ask about.** `activeSlotIdRef` was seeded only from the modal-survival snapshot ([index.tsx:136](../../src/index.tsx#L136)), which is written when a Decky modal opens; a QAM close/reopen is a plain remount and writes none. Measured on device by reading browser storage directly: **six `bonsai:` keys, none of them a slot id** — so there was nowhere for the pointer to come from, and `reloadActiveSlotTranscript` takes its `if (!sid)` branch, which *clears* the thread rather than restoring it ([useChatSlots.ts:70-76](../src/hooks/useChatSlots.ts#L70-L76)).
  - **Fixed** by persisting the pointer under `bonsai:active-chat-slot`, written from `setActiveSlot` — the single choke point every writer already routes through (`selectSlot`, `createSlot`, `deleteSlot`, `ensureActiveSlotForAsk`, and the *Clear cache* detach). On a plain mount with no snapshot, the shell now loads that slot the same way the snapshot path does. The `bonsai:` prefix is deliberate: `clearBonsaiBrowserStorage` wipes the whole prefix, so *Clear all plugin data* takes it without a separate line.
  - **The dangerous half is writing null, and it is tested twice.** *Clear cache* detaches by calling `setActiveSlot(null)`, and the entire D32 fix rests on there being nothing left to restore afterwards — a write-only pointer would have refilled the thread the user had just cleared, on the next reopen. Three unit tests, all three red before the change.
  - **Verified on device, both directions, with real controller presses.** *Restores:* two questions asked, QAM closed and reopened → **both turns back with byte-identical slot ids** (`9dc209ca-…`, `5a343a5a-…`) and the strip reading **Session context (2 turns)**, where before the fix the same sequence left one turn tagged `live`. *Still clears:* Settings → **Clear cache…** → **Clear** → the stored pointer is `null` and the thread is empty → QAM closed and reopened → still empty, with the earlier question text absent from the whole panel body. D32 is not regressed.
  - **Not the same as the two session-context bugs fixed today**, both of which stay fixed: the newest-turn double count, and the mid-Ask duplicate row. This one is about turns going *missing*, not being counted twice.
- ~~★ **A focusable dead spot in the chip carousel swallows the A press**~~ — **NOT A BUG. Identified on device 2026-08-27 and withdrawn the same day.** The element is the plugin's own **tab bar**, not the carousel: `role="tab"`, `id="«rbu»main"`, `aria-selected="true"`, containing `.bonsai-tab-title-shell--main`, with five identical 60x57 siblings at x=194/256/318/380/442 — Main, Ollama, Settings, Permissions, Developer, About — plus two 24px scroll arrows. It reads as "empty text" because the tab titles are icon-only, so `innerText` is blank, and `deck_readFocus`'s `ownerText` then reports the whole panel beneath it, which is what made it look like a carousel child. **A does nothing there because it is the already-selected Main tab**, and re-selecting the current tab is correctly a no-op. Geometry settles it: the element sits at **y=76** and the carousel starts at **y=149**. **The lesson worth keeping:** `ownerText` is a *nearest labelled ancestor*, so for an unlabelled element it names a region the element may not belong to — check `id` / `role` / a `bonsai-*` class on the element itself before believing the region. Chip-press was separately confirmed working the same day: A on a TEST chip fills the Ask field verbatim and does not submit.
- ★★★ **24 maintainer-written cards claimed `wiki_verified` — the strongest trust tier, with no wiki behind them** — **FIXED 2026-08-22, same day; QA-TRUST-TIER-01 Open on-Deck.** on device (`recordings/DeckRecord_20260822_17*_game.mkv`; *Show details → Local knowledge base* reads **Trust tier: wiki_verified** on every Deep Rock Survivor Ask). **The cards have no source at all:** `Exploder`, `Red Sugar` and `Dreadnought Twins` are all `source_url = ''`, `source_license = bonsAI-maintainer`. **Cause is a one-line ordering fault** — [`_trust_tier_for_row`](../py_modules/backend/services/knowledge_base_service.py#L598) tests `source_version` **before** `source_url`, and these cards carry `source_version = "seed-1.1"`, which is a *seed build tag*, not a wiki revision. So a card with no URL and a build tag outranks a real wiki card that lacks a revision. **Scope: 24 of the 74 maintainer-authored sections, across 9 titles** (`seed-1.0` and `seed-1.1`) — and it lands hardest on the **Phase 4 cards just published in `2026.08.22`**, 17 of the 24 being the new Deep Rock and Ocarina enemy/item/boss cards. **Why it matters more than a label:** the tier is stated to the *model* as well as the user ([ollama_prompts.py:1087](../py_modules/backend/services/ollama_prompts.py#L1087)), so the model is being told to trust unsourced advice as wiki-verified, and the block header takes the **weakest** tier present precisely so it cannot overstate its contents — that guard is being defeated one level down. Contrast Ocarina's older cards, which correctly read `fallback_no_source`. **Fixed by requiring the URL first** — both wiki tiers now demand a `source_url`, which is what the tier names always meant, and is what the compat sibling `_trust_tier_for_compat_row` already did (the sections path was the outlier, not the convention). **Measured against the real corpus before and after:** 74 maintainer cards now read `fallback_no_source` (24 of them were `wiki_verified`), and all **59** genuinely wiki-sourced cards are **unchanged** at `wiki_no_patch`. `wiki_verified` is now unclaimed by any card, which is correct and what `ATTRIBUTIONS.md` already told users: wiki cards are *"marked `wiki` rather than `wiki_verified`: we know which wiki and when, but not which game patch."* Behaviour now matches the documented intent. **No corpus re-publish needed** — the tier is derived at query time, so the fix reaches the already-installed `2026.08.22` corpus. Derivation had **no test at all** before this; 4 added in `test_knowledge_base_service.py`.

---

## Moved from the roadmap 2026-09-02

Fixed, confirmed, or closed bugs moved out of the roadmap in the 2026-09-02 cleanup. Verbatim, so the measurements, the dead ends and the QA rows survive. The roadmap keeps a one-line entry in **Done** for each.

### The preset row (the bug entry; the shipped feature is in roadmap-completed.md)

- ★★★★ **The one-line preset row was built the wrong shape — one chip, where the mockup has three side by side** — **PARTIAL:
  rebuilt at the desk 2026-09-01, on-Deck confirmation owed.** The row now shows **two chips side by side** (not the drawing's three —
  decision **D43**: three left ~12 characters per chip on the 300px column, two leave ~20), 30px tall, and a label longer than its
  chip **scrolls sideways** through Steam's own `Marquee`, slowly. The help chip owns the whole row until dismissed. Carousel mode is a
  sideways two-wide window on its history (Left at the edge pulls earlier chips back). Plan and research:
  [29-preset-row-three-thirds-plan.md](../../../bonsAI-workshop/archive/29-preset-row-three-thirds-plan.md).
  - **On device 2026-09-01:** row **02 passed** (148 × 30 px chips, 8 px padding, ~20 characters of label, Steam's Marquee running on
    the long visible label only) and row **03 passed in carousel mode** — after the first run caught Steam navigating the row as a
    column (Left walked out of the plugin), fixed the same night with explicit handlers on every chip. The two follow-up fixes (entry
    lands on the marked chip; Down reaches the text field through Steam's own transfer) passed on a fresh panel 2026-09-02, 14/14.
    **Still owed:** rows **01b** (every mode) and **04** (scroll speed by eye, decode churn, reduced motion).
  - **How it went wrong, so it does not repeat:** the roadmap entry said "single line" and the build took the words, not the drawing.
    Anything covered by the redesign doc gets checked against the mockup before code is written — and the maintainer should not have
    to spend a round explaining a picture that was already in the repo. Filed 2026-08-31 against `fc1b245`.


### Blocking a feature on the couch

- ~~★★★ **You can get stuck inside the Session context panel**~~ — **FIXED, and confirmed on device 2026-08-27.**
  With *Show details* collapsed and *Session context* expanded, Down enters the panel and Up now walks back out to **Retry**,
  then **Helpful**, then the branch buttons — nothing is stranded. Evidence: `workshop:test-evidence/SESSION-CTX-TRAP-verify-2026-08-27.json`
  (`escaped: true`, `neverReached: []`). The fix had sat unproven since 2026-08-23.

- ~~★★★ **The D-pad may not escape the full-screen pickers**~~ — **audited on device 2026-08-28. Two pass, one fails badly.**
  The character picker and the AI models hub (which is also where *Browse models* goes) both walk cleanly from the first control to
  **OK** / **Pull selected** at the bottom; the top and bottom presses hold still rather than trapping you. The **try-order picker**
  fails, and is now its own ★★★ entry below. Detail: [roadmap-details.md](../roadmap-details.md).

- ~~★★★ **Pressing down in the try-order picker reorders your models instead of moving the highlight**~~ — **FIXED and confirmed on device
  2026-08-28**, the same day it was found. Down now moves the highlight, the list stays put, and three presses reach the buttons at the
  bottom. Reordering moved to each row's own **Up**/**Down** buttons, which already worked. [D36](../audit/maintainer-decisions-locked.md)
  option 1, chosen by the maintainer.

- ~~★★ **B does not close the try-order picker**~~ — **FIXED and confirmed on device 2026-08-28**, hours after it was found. B now closes
  it on the first press. The picker was the only one not built on the shared modal frame, so it never inherited B, a title bar, or the
  standard footer — it now uses the same frame as the models hub, which also settles the chrome complaint below.

- ~~★★ **Choosing a character: focus ring now visible**~~ — **CLOSED.** The maintainer confirmed on device 2026-08-27 that focus is visible
  and the picker is usable; the edge behaviour it was still waiting on passed the 2026-08-28 audit above. Nothing left open here.



### Wrong or missing content in a reply

- ★★★★ ~~**Corpus chips vanish about 21 seconds after the panel opens**~~ — **found on device and FIXED at the desk 2026-08-29; device
  re-check owed.** Found while running **PHASE4-CHIPS-01**, and it was the exact failure the Phase 4 chip guarantee was written to prevent,
  just delayed. **Measured, with DRG Survivor running:** a fresh panel open showed one game chip with its **Tip** badge in every 3s sample
  from 0s to 21s; from 24s on, the badge count and the corpus-chip count were both **0** and stayed there — 42 more seconds in that run and
  120 in an earlier one. Reproduced twice, once across a panel reopen. The backend was never at fault: probed directly against real settings
  on the Deck, `get_session_rag_chip_candidates` returned **8 candidates** (6 `strategy` + 2 `compat`) throughout.
  **Neither hypothesis in the first write-up was right** — the guarantee did not fail, and the candidate list did not go empty. The cause is
  simpler and was found by reading the tick: `composeSessionPresets` applies the session-RAG mix **once, when the carousel is seeded**, and
  the auto-advance tick then replenished itself straight from the static preset pool via `getRandomPresetExcluding`, which has no access to
  RAG candidates at all. History caps at `CAROUSEL_HISTORY_MAX` 5 behind a 3-wide window, so at `CAROUSEL_STEP_MS` 5800 the seeded corpus
  chip is carried out of the window after about four ticks — **~23s, against the ~21s measured** — and nothing could ever put another back.
  **The fix** gives rotation the same guarantee the seeding had: `pickNextCarouselChip`
  ([sessionRagComposer.ts](../../src/features/preset-carousel/sessionRagComposer.ts)) forces a corpus chip when none is in the **visible
  window** (not merely somewhere in history — that distinction is the bug), rolls the usual ~30% otherwise, dedupes against history, prefers
  game chips over shared Deck tips, and stands down entirely while a frozen QA batch is pinned. Candidates reach the tick through a
  module-level holder, following the precedent `runtimeFrozenChipTexts` sets in [presets.ts](../src/data/presets.ts) for the same reason —
  the alternative was threading a list through six layers and a hand-written memo compare for a value that is global by nature.
  **A second bug fixed with it:** only **one** of the 6 game chips could ever reach the screen; all six now rotate through as history trims.
  **Confirmed on device 2026-08-29, same day**, after a full deploy (61 files verified) with DRG Survivor running: **240 seconds sampled
  every 3s across three fresh panel opens, and a corpus chip was on screen in every single sample — zero gaps**, against the pre-fix
  measurement of "gone from 24s and never back". Chip count rose from one to two on screen, and three different game chips appeared
  (*Glyphid Dreadnought*, *Hollow Bough*, *Exploder*) where before only one could. One honest limit stands: the carousel stops advancing at
  `PRESET_CAROUSEL_ACTIVE_MS` 60s, so the guarantee cannot re-fire after that — it makes a corpus chip very likely to be on screen when
  rotation freezes, not certain. 8 unit tests in `sessionRagComposer.test.ts`.
- ★★★ **The longest game chip labels overflow the QAM column, and are not truncated** — **FIXED at the desk 2026-09-01 by the
  preset-row rebuild: a long label now scrolls through Steam's `Marquee`, and the ellipsis fallback actually fires (the label is
  `display: block` now). On-Deck confirm owed under PRESET-ONE-LINE-02/04.** Earlier: **CONFIRMED on device 2026-08-29 by direct
  measurement**, superseding the ~20px estimate first filed the same day. That estimate was wrong in the safe direction: **the real overflow
  is 86.6px.** With Half-Life 2 running, *"What should I know about Rocket-Propelled Grenade Launcher?"* rendered at **379.8px inside a
  300px slot** — 29% wider than the column, spilling 86.6px past its right edge. Read off the live element with `getBoundingClientRect`,
  not predicted. The next widest chip that appeared, *"How do I beat Hunter-Chopper (helicopter)?"* at 268.3px, fits with 15.9px to spare,
  so the cliff sits between those two.
  **The label does not truncate**, which is the part worth acting on: it is `text-overflow: ellipsis` on a `display: inline` element, and
  `overflow` does not apply to inline boxes, so the ellipsis can never fire and the text simply runs out of the column. Making truncation
  actually work is the cheap fix and a prerequisite for the marquee item in Backlog → Focus / Deck UI.
  **How it was finally caught**, recorded because the earlier attempt failed twice: the longest label in the whole corpus is Half-Life 2's
  at **59 characters**, not the Ocarina one at 52 that `PHASE4-CHIPS-01` names, and it only rendered once the Developer *force session RAG
  chips* override was made to reach rotation as well as seeding (below).

- ★ ~~**"Force session RAG chips" only forced half the carousel**~~ — **FIXED 2026-08-29.** The Developer override set `ragProbability: 1`
  on the compose path, so it forced the three seeded slots and then rotation went straight back to rolling 0.3. The half it did not force is
  the half a QA row watching the carousel over time is actually reading — which is why the long-label check could not be run even with the
  override on. The published candidate list now carries the probability with it, so the override reaches the tick too. Found by using it.

- ★★ ~~**A finished reply forgets which game it was about**~~ — **FIXED and confirmed on device 2026-08-28.** Found on device the same
  day while checking the new DRG Survivor glossary chips (`DRG-GLOSSARY-01`). The chips appear while the answer is still being written and
  are **gone by the time it finishes**: measured 2 of them on screen at 30 characters in, none at the end, with the game running and the
  turn's own snapshot naming it. The cause was one line — [chatSlotTurns.ts](../src/utils/chatSlotTurns.ts) rebuilt every turn from a saved
  chat with `appId: ""`, and only the live branch passed the real value
  ([MainTabChatTranscript.tsx:633](../src/components/MainTabChatTranscript.tsx)), so the reply on screen believed no game was running the
  moment it settled.
  **Fixed at the mapper, not per feature**, because the glossary was only the first thing to notice it — the asked-entity spoiler unwrap
  reads the same value (`:286`), and anything added later that asks "which game was this turn about" would have hit it too. The AppID is
  now recorded on the turn itself: `chat_slot_service.py` stores `app_id` per turn and `main.py` passes it from both writers (the question
  on submit, the answer on completion, including a cancel). A restored turn reads its own AppID, then the question's, then the chat's
  `origin_app_id` — that last step is the only guess, and it exists so chats saved before this change still answer sensibly instead of
  answering `""`. Per-turn rather than per-chat because a saved chat outlives a play session: quit one game, start another, keep asking in
  the same chat, and the older answers must keep the game they were asked under.
  **Confirmed on hardware the same evening** with DRG Survivor running: 2 glossary chips mid-stream and still 2 after the reply finished
  and was written to disk, which is the exact moment they used to vanish. The saved chat holds both states for comparison — this morning's
  turn stored `app_id=''`, tonight's stored `app_id='2321470'`, in a chat whose `origin_app_id` is `''`, so the fallback cannot account for
  it. Full run record in [testing.md](../testing.md) under `DRG-GLOSSARY-01`.
  Consent is deliberately *not* persisted per turn (it is a live decision), so a restored turn still re-fences.


- ~~★ **An answer that arrives instantly loses its branch buttons and checklist**~~ — **NOT A BUG, settled 2026-08-28.** The path that
  builds its own result and drops the strategy payloads only ever runs for local commands — the sanitizer, shortcut setup and the VAC
  check — and none of those ask the model, so there is nothing to lose. The 2026-08-27 note guessed it was unreachable because replies are
  slow; it is unreachable by construction. A comment at the line now says so, so it is not filed a third time.

- ~~★ **The safety guard has not been checked with streaming turned off**~~ — **PASSES, confirmed on device 2026-08-28.** With streaming
  off, a reply that walked through deleting a Proton prefix got the warning, worded the same as with streaming on. Took two questions:
  the first time the model refused to advise deleting at all, so there was nothing to warn about — which is the guard behaving correctly,
  not a pass. Detail: [roadmap-details.md](../roadmap-details.md).


### Fixed in code, then confirmed on the Deck

- ~~★★ **A carousel chip showed a focus ring while the D-pad was on the tab strip above it**~~ — **FIXED and confirmed on device
  2026-08-28**, the same day it was found (`FOCUS-CHIP-RING-01`). With the ring on a tab icon, no chip carries a highlight of any kind;
  with the ring on a chip, the blue marker and the white ring are on that same chip; Up from the Ask row lands the real gamepad ring on a
  chip and **A fills the Ask field** instead of switching tabs. The tab icons now answer to their own names — *Ask bonsAI*, *Where AI runs*,
  and so on. Full run and evidence files in [testing.md](../testing.md). Found during the automated Batch A run, and it fooled both parties at
  once: the maintainer, watching the screen,
  saw the ring on a chip; the automation, reading the real gamepad focus, saw it on a **tab icon**, and pressing A activated the tab rather
  than the chip. Both halves named in the original entry turned out to be real and both are fixed. **The cause:** the carousel is its own
  `Focusable`, so Up out of the Ask bar was crossing a navigation boundary with a plain `focus()` — which moves `activeElement` and leaves
  Steam's ring behind, the failure `navFocusRegistry.ts` was written for in the first place. The chip then drew a ring off `:focus-visible`
  (the DOM's idea of focus) while Steam routed the press somewhere else. It now hands over with `TakeFocus(true)` like the session context
  strip does, and reports whether the ring actually followed instead of whether the element existed. **The paint is honest too:** the blue
  current-row border and the white chip ring only draw when the carousel owns Steam's ring, with a `:not(:has(.gpfocus))` arm so the marker
  still shows on desktop, on touch and in the in-IDE preview, where nothing owns a ring at all. **And the tab icons now have names** —
  `aria-label` per tab, so a probe or a screen reader on the tab strip no longer reads back the whole tab's contents. Evidence for the
  original find: `workshop:test-evidence/probe-focus-1.json`, `workshop:test-evidence/probe-strip-right.json`. New Settings/QAM focus work must check
  `.cursor/rules/decky-focus-graph.mdc`.

- ★★ **Focus lands on answer text that does nothing when you press A** — **audited on device 2026-08-28; the reported cause was wrong.** The
  Developer chip's JSON sits inside the chip strip, so the ring never lands on it, and stopping on each paragraph is on purpose. The real one
  was next door: a checklist the model got wrong is left in the reply as raw JSON, and *that* is its own stop that does nothing on A.
  **Fixed the same day** — a rejected checklist block is now dropped from the reply, the way a rejected branch block already was.
  Owed: one sighting on device of a reply where this happens. Detail: [roadmap-details.md](../roadmap-details.md).
- ~~★★ **Pickers return you to the right tab but not the right control**~~ — **FIXED and confirmed on device 2026-08-28.** Both cases that
  had been failing since 2026-08-04 now land the highlight back on the button you opened the picker from. Two causes, both of them things
  the focus rules already forbid: the code stamped `tabindex="-1"` on the opener and never put it back, quietly removing it from Steam's
  navigation, and it reported success whenever the control merely existed — so two earlier attempts looked like they had worked.
  It now retries until the ring really moves (both cases needed a second try) and says so in the log. Detail: [roadmap-details.md](../roadmap-details.md).

- ★★★ **The bottom fifty pixels of every tab were hanging below the screen** — **FIXED at the desk 2026-08-30, device check owed.**
  Anything in the last 50px of a tab could not be reached at all — not scrolled past, *clipped*, so no scroll position revealed it. It went
  unnoticed for as long as it did because nothing ever deliberately sat there; the sticky Ask dock parks the context line exactly on that
  edge, and it came back cut in half. The panel was pinned to the QAM host's full height at **every** level of the wrapper chain, which is
  only correct for the level starting at the host's top; `.bonsai-scope` starts 50px lower, so it ended 50px past the bottom. Each level is
  now pinned to its own top-to-host-bottom distance. Row **CHAT-SLOTS-V3-11**.


### Re-measured and closed

- ~~★★ **Show details is missing on a live turn after a successful Ask**~~ — **re-measured on device 2026-08-28: it is there.** A completed
  Strategy Ask showed **Show details** next to **Retry**, as part of the same action row. Closed on the measurement, not on the guess.
- ~~★★ **Answer scrolling by D-pad feels choppy and jumps several lines**~~ — **re-measured on device 2026-08-28: fixed by the 2026-08-07
  work.** Walking a three-paragraph reply gave one stop per paragraph, plus one for the safety notice — a readable step each press, not a
  jump of several lines.

- ~~★★ **The D-pad skips the branch buttons and the feedback row on a live Strategy turn**~~ — **re-measured on device 2026-08-28: it does
  not skip them.** One walk down a finished Strategy reply reached both branch buttons, then **Helpful**, then **Retry** — nothing stepped
  over. **MICRO-04** passes.


### Reading a long reply

- ~~★★★ **A finished long reply is left scrolled to the top, with its end behind the preset chips**~~ — **FIXED and proven on-Deck
  2026-08-31.** The suspected `enabled` gate was innocent: a tracer build showed the follow running hundreds of times per answer. The
  real cause, measured on device, is that **assigning `scrollTop` on Steam's TabContentsScroll is a no-op** — Steam's own scroller
  re-asserts its recorded position around every commit, so ~300 consecutive follow writes each read back the value they started from
  while the pane crept down only by exactly the content growth per frame. The one mover Steam adopts is `scrollIntoView`, which the same
  trace caught visibly moving the pane. Two changes in `useStreamScrollPin`, both unit-tested: every scroll now goes through
  `anchor.scrollIntoView({block:"end"})` with `scroll-margin-bottom` standing in for "align to the dock's top rather than the covered
  pane bottom" (plus a tripwire test that fails if anyone reintroduces a direct write — jsdom would happily pass it); and a **1.2s
  delivery window** after the Ask ends, because the final text and "follow off" land in the same commit and the slot reload then rebuilds
  the transcript with the pane back at 0 — timed passes at 300/900ms re-deliver the tail after that rebuild, and scroll churn inside the
  window is not taken as a user pin. Verified with the long proton Ask driven by bridge: tail in view every frame while streaming
  (overshoot −40px, previously +165px), and after the rebuild's yank to 0 the delivery landed the pane at 574 of 602 with the last line
  80px above the dock. The 2026-08-30 fixes (fold at the dock's top, ResizeObserver on the anchor, shrink-clamp guard) all stand and all
  contributed. Row **CHAT-SLOTS-V3-14**.


### The chat slot carousel

- ~~★★★ **Two "new chat screens", and an Ask sent from one of them vanished**~~ — **FIXED and proven on-Deck 2026-08-31.** Reported as one
  bug, untangled into four, all fixed the same evening:
  1. **The strip ran backwards.** The backend lists slots newest-first, but the row reversed them — so the dots ran old→new with [+] beside
     the OLDEST chat, reaching "new chat" meant LB-ing the whole ring, and the 8-dot cap trimmed the newest chats. Now: leftmost dot = the
     most recently saved chat, [+] one LB press to its left. Verified on device: two LBs from the second-newest chat landed on [+].
  2. **[+] was only a view, so asking from it submitted into the slot you came from** — behind an empty-state screen that hides that slot's
     transcript. That is why the answer "never showed up". Now an Ask at [+] creates the chat first and the panel pops to it; verified live:
     new slot appeared at dot 1 with the blinking pending ring, thinking blurb on screen ("…is in good hands now…"), answer streamed in
     place, and the scroll delivery landed the end 80px above the chips (731 of 759).
  3. **[+] leaked the old slot's chrome** — "Session context (N turns)" and Save chat rendered on a screen whose whole message is "this slot
     keeps its own history". Both hidden at [+] now, gated in MainTabChatTranscript.
  4. **A finished chat kept saying "New chat"** — the backend renames a slot after its first question, but nothing refreshed the row's list
     when an answer archived, so the label (and the recency ordering) stayed stale. `reloadActiveSlotTranscript` refreshes the summaries now.
  The **second** "new chat screen" was real data: a saved slot still labelled "New chat" because it was created (A on [+]) and then asked in
  from the [+] position — its ask landed there and renamed it, closing that instance. Rows **CHAT-SLOTS-V3-15a/b/c**.

- ~~★★ **A never-used chat lingers in the rotation**~~ — **FIXED under D42 (locked 2026-08-31, option 2) and proven on-Deck the same
  evening.** A chat with zero turns still named "New chat" deletes itself when the user switches away from it. A renamed empty chat is kept
  (the rename says "I mean to use this"), and a chat the backend is generating into is never touched — the Ask-from-[+] flow makes a chat
  that is briefly empty and default-named while its first answer is being written. Evidence `workshop:test-evidence/V3-21-sweep-empty-chat.json`: A on [+]
  created "New chat", one RB later it was gone. Row **CHAT-SLOTS-V3-15e**.

- ~~★★★ **A focused control at the end of a reply sits behind the preset chips**~~ — **FIXED and measured on-Deck 2026-08-31**
  (`recordings/DeckRecord_20260831_193132_game.mkv` is the report). Steam scrolls a newly focused element into the PANE, but the dock covers
  the pane's bottom ~246px and Steam cannot know that — so walking down to Helpful / Show details / the branch buttons landed the focus ring
  behind the chips. `useDockClearanceOnFocus` (mounted on the Main column) now watches focus arrive, and anything landing under the dock is
  lifted above it with the same scrollIntoView-plus-scroll-margin mechanism the stream follow uses — two idempotent passes, one frame after
  Steam's own scroll and one 150ms later in case Steam re-asserts. Measured: on the long battery answer, Show details took focus at 56px
  ABOVE the dock's top edge with the 252px margin applied; on a short transcript nothing fires because nothing is covered. This also
  self-adjusts when the dock gets shorter (the planned one-line preset chips): every number is measured live, none is baked in. Row
  **CHAT-SLOTS-V3-15f**.


### Small and cosmetic

- ~~★ **After reopening the panel, a branch-pick turn's header shows the internal prompt**~~ — **FIXED at the desk 2026-08-28** with
  the same recipe as the per-turn game ID: the caption the user saw now rides on the saved turn (`display_text` through the Ask
  payload's `display_question` → `append_turn` → `ChatSlotTurn` → `questionDisplay` on the collapsed turn), and the header prefers it
  while spoiler unwrap, copy text and follow-up context keep reading the composed prompt. Chats saved before the change show the
  composed prompt as before — the caption was never recorded, so there is nothing to restore for them. Covered by three mapper tests,
  two persistence tests and one end-to-end RPC test. **Device check owed:** make a branch pick, reopen the panel, read the header.


- ~~★ **B on an open glossary popup also backs the ring out of the reply**~~ — **FIXED and proven on-Deck 2026-08-28, and the mechanism is now measured, not guessed.** Instrumentation on the chip showed `onButtonDown` receives the B press and returning true does NOT stop Steam — the only handler Steam honors is `onCancelButton` with `preventDefault()`. One more measured subtlety: the handler's mere *presence* suppresses Steam's back-out even when it does nothing, so it is attached only while the popup is open. Result, verified press by press: first B closes the popup with the ring staying on the term; second B — handler gone — backs out of the pane normally.
- ~~★ **Apply the same B fix to the spoiler fence**~~ — **FIXED and proven on-Deck 2026-08-28 late evening** (`workshop:test-evidence/SPOILER-B-02-full-ladder.json`, 5/5). The premise needed one correction: the fence had **no** B handling at all (A-only `onButtonDown`), so B on an expanded spoiler backed the ring out of the whole pane. And the first device run exposed a second, older hole: **A-reveal dropped the ring entirely** — the masked Focusable unmounts on reveal and focus moved to "nothing" (`workshop:test-evidence/SPOILER-B-01-reveal-collapse.json`). Both fixed in `BonsaiSpoilerFence`: `onCancelButton` + `preventDefault` on the collapse header re-hides on B (conditionality is free — that header only exists while expanded), and every gamepad toggle now hands the ring to the counterpart element via `focusSpoilerFence` once React commits (touch taps deliberately don't move the ring). Verified ladder: Down parks on the masked fence → A reveals, ring on *tap to hide* → B re-hides, ring back on *tap to show* → second B backs out to Ask. Row **SPOILER-FENCE-B-01**.
- ~~★ **Reaching a glossary chip from below takes Up then Down, not one Up**~~ — **FIXED and proven on-Deck 2026-08-28 the same
  evening** (`workshop:test-evidence/DRG-GLOSSARY-03-one-press-up.json`: one Up from *Show details* landed on the nearest chip, 1/1). The reply-actions
  row's Up handlers now try the glossary chip as their *last* fallback — after refinement chips and the thumbs row, so turns that have
  those are unchanged — and cross into the bubble's navigation container with `TakeFocus` via a per-bubble nav handle in
  `answerBubbleElRegistry`, the same shape the Ask-row fix used. One deliberate leftover: on a turn *with* a thumbs row, Up from the
  thumbs still yields to Steam (diverting there could skip the branch-picker chips that sit between); that leg stays two presses.

- ★★ **The model routing try-order modal** chrome does not match the other full-screen pickers — **cause found 2026-08-28: it is the only
  picker not built on the shared modal frame.** Same root cause as the B entry above, so one change fixes both. The focus half of this
  entry was fixed the same day under D36.


### From the old Verify list, now confirmed

- ★ **British spellings found nothing** — *armour* returned nothing while *armor* returned the card. Fixed 2026-08-19 by searching for **both** spellings rather than rewriting the question, so a British spelling can never lose a result an American one finds. **KB-SPELLING-01** owed on device.

- ★★ **Unfenced spoiler feedback (thumbs-down category)** — shipped **and confirmed on device** 2026-08-28; **SPOILER-FEEDBACK-01** Verified. The chip is there, reachable, and the press reached the backend — `chip_id: "unfenced_spoiler"` landed in the feedback log, which is the `chip_id` bug proven fixed against the real RPC bridge. New refine chip **Unfenced spoiler** next to Bad information / Misidentified game/problem. Also fixed a pre-existing bug where `save_ask_feedback` was missing its `chip_id` parameter, so every refine chip failed silently on the real RPC bridge. Over-fenced sibling skipped — not free enough to bundle in. [spoiler-constitution.md](../planning/spoiler-constitution.md).

- ★★ **The destructive-advice guard** — built 2026-08-23, and **fixed and confirmed on device 2026-08-27** after it failed to fire on a real reply telling the user to delete a folder. It appends a visible safety notice to a finished reply that describes deleting saves, a Proton prefix or compatdata with no backup step. **Owed: the same check with token streaming off.**

- ★★ **Session context header is not D-pad focusable** — fixed 2026-08-04; confirm on-Deck.
- ★★ **Show diagnostics folded into Show details** — shipped 2026-08-28. The standalone **Show
  diagnostics** button is gone; the raw `ask_diagnostics` JSON now lives behind the chip ladder's
  **Developer details** chip, same verbose-logging gate as before. Desk-verified only (unit tests,
  typecheck, build) when it shipped; **confirmed on device the same day — DIAG-FOLD-01 Verified.** No button matching "diagnostics"
  survives anywhere, and the raw JSON is where it should be, on chip 6 of 6. The verbose-logging-**off** half was not re-run.
  [testing.md](../testing.md).

- ★★★ **The eval harness scored every troubleshooting tip against the wrong vector** — fixed 2026-08-21. Two independent id sequences were used as one key, so tips were compared against unrelated vectors. Any eval number from before that date is void. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★ **The eval harness's model sweep could not run at all** — fixed 2026-08-21. A required argument was added to the retrieval helper and two of its four callers were never updated, so the sweep crashed on entry. Any sweep result from before that date is void.

- ★★★★ **Card relevance has its second signal (pool margin)** — shipped 2026-08-28, closing the backlog item that D28's thin 0.515 floor retune triggered. The vector recall pass now runs only when the game's best card either stands out from the rest of that game's cards by 0.0395 cosine or clears the floor by the same amount — a junk question is roughly equidistant from everything a game knows, so it fails both, while a genuine paraphrase singles a card out and a broad "how do i play this" question scores high outright. Measured before shipping: all six D28 ordinary phrases now get **zero** cards from the vector half (the two that attach through the keyword half stay, by design under D25/D28), the `kb_eval_v2` tune / tips slices are unchanged to the decimal, holdout gained one top-1 case without being tuned against, and D25's *"the boss"* / *"gels"* keep their cards. **On-Deck re-check done 2026-08-28 — the device matches the desk table card for card**, and **KB-SPELLING-01** is Verified (Deck); the run was driven end to end by the bridge board with the results read from the ask trace. Numbers and the two rejected candidate signals: [audit/kb-second-signal-2026-08-28.md](audit/kb-second-signal-2026-08-28.md).

- **D-pad reachability sweep blind spot (2026-08-04)** — cross-file nested `Focusable` (spoiler fence) not visible to per-file static analysis; answer on-device per [testing-manual.md](../testing-manual.md) focus rows.
- **Reply-language snapshot RPC (2026-08-03 fix)** — verified via `probe_deck_rpc_surface.py`; UI translation spot-check optional.
- **Session RAG / routing merge RPCs (2026-08-02)** — **SESSION-RAG-CHIPS-01** Verified; **ROUTING-MERGE-01** Open.
- **Shell state + tab payload extractions (step 8)** — **SHELL-PAYLOAD-01** Open. Smoke: six tabs, one Ask, Ollama tab after Clear all plugin data.
- **Token streaming Phase B — multi-stop navigation + scroll follow (2026-08-07)** — **STREAM-09**, **STREAM-FOLLOW-01** Open. [05-token-streaming-review.md § 3.2](../../../bonsAI-workshop/archive/05-token-streaming-review.md).
- **Voice input `status()` missing (2026-08-03 fix)** — on-Deck retry of live recording still needed. [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).

### Platform / upstream

- **`scripts/run_python_tests.py` exits 0 when tests fail** — **closed as NOT REPRODUCED 2026-09-02.** The script has ended with `sys.exit(0 if result.wasSuccessful() else 1)` since `25742f2` (2026-04-26), and a deliberately failing test added to `tests/` on 2026-09-02 made `python scripts/run_python_tests.py` exit **1**. The 2026-08-28 observation was real but its cause was not the script; if it recurs, record the exact command and shell. Original entry:

- ★★★ **`scripts/run_python_tests.py` exits 0 when tests fail.** Found 2026-08-28: a run with one real `unittest` failure printed the
  failure in full and then **exited with code 0**. Anything that checks the exit code rather than reading the output — a hook, a CI step,
  an agent chaining `&&` — reads that run as green. CLAUDE.md states the four suites all pass on a clean tree and that any failure is a
  regression, which is exactly the promise this quietly breaks. Fix is to propagate the runner's result; the value to check is already
  computed, it is just not returned.

- **The studio remote deploy bug (P1-8)** — **fixed upstream in DPS v0.3.9 and verified on device 2026-08-28** per [mcp-setup.md](../mcp-setup.md) § DPS findings log. Original entry:

- ★★ **The studio's remote deploy leaves the plugin unreadable by its own backend** (upstream decky-plugin-studio). Found 2026-08-28:
  `deck_deploy` (remote mode) copies `py_modules/`, `dist/`, `assets/`, `bin/`, `defaults/` onto the Deck as `drwx------ root:root`, so the
  sandboxed plugin process cannot read its own Python and dies at import (`No module named 'backend'` in the loader log). The symptom is
  maximally misleading — the frontend still renders (the loader serves it as root), settings fail to load, and D18's reset makes it look
  like a settings bug; it cost three loader restarts before the log was read. `scripts/build.ps1` deploys do not do this (yesterday's
  directories were `755`). Workaround until fixed upstream: `chmod -R u+rwX,go+rX ~/homebrew/plugins/bonsAI` on the Deck, then restart
  `plugin_loader`. **When a deploy "didn't take", read the loader log before blaming settings.** Filed upstream 2026-08-28 as a
  DPS `docs/ROADMAP.md` row; indexed as **P1-8** in [mcp-setup.md](../mcp-setup.md) § DPS findings log.


## Moved from the roadmap 2026-09-04

Closed or fixed bugs moved out of the roadmap during the 2026-09-04 bug-fixing session ([plan 32](../../../bonsAI-workshop/archive/32-bugfix-session.md)). Verbatim, so the
measurements and the QA rows survive. The roadmap keeps a one-line entry in **Done** for each.

### The Update knowledge base button (closed 2026-09-03, works)

- ★★ `[KB]` **The *Update knowledge base* button may not fire from a controller press** — **CLOSED 2026-09-03, works.** A bridge
  press with the ring read on the button (visible, y=641) raised the *Already up to date — Version 2026.09.01 is the latest* toast
  within half a second. The 2026-09-02 press that started nothing stays unexplained; the likeliest reading is that the panel's
  state changed between the focus read and the press, which is the one-driver rule in plan 30 § 6. If it recurs, poll the toast
  layer (`notificationtoasts_uid2`), not the panel. Detail below, moved from roadmap-details.md.

#### The detail entry, as it read in roadmap-details.md

- ★★ **The *Update knowledge base* button may not fire from a controller press.** On 2026-09-02 a
  bridge press with the focus ring verified on the button started no download and left no log line,
  while the identical fetch-and-install code ran cleanly from the Deck over SSH minutes later
  (Hugging Face reachable, checksum verified). So the network is not the cause; the suspect is the
  button's `Focusable onOKButton` wiring. Needs one thumb press with eyes on the toast to settle.
  The corpus itself is no longer behind: **`2026.09.01` (161 cards) was installed over SSH on
  2026-09-02** at the maintainer's request, so on-Deck KB rows now run against the published corpus.
  Plan 30 § 6 item 8.
- **Resolved 2026-09-03 — the button works.** With the Deck held for one driver, a bridge press with
  the ring read on *Update knowledge base* (visible, y=641) raised the *Already up to date — Version
  2026.09.01 is the latest* toast within half a second, read from the toast layer
  (`notificationtoasts_uid2`) rather than the panel. The 2026-09-02 press stays unexplained; the
  likeliest reading is that the panel's state changed between the focus read and the press while a
  second session was also driving the Deck. Closed as not reproduced, not as a button bug.

### The arms report's verdict only compared `rrf` against `keyword` (fixed 2026-09-04)

- ★ `[KB]` **The arms report's verdict only compares `rrf` against `keyword`** — **FIXED 2026-09-04.**
  The 2026-08-29 run printed "no separation" while its own table showed `vector_only` well ahead,
  because `_arms_verdict` (`scripts/eval_kb_embed_models.py`) only ever read the `rrf` and `keyword`
  entries of the holdout table, regardless of what else it held. It now names the arm with the best
  top-3 point estimate, applies the locked non-overlapping-CI rule between that arm and every other
  arm present (not one hard-coded pair), and always says which arms it judged. An overlap is still
  reported as an overlap, never rounded up to a win because a point estimate is higher. Report text
  only — no retrieval weight or fusion change (decision D38 forbids it). `tests/test_eval_kb_arms.py`
  keeps its five original phrase assertions ("No separation", "RRF beats keyword", "Keyword beats
  RRF", "not earning its embed cost", "holdout split has no labeled cases") and gains three cases
  where `vector_only` is the arm in question: leading and clearing every other arm, leading but
  overlapping one arm while still clearing the rest, and a check that every arm judged is named in
  the text. Desk-only; no Deck check applies.

### A branch-pick turn keeps the caption you saw (verified on the Deck 2026-09-04)

- ★ `[reply]` **After reopening the panel, a branch-pick turn's header shows the internal prompt** — **VERIFY.** Fixed at the desk
  2026-08-28: the caption the user saw is saved with the turn. Owed: make a branch pick, reopen, read the header. Row
  **CHAT-HEADER-CAPTION-01**. [Detail](roadmap-bugs-fixed.md#moved-from-the-roadmap-2026-09-02).
  - Verified on the Deck 2026-09-04: a Hades Strategy Ask produced a branch picker; picking *A. Dodging Asterius's charge*
    gave a turn headed **"I'm at: Dodging Asterius's charge"**, and closing and reopening the Quick Access Menu left the
    header reading exactly that. One transient sighting of the raw `[Strategy follow-up]` prompt in the expanded history
    while another reply was streaming could not be reproduced; recorded in plan 31.

### Left on the Ollama sliders threw the ring out of the plugin (verified on the Deck 2026-09-04)

- ★★ `[focus]` **Left on the Ollama sliders steps the value and then throws the ring out of the plugin** — **VERIFY.**
  Fixed at the desk 2026-09-04, Deck check owed. Reply style, keep-alive, connection-timeout and the Settings UI-scale
  slider all now claim Left/Right on the move handlers themselves instead of stepping the value from inside the
  button-press handler, so Steam has nothing left to carry off the slider. Row **ONBUTTONDOWN-AUDIT-01**.
  - **Deck 2026-09-04, build 49241e7:** Left on the Reply style slider stepped once and the ring stayed; the same on keep-alive (240m to 120m and back); the custom-timeout thumb held the ring. The UI-scale bridge was not a stop with automatic scaling on, so that fourth slider is unit-tested only. Evidence files under `workshop:test-evidence/ONBUTTONDOWN-AUDIT-01-e/f/g-*.json`.

### The disabled Clear frozen test chips button took the D-pad ring (verified on the Deck 2026-09-04)

- ★ `[focus]` **The disabled Clear frozen test chips button still takes the D-pad ring** — **VERIFY.** Fixed at the desk
  2026-09-04: the button now renders only once a batch is pinned (the "0 pinned" text above it already explains the empty
  state), so a disabled stop no longer sits at the bottom of Developer. Owed: a Developer sweep with no batch pinned shows
  no stop named *Clear frozen test chips*. Row **DEV-CLEAR-CHIPS-01**.
  - **Deck 2026-09-04, build 49241e7:** with a batch pinned the button is a visible stop; A clears the batch and the button unmounts; a full Developer sweep afterwards walked 14 stops, every one visible, none a Clear button (`workshop:test-evidence/DEV-CLEAR-CHIPS-01-sweep-no-batch.json`). Follow-up worth a look: after the press the ring is unowned until the next press.

### A frozen test-chip batch longer than the row could not be reached after the first minute (verified on the Deck 2026-09-04)

- ★ `[chips]` **A frozen test-chip batch longer than the row cannot be reached after the first minute** — **VERIFY.**
  Fixed at the desk 2026-09-04, Deck check owed: Right at the last visible chip now pulls the next pinned entry into
  the carousel's history, mirroring how Left at the edge already pulls an earlier one back; and every mode's
  60-second walk restarts when an Ask completes, even though a pinned batch always reseeds to the same three chips.
  Row **QA-FROZEN-CHIPS-02**.
  - **Deck 2026-09-04, build 49241e7:** with plan 31 batch 1 pinned, Right at the newest chip pulled sentences 6 to 11 in one by one; after an Ask the sixty-second walk restarted and the row changed ten times in twenty seconds (`workshop:test-evidence/QA-FROZEN-CHIPS-02-right-at-edge-pulls-next-entry.json`).

### Up from the preset chips walked back through the chip history before it left the row (verified on the Deck 2026-09-04)

- ★ `[focus]` **Up from the preset chips walks back through the chip history before it leaves the row** — **VERIFY.**
  Fixed at the desk 2026-09-04 (D58 #2): Up now tries the session context strip first, same as before, and falls
  back to the always-mounted chat slot row when no strip is registered (an empty chat), instead of leaving the
  press unclaimed for Steam's own multi-step fallback to walk back through chip history first. Row
  **PRESET-ONE-LINE-03** Up step.
  - **Deck 2026-09-04, build f9a4c17:** one Up from a chip reached the session strip with a reply on screen and the chat slot row on the empty chat, every stop visible (`workshop:test-evidence/PRESET-ONE-LINE-03-up-leaves-at-once-with-reply-b.json`, `workshop:test-evidence/PRESET-ONE-LINE-03-up-leaves-at-once-empty-chat.json`). The maintainer chose this behaviour after a mockup (D58 #2).

### A command reply left the turn header blank and the chat titled New chat (verified on the Deck 2026-09-04)

- ★★ `[chat]` **A command reply leaves the turn header blank and the chat titled *New chat*** — **VERIFY.**
  Fixed at the desk 2026-09-04, Deck check owed: the sanitizer, shortcut-setup and VAC-check replies now save their question
  and reply to the active chat slot the same way a normal Ask's completed turn does, so the slot gets a first turn, renames
  itself off *New chat*, and the header reads the command instead of `…`. Row **CMD-REPLY-TITLE-01**.
  [Detail](roadmap-details-closed.md#a-command-reply-leaves-the-turn-header-blank-and-the-chat-titled-new-chat).
  - **Deck 2026-09-04, build f9a4c17:** header and slot title both read *bonsai:vac-check*, the slot file on disk carried the label and both turns, and a chord close and reopen kept the header. The backend now saves a local command reply to the active chat the way a normal Ask does (lane F).

### Chip rotation favoured the top of the candidate list (verified on the Deck 2026-09-04)

- ★ `[chips]` **Chip rotation favours the top of the candidate list** — **VERIFY.** Fixed at the desk
  2026-09-04, Deck check owed: the guarantee and the roll both used to take the first unseen candidate every
  time, so ranks 1-3 came round every minute and ranks 4-6 rarely appeared; both now pick at random among the
  eligible candidates, keeping game chips ahead of generic Deck tips. Row **CHIP-ROTATION-01**.
  [Detail](roadmap-details-closed.md#chip-rotation-is-biased-to-the-top-of-the-candidate-list).
  - **Deck 2026-09-04, build f9a4c17:** with Half-Life 2 running and the frozen batch cleared, the carousel showed ranks 2, 3, 4 and 5 of the game's eight chips inside 30 seconds and rank 1 never came round (`workshop:test-evidence/CHIP-ROTATION-01-carousel-sample-half-life-2.json`).

### The question overlay sat a few pixels off the native text field (verified on the Deck 2026-09-04)

- ★ `[ask]` **The question overlay sits a few pixels off the native text field** — **VERIFY.** Fixed at the desk
  2026-09-04: measured 22:00 (build `49241e7`), the field and its two mirrors differed on `white-space`,
  `overflow-wrap`, font-family (dormant while Motiva Sans is installed) and width (274.463px vs a
  `clientWidth`-rounded 274px) — enough to wrap a long line one character sooner in the mirrors. They now copy the
  field's own computed style each pass. Owed: the same read after the fix, within 0.1px. Row **ASK-OVERLAY-01**.
  - **Deck 2026-09-04, third build of plan 32:** field and mirrors read the same `white-space`, `overflow-wrap` and font stack; widths within 0.012 px; the placeholder mirror fits inside the field; a 58-character question wraps into the same two lines in the overlay and the measuring mirror (`workshop:test-evidence/ASK-OVERLAY-01-build3-measurements.json`).

### Reordering in the try-order picker dropped the highlight (verified on the Deck 2026-09-04)

- ★ `[focus]` **Reordering in the try-order picker drops the highlight** — **VERIFY, two fixes failed on the Deck 2026-09-04, a
  third applied the same night.** Any button press inside the picker closed it, Reset included: the buttons are plain submit
  buttons inside the modal's form, so an A press submitted it. Row Up/Down and Reset clicks now call `preventDefault()`, on top
  of the Steam-transfer refocus the second attempt added. **Still not measured on the Deck.** Row **PICKER-REORDER-02**.
  - **Deck 2026-09-04, third build of plan 32:** the first two fixes failed on the device because every button inside the picker was a plain submit button inside Steam's modal form, so an A press closed the picker; with the submit stopped, A on a row's Down button moves the row, the ring stays on that row's Down button and the picker stays open (`workshop:test-evidence/PICKER-REORDER-02-build3-a-keeps-picker-open.json`).

### Down from the chat slot landed on the whole reply before its first section (verified on the Deck 2026-09-04 and 2026-09-05)

- ★★ `[focus]` **Down from the chat slot lands on the whole reply before its first section** — **VERIFY, Down path passed on the
  Deck 2026-09-04.** From the chat row, Down lands on the turn header and then on the first stop inside the answer, never on the
  bare bubble. **The Up half failed on a cleaner re-measurement the same day** (a reply with no branch picker, ring on Helpful,
  Up landed on the bare bubble): the first fix only reached the utility row's Up (Retry / Show details), and every ordinary reply
  uses the thumbs row (Helpful / Not really) instead, whose own Up was still a bare "yield to Steam". **Redone at the desk
  2026-09-04, Deck check owed again:** the thumbs row's Up now gets the same last-resort chain (glossary chip, then the bubble's
  last section). Row **CHAT-REPLY-ENTRY-01**.
  - **Deck 2026-09-04:** Down from the chat row lands on the turn header and then on the first section, never the bare bubble (`workshop:test-evidence/CHAT-REPLY-ENTRY-01-down-from-slot-row.json`).
  - **Deck 2026-09-04, second measurement:** Up from Helpful still landed on the bare bubble (`workshop:test-evidence/CHAT-REPLY-ENTRY-01-up-from-helpful-lands-on-bubble.json`) — the desk fix had reached only the Retry row, and every ordinary reply sits under a thumbs row whose own Up yielded to Steam.
  - **Deck 2026-09-05, after the thumbs-row fix:** Up from Helpful lands on the last section, visible (`workshop:test-evidence/CHAT-REPLY-ENTRY-01-build4-up-from-helpful-passes.json`).

### After a modal closed or the QAM reopened, the ring could sit on a hidden Steam tab button (verified on the Deck 2026-09-04 and 2026-09-05)

- ★★ `[focus]` **After a modal closes or the QAM reopens, the ring can sit on a hidden Steam tab button** — **VERIFY, both measured
  paths pass on the Deck 2026-09-04.** Closing the Clear cache confirmation returns the ring to the Clear cache button; after the
  trap's node check was made realm-safe, a chord close and reopen left the ring on Decky's back button, visible. Owed: the
  suspend-and-resume remount, which the rig cannot force. Row **TAB-BAR-11**.
  - **Deck 2026-09-04:** closing the Clear cache confirmation returns the ring to the *Clear cache* button; the chord reopen lands on a visible control, twice. The first attempt failed because the trap's node check was a cross-realm `instanceof Element`, false for every node in the popup document; the fix duck-types instead.
  - **Deck 2026-09-05:** after a full Decky loader restart the first press lands on the tab bar and the second on the chat slot row, and Right does not park on a zero-size tab button (`workshop:test-evidence/TAB-BAR-11-build4-after-loader-restart.json`).
  - **Not measured:** a real suspend and resume, which is how it was first seen. The bridge is a gamepad and waking a sleeping Deck needs the power button, so the rig cannot drive that path.

### Spoiler fences wrapped harmless tactics on games with no story, and on bosses you named (verified on the Deck 2026-09-02)

- ★★ `[reply]` **Spoiler fences wrapped harmless tactics on games with no story, and on bosses you named** — **VERIFIED on the
  Deck 2026-09-03.** Fixed 2026-09-02: on those turns the prompt now says plainly not to fence. Measured on the PC with the answer
  eval: 28 of 96 misfires before, 3 after, ending questions still fenced. Deck run **KB-ANSWER-02**, 5 of 5: Tank, antlions,
  Theseus and Asterius, Volvagia unfenced with the branch menu; the Red Dead ending question fenced. Deck-local model, character
  voice on. [Detail](roadmap-details-closed.md#the-spoiler-fence-on-a-no-story-game-lands-mid-reply).
  - Confirmed on the Deck as **KB-ANSWER-02**, 5 of 5, and recorded in the Done list; this copy was still sitting in the verify list after a docs merge, so it is filed here rather than dropped.

### The Open Permissions button under a blocked reply was not a D-pad stop (verified on the Deck 2026-09-05)

- ★★ `[focus]` `[perms]` **The Open Permissions button under a blocked reply is not a D-pad stop** — **VERIFY, four of
  five steps passed on the Deck 2026-09-05.** The button is a stop both ways now, A opens the Permissions tab, and *Back to
  Main* comes back to the reply with the ring on the button. The one step left: the ring lands on *Back to Main* instead of
  the matching toggle, because the jump still focuses its row with a plain cross-container focus. Back with its lane. Row
  **PERM-JUMP-01**.
  **Redone at the desk 2026-09-05:** each Permissions row registers its own nav node (new ids `permissions-row-game-context-read`,
  `-filesystem-write`, `-steam-web-api`, `-microphone-access`), the jump hands the ring over with Steam's own transfer instead of a
  DOM focus, and the retry loop now retries on an honest failure instead of stopping at the first attempt. Deck check owed on that
  one step.
  - Three fixes, each found by a device measurement the one before it passed at the desk: the button had to become a real stop; the hop into its row had to use Steam's own transfer instead of a DOM focus and a stamped tab index; and the jump itself had the same fault one file further on, in `permissionJumpRegistry.ts`, which also reported success unconditionally so its retry could never fire.
  - **Deck 2026-09-05, fifth build:** Up from the ask button reaches the button in six presses; A opens the Permissions tab with the ring on *Steam ban lookup*; A turns the capability on (the saved settings agree); *Back to Main* returns with the ring on the button (`workshop:test-evidence/PERM-JUMP-01-build5-toggle-and-back.json`, `workshop:test-evidence/PERM-JUMP-01-build5-toggle-on-and-back-to-main.json`).

### Show details had too many colours to tell what was highlighted (passed the maintainer's look 2026-09-05)

- ★★ `[focus]` **Show details has too many colours to tell what is highlighted** — **failed your look 2026-09-05:** *"so many
  different colour ring outlines going on I can't tell what's in focus — we went from ambiguous focus to too much noise"*. The row
  could paint six colours at once: green, orange or red for the model's licence, tan when the chip carries a credit, grey-blue for
  the rest, a cyan glow and fill on the current chip, and a bold cyan counter above — with the white highlight competing against all
  of it. **Fixed at the desk 2026-09-05, your look owed:** one colour on the row. Every chip gets the same flat border, only the
  current one is filled, the glow is gone, and the counter is grey. Licence and credit still show, in words, in the panel that opens
  under the row. Row **CONTEXT-LADDER-01**.
  - **Maintainer, second look 2026-09-05: pass.** The row now carries one flat border on every chip, a cyan fill only on the one you are on, no glow anywhere, and a grey counter; the licence and the credit still show, in words, in the panel that opens underneath. Picture `screenshots/DeckCapture_20260905_041120_game.png`.

### The character picker's highlight was the browser's hairline, not the plugin's white ring (passed the maintainer's look 2026-09-05)

- ★ `[focus]` **The character picker's highlight is the browser's hairline, not the plugin's white ring** — **failed your look
  2026-09-05.** The tiles are plain buttons with no styling of their own, so nothing in the plugin's own rules matched them and the
  browser drew its default ring. On the day you looked it came out gold, tinted by the Ali G accent; a fresh picture the next
  morning shows it white but hairline-thin. **Fixed at the desk 2026-09-05, your look owed again:** the tiles now get the same white
  ring as every other control, and the column already has room for it. Row **CHAR-PICKER-RING-01**.
  - **Maintainer, second look 2026-09-05: pass.** The focused tile takes the plugin's own white ring with its soft outer glow, in the room the column already reserved. Picture `screenshots/DeckCapture_20260905_041028_game.png`.

### Twelve checks read as proven with nothing behind them (closed 2026-09-26)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-26 during a bookkeeping pass — copied line for
line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★ `[QA]` **Twelve checks read as proven with nothing behind them** — **VERIFY, found 2026-09-13 during the
  clean-up.** Twelve checks name a saved Deck recording as their proof. None of those recordings exists, and the project's whole
  history shows none ever did — they were never written, not lost. So twelve results were written down as passing on the
  strength of a file nobody can open, and whether they really passed is unknown. Nothing here says the plugin is broken; it says
  we do not know. Re-run all twelve together in the next automated testing session. Batch **QA-EVIDENCE-GAP-01**, listed with
  each row in [testing.md](../testing.md). Until a run produces real evidence, treat all twelve as unknown rather than as a pass.

**Closed 2026-09-26.** All twelve now have real evidence behind them. The knowledge-base update button
check, the 12 September follow-up-memory re-run, model eviction on the Deck, and the wave-three Deck
evening all closed earlier. The last one, the spoiler-reveal reachability check, passed on the Deck
2026-09-26 (plan 70, flow L1): with a covered answer on screen, the cover took the ring one D-pad press
at a time, stayed fully visible, and A opened it. Evidence
`workshop:test-evidence/plan70-SPOILER-REVEAL-reach.json`. The table in
[testing.md](../testing.md#qa-evidence-gap-01--twelve-checks-whose-evidence-was-never-saved) already
says this row by row.

### Some long-notes blocks and testing rows don't match what was found (closed 2026-09-26)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-26 — copied line for line from its Bugs entry,
nothing reworded, with the closing note added at the end._

- ★★ `[docs]` **Some long-notes blocks and testing rows don't match what was found** — **OPEN, found by
  plan 65 2026-09-24, a maintainer read, not a helper's.** 23 long-notes blocks could not be matched to
  a finished roadmap entry (list in plan 65 §12). In the testing rows: KB-ROUTER-01 and STREAM-FOLLOW-01
  read Open but say they moved to Done, HUB-EDGE-01 reads Verified for a screen that no longer exists,
  and five more rows carry "owed" in their own status.

**Closed 2026-09-26, docs only, so no Deck check.** By then 26 headings on the long-notes page had no
link from anywhere. Fifteen belong to entries still open, and each now has a link from its roadmap
entry. The other eleven, in ten blocks, belong to entries that have finished; they moved word for word to
[roadmap-details-closed.md](roadmap-details-closed.md), each linked from its finished entry. None was
left without a home. The roadmap's tag list now has `[docs]`.

The test rows, checked against their own notes and evidence, with nothing re-run on the Deck: KB-ROUTER-01
already read Done, and HUB-EDGE-01 had already been re-measured on today's AI models screen, so both
were left alone. STREAM-FOLLOW-01 read Verified; it now reads Partial, since its touch half is still
owed to the maintainer. PERMS-CLEAN-06 read as owed but had passed on the Deck 2026-09-26. Row 09 of
the chip-button checks had its dot pass on the Deck 2026-09-26; its long-label half is still owed.
MODELS-FILTERS-01 pointed at a half that had already passed as MODELS-LIST-CAP-01. PULL-FIRST-TICK-01
now says its other half is a separate roadmap bug. DESTRUCT-ADVICE-01's streaming-off half can no longer
be run, since replies always stream now. CONST-SPOIL-CONSENT-01 read "owed, passed weakly"; it now
reads Open, as it is still owed.

## Moved from the roadmap 2026-09-27 (plan 72)

_Copied line for line from the roadmap, nothing reworded, with the closing note added under each entry._

- ★ `[focus]` **After pressing Stop mid-answer, the ring lands on the Voice input button, one press from
  turning the microphone on** — **OPEN, found on the Deck 2026-09-26, row STOP-PARTIAL-01.**

**Closed 2026-09-27 (plan 72, `66d60b40`).** After Stop the ring now lands on the question box, not the
  microphone. Before the fix: `workshop:test-evidence/plan72-A2-STOP-RING-try1.json` (and try2, try3). Evidence
  `workshop:test-evidence/plan72-F-STOP.json`.

- ★★ `[ollama]` **Stop unloads the answer model on purpose, so the next question starts cold** — **VERIFY,
  fixed 2026-09-26 (`59123c1b`).** Stop now only closes the connection, so the model stays loaded. On the
  Deck's own AI a short watch runs after Stop; the old unload fires only if the AI stays busy for 90 seconds
  with no new question. Picked by a blind model trial (plan 33 § 4b). **Deck check owed:** row
  **STOP-KEEPS-MODEL-01** in [testing.md](../testing.md).

**Closed 2026-09-27 (plan 72, `59123c1b`).** The model was still listed two seconds after Stop, and the next
  answer started warm, with no loading line. Row **STOP-KEEPS-MODEL-01**. Evidence
  `workshop:test-evidence/plan72-F-STOP.json`.

- ★ `[focus]` **D-pad Left on the chat row leaves the plugin for Steam's side rail** — **OPEN, measured
  2026-09-26.** [Detail](../roadmap-details.md#flow-2b-bugs).

**Closed 2026-09-27 (plan 72, `dfd133c9`).** Left now stays in bonsAI from the chat name, the save icon and the
  new-chat spot. Before: `workshop:test-evidence/plan72-A3-LEFT-CHATROW.json`. Evidence
  `workshop:test-evidence/plan72-F-ROW.json`.

- ★★ `[focus]` **Up under an answer skips whole rows of controls** — **OPEN, found by the plan 65 Deck
  check 2026-09-24.** With details open, Up from "Save chat to Desktop" jumps past the chip ladder and
  the tabs row straight to the notes block, 3 of 3 tries. With details closed, Up from there skips the
  choice buttons too. The chip ladder can also shrink small enough to leave its own ring above the
  visible area, with the panel half blank.

**Closed 2026-09-27 (plan 72, `8294e75b`, `29c0b075`, `9feef4e1`).** Up and Down now visit every row in order
  both ways. Replayable walk `workshop:checks/F-UP-WALK.json`. Before: `workshop:test-evidence/plan72-A4-UP-FAMILY-a.json`
  (and b to d). Evidence `workshop:test-evidence/plan72-F-UP.json`.

- ★★ `[focus]` **Up from "Save chat to Desktop" jumps to the top of the turn, skipping the answer** —
  **OPEN, found 2026-09-27 (plan 70, flow L9).** It skips the answer, Show details and the notes block; Down
  from the top reaches them all. Seen again from the question box (flow L10). [Detail](../roadmap-details.md#flow-l10-findings).

**Closed 2026-09-27 (plan 72, `8294e75b`, `29c0b075`, `9feef4e1`).** Closed with the entry above: the same Up
  walk passes through the answer, Show details and the notes block. Evidence
  `workshop:test-evidence/plan72-F-UP.json`.

- ★ `[tabs]` `[layout]` **The dots under the chat name don't line up: the active dot looks a hair above or
  below the rest** — **OPEN, the maintainer's call 2026-09-26: keep the dots, make them line up exactly.**
  Every dot has the same box, so the offset is in the painted pixels (about 1.28 screen pixels per page
  pixel). Measure each dot's lit-pixel centre in full-size screenshots, every state, both screens; also the
  0.2px gap to the chat name. Plan 72 must-fix. Screenshot `workshop:test-evidence/plan64-BYEYE-01-chat-row.png`.

**Closed 2026-09-27 (plan 72, `e3e849bd`).** Every dot and the "+" sit on the same five screen rows, and the
  name's glow ends a clear row above. **Checked on the external monitor only; the Deck's own screen is still
  owed** (see Verify). Evidence `workshop:test-evidence/plan72-F-DOTS-plain.json`,
  `workshop:test-evidence/plan72-F-DOTS-rowlit.json`, `workshop:test-evidence/plan72-F-DOTS-plus.json`.

- ★ `[ui]` **The chat name's scroll doesn't match the chip scroll** — **OPEN, from the maintainer
  2026-09-26.** A long chat name should scroll at the same speed and with the same pauses as a long chip
  label; then slow both slightly so the panel feels less busy. Plan 72 must-fix.

**Closed 2026-09-27 (plan 72, `bdd19507`).** The name and the chips now scroll at the same speed: 21.69 against
  21.67 pixels a second. Evidence `workshop:test-evidence/plan72-F-SCROLL.json`.

- ★ `[layout]` **The preset chip sits too far above the question box** — **OPEN, from the maintainer
  2026-09-26.** The gap between the chip and the question box should equal the gap between the question
  box and the Ask button. Measure both gaps on the Deck first, at every UI size. Plan 72 must-fix.

**Closed 2026-09-27 (plan 72, `0dde6860`).** The two gaps now match: 2.002 against 1.990. Evidence
  `workshop:test-evidence/plan72-F-GAP.json`.

- ★ `[ui]` **The voice mic button's ring is cut off at the panel's right edge** — **OPEN, found by the
  plan 65 Deck check 2026-09-24.**

**Closed 2026-09-27 (plan 72, `810cb160`).** The ring shows on all four sides, checked by eye; the paperclip and
  mode chip too. Evidence `workshop:test-evidence/plan72-F-RING.json`.

- ★ `[ui]` **The "Not helpful" reason chips sit almost one to a row** — **OPEN, from the maintainer
  2026-09-26.** Under "What went wrong?", Bad information, Misidentified game/problem, Unfenced spoiler,
  Too long and Too short mostly each take a whole row. Make the chips tighter and closer together so
  they share rows. Measure each chip's width and padding on the Deck first. Option: shorter labels
  ("Wrong game or topic", "Showed a spoiler"), drawn beside spacing-only for the maintainer to pick. Plan 72.

**Closed 2026-09-27 (plan 72, `83de02ff`, `d66f6f40`, `8a832ccb`).** The chips now fit on two rows with shorter
  words, 28 pixels tall and 6 apart, and the block scrolls above the dock by itself. Evidence
  `workshop:test-evidence/plan72-F-CHIPS.json`.

- ★ `[reply]` **A reply can quote one of its own steering instructions back to the player** — **OPEN,
  the maintainer's call 2026-09-26: soften it.** Not a spoiler leak — the plugin's own prompt deliberately
  tells the model to open Strategy answers this way (`strategy_spoiler_policy.py` ~line 287); it reads like
  machine text. Plan 72 must-fix. Evidence `workshop:test-evidence/plan70-FOLLOWUP-BOSS-01.json`.

**Closed 2026-09-27 (plan 72, `9dd6db16`).** Strategy answers no longer open with the plugin's own instruction
  wording. Evidence `workshop:test-evidence/plan72-F-STRAT.json`.

- ★ `[focus]` **After pressing "Apply UI scale" on the Settings tab, nothing holds the D-pad ring** — **OPEN,
  found on the Deck 2026-09-23.** The button takes the press, but nothing after it takes the ring: the next
  press only brings the ring back into view rather than moving anywhere, so a shoulder press right after does
  not switch tabs the way it should. Evidence `workshop:test-evidence/plan64-UI-SIZE-01.json`.

**Closed 2026-09-27 (plan 72, `12227980`).** Closed by hiding the UI scale section unless the Developer tab is
  on. **The maintainer ruled 2026-09-27 that hiding counts as the fix.** Evidence
  `workshop:test-evidence/plan72-A6-APPLY-UI-SCALE.json` (the old fault).

- ★ `[chips]` **A typed command shows up later as a suggestion chip** — **OPEN, found 2026-09-26 (plan 70,
  flow L6).** Typing `bonsai:vac-check` earlier in the session, the same text later rotated through the
  suggestion chips like an ordinary question. [Detail](../roadmap-details.md#flow-l6-findings).

**Closed 2026-09-27 (plan 72, `7ea4f378`, `7b8b5139`).** Typed commands no longer come back as chips. The
  maintainer kept the ban lookup; its chip now reads "Check Steam players for bans". Evidence
  `workshop:test-evidence/plan72-F-HIDDEN.json` (no "bonsai:" chip seen) and unit tests.

- ★★ `[reply]` **The live thinking line shows the model's own rule checklist while it works** — **VERIFY, fixed 2026-09-27 (plan 72, `d44b6e78`, `a7b43276`).** Noise to a person, and Deck time for no benefit
  they see. Seen twice more the same night, same family.
  [Detail](roadmap-details-closed.md#the-live-thinking-line-shows-the-models-own-rule-checklist).
  The first Deck look held the targeted rules, `workshop:test-evidence/plan72-F-THINK.json`; the leftovers were fixed after. Deck check owed: row **F3-THINK**.

**Closed 2026-09-27 (plan 72, `d44b6e78`, `a7b43276`, `279e415e`).** The live line now shows only the model's own step
  titles (the maintainer's option B); no rule checklist and nothing else in 387 reads. Evidence
  `workshop:test-evidence/plan72-F6-STEPS.json`.

- ★ `[tabs]` **The dots under the chat name line up, on the Deck's own screen** — **VERIFY, fixed 2026-09-27 (plan 72,
  `e3e849bd`).** Passed on the external monitor (`workshop:test-evidence/plan72-F-DOTS-plain.json`); the Deck's own screen still owed.

**Closed 2026-09-27 (plan 72, `e3e849bd`).** On the Deck's own screen too, every dot sits within 0.01 pixels of
  the others and the "+" within 0.07. Evidence `workshop:test-evidence/plan72-F5-DOTS-rowlit-deckscreen.json` (and the plain,
  plus and writing files beside it).

- ★ `[KB]` **A game's own Deck tip is labelled "shared" in Show details and the notes block** — **VERIFY, fixed 2026-09-27 (plan 72, `67216a4d`, `2aeb331c`).** It should say it is that game's own tip. [Detail](../roadmap-details.md#flow-l7-findings).
  The credit and the notes card were right on the Deck, `workshop:test-evidence/plan72-F-TIP.json`; the Source line was fixed after. Deck check owed: row **F3-TIP**.

**Closed 2026-09-27 (plan 72, `67216a4d`, `2aeb331c`).** The Source line now says it is the game's own tip too.
  Evidence `workshop:test-evidence/plan72-F4-TIP.json`.

- ★ `[chips]` **The suggestion chips keep rotating and animating while a question is being answered** —
  **VERIFY, fixed 2026-09-27 (plan 72, `8e438f74`).** [Detail](../roadmap-details.md#flow-l10-findings).
  The chips now hold still while an answer is written. Deck check owed: row **F3-HOLD**. The chips resting after
  a minute idle is by design (since April); the maintainer's call is pending.

**Closed 2026-09-27 (plan 72, `8e438f74`, `db701304`).** The chips hold still while an answer is written. The
  maintainer's call on the one-minute rest: keep rotating; they now change 5 to 6 times a minute for five minutes.
  Evidence `workshop:test-evidence/plan72-F3-HOLD.json`, `workshop:test-evidence/plan72-F6-ROTATE.json`.

- ★ `[chips]` **The "Enable local knowledge base" chip showed while the knowledge base was on** — **OPEN,
  seen once 2026-09-26 (plan 70, flow L7).** [Detail](../roadmap-details.md#flow-l7-findings).

**Closed 2026-09-27 (plan 72, `c7a09f81`, `a710d8ff`).** Never offered in 90 reads with the knowledge base on.
  Evidence `workshop:test-evidence/plan72-F5-KBCHIP.json`.

- ★ `[chips]` `[KB]` **Two more small gaps, found 2026-09-26 (plan 70, flow R):** a rotating suggestion
  chip can take a press meant for a different chip, since it keeps rotating on its own timer; the
  plugin's own log says nothing about which notes or tips a question chose, which makes a routing
  problem hard to diagnose from the log alone. [Detail](../roadmap-details.md#library-format-bump-and-per-game-deck-tips).

**Closed 2026-09-27 (plan 72, `499f3a55`), the chip half only.** A chip now holds still while the ring is on it,
  so a press lands on the chip you meant; free play's "a chip changed under the ring" is the same fix. Evidence
  `workshop:test-evidence/plan72-F4-RINGHOLD.json`. The log half stays open on the roadmap.

- ★ `[focus]` **In Show details' Session tab, Down from the last chip of the chip ladder does not move the
  ring** — **OPEN, found 2026-09-26 (plan 70, flow L6).** Up still steps back through the chips normally,
  then leaves. [Detail](../roadmap-details.md#flow-l6-findings).

**Closed 2026-09-27 (plan 72, `af05d456`, `4c0605c2`).** Down leaves the ladder every time, 81 of 81. Replayable
  walk `workshop:checks/F4-LADDER-EXIT.json`. Evidence `workshop:test-evidence/plan72-F4-LADDER.json`. The empty-tab exit (`84049cfa`)
  is unit-tested only, **still owed** on the Deck (row **F4-EMPTY**): no such chat to try it on, `workshop:test-evidence/plan72-F4-EMPTY.json`.

- ★ `[focus]` `[layout]` **Show details' chip ladder hides under the question box** — **OPEN, found on the
  Deck 2026-09-23.** Walking Down through the ladder, the ringed chip read 33% to 67% visible at several
  steps, covered by the question box or by the chip row itself; a person can only reach the row of chips by
  stepping through all six or seven of them rather than landing straight on one that is fully in view. The
  maintainer's proposed cure is the new Features entry **"While reading an answer, the Show details line
  takes the suggestion chip's place above the question box"**, above. Evidence
  `workshop:test-evidence/plan64-DETAILS-LADDER-01-try2.json`.

**Closed 2026-09-27 (plan 72, `af05d456`, `4c0605c2`).** Closed with the Session-tab entry above: the same walk
  keeps each lit chip in view. Evidence `workshop:test-evidence/plan72-F4-LADDER.json`.

- ★ `[layout]` **The question bubble has too much empty space on the left, and uneven line edges** —
  **VERIFY, built 2026-09-27 (plan 72, `59574cfe`, `86c7361a`).** Right-aligned text leaves every line's left edge ragged, and a
  wrapped question stretches the bubble to its widest. **The maintainer picked option D 2026-09-26:** keep
  right-aligned text, split it into lines of about equal length, shrink the bubble to its longest line, 3px
  from Retry. [Drawing](https://claude.ai/artifact/6TGmioi2KdtWM8yKC4cYkF). Plan 72 must-fix.
  The first Deck look failed the line balance, `workshop:test-evidence/plan72-F-BUBBLE.json`; the fix now balances by measuring. Deck check owed: row **F3-BUBBLE**.

**Closed 2026-09-27 (plan 72, `59574cfe`, `86c7361a`), accepted.** The lines now balance (164.6, 170.7 and 189.0
  pixels) and the bubble hugs its longest line. It sits 4.41 pixels from Retry, not 3; the maintainer: "it is five,
  leave it". Evidence `workshop:test-evidence/plan72-F3-BUBBLE.json`.

- ★ `[tabs]` **The dots under the chat name re-sort newest first when an answer lands** — **OPEN, by design; the maintainer is
  choosing between three drawn options, 2026-09-27 (plan 72).** [Drawing](https://claude.ai/artifact/8JNrfSqrRMhJKCvGSfBzLY).

**Closed 2026-09-27, by design.** The maintainer chose option A: keep the order, and move the dots at once.
  [Drawing](https://claude.ai/artifact/8JNrfSqrRMhJKCvGSfBzLY). Not a bug.

## Moved from the roadmap 2026-09-28 (release clean-up, first pass)

_Copied line for line from the roadmap, nothing reworded apart from link paths, with the closing note added under each entry._

- ★ `[ollama]` **Remove greys out once a model has answered a question, until the plugin reloads** —
  **VERIFY, fixed 2026-09-26 (plan 70, helper I).** Deck check owed: row **PRELOAD-RM-01** in
  [testing.md](../testing.md). [Detail](../roadmap-details.md#remove-greys-out-once-a-model-has-answered-a-question-until-the-plugin-reloads).

**Closed 2026-09-28 (release clean-up, `0eedab85`).** Passed on the Deck 2026-09-26, row **PRELOAD-RM-01**.
  Evidence `workshop:test-evidence/plan70-PRELOAD-RM-01.json`.

- ★ `[ollama]` **The plugin log writes one false "non-loopback" connection failure right at start-up** —
  **VERIFY, fixed 2026-09-26 (plan 70, helper I).** Deck check owed: row **OLLAMA-TAB-AFTER-RELOAD-02** in
  [testing.md](../testing.md). [Detail](../roadmap-details.md#the-plugin-log-writes-one-false-non-loopback-connection-failure-right-at-start-up).

**Closed 2026-09-28 (release clean-up, `6864e5e2`).** Passed on the Deck, row **OLLAMA-TAB-AFTER-RELOAD-02**.
  Evidence `workshop:test-evidence/plan70-OLLAMA-TAB-AFTER-RELOAD-02.json`.

- ★★★ `[reply]` **The suggestion menu under an answer can name a protected boss in plain view** —
  **VERIFY, fixed 2026-09-26 (helper A, `7c93d5e8`).** A third leak in the same family as the two above.
  **Deck re-check owed:** row **NO-CLOSE-MATCH-HK-02** re-check.
  [Detail](../roadmap-details.md#spoiler-leak-family).

**Closed 2026-09-28 (release clean-up, `7c93d5e8`, `cb708b37`).** Passed on the Deck, row **NO-CLOSE-MATCH-HK-02**
  re-check. Evidence `workshop:test-evidence/plan70-NO-CLOSE-MATCH-HK-02-try2.json`.

- ★★ `[KB]` **The spoiler-risk band reads "med" on every answer, and the named entity can be the wrong
  thing** — **VERIFY, both gaps closed 2026-09-26 (helper M, `679452e5`, `7b2bc753`).** A game's own name
  is now cut from the question before matching; a routed-to-tips turn now reads as troubleshooting even
  off the word list. Deck re-check owed. [Detail](../roadmap-details.md#spoiler-risk-band-fixes).

**Closed 2026-09-28 (release clean-up, `804bd004`, `f14de761`, `679452e5`, `7b2bc753`).** Passed on the Deck
  2026-09-26 on build `8c4e0e4f`, which contains the fixes. Row **SPOILER-RISK-CHIP-01**. Evidence
  `workshop:test-evidence/plan70-L3-3-NAMED-ENTITY.json`, `workshop:test-evidence/plan70-L3-3-SPOILER-BAND.json`.

- ★ `[focus]` **The Session tab's Clear did nothing when pressed, on one chat** — **OPEN, found by the
  maintainer by hand on the Deck 2026-09-23 (build `a224fb6`), after the Deck work ended.** The maintainer
  does not remember whether they pressed A or tapped the touchscreen, and thinks it may be because that
  chat had only one turn. **Reproduction plan, to try all four combinations:** on a one-turn chat's Session
  tab, press Clear with A, and separately by tap; try each once right after opening the Clear confirm box,
  and again after switching to that chat from another one. Needs a Deck walk with the focus recorder before
  any fix — the session thinks this is the same family as the tab-bar ghost below. **Retired 2026-09-25
  (plan 68):** the Clear button this reproduction plan presses is gone, replaced by "Sum up this chat," so
  this exact repro can no longer be run. The button was replaced, not fixed.

**Retired, not fixed, 2026-09-28.** The Clear button was replaced by "Sum up this chat" on 2026-09-25
  (`35224450`, plan 68), so there is nothing left to reproduce.

- ★ `[focus]` **The Session tab's Clear box opens with the ring on Clear, and cancelling it throws the ring
  out of the panel** — **VERIFY, fixed in `e163d8c`.** The confirm box used to open with the ring on the
  destructive Clear button rather than Cancel, and cancelling threw the ring out to the tab bar with the
  whole details panel closed. **Could not run on the Deck 2026-09-23:** Claude Code's own permission check
  refused the walk to the Clear button before any press was sent, so nothing was tried (0 "clear" lines in
  the log — confirms nothing was cleared either). Evidence
  `workshop:test-evidence/plan64-SESSION-CLEAR-BOX-01.json`. **Checked by hand by the maintainer on the Deck
  2026-09-23 (build `a224fb6`), after the Deck work ended: the "where you land" half still fails.** After
  Clear then Cancel, the plugin came back "not in the same spot, back at the top," instead of staying on the
  Session tab with the ring on Clear. Whether the box itself still opens on Cancel rather than Clear is
  unconfirmed either way. Not fixed for this half yet. **Retired 2026-09-25 (plan 68):** the Clear button
  itself is gone, replaced by "Sum up this chat," so this box and its "where you land" bug can no longer be
  reproduced as written. The button was replaced, not fixed.

**Retired, not fixed, 2026-09-28.** The Clear button was replaced by "Sum up this chat" on 2026-09-25
  (`35224450`, plan 68), so this box no longer exists.

- ★★★ `[KB]` **Searching the notes by meaning costs about a second, every time, on the Deck** — **ACCEPTED
  2026-09-06.** Repeated on the Deck: 1.10, 1.23 and 1.19 seconds across three questions in a row, the same
  band as first measured — the maintainer said that is fine next to an answer that then takes tens of
  seconds to write. **The cause is now measured:** the two models pushing each other out of memory, which
  reads as cheap to fix; the acceptance stands until the maintainer says otherwise. (D84) [Detail](../roadmap-details.md#searching-the-notes-by-meaning-costs-about-a-second-every-time-on-the-deck) · [Cause](../roadmap-details.md#every-question-waits-about-a-second-while-the-note-search-loads).

**Retired, not fixed, 2026-09-28.** Its cause, the two models pushing each other out of memory, is fixed and
  already in Done (`409de9f6`, passed 2026-09-26; see [roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md)). The one open
  fact, a single 1,070 ms reading with a game running on 2026-09-23, stays on the roadmap as its own one-line entry.

## Moved from the roadmap 2026-09-28 (plan 74, release wave two)

_Copied line for line from the roadmap, nothing reworded apart from link paths, with the closing note added under each entry._

- ★ `[reply]` **With thinking off, the waiting spinner can keep spinning through the whole answer** —
  **OPEN, found 2026-09-27 (plan 70, helper S).** Held still while a game runs. [Detail](../roadmap-details.md#flow-l10-findings).

**Closed 2026-09-28 (plan 74, `2b8eac0f`).** Once the answer starts, the spinner stops. Row **P74-THINK-OFF-SPINNER**. Evidence `workshop:test-evidence/plan74-P74-THINK-OFF-SPINNER.json`.

- ★ `[chat]` **A dismissed troubleshooting hint comes back once Quick Access is closed and reopened, and
  the ban-lookup row can follow it into a different chat** — **OPEN, found 2026-09-26 (plan 70, flow
  L6).** [Detail](../roadmap-details.md#l3-and-2d-findings).

**Closed 2026-09-28 (plan 74, `0486419c`, `9c56344c`).** A dismissed hint stays gone after Quick Access is closed and reopened, and the ban-lookup row stays in its own chat. Rows **P74-HINT-DISMISS**, **P74-LOCAL-CMD-CHAT**. Evidence `workshop:test-evidence/plan74-P74-HINT-DISMISS.json`, `workshop:test-evidence/plan74-P74-LOCAL-CMD-CHAT.json`.

- ★ `[chat]` **The Session tab says "nothing to sum up yet" while the answer and the card say the chat summed itself up**
  — **OPEN, found 2026-09-27 (plan 72).** Evidence `workshop:test-evidence/plan72-F6-SUMUP.json`.

**Closed 2026-09-28 (plan 74, `529b409e`).** The Session tab now agrees the chat summed itself up. Row **P74-SUMUP-REASON**. Evidence `workshop:test-evidence/plan74-P74-SUMUP-REASON.json`.

- ★ `[ollama]` **The meaning-search hint does not appear until the Ollama tab is reopened** — **OPEN, found
  2026-09-27 (plan 70, flow L10).** After removing the model with the tab open. [Detail](../roadmap-details.md#flow-l10-findings).

**Closed 2026-09-28 (plan 74, `b00abb45`).** The hint showed at most 40.3 seconds after the model was removed, with no press. Row **P74-NOMIC-HINT**. Evidence `workshop:test-evidence/plan74-P74-NOMIC-HINT.json`.

- ★ `[layout]` **The panel-height check rewrites a style value that has not changed** — **OPEN, found
  2026-09-27 (plan 70, helper S).** May be behind the "ResizeObserver loop" errors, unproven.
  [Detail](../roadmap-details.md#flow-l10-findings).

**Closed 2026-09-28 (plan 74, `323903ea`).** Nothing to see on screen, so no Deck check applies. Unit test `src/utils/tabBodyViewport.test.ts`.

- ★ `[layout]` **The decode chip's typing caret is pale, not the accent green** — **OPEN, FAILED
  2026-09-26.** Row **PRESET-STREAM-ANIM-01**. [Detail](../roadmap-details.md#flow-2b-bugs).

**Closed 2026-09-28 (plan 74, `13ad6566`).** The typing mark now takes the chosen character's colour: all 37 readings on the Deck, letters unchanged. With no character it is the default green; that half is unit-tested, not read on the Deck. Rows **P74-CARET-COLOUR**, **PRESET-STREAM-ANIM-01** (its caret box). Evidence `workshop:test-evidence/plan74-P74-CARET-COLOUR.json`.

- ★ `[layout]` **After Stop or Helpful, Read aloud sits alone above a blank gap** — **OPEN, found 2026-09-27 (plan 72,
  free play).** Evidence `workshop:test-evidence/plan72-Z-FREEPLAY.json`.

**Closed 2026-09-28 (plan 74, `9158047d`, `fb68ef3c`).** No blank gap after Stop or after Helpful. Rows **P74-EMPTY-STOP**, **P74-HELPFUL-ROW-LOOK**. Evidence `workshop:test-evidence/plan74-P74-EMPTY-STOP.json`, `workshop:test-evidence/plan74-P74-HELPFUL-ROW-LOOK.json`.

- ★ `[ui]` **Settings' "Clear cache…" sits 16 pixels left of the other buttons, and About's support button is 192 pixels
  tall to press** — **OPEN, found 2026-09-27 (plan 72, free play).** Evidence `workshop:test-evidence/plan72-Z-FREEPLAY.json`.

**Closed 2026-09-28 (plan 74, `64c49e00`, `d39de9d1`).** Clear cache lines up with the other buttons (row **P74-CLEAR-CACHE-ROW**, passed). About's support button is now sized like the other three link buttons: the evidence file says unclear only because the row asked for 42 pixels and all four measure 41.3; the session ruled that a pass, since matching the others is what the bug asked (row **P74-ABOUT-SUPPORT**). Evidence `workshop:test-evidence/plan74-P74-CLEAR-CACHE-ROW.json`, `workshop:test-evidence/plan74-P74-ABOUT-SUPPORT.json`.

- ★ `[KB]` **"Not in my notes" can show on a covered game although its notes were never searched** —
  **OPEN, found 2026-09-27 (plan 70, helper Q), optional.** When a tip was found but cut for lack of room, in
  Strategy or Expert. [Detail](../roadmap-details.md#flow-l10-findings).

**Closed 2026-09-28 (plan 74, `c95443ae`).** Unit tests `tests/test_kb_not_in_notes_notice.py`, `tests/test_kb_not_in_notes_wiring.py`. A note cut for room has never been reproduced on the Deck (three tries in plan 64), so no Deck check applies.

- ★ `[KB]` **The plugin's own log says nothing about which notes or tips a question chose** — **OPEN, found
  2026-09-26 (plan 70, flow R).** That makes a routing problem hard to diagnose from the log alone. (Its twin, a
  rotating chip taking a press meant for another, closed 2026-09-27.) [Detail](../roadmap-details.md#library-format-bump-and-per-game-deck-tips).

**Closed 2026-09-28 (plan 74, `5443c402`).** The log now writes one line per question, for game notes and for tips alike, with no question words. The evidence file says unclear only because the row asked the log's note titles to match the notes block, and the block shows only the notes the answer used while the log names every note sent to the AI (3 against 1); the session ruled it a pass. Row **P74-KB-LOG-LINE**. Evidence `workshop:test-evidence/plan74-P74-KB-LOG-LINE.json`.

- ★ `[ollama]` **"Reset to defaults" in the try-order picker saves an explicit list where there used to be
  none** — **OPEN, found 2026-09-26.** The setting started out empty; Reset to defaults, then Done, now
  writes an explicit list instead. Same order shown, a paper difference today. Evidence
  `workshop:test-evidence/plan70-ROUTING-01-02.json`.

**Closed 2026-09-28 (plan 74, `83019886`).** Row **P74-TRYORDER-RESET**. Evidence `workshop:test-evidence/plan74-P74-TRYORDER-RESET.json`.

- ★ `[focus]` **B on the notes block sends the ring to the tab bar and leaves Show details open** —
  **OPEN, found 2026-09-26 (plan 70, flow L6).** [Detail](../roadmap-details.md#flow-l6-findings).

**Closed 2026-09-28 (plan 74, `2502f10e`).** B now closes Show details and keeps the ring in the answer. Row **P74-B-CLOSES-DETAILS**. Evidence `workshop:test-evidence/plan74-P74-B-CLOSES-DETAILS.json`.

- ★★ `[focus]` **Three D-pad slips seen in the plan 68 Deck pass, may predate it** — **PARTIAL, found
  2026-09-25.** With older turns open: Up from the chip row skips the newest answer and lands on an older
  answer's Show details; B on "Hide details" moves the ring to the tab strip and leaves the details open;
  Up from a chat's first question skips the chat row and lands on the tab strip.
  **2026-09-27 (plan 72, `8294e75b`, `29c0b075`, `9feef4e1`):** the two Up slips passed in the new Up walk, `workshop:test-evidence/plan72-F-UP.json`. The B-on-"Hide details" slip is still owed.

**Closed 2026-09-28 (plan 74, `2502f10e`).** Its last open part, B on "Hide details", is fixed by the same commit as the notes-block entry above and passed in the same check. Rows **P74-B-CLOSES-DETAILS**, **PLAN72-F-UP** (the B half). Evidence `workshop:test-evidence/plan74-P74-B-CLOSES-DETAILS.json`.

- ★ `[focus]` **Two older boxes open with the ring on their action button, not the safe choice** — **OPEN, found 2026-09-27
  (plan 72).** "Enable Tier 2 before pulling?" and the library's "Choose download location"; the download notice follows both.

**Closed 2026-09-28 (plan 74, `d7ead6b1`).** Both boxes now open on the safe choice. Rows **P74-SAFE-FIRST-TIER2**, **P74-SAFE-FIRST-PICKER**. Evidence `workshop:test-evidence/plan74-P74-SAFE-FIRST-TIER2.json`, `workshop:test-evidence/plan74-P74-SAFE-FIRST-PICKER.json`.

- ★ `[focus]` **After the "Update Ollama and models?" box closes with B, the ring goes to the Ollama tab bar** — **OPEN,
  found 2026-09-27 (plan 72).** Evidence `workshop:test-evidence/plan72-F-DL.json`. The button now opens the download
  notice first (`eb4f4d16`), and the ring still lands on the Ollama tab bar once that box closes
  (`workshop:test-evidence/plan72-F3-DL.json`).

**Closed 2026-09-28 (plan 74, `cb48f031`).** The ring goes back to its button. Row **P74-UPDATE-BOX-RING**. Evidence `workshop:test-evidence/plan74-P74-UPDATE-BOX-RING.json`; replayable walk `workshop:checks/plan74-P74-UPDATE-BOX-RING.json`.

- ★ `[focus]` **Up from Ask lands on the mic one time and on the paperclip another** — **OPEN, found 2026-09-27 (plan 72).**

**Closed 2026-09-28 (plan 74, `29788626`).** Up from Ask always goes to the question box. Row **P74-ASK-UP**. Evidence `workshop:test-evidence/plan74-P74-ASK-UP.json`; replayable walk `workshop:checks/plan74-P74-ASK-UP.json`.

- ★ `[focus]` **A straight Down lands on Read aloud, not Helpful; Up from Helpful lands on choice A, skipping B** —
  **OPEN, found 2026-09-27 (plan 72, free play).** Evidence `workshop:test-evidence/plan72-Z-FREEPLAY.json`.

**Closed 2026-09-28 (plan 74, `05fa15f4`).** Its file says unclear only because the planned route (Right to Read aloud from choice B) could not be pressed. By a corrected route every pass condition held: Down visits A, B, then Helpful; Up from Helpful lands on B; nothing else moved. The session ruled it a pass. Row **P74-HELPFUL-DOWN-UP**. Evidence `workshop:test-evidence/plan74-P74-HELPFUL-DOWN-UP.json`.

- ★ `[focus]` `[layout]` **Entering the Show details chip ladder at its first chip leaves the chip row and
  its "Chip 1 of 7" counter above the visible area** — **VERIFY, fixed in `4c0605c2`** (unit test
  `src/components/ContextChipLadder.reveal.test.tsx`). Passed on the Session tab on the external monitor
  (`workshop:test-evidence/plan72-F4-LADDER.json`). **Still owed:** the original setup — the Deck's own screen, the
  "This answer" tab: re-run row **DETAILS-LADDER-01** (first measured in `workshop:test-evidence/plan64-DETAILS-LADDER-01.json`).

**Closed 2026-09-28 (plan 74 Deck pass, fixed earlier in `4c0605c2`).** Passed on the Deck's own screen, the "This answer" tab: the chip row and its counter were fully in view at chips 1, 5 and 7. Row **DETAILS-LADDER-01**. Evidence `workshop:test-evidence/plan74-DETAILS-LADDER-01.json`.

- ★★ `[KB]` **The "no close match" line reads wrong next to a note the reply used** — **PARTIAL, fixed
  2026-09-26 (`58f60c0a`, wired into answers `e4c24bdd`).** On the Deck 2026-09-26 a Hollow Knight answer built on the
  Soul Master note showed no line — the fix working (`workshop:test-evidence/plan70-NO-CLOSE-MATCH-HK-02.json`); it was
  logged a fail only because a control question sat on the cut-off (0.6508 against 0.65). **Still owed:** row
  **KB-NOCLOSE-TEXT-01** as written, and its Half-Life 2 half. [Detail](../roadmap-details.md#the-no-close-match-line-reads-wrong-next-to-a-note-the-reply-used).

**Closed 2026-09-28 (plan 74 Deck pass, fixed earlier in `58f60c0a`, `e4c24bdd`).** The Half-Life 2 half passed: a Ravenholm question built on the Ravenholm note showed no line. Row **KB-NOCLOSE-TEXT-01**. Evidence `workshop:test-evidence/plan74-KB-NOCLOSE-TEXT-01.json`.

- ★★ `[platform]` **The commit hook rebuilds the shared checkout, not the copy it runs in** — **OPEN,
  found by plan 65 2026-09-24 (another session was already looking at it).** Its path is set to the
  shared checkout, so a copy's own generated files go stale and its full checks fail one step.
  Workaround: commit with `git -c core.hooksPath=.githooks commit`. **Cause:** the shared setting points
  hooks at the main checkout's path, where setup uses a relative one; a separate cloud session ("Fix
  pre-commit hook analyzing wrong worktree") is working on it.

**Closed 2026-09-28 (plan 74).** Tested by the session on the PC, no Deck needed: the hook now rebuilds the copy it runs in, so the workaround is no longer needed. Evidence `workshop:test-evidence/plan74-HOOK-IN-COPY.json`.

- ★★ `[focus]` **Reaching a spoiler cover by Up lands the ring beside it, and A does nothing** — **PARTIAL,
  found 2026-09-27 (plan 70, flow L9).** Coming Down onto the cover works. [Detail](../roadmap-details.md#flow-l10-findings).
  **2026-09-28 (plan 74, `7543270f`):** the last cover in an answer is fixed: Up lands on it and A opens it. A cover at
  the very top of the answer still fails: Up lands on the whole first section and A does nothing
  (`workshop:test-evidence/plan74-P74-COVER-UP.json`, FAIL). A second round is in progress (plan 74).

**Closed 2026-09-28 (plan 74, `7543270f`, `cb88c012`).** Up now lands on every hidden cover, the first one included, and A opens it. Round one fixed the last cover (`workshop:test-evidence/plan74-P74-COVER-UP.json`); round two fixed a cover at the top of the answer: on the Deck Up landed on the first cover itself, fully on screen, and A opened it (`workshop:test-evidence/plan74-P74-COVER-UP-r2.json`). Its last step, Up from the first cover leaving the answer for "Show reasoning", held on a slightly different answer shape, because the same tall shape did not come up again in three more questions. Row **P74-COVER-UP**.

## Moved from the roadmap 2026-09-28 (plan 75, the Sonnet 5.5 trial)

_Copied line for line from the roadmap, nothing reworded, with the closing note added under each entry._

- ★ `[ollama]` **The try-order picker lists the note-search model as a choice** — **OPEN, found 2026-09-28 (plan 74).**
  It shows as "Tier blocked" and can be moved to the top of the answer order. Evidence
  `workshop:test-evidence/plan74-P74-TRYORDER-RESET.json`.

**Closed 2026-09-28 (plan 75, `a877a321`, `2cd68796`).** The picker lists only models that can answer, before and after Reset, and an older saved order with the note-search model first is cleaned on Done. Rows **T75-LAND-L1-PICKER-ANSWER-MODELS**, **T75-LAND-L2-OLD-ORDER-CLEANED**. Evidence `workshop:test-evidence/t75-land-L1-PICKER-ANSWER-MODELS.json`, `workshop:test-evidence/t75-land-L2-OLD-ORDER-CLEANED.json`.

- ★★ `[voice]` **Two things wanting the voice server at once would cut the first one off mid-sentence** — **OPEN,
  found while explaining the code 2026-09-14.** The speech-to-text server is shared, and it is started for one particular
  speech model. If a second caller asks for it with a different model, it restarts to suit the second, and the first is
  never told — it simply finds the server gone. Only one thing uses it today, so nothing is broken now. It becomes real
  the moment a second listener is added, a wake word for example.

**Closed 2026-09-28 (plan 75, `8ec3426a`, `54643d2f`), by unit test.** Nothing a person can do today reaches the two-caller case, since the mic is the only caller, so this rests on the unit tests in `tests/test_voice_whisper_daemon.py`. The mic's own check passed on the Deck: it starts the speech server while recording and stops it within half a second. Row **T75-LAND-L3-MIC-STARTS-AND-STOPS**. Evidence `workshop:test-evidence/t75-land-L3-MIC-STARTS-AND-STOPS.json`.

## Moved from the roadmap 2026-09-28 (plan 76, docs sweep 1)

_Copied line for line from the roadmap, nothing reworded, with the closing note added under each entry._

- ★ `[reply]` **Copy joined two paragraphs into one** — **OPEN, found 2026-09-27 (plan 72, free play).** Evidence
  `workshop:test-evidence/plan72-Z-FREEPLAY.json`.

**Closed 2026-09-28 (plan 74 lane 2, `ad3825dd`).** Copy now keeps the paragraph breaks the screen shows. Plan 74's results say Copy needs no Deck check; it rests on the unit tests in that commit.

- ★ `[docs]` **The design notes should say the decode chip's typing mark uses the toned accent colour** — **OPEN, found
  2026-09-28 (plan 74, lane 4's note).** One line in `docs/design-tokens.md`.

**Closed 2026-09-28.** One line added to `docs/design-tokens.md`, under the `--bonsai-ui-accent-toned` row. Docs only, so no Deck check applies.


## Moved from the roadmap 2026-09-28 (plan 76, docs sweep 2)

_Copied line for line from the roadmap, nothing reworded, with the closing note added under each entry._

- ★ `[ollama]` **A model pulled from the first-tick download picker never joins the saved try order** —
  **VERIFY, fixed 2026-09-27 (plan 72, `409cd3aa`).** Ticking the first tickable model in a fresh download picker now correctly
  only queues it instead of starting the download right away (fixed, see Done); once it finishes downloading,
  though, it did not join the saved order used to pick which model answers a question. That half is now
  fixed in the back end.
  Deck check owed: row **PULL-TRY-ORDER-01** (save a try order, download from the picker, close the menu; the model is last).

**Closed 2026-09-28 (plan 76), passed on the Deck by the session's ruling.** With the panel closed, the picture-model order took the new download (qwen2.5vl:3b) last, nothing lost or doubled, and the file was unchanged after reopening. The answering-model list could not be tried: this Deck has one answering model, so no saved order could be made from the picker; it goes through the same step. Evidence `workshop:test-evidence/plan76-PULL-TRY-ORDER-01.json`. A removed model's name staying in the saved order is a new roadmap bug.

- ★ `[ui]` **Hidden for 0.6.0: six "[beta]" chips, "Open Steam Input config", the quick-launch chip and its setup
  commands, Find LAN and its chips, and the UI scale section** — **VERIFY, landed 2026-09-27 (plan 72, `169edb07`, `12227980`,
  `4dc2fbdc`, `8b27e38e`), the maintainer's calls in plan 71 § 6 item 1.** Find LAN is gone, `workshop:test-evidence/plan72-F-HIDDEN.json`; UI scale
  still shows there only because that Deck has the Developer tab on. Deck check owed: each item with the Developer tab off.
  **2026-09-27:** the Steam ban lookup's key box stays on the Developer tab for now, the maintainer's call.

**Closed 2026-09-28 (plan 76), passed on the Deck (row PLAN72-F-HIDDEN).** With the Developer tab off: Settings opens on Screenshot quality with no UI scale controls; both shortcut-setup commands (and the slash form) answer "That command isn't available in this version." with no button; a 6-minute chip watch (1,204 reads, 23 labels) showed none of the ten hidden chips; with the tab back on, the command gives full steps. Find LAN's half rests on its unit test. Evidence `workshop:test-evidence/plan76-PLAN72-F-HIDDEN.json`.

## Moved from the roadmap 2026-09-28 (plan 76, docs sweep 3)

- ★ `[KB]` **The wiki reader cannot read Palworld's own wiki** — **DONE 2026-09-28 (plan 76 lane 5, `22f31ee4`).** `scripts/fetch_wiki_live_pages.py`'s page-render call was refused (HTTP 403) by Palworld's wiki, worked around by hand on 2026-09-26. A refused render call (401 or 403) now falls back to the ordinary page of the same revision, keeping only the article box, and prints a "[fallback]" line; a page with no article box is read whole; other errors are retried as before. PC tool, no Deck check. One real fetch of the Pal Sphere page came back clean (evidence: the message of commit `22f31ee4`).

## Moved from the roadmap 2026-09-28 (plan 76, docs sweep 4, Deck block 2a)

_Copied line for line from the roadmap's Verify entries, with the closing note added at the end of each._

- ★ `[chat]` **After the Steam ban lookup replies, the "New chat" spot shows that command's permission row** — **VERIFY, fixed
  2026-09-28 (plan 76 lane 4, `7c9006cc`).** The new-chat spot no longer shows the last reply's permission row. Was found
  2026-09-28 (plan 74), `workshop:test-evidence/plan74-P74-LOCAL-CMD-CHAT.json` (notes). Deck check owed: row **P76-NEWCHAT-NO-PERM-ROW**.

**Closed 2026-09-28 (plan 76), passed on the Deck (row P76-NEWCHAT-NO-PERM-ROW, build `c71f1d8b`).** With the ban lookup off, a reply in "wheatley fight" showed its permission row; on the "New chat" spot there was no "Open Permissions" row and no slow-answer line, and the chat itself still showed its reply when the ring came back. Evidence `workshop:test-evidence/plan76-P76-NEWCHAT-NO-PERM-ROW.json`.

- ★ `[reply]` **Older answers lose their "Was this helpful?" row after switching chats, leaving just the speaker icon** —
  **VERIFY, fixed 2026-09-28 (plan 76 lane 4, `e5d1ceb9`).** Switching chats now keeps the newest answer's Helpful row. Seen
  three times (2026-09-26); closing and reopening the panel was fixed earlier (row **F3-KEEP**, passed).
  Deck check owed: row **P76-HELPFUL-AFTER-SWITCH**. This is a known issue in the 0.6.0 release notes (plan 72 § 8); that line
  comes off only once this Deck row passes. [Detail](../roadmap-details.md#l3-and-2d-findings).

**Closed 2026-09-28 (plan 76), passed on the Deck (row P76-HELPFUL-AFTER-SWITCH, build `c71f1d8b`).** After RB and LB the chat kept "What went wrong?" with its five chips; the newest answer was drawn once; Show details listed the same 15 lines as before; another chat's newest answer showed live Helpful and "Not really"; the same after closing and reopening Quick Access. **For the maintainer's eye:** the rated thumbs carry the disabled state but are not visibly dimmer (opacity 1). Evidence `workshop:test-evidence/plan76-P76-HELPFUL-AFTER-SWITCH.json`. Its 0.6.0 known-issue line was taken out of plan 72 § 8.

- ★ `[ui]` **Two small leftovers from plan 74, now fixed** — **VERIFY, fixed 2026-09-28 (plan 76 lane 4).** The "Request
  cancelled." bubble no longer has a Copy button (`0b2d2f9b`; Deck check owed: row **P76-CANCELLED-NO-COPY**). The rarely seen
  "nothing to sum up" pop-up no longer says "the whole chat still fits" (`d647e4f7`; unit test only, since the pop-up
  appears only in a race and cannot be made on purpose).

**Closed 2026-09-28 (plan 76).** (a) Passed on the Deck (row P76-CANCELLED-NO-COPY, build `c71f1d8b`): after Stop before any answer text, the "Request cancelled." bubble had no corner Copy icon and no Read aloud. Evidence `workshop:test-evidence/plan76-P76-CANCELLED-NO-COPY.json`. (b) Rests on its unit test: the pop-up appears only in a race and cannot be made on purpose.

- ★★ `[reply]` **Copy and Read aloud can pick up hidden blocks written oddly** — **VERIFY, fixed 2026-09-28 (plan 76 lane 1,
  `3c4f81f7`).** Copy and Read aloud now find hidden blocks the way the panel does, including `~~~` ones and a closer glued onto
  a sentence. These odd shapes cannot be made to happen on purpose (the model is told to write three backticks), so the fix rests
  on the unit tests in `src/utils/spoilerFenceOddShapes.test.ts`. Deck check owed: row **P76-SPOILER-REGRESSION** (a normal
  covered answer still draws its covers and sections, and no hidden word shows while it arrives).

**Closed 2026-09-28 (plan 76).** The odd shapes rest on their unit tests (they cannot be made to happen on purpose). The normal covered answer passed on the Deck (row P76-SPOILER-REGRESSION, build `c71f1d8b`): no hidden word showed in 34 live changes sampled every 200 ms, the wait chip showed, the finished answer drew 2 covers and 4 stops, and a 12-press Down walk passed. Evidence `workshop:test-evidence/plan76-P76-SPOILER-REGRESSION.json`, walk `workshop:checks/plan76-P76-SPOILER-REGRESSION.json`.

- ★★ `[reply]` **A `~~~` block with a blank line inside may be drawn half as plain text** — **VERIFY, fixed 2026-09-28 (plan 76
  lane 1, `14d79aa4`, `7a2299c5`).** A `~~~` block now stays one block on screen, and the live answer's pieces never split a
  block, so a hidden block's second half cannot show while an answer arrives. The odd shape cannot be made to happen on purpose,
  so it rests on the unit tests in `src/utils/markdownFenceReader.test.ts`, `splitResponseIntoChunks.test.ts`,
  `streamMarkdownPrepare.test.ts` and `streamMarkdownPieces.test.ts`. Deck check owed: row **P76-SPOILER-REGRESSION**.

**Closed 2026-09-28 (plan 76).** The odd shape rests on its unit tests. The Deck run of row P76-SPOILER-REGRESSION (build `c71f1d8b`) passed the normal case: no hidden word showed while the answer arrived, and the finished answer drew 2 covers and 4 stops. Evidence `workshop:test-evidence/plan76-P76-SPOILER-REGRESSION.json`.

- ★ `[ui]` **The reply-ready popup can end its second line in a comma just before the "…"** — **VERIFY, fixed 2026-09-28 (plan 76
  lane 1, `69544612`).** For example "we wander,…" (seen in `workshop:test-evidence/t75-feature-F2-HARD-LINES.json`). Unit test in
  `src/utils/toastAnswerPreview.test.ts`. Deck check owed: row **T75-FEATURE-F1-REAL-POPUP** (read the second line's end).

**Closed 2026-09-28 (plan 76), by the session's ruling.** On the Deck (row T75-FEATURE-F1-REAL-POPUP, build `c71f1d8b`) the popup's second line ended "as they…" with no comma, so the cut did not land after a comma; the unit test in `src/utils/toastAnswerPreview.test.ts` reproduces the exact line from the earlier evidence. Evidence `workshop:test-evidence/plan76-T75-FEATURE-F1-REAL-POPUP.json`.


**Closed 2026-09-29 (plan 76, docs sweep 6, Deck block 2b, build `ab56e2a2`).** Full entries for the roadmap's Done lines of the same date.

- "Remove knowledge base?" opened with the ring on "Remove" (found 2026-09-28, plan 74; fixed in plan 76 lane 2, `5d9fc717`). Passed first time on the Deck, row P76-REMOVE-KB-SAFE-FIRST: the box opens on "Not now"; after A or B the ring is back on "Remove"; nothing was removed. Evidence `workshop:test-evidence/plan76-P76-REMOVE-KB-SAFE-FIRST.json`.
- After B on the library's location box, or after Remove, the ring went to the tab bar (`d02de439`). Passed first time, row P76-KB-BOX-RING-RETURN: after Remove and after B the ring is on "Download knowledge base"; the library reinstalled to the same place. Evidence `workshop:test-evidence/plan76-P76-KB-BOX-RING-RETURN.json`.
- Cancel on the AI models screen, with a model queued, sent the ring to the tab rail (`8c76e16d`). Passed first time, row P76-AI-MODELS-CANCEL-RING: Cancel and Done put the ring back on whichever button opened the screen. Evidence `workshop:test-evidence/plan76-P76-AI-MODELS-CANCEL-RING.json`.
- Two more boxes may start on their action button (`15df0bd1`, `aa3454ba`). Row P76-INSTALL-OPTIONS-RING: the ring returns to "Install options..." both times and the Tier 2 box no longer mentions a reply (the first try ran on an older build; the rerun on the tip passed). Row P76-TIER2-MODEL-SAFE-FIRST: the per-model "Enable Tier 2 for this model?" box could not be reached (open-weight rows show only under the Tier 2 filter), so it could not be checked; lane 2 then answered that it is not dead code but not reachable with the shipped model list, kept as a guard for a future list, so the owed part is closed as not reachable by design (2026-09-29). Evidence `workshop:test-evidence/plan76-P76-INSTALL-OPTIONS-RING.json`, `workshop:test-evidence/plan76-P76-TIER2-MODEL-SAFE-FIRST.json`.
- The "Enable Tier 2 before pulling?" box talked about a reply (`420c9d9f`, `870a1bf7`). Passed first time, row P76-TIER2-MODEL-SAFE-FIRST: it opens on "Not now", queues nothing and says nothing of a reply. The install box's wording (row P76-TIER2-INSTALL-WORDING) was read on the tip build in row P76-INSTALL-OPTIONS-RING.
- Nothing held the ring when the Pull button disappeared (`3f495973`), and the note-search hint could take up to 40 seconds (`0f899e4e`). Row P76-NOMIC-REMOVE-HINT: the hint was already showing when the tab was drawn again (within about 9.6 s of removal; the screen hides the tab, so 5 s could not be timed); when the model landed the ring was on "Update knowledge base" and Down moved it. The timing is closed by the session's ruling. Evidence `workshop:test-evidence/plan76-P76-NOMIC-REMOVE-HINT.json`.
- An opened spoiler cover closed again by itself (`00049cc0`). Passed first time, row P76-COVER-STAYS-OPEN: still open 13 s after typing; A closed it. Evidence `workshop:test-evidence/plan76-P76-COVER-STAYS-OPEN.json`.
- Walking Down through a long answer, the ring stuck on a highlighted word (`b2a60359`). Passed first time with a game running, row P76-WALK-GLOSSARY: ring and page focus matched on every press, no ring box above the pane top, and the next Down after the last "overclock" moved on. The "80 px a press" half could not be tested (that section was 72 px tall): **still owed**. Evidence `workshop:test-evidence/plan76-P76-WALK-GLOSSARY.json`, walk `workshop:checks/plan76-P76-WALK-GLOSSARY.json`.
- A plugin reload stopped a model download in progress (`61473aff`). Row P76-PULL-RESUME: after a reload the download resumed from 345 MB within 8 s; the note file was gone after it landed; a cancelled download did not come back. Evidence `workshop:test-evidence/plan76-P76-PULL-RESUME.json`.
- A question about a different game used the chat's own game's notes (`7bfcc2a3`, `ebd09465`). Row P76-OTHER-GAME-NOTES: the log named Valheim as a game the library does not know and attached no notes; the follow-up used the chat's own game (Hollow Knight) and attached 3 notes. Evidence `workshop:test-evidence/plan76-P76-OTHER-GAME-NOTES.json`.

**Closed 2026-09-29 (plan 76, docs sweep 7, Deck block 2c, build `ab56e2a2`).** Full entries for the roadmap's Done lines of the same date.

- After choosing an accent level, nothing held the ring and the first LB landed on "Show Developer tab" (one of the 2026-09-26 one-off sightings; found again 2026-09-28; fixed in `1785aaaf`, plan 76 lane 2, second round). Passed first time, row P76-ACCENT-RING: the ring is on the accent control after a pick and after B on the menu, and the first LB switched tab. The other two sightings in that roadmap entry stay open. Evidence `workshop:test-evidence/plan76-P76-ACCENT-RING.json`.
- The library's Update and "Pull nomic-embed-text" buttons lost the ring to the tab bar after their notice closed (`6ef8cedf`). Passed first time, row P76-KB-NOTICE-RING: ring on "Pull nomic-embed-text" after B; on "Update knowledge base" as soon as the download starts and after it lands; with downloads off, B on the Update notice leaves it on "Update knowledge base". "Update AI & models" and the Tier 1 / Tier 2 install buttons are a separate, still-open roadmap entry. Evidence `workshop:test-evidence/plan76-P76-KB-NOTICE-RING.json`.
- The Context line briefly read the wrong thing after reopening the panel (`ab56e2a2`, plan 76 lane 6). Row P76-CONTEXT-REOPEN: five reopens over Deep Rock Galactic: Survivor, every read named the game and none read "no active game detected"; after the game exited the first read said "no active game detected". Known limit: a game launched while the panel is open can show the old name for up to 2 s. Evidence `workshop:test-evidence/plan76-P76-CONTEXT-REOPEN.json`.
- Picking a branch menu choice showed the model's own internal tag (`2e13421d`, `cba792e8`, `49549a6e`, `7e709a17`). The 2026-09-28 run failed on a 1.5 s waiting line; the re-run passed, row KB-FOLLOWUP-QUOTE-02: 1,378 page samples every 200 ms, none held "Strategy follow-up"; the turn header and the Session tab read "I'm at: …" once each. Evidence `workshop:test-evidence/plan76-KB-FOLLOWUP-QUOTE-02-try2.json`.

**Closed 2026-09-29 (plan 76, docs sweep 8, Deck block 3, build `4af8e7a1`).** Full entries for the roadmap's Done lines of the same date.

- Walking Down past a closed spoiler cover looped forever (`3576846c`, `b2a60359`, then `8151dd54`, lane 3 second round). The first fix looped on the Deck in block 2b. Re-run, row P76-WALK-COVERS, passed by the session's ruling: the loop is gone, Helpful is reached in 9 stops (limit about 12), no stop is visited twice, no press moved neither the ring nor the panel, and A opened both covers from both directions. The one clause not met: after a scroll the ring sits on section 1's box, only 67% on screen (its top and cover under the tab header), the known way a tall section is read by scrolling; filed as a small follow-up bug. Row REPLY-STOPS-MIRROR-01, same walk: every stop mirrors except the by-design extra Down stop (that same box); a section holding only a cover now takes the ring on the cover and A opens it both ways. The mirror entry itself stays open as a call for the maintainer. Evidence `workshop:test-evidence/plan76-P76-WALK-COVERS-try2.json`, `workshop:test-evidence/plan76-REPLY-STOPS-MIRROR-01-try2.json`.
- "Remove <model> from the Deck?" opened on "Remove model" (`9284a790`). Passed first time, row P76-REMOVE-MODEL-SAFE-FIRST: it opens on "Not now"; A removed nothing; after "Not now" the ring sits on "Done". Evidence `workshop:test-evidence/plan76-P76-REMOVE-MODEL-SAFE-FIRST.json`.
- After reinstalling the library, its status read "Not installed" for about a minute (`a875b7c3`). Row P76-KB-STATUS-REINSTALL, passed by the session's ruling (the evidence file itself reads unclear on one clause): "Downloading…" with a Cancel row showed at once; "Installed" with the Cancel row gone came 0.55 s after the end, in both of two runs, with no leftover row. The heading line read "Not installed — download to enable…" during the 1.6 s download, which is the true state until it lands. The 2 MB download is so fast that a slow download was not tested. Evidence `workshop:test-evidence/plan76-P76-KB-STATUS-REINSTALL.json`.
- After Cancel on the AI models screen, the saved licence setting and the screen disagreed (`8e2e682f`). Passed first time, row P76-LICENCE-CANCEL: the pick wrote `open_source_only` at once, Cancel put `open_weight` back, the reopened screen matched, nothing downloaded. Evidence `workshop:test-evidence/plan76-P76-LICENCE-CANCEL.json`.

## Moved from the roadmap 2026-09-29 (plan 77)

### Show details closes itself after moving to another tab and back (closed 2026-09-29)

- ★ `[ui]` **Show details closes itself after moving to another tab and back** — **OPEN, seen 2 of 2 on 2026-09-28 (plan 76).**
  May be by design; the maintainer's call. Evidence `workshop:test-evidence/plan76-S3A.json` (the open section shrank from 688 to
  351 characters).
  **2026-09-28 (plan 76, build `c71f1d8b`):** it also folds shut after a chat switch (RB then LB), `workshop:test-evidence/plan76-P76-HELPFUL-AFTER-SWITCH.json`.

  **Closed 2026-09-29, working by design — the maintainer's call (plan 77).** No code change, no Deck row.

### Over Fallout 4, the question box goes dead with no chip pressed (closed 2026-09-29)

- ★★★ `[focus]` **Over Fallout 4, the question box goes dead with no chip pressed** — **VERIFY, fixed 2026-09-29 (plan 76, `7a7d59fe`), fixed, watch it.** Found
  2026-09-26 (plan 70, flow L7), same family as the "Down stops half way" entry, now on the watch list in Shelved. Down and Right left the ring in the box;
  only Up worked, and closing and reopening the panel did not clear it while the game ran.
  **The cause:** when Quick Access is on screen but its window has lost the focus, each D-pad press moved the page's own focus while Steam's
  ring stayed put. The fix asks that window for the focus back, on a reopen and before each of Steam's own moves.
  **Deck 2026-09-29 (build with `7a7d59fe`), game running:** 6 of 6 reopens came up focused with no split (the night before, 3 of 6 went bad);
  with Quick Access closed the fix never pulled focus from the game; no change without a game. Row **P76-TRAP-FIX**, evidence
  `workshop:test-evidence/plan76-P76-TRAP-FIX.json`. Passed once. **Still owed:** a longer play session with a game running.
  [Detail](../roadmap-details.md#flow-l7-findings).
  **History, kept:** not reproduced 2026-09-27 (plan 72), `workshop:test-evidence/plan72-A7-GAME-i.json`; not seen in plan 72's seven Deck blocks.
  **The maintainer's call, 2026-09-27:** named in the 0.6.0 release notes (plan 72 § 8); "watched, not chased". Whether those release-notes
  lines now stay is the maintainer's call (plan 76 Results, item 0).
  **Earlier sightings, kept:** 2026-09-28 (`c71f1d8b`) a new sighting with a likely trigger, after a real answer finished and the panel was
  reopened over Deep Rock Galactic: Survivor (evidence `plan76-SCR-10.json`, `plan76-TTS-FEAS-05.json`); 2026-09-29 block 2c reproduced it on
  purpose twice (`plan76-P76-TRAP-REPRO.json`, `plan76-P76-TRAP-CONTROL.json`); block 3 measured six reopens: every reopen where the page's
  `document.hasFocus()` read false split later, every one reading true never did, so the test tool's own open call was ruled out as the cause
  (`plan76-P76-TRAP-SPLIT.json`).

  **Closed 2026-09-29, passed on the Deck (plan 77, row P77-TRAP-LONG).** Deep Rock Galactic: Survivor running, 24 reopens of Quick Access over about 40 minutes in four kinds (plain; after an answer finished over the game; after pressing into the game; the rig's own open). The panel's window had the focus 24 of 24, 0 splits in 72 presses, Down never stuck, 6 of 6 walks reached Ask fully visible. Evidence `workshop:test-evidence/plan77-P77-TRAP-LONG.json` and `workshop:checks/P77-TRAP-LONG-ASKWALK.json`.

## Moved from the roadmap 2026-09-30 (plan 77, Deck block 2)

### A Strategy answer's follow-up choices are sometimes not understood, so no choice menu shows (closed 2026-09-29)

- ★ `[reply]` **A Strategy answer's follow-up choices are sometimes not understood, so no choice menu shows** — **VERIFY,
  partly fixed 2026-09-28 (plan 76 lane 5, `61ff1d3b`).** Caveat: the real refused shape was never saved, so the fix covers the
  shapes models are known to drift to. If the warning still appears, its log snippet shows the real shape. Sightings 2026-09-26
  (plan 70, flow L7). Deck check owed: row **P76-CHOICES-DRIFT** (the flow L7 troubleshooting questions with a game running,
  reading the log). [Detail](../roadmap-details.md#flow-l7-findings).

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** 8 troubleshooting questions with Deep Rock Galactic: Survivor running: every choice fence understood, no "did NOT parse" warning in the log (row P76-CHOICES-DRIFT). Evidence `workshop:test-evidence/plan77-P76-CHOICES-DRIFT.json`.

### The back end's name-covering safety net only knows three-backtick blocks (closed 2026-09-29)

- ★ `[reply]` **The back end's name-covering safety net only knows three-backtick blocks** — **VERIFY, fixed 2026-09-29 (plan 77 helper B, `a7b0865e`).**
  Found 2026-09-28 by reading the code (plan 76 lane 1). It now reads `~~~` and longer fences the way the panel does, and holds back a
  half-typed `~~~bon` while streaming. Unit-tested; the model is told to use backticks, so it cannot be triggered on demand. Deck check owed:
  row **P77-TILDE-SAFETY-NET** (the regression check).

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** No boss name outside a cover in two Soul Sanctum answers (row P77-TILDE-SAFETY-NET). Evidence `workshop:test-evidence/plan77-P77-WALK-COVERS-MIRROR-FREEPLAY.json`.

### Back in a chat after leaving it, its own ban-lookup reply row is gone (closed 2026-09-29)

- ★ `[chat]` **Back in a chat after leaving it, its own ban-lookup reply row is gone** — **VERIFY, fixed 2026-09-29 (plan 77, `c70e54cb`, landed in tip `03baaa45`).**
  Found 2026-09-28 (plan 74), confirmed as a separate effect by plan 76 lane 4. Deck check owed: row **P77-BANROW-SWITCH**.
  Second note in `workshop:test-evidence/plan74-P74-LOCAL-CMD-CHAT.json`.

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** The row stayed through switches across 7 chats and a Quick Access reopen. The "New chat" spot was not reached (RB stops at the eighth chat); that half was proven in plan 76 (row P77-BANROW-SWITCH). Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

### After a chat switch, a stopped partial answer or a saved error as the newest turn also gets live Helpful buttons (closed 2026-09-29)

- ★ `[reply]` **After a chat switch, a stopped partial answer or a saved error as the newest turn also gets live Helpful
  buttons** — **VERIFY, fixed 2026-09-29 (plan 77, `4447ffbc`).** The back end now marks a stopped or failed answer turn in the saved
  chat; a turn saved before the mark counts as finished. A known edge of `e5d1ceb9` (plan 76 lane 4). Deck check owed: row **P77-HELPFUL-STOPPED**.

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** Passed by the session's ruling: after a switch away and back, the stopped half-answer had no Helpful or Not really; the corner Retry icon stays, as on every answer, by design. Right after Stop (before any switch) the Helpful buttons still show (row P77-HELPFUL-STOPPED). Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

### Replies from the Ollama address have no size limit (closed 2026-09-29)

- ★ `[ollama]` **Replies from the Ollama address have no size limit** — **VERIFY, fixed 2026-09-29 (plan 77 helper B, `96f7d896`, tip `044069cd`).**
  Found 2026-09-28 (0.6.0 security review, finding 6). Every read of the Ollama address's replies is now capped (whole reply 16 MiB, error
  body 64 KiB, one streamed line 1 MiB, one streamed answer 8,000,000 characters); past a cap bonsAI stops reading, closes the connection,
  logs one line and shows a plain error. Deck check owed: row **P77-OLLAMA-SIZE-LIMITS**. [Review](audit/security-review-0.6.0.md).

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** A long answer arrived whole (1,740 characters), Hades notes still attached, the models list matches `ollama list`, no "far larger" line in the log (row P77-OLLAMA-SIZE-LIMITS). Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

### A Strategy answer about the Deck overlay ended with the previous question's Hollow Knight choices (closed 2026-09-29)

- ★ `[reply]` **A Strategy answer about the Deck overlay ended with the previous question's Hollow Knight choices** —
  **VERIFY, fixed 2026-09-29 (plan 77 helper H, `2fcee678`). Was OPEN, seen once 2026-09-27 (plan 72).** Noted in the plan 72 record, § 7.
  **Cause found 2026-09-28 (plan 76 lane 4):** not a leftover in the code. The Strategy prompt makes a choice menu mandatory on
  every first Strategy turn, and with no game running or named the model took the game from the chat's earlier question. The fix
  is prompt wording in the back end (a carve-out for questions about the Deck itself, like the one for model-policy questions),
  which needs an answer-quality run, so not this week.
  Fixed narrowly: a Strategy first turn about the Deck itself with no game running is told not to build a game menu or take a game from earlier in the chat. The answer test on the PC's copy of the Deck's model never saw the borrowing in 30 tries before or after, so it could not prove the fix; ordinary game questions kept their menu (14 of 15 after). Deck check owed: row **P77-STRATEGY-DECK-ITSELF**.

  **Closed 2026-09-29, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** After Hollow Knight questions, the overlay and Quick Access answers named no Hollow Knight place or boss; the overlay menu was about the Deck and the other had none (row P77-STRATEGY-DECK-ITSELF). Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

### The reply-ready popup stays up about 10 seconds, not the 8 planned (closed 2026-09-30)

- ★ `[ui]` **The reply-ready popup stays up about 10 seconds, not the 8 planned** — **OPEN, found 2026-09-28 (plan 76, build `c71f1d8b`).**
  Measured 10.08 seconds over Deep Rock Galactic: Survivor (150 ms polling, so at most 0.15 s off). Small. Evidence
  `workshop:test-evidence/plan76-T75-FEATURE-F1-REAL-POPUP.json`.
  **2026-09-29 (plan 77, helper G):** not changed. The code sets 8 seconds, and plan 38's video test measured 8.0 seconds drawn; the page keeps the text about 1.5 to 2 seconds longer while it fades and is removed, which is what the 150 ms page reading counted. Owed: a video check, row **P77-POPUP-VIDEO** (record the real popup over a game and count the frames drawn; pass is about 8 seconds). Stays in Bugs until then.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck block 2, build `bce7d0fd`).** Closed, not a bug: measured 7.87 s drawn, frame by frame over a game; the earlier 10 s counted the text lingering in the page while it faded. The recording is kept only on the maintainer's PC (`recordings/DeckRecord_20260930_000015_game.mkv`) (row P77-POPUP-VIDEO). Evidence `workshop:test-evidence/plan77-BLOCK2-GAME.json`.

## Moved from the roadmap 2026-09-30 (plan 77, Deck blocks 1b and 3)

### Soft reply-length cap and thinking budget (closed 2026-09-30)

- ★★★ `[reply]` **Soft reply-length cap and thinking budget** — **VERIFY.** Shipped 2026-08-10. **01, 02 and
  03 all pass**, confirmed on the Deck 2026-09-17: a long reply read with no seam, and stopping partway kept
  the partial text with a clear notice. **SOFT-PREDICT-05 passed 2026-09-18** with Thinking Off. Left:
  **SOFT-PREDICT-04**, **tried 2026-09-18, blocked** — the test question came back as a short spoiler-careful
  refusal, so no reply reached the length wall. **Tried again 2026-09-23, still unclear:** the finished text
  was clean, no half-drawn menu block and no stray JSON, but the reply stopped on its own at 1,117 tokens
  against a 2,112-token limit, so it never had to continue and the row's own join point never happened.
  [Detail](../roadmap-details.md#soft-reply-length-cap-and-thinking-budget).
  **SOFT-PREDICT-04 blocked again 2026-09-28 (plan 76):** cap 1,600 tokens, the reply stopped by itself at 403. Evidence
  `workshop:test-evidence/plan76-SOFT-PREDICT-04.json`.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** SOFT-PREDICT-04 passed on a test build with the limit at 300: the wall was hit, two soft continues, clean text at every read (no half-drawn fence, stray JSON or "Continuing" in the finished or saved text). EXPERT-CAP-01 passed both halves (Expert 1200 against Speed 800; the continue half: three requests, two soft continues). A text-loss bug found in the same run is filed in Bugs (rows SOFT-PREDICT-04, EXPERT-CAP-01). Evidence `workshop:test-evidence/plan77-SOFT-PREDICT-04.json`, `workshop:test-evidence/plan77-EXPERT-CAP-01.json`, `workshop:test-evidence/plan77-EXPERT-CAP-01-continue.json`.

### KB transparency matches what the model got (closed 2026-09-30)

- ★★ `[KB]` **KB transparency matches what the model got** — **VERIFY, passed 2026-09-22,** once the
  answer-lines lane added the missing log line. Row **KB-TRANSPARENCY-01**. **All attached names confirmed
  on the Deck 2026-09-23**, both with nothing running and with Half-Life 2 running. **Still owed:** a case
  where a note is dropped for space — not yet reproduced despite trying. [Detail](../roadmap-details.md#kb-transparency-matches-what-the-model-got).
  **Blocked 2026-09-28 (plan 76), dropped-for-space half still owed:** 14 probe runs over 7 games in Strategy and Expert, none cut.
  Evidence `workshop:test-evidence/plan76-KB-TRANSPARENCY-01.json`.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** The dropped-for-space half passed: with the note room cut to 1,500 bytes the log said 2 more were dropped, one note attached, and Show details listed exactly that one (row KB-TRANSPARENCY-01). Evidence `workshop:test-evidence/plan77-KB-TRANSPARENCY-01.json`.

### Deleting a chat whose file is already missing leaves its row in the list (closed 2026-09-30)

- ★★ `[chat]` **Deleting a chat whose file is already missing leaves its row in the list** —
  **VERIFY, fixed 2026-09-27 (plan 72, `b7339ea4`).**
 
  **Blocked 2026-09-28 (plan 76):** the Deck already holds eight chats, so no test chat could be made without deleting one of the
  maintainer's. Evidence `workshop:test-evidence/plan76-CHAT-DELETE-MISSING-01.json`.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** With a chat's file removed over SSH, Delete took its row out of the list and the index, the other seven chats were byte-identical, no error, and the ring landed on the chat row (row CHAT-DELETE-MISSING-01). Evidence `workshop:test-evidence/plan77-CHAT-DELETE-MISSING-01.json`.

### Three screens still say "FOSS" or "FOSS-friendly" for the default model, and the Tier 2 button "one-model multimodal" installs Gemma 4, now Tier 1 (closed 2026-09-30)

- ★ `[ollama]` **Three screens still say "FOSS" or "FOSS-friendly" for the default model, and the Tier 2 button "one-model multimodal" installs Gemma 4, now Tier 1** — **VERIFY, fixed 2026-09-29 (plan 77 helper D, `de74af02`). Was OPEN.**
  Wording only. The button now reads "Install Gemma 4 (all-in-one model)" with a box titled "Install Gemma 4?"; the Tier 1 box, the update box, the first-run notice, the "Enable Tier 2 before pulling?" box and the Settings tier intro now say "open-source licence (Apache 2.0 or MIT)" or "small model" instead of "FOSS". Still using the word, left on purpose: the Advanced toggle "Allow non-FOSS and unclassified Ollama tags (Tier 3)" and the "FOSS" badge in the model list.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** The second button reads "Install Gemma 4 (all-in-one model)"; the Tier 1 box says "one small model"; no "FOSS" or "one-model multimodal"; the ring opens on "Not now". The Gemma 4 box is titled "Turn on internet downloads?" while downloads are off (row P77-INSTALL-WORDING). Evidence `workshop:test-evidence/plan77-P77-INSTALL-WORDING.json`.

### The model tiers' licence labels (closed 2026-09-30)

- ★★ `[ollama]` **The model tiers' licence labels** — **VERIFY, fixed 2026-09-29 (plan 77 helper D, `483797f2`, `cae49d5a`). Was OPEN, found 2026-09-28 (the licence check);
  the maintainer's call: labels only.** From memory, to confirm on each model's page: Qwen 2.5's 3B
  and 72B sizes (including the default picture model qwen2.5vl:3b) and qwen2.5-coder:3b carry Qwen's own licences, yet
  sit in "open source only"; so do vicuna, orca-mini and the non-Mistral llava; the docs call Gemma Tier 2, the code puts
  Gemma 4 in Tier 1; gpt-oss is Apache but sits last. Fix the labels and the README and troubleshooting wording.
  **2026-09-29:** Pulled into plan 77 by the maintainer, 2026-09-29; being fixed.
  Checked against each model's page 2026-09-29. Moved out of "open source only": Qwen 2.5 72B, Qwen 2.5 coder 3B, Qwen 2.5 VL 72B, Qwen 2 72B, the first Qwen generation, llava 13B, llava-llama3, vicuna, orca-mini; gpt-oss moved up (Apache 2.0). README and troubleshooting now say Gemma 4 is Tier 1. The default picture model qwen2.5vl:3b and qwen2.5:3b stay in Tier 1 with a "Qwen Research (3B size)" label; the maintainer's call is open (plan 77 questions, item 1).
  **2026-09-29 (plan 77 block 2, row P77-LICENCE-FILTER):** the filter half PASSED (qwen2.5-coder:3b absent from "Open source only"; qwen3, qwen3.5, gemma4 and granite present). The label half FAILED: qwen2.5vl:3b and qwen2.5:3b show a "FOSS" pill and "Qwen Research" appears nowhere on screen. Being fixed (plan 77 helper D, round 3). Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.
  **2026-09-30 (plan 77 helper D round 3, landed in `004d9720`):** label fix landed, re-check owed (block 3). The model list's licence pill says "FOSS" only for an Apache or MIT licence; qwen2.5vl:3b and qwen2.5:3b now show an amber "Qwen Research" pill. Row **P77-LICENCE-FILTER** still owed.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** The amber "Qwen Research" pill shows on qwen2.5vl:3b and qwen2.5:3b, both lines readable, no clipping, columns do not shift; the other 14 rows show the green "FOSS" pill (row P77-LICENCE-FILTER). Evidence `workshop:test-evidence/plan77-P77-LICENCE-FILTER.json`.

### The speech model is downloaded from a changing address and not checked (closed 2026-09-30)

- ★ `[voice]` **The speech model is downloaded from a changing address and not checked** — **VERIFY, fixed 2026-09-29 (plan 77 helper C, `2f87bc98`, `29b085e6`, `2b32e1cd`). Was OPEN, found
  2026-09-28 (security review, finding 8).** Pin the address, check the file's
  checksum, cap its size; also refuse a knowledge-library file list with no checksums.
  [Review](audit/security-review-0.6.0.md).
  **2026-09-29:** Pulled into plan 77 by the maintainer, 2026-09-29; being fixed.
  The speech model download is pinned to one commit with a checksum and a size cap; a knowledge-library file list with a blank or missing checksum is refused.
  **2026-09-29 (plan 77 block 2):** **P77-SPEECH-PINNED PASSED** (engine and tiny.en read ready; no checksum lines in the log; the download-check half rests on unit tests). **P77-LIBRARY-CHECKSUMS still owed:** the box opened on "Not now"; the go-ahead half was not run; block 3. Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** P77-SPEECH-PINNED passed 2026-09-29 (engine and tiny.en ready, no checksum lines; the download-check half rests on unit tests). P77-LIBRARY-CHECKSUMS passed: the library reported already up to date, no checksum error, and a Hades question still attached 3 notes. Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`, `workshop:test-evidence/plan77-P77-LIBRARY-CHECKSUMS.json`.

### After a Down press that scrolls past a spoiler cover, the ring sits on the section's box with its top third under the tab header (closed 2026-09-30)

- ★ `[focus]` **After a Down press that scrolls past a spoiler cover, the ring sits on the section's box with its top third under the tab header** — **VERIFY, fixed 2026-09-29 (plan 77 helper E, `5578656c`). Was OPEN, found 2026-09-29 (plan 76, Deck block 3).**
  The box is only 67% on screen and its cover is the hidden part; with a game running it also sat partly under the dock's action row.
  Small; the cover-walk fix works around it, so nothing loops. It is why the free-play sweep failed (**QA-FREE-PLAY-01**).
  Evidence `workshop:test-evidence/plan76-P76-WALK-COVERS-try2.json`, `workshop:test-evidence/plan76-QA-FREE-PLAY-01-try2.json`.
  Known limits the helper left on purpose: a cover deep inside a section taller than the screen may not be offered going Up; glossary words get no box stop. Every landing going Down is now fully on screen.
  **2026-09-29 (plan 77 block 2, build `bce7d0fd`, rows P76-WALK-COVERS re-run and REPLY-STOPS-MIRROR-01, both still owed):** every landing inside the band, the Up and Down stops are the same (box before its cover going Up), no loop, and A opens covers both ways. The rig marked both FAIL on the runbook's wording because Down takes one extra press that only scrolls between sections that fit the screen (3 extra presses on the Soul Sanctum answer, the box 8 to 20 px under the header during that press). The session's ruling: the stops mirror; the extra presses are a follow-up, being fixed (helper E, round 2). QA-FREE-PLAY-01 with no game PASSED; the game half FAILED (see the new Bugs lines). Evidence `workshop:test-evidence/plan77-P77-WALK-COVERS-MIRROR-FREEPLAY.json`, `workshop:test-evidence/plan77-BLOCK2-GAME.json`.

  **Closed 2026-09-30, passed by the session's ruling (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** Every landing inside the band; the only overhang is 1 px (rounding). The rig's own words for QA-FREE-PLAY-01 read PASS with the known false alarms (rows P76-WALK-COVERS, QA-FREE-PLAY-01). Evidence `workshop:test-evidence/plan77-P77-WALK-COVERS-MIRROR-R2.json`, `workshop:test-evidence/plan77-QA-FREE-PLAY-01-game.json`.

### Walking down a reply and walking back up visit different stops (closed 2026-09-30)

- ★ `[focus]` **Walking down a reply and walking back up visit different stops** — **VERIFY, fixed 2026-09-29 (plan 77 helper E, `5578656c`). Was PARTIAL, sighted three
  more times.** The Up fixes landed (`8294e75b`, `29c0b075`, `9feef4e1`), and a Deck walk on 2026-09-27 found the
  same stops both ways (`workshop:test-evidence/plan72-F-UP.json`). **Still owed:** row **REPLY-STOPS-MIRROR-01**, and plan 72 saw three
  later slips. [Detail](../roadmap-details.md#flow-2b-bugs).
  **2026-09-28 (plan 74):** with a hidden spoiler on screen, 17 of 18 stops now mirror; the one mismatch is the top spoiler
  cover, the same fault as the spoiler-cover entry below (`workshop:test-evidence/plan74-REPLY-STOPS-MIRROR-01.json`).
  **2026-09-28 (plan 74, Deck pass 3, after `cb88c012`):** the first cover now mirrors. One stop of 13 still differs: on a
  section that holds only a cover, Down lands on the section's outer box (245×71) while Up lands on the cover inside it
  (237×55). Seen on two answers (`workshop:test-evidence/plan74-REPLY-STOPS-MIRROR-01-r2.json`, FAIL). Still owed: row **REPLY-STOPS-MIRROR-01**.
  **2026-09-28 (plan 76 lane 3, `3576846c`):** fixes the last known stop, a section that holds only a cover. Row
  **REPLY-STOPS-MIRROR-01** is still owed. One exception is by design: a section the ring was moved onto by a scroll can
  be a stop going Down only.
  **2026-09-29 (plan 76, Deck block 2b, build `ab56e2a2`):** row **REPLY-STOPS-MIRROR-01** FAILED. Down and Up do not visit the same
  stops: the walk loops on the first cover. Evidence `workshop:test-evidence/plan76-REPLY-STOPS-MIRROR-01.json`.
  **Fixed again (`8151dd54`), and re-run on the Deck 2026-09-29 (plan 76, block 3, build `4af8e7a1`):** every stop mirrors except one known
  by-design stop: a section's box that Down visits after a scroll and Up skips. A section holding only a cover now takes the ring on the
  cover itself, and A opens it both ways (that part is fixed and proven). Evidence `workshop:test-evidence/plan76-REPLY-STOPS-MIRROR-01-try2.json`.
  **The maintainer's call 2026-09-29:** Up stops on the section's box too; being built in plan 77 (helper E). That box is also the 67%-visible stop in the new bug at the top of Bugs.
  Per D120, Up now stops on the section's box too (the maintainer's call 2026-09-29).
  **2026-09-29 (plan 77 block 2, build `bce7d0fd`, rows P76-WALK-COVERS re-run and REPLY-STOPS-MIRROR-01, both still owed):** every landing inside the band, the Up and Down stops are the same (box before its cover going Up), no loop, and A opens covers both ways. The rig marked both FAIL on the runbook's wording because Down takes one extra press that only scrolls between sections that fit the screen (3 extra presses on the Soul Sanctum answer, the box 8 to 20 px under the header during that press). The session's ruling: the stops mirror; the extra presses are a follow-up, being fixed (helper E, round 2). QA-FREE-PLAY-01 with no game PASSED; the game half FAILED (see the new Bugs lines). Evidence `workshop:test-evidence/plan77-P77-WALK-COVERS-MIRROR-FREEPLAY.json`, `workshop:test-evidence/plan77-BLOCK2-GAME.json`.

  **Closed 2026-09-30, passed by the session's ruling (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** The Up list is the Down list reversed, except one scroll-only press, which is not a stop; the box comes before its cover going Up (row REPLY-STOPS-MIRROR-01). Evidence `workshop:test-evidence/plan77-P77-WALK-COVERS-MIRROR-R2.json`.

### Walking Up into a section taller than the screen shows neither its top nor its bottom (closed 2026-09-30)

- ★ `[focus]` **Walking Up into a section taller than the screen shows neither its top nor its bottom** — **VERIFY, fixed 2026-09-30 (plan 77 helper E round 2, `fb3cfb2d`, `05b59434`). Was OPEN, found 2026-09-29 (plan 77, Deck block 2).**
  With a game running, a 348 px section in a 206 px band was landed at y66 to 414: top 58 px under the header and bottom 84 px under the dock. Being fixed (plan 77, helper E round 2). Evidence `workshop:test-evidence/plan77-BLOCK2-GAME.json`.
  Going Up into a section taller than the screen now lands with its bottom edge just above the dock.

  **Closed 2026-09-30, passed by the session's ruling (plan 77, Deck blocks 1b and 3, builds `bce7d0fd` and `ec557922`).** With a game running, 32 stops, 0 cycles; the tall section is entered going Up with its bottom at the dock (1 px past, rounding) (row QA-FREE-PLAY-01, game half). Evidence `workshop:test-evidence/plan77-QA-FREE-PLAY-01-game.json`.

## Moved from the roadmap 2026-09-30 (plan 77, Deck block 4)

### "Run AI on this Deck" can show ON without being saved (closed 2026-09-30)

- ★ `[ui]` **"Run AI on this Deck" can show ON without being saved** — **VERIFY, fixed 2026-09-30 (plan 77 helper C round 2, `6614e889`). Was OPEN, found 2026-09-30 (plan 77).**
  After its beta notice, the switch showed ON but the settings file kept it off. Being looked at (helper C round 2). Evidence `workshop:test-evidence/plan77-P77-HTTPS-REFUSED.json`.
  Cause: the switch waited 400 ms to save, and its beta notice closed Quick Access first, throwing the save away; the change is now saved at once, before the notice opens. The helper's finding: any setting changed less than 400 ms before a panel close is lost the same way; only this switch is covered, and a general fix is after the release. The check: turn the switch off and on with the notice showing, press "Got it"; the settings file reads true within seconds.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck block 4, build `7d84ee3b`).** With the beta notice reset, the switch went off then on: the settings file read false, then true, and still true about 3 s after "Got it", with no hand edit (row P77-RUN-AI-SAVES; the notice's memory lives in the page's local storage, not the settings file). Evidence `workshop:test-evidence/plan77-P77-RUN-AI-SAVES.json`.

### An Ollama address typed as https is quietly sent as plain http (closed 2026-09-30)

- ★ `[ollama]` **An Ollama address typed as https is quietly sent as plain http** — **VERIFY, fixed 2026-09-29 (plan 77 helper C, `2f87bc98`, `29b085e6`, `2b32e1cd`). Was OPEN, found 2026-09-28
  (security review, finding 7).** The maintainer's call, 2026-09-29: refuse it and say so. [Review](audit/security-review-0.6.0.md).
  **2026-09-29:** Pulled into plan 77 by the maintainer, 2026-09-29; being fixed.
  An https address is refused with "bonsAI can only talk to Ollama over http for now. Use an http:// address." in the field, Test connection, Ask and the chat summary.
  **2026-09-29 (plan 77 block 2, row P77-HTTPS-REFUSED):** could not run: the PC address is not in the settings file and typing it opens Steam's keyboard. Still owed; retried in block 3. Evidence `workshop:test-evidence/plan77-BLOCK2-CHATS-BACKEND.json`.
  **2026-09-30 (plan 77 block 3, build `ec557922`, row P77-HTTPS-REFUSED):** the message and "address not saved" PASSED; Test connection still ran a probe (a name-lookup error in the log), so the row FAILED on "nothing is sent". Back to fixing (helper C round 2). Evidence `workshop:test-evidence/plan77-P77-HTTPS-REFUSED.json`.
  **2026-09-30 (plan 77 helper C round 2, landed in `6614e889`):** the helper could not reproduce the probe from the press. The back end refuses https before any probe and the screen sends nothing; the traceback most likely came from the automatic check that runs when "Run AI on this Deck" is switched off, which probed the field's old text "192.168." (not a valid address). A regression test now proves the press sends nothing. Also fixed: with an https address the meaning-search hint no longer names it. **Re-check owed** with a cleaner sequence (turn the switch off, wait 15 s, note the last log line, then set https and press Test: pass is no new probe line).

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck block 4, build `7d84ee3b`).** Second try: the message shows under the field; Test connection sent nothing (the log was unchanged for 12 s); the meaning-search hint does not name https; a normal answer came back after restoring (row P77-HTTPS-REFUSED). Evidence `workshop:test-evidence/plan77-P77-HTTPS-REFUSED-try2.json`.

### A Spy block with a broken closing tag shows as raw text (closed 2026-09-30)

- ★ `[reply]` **A Spy block with a broken closing tag shows as raw text** — **VERIFY, fixed 2026-09-30 (plan 77 helper K, tip `7d84ee3b`). Was OPEN, found 2026-09-30 (plan 77).**
  A closing tag missing its ">" left the whole block drawn as plain text in the reply, and the Spy chip appeared in Show details only about 30 seconds later. Being looked at (helper K). Evidence `workshop:test-evidence/plan77-SPY-REVEAL-01.json`.
  The back end now reads the block to the end of the reply when the closing tag is broken, cut off or missing; the screen also hides the block while the answer streams (and in copy, read aloud and the popup). **Not fixed:** the Spy chip appears in Show details only once the finished answer's details arrive (about 30 s once); and the Spy prompt's placeholder wording makes the model write placeholder lies, a wording tweak for later.

  **Closed 2026-09-30, passed on the Deck (plan 77, Deck block 4, build `7d84ee3b`).** No tag text in 50 reads while streaming or in any saved answer; the Spy chip was there at the first look (within about 7 s of the finish) and listed three lies. The chip's first line was the same in all three runs ("The Spy was on"), the prompt's placeholder wording, a tweak for later (rows P77-SPY-TAG and SPY-REVEAL-01, Heavy half). Evidence `workshop:test-evidence/plan77-P77-SPY-TAG.json`.

## Moved from the roadmap 2026-10-01 (plan 78, Deck block 1)

### A story game named while a no-story game runs lost its spoiler covers (closed 2026-10-01)

- ★★ `[reply]` **A story game named while a no-story game runs lost its spoiler covers** — **VERIFY, fixed 2026-09-30 (plan 78 helper A, `0f106b0d`, `27bab7dc`). Was PARTIAL, seen once 2026-09-29 (plan 77, Deck block 2).**
  With a no-story game running, a question that names a protected story game in full is now handled as if nothing were running: that game's notes, covers, choice menu and credit line (the maintainer's call, D121 item 1). Before, Hollow Knight boss questions with Deep Rock Galactic: Survivor running came back with no covers on the Deck, three of three.
  Limits: only that one question (a bare follow-up or a choice button under the answer names no game and goes back to the running game's notes and rules; a call for the maintainer, plan 78 questions item 5); only when the running game is a no-story game.
  Unit tests: `tests/test_game_ai_request_story_game_named.py` (11), 4 in `tests/test_spoiler_title_profiles.py`. Deck check owed: a re-run of row **P77-SPOILER-OTHER-GAME**. No Deck run of the fix yet. Older notes and the cause: [roadmap-details.md](../roadmap-details.md#a-story-game-named-while-a-no-story-game-runs-lost-its-spoiler-covers).

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 1, build `57586da0`, row P77-SPOILER-OTHER-GAME), with the session's ruling on the driver's open point.** With Deep Rock Galactic: Survivor running, three differently worded Hollow Knight questions came back with 2, 1 and 1 covers, Hollow Knight notes and the log line "named story game picks the notes this turn" each time; no boss name was readable outside a cover; a Deep Rock question next got Deep Rock notes, 0 covers and no such line; a Hollow Knight question with "spoilers are okay" had 0 covers; a choice button pressed under a Hollow Knight answer also came back with a cover and the same log lines (one try). The driver's open point (how the boss fights is readable outside the covers) is by design: covers hide names and story, not tactics. Evidence `workshop:test-evidence/plan78-P77-SPOILER-OTHER-GAME-try2.json`.

### About 6.6 GB of half-downloaded model files from plan 76's cancelled test downloads remain on the Deck (closed 2026-10-01)

- ★ `[platform]` **About 6.6 GB of half-downloaded model files from plan 76's cancelled test downloads remain on the Deck** —
  **OPEN, a note for the maintainer, 2026-09-29.** Ollama does not list them and the session did not delete them.
  **2026-09-30 (plan 77 block 3, row P77-OLLAMA-TIDY):** could not run. A system-level unit (`bonsai-ollama-autostart.service`) runs Ollama on the Deck, and restarting it needs sudo, so it was not restarted. The restart is the maintainer's to do, because it needs their password. Evidence `workshop:test-evidence/plan77-P77-OLLAMA-TIDY.json`.

  **Closed 2026-10-01, no code (plan 78, Deck block 0):** after the Deck was switched on, Ollama had restarted and the models folder was 4.3 GB, so the half-downloaded files are gone. Evidence `workshop:test-evidence/plan78-BLOCK0-SETUP.json`.


## Moved from the roadmap 2026-10-01 (plan 78, Deck block 2)

### Down takes an extra press that only scrolls before reaching a section below the dock (closed 2026-10-01)

- ★ `[focus]` **Down takes an extra press that only scrolls before reaching a section below the dock** — **VERIFY, fixed 2026-09-30 (plan 78 helper D, `84cc0029`, `60592390`). Was PARTIAL, found 2026-09-29 (plan 77, Deck block 2).**
  Walking Down an answer no longer spends a press that only scrolls: a last section sitting on the dock, or a spoiler cover that ends its section, is left in one press, and Up mirrors it. Cause: the walk asked whether the whole answer box was read, and the box has a 9 px frame under its last section, so the next press only scrolled; last night's test setup had no frame, and now it does.
  Unit tests: `src/utils/answerBubbleNavigation.lastSection.test.ts`, `src/utils/answerBubbleNavigation.coverMargin.test.ts`. Deck check owed: row **P78-DOWN-SHORT-SECTION**, then the standing sweep **QA-FREE-PLAY-01**. The row P78-DOWN-SHORT-SECTION itself has not been run yet. Two smaller findings are the new Bugs entries above. Older notes: [roadmap-details.md](../roadmap-details.md#down-takes-an-extra-press-that-only-scrolls-before-reaching-a-section-below-the-dock).
  **2026-10-01 (plan 78, Deck block 1, build `57586da0`, standing sweep QA-FREE-PLAY-01), the half with a game running: PASSED.** No stop was visited twice and no press was dead; the tall answer section showing 67 percent is judged by the edge it is entered from (the session's ruling, as on 2026-09-30). The half with no game running is owed in the second Deck block. Evidence `workshop:test-evidence/plan78-QA-FREE-PLAY-01-GAME-try2.json`.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 2, build `1fe0787a`), with the session's ruling on the driver's open point.** On the Soul Sanctum answer 10 Down presses landed on 10 different stops and 10 Up presses reversed them; its 75 px last section was landed on once and the next Down went on; the read of the answer box's bottom minus the last section's bottom was 9 px. The second answer (two sections of 180 and 195 px) also had no wasted press. The driver's third verdict line says unclear on the short-last-section case and itself says walk 1's 75 px section covers it: the session's ruling is passed. With the standing sweep QA-FREE-PLAY-01 passed in both halves (the game half in block 1, evidence `workshop:test-evidence/plan78-QA-FREE-PLAY-01-GAME-try2.json`; the no-game half in block 2, evidence `workshop:test-evidence/plan78-QA-FREE-PLAY-01-NOGAME.json`) this closes. A new bug from the same file is on the roadmap (Down from the reasoning line can land an answer's first section with its top above the panel). Evidence `workshop:test-evidence/plan78-P78-DOWN-SHORT-SECTION.json`.

### A setting changed less than half a second before the panel closes can be lost (closed 2026-10-01)

- ★ `[ui]` **A setting changed less than half a second before the panel closes can be lost** — **VERIFY, fixed 2026-09-30 (plan 78 helper C, `0b9454fa`). Was OPEN, found 2026-09-30 by plan 77 helper C, in the code only.**
  A setting changed with the D-pad is now still there after closing Quick Access straight away. Whatever is waiting to be saved is saved the moment the panel is hidden or the settings screen is taken down; only the settings that changed are written, never a whole copy.
  Not yet known: which of the two signals fires on the Deck for a plain close (both are wired). Unit tests: `src/hooks/usePluginSettings.test.ts`, the group "a change waiting for its 400 ms save when the panel closes" (5 tests). Deck check owed: row **P78-SETTING-QUICK-CLOSE**. No Deck run of the fix yet. Evidence for the finding `workshop:test-evidence/plan77-P77-RUN-AI-SAVES.json` (the "Run AI on this Deck" switch's own check).

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 2, build `1fe0787a`); the under-400 ms case rests on its unit tests (the rig cannot press that fast).** The setting was in the file 5 times out of 5, a change through the accent picker's popup also landed, and only the changed keys differed. The limit, in the driver's own words: the rig cannot send A and the close chord within 300 ms, so the real gap is unknown; a close inside the old 400 ms wait is therefore proven by the unit tests only. Evidence `workshop:test-evidence/plan78-P78-SETTING-QUICK-CLOSE.json`.

### After a branch pick, the next question lists that answer twice while it writes, from a thinner copy that can lose its thinking row or its spoiler consent (closed 2026-10-01)

- ★★ `[chat]` **After a branch pick, the next question lists that answer twice while it writes, from a thinner copy that can lose its thinking row or its spoiler consent** — **VERIFY, fixed 2026-09-30 (plan 78 helper L, `8fc514b0`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  A row the saved chat already loaded is now left exactly as it is, so it keeps its thinking row, its game, its named boss and its spoiler consent. Still possible, much narrower: for the short time before the saved chat has loaded the row, the screen's own thinner copy is shown.
  Unit tests: `src/hooks/useBonsaiAskOrchestration.afterAnswer.test.ts`. Deck check owed: row **P78-BRANCH-ONCE**. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (finding 2).

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 2, build `1fe0787a`).** The branch answer was listed once at every one of 94 reads while the next answer wrote, and its older row opens with its thinking line. Evidence `workshop:test-evidence/plan78-P78-BRANCH-ONCE.json`.

### After reopening Quick Access over a game, the highlight ring is sometimes not drawn for the first second (closed 2026-10-01)

- ★ `[focus]` **After reopening Quick Access over a game, the highlight ring is sometimes not drawn for the first second** — **OPEN, found 2026-09-29 (plan 77, row P77-TRAP-LONG).**
  In 12 of 24 reopens the ring was absent 1 second after the reopen while the page's own focus was already on an element; the first D-pad press brought ring and focus back together every time. Last night's 6 reopens all had the ring on the Main tab. Small; a press of A in that first second may do nothing. Evidence `workshop:test-evidence/plan77-P77-TRAP-LONG.json`.
  **2026-09-30 (plan 77 block 3, row P77-RING-REOPEN-DIAG):** with the game launched and NO plugin reload (the normal way a player gets there) the ring was absent on 6 of 6 reopens; after a plugin reload it was present 6 of 6; the page had the focus both times. So it is the normal path, not a test artefact. Not chased further before the release. Evidence `workshop:test-evidence/plan77-P77-RING-REOPEN-DIAG.json`.
  **2026-10-01 (plan 78, row P78-RING-REOPEN-MEASURE, build `57586da0`):** measured again: the ring was missing on 6 of 6 reopens with no plugin reload after the game was launched, and present on 6 of 6 after a reload; the page has the focus both times. What differs is that Steam has marked none of the panel's controls (and none of its own boxes above them) as selectable, and the Quick Access page is a different size (854x534 with Steam's status strip, against 854x454). A helper read the code (plan 78 helper B) and changed nothing: the plugin's code does not explain it, and the likely difference is which screen Quick Access opens over (the game, or Steam's Home in front of the game). Two more reads on the Deck are owed (row P78-RING-REOPEN-READ2) before any fix. Evidence `workshop:test-evidence/plan78-P78-RING-REOPEN-MEASURE-try2.json`.

  **Closed 2026-10-01, not a bonsAI bug: Steam's own tabs do the same over a running game (plan 78, Deck block 2, build `1fe0787a`, row P78-RING-REOPEN-READ2).** With the game in front, no ring on 4 of 4 reopens (the page is 534 tall with Steam's status strip, the tab bar is not marked selectable); with Steam's Home in front of the running game, the ring was there on 4 of 4 (454 tall, no strip). In the missing-ring state, asking Steam's own focus transfer for the ring returned true and drew nothing. One of Steam's own tabs (Quick Settings), opened over the game, also showed no ring. So the missing ring is how Steam's Quick Access behaves over a running game until the first press, not something bonsAI does or can change; the first D-pad press placed the ring. Whether the release notes should mention it is the maintainer's call (plan 78 question 10). Evidence `workshop:test-evidence/plan78-P78-RING-REOPEN-READ2.json`.

### A model removed outside the plugin stays in the saved try order (closed 2026-10-01)

- ★ `[ollama]` **A model removed outside the plugin stays in the saved try order** — **VERIFY, fixed 2026-09-30 (plan 78 helper E, `c1b4cdc8`). Was OPEN, found 2026-09-28 (plan 76).**
  After you remove a model in a terminal (`ollama rm`), opening the AI models list now drops it from the saved try order; nothing changes when Ollama is off or cannot be reached.
  Limits: it covers the Deck's own Ollama only (with the AI on a PC, the order is left alone); removing the very last model outside the plugin leaves the order alone, because an empty list cannot be told apart from an Ollama that did not answer.
  The plugin's own "Remove from Deck" already cleaned the saved orders (row **P76-NOMIC-REMOVE-HINT**, passed 2026-09-29). Unit tests: `tests/test_models_look_prunes_saved_try_orders.py` (8 tests).
  Deck check owed: row **P78-ORDER-PRUNE**; **2026-10-01 (plan 78, Deck block 2) could not run**: the driver did not start the 1 GB model download without a plainer yes (the maintainer had allowed it, D121 item 4), so it is in the third Deck block. Evidence for the finding `workshop:test-evidence/plan76-PULL-TRY-ORDER-01.json`; evidence of the try `workshop:test-evidence/plan78-P78-ORDER-PRUNE.json`.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 3a, build `c8d6b094`, row P78-ORDER-PRUNE); the "Ollama stopped" half was not run (it needs a password) and rests on its unit test.** A small model (qwen2.5:1.5b) was pulled, chosen for Ask, then removed over SSH. After the AI models screen was opened again it was gone from both saved orders, and the app log (under Desktop/bonsAI_logs, not the plugin's own log folder) has the line "local_setup.routing_prune saved try order dropped models that are not installed pruned=qwen2.5:1.5b installed_count=2". A later unrelated setting change did not bring it back. Also seen: pulling a model does not add it to the saved order, it enters only when its star is chosen. A new bug from the same file (an unrelated setting change wrote an older try order back) is under Bugs on the roadmap. Evidence `workshop:test-evidence/plan78-P78-ORDER-PRUNE-try2.json`.

### Answer quality, known issue: answers borrow each other's wording (closed 2026-10-01)

- ★ `[reply]` **Answer quality, known issue: answers borrow each other's wording** — **VERIFY, two of three sightings fixed 2026-09-30 (plan 78 helper I, `386a8706`, `966180d2`, `05855c05`); a third round landed 2026-10-01 (`c8d6b094`). Seen 2026-09-27 (plan 72).**
  Fixed: sighting 3, a boss answer no longer produces a power suggestion (`386a8706`); sighting 1, a question about a different game no longer reuses the previous answer's wording (`966180d2`, then `05855c05`). Causes and measurements: [roadmap-details.md](../roadmap-details.md#answer-quality-known-issue-answers-borrow-each-others-wording).
  **Not fixed, sighting 2** (two power questions in a row get near-identical answers with no number in them): the near-identical part is left as it is on purpose (similar answers to similar questions); the missing number is its own bug, under Bugs.
  Unit tests: `tests/test_chat_memory_borrowed_wording.py` (12), `tests/test_tdp_suggestion_needs_power_talk.py` (6), `tests/test_chat_memory_running_game.py` (third round). Deck rows: **P78-BORROWED-WORDING** (passed, below) and **P78-BORROWED-RUNNING-GAME** (owed). Evidence for the sightings `workshop:test-evidence/plan72-Z-FREEPLAY.json`.
  **2026-10-01 (plan 78, Deck block 2, build `1fe0787a`, no game running), PASSED with one open point:** the longest run of words the Hades answer shared with the Hollow Knight answer before it was 5 (limit 8); the log read "left out=True" for the Hades question and "left out=False" for the follow-up; no power suggestion after either boss answer. Open point: "what else can I try" got generic ideas, not an answer about the Hades fight, on two wordings, although the earlier answers were shown to the AI; that is the known open item about follow-ups in the knowledge-base section, not this fix. The third round (`c8d6b094`: a question that names no game counts as being about the running game, after the Deep Rock answer that carried Hollow Knight wording in block 1) has not been on the Deck. Evidence `workshop:test-evidence/plan78-P78-BORROWED-WORDING.json`.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 3a, build `c8d6b094`, row P78-BORROWED-RUNNING-GAME).** With Deep Rock Galactic: Survivor running, after two questions that named Hollow Knight, "how do I dodge enemy projectiles in this game" logged "earlier answers left out=True", got Deep Rock notes, and its answer held none of the Hollow Knight words searched for; "what else can I try" logged "left out=False". Sighting 2, the power answers, stays tracked by its own Bugs entry. The look at spoiler covers from the same run is recorded under the decode-effect entry. Evidence `workshop:test-evidence/plan78-P78-BORROWED-RUNNING-GAME.json`.

### With nothing running, the decode effect slows long answers (closed 2026-10-01)

- ★★ `[reply]` **With nothing running, the decode effect slows long answers** — **VERIFY, fixed 2026-10-01 (plan 78 helper J, `1fe0787a`). Was OPEN, found 2026-09-27 (plan 70, flow L10).**
  It was filed at about 37 frames a second on a 2,900-letter answer, against about 50 on shorter ones. **2026-10-01 (plan 78, Deck block 1, build `57586da0`, without the fix, no game running):** with the scramble effect on, 77.3 frames a second for answers under 800 letters, 75.5 for 800 to 2,000 and 71.0 past 2,000 (lowest slice 70.0); with it off, 88.2, 87.7 and 86.8 (lowest 83.2). The slow-down is mild now. Evidence `workshop:test-evidence/plan78-P78-DECODE-LONG-BEFORE-try2.json`.
  The fix: while an answer arrives, the finished pieces of it are no longer redrawn on every update (in its test the 100th update of a 2,900-letter answer went from 24 pieces redrawn to 1).
  **2026-10-01 (plan 78, Deck block 2, build `1fe0787a`, with the fix, no game running):** with the scramble effect on, past 2,000 letters 80.5 frames a second (76.4 with two short final slices left out), lowest slice 75.0, where it was 71.0 and 70.0; under 800 letters 77.7 (was 77.3) and 800 to 2,000 letters 75.9 (was 75.5), so unchanged there. With it off: 89.5, 89.1, 88.2 (were 88.2, 87.7, 86.8). The driver gave no verdict; the session's ruling is that it is clearly better past 2,000 letters, so the fix stays. **Still owed:** one look at spoiler covers, code blocks and highlighted words on this build (the answers had none); it rides on row **P78-BORROWED-RUNNING-GAME**. Evidence `workshop:test-evidence/plan78-P78-DECODE-LONG-AFTER.json`. Older notes: [roadmap-details.md](../roadmap-details.md#flow-l10-findings).

  **Closed 2026-10-01, passed on the Deck by the session's ruling (plan 78, Deck block 3a, build `c8d6b094`, Deep Rock Galactic: Survivor running, row P78-BORROWED-RUNNING-GAME): the look at spoiler covers.** The driver's own verdict on answer 1 is FAIL, in its words: the first words of the hidden block were readable in the live text for 5 reads (about 1 s) before the cover replaced them; the finished answer has 1 cover; no other boss or story name was readable outside a cover. What showed was the start of a sentence ("I ain't gonna give ya the whole script, but I can tell ya what the skinny...") whose protected name came later in that sentence and was never readable. The session's ruling: the spoiler promise held, so the look passes for the long-answers fix; what the driver saw is its own small entry under Bugs. Answer 2 had no hidden block. One 250 ms read of answer 1 showed the live text 66 letters shorter and then back. Evidence `workshop:test-evidence/plan78-P78-BORROWED-RUNNING-GAME.json`.

### Down from the reasoning line can land an answer's first section with its top above the panel (closed 2026-10-01)

- ★ `[focus]` **Down from the reasoning line can land an answer's first section with its top above the panel** — **VERIFY, fixed 2026-10-01 (plan 78 helper D, `a0856ba1`). Was OPEN, found 2026-10-01 on the Deck (plan 78, Deck block 2), measured twice.**
  On an answer with no spoiler cover, Down from the reasoning line put a 180 px first section at y 24 to 204 while the panel starts at y 88, so its top 64 px were hidden. Cause: entering an answer from the line above put the ring on the first section without placing it, and the step that lifts things clear of the dock then moved it too far (Steam's panel adds 80 px of its own, so the section's bottom stopped 86 px above the dock and any section taller than about 116 px lost its top). The first section is now placed the way every other landing is.
  Unit tests: `src/utils/answerBubbleNavigation.firstSection.test.ts`. Deck check owed: row **P78-FIRST-SECTION-LANDING**. The lift's own fault is a smaller entry under Bugs. Evidence for the finding `workshop:test-evidence/plan78-P78-DOWN-SHORT-SECTION.json`.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 3b, build `b417c271`, row P78-FIRST-SECTION-LANDING).** On an answer with no cover at its start, Down from the reasoning line put the 180 px first section at y 110.5 to 290.5 (scroll position 169), where the old build put it at 24 to 204; every press landed on a new stop except one scroll-only press inside a section 8 px taller than the visible space; Up reversed Down. The driver notes the section's bottom is 0.37 px past the dock's edge and that the rig reads 67 percent because of it; the session's ruling is that a third of a pixel is rounding, so it passes. Evidence `workshop:test-evidence/plan78-P78-FIRST-SECTION-LANDING.json`.

### Walking Up through a long answer section with a spoiler cover deep inside it could loop for ever; Down from an underlined game word could skip the section's middle (closed 2026-10-01)

- ★★ `[focus]` **Walking Up through a long answer section with a spoiler cover deep inside it could loop for ever; Down from an underlined game word could skip the section's middle** — **VERIFY, found and fixed 2026-10-01 (plan 78 helper D, `b417c271`); found in the test setup with the panel moving the way the Deck measured that morning, not seen on the Deck.**
  Cause: the step that lifts things clear of the dock acted on a long section while the walk was reading it by scrolling, and jumped the panel to the section's end. Now that step leaves an answer's sections alone; everything else is lifted as before.
  Unit tests: `src/utils/answerBubbleNavigation.tallSectionLift.test.ts`, `src/hooks/useDockClearanceOnFocus.test.ts`. Deck check owed: rows **P78-TALL-SECTION-LOOP-BEFORE** (build `c8d6b094`, without the fix) and **P78-TALL-SECTION-LOOP-AFTER** (build `b417c271`); also the standing sweep **QA-FREE-PLAY-01** again, both halves, and the game-word jump check on the same run.
  Two smaller findings are under Bugs (Down landing on a cover deep in a slightly-too-tall section; the lift moving things about 80 px too far).

  **Closed 2026-10-01, not reproduced on the Deck; the fix stays as a guard (plan 78, Deck block 3b, builds `c8d6b094` and `b417c271`, rows P78-TALL-SECTION-LOOP-BEFORE and P78-TALL-SECTION-LOOP-AFTER).** The Deck answer had exactly the shape the loop needs: a section 446 px tall against 202 px of visible space, with a spoiler cover 383 px down it. Walking Up from Helpful, on both builds: the cover was landed on once, then the section was read 80 px a press, then the reasoning line and the question row; the scroll position only fell; no press did nothing. The two walks are the same press for press, so the fix changes nothing a player sees there. The game-word jump check on build `b417c271` passed: scroll-only presses moved 80 px, moves between words at most 130 px, no jump of several hundred. Going Down, the same answer shows a separate fault (a long section's text skipped when its cover is deep inside it), filed under Bugs. Evidence `workshop:test-evidence/plan78-P78-TALL-SECTION-LOOP-BEFORE.json`, `workshop:test-evidence/plan78-P78-TALL-SECTION-LOOP-AFTER.json`, `workshop:test-evidence/plan78-QA-FREE-PLAY-01-GAME-try3.json`.

### An unrelated setting change can write an older try order back (closed 2026-10-01)

- ★★ `[ui]` **An unrelated setting change can write an older try order back** — **VERIFY, fixed 2026-10-01 (plan 78 helper C, `713b9257`, `24cbbd6b`). Was OPEN, found 2026-10-01 on the Deck (plan 78, Deck block 3a).**
  For a player: pick your answering model, later flip any switch, and the pick was gone. Cause, proven by a failing test: after every save the settings screen updated its record of what is on disk but not what it showed, so a setting changed by another screen or by the back end in between looked like the person's own change at the next save, and the old value was sent. It is older than last night's quick-close fix (the same test fails before it), which only made it easier to hit by adding more moments when a save happens. Now, after each save, the screen takes the disk's value for every setting the person has not touched, so a save can only carry settings changed on that screen.
  Second round (`24cbbd6b`): "Use for Ask" on the models screen and opening the models screen now tell the settings screen about the order on disk, the "edit order" popup reads the saved order fresh as it opens (with a limit of a second and a half, after which it uses the screen's own list), and a second press cannot open two popups.
  Unit tests: `src/hooks/usePluginSettings.test.ts` (the group "a key the person did not change is never sent, whoever changed it on disk", 4 tests), `src/hooks/usePullModelPinForAsk.test.tsx`, `src/hooks/usePullModelOpenBookkeeping.test.tsx`, `src/features/model-routing/useRoutingOrderModal.test.tsx`. Deck check owed: row **P78-TRY-ORDER-KEPT**; neither fix has been on the Deck. Evidence for the finding `workshop:test-evidence/plan78-P78-ORDER-PRUNE-try2.json`.

  **Closed 2026-10-01, passed on the Deck except one step (plan 78, Deck block 3c, build `24cbbd6b`, row P78-TRY-ORDER-KEPT).** Step 3: the "edit order" popup listed the saved order fresh (gemma4 then qwen2.5:1.5b), the ring went back to the opener and the file was unchanged. Steps 5, 6 and 8: after each of three unrelated switch changes (one chip instead of two, Show Developer tab, one chip back), with a quick Quick Access close and a 5 s wait, both try orders were exactly as before; only the pressed key differed. Step 7: after `ollama rm` and reopening the models screen the order was cleaned to `['gemma4:e2b-it-qat']`, the popup listed gemma4 only, and the log had the `routing_prune` line (`pruned=qwen2.5:1.5b installed_count=2`). **UNCLEAR, step 4:** the quick double press was not tested; the rig's two presses were about 0.46 to 0.48 s apart, so the second press landed inside the popup on a disabled row and exactly one popup was open. That half rests on its unit tests. The Deck's saved text try order is now `['gemma4:e2b-it-qat']` where it was empty before; it is the model the Deck was already using, and the empty value may itself have come from this bug. Evidence `workshop:test-evidence/plan78-P78-TRY-ORDER-KEPT.json`.

### Read aloud reads a `~~~` code block as words (closed 2026-10-01)

- ★ `[reply]` **Read aloud reads a `~~~` code block as words** — **VERIFY, fixed 2026-09-29 (plan 77 helper A, `0d805d37`). Was OPEN, found 2026-09-28 by reading the code (plan 76 lane 1), not seen on the Deck.**
  It should say there is code on screen, as it does for a backtick code block. Not a spoiler leak.
  Read aloud now says "There is code on screen." A saved-chat file edit can put a finished answer with such a block on the Deck's screen, the route row SUMUP-12 used (evidence `workshop:test-evidence/plan77-SUMUP-12.json`). Rests on unit tests so far. Deck check owed tonight by that route: row **P77-TILDE-READALOUD**.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 3c, build `24cbbd6b`, row P77-TILDE-READALOUD).** Control: with an ordinary text in the newest turn, the watcher on the Deck caught two spoken sentences, so it works. Then a turn "Here is the command." / a block fenced with three tildes holding `sudo rm -rf zztilde7731` / "Done." was written into the test chat, and Read aloud was started three times. The sentences caught, over tries 1 and 3 (try 2 caught nothing useful, because Read aloud starts its sentences 20 to 40 ms apart and the watcher was too slow once): "Here is the command.", "There is code on screen." and "Done.". No caught sentence held the block's text or "sudo". The screen showed the three lines without the tilde marks. The chat file was put back from its backup afterwards (identical). Evidence `workshop:test-evidence/plan78-P77-TILDE-READALOUD.json`.

### Walking Down, a long section's text is skipped when its spoiler cover is deep inside it (closed 2026-10-01)

- ★★ `[focus]` **Walking Down, a long section's text is skipped when its spoiler cover is deep inside it** — **VERIFY, fixed 2026-10-01 (plan 78 helper D, `b3cbb6e8`). Was OPEN, seen 2026-10-01 on the Deck (plan 78, Deck block 3b), on both builds (`c8d6b094` and `b417c271`).**
  From the reasoning line, Down landed on the cover 383 px down a 446 px section, so the section's opening text was never on screen going Down. Cause: coming into an answer from the line above, a hidden cover anywhere in the first section took the ring before the section, however deep it sat; the same could happen one section later when a deep cover peeked into view. Now a cover goes first only when it is at the head of its section (its bottom fits in the section's first screen); otherwise the ring lands on the section and the cover is reached by reading down to it. Going Up is unchanged.
  Unit tests: `src/utils/answerBubbleNavigation.deepCoverEntry.test.ts` (with the change taken out, 41 tests fail). Deck check owed, next Deck block: row **P78-DOWN-DEEP-COVER**. Evidence for the finding `workshop:test-evidence/plan78-P78-TALL-SECTION-LOOP-BEFORE.json`, `workshop:test-evidence/plan78-QA-FREE-PLAY-01-NOGAME-try2.json`.

  **Closed 2026-10-01, passed on the Deck (plan 78, Deck block 3d, build `9feef02e`, row P78-DOWN-DEEP-COVER).** Shape: one section 461 px tall (visible space 202 px) with its cover 398 px down. Down from the question row: reasoning line, then the section at top 88.2 (scroll 206), then section stops at scroll 286, 366 and 446, then the cover (all 193 words seen before it), then Helpful. Up reversed it: cover, three section stops, section at scroll 206, reasoning line, question row. Cover landed on once each way. Scroll never fell going Down (0, 0, 206, 286, 366, 446, 456.7, 581.3) and never rose going Up; no press did nothing. A second answer whose first section (131 px) began with a cover: Down gave reasoning line, cover, then its box. Evidence `workshop:test-evidence/plan78-P78-DOWN-DEEP-COVER.json`.

### A section only a few pixels taller than the screen takes a whole extra press (closed 2026-10-01)

- ★ `[focus]` **A section only a few pixels taller than the screen takes a whole extra press** — **VERIFY, fixed 2026-10-01 (plan 78 helper D, `9feef02e`). Was OPEN, seen 2026-10-01 on the Deck (plan 78, Deck block 3b).**
  A 210 px section (8 px taller than the 202 px of visible space) took a second Down that scrolled 80 px and left its bottom 72 px above the dock. Cause: a press that only scrolls always moved 80 px. Now, when the section being read ends (going Down) or starts (going Up) less than a press away, the press scrolls only that far.
  Unit tests: `src/utils/answerBubbleNavigation.lastStep.test.ts` (with the change taken out, 13 of its 17 tests fail). Deck check owed, next Deck block: row **P78-SHORT-LAST-STEP**. Evidence for the finding `workshop:test-evidence/plan78-P78-FIRST-SECTION-LANDING.json`.

  **Closed 2026-10-01, passed on the Deck by the session's ruling (plan 78, Deck block 3d, build `9feef02e`, row P78-SHORT-LAST-STEP).** Three presses that moved less than 80 px: 39.4 px going Up (section top 88.5 against the panel top 88), 40.0 px going Down (section bottom 290.2 against the dock top 290.17) and 70.0 px going Down on a second answer (the same, 290.2); each within 1 px. The sections were 321 and 351 px tall (119 and 149 over the visible space), so the morning's exact case, a section 4 to 80 px over, did not come back in the answers; the driver marked that target case unclear and the session ruled the row passed on the three measured presses. Evidence `workshop:test-evidence/plan78-P78-SHORT-LAST-STEP.json`.

### A hidden block's opening mark glued onto a sentence is drawn as visible inline code (closed 2026-10-01)

- ★ `[reply]` **A hidden block's opening mark glued onto a sentence is drawn as visible inline code** — **VERIFY, fixed 2026-09-29 (plan 77 helper A, `0d805d37`). Was OPEN, found 2026-09-28
  by reading the code (plan 76 lane 1), not seen on the Deck.** For example "The```bonsai-spoiler …" on one line. Copy and Read
  aloud still hide it.
  It is now a real hidden block, while streaming too. The finished-answer half can be put on the Deck's screen by editing a saved chat file, the route row SUMUP-12 used (evidence `workshop:test-evidence/plan77-SUMUP-12.json`); live streaming still needs the model. Rests on unit tests so far. Deck check owed tonight by that route: row **P77-GLUED-SPOILER**.
  **2026-10-01 (plan 78, Deck block 3c, build `24cbbd6b`), UNCLEAR:** the control showed no cover, because the test chat's newest turn was a Deep Rock Galactic turn, a low-story game, where hidden blocks are shown plain by design. The glued text was not tried. Runs again in the next Deck block on a Hollow Knight turn. Evidence `workshop:test-evidence/plan78-P77-GLUED-SPOILER.json`.

  **Closed 2026-10-01, passed on the Deck from history, second try (plan 78, Deck block 3d, build `9feef02e`, row P77-GLUED-SPOILER).** The test chat's newest turn was a Hollow Knight question asked with no game running. Control: "Here is the fight.", one closed cover, "Good luck."; the made-up word absent, no backticks, no mark text. Glued: "Here is the fight.The" then one closed cover then "Good luck."; no mark text, no backtick, the made-up word hidden, one cover element; both reads the same. Covers the finished answer only; "while streaming" stays on unit tests. Evidence `workshop:test-evidence/plan78-P77-GLUED-SPOILER-try2.json`.

## Closed 2026-10-02 (plan 79, Deck block 2a, build `d810328b`)

- ★★ `[focus]` **Up and Down between the rating choices and the speaker button go to the wrong place** — **OPEN, found
  by the maintainer 2026-10-02.** Up from "Bad info" lands on the speaker button; it should land on "Helpful". Down from
  the speaker lands wrong too; it should land on "Wrong game or topic" (the choice under it).
  Screenshot of the layout `screenshots/DeckCapture_20261002_004918_game.png`.
  **Measured 2026-10-02:** reproduced. Up from "Bad info" lands on the speaker; Down from the speaker follows the last choice. Evidence `workshop:test-evidence/plan79-P79-M7-RATING-ROW.json`.
  **Closed 2026-10-02, passed on the Deck (row P79-M7-RATING-ROW; fix `749ff9dc`).** Up from "Bad info" landed on Helpful, Up from "Wrong game or topic" on "Not really", Down from the speaker on "Wrong game or topic" in 5 of 5 tries; the full walk had no dead press (one edge, Right from the last choice). Evidence `workshop:test-evidence/plan79-P79-M7-RATING-ROW-AFTER.json`.

- ★★ `[reply]` **A spoiler cover cut off by Clear shows the word "undefined" when opened** — **OPEN, found by the
  maintainer 2026-10-02 during their Clear-while-answering check.** The kept part of the answer ended inside a spoiler
  cover; opening the cover shows "undefined" instead of the words that had arrived (or nothing). The check itself
  passed: the answer was kept. Screenshot `screenshots/DeckCapture_20261002_003908_game.png`.
  **Measured 2026-10-02:** in the saved parrying chat the last answer (turn 177 of 178, stopped) ends with an opening hidden-block mark and no body. Evidence `workshop:test-evidence/plan79-P79-M4-UNDEFINED-READ.json`.
  **Closed 2026-10-02, passed on the Deck (row P79-UNDEFINED-COVER; fix `e065c41d`).** "undefined" appeared nowhere in the panel at three reads on the saved chat whose last answer ends in an opening mark with no body; the words before the cut showed and no empty cover was drawn at the end. Evidence `workshop:test-evidence/plan79-P79-UNDEFINED-COVER-AFTER.json`.

- ★★★ `[focus]` **Moving through the Show details chips puts the ring on the whole block, not the chip, and it
  jumps** — **OPEN, found by the maintainer 2026-10-02.** The ring is a wide box around the chips and the answer
  area under them, and its place jumps from press to press. It should sit on the one chip. Screenshots
  `screenshots/DeckCapture_20261002_005210_game.png`, `screenshots/DeckCapture_20261002_005227_game.png`.
  **Measured 2026-10-02:** reproduced. A box 290 px wide and 169 to 337 px tall, on 7 of 7 chip presses. Evidence `workshop:test-evidence/plan79-P79-M3-DETAILS-RING.json`.
  **Closed 2026-10-02, passed on the Deck by the session's ruling (row P79-M3-DETAILS-RING; fix `313377af`).** Seven chips each once both ways with the ring on the one chip (25 px); no tall frame. B on a chip closed the Show details section and put the ring on "Show details", the panel staying open; the session counted that as the pass. Evidence `workshop:test-evidence/plan79-P79-M3-DETAILS-RING-AFTER.json`.

## Closed 2026-10-02 (plan 79, Deck blocks 2b to 3a, builds `678aaa3d` and `6e297645`)

- ★★★ `[focus]` **The highlight goes invisible on some tabs, starting with Down from "Update AI & models"** — **VERIFY, half passed: fixed 2026-10-02 (plan 79, `aa07e4d5`, `d810328b`, `25511e75`). Was OPEN, found by the maintainer 2026-10-02.**
  Buttons that set their own fill hid Steam's ring; they now carry the plugin's ring class, and a guard test names every button still on the old way. **Ollama tab passed on the Deck (build `d810328b`):** 17 stops all fully visible, no dead press, a ring drawn on Manage AI models, both try-order buttons and all four Thinking choices (and on Browse models and Test connection too).
  **Still owed:** the Settings tab (6 buttons) and the Developer tab, fixed in `25511e75` after that build. Row **P79-OLLAMA-WALK**. Evidence `workshop:test-evidence/plan79-P79-OLLAMA-WALK-AFTER.json` (before: `plan79-P79-M2-*.json`).
  **Closed 2026-10-02, passed on the Deck (row P79-OLLAMA-WALK; fixes `aa07e4d5`, `d810328b`, `25511e75`).** The Ollama tab passed earlier (`plan79-P79-OLLAMA-WALK-AFTER.json`); the Settings and Developer tabs passed in `workshop:test-evidence/plan79-P79-RING-WALK-TABS.json`: every stop draws a ring or a highlight, including Browse models and Test connection. Weak spots (a thin grey frame on the accent button and "Reinstall voice engine", a white fill and no ring on the Steam Web API key field) are filed as their own Bugs entry.

- ★ `[focus]` **The question box showed no sign of the D-pad ring** — found by the Deck block 2b (no earlier entry). Before the fix the box looked the same with the ring on it, after walking onto it and after the X (`workshop:test-evidence/plan79-P79-X-RING-SAME.json`, build `678aaa3d`).
  **Closed 2026-10-02, passed on the Deck (row P79-QUESTION-BOX-RING; fix `26965c63`, build `6e297645`).** A white 2 px line (rgba 255,255,255,0.88, offset -2 px) on all four sides, gone after Up, drawn again when the answer lands the ring on the box. Evidence `workshop:test-evidence/plan79-P79-QUESTION-BOX-RING.json`.

- ★★ `[ask]` **After a spoken question and Stop, the X on the Ask bar does not clear the question** — **VERIFY, fixed 2026-10-02 (plan 79, `01ba0525`, `04161088`, `42615a6b`); failed its first Deck check. Was OPEN, found by the maintainer 2026-10-02 on the real microphone.**
  Emptying the box now ends dictation, the X hands the ring to the question box, and Ask ends listening. **Deck 2026-10-02 (build `d810328b`, typed question): the box empties and stays empty (still empty 30 s later), but no ring is drawn on the question box after the X, though focus is on it. FAIL for the ring;** a second round has not landed yet. A spoken question stays the maintainer's check (the rig cannot speak).
  Row **P79-X-AFTER-STOP**. Evidence `workshop:test-evidence/plan79-P79-X-AFTER-STOP-AFTER.json`. Tests: `src/components/MainTabUnifiedAskBar.stopRing.test.tsx`, `src/features/voice/voiceClearAfterStop.test.tsx`.
  **Closed 2026-10-02, passed on the Deck for a typed question, by the session's ruling (row P79-X-AFTER-STOP; fixes `01ba0525`, `04161088`, `42615a6b`, `26965c63`).** The box empties and stays empty (`plan79-P79-X-AFTER-STOP-AFTER.json`); the ring is drawn on the question box (`plan79-P79-QUESTION-BOX-RING.json`). Still owed, and the maintainer's: a spoken question with the real microphone.

- ★ `[layout]` **The bronze note card sits right on top of the suggestion chip, with no gap** — **VERIFY, second round landed 2026-10-02 (plan 79, `678aaa3d`; first try `26d298e1`). Was OPEN, found by the maintainer 2026-10-02.**
  The Deck measured the first try at 14.7 px between the card and the chip row (wanted 8), with the ring on the card, the chip and the question box: the turn slot added its own 6 px row gap to the spacer. The card and spacer now share one wrapper, so the room is exactly 8 px. The D-pad order card, chip, question box passed unchanged.
  Row **P79-M10-CARD-CHIP-GAP**: gap FAIL on the first try, re-check owed on the second. Evidence `workshop:test-evidence/plan79-P79-M10-CARD-CHIP-GAP-AFTER.json` (0 px before: `plan79-P79-M10-CARD-CHIP-GAP.json`). Test: `src/components/MainTabChatTranscript.kbNotesGap.test.tsx`.
  **Closed 2026-10-02, passed on the Deck (row P79-M10-CARD-CHIP-GAP; fixes `26d298e1`, `678aaa3d`).** 8.7 px with the ring on the card, on the chip and on the question box; order card, chip, question box. Evidence `workshop:test-evidence/plan79-P79-M10-CARD-CHIP-GAP-AFTER-try2.json`.

- ★★ `[focus]` **Down from "N earlier" stops on the question's Retry button before the question itself** — **VERIFY, second round landed 2026-10-02 (plan 79, `2134dcfd`, `8fa304eb`; first try `f7b90c1c`). Was OPEN, found by the maintainer 2026-10-02.**
  First try, Deck 2026-10-02 (build `d810328b`): none of 6 Down presses landed on Retry, and Left reached it with Right coming back, but **Up from the question text still landed on Retry (2 of 2 tries).** Second round: the question text now claims Up and hands the ring to whatever is drawn above the row, and Down from the chat row goes to the first question's text, not its Retry.
  Row **P79-M8-EARLIER-RETRY**: Up half FAIL, re-check owed on the second round. Evidence `workshop:test-evidence/plan79-P79-M8-EARLIER-RETRY-AFTER.json`. Tests: `src/components/MainTabChatTranscript.retryNotAStop.test.tsx`, `src/components/MainTab.chatRowDownRetry.test.tsx`.
  **Closed 2026-10-02, passed on the Deck (row P79-M8-EARLIER-RETRY; fixes `f7b90c1c`, `2134dcfd`, `8fa304eb`).** None of 6 Down and 6 Up presses landed on Retry; Left reaches it and Right comes back; in a one-question chat Down from the chat row lands on the question text. Evidence `workshop:test-evidence/plan79-P79-M8-EARLIER-RETRY-AFTER-try2.json`, `plan79-P79-SHORT-CHAT-DOWN.json`.

- ★★ `[layout]` **In the AI models box, going all the way down and back up leaves the top model half hidden** — **VERIFY, second round landed 2026-10-02 (plan 79, `e25be22e`; first try `084900c4`). Was OPEN, found by the maintainer 2026-10-02.**
  First try, Deck 2026-10-02 (build `d810328b`): on the way down every model row was whole below the list's column header, and B put the ring back on Manage AI models, but **Up onto the first model left the list scrolled 41 px, with 15 of its 35 px behind the header (FAIL).** Second round: when a model row takes the ring the plugin measures it against the header and scrolls the list itself.
  Row **P79-M9-MODELS-BOX**: re-check owed on the second round. Evidence `workshop:test-evidence/plan79-P79-M9-MODELS-BOX-AFTER.json`. Test: `src/components/PullModelsModal.listScroll.test.tsx`.
  **Closed 2026-10-02, passed on the Deck (row P79-M9-MODELS-BOX; fixes `084900c4`, `e25be22e`).** First model 26.0 px below the column header on the way back up, nothing hidden; list at the top at Filters; B returns the ring to Manage AI models. Evidence `workshop:test-evidence/plan79-P79-M9-MODELS-BOX-AFTER-try2.json`.

- ★ `[chat]` **The "Delete chat slot?" box opens with the highlight on Delete, so an A pressed by habit deletes the chat** — **OPEN, seen 2026-10-02 (plan 79, Deck).**
  Opened from the chat row's bin, the first focus read was on Delete, not Cancel. The session pressed B only, so nothing was deleted. No fix has landed yet.
  Evidence `workshop:test-evidence/plan79-P79-CHAT-ROW-BUTTONS.json` (step 4).
  **Closed 2026-10-02, passed on the Deck (row P79-CHAT-ROW-BUTTONS; fix `a24a84e3`).** The box opens with the ring on "Keep chat"; A there closes it and the chat is still there. Evidence `workshop:test-evidence/plan79-P79-CHAT-ROW-BUTTONS-try2.json`.

- ★ `[chips]` **A preset chip has a bright blue underline that is too distracting** — **VERIFY, fixed in
  `895cf0a`.** Measured on the Deck 2026-09-23: the line's strength reads 0.55, as intended, and is drawn
  only while the ring is on the chip. Row **CHIP-UNDERLINE-BYEYE-01**. Owed: **a by-eye check by the
  maintainer**, from `workshop:test-evidence/plan64-BYEYE-01-preset-chip.png`. This line is the chip's only
  highlight cue left, since Steam's own white ring has been clipped off chips since 2026-09-01, so it must
  stay clearly visible, not just calmer.
  **Closed 2026-10-02, replaced by the soft blue fill (`27172839`); no check was run on the underline.** The underline no longer exists. Row CHIP-UNDERLINE-BYEYE-01 is closed with it. The fill: row P79-CHIP-SOFT-FILL, `workshop:test-evidence/plan79-P79-CHIP-SOFT-FILL.json`.

- ★ `[chips]` **A preset chip's icon and its text are coloured the same way** — **VERIFY, fixed in `895cf0a`.**
  Measured on the Deck 2026-09-23: the label colour reads rgb(196,211,226) at rest and rgb(220,235,248) with
  the ring on the chip. Row **CHIP-COLOR-BYEYE-01**. Owed: **a by-eye check by the maintainer**, from
  `workshop:test-evidence/plan64-BYEYE-01-preset-chip.png` — a model cannot judge pixels.
  **Closed 2026-10-02, closed with the underline entry (row CHIP-COLOR-BYEYE-01).** Its by-eye check was against a screenshot of the old bar highlight, which the soft fill replaced; the label colour under the new fill was not measured.

- ★★ `[reply]` **A button pressed under an answer keeps that answer's game** — the maintainer's add-on (D122), built as `50391367`; no earlier roadmap entry. A question naming a protected story game, asked while a no-story game runs, uses the named game's notes and spoiler covers for that turn; a choice button or a refine chip pressed under that answer now does the same.
  **Closed 2026-10-02, passed on the Deck (row P79-BUTTON-KEEPS-GAME).** Hollow Knight asked about with Deep Rock Galactic: Survivor running: the choice button (build `678aaa3d`) and the refine chip "Bad info" (build `6e297645`) both used Hollow Knight's notes and spoiler profile (protect_progression); a typed follow-up naming no game used Deep Rock's notes and profile. For the maintainer to judge: the turn's own game field still names Deep Rock, and no spoiler covers were drawn on either follow-up. Evidence `workshop:test-evidence/plan79-P79-BUTTON-KEEPS-GAME.json`, `plan79-P79-BUTTON-KEEPS-GAME-try2.json`.

## Closed 2026-10-02 (plan 79, Deck blocks 3b and 4, builds `c98f749e` and `49fc8894`)

_Copied line for line from the roadmap's Bugs and Verify entries, with the closing note added._

- ★ `[focus]` **Opening or closing a day line in the "N earlier" list drops the ring for one press** — **OPEN, seen on the Deck 2026-10-02 (plan 79, build `6e297645`).**
  After A or B on a day line nothing holds the ring, so the next Down or Up only puts it back on the same line and the walk loses a press. On the "N earlier" line itself the ring stays. No fix has landed yet.
  Evidence `workshop:test-evidence/plan79-P79-EARLIER-BY-DAY.json`.
  **Closed 2026-10-02, passed on the Deck (row P79-DAY-LINE-RING; fix `c98f749e`, build `c98f749e`).** A on "N earlier" and on each of the three day lines (Wed 30 Sep, Yesterday, Today) left the ring on the line; one Down went to its first question and one Up back to the line; B closed the line with the ring still on it, and Up from there reached the line above. Evidence `workshop:test-evidence/plan79-P79-DAY-LINE-RING.json`.

- ★ `[focus]` **In an answer with two spoiler covers, the last section under the second cover is a stop going Down but is skipped going Up** — **OPEN, seen on the Deck 2026-10-02 (plan 79, build `6e297645`), with a game running and without.**
  Up from the choice buttons goes straight to the second cover; Down visits that section first. The maintainer's rule (D120 item 6) is that both directions visit the same stops. Looks like the same shape as the underlined-words entry above, with a cover in front of the section. No fix has landed yet.
  Evidence `workshop:test-evidence/plan79-QA-FREE-PLAY-01-NOGAME-b3a.json`, `plan79-QA-FREE-PLAY-01-GAME-b3a.json`.
  **Closed 2026-10-02, passed on the Deck (row P79-UP-MIRRORS-DOWN-SPOILER; fix `c1efd8e8`, build `49fc8894`).** Up visited the same stops as Down in reverse, including the last section under the second cover, none twice, Retry never a stop, no cover pressed. On the way up section 1 was 67 percent visible, where Down showed it whole. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-SPOILER.json`.

- ★ `[focus]` **With "N earlier" opened, Up from the chip row jumps to the open turn at the top and skips the collapsed question rows that Down visits one by one** — **OPEN, found 2026-10-02 (plan 79, Deck).**
  87 collapsed rows in the test chat: Down visits each, Up none. Evidence `workshop:test-evidence/plan79-ONBUTTONDOWN-AUDIT-01.json`.
  **Closed 2026-10-02, passed on the Deck for the order (row P79-UP-MIRRORS-DOWN-NEWEST-CLOSED; fixes `945bcd65`, `c1efd8e8`, build `49fc8894`).** Up visited the Down stops in reverse, the newest question's row first after the chip, none twice, never Retry. The last answer section was 0 percent visible on that Up walk: filed as its own bug. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-NEWEST-CLOSED.json`.

- ★★ `[focus]` **Up from the question box skips rows when the newest question is closed and an older one is open** — **OPEN, found 2026-10-02 by helper Y (plan 79) while building the list grouped by day; not seen on the Deck.**
  Up lands on the open older question's Show details, past the rows between. Not fixed yet. No evidence file; the nearest Deck sighting is the entry above about "N earlier" (`workshop:test-evidence/plan79-ONBUTTONDOWN-AUDIT-01.json`).
  **Closed 2026-10-02, passed on the Deck (row P79-UP-MIRRORS-DOWN-NEWEST-CLOSED; fix `945bcd65`, build `49fc8894`).** Up from the question box landed on the chip, then on the newest question's row, with the older questions' rows after it. Same evidence as the entry above.

- ★ `[ui]` **The two Clear boxes in Settings open on the button that clears nothing** — **VERIFY, built 2026-10-02 (plan 79, `06a22276`).** "Clear session cache?" and "Clear all plugin data?" had the clearing on the button Steam puts the ring on, so an A pressed by habit cleared. Now that button reads "Keep cache" or "Keep my data", the clearing sits on the middle button, and B and Cancel change nothing.
  Test: `src/components/SettingsTab.clearBoxes.test.tsx`. Deck check owed: row **P79-CLEAR-BOXES-SAFE** (open each box from its Clear button, the ring is on the keep button, B closes it and nothing is cleared). Not run on the Deck yet.
  **Closed 2026-10-02, passed on the Deck (row P79-CLEAR-BOXES-SAFE; build `c98f749e`).** "Clear session cache?" opened on "Keep cache", A closed it and the chat was still there; "Clear all plugin data?" opened on "Keep my data", B closed it, the settings file had 0 differing keys. B on the second box also moved the panel to Main (filed under Bugs). Evidence `workshop:test-evidence/plan79-P79-SETTINGS-CLEAR-BOXES.json`.

- ★ `[ollama]` **The "Large model - continue?" box opens on the button that queues nothing** — **VERIFY, built 2026-10-02 (plan 79, `bd799953`).** The box had "Pull anyway" where Steam puts the ring, so an A pressed by habit queued a big download. Now that button reads "Not now", "Pull anyway" sits on the middle button, and B and Cancel change nothing.
  Test: `src/hooks/usePullModelToggleSelection.safeFirst.test.tsx`. Deck check owed: row **P79-BIG-MODEL-BOX-SAFE** (select a model too big for the Deck so the box opens, the ring is on "Not now", B closes it and nothing queues). Not run on the Deck yet.
  **Closed 2026-10-02, passed on the Deck (row P79-BIG-MODEL-BOX-SAFE; build `c98f749e`).** qwen2.5:14b (8.4 GB) opened the box with the ring on "Not now"; A closed it, nothing was selected and no pull started, the installed models and their sizes were unchanged. For the visit the box's "Essentials only" list filter was turned off (not saved). Evidence `workshop:test-evidence/plan79-P79-BIG-DOWNLOAD-BOX.json`.

## Closed 2026-10-02 (plan 79, Deck block 4b, build `156baf42`)

_Copied line for line from the roadmap's Bugs entries, with the closing note added._

- ★ `[focus]` **Around underlined words, Up is not always the reverse of Down** — **PARTIAL, first seen 2026-10-01 (plan 78, Deck block 3b); the skipping was fixed 2026-10-02 (plan 79, `5c78fdbc`, `c1efd8e8`).**
  Both underlined words in an answer are now stops going Up as well as Down, none skipped, none twice (Deck 2026-10-02, build `49fc8894`, Deep Rock Galactic: Survivor running). What is left: after a Down walk, the Up walk visits the whole answer section before the two words, where Down visits the section first. The first Up walk, from Ask, did mirror it, so the order depends on how far the panel is scrolled. The maintainer's rule (D120 item 6) is that both directions visit the same stops. No fix has landed yet for this part.
  Row **P79-UP-MIRRORS-DOWN-WORDS**. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-WORDS.json`. Older note and the first cause: [roadmap-details.md](../roadmap-details.md#around-underlined-words-up-is-not-always-the-reverse-of-down).
  **Closed 2026-10-02, passed on the Deck (row P79-UP-MIRRORS-DOWN-WORDS; fixes `5c78fdbc`, `c1efd8e8`, `156baf42`, build `156baf42`).** With Deep Rock Galactic: Survivor running, both underlined words (overclocks, Overclocks) were stops going Down and going Up, none twice, Retry never. Both Up walks, straight after the Down walk and from Ask, were the Down walk reversed. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-WORDS-try2.json`.

- ★★ `[focus]` **Walking Up into an answer from below can leave its last section behind the question box** — **OPEN, seen on the Deck 2026-10-02 (plan 79, build `49fc8894`).**
  With the newest question closed and older ones open, the Up walk stopped on the answer's last section with none of it showing (0 percent), and the section above it was 67 percent hidden. The Down walk showed the same section 78 percent visible. Likely brought in by the Up fix `c1efd8e8`. No fix has landed yet.
  Row **P79-UP-MIRRORS-DOWN-NEWEST-CLOSED**. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-NEWEST-CLOSED.json`.
  **Closed 2026-10-02, passed on the Deck (row P79-UP-MIRRORS-DOWN-NEWEST-CLOSED; fix `17a54809`, build `156baf42`).** The Up landing is placed again after Steam's glide. Three answers: every Up landing wholly in view (bottoms 232, 204 and 236 against the dock at 290). With the newest question closed, the order still passes and the last section sits just above the dock. Evidence `workshop:test-evidence/plan79-P79-UP-LANDING-VISIBLE.json`, `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-NEWEST-CLOSED-try2.json`.


## Closed 2026-10-03 (plan 80, moved from Verify)

_Copied line for line from the roadmap's Verify entries, nothing reworded, with the closing note added at the end of each._

- ★★ `[chips]` **The game's own chip never came back, and the chips turned over too slowly** — **VERIFY, fixed 2026-09-30 (plan 78 helper F, `092517c1`, `5e3e0f7e`). Was OPEN, failed on the Deck 2026-09-26 (plan 70, rows PHASE4-CHIPS-01 and CHIP-ROTATION-01).**
  One rule now decides which chip comes next in all four styles, and one rule decides how long a chip stays (one chip about 7 seconds a turn, two chips about 10 in each spot). The cause and the rules in full: [roadmap-details.md](../roadmap-details.md#the-games-own-chip-never-came-back-and-the-chips-turned-over-too-slowly).
  The maintainer's calls: D121 items 9 and 10. Deck rows **P78-TIP-CHIP** and **P78-CHIP-PACE**: both passed on the Deck 2026-10-01. Still owed: the maintainer's own look at the pace and their pick from the preview page.
  **2026-10-01 (plan 78, Deck block 1): both Deck rows passed.** The numbers: [roadmap-details.md](../roadmap-details.md#the-games-own-chip-never-came-back-and-the-chips-turned-over-too-slowly).
  **Closed 2026-10-01 on the Deck, moved here 2026-10-03 (plan 80):** both rows passed (rows P78-TIP-CHIP and P78-CHIP-PACE; evidence `workshop:test-evidence/plan78-P78-TIP-CHIP-try2.json`, `workshop:test-evidence/plan78-P78-CHIP-PACE-try2.json`). Still owed to the maintainer: their own look at the pace and their pick from the preview page.

- ★ `[reply]` **Quit or switch games while a Strategy answer writes, and the old game's checklist is drawn under it** — **VERIFY, fixed 2026-09-30 (plan 78 helper L, `a92cabe4`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The checklist is now drawn only if the answer's game is still the running game. It is still saved under the game it was for, with no ticks borrowed from another game's list.
  Proven by unit tests only (in `src/hooks/useBonsaiAskOrchestration.afterAnswer.test.ts`); there is no Deck row, because it cannot be made to happen reliably. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (finding 3).
  **Closed 2026-10-03 (plan 80), on its unit tests, by the maintainer's call recorded under D123 (answers to the review's questions).** No Deck row exists.

## Closed 2026-10-03 (plan 81, moved from Bugs)

_Copied line for line from the roadmap's Bugs entry, nothing reworded, with the closing note added at the end._

- ★ `[focus]` **Steam's own scroll keeps a top margin even for a stop already on screen, which the test setup does not model** — **OPEN, found 2026-09-30 in the test setup (plan 78 helper D), not seen on the Deck.**
  On the Deck a cover the walk placed at y 104 ended at y 204. No player-visible fault is known; this is a note so the next walk fix knows. Found beside `84cc0029`.
  **Closed 2026-10-03 (plan 81), test setup only, no Deck check owed.** Fix `0e885c77`: the test setup can now model Steam's 116 px top margin (an option, off by default), so a small stop lying wholly above y 204 is carried to 204, as the Deck measured. Switched on for every walk, 18 older walk tests fail, all with the dock at 262 (a higher dock than the Deck's 290): a small section carried to 204 is then cut off by that dock. Proof: `src/utils/answerBubbleNavigation.steamTopMargin.test.ts` reproduces the landings in `workshop:test-evidence/plan78-P78-DOWN-SHORT-SECTION.json`.

## Closed 2026-10-03 (plan 81, Deck block 2a, moved from Verify)

_Copied line for line from the roadmap's Verify entries, nothing reworded, with the closing note added at the end of each._

- ★ `[focus]` **Dismissing the troubleshooting hint hands the ring to the chip's slot, not to chips that are hidden** — **VERIFY, fixed 2026-10-02 (plan 79, `312a1933`). Was OPEN, found 2026-10-02 by reading the code (plan 79, Show details helper).**
  Before, the ring went to the chip row by name, so it could land on hidden chips while the Show details line held the slot; now it goes to the slot above the question box.
  Deck check owed: row **P79-HINT-DISMISS-SLOT**. It could not run on 2026-10-02 (build `49fc8894`): no troubleshooting hint was on screen, twice. Evidence `workshop:test-evidence/plan79-P79-HINT-DISMISS-SLOT.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2a, build `afd2f444`; row P79-HINT-DISMISS-SLOT).** With the permission switch off, the hint "Troubleshooting Ask detected" showed Open Permissions and Dismiss. A on Dismiss took the hint away and the ring landed on the first chip of the slot above the question box ("How do I start a new named chat?", its bottom edge 306 above the question box top 309), wholly inside the panel and not on a hidden chip. That chip's focus is drawn as a cyan fill (rgba 56,189,248,0.2); its computed outline is none, so it is not a white outline. Evidence `workshop:test-evidence/plan81-P79-HINT-DISMISS-SLOT.json` (+ .png).

- ★ `[focus]` **When the Steam settings list above the question box closes while the ring is on one of its rows, the ring vanishes until the next press** — **VERIFY, fixed 2026-10-02 (plan 79, `8c8fffb0`). Was OPEN, found 2026-10-02 (plan 79, Deck).**
  The plugin now asks where the ring is while the screen draws, and when the list closes the question box takes the ring through Steam's own hand-over. Test: `src/components/MainTabUnifiedAskBar.settingsCardRingOnHide.test.tsx`.
  Deck check owed: row **P79-SETTINGS-LIST-RING**. Not run as written. Close case seen on the Deck 2026-10-02 (build `678aaa3d`, route F): the list closed by itself and the ring moved onto the question box (`workshop:test-evidence/plan79-P79-TRAP-ROUTES-AFTER.json`). Before: `workshop:test-evidence/plan79-P79-M1-TRAP-try3.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2a, build `afd2f444`; row P79-SETTINGS-LIST-RING).** The ring was on the settings-list row "QAM > Brightness". The box was emptied from outside; the list was gone and focus was on the question input with a 2 px solid white outline (screenshot shows the ring), and one Down landed on Ask. The read after the clear was taken a few seconds later, so "at once" is shown by the ring being there on the first read, not by a timed measurement. Evidence `workshop:test-evidence/plan81-P79-SETTINGS-LIST-RING.json` (+ .png).

- ★ `[reply]` **A power question's answer often has no number in it** — **VERIFY, fixed 2026-10-02 (plan 79, `7ef1d70f`). Was OPEN, found 2026-09-27 (plan 72), narrowed 2026-09-30 (plan 78 helper I).**
  Power, battery, TDP and frame-cap questions now get the Quick Access tuning instructions, so the answer carries a TDP in watts, a frame cap and a refresh rate. Measured on this PC only (in the commit message, no evidence file), 10 questions three times each: answers with a number you can set went from 3 of 30 to 27 of 30. Tests: `tests/test_power_question_instructions.py`, `tests/test_ollama_service.py`.
  Deck check owed: row **P79-POWER-NUMBERS** (ask a battery question, the answer holds a number you can set). Not run on the Deck.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2a, build `afd2f444`; row P79-POWER-NUMBERS).** Strategy mode, no game. "How can I make my battery last longer when I play?" answered with 6 W, 10 or 12 W for heavy games, and 60 or 40 FPS; "What TDP should I use?" answered with 6 W and 10 or 15 W. Evidence `workshop:test-evidence/plan81-P79-POWER-NUMBERS.json`.

## Closed 2026-10-03 (plan 81, Deck blocks 2c and 3a, moved from Verify)

_Copied line for line from the roadmap's Verify entries, nothing reworded, with the closing note added at the end of each._

- ★★ `[ask]` **The chat summary reads oddly in places** — **VERIFY, fixed 2026-09-30 (plan 78 helper H, `569abd5f`, `318c0da3`). Was OPEN, found 2026-09-25 (plan 68).**
  The "What the AI remembers" card no longer shows a Game line naming something that is not a game, and no longer shows lines that say nothing. English summaries only. Measured on this PC, 45 summaries: a non-game on the Game line in 24 before, 0 after; real lines lost, 0. Unit tests: `tests/test_chat_summary_tidy.py`.
  Deck row **P78-SUMUP-WORDING**: the no-non-game half passed 2026-10-01. **2026-10-02 (plan 79, build `f0a4f2c4`), UNCLEAR for the in-a-game half:** the Sum up button stayed greyed, so no card was made; that half rests on its unit tests. Evidence `workshop:test-evidence/plan79-P78-SUMUP-WORDING.json`.
  Older note (2026-10-01): [roadmap-details.md](../roadmap-details.md#the-chat-summary-reads-oddly-in-places).
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2c, build `afd2f444`; row P78-SUMUP-WORDING).** The test chat's summary was cleared and its game set to Deep Rock Galactic: Survivor; the Sum up button read "Sum up this chat" (not greyed) and made a card whose Games line began with Deep Rock Galactic: Survivor; all five names on it were games and every line held a sentence of content. Caveat: the same chat summed up without its own game gave the same Games order (also alphabetical), so "the chat's own game first" is not shown separately. The "Done:" line was generic but said something. Evidence `workshop:test-evidence/plan81-P78-SUMUP-WORDING.json`.

- ★ `[focus]` **Some controls get only a thin grey frame, and the Steam Web API key field gets no ring** — **VERIFY, fixed 2026-10-03 (plan 81, `0469319c`). Was OPEN, seen on the Deck 2026-10-02 (plan 79, build `678aaa3d`).**
  The accent intensity button, "Reinstall voice engine", the two voice model rows and the Steam Web API key field now show the same white ring as every other stop. Before, on the Settings tab the first four showed a thin grey frame dimmer than the white ring, and on the Developer tab the key field turned white with no ring. Test: `src/components/SettingsDeveloperWrappedRing.test.tsx`.
  Deck check owed: row **P81-RING-WALK-SETTINGS-DEV**. Evidence from before the fix `workshop:test-evidence/plan79-P79-RING-WALK-TABS.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3a, build `5eca4271`; row P81-RING-WALK-SETTINGS-DEV).** Walked with direction presses only. The accent intensity button, "Reinstall voice engine", the tiny.en row and the base.en row each had one white ring (computed outline 2px solid rgba(255,255,255,0.88); screenshots show one ring and no grey frame). The Steam Web API key field read the same computed outline; outline only, no screenshot, value never read. The two knowledge-base buttons on the Ollama tab show one ring with none on their wrappers. Found, not part of this row: "Apply UI scale" has the browser's default outline in its computed style (a screenshot shows a white double ring in one frame) and "Jump to Steam Input (running game)" has none; both are on the roadmap's "Focus ring styling is inconsistent" entry. Evidence `workshop:test-evidence/plan81-P81-RING-WALK-SETTINGS-DEV.json` (+ .png).

- ★ `[ui]` **B on the "Clear all plugin data?" box also takes the panel from Settings back to Main** — **VERIFY, fixed 2026-10-03 (plan 81, `b6f4d03a`). Was OPEN, seen on the Deck 2026-10-02 (plan 79, build `c98f749e`).**
  The "Clear all data..." button did not tell the plugin which tab to return to (the "Clear cache" button always did), so every way of closing the box (B, Cancel, Keep my data) went back to Main. Test: `src/components/SettingsTab.clearAllBack.test.tsx`.
  Measured again on the Deck before the fix (2026-10-03, build `afd2f444`): B on the Clear cache box stayed on Settings; B on the Clear all box went to Main with the ring on the tab bar, 3 of 3. Evidence `workshop:test-evidence/plan81-P81-M-A-CLEAR-BOX.json`, `workshop:test-evidence/plan79-P79-SETTINGS-CLEAR-BOXES.json`.
  Deck check owed: row **P81-CLEAR-ALL-STAYS**.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3a, build `5eca4271`; row P81-CLEAR-ALL-STAYS).** B three times, A on "Keep my data" and A on "Cancel" each closed the box; the Settings tab was still showing and the ring was back on "Clear all data..." each time. The settings file differed from the backup in one key only (the try order, changed by an earlier step), so nothing was cleared. Evidence `workshop:test-evidence/plan81-P81-CLEAR-ALL-STAYS.json` (+ .png).

- ★★ `[reply]` **After a choice button under a Strategy answer, the AI can be told it is a first question, so the step checklist never comes** — **VERIFY, fixed 2026-10-03 (plan 81, `83bec1ad`). Was OPEN, found 2026-10-03 by reading the code (plan 81), not seen on the Deck.**
  When the chat remembers a subject, the reminder now goes after a choice button's follow-up instead of in front of it, so the AI gets the follow-up instructions (coaching and a step checklist, no new choice menu). Likely why the checklist never showed on the Deck in four tries. Test: `tests/test_game_ai_request_strategy_followup_prompt.py`.
  Deck check owed: row **P81-CHOICE-GETS-CHECKLIST**. Related: the entry below, "A Strategy checklist that arrives while the panel is closed ..." (row P78-REOPEN-CHECKLIST). A typed follow-up has a related fault (Bugs, ★).
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3a, build `5eca4271`; row P81-CHOICE-GETS-CHECKLIST).** Strategy mode, knowledge base on, "How do I beat the Soul Master in Hollow Knight?" gave two choice buttons; A on the first gave a follow-up (about 48 s) that drew a step checklist ("Soul Master Dodging and Attacking", five item rows) and no new choice buttons, on the first try. Evidence `workshop:test-evidence/plan81-P81-CHOICE-GETS-CHECKLIST.json`.

- ★ `[focus]` **The plugin's own claim of the ring when the panel reopens may not run after a switch between Quick Access tabs** — **VERIFY, fixed 2026-10-03 (plan 81, `9493b0d9`). Was OPEN, found 2026-10-02 while fixing the trap (plan 79); seen on the Deck 2026-10-03 (build `afd2f444`).**
  After coming back to the Decky tab and pressing Right into the panel (the ring first lands on Decky's back arrow), the ring now goes to the question box. Resting on the Decky tab icon is left alone, and walking Up to the back arrow on purpose is never undone. Before: in 6 of 6 returns the ring sat on Decky's back arrow (`workshop:test-evidence/plan81-P81-LOOK-QAM-TAB-SWITCH.json`). Test: `src/hooks/useAskBarInitialRingClaim.tabReturn.test.ts`.
  Deck check owed: row **P81-TAB-SWITCH-RING**.
  **Closed 2026-10-03, passed on the Deck for the route through Decky's back arrow (plan 81, Deck block 3a, build `5eca4271`; row P81-TAB-SWITCH-RING).** The ring stayed on the Decky tab icon for 2 s in all 5 cycles; Right into the panel put a drawn ring on the question box in the 4 cycles that left through the back arrow (one cycle left by another route and was not counted); Up to the back arrow on purpose stayed there for 3 s. A fresh close and open of Quick Access put the ring on bonsAI's tab bar 3 of 3 times; that is filed as its own bug. Evidence `workshop:test-evidence/plan81-P81-TAB-SWITCH-RING.json`, `workshop:test-evidence/plan81-P81-TAB-SWITCH-RING-reopen.json`.

- ★ `[ollama]` **A model taken off the PC leaves the saved try orders the next time the PC is tested** — the second half of the Verify entry "Removing a model on the Deck also drops its name from the saved try order, even when the AI runs on a PC that has the same model" (the first half returned to Bugs after it failed its Deck check).
  The maintainer's call 7 ([D124](../audit/maintainer-decisions-locked.md#d124--locked-2026-10-03-raised-2026-10-03--plan-81-the-final-bug-session-before-060-the-ten-calls)), `296acb28`, `682a2050`, `831eb950`: a model taken off the PC leaves the try order the next time the PC is tested (only when the Deck's own list can be read). Test: `tests/test_deck_try_order_cleanup_keeps_pc_names.py`. Deck check owed was: row **P81-PC-CLEANUP**.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3a, build `5eca4271`; row P81-PC-CLEANUP).** A copy of a model (p81-trial) made on the PC was moved to place 1 in the AI models box (saved text order 16 names); after it was removed on the PC and Test connection was run (31 models, was 32), the saved text order named 15 names, p81-trial was gone, gemma4:e2b-it-qat was still named and the other 14 names were unchanged. The vision order never held it. The file shows no name that only the Deck has in the order at that time, so that half rests on its unit tests. Later change, unit tests only: `2d90ef25` makes the clean-up also run when Ollama is not set up on the Deck at all. Evidence `workshop:test-evidence/plan81-P81-PC-CLEANUP.json`.

## Closed 2026-10-03 (plan 81, Deck block 3b, moved from Verify and Bugs)

_Copied line for line from the roadmap's Verify and Bugs entries (and, for the knowledge base, from roadmap-kb.md), nothing reworded, with the closing note added at the end of each._

- ★★★ `[layout]` **The chat summary card appears behind the dock until Down is pressed** — **PARTIAL, found 2026-09-25 (plan 68). Accepted as is for 0.6.0 (the maintainer, 2026-09-27; [plan 72 § 8](../../../bonsAI-workshop/planning/72-release-bug-session.md#8-known-issues-for-the-060-release-notes-final-2026-09-27)).**
  The card shows itself and one Down reaches it. Two more tries to hand over the ring failed on the Deck (`workshop:test-evidence/plan72-F7-SUMUP.json`, `plan72-F8-SUMUP.json`): Steam keeps the ring on the greyed "Sum up again". Named in the release notes.
  After the release: finish the hand-off or take the tries out of the code (they do no harm). Row F6-SUMUP. [Detail](roadmap-details-closed.md#the-chat-summary-card-appears-behind-the-dock-until-down-is-pressed).
  **2026-10-03 (plan 81):** the first measurement could not run (every chat with a summary showed "Sum up again" greyed; `workshop:test-evidence/plan81-P81-M-L-SUMUP.json`). A second try on a chat with its summary cleared (build `afd2f444`, no game) found the card **in view with no press**: its top at 171.6, about 118 px above the dock (290.2), unchanged for the 38 s watched. The "only 10.6 px" reading in that file was taken later, after a Down and an Up press. The ring still stayed on the greyed button. A test now pins the card's place (`3e86ed34`; no product change).
  Re-check owed: row **P81-M-L-SUMUP**. Evidence `workshop:test-evidence/plan81-P81-M-L-SUMUP-try2.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`; row P81-M-L-SUMUP).** The test chat's summary was cleared, then Sum up this chat, then no press. At 0.5 s, 2 s and 10 s after the card appeared the readings were identical: the ring on the greyed "Sum up again" (96.1-128.8, on screen), the card at 171.6-501.3 with its top 118.6 px above the dock (290.2) and its title line at 180.2-194.7. Then Down (the card, 88.2-417.9), Down (Rename, 7.5 px above the dock), Right (Keep), Left (Rename), Up (the card), Up ("Sum up again"): each press landed on a new place and nothing looped. A was never pressed on Rename or Keep. The ring still stays on the greyed button until Down, which the maintainer accepted for 0.6.0 (2026-09-27). Evidence `workshop:test-evidence/plan81-P81-M-L-SUMUP-try3.json` (+ .png).

- ★ `[focus]` **Walking Up onto a tall first answer section shows only its top third above the dock** — **VERIFY, fixed 2026-10-03 (plan 81, `5f8e92a0`). Was OPEN, seen on the Deck 2026-10-02 (plan 79, build `156baf42`).**
  Going Up from the first underlined word inside a section taller than the room, the section's top is now brought to the top of the panel, as walking Down leaves it. Before, on the Deck (2026-10-03, build `afd2f444`, Deep Rock running, a 525 px section): Up showed 19% (top 229, the pane did not scroll), Down 38%. Test: `src/utils/answerBubbleNavigation.tallUpFromWord.test.ts`.
  Deck check owed: row **P81-UP-TALL-SECTION**. Evidence from before the fix `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-WORDS-try2.json`, `workshop:test-evidence/plan81-P81-M-K2K3-GAME.json`.
  **Closed 2026-10-03, passed on the Deck for the tall case (plan 81, Deck block 3b, build `9e68bce1`, Deep Rock Galactic: Survivor running; row P81-UP-TALL-SECTION).** The two questions the row named made sections of at most 120 px (room 202.2 px), so they were not the case. The answer to "What do overclocks actually do in Deep Rock Galactic: Survivor, in two short paragraphs?" came as one section of 351 px with four underlined words. Down put the section's top 0.5 px under the pane top with 201.6 px showing; Up from its first underlined word landed the same way (top 0.5 px under the pane top, limit 4 px; 201.6 px showing) and the tooltip closed. Walking Down again: four words, four stops, each once in order, no loop. Evidence `workshop:test-evidence/plan81-P81-UP-TALL-SECTION.json`.

- ★ `[focus]` **An underlined game word's own tooltip can cover the word itself** — **VERIFY, fixed 2026-10-03 (plan 81, `50640ecb`). Was OPEN, seen once on the Deck 2026-10-02 (plan 79, build `49fc8894`), and again 2026-10-03 (build `afd2f444`).**
  The tooltip was placed once, from where the word stood before Steam scrolled it. It is now placed again after every scroll and checked again at 100, 300 and 900 ms: above the word if it fits, else below, never on it. Before: 3 of 14 stops over 5 answers had the tooltip over the word (100%, 100% and 52% of the word covered), always with the word low in the pane. Test: `src/components/DrgGlossaryTermChip.placement.test.tsx`.
  Deck check owed: row **P81-TOOLTIP-CLEAR-OF-WORD**. Evidence from before the fix `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-WORDS.json`, `plan79-P79-UP-MIRRORS-DOWN-WORDS-try2.json`, `workshop:test-evidence/plan81-P81-LOOK-TOOLTIP-WORDS.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`, Deep Rock Galactic: Survivor running; row P81-TOOLTIP-CLEAR-OF-WORD).** Three answers walked Down one press at a time, one read about a second after each press at an underlined word: 14 of 14 stops had 0 px between the word and its tooltip, and the tooltip lay inside the window above the dock (below the pane top 128, above the dock top 330.2) at every one, drawn above the word with a gap of 6 to 7 px. The second answer's question was reworded a little, because the exact text had been asked in block 1 and could come from the answer cache. Evidence `workshop:test-evidence/plan81-P81-TOOLTIP-CLEAR-OF-WORD.json`.

- ★ `[layout]` **The step that lifts a control clear of the dock moves it about 80 px too far** — **VERIFY, fixed 2026-10-03 (plan 81, `b812096b`). Was OPEN, measured 2026-10-01 (plan 78 helper D).**
  Controls under an answer (the choices, Helpful) now land 6 px above the dock instead of 86. Before, no game (Deck 2026-10-03, build `afd2f444`): choice A landed 171.8-203.8 and Helpful 176-204 with the dock at 290.17; every control was still fully visible. Test: `src/utils/answerBubbleNavigation.controlsLift.test.ts`.
  **Deck 2026-10-03 (build `5eca4271`), no game, PASSED:** going Down, choice A, choice B and Helpful each ended 6 px above the dock; nothing past the dock or under the header; Up was Down reversed (`workshop:test-evidence/plan81-P81-LIFT-6PX-nogame.json`). **Still owed:** the half with a game running (could not run: only 1687 to 2200 MB free, under the memory rule).
  Deck check owed: row **P81-LIFT-6PX**. Evidence from before the fix `workshop:test-evidence/plan78-P78-DOWN-SHORT-SECTION.json`, `workshop:test-evidence/plan81-P81-M-K2K3-NOGAME.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`, Deep Rock Galactic: Survivor running, dock top 330.2; row P81-LIFT-6PX).** Down 21 presses from "Show reasoning": choice A and choice B ended 6.4 px above the dock and Helpful 6.2 px (band 4 to 16). No stop's top was under the header. Some section and underlined-word boxes ended 0.3 to 0.6 px past the dock top (their own padding; not choices, not Helpful). The Up walk was not repeated with the game in this run; the no-game half (2026-10-03, build `5eca4271`) walked Up as the exact reverse. Evidence `workshop:test-evidence/plan81-P81-LIFT-6PX-game.json`, `plan81-P81-LIFT-6PX-nogame.json`.

- ★ `[ollama]` **Big models on a PC were not marked "Skipped: too big"** — **VERIFY, fixed 2026-10-03 (plan 81, `76f015d1`). Was OPEN, found on the Deck 2026-10-03 (build `afd2f444`).**
  With the Deck pointed at a PC, the AI models box did not know the sizes of the PC's models, so the three of 15 GB or more (qwen3.6:27b 17.4 GB, gemma4:26b and gemma-cursor 18.0 GB) showed an unknown size and an ordinary place, and none said "Skipped: too big". The size now comes from the PC's own list.
  Tests: `src/components/PullModelsModal.tryOrder.test.tsx` (fail without the fix), `tests/test_ollama_connection_test.py`, `tests/test_ollama_health_probe.py`. Deck check owed: the "too big" half of row **P79-MODELS-TRY-ORDER**. Evidence from before the fix `workshop:test-evidence/plan81-P79-MODELS-TRY-ORDER.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`; row P79-MODELS-TRY-ORDER, the "too big" half).** With the Deck pointed at the PC's real AI (Test connection: "Connected - Ollama v0.35.1 - 31 models"), the AI models box showed "Skipped: too big" on qwen3.6:27b (16 GB, place 11), gemma4:26b (17 GB, place 14) and gemma-cursor:latest (17 GB, place 12), and on no other PC model (3 labels counted). With "Allow high-VRAM models in routing" switched on inside the box there were 0 labels; switched off again, 3. B closed the box (Done was not pressed), the saved setting still read false, and the Deck was put back on its own AI. Evidence `workshop:test-evidence/plan81-P79-MODELS-TRY-ORDER-try2.json` (+ .png).

- ★★ `[reply]` **With "spoilers are okay", a live answer still showed a cover for a few seconds** — **VERIFY, fixed 2026-10-03 (plan 81, `5080bea2`). Was OPEN, found on the Deck 2026-10-03 (build `afd2f444`, with a prepared answer from a stand-in AI).**
  Asked with "spoilers are okay", the answer showed the "Spoiler hidden until complete" chip for about 2.25 s and then a tap-to-show cover for about 1.35 s before the plain text; only the finished answer was plain. The turn's consent reached the screen only in the finished result, so a live answer read the previous turn's flag. It is now published before the first word. Without the phrase nothing changes.
  Tests: `src/components/MainTabChatTranscript.liveConsent.test.tsx` (6 of 7 failed before the fix), `src/hooks/useBonsaiAskOrchestration.test.ts`, `tests/test_ollama_ask_service.py`, `tests/test_background_partial_state.py`. Deck check owed: the live half of row **CONST-SPOIL-CONSENT-01**. Evidence from before the fix `workshop:test-evidence/plan81-CONST-SPOIL-CONSENT-01-live.json`.
  **Closed 2026-10-03, passed on the Deck with a PREPARED answer from a stand-in AI (plan 81, Deck block 3b, build `9e68bce1`, second try; row CONST-SPOIL-CONSENT-01, live half).** The stand-in's words start with "[PREPARED TEST ANSWER]"; they are not the AI's own. Asked "Give me a plan for the next area in Hollow Knight, spoilers are okay." with a page watcher reading the chat every 250 ms: 0 reads with a "Spoiler hidden until complete" chip (0 of 115, and 0 of 149 up to 12 s after the answer finished), 0 "tap to show" covers from the moment the new question was on screen, and the story fact plain from the first read that held it (22.75 s into the run). The saved turn held consent true and one hidden block. The control, the same question without the consent words, was covered (a chip in 9 reads while it streamed, then a cover at every later read). Evidence `workshop:test-evidence/plan81-CONST-SPOIL-CONSENT-01-live-try2.json`.

- ★★ `[KB]` **Black Mesa's electrified-water question names two unrelated early-game notes** — **VERIFY, fixed 2026-10-03 (plan 81, `619842fd`). Was OPEN, found 2026-09-19.**
  Typing the game's name in a question no longer puts the game's generic notes first: the word search now leaves the game's name out, because inside one game's notes it told the search nothing. A start-of-game question ("just got hollow knight, where do I even start") keeps the generic note. On this PC the right note first went from 108 to 159 of 287 test questions, none lost from the first three.
  The answer test over the 13 questions whose notes changed: 102 to 105 of 195 facts kept (no drop); the two GTA V questions are lower (22 to 8 of 30) and the other 11 higher (80 to 97 of 165). [GTA V detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#black-mesas-electrified-water-question).
  Deck check owed: row **P81-KB-NOTES-FIRST**. Test: `tests/test_kb_typed_game_name_search.py`. Evidence from before the fix `workshop:test-evidence/plan64-BLACKMESA-WATER.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`; row P81-KB-NOTES-FIRST).** Test chat, Strategy mode, no game ("Context: no active game detected"), knowledge base on, the Deck's own AI. "black mesa how do i get across the electrified water" listed one note under the answer, "Crossing the electrified waste pools" (From bonsAI's own note), with no "(+1 more)", so it is the first. The list was read from the answer's text; A was not pressed on Show details. The plugin log held no matching line (the activity log is off on this Deck). The third question the row named ("just got hollow knight, where do I even start") was asked later, in block 4b (build `7e963807`, Strategy mode, no game): three notes attached and the first was "Starting out in Hollow Knight" (the log line and the notes block under the answer agree; 47 s, no spoiler cover, no "No close match" line). Evidence `workshop:test-evidence/plan81-P81-KB-NOTES-FIRST.json`, `workshop:test-evidence/plan81-P81-KB-NOTES-FIRST-try2.json`.

- ★★ `[KB]` **Questions with no real answer in the notes still get notes about the wrong subject** — **VERIFY for one case, fixed 2026-10-03 (plan 81, `2abaa0ae`). Was OPEN, found 2026-09-07, seen again 2026-09-26.**
  The "No close match" line now also shows when no word of the question is in any attached note; for the Black Mesa horse question it now shows (the notes still attach). On this PC it changes the line on none of the other 574 test asks, and the 0.65 cut-off is not moved. Portal 2 house buying and the Hades boss that does not exist have not been tried again. Catching these in general still costs twenty or more right answers elsewhere.
  Deck check owed: row **P81-KB-NOTES-FIRST**. Test: `tests/test_kb_no_close_match_lexical.py`. Evidence from before the fix `workshop:test-evidence/plan70-NO-CLOSE-MATCH-HK-02.json`. [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#wrong-subject-notes)
  **Closed 2026-10-03, passed on the Deck for the Black Mesa horse question (plan 81, Deck block 3b, build `9e68bce1`; row P81-KB-NOTES-FIRST).** "in black mesa how do I tame a horse" (Strategy mode, no game, knowledge base on) showed "No close match in my notes, this answer leans on the model's own knowledge." under the answer (48 s) and listed no note; the entry's text above says the notes still attach, but the Deck showed none listed. Only this case was tried: Portal 2 house buying and the Hades boss that does not exist were not tried again, and catching these in general still costs twenty or more right answers elsewhere. Evidence `workshop:test-evidence/plan81-P81-KB-NOTES-FIRST.json`.

- ★ `[KB]` **A game's own tip is found only by its own words** — **VERIFY, fixed 2026-10-03 (plan 81, `e78f0d6e`,
  `6f758ff0`). Was OPEN, found 2026-09-26, seen again 2026-09-27.** In Strategy and Expert mode a game's tip is now also
  found by meaning: "the words on screen look blurry" attaches Render Scale; the boss question and Speed mode are unchanged
  (Speed on purpose). Held-back measurements are identical before and after. Limits and numbers in the long notes. Deck
  check owed: row **P81-TIP-BY-MEANING**. Test `tests/test_kb_game_tip_meaning.py`. [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#flow-l7-findings)
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`, Deep Rock Galactic: Survivor running; row P81-TIP-BY-MEANING).** "the words on screen look blurry" (Deck's AI unloaded first, 8510 MB free): the notes block read "Display (+1 more) - From the shared Deck tips"; opened, it held two notes both titled "Display", the Render Scale tip first. "how do i beat the dreadnought" (model loaded, 3172 MB free): the notes block read "Glyphid Dreadnought - From bonsAI's own note", with no "(+1 more)" and no shared-tips note. The plugin log held no matching line. Evidence `workshop:test-evidence/plan81-P81-TIP-BY-MEANING.json`.

## Closed 2026-10-03 (plan 81 paperwork 5, moved from the watch list)

_Copied word for word from the watch list in roadmap-shelved.md, with the closing note added at the end of each._

- ★★ `[chat]` `[watching]` **A chat that is still writing does not look busy from another chat** — found 2026-09-18, seen
  three times, then not reproduced in two clean sessions, then **passed 2026-10-03** (plan 81, build `afd2f444`: 05a busy half, 06a, 06b).
  Open question: the other chat's Ask button read greyed while the first was writing (that check counted it as busy); which reading is right is open, no decision recorded. Evidence `workshop:test-evidence/plan81-CHAT-SLOTS-V3-05a-busyhalf.json`, `-06a.json`, `-06b.json`.
  [Detail](../roadmap-details.md#a-chat-that-is-still-writing-does-not-look-busy-from-another-chat).
  Unshelves when: a new sighting.
  **Closed 2026-10-03 (plan 81 paperwork 5):** passed on the Deck (CHAT-SLOTS-V3-05a busy half, 06a, 06b; build `afd2f444`), so it is off the watch list. The open question stays on the Named chat slots line in Done: which reading of the other chat's Ask button is right, ready or busy (no decision recorded). Evidence `workshop:test-evidence/plan81-CHAT-SLOTS-V3-05a-busyhalf.json`, `plan81-CHAT-SLOTS-V3-06a.json`, `plan81-CHAT-SLOTS-V3-06b.json`.

- ★ `[focus]` `[watching]` **With a game running, the dock's top measured the same as with none** — seen once, 2026-10-01
  (plan 78, block 3b): 290 both ways, where the test setup had assumed about 262 with a game. Evidence
  `workshop:test-evidence/plan78-QA-FREE-PLAY-01-GAME-try3.json`.
  Unshelves when: a new sighting.
  **Closed 2026-10-03 (plan 81 paperwork 5):** the dock's top is not the same with and without a game. On 2026-10-03 it read 330.2 with a game running and 290.2 without one (`workshop:test-evidence/plan81-P81-LIFT-6PX-game.json`, `plan81-P81-M-K2K3-GAME.json`; no game: `plan81-P81-M-K2K3-NOGAME.json`).

- ★ `[chips]` `[layout]` `[watching]` **The chip row is replaced by the answer's own Show details line when that line sits at the dock edge** — seen once,
  2026-10-03, block 3b (plan 81). It may be the designed behaviour of the details slot. Evidence `workshop:test-evidence/plan81-P79-LONG-CHIPS-game.json`.
  Unshelves when: a new sighting.
  **Removed from the watch list 2026-10-03 (plan 81 paperwork 5):** this is the designed behaviour of the details slot. It is now one clause on the roadmap's Verify entry "While reading an answer, the Show details line takes the suggestion chip's place".

## Closed 2026-10-03 (plan 81 paperwork 6, Deck block 4a, moved from Verify)

_Copied line for line from the roadmap's Verify entries, nothing reworded, with the closing note added at the end of each._

- ★ `[reply]` **After the release: the AI's own instructions write the hidden-block label in the odd shape** — **VERIFY, fixed 2026-10-03 (plan 81, `fbcd01cc`; the maintainer's call 7, [D124](../audit/maintainer-decisions-locked.md#d124--locked-2026-10-03-raised-2026-10-03--plan-81-the-final-bug-session-before-060-the-ten-calls)). Was OPEN, from plan 78 (helper N).**
  Reworded in five places so none shows the label between two sets of backticks. Measured on this PC with the Deck's model over the same story questions: answers with a cover went from 97 and 86 of 120 before to 116 and 107 of 120 after; the label shown as text 0 of 300 before and after. Side effect, a call for the maintainer, kept meanwhile: some harmless story-game questions now come with a cover too ("which weapon is easiest to start with" in Hades: 1 of 10 before, 8 of 10 after).
  **Deck count 2026-10-03 (plan 81, build `9e68bce1`, no game, real answers), under the line:** 5 of 12 story answers with a cover, line 9 (Hades 0 of 6, so all six Hades answers had none; Red Dead 2 of 3, Hollow Knight 3 of 3; the evidence file's own verdict reads FAIL for the count); no label shown as text (0 of 15); the harmless Hades weapon question had a cover 0 of 3 times. A side-by-side Deck count, old wording against new, decides keep or revert (the maintainer's call 7: kept only if covers do not drop). Evidence `workshop:test-evidence/plan81-P81-SPOILER-WORDING-COUNT.json`.
  Deck check owed: row **P81-SPOILER-WORDING-COUNT** (owed, with these numbers). Test: `tests/test_spoiler_label_wording.py`. PC measurement, no evidence file.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 4a; rows P81-SPOILER-WORDING-COUNT and P81-SPOILER-WORDING-AB).** The same nine story questions (three about the Hades ending, three about the Hades fury, three about the Red Dead ending) were asked on the old wording (a comparison build, no game) and on the new wording (build `7e963807`, no game). Answers with a cover: 2 of 9 on the old wording (Hades ending 1 of 3, Hades fury 0 of 3, Red Dead 1 of 3) and 4 of 9 on the new (Hades ending 1 of 3, Hades fury 0 of 3, Red Dead 2 of 3). The new wording is not worse, so the maintainer's call 7 rule (kept only if covers do not drop) is met and the new wording stays. The label never showed as text: 0 of 18 answers showed it, backticks or a tag. The Hades fury questions got no cover on either build. Block 3b (build `9e68bce1`) had read 5 of 12, Hades 0 of 6. **Correction to how block 4a counted:** the first count on screen searched for "Spoiler - tap to show" with a hyphen, but the cover is drawn with a long dash, so it read 0 of 18; the counts above come from the saved chat file (an answer with a cover holds one hidden block). The cover is drawn on saved hidden blocks: all three saved answers opened on the Deck drew it (a button "Spoiler — tap to show", above the dock) and none showed the hidden sentence as plain text. Evidence `workshop:test-evidence/plan81-P81-SPOILER-WORDING-AB.json`, `workshop:test-evidence/plan81-P81-COVER-DRAWN-LOOK.json` (+ `-rdr2-finish.png`, `-rdr2-ending.png`, `-hk-walk.png`).

- ★ `[focus]` **A fresh open of Quick Access puts the ring on bonsAI's tab bar, not the question box** — **VERIFY, fixed 2026-10-03 (plan 81, `18c26c61`). Was OPEN, seen 3 of 3 times on the Deck 2026-10-03 (build `5eca4271`).**
  In the first moments after Quick Access opens, the ring now goes to the question box when Steam parks it on bonsAI's tab bar or on Decky's header. Once the person moves it, it is left alone: Up to the tab bar right after an open stays there.
  Measured again before the fix (build `9e68bce1`): the ring sat on the tab bar ("Main tab") in 3 of 3 opens, from the first moment, unchanged at 300 ms and at 2 s (`workshop:test-evidence/plan81-P81-OPEN-RING-LOOK.json` + .png).
  Deck check owed: row **P81-OPEN-RING**. Test: `src/hooks/useAskBarInitialRingClaim.freshOpen.test.ts`. Earlier evidence `workshop:test-evidence/plan81-P81-TAB-SWITCH-RING-reopen.json`, `workshop:test-evidence/plan81-P81-TAB-SWITCH-RING.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 4a, build `7e963807`; row P81-OPEN-RING).** Three fresh opens with no press between: the ring was on the question box (a drawn 2 px white outline) at 300 ms and at 2 s every time; for the first 70 to 144 ms after the panel appeared it sat on the tab bar, then moved to the question box on its own. Up from the question box took 11 presses to reach the tab bar (not one press), and the ring stayed there for 3 s; a switch to another Quick Access tab and back, then Right, ended on the question box. The file's own verdict also reads UNCLEAR for the runbook's wording ("Up right after an open" was not tested as written). Evidence `workshop:test-evidence/plan81-P81-OPEN-RING.json`.

- ★ `[ollama]` **Removing a model on the Deck also drops its name from the saved try order, even when the AI runs on a PC that has the same model** — **VERIFY, fixed again 2026-10-03 (plan 81, `d2568cbd`, `302caf6a`). Was OPEN: the first fix (`ca3ad446`, `9d5d7ee8`) FAILED its Deck check (build `5eca4271`).**
  Cause: the AI models box refreshed its list right after a removal, and that refresh trimmed the saved order without asking the PC; it now sends the PC address too. Also: when a known PC does not answer, the trim drops nothing (this half is **tests only**).
  Before: removing qwen2.5:3b on the Deck, with the PC address in the PC field and the PC listing the same model, also took it out of the saved text order (`workshop:test-evidence/plan81-P81-REMOVE-KEEPS-PC-PLACE.json`). The other half of the 2026-10-03 change, a model taken off the PC leaving the try order, passed (see Done).
  Deck check owed: row **P81-REMOVE-KEEPS-PC-PLACE** (owed again). Tests: `src/components/PullModelsModal.removeKeepsPcName.test.tsx`, `tests/test_deck_try_order_cleanup_keeps_pc_names.py`.
  **Closed 2026-10-03, passed on the Deck for the main path (plan 81, Deck block 4a, build `7e963807`; row P81-REMOVE-KEEPS-PC-PLACE).** With the PC address in the PC field and the PC listing qwen2.5:3b, the model was removed from the Deck: it is gone from the Deck's list, and the saved text order still names it (first place, 16 names) after the removal and after closing and reopening the box. The half "when a known PC does not answer, the trim drops nothing" stays tests only (a small entry in Verify). Evidence `workshop:test-evidence/plan81-P81-REMOVE-KEEPS-PC-PLACE-try2.json`.

## Closed 2026-10-03 (plan 81 paperwork 7, found and fixed in the session)

_A new entry found on the Deck and fixed in the same session, so it never sat in Bugs. Written out here in full, with its closing note._

- ★★ `[focus]` **Down from an answer's last control could land on a hidden suggestion chip, and Up was not Down reversed** — **VERIFY, fixed 2026-10-03 (plan 81, `2a638774`, `88fd0c8f`). Found on the Deck 2026-10-03 (build `7e963807`).**
  With the newest answer ending in choices and no game, Down from the answer's Show details stopped once on the suggestion chip row, which was hidden (the slot above the question box was showing the Show details line in its place). The ring drawn on screen stayed where it was, so the press looked dead, and Down never stopped on the slot's own Show details line, while Up from the question box did. Evidence `workshop:test-evidence/plan81-QA-FREE-PLAY-01-NOGAME.json` (+ `-hiddenchip.png`, `-upfrombox.png`).
  Cause: Steam's own Down step ignores what is hidden. The press is now claimed and goes to whatever the slot shows (the line while the slot shows the line, the chips otherwise), also from the ban-lookup row. Tests: `src/features/details-slot/DetailsSlot.deck.test.tsx`, `src/utils/permHintRowNav.test.ts`.
  **Closed 2026-10-03, the hidden stop is gone on the Deck; the slot-line case is tests only (plan 81, Deck block 7, build `88fd0c8f`; row QA-FREE-PLAY-01).** The same walk with no game, a newest answer ending in two choices: 16 stops going Down and the same 16 going Up, no landing on a hidden element (32 landings checked, none with opacity under 0.5 or under a hidden ancestor), no stop twice, no dead press except scroll-only presses in the one tall section. The slot's Show details line as a stop did not come up: the answer had a notes block, so the stop after the answer's Show details was the notes block, which scrolled and swapped the slot to chips first. That case rests on its tests. The evidence file's own verdict line reads UNCLEAR for that reason. Evidence `workshop:test-evidence/plan81-QA-FREE-PLAY-01-NOGAME-try2.json`, saved walk `workshop:checks/plan81-free-play-nogame-try2.json`.

## Closed 2026-10-07 (plan 82 paperwork 3, Deck block 2)

_Two Verify entries that passed on the Deck. Written out here in full, with their closing notes._

- ★ `[QA]` **The walk check calls a stop hidden when a corner icon merely overlaps its box** — **VERIFY, fixed 2026-10-03 in the Deck tools project (plan 81, tools commit `cde1c0e`, not pushed). Was OPEN, measured on the Deck 2026-09-21.**
  The walk check now judges a control with words by where its words are (its text lines), so the question row next to Retry and the last answer section next to Copy should read fully visible. The tool server was rebuilt; it takes effect only after the tool server restarts (likely a new chat).
  Deck check owed: row **P81-WALK-READS-WORDS**. Evidence from before the fix `workshop:test-evidence/plan63-CORNER-ICON-COVERAGE-01.json`. Full note: [roadmap-details.md](../roadmap-details.md#the-walk-check-calls-a-stop-hidden-when-a-corner-icon-merely-overlaps-its-box).
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 2, build `60b8c57f`, external monitor; row P81-WALK-READS-WORDS).** A 14-press walk through a chat: the question row next to Retry and every answer section read 100% visible, judged by their text lines; the old corner-icon false alarm did not appear, so the tool server runs the fix. Loose end: one chip stop read 33% covered by a Panel once and was uncovered on a second look (not reproduced). Evidence `workshop:test-evidence/plan82-P81-WALK-READS-WORDS.json`.
- ★★ `[reply]` **A Strategy checklist that arrives while the panel is closed never shows, and after any reopen a refine chip sends its follow-up in Speed mode** — **VERIFY, fixed 2026-09-30 (plan 78 helper L, `553f46ec`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The back end's status now says which mode the question was asked in, and a reopened panel reads it from there instead of assuming Speed; a saved checklist still loading can no longer wipe a new one. Limit: after a reopen a refine chip does not re-send the original screenshot.
  Unit tests: `src/hooks/useBonsaiAskOrchestration.afterAnswer.test.ts`, `tests/test_background_status_ask_mode.py`. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (finding 1).
  **2026-10-03 (plan 81, build `afd2f444`), passed on a PREPARED answer from a stand-in AI:** the reopened panel drew the checklist and the refine follow-up went out in Strategy mode. The checklist is stored in its own session file, not in the turn's text. One try with the real AI is still owed: the four tries of 2026-10-01 never made a checklist, likely from the choice-button bug (fixed in `83bec1ad`, now in Done). Row **P78-REOPEN-CHECKLIST**; evidence `workshop:test-evidence/plan81-P78-REOPEN-CHECKLIST.json`. Older notes: [roadmap-details.md](../roadmap-details.md#a-strategy-checklist-that-arrives-while-the-panel-is-closed-never-shows-and-after-any-reopen-a-refine-chip-sends-its-follow-up-in-speed-mode).
  **Closed 2026-10-07, passed on the Deck with the real AI (plan 82, Deck block 2, row P78-REOPEN-CHECKLIST).** The real AI gave choice buttons on the first try; A on the first, Quick Access closed at once; after the log said complete, the reopened panel drew the checklist ("Managing Focus in the First Boss Fight", six items) under the answer; "Not really" then "Too long" then Ask went out in Strategy mode (log mode=strategy). Evidence `workshop:test-evidence/plan82-P78-REOPEN-CHECKLIST-REAL.json`. Older notes: [roadmap-details.md](../roadmap-details.md#a-strategy-checklist-that-arrives-while-the-panel-is-closed-never-shows-and-after-any-reopen-a-refine-chip-sends-its-follow-up-in-speed-mode).

## Closed 2026-10-07 (plan 82 paperwork 4, Deck block 3a)

_One Verify entry that passed on the Deck. Written out here in full, with its closing note._

- ★ `[chat]` `[ui]` **The "Delete chat slot?" box has three buttons and opens on the wrong one** — **VERIFY, fixed 2026-10-07 (plan 82, `771d66dc`). Found by the maintainer 2026-10-06 on the Deck.**
  The box now shows two buttons, Cancel and Delete, with the ring on Cancel. B, or A on Cancel, leaves the chat alone; only A on Delete removes it, so a habitual A cannot delete a chat. Before, it offered Keep chat, Delete and Cancel, with the ring on Keep chat. Evidence `workshop:test-evidence/maintainer-2026-10-06-delete-chat-box.png`.
  Owed on the Deck: row **P82-DELETE-BOX-TWO-BUTTONS** in [testing.md](../testing.md). Test: `src/features/chat-slots/ChatSlotRow.deleteBox.test.tsx`.
  The "Remove knowledge base" box keeps its three-button shape until the maintainer says otherwise (plan 82, question 2).
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3a, build `880687e4`, external monitor; row P82-DELETE-BOX-TWO-BUTTONS).** All five points matched: the box showed exactly two buttons in the page, Cancel then Delete, with the ring on Cancel; B closed it with the chat kept, the title unchanged and the ring back on the chat row; A on Cancel did the same; Down then A on Delete removed the chat and closed the box. The throwaway chat was "what is the safest way to approach a group of enemies at once"; the chats folder went from 9 files to 8. Note from the driver: the row's ring is on the whole row, not on a separate Delete element, so no separate Right press was needed. Evidence `workshop:test-evidence/plan82-P82-DELETE-BOX-TWO-BUTTONS.json` and `workshop:test-evidence/plan82-P82-DELETE-BOX-TWO-BUTTONS-open.png`; deploy and handover `workshop:test-evidence/plan82-BLOCK3A-DEPLOY.json`, `workshop:test-evidence/plan82-BLOCK3A-HANDOVER.json`.

## Closed 2026-10-07 (plan 82 paperwork 5, Deck block 3b)

_Five Verify entries that passed on the Deck, written out here in full, each with its closing note._

- ★★ `[focus]` **Down from the question box lands on Ask and skips the mode button under the box** — **VERIFY, fixed 2026-10-07 (plan 82, `a6e00806`). Found by the maintainer 2026-10-06 on the Deck.**
  Down from the question box now stops on the Strategy / Speed mode button under it; a second Down reaches Ask; Up from Ask comes back to the mode button, and Up from the mode button to the box. While an answer is arriving, Down from the box still lands on the mode button and Stop is one Right press away.
  **Unproven on the Deck:** Up from the mode button to the box is left to Steam's own step; the two hops into the mode button use a plain focus inside the ask bar (the same hop Right from the box already uses, which the Deck showed working). The first commit (`5da80065`) only moved the Ask and Stop press handlers into their own hook, no change a player sees.
  Before the fix: `workshop:test-evidence/plan82-M2-BOX-DOWN.json`; the maintainer's screenshot `workshop:test-evidence/maintainer-2026-10-06-question-box-down.png`. Owed on the Deck: row **P82-BOX-DOWN-MODE-BUTTON** in [testing.md](../testing.md). Test: `src/components/MainTabUnifiedAskBar.boxDown.test.tsx` (4, all fail without the fix).
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3b, build `e34b0d57`, external monitor; row P82-BOX-DOWN-MODE-BUTTON).** Idle: Down from the box landed on the mode button ("Inference mode: Strategy. Open to change."), Down on Ask, Up on the mode button, Up on the box. Menu: A on the mode button opened it with the ring on "speed", Down moved it to "strategy", B closed it with the ring back on the mode button and the mode still Strategy. During an answer: Down from the box landed on the mode button and Right on the Stop button (label "Stop generation"); seen twice. After A on Ask the ring lands on the question box, not on Ask. The first-commit caution ("unproven: Up from the mode button to the box") is answered: Up landed on the box. Evidence `workshop:test-evidence/plan82-P82-BOX-DOWN-MODE-BUTTON.json`.
- ★★ `[focus]` `[ui]` **The ring on a slider is a little too wide and does not follow the knob when the D-pad moves it** — **VERIFY, fixed 2026-10-07 (plan 82, `f6c96e43`). Found by the maintainer 2026-10-06 on the Deck.**
  The white ring on a slider knob now sits snugly around the knob and moves with it on every Left and Right press; the finger box around the knob is 32 px wide, not 42. Steam's own ring is switched off on the knob (it was placed once, when the knob took focus, and never re-measured as the knob stepped; `workshop:test-evidence/plan82-M3-SLIDER-RING-after-right.png` shows it one step behind) and the knob draws the plugin's own 2 px white ring.
  **Unproven on the Deck, and the first thing to look for there:** whether the no-ring setting really switches Steam's frame off; if not, two rings would show.
  The maintainer's screenshots `workshop:test-evidence/maintainer-2026-10-06-slider-ring-unload-delay.png`, `workshop:test-evidence/maintainer-2026-10-06-slider-ring-after-move.png`; the measurement before the fix `workshop:test-evidence/plan82-M3-SLIDER-RING.json`. Owed on the Deck: row **P82-SLIDER-RING-ON-KNOB** in [testing.md](../testing.md). Test: `src/components/deck/DeckFocusSlider.ring.test.tsx` (4, 3 fail without the fix).
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3b, build `e34b0d57`, external monitor, scale 1.28; row P82-SLIDER-RING-ON-KNOB).** Steam's frame did go away: one ring only, around the knob, on Unload delay and on Reply style, no grey frame behind it or at the track's end (the rounded frame around each slider panel is there focused or not, so it is the panel's own border). The knob moved 20.5 px with the press and the focus box is 32 px wide on both sliders. The knob's outline reads white at 88% opacity and 1.5625 css px, which is 2 px at the 1.28 scale and the same white as the plugin's other rings; the evidence file marks that one point UNCLEAR and the session owner counted it as passed. Settings put back (15m; Balanced) and confirmed. Evidence `workshop:test-evidence/plan82-P82-SLIDER-RING-ON-KNOB.json`, `workshop:test-evidence/plan82-P82-SLIDER-RING-ON-KNOB-after-right.png`, `workshop:test-evidence/plan82-P82-SLIDER-RING-ON-KNOB-reply-style.png`.
- ★★ `[layout]` `[focus]` **Both Show details lines show at once: the slot's copy above the question box and the answer's own line under the rating buttons** — **VERIFY, fixed 2026-10-07 (plan 82, `8bfe1802`). Found by the maintainer 2026-10-06 by hand on the Deck.**
  While the slot above the question box shows the Show details line, the answer's own line under Helpful / Not really now fades out (120 ms, instant with reduced motion), so there is never a second line on screen; when the ring steps down onto the answer's own line, that line takes over and the slot shows the chips again. Cause: the slot kept its copy for an 8 px band and the answer's own line sat 7 px above the dock, inside it, with the ring on it.
  **Known limit, not fixed:** if the ring lands on the answer's own line while that line is still partly behind the dock, the slot keeps its copy and the real line stays faded until the dock-clearance lift clears it; that was true before and is now more noticeable; no test covers it.
  Before the fix: `workshop:test-evidence/plan82-M6-TWO-DETAILS-LINES.json` and `.png`; the maintainer's screenshot `workshop:test-evidence/maintainer-2026-10-06-two-show-details-lines.png`. Owed on the Deck: row **P82-ONE-DETAILS-LINE** in [testing.md](../testing.md). Part of the feature entry "While reading an answer, the Show details line takes the suggestion chip's place" below. Test: `src/features/details-slot/DetailsSlot.deck.test.tsx` (7 fail without the fix).
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3b, build `e34b0d57`, external monitor; row P82-ONE-DETAILS-LINE).** 13 Down presses down the newest answer, reading both lines after each: at every press exactly one line was visible. Presses 1 to 10: the slot's copy shown, the answer's own line at opacity 0 (at press 10 it overlapped the slot's range but was invisible). Press 11: the ring on the answer's own line at opacity 1 with the slot hidden and the chips showing, one "Show details" line in the screenshot. Presses 12 and 13: the same. Before the fix, the same press showed both lines. The known limit (the ring landing on a line still partly behind the dock) was not made on this run. Evidence `workshop:test-evidence/plan82-P82-ONE-DETAILS-LINE.json`, `workshop:test-evidence/plan82-P82-ONE-DETAILS-LINE-ring-on-real.png`.
- ★★ `[focus]` `[chat]` **Left and Right on the chat title bar land on the chat's name, where there is nothing to do** — **VERIFY, fixed 2026-10-07 (plan 82, `1baf53bc`, landed as `24aec271`). Found by the maintainer 2026-10-06 on the Deck.**
  Left and Right on the chat row now jump between the Save icon and the Delete icon in one press. The ring never rests on the name, and it comes onto the row on Delete (from the tab bar's Down and from the first question's Up). **Lost on purpose (plan 82, question 4):** A on the name used to open the rename box, the only hand route to renaming a chat; the Rename that Sum up offers still works.
  Before the fix (Deck 2026-10-07): arriving from below landed on Save; Right from Save landed on the name; Left from Delete landed on the name; Down from the tab bar landed on the name. Evidence `workshop:test-evidence/plan82-M4-TITLE-BAR.json`.
  **Deck 2026-10-07 (plan 82, Deck block 3a, build `880687e4`): the three rules passed** (Up from the first question and Down from the tab bar land on Delete; Left reaches Save and stops; Right reaches Delete in one press, never the name). **The Save-return half failed twice:** A on Save then B on the "Save to Desktop note" window put the ring back on Delete, not Save, because closing a Decky window rebuilds the tab and the row's memory was lost. Fixed in a second round (`7d0a7be5`): the reminder now lives in a small file beside the row, taken once on the ring's next arrival; owed again on the Deck under the same row. Evidence `workshop:test-evidence/plan82-P82-CHAT-ROW-NO-NAME-STOP.json`.
  Row **P82-CHAT-ROW-NO-NAME-STOP** in [testing.md](../testing.md) (the Save-return half is still owed). Tests: `src/features/chat-slots/ChatSlotRow.noNameStop.test.tsx`.
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3b, build `e34b0d57`; row P82-CHAT-ROW-NO-NAME-STOP).** The Save-return half: Down from the tab bar onto the row, Left to Save, A opened the "Save to Desktop note" window (nothing typed), B closed it, and the ring was back on the row with Save as the active stop (block 3a had it on Delete). Right: Delete; Up: the tab bar; Down: the row on Delete. With block 3a's three rules the whole row is passed. The lost hand route to rename a chat stays as plan 82 question 4. Evidence `workshop:test-evidence/plan82-P82-CHAT-ROW-NO-NAME-STOP-try2.json` (block 3a: `plan82-P82-CHAT-ROW-NO-NAME-STOP.json`).
- ★★ `[chips]` **The fade style's chips swap their words without fading** — **VERIFY, not a bug as filed: the fade sat on a wrapper box around each chip and the rig read the button inside it. Fixed to be readable 2026-10-07 (plan 82, `8d1523d4`). Found 2026-10-07 (plan 82, Deck block 2).**
  The Deck read opacity 1.00 through 32 word changes (120 s) on 2026-10-07, and on 2026-10-03 with a game running; a parent's opacity does not change a child's own computed opacity, so those readings were of the wrong element. The row holding still while the ring is on a chip is by design (`499f3a55`: a chip that changed under the ring would send the new words when A was pressed).
  What changed anyway: the fade now sits on the chip button itself, same timings and look, so a check can read it; new words wait 60 ms at opacity 0 before fading in (before, the swap and the rise back to full were one beat). Test: `src/components/MainTabPresetAnimatedChips.fadeButton.test.tsx` (4, 3 fail without the change).
  Owed on the Deck: row **P82-FADE-ON-BUTTON** in [testing.md](../testing.md). The old reading: `workshop:test-evidence/plan82-P79-LONG-CHIPS-NOGAME.json`. The Verify entry "Long suggestion chips: pause at the end, centred text" holds the other half.
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 3b, build `e34b0d57`; row P82-FADE-ON-BUTTON); not a bug as filed.** With the style on fade, 596 samples over 60 s (every 100 ms) of each chip button's own opacity: 14 word changes (6 and 8 in the two slots); at every one the opacity read 0.00 at the moment the words changed, each fade going out in about 1.3 s, new words, back in over about 1.0 s, and no swap while it read 1.00. The style (and the second key that moves with it) was put back to decode and confirmed over SSH. Evidence `workshop:test-evidence/plan82-P82-FADE-ON-BUTTON.json`.

## Closed 2026-10-07 (plan 82 paperwork 6, Deck block 4)

_One Verify entry that passed on the Deck, written out here in full, with its closing note._

- ★★★ `[voice]` **The microphone button does nothing at all** — **VERIFY, likely cause fixed 2026-10-07 (plan 82, `3575d15f`; log lines `a73bac70`). Found by the maintainer 2026-10-06 on the Deck.**
  Pressing the microphone now turns the button amber at once ("Starting voice input") and red ("Stop voice input") when the voice server is ready; a second press during the amber wait does nothing; a press while an answer is arriving shows a short "Mic is waiting" toast; the plugin log has one plain line for every start, stop and refused start. Before, nothing on screen changed until the back end's start call returned, and starting the voice server and loading the model can take seconds, so a press looked dead. That is the likely cause of the report (no reaction; reinstalling the voice engine changed nothing).
  **2026-10-07 (plan 82, Deck block 1):** not reproduced with the rig: the press reached the back end, the recorder and voice server started, a second press stopped them; the capture path is open (frames came back, near silence in a quiet room). No longer known to block 0.6.0. Evidence `workshop:test-evidence/plan82-M7-MIC-PRESS.json`, `workshop:test-evidence/plan82-M7b-MIC-CAPTURE-SSH.json`.
  **2026-10-07 (plan 82, Deck block 3b, build `e34b0d57`): the log half passed on the Deck.** The plugin log holds "voice: recording started, model tiny.en" and "voice: recording stopped, transcript 0 characters"; the labels went "Stop voice input" then "Voice input". **Still owed:** the brief amber "Starting voice input" label was not caught (the read came after the start had returned); Deck block 4 retries it with a watcher. Evidence `workshop:test-evidence/plan82-P82-MIC-LOG.json`. **The real check with a spoken sentence is the maintainer's, on their checks page.**
  Row **P82-MIC-STARTING-STATE** in [testing.md](../testing.md). Related: the two entries that wait on the real microphone (doubled words, and the read-aloud one). Tests: `src/features/voice/voiceStartingFeedback.test.tsx`, `tests/test_voice_rpc_logs.py`.
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 4, build `efd4258b`, external monitor; row P82-MIC-STARTING-STATE).** The labels went "Voice input", "Starting voice input" (about 22 ms after the press, estimated from the rig's own clock: its click and key markers caught nothing, because a gamepad A fires neither), "Stop voice input" (304 ms later); the second press brought "Voice input" back. The plugin log shows "voice: recording started, model tiny.en" at 01:46:39 and "voice: recording stopped, transcript 0 characters" at 01:46:57; the box stayed empty. With block 3b's log half the row is passed in full. The spoken-sentence check stays the maintainer's, on their checks page. Evidence `workshop:test-evidence/plan82-P82-MIC-STARTING-STATE.json`, `workshop:test-evidence/plan82-P82-MIC-LOG.json`.

## Closed 2026-10-07 (plan 82 paperwork 7, Deck block 5, and the roadmap audit)

_Two entries out of Bugs and Verify, written out here in full, each with its closing note. The first passed on the Deck in block 5; the second had passed on 2026-10-03 and was still sitting in Verify._

- ★★★ `[focus]` `[reply]` **The open reasoning block does not scroll in steps like the answer; one Down jumps past the whole of it** — **VERIFY, fixed in code 2026-10-07 (plan 82, `8e15cca2`); failed its first Deck check the same night; second round `ce8ace71`, landed `6b5d5f49`. Found by the maintainer 2026-10-06 on the Deck (a recording).**
  Before the fix (Deck 2026-10-07, Deck block 1): the open block is 818 px tall and one Down from the line moved the pane 555 px, almost the whole block. Evidence `workshop:test-evidence/plan82-M5-REASONING-SCROLL.json` and `.png`; the maintainer's recording `workshop:test-evidence/maintainer-2026-10-06-reasoning-scroll-recording.png`. The fix was meant to page the block a screen at a time with the ring on it ([older notes](../roadmap-details.md#the-open-reasoning-block-does-not-scroll-in-steps-like-the-answer-one-down-jumps-past-the-whole-of-it)).
  **2026-10-07 (plan 82, Deck block 4, build `efd4258b`): FAILED on the Deck.** With the block open (756 px), Down from "Hide reasoning" landed on the answer's first section (the pane moved 509 px) and the block was not a ring stop; Up from the answer's first section went straight back to the line in one press of 751 px; a quick second press changed nothing; B with the ring on the answer moved the ring to the tab bar and left the block open; every landing was inside the pane.
  Likely cause, from the code read against the device (the second round's pass below confirms it): the block's container holds only text, so Steam gives it no tab stop and skips it, and the plugin's hand-off then falls through to the answer. Evidence `workshop:test-evidence/plan82-P82-REASONING-BLOCK-PAGES.json` (+ `-on-block.png`).
  Row **P82-REASONING-BLOCK-PAGES** in [testing.md](../testing.md). Tests: `src/utils/buildReasoningFoldElement.walk.test.tsx`, `src/components/MainTabChatTranscript.reasoningBlockStop.test.tsx`. A plugin style for the ring on the block is owed only if the maintainer wants one.
  **Second round (plan 82, `ce8ace71`, landed as `6b5d5f49`):** the open block is marked as a stop Steam can own (`focusable: true`, the same flag the chat row uses). The tests now follow Steam's rule (only a marked Focusable, or one with an A handler, gets a tabindex) and fail the way the Deck did without it.
  **Closed 2026-10-07, passed on the Deck (plan 82, Deck block 5, build `6b5d5f49`, external monitor; row P82-REASONING-BLOCK-PAGES, second round).** The block is a DIV with `tabindex=0` that carries Steam's focus mark when the ring is on it. On the newest turn with a reasoning line ("Show reasoning · 21 s"; the open block is 849 px, the pane 677 px) the presses A, Down, Down, Down, Up, Up, Up, Down, B gave: Down 1 the block (pane moved +139 px), Down 2 still the block (+336), Down 3 the answer's first section (+222); Up 1 the block (-306), Up 2 the block (-252), Up 3 the "Hide reasoning" line, on screen (-139); Down again the block; B closed the block (none left in the page) with the ring on the line, on screen. The largest move was 336 px against the 513 px limit. Two things noted, not failures: a block taller than the pane can never fit wholly, and on the first Up its last 84 px sat behind the dock; and the ring on the block is Steam's own, a thin faint line down the pane's left and right edges (screenshot). Evidence `workshop:test-evidence/plan82-P82-REASONING-BLOCK-PAGES-try2.json`, `workshop:test-evidence/plan82-P82-REASONING-BLOCK-PAGES-try2-on-block.png` (first round, failed: `plan82-P82-REASONING-BLOCK-PAGES.json`). Older notes: [roadmap-details.md](../roadmap-details.md#the-open-reasoning-block-does-not-scroll-in-steps-like-the-answer-one-down-jumps-past-the-whole-of-it).
- ★★ `[focus]` **Focus ring styling is inconsistent** between plugin controls and Steam's own — **VERIFY, fixed 2026-10-03 (plan 81, `67f01343`, `2d378bd7`). Was PARTIAL; accepted for 0.6.0 in plan 79's list (not a locked decision).**
  Apply UI scale, Reset to automatic, the saved-host and mDNS buttons, Back on Permissions, Open-in-Settings, the Developer tab's Steam button rows (Jump to Steam Input, Install seed knowledge base, Clear errors, Clear frozen test chips) and the four About links now show the same white ring. A guard test now fails if a button on those tabs has no ring.
  Before (Deck 2026-10-03, build `5eca4271`): "Apply UI scale" had the browser's default outline and "Jump to Steam Input" none (`workshop:test-evidence/plan81-P81-RING-WALK-SETTINGS-DEV.json`). Earlier: modal scoping shipped; a blanket rule was tried and reverted ([detail](../roadmap-details.md#small-and-cosmetic-as-filed)).
  **Deck 2026-10-03 (plan 81, blocks 4a and 4b, build `7e963807`): passed on every control the Deck shows, Jump to Steam Input included** (about 70 stops over five tabs, each button a solid 2 px white ring; with Deep Rock Galactic: Survivor running, Jump to Steam Input showed one solid 2 px white ring on one element, `workshop:test-evidence/plan81-P81-RING-WALK-ALL-TABS-game.json`). **Tests only for the controls the Deck never shows** (Reset to automatic, Clear (N), Clear frozen test chips, saved-host buttons, Back on Permissions, Open-in-Settings): they rest on the guard test until they appear. Looked at, not a failure: some Settings rows draw two outlines on the same box (0.88 and 0.6 white), seen as one ring. Row **P81-RING-WALK-ALL-TABS**, evidence `workshop:test-evidence/plan81-P81-RING-WALK-ALL-TABS.json`. Tests: `src/components/SettingsDeveloperLeftoverRing.test.tsx`, `src/styles/buttonFocusRing.test.ts`.
  **Closed 2026-10-03, passed on the Deck on every control the Deck shows; moved from Verify to Done in plan 82's roadmap audit on 2026-10-07 (the row P81-RING-WALK-ALL-TABS already read Passed in testing.md).** The controls the Deck never shows rest on the guard test until they appear.

## Moved from the roadmap 2026-10-12

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-12 (plan 92 docs sweep), copied line for line from its Verify entry, with the closing note added at the end._

### The test rig's Steam-button press no longer opens Steam's menu, so it cannot start or close a game (closed 2026-10-12)

- ★★ `[QA]` **The test rig's Steam-button press no longer opens Steam's menu, so it cannot start or close a game** — **VERIFY, a replug restored the button 2026-10-11 (plan 89, Deck blocks 1 and 2); cause not proven. Was OPEN, found 2026-10-10 on the Deck (build `532761e2`).**
  The Deck received a clean press of the Steam button at 80, 150 and 400 ms (one key down, one up), yet Steam's menu stayed shut; the chord with A still opened Quick Access (`workshop:test-evidence/plan89-M3-STEAM-BUTTON.json`). After the maintainer unplugged and re-plugged the board's Deck-side cable, a lone press opened the menu, and still did after one LT press (`workshop:test-evidence/plan89-M3b-STEAM-BUTTON-REPLUG.json`). The "triggers rest half pulled" idea did not reproduce.
  The rig project now has server fallbacks (launch by the Home screen, close by Steam's own close call; each result says which route) and an unflashed board change. Owed next session: row **P89-RIG-STEAM-BUTTON-TOOLS** (the launch and exit tools on the Deck; the desktop app cannot restart the rig's tool server mid-session, so the new code loads in a new chat). Earlier sightings (2026-10-10, 2026-10-11) and the hand presses: `workshop:test-evidence/v1010-VOICE-BASE-GAME.json`, `workshop:test-evidence/v1010-DECK-RESTORED.json`, `workshop:test-evidence/p88-VOICE-WHOLE-GAME.json`, `workshop:test-evidence/p88-DECK-RESTORED.json`.
  **2026-10-11 (plan 89 block 4, build `9b4d0503`, the Deck's own panel):** the rig's launch tool started Deep Rock Galactic: Survivor on the first try after the replug, with the old server code (4 presses; the game was running in 85 ms, its window in front about 25 s later, the plugin opened by the chord on the first try). Evidence `workshop:test-evidence/plan89-G2-GAME-START.json`. The exit tool has no evidence file of its own yet. Row P89-RIG-STEAM-BUTTON-TOOLS stays owed for the new fallbacks.
  **Closed 2026-10-12, passed on the Deck (plan 92, Deck block 2, build `d553a5b4`, the monitor; row P89-RIG-STEAM-BUTTON-TOOLS).** The launch tool started Deep Rock Galactic: Survivor (route "steam-menu", 4 presses; the game's processes were up 72 s after launch). The exit tool closed it (route "steam-menu", 11 presses, not the Terminate call); no game process was left over SSH 27 s later. The open-plugin tool worked on the first try afterwards. Evidence `workshop:test-evidence/plan92-P89-RIG-STEAM-BUTTON-TOOLS.json`.

### The Tier 2 licence question still says the setting is under AI models → Filters (closed 2026-10-12)

- ★ `[ollama]` **The Tier 2 licence question still says the setting is under AI models → Filters** — **OPEN, found 2026-10-12 (plan 92).**
  The Filters button is gone (plan 92 lane M1), but the question's last line still says "You can change this later under Ollama → AI models → Filters." (`src/hooks/usePullModelTier2Confirm.tsx`). Not fixed when this was written.
  **Closed 2026-10-12 (plan 92): fixed in `83afd7e4`.** The question's last line now points to the Licence list beside the models. Closed on tests only: the sentence is pinned by its test. No Deck check.

### About tab: four changes the maintainer asked for (closed 2026-10-12)

- ★ `[ui]` **About: the Reply language dropdown has a redundant "Language" label beside it** — **OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: "get rid of the 'Language' label to the left of the dropdown... Make the dropdown full width." Evidence: the maintainer's report on the Deck's screen, 2026-10-12; no test file yet. Being fixed on plan 92's second night (T3c).

- ★ `[ui]` **About: the link buttons beside the QR are too bright** — **OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: they "should be in a darker color more akin to SteamOS or the bonsAI style." The new link style next to the QR code stays. Evidence: the maintainer's report on the Deck's screen, 2026-10-12; no test file yet. Being fixed on plan 92's second night (T3c).

- ★ `[ui]` **About: the paragraph about bonsAI only shows while the ring is on its row** — **OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: "I'd prefer having the About notice at the top displayed by default... as it previously was, but I like the new link style next to the QR code." Evidence: the maintainer's report on the Deck's screen, 2026-10-12; no test file yet. Being fixed on plan 92's second night (T3c).

- ★ `[ui]` **About: the version takes a row of its own** — **OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: "Put the version info next to the 'About bonsAI' in the first row." Evidence: the maintainer's report on the Deck's screen, 2026-10-12; no test file yet. Being fixed on plan 92's second night (T3c).

**Closed 2026-10-12 (plan 92, second night, build `74e6167c`, the Deck's own screen, row P92-ABOUT-AFTER):** passed on all four. The title and the version are on one line; the paragraph and the beta notice are shown and inside the pane; the dropdown is the full row width with no "Language" label; the link buttons are dark grey with light text and the QR is unchanged. Evidence `workshop:test-evidence/plan92-P92-ABOUT-AFTER.json`.


### Plan 92 second night re-checks: folded tab switch, AI models box, denser tabs (closed 2026-10-12)

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-12 (plan 92 docs sweep, second night, block D), copied line for line; the closing line of each follows its entry._

- ★★ `[tabs]` **Folded tabs keep their open sections when you flip tabs with LB and RB** — **VERIFY, fixed 2026-10-12 (plan 92: `afb3a31a` to `df022d90`, second round `90182a56` and `997fedad`). Was OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: "When LB/RB thru the tabs, it keeps its place. I think when a user navigates those tabs, have the sections collapsed by default and they are all in view. Easier to navigate and less judder when flipping between tabs." Every section is closed on arrival and on every tab switch, the page is at its top, and the ring goes to the first section line.
  **Passed on the Deck (row P92-FOLD-SWITCH, build `74e6167c`):** closed on arrival with the page at its top (430 against 430 visible), LB then RB lands on the first line, an AI models section stays open after its box closes, one box only. **Failed:** RB then LB put the ring on the last line (AI models), twice. The second round puts the ring on the first line even when Steam drops it elsewhere, and makes LB and RB work from the floating button.
  **Still owed: a Deck re-check of the second round** (row P92-FOLD-SWITCH). Evidence `workshop:test-evidence/plan92-P92-FOLD-SWITCH.json`; the "before" `plan92-P92-FOLD-KEEPS-PLACE.json`.

**Closed 2026-10-12 (plan 92, second night, second try, build `b8d9575f`, the Deck's own screen, row P92-FOLD-SWITCH):** ten of ten LB and RB trips (five RB then LB, five LB then RB) from Ollama with Reply style open closed every section, left the page at its top and put the ring on "Where AI runs"; LB then RB landed on Main's Show details button on the way. RB, LB then a Down about 0.6 s later: the ring went to the Knowledge base line at once and stayed at 1 s and 3 s. From the floating button on Ollama and Settings, LB and RB switched tabs every time (4 of 4). Arriving on Main or Permissions the ring sat in the tab's content (a chip, a toggle), not on the tab bar: Steam's normal behaviour for any shoulder switch, not a fault (the session owner's call; the runbook's expectation was too strict). Evidence `workshop:test-evidence/plan92-P92-FOLD-SWITCH-try2.json`.

- ★★ `[focus]` **AI models box: Right and Left jump somewhere other than what sits beside the ring** — **PARTIAL, reported 2026-10-12 (plan 92); built in four commits (`34ccf83e`, `df04afef`, `0b7bb0f3`, `f4215cf1`), one part still failing on the Deck.**
  The maintainer: "Check the dpad navigation map for the ai models screen. It works a little funky, some options that are directly to the right of where the focus ring is at, and when I press dpad right, it jumps somewhere else." Right and Left now go to the nearest stop within one and a half rows, and only one AI models box can be open at a time.
  **Passed on the Deck (row P92-MODELS-BESIDE, build `f4215cf1`):** the 12 filter stops' Right presses and the 4 stars' Left presses all landed within 52 px (worst 31.9), the greyed row was never chosen, every round trip came back to its start, one box only, and the ticks were unchanged after closing and reopening. Evidence `workshop:test-evidence/plan92-P92-MODELS-BESIDE.json`.
  **Failed:** in the box's title row, Right from the Refresh icon and Left from Advanced do nothing, although the other stop is 30.7 px away. Owed: that fix, then a Deck re-check of the row.

**Closed 2026-10-12 (plan 92, second night, second try, build `b8d9575f`, the Deck's own screen, row P92-MODELS-BESIDE):** in the title row Right from Refresh went to Advanced and Left from Advanced went to Refresh, twice; Right from Speed landed on the qwen2.5vl:3b star 6.3 px away and Left came back; from Strategy Right reached the same star 29.9 px away and Left came back to Strategy; one box while open, none after B, the "AI models" section still open. One oddity, filed as a watched sighting under Shelved: the very first Left on Advanced right after the box opened did nothing. Evidence `workshop:test-evidence/plan92-P92-MODELS-BESIDE-try2.json`.

- ★★★ `[ui]` **Make the other tabs much denser** — **BUILT 2026-10-12: [plan 91](planning/91-models-filter-column-and-denser-tabs.md), built under [plan 92](planning/92-feature-night-search-notes-models-tabs.md) ([D129](../audit/maintainer-decisions-locked.md#d129--locked-2026-10-12-raised-2026-10-12--plans-90-to-92-the-search-tab-your-notes-the-models-box-column-and-the-denser-tabs-the-calls)). Filed by the maintainer 2026-10-09; design picked on the density board 2026-10-11 (rounds 2 and 3).**
  Today Ollama is about 4 screens tall, Settings 5 and Developer 6½: every setting shows its full description all the time (Terse mode alone is about 170 px). Picked for Ollama, Settings and Developer: each section folds to one line showing its current values, and stays open until closed. Inside, one line per setting; the ringed setting's longer text shows in a strip at the bottom of the panel, so nothing moves under the ring. Ollama fits on about one screen. Permissions stays as it is (already short). About: one line per row, the longer text opening under the ringed row.
  Round 3: on the folded tabs a small floating button in the bottom corner opens or closes every section; Right from any section line reaches it, any other press goes back. Its colours must match bonsAI's and SteamOS's own buttons (the maintainer). About's links become small buttons beside a smaller QR code. Not chosen: press X to read more, switches as two-column tiles, an open-all line at the top, X for open-all, boxes or icons for the links. [Density board, tabs 2 to 6](https://claude.ai/artifact/MjXaLUjnoSLNseFaixcA6g) · [notes](../demos/mockup-board-2/README.md).
  **Maintainer's call 2026-10-12:** every folded tab starts with all sections closed and closes them again on a tab switch (LB or RB).
  **Built 2026-10-12 (plan 92):** Ollama, About, Settings (`a878f308`, `cbcad91e`, `64e421c2`) and Developer (`2e9d3f8b`, `aaa23167`, `840e0f40`). **Passed on the Deck's own screen:** Ollama closed is 430 against 430 visible (P92-FOLD-SWITCH; the screen's height, not under it, so nothing scrolls), Settings 548 against 430 (P91-FOLD-SETTINGS), Developer 430 against 430, was 1,797 (P91-FOLD-DEVELOPER). Folded tabs closing on a tab switch is its own entry under Verify. Permissions stays as it is, by design. [Full note of the first night](roadmap-trimmed-2026-10-roadmap.md#plan-92-note-what-the-first-night-built-of-the-denser-tabs).

**Closed 2026-10-12 (plan 92, second night):** nothing of its own is owed any more. Ollama, Settings and Developer are folded and passed on the Deck's own screen (rows P91-FOLD-OLLAMA, P91-FOLD-SETTINGS, P91-FOLD-DEVELOPER); About was done its own way and passed (row P92-ABOUT-AFTER). P91-FOLD-OLLAMA's "under 430" half counts as passed at 430 of 430 visible: the tab cannot be shorter than what is drawn in it. Evidence `workshop:test-evidence/plan92-P91-FOLD-OLLAMA.json`, `plan92-P91-FOLD-SETTINGS.json`, `plan92-P91-FOLD-DEVELOPER.json`, `plan92-P92-ABOUT-AFTER.json`, `plan92-P92-FOLD-SWITCH.json`.

### Plan 92 third round: the notes sheet quick Down (closed 2026-10-12)

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-12 (plan 92 docs sweep, third round), copied line for line; the closing line follows the entry._

- ★ `[focus]` **A Down pressed within half a second of closing the notes sheet with B does not move the ring** — **OPEN, found on the Deck 2026-10-12 (plan 92 second night, build `b8d9575f`).**
  B closes the sheet and the ring returns to the "Read N of your notes" line. In three tries a Down sent 0.35 to 0.5 s later left the ring on that line for 3 s; after a long wait Down works. Not known whether the press is lost while the sheet closes or the ring is pulled back. Row P90-NOTES-SHEET; evidence `workshop:test-evidence/plan92-P90-NOTES-SHEET-try2.json`.

**Closed 2026-10-12 (plan 92, second night, third round, build `e6afe2bd`, the Deck's own screen, row P90-NOTES-SHEET):** Third try (build `e6afe2bd`, the Deck's own screen): after A on the line and B the ring was on the notes line at once, at 1 s and at 2 s; then B and a Down 349, 356 and 352 ms apart, three of three times: the ring went to "Show reasoning" (the stop below the line) and stayed there at once, at +1 s and at +3 s, never back on the notes line (the +1 and +3 s marks count from a read taken 0.5 to 1 s after the Down). Evidence `workshop:test-evidence/plan92-P90-NOTES-SHEET-try3.json`.

## Moved from the roadmap 2026-10-14

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-14 (plan 93 docs sweep), copied line for line from its Bugs entry, with the closing note added at the end._

### Terse mode does not seem to shorten answers (closed 2026-10-13)

- ★★ `[reply]` **Terse mode does not seem to shorten answers** — **OPEN, reported 2026-10-13 by the maintainer.**
  All answers look longer than expected with Terse mode on. See the Terse mode item in Features for earlier measurements.

**Closed 2026-10-13 (plan 93, Deck block B1, the Deck's own screen, row P93-M11-TERSE-LINES):** Five Speed questions with Terse on, the Deck's own AI: each answer was one line of text with no line break, 17 to 36 words, which took 3 or 4 lines on the Deck's panel; 4 of 5 had a two-button choice menu. The length rule works. The maintainer's call (2026-10-13): the entry closes on this measurement; the wish to have Terse in Strategy and Expert too is the Features change "Terse mode: Speed answers in three lines". Evidence `workshop:test-evidence/plan93-M11-TERSE-LINES.json`.

### gemma4e2b-it-qat is labelled FOSS but can only be used with Tier 2 turned on (closed 2026-10-14)

- ★ `[ollama]` **gemma4e2b-it-qat is labelled FOSS but can only be used with Tier 2 turned on** — **OPEN, reported 2026-10-13 by the maintainer.**
  The label and the rule disagree. Fix whichever is wrong.
  **2026-10-13 (plan 93):** in the Browse models catalog the model is listed under "Open source only" in all four filter states, with an open-source pill. The maintainer then said the gap was in the model picker (the list of installed models a person picks from), not the catalog; the picker is measured next. Evidence `workshop:test-evidence/plan93-P93-M13-GEMMA-FILTER.json`.

**Closed 2026-10-14 (plan 93, rows P93-M13-GEMMA-FILTER and P93-M13b-GEMMA-PICKER):** closed as not reproduced. In the Browse models catalog the model is listed under "Open source only" in all four filter states, with an open-source pill (`workshop:test-evidence/plan93-P93-M13-GEMMA-FILTER.json`). In the AI models screen, the only model picker, it is offered under "Open source only" at try order 1, and the Model chip under Show details names it (`plan93-M13b-GEMMA-PICKER.json`). The Pictures try-order list was not opened. The maintainer (2026-10-14) thinks another filter hid it, maybe "Deck essentials only"; that question went to the Features entry "AI models screen: a much bigger catalog and far simpler filters".

## Plan 93 docs sweep 3: the fixes the Deck passed on 2026-10-14

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-14 (plan 93 docs sweep 3), copied line for line from its Verify and Bugs entries, with the closing note added at the end of each._

### The default text is not shown in the text area (closed 2026-10-14)

- ★ `[ask]` **The default text is not shown in the text area** — **VERIFY, fixed 2026-10-14 (plan 93, `b460dbc9`). Was OPEN, reported 2026-10-13 by the maintainer.**
  The grey hint inside the empty question box is what is meant. **2026-10-13 (plan 93):** confirmed on the Deck: Strategy mode showed "Describe the level, boss, or puzzle you're stuck on."; Speed and Expert showed nothing. Evidence `workshop:test-evidence/plan93-P93-M12-ASK-HINTS-try2.json`, `plan93-M12-ASK-HINTS-speed.png`, `-strategy.png`, `-expert.png`.
  **Fixed 2026-10-14 (plan 93, `b460dbc9`):** the empty box shows a grey hint in every Ask mode: Speed "Ask a quick question about your game.", Strategy unchanged, Expert "Ask for the full detail: builds, numbers, every step." (the maintainer may veto the two new lines). Owes row **P93-M12-ASK-HINTS-after** on the Deck. Original open entry: [roadmap-details-closed.md](roadmap-details-closed.md#the-default-text-is-not-shown-in-the-text-area).

**Closed 2026-10-14 (plan 93 Deck block D1, build `0ef34f82`, row P93-M12-ASK-HINTS-after):** the empty question box read "Ask a quick question about your game." in Speed, "Describe the level, boss, or puzzle you're stuck on." in Strategy and "Ask for the full detail: builds, numbers, every step." in Expert; the text matched on all three. Evidence `workshop:test-evidence/plan93-P93-M12-ASK-HINTS-after.json`, pictures `plan93-P93-M12-ASK-HINTS-after-speed.png`, `-strategy.png`, `-expert.png`.

### After deleting the last chat, Main shows the old answer instead of a blank new chat (closed 2026-10-14)

- ★★ `[chat]` **After deleting the last chat, Main shows the old answer instead of a blank new chat** — **VERIFY, fixed 2026-10-14 (plan 93, `1601ccc5`, `e344932b`). Was OPEN, reported 2026-10-13 by the maintainer.**
  The old answer appeared, with "..." in the question bubble. Expected: a blank new chat.
  **Fixed 2026-10-14 (plan 93):** the back end drops a deleted chat's stored answer, and with no chat open the screen refuses a stored answer that names a chat. Owes row **P93-B8-DELETE-LAST** on the Deck: with the chats backed up, delete every chat; Main shows the empty new-chat view, no answer, no "..."; the chats are put back.

**Closed 2026-10-14 (plan 93 Deck block D1, build `0ef34f82`, row P93-B8-DELETE-LAST):** after the last Delete chat, Main read "New chat, not saved yet" with no answer bubble and no "..."; the stored chat list was empty. Both chats were put back from a backup, byte for byte, with no plugin reload. Evidence `workshop:test-evidence/plan93-P93-B8-DELETE-LAST.json`. Side sighting: Rename chat and Save to Desktop note were not separate stops in the chats menu walk (see the Bugs entry about the chats menu).

### Going Down and going Up through an answer stop on different parts (closed 2026-10-14)

- ★★ `[focus]` **Going Down and going Up through an answer stop on different parts** — **VERIFY, fixed 2026-10-14 (plan 93, `9f6eb165`). Was OPEN, seen 2026-10-11 (plan 89 free-play sweep, no game).**
  Going Down, the ring stops on the answer's "In short" paragraph; going Up it skips it (Mark reply helpful goes straight to the section above). The paragraph is still reachable, and so are Read aloud and Copy from it. Not known whether it is the tall-section rule or a bug. Evidence `workshop:test-evidence/plan89-QA-FREE-PLAY-01.json`.
  **2026-10-13 (plan 93):** measured the other way round (old title: "Going Up through an answer skips a paragraph that going Down stops on"). Going Down, one section (141 px, not a tall one) is skipped, and the spoiler boxes inside two sections are visited before their section; going Up, every section is a stop. Evidence `workshop:test-evidence/plan93-M6-UP-SKIPS-PARAGRAPH.json`.
  **Fixed 2026-10-14 (plan 93, `9f6eb165`):** going Down now stops on every section that Up stops on, and Up's order is Down's reversed. Owes row **P93-O4-MIRROR** on the Deck: on a long answer with spoiler boxes, Down from the "Show reasoning" fold to the question box and Up back give mirror-image stop lists, every section a stop both ways, no stop twice, every stop visible.

**Closed 2026-10-14 for the answer itself (plan 93 Deck block D1, build `0ef34f82`, row P93-O4-MIRROR):** inside the answer Up is Down reversed; sections 0 to 6 and the three spoiler boxes are stops both ways, section 5 included going Down; no stop twice. Up's list also stopped on two rows below the answer ("List every boss..." and "Today - 4") that Down skipped: that is the Verify entry "Down from an opened older answer skips the newer turns below it". Two stops read 1 px under the dock (348 against 347), one sample taken while the page settled: UNCLEAR. Evidence `workshop:test-evidence/plan93-P93-O4-MIRROR.json`.

### Going Up from the rating row, the answer's last section can sit with its last lines under the dock (closed 2026-10-14)

- ★★ `[focus]` **Going Up from the rating row, the answer's last section can sit with its last lines under the dock** — **VERIFY, found and fixed 2026-10-14 (plan 93, `29bd921c`). Found 2026-10-14 by the free-play sweep.**
  Going Up from "Mark reply helpful", the answer's last section was focused with its last lines behind the dock: the section's box ran 240 to 349 with the dock's top at 330, so its last line was wholly under it. Evidence `workshop:test-evidence/plan93-QA-FREE-PLAY-01-before.json` and `plan93-QA-FREE-PLAY-01-before-last-section-behind-dock.png`.
  **Fixed 2026-10-14 (plan 93, `29bd921c`):** after Steam slides the answer, the walk now puts a section that holds a spoiler box back clear of the dock, as it already did for one without. Owes row **P93-O4-DOCK** on the Deck: Down to "Mark reply helpful", Up once; after 1.5 s the section's bottom is at or above the dock's top, three times.

**Closed 2026-10-14 (plan 93 Deck block D1, build `0ef34f82`, row P93-O4-DOCK):** 3 of 3 on the long answer's last section, bottom at 269 against the dock's top at 347, at once and after 1.5 s, reached from its "Show details" divider because that older turn has no rating buttons. On the newest answer Up from "Mark reply helpful" lands on an option button of the answer's choice card (bottom 257), not on a text section, so the case the row names did not arise there (UNCLEAR for that case). Evidence `workshop:test-evidence/plan93-P93-O4-DOCK.json`, picture `plan93-P93-O4-DOCK-last-section-after-up.png`.

### While an answer is being written, Left from the mode button puts the ring on the greyed paperclip (closed 2026-10-14)

- ★★ `[focus]` **While an answer is being written, Left from the mode button puts the ring on the greyed paperclip** — **found 2026-10-14 by the truthful test stand-in; measured in Deck block D0.**
  Left from the mode button put the ring on the greyed Attach button, and a second Left did not move. Evidence `workshop:test-evidence/plan93-P93-ASK-STRIP-GREYED.json`, picture `plan93-P93-ASK-STRIP-GREYED-ring-on-attach.png`.

**Closed 2026-10-14 (fixed in `52521a85`, passed on the Deck in block D1, build `0ef34f82`, row P93-ASK-STRIP-GREYED-after):** while an answer wrote, Down from the box landed on Stop, Left on the mode button, a second Left held still, Right went back to Stop, and Left from the box held still; the greyed paperclip was never focused. After the answer, Left from the mode button reached the paperclip, live. Evidence `workshop:test-evidence/plan93-P93-ASK-STRIP-GREYED-after.json`.

### Tests treat a greyed button as one the ring cannot reach; on the Deck it can (closed 2026-10-14)

- ★★ `[focus]` **Tests treat a greyed button as one the ring cannot reach; on the Deck it can** — **OPEN, found 2026-10-12 (plan 92 lane M1b).**
  The shared test stand-in says a disabled button refuses focus; on the Deck a greyed Decky button still takes the ring (measured 2026-09-16, and 2026-10-12 in the AI models box: `workshop:test-evidence/plan92-P91-MODELS-COLUMN-WALK.json`). Code that skips a greyed control by asking the button could hide the same bug. [Files to check](roadmap-trimmed-2026-10-roadmap.md#plan-92-note-where-a-greyed-button-is-skipped-by-asking-the-button).

**Closed 2026-10-14, on tests only (`4ed64b75`):** the shared test stand-in now lets a greyed button take the ring, as the Deck does. A test-harness bug, so no Deck row.

## Plan 93 docs sweep 4: the fixes the Deck passed in blocks D2 to D4

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-14 (plan 93 docs sweep 4), copied line for line from its Verify entries, with the closing note added at the end of each._

### When an answer finishes streaming, the screen flickers and then jumps to the end (closed 2026-10-14)

- ★★★ `[reply]` **When an answer finishes streaming, the screen flickers and then jumps to the end** — **VERIFY, fixed 2026-10-14 (plan 93, `a5d7bc88`, `e336df01`, `e550ca42`, round 2 `abb3c329`, `32c6cc79`); the main half measured on the Deck, the chip half still owed. Was OPEN, reported 2026-10-13 by the maintainer.**
  After the answer landed, the screen flickered and scrolled to the end in one jump. Before: the page stayed at the top through a 50 s answer, then jumped about 1,265 px (`workshop:test-evidence/plan93-M4-ANSWER-FINISH.json`). Older notes: [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).
  **Fixed 2026-10-14 (plan 93):** the answer is cut into sections while it writes, the chat reload keeps the same answer, and the chip under the ring is kept at the finish (`abb3c329`).
  **Deck 2026-10-14 (block D1, build `0ef34f82`, row P93-M4-ANSWER-FINISH-after):** the page moved 0 px at the finish (last night 1,264.7 px), the bubble's top element survived and focus stayed on the question box. With the ring on a follow-up chip the page still moved about 215 px on that build; fixed in `abb3c329`. **Still owed: the chip half.** Evidence `workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json`.

**Closed 2026-10-14 (plan 93 Deck blocks D1, D3 and D4, rows P93-M4-ANSWER-FINISH-after and P93-O3-SPOILER-CUT):** passed on the Deck. With the ring on the question box (build `0ef34f82`) the page moved 0 px at the finish, where last night it moved 1,264.7 px (`workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json`). With the ring on a follow-up chip the build `0ef34f82` still moved it about 215 px and the build `8ff99a0a` 324 px (`plan93-P93-M4-ANSWER-FINISH-after-chip-D3.json`); after the fix rounds `abb3c329` and `5537e84c` (build `5537e84c`) the page stayed at 0 px in all 214 samples from just before the finish to 17 s after, the ring stayed on the same chip with the same words, and Down went to the question box (`plan93-P93-M4-ANSWER-FINISH-after-try3.json`). The spoiler-heading cut passed: the line "**7." sits inside the section stop together with its hidden block, not as a stop of its own (`plan93-P93-O3-SPOILER-CUT-D3.json`); the raw "**" that still shows is the separate open Bugs entry. Still open elsewhere: following the end of the answer smoothly while it writes (the Features entry) and the small height dips while it writes (a Bugs entry).

### While an answer is still writing, its finished sections cannot be reached from below (closed 2026-10-14)

- ★★ `[focus]` **While an answer is still writing, its finished sections cannot be reached from below** — **VERIFY, fixed 2026-10-14 (plan 93, `cca413bb`). Was OPEN, found 2026-10-14 (plan 93 Deck block D1).**
  Up from the question box went to the follow-up chips, the notes block, then Retry; the answer's sections were skipped until it finished. Evidence `workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json` (run C).
  **Fixed 2026-10-14 (plan 93, `cca413bb`):** Up from below and Down from above stop on the writing answer's sections, and a ring left on a section stays there through the finish. Owes row **P93-O4-WHILE-WRITING** on the Deck: while an answer writes, Up from the question box and Down from above reach its finished sections, and a ring on a section stays on it at the finish.

**Closed 2026-10-14 (plan 93 Deck block D3, build `8ff99a0a`, row P93-O4-WHILE-WRITING):** passed on the Deck for the Up walk and for the ring staying put. Up from the question box gave the follow-up chip row, the "From the notes" block, the last section, then the first section, and never Retry; a ring left on section 2 stayed on it, with the page unmoved (scrollTop 307.3), through the finish. **Still owed:** whether the notes block's words are fully visible (its box overlaps the chip row by about 20 px; the words were not measured), and a full Down walk while the answer is still writing (the answers finished in 13 to 20 s after the first section drew, before the presses). Evidence `workshop:test-evidence/plan93-P93-O4-WHILE-WRITING-D3.json`.

### Down from an opened older answer skips the newer turns below it; Up stops on them (closed 2026-10-14)

- ★★ `[focus]` **Down from an opened older answer skips the newer turns below it; Up stops on them** — **VERIFY, found and fixed 2026-10-14 (plan 93, `25fa1e5c`). Found in Deck block D1.**
  With an older answer opened and newer turns below it, Up from the question box stopped on the "List every boss..." history row and the "Today - 4" group row, and Down went from the answer's "Show details" divider straight to a chip and the question box without them. Evidence `workshop:test-evidence/plan93-P93-O4-MIRROR.json`.
  **Fixed 2026-10-14 (plan 93, `25fa1e5c`):** Down from an opened older answer now reaches the newer turns below it, as Up does. Owes row **P93-O4-OLDER-DOWN** on the Deck: open an older answer with newer turns below it; Down and Up give mirror-image stop lists over those rows too.

**Closed 2026-10-14 (plan 93 Deck block D3, build `8ff99a0a`, row P93-O4-OLDER-DOWN):** passed on the Deck. Down from the opened older answer's "Show details" gave the "Today - 15" day row, the newer question row, the chip row and the question box; Up gave exactly that reversed; no stop twice and every stop inside the visible area. Evidence `workshop:test-evidence/plan93-P93-O4-OLDER-DOWN-D3.json`.

### Confirm pop-ups show extra buttons, and are not in the SteamOS style (closed 2026-10-14)

- ★★ `[ui]` **Confirm pop-ups show extra buttons, and are not in the SteamOS style** — **VERIFY, fixed 2026-10-14 (plan 93, `714adcbb` to `e8bb1c1a`). Was OPEN, reported 2026-10-13 by the maintainer.**
  Clear cache, Clear data and "Turn on internet downloads" each showed more than two choices; they should show only the action and Cancel, in the style of the delete-chat box. The 2026-10-13 count, and the maintainer's call that "Update AI & models" shows no box: [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).
  **Fixed 2026-10-14 (plan 93):** all nine boxes are one shared box with Cancel (the ring starts on it) and the action; B is Cancel; the words follow Text size. Owes row **P93-M9-CONFIRM-BOXES-after** on the Deck: each box shows two buttons, ring on Cancel, Right reaches the action, B closes and the ring returns to the button that opened it.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, row P93-M9-CONFIRM-BOXES-after) for the four boxes the rig could open:** passed on the Deck for Clear cache, Clear all plugin data and Remove knowledge base (two buttons, Cancel first with the ring on it, Right reaches the action, B closes, the ring back on the opener; `workshop:test-evidence/plan93-P93-M9-CONFIRM-BOXES-after.json`) and for Remove a model after the fix `7392f43f` (B twice and Cancel once put the ring back on "Remove from Deck"; before the fix it landed on the next row's pull tick box; `plan93-P93-M9-CONFIRM-BOXES-after-try2.json`). **Still owed (row P93-M9-CONFIRM-BOXES-after): the four boxes the rig could not open without changing a setting:** Reset try order (its button is greyed because the try order is automatic), the two Enable Tier 2 boxes, the Large model box and the download box.

### Cancel in the first Ollama and model download, and the Refresh button in the AI models screen, cannot be reached with the D-pad (closed 2026-10-14)

- ★★ `[focus]` `[ollama]` **Cancel in the first Ollama and model download, and the Refresh button in the AI models screen, cannot be reached with the D-pad** — **VERIFY, fixed 2026-10-14 (plan 93, Cancel `c1aeeefd`, Refresh removed `9679d7d7`). Was OPEN, reported 2026-10-13 by the maintainer.**
  During the first download of Ollama and the AI model, Cancel could not take the ring. In the AI models screen, Refresh could not take the ring either, did nothing when pressed, and nobody knew what it was for; the maintainer's call was to remove it.
  **Fixed 2026-10-14 (plan 93):** Down from "Update AI & models" reaches Cancel while a setup runs, and the Refresh button is gone. Owes rows **P93-B10-CANCEL** (Down from Update reaches Cancel, Up returns, A stops the run) and **P93-B12-MODELS-WALK** (no Refresh; the filter column walks Advanced, Clear and on, each stop once, no dead press) on the Deck.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, rows P93-B10-CANCEL and P93-B12-MODELS-WALK):** passed on the Deck. Down from "Update AI & models" reached Cancel while a setup ran (the greyed Browse and Test connection skipped), Up returned, and A on Cancel ended the run (`workshop:test-evidence/plan93-P93-B10-CANCEL.json`). The first try lost the ring when Cancel ended the run; after the fix `d9625091` the ring landed on "Update AI & models" with no extra press, both after Cancel and when a run finished with the ring on Cancel (`plan93-P93-B10-CANCEL-try2.json`). The AI models screen has no Refresh button; the filter column walked Advanced, Clear, the filters, the model name box, "Install the starter set" and Done, 14 stops each once, every one visible, no dead press, up and down (`plan93-P93-B12-MODELS-WALK.json`). **Still owed (row P93-B10-CANCEL):** the Ollama tab's two saved walks could not be compared, because this build changed the walk by design (it now starts on Update, and the "Install model bundles" button is gone); they need re-saving.

### Open all is reached with Right, not Down, and the floating Open all button clashes with the tabs (closed 2026-10-14)

- ★★ `[focus]` `[tabs]` **Open all is reached with Right, not Down, and the floating Open all button clashes with the tabs** — **VERIFY, fixed 2026-10-14 (plan 93, `d9528d71`, `e43978aa`). Was OPEN, reported 2026-10-13 by the maintainer.**
  Down should reach Open all; it took Right, and the fixed button covered 56 x 14 px of a row's words. Measured before: `workshop:test-evidence/plan93-P93-M2-OPEN-ALL.json`; the 2026-10-13 note is in [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).
  **Fixed 2026-10-14 (plan 93):** Down from the last line reaches the button, and a strip in the panel's own colour (#0E141B, read on the Deck in block D0, `plan93-P93-PANEL-COLOUR.json`) sits behind it, so no row's words show under it. Owes row **P93-O1-OPEN-ALL** on the Deck: on the Ollama, Settings and Developer tabs, Down from the last closed section line lands on Open all, Down again holds, Up returns, and no focused row sits under the strip.

**Closed 2026-10-14 (plan 93 Deck block D2, build `0ef34f82`, row P93-O1-OPEN-ALL):** passed on the Deck on the Ollama, Settings and Developer tabs. Down from the last closed section line landed on Open all, Down again held, Up returned; with every section open, Down from the last control landed on Close all and Up went to the last section's line; the strip is the panel's colour (#0E141B) over the whole 300 px column, the button sits 8 px below its top, and no focused row sat under it. Evidence `workshop:test-evidence/plan93-P93-O1-OPEN-ALL.json`.

### Tab sections: the D-pad ring goes wrong after sections are opened, part (a) (closed 2026-10-14)

- ★★★ `[focus]` `[tabs]` **Tab sections: the D-pad ring goes wrong after sections are opened (part a: the details line fires on press)** — **VERIFY, part (a) fixed 2026-10-14 (plan 93, `f60ce2b5`). Was OPEN, reported 2026-10-13 by the maintainer; parts (b) and (c) stay in Bugs.**
  (a) The extra details line under a setting (seen on the Developer tab, Tab to open) should appear when the ring lands on the setting, not on a press. **2026-10-13 (plan 93):** confirmed: "Tab to open" is a row of three buttons, and the help line under it described the chosen option, and the option under the ring only after A. Evidence `workshop:test-evidence/plan93-P93-M1-FOLDED-RING-DEVELOPER.json`.
  **Fixed 2026-10-14 (plan 93, `f60ce2b5`):** in a row of option buttons on the Developer tab the help line now describes the option the ring is on as soon as it lands, before any A. Owes row **P93-B15-HELP-LINE** on the Deck: Right across "Tab to open on" changes the help line per option before any A.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, row P93-B15-HELP-LINE), part (a) only:** passed on the Deck. Right across "Tab to open on" changed the help line to each option's own words as the ring landed, before any A, and the setting did not change (`workshop:test-evidence/plan93-P93-B15-HELP-LINE.json`). That run showed the heading "TAB TO OPEN ON (D15)"; the "(D15)" was taken out (`6e0bca7e`), and on build `5537e84c` the row title, the section summary and the heading read "Tab to open on" with no "(D15)" anywhere on the page (`plan93-P93-B15-HELP-LINE-try2.json`). Parts (b) and (c) stay open in Bugs.

### The ring can vanish on the Search tab after closing a game note when a new word arrives (closed 2026-10-14)

- ★ `[tabs]` **The ring can vanish on the Search tab after closing a game note when a new word arrives** — **VERIFY, fixed 2026-10-14 (plan 93, `49ba8afa`). Was OPEN, seen once on the Deck 2026-10-12 (plan 92, block 3).**
  One press of Up brought the ring back. Lane N3c named a likely cause: a move onto a stop drawn in the same moment fell back to a plain focus that Steam's ring does not follow. Older notes: [roadmap-details.md](../roadmap-details.md#the-ring-can-vanish-on-the-search-tab-after-closing-a-game-note-when-a-new-word-arrives).
  **Fixed 2026-10-14 (plan 93, `49ba8afa`):** the move now waits a few frames for a stop drawn in the same moment. **Reading on the build before the fix (2026-10-14 morning):** in five rounds the ring was on a stop at every one of 48 readings, but the rig could not press a word within half a second of B, so the race itself was not reproduced (`workshop:test-evidence/plan93-M5-SEARCH-RING.json`).
  Owes row **P93-B11-SEARCH-RING** on the Deck: the saved Search tab walk replays unchanged, and five rounds of close-then-word keep the ring on a stop; the race itself is proven by its tests.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, row P93-B11-SEARCH-RING):** passed on the Deck after the round-3 fix. The first try (build `0ef34f82`) found Down from the game chips dead, so the search box and the words could not be reached; the first fix had caused that, and `5b5aaae6` restored it (`workshop:test-evidence/plan93-P93-B11-SEARCH-RING.json`). Second try (build `5537e84c`): Down from "All games" and from "Deep Rock Galactic: Survivor" reached the search box, Down again the word buttons, Up returned; five rounds of word, game note, B kept the ring on a stop at all 10 readings, none with no ring (`plan93-P93-B11-SEARCH-RING-try2.json`). **Still owed (row P93-B11-SEARCH-RING):** the saved Search tab walk cannot be replayed as it is (the chips and the word counts changed) and needs re-saving.

### Some settings text ignores the Text size choice (Permissions tab and others), and Text size does not reach Steam's own controls (closed 2026-10-14)

- ★★ `[ui]` **Some settings text ignores the Text size choice (Permissions tab and others)** and ★ `[ui]` **Text size does not reach Steam's own controls** — **VERIFY, fixed 2026-10-14 (plan 93, `95e1b33c`), the maintainer's call 2026-10-14 (pass the words to Steam's controls as the plugin's own scaled pieces). Were OPEN, reported 2026-10-13 by the maintainer, and found 2026-10-11 (plan 89 Deck block 3c).**
  **Measured 2026-10-14 (before the fix):** every word that ignored Text size was drawn by Steam's own controls: Ollama 5 switch labels, Settings 6, Permissions 11 (and 2 scaled), Developer 9 (switch labels and two Steam buttons), About's three titles and the language dropdown. Evidence `workshop:test-evidence/plan93-M10-TEXT-SIZE-STEAM-WORDS.json`. Older open entries, with the pop-up sizes: [roadmap-details.md](../roadmap-details.md#some-settings-text-ignores-the-text-size-choice-permissions-tab-and-others).
  **Fixed 2026-10-14 (plan 93, `95e1b33c`):** switch names, the Permissions descriptions, the two Developer buttons and the About titles now follow Text size; at Normal nothing changes.
  Owes row **P93-M10-TEXT-SIZE-after** on the Deck: the same probe at Small, Normal and Large; switch names 14.4 / 16 / 18.4 px, the Permissions descriptions 10.8 / 12 / 13.8 px, Normal unchanged; the About dropdown still shows its choice and opens.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, row P93-M10-TEXT-SIZE-after):** passed on the Deck for the sizes. Switch names read 14.4 / 16 / 18.4 px at Small, Normal and Large on all five tabs; the Permissions descriptions 10.8 / 12 / 13.8 px; the two Developer buttons and the About titles 14.4 / 16 / 18.4 px; at Normal every size equals this morning's; the About language dropdown still shows its choice and opens (`workshop:test-evidence/plan93-P93-M10-TEXT-SIZE-after.json`). The same run found the "Update knowledge base" button cutting its label at Large; after `b905f93e` it wraps to two lines and shows whole (`plan93-P93-M10-TEXT-SIZE-after-try2.json`). The small cuts that run found at Large are the new Bugs entry "At the Large text size, the Remove button splits its word and a few rows are cut or touch the panel's edge".

### Disclaimers and warnings are long blocks of text; the Permissions tab is too wordy (closed 2026-10-14)

- ★★ `[ui]` **Disclaimers and warnings are long blocks of text; the Permissions tab is too wordy** — **VERIFY, fixed 2026-10-14 (plan 93, `0c24524e`, `b19a3929`, `e73be76d`, `6983d06c`, `def79ac2`, `5df98bb3`, `33ce2bd0`, `e247299b`, `076a709e`, `0f8f32aa`). Was OPEN, reported 2026-10-13 by the maintainer.**
  Every disclaimer and warning in the app should be much shorter, and so should the Permissions tab's explanations.
  **Fixed 2026-10-14 (plan 93):** the Permissions intro, the five switch descriptions, the parental-controls banner, the first-run and Local runtime notices, the Clear all data box, the internet-downloads question, the Remove knowledge base box, the two Enable Tier 2 boxes, the Find Ollama on LAN box, the About beta notice and the starter-set box are shorter. The maintainer approved the wording 2026-10-14 with two edits: the Steam ban lookup line keeps its old words, and "grounding" is replaced. Owes row **P93-B9-WORDS** on the Deck: each shortened text reads in the approved words.

**Closed 2026-10-14 (plan 93 Deck block D2, build `0ef34f82`, row P93-B9-WORDS):** passed on the Deck. The Permissions intro is 24 words (limit 40), the five switch descriptions 11, 6, 11, 10 and 12 words (limit 12), the Steam ban lookup line matches exactly, the tab is 507 px tall at Normal against 688 px before, the Clear all data box is 37 words (limit 40), and the About beta notice no longer mentions TDP. The About description paragraph just above that notice still mentions TDP; the row asked only about the notice (UNCLEAR). Evidence `workshop:test-evidence/plan93-P93-B9-WORDS.json`.

### The Remove knowledge base box says it turns off "Use local knowledge base", but the switch stays on (closed 2026-10-14)

- ★ `[ui]` **The Remove knowledge base box says it turns off "Use local knowledge base", but the switch stays on** — **VERIFY, fixed 2026-10-14 (plan 93, `a917f2fe`; the box's words `6983d06c`, `5df98bb3`). Was OPEN, found 2026-10-14 (plan 93 Deck block C part 2).**
  On the Deck the settings line read "Use local knowledge base on" before and after the remove. Evidence `workshop:test-evidence/plan93-P90-SEARCH-KB.json`.
  **Fixed 2026-10-14 (plan 93):** closing the box rebuilt the tab before the delete finished, so the switch never went off on screen; the switch-off now survives that. The box's words no longer promise the switch. Owes row **P93-K1-KB-SWITCH** on the Deck: after Remove, "Use local knowledge base" reads off.

**Closed 2026-10-14 (plan 93 Deck blocks D2 and D4, row P93-K1-KB-SWITCH) for Remove:** passed on the Deck after the round-2 fix `e2b8a161`. The first try (build `0ef34f82`) wrote the setting off but the screen kept showing the switch on (`workshop:test-evidence/plan93-P93-K1-KB-SWITCH.json`). On build `5537e84c` the section read "Not installed", the switch and its line read off, and the saved setting was off after 5 s, after 30 s and after leaving the tab and coming back (`plan93-P93-K1-KB-SWITCH-try2.json`). The Download half is not part of this fix: after Download the screen kept showing off while the saved setting was on (`plan93-P93-K1-KB-SWITCH-try2-followup.json`); it is the new open Bugs entry about the switch after the library is downloaded again.

## Plan 93 block S1: the fix the stand-in passed

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-14 (plan 93 stand-in sweep), copied line for line from its Verify entry, with the closing note added at the end._

### "Run AI on this Deck" should be on by default (closed 2026-10-14)

- ★ `[ollama]` **"Run AI on this Deck" should be on by default** — **VERIFY, fixed 2026-10-14 (plan 93, `5397a614`, `33a50b8e`, test fix `336861ad`). Was OPEN, reported 2026-10-13 by the maintainer.**
  A fresh install should start with it switched on.
  **Fixed 2026-10-14 (plan 93):** a fresh install starts with the switch on and shows the Local runtime (beta) notice once on its first open; a saved "off" stays off. Owes row **P93-B1-WIPE-DEFAULT** on the Deck (on the stand-in, after Clear all plugin data).

**Closed 2026-10-14 (plan 93 block S1, the stand-in, this PC, build `7888115e`):** passed on the stand-in (this PC), the plan's machine for a wipe, row P93-B1-WIPE-DEFAULT. Run AI on this Deck read off before Clear all plugin data and on after it, with no press of mine on it. Evidence `workshop:test-evidence/plan93-P93-B1-WIPE-DEFAULT-standin.json`.

## Plan 93 report answers (D131, 2026-10-16)

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-16, copied line for line from the Bugs and Verify entries, with the closing line added at the end of each._

### In the chats menu, Down skips the Rename chat and Save to Desktop note rows (closed 2026-10-16)

- ★ `[focus]` **In the chats menu, Down skips the Rename chat and Save to Desktop note rows** — **OPEN, seen 2026-10-11 by the Deck driver (plan 89); a sighting, not yet checked.**
  Going Down the menu the ring went New chat, Sum up this chat, Delete chat: the Rename chat and Save to Desktop note rows were not visited. Not known whether they are meant to be left out. Seen by the driver, no evidence file.

**Closed 2026-10-16:** designed. The maintainer keeps the two-column grid ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 6).

### On the Settings tab, Left or Right on the Text size choices scrolls the page down (closed 2026-10-16)

- ★★ `[focus]` **On the Settings tab, Left or Right on the Text size choices scrolls the page down** — **VERIFY, fixed 2026-10-11 (plan 89, `4cd82df5`, `9b4d0503`, with the walk fix above). Was OPEN, found by the maintainer 2026-10-10 on the Deck's own screen (checks page).**
  The same change keeps the page still while the control is in Steam's comfortable band. Before the fix, Left or Right moved the page 100.8, 81.2 and 64.1 px on three presses (`workshop:test-evidence/plan89-M1-TAB-WALK.json`).
  **Deck 2026-10-11 (plan 89 block 3b, build `9b4d0503`, the monitor):** Left, Right, Right, Left on Text size moved the page 0 px each, and the choice ended on Small, where it started. Row **P89-TAB-WALK**; evidence `workshop:test-evidence/plan89-P89-TAB-WALK.json`. **Still owed: the maintainer's look on the Deck's own screen.** Older notes: [roadmap-details.md](../roadmap-details.md#on-the-settings-tab-left-or-right-on-the-text-size-choices-scrolls-the-page-down).
  **Deck 2026-10-14 (plan 93 Deck block C part 1, the Deck's own screen, row P89-TAB-WALK):** Settings and Developer, 26 presses each way: the largest move was 138 px against a limit of 227, no jump at the end, no creep, and Left and Right on Text size moved the page 0 px. The section lines read 92 percent visible, the rig's known false alarm (its own Bugs entry; the files mark visibility UNCLEAR). Evidence `workshop:test-evidence/plan93-P89-TAB-WALK-OWN-SCREEN-SETTINGS.json`, `-DEVELOPER.json`. **Still owed: the maintainer's word** (plan 93 question 14b).

**Closed 2026-10-16:** passed on the Deck's own screen, row P89-TAB-WALK, `workshop:test-evidence/plan93-P89-TAB-WALK-OWN-SCREEN-SETTINGS.json`, plus [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 5.

### Walking Settings and Developer with the D-pad: the page moves at every press, then jumps at the end (closed 2026-10-16)

- ★★ `[focus]` **Walking Settings and Developer with the D-pad: the page moves at every press, then jumps at the end** — **VERIFY, fixed 2026-10-11 (plan 89, `4cd82df5`, `9b4d0503`). Was OPEN, found by the maintainer 2026-10-10 on the Deck's own screen (checks page).**
  The page now stays still while the control is in Steam's comfortable band and turns by one step, under half the pane, when it leaves it; there is no jump at the end. Tests: `src/features/plugin-shell/TabBodyFocusRoot.walk.test.tsx`, describe "the page turns only near the edge (plan 89, M1)".
  **Deck 2026-10-11 (plan 89 block 3b, build `9b4d0503`, the monitor):** the page moved on 4 of 14 presses going down Settings and 4 of 14 going up (inside the one-in-three line); Developer 6 of 16 down (one over the line) and 7 of 16 up; largest move 363 px against half the pane, 370; no jump at the end; every stop visible; no creep. Developer's page is 1,875 px longer than the window, so steps under half a screen need at least 6 moves: the session counted it as working as designed, and the maintainer's call 20 ([D128](../audit/maintainer-decisions-locked.md#d128--locked-2026-10-11-raised-2026-10-11--plan-89-the-bug-list-and-the-verify-list-as-close-to-empty-as-they-can-get-the-fifteen-calls)) says the page moving on every second press is fine. Row **P89-TAB-WALK**; evidence `workshop:test-evidence/plan89-P89-TAB-WALK.json`.
  **Still owed: only the maintainer's look on the Deck's own screen** (the monitor was live all night). The maintainer's wish for a smooth glide is not measured. Older notes, word for word: [roadmap-details.md](../roadmap-details.md#walking-settings-and-developer-with-the-d-pad-the-page-moves-at-every-press-then-jumps-at-the-end).
  **Deck 2026-10-14 (plan 93 Deck block C part 1, the Deck's own screen, row P89-TAB-WALK):** Settings and Developer, 26 presses each way: the largest move was 138 px against a limit of 227, no jump at the end, no creep. The section lines read 92 percent visible, the rig's known false alarm (its own Bugs entry; the files mark visibility UNCLEAR). Evidence `workshop:test-evidence/plan93-P89-TAB-WALK-OWN-SCREEN-SETTINGS.json`, `-DEVELOPER.json`. **Still owed: the maintainer's word** (plan 93 question 14b).

**Closed 2026-10-16:** passed on the Deck's own screen, row P89-TAB-WALK, `workshop:test-evidence/plan93-P89-TAB-WALK-OWN-SCREEN-SETTINGS.json` and `workshop:test-evidence/plan93-P89-TAB-WALK-OWN-SCREEN-DEVELOPER.json`, plus [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 5.

### Up from the answer bubble, with Steam's ring on the whole answer, scrolls the whole answer instead of moving the ring (closed 2026-10-16)

- ★★ `[focus]` **Up from the answer bubble, with Steam's ring on the whole answer, scrolls the whole answer instead of moving the ring** — **OPEN, found 2026-10-02 while fixing the trap (plan 79); not a trap, since the press does something.**
  Not fixed. A test comment calls it by design (Up leaves the bubble after scrolling it back). The maintainer will check it by hand later. Seen in the test setup's walk, not on the Deck. No evidence file.

**Closed 2026-10-16:** designed. The maintainer keeps "Up scrolls first" ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page), call 8).

## Plan 86 step 0 (2026-10-16)

_Moved out of [roadmap.md](../roadmap.md) on 2026-10-16, copied line for line from the Bugs entry, with the closing line added at the end._

### Merge the unlanded work left in thirteen old helper copies into experimental (closed 2026-10-16)

- ★ `[repo]` **Merge the unlanded work left in thirteen old helper copies into experimental** — **OPEN, found 2026-10-11 (plan 89 clean-up); the maintainer asked for it to be merged ([D128](../audit/maintainer-decisions-locked.md#d128--locked-2026-10-11-raised-2026-10-11--plan-89-the-bug-list-and-the-verify-list-as-close-to-empty-as-they-can-get-the-fifteen-calls) call 19).**
  On 2026-10-11, 23 old helper copies whose work had all landed were deleted. These 13 were kept, because each holds commits or files that are not on experimental.
  They were matched by commit title, so some may have landed under another title: check each before merging. Two are marked by their own commit as not to land until the maintainer picks (the Hollow Knight wording swaps).
  Each copy lives at `.claude/worktrees/<name>` on branch `refactor/<name>`. The full list, copy by copy: [roadmap-details.md](roadmap-details-closed.md#merge-the-unlanded-work-left-in-thirteen-old-helper-copies-into-experimental).

**Closed 2026-10-16 (plan 86 step 0, commit `719aac71`):** nothing needed landing. Every leftover commit was checked by content and was already in under another title: the five games' notes, Skyrim's notes and fact-checks, Skyrim's spoiler caution, the shared tip's credit-line fix, the preset-chip and voice tidy-ups, the follow-up test setup, and the carried-subject step. Two were dropped with reasons: the stale settings-snapshot move (plan 86 step 6a replaces it) and plan 81's revert copy (a measuring copy, never meant to land). The two Hollow Knight wording swaps are saved for later as patch files in the workshop repo's `held-back/` folder ([D132](../audit/maintainer-decisions-locked.md#d132--locked-2026-10-16-raised-2026-10-16--plan-86-go-day-the-four-calls-before-step-0) call 2). Two loose files went to the workshop. All 62 old copies were removed on 2026-10-16; their branches were kept. Evidence: [plan 86 § 12](../planning/86-clean-up-round-three.md), the entry "step 0 item 3, the 13 old copies", and commit `719aac71`.

## Plan 86 step 3 (2026-10-16)

_Moved out of [roadmap.md](../roadmap.md) and [roadmap-shelved.md](../roadmap-shelved.md) on 2026-10-16, copied line for line, with the closing line added at the end of each._

### The Steam Web API key is stored in plain text in the plugin's settings file, and a Deck driver printed it once into a session's tool output on 2026-10-11 (closed 2026-10-16)

- ★ `[security]` **The Steam Web API key is stored in plain text in the plugin's settings file, and a Deck driver printed it once into a session's tool output on 2026-10-11** — **OPEN, found 2026-10-11 (plan 89).**
  The key sits in the plugin's settings file as plain text. During the Deck night a driver printed the file's values into a session's tool output once. No evidence file holds the key. The maintainer was told and may make a new key. Not decided: whether the key should be stored some other way.
  **2026-10-16:** closes when plan 86 step 3 removes the Steam ban lookup and the stored key (call 1 of [D132](../audit/maintainer-decisions-locked.md#d132--locked-2026-10-16-raised-2026-10-16--plan-86-go-day-the-four-calls-before-step-0), which replaced call 7 of [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page)); see the Features entry "Retire the Steam ban lookup".

**Closed 2026-10-16 (plan 86 step 3, `357e5b55`):** the ban lookup, its Developer key field and its Permissions switch were removed, and the saved key is taken out of the settings file on the first load of the new version. Passed on the Deck's own screen (build `cf724c9f`): `workshop:test-evidence/plan86-B0-KEYS-FIRST-LOAD.json`.

### Retire the Steam ban lookup (closed 2026-10-16)

- ★★ `[perms]` **Retire the Steam ban lookup** — **OPEN, called 2026-10-16: removed completely in plan 86 step 3 ([D132](../audit/maintainer-decisions-locked.md#d132--locked-2026-10-16-raised-2026-10-16--plan-86-go-day-the-four-calls-before-step-0) call 1).**
  The ban lookup, its `bonsai:vac-check` command, its Developer → Integrations key field, its permission switch and the stored Steam Web API key are all taken out, not just hidden. This replaces the "hide it for now" call ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 10), which was never built. It stays open until plan 86 step 3 lands. Removing the stored key closes the plain-text key bug in Bugs. Not touched here: VAC Phase 2 (opponent IDs) further down, which plan 86 step 3 moves to the shelved list.

**Closed 2026-10-16 (plan 86 step 3, `357e5b55`):** the lookup, its command, its Developer key field and its Permissions switch are removed. Evidence: `workshop:test-evidence/plan86-B2-PERMISSIONS.json`, `workshop:test-evidence/plan86-B1-DEVELOPER.json`, `workshop:test-evidence/plan86-B3-VAC-COMMAND.json`, `workshop:test-evidence/plan86-B3-PERMISSION-HINT.json`. The chip half of P86-BAN-GONE-01 is still owed.

### Full-quality reading from a LAN PC (retired 2026-10-16)

- ★★★ `[voice]` **Full-quality reading from a LAN PC** — **OPEN, deliberately not built 2026-09-08 ([D74](../audit/maintainer-decisions-locked.md#d74--partly-locked-2026-09-05-raised-the-same-day--reading-answers-aloud-five-calls-locked-one-open)); reopened only if the local port fails its Deck test.**
  A speech server on a PC in the house would read answers in the full character voice, far faster than real time. Never the default: not offline.
  Dropped on purpose: a second program on the person's PC with its own heavy install and an address to paste into Settings. The entry stays so the reason is on record. [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).

**Retired 2026-10-16:** Read aloud was removed in plan 86 step 3 (`8bcf0160`, `181c30ef`).

### With Voice replies on "When I asked by voice", a spoken question's answer may not read itself aloud (retired 2026-10-16)

- ★★ `[voice]` **With Voice replies on "When I asked by voice", a spoken question's answer may not read itself aloud** — **VERIFY, fixed 2026-09-30 (plan 78 helper M, `c3a1f16a`, `27a450ed`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The note "this came from the mic" is now written the moment Ask is pressed, so a spoken question's answer reads itself. Proven by tests that failed before the fix (`src/features/voice/useVoiceAskWithReadAloud.test.tsx`, 6 tests; 2 more in `src/hooks/useReadAloud.test.ts`). "Always" and "Off" were never affected.
  Limits: a retry of a spoken question counts as typed and is not read. The first-moments finding (`27a450ed`) rests on its unit test only. Full text: [roadmap-details.md](../roadmap-details.md#with-voice-replies-on-when-i-asked-by-voice-a-spoken-questions-answer-may-not-read-itself-aloud).
  Deck check owed, and it is the maintainer's, with a real voice: row **READ-ALOUD-05** (could not run 2026-10-03: the Deck's microphone path delivered silence; `workshop:test-evidence/plan81-READ-ALOUD-05.json`). Evidence for the finding `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (findings 4 to 6).

**Retired 2026-10-16:** Read aloud and the Voice replies setting were removed in plan 86 step 3 (`8bcf0160`, `181c30ef`).

### In-IDE preview never gets past its loading screen (retired 2026-10-16)

- ★ `[platform]` **In-IDE preview never gets past its loading screen** — **shelved 2026-09-11.** On the maintainer's
  machine the preview stops on "Loading plugin preview". It takes commands but never answers, and it made no screenshot.
  Not a gate for anything: the Deck is the gate.
  [Decision D93](../audit/maintainer-decisions-locked.md#d93--locked-2026-09-11--the-deck-is-the-gate-the-preview-is-shelved-device-checks-are-queued) · [Plan 51](../../../bonsAI-workshop/archive/51-refactor-round-two.md).
  Unshelves when: the preview loads the plugin on the maintainer's machine.

**Retired 2026-10-16:** the preview test tool was removed in plan 86 step 3 (`ebd791d0`, `044bedc3`, `ca436256`); a copy is in `workshop:held-back/preview-tool/`.

### Trained voices for the bundled characters (retired 2026-10-16)

- ★★★ `[voice]` **Trained voices for the bundled characters** — **shelved with the clip route 2026-09-08.** The fallback if
  the copying model is too slow beside a game: a small trained voice file per character, about 60 MB, made once on the
  maintainer's PC and downloaded on demand. The fastest way to read. It also means the plugin hosts its own voice files
  for the first time. [Decision D74](../audit/maintainer-decisions-locked.md#d74--partly-locked-2026-09-05-raised-the-same-day--reading-answers-aloud-five-calls-locked-one-open) · [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).
  Unshelves when: the same gates as "Voices for the bundled characters" are met, and the maintainer agrees the plugin
  may host voice files.

**Retired 2026-10-16:** Read aloud was removed in plan 86 step 3 (`8bcf0160`, `181c30ef`), so no voice is needed.

### Voices for the bundled characters (retired 2026-10-16)

- ★★★ `[voice]` **Voices for the bundled characters** — **shelved 2026-09-08.** Each character would get a voice invented
  once on the maintainer's PC and shipped as a five to ten second clip, read on the device by a small copying model.
  Shelved because a voice is not covered by fair use, every character is voiced by a real actor, and "free" is no defence
  under the newer AI-voice laws. [Decision D74](../audit/maintainer-decisions-locked.md#d74--partly-locked-2026-09-05-raised-the-same-day--reading-answers-aloud-five-calls-locked-one-open) · [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).
  Unshelves when: the character sweep ("Which bundled characters copy a real person", in Features) is done, a person
  qualified to give one has done a legal check, and the open licence call (D74 call 11) is answered.

**Retired 2026-10-16:** Read aloud was removed in plan 86 step 3 (`8bcf0160`, `181c30ef`), so no voice is needed.

### A voice for a custom character (retired 2026-10-16)

- ★★★★ `[voice]` **A voice for a custom character** — **shelved with the bundled voices 2026-09-08.** Type a name, press
  **Generate voice**, wait minutes once while the device invents a voice. After that the small copying model reads that
  character in it. Needs an optional download of about one gigabyte, with the warning "minutes on a Steam Deck, seconds
  on a stronger machine". No LAN server. Phase 0 is a half-day Deck test of the port.
  [Decision D74](../audit/maintainer-decisions-locked.md#d74--partly-locked-2026-09-05-raised-the-same-day--reading-answers-aloud-five-calls-locked-one-open) · [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).
  Unshelves when: the same legal gate as the bundled voices is passed.

**Retired 2026-10-16:** Read aloud was removed in plan 86 step 3 (`8bcf0160`, `181c30ef`), so no voice is needed.

### Plan 86 step 3: five features and a developer tool taken out, the glossary words moved into the knowledge library (closed 2026-10-16)

- ★★ `[repo]` **Plan 86 step 3: five features and a developer tool taken out, the glossary words moved into the knowledge library** — **VERIFY, landed 2026-10-16 (build `cf724c9f`, every check green at each landing). The first half of the Deck block passed on the Deck's own screen; the second half is owed.**
  Gone: the in-panel preview test tool (a developer tool) · the weekly model-list download · the Steam ban lookup · Read aloud and Voice replies · the UI scale setting. "kiting" and "overclock" now come from the knowledge library, so a library without the new table shows plain words. Calls: [D133](../audit/maintainer-decisions-locked.md#d133--locked-2026-10-16-raised-2026-10-16--plan-86-step-2-approve-the-cut-lists-and-the-folder-map-and-twelve-smaller-calls) and plan 86 § 4 call 12.
  Passed: Settings has 8 sections, Permissions 4 switches (each off and on, kept after reopening), Developer 5; the models box reads "Live sizes" and downloads no list; no speaker in an answer, nothing speaks, the long-answer walk is clean; the settings file holds no Steam key after the first load. Sizes: the one real change is the answer's bottom space (25 px to none, the speaker's band), so UI scale removal changed no size (the session's reading; the evidence file says UNCLEAR). Evidence `workshop:test-evidence/plan86-B1-COMPARE.json` and the other `plan86-B*` files named on the rows.
  **Still owed (plan 86 step 3 Deck block, second half):** voice input start to finish (**P86-VOICE-01**), the glossary words with, without and with an older library, the switch off and another game (**P86-GLOSSARY-01**), the free-play sweep (**P86-FREEPLAY-01**), the removed settings keys after a saved change (**P86-KEYS-01**), and the chip half of the ban lookup check (**P86-BAN-GONE-01**). Rows in [testing.md](../testing.md).
  Test names that went and came, for step 5's comparison: [step-3-test-name-changes.txt](../../../bonsAI-workshop/audit/clean-up-round-three/step-3-test-name-changes.txt) (289 went, 80 came).

**Closed 2026-10-16 (plan 86 step 3):** the second half of the Deck block passed on the Deck's own screen (build `cf724c9f`): voice input, the glossary words, the free-play sweep and the removed settings keys. Evidence is named in the roadmap's Done line. The chip half of P86-BAN-GONE-01 is still owed.

### Plan 94: the fresh-install walk (closed 2026-10-17)

- ★★ `[chips]` **After the quick start is opened and closed, the help chip stayed and the suggestion chips never took the row** — **VERIFY until 2026-10-17, fixed 2026-10-01 (plan 78 helper P, `f0a4f2c4`). Was OPEN, found on the Deck 2026-10-01 (build `9feef02e`).**
  Real, and there for weeks; it showed once one chip filled the whole row. Opening the quick start left a note of the session saying "help not seen", and the fresh panel trusted it over the stored flag. The popup now marks the note as seen. Tests: `src/index.helpChip.test.tsx` (4, 2 fail without the fix). Full cause: [roadmap-details.md](../roadmap-details.md#after-the-quick-start-is-opened-and-closed-the-help-chip-stayed-and-the-suggestion-chips-never-took-the-row).
  **2026-10-10 (plan 87, `03551e1f`):** the help chip can now be reached with the D-pad (see the new entry on empty new chats), so the stand-in can retry the open-and-close half. Still owed; row **P78-HELP-CHIP-DISMISS**.
  Older dated notes (2026-10-01, 2026-10-03, 2026-10-09): [roadmap-details.md](../roadmap-details.md#after-the-quick-start-is-opened-and-closed-the-help-chip-stayed-and-the-suggestion-chips-never-took-the-row).
  **2026-10-10 (plan 87 stand-in S1, this PC, build `9b9d21b2`): PASS on the stand-in only, never a Deck pass.** After Clear all plugin data, A on "How to use bonsAI" opened "Using bonsAI"; B closed it; the help chip was gone and two ordinary suggestion chips took the row; after closing and reopening the plugin the help chip was still gone. Side note: after the quick start closed, the ring landed on the tab bar, not on a chip. The Deck half stays with the maintainer's first-install check (the Deck's data is never wiped). Evidence `workshop:test-evidence/plan87-S-S1-HELP-CHIP-try2.json`. **Stand-in 2026-10-14 (plan 93 block S1, this PC, build `7888115e`):** after a wipe and the two notices, one Up from the question box put the ring on "How to use bonsAI", fully on screen (box x48 y572 w300 h30, inside the 679 px page); the quick start was not opened in that run, so the open-and-close half is unchanged (`workshop:test-evidence/plan93-P93-B3-FIRST-RUN-standin.json`).

**Closed 2026-10-17 (plan 94 block 1b, build `e9b50cc8`, a real first run on the Deck's own screen):** passed. After Clear all data, one wide "How to use bonsAI" chip (300 by 30 px) showed; A opened "Using bonsAI" (163 words, Got it and Cancel); B closed it; two ordinary chips took the row and stayed after close and reopen. The ring went to the tab bar, not a chip. The "Got it" close was not run (no way to reopen the quick start). Evidence `workshop:test-evidence/plan94-P94-HELP-CHIP-try2.json`.

### Plan 96: the ship-ready bug session (closed 2026-10-18)

- ★★ `[voice]` **Ask pressed about 2 s into a recording sent only the first half of the sentence** — **OPEN, found 2026-10-17 (plan 94 block 5, build `e9b50cc8`).**
  42 of 82 characters went. Plan 86's block had this passing on the previous build. One try. Evidence `workshop:test-evidence/plan94-P94-VOICE-ASK.json`.
  **Closed 2026-10-18 (plan 96, Deck block V, the Deck's own screen): works as designed.** Three tries with a recorded 82-character sentence of about 5 s: Ask pressed 2 s in sent the 36 characters spoken by then; Ask pressed at 5 s and at 8 s sent the whole sentence. Ask stops the recording and sends what has been said so far. The maintainer's real-microphone hand check (checks page, check 4) stays owed in the Verify entries for the microphone. Evidence `workshop:test-evidence/plan96-P96-F7-ASK-WHILE-1.json`, `plan96-P96-F7-ASK-WHILE-2.json`, `plan96-P96-F7-ASK-WHILE-3.json`.

- ★★★ `[focus]` **After a stopped answer, Down goes round a three-stop loop and never reaches the Ask box** — **OPEN, found 2026-10-16 (plan 86 step 3 Deck block, build `cf724c9f`); a D-pad trap with a way out.**
  The loop is the question row, the answer text and Retry. Seen twice, with and without a game. Right onto Copy, then Down twice, gets out; after a fresh complete answer the loop is gone. Reading of the code: the answer's Down chain ends in `focusDownFromLiveAnswerBubble` → `focusReplyUtilityRow` (`src/shared/dpad/liveTurnFocusGraph.ts`), which tries the turn's Retry before Copy, and a stopped turn has no Helpful or Show details to stop on first. Nothing there changed in step 3, so it is older. Same shape as the September loop fixed for restored turns. Evidence `workshop:test-evidence/plan86-FINDING-STOPPED-ANSWER-DOWN-LOOP.json`.
  **2026-10-17 (plan 94 block 4, Deck, build `e9b50cc8`): NOT reproduced.** A stopped answer (2,266 characters kept, "Stopped - partial answer kept") with a notes card under it: Down went Show details, the notes card, the dock's Show details, the question box, then Ask; Retry kept the stopped turn and wrote a new one. No loop. Not a fix; the case may need an answer without that card. Evidence `workshop:test-evidence/plan94-P94-STOP-RETRY.json`.
  **Closed 2026-10-18 (plan 96 block M, Deck's own screen, build `a1b00906`): NOT reproduced on two builds.** With "Use local knowledge base" off and no notes card, a stopped answer's Down reached the question box in 3 presses (answer text, Show details, a chip, question box) with no stop visited twice (`workshop:test-evidence/plan96-P96-R2-STOP-NOCARD-1.json`); a second try took 4 presses with no repeat, though a notes card was drawn that time with the switch off (`plan96-P96-R2-STOP-NOCARD-2.json`; filed as a question in the knowledge-base roadmap). Plan 94 could not reproduce it either (`plan94-P94-STOP-RETRY.json`). Not a fix: the case may still need a setup nobody has found.

- ★ `[focus]` **Under "Not really", Down skips "Too long" and "Too short", and the rating row under a stopped answer is skipped by the D-pad** — **OPEN, found 2026-10-17 (plan 94 block 4, build `e9b50cc8`).**
  Skipped in both directions on the stopped answer. Evidence `workshop:test-evidence/plan94-P94-RATING.json`, `workshop:test-evidence/plan94-P94-STOP-RETRY.json`.
  **Closed 2026-10-18 (plan 96): both halves are by design.** The greyed rating buttons under a stopped answer are stepped over on purpose (plan 56); the reasons are two rows where Down walks the first column and Right reaches the second, as in the chats menu (plan 93). The session's call; the maintainer was told on 2026-10-18 and did not object.

- ★ `[ollama]` **Maintainer's call: "Update AI & models" downloads the Ollama program again on every press** — **OPEN, found 2026-10-17 (plan 94 block 2, build `e9b50cc8`).**
  The second press ran the installer download again, then read "Ollama 0.40.6 is up to date. 2 models refreshed." By design for an update button, or check the version first? Evidence `workshop:test-evidence/plan94-P94-INSTALL-OLLAMA.json`.
  **Closed 2026-10-17 by the maintainer's call (plan 96 § 2 call 2):** pressing Update AI & models runs the installer again by design, as long as the Internet downloads permission is on. The part that must hold with downloads off (the button shows the permission line and the box and downloads nothing) is the passed row P89-UPDATE-DOWNLOADS-OFF (`workshop:test-evidence/plan89-F2-UPDATE-DOWNLOADS-OFF.json`), so no new row was added.

- ★ `[ollama]` **Maintainer's call: should "Run AI on this Deck" start off on a fresh install?** — **OPEN, found 2026-10-17 (plan 94 block 1, build `e9b50cc8`).**
  It is ON with nothing installed, so the Ollama tab opens on a red "Unreachable" line. The README tells a new player to switch it on. Evidence `workshop:test-evidence/plan94-P94-SETTINGS-DEFAULTS.json`, `workshop:test-evidence/plan94-P94-KB-CANCEL-BOX.json`.
  **Closed 2026-10-17 by the maintainer's call (plan 96 § 2 call 1):** "Run AI on this Deck" starts ON, and a new first-run popup asks where the AI should run, right after the beta notice. The popup was lane N1 of plan 96 and landed 2026-10-18 (`6ac70ced`, `2b0f1436`, `5da13f81`); it now waits in Verify for row P96-N1-FIRST-RUN-POPUP.

- ★ `[ui]` **The AI models window says "LICENCE" (British spelling)** — **OPEN, found 2026-10-17 (plan 95 filming, build `e9b50cc8`).**
  The README is now in US spelling ("License"), at the maintainer's call; the window's filter heading still reads LICENCE, and the guide says "licence labels". Maintainer's call whether the plugin's own words follow.
  **Closed 2026-10-18 (plan 96 F21, commit `de071362`):** the heading reads LICENSE and every word of the AI models window a player sees uses US spelling. No Deck row (wording only). The guide and the troubleshooting docs still say "licence"; that list is left for the README chat.

- ★ `[focus]` **After Dismiss on the mic hint, the ring sits on nothing, and Down from "Open Permissions" lands on "Dismiss"** — **VERIFY, fixed 2026-10-18 (plan 96 F11, `257ed37f`). Was OPEN, found 2026-10-16 (plan 86 step 3 Deck block, build `cf724c9f`) and 2026-10-17 (plan 94 block 5, build `e9b50cc8`).**
  Two entries that were one: the hint row the first saw is the mic hint, as plan 94's evidence shows. After Dismiss the next press had to place the ring again; Down from Open Permissions landed on Dismiss. Evidence `workshop:test-evidence/plan94-P94-VOICE-PERM.json`, `workshop:test-evidence/plan86-B3-PERMISSION-HINT.json`.
  **Fixed 2026-10-18 (plan 96 F11, commit `257ed37f`):** Open Permissions and Dismiss sit side by side, and Up and Dismiss hand the ring to the question box. Owes Deck row **P96-F11-HINT-RING**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F11-HINT-RING, second fix `3eed8d1d`, build `f7413dbc`).** The first fix (`257ed37f`) failed in block D: Down from Open Permissions still reached Dismiss, because a move between two stops inside one container is Steam's own. With each button in its own focus box, Down holds on both buttons, Right reaches Dismiss, Up goes to the question box and Dismiss hands the ring on (`workshop:test-evidence/plan96-P96-F11-HINT-RING-try2.json`; the failed first try `plan96-P96-F11-HINT-RING.json`).

- ★ `[ollama]` **Maintainer's call: the PC address should not need the port** — **VERIFY, fixed 2026-10-18 (plan 96 F26, `4d29bc6b`). Was OPEN, asked 2026-10-17 (plan 95 filming).**
  A player types only the PC's IP address; bonsAI assumes Ollama's usual port 11434, which the back end already adds when none is given. Say so in the line under the setting, change the box's hint and the README's example to a bare address.
  **Fixed 2026-10-18 (plan 96 F26, commit `4d29bc6b`):** The box's hint and the line under it now say a bare address is enough (the port is added). Docs lines that still show :11434 as an address to type go to the README chat: docs/guide.md lines 215 and 309, docs/development.md lines 317 and 208. Owes Deck row **P96-F26-BARE-ADDRESS**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck for the wording (row P96-F26-BARE-ADDRESS, build `a29f9eb0`).** The grey line under the PC address box reads "Just the PC's address, for example 192.168.1.20. bonsAI adds Ollama's usual port (11434) when you leave it out." (`workshop:test-evidence/plan96-P96-F26-BARE-ADDRESS.json`). A bare address actually connecting was not shown by that run.

- ★ `[ollama]` **No research-only licence pill could be read on the two Qwen 2.5 rows, and an extra qwen3.5:4b row is listed under "Open source only"** — **VERIFY, fixed 2026-10-18 (plan 96 F18, `9549d136`). Was OPEN, found 2026-10-17 (plan 94 block 2, build `e9b50cc8`).**
  The guide says the labels show; the driver could not read one. Unclear which is wrong. Evidence `workshop:test-evidence/plan94-P94-BROWSE-MODELS.json`.
  **Fixed 2026-10-18 (plan 96 F18, commit `9549d136`):** Every model row that is not open source now shows a pill saying why. The qwen3.5:4b row is an ordinary open-source row, not an extra one. Owes Deck row **P96-F18-PILLS**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F18-PILLS, build `a29f9eb0`).** With the open-weight choice on, qwen2.5vl:3b shows "Research only", the gemma4 and qwen3.5:4b rows keep the open-source pill and the heading reads LICENSE. The qwen2.5:3b row was not listed in that view, so its pill was not read (`workshop:test-evidence/plan96-P96-F18-PILLS and F21.json`).

- ★ `[ui]` **On the About tab the "Bugs & Feature Requests" link is clipped (67 % visible) and "Support my Steam Sale habit" is never a Down stop** — **VERIFY for the clipped half, fixed 2026-10-18 (plan 96 F16, `a978d095`); the Steam Sale half is BY DESIGN. Was OPEN, found 2026-10-17 (plan 94 block 1, build `e9b50cc8`).**
  Evidence `workshop:test-evidence/plan94-P94-TABS-WALK.json`.
  **Fixed 2026-10-18 (plan 96 F16, commit `a978d095`):** a long link label now wraps to two lines instead of being cut. Owes Deck row **P96-F16-ABOUT-LINKS**. "Support my Steam Sale habit" is by design (plan 92): the link sits beside the column and Right reaches it.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18 for the clipped half, passed on the Deck (row P96-F16-ABOUT-LINKS, build `a29f9eb0`); the Steam Sale half is by design.** All three links are Down stops; the Bugs link wraps to two lines with nothing cut; Right from it reaches "Support my Steam Sale habit" (`workshop:test-evidence/plan96-P96-F16-ABOUT-LINKS.json`).

- ★ `[ui]` **"Sum up this chat" is drawn greyed with no reason shown** — **VERIFY, fixed 2026-10-18 (plan 96 F14, `825238ec`). Was OPEN, found 2026-10-17 (plan 94 block 4, build `e9b50cc8`).**
  It was greyed after 8 answers. By the code it turns on only once the chat is longer than the AI's memory window. Evidence `workshop:test-evidence/plan94-P94-SUM-UP.json`.
  **Fixed 2026-10-18 (plan 96 F14, commit `825238ec`):** A on the greyed entry in the chats menu now shows a toast: "Available once the chat is longer than the AI's memory." Owes Deck row **P96-F14-SUM-UP**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F14-SUM-UP, build `f7413dbc`).** In a new empty chat the entry is greyed and A shows the toast "Available once the chat is longer than the AI's ..." with nothing else happening (`workshop:test-evidence/plan96-P96-F14-SUM-UP-try2.json`). Block D's try was UNCLEAR: the test chat was long, so the entry read "Sum up again" (`plan96-P96-F14-SUM-UP.json`).

- ★ `[ui]` **The knowledge library line reads "Installed - version 2026.10.17" with no game count** — **VERIFY, fixed 2026-10-18 (plan 96 F15, `ec6db98f`). Was OPEN, found 2026-10-17 (plan 94 block 3, build `e9b50cc8`).**
  The file holds 38 games and 414 sections. Evidence `workshop:test-evidence/plan94-P94-KB-DOWNLOAD.json`.
  **Fixed 2026-10-18 (plan 96 F15, commit `ec6db98f`):** The library line now says how many games the library holds (38 for the shipped library). Owes Deck row **P96-F15-KB-COUNT**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F15-KB-COUNT, build `a29f9eb0`).** The library line reads "Installed — version 2026.10.17, 38 games" (`workshop:test-evidence/plan96-P96-F15-KB-COUNT.json`).

- ★ `[ui]` **The Strategy checklist says progress lasts "until you reset session cache", and there is no such button** — **VERIFY, fixed 2026-10-18 (plan 96 F20, `73e4049e`). Was OPEN, found 2026-10-17 (plan 95, reading the code).**
  What really clears the ticks: a new Strategy question that is not a choice press, leaving Strategy mode, or Clear all data. Say that instead.
  **Fixed 2026-10-18 (plan 96 F20, commit `73e4049e`):** The note now names what really clears the ticks: a new Strategy question, leaving Strategy mode, or Clear cache or Clear all data. Owes Deck row **P96-F20-CHECKLIST-NOTE**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F20-CHECKLIST-NOTE, build `a29f9eb0`).** The note reads "Your ticks are saved until you ask a new Strategy question, leave Strategy mode, or use Clear cache or Clear all data in Settings.", word for word (`workshop:test-evidence/plan96-P96-F20-CHECKLIST-NOTE.json`).

- ★ `[ui]` **With the AI on a PC, two buttons in "Where AI runs" have a white background unlike every other button in the plugin** — **VERIFY, fixed 2026-10-18 (plan 96 F23, `e6802e1b`). Was OPEN, reported 2026-10-17 by the maintainer (plan 95 filming).**
  The saved-address button ("PC") and "Save current PC address as quick host" on the Ollama tab draw white; make them match the plugin's other buttons. Seen in the README pictures of that section, both screens.
  **Fixed 2026-10-18 (plan 96 F23, commit `e6802e1b`):** The saved PC address buttons and the found-on-network buttons now use the frosted button look the other buttons have. Owes Deck row **P96-F23-HOST-BUTTONS**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F23-HOST-BUTTONS, build `a29f9eb0`).** The look check on the Ollama tab found nothing. No saved host existed, so a saved-address button itself was not on screen; the "Save current PC address as quick host" button was (`workshop:test-evidence/plan96-P96-F23-HOST-BUTTONS.json`).

- ★★ `[ask]` **With no AI installed, a question is answered with a message that blames the Model policy tier and has no button to the Ollama tab** — **VERIFY, fixed 2026-10-18 (plan 96 F1, `5d28ee99`, `79034995`). Was OPEN, found 2026-10-17 (plan 94 block 1, build `e9b50cc8`).**
  It answers in under a second ("No models in the fallback list match your Model policy tier..."). The real cause, Ollama not installed, is never named. A new player's first message. Evidence `workshop:test-evidence/plan94-P94-ASK-NO-AI.json`.
  **Fixed 2026-10-18 (plan 96 F1, commits `5d28ee99`, `79034995`):** With no AI installed, the answer now says "The AI is not set up on this Deck yet" and offers a button that opens the Ollama tab. Owes Deck row **P96-F1-NO-AI**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F1-NO-AI, second fix `ace86686`, build `f7413dbc`).** The answer says "The AI is not set up on this Deck yet" with no word "tier", and a button "Open the Ollama tab" under it lands on the Ollama tab (`workshop:test-evidence/plan96-P96-F1-NO-AI-try2.json`). Block D's first try had the answer but no button (`plan96-P96-F1-NO-AI.json`). The button first drew as a light button in the look check; fixed in `bba825e5`, and QA-LOOK-01 still owes one run on Main for it (in Verify, under the buttons sweep).

- ★★ `[chips]` `[layout]` **Maintainer's ask: the suggestion chips change too fast and their text is too big** — **VERIFY, fixed 2026-10-18 (plan 96 F22, `8685acbe`, `345c8cc7`, `d4c6bf2f`). Was OPEN, asked 2026-10-17 (plan 95 filming).**
  The row feels busy: slow the changes down (today a chip stays 4 to 9 s, or 6 to 14 s at the slower pace, and fades over about 1 s). A long chip's scrolling text should play through at least once before the row moves on. Make the chip text smaller (12 points today) so more of a question fits without scrolling, and if that leaves empty space above and below the words, make the chips shorter too. Planned in [plan 96](planning/96-ship-ready-bug-session.md) row F22.
  **Fixed 2026-10-18 (plan 96 F22, commits `8685acbe`, `345c8cc7`, `d4c6bf2f`):** Measured first on the Deck (`workshop:test-evidence/plan96-P96-F22-CHIP-MEASURE.json`: in the two-chip row the words need 140 to 232 px in 129; the one-chip row fits). Pace: one chip stays 6 to 12 s, two chips 9 to 18 s, fades 1.2 s (a test checks a long chip is never replaced before its whole scroll has played). Size: words 11 px, chips 26 px tall. The maintainer's eye is still owed. Owes Deck row **P96-F22-CHIP-PACE-SIZE**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, the size half passed on the Deck (row P96-F22-CHIP-PACE-SIZE, build `a29f9eb0`); the pace is the maintainer's eye.** Chips are 26 px tall; the words read 9.9 px because the Deck is on the Small text size (11 px at Normal). The one-chip row changes every 8 to 10 s; in the two-chip row changes were 4.0 to 12 s apart, mostly about 6 s, which the session reads as the two spots alternating; every long chip scrolled to its end before it changed (`workshop:test-evidence/plan96-P96-F22-CHIP-PACE-SIZE.json`). **Maintainer's call:** should the two-chip row change no more often than once every 6 s?

- ★★ `[focus]` **"Attach recent screenshot" opens a grid of screenshots the controller cannot enter** — **VERIFY, fixed 2026-10-18 (plan 96 F5, `e3b221b6`). Was OPEN, found 2026-10-17 (plan 94 block 8, build `e9b50cc8`).**
  After A on the menu item nothing has focus, and presses move the ring across chat controls hidden behind the grid. B once leaves the grid open; B twice closes the plugin. Evidence `workshop:test-evidence/plan94-P94-SCREENSHOT-try2.json`.
  **2026-10-17 (plan 95 filming, Deck screen and monitor, build `e9b50cc8`):** reached by the D-pad: after A on the item nothing has focus, but Down from **Ask** goes to the grid's Back button and then the newest picture, and A attaches it. The first presses still wander the chat behind the grid, which a player would not expect.
  **Fixed 2026-10-18 (plan 96 F5, commit `e3b221b6`):** The ring lands on the newest picture and B closes the picker only; after B the ring goes to the question box, not the paperclip. Whether the picker works by touch is the maintainer's check 3 on the checks page. Owes Deck row **P96-F5-PICKER**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18 for the picker, passed on the Deck (row P96-F5-PICKER, build `a29f9eb0`).** The ring lands on the newest picture, the grid moves stay inside it, B closes the picker only with the ring on the question box, and A attaches the picture (`workshop:test-evidence/plan96-P96-F5-PICKER.json`). The answer half failed and is its own Bugs entry (asking about the attached picture answers "incomplete stream").

- ★★ `[focus]` **"Explain further" on a glossary word cannot be reached with the D-pad, and the question it sends has no game name** — **VERIFY, fixed 2026-10-18 (plan 96 F6, `3e29bb92`). Was OPEN, found 2026-10-17 (plan 94 block 7, build `e9b50cc8`).**
  Down from an open word goes to the next word and closes the box; Right goes to Copy. It fires only on A on the word. It sends "Explain: overclock" (the answer still named the game). Evidence `workshop:test-evidence/plan94-P94-GLOSSARY.json`.
  **Fixed 2026-10-18 (plan 96 F6, commit `3e29bb92`):** Down from an open word now reaches Explain further, and the question it sends names the game. Owes Deck row **P96-F6-EXPLAIN**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck for the new behaviour (row P96-F6-EXPLAIN, second fix `749897c5`, build `f7413dbc`).** The first fix's separate stop took the ring but A and B were dead there until a plugin reload, so it was removed (`workshop:test-evidence/plan96-P96-F6-EXPLAIN.json`). Now the box shows "A again: ask the AI to explain further. B: close.", A on the open word sends "Explain: kiting (Deep Rock Galactic: Survivor)", and B closes with the ring on the word (`plan96-P96-F6-EXPLAIN-try2.json`). Two notes are in Bugs: the ring is on nothing after A, and the ring stall hit before the test.

- ★★ `[ollama]` **The first Thinking pick is lost behind its notice** — **VERIFY, fixed 2026-10-18 (plan 96 F3, `f2db2a56`). Was OPEN, found 2026-10-17 (plan 94 block 2, build `e9b50cc8`).**
  The first pick shows "Thinking shows on screen as it happens... Show it?"; after "Show thinking" the screen read Brief but the file stayed off, and the pick was gone after close and reopen. The second pick saved. Evidence `workshop:test-evidence/plan94-P94-REPLY-STYLE.json`.
  **Fixed 2026-10-18 (plan 96 F3, commit `f2db2a56`):** The first Thinking pick is now saved when "Show thinking" is pressed, so it holds after closing and reopening. Owes Deck row **P96-F3-THINKING**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F3-THINKING, build `a29f9eb0`).** Off, then Brief opened the notice; A on Show thinking kept Brief in the settings file and after close and reopen. Balanced to Brief shows no notice, by design (`workshop:test-evidence/plan96-P96-F3-THINKING.json`).

- ★★ `[reply]` **A ticked Strategy checklist step is lost when the panel is closed and reopened** — **VERIFY, fixed 2026-10-18 (plan 96 F4, `59731088`). Was OPEN, found 2026-10-17 (plan 94 block 5, build `e9b50cc8`).**
  The saved list file is emptied at reopen (twice, no game running). Maintainer's call whether a list with no game is meant to be kept. Evidence `workshop:test-evidence/plan94-P94-STRATEGY-try2.json`.
  **Fixed 2026-10-18 (plan 96 F4, commit `59731088`):** A ticked step now survives closing and reopening the panel. It is kept as one shared no-game list, not keyed by chat: the maintainer's "keyed by chat" half is left. Owes Deck row **P96-F4-TICK**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck, both halves (row P96-F4-TICK, second fix `68f9c1a9`, build `f7413dbc`).** The first try could not reach the steps with the D-pad (`workshop:test-evidence/plan96-P96-F4-TICK.json`). With their own focus nodes the steps are reachable, A ticks one, and the tick holds after close and reopen with and without a game, the saved file agreeing (`plan96-P96-F4-TICK-try2.json`). The list is one shared no-game list; the "keyed by chat" half stays a note.

- ★★ `[ui]` **The Strategy checklist uses on/off switches; it should use checkboxes** — **VERIFY, fixed 2026-10-18 (plan 96 F19, `8c38690a`, `4a22a85e`). Was OPEN, the maintainer's call 2026-10-17 (plan 95 filming).**
  A switch reads as a setting turned on or off; checklist steps are a list you tick off, several at once, which is what a checkbox says. Keep A to tick or untick and the same ring path; a ticked step should look done. One Deck walk after the swap (the list sits inside an answer). The README's "Where are you at?" clip and the end of its long Main-tab video show the switches: re-film after.
  **Fixed 2026-10-18 (plan 96 F19, commits `8c38690a`, `4a22a85e`):** The steps are now checkboxes, not on/off switches; A still ticks and unticks, and the steps carry the shared ring class. The README's "Where are you at?" clip and the end of the long Main-tab video still show the switches and are re-filmed after the Deck walk. Owes Deck row **P96-F19-CHECKBOXES**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-F19-CHECKBOXES, builds `a29f9eb0` and `f7413dbc`).** The steps are drawn as square tick boxes with the checkbox role (`workshop:test-evidence/plan96-P96-F19-CHECKBOXES.json`); a ticked step shows a check mark and one struck-through text node, read from the page (`plan96-P96-F4-TICK-try2.json`). The README clips still show the switches; the README chat re-films them.

### Plan 96 Deck block F: the spinner and the confirm boxes (closed 2026-10-18)

_Copied line for line from the roadmap's Bugs entries, nothing reworded, with the closing note added at the end._

- ★ `[ui]` **The thinking line's spinner no longer turns: it sits as a still three-quarter circle** — **OPEN, reported 2026-10-17 by the maintainer (plan 95 filming); the maintainer's call 2026-10-18: let it turn even with a game running.**
  Shown while an answer is being thought about ("Thinking...", "Still thinking..."). Check whether its animation is still attached, and whether the reduced-motion setting is involved.
  **2026-10-18 (plan 96):** left OPEN, no code change. The spinner is held still on purpose while a game runs and a question is in flight (plan 70's frame-rate measure, `src/styles/gameRunningLighter.ts`); the maintainer saw it while filming with a game running. **Maintainer's call 2026-10-18:** let it turn even with a game running ("I'm ok with less FPS; it looks broken and cheap"). A lane named spinner (plan 96) has the change; nothing had landed when this was written. Owes Deck row **P96-F24-SPINNER** in [testing.md](../testing.md).
  **Closed 2026-10-18 (plan 96 Deck block F, build `24f5c300`, the Deck's own screen):** **DONE 2026-10-18, passed on the Deck with a game running (row P96-F24-SPINNER; the change is `8a06456e`).** With Deep Rock Galactic: Survivor running, the spinner's animation was `bonsai-thinking-spin` and running in all 68 half-second samples, at a new angle each time; no glow ran at any sample (the only other animation was the question box's text caret, blinking after the answer had finished). The page's frame rate read a median of 60 with the lowest slice at 44, against plan 94's 39; the slices were not tagged as writing or not. Evidence `workshop:test-evidence/plan96-P96-F24-SPINNER.json`.

- ★★ `[ui]` **Every confirm box: the action button on the LEFT, Cancel on the RIGHT, the ring starting on Cancel; the buttons drawn like the Beta Notice's Got it button** — **OPEN, the maintainer's call 2026-10-18 from the first-run pictures ("That should be a rule").**
  The Clear all data box's custom "Clear all plugin data" button should look like the Got it buttons and read "Clear all data", with Cancel to its right and the focus still on Cancel, so a wrong press cannot clear the data. The first-run popup "Where should the AI run?" gets the same: swap its two buttons (the action left, Not now right) and give them the same style. Pictures: `workshop:test-evidence/plan94-P94-CLEAR-ALL-RUN-box.png`, `workshop:test-evidence/plan96-P96-N1-FIRST-RUN-POPUP.png`; the Got it look is in `workshop:test-evidence/plan94-P94-FIRST-RUN-try2-1.png`.
  **This reverses the plan 93 call of 2026-10-13** ("Cancel first, the ring on it, the action beside it"; nine boxes were rebuilt to that shape: Clear cache, Clear all data, the download boxes, Remove knowledge base, five in the models box). Those nine, the popup and the Delete chat box all turn round under the new rule, the ring staying on Cancel.
  **Closed 2026-10-18 (plan 96 Deck block F, build `24f5c300`, the Deck's own screen):** **DONE 2026-10-18, the rule stands; passed on the Deck on five boxes and the first-run popup (row P96-CANCEL-RIGHT; commits `5d3a846b`, `51b78a0c`, `d27cf477`, `24f5c300`).** Clear cache, Clear all data, Delete chat, Turn on internet downloads and Remove knowledge base each had the action left (the Got it look, no red outline), Cancel right, the ring starting on Cancel, Left to the action, Right holding and B closing with nothing done; the popup's foot read [Update AI & models] [Not now] with the ring on Not now. The AI models tick opens no box (it queues the model). After B on the Find LAN box the ring went to the tab bar, not back to the Find LAN button (Verify, row P96-FINDLAN-try2). Evidence `workshop:test-evidence/plan96-P96-CANCEL-RIGHT.json`.

### Plan 96 Deck block G: Find LAN on the Ollama tab (closed 2026-10-18)

_Copied line for line from the roadmap's Bugs and Verify entries, nothing reworded, with the closing note added at the end._

- ★ `[ui]` **Find LAN shows for everyone, beside the PC address, on the Ollama tab and in the first-run popup** — **VERIFY, built 2026-10-18 (`46e24b39`); the popup half passed on the Deck, the tab half owes row P96-FINDLAN-try2. Was the maintainer's call, asked 2026-10-18.**
  It no longer needs the Developer tab on; the popup's own show rules stay. **Deck 2026-10-18 (plan 96 block F, build `24f5c300`, the Deck's own screen):** in the first-run popup with Run AI off it sits on the address field's own row, directly beside it (passed). On the Ollama tab it sits beside Test connection, on the row under the field.
  **Two things failed on the tab,** both handed to a lane named findlan2 (plan 96; nothing had landed when this was written): after A on Search nothing shows (no "...", no list, no "none found" for 15 s in three runs; the box closing rebuilt the whole panel, which the session reads as throwing the search's state away); and Down from the PC address field skips Test connection and Find LAN. The evidence file marks both UNCLEAR (the runbook may predate the box); the session's ruling is that they failed. Evidence `workshop:test-evidence/plan96-P96-FINDLAN.json`.
  **Closed 2026-10-18 (plan 96 Deck block G, build `73738058`, the Deck's own screen):** **DONE, passed on the Deck (rows P96-FINDLAN, P96-FINDLAN-try2; `46e24b39`, then `b5c3c3cb`, `bf57b0f0`, `128cbe0b`).** The search keeps its state and result when Steam rebuilds the tab; "..." shows at once and "none found" at 9 s. `workshop:test-evidence/plan96-P96-FINDLAN-try2.json`.

- ★ `[focus]` **On the Ollama tab, Down from the PC address field skips Test connection and Find LAN** — **OPEN, found 2026-10-18 (plan 96 block F, build `24f5c300`).**
  Down from the address field goes past both buttons every time; Up from the Knowledge base line reaches Test connection, then Right reaches Find LAN. The route was not the same twice (once Down from "Save current PC address" skipped the address field too). Covered by the findlan2 lane (plan 96), which was handed the Find LAN tab findings; nothing had landed when this was written. Evidence `workshop:test-evidence/plan96-P96-FINDLAN.json`.
  **Closed 2026-10-18 (plan 96 Deck block G):** **DONE, passed on the Deck (row P96-FINDLAN-try2, `bf57b0f0`).** Down from the address box lands on Test connection, Right on Find LAN, Left back. `workshop:test-evidence/plan96-P96-FINDLAN-try2.json`.

- ★ `[focus]` **After B on the Find LAN "Search / Cancel" box the ring goes to the tab bar, not back to the Find LAN button** — **OWED, found 2026-10-18 (plan 96 block F, build `24f5c300`).**
  The five other confirm boxes return the ring to the button that opened them. The Find LAN box was handed to a lane named findlan2 (plan 96) with the two Find LAN tab findings; nothing had landed when this was written. Owes Deck row **P96-FINDLAN-try2** in [testing.md](../testing.md). Evidence `workshop:test-evidence/plan96-P96-CANCEL-RIGHT.json`, `plan96-P96-FINDLAN.json`.
  **Closed 2026-10-18 (plan 96 Deck block G):** **DONE, passed on the Deck (row P96-FINDLAN-try2, `9938ef18`).** B on the Search box returns the ring to the Find LAN button. `workshop:test-evidence/plan96-P96-FINDLAN-try2.json`.

### Plan 96 hand checks: the real microphone (closed 2026-10-18)

- ★★ `[voice]` **A spoken question sometimes comes out with its words doubled** — **VERIFY, fixed 2026-10-02 (plan 79, `7b6e1de5`). Was OPEN, found by the maintainer 2026-10-02 on the real microphone.**
  Stretches of text that overlap are now merged, so no stretch appears twice. Test: `tests/test_voice_overlap_merge.py`.
  Deck check owed: row **P79-DOUBLED-WORDS** (one recorded sentence five times, no stretch repeated). **The real microphone is the final check and is the maintainer's.** Tried 2026-10-03 (build `afd2f444`), COULD NOT RUN: a sentence played from the Deck's own speaker reached its microphone as pure silence, so nothing was heard (`workshop:test-evidence/plan81-P79-DOUBLED-WORDS.json`).
  **2026-10-11 (plan 88):** the overlap-joining code and its test file (`tests/test_voice_overlap_merge.py`) were removed; the mic now reads the whole recording once at Stop, so there is no joining left to double a stretch. The real-microphone check is still owed.
  **Closed 2026-10-18 (plan 96 hand check 4, the maintainer's own hand, the Deck's own screen, build `f7413dbc` or `bba825e5`): passed with the real microphone.** The maintainer spoke three questions into the real microphone and answered Pass, "looks good" ([checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 4); the check's steps were a spoken sentence of about fifteen seconds then Stop, the mic again right away, and Ask pressed while still speaking. Evidence `workshop:test-evidence/plan96-HAND-real-mic.png` (the question box reads "Testing 1, 2, 3, 4. What do you hear in my message?" while recording). Closes the real-voice half that plans 88 and 94 left owed.

- ★★ `[voice]` **After pressing Stop on the mic, the next mic press does not work** — **VERIFY, likely cause removed 2026-10-11 (plan 88, `4b32a914`..`68317980`). Was OPEN, found by the maintainer 2026-10-10 on the Deck with a real voice; not reproduced with a recorded voice.**
  The maintainer did not say which speech model was chosen or how soon after Stop they pressed the mic; no evidence file for the sighting. Related but different from the Done entry "The first mic press right after the question box is cleared can stop by itself" (that trigger was clearing the box). Likely cause, from reading the code: the old 3-second wait after Stop, and the engine being released under a listening pass still running. Both are gone.
  **Deck 2026-10-11 (build `68317980`, a recorded voice, row P88-VOICE-STOP-THEN-MIC):** PASSED. A press 0.6 s after Stop was ignored while the button was amber ("Finishing voice input"), and the next press started a new recording that added words (`workshop:test-evidence/p88-VOICE-STOP-THEN-MIC.json`). The amber wait in that run was 5.5 s against 2.4 to 2.9 s in the others: chance, or the press; not tested further.
  **Still owed, the maintainer's:** the same with a real voice, which is how the bug was seen. Older note (2026-10-10 evening, not reproduced with a recorded voice): [roadmap-details.md](../roadmap-details.md#plan-96-notes-moved-from-the-roadmap-2026-10-18).
  **Closed 2026-10-18 (plan 96 hand check 4, the maintainer's own hand, the Deck's own screen, build `f7413dbc` or `bba825e5`): passed with the real microphone.** The maintainer spoke three questions into the real microphone and answered Pass, "looks good" ([checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 4); the check's steps were a spoken sentence of about fifteen seconds then Stop, the mic again right away, and Ask pressed while still speaking. Evidence `workshop:test-evidence/plan96-HAND-real-mic.png` (the question box reads "Testing 1, 2, 3, 4. What do you hear in my message?" while recording). Closes the real-voice half that plans 88 and 94 left owed.

- ★★★ `[voice]` **The mic stops after about 3 or 4 seconds of speech** — **VERIFY, likely cause fixed 2026-10-11 (plan 89, `73c1f70f`); a guess from reading the code until the Deck shows it. Was OPEN again 2026-10-10 (reopened from Done); first found by the maintainer 2026-10-09 on the Deck.**
  The screen wrote "what the mic wrote" before the box's text. If Steam does not batch those two updates, the rule "the box was emptied, so dictation is over" could fire on the first words. That rule no longer fires on the mic's own in-between empty box. Tests: `src/features/voice/useVoiceAskInput.test.ts`, describe "when the mic's words and the box land in two separate renders" (3 of 4 fail without the fix).
  It was never seen with a recorded voice on the 2026-10-10 and 2026-10-11 builds (`workshop:test-evidence/v1010-VOICE-TINY-NOGAME.json`, `workshop:test-evidence/p88-VOICE-WHOLE-NOGAME.json`), only with a real voice on tiny.en. **Deck 2026-10-11 (plan 89 block 3a, build `2e89a22e`, tiny.en, recorded sentences of 15 s and 21 s): PASSED** (row P89-MIC-TINY): the text grew to the end of each sentence with no early stop, and Clear while listening ended dictation within 1.3 s. Both final texts ended with a stray " you" (the Bugs entry about a stray word). Evidence `workshop:test-evidence/plan89-S2-MIC-TINY.json`. **Still owed, the maintainer's real voice, which is the final check.**
  Older notes (the loudness-gate fix, the two recorded-voice runs): [roadmap-details.md](../roadmap-details.md#the-mic-stops-after-about-3-or-4-seconds-of-speech). Earlier record: [archive/roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md).
  **Closed 2026-10-18 (plan 96 hand check 4, the maintainer's own hand, the Deck's own screen, build `f7413dbc` or `bba825e5`): passed with the real microphone.** The maintainer spoke three questions into the real microphone and answered Pass, "looks good" ([checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 4); the check's steps were a spoken sentence of about fifteen seconds then Stop, the mic again right away, and Ask pressed while still speaking. Evidence `workshop:test-evidence/plan96-HAND-real-mic.png` (the question box reads "Testing 1, 2, 3, 4. What do you hear in my message?" while recording). Closes the real-voice half that plans 88 and 94 left owed.

### Plan 97 go day: the calls and the maintainer's eye checks (closed 2026-10-22)

_Copied line for line from the roadmap's Bugs and Verify entries, nothing reworded, with the closing note added at the end of each._

- ★★★ `[chips]` **Preset chips cannot always be reached near the end of an answer** — **OPEN, reported 2026-10-13 by the maintainer.**
  Scrolled to the end of an answer with the Show details line close, the chips turn into the Show details chip. D-pad away and they turn back, but the ring can fail to reach the chips. Related: the Show details slot item in Verify.
  **2026-10-13 (plan 93):** not reproduced with the D-pad in six rounds: Up from the question box always reached the Show details line. The maintainer's exact steps are asked for (a right-stick or touch scroll is the likely difference; the rig has neither). Evidence `workshop:test-evidence/plan93-M3-CHIPS-NEAR-END.json`.
  **2026-10-18 (plan 96 hand check 8):** the maintainer says the right stick does not scroll the panel, so a right-stick scroll is ruled out as the cause. They confirmed later that day that scrolling is by the D-pad, so the rig can reproduce it once the presses are known. Still owed: their exact presses, asked for again 2026-10-18 ([checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 8).
  **Closed 2026-10-22 (plan 97 go day, the maintainer's word on the checks page):** **DONE, closed; reopen if seen again.** The maintainer said the entry can close and will be reopened if needed; the rig never reproduced it in six rounds. This replaces call 4 of D134. `workshop:test-evidence/plan93-M3-CHIPS-NEAR-END.json`.

- ★ `[ollama]` **qwen2.5vl should not be the model downloaded first** — **VERIFY, fixed 2026-10-14 (plan 93, `9fdc1902`, `03ba6c6a`, `bbd5de86`, the maintainer's follow-ups `b7069b2b` and `e88cac6d`). Was OPEN, reported 2026-10-13 by the maintainer.**
  A first-time setup downloaded qwen2.5vl first.
  **Fixed 2026-10-14 (plan 93):** a first setup now names gemma4:e2b-it-qat, and "Install the starter set" brings it, the note-search model nomic-embed-text and the speech models tiny.en and base.en (what is already there is skipped). Neither qwen2.5vl:3b nor qwen2.5:3b is offered under "Open source only" (research-only licence), and the shipped try order starts with gemma4:e2b-it-qat for text and pictures.
  Owes row **P93-B3-STARTER-DECK** (on the Deck: with the speech models removed, "Install the starter set" brings tiny.en and base.en and skips what is there).
  **Deck 2026-10-17 (plan 94 blocks 2 and 3, fresh install, build `e9b50cc8`):** button half PASSED: after the install the "Install the starter set" button left the open screen (it became "Update AI & models") and the set arrived (gemma4:e2b-it-qat, nomic-embed-text, tiny.en, base.en); evidence `workshop:test-evidence/plan94-P94-INSTALL-OLLAMA.json`, `workshop:test-evidence/plan94-P94-STARTER-SET.json`. Installer half still owed: Ollama was moved aside for this walk, and pressing Update AI & models then ran the installer download again (see the new Bugs entry, the maintainer's call). Stays in Verify until that call. Older notes (the 2026-10-14 Deck and stand-in results): [roadmap-details.md](../roadmap-details.md#plan-96-notes-moved-from-the-roadmap-2026-10-18).
  **Closed 2026-10-22 (plan 97 go day, on the calls alone):** **DONE.** The installer half is by design since plan 96's call 2 (the Update button downloads Ollama again while internet downloads are on). The button half passed on the Deck 2026-10-17: `workshop:test-evidence/plan94-P94-STARTER-SET.json`, `plan94-P94-INSTALL-OLLAMA.json`. Row P93-B3-STARTER-DECK.

- ★★★ `[layout]` `[focus]` `[chips]` **While reading an answer, the Show details line takes the suggestion chip's place above the question box** — **VERIFY, built 2026-10-02 (plan 79, `5a19a558`), filed by the maintainer 2026-09-23; the maintainer picked way 2, a short cross-fade.**
  While an answer is read and its own Show details line is out of sight, that line sits in the chip's place; once the real line is on screen, or the answer is scrolled past, the chip comes back. A on the slot's line opens the details; Up from the question box lands on whatever the slot shows. Tests: `src/features/answer/details/DetailsSlot.deck.test.tsx`.
  **Deck 2026-10-02 (build `c98f749e`):** passed for the slot's wording, the chip's return, B closing details and Up from the slot or a chip. **Closed 2026-10-18 as cannot be done:** reaching the slot's line from the question box and pressing A on it needed a right-stick scroll, and the right stick does not scroll the panel (the maintainer's hand check 8: "that's a bad assumption", [checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi)); a touch scroll is not part of that check. **Deck 2026-10-08 (plan 83 overnight, build `0d3af3de`, no game): step 6 PASSED** by the session's ruling: after A closed the details the page was already at its scroll limit (521 of 522), so the closed line cannot sit 8 px from the top; that is "no scroll left", and the chips came back with the ring on the line. Evidence `workshop:test-evidence/plan83-P79-SHOW-DETAILS-SLOT-S6.json`. Row **P79-SHOW-DETAILS-SLOT**. Evidence `workshop:test-evidence/plan79-P79-DETAILS-SLOT.json`. Older notes: [roadmap-details.md](../roadmap-details.md#while-reading-an-answer-the-show-details-line-takes-the-suggestion-chips-place-above-the-question-box). The maintainer's 2026-10-06 hand note (both lines on screen at once, since fixed and passed): [roadmap-details.md](../roadmap-details.md#plan-96-notes-moved-from-the-roadmap-2026-10-18).
  The chip row giving way to the answer's own Show details line when that line sits at the dock edge (seen once 2026-10-03, `workshop:test-evidence/plan81-P79-LONG-CHIPS-game.json`) is this designed behaviour, the thing being checked here.
  **Closed 2026-10-22 (plan 97 go day, on the calls alone):** **DONE.** Every step passed on the Deck or was closed as cannot be done on 2026-10-18. `workshop:test-evidence/plan79-P79-DETAILS-SLOT.json`, `plan83-P79-SHOW-DETAILS-SLOT-S6.json`. Row P79-SHOW-DETAILS-SLOT.

- ★★ `[ui]` **Calmer rating choices under an answer** — **VERIFY, built 2026-10-02 (plan 79, `8b414628`), asked for by the maintainer; the maintainer picked drawing 2, smaller and softer.**
  Helpful, Not really and the "What went wrong?" choices are smaller and softer. **Deck 2026-10-02 (build `d810328b`):** the thumbs measure 28 px tall, the reasons 24 px, the words 11 px, and the D-pad walk has no dead press (row **P79-M7-RATING-ROW**, in Done). Colours were not measured against the drawing, so **the look is still the maintainer's to judge.** The wider rule (look for other loud spots) stays open.
  Evidence `workshop:test-evidence/plan79-P79-M7-RATING-ROW-AFTER.json`. Test: `src/features/answer/reply-actions/replyRatingChoices.test.ts`.
  **Closed 2026-10-22 (plan 97 go day, the maintainer's eye on the checks page):** **DONE.** The look passed. `workshop:test-evidence/plan79-P79-M7-RATING-ROW-AFTER.json`. Row P79-M7-RATING-ROW.

- ★★ `[reply]` **Streamed answers arrive with the same scramble as the decode chips** — **VERIFY, built 2026-09-24/25 (plan 69, [D119](../audit/maintainer-decisions-locked.md#d119--locked-2026-09-24-raised-2026-09-24--plan-69-streamed-answers-scramble-into-place-the-calls-from-discovery)).**
  A Developer tab switch, *Scramble animation*, off by default, churns a live answer's newest letters through placeholder symbols before they settle, as a suggestion chip does.
  Passed on the Deck: **DEV-01**, **SCR-04** to **SCR-08** (SCR-05 `workshop:test-evidence/plan70-SCR-05.json` and SCR-07 `plan70-L5-FLOW5-REDUCED-MOTION.json` on 2026-09-26).
  Owed: the look (**SCR-01**, the maintainer's eye) and the maintainer's verdict on the game's own frame rate (**SCR-03**: 43 to 44 frames a second while answering, game stopped on a menu, `workshop:test-evidence/plan79-SCR-10-MISSION.json`). Full rows in [testing.md](../testing.md).
  **Closed 2026-10-22 (plan 97 go day, the maintainer's eye on the checks page):** **DONE.** SCR-01 (the look) PASS; SCR-03 (the frame-rate verdict: 43 to 44 frames a second with a game running) PASS, accepted with the scramble switch off by default. `workshop:test-evidence/plan79-SCR-10-MISSION.json`.

### Plan 97 second sweep: closed by block A (2026-10-22)

_Copied line for line from the roadmap's Bugs entries, nothing reworded, with the closing note added at the end of each._

- ★ `[focus]` **Settings → Data: Down from Clear cache goes to Open all instead of Clear all data** — **OPEN, found 2026-10-18 (plan 96 block F, build `24f5c300`).**
  The two buttons sit side by side ("Clear all data..." is to the right of "Clear cache...", not below it), so Down from Clear cache lands on Open all. Seen by the block F driver while opening the confirm boxes (its handover, `docs/planning/assets/96-handover-F.md`, the quirks list); the row's evidence file `workshop:test-evidence/plan96-P96-CANCEL-RIGHT.json` does not carry it.
  **Plan 97 (call 3, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** by design, if Right from Clear cache reaches Clear all data. One Deck read settles it (block A, **P97-A-CLEAR-CACHE**); if both are as expected, this closes.
  **Closed 2026-10-22 (plan 97 block A, the monitor, build `73738058`):** **DONE, closed as by design.** Right from Clear cache lands on Clear all data and Down lands on Open all, as expected. `workshop:test-evidence/plan97-A-CLEAR-CACHE.json`.

- ★ `[ollama]` **39 frames a second while an answer writes with the game and the AI both on the Deck** — **OPEN, found 2026-10-17 (plan 94 block 7, build `e9b50cc8`).**
  Median over 15 s; the lowest second was 11, and 5 of 15 seconds were at 45 or more (idle about 91). Below the 45 floor, but this is the AI-on-the-Deck case the guide already warns about. This is the number for the README's known-problems line. Evidence `workshop:test-evidence/plan94-P94-FRAME-RATE.json`.
  **Plan 97 (call 1, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** closes when the guide's known-problems line lands (plan 97, lane L7).
  **Closed 2026-10-22 (plan 97 L7):** **DONE, closed as accepted.** The guide's known-problems line with the numbers landed in `7132850e` (the landed copy of `5cecaf42`). Evidence for the numbers `workshop:test-evidence/plan94-P94-FRAME-RATE.json`.

- ★ `[QA]` **The rig reads every folded section line as 92 percent visible** — **OPEN, seen 2026-10-12 (plan 92 second night, Deck blocks B and C, the Deck's own screen); low priority, the rig's own.**
  On the Ollama, Settings and Developer tabs the test rig reports each folded section line as 92 percent visible (11 of 12 sample points, "clipped by a container"), while the lines read 100 percent by eye. The same kind of false alarm as the chat-name button. Evidence `workshop:test-evidence/plan92-P91-FOLD-SETTINGS.json`, `plan92-P91-FOLD-DEVELOPER.json`, `plan92-P92-FOLD-SWITCH.json`, `plan92-QA-FREE-PLAY-01-n2.json`.
  **2026-10-13 (plan 93, block A):** seen again on the Ollama and Settings tab walks (the rig marks the section lines 92 percent visible, 1 of 12 sample points clipped). The Developer tab file does not mention it. Evidence `workshop:test-evidence/plan93-P93-M1-FOLDED-RING-OLLAMA.json`, `plan93-P93-M1-FOLDED-RING-SETTINGS.json`.
  **Closed 2026-10-22 (plan 97 block A, the monitor, build `73738058`):** **DONE, closed as the rig's own false reading.** The lines are whole by eye: the summary is cut with an ellipsis and the arrow is whole. The rig counted the summary's text running 32 to 78 px past the panel edge. The rig's sampler was fixed in its repo (plan 97 X2); its Deck proof is row **P97-X2-SAMPLER**, owed in block D1. `workshop:test-evidence/plan97-A-CLIPPED-LINES.json`.

- ★ `[ui]` **On the Settings and Developer tabs, some section lines read 92 % visible during a walk** — **OPEN, found 2026-10-16 (plan 86 step 3 Deck block, build `cf724c9f`).**
  Story spoilers on Settings; Diagnostics, Logging & exports and Animations on Developer. The clipping is by the header strip under the chat name; the free-play sweep saw 14 stops at 83 to 92 % (the chat name at 83 %), none behind the dock. Plan 86's size changes left every style value the same, and the lines were not measured before tonight, so it may be old (see also the Large-text entry above). Evidence `workshop:test-evidence/plan86-B7-FREE-PLAY-NOGAME.json`, `workshop:test-evidence/plan86-B2-SETTINGS-WALK.json`, `workshop:test-evidence/plan86-B2-DEVELOPER-WALK.json`.
  **2026-10-17 (plan 94 blocks 5 and 6, Deck, build `e9b50cc8`):** seen again: Story spoilers 83 % and Suggestion chips 92 % on Settings. Evidence `workshop:test-evidence/plan94-P94-DEV-TAB-ON.json`, `workshop:test-evidence/plan94-P94-TEXT-SIZE.json`.
  **Closed 2026-10-22 (plan 97 block A, the monitor, build `73738058`):** **DONE, closed as the rig's own false reading** (see the entry above, closed the same day). The lines were whole by eye. Row **P97-X2-SAMPLER** still owes the sampler's Deck proof (block D1). `workshop:test-evidence/plan97-A-CLIPPED-LINES.json`.

- ★ `[ui]` **The chat name row reads 83 % visible when focused** — **OPEN, found 2026-10-17 (plan 94 block 4, build `e9b50cc8`).**
  Clipped at the panel edge; seen again in the game walk. Evidence `workshop:test-evidence/plan94-P94-FREE-PLAY-GAME.json`.
  **2026-10-18 (plan 96 blocks D and E, Deck, builds `a29f9eb0` and `f7413dbc`):** seen again, 83 % in both Main sweeps (once each way in block E); no dead press and nothing behind the dock. Evidence `workshop:test-evidence/plan96-P96-D3-FREEPLAY.json`, `plan96-P96-E3-FREEPLAY-MAIN.json`.
  **Closed 2026-10-22 (plan 97 block A, the monitor, build `73738058`):** **DONE, closed.** The chat name row read 100 percent (12 of 12 points), whole with the ring clear; 83 percent was not seen on any stop that night (the earlier sightings were on the Deck's own screen). Closed with the rig's sampler fix; reopen if seen again. `workshop:test-evidence/plan97-A-CLIPPED-LINES.json`.

### Plan 97 third sweep: closed by blocks B and C (2026-10-22)

_Copied line for line from the roadmap's Bugs and Verify entries, nothing reworded, with the closing note added at the end of each._

- ★★ `[focus]` **From Copy, Down with a game running landed on the "Tip" chip at only 33 % visible** — **OPEN, found 2026-10-16 (plan 86 step 3 Deck block, build `cf724c9f`).**
  The chip sat partly under the sidebar edge in game mode; the next Down reached the Ask box. Evidence `workshop:test-evidence/plan86-FINDING-STOPPED-ANSWER-DOWN-LOOP.json`.
  **2026-10-17 (plan 94 block 7, Deck, Deep Rock Galactic: Survivor, build `e9b50cc8`): not reproduced.** Down from Copy landed on Helpful in both walks, but no Tip chip was under those answers, so the case was not set up. Evidence `workshop:test-evidence/plan94-P94-FREE-PLAY-GAME.json`.
  **Closed 2026-10-22 (plan 97 block B, build `73738058`, the monitor, Deep Rock Galactic: Survivor running about 1 minute, Speed mode):** **DONE, closed.** A Tip chip showed on the first question (its badge is the plugin's green accent, not amber), and Down from Copy landed on Helpful, 100.0 percent visible by its words' box with nothing covering it. This time the case was set up (plan 94's was not); the 33 percent landing did not happen. Row P97-B-TIP-CHIP passed. `workshop:test-evidence/plan97-P97-B-TIP-CHIP.json`.

- ★ `[ui]` **After "Download knowledge base" brings the library back, the "Use local knowledge base" switch reads off on screen while the saved setting is on** — **OPEN, found 2026-10-14 (plan 93 Deck block D4, build `5537e84c`). A lane started 2026-10-14.**
  Remove now switches it off correctly (see Done). After the Download put the library back (same version, same three files), the screen showed the switch and its line as off while the settings file said on. About a minute later, after the Text size was changed on the Settings tab and the Ollama tab was opened again, the screen showed on. It caught up only after something else refreshed the page. The evidence file does not know which of the two the next Ask follows. Evidence `workshop:test-evidence/plan93-P93-K1-KB-SWITCH-try2.json`, `plan93-P93-K1-KB-SWITCH-try2-followup.json`.
  **2026-10-17 (plan 94 block 3, Deck, build `e9b50cc8`): not seen.** After a first download the switch read on and the settings file said true. Evidence `workshop:test-evidence/plan94-P94-KB-DOWNLOAD.json`.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`):** **DONE, closed as not reproduced on two builds** (plan 94's build `e9b50cc8` and this one). After Remove and a fresh Download (same version 2026.10.17, same files), the switch on screen and the saved setting agreed (on and true) when the download finished, 30 s later and 60 s later. One read about 1 s before the download finished had the file on and the screen off; it cleared by itself during the download, before the box closed. Reopen if seen again. `workshop:test-evidence/plan97-P97-L20-KB-SWITCH.json`.

- ★★ `[reply]` **Expert mode gave a shorter answer than Speed and ignored half of a two-part question** — **VERIFY, fixed 2026-10-18 (plan 96 F8, `0e1b329a`). Was OPEN, found 2026-10-17 (plan 94 block 4, build `e9b50cc8`).**
  454 against 751 characters. One sample. Evidence `workshop:test-evidence/plan94-P94-EXPERT.json`, `workshop:test-evidence/plan94-P94-SPEED.json`.
  **Fixed 2026-10-18 (plan 96 F8, commit `0e1b329a`):** Measured first on the Deck: ten differently worded two-part Hades questions, Expert's median 511 characters against Speed's 551, both parts answered 3 of 5 in Speed and 4 of 5 in Expert (`workshop:test-evidence/plan96-P96-F8-EXPERT.json`). Fix: Expert gets its own depth block, every mode a rule to answer each part in turn, and the dead Speed accuracy block is removed. The second try is five new questions per mode. Owes Deck row **P96-F8-EXPERT**.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`):** **DONE (row P96-F8-EXPERT, second try).** Five new two-part questions per mode: Expert's median was 713 characters against Speed's 572, and Expert was longer in all five pairs. Both parts were answered in 5 of 5 answers in each mode (several answers on both sides said "I do not have specific detail" for one part but still gave it its own sentences, which counts as answered). First word: Speed 24.5 to 32.5 s, Expert 30.7 to 38.1 s. `workshop:test-evidence/plan97-P96-F8-EXPERT.json`.

- ★ `[focus]` **Hand-written D-pad moves on some Ollama-tab buttons never run** — **VERIFY, fixed 2026-10-14 (plan 93, `7b5a012c`, `e41330e5`). Was OPEN, found 2026-10-12 by plan 92 lane T0.**
  Several hand-written D-pad moves were spread onto Decky Buttons in the Ollama tab's "where the AI runs" and knowledge-base sections and never ran; Steam's own move did the work, so a person noticed nothing. Open entry word for word: [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).
  **Fixed 2026-10-14 (plan 93):** the focus checker now catches move handlers spread onto a Decky Button (it found 14 more, kept in its baseline with reasons), and the dead ones were removed. Owes the Ollama tab's saved walk re-recorded, as part of row **P93-B10-CANCEL** on the Deck.
  **Deck 2026-10-14 (plan 93 Deck blocks D2 and D4):** the Ollama tab walk through the sections works (rows P93-B10-CANCEL, P93-B12-MODELS-WALK passed), but the two saved Ollama walks could not be compared with this build, since it changed the walk by design. Re-saving them is still owed.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`):** **DONE (row P93-B10-CANCEL, owed half).** The Ollama tab's two saved walks were recorded again as `P93-B10-CANCEL-OLLAMA-SWEEP-2026-10-22` and `P93-B10-CANCEL-OLLAMA-OPEN-DOWN-UP-2026-10-22` in the workshop's `checks/` folder: no dead press and no stop twice in either. The AI models screen's saved walk was not recorded again (the driver could not tell whether it was meant; the likely old file is `plan92-P91-MODELS-COLUMN-WALK`); that screen's walk itself passed on 2026-10-14 (row P93-B12-MODELS-WALK). `workshop:test-evidence/plan97-P93-B10-CANCEL.json`.

- ★★ `[ollama]` **The first answer after install takes about two minutes to start, and nothing on screen says so** — **VERIFY, fixed 2026-10-18 (plan 96 F2, `9ef6b43b`, `d02f83e3`). Was OPEN, found 2026-10-17 (plan 94 block 4, build `e9b50cc8`).**
  First word at 100 to 120 s (124 s in all) with only "Still going..." lines, because the model loads cold; later answers took 10 to 25 s. Maintainer's call: warm the model after install, or say so on screen. Evidence `workshop:test-evidence/plan94-P94-SPEED.json`.
  **Fixed 2026-10-18 (plan 96 F2, commits `9ef6b43b`, `d02f83e3`):** Two halves. After an install or the starter set finishes, the AI is now loaded once in the background; and when the first word is slow (over about 10 s), the status line reads "Loading the AI. The first time takes a minute or two." The line half is a Deck check on any Deck; the warm-up half needs a fresh install (release day's clean-install row). Owes Deck row **P96-F2-COLD-START**.
  **Deck 2026-10-18 (plan 96 block D, build `a29f9eb0`): the loading-line half PASSED.** The line showed about 9.5 s after Ask, before any word, and went about 2 s later; first word at about 11 to 13 s (`workshop:test-evidence/plan96-P96-F2-COLD-START (the line half).json`). **Still owed (row P96-F2-COLD-START):** the warm-up after an install, on release day's clean install.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`):** **DONE (row P96-F2-COLD-START, warm-up half).** With the model unloaded, "Install the starter set" (everything already there skipped) finished and the model was loaded 14 s after the done line, with no question asked; the plugin log has "preload_ask_model: warmed gemma4:e2b-it-qat". Caveat: the developer setting that preloads the model was on in that settings file, so the run does not separate the install's own warm-up from that setting. `workshop:test-evidence/plan97-P96-F2-COLD-START.json`.

- ★ `[ui]` **Cancelling the 'Turn on internet downloads?' box leaves the Ollama tab saying it failed** — **VERIFY, fixed 2026-10-18 (plan 96 F10, `091b1b6f`). Was OPEN, found 2026-10-14 (plan 93 block S1, the stand-in).**
  After Cancel on that box (opened from "Update AI & models"), the Ollama tab read "Failed (check the Internet downloads permission?)" although nothing was tried. A cancel should read as cancelled, or leave the line as it was. Evidence `workshop:test-evidence/plan93-P93-B3-FIRST-RUN-standin.json`.
  **2026-10-17 (plan 94 block 2, Deck, build `e9b50cc8`):** seen again on a fresh install: Cancel on Install Ollama's "Turn on internet downloads?" box left "Failed (check the Internet downloads permission?)" and nothing was installed. Cancel on the Download knowledge base box did not do it. Evidence `workshop:test-evidence/plan94-P94-KB-CANCEL-BOX.json`.
  **Fixed 2026-10-18 (plan 96 F10, commit `091b1b6f`):** Only the Install Ollama path changed: Cancel on its "Turn on internet downloads?" box now leaves the line as it was. The Update button's line after Cancel is the maintainer's 2026-10-10 call and stays. Owes Deck row **P96-F10-CANCEL**.
  **Deck 2026-10-18 (plan 96 block D, build `a29f9eb0`): COULD NOT RUN,** same reason, same evidence file (`workshop:test-evidence/plan96-P96-F13-INSTALL-WORDS and P96-F10-CANCEL.json`). Still owed, row P96-F10-CANCEL, on release day's clean install.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`, Ollama moved aside and Internet downloads switched off for the run, both put back):** **DONE (row P96-F10-CANCEL).** The "Turn on internet downloads?" box says "Cancel or B installs nothing"; Cancel left the status line unchanged (no "Failed (check the Internet downloads permission?)"), nothing was installed, and the ring came back on the Install Ollama button. `workshop:test-evidence/plan97-P96-F10-CANCEL.json`.

- ★ `[ollama]` `[ui]` **The install box does not name where the Ollama program comes from and says "Cancel installs Ollama only" when Cancel installs nothing, and "The local AI isn't installed on this Deck yet." stays on screen after the install** — **VERIFY, fixed 2026-10-18 (plan 96 F13, `091b1b6f`). Was OPEN, found 2026-10-17 (plan 94 block 2, build `e9b50cc8`).**
  The box names registry.ollama.ai and huggingface.co but not ollama.com. After the install the line stayed above a button that already read "Update AI & models". Evidence `workshop:test-evidence/plan94-P94-INSTALL-OLLAMA.json`, `workshop:test-evidence/plan94-P94-KB-CANCEL-BOX.json`.
  **Fixed 2026-10-18 (plan 96 F13, commit `091b1b6f`):** the box now names ollama.com and its Cancel words are true, and the line goes when the install finishes. Owes Deck row **P96-F13-INSTALL-WORDS**; the box cannot open on a Deck that already has Ollama, so the row needs a Deck without it (release day's clean-install row).
  **Deck 2026-10-18 (plan 96 block D, build `a29f9eb0`): COULD NOT RUN,** Ollama is installed on that Deck, so the box cannot open; read only, the "isn't installed" line was absent (`workshop:test-evidence/plan96-P96-F13-INSTALL-WORDS and P96-F10-CANCEL.json`). Still owed, row P96-F13-INSTALL-WORDS.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`, Ollama moved aside for the run and put back):** **DONE, PASS by the row's own pass sentence (the session's ruling).** The box ("Also install the starter models?", Internet downloads on) names https://ollama.com, and its Cancel line says "Cancel or B installs Ollama only, with no models"; Cancel did install Ollama only, so the words are true. The runbook's narrower wording ("Cancel installs nothing") was wrong for this box; the box with downloads off does say "installs nothing" and installs nothing (row P96-F10-CANCEL). When the install finished (about 22 s) the "isn't installed yet" line went and the button read "Update AI & models". The driver's evidence file marks half 1 FAIL against the runbook's wording; the session ruled on the row's own sentence. The "Install Ollama and the starter models" button was not pressed (about 4.5 GiB). The install left the Deck's Ollama at 0.40.8 (it was 0.40.6). `workshop:test-evidence/plan97-P96-F13-INSTALL-WORDS.json`.

- ★★ `[voice]` **After installing the voice engine, the open Voice input section kept saying "not installed"** — **VERIFY, fixed 2026-10-18 (plan 96 F9, `4fb2f8ec`). Was OPEN, found 2026-10-16 (plan 86 step 3 Deck block).**
  It stayed so for over a minute, with no done toast, until the tab was left and re-entered. The install itself worked (about 2 minutes, the plugin's own download box). Evidence `workshop:test-evidence/plan86-B5-ENGINE-INSTALL.json`.
  **2026-10-17 (plan 94 block 5, Deck, build `e9b50cc8`):** seen again. The install took about 77 s; the section still said "not installed" at 26 s and 59 s, with no done message, and read "ready" only after the plugin was closed and reopened (about 105 s after the files landed). Evidence `workshop:test-evidence/plan94-P94-VOICE-INSTALL.json`.
  **Fixed 2026-10-18 (plan 96 F9, commit `4fb2f8ec`):** The Voice input section now reads ready when the engine install finishes. It needs a Deck without the voice engine to run. Owes Deck row **P96-F9-VOICE-REFRESH**.
  **Deck 2026-10-18 (plan 96 block D, build `a29f9eb0`): COULD NOT RUN,** the engine was already installed and ready (`workshop:test-evidence/plan96-P96-F9-VOICE-REFRESH.json`). Still owed, row P96-F9-VOICE-REFRESH, on release day's clean install.
  **Closed 2026-10-22 (plan 97 block C, Deck, build `73738058`, voice engine folder moved aside and put back):** **DONE (row P96-F9-VOICE-REFRESH).** The Voice input section read ready about 2 s after the last engine file landed (81.9 s after the press), together with the "Voice engine ready" toast, without leaving the tab. Plan 94 saw it stay "not installed" for over a minute. `workshop:test-evidence/plan97-P96-F9-VOICE-REFRESH.json`.

## Plan 97 fourth sweep: closed by blocks D, E and F (2026-10-22)

_Copied line for line from the roadmap's Bugs and Verify entries, nothing reworded, with the closing note added at the end of each._

- ★ `[ui]` **The About tab shows "Version 0.5.0" and no build id** — **VERIFY, fixed 2026-10-22 (plan 97 L6, `16e64c30`). Was OPEN, found 2026-10-17 (plan 94 block 6, build `e9b50cc8`).**
  The title line now reads "Version 0.5.0 · build" and the first 12 characters of the installed bundle's hash (the value the Deck drivers record as the build), or "unknown" if the file cannot be read.
  Owes Deck row **P97-L6-ABOUT-BUILD** (block D2): the 12 characters equal the new bundle hash's first 12. Evidence of the old state `workshop:test-evidence/plan94-P94-ABOUT.json`.
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L6-ABOUT-BUILD, block D2, build `15565346`).** The title line read "Version 0.5.0 · build f28c5fc4676d", equal to the first 12 characters of the new bundle's hash. `workshop:test-evidence/plan97-P97-L6-ABOUT-BUILD.json`.

- ★ `[ui]` **On the About tab the Steam-drawn "Follow system" language dropdown reads as a light button to the look check** — **VERIFY, fixed 2026-10-22 (plan 97 L8, `f9ac3283`; its tests wired into the Python suite in `7db55cb0`). Was OPEN, found 2026-10-18 (plan 96 block M, build `a1b00906`).**
  The maintainer's call (call 3 of [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)): Steam's own control is not restyled. The look check no longer judges a control or spinner inside its row; every other control is still checked, and a new test pins that.
  Owes the look check on About (row **QA-LOOK-01**, block D2): the dropdown is not reported. Before the fix, the monitor run found nothing on any of the seven tabs (`workshop:test-evidence/plan97-QA-LOOK-monitor-about.json`, and the same name ending `-main`, `-ollama`, `-settings`, `-permissions`, `-developer`, `-search`). Evidence of the failure `workshop:test-evidence/plan96-QA-LOOK-About.json`.
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (look check QA-LOOK-01 on About, block D2, build `15565346`).** The findings list was empty: the dropdown is not reported and nothing else was either. `workshop:test-evidence/plan97-QA-LOOK-01-About.json`.

- ★★ `[ui]` **The About reply-language pick does not apply** — **VERIFY, fixed 2026-10-22 (plan 97 L2, `0f7ddaf4`). Was OPEN, found 2026-10-17 (plan 94 block 6, build `e9b50cc8`); confirmed by hand 2026-10-18.**
  Picking a language in Steam's list put the button back to Follow system, because closing the list rebuilds the tab before the pick was saved. Now the pick is saved the moment it is made and the screen keeps it. Two temporary lines in the plugin log (tagged `about.replyLanguage`) show the pick on the Deck; they come out once the check passes.
  Owes Deck row **P97-L2-LANGUAGE-PICK** (block D3). Evidence of the failure `workshop:test-evidence/plan94-P94-ABOUT.json`. Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L2-LANGUAGE-PICK, block D3, build `15565346`), every step as written.** The settings file read czech 0.6 s after the A; the button still read Czech after a plugin reload (stronger than closing the menu); the next answer came in Czech; Follow system put the file back; both temporary `about.replyLanguage` log lines were found (in the plugin loader's journal over SSH; the rig's log reader did not show them). The two temporary lines are still in the code; the entry said they come out once the check passes, so that small clean-up is now owed. **Later the same day (commit `99a50aa1`): the two temporary lines and their test were removed; the clean-up is done.** `workshop:test-evidence/plan97-P97-L2-LANGUAGE-PICK.json`.

- ★ `[focus]` **On the Ollama tab, Up from Find LAN can skip the PC address box and the Save row and land on the second switch** — **VERIFY, fixed 2026-10-22 (plan 97 L16, `bfe8d289`, comment `04704581`). Was OPEN, found 2026-10-18 (plan 96 block G, build `73738058`).**
  Block A measured it: Up from Find LAN landed on "Start the AI with the Deck" 5 of 5 times (`workshop:test-evidence/plan97-A-FINDLAN-UP.json`). Now Up from the connection row goes to the PC address box, Up from the box to the "Save current PC address" row, and Down from the Save row goes back to the box.
  Owes Deck row **P97-L16-FINDLAN-UP** (block D6): 5 of 5 on the address box. Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L16-FINDLAN-UP, block D6, build `15565346`).** Up from Find LAN landed on the PC address box 5 of 5; Up from the box landed on "Save current PC address"; Down from that row went to the box, then Test connection; a sweep of 17 stops showed none hidden and none visited twice in a leg. (Find LAN itself is reached only with Right from Test connection.) `workshop:test-evidence/plan97-P97-L16-FINDLAN-UP.json`.

- ★ `[focus]` **After A on an open glossary word sends the Explain further question, the ring is on nothing until the next press** — **VERIFY, fixed 2026-10-22 (plan 97 L12, `683bffbd`). Was OPEN, found 2026-10-18 (plan 96 block E, build `f7413dbc`); also seen in plan 94.**
  The send moves the answer up into the earlier turns and draws it again, so the word left the page with the ring still on it. Now the second A hands the ring to the question box through Steam's own transfer (if Steam refuses, the word keeps the ring).
  Owes Deck row **P97-L12-EXPLAIN-RING** (block D7). Evidence of the failure `workshop:test-evidence/plan96-P96-F6-EXPLAIN-try2.json`.
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L12-EXPLAIN-RING, block D7, build `15565346`).** After the second A the ring was on the question box in all three reads within about 1 s (page focus on the same box, the word box closed); Down moved to Ask and Up moved back. The Explain further question was asked and answered. `workshop:test-evidence/plan97-P97-L12-EXPLAIN-RING.json`.

- ★ `[reply]` **Maintainer's call: the glossary words are not underlined when the game is named but not running** — **VERIFY, fixed 2026-10-22 (plan 97 L5, `0fff7aa7`). Was OPEN, found 2026-10-17 (plan 94 block 7, build `e9b50cc8`).**
  With no game running, the screen now sends the question and the chat's last six questions, and the back end picks the game the same way the notes do and returns its words, so a question naming Deep Rock Galactic: Survivor gets its words underlined. A running game still wins. The words are asked for before the answer streams.
  Owes Deck row **P97-L5-GLOSSARY-NAMED** (block E4): the words are underlined and A opens a box; a Hades question shows no Deep Rock words. Evidence of the failure `workshop:test-evidence/plan94-P94-GLOSSARY-NOGAME.json`.
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L5-GLOSSARY-NAMED, block E4, build `15565346`).** With no game running, "What does kiting mean in Deep Rock Galactic Survivor and when should I overclock" underlined Kiting and Overclocks; the ring on a word showed its short line and A grew it with Explain further; a Hades question had no underlined words and no glossary elements. `workshop:test-evidence/plan97-P97-L5-GLOSSARY-NAMED.json`.

- ★ `[focus]` **The ring does not show properly on the "How to use bonsAI" chip** — **VERIFY, fixed 2026-10-22 (plan 97, `3a855179`). Was OPEN, found 2026-10-22 by the maintainer's eye (the checks page).**
  His note: "make sure the focus ring works on the How to use bonsAI chip". Block B measured it on the Deck: the chip held focus but nothing on it changed (no outline, no shadow or border change), so a person saw no ring (`workshop:test-evidence/plan97-P97-B-HELP-CHIP-RING.json`; the monitor run `plan97-A-HELP-CHIP-RING.json` could not show the chip). Now the chip takes the same soft blue fill the other chips show when the D-pad is on it.
  Owes Deck row **P97-HR-HELP-CHIP-RING** (block E9). It is the help-chip half of row **CHIP-BUTTON-06**, which stays open until that row passes. Older entry: [roadmap-details.md](roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-HR-HELP-CHIP-RING, block E9, build `15565346`).** The focused chip's background carries the blue `rgba(56, 189, 248, 0.2)` layer and keeps its green border (the screenshot shows a blue-tinted chip); unfocused it is the plain green bar. The page-storage flag was put back to "1". Row **CHIP-BUTTON-06** is not closed by this: its agent-chip half and the maintainer's own eye on the fixed build are still owed. `workshop:test-evidence/plan97-P97-HR-HELP-CHIP-RING.json`.

- ★ `[reply]` **Maintainer's ask: with the AI on a PC on the home network, the answer should stream in a little bit quicker** — **VERIFY, built 2026-10-22 (plan 97 L11, `03356a0e`). Was OPEN, asked 2026-10-17.**
  With the AI on a PC the tail of scrambled letters is 5 letters (was 10), letters settle one and a half times quicker in all three scramble styles and in the finish, and new text takes 0.12 s to show (was 0.18 s). The Deck's own pace is untouched. For measuring, `window.__bonsaiStreamPace = { pc: true }` forces the PC pace and `{ pc: false }` the Deck's.
  Owes Deck row **P97-L11-PC-PACE** (block E5, only if the PC's Ollama answers): the PC pace's frame rate within 5 of the Deck pace's, and a recording for the maintainer's eye.
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L11-PC-PACE, second try, block F, build `e3fe246f0440`; the first try could not run because no PC address was saved).** With the pace switched between PC and Deck every 2.5 s inside answers from the PC's AI, the PC pace averaged 57.1 frames a second and the Deck pace 56.1 (difference 1.0, 13 whole windows); the lowest windows, 46.8 and 50.0, were both the finish. PC answers last 7 to 12 s, so only 2 to 3 windows fit each. The recording `workshop:test-evidence/plan97-P97-L11-PC-PACE-try2.mkv` is for the maintainer's eye (check **P97-L11-PC-PACE-EYE** in [testing-manual.md](../testing-manual.md)). The Deck's address box was put back to `192.168.86.27:11434`. `workshop:test-evidence/plan97-P97-L11-PC-PACE-try2.json`.

- ★★ `[ask]` **Asking about an attached screenshot answered "incomplete stream" and no answer, twice, with the Deck's own AI (gemma4:e2b-it-qat)** — **VERIFY, fixed 2026-10-22 (plan 97 L1, `9be7a915`, `e93fe673`). Was OPEN, found 2026-10-18 (plan 96 block D, build `a29f9eb0`).**
  Every Deck screenshot is 1920 by 1080 even when the file is small, so a picture under 500 KB went out at full size and the AI's picture reader ran the graphics chip out of memory. Now every picture is shrunk first (never enlarged). If the AI still cannot read one, the box says "The picture was too big for the AI to read. Try the Low screenshot quality in Settings, or a smaller screenshot."
  Owes Deck row **P97-L1-PICTURE-ANSWER** (block E1). Evidence of the failure `workshop:test-evidence/plan96-P96-F5-PICKER.json`. Older notes (the maintainer's hand check 3, the scoping note): [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck on the second try (row P97-L1-PICTURE-ANSWER, blocks E1 and F; the session's reading, the evidence file's own verdict is UNCLEAR for the 410 KB picture).** First try (`workshop:test-evidence/plan97-P97-L1-PICTURE-ANSWER.json`, build `15565346`): FAIL, the plugin's picture shrinker could not start ("libstdc++ GLIBCXX_3.4.32 not found"), so no picture reached the AI in any of the three tries. Cause fixed in `ba0d66bd` (the shrink step runs ffmpeg without the plugin loader's library path). Second try (build `e3fe246f0440`): the picture reached the AI all three times (attachments=1, no shrink error, no "device lost" line in the Ollama journal) and each answer named the screen. 251 KB: 30.4 s, payload 59 KB. 39 KB: 24.8 s, payload 21 KB. 410 KB: 63.2 s (19 s of it the chat-summary step with the model cold, the picture call 43 s), payload 84 KB, against the rough 60 s and 70 KB lines; the right answer, so it passes, with the numbers noted. A 1280x800 picture could not be picked, so that half did not run. `workshop:test-evidence/plan97-P97-L1-PICTURE-ANSWER-try2.json`.

- ★ `[ui]` **At the Large text size, the Remove button splits its word and a few rows are cut or touch the panel's edge** — **VERIFY, fixed 2026-10-22 (plan 97 L13, `66a6f546`). Was OPEN, found 2026-10-14 (plan 93 Deck block D4, build `5537e84c`).**
  Block A (2026-10-22, monitor, build `73738058`): at Large the Developer tab was fine, but Settings → Story spoilers had no summary and its arrow sat 2.6 px from the panel edge (8 needed) (`workshop:test-evidence/plan97-A-LARGE-TEXT.json`). Now a name too long for the line wraps onto a second line instead of pushing the arrow (always 12 px from the edge), and a summary shows only with at least 56 px beside the name, never as a sliver. The "Remov" + "e" split was not seen in plan 94.
  Owes Deck row **P97-L13-LARGE-TEXT** (block D5). Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fourth sweep):** **DONE, passed on the Deck (row P97-L13-LARGE-TEXT, block D5, build `15565346`; the session's reading by eye).** Large: chevrons 12 px from the edge on every line of Settings and Developer, Story spoilers on two lines with no summary, the cut summaries 99 to 160 px wide. Normal: the measurement read FAIL, a 25 px summary on Story spoilers, but the screenshot `workshop:test-evidence/plan97-P97-L13-LARGE-TEXT-settings-normal.png` shows no summary on that line: the measurement counted words wrapped out of sight. Confirmed by eye: pass at every size. `workshop:test-evidence/plan97-P97-L13-LARGE-TEXT.json`.

- ★ `[QA]` **The test rig's settings snapshot tool can save a damaged copy** — **OPEN, failed again 2026-10-22 (plan 97 block A); fixed again that night, proof owed. Found 2026-10-12 (plan 92, Deck block 2, build `d553a5b4`). Was "failed with an ENOBUFS error", seen 2026-10-11 (plan 88); the rig fix of 2026-10-11 (rig commits `642dc28`, `d3c0dd3`) removed that error.**
  Three snapshots of the 228 MB settings folder all said "streamed" and returned no error, but the third saved copy came back 102,400 bytes short and could not be restored. The Deck's settings were not touched (a restore unpacks to a side folder first; a check against a fresh backup found no differences). Row **P89-RIG-SNAPSHOT** failed. Evidence `workshop:test-evidence/plan92-P89-RIG-SNAPSHOT.json`.
  **2026-10-14 (plan 93 lane R):** fixed on a branch in the rig's own repo. **2026-10-22 (plan 97, call 1, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** that branch was merged into the rig's main and the server rebuilt before go; fixed in the rig's repo, and the Deck proof is owed (block A, row **P89-RIG-SNAPSHOT**).
  **2026-10-22 (plan 97 block A, Deck, build `73738058`):** the fix merged before go FAILED: 0 of 3 snapshots completed on the 226 MB settings folder, each ending "streamed restore to the Deck failed ... tar: Skipping to next header". The Deck's live settings were not touched (same checksum and folder dates). The cause: a damaged ten-day-old earlier copy was put back first, every time. Fixed in the rig's repo (a damaged or old earlier copy is set aside, and an earlier copy is put back only if it is under 6 hours old; 493 rig tests pass) and merged into its main (`43afc0b`). Proof owed in a new chat, block D1 (row **P89-RIG-SNAPSHOT**, second try). Evidence `workshop:test-evidence/plan97-P89-RIG-SNAPSHOT.json`.
  **Closed 2026-10-22 (plan 97 block D, Deck, build `15565346`, a new chat with the rig fix loaded):** **DONE, PASS (row P89-RIG-SNAPSHOT, second try).** The settings folder was 236,124,160 bytes. Three snapshots gave three saved copies, all with the same sha256 (`79ae9a9bf039...`), each equal, file by file, to a fresh tar of the live folder taken right after; the first call reported the earlier copy from 2026-10-12 (ten days old) as set aside, not put back. Calls 2 and 3 were refused (StaleSnapshotError) until the first snapshot was restored; the driver moved the rig's hold file aside by hand to get them. That may be by design (the runbook did not say to expect it; the evidence file marks it UNCLEAR). Three hold files sit renamed on the PC (`settings-hold.p97D-1.json` to `-3.json`); no snapshot is armed, so nothing will be put back. `workshop:test-evidence/plan97-P89-RIG-SNAPSHOT-try2.json`.

## Plan 97 fifth sweep: closed by blocks G and H (2026-10-22)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★ `[reply]` **While an answer writes, it briefly shrinks by a line now and then (6 to 27 px)** — **VERIFY, fixed in part 2026-10-22 (plan 97 L4, `e4da5763`, `209f16ff`, `a19f5b8f`, then `6b9ee322`; the letter cells moved unchanged in `9b983587`); still failing on the Deck with the scramble on. Was OPEN, found 2026-10-14 (plan 93 Deck block D1); the maintainer said fix it 2026-10-16 (call 1 of D131).**
  Three causes were measured in a browser with the plugin's stylesheet and fixed: a paragraph break (9 px), a single line break inside a paragraph (about 13 px on the Deck, the larger share) and the end of a list followed by a paragraph (6 px). A dip of about 2.6 px after a heading line remains (and in the two non-default scramble styles), recorded for block E.
  **Deck 2026-10-22 (plan 97 blocks E and F, builds `15565346` and `e3fe246f0440`): FAIL with the scramble on, PASS with it off.** Two long answers each time. First try: drops of 35.1 and 13.5 px about 3 s before the end. After `6b9ee322` (second try): both answers still rose about 48.6 px above their final height 2 to 3 s before the end and fell back in steps (35 + 13.5 px; 21.6 + 13.5 + 13.5 px); frame rate in the last 3 s 57.7 and 58. With the scramble off there was no drop. A third fix has not landed; row **P97-L4-ANSWER-DIPS-try3** (block G) is written for it (`workshop:test-evidence/plan97-P97-L4-ANSWER-DIPS.json`, `-try2.json`). Evidence of the old failure `workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json`. Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Closed 2026-10-22 (plan 97 fifth sweep):** **DONE, passed on the Deck on the third try (row P97-L4-ANSWER-DIPS-try3, run in block H as try3b, build `acbaeb72`, which includes `0c6bd3cd`).** Four long Strategy answers (Hollow Knight, Celeste, Hades, Dead Cells), three of them ending with the A/B/C choice menu, the case that used to flash the box. The answer never rose above its final height, the biggest fall was 1.6 px (scramble off), the text never held "Code block incoming", and the frame rate in the last 3 s was 58 to 60. The real cause: a Strategy answer ends with the choice menu, a fenced block the back end hides from the live text only once its opening line names it; for the few beats before that, the answer drew a "Code block incoming..." box (48.6 px at the Deck's text size) for the half-written opener, and the box went when the menu was hidden. Fixed in `0c6bd3cd`: an opener still being written is left off the live answer. The two earlier fixes (the second try's `6b9ee322` and before) changed the scramble's finish and were aimed at the wrong cause. Earlier failures: `workshop:test-evidence/plan97-P97-L4-ANSWER-DIPS.json` and `plan97-P97-L4-ANSWER-DIPS-try2.json`. One step in the Celeste answer, 48.1 px about 1.4 s before the end, did not fall back: it is part of the final height, not a dip (the answer ended in spoiler covers, not a code box); recorded. `workshop:test-evidence/plan97-P97-L4-ANSWER-DIPS-try3b.json`.

## Plan 99: the small looks closed "as they are" (2026-10-22)

The maintainer answered plan 99 § 2 call 12 on 2026-10-22: "as they are". These two Verify entries were closed on that call; the Deck evidence stays as it was written.

- ★★ `[ui]` **The tab bar's icons are hard to see on the Deck's own screen** — **VERIFY, built 2026-10-12 (plan 92: `6b126422`, `4ffc612a`, then heavier again in `21176d82`). Was OPEN, reported 2026-10-12 (plan 92).**
  The maintainer: "I don't think we can shrink the tab icons anymore... I think we need to increase their thickness a bit. There's enough padding on the sides of each icon." Thicker lines, same size. On the Deck's own screen every icon box stayed the size it was (row P92-ICONS-AFTER).
  The first and second tries' numbers moved to [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Still owed: the maintainer's eye** on the Deck's own screen. Evidence `workshop:test-evidence/plan92-P92-ICONS-AFTER.json`, `plan92-P92-ICONS-AFTER-try2.json`, picture `plan92-P92-ICONS-COMPARE.png`.
  **The maintainer's eye, 2026-10-22 (the checks page):** thicker on the PC stand-in, not seen on the Deck. Stays open; plan 97 block A reads the Deck's icons (**P97-A-TAB-ICONS**).
  **2026-10-22 (plan 97 block A, the monitor, build `73738058`):** the Deck already runs the thicker icons: the four line icons (search, settings, permissions, developer) are drawn at stroke 2.75 on a 24 box, about 1.1 px on screen at their 10 px size; the other three are filled artwork. The maintainer was shown the Deck's real bar with today's lines beside thicker and brighter ones; the answer is pending. Evidence `workshop:test-evidence/plan97-A-TAB-ICONS.json`.
- ★ `[tabs]` **Switching tabs with LB/RB should glide, not jump** — **VERIFY, built 2026-10-22 (plan 97 G1-build, `f16ae5d2`, `a4cda575`). Was OPEN, asked 2026-10-17.**
  The maintainer picked option A on the mock-up page ([mock-ups](../demos/tab-switch-mockups.html)). The green line under the tabs glides to the new tab and the new page slides in 48 points over 180 ms. Both stop under reduced motion, and a press never waits for the motion.
  **Deck 2026-10-22 (plan 97 block E8, build `15565346`):** every press landed (40 presses, none lost, the fast ones about 450 ms apart), frame rate 55.5 to 60 without a game and 48.5 with one, and with a game the line glided in 10 steps. **Not judged:** the flash of the content pane (the recordings show a frozen picture of the panel, so the switches are not in them), the page slide with a game, and reduced motion (the rig cannot turn it on). Known gaps: [roadmap-details.md](../roadmap-details.md#plan-97-fourth-sweep-notes-moved-from-the-roadmap-2026-10-22). `workshop:test-evidence/plan97-P97-G1-TAB-GLIDE.json` and its three recordings.
  Still owed: the maintainer's eye on the Deck for the flash, the page slide and reduced motion (row **P97-G1-TAB-GLIDE**). Older entry: [roadmap-details.md](roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22).

## Closed 2026-10-24 (plan 98 docs sweep 4, Deck blocks K1 and K3)

Knowledge-base bug entries that passed on the Deck 2026-10-24, copied from [roadmap-kb.md](../roadmap-kb.md) with the closing result added.

- ★ `[KB]` **The Developer tab's test-library button no longer says the public download is not live** — **VERIFY, fixed 2026-10-24 (plan 98 lane E, `343b83ea`, `57f8a544`). Was the "Retire the Install seed knowledge base button" idea (2026-10-02).**
  The hint now reads "Installs the library built with this plugin, for testing. Players download the library from the Ollama tab." The label is unchanged, and the button stays: it is the library's only test route. **Deck check owed:** row **P98-SEED-HINT** in [testing.md](../testing.md).
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck (row P98-SEED-HINT).** The hint shows in the help strip at the bottom of the panel while the button has focus, word for word as planned, and the label is unchanged. Evidence `workshop:test-evidence/plan98-P98-SEED-HINT.json`.

- ★★ `[KB]` **The knowledge library update treats any different version as newer, and installs onto the Deck's own drive without asking where** — **VERIFY, fixed 2026-10-22 (plan 97 L9, `b8c002cd`). Was OPEN, found 2026-10-16 (plan 86 step 3 Deck block).**
  Update now reads both versions as dates; an older published library downloads nothing and the row says "Nothing to do." The where-to-put-it half was fixed in plan 94 (`workshop:test-evidence/plan94-P94-KB-DOWNLOAD.json`). Full wording: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  **Deck 2026-10-22 and 2026-10-24: the first half PASSED; the "older than published" wording could not be shown.** Row **P97-L9-KB-UPDATE** stays open: it needs a published library older than the Deck's. Readings, word for word: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck (row P97-L9-KB-UPDATE, second try).** With the test library 2026.10.24 installed and 2026.10.17 published, Update showed "You have 2026.10.24; the published library is 2026.10.17. Nothing to do.", the status stayed Installed, the file dates did not change and the log outcome read installed_newer. Evidence `workshop:test-evidence/plan98-P97-L9-KB-UPDATE-try2.json`.

- ★★ `[KB]` **The note's own words under the reply** — **VERIFY, fixed and re-run 2026-09-19 and 2026-09-26.** Most
  Rows 01, 02, 03, 05, 06 and TEN-GAMES-01 are closed; 04's "no block" half passed. **Still owed:** 04's "Not in my notes" line half (in Strategy or Expert), now row **P98-NOTES-BLOCK-04** in [testing.md](../testing.md). NOTES-BLOCK-LADDER was retired by the maintainer's call 2026-10-22 (D135). Rows in [testing-manual.md](../testing-manual.md). Older notes, word for word: [roadmap-kb-details.md](../roadmap-kb-details.md#the-notes-own-words-under-the-reply) and [here](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  **2026-10-22 (plan 97 block B):** the line half failed on the second question; the chip ladder was retired. Word for word: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24.** The "Not in my notes" line half passed on the Deck (row P98-NOTES-BLOCK-04, evidence `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04.json` and `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04-game.json`). Every row of this check is now closed.

- ★★ `[KB]` **Questions with no real answer in the notes can get notes about the wrong subject (Portal 2 house buying, a Hades boss that does not exist)** — **VERIFY, fixed and landed 2026-10-24 (plan 98 lane L, `ea61047d` to `287538e1` and its second round; lane D, `1c88ecc3`). Was OPEN, found 2026-09-07, seen again 2026-09-26, 2026-10-14 and 2026-10-24.**
  The "No close match" line now shows whenever the thing a question names ("the boss called Grimthak", "buy a house") is in none of the attached notes, even with a game running and a common word matched. Everyday endings ("in this run", "here", "please", a question mark) are trimmed first, and the screen no longer deletes the line when the answer echoes a note. The plugin log line now carries the keyword and meaning scores.
  **Measured on this PC (answer test, not the Deck):** of 496 fixture questions that get their right note, none gained the line; the four plan 47 device sentences, the four Deck questions of 2026-10-24 and 80 ending versions of them all warn. Known limits: a long ending not on the list, a British spelling that misses a note's American one, and a junk phrase that names nothing. Which ones: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  **Deck check owed:** row **P98-NOTES-BLOCK-04** in [testing.md](../testing.md); it also covers the line half of **NOTES-BLOCK-04** in [testing-manual.md](../testing-manual.md). Older notes and the K0 readings: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#wrong-subject-notes)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck (row P98-NOTES-BLOCK-04).** The line shows visibly on screen: the Hades "Bone Hydra" question drew it below the spoiler cover, and the three made-up questions drew it with nothing running and again with Deep Rock Galactic: Survivor running (Zorblax, Grimthak and the house question). The real Glyphid Dreadnought questions drew no line. The wrong notes still attach and still reach the AI (keyword score 0.00, three notes every time on the made-up questions); what changed is the warning, which now shows. Evidence `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04.json` and `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04-game.json`.

- ★★ `[KB]` **With a made-up subject, the "No close match" line was sometimes skipped when weak notes were attached (row NOTES-BLOCK-04, the line half)** — **VERIFY, same fix as the entry above. Failed on the Deck 2026-10-22 (plan 97 block B), passed 2026-10-24.**
  The new rule looks at the question's own subject, not at how close the weak notes are. Owed on the Deck with freshly worded questions: **P98-NOTES-BLOCK-04**. Older notes: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#wrong-subject-notes)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck, same fix and same evidence as the entry above (row P98-NOTES-BLOCK-04).** All three made-up questions showed the "No close match" line, with nothing running and with the game running. Evidence `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04.json` and `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04-game.json`.

## Closed 2026-10-25 (plan 100 pre-go audit, Deck block KS)

Bug entry that passed on the Deck 2026-10-25, copied from [roadmap.md](../roadmap.md) with the closing result added.

- ★★ `[focus]` **Down from the spoiler switch lands on "Hide more", and no ring shows on the three buttons** — **DONE 2026-10-25, passed on the Deck (second fix `6c80feba`; the first, `830485d7`, fixed the ring but Steam overruled its Down). Was found 2026-10-25 by the maintainer on the Deck (their note and two screenshots on the checks page).**
  Settings → Story spoilers: Down from "Hide spoilers until I tap" landed on Hide more instead of Default, and none of the three buttons showed the ring. Now Down from the switch and Up from the line below both land on Default, and each button draws the plugin's white ring.
  Deck (row **P98-SPOILER-FOCUS-01**): block KS found the ring fixed but Down still on Hide more; after the second fix (the switch's moves on a wrapper) one Down lands on Default with a white ring, Left and Right reach the other two ringed, Up from Suggestion chips lands on Default, A keeps the tier. Evidence `workshop:test-evidence/plan98-P98-SPOILER-FOCUS-01.json` and `-try2.json` with their pictures.

## Closed 2026-11-16 (plan 104 sweep K3a, answered or not a fault)

Two entries closed without a code change, copied from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md) word for word, with the closing words added.

- ★ `[focus]` **Older answers draw no "This answer / Session" strip when Show details is open** — **UNCLEAR, found 2026-11-15 (plan 104 Deck block D0c, row P103-DETAILS-STRIP-01, case c); a question for you, not yet called a bug.**
  Show details opens on an older answer, but that answer has no strip, so the ring goes from the notes line to a chip and nothing stops dead (2 tries). Whether older answers are meant to have no strip is not decided. Evidence `workshop:test-evidence/plan104-P103-DETAILS-STRIP-01.json`.
  **Closed 2026-11-16: answered, by design.** Only the newest answer carries the Session tab (plan 62, section 3c, `workshop:archive/62-feature-session-five.md`), so an older answer has no strip to draw.

- ★★ `[ui]` **A wholly covered answer draws no "Notes were used for this answer" line** — **OPEN, found 2026-11-15 (plan 104 Deck block D0b, row P104-M-CAPTION).**
  With a shut cover and a clarifying question as the whole answer, nothing says notes were used, with the ring on Show details, on the question box or with Show details open. Three notes were attached (False Knight, Watcher Knights, Starting out in Hollow Knight); the details panel lists them once opened. On 2026-11-10 the line was drawn, behind the dock. Evidence `workshop:test-evidence/plan104-P104-M-CAPTION.json`.
  **Closed 2026-11-16: not a fault.** Lane F1 read the evidence and found that answer used none of its notes, so there was nothing to say (the credit line there showed neutral titles). The line's lift above the dock stays owed (row P104-COVERED-CAPTION-01). The evidence file `workshop:test-evidence/plan104-P104-M-CAPTION.json` records only that no line was drawn and that the details panel lists 3 notes; the "neutral titles" reading comes from the session's result list for sweep K3a, not from that file.

## Closed 2026-11-16 (plan 104 sweep K3b, passed on the Deck in block D2)

Entries closed after Deck block D2 (builds `d27f3400cb1d` and `e11d8d05ee2a`), copied from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md) as they stood in the sweep before this one, word for word, with the closing words added. The one-line results are in [roadmap.md, Done](../roadmap.md#done-after-v060).

- ★ `[QA]` **Two Python test files fail when run alone** — **OPEN, found 2026-11-16 (plan 104).**
  `test_kb_typed_game_name_search` and `test_kb_per_game_compat_pull` carry no stand-in of their own for the plugin's host module (`decky`), so they fail when run alone.
  **Closed 2026-11-16: no change needed.** Both files pass when run alone since `dbf89d075` ("The notes search imports again on a PC with no Decky host module"); run again for this sweep: 14 and 7 tests, all passing.

- ★ `[ui]` **The Session card: "Sum up again" has no reveal of its own after Up, and "More below" goes stale when the text size changes** — **OPEN, found 2026-11-16 (plan 104 lane F2's report).**
  Reported by the lane that built the card fix; not yet checked on the Deck.
  **Closed 2026-11-16: fixed and passed on the Deck's external screen** (lane F2b, `4a6760f93` and `bac556499`; rows P104-M11-SUMUP-AGAIN-REVEAL and P104-M12-MORE-BELOW-STALE, block D2c).

- ★ `[ollama]` `[ui]` **The Settings screen still read "Ollama v0.40.9" after the Ollama update had made it 0.40.16** — **VERIFY, fixed 2026-11-16 (plan 104 lane M4, `b291a7027`); owes row P104-OLLAMA-VERSION-01. Was OPEN, found 2026-11-15 (plan 104 Deck block D0a).**
  After an update that was cancelled or stopped part way, the Ollama tab now shows the version really running. Owes on the Deck: the Ollama tab's version line matches `api/version`, before and after closing and reopening Quick Access. Evidence of the fault `workshop:test-evidence/plan104-P104-KB-THREADS-01-try2.json`.
  **Closed 2026-11-16: PASSED its check on the Deck** (row P104-OLLAMA-VERSION-01, plan 104 block D2a): the line matched the running Ollama, but no update was run, so the case the fix is for (after a cancelled or failed update) is proven by tests only.

- ★ `[ask]` `[focus]` **From the low-memory warning, Down goes to the question box and "Ask anyway" takes two Ups** — **VERIFY, fix landed 2026-11-16 (plan 104 lane G1b, `1f424cea1`, `58811c4bd`), Deck check owed in block D2b (row P104-M5-WARNING-FOCUS); found 2026-11-15 (plan 104 Deck block D1, row P104-MEMORY-01, UNCLEAR).**
  With God of War running, the warning showed, nothing loaded and free memory fell only about 86 MB. One Down from the warning landed on the question box (nothing held the ring after the reply, so that Down only placed it); "Ask anyway" then took two Ups from the box, through a suggestion chip. The button is reachable and visible; the way to it is not what the row expected. Evidence `workshop:test-evidence/plan104-P104-MEMORY-01.json`.
  **Fix landed 2026-11-16 (lane G1b):** from the question box one Up reaches "Ask anyway" under the low-memory warning, and "Open the Ollama tab" under "The AI is not set up"; Down from it still reaches the chips. The ring is deliberately not placed on "Ask anyway" by itself, so a stray A cannot send the question the warning warns about.
  **Closed 2026-11-16: passed on the Deck's external screen for the low-memory warning** (row P104-M5-WARNING-FOCUS, plan 104 block D2b). **The "The AI is not set up" half passed 2026-11-20** (plan 107 sweep K6; block W1, the Deck's own screen, build `e7478cc84df3`): the reply said the AI is not set up, and one Up from the question box reached "Open the Ollama tab" with the whole button 122 pt above the dock. Row closed. Evidence `workshop:test-evidence/plan107-P104-M5-WARNING-FOCUS-noai.json`.

- ★ `[focus]` **The summed-up note above an answer has no D-pad stop of its own** — **VERIFY, fix landed 2026-11-16 (plan 104 lane F1, `7f3f88f5d`, `8f2f96cab`), Deck check owed in block D2 (row P104-SUMMARY-NOTE-STOP-01); found 2026-11-10 (plan 103 lane F1 and its second opinion); not seen on the Deck.**
  With the panel's page out of focus, three older paths that try the note first claim a press that moves nothing: Down from the answer's last paragraph, Up from the first choice button and Up from "Mark reply helpful". Lane F1's two new paths skip the note in that state. The fix is a Steam stop of its own for the note. **2026-11-14:** the plugin has a stop for it; Steam does not (no nav node). Plan 104 lane F1.
  **Deck 2026-11-15 (plan 104 block D0b, row P104-M-SUMMARY-NOTE): COULD NOT RUN the ring part.** The test chat showed no summed-up note (its saved summary dates from 2026-11-10, 13 turns). Evidence `workshop:test-evidence/plan104-P104-M-SUMMARY-NOTE.json`.
  **Fix landed 2026-11-16 (lane F1):** the summed-up note is a real D-pad stop, with the page in or out of focus, and opening Show details from the note keeps the note on screen.
  **Closed 2026-11-16: passed on the Deck's external screen** (row P104-SUMMARY-NOTE-STOP-01, plan 104 block D2b). The out-of-focus case rests on tests only.

- ★ `[QA]` **The Deck question runner never sees an answer finish** — **VERIFY, fix landed 2026-11-16 (plan 104 lane T1, `05780a337`), Deck check owed in block D2 (row P104-D0-RUNNER); found 2026-11-15 (plan 104 Deck block D1, row P104-D0-RUNNER, FAIL).**
  Only two questions were asked; the third was skipped after two timeouts in a row (242 s each). The script marked rows a and b COULD NOT RUN although the answers had finished and their files name the notes. Whether it works on a short chat was not tried. Evidence `workshop:test-evidence/plan104-P104-D0-RUNNER.json` (and `-a`, `-b`, `-c`, `-try2`).
  **Fix landed 2026-11-16 (lane T1):** the runner now sees an answer finish in a chat whose earlier turns are folded under "N earlier".
  **Closed 2026-11-16: passed on the Deck, third try** (row P104-D0-RUNNER, plan 104 block D2a).

- ★ `[ui]` **The Session tab's "What the AI remembers" card is 669 px tall, about half of it behind the dock** — **VERIFY, fix landed 2026-11-16 (plan 104 lane F2, `d116e37ce`, `42a499e99`), Deck check owed in block D2 (row P104-SESSION-CARD-01); found 2026-11-10 (plan 103 Deck block D2).**
  Evidence `workshop:test-evidence/plan103-P103-DETAILS-STRIP-01.json`. **2026-11-10 (block D2, third part, row P103-D2-SWEEP):** with nothing running, the card was partly behind the dock at two stops, 50 and 25 percent visible (`workshop:test-evidence/plan103-P103-D2-SWEEP.json`). **Plan 104 lane F2 (D141 call 31):** a fixed height that fits, its text scrolling inside with Down and Up and a "More below" line.
  **Deck 2026-11-15 (plan 104 block D0b, row P104-M-SESSION-CARD):** the first arrival on the card leaves its last 51 px of text behind the dock; the next Down shows it but moves the ring off the card. Plan 104 lane F2's fix is not in this sweep's list. Evidence `workshop:test-evidence/plan104-P104-M-SESSION-CARD.json`.
  **Fix landed 2026-11-16 (lane F2):** the card fits above the dock, scrolls inside itself with Down and Up and says "More below (press Down)"; its own scrolls keep "Hide details" on screen.
  **Closed 2026-11-16: passed on the Deck's external screen** (row P104-SESSION-CARD-01, plan 104 block D2b).

- ★★★ `[chips]` **After an answer, the second chip takes up to about seven seconds to become one of the closest notes** — **VERIFY, failed on the Deck 2026-11-16 (plan 104 block D1b, row P104-CHIPS-CLOSEST-01); landed 2026-11-15 (plan 104 lane C2, `e040d354c` to `7823ce302`); fix landed 2026-11-16 (`6985a5d80`, `922a969c6`), Deck check owed in block D2.**
  Lane C2 keeps the two chips on screen as the two closest notes. On the Deck, within 5 s of the end of an answer chip 1 was the Dreadnought Twins note but chip 2 was still the generic "How do I get past this part?"; it became the Glyphid Dreadnought note 7.4 s after the end. About 10 s after the end of the first try both chips were Dreadnought notes. The row allows 5 s. Row P103-CHIP-ORDER-01 gets the same verdict: closed as measured, and after about 7 s the chips rotate through others every few seconds. Evidence `workshop:test-evidence/plan104-P104-CHIPS-CLOSEST-01.json` (a recording and a picture beside it).
  **Fix landed 2026-11-16 (lane C2):** the second spot was never late for a good reason: only one note was clearly close, so it went to an ordinary chip until the rotation changed it. Now a lone close note brings the next nearest note, so both chips are about the question at once. Rows P104-CHIPS-CLOSEST-01 and P103-CHIP-ORDER-01 are owed again in block D2.
  **Closed 2026-11-16: passed on the Deck, third try** (row P104-CHIPS-CLOSEST-01, which also closes P103-CHIP-ORDER-01; plan 104 block D2a).

- ★ `[KB]` **A question ending ", give me the full attack pattern" was not marked as uncovered, so the honest opening never came** — **VERIFY, fixed 2026-11-16 (plan 104 lane M3, `2afdd02f3`). Was OPEN, found 2026-11-15 (plan 104 lane H1).**
  A question ending in a comma and a request is now read for the boss or item it names. Owes **P104-M9-TRAILING-PHRASE** in block D2: a made-up boss with ", give me the full attack pattern" shows "No close match".
  **Closed 2026-11-16: passed on the Deck** (row P104-M9-TRAILING-PHRASE, plan 104 block D2a).

- ★ `[KB]` **Left 4 Dead 2: three versus-note mix-ups (Speed "how to beat tank", a plain Tank question, a Hunter question from the infected side)** — **VERIFY, fixed 2026-11-15 (plan 104 lane V4, `721b4857`, `f012f4ee`, `bae0e43d`); unit-tested; on the Deck 2026-11-15 (block D1) Speed PASSED, Tank FAILED, Hunter passed on its own wording. Was OPEN, found 2026-11-10 (plan 103 lane V3).**
  Rows: P104-VERSUS-SPEED-01 PASS; P104-VERSUS-TANK-01 FAIL (a third note, the spawn-order note, attached beside the Tank note); P104-VERSUS-HUNTER-01 (b) PASS, (a) FAIL as expected (Bugs). What was attached and the evidence names: [Detail](../roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
  **Fix landed 2026-11-16 (lane V4, `2756fd4c0`) for the Tank row:** a plain question (no mode, no side) gets no versus or other mode note beside an ordinary first note, except "Playing as" that same subject. Row P104-VERSUS-TANK-01 owed again in block D2.
  **Closed 2026-11-16 for two of the three: passed on the Deck** (Speed, and the plain Tank question on its second try, P104-VERSUS-TANK-01, block D2a). The Hunter question passed only when it says "Hunter" (P104-VERSUS-HUNTER-01 part (b)); part (a), the pouncing question that never says "Hunter", FAILED and stays an open Bugs entry.

- ★ `[KB]` `[ui]` **The "Notes were used for this answer" line under a hidden answer sits behind the dock while the ring is on "Show details"** — **VERIFY, fix landed 2026-11-16 (plan 104 lane F1, `325e0e9fd`), Deck check owed in block D2 (row P104-COVERED-CAPTION-01); found 2026-11-10 (plan 103 Deck block D1).**
  It is readable with the ring on the question box; it is not a D-pad stop. **Fix landed 2026-11-16 (lane F1):** the line rises above the question box, with "Show details". A wholly covered answer that used none of its notes draws no line, by design (Done). Evidence `workshop:test-evidence/plan103-P103-COVERED-NOTES-01.json`. Earlier notes: [Detail](../roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
  **Closed 2026-11-16: passed on the Deck's external screen, 3 of 3** (row P104-COVERED-CAPTION-01, plan 104 block D2b).

- ★★ `[KB]` **On a game the library does not hold, a general genre card still reached the AI and the answer borrowed from it** — **VERIFY, fixed 2026-11-16 (plan 104 lane M3, `f2220b18f`). Was OPEN, found 2026-11-15 (plan 104 lane H1's measurement).**
  Terraria answers borrowed "Vigor" and "Energy" from the "Soulslike basics" card in 3 of 3. A game with no notes no longer gets another genre's general card. Owes **P104-M8-NO-NOTES-GENRE-CARD** in block D2: Terraria named, Expert mode, the "No notes" line shows and the answer has no "Vigor" or "Energy".
  **Left over (2026-11-16, lane reports):** stale comments still call the general card "by design" (`knowledge_base_service.py` about line 1334; the notes on A-UNKNOWN-06, 07 and 08 and the Elden Ring row in the answer test file).
  **Closed 2026-11-16: passed on the Deck** (row P104-M8-NO-NOTES-GENRE-CARD, plan 104 block D2a). The stale comments listed above were fixed by lane M10 (`58eef3e99`).

- ★★★ `[KB]` **Suggestion chips ordered by your last question** — **VERIFY, landed 2026-11-10 (plan 103 lane C1, four commits: `f1d82a46`, `44ac6b3e`, `3c466baa`, `4c59ac6e`); split out of Phase 5 by D140 call 7.**
  After an answer, the game's chips lead with up to four notes closest to the question just asked (PC: 12 of 90 before, 33 of 90 after). **Deck 2026-11-10 (row P103-CHIP-ORDER-01):** passes its three conditions, weak as proof; UNCLEAR for what a person sees. **Deck 2026-11-16 (row P104-CHIPS-CLOSEST-01): FAILED on timing** (the two closest notes only after about 7 seconds, the row allows 5; a main-roadmap Bugs entry). **Fix landed 2026-11-16 (lane C2, `6985a5d80`, `922a969c6`):** a lone close note brings the next nearest note; both rows are owed in block D2. Evidence `workshop:test-evidence/plan104-P104-CHIPS-CLOSEST-01.json`. Full text: [Detail](../roadmap-kb-details.md#plan-104-sweep-k2-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
  **Closed 2026-11-16: passed on the Deck** (rows P104-CHIPS-CLOSEST-01 and P103-CHIP-ORDER-01, plan 104 block D2a).

- ★★★★ `[KB]` **RAG Phase 5: depth on the 23 games** — **PARTIAL; the Half-Life 2 and Black Mesa notes landed 2026-11-15 (plan 104), their Deck row is owed.** Plan 103: 20 of the 23 games have notes in the labelled shape (292 notes); your read of six samples passed (D140, call 4); the library is published as 2026.11.10; on the Deck 17 of 20 games attached a new note (the line was 18). Plan 104 added 15 Half-Life 2 and 12 Black Mesa notes. **Still none:** Hades. **What closes Phase 5 (D141 call 18):** row **P104-NOTES-HL2-BM-01** passing on the Deck (block D3). [Plan](../planning/28-phase5-corpus-depth.md) · Games missed, note numbers, hashes and evidence: [Detail](../roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
  **Closed 2026-11-16: passed on the Deck** (row P104-NOTES-HL2-BM-01, plan 104 block D2c). This is what D141 call 18 named as the finish line; Hades stays without notes (your call of 10 November).

## Closed 2026-11-17 (plan 105 sweep 1, the documents lane E4 and Deck block D0)

Three bug entries closed, copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing line.

- ★ `[docs]` **A rule in AGENTS.md about Steam's focus transfer does not match the code (the starter set's size wording was settled: leave as it is)** — **PARTIAL, one half open; found 2026-10-16 (plan 86 step 2, D133 call 12 [D133](../audit/maintainer-decisions-locked.md#d133--locked-2026-10-16-raised-2026-10-16--plan-86-step-2-approve-the-cut-lists-and-the-folder-map-and-twelve-smaller-calls)).**
  The size-wording half is closed: **"leave as it is" (the maintainer's call of 2026-10-22, plan 99 § 2 call 12)**, so "about 4.6 GB" and "about 4.5 GiB" both stay. **Still open:** AGENTS.md says Steam's focus transfer is called directly only inside the shared helper, but 21 screen files call it (this entry said 17 and the AGENTS.md sentence says six; plan 105's planning lookup counted 21). **Chosen for plan 105 (the maintainer, 2026-11-14, D142 call 24):** the sentence is fixed, not the code (lane E4). No player change either way.
  **Closed 2026-11-17 (plan 105 lane E4):** AGENTS.md now says 23 other files call Steam's focus transfer directly (counted 2026-11-17: files under the source folder that are not tests, calling it themselves, not counting the shared helper or the test harness). The code is unchanged.

- ★ `[focus]` **Two documents disagree about whether a Decky button passes D-pad moves on** — **OPEN, found 2026-10-12 (plan 92); measured once 2026-10-22, not decided.**
  AGENTS.md (the focus section, "Know which handler actually fires") and the focus-pattern checker (`scripts/check-focus-patterns.mjs`, rule 17) say a Decky Button never runs its own move handlers. Plan 92 lanes found Deck walks where they seemed to fire. One Deck reading would settle it.
  Older notes, word for word: [Detail](../roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  **Closed 2026-11-17 (plan 105 lane E4), settled on the Deck in block D0:** Left on the ask strip's paperclip (a Decky button whose Left handler claims the press) held the ring twice with no answer writing (row P105-M-PAPERCLIP-LEFT, `workshop:test-evidence/plan105-P105-M-PAPERCLIP-LEFT.json`), and the mode button held the ring while an answer wrote (row P105-M-DECKY-BUTTON-LEFT try 1, `workshop:test-evidence/plan105-P105-M-DECKY-BUTTON-LEFT.json`). Up and Down on a Decky button were not measured. Both documents now say exactly that; the checker's code and rule 17 are unchanged.

- ★★★ `[focus]` `[tabs]` **Tab sections: the D-pad ring goes wrong after sections are opened (the Reply style slider's Terse stop unreachable, details line fires on press)** — **PARTIAL: part (a) fixed 2026-10-14 (plan 93, `f60ce2b5`) and passed on the Deck 2026-10-14 (row P93-B15-HELP-LINE, in Done); parts (b) and (c) OPEN, root cause not known yet, reported 2026-10-13 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 2): in, lane C2.**
  (b) Restated 2026-11-16 (plan 105 planning): Terse mode is no longer a switch on the Settings tab; since October it is the first stop of the "Reply style" slider on the Ollama tab. The old report said that after opening some sections and walking with the D-pad, Terse mode could not take the ring, so (b) now asks: can the ring reach that slider stop after sections are opened on the Ollama tab? Plan 105's code lookup checked every hop of that walk and found no cause.
  (c) The maintainer suspects the details text that lengthens a setting throws the ring off; an alternative is to show all the details text when a section is opened. Restated 2026-11-16: the help strip sits in a dock outside the scroll pane and lengthens no row, so the premise of (c) does not match the code. The last Deck walk (2026-11-09, row P103-M-TAB-SECTIONS) looked on the Settings tab, where the control is not drawn, so it came back UNCLEAR. Block D0's walk on the Ollama tab with three sections open (row **P105-M-TAB-SECTIONS**) decides whether any bug is left; if the walk is clean, the entry closes.
  Older notes, word for word: [Detail](../roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  **Closed 2026-11-17 (plan 105 block D0, row P105-M-TAB-SECTIONS, `workshop:test-evidence/plan105-P105-M-TAB-SECTIONS.json`):** with three sections open on the Ollama tab the walk landed 15 stops down and the same stops back up with every stop visible, and the Reply style slider took the ring and reached Terse (the value was put back to Balanced). Part (c)'s premise does not match the code: the help text sits in a strip outside the scrolling area. One stale comment in the code is left for lane C2.

## Closed 2026-11-17 (plan 105 sweep 2)

One bug entry closed, copied word for word from [roadmap.md](../roadmap.md) as it stood, with its closing line.

- ★★ `[chat]` **A long, ordinary question (441 characters) was refused as "random characters" and the text stayed in the box** — **OPEN, found 2026-11-17 on the Deck by plan 105 block D0; fix built, lands next.**
  A real 441-character question about the Mantis Lords was answered with "That input looks like random characters rather than a question", and the whole typed text stayed in the question box. Evidence `workshop:test-evidence/plan105-P105-M-CUT-QUESTION-FOCUS.json`. Deck row **P105-LONG-QUESTION-01** (a 441-character question about the Mantis Lords is answered), open.
  **Closed 2026-11-17 (plan 105, `ab633a7c4`; Deck block D1, build `60fb81b61`, row P105-LONG-QUESTION-01):** a 479-character question about the Mantis Lords (the runbook said 470) was answered in about 17 s (16.6 s), three paragraphs and a source card, with no "random characters" message (`workshop:test-evidence/plan105-P105-LONG-QUESTION-01.json`).

## Closed 2026-11-17 (plan 105 sweep 3)

Three bug entries closed, copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing line.

- ★ `[reply]` **A spoiler line inside a bold heading shows raw ** marks** — **VERIFY, fixed 2026-10-22 (plan 97 L3, `20737081`). Was OPEN, found 2026-10-14 (plan 93 Deck block D1); seen again in block D3.**
  A hidden block written on one line inside a bold line (a heading, a bullet or a plain line) no longer leaves two stray stars: the bold is closed just before the block and reopened after it if the line goes on. It works for a finished and a still-writing answer.
  **Deck 2026-10-22 (plan 97 block E2, build `15565346`): UNCLEAR.** Two answers (a Hollow Knight steps list, a Celeste steps list) had no stray stars and drew their bold headings, but neither had a hidden block inside a bold line: one cover stood on its own after the list, the other answer drew none. The AI never wrote the shape, so the fix rests on its tests (`workshop:test-evidence/plan97-P97-L3-SPOILER-BOLD.json`). Row **P97-L3-SPOILER-BOLD**. Evidence of the failure `workshop:test-evidence/plan93-P93-O3-SPOILER-CUT-D3.json`. Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Deck 2026-11-17 (plan 105 block D1, build `60fb81b61`): UNCLEAR again.** A hand-written chat with the shape was placed on the Deck (1.22 s; removed again in 1.04 s), but it did not show in the already-open plugin's chats menu in two tries (the plugin reads its chat list once), so no drawn answer was read. Still owed: a retry after a plugin reload, in the next block (`workshop:test-evidence/plan105-P97-L3-SPOILER-BOLD.json`).
  **Closed 2026-11-17 (plan 105 block D2, row P97-L3-SPOILER-BOLD, build `eaf1e07b8`):** a hand-written chat with a hidden line inside bold was placed on the Deck and the plugin reloaded. No literal `**` in the drawn text, the headings "3.", "4.", "5." and "Boss" bold, and each of the three hidden blocks under one whole cover (238 by 55 px each). One oddity: heading "4." sits after a bullet dot and "5." does not. The chat was removed again and the chat folder came back byte for byte (`workshop:test-evidence/plan105-P97-L3-SPOILER-BOLD-try2.json`).
- ★★ `[focus]` **Two Down presses skip stops** — **OPEN, found 2026-11-17 on the Deck by plan 105 block D1 (the stop walk, row P105-D1-SWEEP); re-measured in the next block.**
  On the Ollama tab, Down from "Start the AI with the Deck" skips the "Update AI engine and installed models" button and lands on "Browse and pull Ollama models" (Up does stop on it). On Settings, Down from the tab bar button lands on "Remember what I typed", skipping the open first section and the Text size line (Up passes all of them). It may be the Deck's own nearest-control rule; nothing was hidden and no ring got stuck. Evidence `workshop:test-evidence/plan105-P105-D1-SWEEP.json`.
  **Closed 2026-11-17, not reproduced (plan 105 block D2, row P105-M-DOWN-SKIPS, build `eaf1e07b8`):** 4 of 4 Downs from the Settings tab button landed on the first section line; 3 of 3 Downs from "Start the AI with the Deck" landed on "Update AI engine and installed models"; Up from "Browse and pull Ollama models" landed on Update. A walk through the open first section skipped nothing. A likely reason: Steam remembers the last control in a tab, so how the ring arrives changes where Down lands (`workshop:test-evidence/plan105-P105-M-DOWN-SKIPS.json`).
- ★★ `[ollama]` **The AI models box: an installed model can vanish from the list while the count at the top still counts it** — **VERIFY, fixed 2026-11-17 (plan 105 lane D5, `9a852e2a9`). Was OPEN, found 2026-11-16 (plan 105's planning chat; read in the code).**
  An installed model no longer vanishes from the AI models list: a model outside your licence setting is dimmed, not hidden, so the count at the top and the rows agree. This may have been the "hidden Gemma" the maintainer reported in October. The box now opens on 30 rows, not the drawing's 17, because of that. Proven by its tests only so far. Owed on the Deck: row **P105-MODELS-BOX-01** (landed 2026-11-17, commit `9a852e2a9`; no Deck run yet).
  **Closed 2026-11-17 (plan 105 block D2, row P105-MODELS-BOX-01, build `eaf1e07b8`):** the box opened with "Installed 2", the installed gemma4:e2b-it-qat as row 1, and the third row (qwen2.5vl:3b) dimmed with a "Research only" tag, not hidden. A walk of 14 Downs and 15 Ups saw every stop fully visible (`workshop:test-evidence/plan105-P105-MODELS-BOX-01.json`). The count at the top ("31 models") and the rows were not counted against each other in this run.

## Closed 2026-11-17 (plan 106 sweep K9)

Bug entries closed after the Deck's block W1 (builds `4dfa35f7e` and `2eef601e2`, 2026-11-17), copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing note.

- ★ `[ollama]` **Turning "Run AI on this Deck" off in the middle of a run drops the job from the card, the bar and X while the run carries on** — **OPEN, noted 2026-11-17 (plan 105, consult 8).**
  The run goes on in the background but nothing on screen shows it or can cancel it. Found by reading the code, not seen on the Deck. **Plan 106, lane F3:** the job stays on the card and the bar while the run carries on ([plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md)).
  **Closed 2026-11-17 (plan 106 sweep K9):** Deck, block W1 (build `4dfa35f7e`), step 4: with "Run AI on this Deck" off mid-update the bar showed (bar 1, card 0) with its Cancel; switched back on the card returned (card 1, bar 0) and the update carried on. Fixed by `025a538b0`. Row P106-OLLAMA-CANCEL-01 is still owed for its other steps (evidence `workshop:test-evidence/plan106-P106-OLLAMA-CANCEL-01.json`).
- ★ `[repo]` **Leftovers from plan 105's chip and details work: a dead details-tabs focus stub, unused tab-row styles and carousel-only focus options** — **OPEN, the tidy lane of plan 105, not built (weekly budget).**
  Lane A2 left a dead `focusDetailsTabsRow` stub and unused tabs-row styles; lane B2 left focus options that only the removed carousel chip style used. Nothing a player notices; a tidy pass with the tests, to be checked against the code first. **Plan 106, lane F4:** the tidy pass runs after lane F2 lands, since it is the same area ([plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md)).
  **Closed 2026-11-17 (plan 106 sweep K9):** Removed by `5fb658bc6` (the dead helper, its five calls and the tab-row styles) and `f5b592a50` (the carousel-only focus options). Checked by the tests and the focus-pattern check (baseline 75 to 73, `--update`, on purpose); removing the unused options was read as a no-op. No Deck row: nothing a player sees changes. Evidence: `workshop:planning/assets/106-session-log.md`.
- ★ `[ui]` **The Developer tab's Diagnostics log fills with ResizeObserver warnings** — **OPEN, found 2026-11-17 (plan 105 block D3a, the Deck).**
  The log held 14 lines of "ResizeObserver loop completed with undelivered notifications". The driver's page recorder only reads layout, but could not rule out adding to it. Evidence `workshop:test-evidence/plan105-P105-SECTIONS-AUTO-01.json` (its notes, a row still owed in part) and the D3a handover. **Plan 106, lane F5** ([plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md)).
  **Closed 2026-11-17 (plan 106 sweep K9):** Deck, block W1 (build `4dfa35f7e`): 0 ResizeObserver lines and "No errors captured", read twice; caveat: the log was not read before the block and may start empty at each panel load (`workshop:test-evidence/plan106-P106-RO-LOG-01.json`). Fixed by `2bba93e29`: the panel-height guard's write is deferred one frame.
- ★ `[ui]` **Tiny text: the "Show details" line is 8.0 px, not the 7.2 px the size scale gives** — **OPEN, found 2026-11-17 (plan 105 block D1, row P105-TINY-TEXT-01).**
  No 7.2 px text exists on Main; the base size may be 10 px, not 8 px. Check that before fixing anything. Evidence `workshop:test-evidence/plan105-P105-TINY-TEXT-01.json`. **Plan 106, lane F5:** check whether the base is 10 px first ([plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md)).
  **Closed 2026-11-17 (plan 106 sweep K9):** Not a bug. The line's own size is 10 px (`textPx(10)` times 0.8 for Tiny is 8.0); the comment in the text-size file wrongly said 9 px and was fixed in `7ce0aa2ef`. Evidence: the plan 105 measurement (`workshop:test-evidence/plan105-P105-TINY-TEXT-01.json`) and the session log `workshop:planning/assets/106-session-log.md`.
- ★★ `[ollama]` **An Ollama install or update cannot be stopped while it downloads, and a cut-off download can leave Ollama half replaced** — **OPEN, filed 2026-11-17 from plan 105's review (items 1, 3 and 6); plan 106, lane R1.**
  Cancel says "Stopping" but the download goes on for up to 10 minutes, and then the Deck's AI restarts before the run ends as "Stopped". The download is not checked against Ollama's own checksum and is unpacked over the old copy, so a cut-off one can leave old and new files mixed. After Clear all data, a Stop at one step leaves the Deck's AI switched off. [plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md) · [review items 1, 3 and 6](../../../bonsAI-workshop/planning/assets/105-review-report.md#the-findings-most-important-first). Needs the security reviewer before it lands.
  **Closed 2026-11-17 (plan 106 sweep K9):** Deck, block W1 (build `4dfa35f7e`): Cancel ended a real update, the spare folder was gone, the version stayed 0.40.16 and the AI answered. Built as: the download is a step that hears Cancel (`d78103238`), checked against the checksum in GitHub's sha256sum.txt (hosts github.com and its release-assets site), unpacked to a spare folder and swapped in only on success; a setup run no longer ends the AI the person is using (`21dea37b0`); a Stop at the "missing keys" step leaves the AI running (`36550b994`); the first-time card names github.com (`f6bd0156f`); the kept old Ollama is not swept (`8a69f2c7a`, `0704ff531`); a Stop after the swap does not leave no AI (`64b76ea3c`, `3404ec6b8`). Tests only: bad checksum, half download. Row P106-OLLAMA-CANCEL-01 is still owed for the ring after a finish and the box path (evidence `workshop:test-evidence/plan106-P106-OLLAMA-CANCEL-01.json`).
- ★ `[reply]` **After a long answer finishes, the page stops about 147 px short of its end, so the "Was this helpful?" row sits half behind the dock** — **VERIFY, fixed 2026-11-17 (plan 105 lane N2, `94a561bbf`; the suggestion chip back above the question box in `a9b9a4887`). Was OPEN, found 2026-11-17 on the Deck by plan 105 block D1 (the driver's handover, `workshop:planning/assets/105-handover-D1.md`).**
  Seen in the row P105-ANSWER-FOLLOW-01 (a row still owed in part) run: the final scroll position was 318 and the page 147 px longer than that; the end screenshot shows the feedback row half hidden. Evidence `workshop:test-evidence/plan105-P105-ANSWER-FOLLOW-01.json` (a row still owed in part).
  **Deck 2026-11-17 (block D2, build `eaf1e07b8`, before the fix): FAIL, measured.** After two long answers the page stopped 96.6 px and 167.6 px short of its end; in one the Helpful and Not really buttons were behind the dock, in the other the whole row was below the screen, and the suggestion chips were not drawn. Evidence `workshop:test-evidence/plan105-P105-M-ANSWER-END.json`. The fix owes row **P105-ANSWER-END-01** (landed 2026-11-17, commits `94a561bbf` and `a9b9a4887`). **Deck 2026-11-17 (block D3a, build `94a561bbf`): the foot half PASSED**, 0 px from the end and the rating row 65 px above the dock (`workshop:test-evidence/plan105-P105-ANSWER-END-01.json`); the chips were hidden after a long answer, before `a9b9a4887` landed. **Block D3b (build `1b45aa04b`): no suggestion chips showed at all** (`workshop:test-evidence/plan105-P105-ANSWER-END-01-d3b.json`); the cause, read on the Deck by the session after the block: D3a's first-run test had cleared the plugin's browser storage, so the "How to use bonsAI" help chip was back (its flag was gone and the chip was in the page), and the suggestion chips never mount while it is up; the everyday chips do not need the library, so the driver's note that the library had no notes for the two games does not explain it. Not a code fault; the session opened the help chip once with real presses, which set its flag again. **The chips half is still owed.**
  **Closed 2026-11-17 (plan 106 sweep K9):** The chips half passed on the Deck in block W1c (build `4dfa35f7e`, the help chip gone): two chips above the box, the page at its end, all buttons above the box (`workshop:test-evidence/plan106-P105-ANSWER-END-01-w1c.json`). The foot half had passed in block D3a (`workshop:test-evidence/plan105-P105-ANSWER-END-01.json`).

## Closed 2026-11-19 (cancel and slow controls round, Deck block)

Entries closed after the Deck block on build `bf446f1bc` (2026-11-19), copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing note.

- ★★ `[ollama]` **A cancelled model download kept the part it had fetched** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `2952a603f`); the maintainer's call, 2026-11-19: do not keep it.**
  Now the files that download added are deleted once the card says "Cancelled", so the space is free and the next try starts from zero. A model fully finished earlier in the same run stays; a plugin reload still carries a download on.
  Owes **CANCEL1118-PULL-MID** (no Deck run yet; steps in `workshop:planning/assets/cancel1118-runbook-A.md`).
  **Closed 2026-11-19 (cancel and slow controls round, Deck block, build `bf446f1bc`):** passed on the Deck: Cancel at about 78 percent of qwen3:1.7b, "Stopping" at 37 ms, card ended at 382 ms; the models folder went from 5,969,943,317 bytes, 27 files, 15 partial back to exactly 4,610,662,243 bytes, 11 files, 0 partial ten seconds later; the next download started from 0 MB (`workshop:test-evidence/cancel1118-PULL-MID.json`). A bigger model than the runbook's; the cancel came later than the planned third.
- ★★ `[ollama]` `[ui]` **Every download card stayed on "Stopping" until the next routine status check, up to 1.5 seconds after the job had stopped** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `3f16edb04`, `6eacd528c`, `5f54ecfb4`, `ff9c1fbc2`).**
  Now the status is read about every 0.3 s from a Cancel until the job ends (AI update, library, voice install, Stop on the first-time card). The update card reads "Stopping after the restart" when Cancel lands in the restart; the stopped first-time card says "Nothing half-downloaded is kept. Start again skips what already finished."
  Owes **CANCEL1118-UPDATE-CARD** and **CANCEL1118-UPDATE-BAR** (no Deck run yet; steps in `workshop:planning/assets/cancel1118-runbook-A.md`). The restart words are proven by tests only: the Deck is on the newest Ollama.
  **Closed 2026-11-19 (cancel and slow controls round, Deck block, build `bf446f1bc`):** passed on the Deck: two Cancels during the engine download, the card read "Stopping the update" 37 and 23 ms after the press and was gone with "Cancelled." after 385 and 665 ms, ring on Update, no spare folder, version unchanged; the bar showed the cancelled result 630 ms after it first read "Stopping the update" (the press itself was not time-stamped) and kept it 4 s, as built (`workshop:test-evidence/cancel1118-UPDATE-CARD-owner-note.json`). The driver's own files (`cancel1118-UPDATE-CARD.json`, `cancel1118-UPDATE-BAR.json`) read COULD NOT RUN and UNCLEAR: the runbook looked for megabytes the engine download never shows and for a folder name starting with a dot that a plain `ls` hides; the owner's note quotes the plugin log that shows the downloads running. The restart words and the first-time card's sentence are proven by tests only.
- ★★ `[ask]` **Stop before the first word paused the whole back end for 1.5 seconds, and left the Deck's AI loading the model until it was ready to answer** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `d331b4ac5`, `11de9b2c4`, `847f3bdd6`, `f7aeab361`, `0adbb3eac`, `aa3754321`, `2c400f200`).**
  Now Stop never waits and shuts the connection at once, so Ollama drops the load. Measured over SSH by the session, 2026-11-18/19 (Ollama 0.40.16): a request dropped 3 s into a cold load made Ollama log "aborting load" and no AI worker was left a second later. The screenshot step and the chat summary stop early too. On purpose: a Stop in a cold load means the next question loads again.
  Owes **CANCEL1118-ASK-STOP** (no Deck run yet; steps in `workshop:planning/assets/cancel1118-runbook-A.md`).
  **Closed 2026-11-19 (cancel and slow controls round, Deck block, build `bf446f1bc`):** passed on the Deck, every half: the question back in the box in the same sample as Stop; 0 ms between the plugin's stop line and its socket shutting; no AI worker and nothing loaded about 6 s later, with Ollama's "aborting load" line 56 ms after the stop; the same question then answered; a Stop with words flowing kept the model loaded (`workshop:test-evidence/cancel1118-ASK-STOP.json`).
- ★ `[ollama]` **Browse models lagged behind its presses** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `65bbdedbb`, `976601cdd`, `ba55ba7ab`, `2b4f9f1e7`).**
  A removed model stayed listed, the try-order numbers and the "use for Ask" star changed only after two round trips, and "Install the starter set" showed nothing until answered. Now each shows at the press (and goes back if the save fails); the chip reads "Starting…".
  Owes **CANCEL1118-MODELS-BOX** (no Deck run yet; steps in `workshop:planning/assets/cancel1118-runbook-A.md`).
  **Closed 2026-11-19 (cancel and slow controls round, Deck block, build `bf446f1bc`):** passed on the Deck: the Ask star filled within 190 ms, the two place numbers swapped within 192 ms in the same sample, and the settings file matched; on Remove the row stopped showing as installed 280 ms after the box closed, ring on a visible control. The driver's file says UNCLEAR for Remove only because its sampler never read "Model removed" (Steam draws that message outside the page it sampled). The "Install the starter set" chip was not checked: tests only (`workshop:test-evidence/cancel1118-MODELS-BOX.json`).

## Closed 2026-11-19 (plan 107 sweep K1)

Copied word for word from [roadmap.md](../roadmap.md), with the closing result at the end.

- ★★ `[platform]` **With an external controller, Steam's on-screen keyboard does not appear for Rename chat (nor with Steam + X); it works on the Deck itself** — **VERIFY, first step built 2026-10-22 (plan 97 L10, `1a7491ce`); the rig half passed on the Deck, the maintainer's own controller is the proof. Was OPEN, found 2026-10-18 by the maintainer's hand check (plan 96 check 2).**
  Block A: with the test rig the name field takes the ring when the box opens and Steam's keyboard shows after one A on the field (`workshop:test-evidence/plan97-A-RENAME-RIG.json`), so the rig already passed before the fix; the maintainer's own controller is the proof. The maintainer, 2026-10-22: "I'm just using a controller. Yes pressing A on a text input box should bring up the keyboard."
  Built: when the box opens, Steam is handed the name field through its own node. Not built: the suggested-name button waits for the maintainer.
  Older notes, word for word: [Detail](roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  **Closed 2026-11-19 (plan 107, D144 answer 7): passed by the maintainer's hand.** The maintainer: "yes i was able to rename a chat successfully", then "Yes rename was with an external Bluetooth controller". Row P97-L10-RENAME-KEYBOARD-HAND is closed (moved to [the closed archive](testing-manual-closed-2026.md)). The session read "able to rename" as Steam's keyboard having come up for the name, and told the maintainer so.

## Closed 2026-11-20 (plan 107 sweep K2)

Copied word for word from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md), with the closing result at the end.

- ★ `[QA]` **A test leaves a timer running after it ends and can fail a landing's first test run under load** — **OPEN, found 2026-11-19 (plan 107 landings).**
  The test file `kbDemoteRows.lostFocus.test.tsx` leaves a timer running (the timer is in `handRingOnWhenGone.ts`); under load it failed a landing's first test run, and the landing script's retry passed. Nothing a person using the plugin would notice. The fix is owed; nothing changed yet.
  **Closed 2026-11-20 (plan 107 sweep K2): fixed in `d49e168c0` (lane T9).** The check that waits for a pressed control to be replaced now returns at once when the page is already gone. No Deck check owed; the evidence is the commit.
- ★ `[focus]` **On the Deck the dock's "Show details" line lets Left out to Steam's menu on the first press, though the code holds it for two** — **VERIFY, fixed 2026-11-17 (plan 106 lane F2, `fe846a441`, `197001198`); passed on the Deck except the dock copy's own wording. Was OPEN, found 2026-11-17 (plan 105 block D3b, row P105-LEFT-TO-MENU-01).**
  Two Lefts now hold and the third goes out on the answer's own "Show details" line (the Deck had pressed that line, not the dock's copy), on "Suggest as a tip", on the first suggestion chip and on "Hide details" with the panel open; Right comes back.
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`): PASS** on all of those (`workshop:test-evidence/plan106-P105-LEFT-TO-MENU-01.json`). **Still owed:** the dock copy's own "Show details" wording (the copy shows only once the answer's own line is scrolled out of sight, and it passed in its "Hide details" state only); row **P105-LEFT-TO-MENU-01**.
  **Closed 2026-11-20 (plan 107 sweep K2): the dock copy passed on the Deck's own screen on the second try (plan 107 block A1b, build `ecbfaf7bb`, about 04:55 EST).** Two Lefts stayed on the dock's own "Show details" line, the third reached Steam's side menu, Right brought the ring back to it. The first try (UNCLEAR) could not reach the copy. On the second try the copy under the ring was hidden (opacity 0) when the ring came back to it; that is filed in Bugs. Older answers have no such line, so nothing is left to check there. Evidence `workshop:test-evidence/plan107-P105-LEFT-TO-MENU-01-try2.json`, first try `workshop:test-evidence/plan107-P105-LEFT-TO-MENU-01.json`.
- ★ `[tabs]` **Up from "Open all" lands on the last section's line and skips that section's own controls** — **VERIFY, fixed 2026-11-17 (plan 106 lane F1, `9f8441c42`); passed on the Deck except two switch-off cases. Was OPEN, found 2026-11-17 (plan 105 block D3a, the Deck; the Ollama, Settings and Developer tabs).**
  Up from "Open all" now lands on the last section's last control, not on its line: Clear cache on Settings, AI models on Ollama, Frozen test chips on Developer.
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`): PASS** on all three tabs with "Open sections as you walk" on, and on Developer with it off (`workshop:test-evidence/plan106-P106-OPEN-ALL-UP-01.json`). **Still owed:** Settings and Ollama with the switch off (not run); row **P106-OPEN-ALL-UP-01**.
  **Closed 2026-11-20 (plan 107 sweep K2): the switch-off half passed on the Deck's own screen (2026-11-19, late; plan 107 block A1a, build `ecbfaf7bb`).** With "Open sections as you walk" off: Settings (8 of 8 sections open) and Ollama (5 of 5), Up from "Open all" lands on "Clear cache..." and "AI models"; the ring's top stayed put over about 540 frames on each tab (spread 0 px) and every stop was fully visible. With the three passes of 2026-11-17 the row is complete. Evidence `workshop:test-evidence/plan107-P106-OPEN-ALL-UP-01.json`.
- ★★ `[focus]` **Closing Show details with B and reopening with A can leave the ring on "Hide details" about 91 px above the visible pane** — **VERIFY, fix landed 2026-11-16 (plan 104 lane F1, `0e9b224f1`); PASSED on the external screen only (row P104-DETAILS-REOPEN-01, block D2b); still owed on the Deck's own screen; found 2026-11-10 (plan 103 Deck block D2).**
  Seen with the Session tab showing, 4 of 6 tries across two drivers (plan 103). **Deck 2026-11-15 (row P104-M-REOPEN): not reproduced in 5 of 5 tries.** **Fix landed 2026-11-16 (lane F1):** reopening Show details keeps "Hide details" in the pane. **Deck 2026-11-16 (block D2b, external screen 1500x843, build `d27f3400cb1d`):** 20 tries, the ring on "Hide details" inside the pane every time (Session tab with nothing running 6, This answer 2, with Stardew Valley running 12). The fault was only ever seen on the Deck's own screen, so this is not proof for it: **still owed on the Deck's own screen.** Evidence `workshop:test-evidence/plan104-P104-DETAILS-REOPEN-01.json`; the code reading and older tries: [Detail](../roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
  **Closed 2026-11-20 (plan 107 sweep K2): passed on the Deck's own screen, 20 of 20 (plan 107 block A1b, build `ecbfaf7bb`).** Ten tries with Session showing and ten with This answer showing: after B then A the ring sat on "Hide details" inside the pane (top 60 against pane top 52, above the question box) every time. Evidence `workshop:test-evidence/plan107-P104-DETAILS-REOPEN-01.json`.

## Closed 2026-11-20 (plan 107 sweep K3)

Copied word for word from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md), with the closing result at the end.

- ★ `[chat]` **Pressing the question box's Clear hides the "Was this helpful?" row (no answer is removed)** — **VERIFY, fixed 2026-11-19 (plan 107 lane A2, `83985f0ba`). Was OPEN, found 2026-11-17 on the Deck by plan 105 block D0; narrowed the same night in block D1.**
  Block D1 measured it: the box emptied, no answer and no turn was removed, but the "Was this helpful?" row with Helpful, Not really and Suggest as a tip was gone. Evidence `workshop:test-evidence/plan105-P105-M-CLEAR-BUTTON.json` and `workshop:test-evidence/plan105-P105-M-PAPERCLIP-LEFT.json`.
  Now Clear on the question box keeps that row. Unit-tested only so far; owes row **P107-A2-CLEAR-HELPFUL-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck).
  **Closed 2026-11-20 (plan 107 sweep K3): passed on the Deck's own screen, both tries (plan 107 block C1b, build `07d48537d`, 09:29 to 09:32 EST).** Try 1 (a Hades question) and try 2 (a Hollow Knight question): after A on Clear the box was empty and Helpful, Not really and Suggest as a tip were all still drawn under the answer; the ring moved to the question box. Evidence `workshop:test-evidence/plan107-P107-A2-CLEAR-HELPFUL-01.json`.
- ★ `[reply]` **The agent chip's suggestion text could also end the Pyro answer as its last paragraph** — **VERIFY, fixed 2026-11-20 (plan 107 lane S1, `82287b8dc`; the maintainer's pick, D144). Was a watched sighting, seen once on 2026-11-17 (plan 106 Deck block W1c, row CHIP-BUTTON-06), moved here from the shelved list.**
  The chip's words ("Smoke-test the Ask flow after updating Ollama tags") also appeared as the last paragraph of the Pyro character's answer: on about 3 Pyro answers in 10 the AI was told to end with the one fixed line. Now the line shows on the chip only. **The Heavy character's "bad advice" line shared that instruction, so his answers also stop ending with it while his chip still shows it** (the maintainer was told on 2026-11-20). Unit-tested only so far. Handover `workshop:planning/assets/106-handover-W1c.md`.
  Owes row **P107-S1-PYRO-CHIP-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck): ten Pyro answers, none ending with one of the five chip lines.
  **Closed 2026-11-20 (plan 107 sweep K3): passed on the Deck's own screen (plan 107 block B1, build `07d48537d`, about 10:11 to 10:25 EST).** The Pyro character was picked, six questions asked: none of the six answers ends with one of the five fixed lines; one of six showed a chip ("File an issue with repro steps if something breaks"), with two chip pictures saved. Answers 3, 4 and 6 end with the AI's own sentence telling the player to check out the bonsAI repository, which is not one of the five lines (filed in Bugs). The character was put back to Random and the switch to off. Evidence `workshop:test-evidence/plan107-P107-S1-PYRO-CHIP-01.json`.
- ★ `[KB]` **Left 4 Dead 2: a pouncing question that never says "Hunter" does not lead with the Hunter note** — **VERIFY, fixed 2026-11-20 (plan 107 lane KA, `ec5ba236e`). Was FAILED on the Deck 2026-11-15 (plan 104 block D1, row P104-VERSUS-HUNTER-01 part (a)); found 2026-11-10 (plan 103 lane V3).**
  "Any advice for pouncing well when I am on the infected team" now attaches "Playing as the Hunter" first (before: three general infected-team notes and no Hunter note, evidence `workshop:test-evidence/plan104-P104-VERSUS-HUNTER-01.json`). Measured on this PC: of 1,537 test questions, 1,407 became 1,408 finding their note in the first three; none lost, no other game moved. Part (b) already passed on the Deck. Row `V2-S-L4D2-29` is not part of this fix (see the entry above).
  Owes row **P107-KA-HUNTER-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck), which closes the Deck half of part (a).
  **Closed 2026-11-20 (plan 107 sweep K3): the fix's own question passed on the Deck's own screen (plan 107 block B1, build `07d48537d`, 10:20 to 10:22 EST).** "Any advice for pouncing well when I am on the infected team in Left 4 Dead 2": 3 notes attached, "Playing as the Hunter" first (on the log line and on the chip). A second wording that names the Hunter ("In Left 4 Dead 2, how should a Hunter line up a pounce on a survivor?") attached "Hunter" first and "Playing as the Hunter" second; the entry is about a question that never says "Hunter", so this is outside the fix's rule. Evidence `workshop:test-evidence/plan107-P107-KA-HUNTER-01.json`.
- ★ `[KB]` **A game the library has no notes for got another genre's general card** — **VERIFY, fixed 2026-11-16 (plan 104 lane H1's finding, `f2220b18f`), tests only; not filed until the 2026-11-19 check.**
  A Terraria question was handed "Soulslike basics" and borrowed "Vigor" and "Energy" from it, 3 answers of 3. Now a general card goes only to a game whose genre on file matches the card; Terraria gets none. Owed on the Deck: a question about a game with no notes shows no general card and no borrowed words (no row yet).
  **Closed 2026-11-20 (plan 107 sweep K3): passed on the Deck's own screen, both tries (plan 107 block A2b, build `07d48537d`, 09:41 to 09:43 EST).** Stardew Valley, named only in the question: "No notes for this game" line added, notes block absent, no word from another game (the only general card is Soulslike). Two differently worded questions. Evidence `workshop:test-evidence/plan107-P107-NO-NOTES-CARD-01.json`.

## Closed 2026-11-20 (plan 107 sweep K4)

- ★ `[KB]` **After the library is removed, the green "Library ready." line stayed under the buttons** — **VERIFY, fixed 2026-11-20 (plan 107 lane D3, `1eddf9a85`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block C1b, row P107-D2-LIBRARY-REMOVE-01, build `07d48537d`).**
  After Remove the section read "Not installed" with the old "Library ready." line still beside it. The line now shows only while the library is installed. The new test drew the stale line before the fix. Unit-tested only so far; the Deck saw the fault, not the fix. Evidence for the sighting `workshop:test-evidence/plan107-P107-D2-LIBRARY-REMOVE-01.json`.
  Owes the removal half of row **P107-D2-LIBRARY-REMOVE-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck): remove the library, read that the line is gone, install again.
  **Closed 2026-11-20 (plan 107 sweep K4): passed on the Deck's own screen, both halves (plan 107 block B3, build `794f77093`).** After a removal the section read "Not installed" with the Download button and "Library ready." was not drawn (0 matches); after the new download it was drawn once with one tick (library 2026.11.10, 38 games). The line was not drawn before the removal either, so the first read shows it staying away, not going away. Evidence `workshop:test-evidence/plan107-P107-D3-LIBRARY-LINE-01.json`.

## Closed 2026-11-20 (plan 107 sweep K5)

- ★ `[ui]` **The job card's small "From ..." line named three sites as if they were all of them** — **DONE 2026-11-20: found and fixed the same afternoon, seen fixed on the Deck.** Found on the Deck during the one real Ollama update (plan 107 block C2a, build `606388d72`, row P107-O1-UPDATE-CARD-01): the card's line read "From ollama.com, github.com and ollama.ai", which looked like a full list and left out githubusercontent.com and cloudflarestorage.com.
  Fixed by lane O2 (`2369ed392`): the line now reads "From ollama.com, github.com and 3 more". Seen on the Deck's own screen on build `e7478cc84df3` (plan 107 block C2c, row P107-O2-CARD-SITES-01, PASS). The box and the line under the buttons still name every site. **For the maintainer, not a bug:** should the card have room to name every site? It needs a drawing first. Evidence `workshop:test-evidence/plan107-P107-O1-UPDATE-CARD-01.json`, `workshop:test-evidence/plan107-P107-O2-CARD-SITES-01.json`.
- ★ `[ollama]` `[ui]` **The update card shows no progress while the 1.5 GB engine downloads** — **VERIFY, fixed 2026-11-20 (plan 107 lane O1, six commits `d111cebb6` to `02f689114`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`).**
  The card now counts megabytes while the program file downloads. The same lane: Setup asks the AI twice before a Stop decides it was not running; the download box, the first-time checklist and the line under the Install and Update buttons name the file site `githubusercontent.com` that GitHub hands Ollama's download to. The security reviewer's three findings were fixed before landing. Unit-tested only so far. Evidence for the old sighting `workshop:test-evidence/cancel1118-UPDATE-CARD-owner-note.json`.
  Owes row **P107-O1-UPDATE-CARD-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; needs the maintainer's yes to one real Ollama update).
  **Closed 2026-11-20 (plan 107 sweep K5): passed on the Deck's own screen (plan 107 block C2a, build `606388d72`, and block C2c, build `2369ed392`).** One real Ollama update: the card's megabytes rose over 20 readings (36 to 1513 of 1545 MB), the spare file grew from 174 MB to 1.5 GB, the box and the line under the buttons named all five sites, the log named release-assets.githubusercontent.com, and the AI answered after. The card's own small line first read "From ollama.com, github.com and ollama.ai"; the driver wrote FAIL on that one point and lane O2 fixed it (entry above). The stages "Restarting" and "Finishing" and the words "Update finished" were not caught by the half-second recorder: not a fail. Evidence `workshop:test-evidence/plan107-P107-O1-UPDATE-CARD-01.json`, `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01-update.json`, `workshop:test-evidence/plan107-P107-O2-CARD-SITES-01.json`.
- ★★ `[voice]` **Cancel on the voice engine build took about ten seconds** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `3a4eb1086`, `789f3a86c`, `d841ad665`, `a0aff328c`, `fedf1b28b`).**
  The build's container was removed with a ten-second polite wait. Measured over SSH by the session, 2026-11-18/19 (podman 6.0.2): 10.2 s to remove a running test container, 0.14 s with the no-wait option the fix adds. The test reads, the "does the engine start" checks and the speech model's second-choice download now also hear a Cancel within about a second.
  Owes **CANCEL1118-VOICE-CANCEL, by hand** (the voice engine removed first): Cancel while the card says "Building the voice engine"; it ends with "Install cancelled." within about 2 s, no build container or spare folder left. No Deck run yet.
  **Closed 2026-11-20 (plan 107 sweep K5): passed on the Deck's own screen (plan 107 block C2b, build `606388d72`).** "Install cancelled." came 669 ms after the press and the card was gone; the ring was on "Install voice engine"; no build container and no spare folder was left. Evidence `workshop:test-evidence/plan107-CANCEL1118-VOICE-CANCEL.json`.
- ★★ `[voice]` **The voice engine build could leave you with no working engine: first set of safety gaps** — **VERIFY, fixed 2026-11-20 (plan 107 lane V1, eight commits `56dbc037a` to `244f4b211`). Was OPEN, filed 2026-11-17 (plan 106's security reading, gaps 1, 3 and 4).**
  The old engine is put back when a new build fails its test, a step fails or the person cancels; the decode test runs before the old engine is let go; a server-only build refuses files bonsAI did not record; the unsigned-package guard also catches tabs, other spellings of 1, "with", "enable" and the downgrade switch. The security reviewer's four findings were fixed before landing. Unit-tested only so far.
  Owes row **P107-V1-VOICE-BUILD-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; one real build after the engine is removed, ending with a working microphone and a checked record). The gaps still open stay in Bugs.
  **Closed 2026-11-20 (plan 107 sweep K5): passed on the Deck's own screen (plan 107 block C2b, build `606388d72`).** One real build took about 91 seconds; the record read ok; the speech model's size (147964211 bytes) and sha256 equal the pinned values; no spare folders, no build container; the microphone recorded and stopped. The "Finishing voice input" label was too brief to catch: not a fail. Evidence `workshop:test-evidence/plan107-P107-V1-VOICE-BUILD-01.json`.
- ★★ `[voice]` **The voice engine build's second safety set: one lock, a deleted record, the program's place, a crash's leftovers** — **VERIFY, fixed 2026-11-20 (plan 107 lane V2, eleven commits `8358c6115` to `db9ed4d1c`). Was OPEN, filed 2026-11-17 (plan 106's security reading) and 2026-11-20 (lane V1's report).**
  One lock now guards everything that changes the engine's files or their record; a deleted record reads "changed", not "trusted once"; only a program inside the engine folder runs; a "trusted once" record cannot pass the server-only build's check; an old engine left aside by a crash is put back, not swept away after two hours; a failed put-back is said in plain words; a second Install after a failed model download no longer builds the engine again. The security read said land as is; two small fixes were taken. With lane V1 this closes gaps 1, 2, 3, 4, 7 and 8 of the security leftovers; gap 6 is left (Bugs). Unit-tested only so far.
  Owes row **P107-V2-VOICE-RECORD-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; shares its build with P107-V1-VOICE-BUILD-01).
  **Closed 2026-11-20 (plan 107 sweep K5): passed on the Deck's own screen (plan 107 block C2b, build `606388d72`).** Voice input right after the build recorded and stopped ("recording started", then "recording stopped, transcript 0 characters"), with no "changed" words and no refusal. Evidence `workshop:test-evidence/plan107-P107-V2-VOICE-RECORD-01.json`.

## Closed 2026-11-20 (plan 107 sweep K6)

- ★ `[voice]` **The speech model's progress line stayed at "0 of 148 MB" for the whole download** — **DONE 2026-11-20: fixed and seen fixed on the Deck's own screen. Was OPEN, found 2026-11-20 on the Deck (plan 107 block C2c, row P107-VOICE-MODEL-STOP-01, build `2369ed392`).**
  During a Reinstall the card read "0 of 148 MB" for the whole 3.6 seconds of the speech model's download; the model then installed correctly. Seen once, on a fast connection. The row's timed stop never fired, so its cancel half stayed owed. Evidence for the sighting `workshop:test-evidence/plan107-P107-VOICE-MODEL-STOP-01.json`.
  Fixed by lane SM (`350db9c5c`, 2026-11-20): the Deck fetches the speech model with curl, which says nothing while it works, so the status held 0 percent for the whole download (on a slow connection that 0 would have sat for minutes). A watcher now reads the half file's size a few times a second and turns it into a percent of the file's pinned size, and the card follows. What is downloaded, from where and how it is checked did not change.
  **Closed 2026-11-20 (plan 107 sweep K6): seen fixed on the Deck's own screen, on the second try (plan 107 block W2b, row P107-SM-SPEECH-PROGRESS-01).** During a Reinstall voice engine the card line read "Downloading the base.en speech model" with 0 of 148 MB, then 41, then 108 of 148 MB; afterwards the model was 147964211 bytes with sha256 equal to the pinned value, no .part file, no build container. The first try, during the first-time setup, was "not caught": that card never names the speech models (filed for the maintainer in Bugs). Evidence `workshop:test-evidence/plan107-P107-SM-SPEECH-PROGRESS-01-try2.json`, `workshop:test-evidence/plan107-P107-SM-SPEECH-PROGRESS-01.json`.

## Closed 2026-11-20 (plan 107 sweep K7)

- ★ `[voice]` **After a stopped Reinstall, the voice section said "Engine: whisper-cli not installed" although the engine was whole** — **VERIFY, fixed 2026-11-20 (plan 107 lane VE, `b7711f8e3`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block W2b, row P107-VOICE-MODEL-STOP-01, second try, build `e7478cc84df3`).**
  A Reinstall was stopped during the speech model's download. Every engine file was on the Deck, recorded and passing its check, yet the section read "Engine: whisper-cli not installed" and "Model: base.en not downloaded", with the button "Install voice engine". An engine bonsAI built and recorded now counts as there while the model is missing; the model line still says "not downloaded". The security read found nothing and said land as is. Unit-tested only so far. Evidence for the sighting `workshop:test-evidence/plan107-P107-VOICE-MODEL-STOP-01-try2.json`.
  Owes row **P107-VE-ENGINE-LINE-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck): stop a Reinstall during the speech model's download and read the section.
  **Closed 2026-11-20 (plan 107 sweep K7): seen fixed on the Deck (plan 107 block S3, the OUTSIDE screen live, build `34dfb8d91fac`).** A Reinstall stopped at 83 of 148 MB left the section reading "Engine: whisper-cli ready" and "Model: base.en not downloaded" with the button "Install voice engine" and the line "Install cancelled. Press Install voice engine to start again."; Install then fetched only the model, and the model matched its pinned size and checksum. Evidence `workshop:test-evidence/plan107-P107-VE-ENGINE-LINE-01.json`.

## Moved from roadmap.md 2026-12-02 (plan 109 sweep 3, closed by Deck passes)

Two entries closed by a pass on the Deck in plan 109 (blocks C and K). Each is kept word for word, with a closing note.

- ★ `[ui]` **The download card's one line of site names is cut off with "…"** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The line above the site names now reads "Keep the Deck awake and online until done.", short enough to fit, and the site names were seen whole on the Deck. The new words were read on the Deck, but the clipping and the card's height were not measured. Owes row **P107-C1-CARD-LINE-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#the-download-cards-one-line-of-site-names-is-cut-off-with-).
  **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block C, step 16a, build `486da7a695e2`, the Deck's own screen).** The line reads whole, is not cut (235 of 235 samples) and the card stays 110 points on every sample; it shows only for the first ~1.4 s and the last ~1.5 s of a pull. Evidence `workshop:test-evidence/plan109-P107-C1-CARD-LINE-01.json`.
- ★ `[KB]` **Left 4 Dead 2: three test questions lost their note** — **VERIFY, fixed 2026-12-01 (plan 109 lane KN1, `7d8ffd46a`; the maintainer's yes, D146 answer 9). Was OPEN, found 2026-11-10 (plan 103 lane V3); the Speed, Tank and Hunter mix-ups passed on the Deck earlier.**
  The notes now use the words players type: "counter" the Boomer and Smoker "combo" (row `V2-S-L4D2-29`), "the bottle with the rag" (`V2-P103-L4D2-13`), "pipebomb" as one word (`V2-P103-L4D2-16`). Measured on this PC (library rebuilt, 1,829 asks): the three notes moved from places 6, 4 and 6 to 1, 3 and 1; 11 asks gained a right note and none lost one. A test pins all three. Rows `V2-PARA-S03` and `V2-BLINDT-19` stay Accepted. Owes row **P109-K-LIBRARY-BUILD-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck, block K). Older notes: [Detail](../roadmap-kb-details.md#plan-109-sweep-k1-notes-moved-from-the-knowledge-base-roadmap-2026-12-01)
  **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block K, build `486da7a695e2`, with the session's library 2026.12.02, the game up).** `V2-S-L4D2-29`: "Answering combined special attacks in versus" came first; `V2-P103-L4D2-13`: "Molotov cocktail" came third; `V2-P103-L4D2-16`: "Pipe bomb" came first. No "No close match" on any. Evidence `workshop:test-evidence/plan109-P109-KN1-V2-S-L4D2-29.json`, `workshop:test-evidence/plan109-P109-KN1-V2-P103-L4D2-13.json`, `workshop:test-evidence/plan109-P109-KN1-V2-P103-L4D2-16.json`, `workshop:test-evidence/plan109-P109-K2-TABLE.json`. The library with these notes is not published.

## Moved from roadmap.md 2026-12-02 (plan 109 sweep 4, closed by Deck passes)

Twelve entries closed by passes on the Deck in plan 109's blocks D1 and D2. Each is kept word for word, with a closing note.

- ★ `[chat]` `[QA]` **The answer sections and the question row on the Main tab take the D-pad ring but give no name the rig can read** — **VERIFY, fixed 2026-12-01 (plan 109 lane NM1, both halves: `27b336608`, `b71a91352`, `07112c475`); was OPEN, found 2026-11-24 (plan 108e round 2).**
  Each answer section that takes the ring now carries a plain name, "Answer, part N", and the question row is named "Your question", so a long question no longer shows as an unnamed stop; the tall nameless box is off the night list. The Deck reading before the fix found the question row (224 by 57) and four answer sections unnamed, and no 29-point stop (`workshop:test-evidence/plan109-M-NAMES-2.json`). Proven by tests only. Owes row **P109-NM1-STOP-NAMES-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck): the Main tab's sweep names every stop. Older sweeps of the same tab: `workshop:test-evidence/overnight-2026-11-23-192106-main-sweep.json` `workshop:test-evidence/overnight-2026-11-23-200611-main-sweep.json`.
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D1, build `e002afce1`, the Deck's own screen).** The Main tab's sweep read 26 stops and none was unnamed: the four answer parts read "Answer, part 1" to "Answer, part 4", the question row reads "Your question", and no name holds a word of the answer or the question. Evidence `workshop:test-evidence/plan109-P109-NM1-STOP-NAMES-01.json`.
- ★ `[chat]` `[QA]` **The chats menu did not list a chat placed by script after the plugin loaded, until + was pressed** — **VERIFY, fixed 2026-12-01 (plan 109 lane CH1, `ef16c907b`); was OPEN, found 2026-11-20 on the Deck (plan 107 blocks B2 and B3).**
  Opening the chats menu now re-reads the saved chats, so a chat placed or removed behind the plugin's back shows without a reload. Proven by tests only. Owes row **P109-CH1-CHAT-LIST-01** (Deck).
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D1, build `e002afce1`, the Deck's own screen).** A chat placed behind the plugin's back was the first row the next time the menu opened, with no reload, and the count followed it (7 to 8) and, after it was removed, came back (7) the next time the menu opened. Evidence `workshop:test-evidence/plan109-P109-CH1-CHAT-LIST-01.json`.
- ★ `[chat]` **The chat counter read "chat 2 of 6" for a while after a placed chat was removed** — **VERIFY, fixed 2026-12-01 (plan 109 lane CH1, `846c2134f`, `3536ae415`); was OPEN, found 2026-11-20 on the Deck (plan 107).**
  A chat with no question in it is never counted in "chat N of M" (the maintainer's pick, board 8 tab 3, A), and a chat whose first answer has just finished keeps its place in the count. Proven by tests only. Owes row **P109-CH1-CHAT-LIST-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck): a new empty chat is not counted; after a placed chat is removed the counter is right the next time the menu opens. [Long notes](../roadmap-details-2.md#the-chat-counter-read-chat-2-of-6-for-a-while-after-a-placed-chat-was-removed)
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D1, build `e002afce1`).** A new empty chat read "New chat, not saved yet" and was not counted (7 before and after); a first answer that finished kept its place in the count (8 the whole time, no dip). Evidence `workshop:test-evidence/plan109-P109-CH1-CHAT-LIST-01.json`. Also seen in that run, not looked into: the menu lists one more chat than the counter counts (8 rows against 7 without the placed chat, 9 against 8 with it).
- ★ `[reply]` **Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository** — **VERIFY, fixed 2026-12-01 (plan 109 lane PY1, `ec20380e8`; the maintainer's pick, D146 answer 7); was OPEN, found 2026-11-20 on the Deck (plan 107).**
  Pyro's character text no longer tells the player to plug the bonsAI repository; the nudge stays on the suggestion chip only. One unit test added. Owes row **P109-PY1-PYRO-REPO-01** in [testing-plan-109.md](../testing-plan-109.md): ten Pyro answers on this PC's copy of the AI, then two on the Deck, none naming the repository. [Long notes](../roadmap-details-2.md#three-of-six-pyro-answers-ended-with-the-ais-own-sentence-telling-the-player-to-check-out-the-bonsai-repository)
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D1, build `e002afce1`, the Deck's own screen).** Two Pyro answers (one of 157 words, one longer than 20 words); neither holds "repositor", "github", "contribut", "open-source" or "bonsai". The ten answers on this PC's copy of the AI ran earlier (the plan's run log, section 16: 10 of 10 named no repository, with an older helper and a short stand-in prompt). Evidence `workshop:test-evidence/plan109-P109-PY1-PYRO-REPO-01.json`.
- ★ `[ask]` `[voice]` **When an answer ends, the Stop button turns into the voice button in the same place, so a press meant for Stop that lands just after starts a recording** — **VERIFY, found and fixed 2026-12-01 (plan 109 lane NB1, `c3386c614`, `c2608ec70`); found on the Deck in block A2.**
  In round a2 the answer finished between seeing Stop and pressing A; the press started a recording nobody asked for (evidence `workshop:test-evidence/plan109-P107-FL-STOPPED-DOWN-01.json`, round a2). For 600 ms after the switch a press now does what Stop would do (the ring goes to the question box) and starts nothing; a later press records as before. Proven by tests only. Owes row **P109-NB1-STOP-MIC-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck): press A within half a second of the answer ending, no recording and the ring on the question box; a second later the mic works.
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck, both halves (block D1, build `e002afce1`).** A press 180 ms after the answer ended started no recording (the label never read "Stop voice input") and the ring was on the question box; a press 1,108 ms after started a recording, stopped at once (transcript 0 characters). Evidence `workshop:test-evidence/plan109-P109-NB1-LATE-STOP-01.json`.
- ★★ `[reply]` **The ending cover leaves the follow-up choice outside the cover** — **VERIFY, fixed 2026-12-01 (plan 109 lane G5, `7d0d8fa03`; the maintainer's pick, board 8 tab 5, A); was OPEN, found 2026-11-20 on the Deck (plan 107 block A2, row P106-ENDING-COVER-01).**
  On a covered ending answer, the follow-up choice ("What is your current focus ...?" with two buttons) now waits until the cover is opened, and its D-pad stops come and go with the cover. Proven by tests only. Owes row **P109-G5-ENDING-CHOICE-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck). Seen before the fix: `workshop:test-evidence/plan107-P106-ENDING-COVER-01.json`.
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D1, build `e002afce1`, the Deck's own screen).** The shut cover stood alone with no follow-up words; Up from it landed on Retry; A opened it and the follow-up question and its two buttons appeared under the answer; Down from "tap to hide" reached button A then button B, both inside the panel; B on "tap to hide" closed the cover and the choice went. One unclear walk point, now a separate fix (lane G5b, in Verify): once the ring left "tap to hide" going Down, Up from the buttons landed on "Answer, part 1", and B from a choice button went to the tab bar and left the cover open. Evidence `workshop:test-evidence/plan109-P109-G5-COVER-01.json`.
- ★ `[ui]` **The notes sheet lists every note, not only the ones the answer read** — **VERIFY, fixed 2026-12-01 (plan 109 lane G4, `a169a5ab7`; the maintainer's pick, board 8 tab 4, B); was OPEN, found 2026-11-20 on the Deck (plan 107 block A2b).**
  Opened from "Read N of your notes", the sheet now lists only the notes the answer read, then a "Show all notes" row; every note can still be switched off or removed. Proven by tests only. Owes row **P109-G4-NOTES-SHEET-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck).
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck, all five lines (block D1, build `e002afce1`; the sheet is in the Big Picture window).** Opened from the notes line, the sheet listed one note, then "Show all notes", then Close, with the ring on the first note's switch; Down and Up walked those two and every box stayed inside the sheet; "Show all notes" added the second note and went away; B closed the sheet; a switch read Off then On after two presses, both Remove buttons named their notes and both test notes were removed (file count back to 0). The switch's timing was not measured. Evidence `workshop:test-evidence/plan109-P109-G4-NOTES-SHEET-01.json`.
- ★ `[focus]` `[ollama]` **In the AI models box, every model row that holds the ring is only 67 percent visible** — **VERIFY, fixed 2026-12-01 (plan 109 lane PB, `4af884764`, `f6458248e`); was OPEN, found 2026-11-20 on the Deck (plan 107 block B3).**
  Deck reading 2026-12-01 (a measurement): a third of every row sat behind the legend and about half was cut by the list's own window, 31 of 31 rows (`workshop:test-evidence/plan109-M-PULL.json`). The list now has room for a whole row, and **the colour key now shows only at the end of the list** (moved to give the rows room). **The maintainer's OK on that move is owed** (to be drawn on a board). Proven by tests only. Owes row **P109-PB-MODELS-BOX-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck): every row that holds the ring is fully in view, to the end of the list.
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck, all six lines (block D2, build `972c807ec`; the box is in the Big Picture window).** The settled list is 69.2 points high (at least 66 asked) with a row of 34.7; 31 of 31 model rows were fully in view (earlier about half cut); the colour key sat inside the list at its end; Steam's keyboard never opened; with the typed-name row open the list was 67.2 high and its first row whole. For the first few seconds after opening, while "Checking which models can answer..." shows, the list is 52.7 high. One look finding, the header row showing the rows under it, is lane PB2 (in Verify). **Still owed: the maintainer's OK on the colour key moving to the end of the list.** Evidence `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`.
- ★ `[focus]` `[ollama]` **In the typed-name row, Up or Down out of the field and back lands on the close button** — **VERIFY, fixed 2026-12-01 (plan 109 lane PB, `419725987`); was OPEN, found 2026-11-20 on the Deck (plan 107 block C1b).**
  Up or Down out of the field and back now lands on the field itself. Deck reading 2026-12-01 (a measurement, not a pass): the ring on the field did not open Steam's keyboard (`workshop:test-evidence/plan109-M-PULL-2.json`). Proven by tests only. Owes row **P109-PB-MODELS-BOX-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck).
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D2, build `972c807ec`).** Up then Down, and Down then Up, from the name field both ended on the field, not on the close x; the field is reached from the chip above or from "Try order" below, not from the close x; Steam's keyboard did not open. Evidence `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`.
- ★ `[focus]` **Three small gaps left from the stopped-answer fix** — **VERIFY, fixed 2026-12-01 (plan 109 lane FA: `3fa45d23a`, `eb55ee795`, `2f5797f3c`); was OPEN, filed 2026-11-20 (plan 107).**
  Up from the chips now comes into a stopped answer instead of jumping to Retry; Down from the Copy icon goes the answer's own way down when nothing is under it; and Left from Copy under a warning goes back to "Ask anyway". Proven by tests only. Owes row **P109-FA-STOPPED-GAPS-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck). The Deck reading before the fix: `workshop:test-evidence/plan109-M-GAPS.json`. [Long notes](../roadmap-details-2.md#three-small-gaps-left-from-the-stopped-answer-fix).
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck, all four lines (block D2, build `972c807ec`; third time this was on the list).** Up from the chips landed on "Answer, part 2" twice (two chips), never on Retry; Down from Copy reached a chip in one press, twice; Left from Copy under the warning landed on "Ask anyway" and Right came back to Copy ("Ask anyway" was not pressed). Only one stopped answer was used, so a second, differently worded one was not made. Evidence `workshop:test-evidence/plan109-P109-FA-STOPPED-GAPS-01.json`.
- ★ `[focus]` **The dock's own "Show details" copy can hold the ring while it is hidden** — **VERIFY, fixed 2026-12-01 (plan 109 lane FA: `32cbaff7a`, `d284220da`); was OPEN, found 2026-11-20 on the Deck (plan 107 block A1b).**
  The ring is now never left on the dock's copy of Show details while that copy is hidden; the guard waits until the copy has really lost its shown mark. In plan 109's reading the copy never held the ring (`workshop:test-evidence/plan109-M-GAPS.json`). Proven by tests only. Owes row **P109-FA-STOPPED-GAPS-01**. Seen before the fix (plan 107): after Right brought the ring back to the copy it read opacity 0 and hidden while the ring sat on it; evidence `workshop:test-evidence/plan107-P105-LEFT-TO-MENU-01-try2.json`.
  **Closed 2026-12-02 (plan 109 sweep 4): passed on the Deck (block D2, build `972c807ec`).** The hidden copy (hidden, opacity 0) was never the ring in any landing read. Right after Stop, the ring did land on the dock's "Show details" line, but that one was drawn. Evidence `workshop:test-evidence/plan109-P109-FA-STOPPED-GAPS-01.json`.
- ★ `[focus]` **With "Open sections as you walk" on, a held row can lose its put-back, so that tab draws no page slides until the next held landing is put back** — **VERIFY, fixed 2026-12-01 (plan 109 lane AF1, `035f71250`); was OPEN, filed 2026-11-27 (plan 108a's second opinion).**
  A held row is now always let go, so page turns on that tab keep sliding. A test walks the real Ollama tab to a held landing and fails without the fix. Owes row **P109-AF1-HELD-PUTBACK-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck): rows P108A-GLIDE-04 and P108A-GLIDE-01 still pass.
  **Closed 2026-12-02 (plan 109 sweep 4): passed with notes on the Deck (block D2, build `972c807ec`).** Both times the first ordinary page turn after a held landing slid over several frames (137 ms and 177 ms) and the page ended in the same place at 1 s and 2 s. Notes: the first slide was a 59-point jump then a 5-point tail, not the full slide; the press right after a held landing (a 396-point put-back) is drawn on one frame; the second turn was an Up turn, not a Down turn. The earlier smoother-scrolling rows were re-run the same night: see that entry in Verify. Evidence `workshop:test-evidence/plan109-P109-AF1-HELD-PUTBACK-01.json`.

## Moved from roadmap.md 2026-12-02 (plan 109 sweep 5, closed by Deck passes and on tests only)

Ten entries closed in plan 109's blocks D2, W and P2: some by a pass on the Deck, some on tests only by the maintainer's word of 2026-12-01. Each is kept word for word, with a closing note.

- ★ `[ui]` **In the AI models box, the list's column-header row showed the rows under it** — **VERIFY, found and fixed 2026-12-02 (plan 109 lane PB2, `063dbbe27`); found on the Deck in block D2 (row P109-PB-MODELS-BOX-01).**
  The header row ("Pull model", "Size", "Good for" and so on) stayed in place as the list scrolled, but the faint section heading and a pill showed through it and over its words (the last and middle pictures of `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). Now the strip is plain and solid. **Deck reading 2026-12-02 (build `063dbbe27`):** nothing through the strip in the pictures at open, row 4, the middle and the end, and the ringed row whole at the middle and the end; two earlier landings read 99 percent (the row's bottom 0.5 point past the list's), whole in the picture (`workshop:test-evidence/plan109-P109-PB2-HEADER-STRIP-01.json`). Owes row **P109-PB2-HEADER-STRIP-01** in [testing-plan-109.md](../testing-plan-109.md); it is not closed here yet.
  **Closed 2026-12-02 (plan 109 sweep 5): passed on the Deck (block D2, build `063dbbe27`, the Deck's own screen).** The strip is plain and opaque with nothing through it in the pictures at open, row 4, the middle and the end; the ringed row was whole (100 percent) in the middle and at the end. Evidence `workshop:test-evidence/plan109-P109-PB2-HEADER-STRIP-01.json`.
- ★ `[ui]` `[first-run]` **After the first-time setup's OK, Quick Access stays on the tab it was on** — **VERIFY, fixed 2026-12-01 (plan 109 lane G8-b: `67f1ed7e5`, `31578dc6d`; the maintainer's pick, board 8 tab 8, A); one of the "five small things" (found 2026-11-20, plan 107).**
  After OK the panel now jumps to the Main tab, where the setup card is, with the ring on the question box; a B pressed during OK's save leaves no jump waiting. Proven by tests only. Owes row **P109-G8B-AFTER-OK-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck, wipe block W).
  **Closed 2026-12-02 (plan 109 sweep 5): passed on the Deck for what it could show; the jump is closed on tests only (block W part W2, build `063dbbe27`).** Main showed, the card was in view (56 to 244 of 454) and the ring was on the question box (380 to 424). Quick Access was closed under the popup when OK was pressed, so the jump from an open Settings tab was not seen; the auditor's reason is in [testing-plan-109.md](../testing-plan-109.md#closed-on-tests-only). Evidence `workshop:test-evidence/plan109-P109-G8B-AFTER-OK-01.json`.
- ★ `[ui]` `[first-run]` **First-time setup: the setup card's speech and voice steps, and the 102-word box before the first downloads** — **VERIFY, fixed 2026-12-01 (plan 109 lanes G8-c `11f516f4f`, `57d4bcf26` and G8-d `35899f9ea`; the maintainer's picks, board 8 tab 8, A).**
  While the speech models download and the voice engine builds, the card reads "Downloading the speech models…" and "Building the voice engine…", and keeps "Pull 0/2" until the AI models are done. The box before the first downloads went from 102 words to 83; every size and site is still named; the security reviewer's read before landing found nothing. Proven by tests only. Owes rows **P109-G8C-CARD-LINES-01** and **P109-G8D-SHORT-BOX-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck, wipe block W).
  **Closed 2026-12-02 (plan 109 sweep 5): passed on the Deck (block W parts W1b and W2, build `063dbbe27`, the Deck's own screen).** The card showed both lines with their times (04:40:14 and 04:40:20 on the Deck clock) and no "Pull 0/2"; the box is 83 words (it was 102), nothing scrolls, every site line is there, Cancel installs nothing. The downloads-on form could not run. Evidence `workshop:test-evidence/plan109-P109-G8C-CARD-LINES-01.json`, `workshop:test-evidence/plan109-P109-G8D-SHORT-BOX-01.json`.
- ★ `[KB]` `[voice]` **Two small gaps left from the security read of Cancel while connecting** — **VERIFY, fixed 2026-12-01 (plan 109 lane SC1, `f299d3646`, `eabb71e40`); was OPEN, filed 2026-11-19 (plan 107 lane D1's security read).**
  (1) At the file download step, at most four connections can be left waiting after Cancel; a fifth download is refused with "Still closing earlier connections. Try again in a minute." The library lookup's waits are limited by time (60 s), not by number. (2) A cancelled library lookup makes no further certificate retry and does not ask the second site. Proven by stalled-server tests; the security reviewer's read before landing found nothing (the cap of four is sound, the count is safe across threads, no new hosts).
  **Deck 2026-12-01 (plan 109 block C): not produced; tests carry it.** With the sites blocked, downloads stopped at the lookup step, which the cap does not guard, so the fifth try started a card instead of being refused (the evidence file's own verdict line reads FAIL; the auditor's read is "not produced") (`workshop:test-evidence/plan109-P109-SC1-CANCEL-GAPS-01.json`). Owes row **P109-SC1-CANCEL-GAPS-01** in [testing-plan-109.md](../testing-plan-109.md): the cap on the file download step.
  **Closed 2026-12-02 (plan 109 sweep 5): closed on tests only, by the maintainer's word of 2026-12-01.** The auditor's reason: "four real cancelled downloads against a connection that never answers: the fifth is refused with the exact words and starts no connection; the speech model's download has the same test". The Deck did not produce the cap (blocking the sites stopped downloads at the lookup step). Evidence `workshop:test-evidence/plan109-P109-SC1-CANCEL-GAPS-01.json`.
- ★ `[ui]` **Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the button reads "Clearing…"; on the Deck 2026-11-20 it showed and the first-time popup opened after the wipe. **Still owed: that it shows from the press**, row **CANCEL1118-CLEAR-ALL**, by hand. [Long notes](../roadmap-details-2.md#clear-all-data-looked-frozen-while-it-wiped-the-box-stayed-up-for-minutes-with-nothing-changing).
  **Closed 2026-12-02 (plan 109 sweep 5): the wipe worked twice on the Deck (block W, build `063dbbe27`); "from the press" is closed on tests only, by the maintainer's word of 2026-12-01.** "Clearing..." showed and stayed until the box closed; the popup opened after it. The "Plugin data cleared" message did not show (new bug); the scripted click on the button is ignored on the Deck while a pad A works, a finger tap is unproven. Evidence `workshop:test-evidence/plan109-CANCEL1118-CLEAR-ALL.json`, `workshop:test-evidence/plan109-CANCEL1118-CLEAR-ALL-second.json`.
- ★ `[KB]` `[voice]` **A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Cancel while connecting now ends within a second, for the knowledge library and the speech model's second-choice download. Partly proven by tests only; on 2026-11-20 the Deck could not run it (the library installs in about 1.5 s). **Deck 2026-12-01 (plan 109 block C, step 20a, with the network script):** the end passed (words, ring back on the button, no half file); the one-second timing is UNCLEAR (`workshop:test-evidence/plan109-P107-D1-CANCEL-CONNECT-01.json`). Two optional follow-ups are in Bugs. Owes row **P107-D1-CANCEL-CONNECT-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#a-cancel-pressed-while-a-download-is-still-connecting-to-its-site-waits-for-the-connection-up-to-two-minutes-on-a-dead-network).
  **Closed 2026-12-02 (plan 109 sweep 5): the end passed on the Deck 2026-12-01; the one-second timing is closed on tests only, by the maintainer's word of 2026-12-01.** The auditor's reason: "back-end tests hold a silent site, a stuck handshake and a stuck lookup, each ends in under a second; the screen leaves Stopping within 400 ms". Evidence `workshop:test-evidence/plan109-P107-D1-CANCEL-CONNECT-01.json`.
- ★★ `[KB]` **Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the lookup is dropped at once and a stalled read is woken. Still open: the wait while a connection is still being opened (see Bugs). On 2026-11-20 the Deck could not run it (the library downloads too fast). **On 2026-12-01 (plan 109 block C, step 19) the part-way Cancel PASSED** (words, ring back on the button, card gone in about 1 s) and the Cancel in the lookup step COULD NOT RUN (`workshop:test-evidence/plan109-CANCEL1118-LIB-CANCEL.json`). Still owes the lookup half of **CANCEL1118-LIB-CANCEL**, by hand. [Long notes](../roadmap-details-2.md#cancel-on-the-knowledge-library-download-waited-on-the-network-up-to-two-minutes-when-stalled-and-for-the-whole-looking-up-the-newest-library-step).
  **Closed 2026-12-02 (plan 109 sweep 5): the part-way Cancel passed on the Deck 2026-12-01; the lookup-step half is closed on tests only, by the maintainer's word of 2026-12-01.** The auditor's reason: "back-end tests hold a silent site, a stuck handshake and a stuck lookup, each ends in under a second; the screen leaves Stopping within 400 ms". Evidence `workshop:test-evidence/plan109-CANCEL1118-LIB-CANCEL.json`.
- ★ `[chat]` **The "summed itself up before this answer" row sits under its answer** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The row now sits right above the answer it speaks of, and the D-pad stops on it going Down and Up. Unit-tested only: on 2026-11-20 the Deck could not run it, because it needs a real long chat (the maintainer's). It could not run again on 2026-12-01 (plan 109 block B1): the chat never summed itself up (`workshop:test-evidence/plan109-P107-T1-SUMMARY-ROW-01.json`). Owes row **P107-T1-SUMMARY-ROW-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#the-summed-itself-up-before-this-answer-row-sits-under-its-answer).
  **Closed 2026-12-02 (plan 109 sweep 5): closed on tests only, by the maintainer's word of 2026-12-01.** The auditor's reason: "the test draws the real chat with the row on five kinds of answer and walks it both ways under Steam's three scroll rules". The Deck could not run it (the chat never summed itself up). Evidence `workshop:test-evidence/plan109-P107-T1-SUMMARY-ROW-01.json`.
- ★ `[ollama]` `[ui]` **The first-time setup card's small print left out `githubusercontent.com`** — **VERIFY, fixed 2026-11-20 (plan 107).**
  The card now takes its list of sites from the first-time popup, so the two name the same sites. Unit-tested only. Owes row **P107-O3-SETUP-CARD-SITES-01** in [the plan 107 test list](../testing-plan-107.md) (needs another first-time setup). [Long notes](../roadmap-details-2.md#the-first-time-setup-cards-small-print-left-out-githubusercontentcom).
  **Closed 2026-12-02 (plan 109 sweep 5): passed on the Deck (block W part W2, build `063dbbe27`, the Deck's own screen).** The card names githubusercontent.com right after github.com, with all nine sites named. Evidence `workshop:test-evidence/plan109-P107-O3-SETUP-CARD-SITES-01.json`.
- ★ `[ollama]` `[focus]` **With the AI on a PC, Down from "Start the AI with the Deck" skips the Save row and the address box, and found PCs' "Use" and "Save" are skipped going Down** — **VERIFY, fixed 2026-12-01 (plan 109 lane PC1: `c2c5b2e6e`, `e002afce1`); was OPEN, found 2026-11-20 (plan 107, the Ollama tab's walk test).**
  Seen on the Deck before the fix (plan 109 block P): Down from "Run AI on this Deck" stops on 4 controls and skips the address box and the Save row; Up stops on 5; "Find LAN" is skipped both ways (`workshop:test-evidence/plan109-P109-PC1-PC-DOWN-WALK-01.json`). Now Down stops on every control Up does, and with saved PCs on the saved PCs too. Proven by tests only. **Owes the PC walk again on the Deck** (row **P109-PC1-PC-DOWN-WALK-01** in [testing-plan-109.md](../testing-plan-109.md)): with the address empty, with one saved PC, and with found PCs.
  **Closed 2026-12-02 (plan 109 sweep 5): passed on the Deck for two of three cases (block P2, build `063dbbe27`, the Deck's own screen).** Address typed: Down visits Start the AI with the Deck, the Save row, the address box, Test connection and AI models once each, Up is the reverse. Address empty: the same stops once each, no dead press (Test connection is skipped both ways while the box is empty). **Still owed:** the saved-PC case (no PC was saved) and the found-PCs case (not run). Evidence `workshop:test-evidence/plan109-P109-PC1-PC-DOWN-WALK-01-after.json`.

## Moved from roadmap.md 2026-12-11 (plan 110 block 7 sweep, closed by Deck passes)

Four entries closed by plan 110's Deck blocks 6 and 7. Each is kept word for word, with a closing note.

- ★ `[ui]` `[platform]` **The Developer tab shows a captured "ResizeObserver loop" error entry** — **OPEN, to look into; seen 2026-12-02 on the Deck (plan 109 block D2, build `972c807ec`).**
  In Diagnostics the log list held one captured error (the driver read it as a "ResizeObserver loop" message) and a "Clear (1)" button, so the tab has two more D-pad stops than in the earlier runs; it was not there in block A1 on 2026-12-01. Where it comes from is not known. It left the Developer tab's end places not comparable with the earlier run (row P108A-GLIDE-01). Not cleared by the driver. Evidence `workshop:test-evidence/plan109-P108A-GLIDE-01.json`.
  **Closed 2026-12-11 (plan 110 block 7 sweep): fixed in lane BG1 (`fda54a453`, 2026-12-10) and passed on the Deck (block 6, build `275c3f3df`, the Deck's own screen, no game).** The harmless "ResizeObserver loop" notice left Diagnostics at "No errors captured" with no Clear button, checked twice; a made-up error still showed one entry and "Clear (1)". Evidence `workshop:test-evidence/plan110-P110E-BG1-NOTICE-01-b6.json` (row P110E-BG1-NOTICE-01).
- ★ `[ask]` **Under Auto, "step by step plan" and "step by step tips" questions go to Expert, not Strategy** — **VERIFY, fixed 2026-12-11 (plan 110, `c5db2d6f8`, `c540db456`, landed with `6d928b261`); Deck check owed.**
  Under Auto, "step by step" with the word plan, tips or guide, or with a boss or puzzle word, now goes to Strategy and says "this reads like you want a plan or tips." "Step by step" alone, "every detail", a full guide and a crash question stay Expert. Proven by tests on this PC (the 40 hand-marked questions all agree). Owes the Deck rerun of **P110B-FOLLOW-01** and a Deck look at the step-by-step pick (no row of its own yet). **Three known misses left:** "Step by step please" right after a Strategy answer goes to Expert; an item named "Strategy Guide" is read as a guide request; a follow-up of nine words is too long to carry on. The first sighting is in `workshop:test-evidence/plan110-P110B-STRATEGY-01-b5.json`.
  **Closed 2026-12-11 (plan 110 block 7 sweep): passed on the Deck (block 7, the `6d928b261` tree, no game, Auto on).** "Give me a step by step plan to beat the Dreadnought." showed "Auto · Strategy" with "This reads like you want a plan or tips."; "Explain the save system step by step." showed "Auto · Expert" ("You asked for every detail."); the crash question that says "step by step guide" showed "Auto · Expert". Evidence `workshop:test-evidence/plan110-P110B-PICK-01-b7.json` (kept under row P110B-PICK-01). The three known misses stay in the Auto entry in Verify.
- ★★ `[ask]` **Under Auto, "same as the last answer" is used too often: a short question about "it" can run in the wrong mode** — **VERIFY, fixed 2026-12-11 (plan 110, `989b53264` to `7ee5166a9`, landed with `6d928b261`); Deck check owed.**
  A real follow-up that leans on that, its, him, her or them now keeps the last answer's mode, and so do "tell me more", "go on", "continue" and "more details please". A new fact question about a game, such as "Is it co-op?" or "How much is it?", no longer stays in the last mode. Proven by tests on this PC: 9 of 9 follow-up pairs, 4 of 4 held-back pairs, and the auditor's 40 fresh questions 40 of 40. Owes the Deck rerun of **P110B-FOLLOW-01** (its pass line still holds; the rules under it changed). **Three known misses left:** "Step by step please" after Strategy goes to Expert; an item named "Strategy Guide"; a nine-word follow-up. Rows **P110B-FOLLOW-01** and **P110B-S0-RULES** in [testing-plan-110.md](../testing-plan-110.md).
  **Closed 2026-12-11 (plan 110 block 7 sweep): passed on the Deck (block 7, the `6d928b261` tree, no game, Auto on), 5 of 5, and on this PC.** "And its second phase?" carried Strategy; "Is it co-op?" went to Speed; "tell me more" carried Strategy; "thanks, that helped!" went to Speed; "And its weak spot?" carried Strategy past the thanks. This PC: 60 of 60, 9 of 9 pairs, 4 of 4 held-back pairs. Evidence `workshop:test-evidence/plan110-P110B-FOLLOW-01-b7.json` (row P110B-FOLLOW-01), `workshop:test-evidence/plan110b-P110B-S0-RULES.json` (row P110B-S0-RULES). The three known misses stay in the Auto entry in Verify.
- ★★ `[chat]` `[reply]` **After a plugin restart the chat reopens by itself, and its newest Strategy answer no longer shows its choice buttons** — **VERIFY, fixed 2026-12-11 (plan 110, `ed0e5ea21`, `c8aafc6d8`, landed `275c3f3df`); passed on the Deck 2026-12-11 (block 6, build `275c3f3df`), with two checks still owed.**
  The buttons are now saved with the answer and drawn again when the chat reopens, and a restored button quotes its own chat's question. **This was an older bug, not Auto's:** it also hit Strategy picked by hand. On the Deck, after a reload the same two buttons came back both under Auto and with Strategy picked by hand, a press answered in Strategy, and a round trip to another chat kept the right question. The quote was confirmed in the saved chat file, not the log. Evidence `workshop:test-evidence/plan110-P110B-STRATEGY-01-b6.json`, `workshop:test-evidence/plan110-P110B-STRATEGY-02-b6.json`, `workshop:test-evidence/plan110-P110B-SWITCH-CHAT-01-b6.json`. **Still owed** (row **P110B-STRATEGY-01**): a tick kept by the next answer and after a reload (the first answer drew no checklist), and a tap on a Strategy chip.
  **Closed 2026-12-11 (plan 110 block 7 sweep): the owed tick check passed on the Deck (block 7, the `6d928b261` tree, no game).** A tick on step 1 was still there after a plugin reload and reopening bonsAI. A typed follow-up starts a new list by design (the panel says "Your ticks are saved until you ask a new Strategy question"; only a choice-button press carries ticks on). A tap on a Strategy chip was not run (none offered; not part of row P110B-STRATEGY-01's pass line). Evidence `workshop:test-evidence/plan110-P110B-STRATEGY-01-b7.json`.

## Moved from roadmap.md 2026-12-14 (plan 111 sweep K0, paperwork closes)

- ★ `[ui]` `[first-run]` **Five small things from the wipe block, for the maintainer's eye (none is a bug yet)** — **OPEN, seen 2026-11-20 on the Deck (plan 107).**
  The first-time popup says Ollama is "about 1.5 GB" while it takes 2.49 GB unpacked; after setup's OK, Quick Access stays on the tab it was on; after a wipe Steam's spinner shows for about 40 seconds; the "Plugin data cleared" message showed only on the second wipe; and the first-time card shows no line for the speech models while they download. [Long notes](../roadmap-details-2.md#five-small-things-from-the-wipe-block-for-the-maintainers-eye-none-is-a-bug-yet).
  **Picked on board 8 (tab 8, 2026-12-01):** Ollama's "about 1.5 GB" stays as it is; the other three get lanes in plan 109 (G8-b: after OK, jump to the Main tab; G8-c: the setup card gets two lines of its own for the speech and voice steps; G8-d: the box before the first downloads is trimmed to about 80 words). Checked in the wipe block.
  **Plan 109, 2026-12-01:** the setup card's two lines (G8-c) and the shorter box (G8-d) have landed (see Verify). The jump to the Main tab after OK (G8-b) has landed too (see Verify).
  **Closed 2026-12-14 (plan 111 sweep K0): accepted as it is, by the default of D148 call 4** (the maintainer wrote nothing against it after "Run plan 111"). The other three parts passed in plan 109 (lanes G8-b, G8-c and G8-d, see Done of 2026-12-02); "Plugin data cleared" is its own entry in Verify.
- ★ `[ollama]` **On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar** — **VERIFY, fixed 2026-11-17 (plan 106): the hint is dropped on Main.**
  Since 2026-11-20 the pad reaches the bar's Cancel on every tab and X stops nothing anywhere. On the Deck 2026-11-20 no "Cancel X" hint was drawn; the library half of the job card could not run. **Deck 2026-12-01 (plan 109 block C, step 19c):** the card and the bar PASS, no "Cancel X" hint, the ring comes back on the tab's first stop; UNCLEAR: the bar stays on screen about 4 s after "Download cancelled" (`workshop:test-evidence/plan109-P105-JOB-CARD-ELSEWHERE-01.json`). Still owed: row **P105-JOB-CARD-ELSEWHERE-01**. [Long notes](../roadmap-details-2.md#on-main-the-download-bar-shows-cancel-x-but-x-does-nothing-there-and-the-d-pad-cannot-reach-the-bar).
  **Closed 2026-12-14 (plan 111 sweep K0): nothing is owed.** The card half, the bar half and the ring's return PASS on the Deck 2026-12-01 (`workshop:test-evidence/plan109-P105-JOB-CARD-ELSEWHERE-01.json`). The bar's 4-second stay after "Download cancelled" was the file's one UNCLEAR line; it is its own entry in Bugs, and the maintainer picked 2 seconds (board 10, tab 3, D148).
- ★ `[chat]` **After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."** — **VERIFY, fixed 2026-11-20 (plan 107).**
  A chat made with + now says "You are still on a new chat." too; the + route passed on the Deck 2026-11-20 and 2026-12-01 (plan 109 block B1). Still owed: the route with LT from a new-chat spot (it did nothing in 3 presses on 2026-12-01), row **P107-A4-CHAT-UNREADABLE-01**. [Long notes](../roadmap-details-2.md#after--a-chat-that-cannot-be-opened-says-you-are-back-in-the-chat-you-were-in-not-you-are-still-on-a-new-chat).
  **Closed 2026-12-14 (plan 111 sweep K0): the + route passed on the Deck 2026-11-20 and 2026-12-01** (`workshop:test-evidence/plan109-P107-A4-CHAT-UNREADABLE-01.json`). **Still owed:** the route with LT from a new-chat spot (row P107-A4-CHAT-UNREADABLE-01), carried by the entry about picking a chat from the new-chat spot.
- ★ `[voice]` `[ollama]` **Security leftovers from plan 106's reading of the download and voice-build code** — **VERIFY: all nine fixed since 2026-11-20 (plan 106).**
  The last one, X stopping a long voice build without asking, ended when X stopped stopping anything. The other eight were fixed by three lanes of plan 107, each with its own Verify entry. [Long notes](../roadmap-details-2.md#security-leftovers-from-plan-106s-reading-of-the-download-and-voice-build-code).
  **Closed 2026-12-14 (plan 111 sweep K0): nothing of its own was left.** Its own line, above, said the ninth point ended with X and that the other eight were fixed by three lanes of plan 107, each with its own entry.
- ★★ `[voice]` **The voice engine's build fetches its compiler without a check, and the download sites named are not complete** — **VERIFY, fixed 2026-11-17 (plan 106).**
  The build now refuses unsigned package sources and checks what it made before the first run, and the cards name the two Ubuntu sites. A real install and its Cancel passed on the Deck 2026-11-17, and the starter set with the voice engine passed from a wipe on 2026-11-20. Owed: row **P105-JOB-CARD-ELSEWHERE-01**. [Long notes](../roadmap-details-2.md#the-voice-engines-build-fetches-its-compiler-without-a-check-and-the-download-sites-named-are-not-complete).
  **Closed 2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 passed.** The voice install's card passed on the Deck 2026-11-17 (`workshop:test-evidence/plan106-P105-JOB-CARD-ELSEWHERE-01-w1e-V1.json`); the library card, bar and ring return passed 2026-12-01 (`workshop:test-evidence/plan109-P105-JOB-CARD-ELSEWHERE-01.json`) and so did two jobs at once (`workshop:test-evidence/plan109-P107-TWO-JOBS-CHIP-01.json`).


## Moved from roadmap.md 2026-12-15 (plan 111 sweep K1, closes)

Two Bugs entries closed on the Deck's own readings of 2026-12-14, copied line for line as they stood in Bugs; where each went is in the roadmap's Done list.

- ★ `[focus]` **In the chats menu, Down from New chat skips Rename chat and lands on Delete chat** — **OPEN, found 2026-12-10 by plan 110's first Deck block.**
  The driver pressed Down from New chat and the ring went to Delete chat, past Rename chat. It never pressed Delete. Not yet looked into. The block's evidence file `workshop:test-evidence/plan110-B0-try2.json` records the A presses on New chat and Rename chat but does not itself record the skipped stop, so this rests on the driver's word until a retry writes it down. **Waits for the recorded walk (plan 111 block M, M1); if the Deck shows Down from New chat lands on "Sum up this chat", it closes as a wrong expectation (D148 call 5).**
- ★ `[focus]` **After an answer finishes, nothing held the ring: Down needs two presses, and the first RB does nothing** — **PARTIAL: the after-the-answer half is fixed (lane QB2) and passed on the Deck 2026-12-02 (see Done); the after-Enter half is fixed and in Verify; the during-the-answer half is open. Found 2026-11-20 (plan 107 blocks B2 and B3); reworded 2026-12-02.**
  From the box, Down landed on Ask in one press 71 of 71, with and without a game running. Before lane QB2, once an answer had finished the first Down only placed the ring and the first RB changed no tab. **Still open:** the second press while an answer is still being written is untested (a Deck read on 2026-12-11 could not tell: the answer had ended first; `workshop:test-evidence/plan110-P110-BG3-SEEN.json`). The after-Enter half (the first Down from the box stayed on the box in both tries on 2026-12-02, `workshop:test-evidence/plan109-P109-QB2-ENTER-RING-01.json`) is fixed; see the Verify entry "After a question sent with Enter, the first Down reaches Stop".
  Lane QB (the bumpers) is not built: its case was not reproduced. Evidence `workshop:test-evidence/plan109-M-BOX.json`, `workshop:test-evidence/plan109-M-BOX-2.json`; handover `workshop:planning/assets/107-handover-B2.md`.


## Moved from roadmap.md 2026-12-15 (plan 111 sweep K2, closes)

One Bugs entry closed on the Deck's own readings of 2026-12-15, copied line for line as it stood in Bugs; where it went is in the roadmap's Done list.

- ★ `[ollama]` `[ui]` **With the AI on a PC, the AI models box lists the Deck's own installed models, not the PC's** — **OPEN QUESTION, seen on the Deck 2026-12-01 (plan 109 block P); for the maintainer.**
  With "where the AI runs" set to this PC (Ollama 0.40.18, 32 models), the box opened with the right title but read "Installed 2 · 4.3 GB": the Deck's own two models, not the PC's 32. The box's own note says Pull and Remove act on this Deck. Is that meant? Evidence `workshop:test-evidence/plan109-P109-P-AI-ON-PC-01.json`. **Picked on board 10, tab 4 (D148): C.** The top line names both places with the count in brackets ("Installed on this Deck (2) · 4.3 GB", "On the PC (32) · 253 GB"); lane MP, built right after lane MR. **Deck 2026-12-14 (plan 111 M5):** the "On the PC" group is there (20 rows listed under the filters, 51 models in all), so that part is as designed (`workshop:test-evidence/plan111-P111-M5-MODELS-ROWS.json`); the count line is lane MP's.
  **Also left behind:** the browser key `bonsai:pc-ip` did not exist before the block and now holds the typed PC address (19 characters). It is harmless while the switch is on; the maintainer decides whether to remove it.


## Moved from roadmap.md 2026-12-15 (plan 111 sweep K3, closes)

Four entries closed on the Deck's own readings of 2026-12-15, copied line for line as they stood in Verify (three) and in the knowledge-base roadmap's Deck check owed list (one, the last); where each went is in the roadmap's Done list.

- ★ `[ask]` `[reply]` **Under Auto, after a Speed answer the older Strategy list stays hidden, and a switch by hand to Strategy shows it under that Speed answer** — **VERIFY, fixed 2026-12-14 (plan 111 lane AS, `e8e0676fb`); was OPEN, found 2026-12-11 by the audit of plan 110's lane that makes the screen follow each answer's mode.**
  An answer's own mode now decides whether its checklist is drawn, so the old list is never drawn under a Speed or Expert answer, whatever the mode button says. The list is kept in memory, only not shown (D148 call 1). Proven by tests only. Owes row **P111-AS-HIDDEN-LIST-01** in [testing-plan-111.md](../testing-plan-111.md) (the Deck).
- ★ `[ask]` `[ui]` **Debt: the room bar reads the warning's numbers out of the warning's sentence** — **VERIFY, fixed 2026-12-14 (plan 111 lane RN, `435d4be23`, `adb9538f3`, `4840ce890`); was OPEN, noted 2026-12-12 (the audit of plan 110c lane MC).**
  The warning's four numbers now travel with the answer and the saved chat, and the bar is drawn from them, so rewording or translating the sentence cannot take the bar away. A chat saved before this still reads the sentence. The numbers also survive the game closing, and never reach a stopped or later answer. Nothing should look different. Owes row **P111-RN-ROOM-NUMBERS-01** (the Deck).
- ★★ `[chat]` **Press Ask in a new chat and switch chats at once, and the question could vanish without a word** — **VERIFY, fixed 2026-12-14 (plan 111 lane AQ, `d42b37205`); found 2026-12-14 by the auditor reading lane EC; proven by a failing test.**
  Switching chats with LT or RT before the first status came back made the chat look like an empty "New chat": it was deleted and its answer stopped. Now the chat an Ask was just sent from counts as in use until the answer starts, and a failed Ask frees it again. Owes row **P111-AQ-ASK-THEN-SWITCH** (the Deck): + then Ask then switch at once, come back, the question and answer are there; then Ask, Stop, switch, and the empty chat is gone. **Deck 2026-12-15: could not run** (the step list was wrong: the chats menu's Delete chat acts on the open chat, not the one the ring is on; nothing was deleted). Rerun in the next block (`workshop:test-evidence/plan111-P111-AQ-ASK-SWITCH-01.json`).
- ★★ `[KB]` `[ui]` **An answer whose cover the plugin opens by itself never showed its notes line** — **VERIFY, fixed 2026-11-09 (plan 103 lane S1, `5aeaa7b1`); found and fixed the same day.**
  The notes line no longer waits for a cover the screen has already opened. Owes **P103-NOTES-AFTER-AUTO-OPEN-01**: an answer with a cover, no cover drawn, the notes line there. **Deck 2026-11-15 (plan 104 block D0b): UNCLEAR, not a pass:** the condition held, but neither answer had a cover, so the case never happened. Evidence `workshop:test-evidence/plan104-P103-NOTES-AFTER-AUTO-OPEN-01.json`.
  **Deck 2026-11-20 (plan 107 block A2b, build `07d48537d`): UNCLEAR a third night.** Brotato, two differently worded questions: covers shut 0 and open 0 both times, the notes line drawn with a note name. The case was not produced; it goes to the maintainer's yes-or-no list. Evidence `workshop:test-evidence/plan107-P103-NOTES-AFTER-AUTO-OPEN-01.json`.


## Sweep K4 closes

Moved from roadmap.md on 2026-12-15 (plan 111 sweep K4). Entries closed on the Deck's own readings of 2026-12-15, copied line for line as they stood in Verify (and, for the later-part failure, in Bugs) before this sweep. Two entries found and fixed the same day (the library download after a Cancel, and the warning on a stopped answer) were never listed before; their full text is below, written from the commit messages and the evidence. Where each went is in the roadmap's Done list.

- ★ `[focus]` **On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"** — **VERIFY, fixed 2026-12-02 (plan 109 lane G5b, `126a1f1ed`); the Deck retest of 2026-12-02 failed; walked again and fixed 2026-12-14 (plan 111 lane CV, `772d44cd8`, `88455694d`, `c0485f0e2`).**
  Down into an opened cover now lands on "tap to hide" from every side, and Down no longer skips an opened cover's underlined word for a shut cover below it, so Down and Up retrace the same stops (the underlined word stays a stop: D148, board 10, tab 6, Today). **Deck 2026-12-14 (block M3), before the fix:** Down from the "Your question" row landed on "Answer, part 1"; the Up walk was UNCLEAR ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). Proven by tests. Owes rows **P111-CV-COVER-WALK-01** and **P109-G5B-COVER-UP-01** (Deck: a covered ending answer with the cover open, the follow-up showing and an underlined word; a try without them is not a pass). Long ending answers are untested. The 2026-12-02 tries: [Long notes](../roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1).
- ★ `[chat]` **With a game running, + names the new chat after the game, and the empty chat is saved and counted** — **VERIFY, fixed 2026-12-14 (plan 111 lane EC, `3da892541`, `450aaff19`); was OPEN, seen on the Deck 2026-12-01 (plan 109 block B2, an older build).**
  With a game running, + now makes a chat called "New chat" (the game stays in the chat's own fields), so leaving it empty removes it like any empty chat, and the first question names it. Proven by tests only. Owes row **P111-EC-GAME-NEW-CHAT-01** (the Deck, a light game). **Known effect, noted 2026-12-14:** "chat N of M" counted one fewer than the limit while one empty chat sat there (the label said "of 9" while New chat said "You have 10 chats"; `workshop:test-evidence/plan111-P111-0-CHATS.json`); empty chats now remove themselves, so it should stop showing. The 2026-12-01 and 2026-12-02 Deck reads: [Long notes](../roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1).
- ★ `[ui]` `[ask]` **After bonsAI's own "Close menu & take screenshot", the picture is not offered on reopening until the first D-pad press** — **VERIFY, built 2026-12-14 (plan 111 lane SO, `84cc0f357`, `2ecd63f52`); was OPEN, seen 2026-12-12 and 2026-12-14 on the Deck (plan 110 blocks 10 and 11); older than plan 110.**
  On that one reopening the offer now replaces the chips at once and the ring moves onto it, so one A attaches the picture (your pick, board 10, tab 7, B). The ring moves only from nothing or from one of bonsAI's own controls, and any press ends it. Before: not offered in 20.7 s with no press (`workshop:test-evidence/plan110d-P110D-OWN-01-b11.json`). Owes row **P111-SO-OWN-SHOT-01** (the Deck, a light game: two runs and one ordinary reopening) and the second half of **P110D-OWN-01**.
- ★★ `[reply]` **For a made-up "final boss", the whole answer sits behind a spoiler cover, so the honest "I have no notes" sentence is hidden until tapped** — **VERIFY, fixed 2026-12-15 (plan 111 lane MB, `43e94266b`, `7af413659`); was OPEN, found 2026-11-20 on the Deck (plan 107 block B2, row P104-HONEST-03).**
  The whole answer stays behind the cover (your pick on board 10, tab 5: "A, made safe"); the plugin's own "No close match" line now stands above the closed cover, and the walk past that line is tested with the real line. Proven by tests only. Owes row **P111-MB-FINAL-BOSS-01** in [testing-plan-111.md](../testing-plan-111.md) (the Deck, a light game). Before: [Long notes](../roadmap-details-2.md#for-a-made-up-final-boss-the-whole-answer-sits-behind-a-spoiler-cover).
- ★ `[ask]` `[ui]` **With the ring on "Ask anyway" in the low-memory warning, the question above scrolls out of view** — **VERIFY, fixed 2026-12-15 (plan 111 lane WF, `939b4dc31`, `851b82923`, `c44a97a15`); was OPEN, found 2026-12-12 on the Deck (plan 110c, row P110C-WARN-01, build `48bf6bcc6`); not a blocker.**
  The warning is now one short sentence ("Not enough free memory to start the AI, and asking anyway may freeze the Deck."), then the bar and its line, so the question stays in view above "Ask anyway". Copying a new warning gives that one sentence, with no numbers. Proven by tests only. **Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-WF-WARNING-HEIGHT-01.json`): height passes** at Normal and Large (all four parts inside 48 to 352). **Still owed:** row **P111-WF-WARNING-WORDS-01** (the sentence itself read on the Deck). **Known limits** are in the [long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3). Before: [Long notes](../roadmap-details-2.md#the-question-scrolls-out-of-view-with-the-ring-on-ask-anyway).
- ★ `[ui]` **Two small things about the download bar, for the maintainer's eye (not bugs)** — **VERIFY, fixed 2026-12-14 (plan 111 lane DB, `1814fbd3c`, `1490c34ac`); was OPEN, measured 2026-12-01 (plan 109 block C) and 2026-12-14 (plan 111 M10).**
  Switching to Main mid-download, the bar now arrives with the tab, so the question box no longer jumps up 56 points; and after "Download cancelled" the bar stays about 2 seconds, not 4 (a finished job keeps 4, a failed one stays until seen). The Deck's reading before the fix is in the [long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3). Owes row **P111-DB-BAR-TIMING-01** (the Deck). **Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-DB-BAR-TIMING-01.json`):** the bar is in Main's first frame and the box moves 2.0 points (the limit) and stays; a finished bar stays 4.00 and 4.01 seconds. **Still owed:** the 2 seconds after a cancel: Down from the question box stopped on Ask and never reached the bar's Cancel with the runbook's route (`63fdec0af`, a test only, now checks that Down from Ask reaches it from the Ollama tab). It could not run again 2026-12-15 (no room; nothing pulled).
- ★ `[ollama]` `[ui]` **In the AI models box, the ring on a model's tick box, the red X, the arrows and the first control of a line was cut** — **VERIFY, fixed 2026-12-15 (plan 111 lane TK, `c378d4078`, `41b17dac6`, `ffef5f725`); was OPEN, found from the Deck's pictures of 14 and 15 December; older than plan 111.**
  The tick box showed two sides, the red X only dots at its corners, the arrows lost their top and bottom, and "Fits this Deck", "chat", the typed-name field and "Type a name" lost their left side at the box's edge. The ring is now whole on each and nothing moved (measured in Chrome on this PC; the Deck's pictures that showed it: `workshop:screenshots/plan111-D2-A-press5.png`). Owes rows **P111-TK-TICK-RING**, **P111-TK-REMOVE-RING** and **P111-TK-LEFT-EDGE-RING** in [testing-plan-111.md](../testing-plan-111.md) (the Deck's own screen).
- ★ `[focus]` `[ollama]` **In the AI models box, Up from the opened words landed on "Fits this Deck", not on the button that opened them** — **VERIFY, fixed 2026-12-15 (plan 111 lane TK, `bb7263c0b`); was OPEN, found 2026-12-15 (plan 111 block D2).**
  Up now goes to "Pick a word or type a name" (`workshop:test-evidence/plan111-P111-MR-WALK.json` shows the old walk). Owes row **P111-TK-WORDS-UP** in [testing-plan-111.md](../testing-plan-111.md) (the Deck).
- ★ `[ollama]` `[ui]` **With the AI on a PC, the lines under the last model in the AI models box never came into view on a D-pad walk** — **VERIFY, fixed 2026-12-15 (plan 111 lane TL, `c9fbecad7`); was OPEN, found from the Deck's picture `plan111-D2-B-on-done.png`.**
  The lines under the last model now show from any button of its row. Owes row **P111-TL-PC-LIST-END** in [testing-plan-111.md](../testing-plan-111.md) (the Deck, the AI on the PC).
- ★★★ `[ollama]` **The low-memory warning guessed far too little memory for some models** — **VERIFY, fixed 2026-12-15 (plan 111 lane GM, `5db4d45eb`, `94fe2f962`; saved sizes `f92259264`, `72816c521`, `ca26374ba`); was OPEN, reported 2026-12-10 from plan 110's Deck test.**
  `qwen3:1.7b` took 5,106 MB against a guess of 1,840. The need is now the larger of the model's own measured row (measured 2026-12-15, `workshop:test-evidence/plan111-P111-M8-NOGAME-LOADS.json`) and Ollama's earlier size plus 1,100 MB; an unmeasured model gets 6,400 MB. The everyday model needs 4,100 MB, not 5,872. **Deck 2026-12-15: P111-MG-FIRST-GUESS-01 passed** (after a reload 3,479 MB against 3,479.7 loaded; `workshop:test-evidence/plan111-P111-MG-FIRST-GUESS-01-d1e.json`). **Owed:** row **P111-GM-MODEL-SWITCH-01** (switching to a second model while the first is held may warn needlessly). Not checked: models after the first in the try order.
- ★★ `[reply]` **Stop in an answer whose status mark near the start was broken lost the AI's sentences, and covered words could come back in plain view** — **VERIFY, fixed 2026-12-15 (plan 111 lane SM, `cd9a7c336`, `702113639`, `e82ef836c`, `837de6a01`); found 2026-12-15 by the auditor of lane NR.**
  A Stop now keeps the words after a broken mark, cleaned as a finished answer is; marks, half-written marks and hidden blocks never show. Covers fenced with tildes now stay out of what goes back to the AI, and a broken status mark on a cover's line no longer uncovers its words. **Known, not fixed:** a status written over two lines and stopped midway leaves its second line as the answer. Owes row **P111-SM-STOP-KEEPS-WORDS** in [testing-plan-111.md](../testing-plan-111.md) (the Deck).
- ★★ `[reply]` **Stop in a later part of a long answer lost that part** — **VERIFY, fixed 2026-12-15 (plan 111 lane SP, `c43a183eb`, `7acaf0fbd`); older than plan 111.**
  A long answer can come in parts. Stop in a later one threw away every word of the part being stopped, from the screen and the saved chat; now that part stays and the "going on" cue never reaches the saved turn. A failure in a later part is its own entry in Bugs. Owes row **P111-STOP-SECOND-PIECE** in [testing-plan-111.md](../testing-plan-111.md) (the Deck).
- ★★ `[reply]` **A time-out, a dropped connection or an error in a later part of a long answer throws away the parts already on screen and shows only the error** — **OPEN, found 2026-12-15 by lane SP, from the code (not seen on the Deck); picked 2026-12-15 (D150, board 11, tab 8: A); lane PK, not landed when this was written.**
  When a later part fails, the code that asks for the next part keeps none of the parts before it (left alone on purpose when Stop was fixed, `c43a183eb`). **Picked:** the parts stay, with one quiet line under them saying why it stopped (too slow, connection lost, AI error), and what had arrived of the failed part stays too; with parts in hand, the plugin must not start over on the next installed model. Row **P111-LATE-FAILURE-KEEPS-TEXT** in [testing-plan-111.md](../testing-plan-111.md).
- ★ `[ask]` **Two double presses did the thing twice: Paste clipboard pasted twice, and "Ask anyway" armed and asked twice** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `7f852eb6a`, `c35f98734`).**
  Now each acts once. Proven by tests only; no Deck row, because the rig's earlier presses were too far apart to count on. Plan 111 tries a true double press on + (row CANCEL1118-CHATS); if that works, the same trick is tried on "Ask anyway".
- ★ `[ask]` **Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Not seen in use. With a server that goes quiet, Stop now returns at once instead of after several seconds. The stalled case is proven by tests only; on the Deck a normal Stop was measured ending at once, not as a strict pass. Owes row **P107-A3-STOP-STALL-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#stop-in-the-middle-of-an-answer-closes-the-reply-from-another-thread-which-could-wait-on-a-stalled-stream).
- ★ `[ui]` **The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now the switch flips at the press, Remove dims the row at once, and Keep reads "Saving…". Remove passed on the Deck 2026-11-20; Keep and the switch were unclear and are still owed (row **CANCEL1118-NOTES**; Remove and Keep by hand, since they are the maintainer's notes). [Long notes](../roadmap-details-2.md#the-notes-lists-switch-and-remove-and-keep-on-a-note-card-changed-only-after-the-deck-answered).
- ★ `[ollama]` **On Main, the download bar's Cancel can only be reached by touch** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from any button under the question box now lands on the bar's Cancel, and Up goes back. The route from the question box passed on the Deck 2026-11-20. **Deck 2026-12-01 (plan 109 block C, step 16b): UNCLEAR overall** (the bar's picture and Down from Ask PASS; the mic UNCLEAR; Clear, the mode button and A on Cancel COULD NOT RUN, since a pull lasts only about 34 s; `workshop:test-evidence/plan109-P107-M3-BAR-CANCEL-01.json`). Still owed: Down from Clear, the mic and the mode button, and A on Cancel; row **P107-M3-BAR-CANCEL-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#on-main-the-download-bars-cancel-can-only-be-reached-by-touch).
- ★★ `[ollama]` **A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** — **VERIFY, fixed 2026-11-17 (plan 106).**
  Turning downloads off part way ended the run in about 3 s on the Deck 2026-11-17 (row **P106-OLLAMA-CANCEL-01**); the failed-Cancel half is tests only. [Long notes](../roadmap-details-2.md#a-cancel-that-fails-leaves-the-card-on-stopping-for-good-and-turning-internet-downloads-off-does-not-stop-a-download-already-running).
- ★★★ `[ask]` `[ui]` **The low-memory warning shows a room bar under its words** — **VERIFY, built 2026-12-12 (plan 110c lane MC; `d20253831` to `5edb99052`); passed on the Deck 2026-12-12 except what is listed.**
  Under the warning's two sentences, a thin bar shows the room beside the game, with the AI's part breaking out of its end in red, and one line such as "Too big by 1.3 GB: needs 5.7, room for 4.4." (your pick e2-A, [D147](../audit/maintainer-decisions-locked.md)). Row **P110C-WARN-01** passed: the numbers agree with the sentence to 0.1 GB, the red share is within one point, and the bar is not a stop for the D-pad; it shows again after the panel is closed and reopened (`workshop:test-evidence/plan110-P110C-WARN-01-b10.json`). **Note:** the line rounds by 1,024, so it says 5.7 GB where the sentence says 5,872 MB; the drawing said 5.9.
  **Still owed:** the Large text size (not run). Two entries came out of it: the question scrolls out of view with the ring on "Ask anyway" (in Bugs), and the bar reading its numbers from the sentence (fixed, in Verify). Rows in [testing-plan-110.md](../testing-plan-110.md).
- ★★ `[ollama]` `[reply]` **An answer that loops has no stop: an Expert answer from a small model ran 5 minutes and 15,075 characters** — **VERIFY, fixed 2026-12-14 (plan 111 lane LP, `5faa425b9`, `3baa9225e`, `f16853407`, `a1e86b2e6`); was OPEN, seen 2026-12-10 (plan 110 Deck test, `qwen2.5:1.5b`).**
  A looping answer (one line written again and again, or a numbered list counting up with the same words) is now ended within its first piece, with the repeats cut to one copy and no more continuing. A long real answer still continues. The early stop is on only for the main answer, not for the chat summary. Proven by tests with the real loop from the evidence file (`workshop:test-evidence/plan110b-P110B-S0-MODEL-C.json`); the rig cannot make a model loop, so the Deck row **P111-LP-LOOP-STOP-01** is owed only if one can be made to. **Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-LP-LOOP-STOP-01.json`): first half passes** (an Expert answer of 3,172 characters in 26 seconds, no early-end line). **Second half owed:** a model that loops (could not run, `workshop:test-evidence/plan111-P111-LP-LOOP-STOP-01-part2.json`). **Still open by choice (the auditor's finding, 2026-12-14):** a loop inside a hidden (spoiler) block is not stopped.
- ★★★ `[KB]` **After a cancelled library download, the next try failed at once with "Broken pipe"** — **DONE 2026-12-15 (plan 111 sweep K4; lane LD, `f4be3d7f1`; found on the Deck 2026-12-15 in block 2a, twice of twice, at 8:55 and 8:59).**
  After a cancelled library download, the next try ended within a second with "[Errno 32] Broken pipe" from both sites, and the try after that worked. **Cause:** a Cancel shuts the connection under a read that is waiting inside the secure-connection library. The library tries to answer on the dead socket, and that failed write stays in its per-thread error list. Python does not clear the list, so the next secure read on the same thread is told the old failure, and the download ran on a pooled worker thread that is handed to the next download (the Deck has OpenSSL 3.5.5 and Python 3.14). **Fixed:** the download runs on a thread made for it alone. **Deck 2026-12-15 (block P11b, build `13aacd045539`):** Cancel, then Download at once, ended with "Library ready." twice of twice, no "Broken pipe" in the log; `workshop:test-evidence/plan111-P111-LIBRARY-AFTER-CANCEL-p11b.json`. **Written down, not fixed:** the voice model's fallback download (used only when curl is missing) has the same gap, and a cancelled caller task leaves the download thread running (a security note, one star).
- ★★ `[reply]` **A stopped or broken-off answer got no risky-advice warning** — **DONE 2026-12-15 (plan 111 sweep K4; lane GP, `67fcef050`; found 2026-12-15 on the Deck).**
  The plugin checks every finished answer for advice that deletes saves or wipes a prefix and puts a warning under it. An answer the person stopped, or one whose later part failed and whose earlier parts are kept, never went through that check. Now the words a stop keeps go through the same check, with the same wording and in the same place, so the screen, the saved chat and Clear session agree; it shows once and is not repeated when the chat is reopened. **Deck 2026-12-15 (block 1Ab, build `6c24541eda34`):** the warning once under the stopped answer and once after switching the chat and back; `workshop:test-evidence/plan111-P107-GUARD-ON-PARTIAL-1Ab.json` (the file name carries P107 by mistake).
- ★★ `[ask]` `[reply]` **On a bare follow-up, the short copy of the previous answer that goes back to the AI keeps the words that were behind a spoiler cover** — **VERIFY, fixed 2026-12-15 (plan 111 lane SF, `a4544be40`); found 2026-12-15 by lane MB, confirmed by the auditor.**
  The words reached the screen only if the AI repeated them; it would be ★★★ if a Deck try repeats an ending in plain view. A bare follow-up no longer hands the AI the covered words. Fixed in code; also covers fenced with tildes (`702113639`, 2026-12-15; the cleaner knew only backticks). Owes row **P111-SF-FOLLOWUP-COVERED-WORDS** in [testing-plan-111.md](../testing-plan-111.md) (the Deck: a bare follow-up after a covered ending answer shows no covered words in plain view).

## Sweep K5 closes

Moved from roadmap.md on 2026-12-15 (plan 111 sweep K5). Entries closed on the Deck's own readings of 2026-12-15, copied line for line as they stood before this sweep (the rating-look entry stood in Bugs, the other four in Verify).

- ★★ `[reply]` **The "Helpful" and "Not really" buttons under a stopped or broken-off answer look normal but cannot be pressed** — **OPEN, a choice for the maintainer, to be drawn; found 2026-12-15 on the Deck (plan 111 block P11b); older than plan 111 for Stop.**
  The buttons are marked Disabled and the ring never stops on them, but they are drawn in the colours of a normal answer's buttons, and after switching chats and back they were gone (`workshop:test-evidence/plan111-P111-LATE-FAILURE-KEEPS-TEXT-p11b.json`). The choice: really greyed, not shown, or pressable. Row **P111-PARTIAL-RATING-LOOK** in [testing-plan-111.md](../testing-plan-111.md). Nothing is built.
- ★ `[voice]` `[ollama]` **Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Reinstall now asks first, really removes the engine and its speech model, then installs again; a Cancel at any moment leaves something Install can finish. Both halves passed on the Deck 2026-11-20. **Deck 2026-12-01 (plan 109 block C, step 18):** the box words and the end state PASS; the size line is UNCLEAR again (no megabyte figure: the image came back in about 2 s from layers already on the Deck; `workshop:test-evidence/plan109-P107-R1-REINSTALL-01.json`). Still owed: the size line, row **P107-R1-REINSTALL-01**. **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed. [Long notes](../roadmap-details-2.md#reinstall-on-a-ready-voice-engine-still-shows-the-download-notice-and--library-updated-can-read-wrong-after-a-reload).
- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, fixed 2026-11-20 (plan 107).**
  Down from each tab's last control lands on the bar's Cancel; Up or B goes back. Permissions, About and Search (in one of its three shapes) passed on the Deck 2026-11-20. **Deck 2026-12-01 (plan 109 block C):** X on the card PASS; the other shapes and places COULD NOT RUN (a pull lasts only about 34 s; `workshop:test-evidence/plan109-P107-X2-CANCEL-ROUTES-01.json`). **Deck 2026-12-15 (plan 111 blocks 2a and P11b):** X once on the bar moved nothing (PASS), on Search Down from the last control landed on a whole Cancel and Up returned (PASS), and close and reopen with the job running kept the card and a ring on a drawn control (PASS; `workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01.json`). Still not measured: the About tab, the QR code and "Cancel:" from About's last control, row **P107-X2-CANCEL-ROUTES-01** (it also carries the second half of P107-X1-UPDATE-ASK-X-01, the "X stops nothing" half). **Unproven, for the maintainer:** Permissions under parental controls. [Long notes](roadmap-details-closed.md#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel).
- ★ `[ollama]` `[ui]` **In the AI models box, at Large text the column name PULL was cut at the box's left edge, and the words "Skipped: too big" sat under the ring of Move down** — **VERIFY, fixed 2026-12-15 (plan 111 lane LT, `6cefcd043`, `c66544ea2`); was OPEN, seen on the Deck 2026-12-15 (blocks P11a and P11c); older than plan 111.**
  The word PULL is whole at Large, and "Skipped: too big" now stands left of the arrows at the foot of the row, clear of the ring at every text size. Owes rows **P111-BX-PULL-HEADER-LARGE** and **P111-BX-SKIPPED-UNDER-RING** in [testing-plan-111.md](../testing-plan-111.md) (the Deck's own screen).
- ★★ `[ui]` `[ollama]` **The Ollama tab's first section is "AI & models" and holds the one AI models button** — **VERIFY, built 2026-11-20 (plan 107).**
  The tab has four sections; the first holds the AI models button whether the AI runs on this Deck or on a PC. This also ended the old bug where "AI models" took two presses. The AI-on-this-Deck state passed on the Deck 2026-11-20; the PC state's picture passed on 2026-12-01 (plan 109 block P), but its models box listed the Deck's own models (a question for you, in Bugs; `workshop:test-evidence/plan109-P109-P-AI-ON-PC-01.json`); Search for "models" passed on the Deck 2026-12-15 (`workshop:test-evidence/plan111-P107-M2-AI-MODELS-01.json`; the file does not name the AI state, the session's list says the Deck). **Still owed:** the same with the AI on a PC (block 4), row **P107-M2-AI-MODELS-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#the-ollama-tabs-first-section-is-ai--models-and-holds-the-one-ai-models-button).

## Sweep K6 closes

Moved from roadmap.md on 2026-12-15 (plan 111 sweep K6). Three Verify entries closed on the Deck's readings of 2026-12-15, copied line for line as they stood before this sweep:

- ★★ `[reply]` **After you stop an answer and reopen the chat, the line "Stopped - partial answer kept." is gone** — **VERIFY, fixed 2026-12-15 (plan 111 lane ST, `b1f67dabf`); was OPEN, seen on the Deck 2026-12-15 (block S2).**
  The line was drawn only from a live mark that leaving the chat throws away, so a reopened chat showed half an answer that looked whole, though the saved answer says it was stopped. The saved ending now reaches the screen, and the newest stopped answer gets the same line in the same place. Before the fix, in two rounds the line never showed at 1, 3, 6 or 10 seconds (the page text may not hold the end of a long answer: `workshop:test-evidence/plan111-P111-STOPPED-LINE-REOPEN-s2.json`). Owed on the Deck: row **P111-STOPPED-LINE-REOPEN**. **Also seen in those rounds:** "Show details" was on the page after coming back but Down skipped it. The session's list reads that as designed, since no details are saved for a stopped answer (row **P111-DETAILS-SKIPPED-REOPEN**).
- ★ `[ui]` **A jump from Search to "Clear all data" landed on "Clear cache" beside it** — **VERIFY, fixed 2026-12-15 (plan 111 lane ST, `e005249c1`); was OPEN, seen on the Deck 2026-12-15 (block S2).**
  Both Search results pointed at the one place of the pair of Clear buttons, and Steam enters that pair on its first button. Clear all data now has its own place, so the ring goes onto it. Clear cache still lands on Clear cache. Owed on the Deck: row **P111-JUMP-CLEAR-ALL** in [testing-plan-111.md](../testing-plan-111.md). It landed together with the half-second pause in the "are you sure?" boxes (entry below).
- ★★★ `[ui]` **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel** — **VERIFY, fixed 2026-12-15 (plan 111 lane ST, `b86554115`, `e03934ac8`); was OPEN, found 2026-12-15 by the auditor reading the code.**
  Steam first puts the ring on the box's left button, and the box moves it to Cancel a moment later, so a fast second or third A could clear data. For the first half second the button that acts now does nothing (it ignores A, OK, Enter and a tap), and a press held down from before the box never acts. Cancel and B work from the first moment. Proven by tests only. Owes row **P111-CONFIRM-GAP** on the Deck: hold A for two seconds on Clear cache, then press A three times fast, and nothing is cleared. [Rows](../testing-plan-111.md).

Three Done lines taken back to Verify in the same sweep on the auditor's reading (A5), copied line for line as they stood:

- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **DONE 2026-12-15 (sweep K5; plan 107 lane X2; passed on the Deck, blocks 2a, P11b and 2b).** On About, Down from the last link and Down from the QR code each land on a whole Cancel and Up returns (`workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-second-half-2b.json`). With the close and reopen of block P11b, row P107-X2-CANCEL-ROUTES-01 is complete. Unproven, for the maintainer: Permissions under parental controls. [Detail](roadmap-bugs-fixed.md#sweep-k5-closes)
- ★★ `[reply]` **For a made-up "final boss", the whole answer sits behind a spoiler cover, so the honest "I have no notes" sentence is hidden until tapped** — **DONE 2026-12-15 (sweep K4; lane MB, `43e94266b`, `7af413659`; passed on the Deck, as the runbook read it).** With no game running and Default spoilers, the "No close match" line stood above the shut cover and nothing about the boss was in plain view (`workshop:test-evidence/plan111-P111-MB-LINE-ABOVE-COVER.json`). Row P111-MB-FINAL-BOSS-01 passed on that line. Not read: opening the cover and the walk past the line. [Detail](roadmap-bugs-fixed.md#sweep-k4-closes)
- ★ `[ui]` `[ask]` **After bonsAI's own "Close menu & take screenshot", the picture is not offered on reopening until the first D-pad press** — **DONE 2026-12-15 (sweep K4; lane SO, `84cc0f357`, `2ecd63f52`; passed on the Deck, Deep Rock Galactic: Survivor).** After the capture and the reopening the offer and the ring were there in the first read, one A attached the picture, and a second reopening held no ring (`workshop:test-evidence/plan111-P111-SO-OWN-SHOT-01.json`). Row P111-SO-OWN-SHOT-01 passed, and with it the second half of P110D-OWN-01 (by the session's reading). [Detail](roadmap-bugs-fixed.md#sweep-k4-closes)

## Sweep K7 closes

Moved from roadmap.md on 2026-12-16 (plan 111 sweep K7). Five Verify entries and one Bugs entry closed on the Deck's readings of 2026-12-16, copied line for line as they stood before this sweep. The tall-answer Up fault was found and closed within the day and has no earlier entry.

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106).**
  Nothing answered late on 2026-11-20, and 3 of the 4 watchers read clean on 2026-12-01 (plan 109 block C). **Again 2026-12-14 (plan 111 block M, M4): UNCLEAR.** The help strip is drawn only on the Ollama tab (0 by 0 on Settings), so the fourth watcher could not be read there; the dock moved only at the driver's own tab press and in the frame the bar came (`workshop:test-evidence/plan111-P111-M4-HELP-STRIP-WATCHER.json`). Another setup is planned: a voice-engine job, whose card is on another tab, with the Ollama tab showing. **Again 2026-12-15 (plan 111 block 2b): UNCLEAR.** The first file says COULD NOT RUN (the strip read 0 by 0 at one instant, `workshop:test-evidence/plan111-P111-M4-HELP-STRIP-WATCHER-2b.json`). A second file corrects it: over 10,560 frames the strip is drawn, no change came late (0 late rows), but only 2 bar changes came, both after the driver's own press or a box, where 3 were asked (`workshop:test-evidence/plan111-P111-M4-HELP-STRIP-WATCHER-2b-recorder.json`). **Call 7 stays open (D148): it closes the entry if the fourth watcher is measured and not late. Two of two were on time, and the file's own word is UNCLEAR.** Row **P107-FW-LATE-WATCHERS-01**. Older reads: [Long notes](../roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1).
- ★ `[ui]` **After Clear all data, the message "Plugin data cleared" never showed; "Session cleared" showed instead** — **VERIFY, fixed 2026-12-10 (`93aba29f4`); the text passed on the Deck 2026-12-14 (plan 110 block 11, row P110E-BG2-TOAST-01).**
  A watcher read the toasts every 0.1 s through a wipe: only "Plugin data cleared" showed (about 6.7 s), never "Session cleared". **Still owed:** the pictures at 1, 2 and 4 seconds (the wipe took only 0.4 s, so they were missed), or your word that the watcher is enough. Evidence `workshop:test-evidence/plan110-P110E-BG2-TOAST-01-b11.json`.
- ★ `[chat]` **Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now the header stays on "New chat" and the message reads "You are still on a new chat." The message, the header and the ring passed on the Deck 2026-11-20, and again on 2026-12-01 (plan 109 block B1: toast words, header "New chat", ring on "Opens your chats"; RT reached the broken chat with the same toast; LT from the new-chat spot did nothing in 3 presses, UNCLEAR; `workshop:test-evidence/plan109-P107-A4-CHAT-UNREADABLE-01.json`). Still owed: the route with LT, row **P107-A4-CHAT-UNREADABLE-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#picking-a-chat-from-the-new-chat-spot-when-that-chat-cannot-be-read-returns-to-the-chat-underneath-not-to-the-new-chat-spot).
- ★★ `[ui]` `[first-run]` **On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** — **VERIFY, fixed 2026-11-09 (plan 103), shortened 2026-11-20 (plan 107).**
  With downloads off the box fit on the Deck 2026-11-20 with nothing to scroll (102 words). **Deck 2026-12-02 (plan 109 block W1b, build `063dbbe27`): the downloads-off form PASSES at 83 words** (limit 84), nothing scrolls, every site is named, Cancel installs nothing and the ring comes back on "Install Ollama on this Deck". **Still owed:** the downloads-on form ("Also install the starter models?"), which could not run; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Long notes](../roadmap-details-2.md#on-a-fresh-install-the-starter-models-box-is-taller-than-the-decks-screen-its-title-and-the-line-saying-where-ollama-downloads-from-are-hidden).
- ★ `[ui]` `[ask]` **After bonsAI's own "Close menu & take screenshot", the picture is not offered on reopening until the first D-pad press** — **VERIFY, passed in part on the Deck 2026-12-15 (lane SO, `84cc0f357`, `2ecd63f52`; put back from Done in sweep K6 on the auditor's reading, A5).**
  After the capture and the reopening the offer and the ring were there in the first read, one A attached the picture, and a second reopening held no ring (`workshop:test-evidence/plan111-P111-SO-OWN-SHOT-01.json`). **Still owed:** an ordinary reopening with no capture (the ring should start where it does today). The second half of P110D-OWN-01 waits on that too. Row **P111-SO-OWN-SHOT-01** in [testing-plan-111.md](../testing-plan-111.md). [Earlier detail](roadmap-bugs-fixed.md#sweep-k4-closes)

## Sweep K8 closes

Moved from roadmap.md on 2026-12-16 (plan 111 sweep K8). Eight Verify entries closed on the Deck's readings of 2026-12-16 (blocks V1, V2 and V3), copied line for line as they stood before this sweep.

- ★ `[chat]` **Chat controls that did not react or failed silently** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  A double press on + made two chats, "Sum up this chat" and Delete chat showed no sign of work, and a failure closed with no message. Now each reacts at the press and a failure says so; part passed on the Deck 2026-11-19. **Deck 2026-12-15 (plan 111 block 1Aa):** two clicks at the same instant made one chat (PASS); two clicks 69 ms apart made no second chat, but with nine saved chats the box "You have 10 chats" opened, so the plain case was not met (UNCLEAR; `workshop:test-evidence/plan111-CANCEL1118-CHATS-1Aa.json`). **Still owed:** that second run with eight or fewer chats (row **CANCEL1118-CHATS**). "Sum up this chat" turning busy at the press could not run on the Deck (2026-11-20, 2026-12-01; `workshop:test-evidence/plan109-CANCEL1118-CHATS.json`) and is **closed on tests only, by the maintainer's word of 2026-12-01** (the auditor: "with the back end held silent the button reads Summing up at the press and a second press sends nothing"). [Long notes](../roadmap-details-2.md#chat-controls-that-did-not-react-or-failed-silently).
- ★ `[focus]` `[ui]` **On an answer section taller than the visible chat, the ring's outline runs past the bottom bar, across the "Show details" line and the question box** — **VERIFY, fixed 2026-12-01 (plan 109 lane RO1: `fe3a6c496`, `f7b1e2b49`); was OPEN, found 2026-12-01 on the Deck (plan 109, measurement M-NAMES-2).**
  The ring's outline on a tall section no longer frames the question box, and the section's frame keeps its sides (the wrapper around sections no longer clips them). Seen before the fix on three tall sections (379, 349 and 347 points high); evidence `workshop:test-evidence/plan109-M-NAMES-2.json`. **Deck 2026-12-02: PASS with one UNCLEAR line** (a tall section lined up at its top has its frame fading under the bar; [long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). **Answered 2026-12-14 (board 10, tab 6, D148), in your words: "Still not seeing the difference, just leave it alone".** The frame stays as it is; nothing was changed. **Still owed:** the look check on Main (row QA-LOOK-01), under row **P109-RO1-RING-OUTLINE-01** in [testing-plan-109.md](../testing-plan-109.md).
- ★★ `[reply]` **For a made-up "final boss", the whole answer sits behind a spoiler cover, so the honest "I have no notes" sentence is hidden until tapped** — **VERIFY, passed in part on the Deck 2026-12-15 (lane MB, `43e94266b`, `7af413659`; put back from Done in sweep K6 on the auditor's reading, A5).**
  With no game running and Default spoilers, the "No close match" line stood above the shut cover and nothing about the boss was in plain view (`workshop:test-evidence/plan111-P111-MB-LINE-ABOVE-COVER.json`). **Still owed:** opening and closing the cover, and the walk past the line. Row **P111-MB-FINAL-BOSS-01** in [testing-plan-111.md](../testing-plan-111.md). [Earlier detail](roadmap-bugs-fixed.md#sweep-k4-closes)
- ★ `[ollama]` **Closing the AI models box shows "Local Ollama setup complete / Running connection test." although no setup ran** — **VERIFY, fixed 2026-12-15 (plan 111 lane XT, `d644a2c81`, `9106f301b`); was OPEN, seen on the Deck 2026-12-14 (plan 111 block M, in the checks M7 and M6).**
  The notice now shows only for a setup the person started; it also covers a press that opened a box, and a model pull never gets it. Before, it showed after a pull and after the box was only opened and closed with B (`workshop:test-evidence/plan111-P111-M7-NO-RESPONSE-TEXT.json`, `workshop:test-evidence/plan111-P111-M6-SECOND-PLUGIN-BOX.json`). Proven by tests only. **Deck 2026-12-15 (`workshop:test-evidence/plan111-P111-XT-SETUP-NOTICE-01-d1e.json`):** during a pull, 0 of 67 reads held the notice. **Deck 2026-12-15 (plan 111 block P11a, `workshop:test-evidence/plan111-P111-DW-DOWNLOAD-WORDS.json`):** a pull ended with "qwen2.5:1.5b is ready" and never showed the notice. **Still owed:** the box only opened and closed with B. Row **P111-XT-SETUP-NOTICE-01** in [testing-plan-111.md](../testing-plan-111.md). Before: [Long notes](../roadmap-details-2.md#closing-the-ai-models-box-shows-a-false-setup-complete-notice).
- ★ `[ollama]` `[ui]` **A model Ollama calls "name:latest" (llava-phi3, moondream) was listed and counted twice in the AI models box** — **VERIFY, fixed 2026-12-15 (plan 111 lane TL, `c8e2b02c0`); was OPEN, found on the Deck's own list.**
  Installed, it drew on its own row and again under "Other installed", and the title line counted it and its size twice. Now it is one row. Owes row **P111-TL-LATEST-TWICE** in [testing-plan-111.md](../testing-plan-111.md) (the Deck, with one of the two installed).
- ★ `[ollama]` `[ui]` **Downloading one model from the AI models box is named "Updating AI & models" and ends with "Update finished"** — **VERIFY, fixed 2026-12-15 (plan 111 lane DW, `9be63fbd9`, `050d283e6`, `a97c57c94`); picked 2026-12-15 (D150, board 11, tab 5: A).**
  A plain pull now says "Downloading qwen3:1.7b" while it runs and "qwen3:1.7b is ready" at the end, with the name in the title from start to finish. Passed on the Deck 2026-12-15 for a finished pull and for a cancelled one (`workshop:test-evidence/plan111-P111-DW-DOWNLOAD-WORDS.json`). **Still owed:** a failed pull, which was not made on the Deck (tests only for now). Row **P111-DW-DOWNLOAD-WORDS** in [testing-plan-111.md](../testing-plan-111.md).
- ★ `[ui]` **The sentences the plugin shows used semicolons** — **VERIFY, fixed 2026-12-15 (`a4bd30619`, `2eeef42ed`); the maintainer's pick on board 11, tab 9: "Yes change the semi colons".**
  Sixty places on the screen (notices, model descriptions, the quick start and the back end's own sentences) now use full stops, or a comma where the halves are too short to stand alone. A test stops a semicolon coming back into a shown sentence. **Deck 2026-12-15 (block S3):** the AI models box's closing lines read right (three lines, full stops, none cut) and the About tab has none (`workshop:test-evidence/plan111-P111-NO-SEMICOLONS-s3.json`). **Still owed:** the quick start (the help chip is hidden on this Deck) and a model description (none shows anywhere). Row **P111-NO-SEMICOLONS** in [testing-plan-111.md](../testing-plan-111.md).
- ★ `[voice]` `[ollama]` **A speech-model download pressed again right after a Cancel could fail at once** — **VERIFY, fixed 2026-12-16 (plan 111, `09fb860b8`; tests only); found by reading the code, never seen on the Deck.**
  The library download had this fault (fixed 2026-12-15): a Cancel leaves an error behind that the next download on the same thread reads as a failure at once. The voice model's download and the starter set's speech step ran on that kind of thread too. They now run on a thread of their own, as the library download does. A test fails without the change and passes with it. **Still owed:** one ordinary voice download on the Deck. Row **P111-VOICE-DL-AFTER-CANCEL** in [testing-plan-111.md](../testing-plan-111.md).

## Closed 2026-12-24 (plan 117, Deck block 3)

The full entries as they stood under Verify, word for word, links adjusted. All three rows have since passed: `workshop:test-evidence/plan117-B3-CB-CUT.json` and `workshop:test-evidence/plan117-B3-CB-BROKEN.json`.

- ★★ `[reply]` **Words can vanish from an answer after a cut choice box** — **VERIFY, fixed 2026-12-24 (`1bafcd759` "Words no longer vanish from a long answer after a half-written choice box"); on the first test build; was found 2026-12-24 (planning 116).**
  The same after a Stop or a dropped connection. Owes row **P117-CB-CUT-BOX** in [testing-plan-117.md](../testing-plan-117.md). [Why](../planning/assets/116-bug-facts.md#lane-cb-words-that-vanish-after-a-cut-choice-box-two-stars-worse-than-filed).
- ★ `[reply]` **Covered words showed as plain text after a checklist the AI never closed** — **VERIFY, fixed 2026-12-24 (plan 117, `1e103ea20`); found and fixed on the way the same day.**
  On the first test build. Owes row **P117-CB-BROKEN-CHECKLIST** in [testing-plan-117.md](../testing-plan-117.md).
- ★ `[reply]` **A cover and its words vanished after a choice box the AI never closed** — **VERIFY, fixed 2026-12-24 (plan 117, `ee40cdc07`); found and fixed on the way the same day.**
  On the first test build. Owes row **P117-CB-BROKEN-CHOICES** in [testing-plan-117.md](../testing-plan-117.md).

## Closed 2026-12-24 (plan 117, Deck block 3, second sweep)

The full entries as they stood under Verify, word for word, links adjusted. All four have since passed; the evidence files are in the roadmap's Done lines.

- ★ `[ask]` **Words typed in the question box can be written over** — **VERIFY, fixed 2026-12-24 (plan 117 with 116, `72bdca3cb` "Stop no longer writes over what you have typed since you asked"); on the first test build; was found 2026-12-23 (plan 114).**
  An empty box gets the question back, a box with words keeps them. Owes row **P117-BUGS-1-RA** in [testing-plan-117.md](../testing-plan-117.md).
- ★ `[reply]` **A suggested reply that was stopped sends only its short caption on the round arrow** — **VERIFY, fixed 2026-12-24 (`c79d64468`, `b80642da3` "the round arrow ... asks the whole question"); on the first test build; was found 2026-12-23 (plan 114).**
  Stopped or finished, the arrow now asks the question that was really sent. Owes row **P117-BUGS-1-RA** in [testing-plan-117.md](../testing-plan-117.md).
- ★ `[focus]` **Up out of the bottom buttons from the middle of a long answer throws the page to the answer's end** — **VERIFY, fixed 2026-12-24 (`360579912` "Up from the bottom row keeps the place where you read", `32a3cc4b0`); on the first test build; was found 2026-12-23 (plan 114).**
  Measured before the fix 2900 to 5949 points, 10 of 10, and again 3 of 3 (`workshop:test-evidence/plan117-B1-UP-BOTTOM.json`). Owes row **P117-UP-BOTTOM** in [testing-plan-117.md](../testing-plan-117.md).
- ★ `[reply]` **An answer whose second part fails saves no details, and the live record keeps the error text as the reply** — **VERIFY, fixed 2026-12-24 (`e1b5cec90` "An answer stopped by 'Clear session' keeps its Show details in the chat"; the failed second part by `039449442`); on the first test build; was found 2026-12-23 (plan 114).**
  An answer stopped by "Clear session" keeps its notes card and details in the chat. Owes row **P117-CLEAR-KEEPS** in [testing-plan-117.md](../testing-plan-117.md).

## Closed by the maintainer's looks, moved 2026-12-24

Entries as they stood, then what closed them.

### An unused X-sign style is left in jobLook.ts (closed 2026-12-24)

- ★ `[platform]` **An unused X-sign style is left in `jobLook.ts`** — **VERIFY, fixed 2026-12-01 (plan 109 lane X1, `7e603f49e`); was OPEN, found 2026-11-20 (plan 107 lane X2's second opinion).**
  The unused X-sign style is deleted; a tidy-up, nothing should look different. [Dated notes](roadmap-details-3.md#an-unused-x-sign-style-is-left-in-joblookts). **Still owed:** your eye on the two pictures, that they look the same, row **P109-X1-DEAD-STYLE-01** in [testing-plan-109.md](testing-plan-109.md).

**Closed 2026-12-24:** the download box looks the same before and after: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026, no note.

### While an answer is being written, the page jitters and flickers (closed 2026-12-24)

- ★★★ `[reply]` **While an answer is being written, the page jitters and flickers as it scrolls** — **VERIFY, fixed 2026-12-11 (plan 110; `68141458b`, `0b10dfd1b`); reported 2026-12-10 by the maintainer, in their words: "there a bug while tokens stream in: the scroll jitters and flickers."**
  The page now follows a writing answer line by line instead of in hops every 0.4 seconds, and no longer pulls back when the answer gets shorter for a moment. On the Deck 2026-12-11 (build `928f0c438`), over 150 samples in 15 seconds the page never stepped back, and the longest pause between steps was about 0.43 seconds (row **P110-JITTER-AFTER**, `workshop:test-evidence/plan110-P110-JITTER-AFTER.json`). **Still owed: your eyes on the film.** It also shows two jumps outside the writing: the page goes back 615 px when you press Enter, and settles 360 px up when the answer ends. [Long notes](roadmap-details-3.md#while-an-answer-is-being-written-the-page-jitters-and-flickers-as-it-scrolls-plan-112-third-pass)

**Closed 2026-12-24:** the page moves calmly while an answer is written: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026, no note. Judged from the film of 11 December, which starts after Enter, so the jump at Enter was not part of the question.

## After Enter on Steam's keyboard the keyboard stayed open (closed 2026-12-25, plan 117)

- ★★ `[ask]` **After Enter on Steam's keyboard the keyboard stays open over the answer until B** — **VERIFY, fixed 2026-12-24 (plan 117, `984aa1e76`); on the second test build, not yet tried.**
  Before the fix 3 of 3 (`workshop:test-evidence/plan117-B1-ENTER.json`). A tap on Ask with the keyboard up is cured too.
  Owes row **P117-KE-ENTER** in [testing-plan-117.md](../testing-plan-117.md). A second opinion said go.
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-B4-KE-ENTER.json` (6 of 6) and `plan117-B4-KE-CARD.json`.

## Closed by the Deck rounds of test builds 4 to 8 (2026-12-25, plan 117)

- ★ `[focus]` **Three small highlight faults round the answer being written** — **VERIFY, fixed 2026-12-24 (`75cc56d7d`, `2b0d9a2c5`, `bf0d6f291`); one case FAILED on the Deck, cured since.**
  **P116-FO-PART-STAYS** passed (`workshop:test-evidence/plan117-B3-FO-PART.json`). **P116-FO-RETRY-STAYS** failed for a four-line question (`workshop:test-evidence/plan117-B3-FO-RETRY.json`).
  Cured by `26a1b49e0` and `985652808`: the sum-up and notes lines now stand there before the first word. Owes row **P117-SUMMED-JUMP** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-SUMMED-JUMP.json`.
- ★ `[reply]` **Two more ways broken backticks could leave covered words readable** — **VERIFY, fixed 2026-12-24 (`c82658507`); on the second test build, not yet tried.**
  A line with three backticks and a longer cover, and nine backticks above a cover. Owes row **P117-CV-COVERS** in [testing-plan-117.md](../testing-plan-117.md).
  [Long notes](roadmap-details-closed.md#two-more-ways-broken-backticks-could-leave-covered-words-readable-moved-by-plan-117)
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-CV-COVERS.json`.
- ★★ `[reply]` **A cover holding a code mark such as "noclip" between three backticks ended too early** — **VERIFY, fixed 2026-12-24 (`74d133237`); not yet tried.**
  Owes row **P117-CV-COVERS** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-CV-COVERS.json`.
- ★★ `[reply]` **More shapes of a spoiler cover showed hidden words, or lost the rest of an answer** — **VERIFY, fixed 2026-12-24 (`0bbed3dca`, `bf7d08c3b`, `e10f08edc`, `9865d6512`, `8075dcc09`); not yet tried.**
  Bullets, odd closing marks, a cover never closed in a list, and what the AI is told of an earlier answer. Owes row **P117-CV-COVERS** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-CV-COVERS.json`.
- ★ `[reply]` **A broken status mark before a very long line left "ai-stat" on screen** — **VERIFY, fixed 2026-12-24 (`97cb3e345`); not yet tried.**
  Owes row **P116-MK-MARKS** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-MK-MARKS.json`.
- ★ `[reply]` **The list of steps showed as code while the AI wrote it** — **VERIFY, fixed 2026-12-24 (plan 117, `d0e572640`); found and fixed on the way.**
  On the first test build, which lacks the fix, a scrap was readable for 2.6 s (`workshop:test-evidence/plan117-B3-CB-BROKEN.json`). The fix is on the second build.
  Owes row **P117-LIST-BRACES** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C4-LIST-NO-CODE.json`.
- ★ `[reply]` **A list of steps showed under another chat's answer, with its ticks** — **VERIFY, fixed 2026-12-24 (`7e8ae013b`, `ca6e3d7fa`); not yet tried.**
  One saved list per game was drawn under any chat's newest Strategy answer. Owes row **P117-LIST-OF-CHAT** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-LIST-OF-CHAT.json` (first half failed, cured by `a0bc749d6`) and `workshop:test-evidence/plan117-C6-LIST-BACK.json`.
- ★ `[ask]` **After Stop, a button's short words stayed in the question box** — **VERIFY, fixed 2026-12-24 (`b3677086b`); not yet tried.**
  Seen before the fix on the Deck (`workshop:test-evidence/plan117-B3-RA-REPLY.json`). Owes row **P117-STOP-WORDS** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-STOP-WORDS.json`.
- ★ `[ask]` **Words typed in the question box vanished when something else was asked** — **VERIFY, fixed 2026-12-24 (`26bdf25f5`); not yet tried.**
  Also words typed while a question was on its way out, and words at an early Stop. Owes row **P117-WORDS-STAY** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C4-WORDS-STAY.json`, `workshop:test-evidence/plan117-C4-EXPLAIN.json`, `workshop:test-evidence/plan117-C5-CHOICE-LIT.json`.
- ★ `[reply]` **"Too short" did nothing under Quick** — **VERIFY, fixed 2026-12-24 (`0b3aca118`); not yet tried.**
  It is now asked as Auto, this once. Owes row **P117-TOO-SHORT** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C4-TOO-SHORT.json`.
- ★ `[reply]` **Advice about deleting a game's compatdata often names the wrong folder** — **OPEN, found 2026-12-24 (plan 117), in today's version too.**
  Seen in the PC's answer test.
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-DL-LINE.json`.
- ★ `[reply]` **The waiting line may say "trying another model" while that model is already writing** — **OPEN, found 2026-12-24 (plan 114, lane CW), by reading only.**
  Not seen on the Deck.
  **Closed 2026-12-25:** on paper, the line is gone since `3e1fa1f4a`. No Deck check.
- ★ `[ui]` **With the character on Random, a different character is picked for every answer** — **OPEN, found 2026-12-24 (plan 117).**
  Seen by the helper building the long part.
  **Closed 2026-12-25:** as designed. No change.

## Closed by plan 117's Deck checks, moved 2026-12-26

Each closed on 2026-12-25; the evidence is in its one line under Done in [roadmap.md](../roadmap.md#done-after-v060). The entries as they stood:

- ★ `[platform]` **After Clear all data the plugin wrote no log until it was started again** — **VERIFY, fixed 2026-12-16 (plan 111, `499cedfc3`, `3a0dac548`; tests only); was OPEN, seen on the Deck 2026-12-16 (blocks Wb2 and Wc2).**
  After the wipe the log folder was empty, and still empty about 20 minutes later, although the plugin went on working (`workshop:test-evidence/plan111-P111-W22-WIPE-01.json`, `workshop:test-evidence/plan111-P111-W26-FIRST-ANSWER.json`). The wipe deleted the log file the running log still held open. Now the wipe closes that file, deletes every log, opens it again, and nothing about the log can stop the wipe. **Still owed:** one more wipe on the Deck, then a look at the log folder: it should hold a log with new lines. Row **P111-LOG-AFTER-WIPE** in [testing-plan-111.md](testing-plan-111.md).
- ★ `[ollama]` `[ui]` **On a Deck with no AI model, the one "Suggested" model was dimmed as "Research only" while "Open source only" was on** — **VERIFY, fixed 2026-12-15 (plan 111 lane TL, `c26a33950`); was OPEN, found by the drawer of board 11.**
  With the switch on, only an open-source model is suggested (today `qwen3.5:4b`); with nothing left, "Suggested" is not drawn. Owes row **P111-TL-SUGGESTED-FOSS** in [testing-plan-111.md](testing-plan-111.md) (the Deck).
- ★ `[ollama]` `[ui]` **The PC address box has no name a screen reader can read** — **VERIFY, fixed 2026-12-15 (`1a917b8f6`, `d99a38b13`); was OPEN, seen by the look check 2026-12-15 (block 2b).**
  The box was drawn with an empty label and the words "PC address" above it as plain text. It now carries those words as its name, on the Ollama tab and in the first-run popup. Nothing on screen changes. [Dated notes](roadmap-details-3.md#the-pc-address-box-has-no-name-a-screen-reader-can-read). **Still owed:** the first-run popup's copy of the box (not seen). Row **P111-PC-ADDRESS-LABEL** in [testing-plan-111.md](testing-plan-111.md).
- ★ `[chat]` **A half-ticked list of steps from 0.6.0 was gone after the update** — **VERIFY, fixed 2026-12-24 (`4e7643b22`); not yet tried.**
  Owes row **P117-LIST-UPDATE** in [testing-plan-117.md](testing-plan-117.md).

## Closed by plan 117's height block, moved 2026-12-26

Each closed on 2026-12-26; the evidence is in its one line under Done in [roadmap.md](../roadmap.md#done-after-v060). The entries as they stood:

- ★ `[layout]` **The question box stood 39 points too high over an empty strip after a game was closed** — **VERIFY, fixed 2026-12-25 (`76a4303fd`); new in 0.7.0, never released. Deck check tonight.**
  Seen on the Deck's own screen, 2 of 2 (`workshop:test-evidence/plan117-N-GAP-AFTER-GAME.json`); gone on test build 8 (`workshop:test-evidence/plan117-N-GAP-AFTER-GAME-B8.json`). Rows **P117-H9-*** in [testing-plan-117.md](testing-plan-117.md).
- ★★★ `[layout]` **bonsAI was empty, only the tab bar, after a game ended while it was open** — **VERIFY, fixed 2026-12-25 (`165b814f2`, `7ac7034fa`); new in 0.7.0, never released. Deck check tonight.**
  On test build 8, 1 of 4 times (`workshop:test-evidence/plan117-N-GAP-AFTER-GAME-B8.json`). The check is 16 game ends, rows **P117-H9-*** in [testing-plan-117.md](testing-plan-117.md).
- ★ `[layout]` **Beside a game, with the keyboard open, Steam's lower bar covered the Ask row** — **VERIFY, fixed 2026-12-25 (`165b814f2`). Deck check tonight.**
  Rows **P117-H9-*** in [testing-plan-117.md](testing-plan-117.md).
- ★ `[docs]` **Two pictures in the docs need replacing** — **OPEN, found 2026-12-24 (plan 117).**
  The knowledge library picture shows two home-network addresses (already public on the 0.6.0 page). The AI models picture shows only a window's edge. New pictures at the release.

Found and closed in the same round, so it never stood in the open lists:

- ★★★ `[layout]` **bonsAI was empty when Quick Access opened on another page** — **found 2026-12-25 on the Deck, fixed 2026-12-26 (`db538c9c5`, joined as `0f3349450`, and `c388ab055`).**
  The panel showed only the tab bar and the chat name. Before the fix: empty 3 of 3 without a game and 13 of 13 beside one
  (`workshop:test-evidence/plan117-PIC-EMPTY-NO-GAME.json`, `workshop:test-evidence/plan117-H-H9-PERF-CHAIN.json`). Whether 0.6.0 does it is not known.

## Closed by plan 118's test build 1 on the Deck, moved 2026-12-27

- ★ `[ask]` **"Watcher knights are destroying me" is read by Auto as an ordinary question** — **VERIFY, fixed 2026-12-26 (`ba81c82ee`).**
  "Destroying, killing, wrecking, crushing me" now count as a boss question. Row **T1-AUTO**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`.

- ★ `[ask]` **A way from one place to another was taken for a plain question** — **VERIFY, fixed 2026-12-26 (`b1d7b45bd`).**
  "How do I get from Greenpath to Fungal Wastes?" is a place question in Auto. Row **T1-AUTO**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`.

- ★ `[ask]` **A freeze or crash that happened to you inside the game brought the log card** — **VERIFY, fixed 2026-12-26 (`c51ca850f`).**
  "That ice attack froze me solid" no longer asks for the game's log. Row **T1-AUTO**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`.

- ★ `[ask]` **"My Deck runs hot" got no heat tips, and "save power for the boss" got battery settings** — **VERIFY, fixed 2026-12-26 (`4474c7c8e`, `00464ccd0`).**
  Two of the five gaps above. The heat half is in row **T1-HOT**; the boss half is tests only.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-HOT, `workshop:test-evidence/plan118-T1-HOT.json`. The boss half is tests only.

- ★ `[ask]` **A boss named in the chat you came from still counted after a chat change** — **VERIFY, fixed 2026-12-26 (`d89992dbe`).**
  The buttons now read the open chat. Row **T1-BUTTONS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`.

- ★ `[chat]` **The highlight took 1.65 to 1.89 s to return after the rename box** — **VERIFY, fixed 2026-12-26 (`54eb5a04b`).**
  Was `workshop:test-evidence/plan114-B7F-CM-RETURN-TIME.json`. Row **T1-RENAME**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-RENAME, `workshop:test-evidence/plan118-T1-RENAME.json`.

- ★ `[chips]` **With the game notes off, changed game and back on, the old game's note buttons could show** — **VERIFY, fixed 2026-12-26 (`98a654969`).**
  Row **T1-BUTTONS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`.

- ★ `[chips]` **After you named somebody from a story, a "How do I beat ...?" button could give something away** — **VERIFY, fixed 2026-12-26 (`86be0d201`, `ac201d541`).**
  It says "What should I know about ...?" until you ask how to win, for enemies too (was `workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`). Row **T1-BUTTONS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`.

- ★ `[focus]` **After a language change the highlight was not where it was** — **VERIFY, fixed 2026-12-26 (`c723f6ac3`).**
  Was `workshop:test-evidence/plan117-C4-TABS-LANGUAGE.json`. Row **T1-LANGUAGE**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-LANGUAGE, `workshop:test-evidence/plan118-T1-LANGUAGE.json`.

- ★ `[focus]` **Search landed on a section's title, not on the setting (fourteen results)** — **VERIFY, fixed 2026-12-26 (`1c34d276e`).**
  Was `workshop:test-evidence/plan117-B4-NAMES-SEARCH.json`. A result whose control is not on screen still lands on the title. Rows **T1-SEARCH**, **T1-ONE-STOP**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), rows T1-SEARCH, T1-ONE-STOP, `workshop:test-evidence/plan118-T1-SEARCH.json`, `workshop:test-evidence/plan118-T1-ONE-STOP.json`.

- ★ `[ui]` **The wait line said "the first time takes a minute or two" whenever it had no time on file** — **VERIFY, fixed 2026-12-26 (`d0f7f69b9`).**
  Only when nothing at all is on file. Rows **T1-WAIT-NEW**, **T1-WAIT-FIRST**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), rows T1-WAIT-NEW, T1-WAIT-FIRST, `workshop:test-evidence/plan118-T1-WAIT-NEW.json`, `workshop:test-evidence/plan118-T1-WAIT-FIRST.json`.

- ★ `[ui]` **"Open Permissions" was a white button although nothing was on it** — **VERIFY, fixed 2026-12-26 (`8ada49192`).**
  Gray now (was `workshop:test-evidence/plan117-B4-TABS-JUMP.json`). Row **T1-LOOKS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`. That part of the row passed; the row failed on other lines.

- ★ `[ui]` **The chosen Speech model was another colour than every other choice** — **VERIFY, fixed 2026-12-26 (`0e4339be9`).**
  Was `workshop:test-evidence/plan117-C4-NAMES-LOOK.json`. Row **T1-LOOKS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`. That part of the row passed; the row failed on other lines.

- ★ `[ui]` **Words were cut short on the AI tab's model button** — **VERIFY, fixed 2026-12-26 (`b39ae3d7c`).**
  Now "Open source only" and "Also open-weight models" (was `workshop:test-evidence/plan117-C4-NAMES-LOOK.json`). Row **T1-LOOKS**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`. That part of the row passed; the row failed on other lines.

- ★ `[ui]` **At Text size Large "ready 5 min" was missing from the Waiting and memory line** — **VERIFY, fixed 2026-12-26 (`991277779`).**
  It goes on a second line. Rows **T1-LOOKS**, **T1-HEIGHT**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), rows T1-LOOKS, T1-HEIGHT, `workshop:test-evidence/plan118-T1-LOOKS.json`, `workshop:test-evidence/plan118-T1-HEIGHT.json`. The LOOKS row failed on other lines only.

## Closed by plan 118's test builds 2 and 3 on the Deck, moved 2026-12-27

- ★ `[reply]` **"Show reasoning · 1 s" flashed as a thinking answer ended** — **VERIFY, fixed 2026-12-26 (`d6af2b9f9`).**
  Was 10 of 10 (`workshop:test-evidence/plan117-B1-DEEP-WAITS.json`). **2026-12-26:** "1 s" gone, 6 of 6, but the old time stood over a new answer
  (`workshop:test-evidence/plan118-T1-ONE-SECOND.json`), mended in `6d4535d87`. **Still owed:** row **T2-OLD-TIME**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), rows T2-OLD-TIME, T1-ONE-SECOND, `workshop:test-evidence/plan118-T2-OLD-TIME.json`, `workshop:test-evidence/plan118-T1-ONE-SECOND.json`. No "1 s" flash (6 of 6), and the answer before's time no longer stands over a new one.

- ★ `[ask]` **Stop before any words hands the question back without its picture** — **VERIFY, fixed 2026-12-26 (`e757e2f3f`); found 2026-12-24 (plan 117).**
  Before: The words come back to the box, the picture does not.
  Row **T2-PICTURE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`.

- ★ `[ask]` **A Strategy question about power in a game tells the AI two opposite things** — **VERIFY, fixed 2026-12-26 (`d35581c26`); found 2026-12-26 (plan 118).**
  For "cut power to the laser grid" it was told both that this is not about power and to give power numbers.
  Row **T2-POWER-REAL** looks at the laser grid; the rest is tests only.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-POWER-REAL, `workshop:test-evidence/plan118-T2-POWER-REAL.json`. The rest is tests only.

- ★ `[ask]` **A strategy choice does not keep the question's picture, and sends one that is in the box now** — **VERIFY, fixed 2026-12-26 (`021000054`); found 2026-12-24 (plan 114).**
  **2026-12-25:** typed words now stay in the box at a choice button or "Explain" (`26bdf25f5`; row **P117-WORDS-STAY** passed).
  A picture beside typed words still goes along with the button's question, stays in the box, and can go out a second time.
  Row **T2-PICTURE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`. The leftover, a picture in the box going too, is its own entry.

- ★ `[ask]` **The same words asked again without a picture can send an older question's picture** — **VERIFY, fixed 2026-12-26 (`bdf093cac`); rare, found 2026-12-24 (the auditor).**
  Before: It takes an ask without a picture that failed and was not saved, after an older one with a picture.
  Row **T2-PICTURE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`. The failed-ask path is tests only.

- ★ `[ask]` **Buttons that fill the question box write over typed words** — **VERIFY, fixed 2026-12-26 (`2a422b7c0`, `447dc95c0`); found 2026-12-25 (plan 117).**
  "My own spot", "Too long" and its like, and the suggestions all did it. The typed words come back now.
  Row **T2-KEPT**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-KEPT, `workshop:test-evidence/plan118-T2-KEPT.json`. "My own spot" is tests only.

- ★ `[focus]` **Left from the question while an answer is on its way leaves bonsAI for Steam's side bar** — **VERIFY, fixed 2026-12-26 (`5ba6ae119`); found 2026-12-24 (plan 117).**
  Seen on the Deck (`workshop:test-evidence/plan117-B3-FO-RETRY.json`), first test build.
  Row **T2-STOP-DOWN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-STOP-DOWN, `workshop:test-evidence/plan118-T2-STOP-DOWN.json`.

- ★ `[focus]` **With the panel's focus lost, Down after Ask goes to the paperclip** — **VERIFY, fixed 2026-12-26 (`4fc7327b7`); found 2026-12-25 (plan 117).**
  Before: Not to Stop. An ordinary question does the same (`workshop:test-evidence/plan117-C4-MORE-FOCUS-LOST-COMPARE.json`).
  **2026-12-26:** on 0.7.0 it went to the greyed Ask button, 3 of 3, never to the paperclip (`workshop:test-evidence/plan118-B0-LOST-MENUS.json`).
  Row **T2-STOP-DOWN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-STOP-DOWN, `workshop:test-evidence/plan118-T2-STOP-DOWN.json`.

- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **VERIFY, fixed 2026-12-26 (`d78d59efb`); noted 2026-12-23 (plan 114, lane MN), by reading only.**
  The mode menu was cured earlier (`1463b696c`), the paperclip's menu now.
  Row **T2-PAPERCLIP**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PAPERCLIP, `workshop:test-evidence/plan118-T2-PAPERCLIP.json`.

- ★ `[focus]` **With the panel's focus lost and a character on, Up from the paperclip is likely dead** — **VERIFY, fixed 2026-12-26 (`c99be9944`); found 2026-12-25 (plan 118).**
  Row **T2-PAPERCLIP**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PAPERCLIP, `workshop:test-evidence/plan118-T2-PAPERCLIP.json`.

- ★ `[focus]` **With the panel's focus lost, a slider's knob shows no highlight** — **VERIFY, fixed 2026-12-26 (`580180cc8`); found by reading (plan 116 facts, lane LF).**
  Row **T2-SLIDERS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-SLIDERS, `workshop:test-evidence/plan118-T2-SLIDERS.json`.

- ★ `[focus]` **With the panel's focus lost, the reason under "Sum up" stays hidden** — **VERIFY, fixed 2026-12-26 (`ff5004459`); found by reading (plan 116 facts, lane LF).**
  Row **T2-SESSION**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-SESSION, `workshop:test-evidence/plan118-T2-SESSION.json`.

- ★ `[ollama]` **An Ollama that is there but broken reads "no answer" for good** — **VERIFY, fixed 2026-12-26 (`6e080fa31`, `5cc171498`); found 2026-12-24 (plan 114, lane NB).**
  Before: The words do not tell a silent AI from a broken one.
  Row **T2-BROKEN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-BROKEN, `workshop:test-evidence/plan118-T2-BROKEN.json`.

- ★ `[ollama]` **While the Deck's AI is silent the Ollama tab's button reads "Install Ollama"** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-24.**
  It reads "Repair the AI" now (was `workshop:test-evidence/plan114-B7F-NB-SILENT.json`).
  Row **T2-SILENT**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-SILENT, `workshop:test-evidence/plan118-T2-SILENT.json`.

- ★ `[ollama]` **In the AI models box, a community copy in the PC's list has no "Community copy" tag** — **VERIFY, fixed 2026-12-26 (`6e080fa31`); found 2026-12-24.**
  Was `workshop:test-evidence/plan114-B7I-STOP-FACE.json`.
  Row **T2-PC-COPY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PC-COPY, `workshop:test-evidence/plan118-T2-PC-COPY.json`.

- ★ `[reply]` **A very long paragraph that starts with ** is never cut into parts** — **VERIFY, fixed 2026-12-26 (`6bf26f6a8`); found 2026-12-24 (plan 117).**
  Before: It stays one D-pad stop, however long.
  Row **T2-PARAGRAPH**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PARAGRAPH, `workshop:test-evidence/plan118-T2-PARAGRAPH.json`.

- ★ `[reply]` **A new spoiler cover can come up open because the one before it was** — **VERIFY, fixed 2026-12-26 (`3aca5832e`, `bbe9b7f0c`, `48743e6c2`); found 2026-12-26 (plan 118).**
  The open state of one cover was taken over by the next.
  Row **T2-LIVE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-LIVE, `workshop:test-evidence/plan118-T2-LIVE.json`.

- ★ `[reply]` **A choice list with one closing bracket missing is thrown away** — **VERIFY, fixed 2026-12-26 (`787380237`); found 2026-12-26 (plan 118).**
  2 of 54 answers on this PC. The choices did not come.
  Row **T2-LISTS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`.

- ★ `[reply]` **Three rare leftovers of broken status marks** — **VERIFY, fixed 2026-12-26 (`9cbc3d834`); found 2026-12-23 (plan 114, second opinion on lane SM).**
  The last one: a cover and the words before it left the live screen. [Long notes](../roadmap-details.md#three-rare-leftovers-of-broken-status-marks-moved-by-plan-117)
  Row **T2-LIVE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-LIVE, `workshop:test-evidence/plan118-T2-LIVE.json`.

- ★ `[reply]` **When nothing of an answer had arrived, the chat says "Ollama request failed for model ... Check the Deck plugin log."** — **VERIFY, fixed 2026-12-26 (`24966dde8`); found 2026-12-24.**
  Plain words now, the real error below, and "Ask again".
  Row **T2-NO-ANSWER**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-NO-ANSWER, `workshop:test-evidence/plan118-T2-NO-ANSWER.json`.

- ★ `[reply]` **An answer that is only an unfinished choice menu shows "No response text."** — **VERIFY, fixed 2026-12-26 (`bbc2bc2fd`); found 2026-12-24 (the auditor, number 7).**
  Was seen with the stand-in AI (`workshop:test-evidence/plan114-B7I-N7.json`).
  Row **T2-LISTS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`.

- ★ `[reply]` **An answer can end with a code box of empty power values** — **VERIFY, fixed 2026-12-26 (`7c84b069f`); found 2026-12-25 (plan 117).**
  Before: {"tdp_watts": null, "gpu_clock_mhz": null} under an SD card question, 1 of 5 (`workshop:test-evidence/plan117-C4-AUTO-LONG.json`). Old kind.
  **2026-12-26:** seen again under an answer about a picture (`workshop:test-evidence/plan118-B0-PICTURE.json`).
  Row **T2-POWER**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-POWER, `workshop:test-evidence/plan118-T2-POWER.json`.

- ★ `[reply]` **The raw power line can be read while an answer is written** — **VERIFY, fixed 2026-12-26 (`3569db6e8`, `72692b7de`, `68d92a13f`); found 2026-12-25 (plan 117).**
  Before: {"tdp_watts": 15, "gpu_clock_mhz": 1400} stands there until the end, 11 and 19 seconds, 2 of 2 (`workshop:test-evidence/plan117-C6-JUMP-END.json`). Old.
  Row **T2-POWER**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-POWER, `workshop:test-evidence/plan118-T2-POWER.json`.

- ★ `[reply]` **A broken choice list in a plain question swallows the rest of the answer** — **VERIFY, fixed 2026-12-26 (`bf283f6ea`, `8553681ca`); found 2026-12-25 (plan 117).**
  Before: The shut cover and the last sentence are missing (`workshop:test-evidence/plan117-C4-LIST-SCRAP.json`).
  Row **T2-LISTS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`.

- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **VERIFY, fixed 2026-12-26 (`a61895032`); found 2026-12-23 (plan 114, lane WC).**
  Before: One picture from a capture try is left in the Deck's library (20261223-080419.jpg).
  Row **T2-HOME-PICTURE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-HOME-PICTURE, `workshop:test-evidence/plan118-T2-HOME-PICTURE.json`.

- ★ `[ui]` **With the AI on a PC and nothing answering, the AI models box shows a raw timeout text** — **VERIFY, fixed 2026-12-26 (`6e080fa31`, `88be34a98`); FAILED on the Deck 2026-12-24.**
  Was "Could not list models. RPC timeout after 13000ms: ..." (`workshop:test-evidence/plan114-B7F-NB-PC.json`).
  Row **T2-PC-DEAD**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-PC-DEAD, `workshop:test-evidence/plan118-T2-PC-DEAD.json`.

- ★ `[ui]` **The pop-up of a question mark in the AI models box is cut short with "..."** — **VERIFY, fixed 2026-12-26 (`6e080fa31`); found 2026-12-24.**
  Before: "... so bonsAI cannot tell if this model is installed." Shorter words were needed.
  Rows **T2-PC-DEAD**, **T2-BROKEN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-BROKEN, `workshop:test-evidence/plan118-T2-BROKEN.json`.

- ★ `[ui]` **The connection line cuts its reason off with dots** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-25 (plan 118).**
  Rows **T2-SILENT**, **T2-BROKEN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), rows T2-SILENT, T2-BROKEN, `workshop:test-evidence/plan118-T2-SILENT.json`, `workshop:test-evidence/plan118-T2-BROKEN.json`.

- ★★ `[reply]` **A misspelled closing mark with no opening mark stays readable** — **VERIFY, fixed 2026-12-26 (`6dc67d1f8`, `919e7cb6e`); found 2026-12-24 (plan 117).**
  Row **T2-STATUS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 2 (`6d4535d87`), row T2-STATUS, `workshop:test-evidence/plan118-T2-STATUS.json`.

- ★ `[reply]` **"Look it up" named an old empty Proton folder instead of the one the game uses** — **DONE 2026-12-27** (plan 118, `15f84ebd3`, `87f53801f`; rows T3-FOLDER, T3-FOLDER-OLDER, T3-FOLDER-LEFT, `workshop:test-evidence/plan118-T3-FOLDER.json`, `workshop:test-evidence/plan118-T3-FOLDER-OLDER.json`, `workshop:test-evidence/plan118-T3-FOLDER-LEFT.json`). Found on the Deck by row T2-FOLDER (`workshop:test-evidence/plan118-T2-FOLDER.json`) and fixed the same night. A card drive reads "the SD card", not its long number.

- ★ `[chat]` **"+" saved an empty "New chat" that took one of your ten places** — **DONE 2026-12-27** (plan 118, `70917037a`; rows T3-NEW-CHAT, T3-NEW-CHAT-WHILE, `workshop:test-evidence/plan118-T3-NEW-CHAT.json`, `workshop:test-evidence/plan118-T3-NEW-CHAT-WHILE.json`). A chat is saved with your first question and named after it; the bin is faded on a new one.

- ★★ `[reply]` **On a quick answer with no name to protect, hidden words could be read** — **DONE 2026-12-27** (plan 118, `16ad30369`, `e48580382`, `21578679f`, `30ad94791`, `e10813bed`, `6fc53b0b8`, `1506fd4a8`, `7fe0d1c7e`; rows T3-LOOSE, T3-TEN, T3-ALDUIN, `workshop:test-evidence/plan118-T3-LOOSE.json`, `workshop:test-evidence/plan118-T3-TEN.json`, `workshop:test-evidence/plan118-T3-ALDUIN.json`). Found on the Deck by rows T2-MARKS and T2-LOOSE. A badly written cover now stays one shut cover; words after it can end up inside. The raw mark seen on T3-MARKS is its own entry.

- ★ `[reply]` **"How does it end this time?" was not seen as a question about the ending** — **DONE 2026-12-27** (plan 118, `d421d5de0`; rows T3-END, `workshop:test-evidence/plan118-T3-END.json`). Found on the Deck by row T2-COVERS.

- ★★ `[reply]` **The safety line about deleting could end up inside a code box or under a cover** — **DONE 2026-12-27** (plan 118, `97abb67be`, `e10813bed`; rows T3-SAFETY, `workshop:test-evidence/plan118-T3-SAFETY.json`).

## Closed by plan 118's test build 4 on the Deck, moved 2026-12-27

- ★ `[focus]` **The white frame stayed where a question had been after A moved it** — **VERIFY, fixed 2026-12-27 (`f60173adc`); found on the Deck.**
  It was Steam's frame; a question row draws its own now. The "N earlier" line still has Steam's. **Still owed:** row **T4-ROW-FRAME**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-ROW-FRAME, `workshop:test-evidence/plan118-T4-ROW-FRAME.json`. The "N earlier" line still has Steam's frame.

- ★★ `[reply]` **A boss's name written another way (bold, hyphen, two lines, curly apostrophe) stayed readable** — **VERIFY, fixed 2026-12-27 (`69ea2dd72`, `1857cdc4b`, `fa2c1dc42`, `4fda42c68`, `ab6079d52`, `9579f08b2`, `ed1f5e6d8`, `93a6f6c6f`).**
  Also the summed-up card's warning (`6f696cc27`). Same as 0.7.0 before. **Still owed:** row **T4-NAMES**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-NAMES, `workshop:test-evidence/plan118-T4-NAMES.json`. The summed-up card's warning (`6f696cc27`) is tests only.

- ★ `[reply]` **A hidden boss could be named in the short line the AI writes while it works, or in a new chat name it offers** — **VERIFY, fixed 2026-12-27 (`4ca84cf51`, `8d213b784`).**
  With hidden blocks switched off the line reads [hidden] too, as the thinking does. **Still owed:** rows **T4-STATUS**, **T4-TITLE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), rows T4-STATUS, T4-TITLE, `workshop:test-evidence/plan118-T4-STATUS.json`, `workshop:test-evidence/plan118-T4-TITLE.json`.

- ★ `[reply]` **A raw cover mark and an empty gray box flashed while a badly closed cover was written** — **VERIFY, fixed 2026-12-27 (`3773bb46c`); found on the Deck.**
  Row T3-MARKS saw it for 0.35 s (`workshop:test-evidence/plan118-T3-MARKS.json`); no hidden word was readable. **Still owed:** row **T4-MARKS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`. A box "Code block incoming..." for 0.15 s is its own entry.

- ★ `[ollama]` **A press on "Checking..." could open a 1.5 GB update box nobody asked for** — **VERIFY, fixed 2026-12-27 (`84a9b50a1`, `6a809126d`).**
  The AI tab's button reads "Checking…" until it knows. T3-CHECKING's first half passed, the frozen half failed (`workshop:test-evidence/plan118-T3-CHECKING.json`). **Still owed:** **T4-CHECKING**.
  Still reads "Update the AI" for about 23 s when a silent AI answered within 10 minutes. An AI with no models gets no box on that first press.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-CHECKING, `workshop:test-evidence/plan118-T4-CHECKING.json`. It still reads "Update the AI" for about 23 s when a silent AI answered within 10 minutes.

- ★ `[focus]` **The Accent menu moves the page to its top and starts on Light** — **VERIFY, fixed 2026-12-26 (`fd40340ac`, `492e01ce1`); found 2026-12-25 (plan 117).**
  Was `workshop:test-evidence/plan117-N-PICKER-ACCENT.json`.
  Row **T2-ACCENT**.
  **27 December:** T2-ACCENT failed with the focus kept (`workshop:test-evidence/plan118-T2-ACCENT.json`); mended `943617b00`, **still owed:** **T4-ACCENT**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-ACCENT, `workshop:test-evidence/plan118-T4-ACCENT.json`. Counted as good enough by the session: never at the top again; the first shutting of the menu ends 6.6 points off, and the evidence file reads that as unclear.

- ★ `[ui]` **A question's bubble has never shown that it carried a picture** — **VERIFY, fixed 2026-12-26 (`78362b988`); found 2026-12-24.**
  A small picture sign on its corner. A follow-up line from the box shows it late: a new entry under Bugs.
  Row **T2-SIGN**.
  **27 December:** T2-SIGN failed at text size Tiny (`workshop:test-evidence/plan118-T2-SIGN.json`); mended `160c9480d`, **still owed:** **T4-SIGN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-SIGN, `workshop:test-evidence/plan118-T4-SIGN.json`.

- ★★ `[reply]` **A closing mark stuck to a word can leave hidden words readable** — **VERIFY, fixed 2026-12-26 (`8234cf900`, `8918f7eec`); found 2026-12-25 (plan 117).**
  Words, a mark, more hidden words, then a mark alone. None in the real answers saved on this PC.
  Rows **T2-COVERS**, **T2-MARKS**, **T2-LOOSE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), rows T4-MARKS, T3-LOOSE, `workshop:test-evidence/plan118-T4-MARKS.json`, `workshop:test-evidence/plan118-T3-LOOSE.json`.

- ★★ `[reply]` **A cover on a bullet, then a lone mark four spaces in, can leave words readable** — **VERIFY, fixed 2026-12-26 (`6b61a2e6c`); found 2026-12-25 (plan 117).**
  Row **T2-MARKS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`.

- ★★ `[reply]` **A sentence right beside a second mark inside a cover is missing when you open it** — **VERIFY, fixed 2026-12-26 (`c9edce97b`); found 2026-12-25 (plan 117).**
  Row **T2-MARKS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`.

- ★★ `[reply]` **A line that is only a page tag, right above a cover, can leave the cover open** — **VERIFY, fixed 2026-12-26 (`ae9884384`); found 2026-12-26 (plan 118).**
  Was in 0.7.0: 153 of 200 made-up answers.
  Row **T2-MARKS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`.

- ★★ `[reply]` **A spoiler mark spelled with an underscore draws no cover** — **VERIFY, fixed 2026-12-26 (`0651a5d08`, `ce5e3df7f`); found 2026-12-26 (plan 118).**
  Row **T2-MARKS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`.

- ★ `[ui]` **In the Knowledge base section, the highlight on Update touches the lines above and below** — **VERIFY, fixed 2026-12-26 (`5f6c47984`); found 2026-12-26 (plan 117).**
  Was `workshop:test-evidence/plan117-PIC-KB-SECTION.json`.
  Row **T2-UPDATE-FRAME**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-UPDATE-FRAME, `workshop:test-evidence/plan118-T2-UPDATE-FRAME.json`.

- ★ `[ask]` **The question box could lose your words, or send them twice** — **VERIFY, fixed 2026-12-26; found by the builders (plan 118).**
  Panel closed right after Ask (`032211073`), Stop before it was sent (`8da6e9002`), two quick presses (`ddced1c98`), a waiting question put back
  (`31a5ed626`), a suggestion tapped while you dictate (`9977c8d50`). Rows **T2-ASK-CLOSE**, **T2-STOP-NEW**, **T2-DOUBLE**, **T2-MIC**.
  **27 December:** T2-ASK-CLOSE, -STOP-NEW and -DOUBLE passed (`workshop:test-evidence/plan118-T2-ASK-CLOSE.json`, `workshop:test-evidence/plan118-T2-STOP-NEW.json`, `workshop:test-evidence/plan118-T2-DOUBLE.json`). **Still owed:** **T2-MIC**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), rows T2-ASK-CLOSE, T2-STOP-NEW, T2-DOUBLE, T2-MIC, `workshop:test-evidence/plan118-T2-ASK-CLOSE.json`, `workshop:test-evidence/plan118-T2-STOP-NEW.json`, `workshop:test-evidence/plan118-T2-DOUBLE.json`, `workshop:test-evidence/plan118-T2-MIC.json`.

- ★ `[ui]` **"Dismiss" in the microphone hint is still a white button** — **VERIFY, fixed 2026-12-26 (`eea40f617`); found 2026-12-26 (plan 118).**
  Row **T2-GRAY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-GRAY, `workshop:test-evidence/plan118-T2-GRAY.json`. That part of the row passed; the row failed on other lines.

- ★ `[ui]` **Seen on test build 1: the Developer tab's closed lines ended in dots, a white button, "Rename chat slot"** — **VERIFY, fixed 2026-12-26.**
  `9a1fdec8d`, `26a850105`, `86752924d`, `87dcf6bfd` (seen in `workshop:test-evidence/plan118-T1-LOOKS.json`, `-KIDS.json`, `-RENAME.json`).
  Rows **T2-DEVELOPER**, **T2-GRAY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), rows T2-DEVELOPER, T2-GRAY, `workshop:test-evidence/plan118-T2-DEVELOPER.json`, `workshop:test-evidence/plan118-T2-GRAY.json`. T2-GRAY failed on two other things, which have their own entry.

- ★★ `[reply]` **The Deck's power range and its rule for the AI leak into game answers** — **VERIFY, fixed 2026-12-26 (`0de89555d`, `cf9782fd2`, `a1bb615ca`, `5b744c506`, `bd8202f4c`); found 2026-12-24 (plan 117), today's version too.**
  An answer about a game could carry "TDP 3-15 watts". Those sentences are cut unless the question is about power.
  Row **T2-WATTS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-WATTS, `workshop:test-evidence/plan118-T2-WATTS.json`.

- ★ `[reply]` **"Where is the key?" was answered about the plugin's own screen** — **VERIFY, fixed 2026-12-26 (`21e398ec2`); found 2026-12-25 (plan 117).**
  Row **T2-WATTS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-WATTS, `workshop:test-evidence/plan118-T2-WATTS.json`.

- ★ `[ask]` **Of two crash questions one after the other, only one is kept** — **VERIFY, fixed 2026-12-26 (`3ef1adc03`); found 2026-12-25 (plan 117).**
  Row **T2-CRASH-TWO**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-CRASH-TWO, `workshop:test-evidence/plan118-T2-CRASH-TWO.json`.

## Closed by plan 118's test build 5 on the Deck, and the late rows of build 4, moved 2026-12-27

- ★ `[chat]` **A question asked with no game running is filed under the chat's starting game** — **VERIFY, fixed 2026-12-27 (`543e9dfac`); found 2026-12-26 (plan 118).**
  Chats saved before, and answers holding a spoiler cover, are filed as before. Row **T5-NO-GAME**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-NO-GAME, `workshop:test-evidence/plan118-T5-NO-GAME.json`. That half of the row passed. Its third question failed and has its own entry.

- ★ `[chat]` **At ten chats, a question held for the delete box still makes a "New chat" first** — **VERIFY, fixed 2026-12-27 (`f820b3dea`); found 2026-12-27 (plan 118).**
  The question makes the chat as it is sent. Row **T5-TEN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-TEN, `workshop:test-evidence/plan118-T5-TEN.json`.

- ★ `[chat]` **Stop pressed with another chat open marked that chat "Stopped"** — **VERIFY, fixed 2026-12-27 (`a232afe61`); found 2026-12-27 (plan 118).**
  It also handed that chat the other one's kept words. Row **T5-STOP-ELSEWHERE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-STOP-ELSEWHERE, `workshop:test-evidence/plan118-T5-STOP-ELSEWHERE.json`.

- ★ `[ask]` **"Hornet" does not match "Hornet in Greenpath"** — **VERIFY, fixed 2026-12-26 (`ae303f97d`); found 2026-12-24 (plan 117).**
  Before: The name as typed does not find the longer one.
  Row **T2-PLACE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), rows T2-PLACE, T2-HORNET, `workshop:test-evidence/plan118-T2-PLACE.json`, `workshop:test-evidence/plan118-T2-HORNET.json`.

- ★ `[ask]` **X before any words leaves the question with nothing under it and no "Stopped."** — **VERIFY, fixed 2026-12-27 (`68c9dfeeb`); found 2026-12-27 (plan 118).**
  It now says "Stopped.", as Stop does; 0.7.0 did the same. Row **T5-X-LINE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-X-LINE, `workshop:test-evidence/plan118-T5-X-LINE.json`.

- ★ `[ask]` **"A crash or log question" is said of two questions that are none** — **VERIFY, fixed 2026-12-27 (`4a2675639`); found 2026-12-26 (plan 118).**
  Changing to desktop mode, and being frozen "solid" by an attack. Row **T5-MODE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-MODE, `workshop:test-evidence/plan118-T5-MODE.json`.

- ★ `[focus]` **With the panel's focus lost, "Show reasoning" can land behind the question box** — **VERIFY, fixed 2026-12-26 (`90bd9cb48`); found by reading (plan 116 facts, lane LF).**
  **27 December:** with the focus lost the landing was right on T2- and T4-REASONING; both rows failed on the focus-kept landing
  (`workshop:test-evidence/plan118-T2-REASONING.json`, `workshop:test-evidence/plan118-T4-REASONING.json`). Closes with **T5-REASONING**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`.

- ★ `[focus]` **With the panel's focus lost, Up or B out of opened reasoning is likely dead** — **VERIFY, fixed 2026-12-26 (`195c1d18f`); found 2026-12-25 (plan 118).**
  Row **T2-REASONING**.
  **27 December:** this part matched; row T2-REASONING failed on another part (`workshop:test-evidence/plan118-T2-REASONING.json`). Closes with **T5-REASONING**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`.

- ★ `[focus]` **Coming up into the opened thinking left its last line under "Show details"** — **VERIFY, fixed 2026-12-27 (`e298de96b`, `6df6868fb`); found on the Deck (row T2-REASONING).**
  T4-REASONING failed: with the focus kept the page slid on to the start of the thinking, 3 of 3 (`workshop:test-evidence/plan118-T4-REASONING.json`); with it lost, right.
  The slide came with `e298de96b` and was never released. Mended in `6df6868fb`. **Still owed:** row **T5-REASONING**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`.

- ★ `[ollama]` **With the AI on a PC, the models box heads its list "Installed on this Deck (2)"** — **VERIFY, fixed 2026-12-27 (`44ab2ea17`); found 2026-12-27 (plan 118).**
  The line now names the PC too: checking, no answer or no address. Row **T5-PC-LINE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-PC-LINE, `workshop:test-evidence/plan118-T5-PC-LINE.json`.

- ★ `[ollama]` **The update box is titled "Update Ollama?" while the button says "Update the AI"** — **VERIFY, fixed 2026-12-27 (`7417e7e16`); found 2026-12-27 (plan 118).**
  The messages of that press use the same words. Row **T5-UPDATE-WORDS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-UPDATE-WORDS, `workshop:test-evidence/plan118-T5-UPDATE-WORDS.json`.

- ★ `[reply]` **An answer can show raw "$\rightarrow$"** — **VERIFY, fixed 2026-12-26 (`251d61134`); found 2026-12-25 (plan 117).**
  The wider maths rule (`08f454bc4`) replaced this one; row **T5-MATHS** looks at an arrow.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-MATHS, `workshop:test-evidence/plan118-T5-MATHS.json`.

- ★ `[reply]` **Answers with sums show raw signs like "$35/6$"** — **VERIFY, fixed 2026-12-27 (`08f454bc4`); found 2026-12-26 (plan 118).**
  It reads "35/6"; money and code are left as written. Row **T5-MATHS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-MATHS, `workshop:test-evidence/plan118-T5-MATHS.json`.

- ★ `[reply]` **Sentences about a picture that was not found go under a shut cover** — **VERIFY, fixed 2026-12-27 (`13b3189d3`); found 2026-12-27 (plan 118).**
  They stay outside the cover, also in chats saved earlier. Row **T5-PICTURE-LINE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-PICTURE-LINE, `workshop:test-evidence/plan118-T5-PICTURE-LINE.json`.

- ★ `[reply]` **The Spy's list of lies under Show details is not covered by name** — **VERIFY, fixed 2026-12-27 (`dfc224eb3`); found 2026-12-27 (plan 118).**
  It reads "[hidden]", as the AI's thinking does. Row **T5-SPY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-SPY, `workshop:test-evidence/plan118-T5-SPY.json`.

- ★ `[reply]` **A closing line of backticks can cut off the rest of an answer** — **VERIFY, fixed 2026-12-27 (`5e9d34913`); found 2026-12-26 (plan 118).**
  It happened when the next words held "Options" or "question". Row **T5-CLOSING**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-CLOSING, `workshop:test-evidence/plan118-T5-CLOSING.json`.

- ★ `[reply]` **A stray "</bonsai-spoiler>" tag is printed as words** — **VERIFY, fixed 2026-12-27 (`1df453b7c`); found 2026-12-26 (plan 118).**
  It stays only where taking it out could end a cover early. Row **T5-STRAY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-STRAY, `workshop:test-evidence/plan118-T5-STRAY.json`.

- ★ `[reply]` **With a random character, one question could have two** — **VERIFY, fixed 2026-12-27 (`64e4da3cf`); found 2026-12-27 (plan 118).**
  One wrote the answer, another the waiting lines; the Spy's confession could stay in. As in 0.7.0. Row **T5-CHARACTER**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-CHARACTER, `workshop:test-evidence/plan118-T5-CHARACTER.json`. Counted as passed by the session: "Show details" names no character, so that part of the row was written wrong, and the evidence file reads it as unclear.

- ★ `[ui]` **A finger tap on an underlined word opened the big box, and a second tap asked the AI** — **VERIFY, fixed 2026-12-27 (`3067c531d`, `9c43fd037`); found on the Deck.**
  T4-WORDS failed on one point: both faults are gone, but the short meaning stayed when the tap moved the page, 3 of 3 (`workshop:test-evidence/plan118-T4-WORDS.json`).
  Mended in `9c43fd037`. **Still owed:** row **T5-WORDS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-WORDS, `workshop:test-evidence/plan118-T5-WORDS.json`.

- ★ `[ui]` **Show details still says "Routed <model>" and "tokens"** — **VERIFY, fixed 2026-12-27 (`980a937d9`); found 2026-12-26 (plan 118).**
  "Model" and "word pieces" now, in old answers too, and the dead "prior tries" button is gone. Row **T5-MODEL-WORDS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-MODEL-WORDS, `workshop:test-evidence/plan118-T5-MODEL-WORDS.json`.

- ★★ `[reply]` **A code box left open before a broken list still shows a cover's words in Strategy** — **VERIFY, fixed 2026-12-27 (`e37b271a0`); found 2026-12-26 (plan 118).**
  It was wider: also with lists that work, checklists and plain questions. Row **T5-BOX**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-BOX, `workshop:test-evidence/plan118-T5-BOX.json`.

- ★★ `[reply]` **A boss inside a longer note title, such as "Doopliss (Chapter 4 boss)", stayed readable** — **VERIFY, fixed 2026-12-27 (`08168c485`); found 2026-12-27 (plan 118).**
  Asking about him by name now counts too. In Palworld two names are one fight, so asking how to catch Grizzbolt opens Zoe.
  Rows **T5-DOOPLISS**, **T5-DOOPLISS-NAMED**, **T5-THREE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), rows T5-DOOPLISS, T5-DOOPLISS-NAMED, T5-THREE, `workshop:test-evidence/plan118-T5-DOOPLISS.json`, `workshop:test-evidence/plan118-T5-DOOPLISS-NAMED.json`, `workshop:test-evidence/plan118-T5-THREE.json`.

- ★★ `[reply]` **A small drawing in an answer could hold the plugin still for minutes** — **VERIFY, fixed 2026-12-27 (`9dcce57be`); found 2026-12-27 (plan 118).**
  A row of plus signs and blanks did it: 12 signs took a minute, for each piece that arrived. 0.7.0 has it in five places.
  Row **T5-DRAWING**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-DRAWING, `workshop:test-evidence/plan118-T5-DRAWING.json`.

- ★ `[reply]` **An answer can begin with a stray line, "Checking Hollow Knight about ..."** — **VERIFY, fixed 2026-12-26 (`994896269`); found 2026-12-25 (plan 117).**
  Old, 0.6.0 too.
  Row **T2-CRASH-SIX**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-CRASH-SIX, `workshop:test-evidence/plan118-T2-CRASH-SIX.json`.

- ★ `[ui]` **"Show details" still says Speed, Strategy or Expert** — **VERIFY, fixed 2026-12-26 (`dc59e165a`, `7916cf30c`); found 2026-12-26 (plan 117).**
  The button reads "Auto · boss", "Auto · crash or log" or "Auto · quick question" (board 25).
  Row **T2-DETAILS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-DETAILS, `workshop:test-evidence/plan118-T2-DETAILS.json`.

- ★ `[ui]` **Show details prints code words** — **VERIFY, fixed 2026-12-26 (`7916cf30c`, `1c54fd101`); found 2026-12-24 (planning 116).**
  Before: "wiki_no_patch" and "Embed: 12 ms" read as they stand.
  **2026-12-25:** with the game notes off it says "KB: off", not "Knowledge base (skipped)" (the screen said "Game notes" then) (`workshop:test-evidence/plan117-C5-NOTES-WORDS.json`). Row **P117-NOTES-WORDS** failed on this.
  **27 December:** an old answer's details show the new words, row T2-OLD-CHAT (`workshop:test-evidence/plan118-T2-OLD-CHAT.json`). **Still owed:** **T2-DETAILS**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 4 (`a1be27730`), row T2-DETAILS, `workshop:test-evidence/plan118-T2-DETAILS.json`. The session counts the row as passed: `app_id` stands only in the Developer box, raw on purpose. The evidence file reads it as unclear.

- ★ `[reply]` **A boss's name is covered on the choice buttons but not in a list's title or steps** — **VERIFY, fixed 2026-12-26 (`c5f703cc9`); found 2026-12-24 (plan 117).**
  Before: A gap in the spoiler covers.
  Row **T2-PLACE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T2-PLACE, `workshop:test-evidence/plan118-T2-PLACE.json`. The covers half of the row passed.

- ★★ `[ask]` **Asking about a place counts as naming its boss** — **VERIFY, fixed 2026-12-26 (`ae303f97d`, `6120e8fc5`); found 2026-12-25 (plan 118).**
  Before: "Where do I go in Greenpath?" lets Hornet's name be read. Tried on this PC, not on the Deck.
  Rows **T2-PLACE**, **T2-HORNET**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), rows T2-PLACE, T2-HORNET, `workshop:test-evidence/plan118-T2-PLACE.json`, `workshop:test-evidence/plan118-T2-HORNET.json`.

- ★ `[KB]` **Note cards show "Desktop_mode" and "Steam_input" with the underscore** — **VERIFY, fixed 2026-12-26 (`7f867f6b9`); found 2026-12-25 (plan 117).**
  Seen on a note card (`workshop:test-evidence/plan117-C5-FOLD-CARD.json`), and again on test build 1, which lacked the fix (`workshop:test-evidence/plan118-T1-AUTO.json`).
  Cured after 0.7.0, which shows it. Rows **T2-DETAILS**, **T5-TIP-NAME**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test builds 4 (`a1be27730`) and 5 (`1d9925e9f`), rows T2-DETAILS, T5-TIP-NAME, `workshop:test-evidence/plan118-T2-DETAILS.json`, `workshop:test-evidence/plan118-T5-TIP-NAME.json`.

- ★★ `[reply]` **Of two bosses in one note title, asking about one also opened the other** — **VERIFY, fixed 2026-12-27 (`506064ef4`); found 2026-12-27 (plan 118).**
  Also: a boss now counts as named however he is typed ("king krool", "TT"), and a button never reads "this boss 2.0".

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 5 (`1d9925e9f`), row T5-PAIR, `workshop:test-evidence/plan118-T5-PAIR.json`. The typed spellings and the button words are tests on the PC only.

## Closed by plan 118's test build 7 on the Deck, moved 2026-12-27

- ★ `[ui]` **Delete, rename and open chat, "Sum up" and "Navigation failed" hide the real error** — **VERIFY, fixed 2026-12-27 (`8dfb3f332`); found 2026-12-26 (plan 118).**
  The Search tab's note switch too. **27 December:** T5-ERRORS missed: the delete and rename words were right, but Quick Access slid over them (`workshop:test-evidence/plan118-T5-ERRORS.json`).
  Mended in `a943cb691`: what a box says as it closes now waits about a second. "Note saved" goes the same way.
  **Still owed:** row **T6-NOTICE**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 7 (`9a546bdbb`), row T6-NOTICE, `workshop:test-evidence/plan118-T6-NOTICE.json`. A chat that will not open passed on test build 5, `workshop:test-evidence/plan118-T5-ERRORS.json`.

- ★ `[ui]` **The policy button's frame had no bottom edge, and the shortcut answer named a missing button** — **VERIFY, fixed 2026-12-27 (`08b63af11`); found on the Deck.**
  Both seen by row T2-GRAY (`08b63af11`). T5-GRAY: the shortcut half passed; the frame was still cut in the models box (`workshop:test-evidence/plan118-T5-GRAY.json`).
  The frame is mended in `f4c6c4d31`. **Still owed:** row **T6-GRAY**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 7 (`9a546bdbb`), row T6-GRAY, `workshop:test-evidence/plan118-T6-GRAY.json`. The shortcut half passed on test build 5, `workshop:test-evidence/plan118-T5-GRAY.json`.

- ★★ `[reply]` **Opening the panel again could show a boss's name before the answer's notes had arrived** — **VERIFY, fixed 2026-12-27 (`effaf9e3e`); found 2026-12-27 (plan 118).**
  T6-REOPEN passed: a cover naming two bosses stayed shut (`workshop:test-evidence/plan118-T6-REOPEN.json`).
  **Still owed:** row **T6-REOPEN-OWN**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 7 (`9a546bdbb`), rows T6-REOPEN, T6-REOPEN-OWN, `workshop:test-evidence/plan118-T6-REOPEN.json`, `workshop:test-evidence/plan118-T6-REOPEN-OWN.json`. The highlight half of **T6-REOPEN-OWN** could not be run and is still owed: the plugin never leaves the highlight on a shut cover.

- ★★ `[reply]` **"Suggest as a tip" wrote out what a shut cover hides** — **VERIFY, fixed 2026-12-27 (`fd616dd88`); found 2026-12-27 (plan 118).**
  Into the text meant to be sent in. It now holds what Copy gives. **Still owed:** row **T6-TIP**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 7 (`9a546bdbb`), row T6-TIP, `workshop:test-evidence/plan118-T6-TIP.json`.

- ★★ `[reply]` **A power block with words stuck to its closing mark could leave a boss's name in a code box** — **VERIFY, fixed 2026-12-27 (`9e73247ad`); found 2026-12-27 (plan 118).**
  A fault of the new version that 0.7.0 did not have, found by comparing the two. **Still owed:** row **T6-GLUED**.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 7 (`9a546bdbb`), row T6-GLUED, `workshop:test-evidence/plan118-T6-GLUED.json`.

## Closed by plan 118's test build 8 on the Deck, moved 2026-12-27

- ★ `[focus]` **A on the chat's closed newest question lost the highlight, and its frame was cut** — **VERIFY, fixed 2026-12-27 (`ef6fb2627`, `9f67db066`); found on the Deck.**
  T6-NEWEST missed on build 7: with the focus lost, closing it still lost the highlight (`workshop:test-evidence/plan118-T6-NEWEST.json`).
  Mended in `1d9c26b94`. **Still owed:** row **T6-NEWEST-2** on build 8.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 8 (`474a1037d`), row T6-NEWEST-2, `workshop:test-evidence/plan118-T6-NEWEST-2.json`. Its frame is whole too, seen on test build 7 and again here.

- ★ `[focus]` **An opened note longer than the screen could not be read to its end** — **VERIFY, fixed 2026-12-27 (`81b9dabeb`); found on the Deck.**
  T6-NOTE missed on build 7: the first Down left the box in the same press (`workshop:test-evidence/plan118-T6-NOTE.json`).
  Mended in `d853959aa`. **Still owed:** row **T6-NOTE-2** on build 8.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 8 (`474a1037d`), row T6-NOTE-2, `workshop:test-evidence/plan118-T6-NOTE-2.json`.

- ★★ `[reply]` **Tidy hidden words could stand open in a finished answer** — **fixed 2026-12-27 (`4d5d9b0bd`, `50e7f1caa`); found by a second reader (plan 118).**
  A hidden part on step 10 or in a bullet inside a bullet lost its end mark and ran on to the next one. With the name asked about between them the screen opened it all. 0.7.0 does the same.
**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 9 (`50e7f1caa`), row T6-DEEP-LIST, `workshop:test-evidence/plan118-T6-DEEP-LIST.json`.

## Closed by the last cover mends of 0.7.1, moved 2026-12-27

- ★ `[reply]` **A hidden part in step 10 or later, closed four blanks in, can hide the rest of the answer** — **OPEN, found 2026-12-27 (plan 118).**
  Found while building the next version's cover changes, where 8,000 blanks also cost 25 ms a piece.

**Closed 2026-12-27 (plan 118):** mended in `4d5d9b0bd`, held by a test (`tests/test_covers_beside_broken_marks.py`, "a cover deep in a list ends at its own mark") and passed on the Deck, test build 9 (`50e7f1caa`), row T6-DEEP-LIST with steps 10 and 11, `workshop:test-evidence/plan118-T6-DEEP-LIST.json`. A mark further in than the words of its step still hides the lines below, on purpose.

- ★★ `[reply]` **While an answer was written, hidden words could show for the boss you had asked about** — **VERIFY, fixed 2026-12-27 (`6bacaf60a`, `a1821bdbb`); found by a third reader.**
  A forgotten or stuck end mark put the answer's own words under the cover, and they named him. 0.7.0 does the same.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 11 (`201cd7d62`), row T6-RAN-ON, `workshop:test-evidence/plan118-T6-RAN-ON.json`.

- ★★ `[reply]` **A stuck end mark could open a hidden part in the finished answer** — **VERIFY, fixed 2026-12-27 (`8e969d4be`, `6bacaf60a`); found by a third reader.**
  Only in the new version, never released: 0.7.0 kept it shut. The words below named the boss asked about.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 11 (`201cd7d62`), row T6-RAN-ON, `workshop:test-evidence/plan118-T6-RAN-ON.json`.

- ★★ `[reply]` **A forgotten end mark could open a hidden part in the finished answer** — **VERIFY, fixed 2026-12-27 (`bcfb74301`); found by the comparison.**
  The same as 0.7.0. A hidden part now opens for that name only when its first paragraph holds it, so one real cover
  of 13 that name the boss needs a tap.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 11 (`201cd7d62`), row T6-RAN-ON, `workshop:test-evidence/plan118-T6-RAN-ON.json`.

- ★★ `[focus]` **Up went round in a circle in an answer with an underlined word above a hidden part** — **VERIFY, fixed 2026-12-27 (`d2463b51c`); found on the Deck.**
  The question, the chat's name and the tabs could not be reached going up. 0.7.0 does the same.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 11 (`201cd7d62`), row T6-UP-LOOP, `workshop:test-evidence/plan118-T6-UP-LOOP.json`.

- ★★ `[reply]` **A hidden step could show below one that had opened for the boss asked about** — **VERIFY, fixed 2026-12-27 (`a626f0a33`, `561e1875e`); found by a fourth reader.**
  Numbered steps, each with a hidden part. 0.7.0 does the same in most of them.

**Closed 2026-12-27 (plan 118):** passed on the Deck, test build 12 (`fe5ba3d2d`), row T6-STEPS, `workshop:test-evidence/plan118-T6-STEPS.json`.

## Closed by plan 118's build 10 on the Deck and by reading, moved 2026-12-28

- ★ `[ask]` **A how-to about a setting is called a crash or log question** — **OPEN, found 2026-12-27 (plan 118); built, not in 0.7.1** (`ef5bf69f0`, on `refactor/p118-after`).
  "How do I turn the gyro on in Steam Input?" reads "Auto · crash or log" under Show details (`workshop:test-evidence/plan118-T2-DETAILS.json`).

**Closed:** **DONE 2026-12-27** (plan 118, `ef5bf69f0`; row T7-TIP-WORDS, `workshop:test-evidence/plan118-T7-TIP-WORDS.json`).

- ★ `[chat]` **A finished chat has no "Was this helpful?" while another chat is being answered** — **OPEN, found 2026-12-27 (plan 118); built, not in 0.7.1** (`ebc6297cc`, on `refactor/p118-after`).
  The row comes back when that answer ends or is stopped (`workshop:test-evidence/plan118-T5-STOP-ELSEWHERE.json`).

**Closed:** **DONE 2026-12-27** (plan 118, `ebc6297cc`; row T7-RATE, `workshop:test-evidence/plan118-T7-RATE.json`).

- ★ `[ui]` **The notes list in Settings still hides the real error** — **OPEN, found 2026-12-27 (plan 118); built, not in 0.7.1** (`3576b814a`, on `refactor/p118-after`).
  When a switch or Remove fails there (`useUserNotes.ts`).

**Closed:** **DONE 2026-12-27** (plan 118, `3576b814a`; row T7-NOTE-ERROR, `workshop:test-evidence/plan118-T7-NOTE-ERROR.json`).

- ★★ `[reply]` **With a hidden part in a list, the words after it can show only when the answer ends** — **OPEN, found 2026-12-27 (plan 118); built, not in 0.7.1** (`67ab3518d`, on `refactor/p118-after`).
  When no name is being protected. 18 of 306 saved answers have the shape; seen in the screen code, not on the Deck.

**Closed:** **DONE 2026-12-27** (plan 118, `67ab3518d`; row T7-LIST, `workshop:test-evidence/plan118-T7-LIST.json`).

- ★ `[chat]` **"Sum up this chat" could run for ever if something unexpected breaks** — **OPEN, found 2026-12-27 (plan 118).**
  Only a cancel is caught (`chat_sum_up_job.py`). Read from the code.
  **27 December:** the builder of the next version's small fixes found that it cannot happen.

**Closed:** **CLOSED 2026-12-28, cannot happen** (plan 118). Read from the code by the builder of the small fixes; its proof is `.scratch/p118/54/proof1.py`. No change made.

- ★ `[QA]` **One command to check that a change to the covers opened nothing** — **BUILT, not in 0.7.1** (`f2c33a889`, `7469f0c29`, on `refactor/p118-after`).
  It runs made-up and saved answers through the code before and after. It found a fault of 0.7.1 before the release.

**Closed:** **DONE 2026-12-27** (plan 118, `f2c33a889`, `7469f0c29`, `7881e7ad5`). A tool in the repo, nothing a player sees.

## Closed by plan 118's sheet 8 on the Deck, moved 2026-12-28

- ★★ `[reply]` **Words behind a one-line hidden part go under it when the answer is done** — **VERIFY, fixed 2026-12-28 (`acf56fe48`, `869a2e33b`).**
  Only when the rest of the answer is tidy; else they stay hidden. Row **T8-BEHIND**: **still owed**.

**Closed:** **DONE 2026-12-28** (plan 118; `acf56fe48`, `869a2e33b`; row T8-BEHIND, `workshop:test-evidence/plan118-T8-BEHIND.json`). Only when the rest of the answer is tidy.

- ★★★ `[reply]` `[KB]` **When no note is found for a question, a boss's name is only covered if the AI covers it itself** — **VERIFY, fixed 2026-12-27 and 28 (`cfd524bfa`, `e5e03ed1b`).**
  T7-UNFOUND, -UNFOUND-SO, -UNFOUND-SAFE and T7-NAMED passed (`workshop:test-evidence/plan118-T7-UNFOUND.json`, `workshop:test-evidence/plan118-T7-NAMED.json`).
  A boss the library does not know is hidden only if the AI hides him. **Still owed:** T8-NO-BLINK, -UNFOUND-QUIT, -NO-STORY.

**Closed:** **DONE 2026-12-28** (plan 118; `cfd524bfa`, `e5e03ed1b`; rows T8-UNFOUND, -NO-BLINK, -UNFOUND-QUIT, -NO-STORY, `workshop:test-evidence/plan118-T8-UNFOUND.json`, `workshop:test-evidence/plan118-T8-NO-BLINK.json`, `workshop:test-evidence/plan118-T8-UNFOUND-QUIT.json`, `workshop:test-evidence/plan118-T8-NO-STORY.json`).

- ★ `[ollama]` **Cancel on "Also install the starter models?" still downloads the AI program** — **VERIFY, fixed 2026-12-28 (`b2ae49871`, `9198786d2`), board 28.**
  The box now asks what to install, and Cancel downloads nothing. Row **T8-INSTALL**: **still owed**.

**Closed:** **DONE 2026-12-28** (plan 118; `b2ae49871`, `9198786d2`; row T8-INSTALL, `workshop:test-evidence/plan118-T8-INSTALL-b15.json`).

- ★ `[reply]` **No line shows while the AI thinks without headings, for up to 22 s** — **VERIFY, fixed 2026-12-28 (`481f2af47`), board 28.**
  Its newest line stands under your question. **Still owed:** **T8-THINK**, **-THINK-END**, **-THINK-HEAD**.

**Closed:** **DONE 2026-12-28** (plan 118; `481f2af47`, `0e6e61efd`; rows T8-THINK, -THINK-END, -THINK-HEAD, `workshop:test-evidence/plan118-T8-THINK.json`, `workshop:test-evidence/plan118-T8-THINK-END-b15.json`, `workshop:test-evidence/plan118-T8-THINK-HEAD.json`).

- ★ `[ui]` **A failed word search on the Search tab shows nothing** — **VERIFY, fixed 2026-12-28 (`9baac0528`), board 28.**
  Plain words, the real error and Try again. Row **T8-SEARCH**: **still owed**.

**Closed:** **DONE 2026-12-28** (plan 118; `9baac0528`; row T8-SEARCH, `workshop:test-evidence/plan118-T8-SEARCH.json`).

- ★ `[reply]` **"Save to Desktop" writes the words of a hidden part into the note as plain text** — **VERIFY, fixed 2026-12-28 (`ba8037ebc`, `bf4cfa05f`), your pick.**
  Hidden parts stand between two SPOILER lines. Row **T8-DESKTOP**: **still owed**.

**Closed:** **DONE 2026-12-28** (plan 118; `ba8037ebc`, `bf4cfa05f`; row T8-DESKTOP, `workshop:test-evidence/plan118-T8-DESKTOP.json`).

- ★★ `[chat]` **A chat that cannot be saved lost your question and answer** — **VERIFY, fixed 2026-12-27 (`4c9976c83` to `3b05116a2`); found on the Deck.**
  T7-CHAT-ERROR failed, 2 of 2 (`workshop:test-evidence/plan118-T7-CHAT-ERROR.json`). Old, in 0.7.0 and 0.7.1 too. **Still owed:** **T8-CHAT-ERROR**.

**Closed:** **DONE 2026-12-28** (plan 118; `4c9976c83` to `3b05116a2`, `f9124cd06`; row T8-CHAT-ERROR, `workshop:test-evidence/plan118-T8-CHAT-ERROR-b15.json`).

- ★ `[focus]` **Three Lefts in a row may never leave at three places** — **VERIFY, fixed 2026-12-27 (`1470e07c3`, `2be9adad8`).**
  T7-THREE-LEFTS failed before the fix (`workshop:test-evidence/plan118-T7-THREE-LEFTS.json`). **Still owed:** **T8-THREE-LEFTS**.
  Also to read then: three Lefts on "Helpful", and coming down to "Wrong game or topic" with the focus lost.

**Closed:** **DONE 2026-12-28** (plan 118; `1470e07c3`, `2be9adad8`; row T8-THREE-LEFTS, `workshop:test-evidence/plan118-T8-THREE-LEFTS.json`). Readings on "Helpful" and "Wrong game or topic" **still owed**.

- ★★★★ `[ask]` **Change bonsAI's own settings by asking** — **VERIFY, built 2026-12-28 (boards 27 and 28); English only.**
  A short order is done at once with "Undo"; "where is ..." takes you there; other words get an offer under the answer.
  Rows **T8-SET-***, **-OFFER*** and **-WISH-GAME** in [testing-plan-118.md](testing-plan-118.md): **still owed** until their evidence is filed.
  **T8-SET-ONCE** also needs a second look: its highlight miss is mended (`beb82286f`).

**Closed:** **DONE 2026-12-28** (plan 118; boards 27 and 28; rows T8-SET-ONCE, -OFFER, -SET-LOST, `workshop:test-evidence/plan118-T8-SET-ONCE-b15.json`, `workshop:test-evidence/plan118-T8-OFFER.json`, `workshop:test-evidence/plan118-T8-SET-LOST.json`; all T8-SET rows in testing-plan-118.md). English only.

- ★ `[chat]` **The "Delete chat?" box, or an unsaved question, could come back by itself** — **VERIFY, fixed 2026-12-28 (`5763a2381`, `1e9569f40`).**
  T8-PLUS failed before the fix (`workshop:test-evidence/plan118-T8-PLUS-b15.json`). **Still owed:** **T8-PLUS** and the box.

**Closed:** **DONE 2026-12-28** (plan 118; rows T8-DELETE-BOX and T8-PLUS, `workshop:test-evidence/plan118-T8-DELETE-BOX-b16.json`, `workshop:test-evidence/plan118-T8-PLUS-b16.json`): nine deletes beside a game, no second box.

- ★ `[ui]` **An empty grey frame was left where a button had been** — **VERIFY, fixed 2026-12-28 (`4dee072d6`).**
  T8-GREY failed before the fix (`workshop:test-evidence/plan118-T8-GREY-b15.json`). **Still owed.**

**Closed:** **DONE 2026-12-28** (plan 118; rows T8-GREY and T8-INSTALL-FRAME, `workshop:test-evidence/plan118-T8-GREY-b16.json`, `workshop:test-evidence/plan118-T8-INSTALL-FRAME-b16.json`).
