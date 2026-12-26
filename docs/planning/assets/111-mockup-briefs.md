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

## Redraws after the maintainer's first look (2026-12-14, evening)

The maintainer picked on tabs 1, 2, 3, 5, 6 (three of four calls) and 7, and left two comments, word for word:

- On tab 4 as a whole: "This mock-up is broken, I can only see one line below the filters".
- On tab 6, card k2-A: "No idea what the difference is between the 2 options".

### Tab 4, redrawn (same files `64-models-on-pc.css`, `74-models-on-pc.js`, same store id `p111-t4`)

**The drawing was true, and that is the finding.** On the Deck's own screen the real AI models box shows one model
row at a time: see the Deck's own pictures `test-evidence/screenshots/plan109-P109-P-AI-ON-PC-01-models-box.png`
(the AI on a PC, 1 December) and `test-evidence/screenshots/plan109-P109-PB2-HEADER-STRIP-01-open.png` (the AI on
the Deck, 2 December) in the workshop repo. On an outside screen about seven rows show
(`test-evidence/plan105-P105-MODELS-BOX-01-top.png`). No roadmap entry says so. A person who sees it for the first
time takes it for a broken drawing, so the tab must say it first, in one plain sentence, and prove it with the
Deck's own picture.

The tab now holds two calls, in this order:

- **n1, how many models you can see at once on the Deck's own screen.** `n1-today`: the box as the Deck shows it,
  one row in view, with the Deck's own picture under it. `n1-A`: the tools that narrow the list fold away:
  "Advanced" moves onto the title's line, and the word chips with "Type a name" sit behind one row that opens
  them, so the list gets the room. `n1-B`: nothing is folded; the top of the box scrolls away with the list, so
  once the ring walks into the list the list fills the box, and Up from the first row brings the top back. Each
  card counts its own rows in view (the page measures, not the brief) and says what it costs: A adds a press to
  reach the word chips; B hides the two switches and the count while you are in the list.
- **i1, where the PC's models are** (the same three options and ids as before: `i1-today`, `i1-A` the top line
  names both places, `i1-B` the PC's models first). Drawn so the difference shows whatever is picked on n1: each
  card shows the box's top line, and under it the list alone, about seven rows tall, at the place where the Deck's
  rows end and the PC's begin, with a plain label that the list is shown taller than the box shows it today. Each
  card says how many presses of Down it takes from the box's first stop to the first of the PC's models.

No suggestion on either call. Both must be judged by tap on a phone; no card may depend on scrolling a small area
with a finger.

### Tab 6, call k2 only, redrawn (inside `66-small-looks.css`, `76-small-looks.js`; ids `k2-today`, `k2-A` kept)

At true size the two cards differ by one thin line where the frame meets the bottom bar, and nobody can see it.
Keep both cards at true size, and add to each a "Look closer" picture: the spot where the frame's left side meets
the bar, magnified about four times, with one arrow or one plain label on the thing that differs (today: the
frame's sides carry on under the bar and the frame has no bottom edge; A: one line closes the frame along the bar).
Above the two cards, one comparison strip with both magnified pictures side by side, so the difference is seen at
a glance without scrolling between cards. Say in one plain sentence how small it is at true size (the line's real
thickness in points, read from the code or the drawing). The other three calls on tab 6 (k1, k3, k4) carry the
maintainer's picks and are not touched.

## After the maintainer's second look (2026-12-14, 19:20)

No new pick; two new comments, word for word:

- Tab 4, on the tab as a whole: "I still only see a thin one line section of the screen under the filters".
- Tab 6, on card `k2-A`: "Still not seeing the difference, just leave it alone".

### Tab 6, call k2: answered in words

Taken as "keep today's frame, build nothing". No lane TF. The board counts the call as answered through the
`WT_SAID` map in `78-waiting.js` (key `p111-t6/k2`) and tags it "Left as it is today, as you said"; no pick is
written into the store for the maintainer. A Like on either card would win over the tag.

### Tab 4, drawn a third time (same files, same ids)

The drawing was true both times: the first card shows one model row because the real box does. What failed was the
telling. Changes, all inside `64-models-on-pc.css` and `74-models-on-pc.js`:

- `imTop()` now opens with "The thin one-line strip you saw is real", then the Deck's own picture (moved up from
  under the first card), then the three choices at a glance (`imGlance`: plain blocks, an amber frame for the list,
  one bar per model in view, the numbers 1, 3 and 7). The blocks hold no text but one label, so they read the same
  in any font.
