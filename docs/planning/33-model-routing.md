# Plan 33: which model and effort to use for what

**Status: POLICY since 2026-09-05 (D59, all five calls locked; Haiku is on a measured trial, § 4a). Helpers moved from
Sonnet 5 high to Opus 5.5 medium/low on 2026-09-26, the maintainer's call after two blind trials (§ 4b).** On 2026-12-22 the maintainer moved Opus 5.5 and Sonnet 5.5
to Opus 5.6 and Sonnet 5.6, same efforts and same list prices. No trial here has measured the 5.6 models: every result below
was measured on the model it names. The short form lives in
[AGENTS.md, 'Which model does which work'](../../AGENTS.md); this file is the evidence and the long form. A prompt-time hook hands every
implementation kickoff the short table and asks for a gentle heads-up when the session is outside it; it never blocks.

## Executive summary (plain language)

Every one of the 84 sessions since 2026-08-02 records which model ran each turn and at what effort, so this
is measured, not guessed. Three things matter:

1. **The model tier is the expensive lever, not the effort setting.** Raising Opus from high to max costs
   about 25% more per turn. Switching from Opus to Fable costs 2.5 to 3 times more per turn, and Fable 5.1
   at max writes 4.5 times more output per turn than Opus high. Eight of the ten times a session stalled on a
   usage limit, it was a Fable 5.1 max session.
2. **Cheap models did the ★ to ★★★ work fine when the cause was known.** Five Sonnet lanes shipped five
   features on 2026-08-28 that all passed on the Deck, for about $60 total.
3. **Focus and layout bugs fail on the device at every model tier.** Opus high, Opus xhigh, and the Sonnet
   lanes all shipped green-under-tests fixes that were dead on the Deck. What fixed them was measuring
   first. No model choice substitutes for that.

Checklist for this plan:

- ✅ Evidence gathered from the transcripts and commits (§ 5)
- ✅ Routing table drafted (§ 2)
- ✅ Prompt-time reminder hook installed (§ 6)
- ✅ Roadmap maintainer note added
- ✅ Maintainer review (D59, 2026-09-05: table, orchestrator, lane scope and AGENTS.md placement locked)
- ✅ Short form copied into AGENTS.md, 'Which model does which work'
- ✅ Bookkeeper helper and guard installed (2026-09-06, § 6)
- ⬜ Haiku trial: ten lookups logged in § 4a, then keep or drop

## 1. What each model costs here

Measured across every turn in every session, priced at API list rates with cache reads included. The
numbers are dollar equivalents; the account runs on a subscription, so the real limit is the usage window,
which the same ratios drive.

| Model and effort | Cost per turn | Output tokens per turn | Where it was used |
|---|---|---|---|
| Sonnet 5 high, as a lane subagent | $0.04 to $0.08 | ~170 | bug and feature lanes |
| Sonnet 5 high, main session | $0.07 | ~760 | implementing from an Opus plan |
| Opus 5 medium | $0.10 | ~680 | explanations, tooling fixes |
| Opus 5 high | $0.16 | ~760 | most of August |
| Opus 5 xhigh | $0.19 | ~970 | the refactor, the plans |
| Opus 5 max | $0.20 | ~1,100 | late August |
| Fable 5 high | $0.40 | ~1,130 | 08-22 to 08-31 |
| Fable 5.1 max | $0.45 | ~3,430 | 09-01 onward |

Plan documents written by Fable 5.1 max run 7,000 to 9,400 words (plans 30 and 31). The Opus plans for
comparable scope run 3,300 to 5,500. Planning the ★★ "one-line preset row" fix on Fable max cost about
$200 and hit a usage limit part way.

## 2. The routing table

"Plan" means: read the code, decide the approach, write the decisions and the lane briefs. "Implement"
means: write the code and tests. "Land" means: review each diff, cherry-pick, keep the docs honest.
"Deck" means: drive the device and interpret what it says.

| Work | Plan | Implement | Land and review | Deck |
|---|---|---|---|---|
| ★★★★★ and ★★★★★★ feature | Fable 5.1 max, decisions and briefs only, not a 9,000-word document | Sonnet 5.6 high lanes | Opus xhigh | Opus xhigh or the orchestrator |
| ★★★ and ★★★★ feature or bug | Opus xhigh | Sonnet 5.6 high lanes when the cause is known; Opus xhigh itself when it is not | Opus xhigh | same |
| ★ and ★★ feature or bug | none, or Opus xhigh in the same session | Sonnet 5.6 high; Sonnet 5.6 medium when the fix is mechanical; Haiku 5.5 high for a mechanical ★ fix, on trial since 2026-10-08 (§ 4d) | Opus xhigh if it touches focus or settings plumbing, else none | same |
| Focus and layout (`[focus]`, `[layout]`, `[ui]`) | Opus xhigh, **after** a device measurement | Opus xhigh with the measurement in hand; Sonnet only for a fix whose cause the measurement already named | Opus xhigh | required; no fix is done until the row passes |
| Pixel polish (dots, rings, fonts) | do not use Fable; the tools cannot see pixels | Opus xhigh with a measurement, else a human | | human eyes |
| Backend and retrieval (`[KB]`, `[ollama]`) | Opus xhigh | Sonnet 5.6 high | Opus xhigh | the eval harness, not the Deck |
| Refactor | Opus xhigh (§ 3) | Sonnet 5.6 medium lanes for moves; Opus xhigh for behavior-touching steps | Opus xhigh | after each landing batch |
| Docs, roadmap bookkeeping, plain explanations | | the `bookkeeper` helper (Sonnet 5.6 medium); every status it changes names its evidence | | |
| Read-only lookups with a checkable answer | | Haiku 4.5 on trial (§ 4a) or Sonnet 5.6 low | the caller greps to confirm | |
| Deck QA driving | Opus xhigh writes the rows and expect strings | the `deck-driver` helper (Sonnet 5.6 medium) runs rows already written | Opus xhigh reads the failures | |

Escalation rule: go up one tier only after the tier below has failed **on the device** twice with a
measurement in hand. Going up because a fix "feels hard" is what the history says does not help.

Effort on Opus: use xhigh for anything that writes code or a plan. High to xhigh costs 20% more per turn
and the refactor, the plans, and the landings were all done there. Medium is for explanations and tooling
fixes. Max on Opus bought nothing measurable over xhigh.

### 2a. Max effort and ultracode

**Max.** On Opus, max cost 5% more per turn than xhigh here and no session shows a result xhigh did not get;
use xhigh. On Fable, max is where nearly all the Fable turns ran, and it is the setting that produced the
9,000-word plans and eight of the ten usage-limit stalls. Use Fable max for exactly two things: the decision
list and lane briefs for ★★★★★ scope, where a wrong call costs more in lane rework than the plan costs; and
root-causing a bug that has already failed on the device twice with a measurement in hand. For everything
else on Fable, high is the same tier at a fifth of the output. Raise effort only when the level below has
been tried and measured, never as a default.

**Ultracode.** Ultracode is xhigh effort plus standing workflow orchestration: the session may spawn a
workflow of many agents on its own. It has run once here, on 2026-08-30, as ten Fable 5 xhigh read-only
fact checkers over plan 28 for about $62; the plan's citations came back clean and the build still missed
the mockup's shape, because checking a plan against the code is not checking it against the drawing.
Use a workflow only for read-only fan-out with independently checkable pieces: verifying every citation in
a plan, reviewing one large diff across several dimensions, auditing a batch of KB cards, running many
lookups at once. Pin the worker model to Sonnet 5 or Haiku 4.5, which brings that $62 to under $10. Do not
use it for implementation (lanes in worktrees are the right shape, and only one driver can hold the Deck),
for anything ★–★★, or as a session default, because it also forces xhigh on every turn.

## 3. Refactoring: how to break it down

The August refactor (phase 0 through step 11, 2026-08-02 to 08-05) ran on Opus xhigh at about $7 per
commit with tests green between commits and every decision written to the roadmap as a D entry. The only
problems surfaced on the device afterward (a voice install reset, "lost work" in main.py, a focus
regression), which is the same pattern as everywhere else. The refactor rules in AGENTS.md
(one refactor per commit, never mix a move with a rewrite) held up and stay.

Break a refactor into these pieces and route each one:

1. **Recon.** Produce the inventory: which files, which symbols, who imports what, which tests assert
   shape rather than behavior. This has a checkable answer, so it is lane work. Sonnet 5 high subagents,
   read-only, citing `file:line`, with `import-graph.json` and `git log -S` as the tools. The step 11
   friction test used three Opus xhigh "new contributor" agents at about $50; Sonnet would have produced
   the same file list for a fifth of that.
2. **The plan and the decisions.** Opus xhigh, one session, writing the phases and the D entries. The
   refactor plan and D1 through D15 were written this way and none needed redoing. Fable is not needed.
3. **Mechanical moves.** Extract a module, move a hook, rename, relocate tests. One move per commit, gates
   green, no behavior change. Sonnet 5 high lanes with a precise brief. Never more than three lanes on a
   refactor at once: the moves share files, and plan 32 § 4 measured that merge churn beyond five lanes
   costs more than the parallelism buys; refactors overlap more than bug lanes do.
4. **Behavior-touching steps.** Anything that changes what a function returns, a settings normalizer,
   an RPC name, or the focus registry. Opus xhigh does these itself, not a lane, because the diff needs
   judgment and the tests may need rewriting rather than moving.
5. **Landing.** Opus xhigh reviews each lane diff against the rules, cherry-picks oldest first, and runs
   all four gates on the merged tree before the next lane lands.
6. **Device check after each landing batch.** Serial, one driver. A refactor that "changed nothing" has
   regressed on the Deck before (seven regressions re-applied 2026-07-06).

Two traps the history already paid for: a lane worktree spawned 442 commits behind the branch
(2026-08-23 and 08-28), so every lane's first act is the ancestry check; and tests that asserted
implementation shape had to be rewritten, not the code contorted (docs/audit/00-phase0.md).

## 4. Subagents: does orchestrator plus Sonnet lanes work?

Yes, for cause-known work, and every failure so far was operational rather than a model problem.

| Date | Orchestrator | Lanes | What happened |
|---|---|---|---|
| 08-23 | Opus high | 8 Sonnet high | Ten bugs fixed; seven owed a Deck run. Two lanes died on the monthly spend limit. Two lanes wasted their whole run on a stale worktree base. Device results mixed: card floors passed, blank question and the advice guard failed. |
| 08-28 | Fable 5 high | 5 Sonnet high | Five ★★ to ★★★ features. All five verified on the Deck the same day. About $60 in total. |
| 08-28 | Fable 5 high | 3 (Sonnet high, Fable 5 high) | KB lanes. One lane found its base 442 commits behind and reset itself; the bookkeeping lane had to redo both fixes. |
| 08-30 | Fable 5 xhigh | 10 Fable 5 xhigh read-only fact checkers | Checked plan 28 line by line. The implementation still built the preset row the wrong shape; fact-checking a plan does not check it against the mockup. |
| 09-03 | Fable 5.1 max | 4 desk-half agents | Docs bookkeeping while another chat held the Deck. Worked; one agent died on the session limit. |
| 09-04 | Fable 5.1 max | 6 Sonnet lanes | Thirteen bugs. Lanes C, E, F passed the device first try. Lanes A, B, D (all focus bugs) needed two or three redos each. Lanes cost $237; the orchestrator about $290. |

What to keep doing:

