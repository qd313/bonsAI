# 37 — The knowledge base, zoomed out (status report, 2026-10-03, seventh pass, brought in step with the roadmap)

Written from the roadmap, the knowledge-base architecture doc, the answer-quality plan, the locked
decisions, the last eval reports, the last three session plans and the code. Plain language on
purpose. It says where things stand, what each next step would buy a person using the plugin,
roughly what it costs, and what is in the way. Links are at the end, not in the sentences.

**The live list is [roadmap-kb.md](../roadmap-kb.md)**, the knowledge-base part of the roadmap, which
moved out of the main roadmap in October 2026. That is where entries move as work lands. This report is the zoomed-out view behind it and is
updated whenever that section changes shape; the date in the title says when it was last brought in step.

**Stars say how big a job is** — effort and risk together, on the roadmap's scale: `★` easiest up to
`★★★★★★` extreme scope. Every item below carries one, finished or not, and where an item also has a
roadmap line it carries the same stars, so the two files can be read side by side. The one list without
stars is section 6, because what is in the way is not a job anyone can size.

---

## 1. The picture in one paragraph

With one of the thirty-eight covered games running, a Strategy or Expert question gets the best one to
five notes from a library of **414 game notes** glued onto the instructions the AI reads, and a
troubleshooting question gets tips from a sheet of **164 Deck tips**. On the held-back questions nobody
tuned against (177 rows), the search puts the right note in its top three **85.3 times in a hundred**,
measured 2026-09-18 on the floored search against the new, bigger library — a new series, started because
rows were added, so it does not compare with any older count. On the 21 newly labelled questions for the
games added this session, the right note came first 16 times and landed in the top three 20 times. Wave
three also found that the two checks behind the answer numbers were themselves wrong, fixed
both, and took the numbers again on the shape that ships today — a Strategy answer about a named thing
now gives the note's own advice first, then the same menu, instead of a short bit of orientation first.
On that shape, the small model on the Deck keeps the notes' facts 79.5 times in a hundred and almost
never contradicts them, 90.7 times in a hundred. No Deck reading of that shape is
recorded in the roadmap's knowledge-base file. The search figure above and the older paragraph on the
library are from 2026-09-18, on the older library.
The newest library is **`2026.09.26`: 38 games, 414 notes, 164 Deck tips. It was published to both
download sites on 2026-09-27 and checked on the Deck** (plan 70, flow L9): it came down from the published
site, the offer to download the meaning-search model appeared, and the next question used it.

**Update 2026-09-26 (plan 70).** The library became **38 games, 414 notes** (Brotato, Palworld and
Skyrim added), plus per-game Deck tips and a new "starting out" note kind with its own chip. The format
bumped to 4 for this, so every installed library goes stale until it re-downloads; an old plugin
degrades gracefully instead of crashing, and a too-new library now refuses on an old plugin with a plain
message instead of half-working. A safety net now covers a boss's name in the reply if the question only
described it — previously that could come back named in plain text with no spoiler cover at all, on a
story-protected game. The library itself was checked on the Deck after publishing (above).

