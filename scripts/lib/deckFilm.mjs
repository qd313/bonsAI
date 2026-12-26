/**
 * Title: The film command's engine
 * Purpose: Films one Deck check while the controller rig presses. It starts the PC's recorder script
 *          (scripts/record-deck.sh, game mode) as a child, asks the Deck once a second, for at most 30
 *          seconds, whether the recorder is running, and says `READY <time>` the moment it is, so the
 *          one who presses starts on that line and not on a guess. When the take ends it files the film in
 *          the workshop's evidence folder under the check's own name, beside a small side file with the
 *          take's times, the recorder's own result and, if asked, the rig calls made inside the window.
 *          A screen where nothing moved is its own plain answer ("no frames came"), not a failure. After
 *          any take that does not end in a filed film (a stop by hand, no recorder, a still screen, a
 *          failure) it waits for the Deck's recorder to end and clears what it left in the Deck's memory.
 * Used for: scripts/deck_film_check.mjs (the command line wrapper). Tested by
 *          scripts/deck_film_check.test.mjs, which injects stand-ins for the record command and the
 *          "is it running" question and never touches the Deck.
 * Does not: Press anything, read any file on the Deck, remove anything on the Deck except the three
 *          fixed files the recorder writes in /tmp, change scripts/record-deck.sh or the Deck-side
 *          scripts (they are copies of the rig tools project's), or build a command line out of text a
 *          person typed: the only values that reach a program are checked against a short pattern, and
 *          programs are started with an argument list, never a shell string.
 * How it works: parseArgs() refuses a bad plan or row, a time over the limit and any option but the five
 *          allowed, before anything starts. runFilm() starts the recorder through its start dependency, then
 *          waitForReady() asks the probe (buildProbeCommand() is `ssh <user>@<address> 'pgrep -x
 *          gst-launch-1.0'`) once a second. On no answer in time it stops the recorder and returns 3. On an
 *          answer it prints READY and waits for the child to end. collectRecording() then finds the
 *          recorder's result line and the downloaded film under recordings/. classifyRecording() turns
 *          that into film, still or failed (a still screen returns 4). A film is moved by moveFile() to
 *          plan<plan>-<ROW>.mkv, and buildSideFile() and filterLedger() make the side file. On any other
 *          outcome waitForRecorderGone() asks the probe until the Deck's recorder is gone (at most 200
 *          seconds; a second Ctrl-C skips the wait), then buildCleanCommand() is `ssh <user>@<address>
 *          'sudo rm -f /tmp/deck_record.mkv /tmp/bonsai-record.diag /tmp/bonsai-record.result'`, fixed
 *          text, the same as scripts/record-deck.sh sends. What was cleaned, or why not, goes to standard
 *          error. collectRecording() files only a film whose time stamp is this take's own.
 */
import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import { readEnvFileSetting, evidenceDir } from "./workshop.mjs";

export const EXIT_FILMED = 0;
export const EXIT_FAILED = 1;
export const EXIT_DID_NOT_START = 2;
export const EXIT_NEVER_READY = 3;
export const EXIT_STILL_SCREEN = 4;

/** The five options, and the only ones, the command takes. */
export const OPTIONS = ["--plan", "--row", "--seconds", "--quality", "--ledger"];
export const USAGE =
  "node scripts/deck_film_check.mjs --plan <plan> --row <ROW> --seconds <N> [--quality compressed|full] [--ledger <file>]";
export const NAME_PATTERN = /^[A-Za-z0-9-]+$/;
/** A take shorter than this cannot be told apart from "the recorder never started" by a once-a-second question. */
export const MIN_SECONDS = 5;
/** The Deck keeps the film in memory until it is copied off, so a take has a ceiling (compressed 180, full 30). */
export const MAX_SECONDS = { compressed: 180, full: 30 };
export const READY_WAIT_MS = 30_000;
export const PROBE_INTERVAL_MS = 1000;
export const PROBE_TIMEOUT_MS = 5000;
/** A film of fewer bytes than this, with the method "failed", is an empty file: no frames came. */
export const FEW_BYTES = 4096;
export const PROBE_REMOTE_COMMAND = "pgrep -x gst-launch-1.0";
/** After a stopped or failed take: how long to wait for the Deck's recorder to end (its own limit is about 188 s). */
export const CLEANUP_WAIT_MS = 200_000;
export const CLEANUP_TIMEOUT_MS = 20_000;
/** The same fixed text scripts/record-deck.sh:84 sends: the film, the Deck's notes and the result file, all in memory. */
export const CLEAN_REMOTE_COMMAND = "sudo rm -f /tmp/deck_record.mkv /tmp/bonsai-record.diag /tmp/bonsai-record.result";

