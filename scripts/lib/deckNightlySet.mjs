/**
 * Title: The night list and its rules
 * Purpose: The unattended night run of the controller test rig needs a short written list of what to
 *          walk (scripts/deck_nightly_set.json: six tabs, each with how to sweep it, which half-hidden
 *          stops, look check findings and nameless stops are already known, and which saved walks
 *          belong to it) and a set of plain rules for reading the results. This file reads and checks the list (a wrong shape is an error that
 *          names the field), judges one tab's sweep (a control a person could not see, a loop, an
 *          unnamed control, or "could not judge"), picks the saved walks a night may replay (skipping,
 *          with a reason, any walk that presses A or B, or relies on a heavy step, that tonight does
 *          not allow), and turns the whole night into one verdict line and an exit code.
 * Used for: scripts/deck_overnight_run.mjs and scripts/lib/deckOvernightRun.mjs (plan 108e, lanes N1
 *          and N3, which call these functions). Tested by scripts/deck_nightly_set.test.mjs.
 * Does not: Touch the Deck, the stand-in or the workshop folder, run a sweep or a walk, write a report
 *          or take any step itself. Every function here is a pure read of what it is handed (the one
 *          file read is the list itself).
 * How it works: a sweep's live reply (the tools project's deck_sweep, mcp-server/src/deck/sweep.ts)
 *          carries the saved check file's fields (ok, stopped, reason, totals, notVisible, legs,
 *          stops) and more besides (fidelity, acquired, evidenceFile, durationMs, pressRetries,
 *          summary; each notVisible entry also has visiblePercent). The reader takes only the fields
 *          it needs and ignores the rest, so a field added there never breaks a night.
 */
import fs from "node:fs";

/** Exit codes of the night command (plan 108e, call e5's rules and lane N1's brief). */
export const EXIT_CLEAN = 0;
export const EXIT_FINDINGS = 1;
export const EXIT_DID_NOT_START = 2;
export const EXIT_BROKE = 3;

/**
 * The heavy steps a walk may rely on. The maintainer allowed them on 2026-11-23 (call e5): a night may
 * start or close a game, touch chats, clear data, install or remove a model, and download a first-time
 * setup. None is built yet; later lanes add each one with a backup first and a checked put-back after.
 * Naming them here lets a walk say what it needs, and lets a night refuse a walk whose step is not
 * allowed tonight.
 */
export const HEAVY_STEPS = ["game", "touches-chats", "clears-data", "model-change", "first-time-setup"];

const PRESS_KINDS = ["directions-only", "a-and-b"];
const DIRECTIONS = ["UP", "DOWN", "LEFT", "RIGHT"];
// A stop that is not "visible" is one of these. The list's knownHidden entries use them too.
const HIDDEN_VERDICTS = ["partial", "covered", "offscreen"];
// The look check's own kinds (the `rule` of each finding in scripts/probe_deck_ui_look.py). The list's knownLook
// entries use them too; a kind that is not one of these could never match, so it is refused.
export const LOOK_KINDS = ["text-does-not-fit", "light-button", "touches-panel-edge", "lopsided", "still-spinner"];
// A known nameless stop is matched by its box, give or take this many points on each edge: selectors change
// between builds and boxes are steadier, but a box can still move a little.
export const KNOWN_BOX_TOLERANCE = 12;
// The awake lock the night takes is the run's limit plus ten minutes and the tool clamps a lock at 480
// minutes, so a list asking for more than this could never be held for the whole run.
const MAX_MINUTES_LIMIT = 465;

// --- reading and checking the list ---------------------------------------

function fail(source, field, problem) {
  throw new Error(`${source}: ${field} ${problem}`);
}

const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);
const isText = (v) => typeof v === "string" && v.trim() !== "";
const isCount = (v) => Number.isInteger(v) && v > 0;