**Update 2026-10-24 (plan 98, after the 0.6.0 release).** Built, landed on `experimental` and checked on the Deck in
one session: underlined, tap-to-define words for **all 38 games** (351 words, each restating its own note; the
Nintendo titles can have words now because a word may name its game by the library's own id), a three-way **spoiler
setting** (Hide more, Default, Hide less; Default is today's rule byte for byte), a **thumbs-down that lowers a wrong
note** (last next time, gone after three marks, Undo under the newest answer), the strategy checklist drawn as a
**route**, and a **"No close match" line that now shows** whenever a question names something no attached note
mentions (0 of 496 right-note questions gained it; every made-up-subject question measured shows it; a warning, not
a cure: the weak notes still attach and reach the AI). Proven by tests only, not yet on the Deck: the "which note"
list and the drop after three marks. Hide more drew fewer covers than Default on one PC run, not yet understood. The words reach
other people only once the maintainer publishes the next library (2026.10.24 was built and tested; 2026.10.17 is still
the published one). Measured the same night: the Ali G voice keeps fewer facts (67.8 against 74.6 in a hundred); with
a game running the Deck's answers take about 40 s instead of 15; the Deck's model names a game from a screenshot 75
times in a hundred when told which game is running, 17 when not (8 pictures, mostly menus). Report: plan 98 § 13.

**Update 2026-10-26 (plan 100).** Built and landed on `experimental` in one night. A troubleshooting question in plain
words ("my game closes on its own") now finds its tip far more often: five tips were reworded with the words people
type, two new tips were added (sound going to the TV instead of headphones, menus out of place on a TV), and the word
list that sends a question to the tips was widened. Of 24 plain sentences, 17 now reach a tip (8 before) and 15 of the
22 that have a right tip reach it (5 before); none reaches a wrong one. Two lines were added to the instructions the AI
reads (the picture rules, and the route steps asking for a "Needs" part). A thank-you or a question about the time no
longer carries the last answer forward. The route's revealed steps are saved with the ticks. "Hide more" now reaches the
screen's cover rule, the Search tab lands on the "How much to hide" row, Yoshi's Story's note no longer contradicts
itself, and a "Lowered notes" row in the Ollama tab shows and clears every thumbs-down mark. A "Suggest as a tip" button
under a finished answer saves a proposed note to the Desktop. The library on this PC grew to 465 notes and 166 tips:
51 new enemy and item notes for Baldur's Gate 3, GTA San Andreas, The Sims 4 and Portal 2, so 29 of 38 games have
them, with 102 blind questions written by someone else to test them. Not published yet; the published library is still
2026.10.25 with 414 notes and 164 tips. Measured on this PC: search puts the right note in the first three 90.8 times in a hundred
on the held-back questions; 100 of the 102 new questions find their note in the first three. But the new notes crowd the old ones:
five held-back questions lost their note, and facts kept fell from 76.3 to 67.2 in a hundred. Two earlier runs
differed by up to 6 points, so the drop needs a read before it is believed. Hide more drew 20.6 covers in a hundred
against 23.8 for Default and missed no story cover. The line that tells the AI which game a picture shows
did not help (58 and 50 times in a hundred over two runs, against 75 before). **No Deck check of the new work has run:** the one Deck block that ran (L0) only measured the old state. The controller rig's tools dropped out of the session and blocks L1 and L2 could not run. A written runbook waits for the
next session. Report: plan 100.

**Update 2026-11-02 (plan 102).** Built and landed on `experimental`; the Deck block that could run (R0, 2026-11-03) is the only Deck result so far. Eight thin games gained enemy and item notes: Grand Theft Auto V, Grand Theft Auto IV, Super Mario 64, Paper Mario: The Thousand-Year Door, Doom 64, Donkey Kong 64 and Mario Kart 64 15 each, Pikmin 2 13 (118 in all), every sentence from a wiki page the fetcher read, with 236 blind questions written by someone else. That makes 15 of 38 games with those notes in the labelled shape (the 29 of 38 in the plan 100 paragraph above counted wrongly: every game had some enemy or item note, but only 7 had them in that shape). The library on this PC should read 583 notes and 167 tips once built; it is not published. **Honesty:** on eight questions no note can answer, the AI admitted it did not know in 3 of 24 replies (all three the back end's "No close match" footer) and answered as if it knew in 21 of 24. **The crowding worry from plan 100 is mostly noise:** the same library read facts kept 71.2 against 67.2 with nothing changed, only the Portal 2 gels answer is really worse, and the one real cause is that the word search now hands the blend up to ten notes instead of three, so one-word coincidences can beat a note found only by meaning (the fix is the maintainer's call). **The card style pass is a tie** (48 of 90 answers kept every fact with labelled cards against 44 of 90, while the same library swung 18 points), so the measurement does not support it. **A picture question now starts by naming the game:** the AI named the right game 91 and 92 times in a hundred (67 and 70 before) but the place on screen less often (29 and 30 against 52 and 53); the maintainer confirms or reverts. Also: the Sims 4 fire notes agree, a new tip for "I can't find my PC" (19 of 24 plain sentences reach a tip, 17 the right one), and a fix for Down dying after Undo, which will most likely move the ring past the open details panel on the Deck. On the Deck (R0): setup and the smoke pass passed; the "Needs" clause on route steps was never drawn in four tries across two plans and was removed; Hide more kept a cover shut on a game with no story, but under Default the cover did not open by itself; the old route-steps sighting did not reproduce, but Up from step 1 lands on the Copy icon and Down from it skips the step list. Three rows could not run (the Undo baseline, the hidden box, the saved walks) because Steam's suspend overlay stuck over Home. Reports: plan 102.

**Update 2026-11-10 (plan 103).** Built and landed on `experimental` on 2026-11-09 and 2026-11-10; the Deck fell asleep on 9 November and the rig could not wake it, so the first Deck checks of the new work ran on 10 November after it came back (the last three lines of this paragraph). The library grew to 891 notes in 38 games and 185 tips (published as 2026.11.10 that evening; one Left 4 Dead 2 note, "Fallen Survivor", was removed after and leaves at the next publish, so the source now holds 890): 35 of the 38 games have labelled enemy and item notes (15 before), with 586 blind test questions for 20 of them, 548 finding their note in the first three. Also landed: 18 mod tips, Left 4 Dead 2 versus notes and a rule that stops a versus note taking a question's place, chips that follow your last question, the answer screen's D-pad fixes and several small fixes. **Switched off:** the picture's own guess for the note search (the honest "the notes do not cover this" fix was switched on that evening, see the end of this paragraph); the crowding fix was turned down twice on its numbers. Hades, Half-Life 2 and Black Mesa still have no notes. **Deck checks, 10 November (blocks D1 to D3, then the put-back):** passed on the Deck were the five fixes (Brotato's cover, the covered-answer caption, the Copy icon and checklist walk, the mod tips, the mic log), the quick-start box on its third try, the details strip with the page in focus, three versus questions and the put-back of the whole Deck. **Just short:** the new notes attached for 17 of the 20 games against a line of 18 (Fallout 4, Brotato and DOOM Eternal missed). **Unclear or not run:** the chip order passes its row but no picture shows it, the long-chat sum-up and the out-of-focus details strip rest on tests, and the saved walks and the fresh-install starter box did not run. **Later that night (10 November):** the picture timing ran on the Deck (the slower picture model named the game 3 to 4 times in six against 1 for the starter model, and took about twice as long); the maintainer chose the slower one to ask first (the guess stays off). The honest "the notes do not cover this" opening was switched on; on the Deck it showed 2 of 2 times, but on one made-up boss the reply still gave advice borrowed from a nearby boss's notes (a call for the maintainer). **11 November:** the maintainer approved 23 of 28 public boss pictures, which joined the picture set (22 bosses in 19 games). The picture's own guess did not reach the rule for switching it on (the slower model found the right note about one and a half times as often, not twice), so it stays off; the marks test found the best picture model scores 2.95 out of 10 against a bar of 7, so the marked screenshot is not built. Open: [roadmap-kb.md](../roadmap-kb.md).

**Update 2026-11-16 (plan 104).** Built and landed on `experimental` from 2026-11-14 to 2026-11-16, checked on the Deck
in eight blocks, nothing pushed and the library not published. The library (2026.11.16, not yet published) holds 932
notes in 38 games and 185 tips: Half-Life 2 and Black Mesa have their own enemy and item notes at last (Phase 5 closes),
Left 4 Dead 2 has fifteen more versus notes, and every quote in the twelve older notes files is sorted and its close
copies reworded. On the Deck most checks of this plan's work passed: the new notes attach (the 23-game check reached 20
of 20, the three games without notes aside), a game the library does not hold says "No notes for this game" under every
answer and no longer borrows another genre's card, a question ending ", give me ..." about a boss the notes lack says
"No close match", a plain Left 4 Dead 2 question gets no versus note, both chips after an answer are the closest notes
within half a second, a warning now stands in front of a load into too little memory (this is not proof the freeze is fixed: "Ask anyway" was not pressed beside a
heavy game, and an AI already loaded is not checked again), and the answer screen's D-pad fixes hold. **What did not pass or is
not proven:** a pouncing question that never says "Hunter" still does not lead with the Hunter note (it failed on the Deck); the
Ollama version fix only matched its line, with no update run, so its own case rests on tests; every D-pad and layout check ran on
the external screen, and Show details reopened is still owed on the Deck's own screen, where the fault was seen. **Switched off on their numbers:** the honest-answer fix that holds back loosely matching notes (it
would lose a right note on 25 of 39 real "No close match" questions), the crowding fix (its fourth try brings a right
note back 12 times and loses it 3, against a rule of no losses) and the typed mod lookup (the right rule for 3 of 10
mods, against 9). **The numbers, start to end of the plan:** right note in the first three on the older held-back
questions 572 to 574 of 629, nothing lost; the eight questions no note can answer: the answer says so in its own words
10 times in 24 (none before), and answers as if it knew 8 or 9 times (21 before); facts kept about the same (69.5 and
74.0, inside the noise). The final library opens with no error on the released 0.6.0 code in 1,464 questions; about sixty of them attach different
notes there (62 by set, 66 by order, counted from the two result files) and nobody judged those. The Deck was put back as it was on
15 November, with the published library 2026.10.25 again, except its Ollama stays at 0.40.16 (it was 0.40.9; a downgrade is the
maintainer's call); the plugin answered a last question after the put-back. Open: [roadmap-kb.md](../roadmap-kb.md); the plan's report is § 13 of
[plan 104](../../../bonsAI-workshop/planning/104-kb-wave-seven-honest-answers-and-the-leftovers.md).

**Coverage was the thing wave two set out to fix.** Of the 72 questions a player might plainly ask about
the twelve games added earlier this month, only 43 had a note behind them a month ago. **64 do now** —
the other eight were written on purpose to have none, and stay blank as a control, so every question that
was meant to have an answer now has one.

## 2. What has been built, in order

| When | Stars | What shipped | What a person noticed |
|---|---|---|---|
| Late July | ★★★★ | Keyword search over per-game cards, a troubleshooting tip sheet, a first "hybrid" | Game questions started arriving with notes attached; Show details said which search ran |
| 5–9 Aug | ★★★★ | The retrieval rework: word search and meaning search genuinely combined, a relevance floor, follow-ups searching the user's words, honest transparency | Fewer irrelevant cards stapled on; the trust label stopped over-claiming |
| 6 Aug | ★★ | Troubleshooting routing widened | Questions that name a topic reach the tip sheet; before, 3 of 40 did |
| 14–16 Aug | ★★★★ | Public corpus on Hugging Face with a GitHub mirror; download, update, remove from the Ollama tab | Anyone can install the library from the plugin |
| 18 Aug | ★★★ | The meaning search searches on its own instead of re-ordering keyword hits; Expert mode gets the full card budget | "How do I kill the big armoured bug boss" finds the Dreadnought card; Expert stops being starved |
| 19–21 Aug | ★★★ | Chip guarantee and Tip badge; 16 structured enemy/item/boss cards for two titles; cards with labelled lines | A game chip always appears when the corpus knows the game; the two sample games answer "how do I deal with X" |
| 28–29 Aug | ★★★ | 107 blind test questions (written without reading the cards), a second relevance signal for the meaning search, ten cards re-typed | The eval became honest; unrelated chatter attaches fewer cards |
| 29–31 Aug | ★★ | 28 new cards: State of Emergency, the Hades weapons, the antlion split, entity cards for Cyberpunk, Fallout 4 and Red Dead, three comparison cards | Corpus 133 → 161 |
| 1–2 Sep | ★★★ | Corpus point release 2026.09.01 published and installed on the Deck; the answer test built and baselined | The Deck finally has the newest 28 cards; the answer side has numbers |
| 2–3 Sep | ★★ | Spoiler fence misfire fixed and measured; prompt budget guard so a long log paste cannot push the instructions out of the model's window | Fewer replies with harmless tactics hidden behind a spoiler box; confirmed 5 of 5 on the Deck |
| 3–5 Sep | ★★ | Deck verifications: Expert mode cards, boss-by-name phrasing, all four coverage readings, wiki credit with date, troubleshooting routing, the seed hint | Six knowledge-base entries moved to Done |
| 6 Sep | ★★★★ | Eleven more games written up from their wikis — 105 cards, each naming the page it came from, the licence and the day it was read | Nothing yet: the cards exist but are not in a release, so no Deck has them |
| 6 Sep | ★★★ | 72 blind search questions and 24 answer-test rows for the twelve new games; the search test gained a weight sweep, per-question card detail, and a second right answer | Nothing yet: measurement plumbing only |
| 6 Sep | ★★★ | Speed mode's remaining meaning-search leak confirmed fixed on the Deck | A Speed question no longer spends about a second on the slower search |
| 7 Sep | ★★★★ | 27 new notes filling the 21 real gaps in the twelve new games, plus topping up the four thinnest of them | Someone asking about Doom 64, Mario Kart 64, Super Mario 64 or Paper Mario mostly gets a real answer now, where before they mostly got nothing |
| 7 Sep | ★★★ | 32 troubleshooting tips rewritten, and the routing that refused a plain "crash" question fixed | "My game keeps crashing" now reaches real advice, where before it reached nothing at all |
| 7 Sep | ★★ | Every note and tip guaranteed to have its meaning index before it can ship | Nothing directly — it stops a half-built library from reaching a Deck quietly |
| 7 Sep | ★★ | The "not in my notes" line | On a Strategy or Expert question about a covered game where nothing matched, one quiet line under the reply now says the answer is the model's own knowledge, not the notes |
| 7 Sep | ★★ | Two bug fixes: raw computer text stopped appearing in a reply, and the panel stopped naming a game after you close it | An answer no longer ends with a line of code; the line under the question box catches up within a couple of seconds of exiting a game |
| 7 Sep | ★★★ | Corpus release `2026.09.07` published (293 notes, 156 tips) | Nothing yet on the Deck — the release is live on both channels but the maintainer's device still runs the 6 September build |
| 15 Sep | ★★ | The spoiler box now opens on a game known only by name and on a name-first boss question, and the prompt matches the risk chip for a game named in the question | Fewer harmless boss tips hidden behind a box, and no more chip saying low over a fenced answer |
| 17 Sep | ★★ | The "From the notes" block, landed as two commits | A line under a finished Strategy or troubleshooting reply now names the note or tip it used and where it came from, and opens to show its own words; nothing shows when nothing was attached |
| 26 Sep | ★★ | 107 more blind test questions: 20 games that had none get 4 each, Brotato/Palworld/Skyrim get 7 each, and Cyberpunk/Fallout 4/Red Dead 2 each get 2 "where do I start" questions — every game in the library now has blind questions | Nothing a person sees yet: 27 of the 107 wait on their notes and a labeller before they count toward any score |
| 26 Sep | ★ | The 35 of those questions left blank are now labelled: 18 point at the note that answers them, 17 stay blank with a reason none does. Measured with the shipping search, not tuned: the 18 newly labelled find their note first 17 of 18 times. One earlier "no note" row (a Fallout: New Vegas question) turned out to have an answer after all | Nothing a person sees: measurement only, confirms the labelling is trustworthy |
| 26 Sep | ★ | The troubleshooting tip floor's cut-off moved from sitting exactly on the worst junk phrase's score to just above it, so that phrase stops getting a tip; the weakest real tip still clears it with room to spare | A stray sentence with nothing to do with the game (like "what time is it") stops getting a troubleshooting tip it has no business getting; Deck check owed |
| 24 Oct | ★★★ | Plan 98: tap-to-define words for all 38 games, the spoiler setting, the thumbs-down that lowers a note, the route look, the "No close match" fix, the screenshot scoring script | Underlined words in every game (once the library is published); a Hide more / Default / Hide less choice; a wrong note can be marked and stops coming back; a made-up boss gets a visible warning; all Deck-checked |

Chip work that touches the knowledge base also shipped in this window: corpus chips no longer vanish
after 21 seconds, the rotation no longer favours the top three, and the pinned test-chip batches exist
for QA.

## 3. The numbers today

*(Wave three found that the answer test's own checks were wrong and the search test had been reading a
stale copy of the library, fixed both, and re-measured. Every answer number and every search number
quoted anywhere before that fix — including this report's own earlier passes — is void and is not a fair
comparison against what follows. The figures below are what the fixed checks read on the library that
ships.)*

**Answers — the shape that ships today, tactics-first, the Deck's own model, three runs each, corrected
checks.**

| Check | Reading |
|---|---|
| Facts from the note kept | **79.5 in 100** |
| Never contradicts its note | **90.7 in 100** |
| A note attached whenever one was due | **100 in 100** |
| Branch menu shown when due | **97.1 in 100** |
| Clean on all three runs | **67.2 in 100** |

This is better than the shape it replaced on almost everything a person would notice: more of the note's
facts survive, spoilers are hidden when they should be far more often, and a whole question comes out
clean on all three runs more often, in a reply twelve words shorter at the same speed. The one thing that
moved the wrong way is contradictions — but that is one extra question, not a spread, and both failing
questions are the same topic, the Pikmin 2 day limit, which was already wrong on the old shape too. The
maintainer read this table and took the change on 2026-09-07; it shipped the same evening.

**Which table is which.** Both tables come from 2026-09-07 runs of the same 61 questions, three runs each,
with the corrected checks, on the 293-note library of that day. The table above is the run of the
tactics-first shape that shipped (`workshop:archive/research/kb-answer-eval-2026-09-07-ANSWERFIRST.md`). The
roadmap's knowledge-base file quotes the other run, of the shape it replaced: 76.6 facts kept, 94.4 never
contradicts, 100 a note attached, 98.6 menu when due, 60.7 clean on all three runs
(`workshop:archive/research/kb-answer-eval-2026-09-07-CLEANBREAK-after.md`). The two are not errors; they are
two shapes measured side by side. Neither was re-measured on the 2026-09-26 library.

**Search.** Right note in the top three, on the held-back questions nobody tuned against (177 rows):
**85.3 in 100**, measured 2026-09-18 on the floored search against the new, bigger library. This is a new
series, started because rows were added, so it does not compare with any older reading. On the 21 newly
labelled questions for the games added this session, the right note came first 16 times and landed in the
top three 20 times.

**Troubleshooting.** Of 24 plainly-worded problem sentences written by someone who had not seen the
rules, 6 reached the tips before this wave's tip rewrite and 8 after. The tips themselves are much deeper
now — crash went from 2 to 9, sound 1 to 8, picture 1 to 8, performance 2 to 10, controller 6 to 10.
**Since then, both the tip search and the note search gained a floor**, so each can say "none of these
fit" when its best match is too weak to trust, rather than attaching something wrong. **Fixed 2026-09-26:**
the tip floor's own cut-off sat exactly on the score of the worst junk phrase it was meant to catch, so
that one phrase still got through; moved just above it, with no real tip lost. Deck check owed.

**The Deck.** The note search has kept getting slower since August — the same three questions took 793 to
900 milliseconds in August and 1.1 to 1.2 seconds in early September, about thirty per cent slower — and
that drift over the weeks is still not explained. A written budget of one second now exists with a check,
but the check itself was found this wave to give a false all-clear: it reads 23 to 38 thousandths of a
second when it never has to write an answer, while a real question takes over a second for that same step.
**Fixed 2026-09-15:** the check now refuses to pass a reading taken without a reply first, and it read 547, 23
and 28 thousandths of a second against the one-second budget (the number swings with what is loaded in
memory). **Tested and confirmed 2026-09-12:** the chat model and the meaning-search model were
competing for memory on the Deck. The Deck can only hold one model at a time, so answering a question pushed
the meaning-search model out and the next search paid to load it back in — 732 milliseconds, against 24 when
nothing had evicted it. Raising the limit to two, tried on a spare copy of the setting that never touched
the maintainer's own, kept both models loaded and brought that search back down to 24. This explains the
per-question wait, not the drift over weeks — a constant per-question reload does not by itself explain
readings getting slower over time, so that part is still open, along with whether two models loaded together
is fine with a heavy game running.

**The library.** *(Older paragraph, 2026-09-18; the current library is `2026.09.26`, above.)* 372 notes over
35 games, 159 shared Deck tips, **every one of them indexed** — the build
now refuses to finish if any note or tip is missing its meaning index, where it used to only print a
warning. Library version `2026.09.18` is built and checked against that guarantee. Schema stays at 3, so
nothing already installed goes stale. **2026-09-18:** the `2026.09.18` library was installed by hand on the
maintainer's own Deck from the plugin's own folder rather than downloaded from either public host; the
install moved it onto the device's internal storage, and the `2026.09.08` copy still sat on the SD card.
**Published 2026-09-23:** `2026.09.18` is now live on both Hugging Face and the GitHub release, read back
after publishing to confirm it. **Update 2026-09-26:** 38 games, 414 notes, 159 shared Deck tips plus new
per-game ones. Schema bumped 3 → 4 for the per-game tip column, so this release makes every installed
library stale until it re-downloads. **Published 2026-09-27 and checked on the Deck** (plan 70, flow L9),
164 tips in all.

## 4. What is open right now

**Bugs.** The live list, with each entry's evidence, is in [roadmap-kb.md](../roadmap-kb.md). In short, as of
2026-10-03:

- ★ **A game's own tip is found only by its own words.** "The words on screen look blurry" misses the Render
  Scale tip that "the text looks blurry" finds. Found 2026-09-26, seen again 2026-09-27 on the Deck.
- ★ **In Speed mode, the meaning check on troubleshooting tips never runs.** Chosen on purpose on 2026-09-05 to
  save about a second; a stray word match can attach a wrong tip. Accepted.
- ★★ **Black Mesa's electrified-water question names two unrelated early-game notes.** The real water note now
  attaches, but two generic notes still come first. Found 2026-09-19.
- ★★ **Questions with no real answer in the notes still get notes about the wrong subject.** Black Mesa horse
  taming, Portal 2 house buying and a Hades boss that does not exist all still attach a note. The "no close
  match" line is meant to warn, but on the Deck on 2026-09-26 it did not show for the horse question (it sat on
  the cut-off), so "three of the four carry the line" is not shown on the device. Evidence
  `workshop:test-evidence/plan70-NO-CLOSE-MATCH-HK-02.json`.
