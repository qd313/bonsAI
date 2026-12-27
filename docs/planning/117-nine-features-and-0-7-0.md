# 117 — Nine features, and bonsAI 0.7.0

Written 2026-12-24 by the planning chat (Opus 5.6), after your "Ready to plan", from your picks on [board 22](https://claude.ai/artifact/Dz5TvYmXQU55TmeWpgwfXT), your seven answers and a fresh read of the code at `11d55a640`. The second opinion (Opus 5.6 max) read it the same afternoon. Its corrections are in.
Sections 1 to 9 are for you. The rest is for the one running the session.

**Status: FINISHED on 26 December. 0.7.0 is public since 17:18.** [The report](#14-the-report) says what needs you and what is left, [the log](#13-the-log) how it went. Plan 115 (the simpler app) and plan 116 (bugs and owed checks) were part of this session. What is left of plan 116 is in plan 118.

**Its pages:** the helpers' [task texts](assets/117-lane-briefs.md), the [Deck checks](assets/117-deck-journeys.md) with the [first block](assets/117-runbook-block-1.md) written out, [how 0.7.0 goes out](assets/117-release.md), [what was read in the code](assets/117-feature-facts.md), [your answers](assets/117-answers.md).

---

## 1. What you get

> **24 December, evening: the short-then-long answer is out, unless you overrule it.** Tab 9 had Auto answer short first and bring the long part by itself. A test missed (section 13), so ordinary answers in Auto stay as long as today and nothing long starts by itself. "Tell me more" sits under a Quick answer and writes a whole new answer on your press.
>
> **Two more tests missed the same evening.** Tab 6: no folded headings, every long answer gets "Show the rest". Tab 9: a boss answer still shows the buttons first, and "Give me steps" is dropped.
>
> **Later: the test of Deep missed too.** Whether Deep stays is yours to pick on mock-up board 23. Until then it is built as drawn.

| Tab | You picked | What you will notice |
|---|---|---|
| 1 | One row: Two, One or Off. "Show details" keeps its place | No suggestions if you want none |
| 2 | One line, and the time left | "**Waking the AI** · about 17 s left" |
| 3 | One small card everywhere | Press Allow, and what you were doing goes on by itself |
| 4 | Auto, Quick or Deep. Nothing announces it | One control in place of three. If you had Expert, yours reads Deep |
| 5 | In place of the two suggestions | "I beat Soul Master" and "Still stuck", the next time you open bonsAI |
| 6 | Folded headings. "Show the rest" where there are none | Every long answer starts short |
| 7 | Behind the game's name | Press the name in the question box, and see what you still miss |
| 8 | Four tabs, plain names | Search, bonsAI, AI, Settings |
| 9 | The long part by itself. A boss gets the steps at once | Auto answers in two or three sentences, and the rest follows |
| none | The two build tidy-ups | Nothing |

Then version 0.7.0 is merged to main, and its page waits as a draft for your press. New pictures and clips are in the README by then.

## 2. Your idea from tab 6, and what it costs

> **24 December, evening: not built as described here, unless you overrule.** The test of the short answer missed, so there is no long part that starts by itself. The number this section lacked is measured: the first line of a boss answer beside a light game, with the AI awake, takes **12 seconds** (21 when it was asleep).

Auto writes the short answer with Quick and the long part with Deep. I drew it as tab 9, and you picked (24 December, 15:36): **the long part comes by itself,** and **a boss gets the steps at once.** You asked: "How costly would this be? How much of a delay for the initial quick line is it?"

**The first line does not wait for the steps.** They are written after it, in the same go. These are times from your Deck, with the AI it uses:

| | No game | Beside a light game |
|---|---|---|
| First line, the AI is asleep | about 9 s | about 25 s |
| First line, the AI is awake | about 1 s | not measured |
| The rest of a boss answer | 6 to 10 s more | 17 s more |
| **The long part after an ordinary question,** without thinking (estimate) | about 15 s more | about 30 s more |
| **The same, with thinking** (estimate) | 30 to 40 s more | a good minute more |

So the steps are cheap. **The long part by itself is what costs,** and you pay it for every ordinary question, read or not. In God of War the game fell from 31 to 20 frames a second while the AI wrote.

**Three things the second opinion found. Please read them before go:**

- **The buttons "Where are you at?" go from the first answer about a boss.** Today that answer ends with them, and the steps come after you press one. The board did not show you that. With your pick the steps take their place. If you name no boss or place ("I'm stuck"), the buttons stay. The measured boss answers above ended
  with buttons, not with steps. A list of steps is about as long, so I expect the same time.
- **Thinking needs a yes first.** That is your rule from September, because thinking is not checked for spoilers. So the long part comes without thinking until somebody has chosen Deep once and said yes. That also halves the wait.
- **The long part runs with bonsAI closed too,** right after the short one. You get one pop-up, not two.

**It is built as you picked.** "Tell me more" is built too, because the long part needs a button after somebody stopped it. So changing your mind later is one line of code. **My suggestion: by itself when no game runs, and on your press beside a game.** Say so with your go if you want that. The Deck measures the
real cost either way, and the report leads with it.

**It changes more than it seems.** Every ordinary answer in Auto gets shorter, for everybody. So a test comes first (section 5). And it is new work: today a question that is asked again becomes a second question and answer.

## 3. What your go says yes to

Strike a line if you do not want it. Everything on the Deck is backed up first and put back after.

**Said already:** light games and God of War once, while nobody plays on your account. Test models up to 5 GB, removed again. A Steam restart. One full wipe of bonsAI. The cable out once.

**New on the Deck**

1. The released 0.6.0 is installed the way the README tells a new person, and 0.7.0 over it. That shows what an update does to people.
2. Decky's Developer mode goes on for that, and back.
3. The new notes library runs under 0.6.0 for ten minutes. Nothing is published.
4. Three made-up games in your Steam list, and the notes library removed once. Both only for old checks, after the release is ready.

**Going out to GitHub**

5. Three pushes of `experimental`, one push to main, and the draft page. **You press Publish.**
6. The six big clips are uploaded through the closed issue 57, as in October. That is public.
7. **New pictures and clips go into the README before you have seen them.** On the board I wrote that they wait for your yes. That would stop the session until you are there. The second opinion looks at every one for private things first, and you find them on your checks page.

**Small calls I made**

8. With the suggestions off, "Did it work?" still shows. The place is there anyway.
9. The button reads "Still stuck", not "Still stuck on him". "Him" is wrong for Hornet.
10. "Did it work?" needs the game notes to know that it was a boss. Without the notes it never asks.
11. With the suggestions off, an empty chat has no row at all. From the first question on, its place is kept, so nothing jumps while you read.
12. Achievement pictures load only while internet downloads are allowed. Else you see a small trophy.
13. A suggestion that wants steps gets them for that one question. It no longer changes your setting.
14. Somebody whose Expert becomes Deep gets what they had. They see the thinking notice when they choose Deep themselves.
15. Twenty helpers at once in the first hour. Your rule says fifteen.
16. Plan 116's ten small calls ([its section 12](116-bugs-and-verify-toward-zero-seventh-sweep.md)).

## 4. How long it takes

**About 15 hours from go to the draft page, if nothing stops it. Up to 18 with a pause.** (I first said 13. The Deck's list alone adds up to more than that.) The helpers are not what takes the time. There is one Deck.

| Hours after go | The helpers | The Deck |
|---|---|---|
| 0 to 1½ | Round 1: 20 pieces at the same time | Setting up, readings the builders need, old checks |
| 1½ to 3 | Round 2: 16 pieces | Achievements, the first bug fixes |
| 3 to 4½ | Round 3: 4 pieces | A crash, the wait, the menu, long answers |
| 4½ to 6 | Round 4: the names, the guide | An evening against a boss, an ordinary question |
| 6 to 10 | Repairs | Every tab once, second rounds, the heavy game, the cable |
| 10 to 13 | GitHub builds the real 0.7.0 | The first day with it: as an update, and on a clean Deck |
| 13 to 15 | README, merge, draft page | Films, then everything back |

**Then the old checks go on,** about 6 hours more, until you need the Deck. They no longer hold the release up.

**The one wall is the five-hour usage limit.** I ignore it, as you said, but it stops everything when it is full. I expect to fill two to two and a half of them. So **the best moment for go is about two hours before the limit resets, with little of it used.** Then the big start uses the
rest of the old one, and the new one carries the evening. Started in a fresh one, it may pause for up to two hours. For the week I expect 25 to 30 percent. It stands at 33 now and starts anew on 30 December.

## 5. Seven tests that can say no

The bar is fixed here, before anybody sees a result. A miss gets one more try with the second opinion. Then 0.7.0 goes out without it, as you said.

| Test | It passes when | If not |
|---|---|---|
| **T1 Is Deep worth its wait?** 20 questions with about 100 known facts, three answers each, with and without thinking. The waits on your Deck | It gets at least 15 more of 100 facts right than today's quick answer, no more wrong ones, and ends within two and a half minutes | Deep becomes today's Expert, without thinking. If that is no better either, there is only Auto and Quick |
| **T2 Is Quick short and still right?** 30 questions against today's Auto | 27 of 30 within three sentences. The main point is there as often as today, give or take two. No more wrong ones. No warning about lost files is dropped | Ordinary answers in Auto stay as they are today and get "Show the rest" |
| **T3 When does "Give me steps" show?** 40 questions | 16 of 20 where it should, 2 of 20 where it should not | It stays out |
| **T4 Does your Deck's AI write headings when asked?** 40 long answers | 7 of 10 long ones have two or more. No more wrong facts than without | "Show the rest" alone, no headings |
| **T5 Are achievement answers any good?** 20 achievements of four games | 16 are about the right thing, 2 at most contradict Steam's own words | The list stays, without the press that asks |
| **T6 Do the steps work in the first answer?** 20 boss questions | 16 good lists, and as many facts as today | The buttons stay, and the steps come after a press, as today |
| **T7 Does the long part go on, or say it again?** 20 long parts | 2 at most repeat the short one, none contradicts it | "Tell me more" on a press only, as a whole new answer |

All but T1's waits run on this PC with the same AI your Deck uses, while the Deck does other things.

**The achievement test you wanted first is done:** Steam gives the whole list in 0.2 seconds, hidden ones with their names, so bonsAI has to cover them itself. For Hollow Knight it gives no "19 of 23". There the list starts with the ones most people have.

## 6. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | Opus 5.6 high | Starts helpers, reads every change, joins them, reads every Deck result, keeps the log. Writes no plugin code |
| Most helpers (24 of 43) | Sonnet 5.6 high (one at medium) | One piece each, in a copy of its own |
| Harder pieces (16) | Opus 5.6 medium | The D-pad, saved chats, permissions, what the AI is told |
| **Bumped higher (3)** | **Opus 5.6 high** | Folded headings, Permissions with all its links, the four tabs. As you agreed |
| The Deck | Opus 5.6 medium for new things, Sonnet 5.6 medium for repeats | One at a time |
| **The second opinion** | **Opus 5.6 max** | This plan before go. Every piece that touches saved chats, permissions, spoilers or what is sent to the AI. Anything that fails twice, or is about to be dropped. The clean-Deck steps. The merge |

Nothing needs more than that. Fable is not used.

## 7. Your part while it runs

| When | What | Minutes |
|---|---|---|
| Any time, at the Deck | The phone asks: cable out. 45 minutes later: cable in | 1 |
| Any time, on the phone | Look in. The log at the end of this page is written after every step | none needed |
| At the end | Read the report. Look at the pictures. Press Publish | 15 |

**If you are not there for the cable,** those few checks stay owed. Nothing else waits for you. A question goes on a list, with the safest choice taken meanwhile.

## 8. Worth knowing

- **Main has four changes that our working branch lacks,** the README videos of October. A merge today would clash in three files. The first round brings them over.
- **The release robot would publish 0.7.0 by itself.** It learns to make a draft, whichever way it is started.
- **Nobody loses a setting.** The old ones stay in the file, so going back to 0.6.0 works too.
- **The lists.** New features bring new bugs. I expect about 30 open bugs when 0.7.0 is ready, and 15 to 20 when the old checks are through (about 50 today). These are guesses from the last two sessions.
- **Until you press Publish,** the README on main shows 0.7.0, and its download link still gives 0.6.0.

## 9. Before you say go

1. **All drawings are picked.** One thing is left to say, if you like: the long part beside a game (section 2).
2. **Plan 114 has reported.** Its chat tells this one.
3. **The push switch,** in PowerShell on your PC. Then quit the Claude app from the tray and start it again. It counts for every chat until you take it back.

   ```powershell
   [Environment]::SetEnvironmentVariable('BONSAI_ALLOW_PUSH','1','User')
   ```

   Afterwards, to lock it again:

   ```powershell
   [Environment]::SetEnvironmentVariable('BONSAI_ALLOW_PUSH',$null,'User')
   ```

   Without it the session builds and tests everything, then waits for one command from you.
4. **The Deck:** charger in, monitor in, no game, Steam's auto-sleep off while plugged in. **This PC:** plugged in, Windows updates paused, no game on it for the first four hours if you can. Phone notifications on.
5. **Write "Go, with everything in section 3" to the planning chat,** from the phone if you like. Or name what you strike. That chat starts the new one by itself, with Opus 5.6 at high effort, in the bonsAI folder. (By hand: a new chat there, that model and effort, a mode that does not stop to ask, "Run plan 117",
   and the same sentence.)

---

## 10. For the one running the session: the way of working

**What decides the time is the Deck.** So nothing may stand between a finished helper and a build on the Deck.

- **Three copies.** `p117-all` is where finished pieces are joined, in the minute they are read. `p117-gate` holds one fixed commit while the full checks run on it. `p117-deck` holds the commit that is on the Deck. New helpers are cut from `refactor/p117-all`, never from a red commit.
- **Landing is moving.** When the full checks of a commit are green in `p117-gate`, `experimental` moves straight ahead to exactly that commit (`git merge --ff-only`). So there is one full check for five or six pieces and not one for each, and the Deck's evidence is about the same commits. Everything goes through
  `p117-all`, the bookkeeper's commits too. Nobody commits on `experimental` directly. If the checks are red, the piece that broke them is repaired or taken out, and `experimental` waits.
- **At go:** plan 114's handover sections 1 and 5, boards 21 and 22 once more, both roadmaps counted again. The second opinion has read this plan on 24 December (section 13). It reads what plan 114 changed since, against the task texts. Then S0, one baseline, and all of round 1, a minute apart.
- **Helpers:** up to twenty at once in round 1. AGENTS.md says fifteen, and section 3 asks for the exception. Each runs only its own tests at two workers. Struck: fifteen. If the PC has under 6 GB free, the next start waits for a finished one. **No slot stays empty** while a piece is ready.
- **Reading:** you read every change, in the order the next round needs them (G1, G2, G3, 7b, G4, G5, 1a first). The second opinion reads the marked ones **while they are already on the Deck,** before `experimental` gets them.
- **Round 2 and later do not wait for a whole round.** Each piece starts when what it needs is joined.
- **Joining** is `LAND_STAGE=pick bash scripts/land_lane.sh <branch> <base> <log folder> refactor/p117-all` in `p117-all`, and `git merge` for lane 10.
- **Tests on the PC's graphics card** run one at a time (`gpu.lock`). T2 first, then T6 and T7, because 4f and 5b rest on them.
- **If usage stops everything:** each helper keeps its copy and goes on after one short message. A background timer set for the reset wakes the session. The Deck is put back only if the pause is longer than an hour.

**Staying awake.** This PC: `python scripts/keep_awake.py --hours 16` in the background from the first minute, and the app's own hold. The Deck: the rig's hold, read back at every block. A check every twenty minutes wakes the session if nothing else does.

**What earlier sessions taught, and where it is used**

| Learned | Used here |
|---|---|
| The Deck is the bottleneck, five minutes a check, half of it setting up (plan 114) | Journeys instead of single checks. The first block is written out already |
| One joined test build of everything that waits kept the Deck busy, and showed a clash hours early (plan 114) | `p117-all` from the first hour |
| Each landing cost 5 to 7 minutes, up to 30 beside a game on this PC (plan 114) | One full check for five or six pieces, on a copy of its own |
| One Deck check in seven misses at the first try (plan 114, block 7) | An hour for second rounds is in the forecast |
| Helpers that share a file cost hours at landing (plans 110 and 114) | Promises and lines are fixed first, a script checked them |
| This PC slept through five hours (23 December) | See above |
| A driver runs out of memory by reading (plan 114) | A fresh one for each journey, exact files named |
| "It works in the tests" was wrong more than once (many) | Nothing is called done before the Deck has shown it |

**Paper.** The bookkeeper (Sonnet 5.6 medium) works in its own copy. First sweep at go: your answers and picks as the next decision, word for word, `docs/testing-plan-117.md` from the Deck page, the nine roadmap entries to "being built". Then a sweep after every Deck block. A new bug is filed the same hour, gets one round, and a second with the second opinion. The log counts "known at go" and
"found on the way" apart.

**At the end,** as [AGENTS.md](../../AGENTS.md) asks: the report, the summary of the code work, and the plain guide `assets/117-developer-guide.md`.

**Never:** "passed" for what was not seen. A question sent without a yes to the card. A push of a red commit. Publishing. A reload under a running game. A Steam game while somebody plays on the account. A password, PIN or key typed. An address, avatar or account name in a picture. `git add -A`, `git stash`,
`git worktree remove` on a copy, an install in a copy. A raised file limit. A third try without the second opinion.

## 11. If time runs short

From the top. Each line can go without hurting the ones below.

1. Plan 116's lanes CV and MK, and Deck block 8.
2. The clips that show nothing new (`your-notes`, `ask-about-a-screenshot`, `reply-ready`, `talk`): they wait for 0.7.1.
3. "Did it work?" on the screen (5b). What it saves can stay in.
4. The achievement list.
5. **Never cut:** the card's test that nothing is sent without a yes. The update from 0.6.0. The clean start. The put-back. The second opinion.

**If a round's piece is not ready when the freeze comes, it stays out,** and 0.7.0 goes without it. The four tabs and the names go together or not at all, because half a renaming is worse than none.

## 12. What could go wrong

| What | What stops it |
|---|---|
| The long part that starts by itself gets in the way of the next question | It is a job of its own, and everything else stops it within a second (9a). MORE-STOP on the Deck |
| A held question is sent twice, or without a yes | The hold is taken before it is sent. PERM-TWICE and PERM-HELD on the Deck, second opinion |
| The new saved chat damages an old one | A chat without a long part stays byte for byte the same, as a test. Backups |
| Auto gets worse for everybody | T2, before anything is built on it |
| A title or an achievement gives the story away | Covers stay closed when folded. No hidden name is in the page before its press |
| Forty pieces do not fit together | The promises in the task texts are fixed first. One joined build from the first hour |
| The new package setup breaks GitHub's robot | It is pushed after round 1, hours before the merge, and can be taken back alone |
| The tests fail because this PC is busy | Fewer workers, and only the failed files again, alone (plan 114) |

---

## 13. The log

Times are local. Every line stands on its own.

- **2026-12-24, planning.** Eleven picks on tabs 1 to 8, read at 15:18, with one comment. Tab 9 drawn from it and picked at 15:36: B, A, with a question about the cost (section 2). Six readers went through the code. A script checked the split, no two pieces in the same lines at the same time.
- **2026-12-24, 15:52, the second opinion** (Opus 5.6 max, 12 minutes): "Go after these changes". Six gaps, all on paper, each checked in the code and closed: nobody built the steps in the first boss answer (lane 4s, test T6). The long part had no builder on the AI's side (lane 9a, test T7). It would have thought without a
  yes. The name chosen for the short length already means Caveman. A repair at the merge could have published for real. Four pieces lacked something to wait for. 43 pieces now. It also corrected the hours from 13 to 15.
- **2026-12-24, 20:29, go.** "Start plan 116 and the additional plan." Read as: this plan, with plan 116 as its backlog. The bigger steps were asked about on their own, and the cap is 15 helpers, not 20.
- **2026-12-24, about 20:50, your two answers.** "Go with your leans": the long part by itself only with no game running. "Yes, do all those steps": one wipe, 0.6.0 then 0.7.0 over it, push, merge and draft page, six clips, new README pictures. Not in that list, so asked first: removing the notes library once, three made-up Steam entries, the new library under 0.6.0. Written down as D154.
- **2026-12-24, evening, this PC.** 15 helpers beside a full set of tests took free memory and disk very low for moments. Then you closed Firefox and VS Code, which freed about 5 GB. The cap stayed at 15, with a stop rule.
- **2026-12-24, evening, the first full set of tests: green.** All screen tests (701 files) and 6,030 back-end tests.
- **2026-12-24, evening, T2 (is the Quick answer short and still right?): missed, on its second and last try.** First try: short enough (29 of 30 questions within three sentences) and as right, but it dropped a warning about lost files that today's answer gives. Second try: a rule that adds the warning caught 7 of 20 new risky questions, and 18 were needed. So ordinary answers in Auto stay as today, and no long part starts by itself. You were told and may overrule.
- **2026-12-24, evening, T4 (does the AI write headings?): missed by a hair.** Headings in 55 of 55 long answers, 7 in 10 were needed. But 38 wrong facts with them against 34 without. 6 had a list of empty titles, 8 had stray text about the Deck's power range. One more try is allowed. Until it passes, "Show the rest" is built alone.
- **2026-12-24, evening, T7 (does the long part go on, or say it again?): missed.** 3 of 20 repeated the short answer, 2 were allowed. None contradicted it. No second try: "Tell me more" is a whole new answer on your press, and there is no second part.
- **2026-12-24, evening, the first test build is on the Deck** (`ea1a44136`): achievements list, the one waiting line, the suggestion chips switch and the bug fixes of round 1. Its checks are running. None has a result written down yet.
- **2026-12-24, evening, the Deck's readings.** Beside a light game, a boss answer: first line 12 s with the AI awake, 21 s asleep, end about 31 s. With thinking: first word 59 to 70 s, end 87 to 111 s. The game drew 46 to 48 frames a second before, 28 to 31 while the AI wrote. The AI stays only one minute beside a game. No game: an Auto answer began after 3 s and ended after 8 s (ten questions). A thinking answer began after 22 s and ended after 31 s.
- **2026-12-24, evening, waiting on you.** (1) Overrule T2? No answer means Auto stays as today. (2) Pack the notes and remove 486 old working copies on this PC? No answer means nothing is removed. (3) Later: the three made-up Steam entries, removing the notes library once, the new library under 0.6.0. (4) The push is one command from you, when ready.
- **2026-12-24, evening, for your eye.** Two lines on screen that nobody drew: the help text of the suggestion chips row, and the one-sentence safety line under a risky Quick answer.
- **2026-12-24, evening, T4 closed as missed.** The second opinion said no second try: a fair count needs about 1,100 answers, and answers with titles seemed to hold fewer facts. Every long answer folds as "Show the rest". **For you:** titles came in 55 of 55 answers, but the answers seem thinner. Do you still want them in 0.7.1?
- **2026-12-24, evening, T6 (do a boss's steps come at once?): missed.** 11 of 20 lists were good, 16 were needed. Some steps said the opposite of the game note, some were made up. The buttons stay, the steps come after a press as today, "Give me steps" is dropped, and T3 is not needed. So T2, T4, T6 and T7 missed. T1 and T5 have no result yet.
- **2026-12-24, evening, joined since:** the menu with Auto, Quick and Deep, the old controls on the Developer tab, Steam's keyboard closing after Enter, and the list of steps no longer showing as code while it is written. None of these is on a test build.
- **2026-12-24, evening, first Deck results** (first test build, outside monitor). Passed: every tab draws with no error; hidden words stay hidden after a half-written checklist or choice box, and after a cut one. Unclear: the line break check, because the plugin's own "Not in my notes" line counts as a third part. One oddity: after one round of the tabs nothing held the highlight until one press Down.

- **2026-12-24, evening, T1 (is Deep worth its wait?): missed both ways.** Deep with thinking 91 of 100 facts, without 92, today's Auto 85. Answers with something wrong: 22, 19 and 13 of 60. **For you:** board 23 asks whether Deep stays. "Tell me more" waits for your pick.
- **2026-12-24, evening, T5 passed:** 18 of 20 achievement answers about the right thing, one contradiction, cured. About 6 of 20 say more than the row does.
- **2026-12-24, evening, joined since:** four tabs with the new names, "Show the rest", "Did it work?", the small permission cards, asking about an achievement, Caveman as a character, the other-boss cure, and the cover and status-mark cures.
- **2026-12-24, 22:56, Deck block 3 finished** (first test build). Failed: one suggestion chip crashed (cured), the empty chips row too low (cured), one needless sum-up (cured), a question's first line hidden under Retry (open), one older answer copied for another boss (cured). Could not run: a Steam game with no achievements. Rows in [testing-plan-117.md](../testing-plan-117.md).
- **2026-12-24, 23:05, the second test build is on the Deck** (`1b1360c50`). The full checks passed on it first: 729 screen test files and 6,120 back-end tests.
- **2026-12-24, about 23:40, Deep goes.** "Go with your lean, only Auto and Quick" (board 23, way A), written down as D155. The second part of an answer, and everything for it, is taken out as well.
- **2026-12-25, joined since the second test build:** Auto and Quick only, "Tell me more", choice buttons and the arrow following the choice of now, more cover shapes, the permission cards and their half second, the plain names, and typed words staying in the box.
- **2026-12-25, test builds 3 and 4.** Build 3 is `096f64791`. Build 4, the release candidate, is `4a00d3574`. Full check 8 was all green at `7fcf3ff16`. Check 9 was green at `efd17a4b1` but for one recorded list, repaired in `4a00d3574`.
- **2026-12-24 and 25, Deck block 4, part one** (builds 2 and 3, outside monitor): no row failed. The permission cards, Enter, the suggestion chips, search, the jumps to permissions, Caveman and asking about an achievement passed. Some rows passed in part. Rows in [testing-plan-117.md](../testing-plan-117.md). The missing white frame beside a game is Steam's way.
- **2026-12-25, 23:15, board 24 picked.** The library is called "Knowledge base" again, with a gray line under it. The other five small looks were picked too and go to plan 118.
- **2026-12-25, 23:17, the first day with 0.7.0 passed** from GitHub's own zip, and your chats, notes and settings were put back and checked (`workshop:test-evidence/plan117-C10-PUTBACK.json`).
- **2026-12-25, GitHub's zip run was green** (run 51883898366), so the build-setup tidy-ups are closed.
- **2026-12-26, the empty panel.** Opened on another Quick Access page, bonsAI showed only its tab bar. Cured in two steps (`0f3349450`, `c388ab055`).
- **2026-12-26, test build 12 on the Deck's own screen:** whole every time. From another page 7 of 7 and 9 of 9, fast switching 5 of 5, game endings 16 of 16, ending behind another page 2 of 2 (`workshop:test-evidence/plan117-H12-END-OPEN.json` and the files beside it).
- **2026-12-26, left as known:** 1 point low after a game, one empty frame of 0.1 s, and the page starting at its top after closing and opening.
- **2026-12-26, README pictures made** (`63694cc24`): five pictures and one clip. The other clips are plan 118's.
- **2026-12-26, 17:18, 0.7.0 is out.** GitHub's tests were green on `experimental` and on main, the merge is `cd66fd34c`. The zip people download is, byte for byte, the one built from the tested code. The library 2026.12.25 is public in both places since 16:38.

## 14. The report

Written 2026-12-26. How each piece works in the code stands in [the developer guide](assets/117-developer-guide.md).

### What needs you

1. **Done: 0.7.0 is public** since 2026-12-26, 17:18, by your press. The new notes library went out the same afternoon.
2. **Answered 26 December: titles inside long answers stay on the roadmap,** without a version. They came in 55 of 55 answers, but the answers held slightly more wrong facts (38 against 34).
3. **Done with your yes: 486 old working copies** are gone from this PC, about 49 GB. Each was checked again first, and the notes in them are saved with the private backups.
4. **Done: you looked at 0.7.0 on the Deck** and found it fine, and the folder with your data from before the wipe is gone from it. A copy stays on this PC.

### What 0.7.0 brings

Auto and Quick in place of three settings, "Tell me more", folded long answers, a waiting line with a time, "What am I missing?", "Did it work?", small permission cards, four tabs with plain names, Two, One or no suggestion buttons, and Caveman as a character. "Knowledge base" is the library's name again.

### What the Deck showed

- **101 checks passed, 9 failed, 6 are open** when this was written ([the rows](../testing-plan-117.md)). The failures: the page steps back once while a long answer is written, finished words vanish for a moment while a power block arrives, waiting times are far too short beside a very heavy game, the page starts at its top after closing and opening (two rows), the start and end flash when you come back to the bonsAI tab, one label reads "KB: off", Auto as said below, and one Down goes to the paperclip after the focus was lost. No words are lost for good, no hidden spoiler opens. Each was accepted for 0.7.0.
- **The first day with 0.7.0** passed on a wiped Deck: installing 0.6.0 as the README says, 0.7.0 over it, and starting fresh. Your chats, notes and settings came back equal, file by file.
- **The new library works under 0.6.0 too:** 5 of 5 questions got a note, one of them a poor match.
- **Ten questions to the AI on the Deck, each asked once.** Quick kept its promise 5 of 5: at most three sentences. Auto did not fully: choices came for 1 of 3 boss and place questions, and "Show details" still says Speed, Strategy or Expert. Of the six answers a note could judge, four were right (one of them with a wrong sentence), one left out the main point, and one was wrong: to free up an SD card it says to move games onto it.
- **"How do I beat the False Knight without taking a hit?"** got no good answer in three tries. Asked on Quick in simpler words, it was right.

### What went wrong, and what it cost

- **The panel's height took the last day.** It had four faults in a row, each found on the Deck and not by the tests: a gap after a game, an empty panel after a game, the lower bar over the Ask row, and an empty panel when the menu opened on another page. The last one would have met nearly everybody. The keyboard repair that started it is worth keeping: long questions stay readable now.
- **Four ideas failed their test and were left out:** the two-part answer, steps at once, titles, and Deep. The pass line stood before the result each time.
- **I told you once that GitHub's test zip was not affected by the empty panel, without having checked.** It was. I corrected it the same evening.

### The code work

- **About 340 commits** since your go, in 785 files of code, scripts and tests. About two thirds of the new lines are tests. The full set of tests is green on the release version. Some test versions went on the Deck while their full set was still running, to save time.
- **Where the big pieces live:** the plan of an answer in `py_modules/backend/ask/answer_plan.py`, folding in `src/features/answer/fold/`, achievements in `src/features/achievements/`, the permission cards in `src/features/permissions/`, "Did it work?" in `src/features/strategy/`, and the panel's height in `src/features/plugin-shell/useQamPanelHeightGuard.ts`.
- **What was unexpected:** Steam draws bonsAI hidden while another page of the menu is in front, and puts the whole menu away when a game ends. A size read in those moments is wrong and stayed. The tests now play both, in random order.
- **What would make the next one easier:** a Deck check of "open, close, start a game, end a game, come from another page" after every change of the panel's height, and not only at the end. For you: nothing. Your quick picks kept it moving.

### Left for plan 118

The small faults on [the roadmap](../roadmap.md) (124 there and 16 about the notes), ten README clips, five small looks from board 24, and Deep.
