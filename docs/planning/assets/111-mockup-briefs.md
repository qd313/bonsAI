# Plan 111: the briefs the drawings on board 10 were made from

Written 2026-12-14 by the planning chat. Board 10 lives in `docs/demos/mockup-board-10/`; its page frame and build
script are already there. Seven tabs (the seventh added the same evening), one or more calls each. The code facts behind each call are in
[111-lane-briefs-a.md](111-lane-briefs-a.md) (the low-memory warning, the Kids lock switch) and
[111-lane-briefs-b.md](111-lane-briefs-b.md) (everything else): read your call's brief there before drawing, and take
every word on a card from the code, not from this page.

## Rules for every tab

- **True size, Steam's own font and colours, the plugin's real words.** The kit is read from
  `../mockup-board-2/src` and the on-screen D-pad from `../mockup-board-6/src` at build time. Never copy the kit and
  never edit another board's files. If you need a drawing function from an older board's tab file, copy what you
  need into your own file under a name with your tab's prefix; do not call it.
- **Each tab is two files in `docs/demos/mockup-board-10/src/`:** a CSS file wrapped in `<style>` and a JS file that
  does `TABS.push`. Copy the shape from board 9's newest tab (`docs/demos/mockup-board-9/src/69-tap-and-room.css`,
  `79-tap-and-room.js`). Prefix every class and function name with your tab's letter so two tabs cannot clash.
- **"Today" is the first card of every call,** drawn as the plugin really is now. Each option is its own card with
  one Like / Not this row. A suggested card carries the small green mark, only where this page names a suggestion.
- **It must work by tap, on a phone, with no keyboard:** the on-screen D-pad drives the panel, a "Show me" button
  plays any walk or motion, any box can be closed by tap, and every label is an everyday word.
- **Show the difference.** A motion call has a "Show me" button and a slow-motion switch. A before-and-after is told
  as what the person does and sees ("You press Down once…"), never as a pasted report or a measurement table.
- **Measure the drawing, not the style sheet.** Where a call is about room (what fits, what scrolls out), put the
  real numbers in the card from the drawing itself, at Normal text size and at Large.
- **Check two effects together** when one card draws two things on one edge (a fade and a frame, a bar and a ring).
- **Your check:** `ONLY=<n> sh build.sh check-t<n>.html` in the board's folder builds a page with your tab alone;
  `node --check` your JS file; then serve the folder on a port of your own and look at every card at 1× in a
  browser tab of your own, pressing each "Show me" and walking each panel with the on-screen pad. The fonts will not
  load from a local page; that is expected.
- **Never** publish the page, touch the roadmap, the plan or the Steam Deck, or commit. Hand back: your files, the
  option ids, the words you could not take from the code, and anything a card shows that the code cannot do today.

## Tab 1, store id `p111-t1`: Show details, the walk (`61-details-walk.css`, `71-details-walk.js`)

- **f1, the note block between "Hide details" and the chips.** `f1-today`: the note block is a stop, so the first
  chip is two Downs from "Hide details". `f1-A`: the note block is not a stop, so the first chip is one Down, as
  board 9 (tab 7, b3) drew it; the note is still shown. Suggested: `f1-A`.
- **f2, a long Session list (25 rows in the example).** `f2-today`: every row is a stop, about 29 Downs before the
  chips and the question box. `f2-A`: the list is one stop; Down passes it, A steps inside to read row by row, B
  steps out. `f2-B`: the newest five rows show, then one row "Show all 25". No suggestion from the plan: look at
  which of the two the plugin already does somewhere else and say so on the card.

## Tab 2, store id `p111-t2`: the low-memory warning and the question above it (`62-warning-fit.css`, `72-warning-fit.js`)

