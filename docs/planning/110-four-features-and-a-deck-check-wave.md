# 110 — Four features and a Deck check wave: the front page

**Status: THREE FEATURES, 2026-12-06. Searching the web was shelved by the maintainer that day (§ 2, answer 1), so
its lanes, checks and reviews are out of this session. Every drawn pick is in since 2026-12-07 (§ 2a); nothing on
the board waits for you. Planning only;
nothing is built.** Four roadmap features were planned
here, with the owed Deck checks the rig can run while they are built. Each feature has its own short plan; this page
is the session: who does what, in what order, and what you do before you leave.

**Where to pick up.**

1. **The picks on mock-up board 9 are all in** (§ 2a; the link is in § 12). To change one, change it there before
   you say go, and say so in the chat.
2. **Do the short list in § 12** ("Before you say go").
3. **Open a new chat in the bonsAI folder, choose Opus 5.5 at high effort, and say "Run plan 110".** The planning
   chat ran on Fable and cannot change its own model.

Written by a planning chat (Fable 5.2) on `experimental` at tip `cb88ba1ea`. The code was read by five helpers; what
they found is in [assets/110-code-look.md](assets/110-code-look.md). Reserved: decision number **D147**, check names
`P110A-` to `P110E-`, evidence files `plan110a-<ROW>.json` and so on, and mock-up board 9.

---

## 1. One sentence

Build three features from the roadmap (Auto mode, a memory bar that shows who is using the memory, and a notice
after a screenshot), check each on the Deck with the controller rig, and use the Deck's idle hours for the checks
still owed from earlier plans. A fourth, searching the web, was planned here and shelved on 2026-12-06.

## 2. Your answers (2026-12-05, in the chat)

1. **Searching the web: shelved on 2026-12-06** ("Yes, shelve it"). Your first answer, on 5 December, was a real web
   search with your own key. Once it was clear that this means an account and a key with a search service, or a
   search server of your own, you parked the feature. **Your lean for the later version:** Ollama's search (a free
   account and a key from ollama.com), and your own search server. Open question for then: whether that server can
   run on the Deck itself (most likely yes, at a cost in memory; not tried). The finished plan is kept:
   [110a](110a-web-permission.md), with its briefs and its two tabs on board 9. Nothing of it runs in this session.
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

## 2a. Your picks on board 9 (read from the page on 2026-12-06 and 07, three times)

Tabs 3 to 6 were picked on first; tabs 1 and 2 (searching the web) need none, because that feature is shelved. Four
cards were not clear enough or drew a request, so they were drawn again on **tab 7, "Second look"**, and you picked
there the same evening. A pick on a later tab wins over the same call's pick on an earlier one. One card was still
not settled then, the low-memory warning; it was drawn a third time on **tab 8, "Warning, simpler"**, and you picked
there on 2026-12-07 (both briefs are the last sections of [the drawing briefs](assets/110-mockup-briefs.md)).

| Call | Your pick | What it means for the build |
|---|---|---|
| a1 to a9, searching the web | None; the feature is shelved (§ 2, answer 1) | Nothing is built. Tabs 1 and 2 need no pick |
| b1, where Auto lives | A, as suggested | A fourth line in the mode menu, first in the list |
| b2, the button's colour and words | **B** (tab 7; on tab 3 you liked B and C) | The button is soft violet and always reads "Auto". It never names the last pick |
| b3, how an answer says what Auto picked | **A** (tab 7; the suggestion was B) | Only Show details names the mode. The small mark in the question's row is not built |
| b4, memory short with Auto on | **A**, as suggested (tab 8) | The small model answers, and one quiet line under the answer says so: "Answered with the small model. The game is using most of the memory." Show details names the model |
| b5, the warning offers Auto | **The room bar** (tab 8; the suggestion was the memory bar). Before that, on tab 7: "Not this" on today's warning and on the first redraw, and your note "All of this is too complex. I think we can use the memory bar, but we need to simplify it more. A sentence or two first, visualizations at the bottom of the response. Maybe show an overflow on the bar" | Two sentences ("The AI does not fit beside this game, but Auto's smaller AI does. Asking anyway may freeze the Deck."); then one outlined bar for the room beside the game, with the AI breaking out of its end in red, and one line ("Too big by 1.3 GB: needs 5.9, room for 4.6."); then "Switch to Auto" and "Ask anyway" side by side |
| b6, the small model is missing | A, as suggested | A box offers the download |
| b7, seven ideas for later | Later: 1, 2, 3, 5, 6, 7. Never: 4 (hold the question until the game closes) | Nothing is built now. Your notes: idea 5 should say "a more thorough answer", not "a better answer"; idea 6 is not important to you |
| b11, a short follow-up (new) | **B**, as suggested (tab 7) | A short follow-up ("And its second phase?") stays in the last answer's mode. Lanes AA and AJ each gain a small piece (110b, § 5) |
| c1, the bar's look | **A**, a key of four rows (the suggestion was B) | The bar is 110 points high in the drawing, where today's is 39 |
| c2, the bar with the game switch off | None | A holds: the game is counted in "Everything else" |
| c3, when the AI would not fit | None | Nothing more than today |
| c4, the bar inside the low-memory warning | **Now** (the suggestion was later) | Lane MC builds the room bar you picked on tab 8. That bar needs only two numbers the warning already has, so it no longer waits on the memory bar's own work |
| d1, the notice's words | **B**, "Ask about this screenshot" (the suggestion was A) | The shorter words are built |
| d2, how the switch starts | **Off**, as suggested (tab 7) | Nobody gets the new notice until they switch it on in Settings |
| d3, what a tap does | B, as suggested | The picture is already attached |
| d4, when no notice shows | A, as suggested | One notice for a burst; none while bonsAI is open |

