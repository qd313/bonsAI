# 114 — Bugs and owed checks toward zero: the sixth sweep (both roadmaps)

Written 2026-12-22 by the planning chat (Opus 5.6), from [roadmap.md](../roadmap.md) and [roadmap-kb.md](../roadmap-kb.md) at
commit `1274f328b` (the bug count again at `241ca4952`), three read-only lookups of the code and the evidence, GitHub's own test runs, and the maintainer's answers in
the chat. Plain language on purpose: this file is for the maintainer first.

**Status: FINISHED 2026-12-24, 20:10.** The report is [section 16](#16-the-report). Started 2026-12-23, 07:17. The maintainer's answers, the picks on board 13 and the go are decision
[D153](../audit/maintainer-decisions-locked.md). Pushing is off in this session. Mock-up board 13 and the row prefix `P114-` are this plan's.
Its rows are in [testing-plan-114.md](../testing-plan-114.md).

**Its working files**

- Every open bug checked against the code: [assets/114-bug-facts.md](assets/114-bug-facts.md). Plan 113 moved none of the plugin's
  code in the end. It added tests, and one reset that only tests call. Every file and line is still checked again before a helper gets it.
- Every owed check, sorted by what it needs, with the nine left over from plan 113 in its group G:
  [assets/114-owed-checks.md](assets/114-owed-checks.md). Older steps are in
  [assets/111-owed-checks.md](assets/111-owed-checks.md).
- What the drawings were made from: [assets/114-mockup-briefs.md](assets/114-mockup-briefs.md).
- The standing way to run a wave: [the runbook](../agents/bug-wave-runbook.md), the helpers' rules
  ([lane-rules.md](../agents/lane-rules.md)) and the Deck driver's rules (`.claude/agents/deck-driver.md`). This plan only says what is
  different. Where they disagree, this plan wins for this session.

**Read first:** [lessons-learned.md](../lessons-learned.md) § 1, § 3 and § 4, plan 113's log and report, and
[plan 111's report](111-bugs-and-verify-toward-zero-fifth-sweep.md#18-report).

---

## 1. One sentence

Fix every open bug that can be fixed, give every check nobody could make one more try with a new setup, keep the Deck busy the whole
time, and end with both lists as short as honesty allows.

## 2. Where the lists stand, and an honest forecast

| List | Today | What this session can do | What is likely left |
|---|---|---|---|
| Main roadmap, Bugs | 26, and 30 once the four found while planning are filed (section 13). Seven of the 26 were found by plan 113 on the same night | 1 closes on your word, 5 are built from your picks on board 13, 1 is drawn first, the rest get a fix or a measurement | **3 to 8.** The Developer tab's small settle (you left it open), the README clips until your yes, the call that is drawn first, and any fix that misses its bar |
| Knowledge base, Bugs | 3, and 4 with the measuring script (section 13) | 3 get a fix. The fourth gets one more try at a better rule, which stays switched off | **1** |
| Plan 113's own Deck checks | 9 rows | All 9 by the rig. One piece of one row needs the child account | **0,** but for that piece |
| Everything owed a check or an answer, both roadmaps | 73 entries | 5 by the rig, 2 by paperwork, up to 25 through the 26 checks you answered (section 6) | **About 41.** 33 of them wait only on you, about 2 hours 40 minutes in all, a third of it reading (section 10) |

**Plan 113 is closed, but other chats still edit the roadmap,** so the session counts again at go and writes the new numbers in the log. These are
forecasts, not promises. Three rules keep them honest:

- **Fixing a bug does not close it.** It moves to Verify, and its check on the Deck moves it to Done. A bug in a test, a script or a
  document has nothing to see on the Deck. It closes when its test has been seen to fail without the fix and the auditor has read it.
- **A check that could not make its case is written "could not run",** never "passed".
- **The 26 checks close under their own words.** What the new try shows for real is "passed". What still cannot be made is "closed on
  your word, never seen on the Deck". The two are never mixed, and the report counts them apart.

## 3. Your answers (2026-12-22, in the chat)

1. **When: the refactor first.** This session starts when plan 113 is completely done.
2. **Usage: run to the very end.** The 65 percent five-hour line and the 90 percent weekly line are off for this session. Helpers keep
   starting until the limit itself cuts them off, and the session wakes itself after each reset.
3. **The 26 checks nobody could make: "One more try, but use opus 5.6 Max".** Read as: Opus 5.6 max thinks of a new setup for each, each
   gets one more try, and what still cannot be made is closed on your word (section 6).
4. **The Deck, by itself, while you are away: yes to all four.** Downloads. A full wipe, backed up first and put back after. A heavy
   game beside the AI, which can freeze Steam, so Steam may be restarted. Removing the notes library, put back after. Models pulled for a
   test are removed again.
5. **The outside monitor stays plugged in.** Every check that needs the Deck's own screen stays owed and says so.
6. **Small calls you ticked.** A press meant for Stop that starts the microphone: close it. The Deep Rock class names: write Gunner,
   Scout, Engineer and Driller into the note.
7. **Small calls you left unticked, so they stay open.** The Developer tab's settle, and switching on the follow-up rule after "I have
   no notes".
8. **Start: you start it yourself,** in a new chat, once the refactor has reported.
9. **Later the same day, in plan 113's chat: "put those bugs and verification items on plan 114 and wrap this up".** Read as: plan 113 ends
   after its second step, its open bugs and its unfinished Deck checks are done here, and the D-pad rebuild (its steps 3 to 5) is not part
   of this plan.

## 4. Your picks on board 13

**All six are picked** (22 December, 08:26 to 08:31, read from the page at 08:33). You wrote no comments. The board:
<https://claude.ai/artifact/7t8ftqaDJRbPWGhFZkfTzY>. **The session builds exactly these.** Three differ from what was suggested, so do not build
from an older copy of this table. It reads the page once more at go, and if you changed a pick there, the page wins.

| Tab | Today | Your pick | Lane |
|---|---|---|---|
| 1. Accent menu cut off | The last choice, "Wild", lies under the bottom bar | **A: it always opens upward,** as the two menus in the question bar do | MN |
| 2. "Save to Desktop no" | At Large text the button's last letters are cut off | **C: shorter words, "Save to Desktop"** | MN |
| 3. A star that does nothing | The AI is on a PC, and you star a model that only the Deck has | **B: the star is dimmed, with the reason under the name** (suggested was A) | ST |
| 4. "Picture too big" | The advice names a choice that is gone, and most people already have the smallest size | **B: one message for both settings** (suggested was A) | WD |
| 5. Test talk on a tab | The Developer tab explains two rows in a tester's words | **A: the same in everyday words** | WD |
| 6. "Ask failed" | An answer breaks off while bonsAI is closed, and the pop-up starts a technical sentence that Steam cuts off | **A: what happened to your answer, without the reason** (suggested was B) | AW |

**The picked words, copied from the board.** They are built letter for letter.

- **Tab 3, under the model's name:** "Not on the PC". With the PC off: "PC did not answer". While the box still asks: "Checking the PC…". The
  ring can land on the dimmed star and A does nothing. **Nothing is saved by that press.** Today it is, without a word. While the PC is off,
  every star is dimmed.
- **Tab 4:** "The picture was too big for the AI to read. Close your game, or set Screenshot quality to Save memory in Settings. Then ask
  again."
- **Tab 5:** the three texts under `A` in `docs/demos/mockup-board-13/src/75-developer.js`. The rows' names stay.
- **Tab 6, some of it arrived:** "The answer stopped early", then "The part that arrived is kept in the chat." **Nothing arrived:** "The answer did
  not come through", then "Open bonsAI to ask again." **Not known:** "bonsAI lost track of your answer", then "It may still arrive. Open bonsAI to
  look."

**Worth knowing for whoever builds.** More is in [the board's notes](../demos/mockup-board-13/README.md):

- **Tab 1.** Opening upward needs Steam to slide the page when the button is high up. It does that for this menu today. The upward case is
  worked out, not seen, and it is tightest on the Deck's own screen, which waits for the cable.
- **Tab 3.** The case was never seen on the Deck. The second line makes the row taller, so this is a layout change and lane ST is Opus medium.
  "Missing" is also what the code says today for a PC that is off or still loading, so the row needs the box's own list state.
- **Tab 4.** That closing the game helps with a picture is worked out, not tried. It needs a game heavy enough to make a picture fail, so Deck
  block 10 tries it. The words are built before that, as you picked them. If closing the game does not help, the report says so and asks you again.
- **Tab 6.** "Kept" is true only when a later part of a long answer failed. If the first part breaks off, its words are lost today, and that counts as
  "nothing arrived".

**Board 14 is not part of this plan.** You picked the simpler app there the same morning (one answer control, asking for permissions in the
chat, four tabs with plainer names). Another chat plans it. This session fixes the tabs and names as they are now, and takes nothing from it.

## 5. Who does what

| Who | Model | Does |
|---|---|---|
| The one running the session | **Opus 5.6, extra-high** | Writes the task texts and the Deck checks, reads every change, lands, reads every Deck failure, keeps the log. Writes no code and never edits the roadmap by hand |
| Fix helpers | **Sonnet 5.6, high** | Every fix in section 7 that does not say otherwise |
| Harder fixes | **Opus 5.6, medium** | D-pad, layout, spoiler covers, and the fixes named below |
| The bookkeeper | Sonnet 5.6, medium | It follows written steps, as its own file says |
| The Deck drivers (split 2026-12-23) | Sonnet 5.6 medium for written lists. **Opus 5.6 medium** for the checks nobody has managed to make (section 6) | Never a smaller model on the Deck |
| **The auditor** | **Fable 5.2, high** | Reads every change before it lands and every Deck result before it is called a pass (section 8) |
| **The second opinion** | **Opus 5.6, max** | The hard, the recurring, and anything about to be dropped (section 8) |

**Every start names its model and effort by hand.** A helper that gets none takes the session's own, which is the expensive one. At most
ten helpers run at once, started two minutes apart.

**Bugs that should go higher than your default, and why**

- **The dock that moves the answer (lane DK): Opus medium, and Opus max reads it before it lands.** The likely cause is the empty space the
  page keeps at its bottom, which every tab rests on. A wrong fix hides the ringed row under the bar everywhere. If the first fix misses
  on the Deck, the second round is Opus high.
- **Words after a broken status mark (lane SM): Opus medium, and Opus max reads it before it lands.** Showing words sooner is easy. Showing
  a half-written mark, or a spoiler whose cover has not arrived yet, is the risk.
- **"Thermal" and the other single words (lane TH): Opus medium.** Each word needs its own decision, and a real question about heat or
  battery must still get its power notes.
- **The two menus (lane MN), the dimmed star (lane ST) and the slider ring (lane KS): Opus medium,** as every layout fix is.
- **Nothing needs more than that at the start.** No open bug is known to crash the Deck or lose data. The one old spoiler failure (Hades,
  lane HS) is measured again first.

## 6. The 26 checks, one more try each

These are the two lists of 13 on [your checks page](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4) (items 18 and 19), in their order there. **The ideas below are mine, and nobody has
tried them.** Before Deck block 2, the second opinion (Opus max) reads all 26, betters the idea or replaces it, and says what the result
would prove. Then each gets one try, or two when it depends on what the AI writes.

**A stand-in AI may make seven of them possible.** It is a small script that answers like Ollama but sends exactly the words we choose, stops
where we choose, or stalls. Lane SA builds it from two pieces the tests already have (`tests/fake_ollama_stream.py`,
`tests/silent_ollama_server.py`). It runs on the Deck itself, so no firewall on this PC is touched. Its first job is to show that the plugin
accepts it as the AI's address. The address is put back after every use. Evidence made with it says "stand-in AI".

| # | The check (row) | The new try |
|---|---|---|
| 1 | Down from Hide details, panel not active (P103-DETAILS-STRIP-01) | Make another of Steam's own pages the active one. If that fails again, tell the page it has no focus and say so in the evidence |
| 2 | Down after Undo, the same situation (P102-UNDO-FOCUS-01) | With number 1, in the same setup |
| 3 | Cancel in the first second of a download (CANCEL1118-PULL-EARLY) | Stand-in AI: accepts the download, then sends nothing for 30 seconds |
| 4 | A looping answer is cut short (P111-LP-LOOP-STOP-01) | Stand-in AI sends the saved looping text |
| 5 | Only choices bonsAI cannot read (P111-NW-UNREAD-CHOICES) | Stand-in AI sends such an answer |
| 6 | Only a checklist (P111-NW-LIST-ALONE) | Stand-in AI, and a picture for your eye |
| 7 | A broken hidden mark (P111-NR-NO-RESPONSE-TEXT-01, P111-SM-STOP-KEEPS-WORDS) | Stand-in AI, each broken form the tests know |
| 8 | A note offer after the screen part restarts (P93-B6-NOTE-OFFER) | Reload only the plugin's screen part through the debug page |
| 9 | The honest "I have no notes" opening (P109-KH1-HONEST-OPENING-01) | Six made-up bosses on the Deck, counted. It is what the AI writes, so expect "about half" again |
| 10 | "Load order" gets the right tips | A test build with that switch on, the question asked, the normal build put back |
| 11 | A made-up model name is not called open source | The rig types a made-up name into the box |
| 12 | Two models show the right month | Read both rows in the list |
| 13 | Our tool for placing test chats loses none | Place and remove chats twenty times, count each time |
| 14 | Two downloads at once, the pause on Cancel (P107-TWO-JOBS-CHIP-01) | Stand-in AI holds one download open, then two presses inside a third of a second |
| 15 | Where "Asking…" stands (P107-A1-ASKING-01) | Film the press at full speed and read it picture by picture |
| 16 | The row of game buttons on Search (P109-G2-SEARCH-FADE-01) | Teach our look check that a sideways row is cut on purpose (lane LC), then run it |
| 17 | The long Session list (P111-SD-SESSION-LIST-01) | Count the presses once more in a chat that summed itself up. The memory card stays a stop |
| 18 | The first popup in a second language (P105-FIRST-RUN-STEPS-01) | In the wipe block, with Steam set to Japanese for that one popup |
| 19 | Sections that open as you walk (P105-SECTIONS-AUTO-01) | One recorded walk of the tab's end |
| 20 | Down after a stopped answer (P107-FL-STOPPED-DOWN-01) | The monitor is taller, so the part that was too tall may fit |
| 21 | A stray star on half an answer (P111-PARTIAL-STRAY-MARK) | Stand-in AI stops inside a bold word |
| 22 | The notice on a model bonsAI passes over (P111-BX-STAR-DIMMED) | The memory test file makes an installed model "too big" |
| 23 | A spoiler box on a game with no number (STRAT-SPOIL-NAME-01) | The second opinion decides what counts, then one saved turn with an empty number |
| 24 | A heavy game and the memory (P107-ASK-ANYWAY-HEAVY-01) | Once more beside God of War, last of all, with a second model |
| 25 | "Removing…" and the buttons (P107-D2-LIBRARY-REMOVE-01) | Fill the library folder with thousands of small files, so removing it takes seconds |
| 26 | "Are you sure?" and a fast second press (P111-CONFIRM-GAP) | A script presses A, Left, A inside half a second |

**If a try shows a fault, it is a bug like any other** and gets a fix round. It is not closed on your word.

**Where the 26 stand (2026-12-24).** 19 passed, 3 closed without the Deck, 4 open (7, 10, 16, 24). Files are in `workshop:test-evidence/`.

| # | State | Evidence |
|---|-------|----------|
| 1 | passed | `plan114-B7-NUMBER-1.json`, `plan114-B7-LP-LOST.json` (failed first: `plan114-B2-P103-DETAILS-STRIP-01.json`) |
| 2 | passed | `plan114-B2-P102-UNDO-FOCUS-01.json` |
| 3 | passed | `plan114-B3-CANCEL1118-PULL-EARLY.json` |
| 4 | passed | `plan114-B3-P111-LP-LOOP-STOP-01.json` |
| 5 | passed | `plan114-B3-P111-NW-UNREAD-CHOICES.json` |
| 6 | passed | `plan114-B3-P111-NW-LIST-ALONE.json` |
| 7 | open | none |
| 8 | passed | `plan114-B2-P93-B6-NOTE-OFFER.json` |
| 9 | passed, 2 of 3 wordings | `plan114-B2-P109-KH1-HONEST-OPENING-01.json` |
| 10 | open | none; needs a test library and a test build with the load order switch on |
| 11 | passed | `plan114-B2-MADE-UP-MODEL.json` |
| 12 | closed without the Deck | the month is on no screen, a test holds it |
| 13 | passed, both halves | `plan114-B2-PLACE-CHAT-TOOL-IDLE.json`, `plan114-B3-PLACE-CHAT-TOOL-BUSY.json` |
| 14 | closed without the Deck | both sides of the wait were seen on 15 and 16 December |
| 15 | passed | `plan114-B2-P107-A1-ASKING-01.json` |
| 16 | open | none |
| 17 | passed | `plan114-B2-P111-SD-SESSION-LIST-01.json` |
| 18 | closed without the Deck | there is no second language |
| 19 | passed, the heading that slides is your call | `plan114-B2-P105-SECTIONS-AUTO-01.json` |
| 20 | passed | `plan114-B3-P107-FL-STOPPED-DOWN-01.json` |
| 21 | passed | `plan114-B7-NUMBER-21.json`, `plan114-B3-P111-PARTIAL-STRAY-MARK.json` |
| 22 | passed | `plan114-B2-P111-BX-STAR-DIMMED.json` |
| 23 | passed | `plan114-B5-STRAT-SPOIL-NAME-01.json` |
| 24 | open | none |
| 25 | passed | `plan114-B46-LIBRARY-REMOVE.json` |
| 26 | passed | `plan114-B2-P111-CONFIRM-GAP.json` |

## 7. The fix lanes

Facts for each are in [assets/114-bug-facts.md](assets/114-bug-facts.md). "Pass" is the sentence the Deck check or the test must show.
Wave 1 starts at go, all of it, because no lane there waits for the Deck. Lanes on the same line share files and go to one helper.

**Wave 1, at go**

| Lane | The bugs | Model | Pass |
|---|---|---|---|
| GH | GitHub's test run is red (section 13, and part 3 of the facts page), and the four back-end tests that fail by chance | Sonnet high | The whole back-end set passes three times in a row here, and GitHub's run is green after the next push |
| TH | "Thermal" and other single words, in all four places. The suggestion buttons that match pieces of words ("Temple" counts as "temp") | Opus medium | The Portal 2 beam question gets no power notes, no power buttons and no wattage. "My Deck runs hot in Portal 2" still gets them |
| YS | "Yoshi's Story" gets no notes at all, because of the apostrophe | Sonnet high | A game started under that name uses a Yoshi note, and no other game's match changes unless it is on the lane's list |
| GS | The four Deep Rock class names go into the note | Sonnet high | "Gunner or scout" shows the note without the "No close match" line, with the session's test library |
| MQ | Two new test questions that share no word with their notes. The PC measuring script that searches every game when it cannot place one. Lands after GS | Sonnet high | 30 of 30 marked questions, and the script does what the plugin does |
| FR | One more try at the follow-up rule after "I have no notes", on this PC only | Opus medium | It keeps at least 47 of 48 good notes and holds back at least 40 of 55 loose ones. If not, nothing lands. **It stays switched off either way** |
| HK | Three small ones: "Random" read two ways, the stray byte in a test file, the empty services folder | Sonnet high | Each test is seen to fail once. The plugin opens and answers after the next deploy |
| DC | The D-pad check cannot see buttons that get their settings from a helper | Sonnet high | A wrong setting put there on purpose turns the check red |
| UC | Code nothing uses | Sonnet high | The Deck's walk of Main and the Ollama tab is the same as before |
| SM | Words after a broken status mark show only at the end | Opus medium, Opus max reads | With the stand-in AI, the words show while the answer is written, with no mark and no uncovered spoiler on any frame |
| SA | The stand-in AI (section 6) | Sonnet high | The plugin asks it a question and shows its words |
| CS | An opened spoiler cover can shut itself when the list of underlined words arrives just after the press | Opus medium | The cover stays open and the highlight stays on it, with the list made to arrive late |
| UR | The first Up from the top of a freshly drawn answer lands on Retry, where an A asks the question again (plan 113, seen on the Deck 2 times of 2). With it, maybe (d), a replaced answer that puts the highlight on Retry | Opus medium | Up lands on the question's text 5 times of 5 after changing chat and back, and 3 of 3 after an answer finishes. Left from the question still reaches Retry |
| FN | Three highlight bugs plan 113 found: pressing the lit word button on Search, "From the notes" not scrolling into place, and maybes (a), (b) and (c). A maybe is made to happen first, and closed as "not so" if it cannot | Opus medium | The highlight stays where it was after the second press. "From the notes" is in view when opened |
| RD | A download refused twice leaves no reason on screen | Sonnet high | The reason stays until the next press |
| LC | The look check learns that a sideways row is cut on purpose | Sonnet high | No finding on the game buttons, and a button cut by mistake is still found |

**Wave 2, each after its Deck measurement in block 1**

| Lane | The bug | Model | Pass |
|---|---|---|---|
| DK | Left or Right in the dock moves the answer about 70 points | Opus medium, Opus max reads | Ten presses from the middle of a long answer leave the page where it was |
| KS | Dropped 2026-12-23: not a bug, the drawn ring is centred on the dot (`workshop:test-evidence/plan114-B1-SLIDER-PIXELS.json`) | None | Not needed |
| HS | On Hades, story detail while an answer is written (failed 18 September) | Opus medium, only if it fails again | The cover shows while the answer is being written |

**Wave 3, from your picks on board 13 (section 4).** The picks are in, so ST, WD and AW start with wave 1. MN waits only for its "before" in
Deck block 1.

| Lane | The bugs | Model | Pass |
|---|---|---|---|
| MN | The Accent menu hides "Wild". The chats menu cuts "Save to Desktop note" at Large | Opus medium | The Accent menu opens upward and all four choices are whole, at Normal and at Large. The chats menu says "Save to Desktop", whole at every size, and still saves the note |
| ST | No notice for a star on a model the PC lacks | Opus medium | The star is dimmed and the right one of the three reasons stands under the name. A does nothing and saves nothing. A PC that cannot be reached is not called "missing". With the PC on, a model it has can still be starred |
| WD | The "picture too big" words, and the test name on the Developer tab | Sonnet high | The picked words, everywhere they appear, the troubleshooting guide too |
| AW | The pop-up for an answer that broke off while the panel was closed | Sonnet high | The picked pop-up shows once, and only then |

**No lane, only Deck work or paperwork**

- **Five old saved walks:** three are dropped because newer walks cover them, the fourth because its card was removed on purpose. The
  route walk is saved again after a Strategy answer with a route.
- **Decky 4.0.0:** your answer of 20 December stands, no README note. What is left is one try of the released 0.6.0 on the new Steam, in
  the wipe block.
- **Down from the chat's name skips a question in two small cases** (found by plan 113, your call): it is not on board 13. The session has it
  drawn in its first hours and asks you at a check-in. Nothing is built before your pick.
- **The Developer tab's settle:** stays open. The film with Reduce Motion on is made for your checks page.
- **The README clips:** the missing ones are filmed near the end. The old ones are replaced only on your yes.

**Who waits for whom.** All of wave 1 builds at once, and GH lands first. GS before MQ. UC before DK, because they share a
style file. Two lanes that share a file never land back to back: the second is cut from the new tip.

**Landing** is one at a time through one queue ([lane-rules.md](../agents/lane-rules.md), `scripts/land_queue.py`), the full checks once per
landing, **and only after the auditor has read the change.** Helpers run their own tests only, never the full set.

## 8. The auditor and the second opinion

**The auditor (Fable 5.2, high) reads, and nothing lands or passes without it:**

- **Before go:** this plan's lanes against the code plan 113 left behind, and against your answers and picks.
- **Every change before it lands.** Does a test fail without the fix, at the level the Deck check looks at? Does the change do only what its
  lane says? The answer is "land", "land after these changes" or "send back".
- **After every Deck block:** each pass against the evidence file's own words. A pass the evidence does not carry is written "unclear".
- **Before the wipe and before the heavy game:** the backup, the put-back and the stop steps.
- **Every bookkeeper sweep, by sample,** and the report at the end.

**The second opinion (Opus 5.6, max), each question logged in section 15:**

- **S1:** the 26 new tries (section 6), before Deck block 2.
- **S2:** lane DK, the measurement and the fix. **S3:** lane SM, the fix.
- **S4:** any fix that fails its Deck check twice, and any check that could not run twice in this session.
- **S5:** anything the session is about to park, leave out or call impossible. **Nothing hard is dropped without this read.**
- **S6:** each of the 26 that is about to be closed on your word: is it true that nothing more can be tried?

## 9. The Deck, in blocks

**The Deck does not wait for the helpers.** Block 1 starts at go, and blocks run back to back. One driver at a time, a fresh one per block
with the last one's handover note. A block is at most 4 heavy checks or 12 light ones. Every check says what must be true before it
starts, the exact presses, and what a pass is in numbers. Evidence goes to the workshop repo, one file per check, a picture for every look.
Every file says "outside monitor".

| Block | What | Notes |
|---|---|---|
| 0. Setup | Nobody else holds the Deck. Build equals the tip. Keep-awake hold taken and read back. Settings, chats, notes and library backed up to this PC and checked. Installed models and versions written down. A test chat made | Backups never go into a repo |
| 1. Measurements the fixes wait for | The dock, one press at a time, with who asked for each scroll. The slider ring. Hades while an answer is written. Every tab's look check on the build plan 113 left. Plan 113's group G1 | Feeds wave 2 and gives the "before" for lanes UC, UR and MN |
| 2. The 26, no download and no game, two drivers | Numbers 8 to 13, 15, 17, 19, 20, 22, 23 and 26 | After S1. Number 16 once lane LC has landed |
| 3. The stand-in AI | Numbers 3 to 7, 14 and 21. Lane SM's check | After lane SA |
| 4. Downloads | Cancel on the download bar with a note open and after reopening (V3). The boxes that name the storage site (V13). A community copy pulled, then removed (part of V12). Plan 113's Update box (group G3) | V3 needs a download over 1 GB. The Update box needs about 1.5 GB, and only shows when Ollama has an update |
| 5. A light game | Numbers 1 and 2. The "Headline first" pictures (P1). The made-up-boss half of the borrowed advice (K2). Free play on Main | |
| 6. The notes library | Slow removal (V4, number 25). The test library in: "gunner or scout", Yoshi's Story. Your library put back, files and version setting both checked | A put-back has two halves |
| 7. After each batch of landings | One deploy, never under a running game. The first open after it is read once (group G2). One check per fix. Free play on Main with and without a game. The look check on each tab a fix touched | A second failure goes to S4 |
| 8. The wipe (**moved to the next bug plan on 2026-12-24**, steps in [114-runbook-block-8-wipe.md](assets/114-runbook-block-8-wipe.md)) | The auditor reads the steps first. The log after a wipe (V14), the PC address box's name (V22), number 18, setup without the note-search model (part of F11), the released 0.6.0 tried once. Then everything put back and compared with block 0 | One wipe serves all of it |
| 9. The films (**moved to the next bug plan on 2026-12-24**) | The missing README clips, and the Developer tab with Reduce Motion on | New wording for every take |
| 10. The heavy game | Number 24, last of the unattended blocks. Then the claim in pick 4: a question with a picture that fails beside the game, asked again with the game closed. If no picture fails, it is written "could not run" | If the Deck stops answering and a Steam restart does not bring it back, Deck work stops and the session says so |
| End | Smoke test on the final build. Test chats, chips and models removed, the AI's address and every setting as in block 0, the game closed, the holds released, then the night command | |

**What plan 113's night on the Deck taught, for whoever writes the blocks**

- **The rig's readiness check may stop at a tunnel note from 15 November.** The note is old and its program is gone. Check that nothing
  answers there, write it in the log and go on. Nothing is deleted without the maintainer's yes.
- **Never write "slowly" for the three Lefts.** The plugin starts its count again when two of them are over two seconds apart.
- **The "before" walks are saved** as `workshop:checks/P113-*-before.json`, made on the outside monitor by `workshop:scripts/plan113-walk/`.
  An "after" walk uses the same script. The Search walk with 41 matches needs more than 120 presses each way.
- **The test chat about Portal 2's excursion funnel is still on the Deck** for those walks. It goes at the end with the other test chats.

**When a gap opens,** the driver takes from this list, in order: the untried rows at the bottom of
[the owed-checks page](assets/114-owed-checks.md) that the rig can reach, the saved walks replayed at Tiny and at Large text, and a free-play
sweep of a tab nobody touched. What it finds is filed like any new bug.

**The Deck's own screen (you pull the cable, one minute).** Then the rig runs V20, V32 and the small own-screen pieces by itself, and you
look over each tab once (V1).

## 10. What stays yours, shortest first

33 entries, about 2 hours 40 minutes. The session puts each on [your checks page](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4), in a "Plan 114" round, with its
pictures, so the first group needs only a phone. The letters are those of the owed-checks page.

| When | What | Minutes |
|---|---|---|
| From your phone | Ten yes-or-no questions with pictures: V15, V26, V35, V37, F2, F7, Q3, Q4, Q7, Q9 | 15 |
| Cable out | One look at every tab, then the rig carries on | 5 |
| At the Deck, by hand | Steam's keyboard, a finger, typing a model name, how smooth it feels: V5, V12, V27, V36, F3, F5, F9, F15, P1 | 24 |
| On the child account | V6, V18, F4, F6, F13, and one walk of the Permissions tab under the lock (P113-PERMISSIONS-WALK) | 28 |
| In an evening of play | The memory bar, keep-alive, Auto mode: F10, F12, F14 | 15 |
| Reading | The ten replies, plan 100's wording, two samples of ten, ten old notes: Q1, Q2, Q5, Q10 | 55 |
| Any time | Install from the README's address (F1). The night report and the safety stop (P3) | 18 |

Two more things only you can do: publish the new notes library, and say yes to the README clips.

## 11. Paperwork, new bugs, and staying awake

**Both roadmaps are brought up to date after every landing and every Deck block,** by the bookkeeper, from result lists copied out of the
evidence files. The session checks each of its commits and the auditor samples them. Nothing is called verified that was not.

**The bookkeeper's first sweep, before any lane:** your answers and picks as a decision, word for word. The five bugs of section 13
that are not on a list yet. The Stop press closed on your word. The Decky entry corrected. The Yoshi entry's cause corrected. V9 and V19 closed with
their evidence named. The eight stale lines at the bottom of the owed-checks page made true. A testing row for every lane. Whatever plan 113
already fixed.

**A new bug found on the way** goes on the roadmap the same hour and gets a real try in this session: one round, audited like any other, and a
second with the second opinion if the first misses. **A new owed check** runs in the next block if the rig can reach it. Both go in the report.

**Staying awake**

- **This PC:** `python scripts/keep_awake.py --hours 14` in the background from the first minute, started again before it runs out, and the
  app's own keep-awake asked for.
- **The Deck:** the rig's keep-awake hold, taken at the start of every block and read back. In any gap one harmless press every five minutes.
  The battery is read at every block's start, and under 20 percent the session says so and stops pressing.
- **The usage windows:** the session does not stop or wait for one. If the limit itself cuts everything off, a background timer set for the
  reset and a check every twenty minutes wake it, and each helper goes on from its own copy. The weekly limit works the same way. Paid extra
  usage is off in your account, so nothing costs more.
- **Your check-ins:** the log (section 15) gets a few lines after every landing and every block and is committed. A question for you goes on a
  list with the safest choice taken meanwhile. The phone rings only when something is truly stuck.

**Never:** call a bug fixed that was not seen fixed, or write "passed" for a check that was closed on your word. Merge to main. Push outside
section 12, call 1. Switch branches in the shared folder, stage everything, or stash. Type a PIN, a password or a real key. Ask a test question
in one of your chats. Print the settings file's values. Publish a library. Reload the plugin under a running game. Delete anything of yours
that is not in a backup made that hour. Leave a test model, the stand-in's address or a network rule on the Deck. Raise a file's size limit.

## 12. Calls in words: what holds if you say nothing

| # | The question | Holds if you say nothing |
|---|---|---|
| 1 | Pushing | Two pushes to `experimental` if the push switch is on (section 14): one after lane GH, to see GitHub turn green, and one at the end. With the switch off you get the one command instead |
| 2 | Words after a broken status mark show while the answer is written, not at its end | Built. It is rare, and nothing new is drawn |
| 3 | Which single words still mean "the Deck's power" | A word counts alone only when it has no other meaning in games ("TDP", "wattage"). The rest need a second word beside them or the Deck named. The list goes in the report |
| 4 | The released 0.6.0 is installed for one try in the wipe block | Yes, then today's build is put back |
| 5 | If Fable's own weekly limit runs out | Opus 5.6 max audits until it is back. The log says which changes |
| 6 | The new notes library | Not published. It holds your class names and the fixes of plans 104 to 111, and waits on your two reads of ten |
| 7 | The follow-up rule after "I have no notes" | Stays off, even if lane FR finds a better one. You see the numbers |
| 8 | The Developer tab's settle | Stays open. If the film shows nothing, the report says so and asks once |

## 13. Found while planning, for your attention

- **GitHub's own test run has been red since 16 November, on ten pushes in a row,** and neither roadmap says so. The latest run has 15
  back-end tests failing. Our own full checks run on this PC, on Windows, and were green. GitHub runs Linux. **All 15
  look like mistakes in the tests, not in the plugin.** Twelve are proven: their folders lie outside the home folder on GitHub, which the plugin
  rightly refuses, and moving the home folder on this PC makes the same twelve fail (all 23 tests in those four files pass otherwise). One needs a
  helper package GitHub does not have. The last two are read from the code only: a test that gives a folder a name the plugin still reads, and one
  that expects two threads never to share a number. Until then a real break would not stand out there.
- **The suggestion buttons match pieces of words.** "Temple" counts as "temp", so a temple question gets heat buttons. Read in the code, not
  tried.
- **Two old failures sit only in the hand-testing pages:** Hades story detail while an answer is written (18 September) and the slider ring
  (26 September). Both get a new measurement in block 1.
- **The Yoshi's Story entry has the wrong cause.** It is not about typing "ys". A game started under the name "Yoshi's Story" gets no notes,
  because of the apostrophe. Four other games with a comma, colon or apostrophe in their names are helped by the same fix.
- **Two entries were already answered:** the Decky README note (you said no on 20 December) and the Stop press (it has had a guard of 0.6 seconds
  all along, and the rig pressed seconds later).
- **The PC measuring script searches every game when it cannot place one,** while the plugin attaches nothing. So some of our measured scores
  may not match what a player gets. Lane MQ.
- **"Save memory" is the default screenshot size,** so a message that says "try Save memory" helps almost nobody. Board 13 has other words.
- **Plan 113 has already fixed most of the tests that fail by chance.** Four are left for lane GH. It also found seven new bugs in one
  night, six by writing tests for the D-pad and one on the Deck (Up lands on Retry). They are on the roadmap and in section 7.

## 14. Before you say go

1. **Plan 113 has reported** (22 December). No other chat is landing or using the Deck. The session checks this itself. At 08:33 on 22 December the
   brainstorming chat was writing a plan for the simpler app (board 14). That one waits: it changes the same tabs, so it is not built while this session runs.
2. **Your picks on board 13: done,** all six (section 4).
3. **Section 12:** write back only where you disagree.
4. **Best moment:** after Wednesday 23 December, 08:00, when the week's usage starts again. At 08:33 on 22 December the week stood at 62 percent,
   and Fable's own week at 53. The last sweep of this size ran from the evening of 14 December into 16 December.
5. **The Deck:** official charger in, monitor in, no game running, and Steam's own auto-sleep off while plugged in.
6. **This PC:** plugged in, Windows updates paused, phone notifications on in the Claude app.
7. **The push switch,** if the session should push by itself: `BONSAI_ALLOW_PUSH=1` set before the app starts.
8. **Open a new chat in the bonsAI folder, pick Opus 5.6 at extra-high effort, choose a permission mode that does not stop to ask,** and say
   "Run plan 114".

---

## 15. The log

Times are local.

**2026-12-23**

- **07:17, go.** Your "Go" answered a message that named the full wipe, the library removal, the downloads and the Steam restarts on the Deck.
- **07:17 to 07:30, checks.** Types, D-pad check, screen tests, light checks and build are green. The back-end tests: 5,727 of 5,727 green in a
  split run (137 s). The normal back-end run showed failures, because the first split run, started beside it, held the same test library file.
  The split script now keeps those 17 files in one process. The Deck: reachable, no game, on the outside monitor, 9 chats, 46 settings.
- **Backup of the Deck** made and checked: settings, chats and library 36 of 36 files, the AI program and its models 66 of 66. It lies outside
  both repos.
- **07:32, first launch.** On your word 15 helpers at once, and then the rest too, instead of ten. The helpers started a few minutes before the
  auditor's answer. It said go after small corrections, and each helper got its own by message. Running at 07:40: GH, SA, TH, SM, UR, FN, UC with DC,
  ST, YS, GS with MQ, HK, RD, LC, WD, FR, the drawing, and Deck block 1A. Only MN waits, for block 1A.
- **07:33, today's build is on the Deck.**
- **07:36, first paperwork done:** the decision, five bugs filed, eight stale lines, the new testing page.
- **About 07:37, CS and AW are back.** The auditor: both may land. CS gets one more test first. AW's rare case (words called "kept" when saving
  failed) is filed, not fixed: a finished answer's pop-up has the same gap.
- **LC:** the task text asked for a kind of finding the check never had. Taken out again.
- **07:39, your word on the Deck driver:** "Yes on that split for today and moving forward". Sonnet 5.6 medium for written lists, Opus 5.6 medium
  for the checks nobody has managed to make.
- **07:45 to 07:52, GH lands** (8 commits, tip `6e48556ea`), every check green. One other test failed once by chance and passed on the second try. GH
  has fixed that one too. Not pushed: the command is with you.
- **07:47, Deck block 1A is done,** all rows measured. The dock slides for two reasons (72 points a press from Steam, 321 more on the mic from us).
  The first Up lands on Retry 4 of 4. **The slider's ring is not a bug:** it is centred to the pixel, the old number was an invisible box. Lane KS is
  dropped. A smaller fault was found there instead: at both ends the ring sticks out 3 pixels past its card (lane KS2).
- **07:49, Deck block 1B starts** (Sonnet).
- **07:51, S1:** the second opinion starts on the 26 checks. **Back at 08:06.** It replaced seven ideas and gives three no Deck time:
  [its text](assets/114-second-opinion-26-checks.md), [the list built on it](assets/114-runbook-block-2.md).
- **07:52, the auditor on ten lanes:** land for ST, HK, WD, SA, LC, UR, RD, GS with MQ. Changes first for FN (a row that turns grey kept the
  highlight) and TH (real complaints lost their help). Both done, TH after a second read that closed two leaks.
- **07:52, the landing queue starts:** one lane at a time, the full checks after each, six to seven minutes. CS landed 07:59, YS 08:05.
- **07:53, your picks on board 16:** both stay as they are. Nothing is built.
- **FR is finished and nothing lands.** The new rule kept 48 of 48 good notes and held back 46 of 55 loose ones, but 41 of 183 ordinary questions
  would have lost their right note. The switch stays off. Its idea for a next try needs a fresh set of questions.
- **TH's own checks printed a few of the held-back test questions.** They are no longer fully unseen by the one who wrote those rules.
- **08:03, DK is built** and waits for the second opinion (S2) and for a Deck test of the rule itself. **UC and DC** are cleared after one good
  catch: a check that guards an old lesson had gone with the unused code, and is back.
- **Being drawn:** board 17, three small looks (power buttons under a story question, a stopped question, the note on a dimmed star).
- **08:18, Deck block 1B is done.** Hades kept its story covered in 2 of 2 questions, three more before it closes. New faults: Right back from Steam's
  menu rings the whole answer, the highlighted question slides under the title, greyed menu rows look usable, suggested questions name late bosses.
- **08:18 to 09:14, Deck block 2 (Opus): ten numbers of the 26 ran.** 2, 8, 9, 11, 15, 17, 19, 22 and 26 passed, and the idle half of 13. Number 1 failed, a real
  fault. The auditor read all but 1 and 2. **12, 14 and 18 are closed without the Deck,** the second opinion and the auditor agree why.
- **08:22, your picks on board 17:** the suggested way on all three tabs. Lanes PA and PB build them.
- **08:32, S2 on DK: sent back.** The Deck tried the first rule in the live page: 53 points a press instead of 72. The second way (no padding while the focus is in
  the dock) moved nothing. Second read: land.
- **08:36, a serious old fault found by DK's test:** Steam's keyboard covers the whole question box. Our own pinned panel height since 8 October. Lane KY. Second
  opinion: land after harder tests, together with DK. The try with a script failed through the script. The real build is tried after landing.
- **08:55, the first ten landings are done,** tip `6c6731737`.
- **09:04, the lost page focus can be made at will:** highlight on the question box, A, close Quick Access with the keyboard up, open it. Cured by one more
  close and open. It cannot be ended or prevented from the page (measured, block 3). Lane LO repairs what a person meets in it.
- **S3 on SM, four reads:** two faults, then three, then two. All cured but one, kept on purpose: words after a cut list of the Spy's lies count as lies. Found on the
  way: at the two heaviest accents nearly every Spy answer showed his list of lies since 15 December.
- **09:35, the landing queue stopped, and the usage limit was reached.** One test file could only be loaded beside a neighbour. Not a fault of the lane being
  checked. 18 sets were in by then, last green tip `5ee40333d`. The Deck was put back.
- **12:12, on again.** Your pick on board 18 (11:49): no names until you say one. Lane PN builds it.
- **12:20 to 14:25, the screen tests went red four times, never by a fix.** The maintainer played on this PC, all 20 cores were full. Tests ran into their time
  limits, and one long walk held up the test program itself. Lane HV repaired the tests. My first version of that repair was too wide and turned the full run
  red. While the PC is in use the checks now run with fewer workers and longer limits. After a red run only the files that failed run again, alone.
- **12:47, block 3 done:** numbers 20, 5, 6, 4, 13 and 3 pass. Two new faults for lanes NL (long numbered lists start again at 1) and SN (a stopped answer
  lost its details, and right after Stop showed the ones of the question before).
- **12:52, Hades could not start:** Steam says the account plays on another computer. The driver pressed Cancel. No Steam game on the Deck until the maintainer
  has stopped playing.
- **13:08, block 5:** number 23 and the download bar's Cancel pass. **13:53, block 4 and the first half of 6:** number 25 passes on the second try, the
  library went twice and is back. The starter-set boxes, community copies, the Chats menu and the notes switches pass.
- **13:59, a test build with every waiting fix goes on the Deck** (copy `p114-all`), so that the checks do not wait for the landings. It showed one clash
  between two lanes hours before the queue would have met it.
- **14:03, the wipe's steps are written and read by the auditor:** go, after seven changes. The AI program and its models are moved aside first.
- **14:12, board 19 is live:** four calls about wrong or missing words. "Installed (0)" was found through a red test that had read too early. The fault itself
  was read in the code and is still to be seen on the Deck.
- **15:25, block 7A on the test build:** 15 of 17 rows pass. The question box stays above Steam's keyboard, and the answer moved by 0 on 50 presses in the
  bottom row. Two rows failed only with the page focus lost. Lane LP repaired both within the hour. Number 21 passes. Lane RW has four small finds.
- **15:28, landed so far, each with every check green:** YS2, DK, HV, KY, PA. Last green tip `dd84c4535`. Not pushed: the command is with the maintainer.

- **15:40 to 16:45, the second and third test build.** The lost-focus repairs pass: every line of the Session panel is met, Left reaches Retry, everyday walks are
  unchanged. Number 1 passes. Seven menu rows pass. The landings stopped once, rightly: a record of the Ask screen's start-up order was not updated by two lanes.
- **16:45, the usage limit. 16:46 to 21:35, this PC slept. 21:41, the app ended.** Nothing was lost.

**2026-12-24**

- **12:08, on again.** Board 19 was "almost unusable on phone". The shared parts of the boards have a phone layout now, and boards are looked at one phone screen at a time.
- **12:19, board 19 picked:** tab 2 A, tab 3 B, tab 4 B. Tab 1 was not understood. It came back on board 20 with two photos of the maintainer's own Deck: with the AI silent the
  models box says 0, with the same two models. **12:55, board 20 picked:** 1 A, 2 C, 3 A. Lanes SU, MW, AH and NB build the picks.
- **12:38, all lanes of 23 December are in.** The landed product files are the same, line for line, as the test builds the Deck had. So the evidence carries over.
- **12:44, sweep 4 of the bookkeeping is in:** 36 entries closed, 0 of the 208 old ones lost.
- **12:58, the maintainer pushed** (`4d819176d`). GitHub: 1 of 5,691 back-end tests red, down from 15. It leaned on an installed Ollama. Lane GT repaired it.
- **13:01, the maintainer's word on the rest:** the Deck may use the Steam account today, in Steam's offline mode. The wipe and the films move to plan 116, planned in its own chat. The two
  chats talk through a handover file. Plan 116 found the red test on GitHub first.
- **13:13, block 7B is done on the fourth build:** 9 of 11 rows pass. The page that jumped under an underlined word was an old fault, not yesterday's. Both that and the rename box are repaired.
  The fifth build, with today's work, is on the Deck.
- **13:43, board 20's picks are in:** "no answer" with Try again in the AI models box, and a switch for models bonsAI does not know that works. Tried and turned off again, it leaves "Open source only"
  as it was. An answer that breaks off early keeps the words that were read (lanes NB and CW).
- **13:32 and 14:06, the maintainer pushed.** The first run showed one new screen test that read a line too early on GitHub's slower machine. Repaired, with five more spots like it.
  **14:18, GitHub is green on everything, for the first time since 14 November:** 8,996 screen tests, 5,703 back-end tests (24 sit out there).
- **14:15, plan 116 is written, and since the maintainer's word there it is part of plan 117,** the feature session. Plan 117 gets the handover.
- **14:43, block 7E is done on the fifth build:** the summing-up line, the page jump, the passed-over models, the pinned questions, the hint under the PC address and the large words pass. The
  achievement list can be read by a plugin (for plan 117). After a long answer the summing-up line stands below what is seen. That is what card A said, so it stays.
- **Found on the way and repaired the same afternoon:** the Chats menu was dead when the panel had lost its focus (CM). The highlight was gone after two Clear buttons on the Developer tab (RC). The
  "Connected" of an old PC address stayed under a new one, and a late answer could bring the old address back (CA). Down skipped "AI models" without the focus (AM).
- **Why the tests had not seen the last one:** Steam draws its highlight a moment after the move, our stand-in drew it at once. Lane LR runs all such tests with a late one.
- **14:43, the sixth build is on the Deck. 14:56:** the Chats menu and all four ways out of the rename box pass there, with and without the focus.
- **15:36, block 7F is done on the sixth build:** the Chats menu, the two Clear buttons, an answer cut off early, the switch for unknown models and "no answer" pass. The return to the chat's name is
  0.1 to 0.35 seconds quicker, 1.7 in all. One row failed on old words: a raw timeout line when a PC does not answer. Six such words and calls went to plan 117.
- **15:41, all stand-ins draw the highlight late now, as Steam does** (lane LR): 434 test files, two real skips found and repaired before anybody met them: the strategy choices, and Up from a cover.
- **15:55 to 16:39, the help words at the bottom (lane HS):** without the panel's focus they stayed on an earlier row. The first repair also placed the page, and the Deck showed it fighting with Steam's own
  slide: there, back, and there again. It had not landed. Now Steam alone moves the page in that state. Passed on the eighth build, landed 16:45.
- **16:05, plan 117 has landed,** with board 22 picked. Plan 116 is a part of it.
- **17:00, block 7G is done on the eighth build:** AI models, the old "Connected", the strategy choices and the cover pass. Measured: with normal focus Steam's highlight comes 17 ms after a step.
- **17:01, the ninth build is on the Deck and block G has started:** first Up from "Close all" (lane FU), then Steam goes offline and the games run.
- **17:12 to 19:17, Steam was offline for the games,** with no password asked either way. Two rounds: Portal 2, Hades and God of War, all at their own menus, no save opened.
- **17:52, number 24 passes:** beside God of War the first word came after 39 seconds, the end after 45, no freeze. The first try had copied a made-up test answer out of our own test chat. Real answers
  are only judged in a clean chat since then.
- **The maintainer's claim about pictures holds:** "Ask anyway" sent the question without its picture, and so did the round arrow (lane AA). **18:57, proven on the eleventh build:** the AI read the menu's six
  words beside the game. On one try the free swap fell to zero, without a freeze.
- **Hades gave an outcome away** (question 3). The list of phrases is wider (lane EC): 1 of 25 fresh ways of asking before, 11 now. The question is covered from its first word. The entry stays open.
- **With the game notes off, note buttons still came** (lane NF). Fixed and seen.
- **17:27 and 19:13, sweeps 5 and 6 of the bookkeeping are in.** The first one was red for ten minutes: a test still looked for a number where the guide now has a word.
- **18:05, numbers 7 and 16 pass.** The auditor confirmed 7, 16 and 24, condition by condition. Only number 10 is open.
- **18:48, block 7I is done on the tenth build:** 13 rows, all pass.
- **18:18, the checks page has a round "Plan 114"** with six cards for the phone.
- **19:22, the last block, 6B, has started:** the test library, number 10, and the put-back.
- **19:51 to 19:58, number 10 passes,** the last of the 26: in a clean chat the mod's own rule was told, 8 of 9 names. In the chat with an older general answer the small AI repeated that one. The switch
  is off again.
- **19:36, Yoshi's Story finds its notes,** with the game running and Steam offline for ten minutes. "Gunner or scout" finds the class note with the test library.
- **20:01, the maintainer's library is back,** version 2026.11.10, every file equal. **20:08, the Deck is put back:** eight chats unchanged, 0 of 46 settings different, Steam online.
- **20:10, plan 114 is finished.** Six cards wait on the checks page. Plan 117 takes over.

## 16. The report

**24 December 2026, 20:10.** Written by the one that ran the session (Opus 5.6). Plain words first, the technical part at the end.

### 16.1 What needs you

| What | How long | If you do nothing |
|---|---|---|
| **The last upload.** One command, in the chat | 1 minute | GitHub stays at your last upload |
| **Publish the new notes library.** Your Deck still has the one of 10 November. Until then Hades' button "Heat and the Pact of Punishment" stays, and the new notes and class names are not used | 5 minutes, after your two samples of ten | The old library stays |
| **Six cards on [your checks page](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4),** round "Plan 114". Yes or no, from the phone | about 9 minutes | They stay open |
| **Your "go" for plan 117.** Its nine features are picked, and what is left here is on its list | 1 minute, in a new chat | Nothing starts |

**Small things that look different and that you did not pick:** on Settings "Clear cache..." and "Clear all data..." are the same width now. "Sum up this chat" after a
long answer shows its line far below what you see: that is card A as drawn, but it looks different on the real Deck than on a board. Say so if you want it to move.

**Small traces on the Deck:** Yoshi's Story stands on top of the recent games in Steam and in RetroArch. Its start made an empty save, which was removed (there was none before). One test picture of
23 December is still in Steam's screenshots. Some files of much older plans (77 to 110) lie in the Deck's home folder, and about 7.5 GB of backups of this plan on the PC. Say the word and they go.

### 16.2 In numbers

- **The 26 checks nobody could make: 23 passed, 3 closed, none open.** The list is in 16.6.
- About 110 changes a person can notice, in three days. Eleven test builds went on your Deck, and 171 result files came back.
- **Bugs, the honest count.** At the start both lists held 28. Of those 23 are done or closed and 5 are left: three wait for you or for a new film (the README clips, the released 0.6.0 on the new Decky
  Loader, five old recorded walks), two are partly done. **On the way 64 new ones were found:** 59 of the smallest kind, 5 one step up, none bigger. So 69 are known today. "Toward zero" came true for
  the old bugs and not for the list. The Deck was looked at more closely than ever before, and most of the new ones are a cut word or a highlight in a rare case.
- **Checks still owed:** 40, from 58. Many of them need your hands, your eyes or the Deck's own screen.
- **GitHub's own tests are green again, for the first time since 14 November.** They had been red on ten uploads in a row. All 15 failures were mistakes in the tests.
- **Your things:** 0 of 46 settings differ, the PC address is yours again, your library is back file by file, your eight chats are unchanged, Steam is online.

### 16.3 What works now, seen on your Deck

**Answers.** An answer that breaks off keeps the words you had read, also when it breaks at the start. Stop loses no letters and keeps Show details. A long numbered list keeps
its numbers. A broken hidden mark never shows, and never opens a cover (16 of 16, on nearly 2,000 pictures of the screen). An opened cover stays open.

**Asking again.** "Ask anyway" and the round arrow take your picture along. **You were right that pictures fail beside God of War. It was neither the memory nor the AI: bonsAI left the
picture behind.** Words you have typed stay when you press the round arrow. Seen on the Deck: beside the game the AI read all six words of the menu from the picture. On one try the Deck's spare memory fell to zero, without a freeze.

**God of War.** The AI answers beside it: first word after 39 seconds, done after 45, the game kept 26 to 31 frames, no freeze. **The game stood at its main menu.** Real play may need more
memory, so the warning stays.

**The question box.** It stays above Steam's keyboard. The answer behind it no longer jumps when you walk its row.

**The AI models box.** With the AI silent it says "no answer" and offers "Try again", in place of "0 installed". A model of your own can be used, with a switch. A star that cannot work says why.

**When the panel has lost its focus.** That happens after typing, closing Quick Access and opening it. Buttons were dead or skipped in some fifteen places. They work: the chats menu,
renaming, Show details, underlined words, the Session panel, strategy choices, "AI models", "Close all", the help words at the bottom.

**Your picks** from boards 13 to 20 are built, and all but the ones named in 16.4 were seen.

### 16.4 Landed, but the check is still owed

- **Suggestion buttons that name nobody before you do:** built, but one mark lives in the notes library, so it needs the new library. With the test library in, no button named anybody, and "Heat" was gone.
- **The question box above Steam's keyboard:** seen on the monitor. The rest of its list and three looks need the Deck's own screen, with the cable out.
- **Class names in Deep Rock Galactic: Survivor** ("gunner or scout?") and the other new notes were found with the test library. You get them with the new library.
- **Games added from a file,** with "(USA)" in the name: no such name is on the Deck. Yoshi's Story itself finds its notes now, seen with the game running.

### 16.5 Failed or unclear, and why

- **A question about how a story ends can still slip past the cover.** Hades showed it. The rule is a list of phrases. It caught 1 of 25 fresh ways of asking before, and catches 11 now. A list
  cannot do much better, so the entry stays open. The two questions from Hades are covered from their first word now.
- **In one chat, a question about a new game can get the old game's answer,** nearly word for word. The small AI copies what stands in the chat. New, and the most important one handed on.
- **The pop-up cuts a long first sentence** after about 80 letters, sometimes before its point.
- **After renaming a chat** the highlight needs about 1.7 seconds to come back (2 before), and a Down in that time does nothing.

### 16.6 The 26 checks

**Passed (23):** 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 16, 17, 19, 20, 21, 22, 23, 24, 25, 26. **Closed without the Deck, with the reason (3):** 12 (it is on no screen, a test holds
it), 14 (both sides were seen on 15 and 16 December), 18 (there is no second language). **Accepted on your word: none. Open: none.**

Two of them carry a limit. **24, God of War:** the game stood at its main menu. **10, load order:** the help for mods works when it is switched on, but it is switched **off** in what you have. It told
the right rule in one clean chat, for one mod, and left out one of nine names. Whether to turn it on is a decision of its own.

### 16.7 Handed on to plan 117

Six wordings and calls that need a drawing first (a raw timeout line, "Install Ollama" while the AI is silent, "model policy tiers" on a suggestion, "Ollama request failed", a pop-up that is cut
short, where the summing-up line stands). Should a button offer to beat somebody you only asked about? Should the Kids lock cover the model switches? A question's bubble does not show that it
carried a picture, and a strategy choice loses it. The wipe, the films, and every entry the last sweep left open.

### 16.8 The code work, for the technical reader

About 245 commits since the plan. Product files: 206 changed, +4,593 and -1,446 lines. With tests and scripts: 398 files, +17,528 and -1,971.

- **Lost page focus** (`src/shared/dpad/`). Steam's ring walks on while the page has no focus, but a bare `element.focus()` moves nothing visible. Each hop is now Steam's own transfer onto a
  registered nav node in that state: `lostFocusHop.ts`, `takeStopInTabBody.ts` (one helper for six buttons), `ringArrival.ts` (the ring's arrival counts as the landing), `ChatsMenu.tsx`.
- **Steam draws its mark a moment after the transfer** (17 ms with focus). Code that read the ring at once said "no" and passed the press on. `src/test-harness/steamMark.ts` makes all stand-ins late,
  434 test files, and showed two more skips before anybody met them.
- **Asking** (`src/features/ask/flow/`, `py_modules/backend/ask/`). A first-piece break keeps its words (`ollama_attempt_outcome.py`, `another_model_takes_over`). `picturesAskedWith.ts` finds a
  question's own pictures, from the panel or the saved chat.
- **Connection results belong to their address** (`testedConnection.ts`), one note for each screen, so the first-time setup and the tab behind it cannot overwrite each other.
- **Spoilers** (`py_modules/backend/spoilers/ending_question_cover.py`): phrases, a person's fate, reveals. `chip_name_rule.py` and the library's `comes_late` mark hold names back from buttons.
- **A stand-in AI** (`scripts/deck/stand_in_ai.py`) makes looping, stalled, cut and broken answers on purpose. Most of the 26 checks became possible through it.

**Unexpected, and what we did**

1. The usage limit stopped everything on 23 December at 16:45, and the PC slept until 21:35. Nothing was lost. One command keeps the PC awake now.
2. Board 19 was almost unusable on a phone. The boards share a phone layout now and are looked at one phone screen at a time.
3. A repair for the help words fought with Steam over the page and flickered. It had not landed, because the Deck looked first.
4. A helper's own numbers were too kind (73 of 80 on its own list, 10 of 25 on a fresh one). Rules are counted on questions their maker has not seen.
5. The AI copied a made-up test answer out of our test chat. Real answers are only judged in a chat without test answers now.
6. The PC address in the box was once left on a test address while the note said "all back". It is not in the settings file. The box itself is read now.

**What would have made it easier**

- The monitor cable out for five minutes once: three rows need the Deck's own screen.
- Steam offline for the games from the first day. It took one press and no password.
- Fewer, bigger uploads are fine. Two of today's showed test faults that only GitHub's slower machine has.

### 16.9 How the plan became code, a short guide

1. **A fault is measured first.** A driver writes an evidence file on the Deck: what was pressed, what was seen, frame by frame where it moves.
2. **One lane, one copy.** A helper gets the evidence, the places to look and what must hold. It writes the test first and shows that it fails like the Deck did.
3. **Two pairs of eyes.** The one running the session reads every change, the auditor asks what else could break. Six changes went back that way today.
4. **Landing.** All checks run on the joined main line: types, screen tests, back-end tests in 41 groups at once, the D-pad check, sizes, headers, links.
5. **The Deck again,** on a build that is equal, file by file, to what has landed.
6. **Books last.** An entry closes only with an evidence file. "Accepted" means your word, never "passed".

**Where to look when something is wrong:** a dead or skipped button in `src/shared/dpad/` and `docs/focus-graph.md`; a lost word in `py_modules/backend/ask/`; a spoiler in `py_modules/backend/spoilers/`; a
suggestion button in `src/features/preset-carousel/` and `knowledge/chip_name_rule.py`.
