# bonsAI board 8: plan 109, drawn

Clickable mock-ups for the open "bugs" that are really choices about what a person sees or presses, drawn before
[plan 109](../../../../bonsAI-workshop/planning/109-bugs-and-verify-toward-zero-fourth-sweep.md) builds anything. One tab per call, each
choice drawn at the Deck's real size in Steam's own font and colours, on the density board's kit. "Today" is the
first card on every tab. Started 2026-12-01 under the project rule that a call which changes what a person sees or
presses is drawn before it is asked (AGENTS.md, "Writing to the maintainer").

**Live page (private to the maintainer):** https://claude.ai/artifact/E9H9c2YCyDo8959m4f374A

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web
browser signed in to claude.ai, not in the Claude app's own panel: the panel cannot reach the saved picks and loses
them on reload. A session reads the picks from the page's own store (collections `picks` and `comments`; a pick's
id is `<tab id>-<option id>`, for example `p109-t1-t1-today`).

`bonsai-board-8.html` is made by `sh build.sh` from the parts in `src/`, the kit in `../mockup-board-2/src` and
board 6's on-screen D-pad (`../mockup-board-6/src/60-pad.css`, `70-pad.js`), and is not stored in git (see
`.gitignore`). `sh build.sh some-name.html` writes to another file (used by helpers to check their own tab). The
four font ids in `build.sh` are this page's own copies. To look at it on this PC:
`python -m http.server 8798 --bind 127.0.0.1 --directory docs/demos/mockup-board-8`, then open
`http://localhost:8798/bonsai-board-8.html` (the fonts and the saved picks only work on the live page).

## The tabs

Who drew what, and from which lines of the code: [the briefs](../../../../bonsAI-workshop/planning/assets/109-mockup-briefs.md).

| Tab | The call | Store id and option ids | Files |
|---|---|---|---|
| 1 | The gap under the suggestion chips: 2 points as built, 5, or 8 | `p109-t1`; `t1-today`, `t1-A`, `t1-B` | `61-gap.css`, `71-gap.js` |
| 2 | The game chips on the Search tab, cut at the right edge: as is, a soft fade, or wrap (pressable) | `p109-t2`; `t2-today`, `t2-A`, `t2-B` | `62-chips-edge.css`, `72-chips-edge.js` |
| 3 | Two counts that can mislead: the notes line "(+1 more)", and the chat counter after + | `p109-t3`; `t3-today`, `t3-A`, `t3-B`, `t3-c-today`, `t3-c-A` | `63-counts.css`, `73-counts.js` |
| 4 | The notes sheet opened from an answer: every note, the read ones first, or only the read ones (pressable) | `p109-t4`; `t4-today`, `t4-A`, `t4-B` | `64-notes-sheet.css`, `74-notes-sheet.js` |
| 5 | A covered ending and its follow-up choice (pressable) | `p109-t5`; `t5-today`, `t5-A`, `t5-B` | `65-ending.css`, `75-ending.js` |
| 6 | A made-up "final boss": is the honest "I have no notes" sentence covered too (pressable) | `p109-t6`; `t6-today`, `t6-A`, `t6-B`, `t6-A-safe` | `66-madeup.css`, `76-madeup.js` |
| 7 | "Ask anyway" beside a heavy game: the three-minute wait that ends in a failure (pressable, time sped up) | `p109-t7`; `t7-today`, `t7-A`, `t7-B`, `t7-C` | `67-heavy.css`, `77-heavy.js` |
| 8 | First-time setup, four small things, one row each (row b pressable) | `p109-t8`; `t8-a-today`, `t8-a-A`, `t8-b-today`, `t8-b-A`, `t8-c-today`, `t8-c-A`, `t8-d-today`, `t8-d-A` | `68-firstrun.css`, `78-firstrun.js` |
| 9 | The AI models box before and after the list-room fix (commit 4af884764), drawn after it landed: keep the colour key at the list's end, or put it back under the list (pressable). Like on `t9-now` = keep it as now; Like on `t9-before` = put it back | `p109-t9`; `t9-before`, `t9-now` | `69-models-box.css`, `79-models-box.js` |

## What the drawers could not take from the code (read before building a pick)

- **Tab 2:** how many lines option B needs depends on Steam's font; with seven titles the page counts three lines.
  The Search tab's side spacing is set outside the tab and was taken as 0. The word buttons and their counts are
  made up, and the card says so.
- **Tab 3:** the new chat itself already reads "not saved yet" with no number; it is the **other** chats that count
  one too many until the empty chat is cleared away. With a game running, the code names the new chat after the
  game, so it may be counted at once and never cleared (read from the code, not seen on the Deck: plan 109 § 11).
- **Tab 5:** the follow-up question and its two buttons have no fixed words; the AI writes them each time. The
  drawing uses what the Deck showed on 20 November.
- **Tab 6:** "final boss" alone does not bring the cover; only the "who is the final boss" wordings do. Of the three
  made-up bosses on the Deck on 20 November, Grimthak's answer was not covered, Zorblax's was covered whole and
  Quillgrave's in part; the questions' exact words were not recorded.
- **Tab 7:** the time-out sentence in the code has a second sentence about the processor, drawn in full. How long
  "Asking…" stays is not known (drawn as 0.7 seconds).
- **Tab 8:** row c's "Today" is drawn from what the code builds ("Pull 2/2 · Downloading speech model …"), which
  may differ from what the Deck showed on 20 November; the wipe block of plan 109 looks. A code comment says Ollama
  unpacks to 2.4 GB; the card says 2.5.

## Adding a tab

As on board 7: two files in `src/` (`6N-<name>.css` wrapped in `<style>`, and `7N-<name>.js` ending in one
`TABS.push`), every class and name prefixed with your own short tag, a store id naming its plan. Never rename an id
once the page is published. Never copy or edit the kit or board 6's pad: `build.sh` reads them where they are.
