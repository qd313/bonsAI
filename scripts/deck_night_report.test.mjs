// Tests for the morning report (plan 108e, lane N3).
// Run with:  node --test scripts/deck_night_report.test.mjs
//
// Not wired into `npm test` (vitest only collects src/**/*.test.{ts,tsx}) or `npm run test:py`, the same way
// scripts/deck_nightly_set.test.mjs and scripts/deck_overnight_run.test.mjs are not. Every night here is made up
// inline and judged by the real judgeSweep() and judgeNight(); nothing needs the workshop, the Deck or the stand-in.
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { buildNightReport, writeNightReport, nightPartsFromTabs, plainText, describeLookFinding } from "./lib/deckNightReport.mjs";
import { judgeSweep, judgeLook, judgeNight, checkNightlySet } from "./lib/deckNightlySet.mjs";

// --- fixtures -------------------------------------------------------------

const SWEEP_OPTIONS = { direction: "DOWN", returnTrip: true, budget: 80, stallLimit: 2 };
const entryFor = (tab, barName, knownHidden = []) => ({ tab, barName, sweep: SWEEP_OPTIONS, knownHidden, lookCheck: true, picture: true, walks: [] });

const CLEAN_REPLY = { ok: true, totals: { stopsVisited: 12, cycles: 0, unlabeledStops: 0 }, notVisible: [] };
const HIDDEN_REPLY = {
  ok: true,
  totals: { stopsVisited: 30, cycles: 0, unlabeledStops: 0 },
  notVisible: [{ label: "Story spoilers: Hide spoilers until I tap on", verdict: "partial", coveredBy: null }],
};

/** One tab's result as the night builds it, with the sweep really judged. */
function tabResult(tab, barName, { reply = CLEAN_REPLY, known = [], walks = {}, ...over } = {}) {
  return {
    tab,
    barName,
    reached: true,
    presses: 1,
    picture: { ok: true, file: `${tab}.png` },
    lookCheck: { ran: true, findings: [] },
    sweep: {
      judgement: judgeSweep(entryFor(tab, barName, known), reply),
      stopsVisited: reply.totals?.stopsVisited ?? 0,
      file: `overnight-2026-11-23-020000-${tab}-sweep.json`,
    },
    walks: { matched: [], changed: [], couldNotRun: [], refused: [], skipped: [], notReached: [], ...walks },
    ...over,
  };
}

const GOOD_STEPS = {
  started: true,
  refusal: null,
  holdAwake: { ok: true },
  snapshot: { ok: true },
  install: { ok: true },
  open: { ok: true },
  notReached: [],
  problems: [],
  putBack: { settings: { ok: true }, lock: { ok: true } },
};

/** Judges the tabs the way the night does, then builds the report. */
function nightOf(tabs, { steps = GOOD_STEPS, build = { commit: "c3494c3", installed: true }, broke } = {}) {
  const night = judgeNight({ started: steps.started, refusal: steps.refusal, broke, tabs: nightPartsFromTabs(tabs) });
  const report = buildNightReport({
    startedAt: new Date(2026, 10, 23, 2, 0, 0),
    finishedAt: new Date(2026, 10, 23, 2, 38, 0),
    maxMinutes: 45,
    night,
    steps,
    tabs,
    build,
    quickCheck: { ok: true, command: "python scripts/verify.py --quick" },
    mcpConfig: { command: "node", args: ["index.js"] },
  });
  return { night, ...report };
}

const SIX = [
  ["search", "Search"],
  ["main", "bonsAI"],
  ["ollama", "Ollama"],
  ["settings", "Settings"],
  ["permissions", "Permissions"],
  ["about", "About"],
];