function checkSweep(sweep, where, source) {
  if (!isObject(sweep)) fail(source, where, "must be an object with direction, returnTrip, budget and stallLimit");
  if (!DIRECTIONS.includes(sweep.direction)) {
    fail(source, `${where}.direction`, `must be one of ${DIRECTIONS.join(", ")}`);
  }
  if (typeof sweep.returnTrip !== "boolean") fail(source, `${where}.returnTrip`, "must be true or false");
  if (!isCount(sweep.budget)) fail(source, `${where}.budget`, "must be a whole number above 0");
  if (!isCount(sweep.stallLimit)) fail(source, `${where}.stallLimit`, "must be a whole number above 0");
  return {
    direction: sweep.direction,
    returnTrip: sweep.returnTrip,
    budget: sweep.budget,
    stallLimit: sweep.stallLimit,
  };
}

function checkKnownHidden(list, where, source) {
  if (!Array.isArray(list)) fail(source, where, "must be a list (it may be empty)");
  return list.map((entry, i) => {
    const at = `${where}[${i}]`;
    if (!isObject(entry)) fail(source, at, "must be an object with label, verdict, why and row");
    if (!isText(entry.label)) fail(source, `${at}.label`, "must be the stop's label as the rig reads it");
    if (!HIDDEN_VERDICTS.includes(entry.verdict)) {
      fail(source, `${at}.verdict`, `must be one of ${HIDDEN_VERDICTS.join(", ")}`);
    }
    if (!isText(entry.why)) fail(source, `${at}.why`, "must say in a few words why it is hidden");
    if (!isText(entry.row)) fail(source, `${at}.row`, "must name the check row that tracks it");
    return { label: entry.label, verdict: entry.verdict, why: entry.why, row: entry.row };
  });
}

function checkKnownLook(list, where, source) {
  if (!Array.isArray(list)) fail(source, where, "must be a list (it may be empty)");
  return list.map((entry, i) => {
    const at = `${where}[${i}]`;
    if (!isObject(entry)) fail(source, at, "must be an object with label, kind, why and row");
    if (!isText(entry.label)) fail(source, `${at}.label`, "must be the control's name as the look check reports it");
    if (!LOOK_KINDS.includes(entry.kind)) fail(source, `${at}.kind`, `must be one of ${LOOK_KINDS.join(", ")}`);
    if (!isText(entry.why)) fail(source, `${at}.why`, "must say in a few words why it looks like this");
    if (!isText(entry.row)) fail(source, `${at}.row`, "must name the check row that tracks it");
    return { label: entry.label, kind: entry.kind, why: entry.why, row: entry.row };
  });
}

function checkKnownUnlabeled(list, where, source) {
  if (!Array.isArray(list)) fail(source, where, "must be a list (it may be empty)");
  return list.map((entry, i) => {
    const at = `${where}[${i}]`;
    if (!isObject(entry)) fail(source, at, "must be an object with near, why and row");
    if (!isObject(entry.near)) fail(source, `${at}.near`, "must be a box with x, y, w and h");
    for (const side of ["x", "y", "w", "h"]) {
      if (typeof entry.near[side] !== "number" || !Number.isFinite(entry.near[side])) {
        fail(source, `${at}.near.${side}`, "must be a number (a point on the screen)");
      }
    }
    if (entry.near.w <= 0) fail(source, `${at}.near.w`, "must be a width above 0");
    if (entry.near.h <= 0) fail(source, `${at}.near.h`, "must be a height above 0");
    if (!isText(entry.why)) fail(source, `${at}.why`, "must say in a few words why the control has no name");
    if (!isText(entry.row)) fail(source, `${at}.row`, "must name the check row that tracks it");
    const { x, y, w, h } = entry.near;
    return { near: { x, y, w, h }, why: entry.why, row: entry.row };
  });
}