- Lane briefs that carry the ancestry check, the file ownership, one fix per commit, and the four gates.
- Fifteen lanes at most for bug or feature work (the maintainer raised it to seven on 2026-09-28, to ten on 2026-09-29, and to
  fifteen for every session on 2026-10-11, plan 89; refactors stay at three). *Superseded 2026-09-26:* this used to say Sonnet 5 high is the right lane model. Two
  blind trials (§ 4b) ranked Opus 5.5 medium above it on quality and below it on cost, so lanes run on Opus
  5.5 medium now, low for mechanical fixes. What still holds: no model passes a focus fix without a measurement.
- The orchestrator reviews every diff against the focus law and drives the Deck serially.

What to change:

- **The orchestrator does not need Fable for a bug session.** It spent its effort reviewing diffs,
  resolving docs conflicts, and driving the Deck. Opus xhigh does all three, and the orchestrator was
  more than half the session cost on 09-04. Use Fable only when the same session also plans ★★★★★ scope.
- **Lanes should not edit the roadmap, testing rows, or the changelog.** Plan 32 had lanes move their own
  rows and the orchestrator then spent turns resolving the conflicts. Lanes return code, tests, and a
  one-paragraph report; the bookkeeping is done by the bookkeeper helper, briefed by the orchestrator, in
  one commit per landing.
- **Check the lane effort actually took.** Settled 2026-09-06: across every helper transcript on this
  machine, the bugfix-lane and feature-lane helpers (front matter `effort: high`) ran every turn at high
  (1,111 and 899 turns). The "max" turns the plan saw were general-purpose helpers with no front matter,
  which inherit the parent's effort (2,874 Sonnet turns at max, all from Fable-max parents). So the front
  matter is honored; a helper with no front matter runs at whatever the main chat runs at.
- **Do not launch lanes near a usage-limit reset.** Two lane runs on 08-23 and one on 09-03 were killed
  mid-task and had to be relaunched from scratch.

### 4a. The Haiku trial (D59 #4, locked 2026-09-05)

Haiku 4.5 is on trial for the read-only lookups above. The rule: **measure it, and if Sonnet has to step in,
drop it.** Every Haiku use gets a row here. The caller confirms the answer with a grep before acting, and a
row is a miss when the answer was wrong, incomplete, or a Sonnet or Opus agent had to redo the lookup.
Verdict after ten rows: keep it if two or fewer misses; drop it and strike this section otherwise.

| Date | Session | What it looked up | Confirmed correct? | Sonnet or Opus had to step in? |
|---|---|---|---|---|
| 2026-10-22 | Plan 99 planning (Haiku 5.5 high) | Open roadmap and manual rows | Yes, checked against the files by the owner | No |
| 2026-10-22 | Plan 99 planning (Haiku 5.5 high) | Lessons and the filming recipe | Yes; one stale conflict flagged, correctly | No |
| 2026-10-22 | Plan 99 planning (Sonnet 5.5 medium) | Release mechanics and the version bump | Yes; found the two release-robot traps | No |
| 2026-10-22 | Plan 99 planning (Sonnet 5.5 medium) | Owed items across plans 73, 94, 96, 97 | Yes | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5, six read-only lookups in parallel, about 110,000 to 145,000 tokens each) | The follow-up rule and its callers | Yes; it corrected the roadmap (the "it" rule never sees "thank you very much"); the planning chat re-read the cited lines before writing the brief | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5) | The route look's saved steps, the ticks, Clear cache and Clear all data | Yes; it corrected the roadmap (Clear cache keeps the revealed steps) | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5) | The spoiler tier on the screen side and the Settings search index | Yes; one line left unknown (which names the back end protects under Hide more), said so | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5) | The thumbs-down store, methods, tag and the Knowledge base section's place | Yes; it corrected the premise (the section is in the Ollama tab, not Settings) | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5) | The tip sheet's fields and ids, the router's word lists, the 24 blind sentences | Yes, grep-confirmed by the planning chat (fields, ids 76/110/111/125/126/154, the fixture rows) | No |
| 2026-10-25 | Plan 100 planning (Haiku 5.5) | The screenshot prompt and ask path; the pieces "Suggest as a tip" needs | Yes, the issue link and the section fields grep-confirmed; one constant left unread, said so | No |
| 2026-11-02 | Plan 102 planning (Haiku 5.5, four read-only lookups in parallel, about 100,000 to 130,000 tokens each, 15 to 25 tool calls) | The thumbs-down Undo path and the lost-focus heal's callers | Yes; it corrected the premise (nine callers, none in the reply row; the demote rows land the ring with their own helper), grep-confirmed by the session | No |
| 2026-11-02 | Plan 102 planning (Haiku 5.5) | How the strategy checklist's steps become D-pad stops, and what a second checklist shares | Yes; found the shared step spots and the shared count, and that no test covers two checklists; the session re-read the file | No |
| 2026-11-02 | Plan 102 planning (Haiku 5.5) | The answer test's case fields, scorer, summary rows and the n/a control row | Yes, every line re-read; it explained the n/a (one case, its field null) | No |
| 2026-11-02 | Plan 102 planning (Haiku 5.5) | How the picture and the running game's name reach the model; the eval's known arm; the picture models | Yes; it corrected the brief's line numbers (the game line is at 410 to 415, not 394 to 399) and the picture count (11, not 8), grep-confirmed | No |

### 4b. The lane model trial: Sonnet high, Opus low, Opus medium (proposed 2026-09-26, the maintainer's idea)

Which lane model gives the best fix per unit of usage? Nothing measured Opus low or medium as a lane yet.
First run in the release bug session ([plan 72](../../../bonsAI-workshop/planning/72-release-bug-session.md) § 3): a few tasks done two or
three ways from the same brief and start point, reviewed blind (labelled A, B, C), the best one landed.
Efficiency numbers come from a script that reads each helper's log, priced the way § 1 was.

**Verdict rule:** a cheaper model wins if its quality numbers are no worse; a dearer one must show fewer
review problems or fewer redos to earn its cost. Say plainly how many rows the verdict rests on. Screen
work (`[focus]`, `[layout]`, `[ui]`) stays out of the paired runs.

| Date | Task | Label | Model and effort | Checks green first time? | Review problems | Rounds to land | New tests fail without the fix? | Deck first time? | Tokens in / out / cache read | Turns | Tool calls | Minutes | $ at list |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-09-26 | Stop keeps the model loaded (★★) | C | Sonnet 5 high | Yes (full Python suite 1,974 green); quick check red only on the roadmap size limit, already red at the base | Blind score 18/25. Should fix: no check at all on the old "work keeps running" worry, and a docstring claim that is false for a Stop before the first word; a background thread whose only job is one log line; three functions kept that nothing calls. Its tests only intercept the named steps. Plus: the only one that fixed the second file's stale diagram | Not landed | Yes — 2 of 12 fail on behaviour | Not run | 134 / 37,193 / 6,923,533 (147,377 cache write) | 67 | 66 | 14.9 (PC to itself) | $2.13 |
| 2026-09-26 | same | A | Opus 5.5 low | Yes (1,978 green); same roadmap-size note, which it disclosed | Blind score 15/25. **Should fix, and fails the goal:** one 2-second reading 4 s after Stop, so a Stop while the model still "thinks" usually unloads anyway — the commonest Stop. Also: no owner check on the processes it measures; stale diagram left in the second file; the new-question check in the main file untested | Not landed | Its own check: 3 failed with the old unload back. Mine: the new tests cannot load without the fix | Not run | 32 / 16,125 / 928,769 (52,450 cache write) | 16 | 16 | 7.6 (shared the PC) | $0.77 |
| 2026-09-26 | same | B | Opus 5.5 medium | Yes (1,989 green); same roadmap-size note, disclosed; skipped the build step, said so | **Blind score 21/25, the reviewer's pick.** Should fix: the same stale diagram in the second file. Minor: a new question is only seen once its model call begins; a long unrelated job busy for 90 s straight would still be stopped; a test that only checks a number. Strengths: watches the worker over time, clear outcome on every path including "can't measure", keeps the owner check, fake clock with no real sleeps, tests the real Stop wiring | Not landed yet | Its own check: 9 failed with the old unload back. Mine: the new tests cannot load without the fix | Not run | 68 / 43,353 / 2,775,055 (93,658 cache write) | 34 | 40 | 16.4 (shared the PC) | $1.89 |
| 2026-10-22 (evening) | Plan 99: the changelog section (bookkeeper) | — | Sonnet 5.5 medium | running | — | — | — | — | — | — | — | — | — |
| 2026-10-22 (evening) | Plan 99: roadmap and testing sync (bookkeeper) | — | Sonnet 5.5 medium | running | — | — | — | — | — | — | — | — | — |
| 2026-10-22 (evening) | Plan 99: the guide and the README (documents helper) | — | Sonnet 5.5 high | running | — | — | — | — | — | — | — | — | — |
| 2026-10-22 (evening) | Plan 99: the cut script's new shapes (script helper) | — | Sonnet 5.5 high | running | — | — | — | — | — | — | — | — | — |

