/**
 * Title: "I beat Soul Master" and "Still stuck", pressed and walked on the real Ask tab
 *
 * Purpose: Pin what a person sees after a fight. Beaten: the green line, one Helpful, no message, saved. Still stuck: the
 * card with the saved steps, or the question at once when no list came with the answer, and one question however often
 * it is pressed. That it is asked once: still there after a change of tab, gone after closing the panel, gone after another
 * question. And the D-pad through the card, with the panel's page in the browser's focus and out of it, under Steam's
 * scroll three ways.
 *
 * Used for: useDidItWork.tsx, WhichStepCard.tsx and their wiring in MainTab.tsx.
 *
 * Does not: Decide when to ask (didItWork.test.ts), walk the pair itself (MainTabPresetRow.countWalk.test.tsx), or
 * measure real pixels.
 */
import { act, cleanup } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { askingAboutTheBoss, bossTurn, openPanelAfterTheFight, openPanel } from "../../test-harness/bossChat";
import { placeEndLine } from "../../test-harness/chatEndLine";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { Harness } from "../../test-harness/freshScreenshotMain";
import { stubReducedMotion } from "../../test-harness/reducedMotion";
import { leftsAt } from "../../test-harness/steamLeftPress";
import { glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import type { StrategyChecklistState } from "../../types/bonsaiUi";
import { resetDetailsSlotStore } from "../answer/details/detailsSlotStore";
import type { MainTabProps } from "../main-tab/MainTab";

vi.mock("@decky/ui", async () => {
  const ui = await (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi();
  const { withPanelNav } = await import("../../test-harness/lostFocusPanel");
  return { ...ui, TextField: withPanelNav(ui.TextField as React.ElementType) };
});

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const BOX = "question box";
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-note-card__btn, .bonsai-details-slot__line, [data-decky-ui='TextField']";
const names = (el: HTMLElement) => {
  if (el.matches("[data-decky-ui='TextField']")) return BOX;
  if (el.matches(".bonsai-chat-turn-row-body")) return "question";
  if (el.matches(".bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-details-slot__line")) return "Show details in the row";
  return null;
};

const LIST: StrategyChecklistState = {
  title: "Beat Soul Master",
  items: [
    { id: "1", label: "Learn his moves." },
    { id: "2", label: "One orb coming at you? Stand right beside him." },
    { id: "3", label: "Hit him from below while he makes orbs." },
  ],
  checkedIds: ["1"], chatSlotId: "chat", turnId: "boss-a",
};
const [FIRST, SECOND] = ["Learn his moves.", "One orb coming at you? Stand right besid"];

const ask = vi.fn(async (_q?: string, _o?: unknown) => {});
const rate = vi.fn();
let set: (over: Partial<MainTabProps>) => void = () => {};
let suggestions: 0 | 2 = 2;
function draw(over: Partial<MainTabProps> = {}) {
  const first: Partial<MainTabProps> = {
    ...askingAboutTheBoss(), suggestionCount: suggestions, onAskOllama: ask, onReplyFeedback: rate,
    lastExchange: { question: "How do I beat Soul Master?", answer: "Hit him from below while he makes orbs." }, ...over,
  };
  function Screen() {
    const [now, setNow] = useState(first);
    set = (o) => act(() => setNow((was) => ({ ...was, ...o })));
    return <Harness allowed={false} over={now} />;
  }
  return panel.draw(<Screen />, STAMP, names);
}
type Walk = ReturnType<typeof draw>;
const words = () => page().host.textContent ?? "";
const wait = (ms = 250) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());
const press = (s: Walk, name: string, times = 1) => {
  const el = s.byName(name);
  for (let i = 0; i < times; i++) act(() => el.click());
};
const marks = () => getRpcCallLog().filter((c) => c.method === "save_chat_slot_how_it_went").map((c) => c.args[0]);
const pairShown = () => page().host.querySelector('button[aria-label="Still stuck"], button[aria-label="I beat Soul Master"]') !== null;
const card = () => page().host.querySelector(".bonsai-which-step__list");
const buttons = () => Array.from(card()?.children ?? []).map((el) => el.textContent);
const drawAgain = (over?: Partial<MainTabProps>) => {
  cleanup();
  page().host.innerHTML = "";
  return draw(over);
};

let closePanel: () => void = () => {};
beforeEach(() => {
  stubReducedMotion(true);
  resetFakeDeckyRpc();
  setRpcHandler("save_chat_slot_how_it_went", () => ({ ok: true }));
  resetDetailsSlotStore();
  resetLeftEdgeForTests();
  ask.mockReset().mockResolvedValue(undefined);
  rate.mockClear();
  suggestions = 2;
  closePanel = openPanelAfterTheFight();
});

describe("the two buttons", () => {
  it.each([0, 2] as const)("stand where the suggestions were, with a count of %i, and the answer is marked as asked about", (count) => {
    suggestions = count;
    draw();
    expect(words()).toContain("I beat Soul Master");
    expect(words()).toContain("Still stuck");
    expect(marks()).toEqual([{ slot_id: "chat", turn_id: "boss-a", worked: false }]);
  });

  it("are not marked as asked while the first-time help button has their place", () => {
    const Help = () => <Harness allowed={false} helpChip over={askingAboutTheBoss()} />;
    panel.draw(<Help />, STAMP, names);
    expect(words()).not.toContain("Still stuck");
    expect(marks()).toEqual([]);
  });

  it.each<[string, number | undefined]>([
    ["from last month", Date.now() / 1000 - 30 * 86400],
    ["from the future, saved while the clock was wrong", Date.now() / 1000 + 86400],
    ["with no time", undefined],
  ])("do not come on a boss answer %s, and nothing is written into its chat", (_l, answeredAt) => {
    draw(askingAboutTheBoss({ answeredAt }));
    expect(pairShown()).toBe(false);
    expect(marks()).toEqual([]);
  });

  it("stay through a change of tab, with the mark read back from the chat", () => {
    draw();
    drawAgain(askingAboutTheBoss({ askedHowItWent: true }));
    expect(words()).toContain("Still stuck");
    expect(marks()).toHaveLength(1);
  });

  it("do not come a second time once the panel was closed", () => {
    vi.useFakeTimers({ now: Date.now(), toFake: ["Date"] });
    try {
      draw();
      closePanel();
      vi.setSystemTime(Date.now() + 1000);
      openPanel();
      drawAgain(askingAboutTheBoss({ askedHowItWent: true }));
      expect(words()).not.toContain("Still stuck");
    } finally {
      vi.useRealTimers();
    }
  });

  it("go away with another question, and are not there in another chat", () => {
    draw();
    set({ isAsking: true });
    expect(words()).not.toContain("Still stuck");
    set({ isAsking: false, askThreadCollapsed: [bossTurn({ askedHowItWent: true }), { ...bossTurn(), id: "n", answerId: "n-a", askedEntity: undefined }] });
    expect(words()).not.toContain("Still stuck");
    set({ activeChatSlotId: "other", askThreadCollapsed: [] });
    expect(words()).not.toContain("Still stuck");
  });
});

describe("I beat Soul Master", () => {
  it("closes the steps, draws the green line, counts one Helpful with no message, and is saved once", async () => {
    const s = draw({ strategyChecklist: LIST, onStrategyChecklistToggle: () => {} });
    expect(words()).toContain("Beat Soul Master");
    s.put("I beat Soul Master");
    press(s, "I beat Soul Master", 2);
    await wait();
    expect(words()).toContain("✓ Worked for you");
    expect(words()).toContain("Well done. The checklist is closed.");
    for (const gone of ["Beat Soul Master", "Was this helpful?"]) expect(words()).not.toContain(gone);
    expect(pairShown()).toBe(false);
    expect(rate.mock.calls).toEqual([["up", { quiet: true }]]);
    expect(marks().filter((m) => (m as { worked: boolean }).worked)).toEqual([{ slot_id: "chat", turn_id: "boss-a", worked: true }]);
    expect(ask).not.toHaveBeenCalled();
    expect(page().ring()?.closest(".bonsai-main-tab-dock"), "the highlight stays in the dock").not.toBeNull();
  });

  it("holds through a change of tab before the chat is read again, and says nothing of a list when none came", () => {
    const s = draw();
    press(s, "I beat Soul Master");
    drawAgain();
    expect(words()).toContain("✓ Worked for you");
    expect(words()).toContain("Well done.");
    expect(words()).not.toContain("The checklist is closed.");
    expect(words()).not.toContain("Still stuck");
  });

  it("an answer rated Helpful already is not counted twice", () => {
    press(draw({ liveReplyFeedbackRating: "up" }), "I beat Soul Master");
    expect(rate).not.toHaveBeenCalled();
  });
});

describe("Well done. under the answer", () => {
  /* Pressed with the line about to stand `underDock` px under the dock's top (minus: half hidden). */
  const beat = (focused: boolean, underDock: number, then: (s: Walk) => void = () => {}) => {
    page().setFocused(focused);
    const s = draw();
    glideEveryPress(page(), "padded");
    s.put("I beat Soul Master");
    press(s, "I beat Soul Master");
    const line = placeEndLine(page(), underDock);
    then(s);
    return line;
  };

  it.each([true, false])("comes up whole above the suggestions, panel focused: %s", async (focused) => {
    const line = beat(focused, -20);
    expect(line.bottomPastDock(), "half hidden to begin with").toBeGreaterThan(0);
    await wait(1100);
    expect(line.bottomPastDock()).toBeLessThanOrEqual(0);
  });

  it.each([true, false])("does not pull down somebody who scrolled up, panel focused: %s", async (focused) => {
    const line = beat(focused, 200);
    const at = line.scrolled();
    await wait(1100);
    expect(line.scrolled()).toBe(at);
  });

  it.each([true, false])("leaves the page alone while the highlight is up in the chat, panel focused: %s", async (focused) => {
    const line = beat(focused, -20, (s) => s.put("question"));
    const at = line.scrolled();
    await wait(1100);
    expect(line.scrolled()).toBe(at);
  });
});

describe("Still stuck", () => {
  it("with no list for this answer sends one question at once, and the highlight is on the question box", async () => {
    let started: () => void = () => {};
    ask.mockImplementation(() => new Promise<void>((r) => (started = r)));
    const s = draw({ strategyChecklist: { ...LIST, turnId: "another" } });
    s.put("Still stuck");
    press(s, "Still stuck", 2);
    expect(card()).toBeNull();
    expect(ring(s)).toBe(BOX);
    expect(ask).toHaveBeenCalledTimes(1);
    expect(ask.mock.calls[0]![0]).toMatch(/^\[Strategy follow-up\] Still stuck on Soul Master\. I did what you told me\.\n/);
    expect(ask.mock.calls[0]![1]).toEqual({ threadQuestionDisplay: "Still stuck on Soul Master.", keepQuestionBox: true, attachments: [] });
    /* The question could not start (no AI set up, say): the button works again. */
    await act(async () => started());
    press(s, "Still stuck");
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it.each([["at once", { ...LIST, turnId: "another" }, "Still stuck"], ["from the card", LIST, SECOND!]] as const)(
    "sent %s, the highlight is still on the question box once the question is out",
    async (_how, strategyChecklist, name) => {
      /* The real send takes the page's focus off whatever has it. */
      ask.mockImplementation(async () => void page().active()?.blur());
      const s = draw({ strategyChecklist });
      if (name !== "Still stuck") press(s, "Still stuck");
      await wait();
      press(s, name);
      await wait();
      expect(ask).toHaveBeenCalledTimes(1);
      expect([ring(s), s.nameOf(page().active())]).toEqual([BOX, BOX]);
    },
  );

  it("with a list shows its steps, a covered one still covered, and one press sends one question", async () => {
    ask.mockImplementation(() => new Promise<void>(() => {}));
    const s = draw({ ...askingAboutTheBoss({ way: { control: "auto", length: "balanced", thisOnce: true } }), strategyChecklist: LIST });
    press(s, "Still stuck");
    await wait();
    expect(words()).toContain("Which step goes wrong?");
    expect(buttons()).toEqual(["Learn his moves.", "One orb coming at you? Stand right beside him.", "Step 3", "Something else"]);
    expect(ask).not.toHaveBeenCalled();
    press(s, SECOND!, 2);
    press(s, "Something else");
    expect(ask).toHaveBeenCalledTimes(1);
    expect(ask.mock.calls[0]![0]).toContain("This goes wrong: One orb coming at you? Stand right beside him. Leave out what I already tried.");
    expect(ask.mock.calls[0]![1]).toMatchObject({ threadQuestionDisplay: "Still stuck on Soul Master. One orb coming at you.", answerControl: "auto" });
    expect(ring(s)).toBe(BOX);
    set({ isAsking: true });
    expect(card()).toBeNull();
  });

  it("the new answer says what was left out, and is not asked about", () => {
    draw({
      askThreadCollapsed: [
        bossTurn({ askedHowItWent: true }),
        bossTurn({ id: "n", answerId: "n-a", question: "[Strategy follow-up] Still stuck on Soul Master. This goes wrong: x. Leave out what I already tried.\n\nGive" }),
      ],
      expandedTurnKey: "n",
    });
    expect(words()).toContain("Left out what you already tried.");
    expect(pairShown()).toBe(false);
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("the card's D-pad, %s", (_f, focused) => {
  async function cardUp() {
    const s = draw({ strategyChecklist: LIST });
    s.put("Still stuck");
    page().setFocused(focused);
    press(s, "Still stuck");
    await wait();
    return s;
  }

  it("the highlight comes onto the first step; Left holds twice and then goes to Steam's menu, Right holds", async () => {
    const s = await cardUp();
    expect(ring(s)).toBe(FIRST);
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe(FIRST);
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: every step once going down to the box, and once going up to the answer", async (rule) => {
    const s = await cardUp();
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    s.put("question");
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", "section 0", onScreen);
    const steps = [FIRST, SECOND, "Step 3", "Something else"];
    expect(down.filter((x) => steps.includes(x)), down.join(" > ")).toEqual(steps);
    expect(down.at(-1)).toBe(BOX);
    expect(up.at(-1), up.join(" > ")).toBe("section 0");
    expect(up.filter((x) => steps.includes(x)), up.join(" > ")).toEqual([...steps].reverse());
  });

  it.each([["the first step", 0], ["a step further down", 2]])("B on %s sends nothing and goes back to Still stuck", async (_step, downs) => {
    const s = await cardUp();
    for (let i = 0; i < downs; i++) await s.press("onMoveDown");
    expect(await s.button("onCancelButton")).toBe(true);
    await wait();
    expect(card()).toBeNull();
    expect(ask).not.toHaveBeenCalled();
    expect(ring(s)).toBe("Still stuck");
  });

  it("once back there, Up from the box still comes in on the left button", async () => {
    const s = await cardUp();
    await s.button("onCancelButton");
    await wait(1100);
    await s.press("onMoveDown");
    expect(ring(s)).toBe(BOX);
    await s.press("onMoveUp");
    expect(ring(s)).toBe("I beat Soul Master");
  });
});
