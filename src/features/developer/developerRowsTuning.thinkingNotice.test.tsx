/**
 * Title: The Developer tab's Thinking row asks before it first turns thinking on
 * Purpose: Thinking is not checked for spoilers, so without an earlier yes on this Deck, Brief, Balanced or Deep opens
 *          the notice and saves nothing before "Show thinking". That saves the level and the yes, in the rebuilt screen
 *          and in the settings file, only `tune_thinking`. "Keep it off" (B is the same answer) leaves the row as it
 *          was and the notice comes back next time. Off and Auto never open it. The highlight comes back to the row.
 * Used for: developerRowsTuning.tsx and the shared box in useThinkingNoticeGate.tsx.
 * Does not: Open a real Steam box. The stand-in keeps the element, and the test presses its two buttons.
 */
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import type React from "react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

const hoisted = vi.hoisted(() => ({ modal: null as { props: Record<string, () => void> } | null }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return {
    ...stubs,
    Focusable: withPanelNav(stubs.Focusable),
    Button: withPanelNav(stubs.Button),
    showModal: (content: unknown) => {
      hoisted.modal = content as typeof hoisted.modal;
      return { Close: () => {} };
    },
  };
});

import { DeveloperTab } from "./DeveloperTab";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS } from "./developerTabFolds";
import { resetFoldedTabsForTests, setAllSections, toggleSection } from "../folded-tabs/foldedTabsStore";
import { developerProps } from "../../test-harness/ringTestProps";
import { mountPanelPage } from "../../test-harness/lostFocusPanel";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { THINKING_NOTICE_STORAGE_KEY } from "../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import {
  captureBonsaiSessionForModal,
  clearBonsaiSessionSurvival,
  consumeBonsaiSessionAfterRemount,
  type BonsaiSessionSurvivalSnapshot,
} from "../plugin-shell/bonsaiSessionSurvival";
import {
  peekModalReturnFocus,
  resetModalReturnFocusRegistry,
  restoreModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import type { TuneThinking } from "../settings/bonsaiSettingsSchema";

const set = vi.fn();
/** The two hooks the plugin hands every box: the session is copied before it opens, with the row still on Auto. */
const boxHooks = {
  onBeforeDeckyModal: () =>
    captureBonsaiSessionForModal({
      currentTab: "developer",
      settingsSnapshot: { tuneThinking: "auto" },
    } as unknown as BonsaiSessionSurvivalSnapshot),
  onCompleteDeckyModalClose: (close: () => void) => close(),
};

/** The tab holding its own tuned level, as the settings do. */
function Tab({ saved = "auto" }: { saved?: TuneThinking }) {
  const [tuneThinking, setTuneThinking] = useState<TuneThinking>(saved);
  const base = developerProps();
  return (
    <DeveloperTab
      {...base}
      tuning={{
        ...base.tuning,
        tuneThinking,
        setTuneThinking: (v) => {
          set(v);
          setTuneThinking(v);
        },
        boxHooks,
      }}
    />
  );
}

const button = (root: ParentNode, name: string) => root.querySelector<HTMLButtonElement>(`button[aria-label="${name}"]`)!;
const written = () => getRpcCallLog().filter((c) => c.method === "save_settings").map((c) => c.args[0]);
const press = (root: ParentNode, name: string) => act(() => void fireEvent.click(button(root, name)));
const answer = (which: "onAction" | "onCancel") => act(() => hoisted.modal!.props[which]!());

beforeEach(() => {
  set.mockReset();
  hoisted.modal = null;
  window.localStorage.clear();
  clearBonsaiSessionSurvival();
  resetModalReturnFocusRegistry();
  resetNavFocusRegistry();
  resetFakeDeckyRpc();
  vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) => dispatchFakeRpc(method, args) as ReturnType<typeof call>);
  resetFoldedTabsForTests();
  const ids = DEVELOPER_SECTIONS.map((s) => s.id as string);
  setAllSections(DEVELOPER_FOLD_TAB, ids, false);
  toggleSection(DEVELOPER_FOLD_TAB, ids, "tune");
});
afterEach(() => cleanup());