**Nothing waits on the board.** Every lane can be built from the picks above.

**Three states no drawing shows,** each written into the briefs with what is built if you say nothing:

1. **Even the smaller AI would not fit.** The warning then has one button, "Ask anyway", and its first sentence
   stops at "beside this game." The words never promise a button that is not there.
2. **No game is running.** "Beside this game" would not be true, so the words say "in the free memory" where the
   code can tell, and the line under a small-model answer keeps its first sentence only.
3. **Almost nothing is free.** The bar's outline shrinks to a short stub and all of the AI's bar is red.

**Two names for one thing, built as drawn:** the warning says "Auto's smaller AI" and the line under the answer
says "the small model". Say so if you want one name in both places.

**Found while writing the follow-up pick in:** today the notes search remembers what a chat was about only for
Strategy and Expert questions. Under Auto, a follow-up read by itself would have gone to Speed and lost that memory.
Your pick (b11-B) avoids it.

## 3. The four features

| Plan | What you would notice | Stars | First, a test to find out | Board 9 |
|---|---|---|---|---|
| [110a](110a-web-permission.md) **Shelved 2026-12-06; not in this session** | Switch on "Search the web" and a question about a new patch or an event is looked up first; the answer says so and lists its pages | ★★★★ | None now. (Planned: how long Steam's news and a search take from the Deck; which questions count as "about now"; whether the AI obeys an instruction planted in a web snippet) | Tabs 1 and 2, no pick needed |
| [110b](110b-auto-mode.md) | Pick "Auto" and bonsAI chooses the mode for each question, and answers with a small model when a game leaves too little memory, instead of warning | ★★★★ | On the Deck: three small models tried beside a game; on this PC, in seconds and with no AI: the choosing rules against a hand-marked list of 60 questions, 20 of them never shown to the builder | Tabs 3, 4, 7 and 8 |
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
| **Bumped higher: one piece** | **Opus 5.5, high** | The place where Auto joins the code that runs a question from start to finish (lane AJ) |
| The bookkeeper, the Deck drivers | Sonnet 5.5, medium | Roadmap and test rows after every landing and every Deck block; never a smaller model on the Deck |
| Security and licence reviewers | Sonnet 5.5, high (model passed by hand) | Security: every change that reads the process list or watches a folder, before it lands (lanes MA and NA). Licence: the small model's download offer (lane AE), once the model is chosen |
| **The auditor** | **Fable 5.2, high** | Reads every helper's change before it lands; reads each Deck block's results against the evidence; § 7 |
| **The second opinion** | **Fable 5.2, max** | The hard and the recurring; five bounded questions, § 7 |

**Why that one is bumped.** The join changes the one busy file every question passes through, where Stop must still
end everything at once. Nothing else is bumped: the rest is either known-pattern work (Sonnet high) or screen work,
where the record says a measurement fixes things and a stronger model does not. (Two more pieces were bumped while
searching the web was in the plan; they went out with it.)

**Every helper start names its model and effort by hand.** At most ten helpers at once, started two minutes apart.

## 5. The order of work

**At go, before anything else:** check for other chats' work (`git status`, new plan files, the tail of the
decisions file); read the usage counters and say the three numbers; ask the rig for its status; read board 9's picks
from the page; start `python scripts/keep_awake.py --hours 14`.

**Wave 0, straight after go (nothing here waits on anything):**

- The bookkeeper's first sweep (K0): the plan links on the three roadmap entries (the web search's entry was moved
  to the parked list on 2026-12-06), a new rows file `docs/testing-plan-110.md`, your answers and picks filed as
  D147, the shelving among them.
- The auditor reads the briefs once for contradictions with the code and with your picks (A0).
- The Deck: block 0, then the three tests to find out, then the measurements the screen builders need (§ 6).
- This PC: Auto's question list is marked by hand before any builder sees it (which mode a question needs). It
  needs no AI.
- Builders that need no measurement and no pick: AA, AB, NA, BG1, BG2. (AB starts with the leading small model's
  name in one place; the Deck test confirms or changes it.)
- The auditor writes the 20 questions the rules' builder never sees, and four follow-up pairs for the follow-up
  rule (b11-B).

**Wave 1, as the tests and picks arrive:** S1 (both new stored values, in one change, so two features do not
collide in the settings files), then MA.

**Wave 2, the join and the screen work:** AJ lands first. Straight after AJ: AK and AF1. The screen lanes start
when their pick, their measurement and the piece under them are all in: AC, AD, AE, AF2, MB, MC, NB, NC. **Auto's
landing order:** AA, AB, S1, AJ, AK, AF1, AC, AD, AE, AF2. Then MC, after AD (it no longer waits on MB).

**Wave 3, after each feature's last landing:** one build onto the Deck, that feature's checks, the free walk and the
look check on every tab it touched; a fix round for anything that fails; a second opinion on anything that fails
twice.

**If time runs short, this is the order of what matters:** Auto mode first, then the memory bar and the notice,
then the owed checks, then the refilm and the wipe.

