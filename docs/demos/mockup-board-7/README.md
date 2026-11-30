# bonsAI board 7: plan 108, drawn

Clickable mock-ups for plan 108's calls (108a to 108g) that change what a person sees or presses, and later the
before and after pictures at the end of each round. One tab per call, each choice drawn at the Deck's real size in
Steam's own font and colours, on the density board's kit. Started 2026-11-23 for
[plan 108b](../../planning/108b-keep-alive-and-smart-unload.md), under the project rule that a call which changes
what a person sees or presses is drawn before it is asked (AGENTS.md, "Writing to the maintainer").

**Live page (private to the maintainer):** https://claude.ai/artifact/XQKZYJTyu7ZtWjmZND56qz

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web
browser signed in to claude.ai, not in the Claude app's own panel: the panel cannot reach the saved picks and loses
them on reload.

`bonsai-board-7.html` is made by `sh build.sh` from the parts in `src/`, the kit in `../mockup-board-2/src` and
board 6's on-screen D-pad (`../mockup-board-6/src/60-pad.css`, `70-pad.js`), and is not stored in git (see
`.gitignore`). `sh build.sh some-name.html` writes to another file (used by helpers to check their own tab).

## The tabs

| Tab | The call | Plan and calls | Files |
|---|---|---|---|
| 1 | What the Keep models loaded row says, and a "Free the AI's memory now" button | 108b, calls b5 and b6 | `61-keepalive.css`, `71-keepalive.js` (round 1); `62-keepalive-r2.css`, `72-keepalive-r2.js` (round 2) |
| 2 | 108b: before and after. What round 1 changed, as a person notices it: the Ollama tab (pressable), a game starting, "Ask anyway", the warm-up, and what did not change. Nothing to pick; a comment box on each card (store id `ba108b`) | 108b, end of round 1 | `63-before-after.css`, `73-before-after.js` |
| 3 | 108e: before and after. What round 2 changed, as a person notices it. Nothing in the plugin changed; the night run's morning page, how a night starts and refuses, and the film command did. Four cards: the morning page (the first night against the 23 November night, then the same night judged with the known list), starting a night, films of a check, and what the night may do on the Deck. Nothing to pick; a comment box on each card (store id `ba108e`) | 108e, end of round 2 | `64-ba108e.css`, `74-ba108e-a-text.js`, `74-ba108e-b-cards.js` |
| 5 | 108a: before and after. What the page slide changed, as a person notices it: today's jump and the slide on two Settings panels that walk together (tab 4's own panel, slow motion 4 times by default), two films of the same press on the Deck, where it slides and where it does not, what the Deck checks of 27 November found, the memory bar's new words, and the two checks left to the maintainer. Nothing to pick; a comment box on each card (store id `ba108a`). The films and the picture are placed in `media/` by the session (`b7t5-*`) | 108a, end of the round | `67-ba108a.css`, `77-ba108a.js` |
| 6 | 108f: the screenshot offer. Where a "you just took a screenshot" offer sits by the question box: Today, A (a first line in the paperclip's menu and a dot), B (its own chip above the box, recommended), C (in the suggestion chips' place), D (a row under the box); B, C and D each carry their own switch "the ring starts on the offer when the panel opens". Then what happens after bonsAI's own "Close menu & take screenshot" (today, offered, attached by itself: recommended), and a Steam-style notice for the eye only. Every panel has Show me (the keys light up as they are pressed, slowly) and prints its height cost measured from the drawing. Store id `p108f`; options `today`, `A`-`D`, `own-a`-`own-c`, `notice` | 108f, calls f1, f3 and f4 | `68-share.css`, `78-share.js` |
| 7 | 108f: before and after. What the screenshot offer changed, as a person notices it (the maintainer picked tab 6's C and own-b): three real pictures from the Deck (today's picker; the offer above the question box; the picture attached after Up then A), then tab 6's own "today" and "C" panels side by side in tab 5's stage, with Show me playing both walks at once; where the offer shows and where it does not; what the Deck checks of 29 November found; and the checks left (two need a game running). Nothing to pick; a comment box on each card (store id `ba108f`). The pictures are placed in `media/` by the session (`b7t7-*`) | 108f, end of the round | `69-ba108f.css`, `79-ba108f.js` |

Tab 3's two report pages are copied word for word from the workshop's test-evidence folder (`overnight-2026-09-26-200443.md`,
shown to its fifth walk line, and `overnight-2026-11-23-192106.md`, whole) into `74-ba108e-a-text.js`; do not retype
them. The refusal sentences, the "not finished" page and the still-screen sentence come from `scripts/lib/` (the file and
line are in the head of `74-ba108e-b-cards.js`). Numbers marked "measured" are the Deck's own readings of 23 November
(workshop evidence `plan108e-P108E-NIGHT-RUN.json`, `-NIGHT-PUTBACK.json`, `-NIGHT-REFUSES.json`, `-FILM-WALK.json`,
`-FILM-WALK-film.json`, `-FILM-STILL.json` and `-WAKE-ROUTES.json`). The "judged again" note is not a re-run on the Deck:
it is the page's own wording for the four known items, from the shipped night list and the report tests.

