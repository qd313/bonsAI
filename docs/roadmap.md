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

**Plan 118 is running since 26 December 2026:** it works on these bugs, then on changing settings by asking ([plan](planning/118-bugs-first-and-settings-by-asking.md), [its list](planning/assets/118-bug-list.md), [Deck rows](testing-plan-118.md)).

- ★ `[ask]` **"Hornet" does not match "Hornet in Greenpath"** — **OPEN, found 2026-12-24 (plan 117).**
  The name as typed does not find the longer one.
- ★ `[ask]` **"Stuck" and "better" are taken for names** — **OPEN, found 2026-12-24 (plan 117).**
  Seen by the helper testing steps for a boss.
  **2026-12-26:** "the first boss" counts as a name too.
- ★ `[ask]` **A second question that is refused or fails to send drops a waiting crash question** — **OPEN, found 2026-12-24 (plan 117).**
  Nothing says so.
- ★ `[ask]` **Stop before any words hands the question back without its picture** — **OPEN, found 2026-12-24 (plan 117).**
  The words come back to the box, the picture does not.
- ★ `[ask]` **Two small leftovers of the second opinion on the answer plan and saved answers** — **OPEN, found 2026-12-24 (plan 117).**
  Auto keeps one mode and kind for each chat. Strategy and Expert hand over the last reply by a second path. For the builders, what a player would see is not written down.
- ★ `[ask]` **A Strategy question about power in a game tells the AI two opposite things** — **OPEN, found 2026-12-26 (plan 118).**
  For "cut power to the laser grid" it is told both that this is not about power and to give power numbers. Read from the code.
- ★ `[ask]` **"launcher" is read as "launches"** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  The typo mender does it, in Auto too. The mend sits in the wider crash rule that stayed out.
- ★ `[ask]` **"How do I survive the Submerged Castle?" names the Waterwraith** — **OPEN, found 2026-12-26 (plan 118).**
  Titles with "and", "on" or "at" do it. Of 60 answers with the new name rules (not joined), 3 named it outside a cover.
- ★ `[chat]` **A summary can go along under a heading that says it is about something else** — **OPEN, found 2026-12-26 (plan 118).**
  Summed up about one game, asked about another, then back: the first summary stands under "something else". Read from the code.
- ★ `[chat]` **The chat memory can miss a name typed in lower case** — **OPEN, found 2026-12-26 (plan 118).**
  Then it cannot tell that a new question is about another thing than an earlier answer.
- ★ `[focus]` **After one round of every tab nothing held the highlight on Main** — **OPEN, found 2026-12-24 (plan 117).**
  One press Down brought it back. The second round was fine (`workshop:test-evidence/plan117-B3-OPEN.json`), first test build.
  **2026-12-26:** seen again, 4 of 4 when opened on Main (`workshop:test-evidence/plan118-B0-PLACES.json`).
- ★ `[focus]` **An answer that finishes while you are on another tab loses your place** — **OPEN, found 2026-12-24 (plan 117).**
  Found by the helper who keeps the reading place.
- ★ `[focus]` **Left from the question while an answer is on its way leaves bonsAI for Steam's side bar** — **OPEN, found 2026-12-24 (plan 117).**
  Seen on the Deck (`workshop:test-evidence/plan117-B3-FO-RETRY.json`), first test build.
- ★ `[focus]` **With the panel's focus lost, one press on the connection time-out slider does nothing** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code.
- ★ `[focus]` **After a reopening, leaving the download bar beside Ask may act on the old panel** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code, not tested.
- ★ `[ollama]` **"The AI is not set up on this Deck yet" can show although it is set up** — **OPEN, found 2026-12-26 (plan 118).**
  Seen a few times with a busy PC behind it; a second try worked.