describe("the Thinking row without an earlier yes", () => {
  it.each(["Brief", "Balanced", "Deep"])("%s opens the notice and changes nothing yet", (name) => {
    const { container } = render(<Tab />);
    press(container, `Thinking: ${name}`);
    expect(hoisted.modal?.props.body).toBe("Thinking shows on screen as it happens and is not checked for spoilers. Show it?");
    expect(hoisted.modal?.props.actionLabel).toBe("Show thinking");
    expect(hoisted.modal?.props.cancelLabel).toBe("Keep it off");
    expect(set).not.toHaveBeenCalled();
    expect(written()).toEqual([]);
    expect(peekModalReturnFocus()).toBe("developer-tune-thinking");
  });

  it("draws the notice as two buttons left to right: Show thinking, then Keep it off (the safe one, on the right, where the ring starts)", () => {
    const { container } = render(<Tab />);
    press(container, "Thinking: Deep");
    const box = render(hoisted.modal as unknown as React.ReactElement);
    expect(Array.from(box.container.querySelectorAll("button")).map((b) => b.textContent)).toEqual(["Show thinking", "Keep it off"]);
  });

  it("Show thinking saves the level and the yes, in the rebuilt screen and in the file, and nothing else", () => {
    const { container } = render(<Tab />);
    press(container, "Thinking: Deep");
    answer("onAction");
    expect(set.mock.calls).toEqual([["high"]]);
    expect(written()).toEqual([{ tune_thinking: "high" }]);
    expect(consumeBonsaiSessionAfterRemount()?.settingsSnapshot.tuneThinking).toBe("high");
    expect(window.localStorage.getItem(THINKING_NOTICE_STORAGE_KEY)).toBe("1");

    hoisted.modal = null;
    press(container, "Thinking: Brief");
    expect(hoisted.modal).toBeNull();
    expect(set).toHaveBeenLastCalledWith("low");
  });

  it("Keep it off, and B with it, leaves the row as it was, and the notice comes back next time", () => {
    const { container } = render(<Tab saved="off" />);
    press(container, "Thinking: Balanced");
    answer("onCancel");
    expect(set).not.toHaveBeenCalled();
    expect(written()).toEqual([]);
    expect(consumeBonsaiSessionAfterRemount()?.settingsSnapshot.tuneThinking).toBe("auto");
    expect(window.localStorage.getItem(THINKING_NOTICE_STORAGE_KEY)).toBeNull();
    expect(button(container, "Thinking: Off").getAttribute("aria-pressed")).toBe("true");

    hoisted.modal = null;
    press(container, "Thinking: Balanced");
    expect(hoisted.modal).not.toBeNull();
  });

  it("Off and Auto never open it", () => {
    const { container } = render(<Tab />);
    press(container, "Thinking: Off");
    press(container, "Thinking: Auto");
    expect(hoisted.modal).toBeNull();
    expect(set.mock.calls).toEqual([["off"], ["auto"]]);
  });
});

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("after the box closes and the screen is drawn anew, %s", (_name, focused) => {
  /* Board 24, tab 3. On the Deck the highlight came back on Auto, and one more press of A undid the choice
     (plan117-B4-TUNING-3.png). Each case: the level saved before, the level asked for, the box's answer, and the
     level the rebuilt screen holds, which is the one the highlight must stand on. */
  it.each([
    ["Show thinking", "auto", "Deep", "onAction", "high", "Deep"],
    ["Show thinking", "off", "Brief", "onAction", "low", "Brief"],
    ["Keep it off, saved Off", "off", "Deep", "onCancel", "off", "Off"],
    ["Keep it off, saved Auto", "auto", "Balanced", "onCancel", "auto", "Auto"],
  ] as const)("%s (%s, then %s): the highlight is on the level the screen holds", (_case, saved, pick, which, held, on) => {
    const page = mountPanelPage();
    try {
      render(<Tab saved={saved} />, { container: page.host });
      press(page.host, `Thinking: ${pick}`);
      answer(which);
      cleanup();
      render(<Tab saved={held} />, { container: page.host });
      page.setFocused(focused);
      act(() => void restoreModalReturnFocus());
      expect(page.ring()).toBe(button(page.host, `Thinking: ${on}`));
    } finally {
      cleanup();
      page.remove();
    }
  });
});

describe("walking the Thinking row, each level in a holder of its own", () => {
  it("Right from Auto reaches all five, none twice, with the ringed one kept in view as Steam does", () => {
    const page = mountPanelPage();
    try {
      render(<Tab saved="auto" />, { container: page.host });
      const levels = ["Auto", "Off", "Brief", "Balanced", "Deep"].map((l) => button(page.host, `Thinking: ${l}`));
      expect(levels.map((b) => b.parentElement!.parentElement)).toEqual(Array(5).fill(levels[0].parentElement!.parentElement));
      act(() => page.steamMove(levels[0]));
      const visited = [page.ring()];
      for (let i = 1; i < levels.length; i++) {
        // No handler of the plugin's claims Right, so it is Steam's own step along the one strip.
        const result = page.press("onMoveRight", () => levels[i]);
        expect(result).toBe("declined");
        visited.push(page.ring());
      }
      expect(visited).toEqual(levels);
      expect(new Set(visited).size).toBe(5);
    } finally {
      cleanup();
      page.remove();
    }
  });
});
