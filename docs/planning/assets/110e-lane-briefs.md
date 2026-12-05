# Plan 110e: the briefs for the three small bug lanes (BG1, BG2, BG3)

How a brief is assembled: the session hands each helper [110-helper-rules.md](110-helper-rules.md), the section below
with its lane name, the tip hash, the absolute path of its own copy of the repo, and the plan id (110e). Evidence files
are named `plan110e-<ROW>.json` by the driver, never by a helper. The owed Deck checks that make up the rest of 110e
([front page](../110-four-features-and-a-deck-check-wave.md) § 6, [code look](110-code-look.md) § 5) are run from
runbooks the one running the session writes; they have no helper brief here.

**Line numbers were read at tip `cb88ba1ea` on 2026-12-05 and re-found with `git grep`.** A lane that finds a line
has moved re-greps and says so; a lane that finds its brief wrong stops and reports rather than building the brief's
mistake. One fix per commit, the failing test first. A fix that needs a file not listed: stop and report.

| Lane | The bug (roadmap, Bugs) | Who | Waits on | Its Deck check |
|---|---|---|---|---|
| BG1 | ★ "The Developer tab shows a captured 'ResizeObserver loop' error entry" (`docs/roadmap.md` L86-87) | Sonnet high | Nothing | P110E-BG1-NOTICE-01, in any no-game block |
| BG2 | ★ "After Clear all data, the message 'Plugin data cleared' never shows; 'Session cleared…' shows instead" (L82-83) | Sonnet high | Nothing | P110E-BG2-TOAST-01, in the data-wipe group (last) |
| BG3 | ★ the open half of "After an answer finishes, nothing held the ring…": the first Down during an answer sent with Enter (L74-76) | Opus medium | The Deck measurement P110E-BG3-M | P110E-BG3-ENTER-RING-01; P110E-BG3-HAND-01 (the maintainer) |

## Light checks before each commit (all three lanes)

`npx tsc --noEmit`; your own test files by name, `npx vitest run <file> <file> --maxWorkers=2`; `npm run build`;
`node scripts/check-focus-patterns.mjs`; `python scripts/check_headers.py --level full`; `python scripts/ratchet.py
check`; `python scripts/growth_limit.py`. No Python tests (no lane here changes a `.py` file). Never the full test
sets, never `verify.py --quick`. Run the unused-exports count if you add or remove an export.

---

## BG1 — The Developer tab's stray "ResizeObserver loop" entry (★ `[ui]`, Sonnet high)

**What was seen.** Deck block D2 of plan 109 (2026-12-02, build `972c807ec`): Diagnostics held one captured error,
read as a "ResizeObserver loop" message, and a "Clear (1)" button, two more D-pad stops than earlier runs. Not there
in block A1 the day before. Evidence `workshop:test-evidence/plan109-P108A-GLIDE-01.json`. No `ResizeObserver` was
added to `src/` between those two builds (`git log -S"ResizeObserver" -- src`: the newest is `e451a55b9`,
2026-11-27).

**Where it comes from.** `src/features/developer/useCapturedFrontendErrors.ts` L37-78 listens for every `error` and
`unhandledrejection` event on the global `window` and puts each message at the top of the list
(`onErr`, L38-53). The Developer tab draws the "Clear (n)" button and one stop per entry
(`developerRowsDiagnostics.tsx` L168-200). Chromium reports "ResizeObserver loop completed with undelivered
notifications." (older builds: "ResizeObserver loop limit exceeded") as an `ErrorEvent` with **no `error` object**: a
notice that a size watcher's change was put off to the next frame, not a crash. The plugin's global `window` is
Steam's shared page, so the notice may come from Steam's own screens or another plugin as easily as from bonsAI; the
one bonsAI source that was found earlier was fixed on 2026-11-17 (`useQamPanelHeightGuard.ts` L171-179, commit
`2bba93e29`, which cut 14 such lines to none). Thirteen size watchers remain in `src/` (`git grep -n "new
ResizeObserver" -- src`); none is known to cause it.

**Goal.** The browser's "ResizeObserver loop" notice is no longer counted as a captured error; real errors still are.