function checkWalks(list, where, source, seenNames) {
  if (!Array.isArray(list)) fail(source, where, "must be a list (it may be empty)");
  return list.map((walk, i) => {
    const at = `${where}[${i}]`;
    if (!isObject(walk)) fail(source, at, "must be an object with name and presses");
    if (!isText(walk.name)) fail(source, `${at}.name`, "must be the saved walk's name");
    if (seenNames.has(walk.name)) fail(source, `${at}.name`, `lists "${walk.name}" a second time`);
    seenNames.add(walk.name);
    if (!PRESS_KINDS.includes(walk.presses)) {
      fail(source, `${at}.presses`, `must be one of ${PRESS_KINDS.join(", ")}`);
    }
    let needs = [];
    if (walk.needs !== undefined) {
      if (!Array.isArray(walk.needs)) fail(source, `${at}.needs`, "must be a list of heavy steps (it may be empty)");
      needs = walk.needs.map((step, j) => {
        if (!HEAVY_STEPS.includes(step)) {
          fail(source, `${at}.needs[${j}]`, `must be one of ${HEAVY_STEPS.join(", ")}`);
        }
        return step;
      });
    }
    const out = { name: walk.name, presses: walk.presses, needs };
    if (needs.length > 0) {
      if (!isText(walk.putBack)) {
        fail(
          source,
          `${at}.putBack`,
          `is missing. A walk that needs ${needs.map((n) => `"${n}"`).join(" and ")} must say what is restored and how that is checked`,
        );
      }
      out.putBack = walk.putBack;
    } else if (walk.putBack !== undefined) {
      if (!isText(walk.putBack)) fail(source, `${at}.putBack`, "must be a short sentence when given");
      out.putBack = walk.putBack;
    }
    return out;
  });
}

/**
 * Checks an already-parsed night list and returns it in full shape (every optional field filled in).
 * A wrong shape throws an Error whose message names the field, as `tabs[2].walks[0].putBack`.
 */
export function checkNightlySet(raw, source = "the night list") {
  if (!isObject(raw)) fail(source, "the list", "must be a JSON object");
  if (raw.formatVersion !== 1) fail(source, "formatVersion", "must be 1");
  if (!isCount(raw.maxMinutes) || raw.maxMinutes > MAX_MINUTES_LIMIT) {
    fail(source, "maxMinutes", `must be a whole number of minutes from 1 to ${MAX_MINUTES_LIMIT}`);
  }
  if (!Array.isArray(raw.tabs) || raw.tabs.length === 0) fail(source, "tabs", "must be a list with at least one tab");

  const tabIds = new Set();
  const barNames = new Set();
  const walkNames = new Set();
  const tabs = raw.tabs.map((entry, i) => {
    const at = `tabs[${i}]`;
    if (!isObject(entry)) fail(source, at, "must be an object");
    if (!isText(entry.tab)) fail(source, `${at}.tab`, "must be the tab's id, such as settings");
    if (tabIds.has(entry.tab)) fail(source, `${at}.tab`, `lists "${entry.tab}" a second time`);
    tabIds.add(entry.tab);
    if (!isText(entry.barName)) fail(source, `${at}.barName`, "must be the name the tab bar shows for this tab");
    if (barNames.has(entry.barName)) fail(source, `${at}.barName`, `lists "${entry.barName}" a second time`);
    barNames.add(entry.barName);
    const sweep = checkSweep(entry.sweep, `${at}.sweep`, source);
    const knownHidden = checkKnownHidden(entry.knownHidden ?? [], `${at}.knownHidden`, source);
    const knownLook = checkKnownLook(entry.knownLook ?? [], `${at}.knownLook`, source);
    const knownUnlabeled = checkKnownUnlabeled(entry.knownUnlabeled ?? [], `${at}.knownUnlabeled`, source);
    if (typeof entry.lookCheck !== "boolean") fail(source, `${at}.lookCheck`, "must be true or false");
    if (typeof entry.picture !== "boolean") fail(source, `${at}.picture`, "must be true or false");
    const walks = checkWalks(entry.walks ?? [], `${at}.walks`, source, walkNames);
    return {
      tab: entry.tab,
      barName: entry.barName,
      sweep,
      knownHidden,
      knownLook,
      knownUnlabeled,
      lookCheck: entry.lookCheck,
      picture: entry.picture,
      walks,
    };
  });
  return { formatVersion: 1, maxMinutes: raw.maxMinutes, tabs };
}

/** Reads and checks the night list at `filePath`. Every error names the file; a shape error names the field. */
export function readNightlySet(filePath) {
  let text;
  try {
    text = fs.readFileSync(filePath, "utf8");
  } catch (err) {
    throw new Error(`${filePath}: could not read the night list (${err.code ?? err.message})`);
  }
  let parsed;
  try {
    parsed = JSON.parse(text.replace(/^﻿/, ""));
  } catch (err) {
    throw new Error(`${filePath}: the night list is not valid JSON (${err.message})`);
  }
  return checkNightlySet(parsed, filePath);
}

