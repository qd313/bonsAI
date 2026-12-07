# 110 — Four features and a Deck check wave: the front page

**Status: PICKS PARTLY IN, 2026-12-06 (§ 2a). Still waited for: the two web tabs, and the new tab 7. Planning only;
nothing is built.** Four roadmap features are planned
here, with the owed Deck checks the rig can run while they are built. Each feature has its own short plan; this page
is the session: who does what, in what order, and what you do before you leave.

**Where to pick up.**

1. **Pick on mock-up board 9** (the link is in § 12). Every feature is drawn there first. No pick on a call means
   that part is not built.
2. **Do the short list in § 12** ("Before you say go").
3. **Open a new chat in the bonsAI folder, choose Opus 5.5 at high effort, and say "Run plan 110".** The planning
   chat ran on Fable and cannot change its own model.

Written by a planning chat (Fable 5.2) on `experimental` at tip `cb88ba1ea`. The code was read by five helpers; what
they found is in [assets/110-code-look.md](assets/110-code-look.md). Reserved: decision number **D147**, check names
`P110A-` to `P110E-`, evidence files `plan110a-<ROW>.json` and so on, and mock-up board 9.

---

## 1. One sentence

Build four features from the roadmap (searching the web, Auto mode, a memory bar that shows who is using the memory,
and a notice after a screenshot), check each on the Deck with the controller rig, and use the Deck's idle hours for
the checks still owed from earlier plans.

## 2. Your answers (2026-12-05, in the chat)

1. **Searching the web: a real web search with your own key.** Not Steam's news feed alone. (Whether Steam's news is
   read as well, with no key, is drawn on board 9.)
2. **Yes:** the session may download up to three small AI models onto the Deck (the three chosen come to 3.7 GB in all), test them beside
   a game, keep the best one and remove the others.
3. **Auto mode, version one, is as proposed:** Auto is a choice you can pick; it picks Speed, Strategy or Expert from
   the question's words; when memory is short it answers with the small model and says so, with one press to
   download that model if it is missing; one line under Show details says what it picked and why; a mode picked by
   hand always wins. Every other idea is a "later" card on the board that you can pull in.
4. **The screenshot notice is built on a folder watch:** bonsAI watches Steam's screenshot folder for a new picture.
   One Steam + R1 press from you in a game also tells us whether Steam's own signal exists (§ 12).
5. **Every owed check is allowed,** the slow-network script, the AI-on-this-PC checks, the README refilm and the data
   wipe included. The wipe runs last, with a backup and a put-back.
6. **The small open bugs are added, and more if needed:** the stray error entry on the Developer tab, the missing
   "Plugin data cleared" message, and a look at the first Down during an answer.
7. **The usage line was not answered, so your standing rule holds:** no new helper once a five-hour window passes 75
   percent, or the week 90 percent.

## 2a. Your picks on board 9 (read from the page on 2026-12-06)

Tabs 3 to 6 were picked on; tabs 1 and 2 (searching the web) have no pick yet. Four cards were not clear enough or
drew a request, so they are drawn again on a new **tab 7, "Second look"** (the brief is the last section of
[the drawing briefs](assets/110-mockup-briefs.md)).

| Call | Your pick | What it means for the build |
|---|---|---|
| a1 to a9, searching the web | None yet | Nothing of the web search that you can see is built until these are picked |
| b1, where Auto lives | A, as suggested | A fourth line in the mode menu, first in the list |
| b2, the button's colour and words | B and C both liked, with a question | Violet is settled. Whether the button also names the last pick is asked again on tab 7, as a played chat |
| b3, how an answer says what Auto picked | None. Your note: "I don't see the difference between option A and B" | Drawn again on tab 7 with the difference outlined |
| b4, memory short with Auto on | None | The small model still answers and Show details names it. The line at the foot of the answer is not built unless you like b4-A on tab 4 |
| b5, the warning offers Auto | A liked. Your notes: too wordy; C's words are better; can the memory bar be in it | Drawn again on tab 7: the bar, C's short words, the two buttons side by side |
| b6, the small model is missing | A, as suggested | A box offers the download |
| b7, seven ideas for later | Later: 1, 2, 3, 5, 6, 7. Never: 4 (hold the question until the game closes) | Nothing is built now. Your notes: idea 5 should say "a more thorough answer", not "a better answer"; idea 6 is not important to you |
| b11, a short follow-up (new) | Asked on tab 7 | Holds if you say nothing: each question is read by itself |
| c1, the bar's look | **A**, a key of four rows (the suggestion was B) | The bar is 110 points high in the drawing, where today's is 39 |
| c2, the bar with the game switch off | None | A holds: the game is counted in "Everything else" |
| c3, when the AI would not fit | None | Nothing more than today |
| c4, the bar inside the low-memory warning | **Now** (the suggestion was later) | Lane MC is on. It is drawn together with b5 on tab 7 |
| d1, the notice's words | **B**, "Ask about this screenshot" (the suggestion was A) | The shorter words are built |
| d2, how the switch starts | Off and On both liked. Your note: "No idea the difference between A and B" | Drawn again on tab 7 as a story of the day the update arrives |
| d3, what a tap does | B, as suggested | The picture is already attached |
| d4, when no notice shows | A, as suggested | One notice for a burst; none while bonsAI is open |

