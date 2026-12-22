# Plan 113 — One D-pad helper, and a main screen that hands down less

**Status: CLOSED 2026-12-22 after steps 1 and 2. Steps 3 to 5 were not started and stay on the roadmap. The report is section 7. Go given 2026-12-22 ("Launch plan 113"). Written 2026-12-20 at the end of [plan 112](../../../bonsAI-workshop/planning/112-clean-up-round-four.md). The log is section 6, the helpers' instructions are [here](assets/113-lane-briefs.md).**
Plan 112 left two knots alone on purpose (its call 1): the many places that remember D-pad stops, and the main screen that
hands everything down. Both touch every D-pad route, so every step needs a measurement on the Deck before and after it.
The rest of the question function is added here as a third job, which plan 112 did not decide (section 5, call 3).

**What a player notices: nothing.** The gain is for whoever works on the plugin next: a D-pad fault has one place to
look, and a change to one tab no longer passes through the main screen.

## 1. The numbers on 2026-12-20

| What | Now | Aim |
|---|---|---|
| Files whose whole job is remembering D-pad stops | 8 with "Registry" in the name (7 in `src/shared/dpad/`, 1 in `src/features/permissions/`). Plan 112 counted 13, with five that do it under another name | 1 or 2 |
| Loose memories of a control elsewhere in the screen code | 35 in 26 files (a search by name, so a floor and not an exact count) | under 10, each with a reason |
| Things the main screen hands to its tabs | 201 at plan 112's start (Main 105, Ollama 31, Settings 28, Developer 26, About 6, Permissions 5), not counted again since | to be set after step 2 |
| Longest screen files | the transcript 1,708 lines, the ask flow 1,209, the main screen 1,167 | none of the three grows |
| The back end's question function | 573 lines (980 before plan 112) | named steps of about 150 lines at most |
| D-pad behaviours no test holds | 11 (section 2). **Since 2026-12-22:** our half of 10 is held by tests; number 6 is Steam's keyboard, which only the Deck can answer | 0 |

## 2. First: tests for what nothing holds

A helper that moves D-pad code can only be trusted where a test goes red. These eleven have none. The first ten are
described in full in [the D-pad guide](../focus-graph.md):

1. Right from Decky's back arrow reaches the chat's name.
2. The fourth and fifth stop of Down into the chat (`takeFirstChatStop.ts`).
3. Up, Down, LB and RB on the + and the delete icon in the title bar.
4. The paperclip's menu opens on its first usable row.
5. The Permissions tab's stops and their order. Only its last switch is held.
6. Y while Steam's on-screen keyboard is open.
7. The Search tab while a person types.
8. The Ollama update box: Yes puts the highlight on Cancel, through a real rebuild of the tab.
9. Where the highlight starts: the one-second attempt, and the exception right after a deploy.
10. Right from Steam's menu comes back to the same control. On the Deck it did so 9 times out of 10.

11. The highlight goes back to an answer's header line when the answer finishes (`useLiveTurnHeaderRingRestore.ts`). Plan 112's
    auditor turned two of its conditions round, and every test stayed green.

The tests on the roadmap that leave something behind for the next one are put right in the same step, because a D-pad test
that depends on its neighbour proves little.

## 3. The steps

1. **Measure.** Every tab walked on the Deck, stop by stop, as in the last Deck round of plan 112 (the saved walks and the sweeps).
   This is the "before".
2. **The eleven tests of section 2.** Each is seen to fail once on purpose.
3. **One helper for D-pad stops.** The eight files become one, a family at a time. After each family: its tests, and its
   walk on the Deck compared with step 1. A family whose walk differs goes back.
4. **The main screen hands down less,** one tab at a time, the smallest first (Permissions, About, Developer), Main last.
   Each tab reads what it needs itself, through one shared place.
5. **The rest of the question function.** Its middle is still long. The recording made in plan 112 (29 questions) shows
   whether an answer, the log or a saved chat changes.

Steps 3 and 4 never run at the same time: both touch the same files.

## 4. The rules that come with it

- The promises and proofs of plan 112 hold: one kind of change per commit, the auditor reads everything before it lands, and a
  landing goes through a trial copy first.
- The outside monitor and the Deck's own screen give different records. Pick one for the whole plan.
- Before any walk, read whether the panel has the window's focus. Without it half the presses do nothing, and the walk is
  worthless.
- No timing measurement while a full check runs on the same PC.

## 5. Calls for the maintainer

1. **Do it at all?** A recommendation: step 2 in any case, because those tests protect what players use now. Steps 3 and 4 only
   before the next big change to the D-pad, since they cost about six Deck rounds and bring nothing a player sees.
2. **Which screen for the records:** the outside monitor, as in plan 112, or the Deck's own.
3. **Include the question function here?** A recommendation: yes, as the last step. It shares nothing with the D-pad work, and the
   recording that protects it is fresh.

**How the go was read, 2026-12-22:** the maintainer said "Launch plan 113" and gave no answers call by call.

1. **All five steps,** in the plan's order. Steps 1 and 2 come first in any case. The recommendation above, to leave steps 3 and 4 until
   the next big D-pad change, is said again in the chat, so the maintainer can still stop the plan after step 2.
2. **The outside monitor.** It is the live screen today, and plan 112's records were taken on it.
3. **The question function is included,** last.

## 6. The log

**2026-12-22, 00:40 to 00:55.** The Deck answers, its controller board answers, no game runs, and no other chat is working. The screen file
and `main.py` on the Deck are the same as the branch's. The live screen is the outside monitor. Usage at the start: five-hour window 0 percent,
week 60 percent, Fable's week 53 percent. The helpers' model moved to Sonnet 5.6 the same night, so this is the first plan they work on.
Started: five test helpers (step 2).

