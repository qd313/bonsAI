// Tests for the night command: the first slice (plan 70, row 13 / helper N), its safe start, fence,
// time limit and clean end (plan 108e, lane N1), and the tab-by-tab body, look check and report (lane N3).
// Run with:  node --test scripts/deck_overnight_run.test.mjs
//
// Not wired into `npm test` (vitest only collects src/**/*.test.{ts,tsx}) or
// `npm run test:py` (Python only) -- there is no existing runner for a
// script under scripts/, so this uses Node's own built-in test runner
// instead of adding a new dependency or touching either config file (neither
// is in this helper's file list). See the report for the exact command.
//
// Nothing here touches the Deck. The night is run against scripts/testFixtures/fakeMcpServer.mjs, which
// writes every tool call it receives to a log file, and (where a test needs an answer that changes from one call
// to the next, which the fake server's fixed rules cannot give) against a small stub client handed to the run.
// The look check is never run for real: every night here either turns it off or is handed a stand-in.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { execFileSync } from "node:child_process";
import { EventEmitter } from "node:events";

import {
  readMcpServerConfig,
  listCheckFiles,
  classifyReplayOutcome,
  runPythonQuickCheck,
  formatTimestampLabel,
  runOvernightSlice,
  runLookCheck,
  readDeckAddress,
  getBuildCommit,
  walkTabs,
  checkTabIds,
  TAB_ID_PATTERN,
  isInsideFolder,
  MAX_TAB_PRESSES,
  READ_TAB_BAR_EXPRESSION,
  LOOK_CHECK_REMOTE_COMMAND,
  NIGHT_TOOLS,
  NIGHT_TOOL_DEADLINES_MS,
  FenceError,
  makeFencedCall,
  REFUSALS,
  READY_DECLARATION,
  mayIStart,
  inspectSavedWalk,
  createStopper,
  watchForStop,
  checkToolsServerConfig,
  expectedToolsRepo,
  ALLOWED_SERVER_ENV_KEYS,
} from "./lib/deckOvernightRun.mjs";
import { checkNightlySet } from "./lib/deckNightlySet.mjs";
import { writeNotFinishedNote } from "./lib/deckNightReport.mjs";
import { main as runCli } from "./deck_overnight_run.mjs";

// Nothing here may ever start ssh. The tests that run a whole night either turn the look check off or hand it a
// stand-in; and with no Deck address in the environment the real look check refuses before it spawns anything.
delete process.env.DECK_IP;
delete process.env.DECK_USER;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FAKE_SERVER = path.join(__dirname, "testFixtures", "fakeMcpServer.mjs");

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

// ---------------------------------------------------------------------------
// readMcpServerConfig
// ---------------------------------------------------------------------------

test("readMcpServerConfig reads the named server's command, args and env at run time", () => {
  const dir = makeTempDir("bonsai-mcpjson-");
  const mcpJsonPath = path.join(dir, ".mcp.json");
  fs.writeFileSync(
    mcpJsonPath,
    JSON.stringify({
      mcpServers: {
        "decky-plugin-studio": {
          command: "node",
          args: ["some/dist/index.js"],
          env: { DECKY_STUDIO_WORKSPACE: "c:/somewhere" },
        },
      },
    })
  );
  const config = readMcpServerConfig(mcpJsonPath, "decky-plugin-studio");
  assert.equal(config.command, "node");
  assert.deepEqual(config.args, ["some/dist/index.js"]);
  assert.deepEqual(config.env, { DECKY_STUDIO_WORKSPACE: "c:/somewhere" });
});

test("readMcpServerConfig refuses a missing server name rather than guessing", () => {
  const dir = makeTempDir("bonsai-mcpjson-");
  const mcpJsonPath = path.join(dir, ".mcp.json");
  fs.writeFileSync(mcpJsonPath, JSON.stringify({ mcpServers: { bonsai: { command: "node", args: [] } } }));
  assert.throws(() => readMcpServerConfig(mcpJsonPath, "decky-plugin-studio"), /no "decky-plugin-studio" entry/);
});

// ---------------------------------------------------------------------------
// listCheckFiles
// ---------------------------------------------------------------------------

test("listCheckFiles finds every *.json walk, sorted by name, and ignores other files", () => {
  const dir = makeTempDir("bonsai-checks-");
  fs.writeFileSync(path.join(dir, "walkB.json"), "{}");
  fs.writeFileSync(path.join(dir, "walkA.json"), "{}");
  fs.writeFileSync(path.join(dir, "notes.txt"), "not a walk");
  const files = listCheckFiles(dir);
  assert.deepEqual(
    files.map((f) => f.name),
    ["walkA", "walkB"]
  );
});

test("listCheckFiles returns an empty list rather than throwing when checks/ does not exist", () => {
  assert.deepEqual(listCheckFiles(path.join(os.tmpdir(), "bonsai-does-not-exist-xyz")), []);
});

// ---------------------------------------------------------------------------
// classifyReplayOutcome
// ---------------------------------------------------------------------------

test("classifyReplayOutcome reports a matched walk", () => {
  const callResult = {
    content: [
      {
        type: "text",
        text: JSON.stringify({ checked: [{ name: "walkA", ok: true, buildHashMatch: true, summary: "no diff" }], errors: [], ok: true }),
      },
    ],
  };
  assert.deepEqual(classifyReplayOutcome("walkA", callResult), { name: "walkA", status: "matched", detail: "no diff" });
});

test("classifyReplayOutcome reports differences, including across two builds", () => {
  const callResult = {
    content: [
      {
        type: "text",
        text: JSON.stringify({
          checked: [{ name: "walkB", ok: false, buildHashMatch: false, summary: "1 difference(s)", messages: ["step 2 differs"] }],
          errors: [],
          ok: false,
        }),
      },
    ],
  };
  const outcome = classifyReplayOutcome("walkB", callResult);
  assert.equal(outcome.status, "differences");
  assert.equal(outcome.buildHashMatch, false);
  assert.deepEqual(outcome.messages, ["step 2 differs"]);
});

test("classifyReplayOutcome reports a tool failure (isError) as could_not_run", () => {
  const callResult = { content: [{ type: "text", text: "the bridge is not reachable" }], isError: true };
  const outcome = classifyReplayOutcome("walkC", callResult);
  assert.equal(outcome.status, "could_not_run");
  assert.match(outcome.reason, /bridge is not reachable/);
});

test("classifyReplayOutcome reports a malformed check file (the tool's own errors list) as could_not_run", () => {
  const callResult = {
    content: [{ type: "text", text: JSON.stringify({ checked: [], errors: [{ file: "walkD.json", message: "not valid JSON" }], ok: false }) }],
  };
  const outcome = classifyReplayOutcome("walkD", callResult);
  assert.equal(outcome.status, "could_not_run");
  assert.match(outcome.reason, /not valid JSON/);
});

test("classifyReplayOutcome copes with an unreadable answer without throwing", () => {
  assert.equal(classifyReplayOutcome("walkE", { content: [{ type: "text", text: "not json" }] }).status, "could_not_run");
  assert.equal(classifyReplayOutcome("walkE", {}).status, "could_not_run");
});

// ---------------------------------------------------------------------------
// runPythonQuickCheck / formatTimestampLabel (the report itself is tested in scripts/deck_night_report.test.mjs)
// ---------------------------------------------------------------------------

test("runPythonQuickCheck reports ok on a zero exit code", () => {
  const result = runPythonQuickCheck({ repoRoot: __dirname, pythonCommand: process.execPath, args: ["-e", "console.log('quick check stand-in'); process.exit(0)"] });
  assert.equal(result.ok, true);
  assert.equal(result.exitCode, 0);
  assert.match(result.output, /quick check stand-in/);
});

test("runPythonQuickCheck reports not-ok on a non-zero exit code, without throwing", () => {
  const result = runPythonQuickCheck({ repoRoot: __dirname, pythonCommand: process.execPath, args: ["-e", "process.exit(3)"] });
  assert.equal(result.ok, false);
  assert.equal(result.exitCode, 3);
});

test("formatTimestampLabel is sortable and fixed-width", () => {
  const label = formatTimestampLabel(new Date(2026, 8, 26, 1, 2, 3)); // month is 0-based: 8 = September
  assert.equal(label, "2026-09-26-010203");
});

// ---------------------------------------------------------------------------
// "May I start?": what a refusal says, word for word
// ---------------------------------------------------------------------------

test("the six refusals say exactly what the maintainer asked for", () => {
  assert.equal(REFUSALS.deckSilent, "The Deck did not answer. It may be asleep. Nothing was pressed.");
  assert.equal(REFUSALS.stopSet, "The safety stop is set. Only the maintainer re-arms it. Nothing was pressed.");
  assert.equal(REFUSALS.anotherSession, "Another session is driving the Deck. Nothing was pressed.");
  assert.equal(REFUSALS.gameRunning, "A game is running. The night run never starts over a game. Nothing was pressed.");
  assert.equal(
    REFUSALS.gameUnknown,
    "Could not tell whether a game is running, so it was treated as running. Nothing was pressed."
  );
  assert.equal(REFUSALS.portShut, "The controller board's port would not open on this PC. Nothing was pressed.");
});

// ---------------------------------------------------------------------------
// The fence: the only tools the night may call
// ---------------------------------------------------------------------------

test("the fence lists exactly thirteen tools, with no game tool, no reload, no chord and nothing for the safety stop", () => {
  // Changed on purpose for plan 108e lane N3: the four tools the tab walk needs were added (read the page,
  // press RB, take a picture, sweep), and deck_pressButton moved from "never" to "RB only" (see the next test).
  assert.deepEqual(
    [...NIGHT_TOOLS].sort(),
    [
      "deck_captureScreenshot",
      "deck_checkReady",
      "deck_deploy",
      "deck_holdAwake",
      "deck_openPlugin",
      "deck_pressButton",
      "deck_readPage",
      "deck_replayChecks",
      "deck_restorePowerSettings",
      "deck_restoreSettings",
      "deck_snapshotSettings",
      "deck_status",
      "deck_sweep",
    ]
  );
  for (const forbidden of [
    "deck_launchGame",
    "deck_exitGame",
    "deck_reloadPlugin",
    "deck_stopAutomation",
    "deck_pressChord",
    "deck_runSequence",
    "deck_walkTo",
    "deck_typeText",
    "deck_sleepAndWake",
  ]) {
    assert.equal(NIGHT_TOOLS.includes(forbidden), false, `${forbidden} must stay off the fence`);
  }
  for (const [name, ms] of Object.entries(NIGHT_TOOL_DEADLINES_MS)) {
    assert.ok(Number.isInteger(ms) && ms > 0, `${name} has a deadline`);
  }
});

function stubClient(handler, { tools = NIGHT_TOOLS } = {}) {
  const client = {
    calls: [],
    closed: false,
    start() {},
    async initialize() {},
    async listTools() {
      return tools.map((name) => ({ name }));
    },
    async callTool(name, args, timeoutMs) {
      client.calls.push({ name, args, timeoutMs });
      return handler(name, args, client.calls.length);
    },
    async close() {
      client.closed = true;
    },
  };
  return client;
}
const reply = (obj) => ({ content: [{ type: "text", text: JSON.stringify(obj) }] });
const toolError = (message) => ({ content: [{ type: "text", text: message }], isError: true });

test("a call outside the fence throws before anything is sent", async () => {
  const client = stubClient(() => reply({ ok: true }));
  const call = makeFencedCall(client);
  for (const name of ["deck_reloadPlugin", "deck_launchGame", "deck_exitGame", "deck_stopAutomation", "deck_pressChord", "deck_runSequence", "not_a_tool"]) {
    await assert.rejects(() => call(name, {}), (err) => err instanceof FenceError && err.message.includes(name));
  }
  assert.equal(client.calls.length, 0, "nothing reached the tools server");
  await call("deck_status", {});
  assert.equal(client.calls.length, 1);
  assert.equal(typeof client.calls[0].args.deadlineMs, "number", "every call carries a deadline");
  assert.ok(client.calls[0].timeoutMs > client.calls[0].args.deadlineMs, "the client waits a little longer than the tool's own deadline");
});

test("the fence lets RB through and refuses every other press, before anything is sent", async () => {
  const client = stubClient(() => reply({ ok: true }));
  const call = makeFencedCall(client);
  await call("deck_pressButton", { buttons: ["RB"] });
  assert.equal(client.calls.length, 1, "RB reached the tools server");
  assert.deepEqual(client.calls[0].args.buttons, ["RB"]);
  assert.equal(typeof client.calls[0].args.deadlineMs, "number");
  const refused = [
    ["A", { buttons: ["A"] }],
    ["B", { buttons: ["B"] }],
    ["a direction", { buttons: ["DOWN"] }],
    ["LB", { buttons: ["LB"] }],
    ["the Steam button", { buttons: ["GUIDE"] }],
    ["RB with A at the same time", { buttons: ["RB", "A"] }],
    ["A with RB at the same time", { buttons: ["A", "RB"] }],
    ["two RB", { buttons: ["RB", "RB"] }],
    ["RB written in lower case", { buttons: ["rb"] }],
    ["RB as a bare word, not a list", { buttons: "RB" }],
    ["an empty list", { buttons: [] }],
    ["no buttons at all", {}],
  ];
  for (const [label, args] of refused) {
    await assert.rejects(
      () => call("deck_pressButton", args),
      (err) => err instanceof FenceError && /may press only RB/.test(err.message),
      label
    );
  }
  assert.equal(client.calls.length, 1, "nothing but the one RB press was ever sent");
});

test("the fence lets the one fixed tab-bar question through and refuses any other script, page or address, before anything is sent", async () => {
  const client = stubClient(() => reply({ ok: true, value: { name: "Settings" } }));
  const call = makeFencedCall(client);
  await call("deck_readPage", { expression: READ_TAB_BAR_EXPRESSION });
  assert.equal(client.calls.length, 1, "the fixed question reached the tools server");
  assert.equal(client.calls[0].args.expression, READ_TAB_BAR_EXPRESSION);
  assert.equal(typeof client.calls[0].args.deadlineMs, "number");
  const refused = [
    ["another script", { expression: "document.title" }],
    ["a script that clicks", { expression: "document.querySelector('button').click()" }],
    ["the fixed question with a script added", { expression: READ_TAB_BAR_EXPRESSION + "; document.body.remove()" }],
    ["the fixed question in lower case", { expression: READ_TAB_BAR_EXPRESSION.toLowerCase() }],
    ["no script at all", {}],
    ["an empty script", { expression: "" }],
    ["a script that is not text", { expression: { x: 1 } }],
    ["the fixed question on another page", { expression: READ_TAB_BAR_EXPRESSION, target: "Steam" }],
    ["the fixed question on another debugging address", { expression: READ_TAB_BAR_EXPRESSION, cdpUrl: "http://127.0.0.1:9222" }],
    ["an empty page name", { expression: READ_TAB_BAR_EXPRESSION, target: "" }],
  ];
  for (const [label, args] of refused) {
    await assert.rejects(
      () => call("deck_readPage", args),
      (err) => err instanceof FenceError && /only with its own fixed tab-bar question/.test(err.message),
      label
    );
  }
  assert.equal(client.calls.length, 1, "nothing but the one fixed question was ever sent");
});

// ---------------------------------------------------------------------------
// The whole night, against the fake stand-in server (never the real Deck)
// ---------------------------------------------------------------------------

