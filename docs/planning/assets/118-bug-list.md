# Plan 118: the one list

Written 2026-12-25 for [plan 118](../118-bugs-first-and-settings-by-asking.md) by a script, so that the numbers are counted. Causes: [the facts](118-bug-facts.md). How each is built: [the work packages](118-lane-briefs.md).

**161 entries:** 91 from the main roadmap, 13 from the notes roadmap, 44 seen on the last test builds of 0.7.0, 13 found while checking.

| What happens | How many |
|---|---|
| Build | 112 |
| Build after your pick | 1 |
| The Deck looks first | 19 |
| A test decides | 8 |
| Close on paper | 7 |
| Leave as it is | 9 |
| Only you | 1 |
| The 0.7.0 chat | 4 |

**Where from:** M main roadmap, K notes roadmap, F seen on test builds 4 to 12, N found on 25 December while checking.

**The first half** (68 entries) is packages 1, 2, 3, 4, 5, 6, 7, 8, 14, 15, 16, 18, 21, 27, 29, 32, 37. The rest is the second half (72).

## 1. The power line

| What a person notices | From | What happens |
|---|---|---|
| An empty power block stays in the finished answer as a code box | N | Build |
| The raw power line can be read while an answer is written | F | Build |

## 2. Cover marks

| What a person notices | From | What happens |
|---|---|---|
| A closing mark stuck to a word can leave hidden words readable | M | Build |
| A cover on a bullet, then a lone mark, can leave words readable | M | Build |
| A sentence beside a second mark is missing when you open a cover | M | Build |

## 3. The live screen

| What a person notices | From | What happens |
|---|---|---|
| Words and a cover leave the live screen until the answer ends (rest of the broken marks) | M | Build |
| Finished words vanish behind "Code block incoming..." and the page jumps | F | Build |
| Scraps of a hidden mark show for a moment | F | Build |

## 4. Broken choice lists

| What a person notices | From | What happens |
|---|---|---|
| A broken choice list in a plain question swallows the rest of the answer | F | Build |
| An answer that is only an unfinished choice menu says "No response text." | M | Build |

## 5. Status marks

| What a person notices | From | What happens |
|---|---|---|
| A stray first line "Checking Hollow Knight about ..." | F | Build |
| A misspelled closing mark stays readable | M | Build |
| With a broken status mark the words show only when the answer ends | M | Build |

## 6. Names of bosses

| What a person notices | From | What happens |
|---|---|---|
| Asking about a place counts as naming its boss | N | Build |
| "Hornet" does not match "Hornet in Greenpath" | M | Build |
| "Stuck" and "better" are taken for names | M | Build |
| A boss's name is covered on the buttons but not in a list's title or steps | M | Build |
| The AI is told about buttons that never come in Quick | M | Build |

## 7. The question box

| What a person notices | From | What happens |
|---|---|---|
| Buttons that fill the question box write over typed words | M | Build |
| Of two crash questions one after the other, only one is kept | M | Build |
| A second question that is refused drops a waiting crash question | M | Build |
| Stop before any words hands the question back without its picture | M | Build |
| A strategy choice sends the picture in the box, not its own | M | Build |
| The same words asked again can send an older question's picture | M | Build |
| With a voice recording running, the highlight comes late | M | Build |
| A question turned away as busy is cleared from the box | N | Build |
| A choice button and the round arrow do not stop a running recording | N | Build |

## 8. Crash and boss words

| What a person notices | From | What happens |
|---|---|---|
| "Hollow Knight closed by itself" is not seen as a crash | M | Build |
| "Watcher knights are destroying me" gets an ordinary answer | M | Build |
| Boss and place questions often come without "Where are you at?" (1 of 3) | F | A test decides |

## 9. Deck or game

| What a person notices | From | What happens |
|---|---|---|
| Five small gaps in telling a Deck question from a game question | M | Build |

## 10. What a chat remembers

| What a person notices | From | What happens |
|---|---|---|
| "What else can I try?" loses the last exchange beside another game | M | Build |
| A summed-up chat hands its summary over after a game change | M | Build |
| "Which of the two is harder?" is not answered | M | A test decides |
| Crash answers in one chat repeat each other | M | A test decides |
| A short answer is copied whole into the next two | F | A test decides |

## 11. What the AI is told

| What a person notices | From | What happens |
|---|---|---|
| "Where is the key?" is answered about the plugin's own screen | M | Build |
| The AI reads "Local knowledge base" over the notes, and answers keep saying it | M | Build |
| "copy the ..." counts as a backup, whatever is copied | M | Build |
| The Deck's power range leaks into game answers | M | Build |
| A kept note ("never use spells") is read and ignored | F | A test decides |

## 12. Mods

| What a person notices | From | What happens |
|---|---|---|
| A mod that crashes the game is answered with the Steam overlay | M | Build |
| "A mod broke my game" gets no tips at all | N | Build |

## 13. Highlight after the panel lost its focus

