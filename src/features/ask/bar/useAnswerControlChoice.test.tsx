/**
 * Title: Picking Deep shows the thinking notice once, and both of its buttons give Deep
 * Purpose: Auto and Quick are saved at once. The first Deep opens the notice and saves nothing before a button is
 *          pressed. "Show thinking" saves Deep and remembers the yes. "Keep it off" saves Deep and remembers nothing,
 *          so the next Deep asks again. Both survive the rebuild of the screen that closing the box causes: the copy it
 *          restores from and the settings file both say Deep. Only `answer_control` is ever written.
 * Used for: useAnswerControlChoice.ts and the shared box in useThinkingNoticeGate.tsx.
 * Does not: Open a real Steam box. The stand-in keeps the element, and the test presses its two buttons.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

import { useAnswerControlChoice } from "./useAnswerControlChoice";
import { THINKING_NOTICE_STORAGE_KEY } from "../../plugin-shell/useDisclaimerAndLocalRuntimeGates";
import {
  captureBonsaiSessionForModal,
  clearBonsaiSessionSurvival,
  consumeBonsaiSessionAfterRemount,
  type BonsaiSessionSurvivalSnapshot,
} from "../../plugin-shell/bonsaiSessionSurvival";
import { peekModalReturnFocus, resetModalReturnFocusRegistry } from "../../../shared/dpad/modalReturnFocusRegistry";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc } from "../../../test-harness/fakeDeckyRpc";

const hoisted = vi.hoisted(() => ({ modal: null as { props: Record<string, () => void> } | null }));
vi.mock("@decky/ui", async () => ({
  ...(await import("../../../test-harness/fakeDeckyUi")),
  showModal: (content: unknown) => {
    hoisted.modal = content as typeof hoisted.modal;
    return { Close: () => {} };
  },
}));

const capture = () =>
  captureBonsaiSessionForModal({
    currentTab: "main",
    settingsSnapshot: { answerControl: "auto" },
  } as unknown as BonsaiSessionSurvivalSnapshot);
const closeNow = (close: () => void) => close();

function setup() {
  const save = vi.fn();
  const { result } = renderHook(() => useAnswerControlChoice(save, capture, closeNow));
  return { save, pick: (choice: "auto" | "quick" | "deep") => act(() => result.current(choice)) };
}
const written = () => getRpcCallLog().filter((c) => c.method === "save_settings").map((c) => c.args[0]);

beforeEach(() => {
  hoisted.modal = null;
  window.localStorage.clear();
  clearBonsaiSessionSurvival();
  resetModalReturnFocusRegistry();
  resetFakeDeckyRpc();
  vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) => dispatchFakeRpc(method, args) as ReturnType<typeof call>);
});

describe("a pick in the mode menu", () => {
  it("Auto and Quick are saved at once, with no box", () => {
    const { save, pick } = setup();
    pick("quick");
    pick("auto");
    expect(save.mock.calls).toEqual([["quick"], ["auto"]]);
    expect(hoisted.modal).toBeNull();
  });

  it("the first Deep opens the notice and saves nothing yet; the mode button gets the ring back afterwards", () => {
    const { save, pick } = setup();
    pick("deep");
    expect(hoisted.modal?.props.body).toBe("Thinking shows on screen as it happens and is not checked for spoilers. Show it?");
    expect(save).not.toHaveBeenCalled();
    expect(written()).toEqual([]);
    expect(peekModalReturnFocus()).toBe("ask-mode");
  });

  it.each([
    ["Show thinking", "onAction", "1"],
    ["Keep it off", "onCancel", null],
  ])("%s gives Deep, in the rebuilt screen and in the file", (_name, button, remembered) => {
    const { save, pick } = setup();
    pick("deep");
    act(() => hoisted.modal!.props[button]!());
    expect(save.mock.calls).toEqual([["deep"]]);
    expect(written()).toEqual([{ answer_control: "deep" }]);
    expect(consumeBonsaiSessionAfterRemount()?.settingsSnapshot.answerControl).toBe("deep");
    expect(window.localStorage.getItem(THINKING_NOTICE_STORAGE_KEY)).toBe(remembered);

    hoisted.modal = null;
    pick("deep");
    expect(hoisted.modal === null).toBe(remembered === "1");
  });
});