- ★★ **A symptom-only troubleshooting question reaches no tips.** Held back on 2026-09-06; the tips were
  rewritten and a "none of these fit" floor exists, but the held fix has not been re-measured with it.
- ★★ **Unrelated questions can still get a game card stapled on.** Accepted 2026-08-27; no Deck re-run since the
  later floors.
- ★★★★ **What ships loses to its own meaning half on questions nobody tuned against.** Held since 2026-09-06.
  The reason given then (every note guaranteed an index) has been met since 2026-09-07; two other objections stand
  and nothing was re-measured on the bigger library.

Fixed since the 2026-09-07 snapshot this section used to carry: the speed check that gave a false all-clear
(2026-09-15), the follow-up that named the wrong boss (`e1bf3324`, proven on the Deck), and the "No tip for this"
line (retired 2026-09-27, `db4b3b4a`). The raw-computer-text and game-name-at-start-up bugs listed here before
are not in the roadmap's bug list today; check the roadmap before relying on this report for either.

**Settled, no longer open.**

- **An answer said the opposite of its own note and the check waved it through — FIXED 7 September.** The
  check now reads claims one sentence at a time and treats a word like "too" as a negative the same way
  "not" is.
- **The answer test marked a fact missing when the answer said it in different words — FIXED 7
  September.** Answers that mean the same thing now count as right.
