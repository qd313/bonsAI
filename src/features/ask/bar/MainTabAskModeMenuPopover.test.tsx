/**
 * Title: Ask-mode menu choose -> where the ring goes next
 * Purpose: Pin that choosing an entry in the Auto/Quick menu hands Steam's focus ring
 *          back to the mode chip, the same as backing out of the menu with B already does, instead
 *          of leaving nothing highlighted until the next press places it.
 * Used for: the onOKButton (A button) and onClick (tap) paths on each row in
 *           MainTabAskModeMenuPopover.tsx.
 * Solves: measured on device 2026-09-16, twice -- picking Speed and picking Strategy both left the
 *         ring on nothing after the menu closed (workshop:test-evidence/plan56-BUG-askmode-menu-drop-
 *         speed.json and -strategy.json). The menu unmounts on close, so whatever used to own the
 *         ring is gone; the cancel path already hands it back to the mode chip, the two choose
 *         paths did not.
 * Does not: Cover the cancel (B button) path, which already worked before this fix and is
 *           unchanged here.
 * Also pins (plan 110, lane AC): the menu's two rows and their words, A on Auto saves "auto", and the
 *           mode button reads "Auto".
 */
import React from "react";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => import("../../../test-harness/fakeDeckyUi"));

import {
  MainTabAskModeMenuPopover,
  type MainTabAskModeMenuPopoverProps,
} from "./MainTabAskModeMenuPopover";
import type { AnswerControl } from "../../settings/bonsaiSettingsSchema";
import { MainTabUnifiedAskBar, type MainTabUnifiedAskBarProps } from "./MainTabUnifiedAskBar";

/*
 * The fake Decky harness strips onOKButton (and every other Steam nav prop) before it ever reaches
 * the DOM (src/test-harness/fakeDeckyUi.tsx) -- the same problem buildReplyActionsElement.test.tsx
 * documents for onMoveUp/onMoveDown. That file's fix is to read the handler off the unrendered
 * React element instead of the DOM, but it can do that by calling its builder as a plain function,
 * with no hooks involved. This component is not a plain builder: it calls hooks itself
 * (useRef/useState/useLayoutEffect), and those need a real render to work -- in particular the
 * effect that moves the ring onto the first row the moment the menu opens.
 *
 * Harness calls the component as a plain function from inside its own render body instead of as
 * JSX. React does not care that the function is named like a component: called this way its hooks
 * still register against Harness's own fiber and still run for real, but the JSX it returns is
 * captured before React ever mounts it -- so the Button elements' onOKButton/onClick can be read
 * straight off their props, never simulated through a keyboard or gamepad event.
 */
let lastTree: React.ReactNode = null;
function Harness(props: MainTabAskModeMenuPopoverProps) {
  lastTree = MainTabAskModeMenuPopover(props);
  return lastTree;
}

/** Every element in a captured tree carrying `className`, in tree order. */
function findAllByClassName(
  node: React.ReactNode,
  className: string,
  out: React.ReactElement[] = [],
): React.ReactElement[] {
  if (node == null || typeof node !== "object") return out;
  if (Array.isArray(node)) {
    for (const child of node) findAllByClassName(child, className, out);
    return out;
  }
  if (!React.isValidElement(node)) return out;
  const props = node.props as Record<string, unknown>;
  if (typeof props.className === "string" && props.className.split(" ").includes(className)) {
    out.push(node);
  }
  findAllByClassName(props.children as React.ReactNode, className, out);
  return out;
}

/** The row (keyed by its id) for "auto" or "quick". */
function itemButton(id: AnswerControl): React.ReactElement {
  const buttons = findAllByClassName(lastTree, "bonsai-ask-mode-menu-item");
  const match = buttons.find((b) => b.key === id);
  expect(match).toBeTruthy();
  return match!;
}

function buildProps(
  overrides: Partial<MainTabAskModeMenuPopoverProps> = {},
): MainTabAskModeMenuPopoverProps {
  const anchor = document.createElement("button");
  document.body.appendChild(anchor);
  const host = document.createElement("div");
  document.body.appendChild(host);
  return {
    open: true,
    anchorRef: { current: anchor },
    hostRef: { current: host },
    currentRowRef: { current: null },
    selectedId: "quick",
    onSelect: vi.fn(),
    onRequestClose: vi.fn(),
    onFocusModeChip: vi.fn(() => true),
    ...overrides,
  };
}

