# How to write a header here

House style for every file under `src/`, plus `main.py` and `py_modules/`. Parts of this are
checked by `scripts/check_headers.py`, which fails the build. See also [glossary.md](glossary.md).

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Who you are writing for](#who-you-are-writing-for)
- [The shape](#the-shape)
- [What a comment says](#what-a-comment-says)
- [What is checked, and what is not](#what-is-checked-and-what-is-not)
- [Notes on functions](#notes-on-functions)
- [Generated files](#generated-files)
- [Files that do not need a full header](#files-that-do-not-need-a-full-header)
- [Structure changes](#structure-changes)
- [The Ask path, in order](#the-ask-path-in-order)
<!-- /toc -->

## Who you are writing for

**Somebody who has never seen this code.** Not a colleague who already knows the system. That is
the whole rule, and it is the one thing that is easy to get wrong while writing something that
looks perfectly professional:

> Purpose: Map frontend settings snapshot input into the backend BonsaiSettings RPC payload shape.

That sentence is accurate and tells a newcomer nothing. Rewritten:

> Purpose: The Settings tab holds every setting under a screen-side name, spelled the way screen
> code spells things. The back end that writes them to disk knows the same settings under
> different names, spelled its own way. This file is the translation between the two.

Lead with what the thing does for a person using the plugin, then how it does it.

`python scripts/plain_words_check.py --file <path>` lists the terms of art in a header and prints
the everyday wording to use instead. It never fails a run, on purpose — a word list cannot tell
good writing from bad, and the cheapest way to pass one would be a thesaurus rather than an
explanation. Read its list, then decide. Keeping a term of art because it genuinely is the
clearest word is a fine answer; using one instead of explaining is not.

## The shape

```ts
/**
 * Title: what it is, in a few words
 * Purpose: what it is for and how it fits. Three to six sentences for a small
 *          helper, a paragraph for a normal file.
 * Used for: who uses it, in words
 * Solves: the problem it exists for
 * Does not: what a reader might expect to find here and will not
 * How it works: required over 400 lines of code — the main flow, numbered,
 *          naming the functions in order, as long as it needs
 * Gotchas: only when there are any — known traps, why odd code is odd
 */
```

Python modules use the same labels in the module docstring.

**Write as much as the file needs.** Length is not measured: the large-file count leaves out
comments and docstrings. If you catch yourself shortening an explanation to satisfy a number,
the number is wrong. Say so.

**Drawings are welcome** where a shape is easier seen than read — an order of checks, what sits
inside what on screen, the two routes a request can take.
[`capabilities.py`](../py_modules/backend/core/capabilities.py) draws the order its checks
happen in; [`buildAnswerBubbleElement.tsx`](../src/features/answer/bubble/buildAnswerBubbleElement.tsx) draws the
reply bubble. Do not add one for its own sake.

**Check every claim before you write it.** A header that confidently states something false is
worse than one that says nothing, because the next person believes it. Read the lines that make a
thing happen before writing what happens. Both worked examples above contained a confident
falsehood on their first draft, caught only by going and checking.

## What a comment says

**Say what the code does now, and why it has to be that way.** Do not tell the story of how it got
there. Leave out plan numbers, dates, helper names, test-row names, decision numbers, commit hashes
and words like "used to" or "the first fix". The history is in the commit log.

Keep the reason, though. If a comment is a reference wrapped round a real reason, write the reason
in plain words (an invented pair, for the shape only):

> Before: `// Plan 12, test row X: the ring stuck here, so we reset it first.`
>
> After: `// Reset the ring first, or it stays on the old button.`

Never invent a reason. If the old comment does not say why and the code does not show it, keep the
old words without the reference and leave the gap visible. A confident guess is worse than a gap.
Keep a pointer only where a number looks wrong without its proof, and put it at the number.

A comment inside style text (the CSS in a template string) is sent to the page along with the
styles, so it counts as code, not as a comment, when `scripts/comment_only_check.py` proves that
a change touched comments only.

## What is checked, and what is not

`scripts/check_headers.py` runs inside `scripts/verify.py` and fails the build on:

- any app file with no `Purpose:` line in its first 60 lines;
- any file over 400 lines of code with no `How it works:` line;
- a name written in backticks with brackets after it — `` `likeThis()` `` — that does not exist in
  that file and is not imported into it. A backticked word with no brackets is ordinary quoting
  and is not checked.

Nothing checks wording. That part is a person's judgement, which is why the examples above matter
more than the list.

## Notes on functions

Sixty lines and up: two or three sentences at the top saying what goes in, what comes out, and
what can go wrong. Over a hundred and twenty: a numbered list of the steps. Skip anything obvious —
plain getters, values passed straight through, one-line helpers.

Names of files and functions are allowed inside comments, and writing them is often the clearest
thing to do.

## Generated files

Two files are written from scratch on every commit, so a header typed into them disappears:

| File | Its header lives in |
|---|---|
| [`src/pluginVersion.ts`](../src/pluginVersion.ts) | [`scripts/sync-version-from-plugin.mjs`](../scripts/sync-version-from-plugin.mjs) |
| [`src/types/rpcMethods.ts`](../src/types/rpcMethods.ts) | [`packages/bonsai-mcp/scripts/generate-architecture.mjs`](../packages/bonsai-mcp/scripts/generate-architecture.mjs) |

`docs/code-map.md` (one line per file, from these headers) is a generated file too, but it is not saved in
the repo: `python scripts/code_map.py` writes it when you want it. Its header lives in
[`scripts/code_map.py`](../scripts/code_map.py).

This is worth knowing before you spend an afternoon on one: the header checker went on reporting
`pluginVersion.ts` as undescribed however many times somebody described it.

## Files that do not need a full header

Pure data dumps (`characterPlaceholderEmoticonGrids.ts`), anything under `dist/`, ambient
`types.d.ts`, the stylesheet section dumps under `styles/sections/`, tiny re-exports, empty
`__init__.py`, one-line stand-ins.

## Structure changes

1. **Reorder and label sections** first (`// --- Submit ---`, `# --- Ask ---`).
2. **Split a file** only when a section has a clear second owner and can still be tested alone.
3. **Renaming for clarity is fine**, except the back-end method names, which are the contract with
   the screen and must stay exactly as they are (`start_background_game_ai` and the rest).

## The Ask path, in order

Walk this to trace a question from the Main tab to the AI and back — about ten minutes.

| Step | File | What it does |
|------|------|------|
| 1 | [`MainTab.tsx`](../src/features/main-tab/MainTab.tsx) | Lays out the chip row, the Ask bar, the screenshot browser and the chat. |
| 2 | [`MainTabUnifiedAskBar.tsx`](../src/features/ask/bar/MainTabUnifiedAskBar.tsx) | The Ask box itself: the mode menu, send and cancel, the attachment row. |
| 3 | [`index.tsx`](../src/index.tsx) | Hands the Ask machinery down into the Main tab. |
| 4 | [`useBonsaiAskOrchestration.ts`](../src/features/ask/flow/useBonsaiAskOrchestration.ts) | Sending, waiting, the chat thread, strategy branches, revealing the reply as it arrives, restoring a session. |
| 4b | [`useStrategyChecklistSession.ts`](../src/features/strategy/useStrategyChecklistSession.ts) | Keeps the per-game strategy checklist in step with the disk. |
| 5 | [`useBackgroundGameAi.ts`](../src/features/ask/flow/useBackgroundGameAi.ts) | Asks "is it finished yet" over and over until it is. |
| 5b | [`applyBackgroundStatus.ts`](../src/features/ask/flow/applyBackgroundStatus.ts) | Applies what each "is it finished yet" answer changes on screen. |
| 6 | [`deckyCall.ts`](../src/shared/deckyCall.ts) | Sends a request to the back end and gives up if it hangs. |
| 7 | [`main.py`](../main.py) | The back end's front door: start a question, ask how it is going, stop it. |
| 8 | [`game_ai_request.py`](../py_modules/backend/ask/game_ai_request.py) | Builds the question: what game is running, the knowledge base, the safety check, then the AI. |
| 9 | [`ollama_ask_service.py`](../py_modules/backend/ask/ollama_ask_service.py) | Actually talks to the AI. |
| 10 | [`MainTabChatTranscript.tsx`](../src/features/answer/transcript/MainTabChatTranscript.tsx) | Draws the reply, the buttons under it, and the strategy parts. |

**Moving focus with the D-pad:** [`replyStopRegistry.ts`](../src/shared/dpad/replyStopRegistry.ts),
[`liveTurnFocusGraph.ts`](../src/shared/dpad/liveTurnFocusGraph.ts). Never move focus by hand — the
browser's idea of what is focused then disagrees with Steam's own highlight ring, and this project
has lost three separate fixes to that trap. The rule in full is in [AGENTS.md](../AGENTS.md).

```mermaid
flowchart LR
  UI[Ask bar]
  Hook[Ask machinery]
  Poll[is it finished yet]
  Main[main.py]
  GAI[builds the question]
  Ollama[talks to the AI]
  Reply[draws the reply]

  UI --> Hook
  Hook --> Main
  Main --> GAI
  GAI --> Ollama
  Hook --> Poll
  Poll --> Main
  Poll --> Reply
```
