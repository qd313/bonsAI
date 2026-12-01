# Plan 109: one paragraph per fix lane, with the code facts

Looked up on 2026-12-01 at tip `35337a716` by seven read-only helpers. **Every fact here is a starting point, not a
promise:** re-find each file, function and line before you rely on it (`git -C <copy> grep`), and if the thing
described is no longer true, stop and report (helper rule 1). Paths are from the repo root. The rules every helper
reads are in [109-helper-rules.md](109-helper-rules.md). The plan is
[109-bugs-and-verify-toward-zero-fourth-sweep.md](../109-bugs-and-verify-toward-zero-fourth-sweep.md).

Each paragraph gives: what a person gets, the files the lane owns, the cause as far as the code shows it, the
smallest fix seen, the tests to extend, the sentence that says what a pass looks like on the Deck, and who reads it
before it lands.

---

## Wave 1: start at go (no Deck measurement and no pick needed)

### D1. Two documents no longer say a whisper program goes in the plugin's `bin` folder
- **Model:** Sonnet medium. **Owns:** `bin/README.md`, `docs/troubleshooting.md` (the voice install steps, near
  line 217).
- **Facts:** `bin/README.md` lines 3-8 tell people to place a prebuilt `whisper-cli` there and say the plugin checks
  `PATH`. Not true since plan 107: only the engine in the settings folder's `voice_bin` is used
  (`py_modules/backend/voice/voice_whisper_runtime.py` lines 31-33 and 122-131). `troubleshooting.md` still says
  "place `bin/whisper-cli` in the plugin manually".
- **Fix:** say the folder is empty on purpose and the engine is built on the Deck by Settings, Voice input, Install
  voice engine. Keep `bin/README.md` existing: the zip check and `tests/test_verify_decky_plugin_zip.py` line 36
  expect it.
- **Pass:** a search for "bin/whisper-cli" finds no instruction to place one. Nothing on screen changes; no Deck check.

### X1. The unused X-sign style is gone
- **Model:** Sonnet medium. **Owns:** `src/features/downloads/jobLook.ts`.
- **Facts:** lines 123-136 (the comment "The X key's own glyph beside the word" and the `.bonsai-job-key` rule) are
  used nowhere; `xStopsNothing.test.tsx` lines 116 and 124 assert the class is absent (keep those).
- **Pass:** tests green; the download card and bar look the same (covered by the look check in block D).

### PY1. Pyro no longer ends an answer by plugging the bonsAI repository (the maintainer's pick, 2026-12-01)
- **Model:** Sonnet medium. **Owns:** `py_modules/backend/characters/ai_character_service.py`,
  `tests/test_ai_character_service.py`.
- **Facts:** `_pyro_talent_manager_body` (lines 337-357) says, at lines 343-344: "You moonlight as an open-source
  advocate: playfully nudge the player toward testing or contributing to the bonsAI repository—clever, never
  deceptive." That is the cause. Plan 107 lane S1 already moved the suggestion line to the chip only
  (`py_modules/backend/ask/ollama_ask_extras.py` lines 140-149; do not touch).
- **Fix:** remove that sentence. The chip keeps its five lines.
- **Pass:** ten Pyro answers on this PC's copy of the Deck's AI (take the lock, rule 5), differently worded: none
  mentions the repository, GitHub or contributing. Then two on the Deck in block D.

### AF1. With "Open sections as you walk" on, a held row always gets its put-back
- **Model:** Sonnet high (it is in the scroll code). **Owns:** `src/features/folded-tabs/autoFold.ts`,
  `src/shared/dpad/useTabBodyFocusScroll.ts` (only `holdTabBodyStop`, near lines 396-416),
  `src/features/folded-tabs/autoFold.test.ts`.
- **Facts:** `foldOnLanding` (line 142) stores `held = {version, putBack}`; `applyHeldFoldStop` (lines 152-157) sets
  `held = null` and then calls `putBack` only if the version still matches. If anything else changed the folds in
  between, `putBack` is never called, `body.held` stays set (it is cleared only by `putBack`), and `placeFor`
  (line 292) then never calls `motion.turned`: that tab draws no page slides until the next held landing.
