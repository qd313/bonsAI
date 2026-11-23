/**
 * Title: The night command's engine
 * Purpose: Runs one unattended night on the Deck through the rig tools: asks "may I start?" before
 *          anything is held, installed or pressed (and refuses, pressing nothing, with one plain
 *          sentence when it may not); then holds the Deck awake, saves the plugin's settings,
 *          installs the newest build, opens bonsAI, runs the body, and at the end puts the settings
 *          back and lets the awake lock go whatever happened before; then runs the PC's quick check
 *          and builds the report. It also keeps the night inside its time limit and inside a fence of
 *          the only tools it may ever call. Before every new step it asks the Deck again, so a game
 *          that appears mid-run stops the night; Ctrl-C stops it the same safe way; a saved walk is
 *          read before it is replayed and refused if it presses anything but a direction; and the
 *          tools server's start command is checked before it is started.
 * Used for: scripts/deck_overnight_run.mjs (the command line wrapper). readMcpServerConfig() is also
 *          used by scripts/deck_ask_rows.mjs. Tested by scripts/deck_overnight_run.test.mjs, which
 *          runs it against a fake stand-in server and never the real Deck.
 * Does not: Touch a game, reload the plugin, write any setting except through the snapshot and restore
 *          pair, press any button but RB (and the directions a sweep presses inside its own tool), or go
 *          near the safety stop. Nothing here ever clears the safety stop.
 * How it works: runOvernightSlice() starts the rig tools server through the stdio client, reads its
 *          tool list, calls the two reading tools, and hands what they said to mayIStart(). On a "no"
 *          it returns a report with started false and no Deck call after the two reads. On a "yes" it
 *          runs the bracket in order, each step sets a plain problem sentence instead of throwing, and
 *          the end steps run in a finally-style block, every one tried even if an earlier one failed.
 *          Before the install, before opening bonsAI and before each walk, mayStartStep() reads the
 *          Deck again (readinessProblem(), same rules, except that a lease marked as this run's own
 *          is not another session) and says no after a failed check, the time limit or a stop by hand.
 *          Every Deck call goes through one wrapper that refuses any tool not in NIGHT_TOOLS (and any
 *          press but RB) and gives each call a deadline. judgeNight() (scripts/lib/deckNightlySet.mjs)
 *          turns the result into the verdict line and exit code, and buildNightReport()
 *          (scripts/lib/deckNightReport.mjs) writes the morning report.
 *          The body, walkTabs(), takes each tab on the night list in turn: it reaches the tab by its
 *          name on the tab bar (RB, at most seven times, no tab order written anywhere), takes a picture,
 *          runs the look check over SSH when the list asks, sweeps the tab and judges the sweep, then
 *          replays the saved walks the list names for it. Each step is asked for first (mayStartStep), so
 *          a game, the time limit or a Ctrl-C stops it between steps, never inside one. A tab that cannot
 *          be reached, a sweep that fails and a walk that cannot run are recorded and the next one goes on.
 */
import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { spawnSync } from "node:child_process";
import { McpStdioClient } from "./mcpStdioClient.mjs";
import { walksDir, readEnvFileSetting, mainCheckoutRoot } from "./workshop.mjs";
import { selectWalks, judgeNight, judgeSweep } from "./deckNightlySet.mjs";
import { buildNightReport, nightPartsFromTabs } from "./deckNightReport.mjs";

// ---------------------------------------------------------------------------
// The fence: the only tools the night may ever call, and how long each call may take
// ---------------------------------------------------------------------------

/**
 * THE FENCE. Every tool the night may call, each with the longest one call may take (milliseconds, passed
 * to the tool as deadlineMs). The call wrapper throws on any name not listed here. There is no game tool,
 * no reload, no settings writer except the snapshot pair, and nothing that touches the safety stop.
 *
 * The body of the night (plan 108e, lane N3) walks every tab on the night list, and that needs four more
 * tools, added here and nowhere else:
 *   deck_readPage          reads the tab bar's name so the night knows which tab is showing (read only);
 *   deck_pressButton       presses RB to move to the next tab, and nothing else: the wrapper below throws on
 *                          any other button, so the night cannot press A, B, a direction or a chord;
 *   deck_captureScreenshot takes the tab's picture (the tool refuses anything but the plugin's own screen);
 *   deck_sweep             walks the tab with the direction buttons. The sweep presses its own directions
 *                          inside the tool and its own safety rule is that it can press only directions and
 *                          the shoulder buttons, so it cannot activate anything.
 *
 * Later lanes of plan 108e widen this on purpose, one heavy step at a time, each with its own backup
 * and a checked put-back (the maintainer's answer of 2026-11-23: a night may start or close a game,
 * touch chats, clear data, install or remove a model, and download a first-time setup). None is built
 * here. The refusal "A game is running. The night run never starts over a game." stays even after a
 * night may start games of its own: it protects the maintainer's own game.
 */
export const NIGHT_TOOL_DEADLINES_MS = Object.freeze({
  deck_status: 30_000,
  deck_checkReady: 60_000,
  deck_holdAwake: 60_000,
  deck_snapshotSettings: 5 * 60_000,
  deck_deploy: 10 * 60_000,
  deck_openPlugin: 3 * 60_000,
  deck_readPage: 30_000,
  deck_pressButton: 30_000,
  deck_captureScreenshot: 60_000,
  deck_sweep: 10 * 60_000,
  deck_replayChecks: 10 * 60_000,
  deck_restoreSettings: 5 * 60_000,
  deck_restorePowerSettings: 60_000,
});
export const NIGHT_TOOLS = Object.freeze(Object.keys(NIGHT_TOOL_DEADLINES_MS));

/** The one button the night may press. */
export const NIGHT_BUTTON = "RB";

/**
 * A call outside the fence: a tool that is not listed, or deck_pressButton asked to press anything but RB.
 * A bug in this script, never a Deck failure: nothing may swallow it.
 */
export class FenceError extends Error {
  constructor(toolName, why) {
    super(
      why ??
        `the night run may not call "${toolName}": it is not on the list of tools the night is allowed to use`,
    );
    this.name = "FenceError";
    this.toolName = toolName;
  }
}

/** Throws FenceError unless a deck_pressButton call asks for exactly one button, RB. Other tools pass. */
function checkFencedArguments(name, args) {
  if (name !== "deck_pressButton") return;
  const buttons = args?.buttons;
  const only = Array.isArray(buttons) && buttons.length === 1 ? buttons[0] : undefined;
  if (only !== NIGHT_BUTTON) {
    const asked = Array.isArray(buttons) ? buttons.map(String).join(" + ") || "no button" : String(buttons);
    throw new FenceError(
      name,
      `the night run may press only ${NIGHT_BUTTON} (to change tab), and was asked to press ${asked}`,
    );
  }
}

// How much longer than the tool's own deadline this script waits for the reply before giving up.
const CLIENT_WAIT_MARGIN_MS = 30_000;
const SHORTEST_WALK_DEADLINE_MS = 30_000;
const OPEN_RETRY_DELAY_MS = 10_000;
const LOCK_EXTRA_MINUTES = 10;
const SNAPSHOT_EXTRA_MINUTES = 15;
const HOLD_NOTE = "bonsai night run";
const SNAPSHOT_NOTE = "bonsai night run";

