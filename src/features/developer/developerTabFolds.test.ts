/**
 * Title: The Developer tab's folded sections, against the drawing
 * Purpose: Pin plan 91 § 2b's summary rule to the drawing's own lines for the Developer sections
 *          (docs/demos/mockup-board-2/src/42-tabs-data.js and 44-tabs.js, the state they draw: hybrid
 *          retrieval on, the tab reopening on the tab you left, app logging off), and
 *          check every Developer row's longer text word for word against the board's own data file, so a
 *          row the code has and the checklist lacks (or the other way round) fails here.
 *          Two rows, Force session RAG chips and Frozen test chips, were reworded later: their words are
 *          the ones picked on mock-up board 13, tab 5 (docs/demos/mockup-board-13/src/75-developer.js).
 *          The drawing still shows an Animations section; plan 105 removed it (chips always decode and
 *          answers always scramble), so the drawing's last section is left out of every comparison below.
 * Used for: developerTabFolds.ts.
 * Does not: Draw the tab (DeveloperTab.folded.test.tsx does) or walk it (DeveloperTab.foldedWalk.test.tsx).
 */
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

import { repoRoot } from "../../test-harness/repoPaths";
import {
  DEVELOPER_ROW_HELP,
  frozenPinnedValue,
  DEVELOPER_ROW_LABELS,
  DEVELOPER_SECTIONS,
  appLogHelp,
  developerSectionSummaries,
  developerSectionsShown,
  tabToOpenOnHelp,
  type DeveloperFoldValues,
} from "./developerTabFolds";

