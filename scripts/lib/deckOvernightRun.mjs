/**
 * Title: The night command's engine
 * Purpose: Runs one unattended night on the Deck through the rig tools: asks "may I start?" before
 *          anything is held, installed or pressed (and refuses, pressing nothing, with one plain
 *          sentence when it may not); then holds the Deck awake, saves the plugin's settings,
 *          installs the newest build, opens bonsAI, runs the body, and at the end puts the settings
 *          back and lets the awake lock go whatever happened before; then runs the PC's quick check
 *          and builds the report. It also keeps the night inside its time limit and inside a fence of
 *          the only tools it may ever call.
 * Used for: scripts/deck_overnight_run.mjs (the command line wrapper). readMcpServerConfig() is also
 *          used by scripts/deck_ask_rows.mjs. Tested by scripts/deck_overnight_run.test.mjs, which
 *          runs it against a fake stand-in server and never the real Deck.
 * Does not: Touch a game, reload the plugin, write any setting except through the snapshot and restore
 *          pair, or go near the safety stop. It does not walk tabs or take pictures yet (plan 108e,
 *          lane N3 does); until then the body replays only the saved walks the night list names.
 *          Nothing here ever clears the safety stop.
 * How it works: runOvernightSlice() starts the rig tools server through the stdio client, reads its
 *          tool list, calls the two reading tools, and hands what they said to mayIStart(). On a "no"
 *          it returns a report with started false and no Deck call after the two reads. On a "yes" it
 *          runs the bracket in order, each step sets a plain problem sentence instead of throwing, and
 *          the end steps run in a finally-style block, every one tried even if an earlier one failed.
 *          Every Deck call goes through one wrapper that refuses any tool not in NIGHT_TOOLS and gives
 *          each call a deadline. judgeNight() (scripts/lib/deckNightlySet.mjs) turns the result into
 *          the verdict line and exit code.
 */
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { McpStdioClient } from "./mcpStdioClient.mjs";
import { walksDir } from "./workshop.mjs";
import { selectWalks, judgeNight } from "./deckNightlySet.mjs";

// ---------------------------------------------------------------------------
// The fence: the only tools the night may ever call, and how long each call may take
// ---------------------------------------------------------------------------

