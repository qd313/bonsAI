# bonsAI Roadmap

Open bugs, fixes waiting for a check on the Deck, planned features, and everything closed since v0.5.0. Each list is
sorted from one star to six.

- **Knowledge base and RAG:** [roadmap-kb.md](roadmap-kb.md), long notes in [roadmap-kb-details.md](roadmap-kb-details.md).
- **Parked work and watched sightings:** [roadmap-shelved.md](roadmap-shelved.md).
- **Long notes for the items below:** [roadmap-details.md](roadmap-details.md), and a second file, [roadmap-details-2.md](roadmap-details-2.md), started 2026-11-24 when the first was full.
- **A third long-notes file,** [roadmap-details-3.md](roadmap-details-3.md), started 2026-12-19 (plan 112) when the first two were full. New long notes go there first.
- **Closed since v0.6.0:** [Done after v0.6.0](#done-after-v060). **Closed since v0.5.0:** [Done for v0.6.0](#done-for-v060), full record in [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).
- **Full detail of finished work:** [shipped features](archive/roadmap-completed.md) · [fixed bugs](archive/roadmap-bugs-fixed.md)
- **Maintainer decisions:** [audit/maintainer-decisions-locked.md](audit/maintainer-decisions-locked.md) · **QA rows:**
  [testing.md](testing.md), [testing-manual.md](testing-manual.md) · **Release notes:** [CHANGELOG.md](../CHANGELOG.md)
- **Checks only the maintainer can do:** [Twelve Checks Only You Can Do](https://claude.ai/code/artifact/3e5ec678-b219-439d-b952-139d75ff2db4).
  Anything a session finds that needs their eyes or fingers is added there, not left in a chat.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [House rules for this file](#house-rules-for-this-file)
- [Bugs](#bugs)
- [Features](#features)
- [Accepted](#accepted)
- [Verify](#verify)
  - [Bugs that need verification](#bugs-that-need-verification)
  - [Features that need verification](#features-that-need-verification)
- [Knowledge base and RAG](#knowledge-base-and-rag)
- [Shelved](#shelved)
- [Done after v0.6.0](#done-after-v060)
- [Done for v0.6.0](#done-for-v060)
<!-- /toc -->

## House rules for this file

1. **An entry is at most five lines**, in plain language, saying what a user would notice. Longer notes go to
   [roadmap-details.md](roadmap-details.md) or its second file [roadmap-details-2.md](roadmap-details-2.md) (open) or [archive/](archive/)
   (finished), linked, never deleted. New long notes go to whichever of the three has room, the newest first.
2. **Three lists: [Bugs](#bugs), [Features](#features), [Verify](#verify).** A new entry goes in the right list at its
   star position (ascending; within a star by tag, then title), with a tag. Knowledge base work lives in
   [roadmap-kb.md](roadmap-kb.md).
3. **Status words in Bugs and Features:** **OPEN** (nothing built) · **PARTIAL** (some built) · **ACCEPTED** (the
   maintainer chose to live with it; an accepted entry lives in its own **Accepted** list, in [roadmap-kb.md](roadmap-kb.md#accepted) for the knowledge base). Once fixed and unit-tested, an entry moves to **Verify**.
4. **When a Deck check is owed,** the entry moves to Verify in the same commit as the code (name the QA row). **When the
   check passes,** it moves to [Done](#done-after-v060) as one line and the full entry goes to the matching archive file.
   Never leave a finished item in Bugs or Features; never use a strike-through.
5. **Stars** are effort and risk: `★` easiest … `★★★★★` very high; `★★★★★★` extreme scope.
6. **Tags:** `[ask]` Ask bar · `[chat]` chat slots · `[chips]` preset chips · `[docs]` the documents · `[focus]` D-pad and
   ring · `[KB]` knowledge base · `[layout]` Main tab space · `[ollama]` models and routing · `[perms]` permissions ·
   `[platform]` build, deploy, tooling · `[QA]` testing · `[repo]` the repository and its old helper copies · `[reply]` the answer · `[tabs]` tab bar · `[ui]` everything
   else on screen · `[voice]` voice.
7. **Parked and watched items live in [roadmap-shelved.md](roadmap-shelved.md)**, not here. Move the whole block back
   when it restarts.

**Every Main-tab UI change also owes the free-play sweep** (row **QA-FREE-PLAY-01** in [testing-manual.md](testing-manual.md)):
walk the pane like a user and require every focused stop to also be visible. **Every screen-side change also owes the look check** (row **QA-LOOK-01**): run it on each tab it touches, on both screens, and look at one screenshot per tab.

**Maintainer note: pick the model before you pick up an item.** The routing table (which model plans, builds and lands
each kind of work) is in [AGENTS.md § 3](../AGENTS.md); the evidence is in [planning/33-model-routing.md](planning/33-model-routing.md).

---

## Bugs

- ★ `[focus]` **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points by itself after some page turns** — **OPEN, waiting on the maintainer; found 2026-11-26 (plan 108a block 0d); cause measured 2026-12-01 (plan 109).**
  **The maintainer's call:** watch that page turn with Reduce Motion on, then park the entry or keep it open. [Long notes](roadmap-details-2.md#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns-moved-by-plan-114)
  **2026-12-23:** on the Ollama tab too, the page glides back to its top (122 points) after a landing.
- ★ `[QA]` **Five saved Deck walks are older than wanted changes** — **OPEN, found 2026-12-20 (plan 112, Deck block 1c).**
  P86-SETTINGS-WALK, P93-M1-FOLDED-RING-SETTINGS and P93-M1-FOLDED-RING-OLLAMA (sections and a switch came and went since), P83-J1-SETTINGS-CARD (the card was removed on purpose, b6d8e9a64) and P98-ROUTE-01 (needs a chat with a route answer). Save them again or drop them.
- ★ `[QA]` **Possible faults the new D-pad tests point at, none seen** — **OPEN, noted 2026-12-22 (plan 113).**
  Four maybes, about the Update button, a Search row that moves, the paperclip's menu and a replaced answer. [Long notes](roadmap-details-3.md#possible-faults-the-new-d-pad-tests-point-at-none-seen-plan-113)
  **2026-12-23:** the moved Search row and the two paperclip faults are fixed (`0aac83a99`, `b3a2ef362`, `1f270ec51`; row **P114-FN**).
  **2026-12-23:** the replaced answer is fixed and landed (`c2f618b23`).
- ★ `[ask]` **Five small gaps in telling a Deck question from a game question** — **OPEN, found 2026-12-23 (plan 114, lane TH).**
  "My Deck runs hot" gets no heat notes, and an older test holds it so. "Stutters" does not count for what the AI is told. "Save power" inside a game counts.
  A very short answer with a power block still shows the wattage. "My deck" in a card game counts as the Deck.
- ★ `[reply]` **While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends** — **PARTIAL, found 2026-12-15 by the auditor of plan 111 lane NR; older than plan 111.**
  **Still open:** the bubble stays blank until the end (then shows whole). **Known, written down, not fixed:** a status written over two lines and stopped midway leaves its second line as the answer; a short model name saved by the old star stays in the try order beside the new one. Other broken forms still wait. [Long notes](roadmap-details-2.md#while-an-answer-with-a-broken-status-mark-is-still-being-written-the-words-after-the-mark-show-only-when-the-answer-ends-moved-by-plan-114)
- ★ `[reply]` **A finished answer with a broken status mark and a very long line leaves "ai-stat" on screen** — **OPEN, found 2026-12-23 (plan 114, lane SM).**
  It takes a broken mark and a line over 240 characters.
  **2026-12-23:** other broken-mark faults landed that day; none was checked against this one.
- ★ `[reply]` **An old answer about Deep Rock Galactic: Survivor repeats "Nitra" items over and over** — **OPEN, found 2026-12-23 (plan 114).**
  Seen in an old chat while looking; `workshop:test-evidence/plan114-B1-DOCK.json` names the chat. No other entry covers a looping answer.
- ★ `[ui]` **With one or two suggestions pinned, the words under "Frozen test chips" are not true** — **OPEN, found 2026-12-23 (plan 114, lane WD).**
  Seen on the Developer tab's row.
  **2026-12-23:** picked on board 19, tab 4, B: "1 of 3 pinned". Not landed.
- ★ `[ui]` **With the AI on a PC, the hint "Close your game" likely does not help** — **OPEN, found 2026-12-23 (plan 114, lane WD).**
  The AI is not using the Deck's memory then.
- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **OPEN, found 2026-12-23 (plan 114, lane WC).**
  One picture from a capture try is left in the Deck's library (20261223-080419.jpg).
- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **OPEN, noted 2026-12-23 (plan 114, lane MN), by reading only.**
  Same weakness the Accent menu had: the first choice is asked for the highlight while still hidden.
- ★ `[focus]` **Three small highlight faults round the answer being written** — **OPEN, noted 2026-12-23 (plan 114, lane WA).**
  The ring on an answer part still being written can overshoot the same way. On Retry the question's upper lines can still go under the title. Up from the whole answer may read early.
- ★ `[focus]` **Left to the round arrow can leave the highlight behind when the panel has lost focus** — **OPEN, noted 2026-12-23 (plan 114, lane PB).**
  On every newest question. Also: just after Stop, on an answer stopped after some words, the arrow sends the words in the box.
  **2026-12-23:** the "after Stop" half is fixed for the newest question (`ee9f33714`, `4ee535edc`).
- ★ `[ui]` **The chats menu's highlight is weak on a greyed row** — **OPEN, noted 2026-12-23 (plan 114, lane WC).**
- ★ `[reply]` **Three rare leftovers of broken status marks** — **OPEN, found 2026-12-23 (plan 114, second opinion on lane SM).**
  A capital I with a dot shows letters of a mark. A part ending "<bo" leaves "<bo" on screen. Words after a spoiler cover in the same paragraph make the cover and the earlier words leave the live screen.
  A spoiler cover stuck to a word with five backticks opened.
  **2026-12-23:** the capital I case (`07574d416`) and the five backticks (`312a4c33f`, `88b5433f0`) are fixed and landed. The other two are still open.
- ★ `[QA]` **Some back-end tests use this PC's real Ollama or a one or two second limit** — **OPEN, noted 2026-12-23 (plan 114, lane GH).**
  Six files list models on the real Ollama (read only). Sixteen hold limits of 1 to 2 seconds that a busy PC could miss. [The file names](roadmap-details-2.md#back-end-tests-that-use-the-real-ollama-or-a-short-time-limit)
- ★ `[focus]` **Two places where landing on a suggestion can still move the answer** — **OPEN, noted 2026-12-23 (plan 114, lane DK).**
  A full-height question box with a screenshot on the Deck's own screen moves it 29 points. The fallback step into the box lets the browser scroll to the cursor (273 points on the monitor).
- ★ `[repo]` **Leftovers of the D-pad clean-up: spots the check cannot see and more unused code** — **OPEN, noted 2026-12-23 (plan 114, lane UC).**
  Also a 2 August decision that kept the preview power code is out of date (the preview was retired on 24 October). [The list](roadmap-details-2.md#leftovers-of-lane-ucs-clean-up)
- ★ `[ask]` **The round arrow takes an attached picture with it** — ****OPEN, found 2026-12-23 (plan 114).**
  Asking again sends a picture that was attached for something else.
- ★ `[ask]` **Words typed in the question box can be written over** — ****OPEN, found 2026-12-23 (plan 114).**
  Stop before any word writes the question over words typed during an ordinary answer. "Ask anyway" empties the box, which is how it is built.
  Rare: after the round arrow's ask, with the panel closed and opened while it runs, a Stop before any word may do the same.
- ★ `[chat]` **The Session chip counts one less after a chat change** — ****OPEN, found 2026-12-23 (plan 114).**
  A fix is built, not landed.
- ★ `[chat]` **With the panel open, nothing tells you that the chat did not save** — ****OPEN, found 2026-12-23 (plan 114, lane LF, the auditor).**
  The save fails in silence.
- ★ `[focus]` **After A on the round arrow nothing has the highlight** — ****OPEN, found 2026-12-23 (plan 114).**
  A fix is built, not landed.
- ★ `[focus]` **B in the rename box puts the highlight on the tab bar** — ****OPEN, found 2026-12-23 (plan 114).**
  Not fixed. To be measured on the Deck first.
- ★ `[focus]` **With "What went wrong?" choices open, Down from the answer jumps over Helpful and Not really** — ****OPEN, found 2026-12-23 (plan 114).**
  The two buttons are skipped.
- ★ `[focus]` **Up out of the bottom buttons from the middle of a long answer throws the page to the answer's end** — ****OPEN, found 2026-12-23 (plan 114).**
  Measured 2900 to 5949 points, 10 of 10.
- ★ `[focus]` **LB then RB from the middle of an answer can leave the page near the answer's end** — ****OPEN, found 2026-12-23 (plan 114).**
  One run lost the reading place (`plan114-B7-MENU-BACK.json`), another came back to it (`plan114-B7-KEYBOARD-REAL.json`). Read both before fixing.
- ★ `[focus]` **With the panel's focus lost, underlined words in an answer are skipped** — ****OPEN, found 2026-12-23 (plan 114).**
  The short hint on arrival and "tap to hide" are skipped too. A fix is built, not landed. Also, in both states, Up from Helpful skips a last part of an answer that has no words.
- ★ `[focus]` **After Cancel on the download bar in a reopened panel, the highlight goes to "All games"** — **OPEN, a small wish, 2026-12-23 (plan 114).**
  It does not return to where you were.
- ★ `[ollama]` **The connection line stays green while Ollama is stopped and being started** — ****OPEN, found 2026-12-23 (plan 114).**
  The line says connected when it is not.
- ★ `[reply]` **A suggested reply that was stopped sends only its short caption on the round arrow** — ****OPEN, found 2026-12-23 (plan 114, lane PB2).**
  Right after Stop the arrow sends "I am at: ...". The saved copy sends the full question. Not fixed.
- ★ `[reply]` **An answer whose second part fails saves no details, and the live record keeps the error text as the reply** — ****OPEN, found 2026-12-23 (plan 114, lane SN looked).**
  The same holds for a broken-off answer and for "Clear session" in the middle of an answer. Not fixed.
- ★ `[reply]` **A line that starts with three backticks and also holds a longer cover can be read** — ****OPEN, found 2026-12-23 (plan 114, the second opinion on lane SM).**
  The hidden words show.
- ★ `[ui]` **An Up lands lower on the short Settings page** — ****OPEN, found 2026-12-23 (plan 114, Deck block 2).**
  The highlight goes down the screen on an Up press (`workshop:test-evidence/plan114-B2-P105-SECTIONS-AUTO-01.json`).
- ★ `[ui]` **"Clear session cache?" says "from RAM", but the chat's remembered subject on disk is emptied too** — ****OPEN, found 2026-12-23 (plan 114).**
  Meant to empty it. The words are not exact.
- ★ `[ui]` **While a chat is being summed up, no words say so, or that it is done** — ****OPEN, found 2026-12-23 (plan 114).**
  Picked on [board 19](demos/mockup-board-19/README.md), tab 2, A: a line at the end of the chat. Not landed.
- ★ `[ui]` **At "Open source only" the message does not say the community copy was passed over because of that level** — ****OPEN, found 2026-12-23 (plan 114).**
  Picked on [board 19](demos/mockup-board-19/README.md), tab 3, B: shorter, with a button. Not landed.
- ★ `[ui]` **At Text size Large, "Test connection" breaks into two lines and pokes out of its button** — ****OPEN, found 2026-12-23 (plan 114).**
  The hint beside it is squeezed into ten lines. Seen with the AI on a PC (`workshop:test-evidence/plan114-B7-LARGE.json`). A fix is built, not landed.
- ★ `[ui]` **At Text size Large, Search's word chips cut "galactic" and "survivor"** — ****OPEN, found 2026-12-23 (plan 114).**
  They read "gala..." and "survi..." (`workshop:test-evidence/plan114-B7-LARGE.json`). A fix is built, not landed. The game chip fading at the edge is the known sideways row.
- ★ `[ui]` **The AI models box's Advanced page says "Tier 1, 2, 3"** — ****OPEN, found 2026-12-23 (plan 114).**
  Words a player cannot read.
- ★ `[ui]` **With Reduce Motion on, a tab change still slides for a third of a second** — **OPEN, a small wish, 2026-12-23 (plan 114).**
  Our own movements stop. It looks like Steam's own tab movement; one read of Steam's own tabs would settle it (`workshop:test-evidence/plan114-B46-REDUCE-MOTION.json`).
- ★★ `[ask]` `[perms]` **Most crash questions do not get the game's log, even with "Read game & screenshot context" on** — **OPEN, found 2026-12-22 while planning; run through the real rules, not yet seen on the Deck.**
  Of twelve everyday crash questions three counted ("why is my game crashing" did; "Why did my game crash?", "my game keeps crashing" and "game won't launch" did not), while Auto called all twelve trouble. The rule is `question_matches_troubleshooting_log_context`, copied by hand in `troubleshootingAskHeuristic.ts`, so the note offering the switch is missed too. First job of [plan 115](planning/115-the-simpler-app.md).
- ★★ `[docs]` **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** — **OPEN, asked 2026-10-17.**
  Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. Still owed: the missing films, and the maintainer's yes to replace the old clips. [Long notes](roadmap-details-3.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second-plan-112-third-pass)
- ★★ `[platform]` **Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it** — **OPEN, one try of the released 0.6.0 left; found 2026-12-19 (plan 111 block O).**
  Left: try the released 0.6.0 once on the new Steam and Loader (plan 114's wipe block). Row **P111-O-STEAM-UPDATE** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#players-whose-steam-has-the-december-2026-update-need-decky-loader-400-and-nothing-tells-them-the-released-060-has-not-been-tried-on-it-moved-by-plan-114)
- ★★ `[reply]` **On Hades, story detail shows as plain text while an answer is being written** — **OPEN, failed on the Deck 2026-09-18; open until the three more questions are asked.**
  The reply streamed as plain text with no cover at any point. It was only in the hand-testing pages: row **HADES-UNNAMED-STREAM-01** in [testing-manual.md](testing-manual.md); `workshop:test-evidence/plan61-HADES-UNNAMED-STREAM-01-retry2.json`.
  **Measured again 2026-12-23:** the file says UNCLEAR, the auditor reads 2 of 2 as good; nothing to fix now. Three more questions before it closes (`workshop:test-evidence/plan114-B1-HADES.json`).
- ★★ `[ask]` **Words typed in the box vanish when the round arrow is pressed** — ****OPEN, found 2026-12-23 (plan 114).**
  Stop does not bring them back. A fix is built, not landed.
- ★★ `[ollama]` `[ui]` **The AI models box says "Installed (0)" when the Deck's own AI does not answer in time** — ****OPEN, found 2026-12-23 (plan 114).**
  It reads as if there were no models. Drawn on [board 19](demos/mockup-board-19/README.md), tab 1, but not understood; it is drawn again on board 20.

---

## Features

**Standing goal from the maintainer (2026-08-30):** buy back as much vertical room for the chat bubbles as possible; every
`[layout]` entry serves it. Items rated ★★★★★ or above carry a placeholder link to [bonsAI Issues](https://github.com/qd313/bonsAI/issues) in the archive;
replace it with a specific issue when one exists.

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24.**
  Nothing a person would notice. Two others were done in plan 79. **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json`, and move `packages/bonsai-mcp` off npm; both need a GitHub run to prove, which a session cannot make. [Plan § 5](../../bonsAI-workshop/archive/24-track-a-ci-baseline.md) · [Long notes](roadmap-details-2.md#two-small-build-setup-tidy-ups-left-deferred-on-purpose-in-2026-08).
- ★ `[QA]` `[platform]` **The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button** — **OPEN, seen 2026-11-19 (plan 107). Controller rig and stand-in.**
  Putting a build on the stand-in PC makes Decky show an error screen for every plugin until Steam restarts, and after that restart Steam ignores the pretend controller's Guide button. So the stand-in block of plan 107 could not run; it is still owed. See also "Finish the controller test rig" and "Stand-in Decks on the maintainer's PC" below. [Long notes](roadmap-details-2.md#the-stand-in-pc-a-deploy-makes-decky-draw-an-error-screen-and-afterwards-steam-no-longer-acts-on-the-rigs-guide-button).
- ★★ `[ask]` **Swap boss names the player never typed out of a chat before it is summed up** — **OPEN, an idea, filed 2026-11-30 from [plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); not started.**
  [Long notes](roadmap-details-2.md#swap-boss-names-the-player-never-typed-out-of-a-chat-before-it-is-summed-up-moved-by-plan-114)
- ★★ `[ask]` **Remove one answer from a chat, or keep it out of what the AI remembers** — **OPEN, an idea, filed 2026-12-01 from the maintainer's note on board 7, tab 8 ([plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md)); not started.**
  The maintainer asked how to delete a spoiler answer or keep it out of the chat's summary; today a chat has no way to remove one answer and no setting to stop summing up ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).
  It is related to plan 108c's call c4 (b), treating "spoilers are okay" answers like hidden notes, which was not picked for now, and to the idea right above. It changes what is seen and pressed, so it gets a mock-up before any build (the house rule of 2026-11-19).
- ★★ `[ask]` **Say what the wait is for** — **OPEN, an idea the maintainer liked on [board 12](demos/mockup-board-12/README.md), filed 2026-12-22; not started.**
  While an answer is being made, three short steps with the time left: notes found, waking the AI, writing. The times come from this Deck's own last waits and always say "about".
- ★★ `[chat]` **First-run ghost "New chat" label at the create position** — **OPEN, parked by decision.** The create position is the
  literal `[+]` (re-confirmed on board 8f; no decision heading of its own). Reopen that decision before building it.
  [Detail](roadmap-details.md#first-run-ghost-new-chat-label).
- ★★ `[chips]` `[ui]` **A switch that turns the suggestion chips off altogether** — **OPEN, maintainer's ask 2026-12-20; not started.**
  Settings can show one chip instead of two, but cannot show none. With the switch off, no suggestion chips show above the question box.
  To decide first, from a drawing: whether the answer gets that space back, and whether the other things that use the same spot (the help chip, the new-screenshot offer) still show. The Show details line should stay, and the D-pad must pass cleanly where the chips were.
- ★★ `[layout]` **Give the room under Steam's button-hint bar to bonsAI** — **OPEN, an idea, filed 2026-11-29 by the maintainer; the Deck test ran 2026-12-20: a style rule alone gives no room back; nothing built.**
  The same test showed that the controller rig does not cause the bar: with the rig unplugged and the panel opened by hand, the bar is still there and the panel is the same height. [Long notes](roadmap-details-2.md#give-the-room-under-steams-button-hint-bar-to-bonsai-moved-by-plan-114)
- ★★ `[perms]` **Ask for a permission in the chat, where it is needed** — **OPEN, design picked 2026-12-22 on [board 14](demos/mockup-board-14/README.md); planned in [plan 115](planning/115-the-simpler-app.md), not started.**
  Right after Ask, a card with Allow and Not now shows under the question, and the ring starts on Not now. Logs and screenshots, the microphone and saving to the Desktop all ask this way; downloads keep their own box. It never turns anything on by itself, never offers Allow under the Kids lock, and does not ask again after Not now.
- ★★ `[platform]` **Mods for games launched through Heroic** (GOG, Epic, Amazon) — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Heroic keeps its own list of installed games and their folders; the look reads it to find the game, since on the Deck such a game runs as a Steam shortcut with a made-up number. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games launched through Lutris** — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Lutris keeps a small database of its games and their folders; the look reads it the same way. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games from Windows launchers** (GOG Galaxy, the Epic Games Launcher) — **OPEN, filed 2026-10-27; plan 101 attempts it on the maintainer's Windows PC if one of them is installed there, else it stays open.** Each keeps its own list of installed games and their folders. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **PARTIAL: built 2026-11-17 (plan 105) then switched ON as the house style the same day (the maintainer's call). Filed 2026-09-08.**
  The model opens each answer with one short sentence that carries the point and gives nothing away. With it on, more than twice as many first sentences stood alone, but on ending questions the opening line sometimes gave a little away. On the Deck 2026-11-17 two questions passed and the ending question was unclear. Row **P105-HEADLINE-01** in [testing.md](testing.md) stays open. [Long notes](roadmap-details-2.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).
- ★★ `[reply]` **The folded reasoning line in the character's own voice** — **OPEN, optional, filed 2026-09-16 ([D106](audit/maintainer-decisions-locked.md#d106--locked-2026-09-16--after-the-fourth-feature-session-the-plain-reasoning-fold-first-the-session-as-a-tab-the-cards-six-rows-a-read-aloud-button-and-one-call-left-open)).**
  The plain folded line has shipped (Reasoning display, closed 2026-09-18), so this can be picked up. The mockup showed the line written in a character's voice, for example "See the booyakasha · 41 s" for Ali G.
  Not decided: a fixed phrase per character, or the model asked once each time. It must fall back to the plain line when the character is off or the phrase is missing. [Mockup page](https://claude.ai/artifact/2De58qirE34754PEZVPmdb).
- ★★ `[voice]` **Spoilers by voice** — **OPEN, filed 2026-09-08; waits on Voice follow-ups.**
  When a spoken answer reaches a hidden spoiler it says so and waits; "go on" unhides and reads it, anything else skips it. It needed the spoken answers of Read aloud, which were removed on 2026-10-16, so it waits for a call on whether it stands. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#spoilers-by-voice).
- ★★ `[voice]` **Voice follow-ups** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12.**
  For a few seconds after a spoken answer ends, the mic listens for four words: again, go on, stop, next. Read aloud and the setting this hung off were removed on 2026-10-16, so it waits for a call on a new home or a retirement. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Second look § 3](../../bonsAI-workshop/planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words) · [Long notes](roadmap-details-2.md#voice-follow-ups).
- ★★★ `[ask]` **One control for answers: Auto, Quick or Deep** — **OPEN, design picked 2026-12-22 on [board 14](demos/mockup-board-14/README.md); planned in [plan 115](planning/115-the-simpler-app.md), not started.**
  It takes the place of Mode, Reply style and Thinking (64 combinations today), and Auto becomes the starting choice. A boss still gets steps in Auto and Deep; when Auto misses one, "Give me steps" shows under the answer. The old controls move to the hidden Developer tab and Caveman becomes a character. It waits on Auto mode passing its owed Deck checks.
- ★★★ `[ollama]` **How fast is this model on this Deck** — **OPEN, planned 2026-09-06, six calls open ([D75](audit/maintainer-decisions-locked.md#d75--open-raised-2026-09-06--the-model-speed-readout-six-calls-before-anything-is-built)).**
  Next to each installed model: how fast it answered on this Deck last time, and a button to time it now with one fixed question. A last-ten record per model, a badge in the picker, a plain line under Show details; nothing is reordered. [Plan](../../bonsAI-workshop/planning/43-model-speed-readout.md).
- ★★★ `[ollama]` **Per-mode latency timeouts** — **OPEN, weighed and deliberately not built 2026-09-05.** Separate warning and
  give-up values per Ask mode. Dropped on purpose: the two values already run through sixteen files each and going per mode
  triples them, and it changes when a warning shows rather than what the plugin can do.
- ★★★ `[ollama]` **What bonsAI costs a running game** — **OPEN, asked for and measured 2026-09-20.**
  Writing an answer takes about a third of the frame rate in God of War, and the answer itself slows to about a third of its speed. Memory is the other half: an idle AI beside a light game left 1,476 MB free on 2026-11-23, and starting a game now lets the AI go. The real questions: what to reserve, and whether to say plainly what a question costs. Pairs with keep-alive. [Long notes](roadmap-details-2.md#what-bonsai-costs-a-running-game).
- ★★★ `[platform]` **bonsAI's own icon in the Quick Access Menu** — **OPEN, re-planned 2026-09-23, was ★★★★★★.**
  The free plugin Quick Tab already pins any Decky plugin as its own menu icon, so the wait on Decky's team is over. Left: a Deck test, then small fixes.
  Read from the code, not yet seen: in its own tab the reply-ready notice pops up while you look at the answer, and tapping it opens Decky instead. [Plan 66](planning/66-quick-tab-own-menu-icon.md).
- ★★★ `[reply]` **"Did it work?"** — **OPEN, an idea the maintainer liked on [board 12](demos/mockup-board-12/README.md), filed 2026-12-22; not started.**
  The next time the panel opens after boss advice, it asks once. Beat him closes the checklist and marks the answer as one that worked. Still stuck asks what goes wrong and leaves out what was already tried.
- ★★★ `[reply]` **Long answers fold into headings** — **OPEN, an idea the maintainer liked on [board 12](demos/mockup-board-12/README.md), filed 2026-12-22; not started.**
  The short answer stays open and the rest is a list of headings opened one at a time. First find out how often the Deck's models write headings. Plan it together with the reading mode of plan 85.
- ★★★ `[reply]` **The Spy opens as somebody else** — **OPEN, split off 2026-09-15 ([D105](audit/maintainer-decisions-locked.md#d105--locked-2026-09-15--the-fourth-feature-session-two-features-drawn-instead-of-built-the-spys-reveal-the-lighter-clear-and-the-wipe)).**
  On a random chance his first message introduces him as a different character from the list and he keeps it up. A character has no first message today, so this needs a greeting feature first.
  Decide before building: how often, whether the picker still shows Spy, and how the reveal reads.
- ★★★ `[ui]` **Achievement helper** — **OPEN, an idea the maintainer liked on [board 12](demos/mockup-board-12/README.md), filed 2026-12-22; not started.**
  A list of the achievements still missing in the running game; press one to ask how to get it, and hidden ones stay covered. First a Deck test: Steam's own calls for the list exist in the typings, but nobody has tried them from the plugin.
- ★★★ `[ui]` **Search density** — **OPEN.** Tighter, more scannable results with highlighted match tokens.
  [Detail](roadmap-details.md#focus--deck-ui-items-with-short-entries-as-filed).
- ★★★ `[voice]` **Headset mode** — **OPEN, filed 2026-09-08; waits on Wake-word listening and the Frame.**
  One switch turns on the wake word, reads every new answer aloud, and asks the model to answer for the ear. Read aloud was removed on 2026-10-16, so it waits for a call on whether it stands; no headset is being bought for now. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#headset-mode).
- ★★★★ `[ask]` **Change bonsAI's own settings by asking** — **OPEN, maintainer's ask 2026-12-24; not started.**
  Type or say "make the text bigger" or "hide more spoilers" and bonsAI offers the change on a small card under the question: the setting, what it is now, what it would become. Nothing changes until you press yes, and Undo puts it back.
  An umbrella entry in three steps: common wordings with no AI (★★★), any wording with the AI's help (★★★★), then advice that ends in an offer (★★★★). Permissions, wiping, downloads and the Kids lock stay out of its reach. Best built after [plan 115](planning/115-the-simpler-app.md), which renames and merges many settings.
  It changes what is seen and pressed, so it gets a mock-up first. [Long notes](roadmap-details-3.md#change-bonsais-own-settings-by-asking-filed-2026-12-24)
- ★★★★ `[ask]` **Connection doctor** — **OPEN, planned 2026-09-05, calls locked; the look picked on the mock-up board 2026-10-11.**
  When an Ask fails, the answer says what went wrong in one plain line and offers **Fix it for me**: a sheet runs the checks, lists each step it takes with a Stop button, then asks again. It also holds **Save a report**, a read-only report of the setup written to the Desktop. **Pass condition for every Deck check:** Stop must end the run at any step and change nothing after it. [Plan](../../bonsAI-workshop/planning/39-connection-doctor.md) · [Long notes](roadmap-details-2.md#connection-doctor).
- ★★★★ `[ask]` **Session context and user stash** — **PARTIAL; the notes half is BUILT 2026-10-12 (phase 1 complete): [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md). The live half (phase 2, the session bundle) stays on the backlog.**
  Short notes in your own words that Ask reads, like "I'm on a Steel Soul run", kept from a small card under an answer or by typing "remember …"; every note lives on the Search tab. An answer that read your notes says so in one line. The live half today is the Session context strip, with a turn count and a Clear button. [Long notes](roadmap-details-2.md#session-context-and-user-stash).
- ★★★★ `[layout]` `[tabs]` **Give the reclaimed height to the transcript** — **PARTIAL, steps 2 to 7 built and checked on the Deck's own screen 2026-10-09 ([plan 84](../../bonsAI-workshop/planning/84-more-room-for-the-answer.md)).**
  On the Deck's own screen the answer now has 295 points of height instead of 204. Still owed: the touch check of the tab bar (failed by hand 2026-10-18, row **P84-TABS-02**), the chats menu's New chat, Save to Desktop, Sum up and unread dots (Rename passed by hand 2026-10-18; Delete passed 2026-12-16, `workshop:test-evidence/plan111-P111-CONFIRM-GAP-z.json`) and a reduced-motion look on the Deck, every row on the TV, and step 9 (reading mode, its own short plan). Rows: [testing-manual.md](testing-manual.md#plan-84--more-room-for-the-answer-plan-84). [Long notes](roadmap-details-2.md#give-the-reclaimed-height-to-the-transcript).
- ★★★★ `[ollama]` **LAN custom model pull** — **OPEN, blocked on a choice among four ways to pull a model onto another computer on your network. No decision recorded.**
  The picker for typing a custom model name on the Deck itself already shipped. This is the same for a remote Ollama host. The four ways are written out in [the long notes](roadmap-details.md#ask--reply-items-with-short-entries-as-filed).
- ★★★★ `[platform]` **Llama.cpp provider spike** — **OPEN, research only; stays closed ([D99](audit/maintainer-decisions-locked.md#d99--locked-2026-09-12--after-the-frame-bench-two-not-yet-reading-aloud-goes-with-a-three-way-setting-and-a-clear-button-in-the-session-context-strip) call 1).**
  A go or no-go on running models through llama.cpp instead of Ollama on the Deck. Prior study: [llama-cpp-provider.md](../../bonsAI-workshop/archive/spikes/llama-cpp-provider.md) · [Detail](roadmap-details.md#platform--upstream-items-as-filed).
- ★★★★ `[platform]` **Steam Input layout parse** — **OPEN, planned 2026-11-19, [Plan 108d](planning/108d-steam-input-layout-parse.md).** Read the controller layout files so Ask knows what each button does in the running game.
  Not in scope: writing or changing controller layouts.
- ★★★★ `[QA]` `[platform]` **Finish the controller test rig** — **PRIORITY 1 (maintainer, 2026-09-24). PARTIAL: built and driving every Deck session; the rest planned 2026-11-19, [Plan 108e](planning/108e-finish-the-controller-test-rig.md).**
  Left: a second evening of the night run (the first passed 2026-11-23; row **OVERNIGHT-RUN-01** stays open), the maintainer's cold read of the morning page and the safety-stop check by hand, posting the drafted asks, the heavier night steps (each with a backup and a checked put-back), and the scheduled start after ten good nights. The ring read from a picture is parked ([shelved](roadmap-shelved.md)). [Plan 19](planning/19-controller-macro-test-rig.md) · [Program](../../bonsAI-workshop/planning/21-ai-owned-testing-program.md) · [Long notes](roadmap-details-2.md#finish-the-controller-test-rig).
- ★★★ `[repo]` `[focus]` **One D-pad helper, and a main screen that hands down less** — **OPEN; the tests came first and are done 2026-12-22 (plan 113), the rebuild is not started.**
  A player notices nothing. Many files remember D-pad stops in their own way, and the main screen hands 201 things to its tabs. Best done just before the next big D-pad change: it costs about six Deck rounds. [Plan 113](planning/113-one-dpad-helper-and-a-lighter-main-screen.md).
- ★★★★ `[reply]` **A note pinned in space** — **OPEN, filed 2026-09-08; needs the floating panel first.**
  In a headset, park the answer on a wall or table so it stays there while you play. The pretend headset can show it fixed in the room; a real headset judges whether it reads. No headset is being bought for now ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) call 3); this waits for the Frame. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
- ★★★★ `[reply]` **A wrist panel** — **OPEN, filed 2026-09-08; needs the floating panel first.**
  In a headset, a small panel rides on one controller: turn your wrist, read, drop your hand and it is gone. Only testable with a real headset and tracked controllers. This waits for the Frame ([D97](audit/maintainer-decisions-locked.md#d97--locked-2026-09-12-raised-2026-09-11--the-frame-features-four-calls-the-tips-go-the-voice-shape-and-the-anti-cheat-rule) call 3). [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md).
- ★★★★ `[tabs]` **Fewer tabs and plainer names, a middle ground** — **OPEN, design picked 2026-12-22 on [board 14](demos/mockup-board-14/README.md); planned in [plan 115](planning/115-the-simpler-app.md), not started.**
  Four tabs: Search, bonsAI, AI, Settings. Permissions and About become lines in Settings, and every name on the board's list gets its plain version. Search must still find the old names; the guide and its pictures change too. Build it after the one answer control, which removes some rows.
- ★★★★ `[ui]` **SteamOS spin hint card** — **OPEN, not started.** Notice a locked-down SteamOS variant and show a card that links to the right troubleshooting.
- ★★★★★ `[ollama]` **On-Deck model benchmark** — **OPEN, cut down on 2026-09-06; the call to retire it is open.**
  The idea: rank installed models by measured speed and offer that as the try order. If timings do not hold still it shrinks to a one-time readout, which is now its own three-star entry, [plan 43](../../bonsAI-workshop/planning/43-model-speed-readout.md). Desk study of this quarter's models: [plan 41](../../bonsAI-workshop/planning/41-deck-model-survey.md). [Long notes](roadmap-details-2.md#on-deck-model-benchmark).
- ★★★★★ `[platform]` **Steam Controller copilot (Ibex gen-2)** — **OPEN, not started.** Answers worded for the new controller and its Steam Input layouts.
  [Detail](roadmap-details.md#the-five-star-and-six-star-platform-items-as-filed).
- ★★★★★ `[platform]` **The floating panel inside SteamVR** — **OPEN, filed 2026-09-08; the bench works, nothing is built.**
  bonsAI's panel floating over any VR game, drawn by a small PC program, not a Decky plugin. **Locked rule:** it goes only through SteamVR's own panel door and never touches the game, to avoid an anti-cheat ban. On the bench a sample answer appeared in the headset view; pointing at it needs a real headset. [Findings](../../bonsAI-workshop/planning/53-steamvr-bench-findings.md) · [Long notes](roadmap-details-2.md#the-floating-panel-inside-steamvr).
- ★★★★★ `[QA]` `[platform]` **Stand-in Decks on the maintainer's PC** — **PARTIAL, planned 2026-09-23: one stand-in works, the rest is not built.**
  Up to four virtual Decks so several AI sessions can test at once instead of queuing for the one Deck. One stand-in works (this PC, since 2026-10-10); a stand-in's result never counts as a Deck pass. The rest comes after the controller test rig. [Plan 67](planning/67-stand-in-decks.md) · [Long notes](roadmap-details-2.md#stand-in-decks-on-the-maintainers-pc).
- ★★★★★ `[voice]` **Wake-word listening** — **OPEN, beta; planned 2026-11-19, [Plan 108g](planning/108g-wake-word-listening.md); conditional go, tests first.**
  Opt-in, always listening on the Deck for the word "bonsAI", then it hears your question and asks quietly. [Feasibility](../../bonsAI-workshop/planning/10-wake-word-listening-feasibility.md).
- ★★★★★★ `[platform]` **Deep mod AI hints** — **OPEN; planned in [plan 101](planning/101-deep-mod-ai-hints.md) (2026-10-27), nothing built.** Spot which mod tools a game uses, so answers can be mod-aware: the full look (the manager's own lists, the load order, the loaders' logs, the game's own settings), a Mods screen on the Search tab, a mods icon on the game tag, on SteamOS and on Windows.
  [Feasibility (August study)](../../bonsAI-workshop/planning/12-deep-mod-ai-hints-feasibility.md) · [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★★★★★ `[platform]` **One decision for three items: the SteamVR panel, leaving Decky, and reopening llama.cpp** — **OPEN, filed 2026-09-08. Not yet (2026-09-12): nothing is built until the maintainer says.**
  The question: does bonsAI grow a second way to run? Today the Python side has no network door, so a PC panel would have a screen and no brain. The Python side already runs on a Windows PC; still missing: a starter program and a way for a panel to reach it. [Long notes](roadmap-details-2.md#one-decision-for-three-items-the-steamvr-panel-leaving-decky-and-reopening-llamacpp).
- ★★★★★★ `[platform]` **Remote Play diagnostics layer** — **OPEN, not started.** When you stream a game, answers weigh encoding delay and whether the fix belongs on the host or the client.
  Noted in [09-steam-frame-companion-feasibility.md](../../bonsAI-workshop/archive/09-steam-frame-companion-feasibility.md) § B8.
- ★★★★★★ `[reply]` **In-game answer surface** — **OPEN, research only.** Read an answer without leaving the game. The full overlay waits on Valve's side.
  The toast slice has shipped (the answer's first lines in the popup, passed on the Deck 2026-09-28, [archive](archive/roadmap-completed.md#the-answers-first-lines-in-the-reply-ready-toast-closed-2026-09-28)).
  The same surface in a headset is **The floating panel inside SteamVR**; see [plan 49](../../bonsAI-workshop/planning/49-steam-frame-features.md).

---

## Accepted

The maintainer chose to live with these. They are not fixed and not hidden: each stays here with its reason. House rule 3 above says accepted entries live in a list like this one; the knowledge-base ones are in [roadmap-kb.md](roadmap-kb.md#accepted).

- ★★ `[focus]` **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens** — **ACCEPTED 2026-12-15 (plan 111 sweep K1, by the maintainer's word of 14 December, D148 call 6: Steam's doing); found 2026-11-20 on the Deck (plan 107).**
  [Long notes](roadmap-details-2.md#on-the-decks-own-screen-quick-access-closes-itself-when-one-of-bonsais-boxes-opens-moved-by-plan-114)

---

## Verify

Fixed, unit-tested and shipped, but not yet confirmed on the Deck. Owed QA row named in each entry; full evidence in
[testing.md](testing.md) / [testing-manual.md](testing-manual.md). Once a Deck run confirms one, move it in the same commit: a line into
[Done](#done-after-v060), the full entry into the matching archive file, drop it from here.

### Bugs that need verification
- ★ `[QA]` `[ui]` **Every tab once on the Deck's own screen, after the clean-up** — **VERIFY, by eye, for the maintainer; raised 2026-12-20 (plan 112).**
  Plan 112 compared old and new on the outside monitor only. With the cable out, open each tab once and look for cut text, overlaps and a highlight nobody can see. There is no measurement from before on that screen, so this is a look and not a comparison.
- ★ `[focus]` `[ollama]` **On Search, Permissions and About, the D-pad could not reach the download bar's Cancel** — **VERIFY, passed in part on the Deck 2026-12-15 (plan 107 lane X2; put back from Done in sweep K6 on the auditor's reading, A5).**
  Down from the last control lands on a whole Cancel and Up returns: on Permissions, on Search in one shape, and on About from the last link and from the QR code (`workshop:test-evidence/plan111-P107-X2-CANCEL-ROUTES-01-second-half-2b.json`). **Still owed:** Search with no match and with a note open, and a reopening with the ring on Cancel (it did not go back to Cancel by itself). Unproven, for the maintainer: Permissions under parental controls. [Long notes](roadmap-details-3.md#on-search-permissions-and-about-the-d-pad-could-not-reach-the-download-bars-cancel-plan-112-third-pass)
- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now "Removing the library…" shows at once and a second Remove is ignored. On the Deck 2026-11-20 the first half was unclear and the second could not run. Still owed: **CANCEL1118-LIB-REMOVE, by hand** (it removes the library). [Long notes](roadmap-details-2.md#remove-on-the-knowledge-library-showed-nothing-until-the-answer-was-back).
  **2026-12-23:** the second press opens no box: passed (`workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json`). The "at once" reading is **still owed**.
- ★ `[focus]` **After a question sent with Enter, the first Down reaches Stop** — **VERIFY, fixed 2026-12-11 (plan 110, lane BG3, `945d448f1`); passed on the Deck with the rig; the maintainer's Steam-keyboard check is owed.**
  A question sent with Enter now leaves the ring on the question box, as the Ask button does, so one Down reaches "Stop generation". On the Deck 2026-12-11 (build `928f0c438`) 3 of 3 Enter tries passed and the Ask-button control too (row **P110E-BG3-ENTER-RING-01**, `workshop:test-evidence/plan110-P110E-BG3-ENTER-RING-01.json`). **Still owed:** **P110E-BG3-HAND-01**, the maintainer's check: type a question with Steam's own keyboard, press its Enter; the keyboard closes and one Down reaches Stop (the rig types without the keyboard). [Long notes](roadmap-details-3.md#after-a-question-sent-with-enter-the-first-down-reaches-stop-plan-112-third-pass)
- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** — **VERIFY, fixed for all buttons 2026-09-29 (plan 77).**
  A press that opens no box no longer leaves a note that throws the ring back later. The box half passed on the Deck 2026-09-29. Still owed: the parental-lock half, which needs a child account with a PIN (row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md)). [Long notes](roadmap-details-2.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).
- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **VERIFY, fixed 2026-11-17 (plan 106).**
  When the chip goes away under the ring, the ring now moves on; the bar's Cancel also waits half a second after its job changes, so it cannot stop the wrong download. Tests only: on 2026-11-20 the Deck could not make two jobs overlap. [Dated notes](roadmap-details-3.md#the-2-jobs-chip-on-the-download-bar-has-no-hand-over-if-it-vanishes-under-the-ring). **Still owed:** nothing on the Deck; the half-second wait stays on the tests-only list for your yes or no (D148 answer 5). Row P107-TWO-JOBS-CHIP-01 is closed. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#the-2-jobs-chip-on-the-download-bar-has-no-hand-over-if-it-vanishes-under-the-ring).
- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107).**
  A model name with a slash can now be typed from a few named sites; such a model is tagged "Community copy", asks first, and is never used at "Open source only". **For the maintainer, not changed:** a copy counts as a known family when its name only starts like one. Unit-tested only. Owes row **P107-M1-COMMUNITY-COPY-01** in [the plan 107 test list](testing-plan-107.md), by a person's hand (the rig cannot type into the name box). [Long notes](roadmap-details-2.md#the-model-licence-rule-now-counts-community-copies-as-unknown-under-open-source-only).
  **2026-12-23:** a copy is tagged, never asked at "Open source only" and asked at the middle level (`workshop:test-evidence/plan114-B46-COMMUNITY-COPY.json`). Typing a name by hand is **still owed**.
- ★ `[platform]` **After Clear all data the plugin wrote no log until it was started again** — **VERIFY, fixed 2026-12-16 (plan 111, `499cedfc3`, `3a0dac548`; tests only); was OPEN, seen on the Deck 2026-12-16 (blocks Wb2 and Wc2).**
  After the wipe the log folder was empty, and still empty about 20 minutes later, although the plugin went on working (`workshop:test-evidence/plan111-P111-W22-WIPE-01.json`, `workshop:test-evidence/plan111-P111-W26-FIRST-ANSWER.json`). The wipe deleted the log file the running log still held open. Now the wipe closes that file, deletes every log, opens it again, and nothing about the log can stop the wipe. **Still owed:** one more wipe on the Deck, then a look at the log folder: it should hold a log with new lines. Row **P111-LOG-AFTER-WIPE** in [testing-plan-111.md](testing-plan-111.md).
- ★ `[platform]` **An unused X-sign style is left in `jobLook.ts`** — **VERIFY, fixed 2026-12-01 (plan 109 lane X1, `7e603f49e`); was OPEN, found 2026-11-20 (plan 107 lane X2's second opinion).**
  The unused X-sign style is deleted; a tidy-up, nothing should look different. [Dated notes](roadmap-details-3.md#an-unused-x-sign-style-is-left-in-joblookts). **Still owed:** your eye on the two pictures, that they look the same, row **P109-X1-DEAD-STYLE-01** in [testing-plan-109.md](testing-plan-109.md).
- ★ `[ui]` **On the Search tab, the game filter chips touch the edge of the panel** — **VERIFY, fixed 2026-12-01 (plan 109 lane G2, `5d0373da8`, test `1b0ead435`; the maintainer's pick, board 8 tab 2, A); was OPEN, found 2026-11-20 on the Deck (plan 107 block A1a).**
  A soft fade shows at the right edge while more chips wait that way; it goes at the end of the row, never shows when every chip fits, and takes no ring or press. Proven by tests only. The two Deck looks of 2026-12-01 and 2026-12-02 are in [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0): the fade passed, one-or-two games closed on tests only (the maintainer's word of 2026-12-01), and the look probe still flags the row. **Still owed:** that, row **P109-G2-SEARCH-FADE-01** in [testing-plan-109.md](testing-plan-109.md). On the checks page for your yes or no (2026-12-16).
- ★ `[ui]` **Under the Kids lock, the new Settings switch "Offer to ask about new screenshots" still looks usable** — **VERIFY, fixed 2026-12-14 (plan 111 lane KL, `e169a289b`, `0cdb9cae4`); was OPEN, noted 2026-12-11 (plan 110).**
  With the lock on, the switch is greyed and shows off, with the line "Parental controls keep screenshot notices off." under it, and A on it changes nothing; the saved choice comes back when the lock ends. The back end has heard the lock from load since 2026-12-12 (`8beee6fd0`, `fb3116cfe`). Tests only: **only your Kids-lock account can show it**, row **P111-KL-KIDS-SWITCH-01**.
- ★ `[ollama]` `[ui]` **On a Deck with no AI model, the one "Suggested" model was dimmed as "Research only" while "Open source only" was on** — **VERIFY, fixed 2026-12-15 (plan 111 lane TL, `c26a33950`); was OPEN, found by the drawer of board 11.**
  With the switch on, only an open-source model is suggested (today `qwen3.5:4b`); with nothing left, "Suggested" is not drawn. Owes row **P111-TL-SUGGESTED-FOSS** in [testing-plan-111.md](testing-plan-111.md) (the Deck).
- ★ `[ollama]` `[ui]` **The PC address box has no name a screen reader can read** — **VERIFY, fixed 2026-12-15 (`1a917b8f6`, `d99a38b13`); was OPEN, seen by the look check 2026-12-15 (block 2b).**
  The box was drawn with an empty label and the words "PC address" above it as plain text. It now carries those words as its name, on the Ollama tab and in the first-run popup. Nothing on screen changes. [Dated notes](roadmap-details-3.md#the-pc-address-box-has-no-name-a-screen-reader-can-read). **Still owed:** the first-run popup's copy of the box (not seen). Row **P111-PC-ADDRESS-LABEL** in [testing-plan-111.md](testing-plan-111.md).
- ★ `[focus]` **On the Search tab, pressing the word button that is already lit makes the highlight jump to the first match later** — **VERIFY, fixed 2026-12-23 (plan 114 lane FN, `c47954d83`); was found 2026-12-22 (plan 113); found in code, not seen on the Deck.**
  The jump comes at the next change: a letter typed, a note's switch, a game picked. `pickWord` in `src/features/search-tab/SearchTab.tsx` asks for the move, and setting the same word again redraws nothing, so the wish waits. Owed check **P113-SEARCH-WORD-TWICE** in [testing-plan-113.md](testing-plan-113.md).
  Owes row **P114-FN** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[reply]` **"From the notes" may not scroll into place when opened** — **VERIFY, fixed 2026-12-23 (plan 114 lane FN, `ac7678053`); was found 2026-12-22 (plan 113), in a throwaway test.**
  If anything on screen redraws in the instant after the press, the scroll is dropped (`src/features/knowledge-library/useKbNotesFold.ts`).
  Owes row **P114-FN** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[ask]` **The "Random" character switch is read one way by the back end and the other by the screen when the settings file holds a word** — **VERIFY, fixed 2026-12-23 (plan 114 lane HK, `cad641e07`); was found 2026-12-20 (second opinion on the settings list, plan 112).**
  If the file holds "false", "off", "no", "0" or an empty word instead of true or false, the back end reads Random as off (`ai_character_service.py`, lines 207 to 219) and the screen reads it as on (`bonsaiSettingsNormalizers.ts`, lines 223 to 225 and 454). Only a hand-edited or damaged file can hold that. No test covers it: `tests/contracts/settings-hostile-inputs.json` has no case for the five character settings. Fix: one reading on both sides, then add the case.
  Owes row **P114-HK** in [testing-plan-114.md](testing-plan-114.md) (the plugin opens and answers after the next deploy).
- ★ `[repo]` **`py_modules/backend/services/` holds only a start file that nothing imports** — **VERIFY, fixed 2026-12-23 (plan 114 lane HK, `dc4270d0d`); was found 2026-12-19 (plan 112).**
  The folder has one file, `__init__.py`: a header comment of five lines and no code. No code, test or script imports `backend.services` (the plan 86 move tools only mention the old layout). Fix: delete the folder, then run the back-end tests.
  Owes row **P114-HK** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[QA]` **One screen test file is not plain text, so a script that reads every file stops on it** — **VERIFY, fixed 2026-12-23 (plan 114 lane HK, `21a792609`); was found 2026-12-19 (plan 112 run).**
  `src/features/knowledge-library/KnowledgeBaseSection.update.test.tsx` has one stray byte (0x85, at byte 5060). The tests still run. A tool that reads every file as text fails on it. Fix: replace that byte with the character it was meant to be, then run the file's tests. The stray byte sits inside a check that a text is NOT on screen ("Downloading…"), so that check passes whatever the screen shows. Whoever mends it makes it fail once on purpose, to see it can fail.
  Nothing to see; its test is the proof. Listed under row **P114-HK** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[QA]` **Some back-end tests failed once for reasons that are not bugs in the plugin** — **VERIFY, fixed 2026-12-23 (plan 114 lane GH, `b215b9bc7` to `6e48556ea`, `f8c060d7a`, `5bca23fa2`); was seen 2026-12-19 and 20 (plan 112 run); the two screen-test parts are fixed (2026-12-22, `d30d46f83`, `6bbdfc8da`).**
  The Python ones were: a settings-file test got "Access is denied" while `settings.json.tmp` was renamed, two test files run as a pair miss a Decky setting, and two tests depend on the real clock. [Long notes](roadmap-details-3.md#some-back-end-tests-failed-once-for-reasons-that-are-not-bugs-in-the-plugin-plan-112-third-pass)
  Owes row **P114-GH**: three full passes in a row, then a green run on GitHub after the next push.
- ★ `[ui]` **The "picture too big" message names a screenshot choice that no longer exists** — **VERIFY, fixed 2026-12-23 (plan 114 lane WD, `c217053ba`); was found 2026-12-19 (plan 112, the troubleshooting guide's helper).**
  The message reads "The picture was too big for the AI to read. Try the Low screenshot quality" (`py_modules/backend/ask/ollama_chat_stream.py`, line 456). The lowest choice is now called "Save memory". Fix: change the words to name it, then check the message is still shown for a picture that is too big.
  Owes row **P114-WD** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[ui]` **A test row's name can be read on the Developer tab** — **VERIFY, fixed 2026-12-23 (plan 114 lane WD, `bf60589be`); was found 2026-12-20 (plan 112 run).**
  The words under "Force session RAG chips" end "For verifying SESSION-RAG-CHIPS-01 without waiting on the roll" (`src/features/developer/developerTabFolds.ts`, line 108). A player can read it. New words need a drawing or a one-line yes from the maintainer.
  Owes row **P114-WD** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[chips]` **The suggestion buttons match pieces of words, so a temple question gets heat buttons** — **VERIFY, fixed 2026-12-23 (plan 114, `d152d3c61`); was found 2026-12-22 (plan 114); read in the code, not tried. Lane TH.**
  "Temple" counts as "temp" and "Fantasy" as "fan" (`src/features/preset-carousel/presets.ts`, lines 282 and 428). [Facts](planning/assets/114-bug-facts.md).
  Owes row **P114-TH** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[ollama]` **On the Ollama tab, Update can come back for about 1.5 seconds after a yes** — **VERIFY, fixed 2026-12-23 (plan 114, `46ad5b7a5`); was found 2026-12-23 (plan 114, lane FN).**
  The guard is lost when the tab is drawn afresh. Deck row **P113-UPDATE-BOX-YES** in [testing-plan-113.md](testing-plan-113.md) decides if it shows.
- ★ `[ollama]` **"The Internet downloads setting could not be saved" can vanish** — **VERIFY, fixed 2026-12-23 (plan 114, `42106fa07`); was found 2026-12-23 (plan 114, lane RD).**
  It can go when the screen is redrawn.
  No Deck check filed; its test is the proof.
- ★ `[reply]` **After an answer that broke off, the pop-up says "kept" when nothing was kept** — **VERIFY, fixed 2026-12-23 (plan 114, `effad14ef`); was found 2026-12-23 (plan 114, lane AW).**
  Both pop-ups say it even when no chat was made or the save failed.
  Owes row **P114-AW** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[reply]` **While an answer is written, a closing status mark with no opening shows as raw text** — **VERIFY, fixed 2026-12-23 (plan 114, `9126ac257`); was found 2026-12-23 (plan 114, lane SM).**
  It stays on screen until the answer ends.
  Owes row **P114-SM** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[ui]` **The word "Community" sticks out of its yellow tag in the AI models box** — **VERIFY, fixed 2026-12-23 (plan 114, `d5f0f74fa`); was found 2026-12-23 (plan 114, Deck block 2).**
  By 3.7 points (`workshop:test-evidence/plan114-B2-MADE-UP-MODEL.json`).
  Not seen on the Deck.
- ★ `[ui]` **The PC address field is too narrow for its own address** — **VERIFY, fixed 2026-12-23 (plan 114, `d5ba084ab`); was found 2026-12-23 (plan 114, Deck block 2).**
  It shows only the first three parts of the address (`workshop:test-evidence/plan114-B2-KEYBOARD.json`).
  Not seen on the Deck.
- ★ `[reply]` **A Spy confession over several lines shows its lies and closing mark in the finished answer** — **VERIFY, fixed 2026-12-23 (plan 114, `89a9b925f`); was noted 2026-12-23 (plan 114, lane SM).**
  At the two heaviest accents this showed in nearly every answer from 15 December (`d2380fe9d`). Owes row **P114-SM** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[QA]` `[focus]` **Several places spread a local D-pad helper onto Decky buttons, and the D-pad check cannot see them** — **VERIFY, fixed 2026-12-23 (plan 114, `d4f4a5fab`); was found 2026-12-20 (plan 112 run).**
  `PullModelsFiltersStrip.tsx` (lines 200, 222, 246, 262, 289) and `PullModelsTryOrder.tsx` (lines 189, 327, 341) build the button's D-pad settings in a helper and spread them in, so `scripts/check-focus-patterns.mjs` does not read them. Nothing is known to be wrong; a wrong setting there would pass the check. The check is now wider; the old choice was to widen it or write the settings out where the button is.
  No Deck check, its test is the proof (row **P114-DC**).
- ★ `[repo]` **Code nothing uses: a colour function, one focus name, two leftover props, unused imports, and an old branch** — **VERIFY, fixed 2026-12-23 (plan 114, `a40a13541`, `023303a69`, `d1b76a54d`, `33513ea92`, `4af2019df`, `1dc19104e`); was found 2026-12-20 (plan 112 run); checked against the code that day.**
  `tierBackground` (`contextChipsFromSnapshot.ts`, line 122) is called only by its own test. The focus name `session-context-strip` is taken in `liveTurnFocusGraph.ts` (line 553) but nothing registers it, so that Steam hand-over never runs. Two functions in `focusNavigation.ts`, `isDownNavigationEvent` (line 81) and `isUpNavigationEvent` (line 87), have no caller, not even a test (searched 2026-12-20). [Long notes](roadmap-details-3.md#code-nothing-uses-a-colour-function-one-focus-name-two-leftover-props-unused-imports-and-an-old-branch-plan-112-third-pass)
  Owes row **P114-UC** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[ui]` **Greyed "Helpful" and "Not really" did not look greyed** — **VERIFY, fixed 2026-12-23 (plan 114 lane LG, `accf8302b`).**
  Used-up choices and a greyed "Suggest as a tip" were also seen not looking greyed; this fix names only Helpful and Not really. Owes row **P114-LG** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[focus]` **Two highlight faults: after the library was removed, and round a note in "Your notes"** — **VERIFY, fixed 2026-12-23 (plan 114 lane RR, `7a3a5025f`, `923cf896d`).**
  The highlight was lost when a removal ended while it stood on Remove, and the first note's highlight was cut at the top and left. Owes row **P114-RR** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[focus]` **Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened** — **VERIFY, fixed 2026-12-15 (plan 111 lane XF, `c14f015d7`, `0facc51af`; tests only); seen once on the Deck 2026-12-14 (plan 111 block M, the test chat of M7).**
  **Still owed:** the half with the page's focus lost cannot be made by the rig; it is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). Row **P111-XD-LONG-ANSWER-TRAP**. [Long notes](roadmap-details-2.md#down-can-get-stuck-inside-a-very-long-answer-and-frees-only-after-quick-access-is-closed-and-reopened-moved-by-plan-114)
- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now Left from the close X steps to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back now lands on the field (plan 109 lane PB; passed on the Deck 2026-12-02, row P109-PB-MODELS-BOX-01, `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). The typed-name halves (typing a name and pulling it) have not run, so row **P107-P1-TYPED-NAME-01** stays open for them. [Long notes](roadmap-details-3.md#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field-plan-112-third-pass)
- ★★ `[ollama]` `[ui]` **A Strategy answer can show "No response text." although the log says the model wrote text** — **VERIFY (the Deck cannot show it on purpose), fixed 2026-12-15 (plan 111 lane NR, `d2380fe9d`, `1218640d6`, `c18abe224`, `8645fe555`, `78b48f4ae`, `e31b6dd32`); was OPEN, seen twice 2026-12-10 (plan 110 Deck test, `qwen2.5:1.5b`).**
  [Long notes](roadmap-details-2.md#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-moved-by-plan-114)
- ★★ `[ollama]` `[ui]` **On the Deck's own screen, the AI models box shows one model row at a time under its filters** — **VERIFY, fixed 2026-12-15 (plan 111 lane MR, `34575111f`, `2b7489d66`, `15c045ccd`); was OPEN, found 2026-12-14 on board 10 (the maintainer's comment on tab 4); looked like this since at least 2026-12-01.**
  **Still owed (own screen):** Tiny with the AI on the Deck and most of the Large walk with it ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters-moved-by-plan-114)
- ★★ `[QA]` **GitHub's own test run has been red since 16 November, on ten pushes in a row** — **VERIFY, fixed 2026-12-23 (plan 114 lane GH, `b215b9bc7` to `6e48556ea`), not pushed yet; was found 2026-12-22 (plan 114); lane GH.**
  15 back-end tests failed there and passed here. All looked like faults in the tests, not the plugin; 12 are proven. The 15 are named in [the facts page, part 3](planning/assets/114-bug-facts.md#part-3-githubs-own-test-run-lane-gh).
  Owes row **P114-GH**: a green run on GitHub after the next push.
- ★★ `[reply]` **An opened spoiler cover can shut itself** — **VERIFY, fixed 2026-12-23 (plan 114 lane CS, `9c2dd7b90`, `4a53c261d`); was found 2026-12-22 (plan 113); found in tests, not seen on the Deck.**
  If the underlined-word list (`src/features/glossary/glossaryStore.ts`) arrives just after A, the answer is drawn afresh, the cover closes and the highlight is on nothing, even when the game has no words. The list normally arrives quickly, so the window is small.
  Owes row **P114-CS** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[ask]` **A game question with the word "thermal" in it is treated as a question about the Deck's power** — **VERIFY, fixed 2026-12-23 (plan 114, `09d92195f`, `56408b492`, `5e45a5af3`); was seen 2026-12-20 (plan 112 block 1b, build `83ede10a464b`); older than the clean-up.**
  In Auto mode, "In Portal 2 what is the thermal discouragement beam" got five notes about performance, a 15 W suggestion in the back-end log, and suggestion chips about Deck performance ("How do I balance FPS and battery?"). The answer stayed on the beam but was vague (`workshop:test-evidence/plan112-B1b-ASK-AUTO.json`). The single word counts as a power word in three places: `_POWER_WORDS_RE` in `py_modules/backend/power/tdp_intent.py` (line 86), the topic rule in `py_modules/backend/prompts/ask_topic_instructions.py` (line 41), and `("thermal",)` in `py_modules/backend/knowledge/compat_topic_router.py` (line 414). The fix asks for a second power word beside it (throttling, limit, paste, temperature) in each place, and search for any further place.
  Owes row **P114-TH** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[ask]` `[chips]` **A game question with no topic word still gets battery and frame rate buttons** — **VERIFY, fixed 2026-12-23 (plan 114, `0b87a8ab0`, `f38274624`); was found 2026-12-23 (plan 114, lane TH).**
  For example "Who is Wheatley?". Picked on board 17, tab 1, B: two game buttons, then "How well does this game run on Deck?". Built as picked.
  Owes row **P114-PA** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[focus]` `[reply]` **The first Up from the top of an answer lands on Retry instead of the question** — **VERIFY, fixed 2026-12-23 (plan 114, `7877e2c9c`, `c2f618b23`, `497b055c5`); was found and reproduced on the Deck 2026-12-22 (plan 113 block 1).**
  Likely fix: name the question's text (`focusOpenQuestionText`), as Up from the Show reasoning line does. Owes row **P114-UR** in [testing-plan-114.md](testing-plan-114.md). [Long notes](roadmap-details-2.md#the-first-up-from-the-top-of-an-answer-lands-on-retry-instead-of-the-question-moved-by-plan-114)
- ★★ `[chips]` **While a game runs, suggested questions name late bosses and areas** — **VERIFY, fixed 2026-12-23 (plan 114, `df40c9a6e`, `a9889b38b`, `ddece7714`, `c3f64cfbc`, `edf039769`); was found 2026-12-23 (plan 114, Deck).**
  Hades showed Theseus and Asterius and the Temple of Styx. Of 932 notes in 38 games, none says how late it comes; in 18 story games 90 of 180 buttons name a boss, an enemy or a place.
  [Buttons that give a boss away](https://claude.ai/artifact/MXWEkEMVKDd8wvh1gcbsfQ).
  Built as picked on board 18, no names until you say one (D153). Owes row **P114-PN** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[reply]` **A long numbered list started again at 1 in each part of an answer** — **VERIFY, fixed 2026-12-23 (plan 114 lane NL, `c6e40716d`, `ce8586de9`); was found on the Deck that day.**
  A list the AI wrote as 1 to 10 read 1, 2, 3, then 1 again (`workshop:test-evidence/plan114-B46-CHATS-MENU.json`). Owes row **P114-NL** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[reply]` **A stopped answer lost Show details and its notes card after a chat change** — **VERIFY, fixed 2026-12-23 (plan 114 lane SN, `d2319c4c5`, `dbea8bd27`).**
  Right after Stop it also showed the previous question's details; that half passed on a test build (`d2960bb6c419`, `workshop:test-evidence/plan114-B7-STOP-DETAILS.json`). The chat-change half owes row **P114-SN** in [testing-plan-114.md](testing-plan-114.md).
- ★★ `[focus]` **With the panel's focus lost, several things could not be reached or did not show the highlight** — **VERIFY, fixed 2026-12-23 (plan 114 lanes LO and LP, `76abb64ee`, `6b5746111`, `18773e020`, `a60c711d5`, `351ede9d1`, `432defdcf`).**
  Session panel lines, Left to Retry and the KB search chip passed on a test build (`4bb2e160bc73`, `workshop:test-evidence/plan114-B7-LP-LOST.json` half, `-LP-RETRY.json`, `-LP-KB-SEARCH.json`), no auditor read recorded. Owes row **P114-LP** in [testing-plan-114.md](testing-plan-114.md).
- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104); this is not proof the freeze is fixed.**
  With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-moved-by-plan-114)
- ★★★ `[reply]` **While an answer is being written, the page jitters and flickers as it scrolls** — **VERIFY, fixed 2026-12-11 (plan 110; `68141458b`, `0b10dfd1b`); reported 2026-12-10 by the maintainer, in their words: "there a bug while tokens stream in: the scroll jitters and flickers."**
  The page now follows a writing answer line by line instead of in hops every 0.4 seconds, and no longer pulls back when the answer gets shorter for a moment. On the Deck 2026-12-11 (build `928f0c438`), over 150 samples in 15 seconds the page never stepped back, and the longest pause between steps was about 0.43 seconds (row **P110-JITTER-AFTER**, `workshop:test-evidence/plan110-P110-JITTER-AFTER.json`). **Still owed: your eyes on the film.** It also shows two jumps outside the writing: the page goes back 615 px when you press Enter, and settles 360 px up when the answer ends. [Long notes](roadmap-details-3.md#while-an-answer-is-being-written-the-page-jitters-and-flickers-as-it-scrolls-plan-112-third-pass)
- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  Not a root fix: a watcher hides Steam's own tab row if it ever shows, and writes one log line when it does. The cause is not known. **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md), now a one-minute check). [Long notes](roadmap-details-2.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).
- ★★★★ `[ollama]` **An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it** — **VERIFY, built 2026-12-15 (plan 111 lane GM, `7707a2541`, `159a3c2dc`, `94fe2f962`, `b899c090a`); was OPEN, found 2026-12-10 by plan 110's Deck test.**
  [Long notes](roadmap-details-2.md#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it-moved-by-plan-114)

### Features that need verification

- ★ `[repo]` **Install bonsAI once from the README's address, as a new person would** — **VERIFY, owed since the 0.6.0 release (plan 99, step 9); no list carried it until now.**
  The release was published, but nobody has yet installed it from the address the README gives and used it from a clean start. For the maintainer's hands, or a Deck block that may wipe nothing. [Plan 99](planning/99-merge-to-main-and-the-0-6-0-release.md) stays in `docs/planning` until it is done.
- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60.**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Passed on the Deck by measurement (the agent chip's blue fill on 2026-11-17, `workshop:test-evidence/plan106-CHIP-BUTTON-06.json`). **Still owed: your eye** on the chip pictures (row **CHIP-BUTTON-05**) and on the agent chip (row **CHIP-BUTTON-06**). [Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Long notes](roadmap-details-2.md#make-the-preset-chips-look-more-like-chips).
- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  With no game running the panel now draws 56–58 frames a second while an answer streams (44–50 with the scramble on), against about 19–24 before; the maintainer's floor was 45. Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-own-redraws-were-costing-most-of-the-panels-frame-rate).
- ★★ `[ui]` **A notice after a Steam screenshot: "Ask about this screenshot"** — **VERIFY, built 2026-12-12 (plan 110d; the notice and the tap `ed5ea5ab5`, the logo `b3e42c110`, the Kids lock told at load `8beee6fd0` and `fb3116cfe`, the wipe stop `48bf6bcc6`); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). **The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? [Long notes](roadmap-details-2.md#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-moved-by-plan-114)
- ★★ `[ui]` **Draw the notice for an answer that broke off while the panel was closed** — **VERIFY, built 2026-12-23 (plan 114 lane AW, `a3c4d111a`, board 13 pick); was raised 2026-12-16 (plan 111, section 18.1 item 8); a drawing comes before anything is built.**
  Today the pop-up says "Ask failed" with a technical sentence (`src/features/answer/notices/bonsaiReplyReadyToast.ts`, lines 79 and 92). What a person should read instead, and where, is the maintainer's pick from a drawing.
  Owes row **P114-AW** in [testing-plan-114.md](testing-plan-114.md).
- ★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **VERIFY, built 2026-12-01 ([Plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); [D118](audit/maintainer-decisions-locked.md#d118--locked-2026-09-24-raised-2026-09-24--plan-68-the-chat-sums-itself-up-the-calls-from-discovery) call 14; [D145](audit/maintainer-decisions-locked.md) c1 to c8; the card line in `c106a14d2`).**
  **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. [Long notes](roadmap-details-2.md#a-spoiler-chance-rating-for-the-chats-own-summary-moved-by-plan-114)
- ★★★ `[ui]` **SteamOS Share path: the screenshot you just took is offered by the question box** — **VERIFY, built 2026-11-29 (plan 108f, lanes A and C); passed on the Deck in part.**
  Right after you take a screenshot, bonsAI offers it in the row above the question box, in the suggestion chips' place: Up, then A attaches it. The offer stays for two minutes, shows only with "Read game & screenshot context" on, and is not offered twice. bonsAI's own screenshot is offered the same way. **Still owed:** your hand checks P108F-HAND-01 and P108F-KIDS-01. [Long notes](roadmap-details-3.md#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box-plan-112-third-pass)
- ★ `[ask]` `[ui]` **"Ask anyway" sits inside the warning's own bubble** — **VERIFY, built 2026-11-20 (plan 107).**
  **Owed:** the maintainer's eye on the picture; row **P107-L1-ASK-ANYWAY-LOOK-01** in [the plan 107 test list](testing-plan-107.md). [Long notes](roadmap-details-2.md#ask-anyway-sits-inside-the-warnings-own-bubble-moved-by-plan-114)
- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plans 105 and 106); the landings passed on the Deck; the tab-end case was made 2026-12-15 and its pass or fail is your call.**
  Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was made on 2026-12-15 (the "AI voice & personality" section opened above the ring on the second Up; row **P111-N8-SECTION-ABOVE-RING**, `workshop:test-evidence/plan111-P111-N8-SECTION-ABOVE-RING.json`); the file gives no pass or fail word for its 2-point line, because every big jump was the ring moving to another control, and that is left to the maintainer. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-moved-by-plan-114)
- ★★★ `[focus]` **Smoother D-pad scrolling: the page slides to its new place instead of jumping** — **VERIFY, built 2026-11-27 ([Plan 108a](planning/108a-smoother-dpad-scrolling.md)); every Deck row passed the same day.**
  Reported 2026-10-13. On the six plain tabs a D-pad page turn is now drawn as a short hop and then a 180 ms slide (the maintainer's pick B, call a2); the page ends in the same place at the same press. **Still owed: the maintainer's two hand checks, P108A-EYE-01 and P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)); the look check's outside-screen half passed 2026-12-19 on all six tabs (row QA-LOOK-01). [Long notes](roadmap-details-3.md#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping-plan-112-third-pass)
- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **VERIFY, built 2026-11-23 ([Plan 108b](planning/108b-keep-alive-and-smart-unload.md), round 1).**
  **Still owed:** P108B-HAND-01, the maintainer's evening feel. [Long notes](roadmap-details-2.md#dynamic-keep-alive--smart-unload-moved-by-plan-114)
- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105).**
  The starter set comes first, as one checklist with tick boxes. The whole first-time setup passed on the Deck 2026-11-20 (row **P105-FIRST-RUN-STEPS-01**). [Dated notes](roadmap-details-3.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler). **Still owed:** the second language (not made: reading the code shows no translated words, and the Deck's language was never switched) and the offer itself, when the knowledge base is used. [Long notes](roadmap-details-2.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler).
- ★★★ `[ollama]` `[ui]` **The memory bar shows what is using the memory** — **VERIFY, built 2026-12-11 (plan 110c lanes MA and MB; `455224d43`, `e9856dab4`, `23fc19731`); passed on the Deck 2026-12-12 except what is listed.**
  The Ollama tab's bar now reads "Memory: X of Y GB in use" and splits the Deck's memory into bonsAI's AI, everything else and free. The game is counted in "Everything else" (your answer to c7, [D147](audit/maintainer-decisions-locked.md)). **Still owed:** P110C-HAND-01 (your hands: a finger tap, an evening of play). [Long notes](roadmap-details-3.md#the-memory-bar-shows-what-is-using-the-memory-plan-112-third-pass)
- ★★★ `[perms]` **Kids master lock** — **VERIFY.** Shipped 2026-08-09.
  When Steam says parental controls are locked, bonsAI turns the high-impact permissions off and greys their switches. With no lock set it passed on the Deck 2026-09-17 (**KIDS-REGRESS-01**). Still owed, needs a child account: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-LOCK-02** and the live Steam check (the maintainer skipped them on 2026-10-18 for that reason). [Long notes](roadmap-details-2.md#kids-master-lock).
- ★★★★ `[ask]` `[ollama]` **Auto mode: bonsAI picks the mode and the model for you** — **VERIFY, version one built 2026-12-11 (plan 110b; the rules `067d8a281` to `3afa49697`, the pick at the start `17f60b3e1`, the screen following each answer's mode `db59bd0a6`, Show details `1e1909d4c`, the menu's first line `928f0c438`; the rules reworked `6d928b261`; the choice buttons after a restart `275c3f3df`); the small-model half was dropped 2026-12-10 ([D147](audit/maintainer-decisions-locked.md), section 2b).**
  Auto is the first line of the mode menu. A question asked as Auto runs in Speed, Strategy or Expert, picked from its words in about 2 ms, and a mode picked by hand always wins. **Still owed:** your hand checks P110B-HAND-01 and P110B-TOUCH-01 (the Auto line). [Long notes](roadmap-details-3.md#auto-mode-bonsai-picks-the-mode-and-the-model-for-you-plan-112-third-pass)
- ★★★★ `[chat]` `[tabs]` **Search in bonsAI: a Search tab that also holds your notes** — **BUILT 2026-10-12, passed on the Deck except the checks listed as owed: [plan 90](../../bonsAI-workshop/planning/90-search-tab-and-your-notes.md), built under [plan 92](../../bonsAI-workshop/planning/92-feature-night-search-notes-models-tabs.md).**
  A Search tab left of Main finds words in your chats, the settings bonsAI can open, your notes and the game notes, with word buttons so the D-pad needs no typing. Before a word is picked it lists every note you have kept, with on and off switches. What plan 92 built and which checks passed are linked from the long notes. [Long notes](roadmap-details-2.md#search-in-bonsai-a-search-tab-that-also-holds-your-notes).

---

## Knowledge base and RAG

Moved to its own file: [roadmap-kb.md](roadmap-kb.md) — bugs, owed checks, next steps and the calls waiting on the
maintainer. Long notes: [roadmap-kb-details.md](roadmap-kb-details.md).

---

## Shelved

Parked work and watched sightings: [roadmap-shelved.md](roadmap-shelved.md).

---

<a id="done-after-v060"></a>

## Done after v0.6.0

Everything closed since v0.6.0 shipped (2026-10-24), one line each, newest first. When this section grows past the
size limit, its older blocks move to an archive file the way the v0.6.0 ones did.

- ★ `[ollama]` `[ui]` **A star dimmed because no PC address is set says "PC did not answer"** — **DONE 2026-12-23** (plan 114). It now says "No PC address" (`3be156216`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-STAR.json`).
- ★ `[ollama]` **Test on the Ollama tab says Ollama was started when nothing was started** — **DONE 2026-12-23** (plan 114). It now says it could not reach Ollama (`a85f07f3a`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-TEST-WORDS.json`).
- ★ `[ollama]` **A refused download's old line stays after downloads are switched off and on** — **DONE 2026-12-23** (plan 114). The line goes once downloads are allowed again from any tab (`901ff1dc9`). Seen on the Deck, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-REFUSED.json`).
- ★ `[reply]` **A question stopped before any words shows "Request cancelled." as if the AI said it** — **DONE 2026-12-23** (plan 114). It now says "Stopped." and has its round arrow (`03c4bf4b2`). Seen on the Deck, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-STOPPED.json`).
- ★ `[ui]` **In Settings, the Accent intensity menu is taller than the room under it, so the last choice, "Wild", cannot be seen** — **DONE 2026-12-23** (plan 114). The menu opens upward and all four choices are whole at Normal and at Large (`f58b3fb8d`, `5fb8fd47b`), test build `4bb2e160bc73` (`workshop:test-evidence/plan114-B7-ACCENT.json`). The row at the pane's top cannot be set up on the monitor, so a test holds it.
- ★ `[ui]` **At Text size Large the chats menu cuts "Save to Desktop note" short, to "Save to Desktop no"** — **DONE 2026-12-23** (plan 114). The button says "Save to Desktop" and is whole at both sizes (`9d8f0b4e4`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-CHATS.json`).
- ★ `[ui]` **Greyed rows of the paperclip's menu look usable** — **DONE 2026-12-23** (plan 114). The words look faded and the highlight stays bright (`a3f08ea7c`, `c2c222b83`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-PAPERCLIP.json`).
- ★ `[ui]` **The ring on the last row of the screenshot picker has its bottom line cut** — **DONE 2026-12-23** (plan 114). The ring is whole (`138abeacc`), seen at Normal text, test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-PICKER-END.json`).
- ★ `[ui]` **A slider's ring pokes about 3 pixels out of its card at both ends** — **DONE 2026-12-23** (plan 114). The ring stays inside its card at both ends, Normal and Large (`066a71961`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-SLIDER-END.json`).
- ★★ `[focus]` **With the ring in the dock (paperclip, mode, mic, Ask), every Left or Right press moves the answer behind it by about 70 points** — **DONE 2026-12-23** (plan 114). Walking the row no longer moves the answer (`1f6f4284a`, `6e65de7c7`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-DOCK-REAL.json`, `workshop:test-evidence/plan114-B7-DOCK-LEAVE.json`).
- ★★ `[focus]` **Coming back from Steam's menu can put the highlight round the whole long answer** — **DONE 2026-12-23** (plan 114). Right comes back to the answer part you left (`23eb7b83a`, `42f7620ca`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-MENU-BACK.json`, `workshop:test-evidence/plan114-B7-DOWN-WHOLE.json`).
- ★★ `[focus]` **The highlighted question slides under the chat's title while its answer is written** — **DONE 2026-12-23** (plan 114). It stays readable under the title while the answer is written (`b0c6dc55d`), one clean run, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-QUESTION-TOP.json`).
- ★★★ `[focus]` `[ui]` **Steam's on-screen keyboard covers the whole question box** — **DONE 2026-12-23** (plan 114). The question box stays above the keyboard (`8c0b7a912`, `bc6dd99d4`), outside monitor, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`, `workshop:test-evidence/plan114-B7-KEYBOARD-OTHER.json`). The Deck's own screen is not looked at.
- ★ `[focus]` **On Show details, A leaves the ring on the "Hide details" line, and the first chip is two Downs away; with a long Session list the ring walks all of it first** — **DONE 2026-12-23** (plan 114). Every stop met once in 14 presses with the long list, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-SD-SESSION-LIST-01.json`). Row P111-SD-SESSION-LIST-01.
- ★ `[reply]` **A kept half answer could end with a stray mark, such as a lone bold mark** — **DONE 2026-12-23** (plan 114). No stray star in 9 of 9 and no lost letters, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-21.json`, `workshop:test-evidence/plan114-B3-P111-PARTIAL-STRAY-MARK.json`). Row P111-PARTIAL-STRAY-MARK.
- ★ `[ollama]` `[ui]` **With the AI on a PC, a star on a model the PC does not have gives no notice** — **DONE 2026-12-23** (plan 114). The star is dimmed with its reason under the name (`1dddfa904`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-STAR.json`). Row P114-ST.
- ★ `[ollama]` **A download refused twice while the screen says downloads are on leaves no reason on screen** — **DONE 2026-12-23** (plan 114). The reason stays until the next press (`f8c41a562`, `2a4f28190`), test build `e2ba2a0b8c02` (`workshop:test-evidence/plan114-B7-REFUSED.json`). Row P114-RD.
- ★★ `[focus]` `[chat]` **Show details: on some chats the D-pad cannot reach the "This answer / Session" tab strip, so "Sum up this chat" cannot be pressed** — **DONE 2026-12-23** (plan 114). Down from Hide details lands on the strip with the page's focus lost too (`71289b739`), test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-1.json`). Rows P103-DETAILS-STRIP-01.
- ★★ `[ollama]` **Cancel on a model download was only heard when Ollama printed a line, and three short setup steps did not hear it at all** — **DONE 2026-12-23** (plan 114). A Cancel while Ollama was still being started was heard in 367 ms, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-CANCEL1118-PULL-EARLY.json`). Row CANCEL1118-PULL-EARLY.
- ★★ `[ollama]` **The first popup says the download is about 4.6 GB; the real total is about 6.1 GB (about 6.9 GB with the speech models and the voice engine)** — **DONE 2026-12-23** (plan 114). The popup gives the real totals; the whole setup passed on 2026-11-20. The second-language check is closed without the Deck: there is no second language (plan 114 check 18).
- ★★ `[ui]` **After you stop an answer, leave that chat and come back, Down from the answer loops and never reaches the question box** — **DONE 2026-12-23** (plan 114). A clean walk down to the question box, both parts whole, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-P107-FL-STOPPED-DOWN-01.json`). Row P107-FL-STOPPED-DOWN-01.
- ★★ `[reply]` `[ui]` **Three small wordings under an answer: a set of choices that could not be read, a checklist with no sentences, and the "No close match" line when nothing is covered** — **DONE 2026-12-23** (plan 114). The unreadable-choices words and the checklist alone were seen with a stand-in AI, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B3-P111-NW-UNREAD-CHOICES.json`, `workshop:test-evidence/plan114-B3-P111-NW-LIST-ALONE.json`); the notes line passed on 2026-12-15. The list's look is for your eye.
- ★★ `[ollama]` `[ui]` **The AI models box: four looks picked on board 11, for the Deck's own screen** — **DONE 2026-12-23** (plan 114). The last owed check, the notice on a star of a passed-over model, showed word for word, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-BX-STAR-DIMMED.json`). Row P111-BX-STAR-DIMMED.
- ★★★ `[ui]` **In every "are you sure?" box the ring starts for a moment on the button that wipes, before it moves to Cancel** — **DONE 2026-12-23** (plan 114). Two of two fast presses did nothing and the slow one cleared, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P111-CONFIRM-GAP.json`). Row P111-CONFIRM-GAP.
- ★ `[QA]` **Our chat-placing tool and the plugin could trip over one temporary file name** — **DONE 2026-12-23** (plan 114). Fixed (`c079d1d26`); 10 of 10 rounds with a question running lost nothing (`workshop:test-evidence/plan114-B3-PLACE-CHAT-TOOL-BUSY.json`).
- ★★ `[reply]` **Stop could lose the last letters when the AI fell silent mid-answer** — **DONE 2026-12-23** (plan 114). Fixed (`df9b0c97d`), 9 of 9 with no lost letter, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-21.json`).
- ★★ `[KB]` **Hidden spoiler box stays shut on games with no Steam ID and on name-first questions** — **DONE 2026-12-23** (plan 114). STRAT-SPOIL-NAME-01 passed with its control, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B5-STRAT-SPOIL-NAME-01.json`).
- ★★ `[KB]` **Thumbs-down: after Undo with a game running, Down stopped on the notes block** — **DONE 2026-12-23** (plan 114). Down after Undo moved on 12 of 12 presses with the page's focus really lost, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P102-UNDO-FOCUS-01.json`). Row P102-UNDO-FOCUS-01.
- ★★ `[KB]` `[focus]` **With the panel's page out of focus, Down from the notes block skips the open details panel and lands on the suggestion chips** — **DONE 2026-12-23** (plan 114). Down reaches the open details with the page's focus lost, test build `d2960bb6c419` (`workshop:test-evidence/plan114-B7-NUMBER-1.json`), after `71289b739`. Row P103-DETAILS-STRIP-01.
- ★★ `[KB]` **Headline first weakens the honest "no notes" opening on marked turns that keep their notes** — **DONE 2026-12-23** (plan 114). Marked in 2 of 3 wordings, both times opening with the honest sentence, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P109-KH1-HONEST-OPENING-01.json`). The third wording is its own entry in Bugs.
- ★★ `[QA]` **Two checks that need the page out of focus could only be proven by tests** — **DONE 2026-12-23** (plan 114). Both have now run with the page's focus really lost: P102-UNDO-FOCUS-01 (`workshop:test-evidence/plan114-B2-P102-UNDO-FOCUS-01.json`) and P103-DETAILS-STRIP-01 (`workshop:test-evidence/plan114-B7-NUMBER-1.json`).
- ★ `[ask]` **If only the screen side reloads, the last answer's note offer can show again** — **DONE 2026-12-23** (plan 114). The dismissed offer stayed away after a scripted reload of the screen part, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P93-B6-NOTE-OFFER.json`). Row P93-B6-NOTE-OFFER.
- ★ `[ollama]` **A made-up model name can pass "open source only", two release months in the models list are not real, and the chat-placing test script can lose a chat** — **DONE 2026-12-23** (plan 114). The made-up name passed, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-MADE-UP-MODEL.json`); the placing tool passed both halves (`workshop:test-evidence/plan114-B2-PLACE-CHAT-TOOL-IDLE.json`, `workshop:test-evidence/plan114-B3-PLACE-CHAT-TOOL-BUSY.json`). The release month is on no screen, so a test holds it.
- ★ `[ask]` **"Ask anyway" shows no sign it was pressed until the question starts** — **DONE 2026-12-23** (plan 114). "Asking..." at once and the button's place did not move, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B2-P107-A1-ASKING-01.json`). Row P107-A1-ASKING-01.
- ★ `[KB]` **After Remove on the library succeeds, the "Removing…" line goes a moment before the Update and Remove buttons do** — **DONE 2026-12-23** (plan 114). The line and buttons changed together, on the second try, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json`). Row P107-D2-LIBRARY-REMOVE-01.
- ★ `[ollama]` `[ui]` **AI model downloads are handed on to a storage site (`*.r2.cloudflarestorage.com`) that no download box names** — **DONE 2026-12-23** (plan 114). Every download box form has now been seen naming the site, the Browse models forms on the monitor, build `09f81fb38ab9` (`workshop:test-evidence/plan114-B46-STARTER-BOX.json`). Row P107-N1-SHORT-BOX-01.

**Nothing older is listed here.** Every closed line is in [the archive](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-12-23-plan-114-bookkeeping-size-trim), with links to the earlier moves. The next close is added above this line, newest first.

## Done for v0.6.0

Shipped as v0.6.0 on 2026-10-24; this section is now the record of that release. Everything closed since v0.5.0 (2026-07-15), one line each. Full record: [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).

How its Closed blocks were moved to that archive, sweep by sweep, is recorded [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part).