- **The search test had been measuring a stale copy of the library — FIXED 7 September.** It now rebuilds
  its own copy whenever the notes are newer, and refuses to run at all on a stale copy it cannot rebuild.
- **Game notes thrown away on a long question** — fixed and confirmed on the device.
- **Speed mode paying for the slow search** — confirmed fixed on the device.
- **The shipping blend losing to its meaning half** — measured, and held. Numbers are in section 5b and the
  decisions file.
- **A symptom-only troubleshooting question reaching no tips** — held; rewriting the tips was the real job.
  Both the tip search and the note search have since gained a floor so each can say "none of these fit"
  rather than attaching something wrong.
- **The ring can land half hidden behind the Copy or Retry icon — ACCEPTED 7 September.** The only fix is a
  taller question bubble, which costs 18 pixels on every short question. The maintainer looked at that
  trade and chose to leave it as it is.

**Owed on the Deck.** Two checks sit in the roadmap's "Deck check owed" list in
[roadmap-kb.md](../roadmap-kb.md): the hidden spoiler box on games with no Steam ID (STRAT-SPOIL-NAME-01 could not
run four times, last 2026-10-02, because none of its games is on the Recent Games row), and the note's own words
under the reply (NOTES-BLOCK-04, NOTES-BLOCK-07 and NOTES-BLOCK-LADDER still owed). The wave-two and wave-three
evening rows this section used to list are no longer on the roadmap. Whether the tactics-first answer shape has
been read on the Deck is not recorded there.

