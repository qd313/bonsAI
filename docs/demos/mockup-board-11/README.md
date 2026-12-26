# bonsAI board 11: nine small calls

Clickable mock-ups of calls that came out of the night of 14 to 15 December
([plan 111](../../planning/111-bugs-and-verify-toward-zero-fifth-sweep.md)), drawn before anything is built: four on
the AI models box as it has been since that night, the words on the download bar, "No response text.", the notes line
above an answer that is not covered, and (tab 8, added later the same day) a long answer that breaks off halfway. Tab 9 (same day, after the Deck run) asks about the "Was this helpful?" row under
half an answer. Each is drawn at the Deck's real size in Steam's own font and colours, on the
density board's kit, and the first card of every call is what the plugin does today. Drawn 2026-12-15 from the code at
`63fdec0af`, checked against the Deck's pictures `plan111-D2-*.png` in the workshop repo.

**Live page (private to the maintainer):** https://claude.ai/artifact/KUFjZiq3WLEQbeFepLFGrK
(slug `9592a861-6d0f-45e5-bf8e-ff1de88c1648`)

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web browser
signed in to claude.ai. A session reads the picks from the page's own store (collections `picks` and `comments`; a
pick's id is `<store id>-<option id>`, for example `b11-t3-c1-B`).

`bonsai-board-11.html` is made by `sh build.sh` and is not stored in git: the parts in `src/`, the kit in
`../mockup-board-2/src`, and board 6's on-screen D-pad. `ONLY=3 sh build.sh check-t3.html` builds tab 3 alone. The four
font ids in `build.sh` are this page's own copies. To look at it on this PC:
`python -m http.server 8815 --bind 127.0.0.1 --directory docs/demos/mockup-board-11` (the fonts and the saved picks
only work on the live page).

## The tabs

| Tab | Title | Store id | Options | Suggested | Picked | Files |
|---|---|---|---|---|---|---|
| 1 | No AI model yet | `b11-t1` | `a1-today`, `a1-A`, `a1-B` | `a1-B` | **B**, built | `71-fresh-deck.js` |
| 2 | B with the words open | `b11-t2` | `b1-today`, `b1-A` | `b1-A` | **A**, built | `72-b-with-words.js` |
| 3 | Large text | `b11-t3` | `c1-today`, `c1-A`, `c1-B` | `c1-B` | **B**, built | `73-large-rows.js` |
| 4 | The AI on a PC | `b11-t4` | `d1-today`, `d1-A` | `d1-A` | **A**, by a comment ("Less semi colons"), no Like in the store, built | `74-pc-note.js` |
| 5 | Download words | `b11-t5` | `e1-today`, `e1-A` | `e1-A` | **A**, built | `65-download-words.css`, `75-download-words.js` |
| 6 | "No response text." (two calls) | `b11-t6` | `f1-today`, `f1-A` · `f2-today`, `f2-A`, `f2-B` | `f1-A`, `f2-A` | **f1: A, f2: B**, built | `66-no-words.css`, `76-no-words.js` |
| 7 | The notes line, no cover | `b11-t7` | `g1-today`, `g1-A` | `g1-A` | **A**, built | `77-notes-line.js` |
| 8 | The rest did not arrive | `b11-t8` | `h1-today`, `h1-A`, `h1-B` | `h1-A` | **A**, built | `69-parts-kept.css`, `79-parts-kept.js` (build it alone with `ONLY=9`) |
| 9 | Thumbs under half an answer | `b11-t9` | `j1-today`, `j1-A`, `j1-B`, `j1-C` | `j1-A` | waiting | `69-thumbs-half.css`, `79-thumbs-half.js` (`ONLY=9` builds it with tab 8, whose answer it uses) |

`51-box.css` and `52-box.js` hold the AI models box that tabs 1 to 4 share, and the bits of page around a drawing.
`68-waiting.css` and `78-waiting.js` mark the tabs that still wait for a pick, copied from board 10. `WT_SAID` there holds
tab 4's answer, and `WT_BUILT` the tabs whose mark reads "Built" once answered.

## Read before building a pick

- **Tab 1, B** puts the button in the "Try order for" row and takes that row's own buttons away while no model is
  installed. There is no room for it on the tools' line at Large text. Also found: on an empty Deck the one "Suggested"
  model is `qwen2.5vl:3b`, which the list itself marks "Research only" and dims while "Open source only" is on
  (`recommendPullModelsForGaps`, called with `fossOnly: false`).
- **Tab 2.** Today nothing in the filter strip answers B, so it is the dialog's Cancel. A needs the strip (and the list
  beside it) to take B while the words are open; only the open "Type a name" row does that now.
- **Tab 3.** A breaks the plan's bar (five whole rows at the top, four at every step). B keeps the 34.7-point row and
  gives each of the two lines 13 points in place of 12, leaning into the row's own padding. A row of 36.7 points was
  tried and left out: it falls to three rows beside the group titles with the AI on a PC. At Large the Deck cuts the
  column name "PULL" on the left and "Research only" touches its frame; both are drawn as they are.
- **Tab 4, a fault in today's plugin.** With the AI on a PC the lines under the last model never come into view on a
  D-pad walk: the list goes to its end only when the ring leaves the last row's star or X, and a PC row's last stop is
  its down arrow (`PullModelsModal.tsx`, the list's `onBlur`). The Deck's picture `plan111-D2-B-on-done.png` shows it.
  The fix is needed whichever card is picked, because the line about hidden models stays there on both.
- **Tab 5.** A needs the setup status to say that a run is a plain pull; the "Updating" words come from
  `ollamaSetupJob.ts` (`TITLES`), which today knows update, install and setup. The numbers and the failure are examples.
- **Tab 6.** Neither case was seen on the Deck in eight tries. The round arrow sends the same question again.
- **Tab 7** happens for an ending question on the five no-story games, unless "Hide more" is picked in Settings. Saved
  chats would keep the line where it was written.
- **Tab 8** comes from reading the code, not from the Deck. In the soft-continue loop (`ollama_service.py`) a failed later
  part is returned as it is, so the parts in hand are dropped. A needs the loop to hand back those parts with a mark for
  the reason (too slow, connection lost, AI error); the screen draws the line from the mark. "Stopped — partial answer
  kept." sits above its answer today; this line is drawn under it, where the reader runs out of words. Whatever had
  arrived of the failed part should stay too. Not drawn: after a time-out the plugin first tries the next installed model
  from the beginning (`ollama_ask_service.py`), and the error shows only when the last one fails. With parts in hand, A
  and B must not start over like that, or the words are lost all the same.
- **Tab 9.** A stopped answer and a broken-off one take the same path: `ratingUnavailable` is true, so both buttons are
  disabled and out of the ring's walk. `section-6.ts` means to grey them (opacity 0.45 on `:disabled`), but the Deck draws
  them at full strength (class `Disabled`, opacity 1: `plan111-P111-LATE-FAILURE-KEEPS-TEXT-p11b.json`), so B has to aim at
  that class. After switching chats and back the row is gone, because `askStopped` and `lastExchange` are not kept with
  the chat. That holds for a whole answer too. By the code "Show details" can still show there when the answer's details
  were saved. The drawing leaves it out.
- **The list is shorter than the Deck's** (19 of 31 rows, 8 of the PC's 20); the counts on the title line are the Deck's.
