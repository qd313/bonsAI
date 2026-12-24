# Plan 117: what was read in the code

Written 2026-12-24 for [plan 117](../117-nine-features-and-0-7-0.md) by ten read-only helpers (Sonnet 5.6, high), four at `26748b12c` and six at `11d55a640`. For the builders. Their words, only the folder names are shortened. **Read, not tried on a Deck.** Every line number moves with plan 114's last
landings and with round 1, so check before you use one.

**Where a reader left a question open, the answer is in the [task texts](117-lane-briefs.md).** Three of them, because they surprise: a question asked again becomes a second question and answer (nothing replaces an answer today). There is no answer cache. The stage of a wait has a name in the back end already, it is only not sent.

**Seen on the Deck since** (`workshop:test-evidence/plan114-B7E-ACH-LIST.json`, 24 December, Steam online, Hollow Knight): `GetMyAchievementsForApp` gave 63 entries in 197 ms, 61 missing. All 24 hidden ones came with a name and words, 58 had a picture address, all a share of players, none a progress number.

## Answer control: back end

All paths below are inside `the repo`. "B/" means `py_modules\backend`. Read only; nothing was run or changed.

**Three surprises**
- Retry does not replace the old answer. It adds a second question and answer.
- There is no answer cache.
- Quick on a boss question would still get a menu unless the step instructions are switched off too.

**1. Path of one question**
- The screen sends the question and mode, not style or thinking (`src\features\ask\flow\useBonsaiAskOrchestration.ts:886`).
- `main.py:1558` to `start_background_game_ai`, B/`ask\background_ask_rpc.py:322`.
- `parse_ask_payload` (B/`ask\ask_payload.py:101`, mode at :127) reads "auto" as Speed for now.
- **Auto becomes a real mode** at `background_ask_rpc.py:473`: `resolve_auto_choice` (`auto_mode_join.py:119`), then `pick_ask_mode` (`auto_mode_rules.py:591`).
- Mode then reaches `_compose_opening_thinking_blurb` (`main.py:545`). The question is saved (`background_ask_rpc.py:503`).
- `_run_background_request` (`main.py:1526`), `_execute_game_ai_request` (:1443), `run_game_ai_request` (B/`ask\game_ai_request.py:321`).
- There, mode is read at :401 (character), :405 (game logs), :477 (picture guess), :493 (notes; size set in `knowledge_base_service.py:528`), :610, :626, :679 and about :741 (answer check).
- `ask_ollama` (`main.py:1773`), `run_ask_ollama` (B/`ask\ollama_ask_service.py:114`): character :175, **style read** :192, instructions :210 (`build_system_prompt`, `prompts\ollama_prompts.py:532`), model choice :290, **thinking read** :351 (chat memory) and :449 (the call).
- `post_ollama_chat` sets caps (`ollama_service.py:275`); the request is built at `ollama_chat_stream.py:237`.
- Saved by `record_assistant_turn` (`background_ask_rpc.py:283`, `chats\chat_turn_recorder.py:124`), then `append_turn` (`chats\chat_slot_service.py:756`).
- Other readers: a second entry point (`main.py:1513`) and the sum-up job (`chats\chat_sum_up_job.py:132`).

**Best single place:** beside `background_ask_rpc.py:473`. Decide mode, length and thinking there, then pass all three down. Today length and thinking are re-read from settings much later, so they need new parameters.

**2. Saved settings**
| Name | Default | Allowed | Python | Screen |
|---|---|---|---|---|
| `ask_mode` | speed | auto, speed, strategy, expert | `settings\settings_service.py:166` | `bonsaiSettingsNormalizers.ts:339` |
| `reply_verbosity` | balanced | terse, caveman, balanced, detailed | same file :304, :311 | :356, :514 |
| `ask_think_effort` | off | off, low, medium, high | same file :190, :407 | :454, `askThinkEffort.ts:36` |

- Python files are under B/; screen files under `src\features\settings`.
- A saved "deep" mode means Expert (`settings_service.py:171`, normalizers :340).
- "Deep" is also today's label for the highest thinking level (`askThinkEffort.ts:43`).
- Old-setting conversions happen on load. Example: the old Terse switch (`settings_service.py:311`), never written back. Also :194, :354, and :518, which rewrites the file.
- The new conversion must run only when the new setting is missing.
- Contract files: `settings-defaults.json`, `settings-hostile-inputs.json`, `settings-old-animation-keys.json`.

**3. Length**
- Caps: Speed 800, Expert 1200, Strategy 1600 (`ollama_ask_budgets.py:25`). Thinking adds room on top. A cut answer may continue twice (:40), so the cap is not a hard ceiling.
- Terse and Detailed leave the cap alone. They change the instructions only.
- Terse (`prompts\reply_style_blocks.py:142`): about 40 words, a menu of 2 to 4 choices, no checklist, a fresh menu on follow-ups. Words like "step by step" loosen it.
- Detailed (:226): paragraphs, up to about 500 words.
- Expert's "fuller answer" block is dropped on Terse or Caveman (`answer_depth_blocks.py:50,66`).
- **Put the short length** beside the Terse function, called where Terse is (`ollama_prompts.py:827` and `:995`).
- **Catch:** Strategy asks for its own menu (`ollama_prompts.py:896-933`). Quick must switch it off. (Corrected after the second opinion: the list of steps is asked for only after a choice was pressed, `:878-891`, not in the first answer.)

**4. Thinking**
- Ollama only gets yes or no (`ollama_ask_budgets.py:88`).
- Off, Brief, Balanced and Deep add 0, 256, 512 and 1024 (:33).
- There is no list of models that cannot think. A model that refuses is retried without it and remembered until reload (`ollama_service.py:259`, `:389-400`).
- Saved on the answer as text, seconds and token count (`chat_turn_recorder.py:109`, `chat_slot_service.py:254`), at most 6000 characters.

**5. Retry and adding to an answer**
- Retry just asks again (`MainTabChatTranscript.tsx:1301`, `useBonsaiAskOrchestration.ts:1082`). The back end appends new turns. I found no function that replaces one.
- So the plan's "in place of the short answer" (section 6, row 4) needs new work.
- Nothing adds to a saved answer. Continuation joining happens before saving; "rest missing" only records why a continuation failed.

**Smallest honest design:** one new field on the answer turn holding the long part: text, how it ended, reasoning, details.
- New "extend this turn" save function, found by turn id. Request numbers restart on reload (`main.py:264`).
- The request must skip saving the question again (`background_ask_rpc.py:503`).
- Add the field to `_normalize_turn` (`chat_slot_service.py:359`), which drops unknown fields, and to `turnsToCollapsedTurns` (`chatSlotTurns.ts:86`), which copies by name.
- Stop and Clear need their own handling (`chat_turn_recorder.py:176`), so a stopped long part does not mark the short one stopped.

What breaks:
- **Chat memory** reads only the main text (`chat_memory_service.py:325-376`). The second run would also see the short answer unless that pair is left out.
- **Sum-up:** an already summed turn is never re-read (:280).
- **Copy and Desktop save** take one string (`buildAnswerCornerSlots.tsx:144`, `saveReplyToDesktopNote.ts:26`).
- **Show details** holds one record per turn.
- **Fine:** search reads questions only; the 200 cap counts turns, so no extra one is used.

**6. Answer cache**
None (`docs\lessons-learned.md:534`). A Deep run always asks the AI again. A comment mentioning "the answer cache" (`useReplyFeedbackChips.ts:69`) is stale.

