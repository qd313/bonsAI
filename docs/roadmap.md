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

- ★ `[QA]` **Five saved Deck walks are older than wanted changes** — **OPEN, found 2026-12-20 (plan 112, Deck block 1c).**
  P86-SETTINGS-WALK, P93-M1-FOLDED-RING-SETTINGS and P93-M1-FOLDED-RING-OLLAMA (sections and a switch came and went since), P83-J1-SETTINGS-CARD (the card was removed on purpose, b6d8e9a64) and P98-ROUTE-01 (needs a chat with a route answer). Save them again or drop them.
- ★ `[ask]` **Five small gaps in telling a Deck question from a game question** — **OPEN, found 2026-12-23 (plan 114, lane TH).**
  "My Deck runs hot" gets no heat notes, and an older test holds it so. "Stutters" does not count for what the AI is told. "Save power" inside a game counts.
  A very short answer with a power block still shows the wattage. "My deck" in a card game counts as the Deck.
- ★ `[reply]` **While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends** — **PARTIAL, found 2026-12-15 by the auditor of plan 111 lane NR; older than plan 111.**
  **Still open:** the bubble stays blank until the end (then shows whole). **Known, written down, not fixed:** a status written over two lines and stopped midway leaves its second line as the answer; a short model name saved by the old star stays in the try order beside the new one. Other broken forms still wait. [Long notes](roadmap-details-2.md#while-an-answer-with-a-broken-status-mark-is-still-being-written-the-words-after-the-mark-show-only-when-the-answer-ends-moved-by-plan-114)
- ★ `[reply]` **A finished answer with a broken status mark and a very long line leaves "ai-stat" on screen** — **OPEN, found 2026-12-23 (plan 114, lane SM).**
  It takes a broken mark and a line over 240 characters.
  **2026-12-23:** other broken-mark faults landed that day; none was checked against this one.
- ★ `[ui]` **With the AI on a PC, the hint "Close your game" likely does not help** — **OPEN, found 2026-12-23 (plan 114, lane WD).**
  The AI is not using the Deck's memory then.
- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **OPEN, found 2026-12-23 (plan 114, lane WC).**
  One picture from a capture try is left in the Deck's library (20261223-080419.jpg).
- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **OPEN, noted 2026-12-23 (plan 114, lane MN), by reading only.**
  Same weakness the Accent menu had: the first choice is asked for the highlight while still hidden.
- ★ `[focus]` **Three small highlight faults round the answer being written** — **OPEN, noted 2026-12-23 (plan 114, lane WA).**
  The ring on an answer part still being written can overshoot the same way. On Retry the question's upper lines can still go under the title. Up from the whole answer may read early.
- ★ `[ui]` **The chats menu's highlight is weak on a greyed row** — **OPEN, noted 2026-12-23 (plan 114, lane WC).**
  The greyed bin beside the chat's name does the same (by reading, 24 December).
- ★ `[reply]` **Three rare leftovers of broken status marks** — **OPEN, found 2026-12-23 (plan 114, second opinion on lane SM).**
  A capital I with a dot shows letters of a mark. A part ending "<bo" leaves "<bo" on screen. Words after a spoiler cover in the same paragraph make the cover and the earlier words leave the live screen.
  A spoiler cover stuck to a word with five backticks opened.
  **2026-12-23:** the capital I case (`07574d416`) and the five backticks (`312a4c33f`, `88b5433f0`) are fixed and landed. The other two are still open.
- ★ `[QA]` **Some back-end tests use this PC's real Ollama or a one or two second limit** — **OPEN, noted 2026-12-23 (plan 114, lane GH).**
  Six files list models on the real Ollama (read only). Sixteen hold limits of 1 to 2 seconds that a busy PC could miss. [The file names](roadmap-details-2.md#back-end-tests-that-use-the-real-ollama-or-a-short-time-limit)
  The one that failed on GitHub for this is fixed (`a228a9266`).
- ★ `[focus]` **Two places where landing on a suggestion can still move the answer** — **OPEN, noted 2026-12-23 (plan 114, lane DK).**
  A full-height question box with a screenshot on the Deck's own screen moves it 29 points. The fallback step into the box lets the browser scroll to the cursor (273 points on the monitor).
- ★ `[repo]` **Leftovers of the D-pad clean-up: spots the check cannot see and more unused code** — **OPEN, noted 2026-12-23 (plan 114, lane UC).**
  Also a 2 August decision that kept the preview power code is out of date (the preview was retired on 24 October). [The list](roadmap-details-2.md#leftovers-of-lane-ucs-clean-up)
- ★ `[ask]` **Words typed in the question box can be written over** — ****OPEN, found 2026-12-23 (plan 114).**
  Stop before any word writes the question over words typed during an ordinary answer. "Ask anyway" no longer empties the box (`a25beb1eb`, tests only).
  Rare: after the round arrow's ask, with the panel closed and opened while it runs, a Stop before any word may do the same.
- ★ `[focus]` **Up out of the bottom buttons from the middle of a long answer throws the page to the answer's end** — ****OPEN, found 2026-12-23 (plan 114).**
  Measured 2900 to 5949 points, 10 of 10.
- ★ `[focus]` **LB then RB from the middle of an answer can leave the page near the answer's end** — ****OPEN, found 2026-12-23 (plan 114).**
  One run lost the reading place (`plan114-B7-MENU-BACK.json`), another came back to it (`plan114-B7-KEYBOARD-REAL.json`). Read both before fixing.
- ★ `[focus]` **With the panel's focus lost, a short hint and "tap to hide" may be skipped** — **PARTIAL, found 2026-12-23 (plan 114); underlined words are stops again (`workshop:test-evidence/plan114-B7-LW-WORD-2.json`, fourth test build `a24f75596f0b`).**
  Still open: the short hint on arrival, "tap to hide" and shut covers (by reading), and Up from Helpful skips a last part of an answer that has no words.
- ★ `[focus]` **After Cancel on the download bar in a reopened panel, the highlight goes to "All games"** — **OPEN, a small wish, 2026-12-23 (plan 114).**
  It does not return to where you were.
- ★ `[ollama]` **The connection line stays green while Ollama is stopped and being started** — ****OPEN, found 2026-12-23 (plan 114).**
  The line says connected when it is not.
- ★ `[reply]` **A suggested reply that was stopped sends only its short caption on the round arrow** — **OPEN, found 2026-12-23 (plan 114, lane PB2).**
  Right after Stop the arrow sends "I am at: ...". The saved copy sends the full question. A finished suggested reply seems to do the same (by reading only, 24 December).
- ★ `[reply]` **An answer whose second part fails saves no details, and the live record keeps the error text as the reply** — ****OPEN, found 2026-12-23 (plan 114, lane SN looked).**
  The same holds for a broken-off answer and for "Clear session" in the middle of an answer. Not fixed.
- ★ `[reply]` **A line that starts with three backticks and also holds a longer cover can be read** — ****OPEN, found 2026-12-23 (plan 114, the second opinion on lane SM).**
  The hidden words show.
- ★ `[ui]` **"Clear session cache?" says "from RAM", but the chat's remembered subject on disk is emptied too** — ****OPEN, found 2026-12-23 (plan 114).**
  Meant to empty it. The words are not exact.
- ★ `[ui]` **The word "Tier" still shows where a player reads it** — **PARTIAL, to draw, plan 117; found 2026-12-23.**
  The AI models box is clear of it (`workshop:test-evidence/plan114-B7F-NB-UNKNOWN.json`), sixth test build `12ed9a046bbb`. A suggestion still asks about "model policy tiers" (`workshop:test-evidence/plan114-B7F-NB-UNKNOWN-2.json`), and the box before a model with other terms says "Tier 2" (picked: plain words, [board 21](demos/mockup-board-21/README.md)).
- ★ `[chat]` **The highlight takes 1.65 to 1.89 s to return after the rename box, and a Down in that time does nothing** — **OPEN, found 2026-12-24 (plan 114).**
  The rest is the plugin's redraw (`workshop:test-evidence/plan114-B7F-CM-RETURN-TIME.json`), sixth test build `12ed9a046bbb`.
- ★ `[focus]` **Left on a question row of the Session panel moves the highlight out to Steam's left column** — **OPEN, found 2026-12-24 (plan 114).**
  Right brings it back. Not known whether new or old.
- ★ `[focus]` **The hand-over to a whole answer can silently do nothing after some redraws** — **OPEN, found 2026-12-24 (plan 114); seen in tests only.**
  Nothing happens on that press.
- ★ `[reply]` **A paragraph split across two parts of a long answer shows a line break that is not in the text** — **OPEN, found 2026-12-24 (plan 114).**
  The Copy button carries the same stray line.
- ★ `[reply]` **Nine backticks, or six with a word, above a normal spoiler cover can go wrong** — **OPEN, found 2026-12-24 (planning 116, run on the code alone).**
  [Why](planning/assets/116-bug-facts.md#lane-cv-covers-that-open-or-eat-words).
- ★ `[reply]` **An answer that is too long to keep still throws away the words** — **OPEN, found 2026-12-24 (plan 114, lane CW).**
  The fix for a cut connection does not cover this case.
- ★ `[reply]` **The waiting line may say "trying another model" while that model is already writing** — **OPEN, found 2026-12-24 (plan 114, lane CW), by reading only.**
  Not seen on the Deck.
- ★ `[ollama]` **An Ollama that is there but broken reads "no answer" for good** — **OPEN, found 2026-12-24 (plan 114, lane NB).**
  The words do not tell a silent AI from a broken one.
- ★ `[ui]` **A setup pop-up closed while its connection test was out can still save its address** — **OPEN, found 2026-12-24 (plan 114).**
  The answer that comes late saves it.
- ★ `[ui]` **Show details prints code words** — **OPEN, found 2026-12-24 (planning 116).**
  "wiki_no_patch" and "Embed: 12 ms" read as they stand.
- ★ `[ask]` **A boss named in the chat you came from still counts after a chat change** — **OPEN, small, found 2026-12-24 (planning 116).**
  It can lift a cover or a button name in the new chat.
- ★ `[ollama]` **While the Deck's AI is silent the Ollama tab's button reads "Install Ollama"** — **OPEN, to draw, plan 117; found 2026-12-24.**
  Ollama is installed (`workshop:test-evidence/plan114-B7F-NB-SILENT.json`), sixth test build `12ed9a046bbb`. The connection test already has words for "not on this Deck".
- ★ `[ui]` **With the AI on a PC and nothing answering, the AI models box shows a raw timeout text** — **OPEN, to draw, plan 117; FAILED on the Deck 2026-12-24.**
  "Could not list models. RPC timeout after 13000ms: test_ollama_connection" (`workshop:test-evidence/plan114-B7F-NB-PC.json`), sixth test build `12ed9a046bbb`. Look where else such text reaches the screen.
- ★ `[reply]` **When nothing of an answer had arrived, the chat says "Ollama request failed for model ... Check the Deck plugin log."** — **OPEN, to draw, plan 117; found 2026-12-24.**
  Proposed: "No answer arrived: the connection to the AI was lost. Press the round arrow on your question to ask again."
- ★ `[ui]` **The pop-up of a question mark in the AI models box is cut short with "..."** — **OPEN, to draw, plan 117; found 2026-12-24.**
  "... so bonsAI cannot tell if this model is installed." Shorter words are needed.
- ★ `[ui]` **At Text size Large the AI models box cuts a long model name** — **OPEN, small, found 2026-12-24 (plan 114).**
  It reads "gemma4:e2b-it-...".
- ★ `[QA]` **Two tests to add: the open-licence names on screen, and Stop after a second model takes over** — **OPEN, found 2026-12-24 (plan 114, the auditor).**
  A test holds three of the seven names only (add the list to `tests/contracts/community-copy-levels.json`). Stop while the second model answers after an early cut, or with its words behind a cover, is untested.
- ★ `[QA]` **The screen tests' stand-ins put Steam's mark on at once after a plain move, which is not true to the Deck** — **OPEN, found 2026-12-24 (plan 114).**
  On the Deck the mark comes one frame late (`workshop:test-evidence/plan114-B7G-LR-MARK-TIME.json`). 51 answer tests need work first. Keep one walk with the instant mark, such as the Ollama walk across "AI models", or a double move passes unseen.
- ★ `[chips]` **With the game notes off, changed game and back on, the old game's note buttons may show** — **OPEN, found 2026-12-24 (plan 114), by reading only.**
  Not seen on the Deck.
- ★ `[chips]` **After you name somebody from a story, a "How do I beat ...?" button can give something away** — **OPEN, a call for you, to draw, plan 117; found 2026-12-24.**
  It stands above the box after nearly every answer. Naming somebody unlocks the name (a locked rule), but "beat" tells more (`workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`, ninth test build `e946aaea47a7`).
- ★ `[ask]` **A strategy choice does not keep the question's picture, and sends one that is in the box now** — **OPEN, found 2026-12-24 (plan 114).**
- ★ `[ui]` **A question's bubble has never shown that it carried a picture** — **OPEN, to draw, plan 117; found 2026-12-24.**
- ★ `[ask]` **The low-memory warning adds nothing for a picture** — **OPEN, found 2026-12-24 (plan 114); never measured.**
- ★ `[ask]` **The same words asked again without a picture can send an older question's picture** — **OPEN, rare, found 2026-12-24 (the auditor).**
  It takes an ask without a picture that failed and was not saved, after an older one with a picture.
- ★ `[reply]` **An answer that is only an unfinished choice menu shows "No response text."** — **OPEN, found 2026-12-24 (the auditor, number 7).**
  Seen with the stand-in AI (`workshop:test-evidence/plan114-B7I-N7.json`, tenth test build `e1767f0294ba`). Another cause than the Strategy entry under Verify.
- ★ `[ollama]` **In the AI models box, a community copy in the PC's list has no "Community copy" tag** — **OPEN, to draw, plan 117; found 2026-12-24.**
  It is not dimmed and has a place in the try order although "Open source only" is on (`workshop:test-evidence/plan114-B7I-STOP-FACE.json`, tenth test build `e1767f0294ba`). Built that way since the PC list began.
- ★ `[ui]` **Used-up choices and a greyed "Suggest as a tip" do not look greyed** — **OPEN, seen 2026-12-23 (plan 114).**
  The fix for "Helpful" and "Not really" did not cover them.
- ★ `[focus]` **With the panel's focus lost, a slider's knob shows no highlight** — **OPEN, found by reading (plan 116 facts, lane LF).**
  [Where](planning/assets/116-bug-facts.md#lane-lf-what-still-goes-wrong-when-the-panel-has-lost-its-focus).
- ★ `[focus]` **With the panel's focus lost, other tabs jump in Steam's big steps** — **OPEN, found by reading (plan 116 facts, lane LF).**
- ★ `[focus]` **With the panel's focus lost, "Show reasoning" can land behind the question box** — **OPEN, found by reading (plan 116 facts, lane LF).**
- ★ `[focus]` **With the panel's focus lost, the reason under "Sum up" stays hidden** — **OPEN, found by reading (plan 116 facts, lane LF).**
- ★ `[ui]` **The memory warning can contradict itself by rounding** — **OPEN, found 2026-12-24 (plan 114).**
  It can read "Too big by 0.1 GB: needs 4.0, room for 4.0." (`workshop:test-evidence/plan114-B7J-AA-PICTURE-HEAVY.json`, eleventh test build `35e537e3b6f6`).
- ★★ `[chat]` `[reply]` **Asked in the same chat, the small AI gives an older answer again** — **OPEN, found 2026-12-24 (plan 114). For plan 117, the most important one handed on.**
  Also after the game has changed: a Hades question got the God of War answer (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`).
  Also when the right rule was attached, 2 of 2 (`workshop:test-evidence/plan114-B6B-NUMBER-10.json`), and after a test answer (`workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01.json`).
  Look at what of the chat goes along when the running game changes. Nothing on screen says the answer is an old one.
- ★★ `[ask]` `[perms]` **Most crash questions do not get the game's log, even with "Read game & screenshot context" on** — **OPEN, found 2026-12-22 while planning; run through the real rules, not yet seen on the Deck.**
  Of twelve everyday crash questions three counted ("why is my game crashing" did; "Why did my game crash?", "my game keeps crashing" and "game won't launch" did not), while Auto called all twelve trouble. The rule is `question_matches_troubleshooting_log_context`, copied by hand in `troubleshootingAskHeuristic.ts`, so the note offering the switch is missed too. First job of [plan 115](planning/115-the-simpler-app.md).
- ★★ `[docs]` **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** — **OPEN, asked 2026-10-17.**
  Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. Still owed: the missing films, and the maintainer's yes to replace the old clips. [Long notes](roadmap-details-3.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second-plan-112-third-pass)
- ★★ `[platform]` **Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it** — **OPEN, one try of the released 0.6.0 left; found 2026-12-19 (plan 111 block O).**
  Left: try the released 0.6.0 once on the new Steam and Loader (plan 114's wipe block). Row **P111-O-STEAM-UPDATE** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#players-whose-steam-has-the-december-2026-update-need-decky-loader-400-and-nothing-tells-them-the-released-060-has-not-been-tried-on-it-moved-by-plan-114)
- ★★ `[reply]` **A question about how a story turns out can still get the answer in plain view** — **PARTIAL, the list of phrases widened 2026-12-24 (plan 114, `59a5ab260`, `6174dac15`).**
  On 25 fresh ways of asking, 1 was caught before and 11 are now. 2 of 38 ordinary questions are covered for nothing, one of them before too.
  A list of phrases catches about half of what people think of, so a better way is wanted (to draw, plan 117). On the Deck two story questions were covered from the first words (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`, eleventh test build `35e537e3b6f6`).
- ★★ `[ask]` **After Enter on Steam's keyboard the keyboard stays open over the answer until B** — **OPEN, found 2026-12-24 (plan 114 evidence, plan 116 lane KE).**
  3 of 3 (`workshop:test-evidence/plan114-B7-KEYBOARD-REAL.json`). The code means to close it.
- ★★ `[reply]` **Words can vanish from an answer after a cut choice box** — **OPEN, found 2026-12-24 (planning 116, run on the code alone).**
  The length limit cuts the box, the next part holds a cover, and the words are gone from the finished answer. [Lane CB](planning/assets/116-bug-facts.md#lane-cb-words-that-vanish-after-a-cut-choice-box-two-stars-worse-than-filed).

---

## Features

**Standing goal from the maintainer (2026-08-30):** buy back as much vertical room for the chat bubbles as possible; every
`[layout]` entry serves it. Items rated ★★★★★ or above carry a placeholder link to [bonsAI Issues](https://github.com/qd313/bonsAI/issues) in the archive;
replace it with a specific issue when one exists.

- ★ `[platform]` **Two small build-setup tidy-ups left, deferred on purpose in 2026-08** — **PARTIAL, carried over 2026-09-24 from plan 24.**
  Nothing a person would notice. Two others were done in plan 79. **Still open, for the first session after 0.6.0:** name the package manager's version in `package.json`, and move `packages/bonsai-mcp` off npm; both need a GitHub run to prove, which a session cannot make. [Plan § 5](../../bonsAI-workshop/archive/24-track-a-ci-baseline.md) · [Long notes](roadmap-details-2.md#two-small-build-setup-tidy-ups-left-deferred-on-purpose-in-2026-08).
  **2026-12-24:** planned in [plan 117](planning/117-nine-features-and-0-7-0.md) (lane 10), proven by a push after its first round.
- ★ `[QA]` `[platform]` **The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button** — **OPEN, seen 2026-11-19 (plan 107). Controller rig and stand-in.**
  Putting a build on the stand-in PC makes Decky show an error screen for every plugin until Steam restarts, and after that restart Steam ignores the pretend controller's Guide button. So the stand-in block of plan 107 could not run; it is still owed. See also "Finish the controller test rig" and "Stand-in Decks on the maintainer's PC" below. [Long notes](roadmap-details-2.md#the-stand-in-pc-a-deploy-makes-decky-draw-an-error-screen-and-afterwards-steam-no-longer-acts-on-the-rigs-guide-button).
- ★ `[ui]` **Should the chat move down to the summing-up line when you press "Sum up this chat" after a long answer?** — **OPEN, a call for you, to draw, plan 117; raised 2026-12-24.**
  Built as picked: the line stands far below what you see. Nothing is done without your word.
- ★ `[perms]` **Should the Kids lock cover "Use models bonsAI does not know" and "Open source only"?** — **OPEN, a call for you, to draw, plan 117; raised 2026-12-24.**
  Today the lock covers the five permissions, not the model switches.
- ★★ `[ask]` **Swap boss names the player never typed out of a chat before it is summed up** — **OPEN, an idea, filed 2026-11-30 from [plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); not started.**
  [Long notes](roadmap-details-2.md#swap-boss-names-the-player-never-typed-out-of-a-chat-before-it-is-summed-up-moved-by-plan-114)
- ★★ `[ask]` **Remove one answer from a chat, or keep it out of what the AI remembers** — **OPEN, an idea, filed 2026-12-01 from the maintainer's note on board 7, tab 8 ([plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md)); not started.**
  The maintainer asked how to delete a spoiler answer or keep it out of the chat's summary; today a chat has no way to remove one answer and no setting to stop summing up ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).
  It is related to plan 108c's call c4 (b), treating "spoilers are okay" answers like hidden notes, which was not picked for now, and to the idea right above. It changes what is seen and pressed, so it gets a mock-up before any build (the house rule of 2026-11-19).
- ★★ `[ask]` **Say what the wait is for** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  While an answer is being made, three short steps with the time left: notes found, waking the AI, writing. The times come from this Deck's own last waits and always say "about".
  Picked: One line with the stage and the time left.
- ★★ `[chat]` **First-run ghost "New chat" label at the create position** — **OPEN, parked by decision.** The create position is the
  literal `[+]` (re-confirmed on board 8f; no decision heading of its own). Reopen that decision before building it.
  [Detail](roadmap-details.md#first-run-ghost-new-chat-label).
- ★★ `[chips]` `[ui]` **A switch that turns the suggestion chips off altogether** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  Settings can show one chip instead of two, but cannot show none. With the switch off, no suggestion chips show above the question box.
  To decide first, from a drawing: whether the answer gets that space back, and whether the other things that use the same spot (the help chip, the new-screenshot offer) still show. The Show details line should stay, and the D-pad must pass cleanly where the chips were.
  Picked: One row Two, One or Off. "Show details" keeps its place, so the answer gets no extra room.
- ★★ `[layout]` **Give the room under Steam's button-hint bar to bonsAI** — **OPEN, an idea, filed 2026-11-29 by the maintainer; the Deck test ran 2026-12-20: a style rule alone gives no room back; nothing built.**
  The same test showed that the controller rig does not cause the bar: with the rig unplugged and the panel opened by hand, the bar is still there and the panel is the same height. [Long notes](roadmap-details-2.md#give-the-room-under-steams-button-hint-bar-to-bonsai-moved-by-plan-114)
- ★★ `[perms]` **Ask for a permission in the chat, where it is needed** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  Right after Ask, a card with Allow and Not now shows under the question, and the ring starts on Not now. Logs and screenshots, the microphone and saving to the Desktop all ask this way; downloads keep their own box. It never turns anything on by itself, never offers Allow under the Kids lock, and does not ask again after Not now.
  Picked: The same small card in the chat, for the microphone, the screenshot list and saving.
- ★★ `[platform]` **Mods for games launched through Heroic** (GOG, Epic, Amazon) — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Heroic keeps its own list of installed games and their folders; the look reads it to find the game, since on the Deck such a game runs as a Steam shortcut with a made-up number. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games launched through Lutris** — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Lutris keeps a small database of its games and their folders; the look reads it the same way. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games from Windows launchers** (GOG Galaxy, the Epic Games Launcher) — **OPEN, filed 2026-10-27; plan 101 attempts it on the maintainer's Windows PC if one of them is installed there, else it stays open.** Each keeps its own list of installed games and their folders. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **PARTIAL: built 2026-11-17 (plan 105) then switched ON as the house style the same day (the maintainer's call). Filed 2026-09-08.**
  The model opens each answer with one short sentence that carries the point and gives nothing away. With it on, more than twice as many first sentences stood alone, but on ending questions the opening line sometimes gave a little away. On the Deck 2026-11-17 two questions passed and the ending question was unclear. Row **P105-HEADLINE-01** in [testing.md](testing.md) stays open. [Long notes](roadmap-details-2.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).
  **2026-12-24:** the answer passed 3 of 3, the pop-up is unclear: one opening line of 129 letters was cut before its point (`workshop:test-evidence/plan114-BG-P105-HEADLINE-01.json`, ninth test build `e946aaea47a7`).
- ★★ `[reply]` **The folded reasoning line in the character's own voice** — **OPEN, optional, filed 2026-09-16 ([D106](audit/maintainer-decisions-locked.md#d106--locked-2026-09-16--after-the-fourth-feature-session-the-plain-reasoning-fold-first-the-session-as-a-tab-the-cards-six-rows-a-read-aloud-button-and-one-call-left-open)).**
  The plain folded line has shipped (Reasoning display, closed 2026-09-18), so this can be picked up. The mockup showed the line written in a character's voice, for example "See the booyakasha · 41 s" for Ali G.
  Not decided: a fixed phrase per character, or the model asked once each time. It must fall back to the plain line when the character is off or the phrase is missing. [Mockup page](https://claude.ai/artifact/2De58qirE34754PEZVPmdb).
- ★★ `[voice]` **Spoilers by voice** — **OPEN, filed 2026-09-08; waits on Voice follow-ups.**
  When a spoken answer reaches a hidden spoiler it says so and waits; "go on" unhides and reads it, anything else skips it. It needed the spoken answers of Read aloud, which were removed on 2026-10-16, so it waits for a call on whether it stands. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#spoilers-by-voice).
- ★★ `[voice]` **Voice follow-ups** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12.**
  For a few seconds after a spoken answer ends, the mic listens for four words: again, go on, stop, next. Read aloud and the setting this hung off were removed on 2026-10-16, so it waits for a call on a new home or a retirement. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Second look § 3](../../bonsAI-workshop/planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words) · [Long notes](roadmap-details-2.md#voice-follow-ups).
- ★★★ `[ask]` **One control for answers: Auto, Quick or Deep** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  It takes the place of Mode, Reply style and Thinking (64 combinations today), and Auto becomes the starting choice. A boss still gets steps in Auto and Deep; when Auto misses one, "Give me steps" shows under the answer. The old controls move to the hidden Developer tab and Caveman becomes a character. It waits on Auto mode passing its owed Deck checks.
  Picked: As drawn. Nothing announces it after the update. Auto answers short, and the long part from Deep follows by itself.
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
- ★★★ `[reply]` **"Did it work?"** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  The next time the panel opens after boss advice, it asks once. Beat him closes the checklist and marks the answer as one that worked. Still stuck asks what goes wrong and leaves out what was already tried.
  Picked: In place of the two suggestions.
- ★★★ `[reply]` **Long answers fold into headings** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  The short answer stays open and the rest is a list of headings opened one at a time. First find out how often the Deck's models write headings. Plan it together with the reading mode of plan 85.
  Picked: Folded headings, and "Show the rest" where there are none.
- ★★★ `[reply]` **The Spy opens as somebody else** — **OPEN, split off 2026-09-15 ([D105](audit/maintainer-decisions-locked.md#d105--locked-2026-09-15--the-fourth-feature-session-two-features-drawn-instead-of-built-the-spys-reveal-the-lighter-clear-and-the-wipe)).**
  On a random chance his first message introduces him as a different character from the list and he keeps it up. A character has no first message today, so this needs a greeting feature first.
  Decide before building: how often, whether the picker still shows Spy, and how the reveal reads.
- ★★★ `[ui]` **Achievement helper** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  A list of the achievements still missing in the running game; press one to ask how to get it, and hidden ones stay covered. First a Deck test: Steam's own calls for the list exist in the typings, but nobody has tried them from the plugin.
  Picked: Behind the game's name in the question box. Steam's list was tried on the Deck on 24 December and works (`workshop:test-evidence/plan114-B7E-ACH-LIST.json`), and offline too, 63 entries (`workshop:test-evidence/plan114-BG-ACH-LIST.json`).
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
- ★★★★ `[tabs]` **Fewer tabs and plainer names, a middle ground** — **OPEN, picked on [board 22](demos/mockup-board-22/README.md) on 2026-12-24, planned in [plan 117](planning/117-nine-features-and-0-7-0.md), not started.**
  Four tabs: Search, bonsAI, AI, Settings. Permissions and About become lines in Settings, and every name on the board's list gets its plain version. Search must still find the old names; the guide and its pictures change too. Build it after the one answer control, which removes some rows.
  Picked: As drawn, with Permissions and About as sections of Settings.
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

- ★ `[focus]` **On the Developer tab with every section open, walking Down, the page drifts about 7 to 8 points after some page turns** — **ACCEPTED 2026-12-24 (the maintainer, plan 116: stays as it is); found 2026-11-26 (plan 108a).**
  The 122 points seen on the Ollama tab are our own page-turn slide, not a fault ([why](planning/assets/116-bug-facts.md#part-3-not-a-fault-or-better-left-the-maintainers-word-closes-them-6)). [Long notes](roadmap-details-2.md#on-the-developer-tab-with-every-section-open-walking-down-the-page-drifts-about-7-to-8-points-by-itself-after-some-page-turns-moved-by-plan-114)
- ★ `[focus]` **With "What went wrong?" choices open, Down from the answer jumps over the greyed Helpful and Not really** — **ACCEPTED 2026-12-24 (the maintainer, plan 116); found 2026-12-23.**
  Built that way and held by a test. Both buttons do nothing at that moment.
- ★ `[ui]` **An Up lands lower on the short Settings page** — **ACCEPTED 2026-12-24 (the maintainer, plan 116); found 2026-12-23.**
  Only with "Open sections as you walk". A section opens above and the page is too short to scroll (`workshop:test-evidence/plan114-B2-P105-SECTIONS-AUTO-01.json`).
- ★ `[ui]` **With Reduce Motion on, a tab change still slides for a third of a second** — **ACCEPTED 2026-12-24 (the maintainer, plan 116: if that is Steam's own doing); found 2026-12-23.**
  One read of Steam's own tabs is still to be made (plan 116's first block). If it is ours, it is fixed (`workshop:test-evidence/plan114-B46-REDUCE-MOTION.json`).
- ★ `[chat]` **With the panel open, nothing tells you that the chat did not save** — **ACCEPTED 2026-12-24, the maintainer's word on [board 21](demos/mockup-board-21/README.md), tab 2; found 2026-12-23.**
  Their words: "unlikely to ever be seen by a user". Nothing is built. The pop-up with the panel closed stays.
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
- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  Now "Removing the library…" shows at once and a second Remove is ignored. On the Deck 2026-11-20 the first half was unclear and the second could not run. Still owed: **CANCEL1118-LIB-REMOVE, by hand** (it removes the library). [Long notes](roadmap-details-2.md#remove-on-the-knowledge-library-showed-nothing-until-the-answer-was-back).
  **2026-12-23:** the second press opens no box: passed (`workshop:test-evidence/plan114-B46-LIBRARY-REMOVE.json`). The "at once" reading is **still owed**.
- ★ `[focus]` **After a question sent with Enter, the first Down reaches Stop** — **VERIFY, fixed 2026-12-11 (plan 110, lane BG3, `945d448f1`); passed on the Deck with the rig; the maintainer's Steam-keyboard check is owed.**
  A question sent with Enter now leaves the ring on the question box, as the Ask button does, so one Down reaches "Stop generation". On the Deck 2026-12-11 (build `928f0c438`) 3 of 3 Enter tries passed and the Ask-button control too (row **P110E-BG3-ENTER-RING-01**, `workshop:test-evidence/plan110-P110E-BG3-ENTER-RING-01.json`). **Still owed:** **P110E-BG3-HAND-01**, the maintainer's check: type a question with Steam's own keyboard, press its Enter; the keyboard closes and one Down reaches Stop (the rig types without the keyboard). [Long notes](roadmap-details-3.md#after-a-question-sent-with-enter-the-first-down-reaches-stop-plan-112-third-pass)
- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** — **VERIFY, fixed for all buttons 2026-09-29 (plan 77).**
  A press that opens no box no longer leaves a note that throws the ring back later. The box half passed on the Deck 2026-09-29. Still owed: the parental-lock half, which needs a child account with a PIN (row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md)). [Long notes](roadmap-details-2.md#a-press-that-never-opens-its-box-parental-lock-on-can-leave-a-stale-return-the-ring-here-note-behind).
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
- ★ `[ollama]` **On the Ollama tab, Update can come back for about 1.5 seconds after a yes** — **VERIFY, fixed 2026-12-23 (plan 114, `46ad5b7a5`); was found 2026-12-23 (plan 114, lane FN).**
  The guard is lost when the tab is drawn afresh. Deck row **P113-UPDATE-BOX-YES** in [testing-plan-113.md](testing-plan-113.md) decides if it shows.
- ★ `[focus]` **Two highlight faults: after the library was removed, and round a note in "Your notes"** — **VERIFY, fixed 2026-12-23 (plan 114 lane RR, `7a3a5025f`, `923cf896d`).**
  The highlight was lost when a removal ended while it stood on Remove, and the first note's highlight was cut at the top and left. Owes row **P114-RR** in [testing-plan-114.md](testing-plan-114.md).
  **2026-12-24:** the note half passed (`workshop:test-evidence/plan114-B7I-NOTES-SHEET-RING.json`, tenth test build `e1767f0294ba`). The removal half is **still owed**.
- ★★ `[focus]` **Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened** — **VERIFY, fixed 2026-12-15 (plan 111 lane XF, `c14f015d7`, `0facc51af`; tests only); seen once on the Deck 2026-12-14 (plan 111 block M, the test chat of M7).**
  **Still owed:** the half with the page's focus lost cannot be made by the rig; it is on the yes-or-no list in [testing-plan-111.md](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). Row **P111-XD-LONG-ANSWER-TRAP**. [Long notes](roadmap-details-2.md#down-can-get-stuck-inside-a-very-long-answer-and-frees-only-after-quick-access-is-closed-and-reopened-moved-by-plan-114)
- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107).**
  Now Left from the close X steps to Pull and then to the field; the walk passed on the Deck 2026-11-20. Up or Down out of the field and back now lands on the field (plan 109 lane PB; passed on the Deck 2026-12-02, row P109-PB-MODELS-BOX-01, `workshop:test-evidence/plan109-P109-PB-MODELS-BOX-01.json`). The typed-name halves (typing a name and pulling it) have not run, so row **P107-P1-TYPED-NAME-01** stays open for them. [Long notes](roadmap-details-3.md#in-browse-models-type-a-model-name-by-hand-the-d-pad-cannot-reach-the-text-field-plan-112-third-pass)
- ★★ `[ollama]` `[ui]` **A Strategy answer can show "No response text." although the log says the model wrote text** — **VERIFY (the Deck cannot show it on purpose), fixed 2026-12-15 (plan 111 lane NR, `d2380fe9d`, `1218640d6`, `c18abe224`, `8645fe555`, `78b48f4ae`, `e31b6dd32`); was OPEN, seen twice 2026-12-10 (plan 110 Deck test, `qwen2.5:1.5b`).**
  [Long notes](roadmap-details-2.md#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-moved-by-plan-114)
- ★★ `[ollama]` `[ui]` **On the Deck's own screen, the AI models box shows one model row at a time under its filters** — **VERIFY, fixed 2026-12-15 (plan 111 lane MR, `34575111f`, `2b7489d66`, `15c045ccd`); was OPEN, found 2026-12-14 on board 10 (the maintainer's comment on tab 4); looked like this since at least 2026-12-01.**
  **Still owed (own screen):** Tiny with the AI on the Deck and most of the Large walk with it ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)). Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#on-the-decks-own-screen-the-ai-models-box-shows-one-model-row-at-a-time-under-its-filters-moved-by-plan-114)
- ★★ `[chips]` **While a game runs, suggested questions name late bosses and areas** — **VERIFY, fixed 2026-12-23 (plan 114, `df40c9a6e`, `a9889b38b`, `ddece7714`, `c3f64cfbc`, `edf039769`); was found 2026-12-23 (plan 114, Deck).**
  **2026-12-24:** the button list passed with no game running (`workshop:test-evidence/plan114-B6B-PN-MARKS.json`), on screen beside a game could not run.
  [Buttons that give a boss away](https://claude.ai/artifact/MXWEkEMVKDd8wvh1gcbsfQ). [What was seen](roadmap-details-3.md#while-a-game-runs-suggested-questions-name-late-bosses-and-areas-moved-by-plan-114-sweep-6).
  Built as picked on board 18, no names until you say one (D153). Owes row **P114-PN** in [testing-plan-114.md](testing-plan-114.md). The Hades button naming "Heat and the Pact of Punishment" (seen 24 December) is marked late only in the new library. The Deck's 2026.11.10 lacks the mark, so it closes after a library is published, and so does the on-screen look.
- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104); this is not proof the freeze is fixed.**
  With God of War running on 2026-11-20, the warning showed and the ring part passed; asking anyway waited three minutes and ended with "Ollama did not finish" (no answer, no freeze). On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#a-question-asked-while-a-heavy-game-runs-can-use-all-the-decks-memory-and-freeze-it-moved-by-plan-114)
  **2026-12-24:** number 24 passed, no freeze, answer in 45 s (`workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01-try2.json`, ninth test build `e946aaea47a7`). Its limit: God of War stood at its main menu, no save loaded. Not shown for real play.
- ★★★ `[reply]` **While an answer is being written, the page jitters and flickers as it scrolls** — **VERIFY, fixed 2026-12-11 (plan 110; `68141458b`, `0b10dfd1b`); reported 2026-12-10 by the maintainer, in their words: "there a bug while tokens stream in: the scroll jitters and flickers."**
  The page now follows a writing answer line by line instead of in hops every 0.4 seconds, and no longer pulls back when the answer gets shorter for a moment. On the Deck 2026-12-11 (build `928f0c438`), over 150 samples in 15 seconds the page never stepped back, and the longest pause between steps was about 0.43 seconds (row **P110-JITTER-AFTER**, `workshop:test-evidence/plan110-P110-JITTER-AFTER.json`). **Still owed: your eyes on the film.** It also shows two jumps outside the writing: the page goes back 615 px when you press Enter, and settles 360 px up when the answer ends. [Long notes](roadmap-details-3.md#while-an-answer-is-being-written-the-page-jitters-and-flickers-as-it-scrolls-plan-112-third-pass)
- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  Not a root fix: a watcher hides Steam's own tab row if it ever shows, and writes one log line when it does. The cause is not known. **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md), now a one-minute check). [Long notes](roadmap-details-2.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).
- ★★★★ `[ollama]` **An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it** — **VERIFY, built 2026-12-15 (plan 111 lane GM, `7707a2541`, `159a3c2dc`, `94fe2f962`, `b899c090a`); was OPEN, found 2026-12-10 by plan 110's Deck test.**
  [Long notes](roadmap-details-2.md#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it-moved-by-plan-114)

### Features that need verification

- ★ `[repo]` **Install bonsAI once from the README's address, as a new person would** — **VERIFY, owed since the 0.6.0 release (plan 99, step 9); no list carried it until now.**
  The release was published, but nobody has yet installed it from the address the README gives and used it from a clean start. For the maintainer's hands, or a Deck block that may wipe nothing. [Plan 99](planning/99-merge-to-main-and-the-0-6-0-release.md) stays in `docs/planning` until it is done.
- ★ `[ollama]` **A model the PC has can still be starred** — **VERIFY, still owed (row P114-ST).**
  The dimmed star's three reasons passed on the Deck. This half was not tried.
- ★★ `[chips]` **Make the preset chips look more like chips** — **VERIFY, shipped 2026-09-17 under plan 60.**
  Chips look raised, sit closer together, and the chip the controller is on shows a soft blue fill (the maintainer's pick, 2026-10-02). Passed on the Deck by measurement (the agent chip's blue fill on 2026-11-17, `workshop:test-evidence/plan106-CHIP-BUTTON-06.json`). **Still owed: your eye** on the chip pictures (row **CHIP-BUTTON-05**) and on the agent chip (row **CHIP-BUTTON-06**). [Plan](../../bonsAI-workshop/archive/60-chip-button-restyle.md) · [Long notes](roadmap-details-2.md#make-the-preset-chips-look-more-like-chips).
- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  With no game running the panel now draws 56–58 frames a second while an answer streams (44–50 with the scramble on), against about 19–24 before; the maintainer's floor was 45. Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-own-redraws-were-costing-most-of-the-panels-frame-rate).
- ★★ `[ui]` **A notice after a Steam screenshot: "Ask about this screenshot"** — **VERIFY, built 2026-12-12 (plan 110d; the notice and the tap `ed5ea5ab5`, the logo `b3e42c110`, the Kids lock told at load `8beee6fd0` and `fb3116cfe`, the wipe stop `48bf6bcc6`); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). **The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? [Long notes](roadmap-details-2.md#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-moved-by-plan-114)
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
- ★ `[ui]` **Greyed "Helpful" and "Not really" did not look greyed** — **DONE 2026-12-24** (plan 114). They do, with a bright highlight (`workshop:test-evidence/plan114-B7I-STOP-FACE.json`), tenth test build `e1767f0294ba`.
- ★ `[repo]` **Code nothing uses** — **DONE 2026-12-24** (plan 114). Main and the Ollama tab walk as before (`workshop:test-evidence/plan114-B7I-WALKS.json`), tenth test build `e1767f0294ba`.
- ★ `[ollama]` **The "2 jobs" chip on the download bar has no hand-over if it vanishes under the ring** — **DONE 2026-12-24** (plan 114). Closed on a reading: both sides of the wait were seen on 15 and 16 December (`workshop:test-evidence/plan111-P111-2-BAR-CANCEL-WAIT.json`, its own word on the timing is UNCLEAR), and the second opinion (number 14 in [the list](planning/assets/114-second-opinion-26-checks.md)) and the auditor agree.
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

**Nothing older is listed here.** Every closed line is in [the archive](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-12-23-plan-114-bookkeeping-size-trim), with links to the earlier moves. The next close is added above this line, newest first.

## Done for v0.6.0

Shipped as v0.6.0 on 2026-10-24; this section is now the record of that release. Everything closed since v0.5.0 (2026-07-15), one line each. Full record: [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).

How its Closed blocks were moved to that archive, sweep by sweep, is recorded [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part).
