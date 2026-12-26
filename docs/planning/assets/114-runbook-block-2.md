# Plan 114, Deck block 2: the hard checks that need no game and no download

Written 2026-12-23 by the one running [plan 114](../114-bugs-and-verify-toward-zero-sixth-sweep.md). The driver is Opus 5.6 medium (the maintainer's split of 2026-12-23).
Each number's steps, pass and fail are in [the second opinion's text](114-second-opinion-26-checks.md). **Those words are the list. This page says what to run now, in what order, and
the rules around it.** "For both parts" at the top of [block 1's list](114-runbook-block-1.md) holds here too, except the lines about a game and part 1B.

## Order

| Turn | Number | Row | Mind this |
|---|---|---|---|
| 1 | 19 | P105-SECTIONS-AUTO-01 | Two switches on, both back after |
| 2 | 17 | P111-SD-SESSION-LIST-01 | Look only. An old chat is opened, nothing is asked |
| 3 | 15 | P107-A1-ASKING-01 | The back end is frozen for 3 seconds from one SSH line that thaws it itself. Never freeze it by a line that needs a second one to thaw. The test file for the memory line is deleted after |
| 4 | 11 and 22 | the made-up model name, P111-BX-STAR-DIMMED | Copies made with `ollama cp` only. Note both try orders and the stored bytes first. Every copy goes, by its exact name, and nothing else is removed |
| 5 | 9 | P109-KH1-HONEST-OPENING-01 | Three questions and the control in the test chat. In the report do not tell the stories |
| 6 | 13, first half | our own tool for placing test chats | A copy of the chat folder first, on this PC, outside both repos |
| 7 | 26 | P111-CONFIRM-GAP | See "The fast press" below |
| 8 | 8 | P93-B6-NOTE-OFFER | Last, because it can blank the panel |
| 9 | P114-DC-DEAD | is a press dead in the AI models box | Left on a star holds. Up from the first row reaches the strip of filters. Right walks the filters one by one. Write each press with where the highlight was and went |

Not here: 12, 14 and 18 get no Deck time. 16 waits for lane LC, 3 to 7, 20 and 21 for the stand-in AI, 1, 2 and 23 for a light game, 10 and 25 for the library, 24 for the heavy game.

## The fast press (number 26)

**"Clear cache..." stands right beside "Clear all data...", which removes everything.** So:

- A copy of the settings file, the chats and the notes is made in that same hour, on this PC, outside both repos, and its size is read back.
- Right before the script runs, read the highlight. It must be on the button whose words are exactly "Clear cache...". Anything else: stop.
- The box that opens must have the title "Clear session cache?". If a recorder shows any other title, press B and stop the row.
- The script's three presses are A, Left, A and nothing after. It never holds a button and always ends with a release.
- Do it twice fast and once slow, then stop. The slow one clears the typed words on purpose.

## If a check finds a fault

Write it as FAIL with what a person saw, take the picture, go on with the next. No fixing, no second setup of your own. A check that did not make its case is COULD NOT RUN with the reason, never PASS.
