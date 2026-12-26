# Plan 110: the drawing briefs for mock-up board 9

Board 9 (`docs/demos/mockup-board-9`) holds the four features of
[plan 110](../110-four-features-and-a-deck-check-wave.md), drawn before any of them is built. Six tabs. One drawer
per feature; each drawer owns only its own files. The code facts are in [110-code-look.md](110-code-look.md): read
your feature's section first, then re-find every word you copy in the code itself.

## Rules for every drawer

1. **Your files only.** Tab N is two files in `docs/demos/mockup-board-9/src/`: `6N-<name>.css` (wrapped in
   `<style>`) and `7N-<name>.js` (ending in one `TABS.push`). Never touch the kit (`../mockup-board-2/src`), the pad
   (`../mockup-board-6/src`), `50-body.html`, `build.sh`, another tab's files, or anything outside the board folder.
   Prefix every name with `b9tN` / `B9TN`. Copy what you need from an older tab's file; do not call another tab.
2. **Learn the pattern from board 8:** `docs/demos/mockup-board-8/README.md` ("Adding a tab"), and one or two of its
   tabs (`68-firstrun.css` + `78-firstrun.js` for several calls on one tab; `67-heavy.css` + `77-heavy.js` for a
   played-out story; `69-models-box.css` + `79-models-box.js` for a list with a D-pad walk). Board 7's
   `73-before-after.js` and `78-share.js` hold the two earlier sketches named below.
3. **True size, real words.** A panel is the plugin's 300-point column in Steam's font and colours, from the kit.
   Words that exist today are copied from the code, character for character; say in the file's header where each
   came from. New words are the ones in this brief. Where a new sentence is longer than about 25 words, show its word
   count under the card.
4. **"Today" is the first card of every call.** Each choice sits beside what is already on that screen (its real
   neighbours at true size), so it can be judged in place.
5. **Everything works by tap.** No keyboard is assumed. A choice about presses has a "Show me" button that plays the
   presses. A stand-in box says what it is and has a Close button. A motion or timing choice plays in slow motion by
   default. Under each card, one line says what to look for.
6. **Everyday words** on the page. No file names, no function names, no session words. A call that no screen shows is
   labelled "you can skip this".
7. **Picks.** Store id `p110-tN`. Option ids are given below (`<call>-<choice>`, for example `a1-A`); a pick's id on
   the page becomes `p110-t1-a1-A`. Each call has its own row of cards with its own Like / Not this buttons, as on
   board 8's tab 8. Mark the recommended card with the small "suggested" mark and one line of why.
8. **Check your tab alone:** `ONLY=N sh build.sh check-tN.html` in the board folder builds a page with only your
   tab. Run `node --check` on your `.js` file, then load the check page in a script (jsdom is in the repo's
   packages) or read it over, and confirm your `TABS.push` runs with no error. **Do not open the Browser pane:** the
   one running the session checks every tab by tap afterwards. Do not publish.
9. **Hand back:** the two file names, each call's option ids, anything you could not take from the code (so the
   README can say so), and anything in this brief that the code contradicts. Never write files with a PowerShell
   redirect; use the Write tool. Start every shell command from the absolute repo path.

## Tab 1 — Searching the web: switching it on (`61-web-on.css`, `71-web-on.js`, store `p110-t1`)

The maintainer chose a real web search with the person's own key (2026-12-05). This tab is the Permissions tab and
what hangs off it. Draw the Permissions tab at true size with its four real rows (`PermissionsTab.tsx`).

**Call a1: the new row and its box.** Options `a1-today`, `a1-A`, `a1-B`.
- Today: four rows, no web row.
- The new row, in the same row style, last in the list: title "Search the web"; small line when off: "Off. Answers
  come from this Deck only."; when on: "On. Questions about what is new are also searched on the web."
