# bonsAI board 13: six small calls

Clickable mock-ups of six small calls ([the brief](../../planning/assets/114-mockup-briefs.md)), drawn before anything is
built: two menus that get cut off, a star that does nothing, and three sets of unclear words. Each is drawn at the
Deck's real size in Steam's own font and colours, and the first card of every call is what the plugin does today. Drawn
2026-12-22 from the code, checked against the Deck pictures `plan112-B0c2-MENU-ACCENT-c-ring-on-wild.png` and
`plan112-B0-LARGE-chats-menu.png` in the workshop repo.

**Live page (private to the maintainer):** https://claude.ai/artifact/7t8ftqaDJRbPWGhFZkfTzY
(slug `37ba7dcb-fecc-4b2e-bc34-1be196584ed1`)

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web browser
signed in to claude.ai. A session reads the picks from the page's own store (collections `picks` and `comments`; a
pick's id is `<store id>-<option id>`, for example `b13-t3-c1-B`).

`bonsai-board-13.html` is made by `sh build.sh` and is not stored in git: the parts in `src/`, the kit in
`../mockup-board-2/src`, board 6's on-screen D-pad, and board 11's AI models box and card helpers
(`../mockup-board-11/src/51-box.css`, `52-box.js`). `ONLY=3 sh build.sh check-t3.html` builds tab 3 alone. The four
font ids in `build.sh` are this page's own copies. To look at it on this PC:
`python -m http.server 8823 --bind 127.0.0.1 --directory docs/demos/mockup-board-13` (the fonts and the saved picks
only work on the live page).

## The tabs

| Tab | Title | Store id | Options | Suggested | Picked | Files |
|---|---|---|---|---|---|---|
| 1 | Accent menu cut off | `b13-t1` | `a1-today`, `a1-A`, `a1-B` | `a1-A` | **`a1-A`** | `61-accent.css`, `71-accent.js` |
| 2 | "Save to Desktop no" | `b13-t2` | `b1-today`, `b1-A`, `b1-B`, `b1-C` | `b1-C` | **`b1-C`** | `62-chats.css`, `72-chats.js` |
| 3 | A star that does nothing | `b13-t3` | `c1-today`, `c1-A`, `c1-B` | `c1-A` | **`c1-B`** | `63-star.css`, `73-star.js` |
| 4 | "Picture too big" | `b13-t4` | `d1-today`, `d1-A`, `d1-B` | `d1-A` | **`d1-B`** | `74-picture.js` |
| 5 | Test talk on a tab | `b13-t5` | `e1-today`, `e1-A` | `e1-A` | **`e1-A`** | `75-developer.js` |
| 6 | "Ask failed" | `b13-t6` | `f1-today`, `f1-A`, `f1-B` | `f1-B` | **`f1-A`** | `66-popup.css`, `76-popup.js` |

All six were picked on 2026-12-22, with no comments. The picked words are copied into
[plan 114, section 4](../../planning/114-bugs-and-verify-toward-zero-sixth-sweep.md).

`53-page.css` and `53-page.js` hold the folded tab that tabs 1 and 5 share. `63-star.css` also holds the pop-up that
tab 6 uses, so `ONLY=6` draws tab 6 without it. `68-waiting.css` and `78-waiting.js` mark the tabs that still wait for a
pick, copied from board 11.

## Read before building a pick

- **Tab 1.** The fault needs the page at its end: Data shut under an open AI voice & personality. At Large "Strong" goes
  behind the bar too. With A, or with B opening upward, the menu starts above the screen's top edge when the button is
  high up, so it relies on Steam sliding the page to the ringed row (104 points on the Deck's own screen at Normal, up to
  266). Steam does that for this menu's rows today; the upward case is worked out. Check it on the Deck's own screen.
- **Tab 2.** The widths are measured with a stand-in font on this PC. Measure the pick again on the Deck. B needs Save
  placed before Delete on a row of its own, and leaves a gap beside Sum up this chat.
- **Tab 3** comes from the code; it was never seen on the Deck. `nextAskModel.ts` says "missing" for a PC that is off or
  still loading as well, so either card needs the box's own list state passed in. Today the press is saved all the same:
  the model goes to the front of the saved order without a word. With B it would not be saved.
- **Tab 4.** The message is made in `ollama_chat_stream.py`, which does not know the quality setting. A needs it passed
  in. On Save memory every picture is already cut to 800 points, so "a smaller screenshot" is no help. That closing the
  game helps follows from the shared graphics memory and was not tried.
- **Tab 5** changes three texts in `developerTabFolds.ts`. The rows' names stay.
- **Tab 6.** Steam cuts the pop-up's words at one line, about 48 letters. "Kept" is true only when a later part of a long
  answer failed. When the first part breaks off, its words are dropped today, so that counts as "nothing". In the kept
  case the pop-up can read the reason. When nothing arrived the back end sends only the technical sentence, so B needs a
  reason word there. "Not known" is the second place that says "Ask failed" (`handleAskPollErrorForToast`): the plugin
  could not check on the answer, which may still come. A press on this pop-up does nothing today.
