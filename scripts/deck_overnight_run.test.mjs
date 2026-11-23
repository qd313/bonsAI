// Tests for the night command: the first slice (plan 70, row 13 / helper N) and its safe start, fence,
// time limit and clean end (plan 108e, lane N1).
// Run with:  node --test scripts/deck_overnight_run.test.mjs
//
// Not wired into `npm test` (vitest only collects src/**/*.test.{ts,tsx}) or
// `npm run test:py` (Python only) -- there is no existing runner for a
// script under scripts/, so this uses Node's own built-in test runner
// instead of adding a new dependency or touching either config file (neither
// is in this helper's file list). See the report for the exact command.
//
// Nothing here touches the Deck. The night is run against scripts/testFixtures/fakeMcpServer.mjs, which
// writes every tool call it receives to a log file, and (where a test needs a step to fail the first time
// and work the second) against a small stub client handed to the run.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

import {
  readMcpServerConfig,
  listCheckFiles,
  classifyReplayOutcome,
  runPythonQuickCheck,
  formatTimestampLabel,
  buildReport,
  writeReport,
  runOvernightSlice,
  NIGHT_TOOLS,
  NIGHT_TOOL_DEADLINES_MS,
  FenceError,
  makeFencedCall,
  REFUSALS,
  READY_DECLARATION,
  mayIStart,
} from "./lib/deckOvernightRun.mjs";
import { checkNightlySet } from "./lib/deckNightlySet.mjs";
import { main as runCli } from "./deck_overnight_run.mjs";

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
// runPythonQuickCheck / formatTimestampLabel / buildReport / writeReport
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

// A finished night's steps, as buildReport reads them (changed on purpose for plan 108e lane N1: the
// verdict line comes first, and the steps are the bracket's: awake, settings, install, open, put back).
function sampleSteps(overrides = {}) {
  return {
    started: true,
    refusal: null,
    holdAwake: { ok: true },
    snapshot: { ok: true },
    install: { ok: true },
    open: { ok: true },
    body: {
      replays: [
        { tab: "settings", name: "walkA", status: "matched", detail: "no diff" },
        { tab: "settings", name: "walkB", status: "differences", detail: "1 difference(s)" },
        { tab: "settings", name: "walkC", status: "could_not_run", reason: "the bridge is not reachable" },
      ],
      skipped: [{ tab: "settings", name: "walkD", reason: "skipped by rule: it presses A or B" }],
      notReached: [],
    },
    notReached: [],
    problems: [],
    putBack: { settings: { ok: true }, lock: { ok: true } },
    ...overrides,
  };
}

test("buildReport's markdown opens with the verdict line and names each walk's outcome in plain words", () => {
  const { markdown, json } = buildReport({
    startedAt: new Date(2026, 0, 1, 0, 0, 0),
    finishedAt: new Date(2026, 0, 1, 0, 5, 0),
    mcpConfig: { command: "node", args: ["server.js"] },
    steps: sampleSteps(),
    quickCheck: { ok: true, command: "python scripts/verify.py --quick" },
    night: { exitCode: 1, verdict: "findings", line: "2 things to look at: A; B." },
    maxMinutes: 45,
  });
  const lines = markdown.split("\n");
  assert.equal(lines[2], "2 things to look at: A; B.", "the verdict is the first thing after the title");
  assert.match(markdown, /walkA.*matched/s);
  assert.match(markdown, /walkB.*showed differences/s);
  assert.match(markdown, /walkC.*could not run.*bridge is not reachable/s);
  assert.match(markdown, /walkD.*skipped by rule/s);
  assert.match(markdown, /never verified|working as designed|not a failure by itself/);
  assert.equal(json.started, true);
  assert.equal(json.exitCode, 1);
  assert.doesNotMatch(markdown, /deck_|undefined|null/, "plain words: no tool names, no field names");
});

