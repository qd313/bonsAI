/**
 * Title: After "Clear frozen test chips" the highlight stands on the "Frozen test chips" line
 * Purpose: On the Deck (workshop:test-evidence/plan114-B7E-MW-PINNED.json) A on that button cleared the list, the
 *          button went with it, and no control on any page had the highlight 3 seconds later. The real tab is drawn in
 *          a page of its own (lostFocusPanel.tsx), with the page's focus there and gone, and the button is pressed
 *          with the ring on it.
 *          Diagnostics' "Clear (n)" for the captured errors goes away the same way, with every error under it; the
 *          stop left above it is the Steam Input jump.
 * Used for: developerRowsDiagnostics.tsx (that button and the jump), developerRowsLogging.tsx (the button and the line above it) and developerRows.tsx's DevButtonRow.
 * Does not: Know the pane's scroll: nothing is laid out here, so that the page stays put is for the Deck to show.
 */
import React from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  const React = await import("react");
  /* Decky stamps tabindex="0" on a stop: without it the page's focus could not follow the ring onto one. */
  const Focusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Stamped(props, ref) {
    return <stubs.Focusable {...(props.focusable ? { tabIndex: 0 } : {})} {...props} ref={ref} />;
  });
  return { ...stubs, Focusable: withPanelNav(Focusable) };
});

import { DeveloperTab, type DeveloperTabProps } from "./DeveloperTab";
import { developerProps } from "../../test-harness/ringTestProps";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS } from "./developerTabFolds";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";

const jump = vi.fn();
let page: PanelPage;

/** The tab keeping its own pinned list, as the settings do. */
function Tab(): React.ReactElement {
  const [pinned, setPinned] = React.useState(["one question", "two questions", "three questions"]);
  const [errors, setErrors] = React.useState(["first boom", "second boom"]);
  const props = {
    capturedErrors: errors,
    onClearErrors: () => setErrors([]),
    onSteamInputPhase1Jump: jump,
    desktopAppLogLevel: "off",
    tuning: developerProps().tuning,
    tabResumeMode: "resume",
    filesystemWrite: true,
    devFrozenTestChips: pinned,
    setDevFrozenTestChips: setPinned,
  } as unknown as DeveloperTabProps;
  return <DeveloperTab {...props} />;
}

const button = (words: string) => Array.from(page.host.querySelectorAll("button")).find((b) => b.textContent === words);
const clearButton = () => button("Clear frozen test chips");
const pressClear = async (words = "Clear frozen test chips") => {
  await act(async () => button(words)!.click());
  await act(async () => new Promise((r) => setTimeout(r, 20)));
};

beforeEach(() => {
  resetFoldedTabsForTests();
  resetNavFocusRegistry();
  page = mountPanelPage();
  setAllSections(DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS.map((s) => s.id), true);
  render(<Tab />, { container: page.host });
});
afterEach(() => {
  cleanup();
  page.remove();
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("A on Clear frozen test chips, %s", (_label, focused) => {
  it("the ring goes at once to the Frozen test chips line, which now reads None pinned", async () => {
    act(() => page.steamMove(clearButton()!));
    page.setFocused(focused);
    await pressClear();
    expect(clearButton()).toBeUndefined();
    expect(page.ring()?.textContent).toBe("Frozen test chipsNone pinned");
    expect(page.active() === page.ring(), "the page's focus is on the ringed line").toBe(true);
  });

  it("a tap on it with the ring elsewhere leaves the ring where it is", async () => {
    const line = page.host.querySelector<HTMLElement>(".bonsai-fold-line")!;
    line.setAttribute("tabindex", "0"); // a stop whether or not it says so itself
    act(() => page.steamMove(line));
    page.setFocused(focused);
    await pressClear();
    expect(clearButton()).toBeUndefined();
    expect(page.ring()).toBe(line);
  });
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("A on Clear (2) for the captured errors, %s", (_label, focused) => {
  it("the ring goes at once to the Steam Input jump right above, and nothing is jumped to", async () => {
    act(() => page.steamMove(button("Clear (2)")!));
    page.setFocused(focused);
    await pressClear("Clear (2)");
    expect(button("Clear (2)")).toBeUndefined();
    expect(page.host.textContent).toContain("No errors captured.");
    expect(page.ring()?.textContent).toBe("Jump to Steam Input (running game)");
    expect(page.active() === page.ring(), "the page's focus is on the ringed button").toBe(true);
    expect(jump).not.toHaveBeenCalled();
  });
});
