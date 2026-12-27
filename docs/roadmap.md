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

- ★ `[ask]` **"Stuck" and "better" are taken for names** — **PARTIAL, found 2026-12-24 (plan 117); "better" and "stuck" fixed 2026-12-26 (`f9dc2429e`, tests only).**
  Seen by the helper testing steps for a boss.
  **Left:** "the first boss" still counts as a name.
- ★ `[ask]` **Two small leftovers of the second opinion on the answer plan and saved answers** — **OPEN, found 2026-12-24 (plan 117).**
  Auto keeps one mode and kind for each chat. Strategy and Expert hand over the last reply by a second path. For the builders, what a player would see is not written down.
- ★ `[ask]` **"launcher" is read as "launches"** — **OPEN, found 2026-12-26 (plan 118); a fix is built, not joined.**
  The typo mender does it, in Auto too. The mend sits in the wider crash rule that stayed out.
- ★ `[ask]` **"How do I survive the Submerged Castle?" names the Waterwraith** — **OPEN, found 2026-12-26 (plan 118).**
  Titles with "and", "on" or "at" do it. Of 60 answers with the new name rules (in the build since 26 December), 3 named it outside a cover.
- ★ `[chat]` **A summary can go along under a heading that says it is about something else** — **OPEN, found 2026-12-26 (plan 118).**
  Summed up about one game, asked about another, then back: the first summary stands under "something else". Read from the code.
- ★ `[chat]` **The chat memory can miss a name typed in lower case** — **OPEN, found 2026-12-26 (plan 118).**
  Then it cannot tell that a new question is about another thing than an earlier answer.
