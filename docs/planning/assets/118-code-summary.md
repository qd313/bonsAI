# Plan 118: the code work

Written 27 December 2026. The plain version is [the developer guide](118-developer-guide.md). A "package" is one job
given to one helper. There were about fifty, numbered as in [the briefs](118-lane-briefs.md) and past them. Since 0.7.0
that is over 300 commits, about 9,400 code lines added and 2,300 removed (tests and documents not counted). Version
0.7.1 (`fe5ba3d2d`), 27 December 2026.

`…/` stands for `py_modules/backend/`.

## What changed, by group

### Hidden words (packages 1, 2, 4, 6, 27, 29, 44, 45, 48, 51 and the repairs)

| What | Files | Commits |
|---|---|---|
| A name is matched as it reads: marks, apostrophes, spaces, hyphens | `…/spoilers/name_reading.py`, `…/spoilers/protected_name_matching.py`, `src/features/spoilers/readNamesAsSeen.ts` | `69ea2dd72`, `4fda42c68` |
| Note titles that hold a place, a bracket or several bosses | `…/spoilers/name_in_place_titles.py`, `…/spoilers/strategy_spoiler_policy.py` | `ae303f97d`, `08168c485`, `e1c2708f0` |
| Broken and stuck cover marks | `…/spoilers/stuck_closing_mark.py`, `…/spoilers/set_covers_apart.py`, `…/answer/stray_spoiler_closers.py`, `src/features/spoilers/shutLeftOpenBlocks.ts` | `8234cf900`, `ae9884384`, `21578679f` |
| Thinking, status line, chat name, step list, Spy list | `…/spoilers/thinking_covers.py`, `…/spoilers/step_list_names.py`, `…/answer/response_verify.py` | `6666b895c`, `4ca84cf51`, `8d213b784`, `c5f703cc9`, `dfc224eb3` |
| An opened cover stays open only for those words | `src/features/spoilers/openedCoverWords.ts` | `bbe9b7f0c`, `48743e6c2` |

The text is never rewritten to be compared. It is read a second way beside the old letter-for-letter rule, so nothing
that was covered can open.

### Answers while they are written (3, 5, 11, 11b, 47, 49)

| What | Files | Commits |
|---|---|---|
| Finished words stay while the last part grows | `src/features/answer/bubble/buildAnswerSections.tsx`, `src/features/answer/stream/streamMarkdownPrepare.ts` | `9cbc3d834`, `ca1cd17a7` |
| Power block taken out, copied power limits cut | `…/power/tdp_block.py`, `…/power/copied_range.py` | `7c84b069f`, `3569db6e8`, `5b744c506` |
| Status tags and the copied example sentence | `…/answer/stray_status_closers.py`, `…/answer/copied_status_example.py` | `2043e2220`, `919e7cb6e` |
| Broken choice lists, code boxes left open | `…/strategy/box_left_open.py`, `…/strategy/strategy_guide_parse.py`, `…/strategy/unread_menu_block.py` | `bf283f6ea`, `787380237`, `5e9d34913` |
| Sums and arrows read as signs | `src/features/answer/markdown/plainMathSigns.ts` | `251d61134`, `08f454bc4` |

The copied power limits are cut from the answer, not from what the AI is told. Leaving them out of the instructions
would have taken them from power questions that use no power word.

### Question box, Stop, X, pictures (7, 16, 23, 43, 46)

| What | Files | Commits |
|---|---|---|
| Typed words and pictures kept, two crash questions | `src/features/ask/flow/questionBox.ts`, `heldLogQuestion.ts`, `picturesAskedWith.ts` | `447dc95c0`, `3ef1adc03`, `31a5ed626` |
| Fast second press does nothing | `src/shared/dpad/ignoreFastA.ts`, `src/features/ask/bar/questionBoxFastPress.ts` | `6028c3ccf`, `98e783302`, `ddced1c98` |
| Stop early, Stop from another chat, X leaves "Stopped." | `src/features/ask/flow/useBonsaiAskOrchestration.ts`, `applyBackgroundStatus.ts` | `8da6e9002`, `a232afe61`, `68c9dfeeb` |
| Picture sign, pictures with no game | `src/features/answer/transcript/pictureBadge.tsx`, `src/features/ask/flow/questionPictures.ts` | `78362b988`, `a61895032` |

