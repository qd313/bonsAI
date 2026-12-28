/**
 * A cover put over words as the answer finishes can take away the part the D-pad highlight stands on: what was
 * three parts while written is then one covered part. The highlight goes to that part, never to nowhere, with the
 * panel's page holding the browser's focus and without it.
 */
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...stubs, Focusable: withPanelNav(stubs.Focusable) };
});

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import { mountPanelPage, type PanelPage } from "../../test-harness/lostFocusPanel";

const F = "`".repeat(3);
const PART = "Walk to the bench and rest there before you go on, it is worth the time it takes. ".repeat(5).trim();
/* A cover on a bullet with an extra mark, two paragraphs, a stray box, then the extra mark with the words: the
   cover can only start at the first one, so the two paragraphs read while written are covered at the finish. */
const COVERS_FROM_THE_TOP =
  `- ${F}bonsai-spoiler\n  Press A.\n  ${F}\n${F}\n\n${PART}\n\n${PART}\n\n${F}\n\n${F}\nThe boss is your father.`;
/* The ordinary case: the words under the extra mark wait, and only they are covered. */
const COVERS_THE_END = `${PART}\n\n${PART}\n\n${F}bonsai-spoiler\nPress A.\n${F}\n${F}\nThe boss is your father.`;

let page: PanelPage;

beforeEach(() => {
  vi.useFakeTimers();
  resetAnswerStopRegistry();
  page = mountPanelPage({ steamCalls: true });
});
afterEach(() => {
  cleanup();
  page.remove();
  vi.useRealTimers();
});

const bubble = (body: string, streaming: boolean) =>
  buildAnswerBubbleElement({ body, streaming, spoilerMaskingEnabled: true, maxWidthCss: "100%", answerKey: "live" })!;
const parts = () => Array.from(page.host.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));

describe.each([{ focus: "present", focused: true }, { focus: "lost", focused: false }])("the page's focus $focus", ({ focused }) => {
  /** The answer as written, with the highlight on part `at`; then finished. Out: the parts before and after. */
  function finishUnder(body: string, at: (n: number) => number) {
    const view = render(<>{bubble(body, true)}</>, { container: page.host });
    const before = parts();
    before.forEach((el) => el.setAttribute("tabindex", "0"));
    const held = before[at(before.length)]!;
    act(() => page.steamMove(held));
    page.setFocused(focused);
    act(() => view.rerender(<>{bubble(body, false)}</>));
    act(() => void vi.advanceTimersByTime(500));
    return { before, after: parts(), held };
  }

  it.each([
    ["the last part while written", (n: number) => n - 1],
    ["the part above it", (n: number) => n - 2],
  ])("the highlight on a part that the finish covers goes to the cover: %s", (_why, at) => {
    const { before, after } = finishUnder(COVERS_FROM_THE_TOP, at);
    expect(after.length).toBeLessThan(before.length);
    expect(page.host.textContent).not.toContain("your father");
    /* On the part, or on the cover's own button inside it (where Steam's transfer onto the part lands). */
    const holder = after.find((part) => part.contains(page.ring()));
    expect(holder, "the highlight is on a part of the answer").toBeDefined();
    expect(holder!.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
  });

  /* The harness marks the ring with a class that React's redraw of that part takes off (its waiting look goes), so
     the part itself is what is checked here: Steam keeps the ring on a part that stays. */
  it("the highlight on the waiting words stays on their part, which is now the cover", () => {
    const { before, after, held } = finishUnder(COVERS_THE_END, (n) => n - 1);
    expect(after).toHaveLength(before.length);
    expect(after.indexOf(held)).toBe(after.length - 1);
    expect(page.active()).toBe(held);
    expect(held.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
  });
});
