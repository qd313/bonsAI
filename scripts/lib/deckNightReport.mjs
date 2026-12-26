/**
 * Title: The morning report
 * Purpose: Turns one finished night on the Deck into the report the maintainer reads over breakfast: a
 *          plain-words page whose first line is the verdict ("Clean night: 6 tabs walked, nothing
 *          hidden, nothing moved.", "2 things to look at: ...", or "Did not start: ..."), then the build
 *          and whether it was installed, the times, one block for each tab on the night list (what was
 *          reached, the picture, what the walk down the tab found, what the look check said, how the
 *          saved walks fared), what could not run and why, how the settings and the awake lock were put
 *          back, and the PC's quick check. A second file keeps everything for a program to read.
 * Used for: scripts/lib/deckOvernightRun.mjs (runOvernightSlice builds the report) and
 *          scripts/deck_overnight_run.mjs (writes it). Tested by scripts/deck_night_report.test.mjs.
 * Does not: Touch the Deck, run anything or decide the verdict: judgeNight() in
 *          scripts/lib/deckNightlySet.mjs does that, and its line and exit code are handed in. It never
 *          prints a tool name, a field name or an empty value in the plain-words page; any such word
 *          inside a message that came from a tool is rewritten (see plainText()).
 * How it works: nightPartsFromTabs() turns one result per tab (the shape is described at tabBlock below)
 *          into what judgeNight() reads, adding the look check's findings, a missing picture and a refused
 *          saved walk to what there is to look at. buildNightReport() reads the run's steps and the same
 *          tab results and returns { json, markdown }. writeNightReport() saves the page as
 *          overnight-<stamp>.md, the full record as overnight-<stamp>.json, and a copy of the page as
 *          overnight-latest.md, so the newest morning report always has the same name. Before the night's
 *          first step writeNotFinishedNote() puts a one-line "Night started at ..., not finished" page in
 *          overnight-latest.md, so a night that dies part way never leaves the night before's page standing.
 */
import fs from "node:fs";
import path from "node:path";

const pad2 = (n) => String(n).padStart(2, "0");

/** `2026-11-23 02:05`, local time, for the times in the page. */
function clock(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())} ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const isText = (v) => typeof v === "string" && v.trim() !== "";

/**
 * Makes a message from a tool safe for the plain-words page: a tool's own name becomes "a Deck tool", and a
 * bare "null" or "undefined" becomes ordinary words. Everything is also squeezed onto one line.
 */
export function plainText(value) {
  return String(value ?? "")
    .replace(/\bdeck_[A-Za-z]+\b/g, "a Deck tool")
    .replace(/\bundefined\b/g, "unknown")
    .replace(/\bnull\b/g, "nothing")
    .replace(/\s+/g, " ")
    .trim();
}

const noFinalStop = (text) => plainText(text).replace(/[.\s]+$/, "");
/** A message with its first letter capital and no full stop at the end, to start a new sentence with. */
const sentence = (text) => {
  const t = noFinalStop(text);
  return t.charAt(0).toUpperCase() + t.slice(1);
};

// The look check's rules, in words a person would say.
const LOOK_RULE_WORDS = {
  "text-does-not-fit": "its words do not fit inside it",
  "light-button": "it is a light button among the dark ones",
  "touches-panel-edge": "it is pressed against the edge of the panel",
  lopsided: "it sits off centre in its row",
  "still-spinner": "a spinner is drawn but does not turn",
};

/** One look check finding as a plain sentence, e.g. `"Test connection": its words do not fit inside it`. */
export function describeLookFinding(finding) {
  const words = LOOK_RULE_WORDS[finding?.rule] ?? `it broke the look rule "${plainText(finding?.rule)}"`;
  const control = isText(finding?.control) ? `"${plainText(finding.control)}"` : "A control";
  return `${control}: ${words}`;
}

/** Where a known nameless control sits, in plain words: `about x 86, y 109, 245 wide and 29 high`. */
function describeBox(near) {
  return `about x ${near.x}, y ${near.y}, ${near.w} wide and ${near.h} high`;
}

function describeStep(step, doneText, notDoneText) {
  if (!step) return "Not reached.";
  if (step.skipped) return `Skipped. ${sentence(step.reason)}.`;
  return step.ok ? doneText : `${notDoneText}. ${sentence(step.error ?? "the tool reported a problem")}.`;
}

/** The sentence for one saved walk that was refused because its own file presses more than directions. */
function refusedLine(w) {
  return `- **${plainText(w.name)}**: refused, and not run. ${sentence(w.reason)}. This is not a quiet skip: the night list is wrong about this walk and needs fixing.`;
}

