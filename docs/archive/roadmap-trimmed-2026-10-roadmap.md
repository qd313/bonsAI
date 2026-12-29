# Roadmap: text trimmed on 2026-10-03 (plan 80, step 4)

> Links in this file into the roadmap may be stale: the roadmap was split and trimmed on 2026-10-03 (plan 80). Current files: [roadmap.md](../roadmap.md), [roadmap-kb.md](../roadmap-kb.md), [roadmap-shelved.md](../roadmap-shelved.md).

This file holds text trimmed from [roadmap.md](../roadmap.md) on 2026-10-03 by plan 80 step 4. Links in it may be stale. Each block is word for word as it stood in the roadmap, grouped under the section and entry it came from. The roadmap's own new text replaced these.

## From: Header

### > Trim task, done 2026-09-15: the roadmap's earlier trims and what was left are 

> Trim task, done 2026-09-15: the roadmap's earlier trims and what was left are written up in [roadmap-details.md](../roadmap-details.md#roadmap-clean-up-task-trim-this-file-done-2026-09-15).

### Open bugs, work fixed but not yet confirmed on the Deck, planned features, parke

Open bugs, work fixed but not yet confirmed on the Deck, planned features, parked work, and what shipped for v0.5.0. Five
lists plus one section for the knowledge base, each sorted from one star to six.

### Knowledge base and RAG, all in one place:

