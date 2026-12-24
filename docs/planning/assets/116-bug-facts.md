# Plan 116: every open bug, checked against the code

Written 2026-12-24 by the planning chat for [plan 116](../116-bugs-and-verify-toward-zero-seventh-sweep.md). Four read-only lookups (Sonnet 5.6, high) read the code at `050cef178`
(24 December, 12:50). Nothing was run on the Deck, no test set was run. "Ran" means a small snippet on the code itself. **Every file and line is checked again before a helper gets it.**

**The count at `050cef178`: 50 open bugs** (47 on the main roadmap, 3 on the knowledge-base one). Plan 114's last sweep will close some and file about 15 new small ones, so the session counts again at go.

| Verdict | How many of the 50 |
|---|---|
| Already fixed or closed by plan 114, only the paper is behind | 14 |
| Fixed by a lane here | 28 |
| Closed as "not a fault", or accepted on the maintainer's word | 5 |
| No code: a decision or the Deck (part 4) | 3 |

**Thirteen more were found on the way and are on no list yet.** They are marked "new" below. Paths start in `src/` or at the root of the repo.

## Part 1. Already fixed: paper only (14)

| Bug | What did it | Left |
|---|---|---|
| Four "maybes" of the D-pad tests | `46ad5b7a5`, `0aac83a99`, `b3a2ef362`, `1f270ec51`, `c2f618b23`, each with its test | Close |
| "Frozen test chips" words | `6c5671b70` | Row MW-PINNED, today |
| Left to the round arrow, focus lost | `351ede9d1`, passed (LP-RETRY) | Close |
| Session chip counts one less | `80cbfdb95`, passed (RW-SESSION) | Close |
| After A on the round arrow nothing has the highlight | `69964864d`, passed (RW-RING) | Close |
| B in the rename box | `bfdf52e52`, `1c3b6ad0d`, `050cef178` | Row RW2-RENAME, today |
| Nothing says that a chat is summed up | `4d819176d` | Row SU-LINE, today |
| "Open source only" and the community copy | `652d4f241`, `33e78847e`, `a0a03e75b` | Row MW-PASSED, today |
| "Test connection" at Large | `bf1034cf3`, `d5c380fd8`, `7512efbf5` | Row AH-HINT, today |
| Search's word chips at Large | `7d3bc48bf` | Row LT-WORDS, today |
| Typed words vanish with the round arrow | `6925b155c`, passed (RW-BOX) | Close |
| "Installed (0)" | Plan 114's lane NB | Today |
| Hades, story detail while writing | Nothing to fix so far | Three questions, today (block G) |
| The old "Nitra" answer | **Not a fault today.** Written on 10 December, four days before the loop stop (`5faa425b9` to `a1e86b2e6`). `tests/test_answer_loop_stop.py` replays its start | Close |

## Part 2. Fixed by a lane here

**M** = mechanical, **J** = needs a judgment. "Board" is [board 21](../../demos/mockup-board-21/README.md).

### Lane RA: the round arrow and the question box

- **The arrow takes an attached picture (J, board tab 3).** It sends whatever picture is attached now, then removes it (`features/ask/flow/useBonsaiAskOrchestration.ts:772`, `:960`). A saved question
  knows its own picture (`attachment_refs`, `py_modules/backend/chats/chat_slot_service.py:763`). With pick A a deleted picture file must be said in plain words, never swapped for another.
- **Typed words written over (M).** An ordinary ask, new words typed, Stop before any answer: the question is put back over them (`:646`). Put it back only into an empty box. It also cures the closed-and-reopened case.
- **A stopped suggested reply sends its caption (M).** `features/answer/transcript/MainTabChatTranscript.tsx:1515`. Send the full question the hook keeps. After a reopen take the saved chat's.
- **A finished suggested reply seems to do the same (J, new, by reading).** `applyBackgroundStatus.ts:516-519` keeps the caption as the question, `onRetryLastResponse` (`:1087`) sends it.
- Test: `features/answer/transcript/MainTabChatTranscript.retryKeepsBox.test.tsx`. Any new hook: `tests/test_ask_hook_order.py` and its contract file in the same commit.

### Lane SV: what is saved with an answer

- **A failed second part saves no details (M).** `py_modules/backend/ask/background_ask_rpc.py:215-224` skips them, and the live record keeps the error text as the reply. "Clear session" in the middle too
  (`chat_turn_recorder.py`). Build the stopped-answer details in both cases (`stopped_answer_details.py`). Test: `tests/test_stopped_answer_keeps_details.py`.
