# 115 — The simpler app: one answer control, permissions in the chat, four tabs

Written 2026-12-22 by the planning chat (Opus 5.6) at commit `4caf2c228`, from your picks on
[board 14](../demos/mockup-board-14/README.md) ([live page](https://claude.ai/artifact/9WLFMWHUNrw2Ca1EDrD3ZJ)) and a fresh read of the code.
Sections 1 to 6 are for you. Sections 7 to 11 are for the one running the session.

**Status: PART OF [PLAN 117](117-nine-features-and-0-7-0.md) since 2026-12-24. Do not start it as a session of its own.** Its picks hold, and board 22 has the final looks. Where the two differ, plan 117 wins: Auto's ordinary answers are short now, with the long
part from Deep behind them, and nothing tells people about the new control after the update.

**Names this plan uses:** board 15 for the small drawings in section 4, checks named `P115-`, and the next free number in the decisions file.
Other chats take numbers too, so check all three at go.

## 1. What you would notice when this is done

- **One control in the question box: Auto, Quick or Deep.** New installs start on Auto. The four modes, Reply style and Thinking are gone
  from the everyday screens.
- **"Give me steps" under an answer** when you asked about a boss or a place and got no steps.
- **A crash question asks you in the chat** whether bonsAI may read the game's log. Allow, and the question goes on by itself.
- **The microphone, screenshots and saving to the Desktop ask the same way.** No more trips to another tab.
- **Four tabs: Search, bonsAI, AI, Settings.** Permissions and About are lines in Settings.
- **Plain names.** "Knowledge base (offline)" reads "Game notes" (back to Knowledge base on 2026-12-25). The full list is in section 7.

**What does not change:** spoiler covers, your saved chats, your notes, the models you have, and what the Kids lock keeps off.

## 2. Your picks

| Question | Building | You also liked |
|---|---|---|
| 1. What you pick from | Auto, Quick or Deep | |
| 2. When Auto misses that you are stuck | "Give me steps" under the answer | The same as a suggestion chip |
| 3. Where the old controls go | The hidden Developer tab. Caveman becomes a character | One folded line in the Ollama tab |
| 4. When a permission is asked for | Right after Ask | After a first answer |
| 5. Which switches ask this way | All of them. Downloads keep their own box | |
| 6. How many tabs | Four | |
| 7. The names | Plain names everywhere | |

**A fault I found while planning, and it comes first.** With the logs switch on, bonsAI still does not read the log for most ordinary crash
questions. I ran twelve through today's rules. Only three got the log: "why is my game crashing", "My Deck game crashes" and "crash with
Proton". "Why did my game crash?", "my game keeps crashing" and "game won't launch" did not. Auto knew all twelve were crash questions. Without
this fix the new card would almost never show. It is on the roadmap as a bug, and it is the first job of stage 1.

Where you liked two, the suggested one is built. Say so before go if you want the other.

**One drawing was corrected after your pick.** The rows on the Developer tab now each start on "Auto". As first drawn, "Thinking: Off" would
have fought with Deep.

## 3. How each choice answers

| | Auto | Quick | Deep |
|---|---|---|---|
| An ordinary question | As Speed does today | Two or three short sentences | The full answer Expert gives today, after thinking |
| A boss, a level, "I'm stuck" | Steps, as Strategy does today | Two or three short sentences, no steps | Steps, after thinking |
| A crash or a log | As Expert does today | Two or three short sentences | As Expert does today, after thinking |
| Spoiler covers | On | On | On |

**Underneath, the three old modes stay.** Much of bonsAI's care about notes, spoilers and memory hangs on them. The new control only decides
which one runs, how long the answer is and whether the AI thinks first. That keeps the risk small.

**Nobody loses a setting they chose.** The first time the new version opens, it reads the old settings once:

| You had | You get |
|---|---|
| Speed, Strategy or Auto | Auto |
| Expert, Detailed, or Thinking on | Deep |
| Terse | Quick. It wins over the line above |
| Caveman | The Caveman character, unless you already use a character |

**Not proven yet: that Deep is worth its wait.** I found no saved measurement of how much longer thinking takes with today's starter model. The
session measures it before anything is built on it (section 8, test 1).

## 4. Small drawings still to make (board 15)

Your picks settle the big shapes. These small ones show up on screen and were not drawn, so nothing here is built before your pick.

1. **The Allow card in the two places outside the chat:** the screenshot list, and the "Save note" box.
2. **The first open after the update.** One line that says the old modes are now Auto, Quick and Deep, or no line at all.
3. **The grey words in the empty question box** for Auto, Quick and Deep. Today each mode has its own hint.
4. **Permissions and About, opened, inside Settings** at Normal and Large text. Today their rows are bigger than the rows around them.
5. **The Caveman character:** its picture and its line in the picker.
6. **What the question box shows** when the Developer tab's own rows overrule the control.

The session draws them in its first hours. The rest of the work does not wait for them.

## 5. The order

| Stage | What | Why there |
|---|---|---|
| 0 | Board 15, three tests to find out, the "before" walks on the Deck | They decide details later stages need |
| 1 | Permissions in the chat | The smallest, and it needs nothing else |
| 2 | One answer control | It removes rows, so it comes before the tabs move |
| 3 | Four tabs, then plain names | Moving rows first means each name changes once |
| 4 | The guide, the README, pictures, the last Deck walk | They must show the finished app |

**Each stage works by itself.** If the session has to stop after one, the app is whole and you can keep it.

## 6. Calls in words: what holds if you say nothing

None of these changes what a screen looks like.

| # | The question | Holds if you say nothing |
|---|---|---|
| 1 | How long does "Not now" last for game logs? | For good, until you turn the switch on in Settings. Pressing the microphone or a save button always asks, because you pressed it |
| 2 | Ask about logs when no game is running? | No. There is no log to read then. Today's note shows anyway |
| 3 | You close the panel while the card waits | Your question goes back in the question box. Nothing is sent and nothing is allowed |
| 4 | "Give me steps" | It works like Retry: the same question, answered with steps, in place of the short answer |
| 5 | A suggestion chip that wants steps | It gets steps for that one question. Today it changes your mode for good |
| 6 | Deep, the first time | The notice that thinking is not checked for spoilers shows, as it does today. "Keep it off" still gives the longer answer |
| 7 | Search finds the old names | Yes, "Ollama" and "knowledge base" still find their settings |
| 8 | Which version this goes in | Not decided here. Nothing is released by this plan |
| 9 | Pushing | Nothing is pushed. You get the one command at the end |

---

## 7. The build, stage by stage

### Stage 1: permissions in the chat

| Lane | What | Model | Pass |
|---|---|---|---|
| P0 | The fault in section 2. Auto's own rule for a crash or a stutter decides who gets the log, not today's short list. The back end decides, and the screen asks it, so there is one list and not two. A slow-AI question gets no log | Opus medium | The twelve questions in section 2 all count. Twenty questions about games, power and slow answers do not |
| PA | One shared "allow this" action: save the permission first, and report it on only when the save went through. Build it from the save path the download box uses. Never allows anything under the Kids lock | Sonnet high | A failed save leaves the switch off and says so. Under the lock nothing is saved |
| PB | The card after Ask, for game logs and screenshots. Holds the question, then sends it once | Opus medium | Allow sends once with the log. Not now sends once without it. B or closing the panel sends nothing and the words are back in the box |
| PC | The same card for the microphone, saving, and the screenshot list | Sonnet high, after PB | Each action carries on after Allow, with no second press |
| PD | The three quiet lines (allowed just now, answered without it, Kids lock) and the old note removed | Sonnet high, with PB | The old note's words are nowhere in the app |

**The ring starts on "Not now".** The download box already does this, so an A pressed by habit allows nothing.

### Stage 2: one answer control

| Lane | What | Model | Pass |
|---|---|---|---|
| AA | The new saved setting, its rules on both sides, and the one-time reading of the old settings (section 3) | Sonnet high | Every row of the table in section 3 is a test. A second start changes nothing. A damaged settings file gives Auto |
| AB | The back end turns Auto, Quick or Deep into a mode, a length and a thinking level at the very start of a question | Opus medium | With Auto and nothing else set, the text sent to the AI is the same, letter for letter, as today's Auto |
| AC | The new short length for Quick: Terse's length without its menu of choices | Sonnet high | Test 2 in section 8 |
| AD | The menu in the question box: three lines with a sentence each | Opus medium | Opens on the current choice. Fits at Tiny and Large, on both screens. B closes it |
| AE | "Give me steps" | Opus medium | Shows only after an answer with no steps to a question that names something in the game's notes. Down from the answer reaches it |
| AF | The Developer tab's "Answer tuning", and the old rows leave the Ollama tab | Sonnet high | With every row on Auto, nothing changes. Hiding the Developer tab puts them all back on Auto |
| AG | Caveman as a character. The suggestion chips and starter questions that name old modes | Sonnet high | Technical words, numbers and warnings stay exact in ten answers |

### Stage 3: four tabs, plain names

| Lane | What | Model | Pass |
|---|---|---|---|
| TA | Permissions as a section of Settings, in the folded tabs' own row style | Opus medium | Every jump to a permission opens the section with the ring on its row, and B goes back |
| TB | About as a section of Settings, with its links, language and support picture | Opus medium | Every link and the language list are reached by D-pad, and nothing is behind the bar |
| TC | Text size, Remember and Suggestion chips become one "Chat" section. The two old tabs leave the bar. An old saved tab opens Settings | Sonnet high, after TA and TB | A Deck left on Permissions or About before the update opens on Settings, never on an empty page |
| TD | The names, in one place, then everywhere: rows, help lines, messages, and the instructions the AI gets | Sonnet high, last | A search for each old name finds only the Search words, the history pages and "Built on Ollama!" |

**The names**

| Today | New |
|---|---|
| Ollama (the tab) | AI |
| Knowledge base (offline) · Use local knowledge base | Game notes · Use the game notes (back to Knowledge base on 2026-12-25) |
| Connection tuning · Custom timeouts · Keep models loaded | Waiting and memory · Set my own wait limits · Keep the AI ready |
| Story spoilers (Strategy mode) | Spoilers |
| STT model | Speech model |
| AI voice & personality | Characters |
| Read game & screenshot context | Screenshots and game logs |
| Data | Reset and developer |

The one-line summaries beside each name change too, as drawn: "on this Deck", "hidden until you tap", "ready for 5 min".

### Stage 4: the words outside the app

The guide, the README, the troubleshooting page, the quick start inside the app, and the pictures that show old tabs or modes. New pictures
wait for your yes, as always. The history pages keep the old names.

## 8. Three tests to find out, before the work that leans on them

1. **Is Deep worth it?** Ten questions with known answers, on the Deck, no game: Auto against Expert with thinking on Balanced. Write down the
   wait before the first word, the whole time, and how many facts are right. **If Deep is slower and no better, stop and ask:** Deep could be
   the longer answer without thinking.
2. **Is Quick short and still right?** Twenty questions. At least 18 stay within three sentences, no menu code shows, and no warning about
   deleting files is lost. In October, Terse kept its length in most answers but often got its menu wrong. Quick has no menu.
3. **When would "Give me steps" show?** The hand-marked questions from Auto's own test, plus twenty worded like "Soul Master tips". It should
   show on at least 16 of those twenty, and on no more than 2 of twenty questions that need no steps. If it misses, bring the numbers and the
   chip idea you also liked.

Every test question gets new wording for every run.

## 9. What could go wrong, and what stops it

- **"Deep" already means something in old settings.** Both sides read a saved mode called "deep" as Expert. So the new choice gets its own
  setting and never goes in the old one.
- **A Deck left on a tab that no longer exists opens on an empty page.** The saved tab is not checked today. Lane TC checks it.
- **The AI tells people to open "the Ollama tab".** Its instructions name the tabs and the modes. Lane TD changes those too, and the answer
  tests run again after it.
- **Two word lists decide what a crash question is today,** one on the screen and one in the back end, kept in step by hand. Both miss most
  crash questions. Lane P0 leaves one. More logs will be read than today, so the five answers of P115-LOGS-ASKED are read for sense.
- **The switch covers two things,** screenshots and game logs. The card must name both. It does in the drawing.
- **A question sent twice.** The held question is the most delicate part of stage 1. Test a double press on Allow, a closed panel, a chat
  switch while it waits, and a second question typed over it.
- **The settings save waits a moment before it writes.** A question sent in that moment would run without the permission. Save first, then send.
- **Thinking can spoil a story before any cover is ready.** That is why today's notice stays.
- **About 200 test files name the old modes or styles.** Most stay true, because the modes stay underneath. A helper that finds itself
  rewriting tests by the dozen has gone wrong and stops.

**The session stops and asks when** test 1 or 3 misses, when a question is ever sent without your Allow being true, or when a stage fails its
Deck check twice.

## 10. The Deck checks

Each has its presses and its numbers written before it runs. No question goes in one of your chats.

| Row | What must be true |
|---|---|
| P115-PERM-ALLOW | A crash question beside a light game, switch off: the card shows, Left then A, one answer, and Show details says the log was read |
| P115-LOGS-ASKED | Switch on, a light game running: five everyday crash questions, and Show details says the log was read each time |
| P115-PERM-NOTNOW | A at once: one answer, switch still off, and the next crash question does not ask |
| P115-PERM-HELD | Panel closed while the card waits: words back in the box, nothing sent, switch off |
| P115-PERM-NOGAME | No game: no card, and the question just goes |
| P115-PERM-PRESSED | Microphone, save and screenshot list: the action carries on after Allow |
| P115-ANSWER-AUTO | Five questions of different kinds get the same mode as before the change |
| P115-ANSWER-QUICK | Five answers of three sentences or fewer, no menu |
| P115-ANSWER-DEEP | The notice shows once. The answer thinks first. A boss gets steps |
| P115-STEPS | "Soul Master tips" offers steps, one press gives them, and the ring is where the drawing says |
| P115-OLD-SETTINGS | Five saved settings files from the table in section 3, each opened once |
| P115-TABS-WALK | LB and RB through four tabs, and five with Developer on. Every section opened, walked down and up, at Normal and Large |
| P115-OLD-TAB | Last tab saved as Permissions, then About: the panel opens on Settings |
| P115-SEARCH-OLD-NAMES | "ollama", "knowledge base", "stt" and "permissions" each jump to the right row |
| P115-LOOK | The look check on every tab, on the outside monitor and on the Deck's own screen |

**Yours, by hand:** a finger on Allow and on the three choices, one evening of play on Auto, the Permissions section on the child account, and
whether Deep feels worth waiting for.

## 11. For the one running the session

- **Models:** Opus 5.6 extra-high runs it and lands. Helpers as named above. Fable 5.2 high reads every change that touches a permission, a
  spoiler or the saved settings before it lands. Every start names its model and effort. Read the usage before each batch.
- **At go:** check that plan 114 has reported and that the tree is clean. Read again every file named below, because plan 114 changes several of
  them (its lanes SM, UR, DK, MN, WD, TH and UC).
- **Before the first landing,** save the "before" walks of all six tabs, the menu and the troubleshooting note.
- **Landing, paperwork, waking and Deck blocks** follow [the runbook](../agents/bug-wave-runbook.md) and
  [the lane rules](../agents/lane-rules.md). Start the briefs from the facts below.
- **File sizes:** the chat transcript, the ask path and the settings schema are big already. New pieces go in files of their own. No limit is raised.

**Where things are today**

| What | Where |
|---|---|
| The mode's names, menu and hints | `src/features/ask/bar/askMode.ts`, `MainTabAskModeMenuPopover.tsx`, `askModeHints.ts` |
| What the screen does per mode (checklist, choice buttons, chips) | `src/features/ask/auto/effectiveAskMode.ts`, `src/features/plugin-shell/useTabAndModeGuardEffects.ts` |
| Auto's pick at the start of a question | `py_modules/backend/ask/auto_mode_join.py`, rules in `auto_mode_rules.py` |
| Length and thinking | `py_modules/backend/ask/ollama_ask_budgets.py`, `prompts/reply_style_blocks.py`, `prompts/answer_depth_blocks.py` |
| "deep" read as Expert | `sanitize_ask_mode` in `settings/settings_service.py`, `normalizeAskMode` in `bonsaiSettingsNormalizers.ts` |
| The thinking notice | `src/features/ai-connection/useThinkingNoticeGate.tsx` |
| Asking again in another mode for one question | the pending follow-up's own `askMode` in `src/features/ask/flow/useBonsaiAskOrchestration.ts` |
| Holding a question before it is sent | `holdAskAtChatLimit` in the same file |
| What the question names (for "Give me steps") | `asked_entity`, from `py_modules/backend/ask/ask_spoiler_rules.py` |
| Characters, both lists | `src/features/characters/characterCatalog.ts`, `py_modules/backend/characters/ai_character_service.py` |
| Today's note about logs | `ChatTranscriptHintRows.tsx`, `troubleshootHintDismissals.ts`, `troubleshootingAskHeuristic.ts` |
| The other permission messages | `PermissionDenyAction.tsx` (five uses), `MainTabMicPermissionHintRow.tsx`, words in `permissionDeepLink.ts` |
| A permission saved the safe way | `saveDownloadsPermission` in `src/features/downloads/downloadNotice.tsx` |
| Logs read only with a running game | `py_modules/backend/ask/ask_game_logs.py`, its rule `question_matches_troubleshooting_log_context` |
| Tab ids, names, order | `src/features/plugin-shell/tabTitles.tsx`, `useDeckyTabs.tsx` |
| The saved last tab, not checked | `resolveResumeTab` in `src/features/plugin-shell/pluginStorage.ts` |
| Folded sections and their summaries | `settingsTabFolds.ts`, `ollamaTabFolds.ts`, `src/features/folded-tabs/` |
| Jumps from Search and from messages | `bonsaiSettingsIndex.ts`, `bonsaiSettingJump.ts`, `usePermissionJump.ts`, `permissionJumpRegistry.ts` |
| Tab names in the AI's instructions | `OLLAMA_TAB_WHERE_AI_RUNS` in `core/constants.py`, `prompts/ask_topic_instructions.py` |

**Keep the tab ids and the old setting names in the code.** Only what a person reads changes. Saved settings, walks and tests hang on the ids.

## 12. Not in this plan

- Teaching Auto to look in the game's notes before it picks. It could make "Give me steps" rare. It is worth a test once this has run.
- The other two routes from the ideas board: clearer answers, and the game companion.
- New kinds of permission.

## 13. Before you say go

1. Plan 114 has reported.
2. Section 6: write back only where you disagree.
3. The Deck: official charger, monitor in, no game running, Steam's auto-sleep off while plugged in.
4. This PC: plugged in, Windows updates paused.
5. Open a new chat in the bonsAI folder, pick Opus 5.6 at extra-high effort, and say "Run plan 115".

## 14. The log

Empty until go.

## 15. The report

Written at the end.
