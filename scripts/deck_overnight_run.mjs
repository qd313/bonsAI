#!/usr/bin/env node
// The night command (plan 70 row 13, made safe to start and clean to end by plan 108e lane N1).
// Run by hand:
//   node scripts/deck_overnight_run.mjs
// Test what is already on the Deck, without installing the newest build first:
//   node scripts/deck_overnight_run.mjs --no-install
// Print the plan without starting anything:
//   node scripts/deck_overnight_run.mjs --dry-run
//
// Starts the Deck tools server (decky-plugin-studio) the same way Claude Code does -- reading its
// command, args and env from this repo's .mcp.json at run time, never a hard-coded copy. Then, in order:
// asks "may I start?" (and stops, pressing nothing, with one plain sentence if not); holds the Deck awake
// for the night list's time limit plus ten minutes; saves the plugin's settings; installs the newest
// build; opens bonsAI; replays the saved walks the night list (scripts/deck_nightly_set.json) names; and
// at the end puts the settings back, lets the awake lock go and runs `python scripts/verify.py --quick`
// on this PC. Writes one report (a .json and a matching .md) under the workshop's test-evidence/ folder.
// Where the workshop sits is the BONSAI_WORKSHOP setting (scripts/lib/workshop.mjs).
//
// Before each new step after the first (the install, opening bonsAI, each walk) it asks the Deck the same
// questions again, and stops starting steps if a game has appeared or anything else no longer holds. Ctrl-C
// (or a stop request) does the same: no new step, the settings put back and the lock let go, then exit 3;
// a second Ctrl-C leaves at once. It also refuses to start the Deck tools unless .mcp.json starts them as
// `node` on the rig tools project's own mcp-server/dist/index.js with no environment beyond the usual three.
//
// Exit codes: 0 clean, 1 something to look at, 2 did not start, 3 broke part way.
//
// Never touches the real Deck itself in a test: see scripts/deck_overnight_run.test.mjs, which runs
// this against a fake stand-in server instead.
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  readMcpServerConfig,
  listCheckFiles,
  inspectSavedWalk,
  checkToolsServerConfig,
  expectedToolsRepo,
  createStopper,
  watchForStop,
  runOvernightSlice,
  writeReport,
  formatTimestampLabel,
  NIGHT_TOOLS,
  READY_DECLARATION,
} from "./lib/deckOvernightRun.mjs";
import { readNightlySet, selectWalks, EXIT_DID_NOT_START, EXIT_CLEAN } from "./lib/deckNightlySet.mjs";
import { walksDir, evidenceDir, WorkshopNotFoundError } from "./lib/workshop.mjs";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const MCP_SERVER_NAME = "decky-plugin-studio";
const VERIFY_ARGS = ["scripts/verify.py", "--quick"];
const NIGHT_LIST_FILE = path.join("scripts", "deck_nightly_set.json");
const KNOWN_OPTIONS = ["--dry-run", "--no-install"];

function printDryRun({ mcpConfig, checksDir, reportDir, nightSet, noInstall, toolsRepo }) {
  const lockMinutes = nightSet.maxMinutes + 10;
  const settingsMinutes = nightSet.maxMinutes + 15;
  const picked = nightSet.tabs.map((tab) => ({ tab, ...selectWalks(tab, { allowAB: false, allowNeeds: [] }) }));
  const onDisk = new Set(listCheckFiles(checksDir).map((f) => f.name));
  console.log("Dry run -- nothing is started. In order, a real run would:");
  console.log(`  1. start the Deck tools: ${mcpConfig.command} ${mcpConfig.args.join(" ")}`);
  const serverRefusal = checkToolsServerConfig(mcpConfig, { toolsRepo });
  if (serverRefusal) console.log(`     A real run would refuse to start them: ${serverRefusal}`);
  console.log(
    `  2. ask "may I start?": call deck_status, then deck_checkReady with ${JSON.stringify(READY_DECLARATION)}. ` +
      "It stops, pressing nothing, if the Deck does not answer, the safety stop is set, another session holds the Deck, " +
      "a game is running (or cannot be told), this is not the real Deck, or the controller board's port is shut",
  );
  console.log("     The same two reads are made again before the install, before opening bonsAI and before each walk; a failure stops the night (exit 3), after the end steps");
  console.log(`  3. call deck_holdAwake with { ttlMinutes: ${lockMinutes} } (the time limit plus ten minutes)`);
  console.log(`  4. call deck_snapshotSettings with { ttlMinutes: ${settingsMinutes} } (the time limit plus fifteen minutes)`);
  console.log(
    noInstall
      ? "  5. (the install is skipped: --no-install)"
      : "  5. call deck_deploy (install the newest build)",
  );
  console.log("  6. call deck_openPlugin (one more try after ten seconds, then it stops without walking)");
  const walkCount = picked.reduce((n, p) => n + p.run.length, 0);
  if (walkCount === 0) {
    console.log("  7. the body: the night list names no saved walks yet, so nothing is replayed");
  } else {
    console.log("  7. the body: replay each saved walk the night list names, one call each:");
    picked.forEach(({ tab, run }) => {
      run.forEach((name) => {
        const file = inspectSavedWalk(checksDir, name);
        const note = !onDisk.has(name) && file.found === 0 ? ` (not found under ${checksDir})` : "";
        if (file.refusal) {
          console.log(`     ${tab.barName}: ${name} -- ${file.refusal}`);
        } else {
          console.log(`     ${tab.barName}: call deck_replayChecks with { only: ["${name}"] }${note}`);
        }
      });
    });
  }
  picked.forEach(({ tab, skipped }) => {
    skipped.forEach((s) => console.log(`     ${tab.barName}: ${s.name} -- ${s.reason}`));
  });
  console.log("  8. the end, every step tried even if one before it failed:");
  console.log("     call deck_restoreSettings (put the settings back), call deck_restorePowerSettings (let the lock go), close the Deck tools");
  console.log(`  9. run: python ${VERIFY_ARGS.join(" ")}`);
  console.log(`  10. write one report under ${reportDir}`);
  console.log(`The run starts no new step after ${nightSet.maxMinutes} minutes, and every call carries a deadline.`);
  console.log(`The night may call only these tools: ${NIGHT_TOOLS.join(", ")}.`);
}

