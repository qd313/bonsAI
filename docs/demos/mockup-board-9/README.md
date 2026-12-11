# bonsAI board 9: plan 110, drawn

Clickable mock-ups of the four features of
[plan 110](../../planning/110-four-features-and-a-deck-check-wave.md), drawn before any of them is built: searching
the web, Auto mode, the memory bar that shows who is using the memory, and a notice after a Steam screenshot. Each
choice is drawn at the Deck's real size in Steam's own font and colours, on the density board's kit. Started
2026-12-05 under the project rule that a call which changes what a person sees or presses is drawn before it is asked
(AGENTS.md, "Writing to the maintainer").

**Live page (private to the maintainer):** https://claude.ai/artifact/KK6YHhspAMqzey8vgLZzML
(slug `944b4c2b-fd7b-4517-8120-fd6590bd4cef`)

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web
browser signed in to claude.ai, not in the Claude app's own panel. A session reads the picks from the page's own
store (collections `picks` and `comments`; a pick's id is `<store id>-<option id>`, for example `p110-t3-b1-A`).

`bonsai-board-9.html` is made by `sh build.sh` from the parts in `src/`, the kit in `../mockup-board-2/src` and
board 6's on-screen D-pad, and is not stored in git. `ONLY=3 sh build.sh check-t3.html` builds a page with tab 3
alone. The four font ids in `build.sh` are this page's own copies. To look at it on this PC:
`python -m http.server 8799 --bind 127.0.0.1 --directory docs/demos/mockup-board-9`, then open
`http://localhost:8799/bonsai-board-9.html` (the fonts and the saved picks only work on the live page).

## The tabs

Who drew what, and from which words: [the briefs](../../planning/assets/110-mockup-briefs.md). A "suggested" card
carries a small green mark.

| Tab | Title | Store id | Calls and option ids | Files |
|---|---|---|---|---|
| 1 | Web search: switching it on | `p110-t1` | a1: `a1-today`, `a1-A`, `a1-B` · a2: `a2-A`, `a2-B`, `a2-C` · a3: `a3-A`, `a3-B`, `a3-C` · a4: `a4-A`, `a4-B` | `61-web-on.css`, `71-web-on.js` |
| 2 | Web search: while it answers | `p110-t2` | a5: `a5-A`, `a5-B` · a6: `a6-today`, `a6-A`, `a6-B` · a7: `a7-A`, `a7-B` · a8: `a8-A`, `a8-B` · a9: `a9-A`, `a9-B` | `62-web-answer.css`, `72-web-answer.js` |
| 3 | Auto: where it lives | `p110-t3` | b1: `b1-today`, `b1-A`, `b1-B`, `b1-C` · b2: `b2-today`, `b2-A`, `b2-B`, `b2-C` | `63-auto-where.css`, `73-auto-where.js` |
| 4 | Auto: when it decides | `p110-t4` | b3: `b3-today`, `b3-A`, `b3-B` · b4: `b4-today`, `b4-A` · b5: `b5-today`, `b5-A`, `b5-B`, `b5-C` · b6: `b6-today`, `b6-A`, `b6-B` · b7: `b7-1` to `b7-7`, each saved as `b7-N-now`, `b7-N-later` or `b7-N-never` | `64-auto-decides.css`, `74-auto-decides.js` |
| 5 | The memory bar | `p110-t5` | c1: `c1-today`, `c1-A`, `c1-B`, `c1-C` · c2: `c2-A`, `c2-B` · c3: `c3-today`, `c3-A`, `c3-B` · c4: `c4-later`, `c4-now` | `65-membar.css`, `75-membar.js` |
| 6 | Screenshot notice | `p110-t6` | d1: `d1-today`, `d1-A`, `d1-B` · d2: `d2-today`, `d2-off`, `d2-on` · d3: `d3-today`, `d3-A`, `d3-B` · d4: `d4-today`, `d4-A`, `d4-B` | `66-shot-notice.css`, `76-shot-notice.js` |
| 7 | Second look (added 2026-12-06, from the maintainer's notes on tabs 3 to 6) | `p110-t7` | b2 again: `b2-B`, `b2-BC` · b11 (new): `b11-A`, `b11-B` · b3 again: `b3-A`, `b3-B` · b5 again, with the memory bar: `b5-today`, `b5-X1`, `b5-X2` · d2 again: `d2-off`, `d2-on` | `67-second-look.css`, `77-second-look.js` |
| 8 | Warning, simpler (added 2026-12-06, from the maintainer's note on tab 7's warning) | `p110-t8` | b5, third look: `b5-words`, `b5-room`, `b5-membar` · b4 again: `b4-none`, `b4-A` | `68-warning-simpler.css`, `78-warning-simpler.js` |
| 9 | Notice tap, room bar (added 2026-12-11, after the Deck test showed a tap can only open Decky's list, and after "Drop it for now" on Auto's small model) | `p110-t9` | e1 (what a tap on the notice does): `e1-A`, `e1-B`, `e1-C` · e2 (the room bar in the warning, without Auto): `e2-A`, `e2-B` | `69-tap-and-room.css`, `79-tap-and-room.js` |

Suggested: a1-A, a2-B, a3-C, a4-A, a5-A, a6-A, a7-A, a8-B, a9-B, b1-A, b2-A, b3-B, b4-A, b5-C, b6-A, every b7 on
"later", c1-B, c2-A, c3-A, c4-later, d1-A, d2-off, d3-B, d4-A. On tab 7: b11-B, b3-B, b5-X1, d2-off; none on b2. On tab 8: b5-membar (b5-room the fallback), b4-A.

**Tabs 1 and 2 are shelved.** The maintainer parked searching the web on 2026-12-06, before picking on them. Both
tabs stay on the page as drawn, for a later version, with "Shelved" in their names and a first line saying no pick is
needed. Nothing is built from them.

**Tab 7 replaces four earlier calls.** A pick on tab 7 wins over the same call's pick on tabs 3 to 6 (b2, b3, b5,
d2). It calls drawing functions from tabs 3 to 6, so it is checked with the whole board (`sh build.sh
check-all.html`), never with `ONLY=7`. Each of its cards holds its options side by side, with one Like / Not this row
per option under the pair.

**Tab 8 replaces two more.** Its b5 replaces tab 7's b5 card (which now says so and needs no pick), and its b4
replaces tab 4's b4 card. It is checked the same way as tab 7, with the whole board.

## What the drawers could not take from the code (read before building a pick)

- **Tabs 1 and 2.** The box's width comes from board 8's drawing. The answers, the three web pages, the key's last
  four characters and the server address are examples. Today's "searching" line quotes the question when there is one
  ("Searching knowledge base for "…" in <game>."); the short form shows only with no question. The "Web · 3 pages"
  chip is drawn first among the chips, the quiet line of a8 under the chips, and the "From the web" line above the
  bubble's speaker and copy icons: none of those places is decided. The new Permissions row is the first on that tab
  whose small line changes with its state.
- **Tab 3.** The real mode menu shows three names and no hints; the hint is the grey sentence in the empty question
  box, so Auto's ("Ask anything. bonsAI picks the mode.") is drawn there. The chip is held to 76 points wide today,
  so "Auto · Strategy" (b2-C) is drawn with that limit lifted and the game's name cut sooner. On b1-B the switch's
  section is drawn first on the Settings tab under the switch's own name.
- **Tab 4.** Today the foot of an answer only ever holds a button; b4-A's line of words there is new. The newest
  question carries no small tag today; b3-B's mark uses the tag older questions carry. The screen spots the
  low-memory warning by its exact opening sentence, so b5-C's shorter words need that check changed. In b5-B and
  b5-C, Up from the question box is drawn landing on "Switch to Auto". In b6-A the ring starts on "Not now". The
  small model's name and size (qwen3:1.7b, 1.4 GB) are the candidate's; a test on the Deck picks the real one.
- **Tab 5.** Nothing in the plugin measures a game's memory today: every size is an example. Heights measured by the
  page with a stand-in font: A 110, B 80, C 63 points against today's 39; with c3's line 112, with its button 150;
  c4 makes the warning 43 points taller. Look C's line of sizes may wrap: check it on the live page. In look B long
  names are cut to one line. Today's bar is a share of a fixed 16 GB; the new bar is out of the Deck's real total.
  The room at the tab's end must be raised for any new look.
- **Tab 6.** The plugin has no switch for any notice today; the new one is drawn in the Settings tab's first
  section, "Screenshot quality", whose name then no longer fits. That tab's rows carry no small line under them, so
  the switch's longer words are drawn in the strip at the foot. Steam's own "Screenshot taken" notice (its words,
  how long it stays, where it sits with Quick Access open) is drawn from memory. Today an open panel does not notice
  a new picture; d4-A needs the new watch to update the offer too.
- **Tab 7.** Every answer in its chats is an example, and so is the second choice button ("I'm at: the caves").
  "Was this helpful?" and Show details are left out of the played chat so the button is easier to watch. The bar's
  sizes are examples (the game 4.4, Steam and the Deck 3.5, free 6.6 of 14.5 GB). The words on the bar's marks ("too
  much", "fits", "2 GB kept for the game") are the drawer's, not decided. With the small model missing, X1's words
  still say "Auto can answer with a smaller model", which would not be true then: those words are not decided. The
  Auto button is violet everywhere on this tab. Steam's own notice is drawn in the same place in both columns of the
  switch story; on the Deck it may sit lower when it is alone. Heights and "do the two buttons fit side by side"
  are measured by the page and are true only on the live page, in Steam's font (a local copy read 208, 246 and 217
  points for today's warning, X1 and X2).
- **Tab 8.** The sizes are tab 7's examples. The line naming the memory bar's parts is cut to "Game · Steam and the
  Deck · AI 5.9 GB" (colour dots, no " · " on the page): the brief's line with all three sizes is about 270 points
  wide in its 10-point type and the bubble's line is about 220, so it would wrap to a third line. The dotted outline
  of the 2 GB kept for the game and the red (the plugin's own Expert red) are the drawer's. The room bar's track is
  4.6 / 5.9 of the line so the overflow fits inside the bubble; it is an outlined trough the AI's bar breaks out of
  (redrawn after the by-tap check, when a plain tick at the room's end did not read as running over), and its line
  was shortened to "Too big by 1.3 GB: needs 5.9, room for 4.6." so it stays on one line. In state (i) all three panels take the one-button
  words, so they still differ only in the picture. b4's Show details is drawn with the Auto chip first (b3-A) and
  opens on the model chip. The page measures each warning's height (today's from a hidden copy), whether the two
  buttons fit side by side, and whether each line under a bar stays on one line: true only on the live page.
- **Every tab.** The kit's tab bar shows a Developer icon where the Deck shows Search, and the real tabs have a
  little more space above their first section.
