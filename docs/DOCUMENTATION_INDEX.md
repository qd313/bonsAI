# bonsAI documentation index

A short guide to the documents in this repo. The **[README](../README.md)** is the front page and the place to start an install. **[AGENTS.md](../AGENTS.md)** is the one guide for anybody building on bonsAI, a person or an AI tool. **[CLAUDE.md](../CLAUDE.md)** holds only what is specific to Claude Code (its hooks and its helpers). **[CHANGELOG.md](../CHANGELOG.md)** is the release history.

## For players

| Doc | What it is for |
|-----|----------------|
| [guide.md](guide.md) | How to use bonsAI, tab by tab, with the known problems |
| [how-to-help.md](how-to-help.md) | How to report a bug, suggest a game for the knowledge library, and the licence |
| [troubleshooting.md](troubleshooting.md) | Fixes for setup problems: the GPU, the network, the Ollama connection, permissions, the Quick Access Menu and the knowledge library |

## For people building bonsAI

| Doc | What it is for |
|-----|----------------|
| [development.md](development.md) | Setting up, building and deploying to the Deck, how the code is laid out, and which files are risky to change |
| [lessons-learned.md](lessons-learned.md) | The traps this project has already fallen into. Read it once before you start |
| [code-clarity.md](code-clarity.md) | How to write the header at the top of each source file |
| [design-language.md](design-language.md) | **Read before adding UI.** The layout rules and the bug each one came from |
| [design-tokens.md](design-tokens.md) | The actual values: colours, surfaces, focus rings, text sizes and layout sizes |
| [focus-graph.md](focus-graph.md) | The D-pad rules for adding a control, with one control worked through from start to finish |
| [knowledge-base.md](knowledge-base.md) | How the offline knowledge library is built and how it answers |
| [mcp-setup.md](mcp-setup.md) | The two tool servers for AI tools: the bonsAI knowledge server and Decky Plugin Studio |
| [glossary.md](glossary.md) | The short words used in file headers and in these documents |
| [agents/](agents/) | Guides for AI helpers: the three helper personas, the runbook for running a night of bug fixing, and the rules for clean-up helpers |

## Testing

| Doc | What it is for |
|-----|----------------|
| [testing.md](testing.md) | The testing front page and what is covered |
| [testing-automated.md](testing-automated.md) | The checks that run without a person at the Deck |
| [testing-manual.md](testing-manual.md) | The checks done by hand on the Deck, in tiers |
| `testing-plan-<number>.md` | The Deck checks that belong to one plan, one file per plan |

## Planning

| Doc | What it is for |
|-----|----------------|
| [roadmap.md](roadmap.md) | The open bugs, the fixes waiting for a check, the planned features and what closed since 0.5.0 |
| [roadmap-kb.md](roadmap-kb.md) | The same for the knowledge library |
| [roadmap-shelved.md](roadmap-shelved.md) | Work that is parked, and sightings being watched |
| [roadmap-details.md](roadmap-details.md), [roadmap-details-2.md](roadmap-details-2.md), [roadmap-details-3.md](roadmap-details-3.md), [roadmap-kb-details.md](roadmap-kb-details.md) | The long notes behind the open entries |
| [audit/maintainer-decisions-locked.md](audit/maintainer-decisions-locked.md) | The maintainer's decisions from D90 on, and any older one still open |
| [audit/maintainer-decisions-archive.md](audit/maintainer-decisions-archive.md) | The settled decisions before D90 |
| [planning/](planning/) | One file per plan, with its side pages in `planning/assets/` |
| [changelog-0.6.0-full.md](changelog-0.6.0-full.md) | Every change in 0.6.0, in detail |

## Records

| Folder | What is in it |
|--------|---------------|
| [audit/](audit/) | Notes and measurements from clean-ups and reviews. Read before working it out again |
| [archive/](archive/) | Finished and trimmed material: old roadmap entries, closed testing rows, the named-chat-slots design |
| [demos/](demos/) | The mock-up boards and drawings the maintainer picks from |

## For AI tools

Policies, workflows and personas live in [`packages/bonsai-mcp/knowledge/`](../packages/bonsai-mcp/knowledge/). Call **`bonsai.session.bootstrap`** at the start of a session. See [mcp-setup.md](mcp-setup.md).

**Start here:** installing → [README](../README.md). Building → [development.md](development.md). Tool servers → [mcp-setup.md](mcp-setup.md). Deck checks → [testing-manual.md](testing-manual.md). Planning → [roadmap.md](roadmap.md).
