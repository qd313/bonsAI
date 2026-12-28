/**
 * Title: A question that was sent with a screenshot carries the picture sign
 *
 * Purpose: Pin what a person sees (board 25, tab 4, way b4-B): a small badge with the picture sign on the upper right
 * corner of the question's bubble, on the newest question and on older ones, with the number from two pictures up, named
 * for a screen reader. It is never a D-pad stop, never takes a place in the line and never moves the question's words.
 * The number comes from what was sent, and in a chat opened again from what the chat file saved.
 *
 * Used for: buildTurnHeaderElement.tsx and pictureBadge.tsx (what is drawn), questionPictures.ts (the question on its
 * way), chatSlotTurns.ts and useChatSlots.ts (a saved chat), questionBubble.ts (where the badge sits).
 *
 * Does not: Measure the drawn page: jsdom lays nothing out. The sizes are checked in a browser.
 */
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { noteQuestionSent } from "../../ask/flow/whoseWords";
import { picturesOfLiveQuestion } from "../../ask/flow/questionPictures";
import { turnsToCollapsedTurns } from "../../chats/slots/chatSlotTurns";
import { useChatSlots } from "../../chats/slots/useChatSlots";
import * as chatSlotsApi from "../../chats/slots/chatSlotsApi";
import { activate, LINE, openEarlier, renderChat, turn } from "../../../test-harness/earlierListTestKit";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { buildQuestionBubbleSection } from "./questionBubble";
import { TEXT_SCALE, TEXT_SCALE_VAR } from "../../../shared/text-size/chatTextSize";

/* Steam's Focusable with its handlers kept, so the "N earlier" lines can be pressed. */
vi.mock("@decky/ui", async () => (await import("../../../test-harness/earlierListNavStub")).deckyUiWithNavNodes());

vi.mock("../../chats/slots/chatSlotsApi", () => ({
  listChatSlots: vi.fn(async () => []),
  getChatSlot: vi.fn(async () => null),
  createChatSlot: vi.fn(async () => null),
  deleteChatSlot: vi.fn(async () => true),
  renameChatSlot: vi.fn(async () => null),
  keepChatTitle: vi.fn(async () => true),
}));

const SIGN = '.bonsai-chat-turn-row-header [role="img"][aria-label$="screenshot"], .bonsai-chat-turn-row-header [role="img"][aria-label$="screenshots"]';

const ref = (name: string) => ({ path: `/shots/${name}`, name, source: "recent", app_id: "" });

function asked(id: string, question: string, pictures = 0): AskThreadCollapsedTurn {
  return { ...turn(id, question), attachments: Array.from({ length: pictures }, (_, i) => ref(`${id}-${i}.jpg`)) };
}

/** The question bubble with these words, in the drawn chat. */
function bubble(container: HTMLElement, words: string): HTMLElement {
  const found = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-chat-turn-row-header")).find(
    (h) => h.querySelector(".bonsai-chat-turn-row-title")?.textContent === words,
  );
  expect(found, `no bubble for "${words}"`).toBeTruthy();
  return found!;
}

/** What a screen reader calls the sign on this question, or null when it has none. */
const signName = (container: HTMLElement, words: string) =>
  bubble(container, words).querySelector('[role="img"]')?.getAttribute("aria-label") ?? null;