export const MESSAGES = {
  neverStarted: "The recorder never started on the Deck.",
  still: "Nothing on the screen moved, so the Deck sent no frames. No film was made.",
};

const ADDRESS_PATTERN = /^[A-Za-z0-9][A-Za-z0-9.:-]*$/;
const USER_PATTERN = /^[A-Za-z_][A-Za-z0-9_-]*$/;
const RESULT_RE =
  /---RECORD_RESULT---\s+mode=(\S+)\s+method=(\S+)\s+bytes=(\d+)\s+path=(\S+)\s+seconds=(\d+)\s+plugin_ui=(\S+)/;
const ANSI_RE = /\x1b\[[0-9;]*m/g;

function refuse(message) {
  return { ok: false, message };
}

/** Checks the command line. Returns { ok: true, options } or { ok: false, message }; starts nothing. */
export function parseArgs(argv) {
  const values = {};
  for (let i = 0; i < argv.length; i += 2) {
    const name = argv[i];
    if (!OPTIONS.includes(name)) {
      return refuse(`Unknown option: ${name}. The options are ${OPTIONS.join(", ")}.`);
    }
    if (name in values) return refuse(`${name} was given twice.`);
    const value = argv[i + 1];
    if (value === undefined || OPTIONS.includes(value)) return refuse(`${name} needs a value.`);
    values[name] = value;
  }
  for (const needed of ["--plan", "--row", "--seconds"]) {
    if (!(needed in values)) return refuse(`${needed} is needed.`);
  }
  if (!NAME_PATTERN.test(values["--plan"])) {
    return refuse("--plan may hold only letters, digits and dashes.");
  }
  if (!NAME_PATTERN.test(values["--row"])) {
    return refuse("--row may hold only letters, digits and dashes.");
  }
  const quality = values["--quality"] ?? "compressed";
  if (!(quality in MAX_SECONDS)) return refuse("--quality must be compressed or full.");
  if (!/^[0-9]+$/.test(values["--seconds"])) return refuse("--seconds must be a whole number.");
  const seconds = Number(values["--seconds"]);
  if (seconds < MIN_SECONDS) return refuse(`--seconds must be at least ${MIN_SECONDS}.`);
  if (seconds > MAX_SECONDS[quality]) {
    return refuse(
      `--seconds is at most ${MAX_SECONDS[quality]} at ${quality} quality, ` +
        "because the Deck keeps the film in memory until it is copied off.",
    );
  }
  return {
    ok: true,
    options: {
      plan: values["--plan"],
      row: values["--row"],
      seconds,
      quality,
      ledger: values["--ledger"] ?? null,
    },
  };
}

/** The Deck's address and user, taken the way scripts/deck/deck-remote-common.sh takes them: .env first, then the environment. */
export function readDeckAddress({ repoRoot, env = process.env }) {
  const envFile = path.join(repoRoot, ".env");
  const address = (readEnvFileSetting(envFile, "DECK_IP") ?? env.DECK_IP ?? "").trim();
  const user = (readEnvFileSetting(envFile, "DECK_USER") ?? env.DECK_USER ?? "deck").trim();
  if (!address) {
    throw new Error("The Deck's address is not set: put DECK_IP in the .env file at the repo's top folder.");
  }
  if (!ADDRESS_PATTERN.test(address) || !USER_PATTERN.test(user)) {
    throw new Error("DECK_IP or DECK_USER in .env holds a character that is not allowed in an address or a user name.");
  }
  return { address, user };
}

/** The "is the recorder running" question as a program and an argument list: nothing between `ssh` and the address. */
export function buildProbeCommand({ address, user }) {
  return { command: "ssh", args: [`${user}@${address}`, PROBE_REMOTE_COMMAND] };
}

/** The clean-up as a program and an argument list: fixed text only, nothing a person typed is in it. */
export function buildCleanCommand({ address, user }) {
  return { command: "ssh", args: [`${user}@${address}`, CLEAN_REMOTE_COMMAND] };
}

/** The recorder's result line as the rig tools project reads it (captureOrchestrator.ts), or null. */
export function parseRecordResult(text) {
  const found = RESULT_RE.exec(String(text ?? "").replace(ANSI_RE, ""));
  if (!found) return null;
  return {
    mode: found[1],
    method: found[2],
    bytes: Number(found[3]),
    path: found[4],
    seconds: Number(found[5]),
    pluginUi: found[6],
  };
}

/** No frames came: the result says the plugin screen was not recorded, or it failed and left an empty file. */
export function isStillScreen(result) {
  if (!result) return false;
  return result.pluginUi === "no" || (result.method === "failed" && result.bytes < FEW_BYTES);
}

/** "film", "still" or "failed" for one finished take. */
export function classifyRecording({ exitCode, result, filmPath }) {
  if (isStillScreen(result)) return "still";
  if (exitCode === 0 && filmPath) return "film";
  return "failed";
}

/** The rig calls (from the rig's run-log lines, one JSON object each) that started between two times, oldest first. */
export function filterLedger(text, fromMs, toMs) {
  const calls = [];
  let skipped = 0;
  for (const raw of String(text ?? "").split(/\r?\n/)) {
    if (!raw.trim()) continue;
    let line;
    try {
      line = JSON.parse(raw);
    } catch {
      skipped += 1;
      continue;
    }
    const at = typeof line?.ts === "string" ? Date.parse(line.ts) : NaN;
    if (!Number.isFinite(at) || typeof line.tool !== "string") {
      skipped += 1;
      continue;
    }
    if (at < fromMs || at > toMs) continue;
    const call = { time: line.ts, name: line.tool };
    if (Number.isFinite(line.durationMs)) call.durationMs = line.durationMs;
    if (Number.isFinite(line.presses)) call.presses = line.presses;
    calls.push({ at, call });
  }
  calls.sort((a, b) => a.at - b.at);
  return { calls: calls.map((c) => c.call), skipped };
}

/** The side file's content: the take's times, what the recorder said, and (when asked for) the rig calls in the window. */
export function buildSideFile({ options, readyMs, endedMs, filmName, bytes, result, ledger }) {
  const side = {
    formatVersion: 1,
    plan: options.plan,
    row: options.row,
    ready: new Date(readyMs).toISOString(),
    ended: new Date(endedMs).toISOString(),
    seconds: options.seconds,
    windowSeconds: Math.round((endedMs - readyMs) / 100) / 10,
    quality: options.quality,
    film: filmName,
    bytes,
    result,
  };
  if (ledger) side.ledger = ledger;
  return side;
}

/** Asks the probe once an interval until it answers yes, the recorder ends, or the time is up. */
export async function waitForReady({ probe, sleep, now, recorder, timeoutMs = READY_WAIT_MS, intervalMs = PROBE_INTERVAL_MS }) {
  const began = now();
  for (;;) {
    if (recorder.hasExited()) return { ready: false, reason: "exited" };
    if (await probe()) return { ready: true, atMs: now() };
    if (now() - began >= timeoutMs) return { ready: false, reason: "timeout" };
    await sleep(intervalMs);
  }
}

function lastLine(text) {
  const lines = String(text ?? "")
    .replace(ANSI_RE, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length ? lines[lines.length - 1] : "";
}

/**
 * The whole command, with everything that touches the world handed in as `deps`: startRecorder, probe, sleep,
 * now, watchInterrupt, evidenceDir, collectRecording, fileSize, moveFile, writeText, readText, ensureDir,
 * fileExists, out (standard output), err (standard error). Returns the exit code.
 */
export async function runFilm(argv, deps) {
  const parsed = parseArgs(argv);
  if (!parsed.ok) {
    deps.err(`${parsed.message} Nothing was started.`);
    deps.err(`Usage: ${USAGE}`);
    return EXIT_DID_NOT_START;
  }
  const options = parsed.options;
  let dir;
  try {
    dir = deps.evidenceDir();
  } catch (e) {
    deps.err(`${e.message} Nothing was started.`);
    return EXIT_DID_NOT_START;
  }
  const baseName = `plan${options.plan}-${options.row}`;
  const filmPath = path.join(dir, `${baseName}.mkv`);
  const sidePath = path.join(dir, `${baseName}-film.json`);

  const startedMs = deps.now();
  const recorder = deps.startRecorder({ seconds: options.seconds, quality: options.quality });
  // The first Ctrl-C stops the recorder here; a second one skips the wait for the Deck's recorder to end.
  const state = { interrupted: false, skipWait: false, presses: 0 };
  const stopWatching = deps.watchInterrupt(() => {
    state.presses += 1;
    if (state.presses === 1) {
      state.interrupted = true;
      recorder.kill();
    } else {
      state.skipWait = true;
    }
  });
  try {
    const code = await takeFilm({ deps, options, recorder, state, startedMs, dir, filmPath, sidePath });
    // Anything but a filed film leaves the Deck's recorder running or its files in memory: clear that away.
    if (code !== EXIT_FILMED) await cleanUpDeck(deps, state);
    return code;
  } finally {
    stopWatching();
  }
}

/** Asks the probe until the Deck's recorder is gone, the time is up, or a second Ctrl-C says stop waiting. */
export async function waitForRecorderGone({ probe, sleep, now, state, onWaiting, capMs = CLEANUP_WAIT_MS, intervalMs = PROBE_INTERVAL_MS }) {
  const began = now();
  let said = false;
  for (;;) {
    if (state.skipWait) return "skipped";
    if (!(await probe())) return "gone";
    if (state.skipWait) return "skipped";
    if (now() - began >= capMs) return "timeout";
    if (!said) {
      said = true;
      onWaiting();
    }
    await sleep(intervalMs);
  }
}

/** After a take that did not end in a film: wait for the Deck's recorder to end, then remove what it left in memory. */
async function cleanUpDeck(deps, state) {
  const waited = await waitForRecorderGone({
    probe: deps.probe,
    sleep: deps.sleep,
    now: deps.now,
    state,
    onWaiting: () => deps.err("Waiting for the Deck's recorder to end before cleaning up (Ctrl-C again to skip the wait)."),
  });
  if (waited === "skipped") deps.err("Did not wait for the Deck's recorder to end.");
  if (waited === "timeout") deps.err(`The Deck's recorder was still running after ${CLEANUP_WAIT_MS / 1000} seconds.`);
  let cleaned;
  try {
    cleaned = await deps.cleanDeck();
  } catch (e) {
    cleaned = { ok: false, reason: e.message };
  }
  if (cleaned.ok) {
    deps.err("Cleaned the Deck: removed the unfinished recording and its two small notes files from its memory disk.");
  } else {
    deps.err(
      `Could not clean the Deck (${cleaned.reason}). The unfinished recording may still be in its memory disk; ` +
        "the next run of scripts/record-deck.sh removes it.",
    );
  }
}

/** One take, from waiting for READY to filing the film. Returns the exit code; never touches the Deck beyond the probe. */
async function takeFilm({ deps, options, recorder, state, startedMs, dir, filmPath, sidePath }) {
  const waited = await waitForReady({ probe: deps.probe, sleep: deps.sleep, now: deps.now, recorder });
  if (!waited.ready) {
    recorder.kill();
    const ended = await Promise.race([recorder.exited, deps.sleep(3000).then(() => ({ code: -1, output: "" }))]);
    if (state.interrupted) {
      deps.err("Stopped by hand. No film was made.");
      return EXIT_FAILED;
    }
    deps.err(MESSAGES.neverStarted);
    if (waited.reason === "exited") {
      const why = lastLine(ended.output);
      deps.err(`The recorder script stopped by itself first${why ? `: ${why}` : "."}`);
    }
    return EXIT_NEVER_READY;
  }
  const readyMs = waited.atMs;
  deps.out(`READY ${new Date(readyMs).toISOString()}`);
  deps.err(`Filming for ${options.seconds} seconds (${options.quality} quality). Press now.`);

  const done = await recorder.exited;
  const endedMs = deps.now();
  if (state.interrupted) {
    deps.err("Stopped by hand. No film was filed.");
    return EXIT_FAILED;
  }

  const found = deps.collectRecording({ sinceMs: startedMs, output: done.output });
  const result = found.resultLine ? parseRecordResult(found.resultLine) : null;
  const outcome = classifyRecording({ exitCode: done.code, result, filmPath: found.filmPath });
  const logNote = found.logFile ? ` The Deck's own notes for this take are in ${found.logFile}.` : "";
  if (outcome === "still") {
    deps.err(MESSAGES.still + logNote);
    return EXIT_STILL_SCREEN;
  }
  if (outcome === "failed") {
    const why = lastLine(done.output);
    deps.err(`The take ended without a film${why ? ` (${why})` : ""}.${logNote}`);
    return EXIT_FAILED;
  }

  const bytes = deps.fileSize(found.filmPath);
  let ledger = null;
  if (options.ledger) {
    try {
      const kept = filterLedger(deps.readText(options.ledger), readyMs, endedMs);
      ledger = { file: options.ledger, from: new Date(readyMs).toISOString(), to: new Date(endedMs).toISOString(), ...kept };
    } catch (e) {
      ledger = { file: options.ledger, calls: [], note: `The run-log file could not be read: ${e.message}` };
      deps.err(ledger.note);
    }
  }
  const replaced = deps.fileExists(filmPath);
  try {
    deps.ensureDir(dir);
    deps.moveFile(found.filmPath, filmPath);
  } catch (e) {
    deps.err(`The film could not be moved to ${filmPath} (${e.message}). It is still at ${found.filmPath}.`);
    return EXIT_FAILED;
  }
  const side = buildSideFile({ options, readyMs, endedMs, filmName: path.basename(filmPath), bytes, result, ledger });
  deps.writeText(sidePath, `${JSON.stringify(side, null, 2)}\n`);
  deps.err(`${replaced ? "Replaced the earlier film of the same name. " : ""}Film: ${filmPath}`);
  deps.err(`Times: ${sidePath}`);
  return EXIT_FILMED;
}

// ---------------------------------------------------------------------------
// The real stand-ins for the world. Tests never use these.
// ---------------------------------------------------------------------------

function stopProcessTree(child, platform) {
  if (!child.pid) return;
  if (platform === "win32") {
    // Windows only stops the shell, not the ssh it started, unless the whole tree is asked.
    spawn("taskkill", ["/PID", String(child.pid), "/T", "/F"], { stdio: "ignore", windowsHide: true });
  } else {
    child.kill("SIGTERM");
  }
}

/** Where Git's bash lives on Windows (a bare `bash` can be the Linux subsystem's, which has no ssh keys or repo path). */
export function findBash({ platform = process.platform, exists = fs.existsSync } = {}) {
  if (platform !== "win32") return "bash";
  for (const candidate of ["C:\\Program Files\\Git\\bin\\bash.exe", "C:\\Program Files (x86)\\Git\\bin\\bash.exe"]) {
    if (exists(candidate)) return candidate;
  }
  return "bash";
}

/** Moves a file, copying and deleting when the two folders are on different drives. */
export function moveFile(from, to) {
  try {
    fs.renameSync(from, to);
  } catch (e) {
    if (e.code !== "EXDEV") throw e;
    fs.copyFileSync(from, to);
    fs.unlinkSync(from);
  }
}

/** Finds the recorder's result line and the downloaded film under recordings/, among files newer than the start. */
export function collectRecording({ recordingsDir, sinceMs, output }) {
  const fresh = (name) => {
    try {
      return fs.statSync(path.join(recordingsDir, name)).mtimeMs >= sinceMs - 2000;
    } catch {
      return false;
    }
  };
  let names = [];
  try {
    names = fs.readdirSync(recordingsDir);
  } catch {
    names = [];
  }
  const newest = (list) =>
    list.sort((a, b) => fs.statSync(path.join(recordingsDir, b)).mtimeMs - fs.statSync(path.join(recordingsDir, a)).mtimeMs)[0];
  // This take's stamp is the one its own script printed (a file name in its output, e.g. "Recording saved to:").
  // A take's film is never taken without it: a stamp found by looking at the folder could be another chat's
  // take, and its fresh film or result file must never be filed as this one.
  const printed = /DeckRecord_(\d{8}_\d{6})/.exec(String(output ?? ""));
  const stamp = printed ? printed[1] : null;
  let resultLine = parseRecordResult(output) ? output : null;
  if (!resultLine && stamp && names.includes(`DeckRecord_${stamp}.result`)) {
    try {
      resultLine = fs.readFileSync(path.join(recordingsDir, `DeckRecord_${stamp}.result`), "utf8");
    } catch {
      resultLine = null;
    }
  }
  const ownFilms = stamp ? names.filter((n) => n.startsWith(`DeckRecord_${stamp}_`) && n.endsWith(".mkv") && fresh(n)) : [];
  const filmName = newest(ownFilms);
  const logName = stamp && names.includes(`DeckRecord_${stamp}.log`) ? `DeckRecord_${stamp}.log` : null;
  return {
    resultLine,
    filmPath: filmName ? path.join(recordingsDir, filmName) : null,
    logFile: logName ? path.join(recordingsDir, logName) : null,
  };
}

/** Starts scripts/record-deck.sh in game mode as a child that is never given a shell string. */
function startRecorderProcess({ repoRoot, platform, seconds, quality }) {
  const script = path.join(repoRoot, "scripts", "record-deck.sh");
  const child = spawn(findBash({ platform }), [script, "--mode", "game", "--seconds", String(seconds), "--quality", quality], {
    cwd: repoRoot,
    stdio: ["ignore", "pipe", "pipe"],
    windowsHide: true,
  });
  let output = "";
  const take = (chunk) => {
    output = (output + chunk.toString("utf8")).slice(-65536);
  };
  child.stdout.on("data", take);
  child.stderr.on("data", take);
  let exited = false;
  const done = new Promise((resolve) => {
    let settled = false;
    const finish = (code) => {
      if (settled) return;
      settled = true;
      exited = true;
      resolve({ code, output });
    };
    child.on("error", (e) => {
      output += `\n${e.message}`;
      finish(-1);
    });
    child.on("close", (code) => finish(code ?? -1));
  });
  return { exited: done, hasExited: () => exited, kill: () => stopProcessTree(child, platform) };
}

/** Asks the Deck, with a time limit, whether the recorder process exists. True only when `pgrep` found one. */
function probeDeck({ command, args }) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: "ignore", windowsHide: true });
    const timer = setTimeout(() => child.kill(), PROBE_TIMEOUT_MS);
    child.on("error", () => {
      clearTimeout(timer);
      resolve(false);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0);
    });
  });
}