### Chats and the summary (10, 31, 34, 41, 50)

| What | Files | Commits |
|---|---|---|
| A question's game, and what goes along with it | `…/chats/chat_turn_game.py`, `…/chats/chat_memory_service.py`, `…/chats/chat_summary_service.py` | `13fdd13a9`, `3b6cb3a3d`, `e6c1cab15` |
| New chat saved only when asked, newest 200 entries | `src/features/chats/slots/useChatSlots.ts`, `…/chats/chat_slot_service.py` | `70917037a`, `f7a8cc960` |
| "Sum up" keeps the menu open | `src/features/chats/sum-up/useMenuSumUpView.ts`, `src/features/chats/title/ChatsMenu.tsx` | `011c3e1e2` |
| Kids lock holds on the back end too | `…/settings/settings_service.py`, `src/features/models/kidsLockSwitches.ts` | `3ab5b9c12` |

### Highlight and reading place without the page's focus (13, 14, 15, 17, 24, 52)

| What | Files | Commits |
|---|---|---|
| Hear Steam's own call once per landing | `src/shared/dpad/highlightCalls.ts`, `src/shared/dpad/coverRing.ts` | `580180cc8`, `7de2eb897`, `575d83025` |
| Small menus: placed first, then the highlight | `src/shared/dpad/useMenuUnderButton.ts` | `d78d59efb`, `fd40340ac` |
| Steam's own scroll switched off for the thinking block | `src/features/answer/reasoning/reasoningBlockReading.ts` | `195c1d18f`, `6df6868fb` |
| Same place when you come back to the tab | `src/features/answer/bubble/holdPlaceOnReturn.ts` | `11c3e60a7`, `19f1ac7fe` |
| Search, rename, language list, round of tabs | `src/features/search-tab/useSearchNav.ts`, `src/features/chats/slots/keptChatList.ts`, `src/features/about/languageRowReturn.ts`, `src/features/answer/details/DetailsSlot.tsx` | `1c34d276e`, `54eb5a04b`, `c723f6ac3`, `fb626cdd3` |

Steam gives the page's focus, then starts its own glide, then calls the control. Our landing runs in the first step, so
the glide undid it.

### AI tab and failures (18, 18b, 42, 46, 49)

| What | Files | Commits |
|---|---|---|
| Five states of the Deck's AI, "Checking…" | `src/features/ai-connection/deckAiState.ts`, `OllamaWhereAiRunsSection.tsx` | `84a9b50a1`, `6a809126d` |
| Repair downloads the program only | `…/ollama/local_ollama_setup_service.py`, `…/ollama/ollama_server_restart.py` | `caa9aaee7` |
| Plain words and the real error | `…/core/failure_words.py`, `src/shared/failureWords.tsx`, `src/shared/failureToast.ts`, `…/ask/no_models_reply.py` | `24966dde8`, `bcdcc7959`, `af54671b4`, `8dfb3f332` |

### The Proton folder (30, 30b)

`main.py`, `…/ask/proton_data_folder.py`, `…/ask/proton_data_which_game.py`, `…/ask/proton_folder_card.py`,
`src/features/proton-folder/`. Commits `05d79670e`, `15f84ebd3`. Two calls: one says which game may be asked about, one
names the folder after your press. The AI is told no folder.

### Reading the question, honest lines, small looks (8, 9, 12, 19 to 22, 26, 28, 32)

| What | Files | Commits |
|---|---|---|
| Boss and place wordings, log card, power and heat | `…/ask/auto_mode_play_shapes.py`, `…/ask/log_question_rule.py`, `…/power/tdp_intent.py`, `…/knowledge/compat_topic_router.py` | `ba81c82ee`, `b1d7b45bd`, `c51ca850f`, `d35581c26`, `4474c7c8e` |
| Safety line, "No close match", achievements | `…/answer/copy_as_backup.py`, `…/knowledge/kb_spelling.py`, `…/knowledge/kb_achievement_notes.py` | `484a8d18a`, `c9363033b`, `44c3220bc` |
| Waiting time for each game | `…/ask/answer_wait_times.py` | `3028104d9`, `d0f7f69b9` |
| Plain words in "Show details", suggestion buttons | `src/features/answer/details/plainChipWords.ts`, `src/features/preset-carousel/useChipReaskTriggers.ts` | `7916cf30c`, `dc59e165a`, `98a654969` |