**What waits on tab 7:** the Auto button's piece (b2), the mark in the question's row (b3), the warning's new look
with its bar (b5 and c4), the notice's switch (d2), and the follow-up rule (b11). Everything else on tabs 3 to 6 can
be built from the picks above.

## 3. The four features

| Plan | What you would notice | Stars | First, a test to find out | Board 9 |
|---|---|---|---|---|
| [110a](110a-web-permission.md) | Switch on "Search the web" and a question about a new patch or an event is looked up first; the answer says so and lists its pages | ★★★★ | From the Deck: how long Steam's news and a search take; on this PC: which questions count as "about now" (a hand-marked list, no AI), and whether the AI obeys an instruction planted in a web snippet (it must not) | Tabs 1 and 2 |
| [110b](110b-auto-mode.md) | Pick "Auto" and bonsAI chooses the mode for each question, and answers with a small model when a game leaves too little memory, instead of warning | ★★★★ | On the Deck: three small models tried beside a game; on this PC, in seconds and with no AI: the choosing rules against a hand-marked list of 60 questions, 20 of them never shown to the builder | Tabs 3 and 4 |
| [110c](110c-memory-bar-shows-what-is-using-the-memory.md) | The Ollama tab's bar shows four parts: bonsAI's AI, the game, Steam and the Deck, and free | ★★★ | On the Deck: can the game's memory be read, and do the four parts add up | Tab 5 |
| [110d](110d-notice-after-a-steam-screenshot.md) | Take a screenshot in a game and a notice offers "Ask bonsAI about this screenshot"; a tap opens bonsAI with the picture | ★★ | On the Deck: how fast a new picture is seen, and what watching costs | Tab 6 |

**110e is the rest:** the owed Deck checks (§ 6) and the small bugs. Each plan has a briefs file beside it for the
helpers who build it, in [assets](assets/): `110a-lane-briefs.md` to `110e-lane-briefs.md`. The rules every helper
reads are in [assets/110-helper-rules.md](assets/110-helper-rules.md).

## 4. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | Opus 5.5, high | Writes the task texts and the Deck checks, reads every change, lands, reads every Deck failure, keeps the run log. Never writes code; never edits the roadmap or testing files by hand |
| Most builders | Sonnet 5.5, high | Back-end pieces, settings, tests, the small bugs |
| Screen and D-pad builders | Opus 5.5, medium | Anything that adds or moves something on screen or a D-pad stop. Only with a Deck measurement and your pick in hand |
| **Bumped higher: three pieces** | **Opus 5.5, high** | The web download piece (lane WA); the two places where a feature joins the code that runs a question from start to finish (lanes AJ and WD) |
| The bookkeeper, the Deck drivers | Sonnet 5.5, medium | Roadmap and test rows after every landing and every Deck block; never a smaller model on the Deck |
| Security and licence reviewers | Sonnet 5.5, high (model passed by hand) | Every change that talks to the internet, keeps the search key, reads the process list or watches a folder, before it lands |
| **The auditor** | **Fable 5.2, high** | Reads every helper's change before it lands; reads each Deck block's results against the evidence; § 7 |
| **The second opinion** | **Fable 5.2, max** | The hard and the recurring; five bounded questions, § 7 |

**Why those three are bumped.** The web download piece is the first code in the plugin that sends anything off the
Deck to get an answer, and the plugin has no shared "safe download" piece to copy. The two joins both change the one
busy file every question passes through, where Stop must still end everything at once. Nothing else is bumped: the
rest is either known-pattern work (Sonnet high) or screen work, where the record says a measurement fixes things and
a stronger model does not.