/**
 * Wraps a started tools client so that it can only call fenced tools, and so every call carries a
 * deadlineMs. `call(name, args, { deadlineMs })` throws FenceError before anything is sent for a name
 * outside NIGHT_TOOLS, and for a deck_pressButton that asks for anything but RB.
 */
export function makeFencedCall(client) {
  return async function call(name, args = {}, { deadlineMs } = {}) {
    if (!Object.prototype.hasOwnProperty.call(NIGHT_TOOL_DEADLINES_MS, name)) throw new FenceError(name);
    checkFencedArguments(name, args);
    const deadline = deadlineMs ?? NIGHT_TOOL_DEADLINES_MS[name];
    return client.callTool(name, { ...args, deadlineMs: deadline }, deadline + CLIENT_WAIT_MARGIN_MS);
  };
}

// ---------------------------------------------------------------------------
// May I start?
// ---------------------------------------------------------------------------

/**
 * What a refusal says. The first six are the maintainer's wording, word for word. The rest cover cases
 * that wording does not: a tools server that would not start, a missing tool, and the two checks that
 * could not be read or were not the real Deck.
 */
export const REFUSALS = Object.freeze({
  deckSilent: "The Deck did not answer. It may be asleep. Nothing was pressed.",
  stopSet: "The safety stop is set. Only the maintainer re-arms it. Nothing was pressed.",
  anotherSession: "Another session is driving the Deck. Nothing was pressed.",
  gameRunning: "A game is running. The night run never starts over a game. Nothing was pressed.",
  gameUnknown: "Could not tell whether a game is running, so it was treated as running. Nothing was pressed.",
  portShut: "The controller board's port would not open on this PC. Nothing was pressed.",
  tunnelUnknown:
    "Could not tell whether another session is driving the Deck, so it was treated as driving. Nothing was pressed.",
  notRealDeck:
    "This does not look like the real Deck, or that could not be told. The night run only starts on the real Deck. Nothing was pressed.",
  toolsWontStart: (why) => `The Deck tools would not start on this PC (${why}). Nothing was pressed.`,
  toolMissing: (name) => `The Deck tools do not have "${name}", which the night run needs. Nothing was pressed.`,
  serverConfig: (why) =>
    `The Deck tools would not be started, because the way they are set to start looks wrong (${why}). Nothing was pressed.`,
});

/** The tool arguments of the second reading call. */
export const READY_DECLARATION = Object.freeze({
  awake: true,
  runningAppId: null,
  noForeignCdpTunnel: true,
  machineKind: "deck",
});

/**
 * Reads a tools/call answer: { isError, data (parsed JSON or null), text, failed }. `failed` is true for a
 * tool failure or an answer that says ok:false. Never throws.
 */
export function readToolReply(result) {
  if (!result || !Array.isArray(result.content)) return { isError: true, data: null, text: "", failed: true };
  const text = result.content.find((b) => b?.type === "text")?.text ?? "";
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  const isError = result.isError === true;
  return { isError, data, text, failed: isError || data?.ok === false };
}

/** A short plain reason out of a failed tool answer. */
export function describeFailure(reply) {
  const fromData = [reply.data?.reason, reply.data?.error, reply.data?.summary].find(
    (v) => typeof v === "string" && v.trim() !== "",
  );
  const raw = fromData ?? (reply.data === null && reply.text ? reply.text : "the tool reported a problem");
  return String(raw).replace(/\s+/g, " ").trim().slice(0, 300);
}

/**
 * What the night says, mid-run, when a check it started with no longer passes. Each finishes the sentence
 * "The night stopped before <the step>: ...".
 */
export const MIDRUN_REASONS = Object.freeze({
  deckSilent: "the Deck stopped answering",
  stopSet: "the safety stop was set",
  anotherSession: "another session started driving the Deck",
  gameRunning: "a game started running",
  gameUnknown: "it could no longer tell whether a game is running, so it was treated as running",
  portShut: "the controller board's port would not open any more",
  tunnelUnknown: "it could no longer tell whether another session is driving the Deck",
  notRealDeck: "it could no longer tell that this is the real Deck",
});

/**
 * Names the first readiness check that does not pass, as a key of REFUSALS and MIDRUN_REASONS, or null when
 * all pass. Input: deck_status's answer and deck_checkReady's answer (each the parsed JSON, or null when the
 * call failed or could not be read). Any check that is missing or reads "unknown" fails. In this order: the
 * Deck did not answer; the safety stop is set; someone holds the Deck; a game is running, or could not be
 * told; this is not the real Deck; the controller board's port is shut. `midRun` is true for the reads made
 * after the night has started: by then the night's own driving calls hold the machine's lease, so a lease
 * the status reply marks as this run's own (`mine`) is not "another session".
 */
export function readinessProblem({ status, ready }, { midRun = false } = {}) {
  const checks = ready?.checks ?? {};
  const verdictOf = (name) => checks[name]?.verdict;

  if (!status || status.deckReachable !== true) return "deckSilent";
  if (status.automationArmed !== true || status.automationStoppedSince || status.machineStopped) return "stopSet";
  if (status.lease && !(midRun && status.lease.mine === true)) return "anotherSession";
  if (verdictOf("awake") !== "pass") return "deckSilent";
  if (verdictOf("noForeignCdpTunnel") === "fail") return "anotherSession";
  if (verdictOf("noForeignCdpTunnel") !== "pass") return "tunnelUnknown";
  if (verdictOf("runningAppId") === "fail") return "gameRunning";
  if (verdictOf("runningAppId") !== "pass") return "gameUnknown";
  if (verdictOf("machineKind") !== "pass") return "notRealDeck";
  if (status.bridgePortOpen !== true) return "portShut";
  return null;
}

/** The refusal sentence for the start of the night, or null when it may start (see readinessProblem). */
export function mayIStart(readings) {
  const problem = readinessProblem(readings);
  return problem ? REFUSALS[problem] : null;
}

/** The two reading calls: deck_status, then deck_checkReady. Returns { status, ready } (parsed, or null). */
async function readReadiness(call) {
  const read = async (name, args) => {
    try {
      const reply = readToolReply(await call(name, args));
      return reply.isError ? null : reply.data;
    } catch (err) {
      if (err instanceof FenceError) throw err;
      return null;
    }
  };
  const status = await read("deck_status", {});
  const ready = await read("deck_checkReady", { ...READY_DECLARATION });
  return { status, ready };
}

// ---------------------------------------------------------------------------
// Reading the tools config and the saved walks
// ---------------------------------------------------------------------------

/** Reads the named server out of a .mcp.json (or mcp.json) file, at run time -- never hard-coded. */
export function readMcpServerConfig(mcpJsonPath, serverName) {
  const raw = fs.readFileSync(mcpJsonPath, "utf8");
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch (err) {
    throw new Error(`${mcpJsonPath} is not valid JSON: ${err.message}`);
  }
  const server = parsed?.mcpServers?.[serverName];
  if (!server || typeof server.command !== "string") {
    throw new Error(`${mcpJsonPath} has no "${serverName}" entry with a command under mcpServers`);
  }
  return {
    command: server.command,
    args: Array.isArray(server.args) ? server.args.map(String) : [],
    env: server.env && typeof server.env === "object" ? server.env : {},
  };
}

/**
 * The settings .mcp.json gives the rig tools server today (read 2026-11-23 from .mcp.json and mcp.json):
 * the workspace the tools work on, the tools project itself, and the port the debug log listens on. Any other
 * key (a NODE_OPTIONS, a PATH) could change what the server runs, so the night refuses it.
 */