Package 28 (notes) is **not** joined. It is on branch `refactor/p118-28-notes`.

### After test build 4 (packages 47 to 52 and 56, and the last mends)

| What | Files | Commits |
|---|---|---|
| Covers wait for the notes, the tip hides what Copy hides, old answers go by their own record | `src/features/answer/transcript/MainTabChatTranscript.tsx`, `src/features/answer/reply-actions/useReplySuggestTip.ts` | `effaf9e3e`, `fd616dd88`, `196fb76a4` |
| Endings beside the cover, pairs and typed spellings, "boss then" | `…/answer/response_verify.py`, `…/spoilers/name_in_place_titles.py`, `src/features/spoilers/askedNameInCover.ts` | `b4d7feef4`, `506064ef4`, `64d4717c3` |
| A box left open behind a bullet, a power block stuck to words | `…/strategy/box_left_open.py`, `…/power/tdp_block.py` | `a5c946f33`, `9e73247ad` |
| The newest question keeps the highlight, a long note is read to its end | `src/features/answer/transcript/openedQuestion.ts`, `src/features/knowledge-library/buildKbNotesBlockElement.tsx` | `ef6fb2627`, `9f67db066`, `81b9dabeb` |
| Pop-ups wait for the panel, the policy button's frame | `src/shared/onceThePanelIsBack.ts`, `src/styles/gamepadFocusRing.ts` | `a943cb691`, `f4c6c4d31` |
| The last mends: one press read once, closing with the focus lost, the back-up warning | `src/features/knowledge-library/buildKbNotesBlockElement.tsx`, `src/features/answer/transcript/openedQuestion.ts`, `src/features/spoilers/shutLeftOpenBlocks.ts` | `d853959aa`, `1d9c26b94`, `474a1037d` |
| A hidden part deep in a list ends at its own mark; one that ran on never opens by a name | `…/spoilers/fence_marks_on_own_line.py`, `src/features/spoilers/unwrapAskedEntitySpoilerFences.ts` | `4d5d9b0bd`, `50e7f1caa` |
| A hidden part opens for the boss asked about only from its own first paragraph, once its own end has come | `src/features/spoilers/unwrapAskedEntitySpoilerFences.ts`, `…/spoilers/fence_marks_on_own_line.py`, `…/answer/soft_continue_spoiler_join.py` | `6bacaf60a`, `8e969d4be`, `a1821bdbb`, `bcfb74301` |
| Up no longer goes round in a circle in an answer | `src/features/answer/bubble/answerBubbleWordsUp.ts` | `d2463b51c` |

**Built, not in 0.7.1** (branch `refactor/p118-after`): words after a cover in a list, six small finds, and the
hidden-words comparison as a tool (`scripts/hidden_words/compare.py`).

### Tests that reach no real address (33)

`tests/no_real_network.py`, `tests/sitecustomize.py`, `src/test-harness/noRealNetwork.ts`. Commits `0e71afde8`,
`102c1d185`, `ba3b00709`.

## Unexpected things, and how they were met

1. **The hidden-words comparison always ran with a name to protect.** With none, the covering code gave up early, and
   the Deck showed hidden words on a Quick answer. It now runs both ways (`16ad30369`, `e48580382`, `21578679f`).
2. **The comparison went blind.** After the live screen changed, it said "nothing opened" for anything. It was mended,
   every comparison was run again, and a planted leak now proves it sees.
3. **The first cure for the opened thinking made the page slide** (`e298de96b`). Its margin made Steam pick the other
   edge. The Deck showed it, and the block now switches Steam's scroll off (`6df6868fb`).
4. **A repair downloaded models.** It ran the update's job, which fetches many gigabytes. Repair is now its own run
   (`caa9aaee7`).
