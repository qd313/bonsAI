// Tests for the night list and its rules (plan 108e, lane N2).
// Run with:  node --test scripts/deck_nightly_set.test.mjs
//
// Not wired into `npm test` (vitest only collects src/**/*.test.{ts,tsx}) or
// `npm run test:py` (Python only) -- there is no existing runner for a
// script under scripts/, so this uses Node's own built-in test runner, the
// same way scripts/deck_overnight_run.test.mjs does. Every fixture is written
// inline; nothing here needs the workshop folder, the Deck or the stand-in.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  HEAVY_STEPS,
  EXIT_CLEAN,
  EXIT_FINDINGS,
  EXIT_DID_NOT_START,
  EXIT_BROKE,
  checkNightlySet,
  readNightlySet,
  judgeSweep,
  judgeLook,
  LOOK_KINDS,
  selectWalks,
  judgeNight,
} from "./lib/deckNightlySet.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const SHIPPED_LIST = path.join(HERE, "deck_nightly_set.json");
const TAB_TITLES = path.join(HERE, "..", "src", "features", "plugin-shell", "tabTitles.tsx");

// --- fixtures -------------------------------------------------------------

function tabEntry(over = {}) {
  return {
    tab: "settings",
    barName: "Settings",
    sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 },
    knownHidden: [],
    lookCheck: true,
    picture: true,
    walks: [],
    ...over,
  };
}

function nightList(over = {}) {
  return { formatVersion: 1, maxMinutes: 45, tabs: [tabEntry()], ...over };
}

const HALF_HIDDEN = "Story spoilers (Strategy mode) section: Hide spoilers until I tap on";

/** A sweep reply shaped like the tools project's live one, extra fields included. */
function sweepReply(over = {}) {
  return {
    tool: "deck_sweep",
    pattern: { direction: "DOWN", returnTrip: true, lanes: 0, laneButton: "RB", budget: 80, stallLimit: 2 },
    ok: true,
    stopped: false,
    totals: {
      stopsRecorded: 12,
      stopsVisited: 10,
      unlabeledStops: 0,
      cycles: 0,
      stopsFocusedButNotVisible: 0,
      presses: 20,
      legs: 2,
    },
    notVisible: [],
    legs: [],
    stops: [],
    // Fields the live reply carries and the saved check file does not:
    fidelity: "wire-sent",
    acquired: true,
    evidenceFile: null,
    durationMs: 41234,
    pressRetries: 0,
    summary: "swept 10 control(s) in 20 press(es) over 2 leg(s); every stop was visible",
    ...over,
  };
}

function hiddenStop(label, verdict = "partial", extra = {}) {
  return { index: 4, lane: 0, leg: "DOWN", label, verdict, visiblePercent: 40, coveredBy: null, clippedBy: null, ...extra };
}

function throwsNaming(fn, text) {
  assert.throws(fn, (err) => {
    assert.ok(err instanceof Error);
    assert.ok(err.message.includes(text), `expected the message to name "${text}", got: ${err.message}`);
    return true;
  });
}

// --- the shipped list -----------------------------------------------------

test("the shipped list reads: six tabs in order, 45 minutes, no developer, the walks block DN2 saved", () => {
  const list = readNightlySet(SHIPPED_LIST);
  assert.equal(list.formatVersion, 1);
  assert.equal(list.maxMinutes, 45);
  assert.deepEqual(
    list.tabs.map((t) => t.tab),
    ["search", "main", "ollama", "settings", "permissions", "about"],
  );
  assert.ok(!list.tabs.some((t) => t.tab === "developer"));
  for (const t of list.tabs) {
    assert.deepEqual(t.sweep, { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 });
    assert.deepEqual(t.knownHidden, [], `${t.tab}: block DN fills knownHidden, not this lane`);
    // Block DN2 (2026-11-24) saved one fresh walk per tab; four steady tabs name theirs. Main and Search do not:
    // their contents (the open chat, the recent-games row) change with ordinary use, so a replay would differ.
    const expectedWalks = ["ollama", "settings", "permissions", "about"].includes(t.tab)
      ? [{ name: `p108e-night-${t.tab}`, presses: "directions-only", needs: [] }]
      : [];
    assert.deepEqual(t.walks, expectedWalks, `${t.tab}: the walks block DN2 saved`);
    assert.equal(t.lookCheck, true);
    assert.equal(t.picture, true);
  }
});