- **Fix:** let `holdTabBodyStop` also hand back a release that only clears `body.held`; call it when the version
  differs and when a second landing overwrites `held`.
- **Test that fails first:** a landing that changes the folds, then one more fold change before the redraw, then a
  page-turning focus: `motion.turned` must be called.
- **Pass on the Deck:** rows P108A-GLIDE-04 and P108A-GLIDE-01 still pass (held landings do not slide; pages end
  where they did). **Lands before lane DR** (same file).

### CH1. The chats menu and the chat counter are right after a chat is added or removed behind the plugin's back
- **Model:** Sonnet high (saved chats). **Owns:** `src/features/chats/title/chatTitleStore.ts`,
  `useChatTitlePublisher.ts`, `ChatTitleView.tsx`, `src/features/chats/menu/ChatsMenu.tsx` (find it),
  `src/features/chats/slots/useChatSlots.ts`, and their tests.
- **Facts:** the count is the length of the screen's own copy of the list (`useChatTitlePublisher.ts` line 76),
  re-read only on mount and after the screen's own create, rename, delete or answer (`useChatSlots.ts`
  `refreshSummaries` 236-241). The back end reads disk fresh on every call. Nothing refreshes when the menu opens.
- **Fix, part 1 (no pick needed):** re-read the list when the chats menu opens (a `refresh` action published with
  the others). This also lets the rig list a placed chat without a reload.