- **A chat that did not save says nothing (J, board tab 2), the back-end half.** `kept_in_chat` (`background_ask_rpc.py:305-307`) is also false when nothing failed, so it cannot drive a warning. A separate "save failed" fact goes to
  the screen (`background_request_state.py`, `src/types/backgroundAsk.ts`). **Lane RA2 draws the line** after RA and SV have landed (`MainTabChatTranscript.tsx`).

### Lane MK: status marks

- **Words wait for the end after a correct opening mark with a wrong closing one (J).** `py_modules/backend/answer/bonsai_stream_tags.py:288`, `:317`. Treat a wrong closing mark on the same line as certain. The other
  held forms stay on purpose. A status over two lines, stopped midway, leaves its second line as the answer: same file, one try.
- **"ai-stat" stays on screen (M, ran).** `:225`: a line over 240 letters loses only "<bons". Remove the whole half-typed name.
- **"<bo" stays on screen at a part's end (M, ran).** `answer_pieces_join.py:19`, `:58`. Drop a trailing "<bo" or "<bon" there.
- Tests: `tests/test_words_after_a_broken_mark_show_while_streaming.py`, `tests/test_answer_keeps_prose_around_broken_tags.py`, `tests/test_a_mark_cut_between_two_parts.py`.

### Lane CV: covers that open or eat words

- **Words after a cover's closing mark (J).** "``` Then" does not close the cover. The screen drops back to "hidden", and at the end the words sit inside the cover. `features/answer/markdown/markdownFenceReader.ts`,
  `py_modules/backend/spoilers/fence_marks_on_own_line.py`, `features/spoilers/expandOneLineSpoilerFences.ts`.
- **Three backticks and a longer cover on one line (J, ran): the hidden words can be read.** `fence_marks_on_own_line.py:66`. No saved answer has this shape (109 opening lines searched).
- **Nine backticks, or six with a word, above a normal cover (J, ran, new).** The same file, `:52-60`.
- **The one rule: a change may shut a cover too early, never open one.** Tests: `tests/test_covers_with_any_number_of_backticks.py` and a screen test that reads every frame.

### Lane CB: words that vanish after a cut choice box (two stars, worse than filed)

- When the length limit cuts a choice box and the next part holds a cover or a code block, the dead box is not dropped. "Then heal." and the whole cover were gone from the finished answer (J, ran). **No Stop is needed.**
  `py_modules/backend/ollama/ollama_service.py:324`, `:444`, `py_modules/backend/strategy/strategy_guide_parse.py`. Drop the box unless the next part really finishes it. Test: `tests/test_stop_in_a_later_piece.py`.

### Lane PB: a line break in the middle of a paragraph (new)

- The screen cuts an answer into D-pad stops at the first sentence end past 600 letters, also in the middle of a paragraph (`splitResponseIntoChunks.ts:134`). Cut there only when the paragraph itself is long (about 300
  letters). Otherwise wait for its end. The Copy button gets the same stray line and is cured with it. J. Test: `splitResponseIntoChunks.test.ts`.

### Lane RP: keep the reading place

- **Up from the bottom row throws the page to the answer's end (J, two stars, board tab 1).** `takeBottomOfTurns()` (`shared/dpad/chatTranscriptNavHelpers.ts:93`) takes the lowest thing of the newest answer, wherever you read
  (`liveTurnFocusGraph.ts:330`). Also from the top: 0 to 5949. Leave `focusBottomOfNewestReply` alone, "Hide details" uses it.
- **LB then RB loses the place (J, two stars).** `features/plugin-shell/useBonsaiPluginShell.ts:192` forgets the part on purpose. Steam then rings the whole answer and scrolls (4339 to 5717). The two runs do not disagree: the one that
  came back had the highlight on the tab bar. Note the part and the page's place on leaving, put them back (`answerBubbleReturn.ts`, `answerPartLeft.ts`). **Block 1 first reads whether the answer is redrawn.**
  `MainTabChatTranscript.menuAndBack.test.tsx` wants "forgotten" today and changes.
- **Up from the whole answer may read early (J).** `features/answer/bubble/answerBubbleUpFromWhole.ts:73-75`. Down has the cure already.
- **Up from "Helpful" skips a last part with no underlined word (M).** `features/answer/reply-actions/buildReplyActionsElement.tsx:587`.

### Lane FO: the page while an answer is written

- **The highlight on a part still being written overshoots by 80 points (M).** `features/answer/stream/useStreamScrollPin.ts:375`.
- **On Retry the question's first lines go under the title (M).** `questionStaysReadable.ts:28` measures from the arrow. Measure from the question's top. Tests: `useStreamScrollPin.test.ts` and its `.deckFrames` neighbour.