| Lane | What it builds | Who | Waits on |
|---|---|---|---|
| S1 | Both new stored values in one change: "auto" as a saved mode, and the notice's switch | Sonnet high | Picks b1 and d2 (both in: A, off) |
| AA | The choosing rules: question in, mode and reason out; measured against a hand-marked list; a short follow-up carries on the last answer's mode (b11-B) | Sonnet high | Nothing |
| AB | When memory is short, the small model answers instead of the warning; the warning gains a real marker the screen can read | Sonnet high | Nothing to start; the Deck's small-model test confirms the model |
| AJ | "Auto" joins the path of a question: the mode at the very start, the swap to the small model a moment later at the memory check, the pick reported and saved; the chat's last mode kept for the follow-up rule; the warning's numbers saved with the chat, so its bar still draws when the panel is reopened | **Opus high** | AA, AB, S1 |
| AK | The screen follows each answer's own mode (so Strategy's choice buttons and checklist still show under Auto); a suggestion chip leaves Auto on | Sonnet high | AJ |
| AC | "Auto" in the mode menu and on the chip | Opus medium | S1, picks b1 and b2 (both in: A, B), the Deck's sizes |
| AD | The low-memory warning's new two sentences, and "Switch to Auto" beside "Ask anyway" | Opus medium | AJ, pick b5 (in: the room bar), the Deck's sizes |
| AE | The box that offers the small model's download | Sonnet high (Opus medium if pick b6-B) | AB, AC, pick b6 |
| AF1 | "Auto · Strategy" and its reason under Show details | Sonnet high | AJ, pick b3 (in: A) |
| AF2 | The quiet line under a small-model answer (b4-A). The small mark in the question's row is not built (b3-A) | Opus medium | AF1, pick b4 (in: A), the Deck's sizes |
| MA | The back end reads the game's memory and the Deck's total | Sonnet high | The Deck's memory test; the security reviewer |
| MB | The four-part bar | Opus medium | MA, picks c1 to c3, the Deck's sizes |
| MC | The room bar inside the low-memory warning (c4 "now"; the look picked on tab 8) | Opus medium | AJ and AD landed. No longer MB: the bar needs only the warning's own numbers |
| NA | The folder watch, behind the switch, the permission and the Kids lock | Sonnet high | Nothing; the security reviewer |
| NB | The notice, the tap, and bonsAI opening with the picture | Opus medium | NA, picks d1, d3 and d4 |
| NC | The notice's switch on the Settings tab | Opus medium | S1, pick d2 (in: off), the Deck's sizes |
| BG1, BG2 | The Developer tab's stray error entry; the missing "Plugin data cleared" message | Sonnet high | Nothing |
| BG3 | The first Down during an answer: a look, and a fix only if the Deck can make it happen | Opus medium | A Deck measurement |
| K | Roadmap, test rows, changelog, troubleshooting | The bookkeeper | Each landing, each Deck block |

**The lanes WA to WG are not in this run** (searching the web, shelved). Where a feature's plan or briefs still name
one of them as sharing a file or landing first, read it as absent.

**S1's brief is one section of [110b's briefs](assets/110b-lane-briefs.md)** since the shelving: "auto" as a saved
mode, and the notice's switch value. (It used to sit in 110a's briefs with the web's values and the key's file.)

**Busy files.** The file that runs a question (AJ alone); the settings files (S1 alone); the Main tab's answer
bubble (AD, AF2, MC: one at a time, each re-read against the last); the question bar's file (AC and BG3); the
plugin's main back-end file (AJ, MA, NA: small additions, landed one at a time).

**Three busy files are nearly at their size limits, so every lane has a share, and the shares fit:**

| File | Room left | Shares |
|---|---|---|
| The plugin's main back-end file | 25 lines | AJ 8, NA 6, MA 3 (17 in all) |
| The file that runs a question | 8 lines | AJ 2 |
| The Show details file | 7 lines | AF1 3 |

Anything more goes into a file of its own. A lane that needs more than its share stops and reports. The session
then makes room first: one small change that moves code out of the full file with no change in behaviour (Sonnet
medium, read by the auditor). **No size limit is raised without your word.** The screen's ask file is close too
(17 lines left); the Auto briefs cap it the same way.

**Two counts are already at their best, so pieces land in pairs:** a new back-end method lands together with the
screen code that calls it, and a new piece of screen code together with its first user. That is why the notice's
switch (NC) writes its own small value file.
Nothing new is passed to a tab; a value reaches a tab through a small file of its own, as the last new setting did.

## 6. The Deck, in blocks

One driver at a time, three or four checks per driver, each block from a written runbook that names its own test
chat. No driver starts if the usage window could fill before it ends (not past 60 percent).

1. **Block 0, setup:** nobody else is driving; keep-awake hold; which screen is live; settings backed up to
   `Documents/bonsAI-private-backups/` (never a repo); the build; Ollama's version and models; the mode chip's real
   state; the test chat; free disk space for the small models.
2. **The three tests to find out** (no new code on the Deck, over SSH where possible; the web search's two tests
   went out with it):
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
3. **Measurements for the screen builders:** sizes around an answer's foot and its Show details chips, the mode
   menu, the warning's foot (with room for the small bar), the Ollama tab's bar, and the Settings rows around the
   notice's switch.