test("every barName in the shipped list is a name tabTitles.tsx gives its own tab", () => {
  const source = fs.readFileSync(TAB_TITLES, "utf8");
  const block = source.match(/BONSAI_TAB_SHORT_NAMES[^=]*=\s*\{([\s\S]*?)\n\};/);
  assert.ok(block, "could not find BONSAI_TAB_SHORT_NAMES in tabTitles.tsx; the test must be updated with the file");
  const names = new Map();
  for (const m of block[1].matchAll(/^\s*(\w+):\s*"([^"]+)"/gm)) names.set(m[1], m[2]);
  assert.ok(names.size >= 7, `read only ${names.size} tab names from tabTitles.tsx`);

  const list = readNightlySet(SHIPPED_LIST);
  for (const t of list.tabs) {
    assert.ok(
      [...names.values()].includes(t.barName),
      `barName "${t.barName}" (tab ${t.tab}) is not a name on the bar in tabTitles.tsx: ${[...names.values()].join(", ")}`,
    );
    assert.equal(names.get(t.tab), t.barName, `tab id "${t.tab}" must carry its own bar name`);
  }
});

// --- reading and checking the list ---------------------------------------

test("a wrong shape is an error that names the field", () => {
  const cases = [
    [nightList({ formatVersion: 2 }), "formatVersion"],
    [nightList({ maxMinutes: 0 }), "maxMinutes"],
    [nightList({ maxMinutes: "45" }), "maxMinutes"],
    [nightList({ maxMinutes: 9999 }), "maxMinutes"],
    [nightList({ tabs: [] }), "tabs"],
    [nightList({ tabs: "settings" }), "tabs"],
    [nightList({ tabs: [tabEntry({ tab: "" })] }), "tabs[0].tab"],
    [nightList({ tabs: [tabEntry({ barName: 7 })] }), "tabs[0].barName"],
    [nightList({ tabs: [tabEntry({ sweep: undefined })] }), "tabs[0].sweep"],
    [nightList({ tabs: [tabEntry({ sweep: { direction: "SIDEWAYS", returnTrip: true, budget: 80, stallLimit: 2 } })] }), "tabs[0].sweep.direction"],
    [nightList({ tabs: [tabEntry({ sweep: { direction: "DOWN", returnTrip: "yes", budget: 80, stallLimit: 2 } })] }), "tabs[0].sweep.returnTrip"],
    [nightList({ tabs: [tabEntry({ sweep: { direction: "DOWN", returnTrip: true, budget: 0, stallLimit: 2 } })] }), "tabs[0].sweep.budget"],
    [nightList({ tabs: [tabEntry({ sweep: { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 1.5 } })] }), "tabs[0].sweep.stallLimit"],
    [nightList({ tabs: [tabEntry({ lookCheck: "true" })] }), "tabs[0].lookCheck"],
    [nightList({ tabs: [tabEntry({ picture: 1 })] }), "tabs[0].picture"],
    [nightList({ tabs: [tabEntry({ knownHidden: {} })] }), "tabs[0].knownHidden"],
    [nightList({ tabs: [tabEntry({ knownHidden: [{ label: "x", verdict: "partial", row: "R1" }] })] }), "tabs[0].knownHidden[0].why"],
    [nightList({ tabs: [tabEntry({ knownHidden: [{ label: "x", verdict: "visible", why: "w", row: "R1" }] })] }), "tabs[0].knownHidden[0].verdict"],
    [nightList({ tabs: [tabEntry({ knownLook: {} })] }), "tabs[0].knownLook"],
    [nightList({ tabs: [tabEntry({ knownLook: ["x"] })] }), "tabs[0].knownLook[0]"],
    [nightList({ tabs: [tabEntry({ knownLook: [{ kind: "lopsided", why: "w", row: "R1" }] })] }), "tabs[0].knownLook[0].label"],
    [nightList({ tabs: [tabEntry({ knownLook: [{ label: "x", kind: "crooked", why: "w", row: "R1" }] })] }), "tabs[0].knownLook[0].kind"],
    [nightList({ tabs: [tabEntry({ knownLook: [{ label: "x", kind: "lopsided", row: "R1" }] })] }), "tabs[0].knownLook[0].why"],
    [nightList({ tabs: [tabEntry({ knownLook: [{ label: "x", kind: "lopsided", why: "w" }] })] }), "tabs[0].knownLook[0].row"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: "none" })] }), "tabs[0].knownUnlabeled"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ why: "w", row: "R1" }] })] }), "tabs[0].knownUnlabeled[0].near"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ near: { x: 1, y: 2, w: 3 }, why: "w", row: "R1" }] })] }), "tabs[0].knownUnlabeled[0].near.h"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ near: { x: "1", y: 2, w: 3, h: 4 }, why: "w", row: "R1" }] })] }), "tabs[0].knownUnlabeled[0].near.x"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ near: { x: 1, y: 2, w: 0, h: 4 }, why: "w", row: "R1" }] })] }), "tabs[0].knownUnlabeled[0].near.w"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ near: { x: 1, y: 2, w: 3, h: 4 }, row: "R1" }] })] }), "tabs[0].knownUnlabeled[0].why"],
    [nightList({ tabs: [tabEntry({ knownUnlabeled: [{ near: { x: 1, y: 2, w: 3, h: 4 }, why: "w" }] })] }), "tabs[0].knownUnlabeled[0].row"],
    [nightList({ tabs: [tabEntry({ walks: [{ name: "w", presses: "sometimes" }] })] }), "tabs[0].walks[0].presses"],
    [nightList({ tabs: [tabEntry({ walks: [{ presses: "directions-only" }] })] }), "tabs[0].walks[0].name"],
    [nightList({ tabs: [tabEntry({ walks: [{ name: "w", presses: "directions-only", needs: "game" }] })] }), "tabs[0].walks[0].needs"],
    [nightList({ tabs: [tabEntry({ walks: [{ name: "w", presses: "directions-only", needs: ["teleport"], putBack: "x" }] })] }), "tabs[0].walks[0].needs[0]"],
    [null, "night list"],
  ];
  for (const [list, field] of cases) throwsNaming(() => checkNightlySet(list), field);
});