export const ALLOWED_SERVER_ENV_KEYS = Object.freeze(["DECKY_STUDIO_WORKSPACE", "DECKY_STUDIO_REPO", "DEBUG_INGEST_PORT"]);

/** Where the rig tools project is expected: BONSAI_DECKY_STUDIO_REPO if set, else decky-plugin-studio in the home folder. */
export function expectedToolsRepo(env = process.env) {
  const named = typeof env.BONSAI_DECKY_STUDIO_REPO === "string" ? env.BONSAI_DECKY_STUDIO_REPO.trim() : "";
  return named !== "" ? named : path.join(os.homedir(), "decky-plugin-studio");
}

const sameFile = (a, b) => {
  const [x, y] = [path.resolve(a), path.resolve(b)];
  return process.platform === "win32" ? x.toLowerCase() === y.toLowerCase() : x === y;
};

/**
 * Checks the tools server's start command before the night starts it: the command must be exactly `node`,
 * with exactly one argument, the rig tools project's mcp-server/dist/index.js (both paths resolved and
 * compared; the project is `toolsRepo`), and the environment may hold only ALLOWED_SERVER_ENV_KEYS, with
 * DECKY_STUDIO_REPO, when given, naming that same project. Returns a plain refusal sentence or null.
 */
export function checkToolsServerConfig(mcpConfig, { toolsRepo }) {
  const wantedScript = path.join(toolsRepo, "mcp-server", "dist", "index.js");
  if (mcpConfig.command !== "node") {
    return REFUSALS.serverConfig(`its command is "${mcpConfig.command}", not node`);
  }
  if (mcpConfig.args.length !== 1) {
    return REFUSALS.serverConfig(`it was given ${mcpConfig.args.length} arguments instead of just the script`);
  }
  if (!sameFile(mcpConfig.args[0], wantedScript)) {
    return REFUSALS.serverConfig(`its script is ${mcpConfig.args[0]}, not ${wantedScript}`);
  }
  const extra = Object.keys(mcpConfig.env ?? {}).filter((k) => !ALLOWED_SERVER_ENV_KEYS.includes(k));
  if (extra.length > 0) {
    return REFUSALS.serverConfig(`it sets ${extra.join(", ")}, which the night does not allow it to set`);
  }
  const named = mcpConfig.env?.DECKY_STUDIO_REPO;
  if (named !== undefined && !sameFile(String(named), toolsRepo)) {
    return REFUSALS.serverConfig(`DECKY_STUDIO_REPO names ${named}, not ${toolsRepo}`);
  }
  return null;
}

// ---------------------------------------------------------------------------
// Stopping by hand (Ctrl-C, or a stop request from the system)
// ---------------------------------------------------------------------------

/** A flag the night reads before each new step. `request(signal)` sets it; it stays set. */
export function createStopper() {
  return {
    requested: false,
    signal: null,
    request(signal) {
      if (!this.requested) {
        this.requested = true;
        this.signal = signal;
      }
    },
  };
}

/**
 * Wires SIGINT and SIGTERM to `stopper`: the first one asks the night to stop (no new step starts; the end
 * steps still run), a second one leaves at once with exit code 3. `proc`, `exit` and `say` are seams for the
 * tests. Returns a function that removes the handlers.
 */
export function watchForStop(stopper, { proc = process, exit = (code) => process.exit(code), say = console.error } = {}) {
  const handlers = ["SIGINT", "SIGTERM"].map((signal) => {
    const handler = () => {
      if (stopper.requested) {
        say("Stopped a second time: leaving at once. The Deck may still hold the awake lock and the changed settings.");
        exit(3);
        return;
      }
      stopper.request(signal);
      say(
        "Stopping: no new step will start. The settings will be put back and the awake lock let go first. " +
          "Press Ctrl-C again to leave at once.",
      );
    };
    proc.on(signal, handler);
    return [signal, handler];
  });
  return () => {
    for (const [signal, handler] of handlers) proc.off(signal, handler);
  };
}

// ---------------------------------------------------------------------------
// What a saved walk really presses
// ---------------------------------------------------------------------------

/** The buttons a night that only presses directions may press. */
export const DIRECTION_BUTTONS = Object.freeze(["UP", "DOWN", "LEFT", "RIGHT"]);

function buttonsOfSavedWalk(check) {
  const options = check?.runOptions;
  if (!options || typeof options !== "object") return { problem: "it has no run options to read" };
  const buttons = [];
  if (check.tool === "deck_sweep") {
    buttons.push({ button: options.direction ?? "DOWN", where: "the sweep's direction" });
    if (Number(options.lanes ?? 0) > 0) {
      buttons.push({ button: options.laneButton ?? "RB", where: "the shoulder press between lanes" });
    }
    return { buttons };
  }
  // The tool replays every other kind of check as a sequence of steps.
  if (!Array.isArray(options.steps)) return { problem: "it has no list of steps to read" };
  options.steps.forEach((step, i) => {
    const press = step?.press;
    for (const button of Array.isArray(press) ? press : [press]) {
      buttons.push({ button, where: `step ${i + 1}` });
    }
  });
  return { buttons };
}

/**
 * Reads the saved walk file(s) named `name` in checksDir, the way the replay tool picks them (by the `name`
 * inside the file, not by file name), and says whether replaying it would press anything but directions.
 * Returns { found, refusal }: `found` is how many files carry the name, `refusal` a plain "skipped by rule"
 * sentence when any press is not a direction (or the file cannot be read well enough to tell), else null.
 * With `allowAB`, A and B are allowed too. Never presses or calls anything.
 */
export function inspectSavedWalk(checksDir, name, { allowAB = false } = {}) {
  const allowed = allowAB ? [...DIRECTION_BUTTONS, "A", "B"] : DIRECTION_BUTTONS;
  let files;
  try {
    files = fs.readdirSync(checksDir).filter((f) => f.toLowerCase().endsWith(".json"));
  } catch {
    return { found: 0, refusal: null };
  }
  let found = 0;
  for (const file of files) {
    let check;
    try {
      check = JSON.parse(fs.readFileSync(path.join(checksDir, file), "utf8").replace(/^﻿/, ""));
    } catch {
      continue; // the replay tool reports an unreadable file and presses nothing for it
    }
    if (check?.name !== name) continue;
    found += 1;
    const { buttons, problem } = buttonsOfSavedWalk(check);
    if (problem) {
      return { found, refusal: `skipped by rule: the saved walk file could not be checked for what it presses (${problem})` };
    }
    const bad = buttons.find((b) => typeof b.button !== "string" || !allowed.includes(b.button.trim().toUpperCase()));
    if (bad) {
      const what = typeof bad.button === "string" ? bad.button.trim().toUpperCase() : "something that is not a button name";
      return {
        found,
        refusal:
          `skipped by rule: the saved walk file presses ${what} (${bad.where}), ` +
          `and tonight's run only presses the four direction buttons`,
      };
    }
  }
  return { found, refusal: null };
}

/** Every saved walk under checksDir, sorted by name, name = filename without ".json". */
export function listCheckFiles(checksDir) {
  let entries;
  try {
    entries = fs.readdirSync(checksDir, { withFileTypes: true });
  } catch {
    return [];
  }
  return entries
    .filter((e) => e.isFile() && e.name.toLowerCase().endsWith(".json"))
    .map((e) => ({ file: path.join(checksDir, e.name), name: e.name.slice(0, -".json".length) }))
    .sort((a, b) => a.name.localeCompare(b.name));
}

