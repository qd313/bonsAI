# Maintainer decisions locked (refactor / handoff)

> **Settled decisions before D90 were split out on 2026-09-24 (plan 65).** They now live, word for word, in [maintainer-decisions-archive.md](maintainer-decisions-archive.md). This file keeps D90 onward, plus any decision that is still open, deferred, or only partly answered, whatever its number.

> **Moved from** [roadmap.md](../roadmap.md) **2026-08-04.** Full decision record for D1–D15, execution order, and cleanup candidates. Active index: [roadmap.md](../roadmap.md). Reorg commit: `ba2e5c5` (`git show ba2e5c5`).

Evidence lives in this audit folder — especially [05-plan.md](../../../bonsAI-workshop/archive/05-plan.md).

---

## Decisions needed

Open questions that need a maintainer call before the work can continue. Written
in plain language on purpose — each one says what the situation is, what your
choices are, and what happens either way. **Locked calls (2026-08-02 for D1–D6,
2026-08-03 for D7–D10)** are in
[Maintainer decisions locked](maintainer-decisions-archive.md#maintainer-decisions-locked--2026-08-02); implement
from that section when it disagrees with an option above.

**One deferred (D38, now being acted on through D68).** D53 and D54 were answered 2026-09-05 as D65 and D66; D67 closed the structured-cards call; D68 and D69 were locked the same day (D69 waits on a library read for its title list). **D45–D52 were locked 2026-09-01** from the knowledge-base answer-quality plan ([planning/30-kb-answer-quality-plan.md](../planning/30-kb-answer-quality-plan.md)); **D53 and D54 are open** pending an explanation the maintainer asked for. The eval "D40" of 2026-08-31 is **D40b** from 2026-09-01 (resolved by D51). **D38** — the fusion weights, raised 2026-08-29 by D37's
first measurement — is **deferred at the maintainer's request** pending more data, more games and
more questions; it is not waiting on a decision today and nothing about the weights changes until it
is. **D37**, the blind holdout rows, was endorsed and locked
2026-08-29, and the measurement it was gating was run the same day (see D37 for the numbers and the
two findings that came out of them). **D39 and D40 are locked 2026-08-29 as well** — D39 by the
corpus gap sheet, and **D40** in discovery for **Terse mode**, before a line of code for it exists.
Before that, D18 — raised 2026-08-05 by the step 11 friction test — was locked as
option A on 2026-08-27 and implemented the same day.
**D32, D34 and D35 are all locked and implemented** (2026-08-27) — three separate causes of the one
*Clear cache* bug, which is now fixed and confirmed on device. **D33 is locked and implemented**
(2026-08-27, option C at 26px); it still owes a look on the Deck, which is what the maintainer asked
for. **D23–D27 were raised and locked during the RAG
work of 2026-08-18 to 2026-08-21; D28–D31 were raised and locked 2026-08-22.** Everything else
D1–D31 is locked; **D19 is superseded by D20** (below), and **D31 renumbers the superseded one to
D19b**. See the table below for D1–D15 and the sections below for D16, D17, D19–D31.

**Session handoff for the 2026-08-18 to 2026-08-21 RAG work:**
[session-handoff-2026-08-21.md](../../../bonsAI-workshop/archive/session-handoff-2026-08-21.md) — what shipped, what the numbers
are now, and what is still owed.

> **Numbering collision, flagged 2026-08-18 and resolved by [D31](maintainer-decisions-archive.md#d31--which-of-the-two-d19s-keeps-the-number)
> on 2026-08-22.** The superseded corpus-licence question becomes **D19b**; the live
> *"Can you reach the strategy corpus without the game running?"* keeps **D19**.

---

## Cleanup candidates — locked and executed 2026-08-02

### D38 — DEFERRED at the maintainer's request (raised 2026-08-29) — What ships is beaten by half of itself on the blind rows. How should that be acted on?

**Maintainer's position, 2026-08-29, in their own words: "I need more data, more games, more
questions before I can make an informed decision."** So this is **not** open for an answer yet, and
nothing about the fusion weights is to be changed until it is. What the deferral asks for is being
built — see *What is being done about it* below.

**The situation, in plain language.** The plugin finds knowledge cards two ways: **word matching**
(cards containing the words you typed) and **meaning matching** (cards that mean the same thing,
even sharing no words). It blends the two lists into one ranking, and each way currently gets an
**equal vote**.

The first measurement against the blind holdout rows says that equal vote is costing us:

| Split | keyword | vector_only | rrf (ships) |
|---|---|---|---|
| tune (n=117) | 75.2 / 86.3 | 74.4 / 91.5 | **75.2 / 91.5** |
| holdout (n=92) | 51.1 / 70.7 | **64.1 / 83.7** | 56.5 / 79.3 |

*(top-1 / top-3. Run of record:
[../archive/research/kb-embed-bakeoff-2026-08-29-arms.md](../../../bonsAI-workshop/archive/research/kb-embed-bakeoff-2026-08-29-arms.md))*

**On the blind rows the meaning half alone beats the shipping blend by 7.6 points of top-1.** The
reason is legible: the blind questions share no wording with their card by construction, so the
word-matching half has nothing to go on — and because it still gets an equal vote, it drags good
answers down the ranking.

**Why this is a decision and not just a number to change.** The weights
([knowledge_base_service.py:60-68](../../py_modules/backend/services/knowledge_base_service.py))
were never tuned. They were set equal and locked on 2026-08-09 with an explicit instruction: *"Equal
weights stay; do not 'tune' from a later peek at holdout."* That rule is correct — tuning after
peeking is how a ship gate quietly stops being one. But **the only split it is legitimate to tune
against said "change nothing"**: on tune, the blend was already the best arm available. So the rule
that keeps the gate honest was also blocking the fix the gate had just asked for. That is the knot,
and it is why this went to the maintainer rather than being quietly re-weighted.

**The options as they stood when it was raised.**

- **A — give tune the missing kind of question, then tune normally.** Write blind rows into `tune`
  so tuning can finally see keyword-hostile questions, sweep the weights on tune alone, and spend
  one holdout confirmation at the end. Costs writing effort; keeps the gate intact. Recommended.
- **B — re-weight from reasoning, then spend one holdout check to confirm.** Fast, but it uses up
  some of the gate's honesty and cannot be repeated.
- **C — change nothing.** Accept that the blend does worse on realistic questions than one of its
  own halves. Defensible while there are no users; less so after the first one.

**What is being done about it while it is deferred**, all of it option A's groundwork and none of it
touching a weight:

1. **51 blind rows added to `tune`** (`V2-BLINDT-01`…`51`), 2026-08-29 — the split had **zero**
   before, which is the whole reason it could not see the defect. Labelled tune 117 → 168. Method
   and disclosures: [kb-blind-tune-rows-2026-08-29.md](../../../bonsAI-workshop/archive/kb-blind-tune-rows-2026-08-29.md). **Every
   tune figure in the table above is superseded by this (R4)**; holdout is untouched.
2. **A weight sweep on `tune` only** — measuring whether any keyword/vector ratio looks better than
   equal, which is the legal move under the lock. Result to be recorded here.
3. **More games** — the maintainer asked for these explicitly. Flagged rather than started, because
   [knowledge-base.md](../knowledge-base.md) § Phase 5 locks *"no net-new titles in Phase 5"*
   (2026-07-30), sending catalog growth to Phase 8. Net-new titles therefore need that lock revisited
   first, and a title list only the maintainer can supply. Deepening the existing 13 is Phase 5 work
   and is gated on Phase 4 passing on the Deck, which is now all but complete.

**Not to be done meanwhile:** no weight change, and no tuning against holdout, whatever a later
number looks like.

---

### D41 — OPEN (raised 2026-08-31) — A card named after a category outranks the cards inside it

**Closed 2026-11-02 by the maintainer (D139, plan 102 call 3):** a category note came first in 3 of 279 questions (about 1 in 100), only one of them a real case, so no change was made.

**One real regression** came out of the Hades split. `V2-S-HADES-02` asks *"which weapon is
easiest"* and expects `Stygian Blade`, whose card says *"the safest thing to learn on"*. It now
returns `Weapon aspects`, `Shield of Chaos`, `Adamant Rail` — the right card is not in the top three
at all.

The cause is plain: **`Weapon aspects` contains the word *weapon* and the six weapons do not.** They
are named `Stygian Blade`, `Eternal Spear` and so on. Before the split, one card was called
*Starting weapons* and won the same match honestly, because it *was* the answer.

**What must not be done:** rewording the Blade card to say *"easiest"*, or renaming `Weapon aspects`
to dodge the match. Both are fitting the corpus to a test question, and this repo has already
recorded that failure mode once ([00-phase0.md](../../../bonsAI-workshop/archive/00-phase0.md)).

**The real question:** should a card whose name is a *category* sit in the same pool as cards that
are *instances* of that category? Options:

1. **Accept it.** One tune row is wrong; the shipped `rrf` arm may well rank it correctly, and this
   was never measured per-case for `rrf` — the per-case data only exists for the keyword arm.
   **Measure `rrf` per-case before deciding anything.** Cheapest and most likely correct first step.
2. **Give instance cards their category word.** Name them `Stygian Blade (weapon)` and so on. Fixes
   retrieval generally rather than for one question, at the cost of clumsier chip labels — and chip
   width is already a known problem on a 300px column.
3. **Fold `Weapon aspects` into the mechanic it belongs beside** (`Mirror of Night`, `Darkness, keys
   and gems`) so the category name stops competing with the instances.

**Recommended first step is (1)** — the finding rests entirely on the keyword arm, which is not what
ships, and the tooling does not currently write per-case results for the fusion arms.

**Measured 2026-10-24 (plan 98 lane F, `workshop:archive/research/kb-embed-bakeoff-2026-10-24-arms.md`):** on 279 strategy questions with a recorded right note, a category note came first in 3 (about 1 in 100). Only one of them (V2-S-RDR2-06, "how to get a better horse early": Horse breeds first, Horse bonding second) fits this entry; the other two name the category themselves. D41 stays open and the maintainer's call.

### D74 — PARTLY LOCKED 2026-09-05 (raised the same day) — Reading answers aloud: five calls locked, one open

Raised by the feasibility memo [planning/42-read-aloud-feasibility.md](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md),
the fourth of the six features planned one at a time on 2026-09-05. What the memo found, in one breath: the Deck
has had a voice of its own since SteamOS 3.7.13 (June 2025, added for Steam's screen reader); the plugin's
microphone code already knows how to reach the Deck's sound system from the background program; a natural
voice is one Apache 2.0 runner program (28 MB) plus one voice file (63 MB), no compile, no container. The one
unknown is speed beside a running game, and that is a Deck measurement, not a guess.

**What a person will notice.** A **Read aloud** button under the answer. Sound starts within about a second,
keeps going when the menu closes, and stops on a second press or a new question. Hidden spoiler blocks are
never read. With a character selected, later, the voice matches the character's type.

**The calls.** Each has a recommendation; none is locked.

1. **Which voice in Phase 1?** (a) the Deck's own voice only, no download, robotic; (b) the natural voice only,
   which needs a download before the button does anything; (c) both, the Deck's own voice from day one and
   the natural voice as an optional download that takes over once installed. *Recommended: (c).*
2. **Read new answers automatically when the menu is closed?** (a) yes, in Phase 1, as an off-by-default
   setting; (b) later. *Recommended: (a).* The in-game case is where listening beats reading.
3. **A hidden spoiler block is skipped: say so, or stay silent?** (a) one short phrase, *a spoiler is hidden
   here*; (b) silence. *Recommended: (a).*
4. **Phase 2's rule: stock voices only, never a copy of a real person's voice.** Yes closes the legal gate
   for good; no reopens it with lawyers. *Recommended: yes.*
5. **Split the roadmap entry** into Phase 1, read aloud (three stars) and Phase 2, a voice per character
   (two stars, after Phase 1), retiring the five-star line? *Recommended: yes.* The five stars priced not
   knowing any of the above.
6. **Voice licences.** Every Piper voice carries the licence of the recordings behind it. (a) ship only
   voices whose recordings are public domain or attribution-only, name them in About; (b) any voice that
   works. *Recommended: (a).* A voice is a model, and the plugin's tiers are about models.

**What is not a call.** Sound leaves through the background program, the way the microphone comes in;
the screen side is the fallback if that fails on the device. The text read is the toast preview's text
(plan 38's helper) split into sentences. Tables and code are announced in one phrase, not read out. Ollama
cannot speak and nothing on its roadmap changes that.

**Before any build, whatever the answers:** Deck rows TTS-FEAS-01 to 03 in the memo, under half an hour
over SSH, when the Deck is free. Row 05, the natural voice beside Deep Rock Survivor, decides whether the
natural voice is the default or an option.

**Locked 2026-09-05, the maintainer's answers.**

1. **Phase 1 uses the Deck's own voice only.** No download. The natural voice moves to Phase 2.
2. **Reading new answers on their own when the menu is closed ships in Phase 1**, as a setting, off by
   default.
3. **A skipped spoiler block is said out loud**, one short phrase.
5. **The roadmap entry is split.** *Read answers aloud* is two stars now that no download is in it; *A voice
   per character* is three stars, since the download moved into it. The five-star line is retired.

**Call 4, revised the same day.** The maintainer does not want a stock reader for the character voice and
is not asking for a copy of a named performer: they want an invented character voice with a heavy regional
accent, like the ones the character mode already writes. The rule as written allows that; it forbids only a
real person's voice without that person's consent. The memo's § 6 now has three ways: a stock British voice
from a 109-speaker consented pack, picked by region; an invented voice designed once on the PC from a
description, or a five-second recording of the maintainer's own voice, copied on the Deck by a small model
that runs on two CPU cores (unmeasured on the Deck; row 04 measures it); or the design model on the Deck
itself, which is a no. The call now: (a) the stock regional voice first; (b) straight to the invented voice,
after the Deck check; (c) both, stock first, invented when the check passes. *Recommended: (c).*

**Call 6, the pros and cons the maintainer asked for.** The question is whether the plugin ships only
voices whose recordings are public domain or attribution-only.

For:

- It keeps the plugin's promise. The default tier is open source only, and a voice is a model; a person who
  chose that tier gets no surprise in the voice list.
- The voices we want qualify anyway. The British 109-speaker pack and the standard American voice are
  attribution-only; the Kokoro and Kitten voices are Apache 2.0. Little is lost.
- Attribution is one line in About, the same line whatever the tier.
- Non-commercial voices bite people who stream or make videos with the plugin on screen; an
  attribution-only voice never does.
- One rule, no judgement calls later.

Against:

- Some of the best-sounding voices in the Piper set are non-commercial and would be out, so the very best
  voice is not in the picker.
- It needs upkeep: every new voice's card has to be checked before it is added, and voice cards are
  sometimes missing a licence or wrong about it, so checking the card is not always enough.
- It is a rule about recordings, not about what the plugin does. A person playing alone is never touched
  by a non-commercial clause; for them the rule only removes choices.
- An invented voice (call 4, way 2) sidesteps the question for the character voice but not for the plain
  reader.

A middle path: the voice list follows the tier setting the models already use. On the default
open-source-only tier, only public domain and attribution-only voices, named in About. On the looser
tiers, non-commercial voices too, marked as such, the way open-weight models are marked today.
*Recommended: the middle path.* Open until the maintainer says.

**Locked later the same day: call 4 is the invented voice.** The maintainer: "invented one sounds more like
what we need to go for." So way 2 in the memo's § 6: design the voice once on the PC from a description,
or from a five-second recording of the maintainer's own voice; copy it on the Deck with the small cloning
model. Row 04 decides whether the Deck can carry that model beside a game; the stock regional voice is the
fallback if it cannot. Never a real person's voice without their consent.

**Call 6, what would be out.** The maintainer asked which voices the attribution-only rule excludes. Every
English Piper voice's licence card was read on 2026-09-05; the table is § 6.1 of the memo. In one
breath: out on every tier, *lessac*, Piper's best-known American voice, because its recordings are
research-only and the licence forbids building voice products with them (a correction: the memo's first
draft called it attribution-only). Looser tiers only, because non-commercial: *ryan*, the two *hfc*
voices, *l2arctic* and *semaine*. Unclear until a voice folder is read: *alan*, *amy*, *danny*, *kusal*.
Everything else is in, including the British 109-speaker pack, the 904-speaker LibriTTS packs, and every
Kokoro, Kitten and Pocket TTS voice.

**Call 6, reframed by call 4.** With an invented voice for the character, the plugin can design its own
reader voice the same way, and then no stock voice is needed for anything. The stock list becomes an
optional extra. The call now: (a) the plugin's own designed voice as the reader, no stock list; (b) the
designed voice plus the stock list as an extra, filtered by the model tier setting, *lessac* never; (c)
stock voices only for the plain reader, filtered by tier. *Recommended: (b).* Open.


**Locked 2026-09-08, after the OmniVoice research (memo § 3.1 and § 6.2).** The maintainer asked why the heavy
voice work cannot be done once, up front. It can, for the voice; it cannot for the words, which are new every
answer and must be read on the device by a fast reader. The calls:

7. **The bundled characters' voices are made up front on the maintainer's PC.** OmniVoice designs each one from
   keywords or a short clip; what ships is a five to ten second clip per character, read on the device by the
   small copying model through the runner. If that model is too slow beside a game (memo row 04), the fallback
   is a trained Piper voice per character, made on the PC from OmniVoice-generated speech, about 60 MB each,
   downloaded on demand.
8. **A custom character's voice is a later version.** Type a name, press *Generate voice*, wait minutes once;
   the device runs the OmniVoice design step locally, then the copying model reads in the result.
9. **An optional OmniVoice download button in Settings is acceptable.** No mixed Deck-and-PC setup.

**Locked later the same day.**

10. **The custom voice step runs on the device, with the warning *minutes on a Steam Deck, seconds on a stronger
    machine*.** The maintainer's thinking, which the call keeps: bonsAI runs on any SteamOS machine, the Deck is
    the floor, a stronger machine may take seconds where the Deck takes minutes. What settled the wording: the
    slowness is about reading every answer live, not about a one-time design step, so a few minutes once, with a
    progress bar and the game closed, is a wait a person accepts even on a Deck. On SteamOS the local build is
    the community C++ port with its Vulkan backend, not the Python original, because there is no package manager
    and no NVIDIA driver; that port is one person's project, unreleased, and never timed on an AMD chip. So:
    local through the port for the one-time design step on every machine; the measured time shown after the
    first run; live reading with OmniVoice never on the device; **the LAN speech server is not built**, and is
    reopened only if the port fails its Deck test. **That half-day test (memo row 07) is phase 0 of the
    custom-voice work**; nothing else in it starts first.

**Open, raised 2026-09-08.**

11. **May voices made with a non-commercial model ship inside the plugin?** OmniVoice's weights are CC-BY-NC;
    a clip or a trained voice made from its output is not the weights, and whether the licence reaches output
    is unsettled. A blogger who trained a Piper voice from another program's speech did not publish it for this
    reason. *Recommendation:* ask the team in an issue before any clip ships; design the voices meanwhile,
    since the answer changes only whether they ship. Fallback: the maintainer's own recorded clips where one
    accented voice will do, and the consented stock voices of memo § 6.1 for the rest.

**Roadmap, 2026-09-08:** the ★★★ character-voice entry reshaped as *Voices for the bundled characters*; added
★★★ *Trained voices for the bundled characters*, ★★★ *Full-quality reading from a LAN PC* (deliberately not
built, later the same day) and ★★★★ *A voice for a custom character*.

**Shelved 2026-09-08, later the same evening.** The maintainer shelved calls 7 to 10, the character voices, after
a conversation about whether imitating Ali G or the Heavy by keywords alone would be fair use. The reason in one
breath: the feature is technically possible and cheap (memo § 6.2), but fair use is a copyright rule and a voice
is not a copyrighted work; what protects a voice is each person's right to their own identity, which the newer
AI-voice laws extend to simulations with no "free use" exception; every one of the 31 bundled characters is a
named character owned by a studio and voiced by a real actor, and Ali G is a living comedian's own persona; the
realistic risk is an actor's complaint, a takedown or a store removal, and OmniVoice's own terms forbid
impersonation. Memo § 6.4 has the summary. **Two gates before unshelving:** a written sweep of the 31 characters
(studio, actor, living persona, whether a voice could be a type rather than a copy), filed as the two-star
roadmap item *Which bundled characters copy a real person*, and a legal check by a person qualified to give one.
Call 11 stays open. *Read answers aloud* and the natural reader voice are not shelved; they have no character in
them. Roadmap: the three character-voice entries marked shelved with the reason; the sweep added.

### D75 — OPEN (raised 2026-09-06) — The model speed readout: six calls before anything is built

Raised by [planning/43-model-speed-readout.md](../../../bonsAI-workshop/planning/43-model-speed-readout.md), the fifth of the six
features planned one at a time. The five-star benchmark's own gate said to descope to a one-shot readout if
timings do not hold still; nobody ran the gate; the plan takes the descope now and lets the readout's record
answer the gate over time.

**What a person will notice.** In the model picker, a small badge per installed model: *9 words/s*, or *not
timed yet*. Under Show details, one plain line: how long the answer took, how long the model took to load,
when the first word came, how many words a second, and which game was running. In the Ollama tab, the last
few timings per model with their dates and conditions. A button, *Time this model now*, that asks one fixed
short question and reports the same line. Nothing is reordered for them, ever.

**Why it is cheap.** Every answer already carries its seconds and its model in the diagnostics the Developer
details chip shows; Ollama already reports the load, reading and writing times at the end of every stream
and the plugin reads only the counts beside them. Words a second is a division. The running game is already
in every Ask's context.

**The calls.** Each has a recommendation; none is locked.

1. **Both halves, or the record alone?** (a) the record with its badge and lines, no button; (b) the record
   plus the button. *Recommended: (b).* The button is what turns the bake-off's Deck half into ten presses
   and the only way to time a model that has never been picked.
2. **Where the numbers show.** (a) picker badge, Show details line, Ollama tab readout; (b) Show details and
   the Ollama tab only; (c) Developer tab only. *Recommended: (a).*
3. **Timing with a game running.** (a) run and record, the game's name on the entry; (b) warn first, then
   run; (c) refuse until the game is closed. *Recommended: (a).* A number with the game named is a true
   number, and the game-running case is the one people live in.
4. **Write each timing to the Desktop notes file too**, one line, when notes are on? (a) yes; (b) no.
   *Recommended: (a).* It reuses the notes writer and fills the bake-off sheet from a text file.
5. **The five-star entry.** (a) retire it; the ranking half lives in the details file behind the record's
   data; (b) keep it beneath this one. *Recommended: (a).*
6. **Stars.** Two for the record alone, three with the button. *Recommended: three.*

**What is not a call.** The badge is the last answer, not an average; averages of a game-running number
and a desk number are a number of nothing. The button's question is fixed, general and spoiler-free, thinking
off, a small cap, so numbers compare across dates. The record is cleared by Clear all plugin data. Nothing
leaves the device.

### D82 — LOCKED 2026-09-06 (raised 2026-09-06) — Leaning the search on meaning wins on the measurements and breaks three rules we set on purpose

**Status: measured, tried, reverted. Nothing changed in the plugin. The numbers below are real and repeatable.**

**What was measured.** Nine different balances between the word search and the meaning search, run over the full
266-note library. Only one beat today's even split on **both** measures at once, and it was the one that counts the
meaning search twice as much as the word search:

| | right note first | in the top three |
|---|---|---|
| Today's even split, tuning questions (168) | 65.5% | 88.7% |
| Leaning on meaning, tuning questions (168) | **69.6%** | **89.9%** |
| Today's even split, held-back questions (135) | 37.0% | 51.9% |
| Leaning on meaning, held-back questions (135) | **43.0%** | **53.3%** |

The held-back questions are the honest test — no tuning is ever allowed to look at them. It won there too, and the
direction agreed on both sets independently. D68 authorised making this change on exactly this evidence.

**Two warnings about those numbers before anyone reads them as a win.**

1. **The ranges overlap.** This is a consistent direction, not a separated result. "Lean on meaning, the evidence is
   thin" is the honest one-line summary.
2. **The held-back numbers look far worse than the old ones (37% against about 70% in August) because the test got
   much harder, not because the search got worse.** The held-back set grew from 36 questions to 135 by adding blind
   questions about twelve newly added games, written by someone who had not read a single note and who described
   things instead of naming them. That is the new floor.

**Why it was reverted.** Making the change breaks three tests, and all three are guarding behaviour we chose on
purpose, not implementation detail:

1. **A note whose meaning-index has not been built yet gets buried.** Today, a note that is the best word-match still
   comes first even when its meaning-index is missing — there is a deliberate mechanism keeping it there. Halve the
   word search's weight and any note that *does* have a meaning-index outranks it. In plain terms: **a freshly added
   note could be pushed out of sight until its index is built.**
2. **The meaning search can now push aside a strong exact word match.** There is a test whose name is literally the
   rule — a note found by meaning may compete, but must not unseat the top word match. With the change it does. In
   plain terms: someone who types words that exactly match one note could be shown a different note first.
3. **A locked decision (D22) stops holding.** Preferring a topic was chosen over filtering by it, so a clearly better
   match elsewhere still surfaces. One of its cases stops surfacing.

The arithmetic behind all three is the same and it is not subtle: at equal weight, a note ranked first by words and a
note ranked first by meaning score the same. Halve the word weight and **the meaning-first note always wins**, in every
tie, everywhere.

**So this is not the two-constant flip D68 described.** D68 authorised acting on the measurement. It did not consider
that the same change quietly overturns three named guarantees, one of them a locked decision. Pushing it through would
mean editing those three tests to expect the opposite of what they were written to protect, which is a design decision
rather than a measurement one. That is why it stopped here.

**The options.**

1. **Leave the weights alone. Recommended for now.** The evidence is a direction, not a result, and the cost is three
   rules we set deliberately — including new notes being buried before their index exists, which would land exactly
   during a corpus release.
2. **Take the change and accept all three consequences**, updating those tests to match. Worth about four points on
   "right note first". Do this only if the three behaviours above are genuinely not wanted any more.
3. **Get the win without the cost. Recommended as the follow-up.** Keep the weights even and change the tie-break
   instead: let meaning rank higher *only* where there is no strong word match, and keep the existing protection for a
   note whose meaning-index is missing. That targets the same gap without touching any of the three rules. It is real
   work rather than a constant change, and needs its own measurement.

**ANSWERED 2026-09-06 — hold, and here is the condition for lifting it.** The maintainer's words: *"don't lean the
search towards meaning until its meaning index is built."*

So this is not a permanent no. It is a rule with a trigger. Leaning the search on meaning is blocked **for as long as
a note can exist whose meaning index has not been built yet** — because that is the case where the lean buries a
brand-new note out of sight. The moment every note is guaranteed to have its meaning index before it can be searched,
the objection in point 1 above disappears and the change can be reconsidered on the numbers, which are already on
record here.

The other two objections (a strong exact word match being pushed aside, and the topic-preference case) are **not**
covered by that trigger and still need answering separately if the lean is ever taken.

Weights stay even for now. The measurements stand.


## Refactor round two (plan 51): the calls from the planning discovery, 2026-09-09 to 2026-09-11

Eight grouped entries. Each locks the calls the maintainer made in the three-round discovery for
[plan 51](../planning/51-refactor-round-two.md), with the options passed over. The plan holds the
phases, the numbers and the worker instructions; this file holds only what was decided and why.

### D90 — LOCKED 2026-09-11 — Docs: archive by status, split the two giant docs, one neutral guide

**Raised** by the measurement that the testing doc is 315 KB and the roadmap 109 KB, that the repo
rule makes every landing read both, and that every doc was touched inside 90 days so age cannot
say which are stale.

#### The calls

- **Every doc gets one of four statuses:** active, shipped, superseded, abandoned. A cheap model
  proposes the list with a reason per doc; the maintainer confirms it once; the bookkeeper moves
  the files.
- **Archived docs are deleted 90 days after archiving,** and only when the maintainer says yes
  to a list of the overdue ones. Nothing is deleted automatically.
- **The roadmap and the testing doc are split** into a small current file and an archive file
  each. The rule to update both before marking work done stays; they just get small.
- **The orientation file shrinks** to under 8 KB and stops carrying hand-typed counts; a
  generated facts block replaces them. Four of its numbers were wrong on the day of measuring.
- **The neutral guide becomes the one guide** for a human and for any AI tool that reads it;
  the Claude file keeps only what is Claude-specific.
- **The 464 committed device-run files:** the ones a testing row cites move to the evidence
  folder; the rest leave git. New run files can no longer be committed by accident.
- **The lessons that live only in Claude's memory on this machine** move into a repo doc in the
  handoff phase, so other tools and people can read them.

#### Passed over

- Archiving by age: impossible here, the repo is young and active.
- Automatic deletion: a person says yes to a list, every time.

### D91 — LOCKED 2026-09-11 — Cursor is dropped; two personas survive in a tool-neutral form

**Raised** when the maintainer said Cursor will not be used on this project again and asked what
a tool-neutral persona would lose against a Claude-tailored one.

#### The calls

- **Delete the Cursor folder and the Cursor log-capture example script,** after two moves: the
  D-pad focus rule is rewritten into the neutral guide with the two corrections from the review
  saved on 2026-09-11 (its pointers into a settings file went stale, and it names a low-level
  focus handoff that a safer helper has since replaced), and each Cursor skill is compared against
  the guides so nothing they lack is lost.
- **Cursor mentions come out of the six live docs** that carry them. The changelog and the
  archive keep theirs as history.
- **The FOSS advocate and the security auditor survive** as one neutral body each, readable by
  any tool, plus a five-line Claude wrapper that pins the model and the tools and says "follow
  the body". One copy of the content, both benefits.

#### Passed over

- Keeping the folder for a possible return: the maintainer was clear it will not return.
- Claude-only agent files: other tools could not read them.
- Neutral files only: that loses the automatic pick-up, the model pin, the read-only tool set and
  the separate context window, and the last two matter most for an auditor.

### D92 — LOCKED 2026-09-11 — Headers and comments: length follows the file, never counts or line numbers

**Raised** when the maintainer asked whether the "three or four lines to a paragraph" limit should
go up, and asked that any of their own arbitrary rules be flagged when they hurt the priorities.

#### The calls

- **No fixed cap.** A small helper gets three to six sentences; a normal file a paragraph on
  what it is for and how it fits, plus a gotchas list when there is one; a big file adds a
  walk-through of its main flow, naming the functions in order, as long as it needs; a long
  function gets two or three sentences at the top, and a numbered step list when very long.
- **Keep the existing labels** as the skeleton, rewritten in plain words, plus "How it works" for
  big files and "Gotchas" when there are any. 278 of 298 files already carry the labels.
- **Names of files and functions are allowed inside code comments.** The plain-language rule is
  for what the maintainer reads.
- **Headers never carry counts or line numbers.** A checker verifies that every header is present,
  has its sections, and that every function it names still exists. A script gathers every header
  into one generated map of the code, which replaces a hand-written architecture doc.
- **A header cannot rescue a 1,480-line function.** The giants left unsplit get a "split later"
  roadmap entry so the next maintainer knows it is debt, not design.

#### Passed over

- The original cap: the maintainer flagged it as an arbitrary limit that could hurt maintainability.
- A new header format: it would touch all 298 files for no gain over the labels already there.

### D93 — LOCKED 2026-09-11 — The Deck is the gate; the preview is shelved; device checks are queued

**Raised** when the maintainer asked for a recording of the same check on the Deck and in the
in-IDE preview, and the preview turned out to be stuck on its loading screen.

#### The calls

- **Deck checks at the end of the delete, reshape and explain phases,** and after any merge that
  touches focus. Between those, the automated checks stand alone.
- **Any merge that touches D-pad focus goes to Opus after a device measurement.** Kept even
  though it is slower.
- **The preview is shelved.** It has never got past "Loading plugin preview" on this machine, its
  command channel accepts commands and never answers them, and it produced no image. It is not a
  gate and nothing in the plan depends on it. It is sorted with the other tooling in the docs
  phase, not fixed here.
- **Device checks are queued.** One runner per batch, holding the wake lock, running the ready
  check before every row. The ready check caught a build mismatch on 2026-09-09 before a single
  press.
- **Two tool fixes made on 2026-09-11 stand:** the Deck recorder asks the compositor for its
  video stream by numeric id, because asking by name connects but never delivers a frame; the walk
  tool writes an evidence file only for a named run, and the runs folder is ignored by git. Both
  are uncommitted until the maintainer says, and the plugin-studio server must be restarted to
  load them.

#### Passed over

- The preview as the gate between device checks: it does not load.
- Fixing the preview inside this plan: out of scope; shelved.

### D94 — LOCKED 2026-09-11 — Models and budget: the spawn line at 75%, enforced by a hook

**Raised** by the maintainer's first priority, tokens, and their ask that the one running the
session stop spawning workers before a limit hits and find a good stopping point.

#### The calls

- **Fable at max only for this plan and the review at the end of each phase.** Opus at extra-high
  effort runs each phase, lands, writes the freeze commit and does every behavior-touching step.
  Sonnet at high effort does the lanes, the tooling scripts, the docs triage, the tests, the merge
  step and the bookkeeping. Haiku stays on trial for sorting docs, existence checks and header
  drafts for small files, one batch in five checked by Sonnet, every use logged. Scripts do
  everything mechanical.
- **The spawn line.** The share of the five-hour window past which no new agent may start: 75%
  for a trial, one number in the project settings, changed by the maintainer saying "raise the
  spawn line to N". It is the figure the usage screen shows and it is account-wide.
- **A hook enforces it.** Past the line, a request to start an agent is refused with a plain
  message; the lane in flight finishes and commits; the session lands what is green, writes the
  handoff note and stops.
- **A phase starts only below half the spawn line.**
- **If a script cannot read the usage figure,** the maintainer reads the usage screen once and
  says the number, and the script maps token totals from the local session logs to a percent.
- **Every worker's cost goes into a ledger** from its completion notice.
- **Lanes:** three for behavior-adjacent work, up to six for purely scripted passes. The Workflow
  tool may fan out read-only work to Sonnet or Haiku workers; the maintainer gave that go on
  2026-09-09.

#### Passed over

- Watching the budget by the session runner alone: goodwill is not enforcement.
- Fable running execution sessions: earlier measurement put it behind most limit hits.

### D95 — LOCKED 2026-09-11 — The rules that are enforced by a check, and the list of numbers that may only improve

**Raised** when the maintainer asked what we have learned that can be enforced so the code is
written well from now on, not just cleaned once.

#### The calls

- **A list of numbers that may only get better,** with the 2026-09-09 measurements as the start
  values and the targets in the plan. The verify command fails if any number gets worse. It is
  what keeps the project from drifting back.
- **One verify command** with a quick mode (types plus the tests related to the change) before
  every lane commit, and a full mode (everything plus the build and the snapshot check) at every
  merge. It prints only failures, at most 40 lines.
- **Back-end method names are generated into a front-end type,** so a typo in a call name fails
  the type check instead of failing on the device. The one method nobody calls is deleted; all
  other names stay frozen.
- **Each setting is declared once,** so a new setting stops touching 18 files and 30 places. This
  is its own step in the reshape phase.
- **Only exact copies, and copies where one value differs, are merged on their own.** Anything
  else needs a written decision first.
- **Living docs never carry hand-typed counts or line numbers;** dated audit docs may.
- **A hook refuses a git push** unless a flag is set. **A hook reminds, but does not refuse,**
  when a file over 600 lines is read without a range.
- **Freeze the seams before anything moves; leaves first, roots last; the two back-end cycles are
  broken first.**

#### Passed over

- A hard refusal on whole-file reads: a worker rewriting a file needs the whole file.
- Test-impact analysis for the back end: the whole suite runs in 30 seconds.

### D96 — LOCKED 2026-09-11 — Copies of the repo, and the cost rules for workers

**Raised** by the 36 stale copies of the repo found on disk, the earlier session that started 442
commits behind, and a rule review that cost 130,000 tokens.

#### The calls

- **Prune the copies that are merged, clean and idle,** and delete their merged branches. The
  maintainer runs the script once; it skips anything touched in the last day.
- **The copy helper becomes a permanent script:** create from the current tip with the base
  recorded, list with base distance, prune with the safety rules.
- **All refactor work happens in a copy;** only the landing session touches the shared checkout;
  the merge step refuses a branch whose base is far behind.
- **Worker cost rules:** script the checkable part first and hand the model only the misses; one
  question per worker with the exact lines; a tool-call cap and a token cap in every brief; a
  fixed report shape; continue a worker with a message instead of spawning a new one; batches of
  eight to twelve files per worker; a cheap check before an expensive tool, for example the
  readiness check rather than the open-panel tool to ask whether the panel is open.

#### Passed over

- Shared-cache tricks: pnpm already shares one store across every copy.
- One worker per file: the fixed cost of starting a worker dominates.

### D97 — LOCKED 2026-09-12 (raised 2026-09-11) — The Frame features: four calls, the tips go, the voice shape and the anti-cheat rule

**Raised** by the maintainer's read of [planning/49-steam-frame-features.md](../../../bonsAI-workshop/planning/49-steam-frame-features.md)
on 2026-09-11. The plan listed four calls in its § 5 that were never filed. This entry files them, records the
three instructions the maintainer gave in the same chat, and points to the deeper look in
[planning/52-frame-features-second-look.md](../../../bonsAI-workshop/planning/52-frame-features-second-look.md).

#### Locked 2026-09-11

- **The seven Frame tips ship** (call 2 of the plan). The four old tips go, the seven from § 6 of the plan
  replace them, and the README gets one line saying bonsAI does not run on the Frame and how to use a Deck
  beside it. Shipped the same day; see the roadmap entry.
- **The floating panel follows Steam's own way of drawing over a game, and never touches the game.** The
  maintainer's words: we must not get people in trouble in online games. Best effort. The rules, in full, are
  in plan 52 § 4. The short form: use only SteamVR's official door for panels; never load anything into a
  game, never hook it, never read its memory, never send it input, never copy its picture. This is the same
  position bonsAI already holds on the Deck, where it lives inside Steam's own menu. What we cannot promise:
  each game's anti-cheat sets its own policy. The README says so when the panel ships.
- **Voice follow-ups have a sound cue and stay simple.** After a spoken answer ends: one short rising tone,
  the mic opens for a few seconds, and if the mic hears something it keeps listening until it goes quiet;
  then it matches a handful of words. A short falling tone when the mic closes. No wake word, no menu, no
  confirmation step. The full shape and the open questions are in plan 52 § 3.

#### The calls, locked 2026-09-12

The maintainer's own words: "go with your leans on the 4 items."

1. **The Frame entry's rating.** The study asked for six stars to become two. (a) Re-rate to two, since the
   nine planned entries now carry the work and this entry is only "the tips and the README line", which have
   shipped; (b) keep six and treat it as the umbrella for all nine; (c) close it as done and let the nine
   entries stand alone. **Locked: (c).** The entry has nothing left to do that is not on another line; see
   the roadmap's Done section.
2. **Does bonsAI grow a second way to run?** (the plan's 2.9). The floating panel cannot exist without an
   answer, because today the only way anything talks to bonsAI's Python side is through Decky on the Deck.
   There is no network door. The choices: (a) the PC program carries its own copy of the brain, a second
   implementation that would drift; (b) the Deck opens a small network door and the PC program asks the
   Deck, which must then be awake; (c) the Python side runs on the PC as well, unchanged, with the panel as
   its front, one code base on two hosts. **Locked: find out how far (c) is from true during the PC bench,
   before choosing.** The Python tests already pass on the maintainer's Windows PC, so the backend is less
   tied to the Deck than the plan assumed. Plan 52 § 5 lists what to check. **llama.cpp is not reopened by
   this decision;** that stays a Deck question, as the study said.
3. **Which headset for the tests.** The maintainer has none (2026-09-11). (a) None, pretend headset only:
   answers the panel questions, not the mic or the wrist panel; (b) a Quest with Steam Link, the cheapest
   that behaves like a Frame will; (c) wait for the Frame. **Locked: (a) now, (c) after.** No headset is
   bought for now; the Frame carries the mic and wrist-panel questions when it arrives.
4. **Headline first: build it, or count first.** The maintainer called it the weakest of the nine. (a) Build
   the prompt change as planned; (b) count first: take the answers the answer test already produces, and
   record how often the first sentence already stands alone and how often it leaks a spoiler; build the
   prompt change only if the count is poor; (c) drop it and let Headset mode's "answer for the ear" carry the
   shaped opening. **Locked: (b).** The count is counted first; the prompt change is only built if that count
   comes back poor. The count started 2026-09-12.

**Glance view is shelved (2026-09-12).** The maintainer's own words: "shelve the glanceable view for now.
It's too much UI change and we're not ready for it yet." The drawing and plan 52 § 6 stay as the record for
when it comes back.

#### Passed over

- A settings switch for each sound cue. One switch for the feature is enough; the tones are the feature.
- A confirmation step before a spoken "go on" reveals a spoiler. The word is the confirmation.
- Buying a headset now. Nothing in the next two steps needs one.

### D98 — LOCKED 2026-09-12 — Follow-up questions: tell the model the subject, and call it a partial fix

**Raised** by the device check on 2026-09-07 that closed out wave three's follow-up work
([../archive/48-kb-wave-three-session.md](../../../bonsAI-workshop/archive/48-kb-wave-three-session.md) § 8, row W3-R4).
Evidence `runs/plan48-R4-followup-memory.json`. This entry needs the maintainer's answer before the
second half can be built; nothing is being built in the meantime.

#### What happens today

Deep Rock Galactic: Survivor running. Ask *"how do i beat the glyphid dreadnought"*, then ask
*"what about its second phase"*.

The looking-up half works, and works on the device: the right boss's note moves from third place to
first once the plugin remembers what you just asked about. That is exactly what shipped and it holds.

The answering half does not. The reply was about the Dreadnought Twins — a different boss. The
plugin still hands the model three notes, and the wrong boss's note is second in the pile. Its
content reads far more like a second phase than the right one does: health bars drifting apart, both
bosses turning immune while they heal. So the model picked it and wrote about that.

**The lesson, which decides the shape of any fix:** putting the right note first is not enough while
a better-matching wrong note is still in the pile. More ranking will not fix this.

#### One thing to know before reading the options

The remembered subject is not always something the person typed. When a question names nothing the
plugin remembers the name of the top note it attached instead. So any option that tells the model
*"they are asking about X"* can be telling it about something the person never said out loud. That
matters for spoilers: naming a boss is what unlocks that boss's spoilers today, so a remembered name
must not count as naming it unless you want that too. Each option below says what it does about that.

#### The options

1. **Tell the model the subject, leave the notes alone.** The follow-up's instructions say which
   thing the question is carrying on from. The person's question on screen is untouched, as it is
   today. Cheapest of the three, about half a day. The remembered name would **not** count as
   naming anything for spoiler purposes, so nothing gets unfenced that is not unfenced today.
   The risk: when the memory is wrong, the model is now confidently wrong instead of
   accidentally right — today a bare follow-up can still stumble onto the right note.
2. **Narrow the notes.** A bare follow-up with a remembered subject attaches only that subject's
   notes, so no rival note can win. About a day, because "only that subject" has to be defined —
   a boss can have more than one note and a person's follow-up sometimes genuinely needs a
   neighbouring one. The risk: a thinner answer. If the remembered note does not cover what was
   asked, there is nothing else in the pile to fall back on.
3. **Both.** Most likely to answer about the right thing, and the one shape where a failure cannot
   be traced to which half caused it. About a day and a half. Against the repo's own rule of one
   change at a time.
4. **Leave it as it is.** The search half already helps on its own: the right note is at least
   present and first, which it was not before. Costs nothing. The device row stays a half-pass and
   the entry stays open.

#### Measuring it rather than guessing

None of the above can be settled by argument — it depends on which note the small model on the Deck
reaches for. It **can** be measured off the device: the build machine has the Deck's own answering
model, so three boss-then-follow-up pairs run twice under each option would say which shape answers
about the right boss. The answer test cannot do two-turn questions today, so this costs roughly a
day of work before any of the options above are started, and it is the only way to avoid shipping a
guess to a device row that already half-failed once.

#### Measured 2026-09-12, off the device, on the maintainer's "measure it" instruction

Three boss-then-follow-up pairs from three games, three runs each, with the Deck's own answering model
and the library that ships. Every one of the 27 replies was read and judged by hand, and they are all
in `runs/plan48-followup-shapes.json` so the calls can be checked.

| | Answered about the right boss | Words per reply | Seconds |
|---|---|---|---|
| Today, as it ships | **0 of 9** | 87 | 1.24 |
| Tell the model the subject | **4 of 9** | 44 | 0.94 |
| Narrow the notes to that subject | 2 of 9, and neither named the boss | 65 | 1.06 |

**The first row is the finding nobody expected.** Today this does not "often" get the wrong boss. Across
three games and nine tries it got the right one **not once**. The feature that shipped puts the right
note first and the reply is still about something else, every time.

**Broken down by game, telling the model the subject:**

| Game | Right, out of 3 |
|---|---|
| Deep Rock Galactic: Survivor | 2 |
| Ocarina of Time | 2 |
| DOOM Eternal | 0 |

**DOOM Eternal is its own finding, and it limits what any of this can buy.** It failed every way that was
tried — including being handed only the one correct note and nothing else to be confused by. The small
model simply never connected "second phase" to that boss's note. No amount of better searching or better
wording fixes that one; it is the model reading the note.

**Set DOOM Eternal aside and telling the model the subject gets it right 4 times in 6** on the games where
the model can do the job at all. Against never.

**One side effect worth knowing before deciding:** telling the model the subject **halves the reply**, 87
words down to 44, and it comes back a little faster. Shorter is usually better on a 300-pixel column, but
it is a visible change to every follow-up answer, not just the wrong ones.

**Narrowing the notes is out.** It scored worse, and its two near-misses got the facts right without ever
naming the boss, which is not what a person asked for. The idea that the rival note was the problem turns
out to be only half true: with the rival gone the model still did not reliably answer about the right one.

**One thing that never failed:** in all 27 tries, under every approach, the right note was attached and
available to the model. The searching half of this feature works. The reading half is where it goes wrong.

#### The lean, now that it is measured

**Ship "tell the model the subject", and say plainly that it is a partial fix.** It takes a feature that is
wrong every single time to right about two times in three where the model is capable at all, it costs
nothing extra, it never removes a usable note, and it leaves spoilers exactly as they are. It is also the
smaller of the two changes.

**But do not call it fixed.** Four in nine is not a feature a person can rely on, and one game in three is
beyond reach of anything on the search side. If the standard is "a follow-up answers about the thing you
just asked about", that standard needs a bigger answering model, not more work here.

**Untried, if neither is taken:** put the remembered name into the words the model reads, so it sees "what
about the glyphid dreadnought's second phase" while the person still sees what they typed. That is a
stronger version of telling it the subject and was not measured.

#### Locked 2026-09-12

The maintainer read the measurement above and approved the recommendation in the maintainer's own
words: *"i approve your recommendation"*.

- **Ship "tell the model the subject."** One sentence in the prompt, on a bare follow-up that used the
  remembered subject, naming the thing the question carries on from. The wording and its position are
  exactly what was measured, including the closing line saying the reminder is not the user naming that
  thing themselves — which is the spoiler safeguard and stays in plain sight in the prompt.
- **Narrowing the notes to the remembered subject is rejected.** It scored worse (2 of 9 against 4),
  and neither of its two near-misses named the boss at all.
- **It ships described as a partial fix, with its numbers**, in the code and in the roadmap. Wrong every
  time before, right four times in nine after. Nobody is to read this entry later and think it was fixed.
- **DOOM Eternal stays broken and that is accepted for now.** The small model failed there every way
  tried, including being handed only the correct note. Closing that needs a bigger answering model, not
  more work on the search. If the standard is "a follow-up always answers about the thing you just asked
  about", this does not reach it and no amount of search work will.
- **A device check is owed** before this counts as done, and the shorter replies are part of what gets
  looked at: telling the model the subject roughly halves the answer, 87 words down to 44.
- **The untried idea stays untried** unless someone asks for it: putting the remembered name into the
  words the model reads, rather than adding a reminder beside them.

### D99 — LOCKED 2026-09-12 — After the Frame bench: two "not yet", reading aloud goes with a three-way setting, and a Clear button in the session context strip

**Raised** by the recap of the SteamVR bench ([planning/53-steamvr-bench-findings.md](../../../bonsAI-workshop/planning/53-steamvr-bench-findings.md))
on 2026-09-12, which put three things in front of the maintainer. Their answers, in their own words: *"1. not yet 2. not yet
either 3. yes, add this to the feature: a slider for default voice replies: off by default, only when the user uses voice for a
question, always. Also add a feature to roadmap: clear session context button in the session context strip."*

#### The calls

1. **The second way to run: not yet.** D97 call 2 is now priced (plan 53 § 3: the plugin's Python side already starts and answers
   on a PC; what is missing is a small starter program, a way for a panel to reach it on the same machine, and PC-shaped answers
   for three edges). The lean stays "the same Python side on the PC too". Nothing is built. The six-star roadmap entry stays open
   with the price on it.
2. **Headline first: not yet.** The count stands (2 of 10 first sentences stand alone, 0 of 10 give anything away; poor, so the
   D97 rule says build). The build waits for a separate go. When it comes, the first step is still to count the 2026-09-07
   answer-first run the same way, since it may already be the change.
3. **Reading answers aloud goes.** Phase 1 as locked in D74: the Deck's own voice, no download, the Read aloud button, the spoken
   spoiler phrase. Build order is plan 42 § 8; the first two Deck checks (rows 01 and 02) ran the same evening, results in plan 42
   § 11 and the testing doc.

   **The setting changes shape.** D74 call 2's on/off switch ("read new answers on their own when the menu is closed, off by
   default") is replaced by one three-position choice, **Voice replies**:

   | Position | What a person gets |
   |---|---|
   | **Off** (default) | An answer is read only when the Read aloud button is pressed. |
   | **When I asked by voice** | An answer to a question that came in through the mic is read out on its own. Typed questions are not. |
   | **Always** | Every answer is read out on its own. |

   Two things taken as read, each one line to change if wrong. *"On its own" means as soon as the answer finishes, whether the
   menu is open or closed*: D74's "when the menu is closed" wording is dropped, because the middle position covers the person
   who is not looking at the screen, and "always" is taken at its word. *The control is the three-button row the input
   persistence setting already uses* (three short labels side by side, a description under the chosen one), not a Steam slider:
   nothing in the plugin uses a real slider today, and that row already has its D-pad handling. The maintainer's word was
   "slider"; a three-position slider reads the same to a person and can replace the row later if they prefer it.

   This is the signal Voice follow-ups (D97) hangs off: the middle position is exactly the case where the mic should reopen
   after the answer is read. A three-valued setting costs the same plumbing as a boolean, about eighteen files (CLAUDE.md).

4. **A Clear button in the session context strip, filed as a two-star feature.** What a person notices: the **Session context
   (N turns)** bar under the chat gets a small **Clear** at its right end. Pressing it asks once, the same box the Settings tab's
   *Clear cache* uses, then the chat, the strip and the plugin's stored answer are cleared and the next question starts a new
   session. It only shows when there is something to clear, because the strip itself only appears once a turn has context.

   **One thing it must do that the Settings button does not do today.** The plugin remembers the subject of the last strategy
   question so a bare follow-up ("what about its second phase") can carry it forward (D98). That memory lives in the Python
   side and is dropped only when the game changes or the plugin restarts; the clear-session call never touches it. So after a
   clear, the first follow-up could still be about a boss from the cleared chat. Both Clear buttons get that forget in the same
   change.

   **Open, with a lean:** whether Clear here means the whole session (chat and all, as *Clear cache* does) or only the context
   handed to the model while the chat stays on screen. *Lean: the whole session.* One meaning for "clear" everywhere, and D32
   already settled that a cleared session is a new session. The lighter one is written only if the maintainer asks for it.

   Why it goes in the strip: the strip is where a person sees what the model was given; the way to reset it belongs beside it,
   not two tabs away in Settings. It needs a focus-graph entry and the modal return-focus registration the Settings button has.

#### Passed over

- A fourth position, "only when the menu is closed" (D74's old switch). Folded into Always.
- A per-answer "do not read this one". Stop is the button for that.
- Building the second way to run or Headline first "since the bench is warm". Both are the maintainer's to start.

---

### D100 — LOCKED 2026-09-13 — The maintainer watches the budget by hand; the automatic stop does not hold up the work

Raised on the first day of the clean-up. Nothing on this machine can read the usage figure the
usage screen shows, so the automatic stop that was meant to refuse new workers past three
quarters of the five-hour window has nothing to read. The maintainer's call: **they watch usage
themselves and say when to stop.** The work does not wait for the automatic stop to be made to
work.

This narrows D94 rather than replacing it. What still holds from D94: the three-quarters line
is still the line, the number still lives in one place, and the maintainer can still move it by
saying so. What changes:

- The stop is still built and still refuses to start a worker when it *can* read a figure. When
  it cannot, it allows the worker and says once that the budget is unknown.
- Nobody has to read the usage screen and type a number in to unblock a phase. Item 8 on the
  maintainer's list in the plan is dropped for now.
- The rule that a phase only starts below half the line becomes the maintainer's judgement
  instead of a check.
- Sessions keep the habits that make an early stop cheap anyway: each worker saves its work in
  its own copy of the project, and every stopping point gets a handover note.

Revisit if a way to read the figure turns up.

---

### D101 — LOCKED 2026-09-13 — Clear the seven old copies; the sorting list is approved

Two calls made together on the first day of the clean-up.

**The seven old copies of the project go.** Each held edits that were never saved anywhere, from
late August. All seven were checked against the plugin as it is today before anything was touched.
Six were chasing bugs that have since been fixed, several of those confirmed by pressing real
buttons on the Deck, which is stronger proof than the copies ever had. Two of the seven contain a
way of moving the model order list with the D-pad that was tried, tested on the device, found to
rewrite a person's list while they were only scrolling to read it, and ruled out in writing at the
time. Rescuing that would have quietly undone a decision already made on the device.

One idea in them was genuinely missing from the plugin: inside the models hub, pressing up at the
top of the tier choices or down at the bottom of the advanced switches does nothing instead of
hopping to the neighbouring group. It is filed on the roadmap so it survives the copies going.

**The sorting list is approved as it stands.** Of 121 write-ups: 66 stay, 44 are finished and go to
the archive, 9 were replaced by something newer and go to the archive, and 2 never happened and go
to the archive with a date to delete them after. Of the helper scripts: 63 stay, 10 are finished, 1
was abandoned. Of the 464 saved device runs, the 154 that a test row actually cites are kept as
evidence and the other 310 leave the project; they came from a bug that saved one on every run.

Six of the list's entries could not be judged by reading them and were settled against the project
itself rather than put to the maintainer. Two proved finished: the big main-screen redesign, whose
second half did ship, and the list of planning questions, every one of which already has a written
answer. Four stay open: the bugs in the Deck tooling this project does not own are all still
unfixed, per-game troubleshooting tips are still stuck on the plugin having no way to tie a tip to
one game, the list of testing jobs that need a person is a list of kinds of work rather than tasks,
and the automatic checks on pushed code really do still only warn rather than block.

Nothing here is deleted outright today except the seven copies. Everything archived keeps its
delete-after date in the archive index, and deleting any of it is a separate yes.

### D102 — LOCKED 2026-09-13 — Look before deleting: the older ask path, the answer checker, and the four packages all held

Three calls from the clean-up's measuring phase. All three are holds, and none of them stops the
delete phase — each simply drops out of it.

**The older way of asking the AI stays for now, and we looked for a use for it.** There are two ways
in the back end to ask a question about a game: one answers straight away, one starts the answer in
the background. The plugin only ever uses the background one. The older one is 44 lines, and it is
not a second copy of the answering logic — both ways hand off to the same shared piece. Looking for
anything that might want a one-call ask turned up nothing. The plugin does not. The tests do not.
The tool that puts a question on the Deck for testing does not, and would not: it types the question
and then deliberately stops short of pressing Ask, because the point of that tool is that what gets
tested is the real path a person uses. Reaching past the screen is what it is written to avoid.

So no use for it turned up. The one thing that would change that is wanting to ask the plugin a
question from a script — a nightly check, or comparing models without sitting in front of the Deck.
That is a real thing to want and this is most of the plumbing for it, but it would be a feature
built on purpose, not 44 lines kept on the chance. Re-check at the end of the clean-up.

**The answer checker stays, and the way to find out if it is worth having is to run it quietly.**
The plugin has a piece of back-end code meant to catch a reply that looks made up. It works, it has
its own test, and it has never once run: the field it fills is fed by a value nobody supplies. It
has three rules. Checked against every saved device run in the project — 412 of them — the rule
about a reply naming a store number for a game that was never attached would have fired zero times,
and the rule about a reply claiming certainty needs one exact phrase that appears nowhere in
anything this project has ever recorded. The third rule is the real one: it catches the AI being
asked for a power-tuning suggestion and not giving one. The plugin already spots that today and
writes it to the log, so what the checker would add is telling the person rather than only the log.

There is also a fourth part, which asks a second AI model whether the first one's answer looks made
up. That is an extra model call for every answer, on a handheld, and it is the expensive half.

The cheap way to settle it: switch on the three rules so they only write to the log. Nothing on
screen, no second model, nothing a person would notice. Leave it through normal use for a couple of
weeks and count what fires. That turns the question from a guess into a number, and the counts above
are the baseline it gets compared against. Filed on the roadmap; it is a small feature, not clean-up.

**All four unused packages wait for a build.** The checking tool lists six packages the project says
it needs but never imports. Two of those it is simply wrong about: our own measuring scripts run them
as commands rather than importing them, which the tool cannot see. Of the remaining four, two look
plainly dead — the old name of the Steam Deck interface library, which the project has moved off, and
type definitions for a bundler this project does not use. The other two are riskier: a helper library
for older-style compiled output, and the Linux build helper for the machine that actually builds the
plugin. Nothing imports a build helper by name, so "unused" tells us nothing about it.

Rather than split the four, all of them wait until there has been a build and the plugin has started
on the Deck. Removing two now and two later means two chances for a build to break instead of one,
for no gain — the build has to happen either way.

### D103 — LOCKED 2026-09-14 — Spoiler rules: close the four gaps, one lane, send the screen what the back end already knows

Three calls from plan 54, all yes. The rulebook is in the code and working; the four gaps are at
the edges, and this settles how to close them.

**A no-story game named only in the question gets the relaxed prompt.** With nothing running, a
question like "drg survivor what class" already gets the right risk chip, because the plugin worked
out the game from the words. The answer was still fenced, because the prompt was written as if the
game were unknown. Now the prompt is handed the same profile the chip already has. It is still never
handed the name, so the answer never claims a game is running when none is. Story games change
nothing, since unknown and story get the same careful wording.

**The screen gets the boss name from the back end instead of guessing again.** The back end works
out what the player named on every turn, and understands the ways people actually type it on a
controller. The screen had its own smaller guess and never saw the back end's. From now on the ask
result carries the named thing next to the "spoilers were okay" flag it already carries, and the
screen uses that first, falling back to its own guess only for chats saved before the change. One
guess to maintain, and the two sides cannot drift. Copying the back end's guess into the screen's
language was the other option and is rejected for that reason.

**Go on the lane.** One Sonnet lane at high, both screen-side gaps in it since they touch the same
files, the prompt gap in the same lane, then the bookkeeper's docs sweep, then one Deck evening for
the rows that have sat unticked since August plus the two new ones in plan 54. About a day of code.


### D104 — LOCKED 2026-09-15 — The third bug-fixing session: what is in, what waits, and the Deck pass that follows

Eleven calls from [plan 55](../../../bonsAI-workshop/archive/55-bugfix-session-three.md), ten answered, one still open.
The session does not start until the maintainer says go. It runs in a fresh session on **Fable 5.1 at
extra-high effort, by the maintainer's choice**, with Sonnet 5 lanes at high. The routing table asks
for Opus here, since nothing in the session is above three stars; the maintainer knows that and chose
Fable anyway, so it is recorded as their call rather than a slip. Two things follow. The bookkeeper
guard will refuse the session's own edits to the roadmap, the testing documents, the changelog and test
files, so all of those go through the bookkeeper helper. And the effort stays at extra-high, not max,
because max is what ran earlier Fable sessions into the usage limit.

**Wait for plan 54 before anything starts.** Four of the files this session's fixes need are changed
in plan 54's copy of the repo, and that lane has not committed yet. The maintainer will say when to
proceed. Nothing here touches that copy.

**Opening the panel with nothing highlighted: the device decides.** The guide says the ring being
unowned on open is normal Steam behaviour and not ours to fix; the roadmap has it as an open bug. One
time-boxed try at placing the ring on the chat's first useful stop. If it holds, the guide changes; if
Steam fights it, the roadmap entry closes as accepted.

**The technical line under screenshot answers goes.** Every answer to a question that carried a
screenshot ended with a line of computer text. Gone from the reply; the count lives only in a log line
when verbose logging is on.

**Wiping all plugin data is pre-authorised for the last step of the Deck pass.** Three rows have waited
on it since 5 September. Backup first, restore after, settings read back off disk and compared to the
backup. The maintainer will be away for hours, so no message-and-wait this time.

**Plan 54's Deck rows run in this pass** if it has landed and deployed by then and they are still open.

**One library point release is fine**, carrying the Megaera title fix and nothing else.

**Games may be launched and exited by the rig as needed.** Hades, Deep Rock Galactic: Survivor,
Portal 2 and Black Mesa are believed installed; each is confirmed on the Deck before a row relies on it.

**The five August knowledge-base rows are run, not retired.** Each row says whether it is still a real
check or stale, and the maintainer retires the stale ones from that.

**A fresh Fable session runs it**, reading plan 55 from block 0.

**The settings-list refactor is out for now.** The screen-side settings code writes out its list of
fifty-odd setting names seven times, so a new setting can quietly stop working in one place; folding
that into one table is protection for the next setting anyone adds, not something a person sees today.
The maintainer read the explanation under question 2 in plan 55 and said no for this session. It stays
on the roadmap.

**Still open.** Whether anyone else will be driving the Deck: unknown until plan 54's session has
finished, and the pass needs the Deck to itself.


### D105 — LOCKED 2026-09-15 — The fourth feature session: two features drawn instead of built, the Spy's reveal, the lighter Clear, and the wipe

Eight calls from [plan 56](../../../bonsAI-workshop/archive/56-feature-session-four.md), all answered the same evening.
The session does not start until the maintainer says go. It runs on **Fable 5.1 at extra-high
effort, by the maintainer's choice**, with Sonnet 5 lanes at high, five at most at once, the same
shape as plan 55. With the five-star entry dropped (below), nothing left in the session is above three
stars, so the routing table would ask for Opus here; the maintainer knows and chose Fable, recorded as
their call. The bookkeeper guard keeps the session's own hands off the roadmap, the testing documents,
the changelog and test files; the bookkeeper helper does that typing.

**Session context folding into Show details is drawn, not built.** Its shape was never decided — row,
tab or section inside Show details; per-turn or newest-only; how the D-pad climbs back out; what the
collapsed label says — and it shares files with two of the session's lanes. The maintainer chose to
see the options side by side, at true size, on a mockup page produced at the end of the session, and
to answer the four questions by looking.

**The reasoning display is dropped from this session and drawn on the same page.** Every build call
from 5 September still stands (three live lines at the answer's size, the fold with the seconds only,
live in Strategy mode with one confirm, saved and capped, a chip in Show details, the thinking tips
entry retired). What the 5 September decision left to the maintainer's eye — whether the folded line
works in a character's voice — is exactly what the mockup shows: the live lines filled with real
thinking captured from the Deck's own model on the PC, the plain folded line, and the folded line in
three characters' voices. Nothing is built until they have looked. The spoiler-verdict second job
waits with it.

**The Spy's reveal is a line under Show details.** Nothing in the answer itself: no hidden confession
block at the end (rejected: it puts the joke's answer in the reply), no *Was that true?* button
(rejected: a second model call on a handheld). Show details gains one chip whenever the Spy was on at
a lying level; its body says he was on and lists what he lied about, from a closing tag the model is
told to write. When the model forgets the tag, the chip still appears and says he did not confess, so a
person always learns he was on even when not what he lied about.

**The Spy lies only at the two heaviest accent levels**, the same gate Pyro's bad advice uses. Below
that he stays the smooth honest voice he already is. The floor is Pyro's and is not negotiable: nothing
that can damage the Deck, lose a save, cost money or turn off a protection; wasted time only. The
destructive-advice guard keeps running on his replies.

**The trick where the Spy opens claiming to be a different character is deferred** and becomes its
own roadmap entry. A character has no first message today, so the trick needs a greeting feature
first; that is work in its own right, not a line of prompt text.

**Found on the way, corrected in the roadmap's detail note:** the Spy has been in the character picker
since June, as an ordinary smooth voice. The note saying he was not there yet was wrong when written.
The picker does not change; the feature is the lying and the reveal.

**Clear in the Session context strip means only what the model sees.** The 12 September decision
leaned to the whole session; the maintainer chose the lighter meaning tonight. The plugin sends no chat
history to the model, so what it carries from one question into the next is the subject of the last
strategy question (for a bare follow-up) and the strategy checklist position for the running game. The
button, after the same confirm box Clear cache uses, forgets both and says so with a short toast; the
chat stays on screen and the bar's rows stay, because they are an honest record of what each past turn
attached. Clear cache in Settings gets the same forget in the same change, which closes the gap the 12
September decision named.

**The wipe is pre-authorised for the last step of the Deck pass**, backup first, restore after,
settings read back off disk and compared. The maintainer was told plainly that it also removes the
Deck's own Ollama and every model it downloaded, which the restore cannot put back, and said yes. It
runs after every other Deck check for that reason, and the report says exactly what is gone.

**The Deck is this session's.** The live remote connection from another process seen at 23:44 UTC is
a leftover.

**The dead space above the question box is measured first, and fixed only if one cause is named.**
The honest gain is about 56 pixels of gap and overflow, not the 61 the roadmap implies, because the
chat already scrolls and nothing caps a long reply. If the measurement finds no single cause, the entry
stays open as measured.

**What follows, in one line each.** Seven of the nine build in this session, in five Sonnet lanes plus
two measured items; two go to a mockup page; the roadmap entries for the reasoning display, the fold,
the Spy and the Clear button are reworded to match tonight's calls; a new entry holds the deferred
Spy trick.

### D106 — LOCKED 2026-09-16 — After the fourth feature session: the plain reasoning fold first, the session as a tab, the card's six rows, a Read aloud button, and one call left open

The maintainer's answers to the session's closing report ([plan 56](../../../bonsAI-workshop/archive/56-feature-session-four.md)
§ 10, entry 4), given in chat on 2026-09-16 with the mockup page open
(https://claude.ai/artifact/2De58qirE34754PEZVPmdb). Six items; five are calls, one is a question the
maintainer chose to leave open on purpose.

**1. The Ask bar that looked cut off was not the plugin.** The Deck had been drawing the panel at the
external monitor's size; when the monitor was unplugged the panel kept that size until Steam was
restarted, and the restart put it right. The session's own measurement on a fresh open agrees: nothing
was clipped. No entry, nothing to build; recorded so the next person who sees it knows to restart first.

**2. Whether the settings card keeps the typed words after a jump is left open, on purpose.** Today,
pressing A on a row opens the Steam setting and the words in the box are gone when the person comes
back. The maintainer is not sure yet which they want. The roadmap entry says so and does not wait on it:
the card is done as measured, and nobody builds either behaviour until this is answered.

**3. The card's six-row cap on the built-in screen stays.** The card shows up to eight rows but never
more than fit under the tab bar, which is six on the Deck's own screen, and names the rest as "N more"
in its heading. The maintainer looked at it and called it fine.

**4. The reasoning display builds with the plain folded line; the voiced fold comes later, as an
option.** The first version is what the 5 September calls (D70, D71) already describe, with the fold
in plain words: three live lines at the answer's size while the model thinks, then one folded line with
the seconds when the answer starts, and a press on that folded line opens the whole reasoning, the
"opened" block on the mockup page. The folded line in the character's own voice, which the page showed
in three voices, is not dropped: it becomes its own later entry, an optional extra on top of the plain
fold, built only after the first version is in and looked at. The spoiler-verdict second job waits
with the first version as before.

**5. Session context folds into Show details as a tab within the panel, option B on the page.** As
drawn: the opened Show details panel gets two tabs at its top, *This answer* and *Session · N*; Left and
Right switch between them; the chip row and its body stay where they are; only the newest turn shows
the Session tab, so it never repeats; the collapsed row still says *Show details*; Up from the tabs goes
to Hide details and then Read aloud, Down goes into the chips, and B anywhere inside closes the panel.
Those details were part of the drawing the maintainer picked, so they carry with the pick. One thing
the page did not draw: where Clear sits inside the Session tab. The builder puts it at the end of that
tab's body, the same button with the same confirm, unless the maintainer says otherwise.

**6. New: Read aloud becomes a button with a speaker icon on the Helpful row.** Today Read aloud is a
full-width dividing line above Show details, the same shape as Show details. The maintainer does not
want a second dividing line: Read aloud should be a small button with a speaker icon, on the same row as
Helpful and Not really. Filed as its own roadmap entry, two stars, with what it must keep: a real D-pad
stop, Left and Right along the row, the label flipping to Stop while the Deck is talking, and the
greyed-thumbs step-over from this session must not skip the row once Read aloud lives on it.

**Consequence.** The roadmap's reasoning-display entry moves from "drawn, call owed" to ready to build
with the plain fold, plus a new entry for the voiced fold; the session-fold entry and its open-questions
note record option B and the one Clear detail; the settings-card entry records the six-row call and the
open words-after-jump question; a new entry holds the Read aloud button. The three advice-first replies
the maintainer asked to read are written out in full in
`workshop:test-evidence/plan56-KB-ANSWER-03-three-replies.md`, copied from the saved chats in the pre-wipe
backup; that read is still theirs to give.

### D107 — LOCKED 2026-09-16 — Third round: the three replies read well, the card's words stay cleared, the honesty line seen on screen, and five new entries from the maintainer's own hour with the AI models screen

The maintainer's answers to D106's two open items, given in chat on 2026-09-16 in the afternoon,
plus five new reports from their own use of the Deck the same day. Before writing, they had put the
Deck back the way the wipe found it: Ollama installed on the Deck again with gemma4 and
nomic-embed-text, and the knowledge base downloaded again.

**1. The three advice-first replies read as advice-first.** The maintainer read all three (written
out in full in `workshop:test-evidence/plan56-KB-ANSWER-03-three-replies.md`) and said they look good.
That closes the read the row had waited for since 12 September. The roadmap entry moves to Done.

**2. The settings card keeps working the way it does today.** The box is empty when a person comes
back from a Steam setting opened through the card. D106's open item is closed; nothing about the card
is owed.

*Correction 2026-09-24: this closed the card's one open call, not its Deck checks. Rows SETTINGS-CARD-06
and 07 had never been run and still have not; they are on the roadmap's Verify list. Reading "nothing is
owed" as "every check passed" is how the card reached Done with two checks missing.*

**3. The honesty line, seen on the Deck's own screen.** The check D106 said was owed ran the same
afternoon on the plan 56 build, with nothing running: *black mesa how do i tame a horse* ends with
"— No close match in my notes, this answer leans on the model's own knowledge." and *how do i beat the
gonarch in black mesa* ends with the note's advice and the follow-up menu, no line. Lane K's fix is
confirmed on the device (`workshop:test-evidence/plan56-HONESTY-LINE-03-on-screen.json`). The horse reply
took 151 seconds on the Deck's own model, and the footnote under it reads "150.8s (>60s): prefer GPU
for Ollama, not CPU" in full, so the "blank names" note plan 56 logged from a page read was the reader
splitting the bold words, not the plugin. That note closes as not a bug.

**4. New bug, fixed the same afternoon: the Ollama tab's "Open AI models…" button read like "OpenAI
models."** It now says "Manage AI models…", with the policy tier after the dash as before; the
button's spoken label, the hint inside the picker and the troubleshooting guide say the same. Commit
`79b1a0e`, deployed to the Deck the same afternoon.

**5. New bug: the AI models screen shows about two rows of the model list on the Deck's screen.**
Read in the code, not yet changed: the screen's body is capped at 520 pixels tall (or 72 percent of
the screen if that is smaller), and the parts above the list that never scroll away — the three
section buttons, the counts line, the custom tag box, the Suggested chips, two rows of filters and
the column headers — take about 430 of those, leaving roughly 90 pixels for rows. An external monitor
taller than about 720 pixels gets the same 520 cap, so it looks the same there, which answers the
maintainer's question. The popup itself has room: on the Deck's screen it stands 640 pixels tall. The
fix belongs with item 7's rework of that screen, or before it as a taller list. The maintainer's
recording is `recordings/DeckRecord_20260916_114238_game.mkv` on their PC (the folder is not in the
repo). Two stars.

**6. New bug: after the AI models screen was closed by a tap outside it, the queued models started
downloading and the D-pad could not move in the Ollama tab afterwards.** The maintainer did not
press Done; they think they tapped outside the screen. Two things read in the code, neither proven
on the device: a tap outside closes the popup through Steam's own path, which skips the plugin's own
clean-up (the tab restore and returning the ring to the button that opened the screen), so nothing
owns the ring afterwards; and the last frame of the recording shows the Pull selected button lit, at
the popup's bottom edge, so a tap meant for outside may have landed on it and started the queued
download. Needs a device reproduction with an empty queue, so nothing downloads. Two stars.

**7. New feature: retire the policy tiers as their own section and roll them into the filters at the
top of the AI models screen, and rework those filters.** Mockups first: the maintainer wants to pick
and choose what goes up there for people to filter by when they pull models. Not drawn yet; the page
would be drawn at the Deck's own screen size like the plan 56 page. Three stars.

**8. New bug: Download knowledge base needed two taps; the first did nothing the maintainer could
see.** Read in the code: the first press should open the storage choice popup (internal or SD card)
before anything downloads, and the second tap is what ran the download. Not reproduced; needs a run
with the plugin log on. One star.

**Consequence.** The roadmap: the advice-first read entry and the honesty-line entry move to Done;
the settings-card entry has nothing left owed; the blank-names note closes as not a bug; four new bug
entries and one new feature entry; a changelog line for the rename. The testing rows for the
advice-first read and the honesty line close.

### D108 — LOCKED 2026-09-16 (raised 2026-09-16) — Building the reasoning display: five small calls before the build session

Raised from [plan 57](../../../bonsAI-workshop/archive/57-reasoning-display-build.md) § 7, the build plan for the plain
first version of the reasoning display (the shape is already locked: D70, D71, D106). The plan had
six open items with defaults. The maintainer closed the first the same day: the Deck has its Ollama
and its models back after the plan 56 wipe, so the Deck rows can run on the Deck's own model. One
thing to check before those rows: the knowledge base on the SD card was wiped too, and two of the
rows ask a Strategy question that uses its cards, so it needs to be downloaded again first.

The five left, each with the options and the planner's lean. None of them stops the build from
starting; the defaults are the leans.

1. **What the one-time notice says**, the first time Thinking is moved off Off.
   - Option 1 (lean): two sentences and a question. *"While the AI thinks, its thinking shows on
     screen as it happens. It is not checked for spoilers, so it may mention things the answer
     itself will hide. Show it?"* Buttons: *Show thinking* and *Keep it off*. The spoiler part is
     said in as many words, which is the whole reason the notice exists.
   - Option 2: one line. *"Thinking shows on screen as it happens and is not checked for spoilers.
     Show it?"* Same buttons. Shorter, but "not checked for spoilers" is easy to read past.
   - Option 3: no confirm; a line of help text under the Thinking row only. This reopens D71,
     which chose the confirm, so it is listed for completeness, not recommended.

2. **What happens when the person declines the notice.**
   - Option 1 (lean): Thinking stays Off, nothing else changes, and the notice comes back the next
     time they move it off Off. Nothing to remember, nothing new to build.
   - Option 2: Thinking turns on anyway, but the live lines stay hidden; the stock phrases fill the
     wait and only the folded line shows once the answer starts. The person gets the thinking
     without the live spoiler risk. It is a fourth state to build and a hidden preference to store,
     and the fold still opens to unmasked text, so it only half solves what it sets out to.
   - Option 3: declining means never ask again and stay Off. The person would have to find out on
     their own that the row is dead. Not recommended.

3. **A turn where the model thinks but writes no answer.** The plugin already asks the model to go
   on when it runs out of room; if nothing comes, today's error line shows.
   - Option 1 (lean, for this version): no fold on such a turn. The fold appears only above an
     answer. Keeps the build to the states already drawn.
   - Option 2: the fold shows beside the error line, so an empty reply explains itself. Useful, and
     it answers the maintainer's "paid for and thrown away" point for exactly the turn where the
     thinking was the only thing paid for. But the fold and the error line have never shared a
     turn on screen, so it needs its own drawing and its own Deck row. The lean is to file it as a
     small follow-up entry once the fold exists, not to fold it into this build.
   - Option 3: show the reasoning as if it were the answer, marked as such. Confusing; a reader
     would take the model's notes for advice. Not recommended.

4. **How much saved thinking a turn keeps.** D70 said "a few thousand characters". The deepest level
   reserves about 4,000 characters' worth, and a go-on request can add more.
   - Option 1 (lean): 6,000 characters. A whole Deep think fits, with room for the go-on. Eight
     chats of two hundred turns each would add at most a few megabytes on disk, which is fine.
   - Option 2: 4,000, the number plan 56's contract used. Cuts the tail of a Deep think now and
     then.
   - Option 3: 12,000. Never cuts in practice, but an opened block that long is a scroll problem on
     the Deck's screen, and the live view only ever shows the newest lines anyway.
   - If a think is cut, the lean is to keep the end, not the start: the last sentences are the
     ones that led to the answer. A one-line note at the top says the start was cut.

5. **Order against the session-context tab**, the other Show details change from D106. Both change
   the same transcript file.
   - Option 1 (lean): the reasoning display first, on its own, this plan; the tab in its own
     session after it has landed. The reasoning display is the bigger piece, has the desk test and
     the device measurement in front of it, and the tab would otherwise sit waiting on the shared
     file the whole time.
   - Option 2: the tab first. It is three stars and smaller, so it would land sooner; the
     reasoning display then builds on top of the new panel. Costs the reasoning display another
     wait, and it has already waited since 5 September.
   - Option 3: both in one session, one after the other on the shared file. Saves a session start,
     but makes a long session on the model tier that hits the usage limit most, and a limit hit
     mid-way leaves the second piece half done.

**Consequence if unanswered.** The build starts on the leans: option 1 for every item. Nothing in
plan 57 waits on this entry except that the knowledge base check joins the Deck check before the
Deck rows.

**Answers, 2026-09-16 (the maintainer answered in chat):**

1. **Option 2: the one-line notice.** *"Thinking shows on screen as it happens and is not checked
   for spoilers. Show it?"* Buttons *Show thinking* and *Keep it off*.
2. **Option 1.** Declining leaves Thinking Off; the notice comes back the next time.
3. **Option 1, with a worry attached.** No fold on a turn with no answer in this version. The
   maintainer is worried about how often a thinking model will think and then write nothing, and
   does not want turning thinking on to make the plugin worse to use. So the build session measures
   it before the screen step: the existing answer test runs on the PC with Thinking at Balanced and
   at Deep, and counts the replies that came back empty. If any level comes back empty more than
   about one time in twenty, item 3 flips to option 2 inside this build (the fold shows beside the
   error line, so the person can at least see what the model did), and the cause goes on the
   roadmap as a bug. Plan 57 § 3a carries this as T5.
4. **Option 1.** 6,000 characters, the end kept when cut.
5. **Option 1.** The reasoning display first, alone; the session-context tab after it has landed.

**Consequence.** Plan 57 § 7 records the answers; § 3a gains the empty-reply count; the roadmap
entry is unchanged (still ready to build, calls locked).

---

### D109 — LOCKED 2026-09-16 (raised 2026-09-16) — The open tab strip redesign (Claude Design board 2a): approve the drawing, and three small calls

Raised from [plan 59](../../../bonsAI-workshop/archive/59-tab-strip-redesign-build.md), the build plan for the design
Claude Design handed back on 16 September, answering the brief of 14 September
([design/handoffs/tab-bar-open-strip/](../../../bonsAI-workshop/design/handoffs/tab-bar-open-strip)). The returned files
are in that folder under `return-2026-09-16/`. Board 2a is the one the design says to build: six
equal cells, every icon the same 22px size, only the current tab's name shown under its icon in
small capitals, a soft fill on the lit cell with no box, LB and RB as pills, a solid bar with a
shadow. The thin bar at rest is unchanged. Nothing about how the bar behaves changes.

None of these stops the build from starting. If unanswered, the build starts on the leans.

1. **Approve board 2a as the design.**
   - Option 1 (lean): **yes, build 2a as drawn.** A yes also settles the two-star roadmap entry
     "replace the bonsAI tab icon with the redesign's" for the strip: the design puts the
     production logo, tinted in the accent, on the Main cell, and that entry asked for a shape the
     maintainer approves by eye. The board is that shape. The plugin's icon in Decky's own list is
     not part of this.
   - Option 2: a different board from the same file (1b to 1g). Each is drawn at 300px with its
     values; plan 59 would need its § 3 and § 5 rewritten for the chosen one.
   - Option 3: send it back to Claude Design with notes. The designer's own note says the three
     Deck photos never uploaded, so its "today" board is a reconstruction; a second round with the
     photos attached would let it true that up. Board 2a itself was drawn from the code's values
     and the real icon files, so this is optional, not a defect.

2. **What the name says under Permissions and Developer when they are the lit tab.** The design
   only ever shows "main" and "settings" lit, and its own note calls "settings" the longest name,
   which is only true if the two long tabs use short words.
   - Option 1 (lean): **"perms" and "dev", always**, at five tabs and at six. The thin bar at rest
     keeps saying Permissions and Developer in full, as it does today. Plan 30's "shorten only at
     six tabs" rule goes, because there is no longer a row of six names to fit.
   - Option 2: the full words "permissions" and "developer". At 9.5px bold they run about 10px past
     each side of their cell, five times the 2px the design allows for "settings". The name sits in
     the lower band, where the neighbouring cells have no name, so nothing collides; it just looks
     wider than its cell.
   - Option 3: today's rule, full words at five tabs and short at six. Keeps the switch between two
     spellings that the rest bar never makes, for a fit problem that no longer exists.

3. **The strip's height.** The brief allowed a taller strip that covers the whole chat row. The
   design kept 54px and added a shadow below the bar that darkens the half-pixel of the chat row
   still showing under it.
   - Option 1 (lean): **54px as drawn; check on the Deck; if the row's dots still peek out, 56 in
     the same build.** One number. The design's own board 1b used 56, so the look holds.
   - Option 2: 56px from the start. Covers the row outright; two more pixels of the answer area
     hidden while the strip is open, which is only while the D-pad is on the bar.

4. **The fallback if the small capitals look too small on the Deck.** Steam's font most likely has
   no true small capitals, so the browser makes them by shrinking full capitals. That can land the
   visible letters near today's 8px, which was the complaint.
   - Option 1 (lean): **plain capitals at the same 9.5px bold.** One line to change on the device
     evening, so the by-eye row does not stall waiting for a call.
   - Option 2: plain lowercase at 9.5px bold. Reads as the word, not a label; the design chose small
     capitals over this.
   - Option 3: small capitals at 10.5px. Keeps the look and buys size back; the overhang on
     "settings" grows to about 4px.

**Answers, 2026-09-16 (the maintainer answered in chat, the same day):**

1. **Option 1.** Board 2a is approved as drawn. The two-star "replace the bonsAI tab icon" entry
   closes for the strip with this build; the production logo is the shape.
2. **Option 1.** "perms" and "dev", always.
3. **Option 1.** 54px as drawn, checked on the Deck, 56 in the same build if the dots still peek
   out. The maintainer's words: it must not look sloppy.
4. **Option 1.** Plain capitals at the same 9.5px bold if the small capitals read too small. The
   maintainer's words: no bigger than they need to be, not ugly, just big enough to be readable and
   neat.

**Consequence.** Plan 59 § 4 records the answers; the roadmap gains the Features entry for the
build; the two-star tab-icon entry folds into it. Nothing else in plan 59 changes.

**Correction, 2026-09-17, to item 3: the open strip is built about 66 pixels tall, not 54 or 56.
The 14 September Deck photo and the desk render both put the chat row's dots 6 to 10 pixels below a
54 strip, so 56 would not have covered them. Shown a mockup of three heights drawn over that photo
(54 as drawn, about 66 covering the dots, about 72 covering the whole chat row), the maintainer
chose the middle one: cover the dots, leave the rest of the chat row. The exact number is confirmed
on the Deck (plan 59 row 2A-07).**

**Addition, 2026-09-17: for Astarion the lit colour is the designer's hand-picked lighter grey
(#c3d0d1) rather than the rule's answer, by the maintainer's choice from a side-by-side mockup. The
rule (lift toward white until the colour reads at 6:1 on the bar, else leave it) stays for every
other character.**

### D110 — LOCKED 2026-09-16 (raised 2026-09-16) — The suggestion chips as real buttons (Claude Design board B): six calls before the build

Raised from [plan 60](../../../bonsAI-workshop/archive/60-chip-button-restyle.md), the build plan for the design Claude
Design handed back on 16 September, answering the brief of 14 September
([design/handoffs/preset-chips/](../../../bonsAI-workshop/design/handoffs/preset-chips)). The returned files are in that
folder under `return-2026-09-16/`. Board B, "a real button", is the locked direction, with the
toned-down accent from board A: a top-lit, bottom-dark chip with a hairline on its top edge and a
soft shadow beneath, the two chips 6 pixels apart instead of 4, the character colour on the badges
and tags quieter, and the chip the D-pad is on marked by a thin light bar along its bottom edge in
place of the pale blue outline. Italics were tried on board A and rejected. The maintainer answered
all six the same day; nothing is built, and the build runs in a later session.

1. **The Tip badge becomes the dot from the boards.** On screen today it is the word "TIP"; the
   boards drew a 7 by 7 square dot with 2 pixel corners in the character's colour at 80 percent.
   The plan leaned toward keeping the word; the maintainer chose the dot. The amber Test badge stays
   a word (a checking-only state that has to be obvious).

2. **Steam's white ring stays. The bar goes under it, and if the two cannot show together on the
   device, the ring wins and the bar is dropped.** The ring, the hairline, the shadow and the bar
   are all drawn with the same property and the ring's rule is set to win, so the build merges the
   lists for the focused chip and a test guards the merge. The maintainer's words: fine to stick with
   Steam's white ring if the board's look cannot be brought in. The pale blue outline goes either way.

3. **The gap the maintainer asked for is the one to the question box, about half a pixel.** The
   brief had left the designer to choose, and they widened the gap between the two chips instead.
   Both happen: the designer's 4 to 6 between the chips stays, and the 12 pixels from the row to the
   question box become 13 (half a pixel cannot be drawn; one is the smallest step). The maintainer
   expects the shadow beneath a chip may need tuning so it does not make the row look glued to the
   box; the board's 2 pixels down and 3 of blur is the ceiling, tuned by eye on the device.

4. **No pressed look.** The board's sunk state (gradient flipped, chip down 1 pixel) is not built,
   not for touch and not for an A press.

5. **The green help chip and the orange agent suggestion chip get the raised look too**, keeping
   their own colours.

6. **The decode-mode label is toned** with the same 70 percent accent, 30 percent label-colour mix
   as the `[beta]` tag.

**Measured on the Deck 2026-09-17, before the build, and two of the calls above rest on a wrong
premise** (evidence `workshop:test-evidence/plan60-measure-before.json`; plan 60 § 10). First, the gap in
item 3: in decode, static and carousel mode the chip row sits directly on the question box today,
0 pixels, not 12; only fade mode has the 12. The maintainer's Deck is in decode mode, which is the
gap they were seeing. The build gives every mode 8 pixels under the chips (5 taken by the shadow, 3
clear) and leaves fade mode at its 12; the maintainer judges by eye on the device whether 8 reads
as open. Second, the ring in item 2: Steam's white ring has not been visible on a chip since the row
started clipping on 2026-09-01, because the ring is drawn outside the chip and the chip fills the
row. A focused chip shows only the thin blue border. So the ring rule stops targeting the chips
(it was drawing nothing a person could see, and with room added under the row its bottom edge
would have peeked out as a white line), and the bottom bar becomes the chip's focus cue, as the
design intended. White rings stay everywhere else. Both calls made by the one running the session
under the maintainer's "build now"; either can be reversed from the device evening.

### D111 — LOCKED 2026-09-17 (raised 2026-09-17) — 58 phase 1: the note's own words on screen, and wiki notes taken without rewriting — nine calls before the build

Raised from [the phase 1 plan](../../../bonsAI-workshop/archive/58-phase-1-notes-shown-and-wiki-extracts.md), written the
same day after a read of the knowledge base against the production RAG lessons. The maintainer
answered all nine the same day; nothing is built.

1. **The block's look: not answered yet, by design.** The maintainer's reply was "I don't even know
   what you're asking", which is fair because the block has to be drawn before it can be chosen.
   Lane A draws three versions at true size, the maintainer picks one, and the pick is added to this
   decision then.
2. **Trim only stands unless overturned.** The maintainer asked back: "Are you saying whether or not
   the AI can create facts? Or are you saying that the AI can riff off of the notes that it
   receives?" Both, in different places: in the reply the model still riffs off the notes it is
   given, unchanged; in the library an AI may never write a sentence into a wiki note, it may only
   cut. Trim only stands unless the maintainer says otherwise before lane B is briefed.
3. **Reopen the July no-new-games lock: "Yes".** The catalog phase starts here.
4. **The ten games (Mario Party 1, 2, 3, 6 and 7, Donkey Kong 64, Yoshi's Story, Diddy Kong Racing
   from the Super Mario Wiki; the first Smash game from SmashWiki; GTA III from the GTA wiki): "Add
   them, but verification of their facts might need to come from the feedback thumbs."** All ten are
   in. The maintainer does not expect to check each wiki note by hand; a thumbs-down that stops a
   wrong note coming back is the check they have in mind. That is the Phase 7 "demote" entry on the
   roadmap, not in this phase, recommended as the next build after phase 1.
5. **The walkthrough wiki at strategywiki.org:** the maintainer read its page footer in a browser on
   2026-09-17: "Content is available under Creative Commons Attribution-ShareAlike 4.0 unless
   otherwise noted." Share-alike 4.0, usable, recorded as footer evidence with the date; the
   machine-readable licence field could not be read because scripted reads are refused by a bot
   check.
6. **Keep the 99 notes and 159 tips written from AI memory: "Yes".** They stay, labelled as bonsAI's
   own notes with no source.
7. **Read aloud: "Screen only".** The block is never read out.
8. **The publish step: "I'll decide that later, you just work on improving it on disk."** Phase 1
   builds the library and installs it on the Deck from a local folder; nothing is pushed to the
   public download hosts; the publish call stays open, and the corrected Hades note waits on it.
9. **Time and the Deck: "Take as long as you need, nothing else is going on."** No time limit; the
   Deck is free.

### D113 — LOCKED 2026-09-19 (raised 2026-09-18) — Plan 61 automated verification session: the thirteen questions

Raised from [the plan 61 session](../../../bonsAI-workshop/archive/61-automated-verification-session.md) § 8, written before the
device work began. The maintainer answered all thirteen on 2026-09-19. D112 is left to the 58 phase 2 plan
and is not written here.

1. **The Deck handover while another session held it.** The recommended answer, (c) — message the other
   session, let it take its four readings, then take the Deck and say so — is what happened.
2. **Model pulls.** The recommended answer was yes to two small models under a gigabyte, no to a large one.
   **Overturned 2026-09-19: "You can download models."** Pulls are allowed, the large one included.
3. **The wipe (Clear all plugin data).** Recommended answer taken: not run tonight, the two rows that depend
   on it stay owed.
4. **Removing the knowledge base to hunt the two-taps download bug.** Recommended answer taken: no, stays
   owed.
5. **B while Show details is open.** Recommended answer taken: B should close the panel; this becomes a
   small fix for a later lane, not a verification item.
6. **The question row behind the Retry icon.** Recommended answer was yes, if it reads fully visible on
   every walk. **Closed by the maintainer 2026-09-19.**
7. **Reduced motion.** Recommended answer taken: stays on the maintainer's own page; the rig does not touch
   Steam's own settings.
8. **New pinned test sentences without waiting for a yes each time.** Recommended answer taken: yes, for
   that one night only.
9. **Launching and exiting the games one at a time, Deck on power.** Recommended answer taken: yes.
10. **The relevance-floor row's off-topic half.** Recommended answer taken: reword the row to match what was
    already accepted, rather than reopening the accepted entry.
11. **Refreshing the maintainer's own page at the end.** Recommended answer taken: yes.
12. **Which screen.** Recommended answer taken: the built-in screen.
13. **Six entries one step from Done.** The maintainer answered in these exact words on 2026-09-19:
    (a) Pulled models joining the try order: **"try them in the order the user set."**
    (b) Clear all plugin data leaving three things behind: **"keep that current behavior."**
    (c) The global quick-launch macro: **"drop it."**
    (d) The game a chat belongs to, shown above its title: **"yes."**
    (e) The Cancel button on a knowledge-base download: **"keep."**
    (f) A checklist the model got wrong, left in a reply as raw text: **"keep."**

What each answer does to the roadmap:

- **(a)** stays in Verify. The large-model half of this row can now be run, since downloads are allowed
  (question 2, overturned above). The maintainer's own words are quoted, not reinterpreted: this decision
  does not settle what "the order the user set" means for the existing rule that a large pulled model jumps
  to the top of the try order — that question is flagged back to the maintainer, unanswered.
- **(b)** closes to Done. The wipe itself was proven on the Deck on 2026-09-16; the three underscore-spelled
  flags this fix targets are proven only by their tests and have never been seen going with the rest on a
  real device.
- **(c)** moves to Shelved. Dropped on the maintainer's word, never run on real hardware. It comes back only
  if the maintainer asks for it again.
- **(d)** moves back to Features. The maintainer said yes to showing the game's name above a chat's title.
  That name already shows for every chat made after 2026-08-30. The variant where it only shows while the
  row has focus was never built, and this decision does not choose it — that stays open for a later build.
- **(e)** the Cancel button itself stays as it is, on the maintainer's word. The Deck check for it moves to
  Shelved: the download finishes in about a second, too fast to press Cancel in, so the check has nothing to
  run against until a throttle or a slower test copy exists.
- **(f)** closes to Done, as proven by its unit tests, with a watch note: if a raw, unparsed checklist is
  ever seen in a real reply on the Deck, this reopens as a fresh bug rather than staying closed on the
  strength of an old fix.

### D114 — LOCKED 2026-09-20 (raised 2026-09-20) — Plan 62 feature session five: the nine calls off the drawing board

Raised from [the drawing board](https://claude.ai/artifact/31aLBi17SH7AydhYfGYjBq), which drew all four
features at the Deck's own sizes before anything was chosen, and from
[the plan](../../../bonsAI-workshop/archive/62-feature-session-five.md) § 8. The maintainer picked four shapes on 2026-09-20 and
answered the three remaining calls the same day. Nothing was built first.

1. **The game a chat belongs to.** Chosen: **the name shows only while the ring is on the row.** The empty
   line stays held open, so the row is the same height either way. This settles what D113 (d) left open.
2. **Read aloud.** Chosen: **a small speaker at the right-hand end of the Helpful row, drawn as a bare glyph
   on nothing** — no border, no fill — the same treatment as the microphone in the Ask box. The full-width
   line goes.
3. **Session context folding into Show details.** Chosen: **Clear sits at the end of the Session tab's body,
   full width, with the same confirm box.** This was the last thing D106 left undrawn; nothing about that
   feature is open now.
4. **The AI models screen filters.** Chosen: **every filter goes behind one "Filters · N on" line** that
   opens a panel over the list, grouped under headings.
5. **Which filters are offered.** Six: licence (the old Policy tiers as one filter), Speed / Strategy /
   Expert, Vision, Installed only, Essentials only, and Recently added. **Coding is dropped** as rarely
   wanted on a Deck. **"FOSS only" is dropped as a separate switch**, because the licence filter covers it
   and two controls that can disagree is worse than one.
6. **Three more jobs in the same work:** let the screen use more of the popup it sits in, move the "type any
   model name" box to the bottom, and get the counts line onto one line. **Amended the same day — see
   call 10.** Two of these three turned out to buy no height at all, so the list was rebuilt around what
   actually buys room.
7. **The chat name sitting 14 pixels off-centre** — found while drawing feature 1, never reported before.
   Chosen: **take the × out of the centring**, so the game's name, the chat's name and the dots all sit on
   the row's true middle. The cost is accepted: about 28 pixels, roughly three characters, comes off the
   chat name so a long name cannot run under the ×.
8. **How faint the speaker is at rest.** Chosen: **45 per cent**, not the microphone's 15. Quiet but
   findable, and still full strength the moment the ring lands on it. Worth one look by eye on the Deck once
   it is built, because screens lie about faint things.
9. **The section buttons on the models screen, once Policy goes.** Chosen: **Advanced moves out of the
   section row.** First given as a button at the bottom; **amended the same day** once it was clear that a
   button at the bottom costs back what the row cost at the top. It becomes a small link in the screen's
   own title row instead, out of the scrolling part of the screen, which is worth about 38 pixels.

10. **The rule for the models screen, in the maintainer's own words:** *"I don't need the ordering fixed,
    I need to buy room. Don't change it if it doesn't give more space."* Given 2026-09-20 after two claimed
    savings were withdrawn. It heads that feature's section in the plan and settles the shape of the work:
    ordering and tidiness are not worth a commit on this screen. Two jobs came off the list (the tag box
    below the list, Advanced as a bottom button) and two better versions went on (the tag box behind a
    small button, about 32 pixels; Advanced as a title-row link, about 38). **What the rule also surfaced:**
    the model list is capped a second time by its own box — 48 percent of the screen height, or 400 pixels,
    whichever is smaller — inside the cap the two-row bug names. If that inner one is the limit actually
    biting, raising it is worth more than everything else on the list together, and it is the session's
    first measurement.

11. **Which room-buying changes go into the models screen.** The board drew all six at the real 569-pixel
    width and measured each gain from its own drawing. **The maintainer took all six on 2026-09-20**, the
    two that cost a person something included. In the order they are worth doing: let the list's own box be
    taller (value unknown, measured first, costs nothing); the suggested models off the top (~49 px, they
    move into the Filters panel); Advanced as a link beside the screen's name with the section row gone
    (~44 px); "type a model name" as one chip on the filter row (~32 px, one extra press); two rows of
    filter chips down to one line (~30 px, the shape already picked); the counts line shortened and its
    28-by-24 refresh button shrunk (~9 px). All six together take the drawing from five rows to eleven.
    **Two figures were corrected by measuring rather than by hand:** the counts line is worth about 9 rather
    than 14 to 23, because its height comes from the refresh button and the text does not wrap at that
    width; and a small "type a name" button on its own row saves only about 2, because the row is what
    costs, not the box — hence the chip on a row that already exists.
12. **What the drawing found, which outranks all of call 11.** At the sizes in the code today's screen
    should already fit about **five** model rows; the maintainer counted **two** on the Deck on 2026-09-17.
    Something else is squeezing the list, so none of the six is certainly the fix. **Change 1 therefore
    becomes the session's own job in block 0 rather than a lane's:** measure which limit is biting, and if
    it is the list's own box, change that one value, rebuild, deploy and re-count on the device. The bug
    may close in the first hour. If the cause is something else, it goes in the report and the roadmap and
    the other five are re-judged against the real number, never quietly dropped.

What these do to the roadmap: all four feature entries were reworded the same day with the chosen shape and
a link to the board. Two new things were opened along the way — the chat name being off-centre, folded into
feature 1 rather than filed on its own because the same lane is already in that file, and the check everyone
runs before a commit being red on a clean tree, found while writing the plan.

### D115 — LOCKED 2026-09-21 (raised 2026-09-21) — Plan 63 bug-fixing session: the ten calls before block 0

Raised from [the plan 63 session](../../../bonsAI-workshop/archive/63-bugfix-session-four.md) § 2, written before the session
began. The maintainer answered all ten on 2026-09-21.

1. **The failing pre-commit check.** Trim the three documents back under their limits. Not a new baseline,
   not raised limits.
2. **The seven focus bugs that share one file.** The session does them itself, in order. No lane, even with
   measurements in hand.
3. **What may happen on the Deck unattended.** Deploy builds, launch and quit games, change settings and put
   them back, download models. The 17 GB model still needs a separate ask.
4. **How deep into the knowledge-base bugs.** Code-shaped ones only. The note-rewriting ones wait for a
   notes session.
5. **The licence filter hiding 9 of 26 models.** Keep it — a filter should filter. The entry closes.
6. **The UI size setting.** Cut the choices to what is real. Not the full wiring job.
7. **B on the open details panel.** Accepted as it is. The entry closes as accepted behaviour, no code.
8. **Clearing the cache mid-answer.** Goes on the maintainer's own checklist. Five device tries is enough.
9. **The stuck-panel bug.** Watch for it across the night, do not chase it. Count presses; silence across a
   few hundred is the evidence.
10. **The roughly thirty old working copies.** Clear the finished ones, keep any holding work that never
    landed.

What these answers do to the roadmap:

- **(5)** closes to Done. The AI models list showing 17 of 26 models on the default setting is the intended
  shape, not a bug; nothing changes in code.
- **(7)** closes to Done as accepted behaviour. Pressing B on the open Show details panel stays as it is; no
  code follows.
- **(8)** the mid-generation half of "Clear cache cleared the screen but not the session" moves off this
  session's Verify list and onto the maintainer's own checklist. It stays recorded in Verify with a note;
  the rest of that entry is unchanged.

### D116 — LOCKED 2026-09-23 (raised 2026-09-23) — Plan 64 big verification session: the ten calls before flow 0

Raised from [the plan 64 session plan](../../../bonsAI-workshop/archive/64-big-verification-session.md) § 10, written before the
session began. The maintainer answered all ten on 2026-09-23, the first four while the plan was being
written and the other six just after.

1. **New chats.** Four checks need a brand-new chat, and each new chat pushes out the oldest of the eight
   saved ones. Yes: back up first, and put the eight chats back exactly at the end.
2. **Which known bugs to fix this session.** New bugs found tonight, plus the D-pad bugs already measured
   on the Deck and the small shared-tip bug. Nothing rated five stars, and not the spoiler safety net.
3. **A large model downloaded with the high-memory switch goes to the top of the try order**, as the code
   does now. This replaces the 19 September reading of "tried in the order the user set" for this one
   case. The 17 GB check runs as written.
4. **Publish the 2026.09.18 knowledge-base library** to both public download hosts. Yes.
5. **The preload timing check** may switch Ask to a small model for the timing, then switch it back. Yes.
6. **The two thinking-line checks** close after five clean tries, each worded differently, since unit
   tests cover the fix. Yes.
7. **The library format check** (the last August knowledge-base check) is retired as covered by its unit
   tests. It could only run by replacing the library under test.
8. **KB-ATTRIB-01 is reworded** to match the 21 September fix: a reply built only on bonsAI's own
   hand-written notes now names them under "No source page", and that is the fix working.
9. **The screen:** checks run on the Deck's own screen, not the monitor.
10. **Where the library lives:** the rig may remove the installed library and download it fresh through
    the plugin's own first-time download button, onto the **SD card**. That also tests the two-taps
    download bug, which needs a Deck with no library installed.

What these answers do to the roadmap:

- **(3)** the try-order entry's large-model half runs as written.
- **(4)** and **(10)** the ten-games entry's publish call and storage choice are made.
- **(6)** the thinking-line entry closes after five clean, varied tries.
- **(7)** the library format check is retired.
- **(8)** the KB-ATTRIB-01 call leaves "Calls waiting on you".
- The others change no entry.

### D117 — LOCKED 2026-09-24 (raised 2026-09-23) — Plan 65 trim and split: the seven calls before go, and the calls made during the night

Raised from [plan 65](../../../bonsAI-workshop/archive/65-trim-docs-split-long-files.md) § 9, written before the session began
(while plan 64 was still running on the Deck). The maintainer answered all seven the same day,
2026-09-23, before "go".

1. **How many helpers at once?** Five within the house rules (three on code, two on documents); five
   that may all split code; or three in all, gentler on the shared allowance. **Five, and all five may
   split code** — past the three-at-once rule, on purpose.
2. **Which files beyond the eleven?** The back end's front door, the Ask logic, the question builder.
   **All three.**
3. **How far to split each file?** About half; down to the 400-line house number; or one or two pieces
   each. **About half.**
4. **The four files plan 64 will most likely change** (transcript, Ask bar, main screen, Ask logic).
   Split now and carry its fixes across, or wait for it to finish. **Split now, land them last; the
   session carries fixes across.**
5. **The testing rows and the manual checks.** Wait for plan 64, or trim now around its rows. **Wait
   for plan 64.**
6. **The Deck check.** One combined check, one per file, or a later session. **One combined check, this
   session.**
7. **Stop the big files growing back?** A hard limit, a warning only, or nothing. **A hard limit**: a
   file over 800 lines of code may not grow; comments do not count.

The calls made during the night, not raised in advance:

- Lifting a whole block of hooks out into its own hook, called from the same spot and proved by the
  hook-order script, was allowed once the first split came back only 7% smaller with hook calls left
  untouched.
- The settings-snapshot move was left out of the main screen's split, because it copied a 48-field list
  twice; the rest of that file's split landed without it.
- The testing documents started as soon as plan 64 finished, in the same overnight run, rather than
  waiting for a separate session.
- The document helpers moved older, superseded history out to an archive rather than rewording the rows
  that stayed.
- Five decisions were kept open for doubt (D38, D41, D74, D75, D82); four were moved to closed on their
  own "settled by" line (D40's second entry, D53, D54, D81).
- Raising a growth limit needs its own step with a written reason, closing a loophole where recording a
  new baseline could silently raise a limit too.

### D118 — LOCKED 2026-09-24 (raised 2026-09-24) — Plan 68 the chat sums itself up: the calls from discovery

Raised during a discovery session on 2026-09-24, before [plan 68](../../../bonsAI-workshop/planning/68-chat-sums-itself-up.md)
was written. The five calls of 2026-09-20 in the roadmap entry still stand (the summary goes into the next
question; it is written right before the next question, only when the chat outgrows its room; Compact
replaces Clear; the spoiler standing goes with the summary; the summary shows in the Session tab under the
button). These are the calls made on top of them. Every option was drawn at true size on the
[mockup page](https://claude.ai/artifact/CrP6C7jACWBuWdKfLu7Em2) before it was picked; its first version
holds the options side by side, its current version only the picks.

**What it does**

1. **Who writes the summary.** The Deck's own AI, the model that is about to answer, with thinking off.
   Not picked: the plugin trimming turns without the AI (close to today), or the plugin first and the AI
   only when trimming is not enough.
2. **What the AI gets afterwards.** The summary plus the newest turns word for word, never fewer than
   the newest two questions and answers. Not picked: the summary alone.
3. **Pressing the button yourself** writes the summary right away, while you watch. Not picked: marking
   the chat and writing it before the next question.
4. **A game is running when the chat outgrows its room.** Sum up anyway. Not picked: waiting until the
   game closes; asking first.
5. **No setting** to turn automatic summing-up off.
6. **No warning beforehand.** Not picked: a line saying "this chat will sum itself up in about 3 more
   questions"; a fullness bar.
7. **Stop during the summary** stops everything: no summary, no answer, the chat unchanged, and the next
   question tries again. Not picked: skip the summary and still answer.
8. **If the summary fails or times out**, the question is answered the way it is today, one line says
   the summary did not happen, and the next question tries again. (Proposed as a default; not objected
   to.)
9. **Clear's two jobs.** The remembered strategy subject becomes part of each chat: a new chat starts
   with none, and an older chat gets its own back. The running game's checklist ticks stay with the
   game. Not picked: New chat also clearing the ticks; the summary clearing both.
10. **Language.** The person's reply language. Not picked: always English.
11. **Editing.** Read-only; pressing the button again writes a fresh one. Not picked: removing a line;
    editing the text.
12. **An old chat far too long for one pass** sums up only its newest part, in one wait, and says the
    oldest turns were left out. Not picked: several passes over all of it.
13. **A chat that changes game** needs nothing special: a question that names a game already wins over
    the chat's memory. Not picked: suggesting a new chat; one summary part per game.
14. **Spoiler chance** (the look-back rating) gets its own plan, later. This plan still makes sure a
    summary never repeats a hidden note.

**What it looks like**

15. **How the chat tells you.** A note under the answer that came right after summing up: *"The chat
    summed itself up before this answer. Press to read what it kept."* On the newest answer, pressing it
    opens Show details on the Session tab. On older answers it is plain text. Not picked: the "earlier"
    pill saying it; a summary card at the top of the chat.
16. **The wait.** One line with a spinner and a live timer, *"Summing up the chat so far · 12 s"*. Not
    picked: the summary's own words scrolling by under it.
17. **Where the button goes.** At the top of the Session tab, the summary right under it, the turn list
    below. Not picked: where Clear was, at the bottom; three buttons side by side.
18. **No confirm box.** Nothing is deleted. Not picked: a "Sum up this chat?" box.
19. **The button's words.** *Sum up this chat*, then *Sum up again*. Not picked: *Compact this chat*;
    *Compact*.
20. **No extra record on the answer.** The note is enough. Not picked: a *Chat summed up · 16 turns ·
    24 s* chip in that answer's Show details.

**Defaults proposed during discovery and not objected to:** the Session tab shows whenever the chat has
a question in it (its label already does; its body now shows the button even when no turn attached
anything extra; what its number counts is plan 68 § 8 question 4); the button is greyed out, with a reason, while an answer is being written or when the
whole chat still fits; closing the plugin mid-summary does not stop it; the summary stays around 200
words however many times it is rewritten; it is saved inside the chat's own file; the summary is never
read aloud; Settings' own *Clear session* is unchanged.

**The one gate.** The plan's first step measures the real wait on the Deck. If it is over a minute with a
game running, the build stops and the number goes back to the maintainer before anything else is built.

**Found during discovery:** since 2026-09-21 the Session tab's Clear box says "Start the next question
fresh?", but the chat's own memory still goes with the next question, so the box promises more than it
does. The plan removes Clear, which ends it.

What these answers do to the roadmap: the entry "The chat sums itself up instead of being cleared" gets a
link to plan 68 and loses its "Compact replacing Clear" wording in favour of *Sum up this chat*; its
spoiler chance rating becomes a separate, later piece.

### D119 — LOCKED 2026-09-24 (raised 2026-09-24) — Plan 69 streamed answers scramble into place: the calls from discovery

Raised during a discovery session on 2026-09-24, before [plan 69](../../../bonsAI-workshop/planning/69-streamed-answers-scramble.md)
was written. Every choice was tried on the working [mockup](https://claude.ai/artifact/Vr8xPftAhcUK4bQf9AYUo4)
at the Deck's true size before it was picked. Calls marked *proposed* were put forward during discovery and
accepted with "go with your leans".

**Measured first, at the maintainer's request (Deck, not a fast PC).** The Deck's model writes evenly (a
piece every 50 ms with a game running), but the plugin passes text on only in 4 KB lumps, about every
1.5 to 2 seconds with a game. The panel draws 8 to 40 frames a second while answer text appears with a game
running. Evidence: [scramble-stream-timing-2026-09-24.json](../../../bonsAI-workshop/test-evidence/scramble-stream-timing-2026-09-24.json).

**What it does**

1. **No blinking block** while the scramble is on, neither where letters settle nor at the end. Not
   picked: at the settle point like the chips; at the end like today; both.
2. **Spaces stay spaces.** Not picked: spaces scramble too, like the chips.
3. **When the answer finishes, the last letters finish settling.** Not picked: snap to real text.
4. **The thinking lines never scramble.**
5. **How letters settle is a Developer tab choice** — *Settle after a moment*, *Chip pace*, *Fixed tail* —
   until the right one is clear. **Default: Settle after a moment, 300 ms per letter** (*proposed*).
   *Fixed tail* keeps 10 letters (*proposed*).
6. **The colour of scrambled letters is a Developer tab choice** — same as text, dimmer, bonsAI green,
   streaming cyan. **Default: same as text** (*proposed*).
7. **No sliders.** The settle time and tail length are narrowed in the mockup first.
8. **Reduced motion shows plain text.**
9. **Stop turns scrambled letters real at once.**
10. **Closing and reopening the panel mid-answer** shows the earlier text plain; only new text scrambles.

**Where it lives**

11. **A new *Animations* section on the Developer tab**, and the *Preset suggestions* picker moves into
    it (*proposed*).
12. **The switch is called *Scramble animation*.** Off by default.
13. **The style and colour rows hide while the switch is off.**

**The bar and the fix**

14. **The hold-up fix is part of this work, done first, proved on the Deck on its own.**
15. **The scramble must not make the panel's frame rate worse** than it is today while text appears.
    "Not worse" means the usual frame rate within 10% and the longest single frame no more than 20 ms
    longer, over three runs each way (*proposed*).
16. **If the scramble is worse**, try reshuffling half as often and measure again; if it is still worse,
    it does not ship and the numbers go back to the maintainer (*proposed*).
17. **The hold-up fix faces the same bar**; if it is worse, the build stops and the numbers go back to
    the maintainer before the scramble is built (*proposed*).
18. **The game's own frame rate is measured too**, once after the fix and once with the scramble, from
    screenshots with Steam's performance overlay on (*proposed*).

What these answers do to the roadmap: the scramble entry gets a link to plan 69, and the accepted bug
"Token streaming reveals text in bursts while a game is running" gets its cause and a pointer to plan 69's
first step.

### D112 — LOCKED 2026-09-25 (raised 2026-09-25) — Plan 70, knowledge-base wave four with an automated Deck test wave: the twelve calls before go

The number was kept for 58 phase 2's answers on 2026-09-16. That plan went stale before it ran and was
replaced by [plan 70](../../../bonsAI-workshop/archive/70-kb-wave-four-and-deck-test-wave.md), so its answers take the number here,
after D119. The maintainer answered all twelve on 2026-09-25, in three rounds, before "go".

1. **Fitting around plan 68, which was building in parallel:** start now and share. Leave its files alone until
   it lands; take turns on the Deck by lock file and message.
2. **What the testing part covers:** all four — run every owed Deck check the rig can run with nobody present;
   chase the bugs where a press did nothing, with recorded walks, then fix what they show; get saved-walk
   replay working; start the overnight run.
3. **Which notes:** new games from cleared wikis, and starting-out notes. Not deepening the thinnest games
   this time.
4. **Helpers at once:** seven — past the five-at-once rule, on purpose.
5. **The new games:** Brotato, Palworld and Skyrim.
6. **The release:** the starting-out notes, the new games and the per-game Deck tips ride one new library
   format and one release; **the session may publish it** to both download sites once its Deck check passes.
7. **The spoiler safety net:** when a reply names a boss or story moment in plain text and the rules said to
   hide it, hide just the sentences that name it. "It" means a name from the attached notes that the person
   did not type. The plan also covers them while the answer is still arriving.
8. **The thumbs-down that stops a wrong note coming back:** draw it and plan it this wave; build it next time.
9. **Small bugs outside the knowledge base:** the AI-models screen bugs (five), and shrinking a big screenshot
   with ffmpeg, refusing with a message if the shrink fails. Not the dots under the chat name.
10. **The overnight run's first slice:** replay every saved walk and write a report, run once by hand.
11. **What the Deck helper may do on the maintainer's Deck:** new chats, with the eight saved chats backed up
    first and restored exactly; remove the meaning-search model once, to test the new install offer; remove
    and reinstall the library; turn reduced motion on for three checks, then off.
12. **How long:** as long as it needs.

Calls the session makes itself unless the maintainer says otherwise: follow-ups are measured three ways
before anything is built, and the pick is the maintainer's; the "No tip for this" line is retired only after
the maintainer sees the numbers; a memory safety check for keeping two models loaded is built only if the
reading with a game running says memory is tight.

What these answers do to the roadmap: the knowledge-base section points at plan 70 instead of 58 phase 2; the
spoiler safety net, the install offer, the starting-out kind, the per-game Deck tips, the next release and the
follow-up bug each gain "planned in plan 70"; the screenshot-crash bug's open call is answered; the thumbs-down
demote is marked drawn and planned only; the controller rig entry gains the two pieces this wave takes.

**Answered during the session, 2026-09-26:**

- **The follow-up pick (13):** send the previous question and a short version of its answer along with a
  follow-up. Measured on this PC with the Deck's model, 8 games, 3 runs each, 24 second-question answers: right
  boss 21, wrong 2, asked "which boss?" 1 (today: 4, 4 and 10; dropping every note but the asked-about one: 11,
  0 and 8). About 0.6 seconds slower per follow-up on this PC. Chosen over the other two and over both together.
- **Session calls made on the way, open to change:** the Skyrim wiki's share-alike 2.5 licence is let through the
  release check (2.5 lets a reworded note be shared under the later version the library uses, so it fits D20);
  spoiler settings for the new games: Brotato little story, Palworld and Skyrim protect progress; ranking general
  "Starting out" notes lower is left off, because it made the answer test worse (46 to 41 of 57 right note first).

**Answered by the maintainer 2026-09-27, just after midnight, on the questions plan 70 left open:**

- **The "No tip for this" line (14):** retire it. Chosen over retiring "Not in my notes" instead; "Not in my
  notes" and "No close match" both stay. Being removed by helper Q.
- **The thumbs-down on a wrong note (15):** design C. "Not really" opens the reason chips (Wrong tip, Outdated,
  Wrong edition); only when the answer used two or three notes, one more row asks which note, with "Both of
  them" offered. Drawing: [three options, true size](https://claude.ai/artifact/K2MXtVYoEYV6cNxsAzUh43). Chosen,
  not built; ready for a feature session.
- **Show details' credit line (16):** stays hidden until the notes block is opened, but only when the answer hid
  a spoiler. Chosen over hiding it always. Being built by helper R.
- **Frame rate with a game running (17):** at least 30 frames a second in the panel while an answer arrives
  (today 10 to 20). Being worked by helper S; a Deck baseline is being measured.
- **The ban-lookup check (18):** the maintainer's own Steam Web API key is now saved in the plugin's settings on
  the Deck, taken from their private settings file that git ignores; it was never committed. The VAC-03-07
  check is no longer blocked and is running on the Deck.
- **The decode effect with a game running (19), 2026-09-27, about 06:10, watching the Deck:** keep it, and
  measure what it costs. Landed as `4c7edeb6`: the decode effect now plays while a game runs; the slower
  update pace and the still small animations stay. Measured the same morning: it costs about 5 to 9 frames a
  second in the panel with a game running.

### D120 — LOCKED 2026-09-29 (raised 2026-09-29) — Plan 77, the last bug session before Friday: the eight calls

Made by the maintainer on 2026-09-29, before [plan 77](../../../bonsAI-workshop/planning/77-release-wave-four.md) started. The plan's
own section, "The maintainer's calls, 2026-09-29", has the same list.

1. **Pulled in from after the release:** the three security fixes (the size limit on Ollama replies, the https
   address, the speech model) and the licence labels. The two clean-ups behind the scenes stay after the release.
2. **Helpers:** Sonnet 5.5 high for the D-pad, spoiler, security and judgment work; medium for mechanical fixes,
   the Deck driver and the bookkeeper. Up to ten helpers at once for bug and feature work (was seven).
3. **One-off sightings** that were not seen again when tried on purpose move to a watch list in Shelved, tagged
   `[watching]`. Each one comes back on a new sighting.
4. **The Deck, while the maintainer is away:** everything allowed last night, plus: delete the oldest of the
   eight chats; restart Ollama to clear the partial downloads; pull a second small answering model and remove it
   afterwards; a throwaway test build with a low reply limit.
5. **An https Ollama address:** refuse it and say so.
6. **Walking up a reply:** Up stops on the section's box too, so both directions visit the same stops.
7. **Show details folding after a tab or chat switch:** fine, by design.
8. **The D-pad trap's release-notes lines:** decided by the long play test. Clean, and they shrink to one short
   line. A trap, and they stay.

### D121 — LOCKED 2026-09-30 (raised 2026-09-30) — Plan 78, a wider bug session and an unattended Deck pass: the eleven calls

Made by the maintainer on 2026-09-30, before and at the start of [plan 78](../../../bonsAI-workshop/planning/78-release-wave-five.md).
The plan's own section, "Your calls for this session", has the same list.

1. **Spoilers when asking about another game while one runs: option (a).** When a no-story game is running and
   the question names a game on the short protected list, the named game picks the notes for that one question.
   An exception to the rule that the running game always picks the notes; a bare follow-up that names no game
   goes back to the running game's notes.
2. **How wide:** the small bugs with a known cause, plus answer quality (the chat summary's odd wording, answers
   borrowing each other's wording, long answers slowing down while they decode). No library changes.
3. **The maintainer's hand checks:** all on Thursday 1 October; Thursday night is kept for what they find.
4. **The Deck, while the maintainer is away:** as plan 77, and the oldest chat may be deleted if there is no
   spare chat slot, its file copied aside first.
5. **Start:** the fix helpers start on "Go", before the controller rig is plugged in; the Deck part starts when
   the rig answers.
6. **Who runs it:** Opus high runs the session; Sonnet helpers do the work; a fix that has failed on the Deck
   twice moves up one tier (the extra Down press goes to an Opus extra-high helper).
7. **The maintainer's saved chats** may be copied to this PC to test the summary wording on; never quoted, and
   the copies are removed at the end.
8. **Reminder** of the hand checks: the top of the morning report, a phone notification, and a timed reminder
   on Thursday at 2:30 pm Eastern.
9. **The game's own chip, one chip showing:** it comes round at least every second turn.
10. **The chips:** one rule for which chip comes next and one for how long it stays, in all four chip styles;
    a faster pace, most of all with one chip showing; no penalty for choosing one chip; a game's own chips a
    little more likely than a general tip. The four styles keep their own drawing code until after the release.
11. **Standing instructions:** the rules learned from plan 77's night are written into the helpers' own
    instruction files, a written runbook (`docs/agents/bug-wave-runbook.md`) and a checked-in landing script
    (`scripts/land_lane.sh`).

### D122 — LOCKED 2026-10-02 (raised 2026-10-02) — Plan 79, the last session before 0.6.0: the ten calls

Made by the maintainer on 2026-10-02, while [plan 79](../../../bonsAI-workshop/planning/79-release-wave-six.md) was planned. The plan's
own section, "Your calls for this session", has the same list.

1. **Fifteen helpers at once** for this session. The house limit was ten.
2. **How wide: everything.** Every bug on the plan's list and all twelve features. The two behind-the-scenes
   reshapes (the settings list written once, the build tidy-ups) go last, each behind its own gate, and are dropped
   if not clean. This sets aside plan 71's rule of no new features and no reshaping after the last call; the
   release waits for a clean Deck pass and the first-install check on the final build.
3. **A drawing with no pick:** the three small ones (Delete icon, chip highlight, calmer rating choices) are built
   with the session's recommended choice. The three big ones (opening "N earlier", the Show details line above the
   question box, folding "Models & routing" into the AI models box) wait for the pick and stay as drawings if
   none comes.
4. **A trapped or frozen Deck while the maintainer is away:** the session may restart Steam on the Deck, and reboot
   the Deck over the network if that does not bring Quick Access back, only after everything about the trap has
   been recorded. Never a password: if either step asks for one, a phone notification, then wait.
5. **The starter models, once "Install options…" is gone: both places.** A first "Install Ollama" on a Deck with
   no models offers the starter models in the same box, asking first, with the ring on "Not now". Browse models
   gets one "install the starter set" button.
6. **A fresher title from summing up:** the Sum up button offers a title, and so does the summary a chat makes by
   itself. The offer sits on the summary card. A title typed by hand is never second-guessed. Never renamed
   without a yes.
7. **Where it runs:** a new chat on Opus extra-high.
8. **Hard bugs go to an Opus medium helper.** Everything else is Sonnet high, or Sonnet medium when mechanical.
9. **Two add-ons from plan 78's open questions:** a button pressed under an answer keeps that answer's game (so
   its spoiler covers stay), and a game offers ten of its own chips where it offered six.
10. **The Deck otherwise:** as plan 78, call 4: the test chat only, and the oldest chat may be deleted if there is
    no spare slot, its file copied aside first.

**Picks from the drawings, 2026-10-02 (about 08:35):** the Delete icon is **icon 2, the bin with slots**; the
highlighted suggestion chip gets **highlight 1, the soft fill** (replacing the underline); the rating choices under an
answer become **"after 2", smaller and softer**. Drawings: https://claude.ai/artifact/63R4GDY8nR77n4VsWT9FZA,
https://claude.ai/artifact/UTPzj1j4n8B1Nnj3Uun6VF, https://claude.ai/artifact/SXg99cQ5NN2rfh2pcGRkqv.

**Pick, 2026-10-02 (about 08:40): "Models & routing" folds into the AI models box as option C, each model row
carries its own place** (https://claude.ai/artifact/2xUbgB3AvhfzVKvwQZ3XMJ). A Text / Pictures switch above the
models table; each installed row shows its place in the try order with small up and down buttons; the two separate
order screens go; the Ollama tab keeps one button into the box, with the licence name on it. Three details the
session settled meanwhile (plan 79, questions 2 to 4), open to the maintainer's change.

**Pick, 2026-10-02 (about 08:45): the Show details line in the suggestion chip's place uses way 2, the short
cross-fade** (https://claude.ai/artifact/PXBGwEczcN97skhX4EANN9), built as drawn: the line shows in the chip's place
only while that answer's own Show details line is out of sight, and the chip comes back once it is on screen.

**Pick, 2026-10-02 (about 08:55): opening "N earlier" groups the earlier questions by day** (option 2, drawn as
"by day"; https://claude.ai/artifact/CjiVzMEe8UipPda2kS2q18): opening the line shows one line per day, and each day
line opens on its own. The find box from the same drawing (option 4, a word box with word buttons) is to go on the
roadmap as its own feature, search in bonsAI, not built this session.

### D123 — LOCKED 2026-10-03 (raised 2026-10-03) — Plan 80, check the roadmap and tidy it: the ten calls

Made by the maintainer on 2026-10-03, while [plan 80](../../../bonsAI-workshop/planning/80-roadmap-check-and-tidy.md) was planned. The
plan's own section, "The maintainer's calls", has the same list.

1. **How deep the check goes.** Each entry is checked against the decisions list, the test documents, the evidence
   files, the changelog and the code. No Deck runs. Anything only the Deck can settle is marked as needing a Deck
   check, with a link to the missing evidence.
2. **Timing.** Before the 0.6.0 release.
3. **Parked work.** One file holds the full entries. It replaces both the roadmap's Shelved section and the archived
   shelved file.
4. **Long notes split too.** Knowledge base long notes move with the knowledge base roadmap.
5. **Trimmed text is archived, never deleted.** It goes to the archive folder.
6. **Links.** Fix links in live files only. Archived documents get a one-line warning that links may be stale.
7. **The done section** is renamed for 0.6.0.
8. **An entry that looks already fixed.** Look for proof in the repo that it was checked on the Deck. Proof found:
   it moves to Done with the proof linked. No proof: it moves to Verify, with the fix named and the check owed.
9. **Helpers** are the bookkeeper on Sonnet 5.5 medium. No low-effort helper for now.
10. **One commit per step**, so any step can be undone alone.

**Two calls at Go, 2026-10-03:** the session runs in the cloud, on Opus 5.5 high. Each step's commit is pushed to
the experimental branch straight away, so nothing is lost if the cloud copy is thrown away. This replaces the
plan's "Nothing is pushed".

**Answers to the review's six questions, 2026-10-03:** the cut choice menu waits for a check by hand; the
quit-or-switch checklist closes on its unit tests; the "Up from the answer bubble" bug stays until the maintainer
checks it by hand; the open call on a general card outranking its members is listed under the knowledge base's calls
waiting; the freeze after a reload on 2026-10-01 needed the whole Deck restarted; out-of-date test notes and the
knowledge base status report are fixed in step 5. The session carries on through every step and stops only for
something major.

### D124 — LOCKED 2026-10-03 (raised 2026-10-03) — Plan 81, the final bug session before 0.6.0: the ten calls

Made by the maintainer on 2026-10-03, while [plan 81](../../../bonsAI-workshop/planning/81-final-bug-session.md) was planned. The plan's
own section, "Your calls for this session", has the same list.

1. **Scope: everything, each fix gated.** Every bug on the list is in, the risky ones included, although none of
   them crosses the release line. A fix stays in only if its Deck check passes. The release waits for this session's
   clean Deck pass.
2. **Checks whose case has never come up on the Deck:** one more try with a prepared setup, so the case must happen.
   What still cannot be shown stays in Verify, marked "tests only". Nothing is moved to Done on its tests alone.
3. **The Deck may be changed for a check, and put back afterwards,** in four ways: download a second small AI model
   (about 2 GB, removed afterwards); point the Deck at this PC's AI; move bonsAI's saved data aside (never deleted);
   move the game notes library aside (never deleted).
4. **The summary card behind the dock gets one more try,** on an Opus helper, after a fresh Deck measurement. It lands
   only if the Deck shows the card in view. If it fails again it stays accepted and keeps its release-notes line.
5. **The walk check's false alarm is fixed in the Deck tools project itself.** One small change, committed there, not
   pushed.
6. **The two reload-under-a-game bugs are looked into on the Deck,** not just marked accepted.
7. **Three waiting calls are built:** the AI's hidden-block instructions are reworded (kept only if the count of
   spoiler covers does not drop); a long chip leaves about 1.5 seconds after its words stop; the try-order clean-up
   also covers a PC.
8. **Not built: holding a sentence back until its cover is known.** That bug stays open.
9. **Models:** Opus high runs the session. Helpers are Sonnet medium for mechanical work and Sonnet high for anything
   that needs a judgment. Two jobs go to an Opus helper (the summary card and the doubled-marks hunt).
10. **New bugs found on the way** go on the roadmap and into the report, and each gets a real try at a fix in this
    session.

**At Go, 2026-10-03:** the session runs in the desktop app on Opus 5.5 at extra-high effort (one step above call 9's
"high"; it matches the house table for landing D-pad work). Nothing is pushed.

### D125 — LOCKED 2026-10-06 (raised 2026-10-06) — Plan 82, the bug list and the Verify list cleaned up overnight: the five calls

Made by the maintainer on 2026-10-06, late evening, in two lines of chat before going to bed, while
[plan 82](../../../bonsAI-workshop/planning/82-bug-and-verify-cleanup.md) was started. The plan's own section, "The maintainer's calls",
has the same list.

1. **Scope: the Bugs list and the Verify list, both.** Everything a session or the rig can do is in. What only the
   maintainer can do (a real voice, a PIN, a finger, the right stick, their own eye) stays theirs; they will chip
   away at it when they have time.
2. **The Deck is the session's for the night.** Nobody else drives it.
3. **Helpers in parallel,** as many as the work has lanes for, within the standing cap of ten.
4. **Model:** the session runs on Fable 5.1 at high effort, above the house rule for a three-star bug session (Opus
   extra-high). Said once at the start; the maintainer did not switch it.
5. **The rig's safety stop,** found set from the evening before, was re-armed by the maintainer at about 00:20 on
   2026-10-07 so the session could press buttons.

**At Go, 2026-10-07 00:30:** nothing is pushed; the earlier calls D123 and D124 stand (the cut choice menu waits
for a hand check; nothing moves to Done on its tests alone).

### D126 — LOCKED 2026-10-08 (raised 2026-10-08) — Plan 84, more room for the answer: the calls from seven mockup rounds

Made by the maintainer on 2026-10-08, evening, one round at a time against a drawing at the Deck's true size
(https://claude.ai/artifact/EoRoxs11bVjfyBZ28tkM5P, copy in
[planning/assets/84-vertical-room.html](../planning/assets/84-vertical-room.html)). It started from a screenshot with
Decky's title bar boxed in red: "is there any way we can hide this part?". The build plan is
[plan 84](../../../bonsAI-workshop/planning/84-more-room-for-the-answer.md); its § 3 has the same list.

1. **Design for the Deck's own screen first** (300 by 454), then check the TV.
2. **The tab bar moves up into the empty strip above it**: Steam's 14-point top margin plus the 6 points at the top of
   Decky's bar, 20 points in all, the tab bar's own height. LB and RB keep switching tabs.
3. **The tab bar is drawn balanced (option T3):** the current tab's icon and name in the middle, the other tabs as small
   dimmed icons on each side (the ones LB reaches on the left, the ones RB reaches on the right, wrapping round), LB and
   RB at the two ends, lined up with the edges of Decky's bar.
4. **The drop-down strip of tab icons goes.** The maintainer asked to consider removing it and putting the icon next to
   the name; T3 does that.
5. **The chat's name goes in Decky's bar, beside the back arrow,** centred on the same line as the tab's name. Empty space
   on the right balances the arrow (option U3). No shading behind it. Make it long enough for long chat names.
6. **LT and RT switch chats** if the Deck passes the triggers to bonsAI; their marks sit at the ends of the chat's name.
7. **LB, RB, LT and RT dim** unless the ring is on their row.
8. **An arrow on the chat's name opens the chats menu** (no separate icon): the list of chats, New chat, Rename chat, Sum
   up this chat, Save to Desktop note, Delete chat. The saved-chats row at the top of the chat goes away.
9. **On the other tabs, the row with the back arrow and the chat's name is hidden completely.**
10. **The ask area folds (option D):** the big ASK button becomes a small ASK button in the box's bottom strip; the
    "Context: …" line becomes a small game tag in that strip.
11. **Read aloud moves into the answer's lower-left corner,** opposite Copy. Its own row goes.
12. **Reading mode (option G) is worth a test to find out,** separately, after the build.
13. **The Deck tests wait** until the maintainer says the Deck is free.
14. **Added later the same evening, after the plan was written (round eight): more room for the chat's name.** LT and RT
    move to the small line under the name ("LT · chat 2 of 5 · RT"), one each side of the centre, so the name's own line
    holds only the name and its menu arrow (option X1): about 20 characters instead of 12. The right corner stays empty.
15. **A name that still does not fit scrolls** once to show the rest while the ring is on it, like long suggestion chips.

**Turned down along the way:** hiding Decky's bar on the chat tab (C), one gear instead of six tabs (F), the chat on top
with tabs under it (K, L), a chat row of its own under the tabs (M), the chat's name floating over the answer, beside Read
aloud, in the chips row or in the ask box (N, O, P, Q), the other three tab bars (T1, T2, T4), a New chat button or a
count box balancing the arrow (U1, U2), the other Read aloud places (W1 to W4), and, for the chat's name, the menu
arrow as a corner button (X2) and slimmer corner buttons (X3).

### D127 — LOCKED 2026-10-09 (raised 2026-10-09) — Plan 87, six features, every bug the rig can reach, and the checks on two machines: the seventeen calls

Made by the maintainer on 2026-10-09, late evening, answering a numbered list in chat before going to bed, while
[plan 87](../../../bonsAI-workshop/planning/87-features-bugs-and-two-test-machines.md) was written. The plan's own § 2 has the same list
with the three defaults the planning session took where an answer left room.

1. **Scope:** every bug a session or the rig can act on, the one open knowledge-base bug included, the six features
   (the Main tab named "bonsAI" in small caps; no more silent loss of the oldest chat; the Show details chips in a
   denser grid walked in four directions; the tab bar in a fixed order; the + and delete icons at the ends of the
   chat's name row; adjustable text size in Settings), and every check the rig can close on its own.
2. **The three "mock-ups first" items are built tonight from the plan's reading,** one commit each, with alternatives
   drawn for the morning. The tab bar keeps today's look but never wraps its drawing, so Main is always at the far
   left and About at the far right; **LB on Main still jumps to About.** The + and delete icons are quick actions at
   the two ends of the chat's name row, and the chats menu keeps both actions. The chips grid packs the seven chips
   by measured width with Left and Right inside a row and Up and Down between rows. The Ollama Update and Install
   both run in place with a progress line and no popup.
3. **Text size:** a new, simpler Settings row (small, normal, large) that scales only the words in the chat, built
   apart from the UI scale section that plan 86 removes.
4. **"bonsAI" in small caps** is the Main tab's name in the tab bar at the top, that label only.
5. **New chat at the limit:** the limit rises from eight to ten, and at ten the person picks which chat to drop
   (the maintainer's picks iii and iv; the pick goes through the usual Delete chat? box, the plan's default).
6. **The chip boxes' last lines behind the question box:** the details must stay readable, with a smooth scroll,
   even if the row moves a little.
7. **Left open:** the two reload-under-a-game entries and the sentence readable for a second before its cover.
8. **Up at the bottom of the About tab** was reached by D-pad only.
9. **The settings card jump:** the lane reports what Steam allows; no change if a link cannot scroll to a setting.
10. **This PC is the second test machine** (the stand-in `this-pc`): Steam here set to offline mode and Big Picture
    opened by the maintainer at about 23:05.
11. **A pretend microphone** may be tried for at most 90 minutes; the mic bugs may still end up the maintainer's to
    verify.
12. **Budget line:** no new helpers past 60 percent of the weekly limit, or 75 percent of the five-hour window.
13. **Notifications:** one after every landing batch, one when truly blocked, one for the morning report.
14. **Prepared setups allowed:** a small model pulled onto this PC's Ollama for one check; "Clear all plugin data"
    only on the stand-in, never the Deck.
15. **The mock-up board session** is stopped by the maintainer before this one starts.
16. **The session runs in a new Opus 5.5 extra-high session.** The planning was done on Fable 5.1, above the house
    rule for a one-to-three-star session; said once at the start, the maintainer kept it.
17. **No cloud helpers tonight.** Everything runs on this PC.

**At Go:** nothing is pushed; the maintainer publishes. The earlier calls stand: nothing moves to Done on its tests
alone (D124 call 2), and the cut choice menu waits for a hand check (D123).

### D128 — LOCKED 2026-10-11 (raised 2026-10-11) — Plan 89, the bug list and the Verify list as close to empty as they can get: the fifteen calls

Made by the maintainer on 2026-10-11, early evening, answering a numbered list in chat while
[plan 89](../../../bonsAI-workshop/planning/89-bugs-to-zero-and-verify-sweep.md) was written. The plan's own § 2 carries the same list.

1. **Who runs it:** the planning was done on Fable 5.1; a separate Opus 5.5 extra-high chat runs the plan.
2. **The two reload-under-a-game entries** stay in Bugs, untouched.
3. **The sentence readable for a second before its cover** stays open; nothing built.
4. **Up from the answer bubble scrolls the answer first:** explained again in plain words; no call yet. Meanwhile
   unchanged.
5. **The five Verify entries the Deck can never show** (the sliver on a tall section; a place moved with a model only
   one machine has; the clean-up with no AI installed; a saved PC that is off; the typed follow-up's topic) **close on
   their tests alone.** For these five only, this replaces D124 call 2.
6. **The cut choice menu closes** on its prepared Deck pass of 2026-10-03 and its tests. This replaces D123's wait
   for a hand check.
7. **The search-list trap closes** as not seen again in ten routes; it reopens the day it is seen.
8. **The frozen Steam after an answer with a game:** a reproduction try, placed last in the Deck night so a freeze
   costs only a restart; and the lever is built: the Deck's own AI leaves memory sooner while a game runs (about a
   minute after an answer instead of five).
9. **The three test-rig bugs:** Sonnet or Opus helpers may work in the rig's own project folder, code and server side
   only, never a reflash of the board tonight.
10. **tiny.en stays** in the voice model list.
11. **The two one-star features asked for on 2026-10-10** (the delete box's title and buttons; Update with internet
    downloads off showing both the failed line and the box) are built tonight.
12. **The Deck's saved chats** may be moved aside for one check, with a backup taken first and put back after.
13. **The idle plan 87 chat** is closed so its link to the Deck clears. (The planning session could not close it:
    its Remote Control link counts as live work; the maintainer closes it from the sidebar.)
14. **The old helper copies of the repo** whose work has landed are deleted; a copy holding unlanded work is kept and
    named in the report.
15. **The usage limit:** no extra usage; a stop at the weekly cap is accepted, and helpers resume after the reset.
16. **The helper cap is 15 editing helpers at once, for this plan and for every session from now on** (added after
    the plan was read: first "raise the cap to 15" for the night, then "for all sessions going forward"). Replaces the
    cap of ten from 2026-09-29. AGENTS.md, the bug-wave runbook and the routing evidence say fifteen now.
17. **Tonight only, the weekly usage line is ignored on starting new helpers** (added during the run, evening of
    2026-10-11). The old line was: start nothing new past 60 percent of the week. The five-hour rule stays: nothing new
    past 75 percent of the five-hour window.
18. **For future sessions, the weekly line is 80 percent** (was 60): start no new helpers past 80 percent of the weekly
    limit or 75 percent of the five-hour window. Written into AGENTS.md and the bug-wave runbook.
    **Amended again 2026-10-25, 22:40 UTC, by the maintainer in the plan 100 session:** a usage window is never a reason
    to hold a helper. What is left in it is lost at the reset; a ready helper starts at once. The percent lines are the
    only budget rule, and whether to hold workers back for any other reason is the maintainer's choice alone, never
    the session's. The maintainer's words: "You held back the workers for 20 minutes just to hit against the 5hr limit
    after the reset. That's totally dishonest and needs a time in this repo." and "You don't get to decide when to hold
    off workers anymore. That choice is mine." The full sequence with every quote is in docs/lessons-learned.md § 4.
    Written into AGENTS.md, the bug-wave runbook and the lessons file the same evening.
    **Amended 2026-10-25 by the maintainer (plan 100's planning chat): the weekly line is 90 percent, for that session
    and going forward; the five-hour line stays 75.** Written into AGENTS.md, the bug-wave runbook and plan 100's call 14
    the same day; carried in D137 when the plan 100 session writes it.
19. **The thirteen kept old helper copies:** file their unlanded work as a roadmap entry to merge (the Features entry "Merge the unlanded work left in thirteen old helper copies into experimental").
20. **The Developer tab's page moving on every second press is fine.** The two Settings and Developer walk entries then owe only the maintainer's look on the Deck's own screen.
21. **Left from the Small text-size choice leaving the row is fine:** the Bugs entry "On the Settings tab, Left from the Small text-size choice leaves the row" is closed as working as intended.

**At Go:** nothing is pushed; the maintainer publishes.

### D129 — LOCKED 2026-10-12 (raised 2026-10-12) — Plans 90 to 92, the Search tab, your notes, the models box column and the denser tabs: the calls

Made by the maintainer on 2026-10-12, in two rounds of chat answers, while
[plan 90](../../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), [plan 91](../../../bonsAI-workshop/planning/91-models-filter-column-and-denser-tabs.md)
and [plan 92](../../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md) were written in a cloud session on the GitHub
copy of `experimental` (`32f48643`), while plan 89's night was still running on the maintainer's PC. Plan 92 § 2
carries the same list.

1. **Who plans, who runs:** the planning on Fable 5.1; a separate Opus 5.5 extra-high chat runs plan 92 on the
   maintainer's PC, after plan 89 is finished and pushed.
2. **Three plans:** 90 (the Search tab and your notes), 91 (the models box's filters column and the denser tabs), 92
   (the session that runs both, with the rig checking as the work lands).
3. **The Search tab sits left of Main, and Search ships in this session**, not at 0.7.0 as the roadmap had it. This
   replaces D127 call 2's rule that Main is always the far-left tab; LB and RB still wrap.
4. **Y on the Main tab:** if the rig finds Y is already taken, or the press never reaches the plugin, there is no
   shortcut and the tab alone is the way in.
5. **How a note is heard:** a small word rule on the question's own text, with no extra trip to the AI. Typing
   "remember …" opens the same card. Saying "remember" into the mic stays out (option C of the board was not picked).
6. **Pushing:** the session may push to `experimental` when needed. Never to `main`. The maintainer still publishes
   releases.
7. **The first round's answers, the same day:** the Search tab's notes are the stash's notes, one storage and one
   editor (the roadmap already said every note lives on the Search tab); notes are per game as well as for every game;
   the stash's phase 1 only, the live session bundle (phase 2) stays on the backlog; the Steam settings search moves
   from the Main tab's card to the Search tab; no version bump in this session; the Deck is driven through the rig as
   part of the session.
8. **Two defaults the maintainer did not object to:** the knowledge library's game notes are searchable on the Search
   tab when the library is installed; the three chips from today's Filters row (Type a name, Install the starter set,
   the Suggested models) move to the bottom of the new filters column.

**Taken meanwhile, as the safe choice, and listed for the maintainer in plan 92 § 14:** the models list gives up its
Date column for the filters column unless the Deck measurement shows it fits; Clear in the column leaves the licence
pick alone; a folded tab opens its first section and remembers the open set for the session only; the find box's word
buttons are the first path and the typed path is checked once; the offer rule's phrases are the list in plan 90 § 2a;
with seven tabs the bar's side icons shrink one step; the help strip may cover list rows the ring is not on.

**At go:** plan 89 finished and pushed; the Deck and the stand-in free; the maintainer's go.

### D130 — PARTLY LOCKED 2026-10-13 (raised 2026-10-13) — Plan 93, the bug list and the Verify list toward zero: the first calls

Made by the maintainer on 2026-10-13 in the evening, in chat, after reading
[plan 93](../../../bonsAI-workshop/planning/93-bugs-and-verify-toward-zero.md) as drafted on Fable 5.1 at `c7c85259`. Plan 93 § 2a carries
the same list; its § 15 marks which questions are still open.

1. **When:** the preliminary Deck checks tonight, from the planning chat, before the usage meter runs out (the week
   stood at 94 percent at 21:45, resetting 2026-10-14 at 09:00); the fix lanes tomorrow morning in a separate Opus 5.5
   extra-high chat. The plan is committed before any Deck press, so a locked plan is on disk if the meter stops the chat.
2. **The starter model is gemma4:e2b-it-qat.** The starter set also installs the note-search model (nomic-embed-text)
   and the voice engine's two speech models (tiny.en and base.en). qwen2.5vl is no longer the first download.
3. **Refresh in the AI models screen is removed.**
4. **Terse mode:** the maintainer was in Speed mode when answers looked long. Terse becomes the fourth stop of the Reply
   style slider that sets how long an answer is, so it reads Terse · Caveman · Balanced · Detailed; it is not a separate
   Ask mode and applies in every Ask mode (Speed, Strategy, Expert); the separate switch goes. (A first reading that
   put it on the Speed / Strategy / Expert list was corrected by the maintainer the same evening.) Still open: the cap
   itself (three model lines wrap to nine or more on the Deck's panel; a word cap is proposed).
5. **The disclaimers and the Permissions tab are cut, and the new wording is run by the maintainer before it lands.**
6. **Gemma and the open-source filter:** the maintainer believes the model is hidden when "Open source only" is picked
   and may be wrong; the Deck checks it first.
7. **The plan is committed and kept current** with every call and every piece of Deck evidence.
8. **Still open:** the finish of an answer (the maintainer asked what "the finish" means: the moment an answer stops
   arriving; the proposal is to build the already-picked "sections close as they fill" feature as the fix), and every
   other question in plan 93 § 15 not marked answered (the chats menu's grid, Up from the answer bubble, shelving the
   five platform bugs, Text size on Steam-drawn words, the API key, the two one-star features, the Verify closings, the
   maintainer's own checks, the Deck's chats, pushing, the chips' swap, the nine confirm boxes).
9. **The question box's hint** (later the same evening): Speed and Expert get the same grey hint treatment Strategy
   has; the lane writes one short hint per mode in that style and lists the wording for the maintainer's veto.
10. **The finish of an answer** (later the same evening): go. The flicker and jump when an answer finishes is fixed by
    building the already-picked Features entry "A long answer is cut into sections while it writes". The smooth
    follow while it writes stays separate, after a frame-rate measurement.
11. **Gemma and the open-source filter** (after the first Deck block): the maintainer saw the model missing in the model
    picker (the list of installed models a person picks from), not in the Browse models catalog, which lists it in every
    filter state. The picker is measured first. The maintainer also wants the "Deck essentials only" filter rethought,
    as part of the catalog feature.
12. **"Update AI & models" keeps working as it does:** it runs at once once Internet downloads is on and the site was
    accepted; no box there.
13. **Terse works in Speed** (the Deck measured one model line of 17 to 36 words per answer), **and the maintainer still
    wants it in Strategy and Expert:** the slider stop of call 4 gives that; the bug entry closes on the measurement.
14. **A new position for every big session from now on: the advisor.** Fable 5.1 at high effort (extra-high only for a
    five- or six-star question or a Deck failure that has resisted two fixes), asked one bounded question at a time by
    the one running the session at seven fixed consult points (before go; after a Deck failure on a second try; before a
    focus or layout landing; an uncovered decision; before the morning report; when two helpers clash; when the budget
    forces a choice, the last two made mandatory the same evening), answering with one recommendation and the
    reason; read-only, never on the Deck, never starting helpers; on trial with every consult logged. Persona:
    `docs/agents/advisor.md`; wrapper: `.claude/agents/advisor.md`; the runbook and AGENTS.md carry the row.

### D131 — PARTLY LOCKED 2026-10-16 (raised 2026-10-14) — Plan 93 report: the nine questions on the report page

1. **The small shrink while an answer writes is fixed** (the letter scramble's paragraph gap).
2. **The starter set also builds the voice engine program.**
3. **Terse answers are capped at about 40 words** instead of "three lines".
4. **The five crash-type platform bugs move to Shelved as watched.**
5. **The Settings and Developer walk entries close** on the rig's run on the Deck's own screen.
6. **The chats menu keeps its two-column grid;** the bug closes as designed.
7. **The Steam ban lookup is to be deprecated,** taking the stored Web API key with it; scope confirmed before the build.
8. **Up from the answer bubble keeps "Up scrolls first";** the bug closes as designed (answered after a plain re-ask).
9. **The "(QA)" and "(dev QA)" tags come off the Developer tab's labels** (done the same day).
10. **The ban lookup is hidden for now, not removed:** the command, the key field and the permission stop showing, the stored key is cleared, the code stays.

### D132 — LOCKED 2026-10-16 (raised 2026-10-16) — Plan 86 go day: the four calls before step 0

Asked by the readiness check on the morning plan 86 started ([plan 86 § 4](../planning/86-clean-up-round-three.md), calls 13 to 16).

1. **The Steam ban lookup is removed completely** in plan 86 step 3, as plan 86's call 2 says. This replaces call 10 of D131 ("hidden for now, the code stays"), which was answered the same morning and never built.
2. **The two Hollow Knight wording swaps are saved for later** as patch files in the workshop repo, neither landed nor dropped.
3. **The session creates the workshop repo:** private, `bonsAI-workshop`, under the maintainer's GitHub account, in a folder next to this repo.
4. **Both repos are pushed at the end of plan 86 steps 0 and 1**, once every check passes. The push guard stays on; the session hands over the push commands.

### D133 — LOCKED 2026-10-16 (raised 2026-10-16) — Plan 86 step 2: approve the cut lists and the folder map, and twelve smaller calls

Asked by plan 86 step 2 ([the lists](../../../bonsAI-workshop/audit/clean-up-round-three/README.md#step-2-every-file-read-and-the-lists-the-next-steps-work-from)). Calls 1 and 2 are needed before step 3; the rest have a proposed default the session follows unless the maintainer says otherwise, and say which step needs them.

**Answered 2026-10-16, the same evening, in the step 2 chat:** the maintainer approved the five cut lists, the glossary move and the folder map (calls 1 and 2), and the defaults for calls 3 to 12, all as written below.

1. **Approve the five cut lists and the glossary move**, including three places the code said something the plan did not expect: the weekly refresh takes the models box's on-open catalog call with it (they are one download; the installed-models and sizes lookup stays); UI scale's box sizes become plain numbers and only letter sizes follow Text size (nothing a player sees changes); `.decky/preview.json` stays (the Deck tool reads it).
2. **Approve the folder map**: the answer feature as one folder with eight sub-folders; the three chat folders as one `chats` folder; `ask/bar` and `ask/flow`; the AI models box in `models/pull-box`; `folded-tabs` stays; data files go to their feature's folder; `src/shared/` for shared code (`dpad`, `i18n`, `icons`, `text-size`); the back end in 14 packages plus `knowledge`, `notes` and `search`; Python tests stay flat in `tests/`; the knowledge-library scripts in `scripts/kb/`.
3. **Clear the saved Steam key from the settings file once** (step 3). Default: yes. Ignoring the key on load leaves it on disk until some other setting is saved.
4. **The "Use local knowledge base" switch also turns the glossary chips off** (step 3). Default: yes.
5. **The AI models box's header after "Live catalog" goes** (step 3). Default: only "Live sizes" / "Offline sizes".
6. **Delete `data/pull-model-catalog-overlay.json` from `main`** (step 3). Default: yes; older installs then show "Offline catalog", nothing breaks.
7. **Retire the outside Deck tool's preview workflow note (`decky-preview.md`) with the preview tool** (step 3). Default: yes.
8. **A release-notes line for anyone who had picked a UI scale other than Handheld** (they go back to the normal size; step 3). Default: one line.
9. **Two dead pieces found that are not on the removal list** (no player change either way): the AI characters' pixel-art avatars that no screen draws (about 1,170 lines), and the knowledge-pack manager with no screen (four hook actions and four back-end calls). Default: leave both for a later dead-code entry on the roadmap; plan 86 keeps to its five removals.
10. **The D-pad merge in step 6b covers ten helpers, not eight**: two near-copies of the eight were written after the plan (`injectChipNav.ts`, `pullModelsRemoveReturn.ts`); about 25 other places that remember one stop stay as they are. Plan 86 § 5 says a ninth helper means asking. Default: ten. Needed before step 6b.
11. **The rule-checking scripts to retire** (step 7, which already says to ask): about 18 scripts and 4,800 lines are proposed in [scripts-and-tools.md](../../../bonsAI-workshop/audit/clean-up-round-three/scripts-and-tools.md); the size ratchet also holds the size ceilings on AGENTS.md, CLAUDE.md, the roadmap and the testing documents, so those ceilings move to another check before it goes. Default: decide at step 7.
12. **Two small wording finds for the roadmap, not this plan**: the starter set's download size reads "about 4.6 GB" in one place and "about 4.5 GiB" in the box before it; AGENTS.md says Steam's focus transfer is called directly only inside the shared helper, but 17 screen files call it. Default: roadmap and bookkeeper.

### D134 — LOCKED 2026-10-22 (raised 2026-10-22) — Plan 97, the bug list and the Verify list toward zero, the second sweep: the ten calls

Asked by the planning chat for [plan 97](../../../bonsAI-workshop/planning/97-bugs-and-verify-toward-zero.md) (its section 2), answered the same day. Number 134 was free when this was written (D133 was the last).

1. **Scope.** Everything in Bugs is in, except the README refilm: that is a filming job for the maintainer's PC and camera settings, not a helper's. The tab glide stays in, but mock-ups are drawn first, the maintainer picks one, and only then is it built. The "39 frames a second" entry closes with a known-problems line in the guide. The two test-rig bugs are fixed in the rig's own repo during the session, on a branch there, then merged into that repo's main.
2. **The driver may move the Deck's Ollama and voice engine aside,** run the three checks that need a Deck without them, and put them back, with a model count before and after.
3. **Three small calls.** Down from Clear cache landing on Open all is by design, if Right reaches Clear all data (one Deck read, then the entry closes). Steam's own language dropdown on About is exempt from the look check. A section summary with no room is hidden whole, never shown as a sliver.
4. **The chips near the end of an answer** stay open until the maintainer's exact presses arrive; a known-problems line goes in meanwhile, and it is never called resolved without them. **Call 4 changed at go (the checks page, 2026-10-22): the maintainer said the chips-near-the-end entry can close and will be reopened if needed.**
5. **The maintainer's own checks:** about ten minutes of eye checks before leaving, the touch and the game-start checks when back, the child account another day.
6. **Budget:** 0 percent on the week and on the five-hour window at go. The five-hour window resets about three and a half hours after go; the week resets next Wednesday at 9 in the morning.
7. **The second opinion:** at most five consults of the stronger model, each logged in the plan.
8. **The knowledge-base file:** the library update's version compare is in; the wrong-subject notes bug stays out.
9. **Standing rules while away:** a fix that fails on the Deck twice moves up one model tier without asking; a new one- or two-star bug gets one helper round of about an hour; anything blocked gets the safest choice at once and is raised in the chat and the plan at that moment (the maintainer checks in remotely and is not relying on phone notifications), so they can approve the best fix rather than the cautious one.
10. **The one running the session is Opus 5.5 at high** (the routing table says extra-high for whoever lands; the maintainer chose high for this session).

### D135 — LOCKED 2026-10-22 (raised 2026-10-22) — Plan 98, the knowledge-base feature wave with a Deck test wave: the fourteen calls

Asked by the planning chat for [plan 98](../../../bonsAI-workshop/planning/98-kb-feature-wave-and-deck-test-wave.md) (its section 2), answered the same day. Number 135 was reserved by the planning chat; D136 (plan 99) was written after it.

1. **Scope.** As listed in the plan: the glossary words for every game, the spoiler tiers setting, the thumbs-down demote in the drawn option, the route look for the strategy checklist, the screenshot scoring set (step 1 only), the four owed measurements, the wrong-subject-notes family with a second opinion first, and every owed knowledge-base Deck row the rig can reach. "Suggest as a tip", new notes for the four thin games, the online and versus content, the catalog phase, the screenshot improvements (step 2) and the card style pass stay out.
2. **Order.** Settled by events: 0.6.0 was merged to main and released on 2026-10-24, before this wave started. The maintainer said go the same day ("Let's implement plan 98", on `experimental`).
3. **The wrong-subject notes bug.** In, with the stronger model's second opinion naming the cause and the one fix shape first. Hard rule: on the 287 fixture questions with a known right note, no right note may be lost and the "No close match" line may not appear on any of them.
4. **The "Install seed knowledge base" button.** Kept this session, with its stale "not live yet" text changed to "Install the library built with this plugin (for testing)". It is retired in a later session, once a replacement route exists.
5. **Spoiler tiers.** Three tiers as in D50, as a three-way choice row in Settings under Story spoilers, named "Hide more", "Default" and "Hide less". Naming a boss still unlocks it in every tier.
6. **Thumbs-down.** Both as recommended: three new reasons (Wrong tip, Outdated, Wrong edition), "Which note was it?" when two or three notes were used, three downs to exclude a note, an Undo on the confirmation line, and a "ranked lower by you" tag in Show details.
7. **The route look.** Every checklist with three or more steps gets it.
8. **The screenshot set.** Yes: about an hour of Deck time, 20 to 30 pictures from the games on the Recent Games row, scored on the PC with the Deck's own picture model. Numbers only; nothing in the answer changes.
9. **The answer test with the character voice on.** The preset is Ali G (`alig_ali_g`), the maintainer's own pick for the same measurement on 2026-09-06 (D80, item 2), instead of the first in the list.
10. **Second opinions.** At most five consults of the stronger model.
11. **Two Deck rows closed by a call.** Both as recommended. The notes block's chip-ladder row is retired, because notes blocks carry no chip ladder by design now. The Palworld and Skyrim spoiler-box half of the new-games row closes as proven by its tests only, because the AI wrote no hidden block in two tries each.
12. **Push and publish.** Left to the maintainer. The session pushes nothing; the maintainer says "push" when back, and runs the library publish after reading the glossary sample in the report.
13. **Standing rules while away.** Kept from plan 97: a fix that fails on the Deck twice moves up one model tier without asking; a new one- or two-star bug gets one helper round of about an hour; anything blocked gets the safest choice at once and is raised in the chat and in the plan at that moment; never push, publish, merge to main, switch branches in the shared folder, type a PIN or password, or reload the plugin with a game running.
14. **Budget line.** Kept: no new helper past 75 percent of the five-hour window or 80 percent of the week (D128). The usage figures were not read at go (the maintainer was not asked yet); the 75 and 80 percent lines stand.

### D136 — LOCKED 2026-10-22 (raised 2026-10-22) — Plan 99, the 0.6.0 release: the thirteen calls

Asked by the planning chat for [plan 99](../planning/99-merge-to-main-and-the-0-6-0-release.md) (its section 2), answered the same day: the maintainer took every lean. Number 136 because the plan 98 chat reserved 135.

1. **Release notes.** The 0.6.0 section becomes a short page; the full list goes to its own file, `docs/changelog-0.6.0-full.md`, linked.
2. **Tier 4 item 3.** Tiers 0 to 2 are waived for 0.6.0, on the strength of the Deck walks of plans 94 to 97 (a dated line in the table).
3. **The push.** The maintainer says "push" early for the tip; the push lock is lifted for that one command.
4. **Clips.** Whole-screen clips as 60 fps video files (hand upload); panel-only clips as animated WebP at 30 fps, quality 90; recorder on full quality.
5. **The monitor set.** Film the Deck's own screen only; the old monitor set stays as a spare.
6. **The parental lock.** Ship with a known-problems line saying the lock has not been checked on a child account.
7. **The Settings-tab ring (three stars, parts b and c).** Ships as a known problem.
8. **The guide's D-pad line.** Keep it, softened, for one release.
9. **Merge style.** One merge commit, as agreed on 2026-09-26.
10. **Last call.** When the clean install passes on the zip; after that only a bug that crosses the line.
11. **Plan 71 leftovers.** The bug-report form and how-to-help page after the release; the Reddit posts after the page is live; the author field stays "qwert".
12. **Small looks.** The tab icons, the "4.6 GB" against "4.5 GiB" wording, the chip decode pace, the tab glide and reduced motion: "as they are", all closed.
13. **Where this runs.** The lean was to run it in the planning chat (faster to start); the maintainer took the lean.

### D137 — LOCKED 2026-10-25 (raised 2026-10-25) — Plan 100, the knowledge-base phases, bugs and 'Suggest as a tip': the fourteen calls

Asked by the planning chat for [plan 100](../../../bonsAI-workshop/planning/100-kb-finish-the-partial-phases.md) (its section 2), answered the same day: the maintainer took the defaults on all fourteen ("plan the plan as listed"). Usage read when the calls were answered (2026-10-25): 53 percent of the five-hour window (which resets within the hour) and 53 percent of the week (which resets Wednesday morning). Number 137 because D136 (plan 99) was the last entry. The plan's section 2, word for word:

The questions as they were put, each with the recommendation and the default in brackets. The maintainer took every default ("plan the plan as listed"), so the default is the call. Call 12 was settled the same evening: pushes were allowed for the planning chat, and the plan files were pushed to `experimental`. D136 was the last decision; the session re-checks the tail of the decisions file at go.

1. **Scope.** In: the troubleshooting tips wording (T), the two prompt lines (P), courtesy phrases are not follow-ups (F), the route look's revealed steps saved with the ticks (R), Hide more applied on the screen side (V), the Search tab landing on the "How much to hide" row (W), the Yoshi's Story note (Y), the thumbs-down follow-ups with a "Lowered notes" row (U), "Suggest as a tip" (J), the enemy and item notes for the four thin games with their blind questions (N1 to N4, Q), the seven AI measurements (X), closing Phases 4 and 7 by call (call 8), and every owed knowledge-base Deck row the rig can reach. Out: the card style pass (a measurement first, if time is left), the deeper answer checks, the online and versus content, the catalog phase, and growing the screenshot set (it needs your hand in a game). *Recommendation: as listed. Default: as listed.*
2. **The four thin games' notes (Phase 5).** Ten to fifteen enemy and item notes each for Baldur's Gate 3, GTA San Andreas, The Sims 4 and Portal 2, in the labelled short-line shape the sixteen existing enemy and item cards use. Every sentence comes from a page the fetcher read, with its licence printed: GTA San Andreas from the GTA wiki and Portal 2 from the Portal wiki, as their notes do today; The Sims 4 from its wiki if the fetcher's licence line allows it, else own words; Baldur's Gate 3 never from its own wiki (NonCommercial) but from Wikipedia where it has the facts, else fewer notes. Whoever writes a note never writes its test question (Q). *Recommendation: all four lanes run at once, and nothing lands until you have read one game's notes in the chat (the Phase 5 plan's quality read). Default: that.*
3. **Two new troubleshooting tips** with no tip today: sound going to the TV instead of plugged-in headphones, and menus out of place on a TV. Every tip in the sheet is in your own words with no source page. *Recommendation: lane T writes both, marked "Researched, unconfirmed" like the four tips that already carry that mark, for your read in the report. Default: yes.*
4. **Where a lowered note can be seen and cleared.** Undo shows only under the newest answer, so three marks leave a note out for good with nothing to see or clear. *Recommendation: a row in the Knowledge base section (it sits in the Ollama tab, beside Remove): "Lowered notes: 3", with Clear behind a confirm box, hidden when the count is 0; and Show details losing its "ranked lower by you" tag the moment Undo is pressed. The other shape, a list with one Undo per note, is bigger and waits for a Deck measurement. Default: the row.*
5. **The "If you want to cheat" section** seen once in a route answer. *Recommendation: skip; one sighting, and every prompt sentence costs every Strategy turn. The Deck block asks two route questions and counts. Default: skip.*
6. **"Suggest as a tip"** (five stars, kept out of plan 98 until the reply row landed; it has). A button under a finished answer writes a valid note record to your Desktop notes folder and shows a GitHub new-issue link. *Recommendation: in, one Sonnet high lane; the security reviewer reads its change (it writes files and builds a link). Default: in.*
7. **Optional lanes if the others finish early:** deeper answer checks (questions no note can answer, scored for an honest "I don't know"), and the card style measurement. *Recommendation: out. Default: out.*
8. **Close two half-done phases by call.** Phase 4 has nothing left to build: its last item is your own eye on the widest chip labels, already on your checks page. Phase 7's two leftovers belong elsewhere: add-on packs to the catalog phase (Phase 8), a screenshot feeding the search to the screenshot entry. *Recommendation: close both, the leftovers moved, not dropped. Default: close both.*
9. **Models**, as you asked, with two notes. Fable high orchestrates and lands. Sonnet high: T, P, F, R, V, J, N1 to N4, M. Sonnet medium: Q, X, the bookkeeper, the deck-driver. Haiku high: W and Y (mechanical one-star fixes, logged). Opus medium: U (a new control, as plan 98's D and H). A lane that fails on the Deck twice moves up one tier. The bookkeeper is Sonnet, not Haiku: Haiku lost sentences while saying it had not in the blind bookkeeping trial (plan 83). The advisor is Fable at max, five consults at most. *Default: as listed.*
10. **The Deck before go.** Start Doom 64: Retribution by hand once and leave it on Recent Games (the hidden-spoiler-box row has been blocked five times because the rig cannot launch a non-Steam shortcut); Deep Rock Galactic: Survivor on Recent Games; the Deck's own AI installed; the rig's stop switch re-armed; the test chat still there. *Default: you do these before saying go; the session reads the Deck's state first and runs what it can.*
11. **Push and publish at the end.** The hook refuses a push unless you allow it for the session, and the library publish is refused from a chat. *Recommendation: the session leaves both for you: "push" when you are back, and the publish command after you have read the note sample in the report. Default: nothing pushed or published.*
12. **Getting this plan to your PC.** This planning chat is in the cloud and its push is blocked by the same hook. Either set `BONSAI_ALLOW_PUSH=1` in this cloud environment's variables and tell me, or say "pushes allowed" and I set it in the repo's local settings for this chat only, then push the plan and its asset files to `experimental`. *Default: you say which.*
13. **Standing rules while you are away** (plan 98's, kept): a fix that fails on the Deck twice moves up one model tier without asking; a new one- or two-star bug gets one helper round of about an hour; anything blocked gets the safest choice at once and is raised in the chat and in § 12 at that moment; never push, publish, merge to main, switch branches in the shared folder, type a PIN or password, reload the plugin with a game running. *Default: kept.*
14. **Budget line and usage figures:** no new helper past 75 percent of the five-hour window or 90 percent of the week (D128, the weekly line raised from 80 to 90 by the maintainer on 2026-10-25, for this session and going forward). Read both counters at go and say them; the cost hook cannot read them. *Default: kept; counters read.*

### D139 — LOCKED 2026-11-02 (raised 2026-11-02) — Plan 102, the knowledge-base wave five: the fourteen calls

Asked by the planning chat for [plan 102](../../../bonsAI-workshop/planning/102-kb-wave-five.md) (its section 2), answered on 2026-11-02 with "Go": the maintainer took the default on all fourteen. Usage read when the plan was written: 4 percent of the five-hour window and 3 percent of the week; read at go: 12 percent of the five-hour window and 8 percent of the week. Number 139 because D138 is reserved by plan 101's asset file (D137 was the last entry written). The plan's section 2, word for word:

Each with the recommendation and the default in brackets. The answers become decision **D139** (D138 is reserved by plan 101's asset file), written by the bookkeeper in its pre-go audit. The maintainer took every default ("Go"), so the default is the call.

1. **Scope.** In: the Undo focus trap (C), the Sims 4 fire note (B), the test script's report flag (A), the picture question's shape and the picture-model sweep (D), the crowding read (E), the deeper answer checks (F), the card-style measurement (G), the "can't find my PC" tip (H), the meaning-only questions (I), enemy and item notes for eight thin games with their blind questions (N5 to N12, Q2), the before-and-after measurements (X2), and every owed knowledge-base Deck row the rig can reach. Out: the online and versus content (plan 17, two to three weeks), the marked-screenshot visual map (its picture set has no boss in it yet), the catalog phase, growing the screenshot set (your hand in a game). *Recommendation: as listed. Default: as listed.*
2. **The eight thin games' notes.** Ten to fifteen enemy and item notes each, in the labelled short-line shape, for Grand Theft Auto V, Grand Theft Auto IV, Super Mario 64, Paper Mario: The Thousand-Year Door, Pikmin 2, Doom 64, Donkey Kong 64 and Mario Kart 64 (today each has no enemy note and one item note at most; § 8 has the count) [Correction 2026-11-03, from the data (`data/kb/strategy_seed.json` and the four files under `data/kb/notes/`, field `section_type`): the claim was the plan's and is wrong for several of the eight. Enemy notes and item notes before the lanes: Grand Theft Auto V 0 and 1, Grand Theft Auto IV 0 and 1, Super Mario 64 0 and 1, Paper Mario: The Thousand-Year Door 0 and 1, Mario Kart 64 0 and 1; but Pikmin 2 1 and 1, Doom 64 1 and 1 and Donkey Kong 64 0 and 2. Five of the eight also had boss notes (Super Mario 64 3, Paper Mario 3, Pikmin 2 5, Doom 64 1, Donkey Kong 64 3); the other three had none.]. Every sentence from a page the fetcher read, with its licence printed, from the wiki each game's notes already cite. Whoever writes a note never writes its test question (Q2). *Recommendation: all eight lanes at once; nothing lands until you have read one game's notes in the chat (plan 100's rule). If you are away when the first lane finishes, the session reads them itself with the FOSS reviewer, lands them, and a Verify entry is owed to your eye, as Baldur's Gate 3's was. Default: that.*
3. **Four questions the numbers already answered.** Hide more against Default (20.6 against 23.8 covers in a hundred, twice, no story cover missed); Hide less (94.4 in a hundred clean on the second run); the made-up question's three weak notes (a floor loses more right notes than it clears; the "No close match" line already shows); and the category card that outranks the cards inside it (3 in 279 questions, one of them a real case). *Recommendation: close all four as measured; the bookkeeper writes each closing with its numbers. Default: close all four.*
4. **The "If you want to cheat" section** (one sighting; 0 in 2 route questions since). *Recommendation: close it as a watched sighting (the shelved file). Default: close.*
5. **The picture sentence in the prompt** (landed 2026-10-25; measured no gain; costs every picture turn). Lane D tries two other shapes and the four picture models the Deck offers, measured by the scoring script. *Recommendation: lane D lands the shape that wins in both of its runs, or, if none wins, recommends in the report whether the sentence stays; you confirm. Default: that.*
6. **The "can't find my PC" tip.** None exists (tips 110 and 111 are Steam Frame tips), so two of the 24 plain problem sentences still reach nothing. Lane T drafted one in plan 100's report. *Recommendation: write it, marked "Researched, unconfirmed", with the router's word pairs and the two fixture rows labelled (lane H). Default: yes.*
7. **The "Needs" clause** on route steps (two Deck tries, no step carried one). *Recommendation: keep it and give it one prepared try on the Deck (a branch button first, a route whose steps need an ability); if no step carries a "Needs" line again, the clause is dropped in lane M that night. Default: that.*
8. **Models**, as listed above, with one note: Fable orchestrates at your choice; the routing table puts Opus extra-high here and Fable only where five- and six-star scope is planned. This wave has none above four stars. *Default: as listed.*
9. **The Deck before go.** It reads unreachable from this PC right now (asleep or off the network). On: the Deck on and on the home network; Doom 64: Retribution started by hand once and left on Recent Games (the hidden-box row has been blocked six times); the Deck's own AI installed; the rig's stop switch armed (it is); the test chat still there. *Default: you do these; the session reads the Deck's state at go and runs what it can. The helpers never wait for the Deck.*
10. **Push and publish at the end.** The hook refuses a push unless you allow it for the session; the library publish is refused from a chat. The night ends with a new library build on this PC (the Sims fix, the eight games' notes), ready for your publish after your reads. *Default: nothing pushed or published.*
11. **Budget lines and usage at go:** no new helper past 75 percent of the five-hour window or 90 percent of the week (D128). Read now: 4 percent of the five-hour window and 3 percent of the week (resets Wednesday 13:00 UTC). *Default: kept; the counters read before every batch.*
12. **Standing rules while you are away** (plan 100's): a fix that fails on the Deck twice moves up one tier; a new one- or two-star bug with a known cause gets one helper round of about an hour; anything blocked gets the safest choice at once and is raised in the chat and in § 12; never push, publish, merge to main, switch branches in the shared folder, type a PIN or password, reload the plugin with a game running. *Default: kept.*
13. **The monthly read by a person** that the deeper answer checks call for. *Recommendation: the answer test gains a switch that writes ten replies (question, notes attached, reply) to a workshop file for your read; the first file is written tonight. Default: yes.*
14. **Plan 101's research lane** (the mod-knowledge sources and their licences; read-only; needs the web; nothing in the repo). It is the first step of the ★★★ mod-knowledge entry in the knowledge-base roadmap and runs on its own. *Recommendation: run it as lane J tonight. Default: yes.*

### D140 — LOCKED 2026-11-09 (raised 2026-11-09) — Plan 103, the knowledge-base wave six: the twenty-one calls

Asked by the planning chat for [plan 103](../../../bonsAI-workshop/planning/103-kb-wave-six-finish-the-half-done-phases.md) (its section 2). Calls 1 to 8 were answered in the chat on 2026-11-09; the maintainer then said "go" (about 19:30 EST) and took the default on calls 9 to 21. Usage read when planning ended (about 19:15 EST): 28 percent of the five-hour window, 9 percent of the week, 16 percent on Fable's own weekly counter. **Usage at go (read 2026-11-09, 19:32 EST):** 33 percent of the five-hour window (it resets at 20:00 EST), 10 percent of the week (it resets Wednesday 11 November at 08:00 EST), and 18 percent on Fable's own weekly counter. Number 140 because D138 is reserved by plan 101's asset file (D139 was the last entry written). The plan's section 2, word for word:

**Answered in the chat on 2026-11-09 (they become decision D140; D139 was the last, D138 is reserved by plan 101):**

1. **Notes scope: all 23 games.** Every game that still lacks enemy and item notes in the short labelled shape gets ten
   to fifteen (about 280 notes), one helper per game, in three batches (§ 5f).
2. **The four bigger pieces: all in.** A picture finds its notes (with a bigger labelled picture set); the marked
   screenshot, test first; Left 4 Dead 2 versus notes (plan 17's first three steps, Counter-Strike 2 out); mod basics
   tips (plan 101's knowledge-cards lane, no scan of the device).
3. **Bugs: every open bug on both roadmaps a helper can act on.** The six knowledge-base bugs and nine from the main
   roadmap. The README refilm stays the maintainer's; the tab-sections bug gets a measurement only.
4. **Reads: a sample of ten.** A separate checker re-reads every note sentence against its source page and the licence
   reviewer reads every file; the maintainer reads ten random notes per batch on the checks page, and the rest closes
   on that. This also covers the notes still waiting from plans 100 and 102 (one sample of ten for those 125).
5. **The four old calls: all four recommended answers.** Keep "This screenshot is from <game>." at the start of a
   picture question; build the crowding fix (it lands only if no test question loses its right note); close the card
   style pass as not worth doing; re-run the story-cover check with more tries once the answer test's repeated-answer
   fault is fixed.
6. **What the rig may do on the Deck without asking again: all four.** Copy the Steam screenshots already on the Deck
   to the private workshop (nothing on the Deck changes); place test pictures in the Deck's screenshot folder and
   remove them at the end; delete saved chats the test drivers made, never the maintainer's; pull one better picture
   model (about 3 GB) to measure it there, removed at the end.
7. **Phase 5's other half (a smarter order for the suggestion chips): it moves to its own roadmap entry so Phase 5 can
   close, and one helper builds it late in the session if a slot is free.**
8. **Run length: until the list is done or the week reaches 90 percent.** When a five-hour window fills, the session
   stops starting helpers, waits, and picks up by itself at the reset. A short report at every clean stopping point
   (§ 5, "Waves").

**Open, each with its default in brackets ("go" takes every default). Answered with "go" on 2026-11-09 at about 19:30 EST: the maintainer took every default, so each default in brackets is the answer to calls 9 to 21:**

9. **Models and efforts** as in § 4. Two notes: the routing table would put Opus at extra-high in the seat that runs the
   session (Fable is the maintainer's choice); and the bookkeeper is Sonnet medium, not Haiku, because Haiku was tried
   on bookkeeping in plan 83 and fell short. *[As listed.]*
10. **A picture question may make one short extra AI call first** ("what game, place and enemy is this?") so the note
    search has something to go on. A rule from August says no extra call. *[Build it and measure it against today. It
    lands switched on only for Strategy questions with a screenshot and the library on, and only if the right note is
    found at least twice as often on the picture set and the extra wait on this PC is under ten seconds. Otherwise it
    lands switched off. Either way you confirm or revert with the Deck's own timing in hand.]*
11. **The honest "I don't know".** *[It lands switched on only if the AI says in its own words that its notes do not
    cover the question in at least half of the tries on the unanswerable questions (today: none in its own words), and
    ordinary answers keep their facts within the test's own noise over two runs. Otherwise it lands switched off with
    the numbers, and the call is yours.]*
12. **The marked screenshot's bar.** *[Build it only if the best of the Deck's picture models averages 7 out of 10 or
    better on at least 15 boss pictures, graded by Opus. Under the bar the idea is shelved with its numbers and the bar
    that would reopen it, and the visual-maps entry closes either way.]*
13. **Where the versus notes come from.** Plan 17 locked "archive dumps only" in August; every note since September came
    from the live wiki reader, which prints each page's licence and revision. *[The live reader, same credit line.
    Counter-Strike 2 stays out.]*
14. **A whole answer behind a spoiler cover shows no notes line today** (on purpose in the code: the line waits until
    the cover is opened). *[Draw a one-line caption with neutral words and no note titles while the cover is shut, the
    wording protected notes already use; the full notes line appears when the cover is opened. A screenshot goes on the
    checks page for your eye, and it is one commit to take back.]*
15. **Which picture model comes first on the Deck.** On this PC a model the Deck already offers named the place in a
    picture 70 times in 100 against 52 for the starter model. *[No change this session. Block DP measures speed and
    memory on the Deck with a game running, and the numbers come to you as a call.]*
16. **The starter-models box fix needs a fresh install to check on the Deck.** *[Proven by its tests and a look on the PC
    stand-in; the Deck row goes on the checks page for your hand.]*
17. **Push and publish.** *[Nothing pushed, nothing published. At the end: "push" from you, and one library publish
    after your ten-note samples. The library built on 2026-11-03 was never published; this session's build replaces
    it.]*
18. **Standing rules while you are away** (plan 102's): a fix that fails on the Deck twice moves up one model tier
    without asking; a new one- or two-star bug with a known cause gets one helper round of about an hour; anything
    blocked gets the safest choice at once and is raised in the chat and in § 12; never push, publish, merge to main,
    switch branches in the shared folder, type a PIN or password, reload the plugin with a game running. *[Kept.]*
19. **Budget lines.** No new helper past 75 percent of the five-hour window or 90 percent of the week (D128). Read when
    planning ended (2026-11-09, about 19:15 EST): 28 percent of the five-hour window (it resets at 20:00 EST tonight), 9
    percent of the week (resets Wednesday 11 November at 08:00 EST), and Fable's own weekly counter at 16 percent.
    Planning alone moved those from 5, 6 and 11. *[Kept. New: the session says Fable's counter at every stopping point;
    if it passes 85 percent the session asks you whether to carry on in a new Opus chat from the pick-up list in § 12.]*
20. **Mod basics.** *[Plan 101's knowledge-cards brief as written, run here as lane G1; plan 101's other lanes and its
    decision number stay untouched.]*
21. **Hades and Red Dead Redemption 2** have only own-words notes today, with no wiki cited. *[Each lane first proves a
    usable licence with the live reader (the game's own wiki; failing that, Wikipedia, as Baldur's Gate 3 did). If
    neither works, that game gets no new notes and the report says so.]*

**Answered after the report, in the chat on the evening of 2026-11-10 (still D140; the maintainer's words quoted):**

- **Push and publish (call 17).** "Also I pushed", then "I want to publish now" and "published". GitHub matched this PC
  at `772b92d2`; both download places serve library 2026.11.10. The reads that held the publish passed: all six
  ten-note samples and the ten picture labels are marked Pass on the checks page.
- **The two wiki licences.** Brotato: "Attribution-ShareAlike 4.0 International: CC BY-SA 4.0". Red Dead Redemption 2:
  "Creative Commons Attribution-Share Alike License 3.0 (Unported) (CC BY-SA)". Both as stored.
- **Two Cyberpunk 2077 gang notes.** "Cyberpunk gang can be kept."
- **The honest "I don't know" (call 11).** "Turn on the I don't know, make sure it's not annoying and if the question
  can be answered within the small model's reasoning, it should lean on that first." Switched on the same night for the
  turns the plugin already marks as not covered; the Speed-mode option stays off. The Deck check that followed was a
  borderline fail (an honest opening both times; once, borrowed advice about a made-up boss), so whether it stays on is
  an open call.
- **Which picture model asks the first question (call 15).** After the Deck timing: "I would choose the slower one that
  is right more than half the time." The picture's own guess, still switched off, now prefers `qwen3.5:4b` when it is
  installed.
- **Boss pictures (call 12's blocker).** "see what you can download and use, let me have the final look at the images".
  Public screenshots may be used for the private test set; each needs the maintainer's own yes on the checks page.
- **The starter box's explaining paragraph.** "Leave the downloads off paragraph where it is."
- **The Left 4 Dead 2 "Fallen Survivor" note.** "Remove it." Removed from the repo; it leaves the published library at
  the next publish.
- **The next wave.** "Let's target Half-Life 2 and Black Mesa for notes during the next wave", and "I want the memory
  freeze bug handled in the next wave, I will talk about that next wave in a separate chat". Also for it, from their
  note on the samples: the defibrillator note should say which campaigns and chapters it is found on.
- **The boss pictures (answered 2026-11-11, on the checks page and in chat).** Of 28 public screenshots, 23 marked
  "Use it" and 5 "Leave it out" (three as "Doesn't look like a screenshot, too cinematic looking", one "Not sure about
  this one", one with no note); then "Yes, run them" for the two picture tests. Both ran the same day: the picture's own
  guess did not meet its rule and stays off; no picture model reached 3 out of 10 at marking a boss against a bar of 7,
  so the marked screenshot is not built (call 12). Also theirs, for the next wave: the Fallout 4 Deathclaw note should
  say in a sentence or two whether variants such as the alpha matter.

### D141 — LOCKED 2026-11-14 (raised 2026-11-14) — Plan 104, the knowledge-base wave seven: the thirty-one calls

Asked by the planning chat for [plan 104](../../../bonsAI-workshop/planning/104-kb-wave-seven-honest-answers-and-the-leftovers.md) (its section 2). Calls 1 to 10 were answered in the chat on 2026-11-14; the maintainer then said "go" in the planning chat on the evening of 2026-11-14 and took the default on calls 11 to 31. Usage when planning ended is in call 26. **Usage at go (read by the session 2026-11-14, 18:47 EST):** 7 percent of the five-hour window (it resets at 20:40 EST), 18 percent of the week (it resets Wednesday 18 November at 08:00 EST), and 24 percent on Fable's own weekly counter. Number 141 because D140 was the last entry written, D138 is reserved by plan 101's asset file and D142 by plan 105. The plan's section 2, word for word:

**Answered in the chat on 2026-11-14 (they become decision D141; D140 was the last, D138 is reserved by plan 101, D142
belongs to plan 105):**

1. **Bugs from the main roadmap: the freeze fix and five small ones.** The check before the AI loads (three stars); a
   long chat not summed up with nothing said; the summed-up note with no D-pad stop; the tall "What the AI remembers"
   card on the Session tab; the cut second suggestion chip; the first-start "turn on Internet downloads" message. The
   README refilm and the tab-sections bug stay out.
2. **A second chat is planning the rest of the main roadmap (plan 105). It does not run now. This session is the main
   one.** The two chats agreed the numbers (104, D141 and rows `P104-` here; 105, D142 and `P105-` there) and which
   entries are whose. If plan 105 starts running while this one still is, the sharing rules in § 9 apply.
3. **What the rig may do on the Deck without asking again: all four.** Install this session's library for the checks
   and put the published one back at the end; delete saved chats that the test drivers made, never one of the
   maintainer's; place test pictures and remove them at the end; delete the two old settings backups in the Deck's
   home folder (each holds a copy of the Steam key).
4. **Run length: until the list is done or the week reaches 90 percent.** When a five-hour window passes 75 percent the
   session stops starting helpers, waits, and picks up by itself at the reset.
5. **The Deck is held awake for the whole session**, on its charger, and the hold is released at the end.
6. **Three bigger pieces join:** suggestion chips that keep the closest notes in front; more Left 4 Dead 2 versus
   notes; load-order data for mods (Fallout 4 and Skyrim). **Not this wave:** the add-on pack trial.
7. **A game with no notes: a small line under every answer**, drawn by the plugin, in every mode, Speed included.
8. **Half-Life 2 and Black Mesa notes come from the Half-Life wiki on Fandom**, because their own wiki is still down:
   Half-Life 2 from Fandom; Black Mesa from the pages of its own wiki that were saved on this PC in September, plus
   Fandom only where a page speaks about Black Mesa itself.
9. **Low memory: warn, then let the player ask anyway.** bonsAI loads nothing, shows a warning, and offers a way to
   send the question regardless.
10. **Mod data: the data plus a typed lookup, on trial.** A question that names a mod gets that mod's rule attached,
    worded as what LOOT's list says. It lands switched on only if it finds the right rule for 9 of 10 named mods and
    never claims two mods work together; otherwise it lands switched off.

**Open, each with its default in brackets ("go" takes every default). Answered with "go" in the planning chat on the evening of 2026-11-14: the maintainer took every default, so each default in brackets is the answer to calls 11 to 31:**

11. **Models and efforts** as in § 4. One note: the bookkeeper is Sonnet medium, not Haiku. Haiku was tried on
    bookkeeping in plan 83 and fell short, and a wrong roadmap is the one thing this wave must not have. *[As listed.]*
12. **The honest "I don't know" stays switched on while its fix is built.** The fix (§ 5a) lands switched on only if,
    on this PC, a made-up boss gets no borrowed detail in at least 5 of 6 answers in both of two runs, and ordinary
    answers keep their facts within the test's own noise (two points). *[That rule. If neither version passes, both
    land switched off with their numbers and the call is yours.]*
13. **The honest opening in Speed mode** (built last wave, off). *[Measured again once the fix is in. It is switched on
    only if a made-up boss is no longer written about as real in at least 5 of 6 Speed answers and ordinary Speed
    answers keep their facts. Either way you confirm or revert with the numbers.]*
14. **The crowding fix, third try** (older questions losing their note as games gain notes). The cause is known now:
    every game's "Starting out" note gets lifted past a note the word search really found. *[One more try with those
    notes left out of the lift. It lands switched on only by the strict rule: no test question loses its right note,
    an exact word match still comes first, "No close match" shows on no new question. If it only wins on balance, it
    lands switched off and the trade comes to you with the table.]*
15. **Two notes share the name "Radscorpions"** (Fallout 4, Fallout: New Vegas). Every search stays inside one game, so
    they never meet; a rename would break five test rows. *[Closed as accepted.]*
16. **The visual maps entry** (the marked screenshot). Last wave's call said it closes either way once the marks test
    has run; the test ran and missed its bar (2.95 of 10 against 7). *[Moved to the parked list with its numbers and
    the bar that reopens it.]*
17. **The screenshot measurement entry.** Its own finish line from plan 103 is met (52 pictures, every picture model
    measured, the two best timed on the Deck, the picture's own guess measured twice). *[Closed as measured. The
    picture's guess stays switched off; its one owed Deck row stays on the list.]*
18. **Phase 5 (notes for every game) closes** when the Half-Life 2 and Black Mesa notes and their test questions are
    in and the Deck row passes. Hades stays without notes (your call of 10 November), so the count ends at 37 of 38.
    *[That finish line.]*
19. **The versus entry** after this wave has only Counter-Strike 2 left, which stays out. *[It stays PARTIAL with that
    one line, until you say close it.]*
20. **Reads: two samples of ten.** One across the new notes (Half-Life 2, Black Mesa, versus) and one from the older
    notes this wave rewrites. A separate checker reads every sentence of the final text against its page and the
    licence reviewer reads every file first. *[On the checks page; the library is published only after your read.]*
21. **The low-memory limit** is set from the Deck's own readings (block D0 reads free memory idle, with the AI loaded,
    with a light game and with a heavy game; no question is asked over a heavy game). The warning's words and the
    "Ask anyway" button go on the checks page for your eye. *[The session picks the limit from the readings and the
    second opinion reads it.]*
22. **Chips.** *[After an answer, the two chips you see are the two notes closest to what you asked; each spot's next
    two chips also come from the closest notes (about half a minute in all); then the usual rotation. A recording goes
    on the checks page.]*
23. **Checking the first-start fix needs a first start.** *[The rig stages one without wiping anything: it moves the
    settings file and the Ollama program aside, checks, and puts both back in the same block, verified. "Clear all
    data" is never used. If you would rather do this check by hand, say so and it goes on the checks page.]*
24. **Push and publish.** *[Nothing pushed, nothing published. At the end: "push" from you, and one library publish
    after your two samples. That publish also removes the Left 4 Dead 2 note "Fallen Survivor" from the public
    library.]*
25. **Standing rules while you are away** (plan 103's): a fix that fails on the Deck twice moves up one model tier
    without asking; a new one- or two-star bug with a known cause gets one helper round of about an hour; anything
    blocked gets the safest choice at once and is raised in the chat and in § 12; never push, publish, merge to main,
    switch branches in the shared folder, type a PIN or password, reload the plugin with a game running. *[Kept.]*
26. **Budget lines.** No new helper past 75 percent of the five-hour window or 90 percent of the week (D128), and the
    counters are read before every batch of helpers. Read when planning ended (2026-11-14, about 15:30 EST): 68
    percent of the five-hour window (it resets at 15:40 EST), 15 percent of the week (resets Wednesday 18 November,
    08:00 EST), and Fable's own weekly counter at 20 percent. They were 3, 6 and 8 when planning began; the plan 105
    planning chat drew on the same counters in those two hours. *[Kept. With Opus running the session, only the
    second opinion draws on Fable's counter.]*
27. **Gaps in the Deck tools project** found on the way. *[Written into the findings log, and drafted as issues in a
    workshop file for you to post. Nothing is posted from the session.]*
28. **If plan 105 starts while this runs.** *[The sharing rules in § 9: one Deck queue, one landing at a time, one
    writer per roadmap file, and the usage counters read before every batch by both.]*
29. **A deploy at minute zero**, so the Deck runs the back-end crash fix of 11 November before anything is checked.
    *[Yes, unless the Deck already has it. Nothing is running on the Deck when it happens.]*
30. **The mod lookup's wording.** *[Every line it adds starts "LOOT's list of <date> says"; it never says a mod is
    safe, and never says two mods work together. The licence reviewer reads it before it lands.]*
31. **The Session tab's "What the AI remembers" card.** It is 669 px tall on a pane that shows about 300. *[A fixed
    height that fits; its text scrolls inside with Down and Up, with a "More below" line, the way the two-button boxes
    have worked since last wave. Plan 105's draft suggested another look for the same card: about ten lines and a
    "Show all" button. Say so if you prefer that one. A picture goes on the checks page either way.]*

### D142 — LOCKED 2026-11-16 (raised 2026-11-14) — Plan 105, the main roadmap wave (bugs, Verify and features): the thirty-one calls

Asked by the planning chat for [plan 105](../../../bonsAI-workshop/planning/105-main-roadmap-wave-bugs-verify-and-features.md) (its section 2). Calls 1 to 14 were answered in the chat on 2026-11-14 (call 14 changed on 2026-11-15 and was settled on 2026-11-16, after the drawings); calls 29 to 31 were added by the maintainer on 2026-11-16, after the picks. The maintainer then said "Implement plan 105" in the chat on 2026-11-16 at about 23:45 EST. That is "go": every default in calls 15 to 28 is taken, and the eight small questions in the plan's section 12 take their defaults, except question 7 (the checklist: a plain list or boxes you can untick), which the maintainer's pick answered: boxes you can untick, round 4's B. Calls 29 to 31 are as written below. **Usage at go (read by the session 2026-11-16, 23:51 EST):** 12 percent of the five-hour window, 52 percent of the week (it resets Wednesday 18 November at 08:00 EST), and 41 percent on Fable's own weekly counter. Number 142 because D141 was plan 104's and D140 the one before it; D138 stays reserved by plan 101's asset file. The plan's section 2, word for word:

**Answered in the chat on 2026-11-14 (they become decision D142; D141 is plan 104's):**

1. **Scope: the main roadmap.** Every one- and two-star bug, the Verify list, the one- and two-star features, and
   some three-star items (calls 2 and 4). Bugs found on the way are filed, reported, and given one honest try.
2. **Harder fixes: the tab-sections D-pad bug is in. The memory check before the AI loads is plan 104's** (its
   low-memory warning lane), and your answer on what it does was passed on: "Should warn with ask anyway" (a plain
   warning that there is not enough free memory with the game open, and a button that loads the AI regardless).
3. **The two knowledge-base items are plan 104's** ("Those last two should be handled by the other session"): the
   borrowed advice after the honest "no notes" opening, and a game the library does not hold at all. Both are in its
   plan already. **No overlap is left** (you asked me to check every item): plan 104 has the whole knowledge-base
   roadmap and the six main-roadmap entries named at the top of this file; nothing in § 5 below touches them. Whatever
   plan 104 leaves open of those six comes to this plan as a lane, with its evidence (call 22).
4. **Bigger features, all four:** sections that open by themselves (a Developer switch); first-time setup with fewer
   steps; the AI models list made bigger with simpler filters; the Ollama tab's look with Cancel folded into its
   buttons. Each is drawn first and built from your pick.
5. **Headline first: build it, as plain text** (after the mock-up). It lands switched on only if the answer test shows
   more answers opening with their point and no loss of facts; otherwise switched off with the numbers.
6. **Decode becomes the default animation** for answers and chips, and the animation settings leave the Developer
   tab. Today's Decode values are the stock values; a short clip goes on the checks page for your eye. **Only the
   thumbs row** ("Was this helpful?" and its two buttons) animates in under an answer.
7. **Not picked, so they stay as they are on the list:** the reasoning line in a character's voice; retiring the three
   voice ideas (Voice follow-ups, Spoilers by voice, Headset mode).
8. **The README clips: the session refilms them at the end**, once the bug and Verify checks are through, with the
   recorder's full-quality setting and the AI on the PC. You judge the clips on the checks page before they replace
   today's.
9. **Order: plan 104 first, then this plan.**
10. **Both test machines, the whole session**, with your condition: "give me ample warning to stay off this PC while
    you're driving it. Provide ETAs before you start the lanes." So: a timetable at go, and every stand-in window is
    announced in the chat and to your phone at least 30 minutes ahead (§ 6).
11. **Pacing: all-out bursts.** Up to fifteen helpers at once (call 29; it was twenty), none held back. When a five-hour window fills, everything
    waits for the reset, the Deck checks included, and picks up by itself. It stops for good at 90 percent of the week.
12. **The drawings: made now, in the planning chat** (board 5), so your picks are in hand before go.
13. **Intent packs: leave the list quiet and close the entry.** Its unused import and export manager is deleted (your
    October call).
14. **The "cut" suggestion chip: soften it, drawn first.** Keep the sliding, make the cut ends fade clearly, stop the
    row a little short of the screen's edges. On board 5. **Changed 2026-11-15, after the drawings: "Two lines only
    when selected"** (one line that slides as today; two lines only while the ring is on the chip). **Settled
    2026-11-16, at your second look: the selected chip takes the row, on one line** (no second line; your note:
    "Saves the most vertical space, which is still precious"). The picks for all five tabs are in § 12.

**Open, each with its default in brackets ("go" takes every default):**

15. **Models and efforts** as in § 4. The bookkeeper is Sonnet medium, not Haiku: Haiku was tried on bookkeeping in
    plan 83 and fell short, and you want the roadmap right. *[As listed.]*
16. **Decode as the default removes two chip styles for good.** The repo does not allow code nothing uses, so with the
    setting gone the "fade" and "carousel" styles are deleted; "static" stays as the reduced-motion look. This also
    closes the entry about the four chip styles sharing no code. *[Delete the two. One commit to take back.]*
17. **A very small Text size.** *[A fourth choice, "Tiny", at 80 percent: an answer's letters go from 10.8 px to 9.6 px.
    A picture goes on the checks page.]*
18. **Terse answers.** *[About 40 words; the longer Terse reply you get after asking to dig deeper keeps its "up to
    about ten lines".]*
19. **Left reaches the Quick Access Menu.** *[Measured first on the Deck: which edges already let Left out. Then one
    rule: when Left has nowhere to go inside bonsAI, the third Left in a row hands the press to Steam. The tab bar keeps
    wrapping.]*
20. **The starter set also builds the voice engine.** That build needs a container tool on the Deck and pulls from
    GitHub's container site. *[It runs even with the microphone permission off, since it only builds a program; the
    download box names the extra site before anything starts; if the build fails the starter set still finishes and
    says the microphone step failed.]*
21. **The ten notes you left on the checks page in October that nobody has answered** (plan 103's report lists them;
    plan 104 passes them to this plan): two "I don't understand" notes, three requests (a change to the delete-chat
    menu, a broken internet sub-menu, mock-ups for smaller option boxes), the jerky scrolling, the focus ring on the
    "How to use bonsAI" chip, the decode-and-scroll idea, the thicker icons you saw on the stand-in but not on the
    Deck, and "You can close it, but if needed we will reopen it". *[The session reads them first. Each gets an answer
    on the page. A small request becomes a helper round this session; a bigger one becomes a roadmap entry, drawn
    first if it changes a look; the two unclear items are rewritten in plain words.]*
22. **Plan 104's leftovers.** *[Whatever plan 104 leaves open from its six main-roadmap entries comes here as a lane,
    with plan 104's evidence in the brief.]*
23. **The second screen.** *[The look checks run on the Deck's own screen. The docked run happens only if you dock the
    Deck when the session asks; otherwise that half stays owed.]*
24. **Two documents that do not match the code.** *[The sentence is fixed, not the code: 21 screen files call Steam's
    focus transfer directly, not six. The Decky-button question gets one decisive Deck reading (§ 6, block D0), and the
    wrong document is corrected.]*
25. **Hand checks.** Seven Verify entries need your hands (§ 3). *[They go on the checks page in a "plan 105" round
    with their pictures; nothing else waits for them.]*
26. **Push and publish.** *[Nothing pushed, nothing published. At the end: "push" from you.]*
27. **Standing rules while you are away** (plan 103's call 18). *[Kept: a fix that fails on the Deck twice moves up one
    model tier without asking; a new one- or two-star bug with a known cause gets one helper round of about an hour;
    anything blocked gets the safest choice at once and is raised in the chat and in § 12; never push, publish, merge
    to main, switch branches in the shared folder, type a PIN or password, or reload the plugin with a game running.]*
28. **The second opinion.** *Answered 2026-11-16, see call 30.* (It was: up to ten consults of Fable at max.)

**Added by you on 2026-11-16, after the picks:**

29. **At most fifteen helpers at once** for this plan (it was twenty). The two drivers and a second-opinion consult
    count toward the fifteen.
30. **Fable at medium is the second opinion, on trial.** It is asked much more often than Fable at max was going to
    be. **Fable at max is asked only for what the medium consult could not solve.** Every consult of either kind is
    logged, and the report says whether the trial should become the rule (§ 7).
31. **One pass by the security reviewer and the open-source reviewer over the whole session, with a report you
    review.** Nothing in that report is fixed, waved away or filed before you have read it (§ 5r).

### D143 — LOCKED 2026-11-17 (raised 2026-11-17) — Plan 106, plan 105's wrap-up: the eight calls

Asked by the chat that ran plan 105, for [plan 106](../../../bonsAI-workshop/planning/106-plan-105-wrap-up.md) (its section 2). Calls 1 to 4 were answered in the chat on 2026-11-17. Calls 5 to 8 took the default shown in square brackets when the maintainer said "run plan 106" on the evening of 2026-11-17, before the week reset. **Usage at go:** 81 percent of the week (it resets Wednesday 18 November at 08:00 EST) and 5 percent of the five-hour window. The maintainer chose to start before the reset, knowing the week would likely pass 90 percent. Number 143 because D142 was plan 105's and D141 plan 104's. The plan's section 2, word for word:

**Answered in the chat on 2026-11-17 (they become decision D143; D142 is plan 105's):**

1. **Review items 4, 9, 12 and 13 are shelved for now:** the licence file's two missing paragraphs (the characters'
   owners and what is downloaded later), search packs imported in version 0.4 that can no longer be removed, the
   changelog line for the old animation settings, and the characters document not covering the small emblems. The
   bookkeeper writes each into the shelved list, marked as the maintainer's call.
2. **Headline first is on, as the house style, with no setting.** Done the same afternoon (commit `2c8145fd9`); it
   reaches the Deck with this plan's first build. **Later the same day: "your notes" win over it** (lane H1). A player
   who writes an every-game note asking for a different opening (say, "give me the full answer, no summary line
   first") gets that, not the house style. The bigger idea, ready-made "style notes" listed with your own notes on the
   Search tab, waits until more house-style rules pile up.
3. **Yes to a real Ollama update on the Deck,** to test the download card's Cancel (it updates the Deck's Ollama to the
   newest version; today it is 0.40.16).
4. **Steam on the PC:** the maintainer restarts it (or updates Decky to 3.3.1), which unblocks the stand-in blocks.

**Still open, each with the default "go" takes:**
5. **Asking with ten chats saved, Cancel or B:** keep the question in the box, unsent *[as built; the pictures page shows
   both boxes]*. The other choice is "send it into the newest chat anyway" (the old way).
6. **The five settings backups in the Deck's home folder** (`p105-settings-backup*.json`): delete them *[yes, at the
   end of block W1, after the settings compare]*. They are copies of the settings file, which holds the Steam Web API
   key. The live settings file already holds the same key, so this is tidiness, not a leak: five fewer copies of a key
   sitting in plain files.
7. **The knowledge library download on the Deck** (needed to see the new card on it): turn Internet downloads on for
   that one test and back off after *[no: the card on the library is checked by tests and on the stand-in only]*.
8. **The ten October notes on the checks page:** paste them in the chat to have each answered *[not part of this plan
   unless pasted]*.

**Addendum, answered in the chat on 2026-11-17 (late, while plan 106 ran; no new decision number, because this widens call 2's house style and is plan 106's own lane H2):** after the Deck's block W1 showed that an ending question's headline can name the final boss and an outcome, the maintainer said: "Yes allow the ending question, but make sure the whole response is spoilered". So Headline first stays on for ending questions too, and the whole answer to an ending question sits inside one spoiler cover, the opening sentence included. Built in lane H2 (`2eef601e2`); Deck row P106-ENDING-COVER-01 (passed in part, block W1 part d).

### D144 — LOCKED 2026-11-19 (raised 2026-11-19) — Plan 107, the third sweep of bugs and owed checks: the maintainer's answers and picks

Asked by the planning chat (Fable 5.2) for [plan 107](../../../bonsAI-workshop/planning/107-bugs-and-verify-toward-zero-third-sweep.md) (its sections 3 and 4). The eight answers were given in the chat on 2026-11-19. The picks were read from mock-up board 6 on the evening of 2026-11-19, in three rounds; each call the maintainer sent back with a note was drawn again until it was picked. Number 144 because D143 was plan 106's; D145 belongs to plan 108. The plan's text, word for word:

**Section 3, your answers (2026-11-19, in the chat):**

1. **The Deck, by itself, while you are away: yes to all four.** The knowledge library (update, cancel part way,
   remove, then install the newest published one, 2026.11.10: the Deck ends on the newer library); one real Ollama
   update; removing and rebuilding the voice engine; small test downloads of an AI model, deleted after.
2. **A full wipe of bonsAI's data on the Deck: "Yes, near the end."** Everything is backed up first and put back
   after. About 7 GB is downloaded again. This closes the first-time-setup checks by the rig.
3. **"Ask anyway" beside God of War: "Yes, as the very last check."** It may freeze the Deck; everything else is
   finished and put back first.
4. **Checks no real screen can produce: "List them for my yes or no."** The session tries every harder route
   first. Nothing closes without your word.
5. **This PC as a stand-in: "Only reaction checks"** may close on it (a label changing at the press), marked
   "stand-in". Layout and D-pad checks need the Deck.
6. **Which screen: the Deck's own.** You unplug the outside screen's cable before you leave and keep the charger
   in. The outside-screen half of the look check stays owed.
7. **Before you go:** you bring Big Picture to the front on this PC. On renaming a chat with your own controller
   you wrote: "yes i was able to rename a chat successfully". *The session reads this as a pass of the hand check
   (Rename chat, A on the name, Steam's keyboard shows with an outside controller). It is filed as passed by your
   hand only once you confirm that it was with the outside controller and the keyboard came up.* Playing Doom 64:
   Retribution once was not ticked; it stays on your list.
8. **Side jobs:** move the "accepted" bugs to their own list: yes. Refilm the README clips: yes, at the end if time
   is left. A fifth try at the two hard search bugs: yes, in your words "Use fable max worker for the two hard
   search bugs". **Push as we go: not ticked.** Only this plan is pushed; every later commit waits for your word.

**Section 4, your picks (2026-11-19).** Drawn on mock-up board 6. The maintainer's notes are in quotes, as the plan has them. The session builds only what is picked.

| Tab | The call | Your pick | What it starts |
|---|---|---|---|
| 1 | Where the "summed itself up before this answer" row sits | **A:** above the answer it speaks of | lane T1. The D-pad meets the row on the way down to the answer |
| 2 | The cut-off "Keep the Deck awake…" line on the download card | **A1:** "Keep the Deck awake and online until done." | lane C1, words only |
| 3 | Reinstall on a voice engine that is already there | **B:** Reinstall really removes it and downloads it again (about 650 MB, plus the build's own tools, then a rebuild of some minutes) | lane R1, after the voice safety lanes |
| 3 | The library's line after a reload | **One line for both:** "✓ Library ready." | lane D2, already in wave 1 |
| 4 | Community copies of models (a name with a slash) | **B:** used from the middle level up ("Also try open-weight models"). "Open source only" still passes them over, and says so. The name box takes such names | lane M1, with a licence read and a security read |
| 6 | Reaching the download bar's Cancel on Main with the D-pad | **B:** Down from any stop of the question strip lands on Cancel; Up goes back | lane M3, after its Deck measurement |
| 7 | Update on the Ollama tab starts at one press | **A:** ask first ("Update Ollama?", with the size) | the first half of lane X1. It brings back the box that was taken away on 10 October |
| 8 | Ten chats, then Cancel | **1A:** the question stays in the box | nothing to build: it is built. Filed as your word |
| 8 | The Pyro character's suggestion line | **2A:** on the chip only | lane S1 |
| 8 | "Ask anyway" reads "Asking…" from the press | **Liked**, with the note "Make the button look more like the other buttons in steam os and bonsai, this looks cheap" | lane A1 builds "Asking…" (wave 1). The look is a new call, in the next table |
| 9 | Tell the AI when a game has no notes | **Leave it:** only the player sees the line | nothing to build. The call is closed |
| 7 | What X does while a long job runs (picked later the same evening) | **C:** X stops nothing; only A on Cancel stops. Your note: "I don't want x to stop anything" | the second half of lane X1: X no longer stops a job on any tab, and the small X beside Cancel goes. It lands after lane M3, so Cancel on the main screen can be reached before X stops working |
| 5 | Where "AI models" lives on the Ollama tab (your note, later the same evening) | **"None of these, put it under Where AI runs and let's think of a slightly more fitting name for that section"** | lane M2: the AI models line goes; the first section holds one AI models button, with the AI on the Deck or on a PC. The session's reading: it takes the place of Browse models, because both open the same box. The name is the next row |
| 5 | The name of that section (third round, the same night) | **"AI & models"** | lane M2 builds the move with this name. Messages elsewhere that point to "Where AI runs" are reworded with it |
| 8 | The look of the "Ask anyway" button (third round) | **Look E:** inside the warning's own bubble. Your note: "This is the best, inside the chat bubble, but make the button a little more translucent so it fits in better" | lane L1. Drawn again with a lighter fill, so the bubble's colour shows through. The report shows it on the Deck for your eye |
| 9 | The box that asks before the first downloads (third round) | **Short:** 80 words in place of 238, with nothing to scroll | lane N1, with a security read, because every download box gets the same shorter site lines |

**The one call skipped, as the page offered:**

One call you skipped, as the page offered: the unused switch inside the code (tab 9, the honest answer's Speed
option). It stays, switched off. No screen shows it.

**Three items not drawn, with the default each takes:**

**Not drawn, because nothing on screen changes:**
- **Old backups in the Deck's home folder:** the 208 MB one from plan 100 and six smaller ones from August and
  September. Delete or keep? *[kept until you say]*
- **The Deck's Ollama** is 0.40.16 since the accident of 15 November. The real update in block C moves it to the
  newest version. *[taken as fine: you allowed the update]*
- **The reads only you can do** (ten whole replies; plan 100's wording; two samples of ten notes) are not part of
  this plan.

**Filing note.** Answer 7's rename check is not filed as passed: the plan's sentence stands, that it is filed as passed by the maintainer's hand only once they confirm that it was with the outside controller and the keyboard came up.

### D145 — PARTLY LOCKED 2026-11-23 (raised 2026-11-19) — Plan 108's calls, added letter by letter as each plan runs. Held so far: plan 108b (keep-alive and smart unload), b1 to b7, plan 108e (finish the controller test rig), e1 to e8, plan 108a (smoother D-pad scrolling), a1 to a4, plan 108f (SteamOS Share path), f1 to f4, and plan 108c (spoiler-chance rating for the chat's summary), c1 to c8 (c3 on 2026-11-30, the rest on 2026-12-01)

This is the one decision number for all seven plans of plan 108 ([the front page](../planning/108-seven-feature-plans.md), section 3): calls a1 to a4, b1 to b7, and so on to g9. The other letters are added here as each plan runs. Plan 108b ran its go on 2026-11-23. Its calls, word for word from [plan 108b](../planning/108b-keep-alive-and-smart-unload.md) section 4, each with your answer under it. "Warn, with Ask anyway" (D141 calls 9 and 21) stands as it is. b2 would change the one-minute rule (D128 call 8) if (b) or (c) is picked; (a) keeps that call as locked.

**Section 4, plan 108b's calls:**

**b1. When a game starts and the Deck's own AI is still in memory, let it go?**
(a) Yes, always, with no new setting. (b) Yes, with a new switch on the Ollama tab. (c) No, leave it.
**Recommended: (a).** A game needs the memory more than you need a warm AI at that moment, and the one-minute rule
would let it go soon after your next answer anyway. A switch costs about 18 files and a drawing, for something few
people would turn off. If an answer is being written when the game starts, it finishes first. *Unanswered: nothing
is built for this.*

**Your answer (2026-11-23, in the chat):** **(a), yes, always, with no new setting.** You said "yes to the four" (b1, b3, b4 and b7). Nothing is added to the Ollama tab for it.

**b2. How long the AI stays after an answer while a game runs.** Today: one minute, for every game.
(a) Keep one minute. (b) By room: the slider's own time when the game leaves plenty of memory, one minute when it
does not. (c) Let go the moment the panel closes.
**Recommended: decide after step 0.** (b) only if the test meets both lines in § 5; otherwise (a). (c) would make
nearly every second question a cold start. *Unanswered: (a), nothing changes.*

**Your answer (settled 2026-11-23 by the test's own line, no go):** **(a), keep the one-minute rule.** The test's line for holding the AI longer beside a game was at least 3,000 MB of free memory. The idle AI beside the light game took free memory down to 1,476 MB, so the answer is no-go. The one-minute rule (D128 call 8) stands as locked, and the two steps that would have changed it (B1 and B2) were not built. Evidence `workshop:test-evidence/plan108b-P108B-S0-IDLE-HOLD.json`.

**b3. After "Ask anyway", let the AI go when the answer ends?** (a) Yes. (b) No, keep the minute.
**Recommended: (a).** You were just told memory is short. Holding the AI for another minute is the risky part.
*Unanswered: (b).*

**Your answer (2026-11-23, in the chat):** **(a), yes.** After "Ask anyway" the AI is let go when the answer ends. ("Yes to the four.")

**b4. Which models are let go when a game starts?** (a) Everything loaded in the Deck's own Ollama. (b) Only the
models bonsAI itself has used since it started.
**Recommended: (a).** bonsAI set that Ollama up, and the point is the game's memory. (b) matters only if you run
another program against the Deck's Ollama; if you do, say so and it is (b). Nothing on a PC, in either case.
*Unanswered: (a).*

**Your answer (2026-11-23, in the chat):** **(a), everything loaded in the Deck's own Ollama.** Nothing on a PC. ("Yes to the four.")

**b5. What the Ollama tab says about all this. Needs a drawing first** (mock-up board 7, tab "108b"). Drawn: today's
line; a plain line that names the game rule; the slider's own value showing the rule while a game runs.

**Your pick (2026-11-23, mock-up board 7, tab "108b", <https://claude.ai/artifact/XQKZYJTyu7ZtWjmZND56qz>):** like card B: the plainer help line, together with a "Free the AI's memory now" button. So b5 is the line shown on cards A and B, in the round-1 drawing.

**b6. A "free the AI's memory now" button. Needs a drawing first** (same tab). **My lean: not now.** With b1 built
the Deck does it by itself at the moment it matters, and the slider's first stop already means "never hold". A new
button on that tab is real D-pad work.

**Your pick (2026-11-23, the same board):** **yes, a button**, "Free the AI's memory now" (card B). Your note on card B, word for word: "Show me some different styles of buttons. Include some outside-the-box types as well". So the button is wanted, and its style is drawn again in round 2 of the tab. This reverses the lean of "not now" above. The button is real D-pad work: row P108B-TAB-LINE-01 covers a D-pad row for it, there and back.

**Your pick in round 2 (2026-11-23, board 7):** you liked 2B and 2C, then chose **2C, the memory bar**, in your words "2C, the bar". Built and checked on the Deck the same day: a thin bar under the slider shows how much memory the AI holds, and pressing A on it frees that memory.

**b7. One risky reading in step 0: starting God of War on top of a loaded AI.** (a) Skip it; the sum is enough.
11.9 GB free, less 5.9 for the AI, leaves 6.0; God of War took 7.1 and still swapped. (b) Run it last, with the AI
unloaded the moment free memory falls under 1,500 MB.
**Recommended: (a).** A frozen Deck needs your hands to restart. *Unanswered: (a).*

**Your answer (2026-11-23, in the chat):** **(a), skip God of War.** The sum is enough. ("Yes to the four.")

**Plan 108b's calls are all answered.** b2 was settled by the test on 2026-11-23 (above).

### Plan 108e's calls (added 2026-11-23, at the go of [plan 108e](../planning/108e-finish-the-controller-test-rig.md))

Plan 108e (finish the controller test rig) ran its go on 2026-11-23, while round 1's last lane was still building. Its calls, word for word from [plan 108e](../planning/108e-finish-the-controller-test-rig.md) section 4, each with your answer under it. You said "everything else go with your leans", so every call not marked otherwise is the plan's recommendation.

**e1. Handheld runs over Bluetooth.** (a) Take them off the entry and note them as parked. (b) Build them anyway. **Recommended: (a).** The reason is gone and no row waits on it. *If unanswered:* nothing is built.

**Your answer (2026-11-23, in the chat):** **(a), take Bluetooth runs off the entry and note them as parked.** They go to the parked list.

**e2. The live view: who would watch it?** (a) Nobody: build "film a check while the rig presses" only. (b) You would watch runs from the PC: add a live picture, if the cost test passes. **Recommended: (a).** A film on the checks page already serves you. *If unanswered:* (a).

**Your answer (2026-11-23, in the chat):** **(a), nobody: build "film a check while the rig presses" only.** No live view is built.

**e3. Waking a sleeping Deck.** (a) Add it as a piece of this entry, cheapest way first. (b) Leave it: you press the power button. **Recommended: (a).** It cost most of a day on 2026-11-14 and 11-15. *If unanswered:* the test to find out runs, nothing is built.

**Your answer (2026-11-23, in the chat):** **(a), add the wake as a piece of this entry, cheapest way first.**

**e4. How the night run starts.** (a) By hand, one command, or as the last act of an evening session. (b) By the PC's own scheduler at a set hour. **Recommended: (a) now, (b) after ten good nights** and only once e3 has a wake that works, because a scheduled start needs both machines awake. *If unanswered:* (a).

**Your answer (2026-11-23, in the chat):** **(a), by hand now.** The PC's own scheduler comes only after ten good nights and a wake that works.

**e5. What the night run may do on your Deck without asking.** (a) Install the newest build; open bonsAI; press the D-pad on every tab; press A and B only inside walks named as safe in its list; save the settings and put them back; place its own test chat and remove it; take pictures. Never: start or close a game, reload under a running game, touch a chat it did not place, clear data, install or remove a model, download anything, type a PIN, re-arm the safety stop. It refuses to start while a game runs, while the stop is set, or while another session holds the Deck. (b) The same, with no A or B at all. **Recommended: (a).** *If unanswered:* (b).

**Your answer (2026-11-23, in the chat), in your own words:** "it can start or close a game, touch chats, clear data (if needed for testing purposes), install or remove a model, downloads first-time bonsAI setups is OK." So this is wider than (a): the night run may also start or close a game, touch chats, clear data when a test needs it, install or remove a model, and download what a first-time bonsAI setup needs. It still never types a PIN or re-arms the safety stop, and it still refuses to start while your own game is running, while the safety stop is set, or while another session holds the Deck. The build's own guardrails, told to you in the chat: every heavy step has a backup first and a checked put-back after; each heavy step runs once with someone awake before it runs unattended; games are closed and the AI unloaded before any install or reload; the report's first line says if a put-back failed.

**e6. Who builds the parts that belong to the rig tools' project.** (a) A session in that project, from briefs this plan hands over, landing by that project's own rules, as its plans 11 and 12 did. (b) bonsAI helpers on a branch there, as plans 89, 93 and 97 did for small fixes. **Recommended: (a)** for new tools, (b) for one-line fixes. *If unanswered:* only bonsAI's own half is built.

**Your answer (2026-11-23, in the chat):** **(a), a session in the tools project for new tools; bonsAI helpers for one-line fixes.**

**e7. Post the drafted asks to the tools project's issue list.** Ten are [drafted](../../../bonsAI-workshop/planning/assets/104-deck-tools-issues-draft.md) and 26 log rows read "needs filing". (a) Post the ones this plan builds on (the wake, the walk's starting point, a recording that can be started and stopped). (b) Post all of them. (c) Post none. **Recommended: (a).** Posting is public, so it needs your word. *If unanswered:* (c).

**Your answer (2026-11-23, in the chat):** **(a), post the three:** the wake, a walk's starting point, and a recording that can be started and stopped. The texts are shown to you before anything is posted.

**e8. The ring from a picture.** (a) Build it if its test passes. (b) Shelve it whatever the test says. **Recommended: (a).** *If unanswered:* the test runs, nothing is built. ## 5. The build, in order **Step 0: three tests to find out.** One Deck block, lines set now, before anything is measured. | Test | How | The line | |---|---|---| | **What a recording costs** (P108E-REC-COST) | A game running with Steam's frame counter on. Read the game's frames a second three times before, during and after a 60-second recording; read the panel's own rate while an answer arrives during a recording. | **Pass:** the game keeps at least 90 percent of its frames, and the panel stays at 30 a second or better (your 2026-09-27 target). Then any check may be filmed, and a live view may be built if e2 says so. **Fail:** films are for looks only, never for a row that measures speed, and no live view. | | **The ring from a picture** (P108E-RING-READ) | Walk two tabs; at each stop save a picture and the page's own reading of the ring's box. A small script looks for the ring in each picture. | **Pass:** it finds the ring at 95 percent or more of at least 40 stops, calls "no ring" on 95 percent or more of the same boxes pictured while the ring was elsewhere, and two runs agree on 95 percent or more. **Fail:** the piece is shelved. | | **Ways to wake the Deck** (P108E-WAKE-ROUTES) | With a wake timer always set first as the way back: try a wake over the dock's network socket, then note the rest. You are near the Deck the first time. | **A way counts** when it wakes the Deck 3 times of 3 within 60 seconds, with the ring where it was. The first that counts is built. None: you keep the power button, and the report says so. | **Then the lanes.** | Lane | What you get | Stars | Who builds it | Waits on | The check | |---|---|---|---|---|---| | N2 | The night list: which tabs, which walks, what counts as a failure | ★★ | Sonnet high helper | nothing | its tests; P108E-NIGHT-CATCHES | | N1 | The night command starts safely and ends cleanly | ★★★ | Sonnet high helper | N2 | P108E-NIGHT-REFUSES, P108E-NIGHT-PUTBACK | | N3 | Every tab walked, pictured and judged; the morning report | ★★★ | Sonnet high helper | N1 | P108E-NIGHT-RUN, P108E-NIGHT-REPORT | | DN | Two real nights, and one fault planted on purpose | block | Deck driver, Sonnet medium | N3 | the five NIGHT rows; closes OVERNIGHT-RUN-01 | | F1 | One command that films a check while the rig presses | ★★ | Sonnet high helper | nothing | P108E-FILM-WALK, P108E-FILM-STILL | | B1 | The driver's rules and the runbook learn the night run and the film command | ★ | Sonnet medium helper | N3, F1 | read by the session | | R4 | In the tools project: "asleep" said plainly, a wake timer set for a chosen hour, and the wake that passed step 0 | ★★★ | that project's session (e6) | e3, step 0 | P108E-WAKE | | R3 | In the tools project: the ring as a number with a cropped picture | ★★★★ | that project's session | e8, step 0 | P108E-RING-NUMBER | | R2 | In the tools project: a live picture of a run | ★★★ | that project's session | e2 (b), step 0 | P108E-LIVE-VIEW | | S1 | The PC starts the night run by itself | ★ | Sonnet medium helper, then your hands | e4 (b), R4, ten good nights | P108E-NIGHT-SCHEDULED | The night run goes first. It needs nothing new from the tools project and it is the piece the testing program has been waiting on. Step 0 and lane F1 run beside it. The tools-project lanes come after, each only if its call and its test say so. A change to the rig tools loads only in a new chat, so their Deck checks belong to a second session.

**Your answer (2026-11-23, in the chat):** **(a), build it if its test passes.**

**Answered later, the same day (in the chat):** the safety stop being armed is fine (the night run refuses to start while it is set, as planned). Phone notifications are not wanted. You were near the Deck at about 22:35 UTC for the first sleep test of step 0.

**Still open from plan 108e:** nothing; every call is answered. Calls e3 and e8 still depend on step 0's results: the network wake could not run (the dock has no cable), and the ring-from-a-picture test ran later and missed its line (next line).

**Call e8, after its test (2026-11-24, the evening of 23 November Deck time):** the test ran and missed its line: the ring was found at 53 percent of stops against the 95 needed, so, as the maintainer's answer says, the ring reader is set aside and nothing is built. Its script stays in the workshop for a later try; evidence `workshop:test-evidence/plan108e-P108E-RING-READ.json`; parked in [the shelved list](../roadmap-shelved.md).

### Plan 108a's calls (added 2026-11-27, after step 0 and the side-by-side run of [plan 108a](../planning/108a-smoother-dpad-scrolling.md))

Plan 108a's calls, word for word from its section 4, each with your answer under it. a1, a3 and a4 were left unanswered, so the plan's "left unanswered" choice stands.

**a1. Where it goes first.**
(a) The six plain tabs only. (b) The Main tab and the small text boxes in the same go.
**Recommended: (a).** On the plain tabs one place moves the page, so it is one small, safe change you can feel on the Deck before deciding about the rest. Main moves the page from many places and would need its own measurement.
Left unanswered: (a).

**Your answer:** left unanswered, so **(a), the six plain tabs only.**

**a2. How the move should feel. Needs a drawing first.** Not asked in words. A tab on mock-up board 7 lets you walk the same list with the arrow keys under each choice: today's jump; a glide (at three speeds); a short hop, then a glide; a jump with a quick fade; a jump with a quick blur. Mark Like on every one you could live with and say which comes first. The build takes the first one on your list that the Deck measurement allows (§ 5).
Left unanswered: the measurement still runs, and nothing is built.

**Your pick (2026-11-24, board 7, tab 4):** **B, "a short hop, then a glide".** Your note: "tab 4: B".

**The first measurement of B (2026-11-24).** The page's frames had gaps of 52 to 54 ms against a line of 50 ms, but the plain page had gaps over 50 ms as well (55.6 ms with nothing drawn). So the second opinion asked for a side-by-side run of B against the plain page, with a new line written before it ran.

**Your approval of the new line (2026-11-26, "Approve and run").** B passes if: (1) its count of page turns with a frame gap over 50 ms is no higher than the plain page's; (2) its longest gap is no longer than the plain page's; (3) it averages 45 frames a second or more while drawing; (4) no failure of "Steam adds no move in the next 1.5 s" or "same end place as the plain page within 1 point".

**The result (block 0d, 2026-11-26; `workshop:test-evidence/plan108a-P108A-M-PAIRED-try2.json` and `-rows.json`):** (1) 6 page turns against 6; (2) longest gap 53.3 ms against 57.0 ms; (3) 85.0 frames a second over 1,160 drawn frames; (4) end place: 0 failures in 72 page turns. "Steam adds no move": 6 of 72 page turns of B drifted 1 to 3 points, and the same 6 drifted on the plain page with nothing drawn (Developer, Down, the 5th and 8th page turn of each round). That drift is today's page, not B; it is filed as a small bug in the roadmap.

**Your word (2026-11-27):** **"Build b".** You counted the six drifts as today's page and not B, so B is built (lane G).

*Note added 2026-11-27, after Deck block D1 (the quote above stands as it was said):* the drift was about 7 to 8 points on the page's place, not 1 to 3. Developer, Down, the same two page turns: 122.7 settling to 114.7, and 108.0 settling to 100.7, the same end places as the plain page in block 0d (`workshop:test-evidence/plan108a-P108A-GLIDE-01.json`, `workshop:test-evidence/plan108a-P108A-GLIDE-01-rows.json`). Block 0d's reading counted something narrower. It is still today's page and not B: the same presses drifted the same way on the plain page.

**a3. While a game is running.**
(a) The same motion, unless it costs the panel more than 5 frames a second; then it is held while a game runs, the way the tab's page slide is held today. (b) Always held while a game runs. (c) Always on.
**Recommended: (a).** You open the panel mid-game more than anywhere else, so it should move there if it can afford to. Left unanswered: (a).

**Your answer:** left unanswered, so **(a).** With a game running (Deep Rock Galactic: Survivor, on its title screen), B cost about 9.7 frames a second against the plain page (`workshop:test-evidence/plan108a-P108A-M-GAME.json`), more than the 5 allowed. So B is built and **held while a game runs**. The measurement was thin (two plain runs differed by 4 frames a second); it is read again in the Deck check of the build (row P108A-GLIDE-03).

**a4. The Reduce Motion check.** Steam's Reduce Motion switch lives in Steam's own settings. In plan 70 you let the Deck driver switch it on for three checks and off again; in plan 61 it stayed on your own page.
(a) The driver switches it on for one check and back off, reading the switch before and after. (b) It stays on your page. **Recommended: (a).** It is one check and it is put back. Left unanswered: (b).

**Your answer:** left unanswered, so **(b).** The Reduce Motion check stays on your own page: row P108A-REDUCED-01 in [testing-manual.md](../testing-manual.md).

**Still open from plan 108a:** nothing; every call is answered or settled by its default.

### Plan 108f's calls (added 2026-11-29, at the go of [plan 108f](../planning/108f-steamos-share-path.md))

Plan 108f's calls, word for word from its section 4, each with your answer under it. The picks were read on 2026-11-29 from mock-up board 7, tab 6.

**f1. Where the offer sits. Needs a drawing first** (board 7, this plan's tab; every option pressable).

- **Today:** no offer.
- **A. In the paperclip's menu,** as a first line, with a small dot on the paperclip. Three presses. No height. Easy to miss unless you know the dot.
- **B. Its own chip between the suggestion chips and the question box,** where the AI's own suggestion chip sits. Two presses. About 30 points of height, only while it waits. The suggestion chips stay.
- **C. In the suggestion chip's place,** the way the help chip takes it. Two presses. No height. The suggestion chips are hidden while it waits.
- **D. A row under the question box,** where the attached picture's row goes, with Attach and No thanks. Three presses. About 50 points while it waits.
- **A switch on B, C and D: the ring starts on the offer** when the panel opens. One press. Typing a question then takes one press more to reach the box.

**I recommend B.** It is seen without knowing where to look, it is two presses, and it copies the one come-and-go chip in that spot that is already built and passed on the Deck. Its cost is height, and only while an offer waits.
**If left unanswered:** nothing you can see is built. Only the faster picker can land.

**Your pick (2026-11-29, mock-up board 7, tab 6):** **C, "in the suggestion chip's place".** You marked Like on card C only. The drawing shows the offer taking the suggestion chips' place while it waits, the way the help chip does; two presses (Up, A). The switch "the ring starts on the offer when the panel opens" was not turned on as a pick, so it is **not built**: the ring keeps starting where it does today.

**f2. How long a screenshot counts as "just taken".** (a) One minute. (b) Two minutes. (c) Five minutes. The time runs from the screenshot to the moment the panel opens. Once shown, the offer stays until you attach it, send a question, or close the menu. **I recommend (b):** long enough to open the menu at your own pace, short enough that an old picture is not offered. **If left unanswered:** (b).

**Your answer:** left unanswered, so **(b), two minutes.**

**f3. After bonsAI's own "Close menu & take screenshot". Drawn on the same tab.** (a) As today: saved, and you find it yourself. (b) Offered, like any fresh screenshot. (c) Attached by itself when you come back, with its Remove button. **I recommend (c):** that press already asked bonsAI for the picture, and it is the one case where attaching without a second press matches what you did. **If left unanswered:** (b), the careful one.

**Your pick (2026-11-29, the same board):** **(b), offered like any fresh screenshot.** You marked Like on that card. The plan had recommended (c); (c) is not built.

**f4. A notice right after any Steam screenshot** ("Ask bonsAI about this screenshot"). **Drawn for the eye only.** (a) Not built. (b) Built, with a Settings switch that starts off. (c) Built, on. **I recommend (a) for now:** Steam already shows its own notice for every screenshot, so this would be a second one each time; it depends on the Steam signal that step 0 only records; and a Settings switch costs about 18 files. **If left unanswered:** (a).

**Your pick (2026-11-29, the same board):** you liked the notice ("Ask bonsAI about this screenshot" after a Steam screenshot). By the plan's section 8, that makes it a small plan of its own, once step 0 has shown that Steam's "screenshot written" signal arrives (row P108F-S0-NOTIFY). Whether its Settings switch starts off or on is asked then, with a drawing. **Not built in this plan.** It is filed as a Features idea in the roadmap.

**Still open from plan 108f:** nothing; every call is answered or settled by its default. Step 0 (the test on the Deck) was started on 2026-11-29 and stopped before it measured anything, because the Deck was needed; it is still owed.

**Section 4, plan 108c's calls** ([plan 108c](../planning/108c-spoiler-chance-for-the-chat-summary.md), section 4; its log is section 10). Plan 108c's step 0 ran on 2026-11-30. Calls c1, c2 and c4 to c8 were picked on mock-up board 7, tab 8, on 2026-12-01 (their answers are at the end of this section).

**c3. Should the AI be warned about a risky summary?**
(a) No. The rating is for you only. (b) Yes: when the rating is medium or high, one sentence goes with the summary telling the AI not to repeat story details from it unless you ask. (c) Let the number decide: build (b) only if step 0 finds the AI repeating a swept-up spoiler in 2 or more of 18 tries.
**I recommended (c).** The sentence costs well under a second of reading and no extra trip, but it changes what the AI is told, so it should earn its place. *If left unanswered:* (c).

**What happened (2026-11-30):** (c) was the standing answer, so the number decided. The number said build the warning: with a risky summary in the AI's memory, 6 of 18 plain follow-up answers repeated a spoiler outside a cover, all six in the chat where a boss the player never typed had reached the summary (line: 2 or more). The warning was built and failed twice: 7 of 18 with the plan's sentence, then 6 of 18 with a stronger wording naming bosses, characters and places (line: 1 or fewer). The Deck's small AI does not act on the sentence. Evidence `workshop:test-evidence/plan108c-P108C-REPEAT-01.json`, `plan108c-P108C-REPEAT-02.json` and `plan108c-P108C-REPEAT-02-try2.json`.

**Your answer (2026-11-30, in the chat):** "Yes, drop it." **So c3 is settled as (a): the rating is for the player only.** The warning is not landed (its branch, `refactor/p108c-d`, is kept). A different fix, swapping boss names the player never typed out of a chat before it is summed up, is filed in the roadmap as an idea of its own.

**Your picks (2026-12-01, about 00:50 UTC, mock-up board 7, tab 8):**

**c1. What the rating means.** **(a):** the rating says what the AI remembers of this chat may hold a spoiler. Hidden notes do not raise it.

**c2. How the rating looks on the card.** **Look A.** One line at the top of the card's foot: "Spoiler chance: low", "Spoiler chance: medium" or "Spoiler chance: high", coloured by level (the wording was changed on 2026-12-01, see the end of this call). At medium and high the line goes on with " · " and one reason sentence, one of: "An ending was answered in the open." / "It names a boss you did not ask about." / "Some answers were given with spoilers on." / "Some risky answers had nothing covered." There is no tag in the card's head and no cover, and A on the card still does nothing. The wording is the board's default; you did not pick one of the other two wordings. You were told before picking that the foot sits inside the card's scrolling text, so on a long summary the line is seen only after scrolling to the end, and you picked A anyway. Because no cover was picked, the "starts covered" part of lane B's brief is not built and never will be for this plan. **The words changed after the pick (2026-12-01, board 7, tab 8, part 4):** on the Deck the newest answer's own chip ("Spoilers: low") sits in the row right above the summary card, and the board had not drawn the two together. Part 4 showed the pair, and you picked **"Name the summary"**. The line now reads **"Summary's spoiler chance: low"**, **"Summary's spoiler chance: medium"** or **"Summary's spoiler chance: high"**, then at medium and high " · " and the one reason sentence. The reason: next to the answer's own "Spoilers: low" chip, "Spoiler chance: low" could be read as a second rating of the same answer; naming the summary says what is rated. The rest of this call stands.

**c4. (a).** **c5. (a).** **c6. none.** **c7. (a).** **c8. (a).** Yes to every recommendation the plan made ("yes to all six" on the board; c3 was already settled). The plan's section 4 holds the wording of each call.

**Still open from plan 108c:** nothing. Every call is answered. Step C (showing the line on the card) was started on 2026-12-01.

**Your question on the board, filed as an idea:** "If a user gets an answer with a spoiler and they decide they don't want to look at it, is there anyway for them to delete the message or prevent the chat being summed up with that spoiler?" The honest answer today is no. It is in the roadmap as an idea ("Remove one answer from a chat, or keep it out of what the AI remembers").


### D146 — LOCKED 2026-12-01 (raised 2026-12-01) — Plan 109, the fourth sweep of bugs and owed checks: the maintainer's answers and picks

Asked by the planning chat (Fable 5.2) for [plan 109](../../../bonsAI-workshop/planning/109-bugs-and-verify-toward-zero-fourth-sweep.md) (its sections 3 and 4). The answers were given in the chat on 2026-12-01. The picks were read from mock-up board 8 (<https://claude.ai/artifact/E9H9c2YCyDo8959m4f374A>) at 16:54 on 2026-12-01; the bookkeeper read the live board's comment threads again and found no comments, so none are filed. Number 146 because D145 is plan 108's. The plan's text, word for word:

**Section 3, your answers (2026-12-01, in the chat):**

1. **The Deck, by itself, while you are away: yes to all four.** The knowledge library and the voice engine (update,
   cancel, remove, reinstall); small test downloads of AI models and one real Ollama update; **a full wipe of
   bonsAI's data near the end** (backed up first, put back after, about 7 GB downloaded again); **"Ask anyway" beside
   God of War as the very last check** (it may freeze the Deck).
2. **Which screen: the Deck's own, and the outside screen at the end.** You plug the outside screen in when you are
   back, and the session runs one short block on it.
3. **Pushing: only at the end.** Nothing goes to GitHub during the session except this plan, pushed by the planning
   chat today.
4. **The drawn calls: now, before the session.** Board 8 is live (§ 4).
5. **Checks that have never been produced on a real screen: "New setups, then audit-close."** The second opinion
   first looks for a new way to make each case happen on the Deck. What still cannot be made is closed after the
   Fable auditor's own read of its tests, marked "closed on tests only", and listed so you can reopen any.
6. **Close as they are: all four.** The Developer tab's last row (measured twice, not seen). The late size watchers,
   once the other four are measured and none is late. "Choose download location" starting on "Not now" (as
   designed). Quick Access closing when a box opens, moved to the Accepted list **if** the Deck shows Steam does it
   for any plugin's box.
7. **Pyro and the bonsAI repository: remove the sentence.** The nudge stays on the suggestion chip only.
8. **Slowing or blocking the Deck's own network for a test: yes, on the Deck only,** at most two minutes at a time,
   undone automatically, read by the security reviewer first.
9. **Knowledge base: yes to all four.** Add everyday words to about thirteen notes. Close the old wiki-notes entry.
   Put this session's library build on the Deck to check the fixes there, without publishing, and put your published
   one back after. Move two Left 4 Dead 2 test questions to the Accepted list.
10. **The Developer warm-up and the starter AI: leave it as it is.** Closed as designed.
11. **The README clips: yes, near the end.** The new clips go on your checks page and replace the old ones only on
    your yes.
12. **The two repeat offenders (the stopped-answer route and the Developer tab's drift): Opus high, and Fable max
    reads each fix before it lands.**

13. **Six D-pad items are plain bugs and need no pick: "Yes, fix all six."** The bumpers switch tabs from the
    question box, as they do from every other stop; with the AI on a PC, Down stops on every control that Up stops
    on; after Up or Down away from the model-name field, the ring comes back to the field; Up from the chips does
    not skip a stopped answer; the ring never sits on a "Show details" copy that is not drawn; the chats menu
    re-reads the list each time it opens.

**Section 4, every tab is picked (read from the page at 16:54 on 2026-12-01; no comments were left):**

| Tab | Your pick | What it starts |
|---|---|---|
| 1 | **Today:** keep 2 points | No lane. The stale test row is corrected and the gap bug closes |
| 2 | **A:** a soft fade at the right edge | Lane G2 |
| 3, the notes line | **B:** leave the line; all three notes are in Show details | No lane. The entry closes as designed, on your pick |
| 3, the chat count | **A:** an empty chat is never counted | The second half of lane CH1 |
| 4 | **B:** only the notes the answer read, then "Show all notes" | Lane G4 |
| 5 | **A:** the follow-up choice shows only after the cover is opened | Lane G5 (Opus medium: two stops that come and go) |
| 6 | **B:** no cover when the AI says it has no notes | Lane G6 (Opus medium). A real ending question must still be covered whole, also while the answer is still being written |
| 7 | **Today:** the three-minute wait stays as it is | No lane. The open call on the heavy-game entry is answered: the wait is accepted |
| 8, Ollama's size | **Today:** "about 1.5 GB" stays | No lane |
| 8, after OK | **A:** jump to the Main tab, where the setup card is | Lane G8-b (Opus medium: where the ring is after the jump) |
| 8, the setup card | **A:** two lines of their own for the speech and voice steps | Lane G8-c |
| 8, the box before the first downloads | **A:** the trim to about 80 words | Lane G8-d (security read: it is a download box) |

**So wave 3 is:** lanes G2, G4, G5, G6 and G8 (b, c and d), and the second half of CH1. Lanes G1, G3 and G7 are not
needed. The session reads the page again at go and at every check-in of yours, and builds from the page, not from
this table: a pick you change before go is built as changed.

**Not drawn, asked in words in the report if still open:** community copies of models are matched to their family by the start of their name; a cancelled Reinstall of the voice engine leaves no engine until Install is pressed; the download card's small line reads "and 3 more"; the old backups in the Deck's home folder (kept until you say).

### D147 — LOCKED 2026-12-07 (raised 2026-12-05) — Plan 110, three features and a Deck check wave: the maintainer's answers, picks and the seven calls that hold

Asked by the planning chat (Fable 5.2) for [plan 110](../planning/110-four-features-and-a-deck-check-wave.md) (its sections 2, 2a and 12). The answers were given in the chat on 2026-12-05, and the shelving of searching the web on 2026-12-06. The picks were read from mock-up board 9 (<https://claude.ai/artifact/KK6YHhspAMqzey8vgLZzML>) on 2026-12-06 and 07, three times; a pick on a later tab wins over the same call's pick on an earlier one. Number 147 because D146 is plan 109's. The plan's text, word for word:

**Section 2, your answers (2026-12-05, in the chat; the shelving of 2026-12-06):**

1. **Searching the web: shelved on 2026-12-06** ("Yes, shelve it"). Your first answer, on 5 December, was a real web
   search with your own key. Once it was clear that this means an account and a key with a search service, or a
   search server of your own, you parked the feature. **Your lean for the later version:** Ollama's search (a free
   account and a key from ollama.com), and your own search server. Open question for then: whether that server can
   run on the Deck itself (most likely yes, at a cost in memory; not tried). The finished plan is kept:
   [110a](110a-web-permission.md), with its briefs and its two tabs on board 9. Nothing of it runs in this session.
2. **Yes:** the session may download up to three small AI models onto the Deck (the three chosen come to 3.7 GB in all), test them beside
   a game, keep the best one and remove the others.
3. **Auto mode, version one, is as proposed:** Auto is a choice you can pick; it picks Speed, Strategy or Expert from
   the question's words; when memory is short it answers with the small model and says so, with one press to
   download that model if it is missing; one line under Show details says what it picked and why; a mode picked by
   hand always wins. Every other idea is a "later" card on the board that you can pull in.
4. **The screenshot notice is built on a folder watch:** bonsAI watches Steam's screenshot folder for a new picture.
   One Steam + R1 press from you in a game also tells us whether Steam's own signal exists (§ 12).
5. **Every owed check is allowed,** the slow-network script, the AI-on-this-PC checks, the README refilm and the data
   wipe included. The wipe runs last, with a backup and a put-back.
6. **The small open bugs are added, and more if needed:** the stray error entry on the Developer tab, the missing
   "Plugin data cleared" message, and a look at the first Down during an answer.
7. **The usage line was not answered, so your standing rule holds:** no new helper once a five-hour window passes 75
   percent, or the week 90 percent.

**Section 2a, your picks on board 9 (read from the page on 2026-12-06 and 07, three times):**

Tabs 3 to 6 were picked on first; tabs 1 and 2 (searching the web) need none, because that feature is shelved. Four
cards were not clear enough or drew a request, so they were drawn again on **tab 7, "Second look"**, and you picked
there the same evening. A pick on a later tab wins over the same call's pick on an earlier one. One card was still
not settled then, the low-memory warning; it was drawn a third time on **tab 8, "Warning, simpler"**, and you picked
there on 2026-12-07 (both briefs are the last sections of [the drawing briefs](assets/110-mockup-briefs.md)).

| Call | Your pick | What it means for the build |
|---|---|---|
| a1 to a9, searching the web | None; the feature is shelved (§ 2, answer 1) | Nothing is built. Tabs 1 and 2 need no pick |
| b1, where Auto lives | A, as suggested | A fourth line in the mode menu, first in the list |
| b2, the button's colour and words | **B** (tab 7; on tab 3 you liked B and C) | The button is soft violet and always reads "Auto". It never names the last pick |
| b3, how an answer says what Auto picked | **A** (tab 7; the suggestion was B) | Only Show details names the mode. The small mark in the question's row is not built |
| b4, memory short with Auto on | **A**, as suggested (tab 8) | The small model answers, and one quiet line under the answer says so: "Answered with the small model. The game is using most of the memory." Show details names the model |
| b5, the warning offers Auto | **The room bar** (tab 8; the suggestion was the memory bar). Before that, on tab 7: "Not this" on today's warning and on the first redraw, and your note "All of this is too complex. I think we can use the memory bar, but we need to simplify it more. A sentence or two first, visualizations at the bottom of the response. Maybe show an overflow on the bar" | Two sentences ("The AI does not fit beside this game, but Auto's smaller AI does. Asking anyway may freeze the Deck."); then one outlined bar for the room beside the game, with the AI breaking out of its end in red, and one line ("Too big by 1.3 GB: needs 5.9, room for 4.6."); then "Switch to Auto" and "Ask anyway" side by side |
| b6, the small model is missing | A, as suggested | A box offers the download |
| b7, seven ideas for later | Later: 1, 2, 3, 5, 6, 7. Never: 4 (hold the question until the game closes) | Nothing is built now. Your notes: idea 5 should say "a more thorough answer", not "a better answer"; idea 6 is not important to you |
| b11, a short follow-up (new) | **B**, as suggested (tab 7) | A short follow-up ("And its second phase?") stays in the last answer's mode. Lanes AA and AJ each gain a small piece (110b, § 5) |
| c1, the bar's look | **A**, a key of four rows (the suggestion was B) | The bar is 110 points high in the drawing, where today's is 39 |
| c2, the bar with the game switch off | None | A holds: the game is counted in "Everything else" |
| c3, when the AI would not fit | None | Nothing more than today |
| c4, the bar inside the low-memory warning | **Now** (the suggestion was later) | Lane MC builds the room bar you picked on tab 8. That bar needs only two numbers the warning already has, so it no longer waits on the memory bar's own work |
| d1, the notice's words | **B**, "Ask about this screenshot" (the suggestion was A) | The shorter words are built |
| d2, how the switch starts | **Off**, as suggested (tab 7) | Nobody gets the new notice until they switch it on in Settings |
| d3, what a tap does | B, as suggested | The picture is already attached |
| d4, when no notice shows | A, as suggested | One notice for a burst; none while bonsAI is open |

**Nothing waits on the board.** Every lane can be built from the picks above.

**Three states no drawing shows,** each written into the briefs with what is built if you say nothing:

1. **Even the smaller AI would not fit.** The warning then has one button, "Ask anyway", and its first sentence
   stops at "beside this game." The words never promise a button that is not there.
2. **No game is running.** "Beside this game" would not be true, so the words say "in the free memory" where the
   code can tell, and the line under a small-model answer keeps its first sentence only.
3. **Almost nothing is free.** The bar's outline shrinks to a short stub and all of the AI's bar is red.

**Two names for one thing, built as drawn:** the warning says "Auto's smaller AI" and the line under the answer
says "the small model". Say so if you want one name in both places.

**Found while writing the follow-up pick in:** today the notes search remembers what a chat was about only for
Strategy and Expert questions. Under Auto, a follow-up read by itself would have gone to Speed and lost that memory.
Your pick (b11-B) avoids it.

**Section 12, the seven calls no drawing can show. Each has an answer that holds if you say nothing; "holds if nothing is said" is how they are filed here, and nothing was said by 2026-12-07. The full wording is in each feature's plan, section 4:**

disagree. The full wording is in each feature's plan, § 4. (Four more, a10 to a13, were about the web search and
are parked with it.)

| Call | The question | Holds if you say nothing |
|---|---|---|
| b8 | May Auto also choose how hard the AI thinks | No, not in this version |
| b9 | A question with a picture, Auto on | Auto picks the mode, but the small model never answers a picture question |
| b10 | A suggestion chip pressed while Auto is on | Auto stays on (today a chip would quietly switch Auto off) |
| c5 | The memory bar's name and help words | Today's name and words stay. The plan suggests "Memory" and "What is using the Deck's memory. Press A to free the AI's part. The next answer then takes longer to start." Say yes if you want those |
| c6 | What counts as "free" on the bar | The same reading the low-memory warning uses, so the two can never disagree |
| c7 | If the game's share cannot be read honestly | The game is counted in "Everything else"; you are shown the drawing first |
| d5 | The Kids lock while the panel is closed | bonsAI learns of the lock from the moment the plugin loads, for everything, not only for the notice |

**Not asked, and filed so nobody reads it as answered:** the usage line was not answered, so the standing rule holds (no new helper once a five-hour window passes 75 percent, or the week 90 percent). The stars on the screenshot notice (the plan reads three, the roadmap says two) are the maintainer's to set. Searching the web (plan 110a) stays shelved with its finished plan; your lean for the later version is Ollama's search (a free account and a key) or your own search server.

**Section 2b, your answer of 2026-12-10, 21:50: "Drop it for now." Auto's small-model half is dropped.** Plan 110b's own rule (its section 5) said that if no small model passed the Deck test beside a game, the small-model half would stop and you would be asked. None passed. A judge who did not know which model wrote which answer read the twelve answers each: `qwen3:1.7b` gave 3 usable of 12, `qwen2.5:1.5b` gave 2 of 12, and `qwen3.5:0.8b` crashed Steam by running out of graphics memory after its first answer. The line was 9 of 12. The evidence is in the run log, [plan 110 section 14](../planning/110-four-features-and-a-deck-check-wave.md), and in `workshop:test-evidence/plan110b-P110B-S0-MODEL-A.json`, `-MODEL-B.json` and `-MODEL-C.json`.

**What this changes in the answers and picks above:**

1. **Answer 3 (Auto, version one):** Auto picks Speed, Strategy or Expert and nothing else. When memory is short, the plugin shows today's warning. It does not answer with a small model.
2. **Not built:** "Switch to Auto" in the warning (calls b5 and b6's button), the box that offers the small model's download (b6), and the line under a small-model answer (b4). Call b9 (a picture question never goes to the small model) has nothing left to decide.
3. **Held for a redraw:** the room bar inside the warning (call c4, lane MC). Its drawn words promise "Auto's smaller AI", so it is drawn again without Auto before anything is built, and you are asked.
4. **Kept:** a mode picked by hand still always wins (b1 to b3, b10, b11 stand). The three test models are to be removed from the Deck.

**Section 2c, your answer of 2026-12-12: call c7, "Yes, fold it in." The game is counted in "Everything else".** The memory bar's test (plan 110c, step 0) found no honest way to read the game's own share of memory: the left-over number moved by 1,437 to 2,969 MB when a game ran, against a limit of 740 MB, and one full read cost 136.5 ms of processor time against a limit of 30 (`workshop:test-evidence/plan110-P110C-S0-ADD.json`, `-S0-COST.json`). Call c7 asked what the bar says then; the plan's way out (a) was to fold the game into "Everything else", the look of card c2-A on board 9, tab 5. You answered yes to that, and the bar was built that way (three parts: the AI, everything else, free; commits `455224d43`, `e9856dab4`, `23fc19731`).

**What this changes in the answers and picks above:**

1. **Call c7:** answered, way (a). No game part is ever shown, with the switch on or off. The "(the game's part)" name drawn as way (b) is not built.
2. **Call c2:** unchanged and now moot: with the game always folded in, "A game" is never named.
3. **Still open (as of 2c; the first part is answered in 2d):** the room bar inside the low-memory warning (lane MC) waited on your pick on board 9, tab 9, and the hand check P110C-HAND-01 is still owed.


**Section 2d, your answers of 2026-12-12 on board 9, tab 9: calls e1 and e2.** The tab was drawn on 2026-12-11, after the Deck test showed that a tap on a notice can open only Decky's own list of plugins, not bonsAI ([plan 110d](../planning/110d-notice-after-a-steam-screenshot.md), `workshop:test-evidence/plan110d-P110D-S0-TAP.json`).

1. **e1-A, what a tap on the notice does.** A tap opens Decky's own list. You then press A on bonsAI's row, and bonsAI opens with the picture already attached. bonsAI holds the picture until it opens. This replaces the earlier wording that a tap shows bonsAI's Main tab (call d3-B is otherwise unchanged: the picture is attached, with its Remove button).
2. **e2-A, the room bar in the low-memory warning, without Auto.** The warning stays as it is today, with the room bar added under its words (the look you picked on 2026-12-07, `b5-room`). No words about Auto's smaller AI.

**What this changes:** lane NB built the tap as e1-A, and lane MC built the room bar as e2-A; both landed on 2026-12-12 (`48bf6bcc6` and `5edb99052`). The sentence in the notice plan that says "a tap shows bonsAI's Main tab within 2 seconds" no longer applies. The two Deck results are in [testing-plan-110.md](../testing-plan-110.md) (rows P110D-TAP-01 and P110C-WARN-01).

### D148 — LOCKED 2026-12-14 (raised 2026-12-14) — Plan 111, the fifth sweep of bugs and owed checks (both roadmaps): the maintainer's answers, the picks on board 10 and the seventeen calls that hold

Asked by the planning chat (Fable 5.2) for [plan 111](../planning/111-bugs-and-verify-toward-zero-fifth-sweep.md) (its sections 3, 4 and 16). The answers were given in the chat on 2026-12-14. The picks were read from mock-up board 10 (<https://claude.ai/artifact/W9AVcmLQ16CKk7ChmEoNjW>) by the planning chat on 2026-12-14 at 18:40, 19:20, 21:02 and 21:20, and once more from the live page by the session at go (2026-12-14, 22:30), which matched the plan's table exactly. Number 148 because D147 is plan 110's. Written down by the bookkeeper's first sweep (K0) of plan 111. The plan's text, word for word:

**Section 3, your answers (2026-12-14, in the chat):**

1. **When it starts: after plan 110 ends.** Plan 110's chat finishes its last checks and its report first. The bug
   session starts from a settled roadmap and a free Deck.
2. **The refactor session: bugs first, then the refactor.** While bugs are being fixed, the refactor chat (plan 112)
   only plans and reads. It changes code and documents after this session is done.
3. **The Deck, by itself, while you are away: yes to all four.** Downloads (small AI models, the knowledge library,
   the voice engine, one Ollama update). A full wipe of bonsAI's data near the end, backed up first and put back
   after. Memory tests beside a running game, which can crash or freeze Steam; the session may restart Steam if it
   hangs. One small, well-known second Decky plugin for a single test, removed afterwards.
4. **Usage: keep the 75 percent line.** No new helper past 75 percent of the five-hour window or 90 percent of the
   week. The session does not wait for you at a window's end: it wakes itself at each reset and carries on.
5. **Checks never seen on a real screen: "List them, I decide."** Nothing is closed on its tests during the
   session. The report lists each such check with the auditor's read of its tests, and you say yes or no per item.
6. **The design calls: drawn now, before go.** Mock-up board 10 is drawn by the planning chat (§ 4); you pick before
   you leave, and the session builds only what is picked.
7. **The outside screen: when you are back.** Everything runs on the Deck's own screen. One short block waits for
   you to plug the outside screen in and say so.
8. **Pushing: only at the end.** This plan is pushed today. The session commits on this PC as it goes and pushes
   once, after the final checks pass.

**Section 4, your picks on board 10 (read from the page on 2026-12-14; the titles are the cards' own, your comments are word for word):**

| Tab | The call | Your pick | What it starts |
|---|---|---|---|
| 1 | The note on the way to the chips | **Today:** "The note is a stop: two Downs to the first chip" | Nothing is built for the note; that half of the entry closes as it is |
| 1 | A long list of questions | **B:** "The newest five, then 'Show all 25'" | Lane SD builds it |
| 2 | The low-memory warning | **A:** "One short sentence, then the bar and its line". The sentence: "Not enough free memory to start the AI, and asking anyway may freeze the Deck." | Lane WF, after lane RN |
| 3 | The download bar arriving | **A:** "The bar is there from Main's first moment" | Lane DB |
| 3 | The download bar leaving | **A:** "The bar stays about 2 seconds" | Lane DB |
| 4 | The AI models box: how many models are in view | **D:** "One row for the tools, and the count line beside the title" (five models in view on the drawing, four at some steps of a walk). On the way: "This mock-up is broken, I can only see one line below the filters"; "I still only see a thin one line section of the screen under the filters"; "Not this" on B (the top scrolls away); on A, "Why are 2 toggles taking up the length of the screen? Vertical. Space. Is. Valuable." And on the result: "the number of rows on the deck internal screen needs to be usable, not just this mockup" | Lane MR. It passes only on the Deck's own screen (see under this table) |
| 4 | The AI models box: where the PC's models are | **C:** "The top line names both places, and the numbers stand out", with your note "The number needs to be in parenthesis". On the way: "Not this" on A (the same words, plain) with "The count should be styled differently." | Lane MP, built right after MR by the same helper. The count reads "Installed on this Deck (2) · 4.3 GB" and "On the PC (32) · 253 GB" |
| 5 | A made-up final boss | **A:** "The whole answer is covered; only the plugin's own line sits above it" | Lane MB, after lane CV |
| 6 | The white dropdown on About | **A:** "Dark, like the controls around it" | Lane LK. It overrides Steam's colour on Steam's own control, so a Steam update can undo it |
| 6 | The frame of a tall part of an answer | **Leave it as it is today.** Your comments on card A: "No idea what the difference is between the 2 options", then after the redraw "Still not seeing the difference, just leave it alone" | Nothing is built. The frame stays as it is, and the one open line on its Verify entry is answered by your words (K0, § 11) |
| 6 | An opened ending cover: the walk | **Today:** "Down stops on the underlined word" (Down goes "tap to hide", then the underlined word, then the first choice; Up goes back the same way) | The underlined word stays a stop. Lane CV builds only what the Deck shows is still not so: the last Deck run had Up skipping the word, and the fix made after it was never re-run (block M, M3) |
| 6 | The screenshot switch under the Kids lock | **A:** "Greyed and off, with one line under it" ("Parental controls keep screenshot notices off.") | Lane KL |
| 7 | bonsAI's own screenshot, offered on reopening | **B:** "The offer takes the chips' place and the ring moves onto it" (one A attaches the picture) | Lane SO. This is one written exception to your plan 108f rule that a row never changes while the ring is on it, and the only place where the plugin moves the ring by itself; the lane writes the exception into that rule's own page |

The card names on the board, as the session read them at go: **f1-today** (tab 1, the note), **f2-B** (tab 1, the long list), **g1-A** (tab 2), **h1-A** and **h2-A** (tab 3, arriving and leaving), **n1-D** (tab 4, the models in view), **i1-C** (tab 4, the PC's models), **j1-A** (tab 5), **k1-A** (tab 6, the dropdown), **k2** left as it is today, in words (tab 6, the frame), **k3-today** (tab 6, the underlined word), **k4-A** (tab 6, the Kids lock) and **m1-B** (tab 7). **n1-B was "Not this"**, and so was **i1-A**.

Your words on the way, each also in the table above, kept here by themselves:

- Tab 4, the first call: "This mock-up is broken, I can only see one line below the filters"; "I still only see a thin one line section of the screen under the filters"; on card A, "Why are 2 toggles taking up the length of the screen? Vertical. Space. Is. Valuable."; "Not this" on card B; and on the result, "the number of rows on the deck internal screen needs to be usable, not just this mockup".
- Tab 4, the second call: "Not this" on card A with "The count should be styled differently."; and on the pick, "The number needs to be in parenthesis."
- Tab 6, the frame of a tall part of an answer: "No idea what the difference is between the 2 options", then "Still not seeing the difference, just leave it alone".
- The bar for the AI models box (at least four model names whole in view at every step of a ten-row walk, and five with the list at its top, on the Deck's own screen): "Yes, that bar".

**Two things in the picks that are the planning chat's call, not yours** (each is written on the tab; say so there if you want it otherwise): the count of tab 4 sits beside the title as two short lines, so that both picks (n1-D and i1-C) fit together; and with the AI on the Deck the line reads "Installed (2) · 4.3 GB" (brackets in both cases).

**Section 16, the calls in words. Answered by default: each holds, because nothing was written back.** You started the plan with "Run plan 111" on 2026-12-14 at 22:25 and wrote nothing against section 16. The plan's text, word for word, with the column "Holds if you say nothing" as the answer:

| # | The question | Holds if you say nothing |
|---|---|---|
| 1 | Under Auto, an older Strategy checklist after a Speed answer | It stays hidden, as designed, and is never drawn under another answer |
| 2 | An empty chat made with + while a game runs | Treated like any other empty chat: not named after the game, removed when you leave it |
| 3 | The Developer tab's 8-point settle after some page turns | Parked, as the second opinion advised in plan 109. First the session films one page turn with Reduce Motion on, for your checks page |
| 4 | "Five small things from the wipe block": Steam's 40-second spinner after a wipe, and Ollama's "about 1.5 GB" | Accepted as they are; the entry closes (its other three parts are built and passed) |
| 5 | The chats menu, if the Deck shows Down from New chat lands on "Sum up this chat", as the code says | The entry closes as a wrong expectation, with the recorded walk as evidence |
| 6 | Quick Access closing under a box, if the Deck shows Steam does the same for another plugin's box | Moved to the Accepted list (your answer of 1 December) |
| 7 | The late size watchers, if the fourth is measured and is not late | The entry closes (your answer of 1 December) |
| 8 | What the low-memory warning says when graphics memory is the short one | The same warning and the same room bar; its numbers come from whichever memory is tighter. Any new words are drawn and asked first |
| 9 | What you see when a looping answer is stopped | The answer ends sooner, with the repeated lines trimmed to one or two. No new words on screen |
| 10 | New words in place of "No response text." | None until the cause is known; then you are shown them first |
| 11 | Knowledge base: the follow-up switch after "I have no notes" | Stays off. The narrower version is built and measured, and you are asked only if it keeps "what about weapons?" its note and still holds loose notes back |
| 12 | Knowledge base: "gunner or scout" still gets "No close match" | Stays open. Give the four class names in your own words to fix it, or say "accept it" to move it to the Accepted list |
| 13 | Publishing a new knowledge library | Not published. The session uses a test library on the Deck and puts yours back |
| 14 | The README clips | Refilmed near the end at full quality; the old ones are replaced only on your yes |
| 15 | The bookkeeper and the Deck drivers | Stay on Sonnet at medium, as their own files say; every fix helper is Sonnet at high or above |
| 16 | The PC address the browser still keeps from the 1 December test | Left as it is |
| 17 | Three calls plan 109 asked in words: community copies of models matched by the start of their name; a cancelled voice Reinstall leaves no engine until Install is pressed; the download card's "and 3 more" | Each kept as it is |

**What the default closes, and what it does not (as filed by the first sweep):**

1. **Call 4 closes.** "Five small things from the wipe block" is accepted as it is: Steam's 40-second spinner after a wipe and Ollama's "about 1.5 GB" stay. Its other three parts were built and passed in plan 109.
2. **Calls 5, 6 and 7 close only after a measurement,** so they stay open until it is made: call 5 (the chats menu) waits for the recorded walk (block M, M1); call 6 (Quick Access closing under a box) waits for the second plugin's reading (M6); call 7 (the late size watchers) waits for the help strip's reading (M4).
3. **Calls 1, 2, 3, 8, 9, 10, 11, 12, 13, 14, 15, 16 and 17** hold as written. They steer the lanes and the report; none closes a roadmap entry by itself.
4. **Where a pick was "Today":** tab 1's note half and tab 6's underlined-word walk. Tab 1's note stays a stop (the entry's other half, the long list, is built by lane SD); the underlined word stays a stop, and lane CV builds only what the Deck still shows is not so. Tab 4's models in view and the PC's models are not "Today" (n1-D and i1-C). A "Today" closes an entry only when nothing else on it is owed.

**Added 2026-12-19 (sweep K9), the maintainer's words, copied as given.** Call 7 (the outside screen), 19:19: "external monitor plugged in". And at 20:12, to updating Decky Loader on their Deck to 4.0.0 after Steam's update broke the plugin's opening: "Yes go ahead". (The session's notes, `.scratch/p111/results-2.md`, block O.)

### D149 — LOCKED 2026-12-14 (raised 2026-12-14) — No new helper past 65 percent of the five-hour window, in every session

The maintainer, in the plan 111 chat at about 23:20: "Make the 'no new helpers if 5 [hour] window is at 75%' go to 65%
for all sessions."

1. **The line is 65 percent of the five-hour window,** down from 75 (D94, D128). The weekly line stays at 90 percent.
   Helpers already running finish; a session past the line starts none until the window resets, and wakes itself then.
2. **Where it is written:** AGENTS.md ("Which model does which work"), the bug-wave runbook, and the helper budget guard
   (`.claude/hooks/spawn-line.py`, whose default is now 65). The guard blocks by itself only once it has been calibrated
   on a PC; on the maintainer's PC it is not yet, so until then each session keeps the line by reading the usage figure.
3. **It also covers plan 111, which is running, and plan 112,** whose own answer had turned the five-hour line off. This
   is the later and wider word, so it wins unless the maintainer says at plan 112's go that its exception stays.
4. **Two exceptions, added by the maintainer a few minutes later,** in their words: "Make an exception to the 65% rule: I
   specifically request lanes to spawn immediately. Also allow an exception if the time to the 5 hr reset is <1 hr and
   the usage is <90%. If the reset is in 45 minutes and the 5 hr window is at 70%, then spawn away." So helpers start
   past 65 percent when (a) the maintainer asks for them to start at once, or (b) the window resets in under one hour and
   less than 90 percent of it is used. The weekly line has no exception. The guard script cannot see the reset time; a
   session that uses exception (b) with a calibrated guard sets `BONSAI_SPAWN_LINE` to 90 for that hour.

### D150 — LOCKED 2026-12-15 (raised 2026-12-15) — Plan 111, mock-up board 11: the maintainer's picks on eight small calls

Asked by the planning chat for [plan 111](../planning/111-bugs-and-verify-toward-zero-fifth-sweep.md) on [board 11](../demos/mockup-board-11/README.md) (<https://claude.ai/artifact/KUFjZiq3WLEQbeFepLFGrK>). The maintainer picked on 2026-12-15, between 08:46 and 08:54; the planning chat read the picks and the one comment and handed them to the bookkeeper's fourth sweep (K3), who wrote them down. Number 150 because D149 is the helper line. Each pick is on its roadmap entry (Bugs, the AI models box and the entries named below) and has a row in [testing-plan-111.md](../testing-plan-111.md). The four lanes that build them (BX, DW, NW and PK) had not landed when this was written.

| Tab | Call | The pick, in the maintainer's words | Lane and row |
|---|---|---|---|
| 1 | No AI model yet | **B:** "Only the starter-set button stands outside the fold" | BX, P111-BX-STARTER-OUT |
| 2 | B with the words open | **A:** "The first B folds the words, the second closes the box" | BX, P111-BX-B-FOLDS |
| 3 | Large text | **B:** "The row stays, and only its two lines spread apart" | BX, P111-BX-LARGE-LINES |
| 4 | The AI on a PC | No Like; one comment on card A: "Less semi colons". The session reads it as A with its wording corrected to "Places are for the PC. Pull and Remove act on this Deck.", told the maintainer so, and the maintainer can say otherwise | BX, P111-BX-PC-LINE |
| 5 | Download words | **A:** "“Downloading qwen3:1.7b”, then “qwen3:1.7b is ready”" | DW, P111-DW-DOWNLOAD-WORDS |
| 6 | "No response text.", first call | **A:** "One sentence: what happened, and what to do" | NW, P111-NW-UNREAD-CHOICES |
| 6 | "No response text.", second call | **B:** "The checklist alone" | NW, P111-NW-LIST-ALONE |
| 7 | The notes line with no cover | **A:** "The line goes under the answer" | NW, P111-NW-NOTES-LINE |
| 8 | A later part of a long answer fails | **A:** the parts stay, with one quiet line under them | PK, P111-LATE-FAILURE-KEEPS-TEXT (bug O in Bugs) |
| 9 | The thumbs under half an answer | **A:** "A is good." Under a stopped or broken-off answer the rating row is gone | RL, P111-PARTIAL-RATING-LOOK |

**Added 2026-12-15 (sweep K5), the maintainer's words, copied as given.** Tab 9 and the semicolons, 17:27: "A is good. Yes change the semi colons" (A on tab 9, and full stops in place of semicolons in every sentence the plugin shows: lane RL `4b29886cb`, commits `a4bd30619` and `2eeef42ed`). Also, 11:20: "Just use fable now". And 18:12: "Continue now". The session's list gave the times.

### D151 — LOCKED 2026-12-14 (raised 2026-12-14; go given 2026-12-19) — Plan 112, clean-up round four: the maintainer's twelve answers

Asked one at a time by the planning chat (Fable 5.2) for [plan 112](../../../bonsAI-workshop/planning/112-clean-up-round-four.md) and answered by the maintainer on 2026-12-14. Plan 112's own § 3 holds the same text, and the § marks below point into that plan. At go on 2026-12-19, about 22:15, the maintainer said: "Go, keep the 65 percent line". So call 4a stands as written below: the five-hour line is 65 percent as in D149, with D149's two exceptions. Every answer is the recommendation as written, except call 4c, which carries one condition. None of these changes what a player sees.

**All twelve were answered on 2026-12-14,** one at a time, in the planning chat. Every answer is the
recommendation as it was written, except call 4c, which carries one condition. The bold "Answer" under each call
is what the session follows. None of these changes what a player sees, so none needed a drawing.

1. **How far this session goes.**
   **(A)** documents, trimming, tests, readable code, and the Deck proof (phases 0 to 4, 6 and 7).
   **(B)** A, plus "each setting written once" (phase 5), only if everything before it is landed and green.
   **(C)** B, plus the other two knots (one D-pad helper; the main screen handing down less).
   **Answer: B.** C touches every D-pad route and needs Deck measurements before each step; it gets its
   own plan (113), written at the end of this session from fresh numbers.
2. **Models.** The maintainer's picks stand: Opus 5.5 extra-high runs it; Haiku 5.5 high and Sonnet 5.5 medium
   help; Fable 5.2 high audits; Fable 5.2 max is the second opinion. The one bump asked for was **Sonnet 5.5
   high** for five kinds of job that need judgment (§ 5). In the plan 75 trial Sonnet medium scored 14 of 25 on
   the judgment job and rebuilt the bug; Sonnet high scored 21.
   **Answer: yes, the one bump.** Everything else stays as picked.
3. **How many helpers at once.** The standing rule is three for a refactor, because refactor helpers used to
   share files. Since October every feature has its own folder.
   **Answer: for this plan, up to twelve editing at once,** each owning whole folders or whole documents, and no
   more than **eight** at once when they run tests; plus the auditor, the bookkeeper and one Deck driver.
4. **Usage.** The maintainer said: no stopping for the five-hour window. So for this session:
   **(a)** the five-hour line is off. Helpers keep starting until the limit itself stops them, and
   the session restarts itself after the reset (§ 7). **Changed later the same day (14 December, 23:20, D149):** the
   maintainer set the five-hour line to 65 percent "for all sessions". **At go (19 December) they said: "keep the 65
   percent line".** So no new helper starts past 65 percent here either, with D149's two exceptions: they ask for
   helpers at once, or the window resets in under an hour and is under 90 percent used.
   **(b)** **Answer: the 90 percent weekly line stays.** At 90 percent of the week the session starts no new
   helper, finishes what is running, reports, and waits for the maintainer.
   **(c)** May the session wait with a Deck block (only that) until just after a reset when the window is
   nearly full? A Deck driver cut off mid-press leaves the Deck wherever it was.
   **Answer: yes, with a condition.** In the maintainer's words: "notify me in the chat and give me the option
   to override immediately". So the moment the session holds a Deck block back it says so in the chat (which
   block, how full the window is, when the block will start), and one word from the maintainer starts the
   block at once. Nothing else is ever held back.
   **(d)** **Answer: yes.** If Fable's own weekly counter runs out, the audit goes on with Opus extra-high and
   the report says which work was audited by which model.
5. **The comment rule.** Take plan numbers, dates, test-row names and "this used to" out of code comments;
   keep every reason, in plain words. Add the rule to `docs/code-clarity.md` so it does not grow back. Examples
   11 to 16 on the [wording page](../../../bonsAI-workshop/planning/assets/112-wording-examples.md) show it.
   **Answer: yes, everywhere.** This does not undo the October call that the explanations stay; it makes them
   about the code as it is now.
6. **Tests: merge the small files by topic?** One screen part has 57 test files. Merging takes the screen
   tests from 667 files to about 450. It saves few lines (3 to 5 %); the gain is finding things. The risk is a
   test that quietly stops running; a counted list of test names, before and after, catches it.
   **Answer: yes, with a pilot first** (the easiest group, 26 files into 7); if the pilot's proof shows a
   problem, the merge stops there and the rest of the test work goes on.
7. **Documents.** **Answer: yes to all four.**
   **(a)** Finished plans, finished audits and settled mock-up boards move to the workshop repo, as in October.
   **(b)** The lessons file becomes one row per lesson (what to do, one sentence of why, what enforces it),
   with each story kept in the workshop. **The maintainer's quoted words about the held helpers (2026-10-25)
   stay in the repo exactly as they are,** as asked then.
   **(c)** The D-pad guide keeps its rules and four worked examples, and gets one line per control naming the
   test that pins it. The long per-control descriptions, which repeat what those tests check, go to the workshop.
   **(d)** From now on a finished plan moves to the workshop in its own wrap-up, so this does not grow back.
8. **Helper files and two long trials.** Fold the seven bug-fix helper files into one rules page and three
   short files; delete the four Opus versions (no routing table names them); retire October's five clean-up
   helpers at the end of this plan. Haiku for mechanical one-star fixes has been "on trial" for 67 days and the
   second-opinion helper for 62.
   **Answer: fold them, adopt both trials and drop the word "trial".**
   One part is already done: the two rules that disagreed with the runbook were corrected on 2026-12-14, on
   the maintainer's word, in those seven files and in the feature and knowledge-base helper files, so that
   plan 111 runs on the right rules (§ 1).
9. **Checking scripts.** Plan 86 said to ask before retiring any.
   **Answer: keep everything `verify.py` runs** (the size limits and the growth limit are what stop the regrowth
   this plan cleans up); move one-off scripts that nothing calls to the workshop, each named in the report.
   Nothing is deleted.
10. **The biggest back-end function** (`run_game_ai_request`, about 1,000 lines, 13 inputs): split it into
    named steps this session? It has no D-pad code and thirteen test files.
    **Answer: yes, as the last code job,** with the audit and a second opinion before it lands; dropped without
    argument if its tests do not hold.
11. **The freeze.** **Answer: yes.** While this runs, no other chat commits to the branch. Other chats may
    read and plan.
12. **Pushing.** **Answer: as before, the session pushes nothing** and hands the maintainer the command at the
    end.

### D152 — LOCKED 2026-12-22 (raised 2026-12-22) — Opus 5.6 and Sonnet 5.6 replace 5.5, and plan 113 is started

The maintainer, 2026-12-22: "Launch plan 113. Let me know anything that should be brought to my attention. Also update the model routing to replace Opus 5.5 and Sonnet 5.5 with their new 5.6 versions".

1. **Models.** Every place that named Opus 5.5 or Sonnet 5.5 as the model to use now names 5.6, at the same efforts. Haiku 5.5 and Fable 5.2 stay. Results and decisions from before keep the model they were made with. No trial here has compared 5.6 with 5.5.
2. **Plan 113** runs. No call in its section 5 was answered one by one, so [the plan](../planning/113-one-dpad-helper-and-a-lighter-main-screen.md) says how the go was read.

### D153 — LOCKED 2026-12-23 (raised 2026-12-22) — Plan 114, the sixth sweep of bugs and owed checks: the maintainer's answers, the six picks on board 13, and the go

The maintainer's answers to [plan 114](../planning/114-bugs-and-verify-toward-zero-sixth-sweep.md), given in chat on 2026-12-22:

1. **When: the refactor first.** This session starts when plan 113 is completely done.
2. **Usage: run to the very end.** The 65 percent five-hour line and the 90 percent weekly line are off for this session. Helpers keep starting until the limit itself cuts them off, and the session wakes itself after each reset.
3. **The 26 checks nobody could make: "One more try, but use opus 5.6 Max".** Read as: Opus 5.6 max thinks of a new setup for each, each gets one more try, and what still cannot be made is closed on the maintainer's word.
4. **The Deck, by itself, while they are away: yes to all four.** Downloads. A full wipe, backed up first and put back after. A heavy game beside the AI, which can freeze Steam, so Steam may be restarted. Removing the notes library, put back after. Models pulled for a test are removed again.
5. **The outside monitor stays plugged in.** Every check that needs the Deck's own screen stays owed and says so.
6. **Small calls ticked.** A press meant for Stop that starts the microphone: close it. The Deep Rock class names: write Gunner, Scout, Engineer and Driller into the note.
7. **Small calls left unticked, so they stay open.** The Developer tab's settle, and switching on the follow-up rule after "I have no notes".
8. **Start: they start it themselves,** in a new chat, once the refactor has reported.
9. **Later the same day, in plan 113's chat: "put those bugs and verification items on plan 114 and wrap this up".** Read as: plan 113 ends after its second step, its open bugs and its unfinished Deck checks are done here, and the D-pad rebuild (its steps 3 to 5) is not part of this plan.

**The six picks on board 13** (22 December, no comments written; the board: <https://claude.ai/artifact/7t8ftqaDJRbPWGhFZkfTzY>): Accent menu **A**, it always opens upward. Chats menu **C**, "Save to Desktop". A star on a model the PC lacks **B**, dimmed with the reason under the name ("Not on the PC"; "PC did not answer"; "Checking the PC…"; A does nothing and nothing is saved). "Picture too big" **B**, one message for both settings ("The picture was too big for the AI to read. Close your game, or set Screenshot quality to Save memory in Settings. Then ask again."). Test talk on the Developer tab **A**, everyday words. "Ask failed" pop-up **A**, what happened to the answer without the reason. The exact words are in the plan's section 4; they are built letter for letter.

**The go, 2026-12-23:** the maintainer answered "Go" to a message that named the full wipe of bonsAI on the Deck, removing the notes library, the downloads, and Steam restarts. **Pushing is off in this session.** The calls in the plan's section 12 hold as written there, except that nothing is pushed.

**The Deck driver split, 2026-12-23:** "Yes on that split for today and moving forward". Sonnet 5.6 medium for written lists, Opus 5.6 medium for the checks nobody has managed to make.

**Board 16, Down from the chat's name, 2026-12-23:** both picks are "It stays as it is", no comment. With the older question open, Down goes on to the newer question, as today. From a question stopped before any words, Down goes on to the question box, as today. Nothing is built.

**Board 17, three small looks, 2026-12-23:** tab 1 option B, tab 2 option A, tab 3 option A, no comments. Lanes PA and PB build them.

**Board 18, suggestion buttons that give the story away, 2026-12-23:** way A, no names until you say one. Lane PN builds it.

**Board 19, wrong words or no words, 2026-12-24:** tab 2 option A, tab 3 option B, tab 4 option B. Tab 1 was not understood and is drawn again on board 20. Board: <https://claude.ai/artifact/T5tKjSKcGbhS8vSB8mHewZ>

**Board 20, three small questions, 2026-12-24:** tab 1 option A (no answer, question marks, Try again), tab 2 option C (a shorter hint above two wide buttons), tab 3 option A (the switch for models bonsAI does not know works). Lanes NB and AH build them.


### D154 — LOCKED 2026-12-24 (raised 2026-12-24) — Plan 117 with plan 116: the go, the maintainer's two answers, and the picks on boards 21 and 22

**The go,** in the maintainer's words, 2026-12-24, 20:29: "Start plan 116 and the additional plan. Let me know anything that should be brought to my attention. Use simple, clear language. For anything that requires my eye, use mockups, recordings, and/or simple steps to reproduce the issue or feature".

**How it was read.** "The additional plan" is [plan 117](../planning/117-nine-features-and-0-7-0.md), the nine features and version 0.7.0. One session runs both: the features lead, and [plan 116](../planning/116-bugs-and-verify-toward-zero-seventh-sweep.md) fills the waiting time. The go named nothing from plan 117's section 3, so the bigger steps were asked about separately. The plan's 20 helpers at once were not confirmed, so the cap is 15, the standing rule.

**Their answers,** word for word, about 20:50: "1. Go with your leans. I hope this doesn't make the code too complex 2. Yes, do all those steps"

1. **The long part beside a game.** "Go with your leans" means: it comes by itself only when no game is running, and beside a game it comes on the "Tell me more" button. It must stay one condition, with no setting and no second path. **Later the same evening a test missed (below), so this answer may not be needed.**
2. **The bigger steps.** "Yes, do all those steps" covers exactly what was listed: one wipe of bonsAI on the Deck, backed up and put back. The released 0.6.0 installed through Decky, then 0.7.0 over it, with Decky's Developer mode on for that and back. Pushing the working branch, merging into main, and preparing the draft release page (the maintainer presses Publish). Six clips uploaded through closed issue 57. New pictures in the README that they have not seen, each checked for private things first.

**Not in that list, so it is asked about before it is done:** removing the notes library once, three made-up entries in the Steam list, and the new notes library under 0.6.0.

**The picks on board 22** (24 December, 15:08 to 15:36, listed with their words in [117-answers.md](../planning/assets/117-answers.md)): tab 1 A and B, tab 2 B, tab 3 A, tab 4 A and B, tab 5 B, tab 6 A and B, tab 7 B, tab 8 A, tab 9 B and A.

**The picks on board 21** (24 December, 13:22 to 13:30, [plan 116](../planning/116-bugs-and-verify-toward-zero-seventh-sweep.md), section 4): tabs 1, 3, 4, 5 and 6 option A. Tab 2 is not built. All five questions in words: "All as suggested".

**The old working copies.** "Yes make that list" (24 December) is a yes to **the list only**. Nothing is removed. The list was sent with the question whether to pack the notes of its second group and remove its first two groups. That is **still unanswered**.

**Open, not answered: whether to overrule the test that says no short-then-long answer.** Test T2 (is the Quick answer short and still right?) missed on its second and last try. By the plan's own rule, ordinary answers in Auto stay as long as today and no long part starts by itself. "Tell me more" becomes a press under Quick answers, and it is a whole new answer. The maintainer was told and may overrule it. Until they answer, Auto stays as it is today.

**Added 24 December, about 23:15: what the session decided that evening.** These are the session's own calls, not the maintainer's words.

- **Test T1 (is Deep worth its wait?) missed both ways.** Deep with thinking got 91 of 100 facts, without it 92, today's Auto 85. Answers with something wrong: 22, 19 and 13 of 60. Whether Deep stays was asked on mock-up board 23. **Answered: it goes, D155.**
- **Test T5 passed:** 18 of 20 answers about the right thing, one contradiction, cured. About 6 of 20 say more than the row does. The maintainer was told this.
- **A finished long answer folds one second after your next press, not by itself.** Board 22 said "when it is done". Changed after the second opinion, because the page would have jumped under somebody reading along.
- **Another boss of the same game:** the older answer no longer goes along when the question names a thing of its own. It missed the bar for unseen pairs by one case (3 missed, 2 allowed; 1 wrong, 1 allowed) and was taken anyway: a missed one is today's behaviour.
- **"Did it work?":** with no list of steps "Still stuck" sends the question at once. A covered step reads "Step 3" on the card.
- **Lists of steps:** within one chat a list stays under a later answer. Only another chat's list is held back.

**Changed 2026-12-25:** the plain name "Game notes" from plan 115 is gone. The library is "Knowledge base" again (mock-up board 24, pick B; see D158).

### D155 — LOCKED 2026-12-24 (raised 2026-12-24) — Only Auto and Quick: Deep goes (mock-up board 23, way A)

**The maintainer's words,** 24 December, about 23:40, in chat: "Go with your lean, only Auto and Quick". That is board 23, way A.

- Deep goes.
- A saved Expert, Detailed, thinking on or Deep reads as Auto.
- "Tell me more" under a Quick answer asks the same question again as Auto.
- Thinking can be switched on only on the Developer tab.

The pick answers the Deep question only, no other open question. D154's lines about Deep are answered here.

**The session's own calls that go with it** (not the maintainer's words):

- The round arrow, "Ask anyway", choice buttons and "Still stuck" follow the choice of now, unless the way was picked for that one question.
- The missing white frame beside a game is Steam's way: Steam's own Quick Access pages carry none either until the first press (`workshop:test-evidence/plan117-B4-RING-STEAM.json`, `workshop:test-evidence/plan117-B4-RING-BESIDE-GAME.json`). Nothing is built.
- The finish rule for covers stays, made stricter: any later mark that does not open a cover counts as a possible end.

### D156 — LOCKED 2026-12-25 (raised 2026-12-25) — Deep stands in the menu in gray and cannot be chosen

**The maintainer's words,** 25 December, about 18:50, in chat: "tonight works, put deep back in but gray it out while we work on it".

It changes what D155 and D154 said about the menu: the menu beside the microphone shows three rows, Auto, Quick and a gray "Deep / Still being worked on". The gray row is words only: no stop for the D-pad, nothing to press, never saved or sent. Nothing else of Deep comes back. A saved Expert, Detailed, thinking or "deep" still reads as Auto.

### D157 — LOCKED 2026-12-25 (raised 2026-12-25) — The new notes library is published together with 0.7.0, not before

**The maintainer's words,** 25 December, about 16:30, in chat: "yes publish new notes library".

It was the answer to "May I publish the new notes library together with 0.7.0?". So it goes out with 0.7.0, not earlier. It is built anew from the release commit and tried on the Deck first.

### D158 — LOCKED 2026-12-25 (raised 2026-12-25) — The looks and words of 0.7.0, but for the name "Game notes"

All 14 looks of 0.7.0 were marked as passed on the checks page on 25 December, the menu with the gray Deep among them, and the words passed too, but for one. **Open, on mock-up board 24:** "Why did we change from knowledge base to game notes? Don't we store more than just info on video games like Linux and steam information".

**Changed 2026-12-25:** picked on board 24, B. The name is "Knowledge base" again, with the gray line "Notes on 38 games, and tips for Steam, Linux and Proton." Built: `ebf81a945`, `0ed5ff117`.

### D159 — LOCKED 2026-12-25 (raised 2026-12-25) — Five small looks: go with the leans, mock-ups first

**The maintainer's words,** 25 December: "Go with your leans and fix these. Show me mockups before you implement".

The five: "Open Permissions" is white, the highlight after "Show thinking", the blue Speech model, cut words on the AI tab and "ready 5 min" missing at Large. The drawings are [board 24](https://claude.ai/artifact/6755AW55Xi6sJhhPcrY67j) (branch `refactor/p117-b24`). Nothing is built before their pick.

**2026-12-25, picked:** all five are "build it" ("ready 5 min" confirmed in chat: "yes, move ready 5 min to a second line"). Plan 118 builds them.

### D160 — LOCKED 2026-12-25 (raised 2026-12-25) — The Deck checks are split between this session and plan 118, nothing twice

**The maintainer's words,** 25 December: "No use doing the same checks twice".

Checks are split between the 0.7.0 session and plan 118 so none is run twice. Most of the clips for the README move to plan 118.

### D161 — LOCKED 2026-12-25 (raised 2026-12-25) — Chats and notes may be set aside for the pictures, and the new library tried under 0.6.0

**The maintainer's words,** 25 December, 22:46: "Yes go ahead".

It was the yes to two things: their chats and own notes set aside on the Deck while the pictures are taken and put back after, and the new notes library (the 2026.12.25 trial build) tried under 0.6.0 for ten minutes.

### D162 — LOCKED 2026-12-26 (raised 2026-12-26) — Plan 118 goes, helpers think one step harder, errors are shown as they are, and the picks of boards 24 and 25

**The maintainer's words,** 26 December, 16:40, in the planning chat: "go, start plan 118 in a new chat. Spawn the first set of workers immediately". The session reads it as yes to everything in section 4 of [plan 118](../planning/118-bugs-first-and-settings-by-asking.md), nothing struck:

1. Light games and God of War once, while nobody plays on the maintainer's account. Pictures taken for a test are deleted again.
2. Stand-ins for the AI on the Deck. The real AI is not touched.
3. After the first half, a version 0.7.1: changes listed and tested, a draft page waits. The maintainer pushes and presses Publish.
4. The six packages that change what the AI is told go in only if they pass their test.
5. Up to fifteen helpers at once.
6. Ten README clips at the end, on the finished build, with chats and notes set aside and put back and friends set to Offline. The maintainer sees every clip before it goes in.

Not in it: publishing the notes library, any wipe, anything on GitHub without the maintainer's hand.

**The trial,** in their words: "Bump the sub agents up an extra level, just as a trial. We'll see if that yields better results." Every helper runs one effort step above the usual table, for this session only (plan 118, section 5).

**Errors,** 25 December, their words: "When it fails, give the error message. Sugar coating it can be annoying for advanced users. We will cater to both." It holds for every failure: plain words and the real error.

**The picks on [board 24](../demos/mockup-board-24/README.md)** (25 December):

- Tab 1: B, the library is called "Knowledge base" again (in 0.7.0, see D158).
- Tab 2: "Open Permissions" is gray, not always white. Build it.
- Tab 3: after "Show thinking" the highlight stands on the chosen level. Build it.
- Tab 4: the chosen Speech model is gray, not blue-green. Build it.
- Tab 5: "Open source only" loses "(recommended)", which moves to a new help line. Build it.
- Tab 6: "ready 5 min" goes to a second line when it has no room. Build it. In chat: "yes, move ready 5 min to a second line".

**The picks on [board 25](../demos/mockup-board-25/README.md)** (25 and 26 December):

- Tab 1, a1: B, a change you ask for happens at once.
- Tab 1, b1: A, asking where something is brings a card that takes you there.
- Tab 1, c1: B, after "Undo" only the line, no "Ask the AI instead".
- Tab 2, a2: A, while the AI is silent the button says "Repair the AI".
- Tab 2, b2: "today" was picked, then in chat came the words about errors above.
- Tab 2, c2: A, plain words on top and the real error below.
- Tab 3, a3: A, the "?" pop-up gets shorter words that fit.
- Tab 3, b3: A, a community copy on the PC gets the same mark as on the Deck.
- Tab 3, c3: A, a long model name goes on two lines, letters stay the same size.
- Tab 4, a4: A, a small picture sign. Their note: "We should put the screenshot logo elsewhere in the prompt block".
- Tab 4, b4: B, the sign sits on the corner.
- Tab 5, a5: A, after you name somebody the button says "What should I know about ...?".
- Tab 5, b5: B, the AI is asked first whether a question is about how the story turns out.
- Tab 6, a6: A, a question about another game gets that game, and a line says there are no notes for it.
- Tab 6, b6: B, no new line when the notes are off.
- Tab 6, c6: A, under an achievement answer the line says which half is which.
- Tab 7, a7: A, bonsAI asks first, then names the exact Proton folder.
- Tab 8, a8: A, under the Kids lock both model switches are gray and a line says why.
- Tab 9, a9: B, after "Sum up this chat" the button says it, and the chat does not move.

**The last pick, 26 December, 17:56:** tab 6, d6: A, the button under an Auto answer in "Show details" reads "How it read your question", with the old name in the box. All drawings of board 25 are picked.