test("a tab listed twice is an error, and so is the same walk named twice", () => {
  throwsNaming(() => checkNightlySet(nightList({ tabs: [tabEntry(), tabEntry({ barName: "Other" })] })), "tabs[1].tab");
  throwsNaming(() => checkNightlySet(nightList({ tabs: [tabEntry(), tabEntry({ tab: "about" })] })), "tabs[1].barName");
  const walk = { name: "same", presses: "directions-only" };
  throwsNaming(
    () => checkNightlySet(nightList({ tabs: [tabEntry({ walks: [walk, walk] })] })),
    "tabs[0].walks[1].name",
  );
  throwsNaming(
    () => checkNightlySet(nightList({ tabs: [tabEntry({ walks: [walk] }), tabEntry({ tab: "about", barName: "About", walks: [walk] })] })),
    "tabs[1].walks[0].name",
  );
});

test("a walk with needs and no putBack is refused, naming the field", () => {
  const walk = { name: "needs-a-game", presses: "directions-only", needs: ["game"] };
  throwsNaming(() => checkNightlySet(nightList({ tabs: [tabEntry({ walks: [walk] })] })), "tabs[0].walks[0].putBack");
  throwsNaming(
    () => checkNightlySet(nightList({ tabs: [tabEntry({ walks: [{ ...walk, putBack: "   " }] })] })),
    "tabs[0].walks[0].putBack",
  );
  // Both directions: with a putBack it is accepted, and an empty needs list asks for none.
  const ok = checkNightlySet(
    nightList({ tabs: [tabEntry({ walks: [{ ...walk, putBack: "The game is closed again; the Deck's game list is read back." }] })] }),
  );
  assert.deepEqual(ok.tabs[0].walks[0].needs, ["game"]);
  const plain = checkNightlySet(
    nightList({ tabs: [tabEntry({ walks: [{ name: "plain", presses: "directions-only", needs: [] }] })] }),
  );
  assert.deepEqual(plain.tabs[0].walks[0].needs, []);
});

test("every heavy step the maintainer allowed is a known name, and nothing else is", () => {
  assert.deepEqual([...HEAVY_STEPS].sort(), ["clears-data", "first-time-setup", "game", "model-change", "touches-chats"]);
});

