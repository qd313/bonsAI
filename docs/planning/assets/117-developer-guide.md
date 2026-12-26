# Plan 117 in the code: how 0.7.0 was built, and a guide for the next person

Written 26 December 2026, for [plan 117](../117-nine-features-and-0-7-0.md). What was seen on the Deck is in
[the Deck rows](../../testing-plan-117.md). What a player reads is in [the changelog](../../../CHANGELOG.md).

## 1. What a player notices

- One choice, Auto or Quick, in place of three settings. "Tell me more" under a Quick answer.
- Four tabs with plain names: Search, bonsAI, AI, Settings.
- A long answer shows its start and "Show the rest".
- While waiting, one line says what is happening and about how long is left.
- Press the running game's name to see the achievements you still miss.
- After a boss, bonsAI asks once whether the advice worked.
- A small card asks for a permission at the moment it is needed.
- Suggestion buttons can be Two, One or Off.
- Story spoilers stay covered more reliably, also while the answer is written.
- The library is called "Knowledge base" and says what is in it.

## 2. The pieces

### Four tabs and plain names

Permissions and About became folded sections inside Settings. The AI tab is the old Ollama tab. A panel last left on
a removed tab opens on Settings.

- `src/features/plugin-shell/tabTitles.tsx` (which tabs exist, their words and icons)
- `src/features/settings/settingsTabFolds.ts` (section names, order and summary lines)
- `src/features/settings/sections/PermissionsSection.tsx`
- `src/features/permissions/permissionLinks.ts` and `src/features/search-tab/bonsaiSettingJump.ts` (links and Search)

Every "turn this on" link and every Search result goes the same way: open Settings, open the section, highlight the
row. B goes back. **Before you change it:** a section keeps its inner name when the words on screen change. Links and
the Deck's saved walks find it by that name.

### Auto and Quick, "Tell me more", and Deep in gray

The screen sends one word, Auto or Quick, with each question. The back end reads what kind of question it is (plain,
steps for a boss or place, or trouble such as a crash) and makes one plan: how to answer, how long, and whether to
think first. Everything later reads that plan. It is saved with the answer.

- `py_modules/backend/ask/answer_plan.py` (the table of six cases)
- `py_modules/backend/ask/auto_mode_join.py` (makes the plan at the start of a question)
- `src/features/ask/bar/MainTabAskModeMenuPopover.tsx` (the menu, with the gray Deep line)
- `src/features/answer/transcript/tellMeMore.ts`
- `src/features/ask/flow/answerWay.ts` (which way a question goes when it is asked again)

"Tell me more" asks the same question again on Auto, this once. Your choice stays Quick. A suggestion that wants a
boss's steps does the same. "Too short" too. Deep is only words in the menu. It cannot be pressed and is never sent.

**Before you change it:** Auto does not answer in two or three sentences. That was tried and lost warnings about lost
files. Nobody gets thinking without having said yes to its notice.

### The short answer that folds, "Show the rest"

A finished answer taller than its room shows about 300 letters (at most about 500) and one button. It folds one
second after your next press, not while you only read. Saved answers come already folded. Copy and Save still hold
the whole answer. bonsAI's own warning lines at the end stay in sight.

- `src/features/answer/fold/whereAnswerFolds.ts` (where the cut goes)
- `src/features/answer/fold/useAnswerFold.ts` (when it folds, and how the page stays still)
- `src/features/answer/fold/FoldableAnswer.tsx` (draws it, and "Tell me more" in the same spot)

**Before you change it:** folding may move the page only once. It never folds while the highlight is inside the
answer. Read the notes at the top of the second file first.

### The waiting line

The back end keeps a few of this machine's own waits, sorted by AI, game or no game, and awake or asleep. From the
last five it says how long the next one usually takes. The screen counts down on its own. Nothing shows for the first
1.2 seconds, so an AI that is awake shows no line. With nothing on file, no time is given.

- `py_modules/backend/ask/answer_wait_times.py`
- `py_modules/backend/ask/ollama_loading_line.py` (builds what the status sends)
- `src/features/answer/reasoning/waitWords.ts` (the words)
- `src/features/answer/reasoning/AnswerWaitLine.tsx` and `answerWaitStore.ts` in the same folder

**Before you change it:** the reading is held beside the screen, not as ordinary screen state. Otherwise every tick
draws the whole plugin again. Beside a heavy game the times shown were far too short (the Deck rows, filed).

### "What am I missing?" (achievements)