/**
 * Reads a deck_replayChecks tools/call answer for one walk (`only: [name]`)
 * and says whether it matched, showed differences, or could not be run.
 *
 * A replay against a build that differs from the one the walk was saved
 * against is reported here as "differences", same as a genuine landing
 * difference would be -- the tool's own design always compares and reports
 * rather than refusing, and a difference is not a failure by itself. See
 * checkRunner.ts's diffCheck() (read, not copied) for why.
 */
export function classifyReplayOutcome(name, callResult) {
  if (!callResult || !Array.isArray(callResult.content)) {
    return { name, status: "could_not_run", reason: "the tool answered with nothing readable" };
  }
  const text = callResult.content.find((b) => b?.type === "text")?.text;
  if (callResult.isError) {
    return { name, status: "could_not_run", reason: text || "the tool call failed with no message" };
  }
  let parsed;
  try {
    parsed = text ? JSON.parse(text) : {};
  } catch (err) {
    return { name, status: "could_not_run", reason: `could not read the tool's answer: ${err.message}` };
  }
  if (Array.isArray(parsed.errors) && parsed.errors.length > 0) {
    return { name, status: "could_not_run", reason: parsed.errors.map((e) => e.message).join("; ") };
  }
  const checked = Array.isArray(parsed.checked) ? parsed.checked : [];
  const outcome = checked.find((c) => c?.name === name) ?? checked[0];
  if (!outcome) {
    return { name, status: "could_not_run", reason: "no saved walk by that name came back from the replay" };
  }
  if (outcome.ok) {
    return { name, status: "matched", detail: outcome.summary ?? "every landing matched" };
  }
  return {
    name,
    status: "differences",
    detail: outcome.summary ?? "landings differed from the saved walk",
    buildHashMatch: outcome.buildHashMatch,
    messages: Array.isArray(outcome.messages) ? outcome.messages : undefined,
  };
}

/** Runs `python scripts/verify.py --quick` (or an injected stand-in) and captures the result. */
export function runPythonQuickCheck({
  repoRoot,
  pythonCommand = "python",
  args = ["scripts/verify.py", "--quick"],
  timeoutMs = 20 * 60 * 1000,
}) {
  const startedAt = new Date();
  const result = spawnSync(pythonCommand, args, { cwd: repoRoot, encoding: "utf8", timeout: timeoutMs });
  const finishedAt = new Date();
  const command = `${pythonCommand} ${args.join(" ")}`;
  if (result.error) {
    return {
      ok: false,
      command,
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt.toISOString(),
      error: result.error.message,
      output: [result.stdout, result.stderr].filter(Boolean).join("\n").slice(-8000),
    };
  }
  return {
    ok: result.status === 0,
    command,
    exitCode: result.status,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    // Kept short: the report is a summary, not a log; the full output stays
    // in whatever terminal ran this command.
    output: [result.stdout, result.stderr].filter(Boolean).join("\n").slice(-8000),
  };
}

/** Two decimal digits, for the report filename's time part. */
function pad2(n) {
  return String(n).padStart(2, "0");
}

/** `overnight-YYYY-MM-DD-HHMMSS`, local time -- sortable and collision-safe to the second. */
export function formatTimestampLabel(date) {
  return (
    `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}` +
    `-${pad2(date.getHours())}${pad2(date.getMinutes())}${pad2(date.getSeconds())}`
  );
}

// ---------------------------------------------------------------------------
// The report
// ---------------------------------------------------------------------------

function describeReplayLine(r) {
  if (r.status === "matched") return `- **${r.name}**: matched the saved walk (${r.detail}).`;
  if (r.status === "differences") {
    const extra = r.buildHashMatch === false ? " -- against a different build than it was saved on" : "";
    return `- **${r.name}**: showed differences from the saved walk${extra} -- ${r.detail}.`;
  }
  return `- **${r.name}**: could not run -- ${r.reason}.`;
}

/** One plain line for a bracket step: what happened, or that it was skipped or never reached. */
function describeStep(step, doneText, notDoneText) {
  if (!step) return "Not reached.";
  if (step.skipped) return `Skipped -- ${step.reason}.`;
  return step.ok ? doneText : `${notDoneText} -- ${step.error ?? "the tool reported a problem"}.`;
}

/** Builds both the JSON report and its plain-words markdown twin from the run's steps and the verdict. */
export function buildReport({ startedAt, finishedAt, mcpConfig, steps, quickCheck, night, maxMinutes }) {
  const body = steps.body ?? { replays: [], skipped: [], notReached: [] };
  const json = {
    started: steps.started === true,
    exitCode: night.exitCode,
    verdict: night.verdict,
    line: night.line,
    refusal: steps.refusal ?? undefined,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    maxMinutes,
    deckTools: { command: mcpConfig.command, args: mcpConfig.args },
    holdAwake: steps.holdAwake,
    settingsSaved: steps.snapshot,
    install: steps.install,
    openPlugin: steps.open,
    replays: body.replays,
    skippedByRule: body.skipped,
    notReached: [...(steps.notReached ?? []), ...(body.notReached ?? []).map((n) => n.text)],
    problems: steps.problems ?? [],
    putBack: steps.putBack,
    quickCheck,
  };

  const matched = body.replays.filter((r) => r.status === "matched").length;
  const differed = body.replays.filter((r) => r.status === "differences").length;
  const couldNotRun = body.replays.filter((r) => r.status === "could_not_run").length;

  const lines = [];
  lines.push("# Overnight test run");
  lines.push("");
  lines.push(night.line);
  lines.push("");
  lines.push(`Started: ${json.startedAt}`);
  lines.push(`Finished: ${json.finishedAt}`);
  lines.push(`Time limit: ${maxMinutes} minutes`);
  lines.push("");

  if (!json.started) {
    lines.push("## Why it did not start");
    lines.push(steps.refusal ?? "No reason was given.");
    lines.push("");
    lines.push("Nothing was held, saved, installed or pressed on the Deck, and the quick check on this PC was not run.");
    return { json, markdown: lines.join("\n") + "\n" };
  }

  lines.push("## Keeping the Deck awake");
  lines.push(describeStep(steps.holdAwake, "Held awake for the run.", "Not held awake"));
  lines.push("");
  lines.push("## The plugin's settings");
  lines.push(describeStep(steps.snapshot, "Saved before anything else was done.", "Not saved"));
  lines.push("");
  lines.push("## The build");
  lines.push(describeStep(steps.install, "The newest build was installed on the Deck.", "The build was not installed"));
  lines.push("");
  lines.push("## Opening bonsAI");
  lines.push(describeStep(steps.open, "bonsAI was open on the Deck.", "bonsAI was not opened"));
  lines.push("");
  lines.push(
    `## The saved walks (${matched} matched, ${differed} showed differences, ${couldNotRun} could not run, ` +
      `${body.skipped.length} skipped by rule, ${json.notReached.length} not reached)`,
  );
  if (body.replays.length + body.skipped.length + json.notReached.length === 0) {
    lines.push("The night list names no saved walks, so none were replayed.");
  } else {
    for (const r of body.replays) lines.push(describeReplayLine(r));
    for (const s of body.skipped) lines.push(`- **${s.name}**: ${s.reason}.`);
    for (const n of json.notReached) lines.push(`- Not reached: ${n}.`);
  }
  lines.push("");
  lines.push("## Putting things back");
  lines.push(
    "Settings: " +
      describeStep(steps.putBack?.settings, "put back exactly as they were saved.", "NOT put back") +
      " Awake lock: " +
      describeStep(steps.putBack?.lock, "let go.", "NOT let go"),
  );
  if ((steps.problems ?? []).length > 0) {
    lines.push("");
    lines.push("## What went wrong");
    for (const p of steps.problems) lines.push(`- ${p}.`);
  }
  lines.push("");
  lines.push("## The quick check on this PC");
  lines.push(`Command: \`${quickCheck.command}\``);
  lines.push(
    quickCheck.ok
      ? "Passed."
      : `Did not pass${quickCheck.exitCode !== undefined ? ` (exit code ${quickCheck.exitCode})` : ""}${quickCheck.error ? ` -- ${quickCheck.error}` : ""}.`,
  );
  lines.push("");
  lines.push(
    "A replay against a build different from the one a walk was saved on will always show " +
      "differences -- that is the tool working as designed, not a failure by itself. Read what " +
      "each difference actually says before treating it as something broken.",
  );

  return { json, markdown: lines.join("\n") + "\n" };
}