**7. Tests**
Likely to change (in `tests\`):
- `test_settings_contract.py`: fresh defaults
- `test_settings_hostile_contract.py`: conversion rows
- `test_settings_service.py`: cleaning rules
- `test_auto_mode_join.py`: where Auto is decided
- `test_ollama_ask_service.py`: new parameters
- `test_ollama_ask_budgets.py`: caps and thinking
- `test_chat_slot_service.py`: the new field

Keep green (exact AI text):
- `test_spoiler_tier.py`
- `test_ollama_prompts_honest_unknown.py`
- `test_ollama_prompts_notes_fence.py`
- `test_ollama_prompts_held_back_opening.py`
- `test_headline_first_prompt.py`
- `test_user_notes_in_ask.py`

I found no test comparing a whole Auto question's text before and after.

**8. Traps**
- `ollama_ask_budgets.py:17`: a mode name missing from the cap table silently runs as Speed.
- Same file :84: the likely Deck thinking models "accept only a boolean and reject a string".
- `docs\audit\maintainer-decisions-locked.md:3245`: "May Auto also choose how hard the AI thinks | No, not in this version".
- Same file :3247: "Auto stays on" when a suggestion chip is pressed.
- Same file :1347: thinking needs the one-line "not checked for spoilers" notice.
- Same file :2374: "Terse answers are capped at about 40 words".

## Answer control: screen

All paths below start with `the repo`. Nothing was edited or tested.

**Check these before building**
- The menu always puts the ring on its first row. The plan wants it to open on the current choice.
- "Give me steps" in the drawing adds steps under the same answer. Neither existing re-ask path can do that.
- The thinking warning is wired only to the Ollama tab, so picking Deep would skip it.
- "Show the rest" is in neither the drawing nor plan 115.

**1. Who reads or writes the three settings**
Saved names are `ask_mode` (default `"speed"`), `reply_verbosity` and `ask_think_effort`: `src/features/settings/bonsaiSettingsSchema.ts:138,146,148,272`. They are cleaned in `bonsaiSettingsNormalizers.ts:339,356,454,510-514`.

Mode:
- `src/index.tsx:305,490,620,771,873-879`: holds it and passes it to the ask flow, guard effects, chips and main tab.
- `src/features/plugin-shell/tabs/useMainTabPayload.tsx:215,332-338`: passes it to the screen.
- `src/features/ask/bar/MainTabUnifiedAskBar.tsx:333,399,434-439,713,734,845`: hint, colours, button label, menu.
- `src/features/ask/flow/useBonsaiAskOrchestration.ts:785-791,886,961`: sends it and may reset the checklist.
- `.../flow/applyBackgroundStatus.ts:507-565`: records the answer's own mode; a checklist only for Strategy.
- `src/features/strategy/useStrategyChecklistSession.ts:93-102`: clears the checklist on leaving Strategy or Auto.
- `src/features/plugin-shell/useTabAndModeGuardEffects.ts:58-63`: drops choice buttons outside Strategy and Auto.
- `src/features/answer/transcript/MainTabChatTranscript.tsx:861`: shows the checklist only for Strategy.
- `src/features/answer/reply-actions/useReplyFeedbackChips.ts:199`: a "What went wrong?" chip reuses the answer's mode.
- `src/features/chats/slots/chatSlotTurns.ts:194`: restores Auto's pick from a saved chat.
- `src/features/ask/auto/effectiveAskMode.ts:30-90`: the rules behind the above.

Suggestion chips that switch the mode for good (except under Auto):
- `src/features/preset-carousel/presetChipButton.tsx:456` and `presetDecodeChipButton.tsx:94`, through `chipModeHandler`.
- Fixed questions: `presets.ts:230-236`.
- Game-note chips: `py_modules/backend/knowledge/knowledge_base_chips.py:534`, read in `sessionRagChipCandidates.ts:54`.

Words naming the old controls:
- `presets.ts:230,235` and the nearby "Thinking mode" and "Caveman reply style" questions.
- "Switch Ask mode" messages: `src/features/models/pull-box/PullModelsModal.tsx:666,768`, `usePullModelDeleteConfirm.tsx:75,137`.
- Search entries: `src/features/search-tab/bonsaiSettingsIndex.ts:66-67`.

Style and thinking: `src/index.tsx:309-312,981-984`, `tabs/useOllamaTabPayload.tsx:101-104`, `src/features/ai-connection/OllamaTab.tsx:284-302`, `ollamaTabFolds.ts:106-107`.

**2. The mode menu** (`src/features/ask/bar/MainTabAskModeMenuPopover.tsx`, component of the same name)
- Opens and closes: the button at `MainTabUnifiedAskBar.tsx:688-735`, `toggleAskModeMenu` in `useAskBarMenuToggles.ts:57-66`. It opens upward (`:110`).
- Size: 13px text, at least 88px wide, as wide as its words. `src/styles/sections/section-8.ts:172-175` overrides the padding to 10px 13px. Real row height not measured.
- D-pad: `src/shared/dpad/menuRowMoves.ts:30`. Up from the top row closes; Down holds at the bottom; sideways holds.
- B closes and returns the ring to the button (`:204`). Escape also closes (`:126`).
- Tests: `MainTabAskModeMenuPopover.test.tsx` (110-279), `src/shared/dpad/popupMenuKeys.recorded.test.tsx` with `.txt`, `menuRowMoves.test.ts`.

To change:
- Three ids and labels.
- Ring on the selected row (`:118`).
- Each row needs one stacked child, because the styles force rows sideways.
- Cap the width, or the sentence stretches the menu.
- Stop the small capitals applying to the sentence.
- Check the taller menu at Large text.

**3. Empty-box hints**
`src/features/ask/bar/askModeHints.ts:20-25`, used at `MainTabUnifiedAskBar.tsx:333,399`. Only tests use them otherwise.

**4. Reply style, Thinking, Developer tab**
- `OllamaTab.tsx:278-305`, section `"reply"`. Reply style is a 4-stop slider. Thinking is 4 buttons (`OllamaThinkingEffortRow.tsx:55`; 36px high, gap 6).
- For 5 choices use `DeveloperOptionRow` (`src/features/developer/DeveloperOptionRow.tsx:69`; 32px high, 11px text). At about 270px of row, each gets roughly 49px. That is my estimate, so "Balanced" may clip.
- New section: add it to `DEVELOPER_SECTIONS` (`developerTabFolds.ts:30`), add its summary (`:147`), add a case in `rowsFor` (`DeveloperTab.tsx:154`) with three rows marked `stop: true`.
- D-pad is automatic (`SectionRows`, `developerRows.tsx:52`; `useDeveloperTabFocus`). Entering a row lands on its first button.

**5. Thinking warning** (`src/features/ai-connection/useThinkingNoticeGate.tsx:112-160`)
- Shows when Thinking leaves Off and it was never accepted.
- "Show thinking": remembers, sets the level, patches the held session copy, saves at once.
- "Keep it off": changes nothing; it asks again next time.
- Memory: `bonsai:thinking-notice-accepted-v1` on the device. Ring return uses `"ollama-thinking-effort"` (`useOllamaTabFocus.ts:108`).

**6. Buttons under an answer**
- Built by `buildReplyActionsElement` (`reply-actions/buildReplyActionsElement.tsx`, returned at `:665`).
- Down from the answer: `bubble/buildAnswerBubbleElement.tsx:352-359`; from Copy: `focusDownFromAnswerCorner` (`src/shared/dpad/liveTurnFocusGraph.ts:429`); also `focusDownFromLiveAnswerBubble` (`:406`).
- On to the dock: Show details, then `downFromDivider`, then notes and detail chips (`MainTabChatTranscript.tsx:1425,1618`).
- Put the new button first in the reply row, above "Was this helpful?". Copy the shape of `suggestTipRow.tsx`.
- Add a stop id and its order in `src/shared/dpad/replyStopRegistry.ts`. Add it to the three chains above, to `MainTabChatTranscript.tsx:1006`, and to the Up moves in the builder.

**7. Asking again, one time only**
- Follow-up: fill `pendingReplyFollowUpRef` (`src/types/backgroundAsk.ts`, `ReplyFollowUpPending`): chip id, parent question and answer, model, attachments, spoiler consent, `askMode`.
- Calling `onAskOllama` with a question text wipes it (`useBonsaiAskOrchestration.ts:668-670`).
- It also sends a chip id to the back end. A new id needs a back-end check. `askMode` cannot say Quick or Deep.
- Retry (`:1082-1099`) uses the mode, attachments and typed-box state of now, not of the old answer. It keeps the box.
- Either way the old answer folds up as an earlier turn (`:721-768`), and the new one writes below (`:835`).

**8. Characters**
- Lists: `src/features/characters/characterCatalog.ts:24` (group "Other" at `:72`) and `_CHARACTER_ROWS` in `py_modules/backend/characters/ai_character_service.py:95`.
- Caveman needs an entry on both sides (id, name; work title and voice hint in Python), an accent colour (`characterUiAccent.ts:20`) and a picture (`characterPropGlyphAppearance.ts:19,61`).
- The standard prompt says "speak as X from Y" (`ai_character_service.py:304`), so Caveman likely needs its own text. Random would also pick it, and it applies only with characters switched on.
- Tests: `tests/test_character_catalog_parity.py:13`; `characterUiAccent.test.ts:52-57` (counts colours). A picture-count test: unknown.

**9. Screen tests that pin today's behaviour**
- `MainTabAskModeMenuPopover.test.tsx`: four rows, Auto first.
- `popupMenuKeys.recorded.test.tsx`: recorded menu drawing.
- `askMode.auto.test.ts`: list, label, hint.
- `MainTabUnifiedAskBar.hint.test.tsx`: hint per mode.
- `effectiveAskMode.test.ts`, `askFollowsAnswerMode.test.tsx`: mode rules.
- `OllamaTab.terseMode.test.tsx`: style slider and section.
- `OllamaThinkingEffortRow.test.tsx`, `useThinkingNoticeGate*.test.tsx`: thinking row and warning.
- `OllamaTab.foldedWalk.test.tsx`, `OllamaTab.focusRing.test.tsx`: walk those rows.
- `sectionSummary.test.ts`, `bonsaiSettingJump.inView.test.tsx`: "Reply style".

**10. Code lines, today / limit** (the check passes)

| File | Today | Limit |
|---|---|---|
| `MainTabChatTranscript.tsx` | 1056 | 1104 (48 spare) |
| `useBonsaiAskOrchestration.ts` | 803 | 1061 |
| `MainTabUnifiedAskBar.tsx` | 842 | 1131 |
| `src/index.tsx` | 939 | 1158 |
| `main.py` | 1315 | 1710 |

The rest have a limit of 800: reply row builder 477, `bonsaiSettingsNormalizers.ts` 370, character service 371, `OllamaTab.tsx` 294, menu 189, `DeveloperTab.tsx` 162.

## The wait

**What a person sees today, in short.** There is one turning ring with one line of chatty text, a Stop button and sometimes a closed notes block. There are no steps and no time left. I read this from the code and records, and did not watch it on a Deck.

**Short names for files** (all under `the repo`)
- T = `src\features\answer\transcript\MainTabChatTranscript.tsx`
- O = `src\features\ask\flow\useBonsaiAskOrchestration.ts`
- M = `main.py`
- G = `py_modules\backend\ask\game_ai_request.py`
- S = `py_modules\backend\ask\ollama_ask_service.py`
- W = `py_modules\backend\answer\bonsai_stream_tags.py`

**1. From Ask to the first word**
**At once**
- The Ask button fades and cannot be pressed (`src\features\ask\bar\AskStripSendButtons.tsx:216-229`).
- The microphone becomes a Stop icon (`src\features\ask\bar\MainTabUnifiedAskBar.tsx:740-752`).
- The question box border breathes (`src\styles\sections\section-6.ts:134-146`). It holds still while a game runs (`src\styles\gameRunningLighter.ts:36-45`).
- Under the question, a small turning ring and **"Thinking…"** appear (O:821; T:1541; `src\features\answer\reasoning\buildWaitingLineElement.tsx:15-33`).

**Then the same line changes**
1. An opener quoting the question, such as **On it — "…" in Game…** (O:957; `py_modules\backend\ask\background_ask_rpc.py:486`; W:512-522). The box empties (O:959).
2. Sometimes a line about logs or a screenshot.
3. **Searching knowledge base for "…"** (G:479-490; W:863-878).
4. **Good one — pulling together everything on "…"** (G:525-535; W:940-946).
5. Only for a long chat: **"Summing up the chat so far · 12 s"**, counting up (M:693-698; W:117).
6. **Waking the model up for "…"** or one of its variants (S:410-411; W:958-966).
7. After 10 seconds with nothing back: **"Loading the AI. The first time takes a minute or two."** (S:104,412-415; W:125). This is only a timer. It can show when the AI is already loaded and just slow.
8. A line unchanged for 7 to 13 seconds is swapped for ones like **"Still thinking…"** or **"Give it a moment longer…"** (W:1055-1066, 1117-1138). The loading line is never swapped.

The wording changes with a character turned on. When words arrive, the line goes. **"Writing your answer…"** style lines are therefore hardly ever seen (T:1541).

**Also on screen**
- **Notes block,** before the first word, closed: "{note name} (+N more) · {source}" (G:624; T:1601-1650; `src\features\knowledge-library\buildKbNotesBlockElement.tsx:118-123`).
- **Slow warning,** after 60 seconds by default: **"Slow (>60s): ensure Ollama uses your GPU, not CPU."** (`src\features\answer\notices\ChatLatencyNotices.tsx:40-46`).
- **Stop pressed:** "Stopped." (`src\features\answer\transcript\stoppedLine.tsx:53`).
- **Short of memory** (Deck's own AI only): this replaces the answer. It reads "Not enough free memory to start the AI, and asking anyway may freeze the Deck." It has an "Ask anyway" button, which shows **"Asking…"** (`ChatTranscriptHintRows.tsx:272`, same folder as T).

**Thinking off (the default).** The one line stays until the first word.

**Thinking on.** The line goes at the first thought. Step titles then show, finished ones faded with ✓ and the current one with "…" (`src\features\answer\reasoning\reasoningDisplay.ts:169-177`). No ring turns beside them. Until a first title is complete, neither line nor steps show (T:1515-1545). When the answer starts, they fold to **"Show reasoning · N s"** (same file, 193-194).

**PC against the Deck's own AI.** The waiting lines are the same. The memory box is Deck only. With a game running, only the Deck's AI is let go after 1 minute, so it starts cold more often (`py_modules\backend\ollama\ollama_keep_alive_rule.py:42,75-92`).

**2. What the plugin knows while it runs**
**The screen checks** every 1.2 seconds until the AI sends something. After that it checks every 0.15 seconds, or 0.25 with a game (`src\features\ask\flow\useBackgroundGameAi.ts:27-29,95`; `src\features\answer\stream\lighterWhileGameRuns.ts:53`). Very short stages can be missed.

**What it receives** (M:653-723): `status`, `started_at`, `thinking_summary`, `summing_up_seconds`, `kb_attached_notes`, `partial_response`, `streaming`, `reasoning_partial`, `reasoning_seconds`. The stage name is kept in the back end and not sent (M:643-651).

| Moment | Known? |
|---|---|
| Notes found, and how many | Yes, just before the AI is asked (G:624). An empty list means both "not yet" and "none". |
| AI already loaded | Partly. The Deck's memory check sees this; the screen is not told (`py_modules\backend\ollama\ollama_memory_guard.py:325-344`). |
| Loading starts | Only as "the request is about to be sent". |
| Loading finished | No. |
| Reading the question and notes starts | No. |
| First thought or word | Yes (`py_modules\backend\ask\ollama_stream_delta.py:44-54`). |

The AI server's closing report carries the load and reading times. The plugin keeps only the stop reason and two word counts (`py_modules\backend\ask\ollama_chat_stream.py:376`).

**3. Saved past timings**
**No list of past waits exists, and time to first word is never saved.**

What is saved:
- **Whole-answer seconds,** inside each answer's developer record in the chat file (`py_modules\backend\answer\transparency_service.py:267-335`). The chat files are in `~/homebrew/settings/bonsAI/chat_slots/`. They hold up to 10 chats of 200 answers and survive restarts (`py_modules\backend\chats\chat_slot_service.py:74-75`). I did not open a saved chat to confirm it.
- **Thinking seconds** and **sum-up seconds,** in the same files (same file, 254-278 and 300-325).
- **"completed in N s"** in the plugin log (G:848). How long logs are kept is unknown.
- **Whole-answer seconds** in the Desktop notes log, when that is on (`py_modules\backend\notes\desktop_note_service.py:438-465`).

**4. Measured waits (Deck, small starter AI unless said)**
| Case | First word | Source |
|---|---|---|
| No game, cold | 8.7 s (done 13.8) | E1 |
| No game, warm | 1.3 s (done 5.2) | E1 |
| Loading alone, cold against warm | 6.6 to 6.9 s against about 0 | E1 |
| Game on its title screen | 24.5 s (done 41.6) | E2 |
| Same session, no game | 13.1 s (done 22.9) | E2 |
| Cold, another day | 95 to 120 s | E3 |
| Cold, Hades question | 11 to 13 s | E4 |
| Larger AI (4b), no game, cold / warm | 5.7 / 0.7 s (typical) | E5 |
| Larger AI, game running | 14.1 s typical, 25.6 worst | E5 |
| Small AI, game running | 11.8 s typical, 16.8 worst | E5 |

E5 was picture questions sent straight to the AI, not through the plugin. I found no timing for a 12B or bigger AI, or for a PC.

Files are in `workshop:test-evidence\`:
- E1 `plan108b-P108B-S0-COLD-WARM.json`
- E2 `plan98-P98-GAME-ANSWER-TIME.json`
- E3 `plan94-P94-SPEED.json`
- E4 `plan96-P96-F2-COLD-START (the line half).json`
- E5 `plan103-P103-DP-TIMING.json`

**5. Time shown after an answer**
- In Show details: **"Thought N s"** and **"Thinking: {level} · N s · ~N tokens"** (`py_modules\backend\answer\context_chip_builders.py:86`; `chip_short_labels.py:59-62`).
- The notes entry adds "Embed: N ms" and "Rerank: N ms" (`context_chip_builders.py:370-372`).
- Whole-answer time appears only as raw data under "Developer details".
- Under a slow answer: **"{N}s (>60s): prefer GPU for Ollama, not CPU."** (`ChatLatencyNotices.tsx:48-53`).

**6. Limits on what may be shown**
I found no locked decision about a progress bar, countdown or step list for answers.
- The sum-up wait is locked as one line with a ring and a live timer (`docs\audit\maintainer-decisions-locked.md:1820`).
- Thinking is locked as three live lines, then one folded line (same file, 1172-1175). The code now allows up to five.
- No new permanent rows without removing one (`docs\design-language.md:241`).
- On-screen changes cost smoothness with a game running (`docs\lessons-learned.md:566`).
- A code note says waiting lines must not predict how long is left (W:1135-1136). This feature would reverse that.
- A related speed readout is still undecided. It warns that game and no-game times must not be averaged together (`maintainer-decisions-locked.md:313-360`).

**For the three steps**

**Already there to use**
- The start time.
- The found notes and their count, shortly before the AI is asked.
- "About to ask the AI".
- On the Deck, whether the AI was already loaded.
- The first thought and first word.
- Whether a game is running.

**Would have to be built**
- A clear "notes search finished, found 0".
- A stage name sent to the screen.
- A real "AI loaded" signal, and one for PC use.
- Saving each wait, split by AI, cold or warm, and game or no game.
- A rule for the first ever question, and for a time that runs over.

The board's drawing shows "Found 3 game notes", "Waking the AI" and "Reading the notes, then writing", with "about N s" and a bar (`docs\demos\mockup-board-12\src\72-reading.js:49-60`).

## Permission card and the held question

All paths are under `the repo`. I only read; I ran no tests.

**Four things to decide or watch**
- "Not now lasts for good" needs a new saved setting. Today's Dismiss is forgotten on restart and is per chat.
- Widening the old crash rule would also change five other behaviours. Give the logs their own rule.
- Holding a question the way the ten-chat limit does would lose a follow-up button's extra details.
- No quick back-end call happens on every Ask today.

**1. Where a person is told a permission is off**
| Where (screen) | Words | Button | Drawn by |
|---|---|---|---|
| Crash note | "Troubleshooting Ask detected. Enable Read game & screenshot context in Permissions to auto-attach Proton logs and screenshots (never turned on automatically)." | Open Permissions; Dismiss | `src/features/answer/transcript/ChatTranscriptHintRows.tsx:107-170` |
| Microphone row | "Enable Voice input (microphone) in Permissions to use speech-to-text." | Open Permissions; Dismiss | `src/features/main-tab/MainTabMicPermissionHintRow.tsx:141-165`, from `MainTab.tsx:421` |
| Microphone pop-up message | "…in the Permissions tab…" | none | `src/features/voice/useVoiceAskInput.ts:267-274` |
| Voice settings | same as microphone row | Open Permissions | `src/features/voice/VoiceInputSettingsSection.tsx:346-354` |
| Screenshot list | "Enable Media library access in Permissions…" and "Paste clipboard into Ask, or enable…". Both can show at once | Open Permissions | `src/features/media/MainTabScreenshotBrowser.tsx:231-252`; `useScreenshotBrowser.ts:231-233` |
| Under the question box, screenshot capture | "Enable Read game & screenshot context in Permissions to save game screenshots." | Open Permissions | `src/features/ask/bar/MainTabUnifiedAskBar.tsx:881-888`; `useScreenshotBrowser.ts:170-175` |
| Save pop-up | "Enable Save files to Desktop in the Permissions tab to save notes to Desktop." | Open Permissions | `src/features/user-notes/useDesktopNoteSaveModal.tsx:98-112` |
| Chats menu | Save is greyed | opens the save pop-up | `src/features/chats/title/ChatsMenu.tsx:196` |
| Screenshot notice setting | "Turn on 'Read game & screenshot context' first." | pressing the switch jumps | `SettingsTabScreenshotNoticeRow.tsx:49-78`; `settingsTabFolds.ts:89` |
| Developer logging | "…to save logs." | Open Permissions | `src/features/developer/developerRowsLogging.tsx:138`; `developerTabFolds.ts:104` |
| Downloads | own box and messages | own | `src/features/downloads/downloadNotice.tsx:86-88,140,218` |

The shared button is `src/features/permissions/PermissionDenyAction.tsx:46` (five uses). The shared words are in `permissionDeepLink.ts:48-55`.

The back end also sends refusal words, all under `py_modules/backend/`:
- `ask/ask_early_returns.py:114`, `ask/ask_payload.py:81`, `ask/ask_game_logs.py:90`
- `media/media_desktop_rpc.py:57,96,124,162,252`
- `voice/voice_rpc.py:66`, `knowledge/rag_corpus_rpc.py:77`, `ollama/starter_set_extras.py:39,196`

**2. How a permission is saved**
- The names are `filesystem_write`, `media_library_access`, `steam_logs_read`, `microphone_access` and `internet_downloads`, under `capabilities` (`core/capabilities.py:70`).
- The one screenshots-and-logs switch sets two of them (`PermissionsTab.tsx:224-230`).
- `saveDownloadsPermission` (`downloadNotice.tsx:232-258`) updates the screen, saves the whole block and waits.
- If the save fails, it puts the old value back and returns false. The caller shows the message (`:281`).
- It does not check the Kids lock itself. Its callers do (`:276`, `:323`).
- On screen, `effectiveCapabilities` (`useKidsLock.ts:43`) reads everything as off under the lock. Save the stored values, never these.
- The back end still accepts a save under the lock (`main.py:832`). It refuses use instead (`capability_enabled`, `capabilities.py:135-148`).

**3. One press on Ask** (`onAskOllama`, `src/features/ask/flow/useBonsaiAskOrchestration.ts`)
1. 662-666: close the keyboard.
2. 668-674: read the question; a supplied question drops any follow-up.
3. 675-686: check for empty text and the PC address.
4. 695: the ten-chat hold.
5. 697-764: file the previous turn.
6. 765-797: show the question; pick attachment and mode.
7. 799-841: start the spinner; clear the old answer.
8. 850-855: make sure a chat exists.
9. 879: `start_background_game_ai`.

**The ten-chat hold**
- It is `useAskAtChatLimit.tsx:100-108`.
- `heldAsk.ts:74-78` keeps the question and its options outside the screen.
- It sends once after the boxes close (`:85-99`, `:57-72`), and drops it on cancel or after 5 seconds.
- Sending again runs line 669, so follow-up details are lost.

**A crash hold** fits between 695 and 697. The question is not on screen yet, so the card must draw it. A chip, voice or Retry question is not in the box, so the hold must put it there.

Clear the held question at:
- Panel close: put the words back when it reopens.
- Chat change: `resetLiveAskPresentation`, `useAskSessionSnapshotActions.ts:199-218`.
- Clear session: `resetAskSessionSlice`, `:138-167`.
- The clear (X) button: `clearUnifiedInput`, orchestration `:570-600`.
- A second question: at the top of `onAskOllama`.
- The Kids lock coming on.

Take the held question before sending, so a double press sends once. Save the permission first, then send.

**4. The crash rule**
- The screen rule (`troubleshootingAskHeuristic.ts:25`) has one caller, `ChatTranscriptHintRows.tsx:112`. It decides whether the note shows.
- The back-end rule is `prompts/ask_topic_instructions.py:273-331`. Its callers decide:

| Caller (under `py_modules/backend/`) | Decides |
|---|---|
| `ask/ask_game_logs.py:59,85` | read the log, or say it was skipped |
| `ask/auto_mode_rules.py:635` | Auto picks Expert |
| `answer/bonsai_stream_tags.py:669` | waiting-line wording |
| `knowledge/knowledge_base_service.py:578` | search the tip sheet |
| `knowledge/kb_mod_rule_block.py:375` | keep general tips |
| `spoilers/spoiler_risk_service.py:169` | spoiler risk |

`prompts/ollama_prompts.py:805,808,964` uses the same word list to instruct the AI.

**Auto's rule** (`auto_mode_rules.py:81-99, 182-333, 632-639`):
- Phrases: stutter, lag, Proton, black screen, FPS drops, back to desktop, stuck loading, not responding.
- Word families: crash, freeze, hang, won't launch or load, closes, kicks me out, error, broken, game log.
- It fixes small typos and ignores game names like Crash Bandicoot.
- It also counts Ollama and slow-AI questions. The log rule must leave those out.

**One shared rule:** a new back-end function used by the log step and by a new call the screen makes before sending. It would check the words, a running game, the switch, the Kids lock and "Not now".
- Name it something like `check_ask_log_permission`. The `ask_` part files it under Ask (`packages/bonsai-mcp/scripts/generate-architecture.mjs:17-39`). Avoid "settings" and "ollama" in the name.
- Having `start_background_game_ai` reply "ask first" also works. By then, though, the screen has already moved the chat on.

**5. Logs and screenshots**
- Logs need the switch, a matching question and a running game (`ask_game_logs.py:57-61`).
- Show details says "Read Proton log tail" or "Proton logs (skipped)" (`answer/context_chip_builders.py:266-283`).
- Screenshots go only if attached by hand or carried by a follow-up (orchestration `:772-783`). Without the permission the question is refused.

**6. The card** (`src/features/user-notes/NoteOfferCard.tsx`)
- Frame and buttons: `:290-352`; styles: `userNotes.ts:28-95`.
- It has three buttons (Keep, Edit, Not now) and a "For:" line, not two buttons.
- The highlight starts on Keep (`:202-216`). The new card must start on Not now.
- Up and Down leave the card; Down passes the "For:" line first. It has no B handling.
- It sits under the newest finished answer (`buildReplyActionsElement.tsx:780`), so it cannot sit under a waiting question.
- The better spot is beside today's note (`MainTabChatTranscript.tsx:1691`, with `usePermHintNavTargets.ts`).
- The movement helpers (`:74-138`) are private to that file. The shared pieces are `replyStopRegistry` and `leftAtEdge`.

**7. Carrying on after Allow**
- Screenshot list: call `loadRecentScreenshots(24)` (`useScreenshotBrowser.ts:142`). The opener would still think the switch is off.
- Save: the message is its own pop-up, not inside "Save this answer". Split lines `:114-153` into a function and call it. Calling the whole opener again would still see "off".
- Microphone: `onMicInput` has the same stale value (`useVoiceAskInput.ts:267`).

**8. Tests that pin today's behaviour**
Screen:
- `MainTabMicPermissionHintRow.test.tsx`: microphone words and jump.
- `MainTabChatTranscript.answerHints`, `.navClaims`, `.sessionLadderExit`, `.sumUpEnd`, `.noAiRow` tests: the crash note and movement around it.
- `shared/dpad/permHintRowNav.test.ts`: its button moves.
- `PermissionDenyAction`, `usePermissionJump`, `permissionDeepLink` tests: words and jumps.
- `SettingsTabScreenshotNoticeRow`, `DeveloperTab.folded`, `.foldedWalk`, `developerTabFolds` tests: setting messages.
- `ChatsMenu.test.tsx:360`: greyed Save asks.
- `downloadNotice.test.tsx`: the safe save.
- `useBonsaiAskOrchestration.chatLimit`, `useAskAtChatLimit` tests: holding.

Python, in `tests/`:
- `test_game_ai_request_early_returns.py`, `test_plugin_words_not_handed_on.py`, `fixtures/game_ai_request_recording.json`: refusal and skipped-log words.
- `test_starter_set_extras.py`, `test_suggest_rag_corpus_tip_rpc.py`: other messages.
- `test_seam_contracts.py:79`: the crash rule's shape.
- `test_ask_hook_order.py`: the order of pieces in the Ask file.

**9. Lines to keep other builders away from**
- `useBonsaiAskOrchestration.ts`: imports 87-143, `clearUnifiedInput` 570-600, the hold at 695-696, the Ask dependency list 1052-1060, the returned list 1161-1218.
- `ChatTranscriptHintRows.tsx`: description 1-25, imports 30-37, inputs 48-72, the note 107-170. The bubble button (175-276) stays.

## Suggestion row and "Did it work?"

**Read this first**

- **"Off" would leave two D-pad dead spots** unless they are fixed (point 3).
- **Boss detection needs the game library.** It is off on a fresh install, so there would be no "Did it work?" at all.
- **With the Terse reply style, the AI is not sent the checklist on a follow-up**, so "Still stuck" would lose what was tried.
- **Questions for the maintainer:**
  - With Off, do the two "I beat / Still stuck" buttons still show?
  - With One chip, is there room for both?
  - With Off on an empty chat, does the row stay as a blank strip? One drawing preview removes it, but "Show details" keeping its place suggests it stays.
  - "Still stuck on him" assumes the boss is male.

All paths are under `the repo`. "F/" means `src/features/`. I ran no tests.

**1. What the row shows**
Order of importance:

1. The first-time help button takes the whole row (`F/preset-carousel/MainTabPresetRow.tsx:238`, `MainTabPresetRow`).
2. Otherwise the screenshot offer replaces the suggestions and the "Show details" copy (`:266`, `:284`; `useFreshShotHeldForRing` at `:224`). A new offer waits while the D-pad highlight is on the row.
3. Otherwise the suggestions, one or two, wrapped in the "Show details" slot (`:268`). New ones also wait under the highlight (`:218`).
4. The AI's extra button sits on a second line below any of these, with a blank placeholder while one is expected (`:295`, `:314`).

**Height:** the copy and the suggestions are stacked in the same space, and the hidden one still takes room (`F/answer/details/detailsSlotStyles.ts`, `buildDetailsSlotSection`). Buttons are 26 px (`F/preset-carousel/presetRowLayout.ts:37`).

**When the copy shows:** part of the newest open answer is on screen and its own "Show details" line is not fully visible (`F/answer/details/detailsSlotStore.ts:148`, `slotShouldShowLine`; `DetailsSlot.tsx:123`, `measureFace`). It does not show while the line is greyed or there is none. It also holds off if an answer finishes while the highlight is on a suggestion. Otherwise the suggestions are there.

**What Off must do:**

| Case | Needed |
|---|---|
| Empty chat | Help button and screenshot offer stay. After help is dismissed, blank (see question above). |
| Reading a long answer | The copy shows as today. |
| Real line in view | Blank space of the same height. |
| Answer without details | Blank space. |

The slot must stay even with no buttons, and needs a 26 px blank. Also drop the AI's extra button and its placeholder.

**2. The one-chip setting**
- **Saved name:** `preset_single_chip`.
- **Row:** `F/settings/SettingsTab.tsx:279-290`.
- **Screen readers:**
  - `src/index.tsx:303`, `:803`, `:954`
  - `F/plugin-shell/tabs/useMainTabPayload.tsx:157`, `:269`, `:381`
  - `F/plugin-shell/tabs/useSettingsTabPayload.tsx:58`, `:92`, `:116`
  - `F/main-tab/MainTab.tsx:80`, `:394`
  - `MainTabPresetRow.tsx:170`
  - `MainTabPresetAnimatedChips.tsx:111`, `:270`
  - `presetDecodeSlots.tsx:95`
  - the count itself, `effectivePresetVisibleSlots` (`presetRowLayout.ts:33`)
  - the settings summary and help text (`F/settings/settingsTabFolds.ts:103`, `:144`; `SettingsTab.tsx:191`)
- **Python:** no behaviour reads it; it only saves it.
- **Search row:** `F/search-tab/bonsaiSettingsIndex.ts:51`.
- **Switch list:** `scripts/settings_list.json:28`.

**Becoming a three-way choice:**

- Remove it from the list and run `python scripts/settings_list.py write`.
- Add the type (`F/settings/bonsaiSettingsSchema.ts:125`).
- Add one row on each side (`bonsaiSettingsNormalizers.ts:432`; `py_modules/backend/settings/settings_service.py:401`).
- Update `tests/contracts/settings-defaults.json`, add a case to `settings-hostile-inputs.json`, and keep a read-back test row.
- Draw the row with `SettingsTabChoiceRow`.

**Reading the old switch once:** use a new name. If the old value is exactly true and no new value is saved, read "One", else "Two". Do not write the old name again. There is a pattern to copy (`settings_service.py:311`; `bonsaiSettingsNormalizers.ts:514`). Both languages need it.

**3. D-pad**
- **Up from the question box** (`F/ask/bar/useMainTabAskBarFocus.ts:170`, `focusFirstPresetChip`): refusal button, AI's button, help, screenshot, copy, suggestions.
- **Down from the answer:** `src/shared/dpad/chatTranscriptNavHelpers.ts:65`, `:85`, `:366`, ending in `takeChipSlotFocus` (`detailsSlotStore.ts:112`).
- **Left/Right:** `presetRowNav.ts:57`. The row holds at its left end and lets the third Left go to Steam's menu.
- **Up out of the row:** `chipRowExitUp` (`presetRowFocusNav.tsx:176`).
- **One or two chips:** same code, only the count differs.
- **Zero chips, Up from the box:** nothing claims the press (`useMainTabAskBarFocus.ts:192-198`). It should go on to the chat.
- **Zero chips, Down from the answer:** it can fall to Steam, which can land on the invisible copy. A later check moves the highlight on (`DetailsSlot.tsx:174`), but Down should go straight to the box.

**Tests:** `presetRowNav.test.ts`, `presetRowFocusNav.upFromChips.test.tsx`, `presetRow.lostFocus.test.tsx`, `DetailsSlot.deck.test.tsx`, `useMainTabAskBarFocus.test.ts`, `MainTabInjectChipFocus.test.tsx`.

**4. The checklist**
- **Storage:** one list per game in `strategy_checklist_session.json`, 32 games at most (`py_modules/backend/strategy/strategy_checklist_session_service.py:40`, `:165`).
- **Save:** after 0.3 s (`F/strategy/strategyChecklistPersistence.ts:42`; `strategyChecklistAnswer.ts:47`; ticks at `useStrategyBranchActions.ts:139`).
- **Load:** when the running game changes (`useStrategyChecklistSession.ts:62`).
- **Panel:** draws and reports presses only (`StrategyChecklistPanel.tsx`).
- **Deleted on:**
  - a new Strategy question (`F/ask/flow/useBonsaiAskOrchestration.ts:806`, `:961`)
  - a switch to Speed or Expert (`useStrategyChecklistSession.ts:97`)
  - Clear cache (`main.py:1640`)
  - clearing all data (`main.py:947`)
  - a 33rd game

**Smallest change:** add the chat's id and the answer's request number to the saved list. Every step rebuilds the fields by name and would silently drop them:

- `sanitize_session_entry` (`:87`), `upsert_session_entry` (`:165`), `rpc_entry_to_store_payload` (`:222`)
- the load reply (`strategy_checklist_rpc.py:37`)
- `strategyChecklist.ts:56`, `:89`, `:136`

Old lists have no link, so treat them as unlinked. **Limit:** there is still one list per game, so a newer question in another chat of the same game deletes it.

**5. Was it boss advice?**
A saved answer holds each attached note's kind and name (`py_modules/backend/knowledge/kb_attached_notes.py:98`, `_parse_kb_attached_notes`). It also holds the thing asked about (`py_modules/backend/spoilers/strategy_entity_extraction.py:278`; saved at `chat_slot_service.py:401`). Notes are dropped if the answer has no context chips (`chat_slot_service.py:238`).

**Rule:** the answer finished normally, a strategy note of kind "boss" is attached, and its name matches the thing asked about. Use the note's name on the button.

**How often a boss answer has no note:** unknown; I found no rate. It is always so with the library off (`game_ai_request.py:244`; installing a library turns it on, `F/knowledge-library/kbLibrarySignal.ts:41`). It also happens for bosses missing from the library and some spellings (`docs/testing.md:245`).

**6. "Opened again later"**
The screen can tell from Decky's visible flag (`src/index.tsx:220`) and the page's visibility event plus remount (`F/settings/usePluginSettings.ts:510-525`). Popups also remount it, so a remount alone does not count.

A time held in memory survives closing the panel but not a plugin reload. The popup carry-over (`F/plugin-shell/bonsaiSessionSurvival.ts`) is memory only. The chat file survives and already has each turn's time (`chat_slot_service.py:415`). Measure five minutes from that, and save "already asked for this boss" there too.

**7. Ratings and the green tick**
"Helpful" adds one line to `bonsai_feedback.jsonl` (`F/answer/reply-actions/useReplyFeedbackChips.ts:159`; `py_modules/backend/answer/feedback_service.py:43`). Whether the row was already answered is remembered only in memory (`useReplyFeedbackChips.ts:73`), so it asks again after a reload.

"I beat" can call the same function for the newest answer, but it also shows a "Feedback saved" pop-up.

Draw the tick in `buildAnswerBubbleElement` (`F/answer/bubble/buildAnswerBubbleElement.tsx:244`). Save a new "worked" mark on the answer's turn:

- keep it in `_normalize_turn` (`chat_slot_service.py:359`)
- copy it in `turnsToCollapsedTurns` (`F/chats/slots/chatSlotTurns.ts:86`)
- let it also set Helpful

I found no existing way to edit a saved turn; `save_slot_subject` (`:933`) is a pattern to copy.

**8. "Still stuck"**
Today a choice button sends a "[Strategy follow-up]" message (`F/strategy/useStrategyBranchActions.ts:79`). The ticked and unticked steps go with it (`useBonsaiAskOrchestration.ts:911`), and become the "PLUGIN CHECKLIST STATE" text (`py_modules/backend/strategy/strategy_guide_parse.py:579`; added at `py_modules/backend/prompts/ollama_prompts.py:892`).

Add "already tried, leave it out" in that text, or in the message itself. The message is safer, because the Terse path skips the text (`ollama_prompts.py:868`). The send must also run in Strategy or Auto.

**9. Tests that pin this** (mostly judged by name and search hits)

- **Row:**
  - `MainTabPresetRow.test.tsx`: help versus suggestions
  - `.ringHold`, `.holdStill`, `.askRestart`: when suggestions change
  - `FreshScreenshotChip.test.tsx`: the offer
  - `DetailsSlot.deck.test.tsx`: the copy
  - `MainTabPresetAnimatedChips.test.tsx`: one chip
- **Setting:**
  - `SettingsTabPresetSingleChip.test.tsx`: the switch
  - `SettingsTab.folded`, `.foldedWalk`, `.spoilerTierWalk`, `SettingsTabSpoilerTierRow`: its label and position
  - `settingsTabFolds.test.ts`: the summary
  - `settingsContracts`, `usePluginSettings.readBack`, `plainSwitches`, `tests/test_settings_list.py`, `tests/test_settings_contract.py`: saving
- **Checklist:**
  - `tests/test_strategy_checklist_session_service.py`, `_store_lock.py`: the file
  - `strategyChecklist.test.ts`, `strategyChecklistReopen.test.ts`: merge and reload
  - `StrategyChecklistPanel.test.tsx`: the panel
  - `useStrategyBranchActions.test.ts`: the follow-up

**10. Two people at once?**
Yes, after one small change lands first. Both features would touch `MainTabPresetRow.tsx`, `DetailsSlot.tsx`, `MainTab.tsx`, `useMainTabPayload.tsx`, `index.tsx`, the Up/Down code and the row tests.

**Land first:** give the row one clear input for the suggestion space: how many (0, 1 or 2) and an optional replacement pair. Include the 26 px blank and the zero-chip D-pad fix. The setting then only supplies the count, and "Did it work?" only supplies the pair.

## What is saved after boss advice

**Short version.** Most of the raw material is saved, but nothing ties the checklist to the answer or chat it came from. "Already tried" has no home at all.

**File key** (all under `the repo`)

| Tag | File |
|---|---|
| CS | `py_modules\backend\chats\chat_slot_service.py` |
| REC | `py_modules\backend\chats\chat_turn_recorder.py` |
| CHK | `src\features\strategy\StrategyChecklistPanel.tsx` |
| CHS | `py_modules\backend\strategy\strategy_checklist_session_service.py` |
| ORC | `src\features\ask\flow\useBonsaiAskOrchestration.ts` |
| MODE | `src\features\ask\auto\effectiveAskMode.ts` |
| ROW | `src\features\answer\reply-actions\buildReplyActionsElement.tsx` |
| FB | `src\features\answer\reply-actions\useReplyFeedbackChips.ts` |
| TR | `src\features\answer\transcript\MainTabChatTranscript.tsx` |
| MT | `src\features\main-tab\MainTab.tsx` |
| PR | `py_modules\backend\prompts\ollama_prompts.py` |

**1. What is saved with a chat turn**
Every turn holds [CS:379-458]:
- an id, who spoke, the text and a request number;
- the game's app id and name;
- the named thing, spoiler permission, the short caption shown as the question, attachments and notes details;
- the time. Questions and answers are separate turns, so both "asked" and "answered" times exist.

Some answers also hold thinking, a summary mark, "stopped" or "failed", Auto's mode pick, choice buttons, low-memory numbers and why the rest is missing [CS:417-457].

For "was this boss advice?":
- **Named thing:** saved on the answer. It can be a boss, item or place, and which one is not saved [CS:397-401; `py_modules\backend\ask\ask_spoiler_rules.py`:35-40].
- **Kind:** each attached note keeps its name, kind and game [CS:167-193]. A "boss" note is a clue, not proof.
- **Mode:** saved only when the question was sent as Auto [CS:437-442]. Otherwise it is dropped [`py_modules\backend\answer\transparency_service.py`:309-317].
- **Choices:** the menu is saved [CS:443-447]. The pick shows as the next question's "I'm at: …" [`src\features\strategy\useStrategyBranchActions.ts`:97-107].
- **Checklist and ticks:** not in the turn [REC:151-169].
- **Rating:** not in the turn [FB:66-77].
- The saved answer has no request number [REC:151-169].

**2. The checklist**
- The heading is the AI's own title, not "Your steps" [CHK:135].
- The note under it says: "Your ticks are saved until you ask a new Strategy question, leave Strategy mode, or use Clear cache or Clear all data in Settings." [CHK:140-141]
- A on an open step ticks or unticks it. Later steps are covered and read "A shows this step" or "Covered" [CHK:150-154].
- Ticks are saved **per game**, not per chat or answer: title, steps, ticks, uncovered steps and time [CHS:187-195].
- "Done" means only a tick and crossed-out words [CHK:222]. I found no finished state and no "I beat it" or "I'm past this".
- A new Strategy question deletes the list. A choice-button follow-up keeps it [ORC:805-812; MODE:49-51].
- Switching to Speed or Expert deletes it too [MODE:58-60].

**3. The rating row**
- Words: "Was this helpful?", "Helpful", "Not really" [ROW:679-725].
- After Helpful: "Saved on this Deck" [ROW:385-389].
- After Not really: "What went wrong?" with "Bad info", "Wrong game or topic", "Spoiled it", "Too long", "Too short" [ROW:733; `src\features\answer\reply-actions\replyMicroActions.ts`:30-75].
- With a note attached: also "Wrong tip", "Outdated", "Wrong edition", then "Marked not helpful" and Undo [`src\features\answer\reply-actions\kbDemoteRows.tsx`:74-78, 380].
- Undo belongs to the note rows. The two thumbs lock once pressed [ROW:402-405].
- Ratings go to a separate log with no chat id [`py_modules\backend\answer\feedback_service.py`:63-72]. I found nothing that reads it.
- **Helpful and Not really change nothing later.** Only the note reasons lower a note [`py_modules\backend\knowledge\knowledge_base_service.py`:495-525].
- The first five reasons put a reworded question in the box. You send it yourself [FB:180-206].
- The screen forgets ratings after a plugin reload [FB:66-77].

So the new card must set or replace this row. Otherwise the player is asked twice.

**4. Buttons that already lead to "stuck" follow-ups**
- Choice buttons under a Strategy answer. The AI writes the question, shaped like "Where are you at in <THIS GAME>?" [PR:920-930].
- A choice sends "[Strategy follow-up] I'm at: …" [`useStrategyBranchActions.ts`:97-107].
- Suggestions: "How do I get past this part?", "I'm stuck — what should I try next?", "Help me beat this boss or encounter" [`src\features\preset-carousel\presets.ts`:232-234].
- "What gets you?" exists only in the mock-up [`docs\demos\mockup-board-12\src\74-wild.js`:16]. That file already draws "Beat him", "Still stuck" and "Skip" [line 15].

**5. When the panel opens**
- It shows the last open chat [`src\features\chats\slots\useChatSlotActivityState.ts`:54-56]. I found nothing that picks a chat by running game.
- The last answer's state is re-read [`src\features\ask\flow\useAskMountRestore.ts`:44-58].
- The checklist loads for the running game [`src\features\strategy\useStrategyChecklistSession.ts`:89-91]. I infer it could sit under an unrelated chat.
- **First highlighted thing:** unknown. The decision file calls "nothing highlighted" normal Steam behaviour and allows one try at fixing it [`docs\audit\maintainer-decisions-locked.md`:1044-1047].

What can already appear:

| Thing | Where |
|---|---|
| First-time setup card, empty chat only | TR:1184-1193 |
| First-time setup popup | `src\features\plugin-shell\useDisclaimerAndLocalRuntimeGates.tsx`:34-36 |
| New-screenshot offer, in place of suggestions | `src\features\preset-carousel\MainTabPresetRow.tsx`:8-11, 223 |
| Low-memory bar, inside the answer | `src\features\answer\bubble\buildAnswerBubbleElement.tsx`:511 |
| "Keep this as a note?" (not "Save this…"), under the rating row | ROW:778-782; `src\features\user-notes\NoteOfferCard.tsx`:292 |
| Microphone hint, below the question box | MT:420-428 |

I found no "What's new" card.

**Places for a new card:**
- End of chat: the sum-up line and note already sit there [TR:1179-1181].
- Above the question box: the suggestion row [MT:388-408].

**6. Telling the next question what was tried**
- **Ticks:** sent only with choice-button follow-ups [MODE:41-43; ORC:909-911]. A typed "still stuck" gets none.
- The AI is told: "PLUGIN CHECKLIST STATE (user-tracked in the Deck UI — honor this; do not mark steps done unless listed under done)", then "done:" and "pending:" lists [`py_modules\backend\strategy\strategy_guide_parse.py`:604-611].
- Then: "drop completed steps, add next steps if stuck, never mark items done the user did not complete." [same file:612-615]
- **Earlier turns:** "What this chat has already covered, oldest first…" [`py_modules\backend\chats\chat_memory_service.py`:124-128]. Fenced blocks, such as checklists, are stripped [same file:348].
- **Remembered subject:** for a bare follow-up, with game notes on: "the previous question in this chat was …, and the answer given was: …" [`py_modules\backend\knowledge\kb_followup_memory.py`:509-513; `py_modules\backend\ask\game_ai_request.py`:245-279].
- The "forget carried context" step only erases [`main.py`:1585-1663].
- I found nothing saying "this was tried and failed".

**7. Earlier decisions on nagging**
- I searched both files for unasked questions, nagging, pop-ups on open and feedback. I found no rule.
- Related: the maintainer wanted thumbs to help check wiki facts [decisions file:1517-1521].
- A popup closing rebuilds the screen behind it, so "come back here" state must be kept outside it [`docs\lessons-learned.md`:221-224].

**What exists already and can be reused**

- Saved game, named thing, note kind and times.
- Saved ticks and the call that clears the list.
- The rating save and its "Saved on this Deck" line.
- The choice-button style and follow-up sending.
- Chat memory.
- The two card places above.

**What must be built**

- A reliable "this was boss advice" mark.
- A link from the checklist to its answer and chat.
- A saved "asked once / beaten / still stuck / skipped" record.
- A saved "this worked" mark that something actually uses.
- The card and its D-pad movement.
- A list of what was tried, sent with typed replies too, telling the AI to leave it out.
- A rule for how the card and the rating row share one question.

## Long answers and headings

**Short answer:** folding by headings would not work on what the models write today, except for very long Expert answers. In Speed and Strategy, the Deck's model never wrote two titles in any long test answer. The prompt or the code would have to make them.

Nothing was changed. Paths are inside `the repo` unless marked. "Workshop" means `workshop:`.

**1. How an answer becomes parts today**
- The D-pad stops on "parts", and they are cut by length, not by headings. A part closes at the next safe place after about 600 characters, normally a blank line (`src\features\answer\markdown\splitResponseIntoChunks.ts:23-33,44,114-123`).
- Code, hidden and menu blocks are never cut (same file, :101-105,123).
- Headings, bold lines and numbered lists get no special treatment. A title can end up at the bottom of one part with its text in the next (my reading of :115-123, not seen on the Deck).
- Numbered lists keep counting across parts (`src\features\answer\bubble\buildAnswerSections.tsx:157-158`).
- Headings are drawn in the browser's default style (`src\features\answer\markdown\MainTabBonsaiAiMarkdownChunk.tsx:257-371`).
- While the answer is writing, only the last part changes. Half-written blocks wait behind a placeholder (`buildAnswerSections.tsx:148-174`).
- Underlined words and spoiler covers are extra stops inside a part (`docs\focus-graph.md:467`).
- The checklist and choice buttons sit below the answer (`docs\focus-graph.md:468-469`).

**2. What the prompts ask for**
No mode asks for headings in ordinary answers, and none forbids them. The exceptions:

- Strategy follow-up: "exact markdown heading on its own line: **If you want to cheat…**" (`py_modules\backend\prompts\ollama_prompts.py:893-895`).
- Screen resolution questions: "clear headings: 1280×800, 1080p, 4K" (`py_modules\backend\prompts\ask_topic_instructions.py:93`).
- Turns using certain game notes: keep their labels "as short bullets" (`ollama_prompts.py:760-765`).

Headline first: "open the answer with one short sentence that tells the player the main thing to do or know" (`py_modules\backend\prompts\reply_style_blocks.py:86-90`).

Lengths aimed for. The token caps are upper limits, not targets (`py_modules\backend\ask\ollama_ask_budgets.py:18-22`).

| Setting | What it is told | Cap |
|---|---|---|
| Speed | only "concisely" (`ollama_prompts.py:148`) | 800 |
| Strategy | "plain spoken language; short steps" (`ollama_prompts.py:906`) | 1600 |
| Expert | "give the fuller answer" (`answer_depth_blocks.py:33-41`, same folder as the style file) | 1200 |
| Detailed style | "soft cap ~500 words" (`reply_style_blocks.py:282`) | |
| Terse style | "at most 40 words" (:167) | |

**3. Folds that already exist**
All under `src\features\`:

- **Reasoning:** "Show reasoning · 41 s" / "Hide reasoning · 41 s" (`answer\reasoning\reasoningDisplay.ts:194`).
- **Details:** "Show details ↓" / "Hide details ↑" (`answer\reply-actions\buildReplyActionsElement.tsx:848`).
- **Notes:** "[note name] (+N more) · [source]" with ▸/▾ (`knowledge-library\buildKbNotesBlockElement.tsx:122,503`).
- **Spoiler:** "Spoiler — tap to show", "Hidden until you reveal (Strategy Guide).", "Spoiler — tap to hide" (`answer\markdown\MainTabBonsaiAiMarkdownChunk.tsx:547-615`).
- **Older turns:** "N earlier" with ▸/▾ (`answer\transcript\buildEarlierList.tsx:263`, `EarlierListLine.tsx:78`).
- **Long question:** one line ending in "…"; opened, it stops at five lines with a fade (`answer\transcript\questionCutCue.ts:4-19`).
- **Others:** "Show all N" (`answer\details\SessionContextStrip.tsx:348`); "▾ More below (press Down)" (`chats\sum-up\SessionSumUpSection.tsx:172`).
- **Checklist:** does not fold. Later steps are covered (`strategy\StrategyChecklistPanel.tsx:101-143`).

**4. The count**
"Long" means over 600 characters. Menus, checklists and the status line were removed first, and exact copies dropped. "Titles" means two or more headings or bold-only lines.

**Test runs on the PC** (231 result files, in `build\kb-answer-eval\` and the same folder in the helper copies): 11,224 answers, 3,948 long.

| Long answers | Count | Titles | Numbered list | None of these | Typical (middle) length |
|---|---|---|---|---|---|
| All | 3,948 | 5% | 26% | 72% | 824 |
| Speed | 499 | 2% | 37% | 62% | 809 |
| Strategy | 2,135 | 0.5% | 16% | 84% | 765 |
| Expert | 987 | 18% | 44% | 49% | 1,323 |
| Mode not recorded | 327 | 1% | 16% | 84% | 785 |

- Headings alone: 2%. Bold title lines alone: 4%.
- The Deck's own model (`gemma4:e2b-it-qat`, 92% of answers): Speed 0 of 403 long, Strategy 0 of 1,438, Expert 19% of 631.
- Other models, titles among long answers: `qwen3.5:2b` 11%, `qwen3.5:4b` 7%, `gemma4:12b` 7%, `qwen3.5:9b` 2%, `gemma4:e4b` 0%.
- Since 17 November, when Headline first came in, Expert has titles in 21% of long answers. Over 2,400 characters that is 43 of 53 (81%).

**Saved answers from plugin chats and Deck checks** (workshop `test-evidence\` and `.scratch\`): 85 long. 6% have titles, 42% numbered lists, 52% neither. Typical length 1,061. Mode and model are mostly not recorded. I left out obvious made-up test text.

**When Expert does write titles** (53 recent cases): there is always opening text before the first one, typically 300 characters. There are typically three titles, with about 740 characters under each. So "short answer open, rest folded" fits their shape.

**Real titles**, all Expert on the Deck's model:
- "### 1. Preparation and Gear" (Terraria)
- "**Phase 1: Initial Engagement**" (Terraria and Hollow Knight)
- "### Recommended Starting Compositions" (Baldur's Gate 3)

**How sure:** sure that Speed and Strategy rarely write titles; less sure of the exact Expert share.
- These are the same roughly 200 test questions run many times.
- Only nine Expert questions gave long answers.
- Some ask about a boss that does not exist.
- Most runs had thinking off and ran on a PC.
- Strategy follow-ups and character voices are barely covered.

**5. Height and presses on the Deck**
- The answer has 295 points of room (`docs\design-language.md:55`).
- Measured answers: 1,512 characters was 612 points tall (3 parts); 1,998 was 938 (4 parts); 2,712 was 1,316. Source: workshop `test-evidence\plan93-*M4-ANSWER-FINISH*samples.jsonl`, last line of each.
- So a screen holds roughly 600 to 800 characters. The typical long answer is only a little over one screen.
- A part that fits takes one press. A taller one also scrolls 80 points per press (`src\features\answer\bubble\answerBubbleBandGeometry.ts:259`).
- A very long answer of 22 parts took 33 presses from last part to first, nine of them on underlined words (workshop `test-evidence\plan111-P111-LONG-ANSWER-UP-y2.json:12`).

**6. What was decided before**
- I found no decision that refused or approved folding an answer's text.
- The idea was liked on 22 December, to be planned with reading mode (`docs\roadmap.md:224-225`, `docs\demos\mockup-board-12\README.md:46`).
- Reading mode folds everything around the answer, not the answer itself. Nothing is built, and the maintainer's choices are still open (`docs\planning\85-reading-mode-test.md:14-16,26-34,61`).
- "Shorter answers while a game is running, the full answer one press away" is only a starting idea (`docs\roadmap-details.md:243`).

**Headings today, or made by us?**

We would have to make them. For the mock-up, I would draw it as something that appears on long titled answers only, and show today's look for the rest. To have it more often, either:

- **Ask for titles in the prompt.** Start with Expert. Whether the Deck's small model would obey is unknown and needs a test.
- **Make the list in code**, from each part's first sentence or numbered item. These would read worse than real titles.

Either way, the folding needs its own cuts at the titles, and should accept bold lines as well as headings.

## The game's name and the list page

**Read first.** The drawing is `docs/demos/mockup-board-22/src/77-achievements.js`: `gList` (lines 19-25), `gAsk` (26-30), `gName` (41-44). Its settled points (line 51) are: nearly finished first, then most players; hidden ones uncovered one at a time; Steam's description goes to the AI; no line for a game without achievements. Its "never tried" comment (line 3) is out of date. Paths below are under `src/` unless shown otherwise.

**1. The strip**
Order, left to right:
- Paperclip: `features/ask/bar/MainTabUnifiedAskBar.tsx:569-661`
- Game name (not a stop): `:663`, drawn by `AskStripGameTag.tsx:70`
- Mode: `:687-737`
- Mic, or Stop while answering: `:739-~830`
- X (only with words) and Ask: `AskStripSendButtons.tsx:172-239`

D-pad today:
- **Right:** paperclip, mode (`:592`), mic (`:696`), X or Ask (`:259`). Ask holds (`AskStripSendButtons.tsx:221`).
- **Left:** reverses that. On the paperclip it holds twice and the third press goes to Steam's menu (`:590`).
- **While answering:** Ask and paperclip rest, so mode is the left end (`:695`).
- **Up:** mode, mic, X and Ask go to the text field (`:673`, on the right-hand group). The paperclip goes to the character picture if shown (`:593`), otherwise Steam steps to the field.
- **Down from the field:** Ask, or Stop while answering (`useMainTabAskBarFocus.ts:253-279`).
- **Into the strip from the field:** Left goes to the paperclip (`:252`), Right to mode (`:280`). Down from the character picture goes to the paperclip (`:297`).
- **Down out of the strip:** Steam decides, except to the download bar's Cancel (`StripNavStop`, `AskStripSendButtons.tsx:103-122`). Up from Cancel returns to the stop you left.

With the name as a stop:
- Paperclip Right goes to the name, and mode Left goes to the name.
- The name needs its own Left, Right, Up and Down. It sits outside the right-hand group, so it does not inherit Up.
- Add an id beside `shared/dpad/navFocusRegistry.ts:68`.
- Its wrapper must still shrink. The default strip wrapper does not (`AskStripSendButtons.tsx:84`).
- A style rule forces size and padding on strip buttons (`styles/sections/section-8.ts:240-243`).
- **To decide:** is it pressable while an answer is being written, and where do holds go then?

Tests that hold the map:
- `features/main-tab/MainTab.askStrip.deck.test.tsx`: stop lists (193-201), name is second (325-333), "not a stop" (350-356), lists (378-393), walks (452-545).
- In `features/ask/bar/`: `MainTabUnifiedAskBar.boxDown`, `.askUp`, `.leftHoldsStill`, `.lostFocus` (222, 281-367) and `.jobBar` tests, plus `useMainTabAskBarFocus.test.ts`.

The default test stand-in has no achievements call, so the "no achievements" walks should stay as they are. This is not run.

Written walks: `docs/focus-graph.md:591-605`, `docs/design-tokens.md:345-351`, `docs/testing-manual.md:747` (P84-ASK-02). A Deck script reads the name by its style class (`scripts/deck_kb_readback.py:254`), so keep that class. I found no saved check in `.decky` that counts strip stops.

**2. The game name**
- `askStripGameLabel` (`AskStripGameTag.tsx:35`) shows the name, else "AppID N", else "No game". It shows nothing before the first sync.
- Size: 10 italic, 13-point icon, shrinks to "..." (lines 77-99).
- It gets only the app id, whether a game is active, and the name. The name can lag: the first value has the id only (`features/ask/flow/askOrchestrationRestore.ts:54-64`).
- Updates come from asking and status reads, so **a game started while the panel is open may not show at once**. That is my inference.
- Added games: the plugin has no check today. Steam's typings offer `BIsShortcut()` on the app store's record (`node_modules/@decky/ui/dist/globals/stores.d.ts:12`). How to get that record is untested. Simplest: show the button only when the achievements call returns some.

**3. Talking to Steam**
- Pattern: a local type, a getter that returns nothing if the function is missing, then try/catch.
- Best model: `features/permissions/steamParental.ts:60-77` and `106-175`, which answers "don't know" when Steam is silent.
- For the 10-second limit, race a timer as `shared/deckyCall.ts:33-52` does.
- Also `features/ai-connection/gameSessionWatch.ts:39-44`.
- Test stand-in: `test-harness/setup.ts:53-61` only has `URL`.
- Typings: `App.d.ts:40, 144-156, 202-205` under `node_modules/@decky/ui/dist/globals/steam-client/`. The list is `data.vecUnachieved` and the share is probably `flAchieved`. Which list holds still-locked hidden ones is unknown; check the Deck reading.

**4. Where the list lives**
- The note page is a state inside the Search tab (`features/search-tab/SearchTab.tsx:324-325`).
- A on a note opens it (192-196). B or Close runs `closeNote`, which returns the highlight to the row (297-303). See `GameNoteSheet.tsx`.

**I recommend a view inside the Search tab, like the note page.** The tab bar stays and LB/RB should keep working. A full pop-up panel would block LB/RB, and closing one rebuilds the tab (`GameNoteSheet.tsx` header).

Needed:
- B on the view must go to Main. The note page's B only closes itself, and the tab's own B goes to the previous tab (309-313).
- A "put the highlight on the game's name" request that Main picks up when redrawn.
- A decision on whether LB/RB away closes the list. I would close it.

**5. Moving between tabs**
- `features/search-tab/searchJumpStore.ts`: `switchToTab` (97), `openSearchTab` with an "arrive here" note (179-184), read and clear (187-194), `leaveSearchTab` (208).
- The tab retries the highlight at 150 and 450 ms (`SearchTab.tsx:265-277`).
- `features/permissions/usePermissionJump.ts:34-59` stores a return tab.
- `foldedTabArrival.ts` only handles folded tabs.
- The tab switch itself: `features/plugin-shell/useBonsaiPluginShell.ts:323`.

**6. Asking from elsewhere**
- Entry point: `onAskOllama(question, {threadQuestionDisplay})` (`features/ask/flow/useBonsaiAskOrchestration.ts:657`). Glossary words and branch buttons use it (`MainTabChatTranscript.tsx:900`, `features/strategy/useStrategyBranchActions.ts:113`).
- The Search tab is not handed it. Pass it through `features/plugin-shell/tabs/useSearchTabPayload.tsx` and switch to Main.
- A shown caption can differ from the sent words (`display_question`, orchestration `:891`; `py_modules/backend/ask/background_ask_rpc.py:501-511`).
- But the sent words are saved as the question and drive mode choice and name detection. I recommend a separate field for Steam's description.
- Check "try again" (orchestration `:1085-1095`), which could drop it.

**7. Rows**
- No row has picture, two lines and a number. The closest is the search match row (`features/search-tab/SearchResults.tsx:87-107`, style `searchTabStyles.ts:229-262`).
- Highlight wiring: `SearchStop.tsx` and `useSearchNav.ts`. Each row is named in `rowOrder` (`SearchTab.tsx:216-221`).
- The drawing's row style is `.v-ach` (`docs/demos/mockup-board-22/src/61-panel.css:162-166`).
- All rows are drawn at once; I found no list trimming. Scrolling 60 rows with pictures is untested.

**8. Spoilers**
- A hidden game note shows a neutral title (`features/search-tab/searchModel.ts:137-143`). Answers use tap-to-open boxes (`MainTabBonsaiAiMarkdownChunk.tsx:334`).
- The switch is "Hide spoilers until I tap" (`features/settings/SettingsTab.tsx:266`, `strategy_spoiler_masking_enabled`).
- **To decide:** with it off, are hidden achievements shown open? I would say yes.

**9. How do I get "Test of Resolve"?**
I ran the two back-end rules directly (not the tests).
- Auto picks **Speed** for Test of Resolve, Grubfriend and Falsehood (`py_modules/backend/ask/auto_mode_rules.py:623-668`).
- **No name is counted as asked about** (`py_modules/backend/spoilers/strategy_entity_extraction.py:278-322`). "How do I get X" matches no pattern.
- A matching note title would count. Words in the name can change the mode: "Defeat the False Knight" gives Strategy.
- In Speed with no game notes, no spoiler rules are added (`py_modules/backend/prompts/ollama_prompts.py:838`, `game_ai_request.py:610`).
- With notes or Strategy, the answer about this achievement may be covered. The builder should pass the name as asked about.

**10. Files**
New (suggested):
- achievements reader
- list view and rows
- small store for the list and the return highlight
- game name button (or extend `AskStripGameTag.tsx`)
- their tests

Touched:
- The strip: `MainTabUnifiedAskBar.tsx`, `useMainTabAskBarFocus.ts`, `navFocusRegistry.ts`
- Search: `SearchTab.tsx`, `searchJumpStore.ts`, `searchTabStyles.ts`, `useSearchTabPayload.tsx`, `index.tsx`
- Asking: orchestration, `background_ask_rpc.py`, `game_ai_request.py`, the prompt files, possibly `main.py`
- The strip tests and three docs above

Room left (code lines):

| File | Now / limit |
|---|---|
| `MainTabUnifiedAskBar.tsx` | 842 / 1131 |
| `useBonsaiAskOrchestration.ts` | 803 / 1061 |
| `index.tsx` | 939 / 1158 |
| `main.py` | 1315 / 1710 |

None is close. The other files I counted are under the general 800 cap; the nearest is `ollama_prompts.py` at 648.

## What Steam offers for achievements

**Achievement helper: what I found**

Paths are under ``. "TYPES" means `node_modules\@decky\ui\src\globals\steam-client\App.ts` (the copy with comments). Nothing was changed or run on a Deck. I ran no test suite. I did run the Auto picker and the "did you name a boss" check once on your sample question.

**In short:** Steam's types list everything the mock-up needs, but nothing is proven on a Deck. The weak spot is answers: the notes don't know achievement names.

**1. What Steam's types offer**
```ts
GetMyAchievementsForApp(appId: string): Promise<AppAchievementResponse>;          // TYPES:220
GetFriendAchievementsForApp(appId: string, friendSteam64Id: string): Promise<AppAchievementResponse>; // :174
GetAchievementsInTimeRange(appId: number, start: number, end: number): Promise<AppAchievement[]>;     // :102
RegisterForAchievementChanges(callback: (data: ArrayBuffer) => void): Unregisterable; // :358
SaveAchievementProgressCache(progress: string): Promise<void>;                        // :495
RegisterForAppDetails(appId: number, callback: (data: AppDetails) => void): Unregisterable;

export interface AppAchievements {          // :753, no comments
  nAchieved: number; nTotal: number;
  vecAchievedHidden: AppAchievement[]; vecHighlight: AppAchievement[]; vecUnachieved: AppAchievement[];
}
export interface AppAchievement {           // :761
  bAchieved: boolean;
  /** Is it a hidden achievement before unlocking it? */
  bHidden: boolean;
  flMinProgress: number; flCurrentProgress: number; flMaxProgress: number;
  /** How many players have this achievement, in 0-100 range. */
  flAchieved: number;
  /** When this achievement was unlocked. */
  rtUnlocked: number;
  /** Localized achievement description. */
  strDescription: string;
  /** Achievement ID. */
  strID: string;
  /** Achievement icon. */
  strImage: string;
  /** Localized achievement name. */
  strName: string;
}
export interface AppAchievementData { rgAchievements: AppAchievement[]; }            // :907
export interface AppAchievementResponse { result: EResult; data: AppAchievementData; } // :911
```

- So each entry should give name, description, hidden, icon, unlocked, unlock time, progress and share of players.
- Game details also carry a summary (`achievements: AppAchievements`, TYPES:1148). There is no type called SteamAppDetails.
- The details store offers `GetAppData` and `GetAppDetails`. The app store has no achievement call (`node_modules\@decky\ui\dist\globals\stores.d.ts:43-61`).
- The achievement progress cache is not in the types.
- There is also an unlock notice, `RegisterForAchievementNotification` (`dist\globals\steam-client\GameSessions.d.ts:5`).

**2. What other tools do**
I read descriptions and summaries, not their code.

- [A Decky achievement badge](https://github.com/AG69075/steamOS_plugin_achievements) uses `GetMyAchievementsForApp`. It needs no key or public profile. It says non-Steam games are not supported.
- [SDAchievement](https://github.com/Wariie/SDAchievement/pull/31) uses the same call. With no web answer (such as offline), it uses Steam's own unlock data.
- [Viber85/game-library](https://github.com/Viber85/game-library): a search summary says it falls back to the details-store counts when the full list isn't loaded.
- [Completionist](https://github.com/jparisio/Completionist) reads Steam's progress cache. It warns that Steam updates can break it.
- [Emuchievements](https://github.com/EmuDeck/Emuchievements) shows RetroAchievements. How it does so: unknown.

Unknown: whether hidden entries have blank text, whether icons are plain web addresses, and whether the game's page must be opened first.

**3. What bonsAI does today**
- It uses none of the app, details-store or app-store calls in `src\`.
- It knows the running game from Decky's router, checked every 2 seconds (`src\features\ask\flow\useOllamaGameContextSync.ts:31-57`) and again when you ask (`useBonsaiAskOrchestration.ts:801-803`).
- It also listens for games starting and stopping (`src\features\ai-connection\gameSessionWatch.ts:42-83`).
- Nothing there checks whether a game is a non-Steam shortcut. What number Steam gives one on your Deck is untested.

**4. Where the list could live**
- **Search tab:** game buttons "All" plus games from your chats; a box "Chats, settings, notes…" with up to eight word buttons; "Your notes". Results group as "Your chats", "Your notes", "bonsAI settings", "Settings", "Game and help notes". A running game with no chats has no button. [`src\features\search-tab\SearchTab.tsx:130,146-213`; `SearchFindBox.tsx:89`]
- **Game tag:** not pressable, does nothing; shows the game's name, "AppID <number>" or "No game". [`src\features\ask\bar\AskStripGameTag.tsx:12-40`]
- **Paperclip:** "Close menu & take screenshot", "Attach recent screenshot". [`MainTabAttachMenuPopover.tsx:54-57`]
- **Suggestion chips:** for example "How do I get past this part?" and "I'm stuck — what should I try next?". [`src\features\preset-carousel\presets.ts:232-233`]

A drawing already exists: "Achievements you are missing", rows, then "Hidden ones: Covered, so nothing is spoiled" (`docs\demos\mockup-board-12\src\74-wild.js:18-30`).

**5. Spoiler rules**
- The cover reads "Spoiler — tap to show" (`MainTabBonsaiAiMarkdownChunk.tsx:547`).
- The switch is "Hide spoilers until I tap" (`SettingsTab.tsx:266`).
- "How much to hide" offers "Hide more", "Default", "Hide less" (`settingsTabFolds.ts:68-102`).
- The covers hide text inside answers. A covered list row would be new. The closest thing is game-note search, which dims a hidden title (`SearchTab.tsx:221`).
- The spoiler rulebook never mentions achievements. Late bosses and next areas stay hidden (rules 2 and 10); finales aren't volunteered (rule 14). Naming something opens it (rule 7). Hollow Knight counts as a story game. [`docs\planning\spoiler-constitution.md`]

**6. Notes and your sample question**
- The Hollow Knight notes never say "achievement" or "Resolve" (`data\kb\notes\hollow-knight.json`).
- There is a Hornet fight note, but it doesn't name the achievement (`data\kb\strategy_seed.json:2811`). A few other games' notes mention achievements in passing. The library guide has nothing.
- **Auto picks Speed**, "this reads like a quick question."
- Speed gets at most one note, by word matching only (`knowledge_base_service.py:528-544`). Which note it would find: unknown.
- The achievement name is **not** treated as naming a boss, so the answer may be covered.
- "Achievements" appears in one Auto rule. It helps decide that a short question like "does it have achievements?" is new, not a follow-up (`auto_mode_rules.py:513-515`).

**7. Decisions and roadmap**
- The only roadmap entry is this idea: Deck test first (`docs\roadmap.md:229-230`). No locked decision mentions achievements.
- The Steam web key was decided to be removed with the ban lookup (`docs\audit\maintainer-decisions-locked.md:2378,2387`). So don't plan on Steam's web service.

**What the first Deck test must answer**

Run these in Steam's shared script console. All are untried. 367520 is Hollow Knight.

**1. With the game running, do we get the full list?**
```js
await SteamClient.Apps.GetMyAchievementsForApp(String(DFL.Router.MainRunningApp.appid)).then(r=>[r.result,r.data?.rgAchievements?.length])
```
**2. Right after restarting Steam, without opening the game's page, does it work?**
```js
await SteamClient.Apps.GetMyAchievementsForApp("367520").then(r=>r.data?.rgAchievements?.length)
```
**3. Do missing hidden ones arrive with name and description?**
```js
await SteamClient.Apps.GetMyAchievementsForApp("367520").then(r=>r.data.rgAchievements.filter(a=>a.bHidden&&!a.bAchieved).map(a=>[a.strName,a.strDescription]))
```
**4. Does the icon load, with a share of players?**
```js
await SteamClient.Apps.GetMyAchievementsForApp("367520").then(r=>{const a=r.data.rgAchievements[0];return new Promise(ok=>{const i=new Image();i.onload=()=>ok([true,a.strImage,a.flAchieved]);i.onerror=()=>ok([false,a.strImage,a.flAchieved]);i.src=a.strImage})})
```
**5. In airplane mode, is the unlocked count still right?**
```js
await SteamClient.Apps.GetMyAchievementsForApp("367520").then(r=>[r.result,r.data?.rgAchievements?.filter(a=>a.bAchieved).length])
```
**6. With a non-Steam game running, does it answer within 10 seconds?**
```js
await Promise.race([SteamClient.Apps.GetMyAchievementsForApp(String(DFL.Router.MainRunningApp.appid)),new Promise(ok=>setTimeout(()=>ok("no answer"),10000))])
```

**What could make this impossible**

- The call is missing, returns nothing to plugins, or only works after visiting the game's page with no workaround.
- A Steam update changes it.
- Hidden entries arrive blank. The list still works, but they could only be counted or shown as covered.
- Non-Steam games may never have a list.
- The biggest quality risk: answers may be weak or made up, because notes can't be matched to achievement names. The description would need to go along with the question.

## Four tabs and names

**Read this first**
- Stage 2 (one answer control) has not landed in this copy. Reply style and Thinking are still on the Ollama tab. The drawing assumes they are gone.
- The drawing changes more words than its name table lists (see 2, 3 and 4).
- A permission link used from inside Settings would do nothing if built the simple way (see 5).

Paths are under `src/features/` unless shown otherwise.

**1. Tab bar**
- Ids, order and leaving a tab out: `plugin-shell/tabTitles.tsx:37-55` (`mountedBonsaiTabIds`). Only Developer is left out.
- Names: `:67` spoken, `:83` shown. Icons: `:100`, `:129`.
- The pages Steam draws, with Developer added by an `if`: `plugin-shell/useDeckyTabs.tsx`.
- Last tab is saved at `useBonsaiPluginShell.ts:191` (`saveLastTab`) and read at `:87` (`resolveInitialTab`), then `pluginStorage.ts:176` (`resolveResumeTab`).
- A saved id that no longer exists is passed through unchecked. The bar lights nothing, and a shoulder press goes to the first tab (`tabBarNav.ts:52-60`). What Steam draws for the page is unknown; probably nothing.

**2. Permissions** (`permissions/PermissionsTab.tsx`)

| Label today | Help today |
|---|---|
| Read game & screenshot context (`:219`) | Attaches screenshots and game logs to your questions for the AI. |
| Save files to Desktop | Saves notes and logs to Desktop/bonsAI_logs. |
| Voice input (microphone) | Speak your question. Audio stays on this Deck, never saved. |
| Internet downloads (`:62`, shared with first-run setup) | Lets bonsAI download Ollama, models and the knowledge library. Off: nothing downloads. |

- Rows are Steam's `ToggleField` with the help underneath. Above them: a Back button (only after a jump), the Kids lock banner, and an intro line (`:212`).
- D-pad: Steam's own order. Only the last row has a Down rule, to the download bar (`:131`). Each row registers itself so jumps can find it (`:119-123`).
- Kids lock: an amber banner you can land on, and every switch off and disabled (`:195-245`).
- To move: the banner, the four rows, the row wrapper `PermissionToggleHost` and the Back button.
- Settings draws a switch with `DenseSwitchRow` (`folded-tabs/DenseRow.tsx`). It shows the label only; help goes to the strip at the bottom.
- The drawing also renames "Voice input (microphone)" to "Microphone", rewrites all the help lines, and drops the second intro sentence about a PC at home.

**3. About** (`about/`)
- Version, on the title line: `AboutTab.tsx:65-73`. Description and beta note: `:93-106`.
- Language list: `AboutReplyLanguageSection.tsx`. It saves at once and keeps the screen through Steam's rebuild (`plugin-shell/tabs/useAboutTabPayload.tsx`). That handling must move with it, and the folded section must still be open afterwards.
- Links and support picture: `AboutLinks.tsx` (three buttons and a QR code, with their own D-pad moves). Styles: `aboutTabStyles.ts`.
- The drawing shortens the description and beta note, and says "Bugs and requests" for "Bugs & Feature Requests".

**4. Folded sections today**
Settings (`settings/settingsTabFolds.ts:36`, summaries `:132`; rows in `SettingsTab.tsx:219` on). Each summary shows the current values.

| Title | Summary shows | Rows | Goes to |
|---|---|---|---|
| Screenshot quality | quality, notice on/off | Quality buttons; Offer to ask about new screenshots | Screenshots |
| Text size | size | Size buttons | Chat |
| Remember what I typed | on/off | One switch | Chat |
| Story spoilers (Strategy mode) | how much, hide on/off | Hide spoilers until I tap; How much to hide | Spoilers |
| Suggestion chips | one-chip on/off | Show one chip instead of two | Chat |
| Voice input | STT model | STT model; install or reinstall | Voice input |
| AI voice & personality | on/off | Switch; Character; Accent intensity | Characters |
| Data | Developer tab on/off | Show Developer tab; Clear cache..., Clear all data... | Reset and developer |

Ollama (`ai-connection/ollamaTabFolds.ts:33`, summaries `:96`; `OllamaTab.tsx`):

| Title | Summary shows | Rows | Goes to |
|---|---|---|---|
| AI & models | run on Deck, start with Deck | Run AI on this Deck; Start the AI with the Deck; install/update; saved PC hosts, PC address, Test connection, Find LAN; AI models | AI and models |
| Knowledge base (offline) | local notes on/off | Use local knowledge base; status; search-model pull; Download/Update; Remove | Game notes |
| Reply style | style, thinking | Reply style; Thinking | Gone (stage 2) |
| Connection tuning | custom on/off, keep time | Custom timeouts; Timeouts; Keep models loaded; memory bar | Waiting and memory |

- Permissions and About become two new sections. Drawing order: Chat, Spoilers, Characters, Screenshots, Voice input, Permissions, Reset and developer, About.
- Not drawn, so decide: Accent intensity, the PC address rows, the memory bar, lowered notes.
- The drawing shows chips as Two/One/Off. Today it is only a one-or-two switch, so "Off" is new behaviour.

**5. Jumps**
- Search: `search-tab/bonsaiSettingsIndex.ts:74-77` (permission rows), `:41` and `:97` (the "bonsAI Permissions" line). `bonsaiSettingJump.ts:101` and `:135-141` treat permissions specially.
- Messages: `permissions/usePermissionJump.ts:37-47` sets tab "permissions". The row is chosen in `permissionDeepLink.ts` and focused through `permissionJumpRegistry.ts`.
- Callers:
  - `src/index.tsx:624, 751, 855, 948, 1015`
  - ask bar `MainTabUnifiedAskBar.tsx:883`
  - `ChatTranscriptHintRows.tsx:155`
  - `MainTabMicPermissionHintRow.tsx:151`
  - `MainTabScreenshotBrowser.tsx:232, 244`
  - `useDesktopNoteSaveModal.tsx:102`
  - `developerRowsLogging.tsx:138`
  - `VoiceInputSettingsSection.tsx:352`
  - `SettingsTabScreenshotNoticeRow`
- "Open the Ollama tab" (`index.tsx:629`) keeps working because ids stay.
- To change:
  - Go to "settings", then open the permissions section (`openSection`), then focus the row.
  - From Voice input or Screenshots you are already on Settings. The row only takes focus when the Permissions page first appears (`PermissionsTab.tsx:173`), so trigger it on request.
  - "Back to Settings" must return to the row you came from.
  - B after a message link does not go back today; only the Back button does. The drawing promises B.

**6. Old names on screen** (number of files; comments and tests left out)

| Old name | Files |
|---|---|
| Ollama (tab) | src 10: `tabTitles`, `bonsaiSettingsIndex`, `permissionDeepLink`, `presets`, `ChatTranscriptHintRows`, `developerTabFolds`, `KnowledgeBaseSection`, `useTryOrderPlaces`, `usePullModelTier2Confirm`, `pluginQuickStartInstructions`. Python 8: `local_ollama_setup_service`, `ollama_pull_failure_text`, `ollama_pull_failure_words`, `ollama_routing`, `ollama_server_restart`, `ollama_local_setup_rpc`, `core/constants`, `ask_topic_instructions` |
| Knowledge base (offline) | 1: `ollamaTabFolds`. Plain "knowledge base" is in many more messages, both sides |
| Use local knowledge base | 4: `ollamaTabFolds`, `KnowledgeBaseSection`, `developerTabFolds`, `bonsaiSettingsIndex` |
| Connection tuning | 1: `ollamaTabFolds` |
| Custom timeouts | 3: `OllamaTab`, `ollamaTabFolds`, `bonsaiSettingsIndex` |
| Keep models loaded | 4: those three and `SettingsTabOllamaKeepAliveSlider` |
| Story spoilers | 2: `settingsTabFolds`, `bonsaiSettingsIndex` |
| STT model | 2: `settingsTabFolds`, `VoiceInputSettingsSection` |
| AI voice & personality | 3: `settingsTabFolds`, `SettingsTabCharacterSection`, `bonsaiSettingsIndex` |
| Read game & screenshot context | src 7: `PermissionsTab`, `permissionDeepLink`, `bonsaiSettingsIndex`, `settingsTabFolds`, `ChatTranscriptHintRows`, `useScreenshotBrowser`, `MainTabUnifiedAskBar.types`. Python 2: `ask_game_logs`, `media_desktop_rpc` |
| Data | 1: `settingsTabFolds` |
| Reply language | 1: `shared/i18n/catalog.ts` (plus its translations) |

- Trap: `MainTabUnifiedAskBar.types.ts:68` matches the message text "Read game & screenshot context". Rename both together.
- Many messages also say "in Permissions" or "Permissions tab", on both sides. The plan gives no new wording for that.
- Already wrong today: "Media library access" (`permissionDeepLink.ts:50`) and "External and Steam navigation" (`catalog.ts:16`) name rows that do not exist.

AI instructions (under `py_modules/backend/`):
- Ollama tab: `core/constants.py:35`, used at `prompts/ask_topic_instructions.py:337`; also `:358`.
- Modes: `ask_topic_instructions.py:98, 108, 110, 339, 366`; `prompts/answer_depth_blocks.py:34`; `prompts/ollama_prompts.py:227`; `characters/ai_character_service.py:170`.
- I found no "Permissions tab" in the AI's instructions.

**7. Documents people read**
| File | Rough places |
|---|---|
| `docs/troubleshooting.md` | about 75 mentions |
| `docs/guide.md` | about 35 |
| `README.md` | about 9 |
| Quick start (`about/pluginQuickStartInstructions.tsx:47-89`) | about 8 |

Pictures showing old things:
- `permissions.png`, `permissions-2.png`, `knowledge-library.png` (guide).
- `ask-about-your-game.gif` (mode picking), `search.gif`, `first-run.gif` (README).
- `top-answer.png` and `attach-menu.png` show the SPEED mode button.
- All are in `assets/readme/`. I did not check the other clips frame by frame.

**8. Tests and walks**
- About 118 screen test files and 16 to 18 Python test files match the old names or lists. This is a text search, so it overcounts.
- Ten most important:
  - `plugin-shell`: `tabTitles.test`, `TabIndicatorBar.test`, `tabBarNav.test`
  - `search-tab`: `bonsaiSettingsIndex.test`, `bonsaiSettingJump.test`
  - `settings`: `settingsTabFolds.test`, `SettingsTab.foldedWalk.test`
  - `PermissionsTab.stops.test`, `AboutTab.walk.test`, `OllamaTab.foldedWalk.test`
- Saved walks (140 files): 31 contain a tab title such as "Ollama tab", 58 use shoulder buttons (position), 18 do both, and 29 contain old row names. I found none naming a tab by id.
- Scripts: `scripts/deck_nightly_set.json` uses id, title and order. `scripts/deck_overnight_run.test.mjs:1538` lists all six titles. Nothing in `scripts/deck/`.

**9. Wiring and size**
- New for Permissions: `capabilities`, `setCapabilities`, `permissionJumpReturnTab`, `onReturnFromPermissionJump`, `kidsLockActive`.
- New for About: `replyLanguage`, `onReplyLanguageChange`, `onReplyLanguageMenuOpened`, `effectiveLang`, `steamClientLanguageLabel`, `t`.
- The list of values that redraws Settings is written by hand (`useSettingsTabPayload.tsx`). Add the new ones there.
- Code lines: `src/index.tsx` 939 of 1158; `SettingsTab.tsx` 244 of 800; `useSettingsTabPayload.tsx` 90 of 800. No size problem.

**10. Splitting the work**
First, stage 2 lands. Then one small preparing change: add the two new section entries and two empty section files, and wire their values through `SettingsTab.tsx`, `settingsTabFolds.ts`, `useSettingsTabFocus.ts`, `useSettingsTabPayload.tsx` and `index.tsx`.

Then three builders at once:
- **A, Permissions and jumps:** `permissions/*`, the new permissions section file, `bonsaiSettingJump.ts`, `bonsaiSettingsIndex.ts` (including its new names).
- **B, About:** `about/*`, the new About section file.
- **C, names outside Settings:** `ollamaTabFolds.ts`, `OllamaTab.tsx`, the keep-alive slider, `knowledge-library/*`, the other message files, the Python files. C must take wording for "in Permissions" from A.

Last, one builder alone: tab bar files, saved-tab rule, `index.tsx`, the Chat section and Settings names, removing the two old pages, quick start, nightly set. Documents and pictures follow as stage 4.
