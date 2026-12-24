# 116 — Bugs and owed checks toward zero: the seventh sweep (both roadmaps)

Written 2026-12-24 by the planning chat (Opus 5.6), from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md) at commit `050cef178` (24 December, 12:50), four read-only
lookups of the code, plan 114's evidence files and its handover. Plain language on purpose: this file is for the maintainer first.

**Status: PART OF PLAN 117 since 2026-12-24. Do not start it as a session of its own.** Your word: "yes, one session does both". The feature session (plan 117) leads, and the lanes, Deck blocks and checks here are its
backlog. Your answers are in section 4. The go is given there, and it has to name the wipe and the rest of section 4 C. The forecast in section 2 was made for a session of fixes only.
As it was planned first: it starts only when plan 114's handover (`.scratch/p114/HANDOFF.md`, section 1) says YES **and** you have said go. Nothing was built and the Deck was not touched for this plan.

**Names this plan uses:** board 21, rows `P116-`, the next free number in the decisions file (154 when this was written).

**Its working files**

- Every open bug, checked against today's code: [assets/116-bug-facts.md](assets/116-bug-facts.md)
- Every owed check, and who can make it: [assets/116-owed-checks.md](assets/116-owed-checks.md)
- The wipe: [assets/116-runbook-wipe.md](assets/116-runbook-wipe.md), on top of plan 114's list
- The six drawings: [board 21](../demos/mockup-board-21/README.md)
- The standing way to run a wave: [the runbook](../agents/bug-wave-runbook.md), the helpers' [rules](../agents/lane-rules.md), the Deck driver's rules. This plan only says what is different.

---

## 1. One sentence

Fix every bug that has a cause we can name, let the rig make the checks that used to need your fingers, do the full wipe once for eight things at the same time, and end with two short lists that say honestly
what only you can finish.

## 2. Where the lists stand, and an honest forecast

| | Now (`050cef178`) | When plan 114 ends | When this plan ends | With your 20 minutes from the phone and one minute at the cable |
|---|---|---|---|---|
| **Open bugs** | 50 | about 50 | **8 to 15** | the same |
| **Owed checks** | 86 | about 55 | **about 30** | **about 15** |

**Why the bugs do not drop when plan 114 ends.** 14 of the 50 are done already and only the paper is behind. But its last sweep files about 15 new small ones.

**Why the bugs do not reach 0.**

- **New ones are found on the way.** Plan 114 closed 36 entries in two days and found about 60. Most are small, and most were fixed the same day. This plan walks less new ground, so I expect 20 to 30, with 5 to 8 of them left at the end.
- **About one check in seven misses at the first try** (plan 114, block 7: 6 of 43). Each fix gets a second round. A few stay.
- **One stays by your choice,** the README films, which wait for plan 115. The follow-up rule after "I have no notes" may stay too.

**What can never reach 0 without you**

| Entries | What | Your time |
|---|---|---|
| 7 | Your hands: a finger on the screen, your own chat, the safety stop, the Kids lock for real, two evenings of play | 19 minutes, and play |
| 7 | Your eyes on pictures and films | 9 minutes, from the phone |
| 4 | Reading | 10 minutes, or 55 |
| 3 | The monitor cable out | 1 minute |
| 1 | Publishing the notes library | One command |

**Three rules keep the numbers honest.** A fix closes nothing, its check does. A check that could not make its case is "could not run", never "passed". What passed with a pretend lock or a pretend finger says so.

## 3. The order: plan 114, then this one, then 115

**I see no reason against it.** A calm chat screen first makes plan 115 easier, and it touches the same files. Three things fit better on the other side of plan 115, because it changes tabs, names and modes:

- **The README films** would show six tabs and four modes that are gone a week later (your answer 1).
- **The Kids lock on a real child account.** Plan 115 moves the Permissions page. You would do it twice.
- **Your evening with Auto mode.** Plan 115 makes Auto the start.