- ★ `[QA]` **Five saved Deck walks are older than wanted changes** — **OPEN, found 2026-12-20 (plan 112, Deck block 1c).**
  P86-SETTINGS-WALK, P93-M1-FOLDED-RING-SETTINGS and -OLLAMA, P83-J1-SETTINGS-CARD and P98-ROUTE-01. Save them again or drop them.
  **2026-12-24:** plan 117 changed the AI and Settings tabs, so the night run's two walks of them (p108e-night-settings, -ollama) need saving again too.
  [Long notes](roadmap-details.md#five-saved-deck-walks-are-older-than-wanted-changes-moved-by-plan-117)
- ★ `[ask]` **Five small gaps in telling a Deck question from a game question** — **PARTIAL, found 2026-12-23 (plan 114, lane TH); two fixed 2026-12-26, see Verify.**
  Left: "stutters" does not count for what the AI is told, and a very short answer with a power block shows the wattage. "My deck" in a card game is left as it is.
  Still given battery settings: "cut power to the laser grid", "lower power to the reactor", "save power for Malenia" (a boss name alone).
- ★ `[QA]` **One screen test runs close to its time limit** — **OPEN, found 2026-12-26 (plan 118).**
  The first walk of the Developer tab took 18 to 22 s against a 20 s limit, so it can fail on a busy PC.
- ★ `[reply]` **"copy the ..." counts as a backup step whatever is copied** — **OPEN, found 2026-12-24 (plan 117).**
  So a wipe answer can lose its backup warning.
- ★ `[reply]` **A boss's name is covered on the choice buttons but not in a list's title or steps** — **OPEN, found 2026-12-24 (plan 117).**
  A gap in the spoiler covers.
- ★ `[reply]` **A question about a mod that crashes the game is answered with the Steam overlay first** — **OPEN, found 2026-12-24 (plan 117); a new rule for mods was tried and stayed out (2026-12-26).**
  "A mod crashes my game" in Quick began with the Steam overlay 3 of 3. On 15 new questions the rule put mods first in 7, then 5 on a second set counted blind. The bar was 12; 0.7.0 gets 2.
- ★ `[reply]` **A very long paragraph that starts with ** is never cut into parts** — **OPEN, found 2026-12-24 (plan 117).**
  It stays one D-pad stop, however long.
- ★ `[reply]` **The words about spoilers say "until the player picks a branch" in Quick** — **OPEN, found 2026-12-24 (plan 117).**
  Quick has no choice buttons.
  **2026-12-26:** ordinary Speed answers get the sentence about buttons too.
- ★ `[reply]` **While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends** — **PARTIAL, found 2026-12-15 by the auditor of plan 111 lane NR; older than plan 111.**
  **2026-12-24:** fixed: a wrong closing mark on the note's own line (`08d12d977`), and a two-line status stopped midway (`1b0d67ef3`).
  **2026-12-25:** row P116-MK-MARKS passed (`workshop:test-evidence/plan117-C5-MK-MARKS.json`). **Still open:** a wrong closing mark on a later line or far away waits for the end, and a short model name saved by the old star stays in the try order.
  [Long notes](roadmap-details.md#while-an-answer-with-a-broken-status-mark-is-still-being-written-moved-by-plan-117)
  **2026-12-26:** "<bonsai-status>Checking</bonsai-sattus> Go left." loses words, and a mark misspelled the same way at both ends leaves the bubble blank until the end.
- ★ `[reply]` **A new spoiler cover can come up open because the one before it was** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  The open state of one cover is taken over by the next.
- ★ `[reply]` **A choice list with one closing bracket missing is thrown away** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  2 of 54 answers on this PC. The choices do not come.
- ★ `[reply]` **King K. Rool's name is never covered** — **OPEN, found 2026-12-26 (plan 118).**
  He is left off the list for a reason that is wrong. The dot in "K." may also cut the sentence.
- ★ `[reply]` **Two rare cover shapes are not handled** — **OPEN, found 2026-12-26 (plan 118).**
  A cover on a list number other than 1, and a ~~~ mark glued inside a line. Thinking text was not looked at.
- ★ `[ui]` **With the AI on a PC, the hint "Close your game" likely does not help** — **OPEN, found 2026-12-23 (plan 114, lane WD).**
  The AI is not using the Deck's memory then.
- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **OPEN, found 2026-12-23 (plan 114, lane WC).**
  One picture from a capture try is left in the Deck's library (20261223-080419.jpg).
- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **OPEN, noted 2026-12-23 (plan 114, lane MN), by reading only.**
  Same weakness the Accent menu had: the first choice is asked for the highlight while still hidden.
  **2026-12-24:** the mode menu is cured (`1463b696c`, on the second test build). The paperclip's menu has the same two faults: late placing, and stuck with the panel's focus lost.
- ★ `[ui]` **The chats menu's highlight is weak on a greyed row** — **OPEN, noted 2026-12-23 (plan 114, lane WC).**
  The greyed bin beside the chat's name does the same (by reading, 24 December).
- ★ `[reply]` **Three rare leftovers of broken status marks** — **PARTIAL, found 2026-12-23 (plan 114, second opinion on lane SM).**
  **2026-12-24:** the capital I (`0640adfde`), the "<bo" left on screen (`ff660f729`, `fe665d97c`) and the five backticks are fixed.
  **Still open:** words after a spoiler cover in the same paragraph make the cover and the earlier words leave the live screen.
  [Long notes](roadmap-details.md#three-rare-leftovers-of-broken-status-marks-moved-by-plan-117)
- ★ `[QA]` **Some back-end tests use this PC's real Ollama or a one or two second limit** — **OPEN, noted 2026-12-23 (plan 114, lane GH).**
  Six files list models on the real Ollama (read only). Sixteen hold limits of 1 to 2 seconds that a busy PC could miss. [The file names](roadmap-details-2.md#back-end-tests-that-use-the-real-ollama-or-a-short-time-limit)
  The one that failed on GitHub for this is fixed (`a228a9266`).
- ★ `[focus]` **Two places where landing on a suggestion can still move the answer** — **OPEN, noted 2026-12-23 (plan 114, lane DK).**
  A full-height question box with a screenshot on the Deck's own screen moves it 29 points. The fallback step into the box lets the browser scroll to the cursor (273 points on the monitor).
  **2026-12-24:** the fallback step no longer scrolls (`964781f08`, on the second test build). The 29 points on the Deck's own screen are still to be measured.
  **2026-12-25:** on the Deck's own screen the move measured 107 points, once (`workshop:test-evidence/plan117-N-29-POINTS.json`).
- ★ `[repo]` **Leftovers of the D-pad clean-up: spots the check cannot see and more unused code** — **OPEN, noted 2026-12-23 (plan 114, lane UC).**
  Also a 2 August decision that kept the preview power code is out of date (the preview was retired on 24 October). [The list](roadmap-details-2.md#leftovers-of-lane-ucs-clean-up)
- ★ `[focus]` **With the panel's focus lost, a short hint and "tap to hide" may be skipped** — **PARTIAL, found 2026-12-23 (plan 114); underlined words are stops again (`workshop:test-evidence/plan114-B7-LW-WORD-2.json`, fourth test build `a24f75596f0b`).**
  Still open: the short hint on arrival, "tap to hide" and shut covers (by reading), and Up from Helpful skips a last part of an answer that has no words.
  **2026-12-24:** Up from Helpful now stops on such a last part (`a7f375823`, first test build). Owes a look in **P117-BUGS-1**.
- ★ `[ollama]` **The connection line stays green while Ollama is stopped and being started** — ****OPEN, found 2026-12-23 (plan 114).**
  The line says connected when it is not.
- ★ `[focus]` **Left on a question row of the Session panel moves the highlight out to Steam's left column** — **OPEN, found 2026-12-24 (plan 114).**
  Right brings it back. Not known whether new or old.
  **2026-12-26:** Right on the three rows is not held either (read from the code).
- ★ `[focus]` **The hand-over to a whole answer can silently do nothing after some redraws** — **OPEN, found 2026-12-24 (plan 114); seen in tests only.**
  Nothing happens on that press.
- ★ `[reply]` **An answer that is too long to keep still throws away the words** — **OPEN, found 2026-12-24 (plan 114, lane CW).**
  The fix for a cut connection does not cover this case.
- ★ `[ollama]` **An Ollama that is there but broken reads "no answer" for good** — **OPEN, found 2026-12-24 (plan 114, lane NB).**
  The words do not tell a silent AI from a broken one.
- ★ `[ui]` **A setup pop-up closed while its connection test was out can still save its address** — **OPEN, found 2026-12-24 (plan 114).**
  The answer that comes late saves it.
- ★ `[ui]` **Show details prints code words** — **OPEN, found 2026-12-24 (planning 116).**
  "wiki_no_patch" and "Embed: 12 ms" read as they stand.
  **2026-12-25:** with the game notes off it says "KB: off", not "Knowledge base (skipped)" (the screen said "Game notes" then) (`workshop:test-evidence/plan117-C5-NOTES-WORDS.json`). Row **P117-NOTES-WORDS** failed on this.
- ★ `[ollama]` **While the Deck's AI is silent the Ollama tab's button reads "Install Ollama"** — **OPEN, picked on board 25, plan 118 builds it; found 2026-12-24.**
  Ollama is installed (`workshop:test-evidence/plan114-B7F-NB-SILENT.json`), sixth test build `12ed9a046bbb`. The connection test already has words for "not on this Deck".
- ★ `[ui]` **With the AI on a PC and nothing answering, the AI models box shows a raw timeout text** — **OPEN, picked on board 25, plan 118 builds it; FAILED on the Deck 2026-12-24.**
  "Could not list models. RPC timeout after 13000ms: test_ollama_connection" (`workshop:test-evidence/plan114-B7F-NB-PC.json`), sixth test build `12ed9a046bbb`. Look where else such text reaches the screen.
- ★ `[reply]` **When nothing of an answer had arrived, the chat says "Ollama request failed for model ... Check the Deck plugin log."** — **OPEN, picked on board 25, plan 118 builds it; found 2026-12-24.**
  Proposed: "No answer arrived: the connection to the AI was lost. Press the round arrow on your question to ask again."
- ★ `[ui]` **The pop-up of a question mark in the AI models box is cut short with "..."** — **OPEN, picked on board 25, plan 118 builds it; found 2026-12-24.**
  "... so bonsAI cannot tell if this model is installed." Shorter words are needed.
- ★ `[ui]` **At Text size Large the AI models box cuts a long model name** — **OPEN, small, found 2026-12-24 (plan 114).**
  It reads "gemma4:e2b-it-...". **2026-12-25:** "nomic-embed-text:latest" is cut too (`workshop:test-evidence/plan117-N-AI-MODELS-BOX.json`).
- ★ `[QA]` **Two tests to add: the open-licence names on screen, and Stop after a second model takes over** — **OPEN, found 2026-12-24 (plan 114, the auditor).**
  A test holds three of the seven names only (add the list to `tests/contracts/community-copy-levels.json`). Stop while the second model answers after an early cut, or with its words behind a cover, is untested.
- ★ `[QA]` **The screen tests' stand-ins put Steam's mark on at once after a plain move, which is not true to the Deck** — **OPEN, found 2026-12-24 (plan 114).**
  On the Deck the mark comes one frame late (`workshop:test-evidence/plan114-B7G-LR-MARK-TIME.json`). 51 answer tests need work first. Keep one walk with the instant mark, such as the Ollama walk across "AI models", or a double move passes unseen.
- ★ `[ask]` **A strategy choice does not keep the question's picture, and sends one that is in the box now** — **OPEN, found 2026-12-24 (plan 114).**
  **2026-12-25:** typed words now stay in the box at a choice button or "Explain" (`26bdf25f5`; row **P117-WORDS-STAY** passed).
  A picture beside typed words still goes along with the button's question, stays in the box, and can go out a second time.
- ★ `[ui]` **A question's bubble has never shown that it carried a picture** — **OPEN, picked on board 25, plan 118 builds it; found 2026-12-24.**
- ★ `[ask]` **The low-memory warning adds nothing for a picture** — **OPEN, found 2026-12-24 (plan 114); never measured.**
- ★ `[ask]` **The same words asked again without a picture can send an older question's picture** — **OPEN, rare, found 2026-12-24 (the auditor).**
  It takes an ask without a picture that failed and was not saved, after an older one with a picture.
- ★ `[reply]` **An answer that is only an unfinished choice menu shows "No response text."** — **OPEN, found 2026-12-24 (the auditor, number 7).**
  Seen with the stand-in AI (`workshop:test-evidence/plan114-B7I-N7.json`, tenth test build `e1767f0294ba`). Another cause than the Strategy entry under Verify.
- ★ `[ollama]` **In the AI models box, a community copy in the PC's list has no "Community copy" tag** — **OPEN, picked on board 25, plan 118 builds it; found 2026-12-24.**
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
- ★ `[ask]` **Buttons that fill the question box write over typed words** — **OPEN, found 2026-12-25 (plan 117); a finished fix waits.**
  "My own spot", "Too long" and its like, and the suggestions all do it. In reserve: `ed7167d48`, typed words come back.
- ★ `[ask]` **Of two crash questions one after the other, only one is kept** — **OPEN, found 2026-12-25 (plan 117).**
- ★ `[ask]` **"Hollow Knight closed by itself, why?" is not seen as a crash question** — **OPEN, found 2026-12-24 (plan 117); a wider rule was tried twice and stayed out (2026-12-26).**
  No card comes and no log is read (`workshop:test-evidence/plan117-B4-PERM-NOT-NOW.json`). The wider rule got 11 of 40 new sentences wrong, then 7 of 40 on a second set, with no false alarm.
  The bar was 2. On that second set 0.7.0's rule gets 8 of 40.
- ★ `[focus]` **A second fast press after the round arrow or "Tell me more" may open the keyboard** — **OPEN, found 2026-12-25 (plan 117).**
  Also at "Still stuck", and a second fast press after a Stop (`workshop:test-evidence/plan117-C4-MORE.json`, `workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
- ★ `[ui]` **"Dismiss" in the microphone hint is still a white button** — **OPEN, found 2026-12-26 (plan 118).**
  Beside the gray "Open Permissions" it now looks like the picked one. It was not drawn.
- ★ `[voice]` **With a voice recording still running, "Tell me more" or the round arrow highlights late** — **OPEN, found 2026-12-25 (plan 117).**
- ★ `[ui]` **Once, after a plugin reload, bonsAI opened on Settings** — **OPEN, found 2026-12-24 (plan 117); seen once.**
  The seven openings after it were right (`workshop:test-evidence/plan117-B4-OLD-SETTINGS.json`), second test build.
  **2026-12-26:** after a reload it opened on the AI tab on 6 of 10 loads (`workshop:test-evidence/plan118-B0-PLACES.json`).
- ★ `[ui]` **A switched-off character's description is erased when an old Caveman style becomes the character** — **OPEN, found 2026-12-25 (plan 117).**
  After going back to 0.6.0, that version does not know Caveman.
- ★ `[reply]` **"Where is the key?" was answered about the plugin's own screen** — **OPEN, found 2026-12-25 (plan 117).**
- ★ `[reply]` **An achievement answer says "from the model's own knowledge" though the fact came from Steam** — **OPEN, found 2026-12-25 (plan 117).**
  (`workshop:test-evidence/plan117-B4-ACH-ASK.json`), third test build.
- ★ `[reply]` **Asked how to change the language or where the microphone is, bonsAI sends you to Steam's settings** — **OPEN, found 2026-12-25 (plan 117).**
  The AI knows nothing of bonsAI's own pages.
- ★ `[reply]` **The heading over the notes the AI reads still says "Local knowledge base"** — **OPEN, found 2026-12-25 (plan 117).**
  One answer repeated it. The screen calls it "Knowledge base".
- ★ `[QA]` **No test holds that a chat is trimmed to its newest 200 entries** — **OPEN, found 2026-12-25 (plan 117).**
- ★ `[QA]` **The app has only been tried with a stand-in for the Kids lock** — **OPEN, found 2026-12-25 (plan 117).**
  The real one needs a child account.
- ★ `[reply]` **An answer can begin with a stray line, "Checking Hollow Knight about ..."** — **OPEN, found 2026-12-25 (plan 117); a finished fix waits.**
  A fix waits: `b93f7d16e` (branch refactor/p117-mk3). Old, 0.6.0 too.
- ★ `[reply]` **An answer can end with a code box of empty power values** — **OPEN, found 2026-12-25 (plan 117).**
  {"tdp_watts": null, "gpu_clock_mhz": null} under an SD card question, 1 of 5 (`workshop:test-evidence/plan117-C4-AUTO-LONG.json`). Old kind.
  **2026-12-26:** seen again under an answer about a picture (`workshop:test-evidence/plan118-B0-PICTURE.json`).
- ★ `[reply]` **The raw power line can be read while an answer is written** — **OPEN, found 2026-12-25 (plan 117).**
  {"tdp_watts": 15, "gpu_clock_mhz": 1400} stands there until the end, 11 and 19 seconds, 2 of 2 (`workshop:test-evidence/plan117-C6-JUMP-END.json`). Old.
- ★ `[reply]` **A broken choice list in a plain question swallows the rest of the answer** — **OPEN, found 2026-12-25 (plan 117).**
  The shut cover and the last sentence are missing (`workshop:test-evidence/plan117-C4-LIST-SCRAP.json`).
- ★ `[focus]` **Coming back to the Main tab draws the answer's start, then its end, then the right place** — **OPEN, found 2026-12-25 (plan 117).**
  About a third of a second, then right.
- ★ `[reply]` **An answer can show raw "$\rightarrow$"** — **OPEN, found 2026-12-25 (plan 117).**
  It should be an arrow or words.
- ★ `[focus]` **While an answer is written the page steps back once or twice** — **OPEN, found 2026-12-25 (plan 117).**
  15 to 34 points (`workshop:test-evidence/plan117-C6-FO-RETRY.json`).
- ★ `[focus]` **Up from the question box enters "Which step goes wrong?" at its first step** — **OPEN, found 2026-12-25 (plan 117).**
  Not at the nearest one (`workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
- ★ `[focus]` **After B in "Which step goes wrong?" the highlight is on "I beat", not on "Still stuck"** — **OPEN, found 2026-12-25 (plan 117).**
  It should return where it came from (`workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
- ★ `[reply]` **A question about another game is answered with the running game's boss** — **OPEN, found 2026-12-25 (plan 117); two tries on 2026-12-26 stayed out.**
  "How do I beat the first troll in God of War?" beside Hollow Knight gave the False Knight, with no word about it (`workshop:test-evidence/plan117-C6-COVER-OPEN.json`).
  The first try noticed none of 15; a wider one was wrong on 8 of 30, bar 1. People write "bg3", "fo4", "arthur morgan". The look picked on board 25 is not built.
- ★ `[reply]` **A kept note is read and the answer ignores it** — **OPEN, found 2026-12-25 (plan 117).**
  "nail only, never spells" was read, and the answer still says to use the spell (`workshop:test-evidence/plan117-C6-SUMMED-JUMP-NOTE.json`).
- ★ `[focus]` **With the panel's focus lost, Down after Ask goes to the paperclip** — **OPEN, found 2026-12-25 (plan 117).**
  Not to Stop. An ordinary question does the same (`workshop:test-evidence/plan117-C4-MORE-FOCUS-LOST-COMPARE.json`).
  **2026-12-26:** on 0.7.0 it went to the greyed Ask button, 3 of 3, never to the paperclip (`workshop:test-evidence/plan118-B0-LOST-MENUS.json`).
- ★ `[ui]` **Two more lines are cut short outside the AI tab** — **OPEN, found 2026-12-25 (plan 117).**
  "Well done." is half hidden behind the suggestions (`workshop:test-evidence/plan117-C5-WORK-BEAT.json`); the crash card's first step ends in dots (`workshop:test-evidence/plan117-N-CARD-SMALL.json`).
- ★ `[ui]` **The button "Clear cache..." opens a box titled "Clear this session?"** — **OPEN, found 2026-12-25 (plan 117).**
  Two names for one thing (`workshop:test-evidence/plan117-C5-NAMES-LOOK.json`). The words are board 21's.
- ★ `[reply]` **A scrap of a mark can show for a moment, or stay after Stop** — **OPEN, found 2026-12-25 (plan 117).**
  "Look: bonsai-sp" for 0.2 s, and "``` Watch out." left after a Stop in the middle (`workshop:test-evidence/plan117-C5-CV-COVERS.json`).
- ★ `[focus]` **The Accent menu moves the page to its top and starts on Light** — **OPEN, found 2026-12-25 (plan 117).**
  Although Default is chosen (`workshop:test-evidence/plan117-N-PICKER-ACCENT.json`).
- ★ `[layout]` **Opened on a monitor, then used on the Deck beside a game, the panel may run too low** — **OPEN, found 2026-12-25 (plan 117).**
  534 instead of 494 points. Old, read from the code only, not seen.
- ★ `[reply]` **Advice about a game's Proton folder does not name the folder** — **OPEN, found 2026-12-25 (plan 117); built and held.**
  Branch p117-dl-exact names it. It needs a permission question of its own first.
- ★ `[focus]` **Beside a game, no highlight shows after closing and opening until the first press** — **OPEN, found 2026-12-26 (plan 117).**
  Not compared with an older build, so old or new is not known (`workshop:test-evidence/plan117-H12-WALK.json`).
- ★ `[layout]` **After a game ends with bonsAI in front, everything sits 1 point low** — **OPEN, found 2026-12-26 (plan 117).**
  14 of 16 endings. A plugin reload puts it right (`workshop:test-evidence/plan117-H12-END-OPEN.json`). Accepted by the session for 0.7.0.
- ★ `[layout]` **Coming from another Quick Access page, an empty panel can be seen for one frame** — **OPEN, found 2026-12-26 (plan 117).**
  About 0.1 s (`workshop:test-evidence/plan117-H12-OTHER-PAGE.json`).
- ★ `[layout]` **After a reload the question box moves once by 20 points** — **OPEN, found 2026-12-26 (plan 117).**
  Seen on the first opening (`workshop:test-evidence/plan117-H12-FIRST-HIDDEN.json`).
- ★ `[layout]` **Six small things the height work may have left** — **OPEN, noted 2026-12-26 (plan 117), not checked.**
  A question box with several unsent lines, the side margins, the chat name's centring, long chips, the question bubble's width,
  and the "seen" mark of a download.
- ★ `[platform]` **The plugin page's own size watcher does nothing on the Deck** — **OPEN, found 2026-12-26 (plan 117).**
  Nothing a person would notice. A tidy-up for after 0.7.0.
- ★ `[ui]` **The scramble effect's random letters can spell real words** — **OPEN, found 2026-12-26 (plan 117).**
  "sex" was seen in one frame of the README clip, for 0.1 s. Cure: no vowels among the random letters.
- ★ `[ui]` **"Show details" still says Speed, Strategy or Expert** — **OPEN, found 2026-12-26 (plan 117).**
  A small button "Auto · Speed" and "Auto picked Speed" under it, 5 of 5 (`workshop:test-evidence/plan117-H12-ANSWER-AUTO.json`). Beside a crash answer it says "Excerpt attached to system prompt".
  **2026-12-26:** the new button is picked on board 25.
- ★ `[ask]` **A question turned away because the AI is busy is cleared from the box** — **OPEN, found 2026-12-25 (plan 118).**
  Found by reading the code.
- ★ `[focus]` **With the panel's focus lost and a character on, Up from the paperclip is likely dead** — **OPEN, found 2026-12-25 (plan 118).**
  Found by reading the code, not seen.
- ★ `[focus]` **With the panel's focus lost, Up or B out of opened reasoning is likely dead** — **OPEN, found 2026-12-25 (plan 118).**
  B may leave nothing lit. Found by reading the code, not seen.
- ★ `[ollama]` **A message names "Starter setup", which no longer exists** — **OPEN, found 2026-12-25 (plan 118).**
  It is the one that says the AI could not be started.
- ★ `[ollama]` **An AI on the Deck that answers only partly is told to "Check PC IP"** — **OPEN, found 2026-12-25 (plan 118).**
  There is no PC in that case. Found by reading the code.
- ★ `[reply]` **"A mod broke my game" gets no tips at all** — **OPEN, found 2026-12-25 (plan 118); part of the same rule for mods, which stayed out.**
  "Why does my modded Skyrim crash?" gets crash tips and no mod tips. Tried on this PC.
- ★ `[reply]` **A few harmless words can be read for under a second before their cover comes** — **OPEN, found 2026-12-25 (plan 117).**
  0.75 s in one run, no name among them (`workshop:test-evidence/plan117-N-COVER-ASKED.json`). Plan 118 suggests leaving it.
- ★ `[ui]` **A license heading still says "Game notes and the knowledge library"** — **OPEN, found 2026-12-25 (plan 117).**
  The library is called "Knowledge base" again.
- ★ `[ui]` **The connection line cuts its reason off with dots** — **OPEN, found 2026-12-25 (plan 118).**
  Found by reading the code.
- ★ `[ui]` **The title of the library's download card may be cut** — **OPEN, found 2026-12-25 (plan 117).**
  "Downloading the knowledge base", at Text size Normal and Large. Not looked at on the Deck yet.
- ★ `[voice]` **A choice button and the round arrow do not stop a running recording** — **OPEN, found 2026-12-25 (plan 118).**
  Found by reading the code.
- ★★ `[ask]` **Asking about a place counts as naming its boss** — **OPEN, found 2026-12-25 (plan 118).**
  "Where do I go in Greenpath?" lets Hornet's name be read. Tried on this PC, not on the Deck.
- ★★ `[reply]` **Boss and place questions often come without "Where are you at?"** — **PARTIAL, found 2026-12-26 (plan 117); the way from one place to another is fixed, see Verify.**
  On the Deck 1 of 3: "I keep dying to Hornet" came without choices. On this PC all 30 "I keep dying" answers had them.
  2 of 54 answers lost them to a missing bracket (entry above).
- ★ `[ui]` **In the Knowledge base section, the highlight on Update touches the lines above and below** — **OPEN, found 2026-12-26 (plan 117).**
  Its white ring meets both (`workshop:test-evidence/plan117-PIC-KB-SECTION.json`). To look at.
- ★★ `[docs]` **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** — **OPEN, asked 2026-10-17.**
  Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. Still owed: the missing films, and the maintainer's yes to replace the old clips. [Long notes](roadmap-details-3.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second-plan-112-third-pass)
- ★★ `[platform]` **Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it** — **OPEN, one try of the released 0.6.0 left; found 2026-12-19 (plan 111 block O).**
  Left: try the released 0.6.0 once on the new Steam and Loader (plan 114's wipe block). Row **P111-O-STEAM-UPDATE** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#players-whose-steam-has-the-december-2026-update-need-decky-loader-400-and-nothing-tells-them-the-released-060-has-not-been-tried-on-it-moved-by-plan-114)
- ★★ `[reply]` **A closing mark stuck to a word can leave hidden words readable** — **OPEN, found 2026-12-25 (plan 117).**
  Words, a mark, more hidden words, then a mark alone: on questions with protected names the words below can be read, and for the chat's memory on every question.
  Rule for later: it ends a cover only if no mark alone on its line follows before the next cover. None in the real answers saved on this PC.
- ★★ `[reply]` **A cover on a bullet, then a lone mark four spaces in, can leave words readable** — **OPEN, found 2026-12-25 (plan 117).**
  Words at the line's start can be read, 6 of 3,000 made-up answers.
- ★★ `[reply]` **A sentence right beside a second mark inside a cover is missing when you open it** — **OPEN, found 2026-12-25 (plan 117).**
- ★★ `[reply]` **Words already readable vanish behind "Code block incoming..." as an answer ends** — **OPEN, found 2026-12-25 (plan 117).**
  For up to 2.2 s, and the page jumps (277 to 41 to 457); a short finished answer was replaced for 0.53 s (`workshop:test-evidence/plan117-C6-JUMP-END.json`, `workshop:test-evidence/plan117-C6-END-OF-ANSWER-GAME.json`). Old.
- ★★ `[reply]` **A misspelled closing mark with no opening mark stays readable** — **OPEN, found 2026-12-24 (plan 117).**
  It is left on screen.
- ★★ `[reply]` **A question about how a story turns out can still get the answer in plain view** — **PARTIAL, the list of phrases widened 2026-12-24 (plan 114, `59a5ab260`, `6174dac15`).**
  On 25 fresh ways of asking, 1 was caught before and 11 are now. 2 of 38 ordinary questions are covered for nothing, one of them before too.
  A list of phrases catches about half of what people think of, so plan 118 asks the AI first (picked on board 25). On the Deck two story questions were covered from the first words (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`, eleventh test build `35e537e3b6f6`).
- ★★ `[reply]` **The Deck's power range and its rule for the AI leak into game answers** — **OPEN, found 2026-12-24 (plan 117), today's version too.**
  An answer about a game can carry "Hardware appendix: ... TDP 3-15 watts", even "Never suggest power values outside these hardware limits". Seen in the PC's headings test.
  A fix waits in reserve (`6132f9c23`, `e99f77c38`), held back: 5 of 30 everyday power questions would lose their limits.
- ★★ `[reply]` **A line that is only a page tag, right above a cover, can leave the cover open** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  Already in 0.7.0: 153 of 200 made-up answers. None of the saved real answers has this shape.
- ★★ `[reply]` **A spoiler mark spelled with an underscore draws no cover** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  The words under "bonsai_spoiler" stand in the open. Older than this session.

---

## Features

**Standing goal from the maintainer (2026-08-30):** buy back as much vertical room for the chat bubbles as possible; every
`[layout]` entry serves it. Items rated ★★★★★ or above carry a placeholder link to [bonsAI Issues](https://github.com/qd313/bonsAI/issues) in the archive;
replace it with a specific issue when one exists.

- ★ `[QA]` `[platform]` **The stand-in PC: a deploy makes Decky draw an error screen, and afterwards Steam no longer acts on the rig's Guide button** — **OPEN, seen 2026-11-19 (plan 107). Controller rig and stand-in.**
  Putting a build on the stand-in PC makes Decky show an error screen for every plugin until Steam restarts, and after that restart Steam ignores the pretend controller's Guide button. So the stand-in block of plan 107 could not run; it is still owed. See also "Finish the controller test rig" and "Stand-in Decks on the maintainer's PC" below. [Long notes](roadmap-details-2.md#the-stand-in-pc-a-deploy-makes-decky-draw-an-error-screen-and-afterwards-steam-no-longer-acts-on-the-rigs-guide-button).
- ★★ `[reply]` **Titles inside long answers, folded one by one** — **OPEN, kept here by you 2026-12-26.**
  Tried for 0.7.0: titles came in 55 of 55 long answers, but with 38 wrong facts against 34. A fair new try needs about 1,100 answers ([plan 117](planning/117-nine-features-and-0-7-0.md#13-the-log)).
- ★★ `[ask]` **Swap boss names the player never typed out of a chat before it is summed up** — **OPEN, an idea, filed 2026-11-30 from [plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); not started.**
  [Long notes](roadmap-details-2.md#swap-boss-names-the-player-never-typed-out-of-a-chat-before-it-is-summed-up-moved-by-plan-114)
- ★★ `[ask]` **Remove one answer from a chat, or keep it out of what the AI remembers** — **OPEN, an idea, filed 2026-12-01 from the maintainer's note on board 7, tab 8 ([plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md)); not started.**
  The maintainer asked how to delete a spoiler answer or keep it out of the chat's summary; today a chat has no way to remove one answer and no setting to stop summing up ([long notes](roadmap-details.md#notes-moved-from-the-roadmap-2026-12-15-plan-111-sweep-k3)).
  It is related to plan 108c's call c4 (b), treating "spoilers are okay" answers like hidden notes, which was not picked for now, and to the idea right above. It changes what is seen and pressed, so it gets a mock-up before any build (the house rule of 2026-11-19).
- ★★ `[chat]` **First-run ghost "New chat" label at the create position** — **OPEN, parked by decision.** The create position is the
  literal `[+]` (re-confirmed on board 8f; no decision heading of its own). Reopen that decision before building it.
  [Detail](roadmap-details.md#first-run-ghost-new-chat-label).
- ★★ `[layout]` **Give the room under Steam's button-hint bar to bonsAI** — **OPEN, an idea, filed 2026-11-29 by the maintainer; the Deck test ran 2026-12-20: a style rule alone gives no room back; nothing built.**
  The same test showed that the controller rig does not cause the bar: with the rig unplugged and the panel opened by hand, the bar is still there and the panel is the same height. [Long notes](roadmap-details-2.md#give-the-room-under-steams-button-hint-bar-to-bonsai-moved-by-plan-114)
- ★★ `[platform]` **Mods for games launched through Heroic** (GOG, Epic, Amazon) — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Heroic keeps its own list of installed games and their folders; the look reads it to find the game, since on the Deck such a game runs as a Steam shortcut with a made-up number. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games launched through Lutris** — **OPEN, filed 2026-10-27; built and tested in plan 101 beside the Steam look.** Lutris keeps a small database of its games and their folders; the look reads it the same way. Marked "suspected" until seen on a real machine. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[platform]` **Mods for games from Windows launchers** (GOG Galaxy, the Epic Games Launcher) — **OPEN, filed 2026-10-27; plan 101 attempts it on the maintainer's Windows PC if one of them is installed there, else it stays open.** Each keeps its own list of installed games and their folders. [Plan 101](planning/101-deep-mod-ai-hints.md).
- ★★ `[reply]` **Headline first: every answer opens with one line that stands alone** — **PARTIAL: built 2026-11-17 (plan 105) then switched ON as the house style the same day (the maintainer's call). Filed 2026-09-08.**
  The model opens each answer with one short sentence that carries the point and gives nothing away. With it on, more than twice as many first sentences stood alone, but on ending questions the opening line sometimes gave a little away. On the Deck 2026-11-17 two questions passed and the ending question was unclear. Row **P105-HEADLINE-01** in [testing.md](testing.md) stays open. [Long notes](roadmap-details-2.md#headline-first-every-answer-opens-with-one-line-that-stands-alone).
  **2026-12-24:** the answer passed 3 of 3, the pop-up is unclear: one opening line of 129 letters was cut before its point (`workshop:test-evidence/plan114-BG-P105-HEADLINE-01.json`, ninth test build `e946aaea47a7`). The first line on an ending question, under its cover, is accepted (the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026); the pop-up is **still owed**.
- ★★ `[reply]` **The folded reasoning line in the character's own voice** — **OPEN, optional, filed 2026-09-16 ([D106](audit/maintainer-decisions-locked.md#d106--locked-2026-09-16--after-the-fourth-feature-session-the-plain-reasoning-fold-first-the-session-as-a-tab-the-cards-six-rows-a-read-aloud-button-and-one-call-left-open)).**
  The plain folded line has shipped (Reasoning display, closed 2026-09-18), so this can be picked up. The mockup showed the line written in a character's voice, for example "See the booyakasha · 41 s" for Ali G.
  Not decided: a fixed phrase per character, or the model asked once each time. It must fall back to the plain line when the character is off or the phrase is missing. [Mockup page](https://claude.ai/artifact/2De58qirE34754PEZVPmdb).
- ★★ `[voice]` **Spoilers by voice** — **OPEN, filed 2026-09-08; waits on Voice follow-ups.**
  When a spoken answer reaches a hidden spoiler it says so and waits; "go on" unhides and reads it, anything else skips it. It needed the spoken answers of Read aloud, which were removed on 2026-10-16, so it waits for a call on whether it stands. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#spoilers-by-voice).
- ★★ `[voice]` **Voice follow-ups** — **OPEN, filed 2026-09-08; Read answers aloud shipped 2026-09-12.**
  For a few seconds after a spoken answer ends, the mic listens for four words: again, go on, stop, next. Read aloud and the setting this hung off were removed on 2026-10-16, so it waits for a call on a new home or a retirement. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Second look § 3](../../bonsAI-workshop/planning/52-frame-features-second-look.md#3-voice-follow-ups-a-sound-a-short-listen-a-few-words) · [Long notes](roadmap-details-2.md#voice-follow-ups).
- ★★★ `[ollama]` **How fast is this model on this Deck** — **OPEN, planned 2026-09-06, six calls open ([D75](audit/maintainer-decisions-locked.md#d75--open-raised-2026-09-06--the-model-speed-readout-six-calls-before-anything-is-built)).**
  Next to each installed model: how fast it answered on this Deck last time, and a button to time it now with one fixed question. A last-ten record per model, a badge in the picker, a plain line under Show details; nothing is reordered. [Plan](../../bonsAI-workshop/planning/43-model-speed-readout.md).
- ★★★ `[ollama]` **Per-mode latency timeouts** — **OPEN, weighed and deliberately not built 2026-09-05.** Separate warning and
  give-up values per Ask mode. Dropped on purpose: the two values already run through sixteen files each and going per mode
  triples them, and it changes when a warning shows rather than what the plugin can do.
- ★★★ `[ollama]` **What bonsAI costs a running game** — **OPEN, asked for and measured 2026-09-20.**
  Writing an answer takes about a third of the frame rate in God of War, and the answer itself slows to about a third of its speed. Memory is the other half: an idle AI beside a light game left 1,476 MB free on 2026-11-23, and starting a game now lets the AI go. The real questions: what to reserve, and whether to say plainly what a question costs. Pairs with keep-alive. [Long notes](roadmap-details-2.md#what-bonsai-costs-a-running-game).
  **2026-12-25:** beside God of War the Deck's swap space went down to 55 MB of 8.4 GB while the AI answered; nothing froze (`workshop:test-evidence/plan117-C6-HEAVY.json`).
- ★★★ `[platform]` **bonsAI's own icon in the Quick Access Menu** — **OPEN, re-planned 2026-09-23, was ★★★★★★.**
  The free plugin Quick Tab already pins any Decky plugin as its own menu icon, so the wait on Decky's team is over. Left: a Deck test, then small fixes.
  Read from the code, not yet seen: in its own tab the reply-ready notice pops up while you look at the answer, and tapping it opens Decky instead. [Plan 66](planning/66-quick-tab-own-menu-icon.md).
- ★★★ `[reply]` **The Spy opens as somebody else** — **OPEN, split off 2026-09-15 ([D105](audit/maintainer-decisions-locked.md#d105--locked-2026-09-15--the-fourth-feature-session-two-features-drawn-instead-of-built-the-spys-reveal-the-lighter-clear-and-the-wipe)).**
  On a random chance his first message introduces him as a different character from the list and he keeps it up. A character has no first message today, so this needs a greeting feature first.
  Decide before building: how often, whether the picker still shows Spy, and how the reveal reads.
- ★★★ `[ui]` **Search density** — **OPEN.** Tighter, more scannable results with highlighted match tokens.
  [Detail](roadmap-details.md#focus--deck-ui-items-with-short-entries-as-filed).
- ★★★ `[voice]` **Headset mode** — **OPEN, filed 2026-09-08; waits on Wake-word listening and the Frame.**
  One switch turns on the wake word, reads every new answer aloud, and asks the model to answer for the ear. Read aloud was removed on 2026-10-16, so it waits for a call on whether it stands; no headset is being bought for now. [Plan](../../bonsAI-workshop/planning/49-steam-frame-features.md) · [Long notes](roadmap-details-2.md#headset-mode).
- ★★★★ `[ask]` **Change bonsAI's own settings by asking** — **OPEN, maintainer's ask 2026-12-24; not started.**
  Type or say "make the text bigger" and it changes at once, a line says what it is now, and Undo puts it back (picked 26 December, D162, instead of a card that asks first).
  An umbrella entry in three steps: common wordings with no AI (★★★), any wording with the AI's help (★★★★), then advice that ends in an offer (★★★★). Permissions, wiping, downloads and the Kids lock stay out of its reach. Best built after [plan 115](planning/115-the-simpler-app.md), which renames and merges many settings.
  Drawn and picked on board 25. Plan 118 builds the first step. [Long notes](roadmap-details-3.md#change-bonsais-own-settings-by-asking-filed-2026-12-24)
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
- ★ `[reply]` **"Which of the two is harder?" is not answered** — **ACCEPTED 2026-12-26 (plan 118: the tried change missed its bar); found 2026-12-24 (plan 117).**
  On 15 new chats the AI asked "which two" in 5; the bar was at most 3. The change did nothing for any of them as typed in lower case (2 of 15 with capital letters).
- ★ `[reply]` **Crash answers in one chat repeat each other** — **ACCEPTED 2026-12-26 (plan 118: the tried change missed its bar); found 2026-12-24 (plan 117).**
  Chains without a shared run of 20 words: 5 of 10 before, 6 after, bar 9; longest 71 words both times. Seen on the Deck at 51.
- ★ `[ui]` **An Up lands lower on the short Settings page** — **ACCEPTED 2026-12-24 (the maintainer, plan 116); found 2026-12-23.**
  Only with "Open sections as you walk". A section opens above and the page is too short to scroll (`workshop:test-evidence/plan114-B2-P105-SECTIONS-AUTO-01.json`).
- ★ `[ui]` **With Reduce Motion on, a tab change still slides for a third of a second** — **ACCEPTED 2026-12-24 (the maintainer, plan 116: if that is Steam's own doing); found 2026-12-23.**
  One read of Steam's own tabs is still to be made (plan 116's first block). If it is ours, it is fixed (`workshop:test-evidence/plan114-B46-REDUCE-MOTION.json`).
- ★ `[chat]` **With the panel open, nothing tells you that the chat did not save** — **ACCEPTED 2026-12-24, the maintainer's word on [board 21](demos/mockup-board-21/README.md), tab 2; found 2026-12-23.**
  Their words: "unlikely to ever be seen by a user". Nothing is built. The pop-up with the panel closed stays.
- ★★ `[focus]` **On the Deck's own screen, Quick Access closes itself when one of bonsAI's boxes opens** — **ACCEPTED 2026-12-15 (plan 111 sweep K1, by the maintainer's word of 14 December, D148 call 6: Steam's doing); found 2026-11-20 on the Deck (plan 107).**
  [Long notes](roadmap-details-2.md#on-the-decks-own-screen-quick-access-closes-itself-when-one-of-bonsais-boxes-opens-moved-by-plan-114)
- ★★ `[reply]` **Asked in the same chat, the small AI gives an older answer again** — **ACCEPTED 2026-12-26 (plan 118: the tried change missed its bar); found 2026-12-24 (plan 114).**
  The other-boss case passed (`workshop:test-evidence/plan117-C4-COPIED-BOSS.json`). Left: a short answer copied whole. 6 of 10 chains right before and after, bar 9. [Long notes](roadmap-details.md#asked-in-the-same-chat-the-small-ai-gives-an-older-answer-again-moved-by-plan-117-second-sweep)

---

## Verify

Fixed, unit-tested and shipped, but not yet confirmed on the Deck. Owed QA row named in each entry; full evidence in
[testing.md](testing.md) / [testing-manual.md](testing-manual.md). Once a Deck run confirms one, move it in the same commit: a line into
[Done](#done-after-v060), the full entry into the matching archive file, drop it from here.

**Plan 117 fixes (24 to 26 December):** Deck results of test builds 2 to 12 are written in [testing-plan-117.md](testing-plan-117.md), rows saying what passed and what is owed. The last fixes (the panel's height and the power line) are on `experimental` since 26 December.

### Bugs that need verification
**Plan 118 (26 December):** rows starting **T1-** or **P118-** are in [testing-plan-118.md](testing-plan-118.md). No Deck result is written for any of them yet.

- ★ `[ask]` **"Watcher knights are destroying me" is read by Auto as an ordinary question** — **VERIFY, fixed 2026-12-26 (`ba81c82ee`).**
  "Destroying, killing, wrecking, crushing me" now count as a boss question. Row **T1-AUTO**.
- ★ `[ask]` **A way from one place to another was taken for a plain question** — **VERIFY, fixed 2026-12-26 (`b1d7b45bd`).**
  "How do I get from Greenpath to Fungal Wastes?" is a place question in Auto. Row **T1-AUTO**.
- ★ `[ask]` **A freeze or crash that happened to you inside the game brought the log card** — **VERIFY, fixed 2026-12-26 (`c51ca850f`).**
  "That ice attack froze me solid" no longer asks for the game's log. Row **T1-AUTO**.
- ★ `[ask]` **"My Deck runs hot" got no heat tips, and "save power for the boss" got battery settings** — **VERIFY, fixed 2026-12-26 (`4474c7c8e`, `00464ccd0`).**
  Two of the five gaps above. The heat half is in row **T1-HOT**; the boss half is tests only.
- ★ `[ask]` **A boss named in the chat you came from still counted after a chat change** — **VERIFY, fixed 2026-12-26 (`d89992dbe`).**
  The buttons now read the open chat. Row **T1-BUTTONS**.
- ★ `[chat]` **"What else can I try?" about a game that is not running lost that exchange** — **VERIFY, fixed 2026-12-26 (`3b6cb3a3d`).**
  "Why?" and "go on" too, in English. Row **T1-HOT**.
- ★ `[chat]` **A summed-up chat still handed its summary to the AI after you changed game** — **VERIFY, fixed 2026-12-26 (`13fdd13a9`).**
  A summary now knows its games; one saved earlier goes along as before. No Deck row of its own: tests on the PC.
- ★ `[chat]` **The highlight took 1.65 to 1.89 s to return after the rename box** — **VERIFY, fixed 2026-12-26 (`54eb5a04b`).**
  Was `workshop:test-evidence/plan114-B7F-CM-RETURN-TIME.json`. Row **T1-RENAME**.
- ★ `[chips]` **With the game notes off, changed game and back on, the old game's note buttons could show** — **VERIFY, fixed 2026-12-26 (`98a654969`).**
  Row **T1-BUTTONS**.
- ★ `[chips]` **After you named somebody from a story, a "How do I beat ...?" button could give something away** — **VERIFY, fixed 2026-12-26 (`86be0d201`, `ac201d541`).**
  It says "What should I know about ...?" until you ask how to win, for enemies too (was `workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`). Row **T1-BUTTONS**.
- ★ `[chips]` **The suggestions "How do I make it think" and "enable token streaming" are gone** — **VERIFY, fixed 2026-12-26 (`e6814ce33`, `0491356ad`).**
  The second never showed. No Deck row: tests on the PC.
- ★ `[chips]` **The suggestion "What does my model policy allow?" now says "Open source only"** — **VERIFY, fixed 2026-12-26 (`4dc1daa60`).**
  No Deck row: tests on the PC.
- ★ `[focus]` **LB then RB from the middle of an answer can leave the page near the answer's end** — **VERIFY, fixed 2026-12-24 (`f6fcb9538`); passed on the Deck, the recording is still owed.**
  Row **P117-PLACE** passed 6 of 6, 0 points (`workshop:test-evidence/plan117-B3-PLACE.json`), first test build. Before the fix it went to the end 3 of 3.
  **Still owed:** the recording **P117-RP-RECORD** in [testing-plan-117.md](testing-plan-117.md), on a build with three later corrections.
- ★ `[focus]` **After a language change the highlight was not where it was** — **VERIFY, fixed 2026-12-26 (`c723f6ac3`).**
  Was `workshop:test-evidence/plan117-C4-TABS-LANGUAGE.json`. Row **T1-LANGUAGE**.
- ★ `[focus]` **After Cancel on the download bar in a reopened panel, the highlight went to "All games"** — **VERIFY, fixed 2026-12-26 (`f870103ee`).**
  It goes back to where you were. Row **P118-17-BAR**.
- ★ `[focus]` **Search landed on a section's title, not on the setting (fourteen results)** — **VERIFY, fixed 2026-12-26 (`1c34d276e`).**
  Was `workshop:test-evidence/plan117-B4-NAMES-SEARCH.json`. A result whose control is not on screen still lands on the title. Rows **T1-SEARCH**, **T1-ONE-STOP**.
- ★ `[focus]` **After "Show thinking" the highlight was not on what you chose** — **VERIFY, fixed 2026-12-26 (`0e2c84d8e`).**
  Was `workshop:test-evidence/plan117-B4-TUNING.json`. Row **T1-THINKING**.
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
- ★ `[reply]` **A button had nowhere to stand under an old answer with no rating row and no details** — **VERIFY, fixed 2026-12-24 (`4a55ac577`).**
  Nothing is offered there yet, so it has no Deck row of its own.
- ★ `[reply]` **A paragraph split across two parts of a long answer shows a line break that is not in the text** — **VERIFY, fixed 2026-12-24 (`9070709bd`, `7e331b9b1`); unclear on the Deck.**
  No new line, two parts of the AI's words, and a third stop that is bonsAI's own line (`workshop:test-evidence/plan117-B3-PB-PARTS.json`). The session ruled it a pass; the evidence says unclear.
  Owes row **P117-PB** in [testing-plan-117.md](testing-plan-117.md); a game running was not tried.
- ★ `[reply]` **"Show reasoning · 1 s" flashed as a thinking answer ended** — **VERIFY, fixed 2026-12-26 (`d6af2b9f9`).**
  Was 10 of 10 (`workshop:test-evidence/plan117-B1-DEEP-WAITS.json`). Row **T1-ONE-SECOND**.
- ★ `[ui]` **On the Search tab, the game filter chips touch the edge of the panel** — **VERIFY, fixed 2026-12-01 (plan 109 lane G2, `5d0373da8`, test `1b0ead435`; the maintainer's pick, board 8 tab 2, A); was OPEN, found 2026-11-20 on the Deck (plan 107 block A1a).**
  A soft fade shows at the right edge while more chips wait that way; it goes at the end of the row, never shows when every chip fits, and takes no ring or press. Proven by tests only. The two Deck looks of 2026-12-01 and 2026-12-02 are in [the long notes](roadmap-details-2.md#notes-moved-from-the-roadmap-2026-12-14-plan-111-sweep-k0): the fade passed, one-or-two games closed on tests only (the maintainer's word of 2026-12-01), and the look probe still flags the row. **Still owed:** that, row **P109-G2-SEARCH-FADE-01** in [testing-plan-109.md](testing-plan-109.md). On the checks page for your yes or no (2026-12-16).
- ★ `[ui]` **Under the Kids lock, the new Settings switch "Offer to ask about new screenshots" still looks usable** — **VERIFY, fixed 2026-12-14 (plan 111 lane KL, `e169a289b`, `0cdb9cae4`); was OPEN, noted 2026-12-11 (plan 110).**
  With the lock on, the switch is greyed and shows off, with the line "Parental controls keep screenshot notices off." under it, and A on it changes nothing; the saved choice comes back when the lock ends. The back end has heard the lock from load since 2026-12-12 (`8beee6fd0`, `fb3116cfe`). Tests only: **only your Kids-lock account can show it**, row **P111-KL-KIDS-SWITCH-01**.
- ★ `[ollama]` **On the Ollama tab, Update can come back for about 1.5 seconds after a yes** — **VERIFY, fixed 2026-12-23 (plan 114, `46ad5b7a5`); was found 2026-12-23 (plan 114, lane FN).**
  The guard is lost when the tab is drawn afresh. Deck row **P113-UPDATE-BOX-YES** in [testing-plan-113.md](testing-plan-113.md) decides if it shows.
- ★ `[ui]` **The word "Tier" still showed where a player reads it** — **VERIFY, fixed 2026-12-24 (`40ae61230`, `4baecc8bb`, `6957c7a44`); not yet tried.**
  The box now asks "Allow this model?", and no suggestion names tiers. Owes row **P117-NAMES-LOOK** in [testing-plan-117.md](testing-plan-117.md). [Long notes](roadmap-details-3.md#the-word-tier-still-shows-where-a-player-reads-it-entry-as-it-stood-before-plan-117-third-sweep)
  **2026-12-25:** the box says "Allow this model?" on the Deck (`workshop:test-evidence/plan117-C6-NAMES-LOOK-MODEL-BOX.json`); the row is still open for cut words.
- ★ `[ui]` **"Clear session cache?" said "from RAM" and was not exact** — **VERIFY, fixed 2026-12-24 (`bd5a195cc`); not yet tried.**
  It now says in two sentences what goes, and that saved chats stay. Owes row **P117-NAMES-LOOK** in [testing-plan-117.md](testing-plan-117.md).
  **2026-12-25:** nothing cut in the box, whose title reads "Clear this session?" (`workshop:test-evidence/plan117-C5-NAMES-LOOK.json`).
- ★ `[ui]` **The wait line said "the first time takes a minute or two" whenever it had no time on file** — **VERIFY, fixed 2026-12-26 (`d0f7f69b9`).**
  Only when nothing at all is on file. Rows **T1-WAIT-NEW**, **T1-WAIT-FIRST**.
- ★ `[ui]` **The waiting time shown beside a heavy game was far too short** — **VERIFY, fixed 2026-12-26 (`3028104d9`).**
  Each game has its own times (was `workshop:test-evidence/plan117-C6-HEAVY.json`). Rows **T1-WAIT-LIGHT**, **T1-WAIT-HEAVY**.
- ★ `[ui]` **"Open Permissions" was a white button although nothing was on it** — **VERIFY, fixed 2026-12-26 (`8ada49192`).**
  Gray now (was `workshop:test-evidence/plan117-B4-TABS-JUMP.json`). Row **T1-LOOKS**.
- ★ `[ui]` **The chosen Speech model was another colour than every other choice** — **VERIFY, fixed 2026-12-26 (`0e4339be9`).**
  Was `workshop:test-evidence/plan117-C4-NAMES-LOOK.json`. Row **T1-LOOKS**.
- ★ `[ui]` **Words were cut short on the AI tab's model button** — **VERIFY, fixed 2026-12-26 (`b39ae3d7c`).**
  Now "Open source only" and "Also open-weight models" (was `workshop:test-evidence/plan117-C4-NAMES-LOOK.json`). Row **T1-LOOKS**.
- ★ `[ui]` **At Text size Large "ready 5 min" was missing from the Waiting and memory line** — **VERIFY, fixed 2026-12-26 (`991277779`).**
  It goes on a second line. Rows **T1-LOOKS**, **T1-HEIGHT**.
- ★★ `[ask]` `[perms]` **Most crash questions do not get the game's log, even with "Read game & screenshot context" on** — **VERIFY, fixed 2026-12-24 (`21c981349` "bonsAI reads the game's log for an everyday crash question", `4e38d9613`); on the first test build; was found 2026-12-22.**
  A new crash check, its own list of questions first. Questions that are not about a crash no longer have a log read. Owes row **P117-LOGS-ASKED** in [testing-plan-117.md](testing-plan-117.md).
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
- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  Not a root fix: a watcher hides Steam's own tab row if it ever shows, and writes one log line when it does. The cause is not known. **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md), now a one-minute check). [Long notes](roadmap-details-2.md#a-faded-ghost-of-the-tab-bar-is-left-drawn-over-the-chip-row-after-touching-the-screen).
- ★★★★ `[ollama]` **An AI model loading beside a game can crash Steam by running out of graphics memory, and the warning could not see it** — **VERIFY, built 2026-12-15 (plan 111 lane GM, `7707a2541`, `159a3c2dc`, `94fe2f962`, `b899c090a`); was OPEN, found 2026-12-10 by plan 110's Deck test.**
  [Long notes](roadmap-details-2.md#an-ai-model-loading-beside-a-game-can-crash-steam-by-running-out-of-graphics-memory-and-the-warning-could-not-see-it-moved-by-plan-114)
- ★ `[reply]` **In Quick, an answer about the Tank was backwards** — **VERIFY, fixed in the new notes library (`57068a9bf`); not yet published or tried on the Deck.**
  On this PC 6 of 6 backwards before, 0 after. It reaches players only when the library is published with 0.7.0.
- ★★ `[reply]` **A power line behind a code box could open a spoiler cover** — **VERIFY, fixed 2026-12-25 (`15f163da8`); tests on the PC only, not on the Deck.**
  The plugin takes the power line out of the answer and the cover came open with it. No Deck row yet.
- ★★ `[reply]` **A boss's name could be read while an answer was written, when its note was held back from the AI** — **VERIFY, fixed 2026-12-25 (`fb0c81137`); not yet checked on the Deck.**
  Owes the held-back half of row **P118-06** in [testing-plan-118.md](testing-plan-118.md).

### Features that need verification

- ★ `[ollama]` **A model the PC has can still be starred** — **VERIFY, still owed (row P114-ST).**
  The dimmed star's three reasons passed on the Deck. This half was not tried.
- ★ `[perms]` **Under the Kids lock, "Open source only" and "Use models bonsAI does not know" stay as they are** — **VERIFY, built 2026-12-26 (`1a2e6c381`).**
  Both gray, and a press says why (picked on board 25). Row **T1-KIDS**, with a stand-in lock; Steam's own side needs a child account.
- ★ `[ui]` **"Sum up this chat" keeps the menu open and the button says how it goes** — **VERIFY, built 2026-12-26 (`011c3e1e2`).**
  The chat does not move (picked on board 25). Row **T1-SUM-UP**.
- ★★ `[ask]` **Say what the wait is for** — **VERIFY, built 2026-12-24 (plan 117, `6275d9805` "While you wait, one line names the step and how long is left"); on the first test build.**
  One line under the question: the step, then about how many seconds are left, from this Deck's own last waits. Picked on [board 22](demos/mockup-board-22/README.md).
  No line at all while a PC does not answer. **P117-WAIT-STAGES**, **-TIME**, **-LATE** and **-MOTION** passed on the Deck (`workshop:test-evidence/plan117-B3-WAIT-STAGES.json` and its neighbours); **-FRAMES** is still owed.
- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  With no game running the panel now draws 56–58 frames a second while an answer streams (44–50 with the scramble on), against about 19–24 before; the maintainer's floor was 45. Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-own-redraws-were-costing-most-of-the-panels-frame-rate).
- ★★ `[ui]` **A notice after a Steam screenshot: "Ask about this screenshot"** — **VERIFY, built 2026-12-12 (plan 110d; the notice and the tap `ed5ea5ab5`, the logo `b3e42c110`, the Kids lock told at load `8beee6fd0` and `fb3116cfe`, the wipe stop `48bf6bcc6`); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH** (a finger, not a script click). **The maintainer's call, raised 2026-12-14 (plan 110, section 15.1):** two stars or three? [Long notes](roadmap-details-2.md#a-notice-after-a-steam-screenshot-ask-about-this-screenshot-moved-by-plan-114)
- ★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **VERIFY, built 2026-12-01 ([Plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md); [D118](audit/maintainer-decisions-locked.md#d118--locked-2026-09-24-raised-2026-09-24--plan-68-the-chat-sums-itself-up-the-calls-from-discovery) call 14; [D145](audit/maintainer-decisions-locked.md) c1 to c8; the card line in `c106a14d2`).**
  **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. [Long notes](roadmap-details-2.md#a-spoiler-chance-rating-for-the-chats-own-summary-moved-by-plan-114)
- ★★★ `[ui]` **SteamOS Share path: the screenshot you just took is offered by the question box** — **VERIFY, built 2026-11-29 (plan 108f, lanes A and C); passed on the Deck in part.**
  Right after you take a screenshot, bonsAI offers it in the row above the question box, in the suggestion chips' place: Up, then A attaches it. The offer stays for two minutes, shows only with "Read game & screenshot context" on, and is not offered twice. bonsAI's own screenshot is offered the same way. **Still owed:** your hand checks P108F-HAND-01 and P108F-KIDS-01. [Long notes](roadmap-details-3.md#steamos-share-path-the-screenshot-you-just-took-is-offered-by-the-question-box-plan-112-third-pass)
- ★★★ `[ask]` **One control for answers: Auto or Quick** — **VERIFY, built 2026-12-24 (plan 117, `84b0810e2`, `e936f6def`); "Deep" is gone ([D155](audit/maintainer-decisions-locked.md)).**
  "Tell me more" under a Quick answer asks again as Auto, and Caveman is a character. Old settings (`workshop:test-evidence/plan117-B4-OLD-SETTINGS.json`), Caveman (`workshop:test-evidence/plan117-B4-CAVEMAN.json`) and the Developer tab's first two steps (`workshop:test-evidence/plan117-B4-TUNING.json`) passed.
  Still owed: rows **P117-MENU**, **-OLD-DEEP**, **-QUICK**, **-MORE**, **-CHIP-AUTO**, **-ARROW**, **-ANSWER-*** and more in [testing-plan-117.md](testing-plan-117.md). [Long notes](roadmap-details-3.md#one-control-for-answers-entry-as-it-stood-before-plan-117-third-sweep)
  **2026-12-25:** **-MENU**, **-OLD-DEEP**, **-QUICK**, **-CHIP-AUTO**, **-ARROW** and **-TUNING** passed; **-MORE** failed only with the panel's focus lost. Owed: **-ANSWER-AUTO**, **-ANSWER-QUICK**.
- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plans 105 and 106); the landings passed on the Deck; the tab-end case was made 2026-12-15 and its pass or fail is your call.**
  Five landings passed on the Deck 2026-11-17 (row **P105-SECTIONS-AUTO-01**); a section opening above the ring was made on 2026-12-15 (the "AI voice & personality" section opened above the ring on the second Up; row **P111-N8-SECTION-ABOVE-RING**, `workshop:test-evidence/plan111-P111-N8-SECTION-ABOVE-RING.json`); the file gives no pass or fail word for its 2-point line, because every big jump was the ring moving to another control, and that is left to the maintainer. On the checks page for your yes or no (2026-12-16). [Long notes](roadmap-details-2.md#developer-option-sections-open-and-close-by-themselves-as-the-d-pad-walks-through-them-moved-by-plan-114)
- ★★★ `[focus]` **Smoother D-pad scrolling: the page slides to its new place instead of jumping** — **VERIFY, built 2026-11-27 ([Plan 108a](planning/108a-smoother-dpad-scrolling.md)); every Deck row passed the same day.**
  Reported 2026-10-13. On the six plain tabs a D-pad page turn is now drawn as a short hop and then a 180 ms slide (the maintainer's pick B, call a2); the page ends in the same place at the same press. The glide is accepted from a film (the maintainer's mark "pass" on the checks page, round "Plan 114", 24 December 2026; P108A-EYE-01 closed). **Still owed: the Reduce Motion hand check, P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)); the look check's outside-screen half passed 2026-12-19 on all six tabs (row QA-LOOK-01). [Long notes](roadmap-details-3.md#smoother-d-pad-scrolling-the-page-slides-to-its-new-place-instead-of-jumping-plan-112-third-pass)
- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **VERIFY, built 2026-11-23 ([Plan 108b](planning/108b-keep-alive-and-smart-unload.md), round 1).**
  **Still owed:** P108B-HAND-01, the maintainer's evening feel. [Long notes](roadmap-details-2.md#dynamic-keep-alive--smart-unload-moved-by-plan-114)
- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105).**
  The starter set comes first, as one checklist with tick boxes. The whole first-time setup passed on the Deck 2026-11-20 (row **P105-FIRST-RUN-STEPS-01**). [Dated notes](roadmap-details-3.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler). **Still owed:** the second language (not made: reading the code shows no translated words, and the Deck's language was never switched) and the offer itself, when the knowledge base is used. [Long notes](roadmap-details-2.md#first-time-setup-bring-back-the-starter-set-and-make-it-simpler).
- ★★★ `[ollama]` `[ui]` **The memory bar shows what is using the memory** — **VERIFY, built 2026-12-11 (plan 110c lanes MA and MB; `455224d43`, `e9856dab4`, `23fc19731`); passed on the Deck 2026-12-12 except what is listed.**
  The Ollama tab's bar now reads "Memory: X of Y GB in use" and splits the Deck's memory into bonsAI's AI, everything else and free. The game is counted in "Everything else" (your answer to c7, [D147](audit/maintainer-decisions-locked.md)). **Still owed:** P110C-HAND-01 (your hands: a finger tap, an evening of play). [Long notes](roadmap-details-3.md#the-memory-bar-shows-what-is-using-the-memory-plan-112-third-pass)
- ★★★ `[reply]` **Long answers show their start and "Show the rest"** — **VERIFY, built 2026-12-24 (plan 117, `5499564d4`); on the second test build.**
  A finished long answer folds one second after your next press, not by itself.
  Owes rows **P117-FOLD-*** in [testing-plan-117.md](testing-plan-117.md).
  **2026-12-25:** **P117-FOLD-REST**, **-COPY** and **-COVER** passed; **-READING** is unclear in one case, accepted by the session (`workshop:test-evidence/plan117-C5-FOLD-READING.json`).
- ★★★ `[ui]` **Achievement helper** — **VERIFY, built 2026-12-24 (plan 117, `ea1a44136`, `44725196d`); the list and asking passed on the Deck.**
  The game's name opens the achievements you still miss, hidden ones covered; A on one asks bonsAI how to get it. Rows **P117-ACH-BUTTON**, **-LIST**, **-HIDDEN**, **-BACK** and **-NONE** passed (`workshop:test-evidence/plan117-B3-ACH-LIST.json` and its neighbours).
  **P117-ACH-ASK** passed too (`workshop:test-evidence/plan117-B4-ACH-ASK.json`, third test build).
  **Still owed:** a Steam game with no list (could not be run).
- ★★★ `[perms]` **Kids master lock** — **VERIFY.** Shipped 2026-08-09.
  When Steam says parental controls are locked, bonsAI turns the high-impact permissions off and greys their switches. With no lock set it passed on the Deck 2026-09-17 (**KIDS-REGRESS-01**). Still owed, needs a child account: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-LOCK-02** and the live Steam check (the maintainer skipped them on 2026-10-18 for that reason). [Long notes](roadmap-details-2.md#kids-master-lock).
- ★★★★ `[ask]` `[ollama]` **Auto mode: bonsAI picks the mode and the model for you** — **VERIFY, version one built 2026-12-11 (plan 110b; the rules `067d8a281` to `3afa49697`, the pick at the start `17f60b3e1`, the screen following each answer's mode `db59bd0a6`, Show details `1e1909d4c`, the menu's first line `928f0c438`; the rules reworked `6d928b261`; the choice buttons after a restart `275c3f3df`); the small-model half was dropped 2026-12-10 ([D147](audit/maintainer-decisions-locked.md), section 2b).**
  Auto is the first line of the mode menu. A question asked as Auto runs in Speed, Strategy or Expert, picked from its words in about 2 ms, and a mode picked by hand always wins. **Still owed:** your hand checks P110B-HAND-01 and P110B-TOUCH-01 (the Auto line). [Long notes](roadmap-details-3.md#auto-mode-bonsai-picks-the-mode-and-the-model-for-you-plan-112-third-pass)
- ★★★★ `[tabs]` **Fewer tabs and plainer names** — **VERIFY, built 2026-12-24 (plan 117, `bcee0a0cf`, `b4c971b19`, `767c26dc1`); on the second test build.**
  Four tabs: Search, bonsAI, AI and Settings (Developer last, when on). Permissions and About are sections of Settings. Picked on [board 22](demos/mockup-board-22/README.md).
  **P117-NAMES-SEARCH** and **-TABS-JUMP** passed (`workshop:test-evidence/plan117-B4-NAMES-SEARCH.json`, `workshop:test-evidence/plan117-B4-TABS-JUMP.json`). The other **P117-TABS-*** and **-NAMES-LOOK** are still owed in [testing-plan-117.md](testing-plan-117.md).
  **2026-12-25:** **-TABS-WALK**, **-OLD**, **-LANGUAGE** and **-KIDS** (pretend lock) passed; only **-NAMES-LOOK** is still owed (`workshop:test-evidence/plan117-C5-TABS-WALK.json`).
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

**Older lines moved out** to the trim file: [24 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-24-plan-117), [25 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-26-plan-118), [26 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-26-plan-118-second-sweep). Every closed line before those is in [the archive](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-12-23-plan-114-bookkeeping-size-trim), with links to the earlier moves. The next close is added above this line, newest first.

## Done for v0.6.0

Shipped as v0.6.0 on 2026-10-24; this section is now the record of that release. Everything closed since v0.5.0 (2026-07-15), one line each. Full record: [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).

How its Closed blocks were moved to that archive, sweep by sweep, is recorded [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part).