const GOOD_STATUS = {
  deckReachable: true,
  automationArmed: true,
  automationStoppedSince: null,
  machineStopped: null,
  bridgePortOpen: true,
  lease: null,
};
const GOOD_READY = {
  ok: true,
  checks: {
    awake: { verdict: "pass" },
    runningAppId: { verdict: "pass" },
    noForeignCdpTunnel: { verdict: "pass" },
    machineKind: { verdict: "pass" },
  },
  failed: [],
  unknown: [],
  summary: "all checks passed",
};
const READY_WITH = (name, verdict) => ({ ...GOOD_READY, checks: { ...GOOD_READY.checks, [name]: { verdict } } });
// What the tab bar and a clean sweep answer. The real answers carry more fields; the night reads only these.
const TAB_BAR = (name) => ({ ok: true, value: { name, tab: name.toLowerCase() }, target: "Quick Access", durationMs: 12 });
const CLEAN_SWEEP = {
  ok: true,
  stopped: false,
  totals: { stopsRecorded: 14, stopsVisited: 12, unlabeledStops: 0, cycles: 0, stopsFocusedButNotVisible: 0, presses: 30, legs: 2 },
  notVisible: [],
  legs: [],
  stops: [{ label: "A stop", selector: "button", rect: {}, scrollTop: 0, visibility: { verdict: "visible" }, focusKey: "k" }],
  fidelity: "wire-sent",
  acquired: false,
  evidenceFile: null,
  durationMs: 41000,
  pressRetries: 0,
  summary: "swept 12 control(s) in 30 press(es) over 2 leg(s)",
};
const GOOD = {
  deck_status: GOOD_STATUS,
  deck_checkReady: GOOD_READY,
  deck_holdAwake: { ok: true, held: true },
  deck_snapshotSettings: { ok: true },
  deck_deploy: { ok: true },
  deck_openPlugin: { ok: true },
  deck_readPage: TAB_BAR("Settings"),
  deck_sweep: CLEAN_SWEEP,
  deck_restoreSettings: { ok: true },
  deck_restorePowerSettings: { ok: true },
};
/** The stub servers' answers for the body's tools: the Settings tab showing, a clean sweep, a picture, a press. */
function bodyAnswer(name) {
  if (name === "deck_readPage") return reply(TAB_BAR("Settings"));
  if (name === "deck_sweep") return reply(CLEAN_SWEEP);
  if (name === "deck_pressButton") return reply({ ok: true, fidelity: "wire-sent" });
  if (name === "deck_captureScreenshot") return reply({ path: path.join(os.tmpdir(), "bonsai-no-such-picture.png"), bytes: 1, mode: "auto", method: "gamescope" });
  return null;
}
const MATCHED = { checked: [{ name: "any", ok: true, buildHashMatch: true, summary: "1/1 check(s) passed" }], errors: [], ok: true };
const DIFFERS = { checked: [{ name: "any", ok: false, buildHashMatch: true, summary: "1 difference(s)", messages: ["step 2: expected X, got Y"] }], errors: [], ok: false };

// The picture and the look check are off by default, so a night's call list stays short; the tests of those two
// turn them on (and hand the look check a stand-in, so nothing here ever starts ssh).
function nightList(walkNames = [], { maxMinutes = 45, pressesOf = {}, lookCheck = false, picture = false, knownHidden = [] } = {}) {
  return checkNightlySet({
    formatVersion: 1,
    maxMinutes,
    tabs: [
      {
        tab: "settings",
        barName: "Settings",
        sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 },
        knownHidden,
        lookCheck,
        picture,
        walks: walkNames.map((name) => ({ name, presses: pressesOf[name] ?? "directions-only" })),
      },
    ],
  });
}

/** A night list of several tabs, in the order given: [[tab, barName], ...]. */
function tabsList(tabs, { maxMinutes = 45, lookCheck = false, picture = false, walksOf = {}, knownHidden = {}, knownLook = {} } = {}) {
  return checkNightlySet({
    formatVersion: 1,
    maxMinutes,
    tabs: tabs.map(([tab, barName]) => ({
      tab,
      barName,
      sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 },
      knownHidden: knownHidden[tab] ?? [],
      knownLook: knownLook[tab] ?? [],
      lookCheck,
      picture,
      walks: (walksOf[tab] ?? []).map((name) => ({ name, presses: "directions-only" })),
    })),
  });
}

function readLog(logPath) {
  if (!fs.existsSync(logPath)) return [];
  return fs
    .readFileSync(logPath, "utf8")
    .trim()
    .split("\n")
    .filter(Boolean)
    .map((line) => JSON.parse(line));
}

/** A saved walk file as the rig tools write one (shape read from the files in the workshop's checks folder). */
function savedSequence(name, presses) {
  return {
    formatVersion: 2,
    name,
    tool: "deck_runSequence",
    runOptions: { acquireFocus: true, steps: presses.map((press, i) => ({ press, label: `step ${i + 1}` })), stopOnFailure: true },
    expected: {},
  };
}
function savedSweep(name, runOptions) {
  return { formatVersion: 2, name, tool: "deck_sweep", runOptions, expected: {} };
}
/** Writes one saved walk file per name into checksDir; `fileFor[name]` replaces the content (null: no file). */
function writeWalks(checksDir, names, fileFor = {}) {
  fs.mkdirSync(checksDir, { recursive: true });
  for (const name of names) {
    const content = name in fileFor ? fileFor[name] : savedSequence(name, ["DOWN", "DOWN", "UP"]);
    if (content !== null) fs.writeFileSync(path.join(checksDir, `${name}.json`), JSON.stringify(content));
  }
}
const READS = ["deck_status", "deck_checkReady"];

/**
 * Runs a whole night against the fake server. `overrides` replaces a tool's answer ({ throw: "text" } makes it
 * fail); `replay` is the answer to every replay. Returns the report, the server's call log, and a few helpers.
 */
async function runFakeNight({ walks = [], overrides = {}, replay = MATCHED, noInstall = false, extra = {}, listOptions, walkFiles } = {}) {
  const dir = makeTempDir("bonsai-night-");
  writeWalks(path.join(dir, "checks"), walks, walkFiles);
  const logPath = path.join(dir, "log.jsonl");
  const sentinelPath = path.join(dir, "quick-check-ran.json");
  const configPath = path.join(dir, "fake-config.json");
  const answers = { ...GOOD, ...overrides };
  const rules = Object.entries(answers).map(([name, answer]) =>
    answer && typeof answer === "object" && "throw" in answer ? { name, throw: answer.throw } : { name, result: answer }
  );
  rules.push({ name: "deck_replayChecks", result: replay });
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules }));
  // The quick check stand-in records what the Deck server had been asked by the time it ran.
  const quickCheckScript =
    `const fs=require('fs');` +
    `const names=fs.existsSync(${JSON.stringify(logPath)})?fs.readFileSync(${JSON.stringify(logPath)},'utf8').trim().split('\\n').filter(Boolean).map(l=>JSON.parse(l).name):[];` +
    `fs.writeFileSync(${JSON.stringify(sentinelPath)},JSON.stringify(names));`;
  const delays = [];
  const report = await runOvernightSlice({
    nightSet: nightList(walks, listOptions),
    mcpConfig: { command: process.execPath, args: [FAKE_SERVER], env: { FAKE_MCP_CONFIG: configPath, FAKE_MCP_LOG: logPath } },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir: path.join(dir, "evidence"),
    noInstall,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", quickCheckScript],
    sleep: async (ms) => {
      delays.push(ms);
    },
    ...extra,
  });
  const log = readLog(logPath);
  return {
    report,
    log,
    names: log.map((e) => e.name),
    delays,
    logPath,
    quickCheckRanAfter: fs.existsSync(sentinelPath) ? JSON.parse(fs.readFileSync(sentinelPath, "utf8")) : null,
  };
}

const withoutDeadline = (args) => {
  const { deadlineMs, ...rest } = args;
  return rest;
};

const REFUSAL_CASES = [
  ["the Deck did not answer", { deck_status: { ...GOOD_STATUS, deckReachable: false } }, REFUSALS.deckSilent],
  ["the safety stop is set", { deck_status: { ...GOOD_STATUS, automationArmed: false, automationStoppedSince: "2026-11-23T01:00:00Z" } }, REFUSALS.stopSet],
  ["a stop is set on this machine only", { deck_status: { ...GOOD_STATUS, machineStopped: { machine: "deck", at: "x", by: "tool" } } }, REFUSALS.stopSet],
  ["another session holds the Deck (a lease)", { deck_status: { ...GOOD_STATUS, lease: { owner: "another chat", purpose: "QA" } } }, REFUSALS.anotherSession],
  ["another session holds a tunnel", { deck_checkReady: READY_WITH("noForeignCdpTunnel", "fail") }, REFUSALS.anotherSession],
  ["a game is running", { deck_checkReady: READY_WITH("runningAppId", "fail") }, REFUSALS.gameRunning],
  ["whether a game is running reads unknown", { deck_checkReady: READY_WITH("runningAppId", "unknown") }, REFUSALS.gameUnknown],
  ["the controller board's port is shut", { deck_status: { ...GOOD_STATUS, bridgePortOpen: false } }, REFUSALS.portShut],
  ["whether another session drives reads unknown", { deck_checkReady: READY_WITH("noForeignCdpTunnel", "unknown") }, REFUSALS.tunnelUnknown],
  ["this is not the real Deck", { deck_checkReady: READY_WITH("machineKind", "fail") }, REFUSALS.notRealDeck],
  ["the Deck could not be read at all (the status call fails)", { deck_status: { throw: "the tunnel is down" } }, REFUSALS.deckSilent],
  ["the readiness read itself fails", { deck_checkReady: { throw: "the readiness read hit an error" } }, REFUSALS.deckSilent],
  ["the awake check reads false", { deck_checkReady: READY_WITH("awake", "fail") }, REFUSALS.deckSilent],
  ["the awake check cannot be told", { deck_checkReady: READY_WITH("awake", "unknown") }, REFUSALS.deckSilent],
];

for (const [label, overrides, sentence] of REFUSAL_CASES) {
  test(`refuses, pressing nothing, when ${label}`, async () => {
    const night = await runFakeNight({ walks: ["walkA"], overrides });
    // The log holds the two reading calls and nothing else: nothing held, saved, installed, opened or replayed.
    assert.deepEqual(night.names, ["deck_status", "deck_checkReady"]);
    assert.deepEqual(withoutDeadline(night.log[1].args), READY_DECLARATION);
    for (const entry of night.log) assert.ok(entry.args.deadlineMs > 0, `${entry.name} carried a deadline`);
    assert.equal(night.report.exitCode, 2);
    assert.equal(night.report.verdict, "did_not_start");
    assert.equal(night.report.json.started, false);
    assert.equal(night.report.json.refusal, sentence);
    assert.ok(night.report.markdown.split("\n")[0].startsWith("Did not start: "), "the verdict line leads the report");
    assert.ok(night.report.markdown.includes(sentence));
    assert.equal(night.quickCheckRanAfter, null, "the PC quick check is not run for a night that did not start");
    assert.equal(night.report.json.quickCheck.skipped, true);
  });
}

test("refuses, calling nothing, when the Deck tools lack a tool the night needs", async () => {
  const client = stubClient(() => reply({ ok: true }), { tools: NIGHT_TOOLS.filter((n) => n !== "deck_snapshotSettings") });
  const report = await runOvernightSlice({
    nightSet: nightList(),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
  });
  assert.equal(client.calls.length, 0);
  assert.equal(report.exitCode, 2);
  assert.equal(report.json.refusal, REFUSALS.toolMissing("deck_snapshotSettings"));
  assert.equal(client.closed, true);
});

test("the install tool is not needed with --no-install, and is with an install", async () => {
  const noDeploy = NIGHT_TOOLS.filter((n) => n !== "deck_deploy");
  const base = {
    nightSet: nightList(),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
  };
  const withInstall = await runOvernightSlice({ ...base, createClient: () => stubClient(() => reply({ ok: true }), { tools: noDeploy }) });
  assert.equal(withInstall.json.refusal, REFUSALS.toolMissing("deck_deploy"));
  const handler = (name) => (name === "deck_status" ? reply(GOOD_STATUS) : name === "deck_checkReady" ? reply(GOOD_READY) : reply({ ok: true }));
  const skipping = await runOvernightSlice({ ...base, noInstall: true, createClient: () => stubClient(handler, { tools: noDeploy }) });
  assert.equal(skipping.json.started, true);
});

test("a Deck tools server that will not start is a refusal, not a crash", async () => {
  const report = await runOvernightSlice({
    nightSet: nightList(["walkA"]),
    mcpConfig: { command: "bonsai-command-that-does-not-exist-xyz", args: [], env: {} },
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    callTimeoutMs: 5000,
  });
  assert.equal(report.exitCode, 2);
  assert.match(report.json.refusal, /^The Deck tools would not start on this PC \(.+\)\. Nothing was pressed\.$/);
  assert.ok(report.json.startedAt && report.json.finishedAt);
});

test("mayIStart says yes only when every check passes and no one else holds the Deck", () => {
  assert.equal(mayIStart({ status: GOOD_STATUS, ready: GOOD_READY }), null);
  assert.equal(mayIStart({ status: null, ready: GOOD_READY }), REFUSALS.deckSilent);
  assert.equal(mayIStart({ status: GOOD_STATUS, ready: null }), REFUSALS.deckSilent, "no answer to the second read is not a yes");
  assert.equal(
    mayIStart({ status: GOOD_STATUS, ready: { ...GOOD_READY, checks: { ...GOOD_READY.checks, runningAppId: undefined } } }),
    REFUSALS.gameUnknown,
    "a missing check is as bad as an unknown one"
  );
  assert.equal(mayIStart({ status: { ...GOOD_STATUS, automationArmed: undefined }, ready: GOOD_READY }), REFUSALS.stopSet);
});

// ---------------------------------------------------------------------------
// The bracket
// ---------------------------------------------------------------------------