- **g1.** With the ring on "Ask anyway", the question above the warning scrolls out of view (68.7 points on the
  Deck; the answer area is 295 points high on the Deck's own screen; the warning grew when the room bar was added).
  `g1-today`: as it is. `g1-A`: one shorter sentence, then the bar and its line. `g1-B`: the two sentences and the
  bar; the line under the bar goes (the sentence already holds the numbers). `g1-C`: keep everything and accept
  that the question is out of view while the ring is on the button. Each card says, from the drawing, whether the
  question row is in view with the ring on "Ask anyway", at Normal and at Large text.
- The maintainer's rule for warnings (2026-12-06): a sentence or two in plain words first, then one simple picture
  at the bottom. Marks, keys and stacked rows were turned down twice; do not draw them.

## Tab 3, store id `p111-t3`: the download bar, when it comes and goes (`63-bar-timing.css`, `73-bar-timing.js`)

- **h1, arriving.** Switching to Main in the middle of a download, the bar shows about 130 ms after the tab is
  drawn, so the question box sits low for a moment and then jumps up 56 points. `h1-today`: the jump. `h1-A`: the
  bar is there from the tab's first frame and nothing jumps. Suggested: `h1-A`.
- **h2, leaving.** After "Download cancelled" the bar stays about 4 seconds. `h2-today`: 4 seconds. `h2-A`: about 2
  seconds. `h2-B`: it goes at the next press, or after 4 seconds, whichever comes first.
- Both are motion: "Show me" and slow motion on every card.

## Tab 4, store id `p111-t4`: the AI models box when the AI runs on a PC (`64-models-on-pc.css`, `74-models-on-pc.js`)

- **i1.** With "where the AI runs" set to a PC, the box's top line reads "Installed 2 · 4.3 GB": the Deck's own
  two models. The PC's models (32 in the example) sit in an "On the PC" group under the table, out of sight until
  you scroll. `i1-today`: as it is. `i1-A`: the top line names both places, in the code's own style. `i1-B`: with
  the AI on a PC, the "On the PC" group comes first and the Deck's own models follow. The box's note that Pull and
  Remove act on this Deck stays on every card.

## Tab 5, store id `p111-t5`: a made-up final boss (`65-made-up-boss.css`, `75-made-up-boss.js`)

- **j1.** For a made-up "final boss" the whole answer, the honest "I have no notes" sentence included, sits behind
  the spoiler cover. `j1-today`: as it is. `j1-A`: the card "A, made safe" from board 8, tab 6
  (`docs/demos/mockup-board-8/src/`), redrawn here with the same words. One plain line says why the earlier pick
  (no cover at all when the AI says it has no notes) could not be built: the plugin decides the cover before the AI
  writes, so a real ending could show uncovered.

## Tab 6, store id `p111-t6`: four small looks (`66-small-looks.css`, `76-small-looks.js`)

- **k1, the "Follow system" dropdown on About.** `k1-today`: drawn white while it holds the ring, among dark
  controls (the Deck's picture is `plan109-QA-LOOK-01-about.png` under `test-evidence/screenshots/` in the workshop
  repo, `C:\Users\still\Documents\bonsAI-workshop`). `k1-A`: dark like the controls around it.
- **k2, the frame around a tall answer part.** `k2-today`: with the part lined up at its top, the frame runs 17 to
  33 points under the bottom bar and fades there. `k2-A`: the frame ends at the bar.
- **k3, an opened ending cover.** `k3-today`: Down goes "tap to hide", then an underlined word in the answer, then
  the first choice button; Up goes back the same way. `k3-A`: the underlined word is not a stop on this walk.
- **k4, the Kids lock and the "Offer to ask about new screenshots" switch.** `k4-today`: under the lock the switch
  still looks usable. `k4-A`: greyed, with the same line the other locked switches show (take it from the code).
  Suggested: `k4-A`.

## Tab 7, store id `p111-t7`: bonsAI's own screenshot, offered on reopening (`67-own-shot-offer.css`, `77-own-shot-offer.js`)

Added 2026-12-14, after plan 110's last Deck block filed a new bug that needs a pick: "After bonsAI's own 'Close menu
& take screenshot', the picture is not offered on reopening until the first D-pad press" (roadmap.md, Bugs; row
P110D-OWN-01; evidence `plan110d-P110D-OWN-01-b11.json` under `test-evidence/` in the workshop repo).

- **m1, where the ring is when the offer appears.** Today the offer waits for the ring to leave the chip row (the
  plan 108f rule, so a row never changes under the ring). On reopening, the ring lands on the chip row and the
  picture arrives a moment later, so the offer shows only after one Down. `m1-today`: as it is. `m1-A`: after
  bonsAI's own capture the panel reopens with the ring on the question box, so the offer shows at once above it; Up,
  then A attaches it, as with any offered screenshot. `m1-B`: the offer takes the chip row's place at once and the
  ring moves onto it, so one A attaches the picture. Each card plays the reopening with "Show me" and says how many
  presses it takes to attach the picture. No suggestion from the plan: say on the cards which one keeps the 108f
  rule whole (no row changes under the ring) and which one bends it.
