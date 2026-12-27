/**
 * Title: The Session panel in Show details, walked with the panel's page in and out of the browser's focus
 * Purpose: Pin what the Deck read with the page's focus gone (workshop:test-evidence/plan114-B7-DETAILS-LOST.json):
 *          Down from "Sum up again" jumped over "What the AI remembers" and "Rename" to the first question, Up from
 *          that question went straight to the Session chip, 2 of 2 each way, and A on the chip left the ring there.
 *          With the page's focus every one of them is met, press for press as below.
 * Used for: SessionSumUpSection.tsx and SessionTitleOffer.tsx (their own Steam nav nodes), through the real transcript.
 * Solves: The same presses must give the same stops in both states. The card's text is made one step too long for
 *         its box, so the card takes two presses each way. Walked still and under Steam's three scroll rules.
 * Does not: Measure real pixels, or model the dock's lift (useDockClearanceOnFocus.ts has its own tests).
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { glideEveryPress, transcriptPanelEachTest } from "../../../test-harness/transcriptPanelWalk";
import { WALK_RULES } from "../../../test-harness/deckAnswerWalk";
import type { MoveKey } from "../../../test-harness/lostFocusPanel";
import { leftsAt } from "../../../test-harness/steamLeftPress";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import type { ChatSumUpState } from "../../chats/sum-up/chatSumUpModel";
import type { TransparencySnapshot } from "../../../types/inputTransparency";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();

const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-chip-ladder-chip, .bonsai-sumup-btn, .bonsai-sumup-card, .bonsai-sumup-offer-btn, .bonsai-details-session-row";
const SESSION = "Session chip";
const CARD = "What the AI remembers";
const SUM_UP = "Sum up again";
const [FIRST, SECOND] = ["who are the Mantis Lords", "how do I beat them"];

const SNAPSHOT = {
  ...turn("x", "x").transparency,
  context_chips: [
    { id: "kb", rank: 1, label: "KB search", attached: true, tier_class: "", body: { title: "KB search", paths: [], bullets: ["a note"] } },
  ],
} as unknown as TransparencySnapshot;
const saved = (id: string, question: string) => ({ ...turn(id, question), transparency: SNAPSHOT });

const SUM_UP_STATE: ChatSumUpState = {
  summary: {
    text: "Playing Hollow Knight.\n- Asked about the Mantis Lords.",
    covers_through_turn_id: "t-1", turns_covered: 9, oldest_turns_unread: 0, hidden_notes_left_out: 0,
    written_at: "2026-12-23T12:00:00.000Z", suggested_title: "Mantis Lords plan",
  } as ChatSumUpState["summary"],
  canSumUp: true, questionsAfterSummary: 2, summingUp: false, summingUpSeconds: null, otherJobRunning: false,
  startSumUp: () => {}, stopSumUp: () => {},
};

const names = (el: HTMLElement) =>
  el.classList.contains("bonsai-chip-ladder-chip--session") ? SESSION
  : /^(Rename|Keep):/.test(el.getAttribute("aria-label") ?? "") ? el.textContent
  : null;

/** The transcript with Show details open on the Session chip, the ring on it. */
async function drawOnSessionChip() {
  const page = panel.page();
  const props = chatProps(
    { chatSumUp: SUM_UP_STATE, transparencySnapshot: SNAPSHOT, onRetryLastResponse: () => {} },
    [saved("t-1", FIRST), saved("t-2", SECOND)],
    "t-2",
  );
  const walk = panel.draw(<MainTabChatTranscript {...props} />, STAMP, names);
  await act(async () => page.host.querySelector<HTMLElement>(".bonsai-chat-details-divider")!.click());
  walk.put(SESSION);
  await act(async () => void (await Promise.resolve()));
  /* One step more text than the card shows. */
  const text = page.host.querySelector<HTMLElement>(".bonsai-sumup-card-text")!;
  let top = 0;
  Object.defineProperty(text, "clientHeight", { value: 190 });
  Object.defineProperty(text, "scrollHeight", { value: 286 });
  Object.defineProperty(text, "scrollTop", { get: () => top, set: (v: number) => (top = v) });
  const at = () => walk.nameOf(page.ring());
  const presses = async (key: MoveKey, count: number) => {
    const trail: string[] = [];
    for (let i = 0; i < count; i++) {
      await walk.press(key);
      trail.push(at());
      expect(walk.nameOf(page.active()), `the page's focus is not where the ring is: ${trail.join(" -> ")}`).toBe(at());
    }
    return trail;
  };
  return { page, walk, at, presses };
}

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("the Session panel, %s", (_name, focused) => {
  it.each(WALK_RULES.map((rule) => [rule ?? "no scroll", rule] as const))(
    "every stop is met Down and Up, the card with two presses (%s)",
    async (_rule, rule) => {
      const { page, presses } = await drawOnSessionChip();
      if (rule) glideEveryPress(page, rule);
      page.setFocused(focused);
      expect(await presses("onMoveDown", 6)).toEqual([SUM_UP, CARD, CARD, "Rename", FIRST, SECOND]);
      expect(await presses("onMoveUp", 6)).toEqual([FIRST, "Rename", CARD, CARD, SUM_UP, SESSION]);
    },
  );

  it.each([SUM_UP, CARD, "Rename", FIRST, SECOND])("Left holds twice on %s and the third goes to Steam's menu", async (name) => {
    const { page, walk } = await drawOnSessionChip();
    page.setFocused(focused);
    expect(leftsAt(walk.byName(name), { ring: page.ring, move: page.steamMove })).toEqual(["held", "held", "out"]);
  });

  it.each([SUM_UP, CARD, FIRST, SECOND])("Right on %s holds: nothing lies to its right", async (name) => {
    const { page, walk, at } = await drawOnSessionChip();
    page.setFocused(focused);
    act(() => page.steamMove(walk.byName(name)));
    let said = "";
    act(() => void (said = page.press("onMoveRight")));
    expect(said).toBe("claimed");
    expect(at()).toBe(name);
  });

  it("A on the Session chip puts the ring on Sum up again", async () => {
    const { page, walk, at } = await drawOnSessionChip();
    page.setFocused(focused);
    await walk.button("onOKButton");
    expect(at()).toBe(SUM_UP);
  });

  it("Right and Left go between Rename and Keep, and Up from Keep is the card", async () => {
    const { page, walk, at, presses } = await drawOnSessionChip();
    walk.put("Rename");
    page.setFocused(focused);
    expect(await presses("onMoveRight", 1)).toEqual(["Keep"]);
    expect(await presses("onMoveLeft", 1)).toEqual(["Rename"]);
    await presses("onMoveRight", 1);
    await presses("onMoveUp", 1);
    expect(at()).toBe(CARD);
  });
});