/**
 * One tab's block. `t` is one entry of the run's tab results:
 *   { tab, barName, reached, reason?, presses?, notStarted? ("time" | "stopped"),
 *     picture: null | { ok, file?, error? },
 *     lookCheck: null | { ran, findings: [{ rule, control, ... }] (the ones not on the night list's knownLook),
 *                         knownSeen?, knownGone? (knownLook entries, from judgeLook), error? },
 *     sweep: null | { judgement (what judgeSweep returned), stopsVisited, file? },
 *     walks: { matched: [{ name, detail }], changed: [{ name, note, detail, messages? }],
 *              couldNotRun: [{ name, reason }], refused: [{ name, reason }], skipped: [{ name, reason }],
 *              notReached: [{ name, reason }] } }
 * `picture`, `lookCheck` and `sweep` are null when the night list did not ask for them (or the step was never
 * reached, which `notStarted` and the "not reached" lines say).
 */
function tabBlock(t) {
  const lines = [`## The ${plainText(t.barName)} tab`];
  if (t.notStarted) {
    lines.push(
      `Not started: ${t.notStarted === "time" ? "the time limit had passed" : "the night had already stopped"}.`,
      "",
    );
    return lines;
  }
  if (!t.reached) {
    lines.push(
      `Could not reach this tab: ${noFinalStop(t.reason ?? "no reason was given")}. Nothing else was done on it.`,
      "",
    );
    return lines;
  }
  lines.push(t.presses > 0 ? `Reached the tab by pressing RB ${plural(t.presses, "time", "times")}.` : "Reached the tab (it was already showing).");

  if (t.picture) {
    lines.push(
      t.picture.ok
        ? `Picture: ${plainText(t.picture.file ?? "taken")}.`
        : `Picture: none was taken. ${sentence(t.picture.error ?? "no reason was given")}.`,
    );
  }

  const sweep = t.sweep;
  if (sweep) {
    const j = sweep.judgement ?? {};
    if (j.verdict === "could_not_judge") {
      lines.push(`The walk down the tab could not be judged: ${noFinalStop(j.reason ?? "no reason was given")}.`);
    } else {
      lines.push(`The ring rested on ${plural(sweep.stopsVisited ?? 0, "control", "controls")}.`);
      const findings = j.findings ?? [];
      if (findings.length === 0) lines.push("Nothing was hidden, looped or left without a name.");
      for (const f of findings) lines.push(`- Found: ${noFinalStop(f.message)}.`);
      for (const k of j.knownHiddenSeen ?? []) {
        lines.push(
          `- Known, still there: "${plainText(k.label)}" is ${plainText(k.verdict === "partial" ? "half hidden" : k.verdict)} (${noFinalStop(k.why)}; tracked by ${plainText(k.row)}).`,
        );
      }
      for (const k of j.knownHiddenGone ?? []) {
        lines.push(`- Good news: "${plainText(k.label)}" was on the known list and is no longer hidden. Take it off the list.`);
      }
      for (const k of j.knownUnlabeledSeen ?? []) {
        lines.push(
          `- Known, not counted: a control with no name the rig can read, ${describeBox(k.near)} (${noFinalStop(k.why)}; tracked by ${plainText(k.row)}).`,
        );
      }
      for (const k of j.knownUnlabeledGone ?? []) {
        lines.push(
          `- Good news: the control with no name ${describeBox(k.near)} is no longer seen. Take it off the list.`,
        );
      }
    }
    if (sweep.file) lines.push(`The full answer of the walk is kept in ${plainText(sweep.file)}.`);
  }

  const look = t.lookCheck;
  if (look) {
    if (!look.ran) lines.push(`The look check could not run: ${noFinalStop(look.error ?? "no reason was given")}.`);
    else {
      const knownSeen = look.knownSeen ?? [];
      if ((look.findings ?? []).length === 0) {
        lines.push(knownSeen.length === 0 ? "The look check found nothing." : "The look check found nothing new.");
      } else {
        lines.push(`The look check found ${plural(look.findings.length, "thing", "things")}:`);
        for (const f of look.findings) lines.push(`- ${describeLookFinding(f)}.`);
      }
      for (const k of knownSeen) {
        lines.push(
          `- Known, not counted: ${describeLookFinding({ rule: k.kind, control: k.label })} (${noFinalStop(k.why)}; tracked by ${plainText(k.row)}).`,
        );
      }
      for (const k of look.knownGone ?? []) {
        lines.push(
          `- Good news: ${describeLookFinding({ rule: k.kind, control: k.label })} was on the known list and is no longer seen. Take it off the list.`,
        );
      }
    }
  }

  const w = t.walks ?? {};
  const counts = [
    `${(w.matched ?? []).length} matched`,
    `${(w.changed ?? []).length} changed`,
    `${(w.couldNotRun ?? []).length} could not run`,
    `${(w.refused ?? []).length} refused by their own file`,
    `${(w.skipped ?? []).length} skipped by rule`,
  ];
  const walkCount = ["matched", "changed", "couldNotRun", "refused", "skipped", "notReached"].reduce(
    (n, k) => n + (w[k] ?? []).length,
    0,
  );
  if (walkCount === 0) {
    lines.push("Saved walks: none are named for this tab.");
  } else {
    lines.push(`Saved walks: ${counts.join(", ")}.`);
    for (const m of w.matched ?? []) lines.push(`- **${plainText(m.name)}**: matched the saved walk (${noFinalStop(m.detail ?? "every landing matched")}).`);
    for (const c of w.changed ?? []) {
      const note = isText(c.note) ? ` ${sentence(c.note)}.` : "";
      lines.push(`- **${plainText(c.name)}**: changed from the saved walk: ${noFinalStop(c.detail ?? "a landing differed")}.${note}`);
      for (const msg of c.messages ?? []) lines.push(`  - ${noFinalStop(msg)}`);
    }
    for (const r of w.refused ?? []) lines.push(refusedLine(r));
    for (const s of w.skipped ?? []) lines.push(`- **${plainText(s.name)}**: ${noFinalStop(s.reason)}.`);
    for (const c of w.couldNotRun ?? []) lines.push(`- **${plainText(c.name)}**: could not run. ${sentence(c.reason)}.`);
    for (const n of w.notReached ?? []) lines.push(`- **${plainText(n.name)}**: not started. ${sentence(n.reason)}.`);
  }
  lines.push("");
  return lines;
}

