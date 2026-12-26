# Plan 118: every open bug, checked against the code

Written 2026-12-25 for [plan 118](../118-bugs-first-and-settings-by-asking.md). Six read-only helpers (Sonnet 5.6, extra-high) read the code at `4db30ed26`, the code of 0.7.0
before its last repairs. Nothing was run on the Deck and no test set was run. "Ran" means a small snippet on the plugin's own functions.
**The words are the helpers' own. Where the plan or the [work packages](118-lane-briefs.md) say something else, they win.** Every file and line is checked again before a
builder gets it, because 0.7.0 still changes.

Checked a second time by the planning chat: the power line that opens a cover (part 1, "Found on the way"). It is true, 0.6.0 has it too, and it is in none of 389 saved texts with a power block.
**Cured the same evening by the 0.7.0 chat (`15f163da8`).**

## Part 1. Covers, marks and how an answer is drawn

"Cover rule" below means a change may hide more words, never fewer.

**A closing mark stuck to a word can leave hidden words readable**
- Verdict: STILL REAL (ran).
- A person notices: part of what should be under a cover reads as plain text, and the AI's memory of the chat gets it too.
- Cause: `py_modules/backend/spoilers/fence_marks_on_own_line.py:94-95, 107-108`. A mark glued to a word gets its own line and ends the cover.
- Fix: it ends the cover only if no mark alone on its line follows before the next cover. That is the rule already written in the entry.
- Kind: M, S. Files: that file; `tests/test_covers_beside_broken_marks.py`.
- Seen on screen? NO (only which words stay covered in a broken answer).
- Cover rule: can be kept, the cover only runs longer. Prove it with the made-up-answer comparison that lane used.
- Deck check: stand-in AI sends that shape with a protected name; the words are never readable.
- Watch out: the AI often really closes this way, so never ignore the stuck mark outright.

**A cover on a bullet, then a lone mark four spaces in, can leave words readable**
- Verdict: STILL REAL (ran: the mark is deleted. I did not reproduce the readable words).
- A person notices: in a very odd answer, a line that should be covered can be read.
- Cause: `fence_marks_on_own_line.py:83-86`. Behind a bullet, "how far in" counts as 0, so a mark that does close the cover on screen is thrown away as too far in.
- Fix: two ways. (a) Count from where the bullet's words start. (b) After throwing such a mark away, let no later lone mark end the cover, so the rest stays hidden. I would take (b), or accept it: 6 of 3,000 made-up answers, none real.
- Kind: J, S. Files: same as above.
- Seen on screen? NO.
- Cover rule: (b) keeps it. (a) does not for certain, because it ends the cover sooner than today.
- Deck check: tests are enough.

**A sentence right beside a second mark inside a cover is missing when you open it**
- Verdict: STILL REAL (ran the back-end half; the drawing by reading).
- A person notices: they open a cover and one sentence is not there.
- Cause: `fence_marks_on_own_line.py:94-95` puts that mark on its own line. In the opened cover the screen reads it as the start of a code box, and the sentence becomes the box's unshown label (`src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx:618`).
- Fix: (a) the back end leaves such a mark where it is, or (b) the screen drops a mark that has a sentence beside it from an opened cover's words. I would take (b): it also helps answers the back end never rewrites.
- Kind: M, S. Files: `MainTabBonsaiAiMarkdownChunk.tsx` and its test.
- Seen on screen? YES (a missing sentence appears). No drawing needed.
- Cover rule: kept. Only words already inside a cover change.
- Deck check: stand-in reply, open the cover, the sentence is there.

**A misspelled closing mark with no opening mark stays readable**
- Verdict: STILL REAL (ran). The entry does not say which mark; I read it as the status note's.
- A person notices: a leftover such as `</bonsai-stauts>` or `s>` stands in the answer.
- Cause: `py_modules/backend/answer/bonsai_stream_tags.py:98, 101`. With nothing opening it, only the correct spelling and `</status>` are removed.
- Fix: also remove broken spellings of that mark, but never the cover's or the Spy's.
- Kind: M, S. Files: that file; `tests/test_answer_keeps_prose_around_broken_tags.py`.
- Seen on screen? YES (junk goes).
- Cover rule: kept, if the pattern refuses the cover's name.
- Deck check: tests are enough.

**Three rare leftovers of broken status marks (the open part: the cover and earlier words leave the live screen)**
- Verdict: STILL REAL (by reading).
- A person notices: while an answer is written, words and a cover they were reading vanish until it ends.
- Cause: `src/features/answer/bubble/buildAnswerSections.tsx:166-175`. The last part of a live answer draws only one thing: the waiting box, or the newest words, or the first finished block. The rest of that part is dropped.
- Fix: draw that part's finished words and covers, with the live words or waiting box under them, in the same D-pad stop.
- Kind: M, S. Files: that file; `buildAnswerBubbleElement.test.tsx`.
- Seen on screen? YES (words stay put). No drawing needed.
- Cover rule: kept. It draws only what the finished answer draws, never the inside of a block still open.
- Deck check: stand-in reply with words, a cover, then words; nothing vanishes.

**Find 3: words vanish behind "Code block incoming..." and the page jumps**
- Verdict: STILL REAL (by reading).
- A person notices: words already readable are replaced by a waiting box, then come back.
- Cause: the same lines as the entry above. A block that starts right under a sentence, with no blank line, takes the sentence with it.
- Fix: the same one. Find 2's fix also removes the waiting box for power blocks.
- Kind: M, S. Files: as above.
- Seen on screen? YES.
- Cover rule: kept.
- Deck check: stand-in reply with a code box in the middle, filmed; no step back.

**Find 23: "Look: bonsai-sp" for 0.2 s, and "``` Watch out." left after a Stop**
- Verdict: STILL REAL (ran the back-end half; the screen by reading).
- A person notices: scraps of the hidden marks.
- Cause: `src/features/answer/stream/undecidedFenceOpener.ts:29` holds back a half-typed mark only at the start of a line. "Watch out" comes from `fence_marks_on_own_line.py:97-104` (six backticks with words become a code box holding three).
- Fix: also hold back a half-typed cover name at the end of the last line. Leave "Watch out" alone: it needs a made-up script.
- Kind: M, S. Files: that file; `buildAnswerBubbleElement.menuFenceOpener.test.tsx`.
- Seen on screen? NO (removes a flash).
- Cover rule: the first fix only hides more. Changing how six backticks pair could open a cover.
- Deck check: run the covers script again; no "bonsai-sp".

**Find 26: fourteen harmless words readable for 0.75 s before their cover**
- Verdict: STILL REAL as built. No name was in them.
- A person notices: the start of a sentence shows, then goes under a cover.
- Cause: `py_modules/backend/answer/response_verify.py:438-451` holds back only an ending that could be growing into a name. Words before a later name cannot be predicted.
- Fix: (a) accept it, or (b) in story games show each sentence only once it is whole. I would take (a).
- Kind: J, S. Files: that file.
- Seen on screen? YES if (b) (text arrives a sentence at a time).
- Cover rule: (b) keeps it.
- Deck check: film a story-game answer.

**A question about how a story turns out can still get the answer in plain view**
- Verdict: STILL REAL (PARTIAL stands).
- A person notices: many ways of asking get the ending in the first sentence.
- Cause: `py_modules/backend/spoilers/ending_question_cover.py`, the phrase lists and the check at line 268. Only listed wordings count.
- Fix: two honest ways. (a) Compare the question with example questions, using the small model that already searches the game notes. It is quick, works only where that model is installed, and needs its cut-off tuned on the 25 new and 38 ordinary questions. (b) Ask the chat AI yes or no first. It works wherever the AI does, adds seconds to each story-game question, and can be wrong. I would try (a) first.
- Kind: J, M to L. Files: that file, `ollama_ask_service.py`; `tests/test_ending_question_wording.py`.
- Seen on screen? YES. The entry says to draw it.
- Cover rule: kept only if the new check adds covers on top of the list and never takes one away.
- Deck check: ask fresh wordings with the real AI; covered from the first word.

**A boss's name is covered on the choice buttons but not in a list's title or steps**
- Verdict: STILL REAL (by reading).
- A person notices: the name they were not told stands in the step list.
- Cause: `py_modules/backend/ask/game_ai_request.py:868` swaps names out of the buttons; line 886 passes the list on untouched.
- Fix: run the same swap ("this boss") over the list's title and steps.
- Kind: M, S. Files: `spoiler_risk` area: `py_modules/backend/spoilers/strategy_spoiler_policy.py` (beside the button one, line 563), `game_ai_request.py`; `tests/test_strategy_spoiler_policy.py`.
- Seen on screen? YES, with the wording the buttons already use.
- Cover rule: kept, it only takes names away.
- Deck check: stand-in reply with a list naming a boss.
- Watch out: ticks are kept only for steps with the same words, so a step whose name is swapped one time and not the next loses its tick.

**Find 4: a broken choice list in a plain question swallows the rest of the answer**
- Verdict: STILL REAL (ran both ways of cutting).
- A person notices: the cover and last sentence after the broken list are gone.
- Cause: `py_modules/backend/strategy/strategy_guide_parse.py:119-122` cuts from the list to the end. `py_modules/backend/ask/ollama_service.py:541` puts the sentences back only for Strategy (and short-reply) questions.
- Fix: run the same put-back step for every mode.
- Kind: M, S. Files: `ollama_service.py`; `tests/test_answer_keeps_prose_around_menu_block.py`.
- Seen on screen? YES (missing text returns).
- Cover rule: it brings back text that is dropped today, with covers shut. The put-back step closes a broken list before a following cover, so the cover keeps its opening mark. Test a cover after each broken shape.
- Deck check: the list-scrap stand-in script as a plain question.

**An answer that is only an unfinished choice menu shows "No response text."**
- Verdict: STILL REAL (by reading).
- A person notices: "No response text." although the AI did write something.
- Cause: the same Strategy-only check, `ollama_service.py:541`.
- Fix: with find 4. When nothing else is left, say the existing "The AI wrote only a list of choices..." sentence.
- Kind: M, S. Files: as above.
- Seen on screen? YES, existing words. No drawing needed.
- Deck check: stand-in script "mark-on-choice-line" again.

**Find 1: a stray "Checking Hollow Knight about ..." first line**
- Verdict: STILL REAL here; the waiting fix b93f7d16e still fits. It applies cleanly to 4db30ed26 (checked without applying), and the files it touches have not changed since its base. Its tests were not run.
- A person notices: a status sentence stays at the top of the answer and in the saved chat.
- Cause: the AI copies the example status without its marks.
- Fix: take b93f7d16e.
- Kind: M, M. Files: new `copied_status_example.py`, `ollama_chat_stream.py`, its new test.
- Seen on screen? YES (line goes).
- Cover rule: it never touches backticks.
- Deck check: several crash questions beside Hollow Knight.

**Find 2: the raw power line can be read while the answer is written**
- Verdict: STILL REAL (by reading; ran: a half-written line is never removed).
- A person notices: `{"tdp_watts": 15, ...}` stands in the answer for 11 to 19 s.
- Cause: `py_modules/backend/ask/ollama_chat_stream.py:290-312`. Only the finished answer removes it (`ask_answer_cleanup.py:99`).
- Fix: hide it in the live text, also half written. Do not reuse today's remover as it is (see the first new bug below).
- Kind: M, S to M. Files: `py_modules/backend/power/tdp_intent.py`, `ollama_chat_stream.py`; `tests/test_tdp_suggestion_needs_power_talk.py` or new.
- Seen on screen? YES. No drawing needed.
- Cover rule: kept if only a line or box holding nothing but the power block is hidden, reading the marks in order.
- Deck check: stand-in reply with the line in the middle.

