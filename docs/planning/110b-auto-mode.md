# 110b — Auto mode: the plan

**Status: EVERY DRAWN PICK IS IN, 2026-12-07 (§ 4). Planning only; nothing is built.** Auto is a
fourth choice beside Speed, Strategy and Expert. It picks the mode from each question's words, and when a game leaves
too little memory it answers with a small AI model instead of the warning. Version one is what you said yes to on
2026-12-05 (the front page, § 2, answer 3); every other idea is a "later" card on tab 4.

**Where to pick up.** Read §§ 1 and 4 and pick on board 9; the rest runs under "Run plan 110". Two tests to find out
come first (§ 5): three small models tried beside a game on the Deck, and the choosing rules checked against a
hand-marked list of questions on this PC.

**Files:** the briefs [assets/110b-lane-briefs.md](assets/110b-lane-briefs.md); the helper rules
[assets/110-helper-rules.md](assets/110-helper-rules.md); the code read [assets/110-code-look.md](assets/110-code-look.md)
§ 2; the front page [110](110-four-features-and-a-deck-check-wave.md). Decision D147; calls b1 to b11; rows
`P110B-`; evidence `plan110b-<ROW>.json`. **The roadmap entry:** ★★★★ `[ask]` `[ollama]` **Auto mode: bonsAI picks
the mode and the model for you** — "OPEN, filed 2026-11-24 by the maintainer; nothing built; needs a plan and
drawings first." Written by plan writer b (Opus 5.5) on `experimental` at tip `cb88ba1ea`, from the entry and its two
long notes, plan 108b's Deck readings (its § 10), the code look, and a fresh read of the code.

---

## 1. What you would notice when this is done

- **"Auto" is in the mode menu** (calls b1, b2). Pick it, and each question goes in the mode that suits it: a quick
  fact in Speed; a boss, a level, a puzzle or "I'm stuck" in Strategy; a crash, a log, a Proton question or "give me
  every step" in Expert. **No wait is added:** bonsAI decides from the words, without asking the AI, in well under a
  hundredth of a second.
- **One line under Show details** says what Auto picked and why: "Auto picked Strategy: this reads like a boss
  question." (call b3).
- **When a game leaves too little memory, Auto answers anyway, with a small model,** and says so in one line (call
  b4). Today, beside Deep Rock Galactic: Survivor, the warning stops the question: about 6,600 MB is free and the
  usual AI would leave about 730 MB. A small model needs about 2,000 MB, so about 4,600 MB stay free.
- **With Auto off, the warning offers "Switch to Auto"** (call b5). **If the small model is missing,** Auto offers it
  once: about 1.4 GB, one press (call b6).
- **When Auto picks Strategy, Strategy works fully:** its choice buttons and checklist show as if you had picked it.
- **What does not change:** a mode picked by hand always wins; new installs start on Speed; the AI on a PC is never
  swapped for the small model; how hard the AI thinks stays your setting.

| | Today | After, with the suggestions in § 4 |
|---|---|---|
| A question beside a light game, memory short | The warning; close the game, or "Ask anyway" (may freeze the Deck) | The small model answers; no press |
| The same, Auto off | The warning, one button | "Switch to Auto" turns Auto on and the small model answers |
| Turn Auto on, ring on the question box | — | Right, A, A |

## 2. What was already written down, and what has gone stale (checked against the code on 2026-12-05)

**Still true.** The entry's core: a fourth choice; down to a smaller model when memory is short; up to Strategy or
Expert for the right questions; offered from the warning. Its known catch holds: the Deck has one answering model, so
a small one must be downloaded first. The long note's "models and modes come apart": today the mode never picks the
model; version one takes the first step (when memory is short, Auto picks the model too).

**Stale or settled.**
- **"A fourth mode or a separate setting"** is settled in words by your answer 3; both shapes are drawn as call b1.
- **"Step up when the Speed model keeps getting things wrong"** cannot be built: the "Not really" presses go to a
  file nothing reads. Later card b7-1. **"The small model on battery":** nothing reads the battery. Card b7-7.
- **"Keep the AI longer beside a light game" and "warm it when a light game starts"** failed plan 108b's test (an
  idle AI took free memory from about 7,150 MB to 1,476 MB in 30 seconds), and you chose to let the AI go whenever a
  game starts (D145). Dropped.