test("the bracket runs in order: ask, hold awake, save settings, install, open, the tab, walks, put back, let go", async () => {
  const night = await runFakeNight({ walks: ["walkA", "walkB"] });
  assert.deepEqual(night.names, [
    ...READS,
    "deck_holdAwake",
    "deck_snapshotSettings",
    ...READS, // the Deck is read again before the install
    "deck_deploy",
    ...READS, // and before opening bonsAI
    "deck_openPlugin",
    ...READS, // and before reaching the tab (changed on purpose for lane N3: the body walks tabs now)
    "deck_readPage", // the tab bar already reads "Settings", so no RB is pressed
    ...READS, // and before the sweep
    "deck_sweep",
    ...READS, // and before each walk
    "deck_replayChecks",
    ...READS,
    "deck_replayChecks",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  const [hold, snapshot] = night.log.filter((e) => ["deck_holdAwake", "deck_snapshotSettings"].includes(e.name));
  const [walk1, walk2] = night.log.filter((e) => e.name === "deck_replayChecks");
  assert.equal(hold.args.ttlMinutes, 55, "the lock is the time limit plus ten minutes, never 120");
  assert.equal(hold.args.note, "bonsai night run");
  assert.equal(snapshot.args.ttlMinutes, 60, "the settings copy outlives the run by fifteen minutes");
  assert.equal(snapshot.args.note, "bonsai night run");
  assert.deepEqual([walk1.args.names, walk2.args.names], [["walkA"], ["walkB"]]);
  assert.equal(walk1.args.checksDir.endsWith("checks"), true);
  assert.equal(walk1.args.only, undefined, "the walk is asked for by names, not the older spelling");
  for (const entry of night.log) assert.ok(entry.args.deadlineMs > 0, `${entry.name} carried a deadline`);
  assert.equal(night.report.json.started, true);
  assert.equal(night.report.exitCode, 0);
  assert.equal(night.report.verdict, "clean");
  assert.equal(night.report.json.putBack.settings.ok, true);
  assert.equal(night.report.json.putBack.lock.ok, true);
  assert.deepEqual(
    night.report.json.replays.map((r) => [r.name, r.status]),
    [
      ["walkA", "matched"],
      ["walkB", "matched"],
    ]
  );
  assert.ok(night.report.markdown.split("\n")[0].startsWith("Clean night"));
  assert.doesNotMatch(night.report.markdown, /deck_|undefined|null/);
});

test("the PC quick check runs after the awake lock has been let go", async () => {
  const night = await runFakeNight({ walks: ["walkA"] });
  assert.ok(night.quickCheckRanAfter, "the quick check ran");
  assert.equal(night.quickCheckRanAfter.at(-1), "deck_restorePowerSettings");
  assert.equal(night.quickCheckRanAfter.length, night.names.length, "no Deck call came after it");
});

test("--no-install skips the install and says so", async () => {
  const night = await runFakeNight({ walks: ["walkA"], noInstall: true });
  assert.equal(night.names.includes("deck_deploy"), false);
  assert.deepEqual(
    night.names.filter((n) => ["deck_holdAwake", "deck_snapshotSettings", "deck_openPlugin"].includes(n)),
    ["deck_holdAwake", "deck_snapshotSettings", "deck_openPlugin"]
  );
  assert.equal(night.report.json.install.skipped, true);
  assert.match(night.report.markdown, /Skipped\. The run was started with --no-install/);
  assert.equal(night.report.exitCode, 0);
});

test("a walk that differs is something to look at (exit 1), a walk that could not run too, and a walk that presses A or B is skipped by rule", async () => {
  const differs = await runFakeNight({ walks: ["walkA"], replay: DIFFERS });
  assert.equal(differs.report.exitCode, 1);
  assert.equal(differs.report.verdict, "findings");
  assert.match(differs.report.line, /Walk "walkA" on the Settings tab differs/);

  const skipped = await runFakeNight({ walks: ["walkA", "walkAB"], listOptions: { pressesOf: { walkAB: "a-and-b" } } });
  assert.deepEqual(skipped.log.filter((e) => e.name === "deck_replayChecks").map((e) => e.args.names), [["walkA"]]);
  assert.deepEqual(skipped.report.json.skippedByRule.map((s) => s.name), ["walkAB"]);
  assert.match(skipped.report.markdown, /walkAB.*skipped by rule/s);
  assert.equal(skipped.report.exitCode, 0, "a walk skipped by rule is not something to look at");
});

test("opening bonsAI gets one more try after ten seconds, and the night goes on if it then opens", async () => {
  let opens = 0;
  const delays = [];
  const client = stubClient((name) => {
    if (name === "deck_status") return reply(GOOD_STATUS);
    if (name === "deck_checkReady") return reply(GOOD_READY);
    if (name === "deck_openPlugin") return ++opens === 1 ? reply({ ok: false, reason: "the loader was still restarting" }) : reply({ ok: true });
    if (name === "deck_replayChecks") return reply(MATCHED);
    return bodyAnswer(name) ?? reply({ ok: true });
  });
  const checksDir = path.join(makeTempDir("bonsai-open-retry-"), "checks");
  writeWalks(checksDir, ["walkA"]);
  const report = await runOvernightSlice({
    nightSet: nightList(["walkA"]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: os.tmpdir(),
    checksDir,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async (ms) => {
      delays.push(ms);
    },
  });
  assert.equal(opens, 2);
  assert.deepEqual(delays, [10_000]);
  assert.equal(report.json.openPlugin.retried, true);
  assert.equal(client.calls.some((c) => c.name === "deck_replayChecks"), true, "the body ran after the second try");
  assert.equal(report.exitCode, 0);
});

test("a night that cannot open bonsAI walks nothing, puts everything back, and exits 3", async () => {
  const night = await runFakeNight({ walks: ["walkA"], overrides: { deck_openPlugin: { throw: "the panel never mounted" } } });
  assert.deepEqual(night.delays, [10_000]);
  assert.deepEqual(night.names, [
    ...READS,
    "deck_holdAwake",
    "deck_snapshotSettings",
    ...READS,
    "deck_deploy",
    ...READS,
    "deck_openPlugin",
    "deck_openPlugin",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /^could not open bonsAI after the install \(/);
  assert.match(night.report.markdown, /could not open bonsAI after the install/);
});

test("a failed install stops before opening or walking, and still puts the settings back and lets the lock go", async () => {
  const night = await runFakeNight({ walks: ["walkA"], overrides: { deck_deploy: { ok: false, reason: "the build failed" } } });
  assert.deepEqual(night.names.slice(2), [
    "deck_holdAwake",
    "deck_snapshotSettings",
    ...READS,
    "deck_deploy",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /the build could not be installed \(the build failed\)/);
});

test("when the settings cannot be saved, the earlier copy is never put back over today's, and the lock is still let go", async () => {
  const night = await runFakeNight({
    walks: ["walkA"],
    overrides: { deck_snapshotSettings: { ok: false, reason: "an earlier copy was never put back" } },
  });
  assert.deepEqual(night.names.slice(2), ["deck_holdAwake", "deck_snapshotSettings", "deck_restorePowerSettings"]);
  assert.equal(night.names.includes("deck_restoreSettings"), false);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /could not save the plugin's settings first/);
});

test("when the Deck cannot be kept awake, nothing is saved, installed or walked, and the lock call is still tried once", async () => {
  const night = await runFakeNight({ walks: ["walkA"], overrides: { deck_holdAwake: { ok: false, held: false, reason: "no lock appeared" } } });
  assert.deepEqual(night.names.slice(2), ["deck_holdAwake", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
});

test("the settings are put back and the lock let go when the body throws", async () => {
  const night = await runFakeNight({
    walks: ["walkA"],
    extra: {
      runBody: async () => {
        throw new Error("the body fell over");
      },
    },
  });
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /the body fell over/);
  assert.equal(night.report.json.putBack.settings.ok, true);
  assert.equal(night.report.json.putBack.lock.ok, true);
  assert.ok(night.quickCheckRanAfter, "the quick check still ran, after the lock was gone");
  assert.equal(night.quickCheckRanAfter.at(-1), "deck_restorePowerSettings");
});

test("every end step is tried even when the one before it failed, and a failed put-back is named", async () => {
  const night = await runFakeNight({
    walks: ["walkA"],
    overrides: { deck_restoreSettings: { ok: false, reason: "the checksum did not match" }, deck_restorePowerSettings: { throw: "the lock could not be read back" } },
  });
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.equal(night.report.json.putBack.settings.ok, false);
  assert.equal(night.report.json.putBack.lock.ok, false);
  assert.match(night.report.markdown, /Settings: NOT put back/);
  assert.match(night.report.markdown, /Awake lock: NOT let go/);
  assert.ok(night.quickCheckRanAfter, "the quick check still ran");
});

test("a call outside the fence, made from inside the body, is refused, never sent, and still ends cleanly", async () => {
  const night = await runFakeNight({
    walks: ["walkA"],
    extra: {
      runBody: async (ctx) => {
        await ctx.call("deck_reloadPlugin", {});
      },
    },
  });
  assert.equal(night.names.includes("deck_reloadPlugin"), false, "the tools server never heard of it");
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /may not call "deck_reloadPlugin"/);
});

test("a replay that fails is recorded as could not run, and the next walk still runs", async () => {
  // A stub client answers by the walk asked for (args.names): the fake server's rules cannot, because they match on
  // `only`, the older spelling, while the night now sends `names` as the real tool prefers.
  const answers = { walkA: toolError("the bridge is not reachable"), walkB: reply(DIFFERS), walkC: reply(MATCHED) };
  const night = await runStubNight({
    walks: ["walkA", "walkB", "walkC"],
    handler: (name, args) => (name === "deck_replayChecks" ? answers[args.names[0]] : nightHandler()(name)),
  });
  // The record lists a tab's walks by outcome, so compare by name.
  const byName = [...night.report.json.replays].sort((a, b) => a.name.localeCompare(b.name));
  assert.deepEqual(
    byName.map((r) => [r.name, r.status]),
    [
      ["walkA", "could_not_run"],
      ["walkB", "differences"],
      ["walkC", "matched"],
    ]
  );
  assert.match(byName[0].reason, /bridge is not reachable/);
  assert.deepEqual(night.client.calls.filter((c) => c.name === "deck_replayChecks").map((c) => c.args.names[0]), ["walkA", "walkB", "walkC"], "every walk was asked for, in order");
  assert.equal(night.report.exitCode, 1);
  assert.equal(night.report.json.quickCheck.ok, true);
});

// ---------------------------------------------------------------------------
// The time limit
// ---------------------------------------------------------------------------

test("past the time limit no new walk starts, the end still runs, and the report lists what was not reached", async () => {
  const dir = makeTempDir("bonsai-night-clock-");
  const logPath = path.join(dir, "log.jsonl");
  const configPath = path.join(dir, "fake-config.json");
  const rules = [...Object.entries(GOOD).map(([name, result]) => ({ name, result })), { name: "deck_replayChecks", result: MATCHED }];
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules }));
  // The clock moves five seconds for every call the Deck server has heard: a two-minute limit (24 calls)
  // runs out before the fourth walk. Counted: ten calls of the bracket, reads included; three to reach the tab (two
  // reads and the tab bar); three for the sweep; then three per walk, so the fourth walk is asked about at call 25.
  // (Changed on purpose for lane N3: the tab and its sweep now come before the walks.)
  const base = Date.UTC(2026, 10, 23, 2, 0, 0);
  const now = () => new Date(base + readLog(logPath).length * 5000);
  const walks = ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9", "w10"];
  writeWalks(path.join(dir, "checks"), walks);
  const report = await runOvernightSlice({
    nightSet: nightList(walks, { maxMinutes: 2 }),
    mcpConfig: { command: process.execPath, args: [FAKE_SERVER], env: { FAKE_MCP_CONFIG: configPath, FAKE_MCP_LOG: logPath } },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    now,
  });
  const names = readLog(logPath).map((e) => e.name);
  assert.equal(names.filter((n) => n === "deck_replayChecks").length, 3, "walks 4 to 10 never started");
  assert.deepEqual(names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"], "the end still ran");
  assert.equal(report.json.replays.length, 3);
  assert.equal(report.json.notReached.length, 7);
  assert.match(report.json.notReached[0], /"w4".*time limit/);
  assert.match(report.markdown, /Not reached: the saved walk "w10" on the Settings tab/);
  assert.equal(report.exitCode, 3);
  assert.match(report.json.problems.at(-1), /the 2-minute time limit passed with 7 steps not reached/);
  const lastReplay = readLog(logPath).filter((e) => e.name === "deck_replayChecks").at(-1);
  assert.ok(lastReplay.args.deadlineMs <= 120_000, "a walk's deadline is cut to what is left of the night");
});

test("a time limit that runs out during the bracket skips the install, the opening and the body, and still puts everything back", async () => {
  const dir = makeTempDir("bonsai-night-clock2-");
  const logPath = path.join(dir, "log.jsonl");
  const configPath = path.join(dir, "fake-config.json");
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules: Object.entries(GOOD).map(([name, result]) => ({ name, result })) }));
  const base = Date.UTC(2026, 10, 23, 2, 0, 0);
  const now = () => new Date(base + readLog(logPath).length * 15_000);
  const report = await runOvernightSlice({
    nightSet: nightList(["w1"], { maxMinutes: 1 }),
    mcpConfig: { command: process.execPath, args: [FAKE_SERVER], env: { FAKE_MCP_CONFIG: configPath, FAKE_MCP_LOG: logPath } },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    now,
  });
  assert.deepEqual(
    readLog(logPath).map((e) => e.name),
    ["deck_status", "deck_checkReady", "deck_holdAwake", "deck_snapshotSettings", "deck_restoreSettings", "deck_restorePowerSettings"]
  );
  assert.equal(report.json.notReached.length, 2);
  assert.match(report.json.notReached[0], /installing the newest build/);
  assert.match(report.json.notReached[1], /opening bonsAI/);
  assert.equal(report.exitCode, 3);
});

// ---------------------------------------------------------------------------
// The command line wrapper: --dry-run prints the order and starts nothing; the exit codes
// ---------------------------------------------------------------------------

// A repo-like folder whose .mcp.json starts the rig tools the way the night allows (node, on the tools project's
// own mcp-server/dist/index.js, here a script that only leaves a sentinel file if anything ever starts it).
function writeRepoLikeFolder({ walksOnNightList, serverOverrides = {}, fakeTools = false } = {}) {
  const dir = makeTempDir("bonsai-dryrun-");
  const sentinelPath = path.join(dir, "sentinel.txt");
  const toolsRepo = path.join(dir, "tools", "decky-plugin-studio");
  const serverScript = path.join(toolsRepo, "mcp-server", "dist", "index.js");
  fs.mkdirSync(path.dirname(serverScript), { recursive: true });
  // With fakeTools the "tools project" script is the fake server, started through a one-line loader (its answers come
  // from FAKE_MCP_CONFIG in the environment); otherwise it only leaves a sentinel file if anything ever starts it.
  fs.writeFileSync(
    serverScript,
    fakeTools
      ? `import(${JSON.stringify(pathToFileURL(FAKE_SERVER).href)})`
      : `require('fs').writeFileSync(${JSON.stringify(sentinelPath)}, 'ran')`
  );
  fs.writeFileSync(
    path.join(dir, ".mcp.json"),
    JSON.stringify({
      mcpServers: {
        "decky-plugin-studio": { command: "node", args: [serverScript], env: {}, ...serverOverrides },
      },
    })
  );
  fs.mkdirSync(path.join(dir, "scripts"));
  const list = {
    formatVersion: 1,
    maxMinutes: 45,
    tabs: [
      {
        tab: "settings",
        barName: "Settings",
        sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 },
        knownHidden: [],
        lookCheck: true,
        picture: true,
        walks: walksOnNightList ?? [],
      },
    ],
  };
  fs.writeFileSync(path.join(dir, "scripts", "deck_nightly_set.json"), JSON.stringify(list));
  return { dir, sentinelPath, toolsRepo, envFor: (workshop) => ({ BONSAI_WORKSHOP: workshop, BONSAI_DECKY_STUDIO_REPO: toolsRepo }) };
}

async function captureConsole(fn) {
  const logged = [];
  const errors = [];
  const originalLog = console.log;
  const originalError = console.error;
  console.log = (...args) => logged.push(args.join(" "));
  console.error = (...args) => errors.push(args.join(" "));
  try {
    const code = await fn();
    return { code, output: logged.join("\n"), errors: errors.join("\n") };
  } finally {
    console.log = originalLog;
    console.error = originalError;
  }
}