**Your calls.** The roadmap's knowledge-base file lists one older call still open, D41 (a card named after a
category outranks the cards inside it); its first step is a measurement, not yet a call to answer. Every call
already made is in the locked decisions file. The calls decided on 6 and 7 September (D81 to D88) are answered.
The follow-ups call this report used to call open is settled: follow-ups keep earlier answers on Strategy and
Expert only, built and fixed.

## 5. Next phases: what each buys, and what it costs

Effort is in focused working days for one session with your calls already in hand, plus the star
scale the roadmap uses. "Buys" is what a person using the plugin would notice, with the evidence
behind the claim where there is any.

### 5a. Finish the answer-quality plan agreed on 1 September (about two to three weeks in total)

| Item (with its stars) | What it buys | Evidence | Cost | In the way |
|---|---|---|---|---|
| ★★ **Fix the two ways the answer test lies** — done 7 September | Every answer number this project has quoted rests on a check that missed a real contradiction and a check that undercounts facts kept; nothing else should be decided from those numbers until this is done | Both found 7 September while taking this wave's own measurements, see the bugs list above | Cheap | Done, see the roadmap's Done list |
| ★★★★ **Make the search test rebuild its own copy of the library** — done 7 September | No search number can be trusted for a decision, including the ones the held weight decision rests on, until the test stops silently reusing a stale copy | Found 7 September: the copy was from 31 August with 161 notes, so every question about the twelve new games scored zero regardless of the real library | Cheap | Done, see the roadmap's Done list |
| ★★ **Prompt diet** — **SHIPPED 6 September** | The small model reads nine tokens of instruction for every token of knowledge; fewer rules means better rule-following and ~340 tokens back in a 4k window. Expect a few points on facts kept and a slightly faster first token | The citation instruction was obeyed once in 89 asks and the UI cannot render it | Done | None. Instructions fell from 6,930 to 5,682 characters; moving the notes next to the question was measured and rejected, because it placed the spoiler warning correctly far less often |
| ★★ **"Not in my notes" line** when a game question matches nothing — **SHIPPED 7 September, Deck check owed (row W2-R5)** | A person can tell an answer from the notes from one out of the model's memory. Does not change the answer; changes trust | Your own May note of a confident, wrong, tidy reply with no notes | Done | None. Wording: *"Not in my notes — this answer is from the model's own knowledge."* Confirming it works the same on the Deck is the only thing left |
| ★★★ **Spoiler tiers setting** — strict / default / open | A strict player stops seeing boss tactics; an open player stops seeing fences at all. Today one rule fits everyone | The tiers are confirmed; the fence fix showed prompt wording moves the misfire rate 24 points | 3 days: settings plumbing (~18 files), a prompt per tier measured on the answer test, a control with a focus entry, Deck QA | Nothing, once the bug session releases the prompt file |
| ★★★ **Follow-ups remember** | "What about the second phase?" gets an answer about the boss you were just asking about. Today the model receives only the newest message and the follow-up searches nothing | Agreed 1 Sep: carry the previous turn's named thing into the search first; chat history later, trimmed to the window | 1 day for the carry-over; 2 more for history within the budget | The 4k window: a Strategy reply can be 900 tokens |
| ★★★ **A troubleshooting question mostly never reaches the tips** — **routing widened and tips rewritten 7 September, still short** | *"My game keeps crashing"* now gets crash advice where before it got nothing. Of 24 fresh problem sentences written blind, 6 reached the tips before this wave and 8 after | Measured 7 September: crash tips went from 2 to 9, controller 6 to 10, and similar gains elsewhere. But the rules still match the exact wording someone imagined rather than the idea behind it | Done for this wave; the rest is unscoped | **What's missing is a way for the search to say "none of these tips fit."** The held meaning-search branch was re-measured on the new tips and stays held: with nothing running it reaches all 24 sentences, but what it attaches is often the wrong tip — the same objection that held it before |
| ★★ **Eval tooling** — weight sweep on the tuning set, per-case output for the shipping blend, rows that may list a second right answer | Nothing a user sees. It is what unblocks the weights decision and stops every card batch reading as a regression | **Shipped 6 September, and the sweep has now been run** — see section 3. No question uses the second-answer option yet | Done | None |
| ★★★ **"Starting out" card kind**, then the Cyberpunk / Fallout / Red Dead orientation cards | A new player gets a "how do I get started" chip and a matching answer; today those three cards read as "What should I know about Choosing a build?" | Your gap-sheet asks on 29 Aug | 1–2 days plus a corpus rebuild and release | Your call on the kind |
| ★★★ **Card style pass** — rewrite the 139 prose cards as labelled short lines | Possibly better fact retention by the 2B model. Facts kept is already 92%, so the ceiling is low; do it only if the answer test says the labelled shape scores better | The six labelled cards kept content accurate 6 of 6 on the Deck, but the labels themselves survived 1 of 6 | 2–3 days of content, a rebuild and a release | Measure first |

