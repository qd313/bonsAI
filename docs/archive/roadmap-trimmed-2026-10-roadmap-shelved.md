# Trimmed from roadmap-shelved.md

> Links in this file into the roadmap may be stale: the roadmap was split and trimmed on 2026-10-03 (plan 80). Current files: [roadmap.md](../roadmap.md), [roadmap-kb.md](../roadmap-kb.md), [roadmap-shelved.md](../roadmap-shelved.md).

This file holds text trimmed from docs/roadmap-shelved.md on 2026-10-03 by plan 80 step 4. Links in it may be stale.

# bonsAI Roadmap: parked work and watched sightings

> Built on 2026-10-03 (plan 80, step 3) from the roadmap's Shelved section and the old archive file `archive/roadmap-shelved.md`, both copied word for word below. Step 4 merges them into one list.

## From the roadmap's Shelved section


Parked on purpose, not dropped. One line each, with what unshelves it; the full entries are in
[archive/roadmap-shelved.md](roadmap-shelved.md).

- ★ `[platform]` **In-IDE preview never gets past its loading screen** — shelved 2026-09-11 (D93), not a gate
  for anything. Unshelves when the preview loads the plugin on the maintainer's machine.
- ★ `[KB]` `[watching]` **With a game running, the meaning search once read about a second (1,070 ms, 2026-09-23)** — moved to the watch list 2026-09-29; one sighting (1,070 ms, 2026-09-23), not seen again. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **Down does not move the ring off an unrevealed spoiler block** — moved to the watch list 2026-09-29; one sighting 2026-09-04, never reproduced; the milder form is fixed. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **Down from the chat row once skipped the whole answer, after returning from Settings** — moved to the watch list 2026-09-29; seen once, not reproduced in six tries. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **In carousel style, Down can land on a chip slid mostly off screen** — moved to the watch list 2026-09-29; one sighting, four tries did not reproduce it. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **Three more one-off focus sightings from free play, 2026-09-26** — moved to the watch list 2026-09-29; the accent one is fixed; the other two were one-off and did not reproduce. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **With details open, Down from "N earlier" jumps straight to the notes block** — moved to the watch list 2026-09-29; seen once in plan 70, not reproduced in plan 76. Unshelves on a new sighting.
- ★ `[layout]` `[watching]` **A thin strip of the answer shows through below the game-context line at the bottom of the Main panel** — moved to the watch list 2026-09-29; seen twice in 2026-09, not reproduced since. Unshelves on a new sighting.
- ★ `[layout]` `[watching]` **The "What went wrong?" block once ended 14 pixels under the dock** — moved to the watch list 2026-09-29; seen once, not reproduced. Unshelves on a new sighting.
- ★ `[reply]` `[focus]` `[watching]` **Two more sightings, 2026-09-26 (the chip ladder and two wrong answers)** — moved to the watch list 2026-09-29; the chip ladder steps one chip per press both ways, and the two wrong answers were not reproduced. Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **A Down press left a long answer section 22% visible behind the tab bar, and a Down in the chip ladder left it 67% visible behind the Ask bar's icon** — moved to the watch list 2026-09-30; each seen once in plan 77 block 4 and not reproduced on purpose; neither is a known false alarm. Unshelves on a new sighting.
- ★ `[ollama]` `[focus]` `[watching]` **In the AI models Filters panel, Down from "Also try open-weight models" skipped "Any installed model"** — seen once, 2026-10-01 (plan 78, Deck block 3a; evidence `workshop:test-evidence/plan78-P78-ORDER-PRUNE-try2.json`). Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **Down is dead from the last chip in the Show details chip ladder** — seen once, 2026-10-01 (plan 78, Deck block 3a; evidence `workshop:test-evidence/plan78-DOC-SWEEP-01.json`). Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **After the screenshot picker closes, nothing holds the highlight until the next press** — seen once, 2026-10-01 (plan 78, Deck block 3a; evidence `workshop:test-evidence/plan78-DOC-SWEEP-01.json`). Unshelves on a new sighting.
- ★ `[reply]` `[watching]` **Strategy choice labels stayed English with the reply language set to Japanese** — seen once, on two tries, 2026-10-01 (plan 78, Deck block 3a; evidence `workshop:test-evidence/plan78-LANG-03.json`). Unshelves on a new sighting.
- ★ `[focus]` `[watching]` **With a game running, the dock's top measured the same as with none** — seen once, 2026-10-01 (plan 78, Deck block 3b): y 290 both ways, where the test setup had assumed about 262 with a game. Evidence `workshop:test-evidence/plan78-QA-FREE-PLAY-01-GAME-try3.json`. Unshelves on a new sighting.
- ★ `[platform]` `[watching]` **After a deploy, opening the plugin with the rig's own call failed three times before it worked** — seen once, 2026-10-01 (plan 78, Deck block 3b): two "could not reach CEF debugger" reads right after the deploy, then the QAM chord was sent but no pane appeared once. A tool note (also in [mcp-setup.md](../mcp-setup.md)). Evidence `workshop:test-evidence/plan78-P78-TALL-SECTION-LOOP-AFTER.json`. Unshelves on a new sighting.
- ★★ `[ui]` **Glance view: the answer alone, in big text** — shelved 2026-09-12: too much UI change, and not
  ready for it yet. Unshelves on the maintainer's word; the mockup is kept.
