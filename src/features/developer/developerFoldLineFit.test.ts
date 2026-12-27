/**
 * How it works: every value a person can pick on the Developer tab gives a closed section's line that fits beside the
 * whole section name, at Large text. jsdom draws nothing, so this is arithmetic: the line's numbers are read back out of
 * the built stylesheet, the name widths and the width of a letter were measured on the Deck at Large
 * (plan118-T1-LOOKS.png, 1280x800, 1.5 screen points per panel point, the line 435 screen points wide).
 * Deck check (P118-32B): at Large, no closed line on Developer ends in "...".
 */
import { describe, expect, it } from "vitest";

import { buildBonsaiScopeStylesheet } from "../../styles/bonsaiScopeStylesheet";
import { DEVELOPER_SECTIONS, developerSectionSummaries, type DeveloperFoldValues, type DeveloperSectionId } from "./developerTabFolds";

function rule(selector: string): Record<string, string> {
  const css = buildBonsaiScopeStylesheet();
  const at = css.indexOf(`${selector} {`);
  expect(at).toBeGreaterThan(-1);
  const body = css.slice(css.indexOf("{", at) + 1, css.indexOf("}", at));
  const out: Record<string, string> = {};
  for (const decl of body.replace(/\/\*[\s\S]*?\*\//g, "").split(";")) {
    const [k, ...v] = decl.split(":");
    if (k && v.length) out[k.trim()] = v.join(":").trim();
  }
  return out;
}

const px = (v: string | undefined): number => (v && /^-?\d+(\.\d+)?px$/.test(v) ? parseFloat(v) : 0);
const SCREEN_PER_PANEL = 1.5;

/** The line's width in panel points: 435 screen points on the Deck. */
const LINE_W = 435 / SCREEN_PER_PANEL;

/** Section names as measured on the Deck at Large, in screen points. */
const NAME_W: Record<DeveloperSectionId, number> = {
  tune: 206,
  kb: 225,
  diagnostics: 165,
  navigation: 151,
  logging: 255,
};

/** The widest letter of a summary seen on the Deck at Large ("save memory", 118 over 11 letters), rounded up. */
const LETTER_W = 11;

/** The room left for the summary's words beside the whole name, in panel points. */
function roomFor(id: DeveloperSectionId): number {
  const line = rule(".bonsai-scope .bonsai-fold-line");
  const text = rule(".bonsai-scope .bonsai-fold-line__summary-text");
  const [, right, , left] = (line["padding"] ?? "").split(/\s+/);
  return LINE_W - px(left) - px(right) - NAME_W[id] / SCREEN_PER_PANEL - px(text["margin-left"]);
}

const BOOLS = [false, true];
const BASE: DeveloperFoldValues = {
  tuneMode: "auto",
  tuneLength: "auto",
  tuneThinking: "auto",
  hasSeedKb: true,
  ragHybridRetrievalEnabled: true,
  showOnscreenDebugHud: false,
  devPreloadAskModel: false,
  tabResumeMode: "resume",
  desktopAppLogLevel: "off",
  desktopDebugNoteAutoSave: false,
  desktopAskVerboseLogging: false,
  devForceSessionRagChips: false,
};

/** Every value the summaries read, in every combination a person can pick. */
function everyPick(): DeveloperFoldValues[] {
  let picks = [BASE];
  const vary = <K extends keyof DeveloperFoldValues>(key: K, values: readonly DeveloperFoldValues[K][]) => {
    picks = picks.flatMap((p) => values.map((v) => ({ ...p, [key]: v })));
  };
  vary("tuneMode", ["auto", "expert"]);
  vary("ragHybridRetrievalEnabled", BOOLS);
  vary("showOnscreenDebugHud", BOOLS);
  vary("devPreloadAskModel", BOOLS);
  vary("tabResumeMode", ["always_main", "resume", "resume_recent"]);
  vary("desktopAppLogLevel", ["off", "default", "verbose"]);
  vary("desktopDebugNoteAutoSave", BOOLS);
  vary("desktopAskVerboseLogging", BOOLS);
  vary("devForceSessionRagChips", BOOLS);
  return picks;
}

describe("a closed Developer section's line fits beside its whole name at Large", () => {
  it.each(DEVELOPER_SECTIONS.map((s) => s.id))("%s: every pickable value", (id) => {
    const words = new Set(everyPick().map((v) => developerSectionSummaries(v)[id]));
    const room = roomFor(id);
    for (const w of words) {
      expect((w.length * LETTER_W) / SCREEN_PER_PANEL, `"${w}" needs more than ${Math.floor(room)} points`).toBeLessThanOrEqual(room);
    }
  });
});
