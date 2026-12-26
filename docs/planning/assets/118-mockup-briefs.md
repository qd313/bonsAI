# Plan 118: the briefs the drawings on board 25 are made from

Written 2026-12-25 by the planning chat. **The drawings went on from here: where they differ, they and the [board's page](../../demos/mockup-board-25/README.md) are right.** Three things of tab 1 changed after the second opinion:
nothing is written into the chat, showing more spoilers only takes you there, and no card comes when two settings fit. Board 25 lives in `docs/demos/mockup-board-25/`. (Board 24 belongs to plan 117.)
The rules for every tab are the ones in [111-mockup-briefs.md](111-mockup-briefs.md), "Rules for every tab": true size, Steam's font,
works by tap on a phone, "Today" is the first card, the difference is shown and not told. Those below come on top.

## How this board is built

- `build.sh` reads the kit from board 2, the waiting marks from board 11 and the drawn pieces (`v…`) and page pieces (`t22…`) from board 22.
  Never copy or edit those. `sh build.sh check-t3.html` builds the page, `ONLY=3 sh build.sh check-t3.html` builds tab 3 alone.
- One tab is one file `src/7<n>-<name>.js` (one `TABS.push`, the shape of `docs/demos/mockup-board-22/src/73-permission.js`) and, only if a piece
  is missing, one file `src/8<n>-<name>.css` wrapped in `<style>`. New names start with `s<n>` (tab 3: `s3Row`, `.s3-row`), so that no two tabs clash.
- Tab ids `b25-t<n>`, option ids `a<n>-today`, `a<n>-A`, `a<n>-B`, a second question `b<n>-…`, a third `c<n>-…`. `sug: true` on the suggested card.
- **Words come from the code, not from this page.** Where the code has the words, copy them and name the file in the comment at the top of
  your file. Where words are new, they are plain, short and without semicolons. List every new word in your report.
- **Look at the real screen first.** Deck pictures are in `C:/Users/still/Documents/bonsAI-workshop/test-evidence/`. The names below are starting points.
- **Say on the card what the code cannot do today,** in one short line, or leave it out of the drawing.
- `settled` lists what is decided for the maintainer. Each line is one plain sentence that says what they will notice.
- A tab has at most three questions. A card has one line of text above the drawing. No tables, no measurements, no ids, no file names on the page.
- **Check it as a phone shows it:** serve `docs/demos` on a port of your own, then
  `PORT=<free port> node ../mockup-board-22/shoot.mjs <address> <out folder> 412 760 jobs.json`, one screen at a time. Look at every picture.
  Press every button once. Then once at 1280 wide. The fonts do not load from a local page, that is expected.
- Never publish, commit, or touch the roadmap, the plan, another board or the Deck. Stop your server and your browser when done.

## Tab 1, "Settings": change bonsAI's settings by asking (three stars)

The feature: common wordings, no AI. Facts with file and line: `C:/Users/still/Documents/BonsAI/.scratch/p118/facts/settings.md`. Read all of it. The card copies
the look of "Keep this as a note?" (`src/features/user-notes/NoteOfferCard.tsx`, drawn as `vCard`).

**Question a1, "You ask for a change. What do you see?"** Example: "make the text bigger", Text size Normal to Large.
- `a1-today`: the AI writes something, and nothing changes.
- `a1-A`, suggested: a small card in place of the AI's answer. It names the setting, what it is now and what it becomes. Buttons "Change it" and "Leave it",
  and under them a quieter "Ask the AI instead". After "Change it" the drawing's own text really gets bigger, and one line stays: "Text size is now Large." with "Undo".
- `a1-B`: it changes at once, with the same line and "Undo". No question first.
- Views on A: "Text", "Spoilers" ("hide more spoilers": How much to hide, Default to Hide more), "Two fit" (a wording that fits two settings: the card lists both),
  "Kids lock" ("show me the spoilers": with the lock on the card only takes you there).

**Question b1, "You ask where something is."** Example: "where is the microphone?"
- `b1-today`: the steps the AI gives are Steam's, not bonsAI's. Take real words from the evidence if you find them (search the test-evidence folder for "language"), else say it is an example.
- `b1-A`, suggested: a card says where it is ("Voice input is on the Settings tab.") with "Take me there" and "Ask the AI instead". A press shows the real place, opened, with the row lit.

Settled, to say on the page: the highlight starts on "Leave it", so a press by habit changes nothing. It covers Text size, Suggestion chips, both spoiler settings,
Auto or Quick, Answer as a character, Picture quality and Answer language. Permissions, downloads, clearing, the Kids lock and the PC's address are never changed this way:
the card only takes you there. The card comes only when your whole sentence is the request, so "turn off the lights in the reactor" still goes to the AI. "No spoilers please"
gets this card, not the note card it gets today. A chat you open again shows the line with what was changed, without "Undo". English only at first. It works while the AI is off.

## Tab 2, "No answer": when the AI is silent (two stars)

Facts: `facts/screen.md` in the same folder, the first, second and sixth blocks, and its part (2). Pictures: `plan114-B7F-NB-SILENT*.png`, `plan114-B7F-NB-PC*.png`.

**Question a2, "The AI on your Deck does not answer. What does the button say?"** On the AI tab.
- `a2-today`: "Install Ollama", though it is installed, and a line that sends you to a "Starter setup" that no longer exists.
- `a2-A`, suggested: "Repair the AI", with a help line that says what it does and that your models stay. **Check in the code that the same press really repairs and keeps models.** If not, say so and draw what is true.
- `a2-B`: "Update the AI", the name the button has when the AI answers.

**Question b2, "Nothing of an answer arrived. What does the chat say?"**
- `b2-today`: "Ollama request failed for model … Check the Deck plugin log." in the code's exact words. A second view: the raw "RPC timeout after …" text.
- `b2-A`, suggested: "No answer arrived. The connection to the AI was lost." and a button "Ask again" under it.
- `b2-B`: the same words with "Press the round arrow on your question to ask again.", no button.
- Views: "AI on the Deck", "AI on a PC".

Settled: raw texts such as "RPC timeout after 13000ms" become plain words everywhere, also in the AI models box ("Could not list models. The PC did not answer.").
An AI that answers with an error is called broken, not silent. While bonsAI restarts the AI, the light is amber (picked on board 21).

## Tab 3, "AI models": three small things in that box (one star)

Facts: `facts/screen.md`, the third and fourth blocks and "At Text size Large the AI models box cuts a long model name". Pictures: `plan114-B7F-NB-SILENT-qmark.png`,
`plan114-B7I-STOP-FACE*.png`, `plan117-N-AI-MODELS-BOX*.png`.
- **a3, the "?" pop-up:** `a3-today` cut with dots. `a3-A`, suggested: "The AI did not answer. Not known if installed." or shorter, measured so that it fits.
- **b3, a community copy in the PC's list with "Open source only" on:** `b3-today` looks usable and has a place number. `b3-A`, suggested: the same tag, dimming and note as on the Deck's rows.
- **c3, a long name at Large text:** `c3-today` "gemma4:e2b-it-…". `c3-A`, suggested: two lines in the same row height. `c3-B`: smaller letters. Measure whether five whole rows still show, which is the maintainer's own bar.

## Tab 4, "Picture": your question had a screenshot (one star)

Facts: `facts/screen.md`, the fifth block. Nothing in the question's bubble shows it today. No small copy of the picture is kept, so never draw a real thumbnail.
- `a4-today`. `a4-A`, suggested: a small picture sign beside the words. `a4-B`: a grey line "1 screenshot" under the words.
- Views: the newest question, an older one, two pictures. Show with a question of one line and one of three lines.

## Tab 5, "Secrets": what a button or an answer can give away (two stars)

**a5, the button after you name somebody.** After you typed "Theseus" once, a "How do I beat Theseus?" button stands above the box after nearly every answer. Naming somebody unlocks the name
(a locked rule), but "beat" tells more. Evidence: `plan114-BG-STORY-BUTTONS*.png` and `.json`. The words: `src/features/preset-carousel/` and the back end's button maker, find them.
- `a5-today`. `a5-A`, suggested: "Tell me about Theseus". `a5-B`: no button about a person until you ask how to beat them.
- Settled: a boss you already asked how to beat keeps today's button.

**b5, a question about how a story turns out.** The facts and the ways to draw reach you by message.

## Tab 6, "Which game": where an answer comes from (two stars)

Facts: `facts/ai-words.md` in the same folder, "Find 14", "Find 12" and the achievement block.
- **a6, you ask about another game than the one running.** "How do I beat the first troll in God of War?" beside Hollow Knight. `a6-today`: the answer is about Hollow Knight's first boss, and says nothing about it
  (cover the boss as the plugin does). `a6-A`, suggested: the answer is about God of War, and a line under it says that there are no notes for that game. Use an answer that claims little: the board must not teach a wrong fact.
- **b6, the game notes are switched off.** `b6-today`: nothing says that the answer is from the AI's memory. `b6-A`, suggested: one grey line, only under questions about a game. `b6-B`: stay as it is.
- **c6, an answer about an achievement.** `c6-today`: the line says it is all the AI's own knowledge, though what the achievement asks for came from Steam. `c6-A`, suggested: a line that says which half is which. Exact words of today: `py_modules/backend/knowledge/kb_not_in_notes_notice.py`.

## Tab 7, "Folder": the exact Proton folder (two stars)

People who ask how to delete a game's Proton data get a line that says how to find the folder. The code can name the exact one (commits `b347ac709`, `195e4b159`, `8d2d65014` on the branch `p117-dl-exact`:
`git show p117-dl-exact:py_modules/backend/answer/proton_data_advice.py`), but it could name the wrong game's folder, and saves are inside. So it needs a question first.
- `a7-today`: today's line, word for word from `py_modules/backend/answer/proton_data_advice.py` in this copy.
- `a7-A`, suggested: under the answer a card asks "Look up the folder of Hollow Knight?", with the game's name large, "bonsAI reads Steam's list of games. Nothing is deleted.", "Look it up" and "Another game". After the press the exact folder and the
  backup words show. "Another game" leaves today's line.
- `a7-B`: stay as it is.
- Settled: bonsAI never deletes anything itself. A game you added yourself never gets a folder named.

## Tab 8, "Kids lock": should it cover two model switches? (one star)

Today Steam's parental controls keep all permissions off, but not "Use models bonsAI does not know" and "Open source only" (`src/features/models/ModelRoutingAdvancedPanel.tsx`, `src/features/permissions/useKidsLock.ts`,
picture `plan117-C4-LOCK-TABS-PERM-KIDS*.png`).
- `a8-today`: both can be switched. `a8-A`, suggested: both grey, with the words the Permissions rows already use under the lock.
- Settled: a model chosen before the lock keeps working.

## Tab 9, "Sum up": where you are after the press (one star)

After a long answer you press "Sum up this chat". The line that says it is working stands far below what you see (`src/features/chats/sum-up/`).
- `a9-today`: you see nothing happen. `a9-A`, suggested: the chat moves down to the line, once, and stays there. `a9-B`: the chat stays, and the button itself says "Summing up…" and then "Summed up".
- Each has a "Show me" button that plays the press.

## Hand back

The option ids with the suggestion, every new word, what a card shows that the code cannot do today, anything in the facts you found to be wrong, and the pictures you looked at. Your whole reply is the report.