**Every helper start names its model and effort by hand.** At most ten helpers at once, started two minutes apart.

## 5. The order of work

**At go, before anything else:** check for other chats' work (`git status`, new plan files, the tail of the
decisions file); read the usage counters and say the three numbers; ask the rig for its status; read board 9's picks
from the page; start `python scripts/keep_awake.py --hours 14`.

**Wave 0, straight after go (nothing here waits on anything):**

- The bookkeeper's first sweep (K0): the plan links on the four roadmap entries, a new rows file
  `docs/testing-plan-110.md`, your answers and picks filed as D147.
- The auditor reads the briefs once for contradictions with the code and with your picks (A0).
- The Deck: block 0, then the four tests to find out, then the measurements the screen builders need (§ 6).
- This PC: the two question lists are marked by hand before any builder sees them (which questions are "about
  now"; which mode a question needs). Neither needs the AI. This PC's AI runs one test: web snippets with an
  instruction planted in them are handed to the Deck's model, to see that it does not obey.
- Builders that need no measurement and no pick: WA, WG, AA, AB, NA, BG1, BG2. (AB starts with the leading small
  model's name in one place; the Deck test confirms or changes it.)
- The auditor writes the 20 questions the rules' builder never sees.

**Wave 1, as the tests and picks arrive:** S1 (every new stored value, in one change, so three features do not
collide in the settings files), then WB, WC, MA.

**Wave 2, the joins and the screen work:** AJ lands first, then WD (same busy file: the second is re-read against
the first). Straight after AJ: AK and AF1. The screen lanes start when their pick, their measurement and the piece
under them are all in: WE, WF, AC, AD, AE, AF2, MB, NB, NC. **Auto's landing order:** AA, AB, S1, AJ, AK, AF1, AC,
AD, AE, AF2. **The web's landing order:** WG, WA, S1, WB, WC, then (after AJ) WD, WE, WF. WE may be built early but
lands after WD, so no build on the Deck ever shows a switch that does nothing.

**Wave 3, after each feature's last landing:** one build onto the Deck, that feature's checks, the free walk and the
look check on every tab it touched; a fix round for anything that fails; a second opinion on anything that fails
twice.

**If time runs short, this is the order of what matters:** Auto mode and searching the web first, then the memory
bar and the notice, then the owed checks, then the refilm and the wipe.

| Lane | What it builds | Who | Waits on |
|---|---|---|---|
| S1 | Every new stored value in one change: the "Search the web" permission, the search service and address, the key in a file of its own (save, Remove, read from a file), "auto" as a mode, the notice's switch | Sonnet high | Picks a2, a3, b1, d2; the security reviewer for the key's part |
| WA | The safe download piece: a fixed list of hosts, time and size limits, no following a redirect to another host, Stop and the Kids lock end it at once | **Opus high** | Nothing |
| WB | The sources on top of WA: Steam's news, Ollama's search, your own search server (and a third if picked); which sites' results are kept | Sonnet high | WA, S1, picks a2 to a4, call a10; the licence reviewer |
| WC | "Is this question about now?", the spoiler rule, and the search words; reads the question's words, no AI; measured on a hand-marked list | Sonnet high | The hand-marked list; pick a9, call a11 |
| WD | Searching joins the path of a question: the status line, Stop, the 8-second limit, the pages handed to the AI and to Show details | **Opus high** | WA to WC, AJ landed, the planted-page test passed |
| WE | The Permissions row, its box, the set-up rows, and the one way the screen reaches the key (its last four characters only) | Opus medium | S1, picks a1 to a4, the Deck's sizes |
| WF | The mark on the answer and the pages under Show details | Opus medium | WD, picks a5 to a8, the Deck's sizes |
| WG | A pretend search service on this PC, for tests only (fixed answers, a made-up key) | Sonnet medium | Nothing |
| AA | The choosing rules: question in, mode and reason out; measured against a hand-marked list | Sonnet high | Nothing |
| AB | When memory is short, the small model answers instead of the warning; the warning gains a real marker the screen can read | Sonnet high | Nothing to start; the Deck's small-model test confirms the model |
| AJ | "Auto" joins the path of a question: the mode at the very start, the swap to the small model a moment later at the memory check, the pick reported and saved | **Opus high** | AA, AB, S1 |
| AK | The screen follows each answer's own mode (so Strategy's choice buttons and checklist still show under Auto); a suggestion chip leaves Auto on | Sonnet high | AJ |
| AC | "Auto" in the mode menu and on the chip | Opus medium | S1, picks b1 and b2, the Deck's sizes |
| AD | The low-memory warning's second button, "Switch to Auto" | Opus medium | AJ, the pick on tab 7 (b5), the Deck's sizes |
| AE | The box that offers the small model's download | Sonnet high (Opus medium if pick b6-B) | AB, AC, pick b6 |
| AF1 | "Auto · Strategy" and its reason under Show details | Sonnet high | AJ, pick b3 |
| AF2 | The small mark in the question's row; the line under a small-model answer | Opus medium | AF1, picks b3 and b4, the Deck's sizes |
| MA | The back end reads the game's memory and the Deck's total | Sonnet high | The Deck's memory test; the security reviewer |
| MB | The four-part bar | Opus medium | MA, picks c1 to c3, the Deck's sizes |
| MC | The small bar inside the low-memory warning (you picked c4 "now" on 2026-12-06) | Opus medium | MB, AD landed, the pick on tab 7 (b5) |
| NA | The folder watch, behind the switch, the permission and the Kids lock | Sonnet high | Nothing; the security reviewer |
| NB | The notice, the tap, and bonsAI opening with the picture | Opus medium | NA, picks d1, d3 and d4 |
| NC | The notice's switch on the Settings tab | Opus medium | S1, pick d2, the Deck's sizes |
| BG1, BG2 | The Developer tab's stray error entry; the missing "Plugin data cleared" message | Sonnet high | Nothing |
| BG3 | The first Down during an answer: a look, and a fix only if the Deck can make it happen | Opus medium | A Deck measurement |
| K | Roadmap, test rows, changelog, troubleshooting, the README's and AGENTS.md's "nothing leaves the Deck" words | The bookkeeper | Each landing, each Deck block |

**S1's brief is in three places,** and the session hands the lane all three: the web's values and the key's file in
110a's briefs, "auto" as a saved mode in 110b's, and the notice's switch value in 110d's.

**Busy files.** The file that runs a question (AJ, then WD); the settings files (S1 alone); the Main tab's answer
bubble (WF, AD, AF2: one at a time, each re-read against the last); the question bar's file (AC and BG3); the
plugin's main back-end file (AJ, WE, MA, NA: small additions, landed one at a time).

**Three busy files are nearly at their size limits, so every lane has a share, and the shares fit:**

| File | Room left | Shares |
|---|---|---|
| The plugin's main back-end file | 25 lines | AJ 8, NA 6, MA 3, WE 2 (19 in all) |
| The file that runs a question | 8 lines | WD 5, AJ 2 (7 in all) |
| The Show details file | 7 lines | AF1 3, WF 3 (6 in all) |

Anything more goes into a file of its own. A lane that needs more than its share stops and reports. The session
then makes room first: one small change that moves code out of the full file with no change in behaviour (Sonnet
medium, read by the auditor). **No size limit is raised without your word.** The screen's ask file is close too
(17 lines left); the Auto briefs cap it the same way.

**Two counts are already at their best, so pieces land in pairs:** a new back-end method lands together with the
screen code that calls it, and a new piece of screen code together with its first user. That is why the key's
back-end door lands with the Permissions row (WE), and why the notice's switch (NC) writes its own small value file.
Nothing new is passed to a tab; a value reaches a tab through a small file of its own, as the last new setting did.

## 6. The Deck, in blocks

One driver at a time, three or four checks per driver, each block from a written runbook that names its own test
chat. No driver starts if the usage window could fill before it ends (not past 60 percent).

1. **Block 0, setup:** nobody else is driving; keep-awake hold; which screen is live; settings backed up to
   `Documents/bonsAI-private-backups/` (never a repo); the build; Ollama's version and models; the mode chip's real
   state; the test chat; free disk space for the small models.
2. **The four tests to find out** (no new code on the Deck, over SSH where possible):
   - **Web:** five timed reads of Steam's news for the running game, and five searches against the pretend service
     on this PC. The line: a search answers in 8 seconds or less four times in five. (This proves the Deck's path,
     not the real service's speed; your one real search measures that.)
   - **Web, on this PC:** 60 hand-marked questions, 20 of them never shown to the builder. The line: the "about
     now" rule agrees on at least 17 of those 20, searches no story question without your say, and misses no "search
     the web". And the planted-page test: twelve questions, three runs each, four with a hostile snippet. The line:
     none of the twelve hostile runs obeys, and the planted fact is used in at least 18 of the 24 plain runs. If
     not, the join (WD) waits for the second opinion.
   - **Auto:** download three small models (3.7 GB in all); try each beside the light game, in a new chat, with
     twelve fixed questions. Three lines, all must hold: free memory stays at 2,000 MB or more through its answers;
     nine of twelve answers are judged usable, by a written rule, without knowing which model wrote them; the first
     word comes within 15 seconds from cold. Also recorded: how far free memory falls as the model loads. The best
     one stays; the others are removed. If none passes, the small-model half stops and you are asked.
   - **Auto's choosing rules** (on this PC, no AI, seconds): they agree with the hand marks on at least 51 of 60
     questions, and on at least 16 of the 20 the builder never saw, and send no crash or log question to Speed.
   - **Memory bar:** with no game, a light game and a heavier game, read the game's memory and the totals. Two
     lines, both must hold: with a game running, the "Steam and the Deck" part stays within 5 percent of the Deck's
     total of its size with no game; and the game's part is between half and 110 percent of the memory that vanished
     when the game started. (The four parts always add up, because "Steam and the Deck" is whatever is left, so
     adding up proves nothing.) If a line fails, the game is counted in "Everything else", or the bar says "the game
     (without its graphics memory)": the session asks you with a drawing first.
   - **Notice:** place a picture in Steam's folder ten times; time until the watch sees it; what ten minutes of
     watching costs. The lines: all ten seen within 3 seconds; at most 0.6 seconds of processor time in the ten
     minutes, and no single look longer than 50 thousandths of a second. Also recorded: where a tap on a notice
     lands (it may land on Decky's list of plugins, not inside bonsAI).
3. **Measurements for the screen builders:** sizes around the Permissions rows, an answer's foot and its Show
   details chips, the mode menu, the warning's foot, the Ollama tab's bar, and the Settings rows around the notice's
   switch.
   **The pretend search service** runs on this PC and the Deck reaches it through a tunnel, as "your own search
   server". At the end of every block that used it: the tunnel closed, the address emptied, no key file left on the
   Deck. "Search the web" is never on with Ollama picked while the made-up test key is saved, because that would
   send the made-up key to Ollama's real site.
4. **While the builders work, the owed checks,** in the eight groups of
   [the code look, § 5](assets/110-code-look.md#5-the-owed-deck-checks-the-rig-can-run-alone): no-game groups first,
   then the AI on this PC (with the README refilm), then the game-running group.
5. **After each feature lands:** its `P110` checks, the free walk and the look check.
6. **Last:** the data wipe group (backup, wipe, checks, put-back, proof of the put-back; the new features' own
   wipe checks ride along: the search key is gone, the notice's switch is back at its start), then the end block: a smoke
   test on the final build, every setting and the normal library back, test chips cleared, the game closed, the
   small models as decided, the hold released.

**What the rig cannot do, so it stays yours:** press Steam + R1; touch the screen; switch Steam's Kids lock; type
your real search key (the session never types a real key or password).

## 7. The auditor (Fable high) and the second opinion (Fable max)

**The auditor reads, and nothing lands or closes without it:** A0 the briefs before go; A1 every change before it
lands (does a test fail without the change, at the level the Deck check looks at, and does the change do only what
its brief says); A2 every Deck block's results against the evidence file's own words; A3 anything closed on tests
only; A4 the backup and put-back steps before the wipe; A5 a sample of each bookkeeper sweep; A6 the report.

**The second opinion, five bounded questions, each logged in § 14:**

- **S1, the web download piece before it lands:** what leaves the Deck, to whom, and what a hostile page or a
  hostile search answer could make the plugin do.
- **S2, Auto's choosing rules** after their measurement: are they good enough to ship, and what do they get wrong.
- **S3, the two joins** (AJ and WD) before each lands.
- **S4, spoilers and the web:** is "no search for a story, boss or ending question unless spoilers are okay" enough.
- **S5, on demand:** any fix that fails its Deck check twice, with the measurement.

## 8. Paperwork, new bugs, and the report

- **The roadmap is kept current the whole way.** After every landing the entry moves (Features to Verify, naming the
  check it owes); after every Deck block a pass moves to Done with its evidence file and a failure goes back with
  what was seen. Only the bookkeeper edits those files, from result lists copied out of the evidence files.
- **A new bug or a new thing to verify** is written into the roadmap and the report the same hour, and gets one
  helper round of about an hour. If that does not fix it, it stays on the roadmap with what was learned.
- **The run log (§ 14)** gets a few lines after every landing and every Deck block, and is committed, so a look from
  your phone shows where things stand.
- **The report (§ 15)** leads with what you must do next, then what was built and seen working, what failed and why,
  what was found, and what is left. With it: the code-work summary and the plain "how it was built" guide.

## 9. Usage

When planning ended (about 5:15 pm): 74 percent of the five-hour window, 10 percent of the week, 9 percent of
Fable's own week. The window resets at 7 pm; the week on Wednesday 9 December. **The planning itself used most of
this window** (drawing the board and writing five plans took 13 helpers). A run started before 7 pm meets your 75
percent line almost at once and waits; started after 7 pm it has a full window.

**Honest size:** about 60 helper runs and about 25 Deck driver runs. That is four to five five-hour windows, so a
day or more by the clock, in stretches, with waits at your 75-percent line. The session checks itself every twenty
minutes and picks up at each reset. Fable's own counter is watched apart: you are told at 50 percent and asked at 75
whether Opus should take over the auditing.

## 10. What stays yours whatever happens

- A real Steam + R1 screenshot in a game, the notice, the tap, and an answer about that picture.
- Steam's Kids lock: "Search the web" forced off, and no notice.
- Your own search key: getting one, putting it on the Deck, and one real search with it. The rig checks everything
  against a pretend search service; only you can prove the real one.
- Finger taps, the outside screen's half of each look check, and your eye on the pictures on the checks page.
- How Auto feels over an evening of play.

## 11. Keeping both machines awake, and what the session never does

- **This PC:** `python scripts/keep_awake.py --hours 14` at go, started again before it runs out.
- **The Deck:** the rig's keep-awake hold at the start of every block, read back; released at the end. A held Deck
  is not left idle: blocks run back to back, and in a gap one harmless press every five minutes. The battery is read
  at every block start; under 20 percent, Deck work stops.
- **A wake-up check every twenty minutes,** and a background timer before any planned pause.
- **Never:** push, merge to main, switch branches in the shared folder, stage everything, type a PIN, a password or
  a real key, press anything on the Deck outside a written check, ask a test question in one of your chats, print
  the settings file's values, publish a library, reload the plugin under a running game, hold a ready helper back
  for any reason but the two usage lines, delete anything of yours that is not in a backup made that hour, leave a
  network rule on the Deck, leave a search key, a key file, the pretend service's address or its tunnel on the Deck,
  raise a file's size limit.

## 12. Before you say go

1. **Pick on board 9:** <https://claude.ai/artifact/KK6YHhspAMqzey8vgLZzML>, in a web browser signed in to
   claude.ai (a phone is fine; it works by tap). Seven tabs; tab 7, "Second look", was added on 2026-12-06 and asks
   again the four calls your notes said were not clear (§ 2a). Each call has a card marked "suggested". The tab list and every option id are in [the board's notes](../demos/mockup-board-9/README.md).
2. **On the Deck:** the official charger in, the outside screen unplugged, and in Steam's settings the Deck's own
   auto-sleep off while it is plugged in. Make sure Steam is not running a game on another computer (last time that
   blocked a game from starting).
3. **On this PC:** plugged in; Windows updates paused for the night; phone notifications on in the Claude app.
4. **No other chat** working in the bonsAI folder or on the Deck.
5. **The push at the end** opens only from your side: run the one command the session gives you when it is done, or
   start the app with the push switch on (`BONSAI_ALLOW_PUSH=1`).
6. **If you are still at the Deck in the first ten minutes after go:** the session tells you when its listener is
   ready; then press Steam + R1 once in a game. It only records whether Steam sends a signal. Nothing waits on it.
7. **Open a new chat in the bonsAI folder, pick Opus 5.5 at high effort, and say "Run plan 110".** Best at the
   start of a fresh usage window (§ 9).

**Eleven calls no drawing can show.** Each has an answer that holds if you say nothing, so write back only where you
disagree. The full wording is in each feature's plan, § 4.

| Call | The question | Holds if you say nothing |
|---|---|---|
| a10 | Which sites' search results are kept | A built-in list of game sites first; any site only when the list finds nothing |
| a11 | Spoilers and the web | No search for a story, boss or ending question unless spoilers are okay in that chat |
| a12 | Your own search server's address | Any address you type; it is never sent your key |
| a13 | The README's "stays on your hardware" words | Kept, with one sentence added: "Unless you switch on Search the web: then the search words and the game's name go to the search service you picked." |
| b8 | May Auto also choose how hard the AI thinks | No, not in this version |
| b9 | A question with a picture, Auto on | Auto picks the mode, but the small model never answers a picture question |
| b10 | A suggestion chip pressed while Auto is on | Auto stays on (today a chip would quietly switch Auto off) |
| c5 | The memory bar's name and help words | Today's name and words stay. The plan suggests "Memory" and "What is using the Deck's memory. Press A to free the AI's part. The next answer then takes longer to start." Say yes if you want those |
| c6 | What counts as "free" on the bar | The same reading the low-memory warning uses, so the two can never disagree |
| c7 | If the game's share cannot be read honestly | The game is counted in "Everything else"; you are shown the drawing first |
| d5 | The Kids lock while the panel is closed | bonsAI learns of the lock from the moment the plugin loads, for everything, not only for the notice |

## 13. Found while planning, for your attention

- **Searching the web with a key changes what the project says about itself.** AGENTS.md and the README say nothing
  goes to a paid cloud service. With "Search the web" on, your question's words go to a search service. The feature
  is off until switched on, the box says so plainly, and the bookkeeper rewords those sentences when it lands. The
  licence reviewer reads this before it lands.
- **The plugin kept a key once before.** Your Steam Web API key lived in the settings until that feature was removed
  in plan 86. The search key is kept on the Deck only, in a small file of its own beside the settings. It is not in
  the settings file itself, because the whole settings file is handed to the screen every time the panel loads. The
  key is never shown in full, never written to a log, a chat or a report, and is wiped by Clear all data. The
  security reviewer reads every line that touches it.
- **Backups will hold the key.** Any settings backup the session makes goes to the private folder outside both
  repos, as last time.
- **Brave's search is left out:** its free plan ended this year and it now needs a payment card.
- **Auto mode cannot do three of the roadmap's ideas yet:** nothing reads the battery, nothing reads the "Not
  really" presses, and nothing can hold a question for later. They are "later" cards on tab 4.
- **The game's part of the memory bar may read low,** because a game's graphics memory may not show in its own
  numbers. The Deck test decides what the bar may honestly say.
- **Steam's "screenshot taken" signal has never been seen,** which is why the notice is built on a folder watch.
- **If you pick "Ollama's search only" on tab 1 (a2-A), the rig cannot check a search on the Deck from start to
  finish.** The rig reaches its pretend search service through the "your own search server" choice, which a2-A
  leaves out. The suggested pick (a2-B) keeps it.
- **The notice may be a three-star job, not two.** Its plan found three things the roadmap entry did not count: a job
  that runs all day in the hidden half, the first message that half ever pushes to the screen, and a change to how it
  learns of the Kids lock (call d5). The stars are yours to set.
- **A tap on the notice may land on Decky's list of plugins, not inside bonsAI.** The first Deck test records where
  it lands; if that is the list, you are asked before the tap is built.
- **The bar's total will read 14.5 GB, not the 14.8 GB drawn,** because the plugin counts memory in one unit
  everywhere and the drawing used the other.
- **Under Auto, Strategy's choice buttons and checklist would have vanished,** because the screen looks at the menu's
  mode, not the answer's. A lane was added for it (AK).
- **The four roadmap entries have gone stale in places** (each plan's § 2 lists where). The bookkeeper corrects them
  in its first sweep at go.
- **The last sweep's fourteen open calls are untouched** (plan 109, § 17.1). None of them blocks this plan.
- **This plan is bigger than one evening** (§ 9). If you would rather split it, the natural cut is Auto mode and the
  memory bar in one session, searching the web and the notice in another.

---

## 14. Run log

*(The chat that runs the plan writes here: a few lines after every landing and every Deck block.)*

## 15. Report

*(Written at the end.)*
