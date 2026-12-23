# How to work on bonsAI

The one "how to work here" guide, for people and for any AI tool. Claude Code also reads
[CLAUDE.md](CLAUDE.md), which holds only what is specific to that one tool. Every other tool should
read this file and nothing else to get started.

Alongside this, read [docs/lessons-learned.md](docs/lessons-learned.md), starting with "Read these
twelve first". This file says how things work. That one says what has gone wrong.

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Writing to the maintainer](#writing-to-the-maintainer)
- [What bonsAI is](#what-bonsai-is)
- [Where things live](#where-things-live)
- [How the two sides talk](#how-the-two-sides-talk)
- [Settings](#settings)
- [The Steam Deck focus graph](#the-steam-deck-focus-graph)
  - [Adding a new control](#adding-a-new-control)
  - [A check backs four of these up](#a-check-backs-four-of-these-up)
  - [When a focus bug lands](#when-a-focus-bug-lands)
- [Commands](#commands)
  - [Long sessions: keep this PC awake](#long-sessions-keep-this-pc-awake)
- [Testing on the Deck](#testing-on-the-deck)
- [Before marking work done](#before-marking-work-done)
- [Conventions](#conventions)
- [Which model does which work](#which-model-does-which-work)
- [The two tool servers](#the-two-tool-servers)
<!-- /toc -->

## Writing to the maintainer

**Everything written to the maintainer is in simple, plain language.** Chat replies, questions,
reports, plans, and any document they will read.

Short sentences. Say what a person using the plugin would notice before any term of art. Keep internal
reference numbers, file paths, symbol names and measurement shorthand out of sentences. Use everyday
words, not industry ones. Code-level detail belongs in a commit message, an audit document or a test
row, not in a reply. Write-ups of measurements are where this slips most: say what changed for a
person, then give the number.

They have asked for this five times. On Claude Code a hook repeats it on every prompt.

**A call that changes what a person sees or presses is drawn before it is asked**: a
mock-up of each choice at true size, in the code's real words. Opus draws; Fable on request.

Note from maintainer: we are going to trial the following things. At the end of a session or implementation wave I want a summary with the actual code work (I'm expecting file paths for changed code, technical explanation, unexpected things that popped up and how you addressed it, anything that the maintainer could've done differently to make implementation or the session easier). At the end of a plan implementation, I want a report in simple terms, basically a high-level developer guide showing how the plan was implemented in the codebase.

## What bonsAI is

A plugin for Decky Loader on the Steam Deck. It puts AI chat into the Quick Access Menu (the panel
that opens with the `...` button) and talks to Ollama running on the Deck itself or on a PC on the
same network. Nothing goes to a paid cloud service. It ships as a TypeScript and React front end
bundled into one file, plus a Python back end that Decky Loader imports directly.

## Where things live

| Path | What is in it |
|---|---|
| `src/` | The screen side, bundled to `dist/index.js`. It starts at `src/index.tsx`. `features/<feature>/` is one folder per feature, tests beside the code. `shared/` holds what several features use (the D-pad helpers, the Decky call wrapper, icons). `test-harness/` holds test setup and the Decky stand-in |
| `main.py` | The class Decky loads. Every method the screen can call lives here |
| `py_modules/backend/<package>/` | The back end, one package per area |
| `tests/` | Python tests. `tests/contracts/` holds files that both languages test against |
| `packages/bonsai-mcp/` | An in-repo tool server |
| `scripts/` | Build, deploy, the checks and the move tools. `deck/` is device scripts, `kb/` knowledge-library tools |
| `docs/` | The documents. `planning/` holds one file per plan. `audit/maintainer-decisions-locked.md` holds the maintainer's numbered decisions: read it before you re-decide something. `code-map.md` is not saved: `python scripts/code_map.py` writes every file's title and purpose |
| `../bonsAI-workshop/` | The private workshop repo: test evidence, saved Deck walks, finished plans and audits. `workshop:x` names its file `x` |

[docs/development.md](docs/development.md) gives each feature folder, back-end package and shared
helper one line of purpose. The back end starts at `main.py` (`class Plugin`, with `_main` and
`_unload`). Decky puts `py_modules/` on the import path, so back-end imports read
`from backend.<package>.<module> import ...`.

## How the two sides talk

This is the only channel between them. There is no HTTP server in the middle.

1. The screen calls `call<Args, Result>("method_name", ...args)` from `@decky/api`.
2. **Use `callDeckyWithTimeout()`** from [src/shared/deckyCall.ts](src/shared/deckyCall.ts) instead. It
   adds a 15-second deadline and tidies up error payloads. A bare `call()` can hang the panel
   forever. Watch the argument style: `call()` spreads its arguments, the wrapper takes an **array**.
3. Four files deliberately use the bare `call()`, each with a comment saying why: clearing plugin
   data, installing the seed library from the Developer tab, and starting and stopping voice input.
   All can outrun any deadline. A new one needs the same comment.
4. **A method the screen can call is any public `async def` indented four spaces inside
   `class Plugin`.** There is no decorator and no registry. The indentation *is* the contract.
5. `rpc-map.json` (built by the tool server, or `pnpm run mcp:generate`) lists every one of them.
6. **That generated map sorts methods by matching words in the name, so the name you choose decides
   where it is filed.** A knowledge-base method named `get_knowledge_base_*` lands under "other",
   with no warning and no failure. Match the word the domain already uses.

Nothing checks at build time that a called name exists in Python, so a typo fails on the device. Two
calls once pointed at methods that existed nowhere, and nobody noticed for weeks.

## Settings

Settings live in `settings.json` under the folder Decky gives the plugin. **Python wins where the two
languages disagree**, because the save method decides what reaches disk. One deliberate exception is
documented where it happens. A new setting a person can see touches:

- its control on its tab;
- `bonsaiSettingsSchema.ts` in `src/features/settings/`: its line in the `BonsaiSettings` type (and, for
  anything but a plain switch, its default and limits). `settingsPayload.ts` works out the screen's name
  from the saved name, so no table needs a row;
- a row in `usePluginSettings.readBack.test.ts`, which saves every setting and loads it again.

**A plain on/off switch** (off unless saved as `true`, or on unless saved as `false`) also needs one
row in `scripts/settings_list.json`, then `python scripts/settings_list.py write`. That writes both
sides' rows and the switch's line in `settings-defaults.json`. Do not edit those by hand: the quick
check fails when one drifts.

**Any other kind** (a choice, a number, a piece of text, a rule of its own) also touches:

- `bonsaiSettingsNormalizers.ts`: the clean-up of a saved file. One row in `SIMPLE_FIELDS` for an
  ordinary rule;
- `py_modules/backend/settings/settings_service.py`: one row in `_SIMPLE_FIELDS` for an ordinary rule.
  The two row counts differ on purpose. A custom rule stays a function with a note on why;
- `settings-defaults.json` in `tests/contracts/`, and, for a setting added from now on, a case in
  `settings-hostile-inputs.json`. Both languages test them.

Nothing fails when these are forgotten, so check them by hand: the plugin root (`src/index.tsx`) and
each tab's payload hook (`src/features/plugin-shell/tabs/`) repeat a setting when another tab reads it.

## The Steam Deck focus graph

This section has cost the most time. Everything here was earned by a bug. The full rules (each with its
reason), worked examples and one line per control are in [docs/focus-graph.md](docs/focus-graph.md): read
it before you add or change a control. Patterns:
[focus-graph-patterns.md](packages/bonsai-mcp/knowledge/architecture/focus-graph-patterns.md).

### Adding a new control

- **Design a new Settings or panel row as an explicit focus graph in the section's parent.** List every
  stop, wire the moves on the element that owns focus, and check it on the Deck. Copy the Ollama tab or
  the AI models box. *A plain toggle added to a section that already has some needs no wiring:* it
  inherits the section's chain. The rule is for a new focus owner (a section, a slider, a row of buttons).
- **Sliders:** use `DeckFocusSlider`, or `buildDeckThumbNavHandlers` from the same file
  (`src/features/ai-connection/DeckFocusSlider.tsx`). A hand-wired one let a press step twice.
- **Never find a control by searching the page.** Under Decky the global `document` is not the panel's. Use a ref, the registry, or [uiDocument.ts](src/shared/dpad/uiDocument.ts).
- **A DOM `focus()` does not move Steam's ring between containers.** The ring stays behind. Between
  siblings in one container a plain `focus()` is fine. To leave one, use `takeNavFocus` and the register
  functions in [navFocusRegistry.ts](src/shared/dpad/navFocusRegistry.ts). Other files still call Steam's
  transfer directly. New code uses `takeNavFocus`.
- **Know which handler actually fires.** Put move handlers on a `Focusable` around a Decky button or
  toggle, never on the button. Read which button a press was through
  [focusNavigation.ts](src/shared/dpad/focusNavigation.ts), never by turning the event into a string. A
  D-pad press sends no keyboard events (measured).
- **Never overwrite an existing `tabindex`, never put `-1` on something naturally focusable, and never
  stamp a missing one.** A helper that stamped one broke three controls Steam really was focusing.
- **To ask which control holds the ring, use `elementHasGamepadFocus` or `uiGamepadFocusElement`** from
  `src/shared/dpad/uiDocument.ts`, not the DOM's active element. Steam moves its marker without moving it.
- **The plugin places the ring on the question box when it opens,** unless something else owns it,
  except on the very first open after a deploy. See
  [where the ring starts](docs/focus-graph.md#where-the-ring-starts-when-the-plugin-opens).
- **Never mark Deck-facing work done without a D-pad row** in [docs/testing.md](docs/testing.md) or
  [docs/testing-manual.md](docs/testing-manual.md).

### A check backs four of these up

`scripts/check-focus-patterns.mjs` (`pnpm test:focus`) reads the real code on every push. It fails on a
**new** case of: hopping by page search, a move handler on a control that ignores it, a `tabindex` of `-1`
taking a control out of the graph, or asking the active element where the ring is. Old cases are in
`scripts/focus-baseline.json`, updated with `--update` after a reviewed fix. It catches a mistake after it
lands. It does not replace reading this section first.

### When a focus bug lands

The steps are in the D-pad guide. Still wrong after one fix? Try the tool server's prompt
`bonsai/triage/focus-bug` first, and only then the fuller `master-debugger` persona.

## Commands

Packages are installed with `pnpm` (the lock file is pnpm's). `npm run x` and `pnpm x` both run a script. In a helper's own copy use `npm run x` and `npx`. pnpm tries to
reinstall the packages there and stops.

```bash
pnpm test                 # screen-side tests
pnpm run test:py          # Python tests
pnpm run test:focus       # the D-pad pattern check
pnpm exec tsc --noEmit    # type check (the build does not type-check)
pnpm run build            # bundle to dist/index.js
pnpm run mcp:generate     # build the architecture maps (never saved)
pnpm run mcp:validate     # fails if src/types/rpcMethods.ts is stale
python scripts/verify.py --quick    # the quick check: run it before every commit
python scripts/verify.py --full     # the quick check plus the whole screen suite and the build
python scripts/test_names.py write <folder>   # counted list of every test name; "compare <before> <after>" diffs two
```

All of them pass on a clean tree. Any failure is a regression.

Deploying needs a `.env`: run `./scripts/setup-dev.sh`, or copy `.env.example`.

```bash
./scripts/build.sh dev       # build and deploy to a Deck over SSH
./scripts/build.sh local     # build and deploy on this machine
./scripts/build.sh release   # build a distributable zip
```

`scripts/build.ps1` is the Windows equivalent of `dev`.

### Long sessions: keep this PC awake

The maintainer's PC sleeps after an idle hour, which freezes a session. Only the Claude Code desktop
app prevents that. From anywhere else, start `python scripts/keep_awake.py --hours 8` in the background.

## Testing on the Deck

**When the maintainer has to run questions on the device, offer to pin them as fixed test chips first,
every time, before asking them to type anything.** One mistyped word on the on-screen keyboard changes
what is under test without saying so. Work out the exact questions the row needs, **show the list and get
it confirmed**, and only then pin them. A wrong sentence invalidates the row.

Pin a batch by writing the fixed-chip setting (free text, 3 to 12 entries, 160 characters each, and a
batch under 3 counts as off), or from the Developer tab. It replaces the rotation in order, badges each
chip in amber, and stops reseeding until cleared. Pressing A fills the Ask field exactly and **does not
send**. `scripts/deck_send_ask.py` is the fallback for a one-off sentence: it types the question and
stops short of sending.

## Before marking work done

Before marking Deck-facing work done (a feature, a plan step, or a bug fix), update these in the
**same change set as the code**, not as a follow-up:

1. **[docs/roadmap.md](docs/roadmap.md)** (knowledge-base entries are in [docs/roadmap-kb.md](docs/roadmap-kb.md), parked ones in [docs/roadmap-shelved.md](docs/roadmap-shelved.md)). Feature shipped: move it to the completed archive and update anything that depended on it. Bug fixed: resolve the row. Partly shipped: move what landed, leave a smaller entry for the rest.
2. **[docs/testing.md](docs/testing.md).** Add or update the coverage row, with its status left open
   until it has run on the device. Add steps when the change needs new ones. For a bug fix, note which check now passes, or add a row that would
   catch it coming back.
3. **[docs/testing-manual.md](docs/testing-manual.md).** When a check there passes, tick it and move it to
   the closed archive in the same change. The closed-rows check in `scripts/verify.py` fails a change that
   closes a row in one place and leaves it open in another.
4. **[docs/troubleshooting.md](docs/troubleshooting.md)**, whenever setup, permissions or what the user
   sees has changed.
5. **[CHANGELOG.md](CHANGELOG.md)**, for what shipped.

A documents-only change needs no matching code change. The reverse is not true.

## Conventions

- **Every file opens with a header:** title, purpose, what it is used for, what problem it solves, and
  what it deliberately does not do. Headers never carry counts or line numbers. Rules and exemptions:
  [docs/code-clarity.md](docs/code-clarity.md).
- **A comment says what the code does now and why it has to.** No plan numbers, dates or row names. The
  reason stays. Details in [docs/code-clarity.md](docs/code-clarity.md).
- **Screen work follows [docs/design-language.md](docs/design-language.md).** Eight rules, each earned by
  a bug. The first: the panel column is 300 pixels, so use all of it. Never target Steam or Decky by class
  name (the names are scrambled at build time). Measure on the device before changing layout. Values:
  [docs/design-tokens.md](docs/design-tokens.md).
- **Keep the names of back-end methods stable.** Renaming one is a breaking change across two languages
  with no compiler to catch it. Name a new one by the rule in "How the two sides talk".
- **Generated files are not editable.** `src/types/rpcMethods.ts` and the build stamp are rewritten on
  every commit, so a comment typed into one vanishes. Change the generator instead.
- **The contents list at the top of each major document is written by a script.** After changing a
  heading in one, run `python scripts/docs_toc.py`. Never edit the list by hand. The quick check fails while a list is out of date.
- **Before moving anything, ask who imports it.** `import-graph.json` (`pnpm run mcp:generate`) lists
  them for the screen side, and `python scripts/py_import_graph.py` for the back end. A text search
  misses imports written at a different relative depth. Move files with `scripts/move_screen_file.mjs`
  or `scripts/move_backend_file.py`, then run `python scripts/check_move_commit.py HEAD`.
- **One change per commit**, behaviour preserved, tests green in between. Never mix moving code with
  rewriting it. When a test fails after a move, check whether it asserted the shape of the code before
  contorting the code to keep it passing.
- **No new shared abstraction without three existing places** that would collapse into it.
- **Cite the file and line for a factual claim.** Write "unknown" rather than guessing. Find who calls
  what with a text search and `git log -S`. Read a whole file only when changing it or when its logic is
  genuinely unclear. Write findings into `docs/audit/`, not into chat.
- **Do not `git push` unless the maintainer explicitly asks.** Five Claude Code hooks in `.claude/hooks/`
  (wired in `.claude/settings.json`) help hold the rules. They run only in Claude Code, so other tools
  follow the same rules by hand:
  - `no-push.py` refuses any `git push` unless `BONSAI_ALLOW_PUSH=1` is set for the session.
  - `model-routing-check.py` repeats the plain-language rule on every prompt and helper start, and the
    routing table on implementation work.
  - `bookkeeper-guard.py` refuses a Fable-model edit to the roadmap, the testing documents, the
    changelog or a test file.
  - `read-range.py` only reminds you to read a file over 600 lines by line range.
  - `spawn-line.py` stops new helpers once the five-hour window has cost too much.

## Which model does which work

The short form. The evidence and the cost table are in
[docs/planning/33-model-routing.md](docs/planning/33-model-routing.md).

The model tier is the expensive lever, not the effort setting. Opus to Fable costs two and a half to
three times more per turn, and eight of ten times the usage limit stopped a session, it was a Fable session
at max. Focus and layout fixes failed at every tier until someone measured on the device.

**Every helper runs on Sonnet 5.6 since 2026-12-22** (before that 5.5, after a blind trial, plan
75): high for features, knowledge-base work and fixes that need a judgment, medium for mechanical work.
**One exception, since 2026-10-08** (plan 83): a mechanical one-star fix goes to Haiku 5.5 high
(`bugfix-lane-haiku-high`), which won that job blind at a quarter of Sonnet's cost.

| Work | Plan | Implement | Land and review |
|---|---|---|---|
| Five and six stars | Fable 5.2 max: decisions and briefs only | Sonnet high helpers | Opus extra-high |
| Three and four stars | Opus extra-high | Sonnet high helpers when the cause is known. Opus extra-high itself when it is not | Opus extra-high |
| One and two stars | none, or Opus in the same session | Sonnet high helper. **Sonnet medium** when the fix is mechanical (see below). **Haiku high** for a mechanical one-star fix | Opus only if it touches focus or settings plumbing |
| Focus, layout, screen work | Opus extra-high, **after** a device measurement | Opus with the measurement in hand | Opus. The device row is the gate |
| Pixel polish | a measurement or a person: the tools cannot see pixels | Opus extra-high | human eyes |
| Knowledge base and back end | Opus extra-high | Sonnet high helpers | Opus. The answer-quality harness is the gate |
| Documents and bookkeeping | | The `bookkeeper` helper, Sonnet medium. Every status it changes names its evidence | |
| Read-only lookups with a checkable answer | | Haiku 5.5 or Sonnet 5.6 low. Whoever asked confirms with a search | |
| Deck testing | Opus writes the rows and the expected results | `deck-driver`: Sonnet 5.6 medium for written rows, Opus 5.6 medium for checks nobody has made. Never Haiku | Opus reads the failures |
| A second opinion for whoever runs a big session | | The `advisor` helper, Fable 5.2 high, read-only: one question, one recommendation, each logged ([persona](docs/agents/advisor.md)) | |

Rules that go with it:

- **Move up a tier only after the tier below failed on the device twice, with a measurement in
  hand.** Going up because a fix feels hard does not help.
- **Opus effort:** extra-high for whoever plans and lands, and for anything that writes a plan. Medium for explanations and tooling fixes.
  Max bought nothing measurable over extra-high.
- **Sonnet medium or high: judge by the decision, not the stars.** Medium when the cause is known and
  there is one obvious way (wording, a number, moving or linking text). High when there is a real choice
  (timing, spoilers, saved chats, settings), even on a one-star bug. When unsure, high. Long jobs: medium if every step is the
  same checkable kind. Each helper run adds a row to plan 33 § 4b.
- **Haiku high:** mechanical one-star fixes only. Log each run and any miss in plan 33 § 4d. A miss that
  needed Sonnet to finish counts against it. Not for judgment fixes, features or bookkeeping.
- **Helper lanes:** at most fifteen at once for feature or bug work, three for a refactor (refactor
  lanes touch the same files). A lane hands back code, tests and a short report. It never edits the
  roadmap, the testing documents or the changelog. Start a helper as soon as it is ready. Only the
  maintainer may hold one back. Start none past 90 percent of the weekly limit. Start none past 65 percent of the five-hour window,
  unless the maintainer asks or the reset is near (see [docs/agents/bug-wave-runbook.md](docs/agents/bug-wave-runbook.md)). The helpers' rules: [docs/agents/lane-rules.md](docs/agents/lane-rules.md). Briefs,
  landing, Deck blocks and paperwork: [docs/agents/bug-wave-runbook.md](docs/agents/bug-wave-runbook.md).
  `scripts/land_lane.sh` lands one helper branch and runs the full checks. `scripts/land_queue.py` lands
  many branches as a group and picks the checks by what their commits changed.

## The two tool servers

Setup, and the Deck tools' problems that still bite: [docs/mcp-setup.md](docs/mcp-setup.md).

**bonsai** is in this repo, under `packages/bonsai-mcp/`. It serves the policies, the workflows, the
personas, the architecture snapshots and a search over `docs/`. Call its session bootstrap yourself at
the start of a session. Nothing injects it automatically.

**decky-plugin-studio** builds, deploys and drives a real Deck. **It is a separate project and that
repo is the source of truth.** When it has a bug or a gap, write it at the top of
`workshop:archive/mcp-setup-findings-log.md`, add a line to the short list in
[docs/mcp-setup.md](docs/mcp-setup.md) if it still bites, *and* raise it upstream. Do not quietly fix or
fork its tooling inside bonsAI.

The personas (`foss-advocate.md`, `security-auditor.md`, `advisor.md`) live in
[docs/agents/](docs/agents/) as plain documents, so they read the same whether a person opens them,
Claude runs them as an agent, or another tool calls the matching prompt.

There is no in-panel preview. The Deck is the check.