/** Writes the JSON report and its markdown twin under reportDir; returns both paths. */
export function writeReport(reportDir, report, timestampLabel) {
  fs.mkdirSync(reportDir, { recursive: true });
  const base = `overnight-${timestampLabel}`;
  const jsonPath = path.join(reportDir, `${base}.json`);
  const mdPath = path.join(reportDir, `${base}.md`);
  fs.writeFileSync(jsonPath, JSON.stringify(report.json, null, 2) + "\n", "utf8");
  fs.writeFileSync(mdPath, report.markdown, "utf8");
  return { jsonPath, mdPath };
}

// ---------------------------------------------------------------------------
// The look check (over SSH, pressing nothing)
// ---------------------------------------------------------------------------

/** The fixed text run on the Deck: a read-only check of how the open panel looks. Nothing else is ever sent. */
export const LOOK_CHECK_REMOTE_COMMAND = "python3 - --json";
const LOOK_CHECK_SCRIPT = path.join("scripts", "probe_deck_ui_look.py");
const LOOK_CHECK_TIMEOUT_MS = 90_000;
const DECK_USER_PATTERN = /^[A-Za-z_][A-Za-z0-9_-]{0,31}$/;
const DECK_HOST_PATTERN = /^(?:[A-Za-z0-9](?:[A-Za-z0-9.-]{0,251}[A-Za-z0-9])?|[0-9A-Fa-f]*:[0-9A-Fa-f:.]*)$/;

/**
 * The Deck's user and address, taken the way scripts/deck/deck-remote-common.sh takes them: DECK_USER and
 * DECK_IP from the repo's .env (this checkout's, then the main checkout's when this is a working copy), else
 * from the environment. Returns { user, host } or { problem } -- a plain sentence. A value that is not a plain
 * user name or host name (a leading dash, a space, a quote, a semicolon) is refused, so nothing but an address
 * ever reaches the ssh command.
 */
export function readDeckAddress({ repoRoot, env = process.env }) {
  const roots = [...new Set([path.resolve(repoRoot), mainCheckoutRoot(repoRoot)])];
  const pick = (name) => {
    for (const root of roots) {
      const fromFile = readEnvFileSetting(path.join(root, ".env"), name);
      if (fromFile) return fromFile;
    }
    return String(env[name] ?? "").trim() || null;
  };
  const user = pick("DECK_USER");
  const host = pick("DECK_IP");
  if (!user || !host) return { problem: "DECK_USER and DECK_IP are not set in .env, so the Deck's address is not known" };
  if (!DECK_USER_PATTERN.test(user)) return { problem: "DECK_USER in .env is not a plain user name" };
  if (!DECK_HOST_PATTERN.test(host)) return { problem: "DECK_IP in .env is not a plain address" };
  return { user, host };
}

/**
 * Runs the look check on the Deck: `ssh <user>@<address> 'python3 - --json'` with scripts/probe_deck_ui_look.py
 * handed over on standard input, exactly the way that script's own header says. No shell is started on this PC and
 * no text is joined into a command: the arguments are a list, the remote command is a fixed string, and the only
 * values that vary are the user and address that readDeckAddress() has checked. Nothing is pressed or changed on the
 * Deck. Returns { ran: true, findings, tabSeen } when the check ran, or { ran: false, error } when it could not.
 * `spawn` and `readFile` are seams for the tests.
 */
export function runLookCheck({ repoRoot, env = process.env, spawn = spawnSync, readFile = fs.readFileSync }) {
  const address = readDeckAddress({ repoRoot, env });
  if (address.problem) return { ran: false, error: address.problem };
  let script;
  try {
    script = readFile(path.join(repoRoot, LOOK_CHECK_SCRIPT), "utf8");
  } catch (err) {
    return { ran: false, error: `the look check script could not be read (${err.code ?? err.message})` };
  }
  const result = spawn("ssh", [`${address.user}@${address.host}`, LOOK_CHECK_REMOTE_COMMAND], {
    input: script,
    encoding: "utf8",
    timeout: LOOK_CHECK_TIMEOUT_MS,
    windowsHide: true,
  });
  if (result.error) return { ran: false, error: `the Deck could not be reached over SSH (${result.error.message})` };
  // Exit 0: nothing found. Exit 1: it found something, or could not read the page. Anything else is SSH or Python failing.
  if (result.status !== 0 && result.status !== 1) {
    const why = String(result.stderr ?? "").trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? `exit code ${result.status}`;
    return { ran: false, error: `the look check did not run on the Deck (${why.slice(0, 200)})` };
  }
  let parsed;
  try {
    parsed = JSON.parse(String(result.stdout ?? "").trim().split(/\r?\n/).filter(Boolean).slice(-1)[0] ?? "");
  } catch {
    return { ran: false, error: "the look check's answer could not be read" };
  }
  if (!parsed || typeof parsed !== "object") return { ran: false, error: "the look check's answer could not be read" };
  if (typeof parsed.error === "string") return { ran: false, error: `the look check could not read the panel (${parsed.error})` };
  return { ran: true, findings: Array.isArray(parsed.findings) ? parsed.findings : [], tabSeen: parsed.tab };
}

/** The short commit of the repo the night was started from, with a note when it has changes not yet committed; null when it cannot be read. */
export function getBuildCommit(repoRoot, spawn = spawnSync) {
  try {
    const head = spawn("git", ["-C", repoRoot, "rev-parse", "--short", "HEAD"], { encoding: "utf8", timeout: 10_000, windowsHide: true });
    const short = String(head.stdout ?? "").trim();
    if (head.status !== 0 || !/^[0-9a-f]{4,40}$/.test(short)) return null;
    const dirty = spawn("git", ["-C", repoRoot, "status", "--porcelain", "--untracked-files=no"], { encoding: "utf8", timeout: 10_000, windowsHide: true });
    return dirty.status === 0 && String(dirty.stdout ?? "").trim() !== "" ? `${short} (with changes not yet committed)` : short;
  } catch {
    return null;
  }
}

// ---------------------------------------------------------------------------
// The body: every tab on the night list, walked, pictured and judged
// ---------------------------------------------------------------------------

