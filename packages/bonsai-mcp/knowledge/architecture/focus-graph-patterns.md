---
id: focus-graph-patterns
title: Decky focus graph patterns (reference)
description: Section-level D-pad wiring, slider bridges, and canonical implementations
---

# Decky focus graph patterns

Decky D-pad navigation is **not** DOM tab order. It is an **explicit graph of focus owners** wired with Decky move/button callbacks on the control that **actually holds focus on Deck**.

## When to use this doc

- Adding a new Settings row, toggle, button row, slider, or modal footer control
- Debugging “D-pad skips my control” or “Left/Right does nothing”
- Reviewing PRs that touch a tab file under `src/features/` or `DeckFocusSlider`

Policy (always applied): `bonsai://policy/decky-ui-focus` — especially **New controls & settings rows**. The rules, each with its reason, and one line per control: [docs/focus-graph.md](../../../../docs/focus-graph.md).

## Pattern A — Section-level vertical chain

**Parent component** owns the graph. List every stop in order, then wire `onMoveUp` / `onMoveDown` between stops. Put the handlers on a `Focusable` around a Decky `Button` or `ToggleField`, never on the button or toggle itself (focus-graph.md rule 3).

| Reference | What it demonstrates |
|-----------|----------------------|
| `src/features/settings/SettingsTab.tsx` | The folded Settings tab: section lines, `takeFoldLine`, `foldLineBelow` |
| `src/features/ai-connection/OllamaTab.tsx` | `focusOllamaKeepAliveThumb`, `focusLatencyWarningThumb`, `onMoveDownFromThumb` |
| `src/features/models/pull-box/PullModelsModal.tsx` | Horizontal chip row + vertical exits |
| `src/features/characters/CharacterPickerModal.tsx` | `onMoveDown` / `onMoveRight` from the Random toggle to the list and the footer |

**Helpers:** a ref or the registry for every stop (focus-graph.md rule 10: never search the page); `getFocusableWithin` in `src/shared/dpad/focusNavigation.ts`; `navFocusRegistry.ts` for hops between containers.

## Pattern B — Slider (thumb is a focus peer)

Use `DeckFocusSlider` (`src/features/ai-connection/DeckFocusSlider.tsx`). Its thumb is its own `Focusable`, and the **section parent wires it** into the vertical chain:

1. Pass `onMoveUp` / `onMoveDown` into the slider component and a `thumbHostRef`, so the stop above and below can hop onto the thumb (`OllamaTab.tsx`: `focusOllamaKeepAliveThumb`, `focusLatencyWarningThumb`, `onMoveDownFromThumb`).
2. Left and Right come from `buildDeckThumbNavHandlers`: claim them in `onMoveLeft` / `onMoveRight`, never step the value from `onButtonDown` (Steam then carries the same press out to the Quick Access rail).
3. The thumb draws its own white ring and Steam's is switched off, because Steam places its ring once and the knob moves after it.

A document-flow `Focusable` bridge in the parent (with `thumbFocusedExternal` / `thumbEditingExternal` on the slider) was the older shape; no slider uses one now. Use a bridge only for a control that is not a document-flow focus peer and is not a `DeckFocusSlider`.

## Pattern C — Horizontal button groups

