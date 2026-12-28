> **Archived** — see [archive README](../../../bonsAI-workshop/archive/README.md). Active summary: [roadmap.md](../roadmap.md) · [Verify](../roadmap.md#verify) · [fixed bugs](roadmap-bugs-fixed.md)

# bonsAI roadmap — completed features (full detail)

> Links in this file into the roadmap may be stale: the roadmap was split and trimmed on 2026-10-03 (plan 80). Current files: [roadmap.md](../roadmap.md), [roadmap-kb.md](../roadmap-kb.md), [roadmap-shelved.md](../roadmap-shelved.md).

## Completed

Headings group related work. Star counts match the historical list.

### The answer's first lines in the reply-ready toast (closed 2026-09-28)

- ★★ `[reply]` **The answer's first lines in the reply-ready toast** — **VERIFY, landed 2026-09-28 as `abfdd45e` (plan 75).**
  The popup shows the answer's first words across its two lines for eight seconds, hidden blocks never appear, and with nothing
  safe left it shows *Reply ready* as before. Deck: three hard answers (ordinary, all capitals, wide letters) fit both lines with
  room to spare, `workshop:test-evidence/t75-feature-F2-HARD-LINES.json`. **Owed:** a real answer finishing with the menu closed over a
  running game (**T75-FEATURE-F1-REAL-POPUP**; `t75-feature-F1-REAL-POPUP.json`: could not run). [Plan](planning/38-toast-answer-lines.md).

**Closed 2026-09-28 (plan 76), passed on the Deck (row T75-FEATURE-F1-REAL-POPUP, build `c71f1d8b`).** Over Deep Rock Galactic: Survivor, with the menu closed before the answer finished (49.5 s), the popup showed "Kite between waves and focus on hitting" and "the weak-point armor plates as they…" across two lines, matching the answer's start, with no comma before the "…". Evidence `workshop:test-evidence/plan76-T75-FEATURE-F1-REAL-POPUP.json`. The popup stayed up 10.08 s rather than about 8; that is filed as a small roadmap bug.

### A latency budget for a game question (closed 2026-09-28)

- ★★ `[KB]` **A latency budget for a game question** — **OPEN, added 2026-09-05.** The slowdown above was only caught because
  one QA row happened to record a band. Write down the budget (embed time plus first token with a game running) so the next
  regression fails a check instead of relying on luck. Planned as wave three ([48](../../../bonsAI-workshop/archive/48-kb-wave-three-session.md)).

**Closed 2026-09-28 (release clean-up).** The budget is written in [knowledge-base.md](../knowledge-base.md)
("Time budget for a game question"); its check was fixed in `7be015a5` and passed three times on the Deck
2026-09-15: 547, 23 and 28 ms against 1000. Evidence: [wave three's report](../../../bonsAI-workshop/archive/48-kb-wave-three-session.md), row W3-R6.

### Eval tooling: the weight sweep, per-question results for what ships, a second right answer (closed 2026-09-28)

- ★★ `[KB]` **Eval tooling: the weight sweep, per-question results for what ships, a second right answer** — **OPEN,
  agreed 2026-09-01, sweep go-ahead 2026-09-05.** Nothing a user sees. The sweep runs on the tuning questions and decides
  the blend-weights bug above; the rest stops every card batch reading as a regression when two cards are both fair
  answers. No row uses the second-answer option yet. One to two days. (D51, D68)

**Closed 2026-09-28 (release clean-up).** Built 2026-09-06 (`33de65d2`, `097aa726`, `c9c37789`); the sweep was run
for D82. Test tooling only, so no Deck check applies.

### A measured context-window experiment (closed 2026-09-28)

- ★★ `[KB]` **A measured context-window experiment** — **OPEN, research, added 2026-09-05, re-measured 2026-09-06.** The
  Deck's model runs with a 4,096-token window and a Strategy question with cards already goes over it (now trimmed
  instead of dropped, see Done). Try 8,192 as a Developer experiment with a game running, recording memory and time to
  first token, before it becomes a setting. Agreed as "later, its own call". (D46)

**Closed 2026-09-28 (release clean-up): replaced, not run.** The plugin now asks for 16,384 tokens, twice the
planned 8,192, proven on the Deck 2026-09-21 (`e6223c1a`). Written up further down this file, under "The window is assumed, not asked for."

### Five checks from the August retrieval rework were never run on the Deck (closed 2026-09-28)

- ★ `[KB]` **Five checks from the August retrieval rework were never run on the Deck** — **VERIFY, or
  retire.** Four of the five now have real answers: the corpus-format check is retired (D116 #7, its own
  unit tests cover it); the follow-up check passed in full on the Deck 2026-09-23. The relevance floor's
  on-topic half passed; its off-topic half still waits on the maintainer to retire or reword it against an
  earlier accepted decision. [Detail](../roadmap-details.md#five-checks-from-the-august-retrieval-rework-were-never-run-on-the-deck).

**Closed 2026-09-28 (release clean-up).** Per D113 #10, the relevance-floor row was reworded to match the
behaviour accepted 2026-08-27; its on-topic half passed 2026-09-15 and 2026-09-19
(`workshop:test-evidence/plan61-KB-FLOOR-01-ontopic-retry3.json`). All five settled: rows **W2-R8**, **KB-FLOOR-01**.

### Save chat becomes an icon in the chat tab, and the "+" gets a clearer icon (closed 2026-09-27)

- ★★ `[chat]` **Save chat becomes an icon in the chat tab, and the "+" gets a clearer icon** — **OPEN,
  from the maintainer 2026-09-26.** "Save chat to Desktop" moves from its own row under the answer to a
  save icon in the chat tab; the "+" (new chat) gets a clearer, more obvious icon. Draw the options at
  true size first, which also settles exactly where the icon sits. Plan 72, lane 5, for 0.6.0.

**Closed 2026-09-27 (plan 72, `dfd133c9`, `4b32343b`).** Save is now an icon in the chat tab, the old row under
  the answer is gone, and the "+" has a clearer icon. The older-chat icon is re-checked in the next Deck block.
  Evidence `workshop:test-evidence/plan72-F-ROW.json`, `workshop:test-evidence/plan72-F-NOSAVEROW.json`.
  **2026-09-27:** the save icon on older chats passed too (`4b32343b`), `workshop:test-evidence/plan72-F3-OLDSAVE.json`.

### Say where a download goes before it starts, and a download permission to gate it (closed 2026-09-27)

- ★★★ `[perms]` **Say where a download goes before it starts, and a download permission to gate it** —
  **VERIFY, built 2026-09-27 (plan 72, `e4715d5a`, `ed022b89`, `eb4f4d16`).** Install/update Ollama, model downloads,
  voice models and the knowledge library each show a clear notice first ("bonsAI will connect to
  https://… to download …"), at least the first time per site. A new permission, off by default, gates
  every download and the automatic model-list refresh. Downloads only (the maintainer, 2026-09-26); live
  web search stays the separate Web permission entry, after 0.6.0. Plan 72, lane 1.
  The new "Internet downloads" switch is there and off by default, `workshop:test-evidence/plan72-F-DL.json`; the update button lacked the notice, since fixed. Deck check owed: row **F3-DL**.

**Closed 2026-09-27 (plan 72, `e4715d5a`, `ed022b89`, `eb4f4d16`).** Every Ollama setup button, the update button
  included, now shows the notice first. Evidence `workshop:test-evidence/plan72-F3-DL.json`.

### The chat sums itself up instead of being cleared (closed 2026-09-26)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-26 during the twelfth bookkeeping pass — copied line for line from roadmap-details.md, nothing reworded, with the closing note added at the end._

Asked for by the maintainer 2026-09-20. Two parts, and the second needs the first: **a chat keeps a short summary of what
it has covered instead of losing that memory outright**, and **the plugin rewrites that summary on its own once the chat
passes some size**, rather than waiting to be told.

What happens today, so nobody re-measures it:

- A chat slot saves the newest **200 turns** and drops anything older (`MAX_TURNS_PER_SLOT`). When a ninth chat is
  started, the oldest chat is deleted whole.
- Almost none of that reaches the model. A new question carries **the subject of a very recent Strategy or Expert
  question**, and nothing else; tapping a refinement chip pastes **the previous question and answer** ahead of the new
  message. There is no chat-wide memory at all.
- **Clear**, at the end of the Session tab, forgets that carried subject and the checklist position for the running
  game. It is the only control over this memory a person has, and all it can do is throw it away.

So the honest framing of this entry: the plugin has no session memory to compact yet. The first half of the work is
giving a chat a memory worth keeping; the second is keeping it small on its own.

**The first half landed 2026-09-21.** A question now carries what the chat has already covered, and how much of it is
carried is the plugin's decision rather than whatever happens to be on disk. Measured on the Deck with the same model and
the same chat, one difference between the two runs: asked *"and what about the boots?"*, a question naming no game at
all, it replied **"Please tell me which game you are referring to"** without the memory and **"You should keep the Iron
Boots off during the fight in Ocarina of Time so you can move freely and effectively use your Longshot to yank the
nucleus out of the water"** with it.

Three things that only showed up by running it rather than reading it, all now fixed and each with a test:

- **Carrying the conversation was not enough on its own.** With the turns plainly listed under a heading, the model still
  asked which game — it could see the chat and did not know it was allowed to use it. The heading is an instruction now.
- **The question being asked was already in the chat**, written when the Ask is accepted rather than after the answer, so
  it came back as "You asked: …" immediately before the very same question. Any trailing question is dropped.
- **A short chat asked for less room than its own heading needed** and came back empty with the room sitting unused.

What the block costs is bounded by two things, not one: the room, and **how long a person waits**. Reading the question
is the slow part, so the memory is held to what is worth waiting for rather than to what fits. And it sits at the **end**
of what the AI is told, behind the rules and the cards, because the server skips re-reading the front of a question that
has not changed and this block changes every turn.

Still to build (its own later plan): the spoiler-chance rating.

**Built 2026-09-25:** [plan 68](planning/68-chat-sums-itself-up.md), from twenty calls recorded as D118 in
the decisions file. A chat that has outgrown its room now gets a short summary of the older part right
before the next answer, written by the same AI, thinking off, about 200 words. The AI then carries that
summary plus the newest turns word for word. A note under the answer says a summary happened; on the newest
answer it opens Show details on the Session tab. *Sum up this chat* at the top of the Session tab does the
same by hand, in place of Clear, with a card showing what the AI kept; Clear and its confirm box are gone.
Each chat keeps its own summary and its own remembered subject now, in its own file, rather than the whole
plugin sharing one subject. Stop during a summary stops everything and saves nothing; a failure or time-out
answers the way it did before, with one warning line, and the next question tries again. Hidden spoiler
text is stripped before the AI ever reads the chat, checked by a unit test. The spoiler-chance rating is
left for a later plan of its own.

**Deck pass 2026-09-25:** SUMUP-01, 03, 04a, 05, 06 and 08 pass, and the rerun of **CHAT-MEMORY-01** also
passes in full (moved to Done). Still owed: SUMUP-02's re-run (the button used to stay live after a
summary; fixed the same night, `f008470c`), SUMUP-07's wording with a game running, SUMUP-09 and 10 (not
runnable on the Deck as it stands), the focus-graph walk and the free-play sweep (see
[testing.md](../testing.md)). Two bugs the pass found, both filed separately: the summary card sits behind
the dock until Down is pressed, and the summary's own wording sometimes reads oddly. Also found: a stopped
question used to make the chat re-sum itself far too often (fixed, `f008470c`), and a saved answer with a
hidden block's markers written twice could leak that hidden text into memory (fixed, `6843f8e1`, cause
still unknown).

**Second Deck pass 2026-09-26:** SUMUP-02's re-run, SUMUP-11, the free-play sweep and the focus-graph walk
all pass. The focus-graph walk found one D-pad slip, fixed the same night (`23ec6949`): the last turn row's
Down used to jump over its own chips to "Save chat to Desktop" outside the tab.

**Third Deck pass 2026-09-26 — all remaining Deck checks now done.** The `23ec6949` fix passed as its own
row, **SUMUP-13**: on a 14-turn chat, Down from the last Session row landed on the chip row, fully visible.
**SUMUP-10 passed:** the waiting line counted up, then the answer arrived with the note under it, and the
card's "too long to read in one go" footer showed correctly — tested by making a chat three times longer by
hand and restoring it afterwards, since no real chat on the Deck was long enough. **SUMUP-07 now passes on
both halves:** with no game running, a vague follow-up question asked which game instead of guessing, with
no summary line and a greyed Session button. Every row plan 68 needed is now closed, passed or unit-only by
design (see [archive/testing-closed-2026.md](testing-closed-2026.md)). Still open, each as its own roadmap entry: the
summary card sitting behind the dock, the summary's own wording, the doubled-marker cause, a few small
D-pad slips, the "N earlier" flood, and a fresher card title.

**Every call is in, 2026-09-20.** In the maintainer's own order:

1. **The summary goes into the next question**, so the model answers with the chat behind it — not just a panel a person
   reads. The useful shape, and the expensive one: it spends part of every reply's budget.
2. **It is written right before the next question**, not while the person is idle, and the extra wait is measured rather
   than guessed.
3. **Compact replaces Clear.** The Session tab loses Clear entirely. The person ends up with three deliberate choices
   in place of one blunt one: compact this chat, start a new chat (which begins with nothing carried over), or delete a
   chat. Compacting helps a conversation; sometimes a fresh chat is the better move, and that is the person's call.
   The job here is to offer the choice plainly instead of losing a conversation's memory with nobody choosing it.
4. **The chat's spoiler standing carries forward with the summary** — see *Spoilers* below, which is the largest piece of
   new thinking in this entry.
5. **The summary shows inside the Session tab, under the Compact button.** Exact shape settled when it is built.

**Measured on the Deck 2026-09-20.** Four of the five are answered. Every number below came off
the Deck itself, with its own model and its own AI server — which has moved on to Ollama 0.34.1
since this was last looked at. The target was, and stays, a good experience on the weakest machine
bonsAI will ever run on. A PC on the home network and the Steam Frame both hold more; note what
they hold when it is cheap to do so, but nothing is designed around them, and no choice here is
allowed to make the Deck worse.

- **How much the Deck's model really holds: far more than anyone thought, and more room is free
  in speed.** The model can hold 131,072 tokens. The 4,096 the plugin has been working to is the
  AI server's own default setting, not a limit of the model or of the machine. More room costs
  memory and nothing else: with a game running, answers came out at 21.7 tokens a second at
  4,096, at 8,192, at 16,384 and at 32,768 alike. Doubling the room costs 0.3 GB, quadrupling it
  0.6 GB. Under a heavy game the Deck had only 206 MB spare before the model loaded at all, and
  it still loaded at every size — but that is the edge, and it is why more room is a decision to
  take on purpose rather than a default to change quietly. **Still to decide.**

- **What more room costs a running game: nothing.** Measured two ways on 2026-09-20, because the
  maintainer asked for the worst case rather than a guess. Against a fixed graphics load, the model
  parked at 4,096 and at 16,384 scored 17,897 and 17,859 — the same number twice. So the size of the
  room is free in frames, and only costs memory. **What is not free is answering at all.** God of War
  ran **31** frames a second on its own, **20** while an answer was being written, and **31** again
  once it finished: about a third of the frame rate, gone for exactly as long as the answer takes, and
  fully returned afterwards. It runs both ways — the answer itself slowed from about 33 words-worth of
  text a second on an idle Deck to 12.5 with the game running. None of this is new, and none of it is
  caused by this feature; it is what asking costs today. It has its own roadmap entry now.
  Two honest limits on the frame numbers: they were read off the game's own on-screen counter at its
  menu rather than in play, and taking a screenshot itself loads the Deck — four in a row dragged the
  reading down on their own, so every number quoted here came from a single isolated capture.

- **What happens when a chat gets enormous: worse than losing the start. It falls off a cliff.**
  Going over does not trim to the edge. Sending 4,220 tokens into a 4,096-token space delivered
  2,051 of them. Sending 19,620 into the same space also delivered 2,051. One token too many
  costs about **half of everything sent**, every time, however far over it goes — and the half
  that goes is the beginning: who the AI is, the rules it must follow, and the game's cards.
  Proved by hiding a pass phrase at the very start of a long question. At 4,096 the model could
  not repeat it and answered with nonsense. At 16,384 it gave the phrase back word for word.

- **Where the tokens go today: two of the three Ask modes already do not fit**, with no chat
  memory in the question at all. One real question in each mode, the game's cards attached,
  thinking on medium:

  | Ask mode | who the AI is, and the rules | the game's cards | the question | thinking | the answer | total | against 4,096 |
  |---|---|---|---|---|---|---|---|
  | Speed | 566 | 475 | 9 | 512 | 800 | 2,362 | 1,734 spare |
  | Strategy | 1,098 | 1,410 | 9 | 512 | 1,600 | 4,629 | **533 over** |
  | Expert | 566 | 2,337 | 9 | 512 | 1,200 | 4,624 | **528 over** |

  So this feature cannot simply add a summary to the question. On two modes out of three there was
  nothing left to add it to. **That is the part now fixed (2026-09-21):** with the room raised to
  16,384, the worst of those three comes to 4,629 of 16,384, so there is space for a summary rather
  than a fight over what to drop. The table above is what the Deck's default gave; it is what a
  machine that cannot be raised would still give, which is why the budget work still matters.

- **How many tokens went in and how many came out: kept now, and the old guess was a fifth too
  big.** Counting characters and dividing by 3.5 made the plugin's own questions look 20% to 25%
  bigger than they are; the real figure measured 4.32 characters per token. That over-count was
  not harmless — the plugin pays for it by shortening the answer. On a Strategy question with
  cards and thinking on, the answer's allowance was 600 tokens and should have been 851. The real
  counts the AI server returns are now kept and learned from, so the guess corrects itself after
  the first reply of a session. Landed 2026-09-20.

**Still owed: what the summary costs.** How long writing it takes on its own, how much longer the
whole answer takes from press to first word, and how much of the answer's allowance the summary
eats. That one needs a summary to exist before it can be timed. What is already known is the
price of carrying anything at all: **reading the question is the slow part, at roughly 1.7 to 2
seconds for every 1,000 tokens.** A 500-token summary therefore costs about a second on every
question that carries it — before the cost of writing it.

**How often the summary is rewritten is what decides the cost (corrected 2026-09-20).** An earlier
version of this note said that writing the summary right before the next question costs about 14
seconds on every question. That was wrong, and the maintainer caught it: compacting happens when the
chat outgrows the space, not every turn — the way Claude Code's own auto-compact works. The cost
lands on the turn that compacts, and the turns in between are nearly free. Call 2 stands as written.

The numbers behind it, measured on the Deck. The AI server skips work it has already done on the
front of a question, as long as that part has not changed. With a long piece of session text at the
front and only the question itself changing: 15.3 seconds to the first word, then 1.1, then 0.8.
Change one word of that front text and the saving vanishes — 15.3, 15.3, 15.3.

Three things follow, and they are design rules rather than open questions:

- **Rewrite the summary only at the threshold, never every turn.** A rewrite costs a full re-read of
  everything in front of it — about 15 seconds on a chat this size — plus the cost of writing the
  summary. Between rewrites, questions cost about a second.
- **Nothing that changes every turn may sit in front of the summary.** The saving only holds while
  the text ahead of the question is exactly what it was last time. A clock, a turn counter, or a set
  of cards that comes back in a different order would destroy the saving for everything behind it,
  including the summary. This is worth checking on the real prompt before any of it is built.
- **Two honest limits.** The saving holds only while the model stays in memory (about five minutes
  idle and it is paid again), and moving between chats loses it.


**What the code said about today's behaviour, now checked rather than trusted (2026-09-20).** It was right about the
shape and wrong about the severity. When a question plus its reply allowance will not fit, the plugin shrinks the
**visible reply** first, never the thinking allowance, down to a floor of 600 tokens. Past that floor it sends the
request anyway, and the AI keeps the **end** and drops the **start** — who it is, the rules, the cards. The person gets a
confident answer with nothing behind it, and only the log says so. All of that held up. What did not hold up is "drops
the start": it does not drop the excess, it drops down to about half the space and stays there however far over the
question goes. That is the ceiling the summary has to live under, and it is a harder ceiling than this entry assumed:
every question carrying a summary spends part of the same space, so this feature can cause the very failure it exists to
prevent if the summary is not kept small. Both halves are ruled out by the maintainer anyway: the answer is not the part
that gets squeezed, and the plugin does not let the AI pick what to lose. See the shape below.

**Spoilers, and the second rating.** Today there is one spoiler number per answer: a **risk** rating of low, medium or
high, built from the game's own profile, the question, what the knowledge base returned and the model's own tag, with the
model's tag counting for about 60%. It is worked out fresh for each answer and never looks at earlier turns. So the
maintainer's read is right — there is one rating, and nothing that builds up over a chat. The new idea is a second number,
**spoiler chance**, that does look back: if one of the last twenty turns already touched a boss, this chat is likelier to
wander into spoilers than one that has not, and the summary carries that standing forward. One thing left to settle when
it is built: what the look-back counts and how far back it reaches. The other is settled — the standing belongs to one
chat and never follows a person into a new one, because a new chat starts with nothing carried over at all.
Whatever writes the summary must also keep hidden things hidden. A summary that spells out a fenced spoiler and
then pastes it into the next question is the worst failure this feature can have, and it needs its own check on the Deck.

**The plugin owns the token budget, not the model (2026-09-20).** The maintainer's wider point, and the harder half of
this entry: how many tokens a question spends, how much the summary costs, how much is dropped, and how the rest is split
between what the AI is told, its thinking and its answer — all of that has to be the plugin's decision, not the model's,
and the Deck is the machine it has to be right on.

What exists today is real but partial, and worth knowing before calling it a free-for-all. Each Ask mode already caps how
long the answer may run; thinking has its own separate budget, so turning thinking on cannot starve the answer; and when a
request will not fit, the plugin shrinks the answer rather than the thinking. What is missing is the part that decides
whether a person gets a good reply:

- ~~**The window is assumed, not asked for.**~~ **Fixed 2026-09-21, and it now goes further than asking.** The plugin
  *chooses* the room: it asks the server for 16,384 tokens rather than accepting its default 4,096, having measured that
  four times the room costs 0.6 GB of memory and nothing in speed or frame rate. Three rules hold it: never lower than
  what a server already gives, never more than the model can hold, and never changed once chosen — changing it reloads
  the model. **Strategy and Expert stop being cut short**: both had their answers trimmed to a 600-token floor and now
  get their full 1,600 and 1,200.
- ~~**The real counts arrive and are thrown away.**~~ **Fixed 2026-09-20.** The true count of what went in, what came
  out, and the guess made before sending are all kept side by side, so the gap between them is visible rather than
  assumed. The plugin learns the real characters-per-token figure from them and corrects itself after one reply.
- **The rules, the game cards and the chat itself have no stated share.** They are whatever size they happen to be, and
  the answer is squeezed to make room for them.
- **Past the floor, the AI chooses what to lose, and it loses the start** — who it is and what it must not do — while the
  plugin carries on as if nothing happened.

**The shape to build towards, set by the maintainer 2026-09-20.** Two things are ruled out. **Squeezing the answer to
make room for everything else is not the answer** — a reply that needs to be thorough cannot be cut short because
something unrelated grew. **Fixed hard limits per part are not the answer either** — 500 tokens for thinking, 500 for
the answer, 500 for the game cards, forever, regardless of the question, wastes the window on an easy question and
starves a hard one.

What is wanted instead is flexible with guard rails:

- Every part has a floor it is always guaranteed, so nothing can be starved out by something else growing.
- Above those floors the remaining room is shared according to what the question actually needs.
- Thinking has a ceiling it can never cross, so a runaway thinking budget can never eat the answer, the rules or the
  chat. A person who turns thinking on is asking for reasoning headroom, not for their answer to disappear.
- **Context is never lost by accident.** If something genuinely has to go, the plugin chooses what goes, and the person
  is told. That is the whole point of this feature — or at least an honest attempt to make it better than today, where
  the AI drops the start of the prompt and nobody finds out.

Related: the four-star **Session context and user stash** entry in the roadmap's Features list is the other half of the
same idea (live session facts plus notes the person can edit); if both are built, they should share one store rather
than each keeping their own.

**Closed 2026-09-26, all Deck checks done.** Every row plan 68 needed passed, failed by design, or was ruled unit-only across three Deck passes (2026-09-25, then twice more on 2026-09-26). The smaller issues those passes turned up — the summary card sitting behind the dock, the summary's own wording, the doubled-marker cause, a few small D-pad slips, the "N earlier" flood, and a fresher card title — are each their own separate roadmap entry.

---

### A chat carries what it has already covered into the next question (closed 2026-09-25)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-25 during the bookkeeping pass after plan 68's Deck
run — copied line for line from this session's Verify entry and detail, nothing reworded, with the closing
note added at the end._

Row **CHAT-MEMORY-01**. Built 2026-09-21: a question now carries what its chat has already covered instead
of almost none of it, sized by the plugin's own budget rather than by whatever happens to be on disk.

**Tried on the Deck 2026-09-23 with nothing running, FAIL:** asking about Megaera in Hades, then "what
about her second phase" — the reply knew "her" meant Megaera but gave only generic fight advice, and Show
details said no search ran at all ("No game is running, so there is nothing to look up"). A third question,
"what weapon works best against her", lost track of who "her" was entirely and asked which game and
character were meant. Evidence `workshop:test-evidence/plan64-FOLLOWUP-MEMORY-EVICTION.json`.

**Tried again 2026-09-23 with Hades running, still FAIL by this row's own rule:** 34 earlier turns were
carried, but the reply still opened with "I ain't got no idea what you're talkin' about without a name…
tell me which part" before guessing the right subject (Sandtraps) and giving two lines on it — the same
deflect-then-recover shape as with nothing running. Evidence `workshop:test-evidence/plan64-CHAT-MEMORY-01.json`.

**The no-game half had a fix land 2026-09-25 (plan 68):** with nothing running and the question naming no
game, a follow-up now searches the chat's own game instead of finding nothing to look up. **The second
failure — the reply asking "tell me which part" before recovering — was exactly what plan 68's row
SUMUP-01 checks**, since it is the case a chat that has outgrown its room is built for.

**Closed 2026-09-25, confirmed on the Deck.** Both halves now pass. With nothing running, the chips show a
knowledge-base search on the chat's own game, the log records using the chat's own game rather than one
named in the question, and the answer stays on subject without asking which game is meant. With a game
running, plan 68's chat summary (built the same night) keeps a long chat on subject, proved by SUMUP-01
passing on the Half-Life 2 chat. Evidence `workshop:test-evidence/plan68-CHAT-MEMORY-01.json` (+ `.png`).

---

### Every filter on the AI models screen behind one Filters button, and five changes that give the list more room (closed 2026-09-23)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow A part 1 bookkeeping pass —
copied line for line from this session's Verify entry, nothing reworded, with the closing note added at the
end._

- ★★★ `[ollama]` `[ui]` **Every filter on the AI models screen behind one Filters button, and five
  changes that give the list more room** — **VERIFY, built 2026-09-20.** The two rows of filter chips and
  the separate Policy section are gone, replaced by one "Filters · N on" line that opens a panel with six
  filters and the model-name search folded in. Row **MODELS-FILTERS-01**. It failed on the Deck on
  2026-09-21 because A closed the whole screen; **that bug is fixed and proven the same night, so this
  is checkable again** — the panel opens, closes and takes a choice with the screen staying put. What
  this row still asks for is untouched: the model count at other filter settings, and whether each of
  the six filters really changes the list.

  **Closed 2026-09-23 for what the row asks, confirmed on the Deck.** Installed only took the model count
  from 4 to 1, Essentials only off took it from 4 to 25, and Recently added took it to 0 — all three changed
  the list as expected. Speed, Strategy, Expert, Vision and Open source only could not change tonight's list
  because all three essential models are open source, carry every tag and are rated six stars; "Any
  installed" stays greyed out until it is unlocked, as designed — neither is a bug. One behaviour change,
  not filed as a bug: pressing A on the "Filters · N on" button while the panel is open now moves the ring
  into the panel instead of closing it, where it closed the panel on 2026-09-22; "Close filters" and Up
  still close it. Evidence `workshop:test-evidence/plan64-MODELS-FILTERS-01.json` (+ `.png`). **The "more room"
  half of this entry's own title is not covered here** — it is tracked under **MODELS-LIST-CAP-01** and a
  new "Done falls below the visible edge" bug, both still open in [Verify](../roadmap.md#verify) and
  [Bugs](../roadmap.md#bugs).

  **Update, closed 2026-09-23 in a later pass the same night:** the "more room" half is now also confirmed
  on the Deck — see "The AI models screen's Done and Cancel button could fall off the bottom of a long model
  list, and the list itself did not use all the room it had" in [roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).

### The game a chat belongs to, above its title (closed 2026-09-23)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow B bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★ `[chat]` **The game a chat belongs to, above its title** — **VERIFY, built 2026-09-20 (lane G).** The
  name shows only while the ring is on the row, with the row's height held steady either way; the chat's
  delete cross, which used to pull the name off-centre, is now pinned to the right-hand edge. Row
  **CHAT-SLOTS-V3-14c**, run on the Deck 2026-09-21 and passed, though the game name itself could not be
  seen since that test chat had no game attached.

  **Closed 2026-09-23, confirmed on the Deck with a game actually attached.** "HADES" showed above the
  Hades chat's title with the ring on it, and was gone on a chat with no game attached; the row held its
  height at 48 pixels throughout. Evidence `workshop:test-evidence/plan64-CHAT-SLOTS-V3-14c.json` (+ `.png`),
  saved replay check `workshop:checks/plan64-CHAT-SLOTS-V3-14c.json`.

### Read aloud is a small speaker on the Helpful row, not a dividing line (closed 2026-09-23)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow B bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★ `[layout]` `[voice]` `[focus]` **Read aloud is a small speaker on the Helpful row, not a dividing
  line** — **VERIFY, built 2026-09-20 (lane R).** A small speaker sits at the right end of the Helpful / Not
  really row, quiet until the ring reaches it, turning into a red stop while the Deck is talking; removing
  the old full-width line gives back 29 pixels on every finished answer. Row **READ-ALOUD-07**, run on the
  Deck 2026-09-21 and passed for a finished reply. Still owed: what it does on an answer stopped part-way.

  **Closed 2026-09-23, confirmed on the Deck for a stopped reply.** Stopped at 213 characters with the
  "Stopped — partial answer kept" notice shown, Helpful/Not really greyed and Retry live, the speaker button
  took the ring, and A read the kept 585-character partial answer aloud (icon red, reading "Stop"); a second
  A stopped it. Evidence `workshop:test-evidence/plan64-READ-ALOUD-07-stopped.json` (+ `.png`).

### Session context folds into Show details (closed 2026-09-23)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow B bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★ `[layout]` **Session context folds into Show details** — **VERIFY, built 2026-09-20 (lane S).** The
  separate Session context bar is gone; the opened Show details panel now carries two tabs, *This answer*
  and *Session · N*, with Left and Right between them, on the newest answer only. Clear sits at the end of
  the Session tab, full width, with the same confirm box. Row **SESSION-TAB-01** itself still owed a fresh
  run.

  **Closed 2026-09-23 for steps 1 to 6, confirmed on the Deck.** Both tabs are reachable and Left/Right
  switch them; all 27 session rows and the Clear button take the ring, 100% visible; Clear's confirm box
  opens. **Two new focus bugs were found in the same pass, filed separately in Bugs, with a fix already being
  built this session:** the confirm box opens with the ring on the destructive Clear button rather than
  Cancel, and cancelling it puts the ring on the tab bar with the whole details panel closed rather than
  back on the row list. Evidence `workshop:test-evidence/plan64-SESSION-TAB-01.json` + screenshot, saved check
  `workshop:checks/plan64-SESSION-TAB-01-B-close.json`.

### The plugin owns its token numbers (closed 2026-09-23)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow D bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★★ `[ollama]` **The plugin owns its token numbers** — **VERIFY, built 2026-09-21.** It asks the AI
  server for room for 16,384 tokens instead of accepting its default 4,096, works out question sizes from
  real counts instead of dividing characters by 3.5, and keeps what actually went in and came out. **Two Ask
  modes stop being cut short:** Strategy and Expert with the game's cards attached and thinking on had their
  answers trimmed to a 600-token floor, and now get their full 1,600 and 1,200. Proved through the deployed
  back end on the Deck; row **TOKEN-BUDGET-01** is the on-screen half, not yet run.

  **Closed 2026-09-23, confirmed on the Deck.** Strategy and Expert, thinking Balanced: both replies ended
  on complete sentences (72 and 50 seconds), with no clamping line in the log, and normal stops well under
  the limit (1,040 of 2,112 tokens, and 653 of 1,712). One correction: the row's own pass clause said "Show
  details reports the reply finishing normally," but Show details has no such line — reworded to what can
  actually be checked (the log's own stop reason and token counts). Evidence
  `workshop:test-evidence/plan64-TOKEN-BUDGET-01.json`.

### Reasoning display (2026-09-17)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once six of the seven Deck rows passed — copied line
for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★★★ `[reply]` **Reasoning display** — **VERIFY, built 2026-09-17 (commits `a4fbf81`, `0551307`, `ac8d7eb`, `1f879a5`,
  `ae26454`, `57138ae`, `4c014f0`, `81f5847`, `ba00dc0`, `c5b046d`, plus a follow-up commit `fefca07` passing the thinking
  through the request layer).** While a thinking model works, the space under your question shows its own newest sentences;
  when the answer starts that folds to one line with the seconds; a press opens the whole thing; Show details gets a thinking
  chip; a one-time notice explains it the first time Thinking is turned on. Three landings did it: the back end keeps the
  model's thinking and carries it through; a one-time notice and the Thinking row's help text explain the setting; the chat
  shows the thinking live, then as the fold row, with the new stop wired in. Without the follow-up commit, the finished
  answer and the saved chat carried no reasoning at all. **The desk test on the PC, 2026-09-17:** across nine streams at
  three thinking levels, the model's own thinking always finished arriving before the first word of the answer, and no
  answer came back empty. **The larger answer test (T5) on the PC, 2026-09-17:** zero empty replies out of 183 tries at
  each of two thinking levels, so the fold does not show on a blank turn in this build. **Measured on the built-in screen,
  2026-09-17:** with the new fold row and the live thinking block both showing, about 61 pixels are left for the answer,
  down from the normal 94. **A bug found during that measurement is in Bugs, above:** pressing B while Show details is
  open does not close it. **Six of the seven Deck rows passed 2026-09-17** (bundle `af52c0aa`), plus the
  focus-graph checklist and the free-play sweep: **REASONING-01** through **04** and **06** all passed;
  **REASONING-07** failed on that build (declining left the ring on the tab strip instead of the Thinking
  row, and accepting the notice did not actually turn Thinking on until picked a second time) and was fixed
  the same day, commit `d2096ee`. **REASONING-07 passed on the re-run, Deck 2026-09-17, bundle `b8d903d9`:**
  declining now lands the ring back on the Off button inside the Thinking row and Thinking stays off;
  accepting turns Thinking on in the same press, checked three ways, and Balanced/Deep never shows the
  notice again. **The only thing still owed here is REASONING-05's body-text half:** its reasoning chip reads
  correctly, but the whole Show details chip row cannot be reached by the D-pad, so the chip's own body can
  only be read by a page read, not a controller — filed as its own Bugs entry, above; blocked on that bug.
  Evidence `workshop:test-evidence/plan57-REASONING-01.json` … `-07.json`,
  `workshop:test-evidence/plan57-REASONING-07-rerun.json`, `workshop:test-evidence/plan57-REASONING-06a-rerun.json`,
  `workshop:test-evidence/plan57-FOCUS-GRAPH-01.json`, `workshop:test-evidence/plan57-QA-FREE-PLAY-01.json`.
  [Plan](../../../bonsAI-workshop/archive/40-reasoning-display.md) · [Build plan](../../../bonsAI-workshop/archive/57-reasoning-display-build.md).

  **Closed 2026-09-18:** six of the seven Deck rows pass, plus the focus-graph checklist and the free-play
  sweep. The one piece left, REASONING-05's body-text half, is not a fresh owed check of its own — it rides
  on the chip-ladder Bugs entry above ("The Show details chip ladder is not a D-pad stop") and will clear
  when that bug does.

### Token streaming Phase A/B (2026-09-04)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once the rig's own checks passed — copied line for
line from this session's Verify entry, with the Deck results added at the end._

- ★★ `[reply]` **Token streaming Phase A/B** — **VERIFY.** Start stutter fixed, sections as D-pad stops, scroll follow. Rows
  **STREAM-REVEAL-01**, **STREAM-09**, **STREAM-FOLLOW-01**. [Review](../../../bonsAI-workshop/archive/05-token-streaming-review.md).

  **Passed on the Deck 2026-09-04, everything the rig can drive:** **STREAM-09** — three answer sections on one
  reply each took the ring going Down in turn, no dead end (Up skipping them on the way back is a separate,
  already-filed bug). **STREAM-FOLLOW-01, the D-pad half** — the transcript's scroll position tracked the
  growing answer, holding a constant distance above the true bottom (the sticky Ask bar). **STREAM-REVEAL-01** —
  text arrived steadily from 5.4 seconds in, in a smooth run of growing character counts with no freeze-then-dump.
  The touch-drag half of STREAM-FOLLOW-01 needs a finger and stays on the maintainer's own checklist. Detail:
  [testing-manual.md](../testing-manual.md), "Token streaming — D-pad chain" and "— scroll follow" rows.

### The tab bar collapses when not in use, and names the tab (2026-09-02, closed 2026-09-18)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once every rig-drivable row passed — copied line for
line from this session's Verify entry, with the closing note added at the end._

- ★★★★ `[tabs]` **The tab bar collapses when not in use, and names the tab** — **VERIFY.** Shipped 2026-09-02 (plan 30 W0 to W6): a
  20px bar with the active tab's name at rest, opening to a strip that labels all six. Steam's header 81px to 20px. Rows 01 to 06,
  09 and 10 pass; owed **TAB-BAR-08** (touch). **TAB-BAR-07** (legibility by eye) was retired
  2026-09-17, replaced by **TAB-STRIP-2A-03** (plan 59). Closes the "tab names never appear" bug and D44.
  [Plan](../../../bonsAI-workshop/archive/30-collapsing-tab-bar.md) · [Detail](roadmap-details-closed.md#the-tab-names-never-appear).

  **Closed 2026-09-18:** **TAB-BAR-11**'s three rig-drivable remount paths all pass — the Clear cache modal
  return and two QAM chord close/reopens (2026-09-04), then a full loader restart (2026-09-05). The one path
  left, a real suspend and resume, needs a hand on the Deck's own power button and cannot be driven by the rig.
  With that and **TAB-BAR-08** (touch) the only pieces left, and both needing a finger or a hand rather than a
  script, this closes here; both stay on the maintainer's own checklist.

### A glow when the chip row runs out of chips (2026-09-05, closed 2026-09-18)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once the rig confirmed the cue fires correctly — copied
line for line from this session's Verify entry, with the closing note added at the end._

- ★★ `[chips]` **A glow when the chip row runs out of chips** — **VERIFY.** Built at the desk 2026-09-05 under D62 #3: press Left or Right past the first or last suggestion chip and that chip glows briefly, the way a phone lights up the end of a list. Nothing about the row's existing edge behaviour changes. Reduced motion keeps the cue and drops the movement. **No measurement closes this one** — whether it reads as *end of list* rather than *error* is the maintainer's call from a recording, and it is on their checklist. **Since 2026-09-17 (plan 60), the cue itself moved:** the chip's outline no longer changes, so the flash is now the light bar under the chip flaring brighter, measured on the Deck (row CHIP-BUTTON-03). The maintainer's own by-eye call on whether it reads as *end of list* still stands.

  **Closed 2026-09-18:** the rig proved the cue fires on exactly the right presses, four of four, on 2026-09-05,
  and the cue itself moved onto the light bar under the chip on 2026-09-17. Nothing measurable is left to check;
  the *end of list* taste call is the maintainer's, already on their own checklist.

### Deferred manual QA (closed 2026-09-18)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-18 once the last owed check passed — copied line for line
from this session's Verify entry, with the closing note added at the end._

- ★★ `[QA]` **Deferred manual QA** — **VERIFY.** SMOKE-A, SMOKE-F, SMOKE-E and SMOKE-H all pass on the Deck: SMOKE-A
  2026-09-03; SMOKE-F re-confirmed 2026-09-17 (all four built-in commands answered with the same fixed wording,
  evidence `workshop:test-evidence/plan57-QA-SMOKE-F.json`); SMOKE-E's spoiler tap-to-reveal path 2026-09-04; SMOKE-H
  2026-09-16. SMOKE-B was retired 2026-09-03 (D57 #6). Left: **SMOKE-C** is blocked by the Open Permissions jump bug,
  above, not owed as a test of its own. **Two of the three Tier 1 extras passed on the Deck 2026-09-18:** the last
  question and answer were still on screen after closing and reopening the panel, seen twice; and one Ask in Speed
  and one in Expert both worked as expected. Evidence `workshop:test-evidence/plan61-tier1-speed.json`,
  `workshop:test-evidence/plan61-tier1-expert.json`. Left: **"What game am I playing?"** with a game focused — needs a
  game running, scheduled for the games block. Round in progress:
  [plan 31](../../../bonsAI-workshop/archive/31-deck-verification-round.md).

  **Closed 2026-09-18:** the third Tier 1 extra passed too — asked with Half-Life 2 running and focused, the
  plugin named the game correctly and gave real Half-Life 2 advice with a note card attached. All three Tier 1
  extras and SMOKE-A/E/F/H now pass. What's left, SMOKE-C, rides on the still-open Open Permissions jump bug
  rather than being owed as a check of its own. Evidence `workshop:test-evidence/plan61-tier1-what-game.json`.

### Expert offers the stronger Deck-run models first, and the licence list learns the Sept 2026 models (2026-09-17)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-17 once the Deck confirmed the licence half — copied line
for line from this session's Verify entry, nothing reworded, with the confirmation added at the end._

- ★★ `[ollama]` **Expert offers the stronger Deck-run models first, and the licence list learns the Sept 2026
  models** — **VERIFY, landed 2026-09-16 (commits `0dbf25c`, `f812a9e`, `19e3396`).** In the download picker's
  Expert (large) group the five stronger Deck models now come first in bake-off order: Gemma 4 12B, Qwen 3.5
  9B, Granite 4.2 8B, Gemma 4 E4B, LFM 2.5. Gemma 4 and Granite now count as open source under the default
  open-source-only setting, and LFM as open-weight. **The order half passed on the Deck 2026-09-16:** with
  Essentials only off, the Expert (large) group read in the locked order, the five bake-off models first,
  then the three older ones. Evidence `workshop:test-evidence/plan56-EXPERT-ORDER-01.json`,
  `workshop:test-evidence/plan56-EXPERT-ORDER-01-essentials-off.json`. Row **EXPERT-ORDER-01**.
  [Bake-off](../../../bonsAI-workshop/planning/41-deck-model-survey.md).

  **The licence half passed on the Deck 2026-09-17:** in the AI models hub, a Gemma 4 tag reads as an allowed
  open-source tag even at the strictest policy tier. With the order half already passed 2026-09-16, the whole
  row is done. Evidence `workshop:test-evidence/plan57-QA-EXPERT-ORDER-01.json`.

### Three voice fixes and the custom-model picker, closed by the wipe run (2026-09-16)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-16 once the Deck's pre-authorised wipe (D105) confirmed
their last owed checks — copied line for line from this session's Verify entries, nothing reworded, with the
confirmation added at the end._

- ★ `[voice]` **Three voice fixes from early August** — **VERIFY.** A finished install survives *Clear all
  plugin data* (**VOICE-CLEAR-01**, backend half verified), the install button reads right when the engine is
  already ready (**VOICE-REINSTALL-01**, done 2026-09-05), and the `status()` fix — a live start/stop
  recording — **done on the Deck 2026-09-06**: the button went *Voice input* → *Stop voice input* → *Voice
  input* with no error. It recorded silence, so nothing was transcribed; whether speech comes back as the
  right words is still owed and needs a person to talk to it. Only the *Clear all plugin data* half
  (**VOICE-CLEAR-01**) was left, and that waited for the final phase.

  **VOICE-CLEAR-01's UI half passed on the Deck 2026-09-16, as part of the wipe run:** after *Clear all plugin
  data*, the voice panel read "Engine: whisper-cli not installed · Model: tiny.en not downloaded · Tap Install
  voice engine below" — it no longer claimed the engine was ready. Together with the backend half already
  confirmed 2026-08-04, this row is now closed both ways. Evidence
  `workshop:test-evidence/plan56-WIPE-01.summary.json`. **Still open, not a row of this entry:** whether spoken
  words come back transcribed correctly is unmeasured and needs a person to talk to the plugin; the wipe also
  removed the Deck's own local AI program and every downloaded model, so voice input cannot be exercised on
  this Deck until "Run AI on this Deck" is switched back on and the voice engine is reinstalled.

- ★★★ `[ollama]` **Custom model in the Pull Models picker** — **VERIFY, one check owed and it needs your
  permission.** Shipped and walked on the Deck 2026-09-05. A typed library name that is not in the built-in
  list pulls and installs; a made-up one explains itself; the star pins a model for Ask and reaches the
  settings file; a freshly pulled model is the only one badged **New**. **Three bugs were found on the device
  and fixed:** every installed model wrongly labelled New, a typing field 50 pixels wide, and the embedding
  model offered as one Ask could use. Owed: whether *Clear all plugin data* takes the New labels with it
  (**PULL-NEW-BADGE-01**). Rows **PULL-CUSTOM-01**, **02**, **PULL-PIN-01** already pass.

  **PULL-NEW-BADGE-01 passed on the Deck 2026-09-16, as part of the wipe run:** the browser-storage key
  holding the New labels' record was one of the eight plugin keys the wipe removed; after the wipe nothing
  was left to badge stale models as New. That was the entry's one owed check, so it is now closed. Evidence
  `workshop:test-evidence/plan56-WIPE-01.summary.json`.

### The Clear button, the quiet answer checker, and the Spy's lies, confirmed on the Deck (2026-09-16)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-16 once the Deck runs passed — copied line for line from
this session's Verify entries, nothing reworded, with the confirmation added at the end._

- ★★ `[ui]` `[ask]` **Clear button in the session context strip** — **VERIFY, landed 2026-09-16 (commits
  `2eb2142`, `d4b077b`, `427d6e8`).** A small Clear now sits at the right end of the Session context (N turns)
  bar, shown only when that bar shows. A opens a confirm box "Start the next question fresh?"; Clear there
  shows a toast "Next question starts fresh" and the plugin forgets the subject of the last strategy question
  and the strategy checklist position for the running game — the chat and the bar's rows stay. Clear cache in
  Settings now does the same forget. Row **SESSION-CLEAR-01**: with the bar showing, check Right from its
  header lands on Clear, A opens the confirm box, Cancel returns the highlight to Clear, and OK shows the
  toast and the next bare follow-up no longer inherits the subject.

  **Passed on the Deck 2026-09-16.** Right from the bar's header reached Clear; A opened the confirm box with
  the ring on its own Clear button; B closed it with the ring back on the bar's Clear; A then A on the box's
  Clear closed it the same way; Left from Clear reached the header. The plugin's own log recorded the forget
  (`forget_game_ai_carried_context: forgot=['followup_subject', 'strategy_checklist_whole_store']`), and the
  chat and the bar's six turns stayed on screen throughout. **Not read this pass:** the toast's own text, which
  Steam draws in a layer the rig cannot see, and whether the next bare follow-up genuinely drops the old
  subject, which needs two model questions rather than a log line. Evidence
  `workshop:test-evidence/plan56-SESSION-CLEAR-01.json`, `workshop:test-evidence/plan56-SESSION-CLEAR-01-left.json`,
  `workshop:test-evidence/plan56-SESSION-CLEAR-01.summary.json`.

- ★ `[ask]` **Run the answer checker quietly and count what it catches** — **VERIFY, landed 2026-09-16
  (commit `cce6bf9`).** The plugin's answer checker now runs on every answer and only writes one line to the
  log — nothing on screen, no second AI model call: "run_game_ai_request: answer checker ran rules_fired=N
  warnings=[...]". Row **ANSWER-CHECKER-LOG-01**: the log line has to be seen once on the Deck, then the
  checker left running through normal use so what it catches can be counted later.

  **Passed on the Deck 2026-09-16, the first time the checker has ever run:** the log carried
  `run_game_ai_request: answer checker ran rules_fired=0 warnings=[]` beside the answer's own completion line,
  nothing shown on screen, no second model call. The checker is now left running through normal use so what it
  catches can be counted over time. Evidence `workshop:test-evidence/plan56-SPY-REVEAL-01.json` (the same Deck
  pass also carries this row).

- ★★★ `[reply]` **Spy: a character who lies to you on purpose** — **VERIFY, landed 2026-09-16 (commits
  `3cb00fe`, `4c422a9`, `45e9d57`, `1039154`).** At the Heavy or Unleashed accent setting the Spy now
  sometimes gives advice that sounds right and is wrong — wasted time only, never harm — and Show details on
  that reply gets a "Spy" entry reading "The Spy was on" with what he lied about, or "The Spy was on and did
  not confess". Below Heavy he is unchanged and no chip appears. Row **SPY-REVEAL-01**: pick Spy at Heavy, ask
  a strategy question, and check for the chip with a confession; at Balanced, check no chip appears.
  [Detail](roadmap-details-closed.md#spy-a-character-who-lies-to-you-on-purpose).

  **Passed on the Deck 2026-09-16, at Heavy.** With the Spy picked and set to the Heavy accent, a Gonarch
  strategy question came back with two wrong-sounding tips inside a normal-reading 141-word reply; the
  closing tag naming the lies was stripped from what a person reads, as designed, and the Show details chip
  for that turn — read from the saved chat on the Deck's own disk — carried "The Spy was lying" with both
  lies named, in the seventh of seven chips on that turn. **Two halves are still owed, not this session's
  doing:** reading the chip's own body on screen by D-pad is blocked by the separate chip-row bug filed on
  the roadmap (Down from Hide details skips the whole chip row); and the Balanced "no chip" half was not
  re-run, to keep the Deck's character setting changes to one for the pass. Evidence
  `workshop:test-evidence/plan56-SPY-REVEAL-01.json`, `workshop:test-evidence/plan56-SPY-REVEAL-01-ladder-walk.json`.

### Rows span the QAM panel width, confirmed by eye on the Deck (2026-09-15)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15 once the visual check passed — copied line for
line, nothing reworded, with the closing measurement added at the end._

- ★ `[layout]` **Rows span the QAM panel width** — **VERIFY.** Fixed 2026-08-16 and measured by probe (268 to
  300 px); the visual walk was never run. Confirm the Main rows look flush and nothing overflows the column.
  Row **ASK-WIDTH-01**.

**Passed on the Deck 2026-09-15.** Every Main row measured by rect spans the full 300-pixel column (48 to
348), nothing overflows sideways, and the screenshot shows the rows sitting flush by eye. Evidence
`workshop:test-evidence/plan55-ASK-WIDTH-01.json`, screenshot `screenshots/DeckCapture_20260915_200505_game.png`.

### The seven-phase clean-up, round two (2026-09-15)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-15 when the last phase finished. The entry below is
copied line for line, nothing reworded, with its closing state added at the end. The plan itself is
archived at [51-refactor-round-two.md](../../../bonsAI-workshop/archive/51-refactor-round-two.md) and the honest account of what it cost
and what it missed is [the postmortem](../../../bonsAI-workshop/audit/refactor-round-two/postmortem.md)._

- ★★★★★ `[platform]` **Refactor round two (plan 51)** — **OPEN, planned 2026-09-11, calls locked (D89 to D96).** A
  seven-phase clean-up touching the code, the tests, the build scripts, the docs and how agent sessions work here,
  with nothing about how the plugin behaves changing for a person using it. Work starts only when the maintainer
  says the exact words "start refactor implementation now." **Progress, 2026-09-14:** phases 0 to 4 are done and
  checked on the Deck. Phase 4 moved the most code — the entry point is under three thousand lines for the first
  time, both back-end import loops are gone, and the Ask screen code has started coming apart. Its Deck evening
  found nothing a person would notice: one real question answered in 40.4 seconds against 42.6 the night before,
  voice word perfect, 18 controls reachable with no dead ends, and a log with no errors in it.
  [Plan](archive/51-refactor-round-two.md), [notes](audit/refactor-round-two/session-notes.md).

**Closed 2026-09-15.** All seven phases ran between 13 and 15 September. Phase 5 explained 257 files with
no line of program code changed, proved by stripping the comments from before and after and comparing what
was left. Phase 6 rewrote the README, the one guide and the orientation file in plain words, moved the
lessons that lived only in one tool's private memory into [lessons-learned.md](../lessons-learned.md), and
wrote the postmortem. Three things it did not manage — the settings list still written out by hand in seven
places, both big documents still over target, and duplication slightly worse than when it started — are in
the postmortem and on the open lists.

### The decode animation on the preset chips, judged by eye (2026-09-14)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-14. The device measurement was done on
2026-08-28; the only thing left was whether the reveal reads well, and the maintainer judged it good
on 2026-09-14. The entry below is copied line for line, nothing reworded._

- ★★★ `[chips]` **Decode preset chip animation** — **VERIFY, feel only.** Shipped 2026-08-28. Measured on device: a flat 60 fps with
  all chips decoding. Whether it feels right is a person's call. Row **PRESET-STREAM-ANIM-01**.

### The reply block rework, checked on the Deck (2026-09-06)

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-14 once the Deck check passed — copied line for
line, nothing reworded._

- ★★★ `[layout]` **Copy sits in the answer's corner, not in a button row** — **VERIFIED on the Deck 2026-09-06.** The row of
  buttons under a reply is gone. **Copy** is a small faded icon tucked to the answer's bottom right — press Right from the last
  part of the answer to reach it, Left to come back. **Retry** is a faded circular arrow on the newest question's bubble, on its
  left — press Left from the question, Right to come back. **What the runs show:** walking the whole reply down and back up
  again visits every control once, in order, with no loop and nothing hidden, and pressing Copy put all 1,834 characters of the
  answer on the clipboard. Pressing the question still opens and closes it and does not start a Retry. An older question shows
  no arrow. Two problems were found and fixed on the device before this closed — see the notes on the entry below and the
  planning file. Runs: `reply-block-final-walk`, `copy-right-from-answer`, `press-question-not-retry`,
  `question-bubble-two-stops`. Rows **COPY-REPLY-01**, **COPY-REPLY-02**, **RETRY-CORNER-01**, **CHAT-REPLY-ENTRY-01**. [Detail](roadmap-details-closed.md#copy-sits-in-the-answer-corner-not-in-a-button-row).

- ★★ `[layout]` **Show details becomes a divider, not a chip** — **VERIFIED on the Deck 2026-09-06.** Under a finished answer
  there is a thin line across the reply with **Show details ↓** in the middle. **What the runs show:** the line is 267 pixels
  wide starting at the same left edge as the answer bubble above it, so the two share both edges exactly. One press opens the
  chips and turns the label into **Hide details ↑**; one more press closes it — the double-toggle worry did not happen. The
  ring reaches it walking down and walking up, and it is fully on screen, not behind the input bar. Nothing overflows sideways.
  Run: `reply-block-final-walk`. Row **SHOW-DETAILS-01**. [Detail](roadmap-details-closed.md#vertical-space-for-the-chat-bubbles-the-lane-as-it-read).

- ★★ `[focus]` **Fewer D-pad stops on a finished reply** — **VERIFIED on the Deck 2026-09-06.** **What a person notices:** an
  answer of about 1,800 characters used to be one stop per paragraph — six of them. It is three now, and each press either moves
  the ring to a part of the answer already on screen or scrolls the panel; nothing is skipped. A short answer of 400 characters
  is a single stop. Code blocks still stand alone. Runs: `reply-block-final-walk`. Rows **D-PAD-SCROLL-02**, **STREAM-09**.

### Round 34 continued (2026-09-06)

- ★★★ `[platform]` **Legacy-loader shim removal (D11)** — the old compatibility layer that every Ask used to pass through was
  taken out on 2026-08-03. The backend side was proved the next day by driving all the affected calls on the device (21 of 21
  clean). What was left was the part a probe cannot do: a real Ask typed into the Main tab against a working Ollama, and a
  voice recording started and stopped for real. **Both run on the Deck 2026-09-06.** Two Asks completed through the Main tab
  (one finished in 23.6 seconds, one stopped on purpose), and the voice button went *Voice input* → *Stop voice input* →
  *Voice input* with no error and no crash in the log. The recording was silence, so nothing came back as text — the right
  outcome for silence, and whether speech comes back as the right words belongs to the voice rows, which are still open.
  Row **D11-SHIM-01**.

### Round 36 (2026-09-05)

- ★★ **Replies always arrive word by word:** streaming used to be a Developer-screen switch called *Token streaming (experimental)*, off by default, so an ordinary person's replies landed in one lump at the end. It is now simply how replies work, and the switch is gone. The setting's two names appeared 27 times across 14 files, all removed in both languages; both shared agreement files lost the key too, so an incomplete two-language edit would fail a test rather than ship. **The upgrade was the risk, and it was proven before the removal:** a settings file already on a Deck still carries the deleted key, and loading it must drop that key quietly and leave every other setting untouched. A shared test case named for the real key was written and watched passing in both languages first. **On the Deck 2026-09-05:** a copy of the device's real settings file was made to look like one written by the previous build, the new build deployed, the panel opened — 47 settings before, 46 after, the only loss the dead key, nothing else changed. Then a long question with no streaming key anywhere in settings: the answer grew through 28, 127, 247, 403, 515, 627, 666 characters over eight seconds, eleven separate steps. The Developer screen carries no streaming control. Rows **STREAM-UPGRADE-01**, **STREAM-DEFAULT-01**. [Detail](roadmap-details-closed.md#make-token-streaming-the-default-and-drop-the-setting).
- ★★ **Preset chip expansion (waves 1 and 2):** the suggestion row above the question box now offers six prompts for things that shipped after early August — thinking mode, the kids master lock, the Caveman reply style, where the game tips come from, starting a named chat, and asking about a game that is not running. None carries the **Tip** badge (that badge is a claim the knowledge base covers *this game*, and these are about the plugin) and none switches the Ask mode. **Verified on the Deck 2026-09-05**, and the measurement took three attempts because of something worth writing down: **the row only rotates for sixty seconds after the panel opens, then freezes on whatever it is showing until you reopen.** A first watch caught the tail of that minute and a second sat entirely inside the frozen period, showing the same five chips 113 times. Watched from a fresh start, about ten prompts came round in 76 seconds and *"Where do your game tips come from?"* appeared. Pressing A filled the question box with the exact wording and sent nothing. Wave 1's prompts (the quick-launch chord, streaming, finding Ollama on the network) were seen in the same sitting with their beta styling, closing that row too. Rows **PRESET-EXPAND-W1-01**, **PRESET-EXPAND-W2-01**.
- ★★★ **One suggestion chip instead of two:** a Settings switch, off by default. **Verified on the Deck 2026-09-05:** with it on, one chip fills the whole 300px column, measured, where two chips are 148px each. The row's height and the question box's position did not move, so nothing shifted. Left and Right still walk the suggestions, and a second Right correctly stopped at the end of the list, which is where the out-of-suggestions glow fires — with one chip the first and last chip are the same one. Turning it off restored two chips at 148px. The settings file on disk gained the key at its default and every other setting was untouched. Known and not fixed: the hold time is still worked out from the two-chip width, so a long single chip may sit on screen longer than it needs to — never shorter. Rows **PRESET-SLOTS-01**, **PRESET-SLOTS-02**. [Detail](roadmap-details-closed.md#a-setting-for-one-or-two-preset-chips).

### Maintainer tooling and docs

- ★★★ **Permissions cleanup + obsolete features batch (2026-07-30):** Removed **Open web links** (`external_navigation`) — user-initiated docs/GitHub/Steam settings/Steam Input always allowed. Folded Proton log attach into **Read game & screenshot context** (auto-attach on troubleshooting Asks). Obsoleted Proton experiment journal UI + inject, Search intent packs Settings UI, tiny-model thinking blurbs, Response verification UI/path, and **Adjust power limits** / `apply_tdp` (TDP/GPU suggestions read-only). Added dismissible troubleshooting permission hint on Main. Files: `PermissionsTab.tsx`, `game_ai_request.py`, `capabilities.py`, settings schema/normalizers/payload, `AboutTab.tsx`, `OllamaTab.tsx`, `MainTabChatTranscript.tsx`, `troubleshootingAskHeuristic.ts`. On-Deck QA: **PERMS-CLEAN-01…06** in [testing.md](../testing.md). Later review: Proton journal / intent packs keep/quiet/Dev.

- ★ **Reply language default display (2026-07-30):** About **Reply language** closed dropdown showed placeholder **Language** instead of **Follow system** on load — Decky `Dropdown` expects `selectedOption` as the option `.data` value, not the full option object. File: `AboutReplyLanguageSection.tsx`. Unit: `replyLanguage.test.ts`. On-Deck QA: **LANG-01** in [testing.md](../testing.md).
- ★ **Keep-alive slider focus outline (2026-07-30):** White gpfocus ring on **Keep models loaded** unload-delay thumb sat slightly high; nudge thumb **1px down** (`marginTop: 3`) so the ring looks vertically centered. File: `SettingsTabOllamaKeepAliveSlider.tsx`. On-Deck QA: **OLLAMA-KEEPALIVE-FOCUS-01** in [testing.md](../testing.md).
- ★ **Strategy placeholder focus (2026-07-30):** Empty Strategy Ask overlay — fake caret is absolutely positioned so “Describe the level, boss…” does not reflow when focused. Files: `MainTabUnifiedAskBar.tsx`, `section-5.ts`. Unit: existing preview; on-Deck QA: **STRATEGY-PLACEHOLDER-01** in [testing.md](../testing.md).
- ★ **Ask-bar caret with AI character avatar (2026-08-07):** With AI character on, the native caret rendered at the row origin while placeholder/overlay text started after the avatar badge (`padding-left` hack). Avatar is now a flex sibling outside `.bonsai-unified-input-text-box`; removed the extra left padding on textarea/measure/overlay. Files: `MainTabUnifiedAskBar.tsx`, `section-5.ts`. No Ask-bar render harness — on-Deck QA: **ASK-CARET-CHAR-01** in [testing.md](../testing.md).
- ★ **Stream preset chip animation (Wave 4 J — 2026-08-07):** Fourth `presetChipAnimation` mode `stream` — per-slot typewriter reveal with block caret, `holdMsForPresetText` hold, then swap; `prefers-reduced-motion` instant swap; chips stay focusable during reveal. `PRESET_CHIP_ANIMATION_OPTIONS` + Python `sanitize_preset_chip_animation`; Developer tab reads exported list. Files: `MainTabPresetAnimatedChips.tsx`, `section-4.ts`, `bonsaiSettingsSchema.ts`, `settings_service.py`, `DeveloperTab.tsx`. Unit: `MainTabPresetAnimatedChips.test.tsx`, `test_settings_service.py`. On-Deck QA: **PRESET-STREAM-ANIM-01** in [testing-manual.md](../testing-manual.md). **Superseded 2026-08-28** — see the Ghost in the Shell chip decode entry below; `stream` no longer exists as a mode.
- ★★★ **Ghost in the Shell preset chip decode (2026-08-28):** Replaced `stream`'s left-to-right typewriter with a scramble-to-resolve reveal — the same `presetChipAnimation` slot, renamed `decode` (a **rewrite, not a fifth mode**). Each chip now paints a full-width block of scrambled half-width glyphs (ASCII plus half-width katakana U+FF66–U+FF9D — never full-width CJK, which would be double-width and push a long prompt into the ellipsis mid-reveal) at the prompt's *final* character count from frame 0, so the chip never reflows the way the old per-character growth did. Characters then lock left to right at `PRESET_DECODE_CHAR_MS` (42ms, unchanged) behind a caret drawn inline at the lock boundary — never a separate character, so the string stays exactly `text.length` throughout — then hold and move to the next prompt. Colour is `var(--bonsai-ui-accent-main, #2e8753)`, never hardcoded. A single shared `requestAnimationFrame` loop drives all three slots and writes straight to each label's `textContent` through a ref, throttled to a lock advance / ~55ms churn refresh / ~450ms caret blink rather than every frame — React `slots` state still exists but now only changes once per prompt cycle, not per character, which is what kept the old mode to one `setState` per character per slot and would have made a naive churn effect three re-renders per 16ms frame in the 300px QAM column. Chips stay D-pad focusable while churning and **A always selects the real prompt** (`onClick` reads the preset object, never the on-screen text) — provably true from frame 0 now, since the real text was always known. `prefers-reduced-motion: reduce` skips the whole rAF path (plain `setTimeout`, instant text, no caret). **Migration:** a Deck whose `settings.json` still holds `stream` maps forward to `decode` in `sanitize_preset_chip_animation` (Python, D13-authoritative) and `normalizePresetChipAnimation` (mirrored in TS) — never falls through to the `fade` default, which would have read as an unexplained reset. Covered by a shared hostile-input contract case (`tests/contracts/settings-hostile-inputs.json`) asserted from both languages. Files: `MainTabPresetAnimatedChips.tsx`, `section-4.ts`, `bonsaiSettingsSchema.ts`, `bonsaiSettingsNormalizers.ts`, `settings_service.py`, `MainTab.tsx`, `MainTabPresetRow.tsx`. Unit: `MainTabPresetAnimatedChips.test.tsx` (`composeDecodeText` shape, full-prompt-on-select, reduced-motion instant swap — animation timing itself is not meaningfully unit-testable), `test_settings_service.py`, the shared hostile-input contract. On-Deck QA: **PRESET-STREAM-ANIM-01** (kept its id; same slot in the mode list) in [testing-manual.md](../testing-manual.md) — frame-rate feel with three chips churning and the focus-during-churn D-pad walk are device-only and still owed.
- ★ **Global document sweep (Wave 4 H — 2026-08-07):** Replaced eight SharedJSContext `document` lookups with `getUiDocument()` / `uiActiveElement()` / `elementHasFocus()` or a registered ref (`AboutTab` language dropdown). Files: `chatPanelScroll.ts`, `focusNavigation.ts`, `settingsPanelScroll.ts`, `MainTabChatTranscript.tsx`, `MainTabUnifiedAskBar.tsx`, `MainTabPresetAnimatedChips.tsx`, `AboutTab.tsx`, `AboutReplyLanguageSection.tsx`, `useBonsaiAskOrchestration.ts`. Unit: `focusNavigation.test.ts`, `uiDocument.test.ts`. On-Deck QA: **DOC-SWEEP-01** in [testing-manual.md](../testing-manual.md).
  - **Completed 2026-08-07 (review follow-up): the sweep only took effect after the first answer.** `rememberUiDocument` was called from three registries — answer bubble, answer stop, spoiler fence — all of which mount only once a reply renders, so until then `getUiDocument()` fell back to the SharedJSContext shell and every site converted above was still asking the wrong document. That covered the blur-on-submit in `useBonsaiAskOrchestration`, which is on the **first**-Ask path by definition, plus the Ask-bar keydown capture, `tryScrollPanelFromFocus` and `getFocusableWithin`. `BonsaiPluginShell` now seeds the document from its root ref, which is the earliest node the plugin owns. `elementHasFocus` was never affected (it asks `el.ownerDocument`). Files: `BonsaiPluginShell.tsx`, `uiDocument.ts`. Unit: `BonsaiPluginShell.test.tsx` (3, rendered into a non-global document so the seeding is actually observable).
- ★ **onButtonDown audit (Wave 4 G — 2026-08-07):** Whitelisted state-changing handlers with `isOkDeckButtonEvent` (context hint, session row, Show-details highlight); switched direction handlers to `isDeckDirection*Event` and dropped redundant `onMove*` twins on turn header, answer bubble, UI-scale bridge, and slider thumb. New `isDeckDirectionLeftEvent` / `isDeckDirectionRightEvent`. Files: `focusNavigation.ts`, `ContextChipLadder.tsx`, `SessionContextStrip.tsx`, `MainTabChatTranscript.tsx`, `buildTurnHeaderElement.tsx`, `buildAnswerBubbleElement.tsx`, `SettingsTabUiScaleSection.tsx`, `DeckFocusSlider.tsx`. Unit: `focusNavigation.test.ts`, `buildAnswerBubbleElement.test.tsx`. On-Deck QA: **ONBUTTONDOWN-AUDIT-01** in [testing-manual.md](../testing-manual.md).
  - **"Redundant `onMove*` twins" is the one thing they could not have been — flagged 2026-08-07, unresolved without a device.** The old `onButtonDown` direction predicates stringified their argument and so never matched a `GamepadEvent` (`focusNavigation.test.ts` asserts exactly this), which means the `onMove*` handlers were carrying **all** of the direction work, not duplicating it. Dropping them leaves a single untested path. The giveaway that nobody knew which handler fires: `buildDeckThumbNavHandlers` **kept** `onMoveUp`/`onMoveDown` on the same object it dropped `onMoveLeft`/`onMoveRight` from — both cannot be correct. It also runs against `.cursor/rules/decky-focus-graph.mdc`, which requires slider bridges to carry vertical **and** horizontal handlers and names `SettingsTabUiScaleSection.tsx` as the pattern to mirror. **Not reverted**, because restoring both paths double-steps if `onButtonDown` does fire — the choice needs the measurement, not a guess. **ONBUTTONDOWN-AUDIT-01** was rewritten to record which of the two failure modes appears (nothing happens vs two steps / focus escape) and to cover all four `DeckFocusSlider` users rather than UI scale alone.
- ★ **Preset chips no game append (2026-07-30):** Preset carousel/inject chips copy wording only; `joinPresetWithRunningGame` no longer substitutes “this game” or appends `— {Game}` (session game context is separate). Files: `joinPresetWithRunningGame.ts`, `MainTabPresetAnimatedChips.tsx`, `MainTabPresetRow.tsx`. Unit: `joinPresetWithRunningGame.test.ts`. On-Deck QA: **PRESET-GAME-01** in [testing.md](../testing.md).
- ★★ **Ollama tab focus + connection + models routing batch (2026-07-30):** Auto-probe on Ollama section mount so **Install Ollama** / **Update AI & models** reflects reachability without **Test connection**; local-setup D-pad chain (toggle → Install/Update → Browse → Install options → Test); KB Update/Remove as horizontal pair (Up → toggle, Down → Reply style); Models & routing glass buttons; try-order modal fetches installed tags on open + persists reorder. KB equal-height follow-up: fixed shared `minHeight` + nowrap (DeckCapture_20260730_144644). Try-order focus/chrome deferred → Bugs. Files: `OllamaWhereAiRunsSection.tsx`, `KnowledgeBaseSection.tsx`, `OllamaTab.tsx`, `index.tsx` `openRoutingOrderModal`, `settingsGlassButton.ts`. On-Deck QA: **OLLAMA-FOCUS-01…03**, **KB-FOCUS-01**, **ROUTING-01…02** in [testing.md](../testing.md).

- ★★ **Code clarity refactor Phase 0–2 (2026-07-30):** House-style file headers ([code-clarity.md](../code-clarity.md)), [glossary.md](../glossary.md), Ask-path map, section labels in `useBonsaiAskOrchestration.ts`, extracted `useStrategyChecklistSession.ts`, hotspot headers (Ask path, Ollama UI, `main.py` Ask/Settings RPC, key backend services). No behavior change.
- ★★ **Handoff refactor Phase 0–1 (2026-08-02):** Deleted `src/config.ts` (zero importers) together with the `do_generate_config` generator in `scripts/build.sh` and its dead `PC_IP` preflight, and removed the 56-file untracked `src/v0-drafts/` (archived outside the repo first). Wrote [CLAUDE.md](../../CLAUDE.md) — layout, entry points, the TS↔Python RPC boundary, commands, conventions, refactor rules — kept distinct from [AGENTS.md](../../AGENTS.md) (MCP tooling) and `.cursorrules` (Cursor bootstrap). Fixed two stale Python tests that had been failing silently in the suite (`test_local_ollama_teardown` patched a `subprocess` import the module never had; `test_ollama_prompts_stream_instruction` asserted copy removed by `ff6547f`), so all four suites are now green. Recon persisted in [docs/audit/](../audit/). No behavior change.
- ★★ **Agent architecture snapshot fixes (2026-08-02):** `generateRpcMap` matched `/^\s+async def/` at any indentation, so four nested `async def runner()` local coroutines were published as RPC methods (59 entries for 55 real ones); now anchored to indent 4. Renamed `module-map.json` → `hotspots.json` (size ranking, not a dependency graph) and added `import-graph.json` — imports/importedBy for all 223 `src/` TS files with cycle and orphan detection, built dependency-free so the pre-commit hook stays fast (479 edges, 0 cycles, 0 orphans). Completed the `DOMAIN_KEYWORDS` taxonomy: all 55 RPC methods classify, none fall through to `other`. Files: `generate-architecture.mjs`, `validate-knowledge.mjs`, `sync-architecture-for-commit.mjs`, `packages/bonsai-mcp/src/server.ts`. Detail: [phase1-map-verification.md](../../../bonsAI-workshop/audit/phase1-map-verification.md).
- ★★ **RPC timeout wrapper coverage (2026-08-02):** `deckyCall.ts` exists so no RPC can hang the UI, but raw `call()` outnumbered it 29 to 24 — including every `save_settings`/`load_settings` site, which the wrapper's own docstring claimed to cover. Bounded calls now route through `callDeckyWithTimeout` (args move from spread into an array); four long-running calls stay unbounded with an inline reason. **Behavior change, not a pure refactor** — a hung backend now surfaces a timeout instead of waiting forever. On-Deck QA: **RPC-TIMEOUT-01** in [testing.md](../testing.md).
- ★★ **Code clarity remainder sweep (2026-07-30):** Headers on remaining `src/` hooks/utils/components/data/features/i18n`, all `py_modules/` services, `main.py` domain section labels, `refactor_helpers.py`, preview/styles entry files. Skipped per policy: `v0-drafts/`, `styles/sections/*` token dumps, `characterPlaceholderEmoticonGrids.ts`, generated `pluginVersion.ts`, `types.d.ts`. No behavior change.

### Release and distribution

- ★★ **Spoiler confidence chip (2026-08-07):** Show details context chip **Spoiler risk: low\|med\|high** on every Ask mode — heuristic from genre, mode, KB `section_type`, entity match, blended ~60% with optional closed `<bonsai-spoiler-risk>` model tag; transparency-only (no fencing change). Files: `spoiler_risk_service.py`, `transparency_service.py`, `game_ai_request.py`. Unit: `tests/test_spoiler_risk_service.py`. On-Deck QA: **SPOILER-RISK-CHIP-01** in [testing.md](../testing.md).
- ★★★★ **Spoiler constitution runtime encoding (2026-08-07):** Built-in title profiles (`low_narrative` / `protect_progression` / `unknown`), subtractive strategy-domain prompt policy (Strategy + Speed/Expert with strategy KB), consent unwraps all fences including history, risk chip uses inherent profile not genre. Files: `spoiler_title_profiles.py`, `spoilerTitleProfiles.ts`, `ollama_prompts.py`, `game_ai_request.py`, `unwrapAskedEntitySpoilerFences.ts`. Rulebook: [spoiler-constitution.md](../planning/spoiler-constitution.md). Unit: `test_spoiler_title_profiles.py`, `test_ollama_service.py`, `test_spoiler_risk_service.py`, `unwrapAskedEntitySpoilerFences.test.ts`. On-Deck: **CONST-SPOIL-01**, **CONST-SPOIL-CONSENT-01**, **CONST-SPOIL-SPEED-01** in [testing.md](../testing.md). Soft-omit / adjustable fencing remain Planned.
- ★ **Show details gates context chips + pre-Ask game context (2026-07-27):** Inline ladder mounts only while **Show details** is open; `ollamaContext` syncs from `Router.MainRunningApp` when not mid-Ask so the footer/banner is correct before send. Files: `MainTabChatTranscript.tsx`, `useBonsaiAskOrchestration.ts`. On-Deck QA: **CONTEXT-LADDER-01**, **GAME-CONTEXT-01**.
- ★ **Reply 2×2 column D-pad (2026-07-27):** Helpful↔Retry and Not really↔Show details via mount-time ref registry (`replyStopRegistry.ts`); Decky `document.querySelector` is unreliable for these stops. Files: `buildReplyActionsElement.tsx`, `BonsaiChatSecondaryButton.tsx`, `liveTurnFocusGraph.ts`. On-Deck QA: **MICRO-05**.
- ★★★ **Multi-language replies (2026-07-18):** Steam client `config.vdf` language drives Ask replies via hard system-prompt inject; About tab **Reply language** dropdown (`follow_system` / **Always English** / all Steam languages). Partial UI i18n for Ask status + high-traffic toasts (`src/i18n/`); preset chips stay English. Files: `reply_language_service.py`, `ollama_prompts.py`, `AboutReplyLanguageSection.tsx`, `useReplyLanguage.ts`. On-Deck QA: **LANG-01…03** in [testing.md](../testing.md).
- ★★★ **QAM tab strip layout (Bazzite / gamescope — 2026-07-08):** On **Bazzite Game Mode**, `.bonsai-scope` could collapse to **~80px**, tab body painted over LB/RB icons, and mount showed a thin left strip until pointer entry. **Fix:** `useQamPanelHeightGuard` locks scope to Steam QAM tab host height (~936px); `useTabStripBodyOffset` sets `--bonsai-tab-strip-reserve` after carousel settles; `bonsai-qam-strip-stable` chip margin tweak. **Rejected:** ResizeObserver on scroll content (runaway height); inner-wrapper `flex-column` + 40px `DialogButton` widths (vertical carousel stack). Files: `useQamPanelHeightGuard.ts`, `useTabStripBodyOffset.ts`, `scopeBase.ts`, `section-1.ts`, `section-3.ts`. On-Deck regression: **QAM-BAZZITE-01** in [testing.md](../testing.md).
- ★★ **D-pad scroll viewport (2026-07-17):** Controller D-pad could not reach the bottom or top of tab content (including LB/RB icons) after token streaming — `TabContentsScroll` grew with content (`scrollHeight === clientHeight`, `tabMax: 0`). **Fix:** `syncTabBodyViewportHeight` sets `--bonsai-tab-body-height`; durable scope lock via `--bonsai-qam-lock-height` + `.bonsai-qam-height-locked`; flex/overflow CSS on tabs chain; panel scroll order (step before focus graph when `scrollTop > 0`); geometry fallback in `chatPanelScroll.ts`. Files: `tabBodyViewport.ts`, `useQamPanelHeightGuard.ts`, `chatPanelScroll.ts`, `answerBubbleNavigation.ts`, `settingsPanelScroll.ts`, `scopeBase.ts`, `section-1.ts`, `section-3.ts`. On-Deck QA: **D-PAD-SCROLL-01** in [testing.md](../testing.md).
- ★★ **Voice STT session daemon (2026-07-17):** Session-scoped CPU-safe `whisper-server` on `127.0.0.1:18765` reuses one loaded model per mic recording (no per-pass `whisper-cli` spawn). **Install voice engine** now builds `whisper-cli` + `whisper-server`; existing CPU-safe installs get incremental server-only build. CLI fallback when server missing or health fails. `voice_whisper_daemon.py`, `voice_transcription_service.py`, `main.py`; tests `test_voice_whisper_daemon.py`. On-Deck QA: **VOICE-06**, **VOICE-07** in [testing.md](../testing.md).
- ★★★ **Reply ready toast (2026-07-17):** When any Ask completes (typed, mic-button STT) and bonsAI Main is not already visible, show a Decky **Reply ready** toast; tap opens QAM to Decky/bonsAI Main. Ask failure → error toast; cancel → no toast. Module-level `bonsaiAskCompletionWatch` keeps polling after QAM close unmounts `Content`; phase toasts replace prior via `bonsaiPhaseToast`. Files: `bonsaiPhaseToast.ts`, `bonsaiReplySurface.ts`, `bonsaiReplyReadyToast.ts`, `bonsaiAskCompletionWatch.ts`, `useBonsaiAskOrchestration.ts`, `index.tsx`. Unit: `bonsaiPhaseToast.test.ts`, `bonsaiReplyReadyToast.test.ts`, `bonsaiAskCompletionWatch.test.ts`. On-Deck QA: **REPLY-READY-01…05** in [testing.md](../testing.md).
- ★★★★ **Proton experiment journal + context chip ladder (2026-07-17):** Per-AppID Proton attempt timeline in `~/.bonsai/proton_experiment_journal.json`; Settings **Proton troubleshooting** editor + inject toggle; troubleshooting Asks stack **Proton logs → journal → KB**; Main-tab **F11 Option C** context chip ladder + session strip (replaces bottom Input handling panel / standalone model disclosure). Files: `proton_experiment_journal_service.py`, `transparency_service.py`, `ContextChipLadder.tsx`, `SessionContextStrip.tsx`, `ProtonExperimentJournalSection.tsx`, `game_ai_request.py`, `MainTabChatTranscript.tsx`. On-Deck QA: **PROTON-JOURNAL-01…04**, **CONTEXT-LADDER-01…03** in [testing.md](../testing.md). Design ref: [context-transparency-mockup.html](../../../bonsAI-workshop/demos/context-transparency-mockup.html).
- ★★ **Voice STT SIGILL fix (2026-07-07):** Mic capture worked but whisper never transcribed on Steam Deck — prebuilt podman `whisper-cli` hit illegal instruction during decode. Install now **compiles** CPU-safe ggml (`GGML_NATIVE=OFF`, AVX512 off) and pins podman image **digest**; readiness runs inference smoke test. **Tier 1 latency** (decode interval/window, poll, threads). Follow-up: [voice-input-follow-up.md](../../../bonsAI-workshop/archive/voice-input-follow-up.md). `voice_transcription_service.py`, `useVoiceTranscription.ts`; tests `test_voice_transcription_service.py`.
- ★★ **Clear all data — settings/permissions wipe fix (2026-07-06):** In-app **Clear all data** no longer restores pre-clear settings via modal session survival or a redundant post-clear `save_settings`. Backend wipe now clears the full `settings/` dir (voice assets, feedback log), always removes `~/.bonsai/cache`, and stops voice install tasks. Uninstall still leaves Decky data dirs by platform design — documented in [troubleshooting.md](../troubleshooting.md) §1b. Files: `bonsaiSessionSurvival.ts`, `index.tsx`, `SettingsTab.tsx`, `usePluginSettings.ts`, `plugin_data_reset.py`, `main.py`; tests `bonsaiSessionSurvival.test.ts`, `clearBonsaiBrowserStorage.test.ts`, `test_plugin_data_reset.py`.
- ★★ **Decky plugin release `.zip` (CI) + clean install proof:** [`.github/workflows/build-plugin-zip.yml`](../../.github/workflows/build-plugin-zip.yml) builds the shippable zip via Decky CLI on **`v*` tags** and **workflow_dispatch**; [`scripts/verify-decky-plugin-zip.sh`](../../scripts/verify-decky-plugin-zip.sh) enforces the same file layout as deploy (`main.py`, `refactor_helpers.py`, `py_modules/backend/services/`, `dist/`). Maintainer flow and versioning: [development.md](../development.md) → **Release (plugin zip)**. **QA log template:** [testing.md](../testing.md#regression-gates) §5 — run README-only path from **no Ollama yet**, then record Pass/Partial/Fail (human gate).
- ★★ **README — end-user install and usage:** [README.md](../../README.md) gives **plain, step-by-step** guidance for **(1)** installing **Ollama** (Deck vs PC, official download or repo helper scripts; firewall/`OLLAMA_HOST` in [troubleshooting.md](../troubleshooting.md)), **(2)** obtaining and installing the bonsAI plugin (**`.zip`** from e.g. GitHub Release, load in Decky Loader), **(3)** **using the app** (Decky/QAM, Ollama host/base URL in Settings, pull a model, Ask, optional permissions). Troubleshooting deep-dives remain in `docs/`, not the main path.

### First-run and prompts

- ★ **Beta Disclaimer Modal:** Show one-time experimental-software warning with risk acknowledgment and bug-report link.
- ★ **Suggested AI Prompts:** Show curated prompt presets, randomize initial suggestions, and generate contextual follow-ups after responses.
- ★ **Preset chip refresh (advice-first, 2026-04-24):** [`src/data/presets.ts`](../../src/data/presets.ts) `PRESET_PROMPTS` rephrased to advice-first questions; action wording only for strong shipped surfaces; `beta: true` chips preview roadmap items honestly. Content tuning only — no schema, RPC, or carousel logic change. See [CHANGELOG.md](../../CHANGELOG.md) § Changed.
- ★ **Preset chip expansion (2026-06-26):** Incremental strings for LAN/Ollama, Expert/voice, Steam Input; graduated stale beta labels; see [CHANGELOG.md](../../CHANGELOG.md) § Unreleased.
- ★ **Preset chip expansion — Wave 1 batch (2026-08-07):** Four prompts in `presets.ts` — Find LAN on Ollama tab, BonsAI quick-launch chord, two token-streaming beta strings; category keywords for `chord` / `quick-launch` / `token streaming` / `stream in`. Unit: `presets.test.ts`. On-Deck QA: **PRESET-EXPAND-W1-01** in [testing.md](../testing.md). Detail: [wave1.md](../../../bonsAI-workshop/archive/wave1.md).
- ★★★ **Session RAG preset chips (2026-07-18):** Main-tab carousel seeds ~30% RAG / ~70% static per slot when `use_local_knowledge_base` is on and corpus is installed — curtailed strategy (boss/dungeon) + compat prompts from offline KB for the running AppID; category-biased static follow-ups after Ask; reseed on AppID change and cold mount. Setup tip **Enable local knowledge base for better game tips** in static pool (sampled, not forced). `suggest_chip_candidates` + RPC `get_session_rag_chip_candidates`; `sessionRagComposer.ts`, `composePresetSeedsWithSessionRag.ts`, `useBonsaiAskOrchestration.ts`. Unit: `sessionRagComposer.test.ts`, `test_knowledge_base_service.py`. On-Deck QA: **SESSION-RAG-CHIPS** in [testing.md](../testing.md).
- ★★ **Prompt-testing MVP:** [testing.md](../testing.md#device-qa-runbook) (tiered run order) + [testing.md](../testing.md) (shipped-feature coverage, scenarios, Test Results) + optional frozen preset carousel (`TEMP_PRESET_CAROUSEL_FROZEN` / `TEMP_CAROUSEL_FROZEN_TEXTS` in `src/data/presets.ts`). **Status:** Refactored 2026-05-24; Tier 0–1 execution tracked in **In Progress**.
- ★★ **Input sanitizer lane (hybrid):** Deterministic Ask cleanup and conservative block before Ollama; default on; no Settings UI. Magic phrases `bonsai:disable-sanitize` / `bonsai:enable-sanitize` (exact whole message, trim + casefold) persist `input_sanitizer_user_disabled` via `save_settings` and return confirmation without calling the model. Backend `backend/services/input_sanitizer_service.py`, `main.py` (`ask_game_ai` / `start_background_game_ai`); frontend types and completion path in `src/index.tsx`; phrase constants in `src/data/inputSanitizerCommands.ts`.
- ★★★ **Input Handling Transparency Panel:** Main tab **Input handling (last Ask)** shows raw input, sanitizer path, system/user text sent to Ollama, model name, and raw vs final reply; **Run original** / **Copy JSON**. Optional Settings **Verbose Ask logging to Desktop notes** (`desktop_ask_verbose_logging`) appends full trace markdown to `bonsai-ask-trace-YYYY-MM-DD.md` when filesystem writes are allowed. Backend `get_input_transparency`, `_persist_input_transparency`, `append_desktop_ask_transparency_sync` in `desktop_note_service.py`; `main.py`; UI `MainTab.tsx`, `src/utils/inputTransparency.ts`.
- ★★★ **Thinking blurb during reply (2026-06-14):** While pending, users see one italic `thinking_summary` line (deterministic prep phases via `format_thinking_phase` / `_publish_thinking_phase`, plus model `<bonsai-status>` once streaming). Submit shows `Starting…` immediately with no duplicate Thinking AI bubble; `useSmoothStreamReveal` smooths token preview. Files: `bonsai_stream_tags.py`, `game_ai_request.py`, `main.py`, `ollama_prompts.py`, `useBonsaiAskOrchestration.ts`, `askThinkingPhases.ts`, `useSmoothStreamReveal.ts`, `MainTab.tsx`, `BonsaiChatFeedbackRow.tsx`.
- ★★★ **Playful thinking status lines (2026-06-14, ships with Thinking blurb):** At Ask start, `compose_thinking_blurb()` publishes prompt-woven pending copy (question snippet, game, attachments; strategy/TDP/troubleshooting template pools). **Character voice** adds witty/deadpan variants via `thinking_status_tone_for_preset` in `ai_character_service.py`.
- ★★ **Thinking phase copy polish (2026-06-27):** Mid-Ask `_publish_thinking_phase_key` lines stay prompt-woven — `format_thinking_phase()` accepts `question` and weaves snippet + game for proton/TDP/screenshot/build/retry phases (character variants preserved); redundant background `starting` publish removed. Files: `bonsai_stream_tags.py`, `main.py`, `game_ai_request.py`; tests `tests/test_bonsai_stream_tags.py`, `tests/test_background_partial_state.py`.
- ★★ **Always-sarcastic thinking blurb (2026-07-05):** Thinking status lines always use witty/deadpan copy (no Character Voice gate, no ~30% roll); streaming fallbacks and model `<bonsai-status>` prompt aligned; italic line stays visible during token preview and updates from backend/model tags. Client instant opener via `composeThinkingBlurb.ts`. Files: `bonsai_stream_tags.py`, `ollama_prompts.py`, `thinking_tiny_model_service.py`, `composeThinkingBlurb.ts`, `useBonsaiAskOrchestration.ts`, `MainTabChatTranscript.tsx`.
- ★★ **Thinking blurb copy refresh (2026-07-17):** Phase/intent-native witty and deadpan pools in `compose_thinking_blurb` / `format_thinking_phase` (no `Yeah,` / `Fine.` / `Oh joy` prefix farm); game-title lines only when a running title is set; emoji-only blurbs allowed; selection by `request_id` only (no elapsed-time rotation); client mirror in `composeThinkingBlurb.ts`; `<bonsai-status>` tone hint aligned in `ollama_prompts.py`. Tests: `composeThinkingBlurb.test.ts`, `tests/test_bonsai_stream_tags.py`. On-Deck QA: **THINKING-01…03**, **THINKING-COPY-01** in [testing.md](../testing.md).
- ★★★ **System prompt reorder + general-purpose assistant clause:** Shipped — `build_system_prompt` in [`py_modules/backend/services/ollama_service.py`](../../py_modules/backend/services/ollama_service.py) assembles the Ollama **system** message in layers: dynamic game/attachment/vision → identity + general-purpose clause → optional early context (e.g. Proton via `early_context_suffix` from `main.py`) → topic/mode injects → **TDP + ```json``` contract tail** last; `append_deck_tdp_sysfs_grounding` after that; AI character roleplay remains a **prefix** when enabled. Unit ordering tests in [`tests/test_ollama_service.py`](../../tests/test_ollama_service.py); maintainer notes in [testing.md](../testing.md) (**System message layer order**). **Still needs on-device / matrix validation:** use Input transparency to confirm layer order and quality on real Asks (Speed, Strategy, Ollama-host, TDP/read paths) — track in [testing.md](../testing.md) and [testing.md](../testing.md#regression-gates) as appropriate. RAG injection in-prompt remains future (see [archive/research/rag-sources-research.md](../../../bonsAI-workshop/archive/research/rag-sources-research.md)); **not in scope:** changing TDP/GPU JSON schema.

**Also counted in shipped baseline (not separate checklist lines above):** background prompt completion (V1); Linux Ollama compatibility.

### Connection, routing, diagnostics, and timeouts

- ★★★ **Offline intent packs (2026-06):** Bundled `deck-basics.json`, Settings **Search intent packs** section (`SettingsTabIntentPacksSection.tsx`, `useIntentPacks.ts`), RPC import/export/remove/enable; search merge via `intent_pack_service.py`. QA: [testing.md](../testing.md) **INTENT-PACKS** row.
- ★★★★ **RAG Deck query — on-Deck offline knowledge base (v1, 2026-07-12):** Optional downloadable strategy/compat corpus (~5 GB MVP) grounds Strategy and troubleshooting Asks via FTS5 pre-retrieval **prompt-splice** into `early_context_suffix` (not model tools). Maintainer build: `scripts/build_rag_db.py`; HF primary + GitHub mirror manifest; Model A consent (Ollama tab download + **Use local knowledge base** toggle). SoH→OoT alias in DB replaces hardcoded prompt rule. Files: `knowledge_base_service.py`, `knowledge_base_schema.py`, `rag_corpus_download_service.py`, `game_ai_request.py`, `KnowledgeBaseSection.tsx`, `OllamaTab.tsx`, `main.py`. Architecture: [knowledge-base.md](../knowledge-base.md). On-Deck QA: **KB-RETRIEVE** / **KB-SMOKE-02** → **Verified** (2026-07-27 DRG Survivor seed KB + Show details); **KB-DOWNLOAD** → **Partial** (Dev-tab seed; HF not published yet) in [testing.md](../testing.md).
- ★★★★ **RAG Deck query — hybrid vectors (Phase 2, 2026-07-28):** Maintainer `build_rag_db.py` bakes `section_vectors` via local `nomic-embed-text`; Strategy Asks FTS shortlist (N=30) → Ollama `/api/embed` query → cosine re-rank to mode `top_k`. Fallbacks: **Keyword search** when vectors/nomic missing; **Keyword search (embed unavailable)** on embed failure. Transparency chips: **Keyword + meaning** / **Keyword search**; Ollama tab soft hint when corpus has vectors but embed model missing (no auto-pull). Files: `ollama_embed_service.py`, `knowledge_base_service.py`, `transparency_service.py`, `KnowledgeBaseSection.tsx`, `main.py`. Compat hybrid deferred Phase 3. QA: **KB-SMOKE-04**–**07** Open in [testing.md](../testing.md).
- ★★★★ **RAG Deck query — compat hybrid + corpus maturity (Phase 3, 2026-07-29):** Schema v2 (`compat_patterns` + `platforms`, FTS5, `compat_pattern_vectors`); **124** shared troubleshooting tips (`data/kb/compat_patterns.json`) with hybrid FTS→`nomic-embed-text` re-rank on troubleshooting Asks; interim **11-title** strategy seed (`data/kb/strategy_seed.json`, 22 section cards). Show details **Source: shared troubleshooting tips** when compat domain attaches. Eval fixture `tests/fixtures/kb_eval_v0.json` (~25 queries). Files: `knowledge_base_schema.py`, `knowledge_base_service.py`, `build_rag_db.py`, `transparency_service.py`, `game_ai_request.py`. **Not** public HF (→ Phase 6 as of 2026-07-30 phasing). QA: **KB-SMOKE-07**–**10**, **KB-EVAL-01** Open in [testing.md](../testing.md).
- ★★★★ **RAG Deck query — public publish (Phase 6, closed 2026-08-16):** First public versioned corpus, published on both channels and verified on a real Deck end to end. **Legal:** scrub DONE 2026-08-09 (plan 15, Stages 1–5); **D20** (2026-08-14) reopened D19b to include ShareAlike sources, so the corpus ships as one **CC BY-SA 4.0** work. **Tooling:** `scripts/publish_corpus.py` (licence gate + manifest self-consistency check), `tests/test_rag_corpus_download.py` (10 tests — the download path had zero coverage before), stable `qd313` HF/GitHub addresses in `knowledge_base_schema.py`, UI copy corrected (dev-only placeholder text removed, the "~5 GB" claim fixed — the real corpus is ~1 MB). Fixed along the way: a live repo-identity hole (stale `cantcurecancer` username used at runtime by the manifest fetch and the Pull Models overlay), a Windows `os.statvfs` crash in the download path, and a cancel-state bug where cancelling orphaned the running task's progress reference. **Published:** HF dataset `qd313/bonsai-knowledge-base` + GitHub release `knowledge-base-v1`, first push 2026-08-14 (`2026.08.14`, sha `081af237…`, 758507 bytes), point release **`2026.08.16`** (sha `34bff336…`, 758502 bytes) — schema v3, 13 games / 117 sections / 124 compat tips, all vectors populated. **Reproducibility fixed 2026-08-15:** `_seed_strategy_corpus` stamped `crawled = _utc_now()` into the 58 maintainer-authored rows, so every rebuild changed `db_sha256` (three 2026-08-14 builds gave 758505 / 758506 / 758507 bytes). Those rows were never crawled and the attribution generator already skips url-less rows, so the stamp had no consumer — it now writes empty, and a row citing a `source_url` without a `crawled_at` fails the build rather than being silently backdated. Two consecutive builds now produce an identical `db_sha256` (`019acc7c…`); guarded by `tests/test_build_rag_reproducible.py`. The `2026.08.14` artifact predated that fix and could not be rebuilt from source, which is why the maintainer took the version bump. **Verified on Deck:** 2026-08-15 backend (live HF download passes the sha gate, GitHub mirror failover returns the same version and sha, retrieval 7/7 with the hybrid path live at ~60 ms embed, cross-game leak guard holding, **KB-ATTRIB-02** Verified); 2026-08-16 UI half (build `6329577`, run against a Deck still holding `2026.08.14` so the version-compare Update was genuine — Update → progress row → `2026.08.16`, second Update correctly a no-op, Remove → storage picker → first install, Strategy Ask attaches cards; the SD-card storage option was exercised as a side effect and both installs *and* serves retrieval). **KB-SMOKE-01 / KB-DOWNLOAD Verified — Phase 6 exits.** One row does **not** come with it: **KB-CANCEL-01** is not testable as written (a 758 KB corpus installs in ~0.9 s and leaves no cancel window) and stays in [Verify](../roadmap.md#verify). [knowledge-base.md](../knowledge-base.md) § Phase 6 / Source attribution.
- ★★★★ **RAG retrieval quality remediation (PR1 + PR2, 2026-08-09):** PR1 replaced cosine-only re-rank with RRF, added BM25 floor / column weights / stopwords / schema v3 prefixes. PR2 deepened the seed to **13 titles / 119 sections**, shipped the hybrid kill-switch and D16 compat topic router, signed off `kb_eval_v2` (221 queries / 140 labeled), and ran the three-way bake-off. Holdout top-3: keyword 83.3% vs RRF 80.6% — **no separation**; equal RRF weights and loose floor locked. Report: [kb-retrieval-pr2-bakeoff-2026-08-09.md](../../../bonsAI-workshop/archive/research/kb-retrieval-pr2-bakeoff-2026-08-09.md). Plan: [rag-retrieval-quality-remediation-implementation-plan.md](../../../bonsAI-workshop/archive/rag-retrieval-quality-remediation-implementation-plan.md). QA: **KB-EVAL-02** Verified (PC); on-Deck hybrid engagement still **KB-RRF-01**.
** New **Ollama** LB/RB tab (outline llama icon) between Main and Settings consolidates **Where AI runs**, response verification, connection timeouts/keep-alive, and **Models & routing** → **Open AI models…** fullscreen hub with **Policy**, **Browse & pull**, and **Advanced** chips (tier selection, pull table, Tier 3 unlock / high-VRAM fallbacks). Removed scattered controls from Permissions (model policy), Settings (connection block), and Developer (verify + tuning + routing). Implemented in `src/components/OllamaTab.tsx`, `OllamaWhereAiRunsSection.tsx`, `OllamaModelsHubModal.tsx`, `ModelPolicyTierPanel.tsx`, `ModelRoutingAdvancedPanel.tsx`; tab wiring in `src/index.tsx`.
- ★★★★ **UI scale profiles (Handheld / Desktop / Couch):** Settings **UI scale** — **Adjust UI automatically** (default) classifies from QAM viewport width + internal/external display heuristics; manual snap slider (Handheld · Desktop · Couch) behind toggle; **Apply UI scale** soft-reloads panels. Scoped `--bonsai-ui-scale` on `.bonsai-scope` + modal bridge; merges former **10-foot readability slider** and **Couch 10-foot UI profile** roadmap items. `src/data/uiScaleProfile.ts`, `src/hooks/useUiScaleProfile.ts`, `SettingsTabUiScaleSection.tsx`, `bonsaiScopeStylesheet.ts`, `settings_service.py`.
- ★★ **Ollama Network Routing Fix:** Route frontend requests through Decky backend (`call("ask_game_ai", ...)`) to resolve cross-origin failures.
- ★★ **Deck and PC Connection Settings:** Add connection-focused settings including visible Deck IP and PC IP management.
- ★★ **Diagnostic, Latency, and Timeout Warnings:** Return `elapsed_seconds`, show slow-response warnings, and enforce backend timeout messaging.
- ★★ **Configurable Latency and Timeout Controls:** Persisted warning + timeout in `settings.json`; Settings Connection uses one Steam `SliderField` for hard timeout with a visible soft-warning readout (`ConnectionTimeoutSlider.tsx`), and ordering is reconciled on load/updates.
- ★★ **Ollama model VRAM retention (`keep_alive`):** Persisted `ollama_keep_alive` with fixed preset durations (default **5 minutes**); Settings → Connection `OllamaKeepAliveSlider.tsx`; value passed on each Ask through `main.py` into `backend/services/ollama_service.py`. `settings_service.py`, `settingsAndResponse.ts`.
- ★ **Caveman reply style** (2026-08-09): Ollama **Reply style** slider is now **Caveman / Balanced / Detailed** (replaces **Short**). Caveman injects caveman-skill **full** prose coaching (terse, accurate, no fluff); **Balanced** still injects nothing; **Detailed** unchanged. When AI character roleplay is on, Caveman coaching is skipped so character voice wins. Legacy `reply_verbosity: "short"` migrates to `"caveman"` on load (TS + Python). Files: `replyVerbosity.ts`, `OllamaReplyVerbositySlider.tsx`, `bonsaiSettingsNormalizers.ts`, `settings_service.py`, `ollama_prompts.py`. Unit: `settingsContracts.test.ts`, `test_settings_service.py`, `test_ollama_service.py`. On-Deck QA: **REPLY-VERB-01** in [testing.md](../testing.md).
- ★★★ **Reply verbosity inject (2026-07-17):** Global **Reply style** slider on the **Ollama** tab (Short / Balanced / Detailed); **Balanced** = no inject (legacy behavior). Short and Detailed append coaching blocks in `build_system_prompt` (`ollama_prompts.py`) after topic/mode injects, before TDP tail; structural fences and triple-resolution graphics injects unchanged. Input transparency shows `reply_verbosity` on each Ask. `reply_verbosity` in `settings.json`; `OllamaReplyVerbositySlider.tsx`, `replyVerbosity.ts`, `ollama_ask_service.py`, `transparency_service.py`. On-Deck QA: **REPLY-VERB-01** in [testing.md](../testing.md). **Wake-word (deferred):** Global verbosity applies to wake Asks; no forced-Short override in v1. Optional per-context brevity (e.g. hands-free → Short) tracked under **Wake-word listening** — not a dependency for this ship. **Superseded for Short label/coaching by Caveman reply style (2026-08-09).**
- ★★★ **[Local/runtime] Default off + onboarding:** When `ollama_local_on_deck` is absent from persisted settings, default **`false`** (LAN PC host field applies); explicit **`true`** / **`false`** in JSON unchanged. Global beta modal warns LAN-hosted Ollama is typically faster than on-device inference and that heavy VRAM use may crash games (**use at your own risk**). **`bonsai:local-runtime-beta-dismissed-v1`** **`ConfirmModal`** when the user enables **Ollama on Deck** (optional local routing); Starter/Connection Tier-1 essentials per `TIER1_ESSENTIALS_PULL_TAGS` (then in `refactor_helpers.py`, a re-export shim deleted in `666e3e3`). **Clear all plugin data** resets flags and storage keys. Connection **Test** to localhost may **`systemctl --user`** / **`ollama serve`** wake the listener (`recover_loopback_ollama_listening`, **`main.py`**). `settings_service.py`, `settingsAndResponse.ts`, `src/index.tsx`, `py_modules/backend/services/local_ollama_setup_service.py`.
- ★★★ **Deck essentials model simplification (2026-06-15):** One-model defaults — Tier 1 `qwen2.5vl:3b`, optional Tier 2 `gemma4:e2b-it-qat`; shortened routing chains; Pull Models **Essentials only** default; removed 11-model “full Tier-1” setup; **Clear all data** purges local Ollama when **Ollama on this Deck** was on. `refactor_helpers.py`, `pullModelCatalog.ts`, `OllamaWhereAiRunsSection.tsx`, `local_ollama_teardown_service.py`, `docs/troubleshooting.md`.
- ★★ **LAN Ollama discovery (mDNS, opt-in):** **Ollama** tab **Find LAN** browses `_ollama._tcp.local` only (user-confirmed; no subnet scan). `ollama_mdns_discovery_service.py`, `discover_mdns_ollama_hosts` RPC, `OllamaWhereAiRunsSection.tsx`. Requires Avahi/Bonjour publish on the Ollama host — [troubleshooting.md](../troubleshooting.md) § Find Ollama on LAN.
- ★★★ **Named Ollama hosts (quick switch, K):** Save up to **4** labeled LAN base URLs (`named_ollama_hosts`); one-tap switch chips on the **Ollama** tab when **Ollama on this Deck** is off. **Save current PC address as quick host** button. `OllamaWhereAiRunsSection.tsx`, `settings_service.py`, `settingsAndResponse.ts`.
- ★★ **Maintainer automation:** Vitest headless Decky harness (`src/test-harness/`), `watch-deploy` scripts, prepare-only `pnpm run version:bump`, Cursor skill `.cursor/skills/bonsai-deck-dev-loop/`. [development.md](../development.md).
- ★★ **Local Ollama update + saved LAN IP fix:** Settings → Connection adds **Update Ollama & Models** when **Ollama on this Deck** is on — re-runs the official installer, then re-pulls each tag from local `/api/tags` (no-op model step if none installed). Ask no longer overwrites `bonsai:pc-ip` with `127.0.0.1:11434` while local routing is active, so toggling local off restores the LAN host. `update_installed` profile in `refactor_helpers.py`, `local_ollama_setup_service.py` (`list_installed_ollama_tags`), `SettingsTab.tsx`, `src/utils/persistOllamaIp.ts`, `src/index.tsx`.

### Tabs, icons, and unified ask flow

- ★★ **Iconography Pass (Tabs + Plugin + Ask Button):** Add icons to all tabs (bonsAI bonsai-tree icon, Settings gear, Debug bug, About unchanged), switch plugin icon to bonsai SVG, and show the stock diamond beside `Ask` text.
- ★★ **Persist Last Question and Answer:** Restore prior session state when reopening QAM via Decky settings storage.
- ★★ **Unified Search + Ask Input:** Merge settings search and AI question entry into one shared input flow.
- ★ **Preset Chip Fade Opt-Out:** Settings `ToggleField` **Preset chip fade animation** (persisted `preset_chip_fade_animation_enabled`, default on). When off, main-tab suggestion chips stay opaque and rotate prompts without opacity transitions; post-Ask re-seed unchanged. `PresetAnimatedChips.tsx`, `MainTab.tsx`, `settingsAndResponse.ts`, `settings_service.py`.
- ★★★ **Preset carousel scroll + slide (2026-05-20):** Developer → **carousel** mode: slower auto-advance (~5.8s), `translateY` slide animation, D-pad scrollable history (~12 items), soft contextual re-seed after Ask, `React.memo` on chips, inject-row placeholder during Ask. `src/features/preset-carousel/carouselState.ts`, `MainTabPresetAnimatedChips.tsx`, `bonsaiScopeStylesheet.ts`, `MainTab.tsx`.
- ★★ **Gemma Pull Models + routing parity (2026-05-20):** Browse models adds `gemma4:4b` / `gemma4:2b`; Tier 2 fallbacks try `gemma3:4b` and catalog Gemma tags before `:latest`; HTTP 404 advances to next model. `pullModelCatalog.ts`, `refactor_helpers.py`, `main.py`, `docs/troubleshooting.md`.
- ★★★ **Living Pull Models catalog (2026-06-11):** Bundled `pullModelCatalog.ts` merged with remote `data/pull-model-catalog-overlay.json` on **Update AI & models** completion and Pull Models **↻** refresh; disk cache `~/.bonsai/cache`; picker-only (routing chains unchanged until plugin release). `pull_model_catalog_service.py`, `mergePullModelCatalog.ts`, `PullModelsModal.tsx`, `OllamaWhereAiRunsSection.tsx`.
- ★★★ **Mode selector (main screen):** Persisted `ask_mode` (`speed` / `strategy` / `expert`, UI labels Speed / Strategy / Expert). Compact outline control (green / bronze / gold) on the unified input strip, left of mic/stop, opens an anchored popover menu to change mode (no layout reflow); D-pad focus order is text field → mode → mic/stop. Backend orders Ollama model fallbacks per mode in `refactor_helpers.py`; `start_background_game_ai` includes `ask_mode`. `src/data/askMode.ts`, `src/components/AskModeMenuPopover.tsx`, `MainTab.tsx`, `index.tsx`, `settingsAndResponse.ts`, `settings_service.py`, `main.py`. Legacy `"deep"` migrates to `"expert"` on load (2026-06-26).
- ★★★★★ **Whisper voice Ask (Deck STT, 2026-06-11):** Local speech-to-text into the unified Ask input via the mic button. Backend PipeWire/Pulse/ALSA capture (`voice_transcription_service.py`), rolling-window **whisper.cpp** interim transcription, poll-based status RPCs (`start_voice_transcription`, `stop_voice_transcription`, `get_voice_transcription_status`). **Permission:** `microphone_access` toggle in **Permissions** tab (default off; not legacy-grandfathered). **Settings → Voice input:** `tiny.en` / `base.en` model selector + GGUF download (`install_voice_engine`). Bundle `bin/whisper-cli` on device (see `bin/README.md`). Audio in-memory only; transparency route `voice.transcribe`. Files: `main.py`, `src/hooks/useVoiceTranscription.ts`, `VoiceInputSettingsSection.tsx`, `PermissionsTab.tsx`, `MainTab.tsx`.
- ★★★★ **Strategy Guide prompt path (beta):** Shipped — **Strategy Guide** in prompts and tooling is the same path as **`ask_mode: strategy`** (main-tab label **Strategy**). Strategy presets can switch Ask mode; strategy-specific placeholder (“describe the level / boss / puzzle”); **`STRATEGY GUIDE MODE`** scaffolding and branch-picker contract in `backend/services/ollama_service.py` + `backend/services/strategy_guide_parse.py`; follow-up UX in `src/index.tsx`, `MainTab.tsx`, `src/data/presets.ts`, `src/data/strategyGuideFollowup.ts`; character framing in `ai_character_service.py` when roleplay is on. Optional cheat / shortcut guidance when the user asks; Steam Input-aware copy where relevant. Regression notes: [testing.md](../testing.md) § Strategy Guide. **Not in scope:** perfect walkthroughs for every title.
- ★★★ **Ask thread accordion (2026-06-14):** Main-tab transcript uses one **accordion row per turn** — collapsed title is a truncated question (`buildCollapsedTurnTitle`); OK expands **full AI answer only** inline; exactly one turn open (`expandedTurnKey` in `useBonsaiAskOrchestration.ts`). Removed detached question chips + shared AI bubble and **Next message** navigation. **Spoilers:** removed main-tab **Spoilers OK for this Ask** and Settings **Open spoilers after I opt in**; masking is controlled only by **Hide spoilers until I tap** (`strategy_spoiler_masking_enabled`); darker tap-to-reveal styling on `.bonsai-spoiler-reveal-target`. Files: `BonsaiChatTurnRow.tsx`, `MainTab.tsx`, `chatTurnTitle.ts`, `bonsaiScopeStylesheet.ts`.
- ★★ **Retry same prompt (regenerate, B):** **Retry same prompt** on a completed reply re-submits the last sanitized Ask without retyping. `onRetryLastResponse` in `useBonsaiAskOrchestration.ts`, `BonsaiChatReplyActions.tsx`, `buildReplyActionsElement.tsx`, `MainTab.tsx`.
- ★★★ **Per-turn local feedback (thumbs, S):** Compact **Was this helpful?** row with thumbs up/down under AI replies; `save_ask_feedback` RPC in `main.py`; shared `.bonsai-chat-secondary-btn` chrome with Retry and Show details. Shipped 2026-06-14. `BonsaiChatReplyActions.tsx`, `MainTab.tsx`.
- ★★★★ **User-owned model routing pickers (text + vision, 2026-07-17):** Fullscreen **Set text/vision model try order…** modals on the **Ollama** tab; `text_model_routing_order` / `vision_model_routing_order` in settings; runtime `resolve_routing_order` + host fallback tail; high-VRAM toggle grays/skips inactive tags; pull/delete hooks merge/remove tags. `ModelRoutingOrderModal.tsx`, `ollama_routing.py`, `OllamaTab.tsx`, `settings_service.py`.
- ★★★ **Reply micro-actions (follow-up chips, 2026-07-17):** Live-reply chip rows (**Bad information**, **Misidentified game/problem**, **Too long**, **Too short**) autofill the Ask field + arm follow-up on Send (parent Q+A context, preferred model pin). Thumbs + chips disable during in-flight Ask; one chip per reply. `buildReplyActionsElement.tsx`, `useBonsaiAskOrchestration.ts`, `replyMicroActions.ts`, `game_ai_request.py`, `ollama_prompts.py`.
- ★★★★ **Strategy Guide safety and spoilers:** Shipped — spoiler-minimized default and `bonsai-spoiler` fenced blocks in the strategy system prompt; phrase-match consent on sanitized user text; Settings → **Story spoilers (Strategy mode)** → **Hide spoilers until I tap**; tap-to-reveal in `MainTabBonsaiAiMarkdownChunk.tsx`. **`settings.json`:** `strategy_spoiler_masking_enabled` (legacy `strategy_spoiler_auto_reveal_after_consent` ignored on save). **Not in scope:** hard model guarantees. **Testing:** [testing.md](../testing.md) § **Spoiler Policy and Consent**.
- ★★★★★ **Strategy checklist (Strategy Guide chats):** Shipped — follow-up turns emit `bonsai-strategy-checklist` JSON fence; interactive `ToggleField` rows in `StrategyChecklistPanel.tsx`; progress synced into subsequent Strategy asks via `strategy_checklist_state`; per-game persistence in `strategy_checklist_session.json` (`get/save/clear_strategy_checklist_session` RPC). Cleared on Reset session cache, Clear all plugin data, leaving Strategy mode, or new first-turn Strategy ask. **Testing:** [testing.md](../testing.md) § Strategy depth (`STRATEGY-CHECKLIST`).
- ★★ **Debug tab opt-in (Settings):** Persisted `show_debug_tab` (default **false**); **Debug** omitted from the tab strip until **Show Debug tab** is enabled in Settings; safe tab switch when turning the toggle off while on **Debug**. `src/index.tsx`, `settings_service.py`, `settingsAndResponse.ts`.
- ★★ **Settings tab trim:** **Trim the fat** on Settings: fewer simultaneous controls per view, clearer `PanelSection` grouping, progressive disclosure, shorter helper copy on toggles and sliders; dedicated Settings composition (`SettingsTab.tsx` and related controls).
- ★★★ **Reset session cache (app state):** Settings → Advanced **Reset session cache…** with confirm modal; `resetPluginSession()` clears in-memory unified search, reply, thread, transparency, branch picker, attachments, and timers. Does **not** change persisted `settings.json`, host Ollama history, or screenshot files. `src/index.tsx`.
- ★★★★★★ **Token stream replies — live markdown (2026-07-15):** Developer tab **Token streaming (experimental)** now renders **progressive markdown** in one live bubble (R2: frozen closed blocks + live tail), not plain text. **S1:** incomplete `bonsai-spoiler` fences show a mask only — no body leak mid-stream. **F2:** open code fences show pulse + spinner (2s) until close, then ~3× smooth reveal burst. **T3** handoff: snap smooth reveal, then terminal chunk split + banners (policy may change). Stop keeps partial text. Files: `streamMarkdownPrepare.ts`, `buildAnswerBubbleElement.tsx`, `StreamFenceWaitChip.tsx`, `useSmoothStreamReveal.ts`, `useBonsaiAskOrchestration.ts`, `main.py` (abort partial), `section-6.ts`. **Testing:** [testing.md](../testing.md) § Token streaming (STREAM-01…10). Phase 1 transport unchanged ([CHANGELOG.md](../../CHANGELOG.md) **0.4.0**).

**Baseline index:** preset carousel and transition UX (Phase 1 — fade/hold; manual arrows deferred).

### AI-assisted power and long-response UX

- ★★★ **TDP Automation via AI Output:** Parse AI recommendations and apply constrained TDP values through safe sysfs write paths.
- ★★★ **QAMP Reflection (Phase 1 — Safe Default):** After a sysfs TDP apply, the main tab shows an explicit **TDP nW** confirmation plus re-open **QAM → Performance** guidance (`formatAppliedTuningBannerText` / `buildResponseText` in `src/utils/settingsAndResponse.ts` (a re-export barrel deleted in `2156441`), [src/components/MainTab.tsx](../../src/components/MainTab.tsx)). GPU MHz from the model is labeled **recommendation only** (not written in sysfs in this build). On-Deck QAMP / restart checks: [testing.md](../testing.md) § QAMP Verification. **Phase 2** (Steam profile / experimental opt-in) remains in [Planned](#long-term) — *blocked until explicitly scoped*.
- ★★★ **D-pad Response Scrolling:** Split long responses into focusable chunks for controller-first navigation.

### Steam Input

- ★★★★★ **Steam Input Jump (Phase 1):** Debug tab jump to per-game controller config via `steam://controllerconfig/{appId}` (`SteamClient.URL.ExecuteSteamURL`), versioned lexicon in `src/data/steam-input-lexicon.ts`, helper in `src/utils/steamInputJump.ts`. Documented in [archive/research/steam-input-research.md](../../../bonsAI-workshop/archive/research/steam-input-research.md). **Phase 2+** (indexed search, full catalog, ranked results) is **not** planned to continue.
- ★★ **Global quick-launch macro (documentation + verification checklist):** Guide-chord path QAM → Decky → bonsAI with **Fire Start Delay** and per-user rail depth documented in [troubleshooting.md](../troubleshooting.md) §5; [README.md](../../README.md) quick-launch blurb. **Archived from Planned (2026-07-30):** cool for power users, **not worth further product effort** for casual users — refresh only if Steam/Decky QAM layout changes or **Native QAM shortcut tile** lands.
- ★ **Shortcut setup keywords (Ask, no Ollama):** `bonsai:shortcut-setup-deck` and `bonsai:shortcut-setup-stadia` typed in Ask (optional leading `/`); `backend/services/shortcut_setup_commands.py`; response + optional **Open Controller settings**; documented in [troubleshooting.md](../troubleshooting.md) §5 and [testing.md](../testing.md). **Not in scope:** auto-writing Steam Input / VDF (see [archive/research/steam-input-research.md](../../../bonsAI-workshop/archive/research/steam-input-research.md)).
- ★★ **VAC / ban lookup (Phase 1 — Ask command) — complete:** `bonsai:vac-check` with user-supplied 64-bit SteamIDs or `/profiles/765…` URLs; Steam **GetPlayerBans** via `backend/services/steam_vac_service.py`, `vac_check_commands.py`; Permission **`steam_web_api`** (default off; legacy grandfather leaves it off); Settings **Steam Web API key**; TTL cache; disclaimer that results are account-level, not opponent attribution. README + optional preset chip. **Phase 2** (live opponent IDs) remains in [Planned](#long-term). **On-device QA:** Phase 1 is **not** fully covered in the matrices until someone runs [testing.md](../testing.md) § **VAC / Steam ban lookup (`bonsai:vac-check`)** and records Pass / Partial / Fail + build id; optional smoke row in [testing.md](../testing.md#regression-gates) § **Permissions**.

### About tab and main surface polish

- ★ **Built on Ollama Link (About Tab):** “Built on Ollama” button in About opens `https://github.com/ollama/ollama` via `Navigation.NavigateToExternalWeb` (toast fallback), wired from `OLLAMA_UPSTREAM_REPO_URL` in `src/index.tsx` and `src/components/AboutTab.tsx`.
- ★★ **Search Surface Glass Pass (Unified Input):** Glass-style unified search field and ask bar (~25% fill, blur, light edge), 50% opacity on corner action icons, dynamic height for the input shell from wrapped text, AI answer chunks use matching glass instead of near-black panels.

### Desktop notes (Game Mode → Desktop)

- ★★★ **Desktop app activity logging (opt-in):** Settings → Advanced **App activity logging to Desktop** (`desktop_app_log_level`: off / default / verbose; default off). With Filesystem writes, summary or detailed events append to `~/Desktop/bonsAI_logs/bonsai-app-YYYY-MM-DD.log`. Backend `_maybe_app_log`, RPC `append_app_log`, redaction in `desktop_note_service.py`; frontend `src/utils/appDesktopLog.ts`. Folder rename: all Desktop writes now use `bonsAI_logs` (was `BonsAI_notes`; manual rename for existing folders).
- ★★★ **Desktop Mode Debug Note Save (Steam Deck, V1):** After a successful ask, **Save to Desktop note…** on the main tab opens a consent + name dialog; append-only writes to `~/Desktop/bonsAI_logs/<name>.md` with UTC timestamps and Q+A (`append_desktop_debug_note` in `main.py`, `backend/services/desktop_note_service.py`, `DesktopNoteSaveModal` + `MainTab` in `src/`).
- ★★★ **Desktop Mode Debug Note Save — Daily chat auto-save (V2):** Settings tab toggle (`desktop_debug_note_auto_save`, default off). When enabled with Filesystem writes, each **Ask** and each **AI response** append to `~/Desktop/bonsAI_logs/bonsai-chat-YYYY-MM-DD.md` (UTC calendar day); Ask entries list attached screenshot paths. Backend `append_desktop_chat_event`; `src/index.tsx` Settings + ask/response hooks.

### Permissions and capability gating

- ★★★ **Kids master lock (2026-08-09):** When Steam reports parental controls locked, session-forces all `CAPABILITY_KEYS` deny via `capability_enabled` + greys Permissions toggles without mutating stored prefs. Ask / local Ollama / offline KB keep working. `steamParental.ts`, `useKidsLock.ts`, RPC `set_kids_lock_state`, `PermissionsTab` banner. On-Deck QA Open: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-REGRESS-01** in [testing.md](../testing.md). Research [08](../../../bonsAI-workshop/archive/08-kids-master-lock-feasibility.md); plan [14](../../../bonsAI-workshop/archive/14-kids-master-lock-implementation-plan.md).
- ★★★★ **Capability Permission Center (User-Controlled Access):** Permissions tab (lock icon, same title scale as other tabs) with toggles for filesystem writes, hardware control (TDP apply), media library access (screenshot attach), Steam/Proton log read (troubleshooting Ask excerpts), **Steam Web API** (outbound GetPlayerBans for `bonsai:vac-check`), and external/Steam navigation (About links, Debug Steam Input jump). Persisted `settings.json` `capabilities`; new installs default OFF; legacy installs without a `capabilities` block are grandfathered ON until saved (**Steam Web API** stays off in that path). Backend enforces gates on `append_desktop_debug_note`, `append_desktop_chat_event`, `list_recent_screenshots`, ask-with-attachments, TDP apply, `capture_screenshot`, bounded reads for Proton/log attachment when enabled, and Steam ban lookups when enabled. Files: `backend/services/capabilities.py`, `PermissionsTab`, `main.py`, `src/utils/settingsAndResponse.ts`.
- ★★★ **Debugging and Proton log analysis:** Settings → Advanced **Attach Proton logs when troubleshooting** (`attach_proton_logs_when_troubleshooting`) plus Permissions **Steam / Proton log read** (`steam_logs_read`). On Linux, when the sanitized question matches the troubleshooting heuristic and a running AppID is present, the backend attaches bounded tails from `~/steam-<appid>.log` (typical with `PROTON_LOG=1`) and shallow `steamapps/compatdata/<appid>/*.log` files into the **system** prompt before roleplay prefixing (`backend/services/proton_troubleshooting_logs.py`, `backend/services/game_ai_request.py`, `main.py`). Main **Input handling** shows excerpt/notes. Does **not** enable Proton logging automatically. **On-device QA:** not yet exercised in the prompt matrix — follow [testing.md](../testing.md) § **Proton / Steam log attachment (QA)**; optional Permissions smoke row in [testing.md](../testing.md#regression-gates) § Permissions.
- ★★★★ **Model policy tiers + disclosure UX:** Persisted `model_policy_tier` / `model_policy_non_foss_unlocked` and related allow-high-VRAM flag; Settings **Model policy** (tier chips, unlock flow, README link); backend `backend/services/model_policy.py` classifies model tags and enforces tier when selecting fallbacks; successful replies can include **Model source disclosure** on Main. `src/data/modelPolicy.ts`, `MainTab.tsx`, `src/utils/inputTransparency.ts`, `main.py`, [README.md](../../README.md) § Model policy tiers.

**Baseline index:** global screenshots and vision (V1) — multimodal attach; uses media-related capability paths.

### Character voice roleplay

- ★★★ **Character Voice Roleplay Mode (Opt-In):** Default-off **AI character** in Settings (small caps label); fullscreen `CharacterPickerModal` with per–work-title groups, **Random** toggle, custom line, OK/Cancel; unique pixel emoticons; main-tab glass avatar opens picker; backend `ai_character_service.build_roleplay_system_suffix` appends roleplay instructions to the Ollama system prompt. `src/data/characterCatalog.ts`, `src/components/CharacterPickerModal.tsx`, `main.py`, `settings.json` fields `ai_character_*`.
- ★★ **Character Accent Intensity Levels (Doom-Style Copy):** Settings **Accent intensity** horizontal chips (`subtle` / `balanced` / `heavy` / `unleashed`, default `balanced`) when AI characters are on; Doom-difficulty–flavored short labels and helper copy. Persisted `ai_character_accent_intensity`; `build_roleplay_system_suffix` varies dialect/accent strength for presets, random, and custom paths without changing TDP/JSON policy. `src/data/aiCharacterAccentIntensity.ts`, `src/index.tsx`, `backend/services/ai_character_service.py`, `settings_service.py`, `settingsAndResponse.ts`.
- ★★ **Running-game character suggestions (AI picker):** On `CharacterPickerModal` open, read `Router.MainRunningApp`, resolve 1–3 catalog presets via `src/utils/runningGameCharacterSuggestions.ts` (Steam AppID map + normalized title match + TF2 merge), show **Playing:** headline and suggestion row with `CharacterRoleplayEmoticon`; async after first paint with delayed spinner (~160 ms); D-pad links Random, suggestions, column 0, and custom field.
- ★★ **Random character “?” avatar (picker + main):** When **Random** is on, picker tile, main-tab glass avatar, and related summary chips use a single **“?”** affordance. `CharacterRoleplayEmoticon.tsx`, `CharacterPickerModal.tsx`, `MainTab.tsx`.
- ★★★ **Character-derived UI accent theme (preset-selected):** With AI character on and a fixed catalog preset (not Random / not custom), accent tokens follow `src/data/characterUiAccent.ts` and catalog-driven colors; **AI character off**, **Random**, and **Custom** stay bonsAI forest green. `src/index.tsx` scoped CSS / token wiring, `MainTab.tsx`, `CharacterPickerModal.tsx`.
- ★★★★ **Pyro talent-manager easter egg (hidden preset):** With AI character on and resolved voice **Pyro** (`tf2_pyro`, fixed picker or Random), replies use a Hollywood-style talent-manager parody (Ari Gold–style archetype only—not in-universe Pyro speech, no likeness claims). **Two tiers:** at **Subtle/Balanced** accent the manager stays smarmy but **helpful** (OSS-angled carousel tips); at **Heavy/Nightmare** accent the same unlock becomes a **worthless asshole AI**—mocking replies, deliberately bad Deck/game advice, never admits failure—while the backend **never applies TDP/hardware** from those replies (even if the model emits JSON). Some successful Asks attach structured **`preset_carousel_inject`** so Main shows an extra orange-outlined suggestion chip **beside** the three-slot carousel—the inject chip does not use `PRESET_CAROUSEL_ACTIVE_MS` and stays focusable after the trio may rest. Clears on the next Ask or **Reset session cache**. `backend/services/ai_character_service.py` (`build_roleplay_system_suffix_meta`, tips), `main.py` (`ask_ollama`), `game_ai_request.py`, `MainTab.tsx`, `bonsaiScopeStylesheet.ts`. [archive/research/voice-character-catalog.md](../../../bonsAI-workshop/archive/research/voice-character-catalog.md). **On-device QA:** not yet fully exercised in the standing matrices — follow [testing.md](../testing.md#regression-gates) §2 (character / carousel touches) and §3 Main tab (Pyro + inject chip; Nightmare asshole tier).

### Shipped detail (extensions and deferred phases)

> Items here mirror **Completed** above with roadmap-style detail, follow-on notes, and deferred phases.

#### Character accent intensity levels (Doom-style copy)

★★

**Shipped** — see **Completed** → Character voice roleplay; `ai_character_accent_intensity`; backend varies by `subtle` / `balanced` / `heavy` / `unleashed`.

#### Pyro talent-manager easter egg (hidden preset)

★★★★

**Shipped** — see **Completed** → Character voice roleplay. **Subtle/Balanced:** smarmy helpful manager + OSS carousel tips. **Heavy/Nightmare:** asshole AI tier (bad advice in text only; backend suppresses TDP apply). Tip appearance is probabilistic; verify on hardware per [testing.md](../testing.md#regression-gates) §2 / §3.

#### Higher-resolution character avatars (GTA-style art pass)

★★★

- **Status (V1):** Shipped — unified 16×16 SVG placeholder emoticon grids (`expand8To16`, hand-tuned bust overrides); `src/components/characterPlaceholderEmoticonGrids.ts`, `CharacterRoleplayEmoticon.tsx`.
- **Goal:** Improve recognizability with higher-resolution art that stays clear at small sizes; GTA-inspired cel-shaded, graphic-novel direction; TF2 Announcer keeps bonsai-tree treatment.
- **Files:** `src/data/characterCatalog.ts`, `src/components/CharacterPickerModal.tsx`, `src/components/MainTab.tsx`, `src/index.tsx`, `src/assets/`.
- **Depends on:** character voice roleplay + existing catalog mapping.
- **Not in scope:** changing roleplay prompt behavior, animation/VFX, or unapproved third-party likeness assets.

#### Input sanitizer lane (hybrid + user override) — extensions

★★★

**Baseline shipped** — see **Completed** → Input sanitizer lane.

- **Future goal:** Optional small-model rewrite path, harmful-input block path, explicit **Use original input** bypass beyond current hybrid behavior.
- **Files:** `main.py`, `src/index.tsx`, prompt-policy docs.
- **Depends on:** settings persistence and transparent input handling.
- **Not in scope:** hidden rewriting with no user visibility or override.

#### Input handling transparency panel

★★★

**Shipped** — see **Completed** → Input Handling Transparency Panel.

#### Desktop mode debug note save (Steam Deck)

★★★

**V1 and V2 shipped** — see **Completed** → Desktop notes.

- **Possible follow-ups:** natural-language save triggers, optional raw-response export.
- **Not in scope:** arbitrary paths outside `~/Desktop/bonsAI_logs/`, silent writes without permission, or replacing note content by default.

#### Preset carousel and transition UX

★★★★

- **Status (Phase 1):** Shipped — three chips, staggered fade, length-based hold; `PresetAnimatedChips.tsx`, `src/data/presets.ts`, scoped CSS in `src/index.tsx`; notes in `docs/testing.md`. **Carousel mode extension (2026-05-20):** slide animation, scrollable history, anti-flicker re-seed — see Completed changelog above.
- **Deferred:** lower-right arrow controls for manual next/previous (D-pad history browse shipped in carousel mode 2026-05-20).
- **Goal (full vision):** Carousel navigation controls as above.
- **Depends on:** existing preset randomization/category logic.
- **Not in scope:** changing core preset taxonomy/model routing.

#### Capability Permission Center (user-controlled access)

★★★★

**Shipped** — see **Completed** and baseline index. Ollama/LAN ask traffic is not gated as “web.”

#### Permission jump (denial → focused toggle)

★★

**Shipped 2026-08-07 (Wave 3 K).** `permissionDeepLink.ts` maps each capability key to a Permissions-tab focus target; `usePermissionJump` arms return-tab + focus; deny surfaces render `PermissionDenyAction` (**Open Permissions**). Permissions tab shows **Back to …** after a jump. Unit: `permissionDeepLink.test.ts`, `permissionJumpRegistry.test.ts`, `usePermissionJump.test.ts`, `PermissionDenyAction.test.tsx`. On-Deck: **PERM-JUMP-01** in [testing-manual.md](../testing-manual.md).

- **Not in scope (v1):** per-capability first-use consent modals; auto-enabling capabilities; new capability keys.
- **Related:** Connection doctor reuses the same deep-link registry.

- **Not in scope (future):** first-use modals per capability beyond blocked-action toasts; separate toggles for sudo vs direct sysfs (currently under Hardware control).
- **Planned extension (not shipped):** `**network_web_access`** — Permission Center toggle (default TBD) covering outbound HTTP/HTTPS from the Deck plugin; ties to **RAG knowledge base** in **Planned** → Backlog.

#### Steam Input settings search + jump (research-first)

★★★★★

- **Phase 1 shipped** — see **Completed** → Steam Input Jump. **Phase 2+ deferred** unless revived: indexed catalog, unified search, ranked results, Edit Layout enumeration.
- **Goal (if resumed):** Search setting names and navigate to relevant surfaces; deep-link feasibility gated.
- **Files:** `src/index.tsx`, `main.py`, [archive/research/steam-input-research.md](../../../bonsAI-workshop/archive/research/steam-input-research.md).
- **Depends on:** route-discovery research and fallback UX.
- **Not in scope:** private UI patching or brittle route injection.

#### Global screenshots and vision (implemented V1)

★★★★★

### Frontend structure (maintainer)

- ★★ **Phase 4d–4f frontend split (2026-07-05):** `MainTab.tsx` orchestrates `MainTabPresetRow`, `MainTabUnifiedAskBar`, `MainTabScreenshotBrowser`, and `MainTabChatTranscript`; `index.tsx` delegates to `useScreenshotBrowser`, `useSteamSettingsSearch`, and `useBonsaiPluginShell`; `bonsaiScopeStylesheet.ts` composes `src/styles/sections/*.ts`. Shared `DeckFocusSlider`, `deckSliderMath`, `createTabLocalSurvival`, settings schema split. No user-visible behavior change; `pnpm test` + `pnpm run build` pass.
- ★★★ **Phase 3 backend extraction (2026-07-05):** `ollama_ask_service.py`, `async_background_job.py`, `network_service.py`, `transparency_service.py`, `ask_local_commands.py`; `main.py` −509 LOC. Removed llama.cpp POC module; centralized Ollama constants in `py_modules/backend/constants.py` + `ollama_connectivity.py`. Report: [refactor-specialist-sweep-2026.md](../../../bonsAI-workshop/archive/refactor/refactor-specialist-sweep-2026.md).
- ★★★ **Critical regression fixes (2026-07-05):** Re-applied seven high-severity fixes still missing from experimental after refactor: settings save RMW lock, abort busy gate (Stop releases pending Ask), voice PCM buffer lock, intent pack corrupt-file preservation, Pillow decode containment, strategy checklist stale-ref + game-switch hydration, intent-pack and strategy-checklist store write locks. Regression tests: `test_background_abort_busy`, `test_settings_save_lock`, `test_intent_pack_store_lock`, `test_strategy_checklist_store_lock`, `test_load_preserves_corrupt_file`, `test_pcm_buffer_survives_concurrent_append_and_window`.

**Shipped** — see **Completed** / baseline index.

- **Strategy extension:** screenshot + game context for strategy guidance; inline visual aids when available.
- **Files:** `main.py`, `src/index.tsx`, install/troubleshooting docs.
- **Depends on:** vision-capable models on host PC.
- **Not in scope:** continuous video streaming.

---

---

## Moved from the roadmap's Verify list 2026-08-27

All of these are **Verified on device** in testing.md. They were still sitting in the roadmap's
"QA owed" list, which had drifted out of step with testing.md — the roadmap was claiming work
was outstanding that had in fact been signed off. Kept in full for the reasoning.

- ★ **You cannot ask for "the boss"** — a card's type was not searchable, so *"how do i beat the boss"* found nothing on a game whose boss card was right there. Fixed 2026-08-19 by pulling that game's cards of the named kind into the pool, only when the keyword half found none of that kind. **KB-TYPE-01** owed on device. The reversible option was taken over a schema change; [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way) has the trade-off and a standing maintainer question.
- ★★ **D-pad reaches the spoiler reveal, and A opens it** — fixed 2026-08-27, already confirmed on device **by script** (`workshop:test-evidence/SPOILER-REVEAL-AFTER-onmove-fix.json`: ask → header → the fence takes the ring; A reveals it, masked 1→0). **SPOILER-DPAD-01** — by-hand residue only: B over a masked fence must not reveal; expect one absorbed Down press on the fence before the walk moves on (offered-once diversion, cosmetic). The *tap to hide* control is a separate open bug (it never takes the ring — see Bugs). Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).
- ★★ **You cannot ask about a game unless it is running** — fixed 2026-08-19 (**D19**); **KB-NEWTITLE-01** owed on device. The question is matched against the alias table as a last resort, only when Steam supplies no AppID. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★ **Compat retrieval returned a tip from the wrong topic** — fixed 2026-08-18 (**D22**); **KB-ROUTER-02** owed on device. The router worked the topic out and retrieval threw it away. The report's premise was half wrong and the fix changed as a result — [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★ **Session context counts the newest turn twice** — fixed 2026-08-27, **confirmed on-Deck the same day by the rig with real controller presses**; **SESSION-CONTEXT-DEDUPE-01 Verified.** After a completed Ask, `liveTurn` and the newest `askThreadCollapsed` entry were the same turn shown twice; the strip now drops the live row when its question matches the newest archived one — see [testing.md](../testing.md). Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).
- ★ **A revealed spoiler cannot be re-hidden with the controller** — fixed 2026-08-27, **confirmed on-Deck the same day by the rig with real controller presses**; **SPOILER-COLLAPSE-01 Verified.** The stop containing `.bonsai-spoiler-collapse-target` now delegates A to it via the gamepad ring, instead of the deliberate no-op that only needed to guard reveal targets and wait chips — see [testing.md](../testing.md). Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).
- ★★ **Session context strip counts every archived turn** — fixed 2026-08-23; **SESSION-CONTEXT-COUNT-01** Open on-Deck. Chat slots now save a transparency snapshot per turn instead of only the newest one — see [testing.md](../testing.md). Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).

---

## What each section's heading used to list (v0.5.0 shipped work)

Until 2026-08-27 every roadmap heading carried a long parenthetical listing what had already
shipped in that area. It was a changelog wedged into a title and made the headings unreadable.
Preserved verbatim here.

- ## Bugs (v0.5.0 fixes — LB/RB tab switch, thinking blurbs single-writer, streaming reveal tweaks, asked-entity extraction, KB phrase gate / D16, session RAG chip RPC, source attribution on chips, QAM row width, chat-slot persistence, soft num_predict → Verify, …)
- ## Verify (v0.5.0 QA owed — CHAT-SLOTS-V2, ASK-WIDTH-01, Wave 1 voice/icon/thinking rows, STREAM-09, SHELL-PAYLOAD-01, KB-ROUTER-01 / KB-ASKMODE-01, …)
- ### Ask / reply (v0.5.0 — token streaming live markdown, spoiler confidence chip, spoiler constitution runtime, thinking blurbs, reply-language / routing merge RPCs, Caveman reply style, …)
- ### Focus / Deck UI (v0.5.0 — LB/RB overflow clip, QAM ResizeObserver rebind, global document sweep, onButtonDown audit, ask-bar caret + avatar, permission jump, modal return-focus registry, …)
- ### Knowledge base (v0.5.0 — hybrid RRF + schema v3, D16 topic router, D17 mode-independent game tips, 13-title / 119-card seed, wiki attribution, KB download Cancel, session RAG chips, hybrid kill-switch, …)
- ### Permissions / safety (v0.5.0 — permission jump, spoiler constitution / named-entity consent, …)
- ### Platform / upstream (v0.5.0 — voice STT session daemon, …)

---

## Shipped, but left sitting in the roadmap's Backlog until 2026-08-27

Each of these says "shipped" in its own text and was still filed as future work. Moved here
whole, rationale included — the reasoning is why they were built the way they were.

- ★ **CI runs the gates that already exist** (the missing ratchet)
  - **Goal:** Run `npx tsc --noEmit`, `npm test` and `npm run test:py` in CI. **Measured 2026-08-24: nothing enforces them today** — `.githooks/pre-commit` only syncs architecture snapshots, `build-plugin-zip.yml` builds without testing, and `validate-mcp.yml` only checks MCP knowledge freshness. So **1,306 tests run when someone remembers**, which is the failure class [testing.md](../testing.md) already named for evidence retention: *a rule that depends on someone remembering is not a mechanism*.
  - **Why it comes first:** every "fixed and locked so it cannot regress" claim depends on something actually running the lock. Prerequisite for the whole program in [21-ai-owned-testing-program.md](planning/21-ai-owned-testing-program.md).
  - **Expect a red first run** on a clean runner (Python deps, Node version, environment-dependent tests). Budget the session for fixing what it exposes — that discovery is the point, not a setback.
- ★★ **Static focus checks** (make the focus rules fail the build)
  - **Goal:** A checker script in `scripts/` — matching the existing `plugin_zip_corpus_guard.py` habit rather than adopting a linter toolchain (**there is no eslint/biome/prettier config in the repo at all**, measured 2026-08-24) — wired into the CI job above. Turns [.cursor/rules/decky-focus-graph.mdc](../.cursor/rules/decky-focus-graph.mdc) from prose an agent must remember into a gate.
  - **Certain checks:** `document.querySelector` / `activeElement` used to move or verify focus; `onMoveUp`/`onMoveDown` passed to a Decky `Button` (which does not forward them); an overwritten `tabindex` or a `-1` on a natively focusable element.
  - **Feasibility UNKNOWN:** a registration call whose registry is never consumed (the spoiler-fence class), and "new focus owner shipped with no D-pad row in testing.md".
  - **Scope honesty:** catches **new** mistakes only. Existing focus bugs still need the rig + oracles to observe. Detail: [21-ai-owned-testing-program.md](planning/21-ai-owned-testing-program.md) § 3 Track B.
  - **Why it is the answer to "focus isn't considered when new UI is built":** the rule is 26 lines of hard-won correctness that only works if read at the right moment. A check does not need to be remembered.
- ★★ **AI character avatars — prop emblems** (design handoff received 2026-08-26) — **BOTH HALVES SHIPPED. Main tab 2026-08-26 (on-Deck check owed, AVATAR-PROP-01); picker 2026-08-27 once [D33](../audit/maintainer-decisions-locked.md) locked at 26px — measured on device, row **CHAR-AVATAR-26-01** in [testing.md](../testing.md) is Partial pending the maintainer's own look at the size.**
  - **Goal:** Replace the 8×8/16×16 pixel-grid character placeholders with drawn prop emblems — one object per character (Scout's bat, Heavy's sandvich, Nick Valentine's fedora) on a tinted, vignetted disc. Covers all 33 keys plus `__random__` and `__custom__`. Vector, so it stays legible from 18px up without a per-character art pipeline, and it is props rather than likenesses, which keeps it clear of the copyright problem.
  - **What shipped 2026-08-26:** the Ask-bar avatar draws the prop emblem. [CharacterRoleplayEmoticon](../src/components/CharacterRoleplayEmoticon.tsx) gained an `art` prop that defaults to `"grid"`, so the picker is byte-for-byte unchanged and only the main tab opts in with `art="prop"`. The design's module-level gradient counter became `React.useId()` with the colons stripped, and the art array got its missing React keys. First tests for the component: `CharacterRoleplayEmoticon.test.tsx` (9). Design bundle and the approved prototype are in `workshop:design/handoffs/ai-character-avatars/`.
  - **The main tab is settled (2026-08-26).** A true-size mock-up confirmed the Ask bar can take the new artwork with **no layout change at all** — same 18 × 18 slot, same 50.0 × 276.8px text row, same corner badge — as long as it renders the plain glyph rather than the design's `CharacterAvatar` wrapper, whose selection chip the slot's `overflow: hidden` would clip. The art also clearly beats what is there now: today seven of eight grids resolve to the same hooded silhouette at 18px.
  - **What blocked it, and how it was answered.** The picker only. The art was reviewed at 44px, the picker rendered at 24px, and the design's badge breakpoint (26px) fell in the middle of the picker's five actual sizes (22, 24, 24, 26, 26) — so one screen would have shown two badge styles. **[D33](../audit/maintainer-decisions-locked.md) locked 2026-08-27 at 26px** (option C: part of the way, not the full 44). All five sizes collapsed into `PICKER_AVATAR_PX` and the picker opted into `art="prop"`. **Measured on device the same day:** 34 avatars, every one 26px on the emblem viewBox, rows still **38px so nothing gets shorter**, badges unclipped. The maintainer explicitly reserved the right to change the number after seeing it — it is one constant, so that is a one-line edit.
  - **Sequencing note:** this adds a *selection ring* to the character picker, which already carries the open **★★★ focus ring invisible / D-pad does not move** bug above. Fix the focus bug first or expect to debug both at once.
  - **Do not redraw the SVG paths** — every coordinate is the approved design. Full intake, the six mismatches, and the wiring plan: [25-ai-character-avatars-handoff.md](planning/25-ai-character-avatars-handoff.md).
- ★★★ **Frozen test chips** (pin an exact QA question into the carousel) — **SHIPPED 2026-08-22; this entry is kept for the rationale below, not as pending work.** Setting `dev_frozen_test_chips`, Developer tab UI, on-Deck row **QA-FROZEN-CHIPS-01** (Partial — two sub-checks owed, see [testing.md](../testing.md)). **Left here because the request is a standing working agreement, not just a feature** — see [CLAUDE.md](../../CLAUDE.md) § Testing on the Deck. **Read the shipped row, not this entry, for what it does:** a session reading only this bullet in 2026-08-26 concluded the feature did not exist and offered the maintainer a fallback it did not need.
  - **Goal:** Let a session pin a named set of exact questions as preset chips and **freeze them in
    the rotation**, so on-device QA is one press per case instead of thumb-typing a sentence into
    the on-screen keyboard. Cleared explicitly, not on the next reseed.
  - **Why it is worth building.** Every KB QA row quotes a verbatim sentence, and several are
    chosen precisely because of which words they do *not* contain — **KB-ROUTER-01**'s four
    sentences avoid "deck" and "proton" deliberately, so one stray word silently tests something
    else. `scripts/deck_send_ask.py` exists for this reason and only solves half of it: it types
    the question but will not press Ask, and it needs the QAM open on the right tab with an SSH
    session live. A frozen chip is reachable with the D-pad and survives a reseed.
  - **It also unblocks chip QA itself.** **PHASE4-CHIPS-01** has to watch a rotation to judge the
    guarantee and the **Tip** badge, and the carousel currently cannot be walked backwards (see
    Bugs) — a deterministic pinned set removes the timing problem entirely.
  - **What exists:** `dev_force_session_rag_chips` (boolean, Developer tab) forces corpus chips on,
    but there is **no way to pin specific chip text** — that is the gap. `sessionRagComposer.ts`
    already composes and reseeds the pool, so the freeze belongs there rather than in a new system.
  - **Shape:** a dev-only list of pinned questions in settings, consumed by the composer ahead of
    the normal pool, exempt from reseed, and visibly marked as test chips so a frozen set is never
    mistaken for real corpus output. Needs a focus-graph entry per CLAUDE.md.
  - **Confirmation is part of the design, not politeness:** the maintainer wants to approve the
    exact question set before it is pinned, because a wrong sentence invalidates the row it was
    meant to test.

---

## Moved from the roadmap 2026-09-02

Shipped features moved out of the roadmap in the 2026-09-02 cleanup, verbatim. Several still owe a Deck row; the roadmap keeps a five-line **VERIFY** entry for those and a one-line **Done** entry for the rest.

### Preset row: one line, then two chips across with scrolling labels (D43)

- ★★★★ **Preset chips on a single line** — **rebuilt 2026-09-01 as two chips side by side (D43); on-Deck confirmation owed** — see
  *The preset chips* under [Bugs](#bugs) and [29-preset-row-three-thirds-plan.md](../../../bonsAI-workshop/archive/29-preset-row-three-thirds-plan.md).
  The 2026-08-31 build showed one chip; the mockup ([major-redesign.md § 2.3](major-redesign.md)) has three side by side; the
  maintainer chose two after the width research. The height gain stays. The paragraph below records what `fc1b245` actually did, and
  stands only as the measurement baseline. The chip block went from 118px (three
  34px rows plus gaps — the single largest piece of the dock) to one 34px row; the dock went **245 → 161px** and the transcript's
  reading area **371 → 455px (+23%)**, measured live after deploy. What changed, per mode: **carousel** keeps its five-row history but
  the window is one row — the focused row is the visible row (`carouselTrackOffsetPx` is now `index × row`, viewport `max-height: 34px`),
  and a D-pad step onto a clipped neighbour slides it into view; **fade / static / decode** went from three independent slots to one, with
  fade re-timed 2000/1000 → 500/500ms because a single chip left the row blank for three seconds per cycle. Two behaviours the shrink would
  have silently broken were fixed in the same change: the three contextual seeds now **queue through** the one slot instead of two of them
  never appearing (`singleSlotRotation`), and a frozen QA batch walks in **round-robin** — the old "first entry not on screen" picker relied
  on three chips being excluded and ping-ponged between the first two (`nextFrozenPresetAfter`). Free-play sweep run after deploy: 16
  presses from the panel top through the transcript, both trailing rows, all four carousel history rows and the Ask bar, every stop
  visible. Rows **PRESET-ONE-LINE-01a/b**.
- ★★★★ **Preset row: two chips across, with scrolling labels — closed 2026-09-18.** Rebuilt 2026-09-01 under
  D43, two 30px chips side by side with a scrolling label through Steam's own marquee text. Rows 02 and 03
  passed on the Deck, row 01b passed 2026-09-03. Since 2026-09-17 (plan 60) the two chips sit 147 pixels wide
  with a 6-pixel gap, not 148 and 4. **Row 04's speed-by-eye half passed on the Deck 2026-09-17:** the long
  label crawls at about 27 pixels a second, close to the intended 25. Evidence
  `workshop:test-evidence/plan57-QA-PRESET-ONE-LINE-04.json`. **Row 04's decode-mode half passed on the Deck
  2026-09-18:** the chip animation held a flat 60 frames a second for a full 8-second sample, with no frame
  slower than about 17 milliseconds. Evidence `workshop:test-evidence/plan61-PRESET-ONE-LINE-04-decode.json`.
  Nothing measurable is left for the rig; reduced motion and the maintainer's own feel for the speed stay on
  the maintainer's own page.
- ★★★★ **The tab icon bar collapses when it is not in use**
  - **Goal:** The tab strip stops holding full height while nobody is using it, while still answering *which tab am I on?* at a glance —
    the sketch on the table is a thin bar of dashes showing your position in the carousel. Interacting with it opens the fuller strip.
  - **Workshopped and planned 2026-09-01:** [30-collapsing-tab-bar.md](../../../bonsAI-workshop/archive/30-collapsing-tab-bar.md). Twelve
    discovery decisions are recorded there (our own thin bar of dashes plus the active tab's name, opening to a floating strip only
    while the ring is on it; Steam's `Tabs` stays underneath for LB/RB). **Build is gated on the device spike in its § 5 W1**: if
    LB/RB stop working with Steam's bar hidden, work stops and comes back to the maintainer. Reopens R5 as **D44**. Folds in
    *Tab-strip micro labels + wide active cell* below. The open questions that used to sit in [roadmap-details.md](../roadmap-details.md)
    are answered in the plan's § 3.
  - **Shipped 2026-09-02 (plan 30 W0–W6), on-Deck rows 07–10 owed.** The spike passed both halves — LB/RB kept switching with
    Steam's header hidden, with and without a game running (the rig launched and exited Half-Life 2 itself, plan 07 in
    decky-plugin-studio). Measured on the Deck: Steam's header row **80.66px → bonsAI's bar 20px**, the tab body's top **84.66 → 23.99px**,
    the body **616 → 677px**. The one surprise: Steam keeps its hidden tab buttons as D-pad stops, so the bar is the strip's single focus
    stop and every hop in and out of it is explicit (D55, option 1); a free-play sweep records zero focused-but-not-visible stops.
    Left/Right and LB/RB on the bar wrap because Steam's bumpers wrap (D56). **Owed:** TAB-BAR-07 (legibility by eye) and -08 (touch)
    need a person at the Deck; -09 (modal return) and -10 (UI scale Apply) are rig rows. **Not yet delivered against the goal:** the
    transcript is still 412px — the reclaimed 61px went into Main's overflow and the gap above the dock, not the bubbles; what caps
    the transcript is a Main-tab layout question (plan 30 § 8, *Why the transcript did not grow*) and the next step under this goal.


### Chip labels too long for the column autoscroll (the marquee brief)

- ★★★ **Chip labels too long for the column autoscroll** (Netflix-style marquee)
  - **Shipped at the desk 2026-09-01** inside the preset-row rebuild (D43): every chip label that overflows scrolls through Steam's
    own `Marquee` — the library's long-title crawl — slow and calm, badges pinned so **Tip** stays visible; reduced motion, or the
    component missing from Steam's bundle, falls back to a working ellipsis. Decode chips scroll only once the reveal has settled, and
    a chip never rotates out before its label has scrolled through once. **On-Deck confirm owed: PRESET-ONE-LINE-04** (feel, frame
    rate, speed calibration). Everything below is the original brief and stays as the record of why.
  - **Goal:** A preset or corpus chip whose label does not fit the 300px QAM column scrolls its text
    gently and continuously — the slow, smooth title crawl media apps use — instead of being cut off.
    A cleaner read than truncation, and it lets a long card name be read in full without the user
    doing anything.
  - **Truncation is acceptable in the meantime.** This is a polish item, not a bug fix; the chip
    being readable-but-clipped is a tolerable interim state and should not block anything.
  - **The fit check must be measured at runtime against the real element — never predicted.**
    Compare the rendered label's actual width against its actual container (`getBoundingClientRect`
    / `scrollWidth` on the live node, re-checked when the text, the font or the container changes),
    and only start scrolling when it genuinely overflows. Calculating expected width from character
    counts, a font metric or a canvas measurement is explicitly out — this repo already has the
    receipts for why: an earlier width prediction on this exact element was thrown off by the decode
    animation's substituted glyphs, and design-language rule *measure layout on device* exists for
    the same reason.
  - **Why it is worth doing, measured on device 2026-08-29:** the corpus's longest chip label,
    Half-Life 2's *"What should I know about Rocket-Propelled Grenade Launcher?"*, renders at
    **379.8px inside the 300px slot** — 29% wider than the column, 86.6px past its right edge, read
    off the live element rather than predicted. Truncation is not even the current behaviour: the
    label is `text-overflow: ellipsis` on a `display: inline` element, where the ellipsis cannot
    fire, so today a long label simply spills out. Making truncation work is the sensible first step
    and a prerequisite for this.
  - **What makes it more than a CSS animation**, and the reason for three stars rather than one:
    it has to co-exist with the **decode** reveal (which rewrites the text glyph by glyph, so any
    measurement or animation has to wait for the reveal to settle), with the fade and carousel
    modes, and with D-pad focus — a scrolling label must not disturb the focus ring or the row
    geometry the carousel's translateY math depends on. Deck frame budget is a real constraint here:
    a paint burst on this panel already costs about a quarter of a frame, so the animation wants to
    be compositor-driven (`transform`, not `left`) and to stop when the chip is off screen.
  - **Nice to have:** pause the scroll while the chip has focus so a player reading it with the D-pad
    is not chasing moving text, or scroll only the focused chip.

### Copy reply to clipboard

- ★★ **Copy reply to clipboard** (reply micro-action) — **Shipped 2026-08-28, on-Deck confirm Open**
  - **Goal:** One reply action copies visible answer text to host clipboard. Done: Copy button in
    the reply utility row, tries `navigator.clipboard.writeText` → `execCommand('copy')` → host RPC
    (`wl-copy`/`xclip`) in that order, shows Copied / Copy failed on the button itself.
  - **Spike:** [clipboard-spike-2026-08-28.md](audit/clipboard-spike-2026-08-28.md). **Settled on device 2026-08-28 —
    COPY-REPLY-01/02 both Verified.** The browser path wins outright: `navigator.clipboard.writeText` succeeded, the host RPC was never
    called, and the text survived closing and reopening the QAM. The Wayland worry turns out to be moot on stock SteamOS for a blunter
    reason — **`wl-copy`, `xclip`, `xsel` and `wl-paste` are all absent from the device**, so the host-script fallback could not run even
    if it were reached. Keep it for other setups, but it is not the path this Deck uses. Untestable here: whether another application can
    paste the text, since there is no clipboard tool on the device to check with.
  - **Source:** [13-roadmap-feature-ideas.md](planning/13-roadmap-feature-ideas.md) A2.

### Thinking effort control, Phase 1

- ★★ **Thinking effort control** — **Phase 1 shipped 2026-08-15; Phase 2 Backlog**
  - **Phase 1 (shipped):** Ollama tab → **Thinking** row, Off / Brief / Balanced / Deep, defaulting **Off**. Sends `think: true` for all three on levels — named levels are gpt-oss-only and qwen3 / deepseek-r1 reject a string (**D21**, superseding doc 16) — with effort carried by the reserved budget (256 / 512 / 1024) added to `num_predict`. A model that cannot think gets one silent retry with thinking off, is remembered for the session, and the user is told once. On-Deck **THINK-EFFORT-04**, **THINK-EFFORT-05** Open.
  - **Phase 2 (Backlog):** Replace the cosmetic `<bonsai-status>` blurb outright with hand-curated bonsAI tips — feature tips ("Ask-mode Speed trims replies for a quick answer") for generic asks, KB-strategy tips ("A run spent only kiting is a run that ends underpowered") for game-specific asks, selected contextually by current game/mode. Not a fallback for otherwise-empty moments — the generic filler copy goes away entirely. Data file shaped like `data/kb/strategy_seed.json`. [Detail](roadmap-details-closed.md#thinking-tips-replace-the-status-blurb-thinking-effort-phase-2).
  - **Not in scope:** Reply verbosity → token budgets; caveman / lowering `num_predict`; native gpt-oss levels (needs per-model capability detection — see D21).
  - **Related:** **Reasoning display** (below) — once raw `thinking` streams live, it takes over the slot Phase 2 tips otherwise fill.

### Named chat slots (v2 and the v3 redesign)

- ★★★★★ **Named chat slots** (labeled threads — redesign only)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Goal:** Up to 8 named, persistent chats with Main-tab LB/RB carousel (option C). Do not re-ship old mini-list picker.
  - **Status:** Code landed 2026-08-09 (storage, RPC, row UI). **The row never rendered in the composed plugin between `dba34e7` (2026-08-03, step-8 payload-hook extraction) and 2026-08-30** — `useMainTabPayload` dropped all six chat-slot props, both nested-modal callbacks and `askStopped`; W0 of [28-named-chat-slots-v3-implementation-plan.md](../../../bonsAI-workshop/archive/28-named-chat-slots-v3-implementation-plan.md) threads them through, so the V2 QA rows are runnable on device for the first time. **Redesign v3 landed 2026-08-30** ([28-named-chat-slots-v3-implementation-plan.md](../../../bonsAI-workshop/archive/28-named-chat-slots-v3-implementation-plan.md)) — the Main tab layout inverts to slot row → transcript → presets → Ask bar → context line, and the background status payload now carries `chat_slot_id` so a mid-stream slot switch can never paint one slot's tokens into another. All 19 commits W0–W18 are in; every gate green. **What is left is device QA:** run **CHAT-SLOTS-V2-05** (the P-0 bumper spike, never yet run) first, then the rest of V2 and all of **CHAT-SLOTS-V3-01…08**. Follow-up 2026-08-30 after the first on-device look: the Main tab column now stretches to the scroll viewport's bottom edge and pins presets + Ask bar there (`useMainTabColumnFill` + `.bonsai-main-tab-dock`), matching the mockups' bottom-anchored Ask bar. **On-Deck QA open** — all **CHAT-SLOTS-V2-01…06** and the **CHAT-SLOTS-V3** rows must pass before Completed. **P-0 bumper spike** result still pending on device ([major-redesign.md](major-redesign.md) § 7 R1).
  - **Unblocked 2026-08-16** (`d167f8e`). The data-loss bug that made all six rows unrunnable — every turn dropped before it reached `chat_slots/` — is fixed; run the one-Ask persistence check in [Verify](#verify) before starting 01…06.
  - **Design:** [major-redesign.md](major-redesign.md), [07-named-chat-slots-postmortem.md](planning/07-named-chat-slots-postmortem.md).

### Tab-strip micro labels + wide active cell (closed, folded into plan 30)

- ★★ **Tab-strip micro labels + wide active cell** (including a full SETTINGS label)
  - **Goal:** The active tab cell widens and carries a small text label under the icon, so the
    current tab is readable without decoding the glyph.
  - **Drawn as board 6b-A in the chat-slots design doc; deliberately NOT built.** Locked decision
    **R5** ([major-redesign.md](major-redesign.md) § 7) stands: filled active glyph only, no micro
    labels, no width change, no height cost. Shipping this later means reopening R5 in
    [audit/maintainer-decisions-locked.md](../audit/maintainer-decisions-locked.md) first — not just
    writing the CSS.
  - **Closed 2026-09-02, folded into plan 30:** the labels shipped on the open strip (8px caps under every icon) and the active
    tab's name sits on the thin bar at rest; the wide active cell was dropped by the maintainer in discovery. R5 is superseded by D44.
  - **Folded into [30-collapsing-tab-bar.md](../../../bonsAI-workshop/archive/30-collapsing-tab-bar.md) on 2026-09-01.** The labels ship on
    that plan's open strip; the wide active cell is dropped (maintainer call in discovery). R5 is reopened there as **D44**. Do not
    build this separately.

### The game a chat belongs to, above its title (shipped 2026-08-30, row CHAT-SLOTS-V3-14c owed)

- ★★ **The game a chat belongs to, above its title**
  - **Goal:** The slot row carries the game's name in quiet semi-transparent text above the
    conversation title, so a chat says what it is about without the title having to spend characters
    on it. Pairs with the 2026-08-30 change that stopped labels leading with the game name.
  - **The slot stores an app *id*, not a name** (`origin_app_id`), so this needs the same id-to-name
    resolution the context line under the Ask bar already does. Turns also carry a per-turn `app_id`,
    which can disagree with the slot's origin — decide which one the row reports.
  - **It costs a line of height**, which cuts against the vertical-space goal above. Worth deciding
    whether it shows always, only while the row has focus, or only when the game differs from the
    one running now.


### Answer-side eval (D45)

- ★★★ **Answer-side eval shipped, and its first finding is already fixed in code** (2026-09-02).
  `scripts/eval_kb_answers.py` (decision D45, row **KB-ANSWER-01**) runs the real Ask pipeline on the
  PC with the Deck's model — 37 questions, three answers each, under three minutes — and scores
  facts kept, contradictions, spoiler fences and the branch menu without a judge model. Baseline:
  facts from the cards survive **90.9%**, the branch menu arrives **97%**, the expected card attaches
  **100%**, but **28 of 96** samples where no fence was due carried one (nine cases fenced a harmless
  opening line on every sample). The fix — replace the fence-format sentences with one plain "do not
  fence" line on low-story and named-entity turns — measured **3 of 96** in two runs with the ending
  questions still fenced, and ships in `_strategy_spoiler_policy_block`; the two PARTIAL spoiler
  entries above carry the detail. Every prompt change from here ships with a before/after from this
  harness (plan 30 W4/W6), not on feel.
  [planning/30-kb-answer-quality-plan.md](../planning/30-kb-answer-quality-plan.md) § 4.1,
  [archive/research/kb-answer-eval-2026-09-02-baseline.md](archive/research/kb-answer-eval-2026-09-02-baseline.md),
  [archive/research/kb-answer-eval-2026-09-02-fence-subtractive.md](archive/research/kb-answer-eval-2026-09-02-fence-subtractive.md).

### DRG Survivor glossary terms

- ★★★ **DRG Survivor glossary terms** (tap-to-define jargon) — shipped 2026-08-28 and **walked on device the same evening**. The morning
  failure (chips vanish when the reply settles) was the per-turn game-ID bug, fixed and confirmed separately. The evening added the three
  maintainer asks and proved them on hardware under **DRG-GLOSSARY-02**: full underline (skip-ink off, computed style read on device),
  tap → temporary plain-language popup (peek 4s / full 10s, unit-tested; the tap itself needs one manual finger check), and consistent
  D-pad reachability — the visited-once flag replaced with reading-order geometry, proven by a `deck_runSequence` that landed the ring on
  the chip three passes running (`workshop:test-evidence/DRG-GLOSSARY-02-dpad-consistency.json`). Two small D-pad warts found and filed above (B backs out
  of the pane; from-below is Up-then-Down). Remaining: one touch tap, and the Explain-further auto-send on device.
  - Two curated terms, "kiting" and "overclock," both read undefined in the shipped DRG Survivor cards. A DRG Survivor reply that uses one renders it as a tappable inline chip; a floating tooltip (not inline-push) shows a short peek on focus alone, the full definition on A, and an **explain further** chip that auto-sends a new Ask turn. Frontend-only data (`src/data/drgGlossaryTerms.ts`) — no Python retrieval needed for a two-term DRG-only list; the model prompt separately gets a small clause telling it the terms are tap-to-define so it doesn't stop to explain them.
  - **Not in scope:** general jargon-detection across every game's KB content — DRG Survivor only, as planned.
  - The D-pad walk (peek → A → full → B/direction dismiss → explain-further sends) is owed on-device — see **DRG-GLOSSARY-01** in [testing.md](../testing.md).

**Closed 2026-09-18 (reconciliation before plan 61):** underline, popup, D-pad reachability, B and one-press Up
all walked on device, closing the entry the roadmap carried as "one touch tap owed." The one touch tap left
stays on the maintainer's own checklist. Note for whoever picks this up next: rows **DRG-GLOSSARY-01** through
**04** have no steps written down in either testing document — the walk above happened, but nobody wrote the
row.

### Decode preset chip animation

- ★★★ **Ghost in the Shell preset chip decode** — shipped 2026-08-28, replacing the `stream` typewriter mode (`decode` now fills that slot in the picker). Chips arrive as a full-width scrambled green block and lock into the real prompt left to right behind a blinking caret; a Deck whose settings still say `stream` maps forward to `decode` rather than silently resetting to fade. **PRESET-STREAM-ANIM-01** Partial — **measured on device 2026-08-28: a flat 60 fps with all three chips decoding** (479 frames in 8 s, worst gap 50 ms), characters locking every 33–50 ms, and the focus-during-churn walk clean. The three chips never advance in the same frame — they are staggered, so it is three chips mid-decode rather than three in step. **Only the feel is still owed**, and that is a person's call, not a rig's. Writeup: [archive/roadmap-completed.md](roadmap-completed.md).

### Withdrawn 2026-09-02: QAMP items

Both entries tested **TDP apply**, which the permissions cleanup of 2026-07-30 removed (`apply_tdp` and the QAMP banner no longer exist in `main.py`, `py_modules/` or `src/`). Withdrawn rather than left open; restore if the feature ever comes back.

- ★★★ **QAMP verification checklist** — per-game profile on/off, QAM Performance reopen, Steam restart/reboot, GPU-clock paths. [testing-manual.md](../testing-manual.md) § QAMP.

- ★★★★★ **QAMP Phase 2 profiles** (experimental Steam opt-in)
  - **GitHub:** [bonsAI Issues](https://github.com/qd313/bonsAI/issues) — issue TBD.
  - **Status:** Backlog-only. Phase 1 verification in [Verify](#verify).


---

## Moved from the roadmap 2026-09-03

Verify entries that passed on the Deck during [plan 31](../../../bonsAI-workshop/archive/31-deck-verification-round.md), moved out of the roadmap the same day, verbatim as they read there. The roadmap keeps a one-line **Done** entry for each.

- ★★ `[tabs]` **Your tab is remembered when you leave and reopen** — **VERIFY.** Shipped 2026-08-04 with a three-way Developer choice
  (D15). Rows **TAB-RESUME-01** (Partial), **TAB-RESUME-MODE-01**, **TAB-RESUME-FOCUS-01**.
  - **Evidence, 2026-09-03 on build `3b0e9d7`:** `workshop:test-evidence/TAB-RESUME-FOCUS-01.json`,
    `workshop:test-evidence/TAB-RESUME-MODE-01-a-select-main-and-close.json`, `workshop:test-evidence/TAB-RESUME-MODE-01-c-select-5min-and-close.json`,
    `workshop:test-evidence/TAB-RESUME-MODE-01-f-select-resume-and-close.json`. The first-press-snaps-to-top focus gap is unchanged and stays
    tracked with the picker focus-restore item.

- ★ `[chips]` **The static seed stops telling you to enable the knowledge base when it is already on** — **VERIFY.** Fixed 2026-08-07.
  Row **PRESET-KB-SEED-01**.
  - **Evidence, 2026-09-03:** KB on, no frozen batch, carousel mode, Main watched for 65 s straight after the chips mounted — nine
    distinct chips came round and the seed never appeared (plan 31 § 11 poll log).

---

## The Verify list as it read on 2026-09-02

The roadmap no longer has a Verify section: each item that still owes a Deck check is a **VERIFY** entry in Bugs or Features, and the QA queue is [testing.md](../testing.md). The list is preserved here verbatim because several lines carry QA-row pointers and evidence that the shorter entries do not repeat.

## Verify — shipped, QA owed

Code-fixed or shipped; on-Deck / qualitative QA still owed. Detail: [testing.md](../testing.md), [testing-manual.md](../testing-manual.md). Full writeups: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).

**Every Main-tab UI change also owes the free-play sweep** — standing row **QA-FREE-PLAY-01** in
[testing-manual.md](../testing-manual.md): walk the whole pane like a user and require every focused stop to also be *visible*
(not behind the dock). Added 2026-08-31 after scripted checks twice passed bugs that free use found in seconds; the DPS
visibility-oracle plan (decky-plugin-studio planning/06) will turn it into one tool call.

**This list is a curated front page, not the QA queue.** [testing.md](../testing.md) holds **92** rows, of which **13 are Verified** and 55 Open / 15 Partial (counted 2026-08-17). Work the rows below first because they carry the most recent fixes; when picking up anything else, read testing.md rather than assuming an absence here means coverage.

**The 2026-08-23 parallel bug session left seven fixes proven only at a desk.** Their on-Deck run is planned as two batches of six frozen test chips, grouped by game, in [20-frozen-chip-qa-batches.md](planning/20-frozen-chip-qa-batches.md) — question wording agreed and not to be reworded. Note that a pinned batch **suppresses session RAG chips**, so corpus-chip rows cannot pass until it is cleared.

- ★★★ **Clear cache cleared the screen but not the session** — **fixed and device-confirmed 2026-08-27**, after three separate causes. Two halves stay owed: what a clear does to the **orphan chat slots** it leaves behind (one per clear-and-reask), and clearing **while a reply is still being written** — unit-tested, but not reproducible by hand because this model answers faster than the walk to the button. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★ **A finished voice install survives "Clear all plugin data"** — **VOICE-CLEAR-01** Partial (backend verified; UI half open).
- ★ **Bonsai pot ~1px right of canopy (tab + plugin-list icon)** — fix landed 2026-08-07 (Wave 1 D); **BONSAI-ICON-GEOM-01**. [wave1.md](../../../bonsAI-workshop/archive/wave1.md).
- ★ **Developer toggle for "resume last tab" (D15 B)** — shipped 2026-08-04; **TAB-RESUME-MODE-01**, **TAB-RESUME-FOCUS-01** Open/Partial.
- ★ **Install voice engine button when already ready** — fix landed 2026-08-07 (Wave 1 B); **VOICE-REINSTALL-01**. [wave1.md](../../../bonsAI-workshop/archive/wave1.md).
- ★ **Rows span the QAM panel width** — bug **fixed 2026-08-16** (`0fcaf00`), measured on-Deck: unified host and Ask row `x=63.99 w=268.02` → `x=48 w=300`, 32px reclaimed. **ASK-WIDTH-01** still Open in testing.md — the *visual* walk was never run, only the probe. Confirm the three Main rows look flush and nothing overflows the 300px column. Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md); rule earned: [design-language.md](../design-language.md) Rule 1.
- ★ **British spellings found nothing** — *armour* returned nothing while *armor* returned the card. Fixed 2026-08-19 by searching for **both** spellings rather than rewriting the question, so a British spelling can never lose a result an American one finds. **KB-SPELLING-01** owed on device.
- ★ **Static seed tells you to enable KB when it is already on** — fixed 2026-08-07 (Wave 2 F); **PRESET-KB-SEED-01**.
- ★ **Thinking blurb italicizes emojis** — fix landed 2026-08-07 (Wave 1 A); **THINKING-EMOJI-01**. [wave1.md](../../../bonsAI-workshop/archive/wave1.md).
- ★ **Thinking line vanishes mid-Ask (lazy status tag)** — fix landed 2026-08-08; **THINKING-SANITIZE-01**. [06-thinking-blurbs-review.md § 10.1](../../../bonsAI-workshop/archive/06-thinking-blurbs-review.md#101-landed-2026-08-08--7-items-13).
- ★ **Token streaming stutters once at start** — fix landed 2026-08-07 (Phase A); **STREAM-REVEAL-01**. [05-token-streaming-review.md § 3.1](../../../bonsAI-workshop/archive/05-token-streaming-review.md).
- ★ **VAC / `bonsai:vac-check` (Phase 1) — on-device QA** — implementation complete; finish **VAC-02…06** after Tier 0 **SMOKE-F** passes.
- ★ **~22% of Asks show bare emoji for every phase change** — fix landed 2026-08-08; **THINKING-EMOJI-CLUSTER-01**.
- ★★ **Asked-entity extraction (player typing patterns)** — fixed 2026-08-09; **STRAT-ENTITY-01**.
- ★★ **Unfenced spoiler feedback (thumbs-down category)** — shipped **and confirmed on device** 2026-08-28; **SPOILER-FEEDBACK-01** Verified. The chip is there, reachable, and the press reached the backend — `chip_id: "unfenced_spoiler"` landed in the feedback log, which is the `chip_id` bug proven fixed against the real RPC bridge. New refine chip **Unfenced spoiler** next to Bad information / Misidentified game/problem. Also fixed a pre-existing bug where `save_ask_feedback` was missing its `chip_id` parameter, so every refine chip failed silently on the real RPC bridge. Over-fenced sibling skipped — not free enough to bundle in. [spoiler-constitution.md](../planning/spoiler-constitution.md).
- ★★ **Device QA — Tier 0–1** — execute Tier 0 smokes (SMOKE-A, C, F) then Tier 1 (SMOKE-B, E, H); update coverage with Pass / Partial / Fail + build id.
- ★★ **Expert mode attached fewer knowledge cards than Strategy** — fixed 2026-08-18; **KB-EXPERT-01** owed, and it re-opens **KB-ASKMODE-01** for a re-run. The route flag asked for Strategy by name, so Expert silently took the small budget. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★ **KB compat retrieval phrase gate** — fixed 2026-08-06 (**D16**); **KB-ROUTER-01**. [audit/rag-pr2-signoff.md](audit/rag-pr2-signoff.md) § 2.
- ★★ **Named chat slots persist a turn** — bug **fixed 2026-08-16** (`d167f8e`); **CHAT-SLOTS-V2-01…06** all Open and **gated on one check first**: run a single Ask, then confirm (1) no `chat_slots: no slot for request_id=` line in the plugin log and (2) `/home/deck/homebrew/settings/bonsAI/chat_slots/` now exists holding `index.json` plus a slot file with **both** question and answer. Only then run 01…06 — before the fix a reopen test read as "empty thread" and pointed nowhere. Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).
- ★★ **KB coverage chip says "no game running" instead of "could not be matched"** — fixed 2026-08-23; **KB-COVERAGE-NOAPP-01** Open on-Deck. Split the coverage status that used to conflate desktop context with an unmatched running game — see [testing.md](../testing.md). Writeup: [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).
- ★★ **The destructive-advice guard** — built 2026-08-23, and **fixed and confirmed on device 2026-08-27** after it failed to fire on a real reply telling the user to delete a folder. It appends a visible safety notice to a finished reply that describes deleting saves, a Proton prefix or compatdata with no backup step. **Owed: the same check with token streaming off.**
- ★★ **Prompt testing pass** — broader systematic validation beyond shipped prompt-testing MVP matrices.
- ★★ **Session context header is not D-pad focusable** — fixed 2026-08-04; confirm on-Deck.
- ★★ **Show diagnostics folded into Show details** — shipped 2026-08-28. The standalone **Show
  diagnostics** button is gone; the raw `ask_diagnostics` JSON now lives behind the chip ladder's
  **Developer details** chip, same verbose-logging gate as before. Desk-verified only (unit tests,
  typecheck, build) when it shipped; **confirmed on device the same day — DIAG-FOLD-01 Verified.** No button matching "diagnostics"
  survives anywhere, and the raw JSON is where it should be, on chip 6 of 6. The verbose-logging-**off** half was not re-run.
  [testing.md](../testing.md).
- ★★ **Thinking blurbs — three writers disagree** — fix landed 2026-08-08; re-verify **THINKING-COPY-01**, **THINKING-SLOW-01**, **THINKING-LIVE-01**, **THINKING-SPOILER-01**. [06-thinking-blurbs-review.md § 10](../../../bonsAI-workshop/archive/06-thinking-blurbs-review.md#10-implementation-log).
- ★★ **Wave 4 G slider direction handlers** — Deck-check: **ONBUTTONDOWN-AUDIT-01** (distinguish nothing happens vs double-step; cover Ollama keep-alive, Reply verbosity, Connection timeout sliders).
- ★★ **Your tab is not remembered when you leave and reopen** — **TAB-RESUME-01** Partial (tab + scroll restore; focus-after-reopen separate).
- ★★★ **D11 legacy-loader shim removal** — **D11-SHIM-01** Partial (RPC probe ok; Main-tab Ask UI pass open).
- ★★★ **Ghost in the Shell preset chip decode** — shipped 2026-08-28, replacing the `stream` typewriter mode (`decode` now fills that slot in the picker). Chips arrive as a full-width scrambled green block and lock into the real prompt left to right behind a blinking caret; a Deck whose settings still say `stream` maps forward to `decode` rather than silently resetting to fade. **PRESET-STREAM-ANIM-01** Partial — **measured on device 2026-08-28: a flat 60 fps with all three chips decoding** (479 frames in 8 s, worst gap 50 ms), characters locking every 33–50 ms, and the focus-during-churn walk clean. The three chips never advance in the same frame — they are staggered, so it is three chips mid-decode rather than three in step. **Only the feel is still owed**, and that is a person's call, not a rig's. Writeup: [archive/roadmap-completed.md](roadmap-completed.md).
- ★★★ **KB coverage chip (Show details)** — shipped 2026-08-07 (Wave 3 I); **KB-COVERAGE-01 Partial.** On-Deck 2026-08-16 the live-turn ladder rendered and the chip read `KB: 9 sections` on a Portal 2 Strategy Ask. **Still open: the two negative cases** — KB off must read `KB: off`, and an uncovered title must read `KB: none for this game`. Distinct from the per-turn `kb` retrieval chip; this one is corpus honesty.
- ★★★ **KB download Cancel** — shipped 2026-08-05; **KB-CANCEL-01 is not testable as written, and that is the blocker.** The whole download finishes in about a second on device, so there is no window to press Cancel in. Needs a slower fixture or a throttle before it can be QA'd at all. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★★ **Kids master lock** — shipped 2026-08-09; on-Deck **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-REGRESS-01** (and **KIDS-LOCK-02** if child account) Open. Live CEF Stage 0 confirmation still owed.
- ★★★ **QAMP verification checklist** — per-game profile on/off, QAM Performance reopen, Steam restart/reboot, GPU-clock paths. [testing-manual.md](../testing-manual.md) § QAMP.
- ★★★ **Soft reply-length cap and thinking budget** — shipped 2026-08-10. Sub-checks: 02 verified, 01/03/04 automated with on-Deck confirmation owed, 05 needs a real thinking model. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★★ **Source attribution on knowledge chips** — shipped 2026-08-09; **KB-ATTRIB-01 Partial after 2026-08-16 — one sub-check looks like a fail** and needs a second look before it is called a bug. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★★ **The eval harness scored every troubleshooting tip against the wrong vector** — fixed 2026-08-21. Two independent id sequences were used as one key, so tips were compared against unrelated vectors. Any eval number from before that date is void. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★ **The eval harness's model sweep could not run at all** — fixed 2026-08-21. A required argument was added to the retrieval helper and two of its four callers were never updated, so the sweep crashed on entry. Any sweep result from before that date is void.
- ★★★ **The vector half of retrieval now has its own recall pass** — fixed 2026-08-18; **KB-RECALL-01** owed on device, **KB-RECALL-02** verified at the desk. It searches the game's cards directly instead of only re-ordering the keyword shortlist. [why](../roadmap-details.md#shipped-qa-owed--why-each-was-built-this-way)
- ★★★★ **Card relevance has its second signal (pool margin)** — shipped 2026-08-28, closing the backlog item that D28's thin 0.515 floor retune triggered. The vector recall pass now runs only when the game's best card either stands out from the rest of that game's cards by 0.0395 cosine or clears the floor by the same amount — a junk question is roughly equidistant from everything a game knows, so it fails both, while a genuine paraphrase singles a card out and a broad "how do i play this" question scores high outright. Measured before shipping: all six D28 ordinary phrases now get **zero** cards from the vector half (the two that attach through the keyword half stay, by design under D25/D28), the `kb_eval_v2` tune / tips slices are unchanged to the decimal, holdout gained one top-1 case without being tuned against, and D25's *"the boss"* / *"gels"* keep their cards. **On-Deck re-check done 2026-08-28 — the device matches the desk table card for card**, and **KB-SPELLING-01** is Verified (Deck); the run was driven end to end by the bridge board with the results read from the ask trace. Numbers and the two rejected candidate signals: [audit/kb-second-signal-2026-08-28.md](audit/kb-second-signal-2026-08-28.md).
- ★★★★★ **Global quick-launch macro** — Guide-chord docs in [troubleshooting.md](../troubleshooting.md) §5; verification checklist not run on hardware.
- **D-pad reachability sweep blind spot (2026-08-04)** — cross-file nested `Focusable` (spoiler fence) not visible to per-file static analysis; answer on-device per [testing-manual.md](../testing-manual.md) focus rows.
- **Reply-language snapshot RPC (2026-08-03 fix)** — verified via `probe_deck_rpc_surface.py`; UI translation spot-check optional.
- **Session RAG / routing merge RPCs (2026-08-02)** — **SESSION-RAG-CHIPS-01** Verified; **ROUTING-MERGE-01** Open.
- **Shell state + tab payload extractions (step 8)** — **SHELL-PAYLOAD-01** Open. Smoke: six tabs, one Ask, Ollama tab after Clear all plugin data.
- **Token streaming Phase B — multi-stop navigation + scroll follow (2026-08-07)** — **STREAM-09**, **STREAM-FOLLOW-01** Open. [05-token-streaming-review.md § 3.2](../../../bonsAI-workshop/archive/05-token-streaming-review.md).
- **Voice input `status()` missing (2026-08-03 fix)** — on-Deck retry of live recording still needed. [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md).



## Moved from the roadmap 2026-09-04

- ★★ `[KB]` **Compat routing widened to word-boundary topics (D16)** — **VERIFY.** Fixed 2026-08-06. Row **KB-ROUTER-01**.
  - Verified on the Deck 2026-09-04, Speed mode, no game running. All four KB-ROUTER-01 sentences routed to `compat_tips`
    with `Source: shared troubleshooting tips`: the memory-card one, the online-kick one, the touchpad one and the
    PlayStation 2 one (whose answer names EmuDeck). Evidence `workshop:test-evidence/KB-ROUTER-01-q*.json`.

- ★★★ `[KB]` **Source attribution on knowledge chips** — **VERIFY.** Shipped 2026-08-09. Both sub-checks closed on device; the
  2026-08-14 capture-date check is still owed. Row **KB-ATTRIB-01**.
  - The owed capture-date check passed on the Deck 2026-09-04: an antlions Strategy Ask printed
    `combineoverwiki.net · CC-BY-SA-4.0 · as of 2026-08-09` over three named cards, trust tier `wiki_no_patch`.

- ★ `[ui]` **Bonsai pot sits 1px right of the canopy** in the tab and plugin-list icon — **VERIFY.** Fixed 2026-08-07. Row
  **BONSAI-ICON-GEOM-01**.
  - Measured from a Deck capture 2026-09-04 rather than judged by eye. Tab strip: canopy x 9-29 (mid 19.0), stem 19,
    pot rim 11-27 (mid 19.0), pot body 12-26 (mid 19.0). Decky plugin list: canopy widest 11-27 (mid 19.0), stem 19,
    pot rim 12-26 (mid 19.0), body 13-25 (mid 19.0). Crops at `screenshots/round31-tree-icon-zoom.png` and
    `screenshots/round31-decky-list.png`.

## Moved from the roadmap 2026-09-05

### Thinking effort control, Phase 1

★★ `[reply]` Shipped 2026-08-15: an Ollama tab **Thinking** row with Off / Brief / Balanced / Deep.

Both owed Deck checks had in fact passed before this entry was moved; nobody had moved it.

- **THINK-EFFORT-05 — PASS 2026-09-03.** Down from the Reply style slider reaches the row at *Off*; Right walks
  Off → Brief → Balanced → Deep and stops; Left walks back; Down leaves to *Custom timeouts*; Up returns. No button
  acted on a direction press. `workshop:test-evidence/ONBUTTONDOWN-AUDIT-01-and-THINK-EFFORT-05-b.json`.
- **THINK-EFFORT-04 — PASS 2026-09-04.** `qwen3.5:4b` forced first in the try order with Thinking on **Deep**: a 212 s
  answer arrived, Show details read `Routed qwen3.5:4b`, and no reasoning leaked into the reply body. All four segments
  took the ring, which re-confirmed the D-pad row.

Found already-passed during plan 34's reconciliation pass, 2026-09-05, and moved the same day.

### Expert mode gets the same cards as Strategy

★★ `[KB]` Fixed 2026-08-18. The route flag tested for Strategy by name, so Expert got the biggest card
budget and the strictest relevance floor at once — the mode a stuck player picks for depth hid the most.

- **By probe, 2026-09-03:** cards attached in Speed / Strategy / Expert went 1 / 3 / 5 for two questions
  that were 2 / 1 and 3 / 1 before the fix; an off-topic sentence in Speed attached none.
- **On screen, 2026-09-04:** the antlions question in Expert returned five cards against Strategy's three
  on the same sentence, same source and trust tier.
- **The last owed check, 2026-09-05:** with Sifu running — a game the corpus does not cover — a Deep Rock
  boss question attached **no cards from any other game**. Show details read *Keyword search*, `unresolved`,
  no embed time. That closes the companion row's uncovered-title case, whose noise direction had already
  passed by probe.

### Show details says what the knowledge base had for your game

★★★ `[KB]` A coverage line in the Show details ladder. All four readings are now confirmed on the device:

| Situation | Reads | Confirmed |
|---|---|---|
| A covered game is running | `KB: 13 sections` | 2026-08-16, again 2026-09-05 |
| The knowledge base is switched off | `KB: off` | 2026-09-04 |
| Nothing is running | `KB: no game running` | 2026-08-27, again 2026-09-03 |
| A game the corpus does not cover | `KB: none for this game` | **2026-09-05** |

The last row was the one that kept slipping. Black Mesa, the title plan 31 named, is not on the Recent
Games shelf so the launcher refuses it; Sifu was used instead, checked against the eleven games the
corpus actually covers. The reading is distinct from *no game running*, which was the point of the
second half of the check.

### Asked-entity extraction reads how players actually type

★★ `[KB]` Fixed 2026-08-09. Asking about a boss **by name** is meant to keep that boss's tactics out of
spoiler fences. The detector only understood verb-first sentences, so controller phrasing never fired it.

**Verified on the Deck 2026-09-05, both halves.**

*The naming half*, run against the extractor in the build installed on the device:

| Sentence | Names | Wanted |
|---|---|---|
| `king dodongo fight` | `king dodongo` | the boss |
| `how do I beat king dodongo` | `king dodongo` | the same as name-first |
| `raphael fight strategy` | `raphael` | the boss |
| `fire boss that flies out of holes` | nothing | nothing — it used to invent *fire* |
| `how to raise a skill fast` | nothing | nothing — it used to invent *fast* |
| `best build` | nothing | nothing |
| `im stuck` | nothing | nothing |

*The wiring half*, on screen with Ocarina of Time running as the Ship of Harkinian shortcut, which the
plugin resolved to the corpus game by alias (`alias:ship of harkinian`, `KB: 16 sections`):

- **`king dodongo fight` → unfenced.** Zero spoiler blocks in the reply; the boss's tactics are in plain
  text, which is the whole point of the fix.
- **`fire boss that flies out of holes` → fenced.** One spoiler block, *Spoiler — tap to show / Hidden
  until you reveal (Strategy Guide)*.

That contrast is the row's real test: the extractor's answer reaches the fencing decision, in both
directions, on a real device with a real game running. The row existed because this wiring has no unit
test.

**Method note for a re-run:** the Show details ladder never prints the named entity, so this row cannot be
read off the screen — the same limitation the card-count row hit. The naming half was read by calling the
extractor on the deployed build over SSH; the screen shows only its consequence, the fence.

## Moved from the roadmap 2026-09-18

### Shell state and tab payload extraction (refactor step 8)

★ `[platform]` **Shell state and tab payload extraction (refactor step 8)** — **VERIFY.** Smoke: six tabs
render, one Ask end to end, the Ollama tab after Clear all plugin data. Main, Ollama, Settings, Permissions
and Developer were walked 2026-09-03. The Ollama tab after a wipe passed on the Deck 2026-09-16: the tab came
back reading as a fresh, unconfigured Deck, with nothing stale left over. Evidence
`workshop:test-evidence/plan56-WIPE-01.summary.json`. Row **SHELL-PAYLOAD-01**.

- **Verified on the Deck 2026-09-18:** the About tab's own D-pad walk down its four links, row
  **ABOUT-LINKS-01**, was the only piece left. Down from the language dropdown reached all four links in
  order — GitHub, Built on Ollama!, Bugs & Feature Requests, PayPal — and Up walked back the same way;
  pressing the button on the GitHub link opened Steam's own browser at the project's page. One thing worth
  knowing: pressing the back button to leave that browser closed the whole plugin panel rather than only the
  browser page, but reopening the panel landed back on the About tab with nothing lost. Evidence
  `workshop:test-evidence/plan61-ABOUT-LINKS-01.json`.

## Moved from the roadmap 2026-09-23

_Moved out of [roadmap.md](../roadmap.md) on 2026-09-23 during plan 64's flow E bookkeeping pass — copied
line for line from this session's Verify entry, nothing reworded, with the closing note added at the end._

### Ten new games checked on the Deck, publish owed (closed 2026-09-23)

- ★★ `[KB]` **Ten new games checked on the Deck, publish owed** — **VERIFY, ran 2026-09-18.** The
  2026.09.18 library was installed on the Deck straight from the plugin's own folder, not from the
  public download hosts. One question named each of the ten new games and all ten answered from that
  game's own notes, the right wiki named every time. Per D116 #4 and #10, the maintainer said yes to
  publishing and the library goes on the SD card. **The library itself was published to Hugging Face and
  the GitHub release 2026-09-23** — both hosts read back as serving 2026.09.18. Still owed: pressing the
  Update knowledge base button on the Deck so it pulls from those public hosts, and moving the library onto
  the SD card; both scheduled for later in plan 64. Evidence
  `workshop:test-evidence/plan58p1-QA-TEN-GAMES-01.json`.

  **Closed 2026-09-23, both owed pieces confirmed on the Deck.** Pressing Update knowledge base read
  version 2026.09.18 and reached the public manifest (it could only say "Version 2026.09.18 is the latest"
  after reading it), though nothing needed downloading since the Deck already had that version. The
  download-from-a-public-host proof came from the next check instead: removing the library and downloading
  it again pulled `corpus.db.zlib` from huggingface.co, landed on the SD card, and read version 2026.09.18.
  Evidence `workshop:test-evidence/plan64-W1-R1.json`, `workshop:test-evidence/plan64-TWO-TAPS-DOWNLOAD.json`.

### Speed-mode VRAM preload (closed for its timing check, 2026-09-23, flow H)

- ★★★★ `[ollama]` **Speed-mode VRAM preload** — **VERIFY, the mechanism proved on the Deck 2026-09-05, the timing not.**
  A Developer switch, off by default, loads the model Ask will use into memory at start-up. **A bug was found and fixed on the
  device:** it warmed the first small model installed rather than the one Ask reaches for, which on this Deck were different, so it
  spent memory on a model no question would touch. It now uses Ask's own resolver, and warms nothing when Ask's model is over the
  three-billion cap — which is what happens on this Deck, confirmed. **Still owed:** the timing comparison (**PRELOAD-01**), which
  needs a Deck whose Ask model is under the cap, and the memory-pressure case (**PRELOAD-02**). Open and untouched: whether the
  model survives the Deck sleeping. **Could not run 2026-09-23 (flow E):** the large model from the
  ROUTING-MERGE-01 check was still installed with the high-VRAM switch on, so no question could be
  asked to warm anything up, and Steam's own highlight froze on the Ollama tab. Carried into flow G. **Could not run again
  2026-09-23 (flow G):** a small model was pulled by typed name to stand in for one under the cap, but the
  AI models screen's default view (Essentials only) showed no row for an installed model outside the three
  essentials, so there was nothing to star for Ask and no way to remove it without opening Filters by hand.
  **Found and fixed the same night, `b26f536`.** Evidence `workshop:test-evidence/plan64-PRELOAD-01-try2.json` (+ screenshot).

  **Closed 2026-09-23 for the timing check, confirmed on the Deck (flow H).** With `qwen2.5:1.5b` starred
  for Ask (now possible after the `b26f536` fix above), warming it up at boot then asking a first question:
  **try 3 FAILED** — the warm-up loaded the model at the server's own default room (4,096 tokens) instead of
  the 16,384 tokens Ask actually asks for, so the server reloaded it 2 seconds after the warm press and cold
  and warm runs both took about 9.8 seconds to first words, saving nothing. **Fixed the same night,
  `a224fb6`:** the warm-up now asks for the same room Ask will ask for. **Try 4 PASSED:** the warm answer's
  first words came 2.3 seconds sooner than cold (7.72s against 10.05s), and the small model was not loaded a
  second time; one other model did load after the warm press, but that is the note-search model, which the
  warm-up does not cover and which the cold run loaded too. Evidence
  `workshop:test-evidence/plan64-PRELOAD-01-try3.json`, `workshop:test-evidence/plan64-PRELOAD-01-try3-timing.json`,
  `workshop:test-evidence/plan64-PRELOAD-01-try4.json`. **Still open, not covered by this row's close:** the
  memory-pressure case (**PRELOAD-02**, `docs/testing.md`) and whether a warmed model survives the Deck
  sleeping — neither has been run.

### Pulled models join the model try order (closed 2026-09-23, flow H)

- ★ `[ollama]` **Pulled models join the model try order** — **MOSTLY VERIFIED on the Deck 2026-09-06, one
  case left.** A pulled model lands at the bottom of the text list and shows in the vision list if it can
  read pictures. Still owed: with high-VRAM fallback on, a large pulled model should go to the top instead.
  Row **ROUTING-MERGE-01**. **Tried on the Deck 2026-09-19:** the bottom half passed again; the top half
  still needs a person at the Deck to type a large model's name by hand and remove it again afterwards.
  **Tried again 2026-09-23 (flow E), still could not show the top half:** gemma3:27b was pulled with the
  high-VRAM switch on, but the saved text try order was an empty list the whole time, and the plugin
  deliberately leaves an empty saved order alone rather than writing one — so nothing could move "to the
  top" of a list that was never written. A redo is planned with an order saved first. Evidence
  `workshop:test-evidence/plan64-ROUTING-MERGE-01-top.json`.

  **Closed 2026-09-23, confirmed on the Deck (flow H, redo with a saved order).** With a non-empty text
  order saved first, `gemma3:27b` pulled by typed name with the high-VRAM switch on went to the front of
  the saved order, the rest kept unchanged behind it — exactly what this row asks. Removing the model
  afterward left it in the saved order still (the same leftover-tag issue closed in the entry above, fixed
  the same night in `e5c8d91`). Two more things measured, not bugs: pressing Done with nothing changed does
  not write an empty saved order (by design), and a plugin reload stopped the download mid-pull at 16%,
  with the next pull resuming from the same partial file instead of starting over. **One open question for
  the maintainer:** the try-order screen itself did not agree with the saved order — it showed
  `gemma4:e2b-it-qat` first and `gemma3:27b` second, greyed "Tier blocked" because the licence setting
  blocks it, while the saved key (what Ask actually reads) had `gemma3:27b` first. Whether a licence-blocked
  model should still be allowed to sit at the top of the saved order, and whether the screen should show
  that, is unsettled. Evidence `workshop:test-evidence/plan64-ROUTING-MERGE-01-top-try2.json`.

### VAC check (`bonsai:vac-check`) on-device QA (closed 2026-09-23, flow H)

- ★ `[platform]` **VAC check (`bonsai:vac-check`) on-device QA** — **VERIFY.** Implementation complete. **VAC-02**
  passed on the Deck 2026-09-16 and the **SMOKE-F** check passed 2026-09-17. Left: **VAC-03 to 06**, which need
  the maintainer's own Steam Web API key typed into the plugin. **The maintainer said yes on 2026-09-23** to
  running these with the Steam key already stored on the PC; the run was stopped before the key was typed
  in that pass, because Claude Code's own automatic permission check refused the edit needed to set it up.

  **Closed 2026-09-23, confirmed on the Deck (flow H), with the maintainer's own key put in and taken out
  by the session.** All four remaining checks passed: a real account number and a profile link both gave
  the same ban report; a vanity link correctly said vanity links are not supported and asked for the number
  instead of guessing; and with the permission turned back off, the reply said so and named the switch to
  turn it on. One weaker half: "no request reached Valve" is true by the log (no new line names Valve's
  server), but the log never names that request even when the permission is on and a real lookup succeeds
  — so this half proves less than it sounds like it does. Also noted: the ban report itself draws as plain
  lines of pipes and dashes, not as an actual table — filed as its own small bug. Evidence
  `workshop:test-evidence/plan64-VAC-03-06.json`.

### Trim the five documents that are still big (closed 2026-09-24, plan 65)

- ★★★ `[platform]` **Trim the five documents that are still big** — **PARTIAL: one of five done 2026-09-15.**
  Nothing a person using the plugin would notice; this is about what every piece of work costs before it starts. Five files
  carry a trim task at the top of each, with its own star rating, time and model. **This file is done (2026-09-14 and 15) — 100 KB to 83 KB,
  about 3,700 tokens off every landing.** Four left. The next one that matters is the testing rows, because the house rules
  say those are read before anything is marked done too. The biggest single win is the locked decisions file at 89,000
  tokens a read. Do them one at a time; each is its own small job.

  **Closed 2026-09-24 (plan 65).** The four remaining documents are trimmed. Testing rows dropped from
  149,062 to 100,450 bytes, the manual Deck checks from 141,611 to 58,918, the maintainer-decisions file
  from 429,015 to 124,027, and the long notes behind roadmap entries from 256,301 to 134,168 — 975,989 to
  417,563 bytes together, 57% less to read before any work is marked done. [Plan
  65](../../../bonsAI-workshop/archive/65-trim-docs-split-long-files.md).

### The eleven long files, left long on purpose (closed 2026-09-24, plan 65)

- ★★★ `[platform]` **The eleven long files, left long on purpose** — **OPEN, filed 2026-09-15.** Nothing a person
  using the plugin would notice. Eleven files in the code are past the size limit — seven that draw the screen,
  four behind the scenes — and were left alone on purpose this round, because splitting each one safely is a
  day's careful work. This entry is the record that they were skipped on purpose, not missed, with the sizes
  so nobody has to re-measure. Two smaller files already came out of the Ask file the same safe way, each with
  its own test. Do the rest one at a time, each with its own Deck check.
  [Full file list and sizes](../roadmap-details.md#the-eleven-long-files-left-long-on-purpose) ·
  [Plan](../../../bonsAI-workshop/archive/51-refactor-round-two.md).

  **Closed 2026-09-24 (plan 65).** Fourteen long files (the eleven plus three found along the way) were
  split, code lines going from 18,767 to 11,521 overall — most files came out between a tenth and two
  thirds smaller, not half, because the screen-drawing code and the one long question-building function
  cannot move without a rewrite. A new check now stops any file over 800 lines of code from growing back.
  [Plan 65](../../../bonsAI-workshop/archive/65-trim-docs-split-long-files.md).

## Moved from the roadmap 2026-09-28 (plan 76, docs sweep 1)

_Copied line for line from the roadmap, nothing reworded, with the closing note added under each entry._

- ★ `[ask]` **The Steam settings card: two checks never run** — **VERIFY, landed 2026-09-16 (plan 56).** The
  card was moved to Done on 2026-09-16 with all seven rows named, but two were never run on the Deck (found
  2026-09-24): **SETTINGS-CARD-06** (`steam client update channel` still shows its one result at four words)
  and **SETTINGS-CARD-07** (the card rises as the box grows and never reaches the tab bar; only the one-line
  box was measured). Rows 01 to 05 passed. [Plan](archive/45-settings-shortcut-card.md).

**Closed 2026-09-28.** SETTINGS-CARD-06 and SETTINGS-CARD-07 both passed on the Deck 2026-09-26 (plan 70, flow 2b.2), as `docs/testing.md` already says. Evidence `workshop:test-evidence/plan70-SETTINGS-CARD-06-07.json`. The three-line case of 07 cannot be made, because the longest setting name fits on two lines; that is not a fail.

## Closed 2026-10-02 (plan 79, Deck block 2a, build `d810328b`)

- ★ `[ollama]` **Remove the "Install options…" button from the Ollama tab** — **OPEN, asked for by the maintainer
  2026-10-02.** It repeats what Browse models already offers. One thing to keep: on a fresh Deck it is today the
  only one-press way to get the starter models (Install Ollama installs the engine only). Before removing it, give
  Browse models a one-press "install the starter set", or have a first Install Ollama offer the starter models.
  **Closed 2026-10-02, passed on the Deck (rows P79-OLLAMA-WALK and P79-STARTER-SET-BUTTON; fixes `c76ef452`, `d9c00827`, `745e3bad`).** The button is gone; the walk had no dead press; Browse models has an "Install the starter set" button whose ask-first box opens on Not now and downloads nothing. Still owed: pressing yes, and the offer after a first Install Ollama (unit tests only). Evidence `workshop:test-evidence/plan79-P79-OLLAMA-WALK-AFTER.json`, `plan79-P79-STARTER-SET-BUTTON.json`.

- ★ `[ui]` **"Remember what I typed" becomes one on/off switch** — **OPEN, asked for by the maintainer 2026-10-02.**
  Today it is three buttons: All, Search, None. Wanted: one switch, on = All, off = None. A saved "Search" becomes
  off (the maintainer's call, 2026-10-02).
  **Closed 2026-10-02, passed on the Deck with the session's ruling on the ring (row P79-REMEMBER-TYPED-SWITCH; fixes `a16aca77`, `268e2f8a`).** One switch; on kept the typed words, off cleared them, off stayed off after a reload; the D-pad lands on it with a grey row highlight, counted as the pass. Still owed: a Deck with "Search" saved showing off, and the on position after a reload. Evidence `workshop:test-evidence/plan79-P79-REMEMBER-TYPED-SWITCH.json`.

- ★★ `[platform]` **The settings list is written out seven times** — **OPEN, deferred on purpose 2026-09-15
  (plan 55, D104), carried over 2026-09-24 when that plan was archived.** About fifty settings, and the screen
  side names every one of them by hand in seven places in one file. Miss one when adding a setting and it looks
  fine but quietly resets after a restart; that already happened once, to four settings together. Fix: write
  the list once and have the other six read it. Nothing is broken today. [Why](archive/55-bugfix-session-three.md).
  **Closed 2026-10-02:** done by `ba21f33a` (2026-09-21), read-back test `9c8d7157`. The hook names every setting once. Still owed: a whole-list read-back after a plugin restart on the Deck.

## Closed 2026-10-02 (plan 79, Deck blocks 2b to 3a, builds `678aaa3d` and `6e297645`)

- ★★ `[chat]` **A chat's Save and Delete buttons show only while its row has the ring, and Delete is a bin with two slots** — **VERIFY, built 2026-10-02 (`deea4f20`, `d2c1d93c`), asked for by the maintainer; the maintainer picked icon 2, the bin with slots.**
  **Deck 2026-10-02 (build `d810328b`): four of five steps pass.** With the ring elsewhere there is no disk or bin; Left reaches the disk and A opens Save, B closes it; Right twice reaches Delete, a bin with a lid and two slots, A opens the Delete box, B closes it; moving away hides both. **FAIL: the chat's name moves 15.2 px right and shrinks 31.8 px when the ring comes onto the row (the pass line is under 1 px).** A second round has not landed yet; re-check owed.
  Row **P79-CHAT-ROW-BUTTONS**. Evidence `workshop:test-evidence/plan79-P79-CHAT-ROW-BUTTONS.json`. The Delete box opening on Delete is its own bug under Bugs.
  **Closed 2026-10-02, passed on the Deck (row P79-CHAT-ROW-BUTTONS; fixes `deea4f20`, `d2c1d93c`, `c3dcf37e`).** The chat's name box moved 0 px in x, y and width between the ring on a chip, on the row and on the "N earlier" line; disk and bin show only with the ring on the row; Left reaches Save, Right twice reaches Delete (a bin with a lid and two slots), A opens the Delete box on "Keep chat". Evidence `workshop:test-evidence/plan79-P79-CHAT-ROW-BUTTONS-try2.json`.

- ★★★ `[chat]` **Opening "N earlier" floods a long chat with rows** — **OPEN, reported by the maintainer
  2026-09-25; needs a drawing of the options first.** Every earlier question becomes its own row, 42 in one
  chat, filling the screen. [Detail](../roadmap-details.md#opening-n-earlier-floods-a-long-chat-with-rows).
  **Closed 2026-10-02, passed on the Deck (row P79-EARLIER-BY-DAY; fixes `86f80087`, `6a13c469`, `927666c5`).** Opening "N earlier" shows one line per day: Wed 30 Sep 16, Yesterday 67, Today 16, which add up to the 99. Down and Up visit the same stops in opposite order, none twice, never Retry; Up from the newest question lands on the day line over it; Up from "N earlier" reaches the chat row in one press; B closes a day line, then "N earlier". Opening or closing a day line drops the ring for one press (filed under Bugs). Evidence `workshop:test-evidence/plan79-P79-EARLIER-BY-DAY.json`.

- ★ `[KB]` `[chips]` **A game offers ten of its own suggestion chips, not six** — **VERIFY, built 2026-10-02 (`c88f140c`), the maintainer's add-on (D122 item 9).**
  A given game chip came back about every 66 seconds; now about every 108. Deck check owed: row **P79-GAME-CHIPS-TEN**: with a game running, ten different game chips before one repeats.
  **Closed 2026-10-02, passed on the Deck (row P79-GAME-CHIPS-TEN; `c88f140c`).** Ten different Hades chips (bosses, a place, items, mechanics) before the first repeat at 100 s. The panel shows two chips at once, one of them general. Evidence `workshop:test-evidence/plan79-P79-TEN-GAME-CHIPS.json`.

- ★★ `[chips]` **The suggestion chip under the D-pad ring gets a soft blue fill instead of the bottom bar** — built as `27172839`, the maintainer's pick (drawing 1); part of the Verify entry "Long suggestion chips".
  **Closed 2026-10-02, passed on the Deck on what was measured (row P79-CHIP-SOFT-FILL).** Ring on the chip: a pale blue layer (rgba 56,189,248,0.2) over the grey gradient, no bar under it; ring away: grey only. The computed edge is white at 10 percent, 0.67 px, the same on or off. Look: the maintainer's checks page. Evidence `workshop:test-evidence/plan79-P79-CHIP-SOFT-FILL.json`.

## Closed 2026-10-03 (plan 81, Deck block 2a, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★ `[ui]` **Icons on the "Update knowledge base" and "Remove" buttons** — **VERIFY, built 2026-10-02 (`2975570f`), asked for by the maintainer.**
  Update keeps the refresh arrow, Download gets a download arrow, Remove gets a bin; words and D-pad order unchanged. Deck check owed, never run: **P79-KB-BUTTON-ICONS**.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2a, build `afd2f444`; row P79-KB-BUTTON-ICONS).** Installed (library 2026.09.26): Update has a circular refresh arrow and Remove a bin, one 16 px icon before each label; Down, Right and Left landed on Update, Remove and back on Update as before. Not installed (library folder moved aside): the tab offers "Download knowledge base" with a download arrow (an arrow pointing down onto a line); Down, Right and Up moved as expected. Neither button was pressed. Evidence `workshop:test-evidence/plan81-P79-KB-BUTTON-ICONS-installed.json`, `workshop:test-evidence/plan81-P79-KB-BUTTON-ICONS-notinstalled.json` (+ .png).

## Closed 2026-10-03 (plan 81, Deck block 2c, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★★ `[chat]` **Summing up offers a fresher title** — **VERIFY, built 2026-10-02 (plan 79, `a7fe4ac2`, `888a0efa`, `379f8d8b`, `aaf9dca3`), asked for by the maintainer 2026-09-25 ([D122](../audit/maintainer-decisions-locked.md#d122--locked-2026-10-02-raised-2026-10-02--plan-79-the-last-session-before-060-the-ten-calls) call 6).**
  When the AI judges the chat's title stale, the summary card ends with "Rename this chat to ...?" with Rename and Keep; a chat renamed by hand is never offered one. **Deck 2026-10-02 (build `d810328b`):** an offer from the automatic summing-up showed both buttons, the D-pad reached both, and Keep took the offer away and left the title.
  **Still owed:** pressing Rename (never pressed, so "a yes renames the chat everywhere it shows" is unproven) and the Sum up button route (it was greyed, already summed up). Row **P79-FRESHER-TITLE**. Evidence `workshop:test-evidence/plan79-P79-FRESHER-TITLE.json`.
  **Closed 2026-10-03, passed on the Deck (plan 81, Deck block 2c, build `afd2f444`; row P79-FRESHER-TITLE).** Keep passed 2026-10-02. On 2026-10-03 the Sum up button (summary cleared first) made a card ending "Rename this chat to 'Hollow Knight and Game Tips'?" with Rename and Keep; A on Rename took the offer away and the chat row showed the new name; the chat file and the chat index both held it, and it was still there after closing and reopening Quick Access. The Session tab shows only a count and the list of questions, and no separate chat list was found, so the name could not be compared there. The chat was put back to its old name afterwards. Evidence `workshop:test-evidence/plan81-P79-FRESHER-TITLE.json`.

## Closed 2026-10-03 (plan 81, Deck block 3b, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★ `[ollama]` **Fold the "Models & routing" section into the AI models box** — **VERIFY, built 2026-10-02 (plan 79, the maintainer's pick, option C; `24708949`, `81ea843d`, `6c70c744`, `4337adbd`, `98ba929e`, `9a33f7bb`).**
  The Ollama tab has one "AI models" button; in the box each installed model shows its place in the try order with up and down buttons, a Text / Pictures switch picks the order, "Reset order" asks first, PC models get their own rows and models too big for the Deck say they are skipped. The two old try-order screens are gone.
  **Deck 2026-10-02 (build `6e297645`):** opening and closing the box, the Try order row and its arrows, Reset order and the Text / Pictures switch pass. **Deck 2026-10-03 (build `afd2f444`):** moving a place and the half with the AI on a PC pass; "Skipped: too big" failed (the box did not know the PC models' sizes) and is fixed in `76f015d1` (entry in Verify). **Still owed:** the "Skipped: too big" label on a new build. Row **P79-MODELS-TRY-ORDER**. Evidence `workshop:test-evidence/plan79-P79-MODELS-TRY-ORDER.json`, `workshop:test-evidence/plan81-P79-MODELS-TRY-ORDER.json`.
  **Closed 2026-10-03, every part passed on the Deck (plan 81, Deck block 3b, build `9e68bce1`; row P79-MODELS-TRY-ORDER).** The last part, "Skipped: too big": with the Deck pointed at the PC's real AI (31 models), the box showed the label on qwen3.6:27b (16 GB, place 11), gemma4:26b (17 GB, place 14) and gemma-cursor:latest (17 GB, place 12) and on no other PC model; with "Allow high-VRAM models in routing" on there were 0 labels, off again 3. B closed the box; the saved setting still read false; the Deck was put back on its own AI. Parts a, b, d and e passed 2026-10-02 (build `6e297645`); c and the PC rows passed 2026-10-03 (build `afd2f444`). Evidence `workshop:test-evidence/plan79-P79-MODELS-TRY-ORDER.json`, `workshop:test-evidence/plan81-P79-MODELS-TRY-ORDER.json`, `workshop:test-evidence/plan81-P79-MODELS-TRY-ORDER-try2.json` (+ .png).

## Closed 2026-10-03 (plan 81 paperwork 5, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★★★ `[chat]` **Named chat slots** — **VERIFY.** Redesign v3 landed 2026-08-30: slot row, transcript, presets, Ask bar.
  Passed on the Deck: 05b, 15d, and 06c (fourth try, 2026-09-23; "Reply ready" now shows within a second, fixed in `73be15f`). **05a's busy half, 06a and 06b, which failed 2026-09-18, passed on the Deck 2026-10-03 (plan 81, build `afd2f444`):** with Ask running in one chat and RB to its neighbour, the neighbour showed its own content with its Ask button greyed (busy); the writing chat's dot was a hollow cyan ring with a cyan spark beside its ghost; when it finished while away the dot turned solid green, and LB back cleared it. Evidence `workshop:test-evidence/plan81-CHAT-SLOTS-V3-05a-busyhalf.json`, `plan81-CHAT-SLOTS-V3-06a.json` (+ .png), `plan81-CHAT-SLOTS-V3-06b.json`.
  Nothing else on this entry's own list is owed. One point was judged from the screenshot only: that the spark sits outside the ghost's fade. The bug behind the failures has been on the watch list since 2026-09-29 (it did not reproduce in two clean sessions); it did not show on 2026-10-03 either.
  [Detail](#moved-from-the-roadmap-2026-09-02) · [More](../roadmap-details.md#named-chat-slots).
  **Closed 2026-10-03 (plan 81 paperwork 5):** every row on the entry's own list has passed on the Deck: 05b, 06c and 15d earlier, and 05a's busy half, 06a and 06b on 2026-10-03 (build `afd2f444`). The testing row is closed in testing.md (moved to archive/testing-closed-2026.md) and the watch-list sighting was closed the same day. One question stays open and is on the roadmap's Done line: which reading of the other chat's Ask button is right, ready or busy (no decision recorded). Evidence `workshop:test-evidence/plan81-CHAT-SLOTS-V3-05a-busyhalf.json`, `plan81-CHAT-SLOTS-V3-06a.json` (+ .png), `plan81-CHAT-SLOTS-V3-06b.json`.

## Closed 2026-10-09 (plan 84, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★ `[tabs]` `[ui]` **The open tab strip redrawn: six equal cells, one icon family, only the current tab
  named** — **VERIFY, landed 2026-09-17.** Six equal cells with one icon each, only the current tab named.
  **Deck run 2026-09-18:** rows 01, 02, 04, 05 and 06 pass; **TAB-STRIP-2A-03** waits on the maintainer's own look. Row 07 (the chat row's dots under the strip) was settled by the maintainer's 2026-09-26 call, "keep the dots, make them line up exactly"; fixed in `e3e849bd` and closed 2026-09-27, the Deck's own screen included (`workshop:test-evidence/plan72-F5-DOTS-rowlit-deckscreen.json`). No pick is owed.
  The free-play sweep's streaming half closed 2026-09-23. [Detail](../roadmap-details.md#the-open-tab-strip-redrawn-six-equal-cells-one-icon-family-only-the-current-tab-named) · [Tab icon](../roadmap-details.md#replace-the-bonsai-tab-icon).
  **Closed 2026-10-09 (plan 84, docs sweep):** replaced by plan 84 step 4. The open tab strip no longer exists, so there is nothing left to look at: row TAB-STRIP-2A-03 (the maintainer's look) and row TAB-STRIP-2A-07 (the dots; already settled and fixed 2026-09-27) are replaced in testing-manual.md, and rows 01, 02, 04, 05 and 06 had passed on the Deck 2026-09-18. The new bar is checked in rows P84-TABS-01 (passed) and P84-TABS-02 (the touch check, owed). Evidence `workshop:test-evidence/plan84-STEPS4-5-7-DECK.json`.

## Closed 2026-10-12 (plan 92, moved from Verify)

_Copied line for line from the roadmap's Verify entry, nothing reworded, with the closing note added at the end._

- ★★★ `[ollama]` `[ui]` **The AI models box: filters in a column beside the list** — **VERIFY, built 2026-10-12 ([plan 91](planning/91-models-filter-column-and-denser-tabs.md) under [plan 92](planning/92-feature-night-search-notes-models-tabs.md); `ea50e4f4`, `4e668a54`; [D129](../audit/maintainer-decisions-locked.md#d129--locked-2026-10-12-raised-2026-10-12--plans-90-to-92-the-search-tab-your-notes-the-models-box-column-and-the-denser-tabs-the-calls)). Design picked on the mock-up board 2026-10-10 (option A of round 2), the column alone (the maintainer, 2026-10-11).**
  The filters sit in a column beside the list, with "N models match" and Clear at its top and a count beside each choice; Right and Left move between the column and the list; Done and B no longer lose the filter choice. The three chips from the old Filters row are at the bottom of the column; the list's Date column is gone. The AI models screen also no longer redraws itself for as long as it is open (`ea50e4f4`, found while building).
  **Deck 2026-10-12 (plan 92 block 4a, build `b6d8e9a6`, the monitor):** passed: width (Date column gone, model name column 118.6 px, was 124.3; row P91-MODELS-WIDTH), filters (P91-MODELS-COLUMN-FILTERS) and Done keeps them (P91-MODELS-DONE-KEEPS). **Failed:** the walk (P91-MODELS-COLUMN-WALK): the greyed licence row takes the ring, Down from Advanced stops on the Refresh button, Up from Clear skips it. A second round is owed. Evidence `workshop:test-evidence/plan92-P91-MODELS-COLUMN-WALK.json`, `-COLUMN-FILTERS.json`, `-DONE-KEEPS.json`, `-WIDTH.json`.
  Not chosen: "Help me choose…" (three questions that fill the column in), and the column asking those questions instead of showing filter names. [Mock-up board, tab 2](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR) · [notes](../demos/mockup-board/README.md).
  **Closed 2026-10-12, passed on the Deck (plan 92, second round, build `3115f3de`; row P91-MODELS-COLUMN-WALK).** The second round (`172d013b`, `5b48a189`) took the greyed licence row out of the walk and made Down and Up take the same path through Advanced, Refresh and Clear: 29 stops, all visible, 0 dead presses, 0 cycles, the ticks as at the start. The "Suggested models" chips and the counts of 3 the first Deck pass asked about are not faults (the Deck's one installed model already covers every use; exactly three essentials models exist). Evidence `workshop:test-evidence/plan92-P91-MODELS-COLUMN-WALK-try2.json`.

## Closed 2026-10-14 (plan 93 docs sweep 4, moved from Verify)

### Terse mode: Speed answers in three lines (closed 2026-10-14)

- ★★★ `[reply]` **Terse mode: Speed answers in three lines** — **VERIFY, built 2026-10-14 (plan 93, `9c12ccce`, `223d6abb`, `a21ad0e1`); the old switch passed on the Deck 2026-10-08 (plan 83, row P83-J4-TERSE-TOGGLE).**
  Terse is now the first stop of the Reply style slider (Terse, Caveman, Balanced, Detailed) and applies in every Ask mode; the separate switch is gone; a saved Terse on loads as the Terse stop. Five Speed questions with Terse on gave one line each, 17 to 36 words (`workshop:test-evidence/plan93-M11-TERSE-LINES.json`).
  Owes row **P93-B13-TERSE-SLIDER** on the Deck: four stops, one per press, no separate switch, and a Speed, Strategy and Expert answer each at most three lines with a menu under it. The earlier built notes, the three-run answer test and the still-open points (a) to (f), word for word: [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).

**Closed 2026-10-14 (plan 93 Deck block D2, build `0ef34f82`, row P93-B13-TERSE-SLIDER):** passed on the Deck. The Reply style slider has four stops in the order Terse, Caveman, Balanced, Detailed, no separate Terse switch, one stop per press both ways, the ring on the knob, both ends hold, and Down lands on the Thinking buttons. With Terse on, a Speed, a Strategy and an Expert answer were each three lines with a menu of choices under it. Evidence `workshop:test-evidence/plan93-P93-B13-TERSE-SLIDER.json`. The earlier still-open points (a) to (f) are not closed by this row; they stay in [roadmap-details.md](roadmap-trimmed-2026-10-roadmap-details.md#plan-93-notes-moved-from-the-roadmap-2026-10-14-docs-sweep-3).

## Closed 2026-10-18 (plan 96, moved from Verify)

_Copied line for line from the roadmap's Verify entries, nothing reworded, with the closing note added at the end._

- ★ `[ui]` **Maintainer's call: the Search tab finds Steam's settings, not bonsAI's own** — **VERIFY, fixed 2026-10-18 (plan 96 N2, `f8a88b77`, `8228a8fc`, `3a9fbaa8`, `d45d7620`). Was OPEN, found 2026-10-17 (plan 94 block 6, build `e9b50cc8`).**
  "mic" found Microphone Volume and MicroSD, not the Voice input setting in bonsAI. The finder is built for Steam's settings; plan 73 expected bonsAI's too. Evidence `workshop:test-evidence/plan94-P94-SEARCH-TAB.json`.
  **Built 2026-10-18 (plan 96 N2):** a "bonsAI settings" group sits above Steam's. A jumps to the tab, opens the section and lands the ring on the row for Text size, Voice input, Clear cache, Clear all data and the four Permissions switches, and on the section line for the others (Story spoilers included); B returns to the Search tab. Owes Deck row **P96-N2-SEARCH-OWN**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-N2-SEARCH-OWN, build `a29f9eb0`).** "mic" lists a "bonsAI settings" group above Steam's Settings group; A opens the section with the ring on the row and B comes back to the same row; "spoiler" and "text size" land too; "brightness" lists only Steam's rows (`workshop:test-evidence/plan96-P96-N2-SEARCH-OWN.json`).

- ★★ `[ui]` **A Decky wipe now counts as a fresh start** — **VERIFY, built 2026-10-18 (plan 96 N3, `4675448d`, `b0be6b97`).**
  Steam's own browser storage kept the plugin's "already seen" flags through a Decky reinstall, so a wiped Deck showed no first-run screens. Now, when the back end starts with no settings file, the screen clears its own stale flags once and the notices and the help chip show again. Clear all data stays the explicit wipe. No Bugs entry existed; the source is plan 96 § 4 batch 2.
  Owes Deck row **P96-N3-FRESH-START**.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck (row P96-N3-FRESH-START, build `a29f9eb0`).** With the settings file removed and the plugin reloaded the Beta Notice came back; with the file put back nothing showed (`workshop:test-evidence/plan96-P96-N3-FRESH-START.json`). The help chip half was UNCLEAR in that run; block E's first runs showed the chip on Main (`plan96-P96-N1-FIRST-RUN-POPUP.json`).

- ★★★ `[ui]` `[focus]` **A new player is asked where the AI should run, right after the Beta Notice (plan 96 N1)** — **VERIFY, built 2026-10-18 (plan 96 N1, `6ac70ced`, `2b0f1436`, `5da13f81`); the maintainer chose option A on the mock-up, 2026-10-17.**
  Right after the Beta Notice closes, a popup asks "Where should the AI run?": the Ollama tab's "Where the AI runs" section as a popup. "Run AI on this Deck" is on, with a help line that the game slows while the AI answers, then "Start the AI with the Deck", the install status and the 4.6 GB note. With the switch off, the PC address box and Test connection show. Switches save the moment they are touched.
  "Not now" comes first with the ring on it, and B is Not now; the other foot button is Install Ollama, Update AI & models or Test connection. A player upgrading who had already seen the old notice sees the popup once. Find LAN shows only with the Developer tab on, as on the tab.
  **The old "Local runtime (beta)" notice was removed:** its warning is now the help line under the first switch.
  Owes Deck row **P96-N1-FIRST-RUN-POPUP**, run as a true first run after Clear all data.
  **Closed 2026-10-18 (plan 96 Deck blocks D and E, builds `a29f9eb0` and `f7413dbc`):** **DONE 2026-10-18, passed on the Deck as a first run with the settings file removed (row P96-N1-FIRST-RUN-POPUP, build `f7413dbc`).** All seven steps matched: the Beta Notice, the popup with the ring on Not now, every press moving, a switch saved at once, the download box over the popup with the ring back, Not now with nothing returning, and no old Local runtime notice (`workshop:test-evidence/plan96-P96-N1-FIRST-RUN-POPUP.json`). The true Clear-all-data run stays for release day's clean install.

- ★★ `[chips]` **Maintainer's ask: each chip shows its whole text twice before changing** — **OWED, asked 2026-10-18 (follows the size half, in Done).**
  A long chip scrolls to its end, stops about a second, jumps back, scrolls to the end again, stops, then the chip changes; a short chip holds as before. A lane named chip-twice (plan 96) has the change; nothing had landed when this was written. Owes Deck row **P96-F22-CHIP-TWICE** in [testing.md](../testing.md).
  **Closed 2026-10-18 (plan 96 Deck block F, build `24f5c300`, the Deck's own screen, no game):** **DONE 2026-10-18, passed on the Deck (row P96-F22-CHIP-TWICE; the change is `57829f6c`).** Seven overflowing chips each scrolled to the end, stood 0.9 to 1.0 s, jumped back in 0.4 to 0.5 s, scrolled again, stood 0.9 to 1.0 s, then changed; a chip whose words fit stayed 10.7 s without scrolling. With one chip showing, all seven chips fit, so no scrolling could be read; each stayed 7.0 to 7.7 s. The setting is back off. Evidence `workshop:test-evidence/plan96-P96-F22-CHIP-TWICE.json`.

## Closed 2026-10-24 (plan 98 docs sweep 2, moved from Next)

- ★ `[KB]` **Measure answers with the character voice on** — **OPEN, switch built.** The answer test can run with the
  character voice on (since 2026-09-06). No run with it on has been saved. One run is owed. Plan 48 planned it but its
  report ([48](../../../bonsAI-workshop/archive/48-kb-wave-three-session.md) § 7) has no voice results.
  **Closed 2026-10-24:** the run was done on the PC (plan 98 lane F). Numbers are in the Done line in [roadmap.md](../roadmap.md#done-after-v060); reports `workshop:archive/research/kb-answer-eval-2026-10-24-p98f-voice-off.md` and `workshop:archive/research/kb-answer-eval-2026-10-24-p98f-voice-alig.md`.

## Closed 2026-10-24 (plan 98 docs sweep 4, Deck blocks K1 and K3)

Knowledge-base feature entries that passed on the Deck 2026-10-24, copied from [roadmap-kb.md](../roadmap-kb.md) with the closing result added.

- ★★ `[KB]` **Glossary words for every game** — **VERIFY, built and landed 2026-10-24 (plan 98 lanes A0, G1, G2, G3). Was OPEN, filed 2026-10-16 (plan 86 step 3).**
  The library builder now reads word files from `data/kb/glossary/` and lets a word name its game by the library's own id, so the Nintendo titles and State of Emergency can have words. 349 new words across the other 37 games (114 + 98 + 137). With the two Deep Rock Galactic: Survivor already had, the library holds 351 words across 38 games.
  **Deck check owed:** row **P98-GLOSSARY-02** in [testing.md](../testing.md) (plan 98 block K1). It reaches players only after the maintainer publishes the library. [Design](../../../bonsAI-workshop/audit/clean-up-round-three/glossary-move.md)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, both feature halves passed on the Deck (row P98-GLOSSARY-02).** Hollow Knight: 11 underlined words, A opened the peek, B closed it with the ring back on the word. Super Mario 64 (no Steam id): Wing Cap and triple jump underlined, A opened the peek, B closed it. It reaches players only after the maintainer publishes the library. **Still owed:** the saved-walk replay half was UNCLEAR: P86-GLOSSARY-WALK was saved on Deep Rock Galactic: Survivor's words on an older build and no longer matches, so it needs re-saving (row P98-K1-REPLAYS in [testing.md](../testing.md)). Evidence `workshop:test-evidence/plan98-P98-GLOSSARY-02.json`.

- ★★★ `[KB]` **A thumbs-down that stops a wrong note coming back** — **VERIFY, built and landed 2026-10-24 (plan 98 lanes C and D; D112 item 8, option C). Was inside RAG Phase 7.**
  "Not really" now adds Wrong tip, Outdated and Wrong edition when the answer used a note. With two or three notes it asks "Which note was it?". The note ranks last next time, and after three marks it stops coming back. Undo takes the mark back. Show details tags a lowered note "ranked lower by you". With nothing marked, all 568 fixture questions attach exactly what they did before.
  **Deck check owed:** row **P98-DEMOTE-01** in [testing.md](../testing.md). [Detail](../roadmap-kb-details.md#rag-phase-7-community-tip-contribution-rag-phase-8)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck on the main flow (row P98-DEMOTE-01).** With the game running: the reasons Bad info, Spoiled it and Wrong tip came in order, the confirmation named Glyphid Dreadnought, the store held one down, and the next question listed that note last (demoted=note:3) (`workshop:test-evidence/plan98-P98-DEMOTE-01-game.json`). With nothing running: the same, plus the "ranked lower by you" tag in the open notes block, and the note first again once the mark was gone (`workshop:test-evidence/plan98-P98-DEMOTE-01.json`). Undo on the same answer passed: the reasons came back, the store held no entry, and the next question listed the note first (`workshop:test-evidence/plan98-P98-DEMOTE-01-undo.json`). **Not exercised on the Deck:** the "Which note was it?" column (both times only one note was shown as used by the answer, and the column lists only the notes shown); it stays proven by its tests only. The note dropping out after three marks is proven by its tests only; the "ranked lower by you" tag was seen only with nothing running (`workshop:test-evidence/plan98-P98-DEMOTE-01.json`; with the game, `workshop:test-evidence/plan98-P98-DEMOTE-01-game.json`, only the order was proved). Follow-ups are in Bugs above.

- ★★★ `[KB]` **Story spoilers: a "How much to hide" setting with tiers** — **VERIFY, built and landed 2026-10-24 (plan 98 lane B; [D50](../audit/maintainer-decisions-archive.md#d50--locked-2026-09-01--spoiler-tiers-confirmed)). Was OPEN, tiers confirmed 2026-09-01.**
  Settings, under Story spoilers: a "How much to hide" row, Hide more / Default / Hide less. Hide more also covers bosses, endings and chapters in every game; Hide less covers nothing; Default is today's rule, byte for byte; naming a boss still unlocks it.
  **Measured on this PC (answer test, 189 answers per tier):** fences on 29% of answers under Default, 23% under Hide more, 0% under Hide less; Super Mario 64's unnamed boss row fenced 0 of 3 under Default and 3 of 3 under Hide more. Reports `workshop:archive/research/kb-answer-eval-2026-10-24-p98b-*.md` (default, strict, open, tip). **Deck check owed:** row **P98-SPOILER-TIER** in [testing.md](../testing.md). [Detail](../roadmap-kb-details.md#spoiler-coverage-should-be-a-setting-with-tiers)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck (row P98-SPOILER-TIER).** The row takes Left and Right and saves; Up from the line below lands on Hide more; the saved key reads strict, open and default. Hide more drew a cover on the second wording (the first answer named nothing to hide). Hide less drew none, but that answer named no boss, so that half proves little. Evidence `workshop:test-evidence/plan98-P98-SPOILER-TIER.json`.

- ★★★ `[KB]` **The route look for the strategy checklist** — **VERIFY, built and landed 2026-10-24 (plan 98 lane H; mock-up board tab 5, option C). Was part of KB visual maps.**
  A checklist of three or more steps is drawn as a line of dots: the next step open, later steps covered ("Step N", "A shows this step" on the first covered, "Covered" after). A shows the next one; ticks are kept as before.
  **Deck check owed:** row **P98-ROUTE-01** in [testing.md](../testing.md). [Detail](../roadmap-kb-details.md#kb-visual-maps)
  **Closed 2026-10-24 (plan 98 Deck blocks K1 and K3, build `913b58cf`, the Deck's own screen):** **DONE 2026-10-24, passed on the Deck (row P98-ROUTE-01, second try; saved walk `workshop:checks/P98-ROUTE-01.json`).** Through the choice flow, a 5-step checklist was drawn as dots. Down walked each step once and left; A on the first covered step showed it with no tick; A on a later covered step did nothing; A ticked an open step; close and reopen kept both. The first try returned prose for two route questions and was UNCLEAR. Evidence `workshop:test-evidence/plan98-P98-ROUTE-01-try2.json` and `workshop:test-evidence/plan98-P98-ROUTE-01.json`.

## Closed 2026-10-25 (plan 100 pre-go audit, Deck block KS)

Knowledge-base feature entry that passed on the Deck 2026-10-25, copied from [roadmap-kb.md](../roadmap-kb.md) with the closing result added.

- ★ `[KB]` **Too many underlined words in one answer: each glossary word is now underlined only the first time** — **DONE 2026-10-25, passed on the Deck (block KS, build `87a21fa1`; landed `c938e643`). Asked for by the maintainer 2026-10-25 (the checks page: "Only show the underline on the first instance of the keyword").**
  A Hollow Knight answer underlined 11 words; it now underlines 5 (Mothwing Cloak, Charms, notches, bench, Geo), counting "charm" and "charms" as one word, across every section of the answer and while it streams. Words inside a spoiler block count on their own. Proven by 9 tests.
  Deck (row **P98-GLOSSARY-FIRST-01**): the same question gave a new answer with 7 underlines for 7 words, none twice ("notches" underlined once of three); Down visits the question, the answer, then the 7, all fully visible. Evidence `workshop:test-evidence/plan98-P98-GLOSSARY-FIRST-01.json` and its pictures. Saved walks over answers that repeat a library word may now have fewer stops.

## Closed 2026-10-26 (plan 100 call 8, D137: Phases 4 and 7)

Two knowledge-base phase entries closed by the maintainer's call, copied from [roadmap-kb.md](../roadmap-kb.md) as they stood, with the closing noted. Nothing was deleted.

- ★★★★ `[KB]` **RAG Phase 4: extended retrieval** — **PARTIAL.** Chips that show the library exists and the labelled enemy
  and item cards shipped ([D67](../audit/maintainer-decisions-archive.md#d67--locked-2026-09-05--structured-cards-accept-prose)).
  A running game's own tip and the chip promise passed on the Deck (P78-TIP-CHIP, P78-CHIP-PACE). Still owed: the look at the widest chip labels (PHASE4-CHIPS-01; UNCLEAR again 2026-10-24; measured 2026-10-25, the maintainer judges the pictures: see its testing row). The pace look is closed (plan 99 call 12). [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#rag-phase-4-extended-retrieval)
  **Closed 2026-10-26 by call 8 (D137):** Phase 4 has nothing left to build. Its last item, the look at the widest chip labels, is the maintainer's eye check on the checks page (row PHASE4-CHIPS-01, MEASURED 2026-10-25: one chip showed, "How to use bonsAI", text fits; evidence `workshop:test-evidence/plan100-P100-PHASE4-CHIPS-01.json` and its three pictures).

- ★★★★ `[KB]` **RAG Phase 7: retrieval infrastructure** — **PARTIAL.** What still matters: add-on packs before a large catalog, a screenshot feeding the search.
  **The thumbs-down that stops a wrong note coming back was built 2026-10-24** (design C, D112 item 8): see its entry in Deck check owed. [Detail](../roadmap-kb-details.md#rag-phase-7-community-tip-contribution-rag-phase-8)
  **Closed 2026-10-26 by call 8 (D137):** the two leftovers moved, not dropped. Add-on packs now sit in the Phase 8 entry; a screenshot feeding the search sits in the screenshot-reading entry (both in [roadmap-kb.md](../roadmap-kb.md)).

## Closed 2026-10-26 (plan 100 Deck round, blocks L1 and L2)

Knowledge-base entries that passed on the Deck in plan 100's Deck round (2026-10-26 UTC), copied from [roadmap-kb.md](../roadmap-kb.md) with the closing result added.

- ★ `[KB]` **Story spoilers: the Search tab's entry lands on the section line, not on the new row** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane W, `34a707f9`, Haiku 5.5 high, on trial), unit-tested.**
  Searching "spoilers" or "how much" now lands the ring on the Default button of the "How much to hide" row.
  Deck (row **P100-SEARCH-TIER-01**, build dist `222279568b09`): "spoilers" gave one hit under bonsAI Settings; A opened the Settings tab with Story spoilers open and the ring on Default; B went back to the list with the ring on the same hit. "how much" gave 13 matches (one under bonsAI Settings) and landed the same way. Evidence `workshop:test-evidence/plan100-P100-SEARCH-TIER-01.json` and its three pictures.

- ★ `[KB]` **Yoshi's Story's "Starting out" note contradicted itself about its levels** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane Y, `551ca270`).**
  The first sentence of section 376 now says six worlds (pages) of four levels each, from the Mario wiki page re-read on 2026-10-25.
  Deck (row **P100-YOSHI-01**, with the night's library 2026.10.26 installed): "how do the worlds and pages work in Yoshis Story" attached three notes, including "Picking story pages and levels in Yoshi's Story". The answer said the game has six worlds, called pages, and that you pick one of four levels in the first world. One small point: it names four levels in the first world only, not four in each world. Evidence `workshop:test-evidence/plan100-P100-YOSHI-01.json` and its picture.

- ★ `[KB]` **Thumbs-down: "ranked lower by you" stays on an answer already saved after Undo** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane U, `1abd7a31`), unit-tested.**
  After "Not really" then "Wrong tip", Show details now shows "ranked lower by you" on that answer at once, and Undo takes it away.
  Deck (row **P100-LOWERED-01**): the opened note card read "Dreadnought Twins [ranked lower by you]" (the closed block shows no tag); Undo took the tag away on the same answer and the saved file went back to empty. The "Which note was it?" step did not appear because the answer had one note, so that step is still proven by its tests only. **Not fixed:** an older answer's saved tag stays until a new question is asked. Evidence `workshop:test-evidence/plan100-P100-LOWERED-01.json` and its pictures.

- ★★ `[KB]` **Thumbs-down: Undo shows only on the newest answer, so an older mark has no way back** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane U, four commits, tip `3a63a5d4`), unit-tested.**
  The Knowledge base section (Ollama tab) now shows "Lowered notes: N" with a Clear button under the Update/Remove row whenever N is above 0. Clear asks first, then the marks are emptied.
  Deck (row **P100-LOWERED-01**): two marks made the row read "Lowered notes: 2". Up from Clear lands on Update, and Up from the Reply style line lands on Clear. A on Clear asked "Clear lowered notes?" with the ring on Cancel; B closed the box and put the ring back on Clear; Clear then removed the row at once, put the ring on Remove and emptied the saved file. A reworded question brought the Dreadnought Twins note back first (the log said "demoted=-"). Evidence `workshop:test-evidence/plan100-P100-LOWERED-01.json` and its pictures.

- ★ `[KB]` **Route look: the shown steps are forgotten when the cache is cleared** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane R, tip `0152f6fa`), unit-tested.**
  The steps a person opened by hand now travel in the same per-game save as the ticks, load back with them and clear with them; the browser-storage copy is gone.
  Deck (row **P100-ROUTE-SAVE-01**): step 1 ticked and step 3 opened; the file held checked_ids ["1"] and revealed ["3"]. After Quick Access was closed and reopened, step 1 was still ticked and step 3 still open. After Clear cache the file no longer held the game's entry. **Limit:** the "covered again" half could not be seen, because Clear cache wipes the open view and routes are not kept in a saved chat, so no route was left to look at. Evidence `workshop:test-evidence/plan100-P100-ROUTE-SAVE-01.json` and its pictures.

- ★★★★★ `[KB]` **Community tip contribution: "Suggest as a tip"** — **DONE 2026-10-26, passed on the Deck (landed 2026-10-25, plan 100 lane J, five commits, tip `3ddbb2b5`), unit-tested.**
  Under a finished answer a "Suggest as a tip" button now shows (before Show details; it stays after a rating). A saves a note file under Desktop/bonsAI_logs/suggested-tips and shows "Saved <file>. To send it in: <link>" as text. With "Save files to Desktop" off, the line names the Permissions tab.
  Deck (row **P100-SUGGEST-01**): the Down walk visits Helpful, the new button, then Show details, no stop twice; B on the button goes to the tab bar, as B on Helpful does. A with saving on wrote game-20261026-014251.json (five fields: section_id, game_id, section_type, name, card) and drew the saved line with a GitHub new-issue link as text. On a fresh answer with saving off, A drew "Filesystem writes are disabled. Enable them in the Permissions tab." and wrote no file. The look probe found nothing. **Sighting for your eye:** the saved line sits behind the dock until the ring moves down. Your eye on the line's wording is still owed. Evidence `workshop:test-evidence/plan100-P100-SUGGEST-01.json` and its pictures.

## Closed 2026-10-26 (plan 100 retry round)

Knowledge-base entries that passed on the Deck in plan 100's retry round (2026-10-26 UTC, 03:50 to 04:07), copied word for word from [roadmap-kb.md](../roadmap-kb.md) with the closing result added.

- ★ `[KB]` **A thank-you or a date question draws a long reply that repeats the earlier boss advice** — **DONE 2026-10-26, passed on the Deck on the retry (landed plan 100 lane M2, `58961a50`, `0f7532a8`), unit-tested.**
  After a boss question, "thanks a lot for that" or "what is the date today" now gets one short friendly sentence: no earlier advice, no menu, no "Not in my notes" line; the next real follow-up still knows the boss. Such a turn is sent none of the earlier turns, one short-reply order instead of the Strategy, Expert or Speed orders, and no notes footers.
  **Deck 2026-10-26, reply half FAILED (row P100-THANKS-01):** 52 and 65 words repeating the boss advice; no notes attached. Evidence `workshop:test-evidence/plan100-P100-THANKS-01.json`. Earlier text: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-100-notes-moved-from-the-knowledge-base-roadmap-2026-10-25)
  **Deck retry 2026-10-26 (row P100-THANKS-01-try2, Deep Rock Galactic: Survivor running, a new chat):** "thanks a lot for that" drew "You are welcome." (4 words) and "what is the date today" drew "I cannot tell you the date today." (8 words); neither drew a notes block or a "Not in my notes" line. "how do I kill them" was answered about the Exploders, with three notes attached (Exploder, Acid Spitter, Dreadnought Twins). Evidence `workshop:test-evidence/plan100-P100-THANKS-01-try2.json` and its three pictures.

- ★★ `[KB]` **A crash sentence in a chat about a game gets the game's notes, not the crash tip** — **DONE 2026-10-26, passed on the Deck on the retry (landed plan 100 lane M1, `bee559fa`, `4397e870`).**
  In a chat about a game with nothing running, "my game keeps closing on its own", "the game wont even open" and "when I try to launch the game nothing happens" now reach the crash tip. The bare "crash" and "black screen" are unchanged. Four test sentences now route with a game running; nothing else moved among 717.
  **Deck 2026-10-26, FAILED (row P100-TIPS-01):** "my game keeps closing on its own" in the Hollow Knight chat got three Hollow Knight notes, no tip. Evidence `workshop:test-evidence/plan100-P100-TIPS-01.json`.
  **Deck retry 2026-10-26 (row P100-TIPS-01-try3):** "my game keeps closing on its own" reached the crash tips (domain compat, three shared crash tips attached, no footer line), in a chat whose own game was Grand Theft Auto: San Andreas (left over from earlier questions), and a reworded version ("the game keeps closing by itself") did the same in a chat whose own game was Hollow Knight, with no Hollow Knight notes. Evidence `workshop:test-evidence/plan100-P100-TIPS-01-try3.json` and its pictures.

- ★★ `[KB]` **GTA San Andreas is not found by its everyday names** — **DONE 2026-10-26, passed on the Deck on the third try (landed plan 100 lane M3, `b48e4baf`), unit-tested.**
  Typing "GTA San Andreas", "San Andreas", "GTA SA" or "Grand Theft Auto San Andreas" now brings up the San Andreas notes, including Body Armor, even in a chat about another game. Four names were added to the game's notes file; the Deck's library must be rebuilt for it (the retry round does).
  **Deck 2026-10-26, FAILED twice (row P100-FOUR-GAMES-01):** the typed name went to the chat's own game; the Deck's library held only two other names. The failure is in the evidence `workshop:test-evidence/plan100-P100-FOUR-GAMES-01.json` and `plan100-P100-FOUR-GAMES-01-try2.json`.
  **Deck retry 2026-10-26 (the third try of the four-games row, library 2026.10.26 rebuilt with six names for the game, nothing running):** "in GTA San Andreas what does body armor do", asked in a chat whose own game was Hollow Knight, attached the Body Armor note first, then Health pickups and Police bribes; the route line named the game by its typed name; no Hollow Knight or Portal 2 notes. The parent row stays partial and the Baldur's Gate 3 read is still owed, see evidence `workshop:test-evidence/plan100-P100-FOUR-GAMES-01-try3.json` and its picture.

- ★★★ `[KB]` **A troubleshooting question mostly never reaches the tips** — **DONE 2026-10-26, passed on the Deck after the retries (landed 2026-10-25, plan 100 lane T, seven commits, tip `ae8c59b6`); your read of the two new tips and the ten plain-word edits is still owed.**
  Five tips now carry the plain words people type, and two new tips (165: sound to the TV instead of headphones; 166: menus out of place on a TV, both "Researched, unconfirmed") fill the gaps. Of the 24 plain sentences, 17 now reach a tip (8 before) and 15 of the 22 that have a right tip reach it (5 before); none reaches a wrong tip.
  The 2026-10-25 follow-up (`5943260b`, the bare word "storage" no longer routes to the storage tips): [Detail](../roadmap-kb-details.md#plan-100-follow-up-note-moved-from-the-knowledge-base-roadmap-2026-10-26)
  **Deck 2026-10-26, FAILED in part (row P100-TIPS-01):** "it says there is no space left" reached the storage tips and "the screen goes black when I open it" the display tips; "my game keeps closing on its own" in the Hollow Knight test chat got three Hollow Knight notes and no tip (entry "A crash sentence in a chat about a game…"); the boss question attached no tip, as it should. **Fresh-chat retry P100-TIPS-01-try2 PASSED (Deck):** the crash tip attached (evidence `workshop:test-evidence/plan100-P100-TIPS-01-try2.json`). **Retry P100-TIPS-01-try3 PASSED (Deck) 2026-10-26:** the crash sentence reached the crash tips in a chat about a game too (see the entry "A crash sentence in a chat about a game…"; evidence `workshop:test-evidence/plan100-P100-TIPS-01-try3.json`). Evidence `workshop:test-evidence/plan100-P100-TIPS-01.json`.
  **Still owed:** your read of the two new tips and ten of the plain-word edits (the checks page). Earlier text: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-100-notes-moved-from-the-knowledge-base-roadmap-2026-10-25)

## Closed 2026-11-02 (plan 102 pre-go audit, D139)

Four knowledge-base entries closed by the maintainer's answer to plan 102 call 3 (decision D139, 2026-11-02), copied word for word from [roadmap-kb.md](../roadmap-kb.md) as they stood, with the four "Calls waiting on you" lines that asked about them. The category-card call (D41) had no Bugs entry, only its call line. Nothing was deleted.

**The four calls lines:**

- **Hide more draws fewer spoiler covers than Default: close or keep?** — **OPEN, raised 2026-10-25 (plan 100 lane X).**
  Measured twice: 20.6 against 23.8 covers in a hundred, and no story cover missed. See the Bugs entry of that name.
- **Hide less read 94.4 percent clean on the second run: close or keep?** — **OPEN, raised 2026-10-25 (plan 100 lane X).**
  First run 90.7, second 94.4. See the Bugs entry "under Hide less".
- **A made-up question attaches three weak notes at a score of 0.00: close as "the No close match line is the answer", or keep?** — **OPEN, raised 2026-10-25.**
  The numbers say no new floor. See the Bugs entry "three weak notes attach".

- **A card named after a category outranks the cards inside it** — **OPEN, raised 2026-08-31 (D41).** Kept open on
  purpose.
  **Measured 2026-10-24 (plan 98 lane F):** a category note came first in 3 of 279 questions (about 1 in 100); only one fits this entry. D41 stays your call. Word for word: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  [D41](../audit/maintainer-decisions-locked.md#d41--open-raised-2026-08-31--a-card-named-after-a-category-outranks-the-cards-inside-it)

**The Bugs entries:**

- ★★ `[KB]` **Story spoilers: Hide more drew fewer spoiler covers than Default on the PC answer test** — **MEASURED 2026-10-25 (plan 100 lane X), the maintainer decides.**
  First run: 23 covers in 100 answers against 29. **Second run: 20.6 against 23.8.** Hide more missed no story cover that Default kept. Contradictions: 92.6 clean against 88.9. Reports: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-100-notes-moved-from-the-knowledge-base-roadmap-2026-10-25)

- ★ `[KB]` **Story spoilers: under Hide less the answer test's no-contradiction rate read 90.7%, against 100%** — **MEASURED 2026-10-25 (plan 100 lane X), the maintainer decides.**
  First run 90.7% (`workshop:archive/research/kb-answer-eval-2026-10-24-p98b-open.md`). **Second run: 94.4% clean** (51 of 54; `workshop:archive/research/kb-answer-eval-2026-10-25-p100-open.md`).

- ★ `[KB]` **measure: on a made-up question, three weak notes attach with a keyword score of 0.00 every time** — **MEASURED 2026-10-25 (plan 100 lane X), the maintainer decides.**
  A floor at no keyword support clears the two made-up bosses but loses 3 right notes; a floor high enough to clear the other two loses 19. The "No close match" line already shows on all four. **The numbers say no new floor.** Reports: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-100-notes-moved-from-the-knowledge-base-roadmap-2026-10-25)

**Closed 2026-11-02 by call 3 (D139):** each of the four was closed as measured. The category card (D41) stays a measured case of about 1 in 100 and no code change.

## Done lines moved from roadmap.md 2026-11-02 (plan 102 pre-go audit)

Two older Done blocks moved word for word out of [roadmap.md](../roadmap.md) to bring it under its size limit. Nothing was deleted.

**Closed 2026-10-24 (plan 98 docs sweep 4, Deck blocks K1 and K3):**

- ★ `[KB]` **The Developer tab's test-library button no longer says the public download is not live** — **DONE 2026-10-24, passed on the Deck (row P98-SEED-HINT; evidence `workshop:test-evidence/plan98-P98-SEED-HINT.json`).** The hint shows in the help strip at the bottom of the panel while the button has focus. Full entry: [archive](roadmap-bugs-fixed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★ `[KB]` **Glossary words for every game** — **DONE 2026-10-24, both feature halves passed on the Deck (row P98-GLOSSARY-02; evidence `workshop:test-evidence/plan98-P98-GLOSSARY-02.json`).** Hollow Knight (11 underlined words) and Super Mario 64 (no Steam id) both open and close their peek. Reached players 2026-10-25: the maintainer published library 2026.10.25 (both channels read back and matched). The walk P86-GLOSSARY-WALK was re-saved and replayed with no differences 2026-10-25 (row P98-K1-REPLAYS, `workshop:test-evidence/plan100-P98-K1-REPLAYS.json`). Full entry: [archive](roadmap-completed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★ `[KB]` **The knowledge library update treats any different version as newer, and installs onto the Deck's own drive without asking where** — **DONE 2026-10-24, passed on the Deck (row P97-L9-KB-UPDATE; evidence `workshop:test-evidence/plan98-P97-L9-KB-UPDATE-try2.json`).** With a newer library than the published one installed, Update says "Nothing to do.", changes no files and keeps the status Installed. Full entry: [archive](roadmap-bugs-fixed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★ `[KB]` **The note's own words under the reply** — **DONE 2026-10-24; the last half (the "Not in my notes" line) passed on the Deck (row P98-NOTES-BLOCK-04).** Full entry: [archive](roadmap-bugs-fixed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★ `[KB]` **Questions with no real answer in the notes can get notes about the wrong subject** — **DONE 2026-10-24, passed on the Deck (row P98-NOTES-BLOCK-04; evidence `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04.json` and `workshop:test-evidence/plan98-P98-NOTES-BLOCK-04-game.json`).** The "No close match" line shows on screen for made-up subjects, with and without a game running, and not for real Glyphid Dreadnought questions. The wrong notes still attach and still reach the AI (keyword score 0.00, three notes every time on the made-up questions); what changed is the warning, which now shows. Full entry: [archive](roadmap-bugs-fixed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★ `[KB]` **With a made-up subject, the "No close match" line was sometimes skipped (row NOTES-BLOCK-04, the line half)** — **DONE 2026-10-24, same fix and evidence as the entry above.** Full entry: [archive](roadmap-bugs-fixed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★★ `[KB]` **A thumbs-down that stops a wrong note coming back** — **DONE 2026-10-24, passed on the Deck on the main flow (row P98-DEMOTE-01; evidence `workshop:test-evidence/plan98-P98-DEMOTE-01.json`, `workshop:test-evidence/plan98-P98-DEMOTE-01-game.json` and `workshop:test-evidence/plan98-P98-DEMOTE-01-undo.json`).** Not exercised on the Deck: the "Which note was it?" column, proven by its tests only. The note dropping out after three marks is proven by its tests only; the "ranked lower by you" tag was seen only with nothing running (`workshop:test-evidence/plan98-P98-DEMOTE-01.json`; with the game, `workshop:test-evidence/plan98-P98-DEMOTE-01-game.json`, only the order was proved). Follow-ups are in the knowledge-base Bugs. Full entry: [archive](roadmap-completed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★★ `[KB]` **Story spoilers: a "How much to hide" setting with tiers** — **DONE 2026-10-24, passed on the Deck (row P98-SPOILER-TIER; evidence `workshop:test-evidence/plan98-P98-SPOILER-TIER.json`).** The row walks and saves; Hide more drew a cover on the second wording; Hide less drew none, but that answer named no boss, so that half proves little. Full entry: [archive](roadmap-completed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).
- ★★★ `[KB]` **The route look for the strategy checklist** — **DONE 2026-10-24, passed on the Deck (row P98-ROUTE-01, second try; evidence `workshop:test-evidence/plan98-P98-ROUTE-01-try2.json`, saved walk `workshop:checks/P98-ROUTE-01.json`).** A 5-step checklist drawn as dots; Down walks each step once; A shows the first covered step with no tick, does nothing on a later covered step and ticks an open step; close and reopen keeps both. Full entry: [archive](roadmap-completed.md#closed-2026-10-24-plan-98-docs-sweep-4-deck-blocks-k1-and-k3).

**Closed 2026-10-24 (plan 98 docs sweep 2):**

- ★ `[KB]` **Measure answers with the character voice on** — **DONE 2026-10-24 (plan 98 lane F; evidence `workshop:archive/research/kb-answer-eval-2026-10-24-p98f-voice-off.md` and `workshop:archive/research/kb-answer-eval-2026-10-24-p98f-voice-alig.md`).** 63 questions, 3 tries each, the Deck's model name (gemma4:e2b-it-qat), the Ali G voice against no voice, the same evening. With the voice on, answers kept the note's facts 67.8 times in a hundred (74.6 with no voice) and never contradicted a note (96.3 with no voice). The follow-up menu showed when due 91.7 times in a hundred (94.4), spoiler warnings behaved the same (77.0 against 77.6), and answers clean on all three tries were 42.9 in a hundred (52.4). Full entry: [archive](roadmap-completed.md#closed-2026-10-24-plan-98-docs-sweep-2-moved-from-next).

---

<a id="done-for-v060"></a>

**Closed 2026-10-22 (plan 97 fourth sweep: Deck blocks D, E and F):**

- ★ `[ui]` **The About tab shows "Version 0.5.0" and no build id** — **DONE 2026-10-22, passed on the Deck (row P97-L6-ABOUT-BUILD).** The title line read "Version 0.5.0 · build f28c5fc4676d", the first 12 characters of the new bundle's hash. `workshop:test-evidence/plan97-P97-L6-ABOUT-BUILD.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[ui]` **On the About tab the Steam-drawn "Follow system" language dropdown reads as a light button to the look check** — **DONE 2026-10-22, passed on the Deck (look check QA-LOOK-01 on About).** The look check on About reported nothing at all, the language dropdown included. `workshop:test-evidence/plan97-QA-LOOK-01-About.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★★ `[ui]` **The About reply-language pick does not apply** — **DONE 2026-10-22, passed on the Deck (row P97-L2-LANGUAGE-PICK).** Czech picked in Steam's list showed on the button and the settings file read czech 0.6 s later; it held after a plugin reload, the next answer came in Czech, and Follow system put the file back. `workshop:test-evidence/plan97-P97-L2-LANGUAGE-PICK.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[focus]` **On the Ollama tab, Up from Find LAN can skip the PC address box and the Save row and land on the second switch** — **DONE 2026-10-22, passed on the Deck (row P97-L16-FINDLAN-UP).** Up from Find LAN landed on the PC address box 5 of 5; Up from the box reached the Save row and Down from it went back to the box. `workshop:test-evidence/plan97-P97-L16-FINDLAN-UP.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[focus]` **After A on an open glossary word sends the Explain further question, the ring is on nothing until the next press** — **DONE 2026-10-22, passed on the Deck (row P97-L12-EXPLAIN-RING).** After the second A the ring was on the question box within 1 s in all three reads; Down moved to Ask and Up moved back. `workshop:test-evidence/plan97-P97-L12-EXPLAIN-RING.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[reply]` **Maintainer's call: the glossary words are not underlined when the game is named but not running** — **DONE 2026-10-22, passed on the Deck (row P97-L5-GLOSSARY-NAMED).** With no game running, a Deep Rock Galactic: Survivor question underlined Kiting and Overclocks and A opened their box; a Hades question underlined nothing. `workshop:test-evidence/plan97-P97-L5-GLOSSARY-NAMED.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[focus]` **The ring does not show properly on the "How to use bonsAI" chip** — **DONE 2026-10-22, passed on the Deck (row P97-HR-HELP-CHIP-RING); CHIP-BUTTON-06 stays open.** With the D-pad on the help chip it has the soft blue layer and keeps its green border; without focus it is the plain green bar. `workshop:test-evidence/plan97-P97-HR-HELP-CHIP-RING.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[reply]` **Maintainer's ask: with the AI on a PC on the home network, the answer should stream in a little bit quicker** — **DONE 2026-10-22, passed on the Deck (row P97-L11-PC-PACE, second try); the recording goes to the maintainer's eye.** The PC pace averaged 57.1 frames a second against 56.1 for the Deck's pace over 13 whole windows. `workshop:test-evidence/plan97-P97-L11-PC-PACE-try2.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★★ `[ask]` **Asking about an attached screenshot answered "incomplete stream" and no answer, twice, with the Deck's own AI (gemma4:e2b-it-qat)** — **DONE 2026-10-22, passed on the Deck on the second try (row P97-L1-PICTURE-ANSWER); the first try failed and its cause was fixed.** The picture reached the AI in all three tries and the answers named the screen; the 410 KB one took 63 s (19 s of it a chat-summary step with the model cold) and sent 84 KB, a little over the rough 60 s and 70 KB lines. `workshop:test-evidence/plan97-P97-L1-PICTURE-ANSWER-try2.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[ui]` **At the Large text size, the Remove button splits its word and a few rows are cut or touch the panel's edge** — **DONE 2026-10-22, passed on the Deck (row P97-L13-LARGE-TEXT).** At Large every arrow sat 12 px from the edge and Story spoilers showed its name on two lines with no summary; at Normal the screenshot shows no sliver either. `workshop:test-evidence/plan97-P97-L13-LARGE-TEXT.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

- ★ `[QA]` **The test rig's settings snapshot tool can save a damaged copy** — **DONE 2026-10-22, passed on the Deck (row P89-RIG-SNAPSHOT, second try).** Three saved copies, each equal to a fresh copy of the live settings folder; the first call set the ten-day-old earlier copy aside. Calls 2 and 3 refuse until call 1 is restored (noted in the full entry). `workshop:test-evidence/plan97-P89-RIG-SNAPSHOT-try2.json`. Full entry: [archive](roadmap-bugs-fixed.md#plan-97-fourth-sweep-closed-by-blocks-d-e-and-f-2026-10-22).

## Closed 2026-11-03 (plan 102 sweep after the landings)

Knowledge-base entries closed in plan 102's sweep after the landings, copied word for word from [roadmap-kb.md](../roadmap-kb.md) as they stood, with the closing noted. Nothing was deleted.

- ★ `[KB]` `[QA]` **The note-model test script writes its JSON report even when told not to** — **OPEN, found 2026-10-25 (plan 100).**
  `scripts/kb/eval_kb_embed_models.py` always writes its JSON report into the workshop (around line 1870); the no-report flag only skips the text report. It overwrote a workshop file on 2026-10-25. Fix: honour the flag for the JSON file too.
  **Closed 2026-11-02 (plan 102 lane A, `ac224744`):** a PC-only fix. `--no-write-report` now keeps the JSON report out of the research folder too; the write step is its own helper, proven by `BakeoffReportFlagTests` in `tests/test_eval_kb_arms.py` (flag off: the folder stays empty; flag on: both files appear) and a hand run of `--arms-only --no-write-report` that left the folder unchanged.

- ★★ `[KB]` **ui: in a second checklist answer, the route's steps were drawn but the D-pad could not reach them** — **OPEN, found 2026-10-24 (plan 98 Deck block KR).**
  The ring went to the tab bar. One sighting, with a muddled setup. Evidence `workshop:test-evidence/plan98-P98-KR-REPLAYS.json` (the P98-ROUTE-01 line).
  **Closed 2026-11-03 (plan 102 block R0, row P98-ROUTE-01-try3):** not reproduced with a prepared setup. Down from the answer reached step 1 of the new list and nothing landed on the tab bar. The same try found a different problem on the way back (the Bugs entry about the Copy reply text icon). Older turns collapse under "N earlier", so two lists never show at once. Evidence `workshop:test-evidence/plan102-P98-ROUTE-01-try3.json`.

- ★ `[KB]` **Route look: no "Needs: …" part is written for steps that need an item or ability** — **VERIFY, landed 2026-10-25 (plan 100 lane P, `e5ba73bd`), unit-tested.**
  The checklist instruction now asks for ". Needs: <the thing>" on a step that needs an item, ability or unlock, in the shape the panel already draws.
  **Deck 2026-10-26, UNCLEAR (row P100-NEEDS-01):** two tries, no step carried a "Needs:" line. The first try (a branch button pressed first) drew four steps, one of them "Acquire Mothwing Cloak dash ability" with no "Needs:"; the second drew no list, so the AI did not use the shape. The maintainer decides whether the clause stays. Evidence `workshop:test-evidence/plan100-P100-NEEDS-01.json`.
  **Measured 2026-10-25 (plan 100 lane X):** the answer test cannot count "Needs" steps (first turns only; the two-turn pairs drew no checklist in 48 turns). The Deck check, a branch button first, is the only measurement.
  **Closed 2026-11-03 by the maintainer's call 7 (D139):** tried on the Deck in plan 100 (two tries, row P100-NEEDS-01) and plan 102 (two differently worded tries, ten steps in all, row P100-NEEDS-01-try3), never drawn once. The clause was removed in `9615dc19` (lane M3: the Strategy follow-up prompt is 183 characters shorter; the Default spoiler paragraph is untouched). Evidence `workshop:test-evidence/plan102-P100-NEEDS-01-try3.json`.

- ★★ `[KB]` **Story spoilers: under Hide more, a cover with no boss name in it still opens on a game with no story profile** — **VERIFY, landed 2026-10-25 (plan 100 lane V, tip `eab4f33e`), unit-tested.**
  The "How much to hide" setting now reaches the screen's cover rule. Under Hide more, a cover on a game with no story stays shut, on screen and in Copy; Default and Hide less are unchanged.
  **Deck 2026-10-26, UNCLEAR (row P100-HIDE-MORE-SCREEN-01):** Mario Kart 64 drew no cover in four tries under either setting (0 covers in about 450 reads), so nothing was judged; the fix stands on its tests. The next try needs a question that draws a cover. The row is back on Default. Evidence `workshop:test-evidence/plan100-P100-HIDE-MORE-SCREEN-01.json`.
  **Closed 2026-11-03 (plan 102 block R0, row P100-HIDE-MORE-SCREEN-01-try2), the Hide more half:** on Brotato (Strategy, no game, a fresh chat) a cover was drawn on 2 of 2 answers under Hide more and stayed shut, on screen and in the saved chat. The Default half did not pass: its cover was drawn but did not open by itself (a new Bugs entry). Evidence `workshop:test-evidence/plan102-P100-HIDE-MORE-SCREEN-01-try2.json`.

- ★★★ `[KB]` **Deeper answer checks** — **OPEN, added 2026-09-05.** The answer test cannot tell whether a reply was
  helpful or whether the model admitted not knowing. Add questions no card can answer, scored for an honest "I don't
  know", and a monthly read of ten replies by a person. **Sighting 2026-09-26:** a plain tip ("raise Render Scale") became
  advice that contradicts itself. [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#flow-l7-findings)
  **Closed 2026-11-02 as built (plan 102 lane F, landed `9070dead`, `b2828192`, `8c40311d`, `4b1ea742`, `63afa366`, `98c3ffab`):** the answer test scores whether the AI admits it does not know and whether it answers as if it knew; eight questions no note can answer; `--sample-for-reading N` writes N whole replies for a person to read. Measured: on the eight, the AI admitted it in 3 of 24 replies (all three the back end's "No close match" footer, none its own words) and answered as if it knew in 21 of 24 (`workshop:archive/research/kb-answer-eval-2026-11-02-p102-unknown.md`). The finding is a new entry in Next.

## Closed 2026-11-03 (plan 102 end audit)

One knowledge-base entry closed in plan 102's end audit, copied word for word from [roadmap-kb.md](../roadmap-kb.md) as it stood, with the closing noted. Nothing was deleted.

- ★★ `[KB]` **The eval cannot yet prove the meaning search rescues many questions** — **PARTIAL, counted 2026-10-24 (plan 98 lane F); thirty questions written 2026-11-02 (plan 102 lane I, `affaead1`).**
  Only 4 labelled questions got nothing from the word search, too few to gate a regression. Lane I wrote thirty questions built to get zero word-search hits on their note, each proved against the built library. The next step is a count of how many the blend rescues (the measurement lane's second half). Figures: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-98-notes-moved-from-the-knowledge-base-roadmap-2026-10-24)
  [Detail](../roadmap-kb-details.md#eval-fixture-cannot-see-a-recall-failure)
  **Closed 2026-11-03 (plan 102 lane X2, final library 2026.11.04, 583 notes):** of the thirty meaning-only questions the word search finds none in the first three, the blend 23 (9 first), the meaning search alone 28 (18 first). The gate's first reading is 23 of 30 rescued. Evidence `workshop:archive/research/kb-embed-bakeoff-2026-11-03-arms-p102-after.json`.

## Closed 2026-11-03 (plan 102 Deck block R1)

Two knowledge-base entries that passed on the Deck in block R1, copied word for word from [roadmap-kb.md](../roadmap-kb.md) as they stood, with the closing result added.

- ★ `[KB]` **The Sims 4 fire notes disagreed about firefighters** — **VERIFY, landed 2026-11-02 (plan 102 lane B, `f81d349e`, `cfbc67d8`), read back from the built library by the lane.**
  The older "Fires" note and the glossary's "Fire extinguisher" entry now follow the wiki: firefighters come on their own when a smoke alarm is in the room where the fire breaks out. Row P102-SIMS-FIRE-01 (block R1) is owed. Before: on the Deck 2026-10-26 the older note came first and the two notes disagreed, and that parent row is still owed (`workshop:test-evidence/plan100-P100-FOUR-GAMES-01.json`).
  **Closed 2026-11-03, passed on the Deck (row P102-SIMS-FIRE-01, build `9bc29b3c0500`, library 2026.11.04):** the attach line names three Sims 4 fire notes (Fire, Fires, Fire sprinkler panel); both notes that mention firefighters say a smoke alarm brings them on its own; the answer agrees and so does the glossary entry. Evidence `workshop:test-evidence/plan102-P102-SIMS-FIRE-01.json`. The parent row P100-FOUR-GAMES-01 is still owed (partial; the maintainer's read of the Baldur's Gate 3 notes).

  **Plan 102 lane H (`c4d7c54a`, `82a08ad8`, `6a9e7b0a`, `943b0f86`):** a new tip 167 for a Deck that cannot find its PC; 19 of 24 plain sentences now reach a tip and 17 the right one (17 and 15 before), none a wrong one, confirmed on the final library 2026-11-03 (a count from the search-test run, no separate report file). Row P102-FINDPC-01 (block R1) is owed. Older text: [Detail](roadmap-trimmed-2026-10-roadmap-kb-details.md#plan-100-notes-moved-from-the-knowledge-base-roadmap-2026-10-25)
  **Closed 2026-11-03, passed on the Deck (row P102-FINDPC-01):** tip 167 reached the model and the answer repeats its home-network and port 11434 advice; the Hollow Knight question attached no tip, and the Fallout 4 terminal question attached no network tip (three Fallout 4 notes, weak match). Evidence `workshop:test-evidence/plan102-P102-FINDPC-01.json`.

## Closed 2026-11-09 (plan 103 pre-go audit, D140)

One knowledge-base entry closed by the maintainer's answer to plan 103 call 5 (decision D140, 2026-11-09), copied word for word from [roadmap-kb.md](../roadmap-kb.md) as it stood. The call line that asked about it is in [the long notes](../roadmap-kb-details.md#plan-103-notes-moved-from-the-knowledge-base-roadmap-2026-11-09).

- ★★★ `[KB]` **Card style pass** — **MEASURED 2026-11-02 (plan 102 lane G), a tie; the maintainer decides (Calls).**
  Fifteen prose cards rewritten as labelled short lines kept every fact in 48 of 90 answers, against 44 of 90 for the prose cards (4.4 points apart), while the same library swung 18 points between its own two runs; four long starting-out cards failed every run in both shapes. **The measurement does not support the pass.** The rewrites are kept as `workshop:archive/research/card-style-rewrites-2026-11-02-p102.patch`.
  ([D67](../audit/maintainer-decisions-archive.md#d67--locked-2026-09-05--structured-cards-accept-prose))

## Closed 2026-11-09 (plan 103 sweep K1)

The full entries of the four items closed in plan 103's first sweep, copied word for word from [roadmap-kb.md](../roadmap-kb.md) and [roadmap.md](../roadmap.md) as they stood.

- ★★ `[KB]` `[QA]` **The answer test's samples are not independent: the same prompt gave the identical reply three times, so three samples can be one** — **OPEN, found 2026-11-02 (plan 102 lane E).**
  No seed is sent with a question, and no answer cache was found in the back end though the lessons file says one exists; plan 103 lane T2 settles it. It makes six questions at 0 of 3 together easy to produce with nothing changed. Report `workshop:archive/research/kb-crowding-read-2026-11-02-p102.md`.

- ★★ `[KB]` `[ui]` **Opening a spoiler cover on one answer lets the notes line show under every answer** — **OPEN, found 2026-11-09 by reading the code (not seen on the Deck).**
  One page-wide "a cover is open" switch decides it, so a protected note's name could show under an answer that is still covered. Plan 103 lane S1.

- ★ `[QA]` **After a plugin reload the Decky tab was missing from the Quick Access rail for over 100 s** — **OPEN, found 2026-10-17 (plan 94 block 7, build `e9b50cc8`).**
  Opening the plugin failed twice meanwhile. Related to the entry below. Evidence `workshop:test-evidence/plan94-P94-RING-STALL.json`.

- ★ `[QA]` **Opening the plugin with the test rig failed twice after a plugin reload** — **OPEN, failed again 2026-10-22 (plan 97 blocks A and D); fixed twice in the rig's repo (rig main `43afc0b`), still fails on a stricter check. Found 2026-10-11 (plan 88, build `68317980`); seen again 2026-10-12 (plan 92, build `d553a5b4`).**
  After a plugin reload with no game running, the first try to open the plugin failed in 3 of 3 rounds (round 1 on the connection to Steam's debugger, rounds 2 and 3 because the Quick Access pane did not appear); the next try always worked. Row **P89-RIG-OPEN-AFTER-RELOAD**.
  **Deck 2026-10-22 (plan 97 block D, build `15565346`, a new chat with the rig fix loaded):** a first set read 3 of 3 (when the plugin's tab was missing, the new steps that reopen the menu and wait for the tab worked by themselves in about 25 s), but a later read found the menu shut. A second set, with a read after each call, opened the plugin in 1 of 3: two failed 1 s after the reload with a debugger connection reset. Stays open, the rig's own. Evidence `workshop:test-evidence/plan97-P89-RIG-OPEN-AFTER-RELOAD-try2.json` (first set) and `-try3.json` (second set, FAIL).
  Every earlier note and evidence file, word for word: [roadmap-details.md](../roadmap-details.md#plan-97-fourth-sweep-notes-moved-from-the-roadmap-2026-10-22).

## Closed 2026-11-14 (plan 104 sweep K0)

One knowledge-base entry closed as measured by the maintainer's answer to plan 104 call 17 (decision D141, 2026-11-14), copied word for word from [roadmap-kb.md](../roadmap-kb.md) as it stood.

- ★★★★ `[KB]` `[QA]` **Measure how well the AI reads a screenshot: which game, which area, which boss** — **PARTIAL, added 2026-09-25. Step 1 done 2026-10-24 (plan 98 lane I); step 2 measured 2026-11-02 (plan 102 lane D); the boss-picture test of the picture's own guess ran 2026-11-11 and its rule was not met.**
  Step 1: a labelled picture set and a scoring script. **Step 2, on this PC:** the Deck's picture models read far better than its starter model (the game named 97 times in a hundred against 67 to 70): [Detail](../roadmap-kb-details.md#plan-103-end-audit-k9-notes-moved-from-the-knowledge-base-roadmap-2026-11-10).
  **Plan 103 (2026-11-09 to 11):** the set is now 52 pictures from 19 games (22 show a boss); you approved 23 of the 28 public boss pictures on 2026-11-11. **The picture's own guess, on this PC (two runs):** the rule to switch it on (about twice the right notes) is not met, so it stays off. On the 22 boss pictures the starter model found the right note less often with the guess (18 and 19 of 220, against 45 without) and `qwen3.5:4b` about one and a half times as often (47 and 57). The numbers: Detail. **Deck, block DP, 2026-11-10:** with a game running, 13.1 s (starter) against 26.4 s (`qwen3.5:4b`) (`workshop:test-evidence/plan103-P103-DP-TIMING.json`). Records `workshop:archive/research/picture-guess-search-2026-11-11-p5-run1.md`, `-run2.md` · [Detail](../roadmap-kb-details.md#plan-103-sweep-k13-notes-moved-from-the-knowledge-base-roadmap-2026-11-11)
  **Correction found 2026-11-14 (plan 104 sweep K0):** "22 show a boss" cannot be reproduced from the set's file: `tests/fixtures/screenshot_eval_v1.json` has 24 pictures with a boss or enemy name filled in (23 ids starting `p5-`, and `p1-oot-wolfos-pair`); the marks test used 22 of them.

## Closed 2026-11-17 (plan 105 sweep K0)

One feature entry closed by the maintainer's call of 2026-11-14 (decision D142, call 13: leave the list quiet and close the entry), copied word for word from [roadmap.md](../roadmap.md) as it stood.

- ★ `[ask]` **Intent packs later review** — **OPEN.** The quiet search aliases still ship. The maintainer decides whether to delete them, leave them quiet, or revive them under Developer ([D79](../audit/maintainer-decisions-archive.md#d79--locked-2026-09-06-raised-the-same-day--the-steam-settings-shortcuts-move-above-the-question-box)).
  The bundled Deck basics list ships switched on and is the only reason a whole sentence matches a setting: *can you help me with performance* returns three results (2026-09-06).
  Not in scope: bringing back Proton journal inject without a redesign. [Detail](../../../bonsAI-workshop/archive/45-settings-shortcut-card.md#5-two-things-about-the-search-that-are-not-obvious).

## Closed 2026-11-17 (plan 105 sweep 1)

Three feature entries closed, copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing line.

- ★ `[platform]` **The landing script keeps only the last lines of the Python test run, so a failure there cannot be named** — **OPEN, found 2026-10-24 (plan 98 landings).**
  Tonight the Python step failed under load in three landings and passed every time it ran alone. Keep the whole Python log so a failing test can be named.
  **Closed 2026-11-17 (plan 105, `ac1b69b8c`):** the landing script keeps each step's whole log in a file beside the landing log. It is a tool, proven by its lane's demo; no Deck row.

- ★ `[repo]` **Delete two pieces of code no screen uses: the AI characters' pixel-art avatars and the knowledge-pack manager** — **OPEN, found 2026-10-16 (plan 86 step 2), called for deletion in [D133](../audit/maintainer-decisions-locked.md#d133--locked-2026-10-16-raised-2026-10-16--plan-86-step-2-approve-the-cut-lists-and-the-folder-map-and-twelve-smaller-calls) call 9.**
  The avatars are about 1,170 lines that no screen draws. The knowledge-pack manager has no screen: four hook actions and four back-end calls. No player change either way. Where they sit: [folder-map-tabs-settings-models.md](../../../bonsAI-workshop/audit/clean-up-round-three/folder-map-tabs-settings-models.md) (the avatar art) and [folder-map-knowledge-search-notes.md](../../../bonsAI-workshop/audit/clean-up-round-three/folder-map-knowledge-search-notes.md) (the pack manager).
  **Closed 2026-11-17 (plan 105):** the old pixel-grid avatars were removed (`830b9fa91`) and the unused search-pack manager was removed (`192666fde`). No Deck row; the smoke pass covers it.

- ★★ `[reply]` **Which bundled characters copy a real person** — **OPEN, filed 2026-09-08 ([D74](../audit/maintainer-decisions-locked.md#d74--partly-locked-2026-09-05-raised-the-same-day--reading-answers-aloud-five-calls-locked-one-open)); the gate for the shelved character voices.**
  All 31 characters are named characters from games or TV, each voiced by a real actor. Owed: a one-line-per-character sweep of who owns it, whose voice it is, and whether a voice could be a type rather than a copy. No code; a document the legal check reads. [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).
  Not needed for 0.6.0 (plan 72): characters are text only. Still the gate before any character gets a voice.
  **Closed 2026-11-17 (plan 105, `f3735e52c`):** the document is [audit/bundled-characters-voices.md](../../../bonsAI-workshop/audit/bundled-characters-voices.md): for each of the 31 characters, whether a voice could be a type rather than a copy of one person's voice. 20 yes, 8 unclear, 3 no.

## Closed 2026-11-17 (plan 105 sweep 2)

One feature entry closed, copied word for word from [roadmap.md](../roadmap.md) as it stood, with its closing line.

- ★★ `[chips]` **The four chip styles still differ in small ways, and share no drawing code** — **OPEN, held until after the release ([D121](../audit/maintainer-decisions-locked.md#d121--locked-2026-09-30-raised-2026-09-30--plan-78-a-wider-bug-session-and-an-unattended-deck-pass-the-eleven-calls) call 10).**
  Folding them into one shared engine is a reshaping of code, so it waits. The rules for which chip comes next and how long it stays were already made the same in plan 78.
  What else differs (restart after an answer, wait after the highlight leaves, recent chips avoided, how each first appears) has not been re-checked against the code since.
  **Closed 2026-11-17 (plan 105 lane B2, `7238b87fe`, `eaf1e07b8`):** the fade and sideways-carousel chip styles were removed, and the answer scramble's unused looks; the chip row is decode, or plain swaps for less motion. No Deck row of its own; the Deck rows for the new default, P105-DECODE-DEFAULT-01 and P105-OLD-SETTINGS-01, are still owed.

## Closed 2026-11-17 (plan 105 sweep 3)

Three feature entries closed, copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing line.

- ★ `[reply]` **Terse answers are capped at about 40 words instead of three lines** — **VERIFY, built 2026-11-17 (plan 105 lane P1, `e6b1d172c`). Was OPEN, called 2026-10-16 (call 3 of [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page)).**
  Terse now asks for about 40 words, not three lines (three model lines wrapped to nine or more screen lines on the Deck's panel). Measured on this PC: answers were already about 27 words on average, so the cap is now stated in words rather than changing much. Related: the Done entry on the Terse slider stop (row P93-B13-TERSE-SLIDER).
  Owed on the Deck: row **P105-TERSE-40-01** (landed 2026-11-17, commit `e6b1d172c`; no Deck run yet).
  **Closed 2026-11-17 (plan 105 block D2, row P105-TERSE-40-01, build `eaf1e07b8`):** with the slider on Terse, three questions got prose answers of 16, 23 and 21 words (29 and 41 with the follow-up menu on two of them); the slider was put back to Balanced (`workshop:test-evidence/plan105-P105-TERSE-40-01.json`).
- ★★ `[ollama]` `[ui]` **AI models screen: a much bigger catalog and far simpler filters** — **VERIFY, built 2026-11-17 (plan 105 lane D5, `32160e5d8`, `9a852e2a9`, `73ae248e4`, `4ce042c00`). Was OPEN, reported 2026-10-13 by the maintainer (D142 call 4); look picked 2026-11-15, board 5, tab 3, C.**
  The list grows from 26 to 48 models, each read from its own page; an installed model never vanishes; two switches and word buttons replace the eleven filters; five open-licence models that were wrongly dimmed now count as open. The box opens on 30 rows, not the drawing's 17, because a model outside the licence setting is dimmed, not hidden. Older notes: [Detail](../roadmap-details.md#plan-105-notes-moved-from-the-roadmap-2026-11-17).
  Owed on the Deck: row **P105-MODELS-BOX-01** (landed 2026-11-17; no Deck run yet).
  **Closed 2026-11-17 (plan 105 block D2, row P105-MODELS-BOX-01, build `eaf1e07b8`):** both switches on, "31 models" beside them, the word buttons, "Installed 2"; the first three rows with the third dimmed; seven rows fully visible at once and eight after scrolling; Down from Advanced landed on "Fits this Deck"; Left and Right stayed in their line; 14 Downs and 15 Ups with every stop visible. Not tried: pressing the switches or the word buttons. On the Ollama tab "AI models" is a section line with a button inside it, so opening the box takes two presses (a Bugs entry) (`workshop:test-evidence/plan105-P105-MODELS-BOX-01.json`).
- ★★ `[reply]` **Decode as the default animation for answers and chips; new items animate in** — **VERIFY, built 2026-11-17 (plan 105 lane B2, `d8b75906e`, `7238b87fe`, `eaf1e07b8`). Was OPEN, reported 2026-10-13 by the maintainer (D142 call 6).**
  Chips decode and answers scramble for everyone; the Developer tab's Animations section is gone; the fade and sideways-carousel chip styles and the scramble's unused looks (chip-pace, fixed-tail, same, dim, cyan) are removed. The chip row is decode, or plain swaps for less motion. Only the thumbs row animates in under an answer (lane A4).
  Owed on the Deck: rows **P105-DECODE-DEFAULT-01** and **P105-OLD-SETTINGS-01** (landed 2026-11-17, commits above; no Deck run yet).
  **Closed 2026-11-17 (plan 105 block D2, rows P105-DECODE-DEFAULT-01 and P105-OLD-SETTINGS-01, build `eaf1e07b8`):** after an answer the chips decoded in and settled, and on a second question a 40 s recording showed the answer's whole stream as garbled green symbols settling word by word; the old settings file (six removed animation keys) loaded with no error and the keys were gone after the plugin's first save (50 keys to 44, nothing else lost). The thumbs row part moved to its own Verify entry (row P105-THUMBS-DECODE-01, could not run). Not looked at: the Developer tab's Animations section (hidden) and the frame rate (rows SCR-09 and SCR-10) (`workshop:test-evidence/plan105-P105-DECODE-DEFAULT-01.json`, `-try2.json`, `plan105-P105-OLD-SETTINGS-01.json`, `-after-save.json`).

## Closed 2026-11-17 (plan 105 sweep 4)

Closed after the Deck's blocks D3a (build `94a561bbf`) and D3b (build `1b45aa04b`), 2026-11-17. Each entry as it stood in Verify, with its closing note.

- ★ `[tabs]` **Each tab opens with its first section expanded** — **DONE 2026-11-17 (was VERIFY), built 2026-11-17 (plan 105 lane C1, `933dcac5f`). Was OPEN, asked 2026-11-11 by the maintainer.**
  Tabs with sections now open with their first section expanded. **Deck 2026-11-17 (block D1, build `60fb81b61`): Ollama and Settings passed** (only the first section open on arrival and after Main and back; a second section opened by hand closed again on leaving). **Developer tab still owed** (it was not shown; Show Developer tab is off). Row **P105-FIRST-SECTION-01**, `workshop:test-evidence/plan105-P105-FIRST-SECTION-01.json`.
  **Closed 2026-11-17 (plan 105 sweep 4):** the Developer tab passed in block D3a (build `94a561bbf`): it opens with exactly its first section, Knowledge base, open (`workshop:test-evidence/plan105-P105-FIRST-SECTION-01-try2.json`). Ollama and Settings had passed in block D1 (`workshop:test-evidence/plan105-P105-FIRST-SECTION-01.json`).
- ★ `[tabs]` **Tab sections slightly shaded, with bold titles** — **DONE 2026-11-17 (was VERIFY), shading built 2026-11-17 (plan 105 lane C1, `e3207aeb2`). Was OPEN, reported 2026-10-13 by the maintainer.**
  Each section on a tab is now one shaded block, as picked on board 5. With every section shut, the shading costs 25 points of height (planning had estimated 22). **Deck 2026-11-17 (block D1): Ollama and Settings passed** (the white ring showed on all four sides of a shaded line); **Developer tab still owed** (not shown), as is the look check on every tab. Row **P105-SECTION-SHADE-01**, `workshop:test-evidence/plan105-P105-SECTION-SHADE-01.json`.
  **Closed 2026-11-17 (plan 105 sweep 4):** the Developer tab's shading and ring match Ollama and Settings (block D3a, `workshop:test-evidence/plan105-P105-SECTION-SHADE-01-try2.json`). The look check ran on six tabs in block D3b (row QA-LOOK-01-p105, `workshop:test-evidence/plan105-QA-LOOK-01-p105-d3b.json`, one picture per tab beside it); the ring showed as a white frame on the tab bar in each. Judging the look of the pictures is the maintainer's.
- ★★ `[layout]` **Make the Show details chips take less room: three rows instead of five** — **DONE 2026-11-17 (was VERIFY), built 2026-11-17 (plan 105 lane A2, `e2277d72d`, `e77ac478d`, `5179e3764`, `a27bb06b0`, `48d2e0ed5`, `13afaeea8`). Was OPEN, asked for by the maintainer 2026-10-10 (checks page); design picked on the density board 2026-10-11 (option A of round 2).**
  The denser grid passed (Done, row P87-F3-CHIPS-GRID), but the usual eight chips still take five rows, about 210 px above the open box.
  Picked: short names in smaller pills ("Thought 16 s", "Spoilers: high", "gemma4:e2b"), so eight fit in three rows (the drawing measures three; the first note said two, about 74 px). The "This answer / Session" row and the "Chip 1 of 8" line go; Session becomes a dashed chip at the end that opens Sum up this chat. Each box keeps the chip's full wording under its title. The Show details line stays.
  Not chosen: one sliding row, a row of icons, the pills always under the answer with no Show details line. The full list of short names is on the board. [Density board, tab 1](https://claude.ai/artifact/MjXaLUjnoSLNseFaixcA6g) · [notes](../demos/mockup-board-2/README.md).
  Built: short names, smaller pills, Session as the dashed last chip; a Session chip landed on behind the dock is lifted clear of it; a Right press that finds the page without window focus is held. Owed on the Deck: row **P105-DETAILS-CHIPS-01** (landed 2026-11-17; no Deck run yet).
  **Closed 2026-11-17 (plan 105 sweep 4):** block D3b (build `1b45aa04b`): three rows of chips as the drawing has them, the chips come before the notes card, and Down from "Hide details" lands on the first chip (`workshop:test-evidence/plan105-P105-DETAILS-CHIPS-01-d3b.json`). The driver wrote FAIL against an expected two rows; two was the wrong number (the drawing measures three), so the row is read as PASS. Block D3a (build `94a561bbf`) had passed no "Behind this answer" line, no "This answer / Session" row, Session as the dashed last chip, the chips in order with every stop visible, Down from Session onto "Sum up this chat", B closing the panel with the ring on "Show details" and "Hide details" staying in view on reopening; it drew two rows of seven pills and Down met the wiki card first, which block D3b no longer saw (`workshop:test-evidence/plan105-P105-DETAILS-CHIPS-01.json`).
- ★★ `[chat]` **A day in the "N earlier" list can show one game at a time, and the whole list can flip to group by game** — **DONE 2026-11-17 (was VERIFY), built 2026-11-17 (plan 105 lane A6, `eea3a4517`, `edc16d7b4`, `5c0f37787`, `96d2ae129`, `39f015196`, `0633a2ad9`). Was OPEN, picked by the maintainer on the mock-up board 2026-10-10 (options C and Wild of round 2).**
  "N earlier" now groups its questions by game, an open day starts with game buttons in a mixed day, and Left or Right on the "N earlier" line flips the list between by-day and by-game. It departs from the drawing: the ring stays on the game button after A. [Mock-up board, tab 1](https://claude.ai/artifact/XyZfUSPGRZdm2P3mTGV9tR) · [notes](../demos/mockup-board/README.md).
  **Deck 2026-11-17 (block D2, build `eaf1e07b8`): UNCLEAR.** The by-game controls never appeared, because every question in the test chat was asked with no game running (`workshop:test-evidence/plan105-P105-EARLIER-BY-GAME-01.json`). Still owed: row **P105-EARLIER-BY-GAME-01** (landed 2026-11-17, commits above); the next block uses a placed chat with three games.
  **Closed 2026-11-17 (plan 105 sweep 4):** block D3a (build `94a561bbf`, a placed chat with three games, row P105-EARLIER-BY-GAME-01): one real Left changes the words to "by game" once and one Right back, with the ring staying on the line; one Right moves exactly one game button; A on Hades lists only Hades questions with the ring on the Hades button; Down then Up with no stop twice and every stop visible. The driver marked the route unclear: the first A on the "N earlier" line only opens the day list, and the game buttons show after a second A on the "Today" line (`workshop:test-evidence/plan105-P105-EARLIER-BY-GAME-01-try2.json`). The Search jump in both groupings was not part of this run; the free-play sweep passed separately (row P105-D3B-SWEEP-GAME).
- ★★ `[reply]` **The "Was this helpful?" row decodes in under an answer** — **DONE 2026-11-17 (was VERIFY), built 2026-11-17 (plan 105 lane A4, `da6be6278`). Was part of the entry on decode as the default (reported 2026-10-13 by the maintainer, D142 call 6).**
  After an answer finishes, the "Was this helpful?" words and their buttons decode in like the chips, and the buttons work while they do. **Deck 2026-11-17 (block D2, build `eaf1e07b8`): COULD NOT RUN**, because the change landed after that deploy; that build showed the row in plain words on its first frame (`workshop:test-evidence/plan105-P105-THUMBS-DECODE-01.json`). Owed on the Deck: row **P105-THUMBS-DECODE-01** (landed 2026-11-17, commit `da6be6278`; no Deck run yet).
  **Closed 2026-11-17 (plan 105 sweep 4):** block D3a (build `94a561bbf`, which has `da6be6278`): "Was this helpful?", Helpful and Not really show churned letters, then green cursors, then plain words, in about 0.5 to 0.75 s; "Suggest as a tip" and "Show details" fade in in the same frames (`workshop:test-evidence/plan105-P105-THUMBS-DECODE-01-try2.json`, pictures `-cursor`, `-mid-churn`, `-settled`, `-strip`). Not run: the ring on Helpful while it still churns (the churn lasts under 1 s; the tools cannot time it), and the reduced-motion case. The driver saved its recording over block D2's file `plan105-P105-THUMBS-DECODE-01.mkv`; the D2 result file is untouched.

## Closed 2026-11-17 (plan 106 sweep K9)

Feature and chip entries closed after the Deck's block W1 (builds `4dfa35f7e` and `2eef601e2`, 2026-11-17), copied word for word from [roadmap.md](../roadmap.md) as they stood, each with its closing note.

- ★ `[ui]` **A very small Text size choice** — **VERIFY, built 2026-11-17 (plan 105 lane C3, `2c676ac0a`). Was OPEN, reported 2026-10-13 by the maintainer.**
  A choice smaller than the old smallest, "Tiny", is added to the Text size buttons. **Deck 2026-11-17 (block D1):** four whole-word buttons and answer text at 9.6 px passed; the "Show details" line measured 8.0 px, not the 7.2 px the runbook expected (no 7.2 px text on Main; the base size may be 10 px, to be checked), so the row stays open (filed as its own Bugs entry; block D3a did not look at it again). Row **P105-TINY-TEXT-01**, `workshop:test-evidence/plan105-P105-TINY-TEXT-01.json`.
  **Closed 2026-11-17 (plan 106 sweep K9):** Row P105-TINY-TEXT-01 closed: the buttons and the answer text passed in block D1 (build `60fb81b61`), the 8.0 px reading is right (plan 106 lane F5, `7ce0aa2ef`), and the pictures are saved for the maintainer's eye (`workshop:test-evidence/plan105-P105-TINY-TEXT-01.json`).
- ★★ `[chips]` **Chip decode in step with the scroll** — **VERIFY, built 2026-11-17 (plan 105 lane B3, `6eda3b299`, `42151f945`, then `d15c3c94b`: a decoding chip starts sliding as soon as its readable words are written, aiming at about 0.2 s). Was OPEN, the maintainer, 2026-10-22 (the checks page, on the chip pace check).**
  When a chip's decode runs it pauses and settles slightly. The goal is for the decode across the whole chip to move in step with the text scroll.
  **Chosen 2026-11-16 (the maintainer, board 5, round 2, C; lane B3 of plan 105), the softer look for a long chip:** while the ring is on a chip whose words do not fit, it widens across the row on one line and its neighbours shrink to their first word and "…"; no second line, no change of height; chips without the ring slide as today. The look check's "cut words" false alarm was plan 104's (Done: "On Main, the second suggestion chip's words are cut").
  Built: the chip with the ring takes the row, so every word of a long chip shows, and the decode flows straight into its slide instead of stopping first. **Deck 2026-11-17 (block D2, build `eaf1e07b8`, before these two commits), row P105-M-CHIP-DECODE-WIDTH:** a long chip's label stayed 129.5 px wide; the letters churned about 1.3 s; the first slide came 1.46 to 1.54 s after settling, with about 1.0 s between slides (`workshop:test-evidence/plan105-P105-M-CHIP-DECODE-WIDTH.json`). **Deck 2026-11-17 (block D3a, build `94a561bbf`, before `d15c3c94b`): the soft ends PASSED** (row P105-CHIP-SOFT-ENDS-01: the ringed long chip widens on one line with every word, its neighbour shrinks to a first word and "…", the height stays 26 px; `workshop:test-evidence/plan105-P105-CHIP-SOFT-ENDS-01.json`), **and the decode measured a 0.45 to 0.55 s still pause** between the letters settling and the slide (`workshop:test-evidence/plan105-P105-CHIP-DECODE-STEP-01.json`). **Block D3b (build `1b45aa04b`) could not time the fix: no chip appeared** (same cause as the answer-end chips half; `plan105-P105-CHIP-DECODE-STEP-01-d3b.json`). Owed: row **P105-CHIP-DECODE-STEP-01**.
  **Closed 2026-11-17 (plan 106 sweep K9):** Deck, block W1c (build `4dfa35f7e`): measured from the page, no still pause between the letters settling and the slide; the slide began 0.12 to 0.93 s before they settled (plan 105 had measured a 0.45 to 0.55 s pause) (`workshop:test-evidence/plan106-P105-CHIP-DECODE-STEP-01.json`, recordings `plan106-P105-CHIP-DECODE-STEP-01-w1c.mkv` and `-w1c-try2.mkv`, not watched).

## Closed 2026-11-20 (plan 107 sweep K2)

Copied word for word from [roadmap.md](../roadmap.md), with the closing result at the end.

- ★ `[reply]` **Your notes win over Headline first: a note asking for a different opening should beat the house style** — **VERIFY, built 2026-11-17 (plan 106 lane H1, `4b21d3c06`; the maintainer's call, D143 call 2); passed on the Deck except deleting the note and the pictures. Was OPEN, the maintainer's call of 2026-11-17 (plan 106 § 2 point 2, D143); plan 106, lane H1.**
  Headline first is on for everyone, but a note that asks for a different opening, such as "Give me the full answer, no summary line first", now drops the house opening sentence for that question. Softer wording or moving the sentence did not make the notes win on this PC's AI (11 to 22 of every hundred answers still opened with a summary line); with the note dropping the sentence, 1 of 30 answers did, against 26 of 120 before.
  **Deck 2026-11-17 (plan 106 block W1, build `4dfa35f7e`): PASS**, the answer opened as one running paragraph with no set-apart summary line (`workshop:test-evidence/plan106-P106-HEADLINE-NOTES-01.json`). **UNCLEAR:** deleting the note (the Search tab only switches it off; the notes sheet removed it); **pictures could not run.** Row **P106-HEADLINE-NOTES-01** is still owed.
  **Closed 2026-11-20 (plan 107 sweep K2): passed on all three parts on the Deck's own screen (plan 107 block A2, build `ecbfaf7bb`, about 05:00 EST).** With the note kept for every game, the Soul meter answer opened as one 512-character paragraph with no set-apart summary line (before the note it opened with a lone 76-character sentence); the note was removed through the notes sheet (it said Removed, the file held 0 notes); the three pictures were real, different frames. Evidence `workshop:test-evidence/plan107-P106-HEADLINE-NOTES-01.json`.
- ★★ `[chat]` **A quiet cue that a cut question can be opened** — **VERIFY, built 2026-11-17 (plan 105 lane A5, `5ccf014a7` and `9989fb9b6`). Was OPEN, filed 2026-09-05 by the maintainer.**
  Chosen from four drawn options: the text fades at its right-hand edge only while the ring is on it, nothing for a finger. Built from the 2026-09-05 drawing, the closed one-line question; the open question's bottom fade is unchanged.
  **Deck 2026-11-17 (block D1, build `60fb81b61`): passed for the cut question** (without the ring "…" shows; with the ring the fade shows and the "…" is gone; ring moved off, "…" back). **Still owed: the short-question half** (no short closed question existed in the test chat, so it could not run). Row **P105-CUT-QUESTION-01**, `workshop:test-evidence/plan105-P105-CUT-QUESTION-01.json`.
  **Closed 2026-11-20 (plan 107 sweep K2): the short-question half passed on the Deck's own screen (plan 107 block A1b, build `ecbfaf7bb`).** The short question "Say hi." read no fade and the text was not cut, with and without the ring; the long question with the ring kept the 72 percent fade and the clip (329 wide in 245). The style sits on the question's title text; the header box reads clip with no fade either way. Evidence `workshop:test-evidence/plan107-P105-CUT-QUESTION-01.json`.
- ★★ `[focus]` **Pressing Left enough times reaches the Quick Access Menu** — **VERIFY, built 2026-11-17 (plan 105 lane C5, `5ee0f011f` to `9440b2116`, seven commits); passed on the Deck except the dock copy's own "Show details" wording. Was OPEN, asked 2026-11-11 by the maintainer.**
  **Deck 2026-11-17 (blocks D3b and W1):** the third Left goes out from the paperclip, an answer paragraph, "N earlier", the slider, "Show details", "Suggest as a tip", the first chip and "Hide details"; the tab bar wraps (`workshop:test-evidence/plan105-P105-LEFT-TO-MENU-01-d3b.json`, `plan106-P105-LEFT-TO-MENU-01.json`). **Still owed:** the dock copy's own wording; row **P105-LEFT-TO-MENU-01** (the related Show details fix is its own entry above).
  Spamming Left on the D-pad should eventually leave bonsAI's controls and land on the Quick Access Menu's own side list, the way other plugins let you out.
  Built: two Lefts in a row hold and the third goes out to Steam's menu, from the ask strip, the chat (answers, "N earlier", day lines), the chips, the sliders and the Search tab; a held Left never leaves; the tab bar still wraps. Since plan 105 the third Left in a row goes out on purpose (the wording of the old row LEFT-HOLDS-STILL-01).
  Older notes, word for word: [Detail](roadmap-details-closed.md#cancel-and-slow-controls-sweep-notes-moved-from-the-roadmap-2026-11-19).
  **Closed 2026-11-20 (plan 107 sweep K2): the dock copy's own "Show details" line passed on the Deck's own screen on the second try (plan 107 block A1b, build `ecbfaf7bb`).** Two Lefts held, the third reached Steam's side menu, Right came back. Evidence `workshop:test-evidence/plan107-P105-LEFT-TO-MENU-01-try2.json`.

## Closed 2026-11-20 (plan 107 sweep K6)

Copied word for word from [roadmap.md](../roadmap.md), with the closing result at the end.

- ★★ `[voice]` **"Install the starter set" also builds the voice engine program** — **DONE 2026-11-20: passed on the Deck's own screen (plan 107 blocks W2a and W2b, build `e7478cc84df3`, row P105-STARTER-VOICE-01). Was VERIFY, built 2026-11-17 (plan 105 lane D2, `3035a8287`, `85501ee4f`, `bfa36a4b0`). Was OPEN, called 2026-10-16 (call 2 of [D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page)).**
  The starter set now builds the voice engine program too, so the microphone can work straight after it; Cancel stops the build. This PC has no podman, so the stand-in can only show the "microphone step failed" message. The working case needs the maintainer's hand on the Deck.
  Owed: row **P105-STARTER-VOICE-01** (landed 2026-11-17, commits `3035a8287`, `85501ee4f` and `bfa36a4b0`; no Deck result yet). **Not run in plan 105 or plan 106:** the stand-in block S1. In plan 106 Steam had been restarted, but Big Picture would not come forward without a hand, so the block did not run; it needs the maintainer at the PC (`workshop:planning/assets/106-session-log.md`).
  **Closed 2026-11-20 (plan 107 sweep K6): passed on the Deck's own screen.** The first-time setup from a wipe built the voice engine and both speech models (tiny.en 77704715 bytes, base.en 147964211 bytes), and the engine check read ok. The first-time popup named the voice engine's sites before OK (ghcr.io, archive.ubuntu.com, security.ubuntu.com). The microphone permission was then turned on, and the microphone control recorded for 17 seconds and stopped, with both log lines and no error toast (transcript 0 characters: nothing was spoken). The middle label "Finishing voice input" was not caught. The plugin's own log folder was empty after the wipe; the two lines are in the Plugin Loader journal. Evidence `workshop:test-evidence/plan107-P105-STARTER-VOICE-01.json`, `workshop:test-evidence/plan107-P105-FIRST-RUN-STEPS-01.json`.

## Moved from roadmap.md 2026-12-02 (plan 109 sweep 3, closed by Deck passes)

One entry closed by a pass on the Deck in plan 109 (block B2), kept word for word, with a closing note.

- ★★ `[chat]` **At ten chats with no chat open, Ask shows the "pick a chat to delete" list first** — **VERIFY, built 2026-11-17 (plan 105).**
  With ten chats saved and none open, Ask now opens the delete list; on Cancel or B the question stays in the box (the maintainer's pick of 2026-11-19; the call is closed). Owed on the Deck: row **P105-TEN-CHATS-ASK-01**, which could not run on 2026-11-20 (the ten-chat state needs a plugin reload). [Long notes](../roadmap-details-2.md#at-ten-chats-with-no-chat-open-ask-shows-the-pick-a-chat-to-delete-list-first).
  **Closed 2026-12-02 (plan 109 sweep 3): passed on the Deck (block B2, build `952c74417e3a`).** The list read "You have 10 chats" (ten rows plus Cancel); a Placed chat was deleted from it, the question went into a fresh chat and was answered in 9.6 s, and the count was ten again; Cancel sent nothing and the question stayed in the box. Evidence `workshop:test-evidence/plan109-P105-TEN-CHATS-ASK-01.json`.

## Moved from roadmap.md 2026-12-02 (plan 109 sweep 5, closed by a Deck pass)

One entry closed by passes on the Deck, kept word for word, with a closing note.

- ★★ `[reply]` **An ending question's whole answer sits inside one spoiler cover** — **VERIFY, built 2026-11-17 (plan 106); passed on the Deck in part.**
  The cover, its opening and the "Spoiler hidden until complete" chip passed on the Deck 2026-11-17 (`workshop:test-evidence/plan106-P106-ENDING-COVER-01.json`); on 2026-11-20 the chip was not seen because answers finished in 4 to 5 seconds. **Still owed:** the follow-up choice drawn outside the cover; the maintainer picked on board 8 (tab 5) that it shows only after the cover is opened, so lane G5 built that, and it passed on the Deck 2026-12-02 (plan 109 block D1; `workshop:test-evidence/plan109-P109-G5-COVER-01.json`, see Done). Row **P106-ENDING-COVER-01**. [Long notes](../roadmap-details-2.md#an-ending-questions-whole-answer-sits-inside-one-spoiler-cover).
  **Closed 2026-12-02 (plan 109 sweep 5): nothing is owed.** The cover and its opening passed on the Deck 2026-11-17 and 2026-11-20 (the chip too, 2026-11-17); the follow-up choice after the cover is opened passed 2026-12-02 (lane G5). Evidence `workshop:test-evidence/plan106-P106-ENDING-COVER-01.json`, `workshop:test-evidence/plan109-P109-G5-COVER-01.json`.

## Moved from roadmap.md 2026-12-14 (plan 111 sweep K0, paperwork closes)

- ★★ `[ollama]` `[focus]` **X on a long job's controls stopped the job without asking: now X stops nothing, and only A on a Cancel stops a job** — **VERIFY, built 2026-11-20 (plan 107).**
  The small X sign beside Cancel is gone everywhere. On the Deck 2026-11-20 X stopped nothing on Permissions and A on Cancel stopped a download; other places were not tried. On 2026-12-01 (plan 109 block C) X on the card changed nothing (PASS); the other places could not run. Owes rows **P107-X1-UPDATE-ASK-X-01** (second half) and **P107-X2-CANCEL-ROUTES-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#x-on-a-long-jobs-controls-stopped-the-job-without-asking-now-x-stops-nothing-and-only-a-on-a-cancel-stops-a-job).
  **Closed 2026-12-14 (plan 111 sweep K0), a pointer only:** its two owed rows were never its own. **Still owed:** P107-X1-UPDATE-ASK-X-01 (second half) and P107-X2-CANCEL-ROUTES-01, carried by the entry about the D-pad reaching the download bar's Cancel on Search, Permissions and About.
- ★★ `[ui]` **The box before the first downloads is short: 59 to 95 words, nothing to scroll** — **VERIFY, built 2026-11-20 (plan 107).**
  The same words in a third of the length, in its four forms. The downloads-off form passed on the Deck 2026-12-02 at 83 words (plan 109 block W1b); the downloads-on form is still owed (see the starter-box entry above). Owes row **P107-N1-SHORT-BOX-01** in [the plan 107 test list](../testing-plan-107.md). [Long notes](../roadmap-details-2.md#the-box-before-the-first-downloads-is-short-59-to-95-words-nothing-to-scroll).
  **Closed 2026-12-14 (plan 111 sweep K0), a pointer only:** its owed form was never its own. **Still owed:** the downloads-on form, rows P107-N1-SHORT-BOX-01 and P103-STARTER-BOX-01, carried by the starter-models box entry.

## Sweep K9 closes

Moved from roadmap.md on 2026-12-19 (plan 111 sweep K9). Two Verify entries closed on the outside screen's readings of 2026-12-19 (block O), copied line for line as they stood before this sweep.

- ★★★ `[ollama]` `[ui]` **The Ollama tab looks dated: fold Cancel into the buttons and modernise the look** — **VERIFY, built 2026-11-17 (plan 105); the second half built in plan 106.**
  Update and Install now turn into one job card with its own Cancel, Test connection is one live status line, and a download bar shows at the panel's foot while the card is out of sight. **Still owed:** row **P105-OLLAMA-BUTTONS-01**, the "Turn on internet downloads?" box and the ring back on Update, on the outside screen (Quick Access closes under a box on the Deck's own screen). [Long notes](../roadmap-details-2.md#the-ollama-tab-looks-dated-fold-cancel-into-the-buttons-and-modernise-the-look).
- ★★ `[ui]` `[perms]` **Settings has a switch for the notice after a Steam screenshot** — **VERIFY, built 2026-12-11 (plan 110d; the switch `34eeec4e4` and `bcb17c53d`, the hidden folder watch `c0948aa8f` and `f24dab3a6`); the notice itself is the next entry.**
  Under Screenshot quality, "Offer to ask about new screenshots" starts off and shows its help line; A flips it, and it stays flipped after the panel is closed and reopened. The watch stops when the Kids lock goes on. Passed on the Deck 2026-12-11 (build `928f0c438`; row **P110D-SWITCH-01**, `workshop:test-evidence/plan110-P110D-SWITCH-01.json`; the section was already open when the walk began, so one step was skipped). The free-play sweep and the look check on Settings passed on the Deck's own screen (22 stops, none out of view; `workshop:test-evidence/plan110-QA-FREE-PLAY-01-settings-b5.json`); **still owed:** both on the outside screen. Under the Kids lock the switch is now greyed and off (see the Verify entry on the Kids lock's switch, above). Rows in [testing-plan-110.md](../testing-plan-110.md).

## Closed by the maintainer's looks, moved 2026-12-24

Entries as they stood, then what closed them.

### "Ask anyway" sits inside the warning's own bubble (closed 2026-12-24)

- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107).**
  **Owed:** the maintainer's eye on the picture; row **P107-L1-ASK-ANYWAY-LOOK-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#ask-anyway-sits-inside-the-warnings-own-bubble-moved-by-plan-114)

**Closed 2026-12-24:** the button is in the right place: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026, no note. The two other character colours were never seen (the check's words are out of date).

### Make the preset chips look more like chips (closed 2026-12-24)

- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60.**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Passed on the Deck by measurement (the agent chip's blue fill on 2026-11-17, `workshop:test-evidence/plan106-CHIP-BUTTON-06.json`). **Still owed: your eye** on the chip pictures (row **CHIP-BUTTON-05**) and on the agent chip (row **CHIP-BUTTON-06**). [Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Long notes](roadmap-details-2.md#make-the-preset-chips-look-more-like-chips).

**Closed 2026-12-24:** accepted by the maintainer's word in chat, 24 December 2026, "Looks are good"; the page has no mark for this card.

## A switch that turns the suggestion chips off altogether (closed 2026-12-25, plan 117)

- ★★ `[chips]` `[ui]` **A switch that turns the suggestion chips off altogether** — **VERIFY, built 2026-12-24 (plan 117, `1cd04fdec`); two things FAILED on the Deck and are cured since.**
  Two, One or Off in Settings, from [board 22](../demos/mockup-board-22/README.md). On the first build the empty row was 16.8 points, not 28, and One crashed the panel (`workshop:test-evidence/plan117-B3-CHIPS-OFF.json`); the rest passed.
  Owes row **P117-CHIPS-OFF** again, in [testing-plan-117.md](../testing-plan-117.md). Its help words were not drawn, for your eye.
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-B4-CHIPS-LIVE.json` and `plan117-B4-CHIPS-ONE.json`.

## Closed by the Deck rounds of test builds 4 to 8 (2026-12-25, plan 117)

- ★★ `[perms]` **Ask for a permission in the chat, where it is needed** — **VERIFY, built 2026-12-24 (plan 117, `6c31725f7`, `cce4e2072`, `649b89fd8`, `139cf27fe`); most of it passed on the Deck.**
  Passed: **P117-PERM-ALLOW**, **-NOT-NOW**, **-HELD**, **-TWICE**, **-NO-GAME**, **-DOUBLE**, **-PRESSED** (`workshop:test-evidence/plan117-B4-PERM-DOUBLE.json` and its neighbours). Since then Allow is deaf for half a second, a pressed card takes a second press, and the whole card stands above the box.
  Still owed: **P117-PERM-KIDS**, **-WHOLE**, **-BACK** (the Kids lock half) and **P117-NOT-NOW-FAST** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C4-PERM-WHOLE.json`, `workshop:test-evidence/plan117-C4-STILL-STUCK.json`, `workshop:test-evidence/plan117-C4-NOT-NOW-FAST.json`, `workshop:test-evidence/plan117-C4-LOCK-TABS-PERM-KIDS.json` (pretend lock; the real one needs a child account, filed under Bugs).
- ★★★ `[reply]` **"Did it work?"** — **VERIFY, built 2026-12-24 (plan 117, `d3f2dfe9b`, `fd0842de2`); on the second test build.**
  Five minutes after boss advice, "I beat ..." and "Still stuck" stand where the suggestions were. With no list of steps, "Still stuck" sends the question at once. Picked on [board 22](../demos/mockup-board-22/README.md).
  Owes rows **P117-WORK-*** in [testing-plan-117.md](../testing-plan-117.md).
  **Closed 2026-12-25:** `workshop:test-evidence/plan117-C5-WORK-ASKS.json`, `workshop:test-evidence/plan117-C5-WORK-STUCK.json`, `workshop:test-evidence/plan117-C5-WORK-BEAT.json`, `workshop:test-evidence/plan117-C5-WORK-QUIET.json`, `workshop:test-evidence/plan117-C6-TICK.json`.

### Closed 2026-12-25 (plan 117): two features and one call

Closed on 2026-12-25; the results are under Done in [roadmap.md](../roadmap.md#done-after-v060). The entries as they stood:

- ★ `[KB]` `[ui]` **What should the notes be called on screen?** — **OPEN, a call for you, 2026-12-25 (plan 117).**
  "Game notes" sounds like video games only, and they cover Linux and Steam too. Drawn three ways on [board 24](https://claude.ai/artifact/6755AW55Xi6sJhhPcrY67j).
- ★ `[repo]` **Install bonsAI once from the README's address, as a new person would** — **VERIFY, owed since the 0.6.0 release (plan 99, step 9); no list carried it until now.**
  The release was published, but nobody has yet installed it from the address the README gives and used it from a clean start. For the maintainer's hands, or a Deck block that may wipe nothing. [Plan 99](planning/99-merge-to-main-and-the-0-6-0-release.md) stays in `docs/planning` until it is done.
- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **VERIFY, built 2026-12-24 (plan 117, `15614ee27` "GitHub now builds with one pnpm and one Node", `3aa12a417` the release robot makes a draft); owes one run on GitHub.**
  Nothing a person would notice. Carried from plan 24. If the zip run fails, `15614ee27` alone is taken back. [Plan § 5](../../bonsAI-workshop/archive/24-track-a-ci-baseline.md) · [Long notes](roadmap-details-2.md#two-small-build-setup-tidy-ups-left-deferred-on-purpose-in-2026-08).

## Closed by plan 118's test build 1 on the Deck, moved 2026-12-27

- ★ `[ui]` **"Sum up this chat" keeps the menu open and the button says how it goes** — **VERIFY, built 2026-12-26 (`011c3e1e2`).**
  The chat does not move (picked on board 25). Row **T1-SUM-UP**.

**Closed 2026-12-26 (plan 118):** passed on the Deck, test build 1 (`e2f5579e9`), row T1-SUM-UP, `workshop:test-evidence/plan118-T1-SUM-UP.json`.
