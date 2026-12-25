#!/usr/bin/env node
/**
 * Title: The pretend Kids lock (the plugin's screen hears "locked" from Steam's parental function)
 *
 * Purpose: Makes the plugin on the Deck behave as it would under Steam's parental lock, for at most ten minutes,
 *          without touching Steam's real parental settings and without any PIN. The plugin hears about the lock
 *          through one function, SteamClient.Parental.RegisterForParentalSettingsChanges. This wraps that function
 *          in Steam's shared page so it answers "locked", and loads the plugin's screen part again so the plugin
 *          asks the wrapped one.
 * Used for: the Deck rows that need a locked plugin (PERM-KIDS, TABS-KIDS). Everything found with it is written
 *          as "pretend lock". Run from the PC (Node, and SSH to the Deck):
 *              node scripts/deck/pretend_lock.mjs              turn on, stay, turn off at ten minutes or Ctrl+C
 *              node scripts/deck/pretend_lock.mjs --off        turn off (from anywhere, any time)
 *              node scripts/deck/pretend_lock.mjs --status     say whether it is on, and whether Steam's own is back
 *          Other options: --minutes 1 to 10 (10 if not said), --host deck@<ip>. Every run prints lines that start
 *          "pretend lock:", and the first kind prints READY once the plugin has heard "locked".
 * Solves: Nobody may set a parental PIN on the maintainer's Deck just to look at the locked screens, so these
 *          looks stayed owed.
 *
 * THE BACK END IS FOOLED TOO. It has no reading of Steam's lock of its own: it believes what the screen tells it
 * (set_kids_lock_state). So under the pretend lock it refuses what a real lock makes it refuse, and it stops a
 * download that is running, as it would for real. Do not turn this on while something is downloading.
 *
 * What a pretend lock proves: what the plugin shows, refuses and saves once it has been told "locked", on both
 *          sides, and that it lets go again once told "not locked".
 * What it does NOT prove, so these stay owed for the real lock on a child account:
 *          - that Steam itself says "locked" there, in the words the plugin reads, and how soon;
 *          - a Deck that starts up already locked (here the back end has been running unlocked before);
 *          - the lock going on or off while the plugin runs, as Steam reports it;
 *          - what Steam itself hides or blocks under a real lock, including whether the panel can be opened at all.
 *
 * Does not: Call anything that sets or unlocks Steam's parental controls. Read the settings or password fields
 *          that come with Steam's answer. Change a saved plugin setting. Press anything. Restart the back end.
 *          Close or open Quick Access: after turning on, close and open it yourself, because an open panel keeps
 *          the old screen part. Turn on while a game is running (loading a screen part under a game has frozen
 *          Steam before): turn it on first, then start the game. Turning off loads nothing again, so it is safe
 *          with a game running, and so is the time limit. Nor can it pick who hears it: any other part of Steam's
 *          page that asks the function for the first time during these minutes hears "locked" too, and is told the
 *          truth at turn-off.
 *
 * How it ends: the ten-minute timer is inside Steam's page, so it ends even if this PC sleeps or the script is
 *          killed. Ctrl+C and --off do the same work. That work: put the original function back and compare it;
 *          move the plugin's listeners onto the original, so they hear Steam again; tell the back end what Steam
 *          says and read its answer. What stays in the page until Steam restarts is a note of the last run (it
 *          holds the original function, so --status can compare again later). It changes nothing.
 *
 * How it reaches the Deck: an SSH tunnel from a free port on this PC to the Deck's own debugging port (the one
 *          the rig and the other Deck scripts use), opened for one step and closed again.
 *
 * Exit code: 0 done as asked; 1 it could not, or could not be sure it turned off; 2 the arguments were wrong.
 */
import net from "node:net";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { DEFAULT_HOST, buildSshArgs, sshRun } from "../deck_ask_rows.mjs";

const __filename = fileURLToPath(import.meta.url);
const PAGE_TITLE = "SharedJSContext"; // Steam's hidden page, where every plugin's code runs
const DEBUG_PORT = 8080;
const MAX_MINUTES = 10;
const POLL_MS = 15000; // while staying: how often to look whether it was turned off elsewhere
const PAGE_DEFAULTS = { plugin: "bonsAI", readWaitMs: 2000, settleMs: 1500, loadWaitMs: 8000 };
const GAME_CMD = "pgrep -f '[S]teamLaunch AppId'";
const MARK = "pretend lock:";

/**
 * Everything that happens inside Steam's page. Sent to the Deck as text, so it uses nothing from this file.
 * cmd is "on", "off" or "status". The answer is a plain object.
 */
