# Plan 112 — before and after: how the wording would change

For the maintainer to skim. Eighteen real passages from today's repo (`f8bb8a102`), each with how it would read
after [plan 112](../112-clean-up-round-four.md). Every "before" is quoted from the file as it stands.

**How to read the "after" texts:** they show the style, not the final words. On the day, each rewrite is
checked against the code again, and the auditor reads it against the old text.

**The idea in one line:** say what is true now and why. The story of how it got that way moves to the commit
history and the workshop repo. No explanation is cut to save lines.

- [Documents](#documents): 1 to 10
- [Code comments](#code-comments): 11 to 16
- [Names](#names): 17 and 18

---

## Documents

### 1. A guide that is wrong today — `docs/troubleshooting.md`, lines 611 to 614

**Before**

```
### What is guaranteed today (safe default)
- bonsAI applies performance values to the system through backend writes (for example TDP via sysfs).
- After each prompt execution, bonsAI reports what was applied in the response panel.
- If Steam's QAM Performance slider does not immediately match, treat the backend applied value as source of truth first, then close/reopen QAM to re-check.
```

**After**

```
### Performance numbers are suggestions only
When you ask about frame rate or battery life, bonsAI can suggest a power limit, a frame cap or a refresh
rate. It never sets them for you. Set them yourself in Steam's Performance menu.
```

Why: the plugin stopped changing the power limit; the guide still tells players it does.

### 2. Wrong and full of jargon — `docs/troubleshooting.md`, line 444

**Before**

```
**Feature:** **Ollama** tab → **Reply style** — three-stop slider for global Ask prose coaching. **Balanced** (default) matches pre-ship behavior (no extra system-prompt block). **Caveman** uses terse “smart caveman” prose (drop articles/filler; keep technical accuracy; replaces former **Short**). **Detailed** prefers paragraphs with rationale (~500-word soft cap on visible prose). Does not change Ask mode (Speed / Strategy / Expert) or model routing.
```

**After**

```
On the Ollama tab, Reply style is a four-stop slider that sets how long answers are. Terse gives about 40
words and a menu of choices. Caveman is short and blunt. Balanced is the default and adds no instruction.
Detailed explains more, with reasons and steps (about 500 words at most). It does not change the mode
(Speed, Strategy or Expert) or which model answers.
```

Why: the slider has four stops now, and "global Ask prose coaching" is not how a player thinks.

### 3. A story cut down to its rule — `docs/lessons-learned.md`, lines 60 to 74

**Before** (the first eleven of fifteen lines)

```
**Clearing an old copy can gut the main checkout's dependencies, and it did.** Every copy's
`node_modules` is a Windows junction pointing straight at the main repo's. `git worktree remove`
follows those links on the way out, so removing twenty-four old copies deleted the command shims and
part of the package store inside the *main* folder. Nothing said so at the time — the next type
check simply failed with a message about the wrong `tsc`. Before deleting a copy: unlink every
junction inside it first (`rmdir <path>` with no `/s` removes the link and never the target), then
delete what is left, and count the main `node_modules` before and after as a canary. The repair is
easy once you know — delete `node_modules` the same junction-safe way and run
`pnpm install --frozen-lockfile` — but finding the cause is not. It happened again on 2026-09-26 to
a session that knew all this and removed one copy with a plain `git worktree remove --force`: use
`python scripts/worktree.py prune`, which unlinks first, and never git's own command.
```

**After**

```
**Never remove a repo copy with `git worktree remove`.** Use `python scripts/worktree.py prune`.
Why: each copy's `node_modules` is a link to the main folder's, and git follows the link on the way out and
deletes part of the main folder's packages. It shows up only as a type check failing about the wrong `tsc`.
To repair: move `node_modules/.pnpm-workspace-state-v1.json` aside and run
`pnpm install --frozen-lockfile --offline --force` (about five seconds).
Story: workshop, lessons history, "the gutted packages folder".
```

### 4. The one story you asked to keep word for word — `docs/lessons-learned.md`, lines 748 to 773

This is the 26-line entry about the session that held twelve helpers back for a usage-window reset, with your
words quoted. On 2026-10-25 you asked for "this exact sequence ... notated in this repo, with my words quoted".

**Plan 112 leaves this entry exactly as it is.** It is listed here so you know it was seen and not touched. If
you would rather have the short rule in the lessons file and the full sequence in the workshop, say so (call 7).

### 5. One rule kept in one place — `AGENTS.md`, lines 370 to 377

**Before**

```
- **Helper lanes:** at most fifteen for feature or bug work (D128, 2026-10-11),
  at most three for a refactor, because refactor lanes overlap on files. Each brief carries the check on what its copy is based on, which
  files it owns, one change per commit, and the gates to run. **Lanes hand back code, tests and a
  short report only** — they never edit the roadmap, the testing documents or the changelog. **A ready helper starts at
  once; holding one back is the maintainer's choice alone, never the session's** (2026-10-25). No new helpers past 90 percent of the week or 65 of the
  five-hour window, unless asked or reset is near (D149). **The whole procedure for a bug wave** (briefs,
  landing, the Deck in blocks, paperwork, running unattended) is written down in
  [docs/agents/bug-wave-runbook.md](docs/agents/bug-wave-runbook.md); land with `scripts/land_lane.sh`.
```

**After**

```
- **Helper lanes:** at most fifteen at once for feature or bug work, three for a refactor (refactor
  lanes touch the same files). A lane hands back code, tests and a short report. It never edits the
  roadmap, the testing documents or the changelog. Start a helper as soon as it is ready; only the
  maintainer may hold one back. Start none past 90 percent of the weekly limit or 65 percent of the
  five-hour window. Briefs, landing, Deck blocks and paperwork:
  [docs/agents/bug-wave-runbook.md](docs/agents/bug-wave-runbook.md).
```

Why: the same rules are written out in full in the runbook. The guide keeps the short form and the link.

### 6. A dense paragraph becomes a short list — `AGENTS.md`, lines 116 to 122

**Before**

```
**That list is the cheap half.** Measured: one true/false setting is about 18 files and 30 separate
edits end to end (measured before the hook was folded into one table). The cost is not the
value-checking, it is the plumbing. The settings hook now names every setting **once**, in one table
(`SETTINGS_FIELD_BACKEND_KEY`) that will not compile with a setting missing, and a read-back test
(`9c8d7157`) saves every setting and loads it again. The plugin root still repeats a setting in five
places and each tab's payload hook in three; a type or a test does not catch those. Budget for the
plumbing.
```

**After**

```
**That list is only the visible part.** Most of the work is plumbing, not checking the value.
- The settings hook lists every setting once, in `SETTINGS_FIELD_BACKEND_KEY`. It will not compile if
  one is missing, and a test saves every setting and reads it back.
- Two places still repeat a setting by hand and nothing catches a miss: the plugin root and each tab's
  hand-over file. Check both.
```

### 7. A D-pad rule without its history — `docs/focus-graph.md`, lines 1993 to 1999

**Before**

```
- **Down from the end of an answer never goes up.** `focusDownFromLiveAnswerBubble` tries only stops drawn below the
  answer (choices, checklist, Helpful, the "What went wrong?" choices, the note card or "Suggest as a tip", Show
  details) and reports false when none is. It used to try Retry and Copy before Show details: Retry rides on the
  question above the answer (D77), so on the Deck Down went Retry, the question, the answer, Retry, for ever
  (`workshop:test-evidence/cancel1118-CHATS.json`; the October loop, closed then as not reproduced). On the turn that
  carries the summed-up row the row used to catch that press under the answer; since lane T1 drew it above the answer,
  that turn fell through to Retry too.
```

**After**

```
- **Down from the end of an answer never goes up.** It tries only stops drawn below the answer (choices,
  checklist, Helpful, the "What went wrong?" choices, the note card or "Suggest as a tip", Show details)
  and says no when there are none, so the walk goes on to the dock. It must not try Retry or Copy: Retry
  sits on the question above the answer, so Down would loop Retry, question, answer, Retry for ever.
```

### 8. A rule that carried its own war story — `docs/code-clarity.md`, lines 59 to 63

**Before**

```
**Write it at whatever length the file needs.** There is no limit and length is not measured. The
count of large files excludes comments and docstrings entirely, so explaining a file well can
never make it look worse. If you ever find yourself shortening an explanation to satisfy a number,
the number is wrong — say so. Four workers did exactly that on 2026-09-14 against a measure that
turned out to be broken, and all four wrote worse for a day before anybody spoke up.
```

**After**

```
**Write as much as the file needs.** Length is not measured: the large-file count leaves out
comments and docstrings. If you catch yourself shortening an explanation to satisfy a number,
the number is wrong. Say so.
```

### 9. Seven helper files that are one file — `.claude/agents/bugfix-lane*.md`

**Before:** seven files, 509 lines. Six of them repeat the first one's 66 lines of rules word for word; only the
name, the model and the effort line differ. Four are Opus versions no routing table mentions. Until 2026-12-14
the shared rules also told a helper to run its own full baseline and the quick check before every commit, which
the runbook forbids (twelve helpers doing that once took the PC to 23 GB). Correcting that meant making the same
edit seven times.

**After:** one rules page, about 70 lines, and three nine-line wrappers. The rules page carries this table:

| Helper | Model and effort | Use for |
|---|---|---|
| `bugfix-lane` | Sonnet 5.5, high | a fix that needs a judgment |
| `bugfix-lane-sonnet-medium` | Sonnet 5.5, medium | a mechanical fix: known cause, one obvious way |
| `bugfix-lane-haiku-high` | Haiku 5.5, high | a mechanical one-star fix; exact line ranges; stop at 80,000 tokens |

509 lines become about 105, and the next rule that needs correcting is corrected in one place.

### 10. A paragraph of rules becomes a list — `docs/agents/bug-wave-runbook.md`, lines 47 to 53

**Before**

```
   - before every commit: the typecheck, the build, the focus check, the test files it touched or added (by name,
     `--maxWorkers=2`), and the header, ratchet (unused exports, copy-paste) and growth checks; **never the full test
     sets and never `verify.py --quick`**, whose related-tests step is a near-full run for a central file (plan 93:
     twelve helpers took the PC to 23 GB). The quick check and the full sets run once at landing, one at a time.
     Seven helpers each running the full screen set at once took one run from 75 seconds to over an hour and froze
     five runs (plan 92's second night, lessons § 4). Start helpers a few minutes apart, and end any test run a
     finished helper left behind;
```

**After**

```
   - Before every commit a helper runs only: the typecheck, the build, the focus check, its own test
     files by name (`--maxWorkers=2`), and the header, ratchet and growth checks.
   - A helper never runs the full test sets or `verify.py --quick`. Many helpers doing so at once has
     taken the PC to 23 GB and turned a 75-second run into an hour.
   - Those two run once, at landing, one at a time.
   - Start helpers a few minutes apart. End any test run a finished helper left behind.
```

---

## Code comments

The explanations in the code stay. What changes is that each one says what the code does **now** and **why**.

### 11. A note that is already wrong — `src/index.tsx`, lines 51 to 65

**Before** (the first six of fifteen lines)

```
 * Split note (plan 65): the empty starting snapshot moved to
 * features/plugin-shell/initialSessionSnapshot.ts; the two "clear the session" /
 * "clear everything" actions moved to features/plugin-shell/useSessionResetActions.tsx; the
 * post-remount session restore moved to
 * features/plugin-shell/useSessionRestoreAfterRemount.ts; the chat-slot activity refs moved to
 * features/plugin-shell/useChatSlotActivityState.ts; the accent and Text size scope style moved to
```

**After:** the fifteen lines are deleted.

Why: a list of where things moved to goes stale the next time anything moves. Three of the paths it names are
already wrong. The imports just below it are the true list, and they cannot go stale.

### 12. Comments about code that is gone — `MainTabChatTranscript.tsx`, lines 1713 to 1728

**Before** (the first eleven of sixteen lines)

```
{/*
 * The standalone "Ask diagnostics" block (its own always-visible button next to Show details) was
 * removed 2026-08-28 (roadmap: "Fold Show diagnostics into Show details") — same JSON, same gate on
 * desktopAskVerboseLogging, now rendered inside the "Developer details" chip by ContextChipLadder
 * (see devDiagnosticsForLiveSnapshot above) instead of a second adjacent disclosure control.
 */}
{/*
 * The separate "Session context (N turns) ▸" box that used to sit here is gone (plan 62 3c): its
 * content — the turn list, the active row's chips, and Clear — folded into the newest answer's own
 * Show details panel as a second tab ("Session · N"), reached by name via `buildDetailsPanelElement`
 * above, not by document position. A settled answer now costs one closed control instead of two.
```

**After:** both comments are deleted. The one live fact in them goes onto the function it is about, as one
line: "Not called by the app now; kept because its test uses it." (The helper reports that function under
"Found", so the session can decide whether it should go too.)

### 13. Thirty-one lines of history become nine lines of reason — `liveTurnFocusGraph.ts`, lines 36 to 66

**Before** (the first twelve of thirty-one lines)

```
  /*
   * Stamp a synthetic tabindex only on a plain element of ours (no `.Panel.Focusable` found at all,
   * so `target` fell back to `el` itself) — never on a genuine Steam Focusable (`panel` non-null).
   *
   * The guard used to be "stamp whenever one is missing", on the theory that Decky's own Focusables
   * always carry a real `tabindex` (so an absent one safely meant "ours to manage") — see
   * REPLY-DOWN-01 (2026-08-04, docs/testing.md), the first time that theory cost a working stop:
   * `focusRegisteredReplyStop` stamped `tabindex="-1"` straight onto Retry and its row using the
   * same reasoning. That is fixed there by skipping native `<button>`/`<a>`/etc. (replyStopRegistry.ts
   * `ensureFocusable`), but this function has no such element-type check, and the theory itself is
   * false on at least one build: measured on device 2026-09-04 (build 49241e7, PERM-JUMP-01's redo)
   * with the ring genuinely on Retry, Copy and Open Permissions in turn, every one of them read
```

**After**

```
  /*
   * Add a tabindex only to a plain element of ours (no `.Panel.Focusable` found, so `target` is `el`
   * itself). Never add one to a Steam Focusable: on the Deck they carry no `tabindex` attribute at all
   * (read on Retry, Copy and Open Permissions), so a missing one does not mean "ours to manage".
   * Adding one to the permission-hint row's wrapping Focusable dropped that row out of Steam's navigation.
   * Side effect: a bare `.Panel.Focusable` with no focusable child inside now returns false. Every caller
   * here reads false as "try the next option".
   * Not checked: whether `.bonsai-context-hint`, `.bonsai-chip-ladder` and a session-context row have
   * that shape. If one starts returning false, give it a registered navRef.
   */
```

Every reason is kept. The row names, the dates and the build number are gone.

### 14. "This used to..." becomes "it must not, because..." — `MainTabChatTranscript.tsx`, lines 1246 to 1266

**Before** (the first twelve lines)

```
/*
 * Retry rides on the newest question's bubble now (D77) instead of the row under the
 * answer. It re-asks the turn it is drawn on, always: the turn already carries its
 * own question, so nothing here has to consult session state that may be gone.
 *
 * This used to route a stopped turn that way and every other turn through
 * onRetryLastResponse, which reads lastExchange. A stop clears lastExchange to null,
 * which is why the stopped case was special-cased -- but a plugin restart empties it
 * too, while the chat slots come back from Python and redraw the turn with a live
 * Retry badge. Pressing it toasted "Nothing to retry" and sent nothing (measured on
 * the Deck 2026-09-06: no request reached the backend). Both cases are the same
 * case, so there is one handler now.
```

**After**

```
/*
 * Retry sits on the newest question's bubble and re-asks the turn it is drawn on, using that turn's own
 * saved question. It must not go through onRetryLastResponse: that reads lastExchange, which a plugin
 * restart empties while the saved chat redraws the turn with a live Retry badge, so the press would say
 * "Nothing to retry" and send nothing.
 */
```

### 15. A back-end comment that opens with a bug number — `kb_not_in_notes_notice.py`, lines 203 to 224

**Before** (the first eight lines)

```
# --- Question-minus-game-name overlap (HONESTY-TEXT-GAME-01, plan 56 lane J, 2026-09-16) -----
#
# Device evening 2026-09-15: nothing running, "black mesa how do i tame a horse". The question
# names the game, so `_resolve_game_id` (knowledge_base_service.py) scopes the keyword search to
# Black Mesa's own section rows -- every one of which repeats "Black Mesa" in its own title. That
# alone was enough for the keyword search to return a nonzero score for three cards, none of them
# about a horse, because the check above used to treat any nonzero score as proof of a real
# match. It is not, when the only word the query and the card share is the game's own name.
```

**After**

```
# --- Do the question and the notes share a word besides the game's own name? ---
#
# A score above zero is not proof of a match. Example: nothing running, "black mesa how do i tame a
# horse". Naming the game narrows the keyword search to Black Mesa's cards, and every one has "Black
# Mesa" in its title, so three cards scored above zero though none is about a horse.
# So before trusting a score, strip the game's name and a short list of filler words from the question
# and check whether anything left shows up in the titles of what attached.
```

The example stays, because it is what makes the rule clear. The row name, the lane and the date go.

### 16. A docstring with a tangle in the middle — `game_ai_request.py`, lines 221 to 230

**Before**

```
    ``question_for_display`` (plan 70 helper K): the friendly caption the caller already worked
    out for this turn, when it differs from ``question`` itself -- e.g. a branch pick sends
    ``"[Strategy follow-up] I'm at: …"`` but the caller (main.py's background accept step) already
    has ``"I'm at: …"`` on hand, the same text the saved turn header shows. Preferred over the
    plain sanitized text (``question_for_retrieval``) everywhere a person-facing quote is built --
    the live progress line and the saved "text_after_sanitizer" field -- so neither shows internal
    plumbing a bare follow-up's own reminder wasn't the only way to trigger (caught on the Deck,
    workshop:test-evidence/plan70-L5-FLOW3-DRG.json, right after picking a branch from the suggestion
    menu). Blank when the caller has nothing better than the sanitized text, which is the same as
    not passing it at all.
```

**After**

```
    ``question_for_display``: the friendly caption for this turn, when it differs from ``question``.
    A branch pick sends ``"[Strategy follow-up] I'm at: …"``, but the caller already has
    ``"I'm at: …"``, the same text the saved turn header shows. It is used wherever a quote is built for
    a person (the live progress line and the saved ``text_after_sanitizer`` field), so those never show
    the internal "[Strategy follow-up]" marker. Blank means "use the sanitized question".
```

Note: one clause in the old text ("a bare follow-up's own reminder wasn't the only way to trigger") could not
be understood well enough to keep. Under the plan's rules the helper lists it as "reason not stated" instead of
guessing, and the auditor looks at it.

---

## Names

### 17. A name that needs a comment — `useBonsaiAskOrchestration.ts`, line 213 (used 57 times in the file)

**Before**

```
export function useBonsaiAskOrchestration(
  a: UseBonsaiAskOrchestrationArgs,
): BonsaiAskOrchestration {
...
    useLocalKnowledgeBase: a.useLocalKnowledgeBase,
    settingsLoaded: a.settingsLoaded,
```

**After:** `a` becomes `args`, so the lines read `args.useLocalKnowledgeBase` and `args.settingsLoaded`. In the
same spirit, `pcls = type(plugin)` in `game_ai_request.py` becomes `plugin_class`.

### 18. A test name that only makes sense if you were there — `buildReplyActionsElement.test.tsx`, line 145

**Before**

```
  it("sends the same id from every chip as before the words changed", () => {
```

**After**

```
  it("each chip sends its own id, whatever its label says", () => {
```

Two more of the same kind: `"buildReplyActionsElement no longer offers Copy"` becomes `"...leaves Copy to the
answer bubble"`, and `"...without the version (plan 84: the version moves to About)"` becomes `"...with no
version number"`.
