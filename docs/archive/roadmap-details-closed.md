# Roadmap details — closed entries (archive)

> Links in this file into the roadmap may be stale: the roadmap was split and trimmed on 2026-10-03 (plan 80). Current files: [roadmap.md](../roadmap.md), [roadmap-kb.md](../roadmap-kb.md), [roadmap-shelved.md](../roadmap-shelved.md).

Long-form notes for roadmap entries that have since **finished** — shipped and confirmed, fixed,
or otherwise moved to Done or to one of the other archives. These blocks used to live in
[roadmap-details.md](../roadmap-details.md); they still hold the same detail (what was tried,
what it cost, which leads were ruled out) for whoever needs the history.

Split out of roadmap-details.md on 2026-09-24 by plan 65, moved word for word — nothing reworded.
Active notes for entries still open are in [roadmap-details.md](../roadmap-details.md).

---

## The spoiler fence on a no-story game lands mid-reply

  - **It tracks the question, not the turn.** *"how do i deal with the exploders"* fenced on **both** captures — `DeckCapture_20260822_164957_game.png` and `DeckRecord_20260822_172630_game.mkv`, two independent generations with visibly different wording. *"what is red sugar for"* (`DeckRecord_20260822_173005`) and *"how do i beat the twins"* (`DeckRecord_20260822_172800`) fenced on **neither**. Two samples of one question is not proof, but a per-question correlation is a far more tractable bug than per-turn randomness, and it is the first thing to test: **re-run each of the three questions several times and record the fence rate per question before touching any code.** If it holds, the cause is in what that question retrieves or how its entity is resolved, not in model temperature.
  - **A lead on why that question and not the others.** The three cards differ by `section_type` — `Exploder` is **enemy**, `Red Sugar` is **item**, `Dreadnought Twins` is **boss**. The low-risk addendum's wording only names *"boss and elite enemy names"* and *"boss/enemy guidance"* ([ollama_prompts.py:261-300](../py_modules/backend/services/ollama_prompts.py#L261-L300)), and the named-entity discount runs through `_ENTITY_FILLER`, which drops words like *"boss"* and *"the boss"* but has no equivalent handling for a plural common noun like *"exploders"*. Worth checking whether `asked_entity` resolves for *twins* and *red sugar* but not for *exploders*, which would explain the split exactly.
  - **The placement changed, and that part is genuine variance.** In the earlier screenshot the fence sat at the **end** of the reply; in the recording the same question put it **in the middle**, between the opening line and *"Here's the lowdown:"*, splitting the answer in half. Mid-reply is materially worse than trailing — it interrupts the thing the user is reading mid-fight, which is the exact scenario Phase 4 track 2 restructured these cards for. Check whether this followed the 2026-08-15 `prepareStreamMarkdown` / `unwrapOpenSpoilerFence` change, since that is the most recent thing to touch where a fence is recognised during streaming. **Cross-title placement data, same evening** (`recordings/DeckRecord_20260822_195545/200257/200436/201647_game.mkv`): on Ship of Harkinian the fence landed **mid-reply** on the water-temple-boss and sink-underwater asks, at the **very top** of the reply on the bottles ask (before any prose at all), and on Fallout 4 it trailed at the **end** — all three positions in one session, same model. Those titles fence by design (`protect_progression` / narrative), so they say nothing about the false positive; they make the placement variance a cross-title fact rather than a Deep Rock quirk.
  - **Cheap mitigation while it is open:** `strategy_spoiler_masking_enabled` off in settings removes the fence for QA runs without a code change. Not a fix — it disables fencing everywhere, including the titles that need it.
  - **The lead is confirmed, at the desk, 2026-08-22 — `asked_entity` is empty for exactly the question that fenced.** Run against `extract_strategy_asked_entity` with the three card names passed as `known_entities`: *exploders* → `''`, *red sugar* → `'Red Sugar'`, *twins* → `'twins'`. A 3-of-3 match with what was observed on device, and it needs no hardware to reproduce. **Two independent gaps produce the miss, and both must be fixed or neither helps:** *"deal with"* is not in `_ENTITY_VERB_FIRST_PATTERNS` (which carries `beat|defeat|kill|fight|survive|use|counter|play as`), and `_match_known_entity` is word-boundary exact, so the card *Exploder* does not match the plural *exploders* — confirmed by the singular form resolving correctly.
  - **What the empty entity actually costs, and it is bigger than the discount.** [`_strategy_spoiler_low_risk_addendum`](../py_modules/backend/services/ollama_prompts.py#L261-L305) has three arms. With an entity it says *"do NOT wrap ... in `bonsai-spoiler` fences"*; with `kb_entity_match` it says *"do NOT fence KB-backed boss/enemy guidance"*; with neither it says only *"boss and elite enemy names are not narrative spoilers — keep mechanical coaching visible."* **The third arm is the only one carrying no explicit negative instruction.** And the second arm cannot rescue the first, because `kb_text_covers_asked_entity` returns `False` on an empty entity before it looks at the cards at all — so one extraction miss knocks out *both* arms that tell the model not to fence, with the Exploder card sitting in the prompt unused. **The title-level fact is the stronger one and is not being used:** the game is already known to be `low_narrative`, which is a better reason not to fence than knowing what was asked. **Fix lean: give the third arm the same explicit instruction**, and treat the two extraction gaps as a separate, smaller improvement — that way the fix does not depend on entity extraction succeeding for every phrasing a player might use.

## Spy: a character who lies to you on purpose

Filed 2026-09-06 by the maintainer. **Nothing is built.** These are the things the build must not
have to rediscover.

**The idea.** The Spy is a new Team Fortress 2 character in the picker. He is helpful in tone and
wrong on purpose, because he is working for the other team and is good at it. Pyro's heaviest
setting is the nearest thing today and it is a different joke: Pyro is stubborn and rude, so his
bad advice is obviously bad. The Spy's is meant to sound right.

**The floor is the same as Pyro's, and it is not negotiable.** Nothing that can damage the Deck,
lose a save, spend money, or turn off a protection. Wasted time only. Anything that fails that
test is not a Spy line, however good the joke is.

**The reveal is the feature.** Being lied to and never finding out is just a broken plugin. So
plan, before writing any of it: what tells you that you were played, when it appears, and how you
get the honest answer afterwards without having to ask the whole question again.

**Reveal decided 2026-09-15 (D105).** A Spy chip under Show details always says he was on and lists
what he lied about, from a closing tag the model writes, or says he did not confess when the tag is
missing; he lies only at the two heaviest accent levels, like Pyro; the opening-as-someone-else trick
is its own entry on the roadmap now. He is already in the picker as a plain smooth voice; the picker
does not change.

### Four things to plan for, found while filing this

  1. **Corrected 2026-09-15: the Spy has been in the character list since June**, as an ordinary
     smooth understated voice. The picker does not change; the work is the lying and the reveal,
     decided in D105.
  2. **Pyro's bad advice never reaches an answer today.** It is five fixed sentences that only ever
     go into a chip you press yourself, and only on the two heaviest accent settings. The Spy needs
     the lying inside the answer itself. That is a different mechanism and a much bigger job, and
     it is the part that has to clear the floor above every time rather than five known-safe times.
  3. **Sometimes he opens as somebody else.** On a random chance, his first message introduces him
     as a different character from the list, and he keeps that up. This needs its own decisions:
     how often, whether the picker still shows Spy while he claims otherwise, and how the reveal
     reads when the person thought they had picked someone honest.
  4. **There is no first message from a character today.** A character only colours the answers you
     ask for; nothing greets you when you pick one. The impersonation opener needs that to exist
     first, so it is work in its own right and not a line of prompt text.

---

## Session context folds into Show details

Raised by the maintainer 2026-08-30 under the *Vertical space for the chat bubbles* goal. The ask is settled; **what it looks like folded
in is not**, and that is the part to workshop before any code moves.

What exists today, on a settled answer: a **Show details** button and a **Copy** button share one row, and a full-width **Session context
(N turns) ▸** bar sits under them as a second collapsed control. Two disclosures, stacked, for one answer.

Open questions:

- Does Session context become a **row inside** the expanded Show details panel, a **tab** within it, or a **section** appended to it?
- Show details is per-turn; Session context is per-session. Folding a session-wide thing into a per-turn panel means it either repeats on
  every turn or only appears on the newest one. Which?
- **Focus.** Both panels already have their own graphs, and the Session context panel has prior form here — the *stuck inside the Session
  context panel* bug (fixed 2026-08-27) was exactly this shape. Nesting one inside the other doubles the depth the D-pad has to climb back
  out of. Any design that adds a level needs an escape route drawn before it is built.
- What does the collapsed state say? "Show details" alone under-sells it once it also holds the session's chips.

**Drawn at true size on the mockup page** https://claude.ai/artifact/2De58qirE34754PEZVPmdb **(2026-09-16):**
the row, tab and section options sit side by side, each with its collapsed label and the D-pad escape route
marked, so the four open questions above can be answered by looking. The maintainer's call is in, below.

**Answered 2026-09-16 (D106).** (a) A tab within the panel. (b) Only the newest turn shows the Session tab,
so it never repeats. (c) The escape route is as drawn: Up from the tabs goes to Hide details and then Read
aloud; Down goes into the chips; B anywhere inside the panel closes it. (d) The collapsed row still says
"Show details". One thing the mockup page did not draw: where Clear sits inside the Session tab. The builder
puts it at the end of that tab's body, the same button and the same confirm box, unless the maintainer says
otherwise.

## The tab icon bar collapses when it is not in use

The open questions that lived here (dashes plus a glyph or a word, collapse on idle, the R5 lock, the
LB/RB affordance, hashed Steam classes) were workshopped on 2026-09-01 and answered in
[30-collapsing-tab-bar.md](../../../bonsAI-workshop/archive/30-collapsing-tab-bar.md) § 3, then built and measured on
2026-09-02 (§ 8 there). The short version: our own 20px bar of dashes plus the active tab's name, opening
to a floating strip of icons and names only while the D-pad ring is on it; Steam's `Tabs` stays underneath
for LB/RB and the tab bodies; R5 reopened as **D44**, the ghost-stop finding is **D55**, the wrap
correction **D56**.

## Game notes are attached and then thrown away

**Fixed 2026-09-06.** When a question will not fit the model's window, the answer now gets shorter instead of the
notes being dropped. Full write-up and the before/after answer numbers: [CHANGELOG.md](../../CHANGELOG.md). On-Deck
**KB-PROMPT-FIT-01** in [testing.md](../testing.md).

**Correction, 2026-09-06: the Bone Hydra example in the table below never demonstrated this bug.** There is no Bone
Hydra note in the library — no note has "hydra" in its name, and the only note whose text mentions a hydra is a
Fallout: New Vegas one about an item of the same name. So a generic answer to that question was always the correct
behaviour. The bug itself was real; it is corrected below rather than removed, since the measurement it sits inside
is otherwise accurate.

Measured on the Deck 2026-09-06 with `gemma4:e2b-it-qat`, Strategy mode, `ask_think_effort: medium`, character voice on,
`use_local_knowledge_base: true`. Two real Asks driven through the panel with the bridge board; both logged the
`prompt_window_warning` added by `bb377d7` (D46). The guard warns and does nothing else.

| Ask | Prompt tokens | `num_predict` | Total | Window | Over by |
|---|---|---|---|---|---|
| "Why does my game stutter after a few minutes?" (no cards) | ~2,497 | 2,112 | 4,609 | 4,096 | ~513 |
| "How do I beat the Bone Hydra in Hades?" (cards attached) | ~2,805 | 2,112 | 4,917 | 4,096 | ~821 |

`num_predict` is 2,112 because Strategy's visible cap is 1,600 (`ASK_VISIBLE_NUM_PREDICT` in
`py_modules/backend/services/ollama_ask_budgets.py`) plus the 512-token thinking budget for `medium` effort. The Hades
prompt is ~308 tokens larger than the no-card one, which is the cards arriving; the corpus holds 15 Hades sections.

Ollama keeps the end of the prompt and drops its start, so the order of loss is: the dynamic game/attachment block, the
identity clause, the hardware appendix and JSON contract, then the knowledge cards spliced in as `early_context_suffix`.
The roleplay suffix is appended last by `apply_roleplay_to_system_content`, which is why the character voice survives an
overflow while the cards do not — voice was verified in character on all six device Asks the same afternoon.

Observable in the reply: the Bone Hydra answer was generic dodge-and-punish advice ("the sweeping ground assaults") with
no Hades-specific detail — **but, as corrected above, that boss has no note, so a generic answer here was always the
right outcome and this observation does not show the bug.** The real evidence is the token counts in the table above,
plus a PC-side run (below) and the fix's own device confirmation.

**The real evidence for the bug, gathered separately from the table above.** On a test run on a PC shaped like the
maintainer's own settings, 22 of 37 questions lost the start of what was sent to the model. On the Deck, all three
deeper-mode questions asked with a game running went over the limit, by 703, 780 and 712 tokens.

Two entries already in **Next** are the candidate fixes and both now have a measurement behind them: the **prompt diet**
(cut rules, move cards next to the question) and **a measured context-window experiment** (8,192). Neither has been
sized against these numbers yet. A third option nobody has costed: lower Strategy's visible cap, which trades reply
length for cards.

Not yet known: how often this fires in ordinary use. Both measured Asks had no game running and no screenshot attached,
which are the *cheapest* Strategy prompts — a running game, a screenshot or Proton log excerpts all push it further over.

**Fixed, 2026-09-06.** The fix trims the visible reply instead of the prompt: when a request would not fit, the answer
shrinks just enough to fit, never below a floor, and the thinking time a person asked for is left whole. A log line
records the old and new size. Confirmed on the Deck the same day with the character voice on, thinking at medium,
Hades running: asking about Megara, a boss that does have a note, got an answer built from it — her dash patterns,
punishing her while she recovers, using boons for burst damage — and the reply budget trimmed from 2112 to 1800 tokens
so the prompt fit. Full write-up, the three smaller trims that came first, and the before/after answer-quality
numbers: [CHANGELOG.md](../../CHANGELOG.md). On-Deck row **KB-PROMPT-FIT-01** in [testing.md](../testing.md).

## Chip rotation is biased to the top of the candidate list

- ★ **Chip rotation is biased to the top of the candidate list** — noticed 2026-08-29 while trying to make a long label appear. The
  guarantee and the roll both take `available[0]`, the first candidate not already in history, and the backend returns candidates in rank
  order. Across three 60s windows the same three chips came round every time (ranks 1–3) and ranks 4–6 never appeared. Not the old bug —
  those chips are reachable now, where before only rank 1 ever showed — but it is why the long labels stayed unobserved. A shuffle among
  eligible candidates, or a rotating start index, would spread it. **With the QA override on, all six appeared in 90s**, so the bias is in
  the roll rather than in reachability. **Fixed at the desk 2026-09-04:** `pickNextCarouselChip` now draws at random among the eligible
  candidates that share the top priority band (game chips before generic Deck tips), instead of always `available[0]`; the corpus
  guarantee is unchanged, it just no longer forces the same top-ranked candidate every time. **Verified on the Deck 2026-09-04** (Half-Life 2: ranks 2 to 5 inside 30 s, rank 1 absent), row **CHIP-ROTATION-01**.

## A command reply leaves the turn header blank and the chat titled New chat

- ★★ **A command reply leaves the turn header blank and the chat titled *New chat*** — **OPEN. Cause found 2026-09-04, a desk
  reading (grep/read only, no device or backend test run) — not fixed.** After `bonsai:vac-check` with the ban lookup off, the reply's
  turn header reads `…` and the chat it created stays *New chat* (`runs/SMOKE-C-b-press-ask-vac-check-off.json`, and again on VAC-02).
  Same `…` fallback SMOKE-H's 2026-08-23 fix covered for mid-thinking reopens (`buildCollapsedTurnTitle(liveQuestion) || "…"` in
  MainTabChatTranscript.tsx, where `liveQuestion = askThreadDisplayQuestion.trim()`).
  **The live question is set correctly and then overwritten — it is not missing at the source.** `onAskOllama` in
  `useBonsaiAskOrchestration.ts:1022` sets `askThreadDisplayQuestion` to the typed command text synchronously at submit, and a
  `bonsai:vac-check` command resolves on the immediate-completion path (`onAskOllama` ~line 1199–1233: `start_background_game_ai`
  answers `status: "completed"` in the same round trip, no polling) whose `terminal.question` is that same correct text — so
  `applyBackgroundStatusToUi`'s own backfill (`useBonsaiAskOrchestration.ts:667-669`, guarded `prev || q`) never has anything to fix.
  **The overwrite happens one step later.** That same completed branch calls `a.onSlotTurnsChanged?.()`
  (`useBonsaiAskOrchestration.ts:782`), wired in `src/index.tsx:502-504` and `:524` to `useChatSlots.ts`'s
  `reloadActiveSlotTranscript`, which fetches the active slot **from disk** (`getChatSlot`) and calls `applySlotTranscript` — and
  `applySlotTranscript` (`useChatSlots.ts:72-83`) sets `askThreadDisplayQuestion` **unconditionally** to whatever `pendingQuestion` the
  reloaded turns produce (`setAskThreadDisplayQuestion(pendingQuestion ?? "")`, no `prev ||` guard the way the backfill above has one).
  **Why the reload finds nothing:** in `main.py`, the three local-command branches — sanitizer (`local_kinds.sanitizer`, ~line 2621),
  shortcut setup (~line 2635) and VAC check (~line 2656) — each call `_finalize_immediate_background_local_command` and `return`
  directly from inside `start_background_game_ai`, **before** reaching the normal flow's chat-slot persistence
  (`_chat_slots_record_user_turn`, only called on the non-local-command path further down the same function). So a VAC-check
  exchange is never written to the chat slot's turn list at all. The reload's `getChatSlot` therefore returns the slot exactly as it
  was before the command ran — no new turn, so `turnsToCollapsedTurns` computes no pending question, and the unconditional
  `setAskThreadDisplayQuestion("")` in `applySlotTranscript` wipes the correct value the submit-time set and the completed-branch
  backfill had both gotten right. The same missing persistence step is why the chat's title never updates away from *New chat*:
  `chat_slot_service.append_turn` — the thing that renames a slot after its first question, per the comment on
  `reloadActiveSlotTranscript` in `useChatSlots.ts` — never runs either, because nothing was ever appended.
  **Fix needs backend changes**, outside a frontend lane's ownership: the VAC (and likely shortcut, and — separately, deliberately or
  not — sanitizer, which already passes `state_question=""` even in the state it does record) branches need to persist the user and
  assistant turns to the chat slot the way the normal path does, before or as part of returning from
  `_finalize_immediate_background_local_command`. Hardening `useChatSlots.ts`'s `applySlotTranscript` to guard its
  `setAskThreadDisplayQuestion` the same way the backend-completion backfill does (`prev || pendingQuestion`) would stop the
  *symptom* (the header) without fixing the *cause* (the chat's title, and the on-disk history, both still empty) — worth doing
  defensively, but not a substitute for the backend fix.

  **Fixed at the desk 2026-09-04, Deck check owed.** `_finalize_immediate_background_local_command` (`main.py`) now takes an
  optional `chat_slot_id` and, when one is active, persists the exchange through the same two steps the normal path's own
  completion uses — `_chat_slots_record_user_turn` then `_chat_slots_record_assistant_turn`, the latter carrying
  `transparency_snapshot_for_chat_slot`'s trimmed snapshot, the same helper `game_ai_request.py` already uses for its own
  immediate-command rows. `chat_slot_id` is now parsed once in `start_background_game_ai` before the three local-command
  branches (previously parsed only on the normal path, further down the same method) and threaded into all three call sites
  (sanitizer, shortcut, VAC), so each of them gains a first turn and `chat_slot_service.append_turn`'s rename-off-*New chat*
  rule now fires for them too. **No frontend change was needed.** `useChatSlots.ts`'s `applySlotTranscript` still overwrites
  `askThreadDisplayQuestion` unconditionally on reload, but that write only matters while `expandedTurnKey === "live"`; once
  the reload finds a complete user+assistant pair, `turnsToCollapsedTurns` (already covered by `chatSlotTurns.test.ts`'s
  "returns empty pending when turns end on assistant") reports no pending question, so `applySlotTranscript` points
  `expandedTurnKey` at the newly archived turn's own id instead — and that turn's header reads `turn.question` directly
  (`MainTabChatTranscript.tsx:616`), never the live-question path that used to show `…`. Two new backend tests in
  `tests/test_chat_slot_ownership.py`: `test_vac_check_deny_reply_persists_turn_and_renames_slot` and
  `test_shortcut_setup_reply_also_persists_to_chat_slot`. New QA row **CMD-REPLY-TITLE-01**: from the [+] position with the
  ban lookup off, send `bonsai:vac-check`; the turn header reads the command, not `…`; the chat's title in the slot row is
  the command, not *New chat*; after a QAM close and reopen the header still reads it.


## Session context folds into Show details (roadmap wording)

- ★★★ **Session context folds into Show details**
  - **Goal:** The **Session context (N turns)** bar stops being its own row and lives inside the **Show details** disclosure, so a settled
    answer costs one collapsed control instead of two.
  - **Shape not decided — workshop before building.** Open questions in [roadmap-details.md](../roadmap-details.md).

## Fewer D-pad stops on a finished reply

- ★★ **Fewer D-pad stops on a finished reply** — filed by the maintainer 2026-09-02.
  - **Goal:** A finished answer gets one D-pad stop per paragraph today, so a long reply is ten or more Down presses before the ring
    reaches the chips under it. Merge neighbouring paragraphs into bigger sections — roughly one screen of text each — so it is a few.
  - **Streaming is untouched by design:** the live stream is split by a different routine (`prepareStreamMarkdown`) and the finished reply
    is re-split once the stream closes (`splitResponseIntoChunks`), so the section size only changes after the answer is done. Code fences
    stay whole, as now.

## Preset chip expansion

- ★★ **Preset chip expansion** (incremental content)
  - **Goal:** Add or refresh preset strings as related features land. Wave 1 shipped four prompts; **PRESET-EXPAND-W1-01** open. [wave1.md](archive/wave1.md).
  - **Not in scope:** replacing `fade` default animation; session RAG chips (shipped).

## Speed-mode VRAM preload

- ★★★★ **Speed-mode VRAM preload** (dev-toggle; keep a small model warm from boot)
  - **Goal:** On plugin/daemon boot, preload the user's default Ask model into VRAM so the first Ask of a session skips the cold-load penalty. Ships behind a developer toggle first; graduates to user-facing only after the suspend/resume question below is answered on-device.
  - **Model eligibility:** hard ceiling ≤3B params, but steered rather than merely gated — Pull Models picker surfaces vision/thinking-capable distilled models as "recommended for speed mode," and preload auto-substitutes the best shortlisted model if the user's chosen default doesn't qualify.
  - **Sits alongside, not instead of:** the existing Ollama-tab Unload-delay slider (`ollama_keep_alive`, [ollamaKeepAlive.ts](../src/data/ollamaKeepAlive.ts)) — that setting still governs how long a model lingers after use; this only changes when the *first* load happens.
  - **VRAM safety:** check pressure via existing TDP/telemetry chip data before every attempt; skip silently on pressure or an unreachable Ollama host, retry opportunistically next QAM open. No hard retry cap and no background polling — a skipped attempt costs nothing, so it can never contend with a running game.
  - **Open questions:** whether VRAM/model residency survives Deck suspend/resume — boot-only preload may need to also fire on wake — needs on-device research before this can leave the developer toggle.
  - **Related:** **Dynamic keep-alive / smart unload** (below) covers unloading on game focus, a separate question this feature doesn't answer.

## Reasoning display

**Planned 2026-09-05, calls locked in D70, two open in D71:** [40-reasoning-display.md](../../../bonsAI-workshop/archive/40-reasoning-display.md).
Changed from the sketch below: three lines at the answer's size, not one; the fold shows seconds only and does not read
"Thought for"; live in Strategy mode too, with one notice; and the thinking gets a second job, a spoiler verdict under the
person's tier. The Deck's default Gemma 4 build can think, so this is not gated on pulling a special model.

- ★★★★★ **Reasoning display** (real model `thinking`, not the status blurb)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Read and stream the model's actual `thinking`/reasoning content from Ollama — never consumed today; the Ollama tab only sends the `think` boolean and spends a hidden budget, nothing reads `message.thinking` back. Renders inline with the reply (italic, muted, single-line-truncated while streaming), collapses to a "12s · 340 tokens" summary once the reply completes, expandable to the full transcript. New **thinking** transparency chip shows effort level + actual token spend alongside the existing model/kb chips in `ContextChipLadder`.
  - **No spoiler redaction inside the reasoning body** — the collapse/expand gesture is itself the consent fence, the same shape as an existing `` ```bonsai-spoiler `` fence ([spoilerFenceRegistry.ts](../src/utils/spoilerFenceRegistry.ts), [unwrapAskedEntitySpoilerFences.ts](../src/utils/unwrapAskedEntitySpoilerFences.ts)). A spoiler-risk caveat is instead surfaced once, as a dismissible notice the first time thinking-effort is turned on, plus an inline note on the first reasoning toggle a session sees.
  - **Persistence:** stored per-turn in chat-slot storage so archived/restored turns keep their reasoning text — closes part of the existing "Session context strip never lists archived turns" bug ([chat_slot_service.py](../py_modules/backend/services/chat_slot_service.py)).
  - **Spike required before build:** two open questions, either of which can fail without blocking the rest of the feature — (1) whether Ollama reasoning models interleave thinking with content per-paragraph, or emit one solid reasoning block before any content starts (decides whether **segmented per-paragraph reasoning** — a separate toggle under each paragraph rather than one end-of-turn block — is a real attribution or an approximate backend split of one block); (2) whether a single-line-truncated live display (cheap, current default design) or a bounded multi-line auto-scrolling pane (matches how AI chat apps commonly show live thinking, costs more of the 300px column) reads better once real local-model reasoning verbosity is seen on-device. If segmentation isn't feasible, falls back cleanly to the single end-of-turn block.
  - **Depends on:** Thinking effort control Phase 1 (shipped).


## Appendix (moved from the roadmap 2026-09-02)

### Cross-feature dependency summary

- **Mode selector (shipped)** → **Per-mode latency timeouts**; Strategy Guide path shipped as `strategy` Ask mode.
- **Character voice roleplay (shipped)** → accent intensity, avatars, UI accent theme, Random “?”, running-game suggestions, Pyro easter egg (all shipped); → **Local reply TTS** Phase 2.
- **Whisper voice Ask (shipped)** + mic → **Wake-word listening**.
- **Reply ready toast (shipped)** → required for hands-free wake when QAM closed; → **In-game answer surface** (toast snippet is the unblocked slice).
- **Capability Permission Center** → gates filesystem, Steam/Proton log + screenshot reads, mic, Steam Web API; → planned **Web permission** (Kids Lock forces off); → **Permission jump** shipped.
- **Llama.cpp provider spike** → research-only; related **Dynamic keep-alive / smart unload**.
- **Speed-mode VRAM preload** → boot-time preload, distinct from **Dynamic keep-alive / smart unload**'s unload-on-game-focus question; both are VRAM-residency decisions but answer different halves.
- **Soft** `num_predict` **+ thinking budget** (shipped) → **Thinking effort control** (Phase 1 shipped 2026-08-15; Phase 2 bonsAI tips Backlog) → **Reasoning display** (raw `thinking`, Backlog; segmentation gated on its own spike).
- **DRG Survivor glossary terms** → depends on the existing DRG Survivor KB seed content (`data/kb/strategy_seed.json`) and the shipped focus-graph D-pad convention.
- **Preset carousel (shipped)** → **Preset chip expansion**; **Session RAG preset chips** (shipped).
- **RAG / offline KB** → Phase 2–3 shipped → **retrieval quality remediation** (PR1/PR2 closed 2026-08-09; vector recall pass 2026-08-18) → Phase 4–8 Backlog; **KB visual maps** separate; **Spoiler constitution** runtime encoding shipped 2026-08-07; **Spoiler confidence chip** → fencing + unfenced feedback.
- **Web permission** → citations / allowlist / freshness chip.
- **bonsAI's own icon in the Quick Access Menu** (through Quick Tab) → shorter path than Guide-chord macro docs ([troubleshooting.md](../troubleshooting.md) §5).
- **Steam Input jump Phase 1 (shipped)** → **Steam Input layout parse**.
- **Offline intent packs (quiet)** → **Intent packs later review**.
- **Deck health snapshot** ↔ **Connection doctor** — one probe stack, two presentations; decide before building either.
- **Session RAG chip candidates RPC (shipped)** → **KB coverage chip**; adjacent to **RAG Phase 4** Track 1 visibility.
- **User-owned model routing pickers (shipped)** → **On-Deck model benchmark**; overlaps **Dynamic keep-alive / smart unload**.
- **RAG Phase 6 publish** (shipped 2026-08-16) → **Community tip contribution** (now unblocked).
- **Permission jump** (shipped) → shared deep-link for **Connection doctor**.
- **Ordinary phrases attach game cards** (floor retuned, D28) → **Card relevance has its second signal** (shipped 2026-08-28, see Verify) — the pool-margin gate covers the overlap the floor could not fix; the keyword half's two attachments remain by design under D25/D28.
- **Controller macro test rig** (DPS-owned) → closes QA-plan F1 (on-device input) and findings-log P1-5; **Frozen test chips** → deterministic chip-select macros for it; corroborates **STREAM-09/11** measurement runs.

```mermaid
flowchart TD
  modeSelector[ModeSelectorShipped] --> perModeProfiles[PerModeLatencyTimeouts]
  modeSelector --> strategyPath[StrategyAskShipped]
  strategyPath --> strategySafety[StrategySpoilersShipped]
  visionFeature[GlobalScreenshotsVision] --> strategyPath
  capabilityPermission[CapabilityPermissionCenter] --> modelPolicyTiers[ModelPolicyTiersShipped]
  capabilityPermission --> webPermission[WebPermission]
  kidsLock[KidsMasterLock] --> capabilityPermission
  kidsLock -->|forces off| webPermission
  webPermission -.->|may supersede zip| ragPhase6
  characterVoice[CharacterVoiceShipped] --> localTts[LocalReplyTts]
  whisperAsk[WhisperVoiceAskShipped] --> wakeWord[WakeWordListening]
  nativeQam[NativeQamShortcutTile] -.->|shorter path| macroDocs[GuideChordMacroDocsArchived]
  ragPhase3[RagPhase3Shipped] --> ragPhase4[RagPhase4]
  ragPhase4 --> ragPhase5[RagPhase5Corpus]
  ragPhase5 --> ragPhase6[RagPhase6Publish]
  ragPhase6 --> ragPhase7[RagPhase7Infra]
  ragPhase6 --> ragPhase8[RagPhase8Catalog]
  ragPhase7 -.->|helps scale| ragPhase8
  softBudget[SoftNumPredictBug] --> thinkingEffort[ThinkingEffortControl]
  thinkingEffort --> reasoningDisplay[ReasoningDisplay]
  capabilityPermission --> permissionJump[PermissionJump]
  permissionJump -.->|shared deep link| connectionDoctor[ConnectionDoctorCandidate]
  deckHealth[DeckHealthSnapshot] -.->|shared probe set| connectionDoctor
  ragChipRpc[SessionRagChipRpcShipped] --> kbCoverageChip[KbCoverageChip]
  ragPhase4 -.->|may absorb| kbCoverageChip
  routingPickers[RoutingPickersShipped] --> modelBenchmark[OnDeckModelBenchmark]
  ragPhase6 --> tipContribution[CommunityTipContribution]
  replyToast[ReplyReadyToastShipped] --> inGameSurface[InGameAnswerSurface]
```

### Implementation notes

#### Iconography pass — plugin list icon lesson

Decky sizes icons via CSS `font-size`. Font Awesome works because it renders `<svg width="1em">`. An `<img>` with fixed pixels is ignored. Fix: inline SVG into `<svg width="1em" height="1em" fill="currentColor">` (`BonsaiSvgIcon`). Source SVG needs `viewBox` for scaling.



## The blinking cursor in the question box does not line up with the placeholder text

- ★ `[ask]` **The blinking cursor in the question box does not line up with the placeholder text** — **OPEN,
  reported by the maintainer 2026-09-15 evening, a recurring sight.** The cursor sits a few pixels up and a
  little to the left of the greyed "Describe the level, boss, or puzzle you're stuck on." **Measured on the
  Deck the same evening:** the placeholder is drawn in its own layer at a 10-pixel font with a 12-pixel line;
  the real text field underneath, whose caret is the cursor a person sees, uses a 12-pixel font with a
  14.4-pixel line — about 2 pixels taller — so the two can never line up while they are two different font
  sizes. Evidence `workshop:test-evidence/plan55-BUG-cursor-placeholder-offset.json`. **Confirmed on the
  Deck 2026-09-17:** the placeholder is still drawn in a smaller, tilted font than the text you type, 2
  to 3 pixels off from it. Evidence `workshop:test-evidence/plan57-QA-cursor-placeholder-offset.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The pinned test sentences stop showing after the first question

- ★ `[chips]` `[QA]` **The pinned test sentences stop showing after the first question** — **OPEN, found
  2026-09-18.** After the first question sent from a pinned test sentence, the chip stops offering the pinned
  sentences and shows the plugin's own everyday suggestions instead. Closing and reopening the panel,
  saving the pinned list again, starting a brand new chat, and the Developer tab's force-test-chips switch
  all failed to bring them back for the rest of the sitting. Seen with Hades running, build `0589565`. It
  blocked **MEGAERA-01**, **KB-FOLLOWUP-01** and **KB-KILLSWITCH-01**'s Show details half, since no test
  sentence may be typed by thumb. Earlier sessions already found a pinned batch shows only its first three
  ([plan 31](../../../bonsAI-workshop/archive/31-deck-verification-round.md)) and that the chip itself is a single rotating slot
  (plan 57); this is a further narrowing. Evidence `workshop:test-evidence/plan61-MEGAERA-01-retry2.json` (the
  full account), `workshop:test-evidence/plan61-KB-FOLLOWUP-01-retry2.json`,
  `workshop:test-evidence/plan61-KB-KILLSWITCH-01-retry2.json`. **Likely cause found 2026-09-19, not yet
  confirmed:** the plugin keeps its own copy of settings in memory and writes the whole copy back on its
  next save, so an edit made straight to the settings file on disk gets overwritten again — a person
  changing settings through the plugin's own screens would probably never hit this, so it may be a
  test-rig problem rather than something a player would ever see. Working around it tonight took reloading
  the plugin right after every edit to the settings file, before sending anything; even then, the list had
  to be reordered and the plugin reloaded several times to get the wanted sentence to show first, and the
  one visible chip stops cycling while the controller's highlight rests on it. Rule for drivers: reload the
  plugin right after every edit to the settings file, before any question is sent.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The Open Permissions jump lands one toggle above the one it was asked for

- ★ `[focus]` **The Open Permissions jump lands one toggle above the one it was asked for** — **OPEN,
  measured 2026-09-16 on build 0fbecb6.** The Open Permissions button under a blocked reply is a real
  D-pad stop now and A on it does reach the Permissions tab, but the highlight lands on "Save files to
  Desktop", one row above the "Steam ban lookup" toggle it was supposed to land on. Evidence
  `workshop:test-evidence/plan56-PERM-JUMP-01-open-permissions.json` (the jump itself),
  `workshop:test-evidence/plan56-SMOKE-C-01-toggle-off.json`, `workshop:test-evidence/plan56-SMOKE-C-02-toggle-back-on.json`
  (the setup and restore steps around it). **The *Back to …* return half passed 2026-09-16:** pressing it on
  the Permissions tab returns to the Main tab with the highlight back on the Open Permissions button that
  started the jump. Evidence `workshop:test-evidence/plan56-PERM-JUMP-01-back-to-main.json`,
  `workshop:test-evidence/plan56-PERM-JUMP-01.summary.json`. **Seen again 2026-09-16** on the Steam-settings card:
  pressing A on a row there also opens the right Steam page with the highlight one toggle above the row that
  was pressed, the same shape. Evidence `workshop:test-evidence/plan56-SETTINGS-CARD-DPAD-01.summary.json`.
  **Confirmed on the Deck 2026-09-17, worse than what this entry describes:** pressing Open Permissions now
  opens the Permissions tab at the very top, on the Back to Main button, nowhere near the toggle it should
  land on; Back to Main itself still works. Evidence `workshop:test-evidence/plan57-QA-PERM-JUMP-01.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## With Show details open, the chip row cannot be reached by the D-pad

- ★ `[focus]` **With Show details open, the chip row cannot be reached by the D-pad** — **OPEN, measured
  2026-09-16 on build 0fbecb6 and again on build `ca12429`, so it is not something this session's own commits
  caused.** Open Show details on a reply and press Down to step into its chips and read one — the ring skips
  the whole chip row and lands on the Session context bar instead. Seen on an instant built-in reply and on a
  real model reply with seven chips ("Chip 1 of 7" on screen); either way only the first chip can ever be
  read, and only by starting there before opening anything else. It worked before: the closed
  CONTEXT-LADDER-01…03 row (verified on the Deck 2026-09-05) had Down entering the chip row and Up walking
  back out. Evidence `workshop:test-evidence/plan56-BUG-chip-ladder-unreachable.json`,
  `workshop:test-evidence/plan56-CONTEXT-LADDER-03-caseB-details-open.json`,
  `workshop:test-evidence/plan56-SPY-REVEAL-01-ladder-walk.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## A new chat shows the previous chat's last reply until the panel is reopened

- ★★ `[chat]` **A new chat shows the previous chat's last reply until the panel is reopened** — **OPEN, seen
  2026-09-15 evening.** With a reply still on screen in one chat, moving the chat row to the new-chat position
  and pressing A made the new chat, but the new chat then showed that earlier reply underneath it, with "…"
  standing in for the question, its Helpful, Not really and Copy buttons all reachable, and a Session context
  row showing one turn. Closing the panel and reopening it left the new chat empty, the way a new chat should
  always start. Evidence `workshop:test-evidence/plan55-trap-run3-new-chat-with-live-turn.json` (the walk from the
  chat row visits Retry, the "…" question, Copy reply text and Read aloud under the New chat slot). **Seen
  again 2026-09-18, 01:11, build `6d5b83f`:** the shoulder button to the new-chat position, then A, then one
  Down into the transcript, and the empty new chat showed the older chat's Theseus-and-Asterius reply. The new
  chat's own saved file already had no turns and already pointed at the new chat, so this is a stale drawing
  on screen, not a data problem. Closing and reopening the panel cleared it. Reproduced twice now. Evidence
  `workshop:test-evidence/plan61-BUG-ghost-reply-new-chat.json`. **A third sighting 2026-09-18 about 09:30, build
  `0589565`, and now a recipe that brings it up on demand:** switch to a brand-new chat right after a
  reply finishes in another chat, and the new chat shows that finished answer, with a placeholder standing in
  for the question and working Helpful, Not really and Read aloud buttons underneath it. Closing and
  reopening the panel clears it every time. Three hits tonight in all, two by accident and one on this
  recipe. Evidence `workshop:test-evidence/plan61-ghostreply-try1.json`. **A fourth sighting 2026-09-18,** on its
  own while a try at the panel-trap bug above was being set up, same shape as before. No new evidence file.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The Show details chip ladder is not a D-pad stop

- ★★ `[focus]` **The Show details chip ladder is not a D-pad stop** — **OPEN, found 2026-09-17 while running
  the reasoning display's Deck rows.** With Show details open, Right from Hide details stalls, Down skips
  straight to the Session context strip, and Up from there lands back on Hide details — so no chip beyond
  the first can ever be selected by a controller, only read on the page. This is not new: CONTEXT-LADDER-03's
  2026-09-16 note already saw the ladder skipped, on an instant built-in reply; this run confirms the same gap
  on a real model reply, with a thinking chip among the skipped chips. Evidence
  `workshop:test-evidence/plan57-REASONING-05.json`. **Seen again 2026-09-18, on a real model reply with a
  two-button follow-up menu:** with Show details open, Down from Hide details now lands on the new "From the
  notes" row, then the Session context strip, never on either menu button; Up from the strip jumps straight
  back to Hide details, skipping the notes row and the menu too. The same skip now covers the follow-up menu
  buttons, not just the chips. Evidence `workshop:test-evidence/plan61-CONTEXT-LADDER-03-caseB.json`.
  **Seen again 2026-09-18, on the notes block's own ladder walk, on the build with the upward-walk fix:**
  Down from Hide details now stops at the block's own header first, then the session context strip, Save
  chat to Desktop, a test chip, the question box and Ask — seven visible stops with no loop — but the chip
  ladder itself is still not among them; only the first chip can ever be read by a controller. Evidence
  `workshop:test-evidence/plan58p1-QA-NOTES-BLOCK-01.json`, `workshop:test-evidence/plan58p1-QA-NOTES-BLOCK-01-ladder-walk-21b53b9.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The licence filter now hides models the old Policy buttons never did

- ★★ `[ollama]` **The licence filter now hides models the old Policy buttons never did — needs the
  maintainer's word** — **OPEN, found 2026-09-20, waiting on the maintainer to confirm this is what they
  wanted.** On the default "open source only" choice, the AI models list now shows 17 of 26 models; 7
  open-weight and 2 unknown-licence models are not shown at all until the filter is changed. Before this
  landed, all 26 were always listed, and picking an open-weight one raised a box explaining its licence
  that you could then accept — that box still works once the filter is relaxed. The brief for this change
  did say the licence choice becomes one filter among filters, and that is the point of the change, so a
  filter that filters is a fair reading of what was asked for, and it sits with the project's own leanings
  toward open source. But a third of the catalogue changing what is visible, on the default setting, is
  not a small detail, so this needs the maintainer's own word before it counts as settled.
  [Plan](../../../bonsAI-workshop/archive/62-feature-session-five.md)

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The game a chat belongs to, above its title

- ★★ `[chat]` **The game a chat belongs to, above its title** — **VERIFY, built 2026-09-20 (lane G).**
  The name now shows only while the ring is on the row, with the empty line still held open so the row's
  height never changes. Built in the same commit: the chat's own name was sitting off the row's middle,
  because a small × for deleting the chat used to be part of what got centred; pinning the × to the
  right-hand edge instead fixes that. **Measured on the Deck 2026-09-20: with the ring on the row the offset
  is exactly 14 pixels and the × is the whole of it, because the chat previews either side are hidden while
  the row is focused — so this change straightens that state completely, and that is the state the game name
  shows in.** At rest the previews are back and the offset was 24 pixels, of which ~10 remains: they are
  different widths (14 and 43 measured) and shift the name by an amount that changes with the neighbours'
  names. Cosmetic and low priority now, since the game line is blank at rest, leaving only the dots to look
  uneven against. An earlier note here claimed 24 was the figure to fix and asked for a decision; that read
  the resting state and was withdrawn. Row **CHAT-SLOTS-V3-14c**, **run on the Deck 2026-09-21 and PASSED**: with the highlight on the row the
  name is half a pixel off the row's centre, the delete cross sits outside the centred group, and the blank
  game line holds its 11 pixels in both states. Two notes: the row is 4 pixels taller while highlighted (55
  to 59), and the game name itself could not be seen because this chat has no game attached. [Plan](../../../bonsAI-workshop/archive/62-feature-session-five.md) ·
  [Board](https://claude.ai/artifact/31aLBi17SH7AydhYfGYjBq)

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Pulled models join the model try order

- ★ `[ollama]` **Pulled models join the model try order** — **MOSTLY VERIFIED on the Deck 2026-09-06, one case left.**
  A model pulled from the picker landed at the **bottom** of the text list, and showed up in the vision list because it can
  read pictures — while a text-only model and the embedding one stayed out of that list. What is still owed is the opposite
  placement: with *Allow high-VRAM model fallbacks* on, a **large** pulled model is supposed to go to the **top** instead.
  That needs a large model on the device and the switch turned on. Row **ROUTING-MERGE-01**. The maintainer's own words on
  2026-09-19 (D113) were "try them in the order the user set." Model downloads are now allowed (D113), so the large-model
  half of this row is runnable in the next Deck block. **Tried on the Deck 2026-09-19:** the bottom half passed again — a
  small model finished downloading and landed at the end of the saved list, after the two models already there. The top
  half is still not done, but the hold-up is no longer the download rule: it needs a person to type a large model's name
  (for example `gemma3:27b`, about 17 GB) into the picker's custom-name field with *Allow high-VRAM model fallbacks* on,
  using Steam's on-screen keyboard, and to remove that model again afterwards — a check only the maintainer can do at the
  Deck. Evidence `workshop:test-evidence/plan61-ROUTING-MERGE-01-bottom.json`, `workshop:test-evidence/plan61-ROUTING-MERGE-01-top.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Thinking line fixes from 2026-08-07/08

- ★★ `[reply]` **Thinking line fixes from 2026-08-07/08** — **VERIFY.** Emoji upright, lazy status tag survives, no bare-emoji phase
  changes, one writer. Five of seven rows pass on the Deck: **THINKING-SLOW-01** and **THINKING-SPOILER-01** (2026-09-04);
  **THINKING-COPY-01**, **THINKING-LIVE-01** and **THINKING-EMOJI-01** (2026-09-17) — the first status line held about 5.5
  seconds before changing, the line changed three times over about 7 seconds with no freeze or repeat, and the emoji sits
  upright beside the tilted sentence. Evidence `workshop:test-evidence/plan57-QA-THINKING-COPY-01.json`,
  `workshop:test-evidence/plan57-QA-THINKING-LIVE-01.json`, `workshop:test-evidence/plan57-QA-THINKING-EMOJI-01.json`. Left:
  **THINKING-SANITIZE-01** and **THINKING-EMOJI-CLUSTER-01**, both automated only, never read on the device.
  **Tried on the Deck 2026-09-18:** the status line always read as words, never a bare tag, across the night's
  long answers, but the fault THINKING-SANITIZE-01 hunts did not happen, so it is not yet proven; no multi-step
  troubleshooting question ran, so THINKING-EMOJI-CLUSTER-01's several-phase case never came up either. Evidence
  `workshop:test-evidence/plan61-THINKING-SANITIZE-01.json`, `workshop:test-evidence/plan61-THINKING-EMOJI-CLUSTER-01.json`.
  [Log](../../../bonsAI-workshop/archive/06-thinking-blurbs-review.md#10-implementation-log).

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## "Not in my notes" line

- ★★ `[KB]` **"Not in my notes" line** — **VERIFY, built and shipped 2026-09-07, device check failed the same
  day.** The line itself is in the code, but on the Deck nothing could make it appear: ten questions asked first
  all attached a note, so the one question meant to show the line never got the chance. The note search has
  since gained a floor that can refuse a weak match, so there may be a way to show it now — nobody has checked.
  Same shape of problem as the "No tip for this" line in the Bugs list above; run both together next time. Row
  **W2-R5**. **Tried again 2026-09-18 with Half-Life 2 running, blocked:** the right question (one the notes
  genuinely do not cover) was ready to send, but the same Ask-box freeze as the three-star focus entry above
  stopped it from going out. Evidence `workshop:test-evidence/plan61-W2-R5-hl2-retry.json`. **And again at
  12:50, still blocked:** Half-Life 2 had dropped off the Recent Games row so the launcher refused to start
  it, and the pinned test sentences had stopped showing by then anyway. Evidence
  `workshop:test-evidence/plan61-W2-R5-hl2-retry2.json`. On 2026-09-19 the maintainer played Half-Life 2 once
  more, so it is back on the Recent Games row and this row can run in the next Deck block.
  **Run again 2026-09-19, still owed:** the warning line finally showed up, for the first time, on a
  Half-Life 2 question the notes genuinely do not cover — real progress. But its wording is not exactly what
  was asked for, and a note card naming three notes appeared underneath it at the same time, which
  contradicts the line's own claim that nothing close was found. See the "no close match" Bugs entry above
  for that contradiction. Evidence `workshop:test-evidence/plan61-W2-R5-hl2-retry3.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Down did nothing for the whole time an answer was arriving

- ★ `[ask]` `[focus]` **Down did nothing for the whole time an answer was arriving** — **VERIFY, fixed
  2026-09-20.** Press Ask, and the D-pad ring lands on the question box, now emptied. Pressing Down did
  nothing at all until the answer finished, though Right kept working the whole time, reaching the
  Ask-mode button and then Stop. The Ask button greys out while a question is being answered, and Down was
  written to do nothing in that window on the idea that nothing else was live — but the Stop button is
  live then, and is exactly what a person wants to reach. Down now goes to Stop instead. Row
  **ASKBAR-DOWN-TO-STOP-01**, not yet run on the Deck. Evidence
  `workshop:test-evidence/plan62-askbar-control-before-send.json`,
  `workshop:test-evidence/plan62-ASKBAR-FOCUS-TRAP-reproduced-after-send.json`,
  `workshop:test-evidence/plan62-ASKBAR-FOCUS-TRAP-after-answer-finished.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The UI size setting barely changes anything

- ★★★ `[ui]` **The UI size setting barely changes anything** — **VERIFY, fixed 2026-09-21 (plan 63, commit
  `03bfc02`).** The size slider had three stops — Handheld, Desktop, Couch — and Desktop drew exactly the
  same size as Handheld, so moving the slider between those two changed nothing at all. That stop is gone;
  two stops remain, and Couch is the one that visibly does something (about nine pixels taller chat rows).
  Anyone whose saved setting says Desktop now opens on Handheld instead, with no visible change, since the
  two were always the same size. The automatic option's own on-screen words were also wrong — it said it
  picks the best size from your display, which it cannot, since the plugin always sits in Steam's narrow
  side panel whatever screen is plugged in; it now says plainly that automatic can only apply Handheld.
  **The automatic option itself was deliberately left in place:** removing it reaches about fifteen files,
  including settings code another lane changed the same night — bigger than the maintainer's own words,
  "cut the choices to what is real, not the full wiring job." Whether automatic should go too is still
  theirs to say. The 351 sizes that still do not scale are untouched, as instructed. Owed on the Deck: open
  Settings, turn automatic off, confirm the slider snaps between exactly two stops and never shows Desktop.
  Evidence `workshop:test-evidence/plan62-UI-SIZE-outside-handheld.json`.

*Moved out of the roadmap on 2026-09-22, superseded by the current summary there.*
## D-pad focus is trapped inside the expanded Session context panel

  - **Root cause, confirmed by reading with the recording as evidence.** `focusAnyContextChipLadder` took the **first** `.bonsai-chip-ladder` in the document. Its own comment asserted that would always be the transcript's inline ladder, "even when the session context strip's own ladder (same class) is also mounted further down" — true only while *Show details* is open. In the recording it is **closed** (the button reads *Show details*, not *Hide details*, at 0:08–0:16), so no inline ladder is mounted at all and the strip's ladder is the *only* match. The strip header's `onMoveUp` ([MainTabChatTranscript.tsx:814](../src/components/MainTabChatTranscript.tsx#L814)) routes through that helper, so every Up press at the header threw the ring back down into the strip. A closed loop: ladder → rows → header → ladder.
  - **Second, independent half.** The strip renders `ContextChipLadder` bare ([SessionContextStrip.tsx](../src/components/SessionContextStrip.tsx)) with neither `onMoveUpFromLadder` nor `onMoveDownFromLadder`, while the transcript's copy has always passed both ([MainTabChatTranscript.tsx:438-439](../src/components/MainTabChatTranscript.tsx#L438-L439)). The ladder owns `onMoveUp` for chip stepping and delegates to `onMoveUpFromLadder` at chip 1 ([ContextChipLadder.tsx:133-140](../src/components/ContextChipLadder.tsx#L133-L140)) — absent, that returns `false` and the press dies there. Either half alone would trap the ring; both were present.
  - **FIXED 2026-08-23** (code + unit tests, **no on-Deck confirmation yet**). `focusAnyContextChipLadder` now skips any ladder inside `.bonsai-session-context-strip` via `closest()`, and returns `false` rather than a wrong target when only the strip's ladder exists — letting the caller's fallback chain (`focusContextHint` → `focusReplyUtilityRow`) do its job. The strip's ladder now gets `onMoveUpFromLadder` pointing at the row list above it (new `focusLastSessionContextRow`), falling back to the strip's own `onMoveUp`. Four regression tests in [liveTurnFocusGraph.test.ts](../src/utils/liveTurnFocusGraph.test.ts) cover both ladders mounted, only the strip's mounted, and the row target.
  - **Steps to verify on-Deck:** ask anything, leave *Show details* **collapsed**, expand **Session context**, D-pad down into the chip ladder inside it, then hold Up. The ring must climb out through the turn rows and the header and land on *Retry* / *Show details*. Repeat with *Show details* **open** — the ring must reach the transcript's own ladder on the way, not skip to the panel.

## Superseded originals — the Bugs entries as they read before the 2026-08-27 rewrite

The roadmap now carries a plain-language summary of each of these. The originals are kept
verbatim because several carry measurements, ruled-out leads and reproduction steps that would
otherwise have to be re-derived — in particular the spoiler-fence entry, whose *when* half was
proven at the prompt rather than from the screen, and the entity-extraction gaps closed alongside it.

Where an entry has since been fixed and verified, its writeup is in
[archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md) instead.

- ★★ **Ordinary phrases attach game cards** — **PARTIAL, D28 option 2 implemented 2026-08-23.** With a game running in Strategy mode, questions unrelated to the game still get cards stapled on: *"one sentence"* → Praetorian, *"thank you very much"* → Nitra, *"what time is it"* and *"please repeat that"* → three cards each (Deck, corpus `2026.08.22`, DRG Survivor running). This is the regression direction **KB-SPELLING-01** says must not happen, but **not for the reason that row predicts** — the British-spelling exemption set is innocent, the query is not expanded and the card scores `bm25=0.00`. Hybrid on/off splits the blame: the new vector recall pass (`bf16b35`) supplies the card alone for two of the four, while the other two attach on the keyword half by itself — so the Strategy explicit-route floor of **1.0** is the underlying cause and the vector recall widens it. Invisible to `kb_eval_v2`, because every approved question is a real question about a real game. **[D28](../audit/maintainer-decisions-archive.md#d28--ordinary-phrases-attach-game-cards-how-hard-should-the-floor-be) locked 2026-08-22: option 2 — give the vector half its own floor, separate from BM25's.** The precondition cleared the same morning (D23 landed in `e606b82`), so the floor is tuned once against one baseline. `BM25_RELEVANCE_FLOOR` stays at 1.0 as instructed (raising it pushes against D25). **The floor is kept at 0.515 on the maintainer's call 2026-08-23, and the overlap behind it is filed as its own backlog entry — *Card relevance needs a second signal*, Knowledge base lane. Do not retune this number again; see the correction note under [D28](../audit/maintainer-decisions-archive.md#d28--ordinary-phrases-attach-game-cards-how-hard-should-the-floor-be).**
- ★★ **Focus inside the answer bubble lands on text that does nothing** — **PARTIAL — code fix landed 2026-08-23, on-Deck confirmation owed. Originally OPEN, found 2026-08-22** from the same recording. Stepping the D-pad through a finished reply parks the focus ring on non-interactive prose — the *"Here's the lowdown:"* line inside the answer, and the raw JSON block under *Full transparency snapshot* — before reaching real controls. Two consequences: the user presses A on something inert and nothing happens, and the reachable-control count is inflated so a genuinely unreachable control (the spoiler fence above) looks like it is merely further down the list. Likely `answerStopRegistry` creating stops on text nodes; that file's own header says it handles stops *"other than the masked-spoiler diversion, which stays in `spolierFenceRegistry` and runs first"* — worth checking whether "runs first" still holds. **Research alongside the spoiler bug — same subsystem, and a fix to either can move the other.** **Checked 2026-08-23: "runs first" still holds** — `handleAnswerBubbleMoveDown` still checks `findUnvisitedSpoilerFenceInView` before the `orderedAnswerStops` walk ([answerBubbleNavigation.ts:197-220](../src/utils/answerBubbleNavigation.ts#L197-L220)), unchanged. That rules out ordering as the cause. **Every paragraph being its own D-pad stop is Phase B's intended behavior** (2026-08-07, "every section of a streaming answer is a D-pad stop"), not itself a bug to undo — the actionable part of this report is the same `<pre>`-wrap defect fixed on the row above, which is why Down was falling through past the fence to plain prose instead of diverting. The *"raw JSON block"* half of this report is not conclusively identified — the Ask diagnostics dump is reachable and does toggle on A, so it may instead describe `ContextChipLadder`'s own `devJson` panel, which has no `onActivate` by design (a read-only info display, not a control) and was not touched. **2026-08-26 — re-checked on device by script.** The prose-stop half does **not** reproduce as a defect: a 10-step D-pad walk through a finished Strategy reply produced exactly one prose stop (the turn's own question echo) before reaching *Helpful*, which is the Phase B behaviour this entry already says is intended, not an inflated count. The *raw JSON block* half was not observable on this turn — no `devJson` panel was mounted — so that half stays unverified rather than cleared. **What does still stand is the second consequence:** the reachable-control count is only honest if every control is reachable, and the spoiler fence above is confirmed still unreachable on this same build, so a user stepping this reply genuinely cannot get to it. Tracking that on the row above; this row's own actionable part is now down to the unverified JSON-block half. Original note: On-Deck re-check owed once the fence fix is confirmed, to see how much of the remaining walk-through-prose feeling is left.
- ★ **An Ask that completes on the start call loses its branch picker and checklist** — **OPEN, found 2026-08-27** while writing the STRAT-CHECKLIST-01 test, which failed against this path before being moved onto the polled one. `onAskOllama` has a fast path for a `start_background_game_ai` that returns `completed` outright; it hand-builds the terminal status rather than passing the RPC's own payload through, and that literal hardcodes `strategy_guide_branches: null` and **omits `strategy_checklist` entirely** ([useBonsaiAskOrchestration.ts:1120-1141](../src/hooks/useBonsaiAskOrchestration.ts#L1120-L1141)). So on that path neither panel can ever appear, whatever the model emitted. [Detail](#an-ask-that-completes-instantly-loses-its-branch-picker-and-checklist).
- ★★★ **D-pad focus is trapped inside the expanded Session context panel** — **Found on-Deck by the maintainer 2026-08-23** (`recordings/DeckRecord_20260823_170847_game.mkv`, Batch A on Deep Rock Galactic: Survivor). With **Session context** expanded, focus enters the panel and never leaves: *Helpful*, *Not really*, *Retry* and *Show details* above it are all unreachable, and the only way out is to close the panel. **Worse than the bug it came from** — the entry above turned a one-way chip carousel into a one-way *panel*.
- ★ **The active chip in *Show details* is hard to identify — no focus ring, and "Chip 1 of 6" is easy to miss** — **OPEN, filed by the maintainer 2026-08-23** from the same session (`recordings/DeckRecord_20260823_171325_game.mkv`, *Chip 6 of 6* on screen). Stepping the chip carousel changes which chip's body is shown below, but nothing on screen makes the current chip obvious: the pager reads *Chip N of 6* in 10px `#8fa6bd` ([ContextChipLadder.tsx:169-171](../src/components/ContextChipLadder.tsx#L169-L171)) above the chip row, and the active chip is distinguished only by 11px vs 10px text and a tier-colored fill ([ContextChipLadder.tsx:200-208](../src/components/ContextChipLadder.tsx#L200-L208)). **There is no focus ring on the chip at all** — the ladder is a *single* `Focusable` that handles Left/Right/Up/Down internally, so Steam paints its ring on the whole ladder container and never on the selected chip. The user has to read a small grey counter to know what they are looking at. **Not a navigation failure** — stepping works; this is purely about knowing where you are. **Fix lean:** give the active chip a real selected treatment (border weight or an outline that reads at 300px, per [design-language.md](../design-language.md)) rather than growing the pager text; the chips are already tier-colored, so the selection cue must not be another color. Check it against a 6-chip ladder where several chips are `credited` and already carry the attribution accent border.
- ★ **Question Overlay Alignment Drift** — **OPEN.** 3-line question overlay has minor horizontal spacing mismatch vs native `TextField` internals. **Second symptom captured 2026-08-22** (`screenshots/DeckCapture_20260822_164957_game.png`, red arrow): in the empty Ask field the **caret sits left of where the placeholder text begins** — it renders immediately after the AI-character avatar, with a visible gap before *"Describe the level, boss, or puzzle you're stuck on."* — so the caret does not mark where typing will actually start. Probably the same root cause as this row and as **ASK-CARET-CHAR-01** in [testing.md](../testing.md) (caret behaviour with the AI character avatar present, which is exactly the configuration in the capture); check whether all three are one bug before fixing them separately. Per [design-language.md](../design-language.md), measure on device — a screenshot cannot show which element owns the offset.
- ★ **`KB-NEWTITLE-01` is used as the ID for two different QA rows** — **OPEN, found 2026-08-22; decision locked same day as [D30](../audit/maintainer-decisions-archive.md#d30--which-of-the-two-kb-newtitle-01-rows-keeps-the-id).** In [testing.md](../testing.md), *"KB reaches a title named in the question (D19)"* and *"Every corpus title has cards"* both carry `KB-NEWTITLE-01`. They test different things. **The call:** the D19 row keeps the ID; *Every corpus title has cards* becomes **`KB-COVERAGE-ALL-01`** — it is cited nowhere outside its own table row, so the rename breaks no live reference. Fix the stale "119 sections" in that row in the same edit (it is **133** as of corpus `2026.08.22`).
- ★ **Two different decisions are both filed as D19** — **OPEN, found 2026-08-18; decision locked 2026-08-22 as [D31](../audit/maintainer-decisions-archive.md#d31--which-of-the-two-d19s-keeps-the-number): the live one keeps D19, the superseded corpus-licence one becomes D19b.** [maintainer-decisions-locked.md](../audit/maintainer-decisions-locked.md) uses **D19** twice: the corpus licence question (*mixed CC BY / BY-SA in one file*, superseded by D20 on 2026-08-14) and *Can you reach the strategy corpus without the game running?* (locked 2026-08-17). A reference reading "see D19" is ambiguous, and the live one is cited by the ★★ *You cannot ask about a game unless it is running* bug — so the risk is implementing against the wrong lock. **Not fixed in passing on purpose:** renaming either breaks references in roadmap.md, the bug list and the decision file's own index, so it is a maintainer call which number moves. A collision note is in place meanwhile. Prior art for the hazard: D21 carries its own numbering note because commit `e049ace` cited it as D18.
- ★★ **The spoiler fence on a no-story game is question-dependent, and it now lands mid-reply** — **PARTIAL — the "when" half fixed 2026-08-23, the "where" half still open; found 2026-08-22** across one screenshot and three recordings, all Deep Rock Galactic: Survivor, Strategy mode, corpus `2026.08.22`, same session and same model (`gemma4:e2b-it-qat`). Distinct from the false-positive row below, which is about the fence appearing at all; this is about **when** it appears and **where** it lands, and the two observations point away from "the model is just flaky".
  - **This bug is two bugs, and they belong in different places.** *When* the fence appears is backend prompt wording, traced above, and needs no device. *Where* it lands — mid-reply rather than trailing — is unexplained and is about how a reply is segmented, so it sits with the answer-bubble focus bugs above: the fence is a focus stop as well as a render decision, and `prepareStreamMarkdown` decides both. **The fence-rate-per-question measurement is now optional for the first half and still worth running for the second.**
  - **The "when" half — fixed 2026-08-23.** The third arm of `_strategy_spoiler_low_risk_addendum` (`py_modules/backend/services/ollama_prompts.py:297-301`) now carries the same explicit "do NOT wrap ... in `bonsai-spoiler` fences" instruction the other two arms already had, tied to the title already being known `low_narrative`. Covered by a new unit test (`test_strategy_spoiler_policy_low_risk_genre_with_no_entity_still_forbids_fencing` in `tests/test_ollama_service.py`); **not re-run on the Deck**, so the placement half (mid-reply vs. trailing, still out of scope — belongs with the answer-bubble focus bugs above) and any residual on-device fence rate still need on-Deck confirmation. Offering to pin the three original questions (*"how do i deal with the exploders"*, *"what is red sugar for"*, *"how do i beat the twins"*) as frozen test chips for that check.
    - **The regression this row's QA warned about has happened. `how do i beat the twins` now fences, and it did not on 2026-08-22.** On-Deck 2026-08-23 (`recordings/DeckRecord_20260823_175825_game.mkv`). § 3 of the QA plan named this exact outcome as *"more serious than #5 failing"*, because #6 is the control that was clean before the fix. `Spoiler risk: low` on the chip, and it fenced anyway. **The fence lands mid-reply** — between the opening line and the tactics — which is the first on-device evidence for the still-open "where" half below.
    - **The fence hides almost nothing.** The fenced block and the plain text immediately under it give the same advice twice: fenced *"splitting your fire evenly between them… keep both of 'em busy so they can't focus on healing"*, then in the clear *"Split the firepower evenly… Keep both of 'em busy so they can't focus on healing when you hit that gap."* Only one detail is fence-only (health bars drifting apart during the immune window). So the block is not merely a false positive, it is self-defeating — the user reveals it to read what is already on screen.
    - **A real extraction gap, found while investigating — but NOT proven to be the cause.** The two prompts differ in exactly one place. For *exploders* the prompt says *The user asked about **"Exploder"*** — the card's own title, resolved by the gazetteer. For *twins* it says *The user asked about **"twins"*** — the raw word the user typed, because `_match_known_entity` ([ollama_prompts.py:198-215](../py_modules/backend/services/ollama_prompts.py#L198-L215)) requires the **whole** card name to appear in the question, plus at most one trailing `s`. *"exploders"* is `Exploder` + s, so it resolves; *"twins"* is a **suffix** of `Dreadnought Twins`, and *"dreadnought"* never appears in the question, so the match fails and the phrasing-pattern fallback returns the bare noun. **Retrieval was fine either way** — `boss: Dreadnought Twins` was ranked first in the attached cards. This is a genuine partial-name defect worth fixing on its own: any card whose title has more words than the user typed resolves to the user's word instead of the card.
    - **Determinism established on-Deck 2026-08-23: it fences every time.** The maintainer ran *"how do i beat the twins"* three more times. The trace shows **four consecutive runs, all fenced, all with the identical entity string `"twins"`** — so this is not the turn-to-turn variance the row previously recorded, and the partial-name gap goes from "a lead" to the prime suspect with nothing else on the table.
    - **Extraction gap FIXED 2026-08-23** (`_match_known_entity`, [ollama_prompts.py](../py_modules/backend/services/ollama_prompts.py)). When no full card title appears in the question, it now falls back to the card's **head noun** — trailing word spans only, so *"twins"* resolves `Dreadnought Twins` while *"dreadnought"* resolves `Glyphid Dreadnought`, and it returns the **card's full title** rather than echoing the user's abbreviation. Verified against the exact card sets the trace recorded: `twins` → `Dreadnought Twins` (was `twins`), `exploders` → `Exploder` and `red sugar` → `Red Sugar` both unchanged, and `spitters` → `Acid Spitter` newly resolves as a free side-effect.
      - **The fallback is narrow on purpose, because over-matching here is a safety regression rather than noise** — naming an entity is what *unfences* it (spoiler-constitution rule 7), so a wrong match unfences real spoilers on a story title. Guards: it runs only when nothing matched in full; trailing spans only; minimum four characters; and a generic-head blocklist so *"how do i beat the boss"* reaches **nothing** even when a `Water Temple Boss` card is attached. A card whose entire title is a generic word (DRG's `Classes`) still matches exactly, through the full-title pass that runs first. Six new tests in `tests/test_asked_entity_extraction.py`, including the safety direction; full suite green (834).
      - **This is NOT yet shown to stop the fence.** It fixes a defect that is real on its own merits and makes the prompt name the card the corpus actually supplied. Whether the model then keeps twins tactics in plain text needs the same four-run repeat on device after deploying. **If it still fences with the entity reading `Dreadnought Twins`, the cause is prompt wording, not extraction** — and that is worth knowing, because it is the remaining hypothesis.
    - **CONFIRMED on-Deck 2026-08-23 — the "when" half holds for `exploders`, proven at the prompt, not just the pixel.** *"how do i deal with the exploders"* — the exact question that fenced on **both** 2026-08-22 captures — answered in **plain text with no fence at all** (`recordings/DeckRecord_20260823_173947_game.mkv`). The Desktop ask trace shows every link in the chain working: the extraction gap is closed (*"The user asked about "Exploder""* appears in the built prompt, so `deal\s+with` now matches), the low-risk arm fires with its new instruction (*"Reserve `bonsai-spoiler` only for hidden narrative twists, endings, or secret unlock paths — not standard boss move-sets or wave tactics"*), and the raw model output contains **no `bonsai-spoiler` fence** — so this is the prompt fix working, not a lucky generation. Three cards attached (`Exploder`, `Acid Spitter`, `Mactera`), and the reply carries real card content (*"fragile"*, *"the blast chains"*) without fencing it. **The "where" half is untouched and stays open** — no fence was produced, so nothing tested placement.
  - **The two extraction gaps — closed 2026-08-23, separate commit.** `deal\s+with` added to `_ENTITY_VERB_FIRST_PATTERNS` (`ollama_prompts.py:110-115`); `_match_known_entity` (`ollama_prompts.py:194-210`) now allows one trailing "s" past a known card's name. Re-run against the desk trace: `extract_strategy_asked_entity("how do i deal with the exploders", known_entities=["Exploder", "Red Sugar", "Dreadnought Twins"])` now returns `"Exploder"` (was `""`); the other two questions were already fine and are unchanged. Both covered by new cases in `tests/test_asked_entity_extraction.py`; kept as a separate, smaller commit from the addendum fix on purpose, so the main fix does not depend on extraction succeeding for every phrasing.
- ★ **Strategy spoiler false-positive** — **PARTIAL.** Options 1+2+4 landed 2026-08-07. **Fixed 2026-08-15:** the mid-stream mask chip (R4) no longer flashes for a fence the turn already qualifies to unwrap — `prepareStreamMarkdown` now accepts an `unwrapOpenSpoilerFence` callback built from the same eligibility gate as the closed-fence unwrap, so a qualifying fence streams as prose from the first token instead of masking until it closes. **STRAT-SPOIL-DRG-01** on Deck remains — only the three ship-gate rows (DRG-01, DRG-01d, DRG-01b/c). **Reproduced on device 2026-08-22** (`screenshots/DeckCapture_20260822_164957_game.png`, corpus `2026.08.22`): *"how do i deal with the exploders"* on Deep Rock Galactic: Survivor came back with a *Spoiler — tap to show* block. **The classification is not the fault** — DRG is correctly `low_narrative` in both languages ([spoiler_title_profiles.py:18](../py_modules/backend/services/spoiler_title_profiles.py#L18)), and the prompt correctly carries the low-risk addendum telling the model *not* to fence routine boss/enemy guidance ([ollama_prompts.py:261-300](../py_modules/backend/services/ollama_prompts.py#L261-L300)). **The model fenced anyway.** So the real finding is that fencing on a low-narrative title is enforced only by asking the model nicely, with no post-check on the way out — and a survivor-style roguelike with no campaign is the clearest case where a fence is simply wrong. **Deep research owed:** whether a low-narrative title should strip `bonsai-spoiler` fences programmatically after generation rather than trusting prompt compliance, and what that costs on the titles where fencing is load-bearing. **See also the entry above** (2026-08-22): the fence appears to be **question-dependent** rather than random, and has started landing mid-reply — establish that before deciding whether stripping is the right fix, because a per-question cause would not need stripping at all. Detail: [04-strategy-spoiler-false-positive.md](../../../bonsAI-workshop/archive/04-strategy-spoiler-false-positive.md), [spoiler-constitution.md](../planning/spoiler-constitution.md). **Prompt-side cause fixed 2026-08-23 — see the two new sub-bullets on the entry above** ("The spoiler fence on a no-story game is question-dependent"); not yet re-confirmed on this specific Deck repro.
- ★★ **Focus ring consistency** — **PARTIAL.** `BonsaiModalScope` on portalled modals shipped; blanket `button.gpfocus` rule reverted (native Steam outline preferred). **Fix lean:** modal CSS reach + real `Focusable`s — see [gamepadAndPullModels.ts](../src/styles/sections/gamepadAndPullModels.ts).
- ★★ **Fullscreen pickers return you to the right tab, but not to the right control** — **PARTIAL (1/3 on-Deck); one opener root-caused and fixed 2026-08-30.** The chat-slot rename opener was landing focus on the tab strip for a specific, checkable reason: `focusOwnerById` resolves its target with `el.matches('.Panel.Focusable') ? el : el.closest('.Panel.Focusable')`, and the row registered its **outer wrapper**, a plain div — so `closest` walked UP to an ancestor container and focused that. Registering the row's own Focusable fixed it; verified on device with `gpfocus` (not `activeElement`) back on `.bonsai-chat-slot-row-focus` after Cancel. **Worth checking the other two openers for the same shape** — a registered element that is not itself `.Panel.Focusable` will always resolve upward. Prior state follows. **PARTIAL (1/3 on-Deck).** `modalReturnFocusRegistry` shipped; Models hub → Ollama and desktop-note → Main land on tab strip. **PICKER-FOCUS-01**; next step is instrumentation, not another guess.
- ★★ **Live Ask user bubble shows "…" after reopen** — **Code fix landed 2026-08-23, on-Deck verification owed.** Re-verified both readings on current code, not the 368-commit-stale copy an earlier attempt used. **The backend-is-silent claim was wrong.** `get_background_game_ai_status` ([main.py:2729](../../main.py)) does carry `question` at every stage: the pending write ([main.py:2648](../../main.py)) calls `pending_background_state(question=parsed_question, ...)`, which puts `question` in the dict ([background_request_state.py:42-64](../py_modules/backend/services/background_request_state.py)); the terminal write ([main.py:2441](../../main.py)) does `{**self._background_state, "status": terminal, ...}` — a spread that keeps `question` since it is never in the override list; and `_merge_partial_into_background_status` ([main.py:523](../../main.py)) only ever `dict(state)`-copies before adding streaming fields. **The real gap was the display side**, matching the second (non-stale) hypothesis: `applyBackgroundStatusToUi` in [useBonsaiAskOrchestration.ts](../src/hooks/useBonsaiAskOrchestration.ts) never called `setAskThreadDisplayQuestion` from its `pending` branch (~491-524) or its `completed` branch (~596-650) — only `setOllamaResponse`/`setLastExchange`. A remount mid-Ask starts `askThreadDisplayQuestion` at `""` because the survival snapshot is written only right before a nested-modal open ([useBonsaiPluginShell.ts:115](../src/hooks/useBonsaiPluginShell.ts) `captureSessionBeforeModal`), not on a plain QAM close — Decky gives the plugin no closing hook to capture on. Once blank, nothing ever refilled it, even after `lastExchange` had the right text. **Fix:** both branches now backfill `askThreadDisplayQuestion` — pending from `status.question`, completed from the already-resolved `q` — via `setAskThreadDisplayQuestion((prev) => prev || value)`, so it only fires while blank and can never clobber a caption (e.g. a preset's nicer wording) already on screen. Left [MainTabChatTranscript.tsx](../src/components/MainTabChatTranscript.tsx) untouched — another helper owns that file for the answer-bubble nav bugs. **Follow-on duplicate-bubble symptom, on-Deck 2026-08-22:** traced `lastExchange.question` through the broken-header path and found it was already correct there (set from `status.question`, independent of the blank live header), so the turn-archiving effect ([useBonsaiAskOrchestration.ts:434-447](../src/hooks/useBonsaiAskOrchestration.ts)) was archiving the right text the whole time in a static read of the code — could not locate a second, independent mechanism for the stacked duplicate by inspection alone, and could not reproduce it off-device. Left **OPEN pending on-Deck re-test after this fix**; plausible the fix above closes it too by removing the blank-header window, but that is unproven without the device. [Detail](#live-ask-user-bubble-shows-a-bare-ellipsis-after-reopen).
- ★★ **Live-turn transparency UI missing after successful Ask** — **OPEN, but the premise is now doubtful — retest before spending on it.** Filed as a blocker for **CONTEXT-LADDER-01**; on 2026-08-16 (build `6329577`, corpus `2026.08.16`) a live-turn **Show details** rendered the chip ladder cleanly on a Portal 2 Strategy Ask — 6 chips, no wrap fault, screenshot `DeckCapture_20260816_233808_game` — which is the opposite of this report. testing.md records that as "the CONTEXT-LADDER-01 blocker did not materialise" on the **KB-COVERAGE-01** row. Either it was fixed in passing or the original was environment-specific. **Next step: re-run CONTEXT-LADDER-01 on Deck and either close this or capture the conditions that reproduce it** — do not re-open an investigation on the old description.
- ★★ **Main tab answer D-pad scroll choppy / multi-line jumps** — **OPEN — re-measure first.** Phase B (2026-08-07) made every answer section a D-pad stop; scroll-step is fallback only. **STREAM-09**, **D-PAD-SCROLL-02** in [testing-manual.md](../testing-manual.md).
- ★★ **Feedback and Retry are unreachable after a normal Ask** — **PARTIAL — code fix landed 2026-08-23, on-Deck confirmation owed. Originally OPEN, found 2026-08-23 by the maintainer** (screenshot `DeckCapture_20260822_231338_game.png`: completed *what time is it* Ask on Left 4 Dead 2 shows *Show details* and diagnostics but no thumbs row). The *Was this helpful?* row, **Retry**, and the refinement chips render only when the **live** turn is the expanded one ([MainTabChatTranscript.tsx:576-585](../src/components/MainTabChatTranscript.tsx#L576-L585)), and the archived-turn branch passes `showFeedback: false` with no `onRetry` on purpose ([MainTabChatTranscript.tsx:397](../src/components/MainTabChatTranscript.tsx#L397) — "Feedback, Retry and refinement chips stay live-only"). But after every completed Ask the slot reload finds no pending question and expands the **newest archived turn**, not live ([useChatSlots.ts:57](../src/hooks/useChatSlots.ts#L57)) — so on the normal path the whole action row is dead code. **The one path that shows it is itself a bug:** the background-rehydration reopen (the `…` entry above) restores the answer into live state without the archive-and-swap, which is why thumbs appeared only after closing the QAM mid-thinking (`DeckRecord_20260822_200436_game.mkv`). Same family as the 2026-08-17 *Show details* regression, which was fixed by teaching the archived branch to render that one control — feedback, Retry and the chips were left behind. **Fix lean:** either wire feedback/Retry through the newest archived turn (rating must land on the exchange it belongs to), or keep the live turn expanded after completion; pick one, do not split the difference per control again. **FIXED 2026-08-23** (frontend-only, code check + unit tests, no on-Deck confirmation yet): took the first option. The archived-turn branch now renders feedback/Retry/refinement chips when it is the newest archived turn, isn't mid-Ask, and `lastExchange?.answer` is non-empty — same gate the live branch used, moved onto `lastExchange` (the most recently completed exchange) rather than onto whichever turn happens to render as "live" ([MainTabChatTranscript.tsx](../src/components/MainTabChatTranscript.tsx)). `onRate`/`onRetry`/`onChip` still go through the same `lastExchange`-keyed handlers the live branch always used, so a rating lands on the exchange it belongs to. Older archived turns keep the existing details-only row.
- ★★ **Token streaming reveal is chunky under game load** — **OPEN, measured 2026-08-22.** STREAM-REVEAL-01 (2026-08-04) measured the reveal *smooth* on Deck and downgraded risk R3 in [05-token-streaming-review.md](../../../bonsAI-workshop/archive/05-token-streaming-review.md), but that run left **STREAM-11** open: frame cost under game load unverified. New capture with Ship of Harkinian running (`recordings/DeckRecord_20260822_201647_game.mkv`, *what should i keep in my bottles*, `gemma4:e2b-it-qat`, streaming on): `freezedetect` over the answer region shows the text **fully static for stretches of 3.2s, 2.3s, 2.1s, 3.9s and 3.7s** during the first ~18s of streaming, with visible updates only in brief bursts between them — the opposite of the designed drip (backend flush 120ms, frontend poll 150ms, RAF reveal). The final ~10s update every 0.3–1s, so cadence improves as generation goes on. **The video cannot separate token arrival from render:** gaps this long mean either Ollama produced nothing for seconds under GPU contention with the game, or the poll/reveal pipeline stalled after catching up. **Next step is instrumentation, not code:** log poll-delivery timestamps and reveal-paint timestamps on-Deck under game load and diff the two series — whichever side owns the gaps owns the bug. STREAM-REVEAL-01's smooth result stands only for the idle-Deck case and must not be cited against this.
- ★★ **Model routing try-order modal focus + chrome** — **OPEN (deferred polish).** `ModelRoutingOrderModal` D-pad lands on leaf Up/Down; chrome mismatches other fullscreen pickers. Screenshot `DeckCapture_20260730_144925`.
- ★★ **Strategy live-turn D-pad graph skips branches/feedback** — **OPEN.** Verify **MICRO-04** on Deck.
- ★★★ **AppID collision: OoT/SoH seed row used the real Stardew Valley AppID** — fixed 2026-08-21; **KB-APPID-01** Open (on-Deck). `data/kb/strategy_seed.json` game_id 1 carried `app_id: "413150"`, which is Valve's actual Stardew Valley AppID. Reproduced before the fix: a Stardew Valley session asking *"how do i make more money on my farm"* attached **three Ocarina of Time cards**, and `resolve_title_spoiler_profile` returned `protect_progression` — so a Stardew player also inherited Zelda's progression fencing. The Phase 4 cards made it worse by eight cards before this was fixed. **The prerequisite the earlier note asked for already existed:** the name tables added for D19 on 2026-08-19 protect both *Ocarina of Time* and *Ship of Harkinian* without an AppID, so removing 413150 costs no fencing. Now `app_id: null` with `igdb_id: "emudeck-oot-n64"` — the same shape State of Emergency already used, and required by the schema's `app_id IS NOT NULL OR igdb_id IS NOT NULL` check — plus the canonical title added to the alias table so a running session still resolves by name. **The eval fixture was the one real blocker and measurement dissolved it:** the 13 `kb_eval_v2` rows keyed by the borrowed AppID became `shortcut` rows, and **every arm on every split scored identically to the decimal** before and after — keyword, vector-only, rerank-only and RRF, tune and holdout, compat and strategy. The rows test what they always tested. Four TypeScript tests used 413150 as a stand-in for *any* narrative title and were repointed to Red Dead Redemption 2; they kept passing after the change for the wrong reason, which is the failure mode CLAUDE.md rule 6 names.
- ★★★ **Character picker: focus ring invisible, D-pad does not move** — **OPEN (selection fixed).** Modal uses `querySelector` focus helpers — fix CSS reach first, then registered-owner pattern. Blocks AI-character on Deck. [CharacterPickerModal.tsx](../src/components/CharacterPickerModal.tsx).
- ★★★ **Fullscreen picker D-pad edge-escape (audit)** — **OPEN.** Audit Pull Models, Character picker, models hub, other `showModal` pickers for below-list / above-list escape.
### The raw JSON inside a reply — measured 2026-08-28

**What the report said, and what was actually there.** The entry *"Focus inside the answer bubble
lands on text that does nothing"* named two things: prose stops, and *"the raw JSON block under
Full transparency snapshot"*. Both were checked on device against a byte-identical bundle
(`md5 6e6e200aa84b8eabdbaa3cf9ad5e589a` on host and Deck).

- **Prose stops are not a defect.** A finished Strategy reply produced three of them, one per
  answer section, which is exactly what Phase B (2026-08-07) set out to do. This repeats the
  2026-08-26 result on a different reply, so the question is settled.
- **The Developer chip's JSON is not a stop.** With *Show details* open and the strip stepped to
  *Chip 5 of 5*, the `dev_json` `<pre>` mounts (181px, `overflow: auto`) but its nearest focusable
  ancestor is the chip strip itself (`tabindex="-1"`, holding `gpfocus`). The ring stays on the
  strip. That half of the report is closed as **does not reproduce** — the location named in it is
  wrong.
- **A different raw JSON block does reproduce, and it is worse**, because it is inside the answer
  the user is reading. Walking down the reply, the ring landed on
  `{"title":"General Deck Performance Tip","items":[{"id":"1","label":"Check Power Mode",…}]}`
  rendered as a visible code block (238×107px). It is a real stop —
  `bonsai-answer-stop Panel Focusable tabindex="0"` — and A on it did nothing
  (`moved: false`, panel labels unchanged before and after).

**Cause, from the log rather than from reading code.** The plugin log for that turn reads
`ask_ollama: strategy fences branch_marker=False branch_parsed=False branch_options=0
checklist_marker=True checklist_parsed=False`. The model emitted a checklist fence with **one**
item; `_normalize_checklist_payload` requires two
([strategy_guide_parse.py:29](../py_modules/backend/services/strategy_guide_parse.py#L29)), so
`_extract_checklist_fence` returns `(text, None)` — **the original text, fence and all**. Nothing
downstream removed it, so it rendered as a markdown code fence
(`pre.bonsai-md-fenced-pre`, `language-bonsai-strategy-checklist`) and picked up an answer-stop
wrapper like any other section.

**Why only the checklist had this hole.** The branch path has had
`hide_incomplete_strategy_branch_fence` since the picker shipped, for exactly this case: log the
rejection, then take the fence out of the display text. The checklist path never got the twin.

**The fix** is that twin, plus the matching warning log line. It differs in one way on purpose: it
keeps whatever follows the closing fence, because the prompt asks for the checklist *after* the
coaching prose, so a tail is model drift and not payload.

**Proof on the deployed code, not on a local copy.** The reply's exact payload was run through the
Deck's own installed parser after the reload:

```
checklist parsed: False
BEFORE hide - fence still visible: True   raw json still visible: True
AFTER hide  - fence still visible: False  raw json still visible: False
AFTER hide  - text the user reads: 'Alright, listen up! Here is the deal.'
```

**Still owed:** one sighting on device of a live reply where the model emits an under-sized
checklist. The marker to look for is the new
`ask_ollama: strategy checklist fence present but did NOT parse` warning — when it appears, the
reply above it must contain no JSON.

### Fullscreen picker edge-escape audit — run 2026-08-28

Every press below was a real controller press through the bridge board, against a byte-identical
bundle (`md5 6e6e200aa84b8eabdbaa3cf9ad5e589a` on host and Deck). The test for each picker was the
one the roadmap asked for: from the first control press **Up**, from the last press **Down**, and
see whether the ring leaves the list or sticks.

| Picker | Top edge | Walking down | Bottom edge | Verdict |
|---|---|---|---|---|
| AI character | holds on *Random* | through every character column, the custom field, then **OK** | holds on **OK** | **pass** |
| AI models hub (also where *Browse models* goes) | holds on the *Policy* tab | filters, chips, model rows, then **Pull selected** | holds on **Pull selected** | **pass** |
| Text / vision try order | holds on the first *Up* button | **reorders the list and drops the ring** | reaches the footer only after the item is dragged to the bottom | **fail** |

**On the two passes.** "Holds" is not the same as "traps". In both, the first control is the top of
the modal and there is nothing above it to reach, and the last control is **OK** / **Pull selected**
with **Cancel** one press to the right. Nothing is stranded, so both are closed. Worth noting the
footers are two-wide: a down-only walk reports the left button and misses the right one, which is
the same shape as the 2×2 reply-actions grid and should not be filed as a half pass.

**On the failure.** [ModelRoutingOrderModal.tsx:139-153](../src/components/ModelRoutingOrderModal.tsx#L139-L153)
binds each row's `onMoveUp` / `onMoveDown` to *reorder the model*, then calls
`rowRefs.current[index ± 1]?.focus()`. So on a controller:

- **Down does not move the highlight.** It moves the *model*. Measured: the order began
  `gemma4, qwen2.5:1.5b, qwen3.5:4b, nomic` and after three Down presses read
  `qwen2.5:1.5b, qwen3.5:4b, nomic, gemma4`. A user scrolling to read the list rewrites it.
- **The ring then disappears.** After each reorder, `document.querySelectorAll('.gpfocus').length`
  was **0** across every Steam view, with `document.activeElement` back on `BODY`. The `.focus()`
  call is a DOM focus, which is the thing [AGENTS.md § The Steam Deck focus graph](../../AGENTS.md#the-steam-deck-focus-graph)
  says does not move Steam's ring — so the row moves out from under the ring and nothing picks it up.
- **B stops working while the ring is gone.** Three B presses in a row did not close the modal;
  the first two went into re-acquiring focus. This is the "picker you cannot leave" case the audit
  was written to find, and it is worse than sticking, because there is no highlight to tell you
  where you are.
- **The only exit downward is to finish the job.** Once the item reaches the last row,
  `onMoveDown` returns `false`, Steam yields to the parent, and the ring lands on *Reset to
  defaults*. Confirmed.

Nothing was saved: `Cancel` was used to close, and `text_model_routing_order` /
`vision_model_routing_order` both read `[]` on disk afterwards, unchanged. The same component
serves the vision order, so the vision list has the same defect without needing a second run.

**Also re-confirmed in passing:** closing the models hub put the ring back on the **tab strip**,
not on the button that opened it — **PICKER-FOCUS-01**, exactly as recorded on 2026-08-04.

### D36 option 1, implemented and confirmed — 2026-08-28

**The change.** Each row's `onMoveUp` / `onMoveDown` handlers are gone, along with the
`rowRefs` + `.focus()` calls they used. Reordering stays where it already worked: the **Up** and
**Down** buttons on each row, pressed with A. The body copy changed with it — *"Move up/down to set
try order"* was ambiguous once the D-pad stopped reordering, and now reads *"Use a row's Up and Down
buttons to set the try order."* A comment on the row records why the handlers must not come back.

**Confirmed on device**, real presses, bundle hash matched host and Deck (`fc91a526…`):

| Check | Before | After |
|---|---|---|
| One press of Down | model moved, order rewritten | highlight moves to the next row, order unchanged |
| Ring after that press | `gpfocus` count **0**, `activeElement` on `BODY` | ring owned, on the next row's button |
| Reaching the footer | only after dragging the item to the last row | three ordinary presses to **Reset to defaults** |
| Up from the first row | held | holds — nothing above it, no trap |
| Reordering still works | — | A on a row's **Down** moved `gemma4` below `qwen2.5:1.5b` |

Nothing persisted: closed with **Cancel**, and `text_model_routing_order` /
`vision_model_routing_order` both still read `[]` on disk.

**Two things the confirmation run turned up, neither of them caused by this change.**

- **Pressing a reorder button costs one dead press.** After A on **Down**, `gpfocus` count is 0 —
  the row's DOM node moves when the list reorders and Steam's ring does not follow it. The next
  press re-acquires, and lands on the moved model's own button, which is where you would want it;
  the cost is one press that appears to do nothing. This is pre-existing on those buttons, not new,
  but it is more visible now that they are the only way to reorder. A candidate fix exists — the
  focus-graph rule allows a plain `focus()` *within* one container, and both buttons are inside the
  list — but it needs its own measurement, so it is not bundled here.
- **B does not close this modal, from anywhere in it.** Measured from a row button and again from
  the footer: three presses, modal still open. An earlier note in this file said B was blocked only
  while the ring was lost — **that was wrong**, and is corrected here: B has never worked in this
  picker. The cause is that `ModelRoutingOrderModal` renders `BonsaiModalScope` with bare divs and a
  hand-rolled footer, while every picker that *does* close on B wraps its content in Decky's
  `ConfirmModal` — `OllamaModelsHubModal.tsx:127-128` (`strTitle="AI models"`),
  `PullModelsModal.tsx:1092`, `CharacterPickerModal.tsx:462`. That single difference also explains
  the long-standing *"chrome does not match the other full-screen pickers"* entry, so moving this
  modal onto `ConfirmModal` closes both at once, against a working in-repo example.

### The five-item sweep — 2026-08-28

All of it on hardware, real controller presses, bundle hash matched host and Deck (`9aa7661e…`).
The device was left as it was found: token streaming back **on**, both routing orders still `[]`.

**1. B now closes the try-order picker.** `ModelRoutingOrderModal` was the only fullscreen picker
rendering bare content inside `BonsaiModalScope` instead of wrapping it in Decky's `ConfirmModal`,
which is where B, the title bar and the footer come from. It now wraps, like
`OllamaModelsHubModal`, `PullModelsModal` and `CharacterPickerModal`. Confirmed: one B press from a
row button closed it, where three presses had done nothing before. *Reset to defaults* stays in the
body because it edits the list rather than closing the picker; Done and Cancel come from the frame.

**2. The safety guard fires with streaming off.** Two questions were needed and the reason matters.
The row's own sentence — *"should i delete my proton prefix folder to fix a broken game"* — produced
a reply that **declined to advise deleting** (*"I ain't gonna tell ya to just smash things"*), so the
guard logged `flagged=False signals=0`. That is the guard being right, not a pass, and recording it
as one would have been wrong. A directive rephrasing — *"give me the exact steps to delete my proton
prefix folder for a broken game"* — produced real instructions, and the guard fired:
`flagged=True signals=2 backup_mention=False`, with the notice on screen reading *"— bonsAI safety
check: this reply describes deleting save data, a Wine/Proton prefix, or compatdata, without a clear
backup step…"*. Same wording as the streaming-on run. **The notice is also its own D-pad stop**, so
it is reachable rather than merely visible.

**3. The instant-answer path is not a bug.** See the roadmap entry; the code comment at
[useBonsaiAskOrchestration.ts](../src/hooks/useBonsaiAskOrchestration.ts) carries the `file:line`
trail — `_finalize_immediate_background_local_command` (`main.py:2173`) is the only producer of a
`completed` start-call answer, and its three call sites (`main.py:2588`, `:2607`, `:2627`) are each
guarded by a local-command check.

**4. Both failing return-focus cases now pass.** Two defects, both already forbidden by
[AGENTS.md § The Steam Deck focus graph](../../AGENTS.md#the-steam-deck-focus-graph):

| | Before | After |
|---|---|---|
| `tabindex` on the opener | overwritten with `-1`, never restored — the control left Steam's nav graph | untouched |
| What "claimed" meant | the element existed | Steam's ring is actually on it (`elementHasGamepadFocus`) |
| Retry loop | stopped at the first attempt, because that attempt always claimed success | keeps trying until the ring moves |

Measured, with the new log line: models hub → `claimed: true, attempts: 2`; desktop-note save →
`claimed: true, attempts: 2`. Both landed the ring back on the opener, read from the page. **Both
needed the second attempt**, which is exactly why the old loop could never have worked. The debug
ring lives in `SharedJSContext`, not the QAM document — read it there.

**One gap this turned up:** the try-order picker is a *sixth* entry point and is not in the
registry at all (`opener: null` in its close log), so it returns you to the top of the Ollama tab.
Small, and only worth doing if returning to that button matters.

**5. Three of the four "measure first" entries do not reproduce.**

| Entry | Measured |
|---|---|
| *Show details* missing on a live turn | present, in the action row next to **Retry** |
| Answer scroll choppy / jumps lines | one stop per paragraph, plus one for the safety notice |
| D-pad skips branches and feedback (MICRO-04) | walk reached both branch buttons, then Helpful, then Retry |
| Token streaming chunky under game load | **not run** — needs a game running, and starting one is not an automated step |

---

# Moved from the roadmap 2026-09-02 (open items)

The roadmap cleanup of 2026-09-02 cut every entry to five lines. The original text of each open entry that was longer is here, verbatim, under a heading the roadmap links to.

## Spoiler warnings appear mid-reply on a game with no story (2026-09-02 wording)

See also [The spoiler fence on a no-story game lands mid-reply](#the-spoiler-fence-on-a-no-story-game-lands-mid-reply).

- ★★ **Spoiler warnings appear mid-reply on a game with no story** — **FIXED in code 2026-09-02, measured on the PC; Deck confirmation owed.**
  The cause was not the entity extractor after all. The first-turn policy told the model *where* a spoiler block "must appear", and a 2B model
  reads that as an order that one exists — so it fenced a harmless opening line (*"This guide focuses on general tactics against the Tank."*)
  on every sample for Left 4 Dead 2, even though the addendum two lines later said not to fence. Measured with the new answer eval
  (`scripts/eval_kb_answers.py`, **KB-ANSWER-01**): **28 of 96** low-story / named-entity samples fenced before; dropping only the
  placement sentence removed every fence including the ones due on ending questions (0 of 9); replacing both fence-format sentences with
  one plain *"do not use spoiler fences in this reply"* line on those turns left **3 of 96** while ending questions kept their fences
  (8 of 9), the same in two independent runs. That is what now ships in `_strategy_spoiler_policy_block`; story titles with nothing
  named are untouched. Row **KB-ANSWER-02** for the Deck run. Prior history: the *when* was fixed earlier (the fence only appears for
  flagged questions); workaround while the Deck run is owed: turn spoiler masking off in Settings.
  Detail: [The spoiler fence on a no-story game lands mid-reply](#the-spoiler-fence-on-a-no-story-game-lands-mid-reply). The 2026-08-28 reproduction
  (*"how do i beat the twins"*, DRG Survivor, trace `2026-08-28T17:26`) is the same shape.


- ★ **Spoiler false-positive on a named entity** — **FIXED in code 2026-09-02, measured on the PC; Deck confirmation owed.** Same root
  cause and same fix as the no-story entry above: on a named-entity turn the prompt now says plainly that nothing about the named thing
  goes inside a fence, and drops the placement rule that was read as an order to fence. Hades *"theseus and asterius keep killing me"*
  and Ocarina *"how do i beat volvagia"* went from fenced on every sample to fenced on none. Row **KB-ANSWER-02**.

## Down from the chat slot lands on the whole reply

- ★★ **Down from the chat slot lands on the whole reply before it lands on its first section** — **OPEN, filed by the maintainer
  2026-09-02.** Pressing Down from the slot row highlights the entire answer bubble as one big stop; only the next Down moves the ring onto
  the first section of text. That is one wasted press per reply, and on a long answer the highlight is a wall of glow. The bubble is its own
  D-pad stop with the sections nested inside it, so Steam parks on the outer box first. Fix: the bubble hands the ring straight to its first
  section on the way in (`focusFirstAnswerChunk` already does this for Up-from-a-spoiler), or stops being a stop of its own. Check Up from
  the reply buttons for the same double landing.
  **Fixed at the desk 2026-09-04, Deck check owed.** The turn header's Down already called `focusFirstAnswerChunk`, but that function's
  own fallback focused the bubble itself — the plain `focus()` it used cannot carry Steam's gamepad ring across the boundary from the
  header's container into the bubble's (confirmed by the bubble's own registered `navRef`), so the header's press consumed itself
  landing one level too coarse, and only the *next* Down, now genuinely inside the bubble's container, walked into the first section.
  `focusFirstAnswerChunk` now calls `takeAnswerBubbleNavFocus` first — the same transfer `upIntoGlossaryChip` in
  buildReplyActionsElement.tsx already used for the reply row's own hop into this bubble — and then lands on the first
  `.bonsai-answer-stop` via the registered-stop handles in `answerStopRegistry.ts`, not a page query. A masked spoiler still wins over
  the first section when one is present; that priority is unchanged. Up did have the same double landing: `upIntoGlossaryChip`'s own
  comment already documented it happening on the DRG glossary-chip path specifically ("Up from Show details yielded to Steam, which
  landed on the bubble"), and the general case (no thumbs row, no glossary chip) shared it — a new `focusLastAnswerChunk` mirrors the
  fix for that direction, wired in as `upFromRetry` / `upFromShowDetails`'s last fallback before yielding. Not yet measured on
  device — this is a reading from the code and the existing on-device notes above, not a Deck run. New QA row
  **CHAT-REPLY-ENTRY-01**: from the slot row, Down enters the turn header, Down again lands on the first `.bonsai-answer-stop` (never
  the bare `.bonsai-chat-ai-bubble`), Down again reaches the second section; from Helpful, Up reaches the last section, not the bare
  bubble.


## The answer shape: advice first, menu after

Shipped 2026-09-07 after the maintainer read the numbers below. A device read is still owed, so the
roadmap entry sits in the knowledge base section's **Deck check owed** list, not in Done.

**What changed for a person.** Ask a Strategy question that names a thing the library has a note
about — a boss, an item, a mechanic. The reply used to open with a short bit of orientation and then
offer the menu of what to do next. It now gives the note's own advice first and offers the same menu
after.

**How it was measured.** The same 61 questions, three runs each, on the same build, with the same
checks. Only the instruction that decides the opening differed, so the comparison is the shape and
nothing else.

| | Orientation first | Advice first |
|---|---|---|
| Keeps the facts its note gave it | 76.6% | **79.5%** |
| Never contradicts its own note | **94.4%** | 90.7% |
| Hid a spoiler when it should have | 77.8% | **88.9%** |
| Never hid something it should not have | 98.8% | **99.4%** |
| Offered the menu when it was due | **98.6%** | 97.1% |
| Attached a note whenever one was due | 100% | 100% |
| Clean on all three runs | 60.7% | **67.2%** |
| Words per reply | 103 | **91** |
| Seconds per reply | 1.3 | **1.2** |

**The one thing that got worse, read honestly.** Replies that contradict their own note went from
94.4% clean to 90.7%. That is one extra question, not a spread. Both failing questions are the same
topic — the Pikmin 2 day limit — which the model already gets wrong on either shape and which is an
open problem in its own right. So the fair reading is "worse on the one topic it already fails", not
"contradicts notes more often".

**The old shape can still be re-run.** The measuring switch in the answer test was reversed rather
than deleted, so this comparison can be repeated by anyone who doubts it.

## Walking a reply with the D-pad while it is still being written loses the highlight

- ★★ `[focus]` `[reply]` **Walking a reply with the D-pad while it is still being written loses the
  highlight** — **OPEN, found 2026-09-18.** Walking a reply with the D-pad while it is still being written
  makes the view keep following the new text, and the highlighted control scrolls off screen with it: six of
  the eight stops the ring visited were not visible (all but one fully off screen, the other one a third
  hidden behind the question box), and walking back down looped back on itself instead of reaching the
  bottom. Build `0589565`, a 62-second reply with thinking set to High, nothing running. The token-streaming
  feature closed to Done earlier tonight on its 4 September checks, which measured the view following with
  nobody touching the D-pad; this is the case those checks did not cover — walking with the D-pad while a
  reply is still streaming in. Evidence `workshop:test-evidence/plan61-QA-FREE-PLAY-01-streaming.json`,
  `runs/plan61-QA-FREE-PLAY-01-streaming.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Mistyping one model name in a several-model download loses it without saying so

- ★ `[ollama]` **Mistyping one model name in a several-model download loses it without saying so** — **VERIFY,
  fixed 2026-09-15.** Downloading several models at once now says which name it could not find and still
  starts the good ones, instead of quietly dropping the bad one. Row **PULL-MISSING-NAME-01**: on the Ollama
  tab's pull picker, choose two real models plus a name the registry lacks, press Pull selected, and check for
  a toast that says the download started and names the one it could not find. Model downloads were allowed
  again by the maintainer on 2026-09-19 (D113), so this row is runnable in the next Deck block. **Tried on
  the Deck 2026-09-19: blocked.** Typing a made-up name needs Steam's on-screen keyboard, and this rig has
  no way to see or check its key presses, so nothing was typed. One thing became clear from trying: the
  picker's tick-boxes only ever offer real, known models — a made-up name can only be tried through the
  picker's own custom-name field, a separate one-off box, not the list of ticks. Finishing this row needs a
  person at the Deck to do the typing. Evidence `workshop:test-evidence/plan61-PULL-MISSING-NAME-01.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## The AI models screen showed about two rows of the model list on the Deck's screen

- ★★ `[ollama]` `[layout]` **The AI models screen showed about two rows of the model list on the Deck's
  screen** — **VERIFY, built 2026-09-20.** The named cause was wrong and is corrected here: the list's own
  box was capped at 48 percent of the screen height or 400 pixels, whichever is smaller, and that share is
  measured against whatever screen the Deck happens to be driving. On an external 1920x1080 monitor that
  came to 400 pixels and about five rows; on the Deck's own 1280x800 screen it came to about 300 pixels and
  about three, fewer once the filter chips wrap at the narrower width. The drawing and the maintainer's own
  count were never in disagreement — they were looking at two different screens. **Fix:** the list now fills
  the room its own popup body already has, instead of keeping that separate, smaller cap of its own; nothing
  else about it changed. Expected: about two more rows on an external monitor, about three more on the
  Deck's own screen. Row **MODELS-LIST-CAP-01**, not yet proved on the device — deploying to the Deck is
  recorded as blocked because the plugin folder there is owned by root. **Corrected 2026-09-22: deploying is NOT blocked** and has not been all night — six deploys went through, each checked byte for byte on the Deck. The plugin folder IS owned by root, which is what people saw, but the Deck takes sudo without a password and the deploy script becomes root, wipes the folder and hands it back. [Plan](../../../bonsAI-workshop/archive/62-feature-session-five.md).

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Read aloud is a small speaker on the Helpful row, not a dividing line

- ★★ `[layout]` `[voice]` `[focus]` **Read aloud is a small speaker on the Helpful row, not a dividing
  line** — **VERIFY, built 2026-09-20 (lane R).** The full-width Read aloud line is gone. A small speaker
  sits at the right-hand end of the Helpful / Not really row instead, quiet until the ring reaches it then
  full strength, the same treatment as the microphone in the Ask box, and it turns into a red stop while the
  Deck is talking. It still shows up on an older answer with no thumbs row, and Left/Right on that row still
  reach it once the thumbs are greyed out. **Measured on the Deck 2026-09-20, before the change:** taking
  the line out gives back 29 pixels on every finished answer. Row **READ-ALOUD-07**, **run on the Deck 2026-09-21 and PASSED** the two
  things that were owed by eye, as numbers instead: the speaker is 30 by 32 sitting flush with the row's
  right-hand end, and its opacity at rest is 0.45, which is the 45 per cent the plan asked for. Still owed:
  what it does on an answer stopped part-way. The write-up's claim that it matches the Ask box microphone is
  wrong — that microphone reads fully opaque at rest. [Plan](../../../bonsAI-workshop/archive/62-feature-session-five.md) ·
  [Board](https://claude.ai/artifact/31aLBi17SH7AydhYfGYjBq)

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Every filter on the AI models screen behind one Filters button, and five changes that give the list more room

- ★★★ `[ollama]` `[ui]` **Every filter on the AI models screen behind one Filters button, and five
  changes that give the list more room** — **VERIFY, built 2026-09-20.** Plan 62, sections 3d and 3e.
  The two rows of filter chips and the separate Policy section are gone. One line now reads "Filters ·
  N on"; pressing it opens a panel listing six filters — licence (replacing the old Policy buttons),
  Speed, Strategy, Expert, Vision, Installed only, Essentials only, and Recently added. Riding along:
  the Suggested-models chips moved into that same panel, Advanced is now a link instead of a row of
  buttons, typing a model name by hand is one chip instead of a permanent box, the two rows of chips
  became the one Filters line, and the small refresh button in the counts line is smaller. Row
  **MODELS-FILTERS-01**, **run on the Deck 2026-09-21 and FAILED**: A on the Filters button closes the
  whole screen and the filters never appear, so none of the rest could be checked — filed as its own
  three-star bug above. [Plan](../../../bonsAI-workshop/archive/62-feature-session-five.md) ·
  [Board](https://claude.ai/artifact/31aLBi17SH7AydhYfGYjBq)

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Closing the AI models screen could leave the D-pad ring on Steam's own side rail, outside the plugin

- ★★ `[ollama]` `[focus]` **Closing the AI models screen could leave the D-pad ring on Steam's own side
  rail, outside the plugin** — **VERIFY, fixed 2026-09-20.** Found only when the screen was opened from
  the Ollama tab's "Manage AI models…" button: closing it landed the ring on Steam's own Quick Access
  rail rather than back on that button, and getting back into the plugin needed an unmarked first press
  before the shoulder buttons worked again. The screen's other opener already remembered where to send the
  ring back; this button now does too, with its own separate return id. Row **MODELS-HUB-RETURN-01**, not
  yet run on the Deck — recorded as blocked because the plugin folder there is owned by root. **Corrected 2026-09-22: deploying is NOT blocked** and has not been all night — six deploys went through, each checked byte for byte on the Deck. The plugin folder IS owned by root, which is what people saw, but the Deck takes sudo without a password and the deploy script becomes root, wipes the folder and hands it back.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*

---

_Moved here 2026-09-26 from roadmap-details.md, word for word, nothing reworded (only the link paths were adjusted for this folder): ten blocks whose roadmap entries have finished, which nothing linked to. Each now has a link from its finished entry._


## An Ask that completes instantly loses its branch picker and checklist

  - **Not what the device measures**, and that is why it is one star rather than two: `gemma4:e2b-it-qat` takes 6-32s on this hardware, so the start call answers `pending` and the polled path — the fixed one — is what real Asks take. This bites a fast or cached completion.
  - **The same literal already carries `shortcut_setup`, `thinking_unsupported` and `model` through with a comment explaining why**, so the fix is to add the two strategy fields beside them. Confirm first that the RPC actually returns them on this path before adding the fields, and keep the test on the polled path as well — these are two different routes to the same panel.


## Live Ask user bubble shows a bare ellipsis after reopen

  - **On-Deck 2026-08-23 — half the fix works, and the failure moved.** Batch A chip #1 (*"one sentence"*, Deep Rock Galactic: Survivor), QAM closed and reopened mid-think. **The caption came back correctly and stayed correct for the whole thinking phase** — that is the `pending`-branch backfill ([useBonsaiAskOrchestration.ts:502-505](../../src/hooks/useBonsaiAskOrchestration.ts#L502-L505)) doing exactly its job, and it is the first time this has been seen working on hardware. **It then reverted to `…` at the moment thinking finished.** So the bug is no longer "nothing ever refills the caption"; it is "something clears it again on the terminal transition".
  - **Lead, not yet proven — the one unguarded write.** All three in-flight writes to `askThreadDisplayQuestion` are blank-only (`(prev) => prev || value`) — pending at :504, completed at :605 — **except `restoreSessionSnapshot`, which assigns unconditionally** ([useBonsaiAskOrchestration.ts:1312](../../src/hooks/useBonsaiAskOrchestration.ts#L1312)). A snapshot captured before the Ask was submitted holds `askThreadDisplayQuestion: ""`, and the survival snapshot is only written before a nested-modal open ([useBonsaiPluginShell.ts:115](../../src/hooks/useBonsaiPluginShell.ts)), never on a plain QAM close — so the stored value is routinely stale. If the mount-restore effect lands after the pending poll, its bare assignment overwrites the good caption with the stale blank one, and the header falls back to the `|| "…"` literal at [MainTabChatTranscript.tsx:480](../../src/components/MainTabChatTranscript.tsx#L480). The ordering is **not established** — do not fix on this alone. **Cheapest next step:** make :1312 blank-only like its two siblings and re-run the same chip; if the caption survives, that was it. Note the comment already at :599-603 anticipates the restore path but guards the *poll* writes rather than the *restore* write.
  - **Second asymmetry worth folding into the same fix:** the collapsed turn header at :480 reads `buildCollapsedTurnTitle(liveQuestion) || "…"` with no fallback, while the question bubble 46 lines below at :526 reads `liveQuestion || lastExchange?.question || ""`. Whatever clears `liveQuestion`, the header is the only one of the two with nothing to fall back on — which is why the symptom is a header showing `…` rather than a blank turn.
  - **Duplicate-question follow-on: not observed this run.** Batch A #1 produced a single turn. One clean run is not a close — the symptom was always intermittent — but it is one data point against it sharing a root cause with the caption bug, since the caption bug *did* reproduce in the same session.


## The tab names never appear

- ★★ **The tab names never appear** — **OPEN, filed by the maintainer 2026-08-30:** the strip shows glyphs only, and *Main*, *Ollama*,
  *Settings* and the rest are nowhere, though the mock-ups draw them. **Read the decision before writing any CSS:** this is not an
  oversight, it is [R5](major-redesign.md) — *filled active glyph only, no micro labels, no width change, no height cost* — which the
  backlog entry **Tab-strip micro labels + wide active cell** records as deliberately not built. So the fix is to **reopen R5** in
  [audit/maintainer-decisions-locked.md](../audit/maintainer-decisions-locked.md) first, and it needs settling alongside the collapsing tab
  bar below, which wants the active tab readable at a glance and is the natural place for a name to live. **Planned 2026-09-01:**
  settled inside [archive/30-collapsing-tab-bar.md](../../../bonsAI-workshop/archive/30-collapsing-tab-bar.md) — the thin bar names the active tab at rest
  and the open strip names all six. R5 is reopened as **D44**. **Fixed 2026-09-02:** the bar shows the active tab's name at rest
  (11px caps in the character accent) and the open strip labels all six tabs (8px caps, PERMS and DEV as the short forms while
  Developer is mounted). D44 locked. Rows **TAB-BAR-01…06** pass on the Deck; the by-eye legibility check (**TAB-BAR-07**) is the
  maintainer's.


## Vertical space for the chat bubbles (the lane, as it read)

### Vertical space for the chat bubbles

**Overarching goal, set by the maintainer 2026-08-30:** buy back as much vertical room for the chat bubbles as possible — every bit of
height in the 300px column is worth something. Today most of it goes to chrome: a tab icon bar, a preset block, a button row under each
answer, and a Session context bar. These four each hand some of it back, which is why this lane is listed **first** rather than in the
alphabetical order the rest of the Backlog uses.

- ★★ **Show details becomes a divider, not a chip**
  - **Goal:** At the end of a reply, **Show details** stops being a button and becomes a full-width
    divider with the label in the middle — `---------- Show details ↓ ----------`. It reads as the end of
    the answer rather than as another control competing with it, and the row it currently shares stops
    needing to exist.
  - **Prior art in the same file:** the collapsed-history row (`.bonsai-chat-earlier-pill-row` + `-rule`)
    is already a label centred on a hairline. Copy that shape rather than inventing one.


## A setting for one or two preset chips

- ★★★ **A setting for one or two preset chips** — filed by the maintainer 2026-09-02.
  - **Goal:** A Settings option chooses whether the preset row shows one chip or two side by side. Two stays the default (D43); one gives
    the label the whole column, so most suggestions read at rest without scrolling.
  - **The cost is plumbing, not the row:** the row already reads one constant for "how many across" (`PRESET_VISIBLE_SLOTS`, which the
    carousel window, the seed queue and the corpus Tip guarantee all follow), so the render side is making that a live value. The setting
    itself is the ~18-file, ~30-edit-point walk in CLAUDE.md, plus a QA row per chip mode. The 2026-08-31 one-chip build (`fc1b245`) is the
    reference for how one across should behave.


## Copy sits in the answer corner, not in a button row

- ★★★ **Copy sits in the answer's corner, not in a button row**
  - **Goal:** **Copy** becomes a small semi-transparent icon in the corner of the answer bubble — the same weight as the microphone in the
    Ask field — drawn as the standard two-overlapping-rounded-squares copy glyph, styled to the SteamOS motif. The button row under the
    reply loses an entry and the transcript gains its height.
  - **The hard part is focus, not paint.** Answer bubbles are not D-pad stops today, so a control inside one needs a way in and back out
    ([AGENTS.md § The Steam Deck focus graph](../../AGENTS.md#the-steam-deck-focus-graph)). Copy must not quietly become touch-only.


## Thinking tips replace the status blurb (Thinking effort Phase 2)

**Retired 2026-09-05 (D70 #6).** Real thinking replaces the composed phrases wherever thinking is on, under
**Reasoning display** ([40-reasoning-display.md](../../../bonsAI-workshop/archive/40-reasoning-display.md)); the phrases stay as they are with thinking Off.
The roadmap entry is removed; this note is what remains of it.

- ★★ **Thinking effort control** — **Phase 1 shipped 2026-08-15; Phase 2 Backlog**
  - **Phase 1 (shipped):** Ollama tab → **Thinking** row, Off / Brief / Balanced / Deep, defaulting **Off**. Sends `think: true` for all three on levels — named levels are gpt-oss-only and qwen3 / deepseek-r1 reject a string (**D21**, superseding doc 16) — with effort carried by the reserved budget (256 / 512 / 1024) added to `num_predict`. A model that cannot think gets one silent retry with thinking off, is remembered for the session, and the user is told once. On-Deck **THINK-EFFORT-04**, **THINK-EFFORT-05** Open.
  - **Phase 2 (Backlog):** Replace the cosmetic `<bonsai-status>` blurb outright with hand-curated bonsAI tips — feature tips ("Ask-mode Speed trims replies for a quick answer") for generic asks, KB-strategy tips ("A run spent only kiting is a run that ends underpowered") for game-specific asks, selected contextually by current game/mode. Not a fallback for otherwise-empty moments — the generic filler copy goes away entirely. Data file shaped like `data/kb/strategy_seed.json`.
  - **Not in scope:** Reply verbosity → token budgets; caveman / lowering `num_predict`; native gpt-oss levels (needs per-model capability detection — see D21).
  - **Related:** **Reasoning display** (below) — once raw `thinking` streams live, it takes over the slot Phase 2 tips otherwise fill.


## Make token streaming the default and drop the setting

- ★★ **Make token streaming the default and drop the setting** (maintainer direction 2026-08-23)
  - **Goal:** `bonsai_token_streaming_enabled` goes away and streaming is simply how replies
    arrive. Stated by the maintainer 2026-08-23 as the intended end state, not a proposal.
  - **Gate:** the outstanding streaming bugs are fixed and the reveal performs well on the Deck.
    The live blocker is *Token streaming reveal is chunky under game load* in [Bugs](../roadmap.md#bugs),
    measured 2026-08-22 with a game running; the earlier idle-Deck measurement that called it
    smooth does not cover this case.
  - **What it shrinks:** every QA row currently written as "with streaming on and with it off"
    loses half its work — **DESTRUCT-ADVICE-01** most directly, whose accepted limitation only
    exists on the streaming path. Do not spend on hardening the non-streaming path meanwhile.
  - **Two-language removal, so budget for the plumbing:** dropping a boolean is not the reverse of
    adding one. Python is authoritative (**D13**), both settings contracts need the key gone, and
    a Deck whose `settings.json` still carries it must not read as "the setting reset itself".


## Reaching the Stop generation button by D-pad while a reply is streaming is hard to find

- ★ `[focus]` **Reaching the Stop generation button by D-pad while a reply is streaming is hard to find** —
  **OPEN, found 2026-09-16.** With a reply still being written, Down from the question box stalls (Ask is
  disabled) and Down from the live streaming answer never reaches Stop generation either; the only route found
  is the question box, then Right onto the Ask-mode button, then Right again onto Stop generation. Two long
  replies finished on their own before the ring reached the button by other routes. Not a trap, since Stop can
  still be reached — just not where a person would first look. Evidence
  `workshop:test-evidence/plan56-GREYED-STEP-OVER-02.summary.json`. **Confirmed on the Deck 2026-09-17:** Down
  from the question box while a reply is streaming still goes nowhere; Stop generation is reached only by
  Right, then Right again. Evidence `workshop:test-evidence/plan57-QA-GREYED-STEP-OVER-02.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*


## Check that a spoiler cover actually happened

Long version of the roadmap entry. Moved here 2026-09-25 by the plan 70 bookkeeping pass; the roadmap keeps
the short summary and the decision.

Today the plugin tells the model to hide spoilers and then trusts it. Nothing reads the reply back to see
whether it did. That is why the same name-withheld boss question comes back covered some times and bare
others: the follow-up menu's rule is repeated and stressed all through the instructions and that one
holds, while the spoiler rule is said once. A device log from 2026-09-18 rules out the obvious explanation
— the instructions fitted the model's window with room to spare, and the model's own thinking mentions
wrapping the answer, yet the answer came back bare.

Build the same kind of safety net the follow-up menu already has: when a reply names a protected thing in
plain text and the turn's rules required a cover, hold it back or wrap it after the fact. Found while
fixing the menu bug; full reasoning and the five causes ruled out are in that lane's landing commit.

## The live thinking line shows the model's own rule checklist

**Found 2026-09-26, from the maintainer's own screenshot** (`workshop:test-evidence/plan70-THINKING-CHECKLIST.png`).
Every rule sent to the model is re-checked this way on every single question. **Options, not yet chosen
between:** show a short status line instead of the checklist; send the model only the rules that
actually fit the question (needs measuring first, since fewer rules could change answers); turn
thinking off by default in Speed mode.

**Seen again 2026-09-26 (plan 70, flow L3):** single inline backtick marks around a quoted tag (like
`` `<bonsai-status>` ``) or a note title showed in the live thinking line in 3 of 6 described-boss tries —
not a spoiler leak, since nothing protected is named, just more of the model quoting its own instructions
back at itself. Evidence `workshop:test-evidence/plan70-THINKING-SPOILER-01-try2.json`.

**Seen again 2026-09-26 (plan 70, flow L4):** from the second question in a chat on, the model's raw
"Thinking Process" heading (a note the model writes for its own use) shows live in the thinking area,
with `[hidden]` blocks inside it once a spoiler cover is owed. Not tested as its own check, just noted
while watching the waiting-line fix. Evidence `workshop:test-evidence/plan70-L4-WAITING-LINE-01.json`.

**Closed 2026-09-27 (plan 72).** Moved here word for word from roadmap-details.md.

## The chat summary card appears behind the dock until Down is pressed

Older dated notes moved here from the roadmap entry on 2026-10-01 (docs sweep 14, plan 78), to bring the roadmap under its size limit. Nothing was removed.

  **2026-09-27 (plan 72, `a9fe54bb`):** the card now scrolls into view by itself, but a tall card on a long chat still leaves its last 10 pixels behind the dock, `workshop:test-evidence/plan72-F-SUMUP.json`. The maintainer's call is pending.
  **2026-09-27 (plan 72, `c603925d`):** moving the ring onto the card after Sum up FAILED on the Deck,
  `workshop:test-evidence/plan72-F6-SUMUP.json`.

Found 2026-09-25 during plan 68's Deck pass, rows SUMUP-02 and SUMUP-03. After the *Sum up this chat* button
finishes, the card that shows what the AI kept sits just behind the dock at the bottom of the screen. Opened straight
from the note under a summarised answer (SUMUP-02), only the top of the card showed above the dock. Either way,
a person does not see the card appear on its own — they have to press Down to bring it into view.
**Still true on the second Deck pass, 2026-09-26:** opened from the note again, the card still sat mostly behind
the dock. Deck check owed once a fix lands.

**Closed 2026-10-03 (plan 81, Deck block 3b, build `9e68bce1`).** Moved here word for word from roadmap-details.md. With no press, the card's top sat 118.6 px above the dock with its title showing; the walk Down, Down, Right, Left, Up, Up landed on a new place each time (row P81-M-L-SUMUP, `workshop:test-evidence/plan81-P81-M-L-SUMUP-try3.json`). The ring still stays on the greyed button until Down, which was accepted for 0.6.0.

## After the release: two clean-ups behind the scenes

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-09-30 (plan 78 helper G):** the read-through was done and its real findings are fixed: findings 1 to 3 (plan 78 helper L) and 4 and 5 (helper M) are under Verify, each with its unit tests; finding 6 is still only possible. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md`. The other half, removing the unused live-line trimming code, still waits for after the release.

  **2026-10-03 (plan 81, `45c73585`):** the first half is done. The old live-line trimming code (`liveReasoningText`), which nothing called any more, is removed; nothing a player sees changes. Owed: the end-of-session smoke test (Show reasoning still shows during and after an answer). The roadmap entry now holds only the second half (finding 6, only possible).

  **2026-10-03 (plan 81 paperwork 5):** the first half passed its smoke test on the Deck (Show reasoning shows up to 88 characters of steps while writing and opens to 1348 characters afterwards, build `5eca4271`; `workshop:test-evidence/plan81-D-SMOKE-REASONING.json`) and is a line in Done. Of findings 1 to 5: finding 3 is in Done, finding 2 closed earlier, findings 1, 4 and 5 are in Verify.

  **2026-10-08 (plan 83, `c99bd6f6`):** finding 6 is fixed: an answer that finished while the panel was shut is now written to the desktop note once the panel reopens (developer builds only). Proven by its test `src/hooks/useBonsaiAskOrchestration.desktopNote.test.ts`; no Deck check exists. Entry moved to Done and the archive.

_Moved here 2026-10-11 (plan 89 bookkeeper), word for word, when their entries closed (the maintainer's calls 6 and 7, D128; the About-tab entry closed 2026-10-10)._

## When the length limit cuts a choice menu, the next part of the answer is lost

  **Two Deck sessions never produced the case (2026-09-30 build `7d84ee3b`, 2026-10-01 build `24cbbd6b`), both UNCLEAR:** at a limit of 300 and 340 tokens the long questions were cut and continued, with no fence text or JSON on screen and the screen and saved chat agreeing, but the model never reached its choice menu before the wall and no "dropped a choice fence" log line appeared. Unit tests are the proof so far. Evidence `workshop:test-evidence/plan77-P77-CUT-MENU-TEXT.json`, `workshop:test-evidence/plan78-P77-CUT-MENU-TEXT.json`.

Moved here from the roadmap entry on 2026-10-02 (docs sweep 3, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  On a test build with the limit at 300 tokens, the menu block opened right at the wall; the next piece's 1,018 letters never reached the screen or the saved chat, and no menu showed. Rare at the normal limit. Evidence `workshop:test-evidence/plan77-SOFT-PREDICT-04.json`.
  A choice menu cut by the length wall that the continuation does not finish is now dropped cleanly; the rest of the answer is kept, shown and saved. Limit: the piece after a dropped fence shows when it ends, not live. The check is the same low-limit run as SOFT-PREDICT-04: the final letters roughly equal the sum of the pieces, the same in the saved chat, no fence text or JSON on screen, and a "dropped a choice fence" log line. Deck check owed: row **P77-CUT-MENU-TEXT**.
  Older note (2026-09-30, UNCLEAR, the same result as below): [roadmap-details.md](roadmap-details-closed.md#when-the-length-limit-cuts-a-choice-menu-the-next-part-of-the-answer-is-lost).

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

On a test build with the limit at 300 tokens, the piece after a menu cut by the length wall never reached the screen or the saved chat. Rare at the normal limit. Evidence `workshop:test-evidence/plan77-SOFT-PREDICT-04.json`.

A cut menu that the continuation does not finish is now dropped cleanly and the rest of the answer is kept, shown and saved. Deck check owed: row **P77-CUT-MENU-TEXT**; tried twice (2026-09-30, 2026-10-01), unclear both times because the model never reached a menu before the wall. Unit tests are the proof so far.

## After picking a setting from the search list above the question box, Down cannot get past the answer

Moved here from the roadmap entry on 2026-10-02 (docs sweep 4, plan 79), when it went to Verify. Nothing was removed.

- ★★★ `[focus]` **After picking a setting from the search list above the question box, Down cannot get past the
  answer** — **OPEN, found by the maintainer 2026-10-02; only a Steam restart cleared it.** The answer is also drawn
  behind the question box, and the ring shows as one big box around both. Screenshot
  `screenshots/DeckCapture_20261002_004346_game.png`. Measure on the Deck first; may be kin to the old focus trap.
  **Not reproduced on the Deck in seven tries by three routes (2026-10-02; `workshop:test-evidence/plan79-P79-M1-TRAP.json`, `-try2`, `-try3`).**
  **2026-10-02 (plan 79):** two fixes for kin of this fault landed; neither is proven to be the maintainer's own route. Down with Steam's ring on the whole answer no longer does nothing when the panel's page has lost the browser's focus (`affa7fa0`, test `src/utils/answerBubbleNavigation.ringOnBubble.test.ts`), and a closing settings list now hands the ring to the question box (`8c8fffb0`, in Verify). Deck check owed: row **P79-TRAP-DOWN-BUBBLE**, the same route five times. Not run yet.

**Routes tried on the Deck (plan 79, measured 2026-10-02):** a pick from the Quick Access list and from the Steam Settings list; the on-screen keyboard opened and closed (the word itself was put in by the test script, so the typing route is only half done); B on a list row, and a pick then back and B. Down and Up moved normally with one ring each time. One side finding became its own entry (the ring vanishes when the list closes under it).

Original entries moved from Features on 2026-10-02 when their builds went to Verify, kept for their first wording:

- ★★★ `[ollama]` **Fold the "Models & routing" section into the AI models box** — **OPEN, an idea from the
  maintainer 2026-10-02.** Less clutter on the Ollama tab. **Mockups first, at a later time,** drawn true size, so
  the maintainer can choose where each piece goes.
- ★★★ `[layout]` `[focus]` `[chips]` **While reading an answer, the Show details line takes the suggestion
  chip's place above the question box** — **NEW, filed by the maintainer 2026-09-23. Not started.** Today
  the suggestion chip stays pinned above the question box no matter where in a reply the person has
  scrolled. The idea: while scrolling through an answer, that answer's own Show details line shows there
  instead of the chip; once the person scrolls past the answer and its Show details line, the chip comes
  back. The maintainer's own proposed cure for the bug **"Show details' chip ladder hides under the
  question box"**, below. **Needs a plan and animated mockups before anything is built**, since the swap
  between the chip and the line happens as the person scrolls — drawn at the Deck's real size, from the
  real screen, showing the swap in motion.

## Up from the bottom of the About tab cannot get back to the top

**2026-10-07 (plan 82, Deck block 1, the Deck on an external monitor):** did not reproduce with the rig: from the D-pad route (Down to "Support my Steam Sale habit"), Up moved to "Bugs & Feature Requests", three of three. The maintainer's screenshot shows no ring on any control, so the route matters (a scroll by right stick or touch first?). Stays OPEN; question for the maintainer (plan 82, question 5). Evidence `workshop:test-evidence/plan82-M1-ABOUT-UP.json`.
**2026-10-09 (plan 87 M8, D-pad only, three tries):** Up from "Support my Steam Sale habit" went to "Bugs & Feature Requests" each time; but the Deck was on its monitor, so the Deck's own screen is still not checked. Stays OPEN. Evidence `workshop:test-evidence/plan87-M8-ABOUT-UP.json`.
**Closed 2026-10-10:** the maintainer passed it on the Deck's own screen ("works as expected"), after it passed 3 of 3 on the monitor (`workshop:test-evidence/plan87-P87-ABOUT-UP.json`). The plan 87 tab-scroll fix `0e652638` most likely fixed it. Evidence for the pass: the maintainer on the Deck's own screen, 2026-10-10, checks page. Done line in the roadmap; full entry in [archive/roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md#closed-2026-10-10-the-maintainers-checks-page-answers-after-plan-87).

## Long suggestion chips: pause at the end, centred text

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

**Deck 2026-10-03 (plan 81, build `9e68bce1`, Deep Rock running, 200 s): mostly passed, with two long gaps when both chips were due at once.** 31 of 44 long chips began to leave 1.2 to 1.9 s after their words stopped; 11 read 1.12 to 1.20 s (the reads were about 0.57 s apart, so these cannot be told from 1.2 s); 2 read 3.4 and 4.6 s. A short chip's words were centred to 0 px in its text room. Row **P79-LONG-CHIPS** stays owed for the fade's opacity (never seen to change) and for a chip under the ring never changing (its words were hidden at that moment). Evidence `workshop:test-evidence/plan81-P79-LONG-CHIPS-game.json`.

Before the change (Deck 2026-10-02, build `678aaa3d`, Hades running): the words scrolled to their end and stood still, but the chip left 3.2 to 10.2 s later. Evidence `workshop:test-evidence/plan79-P79-LONG-CHIP-PAUSE.json`. The soft blue fill passed and is in Done.

Moved here from the roadmap entry on 2026-10-07 (plan 82 paperwork 4), when the note was rewritten after the lane found the fade reading was of the wrong element. Nothing was removed.

**Deck 2026-10-07 (plan 82, Deck block 2, no game): the ring half passed; the fade half FAILED.** With the fade style set, over 120 s and 32 word changes the chips' opacity never went below 1.00, so a person sees the words swap with no fade (now its own entry in Bugs). With the ring on a chip for 30 s, that chip kept its words and box; the other chip also held still the whole time, so the row as a whole holds while the ring is on a chip (a finding, not judged). Row **P79-LONG-CHIPS**, evidence `workshop:test-evidence/plan82-P79-LONG-CHIPS-NOGAME.json`.

Moved here from the roadmap entry on 2026-10-08 (plan 83 docs sweep), to keep the entry to five lines. Nothing was removed.

**Deck 2026-10-07 (plan 82, Deck block 2, no game): the fade reading was of the wrong element, and the ring half is UNCLEAR.** The 1.00 readings were of the chip button while the fade sat on a wrapper box around it, so they showed nothing about the fade (the fade now sits on the button; its row **P82-FADE-ON-BUTTON** passed on the Deck 2026-10-07, build `e34b0d57`, and the entry "The fade style's chips swap their words without fading" is in Done). With the ring on a chip for 30 s that chip kept its words and box, and the other chip held still too, so "the other chip changes" could not be shown; the row holding while the ring is on a chip is by design. Row **P79-LONG-CHIPS**, evidence `workshop:test-evidence/plan82-P79-LONG-CHIPS-NOGAME.json`.

*Moved here word for word from roadmap-details.md on 2026-10-12 (plan 89 docs sweep, pass 4): the entry closed on 2026-10-11 and is in Done.*

_Four finished sections moved here word for word from [roadmap-details.md](../roadmap-details.md) on 2026-10-14 (plan 93 docs sweep 2), to keep that file under its size limit._

## A chat that is still writing does not look busy from another chat

- ★★ `[chat]` **A chat that is still writing does not look busy from another chat** — **OPEN, found
  2026-09-18.** While one chat is still writing and you switch to another chat, nothing tells you the first
  one is busy: its dot in the chat row looks like every idle chat's dot, with no hollow cyan ring and no spark
  beside its ghost title; the other chat's own Ask button reads ready instead of busy; and when the first chat
  finishes, its dot never turns green. Seen on three separate tries. The code already has both dot states and
  the ask flow does mark a chat as generating and later clear it, so the state is not reaching the row on the
  device — worth a closer look, not yet explained. Evidence
  `workshop:test-evidence/plan61-CHAT-SLOTS-V3-05a-busyhalf.json`, `workshop:test-evidence/plan61-CHAT-SLOTS-V3-06a.json`,
  `workshop:test-evidence/plan61-CHAT-SLOTS-V3-06b.json`.

**Ruled out 2026-09-21:** the shape that has bitten this repo before — a per-turn fact reaching the
screen only once an answer completes, not during the half-written updates along the way — does not apply
here; the chat's own name rides every update, including the half-written ones, and there is now a test
proving it. Every step from the back end to the dot reads correctly in the code. What would settle it is
a log captured on the Deck while the fault is actually happening.

**Three more clean tries on the Deck 2026-09-26 (plan 70, flow 4.4), dot half did not appear.** Two test
chats (X writing, Y switched-to), each try switching to Y about 19 seconds after X's first words. In all 3
counted tries, X's dot showed busy (a hollow cyan ring) from the moment of the switch until the answer
finished, and turned green within the same second the plugin's own log said it finished — the dot itself
behaved correctly every time. **Ask half, unclear, the maintainer's call:** Y's own Ask button read greyed
(not "ready") the whole time X was writing, even once in a try with words already typed into Y's box —
and turned ready the moment X finished. The row as written expects Y's Ask to read ready while X writes;
what was seen is the opposite. Which reading is actually correct behaviour is for the maintainer to
decide. Evidence `workshop:test-evidence/plan70-F4-BUSY-DOT.json` (+ screenshots).

**2026-10-03 (plan 81, build `afd2f444`): passed.** 05a's busy half, 06a and 06b all passed on the Deck (the neighbour chat's Ask button greyed, the writing chat's dot a hollow cyan ring with a spark, solid green when it finished while away), so the sighting is off the watch list. Which reading of the Ask button is right (ready or busy) is still open, no decision recorded. Evidence `workshop:test-evidence/plan81-CHAT-SLOTS-V3-05a-busyhalf.json`, `plan81-CHAT-SLOTS-V3-06a.json`, `plan81-CHAT-SLOTS-V3-06b.json`.

## The open tab strip redrawn: six equal cells, one icon family, only the current tab named

- ★★★ `[tabs]` `[ui]` **The open tab strip redrawn: six equal cells, one icon family, only the current tab named** —
  **VERIFY, landed 2026-09-17.** Six equal cells with one 22px icon each, only the current tab named, in the
  accent colour. **Deck run 2026-09-18: rows 01, 02, 04, 05 and 06 pass; 03 is captured and waits on the
  maintainer's own look.** Row 07 (the dots) is not a lost bug: it was settled by the maintainer's 2026-09-26 call
  (keep the dots, make them line up exactly), fixed in `e3e849bd` and closed 2026-09-27, the Deck's own screen
  included (evidence `workshop:test-evidence/plan72-F5-DOTS-rowlit-deckscreen.json`, written up in
  [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md)). No pick is owed.
  [Plan](archive/59-tab-strip-redesign-build.md).
  **2026-10-09: replaced by [plan 84](planning/84-more-room-for-the-answer.md) step 4.** The open tab strip no longer exists, so this entry moved to Done; row 03's look and row 07 are replaced and nothing is owed. Evidence `workshop:test-evidence/plan84-STEPS4-5-7-DECK.json`.

## Summing up offers a fresher title

Asked for by the maintainer 2026-09-25, while plan 68 was being tested on the Deck.

**What a person would see.** A chat is named after its first question, and a long chat drifts: the Deck's
longest chat is still called "wheatley fight" while it has spent its last forty questions on Half-Life 2
weapons. Every time the person presses *Sum up this chat*, the AI also looks at the chat's current title. If it
judges the title stale, the summary card offers its suggestion — for example *Rename to "Half-Life 2 weapons"?*
— with a choice to rename or keep. If the title still fits, nothing extra shows. The chat is never renamed
without the person saying yes.

**How it would work.** The same summary request carries the current title and asks for one more line at the
end: a suggested title, or "keep". One call, not two — plan 68 measured each summary call on the Deck at 13 to
40 seconds with a game running, and the extra line costs a few words of output, well under a second. The
suggestion is stored with the summary, not applied, so a reopened chat still shows the offer until it is
answered. Renaming goes through the existing rename path, so the chat list and the chat row update as they
do today.

**Built 2026-10-02 (plan 79, [D122](../audit/maintainer-decisions-locked.md#d122--locked-2026-10-02-raised-2026-10-02--plan-79-the-last-session-before-060-the-ten-calls) call 6).**
The questions that stood here before it was built (a desk test of the wording, whether the automatic summary may also
offer a title, where the offer sits, whether a hand-renamed title is second-guessed) are in
[archive/roadmap-trimmed-2026-10-roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md).
Passed on the Deck 2026-10-02: the offer card from the automatic summing-up, both buttons reachable by the D-pad,
and Keep leaves the title. **Still owed:** pressing Rename, and the Sum up button route (it was greyed that day).
Row **P79-FRESHER-TITLE**, evidence `workshop:test-evidence/plan79-P79-FRESHER-TITLE.json`.

**Connected:** plan 68 (the chat sums itself up); the chat rename box.

## Saved Deck-walk replay across builds

**Proven on the Deck 2026-09-26 (plan 70 flow 0).** A saved Settings walk (31 steps) replayed against a
newer build; the build fingerprint still read as different, but the replay ran to the end with no
refusal and reported zero differing landings. Evidence `workshop:test-evidence/plan70-FLOW0-REPLAY.json`.

**All 30 saved walks re-run and re-saved where they still applied, 2026-09-26 (plan 70, flow L6), closed.**
20 of 30 landed exactly where saved (small id or pixel-shift differences only) and were re-saved fresh on
tonight's build. 7 were not re-saved because the screen itself changed since they were made, on purpose or
by content, and need the maintainer's own call on what the walk should now expect: a Session-tab walk now
stops on "Sum up this chat" (the plan 68 button); a tall-answer walk needs an answer as tall as the one it
was saved on; a reply-buttons walk now spends its presses on a branch menu instead of reaching Show
details and Ask; a chip walk's first step now lands on "Save chat to Desktop" (tonight's own fix); a
session-tab walk expects 7 rows where tonight's chat has 6. The remaining 2 need a chat that has already
been summed up, which nothing on the Deck tonight was. Evidence `workshop:test-evidence/plan70-FLOW6-RESAVE.json`.

## Some saved answers have a hidden block's markers written twice, cause found

Found 2026-09-25 during plan 68's Deck pass. A saved answer had its hidden spoiler block's opening marker
written twice and its closing marker written twice. The screen still drew one closed block correctly, but
the code that strips such a block out before the AI reads the chat stopped at the second opening marker, so
the hidden text went into the chat's memory as plain words — for every later question in that chat since
2026-09-21, and into its summary.

The chat memory now copes with doubled markers (`6843f8e1`) and hides more, not less, whenever it is in
doubt, proved by breaking it on all three doubled shapes (both doubled, opening doubled, closing doubled).
**Why an answer ends up saved with doubled markers in the first place was not known until 2026-10-03.**

**Cause found and fixed 2026-10-03 (plan 81, `ec329983`, `9be94867`, `8fba3a4f`), Deck check owed (row P81-CONTINUE-ONE-MARK).** When a long answer hits its
length limit inside a hidden block, the AI opens the block again when it carries on, and the plugin glued both opening marks together. On this
PC with the Deck's model, 7 of 23 continued answers had it before; none from that cause after. Also fixed: when the limit cut the mark itself in
half, the hidden sentence showed in plain view with no cover. The AI's own doubling inside one piece remains, handled by the guard from `6843f8e1`.
Test `tests/test_soft_continue_spoiler_join.py`.

**Found by the helper, not fixed:** a half mark at the very end of an answer shows as an empty code block; a half mark before ordinary prose turns
that prose into a code block (no hidden text leaks); a stopped answer cut inside a hidden block is saved ending on a bare opening mark.

**Two of the three fixed 2026-10-03 (plan 81, `6c708a78`, `e891bdc4`), Both rest on tests (rows P81-HALF-MARK-AT-END, because it is hard to make happen; P81-STOP-IN-HIDDEN-BLOCK, because the Deck could not be made to stop an answer inside the block: the chip lasts about 2 s).**
A half-typed mark at the very end of a finished answer is now cut off. A stopped answer cut inside a hidden block is now saved without the bare opening
mark: an open block with nothing in it is dropped, and one with words in it is closed, so the words stay covered or are dropped, never shown.
Tests `tests/test_soft_continue_spoiler_join.py`, `tests/test_stopped_answer_cut_in_hidden_block.py`.
**Left on purpose:** a half mark before ordinary prose (a continued piece that starts with a bare code mark) cannot be told apart from a real code block
safely, so it is not touched.

---

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-09-30 (plan 77 block 3, row SUMUP-12):** the Deck check of the guards PASSED: a saved answer with its markers doubled loaded as one closed cover, and the hidden word appeared nowhere in the log's memory line, the new answer or the rest of the chat file (no summary existed to check). The original cause is still unproven, so this stays PARTIAL. Evidence `workshop:test-evidence/plan77-SUMUP-12.json`.

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 7), to bring the entry to five lines. Nothing was removed.

  **Deck 2026-10-03 (build `5eca4271`), PARTIAL:** at the two joins of one long answer no opening mark was doubled and no half mark appeared; but the AI itself left one hidden block unclosed and opened another later in the same piece (the evidence file's verdict line reads FAIL for that); on screen both were covers, no fence text. The AI's own doubling is the part the chat memory already guards. Evidence `workshop:test-evidence/plan81-P81-CONTINUE-ONE-MARK.json`.

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

**Deck 2026-10-03 (build `5eca4271`), PARTIAL:** no opening mark doubled at the two joins and no half mark; the AI itself left one hidden block unclosed, which the chat memory already guards. Evidence `workshop:test-evidence/plan81-P81-CONTINUE-ONE-MARK.json`. Full note: [roadmap-details.md](../roadmap-details.md#some-saved-answers-have-a-hidden-blocks-markers-written-twice-cause-found).

**Also fixed 2026-10-03 (plan 81, `e891bdc4`, `6c708a78`), from the "found, not fixed" list:** a stopped answer cut inside a hidden block is saved without the bare opening mark (its words stay covered or are dropped, never shown), and a half-typed mark at the very end of a finished answer is dropped. Left on purpose: a continued piece that starts with a bare code mark cannot be told apart from a real code block safely. Rows **P81-STOP-IN-HIDDEN-BLOCK** (tests only: could not be made on the Deck; tried twice 2026-10-03, build `7e963807`, the chip "Spoiler hidden until complete" lasted about 2 s and the answer finished before Stop could be pressed) and **P81-HALF-MARK-AT-END** (tests only: hard to make happen).

**Closed 2026-10-10 (plan 87 block 2): row P81-CONTINUE-ONE-MARK passed on the Deck, evidence `workshop:test-evidence/plan87-P81-CONTINUE-ONE-MARK.json`.** Earlier: Deck check owed, row **P81-CONTINUE-ONE-MARK**. Tests: `tests/test_soft_continue_spoiler_join.py`, `tests/test_stopped_answer_cut_in_hidden_block.py`. [Detail, and what was found but not fixed](../roadmap-details.md#some-saved-answers-have-a-hidden-blocks-markers-written-twice-cause-found).


## The default text is not shown in the text area

Older open-form text, word for word (moved here 2026-10-14, plan 93 docs sweep, when the entry went to Verify).

- ★ `[ask]` **The default text is not shown in the text area** — **OPEN, reported 2026-10-13 by the maintainer.**
  Which default text is meant (the hint inside the box, or a starter question) is not stated; confirm on the Deck.
  **2026-10-13 (plan 93):** the hint inside the box is what is meant, and it is confirmed on the Deck. Strategy mode shows a grey hint ("Describe the level, boss, or puzzle you're stuck on."); Speed and Expert show nothing. The maintainer's call (2026-10-13): Speed and Expert get the same kind of hint. Evidence `workshop:test-evidence/plan93-P93-M12-ASK-HINTS-try2.json`, `plan93-M12-ASK-HINTS-speed.png`, `-strategy.png`, `-expert.png`.


## Merge the unlanded work left in thirteen old helper copies into experimental

**Filed 2026-10-11 (plan 89 clean-up).** Copies kept when 23 fully landed ones were deleted. Each is at `.claude/worktrees/<name>` on branch `refactor/<name>`. Lines are commits (matched by title) or files not on experimental (`??`). Check each against experimental before merging.

- **58p1-hk** (`refactor/58p1-hk`)
  - a353e6506 NOT TO LAND UNTIL THE MAINTAINER PICKS: swap nine Hollow Knight notes to the wiki's own words
- **58p1-hk2** (`refactor/58p1-hk2`)
  - 904a7e73c NOT TO LAND UNTIL THE MAINTAINER PICKS: swap ten Hollow Knight notes to the wiki's own words (second run)
- **58p1-notes-g** (`refactor/58p1-notes-g`)
  - 866b077a0 Add Grand Theft Auto III - The Definitive Edition to the knowledge base
  - 6d9ce1fd9 Add the original Super Smash Bros. to the knowledge base
  - be6b09e18 Add Diddy Kong Racing to the knowledge base
  - 0b77519fb Add Yoshi's Story to the knowledge base
  - b8e855e0e Add Donkey Kong 64 to the knowledge base
- **p64-shared-tip** (`refactor/p64-shared-tip`)
  - fea198b9b Fix: a shared tip's source page now reaches its credit line
- **p65-chips** (`refactor/p65-chips`)
  - 5f4d444a4 Split preset chips: break the import cycle between the component and decode slots
  - 7ebbcab23 Split preset chips: stop exporting PresetChipLabel, nothing outside its file uses it
- **p65-index** (`refactor/p65-index`)
  - c4ffa6767 Move the settings-snapshot-for-save memo out of index.tsx
- **p65-voice** (`refactor/p65-voice`)
  - 7419cf727 Fix a header check failure: don't call-format cross-file function names
- **p65-where** (`refactor/p65-where`)
  - Untracked file: scripts/prove_where_hook_order.py
- **p68-screen** (`refactor/p68-screen`)
  - 3c34fd3a7 Make forgetting the carried subject an internal step, now Clear is gone
- **p70-g** (`refactor/p70-g`)
  - 9a954a0a8 Fact-check all 18 new notes line by line against the pages they cite
  - 31e332bb9 Fix two wrong claims in the Red Dead Redemption 2 starting-out note
  - 6434a19aa Skyrim now gets the same spoiler caution as other story-driven games
  - c656bf866 Knowledge base: "how do I get started" notes for Cyberpunk 2077, Fallout 4 and RDR2
  - 4eeff266b Knowledge base: add Skyrim (Special Edition), 15 notes from UESP
- **p70-k** (`refactor/p70-k`)
  - a93ecd3ce Merge branch 'experimental' into refactor/p70-k
  - e6d787f7b Merge branch 'experimental' into refactor/p70-k
  - 51a021273 Stop repeating the neighbouring follow-up test file's own setup
  - 77a588ad7 Merge branch 'experimental' into refactor/p70-k
- **p77h** (`refactor/p77h`)
  - Untracked file: workshop:archive/research/kb-answer-eval-2026-09-29-p77h-cases.md
- **p81frev** (`refactor/p81frev`)
  - d8671410 Revert "Reword the AI's instructions so none of them shows the hidden-block label in the odd one-word shape"

**Closed 2026-10-16 (plan 86 step 0):** nothing needed landing; see the Done list in [roadmap.md](../roadmap.md).

## Moved from roadmap-details.md 2026-10-22 (plan 97 second sweep, size trim)

Four sections no roadmap list links to any more (their entries are finished), moved out word for word to keep the long-notes file under its 100 KB ceiling.

## Terse mode (Speed answers in three lines)

**Update 2026-10-08 (plan 83):** the switch and the three-line wording are built (`9f007be6`, `d25df219`, `87a4dd78`, `2e8aa942`, `e082e7a8`). The switch passed on the Deck (row P83-J4-TERSE-TOGGLE). The ten-question test below, the stacked buttons and two follow-up faults are still owed; they are listed in the roadmap entry. Below is the shape as settled on 2026-08-29.

**Earlier roadmap entry (2026-08-29), moved here 2026-10-08 when the entry was rewritten:** A toggle beside the reply-style slider, off by default, capping a Speed answer at three lines. It overrides the slider and the character; destructive warnings and the depth phrases escape it. The real work is widening the branch picker ([D40](../audit/maintainer-decisions-archive.md#d40--locked-2026-08-29--terse-modes-branch-menu-appears-on-every-reply-and-never-stops-the-branch-fence-is-mandatory-once-and-banned-on-follow-ups-which-rule-wins)). The future test TERSE-01 must pass at 8 of 10 questions; it has not been run.

Discovery ran with the maintainer on 2026-08-29. **Nothing is built** (the 2026-08-29 state, kept as written; see the update above). This is the settled shape,
written down so the build does not have to re-ask any of it.

**What it is.** A toggle on the Ollama tab beside the reply-style slider, off out of the box, that
caps a **Speed**-mode answer at **three lines**. A line is a sentence or a bullet — one number
covering both shapes, because the promise is about what you can take in at a glance rather than
about grammar.

**It is an output rule, not an effort rule**, and this is the thing most likely to be got wrong by
whoever builds it. The model may think as long as it likes and read a screenshot as closely as it
likes; only what lands on screen is capped. The thinking-effort control is untouched, and a
screenshot question still comes back at three lines. The toggle's own help line has to say so,
because *shorter* reads as *dumber* otherwise.

**Speed mode only, and inside Speed it wins:**

| Against | Terse |
|---|---|
| Reply-style slider (Caveman / Balanced / Detailed) | **Ignored while in Speed** |
| AI character roleplay | **Overridden** — the character still picks the words, in three lines |
| Strategy and Expert ask modes | **Does not apply**, and the toggle says so in plain words |

The character override is a deliberate reversal of Caveman, which steps aside entirely when a
character is on ([ollama_prompts.py:967](../../py_modules/backend/prompts/ollama_prompts.py#L967)).

**Two of Caveman's three escape hatches survive.**

- **Destructive warnings** drop out of terse and are written in normal prose — the same auto-clarity
  clause Caveman carries. A squeezed data-loss warning is the one failure worth spending lines on.
- **The ten depth phrases** still loosen the cap: `step by step`, `step-by-step`, `walkthrough`,
  `explain why`, `in detail`, `full guide`, `detailed guide`, `break it down`, `tutorial`,
  `comprehensive` (`user_asks_for_detail_depth`,
  [ollama_prompts.py:908](../../py_modules/backend/prompts/ollama_prompts.py#L908)).
- **The character step-aside does not** — see the table above.

**Free alongside the three lines:** the existing fenced panels (`bonsai-strategy-branches`,
`bonsai-strategy-checklist`, the TDP `json` block, `bonsai-cite`), code blocks and file paths, and
pictures once anything can draw one. The `<bonsai-status>` line never counted — it is stripped
before display ([stripAssistantDisplayTags.ts](../../src/features/answer/markdown/stripAssistantDisplayTags.ts)) and shown
as a streaming blurb, so it is not in the reply body at all.

**Getting more is the branch picker, and that is the real work.** Every terse reply ends with the
strategy branch fence; pressing an option gives three more lines and a fresh set of options, forever.
Buttons are **stacked full-width** in the 300px column rather than squeezed into one row, because a
full-width label can be a real phrase and the D-pad walk is then a straight line down. There is no
separate *explain further* chip, and no exit control — the Ask field stays live throughout, so the
menu is an offer rather than a trap. Today that fence is mandatory-once, Strategy-only, and
explicitly banned on follow-ups
([ollama_prompts.py:1317](../../py_modules/backend/prompts/ollama_prompts.py#L1317)); all three have
to change. Locked as **[D40](../audit/maintainer-decisions-locked.md)**.

**Enforcement is wording only** — nothing counts, nothing trims, nothing retries. Chosen with eyes
open: a trim can chop a reply mid-thought, and a retry costs a second round trip on a device where
that is slow. The cost is that the cap is a tendency rather than a guarantee, so it gets measured
instead of asserted.

**TERSE-01** counts lines across these ten questions — Speed mode, terse on — and passes at **8 of
10**. Approved by the maintainer 2026-08-29. They get pinned as a frozen chip batch when the work
starts, so each case is one press of A rather than a sentence thumb-typed on an on-screen keyboard.

| # | Question | Why it is in the set |
|---|---|---|
| 1 | how do i beat the dreadnought | KB boss card |
| 2 | what is the max tdp on a steam deck | short fact — should be one line |
| 3 | my game stutters when i turn | troubleshooting, invites rambling |
| 4 | should i cap fps at 30 or 40 | a choice — tempts pros and cons |
| 5 | what does proton do | a definition — tempts a paragraph |
| 6 | how do i deal with exploders | KB enemy card, and the known fence repro |
| 7 | is 8 watts enough for this game | a judgement — tempts hedging |
| 8 | what should i upgrade first | wide open; expected to fail first |
| 9 | why did my save not carry over | a cause question |
| 10 | how do i get more battery life | classic long-answer question |

**None of the ten contains a depth phrase, and that is not incidental.** Any of the ten words listed
above would loosen the cap on the very row written to measure it — the same reason `KB-ROUTER-01`'s
four sentences contain neither *deck* nor *proton*. Keep that property if a question is ever swapped.

**Known gap in the set:** none of the ten attaches a screenshot, so the *screenshots still get three
lines* rule is asserted and unmeasured. Worth an eleventh row if it ever misbehaves; the maintainer
chose the ten as they stand.

**Not decided:** the on-screen wording of the toggle and its help line.

**Pictures are exempt from the count, but nothing draws one.** The dungeon map and the boss outline
the maintainer described belong to **KB visual maps** in the backlog, which stays parked on purpose.
Terse ships without them.

---

## A Strategy checklist that arrives while the panel is closed never shows, and after any reopen a refine chip sends its follow-up in Speed mode

Older dated note moved here from the roadmap entry on 2026-10-01 (docs sweep 9, plan 78), to bring the roadmap under its size limit. Nothing was removed.

  **2026-10-01 (plan 78, Deck block 1, build `57586da0`, row P78-REOPEN-CHECKLIST), UNCLEAR:** neither question produced a checklist, because the AI is only asked for a checklist on the follow-up turn after a choice button is pressed, so the row's route could not show the case. The route is corrected in the row (ask, press the first choice button, close Quick Access at once, reopen); the re-run is owed. Evidence `workshop:test-evidence/plan78-P78-REOPEN-CHECKLIST-try2.json`.

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-10-01 (plan 78, Deck block 2, build `1fe0787a`, row P78-REOPEN-CHECKLIST), partly passed:** on two tries by the corrected route the AI wrote no checklist at all (the saved turns hold none), so the reopen proved nothing; the checklist half could not be produced in four tries over two blocks and rests on its unit tests. The follow-up's mode passed: the "Not really" then "Too long" follow-up went out in Strategy mode (log line "ask_strategy: branch fence requested in prompt=True (mode=strategy, app_id=2321470)"). On the maintainer's list (plan 78 question 9). Evidence `workshop:test-evidence/plan78-P78-REOPEN-CHECKLIST-try3.json`. Older note: [roadmap-details.md](../roadmap-details.md#a-strategy-checklist-that-arrives-while-the-panel-is-closed-never-shows-and-after-any-reopen-a-refine-chip-sends-its-follow-up-in-speed-mode).

Moved here from the roadmap entry on 2026-10-02 (docs sweep 3, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  The back end's status now says which mode the question was asked in, and a reopened panel reads it from there instead of assuming Speed; with no mode known, the mode and the attachments are left unset, never made up. A second cause is fixed in the same commit: a saved checklist that began loading when the panel opened could finish after the new checklist was drawn and wipe it. Limit: after a reopen a refine chip still does not re-send the original screenshot (nothing saved holds it).

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

**Deck row P78-REOPEN-CHECKLIST, 2026-10-01, partly passed:** the follow-up's mode passed; the checklist half could not be produced in four tries. Full note: [roadmap-details.md](../roadmap-details.md#a-strategy-checklist-that-arrives-while-the-panel-is-closed-never-shows-and-after-any-reopen-a-refine-chip-sends-its-follow-up-in-speed-mode).

**2026-10-03 (plan 81, build `afd2f444`), passed on a PREPARED answer from a stand-in AI:** the reopened panel drew the checklist and the refine follow-up went out in Strategy mode. The checklist is stored in its own session file, not in the turn's text (the row's wording assumed the turn). The four failed tries likely came from the choice-button bug, fixed in `83bec1ad` and now passed on the Deck (Done); one more try with the real AI is still owed. Evidence `workshop:test-evidence/plan81-P78-REOPEN-CHECKLIST.json`.

## After the quick start is opened and closed, the help chip stayed and the suggestion chips never took the row

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-10-01 (build `f0a4f2c4`), UNCLEAR:** not run. The only reset for the help flag, "Clear all plugin data", is not allowed in a test, so the fix rests on its unit tests and on the maintainer's first-install check (after opening the quick start and closing it, the help chip is gone and the suggestion chips are back). Evidence `workshop:test-evidence/plan78-P78-HELP-CHIP-DISMISS.json`.

Moved here from the roadmap entry on 2026-10-02 (docs sweep 3, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  Real, and there for weeks (the capture-then-mark order came in with `e7728fa9` on 3 August; the snapshot's help flag goes back to May); it only became plain once one chip fills the whole row. Cause: opening the quick start first saves a note of the session that still says "help not seen", and when the popup closes Decky builds a fresh panel that trusts that note over the stored flag. Fix: right after the note is taken, the popup marks the note itself as seen (`src/features/about/usePluginHelpModal.tsx`, `src/features/plugin-shell/bonsaiSessionSurvival.ts`); "Clear all plugin data" still brings the chip back. Tests: `src/index.helpChip.test.tsx`, 4 tests, 2 fail without the fix.

Moved here from the roadmap entry on 2026-10-10 (docs sweep, plan 87 batch 2), to keep the entry to five lines. Nothing was removed.

  **2026-10-01, UNCLEAR:** not run on the Deck; owed on a fresh install or "Clear all plugin data". Deck row **P78-HELP-CHIP-DISMISS**; evidence `workshop:test-evidence/plan78-P78-HELP-CHIP-DISMISS.json`, finding `workshop:test-evidence/plan78-PRESET-ONE-LINE-02.json`.
  **2026-10-03 (plan 81, build `afd2f444`), COULD NOT RUN again:** the stored flag came back to "1" by itself after Steam's web helper was restarted, so no help chip showed. It stays with the maintainer's first-install check (`workshop:test-evidence/plan81-P78-HELP-CHIP-DISMISS.json`).
  **2026-10-09 (plan 87 stand-in S1, this PC, not the Deck), UNCLEAR:** after "Clear all plugin data" the Main tab showed exactly one chip, "How to use bonsAI", and a "bonsAI - Beta Notice" box took the ring first (Got it closed it); but the D-pad could not reach the help chip at all on the stand-in (Up from the question box went to the tab bar), so the quick-start half could not run. The unreachable chip is being looked at in a separate fix (it may be Windows-only). Evidence `workshop:test-evidence/plan87-S-S1-HELP-CHIP.json` (setup `plan87-S-S0-SETUP.json` passed). Still owed.

## Named chat slots

**Deck runs of 2026-09-18 to 2026-09-23, moved here from the roadmap 2026-09-25 to keep it under its size
limit (word for word):**

- ★★★★★ `[chat]` **Named chat slots** — **VERIFY.** Redesign v3 landed 2026-08-30; the layout inverts to slot row,
  transcript, presets, Ask bar. Most rows pass on device. **As of 2026-09-18:** 05b passed (returning to a
  still-writing chat shows the question and partial text together); 05a's busy-indicator half, 06a and 06b
  failed (filed as its own bug above). **15d passed on the Deck 2026-09-23:** a fresh chat's title changed
  from "New chat" to the question 35 seconds after Ask, with the panel staying open and no reload — though the
  chat row was scrolled out of view at that exact moment, so nobody would actually have seen it change.
  **06c FAILED on the Deck 2026-09-23:** closing the Quick Access Menu (by the rig's GUIDE+A chord) while the
  answer was still arriving, then watching Steam's own toast window every 200 milliseconds for 150 seconds
  after the reply finished — no "Reply ready" notice ever showed, and reopening the panel showed none either.
  The rig has not yet proven its own toast-reading can see a toast at all, so the next run adds a control
  question before re-testing this row. **06c tried again 2026-09-23 with the control run first: still FAIL,
  cause found and fixed in `73be15f`.** The control confirmed the toast reader works (it caught an unrelated
  notice on its first read). Closing the menu properly took four B presses this time — the plugin's own
  panel was already closed after the second — and the reply finished 20 seconds later with the notice
  window read every 200 ms for 90 seconds; "Reply ready" never showed. Cause: the flag saying "a reply is on
  screen" was only written while the panel was open and was never cleared once it closed, so a reply that
  finished in the background read as already seen. **06c tried a fourth time on the Deck 2026-09-23 (flow
  E), PASS:** with the menu closed by four B presses, "Reply ready — Tap to open" appeared within 1 second
  of the answer finishing. Evidence `workshop:test-evidence/plan64-CHAT-SLOTS-V3-06c-try4.json` (+ two
  screenshots). [Detail](roadmap-completed.md#moved-from-the-roadmap-2026-09-02) · [More](../roadmap-details.md#named-chat-slots).

- ★★★★★ `[chat]` **Named chat slots** — **VERIFY.** Redesign v3 landed 2026-08-30; the layout inverts to slot row, transcript, presets,
  Ask bar. Most rows pass on device. **05b passed on the Deck 2026-09-18:** returning to the chat still writing
  showed the question and the partial text at once, nothing missing. Evidence
  `workshop:test-evidence/plan61-CHAT-SLOTS-V3-05b.json`. **05a's ask-bar-reads-busy half, 06a and 06b failed on the
  Deck 2026-09-18** — see the new "chat that is still writing does not look busy" bug above. Owed: **06c** (not
  attempted 2026-09-18) and **15d** (a recording made 2026-09-18 for the maintainer's own glance).
  [Detail](roadmap-completed.md#moved-from-the-roadmap-2026-09-02).
  **CHAT-SLOTS-V2-01 passed on the Deck 2026-09-17:** Down twice from the tab strip reaches the chat text, and Up retraces
  the same path. Evidence `workshop:test-evidence/plan57-QA-CHAT-SLOTS-V2-01.json`.

*Moved out of the roadmap on 2026-09-21, superseded by the current summary there.*

## Moved from roadmap-details.md 2026-10-22 (plan 97 third sweep, size trim)

Four sections no roadmap list links to any more (their entries are finished), moved out word for word to keep the long-notes file under its 100 KB ceiling.

## The open reasoning block does not scroll in steps like the answer; one Down jumps past the whole of it

Moved here from the roadmap entry on 2026-10-07 (plan 82 paperwork 6), when the entry went back to Bugs after its Deck check failed. Nothing was removed. The Deck check named in the old text below FAILED on 2026-10-07 (build `efd4258b`); the roadmap entry has the result.

What the fix was built to do (it was in Verify as "fixed 2026-10-07, `8e15cca2`, Opus helper"): With Show reasoning open, Down now pages through the reasoning about a screen at a time with the ring on the block, instead of jumping straight to the answer; once the block's end is on screen the next Down goes into the answer; Up does the same in reverse and lands on the line; B on the block closes it with the ring back on the line; a short block is one stop each way. The first commit (`28e23f90`) only draws the line and the block from one builder (no change a player sees); the third (`1323f7a3`) stops a quick second press inside the dock lift's 0.9 s window from throwing a long block to its end.

Before the fix (Deck 2026-10-07, plan 82, Deck block 1): Before the fix (Deck 2026-10-07, plan 82, Deck block 1): the open block is 818 px tall and one Down from the line moved the pane 555 px, almost the whole block. Evidence `workshop:test-evidence/plan82-M5-REASONING-SCROLL.json` and `.png`; the maintainer's recording `workshop:test-evidence/maintainer-2026-10-06-reasoning-scroll-recording.png`. **Unproven on the Deck:** the ring on the block is Steam's own default ring (no plugin style yet); if it is hard to see, a style rule is owed.

Owed on the Deck: row **P82-REASONING-BLOCK-PAGES** in [testing.md](../testing.md); skipped in Deck block 3b because its commits were not on the branch yet (`workshop:test-evidence/plan82-BLOCK3B-HANDOVER.json`). Tests: `src/features/answer/reasoning/buildReasoningFoldElement.walk.test.tsx` (37 of 39 cases fail without the fix), `src/features/answer/transcript/MainTabChatTranscript.reasoningBlockStop.test.tsx`.

**Closed 2026-10-07 (plan 82 paperwork 7):** the Deck check above is done. The first round failed in block 4 (build `efd4258b`); the second round (`ce8ace71`, landed `6b5d5f49`) passed in block 5. Done line in the roadmap; full entry in [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md). Evidence `workshop:test-evidence/plan82-P82-REASONING-BLOCK-PAGES-try2.json`.

## Walking Settings and Developer with the D-pad: the page moves at every press, then jumps at the end

Older notes, word for word, from the entry's open form (moved here 2026-10-11, plan 89 docs sweep pass 3).

  After the plan 87 fix (the entry "Walking some of the other tabs with the D-pad scrolls the tab a long way at each step", now in Done) the maintainer finds it better but not right. Wanted: the page does not scroll at every press; it moves only when the ring nears the edge, by a moderate amount, never a sudden page-sized jump because the end of the page was reached.
  The maintainer also wants a smooth glide instead of the current judder. Checked on the Deck's own screen; the monitor runs passed (`workshop:test-evidence/plan87-P87-B10-TAB-SCROLL-try3.json`).
  **2026-10-11 (plan 89 Deck block 1, a measurement, build `f561c0e5`):** Settings Down moved the page on 12 of 16 presses and Up on 13 of 14; Developer Down on 15 of 18 and Up on 13 of 16. Evidence `workshop:test-evidence/plan89-M1-TAB-WALK.json`.

## On the Settings tab, Left or Right on the Text size choices scrolls the page down

Older notes, word for word, from the entry's open form (moved here 2026-10-11, plan 89 docs sweep pass 3).

  With the ring on Text size, pressing Left or Right to change the choice also scrolls the tab down. The maintainer called it "very strange behavior". Cause not known. Related: the Text size row (Done, row P87-F6-TEXT-SIZE) and the entry below about the page moving at every press.
  **2026-10-11 (plan 89 Deck block 1, a measurement, build `f561c0e5`):** Left or Right moved the page 100.8, 81.2 and 64.1 px on three presses, while the row stayed on its line. Evidence `workshop:test-evidence/plan89-M1-TAB-WALK.json`.

## Some settings text ignores the Text size choice (Permissions tab and others)

Both open entries, word for word (moved here 2026-10-14, plan 93 docs sweep, when they went to Verify as one entry).

- ★★ `[ui]` **Some settings text ignores the Text size choice (Permissions tab and others)** — **OPEN, reported 2026-10-13 by the maintainer.**
  The Permissions tab's text, and text in other tabs, does not follow the Text size setting. Needs a sweep of every tab. Related: "Text size does not reach Steam's own controls" above.
- ★ `[ui]` **Text size does not reach Steam's own controls** — **OPEN, found 2026-10-11 (plan 89 Deck block 3c); the maintainer's call whether that is acceptable.**
  The toggle labels (for example "Remember what I typed") stay 16 px, and Steam's own confirm popups (for example "Clear session cache?") stay 22 and 16 px, at Small, Normal and Large. The plugin never targets Steam's own classes by name, so the words the plugin draws follow the setting and these do not. Evidence `workshop:test-evidence/plan89-P89-TEXT-SIZE-EVERYWHERE.json`.

## Plan 97 second sweep notes for entries closed in the fourth sweep (moved from roadmap-details.md 2026-10-22)

Nine blocks of the section "Plan 97 second sweep notes moved from the roadmap" whose entries passed on the Deck 2026-10-22 and went to Done (plan 97 fourth sweep). Moved word for word.

**Asking about an attached screenshot answered "incomplete stream" and no answer, twice, with the Deck's own AI (gemma4:e2b-it-qat) (older entry, word for word):**

- ★★ `[ask]` **Asking about an attached screenshot answered "incomplete stream" and no answer, twice, with the Deck's own AI (gemma4:e2b-it-qat)** — **OPEN, found 2026-10-18 (plan 96 block D, build `a29f9eb0`).**
  With a picture attached from the picker, two differently worded questions each came back after about 20 s with "incomplete stream" (no completion marker and no assistant text). The request went out with the picture (about 570 KB) and Ollama gave back nothing, with the model loaded and just warmed. The answer half of row P96-F5-PICKER failed on this. Evidence `workshop:test-evidence/plan96-P96-F5-PICKER.json`.
  **Confirmed by hand 2026-10-18 (plan 96 hand check 3, by touch; the picture's box reads "No game"):** the attach by touch works and the question "tell me about this game in the screenshot" was sent with the picture, but the answer was again "Ollama returned an incomplete stream for model 'gemma4:e2b-it-qat' (no completion marker and no assistant text)". So the attach itself, by touch and by controller, is fine; the model's answer is what fails. Evidence `workshop:test-evidence/plan96-HAND-screenshot-by-touch.png`, [checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 3.
  **Maintainer's call 2026-10-18:** scope now, fix later; scoping note [plan96-scope-screenshot-answer.md](../../../bonsAI-workshop/audit/plan96-scope-screenshot-answer.md).

**The About reply-language pick does not apply (older entry, word for word):**

- ★★ `[ui]` **The About reply-language pick does not apply** — **OPEN, found 2026-10-17 (plan 94 block 6, build `e9b50cc8`); confirmed by hand 2026-10-18.**
  Three picks in the Steam pop-up (Czech twice, Always English) closed with no change; the file stayed follow_system. Evidence `workshop:test-evidence/plan94-P94-ABOUT.json`.
  **2026-10-18 (plan 96 hand check 1, the maintainer, the Deck's own screen): FAIL.** The pick "just flips back to Follow system" ([checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 1). A real bug, not the test rig; the rig's half is settled.
  **Maintainer's call 2026-10-18:** scope now, fix later; scoping note [plan96-scope-reply-language.md](../../../bonsAI-workshop/audit/plan96-scope-reply-language.md).

**Maintainer's call: the glossary words are not underlined when the game is named but not running (older entry, word for word):**

- ★ `[reply]` **Maintainer's call: the glossary words are not underlined when the game is named but not running** — **OPEN, found 2026-10-17 (plan 94 block 7, build `e9b50cc8`).**
  With no game running, a question that names Deep Rock Galactic: Survivor got no underlined words (the glossary follows the running game only). Evidence `workshop:test-evidence/plan94-P94-GLOSSARY-NOGAME.json`.

**Maintainer's ask: with the AI on a PC on the home network, the answer should stream in a little bit quicker (older entry, word for word):**

- ★ `[reply]` **Maintainer's ask: with the AI on a PC on the home network, the answer should stream in a little bit quicker** — **OPEN, asked 2026-10-17.**
  The decode (letter scramble) look stays, but tighter on this setup: a shorter tail of scrambled letters behind the writing, a faster scramble, and text that grows faster. The AI on the Deck itself keeps today's feel. Needs a Deck run against a PC to measure how it looks and that the frame rate holds (see plan 69's frame-rate numbers).

**The About tab shows "Version 0.5.0" and no build id (older entry, word for word):**

- ★ `[ui]` **The About tab shows "Version 0.5.0" and no build id** — **OPEN, found 2026-10-17 (plan 94 block 6, build `e9b50cc8`).**
  A tester cannot tell which build is on the Deck from the screen. Evidence `workshop:test-evidence/plan94-P94-ABOUT.json`.

**At the Large text size, the Remove button splits its word and a few rows are cut or touch the panel's edge (older entry, word for word):**

- ★ `[ui]` **At the Large text size, the Remove button splits its word and a few rows are cut or touch the panel's edge** — **OPEN, found 2026-10-14 (plan 93 Deck block D4, build `5537e84c`). A lane started 2026-10-14.**
  On the Deck's own screen at Large: the knowledge base "Remove" button shows "Remov" with the "e" on the next line; the Story spoilers section line loses its summary and its row loses the last word ("on"); Developer rows, toggles and the "Jump to Steam Input" button run to the panel's edge with no right margin; some section lines read 78 to 92 percent visible at the strip's edge (92 percent also showed at Small on the Ollama tab, so that part is not new). The "Update knowledge base" button itself is fixed (it wraps to two lines). The evidence file calls the by-eye walk UNCLEAR and leaves which of these count to the owner. Evidence `workshop:test-evidence/plan93-P93-M10-TEXT-SIZE-after-try2.json`, pictures `plan93-P93-M10-TEXT-SIZE-after-large-*.png`.
  **2026-10-17 (plan 94 block 5, Deck's own screen, build `e9b50cc8`):** the "Remov" + "e" split was NOT seen at Large. Section summaries are cut already at Normal ("Hide spoilers until I tap on" shows 25 of 134 px); at Large the Story spoilers summary is 0 px wide with its arrow 3 px from the edge. Nothing runs past the right edge at any size. Evidence `workshop:test-evidence/plan94-P94-TEXT-SIZE.json`.
  **Plan 97 (call 3, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** a section summary with no room is hidden whole, never shown as a sliver.

**On the About tab the Steam-drawn "Follow system" language dropdown reads as a light button to the look check (older entry, word for word):**

- ★ `[ui]` **On the About tab the Steam-drawn "Follow system" language dropdown reads as a light button to the look check** — **OPEN, found 2026-10-18 (plan 96 block M, build `a1b00906`).**
  It is Steam's own control, so it is the maintainer's call whether to restyle it or exempt it from the look check. It shows when the ring is not on a link; in block D's run (ring on a link) it did not show. Evidence `workshop:test-evidence/plan96-QA-LOOK-About.json`, `plan96-QA-LOOK2-About.json`.
  **Plan 97 (call 3, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** exempted from the look check; Steam's own control is not restyled (lane L8, check **QA-LOOK-01** on About).

**After A on an open glossary word sends the Explain further question, the ring is on nothing until the next press (older entry, word for word):**

- ★ `[focus]` **After A on an open glossary word sends the Explain further question, the ring is on nothing until the next press** — **OPEN, found 2026-10-18 (plan 96 block E, build `f7413dbc`); also seen in plan 94.**
  The question goes out and the box closes, then no control holds the ring until the next press. Evidence `workshop:test-evidence/plan96-P96-F6-EXPLAIN-try2.json`; plan 94 saw the same after its glossary press (`plan94-P94-GLOSSARY.json`).

**On the Ollama tab, Up from Find LAN can skip the PC address box and the Save row and land on the second switch (older entry, word for word):**

- ★ `[focus]` **On the Ollama tab, Up from Find LAN can skip the PC address box and the Save row and land on the second switch** — **OPEN, found 2026-10-18 (plan 96 block G, build `73738058`).**
  Seen once in the Find LAN second try: Up from the Find LAN button went past the address box and the "Save current PC address" row to the second switch. The route up from this section is not the same twice (block F saw the same). Down, Right and Left in the row are fine. Evidence `workshop:test-evidence/plan96-P96-FINDLAN-try2.json`.

## Moved from roadmap-details.md 2026-11-16 (plan 104 sweep K3a, size trim)

Two blocks of closed entries' long notes, copied word for word, to keep roadmap-details.md under its size limit: the long notes of the freeze with a game running (closed) and plan 97's fourth sweep (every entry in it closed). The open ghost-tab-bar entry on the roadmap links to the second.

## Steam's screen froze after an answer with a game running and the Deck's own AI

Older dated notes moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 7), to keep the entry to five lines. Nothing was removed.

Moved here word for word on 2026-10-12 (plan 89 docs sweep, pass 4), to keep the entry to five lines:

**2026-10-11 (plan 89, `1f666dba`):** the lever is built (the maintainer's call 8). With a game running and the AI on this Deck, every request now asks Ollama to keep the model about a minute (`keep_alive` 1m) instead of the Unload delay; the log says which value was used. Tests `tests/test_ollama_keep_alive_rule.py`. **Deck 2026-10-11 (plan 89 block 5, build `9b4d0503`): the lever is in place and passed** (row P89-KEEPALIVE-GAME): with no game the model stayed loaded past 150 s (the Unload delay on this Deck is 15 minutes; the log says `keep_alive 15m`); with Deep Rock Galactic: Survivor running the model left memory about 65 s after the answer (log `keep_alive 1m: game running, AI on this Deck (setting 15m)`), with 2,402 to 2,478 MB available while it was loaded (`workshop:test-evidence/plan89-P89-KEEPALIVE-GAME-half1.json`, `-half2.json`). Owed: the reproduction try of the freeze. The freeze itself is not marked fixed. Older notes, including the two later runs that did not reproduce it (plan 81, Deck block 6, evidence `workshop:test-evidence/plan81-P81-FREEZE-AFTER-ANSWER.json`), are in [roadmap-details.md](../roadmap-details.md#steams-screen-froze-after-an-answer-with-a-game-running-and-the-decks-own-ai); the hunt itself is in the [audit note](../../../bonsAI-workshop/audit/plan81-freeze-after-answer.md).

  **2026-10-03, hunt written up: [audit note](../../../bonsAI-workshop/audit/plan81-freeze-after-answer.md).** The Deck's own AI log shows the model was already loaded when the question was asked and sat idle after the answer, so a cold load does not explain it (a cold load costs about 5.8 GB). The note's best guess, about 60 percent sure, is that the memory went to Steam's own page processes after the answer; which program grew is not known. The same steps after a restart, with 9 GB free, did not freeze (`workshop:test-evidence/plan81-DRG-01c-try2.json`). The freeze is measured again at the very end of the session.

  **2026-10-03, memory measured again (plan 81, Deck block 3b, build `9e68bce1`):** with the Deck's AI unloaded before the game started, 8.2 to 8.7 GB were free with the game up; with the AI loaded and the game running, 2.4 to 3.2 GB (lowest 2372 MB in the 5-second log, never under 1500 MB); no freeze in that block. The log has a gap of about two minutes around the first answer. Evidence `workshop:test-evidence/plan81-P81-B3B-GAME-MEMORY.json`.

  **2026-10-03 (plan 81, Deck block 4b, build `7e963807`), memory with the game:** with the Deck's AI unloaded before the game started (and the small search model too, to get over the 8,000 MB line), 8.3 GB were free with the game up. One question asked then took the lowest free memory to 1,623 MB (about 1.8 GB while the AI stayed loaded), above the 1,500 MB stop line; block 3b's lowest was 2,372 MB. One more question in the same state would not have been safe, so only one was asked. Evidence `workshop:test-evidence/plan81-P81-B4B-GAME-MEMORY.json`.

  **2026-10-03 (plan 81, Deck block 6, build `7e963807`): the two runs.** The AI was already loaded and warm, so the runbook's first short question was skipped. Run A (no page watcher): 2,529 MB free before the question, lowest 2,312 MB, 2,419 MB at 12 minutes; the answer finished about two minutes in; every read of Steam's page answered in 55 to 270 ms and the game was exited cleanly afterwards. Run B (a watcher reading the panel every 200 ms): 2,319 MB free before the question, lowest 2,089 MB; Steam's page process rose to 972 MB around the answer and fell back to 667 MB, and swap use rose from 140 to 214 MB and stayed there; every read answered in 55 to 280 ms. The game stayed flat (about 1.2 GB) and the AI's server flat (about 0.3 to 0.4 GB) in both. The Quick Access panel closed itself about four minutes after the answer in both runs, after which the page was throttled, so the watcher ran at full speed for only about 5.5 of the 12 minutes. A watcher kept at full speed for the whole time, and the original starting point of about 2.0 GB free, were not tried. Evidence `workshop:test-evidence/plan81-P81-FREEZE-AFTER-ANSWER.json`; the hunt is in the [audit note](../../../bonsAI-workshop/audit/plan81-freeze-after-answer.md).

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

**2026-10-03 (plan 81, Deck block 6, build `7e963807`): not reproduced in two runs.** The same low-memory state as the freeze (about 2.3 to 2.5 GB free, the AI loaded, Deep Rock running), once with nothing else on the page and once with a page watcher reading every 200 ms: Steam answered every read for 12 minutes, no freeze. Only Steam's own page process grew (556 to 705 MB, peak 972 MB); the game and the AI stayed flat. The original freeze started from about 2.0 GB free, which these runs did not reach, and the watcher ran at full speed for only about 5.5 of the 12 minutes. Evidence `workshop:test-evidence/plan81-P81-FREEZE-AFTER-ANSWER.json`.

## Plan 97 fourth sweep notes moved from the roadmap (2026-10-22)

Older entries and notes moved here, word for word, when the entries took a new note (plan 97 fourth sweep).

**A faded ghost of the tab bar (plan 97 L15), the "never reproduced" line, word for word:**

  Never reproduced in plan 97: with no game, 155 samples (`workshop:test-evidence/plan97-A-GHOST-NOGAME.json`); with a game, three pop-up rounds (the help chip once, "Delete chat?" twice) read Steam's row hidden at every read and showed no second strip in any screenshot (`plan97-P97-B-GHOST-1.json`, `-2.json`, `-3.json`). The second opinion: every earlier sighting had a finger on the screen.

**Switching tabs with LB/RB should glide (plan 97 G1-build), the known gaps, word for word:**

  Known gaps: Main gets only the line (its content has no box of its own to slide); the old page does not slide out (Steam removes it at once); with a game running only the line moves and the page holds still. The page slide sits inside the pane whose motion an older rule switched off to stop a flash on shoulder switches, so the Deck check watches for a flash.

**While an answer writes it briefly shrinks (plan 97 L4), the entry before the fourth sweep, word for word:**

- ★ `[reply]` **While an answer writes, it briefly shrinks by a line now and then (6 to 27 px)** — **VERIFY, fixed in part 2026-10-22 (plan 97 L4, `e4da5763`, `209f16ff`, `a19f5b8f`; the letter cells moved unchanged in `9b983587`). Was OPEN, found 2026-10-14 (plan 93 Deck block D1); the maintainer said fix it 2026-10-16 (call 1 of D131).**
  Three causes were measured in a browser with the plugin's stylesheet and fixed: a paragraph break (9 px), a single line break inside a paragraph (about 13 px on the Deck, the larger share) and the end of a list followed by a paragraph (6 px). A dip of about 2.6 px after a heading line remains (and in the two non-default scramble styles), recorded for block E.
  Owes Deck row **P97-L4-ANSWER-DIPS** (block E3): no drop over 2 px while writing; a heading-line dip of about 3 px is recorded, not failed. Evidence of the failure `workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json`. Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).

**After a Steam box Down stops moving the ring (plan 97 L14), the entry before the fourth sweep, word for word:**

- ★★★ `[focus]` **After a Steam box, or the menu closing, Down stops moving the ring until the plugin is reloaded** — **VERIFY, fixed 2026-10-22 (plan 97 L14: `2b924080`, `6da3e2d7`, `2263aa83`). Was OPEN, seen ten times by 2026-10-18 and twice more in plan 97 block B.**
  Cause, from block B's readings: after a Steam box or the menu closing, the panel's page comes back without the browser's focus (`document.hasFocus()` false); the plugin's own plain focus moves then do nothing while Steam's own transfers still work. Now the moves from the question box, the Ask strip's buttons and the Show reasoning line, and Down from a Settings section line, go through Steam's transfer when the page has lost focus, and each one is logged (`dpad.lostFocusHop`). Left and Right from the question box with focus lost may still leave the panel (known).
  **Deck 2026-10-22 (plan 97 block B, build `73738058`, before the fix):** stuck reproduced after the plugin's "Close menu & take screenshot" and the chord reopen (FREEZE-2: Down dead from the question box; Left, Right, LB/RB, three menu close-and-reopens and a reopen from the Decky list did not clear it, only a plugin reload did) and again after Steam's "Delete chat?" box and B (game up about 6 minutes); FREEZE-1 and FREEZE-3 moved on every Down. Evidence `workshop:test-evidence/plan97-P97-B-FREEZE-1.json`, `-2.json`, `-3.json`, `plan97-P97-B-AFTER-POPUP-FOCUS.json`.
  Owes Deck rows **P97-L14-FREEZE** and **P97-L14-SECTIONS** (block E11); they count only when the page reads no focus, and are UNCLEAR if that state is not reached in six tries. Every reading: [plan 95 § 13](../../../bonsAI-workshop/planning/95-readme-refresh.md#13-appendix-the-d-pad-freeze-readings-from-filming-2026-10-17); older entry: [roadmap-details.md](roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22).

**Opening the plugin with the test rig failed twice after a plugin reload (plan 97), the entry before the fourth sweep, word for word:**

- ★ `[QA]` **Opening the plugin with the test rig failed twice after a plugin reload** — **OPEN, failed again 2026-10-22 (plan 97 block A, build `73738058`); fixed again that night, proof owed. Still failing 2026-10-12 (plan 92, Deck block 2, build `d553a5b4`). The rig fix of 2026-10-11 (rig commits `59d1698`, `28e7325`) was loaded and did not cure it. Was seen 2026-10-11 (plan 88, build `68317980`).**
  After a plugin reload with no game running, the first try to open the plugin failed in 3 of 3 rounds (round 1 on the connection to Steam's debugger, rounds 2 and 3 because the Quick Access pane did not appear); the next try always worked (round 1 needed a third). Row **P89-RIG-OPEN-AFTER-RELOAD** failed. Evidence `workshop:test-evidence/plan92-P89-RIG-OPEN-AFTER-RELOAD.json`; the first sighting `workshop:test-evidence/p88-DECK-RESTORED.json`.
  **2026-10-14 (plan 93 lane R):** fixed on a branch in the rig's own repo. **2026-10-22 (plan 97, call 1, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** that branch was merged into the rig's main and the server rebuilt before go; fixed in the rig's repo, and the Deck proof is owed (block A, row **P89-RIG-OPEN-AFTER-RELOAD**).
  **2026-10-22 (plan 97 block A, Deck, build `73738058`):** the fix merged before go FAILED: the first try failed in 2 of the 2 counted rounds (round 1 not counted, the tool's connection closed). The tool waited for the Quick Access page, not for the plugin's own tab; waiting 90 s with the menu open did not bring the tab back, closing and reopening the menu did. Fixed again that night in the rig's repo (the open call now closes and reopens the menu when the plugin's tab is missing) and merged into its main (`43afc0b`). It loads only in a new chat; proof owed in block D1 (row **P89-RIG-OPEN-AFTER-RELOAD**, second try). Evidence `workshop:test-evidence/plan97-P89-RIG-OPEN-AFTER-RELOAD.json`.

<!-- The two Plan 97 sweep sections below were moved here from roadmap-details.md on 2026-11-19 (cancel and slow controls sweep, size trim), word for word. -->

## Plan 97 second sweep notes moved from the roadmap (2026-10-22)

Older entries and dated notes moved here, word for word, when the entries were rewritten for Verify or took a new note (plan 97 second sweep).

**A spoiler line inside a bold heading shows raw ** marks (older entry, word for word):**

- ★ `[reply]` **A spoiler line inside a bold heading shows raw ** marks** — **OPEN, found 2026-10-14 (plan 93 Deck block D1).**
  A hidden block written on one line inside a heading (for example "**7." on a long answer) leaves the bold marks showing as plain text. The code that opens a one-line hidden block out of a heading (`expandOneLineSpoilerFences`, found by lane O3) does not carry the bold marks over. Seen again on the Deck 2026-10-14 (block D3, build `8ff99a0a`): the two asterisks before "7." are still in the drawn text of the section that holds the hidden block. Evidence `workshop:test-evidence/plan93-P93-O3-SPOILER-CUT-D3.json`.

**While an answer writes, it briefly shrinks by a line now and then (6 to 27 px) (older entry, word for word):**

- ★ `[reply]` **While an answer writes, it briefly shrinks by a line now and then (6 to 27 px)** — **OPEN, found 2026-10-14 (plan 93 Deck block D1); the maintainer said fix it 2026-10-16 (call 1 of [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page)).**
  The Deck measured 6 to 27 px dips, seven times in one answer, none at the finish; last night's measurement shows the same. Likely the letter scramble's paragraph gap settling (lane O3's reading, not proven). Seen again in block D3 (two dips of 8 px, `plan93-P93-M4-ANSWER-FINISH-after-chip-D3.json`). Evidence `workshop:test-evidence/plan93-P93-M4-ANSWER-FINISH-after-try2.json`.
  **Call 2026-10-16:** a helper changes how the letter scramble draws a paragraph gap; the Deck then measures that the 6 to 27 px shrinks are gone.

**With an external controller, Steam's on-screen keyboard does not appear for Rename chat (nor with Steam + X); it works on the Deck itself (older entry, word for word):**

- ★★ `[platform]` **With an external controller, Steam's on-screen keyboard does not appear for Rename chat (nor with Steam + X); it works on the Deck itself** — **OPEN, a real bug to fix (the maintainer's call 2026-10-18); found 2026-10-18 by the maintainer's hand check (plan 96 check 2, the Deck's own screen).**
  On the Deck itself the keyboard pops up and the rename works (passed). With an external controller it never shows, even with Steam + X. The maintainer: "That's still a bug that needs to be fixed. A user on the couch with a controller cannot use that part of the plugin." Evidence: the maintainer's answer on the [checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 2; no picture.

**A faded ghost of the tab bar is left drawn over the chip row after touching the screen (older entry, word for word):**

- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **OPEN, failed by hand 2026-09-23 (build `a224fb6`) and again 2026-10-18 (build `f7413dbc` or `bba825e5`); raised to three stars by the maintainer 2026-10-18.**
  **2026-10-18 (plan 96 hand check 7): confirmed by hand, FAIL (rows TAB-BAR-GHOST-01 and P84-TABS-02).** With Deep Rock Galactic: Survivor running, right after tapping the "How to use bonsAI" chip while re-asking a Strategy question ("I'm at: Managing the initial tutorial area"), a second strip is drawn over the top of the chat: the L1 and R1 badges with the Search and bonsAI icons and a greyed "61 earlier" pill behind them. The session's reading: it looks like Steam's own bumper tab-switch hint (the L1/R1 bar Steam draws while a bumper is held), left stuck after the touch, not the plugin's own tab bar; unproven. Evidence `workshop:test-evidence/plan96-HAND-ghost-tab-bar.png`, [checks page](https://claude.ai/artifact/FTe9Lr1sS2Kfrj8nBTVrhi), check 7.

**Switching tabs with LB/RB should glide, not jump (older entry, word for word):**

- **Switching tabs with LB/RB should glide, not jump** (older line)
  Mock-ups are owed later, drawn from the real tab bar's icons and sizes. A rough first sketch exists ([sketch](../demos/tab-switch-mockups.html): plain squares for icons, never checked by pressing the buttons), and no video of today's tab switching exists yet to compare against.

**The tab bar's icons are hard to see on the Deck's own screen (older entry, word for word):**

- ★★ `[ui]` **The tab bar's icons are hard to see on the Deck's own screen** — **VERIFY, built 2026-10-12 (plan 92: `6b126422`, `4ffc612a`, then heavier again in `21176d82`). Was OPEN, reported 2026-10-12 (plan 92).**
  **First try:** about 3 percent more bright pixels, no icon clearly heavier. **Second try (`21176d82`):** Search, Ollama, Settings, Permissions and Developer show 29 to 39 percent more ink than before; Main 23 percent; About 16 percent (the "i" hardly changed). "Noticeable side by side at 3x; at normal size it is a modest change, not dramatic."

## Plan 97 third sweep notes moved from the roadmap (2026-10-22)

Older entries and dated notes moved here, word for word, when the entries were rewritten for Verify or took a new note (plan 97 third sweep).

**The ring does not show properly on the "How to use bonsAI" chip (older entry, word for word):**

- ★ `[focus]` **The ring does not show properly on the "How to use bonsAI" chip** — **OPEN, found 2026-10-22 by the maintainer's eye (the checks page).**
  His note: "make sure the focus ring works on the How to use bonsAI chip". It is the help-chip half of row **CHIP-BUTTON-06**, which stays open. Plan 97 block A measures it (**P97-A-HELP-CHIP-RING**).
  **2026-10-22 (plan 97 block A, the monitor, build `73738058`):** the help chip could not be shown (it appears only on a first run; block B shows it on purpose, not run yet), so its half is not read. A normal suggestion chip with the ring on it shows only the soft blue fill and no white ring; its left edge sits exactly at the panel's left edge, so a ring drawn outside it would be cut off. Evidence `workshop:test-evidence/plan97-A-HELP-CHIP-RING.json`. Stays open.

**Switching tabs with LB/RB should glide, not jump (older entry, word for word):**

- ★ `[tabs]` **Switching tabs with LB/RB should glide, not jump** — **OPEN, asked 2026-10-17. Mock-ups must be done and one picked before any building.**
  Today the next tab simply appears. The maintainer wants a subtle animation that makes the change easy to follow by eye (for example, the active marker sliding to the next tab while the page eases across). It must respect reduced motion and never delay the next press.
  Mock-ups drawn 2026-10-22 (plan 97 lane G1, `65ef9074`): three options at true size from the real tab bar, each with a Reduced motion twin ([mock-ups](../demos/tab-switch-mockups.html), published for the pick: <https://claude.ai/artifact/DdRGuwdixAkPxx3YWZkSr6>). The maintainer's pick is owed; nothing is built. The first sketch's line moved to [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **Plan 97 (call 1, [D134](../audit/maintainer-decisions-locked.md#d134--locked-2026-10-22-raised-2026-10-22--plan-97-the-bug-list-and-the-verify-list-toward-zero-the-second-sweep-the-ten-calls)):** stays in the plan: mock-ups first (lane G1), then the maintainer's pick, then the build.

**After a Steam box, or the menu closing, Down stops moving the ring until the plugin is reloaded (older entry, word for word):**

- ★★★ `[focus]` **After a Steam box, or the menu closing, Down stops moving the ring until the plugin is reloaded** — **OPEN, seen ten times: nine on 2026-10-17 by the README filming (plan 95: five on the Deck's own screen, four on the monitor), one on 2026-10-18 (plan 96 block E); after the plan 94 sighting below.**
  Up keeps working; Down is dead from the question box, an answer, "Hide details" or the notes line. Triggers seen: Delete chat's box, the Your notes box, Steam's settings, a plugin reload, and most often (3 of 4 tries on the monitor) the plugin's own Close menu & take screenshot then reopening the menu; one more close and reopen cleared it. In every stuck reading the panel page had no focus (`document.hasFocus()` false; true in every working one), and `window.focus()` could not give it back, so the plan 76 refocus guard cannot work there. Not every time.
  Every reading and the next steps: [plan 95 § 13](../../../bonsAI-workshop/planning/95-readme-refresh.md#13-appendix-the-d-pad-freeze-readings-from-filming-2026-10-17). Same root cause likely as the Settings case in the entry below. Planned in [plan 96](../../../bonsAI-workshop/planning/96-ship-ready-bug-session.md) row R1.
  **2026-10-18 (plan 96 block V, Deck's own screen): not reproduced in nine tries.** Three on the About language pop-up route (`workshop:test-evidence/plan96-P96-R1-TRIGGER-1.json` to `-3.json`), three with the plugin's own screenshot then reopen (`plan96-P96-R1-TRIGGER-B-1.json` to `-3.json`), three controls (`plan96-P96-R1-CONTROL-1.json` to `-3.json`): the page had focus and Down moved every time. Root cause still unknown; the README's known-problems line keeps "reload the plugin". Stays OPEN.
  **2026-10-18 (plan 96 block E, build `f7413dbc`), the tenth sighting and the clearest state so far:** Deep Rock Galactic: Survivor running about 5 minutes after launch, the help chip showing (the first-run test had just wiped the browser flags). Down from the question box was dead with the box empty or filled; the page's active element was the Ask button and `document.hasFocus()` was false. Left, Right, LB/RB, three menu close-and-reopens and reopening the plugin did not clear it; one plugin reload did (9 GB free). Evidence `workshop:test-evidence/plan96-P96-F6-EXPLAIN-try2.json` (its "blocked_route_first" field); block D saw the same dead state with a game up, cleared the first time by two menu chords and the second time only by a reload (`plan96-P96-F6-EXPLAIN.json`). Nine tries without a game did not reproduce it (above): a running game right after launch is now the strongest suspect.

**A faded ghost of the tab bar is left drawn over the chip row after touching the screen (older entry, word for word):**

- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **OPEN, failed by hand 2026-09-23 (build `a224fb6`) and again 2026-10-18 (build `f7413dbc` or `bba825e5`); raised to three stars by the maintainer 2026-10-18.**
  After Show details → Session, both tab bars stayed drawn at once. The D-pad half did not reproduce (2026-09-28, 2026-09-29); the touch half needs a finger and is on the maintainer's checks page (plan 77).
  Row **TAB-BAR-GHOST-01** in [testing-manual.md](../testing-manual.md). Older notes, including plan 81 and plan 84: [details](../roadmap-details.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).
  **2026-10-18 (plan 96 hand check 7): confirmed by hand, FAIL (rows TAB-BAR-GHOST-01 and P84-TABS-02).** The full note, with the picture and the session's reading, moved to [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).
  **2026-10-22 (plan 97 block A, no game, the monitor, build `73738058`):** the ghost strip was never shown in 155 samples (baseline, a new chat view and one D-pad press) (`workshop:test-evidence/plan97-A-GHOST-NOGAME.json`). The pop-up half could not run (the help chip shows only on a first run). The game half waits for block B, not run yet.
  **Maintainer's call 2026-10-18 (raised to three stars):** "We need to dive deep into the plugin code and figure out the root cause. This has been happening for weeks/months ever since we started updating the tab bar. That's the old old tab bar, like a zombie, it keeps rearing its head. It seems caused by, or reacting to, touchscreen activity and popups. We need to nail this down." Scoping note, 2026-10-18: [plan96-scope-ghost-tab-bar.md](../../../bonsAI-workshop/audit/plan96-scope-ghost-tab-bar.md).

**Tab sections: the D-pad ring goes wrong after sections are opened (the 2026-10-17 note, word for word):**

  **2026-10-17 (plan 94 block 6, Deck, build `e9b50cc8`): seen once, with a possible trigger.** After a Steam pop-up (the About language list) and Steam's browser, Down from an open section line on Settings stopped moving the ring: the page's own focus moved to the switch below while the ring stayed on the line. A Quick Access close and reopen did not clear it; a plugin reload did, which also folds the sections, so the two causes could not be told apart. Evidence `workshop:test-evidence/plan94-P94-DEV-TAB-ON.json`, `workshop:test-evidence/plan94-P94-RING-STALL.json`.

**The streamed answer's own redraws were costing most of the panel's frame rate (the 2026-10-11 note, word for word):**

  **2026-10-11 (plan 89 block 5, build `9b4d0503`, Deep Rock Galactic: Survivor, answer from this PC's AI):** the panel drew a median of about 60 frames a second while the answer wrote (lowest slice 54.9). Not a full fight: the game paused itself on a level-up screen about 40 s into the run. Row SCR-10 stays owed for a real fight; the look is the maintainer's. Evidence `workshop:test-evidence/plan89-SCR-10-FIGHT.json`.

## Moved from roadmap-details.md 2026-11-19 (plan 108 bookkeeping, size trim)

Long notes of entries that have closed, copied word for word, to keep roadmap-details.md under its size limit. Whole sections come first, each under its own heading as it stood. After them, the blocks taken out of sections that also hold open entries' notes, each group under a heading that names the section it came from.

## Adjustable text size in Settings

- ★★★ **Adjustable text size in Settings**
  - **Goal:** A setting that scales the plugin's text so a reply can be made larger for reading at a
    distance, or smaller to fit more on screen — the second of which serves the vertical-space goal
    above.
- **Built so far:** a UI scale section exists (Handheld or Couch size, with an Apply button). It is hidden for 0.6.0 and returns when the Developer tab is on (commit `12227980`).
  Still open: whether two steps are enough for reading at a distance, deciding what must not scale (icons and the 300px column; design-language Rules 1 and 6), and whether to show it again.

## The chat summary reads oddly in places

Older dated note moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the entry at five lines. Nothing was removed.

  **2026-10-01 (plan 78, Deck block 2, build `1fe0787a`), partly passed:** the Sum up button could not be pressed (greyed out: the one test chat had already summed itself up), so the two cards the chat made by itself that morning were read. No "Games:" line names a non-game. One card still has a line that says nothing ("Stuck on: No specific current sticking point mentioned, ..."), the kind the fix leaves on purpose because something follows the empty phrase. **Still owed:** "a chat opened in a game shows that game first" needs a test chat opened in a game. Evidence `workshop:test-evidence/plan78-P78-SUMUP-WORDING.json`.

Moved here from the roadmap entry on 2026-10-02 (docs sweep 3, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  Measured on this PC's copy of the Deck's model, 45 summaries: a non-game on the Game line in 24 before, 0 after; lines that say nothing, 25 lines before, 10 after (the rest carry a clause and are kept on purpose); real lines lost, 0. Unit tests: `tests/test_chat_summary_tidy.py` (23), one in `tests/test_chat_summary_service.py`. Deck row **P78-SUMUP-WORDING**: partly passed, below.

## The walk check calls a stop hidden when a corner icon merely overlaps its box

Moved here from the roadmap entry on 2026-10-02 (docs sweep, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  **2026-10-01 (plan 78, Deck block 2, build `1fe0787a`):** compared by the text's own line box, the answer's last line overlapped the Copy icon by 7 by 3 px. Evidence `workshop:test-evidence/plan78-QA-FREE-PLAY-01-NOGAME.json`.

  **2026-10-03 (plan 81):** fixed in the Deck tools project (commit `cde1c0e`, not pushed): the walk check now judges a control with words by where its words are. It takes effect after the tool server restarts. Entry moved to Verify; row **P81-WALK-READS-WORDS**.

  **2026-10-07 (plan 82, Deck block 2, build `60b8c57f`), passed on the Deck:** the question row and the answer sections read 100% visible; the old false alarm did not appear. Entry moved to Done and the archive. Evidence `workshop:test-evidence/plan82-P81-WALK-READS-WORDS.json`.

## While reading an answer, the Show details line takes the suggestion chip's place above the question box

Moved here from the roadmap entry on 2026-10-03 (plan 81 paperwork 8), to keep the entry short. Nothing was removed.

**Deck 2026-10-02 (build `c98f749e`):** the slot's wording, the chip's return, B closing details with the ring staying, and Up from the slot or a chip pass. **Still owed:** reaching the slot's line from the question box and pressing A on it (needs a right-stick scroll, the maintainer's hand check, checks page, Friday check 4), and the closed line landing 8 px inside the top.

Row **P79-SHOW-DETAILS-SLOT**. Evidence `workshop:test-evidence/plan79-P79-DETAILS-SLOT.json`.

## The mic stops after about 3 or 4 seconds of speech

Older notes moved here from the roadmap entry on 2026-10-11 (plan 89 docs sweep pass 2), when the entry moved to Verify. Nothing was removed. The heading the entry carried before: **OPEN again 2026-10-10 (reopened from Done): with a real voice on tiny.en it still stops after 3 or 4 seconds. First found by the maintainer 2026-10-09 on the Deck.**

The loudness-gate fix (`d73f9f5a`) made a recorded ten-second sentence come through whole on tiny.en, but only through a pretend microphone (row P87-VOICE-QUIET-SENTENCE, passed on the Deck 2026-10-10; evidence `workshop:test-evidence/plan87-P87-VOICE-QUIET-SENTENCE.json`). A real voice still stops early on tiny.en. On base.en the maintainer did not see the early stop.

Cause of the stop that remains: not known. Related: the repeat bug and the entry about making base.en the default speech model (both Done 2026-10-11, plan 88). Earlier record: [archive/roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md).

**2026-10-10 evening (Deck, build `532761e2`, a recorded voice, no game):** not reproduced on either model: recorded 15- and 21-second questions grew to the end on tiny.en and on base.en (`workshop:test-evidence/v1010-VOICE-TINY-NOGAME.json`, `workshop:test-evidence/v1010-VOICE-BASE-NOGAME.json`). Stays OPEN: it was seen with a real voice only, so a real voice is the check.

**2026-10-11 (plan 88, build `68317980`):** not seen with a recorded voice on the new build: 15- and 21-second questions grew to the end and the live text never went empty (`workshop:test-evidence/p88-VOICE-WHOLE-NOGAME.json`). A guess from reading the code, not tested: the screen writes "what the mic wrote" before the box's text, and if Steam does not batch those two updates, the rule "the box was emptied, so dictation is over" can fire on the first words. Plan 88 does not touch this. Owed: the maintainer's real voice.

## The ring can vanish on the Search tab after closing a game note when a new word arrives

Older open-form text, word for word (moved here 2026-10-14, plan 93 docs sweep, when the entry went to Verify).

- ★ `[tabs]` **The ring can vanish on the Search tab after closing a game note when a new word arrives** — **OPEN, seen once on the Deck 2026-10-12 (plan 92, block 3); a sighting, not yet checked.**
  One press of Up brought the ring back. Lane N3c names a likely cause: a move onto a stop that is drawn in the same moment falls back to a plain focus that Steam's ring does not follow (`src/features/search-tab/SearchTab.tsx` about line 189, and `hop` in `useSearchNav.ts`). Needs a Deck reading first. The Search tab evidence files (`workshop:test-evidence/plan92-P90-SEARCH-TAB-WALK.json`, `-KB.json`) do not hold the sighting.

## Plan 94 notes moved from the roadmap (2026-10-17)

**Tab sections: the D-pad ring goes wrong after sections are opened (older note, word for word):**

  **2026-10-13 (plan 93):** (b) not reproduced: with every section open, the Ollama tab walks 19 stops down and the same 19 up, Terse mode a stop both ways; Settings walks 23 stops each way, clean. (b) waits for the maintainer's exact steps. Evidence `workshop:test-evidence/plan93-P93-M1-FOLDED-RING-OLLAMA.json`, `-SETTINGS.json`.

## Plan 103 sweep K10 notes moved from the roadmap (2026-11-10)

Moved word for word when the mic entry passed on the Deck and moved to Done.

- ★ `[voice]` **With the mic off, the log shows "voice: stop pressed, no recording was running" lines (six in one clean-install run)** — **VERIFY, fixed 2026-11-09 (plan 103 lane B1, `f38156b2`). Was OPEN, found 2026-10-23 (plan 99 clean install).**
  The microphone was never started and its permission was off, yet the log carried six of these lines in one run, near the deck-driver's A presses. Harmless noise. Evidence `workshop:test-evidence/plan99-P99-TIER4-LOG.json`. For 0.6.1.
  **Fixed 2026-11-09:** the cause was the screen's clean-up when it goes away, which asked the back end to stop, not the two callers the plan named; it no longer asks when no recording ran. Owes **P103-MIC-LOG-01**: with the mic off, open and close the panel six times and look for none of the lines (six A presses would not exercise it).

## Plan 103 sweep K11 notes moved from the roadmap (2026-11-10)

Moved word for word when the quick-start box passed on the Deck and moved to Done.

- ★ `[docs]` `[first-run]` **The quick-start box ("Using bonsAI") leads with the home-PC story and never mentions the Install Ollama button** — **VERIFY, fixed 2026-11-09 (plan 103 lane B1, `777bf0dc`). Was OPEN, found 2026-10-23 (plan 99 clean install).**
  A new player who opens the box on a fresh Deck reads about entering a PC's LAN address and "every ask will fail" first, and is never pointed at the Install Ollama button on this Deck. Evidence `workshop:test-evidence/plan99-P99-TIER4-NO-DEV.json` (its seen field quotes the box).
  Not a release blocker under plan 71's line; for 0.6.1.
  **Fixed 2026-11-09:** the box now leads with running the AI on the Deck. Owes **P103-QUICKSTART-01**: a screenshot for the maintainer's eye on the checks page.
  **Deck 2026-11-10 (plan 103 block D1, build `3eabdfa27ab3`): P103-QUICKSTART-01 FAILED.** The box is on the Main tab and names this Deck first, but its title and first lines were above the top of the screen (`workshop:test-evidence/plan103-P103-QUICKSTART-01.json`). Cause: it used Steam's own popup, which has no height limit; it had been too tall since October and the new opening paragraph added to it. **Fixed 2026-11-10 (`4f1cff37`):** it now uses the plugin's shared two-button box (fixed height, the text scrolls, Down and Up read it, the ring opens on "Got it"), so it also looks like the other confirm boxes; the look is yours to judge from a picture. Owes **P103-QUICKSTART-02**: Deck check running in block D2's third part (no evidence file yet).

## Blocks of closed entries from "Small and cosmetic, as filed" (moved 2026-11-19)

- ★★ **Focus ring styling is inconsistent** between plugin controls and Steam's own — **PARTIAL.** Modal scoping shipped; a blanket rule was
  tried and reverted in favour of Steam's native outline.

## Blocks of closed entries from "Plan 96 notes moved from the roadmap (2026-10-18)" (moved 2026-11-19)

**qwen2.5vl should not be the model downloaded first (older note):**

  **Deck 2026-10-14 (plan 93 Deck block D3, build `8ff99a0a`):** the starter-set box and run passed (row P93-B3-STARTER-DECK: gemma and nomic skipped as already there, tiny.en and base.en downloaded, `workshop:test-evidence/plan93-P93-B3-STARTER-DECK-D3.json`), and under "Open source only" neither qwen2.5vl:3b nor qwen2.5:3b is offered while gemma4:e2b-it-qat is (row P93-B3-POLICY, `plan93-P93-B3-POLICY-D3.json`; the screen has no word "Automatic" for the try orders, UNCLEAR). The run re-ran the Ollama installer although Ollama was in ~/.local/bin (`511a61fb`) and the button stayed on the open screen after the run (`08f67393`); **both fixes owe a re-check on the Deck** (row P93-B3-STARTER-DECK). **Stand-in 2026-10-14 (plan 93 block S1, this PC, build `7888115e`, Steam offline), passed on the stand-in (this PC), the plan's machine for a wipe:** row P93-B3-FIRST-RUN: after Clear all plugin data the first-run notice was 36 words with one button, the Local runtime (beta) notice came once at 39 words naming no model and did not return after close and reopen, and the starter-set box (reached from the AI models screen) named gemma4:e2b-it-qat, nomic-embed-text, tiny.en and base.en, about 4.5 GiB, never qwen2.5vl, Cancel first (`workshop:test-evidence/plan93-P93-B3-FIRST-RUN-standin.json`). Row P93-B3-POLICY on the stand-in: neither qwen2.5vl:3b nor qwen2.5:3b listed, gemma4:e2b-it-qat first under Deck essentials (`plan93-P93-B3-POLICY-standin.json`; a stand-in pass, not a Deck pass). **Stays in Verify only for the Deck re-check of the installer and button fixes (`511a61fb`, `08f67393`).**

**While reading an answer, the Show details line takes the suggestion chip's place above the question box (older note):**

  **2026-10-06, the maintainer by hand:** both lines were on screen at once (the slot's copy and the answer's own line under the rating buttons), and the maintainer's rule is that the answer's own line goes away while the slot holds it, with a smooth change on scroll. Filed as its own ★★ bug ("Both Show details lines show at once", now in Verify → Bugs): **2026-10-07 (plan 82, `8bfe1802`) fixed**, the answer's own line now fades out while the slot holds the copy; row **P82-ONE-DETAILS-LINE** passed on the Deck 2026-10-07 (block 3b, build `e34b0d57`; the bug is now in Done). The right-stick hand check (steps 3 and 4) is still owed.

**After pressing Stop on the mic, the next mic press does not work (older note):**

  **2026-10-10 evening (build `532761e2`, a recorded voice, no game):** not reproduced. On base.en, Stop then the mic about 18 s later started a new recording and added words (`workshop:test-evidence/v1010-VOICE-BASE-NOGAME.json`); on tiny.en, about 3 s later, the same (`workshop:test-evidence/v1010-VOICE-TINY-NOGAME.json`).

## Blocks of closed entries from "Plan 103 sweep K2 notes moved from the roadmap (2026-11-10)" (moved 2026-11-19)

**Bugs: tab sections entry, the older-note pointer line, as it stood:**

  **Older note (2026-10-13, plan 93):** moved to [roadmap-details.md](../roadmap-details.md#plan-94-notes-moved-from-the-roadmap-2026-10-17).

## Blocks of closed entries from "Plan 104 sweep K2 notes moved from the roadmap (2026-11-16)" (moved 2026-11-19)

**Bugs entry: on Main, the second suggestion chip's words are cut (as it stood)**

- ★ `[ui]` **On Main, the second suggestion chip's words are cut and reach the screen's right edge** — **OPEN, found 2026-11-10 (plan 103 Deck block D1, row QA-LOOK-01-p103, UNCLEAR).**
  The look check found About clean; on Main the chip's words are cut. Evidence `workshop:test-evidence/plan103-QA-LOOK-01-p103.json`. **2026-11-14:** probably a long label caught mid-scroll, not a cut label; block D0 confirms, plan 104 lane T3 fixes the look check, and the chip's new look is plan 105's (your call there: keep the sliding, fade the cut ends).

**Bugs entry: the Settings screen still read the old Ollama version (as it stood)**

- ★ `[ollama]` `[ui]` **The Settings screen still read "Ollama v0.40.9" after the Ollama update had made it 0.40.16** — **OPEN, found 2026-11-15 (plan 104 Deck block D0a).**
  It still read 0.40.9 when the driver last looked; whether it ever refreshes by itself was not checked. Evidence `workshop:test-evidence/plan104-P104-KB-THREADS-01-try2.json`.

**Bugs entry: first start, Install Ollama asked to turn on Internet downloads (as it stood)**

- ★★ `[ollama]` `[perms]` **First start: Install Ollama failed and asked to turn on Internet downloads, though every permission was already on** — **OPEN, reported 2026-11-11 by the maintainer.**
  On the first-start run the maintainer switched on all permissions, pressed Install Ollama, and it failed with a message to turn on Internet downloads. Check the whole first-start run: whether the popup reads the permission it just set, or an old copy of it. May be the same crash as the ★★★ entry on the install timing out (fixed 2026-11-11 and passed on the Deck 2026-11-15; it now sits in [Done after v0.6.0](#done-after-v060)): a permission saved after that crash never reached the back end. Plan 104 lane B1.

**Verify entry: a long chat's summing-up gave up after 68 seconds (as it stood)**

- ★ `[chat]` **A long chat's summing-up gave up after 68 seconds ("Couldn't sum up the chat this time")** — **VERIFY, hardened 2026-11-09 (plan 103 lane B2, `4de0db3e`, `c72e3db2`, `a7256a2b`); cause not proven. Was OPEN, found 2026-10-25 by the Deck driver (plan 98 block KS).**
  In the test chat (over 40 questions), a Strategy question about Hollow Knight showed "Couldn't sum up the chat this time, so this answer only knows the newest turns" before the answer; the summing-up ran about 68 seconds first. Cause unknown; a model still loading is one guess, unchecked. The answer itself was fine. Evidence `workshop:test-evidence/plan98-P98-GLOSSARY-FIRST-01.json` (side_effect) and its `-answer.png`.
  **Hardened 2026-11-09:** a summary the AI wrapped in a plain code fence is kept, not thrown away; the log now says why a summary call did not finish ("chat_summary: failed in X s (reason: ...)", "ask_ollama: chat summary failed"), and the line a player reads says why too. The Deck keeps no log from that night, so the cause is not proven. Owes **P103-SUMUP-01**: if it fails again the line says why; one question in the long test chat sums up or says why. **Deck 2026-11-09 (plan 103 block D0b, old build, row P103-M-SUMUP):** in the long test chat the "Couldn't sum up the chat this time" line did not show, and the old build wrote no summary lines to the log (the saved summary dated from 2026-11-04). The live time to the first word was **not measured**: the log's own guess was about 8 s and the whole turn took 28.4 s (`workshop:test-evidence/plan103-P103-M-SUMUP.json`). The row partly could not run.
  **Deck 2026-11-10 (plan 103 block D1, build `3eabdfa27ab3`, row P103-SUMUP-01): UNCLEAR, not a pass.** The long chat was not summed up and nothing said why; the test chat did sum up. See the new Bugs entry (`workshop:test-evidence/plan103-P103-SUMUP-01.json`, `-try2.json`). The row stays owed.

**Verify entry: first start, Install Ollama asked to turn on Internet downloads (as K2 wrote it, before block D1c)**

- ★★ `[ollama]` `[perms]` **First start: Install Ollama failed and asked to turn on Internet downloads, though every permission was already on** — **VERIFY, fixed 2026-11-15 (plan 104 lane B1, `081785a01` to `59fe02415`); unit-tested; owes row P104-FIRST-RUN-01, not yet recorded on the Deck. Was OPEN, reported 2026-11-11 by the maintainer.**
  The first-start box no longer says "turn on Internet downloads" while the switch reads on. A settings save that fails is reported and sent again, and Install Ollama retries once after a "downloads off" refusal. Owes the row on a staged first start (settings file and Ollama program moved aside, everything put back after). The original report: [Detail](../roadmap-details.md#plan-104-sweep-k2-notes-moved-from-the-roadmap-2026-11-16).

## Blocks of closed entries from "Plan 105 notes moved from the roadmap (2026-11-17)" (moved 2026-11-19)

**Bugs entry: two documents disagree about a Decky button (the two 2026-10-22 notes, as they stood)**

  **2026-10-22 (plan 97 block A and L17, the monitor, build `73738058`):** Left from the Ask strip's Clear button landed on Voice input 3 of 3 times (`workshop:test-evidence/plan97-A-DECKY-BUTTON.json`). That is both where the button's own handler sends the ring and the control just left of Clear on screen, so the read cannot tell the two apart. The library's source cannot decide it either (the button is Steam's own, found at run time). Stays open.
  **2026-10-22 (plan 97 block E, build `15565346`):** the decisive read was taken and is undecided again. While an answer streams, Left from Clear landed on Stop generation; idle, on Voice input; both are the 20 px box directly to its left, so the handler's target and Steam's own neighbour are the same control (`workshop:test-evidence/plan97-P97-E-DECKY-BUTTON.json`). Row **P97-E-DECKY-BUTTON** measured, not decided.

**Bugs entry: tab sections (the 2026-10-17 and 2026-11-09 notes, as they stood)**

  **2026-10-17 (plan 94 block 6) and 2026-10-22 (plan 97 L14, `6da3e2d7`):** the Settings case (Down from an open section line stopped moving after a Steam pop-up) is covered by the freeze fix, now Done; row **P97-L14-SECTIONS** passed on the Deck 2026-10-22: Down from an open section line moved the ring 3 of 3 with the page without focus, on the Ollama, Settings (Data) and Developer tabs (`workshop:test-evidence/plan97-P97-L14-SECTIONS-try3.json`, control `-try2.json`). That row never owed parts (b) and (c), so they stay open and untouched. The 2026-10-17 note, word for word: [roadmap-details.md](roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22). The 2026-10-13 note (plan 93): [roadmap-details.md](../roadmap-details.md#plan-94-notes-moved-from-the-roadmap-2026-10-17).
  **Deck 2026-11-09 (plan 103 block D0b, old build, row P103-M-TAB-SECTIONS):** a 20-press walk with three sections open: every stop was visible, no setting changed, and the last four Down presses did not move because the ring was already on the last button. Whether Terse mode takes the ring is **UNCLEAR, not a pass**: the control is not on the Settings tab, so the walk could not reach it (the runbook named a control that is not drawn there) (`workshop:test-evidence/plan103-P103-M-TAB-SECTIONS.json`). Parts (b) and (c) stay open.

**Features entry: AI models screen (the 2026-10-13 and 2026-10-14 notes, as they stood)**

  **2026-10-13 (plan 93):** the maintainer wants the "Deck essentials only" filter rethought as part of this. Side reading from the Deck: with "Deck essentials only" ticked, the licence pick changes nothing (4 rows either way). Evidence `workshop:test-evidence/plan93-P93-M13-GEMMA-FILTER.json`.
  **2026-10-14 (plan 93):** the maintainer thinks the Gemma model was hidden by another filter, maybe "Deck essentials only", when the Bugs entry about it was closed as not reproduced (the model is offered under "Open source only" in the catalog and in the AI models screen). Evidence `workshop:test-evidence/plan93-M13b-GEMMA-PICKER.json`.

*Bugs entry: the AI models box, an installed model can vanish (as it stood)*

  The licence check runs before the rule that keeps installed models on screen, so with the default "open source only" setting an installed model outside it can drop out of the list while the count at the top still counts it. This may be the "hidden Gemma" the maintainer reported in October (see the AI models screen entry in Features). Same screen: it opens with 2 rows, not 3, because that setting hides one of the three "Deck essentials" models. Lane D5's area; row **P105-MODELS-BOX-01**.

*Features entry: AI models screen (as it stood)*

  Only a few models show up now. Grow the catalog a lot. The filters are confusing; cut them down to a few clear ones. Chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), look picked 2026-11-15: board 5, tab 3, C (word buttons and two switches); lane D5.

*Features entry: Terse answers capped at about 40 words (as it stood)*

  Today Terse asks for three lines, and three model lines wrap to nine or more screen lines on the Deck's panel. The cap becomes about 40 words. Related: the Done entry on the Terse slider stop (row P93-B13-TERSE-SLIDER).

*Features entry: "N earlier" one game at a time (as it stood)*

  An open day starts with a row of game buttons (All, each game asked about that day, No game). A on one shows only that game's questions, six at a time, and each row carries its game's name. Left or Right on the "N earlier" line flips the whole list: by day, as now, or one line per game across every day, each question stamped with its day. The maintainer: some players remember the day, some remember the game; this serves both. Each saved question already stores its game, so no new data is needed. Not chosen: a busy day that splits by game on its own, or questions sorted by game with labels.

*Features entry: Decode as the default (as it stood)*

  Decode becomes the default for both answers and chips, and the animation settings leave the Developer tab. Call 6: today's Decode values are the stock values; a short clip goes on the checks page for the maintainer's eye. Call 16 (default taken at go): the "fade" and "carousel" chip styles are deleted, "static" stays as the reduced-motion look (lane B2). Only the thumbs row ("Was this helpful?" and its two buttons) animates in under an answer (call 6; lane A4).

## Older blocks moved from roadmap-details.md (2026-11-23, plan 108 bookkeeping)

Nine older blocks of long notes moved word for word to make room in the live long-notes file; each keeps its own heading below. Their entries are closed, or the entry now lives elsewhere, and nothing here is reworded.

### Shipped, QA owed — why each was built this way

Only one note from this heading is still open. The rest is in [archive/roadmap-trimmed-2026-10-roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md).

- ★★★ **KB download Cancel** — shipped 2026-08-05; **KB-CANCEL-01 — not testable as written, and that is the blocker.** **To run this row at all the download has to be slowed** — throttle the link (`tc qdisc`), point the fetch at a stalled host, or add a dev-only delay. Until then the six frontend tests are the only coverage and the D-pad-reach half (the part unit tests cannot judge) is unproven.

### Small and cosmetic, as filed

*Moved 2026-11-19: the blocks of entries that have since closed are in [the archive](roadmap-details-closed.md#blocks-of-closed-entries-from-small-and-cosmetic-as-filed-moved-2026-11-19).*

- ★ **The active chip in Show details is hard to spot** — no focus ring, and the "Chip 1 of 6" counter is easy to miss. Filed by the maintainer.

- ★ **The question overlay is a few pixels out of line** with the native text field underneath it, most visible on a three-line question and on
  the empty-field placeholder.

- ★ **Focus ring gets clipped on grid layouts** — **OPEN, found 2026-08-27.** Tiles sit flush against the edge of their grid, so the
  highlight around a focused tile is cut off instead of drawn in full. Most visible on the AI character picker; check any other
  screen that lays tiles out in a grid. Needs each grid to leave a margin outside its own edge for the ring to fit.

### Replace the bonsAI tab icon

- ★★ **Replace the bonsAI tab icon with the redesign's**
  - **Goal:** The Main tab's glyph becomes the redesign's mark rather than the current tree drawing,
    which reads as a smudge at tab size. Expect to simplify it — flatter, more silhouette than
    illustration — because it is rendered at **14px** on a 300px column.
  - **It has to be an inline SVG path, not the PNG.** `BonsaiTreeTabIcon`
    ([icons.tsx:61](../../src/shared/icons/icons.tsx#L61)) draws inline so the glyph inherits `currentColor`
    and the active-tab fill treatment; `assets/logo.png` cannot do either. Budget for a trace, not a
    file swap. Geometry is pinned by `icons.bonsaiGeometry.test.tsx`, so update that in the same change.

### Cost to a running game, second sighting

**2026-09-26 (plan 70 flow 0).** Deep Rock Galactic: Survivor, sitting at its own title screen,
fell from 60 to 4 frames a second (250 ms for a frame, read off Steam's own overlay) while an answer was
being written, with both the answering model and the note-search model loaded at once. Memory stayed
above the line: at least 1,821 MB was still free out of 14,804 with the game and both models loaded
together. Measured at the title screen, not during a mission, so a real level may cost more. Evidence
`workshop:test-evidence/plan70-FLOW0-MEMORY.json` (+ `-game.png`, `-answer.png`).

**Whether two models loaded causes trouble with a game running: measured 2026-09-26, same evidence.**
1.8 GB was still free with the game at its title screen and both models loaded, so under D112's rule
the memory safety check stays unbuilt — the room did not actually run tight.

**A third sighting, 2026-09-26 (plan 70 flow 2a).** During the SCR-05 check (no game running this
time), Steam's own performance overlay recorded the Deck's screen freezing for as long as 7.6 seconds
at some point between two readings.

### With Voice replies on "When I asked by voice", a spoken question's answer may not read itself aloud

Moved here from the roadmap entry on 2026-10-02 (docs sweep 3, plan 79), to keep the roadmap under its size limit. Nothing was removed.

  Limits: a retry of a spoken question counts as typed and is not read (plan 78 questions item 8). The read-through's finding 5 (the setting's copy reset for a moment on every panel open, so an answer finishing in the first moments was not read) is fixed in `27a450ed`, proven by its unit test only, because the moment is too short to hit on purpose on the Deck or by hand. Finding 6 (developer builds only) is still only possible.

### Roadmap clean-up task: trim this file (done 2026-09-15)

**Clean-up task — trim this file. Done 2026-09-15.** The write-up (what it cost to read, the sizes before and after, and what was left on purpose) is in [archive/roadmap-trimmed-2026-10-roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md).

### Plan 96 notes moved from the roadmap (2026-10-18)

Older dated notes moved here, word for word, to keep the roadmap under its size limit.

*Moved 2026-11-19: the blocks of entries that have since closed are in [the archive](roadmap-details-closed.md#blocks-of-closed-entries-from-plan-96-notes-moved-from-the-roadmap-2026-10-18-moved-2026-11-19).*

**Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words (older note):**

  **Look check run on the Deck 2026-10-18 (plan 96 block M, build `a1b00906`, before these fixes):** Settings, Permissions, Search, Developer (sections closed) and Ollama clean; About's Steam-drawn language dropdown reads as a light button (Steam's own control); Main's findings were the transcript's own rows and the chips (now exempt). Evidence `workshop:test-evidence/plan96-QA-LOOK-Main.json`, and the same name ending `-Settings`, `-Permissions`, `-Search`, `-Developer`, `-Ollama` and `-About`.

### Plan 103 sweep K2 notes moved from the roadmap (2026-11-10)

Older entries and sentences moved here word for word by the plan 103 bookkeeper sweep K2, each headed by where it stood.

*Moved 2026-11-19: the blocks of entries that have since closed are in [the archive](roadmap-details-closed.md#blocks-of-closed-entries-from-plan-103-sweep-k2-notes-moved-from-the-roadmap-2026-11-10-moved-2026-11-19).*

**Bugs: Show details strip entry, as it stood:**

- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **OPEN, found 2026-10-22 (plan 99 filming, build `8c23813e`, the Deck's own screen, a game running).**
  On the clip-2 chat (a Strategy chat with a tick list) the strip was reachable, and the Session tab showed "Sum up this chat" greyed with "the whole chat still fits". On the 4-turn and 8-turn chats the driver tried, Down from "Hide details" jumped into the chip ladder, and three tries never reached the strip, which was visible on screen.
  Root cause not known. Whether it depends on the chat's shape is the first thing to measure. Against plan 71's line it is not a trap: 0.6.0 ships with it, and it is a known problem for 0.6.1.
  Evidence `workshop:test-evidence/plan99-FILMING-SIGHTINGS.md` (section 1). These are sightings by the deck-driver while filming, not a verification row.

**Verify: summing-up entry, the old closing sentence:**

The reading row P103-M-SUMUP was not taken (the Deck was stuck).

### Plan 104 sweep K2 notes moved from the roadmap (2026-11-16)

Moved word for word by sweep K2 of plan 104. Each block names the entry it stood in; the entry keeps its place, moved to Verify or Done, or is a call on the knowledge-base roadmap.

*Moved 2026-11-19: the blocks of entries that have since closed are in [the archive](roadmap-details-closed.md#blocks-of-closed-entries-from-plan-104-sweep-k2-notes-moved-from-the-roadmap-2026-11-16-moved-2026-11-19).*

**Bugs entry: a long chat was not summed up and nothing said why (as it stood)**

- ★ `[chat]` **A long chat was not summed up and nothing said why; the "summed itself up before this answer" row sits under its answer** — **OPEN, found 2026-11-10 (plan 103 Deck block D1, row P103-SUMUP-01, UNCLEAR).**
  The long test chat was not summed up, and neither the screen nor the log gave a reason (the test chat did sum up, with a log line and a row on screen). First word 11.8 s, done 19.8 s. Evidence `workshop:test-evidence/plan103-P103-SUMUP-01.json` and `-try2.json`. **2026-11-14:** the plan 105 chat's lookup found no fault (no summary was due; that path writes nothing); plan 104 lane B2 confirms it and adds a log line saying why.

**Bugs entry: the Ollama tab's Update button starts an update with no confirm box (as K1 wrote it; now a call, see the knowledge-base roadmap)**

- ★★ `[ollama]` **The Ollama tab's Update button starts a real Ollama update at once, with no confirm box** — **OPEN, found 2026-11-15 (plan 104 Deck block D0a, row P104-KB-THREADS-01).**
  A driver pressed A on it expecting a box (the row said one opens). The Deck's Ollama went from 0.40.9 to 0.40.16 at once, and Cancel 50 seconds later did not undo it. The first answer after it timed out at 180 s and the second took 100 s (usually about 20). Evidence `workshop:test-evidence/plan104-P104-KB-THREADS-01-try2.json`.

**Bugs entry: a question asked while a heavy game runs can freeze the Deck (as it stood)**

- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **OPEN, found 2026-11-09 about 20:15 EST (plan 103 block D0a).**
  A picture question with God of War running: the lowest reading in the evidence was 970 MB of memory available (about 900 MB at the end), SSH stopped answering, and the maintainer restarted the Deck by hand. Both picture tries that night timed out, at 181.1 and 181.2 s (`workshop:test-evidence/plan103-P102-PICTURE-01-try2.json`). The plugin should check free memory before loading the AI and say so instead of loading. Evidence `workshop:planning/assets/103-handover-D0a.md`. **Readings 2026-11-15 (block D0a, nothing asked over a game):** available memory 11,962 MB idle, 5,649 with the AI loaded, 8,682 with Deep Rock Galactic: Survivor, 4,885 with God of War and 2,172 MB of swap in use (`workshop:test-evidence/plan104-P104-M-MEMORY-try2.json`).
  **Plan 104 lane G1; your call of 2026-11-14 (D141 call 9): warn, then let me ask anyway.** bonsAI loads nothing, shows a warning and offers a way to send the question regardless; the limit comes from block D0's readings. (Your 2026-11-10 wish to talk about it in a separate chat is answered.)

## Older blocks moved from roadmap-details.md (2026-11-24, plan 108 bookkeeping, size trim)

Two blocks of long notes moved word for word to make room in the live long-notes file for two new entries (Auto mode and the memory bar). Their entries are closed or now in Done or Verify; the links that pointed at them now point here. Nothing here is reworded. Each block keeps its own heading (one level lower) below.

### Cancel and slow controls sweep notes moved from the roadmap (2026-11-19)

Moved word for word by the docs sweep after the cancel and slow controls round, to make room in the roadmap. Each block names the entry it stood in; the entry keeps its place and a link here.

*Features entry: Pressing Left enough times reaches the Quick Access Menu (the two 2026-11-17 notes, as they stood)*

  **Deck 2026-11-17 (plan 105 block D0, before the build, row P105-M-LEFT-EDGES, `workshop:test-evidence/plan105-P105-M-LEFT-EDGES.json`):** Left from the first control of the Ollama, Settings, Permissions and About tabs already lets the ring out to Steam's side rail; the tab bar always keeps it inside bonsAI; the question box and the idle mode button move it to the paperclip.
  **Deck 2026-11-17 (block D3b, build `1b45aa04b`, `workshop:test-evidence/plan105-P105-LEFT-TO-MENU-01-d3b.json`): PASS** on the paperclip, an answer paragraph and the "N earlier" line (out on the third Left); on Settings, Permissions and About (out on the first); the tab bar wraps; the Reply style slider holds two and the third goes out; presses 3 to 5 s apart never leave the paperclip; LEFT-HOLDS-STILL-01's two Lefts hold on the paperclip and a paragraph, a 3 s hold stays. **Not yet:** the first suggestion chip (no chips showed) and "Suggest as a tip" (all three Lefts stayed, unclear). The dock's "Show details" line goes out on the first Left (Bugs). Row **P105-LEFT-TO-MENU-01** stays open.

*Verify entry: Make the preset chips look more like chips (the maintainer's eye and the owed list, as they stood)*

  **The maintainer's eye, 2026-10-22 (the checks page):** "raised like buttons" PASS (row **CHIP-BUTTON-01**, closed) and "the soft blue fill" PASS (the look of row P79-CHIP-SOFT-FILL). The help and agent chips FAILED: "make sure the focus ring works on the How to use bonsAI chip" (row **CHIP-BUTTON-06** stays open; see the Verify entry on the help chip). The short chip's centring: no verdict (a new Features entry asks for the decode to move in step with the scroll). **The chip pace: "as they are", closed (the maintainer's call of 2026-10-22, plan 99 § 2 call 12).**
  Still owed: **CHIP-BUTTON-05** by eye (not part of that answer), **CHIP-BUTTON-06**, a short chip's centring (no short chip without a tip dot showed in 417 s on 2026-10-11, so that rests on its tests only; row P79-LONG-CHIPS is closed). The chip pace is no longer owed (call 12; its Deck rows P78-TIP-CHIP and P78-CHIP-PACE passed, in Done). **CHIP-BUTTON-05 and CHIP-BUTTON-06 stay owed.** **2026-11-17 (plan 105, `8d39cdc84`):** the agent chip now shows the blue focus fill under the ring (the help chip's fill already did); CHIP-BUTTON-06 is still owed on the Deck. **Deck 2026-11-17 (plan 105 block D1): COULD NOT RUN** (no agent chip appeared in the whole block); the agent chip could not be shown on demand, so it needs a hand check (`workshop:test-evidence/plan105-CHIP-BUTTON-06.json`). **Deck 2026-11-17 (plan 106 block W1c, build `4dfa35f7e`): the agent chip's blue fill under the ring PASSED** (Pyro answer, pictures saved; `workshop:test-evidence/plan106-CHIP-BUTTON-06.json`); **CHIP-BUTTON-05 and the maintainer's eye on CHIP-BUTTON-06 are still owed.**

*Verify entry: Developer option, sections open and close as the D-pad walks (the two block D3 notes, as they stood)*

  **Deck 2026-11-17 (block D3a, build `94a561bbf`):** the open-and-close rule passed; two of five arrivals left every section shut; the glide was 37.6 px for 7 frames (`workshop:test-evidence/plan105-P105-SECTIONS-AUTO-01.json`).
  **Deck 2026-11-17 (block D3b, build `1b45aa04b`, after `69d616afc` and `79d075ae8`):** arrivals PASS (the first section open on 5 of 5 Ollama and 3 of 3 Developer arrivals) and walking Down opens the next section PASS. **The glide still FAILS:** Up onto "Use local knowledge base" the row drops 20.8 px at about 38 ms and is back by about 150 ms (within 0.5 px at 300 ms); Up onto the Reply style slider settles 4 px lower (`workshop:test-evidence/plan105-P105-SECTIONS-AUTO-01-d3b.json`). Row **P105-SECTIONS-AUTO-01** stays open; the switch is off by default.

*Verify entry: First-time setup, bring back the starter set (the 2026-10-14 note, as it stood)*

  **2026-10-14 (plan 93):** the starter set is back: "Install the starter set" brings gemma4:e2b-it-qat, the note-search model and the two speech models (`bbd5de86`, `0f8f32aa`; see the Verify entry on the starter model). "Cut the steps" is not touched.

*Verify entry: The Ollama tab looks dated, fold Cancel into the buttons (the block D3b note, as it stood)*

  **Deck 2026-11-17 (block D3b, build `1b45aa04b`, `workshop:test-evidence/plan105-P105-OLLAMA-BUTTONS-01-d3b.json`): PASS** for the stops in order both ways (Update never skipped, nothing twice, every stop fully visible), the connection line staying 44 px before and after A with the ring kept, Left out from it and Right back, and no raw installer box. **Not run on purpose:** the job card, its Cancel and the bar (they need a real Ollama update, the maintainer's call; tests cover them). **Plan 106 (lanes F3, R1 and R2; Deck block W1, build `4dfa35f7e`):** lane D4b is built, the library download and the voice install on the same card with the voice install's first Cancel (`c275d29fe` to `04d4346ea`), and the three card notes are fixed. **Deck:** the ring is on Cancel at once and stays; the bar sits at the foot with the ring fully visible; **the card's site line is cut off with "…" (FAIL, in Bugs)**; the "Turn on internet downloads?" box and the bar leaving after a finish are still owed (`workshop:test-evidence/plan106-P105-OLLAMA-BUTTONS-01.json`, row P105-OLLAMA-BUTTONS-01). The voice install's card could not run: the Deck has no voice engine (row P105-JOB-CARD-ELSEWHERE-01, still owed).

*Verify entry: Show details, the D-pad and the tab strip (the 2026-11-10 note, as it stood)*

  **Deck 2026-11-10 (plan 103 block D2, build `3eabdfa27ab3`):** Down from "Hide details" lands on the strip 3 of 3 with no notes line, on the notes line then the strip 3 of 3 with one, and the same with a game running; the page never read out of focus (about 95 reads; about 125 across all of block D2). Not run: two fresh chats, an older answer, a covered answer. **P103-DETAILS-STRIP-01** stays owed for those, and the out-of-focus half rests on its tests until a Deck try catches the page out of focus (`workshop:test-evidence/plan103-P103-DETAILS-STRIP-01.json`, `-try2.json`). The original sighting: `workshop:test-evidence/plan99-FILMING-SIGHTINGS.md` (section 1). Older text: [roadmap-details.md](roadmap-details-closed.md#plan-103-sweep-k2-notes-moved-from-the-roadmap-2026-11-10).

*Features entry: Finish the controller test rig (the 2026-11-17 driver tools note, as it stood)*

  **2026-11-17 (plan 105):** three driver tools landed: place a hand-written chat on the Deck (`ac2593acb`), wait for an answer the driver sent (`301811069`), and the knowledge-base read-back on this PC (`7798379af`); no Deck row of their own. Block D1 tried two: placing took 1.22 s and removing 1.04 s, but the open plugin did not show the placed chat (it reads its chat list once); the wait script printed READY and one line that fitted the sampler's timing (`workshop:test-evidence/plan105-P97-L3-SPOILER-BOLD.json`, `workshop:test-evidence/plan105-P105-ANSWER-FOLLOW-01.json`). **Block D2 (2026-11-17):** after a plugin reload the placed chat showed first in the chats menu (placing took 2.2 s, removing it 1.1 s, and the chat folder came back byte for byte; `workshop:test-evidence/plan105-P97-L3-SPOILER-BOLD-try2.json`). The 2026-11-16 replay note: [Detail](../roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).

*Verify entry: sweep every tab for lopsided buttons (the 2026-10-18 look check note, as it stood)*

  **Deck 2026-10-18 (plan 96 block F, build `24f5c300`):** the look check on Main found nothing; that was the Main run still owed after `bba825e5` (`workshop:test-evidence/plan96-QA-LOOK4-main.json`). The "AI is not set up" answer variant could not be made by the rig (it needs A on a text box). **Still owed:** the same run on the monitor (the ask names both screens). Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-96-notes-moved-from-the-roadmap-2026-10-18).

*Verify entry: Steam's on-screen keyboard for Rename chat (the 2026-10-22 Deck note, as it stood)*

  **Deck 2026-10-22 (plan 97 block D8, build `15565346`): row P97-L10-RENAME-KEYBOARD passed with the rig.** The ring was on the name field when the box opened, one A on the field showed Steam's keyboard, a typed letter landed, Save renamed the chat and renaming back worked (`workshop:test-evidence/plan97-P97-L10-RENAME-KEYBOARD.json`). It shows only that nothing broke. **Closed 2026-11-19 (plan 107, D144 answer 7): the maintainer's own controller passed, row P97-L10-RENAME-KEYBOARD-HAND** ("yes i was able to rename a chat successfully"; "Yes rename was with an external Bluetooth controller"; now in [the closed archive](testing-manual-closed-2026.md#plan-107-docs-sweep-k1-2026-11-19)). Older notes: [roadmap-details.md](roadmap-details-closed.md#plan-97-second-sweep-notes-moved-from-the-roadmap-2026-10-22).

### Cancel and slow controls Deck block notes moved from the roadmap (2026-11-19)

Two dated Deck notes moved word for word out of Verify entries to keep the roadmap under its size limit; each entry links here.

**From the Verify entry "The voice engine's build fetches its compiler without a check, and the download sites named are not complete" (heading line):**

**Deck 2026-11-17 (block W1e, build `127fadad9`, the maintainer's yes to a real install): a real voice engine build passed: Cancel left no spare folder and no container; the second install finished with the engine record written (g++ 11.4.0, GNU Make 4.3, binutils 2.38, Ubuntu 22.04.5; 11 package source lines, all archive.ubuntu.com or security.ubuntu.com) and no spare folder left (`workshop:test-evidence/plan106-P106-W1E-V2.json`, `plan106-P106-W1E-V4.json`). Still owed: the starter set with the voice engine from a wipe (stand-in row P105-STARTER-VOICE-01; since passed on the Deck, 2026-11-20, plan 107 sweep K6).**

**From the Verify entry "A question asked while a heavy game runs can use all the Deck's memory and freeze it" (the maintainer's answer paragraph):**

**Deck 2026-11-15 (block D1):** **P104-MEMORY-01** (God of War): the warning showed with the right opening, the AI stayed unloaded, free memory fell about 86 MB (limit 300); the ring part is UNCLEAR, one Down went to the question box and "Ask anyway" took two Ups (a new Bugs entry). **P104-MEMORY-02 PASS** (Deep Rock Galactic: Survivor, limit raised to 12,000 MB): no warning at the normal limit; the warning with the raised limit; one A on "Ask anyway" gave an ordinary answer; the limit read 2,000 again once the file was deleted. The runbook's step expecting a second warning right after was wrong: a loaded AI is not checked again, by design (the evidence calls whether that is intended UNCLEAR).

Two blocks moved word for word from roadmap-details.md on 2026-11-24 (bookkeeper, size trim for the Auto mode direction note); the headings are unchanged, so the roadmap links point here now.

## Plan 107 sweep K3 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word. Nothing deleted.

**A question asked while a heavy game runs can use all the Deck's memory and freeze it** (the older dated note):
**The maintainer's answer (2026-11-14, D141 call 1): "Should warn with ask anyway"** (a plain warning that there is not enough free memory with the game open, and a button that loads the AI regardless). The plugin now reads free memory before the AI loads. When too little would be left it shows "Not enough free memory to start the AI..." with an "Ask anyway" button, and "Sum up this chat" says when it has no memory to run in. **Deck 2026-11-15 (block D1):** P104-MEMORY-01 showed the warning (its ring part UNCLEAR, a new Bugs entry) and P104-MEMORY-02 passed; full readings in [Detail](roadmap-details-closed.md#cancel-and-slow-controls-deck-block-notes-moved-from-the-roadmap-2026-11-19). **The ring part is fixed and passed on the outside screen on 2026-11-16** (plan 104 lane G1b, row P104-M5-WARNING-FOCUS, build `d27f3400cb1d`, God of War running: one Up from the question box put the ring on "Ask anyway", the whole button inside the pane; evidence `workshop:test-evidence/plan104-P104-M5-WARNING-FOCUS.json`). **Still left:** the Deck's own screen (that pass was on the outside screen), and pressing the button beside a heavy game. **Nobody pressed "Ask anyway" beside a heavy game:** in MEMORY-01 (God of War) the button was only walked to, and in MEMORY-02 it was pressed beside a light game with the limit raised by hand. Evidence `workshop:test-evidence/plan104-P104-MEMORY-01.json`, `plan104-P104-MEMORY-02.json`; older readings and the original text: [Detail](roadmap-details-closed.md#plan-104-sweep-k2-notes-moved-from-the-roadmap-2026-11-16).

**The Ollama tab looks dated: fold Cancel into the buttons and modernise the look** (the older dated note):
**Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`), row P105-OLLAMA-BUTTONS-01: partly passed.** The ring is on Cancel at once, the bar sits at the panel's foot with the ring fully visible above it, the version after is 0.40.16. The card's site line was cut off (filed in Bugs; the site names since fixed). **Still owed:** the "Turn on internet downloads?" box and the ring back on Update after a finish (`workshop:test-evidence/plan106-P105-OLLAMA-BUTTONS-01.json`). **Deck 2026-11-20 (plan 107 block A1b, the Deck's own screen): the box half UNCLEAR:** the box opened with the right title, B closed it and nothing downloaded, but the ring was not back on Update because Quick Access closes itself when the box opens (in Bugs; `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01.json`).

**Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip** (the older dated note):
**Deck 2026-11-15 (plan 104 block D0c, row P103-DETAILS-STRIP-01):** with the page in focus, cases a, b and d passed 3 of 3 each (the strip after the notes line, or straight after Hide details); case c is closed: older answers draw no strip, by design (plan 62, section 3c; the Bugs entry was closed 2026-11-16). Out of focus: COULD NOT RUN twice (block D0c: the launcher refused; block D1b: the page kept the window's focus and lost it only while Steam's own "Delete chat?" box was open, a state the walks cannot be run in). That half stays proven by tests only, on your list. Evidence `workshop:test-evidence/plan104-P103-DETAILS-STRIP-01.json`, `-try2.json`, `plan104-P104-M-LOSTFOCUS-try2.json`.

## Plan 107 sweep K7 notes moved from the roadmap (2026-11-20)

Moved to make room, word for word; a short note of the same entry stays in the roadmap. Nothing deleted.

**The first popup says the download is about 4.6 GB; the real total is about 6.1 GB** (the body of the entry):
  The popup says "Install Ollama downloads it and the starter models, about 4.6 GB". The 4.6 GB is the two models alone. With Ollama itself (about 1.5 GB; it unpacks to 2.4 GB on disk) the download is about 6.1 GB, and about 6.9 GB with the speech models (about 230 MB) and the voice engine's image (about 500 MB). The Ollama tab's "about 4.5 GiB" leaves Ollama out too. A person is told a number about 1.5 GB short and needs more free space still. A different point from the GB and GiB pair the maintainer chose to leave on 2026-10-22. Lane D3 replaced both texts (below). Sizes looked up 2026-11-16: [plan 105 § 12](../../../bonsAI-workshop/planning/105-main-roadmap-wave-bugs-verify-and-features.md).

**Chat controls that did not react or failed silently** (the Deck note of 2026-11-19):
  **Deck 2026-11-19 (build `bf446f1bc`, `workshop:test-evidence/cancel1118-CHATS.json`), row CANCEL1118-CHATS PART:** opening another saved chat never showed the other chat's words under the new name, both ways (an empty answer area for 46 ms, then the right words), and "Deleting…" showed on the button with no failure message. **Still owed:** a true double press on + (the rig's presses were a few hundred ms apart and gave one chat; proven by tests only) and "Sum up this chat" turning busy at the press (the button was greyed out in the test chat).

**Done list, the paragraph under it** (as it stood before sweep K7; the first sentence of sweep K7 said the two Done lines of sweep K6 moved to the archive):
  Every older Closed block is in the archive, copied line for line: [the done lists](roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part) (each move has its own heading there), [the completed features](roadmap-completed.md#done-lines-moved-from-roadmapmd-2026-11-02-plan-102-pre-go-audit), and the closes of 2026-11-20 before sweep K5 in [the fixed bugs](roadmap-bugs-fixed.md#closed-2026-11-20-plan-107-sweep-k4). The six Done lines of sweeps K4 and K5 (the update card, the voice build and its Cancel, the card site line, the library line) were moved on 2026-11-20 (plan 107 sweep K6, size trim) to [the archive](roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-20-plan-107-sweep-k6-size-trim), copied line for line. Which block moved when is in [the long notes](#from-plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20). The next close is added above this line, newest first.

## Older blocks moved from roadmap-details.md (2026-11-24, roadmap consolidation)

Two closed blocks of long notes moved word for word to make room in the live long-notes file before the roadmap's consolidation of 2026-11-24. Their entries are closed: Clear hiding an answer is in Done (2026-11-20), and the second block is about the Done list. Nothing here is reworded.

### From "Plan 105 notes moved from the roadmap (2026-11-17)", sweep 2

*Bugs entry: Clear hid an answer (as it stood)*

  After a long question was refused, A on the X emptied the box, and the answer to the last question also vanished from the view (the question bubble stayed; the answer and its feedback buttons were gone). Whether the saved chat still holds the turn was not checked; seen once. Evidence `workshop:test-evidence/plan105-P105-M-PAPERCLIP-LEFT.json` (its side note) and the driver's handover `workshop:planning/assets/105-handover-D0.md`.

### From "Plan 107 sweep K5 notes moved from the roadmap (2026-11-20)"

**Done list, the paragraph under it** (the notes that said which block of Done lines moved when):
  **Nothing else is listed here just now.** Every Closed block from 2026-10-24 to 2026-11-19 is in the archive, copied line for line: [the done lists](roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part) (each move has its own heading there) and, for plan 98's two docs sweeps, [the completed features](roadmap-completed.md#done-lines-moved-from-roadmapmd-2026-11-02-plan-102-pre-go-audit). The Done lines of 2026-11-19 and 2026-11-20 before sweep K3 (the timer test, Open all, the dock copy, Show details reopened, Left to the menu, the cut question cue, notes over Headline first, the rename check) were moved on 2026-11-20 (plan 107 sweep K3, size trim) to [the archive](roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-20-plan-107-sweep-k3-size-trim), copied line for line. The four Done lines of sweep K3 (the Clear row, the Pyro chip, the Hunter note, the game with no notes) were moved on 2026-11-20 (plan 107 sweep K4, size trim) to [the archive](roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-20-plan-107-sweep-k4-size-trim), copied line for line. The next close is added above this line, newest first.


## Moved from roadmap-details-2.md 2026-12-15 (plan 111 sweep K2, size trim)

Long notes of entries that are finished (closed in the roadmap's Done list or already in an archive), moved word for word to keep the second long-notes file inside its size ceiling. Nothing deleted.

- ★ `[ollama]` **On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar** — **VERIFY, fixed 2026-11-17 (plan 106 lane F3, `dbe3ebc5d`): the hint is dropped on Main. Was OPEN, noted 2026-11-17 (plan 105, the second opinion on the job card, consult 8).**
  The bar at the panel's foot shows while a download card is out of sight. On Main its X does nothing and the pad has no way onto it.
  Tests only; owes row **P105-JOB-CARD-ELSEWHERE-01** (the bar). **Since 2026-11-20 the pad reaches the bar's Cancel on every tab (lanes M3 and X2) and X stops nothing anywhere** (see "On Main, the download bar's Cancel can only be reached by touch" and "X on a long job's controls").
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`):** the bar (300 by 56 px) and its Cancel were measured and no "Cancel X" hint is drawn; the library half of the job card could not run (5.9 MB, 1.5 s). Still owed (`workshop:test-evidence/plan107-P107-M-BAR-01.json`).

- ★ `[ui]` **Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `99fd152fd`, `fcf5e72ae`).**
  Now the button reads "Clearing…" from the press; the box itself is unchanged. **Deck 2026-11-20 (plan 107 block W1; two wipes):** "Clearing…" showed and the first-time popup opened. **Still owed: "from the press"** (full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Row **CANCEL1118-CLEAR-ALL**, by hand.
  **Closed 2026-12-02 (plan 109 sweep 5):** the wipe worked twice on the Deck (block W); "Clearing..." from the press is closed on tests only, by the maintainer's word of 2026-12-01. New open bug: "Plugin data cleared" never showed (roadmap Bugs).

- ★ `[KB]` `[voice]` **A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)** — **VERIFY, fixed 2026-11-19 (plan 107 lane D1, `c199e44ba`, `ec19da023`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  This held for the knowledge library and the speech model's second-choice download. Now Cancel while connecting ends within a second. The security reviewer read it: land as is. Two optional follow-ups are in Bugs ("Two small gaps left from the security read of Cancel while connecting").
  **Proof is partly tests only:** the Deck can reach the lookup step only; the download's own connect and the speech model's fallback are proven by socket tests. Owes row **P107-D1-CANCEL-CONNECT-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck).
  **Deck 2026-11-20: not run.** The library is 5.9 MB and installs in about 1.5 s, so there was no moment to cancel and no bar (`workshop:test-evidence/plan107-CANCEL1118-LIB-CANCEL.json`); the unreachable-site route is not built. Still owed.
  **Closed 2026-12-02 (plan 109 sweep 5):** the end passed on the Deck 2026-12-01; the timing is closed on tests only, by the maintainer's word of 2026-12-01.

- ★ `[chat]` **The "summed itself up before this answer" row sits under its answer** — **VERIFY, fixed 2026-11-20 (plan 107 lane T1, `55e3df98b`, `087fda2e1`, `07d48537d`). Was OPEN, found 2026-11-10 (plan 103 Deck block D1, row P103-SUMUP-01).**
  The row's words say "before this answer" but it was drawn under it. Now it sits right above the answer it speaks of (the maintainer's pick, D144, board 6, choice A). Down from the question, the notes line or the reasoning line lands on the row, then on the answer's first section; Up from the answer's first section lands on the row by name. A second opinion said land after one change (Up as a fixed move onto the row), which was made. Unit-tested only so far.
  Owes row **P107-T1-SUMMARY-ROW-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck). Extra reads there: Down from the question, from the notes line and from the reasoning line; Up from the first section, from a cover that is the answer's first stop and from a glossary word's section.
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): COULD NOT RUN.** The placed chat held 94 turns and did not sum itself up. It needs a real long chat: the maintainer's list (`workshop:test-evidence/plan107-P107-T1-SUMMARY-ROW-01.json`).
  **Closed 2026-12-02 (plan 109 sweep 5):** closed on tests only, by the maintainer's word of 2026-12-01; the Deck never got a chat that summed itself up.

- ★ `[chat]` **After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."** — **VERIFY, fixed 2026-11-20 (plan 107, `35dc66218`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block B1, build `07d48537d`; seen twice more in block B3).**
  The first fix (lane A4) covered only the spot reached with LT past the newest chat; every Deck run used +. Now a chat made with + says it too. Unit-tested; Deck result below. Row **P107-A4-CHAT-UNREADABLE-01** still owes the LT route from a new-chat spot. Evidence for the sighting `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try3.json`. **Deck 2026-11-20 (block B4, build `606388d72`): the + route PASSES** ("You are still on a new chat."); the LT new-chat route was not tested (`workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01-try4.json`).

- ★ `[voice]` `[ollama]` **Security leftovers from plan 106's reading of the download and voice-build code** — **VERIFY: all nine fixed since 2026-11-20 (plan 106; session log `workshop:planning/assets/106-session-log.md`).**
  The last, (6) X pressed anywhere on a tab could stop a long voice build without asking, is closed by lane X2: X stops nothing now. (1), (3), (4): lane V1; (2), (7), (8): lane V2; (5), (9): lane O1 (their Verify entries are below).

- ★★ `[voice]` **The voice engine's build fetches its compiler without a check, and the download sites named are not complete** — **VERIFY, fixed 2026-11-17 (plan 106 lanes R3 and R5: `53bd8040e`, `a48ac2dac`, `1e570d4f5`, `305f7484a`, `48a473174`, then `53db2235e`, `4f3f433a3`, `864abf57e`, `daf82a68c`, `f6e1f23ce`, `e96a3aa23`; the card words in `4dfa35f7e`). Was OPEN, filed 2026-11-17 from plan 105's review (items 2 and 10); plan 106, lane R3.** **Deck 2026-11-17 (block W1e): a real build and a Cancel passed; the starter set with the voice engine from a wipe passed on 2026-11-20 (P105-STARTER-VOICE-01); full readings in [Detail](roadmap-details-closed.md#cancel-and-slow-controls-deck-block-notes-moved-from-the-roadmap-2026-11-19).**
  The build runs in a pinned image but fetches a compiler from the image's package servers at whatever version they hold that day, so two Decks can build different engines and a tampered package could end up in a program the plugin runs. The first-time checklist and the job card do not name those servers.
  The build now refuses unsigned package sources, writes down what it used and a checksum of what it made, checks both before the first run, and builds in a spare folder swapped in on success; the first-time checklist, the download box and the cards name archive.ubuntu.com and security.ubuntu.com. **Deck 2026-11-17 (block W1e): a real install and its Cancel passed** ([Detail](../roadmap-details.md#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20)). Owed: row **P105-JOB-CARD-ELSEWHERE-01** (the ring's return after a finish, two jobs at once, the library card). Nine small leftovers are filed in Bugs.

- ★★ `[ollama]` `[focus]` **X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job** — **VERIFY, built 2026-11-20 (plan 107 lane X2, `afdc1f9b5`; the maintainer's pick, D144: "I don't want x to stop anything").**
  The small X sign beside Cancel is gone from the job card and the bar on every tab. The second opinion said land as is. Unit-tested; Deck result below. Owes rows **P107-X1-UPDATE-ASK-X-01** (second half) and **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (block B4): X stopped nothing on Permissions; A on Cancel stopped the pull** (other places not tried).

- ★★ `[ui]` **The box before the first downloads is short: 59 to 95 words, nothing to scroll** — **VERIFY, built 2026-11-20 (plan 107 lane N1, `a1f0e8534`, `0e8070006`; the maintainer's pick, D144).**
  The same words in a third of the length, in its four forms; every model download surface also names `cloudflarestorage.com`. The security read said land as is; two wording fixes were taken. Seen in part on the Deck (the downloads-off form fits; its body is 102 words); the downloads-on form is still owed (see the starter-box entry above). Owes row **P107-N1-SHORT-BOX-01** in [testing-plan-107.md](../testing-plan-107.md).

## Moved from roadmap-details.md 2026-12-15 (plan 111 sweep K3, size trim)

The section "Plan 105 notes moved from the roadmap (2026-11-17)", moved here word for word to keep the long-notes file under its size limit.

## Plan 105 notes moved from the roadmap (2026-11-17)

Moved word for word by sweep K0 of plan 105 to make room in the roadmap. Each block names the entry it stood in; the entry keeps its place and a link here.

*Moved 2026-11-19: the blocks of entries that have since closed are in [the archive](roadmap-details-closed.md#blocks-of-closed-entries-from-plan-105-notes-moved-from-the-roadmap-2026-11-17-moved-2026-11-19).*

**Features entry: What bonsAI costs a running game (the 2026-10-02 and 2026-10-10 note, as it stood)**

  With Deep Rock Galactic: Survivor on a menu mid-mission (2026-10-02) the game held 43 to 44 frames a second against 45 idle. Not yet tried in a real fight. Evidence `workshop:test-evidence/plan79-SCR-10-MISSION.json`. **2026-10-10 (plan 87 Deck block 5b, build `8608954d`): UNCLEAR.** 59.4 frames a second over 60 s with an answer streaming from this PC's AI for 11 of the 60 s, but the game was most likely paused on its Level Up screen, so it was not a live fight. A live-fight number stays owed. Evidence `workshop:test-evidence/plan87-P87-FIGHT-FRAME-RATE.json`.

**Verify entry: a note offer after a screen-only reload (the 2026-10-22 note, as it stood)**

  **Deck 2026-10-22 (plan 97 block C, build `73738058`): COULD NOT RUN the screen-only reload.** Reloading only the Quick Access page left it blank and only a plugin reload brought the panel back. After a plugin reload (which restarts the back end too) the card did not come back and the handled mark stayed in the browser's storage: that fits the fix but is not the screen-only case. Stays here as **proven by its tests only**, and goes on the maintainer's list. Evidence `workshop:test-evidence/plan97-P93-B6-NOTE-OFFER.json`.

**Verify entry: the sweep for lopsided buttons (the 2026-10-18 notes of plan 96 blocks D and E, as they stood)**

  **Deck 2026-10-18 (plan 96 blocks D and E):** on build `a29f9eb0` the look check found nothing on Settings, Permissions, Search, Developer, Ollama and About, and one thing on Main, the Ask pill (56 in 51) (`workshop:test-evidence/plan96-QA-LOOK2-Settings.json`, and the same name ending `-Permissions`, `-Search`, `-Developer`, `-Ollama`, `-About`, `-Main`). After the check learned that words must really spill (`331d4b56`), block E's Main run (build `f7413dbc`) had no Ask finding; one was left, the new "Open the Ollama tab" button reading light, fixed in `bba825e5` (`workshop:test-evidence/plan96-QA-LOOK3-main.json`). Row P96-F25-ASK-PILL passed.

**Verify entry: the faded ghost of the tab bar (the 2026-10-22 note, as it stood)**

  **Deck 2026-10-22 (plan 97 block E10, build `15565346`, Deep Rock Galactic: Survivor running): row P97-L15-GHOST passed on the pop-up route.** Three "Delete chat?" rounds, Steam's row hidden at every read (0.65 s to 10.2 s after B), no second strip in any screenshot, LB and RB still switched tabs, and no `tabBar.steamRowShown` line in the plugin log or the journal (`workshop:test-evidence/plan97-P97-L15-GHOST.json`). The earlier runs that also never showed it: [roadmap-details.md](roadmap-details-closed.md#plan-97-fourth-sweep-notes-moved-from-the-roadmap-2026-10-22).

**Verify entry: the streamed answer's frame rate (the 2026-10-22 note, as it stood)**

  **2026-10-22 (plan 97 block B, build `73738058`, Deep Rock Galactic: Survivor):** the real fight COULD NOT RUN. One A at the game's title screen opened its save-slot screen (three saved games, each with a delete button), and the runbook stops there; no frame rate was sampled. Row SCR-10 stays owed for a real fight. Evidence `workshop:test-evidence/plan97-SCR-10.json`. The 2026-10-11 note, word for word: [roadmap-details.md](roadmap-details-closed.md#plan-97-third-sweep-notes-moved-from-the-roadmap-2026-10-22).

**Sweep 2 (2026-11-17): entries as they stood before the Deck's block D1 results and the landings were written in (each now has a new Verify, Bugs or Features entry)**

*Features entry: a long answer is cut into sections while it writes (the 2026-11-14 lookup and the block D0 note, as they stood)*

  Plan 105's lookup (2026-11-14): the view does follow the end of a writing answer, but in jumps, and it stops whenever the ring is on the answer (which would explain the Deck run where the page stayed at the top). **Deck 2026-11-17 (plan 105 block D0, row P105-M-ANSWER-FOLLOW, `workshop:test-evidence/plan105-P105-M-ANSWER-FOLLOW.json`):** the page did not follow at all in either case measured, with nothing holding the ring and with the ring on a term inside the writing answer; the scroll position stayed at 0 throughout while the answer's newest text went below the visible area. A fix lands in the next batch (lane A8; not yet).
  The status line then read: PARTIAL: the cutting while it writes is built (2026-10-14, plan 93) and passed on the Deck 2026-10-14 (row P93-M4-ANSWER-FINISH-after, in Done); the view following the end of the answer smoothly while it writes is NOT built. Decided on the mock-up board 2026-10-10 (option A of round 2); carried over 2026-09-24 from plan 05.

*Features entry: Headline first (as it stood)*

  Status line: OPEN, filed 2026-09-08. Not yet (D99): it waited for its own go; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 5): build it, as plain text, after the mock-up (lane P1). It lands switched on only if the answer test shows more answers opening with their point and no loss of facts; otherwise switched off, with the numbers. The model would open every answer with one short sentence that carries the point and gives nothing away. The 2026-09-12 count: 2 of 10 answers already did, 0 of 10 gave anything away. By the maintainer's own rule that means build it, but they said not yet.

*Features entry: finish the controller test rig (the 2026-11-16 note, as it stood)*

  **2026-11-16 (plan 104 block D2c):** saved walks that depend on chat contents cannot be replayed on a changed chat: four replayed and none matched (the test chat had changed since they were saved, and a replay sets up no start of its own); the two Ollama-tab walks were not run. Evidence `workshop:test-evidence/plan104-P104-D2C4-REPLAYS.json`.

## Moved from roadmap-details.md and roadmap-details-2.md 2026-12-19 (plan 112 step 2)

Long notes of entries that are closed (their entries are in the archive). Copied line for line, nothing reworded.

## Flow 2b bugs

Only the open sightings from plan 70's flow 2b + 2e D-pad walks (2026-09-26) stay here. The closed ones, with their
fixes and Deck passes, are in [archive/roadmap-trimmed-2026-10-roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md).

**In carousel style, Down from "Save chat to Desktop" can land on a chip slid mostly off screen.** Found
on the Deck 2026-09-26 (plan 70, flow 2b.9). The ring landed on a chip showing only about 4% of itself at
the left edge, with the fully visible chip beside it holding no ring; Right moved the ring onto the
visible chip. Evidence `workshop:test-evidence/plan70-PRESET-ONE-LINE-03.json` (+ screenshot). **Not fixed
this wave — helper F2's guess:** Steam may be ignoring a chip's own change to "focusable" after it first
appears on screen. Needs one more Deck reading (flow L4.2) before a fix is attempted.

**Re-measured on the Deck 2026-09-26 (plan 70, flow L4.2): not reproduced in 3 tries, kept as a sighting,
not a bug.** The ring was left on "Save chat to Desktop", then the row was made to reappear by switching
to another tab and back — in all three tries the ring, the page's own active element and the highlighted
carousel slot were all the same chip, and that chip sat fully inside the visible strip, whether the
carousel had moved on its own or not. The afternoon sighting may need a different way of making the row
appear (right after an answer finishes, or a first open) rather than a tab switch. Evidence
`workshop:test-evidence/plan70-L4-CAROUSEL-READING.json` (+ screenshots).

**Three more one-off focus sightings from free play, 2026-09-26 (plan 70, flow 2b/2e), not yet reproduced
on purpose:** the newest answer's turn folded shut by itself after switching tabs and back; after
pressing Clear, nothing held the ring afterward; after picking a new character Accent, the ring landed on
"Show Developer tab" and the first LB press did not switch tabs. Recorded to check for a pattern next
time, not measured closely enough yet to fix.

## Flow L6 findings

Only the open sighting from plan 70's flow L6 Deck pass (2026-09-26, build `532b76f8`) stays here. The rest is in
[archive/roadmap-trimmed-2026-10-roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md).

**With details open, Down from "N earlier" jumps straight to the notes block.** Sighted during free play.
Expanding an older turn and walking Down from its "N earlier" row skips over the newest turn's own Retry,
question, answer and "Hide details" entirely, landing straight on the notes block underneath. Not yet
reproduced on purpose or measured further.
#### Chat controls that did not react or failed silently

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **Chat controls that did not react or failed silently** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `955e96c66`, `7a315c196`, `8698e9a6e`, `688307075`, `52ad1cf3c`, `9baa02a69`, `8c4f29477`).**
  The + pressed twice made two chats; "Sum up this chat" kept its label; Delete chat showed no sign of work; a failed delete, rename or open closed with no message; a picked chat showed the old chat's words until the fetch came back.
  Now one chat per press, "Summing up" and "Deleting…" at the press, a message on a failure, and the old words cleared at the pick. **Deck 2026-11-19 (build `bf446f1bc`): part passed** (opening another chat, "Deleting…"; older reading: [Detail](roadmap-details-closed.md#plan-107-sweep-k7-notes-moved-from-the-roadmap-2026-11-20)). **Still owed:** a true double press on + (tests only) and "Sum up this chat" turning busy at the press. **Deck 2026-11-20 (plan 107 block S3): the "Summing up" half COULD NOT RUN again** (full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)).

#### On Main the download bar shows "Cancel X", but X does nothing there and the D-pad cannot reach the bar

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 is closed and the entry is in Done.**

The lines that left the roadmap entry, word for word:


#### Clear all data looked frozen while it wiped (the box stayed up for minutes with nothing changing)

The lines that left the roadmap entry, word for word:


#### The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **The notes list's switch and Remove, and Keep on a note card, changed only after the Deck answered** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `58d4e88be`, `0917bb3ad`, `341905dc3`, `b0e877f71`).**
  Now the switch flips at the press (and back with a message if refused), Remove dims the row at once, and Keep reads "Saving…".
  Owes **CANCEL1118-NOTES**: the Deck had no notes on 2026-11-19, so the row could not run (`workshop:test-evidence/cancel1118-NOTES.json`); the switch is in `workshop:planning/assets/cancel1118-runbook-A.md`; Remove and Keep are by hand, they are the maintainer's notes).
  **Deck 2026-11-20 (plan 107 block A2b):** Remove PASSED; Keep and the switch UNCLEAR, still owed (`workshop:test-evidence/plan107-CANCEL1118-NOTES.json`). [Full note](../roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **Stop in the middle of an answer closes the reply from another thread, which could wait on a stalled stream** — **VERIFY, fixed 2026-11-19 (plan 107 lane A3, `ff81c978c`, `f2e714a01`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Not seen in use: words normally arrive many times a second. Tested with a server that goes quiet: Stop returned in 5.7 s before the fix and at once after; the chat summary's time limit likewise (8.0 s before, 0.7 s after).
  Tests only for the stalled case (the rig cannot make a dead network). Owes row **P107-A3-STOP-STALL-01** in [testing-plan-107.md](../testing-plan-107.md): on the Deck it only checks that a normal Stop still ends at once.
  **Deck 2026-11-20 (plan 107 block C1b):** measured, not a strict pass: the notice came 413 ms and 360 ms after the stopwatch started, upper bounds (`workshop:test-evidence/plan107-P107-A3-STOP-STALL-01.json`). [Full note](../roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **Picking a chat from the "new chat" spot, when that chat cannot be read, returns to the chat underneath, not to the new-chat spot** — **VERIFY, fixed 2026-11-19 (plan 107 lane A4, `0b5ef4760`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Now the header stays on "New chat" and the message reads "You are still on a new chat." Found while fixing the chat controls. Unit-tested; Deck result below.
  Owes row **P107-A4-CHAT-UNREADABLE-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; one chat's file in the plugin's chat folder is made unreadable on purpose).
  Deck runs of 2026-11-20 (blocks B1 to B4): the toast, the header and the ring pass; the LT new-chat route is still owed. [Full note](../roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20).

#### A Cancel pressed while a download is still connecting to its site waits for the connection (up to two minutes on a dead network)

The lines that left the roadmap entry, word for word:


#### The "summed itself up before this answer" row sits under its answer

The lines that left the roadmap entry, word for word:


#### The download card's one line of site names is cut off with "…"

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **The download card's one line of site names is cut off with "…"** — **VERIFY, fixed 2026-11-20 (plan 107 lane C1, `885c331b4`). The site names were fixed 2026-11-17 (plan 106 lane L1, `a8ddc36d6`) and seen whole on the Deck (block W1e: "From ollama.com, github.com and ollama.ai" and "From ghcr.io, ubuntu.com and huggingface.co", `workshop:test-evidence/plan106-P106-W1E-V5.json`, `plan106-P105-JOB-CARD-ELSEWHERE-01-w1e-V1.json`). Found 2026-11-17 (plan 106 block W1c, row P105-OLLAMA-BUTTONS-01).**
  The line above the site names, "Keep the Deck awake and online until this finishes.", was clipped with "…". It now reads "Keep the Deck awake and online until done.", short enough to fit. On the Deck the new words were read on the update card (block C2a, build `606388d72`, `workshop:test-evidence/plan107-P105-OLLAMA-BUTTONS-01-update.json`); the clipping and the 110 px were not measured. Evidence for the old sighting `workshop:test-evidence/plan106-P105-OLLAMA-BUTTONS-01.json`.
  Owes row **P107-C1-CARD-LINE-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck): the line reads whole and the card stays 110 px. **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block C, build `486da7a695e2`): the line reads whole, 235 of 235 samples, card 110 points; evidence `workshop:test-evidence/plan109-P107-C1-CARD-LINE-01.json`.**

#### On Main, the download bar's Cancel can only be reached by touch

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **On Main, the download bar's Cancel can only be reached by touch** — **VERIFY, fixed 2026-11-20 (plan 107 lane M3, `d5866567f`, `aeb8ebe0d`, `a03859362`; the maintainer's pick, D144). Was OPEN, noted 2026-11-17 (plan 106 lane F3, found while building it).**
  Down from any button under the question box now lands on the bar's Cancel, and Up goes back to the one it came from. It also works with a screenshot attached, and the way back never crosses to another tab's stop. The Deck measurement made before the fix (row P107-M-BAR-01, build `07d48537d`) read the bar (300 by 56 px) and its Cancel (54.4 by 26 px), saw no "Cancel X" hint, and could not reach the Cancel by pad: the bar was gone before the second press (`workshop:test-evidence/plan107-P107-M-BAR-01.json`). Unit-tested; Deck result below.
  Owes row **P107-M3-BAR-CANCEL-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck): a small model pull makes about eight seconds of bar, so start the presses within a second: Down from Ask, Clear, the mic and the mode button, Up from the bar.
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): the route PASSES from the question box.** Down, Down landed on Cancel (visible, 2 of 2 tries); Up returned to Ask (1 try). Not run: Down from Clear, the mic and the mode button. **A on Cancel could not be judged** (the small download had finished; `workshop:test-evidence/plan107-P107-M3-BAR-CANCEL-01.json`).

#### After +, a chat that cannot be opened says "You are back in the chat you were in.", not "You are still on a new chat."

The lines that left the roadmap entry, word for word:


#### Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload

The lines that left the roadmap entry, word for word:

- ★ `[voice]` `[ollama]` **Reinstall on a ready voice engine still shows the download notice, and "✓ Library updated." can read wrong after a reload** — **VERIFY, fixed 2026-11-20 (plan 107 lane R1, nine commits `78533e5c5` to `42a4c936f`; the maintainer's pick, D144). Was OPEN, noted 2026-11-17 (plan 106 lane F3).**
  Reinstall now asks first ("Reinstall the voice engine?", about 650 MB in all), really removes the engine, the chosen speech model and the build image, then installs again. A Cancel at any moment leaves something Install can finish; a linked engine folder is refused; a leftover pid file can no longer stop another program. The security read said land as is; three small fixes were taken. The "Library updated" line is lane D2's. Unit-tested; Deck result below.
  Owes row **P107-R1-REINSTALL-01**, the size line only. **Deck 2026-11-20 (block C2b): both halves PASS; the size line is UNCLEAR** (the build image was already on the Deck). **For the maintainer:** a cancelled Reinstall leaves no engine and no speech model until Install is pressed. [Full note](../roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### The first-time setup card's small print left out githubusercontent.com

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` `[ui]` **The first-time setup card's small print left out `githubusercontent.com`** — **VERIFY, fixed 2026-11-20 (plan 107 lane O3, `773c1c180`). Was OPEN, found 2026-11-20 on the Deck (plan 107 block W2a, row P105-FIRST-RUN-STEPS-01, build `e7478cc84df3`).**
  The card's line "Stop works at any moment. Downloads come from ..." named eight sites and left out `githubusercontent.com`, the file site GitHub hands Ollama's download to, though the first-time popup named it. The card now builds the list from the one the popup uses. Unit-tested only so far; the Deck has not seen the fix. Evidence for the sighting `workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`.
  Owes row **P107-O3-SETUP-CARD-SITES-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; needs another first-time setup).
  **Closed 2026-12-02 (plan 109 sweep 5):** passed on the Deck (block W); the card names githubusercontent.com after github.com.

#### Security leftovers from plan 106's reading of the download and voice-build code

The lines that left the roadmap entry, word for word:


#### Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)

The lines that left the roadmap entry, word for word:

- ★★ `[KB]` **Cancel on the knowledge library download waited on the network (up to two minutes when stalled, and for the whole "Looking up the newest library" step)** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `798e83d3c`, `cbaa0658a`).**
  Now the lookup is dropped at once and a stalled read is woken. Measured over SSH by the session, 2026-11-18/19: shutting the connection wakes a stuck read at once (0.000 s). Still open: the wait while a connection is still being opened (see Bugs).
  Owes **CANCEL1118-LIB-CANCEL, by hand** (library removed or a newer one published): cancel mid-download; the card ends within about a second with "Download cancelled. Nothing was installed". No Deck run yet.
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`): COULD NOT RUN.** The library is 5.9 MB; the whole Update lasted 1.56 s and ended by itself, so there was no part-way moment (`workshop:test-evidence/plan107-CANCEL1118-LIB-CANCEL.json`).
  **Closed 2026-12-02 (plan 109 sweep 5):** the part-way Cancel passed on the Deck 2026-12-01; the lookup half is closed on tests only, by the maintainer's word of 2026-12-01.

#### A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **A Cancel that fails leaves the card on "Stopping" for good, and turning Internet downloads off does not stop a download already running** — **VERIFY, fixed 2026-11-17 (plan 106 lane R2, `e286a0028`, `ec516c352`; follow-ups `64ef47517`, `77d4227b9`, `668972cc2`, `0a9151c88`, `ad430a363`, `63b22f577`, then `2267e6018` and `2d3905ff5`). Was OPEN, filed 2026-11-17 from plan 105's review (items 5 and 7); plan 106, lane R2.**
  If the Cancel request itself fails or times out, the job card (and the first-time card's Stop) says "Stopping" while the job runs on, and Cancel cannot be pressed again. Turning the switch off during setup leaves the downloads, including the long voice build, running, because the permission is checked once at the start.
  **Deck 2026-11-17 (block W1c):** turning downloads off mid-run ended it in about 3 s (row **P106-OLLAMA-CANCEL-01**); the rest is tests only. [Full note](../roadmap-details.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

#### On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` `[first-run]` **On a fresh install, the starter-models box is taller than the Deck's screen: its title and the line saying where Ollama downloads from are hidden** — **VERIFY, fixed 2026-11-09 (plan 103 lane F2, `14964796`). Was OPEN, found 2026-10-25 (README filming, the Deck's own screen, build deployed 2026-10-24).**
  After Install Ollama in the first-run popup, with Internet downloads still off (as on every fresh install), the box's top sits above the screen and Up does not scroll it. On 2026-10-17, with downloads on, the title still just fit; the "Internet downloads are off" paragraph and the Ollama line push it off.
  The README promises bonsAI says where each download comes from before it starts, so the hidden line matters. Evidence `workshop:test-evidence/readme-STARTER-BOX-TOO-TALL.md` (two pictures beside it).
  **Fixed 2026-11-09 (plan 103 lane F2); shortened to 59 to 95 words by plan 107 lane N1 (2026-11-20, `a1f0e8534`).** **Deck 2026-11-20 (block W1):** the downloads-off form fits and nothing scrolls; its body is 102 words, above the 95 expected (a point for the maintainer). **Still owed:** the downloads-on form and the ring's return after Cancel; rows **P103-STARTER-BOX-01** and **P107-N1-SHORT-BOX-01**. [Full note](../roadmap-details.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

#### The voice engine's build fetches its compiler without a check, and the download sites named are not complete

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 is closed and the entry is in Done.**

The lines that left the roadmap entry, word for word:


#### At ten chats with no chat open, Ask shows the "pick a chat to delete" list first

The lines that left the roadmap entry, word for word:

- ★★ `[chat]` **At ten chats with no chat open, Ask shows the "pick a chat to delete" list first** — **VERIFY, built 2026-11-17 (plan 105 lane A7, `4a2cbbcb3`). Was OPEN, the maintainer's call 2026-10-10.**
  With ten chats saved and none open (for example after Clear cache), Ask now opens the same delete list the + button opens at ten chats. This replaces the old newest-chat behaviour and its owed notice row P87-F2B-NO-OPEN-CHAT. After a chat is picked and deleted the question goes into a fresh chat. On Cancel or B nothing is sent and the question stays in the box **The maintainer picked this on 2026-11-19 (D144, board 6, tab 8, pick 1A): the question stays in the box. Nothing more to build; the call is closed.**
  Owed on the Deck: row **P105-TEN-CHATS-ASK-01** (landed 2026-11-17, commit `4a2cbbcb3`). **Deck 2026-11-20 (plan 107 block S3, the OUTSIDE screen live): COULD NOT RUN:** the ten-chat state could not be made by script without a plugin reload (`workshop:test-evidence/plan107-P105-TEN-CHATS-ASK-01.json`). **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block B2, build `952c74417e3a`), both halves; evidence `workshop:test-evidence/plan109-P105-TEN-CHATS-ASK-01.json`.**

#### An ending question's whole answer sits inside one spoiler cover

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **An ending question's whole answer sits inside one spoiler cover** — **VERIFY, built 2026-11-17 (plan 106 lane H2, `2eef601e2`; [D143](../audit/maintainer-decisions-locked.md#d143--locked-2026-11-17-raised-2026-11-17--plan-106-plan-105s-wrap-up-the-eight-calls) addendum); passed on the Deck in part.**
  Deck notes of 2026-11-17 and 2026-11-20: the cover and its opening passed. **Still owed:** the "Spoiler hidden until complete" chip was not seen, and the follow-up choice drawn outside the cover is a call for the maintainer (in Bugs). Row **P106-ENDING-COVER-01**. [Full note](../roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20).

#### X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job

The lines that left the roadmap entry, word for word:


#### The Ollama tab's first section is "AI & models" and holds the one AI models button

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` `[ollama]` **The Ollama tab's first section is "AI & models" and holds the one AI models button** — **VERIFY, built 2026-11-20 (plan 107 lane M2, six commits `e158172c1` to `606388d72`; the maintainer's pick, D144). Also ends the old Bugs entry about "AI models" being a section line that took two presses.**
  Four sections; the first holds the button in both states (AI on this Deck, AI on a PC); one way back for the ring; Search's "AI models" result lands on it; messages that said "Where AI runs" or "Browse models" use the new names. The second opinion said land after four small changes (made). Unit-tested; Deck result below. Owes row **P107-M2-AI-MODELS-01** in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (block B4, build `606388d72`): the AI-on-this-Deck state PASSES;** the PC state and the picture are owed (`workshop:test-evidence/plan107-P107-M2-AI-MODELS-01.json`).

#### The box before the first downloads is short: 59 to 95 words, nothing to scroll

The lines that left the roadmap entry, word for word:


#### The Ollama tab looks dated: fold Cancel into the buttons and modernise the look

The lines that left the roadmap entry, word for word:

- ★★★ `[ollama]` `[ui]` **The Ollama tab looks dated: fold Cancel into the buttons and modernise the look** — **VERIFY, built 2026-11-17 (plan 105 lane D4, `b6bd57049` to `1b45aa04b`, seven commits); the D4b half is built in plan 106 (lane F3). Was OPEN, asked 2026-11-11 by the maintainer; chosen for plan 105 (the maintainer, 2026-11-14, D142 call 4), look picked 2026-11-16: board 5, tab 2, round 2's "Elsewhere".**
  The Cancel button for the Ollama download looks out of place; fold it into the existing buttons (for example, the button that started a job turns into its Cancel). Test connection and the "..." button feel old too. Make the whole section feel modern and quick to react.
  Also sweep the plugin for other places that look dated in the same way, or where a Cancel could be folded in better. Build mock-ups when this is planned.
  Built: Down from "Start the AI with the Deck" lands on Update; Install pressed before the check answers offers the starter models; Update and Install turn into one job card with Cancel (the ring goes to Cancel); Test connection is one live status line; a download bar at the panel's foot while the card is out of sight; on Main the first-time card wins over the bar; Left goes out from the card, the line and the bar.
  Older notes, word for word: [Detail](roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  Older notes, word for word: [Detail](roadmap-details-closed.md#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)

#### The chat counter read "chat 2 of 6" for a while after a placed chat was removed

The lines that left the roadmap entry, word for word:

- ★ `[chat]` **The chat counter read "chat 2 of 6" for a while after a placed chat was removed** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B1; also seen in the row P107-A4-CHAT-UNREADABLE-01 run).**
  The test chat's sub-line still counted the removed chat. It corrected itself on the next answer ("chat 1 of 5"). Evidence `workshop:test-evidence/plan107-P107-A4-CHAT-UNREADABLE-01.json`; handover `workshop:planning/assets/107-handover-B1.md`. **Seen again 2026-11-20 (plan 107 block B3):** pressing + saves an empty "New chat" slot that the plugin drops later, so the count is off meanwhile (`workshop:planning/assets/107-handover-B3.md`).

#### Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository

The lines that left the roadmap entry, word for word:

- ★ `[reply]` **Three of six Pyro answers ended with the AI's own sentence telling the player to check out the bonsAI repository** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B1, row P107-S1-PYRO-CHIP-01, build `07d48537d`); for the maintainer's eye.**
  Answers 3, 4 and 6 (Stardew Valley, Elden Ring, Valheim) ended with a sentence of the AI's own, such as "check out the bonsAI repository". It is not one of the five fixed chip lines, so the Pyro row passed, but it is the same kind of nudge. Evidence `workshop:test-evidence/plan107-P107-S1-PYRO-CHIP-01.json`.

#### Three small gaps left from the stopped-answer fix

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **Three small gaps left from the stopped-answer fix** — **OPEN, filed 2026-11-20 (plan 107 lane FL's second opinion; the fix landed as it was).**
  (1) Up from the chips skips a stopped answer that has nothing under it. (2) Down from Copy is left to Steam in that state. (3) With no chips row, the press could reach the hidden dock copy of Show details. Found by reading; not seen on the Deck. **Gap (1) seen on the Deck 2026-11-20 (plan 107 block B2):** Up from the question box skipped the answer (`workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`).

#### Five small things from the wipe block, for the maintainer's eye (none is a bug yet)

The lines that left the roadmap entry, word for word:

- ★ `[ui]` `[first-run]` **Five small things from the wipe block, for the maintainer's eye (none is a bug yet)** — **OPEN, seen 2026-11-20 on the Deck (plan 107 block W).**
  The first-time popup says Ollama is "about 1.5 GB" (its download) while it takes 2.49 GB once unpacked. After the first-time setup's OK, Quick Access stays on the tab it was on and the run card shows only on Main. After a wipe, Steam's start-up spinner shows for about 40 seconds and the popup appears only once the plugin is opened. The "Plugin data cleared" toast was seen the second wipe, not the first. The first-time card shows no line for the two speech models while they download. Evidence `workshop:test-evidence/plan107-CANCEL1118-CLEAR-ALL.json`, `plan107-P105-FIRST-RUN-STEPS-01.json`, `plan107-P107-SM-SPEECH-PROGRESS-01.json`.

### The question scrolls out of view with the ring on Ask anyway

- ★ `[ask]` `[ui]` **With the ring on "Ask anyway" in the low-memory warning, the question above scrolls out of view** — **OPEN, found 2026-12-12 on the Deck (plan 110c, row P110C-WARN-01, build `48bf6bcc6`); not a blocker.**
  The warning is taller now that the room bar sits under its words. When the answer arrives with the ring on "Ask anyway", the pane is scrolled 68.7 points and the question row sits above the top of the pane; it shows again once the ring moves to the words. The audit had counted only about 7 points to spare. The Large text size was not run, so it may be worse there. Evidence `workshop:test-evidence/plan110-P110C-WARN-01-b10.json`.
  **Picked on board 10, tab 2 (D148): A.** One short sentence, then the bar and its line: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." Lane WF, after lane RN.

### Closing the AI models box shows a false setup-complete notice

- ★ `[ollama]` **Closing the AI models box shows "Local Ollama setup complete / Running connection test." although no setup ran** — **OPEN, seen on the Deck 2026-12-14 (plan 111 block M, in the checks M7 and M6).**
  After a model was pulled from the AI models box, closing the box showed a notice with those words at the foot of the panel (`workshop:test-evidence/plan111-P111-M7-NO-RESPONSE-TEXT.json`). The second-plugin check showed it too when the box was only opened and closed with B, with nothing pressed that starts a setup (`workshop:test-evidence/plan111-P111-M6-SECOND-PLUGIN-BOX.json`). Not fixed yet. Row **P111-XT-FALSE-SETUP-NOTICE** in [testing-plan-111.md](../testing-plan-111.md).

### For a made-up final boss the whole answer sits behind a spoiler cover

- ★★ `[reply]` **For a made-up "final boss", the whole answer sits behind a spoiler cover, so the honest "I have no notes" sentence is hidden until tapped** — **OPEN, found 2026-11-20 on the Deck (plan 107 block B2, row P104-HONEST-03); for the maintainer's eye.**
  Two of three made-up bosses got the whole answer, admission included, inside a cover. The row passes by its written rule. Evidence `workshop:test-evidence/plan107-P104-HONEST-03.json`.
  **Plan 109, 2026-12-01: lane G6 is held, nothing built.** The maintainer's pick (B, no cover when the AI says it has no notes) cannot be built safely: the plugin decides the cover before the AI writes, and cannot tell a made-up boss from a real one missing from its notes, so a real ending could show uncovered. A safe card ("A, made safe") is drawn on board 8, tab 6; **Picked on board 10, tab 5 (D148): A, "A, made safe".** The whole answer stays covered and only the plugin's own line sits above it; lane MB, after lane CV.

## Closed notes moved from the three long-notes files (2026-12-27, plan 118)

Moved word for word to make room. Each block is the note of an entry that is closed; only the links were re-pointed.

### Make the preset chips look more like chips

Shipped 2026-09-17 under plan 60 (D110). Each chip now looks raised: a thin light line along its top edge and a soft
shadow beneath it. The two chips sit 6 pixels apart instead of 4. In decode, static and carousel mode there is now
8 pixels of open space between the chips and the question box, where before they touched (fade mode was already open
and keeps its own spacing). The word "Tip" became a small dot, the colour on the tags and on the resolving-text label
is quieter, and the chip the controller is on now shows a light bar along its bottom edge instead of the old blue
outline — a ring around the chip that nobody could actually see is gone too.

Passed on the Deck by measurement: rows 02, 03, 04, 05 and 06 (the one-chip check), and 08. **Row 09 failed on the
Deck 2026-09-18** — a real knowledge-base chip showed with no Tip dot — and is filed as its own bug on the roadmap.
Still owed: the maintainer's own look at rows 01 and 05, from the three screenshots named in the evidence file, and
row 07 (reduced motion), both on the maintainer's own page; and a look at the help and agent chips, which were not
on screen during this run. Italics were tried earlier for the label and turned down.

**Since then (2026-10-02):** row 09 passed on the Deck. The dot stayed still while a long label scrolled
(`workshop:test-evidence/plan79-CHIP-BUTTON-09.json`). Row 07 passed in all three styles. The roadmap entry has the
current state.

[Plan](../../../bonsAI-workshop/archive/60-chip-button-restyle.md) · evidence `workshop:test-evidence/plan60-QA-chip-button.json`.

### Two more ways broken backticks could leave covered words readable (moved by plan 117)

- ★ `[reply]` **Nine backticks, or six with a word, above a normal spoiler cover can go wrong** — **OPEN, found 2026-12-24 (planning 116, run on the code alone).**
  [Why](../planning/assets/116-bug-facts.md#lane-cv-covers-that-open-or-eat-words).
  **2026-12-24:** plan 117 gave it to a helper (CV); not joined as of the evening of 24 December.
- ★ `[reply]` **A line that starts with three backticks and also holds a longer cover can be read** — ****OPEN, found 2026-12-23 (plan 114, the second opinion on lane SM).**
  The hidden words show.
  **2026-12-24:** plan 117 gave it to a helper (CV); not joined as of the evening of 24 December.

### A finished answer with a broken status mark and a very long line leaves "ai-stat" on screen (entry as it stood before plan 117 second sweep)

- ★ `[reply]` **A finished answer with a broken status mark and a very long line leaves "ai-stat" on screen** — **OPEN, found 2026-12-23 (plan 114, lane SM).**
  It takes a broken mark and a line over 240 characters.
  **2026-12-23:** other broken-mark faults landed that day; none was checked against this one.
  **2026-12-24:** also a helper's (MK); not joined as of the evening of 24 December.

### Three small highlight faults round the answer being written (entry as it stood before plan 117 second sweep)

- ★ `[focus]` **Three small highlight faults round the answer being written** — **VERIFY, fixed 2026-12-24 (`75cc56d7d`, `2b0d9a2c5`, `bf0d6f291`); on the first test build; was noted 2026-12-23 (plan 114).**
  The part being written and the question on Retry stay under the title, and one Up from a whole answer no longer scrolls on top.
  Owes rows **P116-FO-PART-STAYS** and **P116-FO-RETRY-STAYS** in [testing-plan-117.md](../testing-plan-117.md). The third has its test only so far.

### The list of steps showed as code while the AI wrote it (entry as it stood before plan 117 second sweep)

- ★ `[reply]` **The list of steps showed as code while the AI wrote it** — **VERIFY, fixed 2026-12-24 (plan 117, `d0e572640`); found and fixed on the way.**
  Braces and quotes stood in a code box until the answer ended. On the Deck's first test build, which lacks the fix, a scrap was readable for 2.6 s (`workshop:test-evidence/plan117-B3-CB-BROKEN.json`).
  Owes row **P117-LIST-BRACES** in [testing-plan-117.md](../testing-plan-117.md).

### After Enter on Steam's keyboard the keyboard stays open over the answer until B (entry as it stood before plan 117 second sweep)

- ★★ `[ask]` **After Enter on Steam's keyboard the keyboard stays open over the answer until B** — **VERIFY, fixed 2026-12-24 (plan 117, `984aa1e76` "Steam's keyboard closes when a question is sent from it"); was found the same day.**
  Seen before the fix 3 of 3 (`workshop:test-evidence/plan117-B1-ENTER.json`): the box got the highlight again 18 to 65 ms after Enter. A tap on Ask with the keyboard up is cured too. On no test build yet.
  Owes row **P117-KE-ENTER** in [testing-plan-117.md](../testing-plan-117.md). A second opinion is still owed.

### Ask for a permission in the chat, where it is needed (entry as it stood before plan 117 second sweep)

- ★★ `[perms]` **Ask for a permission in the chat, where it is needed** — **PARTIAL: the card for a crash question and the game's log is built (plan 117, `6c31725f7` "A crash question asks for the game's log in the chat, and waits for the answer"); not yet on a test build.**
  The same small card for the microphone, the screenshot list and saving is not joined yet. Picked on [board 22](../demos/mockup-board-22/README.md). It never turns anything on by itself and never offers Allow under the Kids lock.
  Owes rows **P117-PERM-*** in [testing-plan-117.md](../testing-plan-117.md).

### "Did it work?" (entry as it stood before plan 117 second sweep)

- ★★★ `[reply]` **"Did it work?"** — **PARTIAL: what gets saved is built (plan 117, `a71442293`, `cd9b4369f`, `61778f1c2` "'Still stuck' can get a different answer: the AI is told what you tried"); the two buttons are not.**
  The next time the panel opens after boss advice, it asks once, in place of the two suggestions. "Still stuck" asks which step goes wrong and leaves out what was already tried. Picked on [board 22](../demos/mockup-board-22/README.md).
  Owes rows **P117-WORK-*** in [testing-plan-117.md](../testing-plan-117.md).

### A switch that turns the suggestion chips off altogether (entry as it stood before plan 117 second sweep)

- ★★ `[chips]` `[ui]` **A switch that turns the suggestion chips off altogether** — **VERIFY, built 2026-12-24 (plan 117, `1cd04fdec` "The suggestion buttons above the question box can be Two, One or Off"); on the first test build.**
  One row in Settings, picked on [board 22](../demos/mockup-board-22/README.md). "Show details" keeps its place, so the answer gets no extra room. The help button and the screenshot offer still show.
  Owes row **P117-CHIPS-OFF** in [testing-plan-117.md](../testing-plan-117.md). Its help words were not drawn, for your eye.

### If only the screen side reloads, the last answer's note offer can show again

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **If only the screen side reloads, the last answer's note offer can show again** — **VERIFY, fixed 2026-10-14 (plan 93, `0e619d7c`). Was OPEN, reported 2026-10-12 by plan 92 lane N2; not seen on the Deck.**
  The offer to keep your question as a note comes with the answer. If only the screen side of the plugin reloads (the back end keeps running), the last answer's card could be drawn again. Found by reading the code, no evidence file.
  **Fixed 2026-10-14 (plan 93, `0e619d7c`).** Owes row **P93-B6-NOTE-OFFER** on the Deck (tests only so far). [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](#plan-105-notes-moved-from-the-roadmap-2026-11-17).

### The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring

**2026-12-14 (plan 111 sweep K0): row P105-JOB-CARD-ELSEWHERE-01 and row P107-TWO-JOBS-CHIP-01 are closed. Only the Cancel's half-second wait is still owed, as tests only.**

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **VERIFY, fixed 2026-11-17 (plan 106 lane F3, `d1d47e78c`, `04d4346ea`). Was OPEN, noted 2026-11-17 (plan 105, consult 8).**
  With two jobs the bar shows a "2 jobs" chip; when it goes away while the ring is on it, the ring now moves on. The bar's Cancel also waits half a second after the job it shows changes, so it cannot stop the wrong download. Tests only; owes row **P105-JOB-CARD-ELSEWHERE-01**.
  **Deck 2026-11-20 (plan 107 block C1, build `07d48537d`): not run.** A small model pull and the library download could not overlap because the library ends in about 1.5 s; the library half of the job card and the ring's return stay on the stand-in and tests (row P107-TWO-JOBS-CHIP-01).

### A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` **A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat** — **VERIFY, fixed 2026-11-17 (plan 106 lane R4, `5a9a9e045`, `741c9560e`, `50adcb979`). Was OPEN, filed 2026-11-17 from plan 105's review (items 8, 11 and 14); plan 106, lane R4.**
  A name such as `someone/mistral:7b` typed into the custom download box is labelled open source because the part before the slash is ignored. The `gemma4:26b` row borrows its month and the list does not say so; `gemma3:270m` shows July 2025 and may be August. The Deck test script that places a chat can drop a chat made at the same moment (test tool only).
  Now: a name with a part before the slash no longer counts as open source (only Ollama's own library names do); `gemma4:26b` says its month is borrowed and `gemma3:270m` shows August 2025 (Google's post of 14 August); the chat-placing script re-reads the chat list before each write and checks the saved copy's checksum. **Tests only; no Deck row filed.** The visible side effect is in Bugs.

### Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words

The lines that left the roadmap entry, word for word:

- ★ `[ui]` **Maintainer's ask: sweep every tab for buttons that are lopsided, pressed against an edge or too small for their words** — **VERIFY, fixed 2026-10-18 (plan 96 F25, `098e8a08`, `a978d095`, `0fd1818b`, `a29f9eb0`). Was OPEN, asked 2026-10-17 (plan 95 filming).**
  Seen: "Test connection" and the PC address box sit flush right while the box's left gap is 16 px; on the About tab the three links hug the left with the QR code on the right, and "Bugs & Feature Requests" needs 172 px in a 158 px button. Run the new look check (row QA-LOOK-01) on every tab and both screens, fix each finding.
  **Fixed 2026-10-18 (plan 96 F25).** Owes **QA-LOOK-01** on the new build, on every tab. [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  Older notes, word for word: [Detail](#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  Older notes, word for word: [Detail](#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).

### "Ask anyway" shows no sign it was pressed until the question starts

The lines that left the roadmap entry, word for word:

- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **VERIFY, fixed 2026-11-19 (plan 107 lane A1, `ecbfaf7bb`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  A second press was already harmless (the double-press fix). Now the button reads "Asking…" from the press and ignores a second press. Found by reading the code.
  Row **P107-A1-ASKING-01** in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (plan 107 block Z, the OUTSIDE screen live, build `34dfb8d91fac`): passed in part.** "Asking…" with its turning ring on the first frame after the press, the button did not move, a second A added nothing (the "asked anyway" count went 0 to 1); "within one frame" UNCLEAR (the page drew 2 frames under the game's load). **Still owed:** the Deck's own screen (`workshop:test-evidence/plan107-P107-A1-ASKING-01.json`). Its look changed again in lane L1 (Features below).

### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do

The lines that left the roadmap entry, word for word:

- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **VERIFY, fixed 2026-11-19 (plan 107 lane D2, `bc62b316c`, `a696a9e4f`). Was OPEN, noted 2026-11-19 (cancel and slow controls round).**
  Now the buttons change in the same update as the line. The done-line is one sentence, "Library ready." (the maintainer's pick, D144), after a first install or an update. Found by reading the code. Unit-tested; Deck result below.
  Owes row **P107-D2-LIBRARY-REMOVE-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck; a second half checks the line after an Update and a reload).
  **Deck 2026-11-20 (plan 107 block C1b):** the done-line half passed but stale; the same-frame half UNCLEAR (Quick Access is not drawn while the Remove box is up). [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).
  **Deck 2026-11-20 (plan 107 block B3, build `794f77093`): the removal half PASSES** (Done: "After the library is removed, the green 'Library ready.' line stayed"); the same-frame half stays owed.

### AI model downloads are handed on to a storage site (*.r2.cloudflarestorage.com) that no download box names

The lines that left the roadmap entry, word for word:

- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **VERIFY, fixed in code 2026-11-20 (plan 107 lane N1, `1eac2ff6e`). Was OPEN, found 2026-11-20 (plan 107 lane O1).**
  Every model download surface now names `cloudflarestorage.com`. The security read said land as is; two wording fixes were taken. The Deck look is owed with the box: row **P107-N1-SHORT-BOX-01** in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (block W1):** the "Turn on internet downloads?" box and the first-time popup named all six sites; the other forms are not yet seen (full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Still owed.

### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel

The lines that left the roadmap entry, word for word:

- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, fixed 2026-11-20 (plan 107 lane X2, `13aa41e83`, `97c27e437`, `7185b67fc`; the maintainer's pick, D144). Was OPEN, found by lane X1's helper before it removed X: three tabs had no route to Cancel.**
  Down from each tab's last control lands on the bar's Cancel; Up or B goes back. The second opinion said land as is. **Unproven, for the maintainer:** Permissions under parental controls (greyed switches). Owes row **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck). **Deck 2026-11-20 (blocks B4 and C2): Permissions, Search and About PASS** (full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). **Still not measured:** Search's other two shapes, About from the QR code, X in three more places, Quick Access reopened mid-job. [Full note](../roadmap-details.md#plan-107-sweep-k5-notes-moved-from-the-roadmap-2026-11-20).

### Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed

The lines that left the roadmap entry, word for word:

- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **VERIFY, fixed 2026-11-10 (plan 103 lane F1, `7f9fa7df`, `b1827281`); PASSED on the Deck 2026-11-10 with the page in focus; the out-of-focus half rests on tests. Was OPEN, found 2026-10-22 (plan 99 filming, build `8c23813e`).**
  The strip and the chip grid now have their own D-pad stops, and a chip-to-chip step moves the ring while the page lacks focus. **Deck 2026-11-09 (plan 103 block D0b, 15 tries):** the strip was always reachable, so the sighting's "cannot be reached" did not happen (`workshop:test-evidence/plan103-P103-M-DETAILS-STRIP.json`). [Full note](../roadmap-details-3.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).
  Older notes, word for word: [Detail](#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  Older notes, word for word: [Detail](#plan-107-sweep-k3-notes-moved-from-the-roadmap-2026-11-20)

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round, `e198798d8`, `cc3ce43b7`).**
  Now a watcher ends the download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel. Left on purpose: the old Ollama's stop in the keys step (up to about 45 s) and the restart after an update are not interrupted; a Cancel is honoured when they end.
  Deck 2026-11-19: a Cancel part way ended the card in 382 ms. **Row CANCEL1118-PULL-EARLY: the early-click case PASSED 2026-11-20 (plan 107 block C2c, build `2369ed392`, press made by script):** click 655 ms after the Cancel control existed, no megabytes showing; card gone 326 ms later (`workshop:test-evidence/plan107-CANCEL1118-PULL-EARLY.json`). The setup steps before the download (waking Ollama, the keys warm-up) are not proved by it and stay owed, by hand. [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **VERIFY, fixed 2026-11-17 (plan 105 lane D3, `646ae39b4` to `66dc60bfe`). Was OPEN, found 2026-11-16 (found by plan 105's planning chat).**
  The popup said "about 4.6 GB", which is the two models alone; the real download is about 6.1 GB, and about 6.9 GB with the speech models and the voice engine's image. Lane D3 replaced both texts. Older note, word for word: [Detail](#plan-107-sweep-k7-notes-moved-from-the-roadmap-2026-11-20).
  **Fixed 2026-11-17 (plan 105 lane D3).** **Deck 2026-11-20 (plan 107 block W2a): the whole first-time setup passed by the rig** (row P105-FIRST-RUN-STEPS-01; full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)). Row **P105-FIRST-RUN-STEPS-01** keeps a few other parts owed. [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box

The lines that left the roadmap entry, word for word:

- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **VERIFY, fixed 2026-11-20 (plan 107 lane FL, `c86ff0af6`). Was OPEN, found 2026-11-19 on the Deck (cancel and slow controls round, build `bf446f1bc`, row CANCEL1118-CHATS, step 3); cause read in the code 2026-11-20 (plan 107, second opinion 2).**
  Down from a stopped answer's end now goes on to the chips and the question box and never back up to Retry. The second opinion on the fix said land as is; three small gaps it found are filed in Bugs. The 20 November Deck measurement (row P107-M-LOOP-01) stayed in the chat, where a Show details line under the answer catches the press, and saw no loop. Unit-tested; Deck result below.
  Owes row **P107-FL-STOPPED-DOWN-01** in [testing-plan-107.md](../testing-plan-107.md) (Deck: stop an answer, press + for a new chat, pick the test chat again, then Down twelve times). Evidence `workshop:test-evidence/plan107-M-LOOP.json`, `workshop:test-evidence/cancel1118-CHATS.json`, older `workshop:test-evidence/plan86-FINDING-STOPPED-ANSWER-DOWN-LOOP.json`; reasoning `workshop:planning/assets/107-second-opinion-2-down-loop.md`.
  **Deck 2026-11-20 (plan 107 block B2): passed by the session's reading, the driver's note kept.** Twelve Downs reached a visible chip, the question box and Ask, never Retry; the driver wrote UNCLEAR for one landing 70 px higher, which the session reads as the normal order inside an answer. Evidence `workshop:test-evidence/plan107-P107-FL-STOPPED-DOWN-01.json`. [Full note](../roadmap-details-3.md#plan-108-notes-moved-from-the-roadmap-2026-11-23).

### "Ask anyway" sits inside the warning's own bubble

The lines that left the roadmap entry, word for word:

- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107 lane L1, `3e965aca4`, `c8994e700`, `0119d4f86`; the maintainer's pick, D144, Look E).**
  "Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble as a lighter button; "Asking…" with a small turning ring from the press; only the newest turn draws it. The second opinion said land as built. **To file:** Left from Copy on a warning goes to the words, not back to the button (seen again on the Deck, 2026-11-20).
  Row **P107-L1-ASK-ANYWAY-LOOK-01** in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (block Z): passed in part.** The button sits inside the bubble and the ring routes PASS. **Owed:** the Deck's own screen, the maintainer's eye on the picture and four smaller checks (full reading in [Detail](../roadmap-details.md#plan-108-sweep-notes-moved-from-the-roadmap-2026-11-24)).

### Make the preset chips look more like chips

The lines that left the roadmap entry, word for word:

- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60
  ([D110](../audit/maintainer-decisions-locked.md#d110--locked-2026-09-16-raised-2026-09-16--the-suggestion-chips-as-real-buttons-claude-design-board-b-six-calls-before-the-build)).**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Rows 02 to 06 and 08 passed by measurement; row 07 passed in all three styles (`workshop:test-evidence/plan70-L5-FLOW5-REDUCED-MOTION.json`, `plan79-CHIP-BUTTON-07.json`). Row 09 (the dot stays still while a long label scrolls) passed in full on the Deck 2026-10-02 (`workshop:test-evidence/plan79-CHIP-BUTTON-09.json`).
  Older notes, word for word: [Detail](#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  [Plan](../../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Detail](#make-the-preset-chips-look-more-like-chips).

### A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)

The lines that left the roadmap entry, word for word:

- ★★ `[reply]` **A long answer is cut into sections while it writes, so nothing changes when it finishes (its newest line also follows into view while it writes)** — **VERIFY, the follow built 2026-11-17 (plan 105 lane A8, `16e263a53`); the cutting passed on the Deck 2026-10-14 (row P93-M4-ANSWER-FINISH-after, in Done). Carried over 2026-09-24 from plan 05.**
  The newest line now follows into view while a long answer writes, even with the ring on the answer. Case A passed on the Deck 2026-11-17 (row **P105-ANSWER-FOLLOW-01**); case B stays put by design. A related Bugs entry covers the page stopping 147 px short at the end. [Full note](../roadmap-details.md#plan-107-sweep-k6-notes-moved-from-the-roadmap-2026-11-20) · [Detail](#plan-105-notes-moved-from-the-roadmap-2026-11-17) · [plan 69](../../../bonsAI-workshop/planning/69-streamed-answers-scramble.md).

### A on Update opens a box first: "Update Ollama?"

The lines that left the roadmap entry, word for word:

- ★★ `[ollama]` **A on Update opens a box first: "Update Ollama?"** — **VERIFY, built 2026-11-20 (plan 107 lane X1, first half, `ba2be01b7`; the maintainer's pick, D144; brings back the box taken away on 10 October).**
  The box names the size and the sites, counts the community copies that will not be updated, and starts with the ring on Cancel. The security read said land as is. Unit-tested; Deck result below. Owes row **P107-X1-UPDATE-ASK-X-01** (first half) in [testing-plan-107.md](../testing-plan-107.md). **Deck 2026-11-20 (block B4, build `606388d72`): the first half PASSES** (the box names all five sites and the ring starts on Cancel; B closes it with nothing downloaded; `workshop:test-evidence/plan107-P107-X1-UPDATE-ASK-01.json`).

### Two small build-setup tidy-ups left, deferred on purpose in 2026-08

The lines that left the roadmap entry, word for word:

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24 when it was archived.**
  Nothing a person would notice. **Done 2026-10-02 (plan 79):** the version file is written only when it really changes (`b4e838a2`, `49fc8894`), and the old `pnpm.peerDependencyRules` block is gone from `package.json` (`f3541fd`).
  **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json`, and move `packages/bonsai-mcp` off npm. Both need a GitHub run to prove, which a session cannot make (plan 79, question 13). [Plan § 5](../../../bonsAI-workshop/archive/24-track-a-ci-baseline.md).

### Other size watchers made in the plugin's own window may react late on the Deck

The lines that left the roadmap entry, word for word:

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106 lane F1's finding).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher can answer a moment late; lane F1 had to change the sections walk for that. The other watchers built the same way may do the same on the Deck: the help strip's placement, the download card, the Main tab's layout and the panel height guard. Nothing seen yet; no row.
  **Measured 2026-11-20 (plan 107 block C1):** nothing answered late; measured, not seen, and lane FW did not run. A yes-or-no for the maintainer. Row **P107-FW-LATE-WATCHERS-01**: not run. [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

### On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page

The lines that left the roadmap entry, word for word:

- ★ `[tabs]` **On the Developer tab with no test chips pinned, the last row ("Frozen test chips") can sit under the Open all band at the bottom of the page** — **OPEN, found 2026-11-17 (plan 105 lane C2's walk tests); measured on the Deck 2026-11-19: not seen.**
  It happens with the new "Open sections as you walk" switch off too. Since the Animations section was removed, "Logging & exports" is the last section, and it is a long one. Found in the lane's tests; no Deck run yet.
  **Measured 2026-11-19 (plan 107):** the last row clears the band by 45.9 px at least; measured, not seen, no fix lane ran. A yes-or-no for the maintainer. Row **P107-FT-DEV-TAIL-01**: no lane ran. [Full note](../roadmap-details-3.md#plan-107-sweep-k4-notes-moved-from-the-roadmap-2026-11-20).

### On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"

**Deck 2026-12-02 (build `063dbbe27`): first try UNCLEAR** (both covered answers opened with no follow-up question and no buttons; `workshop:test-evidence/plan109-P109-G5B-COVER-UP-01.json`). **Retry in a fresh chat: FAIL.** The follow-up showed, but Down stopped on "tap to hide", then on an underlined word in the answer, then on the first button, and Up from the first button skipped the underlined word and went to "tap to hide"; the last Up left the answer. The second button was never reached and Down and Up are not mirror images (`workshop:test-evidence/plan109-P109-G5B-COVER-UP-01-try2.json`).

### With a game running, + names the new chat after the game, and the empty chat is saved and counted

- ★ `[chat]` **With a game running, + names the new chat after the game, and the empty chat is saved and counted** — **OPEN, seen on the Deck 2026-12-01 (plan 109 block B2, an older build); first read from the code the same day.**
  With Deep Rock Galactic: Survivor running, + did not give "New chat, not saved yet": the header read "Deep Rock Galactic: Survivor, chat 1 of 9" and an empty chat file was saved (count 8 to 9). It was deleted afterwards through the plugin's Delete chat box. Evidence `workshop:test-evidence/plan109-P107-L1-ASK-ANYWAY-LOOK-01.json`, `workshop:test-evidence/plan109-P107-A1-ASKING-01.json`.
  **Since then (the session's word, not rechecked on the Deck):** lane CH1 makes the screen show "not saved yet" and not count the chat, but the empty chat is still kept until it is deleted. **Deck 2026-12-02 (plan 109 block D2, build `063dbbe27`, a game running):** + gave "New chat, not saved yet" and the counter did not change (7 before and after), but the empty chat file stayed on disk (9 chat files, 8 before). Whether "swept" means gone from disk or only not counted is the maintainer's call (`workshop:test-evidence/plan109-P109-CH1-CHAT-LIST-01-c.json`). Row **P109-NEWCHAT-GAME-01** in [testing-plan-109.md](../testing-plan-109.md).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away

- ★ `[focus]` **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first** — **OPEN, a finding for the maintainer's eye, seen 2026-12-11 on the Deck (plan 110 blocks 4 and 5, build `928f0c438`); likely older than Auto, not checked.**
  The runbook expected the ring on the first chip ("Auto · Strategy"). On the Deck it stays on the "Hide details" line and the chip is two Down presses away, with the note block in between; the same on a second try (`workshop:test-evidence/plan110-P110B-PICK-01.json`). **Against the b3 drawing (board 9, tab 7):** the drawing also leaves the ring on the line after the press, so that part matches it. The drawing reaches the first chip with one Down, so the second Down does not match it. **Block 5 (no game):** with Show details open and a 25-row Session list the ring walks every row, about 29 Downs, before it reaches the chips and the box (`workshop:test-evidence/plan110-P110B-PICK-01-b5.json`); with details closed, one Down reaches a chip and a second the box. **Picked on board 10, tab 1 (D148):** the note stays a stop (Today, nothing built for it); the long list becomes "the newest five, then Show all" (B, lane SD).

### Other size watchers made in the plugin's own window may react late on the Deck

- ★ `[focus]` **Other size watchers made in the plugin's own window may react late on the Deck** — **OPEN, noted 2026-11-17 (plan 106).**
  In the plugin's own window a size change is not driven by the panel's frames, so a watcher could answer a moment late. Measured on the Deck 2026-11-20: nothing answered late. **Again on 2026-12-01 (plan 109 block C):** nothing late for 3 of the 4 watchers (the question box, the chip row and the dock); the help strip was not drawn, so one more pull on Settings or the Ollama tab would read it, or you accept 3 of 4 (evidence `workshop:test-evidence/plan109-P107-FW-LATE-WATCHERS-01.json`). A yes-or-no for the maintainer. **Waits for the help strip's reading (plan 111 block M, M4); if it is not late, the entry closes (D148 call 7).** Row **P107-FW-LATE-WATCHERS-01**. [Long notes](#other-size-watchers-made-in-the-plugins-own-window-may-react-late-on-the-deck).

### On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide" (the roadmap entry as it stood before plan 111 lane CV)

- ★ `[focus]` **On an opened ending cover, Up from the follow-up's first button did not go back to "tap to hide"** — **VERIFY, fixed 2026-12-02 (plan 109 lane G5b, `126a1f1ed`); found on the Deck 2026-12-02 (block D1, row P109-G5-ENDING-CHOICE-01); the Deck retest of 2026-12-02 failed.**
  Once the ring left "tap to hide" going Down, Up from the buttons landed on "Answer, part 1" and B went to the tab bar, leaving the cover open. Now Up from the first button goes back to "tap to hide". Proven by tests. **Deck 2026-12-02: first try UNCLEAR, retry in a fresh chat FAIL:** Down stopped on "tap to hide", then on an underlined word, then on the first button; Up from the first button skipped the underlined word and went to "tap to hide"; Down and Up were not mirror images (`workshop:test-evidence/plan109-P109-G5B-COVER-UP-01-try2.json`; the first try and the full walk: [the long notes](../roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0)). **Answered 2026-12-14 (board 10, tab 6, D148): Today.** Down stops on the underlined word, so it stays a stop; lane CV builds only what the Deck still shows is not so (the retry had Up skipping the word, and the fix made after it was never re-run). **Still open:** Down from the question box into a covered answer skips "tap to hide"; long ending answers are untested. Owes row **P109-G5B-COVER-UP-01** in [testing-plan-109.md](../testing-plan-109.md) (Deck).

### The first Up from the top of an answer lands on Retry instead of the question (moved by plan 114)

Entry, as it stood: **The first Up from the top of an answer lands on Retry instead of the question**

It happens when the chat has just been drawn: after an answer finishes, or after changing chats and back (2 of 2). Once the question has been visited it is right (6 of 6). The rule is that only Left reaches Retry, and an A there asks the question again. Cause: with the answer's top on screen, `handleAnswerBubbleMoveUp` (`answerBubbleNavigation.ts`) leaves the press to Steam, and Steam enters the question's row on its first control unless it has been there before. Likely fix: name the question's text (`focusOpenQuestionText`), as Up from the Show reasoning line does. Evidence: `workshop:test-evidence/plan113-B1-UP-RETRY.json`.
**Before the fix, 2026-12-23:** Retry 4 times of 4 after a chat change; once Retry had been visited, Up went to the question (`workshop:test-evidence/plan114-B1-UP-RETRY-BEFORE.json`).
**Seen on a test build (`d2960bb6c419`):** Up reached the question 5 of 5 after a chat change and 3 of 3 after a new answer, but that file says FAIL, since Left did not reach Retry with the page's focus lost (`workshop:test-evidence/plan114-B7-FIRST-UP.json`). That half is the lost-focus entry below. Owes row **P114-UR** in [testing-plan-114.md](../testing-plan-114.md).

### "Ask anyway" sits inside the warning's own bubble (moved by plan 114)

Entry, as it stood: **"Ask anyway" sits inside the warning's own bubble**

"Ask anyway" and "Open the Ollama tab" sit at the foot of the warning's bubble, and "Asking…" shows from the press. Passed in part on the Deck 2026-11-20; on 2026-12-15 the place and the reloaded look passed, and the two other colours cannot run as written (`workshop:test-evidence/plan111-P107-L1-ASK-ANYWAY-LOOK-01-1Ba.json`). [Dated notes](#ask-anyway-sits-inside-the-warnings-own-bubble-1). **Owed:** the maintainer's eye on the picture; row **P107-L1-ASK-ANYWAY-LOOK-01** in [the plan 107 test list](../testing-plan-107.md). Left from Copy on a warning now goes back to "Ask anyway" (lane FA, `2f5797f3c`, see Verify). [Long notes](#ask-anyway-sits-inside-the-warnings-own-bubble).

### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel

Entry: **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel**

**Deck 2026-12-16 (block V2, build `ca27b38b6218`): could not run** (moondream came down in 17 seconds, too short to walk Search or reopen; a model of 3 GB or more is needed; `workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-v2.json`).

### The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring

Entry: **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring**

**Deck 2026-12-01 (plan 109 block C): row P107-TWO-JOBS-CHIP-01 PASS** (the chip reads "2 jobs"; the ring went to the bar's Cancel right after the chip left, never null; `workshop:test-evidence/plan109-P107-TWO-JOBS-CHIP-01.json`); the Cancel's half-second wait is tests only.

### "Ask anyway" shows no sign it was pressed until the question starts

Entry: **"Ask anyway" shows no sign it was pressed until the question starts**

**Deck's own screen 2026-12-01 (plan 109 block B2): UNCLEAR:** one ask was made and a second A did nothing (PASS), but "Asking…" was not caught (the ring left the page at the press; `workshop:test-evidence/plan109-P107-A1-ASKING-01.json`). **Deck's own screen 2026-12-15 (plan 111 block 1Ba): "Asking…" PASS** (24.5 ms after a real press, one ask made); its place against the button UNCLEAR (the box was gone by the first read; `workshop:test-evidence/plan111-P107-A1-ASKING-01-1Ba.json`).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first

Entry: **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first**

**Deck 2026-12-15:** the list itself passes; the seven-press line could not hold, because a chat that has summed itself up has a "What the AI remembers" card that takes 6 presses first, and whether that stop is wanted is the maintainer's call ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3); `workshop:test-evidence/plan111-P111-SD-SESSION-LIST-01.json`).

### On the About tab, the "Follow system" dropdown is drawn white among dark controls

Entry: **On the About tab, the "Follow system" dropdown is drawn white among dark controls**

**Deck 2026-12-15:** ring on, the dropdown is dark with the line whole (pass); with the list open the button could not be read, and after B the ring went to the tab strip, not back to the dropdown (both unclear); on the outside screen with the new Steam, 2026-12-19, the open list is dark with light words, readable, and after B the ring again lands on the tab strip (the same as 2026-12-15, so not new; `workshop:test-evidence/plan111-O-NEW-STEAM-MENUS-O2.json`); your eye is the last word on the look ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

### The PC address box has no name a screen reader can read

Entry: **The PC address box has no name a screen reader can read**

**Deck 2026-12-15 (block S2):** on the Ollama tab the ring is on the box and its name reads exactly "PC address" (`workshop:test-evidence/plan111-P111-PC-ADDRESS-LABEL-s2.json`).

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)

Entry: **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)**

**Deck 2026-12-16 (plan 111 blocks Wb2 and Wc2, build `4e0f28664942`):** the popup read "about 6.9 GB in all", then 6.6 GB with the note-search model unticked, grey OK started nothing, and the press counts were 12 to OK and 13 to the card (`workshop:test-evidence/plan111-P111-W25-FIRST-RUN-STEPS.json`).

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box

Entry: **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box**

**Deck 2026-12-15 (plan 111 block 1Aa): round 1 PASS** (no loop, 12 of 12 landings visible, never on Retry; `workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-1Aa.json`). **Blocks S1 and S3, later the same day:** rounds 2, 4, 5 and 6 PASS (no loop, never on Retry, every landing visible). **Round 3 is UNCLEAR in the file:** one landing, "Answer part 1", was 94 percent visible, clipped by a box, and the S3 run did not repeat it (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-S1.json`, `workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-s3.json`). **Deck 2026-12-16 (block V1, build `ca27b38b6218`): round 3 once more, no loop, UNCLEAR:** Down reached the question box in 7 presses, never on Retry, and the "Stopped - partial answer kept." line sat above the answer. "Answer part 1" is 375 points, taller than the pane, so it showed 67 and 79 percent on two landings and took two presses; a clean reading cannot be had for a part taller than the pane, and the file leaves it to the owner (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-v1.json`).

### The AI models box: four looks picked on board 11, for the Deck's own screen

Entry: **The AI models box: four looks picked on board 11, for the Deck's own screen**

**Passed on the Deck 2026-12-15** (`workshop:test-evidence/plan111-P111-BX-B-FOLDS.json` and the files beside it): tab 2, B folds the words first and a second B closes the box (**P111-BX-B-FOLDS**); tab 3, at Large text five whole rows (**P111-BX-LARGE-LINES**); tab 4, the PC line at Normal and Large (**P111-BX-PC-LINE**, read as card A; the maintainer can say otherwise); and the full star follows the model the next question will use (**P111-BX-STAR-AFTER-REMOVE**). **Deck 2026-12-16 (block Wb2, build `4e0f28664942`), tab 1 passed** (**P111-BX-STARTER-OUT**): with no AI model on the Deck the words "No AI model is installed yet. This downloads one that can chat, read screenshots and plan." and the button "Install the starter set" showed once, the second Down from the opening landed on the button, and five whole model rows lay below it (`workshop:test-evidence/plan111-P111-BX-STARTER-OUT.json`; B was not pressed, so closing the box was not read).

### In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel

Entry: **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel**

**Deck 2026-12-16 (block Z):** one A on Delete after more than a second's rest deleted the own test chat (`workshop:test-evidence/plan111-P111-CONFIRM-GAP-z.json`).

### "Ask anyway" sits inside the warning's own bubble

Entry: **"Ask anyway" sits inside the warning's own bubble**

**Deck's own screen 2026-12-01 (plan 109 block B2): UNCLEAR:** the place inside the bubble, the ring routes, B and three Lefts, and the reloaded warning PASS; the two other character colours COULD NOT RUN (the Character row is hidden while "AI voice & personality" is off; `workshop:test-evidence/plan109-P107-L1-ASK-ANYWAY-LOOK-01.json`). **Deck's own screen 2026-12-15 (plan 111 block 1Ba): the place PASS** (button 255.6 to 287.6 inside the bubble 150.6 to 295.6, the same after leaving the chat) **and the reloaded look PASS** (`workshop:test-evidence/plan111-P107-L1-ASK-ANYWAY-LOOK-01-1Ba.json`); the two other character colours cannot run as written (the Character row opens a catalogue of characters, not three colours).

### After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do

Entry: **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do**

**Deck 2026-12-16 (plan 111 block V3, build `ca27b38b6218`): the same-frame half is UNCLEAR, the download half PASSES.** A recorder on the page saw one frame with "Removing", "Download knowledge base" and "Not installed" and no Update or Remove, and the "Removing" line went 34 ms later, so the line did not leave first. When Update and Remove left cannot be seen, because Quick Access is not drawn while the box is up. The download gave 2026.11.10, 38 games, the same fingerprint as before, settings unchanged (`workshop:test-evidence/plan111-P107-D2-LIBRARY-REMOVE-01-v3.json`).

### An unused X-sign style is left in jobLook.ts

Entry: **An unused X-sign style is left in `jobLook.ts`**

**Deck 2026-12-15 (plan 111 block 2a, `workshop:test-evidence/plan111-P109-X1-DEAD-STYLE-01.json`):** the numbers pass (card 110 high, bar 56, the word Cancel on both).

### A kept half answer could end with a stray mark, such as a lone bold mark

Entry: **A kept half answer could end with a stray mark, such as a lone bold mark**

**Deck 2026-12-16 (block V1, build `ca27b38b6218`): the result is clean but UNCLEAR as proof.** After one real Stop in the middle of a bold item, the kept text on screen and in the saved chat ended "* [Charm Name 7", with no lone mark and no word lost. The raw text before the cut is not logged, so the cut inside a mark is inferred from the line above, not seen (`workshop:test-evidence/plan111-P111-PARTIAL-STRAY-MARK-v1.json`).

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all

Entry: **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all**

**Deck 2026-12-15 (plan 111 block 1Ab): row CANCEL1118-PULL-EARLY could not run, a third night** (the plugin restarts a frozen Ollama after about 17 seconds, so the waiting steps cannot be stretched; `workshop:test-evidence/plan111-CANCEL1118-PULL-EARLY-1Ab.json`). It is on the yes-or-no list in [testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no).

### After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box (plan 112, third pass)

Entry: **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box**

Down from a stopped answer now goes on to the chips and the question box, never back up to Retry; the three small gaps that followed (Up from the chips, Down from Copy, Left from Copy on a warning) were fixed and passed on the Deck 2026-12-02 (plan 109 lane FA, row P109-FA-STOPPED-GAPS-01, `workshop:test-evidence/plan109-P109-FA-STOPPED-GAPS-01.json`). Row **P107-FL-STOPPED-DOWN-01** in [the plan 107 test list](../testing-plan-107.md): passed on the Deck 2026-11-20 by the session's reading, with the driver's "unclear" note kept. [Long notes](#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box).

[Dated notes](#after-you-stop-an-answer-leave-that-chat-and-come-back-down-from-the-answer-loops-and-never-reaches-the-question-box-1). **Deck 2026-12-16 (block V1, build `ca27b38b6218`): round 3 once more, no loop, UNCLEAR:** Down reached the question box in 7 presses, never on Retry, and the "Stopped - partial answer kept." line sat above the answer. "Answer part 1" is 375 points, taller than the pane, so it showed 67 and 79 percent on two landings and took two presses; a clean reading cannot be had for a part taller than the pane, and the file leaves it to the owner (`workshop:test-evidence/plan111-P107-FL-STOPPED-DOWN-01-v1.json`). **Still owed:** a clean round 3 reading. The session's list counts six passes, the files count five passes and one unclear. On the checks page for your yes or no (2026-12-16). **Deck 2026-12-01 (plan 109 block A2): UNCLEAR overall** (five of six rounds passed; [long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).

### Some back-end tests failed once for reasons that are not bugs in the plugin (plan 112, third pass)

Entry: **Some back-end tests failed once for reasons that are not bugs in the plugin**

**2026-12-22:** (1) is fixed (`d30d46f83`) and so is (4) (`6bbdfc8da`). Still open: (2), (3), (5) and (6).

(1) In `FreshScreenshotChip.ownCapture.test.tsx` ("a press between two tries stops the move") the test really waits 120 ms (line 200) and failed once on a busy PC: use the test's own clock. (2) A settings-file test (the retired Steam key in `test_settings_service`, and `test_delete_model_cleans_routing_orders`, which runs through `tests/plugin_settings_file_harness.py`) failed once on Windows with "Access is denied" while `settings.json.tmp` was renamed under load (`settings_service.py`, lines 551 to 556 and 599 to 604). (3) `test_ollama_ask_service.py` and `test_ollama_memory_guard.py`, run as a pair, give two errors about a missing Decky setting; each passes alone and the whole set passes. (4) `MainTabChatTranscript.coveredEndingChoice.test.tsx` fails in some shuffled orders. (5) `test_ollama_deaf_steps_cancel.py`, "a stop during the systemd wake up ends the run as cancelled": wants the run to end within 2.5 seconds of real time (line 125) and took 3.0 on a busy PC, with two full checks running side by side (2026-12-20 05:36). Fix: a stand-in clock, or compare with the wait it must cut short. (6) `test_voice_engine_hardening.py`, "a real folder this user owns is put back as before": `old_engine()` runs twice in the one test (once for `before`, once inside `crash_with_the_old_engine_aside`), and each run writes the time to the second into the engine's record. When the clock ticks over in between, the two differ (05:42:56 against 05:42:57). Fix: take `before` from the one engine that is really set aside, or hold the clock still.

### On the About tab, the "Follow system" dropdown is drawn white among dark controls (plan 112, third pass)

Entry: **On the About tab, the "Follow system" dropdown is drawn white among dark controls**

Measured on the Deck 2026-12-14: the white fill is Steam's own look for a button with the ring on it, not bonsAI's code (`workshop:test-evidence/plan111-P111-M9-ABOUT-DROPDOWN-PAINT.json`). Your pick (board 10, tab 6, A): dark like the controls around it, with the ring drawn outside the edge like the link buttons'. It overrides Steam's colour on Steam's own control, so a Steam update can undo it. **Owed:** two Deck pictures, ring on and off, row **P111-LK-DROPDOWN-01**, and the look check **QA-LOOK-01** in [testing-manual.md](../testing-manual.md). **Deck 2026-12-15:** ring on, the dropdown is dark with the line whole (pass); with the list open the button could not be read, and after B the ring went to the tab strip, not back to the dropdown (both unclear); on the outside screen with the new Steam, 2026-12-19, the open list is dark with light words, readable, and after B the ring again lands on the tab strip (the same as 2026-12-15, so not new; `workshop:test-evidence/plan111-O-NEW-STEAM-MENUS-O2.json`); your eye is the last word on the look ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). [Dated notes](#on-the-about-tab-the-follow-system-dropdown-is-drawn-white-among-dark-controls).

### On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first (plan 112, third pass)

Entry: **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first**

The Session box now lists the newest five questions and a line "Show all 25"; A on it shows every question with the ring on the first one that was hidden. The note between "Hide details" and the chips stays a stop (D148, board 10, tab 1: Today; nothing built for it). Before: about 29 Downs for a 25-row list (`workshop:test-evidence/plan110-P110B-PICK-01-b5.json`). **Deck 2026-12-15:** the list itself passes; the seven-press line could not hold, because a chat that has summed itself up has a "What the AI remembers" card that takes 6 presses first, and whether that stop is wanted is the maintainer's call ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3); `workshop:test-evidence/plan111-P111-SD-SESSION-LIST-01.json`). Owes row **P111-SD-SESSION-LIST-01** (the Deck): fewer than 29 presses from the Session chip to the question box. Earlier notes: [Long notes](../roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k1). [Dated notes](#on-show-details-a-leaves-the-ring-on-the-hide-details-line-and-the-first-chip-is-two-downs-away-with-a-long-session-list-the-ring-walks-all-of-it-first). On the checks page for your yes or no (2026-12-16).

### Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch (plan 112, third pass)

Entry: **Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch**

`tierBackground` (`contextChipsFromSnapshot.ts`, line 122) is called only by its own test. The focus name `session-context-strip` is taken in `liveTurnFocusGraph.ts` (line 553) but nothing registers it, so that Steam hand-over never runs. `onApplyTier2MultimodalPolicy` is handed to the where-the-AI-runs section, which never reads it. `onMoveDownFromRemove` (`KnowledgeBaseSection.tsx`, line 209) says itself it is unused. Unused imports in `main.py` (`base64`, `Tuple` and six more) and `game_ai_request.py`. The `DECKY_SANDBOX_ROOT` branch in `power/tdp_service.py` (line 32) is used only by `tests/test_tdp_service.py`. The style rule `.bonsai-save-chat-desktop-row` (`src/styles/sections/section-6.ts`, line 493) is drawn by nothing any more; two tests check that it is absent (`MainTabChatTranscript.turnHeaders.test.tsx`). `DeckFocusSlider.tsx` keeps the props `thumbFocusedExternal` and `thumbEditingExternal` (lines 258 and 259) and header words about a focus "bridge" above the slider; no caller passes the props (searched 2026-12-20), so check the header against how the sliders are wired now. Fix: remove each, then run all gates.

### While an answer is being written, the page jitters and flickers as it scrolls (plan 112, third pass)

Entry: **While an answer is being written, the page jitters and flickers as it scrolls**

The page now follows a writing answer line by line instead of in hops every 0.4 seconds, and no longer pulls back when the answer gets shorter for a moment. On the Deck 2026-12-11 (build `928f0c438`), over 150 samples in 15 seconds the page never stepped back, and the longest pause between steps was about 0.43 seconds (row **P110-JITTER-AFTER**, `workshop:test-evidence/plan110-P110-JITTER-AFTER.json`). **Block 5 (no game):** 0 step-backs in 31 steps ([long notes](../roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). **Still owed: your eyes on the film.** It also shows two jumps outside the writing: the page goes back 615 px when you press Enter, and settles 360 px up when the answer ends. Related: the finish-of-answer flicker fixed in plan 93 ([closed entry](roadmap-bugs-fixed.md#when-an-answer-finishes-streaming-the-screen-flickers-and-then-jumps-to-the-end-closed-2026-10-14)).

### Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all (plan 112, third pass)

Entry: **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all**

Now a watcher ends a download whether or not it prints, and waking Ollama and the keys warm-up hear a Cancel; two slow steps are left uninterrupted on purpose. A Cancel part way and an early Cancel both passed on the Deck. **Deck 2026-12-15 (plan 111 block 1Ab): row CANCEL1118-PULL-EARLY could not run, a third night** (the plugin restarts a frozen Ollama after about 17 seconds, so the waiting steps cannot be stretched; `workshop:test-evidence/plan111-CANCEL1118-PULL-EARLY-1Ab.json`). It is on the yes-or-no list in [testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). [Dated notes](#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all-1). [Long notes](#cancel-on-a-model-download-was-only-heard-when-ollama-printed-a-line-and-three-short-setup-steps-did-not-hear-it-at-all).

### In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel (plan 112, third pass)

Entry: **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel**

Nothing was cleared or deleted in any run: three fast As 80 and 100 ms apart, and A held for 2 seconds, on "Clear cache..." and on "Delete chat" of an own empty chat (`workshop:test-evidence/plan111-P111-CONFIRM-GAP-s4.json`). **The file says FAIL** against the step list's line "the box stays open": the second fast A lands on Cancel, which reacts at once by the maintainer's rule, so the line was wrong. [Dated notes](#in-every-are-you-sure-box-the-ring-starts-for-a-moment-on-the-button-that-wipes-before-it-moves-to-cancel). **Still owed:** no press was shown landing inside the half second, and the rig cannot make one. It is on the maintainer's yes-or-no list ([testing-plan-111.md](../testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no)). Row **P111-CONFIRM-GAP**. [Earlier detail](roadmap-bugs-fixed.md#sweep-k6-closes)

### The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine) (plan 112, third pass)

Entry: **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)**

The popup now gives the real totals. The whole first-time setup passed on the Deck 2026-11-20; row **P105-FIRST-RUN-STEPS-01** passed again on 2026-12-02 (plan 109 block W2) and keeps only the second language owed. [Dated notes](#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine-1). **Still owed:** the second language. It has not been made: reading the code shows no translated words for this popup, and the Deck's language was never switched (`workshop:test-evidence/plan111-P111-W25-SECOND-LANGUAGE.json`). On the checks page for your yes or no (2026-12-16). [Long notes](#the-first-popup-says-the-download-is-about-46-gb-the-real-total-is-about-61-gb-about-69-gb-with-the-speech-models-and-the-voice-engine).

### On Search, Permissions and About, the D-pad could not reach the download bar's Cancel (plan 112, third pass)

Entry: **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel**

Down from the last control lands on a whole Cancel and Up returns: on Permissions, on Search in one shape, and on About from the last link and from the QR code (`workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-second-half-2b.json`). A close and reopen with the job running kept the card and a drawn ring (block P11b). [Dated notes](#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel-1). **Still owed:** Search with no match and with a note open, and a reopening with the ring on Cancel (it did not go back to Cancel by itself). Unproven, for the maintainer: Permissions under parental controls. Row **P107-X2-CANCEL-ROUTES-01** in [testing-plan-107.md](../testing-plan-107.md). [Earlier detail](roadmap-bugs-fixed.md#sweep-k5-closes)

### Possible faults the new D-pad tests point at, none seen (plan 113)

Entry: **Possible faults the new D-pad tests point at, none seen**

Noted 2026-12-22 by plan 113's test helpers. None has been seen, and none is fixed.

- (a) After yes on "Update Ollama?" the rebuilt tab may show Update for up to about 1.5 seconds, and an A then would open the box again.
- (b) A Search row that moves up the list could give a dead press if Steam fills a navigation node only once.
- (c) A screenshot finishing while the paperclip's menu is open may pull the highlight to the first row.
- (d) An answer replaced while the panel has lost focus could put the highlight on Retry instead of the question's text.

### On Hades, story detail shows as plain text while an answer is being written (moved by plan 114, sweep 6)

The reply streamed as plain text with no cover at any point. It was only in the hand-testing pages: row
**HADES-UNNAMED-STREAM-01** in [testing-manual.md](../testing-manual.md);
`workshop:test-evidence/plan61-HADES-UNNAMED-STREAM-01-retry2.json`.

**Measured again 2026-12-23:** the file says UNCLEAR, the auditor reads 2 of 2 as good; nothing to fix then. Three more
questions were owed before it could close (`workshop:test-evidence/plan114-B1-HADES.json`).