### 5b. ★★★★ The retrieval decision (one day of work, then your call)

The four stars are the risk of changing what every question goes through, not the size of the change
itself — the change is one line, and the tooling it needs is the ★★ eval row above.

**Done on 6 September, and the answer was not the one expected.** The sweep ran, the winning balance was
confirmed on the held-back questions, and it was still reverted — it buries a newly added note until its
meaning index is built, it lets the meaning search push aside a note that exactly matches the words
someone typed, and it breaks one case of a locked decision. Numbers and the full reasoning are in section
3 and in the decisions file.

**What would unlock it — and read this carefully, because it is easy to get wrong.** Guaranteeing every note
has its meaning index answers **one of the three objections**, not all three. The other two — a note whose
words exactly match being pushed aside, and one case of the locked topic-preference decision — are untouched
by that trigger. So the guarantee on its own does not deliver the four-to-six points; it removes one blocker
of three.

**The route that could deliver them** is the follow-up the decision itself recommends: leave the balance
alone and change only the tie-break, so meaning wins where there is no strong word match. That targets the
same gap without touching any of the three rules. Wave two ships the guarantee — worth having on its own,
because the corpus build has three separate ways to put unindexed notes on a device and only warns — and
**measures** the tie-break, so the next call comes with numbers rather than a hope. (D85)