/**
 * What judgeNight() reads, built from the tab results (the shape is described at tabBlock). Anything a person
 * should look at that is not the sweep's own finding is added to the tab's findings: a picture that could not
 * be taken, a look check that could not run, and each thing the look check found. A saved walk refused because
 * its own file presses more than directions counts as one that could not run, so the night is not called clean.
 * A tab that was never started is left out: a night that stopped part way is already "broke". When a tab's sweep
 * could not be judged, the verdict says so and also counts the look check's findings and the picture problem.
 */
export function nightPartsFromTabs(tabs) {
  return tabs
    .filter((t) => !t.notStarted)
    .map((t) => {
      if (!t.reached) return { tab: t.tab, barName: t.barName, reached: false, reason: t.reason };
      const w = t.walks ?? {};
      const extra = [];
      if (t.picture && !t.picture.ok) {
        extra.push({ kind: "picture", message: `no picture could be taken (${noFinalStop(t.picture.error ?? "no reason was given")})` });
      }
      if (t.lookCheck) {
        if (!t.lookCheck.ran) {
          extra.push({ kind: "look-not-run", message: `the look check could not run (${noFinalStop(t.lookCheck.error ?? "no reason was given")})` });
        } else {
          for (const f of t.lookCheck.findings ?? []) extra.push({ kind: "look", message: `look check: ${describeLookFinding(f)}` });
        }
      }
      let judgement = t.sweep?.judgement;
      if (judgement && judgement.verdict === "could_not_judge") {
        // still "could not be judged", and the other checks' findings ride along so the verdict counts them
        judgement = { ...judgement, findings: [...(judgement.findings ?? []), ...extra] };
      } else if (judgement) {
        const findings = [...(judgement.findings ?? []), ...extra];
        judgement = { ...judgement, verdict: findings.length > 0 ? "findings" : "clean", findings };
      } else if (extra.length > 0) {
        judgement = { verdict: "findings", findings: extra };
      }
      return {
        tab: t.tab,
        barName: t.barName,
        reached: true,
        judgement,
        walks: {
          changed: (w.changed ?? []).map((c) => ({ name: c.name, note: c.note })),
          couldNotRun: [
            ...(w.couldNotRun ?? []).map((c) => ({ name: c.name, reason: c.reason })),
            ...(w.refused ?? []).map((r) => ({ name: r.name, reason: `refused, and the night list is wrong about it: ${noFinalStop(r.reason)}` })),
            ...(w.notReached ?? []).map((n) => ({ name: n.name, reason: n.reason })),
          ],
          skipped: w.skipped ?? [],
        },
      };
    });
}