test("--dry-run prints the new order, names the fence, and starts nothing", async () => {
  const { dir, sentinelPath, envFor } = writeRepoLikeFolder({
    walksOnNightList: [
      { name: "walkA", presses: "directions-only" },
      { name: "walkB", presses: "a-and-b" },
    ],
  });
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  fs.mkdirSync(path.join(workshop, "checks"));
  fs.writeFileSync(path.join(workshop, "checks", "walkA.json"), "{}");

  const { code, output } = await captureConsole(() => runCli(["--dry-run"], { repoRoot: dir, env: envFor(workshop) }));
  assert.equal(code, 0);
  assert.match(output, /Dry run/);
  assert.ok(output.includes(path.join(workshop, "test-evidence")), "the report is planned for the workshop's test-evidence folder");
  // The order a real night follows.
  const order = [
    "start the Deck tools",
    "deck_status",
    "deck_checkReady",
    "deck_holdAwake with { ttlMinutes: 55 }",
    "deck_snapshotSettings with { ttlMinutes: 60 }",
    "deck_deploy",
    "deck_openPlugin",
    "Settings tab:",
    "press RB (only RB, at most 7 times) until it reads \"Settings\"",
    "take a picture",
    "the look check: ssh <user>@<address> \'python3 - --json\' with scripts/probe_deck_ui_look.py on standard input (presses nothing)",
    "sweep the tab: DOWN, return trip on, at most 80 presses",
    "deck_replayChecks with { names: [\"walkA\"] }",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
    "verify.py --quick",
    "write one report",
  ];
  let at = -1;
  for (const piece of order) {
    const found = output.indexOf(piece, at + 1);
    assert.ok(found > at, `"${piece}" comes after the step before it`);
    at = found;
  }
  assert.match(output, /saved walk walkB: skipped by rule/);
  assert.match(output, /no new step after 45 minutes/);
  assert.ok(output.includes(`only these tools: ${NIGHT_TOOLS.join(", ")}`));
  assert.equal(fs.existsSync(sentinelPath), false, "dry run must never start the configured command");
});

test("--dry-run with --no-install shows the install skipped", async () => {
  const { dir, envFor } = writeRepoLikeFolder();
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, output } = await captureConsole(() => runCli(["--dry-run", "--no-install"], { repoRoot: dir, env: envFor(workshop) }));
  assert.equal(code, 0);
  assert.match(output, /the install is skipped: --no-install/);
  assert.doesNotMatch(output, /call deck_deploy/);
  assert.match(output, /saved walks: none named for this tab/);
});

test("--dry-run reads this repo's own night list and .mcp.json, and the real start command passes the check", async () => {
  const repoRoot = path.resolve(__dirname, "..");
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const real = readMcpServerConfig(path.join(repoRoot, ".mcp.json"), "decky-plugin-studio");
  assert.equal(real.command, "node");
  const { code, output } = await captureConsole(() =>
    runCli(["--dry-run"], { repoRoot, env: { BONSAI_WORKSHOP: workshop, BONSAI_DECKY_STUDIO_REPO: real.env.DECKY_STUDIO_REPO } })
  );
  assert.equal(code, 0, output);
  assert.doesNotMatch(output, /would refuse to start them/);
  assert.match(output, /deck_holdAwake with \{ ttlMinutes: 55 \}/);
});

test("with no workshop folder the run stops with the one plain sentence, starts nothing, and exits 2", async () => {
  const { dir, sentinelPath, envFor } = writeRepoLikeFolder();
  const { code, errors } = await captureConsole(() => runCli([], { repoRoot: dir, env: envFor(path.join(dir, "no-such-workshop")) }));
  assert.equal(code, 2);
  assert.match(errors, /the workshop repo was not found at .*set BONSAI_WORKSHOP in \.env/);
  assert.equal(fs.existsSync(sentinelPath), false, "nothing may be started when the workshop is missing");
});

test("an option it does not know stops the run (a misspelt --no-install must never become an install)", async () => {
  const { dir, sentinelPath, envFor } = writeRepoLikeFolder();
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, errors } = await captureConsole(() => runCli(["--no-instal"], { repoRoot: dir, env: envFor(workshop) }));
  assert.equal(code, 2);
  assert.match(errors, /Unknown option: --no-instal.*Nothing was started/);
  assert.equal(fs.existsSync(sentinelPath), false);
});

test("a night list with the wrong shape stops the run before anything starts, naming the field", async () => {
  const { dir, sentinelPath, envFor } = writeRepoLikeFolder();
  fs.writeFileSync(path.join(dir, "scripts", "deck_nightly_set.json"), JSON.stringify({ formatVersion: 1, maxMinutes: 0, tabs: [] }));
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, errors } = await captureConsole(() => runCli([], { repoRoot: dir, env: envFor(workshop) }));
  assert.equal(code, 2);
  assert.match(errors, /maxMinutes/);
  assert.match(errors, /Nothing was started/);
  assert.equal(fs.existsSync(sentinelPath), false);
});

// ---------------------------------------------------------------------------
// What a saved walk really presses: the night list's "directions-only" is a label, the file is the truth
// ---------------------------------------------------------------------------

test("inspectSavedWalk refuses any press that is not a direction, whatever the night list calls the walk", () => {
  const dir = path.join(makeTempDir("bonsai-inspect-"), "checks");
  writeWalks(dir, ["ok", "pressesA", "pressesB", "lowerA", "inArray", "sweepOk", "sweepLanes", "sweepGuide", "noSteps"], {
    pressesA: savedSequence("pressesA", ["DOWN", "A", "UP"]),
    pressesB: savedSequence("pressesB", ["B"]),
    lowerA: savedSequence("lowerA", ["down", "a"]),
    inArray: savedSequence("inArray", ["DOWN", ["UP", "A"]]),
    sweepOk: savedSweep("sweepOk", { direction: "UP", returnTrip: true, lanes: 0, laneButton: "RB" }),
    sweepLanes: savedSweep("sweepLanes", { direction: "DOWN", lanes: 6, laneButton: "RB" }),
    sweepGuide: savedSweep("sweepGuide", { direction: "GUIDE" }),
    noSteps: { formatVersion: 2, name: "noSteps", tool: "deck_runSequence", runOptions: {}, expected: {} },
  });
  assert.deepEqual(inspectSavedWalk(dir, "ok"), { found: 1, refusal: null });
  assert.deepEqual(inspectSavedWalk(dir, "sweepOk"), { found: 1, refusal: null });
  assert.match(inspectSavedWalk(dir, "pressesA").refusal, /^skipped by rule: the saved walk file presses A \(step 2\), and tonight's run only presses the four direction buttons$/);
  assert.match(inspectSavedWalk(dir, "pressesB").refusal, /presses B \(step 1\)/);
  assert.match(inspectSavedWalk(dir, "lowerA").refusal, /presses A \(step 2\)/);
  assert.match(inspectSavedWalk(dir, "inArray").refusal, /presses A \(step 2\)/);
  assert.match(inspectSavedWalk(dir, "sweepLanes").refusal, /presses RB \(the shoulder press between lanes\)/);
  assert.match(inspectSavedWalk(dir, "sweepGuide").refusal, /presses GUIDE/);
  assert.match(inspectSavedWalk(dir, "noSteps").refusal, /could not be checked for what it presses/);
  assert.equal(inspectSavedWalk(dir, "pressesA", { allowAB: true }).refusal, null, "a night that allows A and B accepts them");
  assert.match(inspectSavedWalk(dir, "sweepGuide", { allowAB: true }).refusal, /GUIDE/, "but never anything else");
  assert.deepEqual(inspectSavedWalk(dir, "no-such-walk"), { found: 0, refusal: null });
  assert.deepEqual(inspectSavedWalk(path.join(dir, "no-folder"), "ok"), { found: 0, refusal: null });
});

test("inspectSavedWalk finds a walk by the name inside the file, as the replay tool does, not by the file name", () => {
  const dir = path.join(makeTempDir("bonsai-inspect-"), "checks");
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "innocent-looking.json"), JSON.stringify(savedSequence("walkX", ["A"])));
  fs.writeFileSync(path.join(dir, "walkX.json"), JSON.stringify(savedSequence("someOtherName", ["DOWN"])));
  fs.writeFileSync(path.join(dir, "broken.json"), "{ not json");
  assert.match(inspectSavedWalk(dir, "walkX").refusal, /presses A/);
  assert.equal(inspectSavedWalk(dir, "someOtherName").refusal, null);
});

test("a walk labelled directions-only whose file presses A is refused, named, and nothing is replayed for it (exit 1)", async () => {
  const night = await runFakeNight({
    walks: ["walkA", "walkSneaky"],
    walkFiles: { walkSneaky: savedSequence("walkSneaky", ["DOWN", "A"]) },
  });
  const replays = night.log.filter((e) => e.name === "deck_replayChecks");
  assert.deepEqual(replays.map((e) => e.args.names), [["walkA"]], "only the honest walk was replayed");
  // Changed on purpose for lane N3: this used to be a quiet "skipped by rule". It is a thing to look at now, because it
  // means the night list is wrong about the walk.
  assert.deepEqual(night.report.json.skippedByRule, [], "not a quiet skip");
  assert.deepEqual(night.report.json.refusedByFile.map((r) => r.name), ["walkSneaky"]);
  assert.match(night.report.json.refusedByFile[0].reason, /^the night list calls it directions-only, but its saved file presses A \(step 2\)/);
  assert.equal(night.report.exitCode, 1);
  assert.equal(night.report.verdict, "findings");
  assert.match(night.report.line, /Walk "walkSneaky" on the Settings tab could not run \(refused, and the night list is wrong about it/);
  assert.match(night.report.markdown, /\*\*walkSneaky\*\*: refused, and not run\. The night list calls it directions-only, but its saved file presses A/);
  assert.match(night.report.markdown, /not a quiet skip: the night list is wrong about this walk and needs fixing/);
});

test("when every listed walk is refused by its file, no replay call is made at all", async () => {
  const night = await runFakeNight({ walks: ["walkSneaky"], walkFiles: { walkSneaky: savedSequence("walkSneaky", ["A"]) } });
  assert.equal(night.names.includes("deck_replayChecks"), false);
  // five reads: the start, before the install, before opening, before reaching the tab and before the sweep; none was spent on a refused walk
  assert.equal(night.names.filter((n) => n === "deck_checkReady").length, 5, "no re-read was spent on a walk that was refused");
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 1, "the night list is wrong, which is something to look at");
});

test("a listed walk with no saved file is could-not-run, with no call made for it", async () => {
  const night = await runFakeNight({ walks: ["walkMissing"], walkFiles: { walkMissing: null } });
  assert.equal(night.names.includes("deck_replayChecks"), false);
  assert.deepEqual(night.report.json.replays.map((r) => [r.name, r.status]), [["walkMissing", "could_not_run"]]);
  assert.match(night.report.json.replays[0].reason, /no saved walk with that name is in the walks folder/);
  assert.equal(night.report.exitCode, 1);
});

// ---------------------------------------------------------------------------
// The Deck is read again before each new step
// ---------------------------------------------------------------------------

const GAME_APPEARED = READY_WITH("runningAppId", "fail");

/** A stub tools server. `ready(n)` and `status(n)` give the n-th (1-based) answer; `onCall(name, n)` runs on each call. */
function nightHandler({ ready = () => GOOD_READY, status = () => GOOD_STATUS, onCall = () => {}, answers = {} } = {}) {
  const counts = {};
  return (name) => {
    counts[name] = (counts[name] ?? 0) + 1;
    onCall(name, counts[name]);
    if (name === "deck_status") return reply(status(counts[name]));
    if (name === "deck_checkReady") {
      const answer = ready(counts[name]);
      return answer === "throw" ? toolError("the readiness read hit an error") : reply(answer);
    }
    if (name === "deck_replayChecks") return reply(MATCHED);
    return answers[name] ? reply(answers[name]) : (bodyAnswer(name) ?? reply({ ok: true }));
  };
}

async function runStubNight({ handler, walks = [], walkFiles, nightOptions, stopper, noInstall = false } = {}) {
  const dir = makeTempDir("bonsai-stub-night-");
  const checksDir = path.join(dir, "checks");
  writeWalks(checksDir, walks, walkFiles);
  const client = stubClient(handler);
  const report = await runOvernightSlice({
    nightSet: nightList(walks, nightOptions),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir,
    noInstall,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    ...(stopper ? { stopper } : {}),
  });
  return { report, client, names: client.calls.map((c) => c.name) };
}

test("a game that appears before the install means no install, and the end steps still run", async () => {
  const night = await runStubNight({ walks: ["w1", "w2"], handler: nightHandler({ ready: (n) => (n >= 2 ? GAME_APPEARED : GOOD_READY) }) });
  assert.deepEqual(night.names, [
    ...READS,
    "deck_holdAwake",
    "deck_snapshotSettings",
    ...READS, // the second read, which fails
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /^the night stopped before installing the newest build: a game started running$/);
  assert.match(night.report.line, /a game started running/);
  assert.equal(night.report.json.putBack.settings.ok, true);
  assert.equal(night.report.json.putBack.lock.ok, true);
  assert.equal(night.client.closed, true);
});

test("a game that appears before the second walk means no second walk, and the end steps still run", async () => {
  // Reads: 1 the start, 2 before the install, 3 before opening, 4 before reaching the tab, 5 before the sweep,
  // 6 before walk one, 7 before walk two.
  const night = await runStubNight({ walks: ["w1", "w2", "w3"], handler: nightHandler({ ready: (n) => (n >= 7 ? GAME_APPEARED : GOOD_READY) }) });
  assert.deepEqual(night.client.calls.filter((c) => c.name === "deck_replayChecks").map((c) => c.args.names), [["w1"]]);
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /^the night stopped before the saved walk "w2": a game started running$/);
  assert.deepEqual(night.report.json.replays.map((r) => r.name), ["w1"]);
  assert.equal(night.report.json.notReached.length, 2, "the walks after the failed read are listed as not reached");
  assert.match(night.report.json.notReached[0], /"w2".*the night had already stopped/);
  assert.match(night.report.markdown, /Not reached: the saved walk "w3"/);
  assert.equal(night.names.filter((n) => n === "deck_checkReady").length, 7, "no read was made after the first failure");
});

test("a game that appears before opening bonsAI means bonsAI is not opened", async () => {
  const night = await runStubNight({ walks: ["w1"], handler: nightHandler({ ready: (n) => (n >= 3 ? GAME_APPEARED : GOOD_READY) }) });
  assert.equal(night.names.includes("deck_openPlugin"), false);
  assert.equal(night.names.includes("deck_deploy"), true, "the install had already started when the game appeared");
  assert.match(night.report.json.problems[0], /^the night stopped before opening bonsAI: a game started running$/);
  assert.equal(night.report.exitCode, 3);
});