function assertPlain(markdown) {
  assert.doesNotMatch(markdown, /deck_/, "no tool names");
  assert.doesNotMatch(markdown, /\bundefined\b/, "no field that came out empty");
  assert.doesNotMatch(markdown, /\bnull\b/, "no field that came out empty");
  assert.doesNotMatch(markdown, /\[object/, "no object printed as text");
}

// --- the verdict line and the exit code ----------------------------------

test("a clean night opens with the clean line, exits 0, and the page is in plain words", () => {
  const out = nightOf(SIX.map(([tab, name]) => tabResult(tab, name)));
  assert.equal(out.markdown.split("\n")[0], "Clean night: 6 tabs walked, nothing hidden, nothing moved.");
  assert.equal(out.night.exitCode, 0);
  assert.equal(out.json.exitCode, 0);
  assert.match(out.markdown, /Build: c3494c3, installed on the Deck/);
  assert.match(out.markdown, /It took 38 minutes \(the limit was 45\)/);
  for (const [, name] of SIX) assert.match(out.markdown, new RegExp(`## The ${name} tab`));
  assert.match(out.markdown, /The ring rested on 12 controls/);
  assert.match(out.markdown, /Everything the night list asked for ran/);
  assertPlain(out.markdown);
});

test("two tabs, one clean and one with a stop a person could not see: the verdict names the stop by its label and the exit is 1", () => {
  const out = nightOf([tabResult("main", "bonsAI"), tabResult("settings", "Settings", { reply: HIDDEN_REPLY })]);
  assert.equal(out.night.exitCode, 1);
  const first = out.markdown.split("\n")[0];
  assert.match(first, /^1 thing to look at: Settings tab: "Story spoilers: Hide spoilers until I tap on" was half hidden/);
  assert.match(out.markdown, /- Found: "Story spoilers: Hide spoilers until I tap on" was half hidden/);
  // the clean tab still reads clean
  const mainBlock = out.markdown.split("## The ").find((b) => b.startsWith("bonsAI tab"));
  assert.match(mainBlock, /Nothing was hidden, looped or left without a name/);
  assertPlain(out.markdown);
});

test("a known half-hidden stop that is still there is reported as known and is not a finding; one that has gone is good news", () => {
  const known = [
    { label: "Old stop", verdict: "partial", why: "a dropdown row sits under the dock", row: "P86-SETTINGS-WALK" },
    { label: "Gone stop", verdict: "covered", why: "was covered", row: "P86-OTHER" },
  ];
  const reply = { ...CLEAN_REPLY, notVisible: [{ label: "Old stop", verdict: "partial" }] };
  const out = nightOf([tabResult("settings", "Settings", { reply, known })]);
  assert.equal(out.night.exitCode, 0);
  assert.match(out.markdown, /Known, still there: "Old stop" is half hidden \(a dropdown row sits under the dock; tracked by P86-SETTINGS-WALK\)/);
  assert.match(out.markdown, /Good news: "Gone stop" was on the known list and is no longer hidden\. Take it off the list/);
});

test("a night that did not start says why on its first line and that nothing was pressed", () => {
  const sentence = "A game is running. The night run never starts over a game. Nothing was pressed.";
  const out = nightOf([], { steps: { ...GOOD_STEPS, started: false, refusal: sentence } });
  assert.equal(out.markdown.split("\n")[0], `Did not start: ${sentence}`);
  assert.equal(out.night.exitCode, 2);
  assert.match(out.markdown, /Nothing was held, saved, installed or pressed/);
  assert.equal(out.json.started, false);
  assert.equal(out.json.refusal, sentence);
  assertPlain(out.markdown);
});

// --- walks ----------------------------------------------------------------

test("a walk that differs is a thing to look at whichever build it was saved on, and each says which", () => {
  const walks = {
    changed: [
      { name: "walk-now", detail: "1 difference(s)", buildHashMatch: true, note: "saved on the build that is on the Deck, so nothing planned explains it", messages: ["step 2: expected X, got Y"] },
      { name: "walk-old", detail: "never verified against this build", buildHashMatch: false, note: "saved on an older build than the one on the Deck, so this may be a planned change" },
    ],
    matched: [{ name: "walk-fine", detail: "every landing matched" }],
  };
  const out = nightOf([tabResult("settings", "Settings", { walks })]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown.split("\n")[0], /^2 things to look at: /);
  assert.match(out.markdown.split("\n")[0], /Walk "walk-now" on the Settings tab differs from its saved copy \(saved on the build that is on the Deck/);
  assert.match(out.markdown.split("\n")[0], /Walk "walk-old" on the Settings tab differs from its saved copy \(saved on an older build/);
  assert.match(out.markdown, /\*\*walk-now\*\*: changed from the saved walk: 1 difference\(s\)\. Saved on the build that is on the Deck/);
  assert.match(out.markdown, /\*\*walk-old\*\*: changed from the saved walk.*older build/);
  assert.match(out.markdown, /step 2: expected X, got Y/);
  assert.match(out.markdown, /\*\*walk-fine\*\*: matched the saved walk/);
  assert.match(out.markdown, /Saved walks: 1 matched, 2 changed, 0 could not run, 0 refused by their own file, 0 skipped by rule/);
  assertPlain(out.markdown);
});

test("a walk refused by its own file is named, exits 1, and is not a quiet skip", () => {
  const reason = "the night list calls it directions-only, but its saved file presses A (step 2), and tonight's run only presses the four direction buttons";
  const walks = { refused: [{ name: "walk-sneaky", reason }], skipped: [{ name: "walk-ab", reason: "skipped by rule: it presses A or B, and tonight's run only presses directions" }] };
  const out = nightOf([tabResult("settings", "Settings", { walks })]);
  assert.equal(out.night.exitCode, 1, "a refused walk means the night list is wrong, which is something to look at");
  const first = out.markdown.split("\n")[0];
  assert.match(first, /^1 thing to look at: Walk "walk-sneaky" on the Settings tab could not run \(refused, and the night list is wrong about it/);
  assert.match(out.markdown, /\*\*walk-sneaky\*\*: refused, and not run\. The night list calls it directions-only, but its saved file presses A \(step 2\)/);
  assert.match(out.markdown, /not a quiet skip: the night list is wrong about this walk and needs fixing/);
  assert.match(out.markdown, /Walk "walk-sneaky" on the Settings tab was refused/);
  assert.equal(out.json.refusedByFile.length, 1);
  assert.equal(out.json.refusedByFile[0].name, "walk-sneaky");
  // a walk skipped by rule is not a thing to look at: it is not in the verdict
  assert.doesNotMatch(first, /walk-ab/);
  assert.match(out.markdown, /\*\*walk-ab\*\*: skipped by rule/);
  assertPlain(out.markdown);
});

test("a walk that could not run is named as such, and is not called a difference", () => {
  const out = nightOf([tabResult("settings", "Settings", { walks: { couldNotRun: [{ name: "walk-x", reason: "no saved walk with that name is in the walks folder" }] } })]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown, /\*\*walk-x\*\*: could not run\. No saved walk with that name/);
  assert.doesNotMatch(out.markdown.split("\n")[0], /differs/);
});

// --- a tab that could not be reached, a sweep that went wrong -------------

test("a tab never reached has its own could-not-reach line, and the next tab is still in the report", () => {
  const tabs = [
    { tab: "ollama", barName: "Ollama", reached: false, reason: "the tab bar still read \"Search\" after 7 presses of RB", picture: null, lookCheck: null, sweep: null, walks: {} },
    tabResult("settings", "Settings"),
  ];
  const out = nightOf(tabs);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown.split("\n")[0], /The Ollama tab could not be reached/);
  assert.match(out.markdown, /## The Ollama tab\nCould not reach this tab: the tab bar still read "Search" after 7 presses of RB\. Nothing else was done on it\./);
  assert.match(out.markdown, /## The Settings tab\nReached the tab/);
  assert.match(out.markdown, /- The Ollama tab could not be reached/);
});

test("a sweep that threw, or could not finish, makes the tab could-not-judge and the next tab still runs", () => {
  const stopped = judgeSweep(entryFor("settings", "Settings"), { ok: false, reason: "press budget of 80 exhausted before the pattern finished" });
  const threw = judgeSweep(entryFor("about", "About"), { ok: false, reason: "the sweep threw: the board did not answer" });
  const tabs = [
    tabResult("settings", "Settings", { sweep: { judgement: stopped, stopsVisited: 0 } }),
    tabResult("about", "About", { sweep: { judgement: threw, stopsVisited: 0 } }),
    tabResult("main", "bonsAI"),
  ];
  const out = nightOf(tabs);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown, /The walk down the tab could not be judged: The sweep did not finish: press budget of 80 exhausted/);
  assert.match(out.markdown, /The walk down the About tab: The sweep did not finish: the sweep threw/);
  assert.match(out.markdown, /## The bonsAI tab\nReached the tab/);
  assertPlain(out.markdown);
});

// --- the look check and the picture ---------------------------------------

test("what the look check found is in the verdict, in words a person would say", () => {
  const findings = [
    { rule: "text-does-not-fit", control: "Test connection", need: 140, have: 120 },
    { rule: "still-spinner", control: "bonsai-spinner" },
  ];
  const out = nightOf([tabResult("about", "About", { lookCheck: { ran: true, findings } })]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown.split("\n")[0], /^2 things to look at: About tab: look check: "Test connection": its words do not fit inside it; About tab: look check: "bonsai-spinner": a spinner is drawn but does not turn\./);
  assert.match(out.markdown, /The look check found 2 things:/);
  assert.match(out.markdown, /- "Test connection": its words do not fit inside it\./);
  assert.equal(describeLookFinding({ rule: "made-up-rule", control: "Go" }), '"Go": it broke the look rule "made-up-rule"');
  assertPlain(out.markdown);
});

const DOOM = { label: "Doom 64: Retribution", kind: "touches-panel-edge", why: "a row of game buttons that scrolls sideways; the last one shown is cut at the edge on purpose", row: "P108E-NIGHT-RUN" };
const GOW = { label: "God of War", kind: "touches-panel-edge", why: "a row of game buttons that scrolls sideways; the last one shown is cut at the edge on purpose", row: "P108E-NIGHT-RUN" };
const EDGE = (control) => ({ rule: "touches-panel-edge", control, left: 260, right: -78 });

/** A tab result whose look check was split by the night list's knownLook the way the night does it. */
function tabWithKnownLook(known, findings) {
  const entry = { ...entryFor("search", "Search"), knownLook: known };
  return tabResult("search", "Search", { lookCheck: { ran: true, findings, ...judgeLook(entry, { ran: true, findings }) } });
}

test("a known look finding is listed as known and does not count; one that has gone is good news", () => {
  const out = nightOf([tabWithKnownLook([DOOM, GOW], [EDGE("Doom 64: Retribution")])]);
  assert.equal(out.night.exitCode, 0);
  assert.match(out.markdown.split("\n")[0], /^Clean night/);
  assert.match(out.markdown, /The look check found nothing new\./);
  assert.match(out.markdown, /- Known, not counted: "Doom 64: Retribution": it is pressed against the edge of the panel \(a row of game buttons that scrolls sideways; the last one shown is cut at the edge on purpose; tracked by P108E-NIGHT-RUN\)\./);
  assert.match(out.markdown, /- Good news: "God of War": it is pressed against the edge of the panel was on the known list and is no longer seen\. Take it off the list\./);
  assertPlain(out.markdown);
});

test("a look finding that is not on the known list still makes the night red, next to a known one", () => {
  const out = nightOf([tabWithKnownLook([DOOM], [EDGE("Doom 64: Retribution"), EDGE("A brand new game")])]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown.split("\n")[0], /^1 thing to look at: Search tab: look check: "A brand new game": it is pressed against the edge of the panel\./);
  assert.doesNotMatch(out.markdown.split("\n")[0], /Doom/);
  assert.match(out.markdown, /The look check found 1 thing:/);
  assert.match(out.markdown, /- Known, not counted: "Doom 64: Retribution"/);
});

test("a known nameless stop is listed as known and does not count; a known box with nothing in it is good news; a new one is a finding", () => {
  const KNOWN = [
    { near: { x: 86, y: 109, w: 245, h: 29 }, why: "two parts of the chat the rig cannot read a name for", row: "P108E-NIGHT-RUN" },
    { near: { x: 300, y: 400, w: 20, h: 20 }, why: "an old one", row: "P108E-OLD" },
  ];
  const stop = (rect, key) => ({ label: "", focusKey: key, rect });
  const reply = (stops, count) => ({ ok: true, totals: { stopsVisited: 13, cycles: 0, unlabeledStops: count }, notVisible: [], stops });
  const plain = nightOf([tabResult("main", "bonsAI", { reply: reply([stop({ x: 86, y: 109, w: 245, h: 29 }, "a")], 1) })]);
  assert.equal(plain.night.exitCode, 1, "without the list the stop counts");

  const entry = { ...entryFor("main", "bonsAI"), knownUnlabeled: KNOWN };
  const judged = (r) => tabResult("main", "bonsAI", { sweep: { judgement: judgeSweep(entry, r), stopsVisited: 13 } });
  const quiet = nightOf([judged(reply([stop({ x: 86, y: 109, w: 245, h: 29 }, "a")], 1))]);
  assert.equal(quiet.night.exitCode, 0);
  assert.match(quiet.markdown, /- Known, not counted: a control with no name the rig can read, about x 86, y 109, 245 wide and 29 high \(two parts of the chat the rig cannot read a name for; tracked by P108E-NIGHT-RUN\)\./);
  assert.match(quiet.markdown, /- Good news: the control with no name about x 300, y 400, 20 wide and 20 high is no longer seen\. Take it off the list\./);

  const fresh = nightOf([judged(reply([stop({ x: 86, y: 109, w: 245, h: 29 }, "a"), stop({ x: 5, y: 600, w: 40, h: 40 }, "b")], 2))]);
  assert.equal(fresh.night.exitCode, 1);
  assert.match(fresh.markdown.split("\n")[0], /^1 thing to look at: bonsAI tab: 1 control the ring rested on had no name the rig could read\./);
  assertPlain(quiet.markdown);
});

test("a look check that could not run, and a picture that could not be taken, are things to look at with the reason", () => {
  const out = nightOf([
    tabResult("about", "About", { lookCheck: { ran: false, findings: [], error: "no Deck address was found in .env" }, picture: { ok: false, error: "the screenshot tool refused: not the plugin's own screen" } }),
  ]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown, /The look check could not run: no Deck address was found in \.env\./);
  assert.match(out.markdown, /Picture: none was taken\. The screenshot tool refused/);
  assert.match(out.markdown, /- The look check on the About tab: no Deck address/);
  assert.match(out.markdown, /- No picture of the About tab: the screenshot tool refused/);
});

test("a clean look check and a named picture say so", () => {
  const out = nightOf([tabResult("about", "About")]);
  assert.match(out.markdown, /Picture: about\.png\./);
  assert.match(out.markdown, /The look check found nothing\./);
});

test("when the sweep could not be judged, what the look check found and a missing picture still count in the verdict", () => {
  const stopped = judgeSweep(entryFor("about", "About"), { ok: false, reason: "press budget of 80 exhausted before the pattern finished" });
  const finding = { rule: "text-does-not-fit", control: "Test connection" };
  const out = nightOf([
    tabResult("about", "About", {
      sweep: { judgement: stopped, stopsVisited: 0 },
      lookCheck: { ran: true, findings: [finding] },
      picture: { ok: false, error: "the screenshot tool refused" },
    }),
  ]);
  assert.equal(out.night.exitCode, 1);
  assert.match(out.markdown.split("\n")[0], /^3 things to look at: The About tab could not be judged: .*; About tab: no picture could be taken \(the screenshot tool refused\); About tab: look check: "Test connection": its words do not fit inside it\./);
  assert.match(out.markdown, /The look check found 1 thing:/, "and the page still lists them");
  assertPlain(out.markdown);
});

// --- steps, stops and plain words -----------------------------------------

test("a time limit that passed lists what was not reached and the tab that never started", () => {
  const tabs = [tabResult("main", "bonsAI"), { tab: "settings", barName: "Settings", reached: false, notStarted: "time", walks: {} }];
  const steps = { ...GOOD_STEPS, notReached: [], problems: ["the 45-minute time limit passed with 1 step not reached"] };
  const out = nightOf(tabs, { steps, broke: steps.problems.join("; ") });
  assert.equal(out.night.exitCode, 3);
  assert.match(out.markdown, /## The Settings tab\nNot started: the time limit had passed\./);
  assert.match(out.markdown, /## What went wrong\n- the 45-minute time limit passed/);
});

test("a build that was not installed says so and why", () => {
  const steps = { ...GOOD_STEPS, install: { ok: true, skipped: true, reason: "the run was started with --no-install, so it tests what is on the Deck" } };
  const out = nightOf([tabResult("main", "bonsAI")], { steps, build: { commit: "abc1234", installed: false } });
  assert.match(out.markdown, /Build: abc1234, not installed by this run\. The run was started with --no-install/);
  const unknown = nightOf([tabResult("main", "bonsAI")], { steps, build: { commit: null, installed: false } });
  assert.match(unknown.markdown, /Build: unknown, not installed/);
  assertPlain(unknown.markdown);
});

test("tool names and empty words inside a message from a tool never reach the page", () => {
  assert.equal(plainText("deck_sweep said undefined and null"), "a Deck tool said unknown and nothing");
  assert.equal(plainText("a\n  b"), "a b");
  const messy = [{ name: "w", reason: "deck_replayChecks failed: undefined (null)" }];
  const out = nightOf([tabResult("settings", "Settings", { walks: { couldNotRun: messy }, picture: { ok: false, error: "deck_captureScreenshot: null" } })], {
    steps: { ...GOOD_STEPS, putBack: { settings: { ok: false, error: "deck_restoreSettings: undefined" }, lock: { ok: true } } },
  });
  assertPlain(out.markdown);
  assert.match(out.markdown, /a Deck tool failed: unknown \(nothing\)/);
});

test("the settings and the lock being put back, and the quick check, are in the page", () => {
  const out = nightOf([tabResult("main", "bonsAI")]);
  assert.match(out.markdown, /Settings: put back exactly as they were saved\. Awake lock: let go\./);
  assert.match(out.markdown, /## The quick check on this PC\nCommand: `python scripts\/verify\.py --quick`\nPassed\./);
  const bad = nightOf([tabResult("main", "bonsAI")], { steps: { ...GOOD_STEPS, putBack: { settings: { ok: false, error: "the copy did not match" }, lock: { ok: false, error: "no lock" } } } });
  assert.match(bad.markdown, /Settings: NOT put back\. The copy did not match\. Awake lock: NOT let go\. No lock\./);
});

// --- writing --------------------------------------------------------------

test("the latest copy matches the stamped page, and the full record keeps everything", () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "bonsai-night-report-"));
  const tabs = [tabResult("settings", "Settings", { reply: HIDDEN_REPLY })];
  const out = nightOf(tabs);
  const { jsonPath, mdPath, latestPath } = writeNightReport(dir, out, "2026-11-23-020000");
  assert.equal(path.basename(jsonPath), "overnight-2026-11-23-020000.json");
  assert.equal(path.basename(mdPath), "overnight-2026-11-23-020000.md");
  assert.equal(path.basename(latestPath), "overnight-latest.md");
  assert.equal(fs.readFileSync(latestPath, "utf8"), fs.readFileSync(mdPath, "utf8"));
  const record = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
  assert.equal(record.exitCode, 1);
  assert.equal(record.tabs[0].sweep.judgement.findings[0].label, "Story spoilers: Hide spoilers until I tap on");
  assert.equal(record.build.commit, "c3494c3");
  assert.equal(record.deckTools.command, "node");
  // a newer night replaces the latest copy and leaves the older stamped page alone
  const second = writeNightReport(dir, nightOf([tabResult("main", "bonsAI")]), "2026-11-24-020000");
  assert.match(fs.readFileSync(second.latestPath, "utf8"), /^Clean night/);
  assert.match(fs.readFileSync(mdPath, "utf8"), /^1 thing to look at/);
});

test("the shipped night list's tab names make a report block each", () => {
  const list = checkNightlySet({
    formatVersion: 1,
    maxMinutes: 45,
    tabs: SIX.map(([tab, barName]) => entryFor(tab, barName)),
  });
  const out = nightOf(list.tabs.map((e) => tabResult(e.tab, e.barName)));
  assert.equal(out.markdown.match(/^## The .* tab$/gm).length, 6);
});
