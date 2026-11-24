# 108b — Dynamic keep-alive and smart unload: the plan

**Status: BUILT 2026-11-23 (round 1 of plan 108's session); the report is § 10. Owed: the maintainer's evening feel
(P108B-HAND-01).** The plan as written on 2026-11-19 follows. The roadmap entry asks for
a test before anything is built. Reading the code showed that most of the idea has been built since, in three
pieces, without that test. This plan says what is left, starts with the test, and keeps the build small.

**Where to pick up.** Read §§ 1 to 5. Answer calls b1, b3, b4 and b7 in § 4 (b2 waits for the test's numbers; b5 and
b6 wait for a drawing). Then say "Run plan 108b" in a new chat on the PC. The first act is one block of readings on
the Deck (§ 5, step 0). It needs no new code.

**Files for this plan:** the briefs, [assets/108b-lane-briefs.md](assets/108b-lane-briefs.md); the shared helper
rules, [assets/108-helper-rules.md](assets/108-helper-rules.md). Evidence files: `plan108b-<ROW>.json` in the
workshop's test-evidence folder. Its sister plans are 108a to 108g. Its calls are filed under decision D145 as b1 to
b7. Its rows start `P108B-`.

**The roadmap entry:** ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — "OPEN, research spike. Hold models
loaded, or unload when a game takes focus on the Deck APU? The spike decides go or no-go; no production unload
before it. Pairs with 'What bonsAI costs a running game'."

Written by a planning chat (Fable 5.2) on `experimental` at tip `28306e896`, from the roadmap entry and its long
notes (no older plan or study exists for this item), the locked calls of plans 89 and 104, a read of the code as it
is today, and four reading commands on the Deck (2026-11-19).

---

## 1. What you would notice when this is done

- **You ask a question with no game running, then start a game.** Today the AI can stay in the Deck's memory for as
  long as the "Keep models loaded" slider says: five minutes as shipped, up to four hours. The game then starts
  with about 5.9 GB less memory than it could have. After this plan the Deck's own AI lets go as the game starts.
- **You press "Ask anyway" beside a heavy game.** Today the AI stays for a minute after the answer. After this plan
  it leaves when the answer ends.
- **The Ollama tab says what happens.** Today the slider can say 15 minutes while bonsAI quietly uses one minute
  because a game is running. Only the log says so. After this plan the row says it in plain words.
- **Perhaps, if the test says it is worth it:** beside a light game that leaves plenty of memory, the AI stays ready
  for longer than a minute, so a second question starts fast instead of loading the AI again.
- **Nothing changes when the AI runs on a PC.** bonsAI never unloads a model on someone's PC, and the game rule
  never applies there.

## 2. What was already written down, and what has gone stale (checked against the code on 2026-11-19)

No plan and no study exists for this entry. The older writing is the entry itself, its three-line note as filed
([long notes](../roadmap-details.md#ask--reply-items-with-short-entries-as-filed)), its sister entry, and the notes
of work that was built around it.

**Still true**

- Nobody has timed a cold start (the AI must first be loaded from disk) against a warm one (it is already in
  memory) for the Deck's everyday model with a game running. Two numbers exist and neither answers it. A small test
  model started 2.3 seconds sooner warm than cold (7.7 against 10.1 seconds, no game, 2026-09-23). The very first
  question after a fresh install waited 95 to 120 seconds.
- Nothing in bonsAI notices a game starting. It learns that a game is running only at the moment you ask.
- The pairing with "What bonsAI costs a running game" holds: same Deck, same games, same memory numbers.

**Stale**

- **"No production unload before the spike."** Overtaken by your own call on 2026-10-11 (plan 89, call 8 of
  [D128](../audit/maintainer-decisions-locked.md#d128--locked-2026-10-11-raised-2026-10-11--plan-89-the-bug-list-and-the-verify-list-as-close-to-empty-as-they-can-get-the-fifteen-calls)):
  with a game running and the AI on this Deck, bonsAI asks for one minute instead of the slider's time. It passed on
  the Deck the same night: the AI left memory about 65 seconds after the answer (row P89-KEEPALIVE-GAME, closed).
- **"Hold models loaded, or unload?"** is no longer one question with one answer. A slider has held the AI since
  April: thirteen stops, from "let go at once" to four hours. The one-minute rule shortens it. Since 2026-11-15 a
  warning stands in front of a load into too little memory
  ([D141](../audit/maintainer-decisions-locked.md#d141--locked-2026-11-14-raised-2026-11-14--plan-104-the-knowledge-base-wave-seven-the-thirty-one-calls),
  calls 9 and 21). Stop keeps the AI loaded since 2026-09-26, and since 2026-11-19 a Stop before the first word
  cancels the load.
- **"The memory safety check stays unbuilt"** (a note of 2026-09-26): it was built on 2026-11-15, as above.
- **"Research spike" as the whole entry.** The test is still owed, but it is now one step of a small build, not a
  gate in front of everything.

**Never written down** (found by reading the code)

1. A question asked before a game starts leaves the AI loaded for the slider's full time. The one-minute rule cannot
   help, because it only looks when a question is asked.
2. The rule is one minute for every game, light or heavy. A light game could spare the memory for longer; a heavy
   one is squeezed for that minute.
3. Nothing on screen says the rule exists.
4. The warm-up at start-up (a Developer switch) and the warm-up after an install send no hold time at all. Ollama's
   own five minutes applies to them, whatever the slider says.
5. The slider is labelled "Keep models loaded" on screen. Notes and test rows call it "Unload delay". They are the
   same control.

## 3. How it works today

- **Who decides how long the AI stays.** bonsAI does, on every request. Each request to Ollama says "keep this model
  for so long", and Ollama obeys the last request it got. The value is the slider on the Ollama tab: five minutes
  unless you moved it. This Deck's slider is at five minutes today (read from its log).
- **The Deck's own AI with a game running:** one minute, unless the slider is already shorter. "A game is running"
  means the panel named a game at the moment you asked.
- **The AI on a PC:** the slider's value, always. The Deck's game does not matter there. bonsAI never unloads a
  PC's model, not even on Stop.
- **Before the Deck's AI loads:** bonsAI reads free memory. If loading would leave under 2,000 MB it warns and
  offers "Ask anyway".
- **Stop:** ends the answer and keeps the AI loaded. A Stop before the first word cancels the load.
- **The memory numbers already measured on this Deck** (2026-11-15): 11,962 MB free with nothing running; 5,649 MB
  with the AI and its small search helper loaded, so the AI itself takes about 5.9 GB; 8,682 MB with Deep Rock
  Galactic: Survivor running; 4,885 MB with God of War running, plus 2,172 MB already pushed out to the Deck's
  overflow space (swap). A light game and the AI together leave 2.4 to 2.8
  GB. God of War and the AI together do not fit.
- **Read on the Deck today:** Ollama 0.40.16; nothing loaded; 11,800 MB free; the file that starts the Deck's
  Ollama sets no hold time of its own.

## 4. Calls for you before anything is built

Filed under D145. "Warn, with Ask anyway" (D141 calls 9 and 21) stands as it is. **One call touches a locked one:**
b2 would change the one-minute rule (D128 call 8) if you pick (b) or (c). Its choice (a) keeps that call as locked.

**b1. When a game starts and the Deck's own AI is still in memory, let it go?**
(a) Yes, always, with no new setting. (b) Yes, with a new switch on the Ollama tab. (c) No, leave it.
**Recommended: (a).** A game needs the memory more than you need a warm AI at that moment, and the one-minute rule
would let it go soon after your next answer anyway. A switch costs about 18 files and a drawing, for something few
people would turn off. If an answer is being written when the game starts, it finishes first. *Unanswered: nothing
is built for this.*

**b2. How long the AI stays after an answer while a game runs.** Today: one minute, for every game.
(a) Keep one minute. (b) By room: the slider's own time when the game leaves plenty of memory, one minute when it
does not. (c) Let go the moment the panel closes.
**Recommended: decide after step 0.** (b) only if the test meets both lines in § 5; otherwise (a). (c) would make
nearly every second question a cold start. *Unanswered: (a), nothing changes.*

**b3. After "Ask anyway", let the AI go when the answer ends?** (a) Yes. (b) No, keep the minute.
**Recommended: (a).** You were just told memory is short. Holding the AI for another minute is the risky part.
*Unanswered: (b).*

**b4. Which models are let go when a game starts?** (a) Everything loaded in the Deck's own Ollama. (b) Only the
models bonsAI itself has used since it started.
**Recommended: (a).** bonsAI set that Ollama up, and the point is the game's memory. (b) matters only if you run
another program against the Deck's Ollama; if you do, say so and it is (b). Nothing on a PC, in either case.
*Unanswered: (a).*

**b5. What the Ollama tab says about all this. Needs a drawing first** (mock-up board 7, tab "108b"). Drawn: today's
line; a plain line that names the game rule; the slider's own value showing the rule while a game runs.

**b6. A "free the AI's memory now" button. Needs a drawing first** (same tab). **My lean: not now.** With b1 built
the Deck does it by itself at the moment it matters, and the slider's first stop already means "never hold". A new
button on that tab is real D-pad work.

**b7. One risky reading in step 0: starting God of War on top of a loaded AI.** (a) Skip it; the sum is enough.
11.9 GB free, less 5.9 for the AI, leaves 6.0; God of War took 7.1 and still swapped. (b) Run it last, with the AI
unloaded the moment free memory falls under 1,500 MB.
**Recommended: (a).** A frozen Deck needs your hands to restart. *Unanswered: (a).*

## 5. The build, in order

**Step 0, the test to find out.** One Deck block, about an hour, no new code. Its runbook is section S0 of the
briefs. Six readings:

1. The wait for the first word, warm against cold, with no game.
2. The same beside a light game (Deep Rock Galactic: Survivor, in a mission).
3. What the light game loses while the AI sits loaded but idle: frames a second, free memory, swap.
4. Starting the light game on top of a loaded AI, against starting it clean.
5. Whether Steam's "a game started" notice reaches bonsAI's side with the panel closed.
6. If time allows: whether a loaded AI survives two minutes of sleep.

**The lines, set before anything is measured**

- **Holding longer beside a light game (call b2, choice b) is a go only if both hold.** One: beside the game, a cold
  start costs at least 20 seconds more than a warm one. Two: the idle AI costs the game nothing we can see, meaning
  the game stays within 2 frames a second of its rate without the AI, at least 3,000 MB stays free, and the
  overflow space (swap) in use grows by less than 200 MB over five minutes. **No-go** if the cold start costs under
  10 seconds more. Between 10 and 20 it is your call, with the numbers in front of you.
- **Letting go at game start (call b1) needs only reading 5.** The notice must arrive within 5 seconds of the
  launch, with the panel closed, three launches out of three. If it does not arrive, lane A stops and comes back to
  you with the second route (bonsAI's background part looks for a running game by itself), which costs more.
- Readings 3 and 4 also feed the sister entry's open question, whether to say plainly what a question costs.

| Step | What a person gets | Stars | Who builds it | Waits on | Check |
|---|---|---|---|---|---|
| S0 | The numbers above | none | Deck driver (Sonnet medium); the session reads the results | nothing | P108B-S0 rows |
| M | The drawing for calls b5 and b6 | ★ | Mock-up helper (Opus, medium or high) | nothing | your pick on the page |
| A | A starting game gets the AI's memory back | ★★ | Sonnet high | S0 reading 5; b1; b4 | P108B-GAME-START-01, -02, -PC |
| A2 | After "Ask anyway" the AI leaves when the answer ends | ★ | Sonnet high | A landed; b3 | P108B-ASK-ANYWAY-01 |
| P | The two warm-ups obey the slider | ★ | Sonnet medium | nothing | P108B-WARMUP-01 |
| D | The Ollama tab says what happens | ★ for words; ★★★ with a button | Sonnet medium for words. Opus extra-high, after a Deck measurement, for a button | M picked; b5; b6 | P108B-TAB-LINE-01 |
| B1 | Beside a light game the AI stays ready longer | ★★★ | Sonnet high | both lines met; b2 is (b); A2 landed | P108B-ROOM-HOLD-01 |
| B2 | A held AI lets go if memory runs low | ★★★ | Sonnet high | B1 and A landed | P108B-LOW-MEMORY-01 |
| S1 | The Deck checks of what landed | none | Deck driver (Sonnet medium) | lanes landed | § 6 |

**The order.** S0, M and P start together, at once. A follows reading 5. A2 follows A, because they share one new
file. D follows your pick on the drawing. B1 and B2 are built only if the test meets both lines and you choose
(b) for call b2; they go one after the other, never together. If the test says no-go, the plan ends after A, A2, P
and D, and the entry closes with the one-minute rule as its answer.

## 6. The checks

**The rig can run these** (on the Deck, with a memory read over SSH beside each):

- **P108B-S0-COLD-WARM, -IDLE-HOLD, -GAME-START, -NOTICE, -SLEEP.** Step 0's readings. A pass means "measured as
  written", not a product result.
- **P108B-GAME-START-01.** Ask with no game (slider at 15 minutes for the check, put back after). Close the panel.
  Start Deep Rock Galactic: Survivor. Must see: nothing loaded within 15 seconds of the launch, free memory up by
  about the AI's size, and one log line saying why.
- **P108B-GAME-START-02.** Start the game while a long answer is still being written. Must see: the whole answer in
  the chat, never cut short, and the AI gone within 15 seconds of its last word.
- **P108B-GAME-START-PC.** The AI on the PC, with a model loaded there. Start a game on the Deck. Must see: the PC's
  model still loaded, and a log line saying nothing was done.
- **P108B-ASK-ANYWAY-01.** A light game, with the warning forced by the test switch as P104-MEMORY-02 did. Press Ask
  anyway. Must see: the AI gone within 15 seconds of the answer's end. Never run beside a heavy game.
- **P108B-WARMUP-01.** Developer warm-up on, slider at 15 minutes, the plugin restarted with **no game running**.
  Must see: the warmed model due to leave about 15 minutes out, not 5.
- **P108B-TAB-LINE-01.** The Ollama tab shows the picked words, on both screens, with the look check (QA-LOOK-01)
  for that tab. If a button was picked: a D-pad row for its stop, there and back.
- **P108B-ROOM-HOLD-01, P108B-LOW-MEMORY-01.** Only if B1 and B2 are built. The AI still loaded three minutes after
  an answer beside the light game; and gone within 20 seconds once the watcher's line is raised by its test switch.

**Only you can do this one** (for the "checks only you can do" page):

- **P108B-HAND-01, an evening's feel.** Ask with no game, start a heavy game, play five minutes, ask again in the
  game. Is the wait for that answer acceptable? Did the game start as smoothly as it does with bonsAI unused?

No Main-tab change is planned, so the free-play sweep is not owed. The look check is owed for the Ollama tab only.

## 7. What could go wrong, and what stops the work

- **An answer cut short.** Letting go while the AI is still writing would end the answer. Lane A waits until no
  question is pending and the AI's worker has gone quiet, then acts. A test proves both directions.
- **A cold start you did not expect.** After b1, a question asked just after a game starts loads the AI again. That
  is the trade this plan makes, on purpose; step 0 puts a number on it.
- **The notice does not arrive, or arrives for things that are not games.** Reading 5 settles the first. For the
  second, the worst case is one needless cold start.
- **Someone else's Ollama.** Nothing in this plan sends an unload to a PC. Lane A talks to the Deck's own address
  only and takes no address from the screen, so it cannot be pointed elsewhere.
- **A frozen Deck during the test.** The AI is unloaded before every game launch except reading 4, which uses the
  light game only. God of War is never run beside a loaded AI unless you choose (b) for call b7.
- **Numbers that mean nothing.** A repeated question is answered from memory and measures nothing. Step 0 times the
  load with a direct request to Ollama, and every panel question in it is worded differently.
- **The other chat.** Plan 107 (bugs and owed checks) is likely to take two neighbours: the Verify entry on a
  question beside a heavy game, and the one-star bug on the "Ask anyway" button. This plan fixes neither. Lane A2
  works next door to them and is re-checked against whatever plan 107 lands.
- **What stops the work:** reading 5 failing (lane A returns to you); either line of the test failing (no B1, no
  B2); a Deck freeze in step 0 (the block ends, the readings so far are kept).

## 8. Not in this plan

- Any unload of a model on a PC, by a button or by a rule.
- A new setting for how long to hold with a game. The slider stays the one control.
- Loading the AI ahead of a question for everyone. The Developer warm-up stays a Developer switch.
- What an answer costs a game while it is being written, and saying so on screen. That is the sister entry.
- The freeze beside a heavy game and the "Ask anyway" button's look. Those are plan 107's.
- Picking a smaller model for you when memory is short.
- Sleep: reading 6 only finds out what happens. Acting on it would be a new entry.

## 9. For the one running the session

- **First acts at go.** Re-check every section of the briefs against the tip (line numbers are from `28306e896`).
  Run `git status` and list `docs/planning/` for other chats' plans; read plan 107's lane list for the two
  neighbours named in § 7. Read the usage counters before each batch of helpers. Before the Deck block, read the
  Deck's status for another driver and ask for the window.
- **Your model.** Three stars: Opus at extra-high plans, reads the Deck's numbers and lands. You write no code.
- **Helpers.** Eight to ten runs in all: the driver twice (S0, S1), the mock-up helper, lanes A, A2, P and D, and
  B1 and B2 only on a go. At most three at once; A, A2, B1 and B2 share files and run one after another.
- **Reviewers.** None is required by the rules: no new disk read, permission, download or microphone, and no new
  dependency. Ask the security reviewer one question on lane A all the same (briefs, last section). Ask the second
  opinion before landing lane D if it carries a button, as before any D-pad landing.
- **The bookkeeper is handed:** D145's b calls with your answers, word for word; the roadmap entry reworded as
  PARTIAL now, moved to Verify with its rows when lanes land; the rows of § 6 opened in the testing files; step
  0's numbers added to the sister entry's long notes. Details: briefs, section K.
- **Stars.** The roadmap's three stars still fit: four small lanes and one conditional pair that carries the risk.
- **At the end,** the two write-ups the maintainer asked for: the code-work summary (files changed, what surprised
  you, what would have made it easier), and a plain "how it was built" guide to this plan in the code.

---

## 10. Round 1 report (2026-11-23): what was built, what the Deck showed, and how it was done

Run in one session (Opus 5.5) as round 1 of plan 108's new rhythm: decide, then go, then build and test, then
before-and-after pictures, then close. Nothing pushed.

### What a person notices now

- **Starting a game frees the AI's memory.** On the Deck the AI let go under a second after Deep Rock Galactic:
  Survivor started, and free memory rose by about 4.2 GB while the game loaded. An answer still being written
  finishes first: started mid-answer, the answer arrived whole and the AI let go about two seconds after its last word.
- **"Ask anyway" no longer keeps the AI a minute.** It lets go as that answer ends (0.04 s after it on the Deck).
- **The Ollama tab says what happens, and shows the memory.** The "Keep models loaded" help line now reads: "How long
  the AI stays in memory after an answer. Longer means the next answer starts sooner. While a game runs, the Deck's
  own AI is let go about a minute after each answer, and at once when a game starts." Under the slider, with the AI
  on this Deck, a thin bar reads "AI in memory: X.X GB" or "Nothing loaded"; A on it frees the memory ("Freed about
  X.X GB"), or, while an answer is being written, says "The AI is answering. It will be let go when it finishes."
  Searching "free memory" finds it. The maintainer picked this look on board 7 in two rounds (card B, then card 2C).
- **The start-up warm-up follows the slider** instead of Ollama's own five minutes, and sends nothing at "0".
- **Nothing changes with the AI on a PC.**

### The calls, as answered (filed under D145)

b1 (a), b3 (a), b4 (a), b7 (a): "yes to the four". b2: settled by the test's own line, no-go (below), so the
one-minute rule stays and steps B1 and B2 were not built. b5: the plainer line. b6: yes, a button, drawn twice; the
maintainer liked 2B and 2C and chose 2C, the memory bar.

### What the test to find out showed (step 0, on the Deck, 2026-11-23)

- Steam tells the plugin a game started, with the panel closed, about one second after Play (three launches of
  three). Evidence `plan108b-P108B-S0-NOTICE.json`.
- With no game, the first words came after about 9 seconds cold and about 1 second warm. Beside the light game the
  panel's own warning stopped the cold question (6,601 MB free, 729 MB would be left), so no warm number exists there.
- An idle AI beside the light game took free memory from about 7,150 MB to 1,476 MB within 30 seconds; the stop line
  unloaded it. The line for holding longer was at least 3,000 MB. So: no-go for holding the AI longer beside a game.
- Starting the game on top of a loaded AI took free memory down to about 2,200 MB and pushed 955 MB into swap; a clean
  start never went below about 7,600 MB.
- A loaded AI survived two minutes of sleep with its timer unchanged.
- Evidence: `plan108b-P108B-S0-COLD-WARM.json`, `-IDLE-HOLD.json`, `-GAME-START.json`, `-SLEEP.json`, and the tab
  measurements `plan108b-P108B-M-TAB.json` (outside screen) and `-M-TAB-own.json` (the Deck's own screen).

### The Deck checks (block S1, build `51de12f4befa`)

| Row | Result |
|---|---|
| P108B-GAME-START-01 | PASS: let go under 1 s after the launch; free memory up 4,190 MB |
| P108B-GAME-START-02 | PASS: the answer whole; let go 2.3 s after its last word |
| P108B-ASK-ANYWAY-01 | PASS: let go 0.04 s after the answer's end; no warning once the test file was removed |
| P108B-TAB-LINE-01 | PASS: every stop fully visible on the Deck's own screen, there and back; the three presses as drawn; the mid-answer press as written |
| QA-LOOK-01 (Ollama tab) | PASS: no finding |
| P108B-WARMUP-01 | UNCLEAR: the boot warm-up only warms models of 3 billion parameters or fewer, and the Deck's only model reports 4.6 billion, so it never ran. Closed on the lane's tests, on the maintainer's word ("Yes, close it", 2026-11-23); the size limit is a one-star Bugs entry of its own. |
| P108B-GAME-START-PC | NOT RUN, the session's call: the unload's address is a constant, proven by tests and the security read |
| P108B-HAND-01 | Owed: the maintainer's evening feel |

One small bug found by the checks and fixed the same night: the log line after a let-go showed the same free-memory
number before and after, because it read before the memory came back. It now reads again for up to five seconds in a
follow-up task, so the bar's press still answers at once.

### Code-work summary (for whoever works here next)

**Files.** New: `py_modules/backend/ollama/ollama_game_unload.py` (the one place that lets the Deck's AI go: a game
starting, "Ask anyway", the bar's press), `src/features/ai-connection/gameSessionWatch.ts` (Steam's game notices,
alive while the panel is closed), `OllamaMemoryBar.tsx` and `useOllamaMemoryBar.ts` (the bar). Changed: `main.py`
(two methods and one cancel in `_unload`), `src/index.tsx` (start and stop the watch), `ollama_memory_guard.py` (the
"asked anyway" mark), `game_ai_request.py` (one call in a `finally`), `ollama_preload_service.py` (the warm-up's
hold), `ollamaTabFolds.ts` (the help lines), `OllamaTab.tsx` and `useOllamaTabFocus.ts` (the bar's stop), the
folded-tab walk harness, and the tab's end room (120 to 172 points).

**What surprised us.**
- Steam's game notice works with the panel closed only because the watch is started inside `definePlugin`, outside
  any screen; nothing of bonsAI's ran there before.
- "Open all" and the help strip are pinned to the bottom of the plugin's box; on the Deck, Steam moves the whole box,
  which a driver read as scrolling. The second opinion settled it from the measurement (everything moved up the same
  72 points while the list was already at its end).
- The longer help text would have let the strip cover the tab's last row: the end room was 130 points against the
  139 needed. The bar's lane raised it to 172 for this tab only.
- The boot warm-up's size limit means it does nothing with today's starter model.
- Ollama accepts an unload at once but the memory comes back a moment later, which made the first log line wrong.
- Board 7's first drawings hid the new controls under "Open all" in Steam's real font; the stand-in font had hidden
  the problem. The maintainer's screenshots caught it.

**What would have made it easier.**
- A note in the focus guide that the folded tabs' strip and "Open all" are pinned, with the box-moves-not-the-list
  reading, so a driver does not report it the other way.
- A local copy of Steam's font for the boards, so a drawing can be checked in the real font before publishing.
- A runbook note that the first LB or RB after an answer only places the ring, and that Connection tuning folds
  itself shut each time the tab is left.

### How it was built (plain words)

When a game starts, Steam sends a small notice. A piece of bonsAI that now stays alive while the panel is closed
hears it and tells bonsAI's back end. The back end waits until no answer is being written and the AI's worker has
gone quiet, then asks the Deck's own AI to let go of everything it has loaded. It only ever talks to the Deck's own
AI, never to a PC, and it keeps at most one waiting job. The same waiting job is used after "Ask anyway" and when you
press the memory bar. The bar asks the back end every few seconds how much memory the AI holds and shows it; pressing
A asks it to let go now, or as soon as the answer being written ends.