describe("Ask-mode menu choose -> where the ring goes next", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    lastTree = null;
  });

  it("A on a row hands the ring to the mode chip, the same as backing out already does", () => {
    const onSelect = vi.fn();
    const onRequestClose = vi.fn();
    const onFocusModeChip = vi.fn(() => true);
    const props = buildProps({ onSelect, onRequestClose, onFocusModeChip });

    render(<Harness {...props} />);

    const quick = itemButton("quick");
    const onOKButton = (quick.props as Record<string, unknown>).onOKButton as (evt: {
      stopPropagation: () => void;
    }) => void;
    onOKButton({ stopPropagation: () => {} });

    expect(onSelect).toHaveBeenCalledWith("quick");
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onFocusModeChip).toHaveBeenCalledTimes(1);
  });

  it("a tap on a row hands the ring to the mode chip the same way", () => {
    const onSelect = vi.fn();
    const onRequestClose = vi.fn();
    const onFocusModeChip = vi.fn(() => true);
    const props = buildProps({ onSelect, onRequestClose, onFocusModeChip });

    render(<Harness {...props} />);

    const auto = itemButton("auto");
    const onClick = (auto.props as Record<string, unknown>).onClick as () => void;
    onClick();

    expect(onSelect).toHaveBeenCalledWith("auto");
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onFocusModeChip).toHaveBeenCalledTimes(1);
  });
});

/*
 * Plan 110, lane AC (board 9 picks b1-A and b2-B): Auto is the first line in the menu, picked like the others; the button then reads "Auto" in the soft violet and never names the last
 * pick. The P110B-MENU-01 check on the Deck opens the menu and walks it with the D-pad, so these tests
 * read the rows' own Steam handlers (onMoveUp / onMoveDown / onOKButton) and follow real DOM focus
 * between the rows. The whole walk, ring and all, is MainTabAskModeMenuPopover.ring.test.tsx.
 */
type NavHandlers = {
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
  onOKButton: (evt: { stopPropagation: () => void }) => void;
};

function rowHandlers(row: React.ReactElement): NavHandlers {
  return row.props as unknown as NavHandlers;
}

/** The rows in drawn order, read fresh from the latest captured tree. */
function menuRows(): React.ReactElement[] {
  return findAllByClassName(lastTree, "bonsai-ask-mode-menu-item");
}

describe("Auto in the mode menu (plan 110 AC)", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    lastTree = null;
  });

  it("has two rows to choose and Deep in gray under them, each a word with a sentence under it", () => {
    const { container } = render(<Harness {...buildProps()} />);
    const words = Array.from(container.querySelectorAll('[role="menuitem"]')).map((row) =>
      Array.from(row.children).map((part) => part.textContent),
    );
    expect(words).toEqual([
      ["Auto", "bonsAI picks what fits your question."],
      ["Quick", "Two or three sentences."],
      ["Deep", "Still being worked on."],
    ]);
  });

  it("Deep is no stop and nothing to press: a tap on it picks nothing and leaves the menu open", () => {
    const onSelect = vi.fn();
    const onRequestClose = vi.fn();
    const { container } = render(<Harness {...buildProps({ onSelect, onRequestClose })} />);
    const deep = container.querySelector<HTMLElement>(".bonsai-ask-mode-menu-later")!;
    expect(deep.getAttribute("aria-disabled")).toBe("true");
    expect(deep.closest("[data-decky-ui]")).toBeNull();
    expect(deep.querySelector("button, [tabindex]") ?? (deep.hasAttribute("tabindex") || null)).toBeNull();
    fireEvent.click(deep);
    expect(onSelect).not.toHaveBeenCalled();
    expect(onRequestClose).not.toHaveBeenCalled();
    expect(findAllByClassName(lastTree, "bonsai-ask-mode-menu-item").map((row) => row.key)).toEqual(["auto", "quick"]);
  });

  it("A on Auto saves auto and puts the ring back on the mode button", () => {
    const onSelect = vi.fn();
    const onRequestClose = vi.fn();
    const onFocusModeChip = vi.fn(() => true);
    render(<Harness {...buildProps({ onSelect, onRequestClose, onFocusModeChip })} />);

    rowHandlers(itemButton("auto")).onOKButton({ stopPropagation: () => {} });

    expect(onSelect).toHaveBeenCalledWith("auto");
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onFocusModeChip).toHaveBeenCalledTimes(1);
  });

  it("Auto's row is drawn as the chosen one while Auto is the saved mode", () => {
    render(<Harness {...buildProps({ selectedId: "auto" })} />);
    const rows = menuRows();
    const chosen = rows.filter((r) =>
      String((r.props as { className: string }).className).includes("bonsai-ask-mode-menu-item--selected"),
    );
    expect(chosen.map((r) => r.key)).toEqual(["auto"]);
  });

  it("Up from the first row (Auto) closes the menu and returns the ring to the mode button", () => {
    const onRequestClose = vi.fn();
    const onFocusModeChip = vi.fn(() => true);
    render(<Harness {...buildProps({ onRequestClose, onFocusModeChip })} />);

    expect(rowHandlers(menuRows()[0]).onMoveUp()).toBe(true);
    expect(onRequestClose).toHaveBeenCalledTimes(1);
    expect(onFocusModeChip).toHaveBeenCalledTimes(1);
  });
});