Wrap chips/buttons in `Focusable flow-children="horizontal"` so Steam walks Left and Right itself, and put `onMoveUp` / `onMoveDown` (and `onMoveLeft` / `onMoveRight` where the row's ends need claiming) on that `Focusable`, not on the buttons. See the screenshot quality row: `SettingsTab.tsx` with `SettingsTabChoiceRow.tsx`.

## Pattern D — Explicit column hops (2×2 / non-DOM-order vertical)

When two horizontal rows must preserve **columns** under D-pad (Helpful↔Retry, Not really↔Show details), Decky default spatial nav and `document.querySelector`-based `.focus()` both fail on Deck.

**Required:**

1. Register each cell’s Deck focus owner at mount (`ref` → registry), e.g. `replyStopRegistry.ts` + `BonsaiChatSecondaryButton` `replyStop` prop
2. Wire `onMoveUp` / `onMoveDown` on each cell to focus the **registered** sibling owner
3. Return **`true`** when the target is registered (claim the move) — returning `false` re-enters Steam spatial nav and produces diagonals

Canonical: `src/features/answer/reply-actions/buildReplyActionsElement.tsx`, `src/shared/dpad/replyStopRegistry.ts`. On-Deck QA: **MICRO-05** (kept in `docs/archive/testing-full-pre-2026-07-30.md`).

## Pattern E — Stops outside bonsAI's own container

Two of the stops a person walks through are not in bonsAI's box at all: the **tab bar** (in the strip at the very top of the menu) and the **chat's name** (in Decky's title bar, beside Decky's back arrow). Decky draws both in a React tree of its own. Every route and the Deck measurements: [docs/focus-graph.md](../../../../docs/focus-graph.md), sections 4.1 (the frame: tab bar, chat's name, menus) and 4.3 (the question box and its strip).

**Rules that follow from it:**

1. **Every move between the strip or the name and bonsAI's content goes through the nav registry's take
   functions** (a registered node's `TakeFocus`), never a plain `focus()`: Steam moves the ring across
   containers only by its own transfer. The name reads and changes the open chat through a small shared store
   (`chatTitleStore.ts`), because it cannot reach the main screen's state.
2. **Steam does not find the strip from below by itself**, so its Up, Down and Left/Right routes
   are set by hand. Up on the bar holds; Down on the chat tab goes to the name, on other tabs to the tab body;
   Up and Down on the name go to the bar and to the chat's first stop.
3. **A hidden back arrow is still in Steam's D-pad path.** On other tabs the arrow is hidden and
   the name is not drawn; no move of ours leads onto the arrow, and a landing on it anyway is caught and handed to
   the tab bar, the way Steam's hidden tab buttons already are.
4. **A box opened from the chats menu** (Rename, Delete, Save to Desktop note) **returns the ring to the chat's name**
   when it closes, not to Decky's back arrow: one A on the arrow would close bonsAI.
5. **The ask box's strip and the answer's corners are ordinary siblings inside bonsAI's box:** the strip is one
   row (paperclip, mode, mic or Stop, X, small ASK; the game tag is a label, not a stop) whose hops between
   neighbours are in-row `focus()` calls, and whose Up and Down are explicit; Copy
   (lower-right) is its own navigation container, so Right and Left between it and the answer use the
   registry's take, never a bare `focus()`.

**Test it:** a D-pad walk with Steam's scroll-into-view modelled (`src/test-harness/deckAnswerWalk.ts`) and no stop
visited twice. On the Deck: P84-RING-01 (the ring never lands on a hidden control).

## Anti-patterns (each caused multi-prompt regressions)

Evidence names (`planNN-….json`) are the saved Deck checks in the workshop repo.

| Mistake | Symptom and what to do instead |
|---------|---------|
| Step a slider's value from `onButtonDown` | Steam carries the same press out to the Quick Access rail. Claim Left/Right in `onMoveLeft` / `onMoveRight` (`buildDeckThumbNavHandlers`) |
| Put `onMoveDown` / `onMoveUp` on a `ToggleField` or Decky `Button` itself | The handler does not run, or Steam's own move runs as well (Down landed on the next button). Put it on a `Focusable` around the control |
| A bridge or row that owns focus but claims no Left/Right | Vertical works; Left/Right dead, or the ring leaves the panel. Claim both on the owner |
| Programmatic `.focus()` onto a child while a parent `Focusable` owns the ring | Highlight on the child; D-pad still on the parent. Fix the owner, not another redirect |
| `querySelector` / aria / `data-*` / class to find a sibling for `onMove*` | `found: false` on Deck; Steam spatial nav steals the hop (wrong diagonal). Use mount-time refs or a registry |
| Cross-column fallback when the primary target “misses” | Helpful↓ lands on Show details “successfully”. Return `true` only for a registered target |
| Gate `onMove*` success on `document.activeElement` | Focus attempted but handler returns `false`; spatial nav overwrites |
| A route flag pre-opens a sub-panel and moves the ring into it before anything was pressed | Ring lands one press from an unintended change (3 of 3 tries, plan70-RING-ON-FILTER-2c1.json). Never move the ring on your own |
| `onMoveDown` on a container's last stop always returns `true` | Down dead-ends there; Steam never carries the ring to the next visible container (the Filters panel's Close filters, plan70-HUB-EDGE-01.json). Return `false` when nothing lies below |
| The element holding the ring is replaced by a twin (a parent swapped under a new key) and nothing hands the ring over | No element holds the ring; the stream follow slides the view away (the live question's Retry, plan70-QA-FREE-PLAY-01.json). Record the stop while the old one shows, then hand the ring to the twin's same stop: its nav node's `TakeFocus`, then an in-container `focus()` (`useLiveTurnHeaderRingRestore.ts`, `focusAnswerChunkAtIndex`) |
| A stop that changes on a timer is keyed by its content (`key={text}`), or turned non-focusable while it holds the ring | Each swap destroys the stop under the ring (plan70-PRESET-ONE-LINE-03.json). Key by position and change only the words; hold anything that would drop it from the graph until the ring has left (`MainTabPresetAnimatedChips.tsx`, `usePresetRowNav`'s `rowHeld`) |
| A row of two buttons relies on `flow-children="horizontal"` alone, and the stops around it hop straight over it | The second button is visible but unreachable (plan70-PERMS-CLEAN-05-06.json, plan70-SMOKE-C.json). Claim Left/Right on the row, move between its buttons with an in-container `focus()`, and add each newly mounted row to its neighbours' Up/Down chains (`troubleshootHintRowNavHandlers`, the chips' `exitUp`) |
| A button's own press removes it (Helpful becomes “Saved on this Deck”) and nothing takes the ring | The ring vanishes; the next press starts from nowhere (plan70-F4-THUMBS-UP.json). Note in the press handler whether the ring was on it, then hand it to a neighbour in the row: its nav node `TakeFocus`, then the neighbour (`pressThenHandRingOn` in `handRingOnWhenGone.ts`) |
| A press opens content below the ring's control and nothing scrolls it into view | Content opens behind the bottom dock; reads as a dead press (plan70-F4-SHOW-DETAILS.json). Once, a frame after it opens, scroll just enough to clear the dock, never pushing the control or the content's top off the pane (`revealBelowKeeping` in `chatPanelScroll.ts`, called from `buildDetailsPanelElement.tsx`) |
| A lone button in a plain `div` row between two registered containers | Nothing can hand the ring to it by Steam's transfer, so neighbours' Up/Down chains step over it (plan70-SMOKE-C.json). Wrap it in its own `Focusable` with a registered `navRef` and put it first in the chain of the stop below |
| A state change that draws a control, then a ring move onto it in the next animation frame | When the frame comes before the redraw the target does not exist and nothing retries (`PullModelsModal.filtersPanel.test.tsx` flaked about one run in three). Run the move in a layout effect right after the commit (`focusAfterRedraw` from `usePullModelCatalogRefresh.ts`) |
| An explicit hop onto a row that can sit behind the bottom dock, or an Up that claims the press with a hop that may not move the ring | The ring lands on a control nobody can see and Up from it does nothing (plan70-R-R3-try2.json). Hop only while the row is inside the pane and above the dock, else go to the next row up; claim only Steam's own transfers |

## Ship checklist

Before marking UI work done:

1. On-Deck: trace full vertical chain for the new row
2. On-Deck: Left/Right on any slider or horizontal group
3. Add a coverage row to `docs/testing.md` (**Shipped feature coverage**); the FOCUS-GRAPH-01…05 checklist is in `docs/testing-manual.md`
4. Run `pnpm run test:focus` (the D-pad pattern check)
5. Run Tier 0 **SMOKE-A** if the change touches Settings or tab shell

Workflow: `bonsai://workflow/deck-dev-loop` § **New focusable controls**.