**What a pass looks like on the Deck, and the test at that level.** On the Deck, a "ResizeObserver loop completed
with undelivered notifications." notice raised on the plugin's page leaves the Developer tab's Diagnostics with no
captured entry and no "Clear" button, while a made-up error raised the same way still shows as one entry with
"Clear (1)". **Test at that level:** a new `src/features/developer/useCapturedFrontendErrors.test.tsx` renders a
small harness that feeds the hook's list into the real `DeveloperTab` (props as `DeveloperTab.test.tsx` L21-45 builds
them, sections opened as its L17 does), dispatches `new ErrorEvent("error", { message: "ResizeObserver loop completed
with undelivered notifications." })` on `window` and finds no "Clear (" text; then dispatches an `ErrorEvent` with
`error: new Error("plan110 BG1 made-up error")` and finds "Clear (1)" and the message (the pair; break the filter once,
watch the first half fail, name it in the commit).

**What to build.** In `onErr` only: when the event carries no `error` object and its message starts with
`ResizeObserver loop` (both wordings), do not add it to the list and do not write `console.error`; if the desktop app
log is on (`appLogPrefsRef.current`), write one verbose line `frontend.notice` / `resize loop notice` with the
message's length only, the way L42-47 writes errors. Every other event is handled exactly as today. Nothing is drawn
in its place (a new line on the tab would be a change to what is seen, which is drawn first).

**Files owned.** `src/features/developer/useCapturedFrontendErrors.ts` (`onErr` and a short comment saying why);
the new test file. **Not yours:** `developerRowsDiagnostics.tsx`, `DeveloperTab.tsx`, the size watchers,
`useQamPanelHeightGuard.ts`, `src/index.tsx`.

**Searches.** `git grep -n "ResizeObserver loop" -- src scripts tests` (the earlier fix's test,
`useQamPanelHeightGuard.test.ts` L168-185, and `plugin-shell/tabBodyViewport.test.ts`, which guards a second
possible source, must still pass: run both); `git grep -n "useCapturedFrontendErrors\|
capturedErrors" -- src` (the props tests pass lists directly and are unaffected; run `DeveloperTab.test.tsx` and
`DeveloperTab.foldedWalk.test.tsx`). `tests/test_seam_contracts.py` pins no screen file.

**Step 0 (runbook notes for the Deck check P110E-BG1-NOTICE-01).** After BG1 is on the Deck, in a no-game block:
open the Developer tab's Diagnostics and read that it shows no captured entry. With `deck_readPage` and
`target: "SharedJSContext"` (the page the plugin's `window` lives on; plan 108f's step 0 used the same target), run
`window.dispatchEvent(new ErrorEvent("error", { message: "ResizeObserver loop completed with undelivered
notifications." }))`, wait 1 s, read Diagnostics: pass needs no entry and no "Clear". Then run
`window.dispatchEvent(new ErrorEvent("error", { message: "plan110 BG1 made-up error", error: new Error("plan110 BG1
made-up error") }))`, read: it must show "Clear (1)" and that message, else the check is void (the event did not
reach the plugin's page: try the Quick Access page's own context once and say which worked). Then A on "Clear (1)"
and read that the list is empty again.

**Report.** Commits; the test that fails without the filter and the line it guards; one line: what a person will
notice (no red entry and no extra stops on the Developer tab from a harmless browser notice).

---

## BG2 — "Plugin data cleared" never shows after Clear all data (★ `[ui]`, Sonnet high)

**What was seen.** Plan 109 block W (2026-12-02, build `063dbbe27`), two wipes: the first-time popup opened,
"Clearing…" showed, but "Plugin data cleared" was not seen; "Session cleared. Chat history on this tab was reset."
showed both times (picture `workshop:test-evidence/screenshots/plan109-CANCEL1118-CLEAR-ALL-spinner-5.png`; evidence
`workshop:test-evidence/plan109-CANCEL1118-CLEAR-ALL.json`, `…-second.json`). On 2026-11-20 it showed once, on the
second wipe. The wipe watch in the first evidence file: the box closed 704 ms after "Clearing…", the popup came 264 ms
after that.

**Where it comes from (read from the code; the Deck has not confirmed the cause).**
`src/features/settings/useSessionResetActions.tsx`: `onClearAllPluginData` (L189-221) calls `resetPluginSession()`
as one of its last steps (L207), and `resetPluginSession` always shows its own notice, "Session cleared" (L182-186,
words from `src/shared/i18n/catalog.ts` L18-19). Only `await intentPacks.refresh()` (one quick back-end call) and
`showDisclaimerModalAgain()` lie between that and the "Plugin data cleared" notice (L210-214). Two notices fired a
moment apart: Steam showed the first. The clear-all box stays up until the whole function ends
(`SettingsTabDataSection.tsx` L161-165).