/** The most RB presses spent reaching one tab: the bar holds seven tabs at most. */
export const MAX_TAB_PRESSES = 7;
const TAB_SETTLE_MS = 1500;

/**
 * Read in the plugin's own page: the name the tab bar shows for the tab on screen, and that tab's id. The
 * bar's own class names (src/features/plugin-shell/TabIndicatorBar.tsx) are the only thing looked at.
 */
export const READ_TAB_BAR_EXPRESSION =
  "(() => { const bar = document.querySelector('.bonsai-scope .bonsai-tab-bar') || document.querySelector('.bonsai-tab-bar');" +
  " const name = bar && bar.querySelector('.bonsai-tab-bar__name');" +
  " return { name: name ? name.textContent.trim() : null, tab: bar ? bar.getAttribute('data-bonsai-tab-bar-tab') : null }; })()";

const WHY_NOT_STARTED = { time: "the time limit had passed", stopped: "the night had already stopped" };

/** One fenced call whose failure is an answer, not an exception. A call outside the fence is a bug and is rethrown. */
async function askDeck(ctx, name, args, options) {
  try {
    const raw = await ctx.call(name, args, options);
    return { ...readToolReply(raw), raw };
  } catch (err) {
    if (err instanceof FenceError) throw err;
    return { isError: true, data: null, text: err.message, failed: true, raw: { content: [{ type: "text", text: err.message }], isError: true } };
  }
}

/** A call's deadline: the tool's own longest, cut down to what is left of the night (never under 30 seconds). */
const deadlineFor = (ctx, name) =>
  Math.min(NIGHT_TOOL_DEADLINES_MS[name], Math.max(ctx.remainingMs(), SHORTEST_WALK_DEADLINE_MS));

/** The tab bar's name right now: { name } or { error }. */
async function readTabBarName(ctx) {
  const reply = await askDeck(ctx, "deck_readPage", { expression: READ_TAB_BAR_EXPRESSION });
  if (reply.failed) return { error: describeFailure(reply) };
  const name = reply.data?.value?.name;
  if (typeof name !== "string" || name.trim() === "") return { error: "the tab bar's name could not be read from the page" };
  return { name: name.trim() };
}

/**
 * Gets the tab named `tabEntry.barName` on screen: read the bar's name, press RB once, read again, until the name
 * matches or seven presses have gone. No tab order is written down anywhere; the bar says where we are. Returns
 * { reached: true, presses }, { reached: false, reason, presses }, or { stopped: <the refusal>, presses } when the
 * night was told to stop part way.
 */
async function reachTab(ctx, tabEntry) {
  let presses = 0;
  for (;;) {
    const read = await readTabBarName(ctx);
    if (read.error) return { reached: false, reason: `the tab bar could not be read (${read.error})`, presses };
    if (read.name === tabEntry.barName) return { reached: true, presses };
    if (presses >= MAX_TAB_PRESSES) {
      return { reached: false, reason: `the tab bar still read "${read.name}" after ${MAX_TAB_PRESSES} presses of RB`, presses };
    }
    const go = await ctx.mayStartStep(`pressing RB towards the ${tabEntry.barName} tab`, { recheck: false });
    if (!go.ok) return { stopped: go, presses };
    const pressed = await askDeck(ctx, "deck_pressButton", { buttons: ["RB"] });
    presses += 1;
    if (pressed.failed) return { reached: false, reason: `RB could not be pressed (${describeFailure(pressed)})`, presses };
    await ctx.sleep(TAB_SETTLE_MS);
  }
}

/** The tab's picture, saved under overnight-<stamp>/ and named for the tab. Returns { ok, file } or { ok: false, error }. */
async function takePicture(ctx, tabEntry) {
  const folderName = `overnight-${ctx.stamp}`;
  const reply = await askDeck(ctx, "deck_captureScreenshot", { outDir: path.join(ctx.evidenceDir, folderName) });
  if (reply.failed) return { ok: false, error: describeFailure(reply) };
  const saved = reply.data?.path;
  if (typeof saved !== "string" || saved === "") return { ok: false, error: "the screenshot tool did not say where the picture was saved" };
  try {
    const named = path.join(path.dirname(saved), `${tabEntry.tab}${path.extname(saved) || ".png"}`);
    fs.renameSync(saved, named);
    return { ok: true, file: path.join(folderName, path.basename(named)) };
  } catch {
    return { ok: true, file: path.join(folderName, path.basename(saved)) };
  }
}

/**
 * Sweeps the tab with the list's own options and judges it. The full answer goes to
 * overnight-<stamp>-<tab>-sweep.json beside the report; only the totals and findings stay in memory.
 */
async function sweepTab(ctx, tabEntry) {
  const { direction, returnTrip, budget, stallLimit } = tabEntry.sweep;
  const reply = await askDeck(ctx, "deck_sweep", { direction, returnTrip, budget, stallLimit, writeEvidence: false }, { deadlineMs: deadlineFor(ctx, "deck_sweep") });
  // A sweep that ran out of presses answers ok:false with a reason, which judgeSweep reads as "could not judge".
  const answer = reply.isError || reply.data === null ? { ok: false, reason: describeFailure(reply) } : reply.data;
  const judgement = judgeSweep(tabEntry, answer);
  let file;
  try {
    fs.mkdirSync(ctx.evidenceDir, { recursive: true });
    file = `overnight-${ctx.stamp}-${tabEntry.tab}-sweep.json`;
    fs.writeFileSync(path.join(ctx.evidenceDir, file), JSON.stringify(answer, null, 2) + "\n", "utf8");
  } catch {
    file = undefined;
  }
  return { judgement, stopsVisited: Number(answer?.totals?.stopsVisited) || 0, file, summary: typeof answer?.summary === "string" ? answer.summary : undefined };
}

/** "the night list calls it directions-only, but its saved file presses A (step 2), ..." from inspectSavedWalk's sentence. */
function refusedReason(refusal) {
  const rest = String(refusal).replace(/^skipped by rule: /, "").replace(/^the saved walk file /, "its saved file ");
  return `the night list calls it directions-only, but ${rest}`;
}

/** Replays one saved walk and files the outcome under matched, changed or could-not-run in `walks`. */
async function replayOne(ctx, name, walks) {
  const reply = await askDeck(ctx, "deck_replayChecks", { checksDir: ctx.checksDir, names: [name] }, { deadlineMs: deadlineFor(ctx, "deck_replayChecks") });
  const outcome = classifyReplayOutcome(name, reply.raw);
  if (outcome.status === "matched") walks.matched.push({ name, detail: outcome.detail });
  else if (outcome.status === "differences") {
    walks.changed.push({
      name,
      detail: outcome.detail,
      buildHashMatch: outcome.buildHashMatch,
      messages: outcome.messages,
      note:
        outcome.buildHashMatch === false
          ? "saved on an older build than the one on the Deck, so this may be a planned change"
          : "saved on the build that is on the Deck, so nothing planned explains it",
    });
  } else walks.couldNotRun.push({ name, reason: outcome.reason });
}