4. **While the builders work, the owed checks,** in the eight groups of
   [the code look, § 5](assets/110-code-look.md#5-the-owed-deck-checks-the-rig-can-run-alone): no-game groups first,
   then the AI on this PC (with the README refilm), then the game-running group.
5. **After each feature lands:** its `P110` checks, the free walk and the look check.
6. **Last:** the data wipe group (backup, wipe, checks, put-back, proof of the put-back; the new features' own
   wipe check rides along: the notice's switch is back at its start), then the end block: a smoke
   test on the final build, every setting and the normal library back, test chips cleared, the game closed, the
   small models as decided, the hold released.

**What the rig cannot do, so it stays yours:** press Steam + R1; touch the screen; switch Steam's Kids lock. (The
session never types a real key or password.)

## 7. The auditor (Fable high) and the second opinion (Fable max)

**The auditor reads, and nothing lands or closes without it:** A0 the briefs before go; A1 every change before it
lands (does a test fail without the change, at the level the Deck check looks at, and does the change do only what
its brief says); A2 every Deck block's results against the evidence file's own words; A3 anything closed on tests
only; A4 the backup and put-back steps before the wipe; A5 a sample of each bookkeeper sweep; A6 the report.

**The second opinion, three bounded questions, each logged in § 14** (the numbers are kept from when there were
five; S1 and S4 were about the web search and went out with it):

- **S2, Auto's choosing rules** after their measurement: are they good enough to ship, and what do they get wrong;
  and the follow-up rule (b11-B): is it in the right place, and which carried-on questions get a longer answer
  than they need.
- **S3, the join** (AJ) before it lands.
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

On the evening of 6 December: a fresh five-hour window, 11 percent of the week, 11 percent of Fable's own week. The
week resets on Wednesday 9 December. Planning took most of one window on 5 December (drawing the board and writing
five plans took 13 helpers), so start the run at the beginning of a window.

**Honest size, with the web search out:** about 40 helper runs and about 19 Deck driver runs (it was about 60 and
25). That is about three five-hour windows, so most of a day by the clock, in stretches, with waits at your
75-percent line. The session checks itself every twenty
minutes and picks up at each reset. Fable's own counter is watched apart: you are told at 50 percent and asked at 75
whether Opus should take over the auditing.

## 10. What stays yours whatever happens

- A real Steam + R1 screenshot in a game, the notice, the tap, and an answer about that picture.
- Steam's Kids lock: no notice while it is on.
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
  network rule on the Deck, build any part of the shelved web search, raise a file's size limit.

## 12. Before you say go

1. **Board 9 is fully picked** (§ 2a): <https://claude.ai/artifact/KK6YHhspAMqzey8vgLZzML>. Eight tabs; tabs 3 to 8
   are picked, and tabs 1 and 2 are the shelved web search and need none. Open it only to change a pick, in a web
   browser signed in to claude.ai (a phone is fine; it works by tap), before you say go. The tab list and every
   option id are in [the board's notes](../demos/mockup-board-9/README.md).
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

**Seven calls no drawing can show.** Each has an answer that holds if you say nothing, so write back only where you
disagree. The full wording is in each feature's plan, § 4. (Four more, a10 to a13, were about the web search and
are parked with it.)

| Call | The question | Holds if you say nothing |
|---|---|---|
| b8 | May Auto also choose how hard the AI thinks | No, not in this version |
| b9 | A question with a picture, Auto on | Auto picks the mode, but the small model never answers a picture question |
| b10 | A suggestion chip pressed while Auto is on | Auto stays on (today a chip would quietly switch Auto off) |
| c5 | The memory bar's name and help words | Today's name and words stay. The plan suggests "Memory" and "What is using the Deck's memory. Press A to free the AI's part. The next answer then takes longer to start." Say yes if you want those |
| c6 | What counts as "free" on the bar | The same reading the low-memory warning uses, so the two can never disagree |
| c7 | If the game's share cannot be read honestly | The game is counted in "Everything else"; you are shown the drawing first |
| d5 | The Kids lock while the panel is closed | bonsAI learns of the lock from the moment the plugin loads, for everything, not only for the notice |

## 13. Found while planning, for your attention

- **Searching the web is shelved (2026-12-06), and what planning found about it is kept in
  [its plan](110a-web-permission.md):** it needs your own key or your own search server; with it on, your search
  words leave the Deck, which changes what the README promises; the key would live in a small file of its own, never
  in the settings file; Brave's search needs a payment card. None of that is touched in this session, and the
  README's "stays on your hardware" words stay exactly true.
- **Auto mode cannot do three of the roadmap's ideas yet:** nothing reads the battery, nothing reads the "Not
  really" presses, and nothing can hold a question for later. They are "later" cards on tab 4.
- **The game's part of the memory bar may read low,** because a game's graphics memory may not show in its own
  numbers. The Deck test decides what the bar may honestly say.
- **Steam's "screenshot taken" signal has never been seen,** which is why the notice is built on a folder watch.
- **The notice may be a three-star job, not two.** Its plan found three things the roadmap entry did not count: a job
  that runs all day in the hidden half, the first message that half ever pushes to the screen, and a change to how it
  learns of the Kids lock (call d5). The stars are yours to set.
- **A tap on the notice may land on Decky's list of plugins, not inside bonsAI.** The first Deck test records where
  it lands; if that is the list, you are asked before the tap is built.
- **The bar's total will read 14.5 GB, not the 14.8 GB drawn,** because the plugin counts memory in one unit
  everywhere and the drawing used the other.
- **Under Auto, Strategy's choice buttons and checklist would have vanished,** because the screen looks at the menu's
  mode, not the answer's. A lane was added for it (AK).
- **The three roadmap entries have gone stale in places** (each plan's § 2 lists where). The bookkeeper corrects them
  in its first sweep at go.
- **The last sweep's fourteen open calls are untouched** (plan 109, § 17.1). None of them blocks this plan.
- **With the web search out, the plan runs as one session** of about three usage windows (§ 9). The question of
  splitting it in two is closed.

---

## 14. Run log

*(The chat that runs the plan writes here: a few lines after every landing and every Deck block.)*

**2026-12-10, go (Opus 5.5 high, tip `a7bb3f797`).** Checked before starting: no other chat working (one idle
since 9 December; four uncommitted files from the embedding comparison chat of 6 December, left alone); D147 free;
usage 0 percent of the five hours, 0 of the week, 0 of Fable's week; the rig ready (pad answers, nobody holding the
Deck); board 9's picks as in § 2a; this PC kept awake for 14 hours. Wave 0 started: the bookkeeper's first sweep,
the auditor's read of the briefs and its held-back questions, lanes AA, AB, S1, NA, BG1, BG2 (S1 brought forward
from wave 1, since both its picks are in), and Deck block 0 with the notice's test to find out.