test("with --no-install the first re-read comes before opening bonsAI", async () => {
  const night = await runStubNight({ walks: ["w1"], noInstall: true, handler: nightHandler({ ready: (n) => (n >= 2 ? GAME_APPEARED : GOOD_READY) }) });
  assert.deepEqual(night.names, [...READS, "deck_holdAwake", "deck_snapshotSettings", ...READS, "deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.match(night.report.json.problems[0], /before opening bonsAI/);
});

test("each other check is read again mid-run too, and says in plain words what changed", async () => {
  const cases = [
    ["the safety stop is set", { status: (n) => (n >= 2 ? { ...GOOD_STATUS, automationArmed: false, automationStoppedSince: "x" } : GOOD_STATUS) }, "the safety stop was set"],
    ["another session holds the Deck", { status: (n) => (n >= 2 ? { ...GOOD_STATUS, lease: { owner: "chat", mine: false } } : GOOD_STATUS) }, "another session started driving the Deck"],
    ["the board's port shuts", { status: (n) => (n >= 2 ? { ...GOOD_STATUS, bridgePortOpen: false } : GOOD_STATUS) }, "the controller board's port would not open any more"],
    ["the Deck stops answering", { status: (n) => (n >= 2 ? { ...GOOD_STATUS, deckReachable: false } : GOOD_STATUS) }, "the Deck stopped answering"],
    ["the readiness read itself fails", { ready: (n) => (n >= 2 ? "throw" : GOOD_READY) }, "the Deck stopped answering"],
    ["awake reads false", { ready: (n) => (n >= 2 ? READY_WITH("awake", "fail") : GOOD_READY) }, "the Deck stopped answering"],
    ["whether a game runs cannot be told", { ready: (n) => (n >= 2 ? READY_WITH("runningAppId", "unknown") : GOOD_READY) }, "it could no longer tell whether a game is running"],
  ];
  for (const [label, parts, words] of cases) {
    const night = await runStubNight({ walks: ["w1"], handler: nightHandler(parts) });
    assert.equal(night.report.exitCode, 3, label);
    assert.equal(night.names.includes("deck_deploy"), false, label);
    assert.ok(night.report.json.problems[0].includes(words), `${label}: ${night.report.json.problems[0]}`);
    assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"], label);
  }
});

test("the night's own lease is not another session, but someone else's is", async () => {
  const ours = await runStubNight({ walks: ["w1"], handler: nightHandler({ status: (n) => (n >= 2 ? { ...GOOD_STATUS, lease: { owner: "this run", mine: true } } : GOOD_STATUS) }) });
  assert.equal(ours.report.exitCode, 0, "the lease the night's own driving calls take does not stop it");
  assert.equal(ours.names.includes("deck_replayChecks"), true);
  // At the very start any lease at all is a refusal: a fresh tools server holds none.
  const atStart = await runStubNight({ handler: nightHandler({ status: () => ({ ...GOOD_STATUS, lease: { owner: "this run", mine: true } }) }) });
  assert.equal(atStart.report.exitCode, 2);
  assert.equal(atStart.report.json.refusal, REFUSALS.anotherSession);
});

// ---------------------------------------------------------------------------
// Stopping by hand: Ctrl-C and a stop request
// ---------------------------------------------------------------------------

function watchedStopper() {
  const proc = new EventEmitter();
  const stopper = createStopper();
  const exits = [];
  const said = [];
  const unwatch = watchForStop(stopper, { proc, exit: (code) => exits.push(code), say: (m) => said.push(m) });
  return { proc, stopper, exits, said, unwatch };
}

test("Ctrl-C during the install starts no new step, runs both end steps, closes the client, and exits 3 with a stopped-by-hand line", async () => {
  const w = watchedStopper();
  const night = await runStubNight({
    walks: ["w1"],
    stopper: w.stopper,
    handler: nightHandler({ onCall: (name) => name === "deck_deploy" && w.proc.emit("SIGINT") }),
  });
  assert.deepEqual(night.names, [
    ...READS,
    "deck_holdAwake",
    "deck_snapshotSettings",
    ...READS,
    "deck_deploy",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  assert.equal(night.client.closed, true);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /^stopped by hand \(Ctrl-C\) before opening bonsAI$/);
  assert.match(night.report.line, /stopped by hand/);
  assert.match(night.report.markdown, /stopped by hand/);
  assert.deepEqual(w.exits, [], "one Ctrl-C does not leave at once");
  assert.equal(w.said.length, 1);
  assert.match(w.said[0], /Stopping: no new step will start/);
  w.unwatch();
  assert.equal(w.proc.listenerCount("SIGINT"), 0);
  assert.equal(w.proc.listenerCount("SIGTERM"), 0);
});

test("a second Ctrl-C leaves at once with exit code 3", () => {
  const w = watchedStopper();
  w.proc.emit("SIGINT");
  assert.deepEqual(w.exits, []);
  w.proc.emit("SIGINT");
  assert.deepEqual(w.exits, [3]);
  assert.match(w.said.at(-1), /leaving at once/);
  w.proc.emit("SIGTERM");
  assert.deepEqual(w.exits, [3, 3], "a stop request after the first one also leaves at once");
  w.unwatch();
});

test("a stop request (SIGTERM) is handled the same way", async () => {
  const w = watchedStopper();
  const night = await runStubNight({
    walks: ["w1"],
    stopper: w.stopper,
    handler: nightHandler({ onCall: (name) => name === "deck_openPlugin" && w.proc.emit("SIGTERM") }),
  });
  assert.equal(night.names.includes("deck_replayChecks"), false);
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.match(night.report.json.problems[0], /^stopped by hand \(asked to stop\) before reaching the Settings tab$/);
  assert.equal(night.report.exitCode, 3);
  w.unwatch();
});

test("a stop before the settings were saved puts nothing back but still lets the lock go", async () => {
  const w = watchedStopper();
  const night = await runStubNight({
    walks: ["w1"],
    stopper: w.stopper,
    handler: nightHandler({ onCall: (name) => name === "deck_holdAwake" && w.proc.emit("SIGINT") }),
  });
  assert.deepEqual(night.names, [...READS, "deck_holdAwake", "deck_restorePowerSettings"]);
  assert.equal(night.names.includes("deck_restoreSettings"), false, "this run saved nothing, so nothing of it is put back");
  assert.match(night.report.json.problems[0], /stopped by hand \(Ctrl-C\) before saving the plugin's settings/);
  assert.equal(night.report.exitCode, 3);
  w.unwatch();
});

test("a stop during the first walk means the second never starts", async () => {
  const w = watchedStopper();
  const night = await runStubNight({
    walks: ["w1", "w2"],
    stopper: w.stopper,
    handler: nightHandler({ onCall: (name) => name === "deck_replayChecks" && w.proc.emit("SIGINT") }),
  });
  assert.deepEqual(night.client.calls.filter((c) => c.name === "deck_replayChecks").map((c) => c.args.names), [["w1"]]);
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.deepEqual(night.report.json.replays.map((r) => r.name), ["w1"]);
  assert.match(night.report.json.notReached[0], /"w2".*the night had already stopped/);
  assert.match(night.report.json.problems[0], /stopped by hand \(Ctrl-C\) before the saved walk "w2"/);
  assert.equal(night.report.exitCode, 3);
  w.unwatch();
});

test("a stop that arrives during the very last step is still named, and exits 3", async () => {
  const w = watchedStopper();
  const night = await runStubNight({
    walks: ["w1"],
    stopper: w.stopper,
    handler: nightHandler({ onCall: (name) => name === "deck_replayChecks" && w.proc.emit("SIGINT") }),
  });
  assert.match(night.report.json.problems[0], /^stopped by hand \(Ctrl-C\) after the last step had started$/);
  assert.equal(night.report.exitCode, 3);
  w.unwatch();
});

test("a stop asked for before the night began holds, saves and presses nothing", async () => {
  const stopper = createStopper();
  stopper.request("SIGINT");
  const night = await runStubNight({ walks: ["w1"], stopper, handler: nightHandler() });
  assert.deepEqual(night.names, READS, "only the start's two reading calls");
  assert.match(night.report.json.problems[0], /stopped by hand \(Ctrl-C\) before keeping the Deck awake/);
  assert.equal(night.report.json.putBack.lock.skipped, true);
  assert.equal(night.report.exitCode, 3);
});

// ---------------------------------------------------------------------------
// The tools server's start command is checked before it is started
// ---------------------------------------------------------------------------

const TOOLS_REPO = path.join(os.tmpdir(), "rig-tools-checkout", "decky-plugin-studio");
const TOOLS_SCRIPT = path.join(TOOLS_REPO, "mcp-server", "dist", "index.js");
const GOOD_SERVER = {
  command: "node",
  args: [TOOLS_SCRIPT],
  env: { DECKY_STUDIO_WORKSPACE: "c:/work", DECKY_STUDIO_REPO: TOOLS_REPO, DEBUG_INGEST_PORT: "7684" },
};

test("the tools server's start command passes only as node, on the tools project's own script, with the usual three settings", () => {
  assert.equal(checkToolsServerConfig(GOOD_SERVER, { toolsRepo: TOOLS_REPO }), null);
  assert.equal(checkToolsServerConfig({ ...GOOD_SERVER, env: {} }, { toolsRepo: TOOLS_REPO }), null);
  // the same script written another way (a different folder separator, another case on Windows) is the same script
  assert.equal(checkToolsServerConfig({ ...GOOD_SERVER, args: [TOOLS_SCRIPT.split(path.sep).join("/")] }, { toolsRepo: TOOLS_REPO }), null);
});

test("the tools server's start command is refused when anything about it is off", () => {
  const refused = (config) => checkToolsServerConfig(config, { toolsRepo: TOOLS_REPO });
  const sentence = /^The Deck tools would not be started, because the way they are set to start looks wrong \(.+\)\. Nothing was pressed\.$/;
  assert.match(refused({ ...GOOD_SERVER, command: "bash" }), sentence);
  assert.match(refused({ ...GOOD_SERVER, command: "bash" }), /its command is "bash", not node/);
  assert.match(refused({ ...GOOD_SERVER, command: "C:/tools/node.exe" }), /not node/);
  assert.match(refused({ ...GOOD_SERVER, args: [] }), /0 arguments instead of just the script/);
  assert.match(refused({ ...GOOD_SERVER, args: ["--eval", "1", TOOLS_SCRIPT] }), /3 arguments/);
  assert.match(refused({ ...GOOD_SERVER, args: [path.join(os.tmpdir(), "elsewhere", "index.js")] }), /its script is .*elsewhere/);
  assert.match(refused({ ...GOOD_SERVER, args: [path.join(TOOLS_REPO, "mcp-server", "dist", "other.js")] }), /its script is/);
  assert.match(refused({ ...GOOD_SERVER, env: { ...GOOD_SERVER.env, NODE_OPTIONS: "--require evil.js" } }), /it sets NODE_OPTIONS/);
  assert.match(refused({ ...GOOD_SERVER, env: { PATH: "x", LD_PRELOAD: "y" } }), /it sets PATH, LD_PRELOAD/);
  assert.match(refused({ ...GOOD_SERVER, env: { ...GOOD_SERVER.env, DECKY_STUDIO_REPO: path.join(os.tmpdir(), "another-project") } }), /DECKY_STUDIO_REPO names/);
});

test("the real .mcp.json sets only the three allowed settings, on node, with the script of the project it names", () => {
  const real = readMcpServerConfig(path.resolve(__dirname, "..", ".mcp.json"), "decky-plugin-studio");
  assert.deepEqual(Object.keys(real.env).sort(), ["DEBUG_INGEST_PORT", "DECKY_STUDIO_REPO", "DECKY_STUDIO_WORKSPACE"]);
  assert.deepEqual([...ALLOWED_SERVER_ENV_KEYS].sort(), Object.keys(real.env).sort());
  assert.equal(checkToolsServerConfig(real, { toolsRepo: real.env.DECKY_STUDIO_REPO }), null);
  assert.equal(expectedToolsRepo({ BONSAI_DECKY_STUDIO_REPO: "d:/rig" }), "d:/rig");
  assert.equal(expectedToolsRepo({}), path.join(os.homedir(), "decky-plugin-studio"));
});

test("a night with a wrong start command refuses before any client is made, exits 2, and presses nothing", async () => {
  let made = 0;
  const report = await runOvernightSlice({
    nightSet: nightList(["w1"]),
    mcpConfig: { ...GOOD_SERVER, command: "bash" },
    toolsRepo: TOOLS_REPO,
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
    createClient: () => {
      made += 1;
      return stubClient(() => reply({ ok: true }));
    },
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
  });
  assert.equal(made, 0, "the tools server was never started");
  assert.equal(report.exitCode, 2);
  assert.match(report.json.refusal, /its command is "bash", not node/);
  assert.equal(report.json.started, false);
  assert.match(report.markdown, /Did not start: The Deck tools would not be started/);
});

test("a night with a good start command goes ahead", async () => {
  const client = stubClient(nightHandler());
  const report = await runOvernightSlice({
    nightSet: nightList(),
    mcpConfig: GOOD_SERVER,
    toolsRepo: TOOLS_REPO,
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
  });
  assert.equal(report.json.started, true);
  assert.equal(client.calls.length > 2, true);
});

test("the command line refuses a wrong start command or an extra environment setting: exit 2, a report that says why, nothing started", async () => {
  for (const [label, overrides, words] of [
    ["a command that is not node", { command: "bash" }, /not node/],
    ["an extra environment setting", { env: { NODE_OPTIONS: "--inspect" } }, /it sets NODE_OPTIONS/],
  ]) {
    const { dir, sentinelPath, envFor } = writeRepoLikeFolder({ serverOverrides: overrides });
    const workshop = makeTempDir("bonsai-badcmd-workshop-");
    const { code, output } = await captureConsole(() => runCli([], { repoRoot: dir, env: envFor(workshop) }));
    assert.equal(code, 2, label);
    assert.match(output, words, label);
    assert.equal(fs.existsSync(sentinelPath), false, `${label}: nothing was started`);
    const folder = path.join(workshop, "test-evidence");
    const reports = fs.readdirSync(folder).filter((f) => /^overnight-\d.*\.md$/.test(f));
    assert.equal(reports.length, 1, label);
    assert.match(fs.readFileSync(path.join(folder, reports[0]), "utf8"), /^Did not start/);
    assert.equal(fs.readFileSync(path.join(folder, "overnight-latest.md"), "utf8"), fs.readFileSync(path.join(folder, reports[0]), "utf8"));
    // and a dry run says the same without writing anything
    const dry = await captureConsole(() => runCli(["--dry-run"], { repoRoot: dir, env: envFor(makeTempDir("bonsai-badcmd-dry-")) }));
    assert.equal(dry.code, 2, label);
    assert.match(dry.output, /A real run would refuse to start them/);
  }
});

test("the exit codes of a whole night: 0 clean, 1 something to look at, 2 did not start, 3 broke", async () => {
  assert.equal((await runFakeNight({ walks: ["walkA"] })).report.exitCode, 0);
  assert.equal((await runFakeNight({ walks: ["walkA"], replay: DIFFERS })).report.exitCode, 1);
  assert.equal((await runFakeNight({ overrides: { deck_status: { ...GOOD_STATUS, lease: { owner: "x" } } } })).report.exitCode, 2);
  assert.equal((await runFakeNight({ overrides: { deck_deploy: { ok: false, reason: "no" } } })).report.exitCode, 3);
});

// ---------------------------------------------------------------------------
// The body: every tab on the night list, reached by name, pictured, looked at, swept and judged (lane N3)
// ---------------------------------------------------------------------------

// What the Deck knows and the script does not: the order of the tabs on the bar. (The script never writes a tab order
// down; it reads the bar's name, presses RB and reads again.) A made-up bar of six, longer than bonsAI's own, so that
// a tab can be five presses away.
const BAR_RING = ["Search", "bonsAI", "Ollama", "Settings", "Permissions", "About"];
const HIDDEN_SWEEP = {
  ...CLEAN_SWEEP,
  totals: { ...CLEAN_SWEEP.totals, stopsFocusedButNotVisible: 1 },
  notVisible: [{ index: 9, lane: 0, leg: 0, label: "Story spoilers: Hide spoilers until I tap on", verdict: "partial", visiblePercent: 55, coveredBy: null, clippedBy: "dock" }],
};

/**
 * A stub of the whole Deck for the body: a tab bar that moves one tab to the right on each RB press, a sweep and a
 * walk answer chosen by tab and by walk name, and a screenshot that writes a real file where it is told to.
 * `world`: { start, ring, sweeps: { <bar name>: answer or toolError }, replays: { <walk name>: answer }, barReadFails,
 * screenshot: "fail" | undefined }.
 */
function deckWithTabs(world = {}, { onCall = () => {} } = {}) {
  const ring = world.ring ?? BAR_RING;
  let at = ring.indexOf(world.start ?? "Search");
  const base = nightHandler();
  let reads = 0;
  return (name, args, n) => {
    onCall(name, args);
    if (name === "deck_checkReady" && world.ready) return reply(world.ready(++reads));
    if (name === "deck_readPage") return world.barReadFails ? toolError("the page would not answer") : reply(TAB_BAR(ring[at]));
    if (name === "deck_pressButton") {
      at = (at + 1) % ring.length;
      return reply({ ok: true, fidelity: "wire-sent" });
    }
    if (name === "deck_sweep") return world.sweeps?.[ring[at]] ?? reply(CLEAN_SWEEP);
    if (name === "deck_replayChecks") return world.replays?.[args.names?.[0]] ?? reply(MATCHED);
    if (name === "deck_captureScreenshot") {
      if (world.screenshot === "fail") return toolError("the screenshot tool refused: not the plugin's own screen");
      fs.mkdirSync(args.outDir, { recursive: true });
      const file = path.join(args.outDir, `DeckCapture_${n}_auto.png`);
      fs.writeFileSync(file, "png");
      return reply({ path: file, bytes: 3, mode: "auto", method: "gamescope" });
    }
    return base(name, args);
  };
}

/** Runs a night over the tabs given ([[tab, bar name], ...]) against deckWithTabs. */
async function runTabNight({ tabs = [["settings", "Settings"]], world, listOptions, lookCheck, stopper, buildCommit, walks = [], walkFiles, onCall } = {}) {
  const dir = makeTempDir("bonsai-tab-night-");
  const checksDir = path.join(dir, "checks");
  const evidenceDir = path.join(dir, "evidence");
  const allWalks = Object.values(listOptions?.walksOf ?? {}).flat();
  writeWalks(checksDir, [...walks, ...allWalks], walkFiles);
  const client = stubClient(deckWithTabs(world, { onCall }));
  const delays = [];
  const report = await runOvernightSlice({
    nightSet: tabsList(tabs, listOptions),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir,
    evidenceDir,
    noInstall: true,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async (ms) => {
      delays.push(ms);
    },
    lookCheck: lookCheck ?? (async () => ({ ran: true, findings: [] })),
    buildCommit: buildCommit ?? "abc1234",
    ...(stopper ? { stopper } : {}),
  });
  const calls = client.calls;
  return {
    report,
    client,
    calls,
    names: calls.map((c) => c.name),
    delays,
    dir,
    evidenceDir,
    presses: calls.filter((c) => c.name === "deck_pressButton"),
    sweeps: calls.filter((c) => c.name === "deck_sweep"),
    tab: (id) => report.json.tabs.find((t) => t.tab === id),
  };
}

test("each tab is reached by the name on the bar, with RB only, at most seven presses, whatever order the list is in", async () => {
  // The list's order is not the bar's order: the script knows no order, the bar tells it where it is.
  const night = await runTabNight({
    tabs: [
      ["about", "About"],
      ["search", "Search"],
      ["settings", "Settings"],
    ],
  });
  assert.equal(night.report.exitCode, 0);
  assert.equal(night.report.line, "Clean night: 3 tabs walked, nothing hidden, nothing moved.");
  assert.deepEqual([night.tab("about").presses, night.tab("search").presses, night.tab("settings").presses], [5, 1, 3]);
  assert.equal(night.presses.length, 9);
  for (const press of night.presses) assert.deepEqual(withoutDeadline(press.args), { buttons: ["RB"] }, "only RB, nothing else, no other option");
  const reads = night.calls.filter((c) => c.name === "deck_readPage");
  assert.equal(reads.length, 9 + 3, "one read before each press and one after the last, per tab");
  for (const read of reads) {
    assert.equal(read.args.expression, READ_TAB_BAR_EXPRESSION);
    assert.match(read.args.expression, /bonsai-tab-bar__name/);
  }
  assert.deepEqual(night.delays, Array(9).fill(1800), "the page is given a moment to settle after each press, and not otherwise");
  // each tab is swept after it is reached and before the next is begun
  const order = night.names.filter((n) => ["deck_pressButton", "deck_sweep"].includes(n));
  assert.deepEqual(order, [..."RRRRR".split("").map(() => "deck_pressButton"), "deck_sweep", "deck_pressButton", "deck_sweep", ..."RRR".split("").map(() => "deck_pressButton"), "deck_sweep"]);
});

test("a tab that never shows up gets exactly seven presses, is named as not reached, and the next tab still runs", async () => {
  const night = await runTabNight({
    tabs: [
      ["developer", "Developer"], // not on the bar: its switch is off
      ["settings", "Settings"],
    ],
  });
  const first = night.tab("developer");
  assert.equal(first.reached, false);
  assert.equal(first.presses, MAX_TAB_PRESSES);
  assert.match(first.reason, /^the tab bar still read "[A-Za-z]+" after 7 presses of RB$/);
  assert.equal(night.sweeps.length, 1, "no sweep, no picture and no walk was spent on a tab that was not reached");
  assert.equal(night.tab("settings").reached, true);
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.line, /^1 thing to look at: The Developer tab could not be reached/);
  assert.match(night.report.markdown, /## The Developer tab\nCould not reach this tab/);
  assert.match(night.report.markdown, /## The Settings tab\nReached the tab/);
});

test("a tab bar that cannot be read means the tab is not reached, nothing is pressed, and the night goes on to the next tab", async () => {
  const night = await runTabNight({ tabs: [["settings", "Settings"], ["about", "About"]], world: { barReadFails: true } });
  assert.equal(night.presses.length, 0, "nothing is pressed when the bar cannot be read");
  assert.equal(night.tab("settings").reached, false);
  assert.match(night.tab("settings").reason, /^the tab bar could not be read \(the page would not answer\)$/);
  assert.equal(night.tab("about").reached, false, "the next tab was still tried");
  assert.equal(night.report.exitCode, 1);
});

test("an RB press that fails ends that tab with the reason, and the next tab is still tried", async () => {
  const handler = deckWithTabs({});
  const client = stubClient((name, args, n) => (name === "deck_pressButton" ? toolError("the controller board did not answer") : handler(name, args, n)));
  const dir = makeTempDir("bonsai-press-fails-");
  const report = await runOvernightSlice({
    nightSet: tabsList([["about", "About"], ["search", "Search"]]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir: path.join(dir, "evidence"),
    noInstall: true,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    buildCommit: "abc1234",
  });
  const [about, search] = report.json.tabs;
  assert.equal(about.reached, false);
  assert.match(about.reason, /RB could not be pressed \(the controller board did not answer\)/);
  assert.equal(search.reached, true, "Search was already showing, so it needed no press");
  assert.equal(report.exitCode, 1);
});

test("the picture is saved under overnight-<stamp>/ in the evidence folder and named for the tab", async () => {
  const night = await runTabNight({ tabs: [["settings", "Settings"], ["about", "About"]], listOptions: { picture: true } });
  const shots = night.calls.filter((c) => c.name === "deck_captureScreenshot");
  assert.equal(shots.length, 2);
  const folder = path.join(night.evidenceDir, `overnight-${night.report.stamp}`);
  for (const shot of shots) assert.deepEqual(withoutDeadline(shot.args), { outDir: folder }, "the folder is the only option given");
  assert.deepEqual(night.tab("settings").picture, { ok: true, file: `overnight-${night.report.stamp}/settings.png` });
  assert.deepEqual(night.tab("about").picture.file, `overnight-${night.report.stamp}/about.png`);
  assert.deepEqual(fs.readdirSync(folder).sort(), ["about.png", "settings.png"]);
  assert.match(night.report.markdown, /Picture: overnight-.*settings\.png/);
  const none = await runTabNight({ listOptions: { picture: false } });
  assert.equal(none.names.includes("deck_captureScreenshot"), false, "no picture when the list says not to");
});

test("a picture that cannot be taken is a thing to look at with the reason, and the sweep still runs", async () => {
  const night = await runTabNight({ listOptions: { picture: true }, world: { screenshot: "fail" } });
  assert.equal(night.tab("settings").picture.ok, false);
  assert.match(night.tab("settings").picture.error, /refused: not the plugin's own screen/);
  assert.equal(night.sweeps.length, 1);
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.line, /no picture could be taken/);
});

test("the look check runs for each tab only when the list says so, and what it finds is something to look at", async () => {
  const asked = [];
  const finding = { rule: "text-does-not-fit", control: "Test connection", need: 140, have: 120 };
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"]],
    listOptions: { lookCheck: true },
    lookCheck: async (entry) => {
      asked.push(entry.tab);
      return entry.tab === "about" ? { ran: true, findings: [finding] } : { ran: true, findings: [] };
    },
  });
  assert.deepEqual(asked, ["settings", "about"]);
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.line, /About tab: look check: "Test connection": its words do not fit inside it/);
  assert.match(night.report.markdown, /The look check found 1 thing:/);
  const off = [];
  await runTabNight({ listOptions: { lookCheck: false }, lookCheck: async (e) => off.push(e.tab) });
  assert.deepEqual(off, [], "never run when the list says not to");
});

test("the look check's known findings are set aside by the night list: they do not count, and a new one still does", async () => {
  const doom = { label: "Doom 64: Retribution", kind: "touches-panel-edge", why: "a row that scrolls sideways", row: "P108E-NIGHT-RUN" };
  const edge = (control) => ({ rule: "touches-panel-edge", control, left: 260, right: -78 });
  const known = await runTabNight({
    listOptions: { lookCheck: true, knownLook: { settings: [doom] } },
    lookCheck: async () => ({ ran: true, findings: [edge("Doom 64: Retribution")] }),
  });
  assert.equal(known.report.exitCode, 0, "a known look finding is not a failure");
  assert.deepEqual(known.tab("settings").lookCheck.findings, []);
  assert.deepEqual(known.tab("settings").lookCheck.knownSeen, [doom]);
  assert.match(known.report.markdown, /Known, not counted: "Doom 64: Retribution"/);

  const fresh = await runTabNight({
    listOptions: { lookCheck: true, knownLook: { settings: [doom] } },
    lookCheck: async () => ({ ran: true, findings: [edge("Doom 64: Retribution"), edge("Something new")] }),
  });
  assert.equal(fresh.report.exitCode, 1);
  assert.match(fresh.report.line, /"Something new": it is pressed against the edge of the panel/);
  assert.doesNotMatch(fresh.report.line, /Doom/);

  const gone = await runTabNight({
    listOptions: { lookCheck: true, knownLook: { settings: [doom] } },
    lookCheck: async () => ({ ran: true, findings: [] }),
  });
  assert.equal(gone.report.exitCode, 0, "a known finding that has gone is good news, never a failure");
  assert.match(gone.report.markdown, /Good news: "Doom 64: Retribution"/);
});

test("a look check that cannot run, or throws, is a thing to look at, and the night goes on to the next tab", async () => {
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"]],
    listOptions: { lookCheck: true },
    lookCheck: async (entry) => {
      if (entry.tab === "settings") throw new Error("ssh fell over");
      return { ran: false, error: "no Deck address is set in .env" };
    },
  });
  assert.deepEqual(night.tab("settings").lookCheck, { ran: false, error: "ssh fell over" });
  assert.equal(night.tab("about").lookCheck.ran, false);
  assert.equal(night.sweeps.length, 2, "both tabs were still swept");
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.markdown, /The look check could not run: ssh fell over/);
  assert.match(night.report.markdown, /The look check could not run: no Deck address is set in \.env/);
});

