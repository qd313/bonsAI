/**
 * Title: Between the paperclip and the character picture, with the page's focus and without it
 * Purpose: With a character answering, its picture stands at the left of the question box, over the paperclip. Up from the
 *          paperclip goes to it, Down comes back, and Right goes on to the box. Every press must move Steam's ring.
 *          Turning a character on or off keeps the box itself, and the highlight on it: asked for with "answer as a
 *          character", it happens while the box holds the highlight.
 * Used for: focusAiCharacterAvatar in useMainTabAskBarFocus.ts, and the paperclip's Up in MainTabUnifiedAskBar.tsx.
 * Solves: The page is lostFocusPanel.tsx's, where a plain focus() moves nothing while the page lacks the browser's focus.
 *         A Decky Button here keeps no Up or Down, as on the Deck (docs/focus-graph.md, rule 3).
 * Does not: Prove the Deck's ring moves: that is the Deck row.
 */
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type MoveKey, type PanelPage } from "../../../test-harness/lostFocusPanel";
import { resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../../test-harness/lostFocusPanel");
  const NavButton = withPanelNav(stubs.Button);
  const DeckButton = React.forwardRef<HTMLElement, Record<string, unknown>>(function DeckButton(props, ref) {
    const { onMoveUp: _up, onMoveDown: _down, ...rest } = props;
    return <NavButton {...rest} ref={ref} />;
  });
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable), TextField: withPanelNav(stubs.TextField), Button: DeckButton };
});

import { MainTabUnifiedAskBar } from "./MainTabUnifiedAskBar";

let page: PanelPage;
const stop = (selector: string) => page.host.querySelector<HTMLElement>(selector)!;
const STOPS = {
  paperclip: "button.bonsai-unified-input-corner-left",
  picture: ".bonsai-ai-character-avatar",
  box: '[data-decky-ui="TextField"]',
};
const ringOn = () => Object.entries(STOPS).find(([, selector]) => stop(selector) === page.ring())?.[0] ?? "something else";

function mount(aiCharacterPadClass = true) {
  const ref = () => ({ current: null });
  const props = {
    fullBleedRowStyle: {}, presetCarouselHostRef: ref(), unifiedInputHostRef: ref(), unifiedInputFieldLayerRef: ref(),
    unifiedInputMeasureRef: ref(), attachActionHostRef: ref(), askBarHostRef: ref(), unifiedInputSurfacePx: 60, unifiedInput: "",
    usesNativeMultilineField: true, aiCharacterPadClass, aiCharacterAvatarPresetId: "random", onOpenCharacterPicker: () => {},
    answerMenu: { control: "auto", onPick: () => {} }, setSelectedAttachment: () => {}, setUnifiedInput: () => {}, setIsUnifiedInputFocused: () => {}, mediaError: "",
  } as unknown as React.ComponentProps<typeof MainTabUnifiedAskBar>;
  const { rerender } = render(<MainTabUnifiedAskBar {...props} />, { container: page.host });
  return (pad: boolean) => rerender(<MainTabUnifiedAskBar {...props} aiCharacterPadClass={pad} />);
}

/** A press; Steam's own step from here leaves the panel, so a press nobody claims is a press that moved nothing. */
function press(key: MoveKey): string {
  let said = "";
  act(() => void (said = page.press(key, () => null)));
  return said === "claimed" ? ringOn() : `${ringOn()} (not claimed)`;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  page = mountPanelPage();
});
afterEach(() => {
  cleanup();
  page.remove();
  document.body.innerHTML = "";
});

describe.each([
  ["present", true],
  ["gone", false],
])("a character answers, the page's focus %s", (_name, focused) => {
  it("Up from the paperclip is on the picture, Down is back on the paperclip, and Right goes on to the box", () => {
    mount();
    act(() => page.steamMove(stop(STOPS.paperclip)));
    page.setFocused(focused);
    expect([press("onMoveUp"), press("onMoveDown"), press("onMoveUp"), press("onMoveRight")]).toEqual([
      "picture", "paperclip", "picture", "box",
    ]);
    expect(page.active()).toBe(page.ring());
  });

  it("the highlight stays on the box when a character comes and when it goes", () => {
    const withPad = mount(false);
    const box = stop(STOPS.box);
    act(() => page.steamMove(box));
    page.setFocused(focused);
    for (const pad of [true, false]) {
      act(() => withPad(pad));
      expect(Boolean(stop(STOPS.picture))).toBe(pad);
      expect(stop(STOPS.box), "the same box, not a new one").toBe(box);
      expect(ringOn()).toBe("box");
    }
  });
});