/**
 * The body: for each tab on the night list, in the list's order, reach it by name, take its picture, run the look
 * check when the list says so, sweep it and judge the sweep, then replay each saved walk selectWalks() allows (a
 * walk whose own saved file presses more than directions is refused and named, nothing called for it). Every step
 * that presses or reads the Deck is asked for first with `ctx.mayStartStep`, which re-reads the Deck and says no
 * after a failed check, the time limit or a stop by hand; a refused step is listed as not reached, and so is every
 * step after it. A tab that cannot be reached, a sweep that fails and a walk that cannot run are recorded and the
 * night goes on; a call outside the fence is a bug and is rethrown. Results are written into `ctx.body` as they come,
 * so a throw part way keeps what was done. `ctx`: { call, mayStartStep, remainingMs, sleep, nightSet, checksDir,
 * evidenceDir, stamp, lookCheck, body: { tabs, notReached } }. Returns `ctx.body`.
 */
export async function walkTabs(ctx) {
  const body = ctx.body ?? { tabs: [], notReached: [] };
  for (const tabEntry of ctx.nightSet.tabs) {
    const result = {
      tab: tabEntry.tab,
      barName: tabEntry.barName,
      reached: false,
      picture: null,
      lookCheck: null,
      sweep: null,
      walks: { matched: [], changed: [], couldNotRun: [], refused: [], skipped: [], notReached: [] },
    };
    body.tabs.push(result);
    const bar = tabEntry.barName;
    const skipNote = (what, go) => {
      body.notReached.push({ tab: tabEntry.tab, cause: go.cause, text: `${what} (${WHY_NOT_STARTED[go.cause]})` });
    };

    const arrive = await ctx.mayStartStep(`reaching the ${bar} tab`);
    if (!arrive.ok) {
      result.notStarted = arrive.cause;
      skipNote(`the ${bar} tab`, arrive);
      continue;
    }
    const reach = await reachTab(ctx, tabEntry);
    if (reach.stopped) {
      result.notStarted = reach.stopped.cause;
      skipNote(`the ${bar} tab`, reach.stopped);
      continue;
    }
    result.presses = reach.presses;
    result.reached = reach.reached;
    if (!reach.reached) {
      result.reason = reach.reason;
      continue;
    }

    if (tabEntry.picture) {
      const go = await ctx.mayStartStep(`taking a picture of the ${bar} tab`, { recheck: false });
      if (go.ok) result.picture = await takePicture(ctx, tabEntry);
      else skipNote(`the picture of the ${bar} tab`, go);
    }

    if (tabEntry.lookCheck) {
      const go = await ctx.mayStartStep(`the look check on the ${bar} tab`, { recheck: false });
      if (go.ok) {
        try {
          result.lookCheck = await ctx.lookCheck(tabEntry);
        } catch (err) {
          result.lookCheck = { ran: false, error: err.message };
        }
      } else skipNote(`the look check on the ${bar} tab`, go);
    }

    const sweepGo = await ctx.mayStartStep(`the sweep of the ${bar} tab`);
    if (sweepGo.ok) result.sweep = await sweepTab(ctx, tabEntry);
    else skipNote(`the sweep of the ${bar} tab`, sweepGo);

    const picked = selectWalks(tabEntry, { allowAB: false, allowNeeds: [] });
    result.walks.skipped.push(...picked.skipped);
    for (const name of picked.run) {
      const file = inspectSavedWalk(ctx.checksDir, name, { allowAB: false });
      if (file.refusal) {
        result.walks.refused.push({ name, reason: refusedReason(file.refusal) });
        continue;
      }
      if (file.found === 0) {
        result.walks.couldNotRun.push({ name, reason: "no saved walk with that name is in the walks folder" });
        continue;
      }
      const go = await ctx.mayStartStep(`the saved walk "${name}"`);
      if (!go.ok) {
        result.walks.notReached.push({ name, reason: `not started, ${WHY_NOT_STARTED[go.cause]}` });
        skipNote(`the saved walk "${name}" on the ${bar} tab`, go);
        continue;
      }
      await replayOne(ctx, name, result.walks);
    }
  }
  return body;
}

// ---------------------------------------------------------------------------
// The whole night
// ---------------------------------------------------------------------------

const defaultSleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** One bracket step's record from a tool answer: { ok, result } or { ok: false, error }. */
function stepFromReply(reply) {
  return reply.failed ? { ok: false, error: describeFailure(reply) } : { ok: true, result: reply.data ?? reply.text };
}

/**
 * Runs the whole night end to end and returns { json, markdown, exitCode, verdict, line, stamp } (the report
 * is not yet written to disk -- see writeNightReport in deckNightReport.mjs; `stamp` names its files). It never
 * throws for a Deck-side failure: every step that can fail is caught and recorded, and the end steps always run
 * once the night has started.
 *
 * Before every new step after the first ask (the install, opening bonsAI, each walk) the Deck is read again
 * with the same two calls and the same pass rules as "may I start?"; one that no longer passes, the time
 * limit, or a stop by hand (see createStopper) starts no new step, still runs the end, and ends the night
 * with exit code 3.
 *
 * options: { nightSet (the checked list), mcpConfig, toolsRepo (when given, the tools server's start
 *   command is checked against it first; the command line always gives it), repoRoot, checksDir, noInstall,
 *   evidenceDir (where the pictures and the full sweep answers go; the report folder), pythonCommand,
 *   verifyArgs, createClient, now, sleep, runBody, lookCheck, buildCommit, callTimeoutMs, stopper }. `now`,
 *   `sleep`, `runBody`, `lookCheck` and `buildCommit` are there for the tests: `runBody(ctx)` fills in and
 *   returns ctx.body ({ tabs, notReached }, see walkTabs), `lookCheck(tabEntry)` returns what runLookCheck does.
 */