Tab 2's "after" side is drawn from the code as it landed at tip `6e9b23caa` (every word on its panel is the plugin's
own), with the Deck checks of 23 November as its proof; its "before" side is the parent commits. Numbers marked
"measured" are the Deck's own readings that day (workshop evidence `plan108b-P108B-S0-GAME-START.json`,
`-COLD-WARM.json` and `-IDLE-HOLD.json`).

## Tab 1's rounds

**Round 1, drawn 2026-11-23** (`p108b-today`, `-A`, `-B`, `-C`): what the row says. Picked: **Like on B** (A's
plainer help line, plus a "Free the AI's memory now" button under the slider). The note left on B, word for word:
"Show me some different styles of buttons. Include some outside-the-box types as well". So the words are settled
(A's, which B also uses); round 2 is the button's style.

**Round 2, drawn 2026-11-23** (`p108b-2A` to `-2G`), above round 1 on the same tab. Each is round 1's A panel with
one style of button; the cost lines are measured on the drawing when the card comes into view.

- **2A, round 1's B:** a full-width button under the slider. One new stop, 42 points.
- **2B, a small pill:** "Free now" at the right of "Keep models loaded: 15m"; Up from the knob. One new stop, 0
  points (18 more for a few seconds while it says "Freed about 5.9 GB").
- **2C, the memory bar is the button:** "AI in memory: 5.9 GB" over a thin bar; A empties it to "Nothing loaded".
  One new stop, 39 points.
- **2D, only there while loaded:** "The AI is in memory (5.9 GB) · Free it"; after A it goes away and the ring moves
  back to the knob. One stop that comes and goes, 32 points while it shows.
- **2E, hold to free:** hold A for one second and the button fills left to right; letting go sooner does nothing.
  Held on the pad's A, on the button itself, or on Enter. One new stop, 42 points.
- **2F, the Y button:** no new stop; while the ring is on the slider the strip at the bottom adds "Ⓨ Free the AI's
  memory now" (20 points on the strip). The pad shows a Y key only while this panel is the one in use. Not the first
  extra button in bonsAI (Y opens Search from the Main tab, the triggers switch chats there), but the first on the
  Ollama tab and the first button named in a strip.
- **2G, the slider's first stop frees at once:** no new stop, 0 points; reaching "0" shows "Let go now", then
  "Freed about 5.9 GB". Today 0 only means "let go after each answer".

Fixed the same day, after the live page cut the new controls off: on every panel of the tab (both rounds), Open
all and the strip under it now scroll with the list at its end, as measured on the Deck (workshop evidence
`plan108b-P108B-M-TAB-own.json` and `plan108b-P108B-M-TAB.json`), instead of being pinned over the panel's bottom;
and the list scrolls to keep the whole Keep models loaded row, with any button in it, in view. So, as on the Deck,
the strip is below the screen when the ring first reaches the slider, and one Down and one Up bring it into view.

## Adding a tab

- Two files in `src/`: `6N-<name>.css` (wrapped in `<style>`) and `7N-<name>.js` (one `TABS.push`), with N the
  next free number (after 9, use `6a`/`7a`, and so on). Prefix every class and name with your own short tag (tab 1
  uses `b7k`) so tabs cannot clash.
- Give the tab a store id naming its plan (tab 1 is `p108b`); its `n` sets the order. Picks are saved under
  `<id>-<option id>`, so never rename an id once the page is published.
- Never copy or edit the kit or board 6's pad: `build.sh` reads them where they are.
- `build.sh` still holds board 6's four font ids (`FONT_*`). The session replaces them with this page's own copies
  when it first publishes, then republishes to the same page so the saved picks and the fonts stay connected.

## The maintainer's notes of 2026-11-24, and what was redrawn

- **Tab 4 (scrolling, plan 108a):** Like on A, B, C and D, with "i dont know the difference" on each. Redrawn with a
  slow-motion switch (on by default, 6 times slower), a "Play all five at once" row, and a line under each card on
  what to watch for.
- **Tab 1, round 3 (`p108b-3A` to `-3C`):** what the memory bar says when pressed, from the note on tab 2: "Freeing
  memory…" at the press, then what was freed and what the next answer costs (about 8 s, measured on the Deck).
- **Tab 2:** the warm-up card rewritten in plain words (the note: "I don't understand what is happening here"); two
  sketches marked "An idea for later: not built": the memory bar split into bonsAI, the game, Steam and free
  (`ba108b-idea-split`), and "Use a lighter model" in the low-memory warning (`ba108b-idea-lighter`).
- **Tab 3:** redrawn as a plain story (the note: "I have no idea what you are trying to show me there"): one command
  before bed, the robot alone overnight, one page in the morning, with one real picture the robot took.
