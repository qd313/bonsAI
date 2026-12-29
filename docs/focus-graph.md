# The D-pad guide

How the D-pad moves through bonsAI on the Steam Deck, and how to add a control without breaking it. D-pad bugs have
cost this project more time than anything else. Read the rules (section 1), copy the nearest worked example (section
2), then look up your control's line in section 4 and open the test it names.

The old long version of this guide (2,143 lines: how each control came to be, every Deck round, every device row) is
kept word for word at `workshop:archive/focus-graph-history-2026-12.md`. [AGENTS.md](../AGENTS.md) repeats the rules
that have cost the most, in two sentences each. When the two disagree, this page is the longer and the newer.

**Words used here.** The **ring** is Steam's highlight, the thing that shows which control is selected. A **stop** is a
control the ring can sit on. A **transfer** is Steam's own move of the ring onto a registered stop (`takeNavFocus`,
`takeHolderFocus`, a nav node's `TakeFocus`). To **claim** a press is to return `true` from its handler, so Steam does
not also act on it. **Steam's own step** is what Steam does when nobody claims the press. The **page's focus** is the
browser's focus on the panel's page, which is not the same thing as the ring.

**Where the proof lives.** A route that a test pins is written here as one line with the test's name, and the test is
the record of every move. A rule, a reason or a measurement that no test holds is written out in full. Tests cannot
show where Steam's real ring goes, so a new route also needs a Deck check (rule 25).

## 1. The rules

Each rule has one sentence of why. A check backs four of them (`scripts/check-focus-patterns.mjs`, run as `pnpm
test:focus`, which reads the code and not its text): hopping by page search (rule 10), a move handler on a control that
ignores it (rule 3), a `tabindex` of `-1` taking a control out of the graph (rule 6), and asking the active element where
the ring is (rule 11). It fails only on a new case. Old ones are in `scripts/focus-baseline.json`. It catches a mistake after
it lands, so it does not replace reading this page first.

**Wiring a control**

1. **Write every new focus owner as an explicit graph in the section's parent.** List every stop, wire the moves on the
   element that owns focus, and check it on the Deck. Copy the AI tab or the AI models box. *Why:* the D-pad does
   not follow page order. It follows a graph of focus owners. *The common case is an exception:* a plain toggle added to
   a section that already has some needs no wiring and inherits the section's chain. The rule is for a new owner: a new
   section, a slider, a row of buttons, or anything that must hand the ring to a different container.
2. **Every stop carries all four moves and claims its press, unless the container's flow carries it.** Steam moves the
   ring between a container's children only along that container's flow (`flow-children`, row or column), not by where
   they sit. *Why:* a group with no flow gave Down nowhere to go on the About tab (Deck, 2026-10-12), while a test whose
   stand-ins moved by geometry passed. The folded tabs put every line and every control in one `FoldedColumn` with a
   vertical flow for the same reason.
3. **Put a stop's moves on a `Focusable` around a Decky `Button`, and on a `Focusable` around a `ToggleField`. Never on
   the button or the toggle.** *Why:* Up and Down handlers on a Decky `Button` have not worked on the Deck (the four About links were unreachable, and so was half of REPLY-DOWN-01), and a `ToggleField`'s own handler runs and then Steam's own move runs anyway (Deck, 2026-10-25:
   Down onto Default landed on Hide more). Left handlers on Decky buttons did run and held the ring (2026-11-17,
   P105-M-PAPERCLIP-LEFT and P105-M-DECKY-BUTTON-LEFT), but Up and Down were not measured, so the rule stands. The wrapper
   for a switch is `DenseSwitchRow`'s `navOnWrapper`. The check backs this rule up.
4. **Sliders: claim Left and Right on `onMoveLeft` and `onMoveRight`, and use `buildDeckThumbNavHandlers`
   (`DeckFocusSlider.tsx`).** *Why:* stepping the value from `onButtonDown` let Steam's own move carry the same press out
   to the Quick Access rail, because `onButtonDown`'s return value does not consume a direction (ONBUTTONDOWN-AUDIT-01,
   2026-09-03). The knob draws its own ring and Steam's is switched off, because Steam places its ring once and the knob
   moves after it (2026-10-07). It hears of the ring through `highlightCalls` (rule 21), so its frame also shows with the page's focus gone.
5. **A handler that returns `true` claims the press, and one that returns `false` hands it to Steam. Never claim a press
   that moved nothing, and never let a handler throw.** *Why:* a throw hands the press back to Steam, which then steps
   along its own order (the Search tab, build 649daecc). A container's last stop that claims Down unconditionally
   dead-ends there, so return `false` when nothing else lies below (the Filters panel's old Close filters button,
   plan70-HUB-EDGE-01). The opposite case is the dead ends of rule 22.
6. **Never overwrite a `tabindex`, never put `-1` on something naturally focusable, and never stamp a missing one.**
   *Why:* Decky sets `tabindex="0"` on what it navigates, so replacing it removes the control from Steam's graph. A helper
   that stamped one onto anything lacking it broke three controls Steam really was focusing (measured on the Deck).
7. **A greyed button stays a stop, and no hop asks a button whether it is disabled.** *Why:* a greyed Decky button still
   takes the ring on the Deck, so skipping it by asking the DOM sends the ring somewhere the plugin did not intend.
8. **Keep a control's `class` attribute static. Draw its look with `data-` attributes.** *Why:* Steam writes its own
   `gpfocus` marker into the class, and a React re-render that rewrote the class wiped the marker and lost the ring look
   (`nameRowIcons.test.tsx` pins it for the + and delete icons, `FoldedSection.test.tsx` for the section lines).

**Moving the ring**

9. **Between containers, use Steam's own transfer. Between siblings of one container, a plain `focus()` is fine.** The
   transfer is `takeNavFocus` and the register, unregister and take functions in `navFocusRegistry.ts`, or a nav node's
   `TakeFocus`. *Why:* a DOM `focus()` sets the active element but leaves Steam's ring behind, so presses keep going to
   the container you were leaving, and any helper that checks the active element reports a move that never happened. A
   transfer onto a container lands on a child Steam chooses, so aim it at the child's own node (the chips grid aims
   at the open chip). A plain `focus()` is only the fallback for the frames before Steam has filled a node. Other files
   still call Steam's transfer directly (23 on 2026-11-17). New code uses `takeNavFocus`.
10. **Never find a stop by searching the page** (`document.querySelector`, a class, an attribute, `document.activeElement`).
    Use a ref, the registry, or the helpers in `uiDocument.ts`. *Why:* under Decky the global `document` is the wrong
    one, a 14-element shell, while the panel renders into another. The folded tabs do find a leaf control inside their own
    tab body, through `focusInTabBody`, with a `focus-patterns-allow` note.
11. **To ask which control holds the ring, use `elementHasGamepadFocus` or `uiGamepadFocusElement`.** Reading focus right
    after your own `focus()` is a landing check and is fine (`elementHasFocus`). *Why:* Steam moves its `gpfocus` marker
    without moving `activeElement`, so the answer is confidently wrong. Two shipped bugs came from it.
12. **Know which handler Steam calls, and read which button it was through the helpers in `focusNavigation.ts`.** Never
    turn the event into a string. *Why:* a D-pad press sends no keyboard events (measured), so a check for keyboard Up
    and Down is dead code on the Deck, and a button-down handler that ignores which button came fires on every press (three
    controls toggled themselves). Steam hands the same press to both `onMove*` and `onButtonDown`, so a handler on one
    must not also act on the other: the twin answers string-shaped presses only, the ones tests and desktop keyboards
    send. A twin that also acted flipped a list back, or moved two buttons for one Left.
13. **A is `onOKButton` and a tap is `onClick`. Never wire `onActivate` as well.** *Why:* Steam fires `onActivate` for A
    too, so both together act twice on one press. Where a press can arrive as both, count it once (the Search tab ignores
    a click within 400 ms of an A).
14. **A `B` handler's presence eats B, so claim B only where something is there to close.** *Why:* an unclaimed B is
    Steam's own back. The chats menu claims it with `preventDefault` because that is the only way Steam does not also
    back out of the panel.
15. **LB and RB, LT and RT, and Y are read where they arrive.** LB and RB come through `onButtonDown` on the tab bar, and
    on the floating button through `shoulderSwitch.ts`, because the dock is outside Steam's own Tabs and never sees a
    shoulder press there. LT and RT (buttons 7 and 8) and Y (button 4) are heard by one listener on the panel's document
    (`uiDocument.ts`), wherever the ring is, and no control claims them. *Why:* measured on the Deck (plan 84 test A,
    plan 92 M-Y).