/** The state the drawing draws. */
const DRAWN: DeveloperFoldValues = {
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

type BoardItem = { t: string; label: string; desc?: string; descs?: string[]; sel?: number; post?: string };

/** The board's data file, evaluated: its Developer rows, as the code had them on 2026-10-11. */
/** The boards are older than the plain names (board 22, tab "names"): these are the only words that moved since. */
const RENAMED: Array<[string, string]> = [
  ["Knowledge base", "Game notes"],
  ["Install seed knowledge base", "Install seed game notes"],
  ["Use local knowledge base", "Use the game notes"],
  ["the Ollama tab", "the AI tab"],
  ["the knowledge base ranks cards", "the game notes rank cards"],
  ["Off, it uses", "Off, they use"],
];
const renamed = (words: string) => RENAMED.reduce((w, [was, now]) => w.split(was).join(now), words);

function boardDeveloperItems(): BoardItem[] {
  const file = path.join(repoRoot(), "docs", "demos", "mockup-board-2", "src", "42-tabs-data.js");
  const data = new Function(`${fs.readFileSync(file, "utf8")}; return TAB_DATA;`)() as Record<string, { items: BoardItem[] }>;
  /* The drawing still carries the decision number in one label; the tab does not show it. */
  const items = data.Developer!.items.map((i) => ({ ...i, label: i.label && renamed(i.label.replace(/ \(D\d+\)/, "")), desc: i.desc && renamed(i.desc), descs: i.descs?.map(renamed) }));
  /* Board 2 draws a fifth section, Animations, last. It is gone from the tab (plan 105). */
  const animations = items.findIndex((i) => i.t === "sec" && i.label === "Animations");
  return animations === -1 ? items : items.slice(0, animations);
}

/**
 * Board 13's picked words for the two test rows, read from that board's own file: the Force switch,
 * no list pinned, and the line for three pinned. They replace board 2's older words for these rows.
 */
function pickedTestRowWords(): { force: string; none: string; threePinned: string } {
  const file = path.join(repoRoot(), "docs", "demos", "mockup-board-13", "src", "75-developer.js");
  const src = fs.readFileSync(file, "utf8");
  const table = /const M5 = \{[\s\S]*?\r?\n\};/.exec(src)![0];
  const [force, none, threePinned] = (new Function(`${table}; return M5.A;`)() as string[]);
  return { force: force!, none: none!, threePinned: threePinned! };
}

/** The drawing's own tag-stripping (44-tabs.js, `stripTags`): line breaks become spaces, tags go. */
const stripTags = (s: string) => s.replace(/<br>/g, " ").replace(/<[^>]+>/g, "");

describe("the Developer tab's section list", () => {
  it("names Answer tuning, then the four sections of the density drawing, less its Animations section (plan 105)", () => {
    expect(DEVELOPER_SECTIONS.map((s) => s.title)).toEqual([
      "Answer tuning",
      "Game notes",
      "Diagnostics",
      "Navigation",
      "Logging & exports",
    ]);
    expect(boardDeveloperItems().filter((i) => i.t === "sec").map((i) => i.label)).toEqual(
      /* Answer tuning is newer than that drawing: mock-up board 22 draws it (DeveloperTab.tuning.test.tsx). */
      DEVELOPER_SECTIONS.slice(1).map((s) => s.title),
    );
  });

  it("leaves the knowledge-base section out when no seed-install callback was passed", () => {
    expect(developerSectionsShown(false).map((s) => s.id)).toEqual(["tune", "diagnostics", "navigation", "logging"]);
    expect(developerSectionsShown(true)).toHaveLength(5);
    expect(DEVELOPER_SECTIONS.map((s) => s.id)).not.toContain("animations");
  });
});

describe("a Developer section's summary line, as the drawing writes it", () => {
  it("every section, in the drawn state", () => {
    expect(developerSectionSummaries(DRAWN)).toEqual({
      tune: "Auto",
      kb: "Hybrid retrieval (meaning search) on",
      diagnostics: "On-screen debug HUD off · Warm the Ask model at boot off",
      navigation: "Tab to open on: B · Resume",
      logging: "App activity logging to Desktop: Off · 0 of 3 on",
    });
  });

  it("follows the settings: the picked tab, the log level, the counted switches, the switches that are on", () => {
    const s = developerSectionSummaries({
      ...DRAWN,
      ragHybridRetrievalEnabled: false,
      showOnscreenDebugHud: true,
      tabResumeMode: "resume_recent",
      desktopAppLogLevel: "verbose",
      desktopAskVerboseLogging: true,
      devForceSessionRagChips: true,
    });
    expect(s.kb).toBe("Hybrid retrieval (meaning search) off");
    expect(s.diagnostics).toBe("On-screen debug HUD on · Warm the Ask model at boot off");
    expect(s.navigation).toBe("Tab to open on: C · 5 min");
    expect(s.logging).toBe("App activity logging to Desktop: Verbose · 2 of 3 on");
  });
});

describe("every Developer row's longer text, word for word against the board's data file", () => {
  /** Row name on the board -> the words this tab hands the strip, in the drawn state. */
  const mine: Record<string, string> = {
    [DEVELOPER_ROW_LABELS.installSeedKb]: DEVELOPER_ROW_HELP.installSeedKb,
    [DEVELOPER_ROW_LABELS.hybrid]: DEVELOPER_ROW_HELP.hybrid,
    [DEVELOPER_ROW_LABELS.hud]: DEVELOPER_ROW_HELP.hud,
    [DEVELOPER_ROW_LABELS.warm]: DEVELOPER_ROW_HELP.warm,
    [DEVELOPER_ROW_LABELS.steamInput]: DEVELOPER_ROW_HELP.steamInput,
    [DEVELOPER_ROW_LABELS.tabToOpenOn]: tabToOpenOnHelp("resume"),
    /* The board draws the permission sentence on none of its rows: with Save files to Desktop on there is none. */
    [DEVELOPER_ROW_LABELS.appLog]: appLogHelp("off", true),
    [DEVELOPER_ROW_LABELS.autoSave]: DEVELOPER_ROW_HELP.autoSave,
    [DEVELOPER_ROW_LABELS.verbose]: DEVELOPER_ROW_HELP.verbose,
    /* The board puts the frozen-chips block after the Force switch's words; the tab gives it its own row. */
    [DEVELOPER_ROW_LABELS.forceChips]: DEVELOPER_ROW_HELP.forceChips,
  };

  it("each board row that has words matches what the tab hands the strip", () => {
    const covered = new Set<string>();
    for (const item of boardDeveloperItems()) {
      const words = item.descs ? item.descs[item.sel ?? 0] : item.desc;
      if (!words) continue;
      expect(mine[item.label], `no help for the board row "${item.label}"`).toBeDefined();
      const drawn = item.label === DEVELOPER_ROW_LABELS.forceChips ? renamed(pickedTestRowWords().force) : stripTags(words);
      expect(mine[item.label], item.label).toBe(drawn);
      covered.add(item.label);
    }
    /* And no row of this tab claims words the board does not have. */
    expect([...covered].sort()).toEqual(Object.keys(mine).sort());
  });

  it("the frozen-chips row's words with no list pinned are the ones picked on board 13", () => {
    expect(DEVELOPER_ROW_HELP.frozenNone).toBe(pickedTestRowWords().none);
  });

  /* Mock-up board 19, tab 4, card B: a list of one or two pins nothing, and says so. */
  it.each([1, 2])("a list of %i says on the row how many it takes, and on the strip that the chips are picked as usual", (n) => {
    expect(frozenPinnedValue(n)).toBe(`${n} of 3 pinned`);
    expect(DEVELOPER_ROW_HELP.frozenPinned(n)).toBe(
      `A list works from 3 questions on, and this one has ${n}. Until then the chips are picked as usual. Add more from a PC.`,
    );
  });

  it("from three on the row counts as before", () => {
    expect(frozenPinnedValue(3)).toBe("3 pinned");
    expect(frozenPinnedValue(7)).toBe("7 pinned");
  });

  it("the other two tab-to-open-on lines and the logging levels follow the pick", () => {
    expect(tabToOpenOnHelp("always_main")).toBe(
      "Every reopen starts on Main, whatever tab you left from. Takes effect the next time you close and reopen the plugin.",
    );
    expect(tabToOpenOnHelp("resume_recent")).toBe(
      "Reopen resumes the tab within 5 minutes, then falls back to Main. Takes effect the next time you close and reopen the plugin.",
    );
    expect(appLogHelp("verbose", true)).toBe(
      "Default events plus RPC details, setup log lines, and frontend errors. Writes bonsai-app-YYYY-MM-DD.log under Desktop/bonsAI_logs/.",
    );
  });

  it("with Save files to Desktop off, the logging row says what it needs, as the tab did", () => {
    expect(appLogHelp("default", false)).toBe(
      "Summary events (connection tests, asks, settings changes). Writes bonsai-app-YYYY-MM-DD.log under Desktop/bonsAI_logs/. Enable Save files to Desktop in Settings, under Permissions, to save logs.",
    );
  });

  it("the pinned-chips line counts what is pinned", () => {
    expect(DEVELOPER_ROW_HELP.frozenPinned(3)).toBe(pickedTestRowWords().threePinned);
    expect(DEVELOPER_ROW_HELP.frozenPinned(7)).toBe(pickedTestRowWords().threePinned.replace(/^3 /, "7 "));
  });
});