The screen asks Steam for the game's achievements. With one or more missing, the game's name in the question box is a
button. The list opens on the Search tab, hidden ones covered. A press asks `How do I get “name”?`. Steam's own words
for that achievement travel beside the question, not inside it.

- `src/features/achievements/steamAchievements.ts` (reads Steam, never errors, only "no list")
- `src/features/achievements/achievementsStore.ts` and `AchievementsView.tsx` (the list)
- `src/features/achievements/askedAchievement.ts` (the question, and finding it again)
- `py_modules/backend/ask/asked_achievement.py` (what the AI reads)

**Before you change it:** Steam's words come from outside. They are fenced off and marked as never an instruction.
They hand over the names of hidden achievements, so covering them is our job.

### "Did it work?" and "I beat ..."

When the newest answer was boss advice, and you open bonsAI at least five minutes later (at most two days), two
buttons take the place of the suggestions. "I beat ..." marks the answer green. "Still stuck" asks which step goes
wrong and sends one question that says what you tried.

- `src/features/strategy/didItWork.ts` (the rules, no screen)
- `src/features/strategy/useDidItWork.tsx` (the buttons and what they do)
- `src/features/strategy/WhichStepCard.tsx`

**Before you change it:** bonsAI knows it was a boss only from a boss note in the knowledge base. Without notes it
never asks. It asks once per boss and chat.

### The permission cards

Instead of sending you to a settings tab, a small card asks where the permission is needed: a crash question (log and
screenshots), the microphone, the screenshot list, saving an answer. Allow saves first and only then goes on.

- `src/features/permissions/AllowCard.tsx` (the card)
- `src/features/permissions/savePermission.ts` (save, then continue, undo on failure)
- `src/features/permissions/useLogQuestionCard.tsx` (the crash question that waits)
- `py_modules/backend/ask/log_question_rule.py` (which questions are about a crash)

The back end checks every permission again on its own. **Before you change it:** the highlight starts on Not now, and
Allow does nothing for half a second (`src/shared/useConfirmGap.ts`). A quick second tap once landed on Allow.

### The suggestion chips switch

One Settings row, Two, One or Off. Off keeps the help button and the screenshot offer. Anyone who had one keeps one.

- `src/features/settings/SettingsTabSuggestionChipsRow.tsx`
- `src/features/preset-carousel/MainTabPresetAnimatedChips.tsx` and `presetDecodeSlots.tsx` (the row)

**Before you change it:** the count can change while the row is on screen. Test going from two to one, live.

### Covers for story spoilers while an answer is written

The answer is covered twice: live, on every piece as it arrives, and once when it is finished. Both use the same list
of names. On the screen, a cover opens by itself only when it names just what you asked about.

- `py_modules/backend/answer/response_verify.py` (the live cover and the finished one)
- `py_modules/backend/ask/ollama_ask_service.py` (runs the live cover)
- `py_modules/backend/ask/live_answer_feed.py` (hands the answer so far to the screen)
- `src/features/spoilers/askedNameInCover.ts` (may this cover open by itself?)

Some notes are found but held back from the AI. Their boss names must still reach the live cover, or the name shows
until the answer ends. **Before you change it:** check the thinking text too, not only the answer.

### The panel's height, with Steam's keyboard and beside a game

bonsAI pins its panel to a fixed height. Steam's keyboard makes the page shorter. Beside a game Steam adds a bar
above and one below, 40 points each. So each pinned box also gets a limit: never past the bottom of the page.