/** Every walk result of every tab, flat, as the older report's `replays` list had them (kept for programs reading the file). */
function flattenWalks(tabs) {
  const replays = [];
  const skipped = [];
  for (const t of tabs) {
    const w = t.walks ?? {};
    for (const m of w.matched ?? []) replays.push({ tab: t.tab, name: m.name, status: "matched", detail: m.detail });
    for (const c of w.changed ?? []) {
      replays.push({ tab: t.tab, name: c.name, status: "differences", detail: c.detail, buildHashMatch: c.buildHashMatch, messages: c.messages });
    }
    for (const c of w.couldNotRun ?? []) replays.push({ tab: t.tab, name: c.name, status: "could_not_run", reason: c.reason });
    for (const s of w.skipped ?? []) skipped.push({ tab: t.tab, ...s });
  }
  return { replays, skipped };
}

/**
 * Builds both the full record (json) and the plain-words page (markdown).
 * `startedAt` and `finishedAt`: Dates. `night`: what judgeNight() returned ({ exitCode, verdict, line }).
 * `steps`: { started, refusal, holdAwake, snapshot, install, open, notReached (texts), problems, putBack }.
 * `tabs`: one result per tab on the night list (see tabBlock). `build`: { commit (short hash or null),
 * installed (true or false) }. `quickCheck`: what runPythonQuickCheck returned, or { skipped: true, command }.
 */
export function buildNightReport({ startedAt, finishedAt, maxMinutes, night, steps, tabs = [], build, quickCheck, mcpConfig, notReached = [] }) {
  const { replays, skipped } = flattenWalks(tabs);
  const refusedByFile = tabs.flatMap((t) => (t.walks?.refused ?? []).map((r) => ({ tab: t.tab, ...r })));
  const allNotReached = [...(steps.notReached ?? []), ...notReached];
  const json = {
    started: steps.started === true,
    exitCode: night.exitCode,
    verdict: night.verdict,
    line: night.line,
    refusal: steps.refusal ?? undefined,
    startedAt: startedAt.toISOString(),
    finishedAt: finishedAt.toISOString(),
    maxMinutes,
    build,
    deckTools: mcpConfig ? { command: mcpConfig.command, args: mcpConfig.args } : undefined,
    holdAwake: steps.holdAwake,
    settingsSaved: steps.snapshot,
    install: steps.install,
    openPlugin: steps.open,
    tabs,
    replays,
    skippedByRule: skipped,
    refusedByFile,
    notReached: allNotReached,
    problems: steps.problems ?? [],
    putBack: steps.putBack,
    quickCheck,
  };

  const lines = [];
  lines.push(plainText(night.line));
  lines.push("");
  lines.push("# Overnight test run");
  lines.push("");

  if (!json.started) {
    lines.push("## Why it did not start");
    lines.push(plainText(steps.refusal ?? "No reason was given."));
    lines.push("");
    lines.push(`Time limit: ${maxMinutes} minutes. Nothing was held, saved, installed or pressed on the Deck, and the quick check on this PC was not run.`);
    return { json, markdown: lines.join("\n") + "\n" };
  }

  const took = Math.max(0, Math.round((finishedAt.getTime() - startedAt.getTime()) / 60_000));
  const commit = isText(build?.commit) ? plainText(build.commit) : "unknown";
  const notInstalledWhy = steps.install?.skipped
    ? steps.install.reason
    : steps.install
      ? "The install did not work"
      : "The install was never reached";
  lines.push(
    build?.installed
      ? `Build: ${commit}, installed on the Deck at the start of the night.`
      : `Build: ${commit}, not installed by this run. ${sentence(notInstalledWhy)}.`,
  );
  lines.push(`Started: ${clock(startedAt)}. Finished: ${clock(finishedAt)}. It took ${plural(took, "minute", "minutes")} (the limit was ${maxMinutes}).`);
  lines.push("");

  lines.push("## The start");
  lines.push(`Keeping the Deck awake: ${describeStep(steps.holdAwake, "held awake for the run.", "not held awake")}`);
  lines.push(`The plugin's settings: ${describeStep(steps.snapshot, "saved before anything else was done.", "not saved")}`);
  lines.push(`The build: ${describeStep(steps.install, "the newest build was installed on the Deck.", "the build was not installed")}`);
  lines.push(`Opening bonsAI: ${describeStep(steps.open, "bonsAI was open on the Deck.", "bonsAI was not opened")}`);
  lines.push("");

  if (tabs.length === 0) {
    lines.push("No tab was walked.");
    lines.push("");
  }
  for (const t of tabs) lines.push(...tabBlock(t));

  lines.push("## What could not run, and why");
  const couldNot = [];
  for (const t of tabs) {
    if (t.notStarted) continue;
    if (!t.reached) couldNot.push(`The ${plainText(t.barName)} tab could not be reached: ${noFinalStop(t.reason ?? "no reason was given")}.`);
    if (t.picture && !t.picture.ok) couldNot.push(`No picture of the ${plainText(t.barName)} tab: ${noFinalStop(t.picture.error ?? "no reason was given")}.`);
    if (t.lookCheck && !t.lookCheck.ran) couldNot.push(`The look check on the ${plainText(t.barName)} tab: ${noFinalStop(t.lookCheck.error ?? "no reason was given")}.`);
    if (t.sweep?.judgement?.verdict === "could_not_judge") couldNot.push(`The walk down the ${plainText(t.barName)} tab: ${noFinalStop(t.sweep.judgement.reason)}.`);
    for (const c of t.walks?.couldNotRun ?? []) couldNot.push(`Walk "${plainText(c.name)}" on the ${plainText(t.barName)} tab: ${noFinalStop(c.reason)}.`);
    for (const r of t.walks?.refused ?? []) couldNot.push(`Walk "${plainText(r.name)}" on the ${plainText(t.barName)} tab was refused: ${noFinalStop(r.reason)}.`);
  }
  for (const n of allNotReached) couldNot.push(`Not reached: ${noFinalStop(n)}.`);
  if (couldNot.length === 0) lines.push("Everything the night list asked for ran.");
  for (const c of couldNot) lines.push(`- ${c}`);
  lines.push("");

  lines.push("## Putting things back");
  lines.push(
    "Settings: " +
      describeStep(steps.putBack?.settings, "put back exactly as they were saved.", "NOT put back") +
      " Awake lock: " +
      describeStep(steps.putBack?.lock, "let go.", "NOT let go"),
  );
  if ((steps.problems ?? []).length > 0) {
    lines.push("");
    lines.push("## What went wrong");
    for (const p of steps.problems) lines.push(`- ${noFinalStop(p)}.`);
  }
  lines.push("");
  lines.push("## The quick check on this PC");
  lines.push(`Command: \`${plainText(quickCheck?.command ?? "")}\``);
  lines.push(
    quickCheck?.ok
      ? "Passed."
      : `Did not pass${quickCheck?.exitCode !== undefined ? ` (exit code ${quickCheck.exitCode})` : ""}${quickCheck?.error ? `. ${sentence(quickCheck.error)}` : ""}.`,
  );
  lines.push("");
  lines.push(
    "A saved walk that changed on a newer build than it was saved on may be a planned change and not a fault. " +
      "Read what each change says before treating it as broken.",
  );

  return { json, markdown: lines.join("\n") + "\n" };
}