**Block 0 stopped at its second step.** The Deck had restarted nine minutes before (SteamOS 3.9.8), and the
password-free permission the dev tools use was gone, so the keep-awake hold was refused. Nothing was pressed or
changed. The maintainer was asked to run setup-dev; the Deck waits, the builders go on.

**Setup-dev ran; block 0 done (20:35 to 20:50).** The Deck's own screen; plugin 0.6.0 from 2 December; the Deck's
Ollama 0.40.19 with the starter and the meaning model; 709 GB free; settings backed up outside the repo. The test
chat could not be renamed by the rig, so the chat "Say hello in one short sentence." serves as plan 110's test chat.
**The notice's test to find out:** a placed picture was seen in 1.86 seconds at worst (line 3); ten minutes of
watching cost 0.13 seconds of processor time (line 0.6), the longest look 1 thousandth of a second (line 50). Both
pass. **A tap on one of bonsAI's notices opens Quick Access on Decky's list of plugins, not inside bonsAI**, so the
tap's build waits on a look at what is possible, then the maintainer (§ 13). Steam + R1 not tried (needs a game and
the maintainer). Found: in the chats menu, Down from New chat skips Rename chat and lands on Delete chat.

**Landings and audits so far.** BG1 landed (`998250f7e`, every check green). BG2 cleared by the auditor and
landing. AB cleared. NA cleared by the security reviewer and the auditor, with two small fixes asked first (the watch
stops at once when the Kids lock goes on; limits on how much it remembers). AA sent back once: a line starting "ok"
or "thanks" skipped the crash rule, so "ok now it crashes on launch" got Speed; fixed. **The blind test of Auto's
choosing rules (first version): 17 of the 20 held-back questions, 57 of 60 in all, no crash or log question to Speed,
3 of 4 follow-ups: a pass.** The miss that mattered was the follow-up "And what about his third form?" after a boss
answer going to Speed. After the fix round the same 20 agree 20 of 20, but they are no longer blind; the second
opinion (S2) is testing 30 fresh ones.

**Landed by 21:15 on the landing branch** (its own copy, because another chat's uncommitted files keep the shared
folder from being clean): BG1, BG2, AB, NA (with its fixes), each with every check green; S1 landing. **S2 on the
choosing rules: "ship with these fixes".** On 30 fresh questions typed the way a Deck player types, 18 agreed, and two
crash or log questions went to Speed (none allowed); across two blind lists, 10 of 24 broken-game questions went to
Speed. The kinds missed: typos of the key word, a single "log", "it froze", "keeps closing", a game hung on its
loading screen, short "still not working" after a troubleshooting answer, and cheers like "that worked" being carried
on. AA has the kinds (not the questions) for a second fix round; the 30 stay blind for the re-run.

**New bug from the maintainer (21:05):** the page jitters and flickers while an answer streams in. On the roadmap;
a Fable high helper has it in its own copy. Also on the roadmap: in the chats menu, Down from New chat skips Rename.

**The small models beside Deep Rock Galactic: Survivor (20:55 to 21:15).** Candidate A (`qwen3:1.7b`) ran all twelve
questions: lowest free memory 2,751 MB (line 2,000: holds); cold first words 12.3, 20.0 and 23.8 seconds (line 15:
two of three over); the load took 5,106 MB of memory, 2.8 times the warning's own estimate (installed size × 1.42),
so the estimate is far too low for this model. Strategy's first answer drew no choice buttons. **Candidate B
(`qwen3.5:0.8b`) crashed Steam** after its first answer: the Deck's log says graphics memory ran out ("No space left
on device", then gamescope aborted), with ordinary memory still at 1,797 MB free. B also loads a draft model and a
picture reader. **So the low-memory warning, which watches ordinary memory only, cannot see this kind of crash
coming.** B is not run again. Candidate C (`qwen2.5:1.5b`) is running with a graphics-memory stop added.

**Candidate C (21:15 to 21:35):** lowest free memory 5,332 MB, highest graphics memory 6.0 GB of 9, cold first
words 8.2, 12.4 and 13.8 seconds: lines 1 and 3 hold. Its load took 1.8 times the warning's guess. Nine of twelve
questions ran; then Steam's screensaver came on and Steam's pages stopped answering (the known Steam screensaver
fault, not the plugin), with the game still running. Two Strategy answers showed "No response text" although the log
says the model wrote 341 and 127 characters, and one Expert answer ran five minutes and 15,075 characters through
four length-limit continuations: two new bugs for the roadmap.

