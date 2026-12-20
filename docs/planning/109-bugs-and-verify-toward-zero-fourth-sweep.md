# 109 — Bugs and owed checks toward zero: the fourth sweep (both roadmaps)

Written 2026-12-01 by the planning chat (Fable 5.2), from [roadmap.md](../roadmap.md) and
[roadmap-kb.md](../roadmap-kb.md) at tip `35337a716`, seven read-only lookups of the code behind every open bug and
every owed check, the Deck's state read the same afternoon, and the maintainer's answers in the chat. Plain language
on purpose: this file is for the maintainer first.

**Status: RAN 2026-12-01 to 2026-12-02; report in § 17; nothing pushed.** Decision number D146 and the row prefix `P109-` are
taken by this plan.

**Who runs it:** a fresh chat on **Opus 5.5 at high effort**, opened in the bonsAI folder and told "Run plan 109"
(the maintainer's choice). A fresh chat, not the planning chat: the planning chat is already half full. Helpers:
Sonnet 5.5 at medium and high; Opus 5.5 at medium for D-pad and layout fixes, and at high for the two repeat
offenders; **Fable 5.2 at high as the auditor** of every helper's work; **Fable 5.2 at max as the second opinion**
for the hard and the recurring.

**Its working files:** the rules every helper reads, [assets/109-helper-rules.md](assets/109-helper-rules.md); one
paragraph per fix with the code facts, [assets/109-lane-briefs.md](assets/109-lane-briefs.md); every owed check
sorted by what it really needs, [assets/109-owed-checks.md](assets/109-owed-checks.md); the briefs the drawings were
made from, [assets/109-mockup-briefs.md](assets/109-mockup-briefs.md). The standing way to run a wave is
[docs/agents/bug-wave-runbook.md](../agents/bug-wave-runbook.md); this plan says only what is different.

**Read first:** [docs/lessons-learned.md](../lessons-learned.md) § 3 and § 4, plan 107's report
([§ 16](../../../bonsAI-workshop/planning/107-bugs-and-verify-toward-zero-third-sweep.md#16-report)), and `.claude/agents/deck-driver.md`.

---

## 1. One sentence

Fix every open bug that can be fixed, run every owed check the controller rig can reach while the fixes are being
built and again after they land, close on their tests only what truly cannot be made on a real screen (after an
independent read), and end with both lists as short as honesty allows.

## 2. Where the lists stand, and an honest forecast

| List | Today | What this plan can close | What is likely left, and why |
|---|---|---|---|
| Main roadmap, Bugs | 29 | 3 close on your answers of today; 2 more after one Deck look each; about 16 get a fix; 7 more through your picks on board 8 (2 close as they are, 5 get a fix); the README clips are refilmed | **About 2 to 6.** The README entry until you say yes to the new clips; the Developer tab's drift and "Down needs two presses" if no cause is found; any fix that misses its bar |
| Main roadmap, Verify | 56 | about 3 by paperwork (they already passed); about 16 to 20 by the rig; up to about 11 on their tests after the auditor's read | **About 16 to 24,** of which about 15 wait only on you (a locked account, a finger, your eye, an evening's feel). Each new fix of this session adds one entry until its own Deck check passes |
| Knowledge base, Bugs | 4 | 1 closes on your word; 1 if three wording fixes measure right; the other two get four tries between them | **0 to 2** |
| Knowledge base, Deck checks | 7 | 1 by paperwork, 1 by the rig, up to 4 on their tests | **1 to 2** (the Doom 64 check, unless a way to start that game is found) |

These are forecasts, not promises. A bug that is not reproduced is not called fixed. A check that could not produce
its case is written "could not run", never "passed". A fix that misses its bar lands switched off or not at all.
**Fixing a bug does not close it: it moves to Verify, and only its check on the Deck moves it to Done.** The session
runs that check itself wherever the rig can.

## 3. Your answers (2026-12-01, in the chat)

1. **The Deck, by itself, while you are away: yes to all four.** The knowledge library and the voice engine (update,
   cancel, remove, reinstall); small test downloads of AI models and one real Ollama update; **a full wipe of
   bonsAI's data near the end** (backed up first, put back after, about 7 GB downloaded again); **"Ask anyway" beside
   God of War as the very last check** (it may freeze the Deck).
2. **Which screen: the Deck's own, and the outside screen at the end.** You plug the outside screen in when you are
   back, and the session runs one short block on it.
3. **Pushing: only at the end.** Nothing goes to GitHub during the session except this plan, pushed by the planning
   chat today.
4. **The drawn calls: now, before the session.** Board 8 is live (§ 4).
5. **Checks that have never been produced on a real screen: "New setups, then audit-close."** The second opinion
   first looks for a new way to make each case happen on the Deck. What still cannot be made is closed after the
   Fable auditor's own read of its tests, marked "closed on tests only", and listed so you can reopen any.
6. **Close as they are: all four.** The Developer tab's last row (measured twice, not seen). The late size watchers,
   once the other four are measured and none is late. "Choose download location" starting on "Not now" (as
   designed). Quick Access closing when a box opens, moved to the Accepted list **if** the Deck shows Steam does it
   for any plugin's box.
7. **Pyro and the bonsAI repository: remove the sentence.** The nudge stays on the suggestion chip only.
8. **Slowing or blocking the Deck's own network for a test: yes, on the Deck only,** at most two minutes at a time,
   undone automatically, read by the security reviewer first.
9. **Knowledge base: yes to all four.** Add everyday words to about thirteen notes. Close the old wiki-notes entry.
   Put this session's library build on the Deck to check the fixes there, without publishing, and put your published
   one back after. Move two Left 4 Dead 2 test questions to the Accepted list.
10. **The Developer warm-up and the starter AI: leave it as it is.** Closed as designed.
11. **The README clips: yes, near the end.** The new clips go on your checks page and replace the old ones only on
    your yes.
12. **The two repeat offenders (the stopped-answer route and the Developer tab's drift): Opus high, and Fable max
    reads each fix before it lands.**

13. **Six D-pad items are plain bugs and need no pick: "Yes, fix all six."** The bumpers switch tabs from the
    question box, as they do from every other stop; with the AI on a PC, Down stops on every control that Up stops
    on; after Up or Down away from the model-name field, the ring comes back to the field; Up from the chips does
    not skip a stopped answer; the ring never sits on a "Show details" copy that is not drawn; the chats menu
    re-reads the list each time it opens.

## 4. Your picks on board 8

**Drawn, on mock-up board 8:** <https://claude.ai/artifact/E9H9c2YCyDo8959m4f374A> (open it in a web browser signed
in to claude.ai, not in the Claude app's own panel, or your picks are not saved; notes in
[the board's folder](../demos/mockup-board-8/README.md)). One tab per call, "Today" first on each. **The session
builds only what is picked. With no pick, nothing is built and the entry stays open.** The first bookkeeper sweep
reads the page and files the picks, with your comments word for word, under D146.

| Tab | The call | Cards | What a pick starts |
|---|---|---|---|
| 1 | The gap under the suggestion chips (the Deck measured 2.7 points; a test expected 8; the design is 2) | Today (2), A (5), B (8) | Today: the stale test row is corrected and the bug closes. A or B: lane G1 |
| 2 | The game chips on the Search tab, cut at the right edge | Today, A (a soft fade), B (wrap onto more lines) | Today: the look check learns that a sideways row is cut on purpose. A or B: lane G2 |
| 3 | Two counts that can mislead: "Quickhacks (+1 more)" when three notes were handed over; the chat counter counting an empty new chat | Notes line: Today, A ("· 2 of 3 used"), B (leave it). Chat count: Today, A (an empty chat is never counted) | Lane G3; the chat count is the second half of lane CH1 |
| 4 | The notes sheet opened from "Read 1 of your notes" lists every note | Today, A (the read ones first), B (only the read ones, then "Show all notes") | Lane G4 |
| 5 | A covered ending leaves its follow-up choice outside the cover | Today, A (the choice shows after the cover is opened), B (no choice on an ending question) | Lane G5 |
| 6 | A made-up "final boss": the honest "I have no notes" sentence is behind the cover too | Today, A (that sentence above the cover), B (no cover when the AI says it has no notes) | Lane G6 |
| 7 | "Ask anyway" beside a heavy game waits three minutes and then fails | Today, A (the warning says an answer is unlikely), B (the wait ends after one minute, in plain words), C (both) | Lane G7, checked in the last block |
| 8 | First-time setup, four small things: Ollama's size; where you are after OK; the setup card's words for the speech and voice steps; the 102-word box | Today and A for each | Lane G8, checked in the wipe block |

**Every tab is picked (read from the page at 16:54 on 2026-12-01; no comments were left):**

| Tab | Your pick | What it starts |
|---|---|---|
| 1 | **Today:** keep 2 points | No lane. The stale test row is corrected and the gap bug closes |
| 2 | **A:** a soft fade at the right edge | Lane G2 |
| 3, the notes line | **B:** leave the line; all three notes are in Show details | No lane. The entry closes as designed, on your pick |
| 3, the chat count | **A:** an empty chat is never counted | The second half of lane CH1 |
| 4 | **B:** only the notes the answer read, then "Show all notes" | Lane G4 |
| 5 | **A:** the follow-up choice shows only after the cover is opened | Lane G5 (Opus medium: two stops that come and go) |
| 6 | **B:** no cover when the AI says it has no notes | Lane G6 (Opus medium). A real ending question must still be covered whole, also while the answer is still being written |
| 7 | **Today:** the three-minute wait stays as it is | No lane. The open call on the heavy-game entry is answered: the wait is accepted |
| 8, Ollama's size | **Today:** "about 1.5 GB" stays | No lane |
| 8, after OK | **A:** jump to the Main tab, where the setup card is | Lane G8-b (Opus medium: where the ring is after the jump) |
| 8, the setup card | **A:** two lines of their own for the speech and voice steps | Lane G8-c |
| 8, the box before the first downloads | **A:** the trim to about 80 words | Lane G8-d (security read: it is a download box) |

**So wave 3 is:** lanes G2, G4, G5, G6 and G8 (b, c and d), and the second half of CH1. Lanes G1, G3 and G7 are not
needed. The session reads the page again at go and at every check-in of yours, and builds from the page, not from
this table: a pick you change before go is built as changed.

**Not drawn, asked in words in the report if still open:** community copies of models are matched to their family
by the start of their name; a cancelled Reinstall of the voice engine leaves no engine until Install is pressed; the
download card's small line reads "and 3 more"; the old backups in the Deck's home folder (kept until you say).

## 5. What a player notices after this plan

- **The D-pad is more even:** the bumpers switch tabs from the question box; with the AI on a PC, Down stops on every
  control; in the AI models box the ring comes back to the name field and the row it is on is fully in view; a
  stopped answer is no longer skipped going Up; the ring never rests on something that is not drawn.
- **The chats menu is always current,** and the chat counter is right after a chat is added or removed.
- **Pyro stops plugging the bonsAI repository** at the end of answers.
- **The search finds notes by the words people type:** "pipebomb", "counter", "mech suit" and about ten more.
- **Two small safety gaps in Cancel are closed;** nobody should ever notice.
- **With "Open sections as you walk" on, page turns keep sliding.**
- **Two documents stop telling people to place a whisper program by hand.**
- **From your picks:** whatever you choose on board 8, and nothing else.

## 6. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | Opus 5.5, high | Writes the task texts and the Deck checks, reads every change, lands, reads every Deck failure, keeps the run log. Never writes code; never edits the roadmap or testing files by hand |
| Fixes with one clear way | Sonnet 5.5, medium | Lanes D1, X1, PY1, NM1 and the words-only picks |
| Fixes that need a judgment | Sonnet 5.5, high | Most lanes, and every knowledge-base lane |
| D-pad and layout fixes | Opus 5.5, medium | Lanes QB, PB, PC1, and the picks that add or move a D-pad stop. Only with a Deck measurement in hand |
| The two repeat offenders | **Opus 5.5, high** | Lane FA (the stopped answer, third time on the list) and lane DR (the Developer tab's drift) |
| The bookkeeper, the Deck drivers, the step-list writer | Sonnet 5.5, medium | Never a smaller model on the Deck |
| Security and licence reviewers | Sonnet 5.5, high (model passed by hand) | Read every download, build and install change before it lands or is used |
| **The auditor** | **Fable 5.2, high** | Reads every helper's change before it lands; reads each Deck block's results against the evidence; reads every "closed on tests only"; § 8 |
| **The second opinion** | **Fable 5.2, max** | The hard and the recurring; six bounded questions, § 8 |

**Bumped above Sonnet, and why.** Lanes FA and DR go to Opus high with Fable max reading the fix, your pick: one has
come back twice, the other sits in the scroll code that the smooth-scrolling checks rest on. Every other D-pad or
layout fix is Opus medium, per the standing rule that these fail at every tier until someone measures on the Deck.
Lane KF1 (a follow-up question after "I have no notes") is Opus medium after the second opinion picks its design.
**Nothing else is bumped:** the knowledge-base fixes left are wording and trades, not puzzles, so no Fable worker
builds this time.

**The usage lines are yours and unchanged:** no new helper past 75 percent of the five-hour window or 90 percent of
the week; the counters are read before every batch and written in the run log; a ready helper is never held back
for any other reason, and never for a window reset. At planning time (16:40): five-hour 41 percent, the week 24,
Fable's own week 9. **The week resets on Wednesday 2 December at 08:00.** Fable's own counter is watched apart: the
session tells you at 50 percent and asks at 75 whether Opus should take over the auditing.

At most ten helpers at once (fifteen is the ceiling; ten keeps this PC free for the knowledge-base measurements).
Starts are two minutes apart. **Every helper start names its model and effort by hand:** the second-opinion
helper's file still names an older Fable, and the reviewers' files take the session's model if nothing is passed.

## 7. The fix lanes

Facts, files and pass sentences for each: [assets/109-lane-briefs.md](assets/109-lane-briefs.md).

**Wave 1, at go.** Bookkeeper first (K0, § 11), then:

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| D1 | Two documents stop saying a whisper program goes in the plugin's folder | Sonnet medium | nothing |
| X1 | An unused style is gone (a tidy-up) | Sonnet medium | nothing |
| PY1 | Pyro no longer plugs the repository | Sonnet medium | nothing |
| AF1 | With "Open sections as you walk" on, page turns keep sliding | Sonnet high | nothing |
| CH1 | The chats menu re-reads the list when it opens; the counter is right | Sonnet high | its second half waits for your pick on tab 3 |
| SC1 | Two small safety gaps in Cancel while connecting | Sonnet high, security read | nothing |
| KG1 | The meaning search no longer switches itself off after one slow reply; the answer test counts right | Sonnet high | nothing |
| KH1 | The honest "no notes" opening is not weakened by the headline rule | Sonnet high, measured | this PC's AI, one lane at a time |
| KN1 | Everyday words in about thirteen notes | Sonnet high, second reader | this PC's AI, one lane at a time |
| NM1 | The two unnamed stops in the chat get names the rig can read | Sonnet medium | its second half waits for the Deck to name the stop |
| TA1 | A test script that slows or blocks the Deck's network to the download sites and undoes itself | Sonnet high, security read | second opinion S1 |

**Wave 2, each after its Deck measurement** (block A, § 9).

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| FA | A stopped answer is not skipped; the ring is never on a hidden "Show details"; Left from Copy on a warning reaches "Ask anyway" | **Opus high; Fable max reads** | its measurement |
| DR | The Developer tab stops drifting after page turns | **Opus high; Fable max reads** | its measurement, and AF1 landed. **Built only if the measurement proves a cause with a safe change** |
| QB | Bumpers switch tabs from the question box; Down takes one press | Opus medium | its measurement |
| PB | In the AI models box the ring returns to the name field; the ringed row is fully in view | Opus medium | its measurement |
| PC1 | With the AI on a PC, Down stops on every control | Opus medium | its measurement in block P |
| KF1 | A bare follow-up after "I have no notes" is not handed loose notes | Opus medium | second opinion S5. Forecast: maybe |

**Wave 3, started by your picks on board 8** (§ 4): lanes G2, G4, G5, G6 and G8 (b, c and d), and the second half
of CH1. Their files and models are in the table at the end of the briefs file. They start at go, each after the
lane it shares a file with.

**Landing** is one at a time through one queue with `scripts/land_lane.sh`, back end before screen, the full checks
once per landing, **and only after the auditor has read the change** (§ 8). Lanes that share a file never land back
to back without the second being cut from the new tip: AF1 then DR; G5 then G6 then KF1; NM1 then G2; FA before
anything else in the answer's files.

## 8. The auditor (Fable high) and the second opinion (Fable max)

**The auditor reads, and the session does not land or close without it:**

- **A0, before go:** the briefs, once, for contradictions with the code and with your answers. Last time this
  caught five places where a helper would have built the wrong thing.
- **A1, every change before it lands.** One question each time: does a test fail without the fix, at the level the
  Deck check looks at, and does the change do only what its brief says? The answer is "land", "land after these
  changes" or "send back". D-pad, layout, security and spoiler changes are read one at a time; small mechanical ones
  two or three to a sitting.
- **A2, after every Deck block:** each pass on a come-back item and each "unclear", against the evidence file's own
  words. A driver's pass that the evidence does not carry is written "unclear".
- **A3, every "closed on tests only":** the tests and the code of that entry, read fresh. "Backs it" closes the
  entry with the words "closed on tests only, by the maintainer's word of 2026-12-01"; "does not back it" keeps it
  open, with the reason.
- **A4, before the wipe:** the backup and put-back steps.
- **A5, each bookkeeper sweep:** a sample of its status changes against the evidence.
- **A6, before the report.**

**The second opinion, six bounded questions, each logged in § 16:**

- **S1, new setups for what has never been produced** (one consult for the list in
  [assets/109-owed-checks.md](assets/109-owed-checks.md)): a time stamp taken inside the page for "at the press";
  two clicks made by script for a true double press; pausing the AI's process for a stalled Stop; a model name set
  by script for the typed-name checks; how to slow or block the network safely (for lane TA1); a way to start
  Doom 64: Retribution without the shelf; a cover the plugin opens itself; "Sum up again" on an old chat. For each:
  is it a fair test, and what would its result prove?
- **S2, Quick Access closing when a box opens:** what the Deck's reading proves, and whether there is a safe way to
  put the ring back.
- **S3 and S4, lanes FA and DR:** the measurement, then the fix before it lands; for DR also whether to leave it.
- **S5, lane KF1's design.**
- **S6, on demand:** any fix that fails its Deck check twice, and any check that could not run twice in this
  session, with the measurement.

## 9. The Deck, in blocks

**The Deck does not wait for the helpers.** Blocks A and B need no new fix and start at go. One driver at a time, a
fresh one per block with the last one's handover note. A block is three or four heavy checks or up to fifteen light
ones, because a driver runs out of working memory on big tool replies. The session writes each block's step list
from [assets/109-owed-checks.md](assets/109-owed-checks.md) and the older step lists; a Sonnet medium helper
compiles blocks 0, A1 and A2 at go while the first lanes start. Every check says what must be true before it starts,
the exact presses, and what counts as a pass in numbers. A check that depends on what the AI writes gets two
differently worded tries. Evidence goes to the workshop repo, one file per check, a picture for every look, and
**every file says which screen was live.**

**Block 0, setup.** No other chat is driving or landing. The Deck's keep-awake hold taken and read back (§ 13).
Which screen is live (own: 854 points wide; outside: 1500). Battery and charger read. Settings folder, chats and
notes backed up to the Deck's home and to this PC, and the `bonsai:` keys in Steam's browser saved. Build equals the
tip. Ollama's version, the installed models, the library's version and the open chat written in the handover note.
A test chat made and named; **every later block's step list names its own test chat.** Parental lock off. Steam's
performance overlay noted.

**Block A, measurements the fixes are waiting for** (no downloads; A1 needs no answers).

| # | Name | What is read | For |
|---|---|---|---|
| 1 | M-NAMES | The name and place of the 29-point stop on Main that the sweep cannot name | NM1 |
| 2 | M-PULL | AI models box: each ringed row's box against the legend's, and which part of the page moved; does the ring on the name field open Steam's keyboard by itself | PB |
| 3 | M-DRIFT | Developer tab, every section open, eighteen Downs: after each, the ringed row's box, the band's edges and the page's place, read 1.8 seconds later; the whole row's box at presses 5 and 8 | DR |
| 4 | M-QAM | Does Quick Access also close when another plugin's box, or a bare test box, opens on the Deck's own screen; where the ring is after | § 3 answer 6, S2 |
| 5 | M-BOX | Question box: do the bumpers reach the page at all; thirty Downs with and without a game, and what the hop wrote on any press that did not move | QB |
| 6 | M-GAPS | A stopped answer with nothing under it: Up from the chips, Down from Copy, the state with no chips row, Right back onto the hidden "Show details" copy; on a warning, Left from Copy and Down from Retry | FA |
| 7 | P107-FL-STOPPED-DOWN-01 | The owed repeat: stop, leave, come back, twelve Downs; three times in a row in two chats | Verify 32 |

**Block B, owed checks that need no new fix** (own screen).

| # | Row | What |
|---|---|---|
| 8 | QA-LOOK-01 | The look check on every tab, one picture per tab (the own-screen half) |
| 9 | P104-HONEST-03 | The typo question, after reading whether the Deck's library holds the Vortigaunt note |
| 10 | CANCEL1118-CHATS | A freshly placed long chat: "Sum up this chat" reads busy at the press (with the in-page time stamp if S1 allows it) |
| 11 | P107-T1-SUMMARY-ROW-01 | On that summed chat: the "summed itself up" row above its answer, and the D-pad stops on it |
| 12 | P107-A4-CHAT-UNREADABLE-01 | The LT route to a broken chat that is not the neighbour |
| 13 | P105-TEN-CHATS-ASK-01 | Ten placed test chats, none open: Ask opens the delete list; a **test** chat is picked; Cancel keeps the question |
| 14 | P107-A1-ASKING-01, P107-L1-ASK-ANYWAY-LOOK-01 | "Ask anyway" on the Deck's own screen, with a light game and the test file that raises the memory line: the ring part, "Asking…", B and three Lefts, two character colours, a picture for your eye |
| 15 | P105-ANSWER-FOLLOW-01 | A film of a long answer writing, for the checks page |

**Block C, the downloads** (Internet downloads on for this block; put back after).

| # | Row | What |
|---|---|---|
| 16 | P107-C1-CARD-LINE-01, P107-M3-BAR-CANCEL-01, P107-X2-CANCEL-ROUTES-01 | One 1.4 GB model pull at a time (four at most): the card's line whole; Down from Clear, the mic and the mode button to the bar's Cancel; Search's other shapes; About from the QR code; X on the card; Quick Access closed and reopened mid-job |
| 17 | P107-FW-LATE-WATCHERS-01 | While a bar comes and goes: the help strip, the download card, the panel's height guard and the chip row, frame by frame. None late closes the entry (§ 3 answer 6) |
| 18 | P107-R1-REINSTALL-01, P107-TWO-JOBS-CHIP-01 | Voice Reinstall with the build image removed first (the size line); a model pull started beside it: the "2 jobs" chip and its hand-over |
| 19 | CANCEL1118-LIB-CANCEL, P105-JOB-CARD-ELSEWHERE-01 | With lane TA1's script slowing the library's site: Cancel part way and in the lookup step; the library's card and the bar on Main |
| 20 | P107-D1-CANCEL-CONNECT-01 | With the script blocking the site: Update, Cancel, the card ends within about a second. Also the check for lane SC1 |

**Block D, after each batch of landings:** one deploy, then one check per fix (its pass sentence), the free-play
sweep on Main with and without a game, the look check on each tab a fix touched, and the smooth-scrolling rows again
after AF1 or DR. A failure goes back to its helper with the measurement; a second failure goes to S6. **Block K**
is the knowledge-base half: this session's library build installed, lane KN1's questions asked, then your published
library put back and its version setting checked (a put-back has two halves).

**Block P, the AI on this PC** (the Deck's "where the AI runs" switched to this PC and put back after): the
"AI & models" walk and picture in that state (P107-M2-AI-MODELS-01); the Down walk for lane PC1, before and after.
**Block R, the README clips,** runs here near the end: the recorder's full-quality setting, new wording for every
take, clips to your checks page.

**Block W, the wipe, near the end.** The steps are read by the auditor before the first press.

| # | Row | What |
|---|---|---|
| 21 | Backup | Settings, chats, notes, library, browser keys, the list of models: one archive on the Deck and a copy on this PC, checked by size, fingerprint and listing; a dry run of the put-back in a scratch folder |
| 22 | CANCEL1118-CLEAR-ALL | "Clearing…" from the press (with the in-page time stamp if S1 allows it); when the "Plugin data cleared" message shows; how long Steam's spinner lasts and what the plugin is doing meanwhile |
| 23 | P103-STARTER-BOX-01, P107-N1-SHORT-BOX-01 | Internet downloads on: "Also install the starter models?" fits the screen and names every site; Cancel puts the ring back |
| 24 | P105-FIRST-RUN-STEPS-01, P107-O3-SETUP-CARD-SITES-01 | First-time setup with one box unticked, and the offer it shows later; the setup card names githubusercontent.com; the card's words while the speech models download and the voice engine builds |
| 25 | P107-SLOW-ANSWER-LINE-01 | The first answer after the setup, before anything warms the AI: is the slow-answer line there, with a picture |
| 26 | Put back | Your settings, chats and notes restored; the library installed by the plugin's own button; compared key by key with block 0's notes; browser keys written **after** the reload |

**The end.** A smoke test on the final build. The six saved walks saved again (P104-WALKS-RESAVE-01). Test chats,
test chips and test models removed, the game closed, the AI unloaded, Internet downloads as you had it.

**Block Z, last of the unattended blocks.** The Deck's AI unloaded, God of War started, a question asked. You picked
"Today" on tab 7, so nothing new is built for it: the block takes one picture of the warning on the Deck's own
screen and does **not** press "Ask anyway" again (the press was measured on 20 November). If the Deck freezes, the session stops all Deck work and tells you.

**Block O, when you are back and plug the outside screen in.** The five outside-screen halves of the free-play
sweep and the look check (plans 108a, 108c, 108f), the outside half of QA-LOOK-01, and, if block A showed that
Quick Access stays open under a box there, the box checks the own screen cannot show: "Removing the library…" at the
press (CANCEL1118-LIB-REMOVE), the line and buttons changing together (P107-D2-LIBRARY-REMOVE-01), and the ring back
on Update after B (P105-OLLAMA-BUTTONS-01).

**Then, as the last act:** the holds released, and the night command (`node scripts/deck_overnight_run.mjs`), which
also gives the night run its second evening.

## 10. This PC

It holds the helpers' copies of the repo, the landings, the knowledge-base measurements on its own AI (one at a
time), and the AI for block P and the README clips. **The stand-in block does not run:** since 19 November Steam on
this PC no longer hears the pretend controller's Guide button, and nothing has fixed that. Nothing in this plan
waits on it.

## 11. Paperwork, new bugs, and the report

**Both roadmaps are brought up to date after every batch of landings and every Deck block,** by the bookkeeper from
result lists the session copies out of the evidence files; the session spot-checks each of its commits and the
auditor samples them. The bookkeeper works in its own copy and is landed like a helper. Everything is committed on
this PC; nothing is pushed until the end.

**K0, the bookkeeper's first sweep, before any lane:**
- Decision D146: § 3 word for word, and the picks on board 8 with your comments word for word.
- Closed on your word: the Developer tab's last row; "Choose download location"; the Developer warm-up; the old
  wiki-notes entry in the knowledge-base roadmap.
- Moved to the Accepted list: the two Left 4 Dead 2 test questions (`V2-PARA-S03`, `V2-BLINDT-19`).
- The stale lines listed at the end of [assets/109-owed-checks.md](assets/109-owed-checks.md), each made true.
- Paperwork closes with their evidence named: "Update Ollama?" asks first; a long answer is cut while it writes;
  the crowding entry's report line; the two stale rows in the knowledge-base paragraph.
- A testing row for every lane and every new check in § 9, under `P109-`.
- One new entry: with a game running, + names the new chat after the game, so it may be counted at once and never
  cleared away. Read from the code by a drawing helper on 2026-12-01; not seen on the Deck. Block B checks it.

**A new bug found on the way** is written into the roadmap and the report the same hour and gets one helper round
(about an hour) in this session, audited like any other. **A new owed check** is run in the next Deck block if the
rig can reach it.

**The run log (§ 16)** gets a few lines after every landing and every Deck block and is committed, so a look from
your phone shows where things stand.

**At the end:** `python scripts/verify.py --quick` passes, and one push of everything, if the push switch is open
(§ 14). The report (§ 17) leads with what needs you, then what was fixed and seen working, what landed with its
check still owed, what failed or stayed unclear and why, what was found, what was closed on tests only (one line
each, with the auditor's reason), and what is left. With it: the summary of the code work you asked for in AGENTS.md
and a short guide to how the plan landed in the code. The checks page gets a "Plan 109" round, and the list of
checks only you can do is brought up to date there.

## 12. What stays yours whatever happens

The list with minutes is at the end of [assets/109-owed-checks.md](assets/109-owed-checks.md). In short: a locked or
child account (the kids-lock and parental-lock checks); a finger on the screen (the tab bar's ghost) and Steam's own
keyboard; your eye on the pictures and clips on the checks page; a real fight and an evening's feel; Doom 64:
Retribution played once, unless a way to start it is found; plugging the outside screen in for block O; and the
monthly reads.

## 13. Keeping both machines awake, and what the session never does

- **This PC** sleeps after one idle hour on mains (read 2026-12-01; five minutes on battery, so it stays plugged
  in). At go: `python scripts/keep_awake.py --hours 14` in the background, started again before it runs out, and the
  app's own keep-awake asked for until the session goes quiet. No keep-awake script was running at planning time.
- **The Deck:** the rig's keep-awake hold, eight hours at a time, taken at the start of every block and checked by
  reading it back; released at the end. **A held Deck is not left idle:** the hold once left Steam's suspend message
  stuck over Home when Steam's own idle timer fired, and only a hand could clear it. So the blocks run back to back,
  and in any gap the session sends one harmless press every five minutes. Turning the Deck's own sleep timer off
  before you leave (§ 14) removes the cause. The battery is read at every block start; under 20 percent, Deck work
  stops and the session says so. At planning time: 89 percent, "not charging", its own screen live, nobody driving.
- **A wake-up check every twenty minutes, and a background timer before any planned pause,** so a helper that ends
  silently is noticed and a usage stop is picked up at the reset.
- **No other chat lands or drives at the same time.** Plan 108c's chat was working in this folder and on the Deck
  until 15:46 today. Before block 0 the session checks that nobody holds the Deck and that nobody else is landing.
- **Never:** push before the end, merge to main, switch branches in the shared folder, stage everything, type a PIN
  or password, press anything on the Deck outside a written check, ask a test question in one of your chats, print
  the settings file's values, publish a library, reload the plugin under a running game, hold a ready helper back,
  delete anything of yours that is not in a backup made that hour, leave a network rule on the Deck.

## 14. Before you say go

1. **Your picks on board 8 are all in** (§ 4). Change any of them before go if you like; the session builds from
   the page.
2. **On the Deck:** leave the official charger in and the outside screen unplugged. In Steam's settings, turn the
   Deck's own auto-sleep off while it is plugged in.
3. **On this PC:** keep it plugged in; pause Windows updates for the night, so it does not restart itself; check
   that phone notifications are on in the Claude app.
4. **Make sure no other chat is working in the bonsAI folder or on the Deck.**
5. **The push at the end.** The push guard opens only from your side. Either run the one command the session gives
   you when it is done, or start the app with the push switch on (`BONSAI_ALLOW_PUSH=1`) if you want it to push by
   itself once the final checks pass.
6. **Open a new chat in the bonsAI folder, pick Opus 5.5 at high effort, and say "Run plan 109".**
7. **When you are back:** plug the outside screen in and tell the chat, for block O.

## 15. Found while planning, for your attention

- **Many "bugs" were questions.** Of the 29, about 12 were waiting for a yes-or-no or a look from you, not for a
  fix. Your answers today close or start most of them; board 8 holds the rest.
- **Several roadmap lines are out of date** (two say a search fix is off that has been on since 20 November; one
  says a check was not seen that passed on 17 November). The first sweep corrects them. Nothing was closed that
  should not have been.
- **The rig still cannot** stamp the instant of a press, type into the model-name box, or touch the screen, and the
  stand-in PC is still parked. This plan works around the first two inside the page and by script, and says so in
  every result; the third stays your finger.
- **Three earlier wishes are still unbuilt:** a slow-download switch (this plan uses a network test script
  instead, with your yes), a control that reloads the chat list (lane CH1 builds the part a person also gains
  from), and the landing script catching the copy-paste count (the session measures it in the shared folder before
  each landing).
- **A possible new bug** turned up while drawing: the chat counter with a game running (§ 11, K0).
- **Fable is used more this time,** as the reader of every change. Its own counter starts at 9 percent; the session
  reports it at every check-in.
- **The repo holds 334 old helper copies.** They are small (their packages folder is a link), and 102 GB is free on
  this PC, so nothing is needed now. Never remove one with `git worktree remove`.

---

## 16. Run log

*(The session writes here: a few lines after go, after every landing and after every Deck block.)*

**2026-12-01, about 17:10 (go, second start).** The first chat for this plan was stopped by the maintainer (it had
been opened outside the bonsAI folder). It left nine copies of the repo: D1, PY1 and X1 had finished one commit each;
AF1 and SC1 had half-done work, kept and handed to new helpers; CH1, KG1, K0 and A0 had not begun. This chat runs on
Opus 5.5 xhigh (the plan asked high). Usage at go: five-hour 64 percent, week 28, Fable's own week 13.
Started: K0 (bookkeeper), A0 (auditor, Fable high), S1 (second opinion, Fable max), AF1, SC1, CH1, KG1 (Sonnet high),
the step-list writer for blocks A and B (Sonnet medium), Deck block 0 (driver, Sonnet medium), and A1 for D1, X1, PY1
(auditor). This PC's keep-awake started for 14 hours.

**22:20, after the five-hour stop.** Landed, every check green, each read by the auditor first (19): PY1, D1, X1, KG1,
K0, AF1, SC1, CH1 (both halves, plus a count dip the auditor found), NM1 (first half), G2 (plus a first-draw test),
TA1 (security read: safe), G4, G8-d (security read: clean), G8-c (plus a gap fix), PB, NB1 (new bug, below), KH1
(switch on; the answer test has only one question on its path: 1 of 6 to 3 of 6), KN1 (second reader's three fixes).
Pyro: 10 of 10 answers on this PC's AI named no repository (old helper, short stand-in prompt; the Deck check is owed).
- **Deck:** block 0 passed (backups, three test chats). A1, A2, A3 measured: the question box's bumpers worked 19 of
  19 and Down from the box 71 of 71 (not reproduced); the Developer tab's 8-point settle is real and its cause found;
  the AI models list was 42.8 points (half of every row cut); the stopped answer's Up skips to Retry and Left from
  Copy misses "Ask anyway"; the 29-point unnamed stop is the question row. Block B1 was cut off by the usage stop.
- **Second opinions:** S1 (eight new test setups; network script spec), S3 (stopped answer), S4 (drift: do not
  build; unseen with the slide on), S5 (follow-up design), and G6-B: **card B cannot be built safely** (a real
  ending could show uncovered), so the lane is held and a safe card is drawn on board 8, tab 6, for a new pick.
- **New bugs found:** Stop turns into the voice button when an answer ends, so a late press starts a recording (fixed,
  NB1); the ring's outline on a tall answer runs over the question box (owed one helper round).
- **Not built:** QB (not reproduced), DR (second opinion), G1, G3, G7 (picks), G6 (held).
- Usage at the stop: five-hour 84 then 100 percent; week 45; Fable's week 34.

**00:25, 2 December.** Landed since (17 more, 36 in all, every check green, each read by the auditor first): FA
(the stopped answer, four fixes and a guard change after the Fable max read), KF1 (switch off: the maintainer's call),
NM1 second half (plus one older test that looked for the question by its words), K1 and K2 (bookkeeper sweeps 2 and
3), RO1 (new bug: the ring's frame on a tall answer ran over the question box; sent back once), G5, G8-b, PC1 (plus
the saved-PCs row), QB2 (new shape of "Down needs two presses": after an answer, nothing held the ring).
- **Deck:** two deploys (7007ca682, e002afce1). Block B: ten-chats delete list passed; "Ask anyway" made one ask, two
  looks unclear. Block C: network script passed its first use; card line, two-jobs chip, library cancel part way and
  cancel while connecting passed; the cap's check could not reach the step it guards (tests carry it). Block P: the PC
  walk measured (Down skipped two stops), then fixed. Block K: tonight's library found the right note for 9 of 10
  everyday-word questions on the Deck; the published library put back byte for byte. Block D1: chat list and count,
  Pyro, the late Stop press, every stop named, the tall frame, the notes sheet, and the covered ending all passed.
- **Found and fixed on the way:** block 0's backup sat untracked in the workshop repo (which has a GitHub remote);
  moved to a private folder outside both repos. The wipe steps were read by the auditor and patched (six changes).
- **Not built, by the second opinion:** DR (unseen with the slide on) and G6-B (cannot be made safe).
- Usage at 00:00: five-hour 84 percent (no new helpers until 03:20); week 56; Fable's week 43.

**06:30, the end.** After the reset: G5b, G5c (sent back once: a dead end on "tap to hide"), PB2 (new bug: the models
list's header showed the rows under it) and sweeps 4 and 5 landed; three more deploys. Deck blocks D (split over five
drivers), W (backup, two wipes, the whole first-time setup, the put-back: everything back), P2 (the PC walk after its
fix), Z (God of War: the warning, no freeze) and the end (smoke test passed; three of six walks re-saved; test chats
removed except one kept for the other three walks). The auditor's read of the never-produced checks closed seven on
tests only and kept three open; its read of the report draft corrected it before it was written. The final quick
check passes. The Deck's keep-awake hold is released. Usage at 06:00: five-hour about 60 percent; week 59; Fable's
week 45. Report: § 17.

## 17. Report

Written 2026-12-02 about 06:30 by the chat that ran the plan (Opus 5.5). **65 commits on `experimental` since the
plan, nothing pushed.** 33 landings (28 fix lanes and 5 bookkeeper sweeps), each read by the Fable auditor before it
landed. One landing failed the full checks once (an older test looked for a question by its words) and was fixed
within minutes; every other landing passed first time. The final quick check passes.

**The lists, before and after:** main roadmap Bugs 29 → 13 (forecast 2 to 6); Verify 56 → 50 (forecast 16 to 24);
knowledge-base Bugs 4 → 2; knowledge-base Deck checks 7 → 8. Bugs fell less than forecast because five new bugs were
found and filed tonight, and several checks could not make their case.

### 17.1 What needs you

1. **The push.** In a terminal: `$env:BONSAI_ALLOW_PUSH=1`, then `git push origin experimental` (65 commits).
2. **Board 8, two new picks** (<https://claude.ai/artifact/E9H9c2YCyDo8959m4f374A>, in a web browser):
   - **Tab 6, the made-up final boss.** Your pick (no cover when the AI says it has no notes) cannot be built
     safely: the plugin decides the cover before the AI writes and cannot tell a made-up boss from a real one missing
     from its notes, so a real ending could show uncovered. A safe card, "A, made safe", is drawn. Pick it, or Today.
   - **Tab 9, the AI models box.** To make every model row show whole, the colour key moved to the end of the list.
     That changed what you see before it was drawn; it is drawn now. Keep it, or put the key back (rows cut again).
3. **Calls in words (nothing on screen changes):**
   - **The follow-up-after-"no notes" switch** is built and **off**. On, a bare "what about the second phase?" after
     "I have no notes on that boss" got no stray notes and said so in 12 of 12 answers. The cost: "what about
     weapons?" right after a made-up boss also lost its good note (3 of 3). The auditor advises off for now.
   - **The headline rule's step-aside is on** (the honest "no notes" opening is no longer outranked). Say if you
     want it off.
   - **The Developer tab's settle:** on some page turns the page goes 8 points too far and eases back within a
     twentieth of a second, hidden inside the slide. The second opinion advised not to build the known small fix.
     Watch it once with Reduce Motion on, then park it or keep it open.
   - **Publish the new library?** Tonight's note words reach players only when a new library is published.
   - **"Gunner or scout"** still gets "No close match": no source the plugin may use names the four classes. Give
     the names in your own words, or leave it.
   - **An empty chat made with a game running** is no longer counted and reads "not saved yet", but stays on disk
     until deleted. Enough, or remove it when you leave it?
   - **With the AI on a PC,** the AI models box lists the Deck's own two models, not the PC's 32. Meant?
   - **The download bar** arrives about an eighth of a second after the Main tab draws (the question box then jumps)
     and lingers about 4 seconds after "Download cancelled". File them, or leave them?
   - **The size watchers:** three of four measured, none late; the fourth (the help strip) never drew. Accept three?
   - **The About tab's "Follow system" dropdown** is drawn white among dark controls. Your eye.
   - **Three calls the plan promised in words:** community copies of models are matched to their family by the start
     of their name; a cancelled voice-engine Reinstall leaves no engine until Install is pressed; the download card's
     small line reads "and 3 more". Keep each as it is?
4. **On the Deck, left for you:** Ollama is now 0.40.19 (was 0.40.16; the setup installed it, as the plan allowed).
   The test chat "Say hello in one short sentence for plan 109 block A1" is still there on purpose: three of the six
   saved walks still need it to be saved again; delete it after, or now. The browser keeps the PC address you typed
   (harmless while the AI runs on the Deck). The Deck runs tonight's final build. Its keep-awake hold is released.
5. **Delete when you like:** the backups on the Deck (`~/p109w-*`, `~/p109-*`, about 1.5 GB, and an older 208 MB
   one) and on this PC in `Documents/bonsAI-private-backups/` (they hold your settings, with your Steam key, and your
   chats; they sit outside both repos on purpose).
6. **Found while running:** block 0's backup had been saved inside the workshop repo, which has a GitHub remote, and
   was not ignored. Nothing was pushed; it was moved to the private folder and the folder is ignored locally.
7. **Not done tonight:** the README clips were not refilmed (your yes of 1 December stands for another session); the
   outside-screen checks wait for you to plug the screen in; the night command was not run (it is morning). Hand
   checks only you can do: bumpers right after typing with Steam's own keyboard; a finger tap on "Clear all data";
   Doom 64; the pictures on the checks page.

### 17.2 Fixed and seen working on the Deck

- **The stopped answer** (third time on the list): Up from the chips lands on the answer, Down from Copy reaches the
  chips in one press, Left from Copy on a warning reaches "Ask anyway", the ring never sits on the hidden "Show
  details" (one stopped answer, read from two chips).
- **The chat counter and the chats menu:** the menu re-reads the list when it opens; an empty chat is never counted;
  the number holds steady while a first answer is written.
- **Pyro** no longer plugs the bonsAI repository (two answers on the Deck, ten on this PC).
- **A press meant for Stop** just as an answer ends no longer starts a voice recording (found and fixed tonight).
- **After an answer sent with Enter,** the ring is on the question box, so the first press or letter works.
- **The AI models box:** every model row the ring lands on shows whole (list 42.8 → 69.2 points); Up or Down back
  to the typed-name field lands on it; Steam's keyboard does not open by itself; the header row no longer shows the
  rows under it (found and fixed tonight).
- **With the AI on a PC,** Down stops on every control Up does, with the address typed and with it empty.
- **The notes sheet** opened from "Read 1 of your notes" lists only that note, then "Show all notes".
- **A covered ending** shows its follow-up choice only after the cover is opened, and Up from the choice now walks
  back to "tap to hide" and out (on an answer with no underlined word).
- **The game chips on Search** fade at the right edge while more wait.
- **Every stop on Main has a name** ("Answer, part 2", "Your question"), never the words.
- **The ring's frame on a tall answer** ends at the bottom bar instead of boxing the question box (found and fixed
  tonight); one case left in 17.4.
- **First-time setup:** Main opened with the ring on the question box; the setup card says "Downloading the speech
  models…" then "Building the voice engine…"; the box before the first downloads is 83 words, every site named
  (read with Internet downloads off).
- **Tonight's library** on the Deck: 8 of the planned questions found their note with no "No close match" ("pipebomb",
  "the bottle with the rag", "counter", "mech suit"…), plus "bank raid" and "the flyers" with the game's name typed.
  Your published library was put back byte for byte.
- **Page turns still slide** on all six tabs; the full wipe, setup and put-back worked; God of War showed its
  warning without a freeze; the smoke test passed.

### 17.3 Landed, Deck check still owed

- **The covered-ending walk with an underlined word** in the answer: before the last fix, the Deck showed Up from the
  choice skipping the word; the fix landed and passed on an answer without a word. Still open: Down from the question
  into an opened cover lands on the answer, not on "tap to hide".
- **The saved-PC and found-PC cases** of the PC walk (no saved PC on the Deck, not added on purpose).
- **The headline step-aside** (on): the answer test has only one question it changes (it opened honestly 1 of 6 times
  before, 3 of 6 after).
- **Meaning search** no longer switches itself off after one slow reply (tests only, nothing on screen).
- **Three of the six saved walks** re-saved; the other three wait for the test chat (17.1, point 4).

### 17.4 Failed or unclear, and why

- **"Plugin data cleared" never shows** after Clear all data; "Session cleared" shows instead (both wipes). New bug.
- **The tall-answer frame:** when a tall answer part is lined up at its top, the frame still runs 17 to 33 points
  under the bottom bar and fades there. Your eye: fine, or fix?
- **During an answer,** the first Down from the question box still does nothing (after the answer it is fixed).
- **One lost first press** in the free-play walk (Down on the knowledge-search line); "Show details" read twice in a
  row (the line and its copy in the dock share a name).
- **The chats menu** lists one more chat than the counter (the empty one, by design?).
- **One of two typo wordings** ("vortigant") still gets "No close match"; the other finds the note.
- **The stopped-answer repeat** made its case 5 of 6 times (the sixth answer finished before Stop).
- **Unclear on the Deck:** "Asking…" under "Ask anyway" (too fast to catch); the slow-answer line (the first answer
  took 5 seconds); two smooth-scroll landings the route could not reach; a new captured error on the Developer tab
  (a screen-measuring loop warning, first seen tonight, not looked into).
- **Not reproduced:** the bumpers from the question box (19 of 19 worked; closed) and Down from the box (71 of 71).
- **Could not run:** Quick Access under another plugin's box (bonsAI is the only plugin installed).

### 17.5 Closed on tests only, by your word of 2026-12-01

Each after the auditor's own read; reopen any (listed under "Closed on tests only" at the top of the plan 109 test
list): the cap on connections left waiting after Cancel; "Clearing…" from the press; how fast Cancel ends while
connecting and during the library download; "Sum up this chat" busy at the press; the "summed itself up" row; the
Search fade with one or two games; the jump to Main from an open Settings tab. Kept open by the auditor: the help
strip's size watcher, the slow-answer line (seen on the Deck on 20 November in another case), Quick Access under a box.

### 17.6 Not built, and why

The made-up-boss card as picked (cannot be made safe, 17.1); the Developer tab's settle (second opinion); a bumper
fix (not reproduced); the chip gap, the notes line and the heavy-game wait (your picks kept today's look).

### 17.7 Usage

The five-hour window passed your 75-percent line twice and reached 100 percent once (22:20); new helpers waited for
the reset except once, on your "fire it now". The week reached 59 percent; Fable's own week 45 percent (under the
50-percent warning line). The Deck drivers ran out of memory at about half a block each (their tools return 4,000 to
25,000 characters a call), so blocks were split across two or three drivers.

### 17.8 The code work (for the AGENTS.md trial)

| Lane | What changed | Where |
|---|---|---|
| FA | Up from the chips stops on a stopped answer; Left from Copy tries "Ask anyway" first; Down from Copy uses the answer's own way down; a guard moves the ring off the hidden "Show details" copy once it truly lost its shown mark | `src/shared/dpad/liveTurnFocusGraph.ts`, `src/features/answer/bubble/buildAnswerCornerSlots.tsx`, `buildAnswerBubbleElement.tsx`, `src/features/answer/details/DetailsSlot.tsx` |
| CH1 | The chats menu re-reads the list through a refresh the slots hook registers with the title store; `isEmptyChat` skips chats with no question (but not one being answered or unread) | `src/features/chats/title/chatTitleStore.ts`, `useChatTitlePublisher.ts`, `src/features/chats/slots/useChatSlots.ts` |
| NB1, QB2 | 600 ms after Stop turns into the mic, a press does what Stop would; when an answer ends and nothing holds the ring, it goes to the question box (Quick Access open, no popup) | `src/features/ask/bar/useAskBarPressHandlers.ts`, `MainTabUnifiedAskBar.tsx` |
| PB, PB2 | The open typed-name row lands on its field; the legend moved inside the list, gaps trimmed, the field held at 26 px, the list scrolls a row clear of its bottom; the header row is solid | `src/features/models/pull-box/PullModelsCustomTagEntry.tsx`, `PullModelsModal.tsx`, `pullModelsListClearance.ts`, `gamepadAndPullModels.ts` (debug overlay styles split to `src/features/developer/debugOverlayStylesheet.ts` to stay under 800 lines) |
| PC1 | Down from "Start the AI with the Deck" walks saved PCs, the Save row, the address box; found PCs get refs and names | `src/features/ai-connection/OllamaWhereAiRunsSection.tsx`, `OllamaSavedHostsRows.tsx` |
| G5, G5b, G5c | The follow-up choice waits for a drawn, shut cover at the answer's top to open; Up from its first button uses the answer's way in from below, where an open cover's hide line replaces its section's box (never twice: Up from the hide line leaves) | `src/features/strategy/strategyBranchesBehindCover.ts`, `src/shared/dpad/spoilerFenceRegistry.ts`, `src/features/answer/bubble/answerBubbleHideLineUp.ts`, `answerBubbleWordsUp.ts`, `src/features/answer/transcript/MainTabChatTranscript.tsx`, `src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx` |
| G4 | The notes sheet opens on the read note ids, then "Show all notes" | `src/features/user-notes/UserNotesSheet.tsx`, `NotesReadLine.tsx` |
| G2 | A 28 px fade on the chips row while it overflows and is not at its end (measured on first draw and on scroll) | `src/features/search-tab/SearchGameRow.tsx`, `searchTabStyles.ts` |
| G8-b/c/d | OK asks the shell to land on Main and hands the ring to the question box (a leftover request is dropped); the setup card picks its line from the starter pieces; the starter box's words trimmed | `src/features/ai-connection/first-run/FirstRunWhereAiRunsModal.tsx`, `src/features/plugin-shell/useBonsaiPluginShell.ts`, `src/features/ai-connection/localSetupStageLine.ts`, `src/features/models/localOllamaStarterSet.tsx`, `src/features/downloads/downloadNotice.tsx`, `downloadSites.ts` |
| RO1, NM1 | Answer sections draw their own frame (Steam's ring off on them) and the wrapper no longer clips; answer sections and the question row get plain names | `src/features/answer/bubble/buildAnswerSections.tsx`, `answerBubble.ts`, `src/features/answer/markdown/answerMarkdownFormatting.ts`, `src/features/answer/transcript/buildTurnHeaderElement.tsx`, `scripts/deck_nightly_set.json` |
| AF1 | `holdTabBodyStop` returns a release that clears a hold whose redraw never came | `src/features/folded-tabs/autoFold.ts`, `src/shared/dpad/useTabBodyFocusScroll.ts` |
| SC1, KG1 | A cap of four opens left waiting after Cancel (file download step); a cancelled lookup asks no second site; a failed model-list read is not cached as "not installed" | `py_modules/backend/core/open_unless_cancelled.py`, `py_modules/backend/knowledge/rag_corpus_download_service.py`, `ollama_embed_service.py`, `py_modules/backend/ollama/ollama_tags_read_state.py`, `scripts/kb/eval_kb_answers.py` |
| KH1, KF1 | The headline rule steps aside on every marked turn (on); a per-chat "held back" mark carried to a bare follow-up (off), saved with the chat and cleared on another game | `py_modules/backend/prompts/ollama_prompts.py`, `py_modules/backend/knowledge/kb_followup_memory.py`, `py_modules/backend/ask/game_ai_request.py`, `py_modules/backend/chats/chat_slot_service.py` |
| KN1, PY1, D1, X1 | Everyday words in ten notes; Pyro's repository sentence removed; two documents corrected; an unused style removed | `data/kb/notes/left-4-dead-2*.json`, `data/kb/strategy_seed.json`, `py_modules/backend/characters/ai_character_service.py`, `bin/README.md`, `docs/troubleshooting.md`, `src/features/downloads/jobLook.ts` |
| TA1 | A test-only script that blocks or slows the Deck's network to the download sites for at most two minutes and undoes itself (security read: safe) | `scripts/deck/deck_netblock.py` |

**What popped up, and how it was handled:**
- The first chat for this plan was opened outside the folder. It left half-done copies, which were kept and finished.
- The auditor caught a wrong or unsafe brief five times (the made-up-boss card, the chats menu's wiring, a test file
  that could not see a slide, notes outside the notes folder, the scope of the Cancel cap).
- Five fixes were sent back once after the audit: the frame lost its sides, a walk fix made a dead end, the chat
  count dipped, a test proved nothing, and the follow-up mark was not saved on a game change.
- One landing broke an older test (fixed in minutes).
- The Deck's memory-heavy tool replies forced blocks to be split.
- One slip of mine: I sent one correction to the wrong helper; it noticed and ignored it.

**What would have made it easier:** the picks made before go, as tonight, saved hours. A second plugin on the Deck
would let the Quick Access check run. Shorter replies from the rig's walk and open tools would let one driver finish
a block.

### 17.9 How the plan landed in the code (a short guide)

- **D-pad fixes** live where the stop is drawn: answer stops in `src/features/answer/` (bubble, corner, details,
  transcript), the question bar in `src/features/ask/bar/`, tab bodies in `src/shared/dpad/`. Each has a walk test that
  models Steam's scroll and never visits a stop twice.
- **Chats** keep one copy of the list in the slots hook; the title store and the menu read it.
- **First-time setup** is the popup in `ai-connection/first-run/`, the shell's tab state in `plugin-shell/`, and the
  card's words in `ai-connection/localSetupStageLine.ts`.
- **The knowledge base** changes are data (`data/kb/`) plus two switches in the prompt and follow-up code; the
  library must be rebuilt and published for players to get the data.
- **Downloads** go through `core/open_unless_cancelled.py`, which now caps waiting connections.