- **Knowledge base and RAG, all in one place:** [its own section](#knowledge-base-and-rag) — bugs, owed checks, next steps
  and the calls waiting on the maintainer, with [a status report](../planning/37-rag-status-report.md) kept in step with it.

### Long notes for open items:

- **Long notes for open items:** [roadmap-details.md](../roadmap-details.md)

### Shipped features, full detail:

- **Shipped features, full detail:** [archive/roadmap-completed.md](roadmap-completed.md) · **Fixed bugs, full detail:** [archive/roadmap-bugs-fixed.md](roadmap-bugs-fixed.md)

### Parked work, full detail:

- **Parked work, full detail:** [archive/roadmap-shelved.md](roadmap-shelved.md) — one line each in [Shelved](#shelved).

### What shipped for v0.5.0, one line each:

- **What shipped for v0.5.0, one line each:** moved out to its own file to keep this one small — [archive/roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md).

### Maintainer decisions (D1 onward):

- **Maintainer decisions (D1 onward):** [audit/maintainer-decisions-locked.md](../audit/maintainer-decisions-locked.md)

### QA rows and device evidence:

- **QA rows and device evidence:** [testing.md](../testing.md), [testing-manual.md](../testing-manual.md) · **Release notes:** [CHANGELOG.md](../../CHANGELOG.md)

### Checks only the maintainer can do

- **Checks only the maintainer can do** — the standing list, kept as a tickable page:
  [Twelve Checks Only You Can Do](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4).
  Anything a session finds that needs their eyes or their fingers is added there, not left in a chat.

## From: House rules for this file

### An entry is at most five lines

1. **An entry is at most five lines**, in plain language, and says what a user would notice. Anything longer goes to
   [roadmap-details.md](../roadmap-details.md) (open) or [archive/](.) (finished) and is linked, never deleted.
2. **Three lists for live work: [Bugs](#bugs), [Features](#features), [Verify](#verify)** — except knowledge-base work,
   which keeps its bugs, owed checks and plans together in [Knowledge base and RAG](#knowledge-base-and-rag). A new entry goes
   straight into the right list at its star position (ascending; within a star band by tag, then by title) with a tag. Do not
   add sub-headings beyond Verify's own **Bugs** / **Features** split and the knowledge-base section's own lists.
3. **Status words in Bugs and Features:** **OPEN** (nothing built) · **PARTIAL** (some of it built) · **ACCEPTED** (the
   maintainer chose to live with it). Nothing else — as soon as something is fixed and unit-tested, it moves to **Verify**
   rather than taking a fourth status word.
4. **When code lands that fixes a Bugs entry or ships a Features entry, but a Deck check is still owed:** move the entry, in
   the same commit, out of Bugs or Features and into Verify's matching sub-list (name the QA row). **When the Deck check
   passes:** move it again, same-commit, into [Done](#done-for-v050) as one line, with the full entry going to the matching
   archive file. Never leave a finished item sitting in Bugs or Features, and never mark one with a strike-through.
5. **Stars** are effort and risk on the GTA scale: `★` easiest … `★★★★★` very high; `★★★★★★` extreme scope.
6. **Tags:** `[ask]` Ask bar and input · `[chat]` chat slots · `[chips]` preset chips · `[docs]` the documents themselves ·
   `[focus]` D-pad and focus ring · `[KB]` knowledge base · `[layout]` Main tab layout and vertical space ·
   `[ollama]` models and routing · `[perms]` permissions · `[platform]` build, deploy, tooling, upstream · `[QA]` testing ·
   `[reply]` the answer itself · `[tabs]` the tab bar · `[ui]` everything else on screen · `[voice]` voice.
7. **Parked work lives in [Shelved](#shelved)**, not in Bugs or Features: one line saying what unshelves it, with the
   full entry in [archive/roadmap-shelved.md](roadmap-shelved.md). Move the whole block back when it restarts.

### Every Main-tab UI change also owes the free-play sweep

**Every Main-tab UI change also owes the free-play sweep** (standing row **QA-FREE-PLAY-01** in
[testing-manual.md](../testing-manual.md)): walk the pane like a user and require every focused stop to also be visible.

### Maintainer note (2026-09-05, helpers updated 2026-09-28): pick the model before you pick up an item.

**Maintainer note (2026-09-05, helpers updated 2026-09-28): pick the model before you pick up an item.** Helpers run
on Sonnet 5.5: high by default, medium only when the fix is mechanical · ★★★–★★★★ Opus xhigh plans and lands · ★★★★★+
Fable max plans only, Sonnet high helpers build, Opus xhigh lands · `[focus]` `[layout]` `[ui]` measure on the Deck
first, then Opus xhigh, never a lane without the measurement · docs and bookkeeping the bookkeeper on Sonnet medium. The full policy — the bookkeeper guard, the escalation rule,
the Haiku trial — is in [AGENTS.md § 3](../../AGENTS.md), the evidence in
[planning/33-model-routing.md](../planning/33-model-routing.md). A prompt-time hook gives a gentle heads-up when a session
starts work outside this.

## From: Bugs

### The walk check calls a stop hidden when a corner icon merely overlaps its box

- ★ `[QA]` **The walk check calls a stop hidden when a corner icon merely overlaps its box** — **OPEN,
  measured on the Deck 2026-09-21.** It judges a stop by sampling its rectangle, so the question row and the
  last answer section always read part-hidden behind the Retry and Copy icons — though the words clear those
  icons by design. Measured: the question's text starts 6px past the Retry icon's edge; the answer's last
  line clears the Copy icon and only its line spacing touches it. Two entries were filed on this and withdrawn
  the same night, and the question-row entry has now been opened and closed twice on it. Until the check reads
  text rather than boxes, measure the text before filing. Evidence
  `workshop:test-evidence/plan63-CORNER-ICON-COVERAGE-01.json`.
  **2026-10-01 (plan 78):** the answer's last line overlapped the Copy icon by 7 by 3 px. Full note: [roadmap-details.md](../roadmap-details.md#the-walk-check-calls-a-stop-hidden-when-a-corner-icon-merely-overlaps-its-box).

### Steam's own scroll keeps a top margin even for a stop already on screen, which the test setup does not model

- ★ `[focus]` **Steam's own scroll keeps a top margin even for a stop already on screen, which the test setup does not model** — **OPEN, found 2026-09-30 in the test setup (plan 78 helper D), not seen on the Deck.**
  On the Deck a cover the walk placed at y 104 ended at y 204. No player-visible fault is known; this is a note so the next walk fix knows. Found while fixing the extra Down press (`84cc0029`).

### Walking Up can land on a section taller than the screen with only a sliver of it showing at the top

- ★ `[focus]` **Walking Up can land on a section taller than the screen with only a sliver of it showing at the top** — **OPEN, found 2026-09-30 in the test setup (plan 78 helper D), not seen on the Deck.**
  Only 1 to 8 px of the section shows at the top. It passes the "bottom edge showing" rule but looks poor. The fix would be where an Up landing on a tall section is settled. Found while fixing the extra Down press (`84cc0029`).

### The plugin's own claim of the ring when the panel reopens may not run after a switch between Quick Access tabs

- ★ `[focus]` **The plugin's own claim of the ring when the panel reopens may not run after a switch between Quick Access tabs** — **OPEN, found 2026-10-02 while fixing the trap (plan 79); needs a Deck check before anything is built.**
  Not seen on the Deck yet, so it is only a suspicion from reading the code. No evidence file.

### An underlined game word's own tooltip can cover the word itself

- ★ `[focus]` **An underlined game word's own tooltip can cover the word itself** — **OPEN, seen on the Deck 2026-10-02 (plan 79, build `49fc8894`, Deep Rock Galactic: Survivor running).**
  Walking Down, the second underlined word was a stop with only 33 percent of it showing, because a tooltip box was drawn over it; the first word showed whole. Not seen going Up. No fix has landed yet. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-WORDS.json`.

### The step that lifts a control clear of the dock moves it about 80 px too far

- ★ `[layout]` **The step that lifts a control clear of the dock moves it about 80 px too far** — **OPEN, measured 2026-10-01 (plan 78 helper D).**
  The choices and Helpful under an answer land at y 172 to 204 with the dock at 290. Harmless for anything under about 116 px tall; answer sections are exempt since `b417c271`. The cure is to take Steam's 80 px out of the lift's margin and re-measure every landing below an answer. For after the release. Evidence `workshop:test-evidence/plan78-P78-DOWN-SHORT-SECTION.json`.

### While an answer arrives, the start of a sentence that ends up behind a spoiler cover can be read for about a s

- ★ `[reply]` **While an answer arrives, the start of a sentence that ends up behind a spoiler cover can be read for about a second** — **OPEN, seen 2026-10-01 on the Deck (plan 78, Deck block 3a), a note.**
  The words shown held no protected name; the name itself arrived after the words were hidden. Not known whether it was always so; one 250 ms read in the same answer also showed the live text 66 letters shorter and then back. Evidence `workshop:test-evidence/plan78-P78-BORROWED-RUNNING-GAME.json`.

### After the release: the AI's own instructions write the hidden-block label in the odd shape

- ★ `[reply]` **After the release: the AI's own instructions write the hidden-block label in the odd shape** — **OPEN, from plan 78 (helper N).** Six places in the instructions show the label between two sets of backticks (`ollama_prompts.py` line 483; `strategy_spoiler_policy.py` lines 138, 149, 160, 164, 271), the likely reason a small model copies it.
  Rewording them waits for the maintainer's call (plan 78, question 13) and a before-and-after count of covers.

### After the release: two clean-ups behind the scenes

- ★ `[platform]` **After the release: two clean-ups behind the scenes** — **OPEN, from plan 72.** The step that runs
  after an answer may hold other stale copies (it broke the chips, and once the Strategy checklist): read it through.
  The old live-line trimming code is now unused except by its tests and the Show reasoning tidy: remove it.
  **2026-09-30 (plan 78 helper G):** the read-through is done; its real findings are fixed (Verify). Full note: [roadmap-details-closed.md](roadmap-details-closed.md#after-the-release-two-clean-ups-behind-the-scenes).

### A plugin reload while a game is running can put Steam's Home screen in front of the game

- ★ `[platform]` **A plugin reload while a game is running can put Steam's Home screen in front of the game** — **OPEN, found 2026-09-28
  (plan 75).** Seen twice: once the game came back through the Steam menu (`workshop:test-evidence/plan38-M1-deck.json`); once it never
  showed a window and Steam's menu could not close it (`workshop:test-evidence/t75-feature-F1-REAL-POPUP.json`).
  **Sighting 2026-09-29 (plan 77, block 1a):** after a reload the game was behind Steam's home page; one A on Resume brought it back.

### B on the "Clear all plugin data?" box also takes the panel from Settings back to Main

- ★ `[ui]` **B on the "Clear all plugin data?" box also takes the panel from Settings back to Main** — **OPEN, seen on the Deck 2026-10-02 (plan 79, build `c98f749e`).**
  The box closed as wanted, nothing was cleared and the settings file was unchanged, but the plugin was then on the Main tab with the ring on "Main tab". Only the Settings run recorded it; the Clear cache box and the big-download box closed without leaving their tab. No fix has landed yet. Evidence `workshop:test-evidence/plan79-P79-SETTINGS-CLEAR-BOXES.json`.

### A faded ghost of the tab bar is left drawn over the chip row after touching the screen

- ★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** —
  **OPEN, back from Verify 2026-09-23: failed by hand, found by the maintainer (build `a224fb6`), after the
  Deck work ended.** After Show details → Session, both tab bars stayed drawn at once — the small "MAIN" bar
  and the big icon bar under it. Touch scrolling did not close the big one; the first D-pad move did.
  Recording `recordings/DeckRecord_20260923_235526_game.mkv` (11 seconds, every frame shows both bars) —
  this recording lives only on the maintainer's own computer; the recordings folder is not saved with the
  project. Row **TAB-BAR-GHOST-01**. The session's guess: closing a Decky popup rebuilds the plugin, and
  the highlight lands on the top bar, which then opens. Needs a Deck walk with the focus recorder before any
  fix.
  **2026-09-29 (plan 77):** the D-pad half did not reproduce. Only the touch half is left; it is on the maintainer's checks page (plan 77).
  Older note: [details](../roadmap-details.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).

### Focus ring styling is inconsistent

- ★★ `[focus]` **Focus ring styling is inconsistent** between plugin controls and Steam's own — **PARTIAL.** Modal scoping shipped; a
  blanket rule was tried and reverted in favour of Steam's native outline. [Detail](../roadmap-details.md#small-and-cosmetic-as-filed).

### Up from the answer bubble, with Steam's ring on the whole answer, scrolls the whole answer instead of moving t

- ★★ `[focus]` **Up from the answer bubble, with Steam's ring on the whole answer, scrolls the whole answer instead of moving the ring** — **OPEN, found 2026-10-02 while fixing the trap (plan 79); not a trap, since the press does something.**
  Not fixed. No evidence file; seen in the test setup's walk, not on the Deck.

### The chat summary card appears behind the dock until Down is pressed

- ★★★ `[layout]` **The chat summary card appears behind the dock until Down is pressed** — **PARTIAL, found
  2026-09-25 (plan 68). Accepted as is for 0.6.0 (the maintainer, 2026-09-27).**
  [Detail](../roadmap-details.md#the-chat-summary-card-appears-behind-the-dock-until-down-is-pressed); two older notes moved there 2026-10-01.
  **2026-09-27 (plan 72, `01127c79`, `5dbb9bff`):** two more tries FAILED the same way, `workshop:test-evidence/plan72-F7-SUMUP.json`,
  `plan72-F8-SUMUP.json`: Steam keeps the ring on the greyed "Sum up again". **The maintainer's call: leave it as is for 0.6.0** —
  the card shows itself and one Down reaches it; named in the release notes (plan 72 § 8). After the release: finish the
  hand-off or take the tries out of the code (they do no harm).

### Some saved answers have a hidden block's markers written twice, cause unknown

- ★★★ `[reply]` **Some saved answers have a hidden block's markers written twice, cause unknown** — **PARTIAL,
  found 2026-09-25 (plan 68).** The chat memory now copes with the doubling (`6843f8e1`), but why it happens
  has not been found. Deck check owed.
  [Detail](../roadmap-details.md#some-saved-answers-have-a-hidden-blocks-markers-written-twice-cause-unknown).
  **2026-09-30 (plan 77):** the guards PASSED on the Deck; cause unproven, so PARTIAL. Full note: [roadmap-details.md](../roadmap-details.md#some-saved-answers-have-a-hidden-blocks-markers-written-twice-cause-unknown).

## From: Features

### Intent packs later review

- ★ `[ask]` **Intent packs later review** — **OPEN.** Decide whether the quiet intent-pack search aliases are deleted, left quiet, or
  revived under Developer. Not in scope: re-shipping Proton journal inject without a redesign. **New evidence 2026-09-06 (D79):**
  the bundled Deck basics list ships switched on and is the *only* reason a whole sentence ever matches a setting — its 88 words
  match when your sentence contains one of them, so *can you help me with performance* returns three results. The maintainer folded
  that finding into this entry. [Detail](archive/45-settings-shortcut-card.md#5-two-things-about-the-search-that-are-not-obvious).

### Two small build-setup tidy-ups left, deferred on purpose in 2026-08

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24 when it was archived.**
  Nothing a person would notice. **Done 2026-10-02 (plan 79):** the version file is written only when it really changes (`b4e838a2`, `49fc8894`), so `npm test` and `npm run build` no longer leave the tree dirty; and the old `pnpm.peerDependencyRules` block is gone from `package.json` (`f3541fd1`).
  **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json` (the workflow repeats it by hand today), and move `packages/bonsai-mcp` off npm so the repo uses one package manager. Both need a GitHub run to prove, which a session cannot make (plan 79, question 13). [Plan § 5](archive/24-track-a-ci-baseline.md).

### A leftover piece of state from the deleted settings-card keyboard marker

- ★ `[ui]` **A leftover piece of state from the deleted settings-card keyboard marker** — **OPEN, found
  2026-09-16 while landing the settings card's real D-pad wiring.** The plugin's main file still keeps a
  `selectedIndex` value that only the old fake on-screen marker ever read, and two other files still pass it
  through even though nothing acts on it any more. Nothing a person notices; removing it touches three files
  (`src/index.tsx`, `src/components/MainTab.tsx`, `src/features/plugin-shell/tabs/useMainTabPayload.tsx`).

### A quiet cue that a cut question can be opened

- ★★ `[chat]` **A quiet cue that a cut question can be opened** — **OPEN, filed 2026-09-05 by the maintainer.** When the ring lands on
  a question bubble that has been cut short, nothing on screen says the rest is there. Chosen 2026-09-05 from four drawn options: the
  text fades out at the right-hand edge instead of ending in three dots, only while the ring is on it, nothing for a finger. Nothing
  is added and nothing shifts. The same fade already sits in the stylesheet with no user, written for cut-off answer bubbles.
  One check owed first: the question bubble turns its own outline off and gets no ring rule, so look on the Deck at what focus shows.

### First-run ghost "New chat" label at the create position

- ★★ `[chat]` **First-run ghost "New chat" label at the create position** — **OPEN, parked by decision.** The create position is the
  literal `[+]`, re-confirmed on board 8f and again in the v3 rows. Reopen that decision before building it.
  [Detail](../roadmap-details.md#first-run-ghost-new-chat-label).

### The four chip styles still differ in small ways, and share no drawing code

- ★★ `[chips]` **The four chip styles still differ in small ways, and share no drawing code** — **OPEN, held until after the release (plan 78 helper F; the maintainer's call, D121 item 10).**
  What still differs: what restarts them after an answer, how long each waits after the highlight leaves the row, how many recent chips each avoids, and how each first appears. Folding them into one shared engine is a reshaping of code, so it waits.

### Headline first: every answer opens with one line that stands alone

- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **OPEN, filed
  2026-09-08. Not yet (D99, 2026-09-12): it waits for its own go.** The model would open every answer with
  one short sentence that carries the point and gives nothing away. **The 2026-09-12 count:** only 2 of 10
  answers already opened that way and 0 of 10 gave anything away — by the maintainer's own rule that means
  build it, but they read the count and said not yet. [Detail](../roadmap-details.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).

### Should a streamed answer keep its layout when it finishes?

- ★★ `[reply]` **Should a streamed answer keep its layout when it finishes?** — **OPEN, a decision, carried over
  2026-09-24 from plan 05 when it was archived.** Plan 05 called this "the one design question worth deciding
  soon" on 2026-08-07 (its P6): today an answer is laid out one way while it arrives and re-laid out when it
  finishes, and two ways of drawing it can drift apart. Written before September's reply changes: check today's
  code first, it may be moot. Touches [plan 69](planning/69-streamed-answers-scramble.md). [P6](archive/05-token-streaming-review.md).

### Which bundled characters copy a real person

- ★★ `[reply]` **Which bundled characters copy a real person** — **OPEN, filed 2026-09-08 (D74); the gate for the shelved character
  voices.** All 31 characters in the picker are named characters from games or TV, each voiced by a real actor, and one is a living
  comedian's own persona. A written sweep, one line per character: who owns the character, whose voice it is, and whether a voice for
  it could be made as a type rather than a copy. Text roleplay sits on the first layer today; any voice would sit on all of them. No
  code; a document the legal check reads. [Memo](planning/42-read-aloud-feasibility.md).
  **Not needed for 0.6.0 (2026-09-27, plan 72):** the characters are text only (a name and a letter, no pictures or voices), and
  the same list shipped in 0.4.9. Still the gate before any character gets a voice.

### Spoilers by voice

- ★★ `[voice]` **Spoilers by voice** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12, still waits on Voice
  follow-ups.** When a spoken answer reaches a hidden spoiler it says "there is a spoiler here, say go on to hear it" and waits;
  "go on" unhides and reads it, anything else skips it. The block on screen unhides with the spoken one, so the two never
  disagree. The Deck alone is enough to test. [Plan](planning/49-steam-frame-features.md).

### Voice follow-ups

- ★★ `[voice]` **Voice follow-ups** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12.** For a few seconds after a spoken
  answer ends, the mic listens for a handful of words: again, go on, stop, next tip. No wake word needed, since the mic opens only
  in that window and closes on silence. The words a person needs when they cannot reach the Deck or scroll. The Deck alone is
  enough to test. **The maintainer set the exact shape 2026-09-11:** a short rising tone when the mic opens right after a spoken
  answer, the mic keeps listening as long as it hears something, and a short falling tone when it closes. Four words: again, go
  on, stop, next. One setting, off by default. The middle position of the Voice replies setting (D99) is the signal this
  hangs off: an answer to a spoken question is read out, then the mic reopens. [Plan](planning/49-steam-frame-features.md) ·
  [Second look § 3](planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words).

### Give the reclaimed height to the transcript

- ★★★ `[layout]` **Give the reclaimed height to the transcript** — **OPEN, measured 2026-09-16 on the Deck's
  built-in screen, no single cause, not built in plan 56.** The panel is only 454 pixels tall on the Deck's
  own screen, not the 696 every earlier number assumed, so even a two-turn chat overflows it and a person
  sees about three lines of chat. Fixed rows take 311 of the 454 pixels before any chat starts. Getting more
  room means shrinking or hiding one of those rows — a design call for the maintainer. [Detail](../roadmap-details.md#give-the-reclaimed-height-to-the-transcript).

### Dynamic keep-alive / smart unload

- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **OPEN, research spike.** Hold models loaded, or unload when a game takes
  focus on the Deck APU? The spike decides go or no-go; no production unload before it.
  [Detail](../roadmap-details.md#ask--reply-items-with-short-entries-as-filed).

### Per-mode latency timeouts

- ★★★ `[ollama]` **Per-mode latency timeouts** — **OPEN, weighed and deliberately not built 2026-09-05.** Separate warning and
  give-up values per Ask mode. It was the sixth candidate in round 36 and was dropped on purpose, said in advance rather than
  discovered late: it is the largest of that set — the two existing values already run through sixteen files each and going per mode
  triples them — and the least of them for a person, since it changes when a warning appears rather than what the plugin can do.

### What bonsAI costs a running game

- ★★★ `[ollama]` **What bonsAI costs a running game** — **OPEN, asked for 2026-09-20 and measured the same day.** Writing an
  answer takes about a third of the frame rate: God of War ran 31 frames a second on its own, 20 while an answer was written,
  and 31 again afterwards. It goes both ways — the answer itself drops to about a third of its usual speed. Memory is the other
  half: with that game running the Deck had 206 MB spare before the model loaded. **Giving the model more room costs nothing in
  frames**, so the real questions are what to reserve and whether to say plainly what a question costs. Pairs with keep-alive.
  Older dated notes (2026-09-26 and 2026-09-27, the 30 frames a second target and the partial measurement): [roadmap-details.md](../roadmap-details.md#what-bonsai-costs-a-running-game).
  **2026-09-29 (plan 76, block 3):** with Deep Rock Galactic: Survivor on its title screen, the panel's median while an answer arrived was
  84.5 frames a second (thinking 90, idle 87.5). Title screen only; a mission running was not tried. Evidence `workshop:test-evidence/plan76-SCR-10-try2.json`.

### bonsAI's own icon in the Quick Access Menu

- ★★★ `[platform]` **bonsAI's own icon in the Quick Access Menu** — **OPEN, re-planned 2026-09-23, was ★★★★★★.** The
  free plugin Quick Tab already pins any Decky plugin as its own menu icon, so the wait on Decky's team is over. Left for
  bonsAI: a Deck test, then small fixes. Read from the code, not yet seen: in its own tab the reply-ready notice pops up
  while you are looking at the answer, and tapping it opens Decky instead. Questions answered; the Deck test is next.
  [Plan 66](../planning/66-quick-tab-own-menu-icon.md).

### The Spy opens as somebody else

- ★★★ `[reply]` **The Spy opens as somebody else** — **OPEN, split off 2026-09-15 (D105).** On a random chance his first message
  introduces him as a different character from the list and he keeps it up. A character has no first message today, so this
  needs a greeting feature first and is its own job, not a line of prompt text. Decide before building: how often, whether the
  picker still shows Spy while he claims otherwise, and how the reveal reads when the person thought they had picked someone
  honest.

### Terse mode: Speed answers in three lines

- ★★★ `[reply]` **Terse mode: Speed answers in three lines** — **OPEN, planned 2026-08-29, nothing built.** A toggle beside the
  reply-style slider, off by default, capping a Speed answer at three lines. It overrides the slider and the character; destructive
  warnings and the depth phrases escape it. The real work is widening the branch picker (D40). **TERSE-01** passes at 8 of 10.
  [Detail](../roadmap-details.md#terse-mode-speed-answers-in-three-lines).

### Adjustable text size in Settings

- ★★★ `[ui]` **Adjustable text size in Settings** — **OPEN.** `uiScalePx()` already runs through the stylesheet; the work is exposing it,
  deciding what must not scale (icons, the 300px column), and paying the settings plumbing. [Detail](../roadmap-details.md#adjustable-text-size-in-settings).

### Full-quality reading from a LAN PC

- ★★★ `[voice]` **Full-quality reading from a LAN PC** — **OPEN, deliberately not built 2026-09-08 (D74); reopened only if the
  local port fails its Deck test.** For a person whose Ollama already runs on a PC in the house, that PC could also run OmniVoice as
  a speech server and read every answer in the full character voice, five to forty times faster than real time on its graphics card.
  Not offline, so never the default. Dropped on purpose, said in advance: a speech server is a second program on the person's PC with
  its own heavy install and an address to paste into Settings, the most setup the plugin has ever asked of anyone, and the one-time
  voice step it would speed up is a wait of minutes on a Deck and seconds on anything stronger. The entry stays so the reason is on
  record. [Memo](planning/42-read-aloud-feasibility.md).

### Headset mode

- ★★★ `[voice]` **Headset mode** — **OPEN, filed 2026-09-08; waits on Read answers aloud and Wake-word listening.** One switch
  that turns on the wake word, reads every new answer aloud on its own, and asks the model to answer for the ear: two or three
  sentences, no lists. Made for a visor on your face and a Deck across the room. A PC with SteamVR and any headset helps with one
  question only: whether the headset's mic reaches the PC during a streamed game. **No headset is being bought for now (D97 call
  3); this waits for the Frame.** [Plan](planning/49-steam-frame-features.md).

### How fast is this model on this Deck

- ★★★ `[ollama]` **How fast is this model on this Deck** — **OPEN, planned 2026-09-06, calls open (D75).** Next to each installed
  model, how fast it answered on this Deck the last time it was used, and a button to time it now with one fixed question. The
  numbers already exist on every answer; the plugin keeps a last-ten record per model with the game that was running, shows a
  badge in the picker and a plain line under Show details, and never reorders anything. The bake-off's Deck half becomes one
  press per model. [Plan](planning/43-model-speed-readout.md).

### Connection doctor

- ★★★★ `[ask]` **Connection doctor** — **OPEN, planned 2026-09-05, calls locked (D64).** When an Ask fails, a **Fix this** button
  under the failed reply runs the checks the plugin already has, shows the one that failed, and offers the one thing to do
  next with a button that lands you on that control on the Ollama tab. It only offers; nothing changes without a press.
  **Save a report** inside it, and a typed command, write a read-only report of the setup to the Desktop: the former
  **Deck health snapshot**, folded in here. [Plan](planning/39-connection-doctor.md).

### Session context and user stash

- ★★★★ `[ask]` **Session context and user stash** — **OPEN.** Live session facts plus user-editable notes for Ask. No embeddings, no cloud.

### A spoiler-chance rating for the chat's own summary

- ★★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **OPEN, not started (D118 call 14).** The
  chat now sums itself up on its own (see Verify, plan 68); rating how likely that summary swept up a spoiler is
  a later plan of its own. [Detail](roadmap-completed.md#the-chat-sums-itself-up-instead-of-being-cleared-closed-2026-09-26).

### LAN custom model pull

- ★★★★ `[ollama]` **LAN custom model pull** — **OPEN.** Blocked until a mechanism is chosen (R1 to R4). Depends on **Custom model in
  the Pull Models picker**.

### Web permission

- ★★★★ `[perms]` **Web permission** — **OPEN, discovery locked.** Opt-in live web answers; offline Ask and local KB when off. Kids
  lock forces it off. [Discovery](../planning/web-permission-discovery.md) · [Detail](../roadmap-details.md#permissions--safety-items-as-filed).

### Llama.cpp provider spike

- ★★★★ `[platform]` **Llama.cpp provider spike** — **OPEN, research only.** Go or no-go against Deck-local Ollama. Prior:
  [llama-cpp-provider.md](archive/spikes/llama-cpp-provider.md) · [Detail](../roadmap-details.md#platform--upstream-items-as-filed).

### Steam Input layout parse

- ★★★★ `[platform]` **Steam Input layout parse** — **OPEN.** Parse controller VDF configs for control context. Not in scope: writing
  configs.

### Finish the controller test rig

- ★★★★ `[QA]` `[platform]` **Finish the controller test rig** — **PRIORITY 1 (maintainer, 2026-09-24). PARTIAL: built and
  driving every Deck session since 2026-08-26.** Was ★★★★★ with "board ordered, next: S1 to S3", a month stale. Left from
  [plan 19](../planning/19-controller-macro-test-rig.md): a recording that is also a live view (S3), the highlight checked from the
  video (S4), handheld runs over Bluetooth, and the nightly unattended run (P4), which needed the saved-walk replay bug
  fixed first — **now works** (see the bug entry above). Comes before stand-in Decks. Plan 70 built two of
  the four pieces: the replay, and a first slice of the nightly run. **Its first real run happened
  2026-09-26: the command itself works, the walks don't check anything yet.** Row **OVERNIGHT-RUN-01** in
  [testing.md](../testing.md). [Detail](../roadmap-details.md#overnight-runs-first-real-run). [Program](planning/21-ai-owned-testing-program.md) · [History](../roadmap-details.md#controller-macro-test-rig-and-live-view).

### A note pinned in space

- ★★★★ `[reply]` **A note pinned in space** — **OPEN, filed 2026-09-08; needs the SteamVR panel first.** In a headset, park the
  answer on a wall or table beside you. It stays there while you play, so a checklist becomes a sticky note you glance at between
  fights. Worth testing on a PC with SteamVR now: the built-in pretend headset can show a panel fixed in the room, and a real
  headset judges whether it reads. **No headset is being bought for now (D97 call 3); this waits for the Frame.**
  [Plan](planning/49-steam-frame-features.md).

### A wrist panel

- ★★★★ `[reply]` **A wrist panel** — **OPEN, filed 2026-09-08; needs the SteamVR panel first.** In a headset, a small panel rides
  on one controller. Turn your wrist, read the answer, drop your hand and it is gone. No pointer needed. Worth testing on a PC
  with SteamVR now, but only with a real headset and tracked controllers; the pretend headset has no hands. **No headset is
  being bought for now (D97 call 3); this waits for the Frame.** [Plan](planning/49-steam-frame-features.md).

### SteamOS Share path

- ★★★★ `[ui]` **SteamOS Share path** — **OPEN.** Faster path from Share and capture flows into screenshot attach where APIs allow.

### SteamOS spin hint card

- ★★★★ `[ui]` **SteamOS spin hint card** — **OPEN.** Detect immutable spins and deep-link to troubleshooting.

### On-Deck model benchmark

- ★★★★★ `[ollama]` **On-Deck model benchmark** — **OPEN, descoped on 2026-09-06, one call open (D75).** Rank installed models by measured
  speed and completion; offer as try order with confirmation. Its own gate said: if timings do not hold still, descope to a
  one-shot readout. That readout is now its own three-star entry, [plan 43](planning/43-model-speed-readout.md), and its record
  of timings answers the gate over time. Whether this line retires is D75. **First input, 2026-09-05:** the desk survey of this
  quarter's models in [41-deck-model-survey.md](planning/41-deck-model-survey.md); the calls are D72. [Detail](../roadmap-details.md#deck-health-snapshot-local-reply-tts-on-deck-model-benchmark).

### VAC Phase 2: opponent IDs

- ★★★★★ `[perms]` **VAC Phase 2: opponent IDs** — **OPEN, research.** Surface live opponent identities for ban checks when metadata allows.

### Steam Controller copilot (Ibex gen-2)

- ★★★★★ `[platform]` **Steam Controller copilot (Ibex gen-2)** — **OPEN.** AI copy tuned to gen-2 hardware.
  [Detail](../roadmap-details.md#the-five-star-and-six-star-platform-items-as-filed).

### The floating panel inside SteamVR

- ★★★★★ `[platform]` **The floating panel inside SteamVR** — **OPEN, filed 2026-09-08; first step is a ★★
  test to find out.** bonsAI's panel floating over any VR game, drawn by a small PC program, not a Decky
  plugin. **Locked rule (D97):** it goes only through SteamVR's own panel door and never touches the game
  itself, to avoid an anti-cheat ban. **Bench result, 2026-09-12: the panel works** — a sample answer
  appeared inside the headset view with no plugin code at all. **Still unknown:** pointing at the panel
  (needs a real headset) and whether the notification card SteamVR accepted actually drew on screen. [Detail](../roadmap-details.md#the-floating-panel-inside-steamvr).

### Stand-in Decks on the maintainer's PC

- ★★★★★ `[QA]` `[platform]` **Stand-in Decks on the maintainer's PC** — **OPEN, planned 2026-09-23, nothing built.** Up to
  four virtual Decks (Bazzite, one Steam account, all but one offline) so several AI sessions test at once instead of queuing
  for the one Deck. A test lead splits the work; one rig lead per machine. Phase 0 first: one stand-in on Windows, screens
  drawn without the graphics card; if that fails, a Linux dual boot. Adds machines, not abilities, so it comes after the
  controller test rig (priority 1, 2026-09-24). [Plan 67](../planning/67-stand-in-decks.md).

### The folded reasoning line in the character's own voice

- ★★ `[reply]` **The folded reasoning line in the character's own voice** — **OPEN, optional, filed 2026-09-16 (D106).**
  Builds only after the reasoning display's first version has landed and been looked at. The mockup page showed the same
  folded line written by the model itself in three characters' voices: Ali G, "See the booyakasha · 41 s"; GLaDOS, "Expose
  the inefficient calculations · 41 s"; the Spy, "Révéler le raisonnement · 41 s" — the longest of the three still fits the
  row at the small size. Not decided yet: how the voiced line gets written, a fixed phrase per character or the model asked
  once each time, and it must fall back to the plain line whenever the character is off or the phrase is missing.
  [Mockup page](https://claude.ai/artifact/2De58qirE34754PEZVPmdb).

### Wake-word listening

- ★★★★★ `[voice]` **Wake-word listening** — **OPEN, beta.** Opt-in always-on local wake **bonsAI**, then STT, then a quiet Ask.
  [Feasibility](planning/10-wake-word-listening-feasibility.md).

### Deep mod AI hints

- ★★★★★★ `[platform]` **Deep mod AI hints** — **OPEN.** Detect mod frameworks and files; mod-aware guidance.
  [Feasibility](planning/12-deep-mod-ai-hints-feasibility.md).

### - ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving

- ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving Decky, and reopening
  llama.cpp** — **OPEN, filed 2026-09-08. Not yet (D99, 2026-09-12): nothing built until the maintainer
  says.** One question underneath all three: does bonsAI grow a second way to run — there is no network
  door into its Python side today, so a panel on the PC would have a screen and no brain. **The price is
  now known (2026-09-12):** the Python side ran outside Decky on a Windows PC and all nine calls it normally
  makes came back working. Still missing: a starter program and a way for a panel to reach it. [Detail](../roadmap-details.md#one-decision-for-three-items-the-steamvr-panel-leaving-decky-and-reopening-llamacpp).

### Remote Play diagnostics layer

- ★★★★★★ `[platform]` **Remote Play diagnostics layer** — **OPEN.** Streamed-gameplay answers weight encode latency and host-vs-client
  fixes. Noted in [09-steam-frame-companion-feasibility.md](archive/09-steam-frame-companion-feasibility.md) § B8.

### In-game answer surface

- ★★★★★★ `[reply]` **In-game answer surface** — **OPEN, split 2026-09-05.** Read an answer without leaving the game. The full
  overlay is upstream-gated and stays here as research. The unblocked slice, the toast carrying the answer's first lines, is its
  own ★★ entry above, planned in [38](planning/38-toast-answer-lines.md). Reframed 2026-09-08: the same surface is open in a
  headset through SteamVR on the PC; see **The floating panel inside SteamVR** and [49](planning/49-steam-frame-features.md).

## From: Verify

### Fixed, unit-tested and shipped, but not yet confirmed on the Deck. Owed QA row n

Fixed, unit-tested and shipped, but not yet confirmed on the Deck. Owed QA row named in each entry; full evidence in
[testing.md](../testing.md) / [testing-manual.md](../testing-manual.md). Once a Deck run confirms one, move it in the same commit: a line into
[Done](#done-for-v050), the full entry into the matching archive file, drop it from here.

## From: Verify / Bugs that need verification

### A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind

- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** —
  **VERIFY, fixed for all buttons 2026-09-29 (plan 77, `11033561`, tip `7c8ac206`).** Earlier fixed (`6ef8cedf`) for the library's Update and
  "Pull nomic-embed-text" buttons; now also "Update AI & models" and the Tier 1 and Tier 2 install buttons. Deck check owed: row **P77-OLLAMA-NOBOX-NOTE**.
  **2026-09-29 (plan 77):** box half PASSED; the parental-lock half is still owed (maintainer's checks page). Full note: [roadmap-details.md](../roadmap-details.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).

### Dismissing the troubleshooting hint hands the ring to the chip's slot, not to chips that are hidden

- ★ `[focus]` **Dismissing the troubleshooting hint hands the ring to the chip's slot, not to chips that are hidden** — **VERIFY, fixed 2026-10-02 (plan 79, `312a1933`). Was OPEN, found 2026-10-02 by reading the code (plan 79, Show details helper).**
  Before, the ring went to the chip row by name, so it could land on hidden chips while the Show details line held the slot; now it goes to the slot. Deck check owed: row **P79-HINT-DISMISS-SLOT** (press Dismiss on the hint, the ring lands on the slot above the question box).
  **Could not run on the Deck 2026-10-02 (build `49fc8894`):** no troubleshooting hint was on screen, twice, and none was forced. Evidence `workshop:test-evidence/plan79-P79-HINT-DISMISS-SLOT.json`.

### The chat summary reads oddly in places

- ★★ `[ask]` **The chat summary reads oddly in places** — **VERIFY, fixed 2026-09-30 (plan 78 helper H, `569abd5f`, `318c0da3`). Was OPEN, found 2026-09-25 (plan 68).**
  The "What the AI remembers" card no longer shows a Game line naming something that is not a game, and no longer shows lines that say nothing ("Stuck on: None apparent in this log"). The Game line is rebuilt from names that can be checked (the chat's own game, a game the library knows, a well-known game); a line is dropped only when its whole answer says nothing, and a real line is never cut. English summaries only.
  Measured on this PC, 45 summaries: a non-game on the Game line in 24 before, 0 after; real lines lost, 0. Unit tests: `tests/test_chat_summary_tidy.py`. Deck row **P78-SUMUP-WORDING**: partly passed, below.
  **2026-10-02 (plan 79, build `f0a4f2c4`), UNCLEAR for the in-a-game half:** the Sum up button stayed greyed ("already summed up") even with the chat's game set to Hades, so no card was made; that half rests on its unit tests. Evidence `workshop:test-evidence/plan79-P78-SUMUP-WORDING.json`.
  Older note (2026-10-01): [roadmap-details.md](../roadmap-details.md#the-chat-summary-reads-oddly-in-places).

### The game's own chip never came back, and the chips turned over too slowly

- ★★ `[chips]` **The game's own chip never came back, and the chips turned over too slowly** — **VERIFY, fixed 2026-09-30 (plan 78 helper F, `092517c1`, `5e3e0f7e`). Was OPEN, failed on the Deck 2026-09-26 (plan 70, rows PHASE4-CHIPS-01 and CHIP-ROTATION-01).**
  One rule now decides which chip comes next in all four styles, and one rule decides how long a chip stays (one chip about 7 seconds a turn, two chips about 10 in each spot). The cause and the rules in full: [roadmap-details.md](../roadmap-details.md#the-games-own-chip-never-came-back-and-the-chips-turned-over-too-slowly).
  The maintainer's calls: D121 items 9 and 10. Deck rows **P78-TIP-CHIP** and **P78-CHIP-PACE**: both passed on the Deck 2026-10-01. Still owed: the maintainer's own look at the pace and their pick from the preview page.
  **2026-10-01 (plan 78, Deck block 1): both Deck rows passed.** The numbers: [roadmap-details.md](../roadmap-details.md#the-games-own-chip-never-came-back-and-the-chips-turned-over-too-slowly).

### When the length limit cuts a choice menu, the next part of the answer is lost

- ★★ `[reply]` **When the length limit cuts a choice menu, the next part of the answer is lost** — **VERIFY, fixed 2026-09-30 (plan 77 helper L, `4d750ae1`). Was OPEN, found 2026-09-30 (plan 77).**
  On a test build with the limit at 300 tokens, the piece after a menu cut by the length wall never reached the screen or the saved chat. Rare at the normal limit. Evidence `workshop:test-evidence/plan77-SOFT-PREDICT-04.json`.
  A cut menu that the continuation does not finish is now dropped cleanly and the rest of the answer is kept, shown and saved. Deck check owed: row **P77-CUT-MENU-TEXT** (the same low-limit run as SOFT-PREDICT-04). Older notes and the full check: [roadmap-details.md](../roadmap-details.md#when-the-length-limit-cuts-a-choice-menu-the-next-part-of-the-answer-is-lost).
  **2026-10-01 (plan 78, 3c), UNCLEAR again;** unit tests are the proof. Full note: [roadmap-details.md](../roadmap-details.md#when-the-length-limit-cuts-a-choice-menu-the-next-part-of-the-answer-is-lost).

### With Voice replies on "When I asked by voice", a spoken question's answer may not read itself aloud

- ★★ `[voice]` **With Voice replies on "When I asked by voice", a spoken question's answer may not read itself aloud** — **VERIFY, fixed 2026-09-30 (plan 78 helper M, `c3a1f16a`, `27a450ed`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The note "this came from the mic" is now written the moment Ask is pressed, so a spoken question's answer reads itself. Proven by tests that failed before the fix: panel open, panel closed, closed and reopened between question and answer, and a typed question after a spoken one. "Always" and "Off" were never affected.
  Limits: a retry of a spoken question counts as typed and is not read. The first-moments finding (`27a450ed`) rests on its unit test only. Full text: [roadmap-details.md](../roadmap-details.md#with-voice-replies-on-when-i-asked-by-voice-a-spoken-questions-answer-may-not-read-itself-aloud).
  Unit tests: `src/features/voice/useVoiceAskWithReadAloud.test.tsx` (6, two of them for finding 5), 2 in `src/hooks/useReadAloud.test.ts`. Deck check owed, and it is the maintainer's, with a real voice: row **READ-ALOUD-05**. Evidence for the finding `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (findings 4 to 6).

### A Strategy checklist that arrives while the panel is closed never shows, and after any reopen a refine chip se

- ★★ `[reply]` **A Strategy checklist that arrives while the panel is closed never shows, and after any reopen a refine chip sends its follow-up in Speed mode** — **VERIFY, fixed 2026-09-30 (plan 78 helper L, `553f46ec`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The back end's status now says which mode the question was asked in, and a reopened panel reads it from there instead of assuming Speed; a saved checklist still loading can no longer wipe a new one. Limit: after a reopen a refine chip does not re-send the original screenshot.
  Unit tests: `src/hooks/useBonsaiAskOrchestration.afterAnswer.test.ts`, `tests/test_background_status_ask_mode.py`. Deck row **P78-REOPEN-CHECKLIST**: partly passed, below. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (finding 1).
  **2026-10-01 (plan 78), partly passed:** the follow-up's mode passed; the checklist half rests on unit tests. Full note: [roadmap-details.md](../roadmap-details.md#a-strategy-checklist-that-arrives-while-the-panel-is-closed-never-shows-and-after-any-reopen-a-refine-chip-sends-its-follow-up-in-speed-mode).

### Quit or switch games while a Strategy answer writes, and the old game's checklist is drawn under it

- ★ `[reply]` **Quit or switch games while a Strategy answer writes, and the old game's checklist is drawn under it** — **VERIFY, fixed 2026-09-30 (plan 78 helper L, `a92cabe4`). Was OPEN, found 2026-09-30 by reading the code (plan 78 helper G), not seen on the Deck.**
  The checklist is now drawn only if the answer's game is still the running game. It is still saved under the game it was for, with no ticks borrowed from another game's list.
  Proven by unit tests only (in `src/hooks/useBonsaiAskOrchestration.afterAnswer.test.ts`); there is no Deck row, because it cannot be made to happen reliably. Evidence `workshop:test-evidence/plan78-G-after-answer-readthrough.md` (finding 3).

### After the quick start is opened and closed, the help chip stayed and the suggestion chips never took the row

- ★★ `[chips]` **After the quick start is opened and closed, the help chip stayed and the suggestion chips never took the row** — **VERIFY, fixed 2026-10-01 (plan 78 helper P, `f0a4f2c4`). Was OPEN, found on the Deck 2026-10-01 (build `9feef02e`).**
  Real, and there for weeks; it showed once one chip filled the whole row. Opening the quick start left a note of the session saying "help not seen", and the fresh panel trusted it over the stored flag. The popup now marks the note as seen. Tests: `src/index.helpChip.test.tsx` (4, 2 fail without the fix). Full cause: [roadmap-details.md](../roadmap-details.md#after-the-quick-start-is-opened-and-closed-the-help-chip-stayed-and-the-suggestion-chips-never-took-the-row).
  Deck row **P78-HELP-CHIP-DISMISS**; finding `workshop:test-evidence/plan78-PRESET-ONE-LINE-02.json`. The flag reading empty after a reload was the rig's own reload; only "Clear all plugin data" removes it.
  **2026-10-01, UNCLEAR:** not run; rests on unit tests and the first-install check. Full note: [roadmap-details.md](../roadmap-details.md#after-the-quick-start-is-opened-and-closed-the-help-chip-stayed-and-the-suggestion-chips-never-took-the-row).

### When the Steam settings list above the question box closes while the ring is on one of its rows, the ring vani

- ★ `[focus]` **When the Steam settings list above the question box closes while the ring is on one of its rows, the ring vanishes until the next press** — **VERIFY, fixed 2026-10-02 (plan 79, `8c8fffb0`). Was OPEN, found 2026-10-02 (plan 79, Deck).**
  The plugin now asks where the ring is while the screen draws, and when the list closes the question box takes the ring through Steam's own hand-over. Test: `src/components/MainTabUnifiedAskBar.settingsCardRingOnHide.test.tsx`.
  Deck check owed: row **P79-SETTINGS-LIST-RING** (ring on a row of the search list, empty the box, a ring is drawn on the question box at once). Not run as written. Close case seen on the Deck 2026-10-02 (build `678aaa3d`, route F): the list closed by itself and the ring moved onto the question box (`plan79-P79-TRAP-ROUTES-AFTER.json`). Before: `workshop:test-evidence/plan79-P79-M1-TRAP-try3.json`.

### A power question's answer often has no number in it

- ★ `[reply]` **A power question's answer often has no number in it** — **VERIFY, fixed 2026-10-02 (plan 79, `7ef1d70f`). Was OPEN, found 2026-09-27 (plan 72), narrowed 2026-09-30 (plan 78 helper I).**
  Power, battery, TDP and frame-cap questions now get the Quick Access tuning instructions, so the answer carries a TDP in watts, a frame cap and a refresh rate. Measured on this PC with the Deck's model, 10 questions three times each: answers with a number you can set went from 3 of 30 to 27 of 30. Tests: `tests/test_power_question_instructions.py`, `tests/test_ollama_service.py`.
  Deck check owed: row **P79-POWER-NUMBERS** (ask a battery question, the answer holds a number you can set). Not run on the Deck; the PC measurement is in the commit message, with no evidence file.

### After picking a setting from the search list above the question box, Down cannot get past the answer

- ★★★ `[focus]` **After picking a setting from the search list above the question box, Down cannot get past the answer** — **VERIFY, fixes for kin cases landed 2026-10-02 (plan 79, `affa7fa0`, `8c8fffb0`); the maintainer's own route has never reproduced. Was OPEN, found by the maintainer 2026-10-02; only a Steam restart cleared it.**
  Three more routes on the Deck (build `678aaa3d`): the ring on the list's last row then B; the box text replaced from outside so the list closed by itself; A on the row to Quick Settings and back. None trapped: Down moved the ring off the box on the first press and Up walked back. The fix's own state (Steam's ring on the whole answer after a tab switch) could not be made on the rig, and the ring never stuck in two tries (one needed 3 Downs to leave, two of them only scrolled the panel). With the seven earlier tries, nothing has reproduced it.
  **Owed:** the maintainer watching for it in daily use. Row **P79-TRAP-DOWN-BUBBLE**. Evidence `workshop:test-evidence/plan79-P79-TRAP-ROUTES-AFTER.json`, `plan79-P79-TRAP-ROUTE-H.json`. Older notes and the first wording: [roadmap-details.md](../roadmap-details.md#after-picking-a-setting-from-the-search-list-above-the-question-box-down-cannot-get-past-the-answer).

## From: Verify / Features that need verification

### Icons on the "Update knowledge base" and "Remove" buttons

- ★ `[ui]` **Icons on the "Update knowledge base" and "Remove" buttons** — **VERIFY, built 2026-10-02 (`2975570f`), asked for by the maintainer.**
  Update keeps the refresh arrow, Download gets a download arrow, Remove gets a bin; words and D-pad order unchanged. Deck check owed: **P79-KB-BUTTON-ICONS**.

### Make the preset chips look more like chips

- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60
  (D110).** Chips now look raised, sit closer together, and the chip the controller is on shows a soft blue fill
  (a light bar until 2026-10-02, the maintainer's pick). Rows 02 to 06 and 08 passed by measurement. Row 09 failed on 2026-09-18, was fixed
  in `895cf0a`, and its dot passed on the Deck 2026-09-26 (`workshop:test-evidence/plan70-L6-CHIP-BUTTON-09.json`);
  its scrolling-label half is still owed. Row 07 passed in all three styles: decode 2026-09-26
  (`workshop:test-evidence/plan70-L5-FLOW5-REDUCED-MOTION.json`), fade and static 2026-10-02 (`workshop:test-evidence/plan79-CHIP-BUTTON-07.json`). Also owed:
  the maintainer's own look at rows 01 and 05, and at the help and agent chips.
  [Plan](archive/60-chip-button-restyle.md) · [Detail](roadmap-details-closed.md#make-the-preset-chips-look-more-like-chips).

### Streamed answers arrive with the same scramble as the decode chips

- ★★ `[reply]` **Streamed answers arrive with the same scramble as the decode chips** — **VERIFY, built
  2026-09-24/25.** A Developer tab switch, *Scramble animation*, off by default, churns a live answer's
  newest letters through placeholder symbols before they settle, the way a suggestion chip does.
  [Plan 69](planning/69-streamed-answers-scramble.md), D119. Deck rows **SCR-04**, **SCR-06**, **SCR-08**
  and **DEV-01** pass, and **SCR-05** (reopening mid-answer, `workshop:test-evidence/plan70-SCR-05.json`) and **SCR-07**
  (reduced motion, `workshop:test-evidence/plan70-L5-FLOW5-REDUCED-MOTION.json`) passed on the Deck 2026-09-26. Owed: the look
  (**SCR-01**, the maintainer's eye) and the game's own frame rate (**SCR-03**). Full rows in [testing.md](../testing.md).

### The streamed answer's own redraws were costing most of the panel's frame rate

- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** —
  **VERIFY, fixed 2026-09-25 (`bb8d7e5b`, `aae5add6`).** With no game running the panel drew about 19–24
  frames a second while an answer streamed; moving its text on a steady beat instead of every frame, and
  holding its glow still while text arrives, raised that to 56–58 with the scramble off, 44–50 with it on
  — the maintainer's own floor was 45. Evidence `workshop:test-evidence/plan69-answer-frame-rate-2026-09-25.json`.
  Owed: the maintainer's own eye on the look, and a run with a game in a mission (title screen passed 2026-09-29: 84.5). Rows **SCR-09**, **SCR-10** in
  [testing.md](../testing.md).

### Kids master lock

- ★★★ `[perms]` **Kids master lock** — **VERIFY.** Shipped 2026-08-09. Rows **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-REGRESS-01**
  (and **KIDS-LOCK-02** with a child account). Live CEF Stage 0 confirmation still owed. **KIDS-REGRESS-01
  re-confirmed on the Deck 2026-09-17:** no lock banner, all four Permissions switches on and reachable.
  Evidence `workshop:test-evidence/plan57-QA-KIDS-REGRESS-01.json`.

### - ★★★ `[tabs]` `[ui]` **The open tab strip redrawn: six equal cells, one icon fa

- ★★★ `[tabs]` `[ui]` **The open tab strip redrawn: six equal cells, one icon family, only the current tab
  named** — **VERIFY, landed 2026-09-17.** Six equal cells with one icon each, only the current tab named;
  the strip is taller so the chat row's dots no longer show under it. **Deck run 2026-09-18:** rows 01, 02,
  04, 05 and 06 pass; 03 waits on the maintainer's own look; 07 failed and is filed as its own bug above.
  **The free-play sweep's streaming half closed 2026-09-23** (fourth try of the recorded walk); that same
  pass found a new, unrelated bug instead — two tall answer sections only 33% visible on landing — tracked
  on its own. [Detail](../roadmap-details.md#the-open-tab-strip-redrawn-six-equal-cells-one-icon-family-only-the-current-tab-named) · [Tab icon](../roadmap-details.md#replace-the-bonsai-tab-icon).

### Named chat slots

- ★★★★★ `[chat]` **Named chat slots** — **VERIFY.** Redesign v3 landed 2026-08-30; the layout inverts to slot row,
  transcript, presets, Ask bar. Most rows pass on device. **As of 2026-09-18:** 05b passed (returning to a
  still-writing chat shows the question and partial text together); 05a's busy-indicator half, 06a and 06b
  failed on 2026-09-18 (evidence `workshop:test-evidence/plan61-CHAT-SLOTS-V3-05a-busyhalf.json`, `-06a.json`, `-06b.json`); that bug is on the watch list since 2026-09-29, not reproduced in two clean sessions, and those three rows are not re-run. **15d passed** and **06c passed on its fourth try** on the Deck
  2026-09-23 ("Reply ready" now shows within a second; fixed in `73be15f`); the runs are in the detail.
  [Detail](roadmap-completed.md#moved-from-the-roadmap-2026-09-02) · [More](../roadmap-details.md#named-chat-slots).

### Summing up offers a fresher title

- ★★ `[chat]` **Summing up offers a fresher title** — **VERIFY, built 2026-10-02 (plan 79, `a7fe4ac2`, `888a0efa`, `379f8d8b`, `aaf9dca3`), asked for by the maintainer 2026-09-25.**
  When the AI judges the chat's title stale, the summary card ends with "Rename this chat to ...?" with Rename and Keep; a chat renamed by hand is never offered one. **Deck 2026-10-02 (build `d810328b`):** an offer from the automatic summing-up showed both buttons, the D-pad reached both, and Keep took the offer away and left the title. **Still owed:** pressing Rename (never pressed, so "a yes renames the chat everywhere it shows" is unproven) and the Sum up button route (it was greyed, already summed up).
  Row **P79-FRESHER-TITLE**. Evidence `workshop:test-evidence/plan79-P79-FRESHER-TITLE.json`.

### Fold the "Models & routing" section into the AI models box

- ★★★ `[ollama]` **Fold the "Models & routing" section into the AI models box** — **VERIFY, built 2026-10-02 (plan 79, the maintainer's pick, option C; `24708949`, `81ea843d`, `6c70c744`, `4337adbd`, `98ba929e`, `9a33f7bb`).** The Ollama tab has one "AI models" button; in the box each installed model shows its place in the try order with up and down buttons, a Text / Pictures switch picks the order, "Reset order" asks first, PC models get their own rows and models too big for the Deck say they are skipped. The two try-order screens are gone.
  **Deck 2026-10-02 (build `6e297645`):** the button opens the box and B closes it with the ring back on the button; the Try order row, the place number with its arrows, the Down and Up stops and the walk along a row pass; Reset order asks with the ring on "Not now" and B leaves the saved order as it was; the Text / Pictures switch works.
  **Still owed:** moving a model to another place (only one answering model is installed), the "Skipped: too big" label, and the half with the AI on a PC. Row **P79-MODELS-TRY-ORDER**. Evidence `workshop:test-evidence/plan79-P79-MODELS-TRY-ORDER.json`.

### While reading an answer, the Show details line takes the suggestion chip's place above the question box

- ★★★ `[layout]` `[focus]` `[chips]` **While reading an answer, the Show details line takes the suggestion chip's place above the question box** — **VERIFY, built 2026-10-02 (plan 79, `5a19a558`), filed by the maintainer 2026-09-23; the maintainer picked way 2, a short cross-fade.**
  While an answer is read and its own Show details line is out of sight, that line sits in the chip's place; once the real line is on screen, or the answer is scrolled past, the chip comes back. A on the slot's line opens the details; Up from the question box lands on whatever the slot shows. Nothing swaps while a question is being answered. Tests: `src/features/details-slot/DetailsSlot.deck.test.tsx`.
  **Deck 2026-10-02 (build `c98f749e`):** the slot reads "Show details" at the top of an answer; the chip is back once the real line is whole on screen (56 px clear; the exact 8 px edge was not sampled); B on the real line closes the details with the ring staying on it; once the real line is off the top the slot reads "Hide details", Up from the box lands on it and A closes the details; Up from the slot or a chip goes to the last stop above. **Still owed:** reaching the slot's line from the question box and pressing A on it (steps 3 and 4). Every D-pad route scrolls the real line into view first, so it needs a right-stick scroll, the maintainer's hand check (checks page, Friday check 4). Also not shown: the closed line landing 8 px inside the top (the closed answer was already at its scroll limit, so the line sat 117 px down).
  Row **P79-SHOW-DETAILS-SLOT**. Evidence `workshop:test-evidence/plan79-P79-DETAILS-SLOT.json`.

### Long suggestion chips: pause at the end, centred text

- ★★ `[chips]` **Long suggestion chips: pause at the end, centred text** — **VERIFY, built 2026-10-02 (plan 79, `2fa5a5a4`, `70a47e4b`), asked for by the maintainer 2026-10-02.**
  **Deck 2026-10-02 (build `678aaa3d`, Hades running, 200 s watched):** the words do scroll to their end and stand still, but the chip leaves 3.2 to 10.2 s later on the row's own beat, not after the pause of about 1.5 s; the 1.5 s wait seen is at the start of each chip, before it scrolls. That is an open question for the maintainer (plan 79, question 12): which pause was meant. Centring a short chip could not be measured, since every chip was longer than its box. The soft blue fill passed and is in Done.
  Row **P79-LONG-CHIPS**. Evidence `workshop:test-evidence/plan79-P79-LONG-CHIP-PAUSE.json`. Tests: `src/styles/presetChipFocusRing.test.ts`.

## From: Knowledge base and RAG

### Moved to its own file on 2026-10-03: [roadmap-kb.md](../roadmap-kb.md) — bugs, owed

Moved to its own file on 2026-10-03: [roadmap-kb.md](../roadmap-kb.md) — bugs, owed checks, next steps and the calls
waiting on the maintainer, with long notes in [roadmap-kb-details.md](../roadmap-kb-details.md).

## From: Shelved

### Parked work and watched sightings moved to their own file on 2026-10-03: [roadma

Parked work and watched sightings moved to their own file on 2026-10-03: [roadmap-shelved.md](roadmap-shelved.md).

### <a id="done-for-v050"></a>

<a id="done-for-v050"></a>

## From: Done for v0.5.0

### Everything shipped since v0.4.9 (2026-07-08), one line each — moved out to its o

Everything shipped since v0.4.9 (2026-07-08), one line each — moved out to its own file to keep this one small,
copied line for line, nothing reworded: [archive/roadmap-done-v0.5.0.md](roadmap-done-v0.5.0.md).

### Newest first. Every earlier closed block, from 2026-09-16 up to plan 78's Deck b

Newest first. Every earlier closed block, from 2026-09-16 up to plan 78's Deck block 3c and now also plan 73's hand check,
plan 78's blocks 3f and 3d, the 2026-09-26 docs clean-up and now plan 79's Deck blocks 2a to 3a, was moved into that file, copied line for line, nothing
reworded, to keep this document under its size limit. The archive file says when each block moved.

### With "N earlier" opened, Up from the chip row jumps to the open turn at the top and skips the collapsed questi

- ★ `[focus]` **With "N earlier" opened, Up from the chip row jumps to the open turn at the top and skips the collapsed question rows** — **DONE 2026-10-02, passed on the Deck for the order (row P79-UP-MIRRORS-DOWN-NEWEST-CLOSED; fixes `945bcd65`, `c1efd8e8`).** The newest question's row comes first after the chip, then the day lines and every question row in the reverse of Down, none twice, never Retry. A separate fault on that walk (the last answer section hidden behind the question box) is filed under Bugs. Evidence `workshop:test-evidence/plan79-P79-UP-MIRRORS-DOWN-NEWEST-CLOSED.json`.

## From: the Done section heading

Renamed to "Done for v0.6.0" (anchor `done-for-v060`) on 2026-10-03. The old heading and anchor:

<a id="done-for-v050"></a>

## Done for v0.5.0

---

## Moved here from the roadmap on 2026-10-12 (plan 92 second night filing)

These dated notes were cut word for word from the open entries in `docs/roadmap.md` to keep it under its size limit. Links inside them may be stale.

## Plan 89 note: the freeze reproduction try

  **2026-10-11 (plan 89):** the lever is built and passed on the Deck (the Deck's own AI leaves memory about a minute after an answer with a game running; older note: [roadmap-details.md](../roadmap-details.md#steams-screen-froze-after-an-answer-with-a-game-running-and-the-decks-own-ai)). **Reproduction try, Deck 2026-10-11 (build `f5e4dc12`, Deep Rock Galactic: Survivor running, a 153 s answer from the Deck's own AI): NOT REPRODUCED.** Free memory fell from 8,795 MB to 2,498 MB at the lowest and never under 1,000 MB; the model left memory about 60 s after the answer; all 17 rig reads over 16.5 minutes answered (52 to 291 ms); Steam's page processes did not grow. Not clear: memory never reached the old freeze's under-1 GB point. The entry stays OPEN, with the lever in place. Evidence `workshop:test-evidence/plan89-FREEZE-TRY.json`. A different freeze (no game, nothing running) is the entry "The Deck's screen froze when Steam's screensaver started".

## Plan 81 note: a reload with a game running did not freeze Steam

  **2026-10-03 (plan 81, Deck block 6, build `7e963807`):** a developer reload with a game running did not freeze Steam in either try, so the 2026-10-01 freeze was not reproduced. The maintainer's call on marking it accepted is open (plan 81, question 3). Evidence `workshop:test-evidence/plan81-P81-RELOAD-LOOK.json`. Older notes (block 3d, and the reload timings): [roadmap-details.md](../roadmap-details.md#reloading-the-plugin-while-a-heavy-game-is-running-can-leave-steams-interface-gone-until-the-deck-is-restarted). Related: the entry above about the Home screen in front of a game.

## Plan 81 note: two reloads left the game in front

  **2026-10-03 (plan 81, Deck block 6, build `7e963807`):** two developer reloads with Deep Rock Galactic: Survivor running did not bring Steam's Home screen in front: the game's window stayed in front both times. Decky's plugin list has no reload control, and its settings page showed empty with a game running, so a player has no route to a reload. The maintainer's call on marking it accepted is open (plan 81, question 3). Evidence `workshop:test-evidence/plan81-P81-RELOAD-LOOK.json`.

## Plan 81 note: one pretend touch showed no ghost

  **2026-10-03 (plan 81):** one pretend touch through the debug link on the Session tab: no ghost, one tab bar drawn throughout. The touch was on the tab already showing, so a touch on a different tab is not proven. Stays the maintainer's finger check. Evidence `workshop:test-evidence/plan81-P81-LOOK-TAB-GHOST.json`.

## Plan 84 note: the drop-down strip is gone

  **2026-10-09 (plan 84 step 4):** the drop-down strip is gone from the code, so there is nothing left to be drawn over the chip row, and the helper's tests show the new bar cannot be left behind after any mix of focus, blur and taps. The rig cannot touch the screen, so this stays OPEN until a person's touch check with a game running passes (row **P84-TABS-02**, owed). Evidence `workshop:test-evidence/plan84-STEPS4-5-7-DECK.json`.

## Plan 92 note: what the first night built of the denser tabs

  **Built so far 2026-10-12 (plan 92):** the About tab (`5d67f9d9`, its walk fixed in `649daecc`) and the Ollama tab folded (`5377006b` to `5ea2a26b`, section names kept whole in `b1c9fa77`). **Passed on the Deck tonight:** About: the links (P91-ABOUT-LINKS), the height and the paragraph, and the Down walk after the second round, which reaches all three link buttons (P91-ABOUT-ROWS, `workshop:test-evidence/plan92-P91-ABOUT-ROWS-try2.json`). Ollama tab, on the monitor: folded height and the walk (P91-FOLD-OLLAMA), the help strip (P91-STRIP), the open-all button (P91-FOLD-ALL-BUTTON), section names uncut (P91-FOLD-NAMES), and Permissions unchanged (P91-PERMISSIONS-SAME). Evidence `workshop:test-evidence/plan92-P91-FOLD-OLLAMA.json`, `-STRIP.json`, `-FOLD-ALL-BUTTON.json`, `-FOLD-NAMES.json`, `-PERMISSIONS-SAME.json`.

## Plan 92 note: where a greyed button is skipped by asking the button

  The shared test stand-in (`src/test-harness/fakeDeckyUi.tsx`, the comment above `focusableButtonStub`) says a disabled button refuses focus. On the Deck a greyed Decky button only carries a `Disabled` class and still takes the ring (measured 2026-09-16, and again 2026-10-12 in the AI models box: `workshop:test-evidence/plan92-P91-MODELS-COLUMN-WALK.json`). Code that skips a greyed control by asking the button could hide the same bug the models box had: `OllamaWhereAiRunsSection.tsx` (about lines 236 and 247), `SettingsTab.tsx` (about 266), `SettingsTabUiScaleSection.tsx` (149 and 156), `useOllamaTabFocus.ts` (124), `liveTurnFocusGraph.ts` (112 to 115).

## Plan 92 note: two sentences cut from the rig entries

Cut word for word from the two `[QA]` rig entries in the roadmap's Bugs list (the plugin-open failure and the settings snapshot):

- Seen before on 2026-09-26 and 2026-10-01 (the rig findings table in [mcp-setup.md](../mcp-setup.md)).

- A leftover snapshot record sits on this PC (`C:\Users\still\.config\decky-plugin-studio\snapshots\settings-hold.json`).

## Plan 92 note: what the first night built of the Search tab

Cut word for word from the roadmap's Search in bonsAI entry (2026-10-12 docs sweep):

  **Built so far 2026-10-12 (plan 92):** the tab's first half (`5e6f5af0`, `c254579f`, `1e8e4a2d`, `b6d8e9a6`) and the game-notes search (`64287145`). The Steam settings search moved here from the Main tab: the card above the question box is gone. Y was measured free on the Main tab (`workshop:test-evidence/plan92-P92-M-Y.json`). **Passed on the Deck tonight:** seven tabs fit the bar (P92-M-TAB-BAR-SEVEN), the word buttons and Clear (P90-SEARCH-WORDS), the game row (P90-SEARCH-GAMES), a Steam page opens from the tab and Main has no settings card (P90-SEARCH-SETTINGS), the game notes with the library installed (P90-SEARCH-KB), and the tab walk after the second round, 14 of 14 presses as designed and the plain note titles reading "An item note" (P90-SEARCH-TAB-WALK, `workshop:test-evidence/plan92-P90-SEARCH-TAB-WALK-try2.json`). Other evidence `workshop:test-evidence/plan92-P92-M-TAB-BAR-SEVEN.json`, `P90-SEARCH-WORDS.json`, `-GAMES.json`, `-SETTINGS.json`, `-KB.json`. **Owed:** the notes library removed and installed again (P90-SEARCH-KB); the 24 Steam settings pages re-run from this tab (P90-SEARCH-SETTINGS); the jump into a chat, the way back and Y (plan 90 lane N3b), second night.

## Plan 93 note: shelved reload puts Home in front

Cut word for word from the Bugs entry when the maintainer shelved it as watched (2026-10-16, D131 call 4):

- ★ `[platform]` `[watching]` **A plugin reload while a game is running can put Steam's Home screen in front of the game** — **shelved as watched 2026-10-16 ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 4).** Was OPEN, found 2026-09-28 (plan 75). Developer-only: a player has no route to it (2026-10-03).
  Older notes and evidence, word for word: [roadmap-details.md](../roadmap-details.md#a-plugin-reload-while-a-game-is-running-can-put-steams-home-screen-in-front-of-the-game).
  Unshelves when: a new sighting.

## Plan 93 note: shelved spoiler sentence readable

Cut word for word from the Bugs entry when the maintainer shelved it as watched (2026-10-16, D131 call 4):

- ★ `[reply]` `[watching]` **While an answer arrives, the start of a sentence that ends up behind a spoiler cover can be read for about a second** — **shelved as watched 2026-10-16 ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 4).** Was OPEN, seen 2026-10-01 on the Deck (plan 78, Deck block 3a), a note. Not built for 0.6.0 ([D124](../audit/maintainer-decisions-locked.md#d124--locked-2026-10-03-raised-2026-10-03--plan-81-the-final-bug-session-before-060-the-ten-calls) call 8); accepting it was a call (plan 81 question 1).
  Older notes and evidence, word for word: [roadmap-details.md](../roadmap-details.md#while-an-answer-arrives-the-start-of-a-sentence-that-ends-up-behind-a-spoiler-cover-can-be-read-for-about-a-second).
  Unshelves when: a new sighting.

## Plan 93 note: shelved reload with heavy game

Cut word for word from the Bugs entry when the maintainer shelved it as watched (2026-10-16, D131 call 4):

- ★★ `[platform]` `[watching]` **Reloading the plugin while a heavy game is running can leave Steam's interface gone until the Deck is restarted** — **shelved as watched 2026-10-16 ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 4).** Was OPEN, seen once, 2026-10-01 12:29 (plan 78, Deck block 3e). Developer-only: a player has no route to it (2026-10-03).
  Older notes and evidence, word for word: [roadmap-details.md](../roadmap-details.md#reloading-the-plugin-while-a-heavy-game-is-running-can-leave-steams-interface-gone-until-the-deck-is-restarted).
  Unshelves when: a new sighting.

## Plan 93 note: shelved screensaver freeze

Cut word for word from the Bugs entry when the maintainer shelved it as watched (2026-10-16, D131 call 4):

- ★★ `[platform]` `[watching]` **The Deck's screen froze when Steam's screensaver started (no game, plugin idle)** — **shelved as watched 2026-10-16 ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 4).** Was OPEN, seen once, 2026-10-11 22:17 (plan 89); likely Steam's own.
  Older notes and evidence, word for word: [roadmap-details.md](../roadmap-details.md#the-decks-screen-froze-when-steams-screensaver-started-no-game-plugin-idle).
  Unshelves when: a new sighting.

## Plan 93 note: shelved freeze after answer

Cut word for word from the Bugs entry when the maintainer shelved it as watched (2026-10-16, D131 call 4):

- ★★★ `[platform]` `[watching]` **Steam's screen froze after an answer with a game running and the Deck's own AI** — **shelved as watched 2026-10-16 ([D131](../audit/maintainer-decisions-locked.md#d131--partly-locked-2026-10-16-raised-2026-10-14--plan-93-report-the-nine-questions-on-the-report-page) call 4).** Was OPEN, seen once on the Deck 2026-10-03 (plan 81, build `afd2f444`); not reproduced in two later runs.
  Older notes and evidence, word for word: [roadmap-details.md](../roadmap-details.md#steams-screen-froze-after-an-answer-with-a-game-running-and-the-decks-own-ai).
  Unshelves when: a new sighting.

## Plan 96 note: what plan 92 built of the session notes

Moved from the roadmap entry on 2026-10-18 (plan 96 docs sweep), word for word.

  **Built 2026-10-12 (plan 92):** the back end (`020734cf`, `8095b7dd`, `07d931ae`); then the card, the "Read N of your notes" line, the sheet and "remember …" (`96a2d1ac`, `26335a43`, `2e85b110`, `3560eec7`); then a second round (`7e5eb154`, `309f4b98`, `f827f471`, `2d4ea94d`). **Passed on the Deck:** the line between question and answer (P90-NOTE-LINE), Ask reading the note with a "Your notes" chip in Show details (P90-NOTE-READ), "remember …" with no AI call (P90-NOTE-COMMAND), the card's place, walk, For flip and Keep, and the ring on Keep when the answer finishes (P90-NOTE-CARD, second try, build `b8d9575f`), the sheet's rows, the switch, Left and Right between a note's switch and its bin, and B returning the ring to the notes line (P90-NOTES-SHEET, second try), the test note removed again (P90-NOTES-CLEANUP), and an Ask with no notes (P92-ASK-SMOKE-N1). **Third round (`e6afe2bd`) passed too:** B returns the ring to the notes line and a Down pressed 0.35 s after B is followed, three of three (P90-NOTES-SHEET, third try). After an answer the ring stays on the question box, not on the notes line: nothing promised it, so it is not a fault. Evidence `workshop:test-evidence/plan92-P90-NOTE-CARD-try2.json`, `plan92-P90-NOTES-SHEET-try2.json`, `plan92-P90-NOTES-SHEET-try3.json`, `plan92-P90-NOTES-CLEANUP-try2.json`, and from the first night `plan92-P90-NOTE-LINE.json`, `plan92-P90-NOTE-READ.json`, `plan92-P90-NOTE-COMMAND.json`. The live half (phase 2) stays open.

## Plan 96 note: what plan 92 built of the Search tab

Moved from the roadmap entry on 2026-10-18 (plan 96 docs sweep), word for word.

  **Built 2026-10-12 (plan 92):** the tab (first night), then the jump into a chat with a way back (`1176af87`), B back to the tab you came from (`69c59597`) and Y from Main (`31a90a81`). [First night's long note](roadmap-trimmed-2026-10-roadmap.md#plan-92-note-what-the-first-night-built-of-the-search-tab). **Passed on the Deck:** the tab's walk, words, games, Steam settings and game notes (first night); B from Main and from About (P90-SEARCH-B); Y from the question box, and no effect on the Ollama tab (P90-SEARCH-Y); the jump lands in the chat with the matched question on screen, and the Back line returns with the same word and the ring on the same match, and (second try, build `b8d9575f`) the ring is on the matched question at the first look and unchanged for 4.5 s, with a quick Down not pulled back (P90-SEARCH-JUMP-BACK). **Passed on the Deck 2026-10-14 (plan 93 Deck block C):** the 24 Steam settings pages each opened their own page from this tab (P90-SEARCH-SETTINGS, `workshop:test-evidence/plan93-P90-SEARCH-SETTINGS-try2.json`), and the notes library removed through the plugin's own Remove box and installed again by its own Download button (same version 2026.09.26) took the word "hollow" down from 2 game notes to none and back to 2 (P90-SEARCH-KB, `plan93-P90-SEARCH-KB.json`). **Also owed:** Y with Steam's on-screen keyboard open (the maintainer's hand check). Evidence `workshop:test-evidence/plan92-P90-SEARCH-JUMP-BACK-try2.json`, `plan92-P90-SEARCH-B.json`, `plan92-P90-SEARCH-Y.json`.

## Done lines moved out 2026-12-24 (plan 117)

Moved from the roadmap's "Done after v0.6.0" to keep it under its size limit, word for word (links adjusted).

- ★ `[ui]` **Greyed "Helpful" and "Not really" did not look greyed** — **DONE 2026-12-24** (plan 114). They do, with a bright highlight (`workshop:test-evidence/plan114-B7I-STOP-FACE.json`), tenth test build `e1767f0294ba`.
- ★ `[repo]` **Code nothing uses** — **DONE 2026-12-24** (plan 114). Main and the Ollama tab walk as before (`workshop:test-evidence/plan114-B7I-WALKS.json`), tenth test build `e1767f0294ba`.
- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **DONE 2026-12-24** (plan 114). Closed on a reading: both sides of the wait were seen on 15 and 16 December (`workshop:test-evidence/plan111-P111-2-BAR-CANCEL-WAIT.json`, its own word on the timing is UNCLEAR), and the second opinion (number 14 in [the list](../planning/assets/114-second-opinion-26-checks.md)) and the auditor agree.
- ★★ `[ask]` `[chips]` **A game question with no topic word still gets battery and frame rate buttons** — **DONE 2026-12-24** (plan 114). Two game buttons, then the run question (`workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`), ninth test build `e946aaea47a7`.
- ★★ `[reply]` **A long numbered list started again at 1 in each part of an answer** — **DONE 2026-12-24** (plan 114). 1 to 10 while written and after (`workshop:test-evidence/plan114-B7I-LIST-NUMBERS.json`), tenth test build `e1767f0294ba`.
- ★★ `[reply]` **A stopped answer lost Show details and its notes card after a chat change** — **DONE 2026-12-24** (plan 114). Both stay (`workshop:test-evidence/plan114-B7I-P114-SN.json`), tenth test build `e1767f0294ba`.
- ★ `[QA]` **Possible faults the new D-pad tests point at, none seen** — **DONE 2026-12-24** (plan 114). All four are fixed, each with its test (`46ad5b7a5`, `0aac83a99`, `b3a2ef362`, `1f270ec51`, `c2f618b23`). Not seen on the Deck, the tests are the proof.
- ★ `[reply]` **An old answer about Deep Rock Galactic: Survivor repeats "Nitra" items over and over** — **CLOSED 2026-12-24, not a fault today.** The answer was written on 10 December, before the stop for looping answers (`5faa425b9` to `a1e86b2e6`). `tests/test_answer_loop_stop.py` replays its start.
- ★ `[ui]` **With one or two suggestions pinned, the words under "Frozen test chips" are not true** — **DONE 2026-12-24** (plan 114). The row says "1 of 3 pinned" (`workshop:test-evidence/plan114-B7E-MW-PINNED.json`), fifth test build `2807ca49a886`.
- ★ `[focus]` **Left to the round arrow can leave the highlight behind when the panel has lost focus** — **DONE 2026-12-24** (plan 114). Left and Right work (`351ede9d1`), `workshop:test-evidence/plan114-B7-LP-RETRY.json`, second test build `4bb2e160bc73`. The "after Stop" half: `workshop:test-evidence/plan114-B7-STOP-ARROW.json`.
- ★ `[chat]` **The Session chip counts one less after a chat change** — **DONE 2026-12-24** (plan 114). It counts the same (`workshop:test-evidence/plan114-B7-RW-SESSION.json`), fourth test build `a24f75596f0b`.
- ★ `[ui]` **While a chat is being summed up, no words say so, or that it is done** — **DONE 2026-12-24** (plan 114). A line at the end of the chat says so (`workshop:test-evidence/plan114-B7E-SU-LINE.json`), fifth test build `2807ca49a886`. After a long answer it stands below what you see, as picked.
- ★ `[ui]` **At "Open source only" the message does not say the community copy was passed over because of that level** — **DONE 2026-12-24** (plan 114). It names the model, says why and has a button (`workshop:test-evidence/plan114-B7E-MW-PASSED.json`), fifth test build `2807ca49a886`.
- ★ `[ui]` **At Text size Large, "Test connection" breaks into two lines and pokes out of its button** — **DONE 2026-12-24** (plan 114). A short hint, then two whole buttons side by side (`workshop:test-evidence/plan114-B7E-AH-HINT.json`), fifth test build `2807ca49a886`.
- ★ `[ui]` **At Text size Large, Search's word chips cut "galactic" and "survivor"** — **DONE 2026-12-24** (plan 114). All words are whole (`workshop:test-evidence/plan114-B7E-LT-WORDS.json`), fifth test build `2807ca49a886`.
- ★ `[focus]` **After A on the round arrow nothing has the highlight** — **DONE 2026-12-24** (plan 114). It is on the question box (`workshop:test-evidence/plan114-B7-RW-RING.json`), fourth test build `a24f75596f0b`.
- ★ `[focus]` **B in the rename box puts the highlight on the tab bar** — **DONE 2026-12-24** (plan 114). All four ways out end on the chat's name, with and without the panel's focus (`workshop:test-evidence/plan114-B7E-RW2-RENAME.json`, fifth test build `2807ca49a886`; `workshop:test-evidence/plan114-B7F-CM-MENU-LOST.json`, sixth test build `12ed9a046bbb`).
- ★★ `[ask]` **Words typed in the box vanish when the round arrow is pressed** — **DONE 2026-12-24** (plan 114). They stay (`workshop:test-evidence/plan114-B7-RW-BOX.json`), fourth test build `a24f75596f0b`.
- ★★ `[ollama]` `[ui]` **The AI models box says "Installed (0)" when the Deck's own AI does not answer in time** — **DONE 2026-12-24** (plan 114). It says "no answer", with Try again (`workshop:test-evidence/plan114-B7F-NB-SILENT.json`), sixth test build `12ed9a046bbb`.
- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **DONE 2026-12-24** (plan 114). The last Search shapes and a reopened panel passed (`workshop:test-evidence/plan114-B5-V3-CANCEL-ON-THE-BAR.json`), build `09f81fb38ab9`. Still unproven, for the maintainer: Permissions under parental controls.
- ★ `[focus]` **On the Search tab, pressing the word button that is already lit makes the highlight jump to the first match later** — **DONE 2026-12-24** (plan 114). It stays put (`workshop:test-evidence/plan114-B7-SEARCH-TWO.json`), fourth test build `a24f75596f0b`.
- ★ `[reply]` **"From the notes" may not scroll into place when opened** — **DONE 2026-12-24** (plan 114). Its heading was in view 5 of 5 (`workshop:test-evidence/plan114-B7-NOTES-TOP.json`), fourth test build `a24f75596f0b`.
- ★ `[ask]` **The "Random" character switch is read one way by the back end and the other by the screen** — **DONE 2026-12-24** (plan 114). One reading on both sides (`cad641e07`; its tests are the proof). The plugin opens and answers after the deploys since (`workshop:test-evidence/plan114-B7-THERMAL.json`), fourth test build `a24f75596f0b`.
- ★ `[repo]` **An empty back-end folder that nothing imports** — **DONE 2026-12-24** (plan 114). Deleted (`dc4270d0d`). Nothing on screen changes.
- ★ `[QA]` **One screen test file is not plain text, so a script that reads every file stops on it** — **DONE 2026-12-24** (plan 114). The byte is fixed and the check was seen to fail on purpose (`21a792609`). Its test is the proof.
- ★ `[ollama]` **"The Internet downloads setting could not be saved" can vanish** — **DONE 2026-12-24** (plan 114). It stays (`42106fa07`). Its screen test is the proof.
- ★ `[QA]` `[focus]` **Several places spread a local D-pad helper onto Decky buttons, and the D-pad check cannot see them** — **DONE 2026-12-24** (plan 114). The check now follows them (`d4f4a5fab`). Its tests are the proof.
- ★ `[ui]` **The "picture too big" message names a screenshot choice that no longer exists** — **DONE 2026-12-24** (plan 114). The new words were read on the Deck (`workshop:test-evidence/plan114-B7-WORDS.json`), fourth test build `a24f75596f0b`.
- ★ `[ui]` **A test row's name can be read on the Developer tab** — **DONE 2026-12-24** (plan 114). Plain words on both rows (`workshop:test-evidence/plan114-B7-WORDS.json`), fourth test build `a24f75596f0b`.
- ★ `[reply]` **After an answer that broke off, the pop-up says "kept" when nothing was kept** — **DONE 2026-12-24** (plan 114). The right pop-up for each case (`workshop:test-evidence/plan114-B7-WORDS.json`), fourth test build `a24f75596f0b`.
- ★★ `[ui]` **Draw the notice for an answer that broke off while the panel was closed** — **DONE 2026-12-24** (plan 114). The picked pop-up shows (`workshop:test-evidence/plan114-B7-WORDS.json`), fourth test build `a24f75596f0b`.
- ★★ `[ask]` **A game question with the word "thermal" in it is treated as a question about the Deck's power** — **DONE 2026-12-24** (plan 114). No power notes or wattage for the beam, power help for "My Deck runs hot" (`workshop:test-evidence/plan114-B7-THERMAL.json`), fourth test build `a24f75596f0b`.
- ★★ `[reply]` **An opened spoiler cover can shut itself** — **DONE 2026-12-24** (plan 114). It stayed open 10 of 10 (`workshop:test-evidence/plan114-B7-COVER-LATE.json`), fourth test build `a24f75596f0b`.
- ★★ `[focus]` `[reply]` **The first Up from the top of an answer lands on Retry instead of the question** — **DONE 2026-12-24** (plan 114). Up reaches the question (`workshop:test-evidence/plan114-B7-FIRST-UP.json`), and the lost-focus half passed later (`workshop:test-evidence/plan114-B7-LP-RETRY.json`, second test build `4bb2e160bc73`).
- ★★ `[focus]` **With the panel's focus lost, several things could not be reached or did not show the highlight** — **DONE 2026-12-24** (plan 114). Session lines (`workshop:test-evidence/plan114-B7-LP-LOST.json`, its Session half), Left to Retry and the KB search chip (`workshop:test-evidence/plan114-B7-LP-RETRY.json`, `workshop:test-evidence/plan114-B7-LP-KB-SEARCH.json`), second test build `4bb2e160bc73`.
- ★★ `[QA]` **GitHub's own test run has been red since 16 November** — **DONE 2026-12-24** (plan 114). Green on `f7eb74f88`, run 51649722137 (8,996 screen and 5,703 back-end tests, 24 skipped), the first green since 14 November.
- ★★ `[ollama]` `[ui]` **The level "Any installed model" could be chosen nowhere on screen** — **DONE 2026-12-24** (plan 114). The switch "Use models bonsAI does not know" now works (`workshop:test-evidence/plan114-B7F-NB-UNKNOWN.json`), sixth test build `12ed9a046bbb`.
- ★★ `[reply]` **A connection cut in the first piece of an answer loses the words on screen** — **DONE 2026-12-24** (plan 114). The words stay (`workshop:test-evidence/plan114-B7F-CW-EARLY-CUT.json`), sixth test build `12ed9a046bbb`.
- ★★ `[focus]` **The page jumps 232 points when Up reaches the last word of a long answer that is already on screen** — **DONE 2026-12-24** (plan 114). It does not move (`workshop:test-evidence/plan114-B7E-LW2-NO-JUMP.json`), fifth test build `2807ca49a886`.
- ★★ `[focus]` **With lost focus, Down and Up on the Ollama tab jump over "AI models"** — **DONE 2026-12-24** (plan 114). All stops are met (`workshop:test-evidence/plan114-B7G-AM-MODELS-LOST.json`), eighth test build `6e6dac435da7`.
- ★★ `[ui]` **A changed PC address keeps the old address's "Connected" or "Unreachable" line** — **DONE 2026-12-24** (plan 114). The old line goes (`workshop:test-evidence/plan114-B7G-CA-OLD-RESULT.json`), eighth test build `6e6dac435da7`.
- ★ `[focus]` **After "Clear" on the Developer tab the highlight is nowhere** — **DONE 2026-12-24** (plan 114). It lands on the row (`workshop:test-evidence/plan114-B7F-RC-CLEAR-RING.json`, `workshop:test-evidence/plan114-B7F-RC-CLEAR-ERRORS.json`), sixth test build `12ed9a046bbb`. Accepted: after Clear for errors it stands on "Jump to Steam Input", so a second A in a hurry opens it.
- ★★ `[focus]` **With lost focus, the Chats menu cannot be walked** — **DONE 2026-12-24** (plan 114). It walks as with focus, and the rename box returns 130 to 350 ms sooner (`workshop:test-evidence/plan114-B7F-CM-MENU-LOST.json`, `workshop:test-evidence/plan114-B7F-CM-RETURN-TIME.json`), sixth test build `12ed9a046bbb`.
- ★★ `[focus]` **With lost focus, the help words, page placing and remembered sections stand still** — **DONE 2026-12-24** (plan 114). Words follow every stop, the page moves once at most (`workshop:test-evidence/plan114-B7G-HS-WORDS-LOST-2.json`), eighth test build `6e6dac435da7`. The highlighted row under the strip hides at most 7.9 points.
- ★★ `[focus]` **With lost focus, strategy choices are skipped, and Up from a cover goes to the summed-up row** — **DONE 2026-12-24** (plan 114). Both fixed (`workshop:test-evidence/plan114-B7G-LR-CHOICES-LOST.json`, `workshop:test-evidence/plan114-B7G-LR-COVER-UP-LOST.json`), eighth test build `6e6dac435da7`.
- ★★ `[focus]` **With lost focus, Up from "Close all" skips the last section's rows** — **DONE 2026-12-24** (plan 114). It lands on the last row on three tabs (`workshop:test-evidence/plan114-B7H-FU-CLOSE-ALL.json`), ninth test build `e946aaea47a7`.
- ★ `[focus]` **Two highlight faults: after the library was removed, and round a note in "Your notes"** — **DONE 2026-12-24** (plan 114). After Remove it lands on "Download knowledge base", with and without the panel's focus (`workshop:test-evidence/plan114-B6B-RING-AFTER-REMOVE.json`, build `35e537e3b6f6`), and a note's highlight is whole (`workshop:test-evidence/plan114-B7I-NOTES-SHEET-RING.json`).

## Done lines moved out, 2026-12-25 (plan 117, fourth sweep)

- ★ `[ask]` **The round arrow takes an attached picture with it** — **DONE 2026-12-24** (plan 114). The arrow sends the question's own picture (`workshop:test-evidence/plan114-B7J-AA-ARROW.json`), and a new picture stayed in the box at "Ask anyway" (`workshop:test-evidence/plan114-B7J-AA-NEXT-PICTURE.json`), eleventh test build `35e537e3b6f6`.
- ★★ `[ask]` **"Ask anyway" sent the question without its picture, and nothing said so** — **DONE 2026-12-24** (plan 114). The picture goes along, twice beside God of War at its main menu, no freeze (`workshop:test-evidence/plan114-B7J-AA-PICTURE-HEAVY.json`), eleventh test build `35e537e3b6f6`.
- ★ `[chips]` **With the game notes off, note buttons still came after the third one** — **DONE 2026-12-24** (plan 114). Never a note with the switch off, and they come back with it on (`workshop:test-evidence/plan114-B7J-NF-NOTES-OFF.json`), eleventh test build `35e537e3b6f6`.
- ★★ `[reply]` **On Hades, story detail shows as plain text while an answer is being written** — **DONE 2026-12-24** (plan 114). All three owed questions passed: two on the ninth test build (`workshop:test-evidence/plan114-BG-HADES-UNNAMED-STREAM-01.json`), the failed one again after the fix (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`), eleventh test build `35e537e3b6f6`.
- ★ `[KB]` **A game started under the name "Yoshi's Story" gets no notes at all** — **DONE 2026-12-24** (plan 114). The Yoshi note was used (`workshop:test-evidence/plan114-B6B-P114-YS.json`), eleventh test build `35e537e3b6f6`, test library 2026.12.23-test.
- ★ `[KB]` **The "No close match" line shows over a right note when the question shares no word with it** — **DONE 2026-12-24** (plan 114). The last case, "gunner or scout", shows its note without the line (`workshop:test-evidence/plan114-B6B-P114-GS.json`), eleventh test build `35e537e3b6f6`, test library. Players get the new note words when a library is published.
- ★ `[QA]` **Some back-end tests failed once for reasons that are not bugs in the plugin** — **DONE 2026-12-24** (plan 114). GitHub's run 51649722137 on `f7eb74f88` was green; the three runs here in a row are no longer needed (row P114-GH).
- ★ `[chips]` **The suggestion buttons match pieces of words, so a temple question gets heat buttons** — **DONE 2026-12-24** (plan 114). The Portal 2 beam question got no power buttons (`workshop:test-evidence/plan114-B7-THERMAL.json`), fourth test build `a24f75596f0b`. The temple case rests on its test.
- ★ `[reply]` **While an answer is written, a closing status mark with no opening shows as raw text** — **DONE 2026-12-24** (plan 114). No mark on any frame of 16 runs (`workshop:test-evidence/plan114-B7I-N7.json`), tenth test build `e1767f0294ba`.
- ★ `[reply]` **A Spy confession over several lines shows its lies and closing mark in the finished answer** — **DONE 2026-12-24** (plan 114). No list and no mark in the answer, the lies under Show details (`workshop:test-evidence/plan114-B7I-SPY.json`), tenth test build `e1767f0294ba`.
- ★ `[ui]` **The word "Community" sticks out of its yellow tag in the AI models box** — **DONE 2026-12-24** (plan 114). It stays inside (`workshop:test-evidence/plan114-B7I-STOP-FACE.json`), tenth test build `e1767f0294ba`.
- ★ `[ui]` **The PC address field is too narrow for its own address** — **DONE 2026-12-24** (plan 114). The whole address shows (`workshop:test-evidence/plan114-B7I-STOP-FACE.json`), tenth test build `e1767f0294ba`.
- ★ `[ask]` **Words typed in the question box could be written over** — **DONE 2026-12-24** (plan 117). New words stay after Stop, also with the panel closed and opened (`workshop:test-evidence/plan117-B3-RA-TYPED.json`), first test build `ea1a44136`.
- ★ `[reply]` **The round arrow on a suggested reply sent only its short caption** — **DONE 2026-12-24** (plan 117). It asks the whole question, stopped or finished (`workshop:test-evidence/plan117-B3-RA-REPLY.json`), first test build `ea1a44136`.
- ★ `[focus]` **Up out of the bottom buttons threw a long answer to its end** — **DONE 2026-12-24** (plan 117). Five of five: the part on screen, the page moving 13 points where it moved 3,049 (`workshop:test-evidence/plan117-B3-UP-BOTTOM.json`), first test build `ea1a44136`. The later corrections owe the recording P117-RP-RECORD.
- ★ `[reply]` **An answer stopped by "Clear session" lost its Show details** — **DONE 2026-12-24** (plan 117). The words, the stopped mark and the details are there (`workshop:test-evidence/plan117-B3-CLEAR-KEEPS.json`), first test build `ea1a44136`. The failed-later-part half rests on its test only.
- ★★ `[reply]` **Words can vanish from an answer after a cut choice box** — **DONE 2026-12-24** (plan 117). All the words and the cover stay, also after Stop or a drop (`workshop:test-evidence/plan117-B3-CB-CUT.json`), first test build `ea1a44136`, stand-in AI.
- ★ `[reply]` **Covered words showed as plain text after a checklist the AI never closed** — **DONE 2026-12-24** (plan 117). The hidden sentence showed on no frame (`workshop:test-evidence/plan117-B3-CB-BROKEN.json`), first test build `ea1a44136`, stand-in AI.
- ★ `[reply]` **A cover and its words vanished after a choice box the AI never closed** — **DONE 2026-12-24** (plan 117). The cover is there, shut, and opens (`workshop:test-evidence/plan117-B3-CB-BROKEN.json`), first test build `ea1a44136`, stand-in AI.
- ★★★ `[reply]` **While an answer is being written, the page jitters and flickers as it scrolls** — **DONE 2026-12-24.** Accepted from the film: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026 (row P110-JITTER-AFTER). The jump at Enter is not on that film.
- ★★ `[chips]` **Make the preset chips look more like chips** — **DONE 2026-12-24.** Accepted by the maintainer's word in chat, 24 December 2026, "Looks are good"; the page has no mark for this card (rows CHIP-BUTTON-05 and 06).
- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **DONE 2026-12-24.** Accepted: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026 (row P107-L1-ASK-ANYWAY-LOOK-01). Two character colours were never seen.
- ★ `[platform]` **An unused X-sign style is left in `jobLook.ts`** — **DONE 2026-12-24.** Nothing looks different: the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026 (row P109-X1-DEAD-STYLE-01).

## Done lines moved out, 2026-12-26 (plan 118)

The lines closed on 25 December, moved out of [roadmap.md](../roadmap.md) to make room, word for word. Links are pointed from this folder.

- ★ `[KB]` `[ui]` **What should the notes be called on screen?** — **DONE 2026-12-25** (plan 117, `ebf81a945`, `0ed5ff117`). Picked on board 24: "Knowledge base" again, with a gray line saying it holds notes on 38 games and tips for Steam, Linux and Proton.
- ★ `[platform]` **Two small build-setup tidy-ups** — **DONE 2026-12-25** (plan 117, `15614ee27`, `3aa12a417`). The zip run on GitHub was green (run 51883898366 at `4db30ed26`).
- ★ `[repo]` **bonsAI installed once from the README's address, as a new person would** — **DONE 2026-12-25** (`workshop:test-evidence/plan117-C10-README-INSTALL.json`), the released 0.6.0 on a wiped Deck. The link was written into the box by script.
- ★ `[chat]` **A half-ticked list of steps from 0.6.0 was gone after the update** — **DONE 2026-12-25** (plan 117, `4e7643b22`; row P117-LIST-UPDATE, `workshop:test-evidence/plan117-C10-LIST-UPDATE.json`).
- ★ `[platform]` **After Clear all data the plugin wrote no log until it was started again** — **DONE 2026-12-25** (row P111-LOG-AFTER-WIPE, `workshop:test-evidence/plan117-C10-P111-LOG-AFTER-WIPE.json`).
- ★ `[ollama]` `[ui]` **On a Deck with no AI model, the one "Suggested" model was dimmed as "Research only"** — **DONE 2026-12-25** (row P111-TL-SUGGESTED-FOSS, `workshop:test-evidence/plan117-C10-P111-TL-SUGGESTED-FOSS.json`).
- ★ `[ollama]` `[ui]` **The PC address box has no name a screen reader can read** — **DONE 2026-12-25** (row P111-PC-ADDRESS-LABEL, the popup's copy: `workshop:test-evidence/plan117-C10-P111-PC-ADDRESS-LABEL.json`).
- ★★ `[reply]` **A covered paragraph stood open because the question held an ordinary word of it** — **DONE 2026-12-25** (plan 117, `afe0297cc`; old, 0.6.0 too). The same question shows 4 covers in 3 runs, all shut (`workshop:test-evidence/plan117-N-COVER-ASKED.json`).
- ★ `[focus]` **Three small highlight faults round the answer being written** — **DONE 2026-12-25** (plan 117). The question keeps its place at the end, with the sum-up and note lines there from the start (`workshop:test-evidence/plan117-C5-SUMMED-JUMP.json`, `workshop:test-evidence/plan117-B3-FO-PART.json`). A step back while words arrive is filed on its own under Bugs.
- ★ `[reply]` **Two more ways broken backticks could leave covered words readable** — **DONE 2026-12-25** (plan 117). No hidden word in 2730 frames, stand-in AI (`workshop:test-evidence/plan117-C5-CV-COVERS.json`).
- ★★ `[reply]` **A cover holding a code mark such as "noclip" ended too early** — **DONE 2026-12-25** (plan 117). The covers stayed shut (`workshop:test-evidence/plan117-C5-CV-COVERS.json`).
- ★★ `[reply]` **More shapes of a spoiler cover showed hidden words, or lost the rest of an answer** — **DONE 2026-12-25** (plan 117). Eight and one covers shut, every sentence outside them there (`workshop:test-evidence/plan117-C5-CV-COVERS.json`).
- ★ `[reply]` **A broken status mark before a very long line left "ai-stat" on screen** — **DONE 2026-12-25** (plan 117). No part of a mark in 16 of 16 scripts (`workshop:test-evidence/plan117-C5-MK-MARKS.json`).
- ★ `[reply]` **The list of steps showed as code while the AI wrote it** — **DONE 2026-12-25** (plan 117). No scrap in 2834 frames (`workshop:test-evidence/plan117-C4-LIST-NO-CODE.json`).
- ★ `[reply]` **A list of steps showed under another chat's answer, with its ticks** — **DONE 2026-12-25** (plan 117). The other chat shows none, and the steps and ticks are still there on the way back (`workshop:test-evidence/plan117-C5-LIST-OF-CHAT.json`, `workshop:test-evidence/plan117-C6-LIST-BACK.json`).
- ★ `[ask]` **After Stop, a button's short words stayed in the question box** — **DONE 2026-12-25** (plan 117). The box is empty, and a typed question comes back (`workshop:test-evidence/plan117-C5-STOP-WORDS.json`).
- ★ `[ask]` **Words typed in the question box vanished when something else was asked** — **DONE 2026-12-25** (plan 117). They stay at a choice button, "Explain" and an early Stop (`workshop:test-evidence/plan117-C4-EXPLAIN.json`, `workshop:test-evidence/plan117-C5-CHOICE-LIT.json`, `workshop:test-evidence/plan117-C5-STOP-WORDS.json`).
- ★ `[reply]` **"Too short" did nothing under Quick** — **DONE 2026-12-25** (plan 117). The answer is longer (`workshop:test-evidence/plan117-C4-TOO-SHORT.json`).
- ★ `[reply]` **Advice about deleting a game's compatdata often named the wrong folder** — **DONE 2026-12-25** (plan 117, `b2f5053fe`). No number and no folder is named, and one line says how to find the right one and never to delete all (`workshop:test-evidence/plan117-C5-DL-LINE.json`). Naming the exact folder is filed under Bugs.
- ★ `[reply]` **The waiting line may say "trying another model" while that model is already writing** — **DONE 2026-12-25, on paper.** The plugin no longer writes such a line (`3e1fa1f4a`). It had only been read from the code, never seen.
- ★ `[ui]` **With the character on Random, a different character is picked for every answer** — **CLOSED 2026-12-25: built that way.** Not a fault, nothing changes.
- ★★ `[perms]` **Ask for a permission in the chat, where it is needed** — **DONE 2026-12-25** (plan 117). The whole card shows, a fast "Not now" is not kept, and the Kids lock half passed with a pretend lock (`workshop:test-evidence/plan117-C4-PERM-WHOLE.json`, `workshop:test-evidence/plan117-C4-NOT-NOW-FAST.json`, `workshop:test-evidence/plan117-C4-LOCK-TABS-PERM-KIDS.json`).
- ★★★ `[reply]` **"Did it work?"** — **DONE 2026-12-25** (plan 117). "I beat" and "Still stuck" come after five minutes, and a new list starts with no tick (`workshop:test-evidence/plan117-C5-WORK-ASKS.json`, `workshop:test-evidence/plan117-C5-WORK-STUCK.json`, `workshop:test-evidence/plan117-C6-TICK.json`).
- ★★ `[ask]` **After Enter on Steam's keyboard the keyboard stayed open over the answer until B** — **DONE 2026-12-25** (plan 117). It goes within a second, sent once (`workshop:test-evidence/plan117-B4-KE-ENTER.json`, `workshop:test-evidence/plan117-B4-KE-CARD.json`), rig, outside monitor, test builds 3 and 2.
- ★★ `[chips]` `[ui]` **A switch that turns the suggestion chips off altogether** — **DONE 2026-12-25** (plan 117). Two, One and Off show the right number, and One opened 12 of 12 times (`workshop:test-evidence/plan117-B4-CHIPS-LIVE.json`, `workshop:test-evidence/plan117-B4-CHIPS-ONE.json`), second test build. Its help words were not drawn, for your eye.

## Done lines moved out, 2026-12-26 (plan 118, second sweep)

- ★ `[layout]` **The question box stood 39 points too high over an empty strip after a game** — **DONE 2026-12-26** (plan 117, `76a4303fd`; rows P117-GAP-AFTER-GAME and P117-H9-GAP, `workshop:test-evidence/plan117-H12-GAP.json`). New in 0.7.0, never released.
- ★★★ `[layout]` **bonsAI was empty, only the tab bar, after a game ended while it was open** — **DONE 2026-12-26** (plan 117, `165b814f2`, `7ac7034fa`; whole 16 of 16, `workshop:test-evidence/plan117-H12-END-OPEN.json`). New in 0.7.0, never released.
- ★ `[layout]` **Beside a game, with the keyboard open, Steam's lower bar covered the Ask row** — **DONE 2026-12-26** (plan 117, `165b814f2`; `workshop:test-evidence/plan117-H12-LONG.json`).
- ★★★ `[layout]` **bonsAI was empty when Quick Access opened on another page** — **DONE 2026-12-26** (plan 117, found 2026-12-25, `db538c9c5`, `c388ab055`; 7 of 7 and 9 of 9 whole, `workshop:test-evidence/plan117-H12-OTHER-PAGE.json`, `workshop:test-evidence/plan117-H12-OTHER-PAGE-GAME.json`). 0.6.0: not known.
- ★ `[docs]` **Two pictures in the docs need replacing** — **DONE 2026-12-26** (plan 117, `63694cc24`): new knowledge library and AI models pictures, filmed on the Deck.

## Done lines moved out 2026-12-27 (plan 118, third sweep)

- ★ `[ask]` **"Watcher knights are destroying me" is read by Auto as an ordinary question** — **DONE 2026-12-26** (plan 118, `ba81c82ee`; row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`).
- ★ `[ask]` **A way from one place to another was taken for a plain question** — **DONE 2026-12-26** (plan 118, `b1d7b45bd`; row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`).
- ★ `[ask]` **A freeze or crash that happened to you inside the game brought the log card** — **DONE 2026-12-26** (plan 118, `c51ca850f`; row T1-AUTO, `workshop:test-evidence/plan118-T1-AUTO.json`).
- ★ `[ask]` **"My Deck runs hot" got no heat tips, and "save power for the boss" got battery settings** — **DONE 2026-12-26** (plan 118, `4474c7c8e`, `00464ccd0`; row T1-HOT, `workshop:test-evidence/plan118-T1-HOT.json`, `workshop:test-evidence/plan118-T1-HOT-try2.json`). The boss half is tests only.
- ★ `[ask]` **A boss named in the chat you came from still counted after a chat change** — **DONE 2026-12-26** (plan 118, `d89992dbe`; row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`).
- ★ `[chat]` **The highlight took 1.65 to 1.89 s to return after the rename box** — **DONE 2026-12-26** (plan 118, `54eb5a04b`; row T1-RENAME, `workshop:test-evidence/plan118-T1-RENAME.json`).
- ★ `[chips]` **With the game notes off, changed game and back on, the old game's note buttons could show** — **DONE 2026-12-26** (plan 118, `98a654969`; row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`).
- ★ `[chips]` **After you named somebody from a story, a "How do I beat ...?" button could give something away** — **DONE 2026-12-26** (plan 118, `86be0d201`, `ac201d541`; row T1-BUTTONS, `workshop:test-evidence/plan118-T1-BUTTONS.json`).
- ★ `[focus]` **After a language change the highlight was not where it was** — **DONE 2026-12-26** (plan 118, `c723f6ac3`; row T1-LANGUAGE, `workshop:test-evidence/plan118-T1-LANGUAGE.json`).
- ★ `[focus]` **Search landed on a section's title, not on the setting (fourteen results)** — **DONE 2026-12-26** (plan 118, `1c34d276e`; rows T1-SEARCH, T1-ONE-STOP, `workshop:test-evidence/plan118-T1-SEARCH.json`, `workshop:test-evidence/plan118-T1-ONE-STOP.json`).
- ★ `[ui]` **The wait line said "the first time takes a minute or two" whenever it had no time on file** — **DONE 2026-12-26** (plan 118, `d0f7f69b9`; rows T1-WAIT-NEW, T1-WAIT-FIRST, `workshop:test-evidence/plan118-T1-WAIT-NEW.json`, `workshop:test-evidence/plan118-T1-WAIT-FIRST.json`).
- ★ `[ui]` **"Open Permissions" was a white button although nothing was on it** — **DONE 2026-12-26** (plan 118, `8ada49192`; row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`). That part of the row passed; the row failed on other lines.
- ★ `[ui]` **The chosen Speech model was another colour than every other choice** — **DONE 2026-12-26** (plan 118, `0e4339be9`; row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`). That part of the row passed; the row failed on other lines.
- ★ `[ui]` **Words were cut short on the AI tab's model button** — **DONE 2026-12-26** (plan 118, `b39ae3d7c`; row T1-LOOKS, `workshop:test-evidence/plan118-T1-LOOKS.json`). That part of the row passed; the row failed on other lines.
- ★ `[ui]` **At Text size Large "ready 5 min" was missing from the Waiting and memory line** — **DONE 2026-12-26** (plan 118, `991277779`; rows T1-LOOKS, T1-HEIGHT, `workshop:test-evidence/plan118-T1-LOOKS.json`, `workshop:test-evidence/plan118-T1-HEIGHT.json`, `workshop:test-evidence/plan118-T1-HEIGHT-try2.json`). The LOOKS row failed on other lines only.
- ★ `[ui]` **"Sum up this chat" keeps the menu open and the button says how it goes** — **DONE 2026-12-26** (plan 118, `011c3e1e2`; row T1-SUM-UP, `workshop:test-evidence/plan118-T1-SUM-UP.json`).

## Done lines moved out 2026-12-27 (plan 118, fourth sweep)

- ★ `[reply]` **"Show reasoning · 1 s" flashed as a thinking answer ended** — **DONE 2026-12-27** (plan 118, `d6af2b9f9`, `6d4535d87`; rows T2-OLD-TIME, T1-ONE-SECOND, `workshop:test-evidence/plan118-T2-OLD-TIME.json`, `workshop:test-evidence/plan118-T1-ONE-SECOND.json`). No "1 s" flash (6 of 6), and the answer before's time no longer stands over a new one.
- ★ `[ask]` **Stop before any words hands the question back without its picture** — **DONE 2026-12-27** (plan 118, `e757e2f3f`; row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`).
- ★ `[ask]` **A Strategy question about power in a game tells the AI two opposite things** — **DONE 2026-12-27** (plan 118, `d35581c26`; row T2-POWER-REAL, `workshop:test-evidence/plan118-T2-POWER-REAL.json`). The rest is tests only.
- ★ `[ask]` **A strategy choice does not keep the question's picture, and sends one that is in the box now** — **DONE 2026-12-27** (plan 118, `021000054`; row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`). The leftover, a picture in the box going too, is its own entry.
- ★ `[ask]` **The same words asked again without a picture can send an older question's picture** — **DONE 2026-12-27** (plan 118, `bdf093cac`; row T2-PICTURE, `workshop:test-evidence/plan118-T2-PICTURE.json`). The failed-ask path is tests only.
- ★ `[ask]` **Buttons that fill the question box write over typed words** — **DONE 2026-12-27** (plan 118, `2a422b7c0`, `447dc95c0`; row T2-KEPT, `workshop:test-evidence/plan118-T2-KEPT.json`). "My own spot" is tests only.
- ★ `[focus]` **Left from the question while an answer is on its way leaves bonsAI for Steam's side bar** — **DONE 2026-12-27** (plan 118, `5ba6ae119`; row T2-STOP-DOWN, `workshop:test-evidence/plan118-T2-STOP-DOWN.json`).
- ★ `[focus]` **With the panel's focus lost, Down after Ask goes to the paperclip** — **DONE 2026-12-27** (plan 118, `4fc7327b7`; row T2-STOP-DOWN, `workshop:test-evidence/plan118-T2-STOP-DOWN.json`).
- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **DONE 2026-12-27** (plan 118, `d78d59efb`; row T2-PAPERCLIP, `workshop:test-evidence/plan118-T2-PAPERCLIP.json`).
- ★ `[focus]` **With the panel's focus lost and a character on, Up from the paperclip is likely dead** — **DONE 2026-12-27** (plan 118, `c99be9944`; row T2-PAPERCLIP, `workshop:test-evidence/plan118-T2-PAPERCLIP.json`).
- ★ `[focus]` **With the panel's focus lost, a slider's knob shows no highlight** — **DONE 2026-12-27** (plan 118, `580180cc8`; row T2-SLIDERS, `workshop:test-evidence/plan118-T2-SLIDERS.json`).
- ★ `[focus]` **With the panel's focus lost, the reason under "Sum up" stays hidden** — **DONE 2026-12-27** (plan 118, `ff5004459`; row T2-SESSION, `workshop:test-evidence/plan118-T2-SESSION.json`).
- ★ `[ollama]` **An Ollama that is there but broken reads "no answer" for good** — **DONE 2026-12-27** (plan 118, `6e080fa31`, `5cc171498`; row T2-BROKEN, `workshop:test-evidence/plan118-T2-BROKEN.json`).
- ★ `[ollama]` **While the Deck's AI is silent the Ollama tab's button reads "Install Ollama"** — **DONE 2026-12-27** (plan 118, `5cc171498`; row T2-SILENT, `workshop:test-evidence/plan118-T2-SILENT.json`).
- ★ `[ollama]` **In the AI models box, a community copy in the PC's list has no "Community copy" tag** — **DONE 2026-12-27** (plan 118, `6e080fa31`; row T2-PC-COPY, `workshop:test-evidence/plan118-T2-PC-COPY.json`).
- ★ `[reply]` **A very long paragraph that starts with ** — **DONE 2026-12-27** (plan 118, `6bf26f6a8`; row T2-PARAGRAPH, `workshop:test-evidence/plan118-T2-PARAGRAPH.json`).
- ★ `[reply]` **A new spoiler cover can come up open because the one before it was** — **DONE 2026-12-27** (plan 118, `3aca5832e`, `bbe9b7f0c`, `48743e6c2`; row T2-LIVE, `workshop:test-evidence/plan118-T2-LIVE.json`).
- ★ `[reply]` **A choice list with one closing bracket missing is thrown away** — **DONE 2026-12-27** (plan 118, `787380237`; row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`).
- ★ `[reply]` **Three rare leftovers of broken status marks** — **DONE 2026-12-27** (plan 118, `9cbc3d834`; row T2-LIVE, `workshop:test-evidence/plan118-T2-LIVE.json`).
- ★ `[reply]` **When nothing of an answer had arrived, the chat says "Ollama request failed for model ... Check the Deck plugin log."** — **DONE 2026-12-27** (plan 118, `24966dde8`; row T2-NO-ANSWER, `workshop:test-evidence/plan118-T2-NO-ANSWER.json`).
- ★ `[reply]` **An answer that is only an unfinished choice menu shows "No response text."** — **DONE 2026-12-27** (plan 118, `bbc2bc2fd`; row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`).
- ★ `[reply]` **An answer can end with a code box of empty power values** — **DONE 2026-12-27** (plan 118, `7c84b069f`; row T2-POWER, `workshop:test-evidence/plan118-T2-POWER.json`).
- ★ `[reply]` **The raw power line can be read while an answer is written** — **DONE 2026-12-27** (plan 118, `3569db6e8`, `72692b7de`, `68d92a13f`; row T2-POWER, `workshop:test-evidence/plan118-T2-POWER.json`).
- ★ `[reply]` **A broken choice list in a plain question swallows the rest of the answer** — **DONE 2026-12-27** (plan 118, `bf283f6ea`, `8553681ca`; row T2-LISTS, `workshop:test-evidence/plan118-T2-LISTS.json`).
- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **DONE 2026-12-27** (plan 118, `a61895032`; row T2-HOME-PICTURE, `workshop:test-evidence/plan118-T2-HOME-PICTURE.json`).
- ★ `[ui]` **With the AI on a PC and nothing answering, the AI models box shows a raw timeout text** — **DONE 2026-12-27** (plan 118, `6e080fa31`, `88be34a98`; row T2-PC-DEAD, `workshop:test-evidence/plan118-T2-PC-DEAD.json`).
- ★ `[ui]` **The pop-up of a question mark in the AI models box is cut short with "..."** — **DONE 2026-12-27** (plan 118, `6e080fa31`; row T2-BROKEN, `workshop:test-evidence/plan118-T2-BROKEN.json`).
- ★ `[ui]` **The connection line cuts its reason off with dots** — **DONE 2026-12-27** (plan 118, `5cc171498`; rows T2-SILENT, T2-BROKEN, `workshop:test-evidence/plan118-T2-SILENT.json`, `workshop:test-evidence/plan118-T2-BROKEN.json`).
- ★★ `[reply]` **A misspelled closing mark with no opening mark stays readable** — **DONE 2026-12-27** (plan 118, `6dc67d1f8`, `919e7cb6e`; row T2-STATUS, `workshop:test-evidence/plan118-T2-STATUS.json`).
- ★ `[reply]` **"Look it up" named an old empty Proton folder instead of the one the game uses** — **DONE 2026-12-27** (plan 118, `15f84ebd3`, `87f53801f`; rows T3-FOLDER, T3-FOLDER-OLDER, T3-FOLDER-LEFT, `workshop:test-evidence/plan118-T3-FOLDER.json`, `workshop:test-evidence/plan118-T3-FOLDER-OLDER.json`, `workshop:test-evidence/plan118-T3-FOLDER-LEFT.json`). Found on the Deck by row T2-FOLDER (`workshop:test-evidence/plan118-T2-FOLDER.json`) and fixed the same night. A card drive reads "the SD card", not its long number.
- ★ `[chat]` **"+" saved an empty "New chat" that took one of your ten places** — **DONE 2026-12-27** (plan 118, `70917037a`; rows T3-NEW-CHAT, T3-NEW-CHAT-WHILE, `workshop:test-evidence/plan118-T3-NEW-CHAT.json`, `workshop:test-evidence/plan118-T3-NEW-CHAT-WHILE.json`). A chat is saved with your first question and named after it; the bin is faded on a new one.
- ★★ `[reply]` **On a quick answer with no name to protect, hidden words could be read** — **DONE 2026-12-27** (plan 118, `16ad30369`, `e48580382`, `21578679f`, `30ad94791`, `e10813bed`, `6fc53b0b8`, `1506fd4a8`, `7fe0d1c7e`; rows T3-LOOSE, T3-TEN, T3-ALDUIN, `workshop:test-evidence/plan118-T3-LOOSE.json`, `workshop:test-evidence/plan118-T3-TEN.json`, `workshop:test-evidence/plan118-T3-ALDUIN.json`). Found on the Deck by rows T2-MARKS and T2-LOOSE. A badly written cover now stays one shut cover; words after it can end up inside. The raw mark seen on T3-MARKS is its own entry.
- ★ `[reply]` **"How does it end this time?" was not seen as a question about the ending** — **DONE 2026-12-27** (plan 118, `d421d5de0`; rows T3-END, `workshop:test-evidence/plan118-T3-END.json`). Found on the Deck by row T2-COVERS.
- ★★ `[reply]` **The safety line about deleting could end up inside a code box or under a cover** — **DONE 2026-12-27** (plan 118, `97abb67be`, `e10813bed`; rows T3-SAFETY, `workshop:test-evidence/plan118-T3-SAFETY.json`).

## Done lines moved out 2026-12-27 (plan 118, fifth sweep)

- ★ `[focus]` **The white frame stayed where a question had been after A moved it** — **DONE 2026-12-27** (plan 118, `f60173adc`; row T4-ROW-FRAME, `workshop:test-evidence/plan118-T4-ROW-FRAME.json`). The "N earlier" line still has Steam's frame.
- ★★ `[reply]` **A boss's name written another way (bold, hyphen, two lines, curly apostrophe) stayed readable** — **DONE 2026-12-27** (plan 118, `69ea2dd72`, `1857cdc4b`, `fa2c1dc42`, `4fda42c68`, `ab6079d52`, `9579f08b2`, `ed1f5e6d8`, `93a6f6c6f`; row T4-NAMES, `workshop:test-evidence/plan118-T4-NAMES.json`). The summed-up card's warning (`6f696cc27`) is tests only.
- ★ `[reply]` **A hidden boss could be named in the short line the AI writes while it works, or in a new chat name it offers** — **DONE 2026-12-27** (plan 118, `4ca84cf51`, `8d213b784`; rows T4-STATUS, T4-TITLE, `workshop:test-evidence/plan118-T4-STATUS.json`, `workshop:test-evidence/plan118-T4-TITLE.json`).
- ★ `[reply]` **A raw cover mark and an empty gray box flashed while a badly closed cover was written** — **DONE 2026-12-27** (plan 118, `3773bb46c`; row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`). A box "Code block incoming..." for 0.15 s is its own entry.
- ★ `[ollama]` **A press on "Checking..." could open a 1.5 GB update box nobody asked for** — **DONE 2026-12-27** (plan 118, `84a9b50a1`, `6a809126d`; row T4-CHECKING, `workshop:test-evidence/plan118-T4-CHECKING.json`). It still reads "Update the AI" for about 23 s when a silent AI answered within 10 minutes.
- ★ `[focus]` **The Accent menu moves the page to its top and starts on Light** — **DONE 2026-12-27** (plan 118, `fd40340ac`, `492e01ce1`, `943617b00`; row T4-ACCENT, `workshop:test-evidence/plan118-T4-ACCENT.json`). Counted as good enough by the session: never at the top again; the first shutting of the menu ends 6.6 points off, and the evidence file reads that as unclear.
- ★ `[ui]` **A question's bubble has never shown that it carried a picture** — **DONE 2026-12-27** (plan 118, `78362b988`, `160c9480d`; row T4-SIGN, `workshop:test-evidence/plan118-T4-SIGN.json`).
- ★★ `[reply]` **A closing mark stuck to a word can leave hidden words readable** — **DONE 2026-12-27** (plan 118, `8234cf900`, `8918f7eec`; rows T4-MARKS, T3-LOOSE, `workshop:test-evidence/plan118-T4-MARKS.json`, `workshop:test-evidence/plan118-T3-LOOSE.json`).
- ★★ `[reply]` **A cover on a bullet, then a lone mark four spaces in, can leave words readable** — **DONE 2026-12-27** (plan 118, `6b61a2e6c`; row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`).
- ★★ `[reply]` **A sentence right beside a second mark inside a cover is missing when you open it** — **DONE 2026-12-27** (plan 118, `c9edce97b`; row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`).
- ★★ `[reply]` **A line that is only a page tag, right above a cover, can leave the cover open** — **DONE 2026-12-27** (plan 118, `ae9884384`; row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`).
- ★★ `[reply]` **A spoiler mark spelled with an underscore draws no cover** — **DONE 2026-12-27** (plan 118, `0651a5d08`, `ce5e3df7f`; row T4-MARKS, `workshop:test-evidence/plan118-T4-MARKS.json`).
- ★ `[ui]` **In the Knowledge base section, the highlight on Update touches the lines above and below** — **DONE 2026-12-27** (plan 118, `5f6c47984`; row T2-UPDATE-FRAME, `workshop:test-evidence/plan118-T2-UPDATE-FRAME.json`).
- ★ `[ask]` **The question box could lose your words, or send them twice** — **DONE 2026-12-27** (plan 118, `032211073`, `8da6e9002`, `ddced1c98`, `31a5ed626`, `9977c8d50`; rows T2-ASK-CLOSE, T2-STOP-NEW, T2-DOUBLE, T2-MIC, `workshop:test-evidence/plan118-T2-ASK-CLOSE.json`, `workshop:test-evidence/plan118-T2-STOP-NEW.json`, `workshop:test-evidence/plan118-T2-DOUBLE.json`, `workshop:test-evidence/plan118-T2-MIC.json`).
- ★ `[ui]` **"Dismiss" in the microphone hint is still a white button** — **DONE 2026-12-27** (plan 118, `eea40f617`; row T2-GRAY, `workshop:test-evidence/plan118-T2-GRAY.json`). That part of the row passed; the row failed on other lines.
- ★ `[ui]` **Seen on test build 1: the Developer tab's closed lines ended in dots, a white button, "Rename chat slot"** — **DONE 2026-12-27** (plan 118, `9a1fdec8d`, `26a850105`, `86752924d`, `87dcf6bfd`; rows T2-DEVELOPER, T2-GRAY, `workshop:test-evidence/plan118-T2-DEVELOPER.json`, `workshop:test-evidence/plan118-T2-GRAY.json`). T2-GRAY failed on two other things, which have their own entry.
- ★★ `[reply]` **The Deck's power range and its rule for the AI leak into game answers** — **DONE 2026-12-27** (plan 118, `0de89555d`, `cf9782fd2`, `a1bb615ca`, `5b744c506`, `bd8202f4c`; row T2-WATTS, `workshop:test-evidence/plan118-T2-WATTS.json`).
- ★ `[reply]` **"Where is the key?" was answered about the plugin's own screen** — **DONE 2026-12-27** (plan 118, `21e398ec2`; row T2-WATTS, `workshop:test-evidence/plan118-T2-WATTS.json`).
- ★ `[ask]` **Of two crash questions one after the other, only one is kept** — **DONE 2026-12-27** (plan 118, `3ef1adc03`; row T2-CRASH-TWO, `workshop:test-evidence/plan118-T2-CRASH-TWO.json`).

## Done lines moved out 2026-12-27 (plan 118, sixth sweep)

- ★ `[chat]` **A question asked with no game running is filed under the chat's starting game** — **DONE 2026-12-27** (plan 118, `543e9dfac`; row T5-NO-GAME, `workshop:test-evidence/plan118-T5-NO-GAME.json`). That half of the row passed. Its third question failed and has its own entry.
- ★ `[chat]` **At ten chats, a question held for the delete box still makes a "New chat" first** — **DONE 2026-12-27** (plan 118, `f820b3dea`; row T5-TEN, `workshop:test-evidence/plan118-T5-TEN.json`).
- ★ `[chat]` **Stop pressed with another chat open marked that chat "Stopped"** — **DONE 2026-12-27** (plan 118, `a232afe61`; row T5-STOP-ELSEWHERE, `workshop:test-evidence/plan118-T5-STOP-ELSEWHERE.json`).
- ★ `[ask]` **"Hornet" does not match "Hornet in Greenpath"** — **DONE 2026-12-27** (plan 118, `ae303f97d`; rows T2-PLACE, T2-HORNET, `workshop:test-evidence/plan118-T2-PLACE.json`, `workshop:test-evidence/plan118-T2-HORNET.json`).
- ★ `[ask]` **X before any words leaves the question with nothing under it and no "Stopped."** — **DONE 2026-12-27** (plan 118, `68c9dfeeb`; row T5-X-LINE, `workshop:test-evidence/plan118-T5-X-LINE.json`).
- ★ `[ask]` **"A crash or log question" is said of two questions that are none** — **DONE 2026-12-27** (plan 118, `4a2675639`; row T5-MODE, `workshop:test-evidence/plan118-T5-MODE.json`).
- ★ `[focus]` **With the panel's focus lost, "Show reasoning" can land behind the question box** — **DONE 2026-12-27** (plan 118, `90bd9cb48`; row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`).
- ★ `[focus]` **With the panel's focus lost, Up or B out of opened reasoning is likely dead** — **DONE 2026-12-27** (plan 118, `195c1d18f`; row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`).
- ★ `[focus]` **Coming up into the opened thinking left its last line under "Show details"** — **DONE 2026-12-27** (plan 118, `e298de96b`, `6df6868fb`; row T5-REASONING, `workshop:test-evidence/plan118-T5-REASONING.json`).
- ★ `[ollama]` **With the AI on a PC, the models box heads its list "Installed on this Deck (2)"** — **DONE 2026-12-27** (plan 118, `44ab2ea17`; row T5-PC-LINE, `workshop:test-evidence/plan118-T5-PC-LINE.json`).
- ★ `[ollama]` **The update box is titled "Update Ollama?" while the button says "Update the AI"** — **DONE 2026-12-27** (plan 118, `7417e7e16`; row T5-UPDATE-WORDS, `workshop:test-evidence/plan118-T5-UPDATE-WORDS.json`).
- ★ `[reply]` **An answer can show raw "$\rightarrow$"** — **DONE 2026-12-27** (plan 118, `251d61134`, `08f454bc4`; row T5-MATHS, `workshop:test-evidence/plan118-T5-MATHS.json`).
- ★ `[reply]` **Answers with sums show raw signs like "$35/6$"** — **DONE 2026-12-27** (plan 118, `08f454bc4`; row T5-MATHS, `workshop:test-evidence/plan118-T5-MATHS.json`).
- ★ `[reply]` **Sentences about a picture that was not found go under a shut cover** — **DONE 2026-12-27** (plan 118, `13b3189d3`; row T5-PICTURE-LINE, `workshop:test-evidence/plan118-T5-PICTURE-LINE.json`).
- ★ `[reply]` **The Spy's list of lies under Show details is not covered by name** — **DONE 2026-12-27** (plan 118, `dfc224eb3`; row T5-SPY, `workshop:test-evidence/plan118-T5-SPY.json`).
- ★ `[reply]` **A closing line of backticks can cut off the rest of an answer** — **DONE 2026-12-27** (plan 118, `5e9d34913`; row T5-CLOSING, `workshop:test-evidence/plan118-T5-CLOSING.json`).
- ★ `[reply]` **A stray "</bonsai-spoiler>" tag is printed as words** — **DONE 2026-12-27** (plan 118, `1df453b7c`; row T5-STRAY, `workshop:test-evidence/plan118-T5-STRAY.json`).
- ★ `[reply]` **With a random character, one question could have two** — **DONE 2026-12-27** (plan 118, `64e4da3cf`; row T5-CHARACTER, `workshop:test-evidence/plan118-T5-CHARACTER.json`). Counted as passed by the session: "Show details" names no character, so that part of the row was written wrong, and the evidence file reads it as unclear.
- ★ `[ui]` **A finger tap on an underlined word opened the big box, and a second tap asked the AI** — **DONE 2026-12-27** (plan 118, `3067c531d`, `9c43fd037`; row T5-WORDS, `workshop:test-evidence/plan118-T5-WORDS.json`).
- ★ `[ui]` **Show details still says "Routed <model>" and "tokens"** — **DONE 2026-12-27** (plan 118, `980a937d9`; row T5-MODEL-WORDS, `workshop:test-evidence/plan118-T5-MODEL-WORDS.json`).
- ★★ `[reply]` **A code box left open before a broken list still shows a cover's words in Strategy** — **DONE 2026-12-27** (plan 118, `e37b271a0`; row T5-BOX, `workshop:test-evidence/plan118-T5-BOX.json`).
- ★★ `[reply]` **A boss inside a longer note title, such as "Doopliss (Chapter 4 boss)", stayed readable** — **DONE 2026-12-27** (plan 118, `08168c485`; rows T5-DOOPLISS, T5-DOOPLISS-NAMED, T5-THREE, `workshop:test-evidence/plan118-T5-DOOPLISS.json`, `workshop:test-evidence/plan118-T5-DOOPLISS-NAMED.json`, `workshop:test-evidence/plan118-T5-THREE.json`).
- ★★ `[reply]` **A small drawing in an answer could hold the plugin still for minutes** — **DONE 2026-12-27** (plan 118, `9dcce57be`; row T5-DRAWING, `workshop:test-evidence/plan118-T5-DRAWING.json`).
- ★ `[reply]` **An answer can begin with a stray line, "Checking Hollow Knight about ..."** — **DONE 2026-12-27** (plan 118, `994896269`; row T2-CRASH-SIX, `workshop:test-evidence/plan118-T2-CRASH-SIX.json`).
- ★ `[ui]` **"Show details" still says Speed, Strategy or Expert** — **DONE 2026-12-27** (plan 118, `dc59e165a`, `7916cf30c`; row T2-DETAILS, `workshop:test-evidence/plan118-T2-DETAILS.json`).
- ★ `[ui]` **Show details prints code words** — **DONE 2026-12-27** (plan 118, `7916cf30c`, `1c54fd101`; row T2-DETAILS, `workshop:test-evidence/plan118-T2-DETAILS.json`). The session counts the row as passed: `app_id` stands only in the Developer box, raw on purpose. The evidence file reads it as unclear.
- ★ `[reply]` **A boss's name is covered on the choice buttons but not in a list's title or steps** — **DONE 2026-12-27** (plan 118, `c5f703cc9`; row T2-PLACE, `workshop:test-evidence/plan118-T2-PLACE.json`). The covers half of the row passed.
- ★★ `[ask]` **Asking about a place counts as naming its boss** — **DONE 2026-12-27** (plan 118, `ae303f97d`, `6120e8fc5`; rows T2-PLACE, T2-HORNET, `workshop:test-evidence/plan118-T2-PLACE.json`, `workshop:test-evidence/plan118-T2-HORNET.json`).
- ★ `[KB]` **Note cards show "Desktop_mode" and "Steam_input" with the underscore** — **DONE 2026-12-27** (plan 118, `7f867f6b9`; rows T2-DETAILS, T5-TIP-NAME, `workshop:test-evidence/plan118-T2-DETAILS.json`, `workshop:test-evidence/plan118-T5-TIP-NAME.json`).
- ★★ `[reply]` **Of two bosses in one note title, asking about one also opened the other** — **DONE 2026-12-27** (plan 118, `506064ef4`; row T5-PAIR, `workshop:test-evidence/plan118-T5-PAIR.json`). Spellings such as "king krool" counting as naming him: tests on the PC only.

## Done lines moved out 2026-12-27 (plan 118, seventh sweep)

- ★ `[ui]` **Delete, rename and open chat, "Sum up" and "Navigation failed" hide the real error** — **DONE 2026-12-27** (plan 118, `8dfb3f332`, `a943cb691`; row T6-NOTICE, `workshop:test-evidence/plan118-T6-NOTICE.json`). A chat that will not open passed on test build 5, `workshop:test-evidence/plan118-T5-ERRORS.json`.
- ★ `[ui]` **The policy button's frame had no bottom edge, and the shortcut answer named a missing button** — **DONE 2026-12-27** (plan 118, `08b63af11`, `f4c6c4d31`; row T6-GRAY, `workshop:test-evidence/plan118-T6-GRAY.json`). The shortcut half passed on test build 5, `workshop:test-evidence/plan118-T5-GRAY.json`.
- ★★ `[reply]` **Opening the panel again could show a boss's name before the answer's notes had arrived** — **DONE 2026-12-27** (plan 118, `effaf9e3e`; rows T6-REOPEN, T6-REOPEN-OWN, `workshop:test-evidence/plan118-T6-REOPEN.json`, `workshop:test-evidence/plan118-T6-REOPEN-OWN.json`). The highlight half of **T6-REOPEN-OWN** could not be run and is still owed: the plugin never leaves the highlight on a shut cover.
- ★★ `[reply]` **"Suggest as a tip" wrote out what a shut cover hides** — **DONE 2026-12-27** (plan 118, `fd616dd88`; row T6-TIP, `workshop:test-evidence/plan118-T6-TIP.json`).
- ★★ `[reply]` **A power block with words stuck to its closing mark could leave a boss's name in a code box** — **DONE 2026-12-27** (plan 118, `9e73247ad`; row T6-GLUED, `workshop:test-evidence/plan118-T6-GLUED.json`).
- ★ `[focus]` **A on the chat's closed newest question lost the highlight, and its frame was cut** — **DONE 2026-12-27** (plan 118, `ef6fb2627`, `9f67db066`, `1d9c26b94`; row T6-NEWEST-2, `workshop:test-evidence/plan118-T6-NEWEST-2.json`).
- ★ `[focus]` **An opened note longer than the screen could not be read to its end** — **DONE 2026-12-27** (plan 118, `81b9dabeb`, `d853959aa`; row T6-NOTE-2, `workshop:test-evidence/plan118-T6-NOTE-2.json`).
- ★ `[reply]` **A hidden part in step 10 or later, closed four blanks in, can hide the rest of the answer** — **DONE 2026-12-27** (plan 118, `4d5d9b0bd`; row T6-DEEP-LIST, `workshop:test-evidence/plan118-T6-DEEP-LIST.json`). A mark further in than the words of its step still hides the lines below, on purpose.

## Done lines moved out 2026-12-28 (plan 118, eighth sweep)

- ★ `[ask]` **A how-to about a setting is called a crash or log question** — **DONE 2026-12-27** (plan 118, `ef5bf69f0`; row T7-TIP-WORDS, `workshop:test-evidence/plan118-T7-TIP-WORDS.json`).
- ★ `[chat]` **A finished chat has no "Was this helpful?" while another chat is being answered** — **DONE 2026-12-27** (plan 118, `ebc6297cc`; row T7-RATE, `workshop:test-evidence/plan118-T7-RATE.json`).
- ★ `[ui]` **The notes list in Settings still hides the real error** — **DONE 2026-12-27** (plan 118, `3576b814a`; row T7-NOTE-ERROR, `workshop:test-evidence/plan118-T7-NOTE-ERROR.json`).
- ★★ `[reply]` **With a hidden part in a list, the words after it can show only when the answer ends** — **DONE 2026-12-27** (plan 118, `67ab3518d`; row T7-LIST, `workshop:test-evidence/plan118-T7-LIST.json`).
- ★ `[chat]` **"Sum up this chat" could run for ever if something unexpected breaks** — **CLOSED 2026-12-28, cannot happen** (plan 118). Read from the code by the builder of the small fixes; its proof is `.scratch/p118/54/proof1.py`. No change made.
- ★ `[QA]` **One command to check that a change to the covers opened nothing** — **DONE 2026-12-27** (plan 118, `f2c33a889`, `7469f0c29`, `7881e7ad5`). A tool in the repo, nothing a player sees.

## Done lines moved out 2026-12-28 (plan 118, ninth sweep)

- ★★ `[reply]` **Words behind a one-line hidden part go under it when the answer is done** — **DONE 2026-12-28** (plan 118; `acf56fe48`, `869a2e33b`; row T8-BEHIND, `workshop:test-evidence/plan118-T8-BEHIND.json`). Only when the rest of the answer is tidy.
- ★★★ `[reply]` `[KB]` **When no note is found for a question, a boss's name is only covered if the AI covers it itself** — **DONE 2026-12-28** (plan 118; `cfd524bfa`, `e5e03ed1b`; rows T8-UNFOUND, -NO-BLINK, -UNFOUND-QUIT, -NO-STORY, `workshop:test-evidence/plan118-T8-UNFOUND.json`, `workshop:test-evidence/plan118-T8-NO-BLINK.json`, `workshop:test-evidence/plan118-T8-UNFOUND-QUIT.json`, `workshop:test-evidence/plan118-T8-NO-STORY.json`).
- ★ `[ollama]` **Cancel on "Also install the starter models?" still downloads the AI program** — **DONE 2026-12-28** (plan 118; `b2ae49871`, `9198786d2`; row T8-INSTALL, `workshop:test-evidence/plan118-T8-INSTALL-b15.json`).
- ★ `[reply]` **No line shows while the AI thinks without headings, for up to 22 s** — **DONE 2026-12-28** (plan 118; `481f2af47`, `0e6e61efd`; rows T8-THINK, -THINK-END, -THINK-HEAD, `workshop:test-evidence/plan118-T8-THINK.json`, `workshop:test-evidence/plan118-T8-THINK-END-b15.json`, `workshop:test-evidence/plan118-T8-THINK-HEAD.json`).
- ★ `[ui]` **A failed word search on the Search tab shows nothing** — **DONE 2026-12-28** (plan 118; `9baac0528`; row T8-SEARCH, `workshop:test-evidence/plan118-T8-SEARCH.json`).
- ★ `[reply]` **"Save to Desktop" writes the words of a hidden part into the note as plain text** — **DONE 2026-12-28** (plan 118; `ba8037ebc`, `bf4cfa05f`; row T8-DESKTOP, `workshop:test-evidence/plan118-T8-DESKTOP.json`).
- ★★ `[chat]` **A chat that cannot be saved lost your question and answer** — **DONE 2026-12-28** (plan 118; `4c9976c83` to `3b05116a2`, `f9124cd06`; row T8-CHAT-ERROR, `workshop:test-evidence/plan118-T8-CHAT-ERROR-b15.json`).
- ★ `[focus]` **Three Lefts in a row may never leave at three places** — **DONE 2026-12-28** (plan 118; `1470e07c3`, `2be9adad8`; row T8-THREE-LEFTS, `workshop:test-evidence/plan118-T8-THREE-LEFTS.json`). Readings on "Helpful" and "Wrong game or topic" **still owed**.
- ★★★★ `[ask]` **Change bonsAI's own settings by asking** — **DONE 2026-12-28** (plan 118; boards 27 and 28; rows T8-SET-ONCE, -OFFER, -SET-LOST, `workshop:test-evidence/plan118-T8-SET-ONCE-b15.json`, `workshop:test-evidence/plan118-T8-OFFER.json`, `workshop:test-evidence/plan118-T8-SET-LOST.json`; all T8-SET rows in testing-plan-118.md). English only.
