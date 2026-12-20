/**
 * Title: The three popup menus' keys, recorded
 * Purpose: Draws the mode menu, the paperclip's menu and the accent menu in every state they have, and presses every
 *          handler on every row with stand-ins. It writes down the markup, the order of the calls and what each
 *          handler returns into popupMenuKeys.recorded.txt, and the test fails if any of it differs from that file.
 * Used for: Proving that giving the three menus one shared list of move handlers changed nothing a person could press.
 *           The recording was made on the code as it stood before the sharing.
 * Solves: The three menus carry near-identical Up, Down, Left and Right handlers, and a slip in one of them moves the
 *         ring somewhere a person does not expect. The existing tests cover a few presses; this one covers all of them,
 *         including the rows that are greyed out.
 * Does not: Check where the menus sit on screen (MainTabAttachMenuPopover.test.tsx does) or what a pick saves.
 */
import React from "react";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => import("../../test-harness/fakeDeckyUi"));

import { MainTabAskModeMenuPopover } from "../../features/ask/bar/MainTabAskModeMenuPopover";
import { MainTabAttachMenuPopover } from "../../features/ask/bar/MainTabAttachMenuPopover";
import { SettingsTabAccentIntensityMenuPopover } from "../../features/characters/SettingsTabAccentIntensityMenuPopover";

const MENU_HEIGHT = 71;

let lastTree: React.ReactNode = null;

/** Draws a menu the way the other menu tests do: the component is called from inside a plain function, so its hooks run
 *  for real and the element tree it returns is kept, where the rows' Steam handlers can be read (the fake Decky parts
 *  drop them on the way to the page). */
function harnessFor<P>(menu: (props: P) => React.ReactNode) {
  return function Harness(props: P) {
    lastTree = menu(props);
    return lastTree;
  };
}

function rowsWithClass(node: React.ReactNode, className: string, out: React.ReactElement[] = []): React.ReactElement[] {
  if (Array.isArray(node)) node.forEach((child) => rowsWithClass(child, className, out));
  else if (React.isValidElement(node)) {
    const props = node.props as { className?: string; children?: React.ReactNode };
    if (props.className?.split(" ").includes(className)) out.push(node);
    rowsWithClass(props.children, className, out);
  }
  return out;
}

function rect(top: number, bottom: number, left: number, right: number): DOMRect {
  return { top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) };
}

function place(top: number, bottom: number, left: number, right: number): HTMLElement {
  const el = document.createElement("div");
  el.getBoundingClientRect = () => rect(top, bottom, left, right);
  document.body.appendChild(el);
  return el;
}

type Stage = {
  /** What the stand-ins write into, in the order they were called. */
  log: string[];
  /** What the hand-the-ring-back stand-in answers. */
  focusAnswer: { current: boolean };
};

type MenuCase = {
  /** The menu's name in the recording. */
  menu: string;
  /** The state's name in the recording. */
  state: string;
  /** Draws the menu; gives back the props for it. */
  props: (stage: Stage) => Record<string, unknown>;
  Menu: (props: never) => React.ReactNode;
  rowClass: string;
  /** Each row's own name, for the recording. */
  rowNames: string[];
  /** True when the menu is closed or not yet measured: markup only, no key presses. */
  markupOnly?: boolean;
};

function askProps(stage: Stage, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    open: true,
    anchorRef: { current: place(738, 758, 56, 76) },
    hostRef: { current: place(691, 759, 48, 348) },
    firstMenuItemRef: { current: null },
    selectedId: "speed",
    onSelect: (mode: string) => stage.log.push(`onSelect(${mode})`),
    onRequestClose: () => stage.log.push("onRequestClose()"),
    onFocusModeChip: () => {
      stage.log.push("onFocusModeChip()");
      return stage.focusAnswer.current;
    },
    ...over,
  };
}

function attachProps(stage: Stage, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    open: true,
    anchorRef: { current: place(738, 758, 56, 76) },
    hostRef: { current: place(691, 759, 48, 348) },
    firstMenuItemRef: { current: null },
    onSelect: (action: string) => stage.log.push(`onSelect(${action})`),
    onRequestClose: () => stage.log.push("onRequestClose()"),
    onFocusPaperclip: () => {
      stage.log.push("onFocusPaperclip()");
      return stage.focusAnswer.current;
    },
    ...over,
  };
}

function accentProps(stage: Stage, over: Record<string, unknown> = {}): Record<string, unknown> {
  return {
    open: true,
    firstMenuItemRef: { current: null },
    selectedId: "balanced",
    onSelect: (id: string) => stage.log.push(`onSelect(${id})`),
    onRequestClose: () => stage.log.push("onRequestClose()"),
    onFocusTrigger: () => {
      stage.log.push("onFocusTrigger()");
      return stage.focusAnswer.current;
    },
    ...over,
  };
}

const ASK_ROWS = ["auto", "speed", "strategy", "expert"];
const ATTACH_ROWS = ["take_screenshot", "browse_recent"];
const ACCENT_ROWS = ["subtle", "balanced", "heavy", "unleashed"];

