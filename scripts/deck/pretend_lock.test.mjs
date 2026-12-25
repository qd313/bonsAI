// Title: Tests for the pretend Kids lock (scripts/deck/pretend_lock.mjs)
// Purpose: Run the script against a stand-in Deck page: a pretend Steam function, a pretend plugin loader and back
//          end, and the plugin's own real listening code (src/features/permissions/steamParental.ts). The text the
//          script would send to the Deck is what gets run here.
// Used for: node --test scripts/deck/pretend_lock.test.mjs
// Solves: The script changes a function inside Steam's page. These tests hold it to giving that function back: after
//         --off, after Ctrl+C, after the time limit, and when turning on fails half way.
// Does not: Touch a Deck, SSH or Steam. The one test of the connection talks to a fake debugging port on this PC.
import { test } from "node:test";
import assert from "node:assert/strict";
import crypto from "node:crypto";
import http from "node:http";

import { subscribeSteamParental } from "../../src/features/permissions/steamParental.ts";
import { buildTunnelArgs, main, openPage, pageExpression } from "./pretend_lock.mjs";

const FN = "RegisterForParentalSettingsChanges";
const QUICK = { lockMs: 60000, readWaitMs: 40, settleMs: 5, loadWaitMs: 100 };
const tick = (ms = 20) => new Promise((r) => setTimeout(r, ms));

/** A stand-in Deck page, put on the global object the way the plugin's code sees Steam's page. */
function deckPage({ locked = false, silent = false, loads = true, screenshotPermission = true } = {}) {
  const steam = { state: { locked, ever_enabled: locked }, listeners: new Set(), changed: [] };
  const real = function (callback) {
    steam.listeners.add(callback);
    if (!silent) queueMicrotask(() => steam.listeners.has(callback) && callback(payload(steam.state)));
    return { unregister: () => steam.listeners.delete(callback) };
  };
  // The answer also carries the lock's settings and a password field. Reading either fails the test.
  function payload(state) {
    const p = { locked: state.locked, ever_enabled: state.ever_enabled };
    for (const key of ["settings", "strPlaintextPassword"]) {
      Object.defineProperty(p, key, { get: () => { throw new Error(`read ${key}`); } });
    }
    return p;
  }
  const forbidden = (name) => () => { steam.changed.push(name); };
  const parental = { [FN]: real, LockParentalLock: forbidden("lock"), UnlockParentalLock: forbidden("unlock") };

  const backend = { locked: false, calls: [] };
  const call = async (route, plugin, method, ...args) => {
    assert.equal(route, "loader/call_plugin_method");
    assert.equal(plugin, "bonsAI");
    backend.calls.push([method, ...args]);
    if (method === "set_kids_lock_state") {
      backend.locked = args[0] === true;
      return { ok: true, kids_lock_active: backend.locked };
    }
    if (method === "list_recent_screenshots") return { success: screenshotPermission && !backend.locked, items: [] };
    throw new Error(`unexpected method ${method}`);
  };

  // The screen part: what index.tsx does at load (listen, tell the back end), and what the open panel does.
  const screen = { heardAtLoad: [], stops: [], imports: [] };
  const listen = (heard) => subscribeSteamParental((snapshot) => {
    if (!snapshot) return;
    heard.push(snapshot.locked);
    void call("loader/call_plugin_method", "bonsAI", "set_kids_lock_state", snapshot.locked);
  });
  const importPlugin = async (name, version) => {
    screen.imports.push([name, version]);
    for (const stop of screen.stops.splice(0)) stop();
    if (loads) screen.stops.push(listen(screen.heardAtLoad));
  };

  const before = { window: globalThis.window, SteamClient: globalThis.SteamClient };
  Object.assign(globalThis, {
    window: globalThis,
    SteamClient: { Parental: parental },
    DeckyPluginLoader: { plugins: [{ name: "bonsAI", version: "0.6.0" }], importPlugin },
    DeckyBackend: { call },
  });
  if (loads) screen.stops.push(listen(screen.heardAtLoad));

  return {
    steam, real, parental, backend, screen,
    /** The panel, opened now: its own listener, as useKidsLock makes one. */
    openPanel() {
      const heard = [];
      screen.stops.push(listen(heard));
      return heard;
    },
    steamChanges(state) {
      steam.state = state;
      for (const cb of [...steam.listeners]) cb(payload(state));
    },
    run: (cmd, cfg = {}) => (0, eval)(pageExpression(cmd, { ...QUICK, ...cfg })),
    async close() {
      if (globalThis.__bonsaiPretendLock) await globalThis.__bonsaiPretendLock.off("test end");
      for (const stop of screen.stops.splice(0)) stop();
      delete globalThis.__bonsaiPretendLock;
      delete globalThis.__bonsaiPretendLockLast;
      delete globalThis.DeckyPluginLoader;
      delete globalThis.DeckyBackend;
      Object.assign(globalThis, before);
    },
  };
}

