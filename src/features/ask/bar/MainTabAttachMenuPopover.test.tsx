/**
 * Title: The paperclip's menu opens where a person can see it
 * Purpose: Pin that the menu stands wholly above the paperclip, on the Deck's own screen and on an outside one, that its
 *          keys did not change, that it opens on its first row that can be used, not simply its first row, that the
 *          ring then stays put when a greyed row can be used again, and that a greyed row's words are faded while its highlight is not.
 * Used for: MainTabAttachMenuPopover.tsx.
 * Solves: Measured on the Deck 2026-12-19 (row P111-PAPERCLIP-MENU-HIDDEN). The menu opened below the paperclip, and the Ask
 *         row is the last thing in the panel: with a long answer scrolled to its middle its two lines stood at 765 to 836 on
 *         a page 766 high, with the ring on a line nobody could see. At the end of an answer Steam pushed the page up to
 *         make room, so it looked fine there.
 * Does not: Test what the two lines do (useScreenshotBrowser.captureNotice.test.ts and its neighbours), that Steam's
 *           ring follows the row's plain focus() out of the paperclip's container (only Steam decides that), or what
 *           the faded words look like to the eye (jsdom paints nothing).
 */
import React from "react";
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  /* Decky stamps tabindex="0" on what Steam navigates, and without it focus() lands nowhere. */
  const Focusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function Focusable(props, ref) {
    return <stubs.Focusable tabIndex={0} {...props} ref={ref} />;
  });
  return { ...stubs, Focusable };
});

import { DECK_MENU_GAP_PX } from "../../../shared/constants";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";
import { MainTabAttachMenuPopover, type MainTabAttachMenuPopoverProps } from "./MainTabAttachMenuPopover";

const MENU_HEIGHT = 71;
const isGreyed = (row: Element) => row.getAttribute("aria-disabled") === "true";

/** The question box with its strip, the paperclip in it, and the page's height, as read on the Deck. */
const SCREENS = [
  { name: "the outside screen", page: 766, host: [691, 759], clip: [738, 758] },
  { name: "the Deck's own screen", page: 454, host: [380, 448], clip: [427, 447] },
] as const;

function rect(top: number, bottom: number, left: number, right: number): DOMRect {
  return { top, bottom, left, right, width: right - left, height: bottom - top, x: left, y: top, toJSON: () => ({}) };
}

function place(box: readonly [number, number], left: number, right: number): HTMLElement {
  const el = document.createElement("div");
  el.getBoundingClientRect = () => rect(box[0], box[1], left, right);
  document.body.appendChild(el);
  return el;
}

function buildProps(overrides: Partial<MainTabAttachMenuPopoverProps>): MainTabAttachMenuPopoverProps {
  return {
    open: true,
    anchorRef: { current: place([738, 758], 56, 76) },
    hostRef: { current: place([691, 759], 48, 348) },
    startRowRef: { current: null },
    onSelect: vi.fn(),
    onRequestClose: vi.fn(),
    onFocusPaperclip: vi.fn(() => true),
    ...overrides,
  };
}

/** The component's own tree, read before React mounts it: the fake Decky parts drop Steam's nav props on the way to the DOM. */
let lastTree: React.ReactNode = null;
function Harness(props: MainTabAttachMenuPopoverProps) {
  lastTree = MainTabAttachMenuPopover(props);
  return lastTree;
}
function rows(node: React.ReactNode, out: React.ReactElement[] = []): React.ReactElement[] {
  if (Array.isArray(node)) node.forEach((child) => rows(child, out));
  else if (React.isValidElement(node)) {
    const props = node.props as { className?: string; children?: React.ReactNode };
    if (props.className?.split(" ").includes("bonsai-attach-menu-item")) out.push(node);
    rows(props.children, out);
  }
  return out;
}
const key = (row: React.ReactElement, name: string) => (row.props as Record<string, () => unknown>)[name];

