# 110c — The memory bar shows what is using the memory: the plan

**Status: EVERY DRAWN PICK IS IN, 2026-12-07 (§ 4). Planning only; nothing is built.** Part of
[plan 110](110-four-features-and-a-deck-check-wave.md). The calls drawn on mock-up board 9, tab 5, are listed in § 4
and are picked on the board; this page does not ask them again in words.

**Files for this plan:** the builders' briefs [assets/110c-lane-briefs.md](assets/110c-lane-briefs.md); the rules
every helper reads [assets/110-helper-rules.md](assets/110-helper-rules.md); what the code looked like
[assets/110-code-look.md](assets/110-code-look.md) § 3. Decision number D147 is shared with 110a, b, d and e; this
plan's calls are c1 to c7, its rows start `P110C-`, its evidence files are `plan110c-<ROW>.json`.

**The roadmap entry:** ★★★ `[ollama]` `[ui]` **The memory bar shows what is using the memory** — "OPEN, filed
2026-11-24 by the maintainer; nothing built."

Written by a plan writer (Opus 5.5) on `experimental` at tip `cb88ba1ea`, from the roadmap entry and its long note,
plan 108b, the code look, and a fresh read of the code.

---

## 1. What you would notice when this is done

- On the Ollama tab, under "Keep models loaded", the memory bar shows who is using the Deck's memory, in four
  colours: bonsAI's AI, the game, Steam and the Deck, and what is free. A head line says how much is in use out of
  the Deck's total. The look is your pick (c1).
- With no game running, it shows three parts.
- With "Read game & screenshot context" off, or under Steam's Kids lock, bonsAI does not look at the game at all:
  the game's share is counted in with the rest (your pick, c2).
- When the AI would not fit, one line can say what helps: close the game, or pick a smaller model (c3). bonsAI
  cannot take memory from a running game, and nothing on the bar suggests it can.
- Pressing A on the bar still frees the AI's memory, with today's words.
- It reads as often as today's bar: when the panel opens, every 10 seconds while it is open, every 3 seconds while
  a let-go waits for an answer to end. Nothing is read while the panel is closed. The game's share is read at most
  once every 9 seconds.
- Nothing leaves the Deck. Inside bonsAI, only numbers travel to the screen: never a program's name or how it was
  started.

No new press, no new setting, no new permission.

## 2. What was already written down, and what has gone stale (checked against the code on 2026-12-05)

**Still true**