describe("the picture sign on a saved question", () => {
  const two = [asked("a", "Which charm first?", 1), asked("c", "Is this a good spot?", 2)];

  it("is on the newest question and on the older one above it, and on none that had no screenshot", () => {
    const { container } = renderChat({}, two, "c");

    expect(signName(container, "Which charm first?")).toBe("1 screenshot");
    expect(container.querySelectorAll(SIGN)).toHaveLength(2);
    const none = renderChat({}, [asked("b", "How do I make money?"), asked("d", "Is that all?")], "d");
    expect(none.container.querySelectorAll(SIGN)).toHaveLength(0);
  });

  it("is on the rows of the opened 'N earlier' list too", () => {
    const list = [
      asked("a", "Which charm first?", 1),
      asked("b", "How do I make money?"),
      asked("c", "What does this sign say?", 2),
      asked("d", "Is this a good spot?"),
    ];
    const { container, stamp } = renderChat({}, list, "d");
    openEarlier(container, stamp);
    /* The questions carry no date, so they all stand under one day line, shut until it is pressed. */
    activate(Array.from(container.querySelectorAll<HTMLElement>(LINE)).at(-1)!);
    stamp();

    expect(signName(container, "Which charm first?")).toBe("1 screenshot");
    expect(signName(container, "How do I make money?")).toBeNull();
    expect(signName(container, "What does this sign say?")).toBe("2 screenshots");
  });

  it("shows the number from two pictures up, and none for one", () => {
    const { container } = renderChat({}, two, "c");

    expect(signName(container, "Is this a good spot?")).toBe("2 screenshots");
    expect(bubble(container, "Is this a good spot?").querySelector('[role="img"]')!.textContent).toBe("2");
    expect(bubble(container, "Which charm first?").querySelector('[role="img"]')!.textContent).toBe("");
  });

  it("leaves the question's own words as they were", () => {
    const { container } = renderChat({}, two, "c");

    const title = bubble(container, "Is this a good spot?").querySelector(".bonsai-chat-turn-row-title")!;
    expect(title.textContent).toBe("Is this a good spot?");
    expect(title.querySelector('[role="img"]')).toBeNull();
  });

  it("is no D-pad stop, and stands outside the newest question's two stops", () => {
    const stops = '[data-decky-ui="Focusable"], button';
    const plain = renderChat({}, [asked("a", "Which charm first?"), asked("c", "Is this a good spot?")], "c");
    const without = plain.container.querySelectorAll(stops).length;
    plain.unmount();
    const { container } = renderChat({}, two, "c");

    expect(container.querySelectorAll(stops)).toHaveLength(without);
    const sign = bubble(container, "Is this a good spot?").querySelector<HTMLElement>('[role="img"]')!;
    expect(sign).not.toBeNull();
    expect(sign.closest(".bonsai-chat-turn-row-body, .bonsai-turn-retry-corner-slot")).toBeNull();
    expect(sign.hasAttribute("tabindex")).toBe(false);
    expect(sign.matches(stops)).toBe(false);
  });
});

describe("a chat opened again", () => {
  const saved = (refs?: { path: string; name: string; source: string }[]) =>
    turnsToCollapsedTurns([
      { id: "u1", role: "user", text: "Where do I go?", created_at: 1, request_id: 1, attachment_refs: refs },
      { id: "a1", role: "assistant", text: "Left.", created_at: 2, request_id: 1 },
    ] as never);

  it("shows the sign from what the chat saved", () => {
    const { container } = renderChat({}, saved([ref("x.jpg")]).collapsed, "u1");

    expect(signName(container, "Where do I go?")).toBe("1 screenshot");
  });

  it("shows none for a chat file from before pictures were saved", () => {
    const { container } = renderChat({}, saved(undefined).collapsed, "u1");

    expect(container.querySelectorAll(SIGN)).toHaveLength(0);
  });

  it("counts the pictures of a question the file still owes an answer to", async () => {
    vi.mocked(chatSlotsApi.getChatSlot).mockResolvedValue({
      id: "s1",
      label: "A chat",
      turns: [{ id: "u9", role: "user", text: "What is this place?", created_at: 1, attachment_refs: [ref("y.jpg")] }],
    } as never);
    const { result } = renderHook(() =>
      useChatSlots({
        activeSlotIdRef: { current: null },
        setAskThreadCollapsed: vi.fn(),
        setAskThreadDisplayQuestion: vi.fn(),
        setExpandedTurnKey: vi.fn(),
        isSlotGenerating: () => false,
      }),
    );

    await act(async () => {
      await result.current.selectSlot("s1");
    });

    expect(picturesOfLiveQuestion("What is this place?", null)).toBe(1);
  });
});