test("buildReport for a night that never started says why and that nothing was pressed", () => {
  const { markdown, json } = buildReport({
    startedAt: new Date(),
    finishedAt: new Date(),
    mcpConfig: { command: "node", args: [] },
    steps: { started: false, refusal: REFUSALS.gameRunning, body: { replays: [], skipped: [], notReached: [] }, notReached: [] },
    quickCheck: { ok: false, skipped: true, command: "python scripts/verify.py --quick" },
    night: { exitCode: 2, verdict: "did_not_start", line: `Did not start: ${REFUSALS.gameRunning}` },
    maxMinutes: 45,
  });
  assert.match(markdown, /Did not start: A game is running/);
  assert.match(markdown, /Nothing was held, saved, installed or pressed/);
  assert.equal(json.started, false);
  assert.equal(json.refusal, REFUSALS.gameRunning);
});

test("writeReport writes a .json and a matching .md, named by the given timestamp label", () => {
  const dir = makeTempDir("bonsai-report-");
  const report = buildReport({
    startedAt: new Date(),
    finishedAt: new Date(),
    mcpConfig: { command: "node", args: [] },
    steps: sampleSteps({ body: { replays: [], skipped: [], notReached: [] } }),
    quickCheck: { ok: true, command: "python scripts/verify.py --quick" },
    night: { exitCode: 0, verdict: "clean", line: "Clean night: 0 tabs walked, nothing hidden, nothing moved." },
    maxMinutes: 45,
  });
  const { jsonPath, mdPath } = writeReport(dir, report, "2026-09-26-010203");
  assert.equal(jsonPath, path.join(dir, "overnight-2026-09-26-010203.json"));
  assert.equal(mdPath, path.join(dir, "overnight-2026-09-26-010203.md"));
  assert.equal(JSON.parse(fs.readFileSync(jsonPath, "utf8")).deckTools.command, "node");
  assert.match(fs.readFileSync(mdPath, "utf8"), /Overnight test run/);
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

test("the fence lists exactly nine tools, with no game tool, no reload, no press and nothing for the safety stop", () => {
  assert.deepEqual(
    [...NIGHT_TOOLS].sort(),
    [
      "deck_checkReady",
      "deck_deploy",
      "deck_holdAwake",
      "deck_openPlugin",
      "deck_replayChecks",
      "deck_restorePowerSettings",
      "deck_restoreSettings",
      "deck_snapshotSettings",
      "deck_status",
    ]
  );
  for (const forbidden of ["deck_launchGame", "deck_exitGame", "deck_reloadPlugin", "deck_stopAutomation", "deck_pressButton", "deck_sleepAndWake"]) {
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
  for (const name of ["deck_reloadPlugin", "deck_launchGame", "deck_exitGame", "deck_stopAutomation", "deck_pressButton", "not_a_tool"]) {
    await assert.rejects(() => call(name, {}), (err) => err instanceof FenceError && err.message.includes(name));
  }
  assert.equal(client.calls.length, 0, "nothing reached the tools server");
  await call("deck_status", {});
  assert.equal(client.calls.length, 1);
  assert.equal(typeof client.calls[0].args.deadlineMs, "number", "every call carries a deadline");
  assert.ok(client.calls[0].timeoutMs > client.calls[0].args.deadlineMs, "the client waits a little longer than the tool's own deadline");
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
const GOOD = {
  deck_status: GOOD_STATUS,
  deck_checkReady: GOOD_READY,
  deck_holdAwake: { ok: true, held: true },
  deck_snapshotSettings: { ok: true },
  deck_deploy: { ok: true },
  deck_openPlugin: { ok: true },
  deck_restoreSettings: { ok: true },
  deck_restorePowerSettings: { ok: true },
};
const MATCHED = { checked: [{ name: "any", ok: true, buildHashMatch: true, summary: "1/1 check(s) passed" }], errors: [], ok: true };
const DIFFERS = { checked: [{ name: "any", ok: false, buildHashMatch: true, summary: "1 difference(s)", messages: ["step 2: expected X, got Y"] }], errors: [], ok: false };

function nightList(walkNames = [], { maxMinutes = 45, pressesOf = {} } = {}) {
  return checkNightlySet({
    formatVersion: 1,
    maxMinutes,
    tabs: [
      {
        tab: "settings",
        barName: "Settings",
        sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 },
        knownHidden: [],
        lookCheck: true,
        picture: true,
        walks: walkNames.map((name) => ({ name, presses: pressesOf[name] ?? "directions-only" })),
      },
    ],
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

/**
 * Runs a whole night against the fake server. `overrides` replaces a tool's answer ({ throw: "text" } makes it
 * fail); `replay` is the answer to every replay. Returns the report, the server's call log, and a few helpers.
 */
async function runFakeNight({ walks = [], overrides = {}, replay = MATCHED, noInstall = false, extra = {}, listOptions } = {}) {
  const dir = makeTempDir("bonsai-night-");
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
    assert.ok(night.report.markdown.split("\n")[2].startsWith("Did not start: "), "the verdict line leads the report");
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

test("the bracket runs in order: ask, hold awake, save settings, install, open, walks, put back, let go", async () => {
  const night = await runFakeNight({ walks: ["walkA", "walkB"] });
  assert.deepEqual(night.names, [
    "deck_status",
    "deck_checkReady",
    "deck_holdAwake",
    "deck_snapshotSettings",
    "deck_deploy",
    "deck_openPlugin",
    "deck_replayChecks",
    "deck_replayChecks",
    "deck_restoreSettings",
    "deck_restorePowerSettings",
  ]);
  const [, , hold, snapshot, , , walk1, walk2] = night.log;
  assert.equal(hold.args.ttlMinutes, 55, "the lock is the time limit plus ten minutes, never 120");
  assert.equal(hold.args.note, "bonsai night run");
  assert.equal(snapshot.args.ttlMinutes, 60, "the settings copy outlives the run by fifteen minutes");
  assert.equal(snapshot.args.note, "bonsai night run");
  assert.deepEqual([walk1.args.only, walk2.args.only], [["walkA"], ["walkB"]]);
  assert.equal(walk1.args.checksDir.endsWith("checks"), true);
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
  assert.ok(night.report.markdown.split("\n")[2].startsWith("Clean night"));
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
  assert.deepEqual(night.names.slice(2, 5), ["deck_holdAwake", "deck_snapshotSettings", "deck_openPlugin"]);
  assert.equal(night.report.json.install.skipped, true);
  assert.match(night.report.markdown, /Skipped -- the run was started with --no-install/);
  assert.equal(night.report.exitCode, 0);
});

test("a walk that differs is something to look at (exit 1), a walk that could not run too, and a walk that presses A or B is skipped by rule", async () => {
  const differs = await runFakeNight({ walks: ["walkA"], replay: DIFFERS });
  assert.equal(differs.report.exitCode, 1);
  assert.equal(differs.report.verdict, "findings");
  assert.match(differs.report.line, /Walk "walkA" on the Settings tab differs/);

  const skipped = await runFakeNight({ walks: ["walkA", "walkAB"], listOptions: { pressesOf: { walkAB: "a-and-b" } } });
  assert.deepEqual(skipped.log.filter((e) => e.name === "deck_replayChecks").map((e) => e.args.only), [["walkA"]]);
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
    return reply({ ok: true });
  });
  const report = await runOvernightSlice({
    nightSet: nightList(["walkA"]),
    mcpConfig: { command: "x", args: [], env: {} },
    repoRoot: os.tmpdir(),
    checksDir: os.tmpdir(),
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
    "deck_status",
    "deck_checkReady",
    "deck_holdAwake",
    "deck_snapshotSettings",
    "deck_deploy",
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
  const dir = makeTempDir("bonsai-night-two-");
  const logPath = path.join(dir, "log.jsonl");
  const configPath = path.join(dir, "fake-config.json");
  const rules = [
    ...Object.entries(GOOD).map(([name, result]) => ({ name, result })),
    { name: "deck_replayChecks", when: { only: ["walkA"] }, throw: "the bridge is not reachable" },
    { name: "deck_replayChecks", when: { only: ["walkB"] }, result: DIFFERS },
    { name: "deck_replayChecks", when: { only: ["walkC"] }, result: MATCHED },
  ];
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules }));
  const report = await runOvernightSlice({
    nightSet: nightList(["walkA", "walkB", "walkC"]),
    mcpConfig: { command: process.execPath, args: [FAKE_SERVER], env: { FAKE_MCP_CONFIG: configPath, FAKE_MCP_LOG: logPath } },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
  });
  assert.deepEqual(
    report.json.replays.map((r) => [r.name, r.status]),
    [
      ["walkA", "could_not_run"],
      ["walkB", "differences"],
      ["walkC", "matched"],
    ]
  );
  assert.match(report.json.replays[0].reason, /bridge is not reachable/);
  assert.equal(report.exitCode, 1);
  assert.equal(report.json.quickCheck.ok, true);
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
  // The clock moves five seconds for every call the Deck server has heard: a one-minute limit runs out
  // after the sixth walk (six calls of the bracket, then one per walk).
  const base = Date.UTC(2026, 10, 23, 2, 0, 0);
  const now = () => new Date(base + readLog(logPath).length * 5000);
  const walks = ["w1", "w2", "w3", "w4", "w5", "w6", "w7", "w8", "w9", "w10"];
  const report = await runOvernightSlice({
    nightSet: nightList(walks, { maxMinutes: 1 }),
    mcpConfig: { command: process.execPath, args: [FAKE_SERVER], env: { FAKE_MCP_CONFIG: configPath, FAKE_MCP_LOG: logPath } },
    repoRoot: dir,
    checksDir: path.join(dir, "checks"),
    pythonCommand: process.execPath,
    verifyArgs: ["-e", "process.exit(0)"],
    sleep: async () => {},
    now,
  });
  const names = readLog(logPath).map((e) => e.name);
  assert.equal(names.filter((n) => n === "deck_replayChecks").length, 6, "walks 7 to 10 never started");
  assert.deepEqual(names.slice(-2), ["deck_restoreSettings", "deck_restorePowerSettings"], "the end still ran");
  assert.equal(report.json.replays.length, 6);
  assert.equal(report.json.notReached.length, 4);
  assert.match(report.json.notReached[0], /"w7".*time limit/);
  assert.match(report.markdown, /Not reached: the saved walk "w10"/);
  assert.equal(report.exitCode, 3);
  assert.match(report.json.problems.at(-1), /the 1-minute time limit passed with 4 steps not reached/);
  const lastReplay = readLog(logPath).filter((e) => e.name === "deck_replayChecks").at(-1);
  assert.ok(lastReplay.args.deadlineMs <= 60_000, "a walk's deadline is cut to what is left of the night");
});

test("a time limit that runs out during the bracket skips the install, the opening and the body, and still puts everything back", async () => {
  const dir = makeTempDir("bonsai-night-clock2-");
  const logPath = path.join(dir, "log.jsonl");
  const configPath = path.join(dir, "fake-config.json");
  fs.writeFileSync(configPath, JSON.stringify({ toolNames: [...NIGHT_TOOLS], rules: Object.entries(GOOD).map(([name, result]) => ({ name, result })) }));
  const base = Date.UTC(2026, 10, 23, 2, 0, 0);
  const now = () => new Date(base + readLog(logPath).length * 20_000);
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

function writeRepoLikeFolder({ walksOnNightList } = {}) {
  const dir = makeTempDir("bonsai-dryrun-");
  const sentinelPath = path.join(dir, "sentinel.txt");
  fs.writeFileSync(
    path.join(dir, ".mcp.json"),
    JSON.stringify({
      mcpServers: {
        "decky-plugin-studio": {
          command: process.execPath,
          args: ["-e", `require('fs').writeFileSync(${JSON.stringify(sentinelPath)}, 'ran')`],
          env: {},
        },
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
  return { dir, sentinelPath };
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
  const { dir, sentinelPath } = writeRepoLikeFolder({
    walksOnNightList: [
      { name: "walkA", presses: "directions-only" },
      { name: "walkB", presses: "a-and-b" },
    ],
  });
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  fs.mkdirSync(path.join(workshop, "checks"));
  fs.writeFileSync(path.join(workshop, "checks", "walkA.json"), "{}");

  const { code, output } = await captureConsole(() => runCli(["--dry-run"], { repoRoot: dir, env: { BONSAI_WORKSHOP: workshop } }));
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
    "deck_replayChecks with { only: [\"walkA\"] }",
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
  assert.match(output, /walkB -- skipped by rule/);
  assert.match(output, /no new step after 45 minutes/);
  assert.ok(output.includes(`only these tools: ${NIGHT_TOOLS.join(", ")}`));
  assert.equal(fs.existsSync(sentinelPath), false, "dry run must never start the configured command");
});

test("--dry-run with --no-install shows the install skipped", async () => {
  const { dir } = writeRepoLikeFolder();
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, output } = await captureConsole(() => runCli(["--dry-run", "--no-install"], { repoRoot: dir, env: { BONSAI_WORKSHOP: workshop } }));
  assert.equal(code, 0);
  assert.match(output, /the install is skipped: --no-install/);
  assert.doesNotMatch(output, /call deck_deploy/);
  assert.match(output, /the night list names no saved walks yet/);
});

test("--dry-run reads this repo's own night list and prints the real tool server's command", async () => {
  const repoRoot = path.resolve(__dirname, "..");
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, output } = await captureConsole(() => runCli(["--dry-run"], { repoRoot, env: { BONSAI_WORKSHOP: workshop } }));
  assert.equal(code, 0);
  assert.match(output, /deck_holdAwake with \{ ttlMinutes: 55 \}/);
});

test("with no workshop folder the run stops with the one plain sentence, starts nothing, and exits 2", async () => {
  const { dir, sentinelPath } = writeRepoLikeFolder();
  const { code, errors } = await captureConsole(() => runCli([], { repoRoot: dir, env: { BONSAI_WORKSHOP: path.join(dir, "no-such-workshop") } }));
  assert.equal(code, 2);
  assert.match(errors, /the workshop repo was not found at .*set BONSAI_WORKSHOP in \.env/);
  assert.equal(fs.existsSync(sentinelPath), false, "nothing may be started when the workshop is missing");
});

test("an option it does not know stops the run (a misspelt --no-install must never become an install)", async () => {
  const { dir, sentinelPath } = writeRepoLikeFolder();
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, errors } = await captureConsole(() => runCli(["--no-instal"], { repoRoot: dir, env: { BONSAI_WORKSHOP: workshop } }));
  assert.equal(code, 2);
  assert.match(errors, /Unknown option: --no-instal.*Nothing was started/);
  assert.equal(fs.existsSync(sentinelPath), false);
});

test("a night list with the wrong shape stops the run before anything starts, naming the field", async () => {
  const { dir, sentinelPath } = writeRepoLikeFolder();
  fs.writeFileSync(path.join(dir, "scripts", "deck_nightly_set.json"), JSON.stringify({ formatVersion: 1, maxMinutes: 0, tabs: [] }));
  const workshop = makeTempDir("bonsai-dryrun-workshop-");
  const { code, errors } = await captureConsole(() => runCli([], { repoRoot: dir, env: { BONSAI_WORKSHOP: workshop } }));
  assert.equal(code, 2);
  assert.match(errors, /maxMinutes/);
  assert.match(errors, /Nothing was started/);
  assert.equal(fs.existsSync(sentinelPath), false);
});

test("the exit codes of a whole night: 0 clean, 1 something to look at, 2 did not start, 3 broke", async () => {
  assert.equal((await runFakeNight({ walks: ["walkA"] })).report.exitCode, 0);
  assert.equal((await runFakeNight({ walks: ["walkA"], replay: DIFFERS })).report.exitCode, 1);
  assert.equal((await runFakeNight({ overrides: { deck_status: { ...GOOD_STATUS, lease: { owner: "x" } } } })).report.exitCode, 2);
  assert.equal((await runFakeNight({ overrides: { deck_deploy: { ok: false, reason: "no" } } })).report.exitCode, 3);
});

test("the CLI script itself runs standalone (smoke test via node --check)", () => {
  // Confirms the file is syntactically valid ESM the way `node scripts/deck_overnight_run.mjs`
  // would load it, without actually starting anything.
  execFileSync(process.execPath, ["--check", path.join(__dirname, "deck_overnight_run.mjs")]);
});