// --- judging one tab's sweep ---------------------------------------------

const normalizeLabel = (label) => String(label ?? "").replace(/\s+/g, " ").trim();

const HIDDEN_WORDS = {
  partial: "half hidden",
  covered: "covered by something",
  offscreen: "off the screen",
};

function hiddenStopsOf(reply) {
  if (Array.isArray(reply.notVisible)) {
    return reply.notVisible.filter(isObject).map((n) => ({
      label: normalizeLabel(n.label),
      verdict: n.verdict,
      coveredBy: typeof n.coveredBy === "string" ? n.coveredBy : null,
    }));
  }
  // An older or trimmed reply with only the stops: read the same fact from each stop's own verdict.
  if (Array.isArray(reply.stops)) {
    return reply.stops
      .filter((s) => isObject(s) && isObject(s.visibility) && s.visibility.verdict !== "visible")
      .map((s) => ({
        label: normalizeLabel(s.label),
        verdict: s.visibility.verdict,
        coveredBy: typeof s.visibility.coveredBy === "string" ? s.visibility.coveredBy : null,
      }));
  }
  return [];
}

function couldNotJudge(reason) {
  return { verdict: "could_not_judge", reason, findings: [], knownHiddenSeen: [], knownHiddenGone: [], knownUnlabeledSeen: [], knownUnlabeledGone: [] };
}

const insideKnownBox = (rect, near) =>
  isObject(rect) &&
  ["x", "y", "w", "h"].every((side) => typeof rect[side] === "number" && Math.abs(rect[side] - near[side]) <= KNOWN_BOX_TOLERANCE);

/** The stops the ring rested on that had no name, once each (one row per stop and leg, so the same control repeats). */
function namelessStopsOf(reply) {
  const seen = new Map();
  for (const stop of Array.isArray(reply.stops) ? reply.stops : []) {
    if (!isObject(stop) || normalizeLabel(stop.label) !== "") continue;
    const key = String(stop.focusKey ?? stop.selector ?? JSON.stringify(stop.rect ?? stop.index));
    if (!seen.has(key)) seen.set(key, stop);
  }
  return [...seen.values()];
}

/**
 * Judges the look check's findings for one tab against the tab's knownLook. `lookCheck` is what the look check
 * returned ({ ran, findings: [{ rule, control, ... }] }). Returns { findings (the ones not known), knownSeen,
 * knownGone }. A finding is known when its control's name and its rule (kind) both match an entry. A known entry
 * the look check did not report is gone, which is good news and never a failure.
 */
export function judgeLook(tabEntry, lookCheck) {
  const known = tabEntry.knownLook ?? [];
  const all = Array.isArray(lookCheck?.findings) ? lookCheck.findings : [];
  const matches = (entry, f) => normalizeLabel(entry.label) === normalizeLabel(f?.control) && entry.kind === f?.rule;
  return {
    findings: all.filter((f) => !known.some((k) => matches(k, f))),
    knownSeen: known.filter((k) => all.some((f) => matches(k, f))),
    knownGone: known.filter((k) => !all.some((f) => matches(k, f))),
  };
}

/**
 * Judges one tab's sweep reply against the tab's entry in the night list.
 * Returns { verdict: "clean" | "findings" | "could_not_judge", findings, knownHiddenSeen, knownHiddenGone }
 * (plus `reason` when it could not judge). The rules:
 *  - a stop that was focused and not fully visible, whose label is not in knownHidden, is a finding;
 *  - cycles over 0 is a finding; unlabeledStops over 0 is a finding, except nameless stops whose box is inside a
 *    knownUnlabeled box (give or take KNOWN_BOX_TOLERANCE points on each edge): those are known and not counted;
 *  - a reply that is not ok, was stopped, or visited no stop cannot be judged, and says why;
 *  - a knownHidden stop that was not seen is reported as gone. That is good news, never a failure; a
 *    knownUnlabeled box with no nameless stop in it is reported as gone the same way.
 */
