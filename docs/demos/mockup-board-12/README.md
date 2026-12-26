# bonsAI board 12: ideas to explore

Eighteen ideas from a brainstorm on 2026-12-22, each a card with a small working panel (two are pictures, because a
player never sees them). None is built. **Like** means "worth a closer look", not "build
this". Most cards flip to the plugin as it is today.

**Live page (private to the maintainer):** https://claude.ai/artifact/3RST4uaCLyitpZaFYAeqQh
(slug `139bcfc3-3ce9-4ffd-8341-82cfb94383d6`)

Picks and comments are saved inside that page (collections `picks` and `comments`; a pick's id is `<store id>-<option
id>`, for example `b12-t1-note-first`). Open it in a web browser signed in to claude.ai.

`bonsai-board-12.html` is made by `sh build.sh` and is not stored in git. It joins the parts in `src/`, the kit in
`../mockup-board-2/src` and board 6's on-screen D-pad. To look at it on this PC:
`python -m http.server 8816 --bind 127.0.0.1 --directory docs/demos/mockup-board-12` (the fonts and the saved picks only
work on the live page).

| Tab | Store id | Ideas (option ids) | File |
|---|---|---|---|
| 1 Smarter answers | `b12-t1` | `note-first`*, `which-one`, `marks`, `used-before`, `questions-on-back`, `yes-no-check` | `71-smarter.js` |
| 2 Easier to read and ask | `b12-t2` | `headings`, `press-x`, `wait-steps`, `pins` | `72-reading.js` |
| 3 A simpler app | `b12-t3` | `one-control`*, `ask-in-place`, `one-list` | `73-simpler.js` |
| 4 Outside the box | `b12-t4` | `catch-up`*, `did-it-work`, `achievements`, `practice-cards`, `learn-game` | `74-wild.js` |

`*` marked "start here" on the page. `70-pieces.js` and `61-ideas.css` hold what the ideas share; `78-marks.js` counts the
ideas with no answer (Like and Not this both count).

## Picked 2026-12-22

- **Liked, on the roadmap:** `which-one`, `headings`, `wait-steps`, `one-control`, `ask-in-place`, `one-list` (with the
  note "Could be good, might settle for a middle ground between today and this idea"), `did-it-work`, `achievements`.
- **Maybe:** `learn-game` (a comment, no Like), on the knowledge-base roadmap.
- **Not this, do not pitch again:** `note-first`, `marks`, `used-before`, `questions-on-back`, `yes-no-check`, `press-x`,
  `pins`, `catch-up`, `practice-cards`.

## Read before building one

- **note-first.** The matching notes already reach the screen before the first word
  (`_publish_kb_attached_notes_live`, drawn closed by `buildKbNotesBlockElement`). The idea opens the best one while the
  AI loads. The 24.5 seconds is the measured wait with a game running (`docs/knowledge-base.md`).
- **which-one.** The Dreadnought case is real: Deep Rock Galactic: Survivor has both notes. Today's mixed answer on the
  card is an example, not a recorded one.
- **marks.** Match the finished answer against the note. Asking the AI to cite its notes worked once in 89 tries.
- **yes-no-check.** Ollama 0.40.23 (14 December) added small models that answer yes or no. Not tried here.
- **press-x.** No X handling exists in `src/`. Whether Steam passes X to a plugin in this menu is not checked.
- **headings** overlaps the reading view of plan 85, which waits on the maintainer's calls.
- **one-control** follows the direction of 2026-11-24 (hide settings if Auto proves itself).
- **ask-in-place.** The words on its Today panel are the row in `ChatTranscriptHintRows.tsx`. The Kids lock must win.
- **catch-up, achievements.** The typings in `@decky/ui` list a last-played time and `GetMyAchievementsForApp`. Neither
  was tried on a Deck.
