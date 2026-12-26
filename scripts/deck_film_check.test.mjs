// Tests for the film command (plan 108e, lane F1): one command that films a check while the rig presses.
// Run with:  node --test scripts/deck_film_check.test.mjs
//
// Not wired into `npm test` or `npm run test:py`: like scripts/deck_overnight_run.test.mjs this uses Node's own
// test runner (vitest only collects src/**, Python only runs tests/).
//
// Nothing here touches the Deck, starts the real recorder or asks the real Deck anything. The record command
// and the "is the recorder running" question are small stand-ins handed to the command; one test uses real
// files in a temporary folder to prove the film is moved and named.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import {
  parseArgs,
  runFilm,
  buildProbeCommand,
  readDeckAddress,
  parseRecordResult,
  isStillScreen,
  filterLedger,
  collectRecording,
  moveFile,
  buildCleanCommand,
  CLEANUP_WAIT_MS,
  MESSAGES,
  EXIT_FILMED,
  EXIT_FAILED,
  EXIT_DID_NOT_START,
  EXIT_NEVER_READY,
  EXIT_STILL_SCREEN,
} from "./lib/deckFilm.mjs";
import { main as runCli } from "./deck_film_check.mjs";

const GOOD_LINE =
  "---RECORD_RESULT--- mode=game method=pipewire-gamescope bytes=2400000 path=/tmp/deck_record.mkv seconds=20 plugin_ui=expected";
const STILL_LINE =
  "---RECORD_RESULT--- mode=game method=failed bytes=0 path=/tmp/deck_record.mkv seconds=20 plugin_ui=no";
const ARGS = ["--plan", "108e", "--row", "P108E-FILM-WALK", "--seconds", "20"];