- **"A build question goes to Strategy"** disagrees with Expert's own hint ("builds, numbers, every step"). The
  hand-marked list settles it: choosing between upgrades is Strategy; a full build with every number is Expert.

**Never written down; found in this read.**
- **Strategy's extras look at the mode in the menu, not the mode the answer ran in,** so under Auto its checklist
  would never show. The back end already reports each answer's own mode; the fix is small (lane AK).
- **Six suggestion chips switch your saved mode;** with Auto on, one tap would turn it off for good, silently. Call b10.
- **A slow first model falls back to the next one with no memory check.** Auto's swap must leave the small model
  alone in the list, or a slow answer could load the big model into too little memory.
- **The warning carries no marker;** the screen spots it by its first words, mostly on the saved chat. Call b5-C's
  shorter words would break that. A real marker, saved with the chat, is what "Switch to Auto" reads.
- **A fresh install lets only open-source-licensed models answer,** which keeps Llama 3.2 and Gemma 3 out. So the
  small model must be Apache-licensed; the three candidates in § 5 are.
- **Three files on the path are near their size limits** (§ 3, point 8). **A test switch already exists** that makes
  bonsAI treat memory as short with no game running, so most rig checks need no game.

## 3. How it works today

1. **The modes:** `src/features/ask/bar/askMode.ts:23-70` (names, colours), grey hints `askModeHints.ts:20-24`, the
   button `MainTabUnifiedAskBar.tsx:691-741`, the menu `MainTabAskModeMenuPopover.tsx:175-248` (no hint per row).
   Saved as `ask_mode`, default `speed` (`bonsaiSettingsSchema.ts:297`, `bonsaiSettingsNormalizers.ts:319-329`;
   back end `settings_service.py:163-172` with `Plugin.VALID_ASK_MODES`, `main.py:347`). Sent at
   `useBonsaiAskOrchestration.ts:1157`, `:1256`; read by `parse_ask_payload` (`ask_payload.py:114`, `:122`; the one
   list at `:36`), which turns anything unknown into `speed`.
2. **What the mode changes:** the prompt, the reply cap (`ollama_ask_budgets.py:25-29`: Speed 800, Expert 1,200,
   Strategy 1,600), the notes budget (`knowledge_base_service.py:533-546`), the opening line, spoiler scoring.
   `tests/test_ollama_ask_budgets.py:57-81` pins the three lists together. **Never the model:** `_text_safe_chain`
   drops the mode (`ollama_routing.py:237-239`); the try order is saved or built (`resolve_routing_order`, `:388-413`),
   then the licence rule (`ollama_ask_extras.py:98-110`; default `open_source_only`, `model_policy.py:31`; Llama and
   Gemma 3 are open-weight, `:153-160`).
3. **The answer reports its mode:** pending state (`background_request_state.py:91-123`, written `main.py:1821-1830`),
   kept in the finished state (`main.py:1581-1618`), read by the screen (`useBonsaiAskOrchestration.ts:760-762`).
   **But Strategy's extras test the menu's mode:** `useBonsaiAskOrchestration.ts:1176-1182` and `:1279-1281`,
   `MainTabChatTranscript.tsx:844-848`, `useStrategyChecklistSession.ts:92-101`; only the paint step (`:818`) reads
   the answer's. **Chips:** `presets.ts:220-226` and `sessionRagChipCandidates.ts:54-60` carry `preferAskMode`; a
   tap calls `setAskMode` (`src/index.tsx:878`).
4. **The low-memory warning,** `ollama_memory_guard.py`: free memory from `/proc/meminfo` (`:114-123`); need = larger
   of the loaded size seen and installed × 1.42 (`:74`, `:209-214`); short under 2,000 MB left (`:66`, `:215-216`);
   never for a PC, a loaded model, or an unreadable value (`:193-201`). First model only (`ollama_ask_service.py:330`);
   a timeout walks on unchecked. The refusal is text with no marker (`:271-273`; words `:219-231`). The screen matches
   its opening (`lowMemoryNotice.ts:22-27`), mostly on the saved turn (`MainTabChatTranscript.tsx:579-585`; a saved
   turn keeps only `outcome`, `chat_slot_service.py:432-434`), and draws "Ask anyway" at the foot
   (`ChatTranscriptHintRows.tsx:176-277`, placed `buildAnswerBubbleElement.tsx:490-495`, pressed via
   `MainTabChatTranscript.tsx:1698-1699` → `lowMemoryNotice.ts:61-76` → `main.py:1227`). One node, `answer-row-button`
   (`docs/focus-graph.md:505-521`). Test switch: file `ask_memory_limit_mb` (`ollama_memory_guard.py:76-77`, `:134-142`).