**Goal.** After Clear all data, the one notice is "Plugin data cleared"; Clear session on its own still says
"Session cleared".

**What a pass looks like on the Deck, and the test at that level.** On the Deck, after Clear all data, the notice
"Plugin data cleared" shows and "Session cleared. Chat history on this tab was reset." does not, in each wipe of the
data-wipe group. **Test at that level:** a new `src/features/settings/useSessionResetActions.test.tsx` runs
`renderHook(() => useSessionResetActions(args))` with every argument a `vi.fn` stub (and `intentPacks.refresh`
resolving), `await act(() => result.current.onClearAllPluginData())`, and asserts the mocked `toaster.toast`
(`src/test-harness/setup.ts` L14-19) was called **exactly once**, with title "Plugin data cleared"; and that
`resetPluginSession()` alone calls it exactly once with "Session cleared" (the pair; restore the old call once, watch
the first test fail, name it in the commit).

**What to build.** Split the body of `resetPluginSession` into an inner function that takes whether to show its
notice; `resetPluginSession` (the Settings tab's Clear session) calls it with the notice, exactly as today;
`onClearAllPluginData` calls it without. Do **not** make it an optional argument of `resetPluginSession`: that
function is handed to a button and would receive the press event as its argument. Keep every step and its order
(the file's own warning, L79-86: each step guards an older bug). Nothing else changes.

**Files owned.** `src/features/settings/useSessionResetActions.tsx`; the new test. **Not yours:**
`SettingsTabDataSection.tsx`, `SettingsTab.tsx`, `src/index.tsx`, `catalog.ts`, any Python file.

**Searches.** `git grep -n "Plugin data cleared\|sessionCleared\|resetPluginSession\|onClearAllPluginData" -- src`
(the settings tests that press the clear boxes, `SettingsTab.clearAllBack.test.tsx` and `SettingsTab.clearBoxes.test.tsx`,
and `index.helpChip.test.tsx`: run them). The fake back end has no `forget_background_game_ai` handler at the tip and
throws on an unhandled method (`src/test-harness/fakeDeckyRpc.ts` L286): add one in your test with `setRpcHandler`
(L274), not in the shared list.

**Step 0.** None: the cause is read from the code and matches the wipe watch's timings. The Deck check rides on the
data-wipe group at the very end of the session (front page § 6, item 6: backup, wipe, checks, put-back). Runbook
notes for P110E-BG2-TOAST-01: press "Clear all data" with the pad's A (a scripted click does nothing there, plan 109
block W); take a picture at about 1, 2 and 4 seconds after "Clearing…" shows; pass when "Plugin data cleared" is seen
and "Session cleared" is not, in every wipe of the group. If "Plugin data cleared" is still missing, the next round
moves its notice before the popup opens (L209-214); report it, do not dress it up.

**Report.** Commits; the test that fails without the change and the line it guards; one line: what a person will
notice.

---

## BG3 — The first Down while an answer sent with Enter is being written (★ `[focus]`, Opus medium)

**What was seen.** Plan 109 block D (2026-12-02, build `972c807ec`, row P109-QB2-ENTER-RING-01): with a long
question sent by Enter (the rig's typed text with a DOM Enter, no A pressed), while the answer was still being
written, the first Down left the ring on the question box and the second reached "Stop generation". The first try
ended too fast to count; the second showed it. Evidence `workshop:test-evidence/plan109-P109-QB2-ENTER-RING-01.json`.
The after-the-answer half was fixed by lane QB2 (`d1de961a3`, `f34290c87`) and passed.

**Where it comes from.** The Enter path (`src/features/ask/bar/MainTabUnifiedAskBar.tsx` L371-377) blurs the box to
close Steam's keyboard and calls `onAskOllama()` directly, which blurs again
(`ask/flow/useBonsaiAskOrchestration.ts` L1030-1037). Nothing claims the ring after, so it is on nothing until the
answer ends, when QB2's watch puts it on the box (`useAskBarPressHandlers.ts` L48-67, L118-127). The first Down then
only places the ring. The Ask button's own path does claim it: `handleAskPress` (L95-103) sends, then
`takeNavFocus("unified-input")`. The Enter path skips that hand-off.

**Goal.** A question sent with the keyboard's Enter leaves the ring on the question box at once, as the Ask button
does, so the first Down during the answer reaches Stop.

**Waits on the Deck measurement P110E-BG3-M** (step 0 below). The session puts its numbers in your task text. If the
case was not made there, nothing is built: report "not reproduced" and stop.

**What a pass looks like on the Deck, and the test at that level.** On the Deck, with a long question sent by Enter,
while the answer is still being written and with no press, Steam's ring is on the question box, and one Down puts it
on "Stop generation", in 3 of 3 tries; a question sent with the Ask button behaves as today; once the answer ends,
the ring is where QB2 leaves it. **Test at that level:** a new
`src/features/ask/bar/MainTabUnifiedAskBar.enterSendRing.test.tsx`, modelled on
`MainTabUnifiedAskBar.answerEndRing.test.tsx` (its stand-in for Steam's ring), types a question, fires Enter on the
box, and asserts Steam's ring owner is the question box while `isAsking` is true, and that the box's Down lands on
Stop; without the fix the ring is on nothing (the pair; name the failure in the commit).

**What to build (the likely shape; confirm it against the code first).** In the Enter handler, after the blur, send
through the same hand-off the Ask button uses (`handleAskPress`, from `useAskBarPressHandlers`, already in scope at
`MainTabUnifiedAskBar.tsx` L253-255) instead of calling `onAskOllama()` directly, keeping the Enter path's own checks
(`!isAsking && unifiedInput.trim() && ollamaIp.trim()`). One or two lines. The file's growth limit is 1,131 code lines
(`scripts/growth_limits.json` L11-15); stay well under it.

**Watch for.** (1) Putting the ring back on the box while Steam's keyboard is closing must not keep the keyboard
open: the rig types without the keyboard, so only the maintainer's check P110E-BG3-HAND-01 can prove it; say so in the
report. (2) QB2's answer-end watch only moves a ring that is on nothing (`ringIsUnowned`, L61-67): with the ring now on
the box it does nothing, which is right; its tests must still pass. (3) The 600 ms Stop-turns-mic grace (L46, L129-136)
is untouched.

**Files owned.** `src/features/ask/bar/MainTabUnifiedAskBar.tsx` (the Enter handler only); the new test; if the
hand-off reads better there, `useAskBarPressHandlers.ts` (a small addition, not a change to `handleAskPress`).
**Not yours:** `useBonsaiAskOrchestration.ts` (the blur stays: it closes the keyboard), `askBarRingWatch.ts`,
`useAskBarInitialRingClaim.ts`, `useMainTabAskBarFocus.ts`. **Busy file:** plan 110b's lane AC changes the mode chip
in the same `MainTabUnifiedAskBar.tsx` (L691-739); the session lands the two one at a time and re-reads the second.

**Searches.** `git grep -n "\"Enter\"\|onAskOllama()" -- src/features/ask`; the ring tests beside the bar
(`MainTabUnifiedAskBar.answerEndRing.test.tsx`, `.boxRing.test.tsx`, `.cornerRing.test.tsx`, `.stopRing.test.tsx`,
`useAskBarInitialRingClaim*.test.ts`): run them all. Run `pnpm test:focus`.

**Step 0 (runbook notes for the Deck measurement P110E-BG3-M, before anything is built).** Main tab, the block's own
test chat, no game, the AI warm (one short question first). Ring on the question box (`deck_walkTo`). Three tries:
`deck_typeText` with clear and submit (Enter by key event, no A) of "In Hollow Knight, write twelve numbered tips for
the whole game, two long sentences each, plan 110 BG3 try N." Within 1 s of the send and again 3 s later, with no
press, read Steam's ring owner (`deck_readFocus`) and the page's `document.activeElement` (label and class only).
Then one Down; read the ring. Then no press until the answer ends; read the ring. One control try with the Ask
button (A on Ask) instead of Enter. **The line, written before measuring:** the case is made when, in at least 2 of
the 3 Enter tries, the ring is on nothing after the send and the first Down does not reach "Stop generation". Made:
BG3 is built. Not made: no fix; the measurement goes into the roadmap entry.

**The checks after the fix.** P110E-BG3-ENTER-RING-01 (the rig): step 0's three Enter tries again; pass as in the
pass sentence above, 3 of 3, and the control try as today. P110E-BG3-HAND-01 (only the maintainer): type a question
with Steam's own keyboard, press its Enter; the keyboard closes, and one Down during the answer reaches Stop.

**Report.** Commits; the test that fails without the fix and the line it guards; the exact presses and where each
lands, so the Deck check can be written from them; one line: what a person will notice.