/** The script's own main(), wired to the stand-in page. The clock moves only when the script sleeps. */
function driver(page, { gameRunning = false, lockMs = 3600000 } = {}) {
  const lines = [];
  const clock = { t: Date.UTC(2026, 11, 24, 20, 0, 0) };
  let stop;
  const stopped = new Promise((r) => { stop = r; });
  const deps = {
    connect: async () => ({ evaluate: async (expression) => structuredClone(await (0, eval)(expression)), close() {} }),
    gameRunning: async () => gameRunning,
    sleep: async (ms) => { await tick(5); clock.t += ms; },
    now: () => clock.t,
    out: (line) => lines.push(line),
    stopped,
    timing: { ...QUICK, lockMs },
  };
  const run = (argv) => main(argv, deps);
  const waitFor = async (re) => {
    for (let i = 0; i < 200 && !lines.some((l) => re.test(l)); i++) await tick(5);
    assert.ok(lines.some((l) => re.test(l)), `never printed ${re}: ${lines.join(" | ")}`);
  };
  return { lines, run, stop: () => stop(), waitFor, text: () => lines.join("\n") };
}

async function withPage(options, body) {
  const page = deckPage(options);
  try {
    await tick();
    await body(page);
  } finally {
    await page.close();
  }
}

test("on: the plugin's screen and the back end hear locked, and Steam's own settings are not touched", () =>
  withPage({}, async (page) => {
    const result = await page.run("on");
    assert.equal(result.ok, true, result.error);
    assert.equal(page.screen.heardAtLoad.at(-1), true);
    assert.deepEqual(page.openPanel(), [true]);
    await tick();
    assert.equal(page.backend.locked, true);
    assert.equal(result.screenshotsBefore, "allowed");
    assert.equal(result.screenshots, "refused");
    assert.deepEqual(page.screen.imports, [["bonsAI", "0.6.0"]]);
    assert.deepEqual(page.steam.changed, []);
  }));

test("off: the original function is back, the screen and back end hear not locked, later changes still arrive", () =>
  withPage({}, async (page) => {
    await page.run("on");
    const panel = page.openPanel();
    const result = await page.run("off");
    assert.equal(result.ok, true);
    assert.equal(result.functionBack, true);
    assert.equal(page.parental[FN], page.real);
    assert.equal(result.backendLocked, false);
    assert.equal(page.backend.locked, false);
    assert.equal(panel.at(-1), false);
    assert.equal(page.screen.heardAtLoad.at(-1), false);
    assert.equal(page.screen.imports.length, 1, "off must not load the screen part again: a game may be running");
    assert.equal(globalThis.__bonsaiPretendLock, undefined);
    // The listeners that heard the pretend answer now sit on Steam's real function.
    page.steamChanges({ locked: true, ever_enabled: true });
    assert.equal(panel.at(-1), true);
    assert.equal(page.screen.heardAtLoad.at(-1), true);
    for (const stop of page.screen.stops.splice(0)) stop();
    assert.equal(page.steam.listeners.size, 0, "unregistering must reach Steam's real list");
  }));

