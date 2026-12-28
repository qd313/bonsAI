
# bonsAI Development Guide

This guide is for a person who has never seen this project and wants to change one thing. It says where to start, which folder holds what, how to run the plugin, how to check a change, and what not to break.

bonsAI is a Decky Loader plugin for the Steam Deck. The screen side is TypeScript and React. The back end is Python. **Primary setup:** one Steam Deck runs everything: the git repo, Ollama, Decky, and bonsAI. A separate PC on the LAN still works; see [Other-machine LAN workflow](#other-machine-lan-workflow).

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Change one thing tonight](#change-one-thing-tonight)
- [Prerequisites (Steam Deck, Desktop Mode)](#prerequisites-steam-deck-desktop-mode)
- [Clone the repo](#clone-the-repo)
- [One-time developer setup](#one-time-developer-setup)
- [Install Ollama on the Deck](#install-ollama-on-the-deck)
- [Where things live](#where-things-live)
  - [The top level](#the-top-level)
  - [The screen side: `src/features/`](#the-screen-side-srcfeatures)
  - [The back end: `py_modules/backend/`](#the-back-end-py_modulesbackend)
  - [Shared helpers by name](#shared-helpers-by-name)
  - [Scripts](#scripts)
- [How a question travels](#how-a-question-travels)
- [Build and deploy (same Deck)](#build-and-deploy-same-deck)
  - [Maintainer dev loop](#maintainer-dev-loop)
  - [Headless Decky harness (Vitest)](#headless-decky-harness-vitest)
- [Test bonsAI after deploy (two tracks)](#test-bonsai-after-deploy-two-tracks)
  - [Track A — Fast loop (recommended; stay in Desktop Mode)](#track-a--fast-loop-recommended-stay-in-desktop-mode)
  - [Track B — Full validation (Gaming Mode)](#track-b--full-validation-gaming-mode)
  - [Troubleshooting (both tracks)](#troubleshooting-both-tracks)
- [First Ask](#first-ask)
- [Check your change](#check-your-change)
- [Did a change to the covers open anything?](#did-a-change-to-the-covers-open-anything)
- [What not to break](#what-not-to-break)
- [Moving and removing code](#moving-and-removing-code)
- [Plans, decisions and the workshop](#plans-decisions-and-the-workshop)
- [Agent / IDE MCP setup](#agent--ide-mcp-setup)
- [Toolchain](#toolchain)
- [Other-machine LAN workflow](#other-machine-lan-workflow)
- [Release (plugin zip)](#release-plugin-zip)
- [Change-risk hotspots](#change-risk-hotspots)
- [Documentation maintenance (releases)](#documentation-maintenance-releases)
- [Docs and references](#docs-and-references)
<!-- /toc -->

## Change one thing tonight

1. **Set up once.** [Clone the repo](#clone-the-repo), then [run the setup script](#one-time-developer-setup). It writes your `.env` and installs the packages.
2. **Find the place.** [Where things live](#where-things-live) names the folder for each feature on the screen and each area of the back end. For a file you do not know yet, run `python scripts/code_map.py`. It writes `docs/code-map.md`, one entry per file with its title and purpose. That file is not saved in git, so it is never out of date.
3. **Ask who uses it.** Before you move or rename anything, find its importers. `pnpm run mcp:generate` writes `packages/bonsai-mcp/knowledge/architecture/import-graph.json` (not saved in git). It lists who imports each screen file, both ways. For the back end, `python scripts/py_import_graph.py` does the same. A plain text search misses imports written at a different depth.
4. **Change it.** Keep to one kind of change per commit. Moving code and rewriting it never share a commit.
5. **Check it.** `python scripts/verify.py --quick` is the check to run before every commit. [Check your change](#check-your-change) says what it runs.
6. **Look at it.** [Build and deploy](#build-and-deploy-same-deck) puts it on the Deck. Anything that changes a control the D-pad reaches needs a look on the real device.
7. **Update the documents** the change touches. [Documentation maintenance](#documentation-maintenance-releases) lists them.

[AGENTS.md](../AGENTS.md) is the working guide for people and for any AI tool. Read it before you edit. The traps this project has already hit are in [lessons-learned.md](lessons-learned.md).

## Prerequisites (Steam Deck, Desktop Mode)

1. **Switch to Desktop Mode.** Steam button → **Power** → **Switch to Desktop**.
2. Open **Konsole** (or your terminal).
3. Set a sudo password if you have not already (the deploy restarts the Decky service):

   ```bash
   sudo passwd
   ```

4. Install **[Decky Loader](https://github.com/SteamDeckHomebrew/decky-loader)** if it is not already on the Deck (Stable channel is a good default).

## Clone the repo

```bash
cd ~
git clone https://github.com/qd313/bonsAI.git
cd bonsAI
```

Open the `~/bonsAI` folder in your editor. The maintainer works on the `experimental` branch. `main` holds released versions.

## One-time developer setup

From the repo root:

```bash
cp .env.example .env
```

For **same-machine** development on the Deck, edit `.env`:

```bash
DECK_IP=127.0.0.1
DECK_USER=deck
PC_IP=127.0.0.1
```

Then run the setup script. It installs `pnpm`, the Decky CLI (into `cli/decky`), SSH key login to the same machine, and the packages (`pnpm install`):

```bash
./scripts/setup-dev.sh
```

On **Windows** (deploying to a Deck on the LAN), use `.\scripts\setup-dev.ps1` instead and set `DECK_IP` and `PC_IP` to real LAN addresses.

The repo uses **pnpm** (the lock file is `pnpm-lock.yaml`). `pnpm run x` and `npm run x` both run a script from `package.json`. Install packages with `pnpm` only.

`.env.example` also has a `BONSAI_WORKSHOP` line. It points at the private workshop repo, which holds Deck test evidence and finished plans. Leave it unset when the workshop folder sits next to this repo.

## Install Ollama on the Deck

```bash
./scripts/setup-ollama.sh
```

This installs Ollama and pulls the starter answer model, `gemma4:e2b-it-qat`. The plugin's own starter set is that model plus the note-search model `nomic-embed-text`. Both tags are listed in `TIER1_ESSENTIALS_PULL_TAGS` in [`py_modules/backend/ollama/ollama_routing.py`](../py_modules/backend/ollama/ollama_routing.py).

Check it:

```bash
curl -s http://127.0.0.1:11434/api/tags
ollama run gemma4:e2b-it-qat "Hello from bonsAI"
```

**In-app model management:** with **Run AI on this Deck** on (Ollama tab, **AI & models** section), the **AI models** button opens the AI models box. It lists the bundled model catalog with live registry sizes when online, pulls several models at once, and removes models. Progress appears on the job card on the Ollama tab: what is downloading, how far, from which sites, and Cancel. The raw installer lines go to the plugin's log.

**Maintainers: adding a recommended model** needs a plugin release. The catalog is bundled (`src/features/models/pull-box/` and `pullModelCatalog.ts`), and the Ask's try-order lists are in `ollama_routing.py`. The plugin does not download a model list from GitHub. Keep the starter tags in step: `tests/test_starter_tag_parity.py` fails if the screen side, the back end and the README drift apart.

## Where things live

### The top level

| Path | What is in it |
| ---- | ---- |
| `src/` | The screen side. It is bundled into `dist/index.js`. |
| `main.py` | The one class Decky loads. Every method the screen can call is here, as a thin wrapper that hands the work to a package under `py_modules/backend/`. |
| `py_modules/backend/` | The back end, one package per area. Decky puts `py_modules` on the import path, so imports read `from backend.<package>.<module> import ...`. Keep the name `backend`. |
| `tests/` | Python tests (`test_*.py`) and their helpers. `tests/contracts/` holds files that both languages test against (see [What not to break](#what-not-to-break)). Screen tests sit beside the code they test. |
| `scripts/` | Build, deploy, the checks and the move tools. See [Scripts](#scripts). |
| `data/` | Files the back end reads at run time: the settings-search targets and the starter search pack. `data/kb/` is source material for the separate knowledge base and never ships in the plugin zip. |
| `packages/bonsai-mcp/` | The in-repo tool server for AI tools: policies, workflows, personas, and generated maps. See [mcp-setup.md](mcp-setup.md). |
| `plugin.json`, `package.json` | Decky's manifest (the version is set here), and the Node project file. |
| `docs/` | The documents. See [Docs and references](#docs-and-references). |
| `.github/workflows/` | CI: the tests, the plugin zip, and the tool-server check. |
| `.githooks/` | The git hooks. See [Check your change](#check-your-change). |

### The screen side: `src/features/`

`src/index.tsx` is where the screen side starts. It wires the tabs, the styles and the calls to the back end. Each feature has its own folder under `src/features/`, with its tests beside it. A file's header says what it is for. This table gives one line per folder (there are 25).

| Folder | What it is for |
| ---- | ---- |
| `about/` | The About tab and the "Using bonsAI" help popup. |
| `achievements/` | The running game's achievements still to win: reading them from Steam, the list in the Search tab, and the game's name that opens it. |
| `ai-connection/` | The Ollama tab: where the AI runs (this Deck or a PC), install and update, the memory bar, the sliders. `first-run/` is the first-time setup popup. |
| `answer/` | How a reply is drawn. Subfolders: `transcript/` (the chat), `bubble/` (one answer and its D-pad moves), `stream/` (text arriving live), `markdown/`, `details/` (Show details chips), `reasoning/`, `reply-actions/` (copy, rating, fix-it chips), `notices/` (toasts and warnings). |
| `ask/` | The question box and the life of one question. `bar/` is the Ask bar and its menus, `flow/` starts a question and follows its answer, `auto/` is Auto mode's screen side. |
| `characters/` | The AI's roleplay voices: the picker, the catalog and the accent. |
| `chats/` | Saved chats. `slots/` lists, switches, renames and deletes. `title/` is the chat name and tab bar in Decky's title bar, and the chats menu. `sum-up/` is "Sum up this chat". |
| `developer/` | The Developer tab and the on-screen debug overlay. |
| `downloads/` | The job card and the job bar for a running download, with Cancel. Also the notice before each download, and each download's sites and sizes. |
| `folded-tabs/` | The folded-section layout the Settings, Ollama and Developer tabs share: section lines, one-line rows, the help strip, Open all. |
| `glossary/` | The underlined game words that explain themselves on a tap. |
| `knowledge-library/` | The knowledge base on screen: download, update and remove. The "From the notes" block. Lowering a note. Suggesting a tip. |
| `main-tab/` | The main tab's shell and the first-time setup card on the empty chat. |
| `media/` | Screenshots: the browser, attaching from the clipboard, and the notice after a Steam screenshot. |
| `models/` | The AI models box: which models to try and in what order, licence levels, the starter set. `pull-box/` is the Pull Models list inside it. |
| `permissions/` | The Permissions tab, the Kids lock that follows Steam's parental control, and the jump to a denied permission. |
| `plugin-shell/` | The outermost box: the tab bar, the hook that draws each tab (`tabs/`), staying put through a popup, and keeping the panel the right size. |
| `power/` | The wording for what a power-limit tuning suggestion says. The plugin suggests. It does not change the limit itself. |
| `preset-carousel/` | The suggestion chips by the question box. |
| `search-tab/` | The Search tab: settings, chats, and game notes. |
| `settings/` | The Settings tab. `bonsaiSettingsSchema.ts` lists every setting once, by its saved name, with its type and limits. `settingsPayload.ts` works out the screen's names from those. `plainSwitches.ts` is written by a script (see [Check your change](#check-your-change)). |
| `spoilers/` | The screen-side helpers that cover spoiler text. |
| `strategy/` | The Strategy Guide's checklist and branch picks. |
| `user-notes/` | The notes a person asks bonsAI to remember, and saving a chat to a Desktop note. |
| `voice/` | The microphone button, dictation, and installing the voice engine. |

Outside `features/`: `src/shared/` is used by several features (see [Shared helpers by name](#shared-helpers-by-name)). `src/styles/` composes the panel's scoped CSS (`bonsaiScopeStylesheet.ts` plus `sections/`). `src/types/` holds the shapes the screen shares, including the generated `rpcMethods.ts`. `src/test-harness/` holds the test setup, a stand-in for Decky's calls, and `repoPaths.ts`, which finds a source file by name.

### The back end: `py_modules/backend/`

`main.py` calls into these 17 packages. Each package's files carry a header saying what each is for.

| Package | What it is for |
| ---- | ---- |
| `answer/` | What happens to the AI's reply: cutting a loop, checking it, the "thinking…" line, saving thumbs up or down, and what "Show details" knows. |
| `ask/` | One question from start to finish: reading what the screen sent, Auto mode's choice, the room budget, and the streamed call to Ollama. `game_ai_request.py` is the whole journey. |
| `characters/` | The roleplay voice added to a question. |
| `chats/` | Saved chats, what a chat remembers, and summing a chat up. |
| `commands/` | Questions the Deck answers by itself, cleaning up what was typed, and shortcut setup. |
| `core/` | The shared floor: constants, the five permissions (`capabilities.py`), and the plumbing for long downloads and Cancel. |
| `knowledge/` | The knowledge base: finding and ranking notes for a question, and downloading, installing and checking it. |
| `media/` | Screenshots and the clipboard. |
| `notes/` | The notes a person keeps, saving to the Desktop, and suggesting a tip. |
| `ollama/` | Everything about Ollama itself: which model to try and in what order (`ollama_routing.py`), whether it is there, installing it, pulling models, the memory guard, and the starter set. |
| `power/` | Reading the Deck's power limit, the safe bounds for a power suggestion, and spotting "what is my power limit" questions. It never writes the limit. |
| `prompts/` | The instructions the AI reads before answering: answer depth, reply style and language, and the topic call-outs. |
| `search/` | The word lists behind the Search tab's settings search. |
| `settings/` | Reading, cleaning and saving `settings.json`, and clearing the plugin's data. |
| `spoilers/` | The spoiler rule for each Strategy turn. |
| `strategy/` | Reading choice menus and checklists out of an answer, and remembering ticked boxes. |
| `voice/` | The microphone, the speech engine build, the speech model download, and turning speech into text. |

One folder beside them is not a package: `backend/scripts/` holds two shell scripts for the host clipboard.

### Shared helpers by name

Use these before writing your own. Search for a name, then open the file for its full header.

| Helper | File | What it is for |
| ---- | ---- | ---- |
| `callDeckyWithTimeout`, `formatDeckyRpcError` | `src/shared/deckyCall.ts` | Every call from the screen to the back end. It adds a 15-second deadline and turns any error into one plain sentence. |
| `registerNavFocus`, `unregisterNavFocus`, `takeNavFocus` | `src/shared/dpad/navFocusRegistry.ts` | Moving Steam's D-pad ring from one container to another. A plain DOM `focus()` does not do this. |
| `elementHasGamepadFocus`, `uiGamepadFocusElement` | `src/shared/dpad/uiDocument.ts` | Asking which control the ring is on. These read Steam's own ring marker. |
| `getUiDocument`, `uiActiveElement` | `src/shared/dpad/uiDocument.ts` | The document the panel is drawn into. Plugin code's global `document` is a different one. |
| `isOkDeckButtonEvent`, `isCancelDeckButtonEvent`, and the other `is…DeckButtonEvent` and `is…NavigationEvent` helpers | `src/shared/dpad/focusNavigation.ts` | Reading which button a press was. Never turn the event into a string. |
| `restoreModalReturnFocus`, `rememberModalReturnFocus` | `src/shared/dpad/modalReturnFocusRegistry.ts` | Putting the ring back where it was when a popup closes. |
| `settleRing`, `pressThenHandRingOn`, `transferHop`, `plainHop` | `src/shared/dpad/` | Keeping the ring where a jump put it, handing it on when its control goes away, and hopping while the panel has lost the browser's focus. |
| `leftEdgePress` | `src/shared/dpad/leftEdge.ts` | The one count every dead end shares, so Left at the edge of the panel leaves to Steam's menu after three presses. |
| `DeckFocusSlider`, `buildDeckThumbNavHandlers` | `src/features/ai-connection/DeckFocusSlider.tsx` | Every slider in the plugin. Build new sliders this way. |
| `TwoButtonConfirmModal`, `useConfirmGap` | `src/shared/` | The shared confirm box: the action on the left, Cancel on the right, and a half second in which the action button does nothing. |
| `BonsaiModalScope` | `src/shared/BonsaiModalScope.tsx` | Gives a popup the plugin's look and text size. |
| `createTabLocalSurvival` | `src/shared/createTabLocalSurvival.ts` | A tab remembering itself through a popup that makes the screen disappear and come back. |
| `storageKeys.ts` | `src/shared/storageKeys.ts` | The names the plugin saves things under in the browser. |
| `t` | `src/shared/i18n/i18n.ts` | Looking up an on-screen label in the player's language. The strings are in `catalog.ts`. |
| `chatTextSize` and the text-size helpers | `src/shared/text-size/`, `src/styles/textPx.ts` | Drawing text at the Text size setting. A fixed pixel size is a bug. |
| `capabilities.py` | `py_modules/backend/core/capabilities.py` | The five permissions and the one question "am I allowed to". |
| `constants.py` | `py_modules/backend/core/constants.py` | The addresses and paths every back-end file agrees on. |
| `async_background_job.py`, `call_unless_cancelled.py`, `async_task_lifecycle.py` | `py_modules/backend/core/` | The shared pieces of every long download and its Cancel. |
| `ollama_routing.py` | `py_modules/backend/ollama/` | Which model to ask, and in what order (`resolve_routing_order`). |
| `settings_service.py` | `py_modules/backend/settings/` | The one place that loads, cleans and saves settings. |

### Scripts

`scripts/` holds the tools. Each script's header says what it does.

| Family | Scripts |
| ---- | ---- |
| Setup, build and deploy | `setup-dev.sh`, `setup-ollama.sh`, `build.sh`, `watch-deploy.sh` (each with a `.ps1` for Windows where there is one), `revert-dev.sh` (undoes the SSH key setup), `bump-version.mjs`, `sync-version-from-plugin.mjs` |
| The checks | `verify.py`, `check_headers.py`, `ratchet.py`, `growth_limit.py`, `check-focus-patterns.mjs`, `docs_toc.py`, `run_python_tests.py`, `test_names.py` (a counted list of every test name, before and after) |
| Moving and removing code | `move_screen_file.mjs`, `move_backend_file.py`, `check_move_commit.py`, `comment_only_check.py`, `remove_dead_exports.mjs`, `remove_dead_python.py` |
| Maps and inventories | `code_map.py`, `py_import_graph.py`, `architecture_maps.py` (builds the maps the checks and the tool server read), `code_line_count.py` |
| Helper sessions | `worktree.py`, `land_lane.sh` (one branch), `land_queue.py` (several branches as one group, with the checks each kind of change needs), `keep_awake.py` |
| The Deck | `deck/` (device scripts), `screenshot-deck.sh`, `record-deck.sh`, `reverse-tunnel-deck-ingest.sh`, the `deck_*` scripts |
| The knowledge base | `kb/` (build, check, publish and measure it), the `measure_*` scripts |

## How a question travels

```mermaid
flowchart LR
  UI["src/ React UI in the panel"] -->|"callDeckyWithTimeout"| RPC["main.py (Decky RPC)"]
  RPC --> Ask["backend/ask (game_ai_request)"]
  Ask --> Cmds["backend/commands (typed text, local answers)"]
  Ask --> KB["backend/knowledge (knowledge base)"]
  Ask --> Prompts["backend/prompts (instructions to the AI)"]
  Ask --> Route["backend/ollama (which model, in what order)"]
  Ask -->|"HTTP 11434"| Ollama["Ollama on the Deck or a PC"]
  Ask --> Answer["backend/answer (check and tidy the reply)"]
  RPC --> Settings["backend/settings"]
```

1. A person types in the Ask bar (`src/features/ask/bar/`). The Ask flow (`src/features/ask/flow/useBonsaiAskOrchestration.ts`) calls `start_background_game_ai` on the back end.
2. `main.py` starts the question in the background and the screen checks back about once a second with `get_background_game_ai_status`.
3. `backend/ask/game_ai_request.py` runs the question: it cleans the typed text and answers local commands (`backend/commands/`), picks Auto mode's choice (`ask/auto_mode_rules.py`), finds game notes (`backend/knowledge/`), and builds the instructions (`backend/prompts/`).
4. `backend/ask/ollama_ask_service.py` tries models in the order `resolve_routing_order` gives (`backend/ollama/ollama_routing.py`) and streams the reply from Ollama.
5. `backend/answer/` checks and tidies the reply, and the screen draws it as it arrives (`src/features/answer/`).

The saved Ask mode is Speed, Strategy or Expert. Auto picks one of the three for each question. A saved old mode `deep` becomes `expert` when settings load.

The screen and the back end talk only through Decky's call mechanism. There is no HTTP server between them. [AGENTS.md](../AGENTS.md) has the steps for adding a back-end method, and why a method's name decides where the generated map files it. [code-clarity.md](code-clarity.md) has the Ask path in order, file by file.

Other pointers:

- **AI character roleplay:** `src/features/characters/characterCatalog.ts` and `py_modules/backend/characters/ai_character_service.py`. A test keeps the two catalogs in step.
- **Input sanitizer:** `src/features/ask/flow/inputSanitizerCommands.ts` must match `py_modules/backend/commands/input_sanitizer_service.py`. The setting is `input_sanitizer_user_disabled`.
- **Input transparency:** the RPC `get_input_transparency`, and an optional Desktop trace from `py_modules/backend/notes/desktop_note_service.py`.
- **Model policy tiers:** `src/features/models/modelPolicy.ts` and `py_modules/backend/ollama/model_policy.py`.
- **The knowledge base:** [knowledge-base.md](knowledge-base.md).
- **The voice input design:** `workshop:archive/voice-input-follow-up.md`.

## Build and deploy (same Deck)

```bash
./scripts/build.sh local
```

What this does:

- Runs `pnpm install` (when needed), then `pnpm run build`.
- Copies `package.json`, `plugin.json`, `main.py`, `py_modules/`, `data/` and `dist/` into `~/homebrew/plugins/bonsAI/`.
- Restarts `plugin_loader` with `sudo systemctl`.

**Modes** (all from the repo root):

| Command | Use when |
| -------- | -------- |
| `./scripts/build.sh local` | Build and deploy on **this** machine (the Deck-native default) |
| `./scripts/build.sh` | Build and deploy to a **remote** Deck (`DECK_IP` in `.env`) |
| `./scripts/build.sh deploy --local` | Re-deploy the last build without rebuilding |
| `./scripts/build.sh release` | Produce a distributable zip under `out/` (no `.env` needed) |
| `pnpm run watch` | Rebuild on file changes. Pair it with Decky **Reload** in the panel |
| `./scripts/watch-deploy.sh` | Rollup watch and a debounced **deploy** to a remote Deck |
| `./scripts/watch-deploy.sh --local` | Watch and deploy on **this** Deck |

Windows equivalent: `.\scripts\build.ps1` (remote deploy only; it loads `.env`). Watch deploy: `.\scripts\watch-deploy.ps1`.

A new data file the back end reads at run time must also be listed in `scripts/stage_zip_extras.py`. The deploy copies the whole `data/` folder, but the release zip carries only what that script lists. It refuses anything under `data/kb/`.

### Maintainer dev loop

- Workflow: `bonsai.workflow.get` with id `deck-dev-loop` covers build and deploy, Big Picture Mode against Gaming Mode, screenshots, and the optional log tunnel.
- Screenshots: `bonsai.workflow.get` with id `screenshot-ingest`.
- The Deck-driving tools (Decky Plugin Studio) are described in [mcp-setup.md](mcp-setup.md).

### Headless Decky harness (Vitest)

Screen tests use a fake `@decky/api` under `src/test-harness/` (jsdom). Run `pnpm test` after a change in `src/`. The registry's contract is `src/test-harness/fakeDeckyRpc.test.ts`.

## Test bonsAI after deploy (two tracks)

Decky injects into Steam's **gamepadui** layer, the same React and CEF surface as **Gaming Mode** and **Big Picture Mode (BPM)**. The classic Desktop Steam window does **not** load the panel or Decky. See `workshop:archive/research/steam-input-research.md`, "Game Mode / Big Picture".

### Track A — Fast loop (recommended; stay in Desktop Mode)

Use this for daily work on the screen, Settings, Permissions, the Ask flow, the Ollama calls, and D-pad focus in the panel.

1. After `./scripts/build.sh local`, if Steam was already running, **fully exit Steam and relaunch**. Or use Decky **Reload** in the panel after the first open. Either way the new bundle loads.
2. Open Steam in Desktop Mode, then **Steam menu → View → Big Picture Mode** (or the BPM icon, top right).
3. Press **`...` (Quick Access)** on the controller (or click the panel glyph), then the **Decky plug icon**, then **bonsAI**.
4. Leave BPM with **Exit Big Picture** or `Alt+Tab` back to Konsole. No Gaming Mode switch is needed.

**Iterating:** run `pnpm run watch` in Konsole, then **Reload** the plugin in Decky's panel for a near-instant loop.

**Screenshots of the panel:** reproduce the screen in BPM (or leave BPM running), `Alt+Tab` back to the desktop, and run:

```bash
./scripts/screenshot-deck.sh
```

With `DECK_IP=127.0.0.1` in `.env` (recommended for same-machine work), or `steamdeck.local` while running on the Deck, the script captures **locally** with no SSH. It saves `screenshots/DeckCapture_<timestamp>.png`, which is not tracked by git. Keep Steam and BPM running for full captures. If Steam is quit, the capture may show the game layer only. If a run hangs on `deck@steamdeck.local's password:`, press Ctrl+C and retry, or run `./scripts/screenshot-deck.sh --local`. Windows remote deploy: `.\scripts\screenshot-deck.ps1`.

**What BPM proves:** the main tab, Settings, Permissions, the Ask flow, back-end calls, and D-pad focus in the panel.

**What BPM does not prove:** Steam Input chord shortcuts, in-game overlay behaviour, and screenshot capture during a running game. Use Track B for those.

### Track B — Full validation (Gaming Mode)

Use before a merge when a change touches Steam Input, screenshot attach, or the panel's behaviour over a running game.

1. Double-click **Return to Gaming Mode** on the Desktop (or Steam → Power → Switch to Gaming Mode).
2. Press **`...`**, then the **Decky plug icon**, then **bonsAI**.

### Troubleshooting (both tracks)

If the plugin does not appear after deploy:

```bash
sudo systemctl restart plugin_loader
journalctl -u plugin_loader -f --no-pager
```

Some Decky installs run the loader as a user unit. If the above shows nothing, try `journalctl --user -u plugin_loader -f --no-pager`.

More deploy edge cases: [troubleshooting.md](troubleshooting.md).

## First Ask

1. Open the plugin and go to the **Ollama** tab. In **AI & models**, turn on **Run AI on this Deck**. (For an AI on a PC, leave it off and type the PC's address in **PC address**.) The connection line should read connected. Press **Test connection** if it does not.
2. Go to the **bonsAI** tab (the main tab), type `hello`, and press **ASK**.
3. If it fails, confirm Ollama is up (`curl http://127.0.0.1:11434/api/tags`) and check the **Permissions** tab for gated features.

## Check your change

**The one check to run before every commit:**

```bash
python scripts/verify.py --quick
```

It runs the type check, the screen tests for the screen files you changed, the whole Python suite when any `.py` file changed, the header check, the ratchet, the growth limit, the closed-rows check, the contents-list check and the plain-switches check. It prints one line when all is well and only the failures otherwise. `python scripts/verify.py --full` adds the whole screen suite, the production build and the generated-map check. Run it before a merge.

The pieces, when you want one alone:

```bash
pnpm exec tsc --noEmit                    # the type check (the build does not type-check)
pnpm test                                 # screen tests (Vitest)
pnpm run test:py                          # Python tests
pnpm run test:focus                       # the D-pad pattern check
pnpm run build                            # bundle to dist/index.js
python scripts/check_headers.py --level full
python scripts/ratchet.py check
python scripts/growth_limit.py
python scripts/docs_toc.py --check        # contents lists in the major documents
python scripts/settings_list.py --check   # the plain on/off settings and the files written from them
pnpm run mcp:validate                     # fails if src/types/rpcMethods.ts is stale
```

What each one guards:

- **The ratchet** (`scripts/ratchet.py`) fails when a code-health number gets worse than the best on record.
- **The growth limit** fails when an app file over 800 lines of code grows past its recorded size. A file under 800 lines may not cross 800. Comments and blank lines do not count. Raising a limit is a deliberate step with a written reason.
- **The header check** fails on a file with no header, a large file with no "How it works", or a header naming something that is not there.
- **`check-focus-patterns.mjs`** reads the real code (not a text search) and fails on a new case of hopping by page search, a move handler on a control that ignores it, or a `tabindex` of `-1` on a focusable control. Old cases are listed in a baseline file; update it with `--update` only after a deliberate, reviewed fix.
- **The contents lists** in the major documents are written by `python scripts/docs_toc.py`. After adding, renaming or removing a heading in one of them, run it. Never edit a list by hand.
- **The plain-switches check** (`scripts/settings_list.py`) fails when the list of plain on/off settings, `scripts/settings_list.json`, no longer matches the two files a script writes from it (`plain_switches.py` and `plainSwitches.ts`) or those settings' lines in `tests/contracts/settings-defaults.json`. After changing the list, run `python scripts/settings_list.py write`. Never edit those by hand.

Which tests cover which area, and which Deck rows to run after a change: [testing.md](testing.md), [testing-automated.md](testing-automated.md) and [testing-manual.md](testing-manual.md).

**Git hooks.** `pnpm install` sets the hooks path to `.githooks` (the `prepare` script runs `scripts/ensure-git-hooks.mjs`). The pre-commit hook rewrites and stages `src/types/rpcMethods.ts`, the one generated file saved in the repo. The pre-push hook blocks a push when that file no longer matches `main.py`. CI (`.github/workflows/tests.yml`) runs the type check, the screen tests, the Python tests and the focus check on every push.

**Claude Code hooks.** `.claude/settings.json` wires five hooks. One refuses any `git push` unless the maintainer allows it for the session. [CLAUDE.md](../CLAUDE.md) lists all five. Other tools should treat a push as refused too: **do not `git push` unless the maintainer asks.**

## Did a change to the covers open anything?

Run this after any change to how hidden words are covered, on either side of the plugin. Unit tests check the cases somebody thought of. This runs thousands of made-up cases, and saved real answers, through the code before your change and after it:

```bash
python scripts/hidden_words/compare.py --before <commit or folder>          # after = your working copy
python scripts/hidden_words/compare.py --before v0.7.0 --after 98b5c857b    # two commits
python scripts/hidden_words/compare.py                                      # no --before: the fixed bar alone
```

It takes about five minutes with `--jobs 2` (four parts at a time without it), and `--answers` makes more than the usual 600. It copies both sides into `.scratch/hidden_words/`, never switches a branch, and never reaches the AI, the network or the Deck. Each side's answers are read by that side's own answer bubble.

**How each answer runs.** With a protected boss name and without one. Again with a question that asks about a boss named in the answer's own words, since a cover that runs on over those words takes the name in and opens. One in four also with its boss as one that has no note. Two answers in five have a slip a small AI makes with the end mark.

Each count is a number of answers, for finished answers and for answers while they are written:

| Line | What it means |
|---|---|
| OPENED, and no old finished answer showed it | A word that had to stay hidden can now be read. **Must be 0.** |
| opened while written, but the old finished answer showed it too | Seen sooner than before, not more than before. |
| covered more than before | Words a person could read are now under a cover. |
| words gone | Words that are neither shown nor covered any more. While written, this also counts words held back longer. |

Each line comes with its smallest example. Read them: "covered more" and "words gone" are only right when your change meant it.

**The fixed bar.** The shapes that got through once are run every time, letter by letter (`scripts/hidden_words/hw_slips.py`). In them **no hidden word may be readable in the new code at all**, whatever the old code did: a fault both sides have stays quiet in a comparison. The report names each shape that fails.

Exit code 0: nothing opened and the bar holds. 1: something opened, or the bar fails. 2: the run could not be trusted. Before counting, it leaks on purpose (every cover in the new code's answers becomes a plain code box) and stops with 2 when it does not see that.

Saved real answers are read from `.scratch/hidden_words_saved/` in the main checkout, else from the workshop (`--saved` names another place). They are private: never copy them into this repo.

**What it cannot see:** how a cover is drawn once a box is marked as one (it trusts the mark), every single letter of a made-up answer being written (it looks near the marks and the names, and every thirteenth letter), the choice buttons under an answer, the status line, the step list, Show details, Copy, the toast, what Stop keeps, and the footers and notices added under an answer. Its answers are made up from shapes that have leaked before, so a new fault's shape needs a line in `hw_slips.py`.

## What not to break

- **Nothing a player sees or presses changes in a clean-up.** No label, setting, default, D-pad route or timing.
- **Back-end method names stay as they are.** Renaming one is a breaking change across two languages with no compiler to catch it. A call to a method that does not exist only fails on the device.
- **Do not edit generated files.** `src/types/rpcMethods.ts` and the build stamp are rewritten on every commit. The architecture maps and `docs/code-map.md` are built when needed and never saved. Change the generator instead.
- **A setting is declared in both languages.** The screen side lists every setting once, by its saved name, in `bonsaiSettingsSchema.ts`, with its type and limits. `settingsPayload.ts` works out the screen's names from those. The back end keeps `settings_service.py`. The plain on/off switches are the exception: they are named once, in `scripts/settings_list.json`, and a script writes the file each side builds its rows from. **Python wins where they disagree**, because the save method decides what reaches disk. The files in `tests/contracts/` (the defaults from empty input, a set of hostile inputs, and a few shared lists) are asserted by one test per language, so an incomplete edit fails a test. [AGENTS.md](../AGENTS.md) lists the places a new setting touches.
- **D-pad work follows [focus-graph.md](focus-graph.md).** Never hop between controls by searching the page, because plugin code's `document` is not the panel's. A DOM `focus()` does not move Steam's ring between containers. Design a new focus owner as an explicit graph, and check it on the device.
- **Screen layout follows [design-language.md](design-language.md).** The panel column is 300 pixels, so use all of it. Never target Steam or Decky by class name, because those names change at build time. Values live in [design-tokens.md](design-tokens.md).
- **Every file opens with a header.** [code-clarity.md](code-clarity.md) has the shape. A comment says what the code does now and why, with no plan numbers, dates or row names.
- **Stay under the growth limit.** A big file does not get bigger. Split it first.
- **Tests keep running.** Merging test files must not drop a test. A test that fails after a move may have been asserting the shape of the code instead of what it does. Check that before bending the code to keep the test.
- **Never mix a move with a rewrite** in one commit.
- **No new shared abstraction** without three existing places that would collapse into it.
- **A new Deck-facing control needs a D-pad row** in [testing.md](testing.md) or [testing-manual.md](testing-manual.md) before the work counts as done.

## Moving and removing code

Do not move files by hand. Two tools do it, and two more prove the commit changed nothing else.

| Tool | Use |
| ---- | ---- |
| `node scripts/move_screen_file.mjs <from> <to> [--with-tests] [--dry-run]` | Moves a screen file with `git mv` and rewrites every import, mock path, test path, document mention and Markdown link that named it. Also `--map <file>` with one `from<TAB>to` per line. |
| `python scripts/move_backend_file.py <from> <to> [--dry-run]` | The same for a file under `py_modules/backend/`. It also fixes dotted names in `patch("...")` strings. |
| `python scripts/check_move_commit.py HEAD` | Run after a move. It compares every changed file before and after with the parts a move may change blanked out. It exits 0 when only paths changed. |
| `python scripts/comment_only_check.py <base> HEAD` | Proves a range of commits changed only comments. |

Run a move tool with `--dry-run` first and read the plan. Neither tool edits generated files, history folders or `CHANGELOG.md`. Both print a "check by hand" list for names built at run time.

To delete code nothing uses, `node scripts/remove_dead_exports.mjs <list.json>` and `python scripts/remove_dead_python.py <list.json>` delete named declarations by parsing the file, so no half-deleted line is left. They delete exactly what the list names. First search every tracked file for each name, scripts and documents included, and run `npx knip` for unused screen exports.

## Plans, decisions and the workshop

| Where | What is there |
| ---- | ---- |
| [roadmap.md](roadmap.md) | What is open: **Bugs**, **Features**, **Verify** (Deck checks owed) and **Done after v0.6.0**. Knowledge-library work is in [roadmap-kb.md](roadmap-kb.md) and parked work in [roadmap-shelved.md](roadmap-shelved.md). Long notes for open items are in [roadmap-details.md](roadmap-details.md). |
| `docs/planning/` | One file per plan, named `<number>-<name>.md`. A plan holds the aim, the calls the maintainer made, the steps, and the report. Finished plans move to the workshop. |
| [audit/maintainer-decisions-locked.md](audit/maintainer-decisions-locked.md) | The maintainer's numbered decisions from D90 on. Earlier ones are in [audit/maintainer-decisions-archive.md](audit/maintainer-decisions-archive.md). Read these before you re-decide something. |
| [archive/](archive/) | Fixed-bug write-ups, finished roadmap items and old testing dumps. |
| [CHANGELOG.md](../CHANGELOG.md) | What shipped, release by release. |
| [lessons-learned.md](lessons-learned.md) | The traps already hit. |
| The workshop (`workshop:<path>`) | The private repo `qd313/bonsAI-workshop`, kept next to this one. It holds test evidence, saved Deck walks, finished plans and audits, and historical research. Its path comes from `BONSAI_WORKSHOP` in `.env` or the folder next to this repo. A mention like `workshop:archive/x.md` names a file there. |

## Agent / IDE MCP setup

IDE agents use the in-repo **bonsai-mcp** tool server plus **Decky Plugin Studio** for deploy and screenshots. See [mcp-setup.md](mcp-setup.md) and [AGENTS.md](../AGENTS.md). Decky Plugin Studio lives in [qd313/decky-plugin-studio](https://github.com/qd313/decky-plugin-studio). Report and sync any change to it there.

```bash
pnpm run mcp:install
pnpm run mcp:build
```

At session start, agents call the tool **`bonsai.session.bootstrap`**.

## Toolchain

- Node.js: the test run uses Node 24, the zip build uses 20. Install packages with `pnpm`. CI pins one pnpm version, and `package.json` has no `packageManager` field.
- Python 3.12 for the tests (CI). On the Deck the plugin runs on Decky's own Python.
- SSH and SCP, for a remote deploy only.

```bash
pnpm install
pnpm run build
pnpm run watch
pnpm test          # Vitest (screen)
pnpm run test:py   # Python unit tests
```

If Decky's UI packages drift:

```bash
pnpm update @decky/ui --latest
```

`requirements-dev.txt` lists Python tools used for code-quality checks only. They never ship to the Deck.

## Other-machine LAN workflow

Still supported when Ollama runs on a PC and the Deck is the deploy target:

1. In `.env`: `DECK_IP=<deck-lan-ip>`, `PC_IP=<pc-lan-ip>`.
2. On the PC: install Ollama, set `OLLAMA_HOST=0.0.0.0`, and open the firewall for **TCP 11434**. See [troubleshooting.md](troubleshooting.md).
3. Run `./scripts/setup-dev.sh` (or `setup-dev.ps1` on Windows) once, then `./scripts/build.sh` (default `dev`: remote deploy).
4. In bonsAI, on the **Ollama** tab, turn **Run AI on this Deck** off and type the PC's address in **PC address**. A bare address is enough. The port is added.

Ollama setup helpers: [`scripts/setup-ollama.sh`](../scripts/setup-ollama.sh) (Linux) and [`scripts/setup_ollama.ps1`](../scripts/setup_ollama.ps1) (Windows).

## Release (plugin zip)

**Version source:** the `version` in [`plugin.json`](../plugin.json). `pnpm run build` copies it to [`src/pluginVersion.ts`](../src/pluginVersion.ts) and [`package.json`](../package.json) with [`scripts/sync-version-from-plugin.mjs`](../scripts/sync-version-from-plugin.mjs).

**Prepare-only bump** (it updates the manifest, `package.json`, `pluginVersion.ts` and the CHANGELOG header, and does **not** commit or tag):

```bash
pnpm run version:bump patch   # or minor | major | 0.7.0
```

Then edit the CHANGELOG bullets and commit to **`main`**. CI builds the zip and publishes a [GitHub Release](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) when `plugin.json` lands on `main` with a new `vX.Y.Z` tag. You can also tag by hand or use the workflow's manual run with **publish_github_release**. Pushing a branch or a tag is the maintainer's call.

**CI:** [`.github/workflows/build-plugin-zip.yml`](../.github/workflows/build-plugin-zip.yml) runs on `main` pushes that change `plugin.json`, on `v*` tags, and by hand. The artifact is `bonsai-plugin-*`, checked by [`scripts/verify-decky-plugin-zip.sh`](../scripts/verify-decky-plugin-zip.sh).

**Local release:**

```bash
./scripts/build.sh release
```

The zip lands under `out/*.zip`.

## Change-risk hotspots

Where a change is most likely to break something, and what covers it. There are no line counts here on purpose: they go stale. `scripts/growth_limits.json` names the files over 800 lines of code today, and `python scripts/code_line_count.py <file>` counts one file.

**How to use it:** before a non-trivial edit, find the row for the area you touch. Run the tests it names, then `python scripts/verify.py --quick`. If the change touches the Deck's behaviour, deploy and look. After a change, update the documents in [Documentation maintenance](#documentation-maintenance-releases).

| Area | Why a change there hurts | What covers it |
| ---- | ---- | ---- |
| `src/index.tsx` | It wires every tab, the styles and the back-end calls. Several settings are repeated in it by hand, and a type does not catch those. | `src/index*.test.tsx` mount the real tree and check the Decky contract, the settings wiring and the tab set. They do not cover focus order or layout. |
| `main.py` | Every call from the screen passes through it. Error shapes reach the screen. | The services behind it have their own tests. The call paths are covered by `tests/test_*_rpc.py` and the background-question tests. New logic belongs in a package under `py_modules/backend/`, with `main.py` staying thin. |
| The Ask path (`backend/ask/`, `ollama_ask_service.py`, `game_ai_request.py`) | A change affects every question, and failure text reaches the screen. | `tests/test_game_ai_request*.py` and `tests/test_ollama_ask_service*.py`. Pair every behaviour change with a test. |
| Settings (`backend/settings/`, `src/features/settings/`) | A mismatch between the two languages affects the whole plugin. | `tests/test_settings_*.py`, the files in `tests/contracts/`, and the read-back test in `src/features/settings/`. Add a test for any new key. |
| D-pad and focus (`src/shared/dpad/`, any tab's focus hook) | One wrong hop strands the ring on the Deck, and a jsdom test cannot see it. | `pnpm run test:focus`, the walk tests under `src/test-harness/`, and [testing-manual.md](testing-manual.md) rows. Always check the D-pad on the device. |
| The answer on screen (`src/features/answer/`) | Streaming text, covers over spoilers, and the answer bubble's moves all interact. | The tests beside each file. Device check for anything the ring touches. |
| The AI models box (`src/features/models/pull-box/`) | A big box with focus, a catalog and a memory of its own. | The tests beside it, and `tests/test_pull_model_catalog_parity.py`. |
| The knowledge base (`backend/knowledge/`) | Changes to how notes are found shift every answer that uses them. | `tests/test_knowledge_base_*.py`, and the measurements in [knowledge-base.md](knowledge-base.md). |
| Ollama install, models and memory (`backend/ollama/`) | It runs shell steps and downloads on the Deck. | `tests/test_model_routing_order.py` and the tests named after each file. Check on the device. |
| Permissions and files (`core/capabilities.py`, `backend/notes/`) | Permission gates and file paths. | `tests/test_capabilities.py` and `tests/test_desktop_note_service.py`. Keep the gate in `main.py` and `capabilities.py`. |
| Smaller services (characters, commands, strategy, spoilers, power) | Small, but they shape what the AI is told. | The test file named after each service; open it while you edit. |

## Documentation maintenance (releases)

When you mark a feature **complete**, update the same change set (see the "Before marking work done" part of [AGENTS.md](../AGENTS.md)):

- [roadmap.md](roadmap.md) (and [roadmap-kb.md](roadmap-kb.md) for knowledge-library work)
- [testing.md](testing.md), when behaviour a player sees changes (coverage rows and scenarios)
- [troubleshooting.md](troubleshooting.md), for new setup steps or common questions
- [CHANGELOG.md](../CHANGELOG.md)

## Docs and references

- [README.md](../README.md): install and the documentation map
- [AGENTS.md](../AGENTS.md): the working guide for people and AI tools
- [lessons-learned.md](lessons-learned.md): the traps already hit
- [focus-graph.md](focus-graph.md): the D-pad rules and worked examples
- [design-language.md](design-language.md) and [design-tokens.md](design-tokens.md): layout rules and values
- [code-clarity.md](code-clarity.md) and [glossary.md](glossary.md): file headers, and the words used in them
- [knowledge-base.md](knowledge-base.md): the offline knowledge base
- [troubleshooting.md](troubleshooting.md): setup and fixes
- [testing.md](testing.md), [testing-automated.md](testing-automated.md), [testing-manual.md](testing-manual.md): checks and Deck rows
- [roadmap.md](roadmap.md): planning and status
- [archive/](archive/): historical write-ups and completed-feature detail
- [Decky frontend library](https://github.com/SteamDeckHomebrew/decky-frontend-lib)
- [Decky wiki](https://wiki.deckbrew.xyz/)