- Card `n1-B` rests with the ring on the first model, so it shows seven models without a press; "Start again" shows
  the box as it opens, and "Show me" still plays the walk from there.
- The box's top line (`.im-head`) no longer wraps in the first call's drawings, so a wider font cannot take a row
  from the list. Checked by swapping in Verdana, Segoe UI and Arial Black: models in view stayed 1, 3 and 7.

Lesson for the next board: when today's look is the thing that looks broken, the tab's first screen must say so and
show the device's own picture, and every card must show its difference at rest, with no press needed.

## After the maintainer's third look (2026-12-14, 21:02)

Picks: "Not this" on `n1-B` and on `i1-A`; no Like on tab 4. Comments, word for word:

- On card `n1-A`: "Why are 2 toggles taking up the length of the screen? Vertical. Space. Is. Valuable."
- On card `i1-A`: "The count should be styled differently."

### Tab 4, drawn a fourth time (same files; ids `n1-C`, `n1-D`, `i1-C`, `i1-D` added, none changed)

- **Call n1, two tighter looks.** `imBox` takes looks `C` and `D`. In both, the fold button joins the switches' row
  (same `data-row`, so Left and Right walk it) and the switches are sized to their words (`.im-tools`). In `D` the
  count line is a child of the title's row and three gaps are 2 to 3 points tighter. Measured on the drawing: the
  list's window is 53 points today, 137 with A, 172 with C, 201 with D (a row is 34.7, the column names 25.6).
- **The card's number is now counted over a walk** (`measureWalk`: the first twelve models, the count that shows most
  often, and the lowest). The old single spot (ring on the third model) happened to be a low point for C and D.
- **Call i1, two looks for the count.** `imCountLine(kind)` builds the start of the top line for each look;
  `imCountStrip` shows all four about one and a half times bigger above the cards, because at a phone's width the
  true-size line is about 5 points tall. The tags use `.im-ptag`; `.im-tag` is already the model name in a list row
  and the counting code looks for it.
- **The top of the tab** now leads with what is new, then the five choices at a glance, then the Deck's picture.
- `78-waiting.js`: a call's heading is found even when a strip sits between it and its cards.

Not known: which difference "styled differently" meant (numbers against labels, or one place against the other).
Both are drawn; the pick or the next comment settles it.

## After the maintainer's fourth look (2026-12-14, 21:20): every call answered

Picks: Like on `n1-D` (21:15) and on `i1-C` (21:17). Comments on card `i1-C`, word for word:

- "The number needs to be in parenthesis"
- "And the number of rows on the deck internal screen needs to be usable, not just this mockup"

### Tab 4, the two picks as one box (same files; no card or id changed)

- `imBox` takes look `DC`: D's layout with the count line of `imCountLine("P")` ("(2) · 4.3 GB", "(32) · 253 GB") as
  the first of two short lines beside the title (`.im-head2`, `.im-head-l`); the second line is "Queue" and
  "Offline sizes". Measured: the list's window is 200 points, five models in view and four at some steps; the first
  line uses 304 of 395 points with the stand-in font and 353 of 371 with Verdana, so it is not clipped.
- `imTogether()` opens the tab with that box, the count shown bigger, how the two picks fit, and the rule the build
  is held to. The other reading of the brackets (`imCountLine("P2")`) is shown small and marked as not built.
- The picked cards themselves are unchanged: they are the record of what was picked.