5. **A small drawing could freeze the plugin**, in 0.7.0 too. Twelve plus signs took a minute for each piece of an
   answer. The second reader found it, and ten patterns were rewritten (`9dcce57be`).
6. **Names stood open in 0.7.0.** Another chat of yours saw that bold, hyphen or curly apostrophe got past, and that 61
   of 348 boss and enemy titles end in a bracket that nobody writes. Both were checked and mended.
7. **The AI's status line was never covered by name.** The helper doing the spellings found it (`4ca84cf51`).
8. **A game's Proton folder is where its data is, not where it is installed.** The first build named an empty leftover
   on the SD card. The rule was rewritten and tried on your Deck, reading only (`15f84ebd3`).
9. **179 back-end tests reached a real address**, one of them trying to restart the AI on the PC. A guard now fails such
   a test by name.
10. **New rules for the AI missed their pass line and stayed out:** the wide crash rule, the mods rule, the follow-up
    rule, the "which game" check, the three memory ideas, the new heading over the notes, the story-ending question and
    both tries at settings by asking. The numbers are in the guide.
11. **The app refused some helpers their own copy of the repo.** They worked in private clones, and their commits were
    fetched from there.
12. **The PC ran low on memory** while another chat measured AI models. No helper could start for about a quarter hour.
    Asking for one model at a time cured most of it.
13. **The first copy of the last build to the Deck broke off** at 0.5 of 4.3 MB, and the tool said nothing. Only the
    fingerprint showed it.
14. **A pop-up made as a box closes is covered by Quick Access** after a tenth of a second (`a943cb691`).
15. **The comparison tool found a fault of 0.7.1 that 0.7.0 did not have:** a name left in a code box (`9e73247ad`).
16. **The comparison never asked about a boss by name,** so it could not see five faults with hidden words, four of them
    in 0.7.0 too. Readers found four and the comparison, once taught, the fifth. The tool that does this is on
    `refactor/p118-after`.

## The trial: helpers think one step harder

Counted 27 December, about 15:40; later work is not in these numbers. The table of runs is in
[the model plan](../33-model-routing.md), section 4b.

| Number | 0.7.0 session | Plan 118 | Worth keeping if |
|---|---|---|---|
| Sent back for a repair | 15 of 50 (30 in 100) | 25 of 49 (51 in 100) | 20 in 100 or less |
| Cost per finished piece, at list price, average | 6.1 dollars | 5.6 dollars | 9.1 or less |
| Deck checks that miss at the first try | about 1 in 7 | 17 of 124, about 1 in 7 | 1 in 10 or better |

Only the cost is inside its line. It is not a clean test, as the plan said before it started: the work differs. The call is
yours; [the plan's report](../118-bugs-first-and-settings-by-asking.md#12-the-report) has a recommendation.

## What could have made it easier

Said plainly, with no blame. Much of this ran at night.

- **Small calls waited.** The boards for settings by asking (27) and the three small questions (28), plus story
  endings, the Portal 2 words and two questions about how a question is read, had no answer by the morning. Each kept finished or
  drawn work out. Ten minutes on them before a night run would have helped. So would a "take the safe way" for each.
- **Usage windows.** Fifteen helpers at once filled a five-hour window in about an hour and a half, and nothing ran from
  about 18:35 to 21:50. Ten to twelve at once, or a start just after a reset, would avoid that pause.
- **One Deck.** It does about ten to twelve checks an hour, so it set the pace, and rows are still owed. A short list of
  "rows you care about most" would let the rest be tests only.
- **Three chats on one budget.** The release, the Deep test and this plan shared the PC's memory, the graphics card and
  the usage. Running one heavy chat at a time, or saying which goes first, would help. Closing spare VS Code windows
  freed memory too: they held about 10 GB.
- **For the next session, not for you:** the hidden-words comparison is a tool now, on `refactor/p118-after`. Twice it
  could not see what it was meant to see.

## Not done

- Some Deck checks did not run: two more games, Large with everything put back, and one reading of a tall paragraph.
- Saved Deck walks and README clips (packages 39 and 40), the late-highlight tests (35) and the tidying (36).
- Settings by asking (37b). Its matching part is on branch `refactor/p118-37a`.