- ★★ `[chat]` `[watching]` **A chat that is still writing does not look busy from another chat** — moved to the watch list 2026-09-29; seen three times, then not reproduced in two clean sessions. Unshelves on a new sighting.
- ★★ `[chat]` `[focus]` `[watching]` **A chat opened with RB while a game runs is drawn as history, and Down dies on its question line** — moved to the watch list 2026-09-29; seen once, not seen again in plan 72; named in the release notes. Unshelves on a new sighting.
- ★★ `[focus]` `[watching]` **Walking Down while an answer is still arriving loses the ring** — moved to the watch list 2026-09-29; seen once in plan 70, not reproduced in three tries. Unshelves on a new sighting.
- ★★ `[ollama]` `[focus]` `[watching]` **A tap outside the AI models screen started the queued downloads and left the D-pad stuck in the Ollama tab** — moved to the watch list 2026-09-29; a touch report that the rig cannot reproduce. Unshelves on a new sighting.
- ★★★ `[KB]` **KB download Cancel, the Deck check** — shelved 2026-09-19 (D113). The download finishes in
  about a second, too fast to press Cancel in. Unshelves when a throttle or a slower test copy exists.
- ★★★ `[voice]` **Voices for the bundled characters** — shelved 2026-09-08 (D74). Unshelves after the
  character sweep, a legal check and the open licence call.
- ★★★ `[voice]` **Trained voices for the bundled characters** — shelved with the clip route 2026-09-08 (D74).
  Same legal gate, plus the plugin hosting voice files for the first time.
- ★★★ `[focus]` `[watching]` **The panel can get into a state where pressing Down stops half way and the Ask button is out of reach** — moved to the watch list 2026-09-29; most likely the same family as the D-pad trap fix in Verify (row P76-TRAP-FIX); plan 77's long play test decides it. 2026-09-29: plan 77's long play test was clean (24 of 24); still watched. Unshelves on a new sighting.
- ★★★★ `[voice]` **A voice for a custom character** — shelved with the bundled voices 2026-09-08 (D74). Same
  legal gate.
- ★★★★★ `[platform]` **Global quick-launch macro** — shelved 2026-09-19 (D113), the maintainer said drop it.
  Never run on hardware. Unshelves on the maintainer's word.

## From the old archive file

# Roadmap: shelved entries

Work that is parked on purpose, not dropped and not finished. Each one was moved out of
[the roadmap](../roadmap.md) so the live lists stay short; the roadmap keeps a one-line pointer to each
under its **Shelved** heading, saying what unshelves it.

Nothing here is cancelled. When a shelved entry comes back, move the whole block back into Bugs or
Features at its star position and drop its line from the roadmap's Shelved list.

---

- ★ `[platform]` `[shelved]` **In-IDE preview never gets past its loading screen** *— **OPEN, shelved 2026-09-11
  (D93): not a gate for anything.** On the maintainer's machine the preview stops on its loading screen and never
  moves past it; its command channel takes commands but never answers, and it produced no screenshot. Sorted with
  the other tooling in plan 51's docs phase. It unshelves when the preview loads the plugin on the maintainer's
  machine. [Plan](../planning/51-refactor-round-two.md).*