test("readNightlySet names the file when it is missing or not JSON", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nightly-set-"));
  try {
    const missing = path.join(dir, "nope.json");
    throwsNaming(() => readNightlySet(missing), missing);
    const broken = path.join(dir, "broken.json");
    fs.writeFileSync(broken, "{ not json", "utf8");
    throwsNaming(() => readNightlySet(broken), "not valid JSON");
    throwsNaming(() => readNightlySet(broken), broken);
    const wrong = path.join(dir, "wrong.json");
    fs.writeFileSync(wrong, JSON.stringify(nightList({ maxMinutes: -1 })), "utf8");
    throwsNaming(() => readNightlySet(wrong), "maxMinutes");
    throwsNaming(() => readNightlySet(wrong), wrong);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

// --- judging one sweep ----------------------------------------------------

test("judgeSweep: a clean sweep is clean, and a live reply's extra fields do no harm", () => {
  const out = judgeSweep(tabEntry(), sweepReply());
  assert.equal(out.verdict, "clean");
  assert.deepEqual(out.findings, []);
  assert.deepEqual(out.knownHiddenSeen, []);
  assert.deepEqual(out.knownHiddenGone, []);
});

test("judgeSweep: a half-hidden stop that is not on the list is a finding", () => {
  const reply = sweepReply({ notVisible: [hiddenStop(HALF_HIDDEN)] });
  const out = judgeSweep(tabEntry(), reply);
  assert.equal(out.verdict, "findings");
  assert.equal(out.findings.length, 1);
  assert.equal(out.findings[0].kind, "hidden");
  assert.equal(out.findings[0].label, HALF_HIDDEN);
  assert.ok(out.findings[0].message.includes(HALF_HIDDEN));
});

test("judgeSweep: the same stop on knownHidden passes and is reported as still there", () => {
  const entry = tabEntry({
    knownHidden: [{ label: HALF_HIDDEN, verdict: "partial", why: "sits under the dock", row: "R-SET-1" }],
  });
  const out = judgeSweep(entry, sweepReply({ notVisible: [hiddenStop(HALF_HIDDEN)] }));
  assert.equal(out.verdict, "clean");
  assert.deepEqual(out.findings, []);
  assert.deepEqual(out.knownHiddenSeen.map((k) => k.label), [HALF_HIDDEN]);
  assert.deepEqual(out.knownHiddenGone, []);
});

test("judgeSweep: a known stop that was not seen is reported as gone, and is never a failure", () => {
  const entry = tabEntry({
    knownHidden: [{ label: HALF_HIDDEN, verdict: "partial", why: "sits under the dock", row: "R-SET-1" }],
  });
  const out = judgeSweep(entry, sweepReply());
  assert.equal(out.verdict, "clean");
  assert.deepEqual(out.findings, []);
  assert.deepEqual(out.knownHiddenGone.map((k) => k.label), [HALF_HIDDEN]);
  assert.deepEqual(out.knownHiddenSeen, []);
});

test("judgeSweep: a known stop and a new one in the same sweep: only the new one is a finding", () => {
  const entry = tabEntry({
    knownHidden: [{ label: HALF_HIDDEN, verdict: "partial", why: "w", row: "R" }],
  });
  const out = judgeSweep(
    entry,
    sweepReply({ notVisible: [hiddenStop(HALF_HIDDEN), hiddenStop("Delete all chats", "covered", { coveredBy: "div.dock" })] }),
  );
  assert.equal(out.verdict, "findings");
  assert.deepEqual(out.findings.map((f) => f.label), ["Delete all chats"]);
  assert.ok(out.findings[0].message.includes("div.dock"));
  assert.equal(out.knownHiddenSeen.length, 1);
});

test("judgeSweep: the same stop seen on two legs is one finding, not two", () => {
  const out = judgeSweep(tabEntry(), sweepReply({ notVisible: [hiddenStop("A"), hiddenStop("A", "partial", { leg: "UP" })] }));
  assert.equal(out.findings.length, 1);
});

test("judgeSweep: cycles and unnamed stops are findings", () => {
  const out = judgeSweep(
    tabEntry(),
    sweepReply({ totals: { ...sweepReply().totals, cycles: 1, unlabeledStops: 2 } }),
  );
  assert.equal(out.verdict, "findings");
  assert.deepEqual(out.findings.map((f) => f.kind).sort(), ["cycle", "unlabeled"]);
});

// --- known look findings and known nameless stops -------------------------

const DOOM = { label: "Doom 64: Retribution", kind: "touches-panel-edge", why: "a scrolling row", row: "P108E-NIGHT-RUN" };
const GOW = { label: "God of War", kind: "touches-panel-edge", why: "a scrolling row", row: "P108E-NIGHT-RUN" };
const edge = (control, rule = "touches-panel-edge") => ({ rule, control, left: 260, right: -78 });

test("judgeLook: a known look finding does not count, and an unknown one does", () => {
  const entry = tabEntry({ knownLook: [DOOM, GOW] });
  const out = judgeLook(entry, { ran: true, findings: [edge("Doom 64: Retribution"), edge("Brand new game")] });
  assert.deepEqual(out.findings.map((f) => f.control), ["Brand new game"]);
  assert.deepEqual(out.knownSeen, [DOOM]);
  assert.deepEqual(out.knownGone, [GOW], "the one not reported is gone");
});

test("judgeLook: the same control with a different kind of finding is not known", () => {
  const entry = tabEntry({ knownLook: [DOOM] });
  const out = judgeLook(entry, { ran: true, findings: [edge("Doom 64: Retribution", "text-does-not-fit")] });
  assert.equal(out.findings.length, 1);
  assert.deepEqual(out.knownSeen, []);
});

test("judgeLook: known entries that were not seen are gone, and nothing is a failure", () => {
  const out = judgeLook(tabEntry({ knownLook: [DOOM, GOW] }), { ran: true, findings: [] });
  assert.deepEqual(out.findings, []);
  assert.deepEqual(out.knownSeen, []);
  assert.deepEqual(out.knownGone, [DOOM, GOW]);
});

test("judgeLook: with nothing on the list every finding counts, and the label's spacing does not matter", () => {
  assert.equal(judgeLook(tabEntry(), { ran: true, findings: [edge("A")] }).findings.length, 1);
  const spaced = judgeLook(tabEntry({ knownLook: [DOOM] }), { ran: true, findings: [edge("Doom 64:   Retribution ")] });
  assert.deepEqual(spaced.findings, []);
});

test("LOOK_KINDS are the kinds scripts/probe_deck_ui_look.py reports", () => {
  const source = fs.readFileSync(path.join(HERE, "probe_deck_ui_look.py"), "utf8");
  const reported = [...source.matchAll(/rule:\s*'([a-z-]+)'/g)].map((m) => m[1]).sort();
  assert.deepEqual([...LOOK_KINDS].sort(), [...new Set(reported)]);
});

const NOWHERE = { x: 86, y: 109, w: 245, h: 29 };
const KNOWN_BOX = { near: NOWHERE, why: "two parts the rig cannot read", row: "P108E-NIGHT-RUN" };
const namelessStop = (rect, key = "k1") => ({ index: 3, leg: "DOWN", label: "", focusKey: key, selector: key, rect });
const namedStop = (label) => ({ index: 1, leg: "DOWN", label, focusKey: label, rect: { x: 10, y: 10, w: 50, h: 20 } });
const unlabeledReply = (stops, count) => sweepReply({ totals: { ...sweepReply().totals, unlabeledStops: count }, stops });

test("judgeSweep: a nameless stop inside a known box does not count, and one outside it does", () => {
  const entry = tabEntry({ knownUnlabeled: [KNOWN_BOX] });
  const inside = judgeSweep(entry, unlabeledReply([namelessStop({ x: 90, y: 115, w: 240, h: 35 })], 1));
  assert.equal(inside.verdict, "clean");
  assert.deepEqual(inside.knownUnlabeledSeen, [KNOWN_BOX]);
  assert.deepEqual(inside.knownUnlabeledGone, []);

  const outside = judgeSweep(entry, unlabeledReply([namelessStop({ x: 86, y: 300, w: 245, h: 29 })], 1));
  assert.equal(outside.verdict, "findings");
  assert.deepEqual(outside.findings.map((f) => f.kind), ["unlabeled"]);
  assert.match(outside.findings[0].message, /^1 control the ring rested on had no name/);
  assert.deepEqual(outside.knownUnlabeledGone, [KNOWN_BOX]);
});

test("judgeSweep: the box is matched give or take 12 points on each edge, and no more", () => {
  const entry = tabEntry({ knownUnlabeled: [KNOWN_BOX] });
  const at = (over) => judgeSweep(entry, unlabeledReply([namelessStop({ ...NOWHERE, ...over })], 1)).verdict;
  assert.equal(at({ x: NOWHERE.x + 12 }), "clean");
  assert.equal(at({ y: NOWHERE.y - 12 }), "clean");
  assert.equal(at({ w: NOWHERE.w + 12 }), "clean");
  assert.equal(at({ h: NOWHERE.h - 12 }), "clean");
  assert.equal(at({ x: NOWHERE.x + 13 }), "findings");
  assert.equal(at({ y: NOWHERE.y - 13 }), "findings");
  assert.equal(at({ w: NOWHERE.w + 13 }), "findings");
  assert.equal(at({ h: NOWHERE.h - 13 }), "findings");
});

test("judgeSweep: a known and a new nameless stop together: only the new one counts; the same stop on two legs is one", () => {
  const entry = tabEntry({ knownUnlabeled: [KNOWN_BOX] });
  const stops = [
    namelessStop(NOWHERE, "a"),
    { ...namelessStop(NOWHERE, "a"), leg: "UP" },
    namelessStop({ x: 5, y: 5, w: 40, h: 40 }, "b"),
    namedStop("Fine"),
  ];
  const out = judgeSweep(entry, unlabeledReply(stops, 2));
  assert.deepEqual(out.findings.map((f) => f.message), ["1 control the ring rested on had no name the rig could read"]);
  assert.deepEqual(out.knownUnlabeledSeen, [KNOWN_BOX]);
});

test("judgeSweep: a known nameless box with nothing in it is gone, and is not a failure", () => {
  const out = judgeSweep(tabEntry({ knownUnlabeled: [KNOWN_BOX] }), unlabeledReply([namedStop("Fine")], 0));
  assert.equal(out.verdict, "clean");
  assert.deepEqual(out.knownUnlabeledGone, [KNOWN_BOX]);
  assert.deepEqual(out.knownUnlabeledSeen, []);
});

test("judgeSweep: with no stops in the reply, nameless stops all count as before, known list or not", () => {
  const out = judgeSweep(tabEntry({ knownUnlabeled: [KNOWN_BOX] }), unlabeledReply([], 2));
  assert.equal(out.verdict, "findings");
  assert.match(out.findings[0].message, /^2 controls the ring rested on had no name/);
});

test("judgeSweep: a sweep that could not be judged carries empty known lists", () => {
  const out = judgeSweep(tabEntry({ knownUnlabeled: [KNOWN_BOX] }), sweepReply({ ok: false, reason: "x" }));
  assert.deepEqual([out.knownUnlabeledSeen, out.knownUnlabeledGone], [[], []]);
});

test("the shipped list marks the two Search edge buttons and the two nameless bonsAI stops, nothing else", () => {
  const list = readNightlySet(SHIPPED_LIST);
  for (const t of list.tabs) {
    if (t.tab !== "search") assert.deepEqual(t.knownLook, [], `${t.tab}: no known look findings`);
    if (t.tab !== "main") assert.deepEqual(t.knownUnlabeled, [], `${t.tab}: no known nameless stops`);
  }
  const search = list.tabs.find((t) => t.tab === "search");
  assert.deepEqual(search.knownLook.map((k) => [k.label, k.kind, k.row]), [
    ["Doom 64: Retribution", "touches-panel-edge", "P108E-NIGHT-RUN"],
    ["God of War", "touches-panel-edge", "P108E-NIGHT-RUN"],
  ]);
  const main = list.tabs.find((t) => t.tab === "main");
  assert.deepEqual(main.knownUnlabeled.map((k) => [k.near, k.row]), [
    [{ x: 86, y: 109, w: 245, h: 29 }, "P108E-NIGHT-RUN"],
    [{ x: 63, y: 40, w: 245, h: 320 }, "P108E-NIGHT-RUN"],
  ]);
});

test("judgeSweep: a sweep that was stopped, did not finish, or landed on nothing cannot be judged", () => {
  const stopped = judgeSweep(tabEntry(), sweepReply({ ok: false, stopped: true, reason: "Deck automation is stopped" }));
  assert.equal(stopped.verdict, "could_not_judge");
  assert.ok(stopped.reason.includes("Deck automation is stopped"));
  assert.deepEqual(stopped.findings, []);

  const notOk = judgeSweep(tabEntry(), sweepReply({ ok: false, reason: "press budget of 80 exhausted" }));
  assert.equal(notOk.verdict, "could_not_judge");
  assert.ok(notOk.reason.includes("press budget of 80 exhausted"));

  const empty = judgeSweep(tabEntry(), sweepReply({ totals: { ...sweepReply().totals, stopsVisited: 0 } }));
  assert.equal(empty.verdict, "could_not_judge");

  // A not-ok sweep with a hidden stop in it must not be judged "clean" or "findings" on half a walk.
  const halfWalk = judgeSweep(tabEntry(), sweepReply({ ok: false, notVisible: [hiddenStop("A")] }));
  assert.equal(halfWalk.verdict, "could_not_judge");
  assert.deepEqual(halfWalk.knownHiddenGone, []);

  assert.equal(judgeSweep(tabEntry(), null).verdict, "could_not_judge");
  assert.equal(judgeSweep(tabEntry(), { ok: true }).verdict, "could_not_judge");
});

// --- choosing the walks ---------------------------------------------------

const WALKS = [
  { name: "dpad-only", presses: "directions-only" },
  { name: "toggles-things", presses: "a-and-b" },
  { name: "needs-game", presses: "directions-only", needs: ["game"], putBack: "The game is closed; the game list is read back." },
  { name: "wipes-and-presses", presses: "a-and-b", needs: ["clears-data", "model-change"], putBack: "Settings and models restored; read back." },
];

test("selectWalks: with no A and B, an a-and-b walk is left out and listed with its reason", () => {
  const out = selectWalks(tabEntry({ walks: WALKS }), { allowAB: false });
  assert.deepEqual(out.run, ["dpad-only"]);
  const skipped = Object.fromEntries(out.skipped.map((s) => [s.name, s.reason]));
  assert.ok(skipped["toggles-things"].includes("A or B"));
  assert.equal(Object.keys(skipped).length, 3);
});

test("selectWalks: an a-and-b walk runs only when allowAB is true", () => {
  const entry = tabEntry({ walks: [{ name: "toggles-things", presses: "a-and-b" }] });
  assert.deepEqual(selectWalks(entry, {}).run, [], "the default is no A and B");
  assert.deepEqual(selectWalks(entry).run, [], "no options at all is no A and B");
  assert.deepEqual(selectWalks(entry, { allowAB: false }).run, []);
  const on = selectWalks(entry, { allowAB: true });
  assert.deepEqual(on.run, ["toggles-things"]);
  assert.deepEqual(on.skipped, []);
});

test("selectWalks: a walk needing a game is skipped, with its reason, unless allowNeeds holds game", () => {
  const entry = tabEntry({ walks: [WALKS[2]] });
  const off = selectWalks(entry, { allowAB: true });
  assert.deepEqual(off.run, []);
  assert.equal(off.skipped.length, 1);
  assert.equal(off.skipped[0].name, "needs-game");
  assert.ok(off.skipped[0].reason.includes("game"), off.skipped[0].reason);
  assert.deepEqual(selectWalks(entry, { allowNeeds: ["model-change"] }).run, [], "another step does not unlock it");
  assert.deepEqual(selectWalks(entry, { allowNeeds: ["game"] }).run, ["needs-game"]);
});

test("selectWalks: a walk with two needs runs only when both are allowed, and A and B is judged on its own", () => {
  const entry = tabEntry({ walks: [WALKS[3]] });
  assert.deepEqual(selectWalks(entry, { allowAB: true, allowNeeds: ["clears-data"] }).run, []);
  const partial = selectWalks(entry, { allowAB: true, allowNeeds: ["clears-data"] });
  assert.ok(partial.skipped[0].reason.includes("model-change"));
  assert.ok(!partial.skipped[0].reason.includes("clears-data"), "names only what is still missing");
  assert.deepEqual(selectWalks(entry, { allowNeeds: ["clears-data", "model-change"] }).run, [], "needs allowed, A and B not");
  assert.deepEqual(
    selectWalks(entry, { allowAB: true, allowNeeds: ["clears-data", "model-change"] }).run,
    ["wipes-and-presses"],
  );
});

test("selectWalks: a misspelled allowNeeds name is an error, not a silent skip", () => {
  throwsNaming(() => selectWalks(tabEntry({ walks: WALKS }), { allowNeeds: ["gaem"] }), "gaem");
});

test("selectWalks: a tab with no walks has nothing to run and nothing skipped", () => {
  assert.deepEqual(selectWalks(tabEntry(), { allowAB: true }), { run: [], skipped: [] });
});

// --- the night's verdict --------------------------------------------------

function reachedTab(tab, judgement, walks) {
  return { tab, barName: tab[0].toUpperCase() + tab.slice(1), reached: true, judgement, walks };
}

const CLEAN = { verdict: "clean", findings: [], knownHiddenSeen: [], knownHiddenGone: [] };
const ONE_HIDDEN = {
  verdict: "findings",
  findings: [{ kind: "hidden", label: "Delete all chats", verdict: "covered", message: '"Delete all chats" was covered' }],
  knownHiddenSeen: [],
  knownHiddenGone: [],
};

test("judgeNight: six clean tabs make a clean night, exit 0, and say so in one line", () => {
  const tabs = ["search", "main", "ollama", "settings", "permissions", "about"].map((t) => reachedTab(t, CLEAN));
  const out = judgeNight({ started: true, tabs });
  assert.equal(out.exitCode, EXIT_CLEAN);
  assert.equal(out.verdict, "clean");
  assert.equal(out.line, "Clean night: 6 tabs walked, nothing hidden, nothing moved.");
  assert.deepEqual(out.things, []);
});

test("judgeNight: a hidden stop is something to look at, exit 1, named by its label", () => {
  const out = judgeNight({ started: true, tabs: [reachedTab("search", CLEAN), reachedTab("settings", ONE_HIDDEN)] });
  assert.equal(out.exitCode, EXIT_FINDINGS);
  assert.equal(out.verdict, "findings");
  assert.ok(out.line.startsWith("1 thing to look at: "), out.line);
  assert.ok(out.line.includes("Delete all chats"));
  assert.ok(out.line.includes("Settings"), "names the tab");
});

test("judgeNight: a walk that differs, and one that could not run, are things to look at", () => {
  const walks = {
    matched: ["a"],
    changed: [{ name: "b", note: "saved on an older build" }],
    couldNotRun: [{ name: "c", reason: "no saved file" }],
    skipped: [{ name: "d", reason: "presses A or B" }],
  };
  const out = judgeNight({ started: true, tabs: [reachedTab("settings", CLEAN, walks)] });
  assert.equal(out.exitCode, EXIT_FINDINGS);
  assert.equal(out.things.length, 2, "a walk skipped by rule is not a thing to look at");
  assert.ok(out.line.startsWith("2 things to look at: "), out.line);
  assert.ok(out.things.some((t) => t.includes('"b"') && t.includes("older build")));
  assert.ok(out.things.some((t) => t.includes('"c"') && t.includes("no saved file")));
});

test("judgeNight: a tab never reached, or one that could not be judged, stops the night being called clean", () => {
  const unreached = { tab: "about", barName: "About", reached: false, reason: "seven presses went by" };
  const a = judgeNight({ started: true, tabs: [reachedTab("search", CLEAN), unreached] });
  assert.equal(a.exitCode, EXIT_FINDINGS);
  assert.ok(a.things[0].includes("About") && a.things[0].includes("seven presses"));

  const unjudged = reachedTab("main", { verdict: "could_not_judge", reason: "The sweep was stopped.", findings: [], knownHiddenSeen: [], knownHiddenGone: [] });
  const b = judgeNight({ started: true, tabs: [unjudged] });
  assert.equal(b.exitCode, EXIT_FINDINGS);
  assert.ok(b.things[0].includes("could not be judged"));
});

test("judgeNight: a tab whose sweep could not be judged still has its other findings counted", () => {
  const unjudged = {
    verdict: "could_not_judge",
    reason: "The sweep did not finish: press budget of 80 exhausted.",
    findings: [
      { kind: "look", message: 'look check: "Test connection": its words do not fit inside it' },
      { kind: "picture", message: "no picture could be taken (the screenshot tool refused)" },
    ],
    knownHiddenSeen: [],
    knownHiddenGone: [],
  };
  const out = judgeNight({ started: true, tabs: [reachedTab("about", unjudged)] });
  assert.equal(out.exitCode, EXIT_FINDINGS);
  assert.equal(out.things.length, 3, "the sweep that could not be judged, the look finding and the picture");
  assert.ok(out.things[0].includes("could not be judged"));
  assert.ok(out.things.some((t) => t.includes('About tab: look check: "Test connection"')));
  assert.ok(out.things.some((t) => t.includes("no picture could be taken")));
  assert.match(out.line, /^3 things to look at: .*could not be judged.*Test connection.*no picture could be taken/);
  // and with no extra findings it reads exactly as before
  const plain = judgeNight({ started: true, tabs: [reachedTab("about", { ...unjudged, findings: [] })] });
  assert.equal(plain.things.length, 1);
});

test("judgeNight: known half-hidden stops still there, or gone, never change a clean night", () => {
  const seen = { ...CLEAN, knownHiddenSeen: [{ label: "x" }], knownHiddenGone: [{ label: "y" }] };
  const out = judgeNight({ started: true, tabs: [reachedTab("settings", seen)] });
  assert.equal(out.exitCode, EXIT_CLEAN);
  assert.equal(out.line, "Clean night: 1 tab walked, nothing hidden, nothing moved.");
});

test("judgeNight: a night that did not start is exit 2 with the refusal's own words", () => {
  const why = "A game is running. The night run never starts over a game. Nothing was pressed.";
  const out = judgeNight({ started: false, refusal: why, tabs: [] });
  assert.equal(out.exitCode, EXIT_DID_NOT_START);
  assert.equal(out.verdict, "did_not_start");
  assert.equal(out.line, `Did not start: ${why}`);
  // Even findings in the parts cannot turn a refusal into anything else.
  assert.equal(judgeNight({ started: false, refusal: why, tabs: [reachedTab("settings", ONE_HIDDEN)] }).exitCode, EXIT_DID_NOT_START);
});

test("judgeNight: a night that broke part way is exit 3, even when it had found things first", () => {
  const out = judgeNight({ started: true, broke: "the Deck stopped answering", tabs: [reachedTab("search", CLEAN), reachedTab("main", ONE_HIDDEN)] });
  assert.equal(out.exitCode, EXIT_BROKE);
  assert.equal(out.verdict, "broke");
  assert.ok(out.line.includes("the Deck stopped answering"));
  assert.ok(out.line.includes("2 tabs"));
  assert.equal(out.things.length, 1, "what it found before it broke is kept");
});

test("judgeNight: the four exit codes are 0, 1, 2 and 3", () => {
  assert.deepEqual([EXIT_CLEAN, EXIT_FINDINGS, EXIT_DID_NOT_START, EXIT_BROKE], [0, 1, 2, 3]);
});