### 5c. Corpus phases

| Phase (with its stars) | What it buys | Cost | In the way |
|---|---|---|---|
| ★★★★ **Phase 4 track 3 — per-game Deck tips** | Troubleshooting a covered game gets that game's own quirks (launch options, a known-broken layout) instead of generic tips. Content for seven titles is collected; two verified quirks are from your own Deck | 2–3 days: a schema bump, the builder, ten or so tips, an eval label, a release, a Deck reinstall | The schema bump makes every installed corpus stale until re-downloaded; bundle it with the next release |
| ★★★★ **Phase 5 — entity depth, now across 25 titles** | "How do I deal with X" works for more of the library; chips get variety (a game with only mechanic cards offers one flavour of chip). More cards is also the data the weights decision wants | 3–5 days of content for 40–60 cards, in tranches with a quality read from you after the first; chip vector ranking (the second half of Phase 5) 2–3 days | Whoever writes a card cannot write its blind test question, so authoring and eval rows go in different sessions; every batch lowers "first place" a little until second-answer rows exist |
| ★★★★ **Phase 7 — infrastructure** | Mostly nothing at 266 cards. Three pieces do matter now: **pulling the embedding model as part of installing the library** (a person without it silently gets word search only and loses the whole meaning search; a button and a hint exist, it is not part of the flow); **thumbs-down demote** (a wrong card stops coming back); **packs** (needed before a large catalog). An approximate-nearest-neighbour index buys nothing until the corpus is thousands of cards | Embed pull 1–2 days; demote 3 days; packs 5+ days; index 2–3 days; vision-to-cards a 1–2 day spike first | None for the first two |
| ★★★★ **Online / versus content** | Multiplayer questions (roles, callouts, co-op) get cards; today they get nothing specific | 2–3 weeks: new card kinds, a spoiler table update, Left 4 Dead 2 versus cards, then Counter-Strike 2, from archive dumps only | Source policy and licensing per card; a rebuild |
| ★★★★★ **Community tip contribution** | A reader can turn a good reply into a proposed card with one press | 3–5 days | Unblocked since the public publish |
| ★★★ **Visual maps** | A boss outline with weak points marked, or a dungeon map, in the reply | Research first; weeks | What a map is made of is undecided; authoring sits behind the source policy |
| ★★★★★★ **Phase 8 — catalog corpus** | The thing that changes the product: most people's games get notes instead of the model's memory. Top 1000 Steam, top 100 Deck, an emulated slice | Months. It cannot be hand-written (161 cards took six weeks by hand). Needs an ingestion pipeline from wiki dumps, per-source licensing, a size budget (the docs mention ~5 GB), packs, and the index above | Everything above it, and a source policy |

### 5d. What is near the ceiling, and what is not

The checks that exist on the answer side are close to their ceiling (facts 92%, menu 98%, card
attached 100%). Those checks are shallow: term overlap, a must-not-say list, a fence, a menu. Nothing
measures whether the answer was actually helpful, whether the model's own knowledge was right when no
card matched, or how the character voice changes the answer. Five Deck runs with a voice on lost two
facts to the voice. So the honest reading is: the pipeline delivers the cards and the model keeps
them straight; what remains is coverage, follow-up memory, and the things the test cannot see yet.

## 6. What is blocking, in one list

1. **Wave four now waits on [58 phase 1](../../../bonsAI-workshop/archive/58-phase-1-notes-shown-and-wiki-extracts.md).** Two fixes have
   to land first: showing a note's own words under a reply instead of the model's rewrite of it, and
   reading a wiki's own sentences into notes with no AI rewrite. Both phases are waiting on the
   maintainer's answers before either can start. Started 2026-09-17: the drawings, the blind questions
   and the source study have landed; the reader has landed and is on a third pass; the Deck is asleep, so the device
   readings wait on the maintainer. The block itself has now landed too, its seven device rows are
   owed, and the Hollow Knight comparison lane is running. The block's follow-up landed; the Hollow
   Knight comparison found the verbatim notes lost on the boss question because the reader kept the
   first sentences of a section rather than the tactics ones, and a third pass of the reader is in
   progress. **The block's seven device rows ran on the Deck 2026-09-18:** three pass, one passes on
   the words but fails on timing, two are not runnable yet, and one still needs the maintainer's own
   ears. The ten-games note lanes are writing. **Update 2026-09-19:** phase 1's device work is done. The
   upward walk and the ladder walk both now pass on the Deck, and the reason the block sometimes
   arrived late is found, fixed on the branch, and confirmed passing on the Deck too; what is left
   is the read-aloud row and the maintainer's publish call on the library. Wave four (phase 2) can
   start. **Update 2026-09-25:** wave four is now [plan 70](../../../bonsAI-workshop/archive/70-kb-wave-four-and-deck-test-wave.md), with
   the maintainer's answers locked as D112: three new games (Brotato, Palworld and Skyrim), the
   starting-out notes, the per-game Deck tips, one release the session may publish once its Deck check
   passes, a spoiler safety net that hides the sentences naming the protected thing, and the thumbs-down
   demote for a wrong note, drawn and planned only for now.
2. **Wave three's own Deck evening is unfinished.** Three of its checks never ran, and two that did need
   redoing: follow-up questions now look up the right boss but the reply can still name a different one,
   and the new one-second speed check reports a healthy device while a real question runs over budget.
   Nothing about either is decided until this is done. A call is waiting for the maintainer on how to
   finish the follow-up half. The per-question wait itself is now explained (section 3) — the Deck can
   only hold one model at a time — but why the note search has kept getting slower since August, week
   over week, is still unexplained.
