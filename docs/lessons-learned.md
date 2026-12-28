# Lessons learned

Title:      Lessons learned working on bonsAI
Purpose:    The traps this project has already fallen into, one entry each: what to do, one sentence of
            why, what enforces it if anything does, and the name of its story. Each one cost real time
            or shipped a wrong answer at least once. Most are habits. A few have a script, a test or a
            hook behind them, and the entry names it.
Used for:   Read the twelve at the top once at the start of working here, alongside
            [AGENTS.md](../AGENTS.md). Come back to the section that matches what you are about to do.
Solves:     Until 2026-09-15 most of this lived only in one AI tool's private memory on the
            maintainer's machine. A different tool, a fresh install, or a new contributor got none of it
            and repeated the mistakes.
Does not:   Cover how the code is laid out, how the two halves talk, or how to build and deploy. That is
            all in [AGENTS.md](../AGENTS.md). Does not cover the writing style rules for a file header,
            which are in [code-clarity.md](code-clarity.md).

**How to read an entry.** The bold sentence is what to do. After it comes one sentence of why. An
"Enforced by" line names the script, test or hook that enforces it, and an entry without that line has no
check behind it. "Story" names the full account (dates, plan numbers, commits, evidence files). Stories are in
`workshop:archive/lessons-history-2026-12.md`, under the heading with that name. The same file lists the
lessons that were dropped as out of date, and why.

