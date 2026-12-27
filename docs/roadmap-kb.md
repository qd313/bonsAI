# bonsAI Roadmap: knowledge base and RAG

What this file holds: everything about the game notes and the search that feeds them, with its bugs, its owed Deck
checks and its plans together, so you can open one file and pick up where you left off. The rest of the roadmap is in
[roadmap.md](roadmap.md). The long notes for these entries are in [roadmap-kb-details.md](roadmap-kb-details.md). The
zoomed-out picture, what each next step buys a person and rough costs: [the status report](planning/37-rag-status-report.md).
Same house rules as the roadmap (five lines an entry, stars ascending in each list, the status words, a fix moves to
**Deck check owed** and then to Done in the same commit): [house rules](roadmap.md#house-rules-for-this-file).

## Knowledge base and RAG

Architecture: [knowledge-base.md](knowledge-base.md). The agreed answer-quality work: [plan 30](planning/30-kb-answer-quality-plan.md).

**Since 2026-12-26 people can download library 2026.12.25** (published with 0.7.0; numbers in [knowledge-base.md](knowledge-base.md)). **Where things stood (2026-11-16, counted that day from the files).** The library people could download was **2026.11.10**; the library 2026.11.16 was a test build. The source holds **932 notes** (the seed's 414 plus 518 in 35 notes files), **185 tips** and **351 glossary terms**; **37 of the 38 games** have labelled short-line notes (only Hades has none: Phase 5 is closed with it left out). The back-end crash fix of 11 November passed on the Deck 2026-11-15 (row P104-KB-THREADS-01). The full paragraphs, word for word: [Detail](roadmap-kb-details.md#plan-104-sweep-k2-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
**The Deck at the end of plan 104 (2026-11-16, after block DR, the put-back):** plugin build `e11d8d05ee2a`, the published library 2026.10.25, Ollama 0.40.16 (a downgrade is your call), the Deck otherwise put back as it was. Full paragraph, word for word: [Detail](roadmap-kb-details.md#plan-107-sweep-k2-notes-moved-from-the-knowledge-base-roadmap-2026-11-20)
**Since then (checked 2026-11-20):** the Deck's library moved to 2026.11.10 on 2026-11-20 (the maintainer's yes, D144 answer 1), and the plugin build there is `794f77093` (dist hash `f34d4993c5ff`) since about 11:20 that day (`07d48537d` for the morning's checks). [Earlier note](roadmap-kb-details.md#where-things-stood-2026-11-19-plan-112-third-pass)

## Calls waiting on you

- **Your first monthly read of ten replies** — **OPEN, raised 2026-11-03 (plan 102 lane F).**
  Ten whole replies for you to judge: `workshop:archive/research/kb-answer-sample-2026-11-02-p102-reading.md`.
- **Your eye on plan 100's wording** — **OPEN, raised 2026-10-26.**
  The seven Baldur's Gate 3 notes, the two new tips (165, 166), ten plain-word tip edits, and the "Suggest as a tip" line's wording.

**Your checks page:** the rounds "Plan 103 (10 Nov)" (28 items; the six note samples and the ten picture labels are marked Pass) and "Boss pictures (10 Nov)" (all 28 marked 2026-11-11). Still unmarked in the first: the three looks and the Deck table. Open calls:

- **The honest answer's Speed-mode option** — **OPEN, raised 2026-11-09; measured again by lane H1 (D141 call 13), 2026-11-15.** Measured again, it changes nothing: 8 of 18 made-up answers were written as real in every setup. It is switched off and stays off until you decide: a call for you (D141 call 13). Earlier numbers: [Detail](roadmap-kb-details.md#plan-104-sweep-k1-notes-moved-from-the-knowledge-base-roadmap-2026-11-15)
- **The borrowed-advice fix and its numbers** — **SWITCHED ON 2026-11-20 (plan 107 lane KC, `7d8e5667d`; numbers from plan 104 lane H1, 2026-11-15); the maintainer was told and can ask for it off.** Switched on, a made-up boss stops getting another boss's weak points. Plan 104's version would have cost 25 of the 39 real test questions that show "No close match" a right note, so the second opinion (consult 2) said keep it off; plan 107's narrower version costs 2 of 1,524 test questions and is on. Facts-kept numbers: [Detail](roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)
- **Your two samples of ten** — **OPEN, raised 2026-11-14 (D141 call 20).** One across the new notes (Half-Life 2, Black Mesa, the versus notes) and one from the older notes plan 104 rewrites. Each is added to the checks page when its file exists; the library is published only after your read.
- **A pile of old backups is left on the Deck and on this PC (about 8.4 GB on the Deck)** — **DONE 2026-12-20 (the maintainer: "clear them, keep at least 2 or whatever makes sense"); a small rest stays open.**
  On the Deck 57 old items (8.1 GB) went to the trash and the two newest full backups stay (plan 109's and plan 110's, with their notes and logs); on this PC 23 items (1.1 GB) went to the Recycle Bin and plan 111's last backup, plan 112's and the old Decky 3.3.1 stay. Both trashes are not emptied, so nothing is lost yet.
  **Still open:** not touched, because the question did not name them: three folders in the PC's home folder (p105-standin-backup, p107-deck-backup, p107-standin-backup, about 0.5 GB), a few leftovers of filming and of plan 109 in the Deck's home folder (names starting with bonsai-filming, p109-rag, p109-seed, p109-voice), and the two real screenshots in Deep Rock Galactic: Survivor's folder. [Long notes](roadmap-kb-details.md#a-pile-of-old-backups-is-left-on-the-deck-and-on-this-pc-about-84-gb-on-the-deck-plan-112-third-pass)
- **Left 4 Dead 2: players get the new note words only when the new library is published** — **DONE 2026-12-26 (your yes): library 2026.12.25 is public.** A player has them after pressing Update. Raised 2026-12-02 (plan 109 sweep 4).
- **New notes built for package 28 wait for your word** — **OPEN, asked 2026-12-26 (plan 118); built, not joined.**
  Portal 2 who's who and gels, Grubs, "hit harder", "get armor back", the SD card and American spellings. Yours to say: the Portal 2 words,
  and whether one test question fewer is fine (1,252 of 1,335 against 1,253).
- **Four note titles name a late Paper Mario boss** — **OPEN, raised 2026-11-16 (plan 104).** Four note titles name a boss from late in Paper Mario. Decide whether they stay as they are.
- **Ten notes left on the checks page that nobody has answered** — **OPEN, found 2026-11-10 (plan 103).** None was changed. The list is in `workshop:planning/103-kb-wave-six-finish-the-half-done-phases.md` (the paragraph "Ten notes you left on the checks page that nobody has answered").

**Answered:** the thirty-one calls of 2026-11-14 ([D141](audit/maintainer-decisions-locked.md#d141--locked-2026-11-14-raised-2026-11-14--plan-104-the-knowledge-base-wave-seven-the-thirty-one-calls)) and the answers of 10 and 11 November: [Detail](roadmap-kb-details.md#plan-104-sweep-k2-notes-moved-from-the-knowledge-base-roadmap-2026-11-16)

Five more answered calls (2026-11-14 to 2026-12-15) were moved on 2026-12-19: [see them](archive/roadmap-trimmed-2026-10-roadmap-kb.md#answered-calls-moved-from-roadmap-kbmd-2026-12-19-plan-112-step-2).

A new call lands here, one line, with what it decides. Every call already made is
written up in full in [the locked decisions file](audit/maintainer-decisions-locked.md).

## Bugs

- ★ `[KB]` **Ordinary questions answered the Speed way get no "No close match in my notes" line** — **PARTIAL, found 2026-12-24 (plan 117); as in 0.6.0.**
  An answer can guess with nothing saying so. A Quick answer now has the line when you name a thing no note names (`ea0715e30`, a trial; row **T2-NO-MATCH**).
  **Left:** ordinary questions that name nothing, and a question that finds no note at all.
- ★ `[KB]` **Under the right game a wrong note can still attach with no "No close match" line** — **PARTIAL, found 2026-12-24 (plan 117); the achievement button is fixed (`44c3220bc`).**
  "Grubfriend" got the nail upgrade note. Pressing a missing achievement now leaves such a note out (row **T2-ACHIEVEMENT**).
  **Left:** typed questions were not looked at.
- ★ `[KB]` **No note is attached for "make my weapon hit harder" or "get armor back"** — **OPEN, found 2026-12-24 (plan 117).**
  The first in Hollow Knight, the second in DOOM Eternal.
- ★ `[KB]` **"Propulsion Gel" is underlined on "Gel" only** — **OPEN, found 2026-12-24 (plan 114).**
  Both gels need their full names as other forms. Players see it with the next published library.
- ★ `[KB]` **One wording in three with loose notes gets no honesty line** — **OPEN, found 2026-12-23 (plan 114, Deck block 2).**
  Two of three wordings were marked and opened with "I have no specific notes on ..." (`workshop:test-evidence/plan114-B2-P109-KH1-HONEST-OPENING-01.json`).
- ★ `[KB]` **A question about a game that will not start got a tip about crackling sound** — **OPEN, found 2026-12-25 (plan 117).**
  "My game will not start under Proton, what should I try first", 0.6.0 with the trial library 2026.12.25 (`workshop:test-evidence/plan117-C10-ASKFIRST-A.json`). Nobody has judged whether the answer itself was right.
- ★ `[KB]` **A question about who a Portal 2 name is gets a wrong answer, with the notes on and off** — **OPEN, found 2026-12-24 (plan 114).**
  A note is missing or is not used (`workshop:test-evidence/plan114-BG-STORY-BUTTONS.json`, ninth test build `e946aaea47a7`).
  **2026-12-26:** the new note built for this (not joined) would make the button say "Wheatley the core".
- ★ `[KB]` **The AI mixes up one of Portal 2's gels** — **OPEN, found 2026-12-24 (plan 114).**
  Seen in an answer about the gels (`workshop:test-evidence/plan114-BG-P105-HEADLINE-01.json`, ninth test build `e946aaea47a7`).
- ★ `[KB]` **With the notes off, an answer put a place of another game into Hollow Knight** — **OPEN, found 2026-12-25 (plan 117).**
  Nothing said it was not from the notes (`workshop:test-evidence/plan117-C5-NOTES-WORDS.json`).
- ★ `[KB]` **The tap-to-explain texts still hold about 43 British spellings** — **OPEN, found 2026-12-26 (plan 118).**
  The pass over the notes did not cover them.
- ★ `[KB]` **After 3 seconds the meaning search gives way to the word search without saying so** — **OPEN, found 2026-12-26 (plan 118).**
  Then a note can be missed on a busy machine. Seen while measuring on the PC.
- ★ `[KB]` **Beside a game with no story, a word such as "pure hades" brings in that story game's notes** — **OPEN, found 2026-12-26 (plan 118).**
  `spoiler_title_profiles.py:230`.
- ★ `[KB]` **With no game running, a boss name alone picks no game, so no note comes** — **OPEN, found 2026-12-26 (plan 118).**
  `knowledge_base_game_match.py:51`.
- ★ `[KB]` **Two answers seen wrong while measuring: the Red Dead 2 pelts and Brotato's "harvesting"** — **OPEN, found 2026-12-26 (plan 118).**
  "The fence" for the Trapper; a stat called an action.
- ★★ `[KB]` `[reply]` **"How do I free up space on my SD card?" says to move games onto the card** — **OPEN, found 2026-12-26 (plan 117).**
  AI on the Deck, once. The right advice, removing games you do not play, stands third. The answer keeps saying "the local knowledge base", and the question was taken for a crash or log question (`workshop:test-evidence/plan117-H12-ANSWER-AUTO.json`).
- ★ `[KB]` **Hollow Knight: no note on Grubs, so the AI calls them enemies** — **OPEN, found 2026-12-26 (plan 117).** Same file.
- ★ `[KB]` `[reply]` **"How to beat the False Knight without taking a hit?" got no good answer in three tries** — **OPEN, found 2026-12-26 (plan 117).**
  AI on the Deck. One leaves out hitting his head when he topples, one says to hit right after the slam, one is two thin sentences with no note
  (`workshop:test-evidence/plan117-PIC-TOP-ANSWER.json`).
- ★★ `[KB]` **Four small gaps found by lane KC and not fixed** — **PARTIAL, found 2026-11-20 (plan 107 lane KC's report); three of four fixed 2026-12-01 (plan 109).** **Still open:** (4) a bare follow-up can still be handed loose notes (lane KF1 is built with its switch OFF; see the Deck check list). **Fixed:** (1) Headline first, see the Deck-check list (lane KH1). [Long notes](roadmap-kb-details.md#four-small-gaps-found-by-lane-kc-and-not-fixed-plan-112-third-pass)

## Deck check owed

**2026-11-16: Deck blocks D0a to D2c of plan 104 have run.** A row no block reached stays owed, named in its entry. The rest of this paragraph (what did not run, and the one unclear sighting) is [here](roadmap-kb-details.md#plan-109-sweep-3-notes-moved-from-the-knowledge-base-roadmap-2026-12-02); the earlier full text is in [Detail](roadmap-kb-details.md#plan-104-sweep-k2-notes-moved-from-the-knowledge-base-roadmap-2026-11-16).

- ★ `[KB]` **The AI flips what two Deep Rock notes say (the Dreadnought Twins, the Witch)** — **VERIFY, fixed 2026-12-25 in the new notes library (`57068a9bf`); not yet published.**
  Six notes now word a warning as a warning (PC: none of 24 Quick answers turned round). Check on the Deck with the new library, before it is published with 0.7.0.
- ★ `[KB]` **A game whose name carries file tags, such as "(USA)", gets no notes** — **VERIFY, fixed 2026-12-23 (plan 114, `3a2f33bcb`, `296be7344`, `f8dee7102`, `b3c89eb0b`, `5bb32c93e`); was found 2026-12-23 (plan 114, lane YS2).**
  Built with three neighbouring cases (a spoiler one, your own notes, a name ending ", The").
  Owes row **P114-YS2** in [testing-plan-114.md](testing-plan-114.md).
- ★ `[KB]` **Paper Mario: The Thousand-Year Door is not found when spelled "ThousandYear", run together** — **VERIFY, fixed 2026-12-23 (plan 114, `1616616d5`); was found 2026-12-23 (plan 114, lane YS).**
  Small: that spelling found nothing. The game's other names still work.
  Owes row **P114-YS** in [testing-plan-114.md](testing-plan-114.md).
  **2026-12-24:** row P114-YS passed with the Yoshi name. This spelling was not asked on the Deck.
- ★ `[KB]` **God of War typed with no game running is not known** — **VERIFY, fixed 2026-12-26 (`7d69208e6`); found 2026-12-24 (plan 117).**
  One word was missing from the list of other games that can be named. No Deck row of its own: tests on the PC
  (row **T2-TROLL** asks the question beside Hollow Knight).
- ★ `[KB]` **Two numbered games would be taken for their plain names before notes are added for them** — **VERIFY, fixed 2026-12-26 (`8f9fb42a7`); noted 2026-12-23 (plan 114).**
  "Final Fantasy III (USA)", "Final Fantasy II (USA)" and "Super Mario Bros. 2 (Japan)" keep their tag now. No library note exists for them, so no Deck row.
- ★ `[KB]` **Note cards show "Desktop_mode" and "Steam_input" with the underscore** — **VERIFY, fixed 2026-12-26 (`7f867f6b9`); found 2026-12-25 (plan 117).**
  Seen on a note card (`workshop:test-evidence/plan117-C5-FOLD-CARD.json`), and again on test build 1, which lacked the fix (`workshop:test-evidence/plan118-T1-AUTO.json`).
  Row **T2-DETAILS**.
- ★ `[KB]` **The "No close match" check treats British and American spelling as two words** — **VERIFY, fixed 2026-12-26 (`c9363033b`); found 2026-12-26 (plan 118).**
  The search treated them as one already, and the check now does too. No Deck row: tests on the PC.
- ★★ `[KB]` **"Works with the released plugin" is not proven** — **OPEN, raised 2026-11-16 (plan 104, "Not to be called done").** No errors in 1,464 questions with the new library on the released plugin's code. About sixty questions attach different notes (62 by set, 66 by order), and nobody has judged them. It matters on the day the library is published: check it then, on the Deck.
- ★★★ `[KB]` **After the honest "no notes" opening, the reply can still give advice borrowed from the loosely matching notes** — **VERIFY, fixed 2026-11-20 (plan 107 lane KC, switched ON in `7d8e5667d`); the typo half fixed 2026-12-14 (plan 111 lane KV, `517938d3a`, `04d9fbeb8`) and passed on the Deck 2026-12-15. Was OPEN, found 2026-11-10 (Deck check P103-HONEST-02, 1 of 2; also seen in the PC measurement when the sentence was forced).** A made-up boss, "Grimthak", got the right opening, then advice borrowed from the nearby Dreadnought notes (`workshop:test-evidence/plan103-P103-HONEST-02.json`). **Still owed:** the honest opening on a made-up name (row **P109-KH1-HONEST-OPENING-01** in [testing-plan-109.md](testing-plan-109.md)), **P111-K-BORROWED-01** (not run, skipped on the session's order, `workshop:test-evidence/plan111-P111-K-BORROWED-01.json`) and **P107-KC-BORROWED-ADVICE-01** in [testing-plan-107.md](testing-plan-107.md). Lane KC's fix is switched on (the maintainer was told and can ask for it off). [Long notes](roadmap-kb-details.md#after-the-honest-no-notes-opening-the-reply-can-still-give-advice-borrowed-from-the-loosely-matching-notes-plan-112-third-pass)
  **2026-12-23:** P109-KH1-HONEST-OPENING-01 passed on the Deck (marked in 2 of 3 wordings), confirmed by the auditor (`workshop:test-evidence/plan114-B2-P109-KH1-HONEST-OPENING-01.json`).
- ★★ `[KB]` **A bare follow-up after "I have no notes on X" can be handed loose notes** — **VERIFY, built 2026-12-01 (plan 109 lane KF1, `10d7c39b9`, `7007ca682`; answer-test pairs `7a7fb0055`, `8009ab6e7`); the switch is OFF, and turning it on is the maintainer's call.** After a made-up boss is held back, a bare "what about its weak spot?" used to search on its own words and be sent a real boss's note. With the switch on, no notes go, the AI is told the notes do not cover it, and "No close match" shows. Owes row **P109-KF1-BARE-FOLLOWUP-01** in [testing-plan-109.md](testing-plan-109.md); no Deck run. [Long notes](roadmap-kb-details.md#a-bare-follow-up-after-i-have-no-notes-on-x-can-be-handed-loose-notes-plan-112-third-pass)


## Accepted

The maintainer chose to live with these. They are not fixed and not hidden: each stays here with its reason. House rule 3 in [roadmap.md](roadmap.md#house-rules-for-this-file) says accepted entries live in this list. Moved here from Bugs (five) and Deck check owed (one) on 2026-11-19 (plan 107, sweep K0); nothing was closed or deleted.

- ★ `[KB]` **A notes card ("From bonsAI's own note") was drawn under an answer with the knowledge library switch OFF** — **ACCEPTED, by design: the maintainer's call 2026-10-18 ("That's fine"); found 2026-10-18 (plan 96 block M, Deck).** [Detail](roadmap-kb-details.md#plan-104-notes-moved-from-the-knowledge-base-roadmap-2026-11-14)
- ★ `[KB]` **The Fallout 4 note "Radscorpions" shares its name with a Fallout: New Vegas note** — **ACCEPTED, 2026-11-14 (D141 call 15); found 2026-11-11 (plan 103, the picture-guess measurement).**
  Every search stays inside one game, so the two notes never meet; a rename would break five test rows.
- ★ `[KB]` **In Speed mode, the meaning check on troubleshooting tips never runs** — **ACCEPTED, 2026-09-28.** [D62](audit/maintainer-decisions-archive.md#d62--locked-2026-09-05-raised-2026-09-05--the-second-bug-fixing-session-four-calls-before-go) · [Detail](roadmap-kb-details.md#plan-104-notes-moved-from-the-knowledge-base-roadmap-2026-11-14)
- ★ `[KB]` **Left 4 Dead 2: two test questions do not get their note back (`V2-PARA-S03` and `V2-BLINDT-19`)** — **ACCEPTED, 2026-12-01 (plan 109, D146 answer 9); found 2026-11-10 (plan 103 lane V3).**
  Both stay in the search test as known misses; each has its own reason, in [Detail](roadmap-kb-details.md#plan-104-sweep-k3a-notes-moved-from-the-knowledge-base-roadmap-2026-11-16). The other four rows of the old entry stay open in Bugs.
- ★★ `[KB]` **Unrelated questions can still get a game card stapled on** — **ACCEPTED 2026-08-27.** [D28](audit/maintainer-decisions-archive.md#d28--ordinary-phrases-attach-game-cards-how-hard-should-the-floor-be) · [Detail](roadmap-kb-details.md#plan-104-notes-moved-from-the-knowledge-base-roadmap-2026-11-14)
- ★★★★ `[KB]` **What ships loses to its own meaning half on questions nobody tuned against** — **ACCEPTED, decided 2026-09-06.** [D82](audit/maintainer-decisions-locked.md#d82--locked-2026-09-06-raised-2026-09-06--leaning-the-search-on-meaning-wins-on-the-measurements-and-breaks-three-rules-we-set-on-purpose) · [Detail](roadmap-kb-details.md#plan-104-notes-moved-from-the-knowledge-base-roadmap-2026-11-14)
- ★★ `[KB]` **A troubleshooting question that only describes the symptom reaches no tips** — **ACCEPTED (D81) for the meaning search; the wording fix landed 2026-10-25 (plan 100 lane T).** [Detail](roadmap-kb-details.md#plan-104-notes-moved-from-the-knowledge-base-roadmap-2026-11-14)


## Next

- ★ `[KB]` **Two fresh meaning-only test questions are owed** — **OPEN, filed 2026-12-01 (plan 109).**
  Rows `V2-P102-MEAN-19` (a bank raid) and `V2-P102-MEAN-20` (romancing a woman) lost their meaning-only mark: their notes now hold those words, so the word search finds them. Two new questions that share no word with their notes are owed to bring the set back to thirty. Nothing built.
- ★ `[KB]` **A question about one mod's load order gets that mod's own rule, once the lookup is switched on** — **PARTIAL: it works when turned on, and the switch is OFF for everybody.** Passed 2026-12-24 with the switch on in a test build (number 10, `workshop:test-evidence/plan114-B6B-NUMBER-10.json`, eleventh test build `35e537e3b6f6`, test library).
  Limits: the rule was told in one clean chat, for one mod, with one of nine names left out. In a chat that holds a general answer the small AI repeats that one (see [the roadmap](roadmap.md#bugs)).
  Before anybody turns it on: that repeating, more mods asked in clean chats, and a published library with the rules. Turning it on is a decision of its own. [Long notes](roadmap-kb-details.md#the-search-sends-any-question-containing-load-order-to-the-troubleshooting-tips-plan-112-third-pass)
- ★★★ `[KB]` **"Which one did you mean?" when two notes fit** — **OPEN, an idea the maintainer liked on [board 12](demos/mockup-board-12/README.md), filed 2026-12-22; not started.**
  One press picks the note and the AI reads only that one, as with the two Dreadnought notes. It must ask only when two notes are truly close, so first count how often that happens in the test questions.
- ★★★ `[KB]` **The AI almost never admits that no note covers the question: 0 of 24 in its own words, in two runs** — **PARTIAL; the honest opening is switched ON (wording g, `3f7f9c95`, 2026-11-10) for the turns the plugin marks; the Deck check P103-HONEST-02 FAILED, borderline.** Before: 0 of 24 admitted it; on the PC now 6 of 6 made-up-boss answers open honestly. **Deck 2026-11-10:** the opening showed 2 of 2, made-up detail was kept out 1 of 2 (Bugs). [Long notes](roadmap-kb-details.md#the-ai-almost-never-admits-that-no-note-covers-the-question-0-of-24-in-its-own-words-in-two-runs-plan-112-third-pass)
- ★★★ `[KB]` **Mod knowledge for modded games** — **OPEN, filed 2026-10-27 (plan 101, round 4); basics landed 2026-11-09 (plan 103).** Offline answers about mod load order; Nexus Mods pages are never copied. LOOT's rule lists are CC0; the Cyberpunk wiki has no licence (next step: its admins' written permission). Lane L2 landed switched off 2026-11-16, a call for you. Row P104-MODS-LOOKUP-01: run with the switch on 2026-12-24, see the load-order entry above. [Long notes](roadmap-kb-details.md#mod-knowledge-for-modded-games-plan-112-third-pass)
- ★★★★ `[KB]` **KB online / versus strategy content** — **PARTIAL, discovery locked 2026-08-09; steps one and two landed for Left 4 Dead 2.** Multiplayer questions got nothing specific. 15 versus notes and a note-order fix are in and passed on the Deck (P103-VERSUS-01); lane V4 fixed three mix-ups (passed on the Deck 2026-11-16; two points open, see Bugs); lane V5's fifteen more versus and Scavenge notes attach on the Deck (row P104-VERSUS-02 passed 2026-11-16, block D2c: notes 4523, 4526, 4525 and 4521; the Dark Carnival last-map question gave no ending away; evidence `workshop:test-evidence/plan104-P104-VERSUS-02.json`). [Long notes](roadmap-kb-details.md#kb-online--versus-strategy-content-plan-112-third-pass)
- ★★★★ `[KB]` **Recomps: setup notes, and a look at the install folder** — **OPEN, filed 2026-11-23; nothing built.** Setup notes for native PC ports; then a read-only look at where a port is installed. [Detail](roadmap-kb-details.md#recomp-setup-notes-filed-2026-11-23)
- ★★★★★ `[KB]` **"Learn this game for me": the player's own PC makes notes for a game the library lacks** — **OPEN, a maybe (the maintainer's word on [board 12](demos/mockup-board-12/README.md)), filed 2026-12-22; not started.**
  Only wikis whose licence allows it, and answers say the notes were not checked by a person. If it goes ahead, a small test on one game comes first.
- ★★★★★★ `[KB]` **RAG Phase 8: catalog corpus** — **OPEN, intent only.** The change that gets most people's games real notes instead of the model's memory: top 1000 Steam titles, top 100 on Deck, an emulated slice. Months of work. [Long notes](roadmap-kb-details.md#rag-phase-8-catalog-corpus-plan-112-third-pass)
