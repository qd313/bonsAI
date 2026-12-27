/**
 * Title: Back on Main, every picture shows the place that was left
 *
 * Purpose: Read on the Deck on 26 December (workshop:test-evidence/plan118-B0-COME-BACK.json). An answer that ended while
 * another tab was open came back folded, its place lost, 3 of 3. An old one came back through the top of the page (about
 * 350 ms) and its very end (about 70 ms), 4 of 4. These tests look at the page before each picture, as the Deck draws it:
 * Main first, Steam's highlight 340 ms later on the whole answer with the page scrolled to its end.
 *
 * Used for: holdPlaceOnReturn.ts, useLiveTurnTwin.ts, answerBubbleElRegistry.ts and answerBubbleReturn.ts together.
 *
 * Does not: Know whether Steam moves the page after bonsAI's own look and before the picture. Only the Deck shows that.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";

import { dockChipsStop, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { ANSWER, drawLongAnswerChat, PANE_TOP } from "../../../test-harness/longAnswerPanel";
import { useBonsaiPluginShell } from "../../plugin-shell/useBonsaiPluginShell";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const kit = transcriptPanelEachTest();
beforeEach(() => void vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

const PICTURE_MS = 16;
const STEAM_RINGS_AFTER_MS = 340;
const QUESTION = "how do I build a Scout";
const OLDER = { id: "older", question: "hello", answer: "Hello.", askedAt: 1 };
const saved = (id: string) => ({ id, question: QUESTION, answer: ANSWER, askedAt: 2 });

type Changed = Partial<MainTabChatTranscriptProps>;
/** The answer being written; the same answer finished and saved; an old answer that was opened. */
const WRITING = { isAsking: true, activeChatSlotId: "chat-1", askThreadCollapsed: [OLDER], expandedTurnKey: "live" } as unknown as Changed;
let SAVED: Changed;
/* A name of its own for each test: whether an answer is folded is remembered by it. */
let nth = 0;
beforeEach(() => {
  const id = `turn-${(nth += 1)}`;
  SAVED = {
    isAsking: false, activeChatSlotId: "chat-1", askThreadCollapsed: [OLDER, saved(id)], expandedTurnKey: id,
    askThreadDisplayQuestion: "", ollamaResponse: ANSWER,
  } as unknown as Changed;
});