3. **Fallout: New Vegas is owned but not installed on the Deck**, so its cards cannot be judged in place
   until it is. That is the only thing blocking the last wave-one device row.
4. **The "no new titles" rule** for Phase 5 is reopened for one tranche only; the catalog stays its own
   phase.
5. **Any schema change is a release that stales every installed corpus.** Per-game tips, a new card
   kind and the style pass all want a rebuild; they should ride one release.
6. **Card authors cannot write blind eval questions.** Content sessions and eval sessions must be
   separate people or separate sessions.
7. **The model and the window.** A 2B model with 4,096 tokens: every extra instruction, card or turn
   of history competes for the same space. Raising the window is an experiment nobody has run.
8. **Coverage and sourcing.** Twenty-five titles, and new content must come from a cleared wiki with
   per-card credit. There is no ingestion pipeline. Nothing in the library was written by a person:
   194 notes are an AI helper's rewrite of a wiki page, 99 notes and all 159 tips are an AI's own
   memory with no page behind them, and the maintainer checked them (counted 2026-09-17).

## 7. Added to the roadmap on 2026-09-05

None of these had a roadmap line before this report. Each is either an agreed decision with no line to
track it, or a gap this read turned up. All of them now sit in the roadmap's knowledge-base section,
carrying the same stars they carry here.

1. ★★–★★★ **Rows for the agreed answer-quality items** that have no roadmap line: the prompt diet, the
   "not in my notes" line, follow-ups remembering, the eval tooling, and the card style pass. All
   five were decided on 1 September and live only in the plan's checklist.
2. ★★ **Pull the embedding model as part of installing the library.** Promote it out of the Phase 7
   umbrella. A person who installs the library but not the embedding model gets word search only,
   which is the weaker half by every measurement, and nothing tells them beyond a one-time hint.
3. ★ **Measure with the character voice on.** The Deck answers in a voice; the answer test runs with
   it off, and the five Deck runs lost two facts to the voice. One switch on the test, then the voice
   presets become measurable like the prompt is.
4. ★★ **A measured context-window experiment.** Raising the window to 8,192 as a Developer experiment
   with a game running, recording memory and time to first token. Agreed as "later, its own call" and
   then never written down.
5. ★★★★ **A bridge between Phase 5 and Phase 8: a first tranche of new titles.** Five to ten games you
   choose. It serves users and it is the data the weights decision is waiting for. Needs the "no new
   titles" rule reopened.
6. ★★★ **One release row for everything that needs a rebuild:** per-game tips, the starting-out kind,
   the style pass. Today they are three separate entries each carrying the same release cost.
7. ★ **Close or retire the five August QA rows** never run on the Deck. Either they are worth one
   evening with pinned chips, or they are superseded by the rows that passed this week.
8. ★★ **A latency budget for a game question.** The slowdown found last night only had a band to fail
   against because one QA row happened to record it. A written budget (embed time plus first token
   with a game running) turns the next regression into a failed check instead of a lucky catch.
9. ★★★ **Deeper answer checks, when there is time:** a small set of questions where the right answer is
   not on any card, scored for "did the model admit it did not know", and a helpfulness read by a
   person on ten replies a month. The current checks cannot see either.

---

## Sources

- [roadmap-kb.md](../roadmap-kb.md) — the live knowledge-base list (bugs, Deck checks owed, plans); [roadmap.md](../roadmap.md) — the rest of the roadmap, including Done entries tagged `[KB]`
- [knowledge-base.md](../knowledge-base.md) — architecture, the recall pass; the old phase locks are in `workshop:archive/knowledge-base-history-2026-12.md`
- [30-kb-answer-quality-plan.md](30-kb-answer-quality-plan.md) — the answer-quality plan and its checklist
- [28-phase5-corpus-depth.md](28-phase5-corpus-depth.md), [18-phase4-track3-per-game-compat-tips.md](18-phase4-track3-per-game-compat-tips.md), [17-kb-online-versus-strategy-content.md](17-kb-online-versus-strategy-content.md)
- [maintainer-decisions-locked.md](../audit/maintainer-decisions-locked.md) — D27, D38, D40b, D41, D45–D54, D65–D69
- [kb-embed-bakeoff-2026-09-06-arms.md](../../../bonsAI-workshop/archive/research/kb-embed-bakeoff-2026-09-06-arms.md) — latest search numbers, on all 266 cards
- [kb-answer-eval-2026-09-06-before-wave1.md](../../../bonsAI-workshop/archive/research/kb-answer-eval-2026-09-06-before-wave1.md) and [kb-answer-eval-2026-09-06-after-wave1-landed.md](../../../bonsAI-workshop/archive/research/kb-answer-eval-2026-09-06-after-wave1-landed.md) — answer numbers either side of the prompt work
- [46-kb-wave-one-session.md](../../../bonsAI-workshop/archive/46-kb-wave-one-session.md) — the wave that produced everything dated 6 September, with its progress log
- [../archive/47-kb-wave-two-session.md](../../../bonsAI-workshop/archive/47-kb-wave-two-session.md) — wave two, landed: the 27 gap-filling notes, the troubleshooting path widened, two bugs fixed, the index guarantee shipped, the "not in my notes" line, and the `2026.09.07` release
- `runs/plan46-*.json` — the device evidence behind the 6 September Deck readings
- [../archive/34-feature-verification-round.md](../../../bonsAI-workshop/archive/34-feature-verification-round.md), [../archive/35-bugfix-session.md](../../../bonsAI-workshop/archive/35-bugfix-session.md), [36-feature-session.md](../../../bonsAI-workshop/archive/36-feature-session.md) — this week's Deck findings and who owns which files
- `data/kb/strategy_seed.json`, `tests/fixtures/kb_eval_v2.json`, `tests/fixtures/kb_answer_eval.json` — counted directly