async function pretendLockPage(cmd, cfg) {
  var KEY = "__bonsaiPretendLock";
  var LAST = "__bonsaiPretendLockLast";
  var FN = "RegisterForParentalSettingsChanges";
  var w = window;
  var parental = w.SteamClient && w.SteamClient.Parental;
  if (!parental || typeof parental[FN] !== "function") return { ok: false, error: "this page has no parental function from Steam" };
  var own = function () { return Object.prototype.hasOwnProperty.call(parental, FN); };
  var sleep = function (ms) { return new Promise(function (r) { w.setTimeout(r, ms); }); };
  var word = function (locked) { return locked ? "locked" : "not locked"; };
  var backend = function () {
    var args = Array.prototype.slice.call(arguments);
    return w.DeckyBackend.call.apply(w.DeckyBackend, ["loader/call_plugin_method", cfg.plugin].concat(args));
  };
  // A list the back end refuses while it believes it is locked (or while the screenshot permission is off).
  var screenshots = async function () {
    try { var r = await backend("list_recent_screenshots", "", 1); return r && r.success === true ? "allowed" : "refused"; }
    catch (e) { return "no answer"; }
  };
  var tellBackend = async function (locked) {
    try { var a = await backend("set_kids_lock_state", locked); return a.kids_lock_active === true; }
    catch (e) { return null; }
  };
  // What Steam itself says, asked through its own function. Only the two yes-or-no fields are read: the same
  // answer carries the lock's settings and a password field.
  var readReal = function (register) {
    return new Promise(function (resolve) {
      var done = false;
      var reg = null;
      var drop = function () { try { if (reg && reg.unregister) reg.unregister(); } catch (e) {} reg = null; };
      var finish = function (value) {
        if (done) return;
        done = true;
        w.clearTimeout(timer);
        drop();
        resolve(value);
      };
      var timer = w.setTimeout(function () { finish(null); }, cfg.readWaitMs);
      try {
        reg = register.call(parental, function (p) { finish({ locked: p.locked === true, ever_enabled: p.ever_enabled === true }); });
        if (done) drop();
      } catch (e) { finish(null); }
    });
  };
  var live = function (state) { return state.listeners.filter(function (l) { return !l.gone; }).length; };
  var secondsLeft = function (state) { return Math.max(0, Math.round((state.until - Date.now()) / 1000)); };
  var state = w[KEY];

  if (cmd === "status") {
    if (state) return { ok: true, on: true, halfOff: state.failed, secondsLeft: secondsLeft(state), listeners: live(state), screenshots: await screenshots() };
    var last = w[LAST];
    return {
      ok: true, on: false, marked: Boolean(parental[FN].__bonsaiPretend), originalBack: last ? parental[FN] === last.original : null,
      last: last ? last.result : null, screenshots: await screenshots(),
    };
  }

  if (cmd === "off") {
    if (state) return state.off("--off");
    if (parental[FN].__bonsaiPretend) return { ok: false, error: "the function is a pretend one with no record: restart Steam" };
    // Nothing of ours is on. Still make sure the back end holds what Steam says. Silence from Steam sends nothing.
    var real = await readReal(parental[FN]);
    var holds = real ? await tellBackend(real.locked) : null;
    return {
      ok: !real || holds === real.locked, wasOn: false, steamSays: real ? word(real.locked) : "no answer",
      backendLocked: holds, screenshots: await screenshots(),
    };
  }

  if (state) return { ok: false, error: "a pretend lock is already on (" + secondsLeft(state) + " seconds left). Use --off first" };
  var loader = w.DeckyPluginLoader;
  if (!loader || typeof loader.importPlugin !== "function") return { ok: false, error: "Decky's loader is not in this page" };
  var plugin = (loader.plugins || []).filter(function (p) { return p.name === cfg.plugin; })[0];
  if (!plugin) return { ok: false, error: "Decky has no plugin called " + cfg.plugin };
  if (!w.DeckyBackend || typeof w.DeckyBackend.call !== "function") return { ok: false, error: "Decky's back end link is not in this page" };
  var original = parental[FN];
  var hadOwn = own();
  if (original.__bonsaiPretend) return { ok: false, error: "the function is already a pretend one: restart Steam" };
  var screenshotsBefore = await screenshots();
  var before = await readReal(original);
  if (before && before.locked) return { ok: false, error: "Steam's real lock is on. Nothing to pretend" };
  if (w[KEY]) return { ok: false, error: "another run turned a pretend lock on just now" };

  state = { listeners: [], until: Date.now() + cfg.lockMs, timer: null, ending: null, failed: false };
  var pretend = function (callback) {
    var listener = { callback: callback, real: null, gone: false };
    state.listeners.push(listener);
    callback({ ever_enabled: true, locked: true });
    return {
      unregister: function () {
        listener.gone = true;
        if (listener.real && listener.real.unregister) listener.real.unregister();
      },
    };
  };
  pretend.__bonsaiPretend = true;
  state.off = function (endedBy) {
    if (state.ending) return state.ending;
    state.ending = (async function () {
      w.clearTimeout(state.timer);
      if (hadOwn) parental[FN] = original; else delete parental[FN];
      var functionBack = parental[FN] === original && own() === hadOwn;
      var real = await readReal(original);
      var truth = real || { locked: false, ever_enabled: false };
      // The listeners that heard "locked" move onto Steam's own function, and are told the truth at once, so the
      // plugin lets go even when Steam stays silent. No screen part is loaded again: a game may be running.
      if (functionBack) {
        state.listeners.forEach(function (l) {
          if (l.gone) return;
          try {
            if (!l.real) l.real = original.call(parental, l.callback);
            l.callback(truth);
          } catch (e) {}
        });
      }
      await sleep(cfg.settleMs);
      var holds = await tellBackend(truth.locked);
      var result = {
        ok: functionBack && holds === truth.locked, wasOn: true, endedBy: endedBy, functionBack: functionBack,
        steamSays: real ? word(real.locked) : "no answer", backendLocked: holds, screenshots: await screenshots(),
      };
      w[LAST] = { original: original, result: result };
      if (result.ok) delete w[KEY]; else { state.ending = null; state.failed = true; } // a second --off tries again
      return result;
    })();
    return state.ending;
  };

  try { parental[FN] = pretend; } catch (e) {}
  if (parental[FN] !== pretend) return { ok: false, error: "Steam's function could not be wrapped. Nothing changed" };
  w[KEY] = state;
  state.timer = w.setTimeout(function () { state.off("the time limit"); }, cfg.lockMs);

  var trouble = null;
  try {
    await loader.importPlugin(cfg.plugin, plugin.version);
    for (var waited = 0; !live(state) && waited < cfg.loadWaitMs; waited += 100) await sleep(100);
    if (!live(state)) trouble = "the plugin's screen part did not ask Steam's function after loading again";
  } catch (e) {
    trouble = "the plugin's screen part could not be loaded again: " + String(e);
  }
  if (trouble) return { ok: false, error: trouble, rollback: await state.off("it did not work") };
  await sleep(cfg.settleMs); // the screen part tells the back end by itself
  return {
    ok: true, version: plugin.version, listeners: live(state), secondsLeft: secondsLeft(state),
    steamSays: before ? word(before.locked) : "no answer", screenshotsBefore: screenshotsBefore, screenshots: await screenshots(),
  };
}

