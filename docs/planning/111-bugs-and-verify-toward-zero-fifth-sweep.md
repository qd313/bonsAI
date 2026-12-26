# 111 — Bugs and owed checks toward zero: the fifth sweep (both roadmaps)

Written 2026-12-14 by the planning chat (Fable 5.2), from [roadmap.md](../roadmap.md) and
[roadmap-kb.md](../roadmap-kb.md) at tip `f8bb8a102`, four read-only lookups of the code behind every open bug and
every owed check, the Deck's state read the same afternoon, and the maintainer's answers in the chat. Plain language
on purpose: this file is for the maintainer first.

**Status: FINISHED 2026-12-16.** It ran from 2026-12-14, 22:25. The run log is § 17, the report § 18. Decision number D148, mock-up board 10 and the row prefix `P111-` are
taken by this plan. Plan 112 (the clean-up) is another chat's and runs after this one.

**Brought up to date the same evening.** Plan 110 ended while this plan was being finished, and its last Deck block
changed three roadmap entries (§ 15, first item). The counts, the wipe block and board 10 below already include
that; the lookup files under `assets/` were sorted before it and say so at their top.

**Who runs it:** a fresh chat on **Opus 5.5 at extra-high effort**, opened in the bonsAI folder and told "Run plan
111". Helpers that fix: **Sonnet 5.5 at high**. D-pad, layout and spoiler-cover fixes: **Opus 5.5 at medium**. Two
fixes are bumped higher (§ 6). **Fable 5.2 at high is the auditor** of every helper's work; **Fable 5.2 at max is
the second opinion** for the hard and the recurring.

**Its working files:** the rules every helper reads, [assets/111-helper-rules.md](assets/111-helper-rules.md); the
code facts for each fix, [assets/111-lane-briefs-a.md](assets/111-lane-briefs-a.md) (the answer, Auto and the memory
guard), [assets/111-lane-briefs-b.md](assets/111-lane-briefs-b.md) (the D-pad, the chats and the screen) and
[assets/111-kb-look.md](assets/111-kb-look.md) (the knowledge base); every owed check sorted by what it really
needs, [assets/111-owed-checks.md](assets/111-owed-checks.md); the briefs the drawings were made from,
[assets/111-mockup-briefs.md](assets/111-mockup-briefs.md). The standing way to run a wave is
[docs/agents/bug-wave-runbook.md](../agents/bug-wave-runbook.md); this plan says only what is different.