16. **When a press removes the control that holds the ring, hand the ring on.** Use `pressThenHandRingOn`,
    `useHandRingOnGone` or `handRingOnWhenGone.ts`: the row's nav node first, then a neighbour. The same goes for a stop
    replaced by a twin (record where the ring was and hand it to the twin's same stop), and for a stop that changes on a
    timer (key it by position, never by its words, and hold anything that would drop it from the graph until the ring
    leaves). *Why:* the ring vanishes and the next press starts from nowhere.
17. **Move the ring after a redraw in a layout effect, never on a frame timer. If Steam has not filled the target's node
    yet, try again a few times a beat apart.** *Why:* when the frame comes before the commit, the target does not exist
    and nothing retries (a test flaked one run in three). Steam fills a new nav node a moment after it mounts: the chats
    menu retries for 0.6 seconds, and the question box claim on open tries 20 times, 50 ms apart.
    **After your own transfer (`TakeFocus`), take Steam's yes for the answer. Do not read the ring to see if it landed.**
    *Why:* Steam puts its mark on a moment after the call returns, so the ring still reads as on the old stop, and code that
    looked gave the press up: "AI models", the strategy choices and the part above a cover were jumped over with the page's
    focus gone. The test stand-ins put the mark on late too (`src/test-harness/steamMark.ts`).
18. **Hop onto a row only while it is inside the pane and above the dock.** Steam scrolls a stop into view by its own
    rule, and the plugin scrolls only where a test says so. *Why:* a hop onto a row behind the dock lands the ring where
    nobody can see it, and an Up that claims such a hop can leave a dead press ("Save chat to Desktop", 3 of 3).
19. **Every route is written both ways.** Up retraces exactly the stops Down met. *Why:* a mirrored route is the only
    kind a walk test can check, and Steam's guess for the half you leave out is often a diagonal.

**Surviving a rebuild and a lost focus**

20. **Closing a Decky popup rebuilds the tab behind it. Anything that must outlive that sits in a module-level store
    outside every component.** That means the open sections, the About links' remembered height, the models box's picks,
    a pending ring wish, and the stop a box gives the ring back to (`modalReturnFocusRegistry.ts`, which a stop registers
    when it opens a box). Test it with an unmount and a remount between the open and the close. *Why:* component state is
    gone when the box closes (lessons-learned, section 3).
21. **The panel's page can lose the browser's focus** (a game running, Quick Access reopened). Then a plain `focus()` moves
    the page's focus and not the ring. Ask the window for its focus once before a landing (`refocusPanelWindowIfLost`),
    use the transfer (rule 9), and when a hop is refused say `false` so Steam carries the press. Walk every route with the
    page's focus present and gone (`uiWindowMissingFocus`). *Why:* a plain step claimed the press and left the ring behind
    (the chip grid, the answer's sections, the suggestion chips), and Down was stuck in a long answer until the panel was
    closed and opened again.
    **Whatever a control does when the ring lands on it hangs on `highlightCalls` (`highlightCalls.ts`), never on `onFocus`
    alone.** *Why:* the page's focus event does not come then, Steam's own call (`onGamepadFocus`) does, 12 of 12 times, 4 to
    29 ms after the button. With the focus present both come, and `highlightCalls` makes them one landing.
22. **A dead end holds Left and Right, and the third Left in a row goes out to Steam's menu.** An unclaimed Left carries the
    ring into Steam's Quick Access rail, and an unclaimed Right at the last control carries it out of the plugin. So a
    stop with nothing to its side claims the press. Since plan 105 the third Left in a row at such a stop is declined on
    purpose, so Steam can take the ring to its side menu (`leftAtEdge`, `leftEdge.ts`). A Left that moves the ring or acts
    never counts. Held down, Left never leaves. Section 4.6 lists where it applies.
23. **Do not move the ring on your own, except where this guide lists it.** The listed cases are the claim on open, a few
    hand-offs after a press, and bonsAI's own screenshot. *Why:* a route flag that pre-opened a sub-panel and moved the
    ring into it left the ring one press from an unintended change (3 of 3 tries). Never put the ring by itself on a
    control whose A costs something: "Ask anyway" sends a question the warning says may freeze the Deck.
24. **Two presses must not do two things.** The acting button of a confirm box swallows A, OK, Enter and a tap for half a
    second after the box shows (`useConfirmGap.ts`), and a job's Cancel ignores A in its first half second
    (`DOUBLE_PRESS_GUARD_MS`, 500 in `runningJobs.ts`) and for half a second after the job it shows changes. The question
    box ignores A for half a second after Ask, Stop, "Ask anyway", Retry, "Tell me more", a choice or "Still stuck"
    brought the ring there (not after the X that empties it, for people type right after that), counted
    from the ring's arrival, never after a walk there (`takeQuestionBoxAfterPress`, `questionBoxFastPress.ts`). So does a
    card at the chat's end when the plugin puts the ring on it (`landOnChatEndCard.ts`), for its button sends a question.
    Both use `ignoreFastA.ts`. *Why:* a
    double press must not start and cancel at once, or stop the second job when it was aimed at the first.

**Proving it**

25. **Never mark Deck-facing work done without a D-pad row** in [docs/testing.md](testing.md) or
    [docs/testing-manual.md](testing-manual.md), and a walk test that models Steam. The walk test goes Down then Up through
    the real control with Steam's scroll modelled three ways (`WALK_RULES` in `src/test-harness/deckAnswerWalk.ts`), and
    with the page's focus present and gone. It checks no stop twice, every landing wholly on screen, and Up retracing
    Down. Use the `steamRing.tsx` stand-in so a bare cross-container `focus()` fails. *Why:* jsdom has no spatial walk and
    no real ring, so the Deck row is the real check, and a test whose stand-ins move by geometry passes while the Deck
    fails.
26. **Measure before you write a route from Steam's behaviour, and write down what was measured: the number in the comment, the date in the commit message.** *Why:* Steam's
    own move from a place is a measurement, not something to read off its code. Up from Decky's back arrow moved nothing
    (2026-10-08). Right from the arrow reached the next stop in page order, from one reading (P84-RING-01).
27. **When a focus bug lands:** read the newest screenshots by directory listing (`screenshots/` is not tracked, so a
    file search finds nothing), name the section parent and its stops, match them to a pattern in
    [focus-graph-patterns.md](../packages/bonsai-mcp/knowledge/architecture/focus-graph-patterns.md), and apply one fix
    that the evidence supports: the graph owner, the registry, or the slider's parent wiring. Not speculative styling.

## 2. Four worked examples

### The "From the notes" block (plan 58 phase 1)

One control wired end to end, with every trap it hit on the Deck. Read it before adding a control that sits between two
existing stops. It is a new stop under a reply that used a note or a shared tip (`buildKbNotesBlockElement.tsx`), one per
turn ("live" or an archived turn's own id). It sits after Show details in the walk, before whatever the utility row used
to reach.

```
Show details (unchanged)
   | Down                              ^ Up
"From the notes" block header   <- new stop, one per turn
   | Down                              ^ Up
whatever Down from the utility row already reached (the chip grid, a permission hint, the session context strip)
```

- **Up** goes to Show details, and to the thumbs row when the turn has no Show details line. **Down**, with nothing
  registered below, does exactly what `onMoveDownFromUtility` did before. The block is spliced in front of the old
  target and replaces nothing.
- **Up from anything below the block must reach it too.** The first Deck rows found the block reachable going Down from
  Show details but skipped on the way Up from the session context strip. It is inserted ahead of the old fallback at
  every call site: the chip grid's `onMoveUpFromLadder` (archived and live), the
  session strip's `onMoveUp`. Each mirrors its Down path, same target and opposite direction.
- **Use the turn that is really open, never `"live"`.** A finished reply is not live by the time a person sits on the
  session strip: the reload after Ask moves `expandedTurnKey` onto the newly archived turn's id, and the block
  re-mounts under that id. `focusUpPastSessionContextStripKbNotesBlock` reads `expandedTurnKey` and so finds the block
  wherever it is mounted. A first fix that hardcoded `"live"` still skipped the block on the Deck.
- **Left and Right are held.** The block's own `Focusable` returns `true` on both, so a Left on the "Performance" card
  does not carry the ring out of the plugin into Steam's side tab list. The note cards inside an open block are plain
  text, not stops.
- **A or a tap toggles the body. Never `onActivate` too** (rule 13): wiring both toggled twice on one press.
- **The row never remounts when toggled.** Only its label and a plain body change, so there is nothing to hand the ring
  back to. A spoiler fence's two different elements swapping, or a reasoning fold that mirrors this row, would need the
  hand-over of rule 16.
- **Open and taller than the screen, it is read a screen a press, by the opened thinking's own steps** (`stepReasoningBlock`,
  `placeReasoningBlockOnLanding`). Down leaves it once its end stands over the bottom bar, Up once its start is under the
  header. Coming up it is entered at its end. A note that fits, and the closed row, stay one stop. While it is open,
  Steam's own scroll (`placedByItself`) and the bar's lift (`liftForFocus`) leave it alone. It draws its own white frame,
  for Steam's kept the size of the closed row. *Why:* Down went straight past the lower 170 points of a 461-point note
  (plan 118, 2026-12-27). Pinned by `openedNoteReading.test.tsx`.
- **A stop that steps through its own height answers a direction in its move handlers only.** Steam sends every press twice
  to a control: first the button (`onButtonDown`, a number, its answer ignored), then the direction (`onMoveDown`). So
  `onButtonDown` reads named presses only there (`isDownDeckButtonEvent`, never `isDeckDirectionDownEvent`). *Why:* the
  first call read the note on to its end and the second left it, in one press, 3 of 3.
- **It is registered in a map local to its file** (`kbNotesBlockEls`), because `ReplyStopId` in `replyStopRegistry.ts`
  is a closed list this control could not extend. Its header also has its own Steam nav node (`registerRowNav`), so
  every way onto it is Steam's transfer first, and a plain `focus()` is the fallback. With only the plain `focus()`, the
  ring never moved here from the suggestion chips while the page's focus was gone (rule 21).
- **It never shows while the reply is still behind its own spoiler cover.** It waits on a module tally of open
  `bonsai-spoiler` fences (`anySpoilerFenceOpen()`, `subscribeToSpoilerFenceOpenChange`), so it re-checks the moment a
  fence opens or shuts. That is safe as one flag only because one turn's answer is mounted at a time. A cover that is
  shut draws a neutral caption in the block's place, and the caption is no stop.
- **Pinned by** `MainTabChatTranscript.kbNotesBlock.test.tsx` (the block as a real stop from both directions, the
  session strip's Up, the cover rules) and `MainTabChatTranscript.kbNotesSideways.test.tsx` (Left and Right claimed).

### The Text size row (plan 87, F6)

A Settings row of four buttons, Tiny / Small / Normal / Large (`SettingsTabChatTextSizeRow.tsx`), the first row of the
Chat section. It is built like Screenshot quality: one `Focusable` with `flow-children="horizontal"` holding four plain
buttons.

```
[ CHAT   Normal text                          ▸ ]     <- the section's line
   | Down (opens: onto the first button)          ^ Up (the row's onMoveUp: this section's line)
Text size:         [Tiny]  [Small]  [Normal]  [Large]       Left / Right move along the four (Steam's own)
   | Down (Steam's own)                           ^ Up (Steam's own)
Suggestion chips:  [Two]  [One]  [Off]
   | Down (Steam's own)                           ^ Up (Steam's own)
Remember what I typed (switch)
   | Down (its wrapper's onMoveDown: the next line)
[ SPOILERS   hidden until you tap             ▸ ]
```

- **Stops:** exactly four, the four buttons. The container and the name over the buttons are not stops.
- **Moves:** the row carries `onMoveUp` only, handed in by the tab. Left and Right are not written by
  hand, so Steam's own walk decides them and no sideways press can be swallowed. *Why:* a hand-written Left or Right is
  one more place for a dead press, and Steam's walk along a horizontal flow already does the job.
- **A** (`onClick`) saves the choice. The saved one is drawn with the lighter fill and `aria-pressed`. The words
  everywhere change size at once, nothing reloads, and the ring stays on the button that was pressed.
- **Pinned by** `SettingsTab.textSizeWalk.test.tsx`: every stop once, Down then Up, with the Developer tab off and on,
  and only Up on the row. jsdom has no spatial walk, so the Deck walk (Down through the whole tab, then Up) is
  the real check, and Left and Right along the row must move the page 0 points.

### The spoiler tier row (plan 98, lane B)

A second row in the Settings tab's Spoilers section: Hide more / Default / Hide less
(`SettingsTabSpoilerTierRow.tsx`, built on `SettingsTabChoiceRow.tsx`), drawn under the "Hide spoilers until I tap"
switch. It is the Text size shape, except that each button sits in a `Focusable` of its own, so Default can be a place
Steam's ring is sent to.

```
[ SPOILERS ... ]                         <- the section's line
   | Down                                   ^ Up (the switch wrapper's onMoveUp)
Hide spoilers until I tap (switch)
   | Down (the wrapper's onMoveDown: Steam's transfer onto Default)
How much to hide:  [Hide more]  [Default]  [Hide less]     Left / Right move along the three (Steam's own)
   | Down (the row's onMoveDown)           ^ Up (Steam's own, to the switch)
[ CHARACTERS ... ]                       <- the next section's line
```

- **Stops:** the switch, then the three buttons. The wrappers and the row's container are not stops.
- **The row is always entered on Default, the middle button,** from both sides (the maintainer's call, 2026-10-25). Down
  from the switch is `takeNavFocus("spoiler-tier-default")`: the row registers Default's wrapper under that id, and a
  plain `focus()` across the two rows would move only the page's focus. Up from the next line finds the button marked
  `data-bonsai-choice-entry` (`ENTRY_BUTTON_OF_LAST_ROW` in `useSettingsTabFocus.ts`). Before this, Steam's own step from
  the switch picked Hide more, and the ring was not seen on any of the three.
- **The switch's Up and Down sit on a `Focusable` around it, never on the `ToggleField`** (rule 3). On the Deck (2026-10-25,
  build `87a21fa1`) a Down handler on the toggle sent the ring to Default and Steam's own move then ran and landed on
  Hide more. A wrapper's handler claims the press.
- **Up from any of the three is Steam's own, to the switch. Left and Right are Steam's own too.** The row, the wrappers
  and the buttons carry no `onMoveLeft` or `onMoveRight`. The wrappers carry only `onOKButton`, and a press saves the pick.
- **The ring:** every button wears `bonsai-settings-focus-btn` and `bonsai-settings-focus-inset`, and its wrapper
  `bonsai-settings-focus-wrap`, so whichever of the two Steam marks, a white ring is drawn inside the button's edge.
- **A** saves the pick. The saved one is drawn with the lighter fill and `aria-pressed`. Nothing reloads.
- **Pinned by** `SettingsTab.spoilerTierWalk.test.tsx` (stops in order and none twice, the handlers, Down from the switch
  and Up from the next line both landing on Default, the ring class on the landing button), `SettingsTab.foldedWalk.test.tsx`
  and `SettingsTab.folded.test.tsx` (the bounded walks and the ends). The real check is the Deck walk: Down into the
  section lands on Default with a visible ring, Left and Right along the three, Down out, Up from the next line back onto
  Default.

### The two-button confirm box (plan 96, 2026-10-18)

Every "are you sure?" box (Clear cache, Clear all data, Delete chat, the download notice, Remove knowledge base, the lowered
notes' Clear, the AI models screen's questions, and the others that `git grep TwoButtonConfirmModal` lists) is
`src/shared/TwoButtonConfirmModal.tsx` on Steam's `ModalRoot`. The maintainer's rule: **Cancel on the right, the ring
always starting on it, the action on the left.**

```
Clear all plugin data?
words ...
[ Clear all data ]   [ Cancel ]      <- the ring opens on Cancel; the left one is Steam's blue primary button
```

- **Order.** The action is first in the page and Cancel second, in one `Focusable` row with `flow-children="horizontal"`.
  The order in the page is the order on screen (no row-reverse).
- **The ring starts on Cancel.** Steam's own first focus lands on the first button, the action. So the box hands the ring
  to Cancel's nav node two frames after it mounts, and waits a few more frames if Steam has not filled the node
  (`takeHolderFocus`). Closing the box before then cancels the wait.
- **Left and Right** are handlers on each button's `Focusable`. Left from Cancel hands the ring to the action's node,
  Right from the action hands it back, and Right from Cancel and Left from the action hold still. **Up and Down hold
  still** on both, because one row has nothing to reach.
- **A** is `onOKButton` and a tap is `onClick`, so one press acts once. **B** is Cancel (`ModalRoot`'s `onCancel`).
- **Look.** The action is `DialogButtonPrimary`, Steam's own blue primary button. Cancel is the plugin's
  frosted glass in the same 32-point shape (`confirmBoxButtons.ts`). A plain Steam `Button` turned solid white under the
  ring. No red: a removing action is told apart by its words.
- **Pinned by** `TwoButtonConfirmModal.test.tsx` (Steam's ring modelled in `steamRing.tsx`): left-to-right order, the ring
  found on Cancel, Right holds, Left reaches the action, Up and Down hold, A and B. jsdom cannot show where Steam's own
  first focus lands or what the blue looks like, so the Deck row (P96-CANCEL-RIGHT) is the real check.

### "Install the AI on this Deck?" (plan 118, mock-up board 28, tab 1, way C)

The two-button box above with one stop of its own over the buttons (`InstallAiBox.tsx`, the box's `stopAbove`). It
opens after **Install Ollama**, or **Update the AI**, on a Deck with no model, while Internet downloads are on.

```
What Install downloads                  about 6.9 GB in all
[x] Ollama              (fixed, not a stop)
[x] Starter models      <- a stop; A or a tap ticks and unticks it
[ Install ]   [ Cancel ]                <- the ring opens on Cancel
```

- **Up** from Install or from Cancel goes to the Starter models row. **Down** from the row goes to Install.
- **Left and Right** step between the two buttons. Every other direction holds. All moves are transfers onto nav
  nodes, so they work with the page's focus gone.
- **The words never scroll** here (Up and Down move the ring), so the box has to fit as it is: the gaps are drawn
  closer when the "Left out" line is in it. **Cancel and B start nothing**, and nothing is saved.
- **The Starter models row draws its own white frame, and Steam's is off** (`ownFrame` on `PopupButton`). *Why:*
  unticking makes the box shorter, and Steam's frame stayed where the row had been (plan 118, 2026-12-28). The buttons of
  the line about a setting (`AskSettingLine.tsx`) do the same: "Change it" moves them. The rule is in section 4.
- **Pinned by** `InstallAiBox.walk.test.tsx` (focus there and lost), `InstallAiBox.fit.test.tsx` and
  `OllamaWhereAiRunsSection.starterOffer.test.tsx`.

## 3. Where the ring starts

### Where the ring starts when the plugin opens

**The plugin places the ring on the question box when it opens, unless something else already owns it.** Opening a Decky
plugin used to leave the ring unowned. The first Down then landed on the Back button in the header and the second reached
the tab bar. That was normal Steam behaviour, but it cost a person two wasted presses.

- **A fresh open.** `useAskBarInitialRingClaim.ts` tries up to 20 times, 50 ms apart (about a second), because Decky has
  not filled the text field's nav node on the first render. Each try first checks that nothing owns the ring
  (`uiGamepadFocusElement()` is still the page's body), so it never takes the ring from a control that has it. It uses
  `takeNavFocus("unified-input")`, never a plain `focus()`.
- **A reopen and a return from another Quick Access tab.** The plugin stays mounted while Quick Access is closed, and
  after a tab switch Steam put the ring on Decky's back arrow (6 of 6) or on the plugin's own tab bar (3 of 3). So a
  watch window starts when the pane is shown again, when the page turns visible, and on a fresh build's first mount
  (`askBarRingWatch.ts`). It lasts 10 seconds. It takes a ring on Decky's back arrow to the question box. It takes a ring
  on the tab bar only in the window's first 3 seconds. It leaves a plugin control alone (Retry, the chat's name, a chip),
  leaves a person alone who walks Up to the bar on purpose, and does nothing while a box is open.
- **A reopen that comes back without the page's focus** asks the panel's own window for it, up to three times, 150 ms
  apart (`refocusPanelWindowIfLost`). A reopen with focus does nothing at all.
- **The first open right after a fresh deploy** was once the one time it did not hold: Decky's navigation node for the
  field was not ready inside the one-second attempt. The ten-second watch now runs on every fresh build, and in tests it
  claims a node that is ready only after a second and a half. Not read on the Deck since, so a test step that opens the
  plugin right after a deploy may still read *unowned*. Reproduce a report of "the first press does nothing" from an
  ordinary fresh open before you treat it as a regression.
- **Pinned by** `useAskBarInitialRingClaim.test.ts` (the reopen asks), `useAskBarInitialRingClaim.freshOpen.test.ts`,
  `useAskBarInitialRingClaim.claimTries.test.ts` (20 tries 50 ms apart, none after anything holds the ring or the bar is
  gone, and a late node on a fresh build), `useAskBarInitialRingClaim.tabReturn.test.ts` and
  `askBarRingWatch.titleView.test.ts` (the chat's name counts as the plugin's own, the tab bar's rule). **Not pinned:**
  when Decky fills the node on the Deck.

## 4. Every control, one line each

The format: stops in order, the file that owns them, and the test that pins them. "Steam's own" means nobody claims the
press. Where a line says **Not pinned**, the full description is kept, because no test holds it.

### 4.1 The frame: the tab bar, the chat's name, the menus

- **Tab bar** (one stop: the whole bar, in Steam's strip at the very top). Left and LB step to the previous tab, Right and
  RB to the next, both wrapping and always claimed. Up holds. Down on Main goes to the chat's name by transfer
  (`chat-name`), and on the other tabs to the tab body's root. A does nothing and B is Steam's own. LB and RB, the side
  icons and the name are plain spans for touch with no stop of their own, so the ring never sits on them. The ring shows as
  Steam's own `gpfocus` marker on the bar, and plain browser focus shows nothing. Owner: `TabIndicatorBar.tsx`,
  `tabBarNav.ts`, `useTopStripTabBar.ts`. Pinned by `tabBarNav.test.ts` (handlers), `topStrip.test.tsx` (the D-pad at the
  top, the fallback with the bar in bonsAI's box when Decky's bar is not the shape expected) and
  `TabIndicatorBar.test.tsx` (the drawing, the taps, no ghost bar over the chips). *Why Up holds:* nothing lies above, and
  Steam's own Up found nothing there (2026-10-08).
- **Decky's back arrow** (Decky's own control, Main only). No handler of ours. Steam's own Up from it moves nothing, so
  the bar is reached from the arrow by Right then Up, and **Up from the arrow cannot be routed by hand** (a direction read
  in a button-down handler is dead on the Deck). Off Main the arrow is hidden but still in Steam's path (plan 84 test C:
  Right from Steam's column of tab icons landed on it every time), so while it is hidden a landing on it is caught and
  handed to the tab bar (`deckyHeaderShape.ts`, a watch on its ring marker). On Main it is left alone, and a person who
  walks Left onto it stays there. Pinned by `topStrip.test.tsx` for the hidden arrow and the Main exception.
  Right from the arrow is Steam's own and follows the page's order: the +, the name, the delete icon, then the tab bar.
  That order is pinned by `nameRowWayIn.test.tsx`, and the Deck read the + 5 times of 5 (2026-12-22, P113-ARROW-RIGHT-ORDER).
  **Not pinned:** that Steam's Right follows it.
- **The chat's name, the + and the delete icon** (three stops in Decky's title bar, left to right: +, name, delete). Left
  from the name takes the +, Right takes the delete icon (both by transfer), and Right from delete holds. Left from the +
  is Steam's own, onto Decky's back arrow. Up takes the tab bar and Down takes the chat's first stop from all three, and
  LB and RB switch tabs from all three, with the ring going to the bar first. A or a tap on the name opens the chats menu,
  on the + shows a new chat, saved only once something is asked in it (the picker first, at ten chats), and on the delete icon opens the Delete chat? box. The ring stays on the +. B on the
  name closes an open menu and is claimed only then, and B on either icon returns the ring to the name. The delete icon is
  greyed at the new-chat spot but stays a stop. The + and the delete icon take only a press that began on them (A going
  down there, or a finger), never a held A, and none for half a second after their box closes: the box had opened again by
  itself for the next chat. After the Delete chat? box, Cancel or B puts the ring on the delete icon,
  and Delete puts it on the name. Owner: `ChatTitleView.tsx`, `ChatRowIcons.tsx`, `chatRowMoves.ts`,
  `chatRowIconNav.ts`, `useChatRowActions.ts`. Pinned by `ChatTitleView.test.tsx` (the name's moves, LT and RT
  dimming), `nameRowWayIn.test.tsx` (Up, Down, LB and RB from all three, with the tab bar at the top or in bonsAI's box),
  `nameRowIcons.test.tsx` (both icons, each stop once, A and B on each, the ring after the box closes, the row's width) and
  `topStrip.test.tsx` (the strip, the name, Up and Down). *Why:* Decky draws the title bar in a React tree of its own, so
  the name reads the open chat from `chatTitleStore.ts` and moves the ring only by transfer. The name is a stop, not a
  container, so it carries `focusable: true`. Each icon takes 26 points, and Decky's back arrow keeps its 40.
- **Down from the tab bar, or the name, into the chat** (`takeFirstChatStop.ts`). The first stop, in order: the Back line
  while a jump from Search is live, the "N earlier" line, the first question's text (never its Retry), the open question's
  text when the first question is a closed older row, the newest question's row while it is closed, the question box. An
  empty chat or the new-chat spot goes straight to the box. *Why never left to Steam:* Steam's own Down from above the chat
  lands on its hidden tab buttons, and the hidden-header trap throws the ring back, so the press does nothing. Up from the
  chat's top is the mirror (`takeAboveTheChat`). Pinned by `MainTab.tabBarDownEarlier.test.tsx` (the first three stops),
  `MainTab.tabBarDownRetry.test.tsx` (the fourth), `nameRowWayIn.test.tsx` (the fourth with Up retracing, the fifth, and
  the question box as the last resort) and `topStrip.test.tsx` (a bounded walk from the strip to the chat and back).
- **The chats menu** (stops in one container, under the heading "Your chats": chat 1 to chat n, then New chat, Rename chat, Sum up this chat,
  Save to Desktop note, Delete chat). A or a tap on the name opens it and hands the ring to the open chat's row by
  transfer, retried for 0.6 seconds. Up and Down walk the chats, Left and Right cross a row of actions and hold at its
  ends, and Left and Right on a chat hold. The moves are plain `focus()` calls, and Steam's transfer onto the stop's own
  nav node while the page lacks the browser's focus (`ChatsMenu.lostFocus.test.tsx`), with the row scrolled into view. Up from the first chat, B on any stop, and every action but Sum up put the ring back on the
  name first (`takeChatNameFocus`), then close the menu. Sum up leaves the menu open with the ring on its button, which
  reads "Summing up" and then "Summed up" and stays a stop (`ChatsMenu.sumUp.test.tsx`). Its looks, and every greyed
  action's, are `data-` attributes, so Steam's mark on the button is never wiped. A greyed action is still a stop and A on it does nothing. A box
  opened from it (rename, delete, save) gives the ring back to the name by transfer through the box-return registry,
  because Rename then B once left the ring on Decky's back arrow, where one A closes bonsAI. The new screen draws the
  name at once, from the chat list kept while the box was open (`keptChatList.ts`), so the ring has somewhere to go before
  the chats are read again. For a second after, a ring that leaves the name with no press heard is put back, because Steam
  also places it on the new tab heading, sometimes after the return. Owner: `ChatsMenu.tsx`, `chatsMenuModel.ts`. Pinned by
  `ChatsMenu.test.tsx` (open and close, every action, a bounded walk visiting every chat and action once) `chatsMenuBoxReturn.test.tsx` (the ring after each box, and the catch of a landing on the back arrow)
  and `renameBoxReturn.test.tsx` (the ring on the name within half a second while the chats are still being read).
- **New chat at ten chats: the picker** (`ChatSlotPickerModal.tsx`: the ten chats, newest first, then Cancel). It has no
  move handlers of its own, so Steam's own Up and Down walk the rows, and the ring opens on the first (the newest). A on a
  chat opens the Delete chat? box and deletes nothing. B anywhere keeps all ten chats, and from the box it closes the box and
  the picker under it. Delete removes the picked chat and only if that worked shows the new chat, which is saved when something is asked in it (a question held by Ask is sent then). The ring lands on the
  chat's name after Delete, Cancel and B alike, by the registry under id `chat-slot-rename`. The back end refuses a create
  at ten (`chat_limit`), so no path deletes a chat to make room. Owner: `useStartNewChat.tsx`, `ChatSlotPickerModal.tsx`.
  Pinned by `chatsMenuNewChatAtTen.test.tsx` (the list and Cancel last, every outcome) and `nameRowIcons.test.tsx` (the +
  at ten chats opens the same picker).
- **LT and RT** switch chats from anywhere on the Main tab in the chats menu's order, newest first with the new-chat spot
  before the newest, and no wrap. They are refused while the chats menu or a box that asked for the ring back is open,
  and on every other tab. At ten chats they do not step onto the new-chat spot. When the switch removes the control the
  ring was on, the ring goes to the question box. Owner: `useChatTriggerSwitch.ts`. Pinned by
  `useChatTriggerSwitch.test.tsx`.
- **Y on the Main tab** opens the Search tab from wherever the ring is, with the ring wanted on the find box. It does
  nothing on another tab, while the chats menu is open, or while a box that asked for the ring back is open. Owner:
  `useSearchShortcut.ts`. Pinned by `useSearchShortcut.test.tsx`. **Not pinned:** Steam's on-screen keyboard. The plugin
  has no signal for it, and the keyboard takes the controller while open, so a Y then should never arrive. The Deck row
  presses Y with the keyboard open and expects nothing. If Y gets through, the signal to add is a read of Steam's own
  keyboard state.
- **The download bar** (two stops at the very bottom of the panel: "2 jobs" when two jobs are out of sight, then Cancel).
  It shows while a download's own card is out of sight (its section folded, scrolled off, or another tab). Every way onto
  it is a transfer onto a registered node (`job-bar`, `job-bar-more`), because the bar is outside Steam's pane. Down gets
  there from: any stop of the ask strip on Main (the paperclip, mode, mic or Stop, X, Ask), the floating Open all
  button on a folded tab, and Search's last stop. Up and B go back to the stop the ring came
  from, and when that is gone, to the tab's first stop, then the tab bar, never to nothing. Down and Right hold on Cancel. Left holds twice and the third goes to Steam's menu, and with two jobs Left from Cancel goes to "2 jobs" first. The bar keeps its way back
  only for the tab the ring came from, because the bar stays put across LB and RB. From Search it keeps only the row and column it
  came from, so a panel closed and opened again with the ring on Cancel still returns there. **X stops nothing** anywhere, and only
  A or a tap on a Cancel stops a job. The first-time setup's card on Main wins over the bar for the same run. Owner:
  `downloads/JobBar.tsx`, `runningJobs.ts`, `StripNavStop` in `AskStripSendButtons.tsx`. Pinned by
  `MainTabUnifiedAskBar.jobBar.test.tsx` (Main), `OllamaTab.jobBar.test.tsx` (the folded tabs), `SearchTab.jobBar.test.tsx`
  (the tab's end), `JobBar.chipHandOver.test.tsx`,
  `JobBar.shownJobChanges.test.tsx` (the half second), `xStopsNothing.test.tsx` and `runningJobs.test.ts`. *Why X stops
  nothing:* before it, X cancelled the job from anywhere in every tab but Main, which was a stray-press hazard (the
  maintainer's call, plan 107). The bar is part of the tabs box's column, not drawn over it (`jobLook.ts`), so Steam's
  scroll keeps the ring clear.

### 4.2 The Main tab: the chat above the question box

- **The Back line** ("Back to where you were", one stop, drawn only while a jump from the Search tab is live and the chat
  holds the jump's question). Down goes to "N earlier", or to the first question in a short chat. Up goes to the stop above
  the chat. Left and Right hold. A ends the jump and switches to Search. B is not claimed. Owner: `SearchBackLine.tsx`
  (drawn by `buildEarlierList.tsx`), `searchJumpStore.ts`. Pinned by `MainTabChatTranscript.searchJump.test.tsx` (every
  key and a bounded walk). The jump itself (the day opens, "Show N more" presses, the ring lands on the question row)
  is pinned by the same file and by `SearchTab.jump.test.tsx`.
- **"N earlier", the day lines, "Show N more"** (one line, then one line per day, then a day's first six questions, then
  "Show N more" when there are more). A or a tap opens and closes a line, B closes an open day, Left holds. Down from a
  line or a question goes to the next line or question, and **never lands on a question's Retry**. Up retraces. "Show N
  more" adds the next questions (six at most) and puts the ring on the first new one by transfer, and is `onActivate`
  alone. Closing a day starts it again at six. The line and the day rows do not claim B, because a handler's presence eats
  it (rule 14). Owner: `buildEarlierList.tsx`, `EarlierListLine.tsx`, `earlierTurnsByDay.ts`, `useEarlierTurnsPill.ts`.
  Pinned by `MainTabChatTranscript.earlierByDay.test.tsx` (the walks, the lines, the six-at-a-time press) and
  `MainTabChatTranscript.retryNotAStop.test.tsx`.
- **Game buttons and the by-game list** (a day with two or more games opens with a row of buttons: All, each game in the
  order first asked, No game, each with its count). Down from the day line reaches the lit button by transfer
  (`gameButtonNav`), Down from it the first question's text. Left and Right walk the buttons and hold at both ends. Up
  and Down leave from either band of a wrapped row. A lights a button and the ring stays on it, and B puts the ring on
  the day line first, then closes the day. Left or Right on the "N earlier" line flips the whole list between days and
  games and the ring stays on that line. A flip runs from `onMoveLeft` and `onMoveRight` only, because a twin on
  `onButtonDown` would flip it back (rule 12). The choice is remembered while the plugin runs and is not saved. Owner:
  `earlierTurnsByDay.ts`, `EarlierListLine.tsx`, `chatTranscriptNavHelpers.ts`, `useEarlierTurnsPill.ts`. Pinned by
  `MainTabChatTranscript.earlierByGame.test.tsx` (the buttons, the flip, bounded walks), `earlierTurnsByGame.test.ts` and
  `earlierListNav.test.ts`. The Left-to-the-menu count on the "N earlier" line is in `MainTabChatTranscript.chatListWalks.test.tsx`.
- **The question's text and Retry** (a Retry icon on the question's left, only on the newest question). **Left from the
  question reaches Retry and Right comes back. Up and Down never land on Retry,** with one known fault: the first Up out of
  a freshly drawn answer does (roadmap, 2026-12-22). Down from the text enters the answer, or
  the notes line or the Show reasoning line when the turn has one. Retry is greyed while an answer is on its way: Left
  holds twice then, and the third goes to Steam's menu. Owner: `buildTurnHeaderElement.tsx`. Pinned by
  `buildTurnHeaderElement.test.tsx`, `MainTabChatTranscript.leftWhileWriting.test.tsx`,
  `MainTabChatTranscript.retryNotAStop.test.tsx` and `MainTabChatTranscript.headerRingRestore.test.tsx` (the live row
  replaced: the ring goes to the same stop on the saved question, and only if nothing else holds it). *Why:* Retry rides on the question above the answer, so an Up or Down that tried it first looped.
  **Each of the two question stops (an older question's row, and the words beside Retry) draws its own white frame, and
  Steam's is off** (`noFocusRing`, `questionBubble.ts`). *Why:* Steam places its frame once, on a layer above the panel,
  and A folds the question above, so the row moves and the frame stayed where it had been, over the answer (plan 118,
  2026-12-27). Pinned by `MainTabChatTranscript.rowFrame.test.tsx`.
  **The same for any control a press moves while the highlight is on it:** the Install box's Starter models row and the
  buttons of the line about a setting (`AskSettingLine.frame.test.tsx`, `InstallAiBox.walk.test.tsx`).
  **A on the newest question while it is closed hands the ring to the words beside Retry, in the commit that opens it**
  (`landOnOpenedQuestion`, `openedQuestion.ts`, Steam's transfer). *Why:* opened, its row is no stop any more. Steam takes
  the row's tabindex away, the browser drops the page's focus from it at once, and Steam lets the ring go: no highlight
  anywhere, 2 of 2 (plan 118, 2026-12-27). Only a press on the row does this, never a jump or a new answer. Whichever
  question A opens then stands on screen with the start of its answer, up to half the readable part of the page
  (`placeOpenedQuestion`), and Steam's own scroll is off for that one landing. **A on the open question closes it and gives
  the ring back to its row the same way** (`handRingToClosedRow`), for the words go with Retry. *Why:* a plain `focus()`
  there left no highlight anywhere while the page had no focus, 3 of 3. The chat's last question, closed, keeps 18 px
  under it for its frame. Pinned by `MainTabChatTranscript.openNewest.test.tsx`.
- **The "Read N of your notes" line** (one stop, `notes-line`, between the question and the answer, drawn only when the
  saved turn says notes were read or were all off). A opens the notes sheet. Left and Right hold. Down goes to the Show
  reasoning line, else the answer's first section. Up goes to the question's text. Owner: `NotesReadLine.tsx`,
  `UserNotesSheet.tsx`. Pinned by `NotesReadLine.test.tsx` (the words, the sheet, the ring returning to the line after the
  popup rebuilds the tab, the Left count). While the answer is written the line already stands there and is no stop
  (`MainTabChatTranscript.linesAbove.test.tsx`). The sheet is a Steam popup: a note's switch and its Remove bin are one row,
  Right goes switch to bin, Left back, both ends hold, Up and Down go note to note, and the last note's Down is Close.
  When the notes cannot be read, the list's place holds a line, the real error and one stop, "Try again"
  (`UserNotesNotRead.tsx`): the ring starts on it, Down goes to Close and Up from Close comes back, Left and Right hold.
  It stays drawn while it asks again; a try that works draws the notes with the ring on the first. Pinned by
  `UserNotesSheet.failed.test.tsx`.
  Pinned by `UserNotesSheet.test.tsx`. *Why the ring returns to the line:* closing the popup rebuilds the tab, so the turn's
  key is written into `userNotesStore.ts` when the sheet opens (rule 20), and the claim ends at the person's next press.
- **The Show reasoning line and its open block** (one line, then a block that is a stop when open). Down from the open
  line lands on the block and Down from the block goes into the answer. Up from the block returns to the line. B closes
  the block and leaves the ring on the line. The block places itself once at each landing, its start under the header or its
  end on the dock. Steam's own scroll is switched off for the block (`placedByItself`). Owner: `buildReasoningFoldElement.tsx`. Pinned by `MainTabChatTranscript.reasoningBlockStop.test.tsx` and
  `reasoningBlock.lostFocus.test.tsx` (three scroll rules, the page's focus gone too). A block open when the answer
  finishes stays open, the line and the block the same elements, so a ring on either stays where it is
  (`MainTabChatTranscript.reasoningStaysOpen.test.tsx`).
- **The summed-up note** (one stop, `summary-note`, with its own nav node, drawn above the newest saved answer, after the
  question, the notes line and the reasoning line). Down goes to the answer's first section, Up goes to the line above
  (`focusSummaryRowAboveAnswer`, named, not Steam's guess: on the old layout Steam's own Up from the first section went to
  Retry). A opens Show details on the Session chip, and B is Steam's. Nothing under the answer leads back up to it.
  `focusIntoAnswerFromAbove` is the one way into an answer from above. Owner: `liveTurnFocusGraph.ts`,
  `buildTurnHeaderElement.tsx`. Pinned by `MainTabChatTranscript.summaryNote.test.tsx`. While the answer is written the
  same line already stands there and is no stop: Show details, which A opens, comes with the end
  (`MainTabChatTranscript.linesAbove.test.tsx`).
- **The summing-up line** (one stop, `sum-up-note`): the last stop of the chat, above the hint row and the suggestion
  buttons. Owner: `ChatSumUpEnd.tsx`.
- **The answer's sections** (one stop per section of the answer bubble. Underlined words and covers are stops inside a section). Down and Up walk the sections, Right on the last section goes to Copy. A section can go while it holds the ring, when the finish covers it together with the ones above: the ring then goes to the answer's last section (`handRingToLastStopWhenGone`, `shutLeftOpenBlocksRing.test.tsx`). **Down from the end of an answer never
  goes up.** It tries only stops drawn below the answer (the choices, the checklist, Helpful, the "What went wrong?"
  choices, the note card or "Suggest as a tip", Show details), and says no when there are none, so the walk goes on to the
  dock. It must not try Retry or Copy, because Retry sits on the question above the answer, so Down would loop Retry, the
  question, the answer, Retry for ever. Owner: `answerBubbleNavigation.ts`, `focusDownFromLiveAnswerBubble` in
  `liveTurnFocusGraph.ts`. Pinned by `MainTabChatTranscript.upWalk.test.tsx` (Up visits every row Down visits) and
  `MainTabChatTranscript.stoppedAnswer.test.tsx` (the Down from a stopped answer's end).
- **"Show the rest" and "Show less"** (one stop, `answer-fold`, at the foot of a finished answer that is taller than its
  room). Down from the answer's last section lands on it, and Down from it goes on as from that section. Up from anything
  under the answer lands on it, and Up from it goes to the last section. Right is Copy, and Copy's Left and Up come back.
  Left holds as at a section. A on "Show the rest" brings the rest and puts the ring on its first section, as Down would
  land there. A on "Show less" keeps the ring: it is the same element. A finger on it takes the ring out of the words that go,
  onto the button. A saved answer opens folded. One that has just been written folds a second after a press in bonsAI, never
  by itself, and never while the ring is in it or on Copy, or while a place in it is kept (`answerPartLeft.ts`). The
  question box's Up does not ask for the button: the suggestion chips are nearer. Owner: `src/features/answer/fold/`, with `takeAnswerFootButton` and `focusLastAnswerChunk` as the ways
  in. Pinned by `MainTabChatTranscript.answerFold.test.tsx` (every walk under three scroll rules, the page's focus gone
  too).
- **"Tell me more"** (the same one stop, `answer-fold`, at the foot of the newest Quick answer). Every way in and out is that
  of "Show the rest", and the two never show together: an answer long enough to fold has "Show the rest" alone. A asks the
  question once more, however often it is pressed, and the answer folds away with the button, so the ring goes to the
  question box by transfer (`unified-input`), as after the arrow beside the question. When the button goes away under the
  ring for another reason, the ring goes on as Down would. "Did it work?" is no neighbour: its pair stands above the
  question box. Owner: `tellMeMore.ts` and `FoldableAnswer.tsx`. Pinned by `MainTabChatTranscript.tellMeMore.test.tsx`
  (three scroll rules, the page's focus gone too).
- **Any button that asks, while the microphone still listens.** The recording ends and is read first, and the question goes
  out after that. The ring goes to the question box at the press, as always, and once more by transfer when the question
  really goes out, because the send takes the page's focus off whatever has it. Owner: `useVoiceAskWithReadAloud.ts`.
  Pinned by `buttonsWhileRecording.test.tsx` (the page's focus gone too).
- **An opened cover's "Spoiler — tap to hide" line.** The line is a stop where its section's box would be, both ways, when it
  is the first thing in its section with no underlined word or shut cover before it and no more than a screenful down
  (`hideLineAtHeadOf`, `answerBubbleHideLineUp.ts`). Otherwise the box is the stop. A on a shut cover puts the ring on the
  line, and A or B there shuts the cover. When other words take the opened cover's place while an answer is written, it
  shuts by itself, and the ring goes to the shut cover if it stood on this one (`openedCoverWords.ts`).
  B on a word is the word's own. The cover and the line each have a nav node of their
  own, so both are the same stops with the page's focus gone, and `coverRing.ts` carries the ring from one to the other.
  Pinned by `MainTabChatTranscript.wordsLostFocus.test.tsx`, `answerBubbleNavigation.openCovers.test.ts` and
  `MainTabChatTranscript.coveredEndingChoice.test.tsx`.
- **Up through words and shut covers in one section goes last to first and then out of the section.** With text under the last
  cover the section's box is the stop right after that cover, going Down, so going Up it comes before the cover and never
  after a word above it (`wordStepUp`, `shutCoverBelow`). A shut cover between two words is met before the upper word. Up from
  Helpful goes onto a word at once only when no shut cover lies under it. *Why:* from the box Up goes to the section's covers,
  all of them, so a word that led back to the box went round for ever, and the question, the chat's name and the tabs were out
  of reach (9 presses, 3 rounds, 2026-12-27, in 0.7.0 too). Pinned by `answerBubbleNavigation.wordsAndCovers.test.ts` (320
  walks) and `MainTabChatTranscript.wordsAndCovers.test.tsx`.
- **The ring on a word inside a section, or round the whole answer.** With the page's focus gone, Steam may keep the ring
  on a section's first underlined word, and Down and Up then scroll on past it and never bring the panel back
  (`answerBubbleBoxLanding.ts`). Pinned by `answerBubbleNavigation.ringFollowsScroll.test.ts`. Steam also puts the ring round
  the whole answer when LB and RB leave the Main tab and come back, or when a redraw takes the section that held it. After
  LB and RB the ring is handed on to the section that was left, which stands where it stood (`leaveMainWithPlace`,
  `ringBackOnAnswer`, `answerBubbleReturn.ts`, pinned by `MainTabChatTranscript.readingPlace.test.tsx`). The page stands
  there from the first picture on, before the ring is back (`holdPlaceOnReturn.ts`), and an answer that ended meanwhile keeps
  its place under its new key (`renameAnswer`). Both pinned by `MainTabChatTranscript.backOnMain.test.tsx`. Otherwise the
  bubble is no stop, so one press leaves it. Down puts the ring on the uppermost section showing. Up puts it on the topmost
  section that is whole on screen, or with none whole, on the one showing the most (`stepIntoPartFromWhole`,
  `answerBubbleUpFromWhole.ts`). With the answer's top on screen, Up leaves the answer at once. Pinned by
  `answerBubbleNavigation.wholeAnswerUp.test.ts` and `MainTabChatTranscript.stoppedAnswer.test.tsx`.
- **The Copy icon** (its own stop and its own navigation container, in the answer bubble's lower-right corner, by Right
  from the last section). Left and Up go to the last section, Down goes to the first choice, else the checklist's step 1,
  else Helpful, else the first "What went wrong?" choice, else Show details. Every move between the answer and Copy is a
  transfer onto the slot's nav node, never a bare `focus()`. Copy is off the up-and-down walk on a checklist answer
  and is reached by Right, as everywhere else. Owner: `ReplyCopyButton.tsx`, `focusDownFromAnswerCorner` and
  `focusUpFromStrategyChecklist` in `liveTurnFocusGraph.ts`. Pinned by `MainTabChatTranscript.checklistAndDetails.test.tsx`
  (Down from Copy and Up from step 1) and `MainTabChatTranscript.ratingRowWalk.test.tsx` (Down from the corner icons to the
  first choice).
- **The choice buttons while another chat is being answered.** The finished chat on screen keeps them, greyed, since a
  press would ask the AI: A on one does nothing. Each is still a stop (rule 7), where it is when live, between the answer
  and the rating row. Owner: `strategyBranchesReady` in `MainTabChatTranscript.tsx`. Pinned by
  `MainTabChatTranscript.choicesWhileOtherChatAnswered.test.tsx` (three scroll rules, the page's focus present and gone).
- **A Strategy checklist** (one stop per step, under the answer's last section). Down from the last section goes to step 1,
  Up from step 1 goes to the last choice or the last section and never to Copy, Down from the last step is Steam's own onto
  the reply row. With no answer bubble at all (the AI wrote only a checklist), Down from the question, the notes line, the
  reasoning line or the summed-up row goes to step 1 (`focusIntoAnswerBody`), and Up from step 1 goes to the nearest line
  above, then the question's text, never Retry (`focusAboveMissingAnswer`). The list is drawn only for the running game and
  Strategy mode, and only on the newest answer. Pinned by `MainTabChatTranscript.checklistAndDetails.test.tsx`.
- **The row right under the answer** (one stop per button, first in the reply row, above "Was this helpful?". No stop and
  no room until something is offered there). Down from the answer's last section, the last choice,
  the checklist's last step or Copy lands on its first button (`under-answer`). Down from it goes to Helpful, else the "What
  went wrong?" choices, else the note card or "Suggest as a tip", else Show details, else what is under that. Up from any of
  those lands on it, and Up from it goes to the last step, the last choice or the last section. Left and Right step between
  its buttons by transfer, Right holds at the end, and Left holds twice and the third goes to Steam's menu. When the row goes
  away under the ring, the ring goes down. Owner: `UnderAnswerSlot.tsx`, `underAnswerRowIsAhead` in `liveTurnFocusGraph.ts`,
  `replyStopRegistry.ts`. Pinned by `UnderAnswerSlot.test.tsx` (every walk under three scroll rules, the page's focus
  present and gone).
- **"Change Text size to Large?"** (two stops, Change it and No, or Take me there and No, in the row right under the newest
  answer). It comes by itself up to three seconds after the answer, so the plugin moves no ring and no page for it. It waits
  until no finger is down and there was no button, key, touch or scrolling for half a second, and its buttons are deaf for
  their first half second. With the ring on a stop under it, that stop stays where it was on the screen
  (`arrivesInPeace.ts`). Down from the answer comes in on Change it, Right goes to No, Left back, by transfer; the rest is
  the row's own. A on Change it leaves the ring where it is: the button now reads Undo, and is deaf for half a second. A on
  No keeps the line half a second, deaf, then the ring goes to the question box, as after Undo. When the line goes under the
  ring for another reason (the next question, another chat, a card), the ring goes to the question box. After Take me there it is on the
  setting's row, and B comes back to the question box. The line gives way for good to "Still stuck" and its steps and to
  every card and line at the end of the chat. Owner: `useSettingOfferRow.tsx`, `AskSettingLine.tsx`, `UnderAnswerSlot.tsx`.
  Pinned by `useSettingOfferRow.test.tsx` (three scroll rules, the page's focus present and gone) and
  `arrivesInPeace.test.tsx`.
- **The rating row and its choices** (Helpful, Not really, then the "What went wrong?" choices when rated down, then the
  three "note was wrong" reasons when a note was used). Down from the thumbs goes to the choices, else the note card, else
  "Suggest as a tip", else Show details. Up from the first choice goes to the thumb above. After A on Helpful both thumbs
  give way to "Saved on this Deck" and the ring is handed on (`rateKeepingRing`), landing on "Suggest as a tip". Right
  from Not really goes nowhere. Owner: `buildReplyActionsElement.tsx`, `replyStopRegistry.ts`. Pinned by
  `MainTabChatTranscript.ratingRowWalk.test.tsx` and `MainTabChatTranscript.upWalk.test.tsx`.
- **The note card** (under the rating row, only while a note is on offer: Keep, Edit, Not now in one row, then the "For:
  game" line). Right walks the three and holds at the end, Left walks back and holds at Keep, Down from any lands on the
  "For" line, Up from it lands on Keep, Down from "For" leaves to "Suggest as a tip" or Show details, Up from any of the
  three leaves the card upward. A on "For" flips this game and every game. The card is the ring's first stop when it
  appears, once, unless the person is typing. Keep saves and hands the ring on, Not now removes the card and hands the
  ring on, and Edit opens a popup that rebuilds the tab, so the pending offer and the wish to return to Keep live in
  `userNotesStore.ts`. Owner: `NoteOfferCard.tsx`, `replyStopRegistry.ts` (`note-keep`, `note-for`). Pinned by
  `NoteOfferCard.test.tsx` and `UserNotes.walk.test.tsx` (rows walked under every Steam scroll rule).
- **"Suggest as a tip"** (one stop, `suggest-tip`, after the rating row, its choices and the note card, before Show
  details. It is drawn under a finished answer that has text). Down goes to Show details, Up goes to the "For" line when a card
  is on offer, else the choices, Helpful, the branch picker, the last section. Right holds, and Left holds twice and the
  third goes to Steam's menu. It stays after a rating, and it is greyed and skipped while a new question is asked.
  `suggest-tip` stands in for `note-keep` in the registry, so every Down that meant "the note card, else Show details"
  lands on it. Owner: `suggestTipRow.tsx`, `replyStopRegistry.ts`. Pinned by
  `buildReplyActionsElement.suggestTipWalk.test.tsx` and `buildReplyActionsElement.suggestTip.test.tsx`.
- **The Show details line, the chips grid and the Session chip** (a Show details or Hide details line, then the chips of the
  open answer, packed into rows that fit the column, then, on the newest answer only, the dashed Session chip last). Left
  and Right step through the chips in drawn order, row after row. Up and Down move to the row above or below, onto the
  chip nearest across. Up from the top row and Left from the first chip go to the Hide details line. Down from the bottom
  row goes past the panel. Down, Right or A on the Session chip enters its box, onto Sum up this chat, and Up from Sum up
  returns to the Session chip. Left on Sum up, on its card and on a question holds twice and the third goes to Steam's menu. Right on them holds (`sidesOfSessionStop`). The box lists the newest five questions and "Show all N". B from any chip or inside the
  Session box closes the whole panel and hands the ring back to the line. Owner: `ContextChipLadder.tsx`,
  `chipLadderGrid.ts`, `useChipGridOrder.ts`, `SessionContextStrip.tsx`, `buildDetailsPanelElement.tsx`. Pinned by
  `ContextChipLadder.gridWalk.test.tsx` (every walk, the open box above the dock), `ContextChipLadder.sessionWalk.test.tsx`
  (the Session chip last) and `SessionContextStrip.showAll.walk.test.tsx` (the list). *Why plain `focus()` is fine inside it:*
  every chip is a sibling in one container, and each chip's place is a CSS `order`, so no chip element moves and the one
  holding the ring keeps it. **Every move between the chips is a transfer when the page's focus is gone** (rule 21).
  *Why the chips scroll themselves:* a chip's box that ends behind the dock is brought clear by one smooth scroll of just
  enough (`chipLadderPlacement.ts`), never so far that the chip rises into Steam's 116-point top margin, because Steam would
  glide it back and the two would fight. A box too tall to show with its chip shows its end on the first Down (the ring
  stays on the chip) and the second Down moves on. The scroll code is tested by the three scroll rules, and The 116 points are `STEAM_TOP_MARGIN_PX` in `chipLadderPlacement.ts`.
- **The "From the notes" block** (see section 2). Pinned by `MainTabChatTranscript.kbNotesBlock.test.tsx`.
- **The microphone hint row** (Open Permissions, Dismiss; drawn only under the Kids lock). Right from Open Permissions lands on Dismiss, Left comes back,
  both hold at their ends. Dismiss hands the ring to the question box. Owner: `MainTabMicPermissionHintRow.tsx`. Pinned by
  `MainTabMicPermissionHintRow.test.tsx`. *Why each new row must be added to every neighbour's Up and Down
  chain, lowest first:* a row of two buttons that relied on `flow-children` alone was hopped over by the stops around it.
- **"May bonsAI use the microphone?"** (two stops, Allow and Not now, in the place below, before any other card). The
  microphone button brings it while the microphone is off. The ring is handed to Not now. Left goes to Allow, Right back,
  by transfer. Up, Down, Left on Allow and Right on Not now are the place's own. After Allow, Not now and B the ring is on
  the microphone button (`ask-mic`). While the card shows, A on that button brings the ring back to Not now. Owner:
  `AllowCard.tsx`, `useMicAllowCard.tsx`, `pressedAllow.ts`. Pinned by `useMicAllowCard.walk.test.tsx` (the page's focus
  present and gone) and `useMicAllowCard.test.tsx`.
- **"May bonsAI see your screenshots and game logs?"** (two stops, Allow and Not now, in the recent-screenshots list
  where the pictures would be, while screenshots are off). The paperclip's Attach recent screenshot opens the list; the
  ring is handed to Not now. Left goes to Allow, Right back. Up goes to the list's first button (Back), Down holds, and
  Left on Allow holds twice and the third goes to Steam's menu. After Not now the ring is on Back, after Allow on the
  first picture. B closes the list. Owner: `AllowCard.tsx`, `useScreenshotAllowCard.tsx`. Pinned by
  `useScreenshotAllowCard.test.tsx` (the page's focus present and gone).
- **"May bonsAI save files to the Desktop?"** (two stops, Allow and Not now, a Steam box of its own, opened by Save to
  Desktop note while saving is off). The ring is handed to Not now. Every other move holds. Allow opens the box that saves the answer; Not now and B
  close this one, and the ring goes back to the chat's name. Owner: `AllowCard.tsx`, `AllowSaveBox.tsx`. Pinned by
  `AllowSaveBox.test.tsx` (the page's focus present and gone).
- **Allow on every permission card is deaf at first** (`AllowCard.tsx`, the four cards above and below). A, a tap and a
  click do nothing until half a second after the ring reaches Not now, or, if Steam never says it did, half a second after
  the last try to hand it over (0.72 s). Not now acts at once. *Why:* Steam puts the ring on Allow first in a new box, and
  a second tap of the finger that brought a card up lands where Allow is.
- **A card that asks something comes whole above the dock** (the permission cards and "Which step goes wrong?", each
  registered by `useShownWholeRef`): its title, words, buttons and last line, in one move, when the ring arrives. A card taller
  than the room shows its start, and the ringed step is never left behind the dock (`useDockClearanceOnFocus.ts`).
  *Why:* lifting only the ringed button left the card's last line under the suggestion strip. Pinned by
  `cardClearOfDock.test.tsx`.
- **A pressed permission card stays half a second** (`pressedCard.ts`), so a quick second press does nothing. What the
  press asked for starts at once. Then the ring is handed to a named place: the question box (crash question), the
  microphone button, the screenshot list's buttons (then the newest picture after Allow); the save box closes. The card
  goes only once the ring has left it. *Why:* the ring mark comes a moment after a transfer, and a card removed under it
  set off the chat's own hand-over, which moved the ring to a suggestion.
- **A card at the end of the chat** (`ChatEndSlot.tsx`). One shows at a time: the microphone's card, else a question held back, else the line about a setting, else "Which step goes
  wrong?", else "Look up the folder of ...?", else a line of words (the folder look-up's wait, how the fight went, or the
  game's log), which is no stop. A
  card answers to one nav target (`chat-perm-hint-troubleshoot`, named after the hint that stood there), so Down from the chat's last stop and Up from
  the chips reach it with no new step in those chains. It enters on the button the card names (`entryNav`), else where Steam
  picks; from below on another one when the card names it (`entryNavFromBelow`, asked for by `chipRowExitUp` as
  `chat-end-card-from-below`). Up goes to the summed-up note, else the newest question's lowest stop, Down to the slot above the question box,
  else the box. Right holds, and Left holds twice and the third goes to Steam's menu. A card moves the ring between its own
  buttons by itself. When it goes away under the ring, the ring goes to the card in its place, else down. Pinned by
  `ChatEndSlot.test.tsx` (every walk under three scroll rules, the page's focus present and gone), and the chain by
  `permHintRowNav.test.ts` and `MainTabChatTranscript.navClaims.test.ts`.
- **"May bonsAI read this game's log and screenshots?"** (two stops, Allow and Not now, in the place above). When it comes,
  the plugin hands the ring to Not now, once, so an A pressed by habit allows nothing. Left goes to Allow, Right back, by
  transfer. Up, Down, Left on Allow and Right on Not now are the place's own (the entry above). B puts the question back
  into the question box. After A on either, and after B, the ring is on the question box. Owner: `AllowCard.tsx`
  (`entryNav` is Not now's node) and `useLogQuestionCard.tsx`. Pinned by `AllowCard.walk.test.tsx` (three scroll rules, the
  page's focus present and gone).
- **The line about a setting** ("Text size is now Large.", in the place above, after a short order typed into the question
  box). One stop, Undo. The plugin moves no ring when it comes: the press on Ask has put it on the question box, and Undo is
  on the way up from there, past the suggestions. The page comes down to the line. A on Undo puts the ring on the question
  box, which lets a second fast A pass by (rule 24), and only then does the button go: without it the line is words and no
  stop. With more than one button Left and Right move between them by transfer. Owner: `AskSettingLine.tsx` and
  `useStandingLine.tsx`. Pinned by `useSettingLineCard.walk.test.tsx` (three scroll rules, the page's focus present and
  gone, a slow Deck).
- **The card that shows the way to a setting** ("Answer language is on the Settings tab, under About.", in the place above,
  after "where is ..." and the like). Stops: Take me there, Leave it beside it only where the words asked to see more
  spoilers, and Ask the AI instead under them. When it comes, the plugin hands the ring to Leave it, else to Take me there,
  once. Leave it goes first because the other one leads to the very switch that opens every cover. Left and Right move
  between the two, Down from either goes to Ask the AI instead, and Up from there to Take me there, by transfer. Up from below
  comes in on Ask the AI instead. The rest are the place's own. After Leave it, Ask the AI instead and B the ring is on the
  question box. After Take me there it is on the setting's row, where A does nothing for half a second (rule 24), and B
  comes back to the question box. Owner: `SettingWayCard.tsx`, `useSettingWayCard.tsx` and `goToSetting.ts`. Pinned by
  `useSettingWayCard.test.tsx` (three scroll rules, the page's focus present and gone).
- **"Look up the folder of ...?"** (two stops, Look it up and Another game, in the place above, under an answer with the
  plugin's Proton folder line). When it comes, the plugin hands the ring to Another game, once, but only if the ring is on
  nothing or in the dock: somebody reading the answer is left there, and meets the card by Down, on Another game. Left goes
  to Look it up (deaf for half a second, the entry above), Right back, by transfer. Up, Down, Left on Look it up and Right
  on Another game are the place's own. A on either, and B, keep the card half a second and then put the ring on the question
  box. Owner: `AllowCard.tsx` (`entryNav` is Another game's node) and `useProtonFolderCard.tsx`. Pinned by
  `useProtonFolderCard.walk.test.tsx` (three scroll rules, the page's focus present and gone).
- **"Which step goes wrong?"** (one stop per step, then "Something else", in the same place). After "Still stuck" the
  plugin hands the ring to the first step. Down from above comes in on the first step too, Up from below on "Something
  else". Down and Up go step by step, by transfer. Up from the first, Down from the
  last, Left and Right are the place's own. A on a step puts the ring on the question box, and one question goes out
  however often it is pressed. B sends nothing: the pair is back above the question box, with the ring on "Still stuck",
  where the card came from (`entersOnRight`, for a second after the B). Owner:
  `WhichStepCard.tsx` and `useDidItWork.tsx`. Pinned by `useDidItWork.test.tsx` (three scroll rules, the page's focus
  present and gone).
- **"Ask anyway", "Open the AI tab" and "Ask again"** (one stop in the warning's own bubble, at its foot, with its own nav node
  `answer-row-button`. Only the newest answer carries it). Up from the question box takes it first, Down from the warning's
  last section lands on it, Up from it goes to the last section, Down from it goes past the answer by the same chain the last
  section uses and never back up, Right goes to Copy, Left follows the answer's dead-end rule (two hold, the third goes to
  Steam's menu). A on "Ask anyway" and on "Ask again" sends, then puts the ring on the question box (`unified-input`), as A on
  a choice button does. The plugin never moves the ring onto "Ask anyway" by itself (rule 23). Owner: `AnswerFootButton` in
  `ChatTranscriptHintRows.tsx`, `buildAnswerBubbleElement.tsx`. Pinned by
  `MainTabChatTranscript.askAnyway.test.tsx` and `MainTabChatTranscript.noAnswer.test.tsx`. "Ask again" stands under an
  answer that never came, the real error above it is no stop.
- **The dock's slot above the question box** (one stop, `DetailsSlot.tsx`: the suggestion chips, or a copy of the Show
  details line while an answer is read with its own line out of sight). The walk remembers which face it met (the line or
  the chips) for as long as the ring is in the newest answer or the dock, so Up from the box lands on the line, Up again
  on the answer's own line, and Down from there lands on the slot's line, then the box. The ring is never left on the face
  that is hidden: it goes to the one shown. That is also the way back to Main after a round of the tabs, where Steam lands
  the ring on the hidden chip behind the line and the browser would drop it 50 ms later. Pinned by
  `DetailsSlot.deck.test.tsx`. **With the page in the middle of an answer** (a finger or a stick moved it there: Down
  alone always ends at the answer's end) Up from the slot, either face, goes to the words just above: the lowest section
  that is whole on screen or fills half of it, brought to the middle, a taller one with its start at the top
  (`takeWordsBeingRead`, `answerReadingPlace.ts`). That comes before a note at the chat's end, which is off the screen then
  and is met going Down, or by Up once the chat's end is on screen. With only the question on screen, to the question. Pinned by
  `MainTabChatTranscript.readingPlace.test.tsx`.
- **The row with the suggestions off** (no stop of its own). An empty chat has no row; from the first question on it is a
  blank strip that only the Show details copy above fills. While it is blank, Up from the question box goes where Up from
  a chip goes (`chipRowExitUp`), and Down from the answer goes to the box (`takeChipSlotFocus`, whose last step is the
  box). A copy that gives way under the ring hands it to the box. The help chip and the screenshot offer are stops as
  ever. Owner: `MainTabPresetRow.tsx`, `DetailsSlot.tsx`. Pinned by `MainTabPresetRow.countWalk.test.tsx` (two, one and
  none, with the page's focus and without).
- **"I beat ..." and "Still stuck" in place of the suggestions** (two stops side by side, whatever the suggestion count). The same
  moves as two suggestion chips, but each button stands in a `Focusable` with its own nav node, so Left and Right between
  them are transfers. Up from the box lands on the left one. A pair waits to come until the ring has left
  the row. When it goes from under the ring (its own press, a new answer), the ring is handed on to what the slot then
  holds, or to the box, unless something has taken it already. The Show details copy does not take the pair's place: Down
  from the answer's own line lands on the pair, and Up from the pair goes back to that line. Owner:
  `SuggestionPairChips.tsx`, and `useDidItWork.tsx` for when they show. Pinned by `MainTabPresetRow.countWalk.test.tsx` and
  `MainTabPresetRow.count.test.tsx`.
- **The suggestion chips** (a row of chips, one stop each). Left and Right walk the chips and hold at the ends, Up leaves
  upward (`chipRowExitUp`) and Down lands on the question box. Left on the first chip: two hold, the third goes to Steam's
  menu. Owner: `MainTabPresetRow.tsx`, `presetRowNav.ts`. Pinned by `presetRow.lostFocus.test.tsx` (the walk with the page's
  focus present and gone, the Left count) and `presetRowFocusNav.upFromChips.test.tsx` (Up from a chip).
- **The help chip** (a chip of its own, in its own container, alone in the row on a new chat before the quick start is read).
  Up from the question box lands on it by transfer (`takeNavFocus("preset-carousel")`, the same id the chips register), Down
  from it is the question box, Up is the chips' exit Up, Left and Right are held. Down from the chat's name on an empty chat
  goes straight to the question box and skips it. Pinned by `MainTabEmptyChatHelpChip.test.tsx`.
- **The AI's own suggestion chip** (a stop below the suggestion chips, after an answer from the Pyro persona). Up from the
  box lands on it first (`takeInjectChipFocus`), Up from it goes to the Show details line or the chips, Down from it is the
  box, Left and Right are held. Pinned by `MainTabInjectChipFocus.test.tsx` (the walk box, AI chip, chips, and back, with the
  help chip too).
- **The screenshot offer** (one full-width chip in the chips' place for two minutes after a screenshot is saved, only with
  "Read game & screenshot context" on). Up from the question box tries, in order: a refusal's button, the AI's own chip, the
  help chip, the offer, the slot's Show details line, the chips. Up from the offer leaves the way the chips do, Down goes to
  the AI's chip else the box, Right holds, and Left is a dead end (two hold, the third goes to Steam's menu). A attaches the
  picture and hands the ring to the question box before the chip goes. **Nothing in the row changes under the ring by
  itself**, with one exception: the reopening right after bonsAI's own capture, the only place the plugin moves the ring
  onto a chip by itself, once, only from nothing or from bonsAI's own controls (`ownCaptureReopening.ts`). Owner:
  `FreshScreenshotChip.tsx`, `freshShotChipNav.ts`, `useFreshScreenshotOffer.ts`. Pinned by `FreshScreenshotChip.test.tsx`,
  `FreshScreenshotChip.ownCapture.test.tsx` and `freshShotChipNav.test.ts`.
- **The first-time setup's card on Main** (one stop, its button: Stop while the run goes, Start again after a Stop or a problem, none once the AI is ready. Its nav node is `first-run-setup-card`). Up from the suggestion chips lands on it (`chipRowExitUp`
  asks for it before the chat's own stops), Up from it goes above the chat (`takeAboveTheChat`), Down goes to the chips (the
  question box if they are not there), Left and Right hold. When the button goes under the ring, the ring goes to the question
  box. Owner: `FirstRunSetupCard.tsx`. Pinned by `FirstRunSetupCard.test.tsx`.

### 4.3 The question box and its strip

- **The question box and the strip** (the box, then the paperclip, mode button, mic or Stop, X only while the box has words,
  and the small Ask. The game tag is a label, not a stop, until the game has an achievement missing: next entry). Down from the box lands on Ask, or on Stop while an answer is
  being written (Ask rests then), both by transfer: every hop onto the mic or Stop is one, page focused or not (`ask-mic`). Up from the mode button, the mic or Stop, the X and Ask lands on the box by transfer. Up from the paperclip goes to the character picture when it shows, by transfer (`ask-character`, with Down from the picture back; `MainTabUnifiedAskBar.character.test.tsx`, page focused or not), else it is Steam's own step onto the box (the test pins the case with no character). Right walks
  paperclip, mode, mic or Stop, X, Ask and holds on Ask, and Left walks back and holds on the paperclip, the third Left in a
  row going to Steam's menu. While an answer is written Ask and the paperclip rest, so the walk ends on Stop or on the X, and
  its left end is the mode button. Down from the strip is left to Steam, with the download bar's Cancel the one exception
  (section 4.1). With a screenshot attached, its row sits between the strip and the bar and is a stop (`ask-attachment-row`).
  The box's A opens Steam's keyboard, except in the half second of rule 24 (`questionBoxFastPress.test.tsx`).
  A or a tap on Ask asks, Steam's keyboard closes if it was up, and the ring goes to the box. Enter in the box sends through the same hand-off. Owner:
  `MainTabUnifiedAskBar.tsx`, `AskStripSendButtons.tsx`, `AskStripGameTag.tsx`, `useMainTabAskBarFocus.ts`. Pinned by
  `MainTab.askStrip.deck.test.tsx` (the strip, its ends, the walks with and without an answer being written),
  `MainTabUnifiedAskBar.boxDown.test.tsx`, `MainTabUnifiedAskBar.askUp.test.tsx`,
  `MainTabUnifiedAskBar.leftHoldsStill.test.tsx` and `MainTabUnifiedAskBar.jobBar.test.tsx` (the attachment row). *Why:*
  Left and Right sit on each button, Up sits on the strip's right-hand group (`bonsai-unified-input-actions-right`), because a
  Decky Button does not forward Up or Down (rule 3). Down from the box is the box's own handler, and the hops between the
  strip's buttons are a plain `focus()` through each button's own ref inside one row. **A container's last stop that claims
  Down dead-ends there** (rule 5), which is why Down from the strip is not claimed.
- **The game's name in the strip, while it is a button** (one stop between the paperclip and the mode button, only while the
  running game has an achievement missing, else plain words and no stop). Right from the paperclip and Left from the mode
  button land on it, its own Left goes to the paperclip and its Right to the mode button, all by transfer (`ask-game`). Up
  goes to the question box. All its moves sit on the button's wrapper (rule 3). Down is the
  strip's: the download bar's Cancel while that shows, else Steam's own. A or a tap opens the list. While an answer is
  written it rests, greyed, like the paperclip: no route of the plugin lands on it, and after the mode button's two held
  Lefts Steam's own steps cross the name and the paperclip before its menu. When it stops being a button under the ring,
  the ring goes to the question box. Owner: `AskStripGameTag.tsx`, `focusGameNameOr` in `useMainTabAskBarFocus.ts`. Pinned
  by `MainTabUnifiedAskBar.gameButton.test.tsx` (the page's focus present and gone, Steam's scroll three ways).
- **The mode menu** (rows: Auto, Quick). Opens upward with the ring on the row that is
  chosen now, asked for only once the menu is placed. Up and Down walk the rows, Down on the last holds, Up from the first,
  B, or A on a row closes the menu and hands the ring back to the mode button, and Left and Right do nothing. Each row is a
  `Focusable` with its own nav node, so every hop is Steam's transfer (rules 3 and 21). Pinned by
  `askBarMenus.ring.test.tsx` (the page's focus present and gone, the menu's height known late).
- **The paperclip's menu** opens upward with the ring on its first row that can be used. Up from the first row or B closes
  it and hands the ring back to the paperclip, Down on the last row holds, Left and Right do nothing. A greyed
  row stays a stop. Its rows are built as the mode menu's, on the shared `useMenuUnderButton.ts`. Pinned by
  `askBarMenus.ring.test.tsx` (the same walk, the page's focus present and gone) and `MainTabAttachMenuPopover.test.tsx`
  (standing wholly above the paperclip, its keys, and the row it asks for: the first that can be used, or the first when both are greyed).

### 4.4 The other tabs

- **The Search tab** (rows: the game buttons, the find box, the word buttons in two rows of four, then, with a word of two
  letters or more in the box, "N matches" and Clear and the match rows, else your notes). Every stop carries all four
  moves and claims its press (`searchNav.ts` is the rule, `useSearchNav.ts` keeps the stops). Left and Right hold at both
  ends of a row. Up and Down go to the row above or below, onto the stop nearest across, and the find box spans its row, so
  Up from it lands on the picked game (All when none) and Down on the first word. Down from the last row holds, or goes to
  the download bar's Cancel while the bar shows. Up from the top row goes to the tab bar. A on a word puts the word in the box
  and the ring on the first match, A on Clear puts the ring on the find box, A on a chat match opens that chat, on a note its
  switch, on a setting opens it in Steam, on a game note its sheet. B anywhere goes back to the tab the person came from.
  Every hop is a transfer (`takeHolderFocus`), and a plain `focus()` is only the fallback.
  **A on a bonsAI setting** ends on the setting's own control: every row in `bonsaiSettingsIndex.ts` hands Steam a node
  (`bonsaiSettingRowNav.ts`, the control's `navRef`; a switch or a Decky Button does it through a `Focusable` around it),
  except "Permissions" and "About", which name no control and end on their section's line. A row added to the index without
  a node fails `SearchTab.bonsaiRows.test.tsx`. A section finder that asks for "the first stop" must take the innermost one,
  or it finds that wrapper instead of the switch. Owner: `SearchTab.tsx`,
  `searchNav.ts`, `useSearchNav.ts`, `SearchStop.tsx`, `searchTabStore.ts`, `searchJumpStore.ts`. Pinned by
  `SearchTab.walk.test.tsx` (the real tab walked Down and Up under three scroll rules, every stop carrying and claiming all
  four moves, the Deck's own walk of build 649daecc), `SearchTab.typing.test.tsx` (every control on screen reached Down
  and Up with a word in the box, and typing, another word button or late game notes never leave the ring nowhere) and
  `searchNav.test.ts`. **Not pinned, and a known hazard:** Steam's keyboard on the typed path. A on a plain Steam text field opens Steam's keyboard, and after it closes the field can leave the D-pad dead until
  the panel is closed and reopened (deck-driver rule 1). The word buttons are the first path for that reason, and the
  question box's two-layer field (an invisible native field under a drawn copy) was not reused.
- **"Try again" on the Search tab** (one stop, drawn only when the chats, the notes or the knowledge base could not be
  read): one step below Clear when a word is in the box, else one step below the word buttons (the find box when there are
  none) and above the notes. Left and Right hold. It is a row of the Search tab's graph above (`useSearchNav.ts`). The line
  and the real error over it are not stops, and the ring stays where it is when they come. A presses it: the button goes
  away while it asks, so the ring first moves by transfer to Clear (before a word: the first word, else the picked game).
  When the answer arrives it goes to the first result (before a word: the first note, else the first word), or back to Try
  again if it failed again; a press made meanwhile, another word or another game leaves it where the person put it. The
  same happens when Quick Access comes back to a failed read with the ring on the button. Owner: `SearchFailed.tsx`,
  `SearchTab.tsx` (`tryAgain`). Pinned by `SearchTab.failed.test.tsx`, `SearchTab.failedWalk.test.tsx` (walked Down and Up
  under three scroll rules) and `SearchTab.failedLostFocus.test.tsx` (the panel's page without the browser's focus).
- **The list of missing achievements** (in the Search tab, in place of its own rows, while open: one stop per achievement,
  then, when some are hidden, the "N hidden ones" line and, once opened, one covered row each). The game's name in the
  strip opens it. The ring goes to the first row. One stop to a row, so Up and Down go row by row, Left and Right hold, Up
  from the first row goes to the tab bar and Down from the last holds, or goes to the download bar's Cancel while it shows. A
  on the hidden line opens or closes it. A on a covered row uncovers that one on the same control, so the ring stays. A
  on an open or uncovered row closes the list, shows Main with the ring on the question box (tried for a second) and asks
  how to get that one. B
  closes the list, shows Main and puts the ring on the game's name (`ask-game`, tried for a second, then the question box).
  LB and RB change tabs, and any other tab showing closes the list. Owner: `AchievementsView.tsx`, `achievementsStore.ts`,
  the stops in `useSearchNav.ts`. Pinned by `AchievementsView.walk.test.tsx` (63 entries down and back under three scroll
  rules, and with the page's focus gone) and `AchievementsView.test.tsx`. **Not pinned:** Steam's own move of the ring
  after B switches to Main; the Deck row is the check.
- **A folded tab** (the Ollama, Settings and Developer tabs: one line per section, the rows of an open section, the floating
  Open all button). A on a line opens or closes its section, and several can be open. Down on a line goes into the open
  section's first control, else to the next line. Up goes to the previous section's last control when it is open, else to its
  line. The first line's Up goes to the tab bar. The last line's Down, and the last control's Down, go to the floating Open
  all button, and Up from the button comes back. Right from any line puts the ring on the button. On the button, A opens or
  closes every section and the ring stays on it, Up, Left and B put the ring back on the line it came from. Right
  holds. Down holds too, or goes to the download bar's Cancel while a download shows. LB and RB work with the ring on the button, because the dock is outside Steam's Tabs. **Each tab's first visit, and
  every return after a tab switch, has its first section open and the rest shut**, and the open set survives a popup
  closing but not a tab switch (`closeAllFoldedSections`, called from the shell's `selectTab` for the bar or Y, and from `onTabsShowTab` for Steam's LB and RB). Owner: `FoldedSection.tsx`,
  `FoldAllButton.tsx`, `TabHelpStrip.tsx`, `foldedTabsStore.ts`, `src/features/folded-tabs/`. Pinned by
  `FoldedSection.test.tsx`, `FoldAllButton.test.tsx` and the three tab walks below. *Why one column:* every line, every
  control of an open section and the next line are children of one `Focusable` with `flow-children="vertical"`
  (`FoldedColumn`), so a press no handler claims still goes to the next thing below (rule 2). *Why the strip and the
  button sit beside the scroll pane:* a focusable button at the very bottom of the pane lies outside Steam's band (116 points
  at the top, 80 at the bottom) and Steam would scroll the pane to bring it in. The strip shows the ringed row's longer
  words from its `data-bonsai-help` and `data-bonsai-help-label`.
- **The AI tab** (its id is `ollama`; three sections: AI and models, Knowledge base, Waiting and memory). AI and models
  enters at "Run AI on this Deck" and is entered from below at its last control: with the AI on this Deck the connection line,
  with the AI on a PC the AI models button. Knowledge base enters at its switch and its Cancel, Download or Remove.
  Waiting and memory enters at Custom
  timeouts, and its last control is the Keep models loaded knob, then, with the AI on this Deck, the memory bar, then Open all.
  Right and Left between the two wait limit knobs are Steam's transfer onto the other knob's own node (`focusThumb`,
  `SettingsTabConnectionTimeoutSlider.tsx`). *Why:* a plain `focus()` claimed the press and left the ring while the page had
  no focus. Pinned by `DeckFocusSlider.lostFocus.test.tsx`.
  The chain is `chain` in `useOllamaTabFocus.ts`. Owner: `OllamaTab.tsx`, `ollamaTabFolds.ts`,
  `OllamaWhereAiRunsSection.tsx`, `OllamaMemoryBar.tsx`. Pinned by `OllamaTab.foldedWalk.test.tsx` (the three lines, every
  section open, three scroll rules, Open all, the lowered notes row), `OllamaTab.modelsInFirstSection.test.tsx`
  (AI models inside the first section, both AI places), `OllamaTab.memoryBarWalk.test.tsx` (knob, bar, Open all, and back, the bar being one stop loaded or not) and `OllamaWhereAiRunsSection.walk.test.tsx` (AI and models with and without a run).
- **Inside AI and models** (the two switches, Update AI & models, the job card, the AI models button, the connection line). Each
  switch's Up and Down sit on a `Focusable` around it (rule 3), and every move onto a switch, Update, AI models or the card's
  Cancel is a transfer onto that row's node. Update opens a box first ("Update the AI?", the starter models question, or
  "Turn on internet downloads?"), and the box's yes puts the ring on the card's Cancel (`useHandRingOnGone`). A on Cancel in
  the first half second does nothing. When the run ends, a ring on Cancel goes to Update. The connection line is Test connection
  and its result in one, a stop in every state, so the chain through it never changes (before, Test connection was greyed during
  a run, so Down skipped it and Up from the next line landed on it). **AI models** (`OllamaModelsButton.tsx`) is the one way
  into the AI models box, return-focus id `ollama-models-hub`, which lives in a registry module so it outlives the tab
  being rebuilt. Steam draws its mark a moment after a transfer returns, so with the page's focus gone the button takes
  Steam's yes for an answer and does not read the ring at once. With the AI on a PC, `OllamaTab.modelsLostFocus.test.tsx`
  walks from the saved PCs to the next line and back, focus there and gone. Pinned by `OllamaWhereAiRunsSection.walk.test.tsx`, `OllamaWhereAiRunsSection.jobCard.test.tsx` (the ring
  on Cancel at the press, the half second, the ring on Update at the end) and
  `OllamaWhereAiRunsSection.updateBoxRebuild.test.tsx` (yes on "Update the AI?" with the tab rebuilt behind the box ends on
  Cancel; under the parental lock no box opens, a message says why, and the ring stays on Update). The shell hands the ring
  back to whichever owns `ollama-local-setup`. **Not pinned:** whether Steam's real ring follows as the box closes.
- **The knowledge base's download card** (while it downloads, one job card stands in for the Download or Update and Remove
  row, with its Cancel top right). Down from the switch lands on Cancel by transfer and Up from the next section lands on
  it, Down from it is Steam's own, Right holds, Left is Steam's own (out to its menu on the first press). A on Update puts
  the ring on Cancel on the same press, and when the download ends a ring on Cancel goes to Update. Owner:
  `KnowledgeBaseSection.tsx`, `knowledgeLibraryJob.ts`. Pinned by `KnowledgeBaseSection.cardRing.test.tsx` and
  `OllamaTab.kbJobWalk.test.tsx`.
- **The "Lowered notes: N" row** (a Clear button under the knowledge base's Update and Remove row, drawn only while the
  count is above 0). It has no move handlers, so Down is Steam's column flow (switch, Update, Clear, then the next line), and
  Up from the Waiting and memory line lands on Clear first. Remove is reached by Right from Update, never by Down. Clear opens a
  two-button box, and its Clear sends the ring to Remove (Download when the library is gone). Pinned by
  `OllamaTab.foldedWalk.test.tsx` (Update, Clear, Waiting and memory).
- **The Settings tab** (eight sections: Chat, Spoilers, Characters, Screenshots, Voice input, Permissions, Reset and
  developer, About). Chat is three rows: Text size, Suggestion chips, the "Remember what I typed" switch. About has an
  entry of its own (below).
  **The accent menu** (Characters, "Accent intensity") opens upward with the ring on the choice that is set. Up and Down walk
  the four, Down on the last holds, Up from the first, B or a pick closes it and hands the ring back to the accent control,
  and Down from that control goes into the menu while it is open. Built on `useMenuUnderButton.ts`, as the question box's
  menus are. The page turns only as far as the lit choice needs (`nudgeTabBodyTo`). Pinned by `accentMenu.ring.test.tsx` (the page's focus present and gone, three scroll rules).
  **Permissions** is four switches, each with its own node (`bonsaiSettingRowNav`, by the ids in `permissionDeepLink.ts`), greyed
  but still stops under the Kids lock, whose banner is not one. Down from the last goes to the next line even while a
  download's bar shows: the bar is reached from the tab's end, or the sections below would be out of reach. Owner:
  `sections/PermissionsSection.tsx`. Pinned by `sections/PermissionsSection.test.tsx`. Every "turn this on" link ends on its
  switch there, and B goes back to the link (`permissionLinks.ts` holds the table of links, `bonsaiSettingJump.ts` makes the
  jump). Pinned by `permissionLinks.test.tsx`,
  every link with the page's focus present and lost. One stop for a row of buttons side by side (Screenshot
  quality, Text size, Suggestion chips, the two speech models, the two Clear buttons), and Left and Right walk them. Up from a section's first
  control goes to its line (`takeFoldLine`), and Down from its last goes to the next line (`foldLineBelow`), both handed in by
  the tab. On a switch these ride on the wrapper, and on a row of buttons and the install button on a `Focusable` around
  them. Between two rows of one section nothing is written, and `FoldedColumn` walks them. The Text size row and the
  spoiler tier row are the worked examples in section 2. The Screenshots section's second stop is the "Offer to
  ask about new screenshots" switch, under the buttons: Down from the buttons is Steam's own step, and its Down goes to Voice
  input's line. While "Screenshots and game logs" is off it is greyed but still a stop, and A opens the permissions on
  that row. Install and Reinstall voice engine ask the download notice first, the character picker button remembers itself
  (`character-picker-settings`) before it opens its popup, and Clear cache and Clear all data remember themselves and open
  Steam confirm boxes. In that box the acting button swallows A, OK, Enter and a tap for the first half second
  (`useConfirmGap.ts`). Owner: `SettingsTab.tsx`, `settingsTabFolds.ts`, `useSettingsTabFocus.ts`. Pinned by
  `SettingsTab.foldedWalk.test.tsx` (closed and open, three scroll rules, two panes, the character and microphone cases),
  `SettingsTab.folded.test.tsx`, `SettingsTabScreenshotNoticeRow.test.tsx` and `SettingsTab.voiceJobWalk.test.tsx`.
- **The suggestion chips row** (Settings, Chat: Two, One or Off, one stop for the row of three buttons). No move is
  written on it: Up to Text size, Down to "Remember what I typed", Left and Right are Steam's own, and the Search tab's way
  onto it is the row's node `suggestion-chips`. Owner: `SettingsTabSuggestionChipsRow.tsx`. Pinned by
  `SettingsTabSuggestionChipsRow.test.tsx`, `SettingsTab.foldedWalk.test.tsx` (Steam's scroll rules) and
  `SettingsTab.lostFocus.test.tsx` (the page's focus gone).
- **The voice install's card** (while the voice engine installs, one job card stands in for "Install voice engine" or
  "Reinstall voice engine", with its Cancel at the top right). The same shape as the library's card: A on Install puts the ring
  on Cancel, when the install ends a ring on Cancel goes back to Install, Down and Up out of it go to the next line and Steam's
  own, Right holds, Left goes to Steam's menu on the first press. A box before the install ("Turn on internet downloads?")
  rebuilds the tab on close, and the install button says "it was me" only while a box really opens
  (`rememberReturnWhileBoxOpens`, id `voice-install`). Owner: `VoiceInputSettingsSection.tsx`, `voiceInstallJob.ts`.
  Pinned by `VoiceInputSettingsSection.jobCard.test.tsx`, `VoiceInputSettingsSection.boxReturn.test.tsx` and
  `SettingsTab.voiceJobWalk.test.tsx`.
- **The Developer tab** (five sections: Answer tuning, Knowledge base, drawn only when a seed install was passed in,
  Diagnostics, Navigation, Logging & exports). Answer tuning is three button rows (Answer style, Length, Thinking), each one
  stop from above and below; Left and Right walk a row's own buttons by Steam's step. A level of thinking picked before
  this Deck's yes opens the thinking notice, and on closing it the highlight goes back by transfer to the level that is now
  set, not to the row's first button: each Thinking level has a holder of its own for this
  (`developer-tune-thinking`, pinned by `developerRowsTuning.thinkingNotice.test.tsx`). Stops: the section lines, the floating button, and inside an open section every switch,
  button, option strip's first button, each captured error, and the Frozen test chips line (a read-only stop). Only the
  section lines and the two edges of each open section are hand-written: the first stop gets `onMoveUp` to its own line
  (`takeFoldLine`) and the last gets `onMoveDown` to the next line (`foldLineBelow`), whatever those stops are that day.
  Between two stops of one section Steam steps along the tab's one column. Entering a section is a plain hop between controls
  of the one tab body (`focusInTabBody`), landing on the leaf control, not on the `Focusable` that wraps a button strip. The
  strip's words ride on each row, and "Tab to open on" and "App activity logging" re-read their line on a pick while the
  ring stays on the row. Clear frozen test chips goes away on its own press, and the ring goes to the Frozen test chips
  line by transfer. Clear (n) for the captured errors does the same, onto the Steam Input jump above it
  (`DeveloperTab.clearPinnedRing.test.tsx`). Owner: `DeveloperTab.tsx`, `developerTabFolds.ts`, `developerRows.tsx`, `useDeveloperTabFocus.ts`.
  Pinned by `DeveloperTab.foldedWalk.test.tsx` and `DeveloperTab.folded.test.tsx`.
- **About, the last section of Settings** (five stops, in order: the Answer language list, GitHub, Built on Ollama!, Bugs
  and requests, the QR code. The two lines of text have no ring). Search's jump lands on the list by its node
  `answer-language`. Down from the
  list is `takeNavFocus("about-links")`, a transfer onto the links block's first stop, GitHub. **Steam's own step from
  the list would pick the QR code, which is straight below.** Inside the links block Steam walks by each container's flow:
  the block is a row (a vertical column of the three buttons, then the QR's wrapper). Right from a button remembers its
  height and transfers onto the QR, and Left from the QR transfers back onto that button. Down from the last button and from
  the QR goes to the floating button, and Up from it comes back to the last button, not the QR code, by the node
  `ABOUT_LAST_STOP` on that button's wrapper, so also with the page's focus gone. Up from
  GitHub is left to Steam, which passes out of the column to the list. The remembered height lives in a module store
  (`rememberAboutLinkButton`), because closing a Decky popup rebuilds the tab. The moves sit on a `Focusable` around each
  `Button` (rule 3). The list's hint is drawn under the row while it holds the ring (`onGamepadFocus` and `onFocus`)
  and nothing is remembered. A on the list opens Steam's own list over the whole screen. When it closes, by a pick or by
  B, Steam leaves the ring on the Settings tab, so the row takes it back by transfer once the page shows again
  (`languageRowReturn.ts`), unless a press comes first. A on a link opens it, and A on the QR opens the support page. Owner: `sections/AboutSection.tsx`,
  `AboutLinks.tsx`, `ReplyLanguagePicker.tsx`. Pinned by `SettingsTab.aboutSection.walk.test.tsx`,
  `SettingsTab.aboutSection.lostFocus.test.tsx` (also the ring after Steam's list) and `AboutLinks.test.tsx`.
- **Page turns on the plain tabs are drawn.** On Search, the AI tab, Settings and Developer, a D-pad
  press that turns the page is drawn as a short hop and then a 180 ms slide (`tabTurnMotion.ts`, called by
  `useTabBodyFocusScroll.ts`). The page's real place never changes: `scrollTop` is written once, at the same press and to
  the same place, and the slide is only a transform on the tab body. So code that measures a control just after a press
  must read it after `settle()`, and a Deck driver waits a second after a press before it reads a box. Nothing is drawn
  while a row is held in place, while a game runs in the plugin's lighter mode, or with Steam's Reduce Motion on. Pinned by
  `tabTurnMotion.test.ts` and the last block of `TabBodyFocusRoot.walk.test.tsx`.

### 4.5 The boxes

- **The first-time setup popup** (two screens in Steam's `ModalRoot`). First screen, seven stops: the three tick rows that can
  be unticked (note-search model, speech models, voice engine), the Internet downloads switch, and the three foot buttons
  (OK install on this Deck, Use the AI on my PC, Not now). The two locked rows (AI engine, Answer model) are text. The ring
  starts on the safe button, two frames after the screen is drawn: Not now on the first screen, Back on the PC screen. Up
  and Down walk the column and Up from the top row holds still, Up from any foot button lands on the switch, Down from the
  switch lands on OK once Internet downloads are on and on Not now before. That way an A pressed by habit after the Down
  never starts a download the person has not allowed. Down from the foot holds. Left and Right walk the foot and hold at
  both ends, and on a tick row and the switch they hold. A on grey OK moves the ring to the switch and does nothing else. B
  is Not now, or Back on the PC screen. PC screen: Down from the address row lands on Back, never on Test connection, Up from
  the foot lands on the field, Right from the field reaches Find LAN and holds there. Every stop is a `Focusable` with its own
  nav node and all four move handlers, and every hop is a transfer, because a row, a text field and a button are containers of
  their own for Steam. It reuses the Search tab's mechanism (`useSearchNav.ts`, `searchNav.ts`, through
  `useFirstRunPopupNav.ts`). Owner: `FirstRunWhereAiRunsModal.tsx`, `FirstRunPcScreen.tsx`. Pinned by
  `FirstRunWhereAiRunsModal.walk.test.tsx` (both screens), `FirstRunWhereAiRunsModal.test.tsx` and
  `FirstRunWhereAiRunsModal.fit.test.tsx` (the heights against the Deck's popup room, so Steam never scrolls it).
- **The two-button confirm box** (see section 2). Pinned by `TwoButtonConfirmModal.test.tsx`.
- **The AI models box** (opened by the AI models button on the AI tab, in `OllamaModelsHubModal.tsx` and
  `PullModelsModal.tsx`). Stops, top to bottom: Advanced in the title's line, then the strip (the "Fits this Deck" and "Open
  source only" switches, the folded words button, and while it is open each word, "N more words", "Type a name", "Install the
  starter set" while the starter model is missing, each Suggested chip), then the try-order row (Text, Pictures, Reset order, or
  with no AI model on this Deck yet one stop, "Install the starter set"), then the list's rows (a star or tick per row, then
  Try, Move up, Move down, X), then Done and Cancel. The strip's moves are its own plain sibling `focus()` moves, measured at
  the press (`pullModelsStripMove.ts`): Left and Right along a line (held at the ends), Up and Down to the stop on the next line
  nearest across, and **Up from the first line of the opened words always goes to the button that opened them**. Up from the
  switches' line is the hub's Advanced link by transfer, and Down from the last line goes to the try-order switch by transfer
  (`enterSwitch`), or with no switch to the list's first row. A model's star holds Left. B with the words open folds them with
  the ring on the button that opened them, and the next B closes the box (a B pressed twice fast, or held, folds and leaves
  the box open). Advanced sits in the dialog's words, placed over the title by its styles, because Steam draws a box's title
  outside the group that answers B. Down to Done puts the list at its end, and Up from Done brings the list back until its last
  model is on the bottom edge. The strip, the try-order row and the list are three children of one `Focusable`
  (`.bonsai-pullmodels-main`, `flow-children="column"`), so a Down none takes leaves for the footer. The picks (the picked
  word and "Fits this Deck") live in `pullModelsBoxMemory.ts`, because closing a Decky popup rebuilds what is behind it. Pinned
  by `PullModelsFiltersStrip.test.tsx` (the strip, the fold, B, a bounded walk of the whole box with every landing in sight),
  `PullModelsModal.listRoom.test.tsx` (the walk with a try-order host, on the Deck and on a PC, on every Text size, five whole
  rows at the top and never under four), `pullModelsStripMove.test.ts` (the pure choice), `pullModelWords.test.ts` and
  `pullModelsListLayout.test.ts`.
  **Under the Kids lock** "Open source only" is greyed (a `data-` mark, never `disabled`) and stays a stop; A on it changes
  nothing and says why. On the Advanced screen "Use models bonsAI does not know" is greyed as the Permissions switches are,
  inside a `Focusable` that answers A (drawn only while locked), and Up and Down there stay Steam's own
  (`PullModelsFiltersStrip.kidsLock.test.tsx`, `OllamaModelsHubModal.kidsLock.test.tsx`).
  **Try again:** the try-order row's only stop while the Deck's AI is silent. The row carries its Up and Down.

### 4.6 Left out to Steam's menu

Rule 22 is the rule. `leftAtEdge`, `leftEdgePress` and `leftActedInPlace` in `src/shared/dpad/leftEdge.ts` count the Lefts,
and presses go through `src/test-harness/steamLeftPress.ts` in tests.

```
a dead end (bonsAI holds Left, nothing moves)
   Left    -> holds (counted 1)
   Left    -> holds (counted 2)
   Left    -> declined: Steam's own Left takes the ring to its side menu; the count starts again
   Right from the menu: Steam's own, back into bonsAI (the Deck: the same control, 9 times of 10)
```

- **It applies only where bonsAI held Left for ever:** the ask strip's paperclip (and the mode button and the question box
  while an answer is written), the newest question's text while an answer is on its way, an answer's sections, the open reasoning block, the notes block, the Show details line (and its
  copy in the chips' place), "Suggest as a tip", the row right under the answer, a card at the end of the chat, the "N earlier" line, the day and "Show N more" lines, the game buttons' All,
  the first "What went wrong?" choice of each row (asked on the row, for Steam steps back along it first), the demote chips, the note card's Keep and For line, the notes line, the title offer's Rename, Sum up, its card and the questions of the Session box, the Show details chips' first
  chip, the suggestion chips' first chip, the help chip, the AI's own chip, the Search tab's row starts and find box, the Back
  line, the download bar, and a slider at its first stop. Where Steam already let Left out at once (section lines, switches,
  choice rows, the About dropdown, plain buttons, Decky's back arrow) nothing changed. The tab bar keeps wrapping and never counts.
- **Left out of the count, for now:** the thumbs, the microphone hint row and About's QR still hold Left in
  the code, yet the Deck let Left out of them on the first press, so the next Deck block reads three Lefts there.
- **A Left that moves never counts:** along a row, the question box onto the paperclip, a slider's step. The "N earlier" line about
  two or more games is the exception, because Left flips the list there, so the first and second Left flip (the list ends as it was)
  and the third goes out. Right still flips.
- **What starts the count again:** any other button (heard at the panel's document, `vgp_onbuttondown`, capture phase), a finger,
  the panel hiding or showing, a Left at another place or with the ring on another control, about two seconds with no Left, and the
  hand-off itself. A button the plugin does not know (a stick or pad touch, a back button) does neither.
- **Held down, Left never leaves.** Only a fresh press counts. A repeat (Steam's `is_repeat` on the press the page hears) holds
  without counting, and so does a press the page heard nothing of. The very first press after the page is new counts, since nothing
  could listen before it.
- **The hand-off is a declined press**, the step Steam took before. No transfer, no `focus()`, no page search, and the
  `onButtonDown` twins never count: they hear named presses only (`isLeftDeckButtonEvent`). *Why:* Steam sends one press to
  both. At Rename, the note card and the "Wrong tip" choices the twin counted it, its "leave" went unheard, and the move
  then held, so Left never left (3 of 3, 2026-12-27). Steam's step from the mode button or the question box while an answer is written lands on
  the greyed paperclip, which passes Left straight on.
- **Pinned by** `leftEdge.test.ts` (the count and what starts it again), `MainTabUnifiedAskBar.lostFocus.test.tsx`,
  `MainTabChatTranscript.chatListWalks.test.tsx` (a bounded Up walk, Steam's scroll three ways), `DetailsSlot.deck.test.tsx`,
  `presetRow.lostFocus.test.tsx`, the folded walks of the Ollama, Settings and Developer tabs, `SearchTab.walk.test.tsx`
  and `leftEdge.handOff.test.tsx` (the third Left moves nothing and changes nothing on screen, at the paperclip, the
  question box while writing, "N earlier" and an answer section).
  **Not pinned:** the Deck's reading that "Right from the menu comes back into the same control, 9 times of 10".

### 4.7 Controls that moved

The next two headings stay because [AGENTS.md](../AGENTS.md) links to them.

### Three controls from plan 62

Plan 62 landed three controls together. What they are now:

- **The AI models screen's Filters button and panel** are gone. Plan 91 turned them into a filters column, and plan 105
  replaced that with the strip above the list. See "The AI models box" in section 4.5, and the next heading.
- **Show details' Session tab** is now the dashed Session chip, the last chip of the grid. See "The Show details line, the
  chips grid and the Session chip" in section 4.2.
- **The small Read aloud speaker** on the Helpful and Not really row has been removed.

### The AI models box's filters column (plan 91, M1)

Gone. The filters column beside the list, its Right and Left to the list's stars and its eleven
rows were replaced by the strip above the list. The licence pick is one switch, the Good for and Show picks are the words and
one switch, and nothing sits beside the list, so Left from a star is held. This heading stays so older links to it still
land here. The routes are in "The AI models box" in section 4.5.

## 5. Names a Deck driver can find

All checked against `src/` on 2026-12-19. Section lines: `.bonsai-fold-line` with `[data-bonsai-fold-line="<section>"]` and
`[data-open]`, its parts `.bonsai-fold-line__name`, `__summary`, `__chevron`, and the open rows `.bonsai-fold-body`. The
floating button's host `.bonsai-fold-all-host` (`[data-bonsai-fold-all="<tab>"]`) and the button `.bonsai-fold-all`. The strip
`.bonsai-fold-strip` (`[data-bonsai-help-strip="<tab>"]`), its `__label` and `__text`, and the dock `.bonsai-fold-dock`. A tab
panel `[data-bonsai-tab-panel="developer"]`. A row by its name `[data-bonsai-help-label="<row name>"]`, and its strip words
`[data-bonsai-help]`, on `.bonsai-dense-row`. Settings sections: `chat`, `spoilers`, `character`, `screenshot`,
`voiceinput`, `permissions`, `data` (Reset and developer), `about`. Developer sections: `tune`, `kb`, `diagnostics`, `navigation`, `logging`. The Text size row
`[data-bonsai-chat-text-size-row="true"]`, the spoiler tier row `[data-bonsai-spoiler-tier-row="true"]` with its entry button
`[data-bonsai-choice-entry="true"]` and the buttons named "Set spoiler tier to Hide more", "... Default", "... Hide less".
The suggestion chips row `[data-bonsai-suggestion-chips-row="true"]`, its buttons named "Set suggestion chips to Two",
"... One", "... Off".
The screenshot notice row `[data-bonsai-screenshot-notice-row="true"]` (`[data-greyed="true"]` while greyed). The character
picker `button.bonsai-ai-character-picker-open`, the accent control `button.bonsai-accent-intensity-trigger`, the Clear pair
`.bonsai-settings-cache-row`. About: `[data-bonsai-about-link="github" | "ollama" | "bugs"]`, `[data-bonsai-about-qr]`,
`[data-bonsai-about-language-dropdown]`, `[data-bonsai-about-blurb]`, `[data-bonsai-about-beta]`.