/** The text sent to the Deck for one step. */
export function pageExpression(cmd, cfg = {}) {
  return `(${pretendLockPage.toString()})(${JSON.stringify(cmd)}, ${JSON.stringify({ ...PAGE_DEFAULTS, ...cfg })})`;
}

/** The fixed SSH arguments of the tunnel. The host is checked by the same rule as every Deck script's. */
export function buildTunnelArgs(host, localPort) {
  const [target] = buildSshArgs(host, "true");
  return ["-N", "-o", "BatchMode=yes", "-o", "ConnectTimeout=10", "-o", "ExitOnForwardFailure=yes", "-L", `127.0.0.1:${localPort}:127.0.0.1:${DEBUG_PORT}`, target];
}

/** Opens Steam's shared page through a debugging port on this PC: { evaluate(expression), close() }. */
export async function openPage(port) {
  const response = await fetch(`http://127.0.0.1:${port}/json/list`, { signal: AbortSignal.timeout(5000) });
  const target = (await response.json()).find((t) => t.title === PAGE_TITLE);
  if (!target) throw new Error(`Steam has no page called ${PAGE_TITLE}`);
  const ws = new WebSocket(target.webSocketDebuggerUrl.replace(/^ws:\/\/[^/]+/, `ws://127.0.0.1:${port}`));
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", () => reject(new Error("the page did not accept the connection")), { once: true });
  });
  let nextId = 0;
  const evaluate = (expression) => new Promise((resolve, reject) => {
    const id = ++nextId;
    const timer = setTimeout(() => done(reject, new Error("the Deck's page did not answer in 60 seconds")), 60000);
    const onClose = () => done(reject, new Error("the connection to the Deck's page closed"));
    const onMessage = (event) => {
      const msg = JSON.parse(event.data);
      if (msg.id !== id) return;
      const result = msg.result && msg.result.result;
      if (!result || msg.result.exceptionDetails) done(reject, new Error(`the page reported an error: ${event.data.slice(0, 400)}`));
      else done(resolve, result.value);
    };
    function done(settle, value) {
      clearTimeout(timer);
      ws.removeEventListener("message", onMessage);
      ws.removeEventListener("close", onClose);
      settle(value);
    }
    ws.addEventListener("message", onMessage);
    ws.addEventListener("close", onClose);
    ws.send(JSON.stringify({ id, method: "Runtime.evaluate", params: { expression, awaitPromise: true, returnByValue: true } }));
  });
  return { evaluate, close: () => ws.close() };
}

function freePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      server.close(() => resolve(port));
    });
  });
}

/** One SSH tunnel and the page behind it. close() ends both. */
async function connectDeck(host) {
  const port = await freePort();
  const tunnel = spawn("ssh", buildTunnelArgs(host, port), { stdio: ["ignore", "ignore", "pipe"], windowsHide: true });
  let stderr = "";
  let gone = false;
  tunnel.stderr.on("data", (d) => { stderr += d; });
  tunnel.on("error", (e) => { stderr += e.message; gone = true; });
  tunnel.on("exit", () => { gone = true; });
  let why = "";
  for (let tries = 0; tries < 60 && !gone; tries++) {
    await new Promise((r) => setTimeout(r, 250));
    try {
      const page = await openPage(port);
      return { evaluate: page.evaluate, close: () => { page.close(); tunnel.kill(); } };
    } catch (e) {
      why = e.message;
    }
  }
  tunnel.kill();
  throw new Error(`could not reach the Deck's page (${(stderr.trim() || why || "no answer").slice(0, 200)})`);
}

async function gameRunningOverSsh(host) {
  const out = await sshRun(host, GAME_CMD);
  if (out.code !== 0 && out.code !== 1) throw new Error(`could not ask the Deck whether a game runs (${(out.stderr || "").slice(0, 100)})`);
  return out.code === 0;
}

export function parseArgs(argv) {
  const opts = { cmd: "on", minutes: MAX_MINUTES, host: DEFAULT_HOST };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if ((arg === "--off" || arg === "--status") && opts.cmd === "on") opts.cmd = arg.slice(2);
    else if (arg === "--minutes") opts.minutes = Number(argv[++i]);
    else if (arg === "--host") opts.host = argv[++i] ?? "";
    else throw new Error(`not understood: ${arg}`);
  }
  if (!(opts.minutes >= 1 && opts.minutes <= MAX_MINUTES)) throw new Error(`--minutes must be from 1 to ${MAX_MINUTES}`);
  buildSshArgs(opts.host, "true");
  return opts;
}

const yesNo = (v) => (v ? "yes" : "NO");
const backendWord = (v) => (v === true ? "locked" : v === false ? "not locked" : "not told");

/** The plain line for a turn-off, from the page's answer. */
function offLine(r, endedBy = r.endedBy) {
  if (r.wasOn === false) {
    return `${MARK} nothing was on. Steam itself says: ${r.steamSays}. The back end now holds: ${backendWord(r.backendLocked)}. `
      + `Back end's screenshot list: ${r.screenshots}.`;
  }
  return `${MARK} ${r.ok ? "OFF" : "OFF NOT PROVEN"} (${endedBy}). Steam's original function is back: ${yesNo(r.functionBack)}. `
    + `Steam itself says: ${r.steamSays}. The back end now holds: ${backendWord(r.backendLocked)}. Back end's screenshot list: ${r.screenshots}.`;
}

function statusLine(r) {
  if (r.halfOff) return `${MARK} a turn-off did not finish. Run --off again. Back end's screenshot list: ${r.screenshots}.`;
  if (r.on) return `${MARK} ON, ${r.secondsLeft} seconds left, plugin listeners: ${r.listeners}. Back end's screenshot list: ${r.screenshots}.`;
  const back = r.originalBack === null ? "nothing was turned on since Steam started" : yesNo(r.originalBack);
  return `${MARK} off. The function carries the pretend mark: ${r.marked ? "YES" : "no"}. Steam's original function is back: ${back}`
    + `${r.last ? ` (ended by ${r.last.endedBy})` : ""}. Back end's screenshot list: ${r.screenshots}.`;
}