**One thing comes the other way.** "Most crash questions do not get the game's log" is a bug, and the first job of plan 115. It needs no drawing and can be built alone, so it is lane CR here. Plan 115 gets shorter by one lane.

## 4. Your answers (24 December, before go)

**A. The six drawings on [board 21](https://claude.ai/artifact/Y8XW3a3T1e3kXqQAh3vomc),** picked between 13:22 and 13:30, read from the page at 13:31. The session reads it once more at go, and if you changed a pick there, the page wins.

| Tab | The question | Your answer | Lane |
|---|---|---|---|
| 1 Reading | You read in the middle and press Up from the bottom row | **A, changed by your comment:** the words just above get the highlight, **and they come to the middle of the screen,** about two pieces above and two below, so that you see there is more below. The drawing shows it now | RP |
| 2 Not saved | An answer could not be saved | **Not built.** You wrote: "This tab seems unlikely to ever be seen by a user." You are right: no record from the Deck shows one. The bug is accepted, not fixed | none |
| 3 Pictures | Which picture the round arrow sends | **A:** the one you asked about. The new one stays in the box | RA |
| 4 Green light | The line while the AI starts | **A:** amber, "Starting the AI", "This takes a few seconds." | GL |
| 5 "Tier 2" | The box before a model with other terms | **A:** plain words, "Tier" goes everywhere | WO |
| 6 Clear | The box in Settings | **A:** short | WO |

The picked words are built letter for letter from the board's source (`docs/demos/mockup-board-21/src/`). **For every later board** you asked that a tab starts at its top when you switch. That is in the kit now.

**B. The five questions in words: "All as suggested".**

1. **The README films wait for plan 115.** Here only the short Reduce Motion film.
2. **You pull the monitor cable once,** at a time you choose, for about 45 minutes.
3. **A pretend Kids lock counts,** written as "pretend lock". One real look stays, after plan 115.
4. **The auditor reads the reading pile first,** all 40, and shows you only what it doubts.
5. **Four small things stay as they are:** the Developer page settles by a hair, Down skips two greyed buttons, a row on the short Settings page moves down when a section opens above it, and a tab change slides with Reduce Motion on, if that is
   Steam's doing ([why](assets/116-bug-facts.md#part-3-not-a-fault-or-better-left-the-maintainers-word-closes-them-6)).

**C. What the rig may do alone on the Deck.** Your go says yes to these, unless you strike one:

1. **The full wipe of bonsAI,** backed up first, put back after, compared file by file.
2. **Inside the wipe: installing the released 0.6.0 with Decky's own "Install Plugin from URL",** as the README tells a new person. For that, Decky's Developer mode goes on and back to how it was.
3. **The new notes library for ten minutes under 0.6.0,** from our own copy. Nothing is published.
4. **Three made-up entries in your Steam list** (named like Yoshi's Story and Paper Mario) that start a harmless little program. Removed after.
5. **Downloads:** up to 2 GB for tests, removed after. Removing the notes library once, put back after.
6. **Games:** Deep Rock Galactic: Survivor and Portal 2, only when nobody plays on the PC, or with Steam offline as on 24 December.

## 5. Who does what

| Who | Model and effort | Does |
|---|---|---|
| The one running the session | **Opus 5.6, extra-high** | Task texts, Deck lists, reads every change, lands, reads every Deck failure, the log. Writes no plugin code |
| Fix helpers | **Sonnet 5.6, high** or **medium** (table below) | One lane each, in a copy of its own |
| Harder fixes | **Opus 5.6, medium** | D-pad, layout, covers, and what gets the game's log |
| Deck drivers | **Opus 5.6 medium** for checks nobody has made (blocks 1A, 3, 4), **Sonnet 5.6 medium** for written lists | One at a time, a fresh one per block |
| The bookkeeper | Sonnet 5.6, medium | Roadmaps, test pages, changelog |
| **The auditor** | **Fable 5.2, high** | Section 7 |
| **The second opinion** | **Opus 5.6, max** | Section 7 |

Every start names its model and effort. At most ten helpers at once, two minutes apart, the usage read before each batch. If Fable's own week runs out, Opus 5.6 max audits, and the log says which changes.

## 6. The lanes

Causes, files and tests are in [the facts page](assets/116-bug-facts.md). **No two lanes in the same wave touch the same file.** Where two would, one waits.

**Wave 1, at go**

| Lane | What a person would notice | Main files | Model | Pass |
|---|---|---|---|---|
| **CB** | Words no longer vanish from an answer after a cut choice box | `ollama_service.py`, `strategy_guide_parse.py` | Sonnet high | The stand-in AI sends the broken shape. Every word it sent is on screen, the cover too |
| **RA** | The round arrow sends the right words and the right picture, and never touches what you typed | `useBonsaiAskOrchestration.ts`, `applyBackgroundStatus.ts`, the arrow in `MainTabChatTranscript.tsx` | Sonnet high | Four cases, each on the Deck: picture, typed words, a stopped and a finished suggested reply |
| **SV** | "Show details" stays right after a half-failed answer | `background_ask_rpc.py`, `chat_turn_recorder.py`, `stopped_answer_details.py` | Sonnet high | Tests, and Show details after a chat change |
| **CV** | Covers no longer open or swallow words in three rare shapes | `fence_marks_on_own_line.py`, `markdownFenceReader.ts`, `expandOneLineSpoilerFences.ts` | **Opus medium, Opus max reads** | On no frame is a hidden word readable. All 109 saved openings give the same picture as before |
| **MK** | No scraps of hidden marks, words appear sooner | `bonsai_stream_tags.py`, `answer_pieces_join.py` | **Opus medium, Opus max reads** | The 14 broken-mark scripts, on the Deck |
| **RP** | Up, and LB and RB, keep the place where you read | `chatTranscriptNavHelpers.ts`, `answerBubbleUpFromWhole.ts`, `answerBubbleReturn.ts`, `answerPartLeft.ts`, `useBonsaiPluginShell.ts`, `buildReplyActionsElement.tsx` | **Opus medium, Opus max reads** | From the middle of a long answer, Up: the words just above have the highlight and stand near the middle of the screen, with words above and below them, five of five. Never the answer's end. A part taller than the screen shows its start. LB, RB: the same part, the same place, five of five |
| **FO** | The highlighted part and the question stay readable while an answer is written | `useStreamScrollPin.ts`, `questionStaysReadable.ts` | Opus medium | Their top never goes under the title in one long answer each |
| **LF** | With the panel's focus lost, sliders show their highlight and covers can be reached | `DeckFocusSlider.tsx`, `useTabBodyFocusScroll.ts`, `buildReasoningFoldElement.tsx`, `GlossaryTermChip.tsx`, `SessionSumUpSection.tsx`, `MainTabBonsaiAiMarkdownChunk.tsx`, `buildAnswerBubbleElement.tsx`, `answerBubbleElRegistry.ts` | Opus medium | Focus lost on purpose: every stop of Settings and of one answer with a cover is met and seen. With normal focus nothing changes |
| **MH** | The highlight is bright on greyed rows of the chats menu, and never lost in the mode and paperclip menus | `chatsMenuStyles.ts`, `chatTitleStyles.ts`, the two menu files in `ask/bar/` | Sonnet high | Greyed "Sum up" and the greyed bin: faded words, bright ring |
| **PB** | No line break in the middle of a paragraph | `splitResponseIntoChunks.ts` | Sonnet high | Yesterday's text shows no break. One long answer walked down and up, every word met |
| **GL** | The green light tells the truth | `OllamaConnectionLine.tsx`, `OllamaWhereAiRunsSection.tsx` | Sonnet high | Amber from the start of the restart to the first good test |
| **CR** | Crash questions get the game's log | `auto_mode_rules.py`, `ask_game_logs.py`, `main.py`, `ChatTranscriptHintRows.tsx`, less `troubleshootingAskHeuristic.ts` | Opus medium | Plan 115's twelve questions count, twenty others do not. On the Deck five of five in a light game |
| **DQ** | "My Deck runs hot" gets help, "save power for the boss" does not | `tdp_intent.py`, `compat_topic_router.py`, `ask_topic_instructions.py`, `ask_answer_cleanup.py` | Sonnet high | Thirty written questions, half of them new. Plan 114's 44 still pass |
| **BF** | (Only if it passes) no loose notes after "I have no notes" | `kb_followup_memory.py`, `game_ai_request.py` | Opus medium | On about 100 new questions, bar written first: at least 47 of 48 good notes kept, 38 of 55 loose ones held, at most 2 of 183 harmed. **The switch stays off either way** |
| **KN** | Three games are not mixed up with others. "Propulsion Gel" is underlined whole | `game_file_names.py`, `steam-wiki-titles.json` | Sonnet medium | Tests. The underline with the test library |
| **RL** | Nothing. It judges the 60 questions that get other notes with the new library, and picks five for the wipe block | none | Sonnet high | A list: better, same or worse, one reason each |
| **PF** | Nothing. The pretend finger and the pretend lock | `scripts/deck/`, new | Sonnet high | Each ends by itself after 10 minutes and leaves nothing behind |
| **TS** | Nothing. Tests no longer talk to this PC's real AI | `tests/ollama_fake_ai.py` and 20 test files | Sonnet high | Port 11434 blocked: all green |
| **SC** | Nothing. Plan 114's good landing scripts move into `scripts/`. **First of all,** the rest lands with them | `scripts/` | Sonnet medium | One practice landing |
| **PW** | Nothing. The 14 entries that are done, the old rows, four old walks | roadmaps and test pages | the bookkeeper | The auditor's sample |

**Wave 2, when what it waits for is there**

| Lane | What a person would notice | Waits for | Model | Pass |
|---|---|---|---|---|
| **KE** | Steam's keyboard closes when you send with its Enter. The answer stays put when you step on a suggestion | Block 1A, and RA has landed (same file) | Opus medium, Opus max reads | Enter: the keyboard is gone within a second, one Down is on Stop, 3 of 3. Suggestions: the page moves 0 |
| **WO** | "Tier", "RAM" and "wiki_no_patch" are gone from the screen | Your picks, DQ (same file), plan 114's lane NB | Sonnet high | A search for the old words finds only history |
| **JB** | After Cancel on the download bar you are back where you were | Block 1A reads whether a reopen redraws Search | Opus medium | Down to Cancel, close, open, A: the same row, 3 of 3 |
| **SF** | A picture taken at Home is not filed under a game | Block 1A: where Steam puts its own | Sonnet medium | The new file is there |
| **CL** | Nothing. Unused pieces go | RA and RP (same files), so it is the last lane of all | Sonnet high | The Deck's walk of Main is the same |

**Landing order:** SC, then CB, SV, RA, then what is ready. CV and MK never back to back, RP and LF neither. The auditor reads before each landing. Full checks once per landing.

**One joined test build,** as in plan 114: every waiting lane in one copy (`p116-all`), on the Deck before the landings are done. The evidence carries over only when the built files have the same fingerprint.

## 7. The auditor and the second opinion

**The auditor (Fable 5.2, high) reads, and nothing lands or passes without it:**

- **Before go:** this plan and the task texts against the code of that day.
- **The two wipe pages** against the reset code, on the day itself.
- **Every change before it lands:** does a test fail without it, at the level the Deck looks at? Does it do only what its lane says?
- **After every Deck block:** each pass against the evidence file's own words.
- **The reading pile,** all 40 pieces (your answer 4).
- **Every bookkeeper sweep by sample,** and the report.

**The second opinion (Opus 5.6, max), each question logged:** CV, MK, RP and KE before they land. Any fix that misses twice. Anything about to be called impossible. The pretend lock: what does it prove, and what not?

## 8. The Deck, in blocks

The times come from plan 114's own blocks: about five minutes a row, with reading and pictures. **In all almost 11 hours, so one long day or two normal ones.** Blocks 0 and 1A start at go and do not wait for any helper. While the wipe
runs, the PC lands. **A driver gets 12 light rows or 4 heavy ones,** then a fresh one takes over, so blocks 1B, 3, 6 and 7 are two drivers each. Every row names its files, because a Sonnet driver runs out of memory by reading.

| Block | What | Needs | Minutes |
|---|---|---|---|
| **0. Setup** | Nobody else holds the Deck. Steam online again. Awake hold. Backup and its check. Build, battery, a new test chat | Plan 114 finished | 25 |
| **1A. Reading for the fixes** | What happens after Enter, in our box and in one of Steam's own, and whether the rig's Enter is the same as a finger on the key. LB and RB: is the answer redrawn? The download bar after a reopen. A picture taken at Home. Whose movement a tab change is | | 40 |
| **1B. Checks that are possible now** | Down in a very long answer with the focus lost. Details after a chat change. Eight questions about borrowed advice. Y with the keyboard open. The route walk saved again. Up to ten rows that plan 114 did not reach | | 60 |
| **2. The Deck's own screen** | Every tab, Normal and Large, with pictures. The AI models box. The question box over the keyboard. The 29 points. The picker, the Accent menu | **Your minute at the cable,** any time | 45 |
| **3. Pretend lock, pretend finger** | Eight rows under the lock. The finger: first one tap anywhere, 15 minutes at most, then five rows | Lane PF | 70 |
| **4. The wipe** | Eight things in one go: the log, the address box, the suggested model, the later offer of the note search, the install from the README, 0.6.0 on the new Steam, the new library under it, and that all is back | Auditor's yes on the day, lane RL | 130 |
| **5. Downloads and the library** | Two names typed on Steam's keyboard and pulled. "Update" after a yes. "Removing" at once | Not in the wipe | 40 |
| **6. After the fixes** | One check per lane, on the joined build. Free play on Main. The look check on each tab a fix touched | Wave 1, then wave 2 | 110 |
| **7. With a game** | Frame rate in a real fight. Steam + R1, the offer, the answer. The memory bar beside the system's own number. Five crash questions. Yoshi's three names | Nobody plays on the PC | 75 |
| **8. Film** | One page turn and one tab change with Reduce Motion on, one long answer. | | 15 |
| **9. The end** | Smoke test on the landed build, everything put back and compared, then the night run as the last act | | 35 |

**Order when all goes well:** 0, 1A, 1B, 3, 4, 5, 6 (first half), 7, 6 (second half), 8, 9. Block 2 goes in whenever you pull the cable. **The wipe never runs last:** a driver that is tired of reading and a put-back do not go together.

**When a gap opens:** the rows plan 114 did not reach, then the saved walks at Large text. No free roaming in the last third of the session, so that the end is spent closing and not finding.

## 9. Your part, shortest first

| When | What | Minutes |
|---|---|---|
| **Before go, on the phone** | The six drawings and the five questions | **done** |
| **During the day, on the phone** | Seven cards with pictures and films, on [your checks page](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4) | 9 |
| | What the auditor doubts from the reading pile | 10 |
| **At the Deck, once** | The monitor cable out, and in again | 1 |
| **At the Deck, when you like** | A finger on the tab bar and on a notice (not if the pretend finger works) | 3 |
| | "Sum up this chat" on a chat of your own | 3 |
| | The rig's safety stop, and one page of the night report | 8 |
| **At the PC** | One push, one command. Publishing the notes library, if you want it out | 2 |
| **After plan 115** | The Kids lock on a child account | 5 |
| | An evening of play | none extra |

**Before go: nothing more. From the phone: 19 minutes. With your hands: 17, and 5 more after plan 115.**

## 10. What to cut first, if time or usage runs short

From the top. Each line can go without hurting the ones below.

1. Lanes CL, TS and KN.
2. Lane BF: the rule stays off anyway.
3. Block 7's fight and memory bar.
4. The pretend finger. Then three minutes of yours come back.
5. Lanes MH, JB, SF and GL: small faults that lose nothing.
6. Lane WO, the words.
7. **Never cut:** the put-back of a wipe that has begun. The Deck check of a fix that has landed. CB, RA, CV and SV: they lose words, or show what should be hidden. The auditor.

**If the usage limit stops everything:** each helper keeps its copy and goes on after one short message. The Deck is put back first. The week stood at 26 percent when this was written (all models, and 30 percent for Fable), and starts anew on 30 December
at 08:00. My estimate for this plan is 15 to 25 percent of a week, less than plan 114, because it has fewer lanes and more Deck.

## 11. Paperwork, and what is never done

- **The roadmaps follow every landing and every block,** by the bookkeeper, from lists copied out of the evidence. A new bug is filed the same hour, gets one round, and a second with the second opinion.
- **New rule for the forecast:** the log counts "known at go" and "found on the way" apart, and so does the report.
- **Awake:** this PC by `keep_awake.py --hours 14` and the app's own hold. The PC slept through five hours of plan 114. The Deck by the rig's hold, read back at every block.
- **Never:** "passed" for a pretend that is not named. The wipe before every line of its first three steps is true. A reload under a running game. A Steam game while somebody plays on the PC. A password, a PIN or a key typed. The PC's address or your
  picture in evidence. A push, a publish, a merge to main.

## 12. Small calls: your go says yes to these

| # | The call | What holds |
|---|---|---|
| 1 | The honest answer's extra option for Speed mode | Stays off, closed. Measured twice, it changed nothing |
| 2 | The fix against borrowed advice | Stays on, closed. It costs 2 of 1,524 test questions |
| 3 | Four note titles that name a late Paper Mario boss | They stay. Since 24 December no button shows such a name before you say it |
| 4 | "A model can crash Steam by running out of graphics memory" | Accepted, with its warning in place. The auditor wanted it left open, so say so if you do too |
| 5 | The rest of the old backups (three folders on the PC, 0.5 GB, and film leftovers on the Deck) | To the trash, not deleted. The two screenshots of yours stay |
| 6 | Steam's keyboard closes after its Enter | Yes, the code always meant to |
| 7 | A picture message on a PC no longer says "Close your game" | Yes |
| 8 | No line break inside a short paragraph | Yes. The D-pad stops move with it |
| 9 | The follow-up rule after "I have no notes", if lane BF misses again | Becomes an accepted entry, with its numbers |
| 10 | Pushing | Nothing is pushed. You get the one command, after the checks are green |

## 13. How it starts

1. `HANDOFF.md` section 1 says YES, and you said go. Both.
2. The session reads section 5 of the handover, board 21 once more and your checks page, and **counts both lists again.** What plan 114 left open goes into block 1B.
3. The auditor reads this plan against the code of that day. Its corrections go into the task texts.
4. Your answers in section 4 become the next decision, word for word. The bookkeeper files the new finds (thirteen when this was written, plan 114 may have filed some).
5. Lane SC, one baseline of all tests, block 0. Then wave 1.

**Best moment:** any day when the Deck is free from morning to evening, the charger in, and nobody plays on the PC for the 75 minutes of block 7. This PC plugged in, Windows updates paused, phone notifications on.

---

## 14. The log

Empty until go.

- **2026-12-24, planning.** Found on the way and passed on: GitHub's run of that day was red by one test, down from fifteen. Plan 114 repaired it the same hour (`a228a9266`). It is green after the next push, if nothing else is hidden behind it.
- **13:31, your answers.** Five picks on board 21, three comments, and "All as suggested" to the five questions. Tab 1 was drawn again after your comment. Lane RA2 is gone, lane SV is smaller. **This is not the go.**

## 15. The report

Empty until the end. It leads with what needs you. Then: fixed and seen working, landed with its check still owed, failed or unclear and why, found on the way, and what is left. The forecast of section 2 stands beside the real numbers. With it, as
[AGENTS.md](../../AGENTS.md) asks: the summary of the code work, and a plain guide to how the plan landed in the code.