**The blind judging (a Sonnet judge, key opened only after the verdicts; the auditor's re-judge skipped because the
gap is far past any disagreement):** `qwen3:1.7b` 3 usable of 12; `qwen2.5:1.5b` 2 of 12 (of 9 answered: two empty,
one looping, the rest with made-up game facts); `qwen3.5:0.8b` none recorded. The line was 9 of 12. **No small model
passes, so by § 5 of plan 110b the small-model half of Auto stops and the maintainer is asked.** Advisor consulted
(uncovered decision): if one had passed, the swap would also read graphics memory; `qwen3:1.7b` was already out on
its first-word times. Lanes AD, AE, AF2 and MC wait on the maintainer's answer; AJ goes on without the swap.

**The maintainer's answer (21:50): "Drop it for now."** Auto version one picks the mode only; when memory is short it
shows today's warning. Not built: AD ("Switch to Auto" in the warning), AE (the download box), AF2 (the line under a
small-model answer). MC (the room bar in the warning) is held: its drawn words promise Auto's smaller AI, so a warning
with the bar and without Auto would be drawn first and asked. AB's landed piece stays, unused and switched off by
having no caller. The three test models are to be removed from the Deck; the first try failed because the Deck's AI
server was not answering while Steam's pages were hung. **Usage reached 75 percent of the five-hour window at 21:50,
so no new helper starts until it resets at 01:00.** For the bookkeeper after the reset: add the answer to D147; the
two new bugs (empty Strategy answers; an Expert answer running through four length-limit continuations); Auto's
roadmap entry (small-model half dropped).

**Second round, 11 December from 01:00 (after the reset).** The bookkeeper made room in the roadmap (102.76 → about
92.7 KB) and filed D147 § 2b, three new bugs and the dropped testing rows. Landed on experimental, each audited and
with the full sets, build, focus and quick checks green: Auto's choosing rules (with a "how it works" header), the
notice switch in Settings, the smooth-follow fix for a writing answer, the first-Down fix after Enter (Deck before-
picture confirmed the bug; the maintainer's Steam-keyboard hand check owed), and Auto end to end — the join (with the
auditor's three and the second opinion's two fixes: stopped answers keep the pick, Clear forgets the last mode, a
thank-you keeps it, an unanswered question does not move it), the screen following each answer's mode (plus a
reopen fix), "Auto · Strategy" in Show details, and Auto as the menu's first line (landed last, in that order). One
flaky timing test passed on retry. **Deck block 2:** the Deck put back (try order, Speed, test models removed); the
memory bar's test found no honest way to count the game (line 3 fails every way; cost line fails), so call c7 goes
to the maintainer with card c2-A, advisor recommending (a); the mode menu has 225 points spare; the first-Down bug
seen. **Deck block 3:** the AI's own size — the first line (working + graphics memory) failed at 2.1 (double count);
a fresh run with a line written first passed: the Ollama tree's working memory over the free memory lost = 0.96,
1.05, 0.96 (Ollama's own number reads 0.72). Lanes MA (back end, security SAFE) and MB (the bar, always folded) are
built and auditing; they land only after the maintainer answers c7. Board 9 tab 9 drawn and published: the notice's
tap (e1) and the room bar in the warning without Auto (e2), waiting on picks. Deck block 4 (tonight's build on the
Deck) running.

**Third round, 11 December from 06:00 (after the reset).** Block 4 (build 928f0c438): the menu, Auto's picks, the
follow-up carry, the notice switch, the first-Down fix (3 of 3) and the smooth follow passed; owed parts went to
block 5. **Blocks 5 and 5b** (no game): Auto still Auto after a reopen; the three picks with no game; free play and
the look check on Settings and on the four-line menu; a mode picked by hand wins (the AI had to be unloaded first —
the test switch is ignored while the model is loaded); the warning's sizes recorded for lane MC (bubble 267 × 200,
one button, 82 points to the question box); a film of the smooth follow (two jumps outside the writing, at Enter and
at the end, sent to the maintainer to judge). Two runbook slips of mine cost a re-run (the boss answer was no longer
the newest; the Developer tab check raised its errors in the wrong window). **Found and fixed:** after a plugin
restart a Strategy answer lost its choice buttons — an older bug, Strategy by hand too: the buttons were never saved
with the answer. Fixed (saved with the answer, read back on reopen; the auditor's fix: a restored button quotes its
own chat's question; security SAFE), landed 275c3f3df, **block 6** passed it under Auto and by hand, plus a chat
switch, plus the Developer tab check done right. **Auto's rules:** "step by step" plans and tips went to Expert, and
the carry-on over- and under-carried. Fixed with the auditor's five changes (its 40 fresh questions 28 → 40 of 40,
now pinned; hand marks 60 of 60; held-back pairs 4 of 4; no crash to Speed), landed 6d928b261; **block 7** passed
the picks and the five-step follow-up chain, and a tick survives a restart (a typed follow-up starts a new list, by
design). Bookkeeper sweeps 8f5d0b9ff, 8289fae09, f74bd6ebc: rows recorded, four bugs closed, P110B-S0-RULES PASS.
Still waiting on the maintainer: c7 (MA + MB land on yes), the tab 9 picks (lanes NB and MC), the Steam-keyboard
hand check, and the film.