test("the sweep is asked for with the list's own options, judged, and its full answer kept in a side file", async () => {
  const night = await runTabNight({ tabs: [["settings", "Settings"], ["about", "About"]] });
  assert.equal(night.sweeps.length, 2);
  for (const sweep of night.sweeps) {
    assert.deepEqual(withoutDeadline(sweep.args), { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2, writeEvidence: false });
    assert.ok(sweep.args.deadlineMs > 0 && sweep.args.deadlineMs <= 10 * 60_000);
  }
  const side = path.join(night.evidenceDir, `overnight-${night.report.stamp}-settings-sweep.json`);
  assert.equal(night.tab("settings").sweep.file, path.basename(side));
  const kept = JSON.parse(fs.readFileSync(side, "utf8"));
  assert.equal(kept.stops.length, CLEAN_SWEEP.stops.length, "the full answer, stops and all, is in the side file");
  assert.equal(kept.fidelity, "wire-sent");
  assert.ok(fs.existsSync(path.join(night.evidenceDir, `overnight-${night.report.stamp}-about-sweep.json`)));
  // the report keeps the judgement and the totals, not the reply
  const inReport = night.tab("settings").sweep;
  assert.equal(inReport.stopsVisited, 12);
  assert.equal(inReport.judgement.verdict, "clean");
  assert.equal("stops" in inReport, false);
  assert.doesNotMatch(JSON.stringify(night.report.json), /"selector"/, "no stop rows in the report record");
});

test("a stop a person could not see, not on the known list, is a finding named by its label; on the list it is not", async () => {
  const label = "Story spoilers: Hide spoilers until I tap on";
  const found = await runTabNight({ world: { sweeps: { Settings: reply(HIDDEN_SWEEP) } } });
  assert.equal(found.report.exitCode, 1);
  assert.match(found.report.line, /^1 thing to look at: Settings tab: "Story spoilers: Hide spoilers until I tap on" was half hidden/);
  assert.match(found.report.markdown, /- Found: "Story spoilers: Hide spoilers until I tap on" was half hidden/);

  const known = [{ label, verdict: "partial", why: "the dock covers it", row: "P86-SETTINGS-WALK" }];
  const knownRun = await runTabNight({ world: { sweeps: { Settings: reply(HIDDEN_SWEEP) } }, listOptions: { knownHidden: { settings: known } } });
  assert.equal(knownRun.report.exitCode, 0, "a known half-hidden stop is not a failure");
  assert.match(knownRun.report.markdown, /Known, still there: "Story spoilers: Hide spoilers until I tap on" is half hidden/);

  const gone = await runTabNight({ listOptions: { knownHidden: { settings: known } } });
  assert.equal(gone.report.exitCode, 0, "a known stop that has gone is good news, never a failure");
  assert.match(gone.report.markdown, /Good news: "Story spoilers: Hide spoilers until I tap on" was on the known list and is no longer hidden/);
});

