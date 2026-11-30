# Plan 108f, lane C rewritten for option C (the maintainer's pick)

Written by the session on 2026-11-29, as section C of [108f-lane-briefs.md](108f-lane-briefs.md) asks when another
option than B is picked. **This page replaces section C's "What to build" and its step list.** Everything else in
section C still applies: "The drawing is the design", "Where it comes from", "Files owned" (read with the changes
below), "Tests", "The check that proves it", and the briefs' rules 1 to 6.

**The picks (board 7, tab 6, read 2026-11-29):** f1 = **C, "in the suggestion chips' place"**; f2 = two minutes (left
unanswered); f3 = **(b), offered like any fresh screenshot**; f4 = liked, but a plan of its own later (not built
here). The switch "the ring starts on the offer when the panel opens" was **not** picked: the ring starts where it
does today.

**The drawing:** card `p108f-C` on board 7, tab 6 (`docs/demos/mockup-board-7/src/78-share.js`, `b7t6Panel` with
`look: "C"`; `68-share.css`, `.b7t6-offer` and `.b7t6-thumb`). Build it in `sh build.sh check-c.html` and open it
if you can; the code is readable on its own. What it shows:
- While an offer waits, **the row above the question box holds one full-width chip instead of the two suggestion
  chips**: 26 px tall, the small picture (34 by 21, corners 2 px, `object-fit: cover`) at its left with 3 px padding,
  a 7 px gap, then "Attach the screenshot you just took", cut with "…" if it does not fit. The two suggestion chips
  are hidden while it waits. **No height changes** (the drawing measured 0 points).
- The panel opens with the ring on the question box, as today. **Up: the ring moves to the offer. A: attached** —
  the offer goes, the suggestion chips come back, the picture's row appears under the box, the paperclip shows "1",
  "Screenshot attached" shows, and the ring is on the question box.
- After bonsAI's own "Close menu & take screenshot", opening the panel again shows the same offer in the same place
  (f3 = offered; lane A already makes the capture the offer).

## What to build (option C)

1. **A new file `src/features/preset-carousel/FreshScreenshotChip.tsx`:** the one chip as drawn, `aria-label` the
   same words, the small picture from the offer's `preview_data_uri`. Its own focus container with its own Steam nav
   handle (a twin of `injectChipNav.ts`, in a new small file). **Up** leaves the row upward the way the row itself
   does (`chipRowExitUp()`), since the slot above is not drawn while the offer owns the row. **Down** goes to the AI's
   own suggestion chip when it shows (`InjectChipRoot`, nearest the box), else the question box. **Left** uses
   `leftAtEdge("fresh-shot-chip", evt)`; **Right** holds.
2. **`MainTabPresetRow.tsx`: a third branch beside the help chip's** (`:207-247`): the help chip first (while it is
   shown, no offer shows); else, while an offer waits, the chip **in place of the slot** (the slot, with its chips and
   its Show details line, is not drawn, exactly as when the help chip owns the row); else the slot as today. The AI's
   own suggestion chip under it stays as it is today.
3. **The offer comes from `useFreshScreenshotOffer` (lane A)**, mounted in `MainTabPresetRow` and fed from what the row
   is given. `MainTab` already holds `mediaLibraryEnabled`, `selectedAttachment`, `setSelectedAttachment` and whether
   a question is being asked: pass what the hook needs from `MainTab` to the row. Add nothing to what the main
   screen passes to the tab (rule 4).
4. **The Up order from the question box** (`useMainTabAskBarFocus.ts`, the try list): refusal's button, the AI's own
   chip, the help chip, **then the offer**, then the slot's Show details line, then the chips. The offer's
   take-focus call goes just after the help chip's.
5. **The chips' and the AI's own chip's Down** are unchanged in shape: the AI's own chip's Down goes to the box as
   today; nothing else lies between.
6. **A on the chip:** hand the ring to the question box first, then attach (`pressThenHandRingOn`, as the picker's
   tiles do, `MainTabScreenshotBrowser.tsx`), because the chip leaves with the press.
7. **The row never changes under the ring by itself.** This matters more for C than for B: the offer replaces the
   chips. The offer arrives a moment after the panel opens; **if the ring is on the row (a suggestion chip, the
   Show details line) when it arrives, hold the offer back until the ring leaves the row** (the rule
   `useChipsHeldUnderRing` keeps for new chips, `MainTabPresetRow.tsx` around `:196-199`). The same when the offer
   goes for a reason other than A (a question sent, the permission switched off): if the ring is on the offer at
   that moment, keep it drawn until the ring leaves, or move the ring to the question box first; say which you chose
   and why.
8. While a question is being written or a picture is attached, the offer is not drawn (the hook reads null) and the
   suggestion chips show as today.
9. Add the chip's route to `docs/focus-graph.md` beside the ask box's strip section, and run
   `python scripts/docs_toc.py`.

**Files owned (changed from section C):** the new chip file and its nav file, their tests; `MainTabPresetRow.tsx`;
`useMainTabAskBarFocus.ts` (the one Up order); `MainTab.tsx` (the values passed to the row); `docs/focus-graph.md`
(one new section). `useScreenshotBrowser.ts` for a notice's wording only. **Not yours:** `DetailsSlot.tsx`,
`detailsSlotStore.ts`, the chips' own files, `src/index.tsx`, the tab payload hook, any Python file,
`MainTabUnifiedAskBar.tsx` (option C needs no paperclip dot).

**Extra tests for C** (beside section C's list): with an offer showing, the suggestion chips and the Show details line
are not in the page, and they are back after A; the help chip still wins the row over an offer; an offer arriving while
the ring is on a suggestion chip does not replace the chips until the ring leaves the row (prove it both ways: take
the hold out, see the test fail, name the failure in the commit message).