test("the time limit inside the page ends it with no PC at all", () =>
  withPage({}, async (page) => {
    await page.run("on", { lockMs: 30 });
    await tick(200);
    assert.equal(page.parental[FN], page.real);
    assert.equal(page.backend.locked, false);
    const status = await page.run("status");
    assert.equal(status.on, false);
    assert.equal(status.originalBack, true);
    assert.equal(status.last.endedBy, "the time limit");
  }));

test("on twice: the second is refused and the real function is still the one saved", () =>
  withPage({}, async (page) => {
    await page.run("on");
    const again = await page.run("on");
    assert.equal(again.ok, false);
    assert.match(again.error, /already on/);
    await page.run("off");
    assert.equal(page.parental[FN], page.real);
  }));

test("Steam's real lock is on: refused, and nothing is changed", () =>
  withPage({ locked: true }, async (page) => {
    const result = await page.run("on");
    assert.equal(result.ok, false);
    assert.match(result.error, /real lock is on/);
    assert.equal(page.parental[FN], page.real);
    assert.deepEqual(page.screen.imports, []);
  }));

test("the plugin never asks after the reload: turned back off and reported", () =>
  withPage({ loads: false }, async (page) => {
    const result = await page.run("on");
    assert.equal(result.ok, false);
    assert.match(result.error, /did not ask/);
    assert.equal(page.parental[FN], page.real);
    assert.equal(globalThis.__bonsaiPretendLock, undefined);
  }));

test("no bonsAI in the loader: refused, and nothing is changed", () =>
  withPage({}, async (page) => {
    globalThis.DeckyPluginLoader.plugins = [];
    const result = await page.run("on");
    assert.equal(result.ok, false);
    assert.equal(page.parental[FN], page.real);
  }));

test("off with nothing on: the back end is told what Steam says, and nothing when Steam is silent", async () => {
  await withPage({}, async (page) => {
    page.backend.locked = true; // left behind, say after Steam restarted in the middle
    const result = await page.run("off");
    assert.equal(result.wasOn, false);
    assert.equal(page.backend.locked, false);
  });
  await withPage({ silent: true }, async (page) => {
    page.backend.locked = true;
    const result = await page.run("off");
    assert.equal(result.steamSays, "no answer");
    assert.equal(page.backend.locked, true, "silence from Steam must never unlock");
  });
});

test("the back end cannot be told at turn-off: not called done, and a second --off finishes it", () =>
  withPage({}, async (page) => {
    await page.run("on");
    const link = globalThis.DeckyBackend.call;
    globalThis.DeckyBackend.call = async () => { throw new Error("no back end"); };
    const first = await page.run("off");
    assert.equal(first.ok, false);
    assert.equal(first.functionBack, true);
    assert.equal((await page.run("status")).halfOff, true);
    globalThis.DeckyBackend.call = link;
    assert.equal((await page.run("off")).ok, true);
    assert.equal(page.backend.locked, false);
    assert.equal((await page.run("status")).on, false);
  }));

test("the script holds, then Ctrl+C turns it off", () =>
  withPage({}, async (page) => {
    const d = driver(page);
    const done = d.run([]);
    await d.waitFor(/^READY/);
    assert.equal(page.backend.locked, true);
    d.stop();
    assert.equal(await done, 0);
    assert.equal(page.parental[FN], page.real);
    assert.equal(page.backend.locked, false);
    assert.match(d.text(), /pretend lock: OFF \(Ctrl\+C\)/);
    assert.match(d.text(), /original function is back: yes/);
  }));

test("--off from a second run ends the first one too", () =>
  withPage({}, async (page) => {
    const holder = driver(page);
    const held = holder.run([]);
    await holder.waitFor(/^READY/);
    const other = driver(page);
    assert.equal(await other.run(["--status"]), 0);
    assert.match(other.text(), /pretend lock: ON/);
    assert.equal(await other.run(["--off"]), 0);
    assert.equal(await held, 0);
    assert.match(holder.text(), /pretend lock: OFF/);
    assert.equal(page.parental[FN], page.real);
    const after = driver(page);
    assert.equal(await after.run(["--status"]), 0);
    assert.match(after.text(), /original function is back: yes/);
    assert.match(after.text(), /screenshot list: allowed/);
  }));