5. **What the Deck showed (plan 108b § 10):** beside Deep Rock Galactic: Survivor, 6,601 MB free, the starter needs
   5,872 MB, 729 MB would be left: warned. A game start lets the AI go within a second (about 4.2 GB back); while a
   game runs it is let go a minute after each answer, so most questions there start cold. No game: first word about
   9 s cold, 1 s warm.
6. **Downloads:** `pull_ollama_models` (`main.py:1216`, `ollama_local_setup_rpc.py:247-367`) needs "Ollama on this
   Deck" and Internet downloads (off under the Kids lock), one at a time; a pulled model goes to the bottom of a saved
   order (`ollama_routing.py:416`). The screen reads what is installed via `test_ollama_connection`
   (`useTryOrderPlaces.ts:236-247`).
7. **A slow model's fallback:** `run_ask_ollama` walks the list on a timeout (its header, `ollama_ask_service.py:36-44`).
8. **Size limits** (code lines; `scripts/growth_limits.json`, others 800): `main.py` 1,685 of 1,710;
   `game_ai_request.py` 792/800; `transparency_service.py` 793/800; `useBonsaiAskOrchestration.ts` 1,044/1,061;
   `MainTabChatTranscript.tsx` 1,042/1,104; `MainTabUnifiedAskBar.tsx` 842/1,131.

## 4. Calls

**Drawn on board 9, tabs 3 and 4.** As the front page says, no pick on a call means that part is not built.

- **b1. Where Auto lives.** `b1-today` · `b1-A` a fourth line, first in the menu; the button reads "Auto" · `b1-B` a
  Settings switch instead, the menu greyed while on · `b1-C` A plus a "What Auto may do" list with two switches.
  **Suggested: b1-A:** it sits where people already choose, and picking a mode by hand is how you take over; B and C
  add saved settings. **If left unanswered:** nothing you can see is built; the rules and the small-model half may
  land unused.
- **b2. Auto's colour and the button's words.** `b2-A` Steam's highlight blue, always "Auto" · `b2-B` soft violet ·
  `b2-C` "Auto" until it picks, then "Auto · Strategy" in that mode's colour. **Suggested: b2-A:** the button never
  changes by itself. **If left unanswered:** the button's piece waits and the session asks you once.
- **b3. How an answer says what Auto picked.** `b3-A` only in Show details · `b3-B` also a small mark in the
  question's row. **Suggested: b3-B.** **If left unanswered:** b3-A, the line your answer 3 asked for.
- **b4. Memory short, Auto on.** `b4-today` the warning · `b4-A` the small model answers, with "Answered with the small
  model. The game is using most of the memory." at the foot. **Suggested: b4-A.** **If left unanswered:** the small
  model still answers (answer 3) and Show details names it; the foot line is not built.
- **b5. Memory short, Auto off.** `b5-today` · `b5-A` "Switch to Auto" beside "Ask anyway", the ring on it · `b5-B`
  stacked · `b5-C` stacked, with shorter words. **Suggested: b5-C:** two buttons need the room, and Auto covers the
  advice it drops. **If left unanswered:** one button, as today; the marker it would read is added anyway.
- **b6. The small model is missing.** `b6-A` a box on picking Auto or "Switch to Auto": "Auto needs a small model
  (1.4 GB). Download it now?"; "Not now" keeps Auto on, with today's warning until the model is there · `b6-B` no box;
  a line with Download under the mode menu. **Suggested: b6-A:** one plain question when it matters; B adds a stop to
  the menu. **If left unanswered:** no offer; download it from the Ollama tab like any model.
- **b7. Seven ideas for later,** each "Build now", "Later" or "Never". **Suggested: all Later;** four need something
  that does not exist yet. A "Build now" becomes its own plan after this session. **If left unanswered:** Later.