/** Removes what an unfinished take left in the Deck's memory disk, with a time limit. Resolves { ok } or { ok: false, reason }. */
function cleanDeckProcess({ command, args }) {
  return new Promise((resolve) => {
    const child = spawn(command, args, { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
    let said = "";
    child.stderr.on("data", (chunk) => {
      said = (said + chunk.toString("utf8")).slice(-2000);
    });
    const timer = setTimeout(() => child.kill(), CLEANUP_TIMEOUT_MS);
    child.on("error", (e) => {
      clearTimeout(timer);
      resolve({ ok: false, reason: e.message });
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      resolve(code === 0 ? { ok: true } : { ok: false, reason: lastLine(said) || `ssh ended with code ${code}` });
    });
  });
}

/** The real world, for the command line wrapper. Throws one plain sentence when the Deck's address is missing or odd. */
export function makeDefaultDeps({ repoRoot, env = process.env, platform = process.platform, proc = process } = {}) {
  const deck = readDeckAddress({ repoRoot, env });
  const probeCommand = buildProbeCommand(deck);
  const cleanCommand = buildCleanCommand(deck);
  const recordingsDir = path.join(repoRoot, "recordings");
  return {
    startRecorder: ({ seconds, quality }) => startRecorderProcess({ repoRoot, platform, seconds, quality }),
    probe: () => probeDeck(probeCommand),
    cleanDeck: () => cleanDeckProcess(cleanCommand),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
    watchInterrupt: (onStop) => {
      proc.on("SIGINT", onStop);
      return () => proc.removeListener("SIGINT", onStop);
    },
    evidenceDir: () => evidenceDir({ repoRoot, env }),
    collectRecording: ({ sinceMs, output }) => collectRecording({ recordingsDir, sinceMs, output }),
    fileSize: (file) => fs.statSync(file).size,
    moveFile,
    writeText: (file, text) => fs.writeFileSync(file, text, "utf8"),
    readText: (file) => fs.readFileSync(file, "utf8"),
    ensureDir: (dir) => fs.mkdirSync(dir, { recursive: true }),
    fileExists: (file) => fs.existsSync(file),
    out: (line) => process.stdout.write(`${line}\n`),
    err: (line) => process.stderr.write(`${line}\n`),
  };
}