test("the script's own ten minutes end it", () =>
  withPage({}, async (page) => {
    const d = driver(page, { lockMs: 60000 });
    assert.equal(await d.run([]), 0);
    assert.match(d.text(), /pretend lock: OFF \(the time limit\)/);
    assert.equal(page.parental[FN], page.real);
  }));

test("the screenshot permission is off: said plainly that the list shows nothing about the back end", () =>
  withPage({ screenshotPermission: false }, async (page) => {
    const d = driver(page, { lockMs: 60000 });
    assert.equal(await d.run([]), 0);
    assert.match(d.text(), /shows nothing about the back end/);
  }));

test("a game is running: not turned on, because turning on loads the screen part again", () =>
  withPage({}, async (page) => {
    const d = driver(page, { gameRunning: true });
    assert.equal(await d.run([]), 1);
    assert.match(d.text(), /game is running/);
    assert.equal(page.parental[FN], page.real);
    assert.deepEqual(page.screen.imports, []);
  }));

test("arguments: minutes stay between 1 and 10, and an odd address or word is refused", async () => {
  const d = driver({});
  for (const argv of [["--minutes", "11"], ["--minutes", "0"], ["--host", "deck@x; rm"], ["--on"], ["--off", "--status"]]) {
    assert.equal(await d.run(argv), 2, argv.join(" "));
  }
});

test("the tunnel goes only to the Deck's own debugging port, on this PC only", () => {
  const args = buildTunnelArgs("deck@192.168.86.52", 45678);
  assert.ok(args.includes("127.0.0.1:45678:127.0.0.1:8080"));
  assert.ok(args.includes("BatchMode=yes"));
  assert.equal(args.at(-1), "deck@192.168.86.52");
});

test("the connection: finds the shared page on a debugging port and reads an evaluate's answer", async () => {
  const seen = [];
  const server = http.createServer((req, res) => {
    res.end(JSON.stringify([
      { title: "QuickAccess_uid2", webSocketDebuggerUrl: "ws://127.0.0.1:8080/devtools/page/QA" },
      { title: "SharedJSContext", webSocketDebuggerUrl: "ws://127.0.0.1:8080/devtools/page/SHARED" },
    ]));
  });
  server.on("upgrade", (req, socket) => {
    seen.push(req.url);
    const accept = crypto.createHash("sha1").update(`${req.headers["sec-websocket-key"]}258EAFA5-E914-47DA-95CA-C5AB0DC85B11`).digest("base64");
    socket.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${accept}\r\n\r\n`);
    socket.on("data", (frame) => {
      if ((frame[0] & 0x0f) !== 1) return socket.end(); // the close
      let at = 2;
      let size = frame[1] & 0x7f;
      if (size === 126) { size = frame.readUInt16BE(2); at = 4; }
      const mask = frame.subarray(at, at + 4);
      const text = Buffer.from(frame.subarray(at + 4, at + 4 + size).map((b, i) => b ^ mask[i % 4])).toString();
      const sent = JSON.parse(text);
      seen.push(sent);
      const reply = Buffer.from(JSON.stringify({ id: sent.id, result: { result: { value: { ok: true } } } }));
      socket.write(Buffer.concat([Buffer.from([0x81, reply.length]), reply]));
    });
    socket.on("error", () => {});
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  try {
    const page = await openPage(server.address().port);
    assert.deepEqual(await page.evaluate("1 + 1"), { ok: true });
    page.close();
    assert.equal(seen[0], "/devtools/page/SHARED");
    assert.equal(seen[1].method, "Runtime.evaluate");
    assert.equal(seen[1].params.awaitPromise, true);
  } finally {
    server.closeAllConnections();
    server.close();
  }
});
