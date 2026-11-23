# bonsAI board 7: plan 108, drawn

Clickable mock-ups for plan 108's calls (108a to 108g) that change what a person sees or presses, and later the
before and after pictures at the end of each round. One tab per call, each choice drawn at the Deck's real size in
Steam's own font and colours, on the density board's kit. Started 2026-11-23 for
[plan 108b](../../planning/108b-keep-alive-and-smart-unload.md), under the project rule that a call which changes
what a person sees or presses is drawn before it is asked (AGENTS.md, "Writing to the maintainer").

**Live page (private to the maintainer):** https://claude.ai/artifact/XQKZYJTyu7ZtWjmZND56qz

Picks (**Like** / **Not this**) and comments are saved inside that page, not in this folder. Open it in a web
browser signed in to claude.ai, not in the Claude app's own panel: the panel cannot reach the saved picks and loses
them on reload.

`bonsai-board-7.html` is made by `sh build.sh` from the parts in `src/`, the kit in `../mockup-board-2/src` and
board 6's on-screen D-pad (`../mockup-board-6/src/60-pad.css`, `70-pad.js`), and is not stored in git (see
`.gitignore`). `sh build.sh some-name.html` writes to another file (used by helpers to check their own tab).

## The tabs

| Tab | The call | Plan and calls | Files |
|---|---|---|---|
| 1 | What the Keep models loaded row says, and a "Free the AI's memory now" button | 108b, calls b5 and b6 | `61-keepalive.css`, `71-keepalive.js` |

## Adding a tab

- Two files in `src/`: `6N-<name>.css` (wrapped in `<style>`) and `7N-<name>.js` (one `TABS.push`), with N the
  next free number (after 9, use `6a`/`7a`, and so on). Prefix every class and name with your own short tag (tab 1
  uses `b7k`) so tabs cannot clash.
- Give the tab a store id naming its plan (tab 1 is `p108b`); its `n` sets the order. Picks are saved under
  `<id>-<option id>`, so never rename an id once the page is published.
- Never copy or edit the kit or board 6's pad: `build.sh` reads them where they are.
- `build.sh` still holds board 6's four font ids (`FONT_*`). The session replaces them with this page's own copies
  when it first publishes, then republishes to the same page so the saved picks and the fonts stay connected.
