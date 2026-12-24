# Mock-up board 22: the nine features for 0.7.0

Made on 2026-12-24 for plan 117 (the feature session), to be read on a phone. No picks yet. The page, private to the maintainer:
https://claude.ai/artifact/Dz5TvYmXQU55TmeWpgwfXT (slug `6925cf59-ff49-4ebe-ae84-4d26bc38be3e`)

One feature per tab, the easy ones first. "Like" reads **Build this** here. A pick is an approval: the feature's plan is written from it.

| Tab | Question | Ways drawn | Suggested | Pick |
|---|---|---|---|---|
| 1, `b22-t1` | How do you switch the suggestion chips off? (`a1`) | today two or one, A one row Two / One / Off, B a second switch | A | |
| | With them off, who gets the room? (`b1`) | A the answer (2 more lines), B "Show details" keeps its place | A | |
| 2, `b22-t2` | What do you see while you wait? (`a2`) | today a line of chat, A three steps and the time left, B one line and the time left | A | |
| 3, `b22-t3` | The permission card in the chat (`a3`) | today, A the card picked on board 14, now also in the screenshot list and the save box | A | |
| 4, `b22-t4` | One control for answers (`a4`) | today, A Auto / Quick / Deep as picked on board 14, with "Give me steps", the Developer tab's dot and Caveman as a character | A | |
| | The first time after the update (`b4`) | A it tells you once, B it says nothing | A | |
| 5, `b22-t5` | "Did it work?": where does it ask? (`a5`) | A a small card in the chat, B in place of the two suggestions | B | |
| 6, `b22-t6` | An answer with headings (`a6`) | today one long text, A folded headings, B a list on top and all of it open | A | |
| | An answer without headings (`b6`) | A stays as it is, B "Show the rest" | A | |
| 7, `b22-t7` | Where is the achievement list? (`a7`) | A at the top of Search, B behind the game's name in the question box | A | |
| 8, `b22-t8` | Four tabs and plain names (`a8`) | today, A as picked on board 14, with Permissions and About opened, Large text and all the names | A | |

The ninth feature, the two build-setup tidy-ups, has nothing to see. Pick ids: `b22-t1-a1-A` and so on. The store has the collections `picks` and
`comments`. Each tab lists what was **decided for the maintainer** ("What I decided for you", the `settled` field of the tab): a comment under
"Something off?" (`b22-t1-overall`) can overrule it. The button at the end of tab 8 takes the star wherever nothing is picked.

**This board takes the place of board 15** (the six small drawings plan 115 still owed): the Allow card outside the chat is tab 3, the first open after the
update and the grey words are tab 4, Permissions and About opened are tab 8, Caveman and the mark for the Developer tab's rows are tab 4.

## What is real and what is not

- **The look** is measured from Deck pictures of 23 and 24 December (named at the top of `src/61-panel.css`). A drawing is 300 points wide, shown larger.
- **Tab 1.** The row above the question box is 28 points high, a line of an answer is 15. The room goes to the answer only if the slot that copies "Show details"
  (`DetailsSlot.tsx`) goes too. The first-time help button and the screenshot offer bring the row back.
- **Tab 2.** 24.5 seconds beside a game is measured (`workshop:test-evidence/plan98-P98-GAME-ANSWER-TIME.json`). The split into steps is an example. Today **no past wait is
  saved anywhere**, the screen is not told the stage, and no signal says that the AI is loaded. A note in `bonsai_stream_tags.py` says that waiting lines must not
  guess what is left. This feature changes that on purpose.
- **Tab 5.** Ticks are saved per game, not per chat or answer. The mode is saved only for Auto. Whether the thing asked about was a boss can be read only from the kind of
  the attached note. A typed question gets no ticked steps today, only a choice button does. All of that must be built. The choices after "Still stuck" are the saved steps, so no AI has to
  write them.
- **Tab 6.** Counted on 2026-12-24, read-only, over 231 result files of the PC test runs: 3,948 answers longer than 600 characters. Two or more titles in 0 of 403 Speed
  answers and 0 of 1,438 Strategy answers of the Deck's model, in 19% of its 631 Expert ones (43 of 53 when longer than 2,400 characters). Middle length 824
  characters. One screen holds 600 to 800. The answer drawn is an example.
- **Tab 7.** Names and descriptions are Hollow Knight's own. The counts, shares and progress are examples. `GetMyAchievementsForApp` is in the typings and was never tried
  from this plugin. Whether hidden ones arrive with a name is unknown. Our notes do not know achievement names, so Steam's description has to go along.
- **Tab 8.** Today's rows were read from the code on 24 December. The square beside the links is a stand-in for the QR code.

`sh build.sh` joins the parts into `bonsai-board-22.html` (git-ignored). It reads the kit from board 2 and the waiting marks from board 11, so those folders must
stay. The four font ids in `build.sh` are this page's own copies. `src/79-page.js` holds what is new on this page: the button's name, the comment box that opens on a
press, the list of decided things, "Next", and the one-tap button. To look at it on a phone's size, one screen at a time, use a script that drives Chrome (the
built-in browser's picture zoomed wrongly on 24 December).