**Fourth round, 12 December.** The maintainer answered c7 "Yes, fold it in" (the game is counted in "Everything else"; card c2-A; [D147](../audit/maintainer-decisions-locked.md) section 2c). Lanes MA and MB landed (`455224d43`, `e9856dab4`, `23fc19731`). **Block 8** (build `23fc19731`, the memory bar on the Deck): BAR-01, BAR-02, BAR-03 (second try), BAR-OFF-01 and COST-01 passed; FREE-01 passed in part ("Freeing memory…" not seen); the Ollama tab's free-play sweep and look check passed on the Deck's own screen. The bar reads 89 points high. With a game, the plugin lets the AI go about a minute after an answer. Evidence `workshop:test-evidence/plan110-P110C-*-b8.json`. Still waiting on the maintainer: the tab 9 picks (lane MC), P110C-HAND-01.

**Fifth round, 12 December evening.** The maintainer picked e1-A and e2-A on board 9 tab 9 (D147 section 2d). Lane
MC (the room bar in the warning; audit: reading the numbers from the sentence accepted with a Python test pinning it,
plus five fixes) landed `5edb99052`. Lane NB (the notice, its tap, the Kids lock from load; audit two fixes, security
SAFE with one ★ fix in Clear all data) landed `48bf6bcc6`. **Block 9** ran 110d's step 0 late (it was owed before NA
landed): new pictures seen within 2 s, ten minutes of watching about 0.16 s, and a notice tap opens Decky's list —
the e1-A path. **Block 10:** the notice rows passed (one notice within 2 s with the logo, one per burst, the tap path
to bonsAI with the picture attached, none with the switch or the permission off, with a game, 0.49 s per ten
minutes); bonsAI's own capture gives no notice, its offer came late (likely the hold-under-the-ring rule; recheck
owed). The room bar passed its line (numbers, red share, alignment, route, reopen, room 0); finding: with the ring on
"Ask anyway" the question above scrolls out of view (a ★ bug). Sweep `e7ea6cdd2`. Every planned feature is now built
and Deck-checked; left: the maintainer's hand checks, the wipe group, and this report.

**Sixth round, 14 December (finish).** Deck block 11, two drivers. The offer after bonsAI's own screenshot was
rechecked: it again showed only after the first D-pad press; the cause is the plan 108 rule (an offer never arrives
under the ring), older than this plan; filed as a ★ bug with a call for the maintainer. The data-wipe group: backup
checked on both machines, Clear all data, the notice switch back off with no notice, "Plugin data cleared" seen by
the text watcher (the wipe took under half a second, too fast for the pictures), then a full reinstall and put-back
(Ollama now 0.40.22). The large-text look at the warning did not run. Report below.

## 15. Report

*(Written 2026-12-14 by the chat that ran the plan, Opus 5.5 high. Nothing is pushed; the maintainer pushes.)*

### 15.1 What you need to do next

1. **Push** `experimental` when you are happy (about 90 commits since the start, `a7bb3f797`).
2. **Your hand checks**, each a few minutes with the Deck in your hands:
   - **Auto for an evening:** play with Auto on and see whether the modes it picks feel right.
   - **Touch:** tap the mode menu and Auto's line with a finger.
   - **The memory bar:** open the Ollama tab during a game and say whether the three parts make sense.
   - **A real screenshot:** Steam + R1 in a game, tap the notice with a finger, pick bonsAI; then once more with the
     Kids lock on (no notice should come).
   - **The Steam keyboard:** type a question with Steam's own keyboard, press Enter, then Down once: the highlight
     should land on Stop.
   The rows for each are in the plan 110 test list, marked "the maintainer's hands".
3. **Three calls** (nothing is built for them until you answer):
   - **The film of an answer being written:** do the two jumps (one at Enter, one at the end) bother you?
   - **The offer after bonsAI's own screenshot** waits for the first D-pad press when bonsAI reopens (see 15.3).
     Where should the highlight be when the offer appears: on the offer, or on the question box? This will be drawn
     before you are asked.
   - **The notice's stars:** the roadmap gives it two stars; the notice's own plan reads it as three (a job that runs all day). Yours to set.