- The roadmap entry and its long note: four parts (bonsAI's AI, the game, Steam and the Deck, free), sketched on
  board 7, tab 2, on top of the bar plan 108b built. "bonsAI cannot take memory from a running game" and "the
  security reviewer reads it first" both stand.
- The numbers measured on this Deck: a total of 14,804 MB as the Deck reports it (an earlier reading, kept in the
  archived notes); the AI about 5.9 GB once loaded; Deep Rock Galactic: Survivor about 3.3 GB; God of War about 7 GB,
  and it pushes about 2 GB out to the overflow space (plan 108b, 2026-11-15).

**Stale or slightly off**

- **The drawings' total, "14.8 GB", is in a different unit from the bar's other sizes.** 14,804 divided by 1,000
  gives 14.8. The bar already writes sizes in steps of 1,024 × 1,024 × 1,024 bytes (that is how "5.9 GB" is
  written today), and in that unit the Deck's total reads 14.5 GB. The drawn numbers are examples; the build uses
  the plugin's one unit, so the real head line will say "of 14.5 GB".
- **Today's bar measures against a fixed 16 GB,** not the Deck's real total. The new bar uses the real total.
- **The code look says a taller bar needs more room at the tab's end.** The code works that room out from the
  tallest help text in the strip (the slider's six lines), not from the bar's height. A taller bar does not need it
  by itself; the walk test's check against the bottom band decides.
- **The back end hears which game started, then forgets it.** The game's number arrives with every start notice,
  but only "a game is running, yes or no" is kept. This plan does not need the number: Steam's own launcher for the
  game is found on its own.
- **The drawing to build from is now board 9, tab 5.** Board 7's sketch stays as history.

## 3. How it works today

- **Drawn by** `src/features/ai-connection/OllamaMemoryBar.tsx` (component L105-135, words L79-95), inside the
  "Keep models loaded" row, only while "Run AI on this Deck" is on (`OllamaTab.tsx` L366-373), inside the Connection
  tuning section (drawn only while that section is open). One D-pad stop: Up to the slider's knob, Down to Open all
  (`useOllamaTabFocus.ts` L147-149, L176-179). 39 points tall (`OllamaMemoryBar.tsx` L14-16). Its strip label and
  help words: "AI in memory" (`useOllamaMemoryBar.ts` L46) and `ollamaTabFolds.ts` L69. Search's row: "AI in
  memory", words "free memory", "ram" and others (`search-tab/bonsaiSettingsIndex.ts` L71).
- **State:** `useOllamaMemoryBar.ts`. Fill out of a fixed 16 GB (L31-32, L77-80). A read calls
  `get_ollama_memory_in_use` with an 8 s deadline (L41, L107-114); on panel show (L171-174); every 10 s, or 3 s while
  a let-go waits, skipped while the page is hidden (L177-187). A failed read keeps the last one. A calls
  `free_ollama_memory_now` (L148-160).
- **Back end:** `main.py` L1247-1249 → `ollama_game_unload.memory_in_use` (L302-313) → `_loaded_models` (L115-131) →
  `probe_ollama_health` (three small reads of the Deck's own Ollama, `ollama_health_probe.py` L85-119). The reply is
  `{reachable, loaded_bytes, waiting}`; every loaded model is summed, the note-search model included; a silent Ollama
  writes no log line.
- **Free memory and the warning:** `ollama_memory_guard.read_available_mb` (L114-123) reads `MemAvailable`.
  `check_memory_for_model` (L189-216): the need is the larger of a size seen loaded earlier and the installed size ×
  1.42; "short" when free minus need is under 2,000 MB (L66). A test lever exists: the limit can be raised by a file
  `ask_memory_limit_mb` in the settings folder or `BONSAI_ASK_MEMORY_LIMIT_MB` (L76-77, L134-143).
- **The permission:** "Read game & screenshot context" stores two keys together, `media_library_access` and
  `steam_logs_read` (`PermissionsTab.tsx` L216-231, `gameContextReadEnabled` L96-98). The back end's check is
  `capability_enabled` (`core/capabilities.py` L135-148), false for every key under the Kids lock (L141). The
  pattern for a check before a read: `media/media_desktop_rpc.py` L48-57.
- **Processes:** the plugin is not root (`plugin.json` `"flags": []`). No code keeps a game's process or maps a game
  to its processes. Walks of `/proc` that exist: `ollama/ollama_locate.py` L25-49 (`proc_root` a test can swap; tests
  `tests/test_ollama_locate.py` L90-112); `ask/ollama_stop_service.py` L380-424 (same user only, start-line match)
  and L463-473 (fields read after the last bracket of `/proc/<pid>/stat`).
- **The game on screen:** `Router.MainRunningApp?.display_name` (`ask/flow/useBonsaiAskOrchestration.ts` L831-832).
  The start notice: `gameSessionWatch.ts` L53 → `on_game_session` (`ollama_game_unload.py` L238-250), which keeps
  only "any game running".
- **Tests that pin today's shapes:** `tests/test_ollama_free_memory_button.py` L202-249 (exact replies of
  `memory_in_use`; L230-236: neither method takes an address); `OllamaMemoryBar.test.tsx`,
  `OllamaTab.memoryBarWalk.test.tsx`, `OllamaTab.foldedWalk.test.tsx`; the fake back end
  `src/test-harness/fakeDeckyRpc.ts` L136; `bonsaiSettingsIndex.test.ts`. `tests/test_seam_contracts.py` pins none
  of it.

**How the four parts are worked out (the design the briefs build):**

- **Total and free:** the Deck's own counters (`MemTotal`, `MemAvailable`). Free is the same number the low-memory
  warning reads (c6).
- **bonsAI's AI:** Ollama's own report, as today.
- **The game:** Steam starts every game through a small launcher program named `reaper`, started with
  `SteamLaunch AppId=<number>`. Everything the game runs (Proton, the Windows program, its helpers) sits under it.
  The back end lists the processes of its own user, recognises launchers by that short name and start line, and
  adds up the memory of every process under them, plus the graphics memory they hold, as step 0 decides. The start
  line is read only to recognise the launcher and is dropped at once; the method takes no input from the screen.
- **Steam and the Deck:** what is left: total minus free, AI and game.
- **Off or locked:** no process is looked at; the game is counted in with the rest, which the screen then calls
  "Everything else" (c2-A).

## 4. Calls

### Drawn on board 9, tab 5 (pick there)

| Call | What is drawn | Suggested | If left unanswered |
|---|---|---|---|
| c1 | The look: today; A, a key of four rows; B, the key in two columns; C, one line of sizes | B | Nothing you can see is built, and the back-end half is not landed either |
| c2 | "Read game & screenshot context" off, or the Kids lock: A, the game folded into "Everything else"; B, a part named only "A game" | A. With B, bonsAI would still read other programs' memory while that switch is off; with A it reads nothing about them | A |
| c3 | When the AI would not fit: today; A, one line; B, the line and a "Pick a smaller model" button | A. B adds a new D-pad stop | Nothing more, as today |
| c4 | The same bar inside the low-memory warning: now or later | Later. The warning would have to carry numbers, and Auto mode's work on that warning (plan 110b) comes first | Later |

**Picked on 2026-12-06:** c1-**A** (the key of four rows, not the suggested B); c4 **now**, so the bar also goes
inside the low-memory warning (lane MC). Its first drawing there, on board 9's tab 7, was turned down as too complex
("A sentence or two first, visualizations at the bottom of the response. Maybe show an overflow on the bar"), so it
was drawn again on tab 8, and **on 2026-12-07 you picked the room bar there** (`b5-room`): one outlined bar that is
the room beside the game, with the AI's bar breaking out of its end in red, and one line under it. Lane MC builds
that. It is not the Ollama tab's four-part bar made small, and it needs nothing from lanes MA and MB: its two
numbers are the warning's own. No pick on c2 or c3, so c2-A holds and
nothing more is shown on the Ollama tab when the AI would not fit.

**Call c7 answered 2026-12-12: "Yes, fold it in"** (decision [D147](../audit/maintainer-decisions-locked.md), section 2c). The game is counted in "Everything else" (way (a), card c2-A). Lanes MA and MB were built that way and landed (`455224d43`, `e9856dab4`, `23fc19731`); the bar passed its Deck rows on 2026-12-12 (rows in [testing-plan-110.md](../testing-plan-110.md)). Lane MC (the room bar inside the warning) waited on your pick on board 9, tab 9; it is answered below.

**Call e2 answered 2026-12-12: e2-A** (board 9, tab 9; [D147](../audit/maintainer-decisions-locked.md) section 2d). The warning stays as it is today, with the room bar added under its words. No words about Auto. Lane MC built it and it landed `5edb99052`; row P110C-WARN-01 passed on the Deck the same night, except the Large text size, which was not run, and one finding about the question scrolling out of view (rows in [testing-plan-110.md](../testing-plan-110.md); the finding is in the roadmap's Bugs).

### Calls in words (no screen shows these)

**c5. The bar's name and help words in the strip at the bottom of the panel.** Today: "AI in memory", and "How much
memory the AI is holding now. Press A to free it. The next answer then takes longer to start." Board 9 does not draw
the strip. **I recommend** the name "Memory" and the words "What is using the Deck's memory. Press A to free the
AI's part. The next answer then takes longer to start." (21 words). If you want it drawn first, it is one card more
on tab 5. **If left unanswered:** today's name and words stay; they are still true.

**c6. What counts as "free".** **I recommend** the same reading the low-memory warning uses: memory the Deck can
hand out at once, including what it would drop from its file cache. Then the bar and the warning can never disagree.
**If left unanswered:** that.

**c7. If the game's share cannot be read honestly.** Step 0 (§ 6) decides. Two ways out: (a) the game is always
counted in "Everything else" (the look of c2-A, already drawn); (b) the game keeps its part but is named "the game
(without its graphics memory)" (not drawn yet). **I recommend (a):** a number that is half right misleads. Either
way, the session shows you the drawing and asks before anything lands. **If left unanswered:** (a), once you have
seen c2-A's card used this way.

## 5. The build, in order

| Lane | What you get | Who builds it | Waits on | Check |
|---|---|---|---|---|
| S0 | Step 0: can the game's memory be read, honestly and cheaply; the sizes around the bar | The Deck driver (Sonnet medium), from a written runbook | Block 0 of the Deck | P110C-S0-FIND, -ADD, -COST, -ROOM |
| MA | The back end hands the bar the four parts and the total, numbers only | Sonnet high | S0's find and cost lines, and which way of counting passed its add-up lines; the security reviewer before it lands | Its own tests; the P110C-BAR rows after MB |
| MB | The bar as you picked it | Opus medium | MA landed; your picks c1 to c3 (and c5 if answered); S0's sizes | P110C-BAR rows, P110C-FREE-01, P110C-COST-01, the walk and the look |
| MC | The room bar inside the low-memory warning (c4 "now"; the look picked on board 9's tab 8) | Opus medium | 110b's lanes AJ and AD landed (the saved numbers; the warning's new words and foot). Not MB | P110C-WARN-01 |
| K | The paperwork | The bookkeeper (Sonnet medium) | Each landing and each Deck block | — |

**The order.** S0 runs in wave 0 with the other tests to find out. MA starts the moment S0's find and cost lines
pass, and builds the cheapest way of counting that passed. MB starts when MA has landed, the pick is in and S0's sizes
are in. MC waits behind 110b's warning work (lanes AJ and AD), because both change the
same answer bubble. Since the pick of the room bar it no longer waits on MB.

**Changes to the front page's lane table:** MA adds no new back-end method; it touches the plugin's main back-end
file in one place, the bar's existing method (about three lines). MC is new (c4 "now", picked). The memory
test's line is reworded (§ 6, "Step 0").

## 6. The checks

### Step 0, the test to find out (the Deck, no new code, over SSH as the plugin's own user)

One small script reads the Deck's memory counters, Ollama's report and the game's processes, and prints numbers
only. It runs in six states: **A** no game, AI not loaded; **B** no game, AI loaded; **C** Deep Rock Galactic:
Survivor running, AI not loaded; **D** the same game with the AI loaded (skipped if under 8,000 MB is free first);
**E** God of War running, the AI never loaded (as plan 108b decided); **F** no game again. It counts the game four
ways: its working memory with or without shared pieces split fairly, each with or without its graphics memory.

**The lines, written before anything is measured:**

1. **Found** (P110C-S0-FIND): in C, D and E exactly one Steam launcher is found and no Windows program of the game
   sits outside it; in A, B and F none is found. bonsAI's back end runs as the same user the script uses.
2. **Readable** (P110C-S0-FIND): every process under the launcher gives its numbers to that user, for the way of
   counting that will be built (none refused in at least two of three reads).
3. **The rest stays put** (P110C-S0-ADD): "Steam and the Deck" is above zero in every state, and with each game it
   is within 5 percent of the Deck's total (about 740 MB) of its value without that game, counting back anything
   pushed out to the overflow space.
4. **The game's share is honest** (P110C-S0-ADD): between half and 110 percent of what disappeared when the game
   started (free memory lost, plus overflow space newly used).
5. **The AI's share is honest** (P110C-S0-ADD): Ollama's own number is within 15 percent of what free memory lost
   when the AI loaded.
6. **Cheap** (P110C-S0-COST): with God of War running, the middle of ten full reads takes at most 50 thousandths of
   a second, and at most 30 thousandths of processor time.
7. **Room** (P110C-S0-ROOM): the sizes around the bar on the Deck's own screen. No line; MB builds from them.

**What follows.** Lines 1 to 4 pass for at least one way of counting: MA builds the cheapest such way. Line 1 or 2
fails, or 3 and 4 fail for every way: the honesty rule holds, the session asks you c7 with the drawing, and with (a)
MA builds only the total, the AI and free. Line 5 fails: MA counts the AI from its own processes if that passes,
else the session stops and asks the second opinion. Line 6 fails: the game's share is read once each time the panel
opens instead of every 10 seconds, and measured again.

**Against the front page's line.** The front page asks that "the four parts add up to the Deck's total within 5
percent". Because "Steam and the Deck" is what is left, the four parts always add up exactly, so that line could
not fail. The 5 percent moves to line 3, where it can catch a game share that reads low.

### By the rig, after MA and MB land (the Deck's own screen; "Run AI on this Deck" on; Connection tuning open)

- **P110C-BAR-01, no game, the AI loaded.** Before: one short question asked in the test chat. Presses: walk Down
  to the bar; no A. Read the bar's parts and head line, and over SSH within the same 10 seconds the Deck's total,
  its free memory and Ollama's report. Pass: three parts, no game part; the AI's part equals Ollama's size to
  0.1 GB; the total equals the Deck's to 0.1 GB; free within 300 MB of the Deck's reading; the parts add to the total
  to 0.1 GB.
- **P110C-BAR-02, a game, the AI not loaded.** Before: Deep Rock Galactic: Survivor running for 60 seconds,
  "Read game & screenshot context" on. Presses: open the panel, RB to the Ollama tab, walk to the bar. Pass: four
  parts with the AI's part empty and the head line still shown; the game's part named as Steam names the running
  game; its size within 10 percent of step 0's script run the same minute; in use equals total minus free to 0.1 GB.
- **P110C-BAR-03, a game and the AI.** As BAR-02, after one short question with the game running, read within 50
  seconds (before the one-minute rule lets the AI go). Pass: four parts; the AI's part equals Ollama's size to 0.1
  GB; the game's part as in BAR-02.
- **P110C-BAR-OFF-01, the switch off.** As BAR-02 with "Read game & screenshot context" switched off by the driver
  (put back after). Pass: no game part; "Everything else" equals total minus free and AI to 0.1 GB. That nothing is
  read with the switch off is proven by MA's unit test, not by the Deck.
- **P110C-FREE-01, A still frees.** As BAR-01, then A on the bar. Pass: "Freeing memory…" at the press, then
  "Freed X GB · next answer about 8 s slower"; the AI's part empty within 5 seconds; free memory up by at least 80
  percent of the AI's size within 10 seconds (over SSH).
- **P110C-GIVE-MORE-01, only if c3 is A or B.** With the game running and the AI not loaded, the driver writes the
  warning's limit file so that the AI "would not fit", reads, then removes the file. Pass: the line shows, in the
  picked card's words, with the file; with it removed, no line.
- **P110C-COST-01, what it costs.** With the game running, the back end's processor time over two minutes with the
  bar on screen, and over two minutes with the panel closed. Pass: the bar's two minutes cost at most 1.0 second of
  processor time more than the closed two minutes.
- **QA-FREE-PLAY-01 and QA-LOOK-01 on the Ollama tab,** with a game and without: every stop the ring lands on is in
  view, none is visited twice, the bar is still one stop between the slider's knob and Open all, and "free memory"
  in Search still puts the ring on the bar.

### Only you can do

- **P110C-HAND-01:** with Steam's Kids lock on, the game is folded in; a finger tap on the bar frees the AI; the bar
  on the outside screen in the look check; and over an evening of play, whether the game's number looks believable.

## 7. What could go wrong, and what stops the work

- **A game's graphics memory may not show in its own numbers.** Then its share reads low and "Steam and the Deck"
  swells. Step 0's lines 3 and 4 catch it, and c7 decides what the bar says.
- **A program pretending to be Steam's launcher could make the game's share wrong.** The harm is a wrong number on
  screen; nothing is run, sent or saved because of it.
- **The Deck could count part of the AI's own memory as free,** if Ollama keeps its model in a way the Deck can drop.
  Then the parts would not add up. Step 0's line 5 catches it.
- **Reading costs a little processor time beside a game.** It runs off the main path, at most once every 9 seconds,
  only while the bar is on screen. Step 0's line 6 and P110C-COST-01 hold it to that.
- **The overflow space.** The bar shows working memory only. A heavy game that pushed Steam out shows a smaller
  "Steam and the Deck"; that is true, not a fault.
- **Height.** The bar grows from 39 points to about 75 with the suggested look. It stays one stop. The walk test and
  the look check decide whether it still sits clear of the bottom band.
- **Auto mode (plan 110b) changes which model answers when memory is short.** The "would not fit" line asks exactly
  the question the warning asks, so the two cannot disagree.
- **On the stand-in PC** there are no Deck memory counters; the bar falls back to today's look.
- **What stops the work:** a security finding of three stars or more that is not fixed; step 0 failing and you
  picking neither way out in c7; or MB failing its Deck check twice, then the second opinion with the measurement,
  and if it still fails, neither MA nor MB lands.

## 8. Not in this plan

- Taking memory from a game, or closing one.
- The bar with the AI on a PC.
- A list of programs by name, or anything that names a process.
- The bar inside the low-memory warning, unless you pick c4 "now".
- Showing the overflow space, the battery, or a history over time.
- A notice when memory runs short.
- Any change to the low-memory warning's rule or its 2,000 MB.

## 9. For the one running the session

- **First acts.** Re-check every line in the briefs against the tip. Read board 9, tab 5 from the live page and
  check its option ids are c1-today to c4-later as listed (when this was written only the tab's style file existed).
  Ask the rig whether the Steam account is free to start a game (plan 108f lost an evening to "playing on another
  computer") and whether God of War is still installed.
- **Reviewers.** The security reviewer (Sonnet high, model passed by hand) reads MA before it lands; its questions
  are at the end of the briefs (does the permission check run before any read of another process; can a name, a
  start line, a process number or a path reach the reply, a log, an error, the screen or the AI; is any screen input
  used in a path or a shell; can an odd process make the walk loop or blow up; do errors leak internals; is every
  read limited to the same user). The licence reviewer is not needed: nothing new is installed, downloaded or
  licensed. The auditor reads MA and MB before each lands, and MB's walk test in particular (a stop that changes
  height). The second opinion only on a second Deck failure (front page S5).
- **The bookkeeper is handed:** this plan's share of D147 (c1 to c7 as answered); the rows P110C-S0-FIND,
  P110C-S0-ADD, P110C-S0-COST, P110C-S0-ROOM, P110C-BAR-01, -02, -03, P110C-BAR-OFF-01, P110C-FREE-01,
  P110C-GIVE-MORE-01 (only with c3 A or B), P110C-COST-01 and P110C-WARN-01 (only with MC) for
  `docs/testing-plan-110.md`, and P110C-HAND-01 for the "checks only you can do" page; the roadmap entry's moves
  (Features, then Verify naming the rows when MA and MB have landed, then Done when the rows and P110C-HAND-01
  pass); one troubleshooting line ("the memory bar counts the game only with 'Read game & screenshot context' on;
  otherwise it is in 'Everything else'"); one changelog line.
- **Busy files.** `main.py` (MA's few lines in `get_ollama_memory_in_use`, L1247-1249; land one at a time with WD and
  NA). `src/test-harness/fakeDeckyRpc.ts` (MB changes one reply, L136; other lanes may add methods there: re-read).
  The answer bubble's foot (`answer/transcript/ChatTranscriptHintRows.tsx`) only for MC, after AD, WF and AF.
- **Landing order:** MA (after the security reviewer and the auditor), then MB. MC lands apart, after 110b's lane AD. Back end before
  screen.
- **Models, named by hand at every start:** the driver Sonnet medium; MA Sonnet high; MB and MC Opus medium; the
  security reviewer Sonnet high.
- **At the end,** this feature's share of the code-work summary and of the plain "how it was built" guide.