| What a person notices | From | What happens |
|---|---|---|
| Focus lost: a slider's knob shows no highlight | M | The Deck looks first |
| Focus lost: opened reasoning can sit behind the question box | M | The Deck looks first |
| Focus lost: the reason under "Sum up" stays hidden | M | The Deck looks first |
| Focus lost: short hints and covers may be skipped | M | The Deck looks first |
| Left on a row of the Session panel leaves bonsAI | M | Build |
| Focus lost: Up or B out of opened reasoning is likely dead | N | The Deck looks first |
| Focus lost: other tabs move in Steam's big steps | M | The Deck looks first |

## 14. The box's own row and menus

| What a person notices | From | What happens |
|---|---|---|
| Focus lost: after Ask, Down goes to the paperclip | F | Build |
| The paperclip's menu can lose the highlight | M | The Deck looks first |
| The Accent menu starts on Light and moves the page | F | Build |
| Focus lost: Up from the paperclip is likely dead with a character on | N | The Deck looks first |

## 15. The reading place

| What a person notices | From | What happens |
|---|---|---|
| An answer that finishes while you are on another tab loses your place | M | Build |
| Coming back to Main flashes the start, then the end | F | The Deck looks first |
| The hand-over to a whole answer can do nothing | M | Build |
| The page steps back 15 to 34 points while an answer is written | F | The Deck looks first |
| The page moves 107 points at the second Up from the box | F | The Deck looks first |
| Landing on a suggestion can move the answer (29 points) | M | The Deck looks first |

## 16. The step card, and fast presses

| What a person notices | From | What happens |
|---|---|---|
| Up enters the step card at its first step | F | Build |
| After B in that card the highlight is on the wrong button | F | Build |
| Left from the question while an answer is on its way leaves bonsAI | M | Build |
| A second fast press opens the keyboard | M | The Deck looks first |

## 17. Search

| What a person notices | From | What happens |
|---|---|---|
| After Cancel on the download bar the highlight goes to "All games" | M | Build |
| Search lands on the section line, not on the switch (fourteen rows) | M | Build |

## 18. AI tab and AI models box

| What a person notices | From | What happens |
|---|---|---|
| While the AI is silent the button reads "Install Ollama" | M | Build |
| A broken AI reads "no answer" for good | M | Build |
| "Ollama request failed for model ..." in the chat | M | Build |
| A raw timeout text in the AI models box and elsewhere | M | Build |
| The "?" pop-up in the AI models box is cut | M | Build |
| A community copy in the PC's list has no tag | M | Build |
| At Large the AI models box cuts a long name | M | Build |
| The light stays green while the AI is restarted | M | Build |
| An AI on the Deck that answers partly is told "Check PC IP" | N | Build |
| A message names "Starter setup", which no longer exists | N | Build |
| The connection line's reason is cut on the Deck | N | Build |

## 19. Show details and note cards

| What a person notices | From | What happens |
|---|---|---|
| Show details prints code words | M | Build |
| "KB: off" in Show details | F | Build |
| "Desktop_mode" and "Steam_input" on note cards | F | Build |
| "Show details" still names Speed, Strategy and Expert | F | Build after your pick |

## 20. Small looks

| What a person notices | From | What happens |
|---|---|---|
| Used-up choices and "Suggest as a tip" do not look grey | M | Build |
| The chats menu's highlight is weak on a grey row | M | Build |
| The memory warning contradicts itself by rounding | M | Build |
| A setup pop-up you closed can still save its address | M | Build |
| A very long paragraph that starts with ** is one single stop | M | Build |
| Raw "$\rightarrow$" in an answer | F | Build |
| "Well done." is half hidden, and a step ends in dots | F | Build |
| "Clear cache..." opens a box with another name | F | Build |
| The scramble effect's random letters can spell real words | F | Build |
| The highlight on Update touches the lines above and below | F | Build |
| A license heading still says "Game notes and the knowledge library" | F | Build |
| The title of the library's download card may be cut | F | The Deck looks first |
| Six small measures may be taken while bonsAI is hidden (margins, long chips, the box with old words) | F | The Deck looks first |

## 21. Waiting times

| What a person notices | From | What happens |
|---|---|---|
| "The first time takes a minute or two" after the first time | M | Build |
| The time shown beside a heavy game is far too short | F | Build |
| "Show reasoning · 1 s" flashes at the end | M | Build |

## 22. Suggestion buttons

| What a person notices | From | What happens |
|---|---|---|
| Old note buttons after the notes were off | M | Build |
| A boss named in the last chat still counts in a new one | M | Build |
| A suggestion asks how to make it think | F | Build |
| A suggestion asks about "token streaming", which has no switch | N | Build |
| "How do I beat ...?" can give a story away | M | Build |
| The suggestion "What does my model policy allow?" uses an old name | F | Build |

## 23. Pictures

| What a person notices | From | What happens |
|---|---|---|
| A question's bubble never shows that it carried a picture | M | Build |
| The low-memory warning adds nothing for a picture | M | The Deck looks first |
| With no game running, a screenshot lands in the last game's folder | M | The Deck looks first |
| With the AI on a PC, "Close your game" does not help | M | Build |

