# Mock-up board 25: change settings by asking, and small picks

Made on 2026-12-25 for [plan 118](../../planning/118-bugs-first-and-settings-by-asking.md), to be read on a phone. Nine tabs. **Nineteen questions are picked** (25 and 26 December), one of a third round is open. The page, private to the maintainer:
https://claude.ai/artifact/HuoudnJyTbMtk7yY184s1t (slug `88f1cd67-c8ab-45ac-bcd7-e04fe23918e3`)

| Tab | Question | Ways drawn (★ = suggested) | **Pick, 25 December** |
|---|---|---|---|
| 1 | You ask for a change. What do you see? (`a1`) | today, A ★ a small card asks first, B it changes at once | **B** |
| | You ask where something is (`b1`) | today, A ★ a card that takes you there | **A** |
| | Round two: after "Undo" (`c1`) | A ★ "Ask the AI instead" stands there, B only the line | **B** |
| 2 | The AI on the Deck is silent. What does the button say? (`a2`) | today, A ★ "Repair the AI", B "Update the AI" | **A** |
| | Nothing of an answer arrived. What does the chat say? (`b2`) | today, A ★ plain words and "Ask again", B plain words, no button | **today**, then in chat: "When it fails, give the error message. Sugar coating it can be annoying for advanced users. We will cater to both" |
| | Round two: plain words and the real error together (`c2`) | A ★ plain words on top, B the error on top | **A** |
| 3 | The "?" pop-up (`a3`), a community copy on the PC (`b3`), a long name (`c3`) | today and A ★ for each, for the long name also B smaller letters | **A, A, A** |
| 4 | A question had a screenshot (`a4`) | today, A ★ a small picture sign, B "1 screenshot" in gray | **A**, with the note below |
| | Round two: where the sign stands (`b4`) | A ★ beside the round arrow, B on the corner, C after your words | **B** |
| 5 | The button after you name somebody (`a5`) | today, A ★ "What should I know about ...?", B new words only for marked notes | **A** |
| | A question about how a story turns out (`b5`) | today, A ★ compared with example questions, B the AI is asked first | **B** |
| 6 | Another game than the one running (`a6`), the notes are off (`b6`), an achievement (`c6`) | today and A ★ for each, for the notes also B leave it | **A, B, A** |
| | Round three, 26 December: "Show details" under an Auto answer (`d6`) | today, A ★ how it read your question, with the old name in the box, B only "Auto" | open |
| 7 | The exact Proton folder (`a7`) | today, A ★ it asks first, B leave it | **A** |
| 8 | Kids lock and two model switches (`a8`) | today, A ★ both gray, and a line says why | **A** |
| 9 | Where you are after "Sum up this chat" (`a9`) | today, A ★ the chat moves down to the line, B the button says it | **B** |

**One note,** on tab 4, way A: "We should put the screenshot logo elsewhere in the prompt block".

"Like" reads **Build this**. Pick ids: `b25-t1-a1-A` and so on. The store has the collections `picks` and `comments`. A note about a whole tab has the key `b25-t1-overall`.
Each tab lists what was decided for the maintainer (the `settled` field). The button at the end of tab 9 takes the star wherever nothing is picked.

## What is real and what is not

- **Tab 1.** Nothing of it is built. No saved answer to "where is the microphone?" was found, so today's AI answers are examples. The feature is cut to what the second opinion advised: nothing is written into the chat, and showing more
  spoilers is never changed by the card.
- **Tab 2.** Today's words are the code's. "Repair the AI" is the same press as today: it downloads the program again, starts it and deletes no model. It also updates the models, and today it first offers about 6.9 GB of starter models, because
  no answer counts as "no models". That has to be mended with it. An AI that hangs is stopped only when it runs as a start-up service.
- **Tab 2, round two.** Today the real error is only in the log. The errors drawn are the ones Linux and Ollama write in such a case, the address is an example.
- **Tab 3.** Measured on the page: with two-line names a row stays 34.7 points and five whole rows fit. The pop-up's new text takes about 93 percent of Steam's line, scaled from a Deck picture. On a TV names are cut at Normal too.
- **Tab 4.** The answers are examples. No small copy of a picture is kept, so none is drawn.
- **Tab 5.** Only five notes in the library are marked as late in a story, and Wheatley's is not. bonsAI's one note about him is about the fight, so a press on A can still lead there. "Lantern Vale" is a made-up game. Its questions were
  tried on the real list of phrases, none is caught.
- **Tab 6.** The wrong-game answer and the achievement answer are the Deck's own words of 25 December, the first one shortened. A is an exception to the rule that the running game picks the notes.
- **Tab 7.** The exact folder's words come from the branch `p117-dl-exact`, which is not joined.
- **Tab 8.** Both switches stay as they were left. "Open source only" put to off would allow more.
- **Tab 9, B.** Today the menu closes after the press, so the button is gone. It is drawn staying open.

`sh build.sh` joins the parts into `bonsai-board-25.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11 and the drawn pieces from board 22, so those folders must stay. `ONLY=3 sh build.sh check-t3.html`
builds one tab. The four font ids in `build.sh` are this page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`. Texts it was drawn from: [118-mockup-briefs.md](../../planning/assets/118-mockup-briefs.md).