- **Fix, part 2 (only if board 8 tab 3's chat-count card A is picked):** the count and the place number skip a chat
  with no question in it (`turn_count === 0`).
- **To check and report, not fix unasked:** the drawing helper read that with a game running, + names the new chat
  after the game, so it is counted at once and never swept (`createSlot` 461-471, `sweepIfNeverUsed` 260-269).
- **Pass on the Deck:** a chat placed by script shows in the menu the next time the menu opens, with no reload; after
  a placed chat is removed, the counter is right the next time the menu opens.

### SC1. Two small safety gaps in Cancel while a download is connecting
- **Model:** Sonnet high, **security read before landing**. **Owns:**
  `py_modules/backend/core/open_unless_cancelled.py`, `py_modules/backend/knowledge/rag_corpus_download_service.py`,
  `tests/test_rag_corpus_cancel_during_stalled_download.py`, `tests/test_rag_corpus_cancel_during_lookup.py`,
  `tests/test_voice_model_download_stalled.py`.
- **Gap 1:** `open_unless_cancelled` (lines 34-75) leaves one daemon thread waiting per Cancel, with no cap. Add a
  count of threads still waiting; past four, refuse the new open with a plain error ("Still closing earlier
  connections. Try again in a minute."). Four is this plan's number; the security reviewer may change it.
- **Gap 2:** `_fetch_json_url` (113-116) and `fetch_remote_manifest` (119-140) get no "give up" check, so a cancelled
  lookup can make one more certificate retry. Add an optional keyword-only `give_up` and pass
  `cancel_event.is_set` from line 486. `tests/test_rag_update_deadline.py` line 34 reads the signature and
  `tests/test_rag_corpus_cancel_during_stalled_download.py` line 93 stubs it with `lambda **_k`: keep both working.
- **Pass:** the stalled-server tests. On the Deck: lane TA1's blocked-route check, if it can be made.

### KG1. Two small knowledge-search gaps: the answer test's count, and the meaning search switching itself off
- **Model:** Sonnet high. **Owns:** `scripts/kb/eval_kb_answers.py`, `tests/test_eval_kb_answers.py`,
  `py_modules/backend/knowledge/ollama_embed_service.py`,
  `py_modules/backend/ollama/local_ollama_setup_service.py` (only `list_installed_ollama_tags`), their tests.
- **Gap 2 of the entry:** the answer test hands the notes block with its header line to `borrowed_words`
  (lines 1314-1317), so header words count as borrowed. Strip the header and `Domain:` line first (`_NOTES_BLOCK_RE`,
  line 838).
- **Gap 3 of the entry (likely cause, read not seen):** `nomic_embed_available` (lines 123-146) caches its answer
  for 30 seconds (`_AVAILABILITY_TTL_SECONDS`, line 91); `list_installed_ollama_tags` returns an empty list on any
  error, so one timeout while Ollama is busy reads as "not installed" and switches the meaning search off for 30
  seconds. Do not cache an answer that came from an error.
- **Pass:** tests only (measurement tooling and a back-end guard; nothing on screen).

### KH1. Headline first steps aside whenever the honest "no notes" opening is asked for
- **Model:** Sonnet high (knowledge lane, measured). **Owns:** `py_modules/backend/prompts/ollama_prompts.py`,
  `tests/test_ollama_prompts_held_back_opening.py`, `tests/test_ollama_prompts_honest_unknown.py`.
- **Facts:** `_headline_steps_aside` (lines 395-406) steps aside only when the notes are left out and a thing was
  named; on marked turns that keep their notes the headline still weakens the honest opening (used at line 763).
- **Fix:** step aside on every turn the plugin marks as "the notes do not cover this".
- **Measure (this PC's AI, the lock):** `python scripts/kb/eval_kb_answers.py --samples 3`, two seeds: the honest
  opening's rate must not fall and "facts kept" must not fall by more than one answer. If it misses, land it
  switched off and say so.

### KN1. Everyday words added to about thirteen notes so the search finds them (the maintainer's yes, 2026-12-01)
- **Model:** Sonnet high (`kb-lane`), with a second reader for every edited note. **Owns:**
  `data/kb/notes/left-4-dead-2-versus.json`, `data/kb/notes/left-4-dead-2.json`, the Fallout 4 and other notes files
  the ten "No close match" questions point at, and their `.sources.json` twins if they are kept in step.
- **Left 4 Dead 2, three rows:** `V2-S-L4D2-29` ("counter boomer smoker combo": the note "Answering combined special
  attacks in versus" comes sixth; people say "counter"); `V2-P103-L4D2-13` ("the bottle with the rag": the Molotov
  note never says it); `V2-P103-L4D2-16` ("pipebomb" as one word never matches "Pipe bomb").
- **"No close match" over a right note, about ten:** "mech suit" (Power armor and fusion cores), the hard-hat
  zombie, "the flyers" (Mactera), "a bank raid" (Heists), "gunner or scout" (Classes), and the rest of lane KC's
  list (`workshop:` report of plan 107 lane KC; the line gate names them).
- **Rules:** add words a player would type, inside a true sentence; change no fact; never copy a wiki's sentence
  (write from the fact, lessons § 4). Two rows are **not** fixed here, by the maintainer's word: `V2-PARA-S03` and
  `V2-BLINDT-19` move to the Accepted list (the bookkeeper does it).
- **Measure (the lock):** `python scripts/kb/eval_kb_embed_models.py --arms-only --force-rebuild --no-write-report`,
  then `python scripts/measure_kb_thin_match.py --line-gate out.json --compare earlier.json`. **Bar:** the named
  questions get their note in the first three; no question that had its right note loses it; "No close match" over
  a right note falls and shows over no new right note.
- **Pass on the Deck:** block K, with this session's library build installed for the check and the published one
  put back after.

### NM1. The two parts of the chat that take the ring get a name the rig can read
- **Model:** Sonnet medium. **Owns:** `src/features/answer/bubble/buildAnswerSections.tsx`, the second stop's file
  once block A1 names it, `scripts/deck_nightly_set.json` and its test.
- **Facts:** the night list knows two unnamed boxes (`deck_nightly_set.json` lines 33-44): a tall one that moves with
  the chat's scroll (almost certainly an answer section: `buildAnswerSections.tsx` lines 104-113 has no
  `aria-label`) and a 29-point one at about x86 y109 (not known from code; block A1 reads it).
- **Fix:** an `aria-label` such as "Answer, part 2". **Never put the answer's own words in the label** (spoilers).
  Then remove the two known boxes from the night list.
- **Pass:** the Main tab's sweep names every stop.

### TA1. A test script that slows or blocks the Deck's own network to the download sites, and undoes itself
- **Model:** Sonnet high, **security read before first use**. Starts after second opinion S1 has said how.
  **Owns:** one new script under `scripts/deck/` and its test. No product file.
- **Why:** the knowledge library is 5.9 MB and installs in 1.5 seconds, so "cancel part way", "two jobs at once" and
  "cancel while connecting" were never caught. The maintainer allowed this on 2026-12-01: the Deck only, at most two
  minutes at a time, undone automatically.
- **Must:** name the sites it touches; undo itself on a timer that runs on the Deck even if the session dies; refuse
  to run if a rule of its own is already in place; print what it did and what it undid; never touch anything but
  the named sites. It needs the Deck's admin rights that a deploy already uses; if those are not there, stop and
  report (never type a password).

---

## Wave 2: each after its Deck measurement (block A)

### FA. The stopped answer's three gaps, the hidden "Show details" copy, and Left from Copy on a warning
- **Model:** **Opus high**; **Fable max reads the measurement and the fix before it lands** (the maintainer's pick).
  This route is on the list for the third time.
- **Owns:** `src/shared/dpad/liveTurnFocusGraph.ts`, `src/features/answer/bubble/buildAnswerCornerSlots.tsx`,
  `buildAnswerBubbleElement.tsx`, `src/features/answer/details/detailsSlotStore.ts`, `DetailsSlot.tsx`,
  `src/features/answer/transcript/ChatTranscriptHintRows.tsx`, and the tests named below.
- **Gap 1 (seen on the Deck):** Up from the chips skips a stopped answer with nothing under it:
  `focusBottomOfNewestReply` (338-356) falls through to `focusReplyUtilityRow`, which ends on Retry. Stop on the
  answer's last part when nothing is drawn under it.
- **Gap 2:** Down from Copy is left to Steam: `focusDownFromAnswerCorner` (405-413) returns false with nothing
  below, and the corner gets no `onMoveDownPastAnswer`.
- **Gap 3:** with no chips row the press could reach the hidden dock copy: the only code route is the forced take in
  `takeDetailsSlotLineFocus` (lines 105-109). Needs the measurement.
- **The hidden copy holds the ring:** the hand-over in `DetailsSlot.tsx` (279-288) runs only when the line shows or
  hides, so a ring that lands on a copy already hidden is never moved. A focused stop must be visible (the free-play
  rule).
- **Left from Copy on a warning** goes to the words, not back to "Ask anyway": Copy's `onMoveLeft` is hard-wired to
  the last answer part (`buildAnswerCornerSlots.tsx` 99-130). Try `takeAnswerFootButton` first when it shows.
  Entering a warning from Retry takes two Downs: cause unknown, measure.
- **Tests:** `MainTabChatTranscript.stoppedAnswerDown.test.tsx`, `presetRowFocusNav.upFromChips.test.tsx`,
  `liveTurnFocusGraph.test.ts`, `DetailsSlot.deck.test.tsx`, `MainTabChatTranscript.answerFootButton.test.tsx`; a
  bounded walk with Steam's scroll modelled, no stop twice.
- **Pass on the Deck:** from a stopped answer with nothing under it, Up from the chips lands on the answer; Down
  from Copy reaches the chips or the box in one press; the ring is never on a stop that is not drawn; Left from Copy
  on a warning lands on "Ask anyway".

### DR. The Developer tab stops drifting 7 to 8 points after some page turns
- **Model:** **Opus high**; **Fable max reads the measurement and the fix before it lands**. **Only built if the
  measurement proves a cause with a safe change.** Otherwise the entry stays open with the numbers.
- **Owns:** `src/shared/dpad/tabBodyScrollPlan.ts`, `src/shared/dpad/useTabBodyFocusScroll.ts` (after AF1 landed),
  `tabBodyScrollPlan.test.ts`.
- **Facts:** the plan's band is the pane's scroll padding plus 2 (`EDGE_SLACK_PX`, line 60), so 2 points inside
  Steam's. `stopBox` (112-132) keeps a box capped at 22 points above and 110 below; if Steam's own box is the whole
  row and a Developer row is taller, Steam sees the row outside its band and glides it in. A second candidate is the
  "excess" branch (112-116 of the plan file). Why only turns 5 and 8 is not known.
- **Risk:** wrong numbers bring back a page move on nearly every press (plans 87 and 89), and the page slide's
  passed rows rest on this file. **After any change:** P108A-GLIDE-01, -02 and -05 run again.
- **Pass on the Deck:** eighteen Downs with every section open, read 1.8 seconds after each press: the page's place
  does not move by more than 1 point on its own.

### QB. The question box: the bumpers switch tabs, and Down takes one press
- **Model:** Opus medium. **Owns:** `src/features/ask/useMainTabAskBarFocus.ts` (find it),
  `MainTabUnifiedAskBar.tsx`, `src/shared/dpad/lostFocusHop.ts`, their tests.
- **Bumpers:** the box's handlers (lines 247-284) define the four directions and nothing for the bumpers;
  `shoulderSwitchFromPress` (`src/shared/dpad/shoulderSwitch.ts`) is what `FoldAllButton.tsx` line 112 and
  `JobBar.tsx` line 107 use. Whether a Decky text field passes the press on is the measurement.
- **Down twice:** cause unknown. Candidates: the Ask button's nav node not yet filled; `plainHop` declining when the
  page lacks focus (about one in three with a game up); the in-flight branch. The measurement is what the hop logs
  on the failing press.
- **Pass on the Deck:** with the ring on the box and Steam's keyboard closed, RB and LB switch tabs; thirty Downs
  from the box, with and without a game, each land on Ask in one press.

### PB. The AI models box: the ring comes back to the name field, and the ringed row is fully in view
- **Model:** Opus medium. **Owns:** `src/features/models/pull-box/PullModelsCustomTagEntry.tsx`,
  `PullModelsFiltersStrip.tsx`, `PullModelsModal.tsx`, `pullModelsListClearance.ts`,
  `src/styles/.../gamepadAndPullModels.ts` (find it), their tests.
- **Back to the field:** while the typed-name row is open, the strip's landing for that stop is the close x on
  purpose (`PullModelsCustomTagEntry.tsx` line 113; header lines 13-15), so any Up or Down back lands on the x. Bind
  the landing to the field's own input (as `OllamaWhereAiRunsSection` does with `addressInputRef`). **Measure
  first:** does the ring landing on the field open Steam's keyboard by itself? If it does, land on Pull instead and
  say so.
- **67 percent:** the legend is a plain sibling after the list, not drawn over it; the list is the scroller; there is
  a top margin for the header (32 px) and none for the bottom. Who hides a third of the row is the measurement.
- **Pass on the Deck:** Up then Down (and Down then Up) from the field ends on the field; every model row that holds
  the ring is fully visible, for every row to the end of the list.

### PC1. With the AI on a PC, Down stops on every control
- **Model:** Opus medium. **Owns:** `src/features/ai-connection/OllamaWhereAiRunsSection.tsx`,
  `OllamaTab.modelsInFirstSection.test.tsx` (line 283 pins today's skip: change it on purpose),
  `OllamaWhereAiRunsSection.findLanWalk.test.tsx`.
- **Facts:** `handleMoveDownFromAutostartToggle` (413-416) goes straight to Test connection, then to AI models; Up
  already visits the Save row and the address box (376, 396). Found PCs' "Use" and "Save" (856-906) are plain
  buttons with no refs.
- **Fix:** Down visits every stop Up visits, in the order on screen, and the found PCs' buttons.
- **Pass on the Deck (block P, the AI on this PC):** a walk Down from "Run AI on this Deck" to the AI models button
  names every control once; the walk Up names the same stops in reverse.

### KF1. A bare follow-up after "I have no notes on X" is not handed loose notes
- **Model:** Opus medium, **after second opinion S5 has chosen the design**. **Owns:**
  `py_modules/backend/ask/game_ai_request.py` (lines 568-579 and 757-772), `kb_followup_memory.py`,
  `kb_notes_turn_flags.py`, the chat recorder's subject save, their tests.
- **Facts:** after a held-back turn the remembered subject is blank, and a bare follow-up names nothing, so notes
  attach unmarked. A fix needs a "held back" mark kept per chat (it touches what is saved with a chat).
- **Honest forecast:** maybe. If the measurement misses, it lands switched off or not at all.

---

## Wave 3: built only on a pick from board 8

The picks are read from the live page by the first bookkeeper sweep and filed under D146. A tab with no pick starts
no lane. Each lane re-reads the picked card's words on the page and builds exactly those.

**Picked on 2026-12-01 (read at 16:54):** tab 1 Today, tab 2 A, tab 3 B for the notes line and A for the chat count,
tab 4 B, tab 5 A, tab 6 B, tab 7 Today, tab 8 Today for (a) and A for (b), (c) and (d). **So the lanes that run are
G2 (the fade), G4 (only the read notes, then "Show all notes"), G5 in its A form, G6 in its B form, G8-b, G8-c,
G8-d, and the second half of CH1.** G1, G3 and G7 do not run; the bookkeeper closes or rewords their entries.

| Lane | Board tab | If picked | Model | Owns | Notes |
|---|---|---|---|---|---|
| G1 | 1, the gap under the chips | A or B: the gap becomes 5 or 8 | Sonnet medium | `src/shared/constants.ts` (`DOCK_ROW_GAP_PX`), `src/styles/sections/section-4.ts`, `section-4.test.ts` | "Today" picked: no lane; the bookkeeper corrects the stale test row (it asks 8; the design is 2) |
| G2 | 2, game chips on Search | A: a fade at the right edge. B: chips wrap | Sonnet medium | `src/features/search-tab/searchTabStyles.ts`, `SearchGameRow.tsx`; for "Today": `scripts/probe_deck_ui_look.py` (skip chips inside a sideways scroller), its test, `scripts/deck_nightly_set.json` | Shares the night list file with NM1: one after the other |
| G3 | 3, the notes line | A: "· 2 of 3 used" | Sonnet medium | `src/features/knowledge-library/buildKbNotesBlockElement.tsx`, `MainTabChatTranscript.kbNotesBlock.test.tsx` | The chat-count card is lane CH1, part 2 |
| G4 | 4, the notes sheet | A or B | Sonnet high | `src/features/user-notes/UserNotesSheet.tsx`, `NotesReadLine.tsx`, `userNotesStore.ts`, their tests | The sheet must still let a person switch off or remove any note |
| G5 | 5, the follow-up choice on a covered ending | A: shown after the cover opens. B: not offered | A: Opus medium (new stops come and go). B: Sonnet high (back end: drop the branches when the ending cover applies) | A: `MainTabChatTranscript.tsx` (962-1060, 1315, 1559). B: `py_modules/backend/ask/game_ai_request.py` (1101-1121) | Shares `game_ai_request.py` with G6 and KF1: one at a time |
| G6 | 6, a made-up final boss | A: the honest sentence above the cover. B: no cover when the AI says it has no notes | Opus medium (spoiler rule, and it must hold while the answer streams) | `py_modules/backend/spoilers/ending_question_cover.py`, `game_ai_request.py` (943-948), `ollama_ask_service.py` (259-261, 408), `tests/test_ending_question_cover.py` | A spoiler fix is not believed until the Deck shows a cover |
| G7 | 7, "Ask anyway" beside a heavy game | A, B or C | Sonnet high | the warning's words and the wait's limit (grep "Ask anyway", "did not finish within") | Checked in block Z, last of all |
| G8 | 8, first-time setup | a: both sizes. b: jump to Main after OK. c: two lines for the speech and voice steps. d: the trimmed box | a, c, d: Sonnet medium (d with a security read: it is a download box). b: Opus medium (the ring after a tab jump) | a: `src/features/downloads/downloadSizes.ts` and about six tests that pin the words. b: `src/features/first-run/FirstRunWhereAiRunsModal.tsx`, `useBonsaiPluginShell.ts`. c: `py_modules/backend/ollama/starter_set_extras.py` (119-136), `src/features/ai-connection/localSetupStageLine.ts`. d: the starter box's words | Checked in block W (the wipe) |

---

## Landing order where lanes share a file

- **AF1, then DR** (`useTabBodyFocusScroll.ts`).
- **CH1** holds both halves of the chat counter (`useChatTitlePublisher.ts`).
- **FA before G7 and before NM1's second half,** if either lands in FA's files (`ChatTranscriptHintRows.tsx`, the
  answer bubble files).
- **G5-B, then G6, then KF1** (`game_ai_request.py`), each cut from the tip after the one before has landed.
- **NM1, then G2** (`scripts/deck_nightly_set.json`).
- **KH1 and KN1 and KF1** each take the PC's AI lock for their measurement: one at a time.
- Back end before screen changes; one landing at a time through the queue; the full checks once per landing.