describe("the picture sign on the question on its way", () => {
  const send = (words: string, pictures: number) =>
    noteQuestionSent({
      sent: words,
      shown: words,
      fromBox: true,
      button: false,
      pictures: Array.from({ length: pictures }, (_, i) => ref(`live-${i}.jpg`)),
      pcIp: "",
    });

  const live = (words: string, more: Record<string, unknown> = {}) =>
    renderChat({ askThreadDisplayQuestion: words, lastExchange: null, transparencySnapshot: null, isAsking: true, ...more }, [], "live");

  it("is there while the answer is on its way", () => {
    send("Where am I now?", 1);
    const { container } = live("Where am I now?");

    expect(signName(container, "Where am I now?")).toBe("1 screenshot");
  });

  it("stays on a question that was stopped", () => {
    send("Which way is safer?", 2);
    const { container } = live("Which way is safer?", { isAsking: false, askStopped: true });

    expect(signName(container, "Which way is safer?")).toBe("2 screenshots");
  });

  it("is not on a question that was sent without a picture", () => {
    send("Same words as before?", 1);
    send("Same words as before?", 0);
    const { container } = live("Same words as before?");

    expect(container.querySelectorAll(SIGN)).toHaveLength(0);
  });

  it("is not carried over to a question with other words", () => {
    send("The one with the picture", 1);
    const { container } = live("Another one entirely");

    expect(container.querySelectorAll(SIGN)).toHaveLength(0);
  });

  it("takes the answered exchange's own pictures once the answer has landed", () => {
    send("Try this again", 0);
    const { container } = live("Try this again", {
      isAsking: false,
      ollamaResponse: "Do this.",
      lastExchange: { question: "Try this again", answer: "Do this.", attachments: [ref("z.jpg")] },
    });

    expect(signName(container, "Try this again")).toBe("1 screenshot");
  });
});

describe("where the badge sits", () => {
  const rule = (css: string, selector: string) => css.slice(css.indexOf(selector)).split("}")[0]!;

  /* The badge's `top` in pixels with the Text size step at `scale`: its CSS sum, worked out. */
  const topAt = (badge: string, scale: number) => {
    const value = /top: ([^;]+?) !important/.exec(badge)![1]!;
    const sum = value
      .split(`var(${TEXT_SCALE_VAR}, 1)`).join(String(scale))
      .split("calc(").join("(")
      .split("max(").join("Math.max(")
      .split("px").join("");
    return new Function(`return ${sum};`)() as number;
  };

  it("is laid over the bubble's upper right corner and takes no room in it", () => {
    const badge = rule(buildQuestionBubbleSection(), ".bonsai-picture-badge {");

    expect(badge).toContain("position: absolute");
    expect(topAt(badge, TEXT_SCALE.normal)).toBe(-8); // as picked on board 25, tab 4
    expect(badge).toContain("right: -4px");
    expect(badge).not.toContain("margin");
  });

  /*
   * The top of the question's tallest letter below the bubble's inner edge: 6 of padding, then a third of the letter
   * size (11 times the Text size step). Read off the Deck, where at Tiny the badge's lower edge ran 1.1 points into
   * the "?" (plan118-T2-SIGN). The badge is 18 high.
   */
  it.each(["tiny", "small"] as const)("covers no letter of the question at Text size %s", (size) => {
    const badge = rule(buildQuestionBubbleSection(), ".bonsai-picture-badge {");
    const tallestLetterTop = 6 + 0.33 * 11 * TEXT_SCALE[size];

    expect(topAt(badge, TEXT_SCALE[size]) + 18).toBeLessThanOrEqual(tallestLetterTop);
  });

  it("stays where it was picked at Text size Normal and Large", () => {
    const badge = rule(buildQuestionBubbleSection(), ".bonsai-picture-badge {");

    expect([topAt(badge, TEXT_SCALE.normal), topAt(badge, TEXT_SCALE.large)]).toEqual([-8, -8]);
  });

  it("gives a bubble that has it no margin or padding of its own, so its words stay where they were", () => {
    const pictured = rule(buildQuestionBubbleSection(), ".bonsai-chat-turn-row-header--pictured {");

    expect(pictured).not.toMatch(/margin|padding/);
  });
});