export async function runOvernightSlice(options) {
  const {
    nightSet,
    mcpConfig,
    toolsRepo,
    repoRoot,
    checksDir = walksDir({ repoRoot }),
    evidenceDir = fs.mkdtempSync(path.join(os.tmpdir(), "bonsai-night-evidence-")),
    noInstall = false,
    pythonCommand = "python",
    verifyArgs = ["scripts/verify.py", "--quick"],
    createClient = (cfg) => new McpStdioClient(cfg),
    now = () => new Date(),
    sleep = defaultSleep,
    runBody = walkTabs,
    lookCheck = () => runLookCheck({ repoRoot }),
    buildCommit = getBuildCommit(repoRoot),
    callTimeoutMs,
    stopper = createStopper(),
  } = options;

  const startedAt = now();
  const limitAt = startedAt.getTime() + nightSet.maxMinutes * 60_000;
  const timeUp = () => now().getTime() >= limitAt;
  const remainingMs = () => Math.max(0, limitAt - now().getTime());
  const stamp = formatTimestampLabel(startedAt);
  const steps = {
    started: false,
    refusal: null,
    holdAwake: null,
    snapshot: null,
    install: null,
    open: null,
    body: { tabs: [], notReached: [] },
    notReached: [],
    problems: [],
    putBack: { settings: null, lock: null },
  };
  const finish = (night, quickCheck) => {
    const report = buildNightReport({
      startedAt,
      finishedAt: now(),
      maxMinutes: nightSet.maxMinutes,
      night,
      steps,
      tabs: steps.body.tabs,
      notReached: steps.body.notReached.map((n) => n.text),
      build: { commit: buildCommit, installed: steps.install?.ok === true && steps.install.skipped !== true },
      quickCheck,
      mcpConfig,
    });
    return { ...report, exitCode: night.exitCode, verdict: night.verdict, line: night.line, stamp };
  };

  const refuse = async (client) => {
    await client?.close().catch(() => {});
    const quickCheck = { ok: false, skipped: true, command: `${pythonCommand} ${verifyArgs.join(" ")}` };
    return finish(judgeNight({ started: false, refusal: steps.refusal, tabs: [] }), quickCheck);
  };

  // --- The tools server's start command is checked before it is started. ---
  if (toolsRepo !== undefined) {
    steps.refusal = checkToolsServerConfig(mcpConfig, { toolsRepo });
    if (steps.refusal) return refuse(null);
  }

  const client = createClient({
    command: mcpConfig.command,
    args: mcpConfig.args,
    env: mcpConfig.env,
    cwd: repoRoot,
    name: "decky-plugin-studio",
  });
  const call = makeFencedCall(client);

  // --- May I start? Nothing is held, saved, installed or pressed before this says yes. ---
  let names = new Set();
  try {
    client.start();
    await client.initialize({ timeoutMs: callTimeoutMs });
    names = new Set((await client.listTools(callTimeoutMs)).map((t) => t?.name));
  } catch (err) {
    steps.refusal = REFUSALS.toolsWontStart(err.message);
  }
  if (!steps.refusal) {
    const needed = NIGHT_TOOLS.filter((n) => !(noInstall && n === "deck_deploy"));
    const missing = needed.find((n) => !names.has(n));
    if (missing) steps.refusal = REFUSALS.toolMissing(missing);
  }
  if (!steps.refusal) steps.refusal = mayIStart(await readReadiness(call));
  if (steps.refusal) return refuse(client);
  steps.started = true;

  const problems = steps.problems;

  // Whether a new step may start now. Says no (and why) once something has gone wrong, the night was
  // stopped by hand, the time limit has passed, or, with `recheck`, the Deck no longer passes the checks
  // it passed at the start. Never throws for a Deck-side failure.
  let handNoted = false;
  const handWords = () => (stopper.signal === "SIGINT" ? " (Ctrl-C)" : stopper.signal ? " (asked to stop)" : "");
  const mayStartStep = async (when, { recheck = true, list = true } = {}) => {
    if (stopper.requested) {
      if (!handNoted) {
        handNoted = true;
        problems.push(`stopped by hand${handWords()} before ${when}`);
      }
      return { ok: false, cause: "stopped" };
    }
    if (problems.length > 0) return { ok: false, cause: "stopped" };
    if (timeUp()) {
      if (list) steps.notReached.push(`${when} (the time limit had passed)`);
      return { ok: false, cause: "time" };
    }
    if (recheck) {
      const problem = readinessProblem(await readReadiness(call), { midRun: true });
      if (problem) {
        problems.push(`the night stopped before ${when}: ${MIDRUN_REASONS[problem]}`);
        return { ok: false, cause: "stopped" };
      }
    }
    return { ok: true };
  };
  // The body lists its own walks that are not reached, so this one does not list them as well.
  const mayStartWalk = (when, opts = {}) => mayStartStep(when, { list: false, ...opts });

  // --- The bracket, then the body. A step that fails sets a problem and stops the steps after it. ---
  let holdAttempted = false;
  let snapshotTaken = false;
  try {
    if ((await mayStartStep("keeping the Deck awake", { recheck: false })).ok) {
      holdAttempted = true;
      steps.holdAwake = stepFromReply(
        readToolReply(
          await call("deck_holdAwake", { ttlMinutes: nightSet.maxMinutes + LOCK_EXTRA_MINUTES, note: HOLD_NOTE }),
        ),
      );
      if (!steps.holdAwake.ok) problems.push(`could not keep the Deck awake (${steps.holdAwake.error})`);
    }

    if ((await mayStartStep("saving the plugin's settings", { recheck: false })).ok) {
      steps.snapshot = stepFromReply(
        readToolReply(
          await call("deck_snapshotSettings", {
            ttlMinutes: nightSet.maxMinutes + SNAPSHOT_EXTRA_MINUTES,
            note: SNAPSHOT_NOTE,
          }),
        ),
      );
      snapshotTaken = steps.snapshot.ok;
      if (!snapshotTaken) problems.push(`could not save the plugin's settings first (${steps.snapshot.error})`);
    }

    if (noInstall) {
      if (problems.length === 0) {
        steps.install = { ok: true, skipped: true, reason: "the run was started with --no-install, so it tests what is on the Deck" };
      }
    } else if ((await mayStartStep("installing the newest build")).ok) {
      steps.install = stepFromReply(readToolReply(await call("deck_deploy", {})));
      if (!steps.install.ok) problems.push(`the build could not be installed (${steps.install.error})`);
    }

    if ((await mayStartStep("opening bonsAI")).ok) {
      let opened = stepFromReply(readToolReply(await call("deck_openPlugin", {})));
      if (!opened.ok) {
        await sleep(OPEN_RETRY_DELAY_MS);
        opened = stepFromReply(readToolReply(await call("deck_openPlugin", {})));
        opened.retried = true;
      }
      steps.open = opened;
      if (!opened.ok) {
        problems.push(`could not open bonsAI${noInstall ? "" : " after the install"} (${opened.error})`);
      }
    }

    if (problems.length === 0 && steps.open?.ok) {
      // The body writes into steps.body as it goes, so a throw part way keeps what was done.
      await runBody({ call, mayStartStep: mayStartWalk, remainingMs, sleep, nightSet, checksDir, evidenceDir, stamp, lookCheck, body: steps.body, now });
    }
  } catch (err) {
    problems.push(`the night was stopped by an error (${err.message})`);
  }
  // A stop that arrived during the last step has no later step to be noted before.
  if (stopper.requested && !handNoted) {
    handNoted = true;
    problems.push(`stopped by hand${handWords()} after the last step had started`);
  }

  // --- The end: every step is tried, whatever happened above. ---
  const endStep = async (tool) => {
    try {
      return stepFromReply(readToolReply(await call(tool, {})));
    } catch (err) {
      return { ok: false, error: err.message };
    }
  };
  // Only a settings copy this run took is put back: after a refused snapshot the tool still holds an
  // earlier round's copy, and restoring that would overwrite today's settings with older ones.
  if (snapshotTaken) {
    steps.putBack.settings = await endStep("deck_restoreSettings");
    if (!steps.putBack.settings.ok) problems.push(`the plugin's settings could not be put back (${steps.putBack.settings.error})`);
  } else {
    steps.putBack.settings = { ok: true, skipped: true, reason: "nothing was saved, so nothing needed putting back" };
  }
  if (holdAttempted) {
    steps.putBack.lock = await endStep("deck_restorePowerSettings");
    if (!steps.putBack.lock.ok) problems.push(`the awake lock could not be let go (${steps.putBack.lock.error})`);
  } else {
    steps.putBack.lock = { ok: true, skipped: true, reason: "no lock was taken" };
  }
  await client.close().catch(() => {});

  const limitCount = steps.notReached.length + steps.body.notReached.filter((n) => n.cause === "time").length;
  if (limitCount > 0) {
    problems.push(`the ${nightSet.maxMinutes}-minute time limit passed with ${limitCount} ${limitCount === 1 ? "step" : "steps"} not reached`);
  }

  // The PC's own quick check, after the lock is gone.
  const quickCheck = runPythonQuickCheck({ repoRoot, pythonCommand, args: verifyArgs });

  const night = judgeNight({
    started: true,
    broke: problems.length > 0 ? problems.join("; ") : undefined,
    tabs: nightPartsFromTabs(steps.body.tabs),
  });
  return finish(night, quickCheck);
}