describe.each([
  ["the page has the browser's focus", true],
  ["the page has lost the browser's focus", false],
])("LB and RB, %s", (_, focused) => {
  function onPart(n: number, top: number, props: Changed) {
    const chat = drawLongAnswerChat(kit, { dockTop: 655, props });
    const view = chat.page.doc.defaultView!;
    view.requestAnimationFrame = (look) => view.parent.setTimeout(() => look(0), PICTURE_MS);
    view.cancelAnimationFrame = (id) => view.parent.clearTimeout(id);
    const shell = renderHook(() => useBonsaiPluginShell({ getSessionSnapshot: () => ({}) as never }));
    chat.walk.put(`Answer, part ${n}`);
    chat.pane.scrollTop += chat.part(n).getBoundingClientRect().top - PANE_TOP - top;
    chat.page.setFocused(focused);
    const show = (tab: string) => act(() => shell.result.current.onTabsShowTab(tab));
    const pictures: number[] = [];
    /** The page at each picture for `ms`, read after every look of the plugin before it. */
    const watch = async (ms: number) => {
      for (let t = 0; t < ms; t += PICTURE_MS) {
        await act(async () => void (await vi.advanceTimersByTimeAsync(PICTURE_MS)));
        pictures.push(chat.pane.scrollTop);
      }
    };
    return {
      ...chat,
      pictures,
      show,
      away: async () => (show("search"), await chat.leaveMain()),
      /** As the Deck does it: the page, 340 ms later the highlight, and Steam's glide for the part a moment after. */
      async back() {
        show("main");
        chat.drawMainOnly();
        pictures.push(chat.pane.scrollTop);
        await watch(STEAM_RINGS_AFTER_MS);
        chat.steamRingsAnswer();
        await watch(96);
        chat.pane.scrollTop -= 22.7;
        await watch(1200);
      },
      watch,
      stands: () => [chat.ring(), Math.round(chat.page.ring()!.getBoundingClientRect().top - PANE_TOP) || 0],
    };
  }

  it.each([[2, 0], [11, 116], [22, 200]])("an old answer, part %d: the same place in every picture", async (n, top) => {
    const chat = onPart(n, top, SAVED);
    const [before, at] = [chat.stands(), chat.pane.scrollTop];
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(before);
    expect(chat.pictures.filter((st) => Math.abs(st - at) > 1)).toEqual([]);
  });

  it.each([[2, 0], [11, 116]])("the answer ended meanwhile, part %d: open, the same part, the same place", async (n, top) => {
    const chat = onPart(n, top, WRITING);
    const [before, at] = [chat.stands(), chat.pane.scrollTop];
    await chat.away();
    chat.change(SAVED);
    await chat.back();
    expect(chat.pane.textContent).not.toContain("Show the rest");
    expect(chat.stands()).toEqual(before);
    expect(chat.pictures.filter((st) => Math.abs(st - at) > 1)).toEqual([]);
    /* Later nothing folds it away either while the highlight is in it. */
    await chat.watch(2500);
    expect(chat.stands()).toEqual(before);
  });

  it("still being written: the same place in every picture, not the newest line", async () => {
    const chat = onPart(11, 116, WRITING);
    const [before, at] = [chat.stands(), chat.pane.scrollTop];
    await chat.away();
    await chat.back();
    expect(chat.stands()).toEqual(before);
    expect(chat.pictures.filter((st) => Math.abs(st - at) > 1)).toEqual([]);
  });

  it("the question's own row is not brought on screen over the place", async () => {
    const chat = onPart(11, 116, SAVED);
    const brought: (string | null)[] = [];
    (chat.page.doc.defaultView as unknown as { Element: typeof Element }).Element.prototype.scrollIntoView = function (this: Element) {
      brought.push(this.getAttribute("data-bonsai-turn-id"));
    };
    await chat.watch(100);
    brought.length = 0;
    await chat.away();
    await chat.back();
    expect(brought.filter(Boolean)).toEqual([]);
  });

  it("the answer ends just after the way back: the place stays", async () => {
    const chat = onPart(11, 116, WRITING);
    const before = chat.stands();
    await chat.away();
    chat.show("main");
    chat.drawMainOnly();
    await chat.watch(100);
    chat.change(SAVED);
    await chat.watch(200);
    chat.steamRingsAnswer();
    await chat.watch(1200);
    expect(chat.stands()).toEqual(before);
  });

  it("the answer ended while the highlight was in Steam's menu: Right brings it back to the part", async () => {
    const chat = onPart(11, 116, WRITING);
    const before = chat.stands();
    await chat.leftToMenu();
    chat.change(SAVED);
    await chat.rightFromMenu();
    await chat.watch(600);
    expect(chat.stands()).toEqual(before);
  });

  it("another chat opened meanwhile: the place is not put on its answer", async () => {
    const chat = onPart(11, 116, WRITING);
    await chat.away();
    chat.change({ ...SAVED, activeChatSlotId: "chat-2" });
    chat.show("main");
    chat.drawMainOnly();
    expect(chat.pane.scrollTop).toBe(0);
    chat.steamRingsAnswer();
    await chat.watch(1200);
    expect(chat.ring()).toBe("the whole answer");
  });

  it("a finger before the highlight is back: the page is the finger's", async () => {
    const chat = onPart(11, 116, SAVED);
    await chat.away();
    chat.show("main");
    chat.drawMainOnly();
    await chat.watch(50);
    act(() => void chat.pane.dispatchEvent(new Event("pointerdown", { bubbles: true })));
    chat.pane.scrollTop = 1000;
    await chat.watch(200);
    expect(chat.pane.scrollTop).toBe(1000);
  });

  it("Steam gives the highlight to the bottom row instead: it stays there, and the page is let go", async () => {
    const chat = onPart(11, 116, SAVED);
    await chat.away();
    chat.show("main");
    chat.drawMainOnly();
    await chat.watch(50);
    dockChipsStop(chat.page, () => true);
    const chips = chat.walk.byName("suggestion chips")!;
    chat.pane.appendChild(chips);
    act(() => chat.page.steamMove(chips));
    await chat.watch(50);
    chat.pane.scrollTop = 1000;
    await chat.watch(1200);
    expect(chat.ring()).toBe("suggestion chips");
    expect(chat.pane.scrollTop).toBe(1000);
  });

  it("after the way back, Down and Up walk on, no part twice, and nothing pulls the page", async () => {
    const chat = onPart(2, 0, WRITING);
    await chat.away();
    chat.change(SAVED);
    await chat.back();
    const trail = [chat.ring()];
    for (let i = 0; i < 12; i += 1) {
      await chat.down();
      if (chat.ring() !== trail[trail.length - 1]) trail.push(chat.ring());
    }
    expect(trail.length).toBeGreaterThan(5);
    expect(new Set(trail).size, trail.join(" > ")).toBe(trail.length);
    const up: string[] = [chat.ring()];
    for (let i = 0; i < 4; i += 1) {
      await chat.up();
      if (chat.ring() !== up[up.length - 1]) up.push(chat.ring());
    }
    expect(new Set(up).size, up.join(" > ")).toBe(up.length);
    expect(up.length).toBeGreaterThan(2);
  });
});
