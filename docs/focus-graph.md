# The focus graph: a worked example

_Moved out of [AGENTS.md](../AGENTS.md) on 2026-09-21, copied line for line, nothing reworded, to keep the
guide under its size limit. The rules this example follows are in the guide, under **The Steam Deck focus
graph** and **Adding a new control**. This file is the long version: one control, wired end to end, with
every trap it hit on the device written down._

### The "From the notes" block (plan 58 phase 1)

_What AGENTS.md used to say about this example, moved here 2026-09-27:_ One control wired end to end, with every trap it hit on the Steam Deck: where it sits in the walk, what Up and Down do, why it uses `onOKButton` and not `onActivate`, why it is registered in a local map rather than the shared one, and why a finished reply is not `"live"` by the time someone walks up to it. Read it before adding a control that sits between two existing stops: this section.

A new stop under a reply that used a note or a shared troubleshooting tip
(`MainTabChatTranscript.tsx`, `buildKbNotesBlockElement`), one per turn ("live" or an archived
turn's own id). It sits after Show details in the walk, before whatever the utility
row used to reach:

```
Show details (unchanged)
   | Down                              ^ Up
"From the notes" block header   <- new stop, one per turn
   | Down                              ^ Up
whatever Down from the utility row already reached (the chip ladder, a permission hint,
the session context strip)
```

- **Up** hands the ring to Show details, falling back to the thumbs row when a turn has no Show
  details line — the same fallback `ContextChipLadder`'s own `onMoveUpFromLadder` already uses.
- **Down** with the block registered but nothing below it yet reuses exactly what
  `onMoveDownFromUtility` used to call directly; the block is spliced in front of that existing
  target, not a replacement for it.
- **Up from anything below the block also has to reach it** — first Deck rows (NOTES-BLOCK-01)
  found the block reachable walking Down from Show details but skipped walking Up from the
  session context strip, which landed straight back on Show details. Fixed by inserting
  `focusKbNotesBlock(turnKey)` (or, for the live turn, the shared `focusUpPastLiveKbNotesBlock()`)
  ahead of the existing fallback at every one of these call sites: the archived and live chip
  ladder's own `onMoveUpFromLadder`, and the troubleshooting permission-hint row's
  `onMoveUp`. Each mirrors the Down path exactly — same target, opposite direction — rather than
  inventing a new route.
- **The session context strip's own `onMoveUp` needed the turn key right, not just the check.**
  A device rerun (0589565) found Up from that exact row — the collapsed "Session context (N
  turns) ▸ / Clear" line, the control that sits directly under the block on any normal, already
  completed reply — still skipping the block, because the first fix hardcoded the turn key
  `"live"`. A finished reply is not "live" any more by the time a person is sitting on this
  strip: the post-Ask slot reload moves `expandedTurnKey` onto the freshly archived turn's own
  id, and the block re-mounts under that id, not `"live"`. `focusUpPastSessionContextStripKbNotesBlock`
  reads whichever turn is actually expanded (`expandedTurnKey`) instead of assuming, so it finds
  the block wherever it is actually mounted — live, the newest archived turn, or (harmlessly) an
  older one expanded by hand.
- **Not fixed, and out of scope for this control specifically:** walking Up from the question box
  skips every reply row, the block included — a pre-existing gap wider than this one control,
  filed separately by the same Deck row rather than folded into this fix.
- **Left and Right are held** (plan 87, QA-FREE-PLAY-01 with no game running): the block's own
  Focusable returns true on both, so a press of Left on the "Performance" card does not carry the
  ring out of the plugin into Steam's side tab list. Nothing sits to either side of the block. The
  note cards inside an open block are plain text, not stops, so they hold nothing extra.
- **A** (`onOKButton`) or a tap (`onClick`) toggles the body open or closed. No `onActivate` —
  Steam fires it for A too, and wiring both would toggle twice on one press, the same trap the
  Show details line's own comment documents.
- **The row never remounts when toggled.** Only its label and an optional plain `<div>` body
  below it change, so there is nothing to hand the ring back to — unlike a spoiler fence's two
  different elements swapping (`MainTabBonsaiAiMarkdownChunk.tsx`), or the reasoning fold this
  mirrors (`buildReasoningFoldElement.tsx`).
- **Registered in a local module-level map** (`kbNotesBlockEls` in `MainTabChatTranscript.tsx`),
  not `replyStopRegistry.ts`'s `ReplyStopId` — that union is closed and this control's own lane
  could not extend it. A plain `.focus()` is still correct here (not `navFocusRegistry.ts`'s
  `takeNavFocus`): the row is a sibling of Show details and the other reply-row controls inside
  the same turn container, and `replyStopRegistry.ts`'s own `focusRegisteredReplyStop` already
  proves a bare `.focus()` carries Steam's ring correctly among exactly those siblings.
- **Never shows on a reply still hidden behind its own spoiler cover.** Gated on a real, live
  answer: `MainTabBonsaiAiMarkdownChunk.tsx` keeps a module-level tally of every currently-open
  `bonsai-spoiler` fence (`anySpoilerFenceOpen()`), and `MainTabChatTranscript.tsx` subscribes to
  it (`subscribeToSpoilerFenceOpenChange`) so it re-checks the moment a fence opens or closes. A
  plain module tally rather than a prop threaded down from `buildAnswerBubbleElement.tsx` (outside
  this control's own file list) or a `takeNavFocus`-style registry — safe as a single flag today
  because only one turn's answer is ever mounted at a time (`expandedTurnKey`), so "any fence open
  anywhere" and "any fence open on the one turn on screen" are the same fact. The block itself
  still renders in its own usual place after Show details, not literally nested inside the fence's
  own drawn box — true containment would need `buildAnswerBubbleElement.tsx` too.
- **Not yet backed by a device row.** `docs/testing.md` / `docs/testing-manual.md` still owe the
  D-pad walk this section's own rule asks for — recorded here, not skipped silently, because the
  bookkeeper owns those files, not this lane.

### The Text size row (plan 87, F6)

A Settings row of four buttons, Tiny / Small / Normal / Large (`SettingsTabChatTextSizeRow.tsx`), drawn under
Screenshot quality and above Remember what I typed. It is built the way Screenshot quality
is: one `Focusable` with `flow-children="horizontal"` holding four plain buttons.

```
Screenshot quality (Small / Balanced / Best detail)
   | Down                                ^ Up
Text size:   [Tiny]  [Small]  [Normal]  [Large]      Left / Right move along the four
   | Down                                ^ Up
Remember what I typed (toggle)
```

- **Stops:** exactly four, the four buttons. The container and the paragraph above it are not stops.
- **Moves:** Left and Right are not written by hand: the row and its buttons carry no `onMoveLeft` /
  `onMoveRight`, so Steam's own walk decides them and no sideways press can be swallowed. Since the Settings tab
  folded (plan 92 T1, the last section of this file) the row carries `onMoveUp` / `onMoveDown` only, to go to its
  section's line and the next line; the old hand-written links into it are gone with the fold.
- **A** (`onClick`) saves the choice. The saved one is drawn with the lighter fill and `aria-pressed`; the
  words everywhere in the plugin change size at once, nothing reloads, and the ring stays on the button that was pressed.
- **Test:** `SettingsTab.textSizeWalk.test.tsx` lists the tab's stops with the row in it (Developer tab off and
  on): none twice, the three in order between Screenshot quality and Remember what I typed, only Up and Down on
  the row. jsdom has no spatial walk, so the Deck walk (Down through the whole tab, then Up) is the real check.

### The Story spoilers tier row (plan 98, lane B; entry on Default 2026-10-25)