/**
 * THE FENCE. Every tool the night may call, each with the longest one call may take (milliseconds, passed
 * to the tool as deadlineMs). The call wrapper throws on any name not listed here. There is no game tool,
 * no reload, no settings writer except the snapshot pair, and nothing that touches the safety stop.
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
  deck_replayChecks: 10 * 60_000,
  deck_restoreSettings: 5 * 60_000,
  deck_restorePowerSettings: 60_000,
});
export const NIGHT_TOOLS = Object.freeze(Object.keys(NIGHT_TOOL_DEADLINES_MS));

/** A call outside the fence. A bug in this script, never a Deck failure: nothing may swallow it. */
export class FenceError extends Error {
  constructor(toolName) {
    super(`the night run may not call "${toolName}": it is not on the list of tools the night is allowed to use`);
    this.name = "FenceError";
    this.toolName = toolName;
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
 * outside NIGHT_TOOLS.
 */
export function makeFencedCall(client) {
  return async function call(name, args = {}, { deadlineMs } = {}) {
    if (!Object.prototype.hasOwnProperty.call(NIGHT_TOOL_DEADLINES_MS, name)) throw new FenceError(name);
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
 * Decides whether the night may start, from deck_status's answer and deck_checkReady's answer (each the
 * parsed JSON, or null when the call failed or could not be read). Returns the refusal sentence, or null
 * when it may start. Any check that is missing or reads "unknown" is a no. In this order: the Deck did
 * not answer; the safety stop is set; someone holds the Deck; a game is running, or could not be told;
 * this is not the real Deck; the controller board's port is shut.
 */
export function mayIStart({ status, ready }) {
  const checks = ready?.checks ?? {};
  const verdictOf = (name) => checks[name]?.verdict;

  if (!status || status.deckReachable !== true) return REFUSALS.deckSilent;
  if (status.automationArmed !== true || status.automationStoppedSince || status.machineStopped) {
    return REFUSALS.stopSet;
  }
  if (status.lease) return REFUSALS.anotherSession;
  if (verdictOf("awake") !== "pass") return REFUSALS.deckSilent;
  if (verdictOf("noForeignCdpTunnel") === "fail") return REFUSALS.anotherSession;
  if (verdictOf("noForeignCdpTunnel") !== "pass") return REFUSALS.tunnelUnknown;
  if (verdictOf("runningAppId") === "fail") return REFUSALS.gameRunning;
  if (verdictOf("runningAppId") !== "pass") return REFUSALS.gameUnknown;
  if (verdictOf("machineKind") !== "pass") return REFUSALS.notRealDeck;
  if (status.bridgePortOpen !== true) return REFUSALS.portShut;
  return null;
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
// The body (until lane N3: replay the saved walks the night list names)
// ---------------------------------------------------------------------------

/**
 * The body as it stands before lane N3 lands: for each tab in the night list, replay each walk
 * selectWalks() allows (directions only, no heavy steps), one call per walk. Stops starting new walks
 * once the time limit has passed and lists them as not reached. A walk whose call fails is recorded
 * as could not run and the rest go on; a call outside the fence is a bug and is rethrown.
 * `ctx`: { call, timeUp, remainingMs, nightSet, checksDir }.
 */
export async function replayListedWalks(ctx) {
  const replays = [];
  const skipped = [];
  const notReached = [];
  for (const tabEntry of ctx.nightSet.tabs) {
    const picked = selectWalks(tabEntry, { allowAB: false, allowNeeds: [] });
    for (const s of picked.skipped) skipped.push({ tab: tabEntry.tab, ...s });
    for (const name of picked.run) {
      if (ctx.timeUp()) {
        notReached.push({
          tab: tabEntry.tab,
          name,
          text: `the saved walk "${name}" on the ${tabEntry.barName} tab (the time limit had passed)`,
        });
        continue;
      }
      try {
        const deadlineMs = Math.min(
          NIGHT_TOOL_DEADLINES_MS.deck_replayChecks,
          Math.max(ctx.remainingMs(), SHORTEST_WALK_DEADLINE_MS),
        );
        const result = await ctx.call("deck_replayChecks", { checksDir: ctx.checksDir, only: [name] }, { deadlineMs });
        replays.push({ tab: tabEntry.tab, ...classifyReplayOutcome(name, result) });
      } catch (err) {
        if (err instanceof FenceError) throw err;
        // "a replay that errors is recorded as could not run, and the run continues"
        replays.push({ tab: tabEntry.tab, name, status: "could_not_run", reason: err.message });
      }
    }
  }
  return { replays, skipped, notReached };
}

/** What judgeNight() reads for the walks of each tab (a tab with no walk is not listed until lane N3 walks tabs). */
function tabPartsFromBody(nightSet, body) {
  const parts = [];
  for (const tabEntry of nightSet.tabs) {
    const mine = (r) => r.tab === tabEntry.tab;
    const replays = body.replays.filter(mine);
    const notReached = (body.notReached ?? []).filter(mine);
    if (replays.length === 0 && notReached.length === 0) continue;
    parts.push({
      tab: tabEntry.tab,
      barName: tabEntry.barName,
      reached: true,
      // No sweep is run before lane N3, so there is nothing to find: only the walks can be a thing to look at.
      judgement: { verdict: "clean", findings: [] },
      walks: {
        changed: replays
          .filter((r) => r.status === "differences")
          .map((r) => ({
            name: r.name,
            note:
              r.buildHashMatch === false
                ? "saved on an older build than the one on the Deck"
                : "saved on the build that is on the Deck",
          })),
        couldNotRun: [
          ...replays.filter((r) => r.status === "could_not_run").map((r) => ({ name: r.name, reason: r.reason })),
          ...notReached.map((n) => ({ name: n.name, reason: "not started, the time limit had passed" })),
        ],
        skipped: body.skipped.filter(mine),
      },
    });
  }
  return parts;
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
 * Runs the whole night end to end and returns { json, markdown, exitCode, verdict, line } (the report is
 * not yet written to disk -- see writeReport). It never throws for a Deck-side failure: every step that
 * can fail is caught and recorded, and the end steps always run once the night has started.
 *
 * options: { nightSet (the checked list), mcpConfig, repoRoot, checksDir, noInstall, pythonCommand,
 *   verifyArgs, createClient, now, sleep, runBody, callTimeoutMs }. `now`, `sleep` and `runBody` are
 * there for the tests; `runBody(ctx)` returns { replays, skipped, notReached }, a not-reached entry being { tab, name, text }.
 */
export async function runOvernightSlice(options) {
  const {
    nightSet,
    mcpConfig,
    repoRoot,
    checksDir = walksDir({ repoRoot }),
    noInstall = false,
    pythonCommand = "python",
    verifyArgs = ["scripts/verify.py", "--quick"],
    createClient = (cfg) => new McpStdioClient(cfg),
    now = () => new Date(),
    sleep = defaultSleep,
    runBody = replayListedWalks,
    callTimeoutMs,
  } = options;

  const startedAt = now();
  const limitAt = startedAt.getTime() + nightSet.maxMinutes * 60_000;
  const timeUp = () => now().getTime() >= limitAt;
  const remainingMs = () => Math.max(0, limitAt - now().getTime());
  const steps = {
    started: false,
    refusal: null,
    holdAwake: null,
    snapshot: null,
    install: null,
    open: null,
    body: { replays: [], skipped: [], notReached: [] },
    notReached: [],
    problems: [],
    putBack: { settings: null, lock: null },
  };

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
  if (!steps.refusal) {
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
    steps.refusal = mayIStart({ status, ready });
  }
  if (steps.refusal) {
    await client.close().catch(() => {});
    const quickCheck = { ok: false, skipped: true, command: `${pythonCommand} ${verifyArgs.join(" ")}` };
    const night = judgeNight({ started: false, refusal: steps.refusal, tabs: [] });
    const report = buildReport({ startedAt, finishedAt: now(), mcpConfig, steps, quickCheck, night, maxMinutes: nightSet.maxMinutes });
    return { ...report, exitCode: night.exitCode, verdict: night.verdict, line: night.line };
  }
  steps.started = true;

  // --- The bracket, then the body. A step that fails sets a problem and stops the steps after it. ---
  let holdAttempted = false;
  let snapshotTaken = false;
  const problems = steps.problems;
  try {
    holdAttempted = true;
    steps.holdAwake = stepFromReply(
      readToolReply(
        await call("deck_holdAwake", { ttlMinutes: nightSet.maxMinutes + LOCK_EXTRA_MINUTES, note: HOLD_NOTE }),
      ),
    );
    if (!steps.holdAwake.ok) problems.push(`could not keep the Deck awake (${steps.holdAwake.error})`);

    if (problems.length === 0) {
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

    if (problems.length === 0) {
      if (noInstall) {
        steps.install = { ok: true, skipped: true, reason: "the run was started with --no-install, so it tests what is on the Deck" };
      } else if (timeUp()) {
        steps.notReached.push("installing the newest build (the time limit had passed)");
      } else {
        steps.install = stepFromReply(readToolReply(await call("deck_deploy", {})));
        if (!steps.install.ok) problems.push(`the build could not be installed (${steps.install.error})`);
      }
    }

    if (problems.length === 0 && !timeUp()) {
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
    } else if (problems.length === 0) {
      steps.notReached.push("opening bonsAI (the time limit had passed)");
    }

    if (problems.length === 0 && steps.open?.ok) {
      const out = await runBody({ call, timeUp, remainingMs, nightSet, checksDir, now });
      steps.body = { replays: out?.replays ?? [], skipped: out?.skipped ?? [], notReached: out?.notReached ?? [] };
    }
  } catch (err) {
    problems.push(`the night was stopped by an error (${err.message})`);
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

  const notReachedCount = steps.notReached.length + steps.body.notReached.length;
  if (notReachedCount > 0) {
    problems.push(`the ${nightSet.maxMinutes}-minute time limit passed with ${notReachedCount} ${notReachedCount === 1 ? "step" : "steps"} not reached`);
  }

  // The PC's own quick check, after the lock is gone.
  const quickCheck = runPythonQuickCheck({ repoRoot, pythonCommand, args: verifyArgs });

  const night = judgeNight({
    started: true,
    broke: problems.length > 0 ? problems.join("; ") : undefined,
    tabs: tabPartsFromBody(nightSet, steps.body),
  });
  const report = buildReport({ startedAt, finishedAt: now(), mcpConfig, steps, quickCheck, night, maxMinutes: nightSet.maxMinutes });
  return { ...report, exitCode: night.exitCode, verdict: night.verdict, line: night.line };
}
