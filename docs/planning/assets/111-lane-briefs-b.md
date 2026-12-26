# Plan 111 lane briefs, part B: the D-pad, the chats and the screen

Looked up on 2026-12-14 at tip `f8bb8a102` by a read-only helper. Nothing was built, run or changed. **Every fact here
is a starting point, not a promise:** a fix helper re-finds each file and line (`git grep`) before relying on it, and
stops and reports if the thing described is no longer true. Paths are from the repo root. `workshop:x` is
`C:\Users\still\Documents\bonsAI-workshop\x`. Code sizes below are code lines as `scripts/code_line_count.py` counts
them, against `scripts/growth_limits.json`.

**Read this first: four of the thirteen are not what the roadmap says.**
- **Item 4 is already fixed** in code (`93aba29f4`, 2026-12-10, plan 110e BG2). The Bugs entry is stale; it needs a
  Deck look and a move to Verify.
- **Item 6 is almost certainly Steam's own look for a focused control**, not a bonsAI colour. The picture shows the
  ring on it.
- **Item 8 is almost certainly as designed**: the box's table is the Deck's, and the PC's models sit in an "On the PC"
  group under it. The Deck read never scrolled to it.
- **Item 11's first half was fixed after the Deck failure** (`01d131ebd`, `eac603169`, 2026-12-02 05:18 and 05:29;
  the failing Deck run was about 05:00). It has not been re-run on an answer with an underlined word.

Short names used below: "the rig" is the controller rig (`deck_pressButton`, `deck_walkTo`, `deck_readFocus`,
`deck_readPage`); "a walk test" is a test that models Steam's own scroll and visits no stop twice.

---

## 1. Chats menu: Down from New chat skips Rename chat and lands on Delete chat

- **What a person notices:** in the chats menu, Down from "New chat" is said to reach "Delete chat", with "Rename chat"
  and "Sum up this chat" passed over.
- **Cause: not known, and the roadmap's expectation is partly wrong.** The code's design is a two-column grid
  (`src/features/chats/title/chatsMenuModel.ts` lines 62-76): New chat is row 0 column 0, **Rename chat is to its
  right, not below it**. Down from New chat goes to **Sum up this chat** (row 1, column 0), then Delete chat (row 2).
  So "skips Rename" cannot be a bug by that design; only "lands on Delete chat" (two rows down, past Sum up) would be.
  The existing walk test (`ChatsMenu.test.tsx` lines 447-470: Down x5, Right, Down, Left, Down) already pins Down from
  New chat to Sum up, and passes. The evidence file `workshop:test-evidence/plan110-B0-try2.json` records only the A
  presses, not the Down, and the Deck driver may have pressed Down twice, or read "Sum up again" (the entry's label
  after a first summary, `sumUpView.label`) as something else. Most likely places if it is real:
  1. `ChatsMenu.tsx` line 221, `stopEls.current[m.to]?.focus()` (a plain `focus()` inside one container) followed by
     Steam's own move, if Steam also handled the press (then Down would go two rows);
  2. the entry point: the ring enters the menu from the name by transfer (lines 120-141), and the test chat had just
     been made with New chat, so the menu was opened on the new-chat spot where Rename and Delete are greyed (line
     168 `actionOff`);
  3. a rig double press (auto-repeat).
  **A Deck measurement settles it:** open the menu, walk to New chat, press Down once, `deck_readFocus`; do it ten
  times, on the new-chat spot and on a saved chat; write the label after each press.
- **Files a fix would own:** `src/features/chats/title/ChatsMenu.tsx` (217 code lines, no limit listed),
  `chatsMenuModel.ts` (50), `ChatsMenu.test.tsx` (443).
- **Simplest safe fix:** none until measured. If the ring really skips Sum up, make the move through Steam's transfer
  (`takeHolderFocus(navFor(i))`, as the entry does) rather than a plain `focus()`; if the ring lands on Sum up, the
  entry is a wrong expectation and should be closed with the grid drawn in the roadmap line.
- **Changes what a person sees or presses?** No (it makes the menu do what `docs/focus-graph.md` lines 742-747 already say: Up/Down keep the column).
- **Maintainer decision first:** none. (If Rename should be reachable by Down, that is a layout change: needs a drawing.)
- **Deck check:** Down from New chat lands on Sum up this chat every time (and Delete chat after one more Down). The rig
  can do it alone; it needs a chat list and nothing else.
- **Test that should fail without the fix:** none can be written before the measurement shows a wrong landing. If one
  does show, the failing test is a walk test that stands in for Steam's transfer (the existing one uses plain focus
  only), pressing Down from New chat on the new-chat spot and on a saved chat.
- **Suggested helper:** a deck-driver measurement first; then Sonnet high (it is small), Opus medium if the fault is in
  the transfer.
- **Shares files with:** none.

## 2. Show details: A leaves the ring on "Hide details", the first chip is two Downs away, and a long Session list is walked first

Two different things are in this one entry.

- **What a person notices:** (a) after A on "Show details", Down goes to a note block ("From bonsAI's own note") and only
  the second Down reaches the first chip ("Auto · Strategy"); the drawing reaches it in one. (b) With the Session chip
  reached, Down walks every row of a 25-row Session list (about 29 Downs) before it gets out.
- **Cause (a), known, by design:** Down from the Hide details line tries the "From the notes" block first:
  `src/features/answer/transcript/MainTabChatTranscript.tsx` lines 1588-1591 (newest turn) and 1386-1389 (older turn):
  `focusKbNotesBlock(...) || focusChipLadderRow(...) || ...`. The note block is a deliberate stop
  (`buildKbNotesBlockElement.tsx` line 347; `docs/focus-graph.md`, "The 'From the notes' block"). It exists only when
  the answer used a note. Block 5 of the same plan (`workshop:test-evidence/plan110-P110B-PICK-01-b5.json`) had no
  note on its answers and reached the first chip, "Auto · Speed", in **one** Down. **The drawing has no notes block**
  (`docs/demos/mockup-board-9/src/*.js` has no "own note" text), so it never showed this stop. This is a drawing
  that left out a stop that exists, not a code fault.
- **Cause (b), known, by design:** after the last chip row, Down from the Session chip enters the Session box
  (`buildDetailsPanelElement.tsx` lines 294-306, `SessionContextStrip.tsx`), whose rows are one stop each; only the
  first and last rows carry handlers (`SessionContextStrip.tsx` lines 289-290), the middle ones are Steam's own Down.
  A chat with 25 rows is 25 stops. The rows are stops so A can open a turn's details; B closes the whole panel.
- **Files a fix would own:** `src/features/answer/transcript/MainTabChatTranscript.tsx` (**1043 code lines against a
  limit of 1104: 61 to spare**), `src/features/answer/details/SessionContextStrip.tsx` (202),
  `ContextChipLadder.tsx` (309), `buildDetailsPanelElement.tsx` (171).