/** Stays until the time is up, Ctrl+C, or another run turns it off; then turns it off and reports. */
async function holdThenOff(step, deps, lockMs) {
  const deadline = deps.now() + lockMs + 5000;
  let ctrlC = false;
  deps.stopped.then(() => { ctrlC = true; });
  while (!ctrlC && deps.now() < deadline) {
    await Promise.race([deps.sleep(POLL_MS), deps.stopped]);
    if (ctrlC) break;
    try {
      const status = await step("status");
      if (status.ok && !status.on && status.last) {
        deps.out(offLine(status.last));
        return status.last.ok ? 0 : 1;
      }
    } catch {
      // A dropped connection changes nothing: the page's own timer still runs.
    }
  }
  const result = await step("off");
  // The page's own timer may have got there first: report that run, not "nothing was on".
  if (result.wasOn === false && !ctrlC) {
    const status = await step("status");
    if (status.last) {
      deps.out(offLine(status.last));
      return status.last.ok ? 0 : 1;
    }
  }
  deps.out(offLine(result, ctrlC ? "Ctrl+C" : "the time limit"));
  return result.ok ? 0 : 1;
}

/** deps: connect(host), gameRunning(host), sleep(ms), now(), out(line), stopped (a promise for Ctrl+C), timing. */
export async function main(argv, deps) {
  let opts;
  try {
    opts = parseArgs(argv);
  } catch (e) {
    deps.out(`${MARK} ${e.message}`);
    return 2;
  }
  const lockMs = opts.minutes * 60000;
  const cfg = { lockMs, ...deps.timing };
  const step = async (cmd) => {
    const page = await deps.connect(opts.host);
    try {
      return await page.evaluate(pageExpression(cmd, cfg));
    } finally {
      page.close();
    }
  };
  try {
    if (opts.cmd !== "on") {
      const r = await step(opts.cmd);
      deps.out(r.error ? `${MARK} ${r.error}.` : opts.cmd === "off" ? offLine(r) : statusLine(r));
      return r.ok ? 0 : 1;
    }
    if (await deps.gameRunning(opts.host)) {
      deps.out(`${MARK} not turned on: a game is running, and turning on loads the plugin's screen part again. Close it, turn this on, then start the game.`);
      return 1;
    }
    let r;
    try {
      r = await step("on");
    } catch (e) {
      deps.out(`${MARK} turning on did not answer (${e.message}). Turning off to be safe.`);
      deps.out(offLine(await step("off")));
      return 1;
    }
    if (!r.ok) {
      deps.out(`${MARK} not turned on: ${r.error}.`);
      if (r.rollback) deps.out(offLine(r.rollback));
      return 1;
    }
    deps.out(`${MARK} ON. bonsAI ${r.version} loaded its screen part again and heard "locked" (plugin listeners: ${r.listeners}).`);
    deps.out(`${MARK} Steam itself says: ${r.steamSays}. Back end's screenshot list: ${r.screenshotsBefore} before, ${r.screenshots} now.`);
    if (r.screenshots === "allowed") deps.out(`${MARK} WARNING: the back end still allows the screenshot list, so it was NOT told "locked".`);
    else if (r.screenshotsBefore !== "allowed") deps.out(`${MARK} note: the list was not allowed before either, so it shows nothing about the back end.`);
    deps.out(`${MARK} close and open Quick Access now. An open panel still shows the old screen part.`);
    const endsAt = new Date(deps.now() + r.secondsLeft * 1000).toTimeString().slice(0, 8);
    deps.out(`READY  the pretend lock ends by itself at ${endsAt}, or with Ctrl+C here, or with --off.`);
    return await holdThenOff(step, deps, cfg.lockMs);
  } catch (e) {
    deps.out(`${MARK} ${e.message}. If it was on, it ends by itself at its time limit; --off ends it sooner.`);
    return 1;
  }
}

if (path.resolve(process.argv[1] ?? "") === __filename) {
  let stop;
  const stopped = new Promise((resolve) => { stop = resolve; });
  for (const sig of ["SIGINT", "SIGTERM", "SIGBREAK", "SIGHUP"]) process.on(sig, () => stop());
  main(process.argv.slice(2), {
    connect: connectDeck,
    gameRunning: gameRunningOverSsh,
    sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
    now: () => Date.now(),
    out: (line) => console.log(line),
    stopped,
  }).then((code) => process.exit(code), (err) => {
    console.error(err);
    process.exit(1);
  });
}
