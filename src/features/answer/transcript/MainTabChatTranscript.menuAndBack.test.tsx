/**
 * Title: Out to Steam's menu from a part of a long answer, and back
 *
 * Purpose: On the Deck three Lefts from "Answer, part 1" reached Steam's menu, and Right came back round the whole
 * answer, 6,253 points of it, with the page slid 98 points. One Down then went past every part to "Mark reply helpful"
 * (workshop:test-evidence/plan114-B1-P113-LEFT-RIGHT-MENU.json). Here the real transcript is drawn with the Deck's
 * numbers and the presses are made as Steam makes them, and each test reads which control has the highlight.
 *
 * Used for: answerBubbleReturn.ts, answerPartLeft.ts, answerBubbleDownFromWhole.ts and their wiring in
 * buildAnswerBubbleElement.tsx.
 *
 * Does not: Know where Steam's own Right lands. The Deck showed the answer's box, and the tests put the ring there.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { DIR_LEFT, hearPress } from "../../../test-harness/steamLeftPress";
import { takeAnswerBubbleNavFocus } from "../../../shared/dpad/answerBubbleElRegistry";
import { useBonsaiPluginShell } from "../../plugin-shell/useBonsaiPluginShell";
import { resetLeftEdgeForTests } from "../../../shared/dpad/leftEdge";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { drawLongAnswerChat, PANE_BOTTOM, PANE_TOP, PARTS, STEAM_SLIDE } from "../../../test-harness/longAnswerPanel";

const kit = transcriptPanelEachTest();
beforeEach(() => {
  vi.useFakeTimers();
  resetLeftEdgeForTests();
});
afterEach(() => vi.useRealTimers());

const drawChat = () => drawLongAnswerChat(kit);

describe.each([
  ["the page has the browser's focus", true],
  ["the page has lost the browser's focus", false],
])("a long answer left for Steam's menu, %s", (_, focused) => {
  it("Right comes back to part 1, with the page where it stood", async () => {
    const chat = drawChat();
    chat.walk.put("Answer, part 1");
    chat.page.setFocused(focused);
    await chat.leftToMenu();
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("Answer, part 1");
    expect(chat.pane.scrollTop).toBe(0);
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 2");
  });

  it("from the middle of the answer too: part 12, the page where it stood", async () => {
    const chat = drawChat();
    chat.pane.scrollTop = 3200;
    chat.walk.put("Answer, part 12");
    chat.page.setFocused(focused);
    await chat.leftToMenu();
    await chat.rightFromMenu(-3102);
    expect(chat.ring()).toBe("Answer, part 12");
    expect(chat.pane.scrollTop).toBe(3200);
  });

  it("the part is gone when the ring comes back: a part on screen, never the whole answer", async () => {
    const chat = drawChat();
    chat.pane.scrollTop = 5900;
    chat.walk.put("Answer, part 22");
    chat.page.setFocused(focused);
    await chat.leftToMenu();
    const gone = chat.part(22);
    const { registerAnswerStop } = await import("../../../shared/dpad/answerStopRegistry");
    registerAnswerStop(chat.bubble.querySelector<HTMLElement>("[data-bonsai-answer-key]")!.dataset.bonsaiAnswerKey!, 21, null);
    gone.remove();
    await chat.rightFromMenu(-300);
    expect(chat.ring()).toMatch(/^Answer, part (20|21)$/);
    const at = chat.page.ring()!.getBoundingClientRect();
    expect(at.top).toBeGreaterThanOrEqual(PANE_TOP - 1);
    expect(at.bottom).toBeLessThanOrEqual(PANE_BOTTOM + 1);
  });
});

describe("what does not bring the ring back to an old part", () => {
  it("the ring round the whole answer with nobody back from the menu (a redraw): it stays, and Down goes to part 1", async () => {
    const chat = drawChat();
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("the whole answer");
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 1");
  });

  it("the tab is switched with the ring on Steam's menu: the part is forgotten", async () => {
    const chat = drawChat();
    const shell = renderHook(() => useBonsaiPluginShell({ getSessionSnapshot: () => ({}) as never }));
    chat.walk.put("Answer, part 1");
    await chat.leftToMenu();
    act(() => shell.result.current.onTabsShowTab("settings"));
    act(() => shell.result.current.onTabsShowTab("main"));
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("the whole answer");
    expect(chat.pane.scrollTop).toBe(STEAM_SLIDE);
  });

  it("the panel is closed and opened again: the part is forgotten", async () => {
    const chat = drawChat();
    chat.walk.put("Answer, part 1");
    await chat.leftToMenu();
    chat.page.doc.dispatchEvent(new Event("visibilitychange"));
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("the whole answer");
  });

  it("the plugin hands the ring into the answer itself: the old part is forgotten", async () => {
    const chat = drawChat();
    chat.walk.put("Answer, part 1");
    await chat.leftToMenu();
    takeAnswerBubbleNavFocus(chat.bubble.querySelector<HTMLElement>("[data-bonsai-answer-key]")!.dataset.bonsaiAnswerKey!);
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("the whole answer");
  });

  it("the first and second Left hold, and a later return moves nothing", async () => {
    const chat = drawChat();
    chat.walk.put("Answer, part 2");
    act(() => {
      hearPress(chat.page.ring()!, DIR_LEFT);
      expect(chat.page.press("onMoveLeft")).toBe("claimed");
    });
    expect(chat.ring()).toBe("Answer, part 2");
    await chat.rightFromMenu();
    expect(chat.ring()).toBe("the whole answer");
  });
});

describe("Down from the whole answer, the page's focus gone and not coming back", () => {
  it("Steam says after every press that the ring is on the answer's box: from the second Down on the page moves, and at the answer's end the press goes on to the row under it, by Steam's transfer", async () => {
    const chat = drawChat();
    chat.pane.scrollTop = 4800;
    await chat.rightFromMenu(0);
    chat.page.setFocused(false);
    const announce = chat.ringStuck();
    await chat.down();
    announce();
    let presses = 1;
    for (; presses < 40; presses += 1) {
      const shown = chat.pane.scrollTop;
      await chat.down();
      if (chat.ring() !== "the whole answer") break;
      announce();
      expect(chat.pane.scrollTop, `press ${presses + 1} moved nothing`).toBeGreaterThan(shown);
    }
    expect(presses).toBeGreaterThan(5);
    expect(chat.ring()).toBe("Mark reply helpful");
    expect(chat.part(PARTS).getBoundingClientRect().bottom).toBeLessThanOrEqual(PANE_BOTTOM + 4);
  });

  it("the ring did follow, late: round the whole answer once more, the next Down steps into a part again", async () => {
    const chat = drawChat();
    await chat.rightFromMenu();
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 1");
    await chat.rightFromMenu(0);
    expect(chat.ring()).toBe("the whole answer");
    await chat.down();
    expect(chat.ring()).toBe("Answer, part 1");
  });
});