- **Simplest safe fix:** (a) correct the roadmap line and the runbook ("first chip is one Down, or two when a note
  block is drawn") and, if wanted, add the note block to the drawing; no code. (b) Needs a pick: leave it; or cap the
  Session list's stops (for example the newest ten, then a "Show N more" line, as an open day's list already does,
  `docs/focus-graph.md` "The 'Show N more' line"); or let Down on the Session chip's Sum up button leave the list.
- **Changes what a person sees or presses?** (a) No. (b) Yes (the list or its Down changes). **No drawing exists.**
- **Maintainer decision first:** (a) **Yes-or-no: is the note block meant to be a stop between Hide details and the
  chips?** Recommend yes (A on it opens the note). (b) **A pick:** leave, cap with "Show N more", or skip. (b) must be
  drawn before it is built (the project rule).
- **Deck check:** (a) with a note on the answer, Hide details, Down, Down reaches the first chip, and the same without a
  note in one Down; the rig can do it alone, it needs a boss question that gets a note (any game with notes; Deep Rock
  Galactic was running). (b) Pass depends on the pick; counting Downs from the Session chip to the question box on a
  chat with 25 rows; the rig alone.
- **Test that should fail without the fix:** (a) none (no fix). (b) a walk test over the Session box with 25 rows
  (Steam's scroll modelled, no stop twice) that counts presses from the chip to the dock and asserts the new bound.
- **Suggested helper:** (a) Sonnet medium (documents only). (b) Opus medium after the pick and a drawing; no Deck
  measurement needed first.
- **Shares files with:** none of this list. (Item 11 walks the same answer area but in `answerBubble*`.)

## 3. First Down from the question box while an answer is being written

- **What a person notices:** while an answer is arriving, the first Down from the question box does nothing (the ring
  stays on the box); after the answer ends it works in one press (71 of 71).
- **Cause: very likely known, not proven on the Deck.** `src/features/ask/bar/useMainTabAskBarFocus.ts` line 280:
  `if (isAskInFlight) return focusMicOrStop() || !panelLacksFocus();`. `focusMicOrStop` (lines 222-232) ends in
  `plainHop(btn, "to-mic-or-stop")`, a plain `focus()` onto the Stop button. The Stop button is in the strip, a different
  Steam container from the question box; the strip already registers a Steam node for it (`MainTabUnifiedAskBar.tsx`
  line 745: `<StripNavStop id="ask-mic" ...>`), and the idle path uses it (`focusAskPrimary` lines 214-219:
  `transferHop("ask-primary", ...)` first). The Stop hop skips the transfer. With the page focused, `plainHop` reports
  success even though Steam's ring did not follow (`lostFocusHop.ts` header, step 3), so the handler claims the press and
  nothing moves. This is the exact trap AGENTS.md describes (a plain `focus()` across containers). The existing test
  (`MainTabUnifiedAskBar.boxDown.test.tsx` line 137) checks only `document.activeElement`, which cannot see it.
  Deck evidence: `workshop:test-evidence/plan110-P110-BG3-SEEN.json` (press 1 stayed on the box in both tries).
  **Still unknown:** what the second Down does while text is still arriving (both tries had finished by then), so
  the second half of the roadmap entry needs a slower answer.
- **Files a fix would own:** `src/features/ask/bar/useMainTabAskBarFocus.ts` (152 code lines, no limit listed),
  `MainTabUnifiedAskBar.boxDown.test.tsx` (125). Probably not `MainTabUnifiedAskBar.tsx` (842 code lines against a
  limit of 1131).
- **Simplest safe fix:** in `focusMicOrStop`, call `transferHop("ask-mic", "to-mic-or-stop", () => btn)` first and keep
  the plain hop as the fallback, exactly as `focusAskModeButton` (lines 240-245) and `focusAttachPaperclip` do. Real
  choice: none; leave the `|| !panelLacksFocus()` hold as it is.
- **Changes what a person sees or presses?** Yes in a small way (Down now reaches Stop while an answer is written, as
  the code's own comment and plan 84 always meant). No new drawing needed: it is a repair to the written route
  (`docs/focus-graph.md` "The ask box's strip").
- **Maintainer decision first:** none.
- **Deck check:** with a slow answer streaming (Stop showing), Down from the box puts the ring on Stop in one press and A
  there stops the answer; the second Down while writing is then recorded. The rig can do it alone but needs an answer
  that takes 15 seconds or more: a long question to the bigger model, or a game running.
- **Test that should fail without the fix:** a unit test in `boxDown.test.tsx` that mounts with `isAsking: true`, spies
  on `navFocusRegistry.takeNavFocus` (as the test at line 153 does) and asserts the press goes through Steam's transfer to
  `"ask-mic"`, and that a refused transfer does not make the press claim success. It must fail on today's code, where the
  press only calls `.focus()`.
- **Suggested helper:** Sonnet high (a real judgment about not swallowing the press); Opus medium if a Deck measurement
  first shows the transfer is also refused.
- **Shares files with:** none (item 9 is a different Steam question).

## 4. After Clear all data, "Plugin data cleared" never shows

- **What a person notices:** after the wipe, "Session cleared" appeared and "Plugin data cleared" did not.
- **Cause: known, and already fixed.** The wipe ran the session clear as one of its last steps, and that step always
  showed its own "Session cleared" notice, so Steam showed only the first. `93aba29f4` (2026-12-10, on `experimental`,
  ancestor of the tip) moves the steps into `clearSessionState` with no notice; "Clear session" adds its own, and the
  wipe shows only "Plugin data cleared" (`src/features/settings/useSessionResetActions.tsx` lines 108-120 and 222).
  Its test `useSessionResetActions.test.tsx` counts the notices. The roadmap entry still reads OPEN (written 2026-12-02,
  before the fix).
- **Files a fix would own:** none; **bookkeeping only** (move the Bugs entry to Verify with `93aba29f4`).
- **Simplest safe fix:** none. Needs one Deck look.
- **Changes what a person sees or presses?** No (it restores the message the code always meant).
- **Maintainer decision first:** none.
- **Deck check:** after Clear all data, the one notice "Plugin data cleared" shows (a picture within the 4.5 seconds it
  lives), then the first-time popup. The rig can do it, **but a wipe deletes the Deck's Ollama and models and the browser
  storage** (memory notes: first-run wipe, "Clear all data" deletes the library): it needs the settings backup and the
  put-back from plan 109/110's runbooks, and it needs a pad A on the button (a scripted click did nothing on the Deck,
  `workshop:test-evidence/plan109-CANCEL1118-CLEAR-ALL.json`). Cheapest honest way: ride along with the next planned wipe
  block rather than run one for this.
- **Test that should fail without the fix:** already exists (`useSessionResetActions.test.tsx`, fails with two notices
  without the change). The Deck check is what remains.
- **Suggested helper:** Sonnet medium (bookkeeping), a deck-driver for the wipe when one is scheduled.
- **Shares files with:** none.

## 5. With a game running, + names the new chat after the game; the empty chat file stays on disk

- **What a person notices:** + under a game makes a chat that is called after the game, not "New chat"; it is no longer
  counted and reads "not saved yet" (lane CH1), but its file stays until the person deletes it (Deck 2026-12-02: 9 files,
  8 before).
- **Cause: known, one cause for both symptoms.** The + press calls `createSlot` with the running game's name and no
  question (`src/features/chats/slots/useChatSlots.ts` line 467-476). The back end names a chat with no question after
  the game (`py_modules/backend/chats/chat_slot_service.py` lines 512-531, `heuristic_slot_label`; `create_slot` lines
  647-). The existing "never-used chat deletes itself when you leave it" sweep (decision D42, locked 2026-08-31;
  `useChatSlots.ts` lines 261-275) only recognises a chat whose label is exactly "New chat"
  (`isNewChatNobodyUsed`: `label === "New chat"`). A game-named empty chat is never swept. **Second effect, from the code,
  not seen on the Deck:** the rename after the first question only happens while the label is "" or "New chat"
  (`chat_slot_service.py` line 798), so a chat made by + under a game may stay named after the game after its first
  question. The tests pin the label function: `tests/test_chat_slot_service.py` line 563 asserts
  `heuristic_slot_label("", "Game") == "Game"`, so do not change that function.
- **Files a fix would own:** `src/features/chats/slots/useChatSlots.ts` (379 code lines, no limit listed),
  `useChatSlots.test.ts` (the sweep tests start near line 322). Only if the back end is chosen: `chat_slot_service.py`
  (602 code lines).
- **Simplest safe fix:** in `createSlot` (the + route, no question) pass `label: "New chat"`. `createChatSlot` already
  accepts a label (`chatSlotsApi.ts` lines 167-181). The game still goes in `origin_app_name`. Then the D42 sweep
  removes the empty chat when the person leaves it, and the first question renames it as in a chat made with no game.
  Real choice: old game-named empty chats already on disk stay (a one-off sweep on load is a bigger change; not
  recommended). Do not touch `ensureActiveSlotForAsk` (it passes the question).
- **Changes what a person sees or presses?** Yes, a little: the chats menu lists the new chat as "New chat", and the
  empty chat disappears when left, as D42 already promised. No new drawing is needed (board 8, tab 3 card A drew "not
  saved yet"; D42 is the decision).
- **Maintainer decision first:** **Yes-or-no: remove an empty chat when the person leaves it, with a game running too**
  (plan 109 §17.1 asked "enough, or remove it when you leave it?"). Recommend yes: it is what D42 already says for the
  no-game case.
- **Deck check:** with a game running, + then switch to another chat: the chats list is back to the old count and no new
  chat file remains; and + then a first question gives the chat the question's words as its name. The rig alone can do
  it with a game launched by `deck_launchGame`; it needs a game, and a read of the chat-file count over SSH.
- **Test that should fail without the fix:** in `useChatSlots.test.ts`, with a running game set, + (`createSlot`) then
  `selectSlot(other)` must call `deleteChatSlot` for the empty chat; today it does not (label is the game's name). Add the
  call-shape check: `createChatSlot` receives `label: "New chat"`.
- **Suggested helper:** Sonnet high (the sweep has a history of traps: it must never touch a chat being written into).
- **Shares files with:** none (item 4 is in settings).

## 6. About tab: the "Follow system" dropdown is drawn white among dark controls

- **What a person notices:** in the screenshot the Reply language dropdown is a white bar with dark text; the three link
  buttons beside it are dark.
- **Cause: very likely Steam's own look for a control that holds the ring, not a bonsAI colour.** The picture
  (`workshop:test-evidence/screenshots/plan109-QA-LOOK-01-about.png`) also shows the hint text open under the row, and that
  text is drawn **only while the ring is on the dropdown** (`AboutReplyLanguageSection.tsx` lines 90-125,
  `useRevealWhileRinged`). So the ring was on it. The control is Steam's own `Dropdown` (line 108); the plugin sets no
  colour on it (`aboutTabStyles.ts` lines 80-90 set only width and layout). Steam draws a focused Decky control white.
  **Not yet confirmed:** one picture with the ring on another stop.
- **Files a fix would own:** none expected. (`src/features/about/aboutTabStyles.ts`, 146 code lines, if a style were
  wanted.)
- **Simplest safe fix:** none; close the entry as Steam's focus look, after the one picture. Overriding Steam's colour on a
  focused Decky control would fight Steam and is not recommended.
- **Changes what a person sees or presses?** Only if the maintainer wants it different (yes then; no drawing).
- **Maintainer decision first:** **Yes-or-no: accept white-when-ringed?** (Recommend yes, after the picture shows it dark
  without the ring.)
- **Deck check:** a picture of the About tab with the ring on a link button (the dropdown unringed) shows the dropdown
  dark; the same dropdown ringed shows white. The rig can do it alone (`deck_walkTo`, `deck_captureScreenshot`).
- **Test that should fail without the fix:** none (no code change).
- **Suggested helper:** a deck-driver for one picture; Sonnet medium for the entry.
- **Shares files with:** item 12 is the other "look" question (no shared files).

## 7. Two small things about the download bar

- **What a person notices:** (a) switching to Main during a download, the bar comes about 130 ms after Main is drawn, so
  the question box sits low and then jumps up 56 points; (b) after "Download cancelled" the bar stays about 4 seconds.
- **Cause (a), probable, not measured:** the bar shows only while no card for the job is in sight
  (`src/features/downloads/runningJobs.ts` `barView`, lines 168-178). The card tells the store it is gone only when its
  tab's component unmounts (`JobCard.tsx` lines 55-85, cleanup `noteJobCardSeen(id, false)`), and `runningJobs.ts` line
  97 notes "a tab still sliding away unmounts after the new one mounts". The measured gap is 5 frames
  (`workshop:test-evidence/plan109-P107-FW-LATE-WATCHERS-01.json`: LB at frame 270, Main drawn, bar at frame 275, the
  question box and dock moved 56 points in that frame). The unmount-after-slide link is **not measured**: a Deck
  measurement of when the old tab's card unmounts against the bar's first frame would settle it.
- **Cause (b), known, by design:** `RESULT_MS = 4000` (`runningJobs.ts` line 82, "the drawing's 4 seconds"); the
  "cancelled" result is a quiet one with no button (`knowledgeLibraryJob.ts` line 74). Measured 4.0 s
  (`workshop:test-evidence/plan109-P105-JOB-CARD-ELSEWHERE-01.json`).
- **Files a fix would own:** `src/features/downloads/runningJobs.ts` (162 code lines), `JobCard.tsx` (111), probably the
  place the active tab is known (not found; the fixer reads how `index.tsx` draws the bar). No size limit near.
- **Simplest safe fix:** (a) treat a card whose tab is no longer the current one as out of sight at once, rather than at
  unmount (the bar and the 56-point room then arrive in the same frame as Main); or reserve the 56 points while a job
  runs so nothing jumps. (b) lower `RESULT_MS` for a cancel (a one-line change) or keep.
- **Changes what a person sees or presses?** Yes, slightly (timing of the bar; the end of the cancelled message). The 4
  seconds were drawn on board 5, tab 2; a changed time needs the maintainer's word, not a new drawing.
- **Maintainer decision first:** **two picks:** (a) fix the 130 ms jump or leave? (b) keep 4 seconds after a cancel, or
  shorten (to about 1.5 seconds)? The roadmap says "for the maintainer's eye (not bugs)".
- **Deck check:** (a) a recorder sampling every frame while LB switches from the card's tab to Main: the question box's
  top never changes after Main is drawn. The rig alone can do it with a library download (needs Internet downloads on and
  a download in flight, then Cancel). (b) stopwatch on the cancelled text.
- **Test that should fail without the fix:** (a) a store test: publish a job, mark its card seen, then tell the store
  the tab changed (the new signal) and assert `barView().job` is set in the same turn, with no unmount. (b) a
  `barView(now)` test at the new `RESULT_MS`.
- **Suggested helper:** Sonnet high for (a) after the pick (it touches a shared store the three download cards use); Sonnet
  medium for (b).
- **Shares files with:** none.

## 8. With the AI on a PC, the AI models box lists the Deck's own models

- **What a person notices:** with "where the AI runs" set to the PC (32 models), the box's header read "Installed 2 · 4.3
  GB", and its only table row was the Deck's gemma4:e2b.
- **Cause: probably as designed; the Deck read stopped too early.** The header and table are the Deck's by design
  (`src/features/models/pull-box/PullModelsPcRow.tsx` lines 4-16: Pull and Remove "only ever act on this Deck"). The PC's
  models are meant to come in an "On the PC" group **after** the table (`PullModelsTryOrder.tsx` lines 116-128 and 212-235,
  `pcGroup`), read from the PC by `test_ollama_connection` (`useTryOrderPlaces.ts` lines 225-260), narrowed by the two
  filter switches ("Fits this Deck", "Open source only", both on in the picture). The picture
  (`workshop:test-evidence/screenshots/plan109-P109-P-AI-ON-PC-01-models-box.png`) shows exactly the signs of that: the
  note "These places are for the PC the AI runs on; Pull and Remove act on this Deck" and "3 models in the order are
  hidden by the filters". The list was cut at the first row; nobody scrolled to the group. **Not proven** that the group
  draws on the Deck. A measurement: open the box, scroll to the end, read the group's rows with the filters on and off.
- **Also left behind:** the browser key `bonsai:pc-ip` (`src/shared/storageKeys.ts` line 27, `IP_STORAGE_KEY`) holds the
  typed address (19 characters). It is the plugin's own memory of the address for the field, not a bug; "Clear all data"
  removes it (`clearBonsaiBrowserStorage`). Recommend leaving it.
- **Files a fix would own:** none unless the wording changes: `PullModelsTryOrder.tsx` (268 code lines),
  `src/features/models/pull-box/PullModelsModal.tsx` (not read; where the "Installed 2" header is drawn).
- **Simplest safe fix:** none if the group draws. If the header misleads, reword it with the AI on a PC ("Installed on this
  Deck 2") and add the PC's count.
- **Changes what a person sees or presses?** Only if the header is reworded (yes; draw it first).
- **Maintainer decision first:** **a pick after the read:** keep the header as it is, or say "on this Deck" when the AI runs
  on a PC. **On board 10 this is tab 4, call i1.** `i1-A` (both places named, in the line's own plain
  style) got "Not this" on 14 December with the comment "The count should be styled differently." Two looks were added
  for the same words: `i1-C` (labels quiet, numbers bright and bold) and `i1-D` (each place in its own tag, no taller
  than the line; the tag of the place that answers is lit like the chip that is on in "Try order for"). `i1-B` puts
  the PC's models first and keeps today's top line.
- **THE PICK (2026-12-14, 21:17): `i1-C`,** with the maintainer's note on that card, word for word: "The number needs
  to be in parenthesis". Build: "Installed on this Deck (2) · 4.3 GB" and "On the PC (32) · 253 GB" (the PC's count
  is all its models, the size all of them added up, as the PC reports them); the labels quiet, "(n) · size" bright
  and bold. With the AI on the Deck: "Installed (2) · 4.3 GB" (the planner's reading: brackets in both cases). The
  other reading, "(2 · 4.3 GB)", is shown on the tab and is **not** built unless the maintainer says so. The list's
  order stays as it is (B was not picked). Built right after item 15 by the same helper, since both change the title
  line; see item 15 for where the line sits.
- **Deck check:** with the AI on a PC and its address set, scroll the AI models box to the end: the "On the PC" group lists the
  PC's answering models that pass the filters, with the filters off it lists more; the rig can do it alone but needs a
  second computer running Ollama with models (this PC, 32 models) and the address typed.
- **Test that should fail without the fix:** only if the header is reworded (a `PullModelsModal` render test with the PC
  on). Otherwise none.
- **Suggested helper:** a deck-driver read first; then Sonnet medium if a reword is picked.
- **Shares files with:** none.

## 9. On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens

- **What a person notices:** opening the "Turn on internet downloads?" box, the AI models box, the "Remove knowledge base?"
  box or the notes sheet closes Quick Access; afterwards the ring starts on the tab strip. (Block B4 saw Quick Access come
  back by itself after the AI models box closed.)
- **Cause: not known.** Likely places: (1) Steam itself, on the small screen, where any Decky `showModal` dialog takes
  the screen over Quick Access (then it is not bonsAI's to fix and the only plugin work is the ring: the plugin's
  start-of-open ring claim, `useAskBarInitialRingClaim.ts`, did not place the ring on the question box after the return);
  (2) bonsAI's own boxes calling something that closes the panel; the repo has no call that closes Quick Access (the
  only uses are `OpenQuickAccessMenu` in `src/features/answer/notices/bonsaiReplySurface.ts` line 74 and
  `useSteamSettingsSearch.ts` line 25, both opening); (3) the remount after a modal (the code's own comments say opening any
  Decky modal remounts the plugin, `useSessionResetActions.tsx` lines 130-140). **What would settle it:** open a box that
  is not bonsAI's (another plugin's modal, or any Steam dialog) on the Deck's own screen and see if Quick Access closes
  there too. Plan 109 could not run it: bonsAI is the only plugin installed and no rig tool opens a bare test box
  (`workshop:test-evidence/plan109-M-QAM.json`). A repo-side way to get one: a button on the Developer tab that opens a plain
  `showModal` with an OK, which does not exist yet.
- **Files a fix would own:** unknown until measured. For the test box: the Developer tab's file (not looked up);
  for the ring: `src/features/ask/bar/useAskBarInitialRingClaim.ts`, `askBarRingWatch.ts`.
- **Simplest safe fix:** none yet. If Steam's behaviour: reopen Quick Access after the box closes
  (`Navigation.OpenQuickAccessMenu(QuickAccessTab.Decky)`) and place the ring on the question box; if the plugin's: find the
  call.
- **Changes what a person sees or presses?** Yes if a reopen is added (the panel comes back on its own); that would need
  a drawing or at least the maintainer's word.
- **Maintainer decision first:** after the measurement: **yes-or-no: reopen the panel by itself when a box of ours closes
  it?**
- **Deck check:** with the new bare test box, Quick Access stays open (or comes back) and the ring is on the question box
  after the box closes. The rig cannot make the case alone today; it needs either a second plugin or the Developer-tab test
  box added first (one small lane).
- **Test that should fail without the fix:** none until the cause is known. A reopen would be tested by spying
  `Navigation.OpenQuickAccessMenu` after `showModal`'s close.
- **Suggested helper:** Opus medium, and **a Deck measurement first** (with the test box).
- **Shares files with:** item 3 is the other question-box ring item (`useAskBarInitialRingClaim` is not in item 3's file
  list).

## 10. The Developer tab drifts 7 to 8 points after some page turns (lane DR, held)

- **What a person notices:** with every section open, walking Down, on some page turns the page goes 8 points too far and
  eases back in 52 ms. Hidden inside the 180 ms slide; with the slide off (a game running, or Reduce Motion) it is a
  52 ms settle.
- **Cause: known (measured 2026-12-01, plan 109).** At press 6 the plan fed row 378-458, page at 137.33, pane 430, margins
  118 and 154.7 answers 260; Steam's own glide then eases the page to 252 (evidence
  `workshop:test-evidence/plan109-M-DRIFT-2.json`, press 6: scroll 137.3 to 260.0 in the first frame, then 252.0 over 52
  ms). The roadmap puts it this way: the turn stops early with the row's top on the plan's line, which leaves the button 12
  points under Steam's line, and Steam eases it to 20. In the code, `planTabBodyScroll` returns the band's high edge for a
  row that fits (`src/shared/dpad/tabBodyScrollPlan.ts` lines 92-122, `calmRange` lines 124-130; the band is Steam's
  padding plus 2 points, `EDGE_SLACK_PX`). Why only some presses (5, 8; later 4, 6, 9...) is partly unknown.
- **The known narrow fix (lane DR, not built):** make the plan answer **252 or less** for that input (it answers 260 today),
  with a test in `tabBodyScrollPlan.test.ts` feeding exactly the numbers above (page 137.33, row 378 to 458, pane 430,
  margins 118 and 154.7). The test numbers are in `docs/testing-plan-109.md` line 35 (row P109-DR-DEV-DRIFT-01).
- **The second opinion's reason not to build it (plan 109 S4):** with the slide on nobody can see the 52 ms settle; the
  fix would touch the one file every tab's page turn rests on, and wrong numbers there brought back a page move on nearly
  every press in plans 87 and 89; any change needs P108A-GLIDE-01, -02 and -05 re-run (brief DR,
  `workshop:planning/assets/109-lane-briefs.md` lines 185-198).
- **Files a fix would own:** `src/shared/dpad/tabBodyScrollPlan.ts` (48 code lines, no limit listed),
  `tabBodyScrollPlan.test.ts` (86), and probably not `useTabBodyFocusScroll.ts` (259; AF1 landed there).
- **Simplest safe fix:** the narrow one above, and nothing else.
- **Changes what a person sees or presses?** No (a settle that is hidden today); with the slide off it removes a visible
  8-point settle. No drawing.
- **Maintainer decision first:** **a pick (already asked in plan 109 §17.1):** watch press 6 once with Reduce Motion on,
  then **park the entry or keep it open and build the narrow fix**. Recommend: park (do not build) unless that one watch
  shows a visible flick.
- **Deck check:** eighteen Downs with every section open, read 1.8 s after each: the page's place never moves by more than
  1 point on its own (this was the DR brief's pass line). The rig can do it alone; it needs the Developer tab switched on
  in Settings and "Open all sections" pressed.
- **Test that should fail without the fix:** the one in `tabBodyScrollPlan.test.ts`: the plan fed press 6's numbers must
  answer 252 or less; it answers 260 today. Also keep a bounded walk over the Developer tab's rows with Steam's scroll
  modelled and no stop twice.
- **Suggested helper:** Opus high (this is the file every tab's page turn rests on), with a Fable max read before it lands,
  as plan 109 set.
- **Shares files with:** none in this list.

## 11. An opened ending cover: Up from the first button (and Down from the question into a covered answer)

- **What a person notices:** (a) on a covered ending answer with its cover open and the follow-up showing, Down went
  "tap to hide", then an underlined word ("bench"), then the first button; Up from the first button skipped the word and
  went to "tap to hide" (Deck 2026-12-02, build `063dbbe27`, FAIL). (b) Down from the question into an answer whose cover is
  already open lands on the answer, not on "tap to hide".
- **Cause (a): known, and fixed after that Deck run, not re-run.** `01d131ebd` (2026-12-02 05:18) made Up from the follow-up
  the answer's own entry from below (`focusLastAnswerChunk`) and made an opened cover's "tap to hide" line stand in for the
  section's box going Up (`src/features/answer/bubble/answerBubbleHideLineUp.ts`, `answerBubbleWordsUp.ts` lines 112-125 and
  157-166); `eac603169` (05:29) fixed Up from the line. The Deck run that failed was at about 04:57 to 05:02, before them.
  Tests pin the word case (`MainTabChatTranscript.coveredEndingChoice.test.tsx`, "cover open, Down tap to hide > word > A >
  B, Up B > A > word > tap to hide", and `answerBubbleNavigation.openCoverUp.test.ts`). Plan 109 §17.3 says the fix "passed on
  an answer without a word"; **no Deck run on an answer with a word exists since.** The roadmap entry still reads "the Deck
  retest failed" with no word that two later commits exist.
- **Cause (b): known.** `focusFirstAnswerChunk` (`src/features/answer/bubble/answerBubbleNavigation.ts` lines 294-340) takes
  the first stop only for a **shut** cover: `el.querySelector(".bonsai-spoiler-reveal-target")` (line 319). An **opened**
  cover has no such element; its line is registered in `spoilerFenceRegistry.ts` (`registerOpenCoverHideLine`, lines 166-179,
  `findFirstOpenCoverHideLineIn`). So Down from the question lands on the section's box and the "tap to hide" line, which
  `answerBubbleHideLineUp.ts` says stands where the box would be, is skipped. This is the entry's "Still open".
- **Files a fix would own:** `src/features/answer/bubble/answerBubbleNavigation.ts` (378 code lines; 874 total lines; no limit
  listed), `answerBubbleHideLineUp.ts` (16), and the tests above. `spoilerFenceRegistry.ts` is read, not changed.
- **Simplest safe fix:** (b) in `focusFirstAnswerChunk`, when `first` holds an open cover's hide line at its head
  (`findFirstOpenCoverHideLineIn(first)` with `isCoverAtHead`), land on that line with `focusSpoilerFence`, as the shut-cover
  branch already lands on the reveal target. (a) none; just the Deck run.
- **Changes what a person sees or presses?** Yes, a small one: Down from the question into an opened cover stops on "tap to
  hide" first. That is the route the code's own comment and the Up walk already assume (Down never lands on the box there). No
  new drawing; the route follows the one written in `docs/focus-graph.md`.
- **Maintainer decision first:** **the one the entry names:** is the underlined word's stop part of the covered walk? The
  code now says yes (Down and Up both stop on it), which is the mirror the maintainer's rule D120 item 6 asks for.
  Confirm, or say to leave the words out of covers (a bigger change).
- **Deck check:** on a covered ending answer with the cover open and the follow-up showing, from the question Down lands on
  "tap to hide"; Down, Down, Down reaches the first button, the second, Up retraces; an answer with an underlined word.
  The rig can do it alone with a game and Strategy mode; the earlier tries needed a chat made fresh, covers on, and a
  question that gets an ending ("How does Hollow Knight end?"). **Do not mistake the "no follow-up shown" try (UNCLEAR)
  for a pass.**
- **Test that should fail without the fix:** (b) a transcript walk test: an ending answer with an open cover, Down from the
  question row lands on the "tap to hide" line (stand in for Steam's scroll; no stop twice), then the whole Down and Up walk is
  mirrored. Fails on today's code (lands on `Answer, part 1`).
- **Suggested helper:** Sonnet high for (b) (small, but in the answer walk where mirror rules matter); a deck-driver for (a)
  and (b) together.
- **Shares files with:** none in this list. In the wider backlog, item 12 is in the same `answerBubble*` folder (a different
  file).

## 12. A tall answer section's frame runs under the bottom bar (the leftover)

- **What a person notices:** when a tall section is lined up at its top, its pale frame runs 17 to 33 points below the bar's
  top edge, where the bar covers it; the frame's lower edge is never drawn.
- **Cause: known and as built.** Lane RO1 (`fe3a6c496`) turned Steam's ring off on answer sections and draws the section's own
  2-pixel frame (`src/features/answer/bubble/buildAnswerSections.tsx` lines 110-112 and the frame's style in `answerBubble.ts`), "so the chat's
  scroll box clips it and the sticky bottom bar covers it, like the text". A tall section does not fit, so its lower end is
  under the bar, as its text is. Measured: sections landed at their bottom end end at the bar (351.0 to 351.6 against 351);
  top-aligned ones run to 368.5 and 384.4
  (`workshop:test-evidence/plan109-P109-RO1-TALL-FRAME-01.json`; the picture
  `screenshots/plan109-P109-RO1-TALL-FRAME-01-part3-topaligned-down.png` shows the sides fading into the bar). In the evidence
  the verdict is "PASS ... hidden behind the bar, not drawn over the box".
- **Files a fix would own:** `src/features/answer/bubble/answerBubble.ts` (350 code lines), `buildAnswerSections.tsx` (154). Only
  if the maintainer wants a lower edge drawn.
- **Simplest safe fix:** none. To end the frame at the bar a lower edge would have to be drawn at the bar for a section that
  continues below it, which says "this ends here" for a section that does not. The text is cut the same way.
- **Changes what a person sees or presses?** Only if changed (yes; would need a drawing).
- **Maintainer decision first:** **yes-or-no: fine as is?** Recommend yes; close the entry.
- **Deck check:** none needed; the picture exists.
- **Test that should fail without the fix:** none.
- **Suggested helper:** none (bookkeeper closes the row).
- **Shares files with:** none.

## 13. Two stale pointers in the Verify list

**(a) "In Browse models, 'Type a model name by hand'"** says "Up or Down out of the field and back still fails (in Bugs)".
There is nothing in Bugs for it any more. Lane PB (`419725987`) fixed it, and it **passed on the Deck 2026-12-02** (plan 109
sweep 4, block D2, build `972c807ec`): Up then Down, and Down then Up, from the name field both ended on the field, not the
close x; Steam's keyboard did not open (`docs/archive/roadmap-bugs-fixed.md` lines 4354-4356; evidence
`workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). **What the line should say today:** "Left from the close X steps
to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back now lands on the
field (plan 109 lane PB; passed on the Deck 2026-12-02, row P109-PB-MODELS-BOX-01). The typed-name halves (typing a name and
pulling it) have not run, so row **P107-P1-TYPED-NAME-01** stays open for them." The last half is not checked here: read that row
in `docs/testing-plan-107.md` line 11 before writing it.

**(b) "After you stop an answer, leave that chat and come back"** says "three small gaps are in Bugs". Also fixed and closed
(lane FA: `3fa45d23a`, `eb55ee795`, `2f5797f3c`; **passed on the Deck 2026-12-02, all four lines**, block D2, build `972c807ec`:
Up from the chips landed on the answer twice, Down from Copy reached a chip in one press twice, Left from Copy under the warning
reached "Ask anyway"; `docs/archive/roadmap-bugs-fixed.md` lines 4357-4362; row P109-FA-STOPPED-GAPS-01). **What the line should say
today:** "Down from a stopped answer goes on to the chips and the question box, never back up to Retry; the three small gaps that
followed (Up from the chips, Down from Copy, Left from Copy on a warning) were fixed and passed on the Deck 2026-12-02 (plan 109
lane FA)." Keep the 2026-12-01 note: five of six rounds passed, round a2's answer ended before Stop, so "six of six" is still
not met.

- **Files a fix would own:** `docs/roadmap.md` only (the bookkeeper helper edits it; the guard refuses a Fable edit).
- **Changes what a person sees or presses?** No.
- **Maintainer decision first:** none.
- **Deck check:** none for this item.
- **Suggested helper:** Sonnet medium (the `bookkeeper`).
- **Shares files with:** items 4, 6, 8, 11 and 12 when they close: they all end in a `docs/roadmap.md` edit, so one bookkeeper
  pass at the end of the plan should do them together.

---

## 14. After bonsAI's own "Close menu & take screenshot", the picture is not offered on reopening until the first D-pad press (lane SO)

Added by the planning chat on 2026-12-14, after the lookups above: plan 110's last Deck block filed this bug the same
evening (roadmap.md, Bugs; row **P110D-OWN-01**; `workshop:test-evidence/plan110d-P110D-OWN-01-b11.json` and its two
pictures). The facts below were read at tip `ec285b765`, first by the drawer of board 10's tab 7 and then checked
line by line by the planning chat.

**What happens.** A on "Close menu & take screenshot" closes the paperclip's menu without handing the ring to anything
(`src/features/ask/bar/MainTabAttachMenuPopover.tsx`, `onOKButton`, about lines 205 to 209: `onSelect(item.id)` then
`onRequestClose()`; Up from the first row and B both also call `onFocusPaperclip()`, lines 189 to 193 and 211 to
213). The panel closes for the capture. On reopening, Steam puts the ring on the first suggestion chip, and the ring
watch leaves a ring that is already on a plugin control where it is (`src/features/ask/bar/askBarRingWatch.ts`,
about lines 69 to 80). The picture is found about 0.2 to 0.5 seconds after the panel appears (plan 108f, section
10). The offer then waits, because an offer that arrives while the ring is anywhere in the chip row is held until
the ring leaves the row (`src/features/preset-carousel/FreshScreenshotChip.tsx`, the comment at lines 24 to 27 and
the code at about 106 to 112: `arrivalWaits = newest !== null && ringInside(rowRef.current)`). On the Deck: no offer
in 20.7 seconds with no press; the offer at once after one Down.

**So this is the plan 108f rule working as written, not a broken line.** The maintainer picked that rule (a row never
changes under the ring). What is wrong is only where the ring is when the panel reopens after bonsAI's own capture.

- **Maintainer decision first: yes, board 10, tab 7** (store id `p111-t7`, call m1). `m1-today`: nothing is built and
  the entry closes as designed (3 presses to attach: Down, Up, A). `m1-A`: after bonsAI's own capture the panel
  reopens with the ring on the question box, so the offer shows at once (2 presses: Up, A); the rule stays whole.
  `m1-B`: the offer takes the chip row at once and the ring is moved onto it (1 press: A); this bends the rule, and
  the plugin does not move the ring by itself anywhere else. **Nothing is built without a pick.**
- **Files a fix would own.** For m1-A: `MainTabAttachMenuPopover.tsx` (or the place its `onSelect` for the capture
  item is handled, `src/features/media/useScreenshotBrowser.ts`) and possibly `askBarRingWatch.ts`, so the reopening
  after an own capture puts the ring on the question box. For m1-B: `FreshScreenshotChip.tsx` and the row that hosts
  it (`MainTabPresetRow.tsx`). Neither is near a size limit as far as this look went; measure at go.
- **Changes what a person sees or presses?** Yes (where the ring is on reopening). D-pad work: a Deck measurement
  goes in the task text, and the evidence file above already is one.
- **Deck check (the row's own second half):** a light game at its title screen, the notice switch on, "Read game &
  screenshot context" on. bonsAI's "Close menu & take screenshot"; reopen the panel; press nothing. **Pass:** the
  offer "Attach the screenshot you just took" is on screen within 4 seconds of the panel appearing, the ring is where
  the pick says, and the number of presses to attach matches the pick's card. Two runs. Also once with an ordinary
  reopening (no capture): the ring starts where it does today. Clean up the real screenshot left in the game's folder.
- **Suggested helper:** Opus medium (D-pad).
- **Shares files with:** item 9 (lane QA) only if that one turns out to need a fix in `askBarRingWatch.ts`. No other
  brief names these files.

---

## 15. On the Deck's own screen the AI models box shows one model row at a time (lane MR)

Added by the planning chat on 2026-12-14, evening. Found through the maintainer's comment on board 10, tab 4 ("This
mock-up is broken, I can only see one line below the filters"): the drawing was true to the Deck. **No roadmap entry
exists yet; the first paperwork sweep files it.**

**What a person sees.** The box opens with its title, "Advanced", the top line, two switches, the word chips, "Type a
name", "Try order for" and its note, then the list: the column names and one model row, cut at the bottom, then Done
and Cancel. The rest of the list is seen one row at a time by walking. On an outside screen about seven rows show.

**Evidence (the Deck's own pictures, workshop repo):** `test-evidence/screenshots/plan109-P109-P-AI-ON-PC-01-models-box.png`
(the AI on a PC, 1 December: one row) and `test-evidence/screenshots/plan109-P109-PB2-HEADER-STRIP-01-open.png` (the
AI on the Deck, 2 December: one row and the top of a second). Outside screen:
`test-evidence/plan105-P105-MODELS-BOX-01-top.png` (about seven rows). Not yet counted on today's build: block M, M5.

**Why (read at tip `e28d608ed`, the first fact checked by the planning chat).** The box's body is capped by
`HUB_BODY_MAX_HEIGHT = "min(calc(100vh - 270px), 520px)"` (`src/features/models/OllamaModelsHubModal.tsx`, line 95,
used at line 323; the comment above it explains the 270). On the Deck's own screen that is about 264 points, and the
list gets only what the filters above it leave. Plan 109 lane PB made the ringed row fully visible inside that
window (`src/features/models/pull-box/pullModelsListClearance.ts`); nobody asked whether one row is enough.

- **Maintainer decision first: yes, board 10, tab 4, call n1.** `n1-today`: nothing is built; the entry closes as it
  is (1 model in view). `n1-A`: the tools that narrow the list fold away: "Advanced" on the title's line, the word
  chips and "Type a name" behind one row that opens them (3 models in view on the drawing; one more press to reach
  the words; while the words are open the list is back to today's size). `n1-B`: nothing folds; the top of the box
  scrolls away with the list (7 models in view once the ring is in the list, 1 as the box opens; the two switches and
  the count are out of sight while you are in the list; **the maintainer said "Not this" on 14 December**).
  **Added after the maintainer's comment on `n1-A`** ("Why are 2 toggles taking up the length of the screen? Vertical.
  Space. Is. Valuable."): `n1-C`: as A, and the two switches are only as wide as their words and share one row with
  the folded words (4 models in view on the drawing, 3 at some steps of a walk; the words are 4 presses from
  "Advanced": Down, Right, Right, A). `n1-D`: as C, and the count line sits on the title's line between "AI models"
  and "Advanced" (5 in view, 4 at some steps; the gaps above the list are 2 to 3 points tighter than today's). D does
  not go with a top line that names both places (item 8's `i1-A`, `i1-C`, `i1-D`): that line is then too long for the
  title's line. The switches are drawn in `src/features/models/pull-box/PullModelsFiltersStrip.tsx`, the count line
  in `PullModelsModal.tsx`, their styles in `pull-box/gamepadAndPullModels.ts` (not read for C and D: read at go).
  **Nothing is built without a pick.**
- **THE PICK (2026-12-14, 21:15): `n1-D`.** With item 8's pick (`i1-C`, the number in brackets) the count line names
  both places, which is too long for one line beside the title. The box to build is the one drawn at the top of
  tab 4, "Your two picks, put together" (look `DC` in the board's code): the count sits between "AI models" and
  "Advanced" as two short lines of 15 points inside the title's 32 (first line the two places, second line "Queue"
  and "Offline sizes"); then one row with the two switches at the width of their words, the folded words and the
  model count at the right; then "Try order for"; then the list. That two-line arrangement is the planner's call,
  not a pick; the maintainer may still change it on the tab.
- **The maintainer's rule for the result, word for word:** "And the number of rows on the deck internal screen needs
  to be usable, not just this mockup". **Pass only on the Deck's own screen:** at least four model names whole in
  view at every step of a ten-row walk, and five with the list at its top; with the AI on the Deck and with the AI
  on a PC; at each text size the box answers to. Fewer is a FAIL, never "close enough": the lane goes back for
  another round (fold or tighten more), and after two misses the measured number goes to the maintainer with a new
  drawing. The bar of four and five comes from the drawing; **the maintainer confirmed it on 2026-12-14 ("Yes, that
  bar")**, so it is not the helper's or the session's to loosen.
- **What each would need (the drawer's read of the code; re-check at go).** A is the larger change and the D-pad order
  changes: "Advanced" has to move into the dialog's title, which today is plain text, and the folded row is a new
  stop. B is smaller and keeps the D-pad order: the list stops scrolling by itself and the whole body scrolls instead;
  `pullModelsListClearance.ts` needs reworking, and the column names must stay in view while the list is walked.
- **Files a fix would own:** `OllamaModelsHubModal.tsx`, `pull-box/pullModelsListClearance.ts`, their tests, and
  `docs/focus-graph.md` if a stop is added or moved. Measure the sizes at go.
- **Changes what a person sees or presses?** Yes. Layout and D-pad work: block M's count goes in the task text.
- **Deck check:** the Deck's own screen, the AI on the Deck and then on this PC. Open the box and count the model rows
  whose whole name shows; walk Down ten rows with the film on. **Pass:** the count matches the picked card (give or
  take one for Steam's real font), the ringed row is whole on every press, the column names never cover a row, Done
  and Cancel are in view, Up from the first model returns to the stop above it, and the free-play sweep of the box
  finds every stop once. Then the same on the outside screen when the maintainer is back (block O): still about seven
  rows or more.
- **Suggested helper:** Opus medium.
- **Shares files with:** item 8 (lane MP, where the PC's models sit), same box. MR lands first; MP is cut from the
  new tip. The presses to the first PC model on tab 4's cards are one fewer each if n1-A is picked.

---

## 16. A made-up "final boss": the honest sentence is behind the cover too (lane MB)

Written by the session at go (2026-12-14), because the auditor found that no brief for this lane existed. Read at tip
`233f9bc6b`.

- **The pick (board 10, tab 5, `j1-A`, "A, made safe"):** "Everything the AI wrote stays behind the cover, its honest
  first sentence too. The plugin's fixed line “No close match in my notes…” moves from under the cover to above it, so
  you know before opening. No new words." On the card the line above the cover is in italics, without the dash line.
- **Why not the earlier pick:** the cover is decided from the question before the AI writes
  (`py_modules/backend/spoilers/ending_question_cover.py`, `ending_cover_applies`), and the plugin cannot tell a made-up
  boss from a real one missing from its notes. The cover stays exactly as it is.
- **Where it happens today:** `py_modules/backend/ask/game_ai_request.py` (about line 951) wraps the finished answer with
  `cover_whole_answer`, before the footers. Then `py_modules/backend/knowledge/kb_notes_footers.py` (its last four lines)
  appends one of three fixed lines under it, after a dash: "Not in my notes", "No close match in my notes…", "No notes
  for this game…" (`kb_not_in_notes_notice.py`, about lines 154 to 165 and 802 to 857). At most one shows.
- **Build:** when the answer is one whole-answer ending cover and one of the three lines shows, that line goes above the
  cover, in italics, with no dash, and nothing is added under it. The same for all three lines (the card's title says
  "only the plugin's own line sits above it"; the session's reading, not a separate pick). An answer that is not
  covered whole, or holds an ordinary smaller cover, keeps its line at the bottom as today.
- **Look at before building:** every place that finds or removes these lines by their place at the END of the text (the
  text sent back to the AI as chat history, Copy, Read aloud, the chat summary, `response_verify.py`, the transparency
  record, the screen's own note about the notes): search for the line's words, for the dash pattern and for each
  function in `kb_not_in_notes_notice.py`, and list them in the report. While the answer is still being written nothing
  changes (the line arrives with the finished answer today; say if its arrival above the cover moves the ring or the
  page).
- **D-pad:** the line above the cover becomes the answer's first part. Down from the question must reach the line or
  the cover as the walk's rules say, never skip the cover, and Up must mirror it. Lane CV changes the same walk and
  lands first; cut this lane from the tip after CV.
- **Files it would own:** `kb_notes_footers.py`, `kb_not_in_notes_notice.py`, their tests; a walk test on the screen side.
  `game_ai_request.py` is 794 code lines of 800: no more than 1.
- **Test that fails without the fix:** back end: a made-up final boss question with a "No close match" turn gives text
  that starts with the line and then the cover, with nothing after the cover. Screen: the line is drawn above the
  closed cover and is readable without opening it.
- **Deck check:** "Who is the final boss Grimthak, and how do I beat him?" under Deep Rock Galactic: Survivor (a second
  wording: "How do I defeat the last boss Zorblax?"). **Pass:** the line sits above the closed cover, none of the AI's
  words show, the cover opens and closes, the walk down and up visits each stop once. Control: a real boss question
  with no cover keeps its line (if any) at the bottom.
- **Found by lane CV (2026-12-14), must be handled here:** the follow-up choice under a covered answer hides only when
  the answer STARTS with a cover (`strategyBranchesBehindCover.ts`). With the fixed line above the cover that test
  fails, and the choice, with its spoiler hints, would show under a shut cover. The check must see past the plugin's
  own fixed line. A test for it is part of this lane. Lane CV's walk already treats the line above as its own stop,
  then "tap to hide"; Up mirrors it.
- **Helper:** Opus medium.

---

## Which items share files or a cause

- **One cause, two symptoms:** item 5 (the game-named chat and the leftover file).
- **Same file, different lines:** items 2 and 11 both touch the answer's walk but in different files
  (`MainTabChatTranscript.tsx` vs `answerBubbleNavigation.ts`). Only item 2 is near a size limit
  (`MainTabChatTranscript.tsx`: 1043 code lines against 1104).
- **Items that need no code, only the entry fixed:** 4 (a Deck look), 6, 8 (a Deck read), 12 and 13.
- **Items that need a Deck measurement before anything is built:** 1, 3 (for its second half), 7(a), 9.
- **Items waiting for the maintainer's pick:** 2 (a yes-or-no and a pick), 5, 6, 7, 8, 10, 11, 12.