### Lane LF: what still goes wrong when the panel has lost its focus

- **No highlight on slider knobs** (`features/ai-connection/DeckFocusSlider.tsx:456`), other tabs jump in Steam's big steps (`useTabBodyFocusScroll.ts:471`), "Show reasoning" can land behind the question box
  (`buildReasoningFoldElement.tsx`), no short hint on an underlined word (`GlossaryTermChip.tsx:292`), "Sum up"'s reason stays hidden (`SessionSumUpSection.tsx:364`, `:399`).
- **Shut covers and "tap to hide" are probably skipped** (`MainTabBonsaiAiMarkdownChunk.tsx:501`, new, by reading).
- **The hand-over to a whole answer can do nothing** (`buildAnswerBubbleElement.tsx:420-423`): one lasting holder per answer in `answerBubbleElRegistry.ts`, as `questionTextStop.ts` does.
- J. Steam's own `onGamepadFocus` beside the browser's, as `ChatTitleView.tsx` does. Tests on `test-harness/lostFocusPanel.tsx`. The memory bar needs nothing.

### Lane MH: three highlights in the chats menu and two more menus

- **A greyed row fades its highlight too (M).** `features/chats/title/chatsMenuStyles.ts:137-139`. As in `c2c222b83`: fade the words, not the ring. **The greyed bin beside the chat's name has it as well** (`chatTitleStyles.ts:228-230`, new).
- **Mode menu and paperclip menu placed late (M, by reading).** `MainTabAskModeMenuPopover.tsx:116-118`, `MainTabAttachMenuPopover.tsx:123-134`. As in `5fb8fd47b`, with one small shared hook.

### Lane JB: after Cancel on the download bar

- The way back is kept as a function of the old drawing (`JobBar.tsx:47`, `:67`), so after a reopen it finds nothing. Remember row and column outside the component (`useSearchNav.ts:148-181`). J. **Search only:** the same on
  Permissions and About is left, because plan 115 folds those two tabs into Settings.

### Lane GL: the green light

- `OllamaConnectionLine.tsx` shows the last test, and nobody tells it that a run is stopping or starting the AI (`OllamaWhereAiRunsSection.tsx:733`). Amber while a run is at its "restart" or "service" step. J, board tab 4.

### Lane WO: words

- **"Close your game" with the AI on a PC (M).** `py_modules/backend/ask/ollama_chat_stream.py:460`, the only place. `ai_is_on_this_deck(url)` decides. On a PC: "The picture was too big for the AI to read. Set
  Screenshot quality to Save memory in Settings. Then ask again."