- ★ `[focus]` **With the panel's focus lost, one press on the connection time-out slider does nothing** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code.
- ★ `[focus]` **After a reopening, leaving the download bar beside Ask may act on the old panel** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code, not tested.
- ★ `[QA]` **Five saved Deck walks are older than wanted changes** — **OPEN, found 2026-12-20 (plan 112, Deck block 1c).**
  P86-SETTINGS-WALK, P93-M1-FOLDED-RING-SETTINGS and -OLLAMA, P83-J1-SETTINGS-CARD and P98-ROUTE-01. Save them again or drop them.
  **2026-12-24:** plan 117 changed the AI and Settings tabs, so the night run's two walks of them (p108e-night-settings, -ollama) need saving again too.
  [Long notes](roadmap-details.md#five-saved-deck-walks-are-older-than-wanted-changes-moved-by-plan-117)
- ★ `[ask]` **Five small gaps in telling a Deck question from a game question** — **PARTIAL, found 2026-12-23 (plan 114, lane TH); four fixed 2026-12-26, see Verify.**
  Fixed too: "stutters", the wattage on a very short answer and a game's own power (`45137742a`, `2dd405ac0`, `d35581c26`; row **T2-POWER-REAL**).
  **Left:** "save power for Malenia" (a boss name alone) still gets battery settings. "My deck" in a card game is left as it is.
- ★ `[QA]` **One screen test runs close to its time limit** — **OPEN, found 2026-12-26 (plan 118).**
  The first walk of the Developer tab took 18 to 22 s against a 20 s limit, so it can fail on a busy PC.
- ★ `[reply]` **A question about a mod that crashes the game is answered with the Steam overlay first** — **OPEN, found 2026-12-24 (plan 117); a new rule for mods was tried and stayed out (2026-12-26).**
  "A mod crashes my game" in Quick began with the Steam overlay 3 of 3. On 15 new questions the rule put mods first in 7, then 5 on a second set counted blind. The bar was 12; 0.7.0 gets 2.
- ★ `[reply]` **The words about spoilers say "until the player picks a branch" in Quick** — **PARTIAL, found 2026-12-24 (plan 117); Quick fixed 2026-12-26 (`ed8bcdd12`, tests only).**
  Quick has no choice buttons.
  **Left:** Speed and Expert answers of normal length get the same sentence, and they have no buttons either.
- ★ `[reply]` **While an answer with a broken status mark is still being written, the words after the mark show only when the answer ends** — **PARTIAL, found 2026-12-15 by the auditor of plan 111 lane NR; older than plan 111.**
  Row P116-MK-MARKS passed (`workshop:test-evidence/plan117-C5-MK-MARKS.json`). A short model name saved by the old star still stays in the try order.
  [Long notes](roadmap-details.md#while-an-answer-with-a-broken-status-mark-is-still-being-written-moved-by-plan-117)
  **2026-12-26:** words show in more cases (`2043e2220`, `6dc67d1f8`; row **T2-STATUS**). "<bonsai-status>Checking</bonsai-sattus> Go left." still loses words,
  and a mark misspelled the same way at both ends leaves the bubble blank until the end (`bonsai_stream_tags.py:61` and `:175`).
- ★ `[reply]` **King K. Rool's name is never covered** — **OPEN, found 2026-12-26 (plan 118).**
  He is left off the list for a reason that is wrong. The dot in "K." may also cut the sentence.
- ★ `[reply]` **Two rare cover shapes are not handled** — **OPEN, found 2026-12-26 (plan 118).**
  A cover on a list number other than 1, and a ~~~ mark glued inside a line. Thinking text was not looked at.
- ★ `[QA]` **Some back-end tests use this PC's real Ollama or a one or two second limit** — **OPEN, noted 2026-12-23 (plan 114, lane GH).**
  Six files list models on the real Ollama (read only). Sixteen hold limits of 1 to 2 seconds that a busy PC could miss. [The file names](roadmap-details-2.md#back-end-tests-that-use-the-real-ollama-or-a-short-time-limit)
  The one that failed on GitHub for this is fixed (`a228a9266`).
- ★ `[focus]` **Two places where landing on a suggestion can still move the answer** — **OPEN, noted 2026-12-23 (plan 114, lane DK).**
  A full-height question box with a screenshot on the Deck's own screen moves it 29 points. The fallback step into the box lets the browser scroll to the cursor (273 points on the monitor).
  **2026-12-24:** the fallback step no longer scrolls (`964781f08`, on the second test build).
  **2026-12-25:** on the Deck's own screen the move measured 107 points, once (`workshop:test-evidence/plan117-N-29-POINTS.json`).
  **2026-12-26:** the 29 points were not seen; the second Up from an empty box jumped the page from 0 to 131 (`workshop:test-evidence/plan118-B0-PLACES.json`).
- ★ `[repo]` **Leftovers of the D-pad clean-up: spots the check cannot see and more unused code** — **OPEN, noted 2026-12-23 (plan 114, lane UC).**
  Also a 2 August decision that kept the preview power code is out of date (the preview was retired on 24 October). [The list](roadmap-details-2.md#leftovers-of-lane-ucs-clean-up)
- ★ `[reply]` **An answer that is too long to keep still throws away the words** — **OPEN, found 2026-12-24 (plan 114, lane CW).**
  The fix for a cut connection does not cover this case.
- ★ `[QA]` **The screen tests' stand-ins put Steam's mark on at once after a plain move, which is not true to the Deck** — **OPEN, found 2026-12-24 (plan 114).**
  On the Deck the mark comes one frame late (`workshop:test-evidence/plan114-B7G-LR-MARK-TIME.json`). 51 answer tests need work first. Keep one walk with the instant mark, such as the Ollama walk across "AI models", or a double move passes unseen.
- ★ `[ask]` **The low-memory warning adds nothing for a picture** — **OPEN, found 2026-12-24 (plan 114).**
  With no game a picture needs no extra memory (`workshop:test-evidence/plan118-B0-PICTURE.json`). A reading beside a light game is still owed (row **T2-PICTURE-MEMORY**).
- ★ `[focus]` **With the panel's focus lost, other tabs jump in Steam's big steps** — **OPEN, found by reading (plan 116 facts, lane LF).**
- ★ `[ask]` **"Hollow Knight closed by itself, why?" is not seen as a crash question** — **OPEN, found 2026-12-24 (plan 117); a wider rule was tried twice and stayed out (2026-12-26).**
  No card comes and no log is read (`workshop:test-evidence/plan117-B4-PERM-NOT-NOW.json`). The wider rule got 11 of 40 new sentences wrong, then 7 of 40 on a second set, with no false alarm.
  The bar was 2. On that second set 0.7.0's rule gets 8 of 40.
- ★ `[ui]` **Once, after a plugin reload, bonsAI opened on Settings** — **OPEN, found 2026-12-24 (plan 117); seen once.**
  The seven openings after it were right (`workshop:test-evidence/plan117-B4-OLD-SETTINGS.json`), second test build.
  **2026-12-26:** after a reload it opened on the AI tab on 6 of 10 loads (`workshop:test-evidence/plan118-B0-PLACES.json`).
- ★ `[ui]` **A switched-off character's description is erased when an old Caveman style becomes the character** — **OPEN, found 2026-12-25 (plan 117).**
  After going back to 0.6.0, that version does not know Caveman.
- ★ `[reply]` **Asked how to change the language or where the microphone is, bonsAI sends you to Steam's settings** — **OPEN, found 2026-12-25 (plan 117).**
  The AI knows nothing of bonsAI's own pages. Settings by asking would cure it; its word rules missed twice (see Features).
- ★ `[reply]` **The heading over the notes the AI reads still says "Local knowledge base"** — **OPEN, found 2026-12-25 (plan 117); a new heading was tried and stayed out (2026-12-26).**
  One answer repeated it. The screen calls it "Knowledge base".
  With the new heading the AI quoted the new words instead: 8 of 60 answers spoke of their source, 4 before (`8c6da7d1c`, not in).
- ★ `[QA]` **The app has only been tried with a stand-in for the Kids lock** — **OPEN, found 2026-12-25 (plan 117).**
  The real one needs a child account.
- ★ `[focus]` **While an answer is written the page steps back once or twice** — **OPEN, found 2026-12-25 (plan 117).**
  15 to 34 points (`workshop:test-evidence/plan117-C6-FO-RETRY.json`).
  **2026-12-26:** the builder reads the small steps as Steam's own doing (by elimination, not traced). Nothing changed for them.
- ★ `[reply]` **A question about another game is answered with the running game's boss** — **OPEN, found 2026-12-25 (plan 117); two tries on 2026-12-26 stayed out.**
  "How do I beat the first troll in God of War?" beside Hollow Knight gave the False Knight, with no word about it (`workshop:test-evidence/plan117-C6-COVER-OPEN.json`).
  Tries: none of 15 noticed, then 8 of 30 wrong (bar 1). People write "bg3", "fo4", "arthur morgan". The look on board 25 is not built.
  God of War is now a game known by name (`7d69208e6`); row **T2-TROLL** asks it beside Hollow Knight.
- ★ `[reply]` **A kept note is read and the answer ignores it** — **OPEN, found 2026-12-25 (plan 117).**
  "nail only, never spells" was read, and the answer still says to use the spell (`workshop:test-evidence/plan117-C6-SUMMED-JUMP-NOTE.json`).
- ★ `[reply]` **A scrap of a mark can show for a moment, or stay after Stop** — **PARTIAL, found 2026-12-25 (plan 117); the flash is fixed (`ca1cd17a7`, row T2-COVERS).**
  "Look: bonsai-sp" for 0.2 s, and "``` Watch out." left after a Stop in the middle (`workshop:test-evidence/plan117-C5-CV-COVERS.json`).
  **Left:** "``` Watch out." after a Stop, left as it is on purpose by the builder.
- ★ `[layout]` **Opened on a monitor, then used on the Deck beside a game, the panel may run too low** — **OPEN, found 2026-12-25 (plan 117).**
  534 instead of 494 points. Old, read from the code only, not seen.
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
- ★ `[reply]` **"A mod broke my game" gets no tips at all** — **OPEN, found 2026-12-25 (plan 118); part of the same rule for mods, which stayed out.**
  "Why does my modded Skyrim crash?" gets crash tips and no mod tips. Tried on this PC.
- ★ `[reply]` **A few harmless words can be read for under a second before their cover comes** — **OPEN, found 2026-12-25 (plan 117).**
  0.75 s in one run, no name among them (`workshop:test-evidence/plan117-N-COVER-ASKED.json`). Plan 118 suggests leaving it.
- ★ `[ui]` **The title of the library's download card may be cut** — **OPEN, found 2026-12-25 (plan 117).**
  "Downloading the knowledge base", at Text size Normal and Large. Not looked at on the Deck yet.
- ★ `[ask]` **"A crash or log question" is said of two questions that are none** — **OPEN, found 2026-12-26 (plan 118).**
  "Game mode to desktop mode" and "that ice attack froze me solid" (`workshop:test-evidence/plan118-T1-AUTO.json`).
- ★ `[ask]` **"How do I beat the boss then" is read as asking about something called "boss then"** — **OPEN, found 2026-12-26 (plan 118).**
  Found while building the honest lines under an answer.
- ★ `[ask]` **Three rare slips of the question box** — **OPEN, found 2026-12-26 (plan 118).**
  A turned-away question's words show above a running answer; "Too long" loses its link after a refusal or Stop; a waiting crash
  question can be lost if the panel closes right after the yes. Read from the code (`useBonsaiAskOrchestration.ts`).
- ★ `[chat]` **"What else can I try?" typed beside another game goes to the running game** — **OPEN, waits for your call (plan 118).**
  Your rule of 30 September says a typed question naming no game goes to the running one. A start to change that is on `refactor/p118-10b`.
- ★ `[chat]` **A question asked with no game running is filed under the chat's starting game** — **OPEN, found 2026-12-26 (plan 118).**
  So "this game" can mean that one (`chatSlotTurns.ts:68`). The Proton folder card no longer takes such a guess.
- ★ `[chat]` **Reading a saved chat keeps its first 200 entries, not the newest** — **OPEN, found 2026-12-26 (plan 118).**
  Only a chat file longer than the plugin writes (`chat_slot_service.py:507`).
- ★ `[chat]` **A hidden note written with a space after the backticks may stay in a chat summary** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code, not tested (`chat_summary_service.py:117`).
- ★ `[chips]` **"How do I get through X?" can still give something away** — **OPEN, found 2026-12-26 (plan 118).**
  In a story game, after "who is X" (`knowledge_base_chips.py:292`). Read from the code.
- ★ `[focus]` **Right on a question row of the Session panel is not held** — **OPEN, found 2026-12-26 (plan 118).**
  Only Left was (`dec5d4cbc`). Read from the code.
- ★ `[focus]` **After a pick in the paperclip's menu, nothing in the menu hands the highlight back** — **OPEN, found 2026-12-26 (plan 118).**
  Not checked for "take a screenshot", with the focus lost (`MainTabAttachMenuPopover.tsx`).
- ★ `[ollama]` **Konsole is still named in three setup messages** — **OPEN, found 2026-12-26 (plan 118).**
  An install that ran out of time, a failed install and a pull with no AI (`local_ollama_setup_service.py` about 723, 797, 920).
- ★ `[perms]` **The Kids lock on the two model switches is held on screen only** — **OPEN, found 2026-12-26 (plan 118).**
  The back end does not refuse a change. Read from the code.
- ★ `[reply]` **"How do I get from game mode to desktop mode" is not answered** — **OPEN, found 2026-12-26 (plan 118).**
  No way to do it, and a warning about deleting compatdata nobody asked for (`workshop:test-evidence/plan118-T1-AUTO.json`).
- ★ `[reply]` **Answers with sums show raw signs like "$35/6$"** — **OPEN, found 2026-12-26 (plan 118).**
  Seen on the Deck in passing.
- ★ `[reply]` **An achievement in a game the library does not hold says nothing about Steam's half** — **OPEN, found 2026-12-26 (plan 118).**
  It still says "No notes for this game ... the model's own knowledge". No drawing covers it.
- ★ `[reply]` **"Tell me more" under a covered ending may show the ending** — **OPEN, found 2026-12-26 (plan 118).**
  It is judged by its own words (`ollama_ask_service.py`, where `display_question` is used). Old.
- ★ `[reply]` **"Look it up" says no Proton folder was found for a removed game whose folder is still there** — **OPEN, found 2026-12-26 (plan 118).**
  Found while building the folder card.
- ★ `[reply]` **A closing line of backticks can cut off the rest of an answer** — **OPEN, found 2026-12-26 (plan 118).**
  It is taken for the start of a choice list (`strategy_guide_parse.py:102`). Old.
- ★ `[reply]` **Four rare shapes of a broken choice list still go wrong** — **OPEN, found 2026-12-26 (plan 118).**
  Text cut or shown raw, or an empty box (`strategy_guide_parse.py:117`, `:169`, `:447`, `ollama_service.py:566`).
- ★ `[reply]` **A stray "</bonsai-spoiler>" tag is printed as words** — **OPEN, found 2026-12-26 (plan 118).**
  As before.
- ★ `[ui]` **A failed word search on the Search tab shows nothing** — **OPEN, found 2026-12-26 (plan 118).**
  A new line there is a new thing on screen: a drawing and your call first. Loading your own search words too.
- ★ `[ui]` **Delete, rename and open chat, "Sum up" and "Navigation failed" hide the real error** — **OPEN, found 2026-12-26 (plan 118).**
  So do the Search tab's Notes switch and reading the clipboard (`useChatSlots.ts:363`, `useSteamSettingsSearch.ts:35`).
- ★ `[ui]` **Show details still says "Routed <model>" and "tokens"** — **OPEN, found 2026-12-26 (plan 118).**
  And an "Inject N prior tries" button nothing fills (`context_chip_builders.py:531`, `:304`).
- ★ `[ui]` **With two Steam accounts, a picture taken in a game may be saved under the other one** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code (`screenshot_listing.py:171`).
- ★★ `[reply]` **Boss and place questions often come without "Where are you at?"** — **PARTIAL, found 2026-12-26 (plan 117); the way from one place to another is fixed, see Verify.**
  On the Deck 1 of 3: "I keep dying to Hornet" came without choices. On this PC all 30 "I keep dying" answers had them.
  2 of 54 answers lost them to a missing bracket: fixed 26 December (`787380237`, under Verify). The 1 of 3 on the Deck is not looked at.
- ★★ `[docs]` **Maintainer's ask: the README clips look choppy and blotchy; refilm them at 60 to 90 frames a second** — **OPEN, asked 2026-10-17.**
  Today's clips were filmed at the recorder's default setting (at most 45 frames a second, smeared colours), and the GIFs are cut further. Refilm with the full-quality setting and the AI on the PC; animated WebP looked best. Still owed: the missing films, and the maintainer's yes to replace the old clips. [Long notes](roadmap-details-3.md#maintainers-ask-the-readme-clips-look-choppy-and-blotchy-refilm-them-at-60-to-90-frames-a-second-plan-112-third-pass)
- ★★ `[platform]` **Players whose Steam has the December 2026 update need Decky Loader 4.0.0, and nothing tells them; the released 0.6.0 has not been tried on it** — **OPEN, one try of the released 0.6.0 left; found 2026-12-19 (plan 111 block O).**
  Left: try the released 0.6.0 once on the new Steam and Loader (plan 114's wipe block). Row **P111-O-STEAM-UPDATE** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-2.md#players-whose-steam-has-the-december-2026-update-need-decky-loader-400-and-nothing-tells-them-the-released-060-has-not-been-tried-on-it-moved-by-plan-114)
- ★★ `[reply]` **A question about how a story turns out can still get the answer in plain view** — **PARTIAL, the list of phrases widened 2026-12-24 (plan 114, `59a5ab260`, `6174dac15`).**
  On 25 fresh ways of asking, 1 was caught before and 11 are now. 2 of 38 ordinary questions are covered for nothing, one of them before too. A list of phrases catches about half of what people think of.
  On the Deck two story questions were covered from the first words (`workshop:test-evidence/plan114-B7J-EC-HADES-3.json`, eleventh test build `35e537e3b6f6`).
  **2026-12-26:** asking the AI first (board 25) missed twice: 39 of 50 endings covered (bar 40), 6 of 100 others for nothing (bar 4). Asked whether to take it anyway.
- ★★ `[reply]` **A code box left open before a broken list still shows a cover's words in Strategy** — **OPEN, found 2026-12-26 (plan 118).**
  Read from the code (`unread_menu_block.py:80`).
- ★★ `[reply]` **A cover on a bullet ends at a mark four spaces in, on answers with no protected name** — **OPEN, found 2026-12-26 (plan 118).**
  The screen reads it as the end; names are covered. Found building the cover marks.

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
- ★★★★ `[ask]` **Change bonsAI's own settings by asking** — **OPEN, maintainer's ask 2026-12-24; nothing a player sees is built.**
  Type or say "make the text bigger" and it changes at once, a line says what it is now, and Undo puts it back (picked 26 December, D162, instead of a card that asks first).
  An umbrella entry in three steps: common wordings with no AI (★★★), any wording with the AI's help (★★★★), then advice that ends in an offer (★★★★). Permissions, wiping, downloads and the Kids lock stay out of its reach. Best built after [plan 115](planning/115-the-simpler-app.md), which renames and merges many settings.
  Word rules missed twice on 26 December (0 of 55, then 5 of 60 requests worked, bar 30). [Board 27](demos/mockup-board-27/README.md) asks you how to go on. [Long notes](roadmap-details-3.md#change-bonsais-own-settings-by-asking-filed-2026-12-24)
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
**Plan 118 (26 and 27 December):** rows starting **T1-**, **T2-** or **P118-** are in [testing-plan-118.md](testing-plan-118.md). Test build 1's results are written there; no result of test build 2 is written yet.

- ★ `[chat]` **"What else can I try?" about a game that is not running lost that exchange** — **VERIFY, fixed 2026-12-26 (`3b6cb3a3d`).**
  "Why?" and "go on" too, in English. **Still owed:** row **T1-HOT**'s second half was written wrong (a typed question naming no game goes to the
  running game), so the Deck has not shown this (`workshop:test-evidence/plan118-T1-HOT-try2.json`).
- ★ `[chat]` **A summed-up chat still handed its summary to the AI after you changed game** — **VERIFY, fixed 2026-12-26 (`13fdd13a9`).**
  A summary now knows its games; one saved earlier goes along as before. No Deck row of its own: tests on the PC.
- ★ `[chips]` **The suggestions "How do I make it think" and "enable token streaming" are gone** — **VERIFY, fixed 2026-12-26 (`e6814ce33`, `0491356ad`).**
  The second never showed. No Deck row: tests on the PC.
- ★ `[chips]` **The suggestion "What does my model policy allow?" now says "Open source only"** — **VERIFY, fixed 2026-12-26 (`4dc1daa60`).**
  No Deck row: tests on the PC.
- ★ `[focus]` **LB then RB from the middle of an answer can leave the page near the answer's end** — **VERIFY, fixed 2026-12-24 (`f6fcb9538`); passed on the Deck, the recording is still owed.**
  Row **P117-PLACE** passed 6 of 6, 0 points (`workshop:test-evidence/plan117-B3-PLACE.json`), first test build. Before the fix it went to the end 3 of 3.
  **Still owed:** the recording **P117-RP-RECORD** in [testing-plan-117.md](testing-plan-117.md), on a build with three later corrections.
- ★ `[focus]` **After Cancel on the download bar in a reopened panel, the highlight went to "All games"** — **VERIFY, fixed 2026-12-26 (`f870103ee`).**
  It goes back to where you were. Row **P118-17-BAR**.
- ★ `[focus]` **After "Show thinking" the highlight was not on what you chose** — **VERIFY, fixed 2026-12-26 (`0e2c84d8e`).**
  Was `workshop:test-evidence/plan117-B4-TUNING.json`. **Still owed:** row **T1-THINKING** could not run (`workshop:test-evidence/plan118-T1-THINKING.json`).
- ★ `[QA]` `[ui]` **Every tab once on the Deck's own screen, after the clean-up** — **VERIFY, by eye, for the maintainer; raised 2026-12-20 (plan 112).**
  Plan 112 compared old and new on the outside monitor only. With the cable out, open each tab once and look for cut text, overlaps and a highlight nobody can see. There is no measurement from before on that screen, so this is a look and not a comparison.
- ★ `[KB]` **Remove on the knowledge library showed nothing until the answer was back** — **VERIFY, fixed 2026-11-19 (cancel and slow controls round).**
  "At once" reading **still owed**, by hand: **CANCEL1118-LIB-REMOVE** (it removes the library). [Long notes](roadmap-details-3.md#remove-on-the-library)
- ★ `[focus]` **After a question sent with Enter, the first Down reaches Stop** — **VERIFY, fixed 2026-12-11 (plan 110); passed on the Deck with the rig; the maintainer's Steam-keyboard check is owed.**
  **Still owed:** **P110E-BG3-HAND-01**, the maintainer's check with Steam's own keyboard. [Long notes](roadmap-details-3.md#first-down-reaches-stop-after-enter)
- ★ `[focus]` **A press that never opens its box (parental lock on) can leave a stale "return the ring here" note behind** — **VERIFY, fixed for all buttons 2026-09-29 (plan 77).**
  Still owed: the parental-lock half, which needs a child account with a PIN (row **P77-OLLAMA-NOBOX-NOTE** in [testing.md](testing.md)). [Long notes](roadmap-details-3.md#a-box-that-never-opens)
- ★ `[ollama]` **The model licence rule now counts community copies as "unknown" under "Open source only"** — **VERIFY, built 2026-11-20 (plan 107).**
  Typing a name by hand is **still owed** (row **P107-M1-COMMUNITY-COPY-01** in [the plan 107 test list](testing-plan-107.md)). [Long notes](roadmap-details-3.md#community-copies-count-as-unknown)
- ★ `[reply]` **A button had nowhere to stand under an old answer with no rating row and no details** — **VERIFY, fixed 2026-12-24 (`4a55ac577`).**
  Nothing is offered there yet, so it has no Deck row of its own.
- ★ `[reply]` **A paragraph split across two parts of a long answer shows a line break that is not in the text** — **VERIFY, fixed 2026-12-24 (`9070709bd`, `7e331b9b1`); unclear on the Deck.**
  No new line, two parts of the AI's words, and a third stop that is bonsAI's own line (`workshop:test-evidence/plan117-B3-PB-PARTS.json`). The session ruled it a pass; the evidence says unclear.
  Owes row **P117-PB** in [testing-plan-117.md](testing-plan-117.md); a game running was not tried.
- ★ `[reply]` **"Show reasoning · 1 s" flashed as a thinking answer ended** — **VERIFY, fixed 2026-12-26 (`d6af2b9f9`).**
  Was 10 of 10 (`workshop:test-evidence/plan117-B1-DEEP-WAITS.json`). **2026-12-26:** "1 s" gone, 6 of 6, but the old time stood over a new answer
  (`workshop:test-evidence/plan118-T1-ONE-SECOND.json`), mended in `6d4535d87`. **Still owed:** row **T2-OLD-TIME**.
- ★ `[ui]` **On the Search tab, the game filter chips touch the edge of the panel** — **VERIFY, fixed 2026-12-01 (plan 109); found 2026-11-20 on the Deck.**
  **Still owed:** the look probe still flags the row; row **P109-G2-SEARCH-FADE-01** in [testing-plan-109.md](testing-plan-109.md). On the checks page for your yes or no. [Long notes](roadmap-details-3.md#search-tab-filter-chips-at-the-edge)
- ★ `[ui]` **Under the Kids lock, the new Settings switch "Offer to ask about new screenshots" still looks usable** — **VERIFY, fixed 2026-12-14 (plan 111).**
  Tests only: **only your Kids-lock account can show it**, row **P111-KL-KIDS-SWITCH-01**. [Long notes](roadmap-details-3.md#screenshot-switch-under-the-kids-lock)
- ★ `[ollama]` **On the Ollama tab, Update can come back for about 1.5 seconds after a yes** — **VERIFY, fixed 2026-12-23 (plan 114, `46ad5b7a5`); was found 2026-12-23 (plan 114, lane FN).**
  The guard is lost when the tab is drawn afresh. Deck row **P113-UPDATE-BOX-YES** in [testing-plan-113.md](testing-plan-113.md) decides if it shows.
- ★ `[ui]` **The word "Tier" still showed where a player reads it** — **VERIFY, fixed 2026-12-24.**
  Row **P117-NAMES-LOOK** in [testing-plan-117.md](testing-plan-117.md) is still open for cut words. [Long notes](roadmap-details-3.md#the-word-tier)
- ★ `[ui]` **"Clear session cache?" said "from RAM" and was not exact** — **VERIFY, fixed 2026-12-24 (`bd5a195cc`); not yet tried.**
  It now says in two sentences what goes, and that saved chats stay. Owes row **P117-NAMES-LOOK** in [testing-plan-117.md](testing-plan-117.md).
  **2026-12-25:** nothing cut in the box, whose title reads "Clear this session?" (`workshop:test-evidence/plan117-C5-NAMES-LOOK.json`).
- ★ `[ui]` **The waiting time shown beside a heavy game was far too short** — **VERIFY, fixed 2026-12-26 (`3028104d9`).**
  Each game has its own times (was `workshop:test-evidence/plan117-C6-HEAVY.json`). Row **T1-WAIT-LIGHT** passed (`workshop:test-evidence/plan118-T1-WAIT-LIGHT.json`). **Still owed:** **T1-WAIT-HEAVY**, no room beside God of War.
- ★ `[QA]` **Two tests to add: the open-licence names on screen, and Stop after a second model takes over** — **VERIFY, fixed 2026-12-26 (`d474613bb`, `1f8f62427`); found 2026-12-24 (plan 114, the auditor).**
  Both tests are in. No Deck row: tests on the PC.
- ★ `[QA]` **No test holds that a chat is trimmed to its newest 200 entries** — **VERIFY, fixed 2026-12-26 (`54e9bfe8c`); found 2026-12-25 (plan 117).**
  The test is in. No Deck row: tests on the PC.
- ★ `[ask]` **"Hornet" does not match "Hornet in Greenpath"** — **VERIFY, fixed 2026-12-26 (`ae303f97d`); found 2026-12-24 (plan 117).**
  Before: The name as typed does not find the longer one.
  Row **T2-PLACE**.
- ★ `[ask]` **A second question that is refused or fails to send drops a waiting crash question** — **VERIFY, fixed 2026-12-26 (`e7f19504c`); found 2026-12-24 (plan 117).**
  Before: Nothing says so.
  Row **T2-CRASH-TWO**.
- ★ `[ask]` **Stop before any words hands the question back without its picture** — **VERIFY, fixed 2026-12-26 (`e757e2f3f`); found 2026-12-24 (plan 117).**
  Before: The words come back to the box, the picture does not.
  Row **T2-PICTURE**.
- ★ `[ask]` **A Strategy question about power in a game tells the AI two opposite things** — **VERIFY, fixed 2026-12-26 (`d35581c26`); found 2026-12-26 (plan 118).**
  For "cut power to the laser grid" it was told both that this is not about power and to give power numbers.
  Row **T2-POWER-REAL** looks at the laser grid; the rest is tests only.
- ★ `[ask]` **A strategy choice does not keep the question's picture, and sends one that is in the box now** — **VERIFY, fixed 2026-12-26 (`021000054`); found 2026-12-24 (plan 114).**
  **2026-12-25:** typed words now stay in the box at a choice button or "Explain" (`26bdf25f5`; row **P117-WORDS-STAY** passed).
  A picture beside typed words still goes along with the button's question, stays in the box, and can go out a second time.
  Row **T2-PICTURE**.
- ★ `[ask]` **The same words asked again without a picture can send an older question's picture** — **VERIFY, fixed 2026-12-26 (`bdf093cac`); rare, found 2026-12-24 (the auditor).**
  Before: It takes an ask without a picture that failed and was not saved, after an older one with a picture.
  Row **T2-PICTURE**.
- ★ `[ask]` **Buttons that fill the question box write over typed words** — **VERIFY, fixed 2026-12-26 (`2a422b7c0`, `447dc95c0`); found 2026-12-25 (plan 117).**
  "My own spot", "Too long" and its like, and the suggestions all did it. The typed words come back now.
  Row **T2-KEPT**.
- ★ `[ask]` **Of two crash questions one after the other, only one is kept** — **VERIFY, fixed 2026-12-26 (`3ef1adc03`); found 2026-12-25 (plan 117).**
  Row **T2-CRASH-TWO**.
- ★ `[ask]` **A question turned away because the AI is busy is cleared from the box** — **VERIFY, fixed 2026-12-26 (`5b6b51dfa`); found 2026-12-25 (plan 118).**
  No Deck row: tests on the PC.
- ★ `[focus]` **After one round of every tab nothing held the highlight on Main** — **VERIFY, fixed 2026-12-26 (`fb626cdd3`); found 2026-12-24 (plan 117).**
  Before: One press Down brought it back. The second round was fine (`workshop:test-evidence/plan117-B3-OPEN.json`), first test build.
  **2026-12-26:** seen again, 4 of 4 when opened on Main (`workshop:test-evidence/plan118-B0-PLACES.json`).
  Row **T2-ROUND**.
- ★ `[focus]` **An answer that finishes while you are on another tab loses your place** — **VERIFY, fixed 2026-12-26 (`11c3e60a7`); found 2026-12-24 (plan 117).**
  Found by the helper who keeps the reading place.
  Row **T2-COME-BACK**.
- ★ `[focus]` **Left from the question while an answer is on its way leaves bonsAI for Steam's side bar** — **VERIFY, fixed 2026-12-26 (`5ba6ae119`); found 2026-12-24 (plan 117).**
  Seen on the Deck (`workshop:test-evidence/plan117-B3-FO-RETRY.json`), first test build.
  Row **T2-STOP-DOWN**.
- ★ `[focus]` **The mode menu and the paperclip's menu could lose the highlight if they are placed late** — **VERIFY, fixed 2026-12-26 (`d78d59efb`); noted 2026-12-23 (plan 114, lane MN), by reading only.**
  The mode menu was cured earlier (`1463b696c`), the paperclip's menu now.
  Row **T2-PAPERCLIP**.
- ★ `[focus]` **With the panel's focus lost, a short hint and "tap to hide" may be skipped** — **VERIFY, fixed 2026-12-26 (`575d83025`, `7de2eb897`); found 2026-12-23 (plan 114).**
  Underlined words were stops again before (`workshop:test-evidence/plan114-B7-LW-WORD-2.json`, build `a24f75596f0b`). Up from Helpful on a last part with no words owes **P117-BUGS-1**.
  Rows **T2-WORDS**, **T2-ONE-COVER**.
- ★ `[focus]` **Left on a question row of the Session panel moves the highlight out to Steam's left column** — **VERIFY, fixed 2026-12-26 (`dec5d4cbc`); found 2026-12-24 (plan 114).**
  Right on the same rows is still not held: a new entry under Bugs.
  Row **T2-SESSION**.
- ★ `[focus]` **The hand-over to a whole answer can silently do nothing after some redraws** — **VERIFY, fixed 2026-12-26 (`3d30c487c`); found 2026-12-24 (plan 114).**
  Seen in tests only.
  No Deck row: tests on the PC.
- ★ `[focus]` **With the panel's focus lost, a slider's knob shows no highlight** — **VERIFY, fixed 2026-12-26 (`580180cc8`); found by reading (plan 116 facts, lane LF).**
  Row **T2-SLIDERS**.
- ★ `[focus]` **With the panel's focus lost, "Show reasoning" can land behind the question box** — **VERIFY, fixed 2026-12-26 (`90bd9cb48`); found by reading (plan 116 facts, lane LF).**
  Row **T2-REASONING**.
- ★ `[focus]` **With the panel's focus lost, the reason under "Sum up" stays hidden** — **VERIFY, fixed 2026-12-26 (`ff5004459`); found by reading (plan 116 facts, lane LF).**
  Row **T2-SESSION**.
- ★ `[focus]` **A second fast press after the round arrow or "Tell me more" may open the keyboard** — **VERIFY, fixed 2026-12-26 (`6028c3ccf`, `d189dd0a3`, `98e783302`); found 2026-12-25 (plan 117).**
  Before: Also at "Still stuck", and a second fast press after a Stop (`workshop:test-evidence/plan117-C4-MORE.json`, `workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
  Rows **T2-DOUBLE**, **T2-STILL-STUCK**.
- ★ `[focus]` **Coming back to the Main tab draws the answer's start, then its end, then the right place** — **VERIFY, fixed 2026-12-26 (`19f1ac7fe`); found 2026-12-25 (plan 117).**
  Rows **T2-COME-BACK**, **T2-FINGER**.
- ★ `[focus]` **Up from the question box enters "Which step goes wrong?" at its first step** — **VERIFY, fixed 2026-12-26 (`00d0b3691`); found 2026-12-25 (plan 117).**
  Before: Not at the nearest one (`workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
  Row **T2-STILL-STUCK**.
- ★ `[focus]` **After B in "Which step goes wrong?" the highlight is on "I beat", not on "Still stuck"** — **VERIFY, fixed 2026-12-26 (`7275ca095`); found 2026-12-25 (plan 117).**
  Before: It should return where it came from (`workshop:test-evidence/plan117-C5-WORK-STUCK.json`).
  Row **T2-STILL-STUCK**.
- ★ `[focus]` **With the panel's focus lost, Down after Ask goes to the paperclip** — **VERIFY, fixed 2026-12-26 (`4fc7327b7`); found 2026-12-25 (plan 117).**
  Before: Not to Stop. An ordinary question does the same (`workshop:test-evidence/plan117-C4-MORE-FOCUS-LOST-COMPARE.json`).
  **2026-12-26:** on 0.7.0 it went to the greyed Ask button, 3 of 3, never to the paperclip (`workshop:test-evidence/plan118-B0-LOST-MENUS.json`).
  Row **T2-STOP-DOWN**.
- ★ `[focus]` **The Accent menu moves the page to its top and starts on Light** — **VERIFY, fixed 2026-12-26 (`fd40340ac`, `492e01ce1`); found 2026-12-25 (plan 117).**
  Was `workshop:test-evidence/plan117-N-PICKER-ACCENT.json`.
  Row **T2-ACCENT**.
- ★ `[focus]` **With the panel's focus lost and a character on, Up from the paperclip is likely dead** — **VERIFY, fixed 2026-12-26 (`c99be9944`); found 2026-12-25 (plan 118).**
  Row **T2-PAPERCLIP**.
- ★ `[focus]` **With the panel's focus lost, Up or B out of opened reasoning is likely dead** — **VERIFY, fixed 2026-12-26 (`195c1d18f`); found 2026-12-25 (plan 118).**
  Row **T2-REASONING**.
- ★ `[ollama]` **"The AI is not set up on this Deck yet" can show although it is set up** — **VERIFY, fixed 2026-12-26 (`24966dde8`); found 2026-12-26 (plan 118).**
  Seen a few times with a busy PC behind it; a second try worked.
  No Deck row: tests on the PC.
- ★ `[ollama]` **The connection line stays green while Ollama is stopped and being started** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-23 (plan 114).**
  Amber "Starting the AI" now. No driver row: it shows only during a real start or repair.
- ★ `[ollama]` **An Ollama that is there but broken reads "no answer" for good** — **VERIFY, fixed 2026-12-26 (`6e080fa31`, `5cc171498`); found 2026-12-24 (plan 114, lane NB).**
  Before: The words do not tell a silent AI from a broken one.
  Row **T2-BROKEN**.
- ★ `[ollama]` **While the Deck's AI is silent the Ollama tab's button reads "Install Ollama"** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-24.**
  It reads "Repair the AI" now (was `workshop:test-evidence/plan114-B7F-NB-SILENT.json`).
  Row **T2-SILENT**.
- ★ `[ollama]` **In the AI models box, a community copy in the PC's list has no "Community copy" tag** — **VERIFY, fixed 2026-12-26 (`6e080fa31`); found 2026-12-24.**
  Was `workshop:test-evidence/plan114-B7I-STOP-FACE.json`.
  Row **T2-PC-COPY**.
- ★ `[ollama]` **A message names "Starter setup", which no longer exists** — **VERIFY, fixed 2026-12-26 (`5cc171498`, `af54671b4`); found 2026-12-25 (plan 118).**
  No Deck row: tests on the PC.
- ★ `[ollama]` **An AI on the Deck that answers only partly is told to "Check PC IP"** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-25 (plan 118).**
  No Deck row: tests on the PC.
- ★ `[reply]` **"copy the ..." counts as a backup step whatever is copied** — **VERIFY, fixed 2026-12-26 (`484a8d18a`, `68a8385fe`); found 2026-12-24 (plan 117).**
  Before: So a wipe answer can lose its backup warning.
  No Deck row: tests on the PC.
- ★ `[reply]` **A boss's name is covered on the choice buttons but not in a list's title or steps** — **VERIFY, fixed 2026-12-26 (`c5f703cc9`); found 2026-12-24 (plan 117).**
  Before: A gap in the spoiler covers.
  Row **T2-PLACE**.
- ★ `[reply]` **A very long paragraph that starts with ** is never cut into parts** — **VERIFY, fixed 2026-12-26 (`6bf26f6a8`); found 2026-12-24 (plan 117).**
  Before: It stays one D-pad stop, however long.
  Row **T2-PARAGRAPH**.
- ★ `[reply]` **A new spoiler cover can come up open because the one before it was** — **VERIFY, fixed 2026-12-26 (`3aca5832e`, `bbe9b7f0c`, `48743e6c2`); found 2026-12-26 (plan 118).**
  The open state of one cover was taken over by the next.
  Row **T2-LIVE**.
- ★ `[reply]` **A choice list with one closing bracket missing is thrown away** — **VERIFY, fixed 2026-12-26 (`787380237`); found 2026-12-26 (plan 118).**
  2 of 54 answers on this PC. The choices did not come.
  Row **T2-LISTS**.
- ★ `[reply]` **Three rare leftovers of broken status marks** — **VERIFY, fixed 2026-12-26 (`9cbc3d834`); found 2026-12-23 (plan 114, second opinion on lane SM).**
  The last one: a cover and the words before it left the live screen. [Long notes](roadmap-details.md#three-rare-leftovers-of-broken-status-marks-moved-by-plan-117)
  Row **T2-LIVE**.
- ★ `[reply]` **When nothing of an answer had arrived, the chat says "Ollama request failed for model ... Check the Deck plugin log."** — **VERIFY, fixed 2026-12-26 (`24966dde8`); found 2026-12-24.**
  Plain words now, the real error below, and "Ask again".
  Row **T2-NO-ANSWER**.
- ★ `[reply]` **An answer that is only an unfinished choice menu shows "No response text."** — **VERIFY, fixed 2026-12-26 (`bbc2bc2fd`); found 2026-12-24 (the auditor, number 7).**
  Was seen with the stand-in AI (`workshop:test-evidence/plan114-B7I-N7.json`).
  Row **T2-LISTS**.
- ★ `[reply]` **"Where is the key?" was answered about the plugin's own screen** — **VERIFY, fixed 2026-12-26 (`21e398ec2`); found 2026-12-25 (plan 117).**
  Row **T2-WATTS**.
- ★ `[reply]` **An achievement answer says "from the model's own knowledge" though the fact came from Steam** — **VERIFY, fixed 2026-12-26 (`44c3220bc`); found 2026-12-25 (plan 117).**
  Was `workshop:test-evidence/plan117-B4-ACH-ASK.json`, third test build.
  Row **T2-ACHIEVEMENT**. The answer test with the AI is still owed.
- ★ `[reply]` **An answer can begin with a stray line, "Checking Hollow Knight about ..."** — **VERIFY, fixed 2026-12-26 (`994896269`); found 2026-12-25 (plan 117).**
  Old, 0.6.0 too.
  Row **T2-CRASH-SIX**.
- ★ `[reply]` **An answer can end with a code box of empty power values** — **VERIFY, fixed 2026-12-26 (`7c84b069f`); found 2026-12-25 (plan 117).**
  Before: {"tdp_watts": null, "gpu_clock_mhz": null} under an SD card question, 1 of 5 (`workshop:test-evidence/plan117-C4-AUTO-LONG.json`). Old kind.
  **2026-12-26:** seen again under an answer about a picture (`workshop:test-evidence/plan118-B0-PICTURE.json`).
  Row **T2-POWER**.
- ★ `[reply]` **The raw power line can be read while an answer is written** — **VERIFY, fixed 2026-12-26 (`3569db6e8`, `72692b7de`, `68d92a13f`); found 2026-12-25 (plan 117).**
  Before: {"tdp_watts": 15, "gpu_clock_mhz": 1400} stands there until the end, 11 and 19 seconds, 2 of 2 (`workshop:test-evidence/plan117-C6-JUMP-END.json`). Old.
  Row **T2-POWER**.
- ★ `[reply]` **A broken choice list in a plain question swallows the rest of the answer** — **VERIFY, fixed 2026-12-26 (`bf283f6ea`, `8553681ca`); found 2026-12-25 (plan 117).**
  Before: The shut cover and the last sentence are missing (`workshop:test-evidence/plan117-C4-LIST-SCRAP.json`).
  Row **T2-LISTS**.
- ★ `[reply]` **An answer can show raw "$\rightarrow$"** — **VERIFY, fixed 2026-12-26 (`251d61134`); found 2026-12-25 (plan 117).**
  No Deck row: tests on the PC.
- ★ `[reply]` **Advice about a game's Proton folder does not name the folder** — **VERIFY, fixed 2026-12-26 (`05d79670e`, `d9b8684e6`, `c2485d503`, `9bb8447e8`); found 2026-12-25 (plan 117).**
  A card now asks which game first (board 25), then the line names that exact folder.
  Rows **T2-FOLDER**, **T2-FOLDER-THIS**, **T2-FOLDER-NONE**, **T2-FOLDER-ADDED**.
- ★ `[ui]` **With the AI on a PC, the hint "Close your game" likely does not help** — **VERIFY, fixed 2026-12-26 (`a002ce9bc`); found 2026-12-23 (plan 114, lane WD).**
  Before: The AI is not using the Deck's memory then.
  No Deck row: tests on the PC.
- ★ `[ui]` **With no game running, a screenshot is filed in the last played game's folder** — **VERIFY, fixed 2026-12-26 (`a61895032`); found 2026-12-23 (plan 114, lane WC).**
  Before: One picture from a capture try is left in the Deck's library (20261223-080419.jpg).
  Row **T2-HOME-PICTURE**.
- ★ `[ui]` **The chats menu's highlight is weak on a greyed row** — **VERIFY, fixed 2026-12-26 (`ec51e5a3a`); noted 2026-12-23 (plan 114, lane WC).**
  Before: The greyed bin beside the chat's name does the same (by reading, 24 December).
  Row **T2-GREY**.
- ★ `[ui]` **A setup pop-up closed while its connection test was out can still save its address** — **VERIFY, fixed 2026-12-26 (`b235b7aa0`); found 2026-12-24 (plan 114).**
  Before: The answer that comes late saves it.
  No Deck row: tests on the PC.
- ★ `[ui]` **Show details prints code words** — **VERIFY, fixed 2026-12-26 (`7916cf30c`, `1c54fd101`); found 2026-12-24 (planning 116).**
  Before: "wiki_no_patch" and "Embed: 12 ms" read as they stand.
  **2026-12-25:** with the game notes off it says "KB: off", not "Knowledge base (skipped)" (the screen said "Game notes" then) (`workshop:test-evidence/plan117-C5-NOTES-WORDS.json`). Row **P117-NOTES-WORDS** failed on this.
  Row **T2-DETAILS**.
- ★ `[ui]` **With the AI on a PC and nothing answering, the AI models box shows a raw timeout text** — **VERIFY, fixed 2026-12-26 (`6e080fa31`, `88be34a98`); FAILED on the Deck 2026-12-24.**
  Was "Could not list models. RPC timeout after 13000ms: ..." (`workshop:test-evidence/plan114-B7F-NB-PC.json`).
  Row **T2-PC-DEAD**.
- ★ `[ui]` **The pop-up of a question mark in the AI models box is cut short with "..."** — **VERIFY, fixed 2026-12-26 (`6e080fa31`); found 2026-12-24.**
  Before: "... so bonsAI cannot tell if this model is installed." Shorter words were needed.
  Rows **T2-PC-DEAD**, **T2-BROKEN**.
- ★ `[ui]` **At Text size Large the AI models box cuts a long model name** — **VERIFY, fixed 2026-12-26 (`8855843f5`); small, found 2026-12-24 (plan 114).**
  Before: It reads "gemma4:e2b-it-...". **2026-12-25:** "nomic-embed-text:latest" is cut too (`workshop:test-evidence/plan117-N-AI-MODELS-BOX.json`).
  Rows **T2-PC-COPY**, **T2-LARGE**.
- ★ `[ui]` **A question's bubble has never shown that it carried a picture** — **VERIFY, fixed 2026-12-26 (`78362b988`); found 2026-12-24.**
  A small picture sign on its corner. A follow-up line from the box shows it late: a new entry under Bugs.
  Row **T2-SIGN**.
- ★ `[ui]` **Used-up choices and a greyed "Suggest as a tip" do not look greyed** — **VERIFY, fixed 2026-12-26 (`5a7563022`); seen 2026-12-23 (plan 114).**
  Row **T2-GREY**.
- ★ `[ui]` **The memory warning can contradict itself by rounding** — **VERIFY, fixed 2026-12-26 (`da2ba06ba`); found 2026-12-24 (plan 114).**
  Before: It can read "Too big by 0.1 GB: needs 4.0, room for 4.0." (`workshop:test-evidence/plan114-B7J-AA-PICTURE-HEAVY.json`, eleventh test build `35e537e3b6f6`).
  No Deck row: tests on the PC.
- ★ `[ui]` **"Dismiss" in the microphone hint is still a white button** — **VERIFY, fixed 2026-12-26 (`eea40f617`); found 2026-12-26 (plan 118).**
  Row **T2-GRAY**.
- ★ `[ui]` **Two more lines are cut short outside the AI tab** — **VERIFY, fixed 2026-12-26 (`f97a4ec86`, `e33e78e56`); found 2026-12-25 (plan 117).**
  Before: "Well done." is half hidden behind the suggestions (`workshop:test-evidence/plan117-C5-WORK-BEAT.json`); the crash card's first step ends in dots (`workshop:test-evidence/plan117-N-CARD-SMALL.json`).
  Rows **T2-WELL-DONE**, **T2-STEP-LARGE**.
- ★ `[ui]` **The button "Clear cache..." opens a box titled "Clear this session?"** — **VERIFY, fixed 2026-12-26 (`b913e773a`); found 2026-12-25 (plan 117).**
  The button is "Clear session..." now.
  Row **T2-LARGE**.
- ★ `[ui]` **The scramble effect's random letters can spell real words** — **VERIFY, fixed 2026-12-26 (`863bfabaf`); found 2026-12-26 (plan 117).**
  "sex" was seen in one frame of a clip. The random letters have no vowels now.
  No Deck row: tests on the PC.
- ★ `[ui]` **"Show details" still says Speed, Strategy or Expert** — **VERIFY, fixed 2026-12-26 (`dc59e165a`, `7916cf30c`); found 2026-12-26 (plan 117).**
  The button reads "Auto · boss", "Auto · crash or log" or "Auto · quick question" (board 25).
  Row **T2-DETAILS**.
- ★ `[ui]` **A license heading still says "Game notes and the knowledge library"** — **VERIFY, fixed 2026-12-26 (`97be02750`); found 2026-12-25 (plan 117).**
  No Deck row: tests on the PC.
- ★ `[ui]` **The connection line cuts its reason off with dots** — **VERIFY, fixed 2026-12-26 (`5cc171498`); found 2026-12-25 (plan 118).**
  Rows **T2-SILENT**, **T2-BROKEN**.
- ★ `[ui]` **In the Knowledge base section, the highlight on Update touches the lines above and below** — **VERIFY, fixed 2026-12-26 (`5f6c47984`); found 2026-12-26 (plan 117).**
  Was `workshop:test-evidence/plan117-PIC-KB-SECTION.json`.
  Row **T2-UPDATE-FRAME**.
- ★ `[voice]` **With a voice recording still running, "Tell me more" or the round arrow highlights late** — **VERIFY, fixed 2026-12-26 (`dcb41d196`); found 2026-12-25 (plan 117).**
  Row **T2-MIC**.
- ★ `[voice]` **A choice button and the round arrow do not stop a running recording** — **VERIFY, fixed 2026-12-26 (`dcb41d196`); found 2026-12-25 (plan 118).**
  Row **T2-MIC**.
- ★ `[ask]` **The question box could lose your words, or send them twice** — **VERIFY, fixed 2026-12-26; found by the builders (plan 118).**
  Panel closed right after Ask (`032211073`), Stop before it was sent (`8da6e9002`), two quick presses (`ddced1c98`), a waiting question put back
  (`31a5ed626`), a suggestion tapped while you dictate (`9977c8d50`). Rows **T2-ASK-CLOSE**, **T2-STOP-NEW**, **T2-DOUBLE**, **T2-MIC**.
- ★ `[ui]` **Other failures showed an internal text alone, or nothing** — **VERIFY, fixed 2026-12-26 (`af54671b4`, `ab2501847`, `2258692ff`, `339d42b2d`, `bcdcc7959`).**
  Plain words now, the real error below: knowledge base, setup, voice, screenshots, tips, ratings, reset and more. Rows **T2-NOTE**, **T2-LARGE**;
  the ones that need Wi-Fi off are by hand.
- ★ `[ui]` **Seen on test build 1: the Developer tab's closed lines ended in dots, a white button, "Rename chat slot"** — **VERIFY, fixed 2026-12-26.**
  `9a1fdec8d`, `26a850105`, `86752924d`, `87dcf6bfd` (seen in `workshop:test-evidence/plan118-T1-LOOKS.json`, `-KIDS.json`, `-RENAME.json`).
  Rows **T2-DEVELOPER**, **T2-GRAY**.
- ★★ `[ask]` `[perms]` **Most crash questions do not get the game's log, even with "Read game & screenshot context" on** — **VERIFY, fixed 2026-12-24 (`21c981349` "bonsAI reads the game's log for an everyday crash question", `4e38d9613`); on the first test build; was found 2026-12-22.**
  A new crash check, its own list of questions first. Questions that are not about a crash no longer have a log read. Owes row **P117-LOGS-ASKED** in [testing-plan-117.md](testing-plan-117.md).
- ★★ `[focus]` **Down can get stuck inside a very long answer and frees only after Quick Access is closed and reopened** — **VERIFY, fixed 2026-12-15 (plan 111; tests only).**
  **Still owed:** the focus-lost half, on the [yes-or-no list](testing-plan-111.md#checks-that-cannot-be-made-your-yes-or-no). Row **P111-XD-LONG-ANSWER-TRAP**. [Long notes](roadmap-details-3.md#down-stuck-in-a-very-long-answer)
- ★★ `[ollama]` `[ui]` **In Browse models, "Type a model name by hand": the D-pad cannot reach the text field** — **VERIFY, fixed 2026-11-19 (plan 107).**
  The D-pad walk passed; typing and pulling a name have not run, so row **P107-P1-TYPED-NAME-01** stays open. [Long notes](roadmap-details-3.md#typing-a-model-name-by-hand)
- ★★ `[ollama]` `[ui]` **A Strategy answer can show "No response text." although the log says the model wrote text** — **VERIFY (the Deck cannot show it on purpose), fixed 2026-12-15 (plan 111 lane NR, `d2380fe9d`, `1218640d6`, `c18abe224`, `8645fe555`, `78b48f4ae`, `e31b6dd32`); was OPEN, seen twice 2026-12-10 (plan 110 Deck test, `qwen2.5:1.5b`).**
  [Long notes](roadmap-details-2.md#a-strategy-answer-can-show-no-response-text-although-the-log-says-the-model-wrote-text-moved-by-plan-114)
- ★★ `[ollama]` `[ui]` **On the Deck's own screen, the AI models box shows one model row at a time under its filters** — **VERIFY, fixed 2026-12-15 (plan 111).**
  **Still owed (own screen):** Tiny with the AI on the Deck and most of the Large walk. Row **P111-MR-MODELS-IN-VIEW-01** in [testing-plan-111.md](testing-plan-111.md). [Long notes](roadmap-details-3.md#one-model-row-on-the-decks-own-screen)
- ★★ `[chips]` **While a game runs, suggested questions name late bosses and areas** — **VERIFY, fixed 2026-12-23 (plan 114).**
  Owes row **P114-PN** in [testing-plan-114.md](testing-plan-114.md); the on-screen look closes after a library is published. [Long notes](roadmap-details-3.md#suggested-questions-name-late-bosses)
- ★★ `[ask]` **Asking about a place counts as naming its boss** — **VERIFY, fixed 2026-12-26 (`ae303f97d`, `6120e8fc5`); found 2026-12-25 (plan 118).**
  Before: "Where do I go in Greenpath?" lets Hornet's name be read. Tried on this PC, not on the Deck.
  Rows **T2-PLACE**, **T2-HORNET**.
- ★★ `[reply]` **A closing mark stuck to a word can leave hidden words readable** — **VERIFY, fixed 2026-12-26 (`8234cf900`, `8918f7eec`); found 2026-12-25 (plan 117).**
  Words, a mark, more hidden words, then a mark alone. None in the real answers saved on this PC.
  Rows **T2-COVERS**, **T2-MARKS**, **T2-LOOSE**.
- ★★ `[reply]` **A cover on a bullet, then a lone mark four spaces in, can leave words readable** — **VERIFY, fixed 2026-12-26 (`6b61a2e6c`); found 2026-12-25 (plan 117).**
  Row **T2-MARKS**.
- ★★ `[reply]` **A sentence right beside a second mark inside a cover is missing when you open it** — **VERIFY, fixed 2026-12-26 (`c9edce97b`); found 2026-12-25 (plan 117).**
  Row **T2-MARKS**.
- ★★ `[reply]` **Words already readable vanish behind "Code block incoming..." as an answer ends** — **VERIFY, fixed 2026-12-26 (`9cbc3d834`, `c0a7ee694`); found 2026-12-25 (plan 117).**
  Before: For up to 2.2 s, and the page jumps (277 to 41 to 457); a short finished answer was replaced for 0.53 s (`workshop:test-evidence/plan117-C6-JUMP-END.json`, `workshop:test-evidence/plan117-C6-END-OF-ANSWER-GAME.json`). Old.
  Rows **T2-LIVE**, **T2-JUMP**.
- ★★ `[reply]` **A misspelled closing mark with no opening mark stays readable** — **VERIFY, fixed 2026-12-26 (`6dc67d1f8`, `919e7cb6e`); found 2026-12-24 (plan 117).**
  Row **T2-STATUS**.
- ★★ `[reply]` **The Deck's power range and its rule for the AI leak into game answers** — **VERIFY, fixed 2026-12-26 (`0de89555d`, `cf9782fd2`, `a1bb615ca`, `5b744c506`, `bd8202f4c`); found 2026-12-24 (plan 117), today's version too.**
  An answer about a game could carry "TDP 3-15 watts". Those sentences are cut unless the question is about power.
  Row **T2-WATTS**.
- ★★ `[reply]` **A line that is only a page tag, right above a cover, can leave the cover open** — **VERIFY, fixed 2026-12-26 (`ae9884384`); found 2026-12-26 (plan 118).**
  Was in 0.7.0: 153 of 200 made-up answers.
  Row **T2-MARKS**.
- ★★ `[reply]` **A spoiler mark spelled with an underscore draws no cover** — **VERIFY, fixed 2026-12-26 (`0651a5d08`, `ce5e3df7f`); found 2026-12-26 (plan 118).**
  Row **T2-MARKS**.
- ★★ `[reply]` **Hidden words could still be read in a few more shapes** — **VERIFY, fixed 2026-12-26; found by the builders (plan 118).**
  In the AI's thinking (`6666b895c`, `99f34960d`), wavy marks (`c993383a9`, `349d90ce6`), a name in an ending question (`6c480b6de`), loose marks
  (`0c1e33cf1`), memory (`6b077e325`), held-back names (`6997337aa`). Rows **T2-THINK**, **T2-ENDING**, **T2-NO-NOTES**.
- ★★★ `[ask]` `[ollama]` **A question asked while a heavy game runs can use all the Deck's memory and freeze it** — **VERIFY, a warning now stands in front of a load into too little memory (plan 104); this is not proof the freeze is fixed.**
  Passed 2026-12-24 with God of War at its main menu (`workshop:test-evidence/plan114-BG-P107-ASK-ANYWAY-HEAVY-01-try2.json`). Not shown for real play. [Long notes](roadmap-details-3.md#a-heavy-game-and-a-freeze)
- ★★★ `[tabs]` **A faded ghost of the tab bar is left drawn over the chip row after touching the screen** — **VERIFY as a guard only, built 2026-10-22 (plan 97).**
  **Still owed: the maintainer's touch check** (row **TAB-BAR-GHOST-01** in [testing-manual.md](testing-manual.md)). The cause is not known. [Long notes](roadmap-details-3.md#ghost-of-the-tab-bar)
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
  Both gray, and a press says why. **T1-KIDS** passed with a stand-in lock (`workshop:test-evidence/plan118-T1-KIDS.json`).
  **Still owed:** Steam's own side, which needs a child account.
- ★★ `[ask]` **Say what the wait is for** — **VERIFY, built 2026-12-24 (plan 117); on the first test build.**
  **P117-WAIT-STAGES**, **-TIME**, **-LATE** and **-MOTION** passed on the Deck (`workshop:test-evidence/plan117-B3-WAIT-STAGES.json` and its neighbours); **-FRAMES** is still owed. [Long notes](roadmap-details-3.md#say-what-the-wait-is-for)
- ★★ `[reply]` **The streamed answer's own redraws were costing most of the panel's frame rate** — **VERIFY, fixed 2026-09-25.**
  Owed: the maintainer's eye on the look, and a run in a real fight. Rows **SCR-09**, **SCR-10** in [testing.md](testing.md). [Long notes](roadmap-details-2.md#the-streamed-answers-redraws)
- ★★ `[ui]` **A notice after a Steam screenshot: "Ask about this screenshot"** — **VERIFY, built 2026-12-12 (plan 110d); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** your hands, **P110D-HAND-01**, **P110D-HAND-KIDS** and **P110D-HAND-TOUCH**. Your call: two stars or three? [Long notes](roadmap-details-2.md#notice-after-a-screenshot)
- ★★★ `[ask]` **A spoiler-chance rating for the chat's own summary** — **VERIFY, built 2026-12-01 ([Plan 108c](planning/108c-spoiler-chance-for-the-chat-summary.md)).**
  **Still owed:** your two hand checks P108C-EYES-01 and P108C-LOOK-01. [Long notes](roadmap-details-2.md#spoiler-chance-on-a-summary)
- ★★★ `[ui]` **SteamOS Share path: the screenshot you just took is offered by the question box** — **VERIFY, built 2026-11-29 (plan 108f); passed on the Deck in part.**
  **Still owed:** your hand checks P108F-HAND-01 and P108F-KIDS-01. [Long notes](roadmap-details-2.md#the-screenshot-offered-by-the-question-box)
- ★★★ `[ask]` **One control for answers: Auto or Quick** — **VERIFY, built 2026-12-24 (plan 117); "Deep" is gone ([D155](audit/maintainer-decisions-locked.md)).**
  **2026-12-25:** most rows passed; **-MORE** failed only with the panel's focus lost. Owed: **-ANSWER-AUTO**, **-ANSWER-QUICK**, rows in [testing-plan-117.md](testing-plan-117.md). [Long notes](roadmap-details-2.md#auto-or-quick)
- ★★★ `[focus]` `[tabs]` **Developer option: sections open and close by themselves as the D-pad walks through them** — **VERIFY, built 2026-11-17 (plans 105 and 106); the landings passed on the Deck; the tab-end case was made 2026-12-15 and its pass or fail is your call.**
  On the checks page for your yes or no (2026-12-16). Row **P111-N8-SECTION-ABOVE-RING**. [Long notes](roadmap-details-2.md#sections-open-by-themselves)
- ★★★ `[focus]` **Smoother D-pad scrolling: the page slides to its new place instead of jumping** — **VERIFY, built 2026-11-27 ([Plan 108a](planning/108a-smoother-dpad-scrolling.md)); every Deck row passed the same day.**
  **Still owed: the Reduce Motion hand check, P108A-REDUCED-01** ([testing-manual.md](testing-manual.md)). [Long notes](roadmap-details-2.md#smoother-d-pad-scrolling)
- ★★★ `[ollama]` **Dynamic keep-alive / smart unload** — **VERIFY, built 2026-11-23 ([Plan 108b](planning/108b-keep-alive-and-smart-unload.md), round 1).**
  **Still owed:** P108B-HAND-01, the maintainer's evening feel. [Long notes](roadmap-details-2.md#dynamic-keep-alive--smart-unload-moved-by-plan-114)
- ★★★ `[ollama]` **First-time setup: bring back the starter set and make it simpler** — **VERIFY, built 2026-11-17 (plan 105).**
  The whole setup passed on the Deck 2026-11-20 (row **P105-FIRST-RUN-STEPS-01**). **Still owed:** the second language, and the offer when the knowledge base is used. [Long notes](roadmap-details-2.md#first-time-setup)
- ★★★ `[ollama]` `[ui]` **The memory bar shows what is using the memory** — **VERIFY, built 2026-12-11 (plan 110c); passed on the Deck 2026-12-12 except what is listed.**
  **Still owed:** P110C-HAND-01 (your hands: a finger tap, an evening of play). [Long notes](roadmap-details.md#the-memory-bar)
- ★★★ `[reply]` **Long answers show their start and "Show the rest"** — **VERIFY, built 2026-12-24 (plan 117); on the second test build.**
  **P117-FOLD-REST**, **-COPY** and **-COVER** passed; **-READING** is unclear in one case (`workshop:test-evidence/plan117-C5-FOLD-READING.json`). [Long notes](roadmap-details-2.md#long-answers-fold)
- ★★★ `[ui]` **Achievement helper** — **VERIFY, built 2026-12-24 (plan 117); the list and asking passed on the Deck.**
  **Still owed:** a Steam game with no list (could not be run). [Long notes](roadmap-details.md#achievement-helper)
- ★★★ `[perms]` **Kids master lock** — **VERIFY.** Shipped 2026-08-09.
  Still owed, needs a child account: **KIDS-LOCK-01**, **KIDS-FOCUS-01**, **KIDS-LOCK-02** and the live Steam check. [Long notes](roadmap-details.md#kids-master-lock)
- ★★★★ `[ask]` `[ollama]` **Auto mode: bonsAI picks the mode and the model for you** — **VERIFY, version one built 2026-12-11 (plan 110b); the small-model half was dropped 2026-12-10 ([D147](audit/maintainer-decisions-locked.md), section 2b).**
  **Still owed:** your hand checks P110B-HAND-01 and P110B-TOUCH-01 (the Auto line). [Long notes](roadmap-details.md#auto-mode)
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

**Older lines moved out** to the trim file: [24 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-24-plan-117), [25 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-26-plan-118), [26 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-26-plan-118-second-sweep), [27 December](archive/roadmap-trimmed-2026-10-roadmap.md#done-lines-moved-out-2026-12-27-plan-118-third-sweep). Every closed line before those is in [the archive](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-12-23-plan-114-bookkeeping-size-trim), with links to the earlier moves. The next close is added above this line, newest first.

## Done for v0.6.0

Shipped as v0.6.0 on 2026-10-24; this section is now the record of that release. Everything closed since v0.5.0 (2026-07-15), one line each. Full record: [archive/roadmap-done-v0.5.0.md](archive/roadmap-done-v0.5.0.md).

How its Closed blocks were moved to that archive, sweep by sweep, is recorded [there](archive/roadmap-done-v0.5.0.md#moved-from-roadmapmd-2026-11-19-plan-108-bookkeeping-second-part).