function makeTempDir(prefix) {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

/**
 * A stand-in world. `probeAnswers` is the list of answers the "is it running" question gives in turn (then
 * "no"); the take ends `takeSeconds` after READY on the stand-in clock. Nothing real is touched: files are
 * a map, the clock moves only when the command sleeps or the take ends.
 */
function makeWorld({
  probeAnswers = [true],
  takeSeconds = 20,
  exitCode = 0,
  output = "",
  collect,
  readText,
  endAtStart = null,
  cleanResult = { ok: true },
} = {}) {
  let clock = Date.now() - 60_000;
  const events = [];
  const out = [];
  const err = [];
  const files = new Map();
  const moved = [];
  let finishTake;
  let exitedFlag = false;
  const exited = new Promise((resolve) => {
    finishTake = (code, text = "") => {
      exitedFlag = true;
      resolve({ code, output: text });
    };
  });
  const answers = [...probeAnswers];
  let interruptHandler = null;
  const deps = {
    startRecorder: (args) => {
      events.push("start");
      world.startArgs = args;
      if (endAtStart) finishTake(endAtStart.code, endAtStart.output);
      return {
        exited,
        hasExited: () => exitedFlag,
        kill: () => {
          events.push("kill");
          world.killedAtMs = clock;
          finishTake(-1, "");
        },
      };
    },
    probe: async () => {
      events.push("probe");
      world.lastProbeAnswer = answers.length ? answers.shift() : false;
      return world.lastProbeAnswer;
    },
    // The Deck clean-up: a stand-in that records when it was asked, with what, and what the last question had said.
    cleanDeck: async (...args) => {
      events.push("clean");
      world.cleanCalls.push({ args, afterGone: world.lastProbeAnswer === false });
      return cleanResult;
    },
    sleep: async (ms) => {
      clock += ms;
    },
    now: () => clock,
    watchInterrupt: (handler) => {
      interruptHandler = handler;
      return () => {
        interruptHandler = null;
      };
    },
    evidenceDir: () => "/evidence",
    collectRecording:
      collect ??
      (() => ({ resultLine: GOOD_LINE, filmPath: "/recordings/DeckRecord_20261123_100000_game.mkv", logFile: null })),
    fileSize: () => 2_400_000,
    moveFile: (from, to) => moved.push([from, to]),
    writeText: (file, text) => files.set(file, text),
    readText: readText ?? (() => ""),
    ensureDir: () => {},
    fileExists: () => false,
    out: (line) => {
      events.push(`out:${line}`);
      out.push(line);
      if (line.startsWith("READY ")) {
        clock += takeSeconds * 1000;
        finishTake(exitCode, output);
      }
    },
    err: (line) => err.push(line),
  };
  const world = {
    killedAtMs: null,
    lastProbeAnswer: null,
    cleanCalls: [],
    deps,
    events,
    out,
    err,
    files,
    moved,
    interrupt: () => interruptHandler?.(),
    startArgs: null,
  };
  return world;
}

// ---------------------------------------------------------------------------
// The command line: refusals before anything starts, and the limits
// ---------------------------------------------------------------------------

test("a bad row name is refused before anything starts", async () => {
  for (const row of ["a b", "x;rm -rf", "../x", "ok/../x", "", "row$(id)", "r\nw"]) {
    const world = makeWorld();
    const code = await runFilm(["--plan", "108e", "--row", row, "--seconds", "20"], world.deps);
    assert.equal(code, EXIT_DID_NOT_START, `row ${JSON.stringify(row)}`);
    assert.deepEqual(world.events, [], `row ${JSON.stringify(row)}: nothing may start or be asked`);
    assert.match(world.err.join("\n"), /--row may hold only letters, digits and dashes/);
    assert.match(world.err.join("\n"), /Nothing was started/);
  }
  const world = makeWorld();
  const code = await runFilm(["--plan", "10 8e", "--row", "R1", "--seconds", "20"], world.deps);
  assert.equal(code, EXIT_DID_NOT_START);
  assert.deepEqual(world.events, []);
});

test("--seconds has a ceiling per quality, an option outside the five is refused, every refusal says nothing started", () => {
  const base = ["--plan", "108e", "--row", "R1"];
  assert.equal(parseArgs([...base, "--seconds", "180"]).ok, true);
  assert.equal(parseArgs([...base, "--seconds", "181"]).ok, false);
  assert.equal(parseArgs([...base, "--seconds", "30", "--quality", "full"]).ok, true);
  const tooLongFull = parseArgs([...base, "--seconds", "31", "--quality", "full"]);
  assert.equal(tooLongFull.ok, false);
  assert.match(tooLongFull.message, /at most 30 at full quality/);
  assert.equal(parseArgs([...base, "--seconds", "4"]).ok, false);
  assert.equal(parseArgs([...base, "--seconds", "1e3"]).ok, false);
  assert.equal(parseArgs([...base, "--seconds", "-5"]).ok, false);
  assert.equal(parseArgs([...base, "--seconds", "20", "--quality", "best"]).ok, false);
  assert.match(parseArgs([...base, "--seconds", "20", "--mode", "game"]).message, /Unknown option: --mode/);
  assert.match(parseArgs([...base, "--seconds"]).message, /--seconds needs a value/);
  assert.match(parseArgs(["--plan", "108e", "--seconds", "20"]).message, /--row is needed/);
  assert.match(parseArgs([...base, "--seconds", "20", "--row", "R2"]).message, /given twice/);
  const fine = parseArgs([...base, "--seconds", "20", "--ledger", "C:\\runs\\ledger\\x.ndjson"]);
  assert.deepEqual(fine.options, {
    plan: "108e",
    row: "R1",
    seconds: 20,
    quality: "compressed",
    ledger: "C:\\runs\\ledger\\x.ndjson",
  });
});

test("the recorder is started in game mode with the checked seconds and quality only", async () => {
  const world = makeWorld();
  await runFilm([...ARGS, "--quality", "full"].map((a) => (a === "20" ? "25" : a)), world.deps);
  assert.deepEqual(world.startArgs, { seconds: 25, quality: "full" });
});

// ---------------------------------------------------------------------------
// The "is it running" question and READY
// ---------------------------------------------------------------------------

test("READY is printed once, and only after the question is answered yes", async () => {
  const world = makeWorld({ probeAnswers: [false, false, true] });
  const code = await runFilm(ARGS, world.deps);
  assert.equal(code, EXIT_FILMED);
  assert.equal(world.out.length, 1, "exactly one line on standard output");
  assert.match(world.out[0], /^READY \d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
  assert.deepEqual(world.events.slice(0, 5), ["start", "probe", "probe", "probe", `out:${world.out[0]}`]);
  assert.equal(world.events.filter((e) => e === "probe").length, 3, "no question is asked after the answer");
});

test("a recorder that never shows gives exit 3 after about thirty seconds, with nothing filed and the child stopped", async () => {
  const world = makeWorld({ probeAnswers: [] });
  const began = world.deps.now();
  const code = await runFilm(ARGS, world.deps);
  assert.equal(code, EXIT_NEVER_READY);
  assert.deepEqual(world.out, [], "READY is never printed");
  assert.ok(world.err.includes(MESSAGES.neverStarted));
  assert.equal(MESSAGES.neverStarted, "The recorder never started on the Deck.");
  const waitedMs = world.killedAtMs - began;
  assert.ok(waitedMs >= 30_000 && waitedMs <= 31_000, `asked for ${waitedMs} ms`);
  const probes = world.events.slice(0, world.events.indexOf("kill")).filter((e) => e === "probe").length;
  assert.ok(probes >= 30 && probes <= 32, `${probes} questions before the stop`);
  assert.ok(world.events.includes("kill"), "the child is stopped");
  assert.deepEqual(world.moved, []);
  assert.equal(world.files.size, 0);
});

test("a recorder script that stops by itself before READY is exit 3 and names why", async () => {
  const world = makeWorld({
    probeAnswers: [false, false],
    endAtStart: { code: 1, output: "Error: DECK_IP and DECK_USER must be set in .env\n" },
  });
  const code = await runFilm(ARGS, world.deps);
  assert.equal(code, EXIT_NEVER_READY);
  assert.deepEqual(world.out, []);
  assert.ok(world.err.includes(MESSAGES.neverStarted));
  assert.match(world.err.join("\n"), /stopped by itself first: Error: DECK_IP and DECK_USER must be set/);
});

test("the question is `ssh <user>@<address> 'pgrep -x gst-launch-1.0'` as an argument list, nothing between", () => {
  assert.deepEqual(buildProbeCommand({ address: "192.168.86.52", user: "deck" }), {
    command: "ssh",
    args: ["deck@192.168.86.52", "pgrep -x gst-launch-1.0"],
  });
});

test("the Deck's address is read the way record-deck.sh reads it, and an odd one is refused", () => {
  const dir = makeTempDir("film-env-");
  try {
    assert.throws(() => readDeckAddress({ repoRoot: dir, env: {} }), /DECK_IP/);
    assert.deepEqual(readDeckAddress({ repoRoot: dir, env: { DECK_IP: "10.0.0.5" } }), { address: "10.0.0.5", user: "deck" });
    fs.writeFileSync(path.join(dir, ".env"), "# note\nexport DECK_IP='192.168.86.52'\r\nDECK_USER=deck\r\n");
    // .env wins over the environment, as it does when the shell script sources it.
    assert.deepEqual(readDeckAddress({ repoRoot: dir, env: { DECK_IP: "10.0.0.5" } }), {
      address: "192.168.86.52",
      user: "deck",
    });
    for (const bad of ["-oProxyCommand=x", "1.2.3.4;id", "a b", "host$(id)"]) {
      fs.writeFileSync(path.join(dir, ".env"), `DECK_IP=${bad}\n`);
      assert.throws(() => readDeckAddress({ repoRoot: dir, env: {} }), /not allowed/, bad);
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// The result line and the still screen
// ---------------------------------------------------------------------------

test("the result line is read in the shape the rig tools project reads it", () => {
  assert.deepEqual(parseRecordResult(`\u001b[90m  noise\u001b[0m\n${GOOD_LINE}\n`), {
    mode: "game",
    method: "pipewire-gamescope",
    bytes: 2400000,
    path: "/tmp/deck_record.mkv",
    seconds: 20,
    pluginUi: "expected",
  });
  assert.equal(parseRecordResult("Success! Recording saved"), null);
  assert.equal(parseRecordResult(undefined), null);
  assert.equal(isStillScreen(parseRecordResult(GOOD_LINE)), false);
  assert.equal(isStillScreen(parseRecordResult(STILL_LINE)), true);
  assert.equal(isStillScreen(null), false);
});

test("a still screen is exit 4 with its own sentence, and no film or side file is made", async () => {
  const cases = [
    STILL_LINE,
    // Method failed and only a few bytes, even when the plugin-screen field was not "no".
    "---RECORD_RESULT--- mode=game method=failed bytes=312 path=/tmp/deck_record.mkv seconds=20 plugin_ui=expected",
  ];
  for (const line of cases) {
    const world = makeWorld({
      exitCode: 1,
      output: `Error: Recording failed v1 validation.\n${line}\n`,
      collect: () => ({ resultLine: line, filmPath: null, logFile: "/recordings/DeckRecord_20261123_100000.log" }),
    });
    const code = await runFilm(ARGS, world.deps);
    assert.equal(code, EXIT_STILL_SCREEN);
    assert.equal(world.out.length, 1, "READY was printed before the take, and nothing after");
    const said = world.err.join("\n");
    assert.ok(said.includes("Nothing on the screen moved, so the Deck sent no frames. No film was made."));
    assert.ok(said.includes("DeckRecord_20261123_100000.log"), "points at the Deck's own notes");
    assert.deepEqual(world.moved, []);
    assert.equal(world.files.size, 0);
  }
});

test("a take that failed for any other reason is exit 1 and says what the recorder last said", async () => {
  const world = makeWorld({
    exitCode: 1,
    output: "Error: Failed to download the recording via SCP.\n",
    collect: () => ({ resultLine: GOOD_LINE, filmPath: null, logFile: null }),
  });
  const code = await runFilm(ARGS, world.deps);
  assert.equal(code, EXIT_FAILED);
  assert.match(world.err.join("\n"), /The take ended without a film \(Error: Failed to download the recording via SCP\.\)/);
  assert.deepEqual(world.moved, []);
});

// ---------------------------------------------------------------------------
// Filing the film, the side file and the ledger window
// ---------------------------------------------------------------------------

test("the film is moved to the evidence folder, named after the check, with a side file beside it", async () => {
  const root = makeTempDir("film-file-");
  try {
    const recordings = path.join(root, "recordings");
    const evidence = path.join(root, "evidence");
    fs.mkdirSync(recordings);
    const stamp = "20261123_100000";
    fs.writeFileSync(path.join(recordings, `DeckRecord_${stamp}.result`), `${GOOD_LINE}\n`);
    fs.writeFileSync(path.join(recordings, `DeckRecord_${stamp}_game.mkv`), Buffer.alloc(200_000, 7));
    const old = path.join(recordings, "DeckRecord_20260101_000000_game.mkv");
    fs.writeFileSync(old, Buffer.alloc(10));
    fs.utimesSync(old, new Date("2026-01-01T00:00:00Z"), new Date("2026-01-01T00:00:00Z"));

    const world = makeWorld({ output: `Success! Recording saved to: /c/repo/recordings/DeckRecord_${stamp}_game.mkv\n` });
    world.deps.evidenceDir = () => evidence;
    world.deps.collectRecording = ({ sinceMs, output }) => collectRecording({ recordingsDir: recordings, sinceMs, output });
    world.deps.fileSize = (file) => fs.statSync(file).size;
    world.deps.moveFile = moveFile;
    world.deps.writeText = (file, text) => fs.writeFileSync(file, text, "utf8");
    world.deps.ensureDir = (dir) => fs.mkdirSync(dir, { recursive: true });
    world.deps.fileExists = (file) => fs.existsSync(file);

    const code = await runFilm(ARGS, world.deps);
    assert.equal(code, EXIT_FILMED);
    const film = path.join(evidence, "plan108e-P108E-FILM-WALK.mkv");
    const sidePath = path.join(evidence, "plan108e-P108E-FILM-WALK-film.json");
    assert.equal(fs.statSync(film).size, 200_000, "the new take's film, not last year's");
    assert.equal(fs.existsSync(path.join(recordings, `DeckRecord_${stamp}_game.mkv`)), false, "moved, not copied");
    assert.equal(fs.existsSync(old), true, "an older film is left alone");
    const side = JSON.parse(fs.readFileSync(sidePath, "utf8"));
    assert.equal(side.plan, "108e");
    assert.equal(side.row, "P108E-FILM-WALK");
    assert.equal(side.ready, world.out[0].slice("READY ".length));
    assert.equal(Date.parse(side.ended) - Date.parse(side.ready), 20_000);
    assert.equal(side.seconds, 20);
    assert.equal(side.windowSeconds, 20);
    assert.equal(side.quality, "compressed");
    assert.equal(side.film, "plan108e-P108E-FILM-WALK.mkv");
    assert.equal(side.bytes, 200_000);
    assert.deepEqual(side.result, {
      mode: "game",
      method: "pipewire-gamescope",
      bytes: 2400000,
      path: "/tmp/deck_record.mkv",
      seconds: 20,
      pluginUi: "expected",
    });
    assert.equal("ledger" in side, false, "no ledger unless asked for");
    assert.equal(fs.readFileSync(sidePath)[0], 0x7b, "no byte-order mark");
  } finally {
    fs.rmSync(root, { recursive: true, force: true });
  }
});

test("the ledger window keeps only calls that started between READY and the end", () => {
  const text = [
    JSON.stringify({ ts: "2026-11-23T10:00:09.000Z", tool: "deck_openPlugin", ok: true, durationMs: 800 }),
    JSON.stringify({ ts: "2026-11-23T10:00:10.000Z", tool: "deck_pressButton", ok: true, presses: 1 }),
    "{ not json",
    JSON.stringify({ ts: "2026-11-23T10:00:30.500Z", tool: "deck_readFocus", ok: true, durationMs: 120 }),
    JSON.stringify({ ts: "2026-11-23T10:00:20.000Z", tool: "deck_walkTo", ok: true, presses: 10, durationMs: 4000 }),
    JSON.stringify({ ts: "2026-11-23T10:00:30.000Z", tool: "deck_pressButton", ok: false }),
    JSON.stringify({ tool: "deck_pressButton" }),
    "",
  ].join("\n");
  const kept = filterLedger(text, Date.parse("2026-11-23T10:00:10.000Z"), Date.parse("2026-11-23T10:00:30.000Z"));
  assert.deepEqual(
    kept.calls.map((c) => [c.time, c.name]),
    [
      ["2026-11-23T10:00:10.000Z", "deck_pressButton"],
      ["2026-11-23T10:00:20.000Z", "deck_walkTo"],
      ["2026-11-23T10:00:30.000Z", "deck_pressButton"],
    ],
    "before READY and after the end are left out; the rest is in time order",
  );
  assert.equal(kept.calls[1].presses, 10);
  assert.equal(kept.calls[1].durationMs, 4000);
  assert.equal(kept.skipped, 2, "a line that is not JSON and a line with no time are counted, not fatal");
});

test("with --ledger the side file carries the calls inside the window; an unreadable file does not lose the film", async () => {
  const world = makeWorld({ takeSeconds: 20 });
  world.deps.readText = () => {
    const readyMs = Date.parse(world.out[0].slice("READY ".length));
    return [
      JSON.stringify({ ts: new Date(readyMs - 1).toISOString(), tool: "deck_openPlugin" }),
      JSON.stringify({ ts: new Date(readyMs + 5000).toISOString(), tool: "deck_pressButton", presses: 1 }),
      JSON.stringify({ ts: new Date(readyMs + 20_001).toISOString(), tool: "deck_readPage" }),
    ].join("\n");
  };
  assert.equal(await runFilm([...ARGS, "--ledger", "/runs/ledger/s.ndjson"], world.deps), EXIT_FILMED);
  const side = JSON.parse([...world.files.values()][0]);
  assert.equal(side.ledger.file, "/runs/ledger/s.ndjson");
  assert.deepEqual(
    side.ledger.calls.map((c) => c.name),
    ["deck_pressButton"],
  );

  const broken = makeWorld();
  broken.deps.readText = () => {
    throw new Error("ENOENT: no such file");
  };
  assert.equal(await runFilm([...ARGS, "--ledger", "/runs/none.ndjson"], broken.deps), EXIT_FILMED);
  const brokenSide = JSON.parse([...broken.files.values()][0]);
  assert.deepEqual(brokenSide.ledger.calls, []);
  assert.match(brokenSide.ledger.note, /could not be read/);
  assert.equal(broken.moved.length, 1, "the film is still filed");
});

// ---------------------------------------------------------------------------
// A cancel is a kill switch
// ---------------------------------------------------------------------------

test("Ctrl-C while waiting stops the recorder at once, files nothing and says so", async () => {
  const world = makeWorld({ probeAnswers: [false, false, false, true] });
  const original = world.deps.probe;
  world.deps.probe = async () => {
    const answer = await original();
    if (world.events.filter((e) => e === "probe").length === 2) world.interrupt();
    return answer;
  };
  const code = await runFilm(ARGS, world.deps);
  assert.equal(code, EXIT_FAILED);
  assert.ok(world.events.includes("kill"), "the child is stopped");
  const beforeStop = world.events.slice(0, world.events.indexOf("kill"));
  assert.equal(beforeStop.filter((e) => e === "probe").length, 2, "no question about READY is asked after the stop");
  assert.deepEqual(world.out, [], "READY is never printed after a stop");
  assert.deepEqual(world.moved, []);
  assert.equal(world.files.size, 0);
  assert.ok(world.err.includes("Stopped by hand. No film was made."));
});

// ---------------------------------------------------------------------------
// A take that did not end in a film leaves the Deck clean
// ---------------------------------------------------------------------------

const CLEAN_TEXT = "sudo rm -f /tmp/deck_record.mkv /tmp/bonsai-record.diag /tmp/bonsai-record.result";

/** Presses Ctrl-C when the question has been asked the given numbers of times. */
function pressCtrlCAtQuestion(world, ...counts) {
  const original = world.deps.probe;
  world.deps.probe = async () => {
    const answer = await original();
    if (counts.includes(world.events.filter((e) => e === "probe").length)) world.interrupt();
    return answer;
  };
}

test("the clean-up is `ssh <user>@<address> 'sudo rm -f ...'` with fixed text only", () => {
  assert.deepEqual(buildCleanCommand({ address: "192.168.86.52", user: "deck" }), {
    command: "ssh",
    args: ["deck@192.168.86.52", CLEAN_TEXT],
  });
  assert.equal(buildCleanCommand({ address: "10.0.0.5", user: "deck" }).args[1], CLEAN_TEXT, "only the address can differ");
});

test("after every way a take can end without a film the Deck is cleaned once, after its recorder is gone, with nothing typed", async () => {
  const stopped = makeWorld({ probeAnswers: [false, false] });
  pressCtrlCAtQuestion(stopped, 2);
  const ways = {
    "never started": [makeWorld({ probeAnswers: [] }), EXIT_NEVER_READY],
    "script stopped by itself": [makeWorld({ endAtStart: { code: 1, output: "Error: no address\n" } }), EXIT_NEVER_READY],
    "still screen": [
      makeWorld({
        exitCode: 1,
        output: STILL_LINE,
        collect: () => ({ resultLine: STILL_LINE, filmPath: null, logFile: null }),
      }),
      EXIT_STILL_SCREEN,
    ],
    "failed take": [
      makeWorld({
        exitCode: 1,
        output: "Error: Failed to download the recording via SCP.\n",
        collect: () => ({ resultLine: GOOD_LINE, filmPath: null, logFile: null }),
      }),
      EXIT_FAILED,
    ],
    "stopped by hand": [stopped, EXIT_FAILED],
  };
  for (const [name, [world, expected]] of Object.entries(ways)) {
    const code = await runFilm([...ARGS, "--ledger", "/runs/typed-by-a-person.ndjson"], world.deps);
    assert.equal(code, expected, name);
    assert.equal(world.cleanCalls.length, 1, `${name}: the clean-up is sent exactly once`);
    assert.deepEqual(world.cleanCalls[0].args, [], `${name}: nothing a person typed goes into it`);
    assert.equal(world.cleanCalls[0].afterGone, true, `${name}: sent only after the question said the recorder is gone`);
    assert.ok(world.events.lastIndexOf("clean") > world.events.lastIndexOf("probe"), `${name}: after the last question`);
    assert.ok(world.err.some((l) => l.startsWith("Cleaned the Deck")), `${name}: says what was cleaned`);
  }
});

test("a film that was filed leaves nothing to clean, so the Deck is not touched", async () => {
  const world = makeWorld();
  assert.equal(await runFilm(ARGS, world.deps), EXIT_FILMED);
  assert.equal(world.cleanCalls.length, 0);
  assert.equal(world.events.filter((e) => e === "probe").length, 1, "no question after the film is filed");
});

test("the clean-up waits while the Deck's recorder is still running, then sends", async () => {
  // Stopped at the second question; the Deck's recorder then answers yes twice more before it is gone.
  const world = makeWorld({ probeAnswers: [false, false, true, true, false] });
  pressCtrlCAtQuestion(world, 2);
  assert.equal(await runFilm(ARGS, world.deps), EXIT_FAILED);
  const afterStop = world.events.slice(world.events.indexOf("kill"));
  assert.equal(afterStop.filter((e) => e === "probe").length, 3, "asked until the answer was no");
  assert.equal(afterStop.indexOf("clean"), afterStop.length - 1, "the clean-up is the last thing sent");
  assert.ok(world.err.some((l) => l.startsWith("Waiting for the Deck's recorder to end")));
});

test("a second Ctrl-C skips the wait, and the clean-up is still sent", async () => {
  const world = makeWorld({ probeAnswers: [false, false, ...Array(400).fill(true)] });
  pressCtrlCAtQuestion(world, 2, 4);
  assert.equal(await runFilm(ARGS, world.deps), EXIT_FAILED);
  assert.equal(world.events.filter((e) => e === "probe").length, 4, "no more questions after the second Ctrl-C");
  assert.equal(world.cleanCalls.length, 1);
  assert.ok(world.err.includes("Did not wait for the Deck's recorder to end."));
});

test("the wait for the Deck's recorder stops at 200 seconds and the clean-up goes ahead, saying so", async () => {
  const world = makeWorld({
    exitCode: 1,
    output: STILL_LINE,
    probeAnswers: Array(400).fill(true),
    collect: () => ({ resultLine: STILL_LINE, filmPath: null, logFile: null }),
  });
  assert.equal(await runFilm(ARGS, world.deps), EXIT_STILL_SCREEN);
  const afterReady = world.events.slice(world.events.findIndex((e) => e.startsWith("out:READY")));
  const questions = afterReady.filter((e) => e === "probe").length;
  assert.ok(questions >= 200 && questions <= 202, `${questions} questions`);
  assert.equal(CLEANUP_WAIT_MS, 200_000);
  assert.equal(world.cleanCalls.length, 1);
  assert.ok(world.err.includes("The Deck's recorder was still running after 200 seconds."));
});

test("a clean-up that fails is said plainly and does not change the exit code", async () => {
  for (const make of [
    () => makeWorld({ probeAnswers: [], cleanResult: { ok: false, reason: "sudo: a terminal is required" } }),
    () => {
      const world = makeWorld({ probeAnswers: [] });
      world.deps.cleanDeck = async () => {
        throw new Error("sudo: a terminal is required");
      };
      return world;
    },
  ]) {
    const world = make();
    assert.equal(await runFilm(ARGS, world.deps), EXIT_NEVER_READY);
    const said = world.err.join("\n");
    assert.match(said, /Could not clean the Deck \(sudo: a terminal is required\)\./);
    assert.match(said, /next run of scripts\/record-deck\.sh removes it/);
    assert.doesNotMatch(said, /Cleaned the Deck/);
  }
});

// ---------------------------------------------------------------------------
// Never file another take's film
// ---------------------------------------------------------------------------

test("a fresh film from another take in the folder is never picked up as this take's", () => {
  const dir = makeTempDir("film-other-");
  try {
    const since = Date.now() - 1000;
    fs.writeFileSync(path.join(dir, "DeckRecord_20261123_090000_game.mkv"), Buffer.alloc(200_000));
    fs.writeFileSync(path.join(dir, "DeckRecord_20261123_090000.result"), `${GOOD_LINE}\n`);

    // Its own result file did not download and its output named no film: the other chat's fresh film stays put.
    const none = collectRecording({ recordingsDir: dir, sinceMs: since, output: "Error: Failed to download.\n" });
    assert.equal(none.filmPath, null, "no stamp, no film, although a fresh film is there");
    assert.equal(none.resultLine, null, "and the other take's fresh result file is not read either");
    // The output names this take's stamp, but its film never arrived: still not the other film, nor its result.
    const missing = collectRecording({
      recordingsDir: dir,
      sinceMs: since,
      output: "Success! Recording saved to: /c/repo/recordings/DeckRecord_20261123_100000_game.mkv\n",
    });
    assert.equal(missing.filmPath, null);
    assert.equal(missing.resultLine, null, "another take's result file is not read either");

    // Its own film arrives beside the other one: the stamp in its own output picks it.
    fs.writeFileSync(path.join(dir, "DeckRecord_20261123_100000_game.mkv"), Buffer.alloc(300_000));
    const own = collectRecording({
      recordingsDir: dir,
      sinceMs: since,
      output: "\u001b[32mSuccess! Recording saved to: /c/repo/recordings/DeckRecord_20261123_100000_game.mkv\u001b[0m\n",
    });
    assert.equal(path.basename(own.filmPath), "DeckRecord_20261123_100000_game.mkv");
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// ---------------------------------------------------------------------------
// The command line wrapper
// ---------------------------------------------------------------------------

test("the wrapper refuses a bad row before it reads the Deck's address or starts anything", async () => {
  const dir = makeTempDir("film-cli-");
  const said = [];
  const realError = console.error;
  console.error = (...args) => said.push(args.join(" "));
  try {
    const code = await runCli(["--plan", "108e", "--row", "a b", "--seconds", "20"], { repoRoot: dir, env: {} });
    assert.equal(code, EXIT_DID_NOT_START);
    assert.match(said.join("\n"), /--row may hold only letters, digits and dashes/);
    assert.doesNotMatch(said.join("\n"), /DECK_IP/, "the row was refused first");
    said.length = 0;
    const noAddress = await runCli(ARGS, { repoRoot: dir, env: {} });
    assert.equal(noAddress, EXIT_DID_NOT_START);
    assert.match(said.join("\n"), /DECK_IP.*Nothing was started/);
  } finally {
    console.error = realError;
    fs.rmSync(dir, { recursive: true, force: true });
  }
});