test("a sweep that ran out of presses, was stopped, or threw is could-not-judge, never clean, and the next tab still runs", async () => {
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"], ["search", "Search"]],
    world: {
      sweeps: {
        Settings: reply({ ...CLEAN_SWEEP, ok: false, reason: "press budget of 80 exhausted before the pattern finished" }),
        About: toolError("the controller board did not answer"),
      },
    },
  });
  assert.equal(night.sweeps.length, 3, "every tab was swept");
  assert.equal(night.tab("settings").sweep.judgement.verdict, "could_not_judge");
  assert.match(night.tab("settings").sweep.judgement.reason, /press budget of 80 exhausted/);
  assert.equal(night.tab("about").sweep.judgement.verdict, "could_not_judge");
  assert.match(night.tab("about").sweep.judgement.reason, /controller board did not answer/);
  assert.equal(night.tab("search").sweep.judgement.verdict, "clean");
  assert.equal(night.report.exitCode, 1, "a night with a tab it could not judge is not clean");
  assert.match(night.report.line, /^2 things to look at: The Settings tab could not be judged/);
  // even a failed sweep leaves its answer in the side file for the morning
  assert.ok(fs.existsSync(path.join(night.evidenceDir, `overnight-${night.report.stamp}-about-sweep.json`)));
});

test("a saved walk is replayed on its own tab, by name, and a changed one is a thing to look at whichever build it was saved on", async () => {
  const now = reply({ checked: [{ name: "w-now", ok: false, buildHashMatch: true, summary: "1 difference(s)", messages: ["step 2: expected X, got Y"] }], errors: [], ok: false });
  const old = reply({ checked: [{ name: "w-old", ok: false, buildHashMatch: false, summary: "never verified against what is running now" }], errors: [], ok: false });
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"]],
    listOptions: { walksOf: { settings: ["w-now", "w-old", "w-fine"], about: ["w-about"] } },
    world: { replays: { "w-now": now, "w-old": old, "w-fine": reply(MATCHED), "w-about": reply(MATCHED) } },
  });
  const replays = night.calls.filter((c) => c.name === "deck_replayChecks");
  assert.deepEqual(replays.map((c) => withoutDeadline(c.args).names), [["w-now"], ["w-old"], ["w-fine"], ["w-about"]], "one call each, by name");
  assert.ok(replays.every((c) => c.args.checksDir.endsWith("checks") && c.args.only === undefined));
  // each walk runs on its own tab: Settings's three before About is even reached
  const between = night.names.slice(night.names.indexOf("deck_replayChecks"), night.names.lastIndexOf("deck_replayChecks"));
  assert.ok(between.includes("deck_pressButton"), "About was reached by pressing RB after the Settings walks");
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.line, /^2 things to look at: Walk "w-now" on the Settings tab differs from its saved copy \(saved on the build that is on the Deck/);
  assert.match(night.report.line, /Walk "w-old" on the Settings tab differs from its saved copy \(saved on an older build/);
  assert.match(night.report.markdown, /Saved walks: 1 matched, 2 changed/);
  assert.match(night.report.markdown, /\*\*w-old\*\*: changed from the saved walk.*older build/);
  const about = night.tab("about").walks;
  assert.deepEqual(about.matched.map((m) => m.name), ["w-about"]);
});

test("a walk whose replay could not run is could-not-run, not a difference, and the next walk goes on", async () => {
  const night = await runTabNight({
    listOptions: { walksOf: { settings: ["w1", "w2"] } },
    world: { replays: { w1: toolError("the bridge is not reachable"), w2: reply(MATCHED) } },
  });
  assert.deepEqual(night.tab("settings").walks.couldNotRun.map((c) => c.name), ["w1"]);
  assert.deepEqual(night.tab("settings").walks.matched.map((c) => c.name), ["w2"]);
  assert.equal(night.tab("settings").walks.changed.length, 0);
  assert.equal(night.report.exitCode, 1);
});

test("a walk refused by its own file is named in the report and the verdict, exit 1, and nothing is replayed for it", async () => {
  const night = await runTabNight({
    listOptions: { walksOf: { settings: ["w-sneaky", "w-fine"] } },
    walkFiles: { "w-sneaky": savedSequence("w-sneaky", ["DOWN", "A", "B"]) },
  });
  assert.deepEqual(night.calls.filter((c) => c.name === "deck_replayChecks").map((c) => c.args.names), [["w-fine"]]);
  assert.equal(night.report.exitCode, 1);
  assert.match(night.report.line, /Walk "w-sneaky" on the Settings tab could not run/);
  assert.match(night.report.markdown, /\*\*w-sneaky\*\*: refused, and not run/);
  assert.match(night.report.markdown, /its saved file presses A \(step 2\)/);
  assert.equal(night.report.json.refusedByFile[0].name, "w-sneaky");
  assert.equal(night.tab("settings").walks.matched.length, 1, "the honest walk beside it was still replayed");
});

test("a game that appears before a sweep means no sweep and no more presses, and the end steps still run", async () => {
  // Reads, with --no-install: 1 the start, 2 before opening bonsAI, 3 before reaching the first tab (it is already
  // showing, so no press), 4 before the sweep. A game shows up at the fourth.
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"]],
    world: { start: "Settings", ready: (n) => (n >= 4 ? READY_WITH("runningAppId", "fail") : GOOD_READY) },
  });
  assert.equal(night.names.includes("deck_sweep"), false, "no sweep started over a game");
  assert.equal(night.names.includes("deck_pressButton"), false, "no press after the game appeared");
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /^the night stopped before the sweep of the Settings tab: a game started running$/);
  assert.match(night.report.json.notReached.join(" | "), /the sweep of the Settings tab/);
  assert.match(night.report.json.notReached.join(" | "), /the About tab/, "the tab after it is listed as not reached too");
});

test("Ctrl-C during the first tab's sweep means the second tab is never started and the end steps still run", async () => {
  const w = watchedStopper();
  const night = await runTabNight({
    tabs: [["settings", "Settings"], ["about", "About"]],
    world: { start: "Settings" },
    stopper: w.stopper,
    onCall: (name) => name === "deck_sweep" && w.proc.emit("SIGINT"),
  });
  assert.equal(night.sweeps.length, 1);
  assert.equal(night.presses.length, 0);
  assert.equal(night.tab("about").notStarted, "stopped");
  assert.deepEqual(night.names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(night.report.exitCode, 3);
  assert.match(night.report.json.problems[0], /stopped by hand \(Ctrl-C\) before reaching the About tab/);
  assert.match(night.report.markdown, /## The About tab\nNot started: the night had already stopped\./);
  w.unwatch();
});

test("a night that runs out of time part way through a tab's presses stops pressing and still ends cleanly", async () => {
  const dir = makeTempDir("bonsai-clock-in-tab-");
  const base = Date.UTC(2026, 10, 23, 2, 0, 0);
  const handler = deckWithTabs({ start: "Search" });
  const client = stubClient(handler);
  // the clock moves ten seconds a call; a one-minute limit passes while About is still being reached
  const now = () => new Date(base + client.calls.length * 10_000);
  const report = await runOvernightSlice({
    nightSet: tabsList([["about", "About"]], { maxMinutes: 1 }),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir: path.join(dir, "evidence"),
    noInstall: true,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    buildCommit: "abc1234",
    now,
  });
  const names = client.calls.map((c) => c.name);
  assert.ok(names.filter((n) => n === "deck_pressButton").length < 5, "it did not press all the way to About");
  assert.equal(names.includes("deck_sweep"), false);
  assert.deepEqual(names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"]);
  assert.equal(report.exitCode, 3);
  assert.match(report.json.problems.at(-1), /time limit passed with 1 step not reached/);
  assert.equal(report.json.tabs[0].notStarted, "time");
});

test("the build's short commit and whether it was installed are in the report", async () => {
  const dir = makeTempDir("bonsai-build-note-");
  const client = stubClient(deckWithTabs({}));
  const base = {
    nightSet: tabsList([["settings", "Settings"]]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir: path.join(dir, "evidence"),
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    buildCommit: "c3494c3",
  };
  const installed = await runOvernightSlice({ ...base, noInstall: false });
  assert.deepEqual(installed.json.build, { commit: "c3494c3", installed: true });
  assert.match(installed.markdown, /Build: c3494c3, installed on the Deck at the start of the night\./);
  const kept = await runOvernightSlice({ ...base, noInstall: true });
  assert.deepEqual(kept.json.build, { commit: "c3494c3", installed: false });
  assert.match(kept.markdown, /Build: c3494c3, not installed by this run\. The run was started with --no-install/);
});

test("getBuildCommit reads the short hash of a repo, notes uncommitted changes, and gives null where there is no repo", () => {
  const says = (out) => (_cmd, args) => ({ status: 0, stdout: args.includes("rev-parse") ? "c3494c3d3\n" : out });
  assert.equal(getBuildCommit("x", says("")), "c3494c3d3");
  assert.equal(getBuildCommit("x", says(" M scripts/a.mjs\n")), "c3494c3d3 (with changes not yet committed)");
  assert.equal(getBuildCommit("x", () => ({ status: 128, stdout: "" })), null);
  assert.equal(getBuildCommit("x", () => ({ status: 0, stdout: "not a hash" })), null);
  assert.equal(getBuildCommit("x", () => { throw new Error("no git"); }), null);
  assert.equal(getBuildCommit(os.tmpdir()), null, "a plain folder has no commit");
});

// ---------------------------------------------------------------------------
// The look check over SSH: what is run, and what is never put into the command
// ---------------------------------------------------------------------------

function lookFixture({ env, envFile } = {}) {
  const dir = makeTempDir("bonsai-look-");
  fs.mkdirSync(path.join(dir, "scripts"), { recursive: true });
  fs.writeFileSync(path.join(dir, "scripts", "probe_deck_ui_look.py"), "print('look script')\n");
  if (envFile !== undefined) fs.writeFileSync(path.join(dir, ".env"), envFile);
  return { dir, env: env ?? {} };
}
function fakeSsh(result) {
  const calls = [];
  const spawn = (command, args, options) => {
    calls.push({ command, args, options });
    return typeof result === "function" ? result(command, args, options) : result;
  };
  return { spawn, calls };
}

test("the look check runs ssh with the address and one fixed remote command, the script on stdin, and no shell", () => {
  const { dir } = lookFixture({ envFile: "DECK_USER=deck\nDECK_IP=192.168.86.52\n" });
  const ssh = fakeSsh({ status: 0, stdout: JSON.stringify({ tab: "Settings", panel: 300, screenHeight: 800, findings: [] }) + "\n", stderr: "" });
  const out = runLookCheck({ repoRoot: dir, env: {}, spawn: ssh.spawn });
  assert.deepEqual(out, { ran: true, findings: [], tabSeen: "Settings" });
  assert.equal(ssh.calls.length, 1);
  const [call] = ssh.calls;
  assert.equal(call.command, "ssh");
  assert.deepEqual(call.args, ["deck@192.168.86.52", "python3 - --json"], "nothing between ssh and the address, and a fixed remote command");
  assert.equal(LOOK_CHECK_REMOTE_COMMAND, "python3 - --json");
  assert.equal(call.options.input, "print('look script')\n", "the look script is handed over on standard input");
  assert.notEqual(call.options.shell, true, "no shell is started on this PC");
  assert.ok(call.options.timeout > 0);
});

test("the look check takes the Deck's address the way the shell scripts do: .env first, then the environment", () => {
  const fromEnvFile = lookFixture({ envFile: `# the Deck${"\n"}export DECK_USER="deck"${"\n"}DECK_IP='10.0.0.7'${"\n"}`, env: { DECK_IP: "1.1.1.1", DECK_USER: "someone" } });
  assert.deepEqual(readDeckAddress({ repoRoot: fromEnvFile.dir, env: fromEnvFile.env }), { user: "deck", host: "10.0.0.7" }, ".env wins, as in deck-remote-common.sh");
  const fromEnv = lookFixture({ env: { DECK_IP: "deck.local", DECK_USER: "deck" } });
  assert.deepEqual(readDeckAddress({ repoRoot: fromEnv.dir, env: fromEnv.env }), { user: "deck", host: "deck.local" });
  const neither = lookFixture();
  assert.match(readDeckAddress({ repoRoot: neither.dir, env: {} }).problem, /DECK_USER and DECK_IP are not set in \.env/);
});

test("the look check refuses an address or user name that is anything but a plain one, and starts no ssh", () => {
  const bad = [
    ["a semicolon and a command", { DECK_USER: "deck", DECK_IP: "1.2.3.4; rm -rf ~" }, /not a plain address/],
    ["a space", { DECK_USER: "deck", DECK_IP: "1.2.3.4 -oProxyCommand=x" }, /not a plain address/],
    ["a leading dash on the address", { DECK_USER: "deck", DECK_IP: "-oProxyCommand=x" }, /not a plain address/],
    ["a quote", { DECK_USER: "deck", DECK_IP: "1.2.3.4'" }, /not a plain address/],
    ["a backtick", { DECK_USER: "deck", DECK_IP: "`id`" }, /not a plain address/],
    ["a leading dash on the user", { DECK_USER: "-oProxyCommand=x", DECK_IP: "1.2.3.4" }, /not a plain user name/],
    ["an at sign in the user", { DECK_USER: "a@b", DECK_IP: "1.2.3.4" }, /not a plain user name/],
  ];
  for (const [label, env, words] of bad) {
    const { dir } = lookFixture();
    const ssh = fakeSsh({ status: 0, stdout: "{}" });
    const out = runLookCheck({ repoRoot: dir, env, spawn: ssh.spawn });
    assert.equal(out.ran, false, label);
    assert.match(out.error, words, label);
    assert.equal(ssh.calls.length, 0, `${label}: ssh was never started`);
  }
});

test("the look check reads exit 1 with findings as findings, and says plainly when it could not run", () => {
  const { dir } = lookFixture({ envFile: "DECK_USER=deck\nDECK_IP=10.0.0.5\n" });
  const found = { tab: "About", findings: [{ rule: "light-button", control: "Open" }] };
  assert.deepEqual(runLookCheck({ repoRoot: dir, env: {}, spawn: fakeSsh({ status: 1, stdout: JSON.stringify(found), stderr: "" }).spawn }), { ran: true, findings: found.findings, tabSeen: "About" });
  const cases = [
    ["ssh could not start", { error: new Error("spawn ssh ENOENT") }, /could not be reached over SSH/],
    ["ssh failed", { status: 255, stdout: "", stderr: "Connection timed out\n" }, /did not run on the Deck \(Connection timed out\)/],
    ["the panel is not open", { status: 1, stdout: JSON.stringify({ error: "bonsAI panel is not open" }), stderr: "" }, /could not read the panel \(bonsAI panel is not open\)/],
    ["the answer is not JSON", { status: 0, stdout: "hello", stderr: "" }, /answer could not be read/],
    ["no answer", { status: 0, stdout: "", stderr: "" }, /answer could not be read/],
  ];
  for (const [label, result, words] of cases) {
    const out = runLookCheck({ repoRoot: dir, env: {}, spawn: fakeSsh(result).spawn });
    assert.equal(out.ran, false, label);
    assert.match(out.error, words, label);
  }
  const missing = lookFixture({ envFile: "DECK_USER=deck\nDECK_IP=10.0.0.5\n" });
  fs.rmSync(path.join(missing.dir, "scripts", "probe_deck_ui_look.py"));
  assert.match(runLookCheck({ repoRoot: missing.dir, env: {}, spawn: fakeSsh({}).spawn }).error, /look check script could not be read/);
});

// ---------------------------------------------------------------------------
// The whole command line, against the fake server: the report files and their names
// ---------------------------------------------------------------------------

test("the command writes the stamped page, the full record and overnight-latest.md, with the pictures and sweep answers beside them", async () => {
  const { dir, envFor } = writeRepoLikeFolder({ fakeTools: true });
  const workshop = makeTempDir("bonsai-e2e-workshop-");
  // last night's page is already there; this night's report must replace it
  fs.mkdirSync(path.join(workshop, "test-evidence"), { recursive: true });
  fs.writeFileSync(path.join(workshop, "test-evidence", "overnight-latest.md"), STALE_PAGE + "last night");
  const logPath = path.join(dir, "log.jsonl");
  const configPath = path.join(dir, "fake-config.json");
  const picture = path.join(dir, "shot.png");
  fs.writeFileSync(picture, "png");
  const rules = Object.entries(GOOD).map(([name, result]) => ({ name, result }));
  rules.push({ name: "deck_captureScreenshot", result: { path: picture } });
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules }));
  fs.writeFileSync(
    path.join(dir, "scripts", "deck_nightly_set.json"),
    JSON.stringify({
      formatVersion: 1,
      maxMinutes: 45,
      tabs: [{ tab: "settings", barName: "Settings", sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 }, knownHidden: [], lookCheck: false, picture: true, walks: [] }],
    })
  );
  const saved = { FAKE_MCP_CONFIG: process.env.FAKE_MCP_CONFIG, FAKE_MCP_LOG: process.env.FAKE_MCP_LOG };
  process.env.FAKE_MCP_CONFIG = configPath;
  process.env.FAKE_MCP_LOG = logPath;
  let ran;
  try {
    ran = await captureConsole(() => runCli(["--no-install"], { repoRoot: dir, env: envFor(workshop), proc: new EventEmitter() }));
  } finally {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
  assert.equal(ran.code, 0, ran.output + ran.errors);
  const folder = path.join(workshop, "test-evidence");
  const files = fs.readdirSync(folder).sort();
  const stamped = files.filter((f) => /^overnight-\d{4}-\d{2}-\d{2}-\d{6}\.(md|json)$/.test(f));
  assert.equal(stamped.length, 2, files.join(", "));
  assert.ok(files.includes("overnight-latest.md"));
  const md = stamped.find((f) => f.endsWith(".md"));
  const stamp = md.slice("overnight-".length, -".md".length);
  assert.equal(fs.readFileSync(path.join(folder, "overnight-latest.md"), "utf8"), fs.readFileSync(path.join(folder, md), "utf8"));
  assert.match(fs.readFileSync(path.join(folder, md), "utf8"), /^Clean night: 1 tab walked, nothing hidden, nothing moved\./);
  assert.doesNotMatch(fs.readFileSync(path.join(folder, "overnight-latest.md"), "utf8"), /not finished|last night/, "the finished report replaced the not-finished page");
  assert.ok(fs.existsSync(path.join(folder, `overnight-${stamp}-settings-sweep.json`)), "the sweep's full answer");
  const record = JSON.parse(fs.readFileSync(path.join(folder, stamped.find((f) => f.endsWith(".json"))), "utf8"));
  assert.equal(record.tabs[0].picture.ok, true, "the picture was taken and named for the tab");
  // the fake server answers with a file outside the night's own folder, so the picture keeps the name it came with
  assert.match(record.tabs[0].picture.file, /^overnight-.*\/shot\.png$/);
  assert.deepEqual(record.build.installed, false);
  assert.match(ran.output, /Latest copy: .*overnight-latest\.md/);
  const log = readLog(logPath);
  assert.ok(log.some((e) => e.name === "deck_readPage") && log.some((e) => e.name === "deck_sweep"));
  assert.ok(log.filter((e) => e.name === "deck_pressButton").every((e) => e.args.buttons.length === 1 && e.args.buttons[0] === "RB"));
});

// ---------------------------------------------------------------------------
// A tab's id becomes part of a file name: only a plain name is allowed, and every output path is checked again
// ---------------------------------------------------------------------------

test("a tab id must be a plain name: letters, digits, dashes and underscores, up to 41 characters", () => {
  const listOf = (...ids) => ({ tabs: ids.map((tab) => ({ tab })) });
  for (const id of ["search", "main", "settings", "About", "a", "7zip", "a-b_c", "x".repeat(41)]) {
    assert.equal(checkTabIds(listOf(id)), null, `"${id}" is a plain name`);
    assert.ok(TAB_ID_PATTERN.test(id));
  }
  const bad = ["../../x", "..", "a/b", "a\\b", ".hidden", "-lead", "_lead", "", " x", "x ", "a.b", "a b", "a:b", "C:x", "x".repeat(42), "tab\n", "é"];
  for (const id of bad) {
    const sentence = checkTabIds(listOf("settings", id));
    assert.match(sentence, /^The night list has a tab called ".*", which is not a plain tab name .*Nothing was pressed\.$/, JSON.stringify(id));
  }
  assert.match(checkTabIds({ tabs: [{ tab: 42 }] }), /not a plain tab name/, "a tab id that is not text");
  assert.match(checkTabIds(listOf("x".repeat(500) + "/")), /^.{0,260}$/, "a very long id does not flood the message");
});

test("a night list with a tab id that could steer a file refuses before the tools are even started, and presses nothing", async () => {
  for (const id of ["../../x", "..\\..\\x", "a/b", "C:evil"]) {
    let made = 0;
    const dir = makeTempDir("bonsai-badtab-");
    const report = await runOvernightSlice({
      nightSet: tabsList([[id, "Settings"]]),
      mcpConfig: { command: "x", args: [], env: {} },
      repoRoot: dir,
      checksDir: path.join(dir, "checks"),
      evidenceDir: path.join(dir, "evidence"),
      createClient: () => {
        made += 1;
        return stubClient(() => reply({ ok: true }));
      },
      pythonCommand: process.execPath,
      verifyArgs: ["-e", "process.exit(0)"],
    });
    assert.equal(made, 0, `${id}: the tools server was never started`);
    assert.equal(report.exitCode, 2);
    assert.equal(report.json.started, false);
    assert.match(report.json.refusal, /not a plain tab name/);
    assert.match(report.markdown.split("\n")[0], /^Did not start: The night list has a tab called/);
    assert.equal(fs.existsSync(path.join(dir, "evidence")), false, "nothing was written");
  }
  // a plain list still goes ahead
  const ok = await runTabNight({ tabs: [["settings", "Settings"]] });
  assert.equal(ok.report.exitCode, 0);
});

test("--dry-run says a bad tab id would be refused, and exits 2", async () => {
  const { dir, envFor } = writeRepoLikeFolder();
  const list = JSON.parse(fs.readFileSync(path.join(dir, "scripts", "deck_nightly_set.json"), "utf8"));
  list.tabs[0].tab = "../../x";
  fs.writeFileSync(path.join(dir, "scripts", "deck_nightly_set.json"), JSON.stringify(list));
  const { code, output } = await captureConsole(() => runCli(["--dry-run"], { repoRoot: dir, env: envFor(makeTempDir("bonsai-badtab-dry-")) }));
  assert.equal(code, 2);
  assert.match(output, /A real run would refuse to start: The night list has a tab called/);
});

test("isInsideFolder says yes only for a path strictly inside the folder", () => {
  const root = path.join(os.tmpdir(), "evidence-root");
  assert.equal(isInsideFolder(root, path.join(root, "a.json")), true);
  assert.equal(isInsideFolder(root, path.join(root, "sub", "a.json")), true);
  assert.equal(isInsideFolder(root, path.join(root, "..", "a.json")), false);
  assert.equal(isInsideFolder(root, path.join(root, "x", "..", "..", "a.json")), false);
  assert.equal(isInsideFolder(root, root), false, "the folder itself is not a file inside it");
  assert.equal(isInsideFolder(root, path.join(os.tmpdir(), "evidence-root-other", "a.json")), false, "a sibling that shares the folder's name as a prefix");
  assert.equal(isInsideFolder(root, path.join(os.tmpdir(), "elsewhere", "a.json")), false);
});

test("even if a bad tab id got past the list check, no sweep file or picture name lands outside the evidence folder", async () => {
  const base = makeTempDir("bonsai-guard-");
  const evidenceDir = path.join(base, "deep", "er", "evidence");
  const evil = "../../../escape";
  const client = stubClient(deckWithTabs({ start: "Settings" }));
  const entry = { tab: evil, barName: "Settings", sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 }, knownHidden: [], lookCheck: false, picture: true, walks: [] };
  const body = await walkTabs({
    call: makeFencedCall(client),
    mayStartStep: async () => ({ ok: true }),
    remainingMs: () => 60 * 60_000,
    sleep: async () => {},
    nightSet: { tabs: [entry] },
    checksDir: path.join(base, "checks"),
    evidenceDir,
    stamp: "2026-11-23-020000",
    lookCheck: async () => ({ ran: true, findings: [] }),
    body: { tabs: [], notReached: [] },
  });
  const result = body.tabs[0];
  assert.equal(result.sweep.file, undefined, "the sweep's answer was not written anywhere");
  assert.equal(result.picture.ok, true, "the picture itself was still taken");
  const found = [];
  const walk = (folder) => {
    for (const e of fs.readdirSync(folder, { withFileTypes: true })) {
      const full = path.join(folder, e.name);
      if (e.isDirectory()) walk(full);
      else found.push(full);
    }
  };
  walk(base);
  assert.deepEqual(found.filter((f) => /escape/.test(path.relative(base, f))), [], "nothing named for the bad id exists anywhere");
  assert.ok(found.every((f) => isInsideFolder(evidenceDir, f)), "every file written is inside the evidence folder");
  assert.equal(found.length, 1, "only the picture, under its own name");
});