A second row in the Settings tab's Story spoilers section: Hide more / Default / Hide less
(`SettingsTabSpoilerTierRow.tsx`, the row label "How much to hide"), drawn under the "Hide spoilers until I tap"
switch. It is Text size's shape (`SettingsTabChoiceRow.tsx`): one `Focusable` with `flow-children="horizontal"`
holding the three buttons, but each button sits in a `Focusable` of its own (the voice model row's shape), so the
Default one can be a place Steam's ring is sent to.

```
Story spoilers (Strategy mode)        <- the section's line
   | Down                                ^ Up (the switch wrapper's onMoveUp)
Hide spoilers until I tap (toggle)
   | Down (the switch wrapper's onMoveDown: Steam's transfer onto Default)
How much to hide:  [Hide more]  [Default]  [Hide less]     Left / Right move along the three
   | Down (the row's onMoveDown)         ^ Up (Steam's own, to the switch)
Suggestion chips                      <- the next section's line
```

- **Stops:** the switch, then the three buttons. The wrappers and the row's container are not stops.
- **The row is always entered on Default, the middle button** (the maintainer's call on the Deck, 2026-10-25), from
  both sides. Down from the switch: the switch's wrapper carries `onMoveDown`, which is
  `takeNavFocus("spoiler-tier-default")`, Steam's own transfer onto Default's wrapper (the row registers it; a plain
  `focus()` across the two rows would move only the page's focus). **The Up and Down handlers sit on a `Focusable`
  around the switch (`DenseSwitchRow`'s `navOnWrapper`), never on the `ToggleField` itself:** on the Deck
  (2026-10-25, build `87a21fa1`) a Down handler on the `ToggleField` sent the ring to Default and Steam's own move
  then ran anyway and landed on Hide more; a wrapper's handler claims the press. Up from the next line: `useSettingsTabFocus.ts` has an entry (`ENTRY_BUTTON_OF_LAST_ROW`)
  that picks the button marked `data-bonsai-choice-entry`, which is Default. Before this, Steam's own step from the
  switch picked Hide more, and the ring was not seen on any of the three on the Deck.
- **Moves:** the switch has `onMoveUp` (to the section's line) and `onMoveDown` (onto Default); the tier row has
  `onMoveDown` (to the next line). Up from any of the three is Steam's own, to the switch. Left and Right are Steam's
  own too: the row, the wrappers and the buttons carry no `onMoveLeft` / `onMoveRight`. The wrappers carry only
  `onOKButton` (a press saves the pick, as in the voice model row).
- **The ring:** every button wears `bonsai-settings-focus-btn` and `bonsai-settings-focus-inset`, its wrapper
  `bonsai-settings-focus-wrap`, so whichever of the two Steam marks, a white ring is drawn inside the button's edge
  (the voice model row's fix, plan 79). The other choice rows (Screenshot quality, Text size) have no wrappers and
  keep the outside ring; their ring was measured on the Deck (plan 81), so the shared button was not the cause.
- **A** saves the pick; the saved one is drawn with the lighter fill and `aria-pressed`. Nothing reloads.
- **Driver handles:** `[data-bonsai-spoiler-tier-row="true"]`; the buttons' names are "Set spoiler tier to Hide more" /
  "... Default" / "... Hide less"; the entry button is `[data-bonsai-choice-entry="true"]`; the row's strip words are
  `data-bonsai-help-label="How much to hide"`.
- **Tests:** `SettingsTab.spoilerTierWalk.test.tsx` (stops in order, none twice, the handlers, Down from the switch
  and Up from the next line both land on Default, the landing button wears the ring class the stylesheet draws),
  `SettingsTab.folded.test.tsx` (the ends) and `SettingsTab.foldedWalk.test.tsx` (the bounded Down and Up walks under
  Steam's three scroll rules, with Default as the row's stop). jsdom has no spatial walk and no pixels, so the Deck
  walk (Down into the section lands on Default with a visible ring, Left and Right along the three, Down out, Up from
  the next line back onto Default) is the real check.

### The two-button confirm box (plan 96, 2026-10-18)

Every "are you sure?" box (Clear cache, Clear all data, Delete chat, the download notice, Remove knowledge base,
and the AI models screen's try-order, delete-a-model, install, Tier 2 and tick-a-model questions) is
`src/shared/TwoButtonConfirmModal.tsx` on Steam's `ModalRoot`. The maintainer's rule: **Cancel on the right, the
ring always starting on it, the action on the left.**

```
Clear all plugin data?
words ...
[ Clear all data ]   [ Cancel ]      <- the ring opens on Cancel; the left one is Steam's blue primary button
```

- **Order.** The action is first in the page and Cancel second, in one `Focusable` row with
  `flow-children="horizontal"`; the order in the page is the order on screen (no row-reverse).
- **The ring starts on Cancel.** Steam's own first focus lands on the first button (the action), so the box hands
  the ring to Cancel's nav node two frames after it mounts, waiting a few more frames if Steam has not filled the
  node (`takeHolderFocus`, the first-time setup popup's mechanism). Closing the box before then cancels the wait.
- **Left and Right** are handlers on each button's `Focusable` (Steam calls them): Left from Cancel hands the ring to
  the action's nav node, Right from the action hands it back, and Right from Cancel and Left from the action hold
  still. **Up and Down hold still** on both (one row, nothing to reach).
- **A** is `onOKButton`, a tap is `onClick`, one press acts once. **B** is Cancel (`ModalRoot`'s `onCancel`).
- **Look.** The action is `DialogButtonPrimary`, the same blue button as the Beta Notice's "Got it"; Cancel is
  the plugin's frosted glass in the same 32-point shape (`confirmBoxButtons.ts`, since 2026-10-22; before that
  Steam's plain `Button`, which turned solid white under the ring). No red: a removing action is told apart by its words.
- **Test:** `TwoButtonConfirmModal.test.tsx` (Steam's ring modelled in `steamRing.tsx`): left-to-right order, the ring
  found on Cancel, Right holds, Left reaches the action, Up and Down hold, A and B. jsdom cannot show where Steam's
  own first focus lands or what the blue looks like, so the Deck row (P96-CANCEL-RIGHT) is the real check.

### The first-time setup popup (plan 105 D3; was the first-run popup of plan 96 N1)

The one box a new player sees (`FirstRunWhereAiRunsModal.tsx`, opened once by `useDisclaimerAndLocalRuntimeGates.tsx`;
it replaced the Beta Notice box and the old "Where should the AI run?" popup) has two screens, each one column of
stops in Steam's own box (`ModalRoot`). It reuses the Search tab's mechanism (`useSearchNav.ts` and the pure
`searchNav.ts`, through `useFirstRunPopupNav.ts`): every stop is a `Focusable` with its own nav node and all four
move handlers, and every hop is Steam's transfer onto that nav node, never a plain `focus()`, because a row, a text
field and a button are containers of their own for Steam. The one rule that differs from the Search tab: Up from
the top row holds still (a popup has no tab bar above it).

```
first screen                                              PC screen ("Use the AI on my PC")
  AI engine (Ollama)          (locked on, not a stop)
  Answer model                (locked on, not a stop)
[ ] Note-search model         <- top: Up holds            [PC address field] -- Right -> [Find LAN]
[ ] Speech models                                                 |
[ ] Voice engine                                          [Test connection | Ask your first question] [Back]
[Internet downloads      (o)]                                                                          ^ ring starts
        |  Down: OK once the switch is on, Not now before
[OK, install on this Deck] [Use the AI on my PC] [Not now]
                                                  ^ the ring starts here
```

- **The ring starts on the safe button:** Not now on the first screen, Back on the PC screen, two frames after the
  screen is drawn (the character picker's two-frame rule), once per screen.
- **Stops, first screen (7):** the three tick rows that can be unticked, the Internet downloads switch and the three
  foot buttons. The two locked rows are text. Each tick row and the switch is a whole-row Decky `Button` inside its
  `Focusable` (`PopupButton`, look "row"); the switch is the drawn 40-point row, not Steam's taller `ToggleField`,
  because the screen has about 11 points to spare (`firstRunBoxLayout.ts`, the fit test).
- **Up and Down walk the column.** Up from any foot button lands on the switch. Down from the switch lands on OK once
  the switch is on (its save has come back good) and on Not now before, so an A pressed by habit after that Down
  never starts a download the person has not allowed. Down from the foot holds still.
- **Left and Right** move along the foot and hold at both ends; on a tick row and on the switch they hold still. A
  press that goes nowhere still returns true, so Steam never steps on by itself.
- **A** is `onOKButton` on the stop's `Focusable` and a tap is `onClick`, with the Search tab's press guard (a click
  within 400 ms of an A is the same press). A on a tick row ticks or unticks it (the speech models and the voice
  engine together); A on the switch switches it and saves; A on **grey OK** moves the ring to the switch (Steam's
  transfer) and does nothing else; A on OK starts the setup and closes the box.
- **B** is Not now on the first screen and Back on the PC screen (`ModalRoot`'s `onCancel`).
- **PC screen:** Down from the address row lands on Back, never on Test connection; Up from the foot lands on the
  field; Right from the field reaches Find LAN and holds there.
- **Test:** `FirstRunWhereAiRunsModal.walk.test.tsx` starts on Not now, walks Up to the top and back Down with no stop
  twice and both walks stopping by themselves, presses all four directions on every stop, checks Down from the switch
  in both states, the foot's Left and Right and its Up, and the PC screen's walk. `FirstRunWhereAiRunsModal.test.tsx`
  presses the shortest way (Up, A, Down, A) and grey OK. `FirstRunWhereAiRunsModal.fit.test.tsx` adds the screen's
  heights against the Deck's popup room, so Steam never has to scroll it. jsdom has no spatial walk and no real Steam
  ring, so the Deck row (P105-FIRST-RUN-STEPS-01) is the real check.

### The first-time setup's card on the Main tab (plan 105 D3)

After OK on the first-time setup popup, the empty chat shows a card in place of its picture (`FirstRunSetupCard.tsx`,
drawn by `MainTabChatTranscript.tsx` through `FirstRunSetupCardOrEmpty` while a first-time setup started on this load).
It has one stop, its button: Stop while the run goes, Start again after a Stop, a refusal or a problem, none once the
AI is ready. The button is a Decky `Button` inside a `Focusable` registered as the nav node `first-run-setup-card`.

```
[ Setting up the AI on this Deck            ]
[ Pull 1/2 — gemma4:e2b-it-qat · 43% ...    ]
[ ======-----                               ]
[ [ Stop ]                                  ]   <- the card's one stop
  [chip] [chip] [chip]                          Up from the chips lands on Stop (chipRowExitUp tries the card first)
  [question box]
```

- **Up from the suggestion chips** lands on the card's button: `chipRowExitUp` (presetRowFocusNav.ts) asks for
  `first-run-setup-card` before the chat's own stops. The card only shows on an empty chat, where nothing else is above.
- **Up from the button** goes where the chat's top goes (`takeAboveTheChat`: the chat's name, or the tab bar);
  **Down** goes back to the chips (`preset-carousel`, the question box if the chips are not there); **Left and
  Right** hold still. Every hop is Steam's transfer onto a registered nav node.
- **A** is `onOKButton` on the `Focusable`, a tap is `onClick`. When the button goes away under the ring (the run
  ended), `useHandRingOnGone` hands the ring to the question box (`unified-input`), so it is never on nothing.
- **Test:** `FirstRunSetupCard.test.tsx` (Steam's ring modelled): Up from the chips lands on the button, Up and Down
  leave by the registered nodes, Left and Right hold, and the ring goes to the question box when the button goes.

### Where the ring starts when the plugin opens

_Moved here from AGENTS.md on 2026-09-27, word for word, to keep that file under its size limit._

**The plugin now places the ring on the question box when it opens, unless something else already
owns it** (fixed 2026-09-15, confirmed on the Deck twice out of three tries). Opening a Decky
plugin used to leave the ring unowned, with the first Down landing on the Back button in the
header and the second reaching the tab bar; that was normal Steam behaviour and not a bug, but it
cost a person two wasted presses. **The one time it still does not hold:** the very first open
right after a fresh deploy's loader restart, when Decky's own navigation node for the field is not
ready inside the plugin's one-second attempt. A test step that opens the plugin right after a
deploy and immediately asks where focus is may still read *unowned* — reproduce a report of "the
first press does nothing" from an ordinary fresh open, not a just-deployed one, before treating it
as a regression.

### Three controls from plan 62

_Moved here from AGENTS.md on 2026-09-27, word for word, for the same reason._

**Plan 62, 2026-09-20 — three controls landed together, left to this note on purpose** (the Filters
button and panel described next were replaced on 2026-10-12 by the filters column, plan 91; see
§ "The AI models box's filters column (plan 91, M1)" for its routes): the AI models
screen's Filters button opens a panel of tickable rows (Down or B inside it, or Up from its first row,
closes it and returns to the Filters button); the newest answer's Show details gained a second tab,
Session (Left/Right switch tabs, Up leaves to Hide details, Down enters the open tab, B closes the whole
panel); a small Read aloud speaker on the Helpful/Not row was the third (it has since been removed). Neither
of the other two has a device check yet — see [docs/testing.md](testing.md).

**Plan 84 step 3 — Copy in the answer's lower-right corner (route as built):** Copy is its own stop, a sibling of the
answer bubble drawn into the bubble's corner by the stylesheet (`bonsai-reply-copy-corner-slot`). The slot is its own
navigation container. The first "What went wrong?" choice is a named stop too (`reason-chips`), so Down from the
corner icon lands on it once a reply is rated down.

```
answer sections 0..n-1            (Up/Down walk them, unchanged)
   last section:  Right -> Copy
      Copy:        Left -> last section   Up -> last section
   Down from Copy -> the first choice button, else the checklist's step 1,
                     else Helpful, else the first "What went wrong?" choice, else Show details
   Up from step 1 -> the last choice button, else the last section (never Copy)
```

- **Copy and a Strategy checklist (plan 103 F1, `focusDownFromAnswerCorner` and `focusUpFromStrategyChecklist` in
  `liveTurnFocusGraph.ts`).** Down from Copy used to skip the choices and the steps and land on Helpful, and Up from
  step 1 was left to Steam, which picked Copy, the nearest stop above the list (Deck, 3 of 3,
  `workshop:test-evidence/plan103-P103-M-CHECKLIST.json`). Down from the last section already went to step 1, so
  Copy is now off the up-and-down walk on a checklist answer and is reached by Right, as everywhere else. Down from
  the last step is still Steam's own onto the reply row. The summed-up note was a stop on both chains until plan 107
  T1 moved it above the answer (next item). Device rows: P103-CHECKLIST-COPY-01, P104-SUMMARY-NOTE-STOP-01.

- **The summed-up note sits right above the answer it speaks of (plan 107 T1, board 6 tab 1 choice A).** "The chat
  summed itself up before this answer. Press to read what it kept." is drawn on the newest saved answer only, after the
  question, the "Read N of your notes" line and the Show reasoning line, and touching the answer bubble. Only a saved
  answer carries it: an answer still being written has none.

  ```
  the question (Retry on its left: Left only)
  "Read N of your notes" / Show reasoning        <- when the turn has them
     | Down (focusIntoAnswerFromAbove)           ^ Up (the note's own: Show reasoning, the notes line, the question)
  The chat summed itself up before this answer   <- stop "summary-note", its own nav node, A opens Session
     | Down (focusFirstAnswerChunk)              ^ Up (focusSummaryRowAboveAnswer: by name, from the first section
                                                     or a cover that is the answer's first stop)
  answer section 0 .. n-1, Copy by Right, then the reply row as before
  ```

  `focusIntoAnswerFromAbove` (`liveTurnFocusGraph.ts`) is the one way into an answer from above: the question's Down
  (`buildTurnHeaderElement.tsx`), the notes line's Down (`NotesReadLine.tsx`) and the Show reasoning line's Down
  (`MainTabChatTranscript.tsx`) all call it, so each lands on the note first when there is one. The note has its own
  Steam nav node (`replyStopNavRef("summary-note")`, plan 104 F1), so the landing is Steam's transfer with the panel's page
  focused and without its focus. Nothing under the answer leads back up to it: Down from the last section, Down from
  Copy, Up from Helpful and Show details, Up from the first choice and from step 1 go on as in a chat with no note.
  Up off the top of the answer is a named move onto it too (`focusSummaryRowAboveAnswer`, from the bubble's own Up and
  its cover path), not Steam's guess: on the old layout the Deck showed Steam's own Up from the first section going to
  Retry. A turn with no note keeps that press Steam's. A on it opens Show details on the Session chip; B is left to Steam. Device row: P104-SUMMARY-NOTE-STOP-01 (new place);
  tests `MainTabChatTranscript.summaryNoteAbove.test.tsx` (Steam's scroll modelled) and
  `MainTabChatTranscript.summaryNoteWalk.test.tsx`.

- **An opened cover's "Spoiler — tap to hide" line stands where its section's box would be, going Down and going Up
  (plan 109 G5 to G5c, plan 111 CV; board 10 tab 6, "Today").** The whole walk through an opened ending answer, the
  same stops both ways:

  ```
  the question's text          (Retry on its left; on the Deck Down from Retry lands here first, not in the answer)
     | Down                    ^ Up off the answer's top: Steam's own step (the Deck: Retry), or the summed-up row
  [the plugin's own line above the cover, a section of its own, when there is one]
     | Down                    ^ Up
  "Spoiler — tap to hide"      <- A on the shut cover puts the ring here; A or B here shuts the cover again
     | Down                    ^ Up
  each underlined word in the opened cover, top to bottom     <- B on a word is the word's own
     | Down                    ^ Up (focusLastAnswerChunk: the last word first)
  the follow-up's "A.", then "B.", then the reply row as before
  ```

  One rule decides it for both directions (`hideLineAtHeadOf`, `answerBubbleHideLineUp.ts`): the line is the stop when
  it is the first thing in its section, with no underlined word or shut cover before it and no more than a screenful
  down. `landOnHideLineGoingDown` is asked wherever Down would land on a section: from above the answer
  (`focusFirstAnswerChunk`), from the section above, and from the bubble itself; `hideLineInPlaceOfBox` wherever Up would
  land on its box. Every move is a plain focus between stops of one answer. Otherwise the box is the stop both ways, and a
  line deep in a section is reached only by A on its cover. A word and a shut cover both ahead on screen are taken
  in the page's order, so a second cover below never takes the turn of the opened cover's word. In a section taller than the screen the ring goes from the
  line to the box once a scroll carries the line off the screen, as for any small stop. While the panel's page lacks
  the browser's focus, Steam may put the ring on the box instead (the line has no nav node of its own); the press still
  moves. Device row: P111-M3-COVER-WORD-UP; tests `answerBubbleNavigation.openCoverDown.test.ts`,
  `answerBubbleNavigation.openCoverUp.test.ts` and `MainTabChatTranscript.coveredEndingChoice.test.tsx`.

- **The ring left on a word inside a section (plan 111 XF):** while the panel's page lacks the browser's focus, Steam
  may keep the ring on a section's first underlined word instead of the section, and then Down and Up scroll on past
  the word to the next section and never bring the panel back (`answerBubbleBoxLanding.ts`,
  `answerBubbleNavigation.lostFocusWord.test.ts`).

- **The ring round the whole answer (plan 111 UP):** Steam puts it there when LB and RB leave the Main tab and come
  back, and when a redraw takes away the section holding it. The bubble is no stop of the walk, so one press leaves it:
  Down puts the ring on the uppermost section showing. Up puts it on the topmost section that is whole on screen, or with
  none whole on the one showing the most (`stepIntoPartFromWhole`, `answerBubbleUpFromWhole.ts`). The walk goes on from
  there. With the answer's top on screen Up leaves the
  answer at once. Device row: P111-LONG-ANSWER-UP; tests `MainTabChatTranscript.wholeAnswerUp.test.tsx` and
  `answerBubbleNavigation.wholeAnswerUp.test.ts`.

- **Between the answer and Copy:** every move is Steam's own transfer onto the target slot's nav node (`TakeFocus`)
  followed by the registry focus, never a bare `focus()` across containers.
- **The reply-actions row** under the answer holds Helpful / Not really, "Suggest as a tip" and Show details. After Helpful (both thumbs
  swap for "Saved on this Deck") the ring lands on "Suggest as a tip", then Show details.
- **Scroll:** the slot is an ordinary step in the turn's flow, so Steam scrolls it into view (P84-READ-01 checks the
  ring is fully visible on an answer longer than the screen).

### The "Show N more" line at the end of an open day (plan 83)

An open day line shows its first six questions, and a day with more than six ends in one more stop,
"Show 6 more" (or "Show 1 more", or whatever the next press will add, never more than six). A on it
shows the next questions under the ones already shown and puts the ring on the first of them. When
nothing is left, the line is gone. Closing the day, or closing "N earlier", starts the day over at six.
Code: `layoutEarlierByDay` (`earlierTurnsByDay.ts`), `buildEarlierList.tsx`, `EarlierListLine.tsx`
(`kind="more"`), `useEarlierTurnsPill.ts`.

```
day line "Mon 28 Sep · 13"
   | Down                              ^ Up
question 1 ... question 6              (each: Down to the next, Up to the one above)
   | Down                              ^ Up
"Show 6 more"            <- new stop, one per open day that has more
   | Down                              ^ Up
whatever Down from question 6 reached before: the next day line, or the next question
```

- **Down from the last shown question** is Steam's own move onto the next line, exactly as it already
  was for a day line that follows a question (`lineFollows` in `buildEarlierList.tsx` leaves the
  question's `onMoveDownPast` unset, so nothing claims it).
- **Down from the new line** goes where Down from that question went before: Steam's own move when a
  day line comes next, else a transfer onto the next question's text (`takeOpenQuestionText`), so it
  never stops on that question's Retry. Same shape as the "N earlier" line and the day lines
  (`earlierPillNavHandlers`).
- **Up from the new line** is Steam's own move onto the question above it.
- **Up from the stop below** reaches the new line. A question drawn right under it hands the ring to
  the line's own nav node (`moreLineNav`, through `questionMoveUpOut`); a day line below it is a
  plain sibling and keeps Steam's own Up.
- **Left** holds still, like every line in this list (`earlierPillLeftNavHandlers`).
- **A** is `onActivate` alone. The press adds the questions and asks `useEarlierTurnsPill` to put the
  ring on the first new one once they are drawn: Steam's own transfer onto that row's nav node
  (`takeHolderFocus`), because the line and the rows are different containers. On the
  last page the line unmounts in that same commit, and the transfer then puts the ring on the new row.
- **B is not claimed.** The line has no open state to close, and a question row of the same day does not
  claim B either, so B behaves the same on all of them: Steam's own back. (A handler's mere presence
  eats B, see `EarlierListLine.tsx`.) B on the day line still closes the day, which is the way to put
  it back to six.
- **Not backed by a device row yet.** The bookkeeper owns `docs/testing.md`; the D-pad walk it needs is
  in the lane report.

### Game buttons in an open day, and the list flipped by game (plan 105)

The drawing is the first mock-up board, tab 1, round 2, options C and Wild. A day under "N earlier" that holds
questions about two or more games ("No game", a question with no game name, counts as one) opens with a row of
buttons under its line: All, each game asked that day in the order first asked, then No game, each with its count.
The lit button decides which questions show, six at a time with "Show N more"; under All each row wears a small tag
with its game. When the older questions are about two or more games, the "N earlier" line reads "N earlier · by day
‹ ›", and Left or Right on it flips the whole list to one line per game across every day (No game last), each row
then tagged with its day. Code: `earlierTurnsByDay.ts` (the grouping and the layout), `buildEarlierList.tsx`,
`EarlierListLine.tsx` (`EarlierGameRow`), `useEarlierTurnsPill.ts` (the grouping in force, decided there only),
`chatTranscriptNavHelpers.ts` (`gameButtonNavHandlers`, `earlierLineNavHandlers`'s flip).

```
"16 earlier · by day ‹ ›"     Left / Right: flip to by game (ring stays)    Up: Back line, else above the chat
   | Down (Steam's step)
day line "Yesterday · 12" (open)
   | Down: transfer to the lit button                     ^ Up (Steam's step)
[ All 12 ] [ Hollow Knight 8 ] [ Hades 2 ] [ Deep Rock… 1 ] [ No game 1 ]     Left / Right along the row, held at both ends
   | Down: the first question's text, else its row        ^ Up from any button: transfer to the day line
question 1 ... question 6       (Up from question 1: transfer to the lit button)
   | Down                                                 ^ Up
"Show 6 more"  ->  the next day line  ->  ...  ->  the newest question's text (never its Retry)
```

- **Every hop onto or along the buttons is Steam's own transfer** onto the button's nav node
  (`gameButtonNav`), so nothing depends on Steam's flow through a row that wraps (the drawing's busy day wraps
  five buttons onto two bands). Up and Down leave the row from either band; Left and Right reach every button in
  reading order. Left at All goes through the shared hold (`earlierPillLeftNavHandlers`), Right at the last
  button holds too (a Right nobody claims carries the ring out of the plugin).
- **A on a button lights it and the ring stays on the button** (the drawing moved the ring to the first question;
  every line in this list keeps the ring where A was pressed, plan79-P79-EARLIER-BY-DAY.json). A on the lit button
  does nothing. A pick that hides the open older question gives the open answer back to the newest.
- **B on a button** hands the ring to the day line first, then closes the day, so the ring is never on a button
  that is gone. Closing the day or the list, or flipping, forgets the pick (back to All) and the presses.
- **The flip is the "N earlier" line's own move**, not the shared hold: on this line Left is an action, not a dead
  end. It runs from `onMoveLeft` / `onMoveRight` only. Steam hands the same press to `onButtonDown` too, and a twin
  that flipped there would flip the list back, so that twin answers string-shaped presses only; the game buttons'
  twins are built the same way, or one Left would move two buttons. The flip keeps the list open or closed as it
  was and closes every line under it; the line itself is never redrawn.
- **Grouped by game**, the game lines behave exactly as day lines (A opens and closes, B closes while open, Left
  holds, Down from the last line over the newest question goes to its text). There are no buttons in this grouping.
- **The jump from the Search tab** opens the line that holds the question in the grouping in force: its day on All,
  or its game line, with "Show N more" pressed as needed (`locateEarlierTurn` takes the grouping). The grouping is
  decided once, in `useEarlierTurnsPill.ts`, and both the drawing and the jump read it.
- **The choice is remembered while the plugin runs** (every chat, and the Main tab drawn again); it is not saved.
- **Pinned by** `MainTabChatTranscript.earlierByGame.test.tsx` (the buttons, the flip, and walks Down and Up under
  Steam's scroll three ways with the dock at 290 and lifted to 262: no stop twice, all on screen, Up retracing Down),
  `MainTabChatTranscript.searchJump.test.tsx` (the jump in both groupings, also while a question is being written),
  `earlierTurnsByGame.test.ts` and `earlierListNav.test.ts`. Device row: P105-EARLIER-BY-GAME-01 (run 2026-11-17: unclear in block D2, because no question in the test chat had a game name; passed in block D3a with a placed chat of three games, `workshop:test-evidence/plan105-P105-EARLIER-BY-GAME-01-try2.json`; the Search jump in both groupings was not run).

### The ask box's strip (plan 84)

Plan 84 step 2 folds two rows of the ask area into the question box's bottom strip: the big ASK button
becomes a small ASK button at the strip's right end, and the italic "Context: …" line becomes a small game
tag beside the paperclip (drawing frames "D" and "Z", `docs/planning/assets/84-vertical-room.html`). Code:
`MainTabUnifiedAskBar.tsx`, `AskStripSendButtons.tsx`, `AskStripGameTag.tsx`, `useMainTabAskBarFocus.ts`.

```
suggestion chips
   | Down (unchanged)                          ^ Up (unchanged)
question box
   | Down: small ASK (Stop while an answer is being written)
   ^ Up: from mode, mic or Stop, X and ASK; the paperclip keeps its own Up
[paperclip] (game tag) ........ [mode] [mic or Stop] [X, only with words] [ASK]
   Left and Right walk the row; Left holds on the paperclip (the third in a row goes to Steam), Right on the last live stop
   | Down from any of them: the download bar's Cancel while the bar shows (plan 107 M3); ^ Up from it: the same stop
```

Stops, left to right: the paperclip, the mode button, the mic (Stop while an answer is being written), the X
that empties the box (only while the box has words), the small ASK. The game tag is a label, not a stop.

- **Order and ends.** Right walks paperclip, mode, mic or Stop, X, ASK, and holds still on ASK. Left walks
  back and holds still on the paperclip, as before (past it Steam would hand the ring to its own Quick Access
  rail, LEFT-HOLDS-STILL-01); since plan 105 the third Left in a row there does go to that rail, on purpose
  (§ "Left out to Steam's menu"). While an answer is being written ASK rests, so the walk ends on Stop, or on the
  X when the box has words: Right there holds still rather than land on a button that does nothing. The
  paperclip rests during an answer too, as it did before this step, so then the walk's left end is the mode
  button.
- **The game tag is not a stop.** It only reads. A on it would do nothing, and a stop that does nothing reads
  as a dead press.
- **The X sits just left of ASK, only while the box has words,** as it sat beside the big ASK. ASK keeps the
  right end either way, so a thumb and the D-pad find it in the same place with or without words.
- **Down from the box lands on ASK,** or on Stop while an answer is being written (ASK rests then). The
  maintainer's rule of 2026-10-06 was that Down from the box lands on the row under it and skips nothing; the
  strip is now that row and ASK is in it, so nothing is skipped and Left walks the rest. A person who has
  typed or spoken a question and presses Down most likely wants to send it: Down then A sends, one press
  fewer than before (Down, Down, A). With an empty box ASK still takes the ring; A there sends nothing and
  the ring stays on ASK, and Left reaches the mic, the mode button and the paperclip.
- **The mode button's menu** opens upward with the ring on its first row: Auto, Speed, Strategy, Expert
  (plan 110 lane AC put Auto first). Up and Down walk the rows, siblings in one container; Down on Expert holds
  still; Up from Auto, B, or A on a row closes the menu and hands the ring back to the mode button; Left and Right
  do nothing.
- **The paperclip's menu** opens upward too, with the ring on its first row that can be used (since 2026-12-19; downward it
  was out of sight while the answer stood at its middle). Up from the first row or B closes it and hands the ring back to the
  paperclip; Down on the last row holds still; Left and Right do nothing.
- **Up from the mode button, the mic or Stop, the X and ASK goes to the question box,** by Steam's own
  transfer (`takeNavFocus("unified-input")`), the mirror of Down. Up from the paperclip is unchanged: the
  character picture when it shows, else Steam's own step onto the box.
- **Down from the strip is left to Steam.** Nothing sits below it in the dock except an attached screenshot's
  row, when there is one, which Steam's own step reaches; with nothing there the ring stays. Not claimed,
  because a container's last stop that claims Down dead-ends there (focus-graph-patterns, the Filters panel's
  Close filters). An open mode or attach menu keeps its own Down into the menu. **While the download bar shows**,
  each stop's own Down lands on the bar's Cancel and Up comes back to that stop (plan 107 lane M3; § "The download
  bar at the bottom of the panel"); the claim is made only when the bar took the ring, so nothing dead-ends.
- **Up from the chips is unchanged:** the chips' own exit Up, onto the stop just above the dock
  (`chipRowExitUp`). Down from the chips still lands on the question box. This step moves nothing above the
  box.
- **The slot above the box is one stop, and the same stop both ways** (`DetailsSlot.tsx`, point 6 of its
  header). While an answer is read with its own Show details line out of sight, the slot holds that line in
  the chips' place. The walk remembers which face it met (the line or the chips) for as long as the ring is in
  the newest answer or in the dock. Up from the box lands on the slot's line, Up again on the answer's own line
  (Steam scrolls it on screen, so the slot draws the chips for that one stop), and Down from the answer's own
  line lands on the slot's line again, not on a chip, then on the box. Up from the box after that walk meets
  the line again too. The memory is dropped when the ring leaves the answer and the dock, when another answer
  takes over, or when the chat is scrolled by finger long after the ring last moved.
- **The help chip is a stop of its own, in its own container** (`HelpChipRoot` in `MainTabPresetRow.tsx`). While it
  owns the row (a new chat before the quick start is read), Up from the question box lands on it by Steam's
  transfer (`takeNavFocus("preset-carousel")`, the same id the suggestion chips register); a plain `focus()` left
  the pad where it was and Up went on to the tab bar (stand-in, plan87-S-S1-HELP-CHIP.json). Down from it is the
  question box, Up is the chips' exit Up (`chipRowExitUp`), Left and Right are held. Down from the chat's name on
  an empty chat still goes straight to the question box and skips the chip, as it does for the suggestion chips.
- **The AI's own suggestion chip is a stop of its own, in its own container** (`InjectChipRoot` in `MainTabPresetRow.tsx`,
  handle in `injectChipNav.ts`). It shows only after an answer from the Pyro persona and sits below the suggestion
  chips, nearest the question box. Up from the box lands on it first by Steam's transfer (`takeInjectChipFocus`,
  tried before the help chip and the chips in `focusFirstPresetChip`); Up from it goes to the Show details line or the
  chips (`takeChipSlotFocus`), else the chips' exit Up (`chipRowExitUp`); Down from it is the question box; Left and
  Right are held. Down from the help chip, the suggestion chips and the Show details line lands on it before the box
  (`leaveRowDown` in `MainTabPresetRow.tsx`). Before this the ring went past it both ways and it could only be tapped.
- **"Ask anyway" comes before the chips while the low-memory warning shows** (plan 104). Since plan 107 L1 the button
  sits inside the warning's own answer bubble, at its foot (`AnswerFootButton` in `ChatTranscriptHintRows.tsx`, drawn by
  `buildAnswerBubbleElement.tsx`), with its own Steam nav node registered as `answer-row-button` while it shows. Up
  from the question box takes it first, by Steam's transfer, ahead of the AI's own chip, the help chip, the Show
  details line and the chips (`focusFirstPresetChip`). Down from the warning's last section lands on it
  (`takeAnswerFootButton`, before anything under the answer); Up from it goes back to the last section
  (`focusLastAnswerChunk`); Down from it goes on past the answer by the same chain the last section uses (Helpful,
  Show details, the chips, the box: `moveDownPastBubble`), never back up. Its Up and Down never fall through to the
  bubble's own handlers, which would step back into the answer. Right goes to the Copy icon drawn at the same foot;
  Left follows the answer's dead-end rule (`leftAtEdge("answer-section")`: two Lefts hold, the third goes to Steam's
  menu). Up from the reply row under the answer (Helpful, or Show details on a reloaded turn) lands on the button
  before the words (`takeAnswerFootButton` in `buildReplyActionsElement.tsx`), so Up retraces exactly the stops Down
  met. Only the newest answer carries the button (`isNewestAnswer`, passed by the transcript): an older warning opened
  by hand shows its words alone. Up from the chips now reaches the Show details line
  (`chipRowExitUp` no longer finds the button behind the troubleshooting row's node). On the Deck it had taken two Up
  presses through a chip (plan104-P104-MEMORY-01.json). After any answer the ring is unowned and Steam's first press
  puts it on the question box; the plugin does not move the ring onto "Ask anyway" by itself, because a stray A there
  sends a question the warning says may freeze the Deck.
- **"Open the Ollama tab" gets the same place and order under "The AI is not set up"** (plan 104, plan 107 L1). It is
  the same button, a second kind, inside that message's bubble, with the same moves. The troubleshooting row keeps
  its own node and never registers `answer-row-button`, so Up from the box still reaches the chips first while it shows.
- **The strip is its own row, not part of the box's group.** It already was its own Steam focus row
  (`bonsai-unified-input-actions-row`) drawn inside the box's card, and it stays one. Left and Right in the
  box belong to the box (Left: paperclip, Right: mode button, both unchanged); Left and Right in the strip
  walk its buttons. Every hop between the box and the strip is written down on both sides.
- **Where each move is wired.** Left and Right sit on each button, the way the paperclip's and the mode
  button's already did and the Deck showed working (LEFT-HOLDS-STILL-01, P82-BOX-DOWN-MODE-BUTTON). Up sits
  on the strip's right-hand group (`bonsai-unified-input-actions-right`), because a Decky Button does not
  forward Up or Down. Down from the box is the box's own handler (`unifiedInputDeckNavHandlers` in
  `useMainTabAskBarFocus.ts`). Hops between the strip's buttons are a plain `focus()` inside one row, through
  each button's own ref, never a class lookup; the hop into the box is Steam's transfer.
- **What ASK does is unchanged.** A or a tap asks (`useAskBarPressHandlers.ts`), and the ring then goes to the
  question box; with an empty box it stays on ASK. Enter in the box (a keyboard's Enter) sends through the
  same hand-off, so the ring is on the box at once and the first Down during the answer reaches Stop (plan 110
  lane BG3; before, it was on nothing until the answer ended). While an answer is being written ASK is dimmed and cannot
  be pressed, and Stop in the mic's place stops the answer and hands the ring to the box. The ring watch after
  a tab switch (`useAskBarInitialRingClaim.ts`, `askBarRingWatch.ts`) hands the ring to the question box,
  never to ASK, so it needed no change; it still runs with the bar.
- **The Steam settings matches stay where they have been since plan 45:** a card drawn over the chat just
  above the box, which never depended on the big ASK. Up from the box enters its last row, Down from that row
  returns to the box, B closes it. Not moved under the box: the box is now the last thing on the panel, and
  there is no room under it.
- **Not backed by a device row yet.** The bookkeeper owns `docs/testing.md`; rows P84-ASK-01 and P84-ASK-02
  (plan 84 § 6) are in the lane report.

### The screenshot offer in the chips' place (plan 108f)

For two minutes after a screenshot is saved, and only with "Read game & screenshot context" on (the Kids lock
off), the row above the question box holds one full-width chip instead of the two suggestion chips: the picture
small at its left, then "Attach the screenshot you just took" (board 7, tab 6, card C, the maintainer's pick).
Code: `FreshScreenshotChip.tsx` and `freshShotChipNav.ts` (the chip and its handle), `MainTabPresetRow.tsx` (the
row's third face), `useMainTabAskBarFocus.ts` (the box's Up). The offer itself comes from
`useFreshScreenshotOffer.ts` (src/features/media).

```
stop above the dock (the newest answer's last stop, the chat's name)
   ^ Up: chipRowExitUp, as from the chips          | Down: takeChipSlotFocus finds the offer ("preset-carousel")
[picture] Attach the screenshot you just took     <- Left: two hold, the third goes to Steam's menu; Right holds
   | Down                                          ^ Up
the AI's own suggestion chip, when it shows
   | Down                                          ^ Up
question box
```

- **The row's owner, in order.** The help chip first (while it shows, nothing is offered); else the offer, while
  one waits; else the slot with the suggestion chips and its Show details line. While the offer owns the row the
  slot is not drawn at all, exactly as under the help chip, so the answer's own Show details line is the one on
  screen. The AI's own chip under the row is unchanged.
- **Up from the question box** tries: a refusal's button, the AI's own chip, the help chip, **the offer**, the
  slot's Show details line, the chips (`focusFirstPresetChip`). The offer has its own handle
  (`takeFreshShotChipFocus`), asked for right after the help chip, because the Show details line's memory of a walk
  can outlive the slot it belongs to.
- **Up from the offer** leaves the row upward the way the chips do (`chipRowExitUp`): the slot above is not drawn
  while the offer owns the row. **Down** goes to the AI's own chip when it shows, else the question box (the row's
  `leaveRowDown`). **Left** is a dead end (`leftAtEdge("fresh-shot-chip")`), **Right** holds.
- **Down into the row from above.** The offer's container also registers as "preset-carousel", the id the help
  chip and the chips use, so every way down into the row (the answer's last stop, the reply row, the first-time
  card, all through `takeChipSlotFocus` or "preset-carousel") lands on it, the same stop Up from the box met. Down
  from the chat's name on an empty chat still goes straight to the question box, as it does for the chips.
- **A on the offer** attaches the picture while the ring still rests on it, then hands the ring to the question
  box by Steam's transfer before the chip goes (the hook's `attachOffer`: the same attachment and the same
  "Screenshot attached" notice as the picker). The
  offer goes, the chips come back, the picture's row shows under the box and the paperclip shows "1". If the ring
  was left on nothing, `pressThenHandRingOn` hands it to the question box once the chip is gone.
- **Nothing in the row changes under the ring by itself** (`useFreshShotHeldForRing`), with one exception, below. The offer arrives a moment
  after the panel opens: if the ring is anywhere in the row then (a suggestion chip, the Show details line, the
  AI's own chip), the offer waits until the ring leaves the row. The clock never moves the ring: while the ring
  rests on the offer the two minutes do not end it; it stays, still attachable, and goes once the ring leaves
  the chip, moving nothing else. If the offer goes because the person did something else (an answer starts being
  written, the permission is switched off) while the ring is on it, the ring is handed to the question box first
  and then the offer goes, since a kept chip would show a picture the person just switched off; if Steam declines
  that hand-over, the chip goes anyway and the ring is handed on again once it is gone. The dock does not scroll,
  so the hand-over moves no page. A second look that finds the same picture changes nothing (offers are told apart
  by the picture's path).
- **The one exception: the reopening right after bonsAI's own capture** (plan 111, board 10, tab 7, card B, the
  maintainer's pick). It is the only case where the row changes under the ring, and the only place where the plugin
  moves the ring onto a chip by itself. After "Close menu & take screenshot" Steam puts the ring on the first
  suggestion chip when the panel reopens, so the offer waited for a press (P110D-OWN-01). Now the offer takes the
  row as soon as the picture is found and the ring is moved onto it: one A attaches it.
  - **Only then, only once.** The picture must be bonsAI's own last capture, this must be the first reopening
    after it, and nothing may have been pressed, touched or typed since the panel reopened. A picture taken with
    Steam's buttons, an ordinary reopening, a second reopening and a failed capture all follow the rule above. The
    note behind it is one value outside the screen (`src/features/media/ownCaptureReopening.ts`), because
    reopening may rebuild the screen; it ends at the hand-over, at a press, when the panel closes again, when the
    capture fails, or after two minutes.
  - **The ring is never on a chip that has gone.** The offer is drawn over the chips, Steam's transfer carries the
    ring to it (`takeFreshShotChipFocus`, never a plain `focus()`), and only then do the chips go. It is tried for
    half a second. If Steam refuses to the end, the ring goes to the question box, the chips go and the offer still
    shows. A press while it is still trying gives the chips back and the rule above holds.
  - **The ring is moved only from nothing or from bonsAI's own controls** (its box or its part of the title bar, the
    ring watch's own test). If it is anywhere else, for example on another Quick Access tab while bonsAI is hidden,
    the offer is drawn, the ring stays where it is, and the exception is over.
- **Where the ring starts is otherwise unchanged:** on the question box. The switch "the ring starts on the offer"
  was drawn on the board and not picked.
- **Backed by tests on the stand-in** (`FreshScreenshotChip.test.tsx`, `FreshScreenshotChip.ownCapture.test.tsx`,
  `freshShotChipNav.test.ts`); the Deck rows are P108F-OFFER-01 to 04, P108F-OWN-01 (plan 108f) and P110D-OWN-01, owned by the bookkeeper.

### The tab bar, T3 (plan 84 step 4)

Plan 84 step 4 redraws the tab bar as design "T3" and deletes the drop-down strip of tab icons that used to
open under it (drawing frame "Z", `docs/planning/assets/84-vertical-room.html`). Code: `TabIndicatorBar.tsx`,
`tabBarNav.ts`, `useHiddenTabHeaderTrap.ts`; styles in `src/features/plugin-shell/tabIndicatorBarStyles.ts`.

```
LB  [Main] [icon] [icon] [icon] [icon] [About]  RB   <- one stop: the whole bar
     (every tab, always in the strip's order; the current one is drawn as its icon and NAME)
   Left / LB: previous tab (wraps)        Right / RB: next tab (wraps)
   | Down: the current tab's first stop    ^ Up: left to Steam (Decky's back button today)
```

**Since plan 87 F4 the drawing is a fixed order and no move changed.** The bar draws every tab left to right in
the strip's own order, Main at the far left and About at the far right, the tabs before the current one on its
left and the tabs after it on its right, never wrapping round; only the drawing stays put. Left, Right, LB and RB
still wrap (LB on Main goes to About, RB on About to Main), so the stops and the moves below are exactly as they
were.

- **One stop.** The whole bar is one Steam focus stop (`focusable: true` on its Focusable). LB, RB and the side
  icons are plain spans for touch, with no tabindex and no Focusable of their own, so the ring never sits on
  one of them and Left and Right never get stuck inside the bar.
- **Left and LB** open the previous tab, wrapping from the first to the last; **Right and RB** open the next,
  wrapping back. Left and Right are always claimed (past the bar Steam would hand the ring to its own Quick
  Access rail). LB and RB are read in `onButtonDown` through the `focusNavigation.ts` helpers. The ring stays
  on the bar after a switch. Unchanged from before this step.
- **Down** hands the ring to the current tab's first stop by Steam's own transfer (`exitDown`, which is
  `takeNavFocus` onto the chat-slot row on Main and onto the tab body's root elsewhere). It claims the press
  only when the ring moved; otherwise Steam's own step runs and the hidden-header trap catches a landing on
  Steam's hidden tab buttons. Unchanged.
- **Up** is not claimed: Steam takes the ring upward, to Decky's back button. **Since step 6** the bar sits at the
  very top, in Steam's strip, and Up holds there (claimed, nothing moves); Down on Main goes to the chat's name
  first. See "The tab bar in Steam's strip" below; this paragraph still holds whenever Decky's bar is not the
  shape step 6 expects and the bar stays in bonsAI's box.
- **A** does nothing (no `onActivate`); **B** is Steam's own.
- **Into the bar, unchanged:** Up from the top of a tab body (`TabBodyFocusRoot`), Up from the chat-slot row,
  B from a tab body (`onCancelFromTabHeader`), the return after a popup closes (`modalReturnFocusRegistry`,
  "tab-bar"), and the trap that catches the ring on Steam's hidden tab buttons. Every one is
  `takeNavFocus("tab-bar")`.
- **What shows the ring:** Steam's own `gpfocus` / `gpfocuswithin` marker on the bar. The whole bar then wears
  the white inset ring and a faint fill, and LB and RB go from dim (0.32) to full strength. Plain browser focus
  shows nothing: plan 78 measured the bar holding browser focus with no Steam ring anywhere.
- **Touch:** a tap on LB opens the previous tab, on RB the next, on a side icon that tab; a tap on the name does
  nothing. Targets: LB and RB 31 by 20 points; each side icon 18 by 20, always (plan 87 F4: they no longer
  narrow, the longest name at six tabs still fits).
- **Gone with the strip:** its open and closed states, its fade, the timer that forced the fade shut, the
  tap-to-open and the tap-outside listener. What the bar draws depends only on which tabs exist and which is
  current, never on the ring or a tap, and the bar clips everything inside it to its own 20 points, so nothing
  of it can be left over the chip row (TAB-BAR-GHOST-01).
- **Device rows:** P84-TABS-01 and the LB/RB half of P84-HINTS-01 passed on the Deck's own screen 2026-10-08
  ([evidence](../../bonsAI-workshop/test-evidence/plan84-STEPS4-5-7-DECK.json)); P84-TABS-02, the touch check, FAILED by hand 2026-10-18 (a second strip over the chat that looks like Steam's own bumper hint; see the roadmap's Bugs entry on the ghost of the tab bar).
  Rows in [testing-manual.md](testing-manual.md), section PLAN-84.

### The chat's name and the chats menu (plan 84 step 5)

Plan 84 step 5 moves the chat's name into Decky's title bar, beside Decky's back arrow (drawing frame "Z",
round eight's pick X1, `docs/planning/assets/84-vertical-room.html`). Decky draws that spot (the plugin's
`titleView`) outside bonsAI's own box, in a React tree of its own, so the name reads the open chat from a
small shared store (`chatTitleStore.ts`) and moves Steam's ring in and out of bonsAI's box only by Steam's own
transfer (a nav node's `TakeFocus`), never a plain `focus()`. Code: `src/features/chat-title/`.

**The name (one stop, in Decky's title bar, the same container as Decky's back arrow).** Until step 6 moves the
tab bar up, the tab bar is still the first thing in bonsAI's box under Decky's bar.

```
[Decky's back arrow]  <- Left (Steam's own)    [ the chat's name ]    Right: holds still
                                                       | Down: the tab bar (Steam's transfer, "tab-bar")
                                                       ^ Up from the tab bar: Steam's own, as before
                                                         (it reaches Decky's back arrow; Right then the name)
bonsAI's tab bar
```

- **Left** reaches the + before the name, and **Right** the delete icon after it, both by Steam's transfer (plan 87
  F5, the section "The + and the delete icon on the chat's name row" below). Before plan 87, Left was Steam's own
  move onto Decky's back arrow (siblings in Decky's one title Focusable; measured 2026-10-08: Right from the arrow
  reached a stop drawn in the title spot) and Right held still. Right still holds when the delete icon cannot be
  reached; Left then goes Steam's own way, to the arrow.
- **Down** goes to the tab bar right below, by Steam's transfer onto its registered nav node
  (`takeNavFocus("tab-bar")`). Steam's own Down from Decky's bar reached the tab bar too (2026-10-08), but the
  route is written down rather than left to Steam's guess. An open chats menu closes as the ring goes, so it is
  never left open behind the ring. **Since step 6** (the bar above the name, in Steam's strip) Down is the chat's
  first stop; this route stays for the fallback, with the bar in bonsAI's box.
- **Up** is Steam's own. Nothing lies above the name yet (Up from Decky's bar moved nothing on 2026-10-08);
  **since step 6** the tab bar lies above it, and Up is claimed onto the bar.
- **A** (`onOKButton`) or a tap (`onClick`) opens the chats menu; the same again closes it. No `onActivate`, which
  Steam also fires for A and would toggle twice. **B** on the name closes the menu while it is open (claimed only
  then, with `onCancelButton`); with the menu shut, B is Decky's own and goes back to its plugin list.
- **The ring on the name** is the view's own white ring (`noFocusRing` turns Steam's off), drawn on Steam's
  `gpfocus` marker. LT and RT under the name light up only while the ring is on the name; a name too long for
  its room slides once to show the rest and comes back (`ChatNameWords.tsx`), still for anyone who asked for less
  motion.
- **The name is a stop, not a container:** its children are plain text, so it carries `focusable: true`, the
  same flag the old saved-chats row needed (measured 2026-08-30).
- **The ring watch after a reopen counts the name as bonsAI's** (`askBarRingWatch.ts`): in its short windows it
  takes a ring on Decky's own back arrow to the question box, but a ring on anything in bonsAI's title view is a
  plugin control the person can be on, so the window ends and the ring stays. A ring on the tab bar keeps the
  tab bar's own rule (taken only in the window's first seconds) wherever the bar is drawn.
- **LT and RT switch chats from anywhere on the Main tab** (`useChatTriggerSwitch.ts`), in the old saved-chats
  row's order: the list newest first, the new-chat spot before the newest, no wrap at either end. They do not move
  the ring. One listener on the panel's own document (through `uiDocument.ts`) hears both, because the Deck
  delivers L2 and R2 there as buttons 7 and 8 wherever the ring is (plan 84 test A), the name included; no
  control claims them. Refused while the chats menu is open, while a box that asked for the ring back is open,
  and on every other tab. When the switch takes away the control the ring was on (an answer, a question of the
  old chat), the ring goes to the question box (`takeNavFocus("unified-input")`); on the name, the chips or the
  box it stays.

**The saved-chats row is gone.** It sat at the top of the chat with its own stops (Save, the name, Delete) and its own
LB/RB; every job it had is the chats menu's now, every route that led to it leads to the tab bar or the chat's first
stop instead (below), and its nav id ("chat-slot-row") is no longer in the registry's list.

**Down from the tab bar on Main enters the chat itself** (`takeFirstChatStop.ts`, called by index.tsx's
`tabBarExitDown` through the Main tab's action in the store). The saved-chats row used to be the first stop under the
tab bar; it is gone, so Down lands on the chat's own first stop, by Steam's transfer, in this order: the "N earlier"
line when it is drawn; the first question's text (never its Retry); the open question's text when the first question
is a closed older row (older rows have no stop of their own to take by name, so Down lands one row lower and Up
reaches the row above); the newest question's row while it is closed; the question box. An empty chat, or the
new-chat spot, goes straight to the question box. Never left to Steam: Steam's own Down from the tab bar lands on
its hidden tab buttons, and the hidden-header trap throws the ring back, so the press would do nothing. Step 6 calls
the same action from the name's Down once the tab bar sits above the name.

**Up from the top of the chat goes to the tab bar** (since step 6: to the chat's name, the stop now right above the
chat) (`takeAboveTheChat` in `chatTranscriptNavHelpers.ts`), the mirror
of Down: Up from the "N earlier" line, from the first question's text with nothing drawn over its row, and from the
first archived question's row, and Up from the suggestion chips on an empty chat (`chipRowExitUp`). All of these
named the saved-chats row before; they share one function now, so step 6, which puts the chat's name between the
tab bar and the chat, changes one line.

**The chats menu (drawn in bonsAI's own box, over the answer, its foot on the dock's top edge).** `ChatsMenu.tsx`,
moves in `chatsMenuModel.ts`. Every stop is a sibling in one container, so a move inside it is a plain `focus()`.

```
the chat's name (Decky's bar)
   | A or tap: Steam's transfer onto the open chat's row          ^ Up from the first chat, B anywhere,
   v                                                              | or A on anything: back onto the name
Your chats
  chat 1  .. chat n        Up/Down walk the list; Left/Right hold still
   | Down from the last chat
[ New chat         ] [ Rename chat          ]     Left/Right cross a row and hold at its ends
[ Sum up this chat ] [ Save to Desktop note ]     Up/Down keep the column (else the left one)
[ Delete chat      ]                              Down holds here; Up from the top row: the last chat
```

- **In.** A or a tap on the name opens the menu, and the menu hands Steam's ring onto the open chat's row by
  Steam's own transfer (each stop has its own nav node), retried for up to 0.6 s because Steam fills a new node a
  moment after it mounts. At the new-chat spot it enters on the newest chat; with no chats at all, on New chat.
- **Out, always onto the name.** Up from the first chat, B on any stop (`onCancelButton` with `preventDefault`,
  the only way Steam does not also back out of the panel), and every action: Steam's transfer onto the name's nav
  node (`takeChatNameFocus`), then the menu closes. The ring is moved before the menu unmounts, so it is never left
  on a control that is gone. Nothing else leaves: no press from the menu can reach the answer behind it, the dock
  or Steam's own rail.
- **A on a chat** opens it (the Main tab's `onChatSlotSelect`); on the open chat it only closes the menu.
- **The actions do what the saved-chats row did.** New chat is the row's create (`onChatSlotCreate`); at ten chats it opens the picker described after this section. Rename chat
  opens the rename box and Delete chat the two-button delete box (the action on the left, Cancel on the right, the ring on Cancel). Save to Desktop note opens the save
  window. Sum up this chat starts the Session tab's own Sum up job, a second way in to that button: the Session tab
  keeps its button. A greyed action is still a stop and A on it does nothing: Rename, Delete and Save at the
  new-chat spot, Save while the chat has no answer, Sum up whenever the Session tab's button is greyed. Save without
  the file permission is greyed but still opens its window, which asks for the permission, as the row's dimmed save
  icon did.
- **A box opened from the menu** (rename, delete, save) gets the ring after the ring has gone back to the name, and
  names the name as the place to give it back to (the box-return registry, ids "chat-slot-rename" and
  "desktop-note-save", the ids the row used). The name is in Decky's bar, outside the tab that a box's close
  rebuilds, so it is still there when the box closes. **The return is Steam's transfer onto the name**
  (`returnRingToChatName`, registered with the owner), never the registry's plain `focus()`: measured on the Deck
  2026-10-08, Rename chat then B left the ring on Decky's back arrow, where one A closes bonsAI. For about a second
  after the return, a landing on the back arrow is taken back to the name (Steam places the ring itself as a box
  closes, and chose the arrow); after that, a person who walks Left onto the arrow is left there.
- **LT and RT are refused while the menu is open.** Leaving the Main tab closes it.
- **Not backed by a device row yet.** Rows P84-NAME-01, P84-NAME-02, P84-NAME-03, P84-MENU-01 and the LT/RT half of
  P84-HINTS-01 (plan 84 § 6) are in the lane report.

### New chat at ten chats: the picker (plan 87 F2)

The plugin keeps ten chats. With fewer than ten, New chat in the chats menu makes a chat at once, as before. At
ten, it opens **a picker in a box of its own** (`ChatSlotPickerModal.tsx`, opened through `showModal` the way the
rename and delete boxes are), and nothing is made or deleted yet. Code: `src/features/chats/slots/useStartNewChat.tsx`
(the one function every "start a new chat" goes through; the + beside the chat's name, plan 87 F5, calls it too),
`ChatSlotPickerModal.tsx`, `useChatSlotDeleteConfirm.tsx`. The back end refuses a create at ten (`chat_limit`), so
no path can delete a chat to make room.

```
the chats menu: A on New chat (the ring goes back to the name first, as for every action)
   v
You have 10 chats                      <- the picker box (ModalRoot)
  [ chat 1 (newest)          now ]     Steam walks the rows itself: Up/Down between siblings
  [ chat 2                   2 h ]     the ring opens on the first row, the newest chat
  ...
  [ chat 10                  Sep 30 ]
  [ Cancel ]                           last row
   | A on a chat: the Delete chat? box opens over the picker
   v
Delete chat slot?                      <- the usual box (ModalRoot), two buttons
  [ Delete ]   [ Cancel ]   <- side by side; the ring opens on Cancel (plan 96)
```

- **Stops.** The picker: the ten chats (newest first, the names the chats menu shows, and when each last changed),
  then Cancel. The box: Delete, then Cancel (side by side; see "The two-button confirm box"). The picker's stops are siblings in its box, so Steam's own Up and Down walk
  them; the picker has **no move handlers of its own**, and Left and Right are Steam's. The rows sit in a list that
  scrolls (tall as 46% of the screen) and Steam scrolls the focused row into view.
- **A** (`onOKButton` on the row's `Focusable`) or a tap (`onClick`) acts once. A on a chat opens the Delete box for
  that chat and **deletes nothing**. A on Cancel (picker or box) keeps everything.
- **B anywhere** (the `ModalRoot`'s `onCancel`) keeps all ten chats and changes nothing: from the picker it closes the
  picker; from the box it closes the box **and the picker under it**, so one B from the box lands back on the name,
  not in the picker.
- **Delete** (the only press that removes a chat) deletes the picked chat, and only if that worked makes the new chat
  (it becomes the open one, on top), then closes the box and the picker. If the delete does not go through, no
  chat is made. The session is saved once more after the new chat is made, because closing a box rebuilds the plugin
  from the save made when it opened.
- **Where the ring lands.** After Delete, after Cancel and after B alike: **on the chat's name in Decky's bar**, by
  Steam's transfer (`returnRingToChatName`), through the box-return registry under the id "chat-slot-rename" that
  the rename and delete boxes use. The memory of where to return lives in that module, outside every component,
  because closing a Decky box rebuilds the tab behind it. The menu closed before the picker opened, so it is not
  there to return to. After Delete the name shows the new chat ("New chat").
- **LT and RT at ten chats** do not step onto the new-chat spot (an empty chat that a first question would make
  into a saved one): a question asked there would need a new chat, and at ten that has to go through this picker.
  They still walk the ten chats.
- **Not backed by a device row yet.** The Deck check: with ten chats, New chat shows the picker; B cancels and ten
  remain; a pick then A on Cancel keeps ten; a pick then Delete leaves ten with a fresh chat on top, the picked
  chat's file gone and no other chat file changed.

### The + and the delete icon on the chat's name row (plan 87 F5)

The maintainer's call 2 of 2026-10-09: two quick actions at the two ends of the chat's name row in Decky's title
bar. **A + before the name** starts a new chat; **a delete icon after the name** opens the usual Delete chat? box
for the open chat. Icons only, no words; spoken names "New chat" and "Delete chat". The chats menu keeps both of its
own actions. Code: `ChatRowIcons.tsx` (the two stops), `chatRowIconNav.ts` (their nav ids, "chat-name-new" and
"chat-name-delete", and the note of where the delete box gives the ring back), `chatRowActions.ts` and
`useChatRowActions.ts` (the Main tab's two calls, handed to the icons through a small module because the title bar is
another React tree), `chatRowMoves.ts` (Up, Down and LB/RB, shared with the name).

```
[Decky's back arrow]  [ + ]  [ the chat's name ]  ....  [ delete ]
        ^ Left from +        Right/Left between the three      Right from delete: holds
          (Steam's own)      Up: tab bar   Down: the chat's first stop   LB/RB: previous/next tab
```

- **Stops, left to right in the page:** the + (A or tap: `useChatRowActions`' new chat), the name (unchanged: A opens
  the chats menu), the delete icon (A or tap: the Delete chat? box). The icons are drawn before and after the name in
  the page, so Steam's own walk from Decky's back arrow (Right) reaches the + first.
- **Moves.** From the name: **Left** takes the + and **Right** the delete icon, both by Steam's transfer (the nav
  node of the stop, never a plain `focus()`); Right holds (claimed) if the delete icon cannot be reached. From the
  **+**: **Right** takes the name; **Left** is not claimed, so it is Steam's own, onto Decky's back arrow (the same
  as from the name before). From the **delete icon**: **Left** takes the name; **Right holds** (claimed, nothing
  moves: nothing of bonsAI lies to its right). **Up** takes the tab bar and **Down** the chat's first stop from all
  three stops, and **LB and RB** switch tabs from all three (the ring goes to the tab bar first), by the shared
  `chatRowMoves.ts`; an open chats menu closes as the ring goes.
- **A.** On the +: a new chat, through `useStartNewChat` (F2's one rule), so below ten chats it makes the chat at
  once (the ring stays on the +), and at ten it opens the picker (see "New chat at ten chats" above; its boxes give
  the ring back to the name). On the delete icon: the Delete chat? box for the open chat (`useChatSlotDeleteConfirm`,
  the action on the left, opening on Cancel on the right), exactly the menu's Delete chat. The delete icon is **greyed at the new-chat
  spot** (nothing saved to delete), as the menu's Delete chat is: still a stop, A does nothing.
- **B on either icon** returns the ring to the name (`takeChatNameFocus`) and is claimed with `preventDefault`, or
  Decky's own B would leave bonsAI. B on the name is unchanged.
- **Where the ring lands after the Delete chat? box.** **Cancel or B: on the delete icon** (nothing changed, the person
  stays where they were). **Delete: on the chat's name** (the chat the icon was for is gone; the delete wrapper
  re-registers the name as the box's return owner before the box closes). Both by Steam's transfer through the
  box-return registry under the id "chat-slot-rename"; for about a second afterwards a landing on Decky's back arrow
  (where Steam put the ring as the box closed, 2026-10-08) is taken back to the same stop. **The note of which of
  the two it is lives in `chatRowIconNav.ts`, outside every component**, because closing a Decky box rebuilds the
  tab behind it; the transfer looks the icon up by its registry id each time it runs, so an icon drawn again between
  the open and the close is still reached (tested with the title bar unmounted and mounted between the two).
- **The ring look.** The icon's `class` attribute is static: Steam writes its own `gpfocus` marker into it, and a
  React state change rewriting the attribute wiped the marker (the test model lost the ring the first time). The
  white ring and the greyed look are `data-ring` and `data-off` attributes.
- **The row's width.** Each icon takes 26 points (24 and a 2-point gap on its inner side). Decky's back arrow keeps
  its 40 whatever the name (plan 87 B7: bonsAI's part of the bar starts from nothing, not from its content's
  width, and the empty space that centres a short name gives way first). The name sits between the icons and a long
  name spills into the empty space on its right, **never under the delete icon**; a short name stays centred on the
  panel's centre line.
- **Not backed by a device row yet.** The Deck check: both icons visible; Left from the name puts the ring on +, Right
  on the delete icon, each fully visible; A on + makes a new chat; A on the delete icon opens the Delete chat? box
  with the ring on Cancel, and Cancel keeps the chat and puts the ring back on the delete icon; B from each icon
  returns the ring to the name; the back arrow's box is the same width with a 14-letter and a 60-letter name.

### The Show details chips grid (plan 87 F3)

The chips under an answer's Show details ("This answer" tab, and the same ladder under an older turn and in the
Session tab) are a grid. They are packed into rows that fit the column: in reading order, unless letting a
narrow chip move up into the room left at the end of an earlier row saves a whole row. Each chip's place is a
CSS `order`, so no chip element is ever moved or rebuilt and the one holding the ring keeps it. The eight chips
the Deck showed on 2026-10-09 make five rows either way (no three of them fit side by side in 300 px):

```
toggle  "This answer | Session"                 (Up from the top row, Left from the first chip)
  [Knowledge base]  [KB: 13 sections]          row 1
  [Read current TDP]  [Reply style: balanced]  row 2
  [Thinking: Balanced · 65 s · ~626 tokens]    row 3
  [Spoiler risk: low]  [Routed gemma4:e2b-…]   row 4
  [Developer details]                          row 5
  ┌ the open chip's details, under the whole grid ┐
  └───────────────────────────────────────────────┘
whatever Down past the ladder reached before    (Down from the bottom row, Right from the last chip)
```

Code: `ContextChipLadder.tsx` (the moves), `chipLadderGrid.ts` (`packChipRows`, `rowsFromBoxes`, `gridMove`),
`useChipGridOrder.ts` (measures and packs after every draw).

- **Stops.** One per chip, as since plan 79; the chip holding the ring is the open one, and its details are drawn
  under the grid. The caption "Behind this answer · N of M" counts in drawn order.
- **Left and Right** step through the chips in drawn order, row after row: Right at a row's last chip goes to the
  next row's first chip, Left at a row's first chip to the previous row's last chip. Walking Left or Right reaches
  every chip and no press does nothing.
- **Up and Down** move to the row above or below, onto its chip nearest in x (by the chips' centres; a tie goes to
  the left one). The rows are read off the chips' boxes at the moment of the press, never from the packing, so the
  walk always matches what is drawn. Down from row 1's left chip on the eight chips above: Knowledge base, Read
  current TDP, Thinking, Spoiler risk, Developer details.
- **Leaving.** Up from the top row and Left from the first chip go where Up from the first chip always went
  (`onMoveUpFromLadder`: the This answer | Session toggle; on an older turn, Show details' own line; in the
  Session tab, the session row above). Down from the bottom row and Right from the last chip go where Down from
  the last chip always went (`onMoveDownFromLadder`), after first scrolling the rest of a tall details box into
  view if its end is behind the dock (that press keeps the ring on the chip).
- **Every move inside the grid** is a plain `focus()` between sibling chips in the one ladder container, the case
  AGENTS.md allows; leaving goes through the caller's own transfer, unchanged. **While the panel's page lacks the
  browser's focus** (plan 103 F1) a step is Steam's transfer onto the chip's own nav node instead, and a refused
  transfer gives the press up to Steam: the plain step used to claim the press with the ring left behind, so on two
  rows Down from the top row moved the open chip's fill once and then nothing.
- **Coming in from outside (plan 103 F1).** The "This answer | Session" toggle and the grid's root each have their
  own Steam stop, registered the notes line's way (`registerRowNav`, read by `focusRowElement`), so Down from Hide
  details or the notes line, Up from a chip, and Up from the suggestion chips reach them by Steam's transfer even
  with the page out of focus (before, those hops failed there and the chain went on to the suggestion chips past the
  open panel). The grid's stop is a transfer onto the **open** chip's own node, not the root's: Steam's transfer into
  a container picks a child of its own choosing. Device row: P103-DETAILS-STRIP-01.
- **The Session box's list (plan 111, board 10 tab 1, pick B).** Under Sum up, the box lists the chat's newest five
  questions, oldest of them first, one stop each, then one stop more, "Show all N" (N counts every question listed;
  five or fewer draw no such line). Down from it reaches the lit question's chips, and Up from those chips returns to
  it. A on it lists every question and hands the ring to the oldest by that row's own Steam stop, asked again as it
  settles (`settleRing.ts`) until the ring is there or a button is pressed. Closing the box resets the list to five.
  Code: `SessionContextStrip.tsx`; pinned by `SessionContextStrip.showAll.walk.test.tsx`.
- **B** closes the ladder (`onCancelButton` on each chip), unchanged. **A** does nothing on a chip, unchanged.
- **Scroll (plan 87 call 6: the details stay readable).** When a chip opens, by a step or by the ring arriving, its
  box's end must be above the dock. If it is, nothing moves. If not, one smooth scroll of just enough
  (`chipLadderPlacement.ts`), but never so far that the chip itself rises into the 116 px Steam keeps clear at the
  pane's top: Steam would glide it back down at the next press, and the two would fight. A chip off the top comes
  back to that line, where Steam's own glide would put it; a chip behind the dock comes out just above it, where
  the lift would. So neither Steam's glide nor the lift finds anything left to do, and every later pass of the
  placement (a frame later, then 150, 300 and 900 ms, the lift's own schedule) measures and stops. A box too tall
  to show with its chip (Developer details on the Deck's own screen) shows its end on the **first Down**, which
  keeps the ring on the chip; the next Down moves on. Nothing scrolls once the ring has left the chips.
- **Round two (plan 87, after the Deck run of 2026-10-10 with a 500 px Developer details box):**
  - **The second Down always moves on.** A Down that showed the rest of a box is remembered; another Down with no
    step in between leaves the grid (or crosses to the next row), whatever the box measures. Before this, a Down
    that asked for a scroll the pane could not give kept the ring on Developer details for ever.
  - **Room to clear the dock.** The ladder is often the last thing above the dock, with less content after it than
    the dock is tall, so a box at the pane's end could never come out from behind it. The held block now also
    grows by the shortfall before such a scroll.
  - **Leaving a tall box, one move.** When the chip the ring lands on, or the grid's top row, sits inside Steam's
    116 px top margin (after the rest of a tall box was shown), the grid comes down in one smooth move until its
    top row meets Steam's line, as far as the open box's end allows. Steam pulled each row down by itself before
    (73.4, 29.7, 31.2, 28.9 px on four steps of a Left walk). The first look after a landing goes only where
    Steam's own glide puts that chip, so the two never pull different ways.
  - **Left off the first chip is held when nothing above takes it** (claimed, the ring stays), as Left at the
    first chip was before the grid: a Left nobody claims is Steam's own, and on the Deck it carried the ring out
    of the plugin into Steam's side tabs. Up from the top row keeps its old fall-through.
- **Round three (plan 87, after the Deck run of 2026-10-10 02:20, build 95139093,
  `plan87-P87-F3-CHIPS-GRID-try2.json`):**
  - **Steam glides any stop whose top is over its line**, not only one lying wholly inside the 116 px: the
    second chip, at 144.1 to 168.5 with the line near 168, moved 23.5; the toggle above the grid moved 57.8.
  - **Leaving a tall box, one move takes everything the walk back can reach under the line**: the grid's top
    row and the stop drawn just above the grid (the "This answer | Session" toggle; a session row in the Session
    tab; measured, never focused), as far as the open box's end stays readable. Then Left, Up and the toggle
    itself move nothing. That move only ever goes down: a later look never scrolls back up after Steam's glide
    (a box end left hidden shows on the first Down). It starts only when the ring lands on a chip over the line,
    or the chip or top row lies wholly over it; the toggle over the line on its own (left there by a tall first
    box lifted on the way in) never moves the row while the walk goes on.
  - **The ring coming in from outside is placed too.** Down from the toggle and Up from the Hide details line
    focus the ladder's root, which hands the ring to the open chip. Steam stamps its ring a tick after that focus
    event, so the arrival used to read the ring as still outside and do nothing: the first chip's box, entered
    from the toggle, stayed 25.8 px behind the dock, and Developer details, entered from below, kept its end
    hidden while the next Down left (the memory "Down already showed this box's end" was never reset). Now the
    first look at an arrival places the chip without asking, and the later looks still stand down once the ring
    has left. So from below: Steam's glide, then the first Down shows the box's end, the next Down leaves.
- **The held block** (`bonsai-chip-ladder-hold`, unchanged): a step to a shorter box near the pane's end would let
  the browser clamp the scroll and jump the whole row; an empty block after the box keeps the pane's height for
  that step. Its two later checks stand down once the placement has scrolled for the step, so they never undo it.
- **No layout** (a test page): each chip is a row of its own, so Down steps one chip at a time, as before the grid.
- **Not backed by a device row yet.** The Deck check is in the plan 87 lane report.

### The tab bar in Steam's strip, and Decky's bar per tab (plan 84 step 6)

Plan 84 step 6 moves the tab bar out of bonsAI's box, up into the 14-point strip Steam leaves empty at the top
of every Quick Access page plus the top 6 points of Decky's title padding (drawing frame "Z"). While bonsAI is
open, Decky's own page is moved up 14 (Steam's shared padding is never touched: plan 84 test B), Decky's title
padding grows from 6 to 20 and the bar is drawn in it by bonsAI's title view, Decky's 16-point gap shrinks to 4,
and the page gets the 14 points back at its bottom. Off the Main tab, Decky's back arrow is hidden and no name is
drawn, so Decky's bar is the strip alone. Everything is put back when bonsAI closes, and nothing is changed when
Decky's bar is not the shape this expects (the bar then stays in bonsAI's box, with the routes of steps 4 and 5).
Code: `deckyHeaderShape.ts`, `deckyHeaderLayout.ts`, `deckyTitleParts.ts`, `TitleTabStrip.tsx`,
`ChatTitleView.tsx`, `useTopStripTabBar.ts`.

```
Main tab                                            other tabs
y 0-20   [LB .. icon NAME .. RB]   the tab bar      y 0-20   [LB .. icon NAME .. RB]   the tab bar
            | Down        ^ Up                                  | Down        ^ Up (the body's own exit)
y 20-48  [<-]  [ the chat's name ]                  y 24-    the tab's body (TabBodyFocusRoot)
            | Down        ^ Up (takeAboveTheChat)
y 52-    the chat: its first stop
```

Stops: the tab bar (one stop, step 4's) and the chat's name (step 5's). Decky's back arrow is Decky's own control.

- **The tab bar.** Left and LB open the previous tab, Right and RB the next, wrapping, always claimed (past the
  bar Steam would walk out to its own column of tab icons), and the ring stays on the bar. **Up holds** (claimed,
  nothing moves: nothing lies above, and Steam's own Up found nothing there on 2026-10-08). **Down on Main goes to
  the chat's name** by Steam's transfer (the "chat-name" nav node), or, when the name is not drawn yet, to the
  chat's first stop; on the other tabs Down goes to the tab body's root as before. A does nothing; B is Steam's
  own, and Decky's plugin box takes it back to Decky's list.
- **The chat's name.** **Up goes to the tab bar** and **Down to the chat's first stop** (`takeChatFirstStop`: the
  "N earlier" line, the first question's text, or the question box), both by Steam's transfer; either closes an
  open chats menu as the ring goes. Left and Right reach the + and the delete icon (plan 87 F5, below).
  **LB and RB switch tabs from the name too**, and the ring goes to the tab bar first, because the other tabs draw
  no name (left alone, the ring would sit on a control that is gone).
- **Decky's back arrow** (Main only) takes no handler of ours. The name is drawn before the bar in the page (the
  bar is placed at the top by the stylesheet) so that **Right from the arrow reaches the name**, if Steam walks
  Decky's bar in page order: on 2026-10-08 Right from the arrow reached the stop drawn next after it in the page
  (the test bar, then). That reading rests on that one measurement, not on Steam's code: P84-RING-01 checks it.
  **Up from the arrow cannot be routed to the bar by hand**: the arrow is Decky's own button, its moves are not
  ours to set, and a direction read in a button-down handler is dead on the device. Steam's own Up from the arrow
  moved nothing on 2026-10-08; the bar is reached from the arrow by Right then Up. Down from the arrow is Steam's
  own and was not measured with the bar gone from bonsAI's box (a landing on Steam's hidden tab buttons is thrown
  to the bar by the hidden-header trap).
- **Into the top, unchanged in kind:** Up from the top of the chat (`takeAboveTheChat`: the "N earlier" line, the
  first question's text, the first archived row, the chips on an empty chat) goes to the chat's name now, the
  stop right above the chat; Up from the top of a tab body (`TabBodyFocusRoot`), B in a tab body
  (`onCancelFromTabHeader`) and the hidden-header trap go to the bar, which is in the strip now.
- **Never on a hidden control.** Off Main, the name is not drawn at all, and the arrow is hidden: the bar claims
  Left, Right and Up, so no move of ours leads onto the arrow. Steam can still put the ring there itself (plan 84
  test C: Right from Steam's column of tab icons landed on the invisible arrow every time), so **while the arrow
  is hidden, a landing on it is caught** and handed to the tab bar (`deckyHeaderShape.ts`, a watch on the arrow's
  ring marker, like the hidden-header trap), including a ring already on it as it hides (a tab chosen by touch).
  On Main the arrow is visible, Decky's own, and left alone: a person who walks Left onto it stays there.
- **The ring watch after a reopen** counts the bar and the name as bonsAI's (see step 5's section): a ring on the
  bar in the window's first seconds goes to the question box; on the name, it stays.
- **Not backed by a device row yet.** Rows P84-HEIGHT-01, P84-OTHER-01, P84-BACK-01, P84-QAM-01 and P84-RING-01
  (plan 84 § 6) are in the lane report.

### The Ollama tab's setup buttons (plan 87, B13 + B14; plan 105, lane D4; plan 107, lane M2)

Update AI & models (Install Ollama on a Deck with no engine) runs in place on the tab, after one box that asks first (plan
107 lane X1, board 6 tab 7 pick A): "Update Ollama?" with the size, the sites and, when community copies are installed, a line
that they will not be updated, and the ring on its Cancel (A, Left, A starts it). With Internet downloads off the one box is
"Turn on internet downloads?" with the same words; its yes turns them on and starts the update. Cancel or B closes the box and
the ring returns to Update. The block is `OllamaLocalSetupBlock.tsx` inside `OllamaWhereAiRunsSection.tsx`, the tab's first
section, called "AI & models" since plan 107 (lane M2, board 6 tab 5; it was "Where AI runs"). While a run goes, Update gives
way to one job card (`downloads/JobCard.tsx`, board 5 tab 2, round 2 B) whose only stop is its Cancel.

**AI models** (`OllamaModelsButton.tsx`, plan 107 lane M2) is the one way into the AI models box from the tab: its name,
the licence level beside it, an arrow. With the AI on this Deck it sits under Update (or the card), in the place Browse
models had; with the AI on a PC it sits after the connection row and its result line. The tab's old fifth section ("AI
models", one button) is gone. One return-focus id, `ollama-models-hub`, held in the registry module (so it outlives the
tab being rebuilt when the box closes); the button registers with Steam's transfer onto its row's node, and the ring comes
back to it after the box closes, in both states. Every move onto it from outside its row (Down from Update, Cancel, Test
connection or Find LAN; Up from the Knowledge base line with the AI on a PC) is the button's own `take`: Steam's
transfer onto its node, so the ring follows with the panel's page out of the browser's focus too.

```
Run AI on this Deck (switch)
   | Down                                  ^ Up
Start the AI with the Deck (switch)
   | Down -> Update, or the card's Cancel  ^ Up
-- no run --------------------------------------------------------------
Update AI & models   (reads "Checking..." while a press waits for the connection check)
   | Down  -> AI models                    ^ Up -> Start the AI with the Deck
-- a run going ---------------------------------------------------------
[ job card: title, bar, what it is doing, how far, the sites ]  Cancel
   | Down  -> AI models                    ^ Up -> Start the AI with the Deck
   Right holds still; Left is Steam's own (out to its menu, as from Update)
------------------------------------------------------------------------
AI models   Open source only (recommended)  >
   | Down  -> the connection line          ^ Up -> Update AI & models, or the card's Cancel
( dot ) Connected to this Deck's AI / Ollama v0.40.2 . 3 models . 127.0.0.1:11434   (the connection line)
   | Down  -> the next section's line      ^ Up -> AI models
   Right holds still; Left is Steam's own (out to its menu, as from Test connection before)
```

With the AI on a PC (switches as above; Down from the second switch goes straight to Test connection, past the Save row
and the address box, as before plan 107):

```
Save current PC address as quick host
PC address [______]   Test connection   Find LAN        (Right / Left between the two buttons)
   | Down  -> AI models                    ^ Up -> the address box, else the Save row
This Deck's IP: ...   Connected . Ollama vX . N models      (words, not stops)
AI models   Open source only (recommended)  >
   | Down  -> the next section's line      ^ Up -> Test connection (Find LAN while it is greyed)
```

- **The two switches hold their Up and Down on a Focusable around them** (DenseSwitchRow's `navOnWrapper`), and every
  move onto a switch, onto Update, AI models or the card's Cancel is Steam's transfer onto that row's node first, then
  the button's own focus if that did not land it. A ToggleField's own handler is not honoured: Steam's own move runs
  after it, which on the Deck took Down from "Start the AI with the Deck" past Update onto Browse models (plan 105 block D1,
  plan105-P105-D1-SWEEP.json; not seen again on the follow-up, P105-M-DOWN-SKIPS).
- **A on Update opens its box first, and the box's yes puts the ring on the card's Cancel.** Update leaves the page with the
  ring on it, and its row hands the ring on (`useHandRingOnGone`) through Steam's transfer onto Cancel's node. The press
  always opens a box ("Update Ollama?", the starter models question, or "Turn on internet downloads?"); the box closing
  rebuilds the tab and the shell hands the ring back to whichever owns `ollama-local-setup` then: Cancel once the run has
  started, else Update (the shell's note is armed only because a box really opens: under the parental lock none does, and
  a message says why).
- **A on Cancel in the first half second does nothing** (`runningJobs.ts`, `DOUBLE_PRESS_GUARD_MS`): a double press on
  Update cannot start and cancel at once. Later, A sends the cancel once and the card reads "Stopping the update".
- **When the run ends** (finished, failed or cancelled) the card goes and a ring on Cancel goes to Update (Deck
  2026-10-14, plan93-P93-B10-CANCEL.json); a ring anywhere else stays where it is.
- **The connection line is Test connection and its result in one** (`OllamaConnectionLine.tsx`; board 5 tab 2, round 1
  C), 44 px in every state: "Not tested yet", "Checking the connection" (also while the quiet check runs as the tab
  opens), "Connected to this Deck's AI" or "Not reachable: Test again", with the full sentence on the row for the help
  strip. It is a stop in every state, a run going included, so the chain through it is the same Down and Up (before,
  Test connection was greyed during a run: Down skipped it, Up from the next line landed on it). A on it while a run
  goes starts no check (a check can start the service under the installer). The ring stays on it through a check:
  the line's words change, the element does not. With the AI on a PC the row keeps the address box, Test connection
  (which reads "Testing" while it checks, not a lone "…") and Find LAN side by side, as before.
- **The lines under the buttons are not a stop.** Plain text: the last result (or the hint before any run) and the sites
  the downloads come from, read from the back end's setup status, so a rebuilt tab still shows them. The raw installer
  lines are not on the tab any more; they go to the plugin's log.
- Pinned by `OllamaWhereAiRunsSection.walk.test.tsx` (the walk, with and without a run),
  `OllamaWhereAiRunsSection.jobCard.test.tsx` (the ring on Cancel at the press, the half-second guard, the ring on
  Update at the end, read off Steam's marker; the connection line's height and ring through a check),
  `OllamaTab.jobWalk.test.tsx` (the whole tab walked with a run going, Steam's scroll modelled, the same stops both
  ways), `OllamaConnectionLine.test.tsx` (its four states) and `OllamaWhereAiRunsSection.inPlaceSetup.test.tsx` (no
  box, the lines). Device row: P105-OLLAMA-BUTTONS-01.

### The download bar at the bottom of the panel (plan 105, lane D4)

While a download runs and its job card cannot be seen (its section folded shut, the card scrolled off, or another
tab), one bar of 56 px sits at the very bottom of bonsAI's panel, under the help strip: the job's title, what it is
doing, a thin progress line, Cancel, and "2 jobs" when two are out of sight (board 5 tab 2,
round 2 "Elsewhere"). `downloads/JobBar.tsx`, drawn once by index.tsx as the last child of the tabs box; the card says
whether it is in sight (`useJobFaceInSight`, `downloads/JobCard.tsx`).

```
... a folded tab's last line or control            On Main: any stop of the question box's strip
   | Down                                              [paperclip] [mode] [mic or Stop] [X] [Ask]
Open all (floating button)                             | Down -> the bar's Cancel, while the bar shows
   | Down -> the bar's Cancel, while the bar shows (else holds)      ^ Up, B -> back to where the ring came from
On Search, Permissions and About: the tab's last stop | Down -> the bar's Cancel, while the bar shows
[ spinner  Updating AI & models      (2 jobs)  [Cancel]   ]
   Left from Cancel -> "2 jobs";  Right from "2 jobs" -> Cancel;  Down holds;  LB / RB switch tabs
   Left at the bar's left end holds twice; the third Left in a row goes to Steam's menu (§ "Left out to Steam's menu")
```

- **Every way onto the bar is a transfer** onto a registered node (`job-bar`, `job-bar-more`): the bar is outside
  Steam's pane. The way back (Up, B, and the bar's Cancel going away under the ring) is to where the ring came from;
  with that gone, the tab's first stop (the question box on Main), then the tab bar: never on nothing.
- **The way back holds only on the tab the ring came from** (plan 107 lane M3). The bar stays put across LB and RB,
  and a tab left behind may still be drawn, hidden: after Down onto Cancel from Main and RB to another tab, Up or B
  lands on that tab's first stop, never on a hidden Main button. Pinned by `MainTabUnifiedAskBar.jobBar.test.tsx`.
- **On Main, Down from any stop of the question box's strip lands on the bar's Cancel** (plan 107 lane M3, board 6
  tab 6 pick B): the paperclip, the mode button, the mic (or Stop while an answer is written), the X (with words)
  and Ask. Each sits in a Focusable with its own nav node (`StripNavStop` in `AskStripSendButtons.tsx`; the mic's
  is `ask-mic`), whose Down calls `takeJobBar` with that node, so Up or B on Cancel comes back to the very stop the
  ring left, by Steam's transfer. A stop that rests by then (the paperclip or Ask once an answer is being written:
  the plugin's own state, because a greyed button still takes the ring) or has gone (the X once the box is empty)
  sends the ring to the question box instead. Down from the question box itself still lands on Ask (two presses,
  Down and Down, from the box to Cancel, as drawn). With no bar, Down from the strip is Steam's own, as before.
  Two exceptions keep today's move while the bar shows: a menu of the strip open (its own Down goes into the menu),
  and an attached screenshot's row, which sits between the strip and the bar: Steam's own Down lands on that row, as
  before, and the row is a stop of the same kind (`ask-attachment-row`): Down from its picture or its Remove lands on
  Cancel, and Up comes back to the row's first button (the picture); with the screenshot removed meanwhile, to the
  question box. With no bar the row's moves are as before. Pinned by
  `MainTabUnifiedAskBar.jobBar.test.tsx` (Steam's scroll modelled, bounded walks, the page with and without the
  browser's focus). Device check: M-BAR.
- **On Search, Permissions and About, Down from the tab's last stop lands on the bar's Cancel** (plan 107 lane X2).
  These three tabs have no Open all button, so before this nothing led to the bar from them. The last stop is where
  nothing else lies below: on Search any stop of the last row (the last note, or the last match; the open note's
  text), on Permissions the Internet downloads switch, on About Bugs & Feature Requests and the QR code beside it.
  Each already ended the tab's walk (Search's and About's held Down still; Permissions' was Steam's own and went
  nowhere), so a tab taller than the screen still scrolls to its end first. The Down handler sits on that stop
  (`useSearchNav.ts`, the last row's Focusable in `PermissionsTab.tsx`, `AboutLinks.tsx`) and calls `takeJobBar`
  with Steam's transfer back onto that very stop, so Up or B on Cancel returns there; on Search, a stop gone
  meanwhile (the notes narrowed by a game picked by touch) sends the ring to the same place in the tab's last row as
  it is now. With no bar every press is as before. Pinned by `SearchTab.jobBar.test.tsx`,
  `PermissionsTab.jobBar.test.tsx` and `AboutTab.jobBar.test.tsx` (the shared checks in
  `test-harness/tabEndBarSuite.tsx`: Steam's scroll modelled three ways, bounded walks with no stop twice, the bar
  coming and going under the ring, the page with and without the browser's focus).
- **When the job ends** out of sight, the bar says how it ended for four seconds ("Update finished", "Update
  cancelled"; "Update failed" stays until the line under the buttons is in sight) and has no button; a ring on its
  Cancel goes back to where it came from.
- **The "2 jobs" chip has a hand-over too** (plan 106, lane F3). When it leaves under the ring (one of the two jobs ends,
  or its card comes back into sight) the ring goes to the bar's Cancel; if the bar goes with it (both jobs ended), the
  way Cancel's own hand-over goes: where the ring came from, else the tab's first stop, else the tab bar. A ring
  somewhere else stays where it is. Pinned by `JobBar.chipHandOver.test.tsx`.
- **A press on the bar's Cancel is ignored for half a second after the job the bar shows changes** (the shown job ends,
  the bar is switched with the chip, or the bar first appears): with two jobs and the ring left on Cancel, the same button
  then means the other job, and a press aimed at the first must not stop the second. Same half second as the guard at the
  start of a job (`cancelBarJob`, `JobBar.shownJobChanges.test.tsx`).
- **X stops nothing** (plan 107 lane X2; board 6 tab 7, pick C: "I don't want x to stop anything"). Only A, or a tap,
  on a Cancel button stops a job: the job card's on its own tab, the bar's, the first-time setup card's Stop. No tab
  body, bar or card hears X, so Steam does with it what it does anywhere else, and neither Cancel carries an X sign
  any more. Before this, X cancelled the job from anywhere in every tab but Main (plan 105 lane D4), and the bar
  showed "Cancel X" off Main. Every tab reaches the bar's Cancel by the D-pad (Main from the strip, the folded tabs
  from Open all, Search, Permissions and About from their last stop, above). Pinned by `xStopsNothing.test.tsx`.
- **The first-time setup's card on Main wins.** While it is up (`main-tab/FirstRunSetupCard.tsx`), the bar does not
  show the same run on Main; the two cards for one run are kept apart in `runningJobs.ts`, so the order a tab slides
  away and the next one comes in does not matter.
- **Room:** the bar is part of the tabs box's column, not drawn over it, and the stylesheet takes its height off
  Steam's pane (`jobLook.ts`), so the pane, the Main tab's question box and a folded tab's help strip and Open all
  button (placed from the pane's bottom, TabHelpStrip.tsx) all sit above it, and Steam's scroll keeps the ring clear.
- Pinned by `OllamaTab.jobBar.test.tsx` (the bar only while the card is out of sight: folded, scrolled off, another
  tab; Down from Open all, Up and B back; X stops nothing; the ring back to Open all when the run ends; two
  jobs; the dock ending where the bar starts) and `runningJobs.test.ts`. Device row: P105-OLLAMA-BUTTONS-01.

### The knowledge library's download card (plan 106, lane F3)

While the knowledge library downloads (a fresh Download, or an Update that found a newer library), one job card
(`downloads/JobCard.tsx`, the same card as the Ollama tab's) stands in for the whole Download / Update and Remove row in
`knowledge-library/KnowledgeBaseSection.tsx`, with its Cancel at the top right. `knowledgeLibraryJob.ts` keeps the card
in step with the back end's status and, while no library section is on screen, reads that status itself every 1.5
seconds so the bar at the bottom of the panel follows the download to another tab or a folded section.

```
Use local knowledge base (switch)         [the meaning-search Pull button sits between, when it shows]
   | Down -> the card's Cancel (Steam's transfer onto its node)      ^ Up -> Steam's own
-- no download ----------------------------------------------------------
Update / Download knowledge base     Remove
-- a download going ------------------------------------------------------
[ job card: title, bar, what it is doing, how far, the sites ]  Cancel
   | Down -> Steam's own, to the lowered-notes row or the next section's line      ^ Up -> the switch
   Right holds still; Left is Steam's own (out to its menu on the first press, as from the buttons it stands in for)
-------------------------------------------------------------------------
```

- **A on Update (or the storage picker's pick) puts the ring on the card's Cancel on the same press.** The button
  leaves the page with the ring on it and its row hands the ring on (`useHandRingOnGone`) through Steam's transfer onto
  Cancel's node, then the button's own focus if the transfer did not land. A box opened by the press (the picker, the
  download notice) rebuilds the tab on close: the shell hands the ring back to whichever owns `kb-download` then, which
  is the card's Cancel while the card is up, else Update.
- **When the download ends** (finished, failed or cancelled) the card goes and a ring on Cancel goes to Update (the same
  hand-off the other way); a ring anywhere else stays where it is.
- **Cancel is the row's only stop while the card is up.** Download / Update and Remove are not drawn then, so Down from
  the switch lands on Cancel and Up from the next section lands on it (`kbCancelBtnRef`, filled by the card's
  `cancelButtonRef`).
- **A on Cancel in the first half second does nothing** (`runningJobs.ts`); a later A sends the stop once and the card reads
  "Stopping the download". A stop the back end refuses or never answers puts Cancel back with "Could not stop. Try again."
- **Under the buttons, while no download runs:** the last result ("Download cancelled. Nothing was installed ...", a
  failure, "Library updated.") and the sites line (`KbLibraryResultLines.tsx`). Plain text, not a stop. It is also the
  job's face once the download is over: the bar's "Library download failed" stays until a person can read these lines.
- Pinned by `KnowledgeBaseSection.cardRing.test.tsx` (the ring at the press, Down from the switch, the ring on Update at
  the end), `OllamaTab.kbJobWalk.test.tsx` (the whole tab walked with a download going, Steam's scroll modelled three
  ways: Cancel once each way, never Download, Update or Remove, no stop twice; Left), `KnowledgeBaseSection.jobBar.test.tsx`
  (leave the tab: the bar; come back: it goes; Cancel from the bar; a download that ends while away) and
  `KnowledgeBaseSection.test.tsx` (the card's words and Cancel). Device row: P105-JOB-CARD-ELSEWHERE-01.

### The voice install's card (plan 106, lane F3)

While the voice engine installs (Settings tab, "Voice input" section), one job card (`downloads/JobCard.tsx`) stands in for
the "Install voice engine" / "Reinstall voice engine" button in `voice/VoiceInputSettingsSection.tsx`, with the
install's first Cancel at its top right. `voiceInstallJob.ts` keeps the card in step with the back end's install status
and, while no voice section is on screen, reads that status itself every 1.5 seconds so the bar at the bottom of the panel
follows the install to another tab or a folded section.

```
STT model row (tiny.en / base.en)
   | Down -> Steam's own                                              ^ Up -> the section's line
-- no install ------------------------------------------------------------
Install voice engine  (or Reinstall voice engine)
   | Down -> the next line (handed in by the tab)                     ^ Up -> Steam's own
-- an install going ------------------------------------------------------
[ job card: title, bar, what it is doing, how far, the sites ]  Cancel
   | Down -> the next line (the same hand-off)                        ^ Up -> Steam's own
   Right holds still; Left is Steam's own (out to its menu on the first press, as from the button it stands in for)
--------------------------------------------------------------------------
```

- **A on Install puts the ring on the card's Cancel on the same press** (the button leaves the page with the ring on it and
  its row hands the ring on through Steam's transfer onto Cancel's node, then the button's own focus if that did not land).
  **When the install ends** (done, failed or cancelled) the card goes and a ring on Cancel goes back to the install button.
  A ring anywhere else stays where it is.
- **A on Cancel in the first half second does nothing**; a later A sends the stop once (`cancel_voice_install`) and the card
  reads "Stopping the install". A stop the back end refuses or never answers puts Cancel back with "Could not stop. Try
  again." A stopped install ends as "cancelled": under the button, "Install cancelled. Press Install voice engine to start
  again." in the calm colour, not the red of a failure.
- **A box before the install** ("Turn on internet downloads?", or the once-per-site notice) rebuilds the tab on close. The
  install button says "it was me" only while a box really opens (`rememberReturnWhileBoxOpens`, id `voice-install`) and
  the shell's restore reaches whichever owns that id then: the card's Cancel once the install has begun, else the install
  button, both through Steam's transfer. The rebuilt copy follows the install it did not start and reads its result when
  it ends, so a failed or cancelled install says why under the button.
- **Under the button, while no install runs** (`VoiceInstallResultLines.tsx`): the last result and the sites line. Plain text,
  not a stop; it is the job's face once the install is over (the bar's "Voice install failed" stays until it can be read).
- Pinned by `VoiceInputSettingsSection.boxReturn.test.tsx` (press, rebuild the tab, answer yes, end the run failed or
  cancelled: the ring on Cancel, then on Install, the reason shown; and the same with downloads on and no box),
  `VoiceInputSettingsSection.jobCard.test.tsx` (the ring at the press and at the end, the card's words by stage,
  Cancel and its half second, a refused stop, the bar when you leave, Cancel from the bar, an install that ends while
  away) and `SettingsTab.voiceJobWalk.test.tsx` (the whole tab walked with an install going, Steam's scroll modelled three
  ways: Cancel once each way, never the install button, no stop twice). Device row: P105-JOB-CARD-ELSEWHERE-01.

### The About tab, one line per row (plan 92, lane T3; plan 91 § 6)

The About tab is `AboutTab.tsx`: the title line "About bonsAI" with the version beside it, the "What bonsAI is"
paragraph and the beta notice (plain text, always drawn, as before plan 92: the maintainer asked for them back on
2026-10-12), Reply language
(`AboutReplyLanguageSection.tsx`, with `useRevealWhileRinged` from `AboutRevealRow.tsx` for its hint), and the links
(`AboutLinks.tsx`). Five stops, no hand-written move anywhere except inside the links block and one transfer out of
Reply language.

```
tab bar
   | Down  (the tab body's own transfer)      ^ Up from the first stop (TabBodyFocusRoot's onMoveUp)
(Version, "What bonsAI is" paragraph, beta notice: plain text above, no stops, no ring)
[ Follow system                                     ▾ ]   <- Steam's Dropdown, full width, no label; its hint opens under the row while the ring is on it
   | Down = takeNavFocus("about-links")       ^ Up (Steam's step)
[ GitHub ]            ┐
[ Built on Ollama! ]  ├─ Right from any -> [ QR: Support my Steam Sale habit ]
[ Bugs & Feature Requests ] ┘    Left from the QR -> the button the ring left from (same height)
   Down from the last button: holds still        Down from the QR: holds still
```

- **Stops:** exactly five, in this order: the Reply language dropdown, GitHub, Built on Ollama!, Bugs & Feature
  Requests, the QR code. The version (in the title line), the "What bonsAI is" paragraph, the beta notice and the hint are plain
  text: no `tabindex`, no ring. The first stop is the dropdown, so Down from the tab bar lands on it.
- **The Reply language hint opens on the ring, and only then.** It is drawn under the row while the row holds the
  ring and removed when it leaves. The row's `Focusable` carries `onGamepadFocus` / `onGamepadBlur` (what Steam
  delivers) and `onFocus` / `onBlur` (a plain DOM focus, the second signal, and the one the tests use). The text
  sits outside the `Focusable`, so the ring stays on the one line. Nothing is remembered: a rebuilt tab starts
  with it closed.
- **Down from Reply language is a transfer, not a step.** The dropdown sits on the right of its row; Steam's own
  step from there would pick the QR code (it is straight below). The row's `Focusable` claims Down and calls
  `takeNavFocus("about-links")`, a nav id the links block registers (`navFocusRegistry.ts`); a transfer onto a
  container lands on its first stop, GitHub. If the block is not registered the handler returns `false` and Steam
  steps as usual.
- **Inside the links block, Steam walks by each container's flow, not by distance.** The block is a `Focusable`
  with `flow-children="horizontal"` holding two children: a `Focusable` with `flow-children="vertical"`
  (`.bonsai-about-links-col`) around the three buttons' wrappers, then the QR's wrapper. Down and Up between the
  buttons are Steam's own step along that column. **Round two (2026-10-12):** the first round left the block with
  no flow and the buttons in a plain `div`; on the Deck (build 5d67f9d9) Down from GitHub was dead three presses
  running: with no flow set, Steam did not step between those children. Right from a button
  remembers its index and makes Steam's transfer onto the QR wrapper's own nav node (`TakeFocus` on its
  `navRef`); Left from the QR makes the same transfer onto the remembered button's wrapper. If a node is not
  filled in yet the handler returns `false`, and Right still reaches the QR by the block's row. Down from the
  last button, and from the QR, is claimed and does nothing. The remembered index lives in a module-level store
  (`rememberAboutLinkButton`), not in component state, because closing a Decky popup rebuilds the tab
  (lessons § 3). The move handlers are on a `Focusable` around each `Button`, not on the Button: a Decky `Button`
  does not forward `onMoveX`. Up from GitHub is left to Steam: it passes out of the column and the row to the
  tab's own column of rows, which steps up to Reply language.
- **The look of the three link buttons** is the floating Open all button's: the glass fill, border and light text
  from `settingsGlassButton.ts` (`SETTINGS_GLASS_BTN_*`, one shared value), with the white ring class as usual.
  The QR block keeps its own plain look. Driver hooks: `[data-bonsai-about-link="github" | "ollama" | "bugs"]`,
  `[data-bonsai-about-qr]`, `[data-bonsai-about-language-dropdown]`, `[data-bonsai-about-version]`,
  `[data-bonsai-about-blurb]`, `[data-bonsai-about-beta]`.
- **A** (`onClick`) on a link opens it; A on the QR opens the support page (`https://paypal.me/quentind313`), as the
  old "Support my Steam Sale habit" button did.
- **Tests:** `AboutTab.test.tsx` (the words against the drawing's data file, the paragraphs, the QR's size read
  out of the stylesheet), `AboutLinks.test.tsx` (the block's walk, the remembered height across an unmount and
  remount, A on each), `AboutTab.walk.test.tsx` (a bounded Down, Right, Left, Up walk of the whole tab in a
  scrolling pane at 400 and 741 points, with Steam's step through its containers and their flows, and its scroll,
  modelled by `steamStep` in `src/test-harness/aboutDeckyUi.tsx`; it fails on build 5d67f9d9 the way the Deck did).
  The real check is the Deck walk (plan 92, block 3).

### The AI models box's filters column (plan 91, M1)

Gone in plan 105 (lane D5): the filters column beside the list, its Right and Left to the list's stars (`pullModelsBeside.ts`)
and its eleven rows are replaced by the strip above the list, described in the next section. The licence pick is now one
switch, the Good for and Show picks are the words and one switch, and nothing sits beside the list, so Left from a star is
held. This heading stays so older links to it still land here.

### The AI models box's filter strip (plan 105, lane D5)

The filters sit in a strip above the model list, always on screen (`PullModelsFiltersStrip.tsx`, inside `PullModelsModal.tsx`,
inside the AI models screen `OllamaModelsHubModal.tsx`). Board 5, tab 3, option C (two switches and the words the list builds
for itself), folded to one line by board 10, tab 4 (plan 111, lane MR): on the Deck's own screen the open strip and the two
rows above it left the list one model row; folded, five show.

```
AI models   Installed (2) . 4.3 GB                                   [ Advanced > ]   <- the title's line; the count is no stop
            (AI on a PC: "Installed on this Deck (2) . 4.3 GB" and "On the PC (32) . 253 GB")
            Queue 0 . < 0.1 GB   Offline sizes
[ Fits this Deck (o) ] [ Open source only (o) ] [ Pick a word or type a name v ]   30 models   <- Up from any -> Advanced
   | A on the third opens the next two lines and puts the ring on the first word; A on it again folds them
   | Pick a word to narrow the list
   | (chat) (pictures) (strategy) (coding) (qwen) (gemma) (llama) (phi) (llava) (3 more words v)   <- wraps onto lines
   | [ Type a name ] [ Install the starter set ] Suggested [ chip ] [ chip ]                        <- follows the words
   v Down from the last line drawn: the try-order switch, else the first row of the list (a transfer onto it)
Try order for [ Text ][ Pictures ] [ Reset order ]  quiet words       (only with a host; Up from it -> the strip's last line)
 Pull | Model | Size | Good for | Deck fit | Try | Del
  star  ...                                                       Up from the first row -> the switch, else the strip
[ Done ]  [ Cancel ]                                              Down past the last row -> Steam's own, Done
```

- **The shortest walk:** Advanced, Down, Fits this Deck, Down, Text, Down, the first model; Up the same way back. The words are
  Down, Right, Right, A from Advanced.
- **No AI model on this Deck yet** (board 11, tab 1, B; only with the AI on the Deck): the try-order row holds one stop,
  "Install the starter set", in place of Text, Pictures and Reset order, so the walk is Advanced, Down, Fits this Deck, Down,
  the button, Down, the first model, and Up the same way. It is then not among the opened words. The row keeps its `navRef`; when
  its buttons are swapped under the ring (the models were listed, the first one landed, the last one was removed) the ring goes to
  the row's new stop by Steam's transfer (`useHandRingOnGone` in `PullModelsTryOrder.tsx`).
- **B** (board 11, tab 2, A): with the words folded it is the dialog's own and closes the box. With them open the group that
  holds the strip, the try-order row and the list (`.bonsai-pullmodels-main`) has an `onCancelButton`
  (`usePullModelWordsFold.ts`): the ring goes onto the strip by Steam's transfer, then onto the button that opened the words, and
  the words fold. The handler is there only while the words are open and until 0.6 s have passed without a B after one folded them, so a double press or a
  held button (Steam's `is_repeat`) does not close the box too. The open "Type a name" row takes B before the group does and folds
  itself. B on Advanced, Done or Cancel is always the dialog's.
- **Advanced is on the title's line but not in Steam's title** (`ModelsHubTitleTools.tsx`): it is the first thing in the
  dialog's words, placed over the title by its styles. Steam draws a box's title outside the group that answers B, so a stop
  inside the title would not hear B. In the words it is still the first stop, so the box opens with the ring on it.
- **Going Down to Done** from any stop of the last row (its star or tick, Move up, Move down, X; a PC's row ends on Move down)
  puts the list at its end, so the quiet words after the last model show.
- **Coming Up from Done** the list goes back until its last model is on the bottom edge (`pullModelsListClearance.ts`), so the
  quiet words after it, shown while the ring is on Done, do not keep the room of two models.
- **Stops:** the two switches, the folded words' button, and while it is open each shown word, "N more words" while there are more than nine, "Type a name" (or, once open,
  its field row, whose landing is the "x"), "Install the starter set" while the starter model is missing (and not standing in the try-order row), and each Suggested
  chip. All are plain buttons directly inside one `Focusable` (the strip, `flow-children="column"`, with a `navRef`).
- **Moves inside the strip are the strip's own plain sibling `focus()` moves** (safe: one container). Because the words wrap and
  the lines differ in width, no stop knows its neighbours by index: at the press the strip measures every drawn stop
  (`pullModelsStripMove.ts`: `stripRows`, `stripTarget`) and goes **Left or Right** along its line (held at the ends, so the ring
  never leaves the strip sideways), **Up or Down** to the stop on the next line whose centre is nearest across, but **Up from the
  first line of the opened words** always goes to the button that opened them, whichever word the ring is on (plan 111,
  P111-TK-WORDS-UP; nearest across sent "chat" to Fits this Deck). **Up from the
  switches' line** is the box's `upFromTop` (the hub's Advanced link, by Steam's transfer); **Down from the last line** is
  `downFromStrip`: Steam's transfer onto the try-order switch's row (`enterSwitch`), or, with no switch, onto the list's `navRef`
  and then a plain move onto the first row's star. A starter chip that vanishes under the ring (its run ended) hands the ring
  to the last stop left.
- **Into the strip:** Down from Advanced is the hub's own handler calling the box's `downFromAboveRef`: a transfer onto the strip,
  then its first switch. Up from the try-order switch is `moveUpFromSwitch`: a transfer onto the strip, then the last-line stop
  nearest the switch (`focusBottomNear`), else Advanced. Up from the list's first row is `leaveListUp`: the switch if drawn, else
  the strip the same way, else Advanced.
- **The list:** a star's Left is held (nothing sits left of it any more); Right and the Try column are as before.
- **The containers:** the strip, the try-order switch row and the list are three children of one `Focusable`
  (`.bonsai-pullmodels-main`, `flow-children="column"`), so a Down that none takes leaves the group for the dialog's footer.
- **A press on any stop** runs through `onOKButton` as well as `onClick` (the screen is a confirm box with its own OK).
- **The picks** (the picked word and "Fits this Deck") live in a module-level store (`pullModelsBoxMemory.ts`), because closing a
  Decky popup rebuilds what is behind it (lessons § 3). "Open source only" is the saved licence setting: the switch only proposes
  a change to it, saved on Done by the hub. A model outside the licence setting is dimmed, never hidden, and an installed model is
  always listed.
- **Tests:** `PullModelsFiltersStrip.test.tsx` (steamRing stand-in, so a bare cross-container `focus()` fails): the strip and its
  words, the fold and where A on it leaves the ring, the count against the rows drawn, the switches, A on each, the picks kept,
  Advanced to the first switch and back, Up from the list onto the strip, Left and Right held, and, folded and open, one bounded
  walk of the whole box (Advanced, every strip stop line by line,
  every row's star, Done, and back) with every landing in sight under the list's own scroll model. `PullModelsModal.listRoom.test.tsx`
  walks the same route with a try-order host, on the Deck and on a PC and on every Text size, and counts the whole rows at every
  step (five at the top, never under four). `pullModelsStripMove.test.ts`
  pins the pure choice; `pullModelWords.test.ts` the words; `pullModelsListLayout.test.ts` the list's columns.
- **Device row:** P105-MODELS-BOX-01 (the default view as drawn, each filter, a walk of the whole list with every stop visible, an
  installed model always shown). Passed on the Deck 2026-11-17 (block D2, `workshop:test-evidence/plan105-P105-MODELS-BOX-01.json`): the default view and a walk of 14 Downs and 15 Ups with every stop visible; the switches and word buttons were not pressed.

### The Search tab (plan 92, lane N3)

The first tab, left of Main, with a magnifier. `SearchTab.tsx` draws it inside the tab body root (`TabBodyFocusRoot`,
id `search`), so Down from the tab bar lands on its first stop and Up from its top row goes back to the bar.

```
tab bar
   | Down  (takeNavFocus "tab-body:search", lands on [ All ])      ^ Up  (takeNavFocus "tab-bar")
[ All ] [ Hollow Knight ] [ Hades ] ...     Left / Right walk the row, hold still at both ends; A picks the game
   | Down (from any game button)            ^ Up (onto the picked game, All when none)
[ find box: "Chats, settings, notes..." ]   A opens Steam's keyboard; Left / Right hold still
   | Down (onto the first word)             ^ Up (from any word of the first row)
[ mantis 5 ] [ charm 3 ] [ claw 2 ] [ greenpath 2 ]     Left / Right along the row; A puts the word in the box
[ lords 2 ]  [ battery 1 ] [ boon 1 ] [ build 1 ]       and the ring on the first match
   | Down                                   ^ Up
   -- a word of two letters or more is in the box --         -- before that --
"N matches for 'word'"  [ Clear ]                           your notes, newest first, one stop each
   match rows, one stop each, in the order         A flips the note's switch
   chats, notes, settings, game and help notes     Down from the last row holds still
   A: chat = opens that chat on the question (below); note = its switch;
   setting = opens it in Steam; game note = its sheet
```

- **Stops.** Every pressable control is one stop in a row of the tab: the game buttons, the find box, the word
  buttons (two rows of four), Clear, each match, each note. The count line, the group headings, the hint lines and
  the tab's heading are not stops.
- **Every move is written by hand, in one place.** `searchNav.ts` is the rule (Left and Right along a row, holding
  still at both ends, so a Right nobody claims cannot carry the ring into Steam's side rail; Up and Down to the row
  above or below, onto the stop nearest in x, measured at the press, or the same place in the row where nothing is
  measured; Up from the top row leaves; Down from the last row holds). The find box spans its row, so its x names
  no stop: Up from it lands on the picked game (All when none) and Down from it on the first word. `useSearchNav.ts`
  keeps the stops and moves the ring.
- **A move handler never throws.** On the Deck a throw hands the press back to Steam, which steps along its own
  order: build 649daecc measured the find box through a `ref` on Steam's text field, which holds the component (a
  class), not the input, so every press that measured it threw, and Down on a game button went to the next game, Up
  on a word to the word before it, Up from the box to the last game. The box's stop is now the input inside it, and
  a stop that is not an element is skipped rather than measured. The tests' text field hands its `ref` the
  component the same way, and a handler that throws steps along the page's order there too.
- **No plain `focus()` across containers.** The find box is a Steam text field, which is a container of its own, so
  every hop (to and from it, and between the buttons too) is Steam's own transfer, the stop's nav node `TakeFocus`
  (`takeHolderFocus`); a plain `focus()` is only the fallback for the frames before Steam has filled the node. No
  hop searches the page: the stops are kept from their `ref`s.
- **No stop relies on Steam's flow-children.** Steam moves the ring between a Focusable's children only along that
  container's flow (row or column), not by where they sit; a group with no flow gave Down nowhere to go on the About
  tab (Deck, 2026-10-12) while a test whose stand-ins moved by geometry passed. Here every stop carries all four move
  handlers and each claims its press, so Steam's flow is never asked; the walk test's stand-ins move only when a
  stop's own handler moves them, and a test checks every stop carries and claims all four.
- **A is `onOKButton` and `onClick` together**, as the chats menu's rows are, with a press that arrives as both
  counted once (`SearchStop.tsx`), so a note's switch cannot flip twice from one press.
- **After a press that redraws, the ring goes where the person would look.** A word button puts it on the first
  match; Clear puts it on the find box; closing a game note's sheet puts it back on the match that opened it, kept in
  a small module store (`searchTabStore.ts`) because a rebuilt tab loses component state. The move is made in a layout
  effect, once the target is drawn (never on a frame timer). A match that arrives later (the game notes come from
  the knowledge library) keeps the wish until it appears.
- **B anywhere on the tab goes back to the tab the person came from** (Main when unknown; About after the bumpers
  wrapped round to Search). The tab's own root `Focusable` carries `onCancelButton`, so a B from any stop reaches it
  after the stop's own, and the handler's presence keeps B from closing Quick Access. The tab before Search is noted
  by `useSearchTabPayload.tsx` each time Search opens and kept in `searchJumpStore.ts`. The open game note's Close
  and text keep their own B (they close the note and answer first). The find box is Steam's text field: B while
  Steam's keyboard is open belongs to the keyboard.
- **A game note opens inside the tab**, not in a Steam popup (closing a popup rebuilds the whole tab and the word and
  game would be lost). The sheet's stops are Close and the note's text; B on either closes it. The matches are
  unmounted while it is open, so no stop of theirs can be reached underneath.
- **The typed path has a known hazard** (to be checked once on the Deck): A on a plain Steam text field opens Steam's
  keyboard, and after it closes the field can leave the D-pad dead until the panel is closed and reopened
  (deck-driver rule 1). The word buttons are the first path for that reason. The question box's two-layer field
  (an invisible native field under a drawn copy) was not reused: it is built into the Ask bar's own state and styles.
- **Pinned by** `searchNav.test.ts` (the rule), `SearchTab.walk.test.tsx` (the real tab walked Down and Up in a
  scrolling pane with Steam's scroll modelled three ways, on a short screen and a tall one, in both states of the
  tab: no stop twice, none off screen, no press turns the page half its height, Up from the top leaves through the
  bar, Left and Right reach every stop in a row and hold at both ends) and `SearchTab.test.tsx` (what each A does).
  Device rows: plan 92, block 3.

### The jump from a chat match, the Back line and the way back (plan 92, lane N3b)

A on a match under "Your chats" leaves the Search tab for the chat it came from. Three screens are involved, and
they are never drawn together, so everything they share lives in one small module store (`searchJumpStore.ts`), not
in component state (a tab switch throws the screen away; lessons-learned.md, section 3).

```
Search tab                                    Main tab (the chat is already loaded)
[ match: "Where do I find the Mantis Claw?" ]
   A  -> store: word, game, match, chat,      tab bar
         question; Back line switched on         | Down (takeBackLine first, then takeEarlierLine)
      -> root loads the chat, THEN selectTab   [ <  Back to where you were ]    <- the first stop under the bar
         ("main")                                | Down (takeHolderFocus onto "N earlier")   ^ Up (takeAboveTheChat)
                                               [ 27 earlier ]   A opens it       <- Up goes to the Back line
                                                 | Down
                                               [ Sun 20 Sep . 4 ]  [ Mon 21 Sep . 9  (open) ]   ...
                                                   [ row ] x 9 (one "Show 3 more" press made the 9th appear)
                                                   [ row: "...question 9..." ]    <- the ring lands here
                                               [ newest question ]
   A on the Back line -> store: jump over, Search tab remembers word and game, ring wish = the same match
                      -> selectTab("search") (the shell's own switch)
Search tab, drawn again: word and game back in the box; the ring goes to the same match once the chats are read.
```

- **The ring lands on the question through Steam's own transfer.** `useEarlierTurnsPill.ts` waits for the chat to be
  loaded (the question is in `askThreadCollapsed`), opens "N earlier", opens the day that holds the question
  (`locateEarlierTurn` in `earlierTurnsByDay.ts`), sets the day's "Show N more" count to the number of presses that
  question needs, and hands the ring to the question row's nav node (`takeHolderFocus`), the same hand-off the real
  "Show N more" press uses. It waits for the commit that draws the row (React may split the reveal's updates) and
  looks again 150 and 450 ms later, taking the ring back to the question if Steam moved it while the tab settled. A
  question among the newest turns (not under "N earlier"), or in a chat too short for the line, gets the ring where it
  is, with "N earlier" left shut.
- **The Back line is one stop, drawn only while the jump is live and the chat holds the jump's question.** It is the
  first thing in the transcript (`SearchBackLine.tsx`, drawn by `buildEarlierList.tsx`). Down: onto "N earlier", or
  onto the first question in a short chat. Up: onto the stop above the chat (`takeAboveTheChat`). Left and Right hold
  still, since a Right nobody claims would carry the ring out of the plugin. "N earlier"'s Up and a short chat's first
  question's Up go to the Back line instead of the tab bar while it shows; Down from the tab bar lands on it
  (`takeFirstChatStop.ts`). A ends the jump and switches to the Search tab; B is not claimed (it closes nothing).
- **The jump's memory** (`searchJumpStore.ts`) holds the word, the game, the match key, the chat and question, whether
  the chat has been put on the question yet, the tab the person came from, and where the ring goes when the Search tab
  is drawn next (the find box, or a match). The ring wish stays until the Search tab has landed the ring, so a tab
  thrown away and drawn a second time still lands it. The Main tab and the Search tab are given the shell's own
  `selectTab` (`useSearchTabPayload.tsx`), so a jump, the Back line, B and Y switch tabs exactly as the tab bar does.
- **Pinned by** `MainTabChatTranscript.searchJump.test.tsx` (28 questions over five days, the match on day two,
  question nine: the right day opens, enough questions show, the ring arrives through a nav node; the Back line's
  Down, Up, Left, Right and a walk with no stop twice; A on it; the memory across an unmount and a remount),
  `SearchTab.jump.test.tsx`, `earlierTurnsByDay.test.ts` and `useSearchTabPayload.test.tsx`. Device row: plan 92, block 5.

### Y on the Main tab opens the Search tab (plan 92, lane N3b)

```
Main tab, the ring anywhere on the panel (question box, a chip, the chat's name in Decky's bar, an answer)
   Y  (button 4, vgp_onbuttondown at the panel's document, capture phase)
      -> selectTab("search")   the shell's own switch, as a press on the tab bar makes
      -> Search tab drawn: Steam's ring goes to the find box, once the tab is on screen
   B  -> back to Main (the tab before Search)
```

- **Y is heard at the panel's document, not on a control**, the way LT and RT are (`useChatTriggerSwitch.ts`): the
  Deck measured (plan 92, M-Y) that a Y press arrives as button 4 with the ring on the question box, a chip, the tab
  bar and an answer's first stop, and that Steam does nothing with it. `useSearchShortcut.ts` is one listener, kept
  in `useSearchTabPayload.tsx` so it lives as long as the plugin root.
- **It acts only on the Main tab**, and not while the chats menu is open (`chatTitleStore`'s `menuOpen`) or a box that
  asked for the ring back is open (`peekModalReturnFocus`: rename, save, the character picker, the models hub and
  the rest). Every other button passes by untouched, nothing is prevented or stopped.
- **Steam's on-screen keyboard is not tested for**, because the plugin has no signal for it: with the ring on the
  question box the page's focus is on the text field whether the keyboard is shut or open. The keyboard takes the
  controller while it is open, so a Y then should never arrive. The Deck row presses Y with the keyboard open and
  expects nothing; if Y gets through, the signal to add is a read of Steam's own keyboard state.
- **The ring lands on the find box.** The wish is kept in `searchJumpStore.ts` (`arrival: "find"`) until the Search
  tab has put the ring there; the tab looks again 150 and 450 ms later and takes the ring back if Steam moved it
  while the tab settled. `isOptionsDeckButtonEvent` (`focusNavigation.ts`) is the Y predicate: button 4 only.
- **Pinned by** `useSearchShortcut.test.tsx` (Y on Main opens Search; other tabs, the open menu and an open box do
  nothing; every other button is left alone), `useSearchTabPayload.test.tsx` (the shell's switch is what Y uses),
  `SearchTab.jump.test.tsx` (the ring on the find box) and `focusNavigation.test.ts` (the predicate). Device row:
  plan 92, block 5.

### A folded tab: section lines, the floating Open all button, the help strip (plan 91 § 2b, plan 92 T0)

The Ollama tab first; Settings and Developer reuse the same pieces (`src/features/folded-tabs/`). Each section
folds to one line (`FoldedSection.tsx`): its name, a summary of its values, a chevron. A opens or closes it, several
can be open at once. Inside an open section, one row per setting. The ringed row's longer text shows in the strip at
the bottom of the panel. A small floating button in the bottom-right corner opens or closes every section.

```
tab bar
   | Down                               ^ Up (from the first section line)
[ AI & MODELS   Run AI on this Deck on · Start…  ▾ ]  --Right-->  [ ⊞ Open all ]  (floating)
   | Down (open: into the first control; closed: the next line)   <-- Up, Down, Left or B come back here
   row, row, row ...                      (Up from the first row -> the section line)
   | Down from the last row -> the next section line
[ KNOWLEDGE BASE (OFFLINE)   Use local knowledge base on  ▸ ]
   | Down                               ^ Up (an open section above: its last control; closed: its line)
   ...
[ CONNECTION TUNING   Custom timeouts off · Keep…  ▸ ]
   | Down from the last line (or the last row) -> the floating Open all button; Up from it comes back
=========== the strip: "Reply style  Terse gives about 40 words and a menu of choices…" ===========
```

- **Stops:** each section line (a `Focusable` with `focusable: true` and `noFocusRing`; its class never changes,
  open or closed is `data-open`, so Steam's `gpfocus` marker in the class is never wiped), every control inside an
  open section, and the floating button. The strip and the summaries are not stops.
- **Moves, all written by hand on the line** (`FoldedSection`): Down goes into the section's first control when it
  is open (the tab's `enterFromTop`), else to the next line; Up goes to the previous section's last control when that
  section is open (`enterFromBottom`), else to its line; the first line's Up goes to the tab bar; the last line's
  Down holds still. Line to line, and onto the button and back, is Steam's own transfer (`takeNavFocus` onto the
  line's registered nav node, `fold-line:<tab>:<section>`; the button's is `fold-all:<tab>`), never a plain
  `focus()`. Into and out of a section's rows the tab uses its own row hops (`focusInTabBody`), inside the one tab
  body, as before. A section's last control hands Down to the next line (`foldLineBelow`); its first control hands
  Up to its own line.
- **One column holds them all.** Every line, every control of an open section and the next section's line are
  children of one `Focusable` with `flow-children="vertical"` (`FoldedColumn`), in order. Steam moves the ring
  between a container's children only along its flow (the About tab's link buttons, 2026-10-12, were dead going
  Down in a container with none), so a press no handler claims still goes to the next thing below: on the Ollama
  tab, Down from Test connection, from the knowledge base's Download button (Decky's
  Button keeps no move handler) and from Custom timeouts. `foldedTabWalk.tsx` models exactly that rule; with the
  column's flow taken away the Ollama walk stops at Test connection.
- **The Ollama tab's chain** (`useOllamaTabFocus.ts`, `chain`), four sections since plan 107 (lane M2): AI & models
  enters at Run AI on this Deck and is entered from below at its last control, whichever of Test connection and the AI
  models button is later on the page (the connection line with the AI on this Deck, AI models with the AI on a PC);
  Knowledge base at its switch and its Cancel, Download or Remove; Reply style at the slider's knob and the Thinking
  row; Connection tuning at Custom timeouts and the Keep models loaded knob, the tab's last control: its Down goes to
  the floating Open all button, and Up from the button comes back to it (to the Connection tuning line when that
  section is closed). Run AI on this Deck, the knowledge base switch, the Reply style knob and Custom timeouts hand Up
  to their own line; Thinking and Keep models loaded hand Down to the next line by hand, the connection line and AI
  models (on a PC) hand it on by hand too, and the knowledge base's buttons get there by the column's flow. Pinned by
  `OllamaTab.modelsInFirstSection.test.tsx` (both states, folded and open, three scroll rules, no stop twice).
- **The memory bar under the Keep models loaded slider (plan 108b, board 7 card 2C)**, drawn only with "Run AI on this
  Deck" on, loaded or not, so the route never changes under the ring; with the AI on a PC it is not drawn and the knob
  is the tab's last control as above. With the bar: knob, Down, the bar, Down, the floating Open all button; Up from
  the button comes back onto the bar (it is Connection tuning's last stop, `findTuningLast`), Up from the bar onto the
  knob. The bar is a Decky Button inside a Focusable holding its Up and Down (the AI models button's shape): Down from
  the knob and Up from the bar are the tab's plain hops inside its body (`downFromKeepAlive`,
  `focusOllamaKeepAliveThumb`), declined while the page lacks the window's focus so Steam's own step down the column
  lands on the next stop; Down from the bar is `foldLineBelow`, Steam's transfer onto the button. A on the bar is the
  button's own press (lets the Deck's own AI go, `free_ollama_memory_now`); Left goes out to Steam's menu like the
  other buttons. Its Focusable is the Search tab's "memory-bar" holder ("free memory" lands on it). The ringed bar
  sits clear of the strip and the Open all band at the end of the page: the tab's room under its last line is its
  own (`OLLAMA_FOLD_TAIL_PX`, 172, for the knob's five-line text). Code: `OllamaMemoryBar.tsx`,
  `useOllamaTabFocus.ts`, `OllamaTab.tsx`. Pinned by `OllamaTab.memoryBarWalk.test.tsx` (both of the Deck's screens,
  three scroll rules, no stop twice, every box above 454 and clear of the strip and the band). Device row:
  P108B-TAB-LINE-01. Since plan 110c the bar can be taller (a head line, three parts and a key of three rows, 89
  points instead of 33, `OllamaMemorySplit.tsx`) when the back end reports the Deck's total; the inside is words and
  coloured parts only, so the bar is still one button and one stop with the same Up, Down and A. The same walk test
  runs it at that height.
- **The "Lowered notes: N" row (plan 100, lane U)** sits under the knowledge base's Update / Remove row, as its own row with
  a Clear button. It is drawn only while the count is above 0 and has no move handlers (a Focusable hearing A around a
  Decky Button, like Remove), so Down is Steam's column flow: switch, Update, Clear, then the next line. Up from the Reply
  style line lands on Clear first, then Cancel, Download, Remove, whichever is on screen. Remove is reached by Right from
  Update, never by Down. Clear opens a two-button box with the ring on Cancel; its Clear sends the ring to Remove (Download
  when the library is gone). Code: `KbLoweredNotesRow.tsx`, `useOllamaTabFocus.ts`. Pinned by `OllamaTab.foldedWalk.test.tsx`.
  Device row: P100-LOWERED-01 (block L2).
- **Right from any line** puts the ring on the floating button. **On the button:** A opens every section (it then
  reads "⊟ Close all") or closes them all, and the ring stays on the button; Up, Down, Left and B put the ring back
  on the line it came from; Right holds still. The line it came from is the section the ring last landed in, kept
  in `foldedTabsStore.ts`, so a rebuild of the tab (a Decky popup closing) does not lose it.
- **LB and RB work with the ring on the button:** the dock is outside Steam's own Tabs, which never sees a shoulder
  press there, so the button's host takes `onButtonDown` and asks the tab bar to step (`shoulderSwitch.ts`, registered
  by `TabIndicatorBar`); the arrival then puts the ring on the new tab's first line, or on the bar when that tab is not
  folded.
- **The button and the strip are drawn beside Steam's scroll pane**, in bonsAI's tabs box (`TabHelpStrip.tsx`), not
  inside the pane: a focusable button at the very bottom of the pane lies outside Steam's band (116 px top, 80 px
  bottom) and Steam would scroll the pane to bring it in. They show only while their tab is the one on screen.
- **The strip** is filled on the landing's own focus event (the tab body's capture-phase listener, the one the
  scroll plan uses), from the ringed row's `data-bonsai-help` and `data-bonsai-help-label`. While it shows, the
  scroll plan's bottom margin grows by its measured height, so the ringed row is placed clear of it; a folded tab
  turns the page by a shorter step (`FOLDED_TAB_SCROLL_STEP_FRACTION`, under a third of the pane).
- **Open sections survive a rebuild but not a tab switch:** the open set is in `foldedTabsStore.ts`, for the
  session only. Every section starts closed; one a person opens stays open while they stay on the tab and after a
  popup closes over it (the tab is rebuilt); any real tab switch (the bar, LB, RB, Y) closes them all again
  (`closeAllFoldedSections`, called from the shell's `selectTab` and `onTabsShowTab`, never from the post-popup
  lock's redirect, a remount or the session restore).
  On arrival the page is put at its top (`foldedTabArrival.ts`), and after Steam's LB/RB switch the first section
  line has the ring (Steam's own placement on arrival, the last line included, is not the person's) until the
  person presses something on a section line (`notePersonPress`); a bar press keeps the ring on the bar.
- **Class names a Deck driver can find:** the line `.bonsai-fold-line` (`[data-bonsai-fold-line="<section>"]`,
  `[data-open]`), its parts `.bonsai-fold-line__name`, `__summary`, `__chevron`; the open rows `.bonsai-fold-body`;
  the button's host `.bonsai-fold-all-host` (`[data-bonsai-fold-all="<tab>"]`) and the button `.bonsai-fold-all`;
  the strip `.bonsai-fold-strip` (`[data-bonsai-help-strip="<tab>"]`), its `__label` and `__text`; the dock around
  them `.bonsai-fold-dock`.
- **Tests:** `FoldedSection.test.tsx` (open and closed, several open, the first-visit default, the open set through
  an unmount and a remount, the line's moves), `FoldAllButton.test.tsx` (Right onto it, A, the four ways back, also
  after a rebuild), `TabHelpStrip.test.tsx` (the strip's text on the landing, hidden without, the band arithmetic
  from the stylesheet). Device rows: P91-FOLD-OLLAMA, P91-STRIP, P91-FOLD-ALL-BUTTON (plan 91 § 5).


### The note card and the "Read N of your notes" line (plan 92, lane N2)

_Code: `src/features/user-notes/` (`NoteOfferCard.tsx`, `NotesReadLine.tsx`, `UserNotesSheet.tsx`, `userNotesStore.ts`);
mounted by `buildReplyActionsElement.tsx` (the card), `MainTabChatTranscript.tsx` (the line); stops registered in
`replyStopRegistry.ts` as `notes-line`, `note-keep` and `note-for`._

**The card**, under the newest answer, after the Helpful / Not really row (and its "What went wrong?" choices when the
reply was rated down) and before the Show details line. It exists only while a note is on offer (the back end sent
`note_offer` with the answer, or "remember ..." was typed) and never on the live turn, which is archived the moment the
answer finishes. Drawn top to bottom: the lead line, the note's words, the three buttons, then the "For" line.

```
the rating row (or the last row of its reason choices)        <- Down from it lands on Keep
   | Down                                         ^ Up (from any of the three)
[ Keep ] --Right--> [ Edit ] --Right--> [ Not now ]      Left at Keep and Right at Not now hold still
   | Down (from any of the three)                 ^ Up
"For: Hollow Knight ▸"                                    A flips this game / every game; Left and Right hold still
   | Down                                         ^ Up
the Show details line, as before
```

- **Every stop carries all four move handlers and claims its press** (the About tab's Deck failure, 2026-10-12: a
  group with no flow gave Down nowhere to go). Keep, Edit and Not now are siblings in one row, so the hops between them
  are Steam's transfer onto the sibling's nav node followed by a plain focus. Everything that crosses containers goes
  through Steam's transfer: Keep and the "For" line each have their own nav node (`replyStopNavRef`), so the hop
  between the row and the "For" line, and in and out of the card, is `focusRegisteredReplyStop`.
- **In and out of the card are the turn's own graph, not the card's.** Down from Helpful (`downFromThumbs`), from the
  last reason choice (the choices' row gained an `onMoveDown`), from the answer's end (`focusDownFromLiveAnswerBubble`,
  the bubble's own Down and the corner icons' Down: each chain gained `note-keep` after `reason-chips`) all land on Keep. Up from Show details lands on the "For" line (`upFromDivider`); Up from Keep, Edit
  or Not now goes where Up from Show details used to go (`upFromRetry`: the choices, Helpful, the branch picker, the
  answer's last section). Down from the "For" line goes to Show details.
- **Keep, Edit and the "For" line are A as `onOKButton` plus `onClick`**, never `onActivate` too (Steam fires it for A as
  well). Keep saves through `save_user_note` and the card becomes one line; the ring was on Keep, which is gone, so it is
  handed to Show details once the card has changed (the same hand-over Helpful makes). Not now removes the card and
  hands the ring on the same way. A refusal keeps the card and shows the back end's words.
- **The card is the ring's first stop when it appears**, once, unless the person is typing in a text box. The wish
  ("put the ring on Keep for this offer") is in the store, so a rebuilt tab neither forgets it nor repeats it.
- **Edit opens a Steam popup** (`NoteEditModal.tsx`, shaped like the chat rename). Closing a popup rebuilds the tab
  (docs/lessons-learned.md), so the pending offer, the edited words and "the ring goes back to Keep" all live in
  `userNotesStore.ts`, and the rebuilt card tries a few times, while the tab mounts, to put the ring back on Keep. The
  popup goes through the shell's `onBeforeNestedDeckyModal` / `onCompleteNestedDeckyModalClose`, handed in by
  `useUserNotesBridge` (one call in `MainTab.tsx`) because the transcript's builders cannot reach them.
- **Drawn order differs from the plan's sketch on purpose.** Plan 90 § 6 draws the "For" line below the buttons and the
  mock-up board's card (47b-notes-r2.js) draws it above; this follows the plan's graph and its Deck check (rating row,
  card, "For" line, Show details), so the D-pad order is the drawn order.
- **Pinned by** `NoteOfferCard.test.tsx` (buttons, Keep / Edit / Not now, the popup through a rebuild, all four
  directions on every stop), `UserNotes.walk.test.tsx` (the rows walked Down and Up in the Deck's numbers under every
  Steam scroll rule: no stop twice, none off screen, with and without thumbs and choices) and
  `UserNotes.transcript.test.tsx` (the real transcript). Device rows: plan 92, block 5.

**The line**, between the question and the answer (above the Show reasoning line when the turn has one). It is one
stop, `notes-line`, drawn only on a turn whose saved record says notes were read ("Read 1 of your notes", "Read 2 of
your notes") or were all off ("Your notes are all off").

```
the question (its text, or its row when it has no Retry)       <- Down from it lands on the line
   | Down                                         ^ Up
Read 1 of your notes ▸                              A opens the sheet; Left and Right hold still
   | Down                                         ^ Up
the Show reasoning line when this turn has one, else the answer's first section
```

- The question's Down (`buildTurnHeaderElement`) tries the line before the Show reasoning line; the Show reasoning
  line's Up tries the line before the question; the line's Up is the question's text (`focusOpenQuestionText`), else its
  row; the line's Down is the Show reasoning line, else the answer's first section. All inside the turn's own column,
  so those hops are plain focus calls. The line has its own nav node.
- **The sheet is a Steam popup** (`UserNotesSheet.tsx`): every note with its words, its game or "Every game", a switch
  (A on the words) and a Remove bin (A), under "Ask reads the ones that are on, every time you ask about that game."
  Every stop claims all four directions itself (Deck, plan 92: left to Steam, Up from Close landed on a bin and Left
  from the bin was dead). A note's switch and its bin are one row: Right goes switch to bin, Left back, both ends hold
  still. Up and Down go note to note in the same column (switches with switches, bins with bins), the last note's Down
  is Close, and Up from Close is the last note's switch. All siblings in one popup, so a plain focus. After Remove the
  ring goes to the row now in its place, else the one before, else Close. B or Close closes it once.
- **The claim ends at the person's next press** (a button or key heard at the panel's document, ignoring the first
  150 ms while B itself arrives) and once the line has held the ring for a second without being drawn again, so a Down
  pressed just after B is never pulled back (Deck, plan92-P90-NOTES-SHEET-try2.json).
- **The ring returns to the line.** Opening the sheet writes the turn's key into the store (`sheetOpenedFrom`); closing
  the popup rebuilds the tab and the rebuilt line, seeing its own key with the sheet closed, takes the ring back (a
  few tries while the tab mounts) and clears the note. `NotesReadLine.test.tsx` unmounts and remounts between the open
  and the return, as lessons-learned requires.

### The Developer tab, folded (plan 91 § 2b, plan 92 lane T2)

The same pieces as the Ollama tab (`src/features/folded-tabs/`, the section above); only the sections and the rows are the Developer tab's. Four sections, in
order: Knowledge base (drawn only when a seed install was passed in), Diagnostics, Navigation, Logging & exports.
(A fifth, Animations, went in plan 105: chips always decode and answers always scramble, so there is nothing to set.
Board 2's drawing still shows it.) Each section folds to one line with a summary (`developerTabFolds.ts`, `summarizeSection`); a first visit
has every section closed, and the tab test sets the open state with the store's own functions.

```
tab bar
   | Down                          ^ Up (from the first line)
[ KNOWLEDGE BASE   Hybrid retrieval (meaning search) on   ▸ ]  --Right-->  [ ⊞ Open all ]
[ DIAGNOSTICS   On-screen debug HUD off · Warm the Ask model at boot off   ▾ ]
   | Down (open: into the first stop)        <-- Up from the first stop comes back to this line
   [ On-screen debug HUD ] [ Warm the Ask model at boot ] [ Jump to Steam Input ] [ Clear (N) ]
   [ captured error 1 ] [ captured error 2 ] ...                    (each one a stop; Clear only with errors)
   | Down from the last stop -> the next line
[ NAVIGATION   Tab to open on (D15): B · Resume   ▸ ]
[ LOGGING & EXPORTS   App activity logging to Desktop: Off · 0 of 3 on   ▸ ]
   [ App activity logging (3 buttons) ] [ Open Permissions: only while Save files to Desktop is off ] [ Auto-save ]
   [ Verbose Ask logging ] [ Force session RAG chips ] [ Frozen test chips: a read-only stop ] [ Clear frozen test chips ]
   | Down from the last line (or the last stop) holds still
=========== the strip: "TAB TO OPEN ON (D15)  Reopen lands on the tab you left. Shipped default. Takes effect…" ===========
```

- **Stops:** the four section lines, the floating button, and inside an open section every control: a switch (Steam's own
  `ToggleField`), a button (Steam's `ButtonItem` in the plugin's ring host, inside a `Focusable` that holds the edge moves),
  the first button of an option row's strip (a horizontal `Focusable`), each captured error (a `Focusable`
  with `focusable`), the Frozen test chips line (also `focusable`, nothing to press). The strip, the
  summaries, the "Captured runtime errors appear below." line, "No errors captured.", the pinned-chips list and the
  loaded-models words are not stops.
- **Moves:** only the section lines (`FoldedSection`) and the two edges of each open section are hand-written. A section's
  rows are a list (`SectionRows`, `developerRows.tsx`); the first stop in it gets `onMoveUp` = its own line
  (`takeFoldLine`) and the last stop gets `onMoveDown` = the next line (`foldLineBelow`), whatever those stops are on a given
  day (the Clear button and the errors come and go). Between two stops of one
  section Steam steps along the tab's one column (`FoldedColumn`, `flow-children="vertical"`). The handlers sit on the
  switch itself, or on the `Focusable` round a button, a button strip or the field, because Decky's `Button` keeps no move
  handler. A greyed button is not skipped by asking the DOM (the seed install button greys while it runs); it stays a stop.
- **Entering a section** (`useDeveloperTabFocus.ts`, `chain`): Down from an open line puts the ring on the section's first
  stop, Up from the line below on the previous open section's last stop. Each is a plain hop between controls of the one tab
  body (`focusInTabBody`); it lands on the leaf control (the first match of `[tabindex], button, input` with no other match
  inside it), not on the `Focusable` that wraps a button strip, which would sit outside the row's words.
- **The strip's words** ride on each row (`data-bonsai-help`, `DenseRow`): "Tab to open on" and "App activity logging" carry the
  line for the picked button, so the strip re-reads it on a pick while the ring stays on the row (`useHelpStrip` watches the
  row's attribute). Frozen test chips is a stop of its own so the board's long block stays out of the Force switch's words.
- **Appearing:** nothing in the tab or its rows focuses or scrolls on mount (a test pins it); the pane's place when the tab
  is shown is the shell's (lane T0c), not the tab's.
- **Class names and data attributes a Deck driver can find:** the shared ones in the Ollama section above, with the tab
  `[data-bonsai-tab-panel="developer"]`, the lines `[data-bonsai-fold-line="kb"|"diagnostics"|"navigation"|"logging"]`,
  the floating button `[data-bonsai-fold-all="developer"]`, the strip `[data-bonsai-help-strip="developer"]`, a row by its
  name `[data-bonsai-help-label="Tab to open on (D15)"]` (the strip's text is its `data-bonsai-help`), and the option rows' buttons
  by their `aria-label` ("A · Main: …", "Off: …").
- **Tests:** `developerTabFolds.test.ts` (the summaries and every row's words against the board's data file),
  `DeveloperTab.folded.test.tsx` (closed, open, the words on the rows, the buttons that run something, the tab appearing),
  `DeveloperTab.foldedWalk.test.tsx` (closed and open walks Down and Up at two pane heights and Steam's three scroll rules,
  the captured errors reached, the strip following a pick, the floating button). Device rows: plan 91 § 5, block 5.

### The Settings tab, folded (plan 91 § 6, plan 92 T1)

The Settings tab reuses the folded-tab pieces of the Ollama tab (the section above): one line per section, the
rows of an open section one line each, the longer words in the strip at the bottom, the floating Open all
button. Every section starts closed and closes again on a tab switch (the maintainer's call, 2026-10-12). Its
sections are listed once in `src/features/settings/settingsTabFolds.ts` (`SETTINGS_SECTIONS`); the chain of
first and last controls is `useSettingsTabFocus.ts`.

```
tab bar
   | Down                                 ^ Up (from the first line)
[ SCREENSHOT QUALITY   Save memory                     ▸ ]  --Right--> [ ⊞ Open all ]
[ TEXT SIZE   Normal                                   ▸ ]
[ REMEMBER WHAT I TYPED   off                          ▸ ]
[ STORY SPOILERS (STRATEGY MODE)   Hide spoilers … on  ▸ ]
[ SUGGESTION CHIPS   Show one chip instead of two off  ▸ ]
[ VOICE INPUT   STT model: base.en                     ▸ ]
[ AI VOICE & PERSONALITY   on                          ▸ ]
[ DATA   Show Developer tab on                         ▾ ]
   | Down (open: into the first control)    <-- the button's Up, Down, Left and B come back to the line it left
   [ Show Developer tab        (switch) ]
   [ Clear cache... ] [ Clear all data... ]       Left / Right between the two
   | Down from the last holds still
=========== the strip: "SHOW DEVELOPER TAB  Adds a Developer tab with logs, exports, and advanced tuning. …" ===========
```

- **Stops:** the section lines; in an open section, one per control: each switch; ONE stop for a row of buttons
  side by side (Screenshot quality, Text size, the two speech models, the two Clear buttons: Left
  and Right walk them, Down and Up leave the row; Search's "Clear all data" jump lands on the right-hand button,
  which has a `Focusable` and nav node of its own (`clear-all-data`), while "Clear cache" lands on the left-hand one;
  in the box either opens, the acting button swallows A, OK, Enter and a tap for the first half second after the
  box is on screen, `useConfirmGap.ts`, and Cancel and B work at once); the screenshot notice's switch under the quality buttons
  (below); the character picker button; the Accent intensity control; the
  voice install button (and the Open Permissions button above the models while the microphone is off); and the
  floating button. The paragraphs, the voice engine's status lines and the summaries are not stops.
- **Moves, handed in by the tab** (`SettingsTab.tsx`): Up from a section's first control goes to its line
  (`takeFoldLine`, Steam's own transfer onto the line's registered nav node); Down from its last goes to the next
  line (`foldLineBelow`; from the last section it holds still). On a switch these ride on `nav` (the switch's
  `onMoveUp` / `onMoveDown`); on a row of buttons and on the install and Apply buttons they ride on a `Focusable`
  around the buttons, never on a Decky `Button`, whose own move props Steam never calls. Between two rows of one
  section (the voice models to the install button, the character switch to the picker to the accent control, the
  Developer switch to the Clear pair) nothing is written: the one `FoldedColumn` around every line and control
  walks them by Steam's own step along its vertical flow. The line's Down into an open section, and Up into the
  open section above, go to the section's first and last control (`useSettingsTabFocus.ts`): Text size, a
  single-row choice section, enters on its first button from either side.
- **The screenshot notice's switch** (plan 110d, lane NC; `SettingsTabScreenshotNoticeRow.tsx`): "Offer to ask
  about new screenshots", right under the three Screenshot quality buttons in the same section (board 9, call d2).
  One stop, Steam's `ToggleField`. The buttons' row carries only Up (to the line); Down from the buttons to the
  switch is Steam's own step along the column; the switch's moves sit on the `Focusable` around it
  (`navOnWrapper`), which carries only Down (to Text size's line); Up from the switch is Steam's own step back to
  the buttons. Up from Text size's line into the open section enters on the switch, its last control
  (`useSettingsTabFocus.ts`: Screenshot quality is no longer a one-row section). While "Read game & screenshot
  context" is off the switch is greyed (45% opacity) with one line under it, but never `disabled`: it stays a stop,
  and A on it opens the Permissions tab on that row instead of changing anything. Its wrapper hands its nav node to
  the Search tab's jump (`bonsaiSettingRowNav("screenshot-notice")`). Driver hooks:
  `[data-bonsai-screenshot-notice-row="true"]` (`[data-greyed="true"]` while greyed), the line
  `[data-bonsai-screenshot-notice-greyed="true"]`. Test: `SettingsTabScreenshotNoticeRow.test.tsx` (the walk, only
  that section open and every section open, the permission on and off, three scroll rules).
- **The Text size row** carries only Up and Down now. Left and Right are Steam's own and move the ring along
  Tiny / Small / Normal / Large, the pane not at all (plan 89; `SettingsTab.textSizeWalk.test.tsx`, and the Deck
  check). A on a button saves the choice.
- **The rows that open their own popups keep them:** Install / Reinstall voice engine asks the download notice
  first (`VoiceInputSettingsSection.downloadNotice.test.tsx`); the character picker button remembers itself
  (`character-picker-settings`) before it opens its popup; Clear cache... and Clear all data... remember
  themselves and open Steam confirm boxes; the Accent intensity menu is the same inline menu as before, now under
  a full-width row, and its open state still survives a rebuild of the tab.
- **Greyed buttons:** a greyed Decky button still takes the ring on the Deck, so no hop asks a button whether it
  is disabled. The first control of a section goes to its line.
- **Class names and attributes a Deck driver can find:** the lines `.bonsai-fold-line`
  (`[data-bonsai-fold-line="screenshot|textsize|remember|spoilers|chips|voiceinput|character|data"]`,
  `[data-open]`); the rows `.bonsai-dense-row` (`[data-bonsai-help-label="<row name>"]`, `[data-bonsai-help]`
  its strip words); the Text size row `[data-bonsai-chat-text-size-row="true"]`; the spoiler tier row
  `[data-bonsai-spoiler-tier-row="true"]`; the picker
  `button.bonsai-ai-character-picker-open`; the accent control `button.bonsai-accent-intensity-trigger`; the Clear
  pair `.bonsai-settings-cache-row`; the button `[data-bonsai-fold-all="settings"]`; the strip
  `[data-bonsai-help-strip="settings"]`.
- **Tests:** `settingsTabFolds.test.ts` (sections, summaries and strip words against the drawing),
  `SettingsTab.folded.test.tsx` (closed and open, the rows' words, the popups, the moves out of a section),
  `SettingsTab.foldedWalk.test.tsx` (the bounded Down and Up walks, closed and open, three scroll rules, two panes,
  the strip, the button's exits). Device checks (block B): the
  closed tab under 1.5 screens; a Down walk with every section open with no dead press and no stop twice; the
  strip on three rows; Text size's Left and Right move the page 0 points.


### "Suggest as a tip" under a finished answer (plan 100, lane J)

_Code: `src/features/answer/reply-actions/` (`suggestTipRow.tsx`, `useReplySuggestTip.ts`); mounted by
`buildReplyActionsElement.tsx`; the stop is `suggest-tip` in `replyStopRegistry.ts`._

One button, `BonsaiChatSecondaryButton` like Helpful, in the reply row, after the rating row, its choices and the note
card and before the Show details line. It is drawn under a finished answer that has text (not a half-written one after
Stop), and it **stays after a rating**: Helpful's thumbs give way to "Saved on this Deck", the button does not.
Pressing it writes a file to the Desktop notes folder and draws one line under the button: "Saved <file>. To send it in:
<link>", or the back end's refusal, which names the Permissions tab when "Save files to Desktop" is off.

```
the rating row / its choices / the note card's "For" line     <- Down from any of them lands here
   | Down                                      ^ Up (the "For" line when a card is on offer, else the choices,
[ Suggest as a tip ]                                Helpful, the branch picker, the last section)
   | Down                                      ^ Up                      Right holds; Left holds twice, the third
the Show details line, as before                                     goes to Steam's menu (since plan 106 lane F2)
```

- **One stop in its own Steam Focusable** (`replyStopNavRef("suggest-tip")`), the moves on that Focusable and not on the
  button, A as the button's own press (a tap is the same click), B left to Steam. It sits inside the plugin's reply row,
  so A and B reach it (the glossary box's stop outside the tree heard neither, plan 96).
- **Reaching it from outside the row is the registry's stand-in, not a new line in every chain.** `suggest-tip` stands in
  for `note-keep` (`STAND_INS`), so the chains that already go "the note card's Keep, else Show details" (the answer's
  Down, the corner icons' Down, `focusDownFromLiveAnswerBubble`) land on the button when no
  card is on offer, without those files changing. Inside the row, `downPastNoteCard` and `upFromDivider` name it.
  Every Down that meant "the note card, else Show details" now lands on the button, and Up from Show details lands on it first.
- **After A on Helpful** the ring is handed down as before (`rateKeepingRing`), and now lands on the button.
- **While a new question is asked** the button is greyed and the stop is skipped, as the thumbs are.
- **Pinned by** `buildReplyActionsElement.suggestTip.test.tsx` (present only under a finished answer, A sends and the
  line is drawn, the refusal is drawn, it stays after a rating, the stop is the plugin's own) and
  `buildReplyActionsElement.suggestTipWalk.test.tsx` (Helpful, Not really, the button, Show details and back; the
  choices down to it; after Helpful; Down out of the answer; under every Steam scroll rule, no stop twice, every landing
  on screen and inside the reply row). Device row: P100-SUGGEST-01 (block L2).

### After a thumbs-down mark, with the panel's page out of the browser's focus (plan 102, lane C)

_Code: `src/features/answer/reply-actions/kbDemoteRows.tsx` (`landOn`), `src/shared/dpad/liveTurnFocusGraph.ts`
(`focusDeckOwner`, `focusContextChipLadder`). Landed `1d262a94` and `8ce44695`. Device row: P102-UNDO-FOCUS-01 (block R1), owed._

- **The demote rows' landing asks the window for its focus first.** Every landing on the thumbs-down rows (Undo after a reason or a
  note, a note in "Which note was it?", the reason after Undo or B) asks the panel's window for the browser's focus once before the
  transfer, as the checklist steps do. With the page's focus present it reads two values and does nothing.
- **Down from the notes block no longer dies when the page lacks focus.** `focusDeckOwner` goes through `plainHop` while the panel
  lacks focus: it says false unless Steam's ring followed, puts the page's focus back and writes the usual `dpad.lostFocusHop` log line
  (hop `deckOwner`), so the next choice in the chain or Steam's own move carries the ring. On the Main tab with Show details open the
  chain then runs on to the suggestion chips' transfer, past the open details panel: a moving press, not yet the stop a person expects.
  Since plan 103 F1 the details tabs row and the chip grid have their own Steam nodes, so that press lands on the tabs row (§ "The
  Show details chips grid", "Coming in from outside").

### Left out to Steam's menu (plan 105, lane C5)

_Code: `src/shared/dpad/leftEdge.ts` (`leftAtEdge`, `leftEdgePress`, `leftActedInPlace`). The maintainer's call 19, shaped by
consult 7. Deck readings before: `workshop:test-evidence/plan105-P105-M-LEFT-EDGES.json`. Device row: P105-LEFT-TO-MENU-01, with
LEFT-HOLDS-STILL-01 again._

```
a dead end (bonsAI holds Left, nothing moves)
   Left    -> holds (counted 1)
   Left    -> holds (counted 2)
   Left    -> declined: Steam's own Left takes the ring to its side menu; the count starts again
   Right from the menu: Steam's own, back into bonsAI (the Deck: the same control, 9 times of 10)
```

- **Where it applies.** Only where bonsAI held Left for ever: the ask strip's paperclip (and the mode button and the question
  box while an answer is written), an answer's sections, the open reasoning block, the notes block, the Show details line
  (the answer's own under it, since plan 106 lane F2, and its copy in the chips' place), "Suggest as a tip" (plan 106 lane
  F2), the "N earlier" line, the day and "Show N more" lines, the game buttons' All, the demote chips, the note card's Keep
  and For line, the notes line, the title offer's Rename, the Show details chips' first chip, the suggestion chips' first
  chip, the help chip, the AI's own chip, the Search tab's row starts and find box, the Back line, a slider at its first
  stop. Where Steam already let Left out at once (section lines, switches, choice rows, the About dropdown, plain buttons,
  Decky's back arrow) nothing changed. The tab bar keeps wrapping and never counts.
- **Left out, for now.** The thumbs, the troubleshooting and microphone hint rows and About's QR still hold Left in the
  code, yet the Deck let Left out of them on the first press; the next Deck block reads three Lefts there. ("Suggest as a
  tip" was on this list; plan 105's block D3b found it holding all three Lefts, as its code said, and plan 106 gave it the
  count.)
- **A Left that moves never counts**: along a row, the question box onto the paperclip, a slider's step (`leftActedInPlace`).
  The "N earlier" line about two or more games is the exception: Left flips the list there, so the first and second Left
  flip (the list ends as it was) and the third goes out; Right still flips.
- **What starts the count again**: any other button (heard at the panel's document, `vgp_onbuttondown`, capture phase), a
  finger, the panel hiding or showing, a Left at another place or with the ring on another control, about two seconds with
  no Left, and the hand-off itself. A button the plugin does not know (stick and pad touches, back buttons) does neither.
- **Held down, Left never leaves.** Only a fresh press counts: a repeat (Steam's `is_repeat` on the press the page hears)
  holds without counting, and a press the page heard nothing of holds without counting too. The very first press after the
  page is new counts, since nothing could listen before it.
- **The hand-off is a declined press**, the step Steam took before the 2026-09-16 fix. No transfer, no `focus()`, no page
  search; the `onButtonDown` twins never count (Steam hands them the same press). Steam's step from the mode button or the
  question box while an answer is written lands on the greyed paperclip, which then passes Left straight on.
- **Pinned by** `leftEdge.test.ts`, `MainTabUnifiedAskBar.lostFocus.test.tsx`, `MainTabChatTranscript.leftToMenu.test.tsx`
  (a bounded Up walk, Steam's scroll three ways), `DetailsSlot.deck.test.tsx`, `presetRow.lostFocus.test.tsx`, the folded
  walks of the Ollama, Settings and Developer tabs, and `SearchTab.walk.test.tsx`; presses go through
  `src/test-harness/steamLeftPress.ts`.

### A stopped answer with nothing drawn under it (plan 107, lane FL)

Stop an answer, leave that chat and come back: the kept part was saved with no details, and leaving cleared the last
exchange, the "stopped" mark and the live details copy, so nothing is drawn under the answer (no Helpful row, no Show
details). Retry stays on the question above it.

**Still in the chat (plan 111, board 11 tab 9, choice A):** half an answer, stopped or broken off, has no "Was this
helpful?" row at all, so there is no greyed pair to step over. Down from the answer's last stop goes to Show details when
it is drawn, and Up from Show details goes back to the answer's last part. With no Show details either, the row's box is
empty and hidden, and the walk is the one drawn here. A whole answer keeps its row.

```
  chat name
     | Down (Steam's own)
  "N earlier" line --Down--> the question (Retry beside it, reached by Left only)
     | Down
  [summed-up row, when the turn has one]
     | Down
  answer section 0 .. n-1 (and a tap-to-define word in the last one)
     | Down (onMoveDownPastAnswer: notes block, open details, next question or day line, then the dock)
  the dock's slot (the chips, or its Show details copy) --Down--> the question box
```

- **Down from the end of an answer never goes up.** `focusDownFromLiveAnswerBubble` tries only stops drawn below the
  answer (choices, checklist, Helpful, the "What went wrong?" choices, the note card or "Suggest as a tip", Show
  details) and reports false when none is. It used to try Retry and Copy before Show details: Retry rides on the
  question above the answer (D77), so on the Deck Down went Retry, the question, the answer, Retry, for ever
  (`workshop:test-evidence/cancel1118-CHATS.json`; the October loop, closed then as not reproduced). On the turn that
  carries the summed-up row the row used to catch that press under the answer; since lane T1 drew it above the answer,
  that turn fell through to Retry too.
- **Then the turn's own way down** (`onMoveDownPastAnswer`, given by the transcript to every answer bubble): the notes
  block, an open details panel, an older open turn's "Show N more" or day line or next question, then
  `focusDownFromReplyUtilityRowOrPermHint` (a permission hint, then the dock's slot). The same chain an answer still
  writing uses, and the same as the reply row's Down past it when that row is drawn.
- **Up is unchanged.** Up from the chips (`focusBottomOfNewestReply`) still ends on Retry when nothing is drawn under the
  answer, so Up from the dock passes over the answer to Retry.
- **Pinned by** `MainTabChatTranscript.stoppedAnswerDown.test.tsx`: the reopened answer and the in-chat one with the
  mark on and details with nothing to list, each with and without the summed-up row, and one ending on a tap-to-define
  word; Steam's glide three ways, with and without the page's focus; the walk from the chat's name to the question box
  visits no stop twice. Its props are `REOPENED_STOPPED` and `STOPPED_NOTHING_TO_LIST` in
  `src/test-harness/transcriptPanelWalk.tsx`.

### A checklist alone: no answer bubble over the steps (plan 111, lane NW, board 11 tab 6)

When the AI wrote only a checklist and the list is drawn, the turn draws no answer bubble, so no Copy either.

```
  the question (Retry on its left: Left only)
  "Read N of your notes" / Show reasoning / the summed-up row     <- when the turn has them, in that order
     | Down (focusIntoAnswerBody)                ^ Up from step 1 (focusAboveMissingAnswer)
  step 1 .. step n
     | Down (Steam's own)                        ^ Up (the last step, as before)
  Helpful / Not really, then "Suggest as a tip", Show details, the dock, as under any answer
```

- **Down past where the bubble would be** is `focusIntoAnswerBody` (`liveTurnFocusGraph.ts`): the answer's first section
  when there is one, else the first stop drawn under it (step 1, else Helpful, else Show details). The question, the notes
  line, Show reasoning and the summed-up row all end in it.
- **Up past it** is `focusAboveMissingAnswer` (`buildTurnHeaderElement.tsx`), the mirror, from step 1. It goes to the nearest line above, then the question's text, never Retry. It
  does nothing on a turn that draws an answer.
- **The list is not always there.** It belongs to the running game and to Strategy mode, and only the newest answer draws
  it. Where it is not drawn an ordinary answer bubble says "The answer is a checklist, with no other words.", one stop
  between the question and what follows.
- **At the finish** a ring that sat on the "incoming" chip of the writing answer goes to step 1, since the bubble goes.
- **Pinned by** `MainTabChatTranscript.checklistAlone.test.tsx`: both ways from the question to the question box, Steam's
  glide three ways, with each line between, with and without the page's focus, no stop twice.

### Page turns on the six plain tabs are drawn (plan 108a, lane G)

On Search, Ollama, Settings, Permissions, Developer and About, a D-pad press that turns the page is drawn as a short hop and then a 180 ms slide (`tabTurnMotion.ts`, called by `useTabBodyFocusScroll.ts` after its write). The page's real place never changes: `scrollTop` is written once, at the same press and to the same place as before, and the slide is only a transform on the tab body. So the ring's control is where the plan put it from the first frame, but the tab body is *painted* where it was for up to 180 ms. A box read within a quarter of a second of a press is therefore the drawn box, not the box at its final place; code that measures a control just after a press must read it after `settle()` (the scroll code does this itself before every measurement), and anything else should wait. Rig rows wait a second after a press before they read a box, as their rows already say (a sweep that reads straight after a press may catch a page mid-slide: read the stop again a second later before filing anything). Nothing is drawn while a row is held in place (the "Open sections as you walk" landings), while a game runs in the plugin's lighter mode, or with Steam's Reduce Motion on; then the page turns at once, as before. Main and the small text boxes are not part of this. Measured on the Deck 2026-11-27 (`workshop:test-evidence/plan108a-P108A-GLIDE-01.json`): each drawn turn lasted 148 to 167 ms and every end place matched the plain page.