**2026-12-22, 01:35. Step 2 is on the branch.** Five helpers, 18 commits, stacked in one copy and run through every step of the full
check there first: 8,345 screen tests in 642 files, the back-end tests, the types, the build and the light checks, all green. The only
change to the plugin's own code is a reset that tests alone call (`useLocalOllamaSetupFlow.tsx`).

- **What the tests hold** is written beside each control in [the D-pad guide](../focus-graph.md), with what is still Steam's own half.
- **Two of the guide's lines were probably out of date** and are rewritten: where Right from Decky's back arrow lands (the + now, by the
  page's order), and the first open after a deploy (the ten-second watch covers it in tests). Both wait on a Deck reading.
- **The older tests that leaned on a neighbour** are put right: the three where-the-AI-runs tests, the note-was-wrong test, the big-model
  size test, the screenshot offer's timing test and the covered-ending walks. The Python half of that roadmap entry is still open.
- **Faults found on the way, none fixed here:** they are on the roadmap.
- **Caught at landing:** in the big-model test a stand-in reply was filed under the word OUTSIDE instead of the model's name.

**2026-12-22, 02:35. Step 1 is done: the "before" walks.** Every tab, the title bar, the AI models box and the menus were walked on the Deck's
outside monitor, on the build from before this plan. The saved walks are `workshop:checks/P113-*-before.json`, and the script that made them is
`workshop:scripts/plan113-walk/`: an "after" walk must use the same one.

- **Up meets every stop Down meets on every tab.** On Main, Up also meets the older question that Down skips (the maintainer's call on the roadmap).
- **One real fault:** the first Up out of a freshly drawn answer lands on Retry. Reproduced and on the roadmap, with its cause.
- **Two rows were the session's reading, not the driver's.** Left to Steam's menu first read 0 of 10, because the runbook said "slowly" and the
  plugin forgets the count after two seconds. At a person's pace it is 6 of 6. The Search walk with 41 matches ran out of its 120 presses going down,
  so its way back up was read apart from the saved walk.
- **What differs from the guide:** nothing else. Left goes out at once from "Sum up this chat" and the voice model buttons, plain buttons where Steam
  already let Left out.

**2026-12-22, morning. Closed.** The maintainer: "put those bugs and verification items on plan 114 and wrap this up".

## 7. The report

**In one sentence:** the D-pad behaviours nothing tested are tested now, every tab was walked on the Deck, and one real bug came out of it. The D-pad
rebuild itself was not started.

**What a player notices: nothing yet.** The bugs found are fixed in [plan 114](114-bugs-and-verify-toward-zero-sixth-sweep.md).

| Step | How it ended |
|---|---|
| 1. Measure | Done. 15 saved walks on the outside monitor |
| 2. The eleven tests | Done. Ten are held by tests as far as our own code goes. Number 6, Steam's keyboard, was seen on the Deck |
| 3. One D-pad helper | **Not started** |
| 4. The main screen hands down less | **Not started** |
| 5. The rest of the question function | **Not started** |

**Where the rest went**

- **Seven bugs and maybes** found on the way: plan 114, lanes UR, CS, FN and RD, and one call that is drawn first.
- **Nine Deck checks:** plan 114, group G of its [owed-checks page](assets/114-owed-checks.md#g-left-over-from-plan-113-9-rows).
- **Steps 3 to 5:** the roadmap entry stays open. The advice stands: do them just before the next big D-pad change. Plan 114 changes D-pad code, so
  whoever starts step 3 walks the Deck again first. The walks of 22 December will be old by then.

**The code work**

- **Plugin code:** one function, `resetHeldDownloadsOffLineForTests()` in `src/features/ai-connection/useLocalOllamaSetupFlow.tsx`. Only tests call it. It
  clears the "downloads are off" line that one test used to leave for the next.
- **New tests:** `nameRowWayIn`, `SearchTab.typing`, `PermissionsTab.stops`, `OllamaWhereAiRunsSection.updateBoxRebuild`,
  `useAskBarInitialRingClaim.claimTries`, `leftEdge.handOff` and `MainTabChatTranscript.headerRingRestore`, with `searchTabWalkKit.tsx` shared by the
  Search tests. Several older test files got new cases or stopped leaning on a neighbour.
- **Checks:** 8,345 screen tests and 5,727 back-end tests, the types, the build and every light check, all green on the stacked copy before it
  landed.

**How it was put together, for whoever goes on**

1. Five helpers each had their own copy and their own files, and wrote tests only. Every new test was broken on purpose once and seen to go red.
2. The five branches were stacked in one trial copy, the full check ran there, and the shared branch was moved forward to it.
3. Each tested behaviour is named beside its control in [the D-pad guide](../focus-graph.md), on the lines that start with "Pinned by".
4. **What a test cannot hold:** which control Steam itself picks when it enters a row. The Retry bug lives exactly there, and only the Deck showed it.
   A new D-pad test should therefore play Steam's part too: enter a row on its first control unless it was visited before.
5. The full check takes about nine minutes, nearly all of it the back-end tests. Splitting that set into groups that run side by side would bring it
   down.

**Unexpected, and what was done**

- The count of Left to Steam's menu first read 0 of 10. The written steps said "slowly", and the plugin forgets the count after two seconds. At a
  person's pace it is 6 of 6.
- An old note from 15 November stopped the test rig's readiness check. It was checked, found stale and stepped over. It is still there.
- A stand-in reply in one test was filed under the wrong name. It was caught before the landing and put right.

**What could have gone better from the maintainer's side:** a word at the start on how far to go. The plan itself advised stopping after step 2, so
"tests only" or "all five" would have saved a pause.
