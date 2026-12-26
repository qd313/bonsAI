/**
 * Title: The Developer tab's "Answer tuning" section
 * Purpose: The three old controls that moved here, at the level a screen test reaches. The words are board 22's own
 *          (mockup-board-22/src/74-one-control.js, `oDev`), each pick reaches its setter and each row shows what is
 *          saved, the section line says Auto or changed, and the D-pad gets in and out of the three rows with the
 *          panel's page focused and not (the walk with Steam's scroll is DeveloperTab.foldedWalk.test.tsx).
 * Used for: developerRowsTuning.tsx, developerTabFolds.ts, DeveloperTab.tsx.
 * Does not: Test that a hidden tab puts the rows back on Auto (useDeveloperTabPayload.tuning.test.tsx does), or what
 *           the back end does with a value (tests/test_answer_plan.py).
 */
import fs from "node:fs";
import path from "node:path";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), Button: withPanelNav(stubs.Button) };
});

import { repoRoot } from "../../test-harness/repoPaths";
import { mountPanelPage } from "../../test-harness/lostFocusPanel";
import { developerProps } from "../../test-harness/ringTestProps";
import { DeveloperTab, type DeveloperTabProps } from "./DeveloperTab";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS } from "./developerTabFolds";
import { resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import type { AnswerTuning } from "./developerRowsTuning";

const SECTION_IDS: string[] = DEVELOPER_SECTIONS.map((s) => s.id);

type DrawnRow = { c: string; o: string[] };

/** The drawing's own three rows, read from the board's file. */
function drawnRows(): DrawnRow[] {
  const file = path.join(repoRoot(), "docs", "demos", "mockup-board-22", "src", "74-one-control.js");
  const list = /function oDev\(put\) \{\s*const rows = (\[[^\n]*\]);/.exec(fs.readFileSync(file, "utf8"))![1]!;
  return new Function(`return ${list};`)() as DrawnRow[];
}

function tuning(over: Partial<AnswerTuning> = {}): AnswerTuning {
  return { ...developerProps().tuning, ...over };
}

function props(over: Partial<AnswerTuning> = {}): DeveloperTabProps {
  return { ...developerProps(), tuning: tuning(over) };
}

function openOnlyTuning() {
  setAllSections(DEVELOPER_FOLD_TAB, SECTION_IDS, false);
  toggleSection(DEVELOPER_FOLD_TAB, SECTION_IDS, "tune");
}

const line = (c: HTMLElement) => c.querySelector<HTMLElement>('[data-bonsai-fold-line="tune"]')!;
const summary = (c: HTMLElement) => line(c).querySelector(".bonsai-fold-line__summary")!.textContent;
const button = (c: HTMLElement, name: string) => c.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;

beforeEach(() => {
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  openOnlyTuning();
});
afterEach(() => cleanup());

describe("the Answer tuning section, in the drawing's words", () => {
  it("is the first section, named Answer tuning, with the drawing's three rows and their choices letter for letter", () => {
    const { container } = render(<DeveloperTab {...props()} />);
    expect(DEVELOPER_SECTIONS[0]!.title).toBe("Answer tuning");
    const section = container.querySelector('[data-bonsai-fold-section="tune"]')!;
    const rows = Array.from(section.querySelectorAll(".bonsai-dense-row")).map((row) => ({
      c: row.getAttribute("data-bonsai-help-label") ?? row.querySelector("div > div")!.textContent,
      o: Array.from(row.querySelectorAll("button")).map((b) => b.textContent),
    }));
    expect(rows.map((r) => r.o)).toEqual(drawnRows().map((r) => r.o));
    for (const row of drawnRows()) expect(section.textContent).toContain(row.c);
  });

  it("says Auto while all three are on Auto, and changed as soon as one is not", () => {
    for (const [over, said] of [
      [{}, "Auto"],
      [{ tuneMode: "expert" }, "changed"],
      [{ tuneLength: "terse" }, "changed"],
      [{ tuneThinking: "off" }, "changed"],
    ] as const) {
      const { container, unmount } = render(<DeveloperTab {...props(over)} />);
      expect(summary(container)).toBe(said);
      unmount();
    }
  });

  it("a press hands the new value to its own setter, and only that one", () => {
    const set = { setTuneMode: vi.fn(), setTuneLength: vi.fn(), setTuneThinking: vi.fn() };
    /* Thinking asks before its first yes (developerRowsTuning.thinkingNotice.test.tsx). */
    window.localStorage.setItem("bonsai:thinking-notice-accepted-v1", "1");
    const { container } = render(<DeveloperTab {...props(set)} />);
    fireEvent.click(button(container, "Answer style: Strategy"));
    fireEvent.click(button(container, "Length: Detailed"));
    fireEvent.click(button(container, "Thinking: Deep"));
    expect(set.setTuneMode.mock.calls).toEqual([["strategy"]]);
    expect(set.setTuneLength.mock.calls).toEqual([["detailed"]]);
    expect(set.setTuneThinking.mock.calls).toEqual([["high"]]);
  });

  it("each row lights the saved choice", () => {
    const { container } = render(<DeveloperTab {...props({ tuneMode: "speed", tuneLength: "balanced", tuneThinking: "low" })} />);
    const lit = Array.from(container.querySelectorAll<HTMLButtonElement>('[data-bonsai-fold-section="tune"] button'))
      .filter((b) => b.getAttribute("aria-pressed") === "true")
      .map((b) => b.getAttribute("aria-label"));
    expect(lit).toEqual(["Answer style: Speed", "Length: Balanced", "Thinking: Brief"]);
  });
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("the three rows' two edges %s", (_name, focused) => {
  it("Down from the line enters on the first row, Down from the last goes to the next line, and Up comes back onto it", () => {
    const page = mountPanelPage();
    try {
      render(<DeveloperTab {...props()} />, { container: page.host });
      const fold = line(page.host);
      fold.setAttribute("tabindex", "0");
      act(() => page.steamMove(fold));
      page.setFocused(focused);
      act(() => {
        page.press("onMoveDown", () => button(page.host, "Answer style: Auto"));
      });
      expect(page.ring()).toBe(button(page.host, "Answer style: Auto"));

      const last = button(page.host, "Thinking: Auto");
      const next = page.host.querySelector<HTMLElement>('[data-bonsai-fold-line="diagnostics"]')!;
      next.setAttribute("tabindex", "0");
      act(() => page.steamMove(last));
      act(() => {
        page.press("onMoveDown", () => next);
      });
      expect(page.ring()).toBe(next);
      act(() => {
        page.press("onMoveUp", () => last);
      });
      expect(page.ring()).toBe(last);
      expect(page.active()).toBe(last);
    } finally {
      cleanup();
      page.remove();
    }
  });
});