- ★★ `[ui]` `[shelved]` **Glance view: the answer alone, in big text** *— **OPEN, shelved 2026-09-12: too much UI change, and
  we're not ready for it yet, in the maintainer's own words.** Opening the menu from the popup would have shown only the
  answer, large, with the chips, the question box and the tab bar out of the way, so a person opens, reads and closes in a
  couple of seconds; B would return to the full panel. The mockup and the press list are kept in
  [plan 52 § 6](../../../bonsAI-workshop/planning/52-frame-features-second-look.md#6-glance-view-the-brief-and-the-mockup) and the design handoff
  folder, for when it comes back. [Plan](../../../bonsAI-workshop/planning/49-steam-frame-features.md) ·
  [Drawing](https://claude.ai/code/artifact/c48fb3e2-38ef-4c91-997c-c515353eec96).*

- ★★★ `[KB]` `[shelved]` **KB download Cancel, the Deck check** *— **VERIFY, shelved 2026-09-19 (D113).** The
  Cancel button itself is unchanged — the maintainer's word was to keep it. Shipped 2026-08-05. The download
  finishes in about a second on device, too fast to ever press Cancel in, so the check has nothing to run
  against today. Row **KB-CANCEL-01**. Unshelves when a throttle or a slower test copy exists.*

- ★★★ `[voice]` `[shelved]` **Voices for the bundled characters** *— **OPEN, shelved 2026-09-08 (D74): possible, but a legal check first.** Each
  bundled character would get a voice invented once on the maintainer's PC with OmniVoice, shipped as a five to ten second clip and
  read on the device by a small copying model. Shelved because a voice is not covered by fair use, every character here is voiced by a
  real actor, and "free" is not a defence under the newer AI-voice laws. Unshelving needs the character sweep, a legal check, and the
  open licence call. [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).*

- ★★★ `[voice]` `[shelved]` **Trained voices for the bundled characters** *— **OPEN, shelved with the clip route 2026-09-08 (D74).** The fallback
  if the copying model is too slow beside a game: a small trained voice file per character, about 60 MB, made once on the maintainer's
  PC from OmniVoice speech and downloaded on demand; the fastest way to read. Same legal gate as the clip route, plus the plugin
  hosting its own voice files for the first time. [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).*

- ★★★★ `[voice]` `[shelved]` **A voice for a custom character** *— **OPEN, shelved with the bundled voices 2026-09-08 (D74).** Type a name, press
  **Generate voice**, wait minutes once while the device invents a voice; from then on the small copying model reads that character in
  it. Needs OmniVoice on the device as an optional download of about one gigabyte, with the warning "minutes on a Steam Deck, seconds
  on a stronger machine"; no LAN server. Phase 0 is a half-day Deck test of the port. Waits on the same legal gate as the bundled
  voices. [Memo](../../../bonsAI-workshop/planning/42-read-aloud-feasibility.md).*

- ★★★★★ `[platform]` `[shelved]` **Global quick-launch macro** *— **VERIFY, shelved 2026-09-19 (D113): the
  maintainer said drop it.** Guide-chord docs live in [troubleshooting.md](../troubleshooting.md) § 5; the
  checklist was never run on hardware. It never ran on real hardware and now never will. Unshelves only on
  the maintainer's own word.*

- ★ `[KB]` `[watching]` `[shelved]` **With a game running, the meaning search once read about a second (1,070 ms, 2026-09-23)** — **OPEN, one
  sighting.** [Detail](../roadmap-details.md#kb-transparency-matches-what-the-model-got).
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **Down does not move the ring off an unrevealed spoiler block** — **OPEN, found 2026-09-04, did not reproduce
  2026-09-05.** With the ring on the hidden block, Down reported the press arriving and nothing moving. Retried today on a fresh
  Red Dead ending reply with a real hidden block on screen: **Down left it normally**, straight onto the branch picker's first
  button, and every stop on the walk was fully visible. So the hidden state does not trap on its own. Most likely the same
  underlying fault as the stuck panel below — both are a hop that dies only sometimes — and best closed with it rather than
  chased separately. Evidence `workshop:test-evidence/round35-spoiler-block-down-and-up.json`. **Next thing to try
  (2026-09-18):** the panel-trap entry below now has a known trigger, opening and closing Steam's own on-screen
  keyboard on the question box — worth trying on this hidden-block case too.
  **2026-09-28 (plan 76):** reproduced in a milder form. Each cover took one extra Down (the first did nothing, and the cover then
  sat 67% behind the tab bar), 2 of 2 runs; Up had none. Handed to lane 3. Evidence `workshop:test-evidence/plan76-S1.json`.
  **2026-09-28 (plan 76 lane 3, `3576846c`):** the milder form seen that night (each cover took one extra Down) has its cause
  found and fixed: a "this cover was already offered" flag was reset on every redraw. Checked by row **P76-WALK-COVERS**.
  Kept here, not moved to Verify: the original never-moves form was never reproduced, so it is not fully explained.
  **2026-09-29 (plan 76, block 3):** the walk through the covers now passes (row P76-WALK-COVERS, Done); no never-moves form seen.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **Down from the chat row once skipped the whole answer, after returning from Settings** — **OPEN, seen once
  2026-09-27 (plan 72).** Evidence `workshop:test-evidence/plan72-F-ROW.json` (notes).
  **2026-09-28 (plan 76):** not reproduced, 6 tries by two routes. Evidence `workshop:test-evidence/plan76-S8.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **In carousel style, Down can land on a chip slid mostly off screen** — **OPEN, sighting
  only — 3 measured re-tries did not reproduce it.** [Detail](../roadmap-details.md#flow-2b-bugs).
  **2026-09-28 (plan 76):** not reproduced, 4 tries. Evidence `workshop:test-evidence/plan76-S2.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **Three more one-off focus sightings from free play, 2026-09-26.**
  [Detail](../roadmap-details.md#flow-2b-bugs).
  **2026-09-28 (plan 76):** the accent-level one reproduced: after choosing an accent level nothing held the ring, and the first LB
  landed on "Show Developer tab" and did not switch tabs (`workshop:test-evidence/plan76-S3C.json`); going to a fix this session. The
  folded-turn one did not reproduce (`workshop:test-evidence/plan76-S3A.json`).
  **2026-09-29 (`1785aaaf`):** the accent-level one is fixed and proven on the Deck (row P76-ACCENT-RING, evidence
  `workshop:test-evidence/plan76-P76-ACCENT-RING.json`). The other two stay open.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **With details open, Down from "N earlier" jumps straight to the notes block** — **OPEN,
  found 2026-09-26 (plan 70, flow L6).** It skips over the newest turn's own Retry, question, answer and
  Hide details on the way down. [Detail](../roadmap-details.md#flow-l6-findings).
  **2026-09-28 (plan 76, build `39c17312`):** not reproduced. With one turn drawn under "87 earlier", Down visited Retry, the question, the answer parts, the branch buttons, Helpful, Hide details and the tabs in order. Evidence `workshop:test-evidence/plan76-P76-M-NEARLIER-DETAILS.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[layout]` `[watching]` `[shelved]` **A thin strip of the answer shows through below the game-context line at the bottom of the
  Main panel** — **OPEN, found on the Deck 2026-09-23.** Visible in
  `workshop:test-evidence/plan64-BYEYE-01-chat-row.png`, between the dock and Steam's own bottom bar.
  **Sighting, 2026-09-23:** seen again under the "Context: no active game detected" line. Evidence
  `workshop:test-evidence/plan64-BUSY-DOT-01-back_on_first_chat_22-20-07.png`.
  **Not reproduced 2026-09-27 (plan 72):** not seen with text behind the dock, `workshop:test-evidence/plan72-A8-BOTTOM-STRIP-READING.json`.
  **2026-09-28 (plan 76):** not reproduced on the Deck's own screen. Evidence `workshop:test-evidence/plan76-S6.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[layout]` `[watching]` `[shelved]` **The "What went wrong?" block once ended 14 pixels under the dock** — **OPEN, seen once 2026-09-27
  (plan 72, free play).** It passed in the planned check. Evidence `workshop:test-evidence/plan72-Z-FREEPLAY.json`.
  **2026-09-28 (plan 76):** not reproduced; the block ended 13 px above the dock. Evidence `workshop:test-evidence/plan76-S7.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[reply]` `[focus]` `[watching]` `[shelved]` **Two more sightings, 2026-09-26, not reproduced on purpose yet:** the chip ladder
  only lets Up leave one chip at a time (and once Down stuck on it, flow L7); two confidently wrong answers.
  [Detail](../roadmap-details.md#l3-and-2d-findings).
  **2026-09-28 (plan 76), the chip ladder one measured:** the ladder steps one chip per press both ways, 7 Ups for 7 chips, no dead
  press. Whether one chip per press is wrong is the maintainer's call. Evidence `workshop:test-evidence/plan76-S4.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★★ `[chat]` `[watching]` `[shelved]` **A chat that is still writing does not look busy from another chat** — **OPEN, found
  2026-09-18, seen three times, stays open — the maintainer's call.** Switch away from a chat that is
  still writing and nothing says so; the code looks right on paper. Two clean measured sessions since
  (2026-09-23 and 2026-09-26, 3 more tries) did not reproduce it, which is not enough to close a bug seen
  three times before. **New, unclear, the maintainer's call:** the other chat's own Ask button read
  greyed while the first was still writing, not "ready" as the row expects — which reading is actually
  right is open.
  [Detail](../roadmap-details.md#a-chat-that-is-still-writing-does-not-look-busy-from-another-chat).
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★★ `[chat]` `[focus]` `[watching]` `[shelved]` **A chat opened with RB while a game runs is drawn as history, and Down dies on its
  question line** — **OPEN, found 2026-09-26 (plan 70, flow L7).** Closing and reopening the panel fixes it.
  [Detail](../roadmap-details.md#flow-l7-findings).
  **Not reproduced 2026-09-27 (plan 72):** walked cleanly, `workshop:test-evidence/plan72-A7-GAME-ii.json`.
  **Not seen again 2026-09-27:** in none of plan 72's seven Deck blocks (plan 72 § 7).
  **The maintainer's call, 2026-09-27:** named in the 0.6.0 release notes (plan 72 § 8); watched, not chased.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★★ `[focus]` `[watching]` `[shelved]` **Walking Down while an answer is still arriving loses the ring** — **OPEN, found 2026-09-27
  (plan 70, flow L10).** It sticks on the first, half-visible answer part, then nothing has focus; fine on a
  finished answer. [Detail](../roadmap-details.md#flow-l10-findings).
  **Not reproduced 2026-09-27 (plan 72):** the ring was never lost, `workshop:test-evidence/plan72-A5-DOWN-WHILE-ARRIVING.json`.
  **2026-09-28 (plan 76):** not reproduced again, 2 tries. Evidence `workshop:test-evidence/plan76-S9.json`.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★★ `[ollama]` `[focus]` `[watching]` `[shelved]` **A tap outside the AI models screen started the queued downloads and left the
  D-pad stuck in the Ollama tab** — **OPEN, reported 2026-09-16, not reproduced.** The maintainer thinks a
  tap landed outside the screen instead of on Done; the queued models then started downloading and the
  D-pad could not move in the Ollama tab, as if the screen were still open. Read in the code but not proven
  on the device. Needs a reproduction with an empty download queue.
  [Detail](../roadmap-details.md#a-tap-outside-the-ai-models-screen-started-the-queued-downloads-and-left-the-d-pad-stuck-in-the-ollama-tab).
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★★★ `[focus]` `[watching]` `[shelved]` **The panel can get into a state where pressing Down stops half way and the Ask button is
  out of reach** — **OPEN, found 2026-09-05, stays open — the maintainer's call.** Usually only a full
  loader restart clears it; closing and reopening Quick Access cleared one flow-R occurrence too, this
  time from a chip filling the question box. Still sighted 2026-09-26; a careful reading the same night
  did not reproduce the chip route (0 of 6). [Detail](../roadmap-details.md#the-panel-stops-half-way-down-and-the-ask-button-is-out-of-reach).
  **Not reproduced 2026-09-27 (plan 72):** 0 of 3 with the keyboard trigger, `workshop:test-evidence/plan72-A1-STUCK-KEYBOARD-try1.json` (and try2, try3).
  **Not seen again 2026-09-27:** in none of plan 72's seven Deck blocks (plan 72 § 7).
  **The maintainer's call, 2026-09-27:** named in the 0.6.0 release notes (plan 72 § 8); watched, not chased.
  **2026-09-28 (plan 76):** the Fallout 4 entry (now in Verify) has a new sighting of the same family, with a likely trigger.
  **2026-09-29 (plan 76, Deck block 2c):** the Fallout 4 entry (now in Verify) reproduced it on purpose, twice; same family.
  **2026-09-29 (plan 76, block 3):** the Fallout 4 entry (now in Verify) now has the measurement: the split follows whether the panel's window has focus.
  **2026-09-29 (plan 76, Deck block 4):** the Fallout 4 entry, now in Verify › Bugs as fixed, may be this same family (not proven). Its fix passed 6 of 6 reopens with a game running; see row **P76-TRAP-FIX**. Whether this entry stays open is the maintainer's call.
  **2026-09-29 (plan 77):** the long play test was clean (24 of 24 reopens); still watched.
  **Moved to the watch list 2026-09-29 (the maintainer's call, plan 77):** one-off sighting, kept as it was. Unshelves on a new sighting.

- ★ `[focus]` `[watching]` `[shelved]` **A Down press left a long answer section 22% visible behind the tab bar, and a Down in the chip ladder left it 67% visible behind the Ask bar's icon** *— **OPEN, seen once each 2026-09-30 (plan 77, Deck block 4, build `7d84ee3b`).** During the free-play walk, one Down press stalled twice on a long answer section that sat 22% visible behind the tab bar, then moved on with the next Down; and the first Down in the chip ladder left it 67% visible, covered by the Ask bar's corner icon. Neither is one of the two known false alarms. Not reproduced on purpose. Evidence `workshop:test-evidence/plan77-QA-FREE-PLAY-01.json`.* Moved to the watch list 2026-09-30 (the maintainer's call, plan 77): unshelves on a new sighting.

## Watched sightings moved out 2026-11-14 (plan 104 sweep K0)

The oldest watched sightings, moved word for word out of roadmap-shelved.md to make room. Each was seen once or twice in September 2026 and never reproduced. Each comes back to the live list on a new sighting.

- ★ `[focus]` `[watching]` **Down does not move the ring off an unrevealed spoiler block** — seen once, 2026-09-04, never
  reproduced. The milder form (each cover took one extra Down) is fixed and passed on the Deck: row P76-WALK-COVERS.
  Evidence `workshop:test-evidence/round35-spoiler-block-down-and-up.json`.
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **Down from the chat row once skipped the whole answer, after returning from Settings** — seen
  once, 2026-09-27; not reproduced in six tries. Evidence `workshop:test-evidence/plan72-F-ROW.json`, `workshop:test-evidence/plan76-S8.json`.
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **Three more one-off focus sightings from free play, 2026-09-26** — the accent-level one is
  fixed and passed on the Deck (row P76-ACCENT-RING). The other two did not reproduce (`plan76-S3A.json` for the folded turn).
  What the two were is in [Detail](../roadmap-details.md#flow-2b-bugs).
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **With details open, Down from "N earlier" jumps straight to the notes block** — seen once,
  2026-09-26. Not reproduced: it visited every stop in order. Evidence `workshop:test-evidence/plan76-P76-M-NEARLIER-DETAILS.json`.
  Unshelves when: a new sighting.

- ★ `[layout]` `[watching]` **A thin strip of the answer shows through below the game-context line at the bottom of the Main panel**
  — seen twice, 2026-09-23 (picture `workshop:test-evidence/plan64-BYEYE-01-chat-row.png`); not seen since
  (`plan72-A8-BOTTOM-STRIP-READING.json`, `plan76-S6.json`).
  Unshelves when: a new sighting.

- ★ `[layout]` `[watching]` **The "What went wrong?" block once ended 14 pixels under the dock** — seen once, 2026-09-27;
  on 2026-09-28 it ended 13 px above the dock. Evidence `workshop:test-evidence/plan72-Z-FREEPLAY.json`, `workshop:test-evidence/plan76-S7.json`.
  Unshelves when: a new sighting.

- ★ `[reply]` `[focus]` `[watching]` **Two more sightings, 2026-09-26 (the chip ladder and two wrong answers)** — the chip
  ladder steps one chip per press both ways (7 Ups for 7 chips, `plan76-S4.json`). Whether one chip per press is right is
  the maintainer's call: no decision recorded. The two wrong answers did not reproduce.
  Unshelves when: a new sighting.

- ★★ `[chat]` `[focus]` `[watching]` **A chat opened with RB while a game runs is drawn as history, and Down dies on its question line** —
  seen once, 2026-09-26. Closing and reopening the panel fixes it. Not reproduced since; named in the 0.6.0 release notes.
  Evidence `workshop:test-evidence/plan72-A7-GAME-ii.json`.
  Unshelves when: a new sighting.

- ★★ `[focus]` `[watching]` **Walking Down while an answer is still arriving loses the ring** — seen once, 2026-09-27
  (it stuck on the first half-visible answer part, then nothing had focus). Not reproduced in three tries. Evidence
  `workshop:test-evidence/plan72-A5-DOWN-WHILE-ARRIVING.json`, `workshop:test-evidence/plan76-S9.json`.
  Unshelves when: a new sighting.

## Watched sightings moved out 2026-11-17 (plan 106 sweep K0)

Seven watched sightings from 2026-09-30 to 2026-10-12, moved word for word out of roadmap-shelved.md to make room for the four items the maintainer shelved on 2026-11-17 (D143). Each comes back to the live list on a new sighting.

- ★ `[focus]` `[watching]` **After the screenshot picker closes, nothing holds the highlight until the next press** — seen
  once, 2026-10-01 (plan 78, block 3a). Evidence `workshop:test-evidence/plan78-DOC-SWEEP-01.json`.
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **Down is dead from the last chip in the Show details chip ladder** — seen once, 2026-10-01
  (plan 78, Deck block 3a). Evidence `workshop:test-evidence/plan78-DOC-SWEEP-01.json`.
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **In carousel style, Down can land on a chip slid mostly off screen** — one sighting; seven tries
  since did not reproduce it. Evidence `workshop:test-evidence/plan76-S2.json`. [Detail](../roadmap-details.md#flow-2b-bugs).
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **LB and RB do nothing while the ring is on Decky's back arrow** — seen once, 2026-10-03 (plan 81, Deck block 6). No evidence file.
  **2026-10-09 (plan 84 step 6):** the chat's name now shares Decky's row with the arrow. On the Deck's own screen LB on the chat's name switched tabs (it went to About and put the ring on the tab bar). The arrow itself was not re-checked, so this stays on the watch list. Evidence `workshop:test-evidence/plan84-STEP6-DECK.json` (row P84-RING-01).
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **A Down press left a long answer section 22% visible behind the tab bar, and a Down in the chip
  ladder left it 67% visible behind the Ask bar's icon** — each seen once, 2026-09-30, not reproduced on purpose.
  Evidence `workshop:test-evidence/plan77-QA-FREE-PLAY-01.json`.
  Unshelves when: a new sighting.

- ★ `[focus]` `[watching]` **After a tab switch onto About or Search, Steam puts the ring inside the tab, not on the tab bar** — seen on the Deck's own screen 2026-10-12 (plan 92), recorded as a quirk, not judged a bug; the session owner's call is that it is Steam's normal behaviour for a shoulder switch. Word for word: [Detail](roadmap-trimmed-2026-10-roadmap-details.md#plan-98-sweep-4-notes-moved-from-the-shelved-roadmap-2026-10-24).
  Unshelves when: a new sighting, or the maintainer wants the ring on the bar after every switch.

- ★ `[focus]` `[watching]` **In the AI models box, the first Left on Advanced right after the box opened did nothing** — seen once, 2026-10-12 (plan 92 second night, build `b8d9575f`); every later Left from Advanced worked. Possibly the first press after the box opens is lost. Evidence `workshop:test-evidence/plan92-P92-MODELS-BESIDE-try2.json`.
  Unshelves when: a new sighting.