**Find 7: raw "$\rightarrow$" in an answer**
- Verdict: STILL REAL (by reading; no code handles it; it is in saved answers from this PC's test folder).
- A person notices: code where an arrow should be.
- Cause: nothing converts it.
- Fix: swap it for an arrow where the screen tidies an answer (`src/features/answer/markdown/stripAssistantDisplayTags.ts`), which also covers Copy and the pop-up. The other way, in the back end, would also clean the chat's memory. I would take the screen.
- Kind: M, S. Files: that file and `stripAssistantDisplayTags.test.ts`.
- Seen on screen? YES. No drawing needed.
- Deck check: tests are enough.

**A very long paragraph that starts with ** is never cut into parts**
- Verdict: STILL REAL (by reading).
- A person notices: one huge D-pad stop.
- Cause: `src/features/answer/markdown/splitResponseIntoChunks.ts:59`. Any line starting with `*` counts as a list, so it is never cut at a sentence end.
- Fix: count `*`, `-` and `+` as a list only when a space follows.
- Kind: M, S. Files: that file; `splitResponseIntoChunks.test.ts`.
- Seen on screen? YES (more stops, as other long paragraphs already have). No drawing needed.
- Deck check: stand-in bold paragraph; Down walks it in parts.

**"Show reasoning · 1 s" flashes as a thinking answer ends**
- Verdict: STILL REAL (seen 10 of 10; nothing changed it that I found). The cause is not found.
- A person notices: a wrong time for a quarter of a second.
- Cause: partly. The line writes "1 s" whenever it is drawn with no time (`reasoningDisplay.ts:186-189`), and the running answer can hand it none (`MainTabChatTranscript.tsx:606-613`). I did not find which step at the end drops the time.
- Fix: (a) find the step by replaying the status messages in a test, or (b) keep the last time seen and use it when a redraw has none. (a) first.
- Kind: J, S. Files: `MainTabChatTranscript.tsx` or `useReasoningFoldState.ts`; a new test.
- Seen on screen? NO (removes a flash).
- Deck check: film the end of a thinking answer.

**While an answer with a broken status mark is written, the words after it show only at the end**
- Verdict: STILL REAL for the open part (ran).
- A person notices: a blank bubble, then the whole answer at once.
- Cause: `bonsai_stream_tags.py:58-62`. A wrong closing mark counts only on the status's own line, within 240 letters.
- Fix: also accept it on the next line while writing, or leave it: the finished answer is whole.
- Kind: J, S. Files: that file; `tests/test_words_after_a_broken_mark_show_while_streaming.py`.
- Seen on screen? YES (words sooner).
- Cover rule: kept only if it still refuses to run past a cover's backticks.
- Deck check: row P116-MK-MARKS.

**The waiting line may say "trying another model" while that model is already writing**
- Verdict: ALREADY FIXED by 3e1fa1f4a (24 December, evening). The sentence is gone; a second model now only drops the time estimate (`ollama_loading_line.py:75-76`).
- A person notices: nothing.
- Fix: close the entry. Kind: none.
- Seen on screen? NO. Deck check: tests are enough.

**An answer that is too long to keep still throws away the words**
- Verdict: STILL REAL (by reading), but it takes 8 million letters, thoughts included.
- A person notices: the words on screen give way to an error.
- Cause: `ollama_chat_stream.py:422-427` hands on no words, on purpose.
- Fix: accept it (my pick), or keep the first stretch as a cut connection does, which needs a length to cut at.
- Kind: J, S. Files: that file; `tests/test_ollama_reply_limits.py`.
- Seen on screen? YES if built. Deck check: tests are enough.
- Watch out: the limit protects the Deck's memory against a fake AI server.

**"Ollama request failed for model ... Check the Deck plugin log."**
- Verdict: STILL REAL (by reading).
- A person notices: a technical message when the connection drops before any word.
- Cause: `ollama_stream_failures.py:150-155`, used at `ollama_chat_stream.py:545-549`.
- Fix: for a lost connection use the entry's proposed words; keep today's for other faults.
- Kind: M, S. Files: those two; `tests/test_first_part_failure_keeps_the_answer.py`.
- Seen on screen? YES. The entry says to draw it.
- Deck check: stand-in AI drops the line before the first word.
- Watch out: four more tests quote the old words. `ollama_ask_service.py:541` has a second, similar sentence.

**The words about spoilers say "until the player picks a branch" in Quick**
- Verdict: STILL REAL (by reading). These are words sent to the AI, not on screen.
- A person notices: nothing directly; the AI is told about buttons that will not come.
- Cause: `strategy_spoiler_policy.py:229-240` and `spoiler_tier_wording.py:49-64` end the same way whether or not buttons are asked for.
- Fix: with no buttons, end the sentence at "in plain text".
- Kind: M, S. Files: those two; `tests/test_strategy_spoiler_policy.py`, `tests/test_spoiler_tier.py`.
- Seen on screen? NO. Deck check: tests are enough.
- Watch out: this wording was tuned by measuring answers, so rerun the answer check.

**"copy the ..." counts as a backup step whatever is copied**
- Verdict: STILL REAL (ran). In neither helper's named list; included to be safe.
- A person notices: "Copy the error message, then delete..." gets no backup warning.
- Cause: `py_modules/backend/answer/destructive_advice_guard.py:111`.
- Fix: count "copy" only when what is copied is worth keeping (saves, files, folder, prefix, data).
- Kind: J, S. Files: that file; `tests/test_destructive_advice_guard.py`.
- Seen on screen? YES (warning appears more often). Deck check: tests are enough.

**The heading over the notes still says "Local knowledge base"**
- Verdict: STILL REAL (by reading). May belong to the other helper.
- A person notices: an answer can repeat a name the screen does not use.
- Cause: `knowledge_base_cards.py:303`, `ollama_prompts.py:432` and `:740`.
- Fix: rename to "game notes" in all three.
- Kind: M, S. Seen on screen? NO. Deck check: tests are enough.
- Watch out: tests quote the heading.

---

**(1) One builder each**
- Back-end mark reading: stuck mark, bullet mark, and the missing sentence if done in the back end (`fence_marks_on_own_line.py`).
- Live screen: three leftovers, find 3, find 23.
- Broken choice list: find 4 and "No response text." (`ollama_service.py`).
- Power block: find 2 and both new bugs below (`tdp_intent.py`).
- `ollama_chat_stream.py` is shared by find 1, find 2, "request failed" and "too long". Take the waiting commit first.
- Status marks: the blank-bubble entry and the misspelled mark (`bonsai_stream_tags.py`).
- Boss name in lists and "picks a branch" share `strategy_spoiler_policy.py`.

**(2) Found on the way, on no list**
- **Most serious: removing the power line can open a cover** (ran). When a code box, then a bare power line, then a cover follow each other, the finished answer loses the box's closing mark and the cover's opening mark, and the hidden words stand readable in the code box. `tdp_intent.py:280-283, 297-300`, run on finished answers at `ask_answer_cleanup.py:99`. Between two covers it merges them, and the words stay hidden. I did not check saved real answers for this shape. A fix that only reads marks in order can keep the cover rule.
- **An empty power block (`"tdp_watts": null`) stays in the finished answer as a code box** (ran; seen on the Deck, build 4). `tdp_intent.py:271` matches numbers only.

**(3) What I could not check**
- No test run and nothing seen on screen; screen-side causes are by reading.
- The "1 s" cause.
- The readable words in the bullet case.
- Whether a stopped answer keeps the raw power line.
- Which mark the "misspelled closing mark" entry means.
- The entry about a short model name saved by the old star: it is about the AI list, not answer text, so I left it.

All paths are under ``.

## Part 2. What the AI says

**"copy the ..." counts as a backup step whatever is copied**
- Verdict: STILL REAL (ran).
- A person notices: advice to delete something can lose its backup warning because the answer said "copy the command".
- Cause: any "copy the", "copy your", "copy it" or "copy them" counts as a backup. Where: py_modules/backend/answer/destructive_advice_guard.py:111.
- Fix: count "copy" only when the thing copied is saves, files, data or a folder, or "it" right after one of those.
- Code half: all of it. AI half: none.
- Kind: M, size S.
- Files: that file; tests/test_destructive_advice_guard.py.
- Seen on screen? NO (the existing warning just shows where it should).
- Deck check: tests are enough.

**"Which of the two is harder?" is not answered**
- Verdict: STILL REAL (by reading, plus saved PC answers from an earlier copy: 4 of 4 asked "which two things?").
- A person notices: after asking about two bosses, bonsAI does not know which two they mean.
- Cause: not found. Both earlier answers are sent, and the AI ignores them. Where: .scratch/p117/g5/replay2-keep.json and replay2-keep5.json.
- Fix: when a question says "the two" or "which one" and names nothing, write the last two earlier questions into the question the AI reads. The weaker way is one more instruction line. I would take the first.
- Code half: naming the two things. AI half: whether it compares them sensibly. No note ranks difficulty, so the verdict is its opinion.
- Measure ("usual PC check", used below): someone who did not write the change writes new questions first and keeps them from the builder. Run them before and after on the PC with the Deck's AI, 3 tries each. Count by a fixed rule. A reader who cannot tell before from after counts wrong facts. Here: 15 new chats of three turns; count "asks which two".
- Kind: J, size S.
- Files: py_modules/backend/chats/chat_memory_step.py or chat_memory_service.py; tests/test_chat_memory_service.py.
- Seen on screen? NO.
- Deck check: one three-question chat.

**A mod that crashes the game is answered with the Steam overlay first**
- Verdict: STILL REAL (by reading; ran the topic step).
- A person notices: "A mod crashes my game" starts with "turn off the Steam overlay" instead of finding the bad mod.
- Cause: the question pulls both crash tips and mod tips. One crash tip is the overlay one. The library does hold the right tip (switch off half the mods, try, halve again), but nothing puts it first. I did not run the library search, so I have not proved the order. Where: data/kb/compat_patterns.json (the crash tips, and the "halve again" mod tip).
- Fix: when a question is about both a mod and a crash, put the halving tip first and leave the overlay tip out.
- Code half: which tips are sent and in what order. This can be tested with no AI. AI half: whether it leads with the first tip.
- Measure: usual PC check, 15 new mod-crash questions in Quick. Count what the first sentence advises.
- Kind: J, size M.
- Files: py_modules/backend/knowledge/knowledge_base_service.py (where tips are ordered); tests/test_compat_topic_router.py or a new test.
- Seen on screen? NO.
- Deck check: ask it once in Quick.

**Deleting a game's compatdata: wrong folder**
- Verdict: ALREADY FIXED as far as the plugin goes (commit b2f5053fe; 3336f3cba for the tips). The roadmap line still says OPEN.
- A person notices: the answer now has a safety line. It says where to find the game's number and never to delete the whole folder.
- Cause: was the AI guessing a folder. Where: py_modules/backend/answer/proton_data_advice.py. The Deck row passed on build 5 (results-4.md line 76). The other session's PC test: 102 answers, none told to delete everything, none gave a number.
- Fix: none. Naming the exact folder sits on branch p117-dl-exact and needs a permission question of its own.
- Code half: the line under the answer. AI half: its own words are not changed. A question that does not use folder words gets no line.
- Kind: M, size S (roadmap tidy only).
- Files: none.
- Seen on screen? NO.
- Deck check: done.

**In Quick, the Tank answer was backwards**
- Verdict: ALREADY FIXED in the notes (16eeb271d and 3336f3cba, both in 4db30ed26). Players get it only with a new notes library.
- A person notices: nothing until the new library is published.
- Cause: the note's warning was worded so the AI read it as advice. Where: data/kb/notes/left-4-dead-2-versus.json:97. The other session measured 6 of 6 backwards before, 0 after.
- Fix: publish the library. The other session's notes say it is built, not published, and that the maintainer said yes to publishing it with 0.7.0 (.scratch/p117/STATE.md lines 279 and 285). That is their record; I did not confirm it.
- Code half: the note text. AI half: it can still misread other warnings.
- Kind: M, size S.
- Files: none left.
- Seen on screen? NO.
- Deck check: try the new library on the Deck before publishing.

**The power range and its rule leak into game answers**
- Verdict: STILL REAL (by reading). The power note still goes with every Quick and Expert question, unless it is a troubleshooting or AI-connection question, which gets a "left out" sentence instead.
- A person notices: a game answer can end with "Hardware appendix ... TDP 3-15 watts".
- Cause: the AI copies its instructions. Where: py_modules/backend/prompts/ollama_prompts.py:793-837.
- What the two waiting commits do (6132f9c23, e99f77c38): when game notes go along and the question has no power word, nothing about power is sent. That is every way of answering except Strategy, which already sends none. The second commit widens the word list (cooler, charge, sluggish, unplugged, settings, graphics, "my Deck").
- Do they still fit? Yes by comparing files: the instruction files, stored instruction fingerprints and the new test file are untouched since their base. They should apply cleanly. I did not apply them or run tests.
- Why 5 of 30 lose the limits: a word list. These have game notes and no listed word: "My hands are sweating, Hades cooks this thing", "Can I get 45 out of DOOM Eternal?", "DOOM is a slideshow during arenas", "Skyrim input feels delayed", "What should I turn down to make Palworld playable?". On those the AI is told no range, and nothing about the block that makes the power suggestion button.
- Two more limits of the commits: a game with no notes can still leak. And the code already holds the button's number to 3 to 15 watts, so only the AI's written words depend on the note.
- Fix: two honest ways. (1) The waiting commits. (2) Keep what is sent as today and cut the copied sentences out of the answer when the question is not about power. I would take (2): no question loses its limits and games without notes are covered.
- Code half: (2) catches word-for-word copies for certain. AI half: a reworded copy gets through either way. The text being written live would need the same cut, or the sentence shows and then vanishes. No live cut for this exists today.
- Measure: (2) can be tested on saved leaking answers with no AI. For (1), usual PC check with long-answer questions, because the leak is rare: the saved before-runs of 55, 55 and 27 answers had 0 copies (ran a count). The headings test saw 8 of 55.
- Kind: J, size S to M.
- Files: (2) py_modules/backend/ask/ask_answer_cleanup.py, the live-text step, new test. (1) py_modules/backend/prompts/ollama_prompts.py, ask_topic_instructions.py, tests/test_power_note_with_game_notes.py.
- Seen on screen? NO.
- Deck check: tests are enough for (2).
- Watch out: the roadmap holds this until after the release candidate.

**Crash answers in one chat repeat each other**
- Verdict: STILL REAL (seen on the Deck: up to 51 words the same).
- A person notices: a second crash question gets much the same text.
- Cause: not proved. By reading, earlier answers go along when the new question names nothing new (ran on four crash questions: three name nothing), and crash questions also draw similar tips. Where: py_modules/backend/chats/chat_memory_service.py:258-325.
- To settle it: ask the six questions on the PC in one chat, then each in a new chat.
- Fix, if the chat memory is the cause: for a new crash question, send the earlier crash questions without their answers.
- Code half: what is remembered. AI half: the same tips will still give alike answers.
- Measure: usual PC check, new chains of 4 crash questions; longest run of shared words.
- Kind: J, size S.
- Files: that file; tests/test_chat_memory_service.py.
- Seen on screen? NO.
- Deck check: two crash questions in one chat.
- Watch out: "that didn't work" needs the earlier answer, and it is not in the "asks for more" words.

**"Where is the key?" was answered about the plugin's own screen**
- Verdict: STILL REAL (by reading; Deck picture).
- A person notices: the answer says you can see a word's meaning "by selecting the word Charm in the UI".
- Cause: the word-list note tells the AI those words can be tapped on screen, and the AI passes that on. Where: py_modules/backend/prompts/ollama_prompts.py:490-495; picture workshop:test-evidence/plan117-B4-KE-CARD-2.png.
- Fix: reword the note so it says nothing about screens or tapping.
- Code half: the screen talk is no longer sent. AI half: the vague answer ("the key is an idea, not an item") is its own.
- Measure: usual PC check, 20 new questions on games that have these words. Count mentions of tapping, selecting, definitions or the screen.
- Kind: M, size S.
- Files: that file; tests/test_ollama_prompts_glossary.py (holds today's wording).
- Seen on screen? NO.
- Deck check: one Hollow Knight question.

**Achievement answer says "from the model's own knowledge" though the fact came from Steam**
- Verdict: STILL REAL, but the line is there on purpose: without a note, the how-to is a guess.
- A person notices: "Defeat the Collector" came from Steam, yet the line under it says the answer is the AI's own.
- Cause: achievement answers reuse the ordinary "not in my notes" line. Where: py_modules/backend/ask/game_ai_request.py:602-603; wording in py_modules/backend/knowledge/kb_not_in_notes_notice.py:33.
- Fix: a separate line for achievements, for example "Not in my notes. Only what Steam says this asks for is certain." Or keep it as it is. I would take the new line.
- Code half: all of it. AI half: it repeated Steam's words although told not to.
- Kind: J (the maintainer's words), size M.
- Files: those two, py_modules/backend/knowledge/kb_notes_footers.py, src/features/knowledge-library/notesLineAboveCover.ts (lists the lines word for word), tests/test_kb_not_in_notes_notice.py.
- Seen on screen? YES.
- Deck check: press one missing achievement.

**Asked how to change the language or where the microphone is, you are sent to Steam's settings**
- Verdict: STILL REAL (by reading).
- A person notices: the steps given are Steam's, not bonsAI's.
- Cause: nothing sent says where bonsAI's own settings are. By reading the screen code: "Answer language" is under Settings, About. "Voice input" is its own section on Settings.
- Fix: a short "where things are" note, sent only for such questions. The other way is a fixed answer with no AI. I would take the note.
- Code half: spotting the question and sending the places. AI half: it may still mix in Steam steps. "Language" may mean the game's, so the note must cover both.
- Measure: usual PC check, 25 new questions, including game-language and in-game microphone ones.
- Kind: J, size M.
- Files: py_modules/backend/prompts/ask_topic_instructions.py, ollama_prompts.py, new test.
- Seen on screen? NO.
- Deck check: ask both once.
- Watch out: the "change settings by asking" step of this plan touches the same questions. One builder. The note goes stale if a setting moves, so a test should tie it to the settings search list.

**The heading over the notes still says "Local knowledge base"**
- Verdict: STILL REAL (by reading).
- A person notices: an answer can repeat a name that is nowhere on screen.
- Cause: the heading and end line sent with the notes. Where: py_modules/backend/knowledge/knowledge_base_cards.py:303-304; a second copy at py_modules/backend/prompts/ollama_prompts.py:432.
- Fix: rename both lines to "Game notes".
- Code half: the old words are no longer sent. AI half: it may repeat the new ones, which match the screen.
- Measure: the full PC answer test before and after (wrong facts must not rise), plus 20 new questions.
- Kind: M, size M (many tests and two stored recordings).
- Files: those two, py_modules/backend/knowledge/kb_followup_memory.py, scripts/kb/eval_kb_answers.py, docs/knowledge-base.md, tests.
- Seen on screen? NO.
- Deck check: tests and the PC run are enough.
- Watch out: the code also looks for the old words as a signal (ollama_prompts.py:740). Miss that spot and the "use the notes" order silently drops.

**Find 12: notes off, a place from another game, and no line saying it is not from the notes**
- Verdict: STILL REAL, but by design (by reading). Needs your call.
- A person notices: with notes off, nothing warns that the answer is from memory.
- Cause: none of the three lines can show when notes are off. Where: py_modules/backend/knowledge/knowledge_base_chips.py:180.
- Fix: leave it (the player turned notes off), or add a "game notes are off" line on game questions. I would ask before building.
- Code half: the line. AI half: the wrong place.
- Kind: J, size S.
- Files: kb_not_in_notes_notice.py, kb_notes_footers.py, notesLineAboveCover.ts, tests.
- Seen on screen? YES.
- Deck check: one game question with notes off.

**Find 13: beside God of War the waiting line said 8 to 9 s; it took 12 to 32**
- Verdict: STILL REAL (by reading).
- A person notices: the time shown is far too short beside a heavy game.
- Cause: past waits are filed only as "game" or "no game", so light and heavy games mix. Where: py_modules/backend/ask/answer_wait_times.py:58-59.
- Fix: file them per game and show no time for a game not yet seen.
- Code half: all of it. AI half: none.
- Kind: M, size S.
- Files: that file, py_modules/backend/ask/ollama_loading_line.py; tests/test_answer_wait_times.py.
- Seen on screen? NO (same words).
- Deck check: ask beside a light game, then a heavy one.

**Find 14: a question about another game gets the running game's boss**
- Verdict: STILL REAL (by reading; seen on build 6).
- A person notices: "the first troll in God of War" beside Hollow Knight is answered with Hollow Knight's first boss.
- Cause: the running game's notes are used. The only exception is for games without a story, so Hollow Knight does not qualify. God of War is not in the library and is left off the "other games" list on purpose. Where: py_modules/backend/spoilers/spoiler_title_profiles.py:230-249; py_modules/backend/knowledge/kb_other_game_named.py:16-18.
- Fix: when a question says "in <another game>", send none of the running game's notes, say which game is meant, and show "No notes for this game".
- Code half: the notes, the game named to the AI, the line. AI half: what it knows about God of War may be wrong.
- Measure: usual PC check, 30 new questions: half name another game, half name in-game things that sound like one.
- Kind: J, size M.
- Files: those two, py_modules/backend/ask/ask_turn_facts.py; tests/test_kb_other_game_named.py.
- Seen on screen? NO.
- Deck check: the troll question beside Hollow Knight.
- Watch out: the maintainer's locked rule is that the running game picks the notes. This needs their yes.

**Find 15: a 44-word answer is copied whole into the next two answers**
- Verdict: STILL REAL (seen on build 6).
- A person notices: a new question gets the old answer again.
- Cause: earlier answers go along when the new question names nothing ("who is the last one"), and this small AI copies them. Where: chat_memory_service.py:258-325.
- Fix: no sure one. Either ask again without the earlier answers when the new one is a copy (slower, and the copy is already on screen), or send less of a short earlier answer (unproven). I would test the second first.
- Code half: what is sent. AI half: the copying itself. No fix can promise it stops.
- Measure: usual PC check, new three-question chats; longest run of shared words.
- Kind: J, size M.
- Files: that file; tests/test_chat_memory_service.py.
- Seen on screen? NO.
- Deck check: one chain.

**Find 16: the kept note "nail only, never spells" was read, and the answer still says use the spell**
- Verdict: STILL REAL (seen).
- A person notices: their own note is ignored.
- Cause: the note is sent near the top with "never contradict them". The game notes, with spell tips, come after it. That this order is why is a likely reading, not proved. Where: ollama_prompts.py:782-791; py_modules/backend/notes/user_notes_service.py:241-244.
- Fix: after the game notes, add one line: the person's own notes win over these.
- Code half: that line. AI half: a small AI may still say "spell", and code cannot safely strip it.
- Measure: usual PC check, 10 new pairs of kept note and question that clash, plus 10 that do not.
- Kind: J, size S.
- Files: those two; tests/test_user_notes_in_ask.py (holds today's order).
- Seen on screen? NO.
- Deck check: the Gruz Mother question with the note.

**Find 17: swap space fell to 55 MB while the AI answered beside God of War**
- Verdict: CANNOT TELL. It is about memory, not about what the AI says.
- A person notices: nothing so far (no freeze).
- Cause: not found. I saw no code that watches swap.
- To settle it: on the Deck, read free swap with God of War alone, during an answer and a minute after.
- Fix: none until measured.
- Code half / AI half: not known.
- Kind: J, size unknown.
- Files: none yet.
- Seen on screen? NO.
- Deck check: the measurement above.

**(1) Share files, so one builder each**
- What is sent to the AI (ollama_prompts.py, ask_topic_instructions.py): "Where is the key?", heading, language/microphone, kept note, power range if way (1). Measure each change on its own.
- The lines under answers (kb_not_in_notes_notice.py, kb_notes_footers.py, notesLineAboveCover.ts): achievement, notes off.
- Chat memory (chat_memory_service.py, chat_memory_step.py): which of two, crash repeats, short answer copied.
- Notes search: mod crash, other game.
- Answer clean-up: backup step, power range if way (2).

**(2) Found on the way, on no list**
- "A mod broke my game" gets no troubleshooting tips at all (ran). py_modules/backend/knowledge/compat_topic_router.py:175-191.
- "Why does my modded Skyrim crash?" gets crash tips but no mod tips (ran). Same place. Best fixed with the mod-crash bug.

**(3) Not checked**
- No AI runs, no test suite, no Deck.
- The library search was not run, so the tip order for the mod crash is unproved.
- To test whether the waiting commits fit, I also tried one git dry-run merge. It changes no file, branch or commit, but can leave unused data inside git's store.
- All your listed entries and finds 12 to 17 are covered.

## Part 3. Asking, chats and suggestions

**"Hornet" does not match "Hornet in Greenpath"**
- Verdict: STILL REAL.
- A person notices: you ask about Hornet by name, yet the plugin still treats her note as one you never named, so it can stay hidden and her suggestion button never comes.
- Cause (ran): only the whole note title, or its end, counts as said. Where: py_modules/backend/spoilers/strategy_entity_extraction.py:254-271, strategy_spoiler_policy.py:50-55.
- Fix: for boss and enemy notes shaped "Name in Place", the name alone also counts, and the place alone stops counting.
- Kind: J, S.
- Files: the two above. Test: tests/test_asked_entity_extraction.py.
- Seen on screen? NO.
- Deck check: tests are enough.
- Watch out: naming somebody unlocks them (locked rule). 75 note titles contain " in ", many of them not a name plus a place.

**"Stuck" and "better" are taken for names**
- Verdict: STILL REAL.
- A person notices: in a story game, "how do I fight better?" is read as naming a boss called "better", so one spoiler guard is relaxed and the last boss is not carried into this question.
- Cause (ran): "better", "stuck", "still stuck" and "I'm stuck" are not in the not-a-name list. Where: strategy_entity_extraction.py:36-44; effect at strategy_spoiler_policy.py:117 and game_ai_request.py:259.
- Fix: refuse a catch made only of such everyday words.
- Kind: M, S.
- Files: strategy_entity_extraction.py. Test: tests/test_asked_entity_extraction.py.
- Seen on screen? NO.
- Deck check: tests are enough.

**"Watcher knights are destroying me" is read by Auto as an ordinary question**
- Verdict: STILL REAL.
- A person notices: Auto gives the short quick answer, not the step-by-step boss answer.
- Cause (ran): the boss words have no "destroying me". "Keeps killing me" is missed too. Where: py_modules/backend/ask/auto_mode_rules.py:415-422.
- Fix: count "destroying, killing, wrecking, crushing me" as a boss question.
- Kind: J (some of these are slang), S.
- Files: auto_mode_rules.py. Test: tests/test_auto_mode_rules.py.
- Seen on screen? NO (same screen, a different kind of answer).
- Deck check: tests are enough.
- Watch out: "the lag is killing me" must stay a trouble question.

**A second question that is refused or fails to send drops a waiting crash question**
- Verdict: STILL REAL.
- A person notices: the crash question and its card vanish, and nothing says so.
- Cause (by reading): the waiting question is taken away before the new one is accepted, and only a success puts it back. A Stop before acceptance loses it too. Where: src/features/ask/flow/useBonsaiAskOrchestration.ts:752 and :1028, heldLogQuestion.ts:113-121.
- Fix: on refusal or failure, hold the crash question again so its card returns (my pick). The other way is to keep it aside until the box is empty, using the waiting typed-words branch.
- Kind: J, S.
- Files: those two. Test: src/features/permissions/useLogQuestionCard.test.tsx.
- Seen on screen? YES (the card comes back).
- Deck check: tests are enough (a failed send is hard to force).

**Stop before any words hands the question back without its picture**
- Verdict: STILL REAL.
- A person notices: the words return to the box, the picture does not.
- Cause (by reading): Stop puts back words only; the picture was cleared when the question was accepted. Where: useBonsaiAskOrchestration.ts:658-665 and :759-763.
- Fix: hand back the remembered picture with the words, unless the box already has one.
- Kind: M, S.
- Files: useBonsaiAskOrchestration.ts. Test: src/features/answer/transcript/MainTabChatTranscript.retryKeepsBox.test.tsx.
- Seen on screen? YES (the existing picture strip returns).
- Deck check: attach a picture, ask, Stop at once; words and picture are both back.

**Two small leftovers of the second opinion on the answer plan and saved answers**
- Verdict: STILL REAL, both.
- A person notices: nothing known.
- Cause (by reading): Auto keeps mode and kind in two lists where one would do (py_modules/backend/ask/auto_mode_join.py:59-61). Strategy and Expert short follow-ups also get the last question and a cut copy of the last answer, on top of the normal chat memory (game_ai_request.py:265-276 and :668-677).
- Fix: merge the two lists. For the second path, measure answers without it before removing it, or leave it.
- Kind: M for the first, J for the second; S.
- Files: those two. Tests: tests/test_auto_mode_join.py, test_game_ai_request_followup_finishes.py.
- Seen on screen? NO.
- Deck check: tests are enough.
- Watch out: the second path is a measured feature that is on by default.

**Five small gaps in telling a Deck question from a game question**
- Verdict: STILL REAL, all five.
- A person notices: "My Deck runs hot" gets no heat notes; "the game stutters" is not treated as a speed question; "save power for the boss" gets battery settings; a very short game answer can show a wattage; "my deck" in a card game can count as the Steam Deck.
- Cause (ran): five separate word rules. Where: heat, compat_topic_router.py:406-440; stutters, tdp_intent.py:180; save power, ask_topic_instructions.py:48-76; short answer, tdp_intent.py:216-222; my deck, tdp_intent.py:103-106.
- Fix: one small change per rule. "Stutters" is mechanical; the other four need a choice.
- Kind: J, M.
- Files: py_modules/backend/knowledge/compat_topic_router.py, power/tdp_intent.py, prompts/ask_topic_instructions.py. Tests: tests/test_compat_topic_router.py, test_tdp_suggestion_needs_power_talk.py.
- Seen on screen? YES, only for the wattage on short answers.
- Deck check: tests are enough.
- Watch out: test_compat_topic_router.py:167 holds that "my deck gets really hot" gets nothing. The last note said leave the card-game case alone.

**A boss named in the chat you came from still counts after a chat change**
- Verdict: STILL REAL.
- A person notices: in a new or other chat, a suggestion button can name a boss you only named in the previous chat.
- Cause (by reading): the buttons read the chat last asked in, not the open one. They are also kept per game and not asked for again on a chat change. Where: py_modules/backend/knowledge/rag_corpus_rpc.py:317-328, src/features/preset-carousel/useSuggestedPromptChips.ts:98-145.
- Fix: send the open chat with the request, and ask again when the chat changes.
- Kind: M, M.
- Files: those two, sessionRagChipCandidates.ts, main.py. Tests: tests/test_session_rag_chip_candidates_rpc.py, useSuggestedPromptChips.test.ts.
- Seen on screen? YES (other buttons show; no drawing needed).
- Deck check: name a boss, open a new chat, watch the buttons.

**A strategy choice does not keep the question's picture, and sends one that is in the box now**
- Verdict: STILL REAL.
- A person notices: pressing a choice sends whatever picture is in the box, not the one the question had. Beside typed words it can go out twice.
- Cause (by reading): the choice button names no pictures, so the box's picture is used. "Explain" on a tapped word does the same. Where: src/features/strategy/useStrategyBranchActions.ts:127, useBonsaiAskOrchestration.ts:852.
- Fix: send the original question's pictures and leave the box alone.
- Kind: J, S.
- Files: those two, GlossaryTermChip.tsx. Test: MainTabChatTranscript.retryKeepsBox.test.tsx.
- Seen on screen? YES (what a press does).
- Deck check: press a choice with a new picture in the box; it stays there.
- Watch out: a test at line 516 of that file holds today's rule that a picture alone in the box goes with a choice button and leaves.

**The low-memory warning adds nothing for a picture**
- Verdict: STILL REAL in the code. Whether it matters CANNOT TELL until measured.
- A person notices: a picture question may load without a warning although it needs more memory.
- Cause (by reading): the memory needed is worked out from the model alone. Where: py_modules/backend/ollama/ollama_memory_guard.py:286, ask/ollama_ask_service.py:342.
- Fix: first measure memory for a picture question, cold and loaded; then add that amount.
- Kind: J, S.
- Files: those two. Test: tests/test_ollama_memory_guard.py.
- Seen on screen? NO (the warning just comes more often).
- Deck check: the measurement itself, beside a game.

**The same words asked again without a picture can send an older question's picture**
- Verdict: STILL REAL.
- A person notices: the round arrow or "Tell me more" can send a picture from another question.
- Cause (by reading): "had no picture" and "picture unknown" look the same, so the plugin searches by the words. Its memory of the last question is not cleared on a chat change. So the same words asked with a picture in one chat can send it from another. Where: picturesAskedWith.ts:28-33, useBonsaiAskOrchestration.ts:284 and :710-711, chatSlotTurns.ts:112, applyBackgroundStatus.ts:544, useDidItWork.tsx:107.
- Fix: record "no picture" as an empty list everywhere, and clear the last-question memory on a chat change.
- Kind: M, S.
- Files: those, plus useAskSessionSnapshotActions.ts. Test: MainTabChatTranscript.askAgainPicture.test.tsx.
- Seen on screen? NO.
- Deck check: tests are enough.

**Buttons that fill the question box write over typed words**
- Verdict: STILL REAL on 4db30ed26. The fix ed7167d48 is close but does not go in as it is.
- A person notices: a half-written question is gone after a suggestion, "Too long", "Enter your own" or the original-question button.
- Cause (by reading): each writes straight into the box. Where: useReplyFeedbackChips.ts:208, presetChipButton.tsx:454, presetDecodeChipButton.tsx:92, MainTabPresetRow.tsx:324, useStrategyBranchActions.ts:86, src/index.tsx:892. The commit covers all of them.
- Missing (ran): (1) it does not apply cleanly; one import line clashes in useStrategyBranchActions.ts, all else applies. (2) It adds one step to the Ask code without updating the recorded order in tests/contracts/ask-hook-order.json, so that test fails. (3) No roadmap, test-plan or changelog line, and no Deck row.
- One small hole (by reading): a new picture attached after the button press can be replaced when the kept picture comes back.
- Kind: M, L (already written).
- Files: 14, mainly the new ask/flow/questionBox.ts. Test: typedWordsKept.test.tsx (in the commit).
- Seen on screen? YES (words return to the box).
- Deck check: type, press a suggestion, send; the typed words are back.

**Of two crash questions one after the other, only one is kept**
- Verdict: STILL REAL.
- A person notices: the first goes back into the box and the second takes the card. B on that card, or a chat change, then drops the second.
- Cause (by reading): a waiting question is thrown away if the box has any words, even words the plugin itself put there. Where: heldLogQuestion.ts:113-121.
- Fix: keep the words in the box aside and put the second back, using the typed-words branch. That branch already cures only the "Allow could not be saved" case.
- Kind: J, S (after ed7167d48).
- Files: heldLogQuestion.ts. Test: useLogQuestionCard.test.tsx.
- Seen on screen? YES.
- Deck check: two crash questions, then B; neither is lost.

**"Hollow Knight closed by itself, why?" is not seen as a crash question**
- Verdict: STILL REAL on 4db30ed26 (the Deck saw it too). The fix e932abc26 applies cleanly (ran).
- A person notices: no card comes and no log is read.
- Cause (by reading): the rule knows no "by itself" or "threw me out". Where: py_modules/backend/ask/log_question_rule.py:199-243.
- Missing "no" cases (ran): the new rule wrongly takes "the guard kicked me back into the library", "music stopped for no reason", "voice chat stopped out of nowhere", "rumble stopped for no reason", "autosave stopped on its own", "combat ended out of nowhere", "the cutscene ended for no reason", "Link stops for no reason when I hold the shield", "Kratos threw me out", "Yoshi spits me out", "Sans dumped me out".
- Fix: add these as "no" cases and narrow: "stopped" and "ended" only for the game or "it"; a named thrower only when Steam, desktop, library or the game is said.
- Also missing: roadmap, test-plan and changelog lines.
- Kind: J, M.
- Files: log_question_rule.py. Tests: tests/test_log_question_rule.py, fixtures/log_question_lists.json.
- Seen on screen? YES (the card shows for more questions).
- Deck check: ask the roadmap sentence beside a game; the card comes.

**"What else can I try?" about a game that is not running loses that exchange**
- Verdict: STILL REAL, and wider than the title.
- A person notices: with another game running, the follow-up does not know the last answer. "Why?" and "go on" do the same.
- Cause (ran): a follow-up naming no game is judged as being about the running game. Where: py_modules/backend/chats/chat_memory_service.py:290 and :314.
- Fix: a question that only points back takes the game of the question before it.
- Kind: J, S.
- Files: chat_memory_service.py. Test: tests/test_chat_memory_running_game.py.
- Seen on screen? NO.
- Deck check: tests are enough.
- Watch out: "how do I dodge in this game" must still mean the running game; that file holds it.

**A summed-up chat still hands its summary to the AI after you change game**
- Verdict: STILL REAL.
- A person notices: an answer about the new game can carry things from the old one.
- Cause (ran): the summary always goes in, under words saying "same game". Where: chat_memory_service.py:582 (no game check).
- Fix: save which games a summary covers, and leave it out when the new game is none of them. Old summaries stay as today.
- Kind: J, M.
- Files: chat_memory_service.py and the code that saves the summary. Test: test_chat_memory_running_game.py.
- Seen on screen? NO.
- Deck check: tests are enough.
- Watch out: the test at line 178 forbids looking up games in already summed-up turns, so record the game when summing up.

**The highlight takes 1.65 to 1.89 s to return after the rename box, and a Down in that time does nothing**
- Verdict: STILL REAL as last measured (24 December). Not measured since.
- A person notices: the highlight sits on the tab heading for nearly two seconds; pressing Down leaves it there.
- Cause (by reading, partly): the chat's name is drawn again only after the chats are re-read, and any press ends the return. How the time splits was not measured. Where: src/features/chats/title/useChatTitlePublisher.ts, src/shared/dpad/modalReturnFocusRegistry.ts:128-131 and :236.
- Fix: draw the name at once from a copy kept while the panel redraws.
- Kind: J, M.
- Files: chatTitleStore.ts, useChatTitlePublisher.ts. Tests: chatsMenuBoxReturn.test.tsx.
- Seen on screen? YES (timing only).
- Deck check: time from box closed to highlight on the name, three times.

**With the game notes off, changed game and back on, the old game's note buttons may show**
- Verdict: STILL REAL.
- A person notices: after switching the notes back on, buttons for the previous game can turn up until the next answer.
- Cause (by reading): with notes off, the game change never clears the old button list, and switching back on does not fetch a new one. Where: useSuggestedPromptChips.ts:171-174.
- Fix: empty the list on that path, and fetch again when notes come back on.
- Kind: M, S.
- Files: useSuggestedPromptChips.ts. Test: useSuggestedPromptChips.test.ts.
- Seen on screen? NO new drawing.
- Deck check: tests are enough.

**After you name somebody from a story, a "How do I beat ...?" button can give something away**
- Verdict: STILL REAL. It waits for the maintainer's choice.
- A person notices: after "Who is Wheatley?", a button asks "How do I beat Wheatley?", which gives away a turn of the story.
- Cause (by reading): naming somebody allows the button, and boss buttons always say "beat". Where: py_modules/backend/knowledge/knowledge_base_chips.py:283-284, chip_name_rule.py:64-68.
- Fix: (a) where names are hidden, say "What should I know about X?" (my pick); (b) only for the few notes the library marks as coming late.
- Kind: J, S.
- Files: knowledge_base_chips.py. Test: tests/test_chip_names_story_games.py.
- Seen on screen? YES, draw first.
- Deck check: ask who Wheatley is with Portal 2 running; read the button.
- Watch out: naming somebody unlocking the name is a locked rule.

**With a voice recording still running, "Tell me more" or the round arrow highlights late**
- Verdict: STILL REAL by reading. What the Deck showed is not written down.
- A person notices: after the press the highlight can be missing until the answer ends.
- Cause (by reading): the highlight moves to the box at once, but the send waits for the last spoken words. When it then starts, it takes the highlight off the box. Where: tellMeMore.ts:57-61, buildTurnHeaderElement.tsx:356-359, src/features/voice/useVoiceAskWithReadAloud.ts:90-106.
- Fix: place the highlight after the send has really started.
- Kind: J, S.
- Files: those three or useBonsaiAskOrchestration.ts. Test: a new one beside tellMeMore.ts.
- Seen on screen? YES (highlight only).
- Deck check: start the microphone, press "Tell me more", read where the highlight is each second.

**Find 21: "How do I make it think" still shows although thinking is switched on only from the Developer tab**
- Verdict: STILL REAL.
- A person notices: a suggestion asks about something an ordinary user cannot do.
- Cause (by reading): it is still in the fixed list. Where: src/features/preset-carousel/presets.ts:243.
- Fix: remove it.
- Kind: M, S.
- Files: presets.ts. Tests: presets.oldNames.test.ts:24 and presets.test.ts:50 name the sentence.
- Seen on screen? YES (one suggestion gone; no drawing needed).
- Deck check: tests are enough.

**Do the picture bugs share one cure?**
- Three do, partly: Stop, the strategy choice and the older picture. The shared rule is that every question carries its own pictures ("none" written as none), and a button never takes the one in the box. Each still needs its own few lines. Give them to one builder.
- The low-memory one is separate. It is a memory sum, and needs a Deck measurement first.

**(1) Which to build together**
- One builder, in this order: typed words (the branch), two crash questions, refused second question, Stop picture, strategy choice, older picture, voice highlight. They share useBonsaiAskOrchestration.ts, heldLogQuestion.ts and useStrategyBranchActions.ts.
- Hornet with "stuck/better" (and new find 1).
- "What else" with the summary (chat_memory_service.py).
- The notes-off list, the boss named in another chat, the "beat" button, find 21 (and new find 2): suggestion buttons.
- Watcher knights with "closed by itself": different files, same kind of word work.
- Alone: Deck-or-game gaps, the two leftovers, low memory, rename highlight.

**(2) Found on the way, on no list**
1. A place name counts as naming a boss: "where do I go in Greenpath?" unlocks Hornet (ran). strategy_entity_extraction.py:254-271.
2. The suggestion "How do I enable token streaming?" shows, but I found no such switch (by reading). presets.ts:250.
3. A question turned away as "busy" is still cleared from the box (by reading). useBonsaiAskOrchestration.ts:1028 runs before the busy check at :1090.
4. A choice button, and the round arrow on the newest finished answer, do not stop a running voice recording first (by reading). useBonsaiAskOrchestration.ts:1148 and :1152, against src/index.tsx:849.

**(3) What I could not check**
- No test set, build or Deck run, including the two branches' own tests. "Ran" means small snippets on the Python code, a dry-run apply of both commits, and the recorded-order comparison.
- Screen-side causes are by reading only.
- Not settled: where the rename delay goes, what the voice highlight looked like, what a picture costs in memory, and which path the auditor saw for the older picture.

Paths are inside  (a bare file name is the one already named or the only one of that name under src/ or py_modules/backend/).

## Part 4. The highlight

**R1. After one round of every tab nothing held the highlight on Main**
- Verdict: CANNOT TELL. Seen once; a repeat of the round after a reload showed the highlight every time.
- A person notices: back on the main tab nothing is highlighted until one press Down.
- Proof: the Deck saw the fault (`plan117-B3-OPEN.json`). Cause NOT found. Later round: `plan117-B4-RING-BESIDE-GAME.json`.
- Cause: not found. By reading, bonsAI places no highlight on Main after an LB/RB switch; it leaves that to Steam.
- Where: `src/features/folded-tabs/foldedTabArrival.ts` (only folded tabs), `src/features/ask/bar/useAskBarInitialRingClaim.ts`.
- Fix: none yet. If it repeats, put the highlight on the question box when Main arrives with nothing lit.
- Kind: J, S. Test: new, beside the arrival file.
- Seen on screen: NO.
- Read first: right after a plugin load, do one full round, five times, and log where the highlight is at each arrival on Main.
- Deck check: the same walk.

**R2. An answer that finishes while you are on another tab loses your place**
- Verdict: STILL REAL.
- A person notices: you leave mid-answer, come back after it finished, and you are not where you were; a long answer is probably folded.
- Proof: only read in the code.
- Cause (by reading): the saved place is filed under the name "the answer being written". The finished answer has a new name, so nothing matches. The fold rule then also sees no saved place and may fold it.
- Where: `src/features/answer/bubble/answerBubbleReturn.ts:93`, `src/features/answer/fold/useAnswerFold.ts:73`.
- Fix: when the writing answer becomes a saved one, move the saved place to the new name.
- Kind: M, S. Test: `src/features/answer/transcript/MainTabChatTranscript.readingPlace.test.tsx`.
- Seen on screen: NO.
- Read first: highlight on a middle part while it writes, LB, wait for the end, RB; record highlight, page position, folded or not.
- Deck check: same steps, same part comes back.

**R3. Left from the question while an answer is on its way leaves bonsAI**
- Verdict: STILL REAL.
- A person notices: one Left jumps out to Steam's side bar.
- Proof: the Deck saw it twice (`plan117-B3-FO-RETRY.json`, `plan117-C6-FO-RETRY.json`). Cause read in the code, and plain enough.
- Cause (by reading): the round arrow is greyed then, so Left is handed to Steam.
- Where: `src/features/answer/transcript/buildTurnHeaderElement.tsx:345`.
- Fix: two ways. (a) Hold Left like other dead ends; the third Left still goes to Steam. (b) Let Left land on the greyed arrow. I would take (a).
- Kind: J, S. Test: `buildTurnHeaderElement.test.tsx`.
- Seen on screen: YES (what Left does).
- Read first: none needed.
- Deck check: two Lefts stay, the third leaves.
- Watch out: that test (around line 177) asks for today's behaviour.

**R4. The mode menu and paperclip menu could lose the highlight if placed late**
- Verdict: STILL REAL for the paperclip menu only. Mode menu ALREADY FIXED (`1463b696c`).
- A person notices: the paperclip menu opens but the highlight stays on the paperclip, and Down does nothing.
- Proof: only read in the code.
- Cause (by reading): the first row is asked for the highlight one frame after opening, maybe while still hidden. With focus lost (the highlight moves but the page is no longer told), that way of asking cannot move it at all. Down from the paperclip asks the same way and swallows the press.
- Where: `src/features/ask/bar/MainTabAttachMenuPopover.tsx:123-134`, `MainTabUnifiedAskBar.tsx:608`.
- Fix: copy the mode menu's cure: wait until placed, and move by Steam's own move.
- Kind: M, M. Test: `MainTabAttachMenuPopover.test.tsx` plus a lost-focus one like `MainTabAskModeMenuPopover.ring.test.tsx`.
- Seen on screen: NO.
- Read first: with focus lost, open the paperclip menu and press Down; record highlight and the plugin log.
- Deck check: the same, with and without focus.

**R5. Two places where landing on a suggestion can still move the answer**
- Verdict: first place ALREADY FIXED (`964781f08`). Second (29 points, Deck's own screen) CANNOT TELL.
- A person notices: the answer shifts a little as the highlight reaches a suggestion.
- Proof: the 25 December reading (`plan117-N-29-POINTS.json`) did NOT set up this case. Its picture shows an empty box, no screenshot, a folded answer. It measured a 107 point move into the answer, not onto a suggestion.
- Cause: not found. The fix's author thought it is likely Steam's own scroll.
- Fix: none until measured.
- Kind: J, unknown.
- Read first: Deck's own screen, box at full height with a screenshot attached, Up onto a suggestion, page position every frame.
- Deck check: the same.

**R6. With focus lost, a short hint and "tap to hide" may be skipped**
- Verdict: PARTIAL. Underlined words are stops; Up from Helpful is fixed (`a7f375823`). Short hint: STILL REAL. Shut covers and "tap to hide": CANNOT TELL.
- A person notices: landing on an underlined word shows no hint; a spoiler cover may be jumped over.
- Proof: words as stops proved (`plan114-B7-LW-WORD-2.json`). The rest only read. `plan114-B7E-LW2-NO-JUMP.json` walked a cover only WITH focus.
- Cause (by reading): the hint opens only when the page is told of the highlight. Covers have no handle of their own for Steam's move, so bonsAI's step onto one gives up and Steam moves by itself. Where Steam then goes is unknown.
- Where: `src/features/glossary/GlossaryTermChip.tsx:292-297`; `src/features/answer/markdown/MainTabBonsaiAiMarkdownChunk.tsx:501` and `:574`.
- Fix: hint: also listen to Steam's own call (group A). Covers: give each its own handle, as words have (group B).
- Kind: M, S each. Test: `GlossaryTermChip.test.tsx`, `MainTabChatTranscript.spoilerCover.test.tsx`.
- Seen on screen: NO.
- Read first: with focus lost, walk Down and Up past a shut cover and an opened one, and note every stop.
- Deck check: same walk, plus the hint showing.

**R7. After Cancel on the download bar in a reopened panel, the highlight goes to "All games"**
- Verdict: STILL REAL.
- A person notices: after Cancel you are at the top of Search, not where you were.
- Proof: the Deck saw it (`plan114-B5-V3-CANCEL-ON-THE-BAR.json`). Cause read in the code.
- Cause (by reading): the way back belongs to the Search tab as it was first drawn. After reopening, that drawing is gone, so the fallback is the first control.
- Where: `src/features/downloads/JobBar.tsx:67`, `src/features/search-tab/useSearchNav.ts:148` and `:181`.
- Fix: remember row and column outside the tab.
- Kind: M, S. Test: `SearchTab.jobBar.test.tsx`.
- Seen on screen: NO (restores the normal way back).
- Deck check: the same reopen and Cancel.

**R8. Left on a question row of the Session panel leaves to Steam's side column**
- Verdict: STILL REAL. NOT a lost-focus bug: it happens with focus too.
- A person notices: one Left jumps out of bonsAI; Right comes back.
- Proof: the Deck saw it (`plan114-B7E-LW2-NO-JUMP.json`; `plan114-B7-LP-NORMAL.json` shows the same from "Sum up" and "What the AI remembers"). Cause read.
- Cause (by reading): none of these three say anything about Left.
- Where: `src/features/answer/details/SessionContextStrip.tsx:295-330`, `src/features/chats/sum-up/sumUpDirectionHandlers.ts:24`, `SessionSumUpSection.tsx:399`.
- Fix: hold Left on all three, third Left leaves, as elsewhere.
- Kind: M, S. Test: `MainTabChatTranscript.sessionPanelLostFocus.test.tsx` or `ContextChipLadder.sessionWalk.test.tsx`.
- Seen on screen: YES (what Left does).
- Deck check: two Lefts stay on each of the three.

**R9. The hand-over to a whole answer can silently do nothing after some redraws**
- Verdict: CANNOT TELL on a real Deck. The weakness is still in the code.
- A person notices: one press does nothing.
- Proof: tests only.
- Cause (by reading): each redraw makes a new empty handle for the answer. Whether Steam fills the new one again is unknown.
- Where: `src/features/answer/bubble/buildAnswerBubbleElement.tsx:434-437`.
- Fix: keep one lasting handle per answer, as the question text does. Cheap and safe even if Steam does refill.
- Kind: M, S. Test: `src/shared/dpad/answerBubbleElRegistry.test.ts`.
- Seen on screen: NO.
- Read first: a temporary log line when the handle is empty at a hand-over; redraw an answer, press Up onto it.
- Deck check: no empty-handle line.

**R10. With focus lost, a slider's knob shows no highlight**
- Verdict: STILL REAL.
- A person notices: the highlight vanishes on a slider.
- Proof: only read.
- Cause (by reading): Steam's frame is switched off on the knob, and the knob's own frame turns on only when the page is told.
- Where: `src/features/ai-connection/DeckFocusSlider.tsx:217` and `:464`, `SettingsTabConnectionTimeoutSlider.tsx:316` and `:333`.
- Fix: group A, both on and off.
- Kind: M, S. Test: `DeckFocusSlider.ring.test.tsx`.
- Seen on screen: NO (the usual frame returns).
- Read first: the group A reading below.
- Deck check: picture of each knob with focus lost.
- Watch out: "editing" (green) is also cleared only by the page's call.

**R11. With focus lost, other tabs jump in Steam's big steps**
- Verdict: CANNOT TELL whether it is worse than normal.
- A person notices: the page jumps instead of sliding.
- Proof: one jump of 237 points measured with focus lost (`plan114-B7G-HS-WORDS-LOST-2.json`). With focus, the same press also moved 237 in one write (`plan114-B7G-HS-JUMP-SETTINGS.json`); only the drawn slide differs, as far as I can read.
- Cause (by reading): on purpose, bonsAI leaves the page to Steam here. Moving it too made the page jump there and back.
- Where: `src/shared/dpad/useTabBodyFocusScroll.ts:309-316` and `:494`.
- Fix: group A will NOT cure it: Steam is already scrolling when it tells anyone. Two ways: accept it, or make every tab stop a hop bonsAI makes itself. I would accept it unless the reading shows much bigger jumps.
- Kind: J, L. Test: `useTabBodyFocusScroll.lostFocus.test.tsx`.
- Seen on screen: YES (how the page moves).
- Read first: walk Settings and the AI tab top to bottom and back, with and without focus, and record every page move.
- Deck check: the same walk.
- Watch out: do not bring back the jump there and back (`plan114-B7G-HS-JUMP.json`).

**R12. With focus lost, "Show reasoning" can land behind the question box**
- Verdict: STILL REAL for the OPENED reasoning block. The closed line looks covered already (`18773e020`, by reading).
- A person notices: the reasoning you stepped into sits partly behind the question box.
- Proof: only read.
- Cause (by reading): the block places itself only when the page is told, and the general "lift it clear of the box" step skips it on purpose.
- Where: `src/features/answer/reasoning/buildReasoningFoldElement.tsx:220`, `src/shared/dpad/useDockClearanceOnFocus.ts:207`.
- Fix: group A on the block.
- Kind: M, S. Test: `reasoningLine.lostFocus.test.tsx`.
- Seen on screen: NO.
- Read first: focus lost, open reasoning, enter from above and from below; record the block's edges and the box's top.
- Deck check: the same.
- Watch out: with focus both calls arrive; placing twice must not move the page twice.

**R13. With focus lost, the reason under "Sum up" stays hidden**
- Verdict: STILL REAL.
- A person notices: "Sum up" is grey and the line saying why is out of sight.
- Proof: only read. `plan114-B7-LP-LOST.json` shows the stops work; it did not look at this line.
- Cause (by reading): scrolling the reason into view waits for the page to be told. The summary card below has the same wait.
- Where: `src/features/chats/sum-up/SessionSumUpSection.tsx:364` and `:399`.
- Fix: group A.
- Kind: M, S. Test: `SessionSumUpSection.deckPlace.test.tsx`.
- Seen on screen: NO.
- Read first: focus lost, chat too short to sum up, Down onto the button; picture.
- Deck check: the same.

**R14. A second fast press after the round arrow or "Tell me more" may open the keyboard**
- Verdict: STILL REAL.
- A person notices: a double press brings up the keyboard.
- Proof: the Deck saw it for "Tell me more" (`plan117-C4-MORE.json`) and the stuck-step card (`plan117-C5-WORK-STUCK.json`). The round arrow is only read.
- Cause (by reading): the first press moves the highlight to the question box, and the second press is A on the box.
- Where: `buildTurnHeaderElement.tsx:356-358`, `tellMeMore.ts:60` (both in `src/features/answer/transcript/`), `src/features/strategy/useDidItWork.tsx:109`.
- Fix: two ways. (a) The box ignores A for half a second after bonsAI moves the highlight there. (b) Send the highlight to Stop. I would take (a): the lit box was asked for and has passed.
- Kind: J, M. Test: new, beside `MainTabUnifiedAskBar.tsx`.
- Seen on screen: YES (what a press does).
- Read first: can bonsAI swallow A on Steam's text field at all? Log both presses.
- Deck check: two presses 0.15 s apart, no keyboard; one A half a second later still opens it.

**R15. On Search, "Use the game notes" lands on the section line, not the switch**
- Verdict: STILL REAL, and wider than filed (see N1).
- A person notices: one more press Down is needed to reach the switch.
- Proof: the Deck saw it (`plan117-B4-NAMES-SEARCH.json`). Cause read in the code.
- Cause (by reading): the switch never hands Steam a handle for Search to use, so the fallback is the section line.
- Where: `src/features/knowledge-library/KnowledgeBaseSection.tsx:852`, `src/features/search-tab/bonsaiSettingJump.ts:147`.
- Fix: give the switch its handle, and do the other rows in the same pass.
- Kind: M, S (M for all). Test: `SearchTab.bonsaiJump.test.tsx`.
- Seen on screen: YES (where the highlight lands).
- Deck check: search each name, A, highlight on the control.

**F6. Coming back to Main draws the start of the answer, then its end, then the right place**
- Verdict: STILL REAL.
- A person notices: two flashes (about a third of a second) on each return.
- Proof: the Deck saw it, 3 of 3 (`plan117-C5-PLACE-2.json`). Cause only partly read.
- Cause (by reading): bonsAI puts the page back only after Steam gives the answer the highlight. Before that it is drawn at the top, and Steam then scrolls to the end.
- Where: `src/features/answer/bubble/answerBubbleReturn.ts:91-107`.
- Fix: two ways: set the page before the first drawing, or hide the chat until it is placed. I would try the first.
- Kind: J, M. Test: `MainTabChatTranscript.menuAndBack.test.tsx`.
- Seen on screen: YES (how the return looks).
- Read first: each frame on return: page position and what holds the highlight, to see whether Steam's jump to the end still happens if the page starts right.
- Deck check: film a return; one picture, no flashes.

**F9. While an answer is written the page steps back once or twice**
- Verdict: STILL REAL at the last reading (build 6).
- A person notices: the text twitches backwards while being read.
- Proof: the Deck saw it (`plan117-C5-FOLD-FINISH.json`, `plan117-C6-FO-RETRY.json`).
- Cause: the larger one (30 points for 1.8 s) came with finished words vanishing behind "Code block incoming...", which is find 3, not in my list. The small ones (15 to 31 points, answer not shorter): cause NOT found.
- Fix: find 3 first, then measure again.
- Kind: J, unknown.
- Seen on screen: NO.
- Read first: each frame while writing: page position, page height, and which line above the answer comes or goes.
- Deck check: the same trace with no step back.

**F10. Up from the question box enters "Which step goes wrong?" at the first step**
- Verdict: STILL REAL.
- A person notices: coming from below, you land at the far end of the list; Up again leaves the card.
- Proof: the Deck saw it (`plan117-C5-WORK-STUCK.json`). Cause read.
- Cause (by reading): the card has one way in for every direction, its first button.
- Where: `src/features/answer/transcript/ChatEndSlot.tsx:72`, `src/features/strategy/useDidItWork.tsx:154`.
- Fix: a second way in from below, onto the last button.
- Kind: M, S. Test: `ChatEndSlot.test.tsx`, `useDidItWork.test.tsx`.
- Seen on screen: YES.
- Deck check: card up, Up from the box lands on the bottom button.
- Watch out: the card arriving, and Down from above, must still start at step 1. The last button is "Something else".

**F11. After B in that card the highlight is on "I beat ...", not "Still stuck"**
- Verdict: STILL REAL.
- A person notices: you backed out and are on the other button.
- Proof: the Deck saw it (same file). Cause read.
- Cause (by reading): the card vanishes, the general "hand the highlight on" rule enters the two-button row, and Steam enters it on the left.
- Where: `useDidItWork.tsx:155`, `ChatEndSlot.tsx:58`, `src/features/preset-carousel/SuggestionPairChips.tsx`.
- Fix: remember that B came from "Still stuck" and move there when the buttons return.
- Kind: M, S. Test: `useDidItWork.test.tsx`.
- Seen on screen: YES.
- Deck check: A, B, highlight on "Still stuck", with and without focus.

**F18. After Ask with focus lost, Down goes to the paperclip**
- Verdict: STILL REAL.
- A person notices: one Down does not reach Stop.
- Proof: the Deck saw it (`plan117-C4-MORE.json`, `plan117-C4-MORE-FOCUS-LOST-COMPARE.json` where it landed on grey Ask, `plan117-C5-CHOICE-LIT.json`). Cause read in the code, not yet confirmed by the log.
- Cause (by reading): the hop to Stop is the one hop in that row that never tries Steam's own move first. It gives up, and Steam picks a button itself. Stop already has the handle needed.
- Where: `src/features/ask/bar/useMainTabAskBarFocus.ts:226-236`.
- Fix: try Steam's move first, as the paperclip hop does. About two lines. It also covers Left from Ask and X to the microphone.
- Kind: M, S. Test: `MainTabUnifiedAskBar.lostFocus.test.tsx`.
- Seen on screen: NO.
- Read first: after that Down, read the plugin log. Expect a line saying the hop to mic-or-Stop was not followed.
- Deck check: one Down reaches Stop.
- Watch out: the test at line 243 asks for today's behaviour, and pretends Steam then goes to Stop. The Deck shows it does not.

**F22. After a language change the highlight is not where it was**
- Verdict: STILL REAL.
- A person notices: the highlight jumps to the Settings tab at the top.
- Proof: the Deck saw it, 2 of 2 (`plan117-C4-TABS-LANGUAGE.json`). Cause read.
- Cause (by reading): closing Steam's list redraws the screen, and nothing asks for the highlight to return to the language row. The row already has a handle.
- Where: `src/features/about/ReplyLanguagePicker.tsx:101-112`, `src/index.tsx:990`.
- Fix: note the pick, and when the row is redrawn move the highlight onto it.
- Kind: M, S. Test: `AboutReplyLanguage.savedAfterPick.test.tsx`.
- Seen on screen: NO (returns to where you were).
- Deck check: pick a language, and also close the list with B.

**F24. The Accent menu moves the page to its top and starts on Light although Default is chosen**
- Verdict: STILL REAL.
- A person notices: the page jumps, and the highlight is not on your setting.
- Proof: the Deck saw both (`plan117-N-PICKER-ACCENT.json`).
- Cause (by reading): the menu always asks for its first row. The page jump: cause NOT found.
- Where: `src/features/characters/SettingsTabAccentIntensityMenuPopover.tsx:85`.
- Fix: start on the chosen row, as the mode menu now does. Measure the jump separately.
- Kind: M, S (the jump J). Test: `src/features/settings/SettingsTab.accentMenuRing.test.tsx`.
- Seen on screen: YES.
- Read first (jump only): page position each frame as the menu opens.
- Deck check: open with Default chosen.

**F25. After a stop, a fast second press opens the keyboard at "Still stuck"**
- Verdict: STILL REAL. Same cause as R14; fix them together.
- A person notices: the keyboard pops up.
- Proof: the only reading I found is the stuck-step card (`plan117-C5-WORK-STUCK.json`). I found none that involves the Stop button.
- Cause, fix, files, checks: as R14.
- Kind: J, with R14.
- Seen on screen: YES.

### Grouping the lost-focus ones

**Group A, one shared cure: also listen to Steam's own "the highlight is here" call.** R10 (slider), R12 (reasoning block), R13 (Sum up reason and card), R6's short hint.
- One reading first, for all four: the chat's name was built this way (`048d4ae13`), and that commit says it was never looked at on the Deck. I found no reading that shows Steam's call arriving with focus lost. Lose focus, walk onto the chat name. White frame shows: build all four.

**Group B, different cure: the highlight must be moved by Steam's own move.** F18 (Stop), R4 (paperclip menu), R6's covers and "tap to hide", R9 (lasting handle), N2, N3, N4. Listening does not help these.

**Group C, neither.** R11: Steam is already scrolling when it speaks. R8, R3, R15 are not lost-focus bugs.

### Shared files: one builder each

1. F18, N3, R4, N2, F24: the question box, its strip and the pop-up menus.
2. R6 hint, R10, R12, R13, R8, N4: `SessionSumUpSection.tsx` and the reasoning files.
3. R2, F6, R9: the answer box and the reading place.
4. F10, F11: the end-of-chat card and the two-button row.
5. R3, then R14 and F25: `buildTurnHeaderElement.tsx`. R14 also touches `useDidItWork.tsx` (builder 4), so do it after.
6. Alone: R7, R15 with N1, F22, R6 covers.

### Found on the way, on no list (all by reading)

- **N1. Thirteen more Search results land on the section line, not the control:** Remember what I typed, Characters, Character, Accent intensity, Picture quality, Show Developer tab, Run the AI on this Deck, Start the AI with the Deck, Install Ollama, Test connection, Find Ollama on your network, Set my own wait limits, Keep the AI ready. `src/features/search-tab/bonsaiSettingJump.ts:147`.
- **N2. With focus lost, the Accent menu's highlight likely cannot move at all** (the mode menu's old weakness). `SettingsTabAccentIntensityMenuPopover.tsx:85`, `src/shared/dpad/menuRowMoves.ts`.
- **N3. With focus lost and a character on, Up from the paperclip is likely a dead press.** `src/features/ask/bar/useMainTabAskBarFocus.ts:148-158`.
- **N4. With focus lost, Up or B out of opened reasoning is likely a dead press, and B may leave nothing lit.** `src/features/answer/reasoning/reasoningBlockReading.ts:143-153`, `buildReasoningFoldElement.tsx:212` and `:247`.

### What I could not check

- Everything is by reading. I ran no code and no tests, and touched no Deck.
- Two things only Steam can answer: whether its call arrives with focus lost (group A), and whether it refills a handle after a redraw (R9).
- Causes not found: R1, R5, F9's small steps, F24's page jump.

Code paths are under `` (commit 4db30ed26). Evidence files are in `workshop:test-evidence/`.

## Part 5. Screens and setting up the AI

### Six marked "to draw"

**While the Deck's AI is silent the button reads "Install Ollama"**
- Verdict: STILL REAL (by reading; seen on the Deck in build 6).
- A person notices: an installed AI is offered for installing again.
- Cause: the button name only asks "did the AI answer?" (`src/features/ai-connection/OllamaWhereAiRunsSection.tsx:587`, `OllamaLocalSetupBlock.tsx:166,178,180`). The back end does send a "not set up" mark (`py_modules/backend/ollama/ollama_connection_test.py:116-118`), but this button ignores it.
- Fix: read "Install Ollama" only when that mark is there, otherwise "Update the AI".
- Kind: J, S. Files: those two screen files. Test: `OllamaTab.modelsInFirstSection.test.tsx` or new.
- Seen on screen: YES. Deck check: a silent stand-in on the AI's port, open the AI tab.
- Screen today, top to bottom:
  - Connection line: red dot, "Not reachable: Test again", and under it the reason on one cut line. For a silent AI this is likely "Could not start or reach Ollama on this device. Try Starter setup in Connection, or run ollama serve from Desktop Konsole."
  - "Local Ollama setup" (no "Installed: N").
  - Button "Install Ollama". Help text: "First-time Install Ollama can take up to 5 minutes (download and setup). Use stable Wi‑Fi and AC power where possible."
  - Button "AI models", with the level words and "›".
- Where the words reach: the button, its help strip, its screen-reader label "Install Ollama on this Deck", and the Search tab entry. The button also reads this before the first check has answered, even on a healthy Deck.
- What the code knows: whether the AI answered, and whether it has ever run on this Deck (a key file it leaves behind). It does not know why it is silent, or whether the program was removed and the folder left.
- Watch out: with no answer, A counts as "no models" and opens the starter models box (`OllamaWhereAiRunsSection.tsx:550-569`). The drawing must say what A does.

**With the AI on a PC and nothing answering, the AI models box shows a raw timeout text**
- Verdict: STILL REAL, but the trigger is narrower than the title says (by reading).
- A person notices: "Could not list models. RPC timeout after 13000ms: test_ollama_connection".
- Cause: the box prints the error as it is (`src/features/models/useTryOrderPlaces.ts:287`; the text is made at `src/shared/deckyCall.ts:44`). The Deck test typed the Deck's own address (127.0.0.1:1) as the PC. For such an address the back end first tries to start the Deck's AI, which outlasts 13 s. For a real PC address it should give up at about 11 s with a plain sentence.
- Fix: turn any timeout into plain words. Here: "Could not list models. The PC did not answer." (already the fallback at line 284).
- Kind: J, S to M. Files: `useTryOrderPlaces.ts`, `deckyCall.ts`. Tests: `useTryOrderPlaces.test.tsx`, `PullModelsModal.noAnswer.test.tsx`, `OllamaModelsHubModal.bothPlaces.test.tsx`.
- Seen on screen: YES. Deck check: repeat the same setup.
- Screen today: AI models box, the try order row. The row's buttons, then the text beside them (`PullModelsTryOrder.tsx:304-390`). Deck rows also read "PC did not answer" under a dimmed star.
- What the code knows: it stopped waiting after 13 s and an address is typed. It does not know if the PC is off or the address is wrong. The back end may still be working.
- Watch out: `KnowledgeBaseSection.tsx:761` looks for the words "RPC timeout after". Changing the shared wording breaks that unless it changes too.
- Every other place this kind of internal text can reach a person (all paths under `src/features/`):
  - Main chat, as "Error: …": `ask/flow/useBonsaiAskOrchestration.ts:530-538` and `:1110-1114`.
  - AI tab connection line, second line and help strip: `ai-connection/OllamaWhereAiRunsSection.tsx:529`. By reading, a silent Deck AI could outlast the 52 s limit here (not proved).
  - AI tab "Unreachable — …": same file `:993`.
  - First-time setup, PC screen: `ai-connection/first-run/ollamaConnectionProbe.ts:50`, shown at `FirstRunPcScreen.tsx:143`.
  - Find LAN line: `useMdnsOllamaDiscovery.tsx:104`. Start-with-the-Deck pop-up: `useOllamaLocalAutostart.ts:81-85`.
  - Model pop-ups (pull, delete, pin, list refresh, save order, starter set): `models/pull-box/usePullModel*.tsx`, `useTryOrderPlaces.ts:336`, `localOllamaStarterSet.tsx:184`.
  - Game notes download, pull and remove: `knowledge-library/KnowledgeBaseSection.tsx:591,648`, `kbRemoval.ts:49`.
  - Lines and pop-ups under an answer: `answer/reply-actions/useReplyFeedbackChips.ts:183,222`, `useReplySuggestTip.ts:156`, `knowledge-library/suggestTipApi.ts:51`, `kbDemoteRows.tsx:148`.
  - Voice: `voice/useVoiceAskInput.ts:136,305`, `voiceFirstUseOffer.ts:53`, `VoiceInputSettingsSection.tsx:327`.
  - Screenshots: `media/useScreenshotBrowser.ts:163,217`, `MainTabScreenshotBrowser.tsx:125`.
  - Others: `chats/slots/useStartNewChat.tsx:89`, `characters/useCharacterPickerModal.tsx:116`, `developer/DeveloperTab.tsx:136`, `settings/useSessionResetActions.tsx:230`, `user-notes/useDesktopNoteSaveModal.tsx:139`, `search-tab/useIntentPacks.ts:96`.

**The pop-up of a "?" in the AI models box is cut with "..."**
- Verdict: STILL REAL (by reading; seen on the Deck).
- A person notices: the reason ends mid-sentence.
- Cause: a 102-letter sentence goes into a small Steam pop-up (`src/features/models/pull-box/PullModelsModal.tsx:174`, shown by `usePullModelToggleSelection.tsx:76`).
- Fix: shorter words, for example "The AI did not answer. Not known if installed."
- Kind: J, S. Files: `PullModelsModal.tsx`. Test: `PullModelsModal.noAnswer.test.tsx`.
- Seen on screen: YES. Deck check: silent AI, press A on a "?".
- Screen today: pop-up title is the model name. Body: "The AI on this Deck did not answer, so bonsAI cannot tell if this model is installed." It lasts 3.5 s.
- Where it reaches: only this pop-up. The row above already says "The AI on this Deck did not answer. It may be off."
- What the code knows: only that the Deck's AI did not give a list.

**A community copy in the PC's list has no "Community copy" tag**
- Verdict: STILL REAL (ran: the back end's licence filter drops community copies under "Open source only").
- A person notices: a model looks usable and has a place number, but will not be used.
- Cause: the PC row draws a tag only for models on the built-in list (`PullModelsPcRow.tsx:47`) and dims only unknown ones (`PullModelsTryOrder.tsx:256,265`). The note under the list counts Deck rows only (`PullModelsModal.tsx:298-300`).
- Fix: give PC rows the same tag, dimming and note as Deck rows.
- Kind: M, S. Files: those three. Test: `PullModelsModal.tryOrder.test.tsx`.
- Seen on screen: YES. Deck check: PC list with one community copy, switch on.
- Screen today: "PC", name, blank tag space, size or "?", "Other", "—", place number with up and down. An unknown copy is dimmed and reads "Not used. Allow it under Advanced." instead of "Other".
- Where it reaches: only the "On the PC" rows. Deck rows and the name box already say it.
- What the code knows: only the name (it has a slash), whether the family looks known, and the licence level. It cannot check what the model really is.

**A question's bubble never shows that it carried a picture**
- Verdict: STILL REAL (by reading).
- A person notices: a question with a screenshot looks like any other.
- Cause: the bubble draws only words and a small tag (`src/features/answer/transcript/buildTurnHeaderElement.tsx:281-308`), though the pictures are kept with the question (`chats/slots/chatSlotTurns.ts:112`).
- Fix: a small picture mark or "1 screenshot" in the bubble.
- Kind: J, M. Files: that file and `MainTabChatTranscript.tsx`. Test: new.
- Seen on screen: YES. Deck check: ask with a picture, reopen, look.
- Screen today: round arrow (newest only), the question (one line closed, up to five open), then a small grey tag on some older ones.
- Where the question shows: newest bubble, older and "earlier" rows, the chat's name. Show details already has a "1 screenshot" chip, and a saved Desktop note lists the files.
- What the code knows: how many pictures, their names and places. No small copy is kept, and it does not know if the file still exists. Do not draw a thumbnail as a given.

**An Ollama that is there but broken reads "no answer" for good**
- Verdict: STILL REAL (by reading).
- A person notices: a broken AI and a silent one read the same, and "Try again" never helps.
- Cause: the back end treats every failure alike (`ollama_connection_test.py:166`) and the box throws away even the sentence it gets (`usePullModelCatalogRefresh.ts:133-136`).
- Fix: the back end marks "replied, but wrongly". The box then says so.
- Kind: J, M. Files: those two, `useTryOrderPlaces.ts`, `PullModelsModal.tsx`. Tests: `tests/test_ollama_connection_test.py`, `PullModelsModal.noAnswer.test.tsx`.
- Seen on screen: YES. Deck check: a stand-in that replies with an error.
- Screen today: "Installed: no answer" (`PullModelsModal.tsx:808`), "?" on every row, button "Try again", "The AI on this Deck did not answer. It may be off." (`useTryOrderPlaces.ts:314`). The AI tab shows the red line with a reason.
- Where it reaches: the AI models box, the "?" pop-up, the AI tab line.
- What the code knows: the screen knows only "no list". The back end has the error in hand, so it could tell refused, timed out and bad reply apart. Today it does not.

### Other screen and AI bugs

**The connection line stays green while Ollama is stopped and started**
- Verdict: STILL REAL (by reading).
- A person notices: "Connected" during a restart.
- Cause: the line only gets the last test (`OllamaWhereAiRunsSection.tsx:732-735`). The update run does report its "restart" and "service" steps.
- Fix: already picked (drawing board 21, tab 4, way A): amber "Starting the AI", "This takes a few seconds."
- Kind: M, S. Files: that section, `OllamaConnectionLine.tsx`. Test: `OllamaConnectionLine.test.tsx`.
- Seen on screen: YES, already drawn. Deck check: run an update and watch the line.
- Watch out: this covers only bonsAI's own run, not an AI stopped by something else.

**The wait line says "the first time takes a minute or two" whenever it has no time on file**
- Verdict: STILL REAL.
- A person notices: "first time" after many questions.
- Cause: `src/features/answer/reasoning/waitWords.ts:36-39`. Times are filed per AI, place, game-or-not and loaded-or-not (`py_modules/backend/ask/answer_wait_times.py:81-82,139-141`).
- Fix: the back end says whether anything at all is on file. Otherwise show the step alone.
- Kind: M, S. Tests: `waitWords.test.ts`, `tests/test_answer_wait_status.py`.
- Seen on screen: YES. Deck check: ask beside a game never timed before.

**With the AI on a PC, "Close your game" likely does not help**
- Verdict: STILL REAL.
- A person notices: advice about the Deck when the PC failed.
- Cause: one sentence for both (`py_modules/backend/ask/ollama_chat_stream.py:444-449`).
- Fix: on a PC drop "Close your game, or": "The picture was too big for the AI to read. Set Picture quality to Save memory in Settings. Then ask again."
- Kind: M, S. Test: `tests/test_ollama_picture_empty_stream.py`.
- Seen on screen: YES (words). Deck check: tests are enough.

**With no game running, a screenshot is filed in the last played game's folder**
- Verdict: STILL REAL.
- A person notices: a Home screen picture shows under some game.
- Cause: it picks the folder changed last (`py_modules/backend/media/screenshot_listing.py:176-202`).
- Fix: use the folder Steam itself uses with no game. An older look suggests folder "7"; that is not proved.
- Kind: J, S. Test: new.
- Seen on screen: NO. Deck check: first take one picture with Steam's buttons at Home, then one with bonsAI.

**The chats menu's highlight is weak on a greyed row**
- Verdict: STILL REAL (by reading).
- A person notices: the highlight is faint on a grey row or grey bin.
- Cause: the whole button is faded (`src/features/chats/title/chatsMenuStyles.ts:137-139`, `chatTitleStyles.ts:228-230`).
- Fix: fade the words and icon, not the button.
- Kind: M, S. Test: `ChatsMenu.test.tsx`.
- Seen on screen: YES. Deck check: highlight a greyed row and look.

**A setup pop-up closed while its connection test was out can still save its address**
- Verdict: STILL REAL (by reading).
- A person notices: after "Not now", the AI switches to the PC by itself.
- Cause: `first-run/FirstRunWhereAiRunsModal.tsx:213-228`. The remembered address outlives the pop-up, so the late answer passes the check.
- Fix: closing the pop-up drops any test still out.
- Kind: M, S. Test: `FirstRunWhereAiRunsModal.testedAddress.test.tsx`.
- Seen on screen: NO. Deck check: tests are enough.

**Show details prints code words**
- Verdict: STILL REAL.
- A person notices: "wiki_no_patch", "app_id:367520", "Embed: 12 ms", "corpus".
- Cause: raw values are listed (`py_modules/backend/answer/context_chip_builders.py:110-130,350-378`).
- Fix: plain words, or leave the line out.
- Kind: J, M. Tests: `tests/test_transparency_kb_retrieval.py`, `test_context_chips_snapshots.py`.
- Seen on screen: YES. Deck check: open Show details after a game question.

**At Text size Large the AI models box cuts a long model name**
- Verdict: STILL REAL.
- A person notices: "gemma4:e2b-it-...".
- Cause: the name is held to one line (`src/features/models/pull-box/pullModelsStylesheet.ts:494-501`).
- Fix: let it take two lines inside the same row height.
- Kind: J, S. Test: `pullModelsStylesheet.test.ts`.
- Seen on screen: YES. Deck check: open the box at Large.

**Used-up choices and a greyed "Suggest as a tip" do not look greyed**
- Verdict: STILL REAL.
- A person notices: dead buttons look live.
- Cause: the fade needs a mark that only Helpful and Not really carry (`replyRatingChoices.ts:51-54`; missing at `buildReplyActionsElement.tsx:291-300` and `suggestTipRow.tsx:72-76`).
- Fix: put the same mark on both.
- Kind: M, S. Test: `buildReplyActionsElement.greyedThumbs.test.tsx`.
- Seen on screen: YES (matches the existing look). Deck check: use one choice and look.

**The memory warning can contradict itself by rounding**
- Verdict: STILL REAL.
- A person notices: "Too big by 0.1 GB: needs 4.0, room for 4.0."
- Cause: `src/features/answer/transcript/lowMemoryRoomBar.tsx:141-151` forces at least 0.1 but leaves the other two numbers alike.
- Fix: round "needs" up and "room" down.
- Kind: M, S. Test: `lowMemoryRoomBar.test.tsx:74-76` holds today's behaviour and must change.
- Seen on screen: YES (numbers only). Deck check: tests are enough.

**With the character on Random, a different character is picked for every answer**
- Verdict: NOT A FAULT. The switch says "Pick a different catalog character for each Ask. Disables the list below." (`CharacterPickerModal.tsx:593`).
- A person notices: the voice changes, also after "Tell me more".
- Cause: `py_modules/backend/characters/ai_character_service.py:523-524`, as designed.
- Fix: none. One character per chat would be a new feature.
- Kind: J. Seen on screen: NO.

**"Open Permissions" is a white button although nothing is on it**
- Verdict: CANNOT TELL why (seen on the Deck in build 3).
- A person notices: a bright button in Voice input and in Logging & exports.
- Cause: not found. Neither button sets its own fill (`PermissionDenyAction.tsx:89-96`, `developerRows.tsx:112-115`). Reading the button's colours on the Deck, with the highlight elsewhere, would settle it.
- Fix: give both the see-through look that "Test connection" has.
- Kind: J, S. Files: those two. Test: `src/styles/buttonFocusRing.test.ts` must stay green.
- Seen on screen: YES. Deck check: look at both places.

**Once, after a plugin reload, bonsAI opened on Settings**
- Verdict: CANNOT TELL; most likely NOT A FAULT.
- A person notices: it opened on Settings once.
- Cause: not proved. By default bonsAI reopens on the last tab (`bonsaiSettingsSchema.ts:276`, `pluginStorage.ts:178-189`), and that test round had just been reading Settings. Old saved "Permissions" or "About" also lead to Settings.
- Fix: none for now. Reading the saved tab just before a reload would settle it.
- Kind: J. Seen on screen: NO.

**A switched-off character's description is erased when an old Caveman style becomes the character**
- Verdict: STILL REAL, but done on purpose (by reading).
- A person notices: their typed character description is gone after the update.
- Cause: both halves clear it (`settings_service.py:331-345`, `bonsaiSettingsOldChoices.ts:61-78`), because a description outranks a picked character. Picking a character by hand clears it too.
- Fix: keep the text in a spare saved place, or accept it. I would accept it unless the text matters to you.
- Kind: J, S. Tests: `tests/test_caveman_character.py`, `bonsaiSettingsOldChoices.test.ts`.
- Seen on screen: NO.

### Documents and platform

**Two pictures in the docs need replacing**
- Verdict: STILL REAL (I looked at both).
- A person notices: one shows two home-network addresses and old names; the other shows only a window's edge.
- Cause: `assets/readme/knowledge-library.png` and `ai-models.png`, used at `docs/guide.md:243,388`. The text under the first still says "Knowledge base … Ollama tab".
- Fix: new pictures and new text.
- Kind: M, S. Seen on screen: NO (documents). Deck check: take the pictures on the Deck.

**The README clips look choppy and blotchy**
- Verdict: STILL REAL (history only).
- A person notices: poor moving pictures, now also of an old layout.
- Cause: the clips were last changed on 30 October (`84e0e64cb`). The wait for the four-tab change is over.
- Fix: refilm at full quality. Your yes to replace them is still needed.
- Kind: J, L. Files: `assets/readme/*.gif`, `README.md`. Deck check: you watch them.

**Players with the December 2026 Steam update need Decky Loader 4.0.0**
- Verdict: NOT A CODE FAULT; one try is still owed.
- A person notices: on Loader 3.3.1 the plugin cannot be opened.
- Cause: Steam's update. You already chose no README note (20 December).
- Fix: none. The owed install of the released 0.6.0 (row P117-README-INSTALL, `docs/testing-plan-117.md:149`) would close it.
- Kind: M, S. Seen on screen: NO. Deck check: that one row.

### The four unfiled finds

**5. Notes off: Show details says "KB: off"**
- Verdict: STILL REAL.
- A person notices: "KB: off" where words are expected.
- Cause: `context_chip_builders.py:90-106`. With notes off, only this chip is made, so "Game notes (skipped)" never appears. The short names "KB search" and "KB skipped" are in `chip_short_labels.py:36-38`.
- Fix: "Game notes: off" and the like, short names too.
- Kind: M, S. Test: `tests/test_transparency_kb_retrieval.py:111-112` holds the old words.
- Seen on screen: YES. Deck check: notes off, ask, open Show details.

**8. "Desktop_mode" and "Steam_input" on note cards**
- Verdict: STILL REAL.
- A person notices: names with underscores.
- Cause: a tip is named by its internal topic (`knowledge_base_cards.py:232,371`); the screen only capitalises the first letter (`buildKbNotesBlockElement.tsx:93-97`). It also hits the credit list in Show details, and "Gaming_mode", "Steam_frame", "Steam_machine", "Windows_steam", "Bpm".
- Fix: a small list of proper names, used only for what is drawn.
- Kind: M, S. Test: the `buildKbNotesBlockElement` tests.
- Seen on screen: YES. Deck check: ask a controller question.
- Watch out: "mark as wrong" matches on the raw name, so do not rename the stored one.

**19. Cut words (five different things)**
- "Open source only (recommen…": STILL REAL (`OllamaModelsButton.tsx:129-133`, words at `modelPolicy.ts:57`). Drop "(recommended)" on that button. M, S.
- Speech model row: NOT A CUT. The Deck note says both words are whole; only the chosen one has a different colour (`VoiceInputSettingsSection.tsx`, near line 385).
- "Well done." half hidden: STILL REAL. It is a plain line that nothing scrolls above the bottom bar (`ChatEndSlot.tsx:80-85`). The cards already do this; reuse it. M, S.
- "nomic-embed-text:latest" at Large: same fault as the long model name above.
- First step ends in dots: STILL REAL, built that way (`didItWorkStyles.ts:30-41`). It is the card "Which step goes wrong?", not the crash card. Allow two lines. J, S.
- Seen on screen: YES. Deck check: look at each at Large on the Deck's own screen.

**20. "Clear cache..." opens a box titled "Clear this session?"**
- Verdict: STILL REAL (the two names do not match).
- A person notices: button and box name different things.
- Cause: `SettingsTabDataSection.tsx:124` and `:148`. You picked the box title (board 21, tab 6, way A).
- Fix: rename the button, for example "Clear session...", and the Search entry.
- Kind: J, S. Tests: `SearchTab.bonsaiJump.test.tsx:133-138`.
- Seen on screen: YES. Deck check: tests are enough.
- Watch out: `docs/troubleshooting.md:541` still quotes an older title, "Clear session cache?".

### (1) Bugs one builder should take together
- **AI tab:** Install button, green line, silent-or-broken (shared with the next group).
- **AI models box:** raw timeout, "?" pop-up, community copy, long name, "nomic" name, silent-or-broken. One builder for this and the AI tab is safest.
- **Show details and note cards:** code words, find 5, find 8.
- **End of the chat:** "Well done." and the step card.
- **Each alone:** wait line; Close your game; screenshot folder; greyed choices; chats menu; setup pop-up; memory numbers; Open Permissions; Clear button; Caveman; documents.

### (2) Found on the way, on no list I saw
- **An AI on this Deck that answers only partly is told to "Check PC IP, firewall"** (`ollama_connection_test.py:46-48,214`).
- **The "could not start" sentence names "Starter setup in Connection", which no longer exists** (`ollama_connection_test.py:49-52`).
- **The connection line's second line is cut with dots on the Deck** (`OllamaConnectionLine.tsx`, one-line style).
- **At Large, "ready 5 min" is missing from the Waiting and memory section line** (Deck note from build 8; file not traced).

### (3) What I could not check
- Nothing was run on the Deck and no tests were run. The only thing run was the licence filter.
- Why the "Open Permissions" button is white.
- Where Steam files a picture taken with no game.
- What bonsAI had saved as the last tab the one time it opened on Settings.
- Whether a silent Deck AI really outlasts 52 s on the AI tab.

All file paths start at ``. Where only a file name is given, it is in the folder named just before or in the matching feature folder.

## Part 6. The notes library, and tests

All paths start at `` (commit 4db30ed26) unless written in full. "Ran" means word search only, with the network blocked, on the test library the plan 117 session built on 25 December (`.claude/worktrees/p117-hw/build/knowledge-base-new`). No model and no search test was run.

**Read this first**
- A change to the plugin's code reaches players with the next plugin version. A change to a note reaches them only with the next published library.
- The plan 117 session's notes say you agreed to publish the new library with 0.7.0. That library was built before any fix below. A new note fix rides a later library unless it goes in before the release is built.
- "Quick search" below means the word-only search that ordinary questions get, in both Auto and Quick.

### Part 1: the 11 game-note bugs

**1. The AI flips what two notes say (Dreadnought Twins, the Witch)**
- Verdict: ALREADY FIXED (commit 16eeb271d). The new wording is also in the 25 December test library. The Witch is a Left 4 Dead 2 note, not Deep Rock.
- A person notices: with the new library, the answer should no longer advise the thing the note warns against.
- What it was: note wording. Reaches players with the next published library.
- Cause: the warnings read like orders (by reading the commit).
- Fix: none. Move it off the bug list. The commit's measurement was on this PC, Quick answers only.
- Kind: M, S. Files: none. Test: `tests/test_kb_warnings_read_as_warnings.py`.
- Search test: one tuning question (Witch) and one held-back question (Twins). Nothing more to measure.
- Seen on screen: NO. Deck check: ask both a few times with the new library.

**2. Ordinary questions get no "No close match in my notes" line**
- Verdict: STILL REAL.
- A person notices: an ordinary answer can be a guess, with nothing saying so.
- What it is: the plugin's own rule. Reaches players with the next plugin version.
- Cause: `py_modules/backend/knowledge/kb_not_in_notes_notice.py:42, 69, 656` allow the line only for step-by-step and full answers (by reading). The quick search also has no closeness score, so only the "you named something no note mentions" half could work there.
- Fix: (a) show the line on quick answers only for that named-thing case, or (b) leave it. I would take (a), if a count shows it does not warn over right notes.
- Kind: J, M.
- Files: the file above; `scripts/measure_kb_thin_match.py` (measures only step-by-step today); tests `tests/test_kb_not_in_notes_notice.py` and `tests/test_kb_not_in_notes_wiring.py`.
- Search test: which note attaches does not change. Hold the line counts: at last measurement 10 right notes of 1,524 had the line over them. That must not rise, and quick answers need their own count.
- Seen on screen: YES (the existing line appears more often; no drawing needed).
- Deck check: in Quick, a made-up thing shows the line and a real one does not.
- Watch out: four test cases expect no line on quick answers. The named-thing check reads only some phrasings.

**3. A wrong note attaches with no line ("Grubfriend" got the nail note)**
- Verdict: STILL REAL (ran).
- A person notices: pressing a missing achievement can hand the AI a note about something else.
- What it is: the search, plus a missing note (none is about grubs). The cure below reaches players with the next plugin version.
- Cause: `py_modules/backend/ask/game_ai_request.py:486-509` searches with Steam's description, "Rescue half of the imprisoned grubs". The nail note mentions grubs once. Typing "how do I get Grubfriend" attaches nothing, so the sighting was the achievement button.
- Fix: (a) for an achievement press, keep a note only if its title shares a word with the achievement's name or description; "Not in my notes" then shows. (b) Write a grubs note. I would take (a).
- On the 20 sample achievements, 7 attach a note today. Rule (a) would drop 2 (this one, and Hades "Infernal Arms") and keep 5 (ran).
- Kind: J, S.
- Files: `game_ai_request.py` or `py_modules/backend/ask/asked_achievement.py`; test `tests/test_asking_about_an_achievement.py`.
- Search test: it does not cover achievement presses. The answer test for achievements needs a model: at least 16 of 20 right, at most 2 against Steam's words (last: 18 and 1).
- Seen on screen: YES (an existing line appears). Deck check: press Grubfriend in Hollow Knight.

**4. God of War typed with no game running is not known**
- Verdict: STILL REAL (ran).
- A person notices: in another game's chat, a God of War question can get that game's notes.
- What it is: the search's list of other games. Next plugin version.
- Cause: `py_modules/backend/knowledge/kb_other_game_named.py:18-19` leaves it out on purpose, so "the god of war" in another game's question does not drop that game's notes.
- Fix: add it, but not when "the" or "a" stands before it.
- Kind: J, S. Test: `tests/test_kb_other_game_named.py`.
- Search test: no test question says it. No number can move.
- Seen on screen: YES (the existing "No notes for this game" line). Deck check: nothing running, ask the troll question in a Hollow Knight chat.
- Watch out: that test file requires "the god of war shows up in the story" to stay unmatched.

**5. No note for "make my weapon hit harder" or "get armor back"**
- Verdict: STILL REAL (ran).
- A person notices: two plain questions get the AI's guess although a note could help.
- What it is: note wording, both.
  - The nail note never says weapon, hit or harder.
  - All 9 DOOM Eternal notes that mention it spell "armour". The search turns British spelling into American, not the reverse. "get armour back" does find the Flame belch note.
- Cause: `data/kb/strategy_seed.json:2767`, `data/kb/notes/doom-eternal.json:152`, `py_modules/backend/knowledge/knowledge_base_game_match.py:168-253`.
- Fix: add the plain words to the nail note. For spelling: (a) respell the notes the American way, or (b) make the search read both. I would take (a). (b) also helps older libraries but changes the search for every game.
- Kind: J, M (about 90 notes hold British spellings).
- Reaches players: next published library for (a); next plugin version for (b).
- Files: `data/kb/strategy_seed.json`, `data/kb/notes/*.json`. For (b) also `knowledge_base_game_match.py` and `kb_not_in_notes_notice.py`. Tests: `tests/test_knowledge_base_aliases_type_recall_cards.py`, plus a new spelling test.
- Search test: Hollow Knight has 41 questions (39 held back), none about the nail. DOOM Eternal has 41 (40 held back); two already ask about "armor" and the flame belch. Add one question for each miss. Route (b) touches 46 questions across games. "Right note first" and "right note in the first three" must not fall. Last written: 77 and 92 in 100, on an older, smaller question set, so measure before and after.
- Seen on screen: NO. Deck check: both questions in Quick with the new library.
- Watch out: do not respell proper names.

**6. Two numbered games would be taken for their plain names**
- Verdict: STILL REAL in the code (ran). No player sees it today, because the library holds none of these games.
- A person notices: nothing yet.
- What it is: how a file's name is read. Next plugin version.
- Cause: `py_modules/backend/knowledge/game_file_names.py:17-40` strips "(USA)" or "(Japan)" from every name.
- Fix: a short list of names that keep the tag (Final Fantasy II and III USA, Super Mario Bros. 2 Japan).
- Kind: M, S. Test: `tests/test_kb_running_game_file_tags.py`.
- Search test: not touched.
- Seen on screen: NO. Deck check: tests are enough.
- Watch out: the same code decides which of a player's own notes apply (`py_modules/backend/notes/user_notes_service.py:284`).

**7. "Propulsion Gel" is underlined on "Gel" only**
- Verdict: STILL REAL (by reading).
- A person notices: only half the name is underlined.
- What it is: the tap-to-explain word list. Next published library.
- Cause: `data/kb/glossary/steam-wiki-titles.json:1100-1108`: the Gel word has only "gels" as another form.
- Fix: add "propulsion gel" and "conversion gel" (and "cleansing gel"). The screen already takes the longest match.
- Kind: M, S. Test: `tests/test_build_rag_glossary.py`.
- Search test: not touched.
- Seen on screen: YES (a longer underline; no drawing). Deck check: an answer that names Propulsion Gel.

**8. One wording in three gets no honesty line**
- Verdict: STILL REAL. I would accept it.
- A person notices: one way of asking about an ending does not say the notes are missing.
- What it is: the plugin's rule meeting a loose note. Any cure would reach players with the next plugin version.
- Cause: `kb_not_in_notes_notice.py:686` skips the line when a found note holds any word of the question. Here a loose note holds "chapter" and "happens" (ran, word search only; the Deck also used the meaning search).
- Fix: accept it. Or treat those words as too common to count, which closes only this phrasing.
- Kind: J, S. Files: that file; `tests/test_kb_no_close_match_lexical.py`.
- Search test: attaching does not change. No more than 10 of 1,524 right notes under the line, and no fewer than 15 lines on the 213 other questions.
- Seen on screen: YES (existing line). Deck check: the three wordings.
- Watch out: the plan 116 facts list it for closing, but I found no yes from you for this one.

**9. "Who is ..." about a Portal 2 name gets a wrong answer**
- Verdict: STILL REAL (ran).
- A person notices: "Who is Wheatley?" is answered wrongly; "who is GLaDOS" gets no note at all.
- What it is: missing notes. With notes off, the AI is wrong by itself. Next published library.
- Cause: the only Wheatley note is how to beat the last fight (`data/kb/strategy_seed.json:1197`). GLaDOS, Cave Johnson and Atlas have nothing.
- Fix: (a) short "who they are" notes with early-story facts only, or (b) one such sentence in the fight note. I would take (a), because (b) still sends the last fight to the AI.
- Kind: J, M. Files: `data/kb/strategy_seed.json` or `data/kb/notes/portal-2.json`; test rows in `tests/fixtures/kb_eval_v2.json`.
- Search test: Portal 2 has 45 questions (34 held back, 11 tuning). "wheatley fight" must still get the fight note.
- Seen on screen: NO, but check which suggestion buttons the new titles make. Deck check: the three "who is" questions.
- Watch out: spoilers. The wording needs your read.

**10. The AI mixes up one of Portal 2's gels**
- Verdict: STILL REAL (ran). The search sends the wrong note; it is not only the AI.
- A person notices: asks about the blue gel and is told about the orange one.
- What it is: note wording against the quick search, which sends one note.
- Cause: "best way to use the blue gel to reach a high ledge" gets the orange gel's note. "Which gel makes me run faster" gets the blue one's. Notes at `data/kb/strategy_seed.json:1142` (never says "blue gel") and `data/kb/notes/portal-2.json:86`.
- Fix: (a) write "blue gel" and "orange gel, run faster" into the two notes, or (b) a search rule for colour plus "gel". I would take (a).
- Kind: J, S. Reaches players: next published library.
- Search test: the gel questions (V2-S-PORTAL2-01 and -03, V2-P100-PORTAL2-15 to -20) must keep their notes. Add the two sentences above.
- Seen on screen: NO. Deck check: both sentences in Quick.

**11. Four small gaps: a bare follow-up can still get loose notes**
- Verdict: STILL REAL (by reading). It repeats an entry already under "Deck check owed".
- A person notices: after "I have no notes on X", "what about its weak spot?" can be answered from another boss's note.
- What it is: the search, with the cure switched off. Next plugin version.
- Cause: `py_modules/backend/knowledge/kb_followup_memory.py:106`.
- Fix: turn it on (your call), or first try plan 116's newer rule on about 100 new questions. Its bar: keep 47 of 48 good notes, hold back 38 of 55 loose ones, harm at most 2 of 183. If it misses, accept the bug.
- Kind: J, S for the switch, M for the new rule.
- Files: that file, `game_ai_request.py`; `tests/test_kb_followup_memory.py`, `tests/test_game_ai_request_held_back_followup.py`.
- Search test: it asks single questions only. No number can move.
- Seen on screen: YES (the existing line). Deck check: made-up boss, then the bare follow-up.

### The "Next" list
I found no item that is small, useful to a player and needs no decision.
- "Two fresh meaning-only test questions are owed" is already done (commit e185ff1a0; 30 questions carry the mark today). It only needs closing.
- The other items need your decision, a licence permission, or are large.

### Part 2: test and tidy-up bugs

**Five saved Deck walks are older than wanted changes**
- Verdict: STILL REAL (the files have not been re-saved).
- A person notices: nothing. Night checks can report false faults.
- Cause: the screens changed after the walks were recorded.
- Fix: delete the four old one-off walks, keep the route walk only if wanted, and record the two night walks again on the final build.
- Kind: M, S. Needs the Deck.
- Files, all in `workshop:checks/`: `P86-SETTINGS-WALK.json`, `P93-M1-FOLDED-RING-SETTINGS.json`, `P93-M1-FOLDED-RING-OLLAMA.json`, `P83-J1-SETTINGS-CARD.json`, `P98-ROUTE-01.json`, `p108e-night-settings.json`, `p108e-night-ollama.json`. The last two are named in `scripts/deck_nightly_set.json:45, 54`.
- Seen on screen: NO. Deck check: replay the two new walks.

**Some back-end tests use this PC's real Ollama or a short time limit**
- Verdict: STILL REAL (by reading).
- A person notices: nothing; a busy PC can fail a good build.
- Cause, real Ollama: the shared pretend-setup helper does not replace the model list (`tests/ollama_fake_ai.py`, about line 96). One size test reaches the real list through `py_modules/backend/ollama/ollama_local_setup_rpc.py:526`.
- Fix: one stand-in in the helper and one line in the size test. Raise the time limits that only guard against hanging. Keep "Stop does not wait" proofs, measured against the wait they cut short.
- Kind: J, M.
- Real Ollama files: `tests/ollama_fake_ai.py`, `test_internet_downloads_permission.py`, `test_ollama_cancelled_download_cleanup.py`, `test_ollama_deaf_steps_cancel.py`, `test_ollama_missing_keys_stop.py`, `test_ollama_pull_failure_words.py`, `test_ollama_setup_engine_marker.py`.
- The 16 short-limit files on record, all under `tests/`:
  - `test_ollama_abort_transport.py`, `test_auto_mode_rules.py`, `test_ollama_chat_hears_stop_before_first_word.py`, `test_ollama_deaf_steps_cancel.py`
  - `test_ollama_pull_cancel.py`, `test_picture_guess_stop_before_first_word.py`, `test_rag_corpus_cancel_during_lookup.py`, `test_rag_corpus_cancel_during_stalled_download.py`
  - `test_screenshot_watch.py`, `test_stop_before_first_word_ends_the_ai_work.py`, `test_stop_never_blocks_the_loop.py`, `test_sum_up_stop_before_first_word.py`
  - `test_voice_engine_checked_before_start.py`, `test_voice_engine_swap.py`, `test_voice_model_download_stalled.py`, `test_voice_stoppable_run.py`
- More short limits not on record (check each): `test_log_question_rule.py`, `test_background_abort_busy.py`, `test_background_forget_on_clear.py`, `test_chat_sum_up_job.py`, `test_preload_ask_model_boot.py`, `test_settings_save_lock.py`, `test_stop_downloads_when_off.py`, `test_voice_transcription_service.py`, `test_voice_whole_recording.py`.
- Seen on screen: NO. Deck check: tests are enough.

**Two tests to add: licence names, and Stop after a second model takes over**
- Verdict: STILL REAL (by reading).
- A person notices: nothing today.
- Cause: the shared list holds 3 of the 7 names. Missing: `deepseek-r1:1.5b`, `deepseek-r1:7b`, `moondream`, `moondream:latest`. No test presses Stop during the second model's answer.
- Fix: put all seven in the shared list and have both sides compare against it. Add two Stop cases: words showing, and words behind a cover.
- Kind: M, M.
- Files: `tests/contracts/community-copy-levels.json`, `tests/test_community_copy_levels_contract.py`, `src/features/models/pull-box/communityCopyLevelsContract.test.ts`, `tests/test_late_part_failure_keeps_the_answer.py` (takeover cases, lines 231-262). The code under test: `py_modules/backend/ollama/model_policy.py:61-69`, `src/features/models/pull-box/communityCopy.ts:35`, `py_modules/backend/ask/ollama_ask_service.py:477-482`.
- Seen on screen: NO. Deck check: tests are enough.
- Watch out: after a Stop the words kept come from what is on screen, not from the model loop. Pin that.

**The screen tests put Steam's highlight on at once after a plain move**
- Verdict: STILL REAL (by reading).
- A person notices: nothing; a test can pass where the Deck would differ.
- Cause: `src/test-harness/lostFocusPanel.tsx:72-79`, and the same habit in `modelsBoxDpad.tsx:59-65` and `longAnswerPanel.tsx:134-150`.
- Fix: put the highlight on a moment late, as for Steam's own moves. Keep one instant walk (likely `src/features/ai-connection/OllamaTab.modelsInFirstSection.test.tsx`).
- Kind: J, L.
- Files: those three, `src/test-harness/steamMark.ts`, probably `transcriptPanelWalk.tsx` and `foldedTabWalk.tsx`. The note says 51 answer tests then fail. Their names are recorded nowhere; only a run lists them. The candidates are every test that imports `lostFocusPanel.tsx` (about 45) or `transcriptPanelWalk.tsx` (about 27).
- Seen on screen: NO. Deck check: tests are enough.

**No test holds that a chat is trimmed to its newest 200 entries**
- Verdict: STILL REAL (searched the tests).
- A person notices: nothing today.
- Cause: the trim at `py_modules/backend/chats/chat_slot_service.py:829` is untested.
- Fix: save a 200-entry chat, add one, check the oldest went.
- Kind: M, S. Test: `tests/test_chat_slot_service.py`.
- Seen on screen: NO. Deck check: tests are enough.
- Watch out: reading a file keeps the first 200 (line 501), not the newest. It matters only for a file bigger than the plugin writes.

**The app has only been tried with a stand-in for the Kids lock**
- Verdict: CANNOT TELL. It needs a child account. This is yours, not a builder's.
- A person notices: if Steam reports the lock differently, switches might stay open for a child.
- Cause: no fault found. The code is `src/features/permissions/steamParental.ts`, `useKidsLock.ts`, `kidsLockAtLoad.ts` and `py_modules/backend/core/capabilities.py`. The first says its 2-second wait is a guess.
- Fix: one real try. Kind: J, S. Files: none unless it fails.
- Seen on screen: NO. Deck check: a real child lock, switches grey, nothing saved.

**Leftovers of the D-pad clean-up (`[repo]`)**
- Verdict: STILL REAL, except the preview power code, which is gone (commit 4af2019df).
- A person notices: nothing.
- Cause (by reading):
  - The check cannot see button settings passed in from elsewhere at six places.
  - One function is used only by its own test, and two names are used by nothing.
  - The focus document still describes a strip that is gone.
- Fix: delete the unused three, correct the document, then either teach the check or list the six as known.
- Kind: J, M.
- Files:
  - Six places: `src/features/models/pull-box/PullModelsStarterSetChip.tsx:124`, `PullModelsCustomTagEntry.tsx:118`, `PullModelsTryOrder.tsx:195`, `src/features/answer/reply-actions/BonsaiChatSecondaryButton.tsx:63`, `src/features/preset-carousel/presetChipButton.tsx:450`, `presetDecodeChipButton.tsx:86`.
  - Unused: `src/features/knowledge-library/buildKbNotesBlockElement.tsx:374`, `src/features/answer/transcript/MainTabChatTranscript.tsx:253-255`, `src/shared/dpad/modalReturnFocusRegistry.ts:103-110`.
  - Document and check: `docs/focus-graph.md:175-182`, `scripts/check-focus-patterns.mjs`.
  - Tests: `scripts/check_focus_patterns.test.mjs`, `src/features/answer/transcript/MainTabChatTranscript.kbNotesBlock.test.tsx` (lines 47, 940-964).
- Seen on screen: NO. Deck check: tests are enough.

### At the end

**Who should take what together**
- Note words: 5, 7, 9, 10. One builder, one library rebuild, one before-and-after search test.
- Honesty lines: 2, 3, 8, 11 (shared files).
- Game names: 4 and 6.
- Tests: the back-end time and Ollama fixes alone; licence, Stop and 200-entry tests together; the highlight stand-in alone; the D-pad leftovers alone. The walks are Deck work.

**Found on the way, on neither roadmap**
- About 90 notes use British spellings, so American spelling can miss them and can bring "No close match" over a right note: `knowledge_base_game_match.py:168-253`.
- With a game running, a question naming another game gets the running game's notes without a word (build 6 results, line 100 of `.scratch/p117/deck/results-4.md`). The plan 117 session means to file it. Code: `py_modules/backend/knowledge/knowledge_base_service.py:544-600`.

**What I could not check**
- The meaning search and any AI answer. Bugs 3, 5, 8, 9 and 10 were reproduced on word search only.
- The published library (2026.11.10). I used the newer test library.
- Which tests really reach Ollama or fail with a late highlight. That needs a test run.
- Whether the new library has been published since the plan 117 session's last note.
