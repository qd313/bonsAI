# Mock-up board 28: three small calls

Made on 2026-12-27 for [plan 118](../../planning/118-bugs-first-and-settings-by-asking.md), to be read on a phone. Three tabs, one question each. **Picked on 2026-12-28.** The page: https://claude.ai/artifact/TUFdEEAUMvRVWD79GvsYae (private).

| Tab | Question | Ways (★ = suggested) | Pick |
|---|---|---|---|
| 1, `b28-t1` | The box "Also install the starter models?": what should Cancel do? (`a1`) | A as today, it still downloads the AI program. B ★ Cancel stops everything, and a third button "Only the AI program". C two rows to tick, and "Install" | **C.** Note: "Don't call it AI program, just call it Ollama" |
| 2, `b28-t2` | What stands under your question while the AI thinks? (`a2`) | A as today, nothing. B ★ "Thinking" and the seconds. C the newest line of the thinking, dim | **C** |
| 3, `b28-t3` | The search did not work. What do you see? (`a3`) | A as today, "Nothing has ...". B ★ a line in the place of the results, the real error, "Try again". C a pop-up | **B** |

"Like" reads **Build this**. Pick ids: `b28-t1-a1-A` to `-C`, `b28-t2-a2-A` to `-C`, `b28-t3-a3-A` to `-C`. The store has the collections `picks` and `comments`. A note about a whole tab has the key
`b28-t1-overall` and so on. Each tab lists what was decided for the maintainer (the `settled` field). The button at the end of tab 3 takes the star wherever nothing is picked.

## What is real and what is not

**Tab 1**
- The words of A are the plugin's own (`localOllamaStarterSet.tsx`). Cancel was seen downloading on the Deck on 16 December (`workshop:test-evidence/plan111-P111-W23-STARTER-BOX-ON.json`), about 400 MB before a second Cancel.
- The box is 660 points wide on the Deck, too wide for a phone. So it is drawn twice: folded to a phone's width, to read and press, and in its true shape, smaller. A's true shape came out at 244 points inside, the
  same as measured on the Deck. B is as tall as A. C is 291, and about 317 with Large text. The Deck's own screen has room for 351 (measured with Arial stretched to the widths of the Deck's letters).
- **Boxes with three buttons that exist:** the first-time box, three in a row with the safe one on the right (`FirstRunWhereAiRunsModal.tsx`), and "Choose download location", three rows with "Not now" on top
  (`RagCorpusStoragePickerModal.tsx`). B takes the first, C takes the first-time box's rows to tick. The shared box that A uses today holds two buttons only (`TwoButtonConfirmModal.tsx`).
- The presses in the table are counted from the drawing: Left and Right step between the buttons. On C, Up from Cancel goes to the row, and Down from the row to "Install".
- "Install both", "Only the AI program", "the AI program (Ollama)" and the words on C's rows are new.

**Tab 2**
- The question, its 22 seconds, the thinking and the answer are the Deck's own AI, 24 December, not one word changed. The seconds of the single lines are worked out from their length. The wait before the first thought is an example.
- That AI wrote its thinking under headings, so today it shows headings. The cards show the same lines as an AI without headings would write them. C leaves out what the plugin's older clean-up leaves out
  (`tidyReasoningText` with `dropRuleChecklist`), so what stands there is what would get through.
- **It is rare.** Only the Developer tab's Thinking row makes an AI think (`answer_plan.py`). All 19 thinking texts of the Deck's AI that were found (10 from the Deck, 9 from the PC on 17 September) have headings from the start.
  The empty 22 seconds were seen with a scripted stand-in (`workshop:test-evidence/plan118-T3-THINK.json`). No real AI without headings was tried.
- **C goes against an earlier pick.** On 27 September the maintainer took everything but the headings out of the live thinking (row F3-THINK in `docs/archive/testing-closed-2026.md`): it showed our instructions, and a note word for word for 8 seconds
  (`workshop:test-evidence/plan72-F3-THINK.json`). The card says so.

**Tab 3**
- Today is worse than silence. A failed read comes back as an empty list (`searchApi.ts`), so the tab says "Nothing has “mantis”", or "You have not kept any notes yet." The word buttons and the games are missing too.
- Read in the code, never seen failing on the Deck. The error is the text the code would give after its 15 seconds (`deckyCall.ts`).
- "mantis", its matches and the word buttons are from Deck pictures (named in `src/73-search.js`). The five settings for "screenshot" are what the plugin's own list finds. The note "I play with a controller." and the chat "What do I see in this screenshot" are examples.
- The search words that come with bonsAI (`useIntentPacks.ts`) can fail as well. A person cannot add any in the app. The board decides: the tab stays quiet and the error goes to the log.

`sh build.sh` joins the parts into `bonsai-board-28.html` (git-ignored). It reads the kit from board 2, the waiting marks from board 11, the drawn pieces from board 22 and the look of the AI tab from board 25's
second tab, so those folders must stay. The four font ids in `build.sh` are the page's own copies. Pictures at a phone's size: `../mockup-board-22/shoot.mjs`.
