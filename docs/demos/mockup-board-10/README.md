# bonsAI board 10: plan 111, drawn

Clickable mock-ups of seven calls from the bug list of
[plan 111](../../planning/111-bugs-and-verify-toward-zero-fifth-sweep.md), drawn before anything is built: the walk
through Show details, the low-memory warning and the question above it, when the download bar comes and goes, the AI
models box when the AI runs on a PC, a made-up final boss behind the spoiler cover, four small looks, and where the
ring is when bonsAI's own screenshot is offered on reopening (tab 7, added the same evening for a bug plan 110's
last Deck block filed). Each choice
is drawn at the Deck's real size in Steam's own font and colours, on the density board's kit, and the first card of
every call is what the plugin does today. Started 2026-12-14 under the project rule that a call which changes what a
person sees or presses is drawn before it is asked (AGENTS.md, "Writing to the maintainer").

**Live page (private to the maintainer):** https://claude.ai/artifact/W9AVcmLQ16CKk7ChmEoNjW
(slug `ebfcd262-16dc-4d54-b636-bc65eb727395`)

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web
browser signed in to claude.ai, not in the Claude app's own panel. A session reads the picks from the page's own
store (collections `picks` and `comments`; a pick's id is `<store id>-<option id>`, for example `p111-t6-k4-A`).

`bonsai-board-10.html` is made by `sh build.sh` from the parts in `src/`, the kit in `../mockup-board-2/src` and
board 6's on-screen D-pad, and is not stored in git. `ONLY=3 sh build.sh check-t3.html` builds a page with tab 3
alone. The four font ids in `build.sh` are this page's own copies. To look at it on this PC:
`python -m http.server 8813 --bind 127.0.0.1 --directory docs/demos/mockup-board-10`, then open
`http://localhost:8813/bonsai-board-10.html` (the fonts and the saved picks only work on the live page).

## The tabs

Who drew what, and from which words: [the briefs](../../planning/assets/111-mockup-briefs.md). A "suggested" card
carries a small green mark.

| Tab | Title | Store id | Calls and option ids | Files |
|---|---|---|---|---|
| 1 | Show details, the walk | `p111-t1` | f1: `f1-today`, `f1-A` · f2: `f2-today`, `f2-A`, `f2-B` | `61-details-walk.css`, `71-details-walk.js` |
| 2 | The low-memory warning and the question above it | `p111-t2` | g1: `g1-today`, `g1-A`, `g1-B`, `g1-C` | `62-warning-fit.css`, `72-warning-fit.js` |
| 3 | The download bar, when it comes and goes | `p111-t3` | h1: `h1-today`, `h1-A` · h2: `h2-today`, `h2-A`, `h2-B` | `63-bar-timing.css`, `73-bar-timing.js` |
| 4 | The AI models box when the AI runs on a PC | `p111-t4` | i1: `i1-today`, `i1-A`, `i1-B` | `64-models-on-pc.css`, `74-models-on-pc.js` |
| 5 | A made-up final boss | `p111-t5` | j1: `j1-today`, `j1-A` (board 8's "A, made safe") | `65-made-up-boss.css`, `75-made-up-boss.js` |
| 6 | Four small looks | `p111-t6` | k1: `k1-today`, `k1-A` · k2: `k2-today`, `k2-A` · k3: `k3-today`, `k3-A` · k4: `k4-today`, `k4-A` | `66-small-looks.css`, `76-small-looks.js` |
| 7 | Your own screenshot, offered again | `p111-t7` | m1: `m1-today`, `m1-A`, `m1-B` | `67-own-shot-offer.css`, `77-own-shot-offer.js` |

Suggested: f1-A, h1-A, k4-A. None on f2 (its card says which of the two the plugin already does elsewhere), g1, h2,
i1, j1, k1, k2, k3 or m1. Tabs 1 to 4 are listed here from the briefs page; their drawers add their own notes below.

## What the drawers could not take from the code (read before building a pick)

- **Tab 5.** The words are board 8's, as that board took them from the code; the last sentence inside the cover is a
  sample line. The earlier pick (no cover at all when the AI says it has no notes) is not drawn again: the plugin
  decides the cover from the question, before the AI writes, so a real ending could show uncovered. The tab says so
  in one line at the top.
- **Tab 6, k1.** The white dropdown is Steam's own look for its control while it holds the ring: the plugin sets no
  colour on it, and the hint under it opens only while the ring is there, as in the Deck's picture. k1-A would mean
  overriding Steam's colour on Steam's own control; the dark look with the plugin's white ring is the drawer's. The
  QR code is a stand-in pattern.
- **Tab 6, k2.** The question and parts 1, 2 and 4 are examples; part 3's words are the Deck's own answer from the
  run that measured the frame. The page measures how far the frame runs under the bar (26 points with a stand-in
  font; 17 to 33 on the Deck). The Deck's picture shows the frame's sides fading just above the bar; nothing in the
  code draws a fade, so the drawing cuts the frame at the bar. k2-A's line along the bar is the frame's own colour and
  width.
- **Tab 6, k3.** The answer, "bench", the question in the follow-up and its first choice are the Deck's own words; the
  second choice is from another run of the same check. The look of the follow-up box is drawn from the Deck's
  pictures. Today's walk is what the code does since 2 December; it has not been run on the Deck with an underlined
  word.
- **Tab 6, k4.** The Permissions tab greys every switch with Steam's own disabled look (the plugin sets no colour on
  it), shows it off, keeps its usual line under it, and puts one yellow line at the top of the tab; no line under a
  switch there names the lock. k4-A therefore uses the look this switch already has when its permission is off (the
  whole switch at 45%, still a stop, a small blue-grey line under it), shows it off, and ends the section's summary
  "off". Its line, "Parental controls keep screenshot notices off.", is new, built like the first-time setup's
  "Parental controls keep internet downloads off.". On k4-A, A on the switch does nothing. Steam's disabled switch on
  the Permissions view is drawn from memory.
- **Tab 7.** The chat, the game and the file name are from the Deck's pictures of the check (row P110D-OWN-01); the
  second chip's words are a guess (the picture shows only "What...") and the game picture is a stand-in. Today's
  behaviour comes from three places: A on "Close menu & take screenshot" closes the menu without handing the ring
  anywhere (`MainTabAttachMenuPopover.tsx`), a ring already on a chip is left there on reopening
  (`askBarRingWatch.ts`), and the offer waits while the ring is on the chips (`FreshScreenshotChip.tsx`). Nothing in
  the code today puts the ring back on the question box after bonsAI's own screenshot (m1-A) or moves the ring onto
  the offer when it arrives (m1-B). m1-today and m1-A keep the rule "no row changes under the ring" whole; m1-B bends
  it, and its card says so. Not looked at: the 1.5x and 2x panel sizes.
- **Every tab.** The kit's tab bar shows a Developer icon where the Deck shows Search.
