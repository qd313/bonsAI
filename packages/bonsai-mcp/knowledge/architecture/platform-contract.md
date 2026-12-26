---
id: platform-contract
title: Decky platform contract
description: One-page focus, CSS, and build parity summary
---

# Decky platform contract (bonsAI)

## Focus-graph first

D-pad navigation uses Decky `Focusable` callbacks (`onMoveLeft`, `onMoveRight`, `onMoveUp`, `onMoveDown`, `onOKButton`, `onCancelButton`, `onButtonDown`) — not DOM `keydown`.

**New UI controls:** design the graph at the **section parent** level; use a document-flow **focus bridge** for non-flow children. Sliders use `DeckFocusSlider`, whose thumb is a focus peer. Full patterns and file references: `bonsai://architecture/focus-graph-patterns`. Policy: `bonsai://policy/decky-ui-focus` § **New controls & settings rows**.

## Durable layout

NEVER apply durable layout corrections via ref-set inline styles on React-managed nodes. Route dynamic geometry through CSS custom properties on a stable element (the scope root `bonsaiScopeRef`, or a layer that stays mounted) consumed by `!important` rules, or the JSX `style` prop.

## Build parity

After changes to `src/`, `main.py`, or `plugin.json`, run `plugin_build` (decky-plugin-studio MCP) or `./scripts/build.ps1` / `./scripts/build.sh` before on-device QA.

## On-device only

There is no browser preview: the preview suite was removed (see `docs/testing.md`). Prove focus and layout bugs with `deck_deploy` and on-device QA.

## Debug sessions

Use decky-plugin-studio MCP: `deck_startTunnel`, `deck_probeIngest`, `deck_tailIngest`, `deck_runSequence`.

Plugin `fetch` to `http://127.0.0.1:7682` on the Deck requires a reverse tunnel from the dev PC unless developing on local SteamOS/Bazzite.

## Key files

- `src/index.tsx` — the plugin's root; the shell is in `src/features/plugin-shell/`
- `src/styles/bonsaiScopeStylesheet.ts` — puts the scoped CSS sections (`src/styles/sections/`) together
- `src/features/ask/bar/` — ask bar layout
- `main.py` — Decky RPC entrypoint
- `py_modules/backend/<package>/` — the back end, one package per area
