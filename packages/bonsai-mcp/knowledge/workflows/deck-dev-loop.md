---
id: deck-dev-loop
description: Deck dev loop
---

# bonsAI Deck dev loop

## When to use

- After editing **Deck-facing** code: `src/`, `main.py`, `py_modules/`, `plugin.json`.
- Before marking UI/focus/RPC tasks done.
- When the user asks how to test on Deck or iterate quickly.

## One-time setup

From repo root (see [docs/development.md](../../../../docs/development.md)):

```bash
cp .env.example .env   # DECK_IP, PC_IP, DECK_USER
./scripts/setup-dev.sh
```

Same-machine Deck dev: `DECK_IP=127.0.0.1`, `PC_IP=127.0.0.1`.

## Build and deploy

| Goal | Command |
|------|---------|
| Build + deploy on **this** Deck | `./scripts/build.sh local` |
| Build + deploy to **remote** Deck | `./scripts/build.sh` or `.\scripts\build.ps1` |
| Re-deploy last build only | `./scripts/build.sh deploy --local` or `deploy` (remote) |
| Release zip | `./scripts/build.sh release` |

After deploy, if QAM does not show changes: **Decky Reload** in QAM or restart `plugin_loader` (see troubleshooting). Never reload the plugin under a running game.

**Flaky deploy:** retry once; if still failing after ~60–90s, stop and report (SSH/sudo/plugin_loader).

## Fast frontend loop (watch)

1. Terminal A: `./scripts/watch-deploy.sh` (Deck-native) or `.\scripts\watch-deploy.ps1` (Windows → remote Deck).
2. Rollup rebuilds `dist/`; script debounces and runs **deploy only** (no full `pnpm install`).
3. In Steam Desktop → **Big Picture Mode** → QAM → Decky → **Reload** bonsAI after each deploy.

Python/RPC changes still need a full deploy (watch-deploy copies `py_modules/` + `main.py` on each deploy).

## Which test track?

| Track | When | Runbook |
|-------|------|---------|
| **A — BPM (Desktop)** | Daily UI, Settings, Ask, Ollama RPC, D-pad focus | [testing.md](../../../../docs/testing.md) **Tier 0** (SMOKE-A, C, F) |
| **B — Gaming Mode** | Steam Input, in-game overlay, gamescope screenshots | **Tier 1** (SMOKE-E, then confirm D and G, then H) after Tier 0 |

Track A: Steam Desktop → View → Big Picture → QAM → bonsAI.  
Track B: Return to Gaming Mode → QAM → bonsAI.

Scenario detail and coverage: [testing.md](../../../../docs/testing.md). Automated gates: [testing-automated.md](../../../../docs/testing-automated.md). Deck smokes: [testing-manual.md](../../../../docs/testing-manual.md).

## New focusable controls (D-pad)

When adding Settings/QAM toggles, buttons, sliders, or chip rows:

1. Design the **section-level focus graph** before coding UI polish — see `bonsai://architecture/focus-graph-patterns`.
2. For a slider use `DeckFocusSlider`; the parent passes `onMoveUp` / `onMoveDown` and a `thumbHostRef` (Pattern B), as `OllamaTab.tsx` does.
3. On-Deck QA: [testing-manual.md](../../../../docs/testing-manual.md) **FOCUS-GRAPH-01…05** + the feature's own row; add its coverage row to [testing.md](../../../../docs/testing.md).
4. Policy gate: `bonsai://policy/decky-ui-focus` § **New controls & settings rows**.

**Focus bugs:** the main agent works through [docs/focus-graph.md](../../../../docs/focus-graph.md) rule 27 (read the newest screenshots, name the section parent and its stops, match a pattern in `bonsai://architecture/focus-graph-patterns`, apply one evidence-backed fix). Use the **master-debugger** persona only for a real debug loop (still broken after that, or instrumentation/log proof). Only the device validates Deck focus graphs — deploy + on-Deck pass required.

## Automated gates (before handoff)

From repo root:

```bash
pnpm exec tsc --noEmit
pnpm test
pnpm run test:py
pnpm run test:focus
pnpm run build
```

`python scripts/verify.py --quick` is the check to run before every commit ([AGENTS.md](../../../../AGENTS.md), "Commands").

Deck-facing changes: also run `./scripts/build.sh local` or remote equivalent.

## Visual verification (screenshots)

When debugging layout, focus, or QAM (or the user says a capture is in the repo):

1. Reproduce on Deck (QAM open for game-mode UI).
2. Run `.\scripts\screenshot-deck.ps1` or `./scripts/screenshot-deck.sh` (or `-Mode game` / `--mode game`).
3. Follow `bonsai://workflow/screenshot-ingest`: list `screenshots/` by mtime with a shell command (**not** a file search — the folder is gitignored), then read the newest `DeckCapture_*.png`.

On-Deck hotkey (optional): `-InstallDeckHelper` / `--install-deck-helper` then `bonsai-capture` on the Deck.

## Screen recordings (QAM + bonsAI required)

For motion/focus repros or multi-step UI flows:

1. Open QAM and bonsAI on the Deck **before** recording.
2. `.\scripts\record-deck.ps1 -Seconds 20` or `./scripts/record-deck.sh --seconds 20` (prefer `game` mode in Gaming Mode).
3. Clips land in `recordings/DeckRecord_*.mkv` — confirm bonsAI chrome is readable in the video.

See `workshop:archive/spikes/deck-screen-recording.md`. On-Deck: `bonsai-record --seconds 20` after `-InstallDeckHelper`.

## Optional debug log tunnel

If verbose/debug `fetch` targets `127.0.0.1:<port>` on the Deck:

1. Set `DECK_IP`, `DECK_USER`, `DECK_PORT` and `DEBUG_INGEST_PORT` in `.env` (the tunnel scripts read them).
2. Run `scripts/reverse-tunnel-deck-ingest.ps1` or `.sh` on the PC (leave open), with an ingest listener on the PC's loopback port.
3. Probe from Deck SSH: `curl -sS http://127.0.0.1:<port>/`

Never commit private IPs or ingest secrets — use `.env` only.

## Version bump (maintainer)

Prepare-only (no commit, no tag, no push):

```bash
pnpm run version:bump patch   # or minor | major | 0.7.0
```

Then edit the `CHANGELOG.md` bullets and commit. Tagging and pushing a release are the maintainer's call; see [docs/development.md](../../../../docs/development.md), "Release (plugin zip)".

## Related docs

- [docs/development.md](../../../../docs/development.md)
- [docs/testing.md](../../../../docs/testing.md)
- `bonsai://workflow/screenshot-ingest` (screenshot ingest workflow)