## 24. Where the highlight comes back

| What a person notices | From | What happens |
|---|---|---|
| The highlight needs almost two seconds after the rename box | M | Build |
| After a language change the highlight is somewhere else | F | Build |
| After one round of every tab nothing had the highlight | M | The Deck looks first |

## 26. Honest lines under an answer

| What a person notices | From | What happens |
|---|---|---|
| An achievement answer hides that Steam gave the fact | M | Build |
| Ordinary questions get no "No close match" line | K | A test decides |
| "Grubfriend" gets the note about the nail | K | Build |
| A bare follow-up after "I have no notes" gets loose notes | K | A test decides |

## 27. Which game is meant

| What a person notices | From | What happens |
|---|---|---|
| A question about another game gets the running game's boss | F | Build |
| God of War typed with no game running is not known | K | Build |
| Two numbered games would be taken for their plain names | K | Build |

## 28. Words of the notes

| What a person notices | From | What happens |
|---|---|---|
| No note for "hit harder" or "get armor back", and British spellings | K | Build |
| "Propulsion Gel" is underlined on "Gel" only | K | Build |
| "Who is ..." in Portal 2 gets a wrong answer | K | Build |
| The AI mixes up Portal 2's gels | K | Build |
| "How do I free up space on my SD card?" says to move games onto the card | K | Build |
| Hollow Knight has no note on Grubs, so the AI calls them enemies | K | Build |
| The False Knight without taking a hit: 3 of 3 answers on the Deck were poor | F | A test decides |

## 29. Story endings

| What a person notices | From | What happens |
|---|---|---|
| A question about how a story turns out can get the answer in plain view | M | Build |

## 32. Board 24's looks

| What a person notices | From | What happens |
|---|---|---|
| "Open Permissions" is always white | M | Build |
| After "Show thinking" the highlight is on the wrong level | F | Build |
| The chosen Speech model is blue, not grey | F | Build |
| "Open source only (recommen..." is cut | F | Build |
| "ready 5 min" is missing at Large | F | Build |

## 33. Tests: the PC's own AI

| What a person notices | From | What happens |
|---|---|---|
| Tests that use this PC's real AI, or a very short limit | M | Build |

## 34. Tests: three gaps

| What a person notices | From | What happens |
|---|---|---|
| Two tests to add (license names, Stop at a second model) | M | Build |
| No test for a chat cut to 200 entries | M | Build |

## 35. Tests: the late highlight

| What a person notices | From | What happens |
|---|---|---|
| The tests put the highlight on too early | M | Build |

## 36. Tidying

| What a person notices | From | What happens |
|---|---|---|
| Leftovers of the D-pad clean-up | M | Build |
| Two leftovers around Auto's saved mode | M | Build |

## 37. Settings by asking

| What a person notices | From | What happens |
|---|---|---|
| Asked where the language or the microphone is, you are sent to Steam | M | Build |

## 39. Saved Deck walks

| What a person notices | From | What happens |
|---|---|---|
| Five saved Deck walks are out of date | M | Build |

## 40. Films, and two leftover Deck checks

| What a person notices | From | What happens |
|---|---|---|
| The README clips look choppy (ten clips, moved here on 25 December) | M | Build |
| A panel first opened on a monitor may run too far down on the own screen beside a game | F | The Deck looks first |

## No package

| What a person notices | From | What happens |
|---|---|---|
| Taking the power line out of an answer can open a cover (cured the same evening) | N | The 0.7.0 chat |
| When the notes are held back from the AI, a boss's name can be read while the answer is written (cured the same evening) | N | The 0.7.0 chat |
| Harmless words readable for 0.75 s before their cover | F | Leave as it is |
| With the notes off, nothing says the answer is from memory | F | Leave as it is |
| One wording in three gets no honesty line | K | Leave as it is |
| A description you typed is erased by the Caveman change | M | Leave as it is |
| An answer over 8 million letters loses its words | M | Leave as it is |
| After a game ends with bonsAI in front, everything sits 1 point low | F | Leave as it is |
| Coming from another Quick Access page, one empty frame can be seen (0.1 s) | F | Leave as it is |
| After a reload the question box moves once by 20 points | F | Leave as it is |
| The page's own size watcher does nothing on the Deck (nobody sees it) | F | Leave as it is |
| Beside a game, no highlight shows until the first press (Steam's own pages do the same) | F | Close on paper |
| The wrong Proton folder in advice about deleting | M | Close on paper |
| The Tank answer was backwards | M | Close on paper |
| "Trying another model" while it is writing | M | Close on paper |
| Random picks a new character for every answer | M | Close on paper |
| Once, bonsAI opened on Settings | M | Close on paper |
| Two notes the AI read backwards | K | Close on paper |
| Two pictures in the docs | M | The 0.7.0 chat |
| The released 0.6.0 on the new Steam | M | The 0.7.0 chat |
| A real child account for the Kids lock | M | Only you |
