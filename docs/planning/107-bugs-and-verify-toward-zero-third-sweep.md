# 107 — Bugs and owed checks toward zero: the third sweep (both roadmaps)

Written 2026-11-19 by the planning chat (Fable 5.2), from [roadmap.md](../roadmap.md) and
[roadmap-kb.md](../roadmap-kb.md) at tip `28306e896`, four read-only lookups of the code behind every open entry,
the Deck's state read the same afternoon, and the maintainer's answers in the chat. Plain language on purpose: this
file is for the maintainer first.

**Status: READY, waiting for "go".** Nothing in it is built. Decision number D144 and the row prefix `P107-` are
taken by this plan.

**Who runs it:** a fresh chat on **Fable 5.2 at high effort**, told "Run plan 107" (the maintainer's choice for this
session; the routing table's usual pick is Opus at extra-high). A fresh chat, not the planning chat: the planning
chat already holds a third of a full memory, which makes every later turn dearer. Helpers: Haiku 5.5 high, Sonnet 5.5
medium and high, Opus 5.5 where § 7 says so, Fable 5.2 max for the two hard search bugs and the hard second
opinions.

**Its working files:** the rules every helper reads, [assets/107-helper-rules.md](assets/107-helper-rules.md); one
paragraph per lane with the code facts, [assets/107-lane-briefs.md](assets/107-lane-briefs.md); the mock-up briefs,
[assets/107-mockup-briefs.md](assets/107-mockup-briefs.md). The standing way to run a wave is
[docs/agents/bug-wave-runbook.md](../agents/bug-wave-runbook.md); this plan says only what is different.

**Read first:** [docs/lessons-learned.md](../lessons-learned.md) § 3 and § 4, plan 106 § 13, and
[docs/audit/cancel-and-slow-controls-2026-11-18.md](../audit/cancel-and-slow-controls-2026-11-18.md).

---

## 1. One sentence

Fix every open bug that can be fixed without a new decision, run every owed check the controller rig can reach
(including the ones marked "by hand" that you have now allowed), draw every open decision so you can pick, and end
with both lists as short as honesty allows.

## 2. Where the lists stand, and an honest forecast

| List | Today | What this plan can close by itself | What stays, and why |
|---|---|---|---|
| Main roadmap, Bugs | 19 | up to 12 by itself, and up to 7 more through your picks of 2026-11-19 (§ 4) | the README clips close only on your yes to the new ones |
| Main roadmap, Verify | 38 | about 22 to 26 | about 8 need your hands (a finger, a locked account, a real fight, your eye); a few can only ever be proven by tests and come to you as a yes-or-no list |
| Knowledge base, Bugs | 7 open, 5 accepted | 2 to 5 | the two hard ones close only if the fifth try meets the bar you set; the accepted five move to their own list |
| Knowledge base, Deck checks | 7 | 3 to 4 | two cannot be produced on a real screen; one needs a game played once by hand |

These are forecasts, not promises. A bug that is not reproduced is not called fixed. A check that could not produce
its case is written "could not run", never "passed". A fix that misses its bar lands switched off or not at all.

## 3. Your answers (2026-11-19, in the chat)

1. **The Deck, by itself, while you are away: yes to all four.** The knowledge library (update, cancel part way,
   remove, then install the newest published one, 2026.11.10: the Deck ends on the newer library); one real Ollama
   update; removing and rebuilding the voice engine; small test downloads of an AI model, deleted after.
2. **A full wipe of bonsAI's data on the Deck: "Yes, near the end."** Everything is backed up first and put back
   after. About 7 GB is downloaded again. This closes the first-time-setup checks by the rig.
3. **"Ask anyway" beside God of War: "Yes, as the very last check."** It may freeze the Deck; everything else is
   finished and put back first.
4. **Checks no real screen can produce: "List them for my yes or no."** The session tries every harder route
   first. Nothing closes without your word.
5. **This PC as a stand-in: "Only reaction checks"** may close on it (a label changing at the press), marked
   "stand-in". Layout and D-pad checks need the Deck.
6. **Which screen: the Deck's own.** You unplug the outside screen's cable before you leave and keep the charger
   in. The outside-screen half of the look check stays owed.
7. **Before you go:** you bring Big Picture to the front on this PC. On renaming a chat with your own controller
   you wrote: "yes i was able to rename a chat successfully". *The session reads this as a pass of the hand check
   (Rename chat, A on the name, Steam's keyboard shows with an outside controller). It is filed as passed by your
   hand only once you confirm that it was with the outside controller and the keyboard came up.* Playing Doom 64:
   Retribution once was not ticked; it stays on your list.
8. **Side jobs:** move the "accepted" bugs to their own list: yes. Refilm the README clips: yes, at the end if time
   is left. A fifth try at the two hard search bugs: yes, in your words "Use fable max worker for the two hard
   search bugs". **Push as we go: not ticked.** Only this plan is pushed; every later commit waits for your word.

## 4. Your picks, and the calls still open

**Drawn, on mock-up board 6:** <https://claude.ai/artifact/QGFsXVuRXkDcH3YDcqjsKv> (open it in a web browser signed
in to claude.ai, not in the Claude app's own panel, or your picks are not saved; notes in
[the board's folder](../demos/mockup-board-6/README.md)). One tab per call. The session builds only what is picked; with no pick,
nothing is built and the entry stays open.

**Picked on 2026-11-19** (read from the page that evening; your notes are quoted word for word). The first
bookkeeping sweep files these under this plan's decision number.

| Tab | The call | Your pick | What it starts |
|---|---|---|---|
| 1 | Where the "summed itself up before this answer" row sits | **A:** above the answer it speaks of | lane T1. The D-pad meets the row on the way down to the answer |
| 2 | The cut-off "Keep the Deck awake…" line on the download card | **A1:** "Keep the Deck awake and online until done." | lane C1, words only |
| 3 | Reinstall on a voice engine that is already there | **B:** Reinstall really removes it and downloads it again (about 650 MB, plus the build's own tools, then a rebuild of some minutes) | lane R1, after the voice safety lanes |
| 3 | The library's line after a reload | **One line for both:** "✓ Library ready." | lane D2, already in wave 1 |
| 4 | Community copies of models (a name with a slash) | **B:** used from the middle level up ("Also try open-weight models"). "Open source only" still passes them over, and says so. The name box takes such names | lane M1, with a licence read and a security read |
| 6 | Reaching the download bar's Cancel on Main with the D-pad | **B:** Down from any stop of the question strip lands on Cancel; Up goes back | lane M3, after its Deck measurement |
| 7 | Update on the Ollama tab starts at one press | **A:** ask first ("Update Ollama?", with the size) | the first half of lane X1. It brings back the box that was taken away on 10 October |
| 8 | Ten chats, then Cancel | **1A:** the question stays in the box | nothing to build: it is built. Filed as your word |
| 8 | The Pyro character's suggestion line | **2A:** on the chip only | lane S1 |
| 8 | "Ask anyway" reads "Asking…" from the press | **Liked**, with the note "Make the button look more like the other buttons in steam os and bonsai, this looks cheap" | lane A1 builds "Asking…" (wave 1). The look is a new call, in the next table |
| 9 | Tell the AI when a game has no notes | **Leave it:** only the player sees the line | nothing to build. The call is closed |
| 7 | What X does while a long job runs (picked later the same evening) | **C:** X stops nothing; only A on Cancel stops. Your note: "I don't want x to stop anything" | the second half of lane X1: X no longer stops a job on any tab, and the small X beside Cancel goes. It lands after lane M3, so Cancel on the main screen can be reached before X stops working |
| 5 | Where "AI models" lives on the Ollama tab (your note, later the same evening) | **"None of these, put it under Where AI runs and let's think of a slightly more fitting name for that section"** | lane M2: the AI models line goes; the first section holds one AI models button, with the AI on the Deck or on a PC. The session's reading: it takes the place of Browse models, because both open the same box. The name is the next row |
| 5 | The name of that section (third round, the same night) | **"AI & models"** | lane M2 builds the move with this name. Messages elsewhere that point to "Where AI runs" are reworded with it |
| 8 | The look of the "Ask anyway" button (third round) | **Look E:** inside the warning's own bubble. Your note: "This is the best, inside the chat bubble, but make the button a little more translucent so it fits in better" | lane L1. Drawn again with a lighter fill, so the bubble's colour shows through. The report shows it on the Deck for your eye |
| 9 | The box that asks before the first downloads (third round) | **Short:** 80 words in place of 238, with nothing to scroll | lane N1, with a security read, because every download box gets the same shorter site lines |

**Nothing is still open.** It took three rounds. The first drawings of some calls were hard to understand, and
the page was at fault: it could only be driven from a keyboard, tab 5 opened an empty box, and two calls were in
the session's own words. Those were put right, and each call you sent back with a note was drawn again until you
picked.

One call you skipped, as the page offered: the unused switch inside the code (tab 9, the honest answer's Speed
option). It stays, switched off. No screen shows it.

**Not drawn, because nothing on screen changes:**
- **Old backups in the Deck's home folder:** the 208 MB one from plan 100 and six smaller ones from August and
  September. Delete or keep? *[kept until you say]*
- **The Deck's Ollama** is 0.40.16 since the accident of 15 November. The real update in block C moves it to the
  newest version. *[taken as fine: you allowed the update]*
- **The reads only you can do** (ten whole replies; plan 100's wording; two samples of ten notes) are not part of
  this plan.

## 5. What a player notices after this plan

- **Buttons answer at the press:** "Ask anyway" reads "Asking…"; removing the library changes its line and its
  buttons together.
- **Clearing the question box no longer hides "Was this helpful?".**
- **A chat that cannot be opened leaves you where you were,** on the new-chat spot, with a message.
- **Stop and Cancel cannot hang:** Stop in the middle of an answer, and Cancel while a download is still
  connecting to its site, both end within about a second even on a dead network.
- **An Ollama update shows how far it is,** in megabytes, and its box names every site it contacts.
- **In Browse models the D-pad reaches "Type a model name by hand".**
- **In a chat whose last answer was stopped, Down reaches the question box** (if the Deck shows the loop again; see § 7).
- **The voice engine's build is safer** in eight small ways nobody should ever notice.
- **Search:** a Left 4 Dead 2 pouncing question finds the Hunter note; the two hard search bugs get one more try
  against the same bar.
- **From your picks (§ 4):** the download card's line reads whole; the "summed itself up" row sits above the answer
  it speaks of; Reinstall really reinstalls the voice engine; a community copy of an open-source model can be
  downloaded by name and is used from the middle level up; on Main, Down from the question strip reaches the
  download bar's Cancel; Update asks first; the Pyro character's suggestion shows on the chip only; X no longer
  stops a download or an install, only Cancel does; and AI models sits in the first section of the Ollama tab,
  one line fewer on that tab.
- **From your later picks:** that section is called "AI & models"; "Ask anyway" sits inside the warning it
  answers; and the box that asks before the first downloads says the same in about a third of the words, with
  nothing to scroll.

## 6. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | Fable 5.2, high | Writes the task texts and the Deck checks, reads every change before it lands, lands, reads every Deck failure, keeps the run log. Never writes code; never edits the roadmap or testing files by hand |
| Mechanical one-star fixes | Haiku 5.5, high | Lanes A2 and D2, and the words-only pick (C1). Kept under 100,000 tokens: see below |
| Fixes that need a judgment | Sonnet 5.5, high | Most lanes |
| Small fixes with one clear way, the bookkeeper, the Deck drivers, the runbook writer | Sonnet 5.5, medium | Never Haiku on the Deck |
| D-pad and layout fixes | Opus 5.5, medium (high for the Down loop and the bar on Main) | Only with a Deck measurement in hand |
| The two hard search bugs | Fable 5.2, max | Lanes KB and KC (your call) |
| Security and licence reviewers | Sonnet 5.5, high (model passed by hand) | Read every download, build and install change before it lands |
| Second opinion, ordinary | Fable 5.2, medium | Before each D-pad or layout landing, before the wipe, before the report |
| Second opinion, hard | Fable 5.2, max | The Down loop; the tab-bar ghost; any fix that fails on the Deck twice; any check that could not run twice |
| Mock-ups | Opus 5.5, medium or high; Fable for the important ones or when you ask | Board 6 |

**Keeping Haiku cheap.** Haiku 5.5 costs five times more on any request over 100,000 tokens, and every request
carries everything the helper has read so far. So a Haiku brief names exact files and line ranges, the helper reads
nothing else, and it stops and reports if the job turns out bigger (rule 4 of the helper rules). The session reads
each Haiku helper's size from its log every few minutes with a small script and stops it at 80,000; the job then
goes to Sonnet medium with the helper's notes, and the miss is logged in [plan 33 § 4d](33-model-routing.md).

**The usage lines are yours and unchanged:** no new helper past 75 percent of the five-hour window or 90 percent of
the week; the counters are read before every batch and written in the run log; a ready helper is never held back
for any other reason. Expect two or three five-hour windows; near a line the helpers pause until the reset and the
session says so. **Fable has its own weekly counter** (13 percent at planning time). Running the session on Fable
plus two Fable max workers may use half of it or more. If it passes 75 percent the session tells you and asks
whether a fresh Opus chat should take over from the run log.

At most ten helpers at once (fifteen is the ceiling; ten keeps this PC usable as the stand-in). Starts are
staggered by two minutes. **Every helper start names its model and effort by hand:** the reviewers' files take the
session's model (Fable) if nothing is passed, and the second-opinion helper's file still names the older Fable.

## 7. The fix lanes

Facts, files and pass sentences for each: [assets/107-lane-briefs.md](assets/107-lane-briefs.md).

**Wave 1, at go.** Bookkeeper first (K0, § 11), then:

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| A1 | "Ask anyway" shows it was pressed | Sonnet medium | nothing |
| A2 | Clear keeps "Was this helpful?" | Haiku high | nothing |
| A3 | Stop cannot wait on a stalled stream | Sonnet high | nothing |
| A4 | A chat that cannot be read puts you back on the new-chat spot | Sonnet high | nothing |
| D1 | Cancel while a download is still connecting ends at once | Sonnet high, security read | nothing |
| D2 | "Removing…" and the buttons change together; one true library line after a reload | Haiku high | nothing |
| O1 | The update card shows megabytes; a surer hand-back; every site named | Sonnet high, security read | nothing |
| V1 | Voice engine build: three safety gaps | Sonnet high, security read | nothing |
| P1 | Browse models: the D-pad reaches the typed-name field | Opus medium, second opinion | nothing (the Deck evidence matches the code) |
| KA | Left 4 Dead 2: the pouncing question, then one mix-up row | Sonnet high | nothing |
| KD | "Load order" and the mod lookup | Sonnet high | nothing |
| KE | Older notes against the wiki: one bounded sweep | Sonnet high | nothing |
| KC | Borrowed advice after the honest opening, fifth try | **Fable max** | nothing |

**Wave 2, each after what it names.**

| Lane | What | Model | Waits for |
|---|---|---|---|
| V2 | Voice engine build: three more safety gaps | Sonnet high, security read | V1 landed (same files) |
| KB | The new notes crowd the old ones, fifth try | **Fable max** | KA landed (same search path) |
| FL | A stopped answer: Down no longer loops | **Opus high**; Fable max reads the measurement and the fix | Deck measurement in block A1 |
| FT | Developer tab: the last row clears the Open all band | Opus medium, second opinion | Deck measurement in block A1 |
| FW | Size watchers that answer late | Opus medium, second opinion | Deck measurement in block C; **only if something is late** |

**Wave 3, started by your picks of 2026-11-19** (§ 4; the code facts are in the table at the end of the briefs
file).

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| C1 | The download card's line reads whole: "Keep the Deck awake and online until done." | Haiku high | O1 landed (same file) |
| S1 | The Pyro character's suggestion shows on the chip only, no longer as the answer's last line | Sonnet medium | nothing |
| M1 | A community copy of an open-source model can be downloaded by name and is used from the middle level up; "Open source only" passes it over and says so | Sonnet high; licence read and security read | P1 and O1 landed (same folder, same site list) |
| R1 | Reinstall really removes the voice engine and its speech model and downloads them again | Sonnet high, security read | V1, V2 and D1 landed (same files) |
| T1 | The "summed itself up" row sits above the answer it speaks of | Opus medium, second opinion | FL landed (same D-pad files) |
| M3 | On Main, Down from the question strip reaches the bar's Cancel | **Opus high**, second opinion | its Deck measurement. X is left alone in this lane; lane X1 takes it away everywhere |
| X1 | Update asks first. X no longer stops a long job on any tab: only A on Cancel does, and the small X beside Cancel goes | Sonnet high, security read | M3 landed (same files, and Cancel on the main screen must be reachable before X stops working) |
| M2 | AI models sits in the first section of the Ollama tab, with the AI on the Deck or on a PC; the AI models line goes; the section is called "AI & models" | Opus medium, second opinion | X1 landed (the same section's files) |
| L1 | "Ask anyway" sits inside the warning's own bubble, as a small button with a light fill; from the press it reads "Asking…" | Opus medium, second opinion (the button becomes a new D-pad stop inside the bubble) | A1 and T1 landed (same files) |
| N1 | The box before the first downloads: 80 words in place of 238, nothing to scroll, every site still named | Sonnet medium, security read | O1, M1 and X1 landed (the same download-box files) |

**No lane waits for a pick any more.**

**Given more than a Sonnet helper, and why:**
- **The Down loop in a stopped answer (FL): Opus high and the hard second opinion.** It is a come-back: an entry
  of the same shape was closed in October as "not reproduced", not fixed. The cause is still not known from the
  code. It gets a Deck measurement first, a test that reproduces the measured loop, then the fix.
- **The bar's Cancel on Main (M3): Opus high.** A new D-pad route on the most-used screen.
- **Every other D-pad or layout fix: Opus medium,** per the standing rule that these fail at every tier until
  someone measures on the Deck.
- **The two hard search bugs (KB, KC): Fable max,** your call. Each has missed its bar four times; the bar stays
  where it is.
- **Not bumped, on purpose:** Stop from another thread (A3) and Cancel while connecting (D1) are thread work, but
  the last round's Sonnet high lanes did the same kind well. They move to Opus medium only if the review sends one
  back twice.

**Landing** is one at a time with `scripts/land_lane.sh`, back end before screen, the full checks once per landing.
Lanes that share a file never land back to back without the second being re-read against the first: A1 and FL and
T1 (the chat's transcript file); D2 and R1 (the library section); O1 and V1 with X1; M3 then X1.

## 8. Second opinions (each one bounded question, each logged in § 15)

1. Before go: the briefs read once for contradictions (medium).
2. The Down loop: the Deck measurement, then the fix before it lands (max).
3. The tab-bar ghost: is a touch made through the debug port a fair test, and what does its result prove (max).
4. The checks that could not run twice: is there a prepared setup that produces each case? One consult for the
   list: a section opening above the ring at the tab's end; Cancel in a download's first second; the two
   out-of-focus halves; the note offer after a screen-only reload (max).
5. Before each D-pad or layout landing: P1, FT, FW, and the picked T1-A, M2, M3 (medium).
6. Before the wipe: the backup and put-back steps read once (medium).
7. Any fix that fails its Deck check twice, with the measurement (max).
8. Before the report (medium).

## 9. The Deck, in blocks

One driver at a time, a fresh one per block with the last one's handover note, about fifteen checks a block. The
session writes each block's step list from the rows below and the older step lists
(`workshop:planning/assets/cancel1118-runbook-A.md`, `106-runbook-W1*.md`, `docs/planning/assets/104-runbook-block-*.md`);
a Sonnet medium helper compiles blocks 0, A1 and A2 at go while the first lanes start. Every check says what must be
true before it starts, the exact presses, and what counts as a pass in numbers. A check that depends on what the AI
writes gets two differently worded tries. Evidence goes to the workshop repo, one file per check, a picture for
every look.

**Block 0, setup.** No other chat is driving (lease, newest files under `runs/`, tunnels). Keep-awake hold taken
(§ 13). **The Deck's own screen is the live one** (if the outside screen is still live, every result is marked
"outside screen" and the session says so in the chat). Battery and charger read. Settings folder backed up to the
Deck's home and to this PC. The `bonsai:` keys in Steam's browser saved. Build equals the tip. Ollama's version, the
installed models, the library's version, the notes file and the open chat written in the handover note. A test chat
made and named. Parental lock off. Steam's performance overlay off. Which installed game has no notes in the
library (for row 18).

**Block A1, while the helpers build: measurements and checks that need no answer and no download.**

| # | Row | What |
|---|---|---|
| 1 | M-LOOP | Make a stopped answer (a Strategy question, Stop part way). Read which stops the answer registered. Down twelve times from the chat's name, then from Copy; write every landing. Twice, with different questions. For lane FL |
| 2 | M-TAIL | Developer tab, no test chips pinned, the logging section open: Down onto "Frozen test chips"; its bottom edge against the help strip's top and the band's top, scrolled to the end. For lane FT |
| 3 | P106-OPEN-ALL-UP-01 | Up from "Open all" on Settings and on Ollama with "Open sections as you walk" off |
| 4 | P105-LEFT-TO-MENU-01 | The dock's own copy of "Show details" (a long answer, its own line scrolled out of sight, details closed): two Lefts hold, the third goes out, Right comes back |
| 5 | P105-CUT-QUESTION-01 | The short-question half |
| 6 | P104-DETAILS-REOPEN-01 | On the Deck's own screen: B then A on Show details twenty times; the ring on "Hide details" inside the pane every time |
| 7 | QA-LOOK-01 | The look check on every tab, one picture per tab, for your eye on the checks page |
| 8 | P103-STARTER-BOX-01 | The starter-models box still exists in two places (Browse models, and Install on a Deck with no models). Here: Browse models, "Install the starter set?", Internet downloads off: the title and site lines stay in view, "More below" shows, Down and Up scroll |
| 9 | P105-OLLAMA-BUTTONS-01 (first half) | Internet downloads off, A on Update: the "Turn on internet downloads?" box opens; B closes it; the ring is back on Update |
| 10 | CHIP-BUTTON-05, -06 | Pictures of the chip gap, the help chip and an agent chip for your eye |

**Block A2, while the helpers build: checks that need answers.**

| # | Row | What |
|---|---|---|
| 11 | P106-ENDING-COVER-01 | Two differently worded ending questions; is the opening one short sentence |
| 12 | P106-HEADLINE-NOTES-01 | Keep the note, ask, then remove the note through the notes sheet. The pictures half cannot be run by the rig: your list |
| 13 | CANCEL1118-NOTES | With a **test** note: the switch flips at the press; Remove dims the row at once; Keep reads "Saving…". Your own notes are not touched (the Deck has none today) |
| 14 | Search tab | The notes list: each note's switch reached by the D-pad; a note for another game is not read (the owed half of P90-NOTE-READ) |
| 15 | CANCEL1118-CHATS (rest) | A long test chat placed by script: "Sum up this chat" reads "Summing up" at the press |
| 16 | P105-TEN-CHATS-ASK-01 | Ten test chats, none open: Ask opens the delete list; pick and delete, the question goes to a fresh chat; Cancel leaves the question in the box. Your chats are backed up first and put back after |
| 17 | P103-NOTES-AFTER-AUTO-OPEN-01 | An answer that gets a cover the plugin opens itself, and a notes line; two tries |
| 18 | P107-NO-NOTES-CARD-01 (new) | A question in a game the library has no notes for: no general card, no borrowed words |
| 19 | P105-ANSWER-FOLLOW-01 | A recording of a long answer writing, for the checks page |
| 20 | From second opinion 4 | Whichever prepared setups it finds: the section opening at the tab's end; the screen-only reload |
| 21 | TAB-BAR-GHOST-01 | Only if second opinion 3 says the test is fair: a touch made through the debug port, with a game running; the watcher's log line saved if the ghost shows |

**Block B, after wave 1 has landed: one deploy, then one check per fix** (the pass sentence of each lane), the
free-play sweep on Main with and without a game, and the look check on each tab a fix touched. A failure goes back
to its helper with the measurement; a second failure goes to second opinion 7.

**Block C, the downloads** (Internet downloads on for this block; the state from block 0 put back after).

| # | Row | What |
|---|---|---|
| 22 | CANCEL1118-LIB-CANCEL | Update the library; Cancel part way: the card ends within about a second with "Download cancelled. Nothing was installed"; no half file left |
| 23 | P105-JOB-CARD-ELSEWHERE-01 | During a library download: the bar on Main with no "Cancel X" hint; the library card; the ring's return after a finish. M-BAR for lane M3: Down from Ask, Clear, the mic and the mode button, and Up from the bar. M-WATCH for lane FW: each frame while the bar comes and goes |
| 24 | The "2 jobs" chip | A small model pull and the library download at once: the chip, and the ring's hand-over when it goes |
| 25 | CANCEL1118-LIB-REMOVE | Remove: "Removing the library…" at once, a second Remove ignored, the line and buttons together (lane D2). Then install 2026.11.10 |
| 26 | Lane D1's check | The library's site made unreachable for two minutes (a route that undoes itself): Update, Cancel, the card ends within about a second |
| 27 | Lane P1's check and the made-up name | The typed-name field by D-pad; typing `someone/mistral:7b` shows no open-source label and Pull stays grey (the box refuses a slash); the two release months in the list |
| 28 | CANCEL1118-PULL-EARLY | Only with the setup second opinion 4 finds; else your yes-or-no list |
| 29 | P105-OLLAMA-BUTTONS-01 (second half) and lane O1 | The real Ollama update: megabytes on the card, every site named, the ring back on Update after the finish, the AI still answers. Version before and after written down |
| 30 | CANCEL1118-VOICE-CANCEL and lanes V1, V2 | Remove the voice engine; build; Cancel while it says "Building the voice engine": "Install cancelled." within about 2 s, no container or spare folder left; build again to the end: the microphone works, the record is checked |
| 31 | The speech model hears a stop | Remove one speech model, download it again, stop part way |

**Block R, the README clips** (if time is left; it takes the same lock as the search lanes, since it uses this PC's
AI). The recorder's full-quality setting, the AI on the PC, new wording for every retake, in-panel clips first.
The new clips go on the checks page beside today's. They replace today's only on your yes, so the roadmap entry
stays open until then.

**Block W, the wipe, near the end.** Rehearsed on this PC first (§ 10). The backup and put-back steps are read by
the second opinion before the first press.

| # | Row | What |
|---|---|---|
| 32 | Backup | The settings folder, the chats, the notes, the library folder, the browser keys, the list of models: one archive on the Deck and a copy on this PC, both checked by size and by listing |
| 33 | CANCEL1118-CLEAR-ALL | Settings, Clear all data: the button reads "Clearing…" from the press |
| 34 | P105-FIRST-RUN-STEPS-01 | The whole first-time setup by the rig on the Deck's own screen: the checklist, the switch, OK, the run card with Stop on the empty chat, the totals (about 6.9 GB) |
| 35 | P104-M5-WARNING-FOCUS (other half) | Before installing: ask a question, "The AI is not set up" shows, one Up reaches "Open the Ollama tab" |
| 36 | P103-STARTER-BOX-01 (other path) | Ollama tab, Install on a Deck with no models: "Also install the starter models?" fits the screen |
| 37 | P105-STARTER-VOICE-01 | The starter set builds the voice engine too; the microphone works straight after |
| 38 | The slow-answer line | The first answer after a fresh install is cold and slow: is the "(>60s): prefer GPU" line there, with a picture |
| 39 | Put back | Your settings, chats and notes restored from the archive; the library installed (2026.11.10); compared key by key with block 0's notes; the header shows your chat; the help chip dismissed; chips drawing |

**Block Z, last of all.** The Deck's AI unloaded, God of War started, a question asked: the warning shows; on the
Deck's own screen one Down then one Up puts the ring on "Ask anyway" (the ring part that was unclear); A on it. What
happens is written down as it is. If the Deck freezes, the session stops Deck work and tells you.

**The end.** A smoke test on the final build (one question, one answer, notes attached). The six saved walks saved
again on the final build (P104-WALKS-RESAVE-01) and the two on the Ollama tab. Test chats deleted, test chips
cleared, test model deleted, the game closed, the AI unloaded, Internet downloads as you had it, the hold released.

## 10. This PC as the stand-in

A second driver works here while the first works on the Deck. Results are marked "stand-in". Only reaction checks
may close on it (your answer 5).

- **S0:** Big Picture is the front window (the tools can read that); the tip is deployed here.
- **S1, presses faster than the rig can make:** + pressed twice makes one chat; Paste clipboard pressed twice
  pastes once; Remove pressed twice removes once.
- **S2, labels at the press:** "Clearing…" on Clear all data (this PC's own test data), "Removing the library…",
  "Deleting…", "Summing up".
- **S3, the two blocks plan 105 and 106 could not run:** the first-time setup pressed through with its press
  count; the starter set's "microphone step failed" message (this PC cannot build the voice engine).
- **S4:** the wipe's step list pressed through here before it is run on the Deck.

## 11. Paperwork, new bugs, and the report

**The roadmap is brought up to date after every landing and every Deck block,** by the bookkeeper (Sonnet medium)
from result lists the session copies out of the evidence files; the session spot-checks each of its commits. The
bookkeeper never commits while a landing runs.

**K0, the bookkeeper's first sweep, before any lane:**
- Decision D144: § 3 word for word, and the picks of § 4 with your notes word for word.
- Two calls close on your picks: the open question on the ten-chats entry (the question stays in the box), and the
  knowledge-base call on telling the AI when a game has no notes (it is not told).
- The "accepted" entries move to their own short list in each roadmap file (five in the knowledge-base Bugs list,
  one in its Deck checks), and house rule 3 says so. Nothing is closed or deleted.
- The roadmap and the changelog say community copies "need the unlock before they download". The code does not do
  that. bonsAI's own name box refuses any name with a slash, so such a copy cannot be downloaded through bonsAI at
  all (checked 2026-11-19: the same shape rule on the screen side and the back end). One that is already there (pulled
  by hand, or sitting on the PC when the AI runs on the PC) is listed with no label and passed over when asking,
  until the unlock is on. Both documents are corrected to say this.
- The heavy-game entry's "ring part unclear" is already fixed and passed on the outside screen (16 November); the
  entry says so and names what is left (the Deck's own screen; pressing the button).
- The starter-box row describes a path that no longer exists; it is rewritten for the two that do.
- A testing row for every lane and every new check in § 9.

**A new bug found on the way** is written into the roadmap and the report the same hour and gets one helper round
(about an hour) in this session. A new owed check is run in the next Deck block if the rig can reach it.

**The run log (§ 15)** gets a few lines after every landing and every Deck block and is committed, so a look from
your phone shows where things stand.

**At the end:** `python scripts/verify.py --quick` passes. The report (§ 16) leads with what needs you, then what
was fixed and proven, what failed and why, what was found, what is left, and the yes-or-no list of checks only
tests can prove. With it: the summary of the code work you asked for in AGENTS.md (changed files, the technical
explanation, surprises and how each was handled, what would have made the session easier) and a short guide to how
the plan landed in the code. The checks page gets a "Plan 107" round with pictures side by side.

## 12. What stays yours whatever happens

- **A finger on the screen:** the tab-bar ghost check, unless the made touch settles it.
- **A locked account:** the four kids-lock checks and the two parental-lock halves. The session cannot type a PIN.
  When you are back: you lock the Deck, the session runs about twenty minutes of checks, you unlock it.
- **Doom 64: Retribution played once,** for the spoiler-by-name check.
- **Your eye:** the pictures and recordings on the checks page (the look of each tab, the chips, a long answer
  following, the new README clips), the answer's look while it writes in a real fight, and attaching a picture to a
  question.
- **Y on Main with Steam's keyboard open.**
- **The monthly reads.**

## 13. Keeping both machines awake, and what the session never does

- **This PC** sleeps after one idle hour on mains (read 2026-11-19). At go: `python scripts/keep_awake.py --hours 14`
  in the background, and the app's own keep-awake asked for until the session goes quiet.
- **The Deck:** the rig's keep-awake hold, eight hours at a time, taken again at the start of every block and
  checked by reading it back; released at the end. The battery is read at every block start (the Deck sat on a slow
  charger on 17 November); under 20 percent, Deck work stops and the session says so.
- **A wake-up check every twenty minutes,** so a helper that ends silently is noticed.
- **Another plan is being written the same day** in another chat: plan 108, seven feature plans (108a to 108g:
  smoother D-pad scrolling, keep-alive and smart unload, a spoiler chance for the chat summary, the Steam Input
  layout, finishing the controller rig, the SteamOS share path, wake-word listening). Seen as placeholder files on
  2026-11-19; it holds decision D145. The two plans share one Deck, one PC, one checkout to land in and one usage
  window, and 108a, 108b and 108e touch code this plan fixes (the D-pad walk, the AI's stop and unload, the rig).
  **They must not run at the same time.** This plan goes first unless the maintainer says otherwise; before block 0
  the session checks that no other chat holds the Deck and that no other chat is landing.
- **Never:** push (beyond this plan), merge to main, switch branches in the shared folder, stage everything, type a
  PIN or password, press anything on the Deck outside a written check, publish a library, reload the plugin under
  a running game, delete anything of yours that is not in a backup made that hour.

## 14. Before you say go

1. Unplug the outside screen's cable from the Deck; leave the charger in.
2. On this PC: restart Steam, set it to offline, open Big Picture and leave it as the front window.
3. Open a new chat, pick Fable 5.2 at high effort, and say "Run plan 107".
4. Every call on mock-up board 6 is picked (§ 4). Nothing waits for a pick.
5. Confirm the rename check (answer 7) and say what to do with the old backups (§ 4).
6. Say which goes first, this plan or plan 108 (the feature plans another chat is drafting). They cannot share
   the Deck or land at the same time.

---

## 15. Run log

- **2026-11-19, about 23:05 EST: go.** The maintainer wrote "Implement plan 107". Tip `c06ce4027`. No other chat
  was working; the Deck answered, the rig could press, nobody held it. Counters at go: five-hour window 2 percent,
  the week 18, Fable's own week 25 (it was 13 when the plan was written). The baseline quick check passed. The
  Deck: its own screen live, the outside screen unplugged, battery 100, charger in. This PC: Big Picture was not
  the front window. Not yet confirmed by the maintainer: the rename check (answer 7), the old backups (kept), and
  the order against plan 108 (taken as this plan first, because the maintainer started it).
- **23:10 to 23:30.** Fourteen copies of the repo made. Started: the bookkeeper's first sweep (K0), second opinion
  1 (the task texts read for contradictions), the writer of the Deck step lists for blocks 0, A1 and A2, and lanes
  V1, O1, D1, P1, KA, A1 and KC. Ten at once; A2, A3, A4, D2, KD and KE start as places free. The Deck's
  keep-awake hold taken for eight hours; this PC kept awake for fourteen.
- **23:30 to 23:45.** Second opinion 1 read the task texts and found five places where a helper would have built the wrong thing (KD's files could not hold its fix; D2 would have drawn two ticks; P1's walk test; KA's pass sentence passed with no fix; O1's card limits). Each helper got its correction. The maintainer brought Big Picture to the front and confirmed the rename check ("Yes rename was with an external Bluetooth controller"). K0 landed (D144, the Accepted list, 37 owed rows). A1 landed. Usage at 23:45: five-hour 55, the week 25, Fable's week 34.
- **23:45 to 00:31.** The build went onto the Deck and this PC (`ecbfaf7bb`). Deck block 0 passed: own screen, battery 100, backups on the Deck and this PC, Steam's performance overlay found on. This PC's block could not run: the deploy brought Decky's own error screen, and after the maintainer restarted Steam the rig's Guide button was no longer heard. Landed: A3, D1 (security read: land as is), A2, A4, D2, P1 (second opinion: land, the Deck decides). The security reviewer sent V1 back with four findings (two of them real: a failed step could still delete the working voice engine; the true "does it run" test came too late) and O1 back with one (two screens seen before agreeing to a download did not name the file site). Second opinions 3 and 4 answered: a made touch is a fair test for the ghost strip only one way; three of five "never produced" checks have a prepared setup. The Deck's first measurement: the Developer tab's last row is not hidden (it clears the band by 46 to 64 px): no fix needed.
- **About 00:05 to 04:10.** The five-hour window ran out. Four helpers stopped mid-work with their work kept (the Deck's measurement block, O1's review fixes, KC, KE); the landing queue finished by itself. Two timers woke the session at the reset.
- **04:12.** The four helpers resumed. KD, KA and V1 (all five review fixes in) went into the landing queue. Usage: five-hour 7, the week 32, Fable's week 46.

- **04:12 to 05:30.** Landed in this window: KD, KA and V1 (the first voice-engine safety set), and the bookkeeper's first sweep; O1 (megabytes on the update card, the AI asked twice, the file site named), KE (older notes and five glossary entries corrected from their wikis), S1 (the Pyro line on the chip only) and T9 (the test that left a timer running) were landing; KC (with its switch off) and T1 (the summed-up row) were queued behind them. KC finished and met its numbers with one judgement call; T1 finished after its one change; V2 finished and waits for its security read. The Deck: block A1 first half finished (Up from "Open all" passes with the switch off on Settings and Ollama; the Developer tab's last row not seen hidden; the stopped-answer Down check saw no loop while staying in the chat; the look check clean on six tabs, with two edge findings on Search's game chips). Block A1 second half: Show details reopened 20 of 20 on the Deck's own screen; the short closed question passes; the dock's own Show details copy passes on the second try, hidden while it held the ring; the chip gap reads 2.7 px, not 8; the starter box and the help chip could not run; the Ollama update box opened and closed with nothing downloaded, but the ring could not be seen back on Update, because Quick Access closes itself when a box opens. Block A2 stopped after two rows with memory low: a note makes the headline step aside (pass on all three parts); the ending cover's opening sentence passes twice, with the follow-up choice drawn outside the cover, a call for the maintainer. Second opinions: the one on T1 said land after one change (made); the one on the Down loop said the loop is real after stop, leave the chat, come back, and gave lane FL its test and a new Deck pass. Usage: five-hour 59 at 04:32, 72 at 04:50, 100 at 05:17; no new helper after 75 percent.
- **09:10.** The five-hour window reset. Everything queued had landed while it was shut: O1, KE, S1, T9, KC with its switch off, and T1 (tip `07d48537d`). The tip went onto the Deck at 09:13 and the Deck is idle. Usage at 09:12: five-hour 9, the week 46, Fable's own week 67. The second bookkeeper sweep (K2) moves these landings and the Deck results into the roadmaps, the testing rows and the changelog.
- **09:10 to 11:20.** Twenty-eight pieces were in by 11:20 (tip `794f77093`, nothing pushed). Landed in this window: C1 (the download card's waiting line now fits), the second bookkeeper sweep (K2), FL (Down no longer loops at a stopped answer's end), V2 (the voice engine build's second safety set, eleven commits), D3 (the green "Library ready." line no longer stays after a removal), M3 (the D-pad reaches the download bar's Cancel on Main, three commits), KC with its switch turned on (a made-up boss no longer gets borrowed advice), KB with its switch turned on (the note closest in meaning may take third place) and M1 (community copies of models, nine commits). The tip went onto the Deck at about 11:20. **Reviews and second opinions:** FL's second opinion said land as is and found three small gaps, filed as one entry. V2's security read said land as is; two small fixes were taken. M3's second opinion said land, with two additions (Cancel also reachable with a screenshot attached; the way back does not cross tabs), both made. M1's licence read and security read were both done and their changes went in; one point is left for the maintainer (a copy counts as "a copy of a known family" when its name only starts like one). For KC an independent second reader read all 24 test answers: after the fix 6 of 6 made-up-boss answers were clean of borrowed detail in both runs (5 of 6 with the two closest calls counted against it), before it 1 of 6 and 3 of 6; the answer test's own count still reads 4 and 3 of 6 because it counts the notes block's header words; 2 of 1,524 questions lose their right note; the maintainer was told it is on and can ask for it off. For KB the session re-ran the two official measurements itself, switch off then on, over 1,829 asks: 1,526 to 1,541 asks get their right note (15 gained, 0 lost), the first note changed on 0 asks, no new "No close match" line, the search test 92.5 to 92.7 percent, the meaning-only thirty 18 to 19. L1 ("Ask anyway" inside the warning's bubble) was finished and waits for its second opinion; R1 (Reinstall) was finished, six commits, and waits for its security read. **The Deck (build `07d48537d`, its own screen):** block C1: the library is 5.9 MB and installs in about 1.5 s, so no cancel part way and no bar could be made with it; with a small model pull the bar measured 300 by 56 px with no "Cancel X" hint, and nothing answered late (the question box moved with the bar in the same frame). Block C1b: Clear keeps "Was this helpful?" on both tries; the typed-name row's walk passes (two Lefts reach the field, the keyboard comes up, nothing downloads) but Up or Down out of the field and back lands on the close button, and the rig cannot type into that box; Stop mid-answer keeps the words and the notice came within about 0.4 s, but the press could not be stamped; the library's done-line reads "Library ready." with one tick, and the stale line after a removal was found (D3). Block A2b: a note's Remove dims its row 23 ms after the press, Keep and the switch could not be timed; the notes list and a note for another game not read pass; a game with no notes gets no card and no borrowed words on both tries (Stardew Valley); a cover the plugin opens itself was not produced a third night. Block B1: none of six Pyro answers ends with one of the five chip lines (three of six end with the AI's own sentence about the bonsAI repository); the unreadable chat leaves you on "New chat" but the message words differ because the driver used the + icon; the Hunter question's note comes first, and a second wording that names the Hunter put it second; the section-above-the-ring case was not produced in three rounds. The Deck's library moved to 2026.11.10 on this day (the maintainer's yes, answer 1 of D144). **Usage:** at 09:45 five-hour 28, the week 48, Fable's own week 70; at 10:20 five-hour 75, the week 55, Fable's week 76. Two helpers (C1 and D3) ran on Haiku and landed first time.
- **14:12.** The five-hour window reset. Usage: five-hour 0, the week 57, Fable's own week 80. The maintainer has been asked three times whether a fresh Opus chat should take over at Fable's 75 percent line and had not answered by 14:12. Waiting: L1's second opinion, R1's security read, and lanes X1, M2 and N1 (not started). The third bookkeeper sweep (K3) moves the 09:10 to 11:20 landings and the Deck results into the roadmaps, the testing rows and the changelog.

- **14:12 to about 15:35 (the session's own clock labels ran ahead; these are the real times).** Thirty-five pieces were in by about 15:35 (tip `606388d72`, nothing pushed). Landed in this window: L1 ("Ask anyway" inside the warning's bubble), R1 (Reinstall really reinstalls, nine commits), the third bookkeeper sweep (K3), the first half of X1 ("Update Ollama?" asks first), A4b (the "+ then a chat that cannot be read" words), X2 (a Down route to the bar's Cancel on Search, Permissions and About, then X stops nothing), N1 (the short starter box, and the storage site named on every model download) and M2 ("AI & models", four sections on the Ollama tab). **With M2, every pick of the maintainer's table in D144 has landed.** **Reviews and second opinions:** L1's second opinion said land as built. R1's security read said land as is, and three small fixes were taken. X1's first half: the security read said land as is. X2's second opinion said land as is. N1's security read said land as is, and two wording fixes were taken. M2's second opinion said land after four small changes, which were made. **A gap and how it closed:** the helper building X1 found, before it removed X, that Search, Permissions and About had no D-pad route to the bar's Cancel, so X could not go yet; lane X2 built that route first and then removed X. **A clash:** M2's branch clashed with what had already landed (N1's shortened box) in one test file; N1 landed first, M2's branch was rebased onto the landed tip (`0e8070006`) and the one clash in the test file was settled there. **The Deck (build `794f77093`, its own screen):** block B2: a stopped answer, left and returned to, draws nothing under it, and twelve Downs reach a visible chip, the question box and Ask (the driver wrote UNCLEAR for one landing 70 px above the one before it; the session reads that as the normal order inside an answer, and both readings are kept); the three made-up bosses each open with "I have no specific notes on ..." with no borrowed words and the "No close match" line (the real-boss control passes; the "vortigant" typo question did not attach the Vortigaunt note and is not judged until the Deck's library is checked for that note); the wanted note comes third for both crowding questions; the unreadable-chat check could not run (the chats menu did not list the placed chat). Block B3: Down, Down from the question box lands on the bar's Cancel and Up returns to Ask (A on Cancel could not be judged: the small download had finished); "Library ready." goes after a removal and returns after an install; the "summed itself up" row could not run (the 94-turn chat did not sum itself up); the unreadable chat's toast and ring pass but its second line still used the old words, because the Deck reached "New chat" with + (fixed by A4b). **Usage:** at 14:12 five-hour 0, the week 57, Fable's own week 80; at about 14:30 five-hour 17, the week 59, Fable's week 82. The fourth bookkeeper sweep (K4) moves these landings and the Deck results into the roadmaps, the testing rows and the changelog. What is left is Deck work on this build, the report and the checks page round.

- **About 15:33 to 15:47: Deck block B4 (build `606388d72`, its own screen).** Written in by the fourth sweep after its brief was made. "Update Ollama?" opens with all five sites named and the ring on Cancel (B closes it, nothing downloaded). The Ollama tab shows four sections with "AI & models" first and the walk and the box pass with the AI on this Deck. Down from Permissions' last control and from Search's last row lands on the bar's Cancel; X stopped nothing on Permissions; A on Cancel stopped a pull; About could not run (four test pulls were the cap). The unreadable chat made with + says "You are still on a new chat."; the LT route from a new-chat spot was not tested.

- **About 15:50: the fourth bookkeeper sweep (K4) landed** (`f3092be0d`, `05403e693`, `aa57ac2d9`): everything up to Deck block B4.
- **15:48 to 16:22: Deck blocks C2a, C2b and C2c** (builds `606388d72`, hash `42be46176abc`, and for C2c `2369ed392`, hash `e7478cc84df3`; the Deck's own screen). **C2a (15:48 to 16:03):** setup PASS; the one real Ollama update PASS (box named five sites and about 1.5 GB, about 51 s, ring back on Update, 0.40.16 before and after, the AI answered); the update card's megabytes rose (36 to 1513 of 1545 MB) but its own site line left sites out, so the driver wrote FAIL on that one point (row P107-O1-UPDATE-CARD-01); the About half of the Cancel routes UNCLEAR (the 0.5 GB download ended before the presses). **C2b (15:58 to 16:05):** Cancel on the voice build PASS (669 ms); Reinstall PASS on both halves, the size line UNCLEAR (the build image was already on the Deck); the voice build PASS (about 91 s); voice input right after PASS. **C2c (16:09 to 16:22):** the early Cancel on a model download PASS (press made by script); the card's site line PASS; the About route PASS on the second try with a 1.4 GB model; the speech model's stop UNCLEAR (its progress line stayed at "0 of 148 MB"), its finish half PASS. Evidence and handovers `workshop:test-evidence/plan107-*` and `workshop:planning/assets/107-handover-C2a.md`, `-C2b.md`, `-C2c.md`.
- **16:00 to about 16:30: lane O2 found, fixed, landed and seen on the Deck.** The card's small site line read "From ollama.com, github.com and ollama.ai" (found about 15:50), lane O2 changed it to "... and 3 more" (`2369ed392`), and the Deck saw it on build `e7478cc84df3` at 16:13: within about half an hour. A lane, SM, was started on the speech model's frozen "0 of 148 MB" line (branch `refactor/p107-sm`).
- **Second opinion 5** (is the wipe's step list safe without the rehearsal on the stand-in PC?): run it with six changes: a dry run of the put-back in a scratch folder replaces the rehearsal; logs and Ollama's key pair archived too; one archive name throughout; no partial late copy; the put-back skips the pending-download note; the library version is checked before files are restored. Saved as `workshop:planning/assets/107-second-opinion-5-wipe.md`; the changes are in `workshop:planning/assets/107-runbook-W.md`.
- **About 16:25: the five-hour window passed 75 percent** and work paused until the 19:10 reset. **19:15: the wipe's backup started.**
- **19:12 to about 19:25: Deck block W1, the backup and the first wipe** (build `2369ed392`, front end `e7478cc84df3`, the Deck's own screen 854 x 534; handover `workshop:planning/assets/107-handover-W1.md`). The five-hour window reset at 19:12 and work resumed; 19:14 the backup, 19:15 the session read its numbers and checked the PC copy. **Backup PASS** (P107-W-BACKUP): one archive of the settings folder, chats, notes and library (217,724,381 bytes) on the Deck and on this PC, equal by size, hash and listing; a second small archive of logs; a dry run of the put-back in a scratch folder passed. **The dry run replaced the rehearsal on the stand-in PC that the plan called for and that could not run (second opinion 5).** About 19:20 the wipe: CANCEL1118-CLEAR-ALL PASS for "Clearing…" showing and the box closing by itself, "from the press" UNCLEAR both times (the press was not stamped; the whole wipe takes under a second); P104-M5-WARNING-FOCUS, the no-AI half, PASS; the starter-models box in its downloads-off form fits and names all six sites, but its body is 102 words against the step list's 59 to 95 (a point for the maintainer, not a new bug), and the downloads-on form was not seen (rows P103-STARTER-BOX-01 and P107-N1-SHORT-BOX-01 stay open). Evidence `workshop:test-evidence/plan107-P107-W-BACKUP.json`, `plan107-CANCEL1118-CLEAR-ALL.json`, `plan107-P104-M5-WARNING-FOCUS-noai.json`, `plan107-P103-STARTER-BOX-01-try2.json`, `plan107-P107-N1-SHORT-BOX-01.json`.
- **19:25 lane SM landed (`350db9c5c`); 19:33 the fifth bookkeeper sweep (K5) landed; 19:37 to 19:42 Deck block W2a, the second wipe and the first-time setup** (build `ea30fe65e`, front end `e7478cc84df3`, the Deck's own screen; handover `107-handover-W2.md`). The second Clear all data again showed "Clearing…" (217 ms), closed by itself and showed the toast. **P105-FIRST-RUN-STEPS-01: all seven lettered parts PASS** (popup 96 to 436 of 534, grey OK starts nothing, totals 6.9, 6.6, 6.1 and 5.8 GB, the switch saves, one Down lands on OK, the card shows with Stop, "The AI is ready on this Deck" after 3.5 minutes; 21 presses to OK, 24 to the card). The new files came to about 7.38 GB against the popup's 6.9 GB (Ollama takes 2.49 GB once unpacked): a note, not a fail. The card's small print left out githubusercontent.com: the same afternoon's lane O3. The speech model's progress line was not caught on this run (the first-time card never names the speech models). Evidence `workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`, `plan107-CANCEL1118-CLEAR-ALL-second.json`, `plan107-P107-SM-SPEECH-PROGRESS-01.json`.
- **19:44 to 19:55: Deck block W2b** (same build; handover `107-handover-W2.md`). **P105-STARTER-VOICE-01 PASS** (the starter set built the voice engine and both speech models; the microphone recorded straight after). **P107-SM-SPEECH-PROGRESS-01 PASS on the second try** (a Reinstall: 0, 41, then 108 of 148 MB). **P107-VOICE-MODEL-STOP-01, the stop half, PASS** (the click, made by script, came at 59 of 148 MB; the card was gone 376 ms later; no part file); the finish half had passed in K5's sweep, so the row closes. After that stop the section read "Engine: whisper-cli not installed" although every engine file was on the Deck: lane VE, below. **P107-SLOW-ANSWER-LINE-01 UNCLEAR, case not produced** (the first answer took about 10 seconds against the 60-second limit, because the setup had just loaded the model); the picture of the line stays owed. Evidence `workshop:test-evidence/plan107-P105-STARTER-VOICE-01.json`, `plan107-P107-SM-SPEECH-PROGRESS-01-try2.json`, `plan107-P107-VOICE-MODEL-STOP-01-try2.json`, `plan107-P107-SLOW-ANSWER-LINE-01.json`.
- **19:54 lane O3 landed** (`773c1c180`: the first-time card names githubusercontent.com; unit-tested, not yet seen on the Deck; row P107-O3-SETUP-CARD-SITES-01). **About 20:07 lane VE landed** (`b7711f8e3`: a whole engine bonsAI built counts as there while the speech model is missing; the security read found nothing and said land as is; a Deck check was running as this was written; row P107-VE-ENGINE-LINE-01).
- **19:56 to 20:02: Deck block W3, the put-back** (build `34dfb8d91fac`, handover `107-handover-W3.md`; **the outside screen was live, page 1500 x 844, not the Deck's own 854 x 534**). **P107-W-PUTBACK PASS on every line:** both models, the library 2026.11.10 through the plugin's own button, 45 settings keys with none missing or different from before the wipe, five chats, the notes file, four permission switches on, the Strategy chip, the help chip dismissed, chips drawing, ten browser keys written back by script after the reload (a write before the reload was lost). The session checked the settings file, the notes file, the index and all five chat files against the archive by fingerprint at 20:02: all the same. Evidence `workshop:test-evidence/plan107-P107-W-PUTBACK.json`. **20:10 the small-rows driver started.** Of block W, only row 38's picture (the slow-answer line) and row 36's other form (the downloads-on box) are not done.
- **The sixth bookkeeper sweep (K6)** moves these into the roadmaps (`a413a3998`), the testing rows (`c46b2364a`) and the changelog. Five small things for the maintainer are filed in Bugs; they are not bugs yet. **Rig notes** (no testing document holds such notes, so they are kept here): in Settings, "Clear all data..." sits to the right of "Clear cache...", not below it, so a walk Down never lands on it; the microphone control on Main is one Left of Ask; browser keys written before a plugin reload are lost, so write them after the reload. More from the three handovers: the first RB can be swallowed (read the tab after each press); Quick Access closes when the starter box opens and the ring then lands on the tab bar; `deck_pressButton` needs `buttons` as a list and `deck_pressChord` wants plain strings; a walk to text that is not on the screen runs to the end of the list and replies with a very long answer; the plugin's own log folder is empty after a wipe, so read the Plugin Loader journal.
- **About 20:10 to 20:17: Deck block S3** (build `34dfb8d91fac`, commit `b7711f8e3`; the outside screen was live, page 1500 x 844; handover `107-handover-S3.md`). **P107-VE-ENGINE-LINE-01 PASS:** after a Reinstall stopped at 83 of 148 MB (press made by script, the card gone in 0.67 s) the section read "Engine: whisper-cli ready" and "Model: base.en not downloaded" with "Install voice engine"; Install then fetched only the model, size and sha256 as pinned. The row is closed. **CANCEL1118-CHATS (the "Summing up" half) and P105-TEN-CHATS-ASK-01 COULD NOT RUN:** a chat placed on disk is not listed until the plugin reloads, and the test chat's menu reads "Sum up again"; both stay owed.
- **20:15 to 20:30: Deck block Z, God of War (app 1593500)** (same build, the outside screen live, not the Deck's own; handover `107-handover-Z.md`; the press at 20:23). The warning showed (about 3,871 MB free, 5,872 MB needed). **Ring part PASS on the outside screen:** one Down then one Up reaches "Ask anyway", and Down from the warning's words reaches it; the Deck's own screen half stays owed. **P107-L1-ASK-ANYWAY-LOOK-01 passed in part:** the button sits inside the bubble under a 0.99 px line, the fill has two see-through stops; Right goes to Copy and Left from Copy goes to the words (the known note); entering from Retry takes two Downs to reach the words; Down from the button reached "Show details", not "Helpful" (unclear). Not run: B on the button and three Lefts, the reloaded warning, the two character accents. The look itself is for the maintainer's eye (picture on the checks page). **P107-A1-ASKING-01 passed in part:** "Asking…" with its turning ring on the first frame, the button did not move, a second A added nothing (count 0 to 1); "within one frame" UNCLEAR (58 ms after the press, but the page drew only 2 frames under the game's load). **P107-ASK-ANYWAY-HEAVY-01, the press, MEASURED:** the AI loaded, free memory fell to 1,323 MB with about 6,600 MB of swap in use, and after 180.2 seconds the plugin showed "Ollama did not finish within 180 seconds for model gemma4:e2b-it-qat." No answer; the Deck did not freeze; the game closed and 11,624 MB were free. Filed as an open call for the maintainer in the heavy-game entry, not as a new bug.
- **20:30 to 20:45: the end block** (same build, the outside screen live; evidence `plan107-P107-END-SMOKE-01.json`, `-END-PUTBACK.json`, `-END-OVERLAY.json`, `-END-CHIP-JUNK.json`). The smoke test PASS (an answer in about 30 seconds; 29 Hollow Knight sections attached, seen under "Show details"); the mode chip back to Speed; the performance overlay back to level 3; the test chat deleted, the maintainer's four chats there, the Hollow Knight chat open; the session's scratch on the Deck deleted; the only settings key differing from day one is the library version (on purpose); holds released. A chip label that seemed to end in junk characters is the chips' scramble animation caught part way: a note, not a bug (the driver could not see it finish). Not re-read on screen: the permission switches and the voice engine's words. **Not done:** saving the walks again on the final build (`P104-WALKS-RESAVE-01` and the two Ollama-tab walks) stays owed.
- **Lane DUP landed (`e09c4d0c6`, tests only):** the fake built engine of the voice tests is written once in a shared helper; the copy-paste count of the back-end tests is back to its best, 1801 (the landing checks had let it rise to 1816 and sweep K6's quick check caught it). **Sweep K6 landed** (`11e3ee667` roadmaps, `051685246` testing rows, `a6c982a6a` changelog and run log). **The checks page got a "Plan 107 (20 Nov)" round:** 22 items, 33 pictures.
- **The seventh and last bookkeeper sweep (K7)** writes the last results into the roadmaps, the testing rows and the changelog, and audits the testing rows and the roadmap lists against the newest evidence: every row's leading status now agrees with its newest note, and the entry for the stopped Reinstall's engine line moved to Done. **Still open on purpose:** the Deck's own screen half of "Ask anyway"; the slow-answer picture; "Sum up this chat" and the ten-chats case; the walks to save again; the README clips (block R, not run); the stand-in PC block (not run: Steam on this PC no longer hears the pretend controller's Guide button after a restart); the first-time setup card's site list on the Deck (`P107-O3-SETUP-CARD-SITES-01`); the starter box's downloads-on form.
- The report is section 16.

## 16. Report

Written 2026-11-20, late evening, by the chat that ran the plan. The run took two days (19 and 20 November). It was
stopped three times by the five-hour usage limit and picked up again from the pick-up file each time.

**In one breath:** 44 pieces landed on `experimental` and nothing is pushed. Every pick from mock-up board 6 is built.
The Deck was wiped, set up from nothing and put back, and your settings, chats and notes are the same files as before,
checked by fingerprint. The last check, "Ask anyway" beside God of War, did not freeze the Deck but gave no answer.

### 16.1 What needs you first

1. **Nothing is pushed.** About 150 commits sit on `experimental` on this PC. Say the word and they go up. The library
   was not published either: the note fixes of this plan (16 notes and 5 word-list entries corrected against the wiki)
   reach a Deck only after you publish a new library, and that entry closes only on your word.
2. **"Ask anyway" beside God of War gave no answer.** The warning showed with the right numbers (about 3.9 GB free, 5.9
   GB needed). After the press the AI loaded, free memory fell to about 1.3 GB with 6.6 GB of swap in use, and after 180
   seconds the plugin said "Ollama did not finish within 180 seconds for model gemma4:e2b-it-qat." The Deck stayed
   responsive throughout, and memory came back after the game closed. The call for you: is a three-minute wait that
   ends in a failure acceptable, or should the warning say an answer is unlikely, or should the wait be cut short? This
   needs a drawing before it is built; none is drawn yet.
3. **Open calls that change what you see, none of them drawn yet.** The rule says each is drawn before it is asked. I
   ran out of allowance for a board 7, so these are listed, not asked:
   - The download card's small line now reads "From ollama.com, github.com and 3 more". Should the card have room to
     name every site?
   - Cancelling a Reinstall of the voice engine leaves no engine and no speech model until Install is pressed again.
     The line under the button says so. Is that what you want, or should the old engine come back?
   - The box before the first downloads fits with nothing to scroll, but with Internet downloads off it runs to 102
     words; the aim was about 80.
   - The first-time popup says Ollama is "about 1.5 GB". That is the download; on disk it takes 2.5 GB.
   - After OK in the first-time popup, Quick Access stays on the tab it was on, and the setup card shows only on Main.
   - The ending cover leaves the follow-up choice outside the cover.
   - A made-up "final boss" answer sits wholly behind a spoiler cover, so the honest opening is hidden too.
   - Community copies of open models are matched to their family by the start of their name.
4. **Two search switches are on, each with a cost.** Borrowed advice after the honest opening (the fifth try) is on: a
   second reader found 6 of 6 answers clean of borrowed detail, but it costs two right notes ("gunner or scout",
   "romance a woman") and some bosses still get invented detail. The crowding fix is on: 0 right notes lost and 15
   more found, but it helped only 1 of the 4 Left 4 Dead 2 rows it was written for, and its margin is one question.
5. **Left on the Deck on purpose:** the backup made before the wipe (`p107w-backup.tgz`, 218 MB, with its notes and
   logs files) and the day-one backups (`p107-settings-backup.*`, `p107-chat-slots-backup`), all in the home folder,
   with copies on this PC in `C:\Users\still\p107-deck-backup\`. Delete them when you are satisfied. One extra speech
   model (tiny.en, 78 MB) is on the Deck since the first-time setup; the plugin has no button to remove it.
6. **This PC as the stand-in is parked.** After a deploy and a Steam restart, Steam on this PC no longer hears the
   pretend controller's Guide button, so Quick Access cannot be opened. The whole stand-in block (section 10) did not
   run, and the wipe's rehearsal was replaced by a dry run of the put-back in a scratch folder on the Deck (second
   opinion 5 said that was enough; it passed).
7. **An outside screen became live on the Deck at about 19:56** and stayed live. Everything after that (the put-back,
   the small rows, God of War, the end) is marked "outside screen". The Deck's-own-screen half of the "Ask anyway" ring
   check is still owed.
8. **Two older notes of yours on the checks page look unanswered.** On a Fallout note: "This could be an alpha
   deathclaw? I'm not sure. In any case, the note should have a sentence or two on the distinction if it's relevant".
   On a Left 4 Dead 2 note: "Let's see about expanding the defib note to which campaigns + chapters it's found on."
   Neither was part of this plan; both are named here so they are not lost.
9. **One entry I did not close on my own reading.** The stopped-answer Down loop is fixed and I read the Deck's run as
   a pass, but the helper that ran it wrote "unclear" and the repeat (three times, in two chats) was not done. It
   stays open until you say.
10. **Still yours, as section 12 says:** the kids-lock and parental-lock checks, Doom 64 played once, the ghost-strip
   finger check (it has new one-minute steps), Y on Main with Steam's keyboard open, the monthly reads, and your eye on
   the new looks. The checks page has a "Plan 107" round with the pictures side by side.

### 16.2 Fixed, and seen working on the Deck

- **Asking and answering:** Clear keeps the Helpful row; a stopped answer no longer traps Down in a loop (see 16.1,
  point 9); after + and a
  chat that cannot be read, the words say you are still on a new chat; the Pyro chip no longer leaks into other
  characters; the Hunter question finds its note; a made-up boss gets the honest opening; the newest notes no longer
  crowd out the older right one.
- **Downloads:** "Update Ollama?" asks before it downloads and names five sites; the one real Ollama update ran in 51
  seconds with megabytes going up; the bar has a Cancel button, reachable by Down from Main, Search, Permissions and
  About, and X stops nothing; a download cancelled in its first second leaves nothing behind (the press was made by
  script); the library's "Library ready." line is true after a removal and a reload.
- **The Ollama tab:** the first section is "AI & models" with one "AI models" button; the typed-name field is reachable
  by D-pad.
- **Voice:** Reinstall really removes and rebuilds (91 seconds); Cancel while building stops in 0.7 seconds and leaves
  nothing half-built; the engine's record checks out after a build; the microphone records straight after; the speech
  model's line now shows megabytes going up, and a stop part way leaves no half file; after such a stop the section
  says the engine is ready and only the model is missing.
- **A fresh Deck:** Clear all data shows "Clearing…" and closes by itself; with no AI installed the answer says so and
  one Up reaches "Open the Ollama tab"; the first-time popup fits, its totals add up, grey OK starts nothing, and the
  whole setup ran to "The AI is ready on this Deck" in three and a half minutes, voice engine included.
- **"Ask anyway":** it sits inside the warning's bubble; one Down then one Up reaches it; from the press it reads
  "Asking…" with a small turning ring, and a second press does nothing (outside screen).

### 16.3 Landed and proven by tests, with the Deck check still owed

Stop cannot hang on a stalled answer. Cancel while a download is still connecting. "Load order" and the mod lookup.
The summary row above the answer (the placed chat did not sum itself up on the Deck). The download card's line
wording. Community copies of open models. The first-time setup card naming every site (it needs another first-time
setup). The short starter box's other form ("Also install the starter models?"). The look of "Ask anyway" on two
character colours. The timer guard.

### 16.4 What failed or stayed unclear, and why

- **God of War:** see 16.1, point 2.
- **"From the press" timings** (Clearing…, Saving…, switch flips): the rig cannot stamp the instant of a press that
  opens something outside the panel, so these read "unclear", not "pass".
- **The slow-answer line:** the first answer after the fresh install took 10 seconds, so the line rightly did not
  show. Its picture is still owed.
- **"Sum up this chat" and the ten-chats case:** both need a prepared chat, and the plugin only notices a chat placed
  on disk after a reload.
- **Cancel part way through the library, the "2 jobs" chip, "Removing the library…":** the library is 5.9 MB and
  arrives in a second and a half, and Quick Access closes while that box is up.
- **Not run for lack of time or allowance:** the README clips (block R), the free-play sweep, saving the walks again on
  the final build, the ghost-strip one-way try, the recording of a long answer writing, the LT route of the unreadable
  chat, the "vortigant" typo row, the self-opening cover, three of the five prepared setups from second opinion 4.
- **Two lanes did not run because their bug was measured and not seen:** the Developer tab's last row under the Open
  all band, and size watchers that answer late.

### 16.5 Found on the way

**Found and fixed the same day:** the download card's site line left two sites out; the first-time setup card left one
out; the speech model's line sat at "0 of 148 MB" (the download tool reported nothing, so on a slow line it would
have sat for minutes); the section said "not installed" for a whole engine after a stopped Reinstall; the + route to
an unreadable chat showed the wrong words; three tabs had no D-pad route to the bar's Cancel.

**Found and filed, not fixed:** the Heavy character lost its end-of-answer line; three of six Pyro answers plug "the
bonsAI repository"; Quick Access closes itself when a box opens on the Deck's own screen; the dock's "Show details" copy
can hold the ring while hidden; the chip gap is 2.7 px where 8 was meant; RB and LB do nothing on the question box;
the notes line reads "(+1 more)" with three attached; Up and Down on the typed-name row return to the ×; Up from the
chips skips a stopped answer; Left from Copy on a warning goes to the words, not the button; entering a warning from
Retry takes two Downs to reach the words; the first-time setup card shows no line for the speech models; the Voice
input fold closes after a tab change; after a wipe Steam's spinner shows for about 40 seconds.

**Looked like a bug and is not:** a chip label ending in odd characters is the chips' scramble animation caught part
way.

### 16.6 The yes-or-no list: checks only tests can prove

Say yes to close each on its tests, or no to keep it open.

1. **The steps before a download starts** (waking Ollama, the warm-up list) when Cancel comes in the first second. The
   cancel itself passed on the Deck by a timed click.
2. **The two out-of-focus halves** (the details strip, Undo). Never produced on a real screen in three plans.
3. **A note offer staying dismissed after a screen-only reload.** The old route to produce it is closed for good.
4. **A section opening above the ring at a tab's end.** Not produced.
5. **"From the press" within 100 ms** for Clearing…, Saving… and the switches.
6. **Cancel while a download is still connecting,** and cancel part way through the library.
7. **The two entries measured and not seen** (Developer tab's last row; late size watchers): close them as not
   reproducible?

### 16.7 The code work

**Size.** From the plan's own commit to the end: 151 commits. Code: 102 files, about 4,300 lines added and 950
removed. Tests: 124 files, about 9,600 lines added. Documents: 69 files.

**Where it landed.**
- `src/features/ai-connection` (33 files): the "AI & models" section, the Update box, the setup job's card lines and
  site lists, the two probes before Stop decides Ollama was not running.
- `src/features/downloads` (17) and `src/features/models/pull-box` (14): the bar's Cancel button and its D-pad routes,
  the card's lines, the short download boxes, community copies, the typed-name field.
- `src/features/answer/transcript` (13) and `src/shared/dpad` (7): the stopped-answer loop, the summary row, "Ask
  anyway" in the bubble and its routes.
- `py_modules/backend/voice` (10): the build's safety (old engine put back on a failed or cancelled build, one lock,
  a record and a second marker), a real Reinstall, the download's progress, the readiness answer.
- `py_modules/backend/ollama` (9) and `py_modules/backend/knowledge` (7): megabytes on the update, the file site in
  every box, Cancel while connecting, the last-seat rule for crowding, the borrowed-advice rule.
- Data: 16 notes and 5 word-list entries corrected against the wiki.

**How it was built.** Each piece was written by a helper in its own copy of the repo from a written brief, read by this
chat, and landed one at a time with the full checks. Voice, downloads and consent changes had a security read before
landing; those reads found real gaps in five lanes (for example a failed move that could delete the old engine, and
a process id file that could have stopped an unrelated program) and each was fixed first. Five second opinions
changed the work: the Down loop only exists after stop, leave and return; three "never produced" checks had setups;
the wipe was safe with six changes.

**Surprises, and how each was handled.**
- The usage limit stopped the run three times. Timers woke it after each reset and the pick-up file carried the state.
- Helpers' briefs contradicted the code in five places before go; the first second opinion caught them.
- Deck helpers run out of working memory after about 100 presses and reads. Blocks were cut to three or four checks.
- A landing failed twice for reasons of mine: a wrong base (an empty pick) and a real clash in one test file.
- The landing checks let a copy-paste count slip past its best by 15 lines; the bookkeeper's quick check caught it and
  a helper moved the repeated lines into one shared file.
- Browser keys written before a plugin reload are lost; they must be written after.
- "Clear all data..." is to the right of "Clear cache...", not below, so a walk by name never lands on it.

**What would have made the session easier.**
- A way to stamp a press's instant from the rig, so "from the press" checks can pass or fail.
- A plugin control that reloads the chat list, so a prepared chat can be placed without a reload.
- A larger test library, or a slow-download switch for tests, so "cancel part way" can be caught.
- The stand-in PC surviving a deploy without a Steam restart.
- The landing script catching the copy-paste count. It let the rise through twice; why is not yet known.
- A cheaper model for the chat that runs the plan: this one used most of its weekly allowance.