- Switching it on opens a box (the plugin's own two-button box: Cancel on the right, the ring starts on Cancel):
  - `a1-A`, short: title "Turn on web search?"; words: "When a question is about something new, like a patch or an
    event, bonsAI sends your question and the game's name to your search service. Nothing else leaves the Deck."
    Buttons "Turn on" and "Cancel".
  - `a1-B`, fuller: the same, then: "Your search key stays on this Deck. Steam's Kids lock switches this off. You can
    switch it off here at any time."
- Suggested: `a1-A`. Show the word count under both.
- Also draw, as a small state strip under the row (no pick): the row under Steam's Kids lock (off, greyed, with the
  tab's real lock banner).

**Call a2: which search services, and where the key goes.** Options `a2-A`, `a2-B`, `a2-C`.
Under the switch, once it is on, the row grows a small set-up part:
- `a2-A`, Ollama's search only: one row "Search key" reading "Not set"; pressing it opens Steam's keyboard (a
  stand-in box with a Close button); afterwards it reads "Key saved · ends in 4f2a" with a "Remove" button. Small
  line: "Free with an Ollama account."
- `a2-B`, Ollama's search or your own search server (suggested): a row "Search with" that switches between "Ollama
  (free account, a key)" and "My own search server (an address, no key)". With the second, the row under it is
  "Server address" (for example `192.168.1.20:8888`), typed the way the PC's address is typed on the Ollama tab
  today; small line "For people who run SearXNG on a PC at home."
- `a2-C`, the same as B plus a third service: "Tavily (1,000 free searches a month, a key)".
- Under the cards, one plain note, not a card: "Brave's search is left out: it now needs a payment card."
- Why B is suggested: one service most people can use for free, and one that needs no account at all and that the
  test rig can check from start to finish.

**Call a3: how a key gets onto the Deck.** Options `a3-A`, `a3-B`, `a3-C`.
- `a3-A`: typed with Steam's keyboard (show the keyboard stand-in and "about 40 characters, once").
- `a3-B`: read from a file: a button "Read key from file", with the line "Put your key in a file named
  web-search-key.txt in bonsAI's folder, from Desktop mode or a PC." After the read: "Key saved · ends in 4f2a. The
  file was deleted."
- `a3-C`, both (suggested): the typed row, with "Read key from file" as a smaller second button.
- The key is never shown in full anywhere. Draw that: the saved state shows only its last four characters.

**Call a4: Steam's own news, with no key.** Options `a4-A`, `a4-B`.
- `a4-A` (suggested): with Web on and no search key yet, bonsAI still reads Steam's own news page for the running
  game (patch notes and announcements). The row's small line reads "On. Steam news only, until a search service is
  set up."
- `a4-B`: no key, no web: the small line reads "On, but not set up yet. Add a search service below."
- What to look for: A works for everyone the moment the switch is on, and only the game's number leaves the Deck.

## Tab 2 — Searching the web: while it answers (`62-web-answer.css`, `72-web-answer.js`, store `p110-t2`)

The Main tab at true size, with a game running (Deep Rock Galactic: Survivor) and the question "What changed in the
latest patch?". Take the status line, the bubble, the turn header and Show details from the code.

**Call a5: the line while it searches.** Options `a5-A`, `a5-B`. A "Show me" plays: the question is sent, the line
shows for two seconds (slowed), the answer arrives. Stop is on screen the whole time and ends it at once: play that
too ("Show me Stop").
- `a5-A` (suggested): "Searching the web…", in the same place and style as today's "Searching knowledge base…".
- `a5-B`: the line names what is sent: "Searching the web: deep rock galactic survivor patch…" (it wraps to two
  lines; show that).
- State strip (no pick): the search takes too long. After eight seconds the line becomes "The web did not answer in
  time. Answering from this Deck." and the answer follows.

**Call a6: the mark on an answer that used the web.** Options `a6-today`, `a6-A`, `a6-B`.
- `a6-today`: nothing on the bubble; only Show details tells.
- `a6-A` (suggested): one small line at the bubble's foot: "From the web · today 3:42 pm".
- `a6-B`: a small "Web" mark in the turn's header row, beside what is there today.

**Call a7: Show details.** Options `a7-A`, `a7-B`. A new chip "Web · 3 pages" beside the real chips; opened, it
reads "Searched for: deep rock galactic survivor latest patch", then one row per page.
- `a7-A` (suggested): each row is the page's title, the site's name and "read today 3:42 pm".
- `a7-B`: the same plus the full address under each title (it wraps to two or three lines at this width; show that).
- Use three believable rows: Steam's news post "1.2 - Patch & Steam Awards season" (store.steampowered.com), a wiki
  page, and a forum thread.

**Call a8: when the web gives nothing.** Options `a8-A`, `a8-B`.
- `a8-A`: nothing is said; the answer comes from the Deck as today.
- `a8-B` (suggested): one quiet line in Show details: "Web: no answer in time, so this came from this Deck only."

**Call a9: when a search runs at all.** Options `a9-A`, `a9-B`. Pressable: three example questions as buttons; a
press plays what happens.
- `a9-A`, as agreed in July: by itself, only when the question looks like it is about now ("What changed in the
  latest patch?" searches; "How do I beat the Dreadnought?" does not; "Is there an event this week?" searches).
- `a9-B` (suggested): the same, and a question that says "search the web" always searches ("Search the web: best
  build for the Driller").
- Label under the row: a search uses one of your searches with your search service each time.

## Tab 3 — Auto mode: where it lives (`63-auto-where.css`, `73-auto-where.js`, store `p110-t3`)

The Main tab's ask bar with the mode chip and its open menu, from `MainTabUnifiedAskBar.tsx` and
`MainTabAskModeMenuPopover.tsx`, with the real hints (`askModeHints.ts`) and colours (`askMode.ts`). Every card is
pressable with the pad: open the menu, move, pick.

**Call b1: the shape.** Options `b1-today`, `b1-A`, `b1-B`, `b1-C`.
- `b1-today`: the menu with Speed, Strategy, Expert.
- `b1-A` (suggested): a fourth line in the menu, first in the list: "Auto", hint "bonsAI picks for each question".
  The chip reads "Auto".
- `b1-B`: no change to the menu; a switch on the Settings tab, "Let bonsAI choose the mode", and while it is on the
  chip reads "Auto" and its menu's three lines are greyed with one line "Auto is on in Settings".
- `b1-C`: A, and a small list on the Settings tab, "What Auto may do", with two switches that start on: "Pick the
  mode for each question" and "Use a small model when memory is short".
- Why A is suggested: Auto sits where people already choose, and picking Speed, Strategy or Expert by hand is how
  you take over again. C becomes worth it when Auto can do more.

**Call b2: Auto's colour and the chip's words.** Options `b2-A`, `b2-B`, `b2-C`.
Each mode has its own colour today; Auto needs one that is none of them.
- `b2-A` (suggested): Steam's highlight blue (`#9ce7ff`); the chip always reads "Auto".
- `b2-B`: a soft violet (`#c4b5fd`); the chip always reads "Auto".
- `b2-C`: the chip reads "Auto" until it has picked, then shows the pick in that mode's own colour: "Auto ·
  Strategy".
- What to look for: C tells you the pick without opening anything, but the chip changes by itself.

## Tab 4 — Auto mode: what you see when it decides (`64-auto-decides.css`, `74-auto-decides.js`, store `p110-t4`)

**Call b3: how an answer says what Auto picked.** Options `b3-A`, `b3-B`. The Main tab with one answered question
("How do I beat the Dreadnought?").
- `b3-A`: only in Show details: a chip "Auto · Strategy" that opens to "Auto picked Strategy: this reads like a boss
  question."
- `b3-B` (suggested): the same chip, and a small mark in the turn's header row: "Auto · Strategy".

**Call b4: memory is short, Auto is on.** Options `b4-today`, `b4-A`. Pressable story with "Show me".
- `b4-today`: the low-memory warning in full, with "Ask anyway" (the real words, with the numbers 6,601 MB free and
  5,872 MB needed).
- `b4-A` (suggested): no warning. The answer arrives from the small model, with one line at the bubble's foot:
  "Answered with the small model. The game is using most of the memory." Show details names the model.

**Call b5: memory is short, Auto is off: the warning offers Auto.** Options `b5-today`, `b5-A`, `b5-B`, `b5-C`.
- `b5-today`: the warning with one button, "Ask anyway".
- `b5-A`: two buttons side by side, "Switch to Auto" first, then "Ask anyway". The ring lands on "Switch to Auto".
- `b5-B`: the two buttons stacked, "Switch to Auto" on top.
- `b5-C` (suggested): B, with the warning's words trimmed to: "Not enough free memory to start the AI beside this
  game. Auto can answer with a smaller model. Asking anyway may freeze the Deck." Show both word counts.
- Pressing "Switch to Auto" in the played story: the chip turns to "Auto" and the same question is answered by the
  small model.

**Call b6: the small model is not on the Deck yet.** Options `b6-A`, `b6-B`.
- `b6-A` (suggested): picking Auto, or pressing "Switch to Auto", opens a box: "Auto needs a small model (1.4 GB).
  Download it now?" with "Download" and "Not now". "Not now" keeps Auto on: it still picks the mode, and the
  low-memory warning shows as today until the model is there.
- `b6-B`: no box. Auto starts at once, and one line under the mode menu reads "Small model missing (1.4 GB)" with a
  "Download" button.
- The size is the candidate's download size; the real model is picked by a test on the Deck. Say so in small print.

**Call b7: seven ideas for later.** Options `b7-1` to `b7-7`; each card has three buttons, "Build now", "Later",
"Never" (ids `b7-1-now`, `b7-1-later`, `b7-1-never`, and so on), and a one-picture story of what you would see. Under
each, one line on what it needs first.
1. **"Not really" answers again, one step up.** After "Not really", Auto asks again with the next mode up and says
   so. Needs: bonsAI to read those presses, which nothing does today.
2. **Use the PC's AI when the Deck is short of memory.** Needs: a quiet check that the PC still answers.
3. **Shorter answers while a game runs,** with "Show the full answer" one press away.
4. **Hold the question until the game closes,** then answer and show a notice. Needs: a way to keep a question
   waiting.
5. **A quick answer now, a better one later:** the small model answers; when memory frees up, a notice says "A better
   answer is ready". Needs: the same waiting list.
6. **Learn per game:** if your questions for a game keep needing Strategy, Auto starts there for that game.
7. **Small model on battery, the big one when plugged in.** Needs: a read of the battery, which nothing does today.
- All seven start on "Later"; version one is calls b1 to b6.

## Tab 5 — The memory bar (`65-membar.css`, `75-membar.js`, store `p110-t5`)

The Ollama tab at true size around the "Keep models loaded" row, with today's bar (`OllamaMemoryBar.tsx`,
`useOllamaMemoryBar.ts`). Board 7's sketch is the starting point (`73-before-after.js`, `b7bSplitIdeaCard`).
Example numbers: bonsAI's AI 5.9 GB, the game (Deep Rock Galactic: Survivor) 3.3 GB, Steam and the Deck 2.8 GB, free
2.8 GB, of 14.8 GB. The whole bar stays one button: A frees the AI's memory, as today.

**Call c1: the look.** Options `c1-today`, `c1-A`, `c1-B`, `c1-C`. Under each card, its height in points beside
today's 39.
- `c1-today`: "AI in memory: 5.9 GB" and the thin single-colour bar.
- `c1-A`: a head line "Memory: 12.0 of 14.8 GB in use", a thicker bar in four colours, and a key of four rows, one
  per part, each with its colour, name and size.
- `c1-B` (suggested): the same bar and head line, with the key in two columns of two.
- `c1-C`: the bar and one line under it: "AI 5.9 · game 3.3 · Steam and the Deck 2.8 · free 2.8 GB".
- Colours: the AI `#77c4da`; the game `#f0a35e`; Steam and the Deck `#5c6573`; free as soft green stripes. Never
  the Speed green or the Expert red.

**Call c2: other states of the bar you picked.** No pick except the last row. A row of buttons that switches the
example on cards A, B and C at once: "A game is running" (four parts), "No game" (three parts), "The AI is not
loaded" (its part is empty; the head line still shows), "Freeing memory…" and "Freed 5.9 GB · next answer about 8 s
slower" (today's real words).
- The one pick, options `c2-A`, `c2-B`: with "Read game & screenshot context" off, or under the Kids lock: `c2-A`
  (suggested) the game is folded into one part, "Everything else 6.1 GB"; `c2-B` the game's part is still drawn and
  sized, but named only "A game".

**Call c3: "give more to bonsAI".** Options `c3-today`, `c3-A`, `c3-B`. Shown when free memory is less than the AI
needs.
- `c3-today`: nothing more.
- `c3-A` (suggested): one line under the bar: "To give bonsAI more: close the game, or pick a smaller model."
- `c3-B`: the line, and a button "Pick a smaller model" that opens the AI models box.
- Say on the page, plainly: bonsAI cannot take memory from a running game.

**Call c4: the same bar inside the low-memory warning.** Options `c4-now`, `c4-later`. One card: the warning bubble
with a small four-colour bar above its words, so the warning shows why. Buttons "Build now" and "Later"; suggested
"Later".

## Tab 6 — A notice after a Steam screenshot (`66-shot-notice.css`, `76-shot-notice.js`, store `p110-t6`)

Start from board 7's drawing (`78-share.js`, `b7t6NoticeCard`; styles in `68-share.css`): the whole Deck screen with
a game and the notices in the corner. It must still play with "Show me" in slow motion.

**Call d1: the words.** Options `d1-A`, `d1-B`.
- `d1-A` (suggested, the drawing the maintainer liked): Steam's "Screenshot taken", then bonsAI's notice with the
  logo, "bonsAI", and "Ask bonsAI about this screenshot".
- `d1-B`: the same with shorter words: "Ask about this screenshot".
- Say under the cards: Steam shows its own notice first; bonsAI's follows about a second later and stays about five
  seconds.

**Call d2: the switch, and how it starts.** Options `d2-off`, `d2-on`. Draw the switch where the plugin's other
notice switches live (find the reply-ready notice's switch in the Settings tab and put this one right after it; say
in your report where that is). Words: "Offer to ask about new screenshots"; small line "A notice after each Steam
screenshot. Needs 'Read game & screenshot context'."
- `d2-off` (suggested): it starts off. Nobody gets a second notice on every screenshot without asking for it.
- `d2-on`: it starts on.
- State strip (no pick): with "Read game & screenshot context" off, the switch is greyed with the line "Turn on
  'Read game & screenshot context' first."

**Call d3: what a tap on the notice does.** Options `d3-A`, `d3-B`. Pressable with "Show me": the tap, the Quick
Access Menu opening on bonsAI's Main tab.
- `d3-A`: the picture is offered in the suggestion chips' place, as today's offer ("Attach the screenshot you just
  took"); Up, then A attaches it.
- `d3-B` (suggested): the picture is already attached, with its Remove button, and the ring is on the question box.
  The tap was the yes.

**Call d4: when no notice shows.** Options `d4-A`, `d4-B`. A played story, three screenshots taken within ten
seconds.
- `d4-A` (suggested): one notice for the burst, about the newest picture; and no notice at all while bonsAI's panel
  is open (the offer is already there).
- `d4-B`: a notice for every screenshot.

## Tab 7 — Second look: four cards redrawn from the maintainer's notes (`67-second-look.css`, `77-second-look.js`, store `p110-t7`)

Added 2026-12-06, after the maintainer picked on tabs 3 to 6 and left notes. Four cards did not do their job: two
did not show their difference, one raised a question, and one drew a request for a new mix. This tab draws those four
again. Prefix `b9t7` / `B9T7`. The tab's name in the bar: "Second look". Its opening lines say, in everyday words:
"You left notes on four cards. Here they are again, drawn so the difference shows."

**Two changes to the rules for this tab only.** (1) Tab 7 **may call** the drawing functions that tabs 3 to 6 define
(the page is one script), because it redraws their cards; it never edits their files. So it is checked with the
**whole** board (`sh build.sh check-all.html`, no `ONLY`), not alone. (2) No card may differ from its neighbour in a
way that takes hunting: every pair sits side by side in one card, and a **"Show the difference"** button (on at the
start) outlines the one place that differs, in both panels, with a slow pulse. One line under the pair says the
difference in words.

**What the maintainer picked and wrote** (their words, from the page's store):
- b2: liked `b2-B` (violet) and `b2-C` ("Auto · Strategy" after a pick). Note on b2-C: "When will Auto change modes?
  Could it change modes mid conversation? Can you give me a list of most likely scenarios".
- b3: no pick. Note on b3-B: "I don't see the difference between option A and B".
- b5: liked `b5-A` (two buttons side by side). Note on b5-A: "Message is too wordy. Anyway we can have an option like
  C, but also visual, work in the memory bar we're building?" Note on b5-C: "This wording is better than A and B".
  On tab 5 they liked `c4-now` (the bar inside the warning) and `c1-A` (the bar with a key of four rows).
- d2: liked both `d2-off` and `d2-on`. Note on d2-on: "No idea the difference between A and B".
- d1: liked `d1-B`, so the notice's words on this tab are "Ask about this screenshot".

**Call b2 again: the Auto button over one chat.** Options `b2-B`, `b2-BC`. This card answers the maintainer's
question by playing it. One chat with Auto on, played question by question with a "Next question" button and a
"Show me" that plays them all slowly. Two panels side by side, the same chat, differing only in the button in the
question box:
- `b2-B`: the button is violet (`#c4b5fd`) and always reads "Auto".
- `b2-BC`: violet "Auto" until the first answer; after each answer it reads "Auto · <mode>" in that mode's own colour,
  and stays so until the next answer. A new chat starts on "Auto" again.
- The chat, in this order (questions and reasons from `110b-lane-briefs.md`, lane AA; the reason is what Show details
  will say):
  1. "Can I pause during a run?" → Speed. "This reads like a quick question."
  2. "How do I beat the Dreadnought?" → Strategy. "This reads like a boss question."
  3. The choice button "I'm at: the bridge" under that Strategy answer → Strategy. "This carries on a Strategy
     answer."
  4. "thanks, that helped!" → Speed. "This reads like a quick question."
  5. "The game crashes on launch since the last update." → Expert. "This reads like a crash or log question."
  6. "Give me the full build for the Gunner, every upgrade in order." → Expert. "You asked for every detail."
- Beside the two panels (a page element, plainly not part of the plugin), a list titled "What Auto picked, and why"
  that fills in one row per question as the chat plays: the question, the mode in its colour, the reason.
- Under the card, in words: "Auto reads each question by itself, so the mode can change from one question to the next
  in the same chat. It never changes in the middle of an answer. A mode you pick by hand turns Auto off until you
  pick Auto again."
- Suggested: none; the maintainer liked both. Say what to look for: "With B the button never changes. With B + C it
  tells you the last pick without opening anything, and changes by itself after an answer."

**Call b11 (new): a short follow-up.** Options `b11-A`, `b11-B`. The same chat after question 2's Strategy answer;
the person types "And its second phase?". Two panels side by side:
- `b11-A`: each question is read by itself. This one has no boss word, so it goes to Speed and gets a short answer.
  (This is what the rules do as written today.)
- `b11-B` (suggested): a short follow-up that leans on the last answer stays in that answer's mode, so it stays in
  Strategy, with the reason "This carries on the last answer."
- The answers are examples; draw the Speed one as two short lines and the Strategy one with its steps, so the
  difference is the answer's shape, and outline the mode mark too.

**Call b3 again: where you see what Auto picked.** Options `b3-A`, `b3-B`. One card, two panels side by side, Show
details **closed** in both, the same answered question ("How do I beat the Dreadnought?").
- `b3-A`: nothing on the question or the answer says the mode. You open Show details to learn it.
- `b3-B`: the question's row carries the small mark "Auto · Strategy" (tab 4's `b9t4-tag`). Show details still says
  why.
- "Show the difference" outlines the mark in B and the same empty place in A. Add a 2× close-up of that corner under
  each panel, labelled "close-up". A "Show details" button under each panel opens it, to show both have the same chip
  there.
- Suggested: `b3-B`. One line: "If you pick the button that names the last pick (b2, B + C), this mark is what still
  tells you the mode of older answers."

**Call b5 again, with the memory bar: the low-memory warning as asked.** Options `b5-today`, `b5-X1`, `b5-X2`. Auto
is off, memory is short. Start from tab 4's `b9t4MemPanel` and tab 5's `b9t5WarnBar`.
- `b5-today`: today's full warning and one button, for comparison.
- `b5-X1`: a small bar at the top of the warning, then b5-C's short words ("Not enough free memory to start the AI
  beside this game. Auto can answer with a smaller model. Asking anyway may freeze the Deck."), then "Switch to Auto"
  and "Ask anyway" **side by side**, the ring landing on "Switch to Auto".
- `b5-X2`: the same bar; the words cut to what the bar does not already say: "The AI does not fit beside this game.
  Asking anyway may freeze the Deck."; the same two buttons side by side.
- **The bar** (one example for all three cards, Deep Rock Galactic: Survivor, total 14.5 GB): the game 4.4 GB, Steam
  and the Deck 3.5 GB, free 6.6 GB. Under or on the free part, two marks that show the point at a glance: "the AI
  needs 5.9 GB" (too much: bonsAI keeps 2 GB free for the game) and "Auto's small model needs 2.0 GB" (fits). Tab 5's
  colours. Try the key as one wrapped line first (tab 5's c4 drawing); if it reads badly at 300 points, a key of
  short rows. The page measures each warning bubble's height and prints it under the card beside today's, and
  measures that the two buttons fit side by side in Steam's font.
- A state strip, no pick: (i) Auto is already on but the small model is not downloaded, or the question has a
  picture: the same warning with the bar and **one** button, "Ask anyway"; (ii) "Read game & screenshot context" is
  off: the bar shows "Everything else 7.9 GB" in place of the game and Steam's parts.
- Pressing "Switch to Auto" plays what tab 4 plays: the button turns to "Auto" and the small model answers.
- Suggested: `b5-X1`. "Asking anyway may freeze the Deck." stays in every option: it is the safety line.

**Call d2 again: the notice's switch, on the day the update arrives.** Options `d2-off`, `d2-on`. The two cards on
tab 6 drew the same switch and differed only in where it started, which did not show. Draw it as a story instead,
two columns side by side, each the whole Deck screen from tab 6 with a game running: "The update has just arrived.
You have not opened Settings. You take a screenshot."
- `d2-off` (suggested): Steam's "Screenshot taken" shows, and nothing else. Under it, small: the switch as it sits
  after the update, off, and "To get the notice: Settings, then switch it on."
- `d2-on`: Steam's notice, then bonsAI's "Ask about this screenshot", after every screenshot from the first day, for
  everyone who already has "Read game & screenshot context" on. Under it: the switch, on, and "To stop it: Settings,
  then switch it off."
- "Show me" plays both columns together in slow motion. One line under the pair: "The switch is the same either way
  and you can flip it at any time. The pick is only how it starts."

## Tab 8 — The warning, simpler: the low-memory warning a third time, and b4 again (`68-warning-simpler.css`, `78-warning-simpler.js`, store `p110-t8`)

Added 2026-12-06, after the maintainer picked on tab 7. Four of its five calls are settled (b2-B, b11-B, b3-A,
d2-off). The fifth, the low-memory warning, was turned down twice: "Not this" on `b5-today` and on `b5-X1`, and on
`b5-X2` this note (their words, from the page's store):

> "All of this is too complex. I think we can use the memory bar, but we need to simplify it more. A sentence or two
> first, visualizations at the bottom of the response. Maybe show an overflow on the bar"

So this tab draws that one warning again, much simpler, and asks one call that never got a pick (b4). Prefix `b9t8` /
`B9T8`. The tab's name in the bar: "Warning, simpler". Its opening lines, in everyday words: "You said the warning
with the bar was still too complex: a sentence or two first, the picture at the bottom, maybe an overflow on the bar.
Here it is again, three ways. Tab 7's other four cards are settled; this is the only tab waiting for you."

**Rules for this tab.** Tab 7's two rule changes hold (it may call the drawing functions of tabs 3 to 7; it is
checked with the whole board, `sh build.sh check-all.html`; every set of options sits side by side in one card with
a "Show the difference" button, on at the start). One more: in `77-second-look.js` you may change **only** the b5
card's own opening words, so that card says "Replaced by tab 8. No pick needed here." Nothing else in another tab's
file.

**What "simpler" means here, as a hard limit.** In every option the warning's bubble holds, top to bottom: (1) the
words, **two sentences**; (2) the picture, if the option has one: **one bar and at most two short lines under it**,
nothing above it, no second bar, no rows of marks; (3) at the foot, where today's one button sits, "Switch to Auto"
and "Ask anyway" **side by side**, the ring landing on "Switch to Auto" on Up from the question box. If a look cannot
be read inside that limit, say so in your hand-back; do not add a row to rescue it.

**The words, the same in all three options** (so the options differ only in the picture): "The AI does not fit
beside this game, but Auto's smaller AI does. Asking anyway may freeze the Deck." With only one button (the states
below): "The AI does not fit beside this game. Asking anyway may freeze the Deck." The last sentence is the safety
line and stays in every drawing. Show the word count under the card.

**The numbers, one example for the whole tab** (tab 7's, Deep Rock Galactic: Survivor): the Deck's memory 14.5 GB;
the game 4.4; Steam and the Deck 3.5; free 6.6. The AI needs 5.9 GB. bonsAI keeps 2 GB free for the game, so the room
for the AI beside this game is 4.6 GB, and the AI is 1.3 GB too big. Auto's smaller AI needs 2.0 GB and fits. **Be
honest about the overflow:** 5.9 is less than the 6.6 that is free, so the AI does not run past the end of the Deck's
whole memory; it runs into the 2 GB kept for the game. Each look below says where its overflow honestly is.

**Call b5, third look.** Options `b5-words`, `b5-room`, `b5-membar`. Auto is off (the button shows a mode picked by
hand, as on tab 7), memory is short, the same question as tab 7.
- `b5-words`: the two sentences and the two buttons. No picture. This is the base to judge the pictures against.
- `b5-room`: **one bar whose whole length is the room the AI may use beside this game (4.6 GB).** The AI's need
  (5.9 GB) is drawn from the bar's left end in the AI's colour and runs **past the bar's right end**; the stretch
  past the end (1.3 GB) is red and plainly sticks out beyond the track, whose end must stay visible. Under it one
  small line: "Too big by 1.3 GB: needs 5.9, room for 4.6." Nothing else. (As drawn after the by-tap check:
  the room is an outlined trough and the AI's bar breaks out through its end; the first wording of the line, "The
  AI needs 5.9 GB. Room beside this game: 4.6 GB.", wrapped to a second line.)
- `b5-membar` (suggested): **the Ollama tab's bar, thin and without its key rows** (tab 5's colours and order, the
  look picked there, c1-A): the game, Steam and the Deck, then the AI's part **added** as it would sit if it loaded.
  The last 2 GB of the bar is what bonsAI keeps free for the game; the AI's part reaches 1.3 GB into it, and that
  stretch is red. Under the bar, at most two short lines: one that names the parts with their colour dots ("The game
  4.4 · Steam and the Deck 3.5 · the AI 5.9 GB"), one that says the point ("Too big by 1.3 GB: 2 GB stay free for
  the game."). Why suggested: it is the bar the maintainer asked for, and it is the only look that shows what is
  using the memory, which is what tells a person that closing the game would help. `b5-room` is the fallback if this
  still reads as too much.
- "Show the difference" outlines the picture's place in all three panels (in `b5-words`, the empty place).
- The page measures each warning bubble's height in points and prints it under the card beside today's warning
  (tab 7 measured today's at 208 on a local copy), and measures that the two buttons fit side by side in Steam's
  font. Say under the card that these numbers are only true on the live page.
- A state strip, no pick, drawn on `b5-membar` and on `b5-room`: (i) Auto is already on but its smaller AI is not
  downloaded, or the question has a picture: the one-button words and **one** button, "Ask anyway"; (ii) "Read game
  & screenshot context" is off, so the game's share is not known: `b5-membar` shows one part, "Everything else
  7.9 GB", in place of the game and Steam's parts; `b5-room` does not change (say so: it is a point in its favour).
- Pressing "Switch to Auto" plays what tab 7 plays, with the picks now made: the button in the question box turns
  violet and reads "Auto" (b2-B), the same question goes again by itself, and the smaller AI answers. **Do not draw
  a line at the foot of that answer in this card:** whether there is one is the next call.
- Under the card, one line of what to look for: "Does the picture tell you something the two sentences do not, at a
  glance? If not, pick the words alone."

**Call b4 again: memory is short and Auto is on, so the smaller AI answers. Does the answer say so?** Options
`b4-none`, `b4-A`. This call sat on tab 4 and got no pick; with b3-A picked (the mode is named only in Show
details), it now decides whether **anything** on such an answer says a smaller AI wrote it. Two panels side by side,
the same question, the same short answer from the smaller AI (tab 4's example answer), Show details closed in both.
- `b4-none`: nothing on the answer. You open Show details to learn that the smaller AI wrote it.
- `b4-A` (suggested): one quiet line at the foot of the answer, tab 4's words: "Answered with the small model. The
  game is using most of the memory." Not a button, not a stop for the D-pad.
- "Show the difference" outlines the foot of the answer in both. A "Show details" button under each panel opens it,
  to show that both name the smaller AI there.
- Why suggested, in one line on the page: "The smaller AI's answers are shorter and plainer. Without the line,
  nothing on the answer says why, unless you open Show details."
- If neither is picked, `b4-none` holds (the plan's rule: no pick, not built).

**Check and hand back** as rule 8 and rule 9 say, with tab 7's change: build the whole board
(`sh build.sh check-all.html`), `node --check` on your `.js`, load the check page in jsdom and confirm every
`TABS.push` still runs with no error, tab 7's included. Also say whether the tab bar still shows eight tabs without
breaking at a phone's width (it scrolls sideways; the last tab must be reachable). Update the board's `README.md`:
the tab's row in the table with every option id, the "Suggested" line, and a "Tab 8" bullet under what could not be
taken from the code. Do not open the Browser pane, do not publish, do not commit, do not stage.

**Picked on 2026-12-07** (read from the page's store): `b5-room` and `b4-A`. Nothing else on the board waits.
