/**
 * Title: Phone pictures of a mock-up board
 * Purpose: Opens a board in Chrome with no window, at a phone's or a computer's size, runs one line of page script per picture and
 *          saves what is on that one screen.
 * Used for: Looking at a board the way a phone shows it, one screen at a time, before the maintainer gets the link.
 * Solves: One long picture hides everything that sticks or floats, and on 24 December 2026 the built-in browser's own picture was zoomed wrongly.
 * Does not: Serve the board. Start a small web server on docs/demos first. It keeps nothing but the pictures and Chrome's scratch profile in <out>.
 *
 *   node shoot.mjs <page address> <out folder> <width> <height> <jobs.json>
 *   jobs.json: [{ "name": "t1-a", "js": "openCard('b22-t1', 1)", "wait": 400 }]
 *   openCard(tab id, card number) opens a tab and brings a card under the sticky rows. tap("Allow") presses the first visible button that starts so.
 *   Several runs side by side: give each its own PORT.
 */
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

const [url, out, width, height, jobsFile] = process.argv.slice(2);
const port = Number(process.env.PORT || 9377);
const chromePath = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
mkdirSync(`${out}/profile-${port}`, { recursive: true });
const chrome = spawn(chromePath, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${out}/profile-${port}`, "--no-first-run", "--hide-scrollbars", "about:blank"], { stdio: "ignore" });

let page;
for (let i = 0; i < 40 && !page; i++) {
  await sleep(250);
  try { page = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === "page"); } catch { /* not up yet */ }
}
const socket = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((done) => { socket.onopen = done; });
let last = 0;
const waiting = new Map(), faults = [];
socket.onmessage = (message) => {
  const data = JSON.parse(message.data);
  if (waiting.has(data.id)) { waiting.get(data.id)(data.result); waiting.delete(data.id); }
  if (data.method === "Runtime.exceptionThrown") faults.push(data.params.exceptionDetails.exception?.description);
};
const send = (method, params = {}) => new Promise((done) => { waiting.set(++last, done); socket.send(JSON.stringify({ id: last, method, params })); });
const run = async (expression) => { const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true }); return r.result?.value ?? r.exceptionDetails?.exception?.description ?? null; };

await send("Runtime.enable");
const phone = Number(width) < 701;
await send("Emulation.setDeviceMetricsOverride", { width: Number(width), height: Number(height), deviceScaleFactor: phone ? 1.5 : 1, mobile: phone });
await send("Page.navigate", { url });
for (let i = 0; i < 60 && (await run('document.querySelector(".tabpanel") ? document.fonts.status : ""')) !== "loaded"; i++) await sleep(200);
await sleep(500);
await run(`window.openCard = (tab, n) => { showTab(tab); const card = document.querySelectorAll("#tab-" + tab + " .opt")[n]; card.parentElement.scrollTo({ left: card.offsetLeft - 12, behavior: "instant" });
  scrollTo({ top: scrollY + card.getBoundingClientRect().top - 104, behavior: "instant" }); return card.querySelector("h4").textContent; };
window.tap = (text) => { const b = [...document.querySelectorAll("button")].filter((x) => x.getClientRects().length && x.textContent.trim().startsWith(text)); const seen = b.find((x) => { const r = x.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth + 1; }) || b[0]; if (seen) seen.click(); return seen ? "pressed" : "no button " + text; }; 0`);
for (const job of JSON.parse(readFileSync(jobsFile, "utf8"))) {
  const said = await run(job.js);
  await sleep(job.wait || 350);
  writeFileSync(`${out}/${job.name}.png`, Buffer.from((await send("Page.captureScreenshot", { format: "png" })).data, "base64"));
  console.log(job.name, said);
}
if (faults.length) console.log("page errors:", faults.slice(0, 6));
socket.close();
chrome.kill();
process.exit(faults.length ? 1 : 0);