4. **Delete when you like:** on the Deck, the wipe's backup files in your home folder (`p110w-backup.tgz`,
   `p110w-logs.tgz`, `p110w-notes.json`, `p110w-postwipe`, `p110w-stage`) and the copy on this PC in
   `bonsAI-private-backups\p110w\`; two real screenshots bonsAI's own button made in Deep Rock Galactic: Survivor's
   folder during the checks (`20261212-221007.jpg`, `20261214-161555.jpg`).

### 15.2 What was built and seen working on the Deck

**Auto** (pick "Auto" and bonsAI chooses Speed, Strategy or Expert for each question). The first line of the mode
menu. Shown under each answer as "Auto · Strategy" in Show details. On this PC: 60 of 60 hand-marked questions, 20 of
20 held back from the builders, all four follow-up pairs, and 40 of 40 fresh questions written by the auditor; no
crash or log question ever goes to Speed; the slowest choice takes about 1 thousandth of a second. On the Deck: the
three kinds of question picked right with no game, a follow-up carried five steps, a mode picked by hand wins, Auto
stays Auto after a restart, Strategy's buttons and checklist work under Auto.

**The memory bar** on the Ollama tab: "Memory: X of Y GB in use" with three parts, bonsAI's AI, everything else (the
game, Steam and the Deck together, your call c7) and free. On the Deck its AI part matched a direct reading (2.1 against
2.07 GB), it updates, it folds away, and reading it costs about a tenth of a second per ten minutes.

**The room bar** inside the low-memory warning (your pick e2-A): under the warning's words a bar shows how much the
AI needs against the room left, the part that does not fit in red, with a line like "Too big by 1.3 GB: needs 5.7,
room for 4.4". On the Deck the numbers agreed with the sentence, the red share was right to a third of a point, it
lines up with the words, the highlight never stops on it, and it looks the same after reopening.

**The notice after a Steam screenshot** (a switch in Settings, off at the start): with it on, a new screenshot brings
one notice with bonsAI's logo, "Ask about this screenshot", within about 2 seconds; several at once bring one notice.
A tap opens Decky's list (Steam allows no closer route); pick bonsAI and it opens with the picture already attached
(your pick e1-A). No notice while bonsAI is open, with the switch off, with the game-and-screenshot permission off, or
after bonsAI's own screenshot button. Watching costs about half a second of processor time per ten minutes. After
Clear all data the switch is off again and no notice comes.

**The small bugs:** a writing answer is followed smoothly with no step back (the jitter you reported; 0 steps back
in 150 samples); the first Down after sending with Enter reaches Stop (3 of 3); a harmless "ResizeObserver" notice
no longer shows as an error on the Developer tab; "Plugin data cleared" (not "Session cleared") after Clear all data;
Strategy's choice buttons now survive a plugin restart (an older bug, found and fixed in this plan); the Kids lock is
read correctly the moment bonsAI loads.

### 15.3 What failed or is not finished, and why

- **Auto's smaller AI was dropped** ("Drop it for now", D147). None of three small models was good enough beside a
  game: at best 3 usable answers of 12 against a line of 9, and one crashed Steam by running out of graphics memory.
  So when memory is short, Auto shows today's warning instead of switching to a smaller AI.
- **The memory bar cannot count the game on its own:** no reading of the game's memory added up honestly and cheaply,
  so the game is folded into "Everything else" (your call c7).
- **The offer after bonsAI's own screenshot waits for a press.** Seen twice. When bonsAI reopens, its highlight lands
  on the suggestion row, and the picture arrives a moment later. An older rule (from plan 108) never draws a new offer
  right where the highlight sits, so it waits until you press the D-pad once. Not caused by this plan's work. Your
  call above decides where the highlight goes instead; on the roadmap as a one-star bug.
- **With the room bar, the warning is taller:** while the highlight is on "Ask anyway", your question above is
  scrolled out of view (it comes back when you go up). On the roadmap as a one-star bug.
- **Not run:** the warning with the large text size (twice out of time); the 1, 2 and 4 second pictures of "Plugin
  data cleared" (the wipe took under half a second, so the box was gone before the first picture; the text watcher
  saw only the right words).

### 15.3a The data wipe and the put-back (14 December)

Everything of bonsAI's on the Deck was backed up (218 MB, checked by size and hash on the Deck and on this PC, and a
dry run of the put-back), then wiped with Clear all data. After the wipe the notice switch was off and no notice came,
and the message read "Plugin data cleared". Then the AI was reinstalled and everything put back: both models, the
library (2026.11.10), the voice engine, your 9 chats, your notes and the settings file exactly as before. The test
chat answered "Hello." **One change you will see:** the reinstall brought Ollama 0.40.22 (it was 0.40.19).

### 15.4 Found along the way

- **The low-memory warning cannot see a graphics-memory crash coming** (it watches ordinary memory only). One small
  model crashed Steam with 1.8 GB of ordinary memory still free. On the roadmap.
- **The warning's size guess is far too low for some models:** a load took 2.8 times the estimate. On the roadmap.
- **Two answer bugs seen with a small model:** Strategy answers shown as "No response text" although the model wrote
  text, and an Expert answer that ran five minutes through four length-limit continuations. On the roadmap.
- **In the chats menu, Down from New chat skips Rename chat.** On the roadmap.
- **The room bar reads its numbers from the warning's sentence** (a test pins it). Before that sentence is ever
  shortened or translated, the numbers should travel on their own. On the roadmap.
- **The bar counts a gigabyte as 1,024 MB,** like the rest of bonsAI, so it reads 5.7 GB where the drawing said 5.9.
- **A tap on any Decky notice opens Decky's list,** never the plugin itself. That is why the tap goes through the
  list.

### 15.5 What is left

- Your hand checks and three calls (15.1).
- **The older owed Deck checks** (the eight groups in the code look, from plans 103 to 109) were not reached: the
  Deck's hours went to the four features. They carry over to the next round, unchanged.
- **The outside screen:** no check in this plan ran on a TV or monitor.
- Searching the web (110a) stays shelved.

### 15.6 How it was built (plain)

One chat (Opus 5.5 high) ran the plan and wrote no code. Each piece was built by a helper in its own copy of the
code, read by an auditor on Fable high (and the security reviewer where it touches files, permissions or Steam), fixed,
then landed on `experimental` only after every check passed: the screen and back-end tests, the build, the focus
check and the quick check. A bookkeeper helper kept the roadmap, the test list and the changelog current after every
landing. The Deck checks were run by one driver at a time with the controller rig, from a written step list, each
result saved with pictures. Auto's rules were tested blind: questions the builders never saw were marked first and
opened only after the rules were done. The data wipe used a full backup checked by size and hash on the Deck and on
this PC, a dry run of the put-back, and the put-back itself.