- **b11 (new, 2026-12-06; drawn on tab 7). A short follow-up typed after an answer** ("And its second phase?" after
  a boss answer). `b11-A` each question is read by itself, so this one goes to Speed (what the rules do as written) ·
  `b11-B` a short follow-up that leans on the last answer stays in that answer's mode, with the reason "This carries
  on the last answer." **Suggested: b11-B.** It reuses the follow-up check the notes search already has
  (`looks_like_followup`, `kb_followup_memory.py:211`); lane AA gains one rule and one argument (the last answer's
  mode), and lane AJ hands that mode in. **If left unanswered:** b11-A. **Picked: b11-B;** what that changes in the
  build is in § 5, "The follow-up rule".

**Picked on 2026-12-06** (the front page, § 2a, has the full table; tabs 3 and 4 first, then tab 7):

- **b1-A.** A fourth line in the mode menu, first in the list.
- **b2-B** (tab 7). The button is soft violet and always reads "Auto". It never names the last pick.
- **b3-A** (tab 7). What Auto picked is named only in Show details. The small mark in the question's row is not
  built.
- **b4-A** (tab 8, 2026-12-07). One quiet line at the foot of an answer the small model wrote: "Answered with the
  small model. The game is using most of the memory." Lane AF2 builds it.
- **b5: the room bar** (`b5-room`, tab 8, 2026-12-07; the suggestion was the memory bar). The road there: "Not
  this" on today's warning and on tab 7's X1, and on X2 the note "All of this is too complex. I think we can use the
  memory bar, but we need to simplify it more. A sentence or two first, visualizations at the bottom of the
  response. Maybe show an overflow on the bar". What is built: two sentences ("The AI does not fit beside this game,
  but Auto's smaller AI does. Asking anyway may freeze the Deck."); then one outlined bar that is the room beside the
  game, with the AI's bar breaking out of its end in red, and one line ("Too big by 1.3 GB: needs 5.9, room for
  4.6."); then "Switch to Auto" and "Ask anyway" side by side. Lane AD builds the words and the buttons, lane MC
  the bar (110c). What the pick changes underneath is in § 5, "The warning as picked".
