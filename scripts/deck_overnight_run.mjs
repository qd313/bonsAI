#!/usr/bin/env node
// The night command (plan 70 row 13, made safe to start and clean to end by plan 108e lane N1, and made to
// walk, picture and judge every tab on the night list by lane N3).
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
// build; opens bonsAI; then, for each tab on the night list (scripts/deck_nightly_set.json): reaches the tab
// by its name on the tab bar (RB, at most seven presses), takes a picture, runs the look check over SSH,
// sweeps the tab and judges what the sweep found, and replays the saved walks the list names for it; and
// at the end puts the settings back, lets the awake lock go and runs `python scripts/verify.py --quick`
// on this PC. Writes one report (a .json, a plain-words .md that opens with the verdict, and a copy named
// overnight-latest.md) under the workshop's test-evidence/ folder, with the pictures in an
// overnight-<stamp>/ folder beside it and each tab's full sweep answer in its own file.
// Where the workshop sits is the BONSAI_WORKSHOP setting (scripts/lib/workshop.mjs).
//
// Before each new step after the first (the install, opening bonsAI, each tab, each sweep, each walk) it asks the Deck the same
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
  checkTabIds,
  expectedToolsRepo,
  createStopper,
  watchForStop,
  runOvernightSlice,
  NIGHT_TOOLS,
  READY_DECLARATION,
  MAX_TAB_PRESSES,
  LOOK_CHECK_REMOTE_COMMAND,
} from "./lib/deckOvernightRun.mjs";
import { writeNightReport } from "./lib/deckNightReport.mjs";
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
  console.log("     The same two reads are made again before the install, before opening bonsAI and before each tab, each sweep and each saved walk; a failure stops the night (exit 3), after the end steps");
  console.log(`  3. call deck_holdAwake with { ttlMinutes: ${lockMinutes} } (the time limit plus ten minutes)`);
  console.log(`  4. call deck_snapshotSettings with { ttlMinutes: ${settingsMinutes} } (the time limit plus fifteen minutes)`);
  console.log(
    noInstall
      ? "  5. (the install is skipped: --no-install)"
      : "  5. call deck_deploy (install the newest build)",
  );
  console.log("  6. call deck_openPlugin (one more try after ten seconds, then it stops without walking)");
  console.log(
    `  7. the body: for each tab on the night list, in the list's order (no tab order is written in the script):`,
  );
  picked.forEach(({ tab, run, skipped }) => {
    console.log(`     ${tab.barName} tab:`);
    console.log(`       - read the tab bar's name, press RB (only RB, at most ${MAX_TAB_PRESSES} times) until it reads "${tab.barName}"; if it never does, "could not reach the tab" and on to the next`);
    console.log(
      tab.picture ? `       - take a picture (saved under overnight-<stamp>/)` : "       - no picture (the list says not to)",
    );
    console.log(
      tab.lookCheck
        ? `       - the look check: ssh <user>@<address> '${LOOK_CHECK_REMOTE_COMMAND}' with scripts/probe_deck_ui_look.py on standard input (presses nothing)`
        : "       - no look check (the list says not to)",
    );
    const sw = tab.sweep;
    console.log(
      `       - sweep the tab: ${sw.direction}, return trip ${sw.returnTrip ? "on" : "off"}, at most ${sw.budget} presses, a leg ends after ${sw.stallLimit} presses that do not move the ring; judged against the ${tab.knownHidden.length} known half-hidden ${tab.knownHidden.length === 1 ? "stop" : "stops"} on the list`,
    );
    if (run.length === 0) console.log("       - saved walks: none named for this tab");
    run.forEach((name) => {
      const file = inspectSavedWalk(checksDir, name);
      const note = !onDisk.has(name) && file.found === 0 ? ` (not found under ${checksDir})` : "";
      if (file.refusal) {
        console.log(`       - saved walk ${name}: REFUSED, a thing to look at -- ${file.refusal}`);
      } else {
        console.log(`       - call deck_replayChecks with { names: ["${name}"] }${note}`);
      }
    });
    skipped.forEach((s) => console.log(`       - saved walk ${s.name}: ${s.reason}`));
  });
  console.log("  8. the end, every step tried even if one before it failed:");
  console.log("     call deck_restoreSettings (put the settings back), call deck_restorePowerSettings (let the lock go), close the Deck tools");
  console.log(`  9. run: python ${VERIFY_ARGS.join(" ")}`);
  console.log(`  10. write one report under ${reportDir}: a plain-words page that opens with the verdict, overnight-latest.md, and the full record`);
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
    const tabIdRefusal = checkTabIds(nightSet);
    if (tabIdRefusal) console.log(`A real run would refuse to start: ${tabIdRefusal}`);
    return checkToolsServerConfig(mcpConfig, { toolsRepo }) || tabIdRefusal ? EXIT_DID_NOT_START : EXIT_CLEAN;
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
      evidenceDir: reportDir,
      noInstall,
      verifyArgs: VERIFY_ARGS,
      stopper,
    });
  } finally {
    stopWatching();
  }

  const { jsonPath, mdPath, latestPath } = writeNightReport(reportDir, report, report.stamp);
  console.log(report.line);
  console.log(`Report written: ${jsonPath}`);
  console.log(`Report written: ${mdPath}`);
  console.log(`Latest copy: ${latestPath}`);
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