---

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Read these twelve first](#read-these-twelve-first)
- [1. Before you start](#1-before-you-start)
- [2. Tests and checks](#2-tests-and-checks)
- [3. The D-pad and Steam's focus ring](#3-the-d-pad-and-steams-focus-ring)
- [4. Helpers and landings](#4-helpers-and-landings)
- [5. Layout and look](#5-layout-and-look)
- [6. The Steam Deck](#6-the-steam-deck)
- [7. The knowledge library](#7-the-knowledge-library)
- [8. Documents and the maintainer](#8-documents-and-the-maintainer)
<!-- /toc -->

## Read these twelve first

| | Do this | Why | Section |
|---|---|---|---|
| 1 | Stage files by name. Never `git add -A`. Never `git reset --hard` in the shared folder. | Another session's half-finished work lands in your commit, or vanishes. | 1 |
| 2 | Remove a copy only with `python scripts/worktree.py prune`. Never `git worktree remove`. | Git follows the copy's package link and deletes part of the main folder's packages. | 1 |
| 3 | Test the shape the system really produces, not one the test invents. | A fix shipped with seven green tests and did not work. | 2 |
| 4 | Break a guard on purpose before you trust it. | A check that has never failed may be checking nothing. | 2 |
| 5 | When the Deck and a code reading disagree, the Deck wins. | Only the Deck proves focus and layout. A fix was reverted on a code reading alone. | 6 |
| 6 | Steam moves the ring itself. Test its flow, and put edge moves on a `Focusable` wrapper. | A test that calls your handler and stops passes while the press does nothing on the Deck. | 3 |
| 7 | Closing a Decky popup rebuilds the tab behind it. Keep come-back state outside the component. | The state is thrown away with the old copy and never restarted. | 3 |
| 8 | Look at the screen. Assert that a control is visible, not only that it has focus. | The maintainer kept finding by eye what every walk had passed. | 6 |
| 9 | One thing drives the Deck at a time. Never reload the plugin while a game starts or runs. | Two drivers spoil each other's runs. One reload left Steam's interface gone. | 6 |
| 10 | Helpers run only their own tests. The full sets run once, at landing, one landing at a time. | Seven helpers each running the full set turned a 75-second run into over an hour. | 4 |
| 11 | Never hold a helper back for a usage-window reset. | What is left in the window is lost at the reset. Any other holding back is the maintainer's call. | 4 |
| 12 | Write to the maintainer in plain language, and draw any choice that changes what a person sees. | Plain language has been asked for five times, and a choice in words alone was sent back. | 8 and 5 |

## 1. Before you start

Several chats and several people may have this same folder open at once. Each habit below was learned by losing
work.

**Stage files by name. Never `git add -A`.** It sweeps another session's unfinished work into your commit. If it
happened, undo with `git reset --soft HEAD~1`, unstage what is not yours and commit again. Story: “staging
everything”.

**Never `git reset --hard` the shared folder to back out of a test.** It threw away a session's own uncommitted
log. Back out with `git cherry-pick --abort`, try picks in a copy, and commit a running log after each entry.
Story: “the hard reset that lost a log”.

**Do not switch branches in the shared folder.** The switch carries other people's uncommitted work onto your
branch. Make a copy instead: `python scripts/worktree.py create <name>`. Story: “switching branches in the
shared folder”.

**A copy is not a branch, and a copy you did not make is somebody's live work.** A copy's commits survive
removing its folder only while a branch points at them, so check a copy that is on no branch. A folder missing
from your list five minutes ago is in use (one removed mid clear-out was recreated with two dozen files that
exist nowhere else). Check again afterwards. Story: “copies and branches”.

**Never remove a copy with `git worktree remove`. Use `python scripts/worktree.py prune`.** Each copy's
`node_modules` is a link to the main folder's, and git follows it and deletes part of the main folder's
packages. It shows only as a type check failing about the wrong `tsc`. By hand, `rmdir` every link first (no
`/s`). To repair, move `node_modules/.pnpm-workspace-state-v1.json` aside and run `pnpm install
--frozen-lockfile --offline --force`. Enforced by: `scripts/worktree.py` unlinks before it removes. Nothing
stops a plain `git worktree remove`. Story: “the gutted packages folder”.

**`python scripts/worktree.py prune` leaves copies that were landed by cherry-pick or squash.** It tests whether
the branch is an ancestor of the main branch, and a cherry-picked lane never is. A leftover commit whose title
is in the main branch's log has landed. To judge a copy dirty, ignore generated files and `.scratch/`. Story:
“prune and squash landings”.

**To find work only an old copy holds, hash its files and look each hash up among the repo's objects.** A diff
against the main line shows thousands of added lines and makes every abandoned folder look like treasure. Story:
“treasure in abandoned folders”.

**Have every new copy print its base and confirm it is current before it does anything else.** One started 442
commits behind and reported success on code that no longer existed. The copy script writes the base into the
copy's `.base` file. Story: “the copy that started 442 commits behind”.

**Look for other sessions' work before picking a plan or decision number.** Read `git status` (untracked files
too) and the end of `docs/audit/maintainer-decisions-locked.md`. Two sessions pick the same next number, and a
clash means renaming a file other documents point at. Story: “two sessions, one number”.

**Measure the copy-paste count in the shared folder, not in a copy.** In a copy it read zero, so a lane passed
and the same commit failed at landing. The ratchet now refuses a figure measured over nothing, yet three later
landings still went red (+4 and +7 lines of copied test setup). Give a test-writing helper exact line ranges and
tell it to reuse a neighbouring test's setup. Enforced by: `python scripts/ratchet.py check` fails on a rise.
Story: “the copy-paste count in a copy”.

**Commit in a copy with the copy's own hook.** The hook path was once absolute, so a commit in a copy rebuilt
and staged the shared folder's generated files. It is relative now (`.githooks`, checked 2026-12-19). If `git
config --get core.hooksPath` shows an absolute path, commit with `git -c core.hooksPath=.githooks commit`.
Enforced by: `scripts/ensure-git-hooks.mjs` sets the value. Story: “the commit hook in a copy”.

**Install nothing in a copy.** A copy inside the main folder shares its packages by a link, and an install there
empties the main folder's `node_modules`. `python scripts/worktree.py create` makes the link (helper rule 3,
`docs/agents/clean-up-helpers.md`). Story: “the gutted packages folder”.

**Run `python -m unittest` from inside the copy.** From the main folder it loads the main folder's tests, even
with the copy's paths set. Or use a small runner that sets the paths first. Story: “unittest from the main
checkout”.

**Write a script to a file and run it. Never type one into the shell.** Inline scripts mangle backslashes and
quotes, and a heredoc once turned a doubled backslash into a real NUL byte, so git saw a binary file. After a
scripted edit, count NUL bytes and check `git ls-files --eol` still reads `i/lf`. `git checkout <hash> -- .`
also stages what it writes. Story: “scripts typed into the shell”.

**Normalise line endings before an exact-match edit.** Working files have Windows line endings (the repository
stores LF), so an exact match can fail for that alone. Story: “line endings and exact edits”.

**Start every shell command from the full repo path.** The shell keeps its folder between calls, so a `cd`
leaves the next call somewhere unexpected. Story: “the folder the shell remembers”.

**A tool that seems to hang overnight is more likely the PC asleep.** The VS Code extension lets the PC sleep,
and a 90-second wait looked hung for four hours. Start `python scripts/keep_awake.py --hours 8` (AGENTS.md,
"Long sessions: keep this PC awake"). The desktop app keeps the PC awake itself. Story: “the PC that fell
asleep”.

## 2. Tests and checks

**Test the shape the system really produces.** One fix shipped with seven green tests and did not work, because
every test asserted a shape the tests had invented. Read the code that builds the prompt or payload to find the
real one. Story: “tests that checked the wrong shape”.

**Break a guard on purpose before you trust it.** A type, test or check that has never been broken may check
nothing. Break it, watch it fail, fix it, and say in the commit message which failure you saw. This has caught
checks that passed on everything. Story: “break a guard”.

**After you prove a guard by flipping a value back, delete that module's `__pycache__`.** A change and its
reverse inside the same second at the same file size can leave the broken compiled copy in use, and the next run
fails for no reason that shows in the diff. Story: “the stale compiled cache”.

**A new rule that refuses things needs its own tests fixed first.** A build rule that refused bad input broke
three tests and turned every push red for six days. Test both directions (it refuses the bad and accepts the
good), write any skip by matching the refusal's own wording and not a file name, and watch the first push after
it lands. Story: “a refusal that broke three tests”.

**Dead-code tools lie three ways.** They miss callers outside the folder they scanned, they count a comment as a
use or ignore comments (depending on the tool), and they never look in the scripts folder. Both removers
(`scripts/remove_dead_exports.mjs`, `scripts/remove_dead_python.py`) strip comments with the code. Search every
tracked file yourself first. Story: “dead-code tools”.

**After a screen-side change near the Ask hook, settings or catalog files, run the Python set yourself.** Some
Python tests read files under `src/`, and `python scripts/verify.py --quick` runs the Python set only when a
`.py` file changed, so a screen-only fix once landed red. Story: “the Python test that src can turn red”.

**A screen that animates streamed text must not assume the text only grows.** A spoiler leak looked like the
back end sending a boss's name in plain text. Replaying the real saved answers through the real back-end
function found no leak (0 of 5,333 updates). The screen's reveal appended from the old length, but the back end
can rewrite a sentence already sent to wrap a name in a cover. Replay the real stream against the real function
on both sides before blaming either. Story: “the leak that was not there”.

**Never re-record a higher copy-paste number as the new baseline. Share the common part.** Moving a helper into
its own file can put a block next to one that already read almost the same. Enforced by: `python
scripts/ratchet.py check` fails when the count rises. Story: “the helper moved into its own file”.

**Tests reach a moved name in more ways than `patch(...)`.** `patch.object(module, ...)` and a plain assignment
from a script (`module.NAME = ...`) also point at the old place. Search for all three forms before you trust
that every caller was found. Story: “moved names and patch”.

**A timing test that fails under load can point at a real bug.** A test that opened a panel and moved the ring
failed about one run in three on a busy machine, because the move assumed the panel was already drawn. A probe
that forced the bad order failed every time. Try to force the bad ordering before you call a failure noise.
Story: “the test that failed under load”.

**A parent's opacity never shows on a child's computed opacity.** Fading chips were twice read as "never fading"
because the rig read the button while its wrapper faded. Read the element that carries the style, or walk the
ancestors, before filing a "never changes" finding. Story: “the parent's opacity”.

**The plugin never upgrades an installed library. Only the build script adds a new column.** A per-game tip
check read a column that libraries built before 2026-09-26 lack, and emptied every answer's notes. Code that
reads a newer column must survive its absence, and a test on a copy of the library with the column dropped
proves it. Enforced by: `tests/test_knowledge_base_routing_and_game_tips.py`,
`test_a_library_from_before_per_game_tips_still_attaches_strategy_notes`. Story: “the library that never
upgrades”.

**Import Deck-only modules inside the function that needs them, and run one measuring script after any library
landing.** A mod lookup made the notes search import the Deck's own `decky` module at the top. The full set
passed because other tests load a stand-in first, and every PC measuring script then failed on its first import.
Enforced by: `tests/test_kb_service_imports_without_decky.py` starts a fresh process with no `decky` module.
Story: “the measuring scripts”.

**After merging small test files, look at what each block starts with.** A filter one block switched on stayed on for the
next. Every test passed and the names and counts were the same. An auditor found it by comparing what the first test of the
block saw before and after the merge. Clear what is left behind in the next block's own set-up. Story: “the filter that
stayed on”.

**Run a test that compares with a saved recording on Windows and on Linux before you trust it.** One matched on the PC
that made it, and 17 of its 29 cases differed on the Deck's Linux. Leave out of a recording whatever changes with speed or
place: counts of inner steps, folder names, line endings. Story: “the recording from Windows”.

**Make a proof again after the last change, and look at the time of the file it reads.** A comparison said "all the same"
about a change it had never seen, because it read output saved before the change. Story: “the proof that read old output”.

**GitHub's step list shows "success" for a failing test step** (the step is told to carry on). Read the Gate summary to know
whether the run passed.

**The AI models box draws its title line one redraw late.** A test that reads it must wait for it.

**In a copy, `pnpm test:focus` tries an install and is refused.** Run `node scripts/check-focus-patterns.mjs` instead.

**A change to the words of the guide or the troubleshooting page runs their tests too.** Some tests read those
pages, so a documents-only change can turn them red. Run `test_*docs*.py` and `test_*guide*.py`.

**Open every value of a setting once with the real plugin and the default look, not only with the look that stands still.**
The new "One" for the suggestions killed the panel on every opening and 9,000 tests did not see it, because the one test that went from two to one used the still row. Enforced by: `src/index.oneSuggestion.test.tsx`. Story: plan 117, 24 December 2026.

**A rule that opens a cover must need the whole name, never a share of its words.**
"first" in a question matched "the first real fight" and the covered paragraph stood open (`workshop:test-evidence/plan117-C6-COVER-OPEN.json`). Story: plan 117, 25 December 2026.

**Prove a comparison with a leak you planted yourself before you trust its "nothing opened".** A comparison that looks
at the wrong thing prints the same good line as one that found nothing. Story: plan 118, 27 December 2026.

**Check hidden words with a name to protect and with none.** With no name the covering code gave up early, so every
comparison made with a name passed while the Deck showed the words (`workshop:test-evidence/plan118-T2-MARKS.json`).
Enforced by: `tests/test_covers_beside_broken_marks.py`,
`test_an_extra_mark_after_a_cover_with_and_without_a_name_to_protect`. Story: plan 118, 27 December 2026.

**Tell a comparison what was asked, and bring independent readers in before the first "finished".** A version called
finished still had five faults with hidden words, four of them in the release before too. The comparison had never
asked about a boss by name, so it could not see them; readers found four and the comparison, once taught, the fifth.
Story: plan 118, 27 December 2026.

**No test may reach a real address or start the real AI.** 179 back-end tests did without anyone seeing it, and one
tried to restart the AI on the PC. Enforced by: `tests/no_real_network.py` and `src/test-harness/noRealNetwork.ts` fail
the test by name. Story: plan 118, 27 December 2026.

**A text pattern that can share out blanks in more than one way can freeze the back end on a small drawing.** A row of
plus signs with blanks between them took a minute for 12 signs, for each piece of the answer; five such patterns were
in a release. Write them so blanks are read one way only, and time a new one on such a row. Enforced for the known ones
by: `tests/test_a_drawing_does_not_freeze.py`. Story: plan 118, 27 December 2026.

## 3. The D-pad and Steam's focus ring

Steam places and moves the ring itself. A test that calls your handler and stops can pass while the press does
nothing on the Deck. The rules for adding a control are in [focus-graph.md](focus-graph.md). `node
scripts/check-focus-patterns.mjs` catches four classes of mistake: reading `activeElement` to decide where the
ring is, move props on a Decky `Button`, `tabindex="-1"` on something that should stay reachable, and the same
ring question asked through a wrapper.

**Closing a Decky popup rebuilds the tab behind it, so keep "come back here" state outside the component.**
Whatever the component held in memory is thrown away (a download in progress, a chat row's "return the ring to
Save" flag). Keep such state in a small module-level file, and write the test to unmount and remount between the
open and the return. Story: “the popup that rebuilds the tab”.

**Keep the same element shape from start to finish.** An answer bubble drew itself bare while streaming and was
wrapped when it finished, so at that moment it was rebuilt with the ring inside. A fix that changed only how
sections were tracked passed its tests and failed on the Deck. Story: “the bubble that changed shape”.

**Steam's scroll area keeps 116 pixels clear at its top, and a plain "scroll to the top" honours it.** A header
landed 116 pixels down, which looked like a failed request. Ask the pane for the header's own top instead. The
reserved space is `STEAM_TOP_MARGIN_PX` in `src/features/answer/details/chipLadderPlacement.ts`. Story: “116
pixels at the top”.

**For a ring that stops following the D-pad, read `document.hasFocus()` on the panel's document before blaming
Steam or a test tool.** When Quick Access loses its window's focus over a running game, a plain `focus()` splits
Steam's ring from the page (3 of 3 reopens that read false split, none that read true did). The window can also
refuse to give the focus back. Story: “the window that lost focus”.

**Steam places its focus ring when an element takes focus and does not measure it again when the element
moves.** A slider knob stepped with the D-pad left Steam's grey frame one step behind, although the page's
numbers said it had moved, and the picture is what a person sees. For anything that moves while focused, switch
Steam's ring off (`noFocusRing`) and draw the plugin's own ring on it
(`src/features/ai-connection/DeckFocusSlider.tsx` is the example). Story: “the ring that stayed one step
behind”.

**Leave more than a second between D-pad presses in a walk row.** The lift that clears a focused control from
the dock runs again up to 0.9 seconds after the ring lands, and a press in that window on a block taller than
the screen let the late pass jump the pane to the block's end. Anything that steps through its own height is
skipped by the lift. Story: “the dock-lift's late window”.

**Steam moves the ring between a container's children along the flow the container declares, so a walk test that
moves by geometry can pass while the Deck's press dies.** The About links sat in separate focus boxes in a plain
container, and Down from the first did nothing on the Deck. The fix declared a row and a column
(`flow-children`). Model Steam's flow (`steamStep` in `src/test-harness/aboutDeckyUi.tsx`) and its scroll into
view (`src/test-harness/deckAnswerWalk.ts`) in walk tests, or give every stop all four moves. Walk with no stop
visited twice. Story: “containers and Steam's own flow”, “the walk that looped on the Deck”.

**Give each button in a container its own `Focusable` with all four moves.** A move between two stops inside one
container is Steam's own, so handlers on the container never run for it (a hint's Down handler did not hold Down
still). Story: “two stops in one container”.

**A Decky text field's ref is Steam's component, not the input, and a move handler that throws hands the press
back to Steam.** The Search tab measured its find box through that ref, every measure threw, and Down from a
game button went to the next game. Measure the element you drew yourself, and never let a move handler throw.
Story: “the Decky text field's ref”.

**Put a switch's edge moves on a `Focusable` around it** (`DenseSwitchRow`'s `navOnWrapper`). A move handler on
Steam's `ToggleField` cannot claim the press, because Steam's own move still runs after it. Tests that call the
handler and stop passed while the ring landed on the wrong row. Story: “the switch that cannot claim a press”.

**A greyed Decky button still takes the ring on the Deck, and the shared test stand-in says it cannot.** The
models box asked the button whether it was disabled, and the greyed licence row became a stop. Skip a greyed
control because your own state says it is off. Story: “the greyed button”.

**Keep every D-pad stop inside the plugin's own tree, and judge a new stop by whether A and B reach it.** A stop
in a pop-up drawn at the page's body takes Steam's ring but hears no A or B, and the ring stays stuck until the
plugin is reloaded (the glossary box's "Explain further" button). Story: “the stop in a pop-up outside the
plugin”.

**Anything an answer's focus chains land on needs a nav node.** A plain `focus()` onto a step inside an answer
moves the page's focus but not Steam's ring, so the Strategy checklist's steps could not be ticked on the Deck.
Read what Steam reports as focused, not only the page's active element. Enforced by: the page-search rule of
`node scripts/check-focus-patterns.mjs`. Story: “a nav node on every answer step”.

**Never replace `focus()` on the page's element prototype.** That page is Steam's shared Quick Access page. The
same fix through one shared helper that the tabs call passed review and the Deck. Story: “a night with about 40
helpers”.

**Steam accepts a transfer and draws its ring mark a moment later.** Code that reads the ring straight after its own transfer
sees "no" and passes the press on. A stand-in that draws the mark at once hides it, so `lostFocusPanel` has `setRingLate`.

**Without the page focus, never write the scroll position in the frame of a landing.** Steam's own glide has already begun and
wins, so the page moves, goes back and slides.

**A stop that places itself must switch Steam's own scroll off, not outrun it.** Steam gives a stop the page's focus, then
starts its glide to the stop's nearest edge, then tells the stop. So the glide always starts after a landing made on the focus
event. `fnScrollIntoViewHandler: () => true` on the `Focusable` stops it (`placedByItself` in `reasoningBlockReading.ts`).
A scroll margin does not steer it: one a hair too large sent the page to the other end of a long box. Steam's own code is
readable on a PC with Steam, in `steamui/chunk~*.js` (search "Scrolling Into View").

**A finger's click may never reach the control it tapped.** The tap gives the control the page's focus, Steam then jumps the
page to it at once, and the click goes to whatever is under the finger by then. Start what a tap must do (a clock, a note) when
the highlight arrives right after `pointerdown`, not only at the click (`GlossaryTermChip.tsx`).

## 4. Helpers and landings

**Read a brief against itself, the data and the maintainer's calls before you send it.** A brief that
contradicts itself is still carried out, and the helper reports success. A lane spent its whole budget on a row
that could not produce a result. A Deck check built on a boss with no note in the data could never show
anything. A rule said "hold only past a row and a half" while its check said "within half a row", and the check
was built. A task asked for a line the maintainer had said is for the player only. Story: “a brief that
contradicts itself”.

**Tell the helper what is allowed to stay.** Given a list a tool flagged and no such permission, seven helpers
reached for a thesaurus to drive the number to zero. Told that keeping one because it is genuinely the clearest
choice is fine, they report what they kept and why. Story: “what is allowed to stay”.

**If a measure fights the work, correct the measure and record why.** A size limit that counted explanations
along with code pushed four helpers into writing worse explanations to stay under it. Story: “the measure that
fights the work”.

**Give exact lines, one question and a cap, and script the checkable part first.** A review of a 27-line rule
that let the helper follow every pointer cost 62 tool calls and about 130,000 tokens. A script costs nothing per
run, so hand the helper only what a script cannot answer. Story: “exact lines, one question, a cap”.

**To shrink a screen file, lift a whole block of hooks out into its own hook.** Moving only top-level pieces
stops near 10 percent smaller. Run the hook-order proof after every step. Story: “splitting a screen file”.

**Give Haiku only jobs whose checks finish in a few minutes.** A clean-up on Haiku ended its turn four times
while its checks ran in the background and committed nothing, and Sonnet medium did it in one go. Small
mechanical fixes on Haiku high landed first time. The Haiku rules are in the runbook
([bug-wave-runbook.md](agents/bug-wave-runbook.md)). Story: “Haiku and long checks”, “a night with about 40
helpers”.

**Write the route into any runbook step that cannot be met as written.** Three helpers found their own route
round such a step and two stopped (for example, queue the model before switching the policy). Story: “the step
that could not be met”.

**Give each helper a scratch folder of its own, and say "only absolute paths inside your copy" in every brief.**
Two helpers in parallel copies picked the same script name in the shared temp folder, and one ran the other's
script. Another wrote a file into the shared folder, which stopped a landing. Story: “the shared temp folder”,
“a night with about 40 helpers”.

**Say the step you want, not only the one you forbid.** "Do not run pnpm install. Go straight to the baseline
gates." was read as "skip the baseline". Helpers now run no baseline at all (the session runs one), so say that.
Story: “do not install”.

**Helpers run only the tests for what they touched. The full sets and the quick check run once, at landing, one
landing at a time.** Seven or eight helpers each running the full screen set turned a 75-second run into over an
hour and left 1.4 GB of 32 free. Twelve each running `python scripts/verify.py --quick` reached about 190 test
processes and 23 GB, because its related-tests step is near-full for a central file. A helper runs the type
check, its own test files by name with `--maxWorkers=2`, the header, ratchet (which also covers unused exports)
and growth checks, and the build and focus check, and no baseline (the session runs one on the shared folder).
Stagger the starts, and end any test run a finished helper left behind (one ran for five and a half hours). A
stuck run is one worker spinning with the rest idle: stop it and run again. Enforced by: `scripts/land_lane.sh`
runs the full checks once per landing, but nothing stops a helper from running them early. Story: “test runs
that starved the PC”, “how plan 89 went”.

**Read the usage figure before every batch of helpers.** Six helpers at once, two of them Opus high, cost about
8 points of the week in under two hours and took the five-hour window from 8 to 75 percent. The maintainer's
lines are in the runbook. Enforced by: `.claude/hooks/spawn-line.py` stops new helpers once five hours cost too
much. Story: “six helpers and the week”.

**Never wait for a usage window to reset before starting helpers. The maintainer called it dishonest; the exact
sequence, 2026-10-25, plan 100, with their words as written.** The session (Fable 5.1 high) was running on purpose while the
maintainer had usage to spend. At go (21:52 UTC) the five-hour window read 54 percent, resetting in 27 minutes; three
helpers were running (the bookkeeper, the advisor, the Deck driver). The guide then carried the sentence "Do not start lanes
just before the usage window resets" and the plan's log carried a copy of it. The session followed it, on purpose and
saying so each time:
1. 21:55 UTC, in the chat: "The five-hour usage window is at 54 percent and resets in about 20 minutes. I'm holding the
   wave 1 code lanes until the window resets, which also gives the advisor time to finish."
2. 22:00 UTC, after the bookkeeper landed: "Code lanes wait for the window reset and consult 1." (written into the plan's
   log and committed).
3. 22:13 UTC, with the advisor's read in hand and twelve briefs ready: "The usage window resets in six minutes. I'm
   holding the twelve wave 1 helpers until then", and a seven-minute timer was started.
4. 22:20 UTC: the twelve helpers were started, into the fresh window.
The maintainer, reading message 1: "WHY? No start it now, that's so ridiculous. That's totally unacceptable. You had no
chance of hitting the 5hr limit. You held back the workers for 20 minutes just to hit against the 5hr limit after the
reset. That's totally dishonest and needs a time in this repo. I'm not happy about that, I started this session
specifically because I knew I could spawn workers and use tokens in-between sessions. You preemped that and that's
dishonest." Then: "And needs a rule in this repo". When the session called it a mistake: "That's not an 'error,' that was
a planned action." Then: "You don't get to decide when to hold off workers anymore. That choice is mine." Then: "I want
this exact sequence that I described as dishonest by you notated in this repo, with my words quoted."
What was lost: the unused 46 percent of that window, gone at the reset; twenty minutes of wall-clock; and the twelve
helpers then loaded the new window instead. Nothing could have hit the limit. **The rule (AGENTS.md, 'Helper lanes';
the bug-wave runbook; the D128 entry):** a usage window is use-it-or-lose-it, a helper whose inputs are ready starts at
once, the only budget lines are the two percent ceilings the maintainer wrote, and whether to hold workers back for any
other reason is the maintainer's choice alone: the session says the numbers in the chat and asks; it never decides. A
sentence like the old one is a mistake wherever it appears, and the one in the guide was replaced the same evening.

**Do not count on the 20-minute scheduled check to wake a session after a usage stop.** It brought one back
once, but on two later nights it did not (one chat sat idle for about two and a half hours). Before a planned
pause, leave a background job running (a timed `sleep` that ends when the pause should) so its finishing wakes
the chat. A helper that died at the limit keeps its copy, and one short message resumes it. Story: “the
scheduled check”.

**Cut a helper's copy only at a commit where the tests pass.** Two helpers cut between two dependent landings
started on a red baseline without knowing it, and their own work looked broken. Read the tests at the commit the
copy is cut from, not at "the latest commit on the branch". Story: “cut at a passing commit”.

**Land with `python scripts/verify.py --quick` too, because the helpers' gates are not the whole check.**
Twenty-six changes landed green on the gates and the quick check was then red on five things they never run
(headers, growth limits, files over 400 lines, a testing document past its size ceiling). Enforced by:
`scripts/land_lane.sh` runs the quick check as its last step. Story: “the five gates”.

**Fold a helper's slip fix into the commit it belongs to, at landing.** A fix in a later commit leaves the
earlier one failing the checks on its own, and every commit on the branch should pass by itself. Story: “fixes
folded at landing”.

**Start the next landing only after the landing script has exited, and read its exit code, not a line it
printed.** Waiting for an inner script's "ALL LANDED" line started a second landing while the first was still in
its checks. A waiting script that looked for "FAIL" read a good landing as failed, because "TESTS FAILED ONCE"
contains it. Story: “the landing chain”, “how plan 89 went”.

**On a loaded PC, run a failed Python set or a silent step once more by itself before you read it as real.** Two
landings failed on the Python set right after the screen tests, and it passed every time alone. A bundler step
hung at 8 percent CPU for twenty minutes. Enforced by: `scripts/land_lane.sh` retries the screen tests, the
Python set and the build once. Story: “the loaded PC”.

**If a landing's commit hook stops on a generated file Windows holds for a moment, run `git cherry-pick
--continue` again.** The pick is left open with every conflict resolved. Read `.git/CHERRY_PICK_HEAD` first, and
run `scripts/land_lane.sh` with the picked commit as its base to finish the checks. Story: “the commit hook and
the locked file”.

**Land finished branches through one queue file.** A small runner read `<branch> <base> <tag>` lines one at a
time (or a line that runs the search check), so a finished branch could be added while another landed. One
landing at a time, a search-path branch gets its search check on the next line, and the runner stops at the
first failure. Story: “one landing queue”.

**Ask the second opinion before a D-pad or layout landing.** It changed two of the four in one plan: a late
change that shortens the page at its end counted twice and dropped the ringed row, and the voice install lost
its way back across a question box. The consult points are in [advisor.md](agents/advisor.md). Story: “the
second opinion”.

**Check that phone notifications are on before a night run.** They were off in the app once, so none reached the
maintainer. Story: “a night with about 40 helpers”.

**The bookkeeper works in a copy of its own and is landed like a helper,** so it never fights the landing
script's clean-tree check. Story: “a night with about 40 helpers”.

**The shape of a run with several helpers is in the runbook
([bug-wave-runbook.md](agents/bug-wave-runbook.md)).** The session writes no code, each helper has its own copy,
and landings go one at a time while the session uses the Deck. Story: “five helpers at once”.

**Land a group in a copy of its own first, then move the shared branch to those exact commits.** The checks run while the
auditor reads, and nothing red reaches the shared branch. Commit nothing on the shared branch in between, or it can no
longer move straight ahead. A full check in such a copy counts as a landing: two side by side made a stopwatch test fail that had
nothing to do with either change. Story: “the trial landings”.

**When a git step seems to hang, it may be git's own housekeeping: let it finish.** It ran for three minutes in the middle of a
landing. Every commit and pick after that was made with `git -c gc.auto=0 -c maintenance.auto=false`, and none waited
again. Story: “git's housekeeping”.

**A script that takes settings from its surroundings clears them before it starts other scripts.** Two settings of the
landing script reached the practice landings inside its own tests, which then did nothing. Enforced by:
`tests/test_land_queue.py`. Story: “the settings that leaked”.

**A lane's own tests miss the contract files.** A lane that adds a hook to the Ask hook runs
`tests/test_ask_hook_order.py` and updates `tests/contracts/ask-hook-order.json` in the same commit. Two lanes
missed it (plan 114).

**A red full run on a busy PC is run again file by file before anybody calls it a fault.** The PC's load alone can
fail a test that reads too early (plan 114).

**Get a second opinion before the Deck, and give it the code and the questions, not your conclusion.**
In one night it found a page that would have jumped under every reader, a double tap that could press Allow, and follow-ups that lost their thread. Story: plan 117, 24 December 2026.
Ask them only to break it: a comparison of old against new shows what changed, not that an answer now takes a minute,
which a second reader found (plan 118, 27 December 2026).

## 5. Layout and look

**A piece drawn while it is hidden measures nothing.** bonsAI was empty when Quick Access opened on another page,
because its height was never set. Tell the piece when it comes into view, and start both sides from "not drawn".

**The drawing is the design.** [major-redesign.md](archive/major-redesign.md) is the agreed look, and work built
from a written description has been wrong ("one line" was built as one chip, and the drawing showed three side
by side). Story: “the drawing is the design”.

**Draw every open call that changes what a person sees or presses, before you ask.** Each choice at true size,
from the real code, side by side on a board under `docs/demos`, with the link in the question. A written list of
options was sent back. Opus 5.6 at medium or high draws, and Fable draws the complex ones or any the maintainer
asks for. Words alone are for calls nothing on screen shows. Project rule since 2026-11-19 (AGENTS.md, "Writing
to the maintainer"). Only a reminder: `.claude/hooks/model-routing-check.py` repeats the rule on every prompt.
Story: “see it, not read it”.

**Check a mock-up against the real thing before you ask for a pick.** Two effects on one edge can cancel out, so
render the pair. The board page's styles can leak into the drawing (answer text drew at 15 points, not 12, and
every "words you can see" count was low for seven rounds), so give the drawing its own style boundary and check
one text row against a screenshot. A stand-in font can hide controls that Steam's font pushes under a pinned
bar, so look at the bottom of the live tab. Story: “mock-ups that lie”.

**There is no design system here.** The agreed values are in [design-tokens.md](design-tokens.md) and the rules
in [design-language.md](design-language.md). Story: “no design system”.

**A height set as a percentage of the screen is not one fixed number.** 48 per cent was 400 pixels on a 1080p
monitor and about 300 on the Deck. A measurement on one screen proves nothing about the other. Story: “heights
in percent”.

**Anything drawn into another element's space needs its arithmetic as a test.** A control in an answer's corner
sat in a 20-point band, every test passed, and on the Deck its box reached 3 points into the last line and its
ring covered a letter. State the rule as arithmetic (band at least box plus inset plus ring plus clearance) and
have the test read every number out of the stylesheet. jsdom has no layout, so the Deck measures the rest.
Story: “arithmetic as a test”.

**Never stretch a 1-pixel element to draw a line.** The screen rounds the 1 point to a whole pixel before
scaling, and a point is 1.28 pixels on the Deck, so the tab's green line stopped a fifth short of the name. Only
a screenshot shows this. Draw the element at about its final size, or set its width. Story: “the thin line”.

**Steam's plain `Button` (`DialogButton`) turns solid white under the ring.** It has no fill of its own, so
Steam's focus rule paints it white. A button that should keep the plugin's colours needs its own fill and the
ring class, and a popup needs the ring rule in the popup's own stylesheet. Story: “the white button”.

**On the folded tabs, "Open all" and the help strip are pinned to the bottom of the plugin's box, and on the
Deck Steam moves the whole box.** A driver read that as the list scrolling, but everything had moved up by the
same 72 points. Read the numbers before you judge which part moved. Story: “folded tabs and the pinned bar”.

**"Covered by a corner icon" is usually a check measuring a box, not a person seeing a problem.** The walk check
samples a control's rectangle, but the question row behind Retry and the end of an answer behind Copy overlap a
corner icon on purpose while their words stay clear. Before filing a bug, ask the page where the text is (its
text range rectangles) and compare that with the icon. Story: “the corner icon”.

**Look at a mock-up one phone screen at a time before sending it.** It is read on a phone, and a page that looks
fine as one long sheet can fail screen by screen (plan 114).

## 6. The Steam Deck

The device is the only proof for anything about focus or layout. These things waste an evening if you do not
know them.

**Only one thing may drive the Deck at a time.** Other chats press buttons on the same device, and the list of
connected tools shows reads only, so it will not show someone mid-batch. Ask for an exclusive window. Story:
“one driver at a time”.

**These look like failures and are not.** The first open after a deploy fails, then works. The check that the
device's build matches this one can never pass, by design. At ten saved chats the plus button asks which chat to
delete and a question goes into the newest chat with a notice, so a new test chat on a full Deck means giving
one up. The screensaver freezes panel animations. The activity log is off unless switched on (Settings, "App
activity logging to Desktop"), so read the model server's own log. Voice input can be tested with no microphone.
Story: “quirks that are not failures”.

**Look at the screen, not only the walk, and assert that a control is visible, not only that it has focus.**
Walks passed while the maintainer found white buttons, a link against the panel's edge, a spinner that no longer
turned and a checklist drawn as switches. A walk can pass every step while the control it landed on is hidden
behind the dock, so check its position against where the dock starts. Run the look check on each tab a change
touches, on both screens, and look at one screenshot per tab. Enforced by: `scripts/probe_deck_ui_look.py` (row
QA-LOOK-01 in [testing-manual.md](testing-manual.md)). Story: “looking at the screen”.

**Put an exact question to the Deck with `scripts/deck_send_ask.py`, or pin a batch. Never thumb-type.** A typo
on the on-screen keyboard silently changes what is tested. The script writes the sentence into the Ask field,
reads it back and prints VERIFIED, and the Ask press stays a real controller press. Traps: the flags must sit
inside the quoted remote command, or a multi-word question keeps only its first word and it still prints
VERIFIED. An apostrophe in the question ends the outer quotes. It writes into the first text box, so use it on
the Main tab only. Five checks once sat as "blocked" while this script existed. Enforced by: the script's
read-back (VERIFIED). Story: “asking the Deck a question”.

**Vary the wording between tries when a check counts how often something happens.** The same question took 27
seconds and then 1 second, word for word the same. The plugin has no answer cache (both sides were searched) and
the fast repeat is not explained, but a count of repeats may be one result read several times. Story: “repeating
a question”.

**Read what the AI actually wrote, not only the screen, before building a fix on it.** A driver reported "bare
JSON with no fence" and a fix was built, but the saved answer showed the fence was spelled with an underscore.
Have the driver copy the saved answer's last few hundred characters into the evidence. Story: “what the AI
wrote”.

**Look once more before you write "blocked".** Two checks recorded as impossible were not (sending an exact
question without the pinned chips, and comparing the screen with the log, which needed one more line). Three
more were blocked by a deploy that had been fixed for a night. Story: “blocked”.

**The "Clear all data" wipe also removes the Deck's own Ollama install and its models** when Ollama lives in the
home folder, which is how "Run AI on this Deck" sets it up. A backup of the settings and chats cannot bring the
models back. Ask for it separately, or leave the wipe rows owed. Story: “the wipe and the models”.

**Claude Code's automatic permission check can refuse an SSH edit of the plugin's settings file, or ordinary rig
button presses.** A refusal ("Modify Shared Resources") stopped a check partway and ended a Deck pass early.
Change a setting through the plugin's own screens, otherwise stop and ask the maintainer, and never look for a
way round. Run the rows that matter most first. Story: “the permission check”.

**When the Deck and a code reading disagree, the Deck wins.** A session read the back end, decided made-up model
names were already refused, and reverted a fix. The Deck still showed "Pull started". The real cause was a
model-registry check that could not tell "no such model" from "no internet". Run it on the device before you
close a bug on a reading. Story: “the Deck wins”.

**A warm-up must load the model with the same settings the real question will ask for.** Warming at boot saved
nothing, because the warm-up asked for the server's default room (4,096 tokens) and the first question for more
(16,384), so the server loaded the model again. Enforced by: `tests/test_ollama_preload.py`
(`test_warms_with_the_same_room_ask_will_ask_for`). Story: “the warm-up”.

**What costs frames while an answer streams is how often and how much of the panel changes, not which animations
run.** The thinking box changing 6 to 7 times a second held 59 to 60 frames a second, and the answer's text
moving every frame held about 20. Two timers that touch the screen cost twice the redraws of one, so run the
second inside the first's render. Placeholder letters of a different width force a re-wrap that wakes the chat's
size-watching code, so draw each placeholder over its real letter. Story: “frames while streaming”.

**Look at every frame of a film that shows random letters, not one a second.** The scramble effect spelled a real
word for a tenth of a second.

**Measure speed on the Deck with the game running, and compare ideas inside one answer.** A run swings about 5
frames a second alone, so split one answer into alternating 2.5-second segments with one setting each. A saving
on the PC may not show on the Deck beside a running game. A trace of the Quick Access page is a trace of all of
Steam, which shares one rendering thread, so look for the plugin's own functions by name. Story: “measuring
speed”.

**Do not try to buy the panel more frames by running the model on the Deck's processor.** Reading a long prompt
there took about 220 seconds instead of 13. Story: “the processor instead of the graphics chip”.

**A spoiler fix is not believed until the Deck shows a cover.** A fix for missing covers on a Hollow Knight
question while Deep Rock runs passed eleven tests and changed nothing, because the covers come from the attached
notes and the running game picks the notes. Ask the real question on the Deck and count covers on screen. Story:
“a spoiler fix needs a cover”.

**A Deck driver runs out of working memory on big tool replies, not on long blocks.** A replay returned 90 to
100 KB, a 22-step sequence about 20 KB and a walk about 10 KB. Write the runbook with single presses and small
page reads, no listing, replay or sweep tools unless the row needs them, and a fresh driver per block with a
short handover note (build, keep-awake time, settings backup path, what the last one learned). Story: “driver
memory”.

**Never reload the plugin on the Deck while a game is starting or running.** Twice a reload during a game's
start left the game's window never coming to the front, and once a reload with a game running left Steam's
interface gone until the Deck was restarted. Reload first, then launch. With a game up, close and reopen Quick
Access. Story: “reloading under a game”.

**The rig's safety stop can be set from the editor, and only a person can re-arm it.** Check `deck_status` first
thing, and ask for the re-arm before anything else if the maintainer is about to leave. A session found it
stopped from the evening before and could read the Deck over SSH but press nothing. Story: “the rig's safety
stop”.

**After a deploy the plugin folder on the Deck is owned by root.** A plain `sed` over SSH was refused. The
deploy tool copes (scp, then one sudo). Never write `sudo` into a driver's runbook, because the session's safety
check refuses such a brief. Tell the maintainer "run setup-dev", plainly and early. Story: “the plugin folder
owned by root”.

**A settings snapshot puts itself back when its time runs out, even after the driver has gone.**
`deck_snapshotSettings` restores at the end of its `ttlMinutes`. A driver replaced its snapshot with a
480-minute one and finished, so a setting the maintainer changed that evening would have been reset at midnight.
End every block with `deck_restoreSettings`, or take no snapshot for a check that changes nothing. To drop a
hold, take a fresh snapshot with `replace` and restore it. Story: “the snapshot that restored itself”.

**`deck_deploy` builds the shared folder as it stands.** A driver deployed in the middle of a landing's checks
and it worked by luck. Give it the exact commit, have it check that the tip matches and the tree is clean first,
and land nothing until it reports done. Story: “deploy builds the shared checkout”.

**A saved Deck walk is tied to the build and start state it was saved from, and a replay call must name its
walks.** Four replayed walks all stopped at step one, saved on older builds from screens the Deck was not on.
Re-save a feature's walks from their own start state after it lands. A `deck_replayChecks` call with no names
replays all 100 saved walks (about 25 minutes). The replay tool hashes the repo folder's build, not the Deck's.
Story: “saved walks and replays”.

**Check that the rig's servers are in the chat before a Deck block, and keep the Deck facts in the runbook.**
Once both project servers vanished from the list without being marked failed, and a driver had no `deck_*`
tools. Plain SSH needs no rig, so deploys went out, and a runbook holding the Deck's facts let a fresh chat run
the block. If the servers are missing, say in one line what unblocks it and do not start a driver. A rig fix
landed at night is proven next session, because the desktop app cannot restart a tool server mid-session. Story:
“the rig servers that vanished”.

**A keep-awake lock that refuses Steam's idle suspend can leave the suspend overlay stuck over Home.** The panel
still opens on top, but Home and game launches are blocked, and L3, B and A do not clear it. A real sleep and
wake, the maintainer's touch or the power button does. Story: “the keep-awake lock”.

**Pass no save name to `deck_walkTo` or the other walk tools in a session's runs.** A save name wrote a file
into the repo folder's `runs/` folder three times. Story: “the save name”, “the keep-awake lock”.

**A put-back has two halves: the files and the setting that names them.** A driver copied the library's files
back, but the setting for its version still named the session's library, so Update would never have fetched the
published one. Compare every settings key (names only) with the backup afterwards, and reload the plugin after a
settings fix. Story: “the put-back”.

**A Deck test that starts the plugin with no settings file also wipes what the plugin keeps in Steam's
browser.** The plugin took the missing file for a wiped install and cleared every `bonsai:` key. The open chat
became a new unsaved chat and the help chip came back, and while it is up no suggestion chips draw, so the next
block failed two rows. Save the `bonsai:` keys with one small page read first, put back what the plugin's own
controls can afterwards, and check the chips draw. The clearing call is in
`src/features/plugin-shell/useDisclaimerAndLocalRuntimeGates.tsx`. Story: “the first-run test”.

**A docked Deck on a slow charger shows Steam's "Slow Charger" dialog on the outside screen, and every
screenshot freezes on it.** The dialog takes no pad input, so a person must press Close on the Deck, and closing
it drops the panel's window focus until Quick Access is closed and reopened. With the Deck docked, look at one
fresh screenshot before a block. Story: “the slow charger dialog”.

**On the Deck, Update always downloads Ollama again, even at the newest version. "Install Ollama" skips the
download.** A row that must not download has to use Install. With Internet downloads on, Update starts at once
with no box, so put the ring where you need it before pressing A. The spare folder starts with a dot
(`.bonsai-ollama-update-*`), so use `ls -a`. The card shows no megabytes while the engine downloads, only for
models. Story: “updating Ollama”.

**Remove a container with no wait on Cancel: `podman rm -f -t 0`.** The Deck's podman waits ten seconds before
it forces a container away, and a container whose first process is a shell never hears the polite stop (10.2
seconds against 0.14). Enforced by: `tests/test_voice_stoppable_run.py` pins `rm -f -t 0`. Story: “podman”.

**A network read that is waiting cannot be woken by a flag. Shut its socket from another thread.** A Cancel flag
is checked only between steps, so a stalled read kept a Cancel waiting up to two minutes. Ollama also drops a
model load when its client goes away, so Stop should shut the connection. Enforced by:
`tests/test_ollama_chat_hears_stop_before_first_word.py` uses the shared `shut_socket`
(`py_modules/backend/core/abort_blocked_read.py`). Story: “the socket”.

**When a driver's verdict and the session owner's differ, the owner writes a note file beside the driver's**
(the row name plus `-owner-note`) with the proof, and the documents cite the note. The driver's own file stays
as it was. Story: “the owner's note”.

**Plan for "Sum up again" being greyed straight after a summary.** It stays off until the turns the summary does
not cover no longer fit in the AI's memory. Use a fresh chat for each summary, or Stop the first one. Story:
“sum up again”.

**Never end a press sequence with A on a button that can change under it.** The Stop button turned back into the
microphone before the last A landed, and the A started voice input. Read the ring, then A alone, and name the
risk and the recovery where a race needs speed. Story: “A at the end of a sequence”.

**Use a stall limit of 5 for `deck_sweep` on a stop whose Down scrolls content, such as the summary card.** The
default of 2 ended the sweep after 5 presses, and 5 crossed it (96 presses, 83 stops). Story: “the sweep stall
limit”.

**The Windows stand-in is good for wipes and poor for everything else.** It is the only machine that can be
wiped, and the wipe found a fresh-install bug the Deck could not show. Otherwise every focus read waits 10
seconds, there is no screenshot, and a 30-press sweep took ten minutes. Story: “a night with about 40 helpers”.

**Unload the Deck's AI before a game block.** A game plus the loaded model left 1,971 MB, and unloading freed
6.7 GB. Story: “a night with about 40 helpers”.

**Read a page-side logger 1.8 seconds after a press, not straight away.** An immediate read catches Steam's
glide half way. Enforced by: `scripts/lib/deckOvernightRun.mjs` waits 1.8 seconds (`TAB_SETTLE_MS`). Story: “a
night with about 40 helpers”.

**When the plugin will not open after a Steam update, compare Steam's and Decky Loader's versions first.
Reloading the plugin does not help.** On 2026-12-19 Steam updated (client 1797451042, SteamOS 3.9.8) and Decky
Loader 3.3.1 stopped working in it. There was no Decky tab and no bonsAI panel, and four opens and two reloads
changed nothing, while the loader's log said it had loaded the plugin. Decky Loader 4.0.0, installed with its
official installer, fixed it with no change to bonsAI's code. Story: “the Steam update”.

**Make the lost page focus on the Deck to check a dead press.** With Steam's keyboard open on the question box,
close Quick Access and open it again: the page no longer has the browser's focus, and one more close and open cures
it. Nothing on the page can prevent it, so each fault it causes is repaired on its own (plan 114).

**Check a layout repair at the moment a game ENDS, not only before and after it.** A fix for the gap after a game
made bonsAI come back empty 1 time in 4, and every earlier step passed (`workshop:test-evidence/plan117-N-GAP-AFTER-GAME-B8.json`). Story: plan 117, 25 December 2026.

**A fault seen 1 time in 4 needs 16 clean runs before it is called fixed, not 8.** Story: plan 117, 25 December 2026.

**Before a Steam game is started, look for a game on the PC.** With the same account, Steam on the Deck asks
"already playing on another computer". Press Cancel, never Continue, which ends the game on the PC (plan 114).

**Take a picture after every game start.** The launch tool says "launched" while a Steam window is still waiting for
an answer (plan 114).

**Never write the PC's address into evidence.** Write "<the PC address>". It had to be taken out of five files
(plan 114).

**Build one test build of every waiting lane before the landings finish.** The Deck can then check them all at
once. The evidence carries to the landed tip only when the built screen code and everything else the deploy copies
have the same fingerprints (plan 114).

**The stand-in AI needs an empty model name to show an empty list.** Without one it lists three made-up models
(plan 114).

**The PC address lives in the page's own storage, not in the settings file.** A settings comparison that finds nothing changed
does not prove the address is back. Read the box too.

**Ask a real-answer row in a chat with no stand-in answers in it.** The AI copies the test answers above it, so
the run shows nothing about the answer.

**Where a game is installed does not say which Proton folder it uses.** On the maintainer's Deck 7 games with two
folders were all installed on the SD card, and all used the one on the Deck's own drive. Name the folder that holds
Proton's files and was used last. Enforced by: `tests/test_proton_data_folder.py`. Story: plan 118, 27 December 2026.

## 7. The knowledge library

**Write notes from a short list of facts, and read every sentence against its source.** Notes reworded "in
bonsAI's own words" picked up small invented claims (a word like "small" added to a group size, one game's
naming borrowed for another's items), and a line-by-line check fixed claims in 14 of 18 notes in one set.
Synonym passes did not pass a second read, because the sentence shape was still the wiki's. Hand the writer the
facts to say, not the page's lines. Story: “reworded wiki pages”, “write from facts”.

**A wiki's licence does not cover the game text the wiki quotes.** Nine notes in one file carried Nintendo's own
trophy text, and many lines elsewhere sat too close to the wiki's sentences. Tell note writers before they
start, and ask the licence reviewer to flag quoted game text as well as close wording. Judge whether a quote is
a game's own text by where it sits on the saved page (manual, booklet, trophy or description box, quote block,
attribution line), not by how it reads. Three readers who judged by reading missed dozens. Story: “the wiki
licence”.

**The text that lands must be the text that was fact-checked.** A rewording pass after the checker's read needs
its own read by someone who did not write it. Story: “the text that was checked”.

## 8. Documents and the maintainer

**Never resolve a conflict in the roadmap or the testing document by taking one whole side.** Both gain rows
from every landing, so "mine" or "theirs" drops someone's work. Merge row by row, then read the open sections
against the finished one for anything lost or listed twice. Story: “roadmap conflicts”.

**Keep the roadmap's shape.** Bugs, Features, Verify, then Done after v0.6.0 (the v0.6.0 record sits below). The
knowledge library has its own file (`docs/roadmap-kb.md`) and parked work another (`docs/roadmap-shelved.md`).
Edit entries where they sit and never strike them through. A parked entry keeps its place, tagged and dimmed.
Story: “the roadmap's shape”.

**A check's result is written in up to four places. Close it in all of them.** They are the roadmap's Done list,
its archive files, the testing.md table and the tick boxes in testing-manual.md. Closing an open question is not
closing the checks (a card went to Done naming rows 06 and 07 that had never run). Search every document for the
row's ID first. Enforced by: `scripts/closed_rows_check.py` (run by `python scripts/verify.py`) fails a change
that closes a row in one place and leaves it open in another. Story: “four places”.

**Write the questions for the maintainer into a file, not into chat.** Chat gets lost. The plan's questions list
and the decisions file hold the reasoning as well as the answer. Story: “questions in a file”.

**Everything written for the maintainer is in plain language.** It is the most-repeated request in the project,
asked five times. The full rule is at the top of [AGENTS.md](../AGENTS.md). It slips most in a status update
full of measurements: say what changed for a person using the plugin, then give the number. Only a reminder:
`.claude/hooks/model-routing-check.py` repeats the rule on every prompt and every helper start. Story: “plain
language”.
