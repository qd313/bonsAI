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
| 4 | The AI models box: one model in view on the Deck, and where the PC's models are (redrawn 2026-12-14 evening) | `p111-t4` | n1: `n1-today`, `n1-A`, `n1-B` · i1: `i1-today`, `i1-A`, `i1-B` | `64-models-on-pc.css`, `74-models-on-pc.js` |
| 5 | A made-up final boss | `p111-t5` | j1: `j1-today`, `j1-A` (board 8's "A, made safe") | `65-made-up-boss.css`, `75-made-up-boss.js` |
| 6 | Four small looks | `p111-t6` | k1: `k1-today`, `k1-A` · k2: `k2-today`, `k2-A` · k3: `k3-today`, `k3-A` · k4: `k4-today`, `k4-A` | `66-small-looks.css`, `76-small-looks.js` |
| 7 | Your own screenshot, offered again | `p111-t7` | m1: `m1-today`, `m1-A`, `m1-B` | `67-own-shot-offer.css`, `77-own-shot-offer.js` |

Suggested: f1-A, h1-A, k4-A. None on f2 (its card says which of the two the plugin already does elsewhere), g1, h2,
i1, j1, k1, k2, k3 or m1. Tabs 1 to 4 are listed here from the briefs page; their drawers add their own notes below.

## Which tabs still wait for a pick

Added 2026-12-14 at the maintainer's ask ("for tabs that are waiting my input, can you make that obvious on the
tab"). `68-waiting.css` and `78-waiting.js` are this board's own; the kit is not changed. A "call" is one group of
cards on a tab; it is answered when one of its cards has Like ("Not this" alone is not an answer). The page shows:

- on every tab button, an amber frame and "Needs your pick" / "2 picks needed", or a green "Picked";
- above the tab strip, one line saying what is left, with a button that jumps to each waiting call;
- on every call's heading inside a tab, "Needs your pick" or "Your pick: A".

A call the maintainer answered in words is listed in `WT_SAID` in `78-waiting.js`: it counts as answered and shows
its own tag ("Left as it is today, as you said"), and no pick is written for them. Today that is tab 6's frame call.
A jump button opens an unanswered tab at its top, and a part-answered tab at the first question still waiting.

**Tab 4 was drawn a third time on 2026-12-14** after "I still only see a thin one line section of the screen under
the filters": the Deck's own picture and the three choices at a glance (1, 3 and 7 models in view) now open the tab,
and card B rests with the ring already in the list. Details are in the plan's mock-up briefs file.

**And a fourth time the same evening**, after "Why are 2 toggles taking up the length of the screen? Vertical. Space.
Is. Valuable." and "The count should be styled differently.": the first call gained cards C and D (the switches share
the folded words' row; D also moves the count line beside the title; 4 and 5 models in view), and the second call
gained cards C and D (two looks for the count) with a strip that shows all four counts bigger.

**Picked the same evening: D for the first call, C for the second,** with "The number needs to be in parenthesis" and
"the number of rows on the deck internal screen needs to be usable, not just this mockup". The tab now opens with the
two picks drawn as one box ("Your two picks, put together"): the count beside the title as two short lines, the number
in brackets, five models in view. Every call on the board has an answer.

The marks follow the picks as they change. They are hidden for a moment while the saved picks load, so nothing
flashes "needs your pick" by mistake. These two files are not in a one-tab check build (`ONLY=4 sh build.sh ...`).

## What the drawers could not take from the code (read before building a pick)

- **Tab 4 (redrawn after the maintainer's "I can only see one line below the filters").** The first drawing was
  true: on the Deck's own screen the box's body is capped at `min(100vh - 270px, 520px)` (264 points there;
  `OllamaModelsHubModal.tsx`, the `HUB_BODY_MAX_HEIGHT` line), and the list only gets what the strip above it leaves,
  which is the column names and one row. The tab now opens by saying so, with the Deck's own picture of 1 December
  under the first card (cropped to the box, 660 wide, inlined as a JPEG of about 55 KB). Each first-call card counts
  its models in view from the drawing (a model counts when its whole name shows): today 1, A 3, B 7 once the ring
  is in the list (1 as the box opens). What each would need: **n1-A** is the larger change and changes the walk:
  "Advanced" would have to move into Steam's dialog title (today a plain title string), and a new row that opens the
  words and "Type a name" adds a stop (one more press to reach the words, one fewer to reach the list). **n1-B**
  keeps the walk: the body already scrolls; the list would stop scrolling on its own, the column names would stick
  to the body's top, and the list's own scroll helper (`pullModelsListClearance.ts`) and its tests would be reworked,
  plus a scroll to the top on Up from the first model. On the second call the cards show the top line and the list
  alone, drawn about seven rows tall (marked as taller than the box shows it), and count Down presses from Advanced
  to the first PC model: 20, 20 and 5 (one fewer each with n1-A). New words, not in the code: n1-A's row "Pick a
  word or type a name", i1-A's "Installed on this Deck" and "On the PC 32 · … GB", i1-B's "On this Deck". The 32
  PC models, the 14 Deck rows and their places are examples. On a screen narrower than the box each drawing starts
  shrunk to fit. Not measured: Large text.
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
  width (2 points of white at half strength, `answerBubble.ts` lines 219-222). Redrawn 14 December after "No idea what
  the difference is": each card now has a "Look closer" picture, and a strip above both cards puts the two side by
  side. Each picture is the same panel again, four times bigger, posed after the first Down and framed where part 3's
  frame meets the bar; the dashed yellow box is the page's own marker, not the plugin's. The true-size cards did
  differ before the redraw (measured: a 2-point line on A, none on today); it was just too thin to see.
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