**Read first:** [docs/lessons-learned.md](../lessons-learned.md) § 1, § 3 and § 4, plan 109's report
([§ 17](../../../bonsAI-workshop/planning/109-bugs-and-verify-toward-zero-fourth-sweep.md#17-report)), plan 110's run log
([§ 14](110-four-features-and-a-deck-check-wave.md#14-run-log)), and `.claude/agents/deck-driver.md`.

---

## 1. One sentence

Fix every open bug that can be fixed, run every owed check the controller rig can reach while the fixes are being
built and again after they land, list for your own yes-or-no what cannot be made on a real screen, and end with
both lists as short as honesty allows.

## 2. Where the lists stand, and an honest forecast

| List | Today | What this plan can close or move | What is likely left, and why |
|---|---|---|---|
| Main roadmap, Bugs | 22, and 23 once the first paperwork sweep files the one found on board 10 (the AI models box shows one model at a time, § 15) | 3 or 4 close on a measurement or on the answers in § 16; about 9 get a fix; 8 are design calls on board 10 (each pick starts a fix or closes the entry) | **About 3 to 7.** The README clips until your yes; the graphics-memory crash if its guard cannot be proven without crashing the Deck; "No response text." if its cause is not found; Quick Access closing under a box if it is Steam's own and you do not accept it; any fix that misses its bar |
| Main roadmap, Verify | 58 entries, 78 owed pieces | 7 pieces by paperwork (they already passed); about 21 by the rig now; 6 after tonight's fixes; 4 in the wipe block; 10 on the outside screen when you are back | **About 20 to 28 entries,** of which about 15 wait only on you (about 3 hours 15 minutes of hand checks: a finger, Steam's keyboard, a child account, your eye) and 8 wait on your yes-or-no to "closed on tests only". Each new fix adds one entry until its own Deck check passes |
| Knowledge base, Bugs | 2 | Both hang on your word (§ 16, calls 11 and 12); one side find gets a helper | **0 to 2** |
| Knowledge base, Deck checks | 8 | 1 by the rig; 1 waits on a switch that is off by your call; 5 have never made their case and go on your yes-or-no list; 1 needs Doom 64: Retribution played once | **6 or 7,** unless you say yes to the tests-only list |

These are forecasts, not promises. A bug that is not reproduced is not called fixed. A check that could not produce
its case is written "could not run", never "passed". A fix that misses its bar lands switched off or not at all.
**Fixing a bug does not close it: it moves to Verify, and only its check on the Deck moves it to Done.** And by your
answer 5, **nothing is closed on its tests alone in this session.**

## 3. Your answers (2026-12-14, in the chat)

1. **When it starts: after plan 110 ends.** Plan 110's chat finishes its last checks and its report first. The bug
   session starts from a settled roadmap and a free Deck.
2. **The refactor session: bugs first, then the refactor.** While bugs are being fixed, the refactor chat (plan 112)
   only plans and reads. It changes code and documents after this session is done.
3. **The Deck, by itself, while you are away: yes to all four.** Downloads (small AI models, the knowledge library,
   the voice engine, one Ollama update). A full wipe of bonsAI's data near the end, backed up first and put back
   after. Memory tests beside a running game, which can crash or freeze Steam; the session may restart Steam if it
   hangs. One small, well-known second Decky plugin for a single test, removed afterwards.
4. **Usage: keep the 75 percent line** *(lowered to 65 percent for every session by your word of 14 December, 23:20,
   D149; read 65 wherever this plan says 75)***.** No new helper past 75 percent of the five-hour window or 90 percent of the
   week. The session does not wait for you at a window's end: it wakes itself at each reset and carries on.
5. **Checks never seen on a real screen: "List them, I decide."** Nothing is closed on its tests during the
   session. The report lists each such check with the auditor's read of its tests, and you say yes or no per item.
6. **The design calls: drawn now, before go.** Mock-up board 10 is drawn by the planning chat (§ 4); you pick before
   you leave, and the session builds only what is picked.
7. **The outside screen: when you are back.** Everything runs on the Deck's own screen. One short block waits for
   you to plug the outside screen in and say so.
8. **Pushing: only at the end.** This plan is pushed today. The session commits on this PC as it goes and pushes
   once, after the final checks pass.

## 4. Your picks on board 10

**Board 10:** <https://claude.ai/artifact/W9AVcmLQ16CKk7ChmEoNjW> (open it in a web browser signed in to claude.ai, not in the Claude app's own panel, or
your picks are not saved; a phone is fine, it works by tap; notes in
[the board's folder](../demos/mockup-board-10/README.md)). One tab per call, "Today" first on each. **The session
builds only what is picked. With no pick, nothing is built and the entry stays open.** The first bookkeeper sweep
reads the page and files the picks, with your comments word for word, under D148. The session reads the page again
at go and at every check-in of yours, and builds from the page, not from this table.

| Tab | The call | Cards | What a pick starts |
|---|---|---|---|
| 1 | Show details: the note between "Hide details" and the chips, and a long Session list that takes about 29 presses to walk | Note: Today, A (the note is not a stop). List: Today, A (the list is one stop; A steps in, B steps out), B (the newest five, then "Show all") | Lane SD |
| 2 | The low-memory warning is now so tall that the question above it scrolls out of view while the ring is on "Ask anyway" | Today, A (one shorter sentence), B (drop the line under the bar), C (accept it) | Lane WF; C closes the entry as accepted |
| 3 | The download bar: it arrives a moment late on Main, so the question box jumps; and it stays 4 seconds after "Download cancelled" | Arriving: Today, A (no jump). Leaving: Today, A (2 seconds), B (goes at the next press) | Lane DB |
| 4 | The AI models box (redrawn three times after your comments). First: on the Deck's own screen it shows one model at a time. Then: with the AI on a PC, the top line counts the Deck's own models and the PC's sit further down | Models in view: Today (1), A (the tools that narrow the list fold away; 3), B (the top of the box scrolls away with the list; 7 once the ring is in the list), C (new: the two switches shrink and share the folded words' row; 4), D (new: C, and the count line sits beside the title; 5). The PC's models: Today, A (the top line names both, plain), B (the PC's models first), C (new: A's words, the numbers stand out), D (new: A's words as two tags, the answering place lit) | Lanes MR (models in view) and MP (the PC's models); a Today closes that entry as it is |
| 5 | A made-up "final boss": the honest "I have no notes" sentence is behind the cover too | Today, A ("A, made safe", as drawn on board 8) | Lane MB |
| 6 | Four small looks: the white dropdown on About; the frame of a tall answer running under the bottom bar (redrawn after your comment; then answered in your words: leave it alone); whether an underlined word is a stop inside an opened ending cover; the screenshot switch under the Kids lock | Today and A for each | Lanes LK (dropdown), CV (cover), KL (Kids lock). No lane for the frame: it stays as it is. A Today closes that entry as it is |
| 7 | After bonsAI's own "Close menu & take screenshot", the picture is not offered when you open bonsAI again until you press Down (the bug plan 110 filed on 14 December) | Today (3 presses to attach it), A (the ring starts on the question box, so the offer shows at once; 2 presses), B (the offer takes the chips' place and the ring moves onto it; 1 press) | Lane SO; Today closes the entry as designed |

**What the drawers found, worth knowing before you pick** (each card says the same in its own words):

- **Tab 1.** If the note is no longer a stop (A), the D-pad can no longer open that note. For the long list, "the
  newest five, then Show all" (B) is how the plugin already shows a long day of questions; nothing in the plugin
  works like A today.
- **Tab 2.** Measured in the drawing: today the question only just fits at Normal text and is out of view at Large.
  Both shorter versions (A and B) keep it in view at both sizes. A needs one new sentence, which is on the card.
- **Tab 3.** Ending the bar at the next press (B) needs a new check in the code; the other options are small.
- **Tab 4.** The box really shows one model at a time on the Deck's own screen (about seven on an outside
  screen); the Deck's own picture is at the top of the tab. For more models in view, B is the smaller change and
  keeps the D-pad order; A is the larger one, adds a stop, and costs one more press to reach the word chips. C and
  D go further than A: the switches become smaller to hit with a finger and the words are 4 presses away (2
  today). D only fits while the count line is short, so it does not go with naming both places in that line. For
  the PC's models: the plugin already reads the PC's list, so A and B are both small. Reaching the first of the
  PC's models takes 20 presses of Down today and 5 with "the PC's models first".
- **Tab 6, the frame.** The two looks differ by one line 2 points thick, white at half strength. At true size
  that is a hairline, which is why the first drawing showed no difference.
- **Tab 6.** The white dropdown is Steam's own look for the control the ring is on; making it dark (A) means
  overriding Steam's colour on Steam's own control, which a Steam update can undo. Under the Kids lock, the other
  locked switches have no line of their own, so A's line "Parental controls keep screenshot notices off." is new
  wording for you to judge.
- **Tab 7.** Nothing is broken in the code: it is your own rule from plan 108f at work (a row never changes while
  the ring is on it). On reopening the ring lands on the chips, so the offer waits. Today and A keep that rule
  whole. B bends it, and it would be the only place where the plugin moves the ring by itself.

### Your picks, read from the page on 14 December at 18:40

Ten picks and two comments were on the page. The titles are the cards' own; your comments are word for word. The
session still reads the page again at go, and builds from the page.

| Tab | The call | Your pick | What it starts |
|---|---|---|---|
| 1 | The note on the way to the chips | **Today:** "The note is a stop: two Downs to the first chip" | Nothing is built for the note; that half of the entry closes as it is |
| 1 | A long list of questions | **B:** "The newest five, then 'Show all 25'" | Lane SD builds it |
| 2 | The low-memory warning | **A:** "One short sentence, then the bar and its line". The sentence: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." | Lane WF, after lane RN |
| 3 | The download bar arriving | **A:** "The bar is there from Main's first moment" | Lane DB |
| 3 | The download bar leaving | **A:** "The bar stays about 2 seconds" | Lane DB |
| 4 | The AI models box: how many models are in view | **D:** "One row for the tools, and the count line beside the title" (five models in view on the drawing, four at some steps of a walk). On the way: "This mock-up is broken, I can only see one line below the filters"; "I still only see a thin one line section of the screen under the filters"; "Not this" on B (the top scrolls away); on A, "Why are 2 toggles taking up the length of the screen? Vertical. Space. Is. Valuable." And on the result: "the number of rows on the deck internal screen needs to be usable, not just this mockup" | Lane MR. It passes only on the Deck's own screen (see under this table) |
| 4 | The AI models box: where the PC's models are | **C:** "The top line names both places, and the numbers stand out", with your note "The number needs to be in parenthesis". On the way: "Not this" on A (the same words, plain) with "The count should be styled differently." | Lane MP, built right after MR by the same helper. The count reads "Installed on this Deck (2) · 4.3 GB" and "On the PC (32) · 253 GB" |
| 5 | A made-up final boss | **A:** "The whole answer is covered; only the plugin's own line sits above it" | Lane MB, after lane CV |
| 6 | The white dropdown on About | **A:** "Dark, like the controls around it" | Lane LK. It overrides Steam's colour on Steam's own control, so a Steam update can undo it |
| 6 | The frame of a tall part of an answer | **Leave it as it is today.** Your comments on card A: "No idea what the difference is between the 2 options", then after the redraw "Still not seeing the difference, just leave it alone" | Nothing is built. The frame stays as it is, and the one open line on its Verify entry is answered by your words (K0, § 11) |
| 6 | An opened ending cover: the walk | **Today:** "Down stops on the underlined word" (Down goes "tap to hide", then the underlined word, then the first choice; Up goes back the same way) | The underlined word stays a stop. Lane CV builds only what the Deck shows is still not so: the last Deck run had Up skipping the word, and the fix made after it was never re-run (block M, M3) |
| 6 | The screenshot switch under the Kids lock | **A:** "Greyed and off, with one line under it" ("Parental controls keep screenshot notices off.") | Lane KL |
| 7 | bonsAI's own screenshot, offered on reopening | **B:** "The offer takes the chips' place and the ring moves onto it" (one A attaches the picture) | Lane SO. This is one written exception to your plan 108f rule that a row never changes while the ring is on it, and the only place where the plugin moves the ring by itself; the lane writes the exception into that rule's own page |

**Read again at 19:20 the same evening.** No new pick was on the page; two new comments were, and both are in the
table above, word for word.

- **Tab 6, the frame: answered.** "Just leave it alone" is taken as: keep today's frame, build nothing. The two
  looks differ by one hairline, and the difference could not be seen even four times bigger. The board now marks
  that question "Left as it is today, as you said", and counts it as answered without writing a pick for you.
- **Tab 4: two picks were still open then (both made later that evening, see below).** Your second comment says the
  same as the first: a thin one-line strip under the filters. That strip is real. It is how the AI models box looks
  on the Deck's own screen today, and the first card is drawn that way on purpose. The tab did not make that plain
  enough, and two of its three cards looked alike until a button was pressed. Drawn a third time (live since 19:21):
  - the Deck's own picture is now the first thing on the tab, with the sentence "The thin one-line strip you saw is
    real";
  - under it, the three choices side by side as plain blocks, each with its number: Today 1, A 3, B 7;
  - the card for B now rests with the ring already in the list, so it shows seven models without a press
    ("Start again" shows the box as it opens);
  - the box's top line can no longer wrap and take room from the list.

**Read a third time at 21:02.** Still no Like on tab 4, but you had been through it: two "Not this" and two new
comments, all in the table above.

- **"Why are 2 toggles taking up the length of the screen? Vertical. Space. Is. Valuable."** (on card A of the
  first call). Taken as: A does not go far enough, because the two switches still take a row of their own. Two new
  cards, live since 21:09:
  - **C:** the two switches are only as wide as their words and share one row with the folded words. Four models
    in view (three at some steps of the walk).
  - **D:** C, and the count line moves up beside the title. Five models in view (four at some steps).
  - What both cost: the words are 4 presses away (2 today, 3 with A), and the switches are smaller to hit with a
    finger. D also needs the count line to stay short, so D goes only with "Today" or "the PC's models first" in
    the second call.
- **"The count should be styled differently."** (on card A of the second call, with "Not this"). I could not tell
  which difference you meant, so there are two new looks, and a strip above the cards shows all four counts bigger:
  - **C:** A's words, with the labels quiet and the numbers bright and bold.
  - **D:** A's words as two tags; the tag of the place that answers is lit blue.
- **"Not this" on B of the first call** (the top scrolls away): recorded. Nothing is built from it.

The numbers on the cards are now counted over a walk down the first twelve models, not at one spot.

**Not checked:** the live page itself. Opening it needs an approval at the PC and nobody was there. The same file
was checked on this PC at a phone's width, with a stand-in for Steam's font; the count of models in view stayed
1, 3, 7, 4 and 5 with two wider fonts as well. Your comments on single cards show the live page does draw them.

**Read a fourth time at 21:20: both picks are in.** D for the list's room, C for the count, and two notes on the
count's card (both in the table above). **Every question on board 10 now has your answer.**

- **The two picks, put together.** I had written on D's card that it does not go with a count line that names both
  places, because that line is too long for one line beside the title. You picked both, so I looked for a way that
  costs nothing: the count sits beside the title as **two short lines**, which fit inside the title's own height.
  No row is lost and nothing is dropped. The first line uses about 300 of the 395 points there. This box is drawn at
  the top of tab 4 ("Your two picks, put together"), live since 21:22; on the drawing it shows five models, four at
  some steps of a walk. **This arrangement is my call, not a pick of yours; say so on the tab if you want it
  otherwise.**
- **"The number needs to be in parenthesis."** Built as "Installed on this Deck (2) · 4.3 GB" and "On the PC (32) ·
  253 GB": the count in brackets, the size after it, both bright and bold, the labels quiet. With the AI on the Deck
  the line reads "Installed (2) · 4.3 GB" (my reading: brackets in both cases). The other reading, the size inside
  the brackets too, is shown small on the tab and is not built unless you say so.
- **"The number of rows on the deck internal screen needs to be usable, not just this mockup."** Taken as a rule for
  the build, not for the drawing. Lane MR passes only when pictures from the Deck's own screen show **at least four
  models at every step of a ten-row walk, and five with the list at its top**, with the AI on the Deck and with the
  AI on a PC, at each text size the box answers to. If the Deck shows fewer, the fix is not done: it goes back for
  another round, and if two rounds miss, the measured number comes to you with a new drawing. The bar of four and
  five came from the drawing; **you confirmed it the same evening ("Yes, that bar"),** so it is now your rule.

## 5. What a player notices after this plan

- **A runaway answer stops.** A small model that repeats one line no longer writes for five minutes.
- **The low-memory warning is right more often,** and it also sees the kind of memory that crashed Steam on
  10 December (graphics memory), so it can warn before that happens.
- **An answer that the AI really wrote is shown,** not "No response text." (if the cause is found).
- **Under Auto, an old checklist never shows up under the wrong answer.**
- **The D-pad is more even:** Down works while an answer is still being written; a covered ending is walked the
  same way down and up.
- **An empty chat made while a game runs** is no longer named after the game and no longer left on disk.
- **From your picks:** whatever you choose on board 10, and nothing else.

## 6. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | Opus 5.5, extra-high | Writes the task texts and the Deck checks, reads every change, lands, reads every Deck failure, keeps the run log. Never writes code; never edits the roadmap or testing files by hand |
| Fix helpers | Sonnet 5.5, high | Every fix with a known cause that is not D-pad, layout or a spoiler cover; every knowledge-base lane; the find-out jobs |
| D-pad, layout and spoiler-cover fixes | Opus 5.5, medium | Lanes FD, SD, WF, DB, MB, SO, MR, and CM and QA if they turn out to need a fix. Only with a Deck measurement in the task text |
| The two bumped fixes | **Opus 5.5, high; Fable max reads the design and the fix** | Lane GM (the graphics-memory guard) and lane CV (the ending cover's walk) |
| The bookkeeper, the Deck drivers, the step-list writer | Sonnet 5.5, medium | As their own files say: they follow written steps. Never a smaller model on the Deck |
| Security and licence reviewers | Sonnet 5.5, high (model passed by hand) | Read every memory-reading, download, build and install change before it lands or is used |
| **The auditor** | **Fable 5.2, high** | Reads every helper's change before it lands; reads each Deck block's results against the evidence; reads each check that goes on the tests-only list; § 8 |
| **The second opinion** | **Fable 5.2, max** | The hard and the recurring, and anything about to be parked; § 8 |

**Bumped above your default, and why.**

- **Lane GM, the graphics-memory crash (four stars): Opus high, Fable max reads.** It is the only open bug that
  takes Steam and the game down. The fix rests on numbers nobody has yet (how much graphics memory each model
  really takes beside a game), and a wrong margin either lets the crash through or blocks answers that would have
  fitted. The second opinion reads the measurement and the design before a line is written, and the fix before it
  lands.
- **Lane CV, the opened ending cover's walk: Opus high, Fable max reads.** It has come back three times (plan 109
  lanes G5, G5b and G5c), and its last Deck run failed. The standing rule is that a fix that failed on the Deck
  twice moves up a tier with the measurement in hand.
- **Lane DR, the Developer tab's settle: not built** unless you say so (§ 16, call 3). If you do, it is Opus high
  with Fable max reading, as in plan 109.
- **Everything D-pad or layout is Opus medium,** not Sonnet: the record says these fail at every tier until someone
  measures on the Deck, so each waits for its measurement.
- **Nothing else is bumped.** "No response text." starts as a find-out job on Sonnet high; if one round finds no
  cause, the second opinion takes it (§ 8, S4) before anything is built.

**Every helper start names its model and effort by hand** (the reviewers' and the second-opinion helper's files take
the session's model if nothing is passed). At most ten helpers at once, starts two minutes apart. **The usage lines
are yours (answer 4):** no new helper past 75 percent of the five-hour window or 90 percent of the week; the
counters are read before every batch and written in the run log; a ready helper is never held back for any other
reason. When planning ended (2026-12-14, 17:05): the week 37 percent, Fable's own week 38 percent; **the week resets
on Wednesday 16 December at 08:00.** Fable's own counter is watched apart: the session tells you at 60 percent and
asks at 80 whether Opus should take over the auditing.

## 7. The fix lanes

Facts, files and pass sentences for each are in the three briefs files. Each brief is re-checked against the code
at the tip the session starts from.

**Wave 1, at go.** Bookkeeper first (K0, § 11), then:

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| AS | Under Auto, an older Strategy checklist is never drawn under another answer | Sonnet high | nothing |
| RN | The room bar gets its numbers as numbers, not by reading the warning's sentence (nothing to see; it stops a later wording change from breaking the bar) | Sonnet high | nothing. Lands before any lane that rewords the warning |
| LP | A looping answer is stopped; a long real answer is not | Sonnet high | nothing. Shares a file with NR: one lands, then the other |
| MG | The low-memory guess: each model's real size is remembered across restarts, and the first guess uses measured sizes | Sonnet high | block M's numbers for the first guess. Lands before GM |
| EC | An empty chat made with + while a game runs is not named after the game and is removed when you leave it | Sonnet high | nothing (call 2) |
| KV | Why one typo wording ("vortigant") finds no note while the other does; a fix if the cause is small | Sonnet high | this PC's AI, one measurement at a time |
| KF2 | A narrower follow-up rule after "I have no notes", so "what about weapons?" keeps its good note; lands switched off | Opus medium | call 11. Turned on only on your yes |

**Wave 2, each after its Deck measurement** (block M, § 9).

| Lane | What a person gets | Model | Waits for |
|---|---|---|---|
| GM | The low-memory warning also counts graphics memory, so it can stand in front of the load that crashed Steam | **Opus high; Fable max reads** | block M's numbers, second opinion S2, MG landed, the security reviewer |
| FD | The first Down from the question box works while an answer is still being written | Opus medium | its measurement with a slow answer |
| CV | An opened ending cover: Down from the question box lands on "tap to hide"; Down and Up are mirror images | **Opus high; Fable max reads** | the re-run of the last fix on an answer with an underlined word, and your pick on tab 6 |
| NR | "No response text." no longer hides an answer the AI wrote | Sonnet high, as a find-out job first | the Deck's log for a remade case (block M) |
| CM | The chats menu's Down from New chat | Opus medium, only if the Deck shows a real fault | its recorded walk (call 5) |
| QA | Quick Access closing when one of bonsAI's boxes opens | Opus medium, only if the Deck shows it is bonsAI's doing | its measurement with a second plugin, and second opinion S5 (call 6) |

**Wave 3, started by your picks on board 10** (§ 4): lanes SD, WF, DB, MP, MB, LK, KL, SO and MR (no lane TF: the
frame stays as it is, § 4). Each starts at go if its pick is in, after the lane it shares a file with. Lane SO (tab
7; its facts are item 14 of the second briefs file) is D-pad work on Opus medium; it shares a file only with lane
QA, and only if QA turns out to need a fix. Lane MR (tab 4's first call, more models in view in the AI models box;
item 15 of the same file) is layout work on Opus medium with block M's count in its task text; it shares the box's
file with lane MP, so MR lands first and MP is cut from the new tip. Your picks (D, then C with the number in
brackets) meet in the same title line, so one helper builds both back to back, one commit per bug: first the room,
then the count; the box they add up to is drawn at the top of tab 4. Two notes from the drawings: the screen finds
the warning by its exact first sentence, so lane WF (a shorter sentence) lands only after RN and changes that test
with it; and lane MP no longer moves the PC's models (you picked C, not B), so the D-pad order of the list stays as
it is; MP is still Opus medium because it shares the title line with MR.

**Landing** is one at a time through one queue with `scripts/land_lane.sh`, back end before screen, the full checks
once per landing, **and only after the auditor has read the change** (§ 8). Because another chat's four uncommitted
files keep the shared folder from being clean, landings run in a landing copy and are fast-forwarded into the
shared folder, as plan 110 did. Lanes that share a file never land back to back without the second being cut from
the new tip: RN, then MG, then GM, then WF (all four touch the warning's numbers and words); LP then NR; AS, SD
and CV (the answer's files); MB after CV.

## 8. The auditor (Fable high) and the second opinion (Fable max)

**The auditor reads, and the session does not land without it:**

- **A0, before go:** the three briefs files, once, against the code at the starting tip and against your answers
  and picks. Plan 110 will have added commits since the briefs were written.
- **A1, every change before it lands.** One question each time: does a test fail without the fix, at the level the
  Deck check looks at, and does the change do only what its brief says? The answer is "land", "land after these
  changes" or "send back". D-pad, layout, memory, security and spoiler changes are read one at a time.
- **A2, after every Deck block:** each pass on a come-back item and each "unclear", against the evidence file's own
  words. A driver's pass that the evidence does not carry is written "unclear".
- **A3, every check that goes on your tests-only list** (answer 5): the tests and the code of that entry, read
  fresh, with one line for you: "the tests carry it" or "they do not, because…". The entry stays open either way.
- **A4, before the wipe and before the memory tests beside a game:** the backup, put-back and stop steps.
- **A5, each bookkeeper sweep:** a sample of its status changes against the evidence.
- **A6, before the report.**

**The second opinion, six bounded questions, each logged in § 17:**

- **S1, new setups for what has never been produced** (the eight main-roadmap candidates and the five
  knowledge-base ones, listed in the owed-checks and knowledge-base files): for each, is there a fair way to make
  the case on the Deck, and what would its result prove? What still cannot be made goes on your list.
- **S2, the memory guard** (lanes MG and GM) after block M's numbers: which counter to read, what margin to keep,
  a table or a formula, and what the guard must do when it cannot read the counter.
- **S3, lane CV** before it lands.
- **S4, "No response text."** if one find-out round finds no cause.
- **S5, Quick Access closing under a box:** what the Deck's reading with a second plugin proves, and whether there
  is a safe way to put the ring back.
- **S6, on demand:** any fix that fails its Deck check twice, any check that could not run twice in this session,
  and **anything the session is about to park, leave or call "cannot be fixed"**, with the measurement. Nothing
  hard is dropped without this read.

## 9. The Deck, in blocks

**The Deck does not wait for the helpers.** Blocks M and 1A start at go. One driver at a time, a fresh one per
block with the last one's handover note; a block is at most 4 heavy checks or 12 light ones, and the session splits
a block across two drivers when the rig's replies are large. Every check says what must be true before it starts,
the exact presses, and what counts as a pass in numbers. A check that depends on what the AI writes gets two
differently worded tries. Evidence goes to the workshop repo, one file per check, a picture for every look, and
every file says which screen was live. The exact steps for the owed checks are in
[assets/111-owed-checks.md](assets/111-owed-checks.md), sections 3 and 9.

**Block 0, setup.** No other chat is driving or landing (the Deck's lease is free; plan 110's chat has ended). The
password-free permission still works (a SteamOS update removes it; if it is gone, you are asked to run setup-dev).
The keep-awake hold taken and read back. Which screen is live. Battery and charger. Settings, chats and notes
backed up to `Documents/bonsAI-private-backups/` on this PC, never into a repo. Build equals the tip. Ollama's
version, installed models, the library's version and the open chat written in the handover note. A test chat made
and named; every later block's step list names its own test chat. Kids lock off.

**Block M, the measurements the fixes are waiting for.**

| # | What is read | For |
|---|---|---|
| M1 | The chats menu: one Down from New chat, ten times, on a new-chat spot and on a saved chat, the ringed label written down after each press | CM, call 5 |
| M2 | A slow Expert answer: the first Down from the question box while it is still being written, ten tries | FD |
| M3 | An opened ending cover on an answer with an underlined word: Down from the question box, then Up from the first button (the last fix was never re-run on such an answer) | CV |
| M4 | The help strip's size watcher: one pull on Settings while a bar comes and goes | call 7 |
| M5 | The AI models box on the Deck's own screen: how many model rows are in view as it opens, with the AI on the Deck and with the AI on this PC (one each on 1 and 2 December). Then, with the AI on this PC, scrolled to its end: is the "On the PC" group there, with the PC's models | tab 4, lanes MR and MP |
| M6 | A second small plugin installed: does Quick Access also close when its box opens, and where is the ring after | QA, S5 |
| M7 | The small model `qwen2.5:1.5b` pulled again: Strategy questions until "No response text." shows, then the Deck's log for that answer | NR |
| M8 | **Last in the block, the risky one.** No game: each test model loaded, ordinary memory and graphics memory read before and after. Then beside a light game, with a stop set first: the load is ended if graphics memory passes the stop line. Steam may be restarted if its pages hang | MG, GM, S2 |

**Blocks 1A to 4, owed checks that need no new fix** (own screen; from the owed-checks file).

| Block | What | Size |
|---|---|---|
| 1A | No game: the chats and the AI (a true double press on +, the notes switch and Keep at the press, Stop on a stalled answer, the stopped-answer repeat, "Sum up again" on an old chat) | 6 light |
| 1B | No game: the warning shown with the memory test file ("Asking…", the button's place, two character colours, Large text), the Developer tab's page turns, the look check on every tab | 7 light |
| 2 | Downloads: the slow library route gives a bar that lasts two minutes, so the Main-bar Cancel rows can run; the voice Reinstall's size line; Cancel in the steps before a model download | 2 heavy, 4 light |
| 3 | A light game running: the memory bar's "Freeing memory…", the free-play sweep and look check with a game. (The picture offered late after bonsAI's own screenshot is now a bug of its own, lane SO; its check runs in block D after the fix) | 1 heavy, 1 light |
| 4 | The AI on this PC: Search for "models", and a game start with the AI on a PC | 2 heavy |

**Block D, after each batch of landings:** one deploy, never under a running game, then one check per fix (its pass
sentence), the free-play sweep on Main with and without a game, and the look check on each tab a fix touched. A
failure goes back to its helper with the measurement; a second failure goes to S6. **Block K** is the
knowledge-base half: the session's test library on the Deck for the typo question, then your published library put
back and its version setting checked (a put-back has two halves). **Block R, the README clips,** near the end: the
recorder's full-quality setting, the AI on this PC, new wording for every take, clips to your checks page.

**Block W, the wipe, near the end.** The steps are read by the auditor before the first press. Backup checked by
size, fingerprint and listing, with a dry run of the put-back. Then: the downloads-on box "Also install the
starter models?" fits the screen and names every site (no driver has ever seen this form); the first-time setup
with the second language; pictures of "Plugin data cleared" at 1, 2 and 4 seconds after the wipe (the words passed
on 14 December by a watcher; only the pictures are owed, or your word that the watcher is enough); your settings,
chats, notes and library put back and compared with block 0's notes. The screenshot notice staying off after a wipe
passed on 14 December and is not run again.

**Block H, last of the unattended blocks: "Ask anyway" beside God of War.** It has only ever been pressed once on
this build's kind of warning, and it can freeze the Deck, so it runs after everything else is put back. If the
Deck stops answering and a Steam restart does not bring it back, the session stops all Deck work and tells you.

**The end.** A smoke test on the final build. Test chats, test chips, test models and the second plugin removed,
the game closed, the AI unloaded, Internet downloads as you had it, the holds released, then the night command.

**Block O, when you are back and plug the outside screen in:** the ten outside-screen pieces (the free-play sweep
and the look check for plans 108a, 108c, 108f and 110, the memory bar, and QA-LOOK-01's outside half).

## 10. This PC

It holds the helpers' copies of the repo, the landing copy, the knowledge-base measurements on its own AI (one at a
time, behind the lock folder `.scratch/ollama-lock`), and the AI for block 4 and the README clips. The stand-in
block does not run: Steam on this PC still does not hear the pretend controller's Guide button. Nothing here waits
on it.

## 11. Paperwork, new bugs, and the report

**Both roadmaps are brought up to date after every batch of landings and every Deck block,** by the bookkeeper from
result lists the session copies out of the evidence files; the session spot-checks each of its commits and the
auditor samples them. Everything is committed on this PC; nothing is pushed until the end.

**K0, the bookkeeper's first sweep, before any lane:**
- Decision D148: § 3 word for word, the picks on board 10 with your comments word for word, and § 16 as answered.
- Nothing to do for "Plugin data cleared": plan 110's last sweep already moved it from Bugs to Verify.
- The new bug plan 110 filed on 14 December (the picture offered late after bonsAI's own screenshot) gets its
  pick from board 10, tab 7, written into its entry.
- A new Bugs entry, found on board 10 on 14 December: on the Deck's own screen the AI models box shows one model
  row at a time under its filters (about seven on an outside screen). Evidence: the Deck's own pictures of
  1 and 2 December named in the second briefs file, item 15. Your pick on tab 4 is D (§ 4), written into the entry.
- The frame of a tall part of an answer (the one open line on the Verify entry "the ring's outline runs past the
  bottom bar", row P109-RO1-RING-OUTLINE-01): your words of 14 December, "Still not seeing the difference, just
  leave it alone", are written onto the entry as the answer to that line. The frame stays as it is; nothing was
  changed. The entry moves to Done only if nothing else on it is still owed.
- The seven paperwork closes in the owed-checks file (group A), each with its evidence named.
- The twelve stale lines listed there, each made true (for example: two Verify entries still point at bugs that
  were fixed and passed on 2 December; three say the job-card row is owed, though it passed on 1 December).
- A testing row for every lane and every new check in § 9, under `P111-`.
- Whatever § 16 closes by your word or by its default.

**A new bug found on the way** is written into the roadmap and the report the same hour and gets a real try in this
session: one helper round of about an hour, audited like any other, and a second round with the second opinion's
read if the first misses. **A new owed check** is run in the next Deck block if the rig can reach it.

**The run log (§ 17)** gets a few lines after every landing and every Deck block and is committed, so you can see
where things stand when you check in.

**At the end:** `python scripts/verify.py --quick` passes, then one push of everything if the push switch is open
(§ 14). The report (§ 18) leads with what needs you, then what was fixed and seen working, what landed with its
check still owed, what failed or stayed unclear and why, what was found, **the tests-only list for your yes or
no** (one line each, with the auditor's read), and what is left. With it, as AGENTS.md asks: the summary of the
code work (files changed, the technical explanation, what popped up, what would have made it easier) and a plain
guide to how the plan landed in the code. The checks page gets a "Plan 111" round, each check with its pictures.

## 12. What stays yours whatever happens

The list with minutes is in [assets/111-owed-checks.md](assets/111-owed-checks.md), section 9, part 3 (about 3 hours
15 minutes in all, shortest first). In short: a child or PIN-locked account (the Kids lock checks); a finger on the
screen and Steam's own keyboard; your eye on the films and pictures on the checks page; an evening's feel of Auto,
the memory bar and keep-alive; Doom 64: Retribution played once; plugging the outside screen in for block O; your
picks on board 10; and the yes-or-no list at the end.

## 13. Keeping both machines awake, and what the session never does

- **This PC:** at go, `python scripts/keep_awake.py --hours 14` in the background, started again before it runs
  out, and the desktop app's own keep-awake asked for. The PC stays plugged in.
- **The Deck:** the rig's keep-awake hold, taken at the start of every block and read back; released at the end.
  **A held Deck is not left idle:** blocks run back to back, and in any gap the session sends one harmless press
  every five minutes, because a held Deck left alone once got Steam's suspend message stuck over Home. The battery
  is read at every block start; under 20 percent, Deck work stops and the session says so.
- **The usage windows (answer 4):** at 75 percent no new helper starts; running ones finish. Before the pause the
  session leaves a background timer set for the reset, and a wake-up check every twenty minutes, so it carries on
  by itself. It does not wait for you.
- **No other chat lands or drives at the same time.** Before block 0 the session checks that nobody holds the Deck,
  that plan 110's chat has ended, and that the refactor chat is only planning.
- **Never:** push before the end, merge to main, switch branches in the shared folder, stage everything, touch the
  other chat's four uncommitted files, type a PIN, a password or a real key, press anything on the Deck outside a
  written check, ask a test question in one of your chats, print the settings file's values, publish a library,
  reload the plugin under a running game, hold a ready helper back for any reason but the two usage lines, delete
  anything of yours that is not in a backup made that hour, leave a network rule, a test model or the second
  plugin on the Deck, raise a file's size limit, close anything on its tests alone, call a bug fixed that was not
  seen fixed.

## 14. Before you say go

1. **Plan 110's chat has ended.** True since the evening of 14 December: its report is committed and nobody holds
   the Deck. The session still checks this itself and reads the roadmap again from the tip it starts on.
2. **Your picks on board 10** (§ 4). Without a pick, that entry stays open and nothing is built for it.
3. **§ 16:** write back only where you disagree with what holds if you say nothing.
4. **On the Deck:** the official charger in, the outside screen unplugged, and in Steam's settings the Deck's own
   auto-sleep off while it is plugged in. Make sure Steam is not running a game on another computer.
5. **On this PC:** plugged in; Windows updates paused for the night; phone notifications on in the Claude app.
6. **The refactor chat stays on planning** until this session's report is written.
7. **The push at the end** opens only from your side: start the app with the push switch on
   (`BONSAI_ALLOW_PUSH=1`), or run the one command the session gives you when it is done.
8. **Open a new chat in the bonsAI folder, pick Opus 5.5 at extra-high effort, and say "Run plan 111".** Best at
   the start of a fresh usage window.
9. **When you are back:** plug the outside screen in and tell the chat, for block O.

## 15. Found while planning, for your attention

- **Plan 110 ended while this plan was being finished, and its last Deck block changed three entries.** "Plugin
  data cleared" left Bugs for Verify (its words passed on the Deck; only pictures are owed). The screenshot
  notice's check after a wipe passed. And **one new bug was filed:** after bonsAI's own "Close menu & take
  screenshot", the picture is not offered on reopening until the first D-pad press. It needs your pick, so it was
  drawn the same evening as tab 7 of board 10. The Bugs count is still 22: one out, one in.
- **A bug found by your own comment on the board.** You wrote that tab 4's drawing was broken because only one
  line showed under the filters. The drawing was true: on the Deck's own screen the real AI models box shows one
  model at a time, and has done since at least 1 December (two of the Deck's own pictures show it). Nobody had
  filed it. It is now a bug of its own, drawn on tab 4, and gets lane MR from your pick.
- **About half the "bugs" are questions.** Of the 23, eight are design calls now on board 10 and about six more
  wait on a yes-or-no in § 16, not on a fix.
- **One bug may be a wrong expectation.** In the chats menu the code sends Down from New chat to "Sum up this
  chat", with Rename to the right of New chat. The Deck records the walk first (call 5).
- **The low-memory guess is already half right.** After a model has loaded once, the plugin uses its real size, but
  only until the plugin restarts. And the per-model table plan 110 left for this is not connected to anything.
- **The graphics-memory crash cannot be proven fixed without risking the crash.** The session measures up to a stop
  line and proves the warning shows; it does not push a load through to see Steam fall over.
- **The Kids lock fix can only be seen with a child account,** so its check will be yours.
- **Twelve roadmap lines are out of date;** the first sweep corrects them. Nothing was closed that should not be.
- **A newer knowledge library than the published one exists and is not published** (two test builds). Players get
  about 40 more notes and about 18 corrected claims only when you publish; that waits on your two reads of ten.
- **Usage:** the refactor planning chat draws on the same week. Fable's own week is at 38 percent before this
  session starts, and this session uses Fable for every audit.
- **`main.py` is 8 lines from its size limit.** The session hands out those lines at go; new code goes in new files.
- **Not touched by this plan:** the Features list, the stand-in PC, and anything in plan 112.

## 16. Calls in words: what holds if you say nothing

None of these changes what you see in a way a drawing would help. Write back only where you disagree.

| # | The question | Holds if you say nothing |
|---|---|---|
| 1 | Under Auto, an older Strategy checklist after a Speed answer | It stays hidden, as designed, and is never drawn under another answer |
| 2 | An empty chat made with + while a game runs | Treated like any other empty chat: not named after the game, removed when you leave it |
| 3 | The Developer tab's 8-point settle after some page turns | Parked, as the second opinion advised in plan 109. First the session films one page turn with Reduce Motion on, for your checks page |
| 4 | "Five small things from the wipe block": Steam's 40-second spinner after a wipe, and Ollama's "about 1.5 GB" | Accepted as they are; the entry closes (its other three parts are built and passed) |
| 5 | The chats menu, if the Deck shows Down from New chat lands on "Sum up this chat", as the code says | The entry closes as a wrong expectation, with the recorded walk as evidence |
| 6 | Quick Access closing under a box, if the Deck shows Steam does the same for another plugin's box | Moved to the Accepted list (your answer of 1 December) |
| 7 | The late size watchers, if the fourth is measured and is not late | The entry closes (your answer of 1 December) |
| 8 | What the low-memory warning says when graphics memory is the short one | The same warning and the same room bar; its numbers come from whichever memory is tighter. Any new words are drawn and asked first |
| 9 | What you see when a looping answer is stopped | The answer ends sooner, with the repeated lines trimmed to one or two. No new words on screen |
| 10 | New words in place of "No response text." | None until the cause is known; then you are shown them first |
| 11 | Knowledge base: the follow-up switch after "I have no notes" | Stays off. The narrower version is built and measured, and you are asked only if it keeps "what about weapons?" its note and still holds loose notes back |
| 12 | Knowledge base: "gunner or scout" still gets "No close match" | Stays open. Give the four class names in your own words to fix it, or say "accept it" to move it to the Accepted list |
| 13 | Publishing a new knowledge library | Not published. The session uses a test library on the Deck and puts yours back |
| 14 | The README clips | Refilmed near the end at full quality; the old ones are replaced only on your yes |
| 15 | The bookkeeper and the Deck drivers | Stay on Sonnet at medium, as their own files say; every fix helper is Sonnet at high or above |
| 16 | The PC address the browser still keeps from the 1 December test | Left as it is |
| 17 | Three calls plan 109 asked in words: community copies of models matched by the start of their name; a cancelled voice Reinstall leaves no engine until Install is pressed; the download card's "and 3 more" | Each kept as it is |

---

## 17. Run log

**14 December, 22:25, go.** Opus 5.5 runs the session. The week stood at 44 percent, Fable's own week at 51, the
five-hour window at 2. The Deck was free, its build equal to the tip, its password-free permission working. The picks
on board 10 were read again and match § 4. The full checks passed on the starting tip. Landings go through a landing
copy, because another chat's four uncommitted files are still in the shared folder; that copy is also what the Deck
gets, so those files never reach it.

**The auditor's first read (A0): corrections to eight briefs, and one brief missing.** The corrections went into the
task texts. The main ones: the room-bar lane stays out of the memory guard's files; the memory guess is split (saved
sizes now, measured numbers after block M); the long list is five rows, not ten; the download bar's shorter stay is
for a cancel only; the dropdown and the bar's jump wait for a Deck reading. The missing brief (the made-up final boss)
is now item 16 of the second briefs file.

**Deck block 0 (22:33 to 22:37).** Settings, chats and notes are backed up on this PC, size and fingerprint checked.
The Deck already held ten chats, the plugin's limit, one of them empty (left by a test on 2 December). The empty one
was deleted to make room for a test chat; it is in the backup.

**Deck block M, first readings.** Chats menu: Down from New chat landed on "Sum up this chat" 20 times of 20, on a
new chat and on a saved one; the bug is a wrong expectation and closes by call 5. The white dropdown on About is
Steam's own look for the ringed button (measured); the lane for your "dark" pick has the exact colours. Down from the
question into an opened ending cover lands on the answer, not on "tap to hide" (the bug is real); neither test answer
held an underlined word, so that half is still unproven.

**A new bug, found by the auditor while reading (22:50):** press Ask in a new chat and switch chats within a split
second, and the question can be lost with its chat. A helper is proving and fixing it.

**Landed, 14 December, 22:40 to 23:15** (tip `43f46d8c6`; each read by the auditor first): AS (an old step list is
never drawn under a Speed or Expert answer), MG's first half (the sizes the memory guard has learned survive a plugin
restart), KL (the screenshot switch under the Kids lock, your card), SD (the newest five questions, then "Show all").
Independent fixes now land in groups with one shared run of every check, because one run takes about 20 minutes while
helpers work; each fix stays its own commit.

**Deck block M, the rest of the light readings (22:40 to 23:04).** While an answer is still being written, the first
Down from the question box reached Stop 10 times of 10: plan 110 had already fixed that bug, so lane FD is not needed.
The AI models box: one whole model row with the AI on the Deck, none with the AI on this PC (the ringed row is cut by
2 to 3 points), with a point-by-point list of what takes the height; lane MR builds from it. The download bar comes
five frames (181 ms) after Main is drawn, in the very frame the old tab's card leaves; lane DB builds from it. The
help strip is drawn only on the Ollama tab, so its reading needs another setup (block 2).

**What the checks before landing caught.** The runaway-answer fix was built from a description, because the real
answer was not in the evidence folder; the session found it in an old scratch folder, and the first version would have
let the real one through (a numbered list counting 10 to 66 with the same sentence). Corrected, with the real text as
its test. The memory bar's numbers were lost when the game closes, which is what the warning tells people to do.
Corrected. The "your own screenshot" offer could have moved the highlight into a hidden panel. Corrected.

**The five-hour line.** 74 percent at 23:11. No new helper until the window resets at 03:10; a timer wakes the session.

**14 December, 23:20: your new usage line.** No new helper past 65 percent of the five-hour window, for every session
(D149), with your two exceptions. The window was full by 23:40; the session woke itself at the 03:10 reset.

**Landed by 15 December, 03:40** (each read by the auditor first): RN (the memory bar keeps its numbers), LP (a runaway
answer stops), LK (the dark dropdown), EC (an empty chat made during a game), AQ (new: a question can no longer vanish
when you switch chats right after Ask), SO (your own screenshot offered at once), KV (a misspelled creature name finds
its note), CV (the opened ending cover; the second opinion read it), DB (the download bar there at once, gone 2 seconds
after a cancel), XT (new: no false "Local Ollama setup complete"), KF2 (the follow-up rule, switched off), MR and MP
(the AI models box, your two picks).

**The Deck.** Block M2: another plugin's box (TabMaster) closes Quick Access just as ours do, so that bug is Steam's and
moves to the accepted list, as you said it should. "No response text." did not come in eight tries. Block M3, the
memory test: nothing crashed. The smallest model tested (1.3 GB on disk) filled graphics memory to the stop line even
without a game; that is the one that took Steam down on 10 December. Your everyday model needs about 3.4 GB; the plugin
guesses 5.9, so today it can warn when it need not. The second opinion is turning these numbers into the new rule.

**Found by the helpers, and being fixed:** "No response text." can come from a broken hidden mark that throws the whole
answer away (NR); on a short follow-up, words behind a spoiler cover went back to the AI (SF, fixed, landing).

**Landed by 15 December, 04:55** (each read by the auditor first): MB (the plugin's "No close match" line stands above a
covered ending answer), SF (new: on a short follow-up, words behind a cover no longer go back to the AI), WF (your one
short warning sentence), NR (an answer keeps its sentences when the AI writes its hidden mark wrongly).

**The Deck, 15 December, 03:56 to 07:40.** The AI models box shows five models at the top and at least four on the way
down, on the Deck's own screen; at the very end of the list, where two closing lines show, it is three. The count names
both places. The memory bar keeps its numbers after a reload; the question, the warning and "Ask anyway" fit together at
Normal and Large text; a long Expert answer comes whole; a question survives a quick chat switch; a model's real size is
remembered after a restart. A real answer of your everyday model took at most 3.7 GB of graphics memory beside a game, so
the guard's new number for it (4.1 GB) stands. Two cases the AI would not write by itself (an old checklist, a very long
answer with underlined words) are now made another way.

**Board 11 (15 December, 07:25):** eight small calls, <https://claude.ai/artifact/KUFjZiq3WLEQbeFepLFGrK>.
Drawing it turned up two more faults (with the AI on a PC, the lines under the last model never come into view; on a
Deck without a model the one suggestion is a model the list itself dims). Both are being fixed, with four cut-off rings
in the same box.

**The usage line.** The last-hour exception was used from 07:11 (69 percent): nine helpers took the window to 98 percent by
08:03. Nothing was cut off. The window reset at 08:10 and the next group started at 08:11.

**Landed by 15 December, 09:37** (each read by the auditor first): TK (whole rings in the AI models box, Up from the words),
GM (the low-memory check knows what each AI model really needs and watches graphics memory; two reviewers), TL (with the AI
on a PC the last lines show; no greyed-out suggestion; no model counted twice), SM and SP (Stop keeps every sentence the AI
wrote, also in a long answer's later parts; two rare leaks of covered words closed on the way), XF (Down no longer swings in
a very long answer when the page has lost focus; tests only), LD (a library download right after a cancel), and your picks
on board 11: DW (tab 5), NW (tabs 6 and 7), PK (tab 8). BX (tabs 1 to 4) is built and waits for its reading.

**Your picks on board 11 (08:46 to 08:54, D150):** B, A, B, (A with "Less semi colons"), A, A and B, A, A.

**The Deck, 15 December, 08:11 to 09:27.** Passed: "Freeing memory..." at the press; Search to the AI models button; the
Developer tab's page turns; the look of six tabs; no old checklist under a newer answer; the notes line after a cover that
opens itself; a game known by name only; Cancel on the download bar from every stop; a Cancel that cannot stop says so after
ten seconds; the rings; the memory check with and without a game. Found there: a library download right after a cancel
failed at once (fixed, its Deck check is owed). Build on the Deck now: the tip of 09:37.

**Usage.** The second window went from 0 to 84 percent between 08:11 and 09:34. Fable passed 80 percent of its week; you were
asked whether Opus should read until Wednesday 08:00. The week stands at 81 percent; the session stops at 90 and finishes
the remaining Deck blocks after the reset.

**15 December, 11:20 to 14:45.** Your word on the reader: "Just use fable now". Landed: BX (board 11, tabs 1 to 4), LT (two
flaws at Large text), GP (a stopped answer gets the safety warning a finished one gets), SK (no stray mark at the end of a
half answer). Your word at 12:38: "go ahead and get started now to check the picks, it's ok if we hit the 5 hour limit".

**The Deck, 12:38 to 14:45, nine runs.** All your picks that can be made on the Deck passed (tabs 2, 3, 4, 5, 7, 8; tab 1
waits for the wipe, tab 6 cannot be made on purpose). Also passed: the opened ending cover, walked the same way both ways
(it had come back three times); the own-screenshot offer; the empty chat during a game; a library download right after a
cancel, twice of two; Stop on a frozen answer; the double press on "Ask anyway"; the voice reinstall; a game start with the
AI on this PC; the misspelled creature with the newer library, your own library put back byte for byte.
**Failed:** with the AI on a PC, Search for "models" goes to the right button but the page does not scroll to it (new bug).
**Left for after the week's reset (Wednesday 08:00):** that bug, a drawing for the rating buttons under a half answer, the
README clips, the wipe, "Ask anyway" beside God of War, the reading of the tests-only list, and the report.

**15 December, 14:45 to 15:09.** Two more helpers before the pause. Landed: SJ (a jump from Search always scrolls to its
target, and the PC address box has a name). Drawn: board 11 tab 9, the rating buttons under a half answer. Then a pause, with
the week at 89 percent.

**Your two words in the evening.** 17:27: "A is good. Yes change the semi colons". 18:12: "Continue now", which lifted the
90 percent line for that evening. The wipe and the God of War check still waited for the morning: a stop in the middle of a
wipe would have left the Deck without your data.

**15 December, 18:14 to 19:50.** Landed: RL (no rating buttons under half an answer, and 60 sentences with full stops), ST (the
stopped line is still there after you reopen a chat, a Search jump ends on its button, and an "are you sure" box ignores its
acting button for the first half second and while A is held). The confirm box was the auditor's find while reading another
fix. **The Deck, eight runs:** the "Down goes round in a circle" check is complete with no circle in six rounds. Nine README
clips filmed. Not made: the cover clip and the Reduce Motion film. The backup for the wipe was made and tried on this PC.

**The auditor's two wider readings that evening.** The list of checks nobody can make: 13 to close, 3 to keep open. A sample of
12 of the bookkeeper's entries: 6 said more than the evidence, and were corrected the next morning.

**16 December, 08:03 to 08:37, the wipe.** A fresh backup, compared on both machines. Then "Clear all data" twice, the whole
first-time setup by hand with nothing on the Deck (runtime, engine, AI model, library, voice), an unreadable chat file, and
everything put back. Eight chats, the notes, 46 settings, the library, the voice files, 12 browser values, the AI's key files
and both models were compared piece by piece, and all are equal. Found: no log is written after a wipe until the next start.

**16 December, 08:37 to 08:47, "Ask anyway" beside God of War.** Answered in 63.6 seconds, no freeze, 1,831 MB of memory left at
the lowest point. On 20 November there was no answer after 180 seconds.

**16 December, 08:48 to 09:05.** This plan's copies were deleted from the Deck (the final backup stays on this PC). The last walk
through the plugin passed and found two faults: the dock stays 56 points too high after the download bar leaves (lane DK),
and Up gets stuck at the top of an answer 6,250 points tall (lane UP).

**16 December, 09:05 to 10:05.** Four small fixes landed: DK (the line at the bottom comes back down after a download), LG (the
log goes on after a wipe, and a voice download gets the library download's cure), UP (Up gets out of a very long answer). The
second reader asked for changes in two of the three and both were made. **The Deck, two runs on the last two builds:** the
bottom line is back one frame after the download bar leaves, four ways of four. The very long answer is walked up in 43
presses with the chat's name reached, also after a tab turn. Then the saved walks on the final build: nothing hidden on the six
tabs, and the settings, the lock and the PC's quick check all in order. Two walks saved in November stop at the same places
but with the page scrolled differently, so they need saving again.

**16 December, 10:05 to 12:40, what the auditor's last reading changed.** It read the report against the evidence and found the
God of War answer was about memory and not about the game: the AI had been handed the plugin's own warning as an earlier answer.
Lane HW fixed that. While its change was read before landing, an endless loop was found in it and cured. Its Deck check showed a
needless "summing up" step of six seconds, made by the same fix, and lane SZ removed it. The auditor also went through all 66
waiting entries of both lists. About ten could be made by the rig alone, so three more short Deck runs did them. Ten entries
closed. At 65 percent of the usage window no new helper started between 11:00 and 12:00.
**The end state, read at 12:20:** build of `98216dfa9` on the Deck, eight chats, settings, notes, library and voice files equal to
the morning's backup, two AI models, no game, nothing of this plan left on the Deck, the stay-awake hold let go.

## 18. Report

Written 16 December 2026. The session ran from 14 December, 22:25, to 16 December, about 12:40, with one night's pause.

### 18.1 What needs you

1. **The push.** One command, at the end of the chat's last message. Everything is committed on this PC and nothing is
   pushed.
2. **Your Deck was wiped twice in one sitting, as planned, and everything was put back.** Eight chats, your notes, all settings, the library,
   the voice files, the AI models: each compared piece by piece with the state of that morning, all equal. The last backup
   stays on this PC.
3. **Your checks page, the "Plan 111" round:** <https://claude.ai/artifact/8hhevjkTdcGhq8gzDHZ419>. Your picks as they look on
   the Deck, beside the drawings. Two looks only your eye can judge. The yes-or-no list. The clips.
4. **The yes-or-no list** (your answer 5, "List them, I decide"). 13 checks nobody can make on a real screen, and 13 where
   only a crumb is left. My advice is to close all 26. Three more are on the page, outside those 26, and I
   would keep them open: Down stuck in a very long answer, Paste
   pressed twice, and the graphics crash of 10 December.
5. **The README clips.** Nine are filmed, six of them whole. I would not use them yet. All show a test chat with an ugly name,
   one shows your Steam picture and profile name, and one shows suggestions made from your own questions. The old ones stay.
6. **The outside screen.** Done on 19 December (18.8).
7. **A newer knowledge library waits for you,** as before this plan: you read two samples of ten, then it can be published.
   Only then do players get the fix for a misspelled creature's name.
8. **Two drawings are owed** before anything is built: what the notice says when an answer broke off while the panel was closed
   (today "Ask failed" with a technical sentence), and words for a star on a model the PC does not have.
9. **The Developer tab's small drift** still waits for your call. On some page turns the page goes 8 points too far and eases
   back. The film you asked for first, with Reduce Motion on, was not made.
10. **Sentences I wrote without a drawing,** for your eye: the words after a cancelled or failed download, and "The answer is a
   checklist, with no other words." They are on the checks page or in the changelog.
11. **Old backups on the Deck,** about 2 GB from earlier plans. I left them. Say the word and they go.

### 18.2 In numbers

| | At the planning | Now |
|---|---|---|
| Bugs, main list | 22 | 4 |
| Bugs, knowledge list | 2 | 2, both partly fixed |
| Entries waiting for a check or your word | 58, and 68 at the highest | 52 |
| Automatic tests | | about 580 added, 24 replaced because a pick changed what they described |
| Commits, all on this PC | | 150 |

**The waiting list did not get shorter as planned.** The plan hoped for 20 to 28. Two reasons. Every fixed bug becomes an entry
there until each small part of it has been seen. And when the auditor sampled 12 of the entries I had called done, 6 said more
than had been seen, so the rule became stricter.

What the 52 wait for: 21 for your yes or no (the 26 above are more, because some share an entry and some belong to the knowledge
list), 25 for your hands, your eye, a child account or the outside screen, 5 for one more
wipe, and 1 for a long download that the Deck can do alone.

43 pieces of work by as many fix helpers. An auditor, a second AI that reads every change before it goes in, asked for
changes in about half of them. The Deck ran 47 times.

### 18.3 What you and a player will notice, seen working on the Deck

- **An opened ending cover is walked the same way down and up.** This bug had come back three times.
- **The low-memory warning is right more often.** It knows what each AI model really needs, it watches graphics memory too,
  and it is one short sentence. Your everyday AI no longer gets a false warning beside a light game.
- **"Ask anyway" beside God of War brought an answer in 64 seconds, and the Deck did not freeze.** One try, at the game's title
  menu. On 20 November nothing came in three minutes. Its
  words were about memory and not about the game, and that is fixed too (18.4).
- **Stop keeps every word,** also in the later parts of a long answer, and a stopped answer still says so when you come back.
- **An answer that breaks off keeps its text,** with one quiet line under it (your tab 8).
- **The AI models box** shows five models on the Deck's own screen instead of one, names both places, and the highlight is
  whole everywhere. All your picks from both boards are in it.
- **Downloads say what they are.** "Downloading qwen2.5:1.5b", then "is ready". A library download works again right after a
  cancel.
- **Your own screenshot is offered at once** when you reopen bonsAI, and one A attaches it.
- **A stopped answer with risky advice** carries the same warning as a whole one.
- **The line at the bottom comes back down** when a download ends or is cancelled. An empty gap used to stay there until you
  pressed a tab.
- **Up gets out of a very long answer.** After a tab turn and back it moved only a sliver per press.
- **A jump from Search shows its target,** three of three.
- **Sixty sentences lost their semicolons,** seen in the AI models box and the quick start.

### 18.4 Found on the way

About 26 new bugs turned up while working, most of them small. The ones that mattered most, all fixed:

- A question could vanish when you switched chats right after Ask.
- On a short follow-up, words behind a spoiler cover went back to the AI.
- A cover could open by itself when a hidden code the AI writes was broken on the same line.
- A library download failed at once after a cancel. The voice download had the same weak spot. Both were seen working.
- An "are you sure" box could take a fast second press as a yes. On the Deck, fast presses cleared nothing. The half second in
  which the button now ignores presses is proven by tests only.
- After "Ask anyway" the AI answered about memory instead of your question, because it was shown the plugin's own warning.
  Fixed, and two of two answers on the Deck are about the game again.

Fixed and not seen on the Deck: the log goes on after "Clear all data" (that needs another wipe), and a
stray star at the very end of half an answer.

Still open: the two that need a drawing (18.1), and while an answer with a broken code is being written, the words after it wait
until the end.

### 18.5 What failed, stayed unclear, or could not be made

- **"No response text."** was not seen again in eight tries. Two ways it could happen are cured. The real answer of
  10 December is gone, so there may have been a third. The log now records the shape of every such answer.
- **The honest "I have no notes" opening.** The AI follows the rule about half the time in tests on this PC. On the Deck a made-up
  boss got it once and missed it once.
- **A runaway answer** is now cut short. The fix is tested on the real runaway text, and the Deck did not produce another.
- **A misspelled creature finds its note,** seen only with the newer library that is not published.
- **A rule for short follow-ups went in switched off.** It kept 47 of 48 good notes and still let most loose ones through.
- **Not made:** the film of a page turn with Reduce Motion on (your call 3), a clip of a spoiler cover (the AI drew none),
  the first popup in a second language, a slow first answer (it came in 10 seconds).
- **Not run by then:** the outside screen. It ran on 19 December (18.8).

### 18.6 What is left for the next session

The bugs above, one more wipe (it settles five small checks at once), the checks that need your hands, a child account or the
outside screen, and whatever you decide on the list. The refactor (plan 112) can start from this point.

### 18.7 The code work, and how the plan landed in the code

In [assets/111-developer-guide.md](assets/111-developer-guide.md): which files changed and why, what surprised us, what
would have made it easier, and a plain guide for whoever works here next.

### 18.8 Afterwards: the outside screen and the new Steam (19 December)

You plugged the outside screen in at 19:19. At the same minute Steam updated itself on your Deck, and Decky 3.3.1 stopped working
in it. The plug icon was gone, and bonsAI with it. On your yes, Decky 4.0.0 went on at 20:13 with Decky's own installer. bonsAI
opened at once. Copies of the old Decky and of your bonsAI data are on this PC.

**On the new Steam,** every tab, menu and box opens and works. Pictures of Main, Settings, Permissions, About and Developer from
before and after the update look the same. Nothing was found that the new Steam broke.

**On the outside screen,** everything that waited for it passed: 12 models in view in the AI models box, the question "Turn on
internet downloads?", the memory bar, the sweeps and looks of every tab, the mode menu, the low-memory warning, the spoiler line
on the summary card, the screenshot offer, and bonsAI beside Deep Rock Galactic: Survivor.

**One fault was found, older than the update, and fixed.** In the middle of a long answer the paperclip's menu opened below the
edge of the screen. It now opens upward, like the mode menu beside it. Seen on your Deck near the top, in the
middle and at the end of your longest answer, at Large text and in an empty chat.

**What needs you:**

1. **Your players.** Whoever has the December update of Steam needs Decky 4.0.0 or newer. Without it they cannot open bonsAI, and
   nothing tells them why. The README needs two sentences, and they wait for your yes.
2. **The released version 0.6.0 has not been tried on the new Steam.** What ran here is the newer build on your Deck.

**Still open from tonight:** with the highlight in the bottom row, each Left or Right moves the answer behind it by about four
lines, so you lose your place in a long answer. It is on the bug list. Whether the old Steam did it too is not known.
