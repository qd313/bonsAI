/**
 * Title: No screen test may reach a real address, on this PC or anywhere else
 *
 * Purpose: Refuses every connection a screen test tries to make (`fetch`, `http`, a raw socket, whatever jsdom does
 * underneath) unless it goes to a small server the test process itself opened on this PC, and keeps a note of the
 * test and the address so the test can be failed even when the code under test swallowed the refusal.
 *
 * Used for: src/test-harness/setup.ts, the common set-up of every screen test file.
 *
 * Solves: a screen test whose result depends on what happens to be running on the PC, the AI on port 11434 above all.
 * The back-end tests have the same guard in tests/no_real_network.py.
 *
 * Does not: watch a second program a test starts. It does not replace a test's own stand-in for `fetch`.
 */
import net from "node:net";
import { expect } from "vitest";

/** The PC's own AI. Refused even if this process once opened a server with that number. */
const AI_PORT = 11434;

const ownPorts = new Set<number>();
let refused: string[] = [];
let installed = false;

function isThisPc(host: string): boolean {
  const name = host.replace(/^\[|\]$/g, "").toLowerCase();
  return name === "localhost" || name === "::1" || /^127(\.\d{1,3}){3}$/.test(name);
}

function allowed(host: string, port: number): boolean {
  return isThisPc(host) && ownPorts.has(port) && port !== AI_PORT;
}

function note(address: string): Error {
  const { currentTestName, testPath } = expect.getState();
  const file = String(testPath ?? "").replace(/\\/g, "/").replace(/^.*?\/src\//, "src/");
  const line = `A test may not reach a real address. "${currentTestName ?? "outside any test"}" (${file}) tried ${address}.`;
  refused.push(line);
  return new Error(line);
}

/** The notes made since the last call, which are then forgotten. */
export function takeRefused(): string[] {
  const taken = refused;
  refused = [];
  return taken;
}

/** Throws when something was refused, naming each test and address. */
export function failIfSomethingWasRefused(): void {
  const taken = takeRefused();
  if (taken.length) throw new Error(`${taken.join("\n")}\nGive it a stand-in (src/test-harness/noRealNetwork.ts).`);
}

/* The three shapes of `socket.connect`: an options object, a port with an optional host, or the pair Node's own
   `net.createConnection` hands on. A path (a pipe on this PC) is not a network address. */
function target(args: unknown[]): { host: string; port: number } | null {
  const first: unknown = Array.isArray(args[0]) ? args[0][0] : args[0];
  if (first && typeof first === "object") {
    const { host, port, path } = first as { host?: string; port?: number | string; path?: string };
    return path ? null : { host: host || "localhost", port: Number(port) };
  }
  if (typeof first === "number" || (typeof first === "string" && /^\d+$/.test(first))) {
    return { host: typeof args[1] === "string" ? args[1] : "localhost", port: Number(first) };
  }
  return null;
}

export function installNoRealNetwork(): void {
  if (installed) return;
  installed = true;

  const realListen = net.Server.prototype.listen as (this: net.Server, ...args: unknown[]) => net.Server;
  net.Server.prototype.listen = function (this: net.Server, ...args: unknown[]) {
    this.once("listening", () => {
      const address = this.address();
      if (address && typeof address === "object") ownPorts.add(address.port);
    });
    return realListen.apply(this, args);
  } as typeof net.Server.prototype.listen;

  const realConnect = net.Socket.prototype.connect as (this: net.Socket, ...args: unknown[]) => net.Socket;
  net.Socket.prototype.connect = function (this: net.Socket, ...args: unknown[]) {
    const to = target(args);
    if (!to || allowed(to.host, to.port)) return realConnect.apply(this, args);
    const error = note(`${to.host}:${to.port}`);
    // The same way a port with nothing behind it answers: an "error" event, a moment later.
    process.nextTick(() => this.destroy(error));
    return this;
  } as typeof net.Socket.prototype.connect;

  /* `fetch` connects some moments after it is called, which can be after the test has ended: refused at the call. */
  const realFetch = globalThis.fetch;
  globalThis.fetch = (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(input instanceof Request ? input.url : String(input), "http://localhost/");
    if (url.protocol !== "http:" && url.protocol !== "https:") return realFetch(input, init);
    const port = Number(url.port || (url.protocol === "https:" ? 443 : 80));
    if (allowed(url.hostname, port)) return realFetch(input, init);
    return Promise.reject(note(`${url.hostname}:${port}`));
  };
}
