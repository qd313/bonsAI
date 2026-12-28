/**
 * Title: The offer under the newest answer, on the real screens and walked with the D-pad
 *
 * Purpose: Pin what the line says and where it stands, that it comes late and in peace (the highlight, the page, a finger
 * and typed words are left alone), what each press does and that a double press does nothing more, that nothing changes
 * when the last check refuses, that it never offers more spoilers whatever is sent, what it gives way to, and that the
 * highlight ends on the question box whenever the line goes under it, with the page's focus there and gone.
 *
 * Used for: useSettingOfferRow.tsx, useStandingLine.tsx, goToSetting.ts and UnderAnswerSlot.tsx.
 *
 * Does not: Decide what is a wish (settingsWishOffer.test.ts, tests/test_settings_wish.py), or measure real pixels
 * (arrivesInPeace.test.tsx has a model of them).
 */
import { useState } from "react";
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { leftsAt } from "../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { beginAsk, holdLogQuestion, resetHeldLogQuestionForTests } from "../ask/flow/heldLogQuestion";
import { noteQuestionSent } from "../ask/flow/whoseWords";
import { resetFoldedTabsForTests } from "../folded-tabs/foldedTabsStore";
import { setPermissionBridge } from "../permissions/savePermission";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { resetBonsaiSettingJump } from "../search-tab/bonsaiSettingJump";
import { registerSearchTabSwitch } from "../search-tab/searchJumpStore";
import { changeSettingByAsking, publishSettingsForAsking } from "./askSettingsChange";
import { ASK_SETTINGS, askSetting } from "./askSettingsList";
import { setSettingLine } from "./askSettingLineStore";
import type { AskSettingsNow } from "./askSettingsMatch";
import { DEFAULT_CAPABILITIES } from "./bonsaiSettingsSchema";
import { checkSettingsWishAfter, resetSettingsWishForTests } from "./settingsWish";
import * as fromWish from "./settingsWishOffer";
import { useSettingOfferRow } from "./useSettingOfferRow";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());
vi.mock("./settingsWishOffer", async (real) => ({ ...(await real<typeof import("./settingsWishOffer")>()) }));

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn, .bonsai-note-card__for";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};
const NOW: AskSettingsNow = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
};
const setters = Object.fromEntries(ASK_SETTINGS.flatMap((s) => (s.may === "change" ? [[s.setter, vi.fn()]] : [])));
const changed = () => Object.values(setters).flatMap((fn) => fn.mock.calls.map(([v]) => v));
const switchTab = vi.fn();
const [CHANGE, NO, GO, HELPFUL] = ["Change it", "No", "Take me there", "Mark reply helpful"];
const LARGE = { kind: "change", setting: "textSize", value: "Large" };

const screen = { gives: (_on: boolean) => {}, open: (_turn: string) => {}, chat: (_id: string) => {} };
function draw() {
  function Screen() {
    const [givesWay, gives] = useState(false);
    const [open, setOpen] = useState("b");
    const [chat, setChat] = useState("one");
    Object.assign(screen, { gives, open: setOpen, chat: setChat });
    const row = useSettingOfferRow({ chat, newestTurn: "b", givesWay });
    /* The other chat's answers are its own: the whole reply under the line goes with it. */
    const turns = chat === "one" ? [turn("a", "a"), turn("b", "b")] : [turn("c", "c"), turn("d", "d")];
    return <MainTabChatTranscript {...chatProps({ liveReplyFeedbackRating: null, underAnswerRows: (key) => [row(key)] }, turns, chat === "one" ? open : "d")} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
type Walk = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());
const line = () => page().host.querySelector(".bonsai-setting-line")?.textContent ?? null;
let request = 0;
/* A typed question of this chat was answered, and the AI behind it says `wish`. */
function wishFound(wish: unknown) {
  setRpcHandler("check_settings_wish", () => ({ wish }));
  const words = `sentence ${++request}`;
  noteQuestionSent({ sent: words, shown: words, fromBox: true, button: false, pictures: [], pcIp: "10.0.0.2" });
  act(() => checkSettingsWishAfter(request, words, "one"));
}
/* The offer stands, and its half second is over. */
async function offered(focused = true, wish: unknown = LARGE, on = BOX) {
  const s = draw();
  s.put(on);
  page().setFocused(focused);
  wishFound(wish);
  /* Two waits: what came in the first is only drawn at its end. */
  await wait(700);
  await wait(560);
  return s;
}

let dropSwitch = () => {};
beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsWishForTests();
  resetHeldLogQuestionForTests();
  resetFoldedTabsForTests();
  resetBonsaiSettingJump();
  resetLeftEdgeForTests();
  setSettingLine(null);
  switchTab.mockClear();
  Object.values(setters).forEach((fn) => fn.mockClear());
  publishSettingsForAsking(NOW, setters);
  dropSwitch = registerSearchTabSwitch(switchTab);
});
afterEach(() => {
  dropSwitch();
  cleanup();
  vi.restoreAllMocks();
  resetBonsaiSettingJump();
  publishSettingsForAsking(null, {});
  setPermissionBridge(null);
});