describe("the mode button with Auto saved (plan 110 AC, pick b2-B)", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
  });

  function barProps(overrides: Partial<MainTabUnifiedAskBarProps> = {}): MainTabUnifiedAskBarProps {
    return {
      fullBleedRowStyle: {},
      presetCarouselHostRef: { current: null },
      unifiedInputHostRef: { current: null },
      unifiedInputFieldLayerRef: { current: null },
      unifiedInputMeasureRef: { current: null },
      attachActionHostRef: { current: null },
      askBarHostRef: { current: null },
      unifiedInputSurfacePx: 60,
      unifiedInput: "",
      usesNativeMultilineField: true,
      setIsUnifiedInputFocused: vi.fn(),
      isUnifiedInputFocused: false,
      setUnifiedInput: vi.fn(),
      isAsking: false,
      ollamaIp: "192.168.1.50",
      onAskOllama: vi.fn(),
      onOpenScreenshotBrowser: vi.fn(),
      onTakeScreenshot: vi.fn(),
      onCancelAsk: vi.fn(),
      onMicInput: vi.fn(),
      selectedAttachment: null,
      setSelectedAttachment: vi.fn(),
      clearUnifiedInput: vi.fn(),
      showSearchClearButton: false,
      mediaError: "",
     
      answerMenu: { control: "auto", onPick: vi.fn() },
      ...overrides,
    };
  }

  it("carries a dot only while the Developer tab's tuning overrules the choice", () => {
    const dot = (over: Partial<MainTabUnifiedAskBarProps["answerMenu"]>) => {
      const { container, unmount } = render(<MainTabUnifiedAskBar {...barProps({ answerMenu: { control: "auto", onPick: vi.fn(), ...over } })} />);
      const found = container.querySelector<HTMLElement>(".bonsai-ask-mode-dot");
      const words = container.querySelector(".bonsai-ask-mode-trigger")?.textContent;
      unmount();
      return { color: found?.style.backgroundColor, words };
    };
    expect(dot({})).toEqual({ color: undefined, words: "Auto" });
    expect(dot({ overruled: true })).toEqual({ color: "rgb(245, 185, 66)", words: "Auto" });
  });

  it("reads Auto in the soft violet, with Auto's grey hint, and Auto picked in the menu reaches the saved mode", () => {
    const onPick = vi.fn();
    const { container } = render(<MainTabUnifiedAskBar {...barProps({ answerMenu: { control: "auto", onPick } })} />);
    const button = container.querySelector<HTMLElement>(".bonsai-ask-mode-trigger");
    expect(button?.textContent).toBe("Auto");
    expect(button?.getAttribute("aria-label")).toBe("Inference mode: Auto. Open to change.");
    const host = container.querySelector<HTMLElement>("[style*='--bonsai-ask-mode-accent']");
    expect(host?.style.getPropertyValue("--bonsai-ask-mode-accent")).toBe("#c4b5fd");
    const hinted = Array.from(container.querySelectorAll("[placeholder]")).map((n) => n.getAttribute("placeholder"));
    expect(hinted).toContain("Ask anything.");

    fireEvent.click(button!);
    const autoRow = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-ask-mode-menu-item")).find(
      (r) => r.textContent?.startsWith("Auto"),
    );
    expect(autoRow).toBeTruthy();
    fireEvent.click(autoRow!);
    expect(onPick).toHaveBeenCalledWith("auto");
  });
});