- `src/shared/pageFit.ts` (the limit)
- `src/features/plugin-shell/useQamPanelHeightGuard.ts` (measures and pins)
- `src/features/chats/title/deckyHeaderShape.ts` (Decky's own page)
- `src/features/plugin-shell/tabBodyViewport.ts` (the scrolling part of a tab)

**Before you change it:** never measure while Quick Access is put away, while another of its pages is in front, or
while the keyboard is up. A short number read then stays. The test page draws all of that in random order
(`src/features/chats/title/topStripKeyboard.test.tsx`, "every order of a game"). See section 4.

### The library called "Knowledge base"

"Game notes" left out the Steam, Linux and Proton tips, 185 of 1,117 entries (commit `ebf81a945`). So the screen says
"Knowledge base" again, with a gray line giving the number of games.

- `src/features/knowledge-library/KnowledgeBaseSection.tsx`
- `src/features/search-tab/bonsaiSettingsIndex.ts` (Search still finds "game notes")

**Before you change it:** only words on screen moved. Setting names, stored files and the words sent to the AI did
not. One heading the AI reads still says "Local knowledge base" (on the roadmap).

### The release robot that makes a draft

Before, a new version on main went public by itself. Now only a pushed version tag publishes. Everything else makes a
draft. Pressing Publish puts the tag on the exact commit that was built.

- `.github/workflows/build-plugin-zip.yml`
- `tests/test_release_workflow.py` (holds the rules)
- `docs/planning/assets/117-release.md` (the steps of a release)

**Before you change it:** Publish makes a tag, and the tag starts the robot again. A public release with its zip must
be left alone.

## 3. What was tried and dropped, and why

Each had a pass line fixed before anybody saw a result (section 5 of the plan, numbers from its log in section 13).

- **The second part of an answer** (short first, the long part by itself). Short answers were short, but dropped a
  warning about lost files. A rule that added it caught 7 of 20 risky questions, and 18 were needed. The long part
  also repeated the short one in 3 of 20, where 2 were allowed. "Tell me more" is a whole new answer instead.
- **Steps at once for a boss.** 11 of 20 lists were good, 16 were needed. Some steps said the opposite of the note.
  The buttons "Where are you at?" stay, and "Give me steps" is dropped.
- **Titles in long answers** (folded headings). Titles came in 55 of 55 answers, but with 38 wrong facts against 34
  without. Some were lists of empty titles. Every long answer folds as "Show the rest".
- **Deep.** With thinking it got 91 of 100 facts, without thinking 92, today's Auto 85. Answers with something wrong
  were 22, 19 and 13 of 60. You picked only Auto and Quick. It stands in the menu in gray.

## 4. What went wrong on the way, and how it was cured

- **The panel was nearly empty after a game ended.** Steam puts Quick Access away by itself then. A new look at the
  page read a page that was not drawn and pinned bonsAI to 14 points. Now nothing is read or written while the menu is
  away, a pinned height is never replaced by a shorter one, and a wrong height heals at the next opening. A second
  fault left the question box too high after a game, because the limit was not written again when the bars went.
  *Lesson: a height read at the wrong moment sticks.*
- **bonsAI was empty when the menu opened on another page.** Quick Access opened on Performance, then the plug: only
  the tab bar and the chat's name, 13 of 13 times beside a game and 3 of 3 without one. Steam draws bonsAI hidden then.
  It looked for its size for about a second, gave up, and nothing told it when it came into view. Now one watcher of
  the panel's own page does (`useQamPanelHeightGuard.ts`, `db538c9c5` and `c388ab055`). On the Deck it was whole 23 of
  23 times, and in 16 of 16 game endings. For one frame, about 0.1 s, the empty panel can still be seen.
  *Lesson: a piece drawn while it is hidden measures nothing. Something has to tell it when it is shown.*
- **Steam's keyboard stayed open after Enter.** Our own code called it off. Putting the highlight back on the box
  cancelled the close that was about to happen. A send now closes the keyboard itself, then moves the highlight.
  *Lesson: two parts of our own code can undo each other. Read what Steam's page really does.*
- **A boss's name showed while the answer was written.** The finished answer was covered, the live one and the
  thinking were not, because the live cover read names only from text sent to the AI. *Lesson: what is checked at the
  end must also be checked on the way.*
- **Going from two suggestions to one crashed the whole plugin.** The row was drawn once more with both. 0.6.0 had the
  same fault. It was seen on the Deck. *Lesson: test a setting while its screen is showing.*
- **A second tap could switch on screenshots and game logs.** The finger that opened the list landed on Allow. Allow
  is now deaf for half a second. *Lesson: a new button can appear under a finger that is still tapping.*
- **The release robot would have published by itself.** It was found while planning the release, before the merge,
  and fixed. *Lesson: read what the robot does before you need it.*

## 5. What is not done, and where it is written down

- **0.7.0 is not out yet.** When this was written, main was still at 0.6.0 and had no 0.7.0 tag. The steps are in
  [how 0.7.0 goes out](117-release.md). You press Publish.
- **After a game ends with bonsAI in front, everything sits 1 point low** until the plugin is loaded again. No eye sees
  it. It is on the roadmap.
- **Owed rows** are marked OWED in [the Deck rows](../../testing-plan-117.md).
- **Known limits a player can meet:** a Quick answer can leave out a warning about losing files. Newer notes are not
  in the downloadable library yet. The parental lock was tried only with a stand-in. See the changelog.
- **Smaller faults found on the way** are on [the roadmap](../../roadmap.md), many marked "plan 117". Some wait for a
  drawing you pick.
- **Deep** waits for more work. Titles in long answers are a question for you for 0.7.1 (the plan's log).