describe("what it says, and where", () => {
  it.each([
    ["a change", LARGE, `Change Text size to Large?${CHANGE}${NO}`],
    ["where a setting is", { kind: "where", setting: "answerLanguage" }, `Answer language is on the Settings tab, under About.${GO}${NO}`],
    ["a wish about a setting that is only shown", { kind: "change", setting: "permDownloads", value: "On" }, `Internet downloads are on the Settings tab, under Permissions.${GO}${NO}`],
  ])("%s", async (_what, wish, says) => {
    await offered(true, wish);
    expect(line()).toBe(says);
    expect(changed()).toEqual([]);
  });

  it("stands between the newest answer and \"Was this helpful?\", and under no older one", async () => {
    await offered();
    const row = page().host.querySelector(".bonsai-chat-reply-actions")!;
    expect(row.textContent).toMatch(/^Change Text size to Large\?Change itNoWas this helpful\?/);
    act(() => screen.open("a"));
    expect(line()).toBeNull();
    act(() => screen.open("b"));
    expect(line()).not.toBeNull();
  });
});

describe("whatever is sent, it never offers more spoilers", () => {
  const MORE = [
    ["the covers off", { kind: "change", setting: "hideSpoilers", from: true, to: false }, { kind: "change", setting: "hideSpoilers", value: "Off" }],
    ["Hide less", { kind: "change", setting: "spoilerTier", from: "default", to: "open" }, { kind: "change", setting: "spoilerTier", value: "Hide less" }],
  ] as const;
  it.each(MORE)("%s: named by the AI, no line comes", async (_name, _offer, wish) => {
    await offered(true, wish);
    expect(line()).toBeNull();
  });

  it.each(MORE)("%s: even when the check before this one lets it through", async (_name, offer) => {
    vi.spyOn(fromWish, "offerFromWish").mockReturnValue({ ...offer });
    await offered();
    expect(fromWish.offerFromWish).toHaveBeenCalled();
    expect(line()).toBeNull();
    expect(changeSettingByAsking(offer.setting, offer.to)).toBeNull();
    expect(changed()).toEqual([]);
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it.each([BOX, HELPFUL, "Show details", "section 0"])("it comes while the highlight stays on %s, and the page stays", async (on) => {
    const s = draw();
    s.put(on);
    page().setFocused(focused);
    const [held, pane] = [page().ring(), page().host.querySelector<HTMLElement>(".TabContentsScroll")!];
    pane.scrollTop = 40;
    const moved = page().transfers.length;
    wishFound(LARGE);
    await wait(1100);
    expect(line()).not.toBeNull();
    expect(page().ring()).toBe(held);
    expect(page().transfers.length).toBe(moved);
    expect(pane.scrollTop).toBe(40);
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet it once, in its place", async (rule) => {
    const s = await offered(focused);
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    s.put("section 0");
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", "section 0", onScreen);
    expect(down[down.indexOf(CHANGE) + 1], down.join(" > ")).toBe(HELPFUL);
    expect(down.at(-1)).toBe(BOX);
    for (const trail of [down, up]) expect(trail.filter((n) => n === CHANGE || n === NO), trail.join(" > ")).toEqual([CHANGE]);
    expect(up[up.indexOf(CHANGE) - 1], up.join(" > ")).toBe(HELPFUL);
  });

  it("Right is No and holds, Left is Change it again, holds twice, and the third goes to Steam's menu", async () => {
    const s = await offered(focused);
    s.put(CHANGE);
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe(NO);
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe(NO);
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(ring(s)).toBe(CHANGE);
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it("Change it, twice fast: changed once, the highlight on Undo, and Undo not pressed; later it is", async () => {
    const s = await offered(focused);
    s.put(CHANGE);
    await s.button("onOKButton");
    expect(line()).toBe("Text size is now Large.Undo");
    expect(ring(s)).toBe("Undo");
    await wait(200);
    await s.button("onOKButton");
    expect(changed()).toEqual(["large"]);
    await wait(400);
    await s.button("onOKButton");
    await s.button("onOKButton");
    expect(line()).toContain("Text size is Normal again.");
    await wait(400);
    expect(changed()).toEqual(["large", "normal"]);
    expect(line()).toBe("Text size is Normal again.");
    expect(ring(s)).toBe(BOX);
  });

  it("No, twice fast: the second press meets the same line, then the highlight is on the question box", async () => {
    const s = await offered(focused);
    s.put(NO);
    await s.button("onOKButton");
    await wait(300);
    expect(ring(s)).toBe(NO);
    await s.button("onOKButton");
    await wait(900);
    expect(line()).toBeNull();
    expect(ring(s)).toBe(BOX);
    expect(changed()).toEqual([]);
    wishFound(LARGE);
    await wait(560);
    expect(line(), "not offered again in this chat").toBeNull();
  });

  it.each([
    ["the next question", () => void beginAsk()],
    ["another chat", () => screen.chat("two")],
    ["something else that asks", () => screen.gives(true)],
    ["the setting changed on its tab", () => publishSettingsForAsking({ ...NOW, chatTextSize: "large" }, setters)],
  ])("it goes under the highlight with %s: the highlight is on the question box", async (_why, happens) => {
    const s = await offered(focused);
    s.put(NO);
    act(() => void happens());
    await wait(300);
    expect(line()).toBeNull();
    expect(ring(s)).toBe(BOX);
    expect(changed()).toEqual([]);
  });

  it("Take me there shows the tab, and the offer is over", async () => {
    const s = await offered(focused, { kind: "where", setting: "speechModel" });
    s.put(GO);
    await s.button("onOKButton");
    expect(switchTab.mock.calls).toEqual([["settings"]]);
    expect(line()).toBeNull();
  });
});

describe("it comes late, and in peace", () => {
  const hear = (type: string) =>
    act(() => void page().doc.body.dispatchEvent(new (page().doc.defaultView as unknown as typeof globalThis).Event(type, { bubbles: true })));

  it.each(["scroll", "input", "vgp_onbuttondown"])("not while there is %s after %s", async (type) => {
    draw();
    wishFound(LARGE);
    for (let i = 0; i < 6; i++) {
      hear(type);
      await wait(150);
      expect(line()).toBeNull();
    }
    await wait(600);
    expect(line()).not.toBeNull();
  });

  it("not under a finger that is down", async () => {
    draw();
    hear("touchstart");
    wishFound(LARGE);
    await wait(900);
    expect(line()).toBeNull();
    hear("touchend");
    await wait(1100);
    expect(line()).not.toBeNull();
  });

  it("a press right as it comes does nothing: the finger was on its way to what stood there", async () => {
    draw();
    wishFound(LARGE);
    await wait(100);
    const button = () => Array.from(page().host.querySelectorAll<HTMLElement>(".bonsai-note-card__btn")).find((b) => b.textContent === CHANGE)!;
    act(() => button().click());
    expect(changed()).toEqual([]);
    await wait(560);
    act(() => button().click());
    expect(changed()).toEqual(["large"]);
  });

  it("not at all when a question was asked while the AI was still being asked", async () => {
    draw();
    let answer: (v: unknown) => void = () => {};
    const words = "make it larger for me";
    setRpcHandler("check_settings_wish", () => new Promise((r) => (answer = r)));
    noteQuestionSent({ sent: words, shown: words, fromBox: true, button: false, pictures: [], pcIp: "10.0.0.2" });
    act(() => checkSettingsWishAfter(9001, words, "one"));
    beginAsk();
    await act(async () => answer({ wish: LARGE }));
    await wait(700);
    expect(line()).toBeNull();
  });
});

it("the last word is the change's own: under a Kids lock that came meanwhile nothing changes and the line goes", async () => {
  const entry = askSetting("textSize") as { underKidsLock: boolean };
  const s = await offered();
  entry.underKidsLock = false;
  setPermissionBridge({
    enabled: false, kidsLockActive: true, capabilities: { ...DEFAULT_CAPABILITIES }, setCapabilities: () => {},
    onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (close) => close(),
  });
  try {
    s.put(CHANGE);
    await s.button("onOKButton");
    await wait(900);
    expect(changed()).toEqual([]);
    expect(line()).toBeNull();
    expect(ring(s)).toBe(BOX);
  } finally {
    entry.underKidsLock = true;
  }
});

it("after Change it the line stays through another tab, and Undo with it", async () => {
  const s = await offered();
  s.put(CHANGE);
  await s.button("onOKButton");
  cleanup();
  page().host.innerHTML = "";
  draw();
  expect(line()).toBe("Text size is now Large.Undo");
  act(() => screen.gives(true));
  expect(line(), "it is no offer, so it gives way to nothing").toBe("Text size is now Large.Undo");
});

describe("on the real Ask tab", () => {
  const PROPS = { askThreadCollapsed: [turn("a", "a"), turn("b", "b")], expandedTurnKey: "b", activeChatSlotId: "one" };
  const tab = (over = {}) => panel.draw(<MainTabHarness calls={newMainTabCalls()} overrides={{ ...PROPS, ...over }} />, STAMP, names);

  it("stands under the newest answer", async () => {
    tab();
    wishFound(LARGE);
    await wait(100);
    expect(line()).toContain("Change Text size to Large?");
  });

  it("not while an answer is written", async () => {
    tab({ isAsking: true });
    wishFound(LARGE);
    await wait(100);
    expect(line()).toBeNull();
  });

  it.each([
    ["a crash question's card", () => holdLogQuestion({ question: "Why did it crash?", picture: null })],
    ["the card that shows the way", () => holdLogQuestion({ question: "where is it?", picture: null, wayTo: { setting: "textSize", showsMore: false } })],
    ["a line of an order done at once", () => setSettingLine({ kind: "already", place: "end", question: "make the text bigger", setting: "textSize", value: "normal" })],
  ])("gives way to %s, for good", async (_what, stands) => {
    tab();
    wishFound(LARGE);
    await wait(100);
    act(() => stands());
    await wait(50);
    expect(page().host.textContent).not.toContain("Change Text size");
    act(() => {
      resetHeldLogQuestionForTests();
      setSettingLine(null);
    });
    await wait(600);
    expect(page().host.textContent).not.toContain("Change Text size");
  });
});