Priced at list: Opus 5.5 $4 in, $20 out; Sonnet 5 $2 in, $10 out; cache reads $0.20 per million on both (the
figures below use that; corrected wording 2026-09-28), cache writes 1.25 times the input price. The blind review itself (Opus 5.5 at the session's high effort) cost $0.82 and 2.6 minutes.

**First verdict (2026-09-26, one task, three runs — a small sample, so provisional):**

- **Opus medium gave the best fix and still cost less than Sonnet high** ($1.89 against $2.13). Sonnet's cost
  is mostly re-reading its own growing context: 67 short turns re-read 6.9 million cached tokens. Opus medium
  took half the turns. By the rule above, a model that is no dearer and scores better wins outright.
- **Opus low was the cheapest by far** ($0.77, half the time, a quarter of the turns). But its fix fails the
  task's own goal in the commonest case. Cheap only counts when the fix holds, so it does not replace Sonnet
  high for fixes that need judgment. It stays a candidate for purely mechanical work, untested so far.
- **Provisional routing change:** cause-known lanes default to **Opus 5.5 medium** instead of Sonnet 5 high,
  until more rows say otherwise. Add a row every time a lane runs; revisit after five more.
- Caveats: one task, one run per model; the Sonnet run had the PC to itself while the two Opus runs shared
  it, so their minutes are, if anything, a little high; my own "take the fix out" check could not tell the
  two Opus runs' tests apart, because their tests call new code that does not exist without the fix.

**Second trial, bookkeeping (2026-09-26).** The roadmap's own `[docs]` bug: 26 blocks on the details page that
nothing linked to, plus test rows whose status contradicted their notes. Same brief, same starting commit
(`107f83d2`), each helper in its own copy, reviewed blind. A script counted the unlinked blocks before and after.

| Date | Task | Label | Model and effort | Unlinked blocks after (of 26) | Blind score | Review problems | Tokens in / out / cache read | Turns | Tool calls | Minutes | $ at list |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-09-26 | Docs sweep | C | Sonnet 5 high (the `bookkeeper` helper as it was) | 3 — and all 3 did have a home | 14/25 | **Lost facts:** dropped headings and a sentence, reworded a note, 3 broken links in moved text; 8 open blocks linked only from an old archived plan, where nobody looks | 554 / 167,537 / 74,138,632 (381,532 cache write) | 277 | 283 | 35.0 | $17.46 |
| 2026-09-26 | same | B | Opus 5.5 low | 0 | 20/25 | Nothing lost. **Must fix:** left one test row saying "owed" though the evidence says it passed, while its closing note claimed every "owed" row was really owed; wrote that a check "passed by probe only" with nothing to support it | 126 / 37,479 / 6,855,146 (133,919 cache write) | 63 | 62 | 9.1 | $2.79 |
| 2026-09-26 | same | A | Opus 5.5 medium | 0 | **22/25, the pick** | Nothing lost. Should fix: one row's closing sentence still contradicts its new status; left one row "Done" whose notes list two owed checks | 192 / 68,001 / 17,406,367 (268,600 cache write) | 96 | 98 | 14.1 | $6.19 |

**Bookkeeping verdict:** Opus medium was best and Opus low close behind at 45% of its cost. Low's worst slip was
a claim the evidence does not support. **The maintainer's call (2026-09-26): the `bookkeeper` helper runs on Opus
5.5 low**, for the cost and speed. The guard for that slip: every test status the bookkeeper changes must name
the evidence file it rests on, and the session that briefed it spot-checks those changes before they land. Record
each bookkeeper run here; if a made-up result gets past the spot-check, move it back to medium. Sonnet 5 high was last on quality and six times the cost of Opus
low: 277 short turns re-read 74 million cached tokens.

**Long jobs.** This sweep is the long, token-heavy kind of job. Dropping from medium to low saved 55% and five
minutes, and lost two points, both on judgment calls. Rule: low when every step is the same checkable kind;
medium when steps carry decisions. Untested so far and worth a row: a low run followed by one medium review pass.

**Routing adopted 2026-09-26 (the maintainer's call, after both trials):** helpers on Opus 5.5 medium by default,
Opus 5.5 low for mechanical fixes and moves, decided by whether the fix needs a judgment rather than by stars.
The bookkeeper runs on Opus low (the maintainer's call, see above). AGENTS.md, the reminder hook, the roadmap
note and the helper settings files were updated the same day.

**Third trial, D-pad fixes on Opus high (2026-09-28, [plan 74](../../../bonsAI-workshop/planning/74-release-wave-two.md) lane 3, the maintainer's
call).** The table above sends D-pad work to Opus xhigh. The maintainer asked for one lane of D-pad fixes whose cause
the Deck had already shown to run on Opus high instead, and to measure it. No paired run (screen work stays out of
paired runs); the wave's other lanes give a rough comparison, on different work. Usage priced from each helper's log
the way § 1 was, taking each reply's largest usage count.

| Date | Task | Model and effort | Checks green first time? | Review problems | Rounds to land | New tests fail without the fix? | Deck first time? | Tokens in / out / cache read | Turns | Tool calls | Minutes | $ at list |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-09-28 | Round 1: six D-pad fixes (five ★, one ★★) | Opus 5.5 high, **run as its own session** | 5 of 6 (one file-size refusal; the lane raised that file's limit by 4 lines, with a reason) | None must-fix. Noted: one box rebuilt on a base part the repo had not used before; a new wrapper that might shift Helpful (measured on the Deck: it did not) | 1 for five fixes, 2 for the ★★ | Yes, all six | **5 of 6.** The sixth, the ★★ spoiler cover, worked for the last cover and failed for a cover at the top of the answer: the one case its own report had flagged as unmeasured | 398 / 156,042 / 51,970,640 (421,652 cache write) | 199 | 250 | ~41 of work (56 in the log) | $15.63 (first written as $26.02, see the note below) |
| 2026-09-28 | Round 2: the top cover | Opus 5.5 high, a normal helper | Yes | None | — | Yes (3 of 5 new tests; the other 2 guard its limits and were broken on purpose) | **Yes**: Up landed on the first cover and A opened it | 52 / 34,844 / 2,643,882 (98,973 cache write) | 26 | 29 | 10.5 | $1.72 (first written as $2.25) |

The rest of the wave, for comparison (different kinds of work, so only a rough guide):

| Lane | Model and effort | Bugs (commits) | Deck first time | $ at list | $ per commit |
|---|---|---|---|---|---|
| 1, the release download and licences | Opus medium | 4 (4) | Not checkable on the Deck until the release download is built | $4.99 | $1.25 |
| 2, answers and chats | Opus medium | 6 (7) | 5 of 5 checked | $5.72 | $0.82 |
| 5, back end | Opus medium | 3 (3) | 2 of 2 checked; the third cannot be made to happen on the Deck | $3.40 | $1.13 |
| 4, looks | Opus xhigh (general helper at the session's effort) | 3 (5) | 5 of 5 | about $10.70 | about $2.14 |
| 3, D-pad, both rounds | Opus high | 6 (7) | 5 of 6, then the sixth on round 2 | $17.35 | $2.48 (see below) |

**Pricing slip, corrected 2026-09-28 ([plan 75](../../../bonsAI-workshop/planning/75-sonnet-5-5-trial.md) § 10).** This trial's first write-up
priced Opus 5.5 cache reads at $0.40 per million; the list price is $0.20. Every figure in the two tables above is
re-priced from the same token counts; lane 4's log has grown since, so its figure is scaled from the ratio. The
verdict does not change.

**Verdict (provisional: one lane, six bugs, seven commits):**

- **Quality: Opus high met the Deck bar for D-pad fixes with a measured cause.** Five of six passed on the Deck
  the first time, the review found nothing that had to be sent back, and the one miss was the case the lane had
  itself flagged as unmeasured. Every lane in this wave passed the Deck at a similar rate, so these numbers do not
  separate the models; they show Opus high did not fall below the others.
- **Cost: round 1's $15.63 is not a fair number.** The app loads a new helper setting only when a session starts, so
  round 1 ran as its own session, which carries a far bigger standing context: it grew to 436,000 tokens, and
  52 million cached tokens were re-read. Round 2, a normal helper at the same setting, cost $1.72 for one hard ★★
  fix in 10.5 minutes, close to the medium lanes' cost per fix.
- **Suggestion for the maintainer (not adopted):** let D-pad fixes with a Deck-measured cause run on an Opus-high
  helper, with Opus xhigh still reviewing and landing them. Measure one more wave with Opus high as a normal helper
  from the start, to get a clean cost per fix, before changing the table.

**Fifth trial, D-pad fixes on Sonnet 5.5 high ([plan 76](../../../bonsAI-workshop/planning/76-release-wave-three.md), 2026-09-29, the maintainer's call).** Both D-pad lanes
(2 and 3) ran on Sonnet 5.5 high instead of Opus, to measure it. No paired run; screen work stays out of paired runs.

- **Result:** 11 D-pad fixes were checked on the Deck and 10 passed the first time. Lane 2: 9 of 9. Lane 3: 1 of 2. The miss was the cover walk:
  Down looped past a closed first cover, which traps the player. Neither the lane's tests nor the session's review before landing caught it,
  because the tests did not model Steam's own scroll-into-view on focus. Round 2 fixed it and passed on the Deck.
- **Compare:** Opus high passed 5 of 6 the first time in plan 74 (the third trial above).
- **Suggested, not adopted:** Sonnet high for D-pad fixes with a measured cause, provided every brief requires tests that model Steam's
  scroll-into-view and the session reviews for loops, not only for landing spots.
- **Also:** the ★★★ trap fix (lane 7) was done on Opus xhigh, per the house rule, and passed its one Deck try.
- Evidence: the plan 76 Results section and Deck blocks 2b and 3; no token or cost figures were taken for this trial.

**Plan 96 helper runs (2026-10-18, the ship-ready bug session).** One row per helper run, in the columns above; tokens, turns, tool calls, minutes and cost were not recorded for this session. Every lane landed first try except the three marked. The Deck column says "Owed" for fixes whose Deck block D was still running when this was written; the plan's progress log (§ 8) and the testing rows carry the results.

| Date | Task | Label | Model and effort | Checks green first time? | Review problems | Rounds to land | New tests fail without the fix? | Deck first time? | Tokens in / out / cache read | Turns | Tool calls | Minutes | $ at list |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-10-18 | Plan 96 lane F1: no AI installed message and button (★★) | lane F1 | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane F2: warm-up after install and the loading line (★★) | lane F2 | Sonnet 5.5 high | No: its landing crossed the Ask service's 400-line guard; the session fixed it (`75db8faf`) | Not recorded beyond the guard | 1, then a session fix | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane strategy: F4 tick kept, F19 checkboxes, F20 note | lane strategy | Sonnet 5.5 high | No: a button without the ring class; the session fixed it (`4a22a85e`) | Not recorded beyond the ring class | 1, then a session fix | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane F9: voice section refresh (★★) | lane F9 | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane models: F18 pills and F21 US spelling | lane models | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane N2: the Search tab finds bonsAI's own settings (★★) | lane N2 | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane N3: a Decky wipe counts as a fresh start (★★) | lane N3 | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane F3: first Thinking pick saved before its notice (★★) | lane F3 | Sonnet 5.5 high | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane F8: Expert's own depth rule, every mode answers each part (★★) | lane F8 | Sonnet 5.5 high | No: copy-pasted test lines; a helper fixed it (`e67c6196`) | Not recorded beyond the copied lines | 1, then a helper fix | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane install-words: F10 Cancel, F13 install words (★) | lane install-words | Sonnet 5.5 medium | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane sumup-kb: F14 sum-up toast, F15 game count (★) | lane sumup-kb | Sonnet 5.5 medium | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane host: F23 host buttons, F26 bare address (★) | lane host | Sonnet 5.5 medium | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane chip-pace: F22 pace (★★) | lane chip-pace | Sonnet 5.5 medium | Yes | Not recorded | 1 | not recorded | Owed: Deck block D runs after landing | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 tests for the session's five focus fixes (bookkeeper stand-in) | stand-in 1 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | Not recorded | Not recorded | 1 | not recorded | n/a (tests) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 tests for the chip size (bookkeeper stand-in) | stand-in 2 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | Not recorded | Not recorded | 1 | not recorded | n/a (tests) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 the ratchet clean-up (bookkeeper stand-in) | stand-in 3 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | Not recorded | Not recorded | 1 | not recorded | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block M: Expert against Speed, chip row and Ask pill measured, look check, stopped answer with no notes card | deck-driver M | Sonnet 5.5 medium (`deck-driver`) | n/a | Not recorded | 1 | not recorded | Block finished; its findings drove F8, F22 and F25 (plan 96 § 8) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block V: Ask while listening, the ring stall trigger | deck-driver V | Sonnet 5.5 medium (`deck-driver`) | n/a | Not recorded | 1 | not recorded | Block finished; F7 closed as designed, the ring stall not reproduced (plan 96 § 8) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 lane N1: the first-run popup "Where should the AI run?" (★★★) | lane N1 | Sonnet 5.5 high (`feature-lane`) | Yes, first try, after the advisor's one note | Not recorded | 1 | not recorded | Owed: row P96-N1-FIRST-RUN-POPUP | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 advisor consult on lane N1 before landing | advisor | Fable 5.1 high (`advisor`, read-only) | n/a | Answer "land it, one optional change"; taken | n/a | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 the second round's test helper (a bookkeeper stand-in; what it covered is not recorded here) | second-round tests | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | not recorded | n/a (tests) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 the first docs sweep: 21 fixes moved to Verify, N2 and N3 recorded, F7, F12 and R2 closed, the roadmap trimmed (`2d3826ec`) | paperwork 1 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | not recorded | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 the second docs sweep: the first-run popup N1 filed in Verify (`ca182958`) | paperwork 2 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | not recorded | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block D: one check per fix on build `a29f9eb0`, the Main sweep, the look check on six tabs | deck-driver D | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | not recorded | Block finished; five rows failed and were fixed in the second round (F1 button, F4 steps, F6, F11, F25 Ask pill), three could not run (F9, F10, F13), the rest passed apart from the picture answer (F5) and the two-chip pace (F22) (plan 96 § 8, `workshop:planning/assets/96-handover-D.md`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block E: the first-run popup on build `f7413dbc` and the re-checks of F1, F4, F6, F11, F14 and the Main look check | deck-driver E | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | not recorded | Block finished; the popup and every re-check passed; two findings (the new button drew light, fixed in `bba825e5`; the ring stall again with a game running, the roadmap's tenth sighting) (`workshop:planning/assets/96-handover-E.md`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 the session's own second-round fixes: F11 (`3eed8d1d`), F6 (`749897c5`), F1 (`ace86686`), F4 (`68f9c1a9`), the look check's spill rule (`331d4b56`) (★) | session | Fable high (the session itself) | Yes (the second round landed clean, plan 96 § 8, 05:40 UTC) | not recorded | 1, then one follow-up for the new button's light look (`bba825e5`) | not recorded | Yes, all five in block E (F6 for the new behaviour; two notes went to the roadmap Bugs: the ring after A, and the ring stall) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon lane spinner: F24 the thinking spinner turns with a game running (★) | lane spinner | Sonnet 5.5 medium | not recorded | not recorded | 1 (`8a06456e`) | not recorded | Yes: passed on the Deck first time, block F (row P96-F24-SPINNER) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon lane chip-twice: a long chip shows its text twice (★★) | lane chip-twice | Sonnet 5.5 high | not recorded | not recorded | 1 (`57829f6c`) | not recorded | Yes: passed on the Deck first time, block F (row P96-F22-CHIP-TWICE) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon lane findlan: Find LAN for everyone, beside the address (★) | lane findlan | Sonnet 5.5 high | not recorded | not recorded | 1 (`46e24b39`) | not recorded | Half: the popup passed; on the Ollama tab nothing showed after Search and Down skips two buttons (row P96-FINDLAN, owed again as P96-FINDLAN-try2) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon lane cancel-right: every confirm box, action left, Cancel right, ring on Cancel (★★) | lane cancel-right | Sonnet 5.5 high | No: its landing clashed on a header note with Find LAN (merged by hand by the session), and four Find LAN tests had to follow (`7e070e42`) | not recorded | 4 commits (`5d3a846b` to `24f5c300`) | not recorded | Yes for five boxes and the popup (row P96-CANCEL-RIGHT); one finding, the ring after B on the Find LAN box | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon scoping helper: the screenshot answer (read-only; note `workshop:audit/plan96-scope-screenshot-answer.md`) | scoping 1 | Sonnet 5.5 high (read-only) | n/a | not recorded | n/a | n/a | n/a (a note, nothing built) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon scoping helper: the reply-language pick (read-only; note `workshop:audit/plan96-scope-reply-language.md`) | scoping 2 | Sonnet 5.5 high (read-only) | n/a | not recorded | n/a | n/a | n/a (a note, nothing built) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon scoping helper: the ghost tab bar (read-only; note `workshop:audit/plan96-scope-ghost-tab-bar.md`) | scoping 3 | Sonnet 5.5 high (read-only) | n/a | not recorded | n/a | n/a | n/a (a note, nothing built) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon: the maintainer's answers of 2026-10-18 filed in the roadmap, testing rows and plan 96 (`3b6b206e`) (bookkeeper stand-in) | paperwork 3 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 block F docs sweep: the afternoon's Deck results filed (bookkeeper stand-in) | paperwork 4 | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon: the four Find LAN tests follow the shared two-button box (`7e070e42`) (test-fix stand-in) | test-fix | Sonnet 5.5 medium (stand-in for the `bookkeeper`) | not recorded | not recorded | 1 | n/a (tests) | n/a (tests) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block F: spinner with a game, chip twice, Find LAN, the confirm boxes, the Main look check and free-play sweep on build `24f5c300` | deck-driver F | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | n/a | Block finished; the spinner, chip-twice, the confirm boxes, the Main look check and the Main sweep passed; the Find LAN tab half failed (findings handed to a lane named findlan2) (`workshop:planning/assets/96-handover-F.md`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 afternoon lane findlan2: Find LAN keeps its search on the Ollama tab, Down reaches Test connection and Find LAN, B returns the ring to Find LAN (★) | lane findlan2 | Sonnet 5.5 high | Yes: landed first try, no rework | not recorded | 3 (`b5c3c3cb`, `9938ef18`, `bf57b0f0`) | not recorded | Yes: passed on the Deck first time, all three halves (row P96-FINDLAN-try2, block G); one surprise, Up from Find LAN, filed as a bug | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-18 | Plan 96 Deck block G: Find LAN second try on build `73738058` | deck-driver G | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | n/a | Block finished; row P96-FINDLAN-try2 passed on all three halves (`workshop:planning/assets/96-handover-G.md`, `workshop:test-evidence/plan96-P96-FINDLAN-try2.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane A0: the glossary builder reads word files by the library's own game id | A0 | Sonnet 5.5 medium (builder) | Yes | not recorded | 1, then one test fix asked by the session | not recorded | Owed: row P98-GLOSSARY-02 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lanes G1, G2, G3: 349 new glossary words (114, 98 and 137) across 37 games plus 7 more for Deep Rock Galactic: Survivor, 351 in the library | G1, G2, G3 | Sonnet 5.5 high (content) | Yes | not recorded | 1 each; G2 had one alt-form fix; the session's spot-check of one in ten against the notes found them faithful | not recorded | Owed: row P98-GLOSSARY-02 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane B: the spoiler tiers setting (D50) | B | Sonnet 5.5 high (settings) | Landed after two follow-ups: a focus entry (`74f3ad90`) and a copied test setup (`e60a0e4b`) | not recorded | 3 | not recorded | Owed: row P98-SPOILER-TIER | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane C: the thumbs-down back end (a note ranked lower, three marks, Undo) | C | Sonnet 5.5 high (back end) | Landed; one follow-up for a copied test setup (`d02228b1`) | not recorded | 2 | not recorded | Owed: row P98-DEMOTE-01 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane D: the thumbs-down screen (reasons, which-note row, Show details tag) | D | Opus 5.5 medium (screen) | Landed | not recorded | 2 rounds | not recorded | Owed: row P98-DEMOTE-01 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane H: the route look for the strategy checklist | H | Opus 5.5 medium (screen) | Landed after a look round to match the drawing and a fixed-size glyph exemption (`50f8abdc`) | not recorded | 2 | not recorded | Owed: row P98-ROUTE-01 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane I: the screenshot reading measurement, step 1 | I | Sonnet 5.5 high (measurement) | Yes | not recorded | 2 rounds | not recorded | n/a (a measurement; report `workshop:archive/research/screenshot-reading-2026-10-24.md`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane F: four long measurement jobs on this PC | F | Sonnet 5.5 medium (long measurement job) | Done; nothing to land | not recorded | 1 | not recorded | n/a (measurements) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 lane L: the wrong-subject notes rule in the back end | L | Opus 5.5 medium (back-end rule) | Landed | not recorded | 2 rounds | not recorded | Owed: row P98-NOTES-BLOCK-04 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 Deck block K0: the first Deck block on the release build | deck-driver K0 | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | not recorded | Block finished; results in the roadmap and testing rows | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 Deck block K2: the screenshot pictures for lane I | deck-driver K2 | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | 1 | not recorded | Block finished; the pictures went into lane I's set | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-24 | Plan 98 docs sweeps 1 to 3 (K0 results, lane F measurements, glossary; then the five landed features) | bookkeeper sweeps | Sonnet 5.5 medium (`bookkeeper` rules) | not recorded | not recorded | 3 | not recorded | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane T: the troubleshooting tips wording, two new tips, the router's topic words (★★★) | T | Sonnet 5.5 high | Right | Found a wrong-tip rule the brief never named (the bare word "storage" sent a Portal 2 question to the storage tips; fixed in `5943260b`) | 6 commits plus 2 follow-ups | not recorded | Row P100-TIPS-01 ran on the Deck 2026-10-26: 2 of 3 sentences reached their tip; the crash sentence passed on the retries P100-TIPS-01-try2 and P100-TIPS-01-try3 (`workshop:test-evidence/plan100-P100-TIPS-01.json`, `workshop:test-evidence/plan100-P100-TIPS-01-try2.json`, `workshop:test-evidence/plan100-P100-TIPS-01-try3.json`); the maintainer's read of the two new tips is still owed | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane P: the two prompt lines (the picture rules, the route's "Needs" part) | P | Sonnet 5.5 high | Right | One call escalated to the session (the golden fixture) | 2 commits; right first time | not recorded | Row P100-NEEDS-01 ran on the Deck 2026-10-26: UNCLEAR, no step carried a Needs line in two tries (`workshop:test-evidence/plan100-P100-NEEDS-01.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane F: a thank-you or a junk phrase is not a follow-up | F | Sonnet 5.5 high | Right | not recorded | 2 commits | not recorded | Row P100-THANKS-01 ran on the Deck 2026-10-26: the reply half failed (52 and 65 words); the fix passed on the retry P100-THANKS-01-try2 (`workshop:test-evidence/plan100-P100-THANKS-01.json`, `workshop:test-evidence/plan100-P100-THANKS-01-try2.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane R: the route look's revealed steps saved with the ticks | R | Sonnet 5.5 high | Right | One test at the wrong level, replaced by the advisor's | 3 commits | not recorded | Row P100-ROUTE-SAVE-01 ran on the Deck 2026-10-26: passed for the save and for the file after Clear cache (`workshop:test-evidence/plan100-P100-ROUTE-SAVE-01.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane V: Hide more reaches the screen's cover rule | V | Sonnet 5.5 high | Right | The advisor found two missing files | 2 commits | not recorded | Row P100-HIDE-MORE-SCREEN-01 ran on the Deck 2026-10-26: UNCLEAR, no cover was drawn in four tries (`workshop:test-evidence/plan100-P100-HIDE-MORE-SCREEN-01.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lanes N1 to N4: 51 enemy and item notes for Baldur's Gate 3 (7), GTA San Andreas (15), The Sims 4 (15), Portal 2 (14) | N1, N2, N3, N4 | Sonnet 5.5 high | Right; every sentence sourced | not recorded | 4 lanes, plus 4 sidecar hygiene follow-ups | not recorded | Row P100-FOUR-GAMES-01 ran on the Deck 2026-10-26: Portal 2 passed; GTA failed twice, then passed on P100-FOUR-GAMES-01-try3; The Sims 4 and Baldur's Gate 3 were measured (`workshop:test-evidence/plan100-P100-FOUR-GAMES-01.json`, `workshop:test-evidence/plan100-P100-FOUR-GAMES-01-try3.json`); also the maintainer's read of the Baldur's Gate 3 notes | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane X: seven AI measurements on this PC | X | Sonnet 5.5 medium | Right | Caught that the test fixture had been overwritten mid-run | 7 measurements | not recorded | n/a (measurements) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane U: the thumbs-down follow-ups and the "Lowered notes" row with Clear (★★) | U | Opus 5.5 medium | Right | Advisor read before and after | 4 commits | not recorded | Row P100-LOWERED-01 ran on the Deck 2026-10-26: passed (`workshop:test-evidence/plan100-P100-LOWERED-01.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane J: "Suggest as a tip" (★★★★★) | J | Sonnet 5.5 high | Right | Security and advisor reads clean | 5 commits | not recorded | Row P100-SUGGEST-01 ran on the Deck 2026-10-26: passed; the maintainer's eye on the line's wording is still owed (`workshop:test-evidence/plan100-P100-SUGGEST-01.json`) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 lane Q: 102 blind questions for the new notes | Q | Sonnet 5.5 medium | Two slips | The label test read only the seed; ten names lost their bracketed part (the session's slip in passing them on) | 102 rows | not recorded | n/a (test questions) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 docs sweeps (four) | bookkeeper | Sonnet 5.5 medium (`bookkeeper`) | Right | not recorded | 4 sweeps | not recorded | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-10-25 | Plan 100 Deck blocks L0, L1, L2 | deck-driver | Sonnet 5.5 medium (`deck-driver`) | n/a | not recorded | L0 run right; L1 and L2 could not run (no rig tools in the session) | not recorded | Block L0 finished; L1 and L2 owed | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 K0: the pre-go audit of the knowledge-base roadmap, D139, 15 testing rows, roadmap.md trimmed under its ceiling (★) | K0 (bookkeeper) | Sonnet 5.5 medium | Right | Two corrections from the session after the brief: the search figures it was given were the earlier run's, and its count of thin games was wrong by the data; both fixed before the commit | 1 commit (`0f799211` landed) | not recorded | n/a (documents) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane C: after Undo the panel asks the window for focus; Down from the notes block no longer dies (★★) | C | Opus 5.5 extra-high | Right | Its first commit probably would not cure the Deck; it showed in a test that the press that dies is one hop later, and a second round fixed that (the advisor read both) | 2 commits (`1d262a94`, `8ce44695`) | Yes: both tests fail without the change | Landed, Deck check owed: row P102-UNDO-FOCUS-01 (the baseline P98-DEMOTE-01-game-try2 could not run on 2026-11-03) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane D: the picture question's shape and the picture-model sweep (★★) | D | Sonnet 5.5 high | Right | Rule met in one shape; the place on screen is named less often (29 and 30 against 52 and 53 in a hundred), so the maintainer confirms or reverts | 2 commits (`71389e3f`, `d755670b`) | not recorded | Landed, Deck check owed: row P102-PICTURE-01 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane E: the crowding read (a report, no commit) | E | Sonnet 5.5 high | n/a | None; found the facts-kept drop mostly noise and one real cause in the search, and a measurement bug (samples not independent) | no commit | n/a | n/a (PC read) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane F: deeper answer checks, the ten-reply sample (★★★) | F | Sonnet 5.5 high | No on the first landing: the Python set failed once under load (it passed alone, 3,337 tests) | Later a guard test met a Doom 64 note named "Pain elemental"; the lane's sixth commit (`98c3ffab`) moved its case to the Prowler | 6 commits (`9070dead`, `b2828192`, `8c40311d`, `4b1ea742`, `63afa366`, `98c3ffab`) | Yes | n/a (PC test) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane G: the card-style measurement (a report and a patch, no commit) | G | Sonnet 5.5 high | n/a | None; a tie (48 of 90 against 44 of 90) while the same library swung 18 points between runs | no commit | n/a | n/a (PC measurement) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane H: the "can't find my PC" tip and the router's word pairs (★) | H | Sonnet 5.5 medium | Right | Asked for a fourth commit so an in-game "computer terminal" question cannot reach the tip | 4 commits (`c4d7c54a`, `82a08ad8`, `6a9e7b0a`, `943b0f86`) | Yes | Landed, Deck check owed: row P102-FINDPC-01 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane I: thirty questions only the meaning search can answer (★★) | I | Sonnet 5.5 medium | Right | None; every row proved to get zero word-search hits on its note | 1 commit (`affaead1`) | n/a (test rows) | n/a (PC test) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane J: the mod-knowledge sources and licences (a report, no commit) | J | Sonnet 5.5 high | n/a | None | no commit | n/a | n/a (research) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lanes N5 to N12: enemy and item notes for eight games (118 notes) (★★★★) | N5 to N12 | Sonnet 5.5 high | Mostly: the Python set stopped N7's and N10's landings (N10 on lane F's guard test); the FOSS reviewer found phrases without a quote and, in the Paper Mario file, five story-spoiler risks, all fixed by the lanes before landing | see the review cell | 40 commits in all (N5 5, N6 5, N7 4, N8 5, N9 5, N10 5, N11 6, N12 5; tips `5b0ebf02`, `0e0de2da`, `df5c3fec`, `db539690`, `6cb02fde`, `50a63bd1`, `83f16b05`, `dc63a4f7`) | n/a (notes) | Landed, Deck check owed: row P102-THIN-GAMES-01, and the maintainer's read | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane Q2: 236 blind questions for the new notes (★★) | Q2 | Sonnet 5.5 medium | Right | Its first commit clashed with lane I's rows in the same fixture (both appended at the end); resolved by the session | 9 commits (to `76f3619d`; the fixture holds 936 questions) | n/a (test rows) | n/a (PC test) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 lane X2: the before-and-after measurements on this PC (reports, no commit) | X2 | Sonnet 5.5 medium | n/a | None; first half done 2026-11-02 (blend 90.8, meaning alone 92.2, word alone 85.6; facts kept 71.2 against 67.2 with nothing changed); second half 2026-11-03 on the final library (628 questions: blend 92.5, meaning alone 92.4, word alone 85.0; 23 of the 30 meaning-only questions rescued by the blend; facts kept 68.9) | no commit | n/a | n/a (PC measurement) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-02 | Plan 102 Deck block R0 (2026-11-03): setup, smoke, the Needs line, Hide more on Brotato, the route steps, the Undo baseline | deck-driver (R0) | Sonnet 5.5 medium (`deck-driver`) | Setup and smoke passed | Two new bugs found (a cover under Default; the Copy icon skip); three rows could not run after Steam's suspend overlay stuck over Home | 1 block | n/a | Block R1 has not run | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 blind test-question writers: five helpers, 622 rows | Q lanes | Sonnet 5.5 medium | not recorded | Two rows of 622 needed a change after landing (a troubleshooting word in a strategy question; a subject that later gained a note). **Keep.** | not recorded | n/a (test rows) | n/a (PC test) | about 95,000 each | not recorded | not recorded | 3 to 4 each | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 note writers: twenty-one notes files | N lanes | Sonnet 5.5 high | not recorded | Facts right after one checker round, but "own words" failed on eight files (the wiki's sentence with words trimmed; Nintendo's trophy text copied in nine notes) and one file failed two synonym passes. The fix that worked was a rule, not a model: write from a fact list. **Keep, with that rule in the first brief.** | not recorded | n/a (notes) | Deck row owed: P103-NOTES-23-01; could not run, the Deck was asleep | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 a separate checker and a licence reviewer for each batch of notes | checkers | Sonnet 5.5 high | not recorded | Each found things the other could not (the checker: facts beyond the quote; the reviewer: closeness to the source and game text). **Keep both.** | not recorded | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 lane M: corrections to older notes against their pages (one helper, thirteen sentences, one item rightly left alone) | M | Sonnet 5.5 medium | not recorded | **Keep.** | not recorded | n/a (notes) | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 lane C1: the suggestion chip order | C1 | Sonnet 5.5 high | not recorded | Built the feature and stopped correctly when it needed a file outside its list, then needed one fix-forward for a frozen call shape it had not looked for. **Keep; the brief should name the seam test.** | one fix-forward | not recorded | Deck row owed: P103-CHIP-ORDER-01; could not run, the Deck was asleep | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 lane V3: a versus note outranked the note a question needs (four commits) | V3 | Sonnet 5.5 high | Every check green on the tip | Found the cause by measurement, tried and rejected two simpler fixes with numbers, stayed inside thirty lines. **Keep.** | not recorded | not recorded | Deck row owed: P103-VERSUS-01; could not run, the Deck was asleep | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 lane F1 (the answer screen's D-pad) and lane F2 (the starter box) | F1, F2 | Opus extra-high | Both landed on the first landing | F1 needed two additions the second opinion found for the out-of-focus page. **Keep, with the second opinion.** | not recorded | not recorded | Deck rows owed: P103-CHECKLIST-COPY-01, P103-DETAILS-STRIP-01, P103-STARTER-BOX-01; could not run, the Deck was asleep | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 the second opinion: three consults (the briefs before go; the crowding numbers; the D-pad change) | advisor | Fable at max | n/a | Each consult changed what landed. **Keep.** The session's own slip is also evidence: fifteen helpers started at once filled a five-hour window in under half an hour; read the counters before every batch. | n/a | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 Deck driver: three blocks | deck-driver | Sonnet 5.5 medium (`deck-driver`) | not recorded | Three blocks; the first froze the Deck by asking a picture question over a heavy game, which the runbook allowed. The runbook, not the model, was wrong. | not recorded | n/a | Blocks D1, D2, D3, DP and DR did not run: the Deck was asleep from about 01:10 EST on 2026-11-10 | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-09 to 2026-11-10 | Plan 103 the bookkeeper: four sweeps and the end audit | K0 to K3, K9 | Sonnet 5.5 medium | Each landed on the first try | **Keep.** | not recorded | n/a (documents) | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 note writers and fixers: Half-Life 2, Black Mesa, fifteen versus notes, older notes against their pages, twelve older files cleaned, empty "Weak points" lines | N1, N2, V5, M1, M2, S1 to S4, W1 | Sonnet 5.5 high | Yes, except M2: a credit row lacked its read date and the build refused it (fixed within twenty minutes) | One to three fix rounds each after a separate checker and the licence reviewer | 1 to 4 | n/a (notes) | Yes: the Half-Life 2 and Black Mesa notes, the three games plan 103 missed (20 of 20) and the versus notes all attached on the Deck | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 search and answer lanes | V4, H1, H2, R1, L1, L2, M3 | Sonnet 5.5 high | Mostly; L2 passed every gate but broke the PC's measuring scripts (an import only the Deck has; the full test set passed on other tests' stand-ins); fixed in one round | H1, R1 (two more versions) and L2 landed switched off on their numbers; M3's commit that also told the AI was dropped because it contradicted the maintainer's call | V4 2, R1 3, L2 3, M3 2 | Yes where stated | V4: no on the first Deck check (a versus note third), yes after the fix; M3 yes | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 screen and D-pad lanes | F1, F2, G1b | Opus 5.5 extra-high (F1, F2), Opus 5.5 high (G1b) | Yes | The second opinion asked F1 for one more change (two scrolls could fight with the page out of focus); F2 did a matching change and a second round for two bugs it found | F1 2, F2 3, G1b 2 | Yes: each named the tests that fail without it | Yes, every row on the external screen; Show details reopened is still owed for the Deck's own screen | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 tooling and small fixes | T1 to T4, C2, B1, B2, G1, M4, M10 | Sonnet 5.5 high (T1, T2, C2, B1, G1, M4), Sonnet 5.5 medium (T3, T4, B2, M10) | Yes | M4's premise was wrong (the missing confirm box was removed on purpose in plan 87) and it stopped at the right place; M10 found half its job already done | T1 2, C2 2, G1 2, others 1 | Yes where stated | T1 and C2 failed their first Deck checks and passed after one round each | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 measurements and blind questions | X0, X1, X2, Q1 to Q3 | Sonnet 5.5 medium | n/a | None; X1 could not explain a jump that came from T2's new counting | no commit (X), 1 each (Q) | n/a | n/a (PC) | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 the second opinion: six consults | advisor | Fable at max | n/a | Every consult changed what landed or what ran next (consult 3 gave the fourth crowding try; consult 4 one F1 change). Consult 4 failed twice on server overloads and answered on the third try. **Keep.** | n/a | n/a | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 Deck drivers: blocks D0a to DR, fourteen runs | deck-driver | Sonnet 5.5 medium | n/a | Two ran out of working memory on big tool replies; small page reads fixed it. Three runbook mistakes were the session's, not the drivers' (the memory limit's meaning, a "warns again" step, two Black Mesa examples that older notes cover) | n/a | n/a | No driver passed a check that should fail | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-11-14 to 2026-11-16 | Plan 104 the bookkeeper: five sweeps and the end audit | K0 to K3b, K9 | Sonnet 5.5 medium | Each landed on the first try | Two corrections from the session each time it got one wrong instruction (house rule 4 against the list; a hash that changed on landing) | 1 each | n/a (documents) | n/a | not recorded | not recorded | not recorded | not recorded | not recorded |

**Plan 102 (2026-11-02 to 2026-11-03, the knowledge-base wave five).** One row per Sonnet or Opus lane. **Effort check:** every lane reported running at the launcher's default effort rather than the helper file's, so the effort column of the file is not what ran. The four Haiku lanes (A, B, M1, M2) and M3 are logged in [section 4d](#4d-the-haiku-55-trial-2026-10-08-the-maintainers-idea). **End of the night (2026-11-03):** 24 lanes in all: K0, A to H, J, N5 to N12, I, Q2, X2 and M1 to M3. Nineteen landed code, data or test commits, K0 and the two bookkeeper sweeps landed documents, and E, G, J and X2 handed back reports. Between tip `46475a55` and the audit the branch gained 100 commits: 73 touched code, data, tests or scripts and 27 were documents only (the session's plan, log and runbooks, K0 and the sweeps). **Every helper reported running at the launcher's default effort, not the effort its helper file sets** (low, medium or high), so the effort column is not what ran. The Deck driver ran block R0 on 2026-11-03; block R1's results come in a later sweep.

**Plan 100 (2026-10-25, the knowledge-base finish night).** Lane W (Haiku 5.5 high, one commit after one message) and lane Y (Haiku 5.5 high, one commit, right) are logged in [section 4d](#4d-the-haiku-55-trial-2026-10-08-the-maintainers-idea). **Effort check:** three lanes (T, U and one bookkeeper) reported running at "low" effort although their helper files set medium or high; whether the launcher honours the front-matter effort is unverified.

**Update 2026-10-18 (plan 96 docs sweep, after Deck blocks D and E):** the "Owed" cells in the lane rows above were written before the Deck blocks ran. First Deck result per lane, from the testing rows (P96-*): passed first time in block D were lanes F3 (once the notice opens), F14 (greyed in a new chat, block E), F15, F18 (one Qwen row not listed), F19, F20, F23, F26, N2 and N3 (help chip UNCLEAR there), and the picker half of F5 and F16; F1 (no button drawn), F4 (steps unreachable), F6, F11 and the Ask pill failed in block D and passed after the second round in block E; F2 passed for its loading line (the warm-up half is owed); F22 passed for size and its pace is the maintainer's eye; F8's first try failed before its fix and the second try is owed; F9, F10 and F13 could not run (they need a Deck without the voice engine or Ollama); N1 passed in block E.

**Plan 113 helper runs (2026-12-22, tests for what nothing held).** One row per lane, in the columns above. All landed with no code follow-up from the helper, all five together, with the full check green.

| Date | Task | Label | Model and effort | Checks green first time? | Review problems | Rounds to land | New tests fail without the fix? | Deck first time? | Tokens in / out / cache read | Turns | Tool calls | Minutes | $ at list |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 2026-12-22 | Plan 113 lane A: tests for the title bar and Down into the chat (3 commits) | lane A | Sonnet 5.6 high | Full check green on the landing | The session edited the opening note (plan number taken out) | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-12-22 | Plan 113 lane B: paperclip menu and Search typing tests (2 commits) | lane B | Sonnet 5.6 high | Full check green on the landing | The session edited the opening note (plan number taken out) | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-12-22 | Plan 113 lane C: Permissions walk and update box tests (2 commits) | lane C | Sonnet 5.6 high | Full check green on the landing | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-12-22 | Plan 113 lane D: where the highlight starts, the third Left, the ring after an answer (3 commits) | lane D | Sonnet 5.6 high | Full check green on the landing | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded | not recorded |
| 2026-12-22 | Plan 113 lane E: five older tests put right (5 commits) | lane E | Sonnet 5.6 high | Full check green on the landing | The session fixed one wrong key in a stand-in reply and one note (`26ca338fb`) | not recorded | not recorded | not recorded | 285,171 total (split not recorded) | not recorded | 71 | 32 | not recorded |

**Plan 114 helper runs (2026-12-23).** One row per helper or group. Cost and time were not recorded.

| Lanes | Model and effort | What is known |
|---|---|---|
| GH, YS, SA, CS, RD, LC, WD, AW, HK, GS+MQ, UC | Sonnet 5.6 high | First change cleared by the auditor |
| FN | Sonnet 5.6 high | Auditor asked one change, on the paperclip menu |
| UR | Sonnet 5.6 high | Auditor asked one follow-up |
| TH | Opus 5.6 medium | Auditor asked four changes: real complaints lost their help |
| SM | Opus 5.6 medium | Waits for its second reader |
| ST, MN | Opus 5.6 medium | First change cleared by the auditor |
| DK, the drawing | Opus 5.6 medium | No auditor reading recorded here |
| FR | Opus 5.6 medium | Landed nothing on purpose: it kept 48 of 48 good notes but would have cost 41 of 183 ordinary questions their note |
| KS (slider ring) | none | Not needed |
| Bookkeeping | Sonnet 5.6 medium | n/a (documents) |
| Second opinions | Opus 5.6 max | n/a |

**Plan 118 helper runs (2026-12-26 and 27).** The trial: each helper thinks one step harder than in plan 117. The maintainer has not ruled on it; [the plan's report](118-bugs-first-and-settings-by-asking.md#12-the-report) reads the numbers.

**How it is counted.** Minutes, tokens and tool calls are as the session noted them at the first report ("-": not noted). "In all", the biggest prompt and dollars at list price are counted from each helper's log by the session's counting script (`count_runs.py` in its scratch folder), on 27 December at about 08:10 (packages 47 to 52 at about 09:50 and 53 to 56 at about 14:30, 53 and 56 again at about 15:30 after they were sent back, their first-report columns not noted), repairs and follow-ups included. Package 57 was sent back by the second reader and is at work again: it is left out of every count here. "Sent back" means the session, a second opinion or the Deck asked for a repair of the package's own piece, also when a fresh helper did it; a missed bar counts; a further job on the same package does not. Left out are the readers, writers, checkers, second opinions, Deck drivers and bookkeepers. "On the Deck" names rows of [the testing page](../testing-plan-118.md).

**At the end.** Sent back: 25 of 49 packages (51 percent); of 61 builder runs, with 57 left out, that is 41 in 100. Counting the joint repair of the covers (1 and 2) once, 24 of 48. Sent back since the count at 09:50: 49 (the Deck: a pop-up nobody could read) and 51 (second opinion: pairs of bosses, typed spellings), both mended by the session, so no helper cost is in them; 53 (second reader: three rare holes) and 56 (the Deck: two highlight rows of the last build), sent to their builders. Per package, repairs and second jobs included: Sonnet middle 4.8 dollars (average 5.0, 37 packages), Opus middle 6.2 (average 7.3, 12 packages), all middle 5.0 (average 5.6). The covers' joint repair is split between 1 and 2. All 105 helpers of the session up to about 15:30: 481 dollars, of which the 61 builder runs 283 (the ones still at work only in part). Work after about 15:40 is in none of these numbers.

Plan 117, to set beside it: 15 of 50 builders sent back; per piece Sonnet middle 3.0 dollars (average 3.7), Opus middle 7.1 (average 9.1), all middle 4.2 (average 6.1).

**Missed on the Deck at the first try:** 17 of 124 rows that ran (about 1 in 7), the same rate as plan 117. Counted from the evidence files: test build 1, 1 of 17; the sheet for build 2, 12 of 64 (one of them a finger half only; the late ones ran on builds 4 and 5); build 3, 1 of 9 new rows; build 4, 0 of 4 new rows; build 5, 3 of 24 new rows; build 7, 0 of 6 new rows (T6-REOPEN-OWN ran half and passed that half). Five more were unclear and are not counted as misses; the session also counted T2-DETAILS, T2-PLACE and T5-CHARACTER as passed where the evidence file says unclear, and T6-AGAIN as passed with its Stop unclear. Second looks at a mended row are left out (21 ran, 6 missed; T6-NEWEST and T6-NOTE missed on build 7 and both passed on build 8). With the four second looks of build 7 counted as well it would be 19 of 128, also about 1 in 7.

| Package | Model and effort | Minutes | Tokens | Tool calls | Minutes in all | Biggest prompt | $ at list | Sent back | On the Deck |
|---|---|---|---|---|---|---|---|---|---|
| 1 power line | Sonnet 5.6 extra-high | 48 | - | - | 64 | 354k | 5.08 | **yes** | T2-POWER passed |
| 2 cover marks | Sonnet 5.6 extra-high | 90 | - | - | 98 | 431k | 7.12 | **yes** | T2-MARKS, -LOOSE failed, mended |
| 1 and 2, repair by a fresh helper (the covers) | Sonnet 5.6 extra-high | - | - | - | 55 | 381k | 5.65 | (repair) | T2-MARKS, -LOOSE failed |
| 3 live screen | Opus 5.6 high | 39 | 281k | 65 | 83 | 320k | 8.83 | **yes** | T2-LIVE passed, T2-JUMP failed |
| 4 broken choice lists | Sonnet 5.6 extra-high | 54 | 339k | 138 | 85 | 413k | 7.35 | **yes** | T2-LISTS passed |
| 5 status marks | Sonnet 5.6 extra-high | 35 | 278k | 85 | 92 | 353k | 5.61 | **yes** | T2-STATUS passed |
| 6 names of bosses | Opus 5.6 high | 30 | 262k | 54 | 36 | 259k | 4.12 | yes, one repair after the second opinion, done by 29's helper | not yet |
| 7 question box | Opus 5.6 high | 65 | 283k | 70 | 109 | 354k | 12.42 | **yes** | T2-KEPT, -ASK-CLOSE, -PICTURE, -MIC, -CRASH-TWO passed |
| 8 crash and boss words | Sonnet 5.6 extra-high | 24 + 10 | 267k | 96 | 41 | 264k | 3.26 | **yes** | T1-AUTO passed |
| 9 Deck or game | Sonnet 5.6 extra-high | 11 + 6 | 203k | 66 | 34 | 275k | 3.72 | **yes** | T1-HOT heat tip, T2-POWER-REAL passed |
| 10 what a chat remembers | Opus 5.6 high | 23 | 204k | 40 | 28 | 201k | 2.83 | no | not yet |
| 11 what the AI is told | Sonnet 5.6 extra-high | - | - | - | 56 | 397k | 5.19 | **yes** | T2-WATTS passed |
| 11b, repair by a fresh helper | Sonnet 5.6 high | - | - | - | 23 | 213k | 1.91 | (repair) | T2-WATTS passed |
| 12 mods | Sonnet 5.6 extra-high | 25 | 247k | 77 | 35 | 242k | 2.61 | **yes** | not in the build |
| 13 lost focus | Opus 5.6 high | 40 | - | - | 49 | 288k | 4.32 | no | T2-SLIDERS, -ONE-COVER passed; -REASONING failed |
| 14 box row and menus | Opus 5.6 high | 45 | - | - | 58 | 328k | 6.52 | no | T2-STOP-DOWN, -PAPERCLIP passed; -ACCENT failed |
| 15 reading place | Opus 5.6 high | 28 | - | - | 28 | 228k | 3.00 | no | T2-FINGER passed, -COME-BACK unclear |
| 16 step card, fast presses | Opus 5.6 high | 27 | 254k | 46 | 38 | 288k | 4.35 | no | T2-DOUBLE, -LOW-MEMORY, -CRASH-FAST passed; -STILL-STUCK could not run |
| 17 Search rows | Sonnet 5.6 high | 34 | 277k | 87 | 40 | 273k | 2.71 | no | T1-SEARCH, T1-ONE-STOP passed |
| 18 AI tab, plain words | Opus 5.6 high | 33 | 403k | - | 33 | 400k | 7.44 | **yes** | T2-SILENT, -BROKEN, -PC-DEAD, -PC-COPY passed; repair downloads |
| 18b smaller failure spots | Sonnet 5.6 high | 33 | 319k | - | 43 | 314k | 4.10 | (second job) | T2-NOTE passed |
| 19 Show details | Sonnet 5.6 high | 25 | - | - | 38 | 215k | 1.62 | no | T2-OLD-CHAT passed |
| 20 small looks | Sonnet 5.6 high | 30 | - | - | 42 | 264k | 2.81 | no | T2-SIX passed |
| 20b small looks, second part | Sonnet 5.6 high | 22 | 288k | - | 32 | 283k | 2.56 | (second job) | T2-UPDATE-FRAME passed |
| 21 waiting times | Sonnet 5.6 high | 10 | 167k | 52 | 15 | 163k | 1.27 | no | T1-WAIT-LIGHT, -NEW, -FIRST passed |
| 22 suggestion buttons | Sonnet 5.6 extra-high | 34 | 300k | 98 | 39 | 295k | 3.24 | no | T1-BUTTONS passed |
| 23 pictures | Sonnet 5.6 extra-high | 6 | 148k | 43 | 6 | 144k | 1.05 | no | T2-HOME-PICTURE passed |
| 23b the picture sign | Sonnet 5.6 extra-high | 14 | 333k | 107 | 24 | 329k | 3.73 | (second job) | T2-SIGN failed |
| 24 highlight comes back | Opus 5.6 high | 15 | 257k | 44 | 43 | 343k | 5.85 | no | T1-RENAME, T1-LANGUAGE passed |
| 26 honest lines | Sonnet 5.6 extra-high | - | - | - | 29 | 420k | 5.95 | **yes** | not yet |
| 27 which game is meant | Sonnet 5.6 extra-high | 24 | 334k | 94 | 29 | 328k | 3.67 | no | T2-TROLL passed |
| 28 words of the notes | Sonnet 5.6 extra-high | 70 | - | - | 78 | 364k | 6.32 | no | not in the build |
| 29 story endings | Opus 5.6 high | 27 + 40 | 232k | - | 114 | 366k | 16.30 | **yes** | T2-ENDING passed |
| 30 the Proton folder | Sonnet 5.6 extra-high | 13 | - | - | 43 | 380k | 5.81 | **yes** | T2-FOLDER failed, then T3-FOLDER passed |
| 31 Kids lock, summing up | Sonnet 5.6 high | 24 | 277k | 62 | 27 | 274k | 2.23 | no | T1-SUM-UP, T1-KIDS passed |
| 32 board 24's looks | Sonnet 5.6 high | 36 | 234k | 71 | 41 | 231k | 2.20 | no | T1-LOOKS failed on one part |
| 32b five small looks from the Deck | Sonnet 5.6 high | 15 | 205k | - | 25 | 202k | 1.77 | (second job) | T2-DEVELOPER passed; -GRAY failed |
| 34 three missing tests | Sonnet 5.6 high | 3 | - | - | 8 | 157k | 1.02 | no | nothing to see |
| 37a settings, the matching | Sonnet 5.6 extra-high | 32 | - | - | 41 | 286k | 2.89 | **yes** | not in the build |
| 37a, the one more try | Sonnet 5.6 extra-high | - | - | - | 16 | 232k | 2.15 | (repair) | not in the build |
| 30b the folder really in use, by a fresh helper | Sonnet 5.6 high | 5 | 129k | - | 25 | 125k | 0.78 | (repair) | T3-FOLDER, -OLDER, -LEFT passed |
| 33 tests that reach the PC's own AI | Sonnet 5.6 extra-high | 24 | 343k | - | 35 | 336k | 4.51 | no | nothing to see |
| covers without a name | Sonnet 5.6 extra-high | - | - | - | 83 | 414k | 6.25 | **yes** | T3-LOOSE, -TEN, -ALDUIN, -SAFETY passed |
| covers without a name, repair by a fresh helper | Sonnet 5.6 extra-high | - | - | - | 78 | 446k | 8.04 | (repair) | the same rows |
| 41 three finds, the new chat | Sonnet 5.6 extra-high | 23 | 468k | - | 43 | 463k | 6.02 | no | T3-NEW-CHAT, -WHILE passed |
| 42 a repair downloads no models | Sonnet 5.6 high | 14 | 238k | - | 24 | 235k | 1.90 | **yes** | T3-CHECKING failed on one half |
| 43 five small misses | Sonnet 5.6 extra-high | - | - | - | 32 | 347k | 3.51 | **yes** | T4-SIGN passed, -ACCENT good enough; -REASONING, -WORDS failed |
| 44 names however written | Sonnet 5.6 extra-high | - | - | - | 40 | 357k | 5.53 | **yes** | T4-NAMES passed |
| 44b, after the second opinion, by a fresh helper | Sonnet 5.6 high | - | - | - | 30 | 207k | 2.17 | (repair) | T4-NAMES passed |
| 45 status line and marks | Sonnet 5.6 extra-high | - | - | - | 43 | 398k | 5.74 | no | T4-STATUS, -TITLE, -MARKS, -ROW-FRAME passed |
| 46 a press on "Checking...", by a fresh helper | Sonnet 5.6 high | - | - | - | 14 | 112k | 0.44 | (repair) | T4-CHECKING passed |
| 47 X line, plain maths, picture sentences | Sonnet 5.6 high | - | - | - | 41 | 288k | 3.05 | no | T5-X-LINE, -MATHS, -PICTURE-LINE, -TIP-NAME passed |
| 48 hidden words, five small holes | Sonnet 5.6 extra-high | - | - | - | 52 | 392k | 6.19 | **yes** | T5-BOX, -SPY, -CLOSING, -STRAY, -DRAWING passed |
| 49 words and real errors | Sonnet 5.6 high | - | - | - | 55 | 376k | 4.82 | **yes** | T5-PC-LINE, -UPDATE-WORDS, -MODEL-WORDS, -TEN passed; -ERRORS failed, mended |
| 50 chats and asking | Sonnet 5.6 high | - | - | - | 23 | 327k | 3.74 | no | T5-MODE, -CHARACTER passed; -NO-GAME failed on the third question |
| 51 names inside note titles | Sonnet 5.6 extra-high | - | - | - | 37 | 356k | 4.96 | **yes** | T5-DOOPLISS, -DOOPLISS-NAMED, -THREE passed |
| 52 the slide and the short meaning, a repair of 43 by a fresh helper | Opus 5.6 extra-high | - | - | - | 28 | 300k | 4.69 | (repair) | T5-REASONING, -WORDS passed |
| 53 words after a cover in a list | Sonnet 5.6 extra-high | - | - | - | 96 | 413k | 7.18 | **yes** | not in 0.7.1 |
| 54 six small finds | Sonnet 5.6 high | - | - | - | 29 | 344k | 3.66 | no | not in 0.7.1 |
| 55 the covers comparison into the repo | Sonnet 5.6 high | - | - | - | 47 | 298k | 3.02 | no | nothing to see |
| 56 lost highlight, unreadable note end | Opus 5.6 extra-high | - | - | - | 58 | 343k | 7.35 | **yes** | T6-NEWEST, -NOTE failed, mended, then passed |

### 4c. The Sonnet 5.5 trial (2026-09-28, the maintainer's idea)

Five settings (Sonnet 5.5 low, medium, high; Opus 5.5 low, medium) each did the same five jobs, reviewed blind:
a simple fix, a fix needing judgment, a feature, a bookkeeping replay and a Deck check list. Full tables in
[plan 75](../../../bonsAI-workshop/planning/75-sonnet-5-5-trial.md). In short: Sonnet 5.5 no longer runs up cost the way Sonnet 5 did; Sonnet high
scored best overall (82 of 100) and Opus medium next (81); only those two passed the judgment job; no Deck run
passed a check that should fail. One run per setting per job. **Adopted 2026-09-28, the maintainer's call:** every
helper moves to Sonnet 5.5 -- high wherever an Opus medium helper ran (features, knowledge base, fixes that need a
judgment), medium for mechanical fixes and moves, the bookkeeper and the Deck helper. Opus stays for whoever
plans, orchestrates and lands. The table in § 2 is updated; keep adding a row per helper run.

### 4d. The Haiku 5.5 trial (2026-10-08, the maintainer's idea)

Four settings (Sonnet 5.5 medium and high, Haiku 5.5 medium and high) did the same six jobs, judged blind by Opus
5.5 extra-high: two bugs, two features, a roadmap trim and the paperwork after landing. Full tables in
[plan 83](../../../bonsAI-workshop/planning/83-haiku-5-5-trial.md) § 8. In short, of 150: Sonnet high 122, Sonnet medium 114, Haiku high 104, Haiku
medium 101. Haiku high won the mechanical bug (24 of 25, a quarter of Sonnet's cost) and came close on the clear
two-star feature, but fell short on the timing bug, the three-star feature and both bookkeeping jobs, where every
Haiku run either missed by more than two points or lost sentences while saying it had not. Haiku 5.5's price
rises five times on any request over 100,000 tokens, so on the long jobs it cost a third to a half of Sonnet, and
once, on the timing bug, more than Sonnet. One run per setting per job. **Adopted 2026-10-08, the maintainer's
call, as a trial:** a mechanical one-star fix goes to Haiku 5.5 high (`bugfix-lane-haiku-high`); everything
else stays. Log each run below: the fix, the score or Deck result, the cost, and whether Sonnet had to step in.

| Date | Fix | Result | Cost | Sonnet stepped in? |
|---|---|---|---|---|
| 2026-10-08 | Plan 83 J1, the leftover settings-card row number | 24 of 25 blind; passed on the Deck | $0.32 | No |
| 2026-10-08 | Overnight: the Terse menu's fence spelled with an underscore (`21f62344`) | Clean first time, no nudges; passed on the Deck (10 of 10 menus) | $0.24, 12 min | No |
| 2026-10-11 | Plan 89 H1, the wake-word study's silence constant (`92ed1d63`) | Landed first time; docs only; one Python test failed once under load and passed on re-run | not recorded | No |
| 2026-10-11 | Plan 89 H2, the status-check stop (`32f48643`) | Landed first time; it twice ended its turn while its checks ran in the background and needed a one-line nudge to run them in the foreground | not recorded | No (a one-line nudge from the session owner) |
| 2026-10-12 | Plan 92 cleanup: four tidy-ups (three leftover comments, the ratchet list, the Tier 2 sentence, two docs' sentences) | **Failed**: it ended its turn four times while its own checks ran in the background and committed nothing, even after two messages telling it to run them in the foreground; stopped. Sonnet 5.5 medium then did all four in one go (four commits, every check green) | about 98,000 tokens and 10 minutes wasted | Yes (Sonnet medium took the whole job) |
| 2026-10-16 | Plan 86 step 2: 93 readers (`cleanup-reader`), 1 to 20 files each, one record of facts per file, 1,498 records | Every record checked mechanically, 162 by hand (about one in ten): 7 wrong, 3 of them in a way that mattered (below); the Sonnet reviewers found about 70 wrong or incomplete in about 640 they checked, mostly in the "what a removal cuts" and "who uses it" fields; purpose, feature and folder held up | about 160,000 tokens a reader (the plan aimed under 100,000); about 40 points of a five-hour window for all 93 | No: the Sonnet reviewers wrote the lists from the code, with the records as the start |
| 2026-10-24 | Plan 98 lane E, the test-library button's hint (a one-line wording fix plus its test; `343b83ea`) | Right first time (default effort, Haiku 5.5 high); one follow-up round for the mock-up board's copy of the words, which two tests pin (`57f8a544`) | not recorded | No |
| 2026-10-25 | Plan 100 lane W, the Search tab lands on the "How much to hide" row (`0c9daa10`) | Built the four briefed files right first time, then stopped correctly on rule 15 because one more test file needed a one-line change; one message from the session ("that file is yours too") and it committed; every gate green | about 126,000 tokens, 10 min | No |
| 2026-10-25 | Plan 100 lane Y, the Yoshi's Story note's first sentence (`022f26e6`) | Right first time: re-read the wiki page with the fetcher, quoted the line with the count, changed the one sentence and the date, built the library once and read the section back | about 101,000 tokens, 2 min | No |
| 2026-11-02 | Plan 102 lane A, the bake-off script's `--no-write-report` flag now keeps the JSON out of the research folder too (`ac224744`) | Right first time, one commit; two tests and a hand run that left the folder unchanged | not recorded | No |
| 2026-11-02 | Plan 102 lane B, the Sims 4 "Fires" note and the glossary's "Fire extinguisher" entry follow the wiki (`f81d349e`, `cfbc67d8`) | Right first time, two commits; re-read the page with the fetcher and cited it | not recorded | No |
| 2026-11-02 | Plan 102 lane M1, Super Mario 64's cap timings and the Wiggler's stomps in the seed (`cff53972`) | Right first time, one commit | not recorded | No |
| 2026-11-02 | Plan 102 lane M2, three Pikmin 2 seed sentences, the spicy-spray glossary entry and Rainbow Road's rails (`582910ea`, `f78b288a`, `31f9dff4`) | Right first time, three commits (the two follow-ups were the glossary entry and the Mario Kart 64 sentence) | not recorded | No |
| 2026-11-03 | Plan 102 lane M3, the "Needs:" clause removed from the Strategy follow-up prompt (`9615dc19`) | Landed; the prompt is 183 characters shorter and the Default spoiler paragraph untouched; whether it needed a nudge is not recorded | not recorded | No |
| 2026-11-19 | Plan 107 lane A2, Clear on the question box keeps the "Was this helpful?" row (`83985f0ba`) | Landed first time, one commit; 15 tool calls; Deck check owed (row P107-A2-CLEAR-HELPFUL-01) | largest request about 75,000 tokens, under the session's 80,000 stop line | No |
| 2026-11-19 | Plan 107 lane D2, the library's buttons change with the line and the done-line reads "Library ready." (`bc62b316c`, `a696a9e4f`) | Landed first time, two commits; 28 tool calls; Deck check owed (row P107-D2-LIBRARY-REMOVE-01) | largest request about 94,000 tokens: over the session's 80,000 stop line and under the 100,000 price line | No |
| 2026-11-20 | Plan 107 lane C1, the download card's waiting line now reads "Keep the Deck awake and online until done." (`885c331b4`) | Landed first time, one commit; 18 tool calls; Deck check owed (row P107-C1-CARD-LINE-01) | not recorded | No |
| 2026-11-20 | Plan 107 lane D3, the "Library ready." line no longer stays after the library is removed (`1eddf9a85`) | Landed first time, one commit; about 12 tool calls; the new test drew the stale line before the fix; Deck check owed (removal half of row P107-D2-LIBRARY-REMOVE-01) | not recorded | No |

Plan 107 (2026-11-19): both lanes got every instruction inline with exact line ranges and read no rules page. A helper's starting size was about 56,000 tokens, which leaves about 24,000 tokens of work under the 80,000 stop line.

Plan 86 step 2's misses, every one ([the spot-check log](../../../bonsAI-workshop/audit/clean-up-round-three/step-2/reading/spotchecks.md)):
three files got no record at all (two of them the glossary chip's tests; one extra reader did them); a D-pad test over a
glossary word marked for deletion although the chips stay (the brief listed the glossary among the removals without
saying "touch, not delete"); a storage-key file said to be imported by a hook that writes the same keys out again; a test
name and two comments naming read aloud marked "no removal"; and three citations that do not resolve (a shortened file
name, `py_modules/backend/main.py` for `main.py`, a line past the end of a file). What the run says about Haiku for this
job: good at facts it read, weaker at "unused", "written twice" and line ranges, and it runs long on big files and
repo-wide searches. Hand it reading with a mechanical check behind it, not lists anyone acts on directly.

### 4e. Screen-work helpers, plan 84 (2026-10-08)

Two layout-and-focus helpers ran side by side, briefed from a measured drawing ([plan 84](../../../bonsAI-workshop/planning/84-more-room-for-the-answer.md)
§ 10). Not a trial; logged so the record shows how screen work went.

| Step | Model and effort | Commits | Checks green first time? | Review or Deck fixes | Deck first time? | Helper tokens | Minutes |
|---|---|---|---|---|---|---|---|
| 2, the ask area folds | Opus 5.5 extra-high | 3 | Yes | None | **Yes**: ask, stop, the strip walk and the height all passed | about 548,000 | 41 |
| 3, Read aloud into the corner | Sonnet 5.5 high | 2, then 1 | Yes | Review: a dead stop name left in the note's Down path (outside its files; it flagged it). Deck: the corner's box reached 3 points into the last line | Walks and start/stop yes; the corner's spacing no, fixed in one more round | about 408,000 | 25 + 6 + 5 |
| 4, the tab bar as T3 | Opus 5.5 extra-high | 2 | Yes | None | **Yes**: centring, wrap, dimming all passed; the touch check needs a person | about 426,000 | 38 |
| 5, the chat's name, LT/RT, the chats menu | Opus 5.5 extra-high | 10 | Yes | None from review; one from the Deck: a box closed from the menu left the ring on Decky's back arrow (sent to step 6) | Everything else yes, including LT/RT through the rig | about 700,000 | 84 |
| 7, the version in About | Sonnet 5.5 medium | 1 | Yes | None | **Yes** | about 73,000 | 7 |

## 5. Where Haiku fits

Haiku 4.5 has been used once here: a six-turn documentation lookup on 09-04, for under a dollar. There is
no evidence either way about it doing more, which is why § 4a is a trial with a log and a drop rule.

**2026-10-08:** Haiku 5.5 gets a full trial on real bugs, features and bookkeeping, judged blind against Sonnet:
[plan 83](../../../bonsAI-workshop/planning/83-haiku-5-5-trial.md). The "not a fit" list below is what that trial tests.

Where it is a safe fit, because the answer can be checked by the caller:

- Read-only lookups that return `file:line` or a list: who imports a symbol, which testing rows name a
  feature, which D entry locked a call, what a QA row's expect strings are. The orchestrator confirms
  with a grep before acting.
- Fetching documentation and summarizing a log tail or a `runs/` evidence file into a few lines.
- The default model for `prompt` and `agent` hooks, for example a post-commit check that the roadmap row
  moved with the fix.

Where it is not a fit:

- Editing the roadmap, testing docs, or archive files. The structure rules and the duplicated archive
  entries tripped Sonnet on 08-28; Haiku would do worse.
- Anything that presses a button on the Deck or judges pass and fail. The rig returns structured
  visibility verdicts, so vision is not the problem; judgment is. Sonnet medium got stuck polling a
  sleeping Deck on 08-12 and Haiku has less headroom than that.
- Writing code or tests, however small.

Honest cost note: all Sonnet lane work in the whole record cost about $360. Replacing half of it with
Haiku saves perhaps $150 a month, against $1,150 spent on Fable 5.1 max turns in four days. Haiku is a
tidy-up, not the lever. The lever is which tier runs the main session.

## 6. The reminder

A `UserPromptSubmit` hook in `.claude/settings.json` runs `.claude/hooks/model-routing-check.py` on every
prompt. Both files sit under `.claude/`, which git ignores, so the reminder lives on the maintainer's machine
only. When the prompt reads like the start of a bug fix, feature, refactor or lane session ("implement",
"fix the", "go ahead", "start on", "let's tackle", "work on", "land", "redo", "refactor", "lanes"), it reads
the session's own transcript for the model and effort of the last turn, and hands the session the short
routing table plus one instruction: find the roadmap entry's stars and tag, compare, and if the running
model or effort is outside the table, open the reply with one gentle sentence saying so and naming the
recommended row, then carry on. If it matches, the session says nothing. On a session's first prompt there
is no turn yet, so it reports the user-settings default and says so. It never blocks. Confirmed live
2026-09-05: it fired on the prompt that asked for this section.

A second hook, the bookkeeper guard, works differently: it refuses instead of reminding. If a session
running on Fable tries to edit the roadmap, the testing docs, the changelog, or a test file itself, the
guard stops that edit and tells the session to hand the batch to the `bookkeeper` helper instead, with a
brief that says what a person will notice and what each row should read. It never fires inside a helper,
on Opus or Sonnet, or on a plan, a memory file, or a scratch file. Setting `BONSAI_BOOKKEEPER_GUARD=off`
turns it off for one session. It lives under `.claude/` on the maintainer's machine, git-ignored, the same
as the reminder. Fifteen fake-call checks passed on 2026-09-06. It is a refusal rather than a rule because
a rule can drift out of a long chat's attention, while a refused call cannot be missed. The honest limit:
the guard only changes who types the file. Every reply the maintainer reads in the chat is still written
by the main model running the session; the guard cannot move that.

## 7. Evidence

- **Sonnet medium explained, Opus medium measured (2026-08-12).** On the QAM black dead space, Sonnet
  medium read the height guard and called it a deliberate tradeoff. Opus medium measured the live DOM and
  found Steam's own pane is also 300px inside an 806px container.
- **Sonnet medium driving the Deck (2026-08-12).** Twelve poll notifications, the Deck slept and crashed,
  the maintainer switched to Opus xhigh to continue.
- **Opus high missed the focus root cause; Fable 5 high found it (2026-08-27, commits 3321cb2 and
  31423e7).** The device rejected the Opus fix; the Fable session measured that keydown never fires and
  Steam only calls onMoveDown. That is the "focus law" plans 26 and 32 cite, after four regressions.
- **Fable 5 high built the preset row the wrong shape (2026-09-01, commit fc1b245).** Collapsed three
  rows into one chip and reported a verified win; the mockup had chips side by side.
- **Opus max on the indicator dots (2026-08-30).** Three rounds of "verified on device" and the maintainer
  still saw an oval fourth dot. Deck screenshots were broken (DPS finding P2-4) and the focus rig is a DOM
  hit test, so no model could see the pixels.
- **Focus fixes fail on device at every tier.** Opus xhigh revert 2026-08-04 (5b35096); Opus high
  2026-08-27 (3321cb2); Sonnet lanes 2026-09-04 (d86b694, 8249507, f9a4c17, 195048c).
- **Cheap models were enough.** The five 08-28 features (DIAG-FOLD-01, SPOILER-FEEDBACK-01,
  COPY-REPLY-01/02, decode animation, DRG glossary) all verified. Plan 26 phase 1 on Sonnet high landed
  three fixes and a device confirmation in under two hours. Opus medium fixed the DPS server error and
  did the dead-space measurement.
- **Usage-limit stalls:** 09-02 (three, Fable 5.1 max), 09-04 (two, one Fable max and one Opus high right
  after switching), 09-05 (two, Fable 5.1 max), 08-23 (one, Opus high with eight lanes running).

## 8. Calls for the maintainer (D59)

Answered in chat 2026-09-05: § 2 adopted as written (#1); Opus xhigh orchestrates bug and feature lane
sessions (#2); lanes return code, tests and a report only (#3); the short form lives in AGENTS.md, 'Which model does which work', with
this file as the evidence (#5); Haiku 4.5 goes on a measured trial for read-only lookups, dropped if Sonnet
has to step in (#4, § 4a).