/**
 * Overwrites overnight-latest.md under `reportDir` with a one-line page saying the night started and has not
 * finished. Written before the night's first step; the real report replaces it at the end. A night that is killed
 * or crashes part way leaves this page, not the page of the night before. Returns the path.
 */
export function writeNotFinishedNote(reportDir, startedAt) {
  fs.mkdirSync(reportDir, { recursive: true });
  const latestPath = path.join(reportDir, "overnight-latest.md");
  fs.writeFileSync(
    latestPath,
    `Night started at ${clock(startedAt)}, not finished. The Deck may still hold the awake lock and changed settings.
`,
    "utf8",
  );
  return latestPath;
}

/**
 * Writes the full record, the plain-words page, and a copy of the page named overnight-latest.md, all under
 * `reportDir`. Returns { jsonPath, mdPath, latestPath }.
 */
export function writeNightReport(reportDir, report, stamp) {
  fs.mkdirSync(reportDir, { recursive: true });
  const base = `overnight-${stamp}`;
  const jsonPath = path.join(reportDir, `${base}.json`);
  const mdPath = path.join(reportDir, `${base}.md`);
  const latestPath = path.join(reportDir, "overnight-latest.md");
  fs.writeFileSync(jsonPath, JSON.stringify(report.json, null, 2) + "\n", "utf8");
  fs.writeFileSync(mdPath, report.markdown, "utf8");
  fs.writeFileSync(latestPath, report.markdown, "utf8");
  return { jsonPath, mdPath, latestPath };
}
