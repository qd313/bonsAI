# 118 — Bugs first, and changing settings by asking

Written 2026-12-25 by the planning chat (Opus 5.6), after your "Yes start that now". Sections 1 to 8 are for you. The rest is for the one running the session.

**Status: RUNNING since 26 December, 16:40, your go ([D162](../audit/maintainer-decisions-locked.md)).** The drawings are on [board 25](https://claude.ai/artifact/HuoudnJyTbMtk7yY184s1t) and [board 24](https://claude.ai/artifact/6755AW55Xi6sJhhPcrY67j). All are picked; the last one, the button in "Show details", on 26 December at 17:56: "How it read your question".

**Its pages:** [the one list](assets/118-bug-list.md) of every bug, [the work packages](assets/118-lane-briefs.md), [the first Deck block](assets/118-runbook-block-0.md), [the Deck rows](../testing-plan-118.md), [what was read in the code](assets/118-bug-facts.md), [the facts for the new feature](assets/118-settings-facts.md), [the texts the drawings were made from](assets/118-mockup-briefs.md).

---

## 1. What you get

**Every open bug was checked against today's code before this was written.** With what the last test builds showed and what the checking itself found, the list has 161 entries (26 December, after 0.7.0 was merged).

| What happens to them | How many |
|---|---|
| Build, the cause is known or picked | 112 |
| Build after your pick on a drawing | 1 |
| The Deck looks first, then build | 19 |
| A test decides, no promise | 8 |
| Close on paper, already fixed or not a fault | 7 |
| Leave as it is: eight are my suggestion, one is your pick | 9 |
| The 0.7.0 chat does it, or has done it | 4 |
| Only you can check it | 1 |

**That is 140 to work on, in two halves.** The first half has 68: what people notice, and every place where hidden story words can be read. The second has 72, mostly small.
**I expect about 50 of the first 68 to be finished and seen on the Deck, and about 50 of the other 72 if you let it run on.** Those are guesses from the last two sessions: about eight in ten fixes held, and one Deck check in seven missed at the first try.

**One new feature: change bonsAI's settings by asking.** You type or say "make the text bigger". It changes at once, a line says what it is now, and "Undo" puts it back (your pick). Ask where the microphone is, and a card takes you there.
It works with the AI off. Only plain, common wordings at first: about half of what people think of will bring the card, the rest goes to the AI as today.

**One test: is there a better Deep?** Nothing is built. It stays grey until a way passes.
**26 December: this session does not run that test.** Another of your chats does it, as plan 119 (branch `refactor/deep-b26`).
**Answered there, 26 December:** a way with the small AI gave 41 facts of 100 on big questions where Auto gives 29, and a mistake in 15 of 60 answers where Auto has 32. It still guesses when no note fits. Nothing is built; the grey row stays until your go on plan 119.

## 2. What comes first

1. **Hidden words.** Five ways they can still be read. One was found tonight: asking about a place counts as naming its boss. (Two more, also found tonight, the 0.7.0 chat has cured already.)
2. **Answers while they are written.** Words that vanish, a raw line of power settings, a rest that is swallowed.
3. **What you typed.** Buttons that write over it, pictures that go along with the wrong question.
4. **When something fails.** "Install Ollama" for an AI that is installed. And from now on you always get both: plain words, and the real error (your rule of 25 December). Today the real one is only in the log.
5. **The highlight** in the places you use most.
6. **The new feature.**

## 3. Your part

**Before go**

- **Board 25: sixteen picks are in** (25 December). The three short questions that came out of them are picked too (26 December).
- **Board 24: picked on 25 December.** "Knowledge base" comes back and goes into 0.7.0. All five small looks are built here.

**Things to leave as they are, unless you say no**

| What | Why |
|---|---|
| A few harmless words can be read for under a second before their cover comes | No name was among them. The cure would show every story answer one sentence at a time |
| An answer of more than eight million letters loses its words | It protects the Deck's memory |
| A character description you typed is erased if you had the old Caveman style | It happens once, at the update |
| One way of asking about an ending gets no "not in my notes" line | Each cure would put the line over good notes |
| Four tiny things around the panel's height: 1 point low after a game, one empty frame of 0.1 seconds, one move of 20 points after a reload, and a watcher in the code that does nothing | They need the code that 0.7.0 repaired four times. Touching it means sixteen ended games on the Deck again |

**While it runs:** the monitor's cable out once for the films, in again after. Nothing else has to wait for you. A question goes on a list, with the safest choice taken meanwhile.
**At the end:** read the report, and read the new notes on Portal 2's people. They reach players only when you publish the library.

## 4. What your go says yes to

Strike a line if you do not want it. Everything on the Deck is backed up first and put back after.

1. Light games and God of War once, while nobody plays on your account. Pictures taken for a test are deleted again.
2. Stand-ins for the AI on the Deck (silent, broken, scripted answers). Your real AI is not touched.
3. **After the first half: a version 0.7.1.** The changes are listed and tested, and a draft page waits. You push, and you press Publish.
4. The six packages that change what the AI is told go in only if they pass their test. The bars are written down already, before anybody has seen a result.
5. Up to fifteen helpers at once.
6. **Ten README clips**, filmed at the end on the finished build. Your chats and notes are set aside for that and put back. Friends set to Offline meanwhile, because their names can pop up over a clip. You see every clip before it goes into the README.

**Not in it:** publishing the notes library, any wipe, anything on GitHub without your hand.

## 5. The trial: helpers think one step harder

You asked for this. Every helper runs one effort step above our usual table, only for this session. No file is changed for it, so ending the trial is one word.

| Who | Usual | Now |
|---|---|---|
| Fixes that need a judgment, the notes | Sonnet 5.6 high | Sonnet 5.6 extra-high |
| Simple fixes, paperwork, repeated Deck checks | Sonnet 5.6 medium | Sonnet 5.6 high |
| The highlight, saved chats, the new card, new Deck checks | Opus 5.6 medium | Opus 5.6 high |
| Drawings | Opus 5.6 high | Opus 5.6 extra-high |
| The second opinion | Opus 5.6 max | the same, there is nothing above it |
| The one running the session | Opus 5.6 extra-high | the same, it is not a helper |

**How we will know.** Three numbers for each package, written down as it lands, against the same numbers of the 0.7.0 session:

| Number | The 0.7.0 session | Worth keeping if |
|---|---|---|
| Deck checks that miss at the first try | about 1 in 7 | 1 in 10 or better |
| Pieces sent back for a repair | 15 of 50 builder runs, 30 in 100 | a third fewer: 20 in 100 or less |
| Usage for each finished piece, at list price | middle 4.2 dollars, average 6.1 (Sonnet middle 3.0, Opus middle 7.1) | at most half as much again: average 9.1 dollars or less |

The last two rows were counted on 26 December from the 91 helper logs of that session, before any number of this one was known.
Sent back means the session, the second opinion or the Deck asked a helper to repair its own piece, and the usage includes those repairs.

**It is not a clean test.** The work is different: smaller pieces, with their causes already known. That alone should make things go better. So a small gain says little, and a clear one is worth a second session. If nothing gets better, we go back to the usual table.
**The first sign, from tonight:** the seven who checked the bugs took four to twelve minutes each. They found twelve faults nobody had listed. One I tried myself, and it was true. The second opinion found a thirteenth. They also read about twice as much as I had allowed. Whether the usual setting would have found the same, nobody knows.

## 6. How long it takes

**The first half about 9 hours from go, the second about 6 more, the films 2.** The helpers are not what takes the time. There is one Deck, and it does ten to twelve checks an hour.

| Hours after go | The helpers | The Deck |
|---|---|---|
| 0 to 1½ | 20 packages that wait for nothing, fifteen at a time | Setting up, and the readings that 21 highlight bugs wait for |
| 1½ to 4 | The highlight, the AI tab, the feature | Hidden words, answers while written, the question box |
| 4 to 7 | Repairs, the rest of the second half | The feature, the highlight, a silent AI |
| 7 to 9 | Repairs | Second rounds, every tab once. **0.7.1 can stop here** |
| 9 to 15 | Tests, tidying | The second half |
| 15 to 17 | | Ten films, then everything back |

Usage: the harder thinking costs more, so a five-hour window may fill up once and force a pause. Best start: shortly before one resets.

## 7. What the 0.7.0 chat does, and what this one does

Agreed between the two chats on 25 December.

- **The 0.7.0 chat:** the panel that comes up too short or empty after a game, the library's name, the pictures that are wrong today, the release, and writing its finds onto the roadmap.
- **This session:** everything else, also what 0.7.0 held back, and since tonight ten of the films and two leftover Deck checks (your word in the other chat: no check twice).
- **What the 0.7.0 chat still finds comes in here.** Its lists are read twice more: before this plan is final, and right before go. New entries go into the list with a package, and the numbers above are counted again.
- **Not checked twice:** installing 0.6.0, the update to 0.7.0, the first start as a new person, the wipe and the put-back, and the panel's height. The 0.7.0 chat does those tonight. They run again only if this session changes the code under them.
- **No fix starts before 0.7.0 is out,** so that both do not change the same lines.

## 8. Worth knowing

- **The list will grow again.** It went from 28 to 69 to 102 open bugs in two sessions, and tonight's checking added more. Each round looks closer. I expect 30 or more new small ones. From here on a find nobody would notice goes on one page for you to accept in one go, not onto the list one by one.
- **About nine bugs are the small AI's own habits.** It copies itself and mixes things up. Those are the ones with a test and no promise.
- **The connection doctor waits** for a session of its own. Package 18 already does a part of it: the AI tab says plainly what is wrong.

---

## 9. For the one running the session

- **At go:** read the 0.7.0 chat's last state, its report, `results-4.md`, `STATE.md` (lines with FILE), `books-3.md` and `.scratch/p118/finds-from-117.md`. Add what is new to `.scratch/p118/make_list.py` and run it with `write`. Read the picks of boards 24 and 25. Decision numbers start at D162.
  **0.7.0 is merged (26 December, 16:29) and is in this branch (`02debee4c`). At go this branch moves `experimental` straight ahead.** The finds of builds 4 to 8 are on the roadmap by then (126 open bugs on 25 December), and `docs/roadmap.md` stood at 96.4 of its 100 KB, so make room before filing more.
  Check every file and line of the packages at the new tip (one lookup helper for each part of the facts page, only the lines that moved).
- **The second opinion has read the work packages** (25 December, Opus 5.6 max): "go after changes". All fifteen are in. At go it reads only what 0.7.0 changed since, and the packages it took as they stood (the page names them).
- **The way of working is plan 117's** ([its section 10](117-nine-features-and-0-7-0.md)): three copies (`p118-all` to join, `p118-gate` for full checks, `p118-deck` for the build on the Deck), landing is moving straight ahead to a green commit, a journey in place of single checks. `experimental` is moved only by this session.
- **Order on the Deck:** block 0, then packages 1 to 6 together with one stand-in run, 7 and 8, 21 and 27, 14 to 16 as one walk, 18, 32, 37, then one round through every tab on both screens. The second half after that.
- **The effort trial:** the effort is given at each start (`effort` on the Agent call). The files under `.claude/agents/` stay as they are. Each run gets its row in [plan 33](33-model-routing.md), section 4b, with tokens, minutes, sent back or not, Deck first try or not.
  Count the 0.7.0 session's two missing numbers from its log on the first day, before any own number is known.
- **Usage:** read it before every batch. Tonight a reading helper took 300,000 to 430,000 tokens at extra-high, two to three times its limit of 150,000. Say the limit in every start and look at the size after ten minutes.
- **Nothing is called done before the Deck has shown it,** unless the facts say that tests are enough. A miss gets one repair, a second with the second opinion, then it stays open.
- **If time runs short,** these go first: 35, 36, 33, 9, 12, the trials of 10 and 26, the test for Deep (26 December: not run here, see the log). **Never cut:** the hidden-words comparison, the 120 game sentences of the feature, the put-back.

## 10. What could go wrong

| What | What stops it |
|---|---|
| A cover fix opens another cover | A change may only shut covers. Compared on every old answer and 3,000 made-up ones, and read by the second opinion |
| A question about a game changes a setting | It changes at once now, so the test is stricter: two sets of sixty game sentences by two writers, and not one may do it. "Undo" stays until the next question |
| A setting changes behind somebody's back | A line always says what changed. It never touches permissions, downloads, clearing or the Kids lock, and never shows more spoilers |
| Asking the AI first about story endings makes every story game slower | At most 3 seconds more, 5 beside a game, measured on the Deck. Else it stays out |
| A change in what the AI is told makes other answers worse | One change at a time, measured blind, with the bar written here first |
| Thirty-five packages share files | The order in the work packages, and one joined build from the first hour |
| 0.7.0 is not out for days | The plan keeps. Only the lines in the facts are read again |

## 11. The log

- **2026-12-25, about 22:25.** Your yes: write the plan, draw the board, agree with the 0.7.0 chat, take up what it still finds, helpers one step higher as a trial.
- **By 22:35.** The split agreed with the 0.7.0 chat, in writing on both sides.
- **22:31 to 22:43.** Seven read-only helpers checked every open bug and the feature. The paper was behind on six, 12 new ones found.
- **22:41.** One of the new ones checked by hand (the power line and the cover): true. Given to the 0.7.0 chat, which cured it within minutes (`15f163da8`).
- **22:59, the second opinion** (Opus 5.6 max, 11 minutes): "go after changes", fifteen of them. The biggest: two packages would have left story names readable, because a note that is not sent takes its cover away while the answer is written. Checked in the code: true. The new feature lost its back-end part and writes nothing into the chat. The test for Deep now also asks whether the question was answered.
- **23:14, your picks on board 24:** the name "Knowledge base" and all five looks, the last one in the 0.7.0 chat. By then the 0.7.0 chat had cured the names of held-back notes too (`fb0c81137`).
- **22:42, your word in the 0.7.0 chat:** no check twice. Ten films, the P84 rows on the own screen and the check with the monitor plugged in come here.
- **23:15 to 23:30, your sixteen picks on board 25,** in its table. Five differ from my suggestion: a setting changes at once, the chat shows the error when no answer arrives, the AI is asked first about story endings, no line when the notes are off, the button says that it sums up. One note, on the picture sign: "We should put the screenshot logo elsewhere in the prompt block". Three places are drawn.
- **23:40, your answer on errors:** "When it fails, give the error message. Sugar coating it can be annoying for advanced users. We will cater to both." It holds for every failure. Two ways of showing both are on tab 2.
- **26 December, 15:55, your last three picks on board 25:** after "Undo" only the line, plain words on top of the error, the picture sign on the corner. All drawings are picked.
- **The same hour, the 0.7.0 chat's notes read again:** twelve new entries: four to build, two for the Deck to look at first, one for a test, one for paper, four to leave. This branch goes onto its branch without a clash.
- **26 December, 16:29: 0.7.0 is merged.** This branch stands on it. The code under the facts changed in few places: 24 files that the facts name, most by a line or two. The four files of the panel's height changed more, and no package may touch those.
- **Four new finds** came with it, and one old one came back: an answer keeps speaking of "the local knowledge base". One needs a small drawing: "Show details" still names Speed, Strategy and Expert (board 25, tab 6).
- **26 December, 16:40.** Your go, in your words: "go, start plan 118 in a new chat. Spawn the first set of workers immediately" ([D162](../audit/maintainer-decisions-locked.md)).
- **16:44.** The helpers' copies were ready.
- **16:45 to 17:00.** No helper was started. The PC had too little memory free, because another chat was measuring AI models.
- **17:00.** Fifteen builders running: packages 5, 2, 3, 4, 6, 7, 8, 9, 10, 17, 21, 22, 28, 29 and 32.
- **About 17:03.** Deck block 0 started.
- **The test for Deep is not run here.** Another of your chats does it, as plan 119 on branch `refactor/deep-b26`.
- **17:10 to 17:50.** The first pieces came back and were joined. The full check before them was green. The app refused some helpers their own copy, so those worked in spare copies.
- **About 17:18.** 0.7.0 is public. By about 17:40 you had looked at it on the Deck, so a new test build could go on.
- **17:56.** Your last pick on board 25: "How it read your question".
- **17:50 to 18:25.** What missed its bar stayed out: the wider crash rule, the rule for mods, "which game is meant" and three memory trials. No new helpers after 17:58, the usage limit was near.
- **About 17:58.** A full check found three red tests between the joined pieces. The tests were put right; a player would have met nothing.
- **18:08.** Deck block 0 done: six readings, the seventh half. The Deck was put back and let go.
- **18:10.** The chat working on Deep finished ([section 1](#1-what-you-get) has its numbers).
- **18:32.** The full check was green and `experimental` moved to `e2f5579e9`.
- **About 18:35 to 21:50.** The usage limit: nothing ran.
- **21:54.** Test build 1 (`e2f5579e9`) is on the Deck. Second readers, the last builders and a Deck driver started.

## 12. The report

Written 27 December 2026, for you.

**What 0.7.1 brings**

- Hidden story words stay hidden in many more cases. Also when the AI writes a name oddly, or when you close the panel and open it again.
- Words you can already read stay put while an answer is written.
- The question box keeps what you typed. A double press no longer opens the keyboard.
- When something fails you get plain words and the real error.
- "Repair the AI" fixes a silent AI without downloading any model.
- The D-pad works again in many places after you close and reopen Quick Access.
- Asked about a game's Proton data, bonsAI names the folder that game really uses.

It is built and every test on the PC passes: 11,862 for the screen and 6,564 behind it. Ten test builds of this version went on the Deck. Test build 5 passed 22 of its 27 rows. One row ran only half. Four missed: three are mended since, one waits for the next version. Two highlight checks missed later, were mended and have passed. The look at the last cover mends passed too, frame by frame. One small find stays: Stop pressed in the very last instant can call a whole answer partial. Nothing is pushed yet.

**The afternoon, honestly.** In what had been called finished, independent readers and then the comparison found six faults with hidden words. Five were also in 0.7.0. One was new and was never released. The comparison had not seen them because it never asked about a boss by name. It does now. The Deck also found Up going round in a circle in one kind of answer. All are mended. What I would do differently: bring the readers in before the first "finished", and make the comparison know what was asked.

**What did not get in, and why**

- Changing settings by asking. It understood 0 of 55 requests, then 5 of 60. It needed 30.
- Asking the AI whether a question is about a story's ending. It caught 39 of 50 and needed 40. It covered 6 of 100 other answers for nothing and was allowed 4.
- New rules for crash questions, for mods and for what a chat remembers. Each missed the line set for it.
- The new Portal 2 notes. They wait for you to read them.
- Six small finds, a fix for words that come late after a hidden part, and a tool that checks the covers. They are built, and kept for the next version.
- One gap you should know. When bonsAI finds no note for a boss, his name is hidden only if the AI hides it itself.

**The trial: helpers think one step harder**

| | The 0.7.0 session | This session | Worth keeping if |
|---|---|---|---|
| Deck checks that miss at the first try | about 1 in 7 | about 1 in 7 (17 of 124) | 1 in 10 |
| Pieces sent back for a repair | 30 in 100 | 51 in 100 (25 of 49) | 20 in 100 or less |
| Usage for each finished piece, list price | 6.1 dollars | 5.6 dollars | 9.1 or less |

These numbers stop at about 15:40. Only the cost is inside its line. Nothing got clearly better. It is not a clean test: the work was different, and the two sessions counted "sent back" a little differently. Counted the old way it is 41 in 100, still worse.

**My recommendation:** go back to the usual table. Keep two things for hidden words: extra-high effort, and a second reader for every change. The second reader found what the builders did not, such as a small drawing that could freeze the plugin.

**What waits for you**

- Board 27: how to go on with settings by asking.
- Board 28: the box about starter models (today Cancel still installs the AI program), a line while the AI thinks, and a failed search.
- Five questions. Should the story-ending check go in anyway, if the wait stays short on the Deck? Are the words about Portal 2's people right? May the new notes go in, with one search in 1,335 doing worse? Should "What else can I try?" stay with the answer above it? Should "Where do I start" get a full answer with choices?

**What comes next**

You push. GitHub runs its tests, the version is merged, and you press Publish. After that, the next version: what is already built, hiding every boss name of a known game, and telling the AI which game a follow-up is about.

## 13. The report on the next version

Written 28 December 2026, for you. 0.7.1 went public that day at 14:14. **Nothing below is in it.**

**What was built**

- Changing settings by asking (board 27, your pick C, both). A short order is done at once, with "Undo". Other words get an offer under the answer. English only.
- Your three picks on board 28: the install box with two rows to tick, the newest line of the thinking, and a search that says when it failed.
- "Which bosses are there?" names them. "Save to Desktop" puts two SPOILER lines round each hidden part.
- A boss without a note stays hidden, and more odd layouts of hidden parts are closed.
- About twenty small finds are mended: crash words, game logs, chats that cannot be saved, hard words on screen, the highlight.
- One thing did not get in: telling the AI which game a follow-up is about once the game is closed. It kept 37 to 39 of 72 follow-ups with the game, and needed 43.

**What was measured**

- Of 60 real requests about settings, 25 are understood by plain words, at once or with a card. The AI's check gives an offer for 44 (34 on a new install). It also did so for 22 of 120 trick sentences and 1 of 813 ordinary questions.
- On the Deck the check takes 0.23 seconds with the small AI (longest 1.02) and 0.42 with the bigger one (longest 3.08). The next question's first word comes at most 0.06 seconds later. Beside Hollow Knight it took 0.24 seconds (longest 1.12).
- The newest mend for bosses without a note was run on 425 saved answers, by the reader's count: none lost a hidden part or went wholly under one.

**What packages 80 to 84 did**

- 80: a boss without a note stays covered wherever he stands, and no cover comes off while you read.
- 81: the highlight stays on the question box when a character comes or goes.
- 82: the last or secret boss now stays hidden in a list, also without a note, in the library's story games.
- 83: errors show their own words again instead of "Python Exception" (0.7.1 has this too), and the thinking line says "Thinking" while it has no line.
- 84: the "Delete chat?" box no longer opens by itself, two other small finds are mended, and "switch to auto mode" is done at once.

The full check passed at build `d91917d51` (851 screen test files, 6,869 tests behind them), and the comparison with 0.7.1 opened nothing. Package 84 came after it.

**What the Deck showed, both rounds**

- Build 14 ran the settings, search and thinking rows. "Answer as a character" lost the highlight, and a chat that was not saved showed "Python Exception". Both passed on build 15.
- Build 15 ran the hidden words and passed them, but for the list beside another game, which is the known limit. The list question and the empty cover are unclear.
- Two rows failed there: the question that came back after "+", and an empty grey frame. Both are mended and passed on build 16, and so did the "Delete chat?" box, 9 of 9 beside a game.
- Results are in [the Deck rows](../testing-plan-118.md).

**What the readers found**

Readers who were told to break it kept finding holes in the new cover code: hidden words open behind a one-line part, a cover coming off while you read, a safety line dropped by Copy. Those are mended.

**What is open**

- While a game runs, a question about another game is treated as one about that game.
- The small AI often answers "which bosses are there" vaguely.
- The new finds are in the [roadmap](../roadmap.md).

## 14. 31 December

- **Board 29** asked how the answer and the offer should fit together. Way A was picked, with no notes: the offer is the answer ([board](../demos/mockup-board-29/README.md)). The other way tried on this PC, telling the AI about the offer, gave a fitting answer for 33 of 48 wishes. It missed 15, and 21 of 35 wrong guesses lost the answer about the game.
- **Package 85** builds it (`1abbacb4f` to `3748ee745`), with two rounds of reading by a second reader. The offer under a finished answer and its code are gone.
- **The ten new games** of plan 120 are joined, with the mend for the wine question. Their library is published only after a plugin version with their spoiler lists is public.
- **Package 86** (`14ba3149b` to `ca00850fa`, after `82339e1e9` and `1f6cbb052`): a boss you typed earlier in the chat stays readable, a yes of 28 December. A reader broke the first form in five ways and the second in three. The third reading, about 27,000 made-up answers, found nothing hidden that could be read.
- **The full checks passed**, and the comparison with 0.7.1 newly opened nothing. How far a mere mention counts is still asked on board 26, tab 10. Until then the careful way is built.
- **No Deck round yet.** The controller board has been unplugged since 29 December. The new rows are in [the Deck rows](../testing-plan-118.md), all not run.
