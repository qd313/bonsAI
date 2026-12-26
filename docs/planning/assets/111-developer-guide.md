# Plan 111 in the code: the work done, and a guide for the next person

Written 16 December 2026, at the end of [plan 111](../111-bugs-and-verify-toward-zero-fifth-sweep.md). Part 1 is the summary of
the code work, part 2 the plain guide.

## Part 1. The code work

148 code files changed (about 5,300 lines in, 1,100 out) and 120 test files (about 11,200 in).

### Where the changes are, by subject

| Subject | Files | What changed, technically |
|---|---|---|
| Memory check | `py_modules/backend/ollama/ollama_memory_guard.py`, `graphics_memory.py`, `ollama_loaded_size_store.py` | The need is now the larger of a measured row (`NEED_BY_TAG`) and Ollama's own figure plus 1,100 MB. Graphics memory is read from the card's two counters under `/sys/class/drm`. Sizes survive a restart. |
| What a stopped answer keeps | `py_modules/backend/ask/stop_keeps_prose.py`, `ollama_service.py`, `ollama_stream_delta.py`, `main.py` (`_cancelled_response_text`) | One place cleans kept text: covers closed, broken marks out, a cut mark at the end dropped, the safety warning added. A later part that fails goes the same way with a reason (`rest_missing`). |
| Broken marks, loops, empty answers | `py_modules/backend/answer/bonsai_stream_tags.py`, `answer_loop_stop.py`, `no_words_answers.py`, `strategy/unread_menu_block.py` | Prose around a broken status mark is kept, a cover on the same line stays shut, a repeating line is cut. |
| The answer's D-pad walk | `src/features/answer/bubble/answerBubbleNavigation.ts`, `answerBubbleHideLineUp.ts`, `answerBubbleBoxLanding.ts` | An opened cover's "tap to hide" is a stop both ways. With the page's focus lost, "the ring is inside the section" is no longer taken for "on the section". |
| AI models box | `src/features/models/pull-box/` | `pullModelsBoxRoom.ts` holds every height, so a test adds them up to five rows. `usePullModelWordsFold.ts` is the two-step B. `nextAskModel.ts` says who answers next. |
| Download words | `src/features/ai-connection/pullRunWords.ts`, `py_modules/backend/ollama/ollama_pull_failure_words.py` | A plain pull has its own words. "Was not kept" is said only when it is true. |
| Library download | `py_modules/backend/knowledge/rag_corpus_download_service.py` | Runs on a thread of its own. A cancel leaves a failed write in OpenSSL's per-thread error list, and the next download on a pooled thread tripped over it. |
| Confirm boxes | `src/shared/useConfirmGap.ts`, `TwoButtonConfirmModal.tsx` | The acting button ignores its first half second and every repeated press. |
| Search jump | `src/features/search-tab/bonsaiSettingJump.ts`, `src/shared/dpad/useTabBodyFocusScroll.ts` | The jump repeats the D-pad's own scroll rule for four seconds and stops when anything else scrolls. |
| Size watchers | `src/shared/sizeObserverOf.ts` | A size watcher made in the plugin's own page never reports on the Deck. Take it from the watched element's own window. |
| Log after a wipe | `py_modules/backend/settings/plugin_data_reset.py` | The wipe closes the running log file, deletes every log and opens it again. |
| Up from a whole answer | `answerBubbleUpFromWhole.ts` | The first Up takes the part in view, not 80 points of scrolling. |
| What the AI is told of a chat | `py_modules/backend/chats/plugin_worded_turns.py`, `chat_memory_service.py`, `chat_summary_plan.py` | A text the plugin wrote in the place of an answer (warning, error, refusal) is never handed on as the AI's words. Its question stays, once. |
| Own screenshot | `src/features/media/ownCaptureReopening.ts`, `preset-carousel/FreshScreenshotChip.tsx` | The one written exception where the plugin moves the ring by itself. |

### What popped up, and how it was handled

- **Landing one fix at a time took 20 minutes each.** Independent fixes now land in groups with one shared check run.
- **The runaway answer's real text was in an old scratch folder,** not in the evidence. The first fix, built from a
  description, would have let the real one through. Keep the real text of an odd answer in the evidence folder.
- **Step lists quoted words that a fix had just changed.** Each block got a short "what changed" note that wins over it.
- **Deck drivers run out of room** after about 200 calls. Blocks of three to five checks work. So do scripts that write to a
  file instead of replies of 7 KB.
- **A helper removed four older tests** while fixing. The second reader caught it. Count removed tests before a landing.
- **A driver refused the backup block** because one sentence its own rules wanted was missing. That is how it should be.
- **A check can pass and still be wrong.** The God of War check asked "does an answer come?" and one came, about the wrong thing. Read the
  answer itself, not only its time.
- **A file sat exactly at 400 lines,** so two good fixes together broke the size check. The room was made by moving one piece
  out, not by raising the limit.

### What would have made it easier

- Nothing large. Your picks came within the hour of each board, and that is why they were built and seen the same day.
- The outside screen plugged in on the first evening would have let that block ride along.
- A test chat with a nice name, kept for filming, would have made the README clips usable.

## Part 2. A plain guide: where to look when you work on one of these

- **"The warning shows, or does not, and I think it is wrong."** Read the log line that starts `ask_memory [ask]`. It names the
  model, what it needs and why, both memories, both limits and the verdict. A new model needs a measured row only if its real
  use beside a game is far from Ollama's own figure.
- **"Something is shown after Stop that should not be."** There is one door: `_cancelled_response_text`. The screen, the saved
  chat and the follow-up all read it. Change the cleaning there, never in the screen.
- **"The highlight goes to the wrong place in an answer."** Read `docs/focus-graph.md` first. It has every stop and the reason
  for it. Then write the walk as a test with the Deck's own numbers, before changing a line.
- **"One more thing must fit in the AI models box."** Add its height to `pullModelsBoxRoom.ts` and run the room test. Five whole
  rows at the top and four at every step is the maintainer's line.
- **"The AI wrote something odd."** The log now has an "answer shape" line without the answer's words. Save the real text as a
  test file before it is gone.
- **"A sentence for the screen."** Short, plain, no semicolons. Two tests stop a new one.
- **"A button that cannot be undone."** Use `TwoButtonConfirmModal`. It starts on Cancel and has the half second built in.