export async function main(argv, { repoRoot = REPO_ROOT, env = process.env, proc = process } = {}) {
  const unknown = argv.filter((a) => !KNOWN_OPTIONS.includes(a));
  if (unknown.length > 0) {
    // A misspelt option must never quietly turn into an install.
    console.error(`Unknown option: ${unknown.join(" ")}. The options are ${KNOWN_OPTIONS.join(" and ")}. Nothing was started.`);
    return EXIT_DID_NOT_START;
  }
  const dryRun = argv.includes("--dry-run");
  const noInstall = argv.includes("--no-install");
  const mcpJsonPath = path.join(repoRoot, ".mcp.json");
  let mcpConfig;
  try {
    mcpConfig = readMcpServerConfig(mcpJsonPath, MCP_SERVER_NAME);
  } catch (err) {
    console.error(`${err.message}. Nothing was started.`);
    return EXIT_DID_NOT_START;
  }
  let checksDir;
  let reportDir;
  try {
    checksDir = walksDir({ repoRoot, env });
    reportDir = evidenceDir({ repoRoot, env });
  } catch (err) {
    if (err instanceof WorkshopNotFoundError) {
      console.error(err.message);
      return EXIT_DID_NOT_START;
    }
    throw err;
  }
  let nightSet;
  try {
    nightSet = readNightlySet(path.join(repoRoot, NIGHT_LIST_FILE));
  } catch (err) {
    console.error(`${err.message} Nothing was started.`);
    return EXIT_DID_NOT_START;
  }

  if (dryRun) {
    const toolsRepo = expectedToolsRepo(env);
    printDryRun({ mcpConfig, checksDir, reportDir, nightSet, noInstall, toolsRepo });
    return checkToolsServerConfig(mcpConfig, { toolsRepo }) ? EXIT_DID_NOT_START : EXIT_CLEAN;
  }

  const startedAt = new Date();
  console.log(`Starting the night run at ${startedAt.toISOString()}...`);

  const stopper = createStopper();
  const stopWatching = watchForStop(stopper, { proc });
  let report;
  try {
    report = await runOvernightSlice({
      nightSet,
      mcpConfig,
      toolsRepo: expectedToolsRepo(env),
      repoRoot,
      checksDir,
      noInstall,
      verifyArgs: VERIFY_ARGS,
      stopper,
    });
  } finally {
    stopWatching();
  }

  const { jsonPath, mdPath } = writeReport(reportDir, report, formatTimestampLabel(new Date()));
  console.log(report.line);
  console.log(`Report written: ${jsonPath}`);
  console.log(`Report written: ${mdPath}`);
  return report.exitCode;
}

if (path.resolve(process.argv[1] ?? "") === __filename) {
  main(process.argv.slice(2)).then(
    (code) => process.exit(code ?? 0),
    (err) => {
      console.error(err);
      // Something threw that the run did not expect: that is "broke", not "did not start".
      process.exit(3);
    }
  );
}
