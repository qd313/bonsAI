# Plan 113 — the helpers' instructions, wave one (step 2: the missing tests)

Written 2026-12-22 by the one running [plan 113](../113-one-dpad-helper-and-a-lighter-main-screen.md). Every helper first reads
[lane-rules.md](../../agents/lane-rules.md), then sections 1 and 4 of [the D-pad guide](../../focus-graph.md), then its own part here.

## What holds for all five

- **You write tests. The plugin's own code does not change.** When a test cannot be written without a change to the code, or when it
  shows a real fault, stop on that item and report it. Do not fix it. Lane E alone may change one file, named there.
- **Each test is seen to fail once on purpose.** Turn the code's rule round in your copy, run the test, see it go red for that reason, put
  the code back. The commit message names what you turned round. Before each commit, `git diff` shows no change to the plugin's code.
- **Test the shape the Deck sends.** Presses go through the move handlers and Steam's own transfer, with the stand-ins in
  `src/test-harness/`. A test that sends keyboard events, or checks only that a function was called, proves nothing here.
- **Every walk has a limit** and fails when it meets a stop twice. It models Steam's own scroll where the pane scrolls.
- **When only Steam decides** (the ring's place after Steam's own move), a test cannot hold it. Hold the part that is ours, and write the
  rest as an exact Deck check in your report: what must be true first, the presses, what counts as a pass. Never write a stand-in that
  returns the wished answer and call it a test.
- **Yours:** the new test files you add, and the test files named in your part. Prefer a new file when an old one is near 400 lines.
  Shared stand-ins under `src/test-harness/` are read-only. If you need a new one, keep it in your own test file and say so.
- Do not edit `docs/focus-graph.md`. Give the new "Pinned by" line for each control in your report. Find every place by its words, not by
  a line number.
- One item per commit. The title starts with `Tests:`.

## Lane A: the title bar and the way into the chat (items 1, 2, 3)

1. Right from Decky's back arrow reaches the chat's name. The guide says this holds only because the name is drawn before the bar in the
   page. Steam makes the move, so hold the order in the page, and hand back a Deck check for the press.
2. The fourth and fifth stop of Down into the chat (`src/features/chats/title/takeFirstChatStop.ts`): the open question's text when the
   first question is a closed older row, and the newest question's row while it is closed. Then the question box when neither is there.
3. Up, Down, LB and RB on the + and on the delete icon, the same as on the name (`chatRowMoves.ts`, `chatRowIconNav.ts`).

Test files that are there: `src/features/chats/title/topStrip.test.tsx`, `nameRowIcons.test.tsx`, `MainTab.tabBarDownEarlier.test.tsx`.

## Lane B: the paperclip's menu, Y and typing (items 4, 6, 7)

4. The paperclip's menu opens on its first row that can be used, not simply its first row. Test it with the first row greyed, and with
   none greyed. Test file that is there: `src/features/ask/bar/MainTabAttachMenuPopover.test.tsx`.
6. Y while Steam's on-screen keyboard is open. The guide says the plugin has no signal for the keyboard, so there is nothing of ours
   to hold. Confirm that in `useSearchShortcut.ts`. If it is so, write no test and hand back the Deck check.
7. The Search tab while a person types: with words in the find box and matches on screen, every stop is reached both ways, and a change of
   the words under the ring never leaves it nowhere. The dead D-pad after Steam's keyboard closes is Steam's: hand back a Deck check.
   Test files that are there: `src/features/search-tab/SearchTab.walk.test.tsx` and `searchTabTestKit.tsx`.

## Lane C: the Permissions tab and the update box (items 5, 8)

5. The Permissions tab's stops and their order, on the real tab: every switch once, Down and then Up, with the Back button and without,
   with the parental banner and without. The switches sit in Steam's own column with no wiring, so hold which stops there are and their order
   in the page, and do not invent wiring.
8. The "Update Ollama?" box: Yes puts the ring on the job card's Cancel, through a real removal and rebuild of the tab between the box's
   opening and its Yes (rule 20 of the guide). Also under the parental lock, where no box opens.
   Test files that are there: `OllamaWhereAiRunsSection.jobCard.test.tsx`, `OllamaWhereAiRunsSection.walk.test.tsx`.

## Lane D: where the ring starts, Steam's menu, a finished answer (items 9, 10, 11)

9. `src/features/ask/bar/useAskBarInitialRingClaim.ts`: the number of tries and their spacing, that it stops as soon as anything holds the
   ring, and what happens when the field's node never fills (the case right after a deploy). Use the test's own clock.
10. Right from Steam's menu back to the same control is Steam's move, and it held 9 times of 10. Hold what is ours: the hand-off is a
    declined press that moves nothing and forgets nothing. Hand back a Deck check that counts ten tries.
11. `src/features/answer/transcript/useLiveTurnHeaderRingRestore.ts`: the ring goes back to the answer's header line when the answer
    finishes. An auditor turned round two conditions, the one that asks whether the ring is held elsewhere and the one that asks whether
    there is a line to go to, and every test stayed green. One test for each, plus Retry against the question's text. Each condition must
    turn a test red by itself.

## Lane E: the tests that lean on their neighbours (the roadmap's two test entries)

Read both entries in `docs/roadmap-details-3.md`: "Some tests leave state behind that breaks the next test" and "Some tests failed once for
reasons that are not bugs in the plugin". Take these, one commit each:

- the three `OllamaWhereAiRunsSection` tests that break in shuffled orders. You may add a way for tests to clear the remembered line in
  `useLocalOllamaSetupFlow.tsx`, and nothing else in that file. First answer whether a person can meet an old line after the permission is
  on again. If so, report it as a bug and do not fix it;
- `MainTabChatTranscript.demote.test.tsx`: the animation callback that runs after the page is gone;
- `PullModelsModal.test.tsx`: a model that really is outside the catalog;
- `FreshScreenshotChip.ownCapture.test.tsx`: the test's own clock in place of a real wait;
- `MainTabChatTranscript.coveredEndingChoice.test.tsx`: find the order that breaks it, and why.

The Python items in those entries are not yours. Prove each with ten shuffled runs of the files concerned (`--sequence.shuffle`, a new seed
each time, `--maxWorkers=2`).