describe("the paperclip's menu", () => {
  /* The menu asks for no row before it has a height. */
  beforeEach(() => void vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(MENU_HEIGHT));
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    document.body.innerHTML = "";
    lastTree = null;
  });

  for (const screen of SCREENS) {
    it(`stands wholly in view above the paperclip on ${screen.name}`, () => {
      const host = place(screen.host, 48, 348);
      const clip = place(screen.clip, 56, 76);
      const { container } = render(
        <MainTabAttachMenuPopover {...buildProps({ anchorRef: { current: clip }, hostRef: { current: host } })} />,
      );

      const menu = container.querySelector<HTMLElement>(".bonsai-attach-menu-floater")!;
      const top = screen.host[0] + parseFloat(menu.style.top);
      expect(menu.style.visibility).toBe("visible");
      expect(top + MENU_HEIGHT).toBe(screen.clip[0] - DECK_MENU_GAP_PX);
      expect(top).toBeGreaterThan(0);
      expect(top + MENU_HEIGHT).toBeLessThanOrEqual(screen.page);
    });
  }

  it("stays hidden until its height is known, so it never flashes in a wrong place", () => {
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(0);
    const { container } = render(
      <MainTabAttachMenuPopover
        {...buildProps({ anchorRef: { current: place([738, 758], 56, 76) }, hostRef: { current: place([691, 759], 48, 348) } })}
      />,
    );
    expect(container.querySelector<HTMLElement>(".bonsai-attach-menu-floater")!.style.visibility).toBe("hidden");
  });

  /* A greyed row still takes the ring, so a menu that opened on one would be seen doing it. */
  for (const opens of [
    { when: "neither row is greyed", greyed: {}, rows: [false, false], on: 0 },
    { when: "the first row is greyed", greyed: { takeScreenshotDisabled: true }, rows: [true, false], on: 1 },
    { when: "both rows are greyed", greyed: { takeScreenshotDisabled: true, browseDisabled: true }, rows: [true, true], on: 0 },
  ]) {
    it(`opens with the ring on the ${opens.on === 0 ? "first" : "second"} row when ${opens.when}`, async () => {
      const paperclip = document.body.appendChild(document.createElement("button"));
      paperclip.focus();
      const { container } = render(<MainTabAttachMenuPopover {...buildProps(opens.greyed)} />);
      const lines = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
      expect(lines.map(isGreyed)).toEqual(opens.rows);

      await waitFor(() => expect(lines).toContain(document.activeElement));
      expect(lines.indexOf(document.activeElement as HTMLElement)).toBe(opens.on);
    });
  }

  it("leaves the ring where the person put it when a screenshot finishes while the menu is open", async () => {
    const { container, rerender } = render(<MainTabAttachMenuPopover {...buildProps({ takeScreenshotDisabled: true })} />);
    const lines = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
    await waitFor(() => expect(document.activeElement).toBe(lines[1]));

    rerender(<MainTabAttachMenuPopover {...buildProps({ takeScreenshotDisabled: false })} />);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    expect(lines.map(isGreyed), "the first row can be used now").toEqual([false, false]);
    expect(lines.indexOf(document.activeElement as HTMLElement)).toBe(1);
  });

  /* jsdom runs the CSS cascade, so this is the row as drawn: the plugin's real stylesheet on the real rows, with the classes
     Steam puts on its own stops. Fading the whole row would fade its highlight with it, so only the words fade. */
  it("draws a row that cannot be used with faded words, and its highlight at full strength", () => {
    const sheet = document.head.appendChild(document.createElement("style"));
    sheet.textContent = buildBonsaiScopeStylesheet();
    const { container } = render(
      <div className="bonsai-scope">
        <div className="bonsai-unified-input-host">
          <MainTabAttachMenuPopover {...buildProps({ takeScreenshotDisabled: true })} />
        </div>
      </div>,
    );
    const lines = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
    lines.forEach((line) => line.classList.add("Panel", "Focusable", "gpfocus"));
    const [greyed, usable] = lines.map((line) => getComputedStyle(line));

    expect(greyed!.outline, "the highlight is drawn").toContain("solid");
    expect([greyed!.outline, greyed!.boxShadow, greyed!.opacity]).toEqual([usable!.outline, usable!.boxShadow, usable!.opacity]);
    expect(greyed!.color, "the words are faded").not.toBe(usable!.color);
    /* The colour is set on the row itself. jsdom lets that win even over an "important" rule and a browser does not, so
       there must be none. */
    const forced = Array.from(sheet.sheet!.cssRules as unknown as CSSStyleRule[]).filter(
      (rule) => rule.style?.getPropertyPriority("color") === "important" && lines[0]!.matches(rule.selectorText),
    );
    expect(forced.map((rule) => rule.selectorText)).toEqual([]);
    sheet.remove();
  });

  it("moves the ring to the first usable row when the row it is on turns grey", async () => {
    const { container, rerender } = render(<MainTabAttachMenuPopover {...buildProps({})} />);
    const lines = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
    await waitFor(() => expect(document.activeElement).toBe(lines[0]));
    lines[1]!.focus();

    rerender(<MainTabAttachMenuPopover {...buildProps({ browseDisabled: true })} />);
    await waitFor(() => expect(lines.indexOf(document.activeElement as HTMLElement)).toBe(0));
  });

  it("leaves the ring where it is when every row turns grey", async () => {
    const { container, rerender } = render(<MainTabAttachMenuPopover {...buildProps({})} />);
    const lines = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
    await waitFor(() => expect(document.activeElement).toBe(lines[0]));
    lines[1]!.focus();

    rerender(<MainTabAttachMenuPopover {...buildProps({ takeScreenshotDisabled: true, browseDisabled: true })} />);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    expect(lines.indexOf(document.activeElement as HTMLElement)).toBe(1);
  });

  it("opens on its first usable row again the next time", async () => {
    const { container, rerender } = render(<MainTabAttachMenuPopover {...buildProps({ takeScreenshotDisabled: true })} />);
    const lines = () => Array.from(container.querySelectorAll<HTMLElement>(".bonsai-attach-menu-item"));
    await waitFor(() => expect(document.activeElement).toBe(lines()[1]));
    rerender(<MainTabAttachMenuPopover {...buildProps({ open: false })} />);
    rerender(<MainTabAttachMenuPopover {...buildProps({})} />);
    await waitFor(() => expect(document.activeElement).toBe(lines()[0]));
  });

  it("keeps its keys: Up from the first line and B go back to the paperclip, Down on the last line holds", () => {
    const onRequestClose = vi.fn();
    const onFocusPaperclip = vi.fn(() => true);
    render(<Harness {...buildProps({ onRequestClose, onFocusPaperclip })} />);
    const [first, last] = rows(lastTree);

    expect(key(last, "onMoveDown")()).toBe(true);
    expect(onRequestClose).not.toHaveBeenCalled();
    key(first, "onMoveUp")();
    key(last, "onCancelButton")();
    expect(onRequestClose).toHaveBeenCalledTimes(2);
    expect(onFocusPaperclip).toHaveBeenCalledTimes(2);
  });
});