export function judgeSweep(tabEntry, sweepReply) {
  if (!isObject(sweepReply)) return couldNotJudge("The sweep gave no answer.");
  if (sweepReply.stopped === true) {
    return couldNotJudge(
      `The sweep was stopped before it finished${isText(sweepReply.reason) ? `: ${sweepReply.reason}` : "."}`,
    );
  }
  if (sweepReply.ok !== true) {
    return couldNotJudge(
      `The sweep did not finish${isText(sweepReply.reason) ? `: ${sweepReply.reason}` : "."}`,
    );
  }
  const totals = sweepReply.totals;
  if (!isObject(totals)) return couldNotJudge("The sweep's answer had no totals to read.");
  if (!(totals.stopsVisited > 0)) return couldNotJudge("The sweep did not land on any control.");

  const known = tabEntry.knownHidden ?? [];
  const knownByLabel = new Map(known.map((k) => [normalizeLabel(k.label), k]));

  // One row per stop and leg, so the same control can appear more than once; judge it once.
  const hiddenByLabel = new Map();
  for (const stop of hiddenStopsOf(sweepReply)) {
    if (stop.verdict === "visible") continue;
    if (!hiddenByLabel.has(stop.label)) hiddenByLabel.set(stop.label, stop);
  }

  const findings = [];
  const knownHiddenSeen = [];
  for (const [label, stop] of hiddenByLabel) {
    const entry = label === "" ? undefined : knownByLabel.get(label);
    if (entry) {
      knownHiddenSeen.push(entry);
      continue;
    }
    const words = HIDDEN_WORDS[stop.verdict] ?? "not fully visible";
    const name = label === "" ? "A control with no name" : `"${label}"`;
    findings.push({
      kind: "hidden",
      label,
      verdict: stop.verdict,
      message: `${name} was ${words} when the ring rested on it${stop.coveredBy ? ` (covered by ${stop.coveredBy})` : ""}`,
    });
  }
  const knownHiddenGone = known.filter((k) => !hiddenByLabel.has(normalizeLabel(k.label)));

  if (totals.cycles > 0) {
    findings.push({
      kind: "cycle",
      message: `The ring went round in a loop on ${totals.cycles} leg${totals.cycles === 1 ? "" : "s"} of the walk instead of reaching the end`,
    });
  }
  const knownBoxes = tabEntry.knownUnlabeled ?? [];
  const nameless = namelessStopsOf(sweepReply);
  const inKnownBox = nameless.filter((stop) => knownBoxes.some((k) => insideKnownBox(stop.rect, k.near)));
  const knownUnlabeledSeen = knownBoxes.filter((k) => nameless.some((stop) => insideKnownBox(stop.rect, k.near)));
  const knownUnlabeledGone = knownBoxes.filter((k) => !nameless.some((stop) => insideKnownBox(stop.rect, k.near)));
  const unlabeledTotal = Number(totals.unlabeledStops) || 0;
  const unknownUnlabeled = Math.max(0, unlabeledTotal - Math.min(inKnownBox.length, unlabeledTotal));
  if (unknownUnlabeled > 0) {
    findings.push({
      kind: "unlabeled",
      message: `${unknownUnlabeled} control${unknownUnlabeled === 1 ? "" : "s"} the ring rested on had no name the rig could read`,
    });
  }

  return {
    verdict: findings.length > 0 ? "findings" : "clean",
    findings,
    knownHiddenSeen,
    knownHiddenGone,
    knownUnlabeledSeen,
    knownUnlabeledGone,
  };
}

// --- choosing the walks ---------------------------------------------------

/**
 * Picks the saved walks a night may replay for one tab. Returns { run: [names], skipped: [{ name, reason }] }.
 * A walk is left out, and listed as skipped by rule with the reason, when it presses A or B and `allowAB`
 * is not true, or when it needs a heavy step that is not in `allowNeeds` (the heavy steps allowed tonight;
 * empty by default). A name in `allowNeeds` that is not a heavy step is an error: a typo must not quietly
 * turn a rule off or on.
 */