// ---------------------------------------------------------------------------
// overnight-latest.md never keeps the night before's page once a night has started
// ---------------------------------------------------------------------------

const STALE_PAGE = "Clean night: 6 tabs walked, nothing hidden, nothing moved.\n";

/** An evidence folder that already holds last night's overnight-latest.md. */
function evidenceWithStalePage() {
  const evidenceDir = path.join(makeTempDir("bonsai-stale-"), "evidence");
  fs.mkdirSync(evidenceDir, { recursive: true });
  fs.writeFileSync(path.join(evidenceDir, "overnight-latest.md"), STALE_PAGE);
  return { evidenceDir, latest: path.join(evidenceDir, "overnight-latest.md") };
}

test("writeNotFinishedNote overwrites overnight-latest.md with one plain line", () => {
  const { evidenceDir, latest } = evidenceWithStalePage();
  const returned = writeNotFinishedNote(evidenceDir, new Date(2026, 10, 23, 2, 5, 0));
  assert.equal(returned, latest);
  assert.equal(
    fs.readFileSync(latest, "utf8"),
    "Night started at 2026-11-23 02:05, not finished. The Deck may still hold the awake lock and changed settings.\n"
  );
  const fresh = path.join(makeTempDir("bonsai-stale-new-"), "not", "yet", "there");
  assert.ok(fs.existsSync(writeNotFinishedNote(fresh, new Date())), "a folder that does not exist yet is made");
});

test("the page that says not finished is in place before the night's first step, and the last night's page is gone", async () => {
  const { evidenceDir, latest } = evidenceWithStalePage();
  const seen = {};
  const dir = makeTempDir("bonsai-first-step-");
  const handler = nightHandler({
    onCall: (name) => {
      // each Deck step records what overnight-latest.md said at the moment it was called
      if (["deck_holdAwake", "deck_snapshotSettings", "deck_deploy", "deck_openPlugin"].includes(name)) seen[name] = fs.readFileSync(latest, "utf8");
    },
  });
  const client = stubClient(handler);
  const report = await runOvernightSlice({
    nightSet: tabsList([["settings", "Settings"]]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    buildCommit: "abc1234",
    now: () => new Date(2026, 10, 23, 2, 0, 0),
  });
  assert.deepEqual(Object.keys(seen), ["deck_holdAwake", "deck_snapshotSettings", "deck_deploy", "deck_openPlugin"]);
  for (const [step, text] of Object.entries(seen)) {
    assert.match(text, /^Night started at 2026-11-23 02:00, not finished\. The Deck may still hold the awake lock and changed settings\.\n$/, step);
    assert.doesNotMatch(text, /Clean night/, `${step}: last night's page is already gone`);
  }
  // the slice itself returns the real report; writing it over the note is the command line's job
  assert.equal(report.exitCode, 0);
  assert.match(fs.readFileSync(latest, "utf8"), /not finished/);
});

test("a night that dies after it started, before its report was written, leaves a page that says not finished", async () => {
  const { evidenceDir, latest } = evidenceWithStalePage();
  const dir = makeTempDir("bonsai-crash-");
  let crashNow = false;
  const client = stubClient(nightHandler({ onCall: (name) => name === "deck_restorePowerSettings" && (crashNow = true) }));
  await assert.rejects(
    () =>
      runOvernightSlice({
        nightSet: tabsList([["settings", "Settings"]]),
        mcpConfig: { command: "x", args: [], env: {} },
        repoRoot: dir,
        checksDir: path.join(dir, "checks"),
        evidenceDir,
        createClient: () => client,
        pythonCommand: process.execPath,
        verifyArgs: ["-e", "process.exit(0)"],
        sleep: async () => {},
        buildCommit: "abc1234",
        // the program dies while the report is being built, after every Deck step is over
        now: () => {
          if (crashNow) throw new Error("the process died");
          return new Date(2026, 10, 23, 2, 0, 0);
        },
      }),
    /the process died/
  );
  const page = fs.readFileSync(latest, "utf8");
  assert.match(page, /^Night started at 2026-11-23 02:00, not finished\./);
  assert.doesNotMatch(page, /Clean night/);
});

test("a start that is refused leaves the folder alone: its own did-not-start page is the command's to write", async () => {
  const { evidenceDir, latest } = evidenceWithStalePage();
  const dir = makeTempDir("bonsai-refused-keep-");
  const client = stubClient(nightHandler({ ready: () => READY_WITH("runningAppId", "fail") }));
  const report = await runOvernightSlice({
    nightSet: tabsList([["settings", "Settings"]]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir,
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
  });
  assert.equal(report.exitCode, 2);
  assert.equal(fs.readFileSync(latest, "utf8"), STALE_PAGE, "nothing was written by a refused start");
});

test("a report folder that cannot be written means the night does not start, and nothing is pressed", async () => {
  const dir = makeTempDir("bonsai-nowrite-");
  const blocker = path.join(dir, "a-file-not-a-folder");
  fs.writeFileSync(blocker, "x");
  const client = stubClient(nightHandler());
  const report = await runOvernightSlice({
    nightSet: tabsList([["settings", "Settings"]]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    evidenceDir: path.join(blocker, "evidence"),
    createClient: () => client,
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
  });
  assert.equal(report.exitCode, 2);
  assert.match(report.json.refusal, /^The folder for the morning report could not be written to \(.+\), so the night did not start\. Nothing was pressed\.$/);
  assert.deepEqual(client.calls.map((c) => c.name), READS, "only the two reading calls were made");
});

test("the CLI script itself runs standalone (smoke test via node --check)", () => {
  // Confirms the file is syntactically valid ESM the way `node scripts/deck_overnight_run.mjs`
  // would load it, without actually starting anything.
  execFileSync(process.execPath, ["--check", path.join(__dirname, "deck_overnight_run.mjs")]);
});