- **"Clear session cache?" (M, board tab 6).** `features/settings/SettingsTabDataSection.tsx:120`, the troubleshooting page, line 516.
- **"Tier 1, 2, 3" (J, board tab 5).** `modelPolicy.ts:64`, `ModelRoutingAdvancedPanel.tsx:40-41` (changed by plan 114's lane NB, read its words first), `useOllamaModelsHubModal.tsx:100`, `usePullModelSubmitSelected.tsx:158-173`,
  `usePullModelTier2Confirm.tsx:84-101`, `pullModelCatalog.ts:138, 150, 198`, the chip in `presets.ts:226`, `docs/troubleshooting.md:215-283`. The names in `modelPolicy.ts:56` take their place. About ten test files hold the old words.
- **Code words in Show details (M, new).** `context_chip_builders.py:363-373` prints "wiki_no_patch" and "Embed: N ms". Plain words, or out. The label "· Tier N" (`:529`) can never show, so it goes.

### Lane DQ: Deck question or game question

- "Stutters" does not count (`tdp_intent.py:180`, M). "My Deck runs hot" gets no heat notes (`compat_topic_router.py:413-434`, J, held on purpose by `tests/test_compat_topic_router.py:167`). "Save power for the boss" counts
  (`ask_topic_instructions.py:56`, J, ran). A very short answer shows a wattage nobody asked for (`tdp_intent.py:216-222`, J). "My deck" in a card game: **left, on purpose,** it needs a second word beside it.
- It owns `ask_topic_instructions.py`, so it also changes what the AI is told about "tiers" (`:357-367`), with WO's words.
- **New, small:** a boss named in the chat you came from still counts after a chat change (plan 114's lane PN).

### Lane CR: crash questions get the game's log (two stars, from plan 115)

- "Why did my game crash?", "my game keeps crashing" and "game won't launch" do not count (`ask_topic_instructions.py:275-333`, used at `ask/ask_game_logs.py:59`). A new rule in `ask/auto_mode_rules.py` from Auto's own words, without the Ollama
  and slow-AI ones. The screen asks the back end, and `troubleshootingAskHeuristic.ts` goes. **The old function stays,** spoilers and notes use it. J. It is plan 115's lane P0, word for word, and can be built alone:
  only today's note shows more often.

### Lane KN: names of games and words

- "Final Fantasy III (USA)", "Super Mario Bros. 2 (Japan)" **and "Final Fantasy II (USA)"** are other games than their plain names (`knowledge/game_file_names.py:17-40`, M).
- "Propulsion Gel" is underlined on "Gel" only: add both gels as other forms (`data/kb/glossary/steam-wiki-titles.json:1100`, M). Players see it with the next published library.

### Lane SF: a picture taken with no game

- It goes to the folder changed last (`py_modules/backend/media/screenshot_listing.py:151-221`). Use folder `7`, where Steam seems to put its own. M, after block 1 has seen one picture taken with Steam's buttons at Home.

### Lane KE: Steam's keyboard and the question box

- **After Enter on Steam's keyboard it stays open over the answer (J, new).** `plan114-B7-KEYBOARD-REAL.json`, 3 of 3. The code means to close it (`useBonsaiAskOrchestration.ts:657-667`), and another check has always waited for it to close
  (P110E-BG3-HAND-01). Block 1A first: does Steam close it in its own fields, is the rig's right trigger the same as a finger on Enter, and what puts the keyboard back?
- **Landing on a suggestion can move the answer (M).** Four plain `focus()` calls let the browser scroll (`features/ask/bar/useMainTabAskBarFocus.ts:125, 153, 185, 197`). The 29 points on the Deck's own screen are unknown: read them in block 2.

### Lanes TS and CL: tests and leftovers

- **TS:** `tests/ollama_fake_ai.py:77` does not replace the model-list read, so five files read this PC's real Ollama. One default there. `test_internet_downloads_permission.py` by itself. Proof: any call to port 11434 fails.
  The one and two second limits in 15 files: raise only where the test still proves "did not wait". J.
- **CL:** six spreads the D-pad check cannot see, `focusUpPastSessionContextStripKbNotesBlock`, `session-context-clear`, `session-tab-clear`, stale words in
  `docs/focus-graph.md` (171 to 201) and above `clearBonsaiSessionSurvival`. Last, because it touches files of RA and RP.

### Lane PW: paper

- **Five old saved walks (M).** Drop four: newer walks cover them, or their card is gone. Save the route walk again after a Strategy answer with a route (block 1). The old rows of the hand-testing page: see
  [the owed checks](116-owed-checks.md), last part. The 14 entries of part 1.

## Part 3. Not a fault, or better left: the maintainer's word closes them (5)

| Bug | Why leave it |
|---|---|
| The Developer page settles by 8 points | One soft movement of a twentieth of a second. The fix touches page turns on six tabs, and the second opinion advised against it twice. The "122 points" on the Ollama tab is our own slide, not a fault |
| Down skips the greyed "Helpful" and "Not really" | Built that way, a test holds it. Both do nothing at that moment |
| An Up lands lower on the short Settings page | Only with the Developer switch "Open sections as you walk". A section opens above, and the page is too short to scroll. The cure is empty room under every short tab |
| With Reduce Motion on, a tab change still slides | **Very likely Steam's own movement:** ours is 48 points in 0.18 s and is off, the Deck saw 120 points in 0.32 s, the same with Reduce Motion off. One read in block 1 names whose it is. If it is ours it is fixed |
| One wording in three gets no "No close match" line | The question names nothing to look up ("the final chapter of the main story"). Every cure found would mark right notes as wrong. Lane BF reads it once on the PC |

## Part 4. No code: a decision or the Deck (3), and what may stay open

- **A follow-up after "I have no notes"** (`knowledge/kb_followup_memory.py:375-397`, switch off). Two plans tried. Lane BF tries a last idea: hold a full question back only when nothing is left after the filler words are gone. On the old
  questions it kept 48 of 48 good notes, held back 39 of 55 loose ones and harmed 1 of 183. **It was thought of after those questions were seen,** so it needs about 100 new ones by an AI that does not know the rule, and its bar written down
  first. If it misses, it becomes an accepted entry with its numbers. Its scripts live only in `.claude/worktrees/p114-fr/.scratch/`: **copy them to the workshop before anything is cleaned up.**
- **The README films.** Suggested: after plan 115, which changes the tabs and names they show. Then this one stays open here.
- **The try of the released 0.6.0 on the new Steam.** Part of the wipe block.
- **Any fix that misses its Deck check twice.**
