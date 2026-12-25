# bonsAI MCP setup

bonsAI uses **two complementary MCP servers**:

| Server | Package | Role |
|--------|---------|------|
| **bonsai** | In-repo [`packages/bonsai-mcp/`](../packages/bonsai-mcp/) | Policies, workflows, personas, architecture index, doc search |
| **decky-plugin-studio** | [Decky Plugin Studio](https://github.com/qd313/decky-plugin-studio) extension | Build, deploy, tunnel, screenshots, and driving a real Deck |

<!-- toc: written by scripts/docs_toc.py; do not hand-edit -->
**Contents**

- [Decky Plugin Studio (source of truth)](#decky-plugin-studio-source-of-truth)
  - [Findings log (the long record)](#findings-log-the-long-record)
  - [Deck tools: findings that still bite](#deck-tools-findings-that-still-bite)
- [Prerequisites](#prerequisites)
- [Root `mcp.json`](#root-mcpjson)
- [Claude Desktop](#claude-desktop)
- [Generic MCP clients](#generic-mcp-clients)
- [Key tools](#key-tools)
- [Key prompts](#key-prompts)
- [Knowledge without MCP](#knowledge-without-mcp)
  - [Prevent stale CI failures locally](#prevent-stale-ci-failures-locally)
<!-- /toc -->

## Decky Plugin Studio (source of truth)

[Decky Plugin Studio](https://github.com/qd313/decky-plugin-studio) (DPS) is a **separate project**. That repo is the source of truth for the extension, the MCP `deck_*` and `plugin_*` tools, capture and record helpers, and Init Pack templates. bonsAI only **consumes** the published build (see [upstream consumer sync](https://github.com/qd313/decky-plugin-studio/blob/main/docs/MCP_CONSUMER_SYNC.md)).

| Situation | What to do |
|-----------|------------|
| Bug, gap, or confusing DPS behavior while working in bonsAI | Write it in the findings log (below) **and** open or update an issue or pull request on [qd313/decky-plugin-studio](https://github.com/qd313/decky-plugin-studio) |
| Need to add, delete, or change DPS tooling, the MCP tools, pack skills, or capture scripts | Change **upstream first** (or in the same effort), then rebuild the tools and reload the MCP client |
| Temporary workaround only in bonsAI | Still write down the workaround **and** the fix you want upstream, so it is not forgotten |

Do **not** permanently fork DPS behavior into bonsAI. Product-specific MCP (`bonsai`) and app code stay here. Studio operations stay in DPS.

**Which file your client reads.** `mcp.json` (repo root, no leading dot) is a generic config that any MCP client can point at. **`.mcp.json`, with the leading dot, is Claude Code's.** Until 2026-08-27 it was missing, so Claude Code sessions had no MCP servers at all. The failure is silent: the tools are simply absent, with no error. If tools are missing, check which file your client reads before debugging the server. Keep the two files in step.

**Which build `mcp.json` points at.** It points at the DPS source build (`decky-plugin-studio/mcp-server/dist/index.js`), not at an installed extension folder. A path with a version number in it goes stale on every release, and every `deck_*` tool then vanishes without an error. After you rebuild or update DPS, reload the MCP client.

### Findings log (the long record)

Every problem found in the Deck tools is logged in `workshop:archive/mcp-setup-findings-log.md`, newest rows at the top, word for word as it stood on 2026-12-19. It is long and mostly history. To add a finding, put a new row at the top of that table, and raise it with the tools project. If the finding still bites a person driving the Deck, add a line to the list below too.

### Deck tools: findings that still bite

Checked on 2026-12-19 against the tools project's changelog. Its newest version is 0.3.12 (2026-11-05). "Not checked" means the changelog does not say, and nobody has tried it on the Deck since.

- **One press per call.** A list of buttons in one `deck_pressButton` call is a *simultaneous* press (one report). Four LB presses in one call moved one tab. Presses sent in a batch about 0.35 seconds apart skip stops. Two presses at once clash on the bridge's serial port. Send one press, wait for it to land, or use `deck_pressChord` for a real chord, or the sweep and sequence tools, which wait for the screen. Since 0.3.10 a press is retried once when the port is busy, and since 0.3.12 only one driving call runs at a time per machine. Several presses in one call: not checked.
- **Replies can be huge.** `deck_walkTo`, `deck_saveCheck` and `deck_readFocus` reach about 75,000 characters. `deck_replayChecks` is 90 to 100 KB, `deck_runSequence` about 20 KB, `deck_listGames` returns all 273 titles. Two drivers ran out of working memory. Use small `deck_readPage` reads and single presses, and give a big call a driver of its own. The 0.3.12 changelog says nothing about reply size.
- **A chat's tunnel to the Deck's debug page stays open** and blocks a later copy of the tools (the night command refuses to start). `deck_releaseMachine` clears the lease but not the tunnel, and `deck_stopTunnel` returned `stopped: false`. End the one SSH process by hand. The 0.3.12 changelog says nothing about it.
- **Opening the plugin after a deploy or a reload still needs a retry.** `deck_openPlugin` waited and retried inside the call from 0.3.12 on. On the Deck it opened 3 of 3 on 2026-11-03 and 1 of 3 on a stricter test of 2026-10-22, and reopened Quick Access once by itself after every deploy in plan 105 (2026-11-17). Read after the call, and retry once. With a game running, a reload once restarted Steam's web helper and Steam's screens did not come back (2026-09-26): never reload the plugin under a running game.
- **A sleeping Deck is not woken by a rig button press** (seen 2026-11-10 and 2026-11-14: `deck_status` read `deckReachable: false`). Ask the maintainer to press the power button. A lease can also stay listed after its own expiry time. `deck_sleepAndWake` (0.3.12) puts the Deck to sleep with an alarm. It says nothing about waking by a press. Not checked.
- **`deck_exitGame` cannot act when Steam's debug page does not answer** (a Deck short of memory with a game and the AI both loaded). Unload the AI before game checks. The 0.3.12 changelog says nothing about it.
- **`deck_deploy` takes no plugin folder.** It always builds the shared checkout, so a copy of the repo cannot be deployed. Not checked.
- **`deck_replayChecks` sets up no starting point.** A saved walk over a chat that has since changed cannot replay (four of four failed on 2026-11-16). Since 0.3.12 it refuses to run every saved walk when no names are given. The starting point: not checked.
- **A saved walk (`saveAs`) lands in the repo's ignored `runs/` folder**, not the folder the caller names. Seen on 0.3.12 itself (2026-11-24), which added `outDir` and `saveAs`. Harmless: the folder is git-ignored.
- **`deck_waitFor` can contradict its own value** (`satisfied: true` on `null`, or `false` with a true value). Treat `value` as the finding and confirm with a direct `deck_readPage`. Not checked.
- **Steam's performance overlay is not drawn into a recording**, so a game's frames a second cannot be read from a film. Read them from screenshots. Not checked.
- **The rig's screenshot chord (GUIDE then RB, or Steam plus R1) took no picture** and sent no notice (2026-09-26 and 2026-11-29). Not checked.
- **The rig cannot test anything inside a sub-second window.** Every call takes seconds, so a race inside 0.2 to 0.5 seconds cannot be staged. A press-and-read-in-one-step tool would be needed. Not checked.

Small things that cost time:

- The Steam screensaver freezes panel animations while it is up. A left-stick click wakes it.
- The Claude desktop app cannot restart a project's tool server mid-session. Fixes to the tools load in the next session.
- A background reader started with `setsid nohup ... &` over plain `ssh` did not run on the Deck. `systemd-run --user --collect` with `StandardOutput=file:` did. Use that for anything that must outlive the ssh call.
- "No such device" errors in the plugin log can belong to another plugin (`steam-deck-battery-tracker`). Filter by the traceback's file name.

## Prerequisites

From the repo root (the tool server is built with pnpm, not npm):

```bash
pnpm run mcp:install
pnpm run mcp:build
```

## Root `mcp.json`

Some MCP clients auto-load [`mcp.json`](../mcp.json) at the repo root on project open. Check your client's own docs for whether it does. It carries both servers, `bonsai` and `decky-plugin-studio`, and keeps **decky-plugin-studio** configured in the same file (see [AGENTS.md](../AGENTS.md)).

Add this to your MCP client's own settings if it does not read `mcp.json` automatically:

```json
{
  "mcpServers": {
    "bonsai": {
      "command": "node",
      "args": ["packages/bonsai-mcp/dist/index.js"],
      "env": {
        "BONSAI_REPO_ROOT": "${workspaceFolder}"
      }
    }
  }
}
```

**After first clone or MCP changes:** run `pnpm run mcp:install && pnpm run mcp:build`, then restart or reload your MCP client. Confirm **bonsai** shows as connected in its MCP settings view.

**Session start:** nothing runs the bootstrap for you. Call `bonsai.session.bootstrap` yourself at the start of a session. It returns the always-on policy ids and when to fetch the rest. Fetch full policy bodies with `bonsai.policy.get` only when the task needs them.

## Claude Desktop

Edit `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "bonsai": {
      "command": "node",
      "args": ["/absolute/path/to/bonsAI/packages/bonsai-mcp/dist/index.js"],
      "env": {
        "BONSAI_REPO_ROOT": "/absolute/path/to/bonsAI"
      }
    }
  }
}
```

## Generic MCP clients

- Transport: **stdio**
- Entry: `node packages/bonsai-mcp/dist/index.js`
- Required env: `BONSAI_REPO_ROOT` → git repo root (must contain `plugin.json`, `main.py`, `packages/bonsai-mcp/`)

## Key tools

| Tool | When |
|------|------|
| `bonsai.session.bootstrap` | Start of session — policy ids + fetch hints (not full bodies) |
| `bonsai.workflow.get` | Deck dev loop, screenshots |
| `bonsai.policy.get` / `bonsai.policy.list` | Specific policy slices |
| `bonsai.docs.search` / `bonsai.docs.get` | Search or read `docs/` |
| `bonsai.arch.rpcMap` / `bonsai.arch.hotspots` | Codebase context |
| `bonsai.report.archive` | Append subagent findings |

## Key prompts

Each persona file in `packages/bonsai-mcp/knowledge/personas/` is a prompt named `bonsai/persona/<file name>`: `master-debugger`, `security-auditor`, `foss-advocate`, `refactor-specialist`. Two short triage prompts are built into the server:

| Prompt | When |
|--------|------|
| `bonsai/triage/focus-bug` | Short focus triage (screenshots → graph → one fix; debugger on second loop) |
| `bonsai/triage/empty-ai-reply` | Silent/truncated AI replies |

The Red/Blue ship counsel and `bonsai/plan/ship-review` are archived in `workshop:archive/red-blue-counsel/`.

## Knowledge without MCP

All knowledge files are plain markdown under `packages/bonsai-mcp/knowledge/` and remain readable in git without MCP.

The architecture maps (`rpc-map.json`, `hotspots.json`, `import-graph.json`, `test-inventory.json`, `env-vars.json`, `py-import-graph.json` under `packages/bonsai-mcp/knowledge/architecture/`) are **not saved in the repo**. The tool server builds them when it starts, and `scripts/ratchet.py` builds the ones it reads (through `scripts/architecture_maps.py`), so each is always current. To build them by hand: `pnpm run mcp:generate` and `python scripts/py_import_graph.py`. The code map is `python scripts/code_map.py`, which writes `docs/code-map.md` (also not saved). The two hand-written `.md` files in that folder are saved as usual.

One generated file **is** saved: `src/types/rpcMethods.ts`, the list of back-end method names the screen code is held to (a fresh clone needs it to type-check). It changes only when a method is added to or removed from `main.py`. CI workflow `validate-mcp.yml` fails the push/PR when it is stale.

### Prevent stale CI failures locally

**Git hooks (recommended):** `pnpm run mcp:install-hooks` (also runs via `pnpm install` / `prepare`).
- **pre-commit** rewrites and stages `src/types/rpcMethods.ts` automatically (the only generated file saved in the repo).
- **pre-push** runs `mcp:validate` and blocks the push if `src/types/rpcMethods.ts` is stale.

Manual check:

```bash
pnpm run mcp:validate
```

To rewrite the file by hand: `node packages/bonsai-mcp/scripts/generate-architecture.mjs --types-only`.

After `pnpm run mcp:build`, `pnpm --dir packages/bonsai-mcp --ignore-workspace run smoke` starts the built server with every map deleted and checks the architecture answers have content (and that a failing map builder does not stop the server).