const CASES: MenuCase[] = [
  { menu: "mode menu", state: "closed", props: (s) => askProps(s, { open: false }), Menu: MainTabAskModeMenuPopover as MenuCase["Menu"], rowClass: "bonsai-ask-mode-menu-item-btn", rowNames: ASK_ROWS, markupOnly: true },
  ...ASK_ROWS.map(
    (selected): MenuCase => ({ menu: "mode menu", state: `open, ${selected} chosen`, props: (s) => askProps(s, { selectedId: selected }), Menu: MainTabAskModeMenuPopover as MenuCase["Menu"], rowClass: "bonsai-ask-mode-menu-item-btn", rowNames: ASK_ROWS, markupOnly: selected !== "speed" }),
  ),
  { menu: "paperclip menu", state: "closed", props: (s) => attachProps(s, { open: false }), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS, markupOnly: true },
  { menu: "paperclip menu", state: "open, both rows usable", props: (s) => attachProps(s), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS },
  { menu: "paperclip menu", state: "open, screenshot row greyed", props: (s) => attachProps(s, { takeScreenshotDisabled: true }), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS },
  { menu: "paperclip menu", state: "open, recent row greyed", props: (s) => attachProps(s, { browseDisabled: true }), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS },
  { menu: "paperclip menu", state: "open, both rows greyed", props: (s) => attachProps(s, { takeScreenshotDisabled: true, browseDisabled: true }), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS },
  { menu: "accent menu", state: "closed", props: (s) => accentProps(s, { open: false }), Menu: SettingsTabAccentIntensityMenuPopover as MenuCase["Menu"], rowClass: "bonsai-accent-intensity-menu-item", rowNames: ACCENT_ROWS, markupOnly: true },
  ...ACCENT_ROWS.map(
    (selected): MenuCase => ({ menu: "accent menu", state: `open, ${selected} chosen`, props: (s) => accentProps(s, { selectedId: selected }), Menu: SettingsTabAccentIntensityMenuPopover as MenuCase["Menu"], rowClass: "bonsai-accent-intensity-menu-item", rowNames: ACCENT_ROWS, markupOnly: selected !== "balanced" }),
  ),
];

/** The menus with no height measured yet: the two floating ones stay hidden, and the markup shows it. */
const UNMEASURED: MenuCase[] = [
  { menu: "mode menu", state: "open, height not measured yet", props: (s) => askProps(s), Menu: MainTabAskModeMenuPopover as MenuCase["Menu"], rowClass: "bonsai-ask-mode-menu-item-btn", rowNames: ASK_ROWS, markupOnly: true },
  { menu: "paperclip menu", state: "open, height not measured yet", props: (s) => attachProps(s), Menu: MainTabAttachMenuPopover as MenuCase["Menu"], rowClass: "bonsai-attach-menu-item-btn", rowNames: ATTACH_ROWS, markupOnly: true },
];

function show(value: unknown): string {
  return value === undefined ? "nothing" : JSON.stringify(value);
}

/** Draws one case and writes its markup, then (unless markup only) presses every handler on every row. */
function record(c: MenuCase, measured: boolean, out: string[]) {
  const stage: Stage = { log: [], focusAnswer: { current: true } };
  const Harness = harnessFor(c.Menu as (props: Record<string, unknown>) => React.ReactNode);
  const heightSpy = vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(measured ? MENU_HEIGHT : 0);
  const { container, unmount } = render(<Harness {...c.props(stage)} />);
  out.push(`## ${c.menu} / ${c.state}`, `markup: ${container.innerHTML}`);
  if (c.markupOnly) {
    unmount();
    heightSpy.mockRestore();
    return;
  }

  const domRows = () => Array.from(container.querySelectorAll<HTMLElement>(`.${c.rowClass}`));
  const rows = rowsWithClass(lastTree, c.rowClass);
  let recording = false;
  const originalFocus = HTMLElement.prototype.focus;
  const focusSpy = vi.spyOn(HTMLElement.prototype, "focus").mockImplementation(function (this: HTMLElement, ...a) {
    if (recording) stage.log.push(`focus(row ${domRows().indexOf(this)})`);
    return originalFocus.apply(this, a as []);
  });

  rows.forEach((row, i) => {
    const props = row.props as Record<string, unknown>;
    const names = Object.keys(props).filter((k) => typeof props[k] === "function").sort();
    out.push(`row ${i} (${c.rowNames[i]}): handlers ${names.join(", ")}`);
    for (const name of names) {
      for (const answer of [true, false]) {
        stage.log.length = 0;
        stage.focusAnswer.current = answer;
        let returned: unknown;
        recording = true;
        returned = (props[name] as (e: unknown) => unknown)({ stopPropagation: () => stage.log.push("stopPropagation()") });
        recording = false;
        out.push(`row ${i} ${name} (ring hand-back answers ${answer}): returns ${show(returned)}; calls [${stage.log.join(", ")}]`);
      }
    }
  });

  focusSpy.mockRestore();
  unmount();
  heightSpy.mockRestore();
}

describe("the three popup menus' keys", () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    lastTree = null;
  });

  it("match the recording made before the move handlers were shared", async () => {
    const out: string[] = [];
    for (const c of CASES) record(c, true, out);
    for (const c of UNMEASURED) record(c, false, out);
    await expect(out.join("\n") + "\n").toMatchFileSnapshot("./popupMenuKeys.recorded.txt");
  });
});