export function selectWalks(tabEntry, { allowAB = false, allowNeeds = [] } = {}) {
  for (const step of allowNeeds) {
    if (!HEAVY_STEPS.includes(step)) {
      throw new Error(`allowNeeds names "${step}", which is not a heavy step (${HEAVY_STEPS.join(", ")})`);
    }
  }
  const run = [];
  const skipped = [];
  for (const walk of tabEntry.walks ?? []) {
    const reasons = [];
    if (walk.presses === "a-and-b" && allowAB !== true) {
      reasons.push("it presses A or B, and tonight's run only presses directions");
    }
    const missing = (walk.needs ?? []).filter((step) => !allowNeeds.includes(step));
    if (missing.length > 0) {
      reasons.push(`it needs ${missing.map((m) => `"${m}"`).join(" and ")}, which tonight's run does not allow`);
    }
    if (reasons.length > 0) skipped.push({ name: walk.name, reason: `skipped by rule: ${reasons.join("; and ")}` });
    else run.push(walk.name);
  }
  return { run, skipped };
}

// --- the night's verdict --------------------------------------------------

const withoutFinalStop = (text) => String(text).replace(/[.\s]+$/, "");
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

function thingsFromTab(t) {
  const name = t.barName ?? t.tab;
  if (t.reached === false) {
    return [`The ${name} tab could not be reached${isText(t.reason) ? ` (${withoutFinalStop(t.reason)})` : ""}.`];
  }
  const things = [];
  const judgement = t.judgement;
  if (!judgement) {
    things.push(`The ${name} tab was reached but not judged.`);
  } else {
    if (judgement.verdict === "could_not_judge") {
      things.push(`The ${name} tab could not be judged: ${withoutFinalStop(judgement.reason ?? "no reason was given")}.`);
    }
    // A sweep that could not be judged can still come with findings from other checks on the tab (the look check, the
    // picture): they are counted too, never hidden behind "could not be judged".
    for (const f of judgement.findings ?? []) things.push(`${name} tab: ${withoutFinalStop(f.message)}.`);
  }
  const walks = t.walks ?? {};
  for (const w of walks.changed ?? []) {
    things.push(
      `Walk "${w.name}" on the ${name} tab differs from its saved copy${isText(w.note) ? ` (${withoutFinalStop(w.note)})` : ""}.`,
    );
  }
  for (const w of walks.couldNotRun ?? []) {
    things.push(
      `Walk "${w.name}" on the ${name} tab could not run${isText(w.reason) ? ` (${withoutFinalStop(w.reason)})` : ""}.`,
    );
  }
  return things;
}

/**
 * The one verdict for the night and its exit code.
 * `parts`: { started, refusal?, broke?, tabs: [{ tab, barName?, reached?, reason?, judgement?, walks? }] }
 * where `judgement` is what judgeSweep returned and `walks` may hold `changed`, `couldNotRun` and
 * `skipped` lists (a walk skipped by rule is not something to look at). Returns
 * { exitCode, verdict: "clean" | "findings" | "did_not_start" | "broke", line, things, tabsWalked }.
 * Exit 2 (did not start) wins over everything, then 3 (broke part way), then 1 (something to look at),
 * then 0 (clean). A tab never reached, or one that could not be judged, is something to look at: a night
 * that left a tab unread must not call itself clean.
 */
export function judgeNight(parts) {
  const tabs = Array.isArray(parts?.tabs) ? parts.tabs : [];
  if (parts?.started !== true) {
    const why = isText(parts?.refusal) ? parts.refusal : "no reason was given.";
    return { exitCode: EXIT_DID_NOT_START, verdict: "did_not_start", line: `Did not start: ${why}`, things: [], tabsWalked: 0 };
  }
  const things = tabs.flatMap(thingsFromTab);
  const tabsWalked = tabs.filter((t) => t.reached !== false).length;

  if (isText(parts.broke)) {
    return {
      exitCode: EXIT_BROKE,
      verdict: "broke",
      line: `The night broke part way: ${withoutFinalStop(parts.broke)}. ${plural(tabsWalked, "tab was", "tabs were")} walked before it stopped.`,
      things,
      tabsWalked,
    };
  }
  if (things.length > 0) {
    return {
      exitCode: EXIT_FINDINGS,
      verdict: "findings",
      line: `${plural(things.length, "thing", "things")} to look at: ${things.map(withoutFinalStop).join("; ")}.`,
      things,
      tabsWalked,
    };
  }
  return {
    exitCode: EXIT_CLEAN,
    verdict: "clean",
    line: `Clean night: ${plural(tabsWalked, "tab", "tabs")} walked, nothing hidden, nothing moved.`,
    things: [],
    tabsWalked,
  };
}