- **b6-A.** A box offers the download.
- **b7:** all Later but idea 4, which is Never. Idea 5's words, when it is built, are "a more thorough answer", not
  "a better answer" (the maintainer's note).
- **b11-B** (tab 7). A short follow-up carries on in the last answer's mode.

**Calls in words** (no screen shows these):

- **b8. May Auto also choose how hard the AI thinks?** I recommend **no** in version one: thinking adds a wait, and
  the setting stays yours. **If left unanswered:** no.
- **b9. A question with a picture.** I recommend **unchanged:** Auto picks the mode from the words, but a picture
  question is never answered by the small model and never offered "Switch to Auto"; if memory is short, today's
  warning shows. Two candidates cannot read pictures, and a picture question froze the Deck in November.
  **If left unanswered:** unchanged.
- **b10. A suggestion chip that switches the mode, while Auto is on.** (a) Auto stays on and reads the chip's words
  like any question (the hand-marked list holds those chips). (b) As today: the chip switches mode and Auto is off.
  I recommend **(a).** **If left unanswered:** (a), because (b) turns Auto off without telling you.

## 5. The build, in order

| Lane | What you get | Who builds it | Waits on | Check |
|---|---|---|---|---|
| 0 | The two tests to find out | The Deck driver (Sonnet medium); the auditor writes 20 held-back questions | The rig; AA for the rules half | P110B-S0 rows |
| S1 | "Auto" kept as your saved mode, both sides; new installs stay on Speed | Sonnet high (shared lane; this plan's share is in the briefs) | Pick b1 | Tests only |
| AA | The choosing rules: a question in, a mode and a reason out; 40 hand-marked questions; a short follow-up carries on (b11-B) | Sonnet high | Nothing | P110B-S0-RULES |
| AB | Memory short: the small model answers; the warning gains a real marker | Sonnet high | Nothing to start; the Deck test confirms the model | P110B-SMALL-01 |
| AJ | Auto joins the path: the mode at the start, the swap at the memory check, the pick reported and saved; the chat's last mode kept for the follow-up rule | **Opus high** | AA, AB, S1 | P110B-PICK-01, -STOP-01, -FOLLOW-01 |
| AK | The screen follows each answer's own mode; chips keep Auto | Sonnet high | AJ | P110B-STRATEGY-01 |
| AC | Auto in the mode menu and on the button | Opus medium | S1, b1 and b2 (both in: A, B), the menu's sizes | P110B-MENU-01 |
| AD | The warning's two sentences, and "Switch to Auto" beside "Ask anyway" | Opus medium | AJ, b5 (in: the room bar), the foot's sizes | P110B-SMALL-02 |
| AE | The box that offers the download | Sonnet high (Opus medium if b6-B) | AB, AC, b6 | P110B-SMALL-03 |
| AF1 | "Auto · Strategy" in Show details, with its line | Sonnet high | AJ, b3 (in: A) | P110B-PICK-01 |
| AF2 | The quiet line at the foot of a small-model answer (b4-A). The mark in the question's row is not built (b3-A) | Opus medium | AF1, b4 (in: A), the foot's sizes | P110B-SMALL-01 |
| K | The paperwork | The bookkeeper (Sonnet medium) | Each landing and Deck block | — |

**Changes to the front page:** AK is new; AF is split; AB starts at once with the leading candidate's name as one
constant the Deck test confirms; AE also waits on AC. **Order:** step 0's Deck half, AA and AB at go; the rules half
when AA hands back; AJ when AA, AB and S1 have landed; then AK and AF1; the screen lanes when pick, measurement and
the piece below are in. **Landing order:** AA, AB, S1, AJ, AK, AF1, AC, AD, AE, AF2.

**The warning as picked (`b5-room`, 2026-12-07).** What the pick changes underneath, beyond the look:

- **Whether "Switch to Auto" is offered is decided once, in the back end, and the words follow it.** It is offered
  when the question was not sent as Auto, has no picture, and the smaller AI would fit (or only needs downloading,
  which the box of b6-A then offers). Otherwise the warning has one button and its first sentence stops at "beside
  this game." So the words can never promise a button that is not there. Lane AJ decides it; lane AD draws it.
- **The warning's numbers are saved with the chat,** not only shown live, so the bar still draws after the panel
  is closed and reopened: four whole numbers and one yes-or-no, checked on the way in. Lane AJ.
- **Today's long words go.** New warnings carry the two sentences; the numbers live in the bar. A chat saved before
  keeps its old words and its one button, and is still found by its old opening words.
- **The bar needs nothing from the memory bar's own work.** Its two numbers (what the AI needs, and the room: free
  memory less the 2 GB kept back) are the warning's own. So lane MC waits on AJ and AD only (110c, § 5).
- **Three states no drawing shows,** with what is built if nothing else is said. (1) Even the smaller AI would not
  fit: one button and the shorter sentence. (2) No game is running: "in the free memory" in place of "beside this
  game" where the code can tell, and the line under a small-model answer keeps its first sentence only. (3) Almost
  nothing is free: the bar's outline is a short stub and all of the AI's bar is red.
- **Two names for one thing, built as drawn:** the warning says "Auto's smaller AI"; the line under the answer says
  "the small model".

**The follow-up rule (b11-B, picked 2026-12-06).** A short question that leans on the answer before it ("And its
second phase?") stays in the mode of that chat's last question, with the reason "This carries on the last answer."

- **Where it sits in the rules:** last but one, just before "otherwise Speed". A thank-you still goes to Speed, a
  crash word still goes to Expert, and a boss word still goes to Strategy, whatever came before; only a question that
  would otherwise have fallen to Speed by default is carried on. "Short and leaning" is the check the notes search
  already has (`looks_like_followup`, `kb_followup_memory.py:211`: at most 8 words with "it", "its", "that", "him",
  "her" or "them", or an opening like "what about" or "and the").
- **Where the last mode comes from:** lane AJ keeps one word per chat in memory (the mode the chat's last question
  ran in, picked by Auto or by hand) and hands it to the rules. Nothing of the question is kept. A chat reopened
  after the plugin restarts has none, and its first follow-up is read by itself.
- **Why it matters more than it looks** (found in the code on 2026-12-06): the notes search remembers what a chat
  was about only for Strategy and Expert questions (`game_ai_request.py:568-573`). Read by itself, "And its second
  phase?" would go to Speed and lose that memory, so the answer would not know which boss "its" means. Carried on,
  it keeps it.
- **The known soft spot:** "What is that red bar?" after a Strategy answer is short and leans on "that", so it is
  carried on and gets a longer answer than it needs. The second opinion's question S2 is asked about exactly these.
- **Its test lines** join step 0's (below), and its Deck check is P110B-FOLLOW-01.

**Step 0's lines, written before anything is measured.**

- **The small models.** Candidates, all Apache 2.0, 3.7 GB together: qwen3:1.7b (1.4 GB download), qwen3.5:0.8b
  (1.3 GB; reads pictures), qwen2.5:1.5b (1.0 GB). Each is tried beside Deep Rock Galactic: Survivor, in a new chat,
  with twelve fixed questions (four per mode). It passes when (1) free memory stays at 2,000 MB or more through its
  answers; (2) at least 9 of 12 answers are judged usable, by a written rule, blind to the model; (3) its first word
  comes within 15 seconds from cold. Recorded: the fall in free memory as it loads against download size × 1.42 (if
  bigger, AB uses the measured number), the warm first word, words per second, whether Strategy's format held. The
  best passing one (most usable, then fastest cold start, then smallest) stays; the others are removed. **If none
  passes,** the small-model half stops and you are asked.
- **The choosing rules** (this PC, no AI, seconds): agree with the hand marks on at least 51 of 60 questions (85
  percent) and on at least 16 of the 20 the builder never saw; send no question marked crash, log or Proton to Speed.
  **And the carry-on list** (b11-B): nine hand-marked pairs of a last mode and a question, in lane AA's brief; all
  nine must agree. The auditor adds four pairs the builder never saw; at least three must agree, and no thank-you
  may be carried on.
- **Sizes for the screen builders:** the mode menu and the room above it; the warning's bubble with its foot.

## 6. The checks

**Step 0:** P110B-S0-MODEL-A, -B, -C (one per candidate), P110B-S0-RULES, P110B-M-MENU, P110B-M-FOOT.

**By the rig, on the Deck.** A new test chat per block. "Memory short" with no game means the test switch set to the
free memory minus 4,000 MB (the usual model fails it, the small one passes), removed at the block's end.

- **P110B-MENU-01.** Ring on the question box: Right, A, A on Auto (first line, b1-A). Pass: the button reads "Auto"
  with the ring on it, and still does after closing and reopening the panel.
- **P110B-PICK-01.** No game, Auto on; a quick fact, a boss question, a crash question. Pass: Show details reads
  "Auto · Speed", "Auto · Strategy", "Auto · Expert" with reasons; each pick's log line says under 5 ms and holds no
  word of the question.
- **P110B-SMALL-01.** Deep Rock Galactic: Survivor running, Auto on, small model installed; one question. Pass: no
  warning; the foot line (b4-A); Show details names the small model; free memory, read each second, never under
  2,000 MB; first word within 15 seconds. The one check with a real game.
- **P110B-SMALL-02.** Memory short, Speed by hand; a question gives the warning as picked on tab 8 (its two
  sentences, "Switch to Auto" beside "Ask anyway", and the room bar once lane MC has landed); Up from the
  question box and the presses the drawing plays, then A. Pass: the button reads "Auto"; the same question is
  answered by the small model; no second warning.
- **P110B-SMALL-03.** Memory short; the small model removed over SSH. Pick Auto: the box. "Not now": still "Auto", and
  a question gets today's warning. Pick Auto, "Download". Pass: the model is listed again and then answers.
- **P110B-HAND-WINS-01.** Memory short, Strategy by hand: today's warning, no small model, no Auto line. Switch
  removed: a quick question is answered in Strategy, no Auto line.
- **P110B-STRATEGY-01.** No game, Auto on, a boss question naming the game. Pass: Strategy picked; its choice buttons
  show; one press answers in Strategy ("this carries on a Strategy answer"); a checklist, if any, is drawn.
- **P110B-FOLLOW-01** (b11-B; in the same block as P110B-STRATEGY-01). No game, Auto on, a new test chat: a boss
  question naming the game, then typed "And its second phase?", then "thanks, that helped!". Pass: Show details on
  the second answer reads "Auto · Strategy" with "This carries on the last answer."; on the third, "Auto · Speed".
- **P110B-STOP-01.** Memory short, Auto on; Stop two seconds after the first word. Pass: no new word within a second;
  the turn is marked stopped; the next question asks normally.
- **P110B-PC-01** (in the front page's "AI on this PC" group). Auto on, switch at 64,000: this PC's model answers, no
  warning, no small model.
- **QA-FREE-PLAY-01 and QA-LOOK-01 on Main** with the menu open, the two-button warning and the box: every stop in
  view, none twice, a picture of each looked at on the Deck's screen.

**Closed on tests only** (the auditor reads each): new installs start on Speed; b8 and b9 as answered.

**Only you can do:** **P110B-HAND-01**, an evening of play with Auto on (did a pick feel wrong, did a warning show,
how did the small model read); **P110B-TOUCH-01**, tap the Auto line and "Switch to Auto"; the outside screen's half
of each look check.

## 7. What could go wrong, and what stops the work

- **The small model's answers are thinner.** Beside a game you get a weaker answer instead of none; Show details and
  the foot line say so (b4-A); step 0's usable-answers line keeps a poor model out. It may also lose Strategy's choice
  buttons; step 0 records that per model.
- **A slow small model must never fall back to the big one.** The swap leaves it alone in the list; a test proves it,
  and the second opinion is asked before that piece lands.
- **The rules read English words;** a question in another language goes to Speed. **Wrong picks are mild:** a shorter
  or longer answer; the 85 percent line means about one question in seven.
- **Crowded files.** Four pieces from three features add to the main back-end file, which has room for about 25
  lines; two others have under 10. Each lane writes its code in new small files.
- **The memory factor was measured on the usual model;** step 0 measures each small one, and the measured number wins.
- **What stops the work:** no candidate passes step 0 (the small-model half stops; mode picking may ship alone, with
  your say); the rules miss their line after one more round (the second opinion, then your call); any piece fails
  its Deck check twice (the second opinion, with the measurement).

## 8. Not in this plan

- **The seven later cards,** unless one is marked "Build now"; then it gets its own plan. Also a model order per mode,
  the battery, the PC's AI as a fallback, Auto for "Sum up this chat", a reading beside the heavier game, and
  retiring or hiding any setting.
- **Auto as the default for new installs.** Not asked now. The bar, all measured: (1) the rules agree with the hand
  marks on at least 90 percent of these 60 plus 40 fresh questions from someone who has not seen the rules; (2) on 24
  fixed questions asked in Auto and in the hand-marked mode, with no game and beside the light game, a judge who does
  not know which is which finds Auto's answer as good or better on at least 20; (3) in 20 scripted questions beside
  the light game, with the small model installed, the warning shows 0 times and free memory never drops under
  2,000 MB; (4) a week of your own play with Auto on, and your word.

## 9. For the one running the session

- **First acts.** Re-find the briefs' lines at the tip, above all § 3 points 3 and 8. Read board 9's picks from
  the page (tabs 3, 4, 7 and 8; a later tab wins over an earlier one on the same call). In Deck block 0 also read the free disk (3.7 GB needed), the installed models, and whether a
  model order is saved (yes or no). Lane S1's whole brief is now the S1 section of this plan's briefs (searching the
  web was shelved on 2026-12-06; the lanes WD, WE and WF named below are not in this run).
- **Reviewers.** The security reviewer reads AB, AJ and AE before they land (five questions, end of the briefs). The
  licence reviewer reads AE once the model is chosen: is its licence what the catalog says, and does offering it by
  name fit the open-source rule. Second opinion **S2** after the rules' measurement ("the 60 marks, the picks and the
  misses: good enough to ship, and which misses would a player notice? And the follow-up rule: is it in the right
  place in the order, and which carried-on questions would get a longer answer than they need?") and **S3** before AJ lands ("does Stop
  still end everything at once; can the swap leave a bigger model in the try list; does anything past the start still
  see 'auto'?"). The auditor: A1 every lane, A2 step 0's blind judging, A3 the closed-on-tests rows.
- **The bookkeeper is handed:** this plan's share of D147 (b1 to b7 and b11 as picked, b8 to b10 as answered); the rows of
  § 6 into `docs/testing-plan-110.md` (P110B-HAND-01 and -TOUCH-01 also on the "checks only you can do" page); the
  entry to Verify once AJ, AC and AD land, naming the rows, then Done; the b7 cards kept in its long notes; one
  troubleshooting line; a changelog line.
- **Busy files.** `main.py` (AJ, then WD, MA, NA; the front page's list misses AJ); `game_ai_request.py` (AJ two
  lines at most, the rest is WD's); `transparency_service.py` (AF1 three lines at most; WF too);
  `useBonsaiAskOrchestration.ts` (AK); the answer bubble (AD, AF2, WF, one at a time); `MainTabUnifiedAskBar.tsx` (AC).
- **The models.** Downloaded over SSH with the Deck's own Ollama (answer 2 allows three); the two losers removed in the
  same block; the winner listed in the end block. **At the end,** the code-work summary and the plain guide.
