/**
 * Title: The offer in the place of an answer, on the real screens
 *
 * Purpose: Pin that a typed question takes along what may be offered and a button's words do not; that an offer puts
 * the typed words at the end of the chat with its card and no answer; what each press and B do; where the highlight
 * stands and moves; and that a closed panel, another chat, a Stop and a setting changed meanwhile lose nothing.
 *
 * Used for: useSettingWayCard.tsx, settingOfferEnding.ts, settingsWish.ts and the toast for an offer, with
 * useBonsaiAskOrchestration.ts and heldLogQuestion.ts.
 *
 * Does not: Say which words are a wish (tests/test_settings_wish.py), or what the back end does with the list
 * (tests/test_settings_wish_look.py).
 */
import { useRef, useState } from "react";
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, transcriptPanelEachTest } from "../../test-harness/transcriptPanelWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import { setPermissionBridge } from "../permissions/savePermission";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { publishSettingsForAsking } from "./askSettingsChange";
import { ASK_SETTINGS, askSetting } from "./askSettingsList";
import type { AskSettingsNow } from "./askSettingsMatch";
import { setSettingLine } from "./askSettingLineStore";
import { DEFAULT_CAPABILITIES } from "./bonsaiSettingsSchema";
import { resetSettingsWishForTests } from "./settingsWish";
import { useSettingLineCard } from "./useSettingLineCard";
import { useSettingWayCard } from "./useSettingWayCard";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn, .bonsai-note-card__for";
const names = (el: HTMLElement) =>
  el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header") ? `question ${el.textContent}` : null;
const NOW: AskSettingsNow = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
};
const setters = Object.fromEntries(ASK_SETTINGS.flatMap((s) => (s.may === "change" ? [[s.setter, vi.fn()]] : [])));
const changed = () => Object.values(setters).flatMap((fn) => fn.mock.calls.map(([v]) => v));
const WISH = "i'm on the tv from the couch and can't read a thing, blow the words right up";
const [CHANGE, LEAVE, AI, GO] = ["Change it", "Leave it", "Ask the AI instead", "Take me there"];
const LARGE = { kind: "change", setting: "textSize", value: "Large" };
const CARD = `Change Text size to Large?${CHANGE}${LEAVE}${AI}`;

const screen = {
  box: "",
  type: (_w: string) => {},
  shows: (_on: boolean) => {},
  chat: (_id: string | null) => {},
  chatNow: null as string | null,
  ask: async (_q?: string, _o?: object) => {},
  stop: () => {},
  picture: (_p: boolean) => {},
};
const takenBack = vi.fn();
const chatsMade: string[] = [];

/* The Ask tab as MainTab.tsx and index.tsx wire it, down to what a waiting card touches. */
function draw(startChat: string | null = "one") {
  function Screen() {
    const [box, setBox] = useState("");
    const [shows, setShows] = useState(true);
    const [chat, setChat] = useState(startChat);
    const [picture, setPicture] = useState(false);
    const slot = useRef(startChat);
    slot.current = chat;
    const goTo = (id: string | null) => {
      slot.current = id;
      setChat(id);
    };
    const [fixed] = useState(() => ({
      desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: "speed" as const,
      setUnifiedInput: setBox, unifiedInputPersistenceMode: "no_persist" as const, effectiveOllamaPcIp: "127.0.0.1:11434",
      setSelectedAttachment: () => {}, syncSettingsFromDisk: async () => undefined, unifiedInputFieldLayerRef: { current: null },
      unifiedInputHostRef: { current: null }, setNavigationMessage: () => {}, saveIp: () => {}, useLocalKnowledgeBase: false,
      activeSlotIdRef: slot,
    }));
    const hook = useBonsaiAskOrchestration({
      ...fixed,
      unifiedInput: box,
      selectedAttachment: picture ? { path: "/s.jpg", name: "s.jpg", source: "picker", app_id: "" } : null,
      ensureActiveSlotForAsk: async () => {
        if (slot.current) return slot.current;
        const id = `made-${chatsMade.push("") }`;
        goTo(id);
        return id;
      },
      onChatTakenBack: (id) => {
        takenBack(id);
        if (slot.current === id) goTo(null);
      },
    });
    useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture: null, setPicture: () => {} }, true, shows);
    const heldQuestion = useSettingWayCard(hook.onAskOllama, chat);
    const setting = useSettingLineCard(chat);
    Object.assign(screen, {
      box, type: setBox, shows: setShows, chat: goTo, chatNow: chat, ask: hook.onAskOllama, stop: hook.onCancelAsk, picture: setPicture,
    });
    return (
      <>
        <div data-testid="live">{hook.askThreadDisplayQuestion}</div>
        <MainTabChatTranscript {...chatProps({ isAsking: false, chatEndCards: { heldQuestion, setting } }, [turn("a", "a"), turn("b", "b")], "b")} />
      </>
    );
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
type Walk = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());
const card = () => page().host.querySelector(".bonsai-allow-card:not(.bonsai-setting-line)")?.textContent ?? null;
const line = () => page().host.querySelector(".bonsai-setting-line")?.textContent ?? null;
const held = () => page().host.querySelector(".bonsai-held-question")?.textContent ?? null;
const starts = () => getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => c.args[0] as Record<string, unknown>);
const offersSent = () => starts().map((p) => p.setting_offers as Record<string, string[]> | undefined);

/* The back end: it takes the question, and says "looking" until `look.done` is set. */
const look = { done: false, wish: LARGE as object, chatGone: false, request: 0 };
function backEnd() {
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: ++look.request }));
  setRpcHandler("get_background_game_ai_status", () => {
    const asked = starts().at(-1);
    if (!asked) return idleBackgroundStatusFixture();
    const question = asked.question as string;
    const chat = (asked.chat_slot_id as string | undefined) ?? "";
    const base = { ...idleBackgroundStatusFixture(), request_id: look.request, question, chat_slot_id: chat || null };
    if (!look.done || !asked.setting_offers) return { ...base, status: "pending" };
    return {
      ...base,
      status: "setting_offer",
      chat_slot_id: look.chatGone ? null : chat,
      setting_offer: { wish: look.wish, chat_id: chat, chat_gone: look.chatGone },
    };
  });
}

async function send(sentence = WISH) {
  act(() => screen.type(sentence));
  await act(async () => void (await screen.ask()));
}

/* The question is typed and sent, the look ends, and the card is there. */
async function offered(startChat: string | null = "one", wish: object = LARGE) {
  Object.assign(look, { wish });
  const s = draw(startChat);
  s.put(BOX);
  await send();
  look.done = true;
  await wait(1500);
  return s;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  resetSettingsWishForTests();
  setSettingLine(null);
  takenBack.mockClear();
  chatsMade.length = 0;
  Object.values(setters).forEach((fn) => fn.mockClear());
  Object.assign(look, { done: false, wish: LARGE, chatGone: false });
  publishSettingsForAsking(NOW, setters);
  backEnd();
});
afterEach(() => {
  cleanup();
  publishSettingsForAsking(null, {});
  setPermissionBridge(null);
});

describe("what goes along with a question", () => {
  it("the typed words take along what may be offered", async () => {
    draw();
    await send();
    expect(offersSent()[0]!.textSize).toEqual(["where", "tiny", "small", "large"]);
  });

  it.each([
    ["a choice under an answer", () => screen.ask("make it bigger for me please", { threadQuestionDisplay: "Bigger" })],
    ["a question asked again", () => screen.ask("make it bigger for me please", { keepQuestionBox: true })],
  ])("%s takes nothing along", async (_what, press) => {
    draw();
    await act(async () => void (await press()));
    expect(offersSent()).toEqual([undefined]);
  });

  it("a question with a picture takes nothing along", async () => {
    draw();
    act(() => screen.picture(true));
    await send();
    expect(offersSent()).toEqual([undefined]);
  });
});

describe("an offer in place of an answer", () => {
  it("stands as the typed words with the card, the highlight on Change it, and no live question", async () => {
    const s = await offered();
    expect(held()).toBe(WISH);
    expect(card()).toBe(CARD);
    expect(ring(s)).toBe(CHANGE);
    expect(page().host.querySelector("[data-testid=live]")!.textContent).toBe("");
    expect(screen.box).toBe("");
    expect(changed()).toEqual([]);
  });

  it("moves Right to Leave it and back, Down to Ask the AI instead, Up again", async () => {
    const s = await offered();
    await s.press("onMoveRight");
    expect(ring(s)).toBe(LEAVE);
    await s.press("onMoveLeft");
    expect(ring(s)).toBe(CHANGE);
    await s.press("onMoveDown");
    expect(ring(s)).toBe(AI);
    await s.press("onMoveUp");
    expect(ring(s)).toBe(CHANGE);
  });

  it("Change it changes the setting once, and the highlight is on Undo under the typed words", async () => {
    const s = await offered();
    await s.button("onOKButton");
    await wait(100);
    expect(changed()).toEqual(["large"]);
    expect(line()).toBe("Text size is now Large.Undo");
    expect(held()).toBe(WISH);
    expect(card()).toBeNull();
    expect(ring(s)).toBe("Undo");
    expect(starts()).toHaveLength(1);
  });

  it("a second A within half a second does not take the change back, a later one does", async () => {
    const s = await offered();
    await s.button("onOKButton");
    await wait(200);
    await s.button("onOKButton");
    expect(changed()).toEqual(["large"]);
    expect(line()).toBe("Text size is now Large.Undo");
    await wait(450);
    await s.button("onOKButton");
    await wait(300);
    expect(changed()).toEqual(["large", "normal"]);
    expect(line()).toBe("Text size is Normal again.");
    expect(ring(s)).toBe(BOX);
  });

  it("Down from Undo reaches the suggestion chips and then the question box", async () => {
    const s = await offered();
    await s.button("onOKButton");
    await wait(300);
    await s.press("onMoveDown");
    expect(ring(s)).toBe("suggestion chips");
    await s.press("onMoveDown");
    expect(ring(s)).toBe(BOX);
  });

  it("the panel closed and opened after Change it: Undo is there, works, and does not pull the highlight", async () => {
    const s = await offered();
    await s.button("onOKButton");
    await wait(700);
    cleanup();
    page().host.innerHTML = "";
    const again = draw();
    again.put(BOX);
    await wait(900);
    expect(line()).toBe("Text size is now Large.Undo");
    expect(ring(again)).toBe(BOX);
    again.put("Undo");
    await again.button("onOKButton");
    await wait(100);
    expect(changed()).toEqual(["large", "normal"]);
  });

  it("an order typed and done at once leaves the highlight where it was", async () => {
    const s = draw();
    s.put(BOX);
    await send("make the text bigger");
    await wait(900);
    expect(line()).toBe("Text size is now Large.Undo");
    expect(ring(s)).toBe(BOX);
  });

  it("Leave it says nothing was changed, and that chat does not get the offer again", async () => {
    const s = await offered();
    s.put(LEAVE);
    await s.button("onOKButton");
    await wait(900);
    expect(line()).toBe("Nothing was changed.");
    expect(changed()).toEqual([]);
    expect(starts()).toHaveLength(1);
    look.done = false;
    await send();
    expect(offersSent()[1]!.textSize).toEqual(["where", "tiny", "small"]);
    act(() => screen.chat("two"));
    await send();
    expect(offersSent()[2]!.textSize).toEqual(["where", "tiny", "small", "large"]);
  });

  it("Ask the AI instead sends the words once, without the look, and that chat does not get the offer again", async () => {
    const s = await offered();
    s.put(AI);
    await s.button("onOKButton");
    await wait(900);
    expect(starts().map((p) => [p.question, p.setting_offers !== undefined])).toEqual([[WISH, true], [WISH, false]]);
    expect(card()).toBeNull();
    look.done = false;
    await send();
    expect(offersSent()[2]!.textSize).not.toContain("large");
  });

  it("B puts the words back into the box and sends nothing", async () => {
    const s = await offered();
    await s.button("onCancelButton");
    await wait(900);
    expect(screen.box).toBe(WISH);
    expect(card()).toBeNull();
    expect(held()).toBeNull();
    expect(starts()).toHaveLength(1);
  });

  it("where a setting is gets the card that shows the way, with Ask the AI instead", async () => {
    await offered("one", { kind: "where", setting: "answerLanguage" });
    expect(card()).toBe(`Answer language is on the Settings tab, under About.${GO}${AI}`);
    expect(held()).toBe(WISH);
  });

  it("under a Kids lock that came meanwhile nothing changes and the way is shown", async () => {
    const entry = askSetting("textSize") as { underKidsLock: boolean };
    const s = await offered();
    entry.underKidsLock = false;
    setPermissionBridge({
      enabled: false, kidsLockActive: true, capabilities: { ...DEFAULT_CAPABILITIES }, setCapabilities: () => {},
      onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (close) => close(),
    });
    try {
      await s.button("onOKButton");
      await wait(900);
      expect(changed()).toEqual([]);
      expect(card()).toContain("Text size is on the Settings tab");
      expect(ring(s)).toBe(GO);
    } finally {
      entry.underKidsLock = true;
    }
  });

  it("already so by the time it comes: the question goes on to the AI without the look", async () => {
    draw();
    await send();
    publishSettingsForAsking({ ...NOW, chatTextSize: "large" }, setters);
    look.done = true;
    await wait(1800);
    await wait(300);
    expect(card()).toBeNull();
    expect(starts().map((p) => p.setting_offers !== undefined)).toEqual([true, false]);
    expect(starts()[1]!.question).toBe(WISH);
  });

  it("comes before the settings have loaded: it is checked once they have", async () => {
    draw();
    await send();
    publishSettingsForAsking(null, {});
    look.done = true;
    await wait(1800);
    expect([card(), starts().length]).toEqual([null, 1]);
    act(() => publishSettingsForAsking({ ...NOW, chatTextSize: "large" }, setters));
    await wait(300);
    expect(starts().map((p) => p.setting_offers !== undefined)).toEqual([true, false]);
  });

  it("in a chat made only for it, the screen leaves that chat and the card is still there", async () => {
    look.chatGone = true;
    await offered(null);
    expect(takenBack.mock.calls).toEqual([["made-1"]]);
    expect(screen.chatNow).toBeNull();
    expect(card()).toBe(CARD);
    expect(held()).toBe(WISH);
  });

  it("turned down in a new chat, it stays turned down when the next question makes a chat", async () => {
    look.chatGone = true;
    const s = await offered(null);
    s.put(LEAVE);
    await s.button("onOKButton");
    await wait(900);
    look.done = false;
    await send();
    expect(offersSent()[1]!.textSize).not.toContain("large");
  });

  it("with another chat on screen the words go back into the box, with no card", async () => {
    draw();
    await send();
    act(() => screen.chat("two"));
    look.done = true;
    await wait(1800);
    expect(card()).toBeNull();
    expect(screen.box).toBe(WISH);
  });

  it("another chat picked while the card waits puts the words back into the box", async () => {
    await offered();
    act(() => screen.chat("two"));
    await wait(100);
    expect(card()).toBeNull();
    expect(screen.box).toBe(WISH);
  });

  it("words typed while it looked stay, and the card still comes", async () => {
    draw();
    await send();
    act(() => screen.type("half a sentence"));
    look.done = true;
    await wait(1500);
    expect(card()).toBe(CARD);
    expect(screen.box).toBe("half a sentence");
  });

  it("Stop before it comes gives the words back and no card follows", async () => {
    draw();
    await send();
    await act(async () => screen.stop());
    expect(screen.box).toBe(WISH);
    look.done = true;
    await wait(1800);
    expect(card()).toBeNull();
    expect(screen.box).toBe(WISH);
  });
});

describe("with the panel closed meanwhile", () => {
  async function closedWhileItLooked(chatGone: boolean) {
    look.chatGone = chatGone;
    draw(null);
    await send();
    cleanup();
    page().host.innerHTML = "";
    look.done = true;
    draw(chatGone ? "made-1" : "made-1");
    await wait(1500);
  }

  it.each([["a chat that stayed", false], ["a chat made only for it", true]])("%s: the card is there when it opens again", async (_w, gone) => {
    await closedWhileItLooked(gone);
    expect(card()).toBe(CARD);
    expect(held()).toBe(WISH);
  });

  it("answered once, it does not come back at the next opening", async () => {
    await closedWhileItLooked(false);
    const s = () => page().host.querySelector<HTMLElement>(".bonsai-note-card__btn")!;
    act(() => s().focus());
    cleanup();
    page().host.innerHTML = "";
    draw("made-1");
    await wait(1500);
    expect(card()).toBeNull();
    expect(screen.box).toBe(WISH);
  });

  it("held while the panel does not show, it is still a card when it does", async () => {
    draw();
    await send();
    act(() => screen.shows(false));
    look.done = true;
    await wait(1500);
    act(() => screen.shows(true));
    await wait(200);
    expect(card()).toBe(CARD);
    expect(screen.box).toBe("");
  });
});

it("an older line about a setting is gone once the next question is sent", async () => {
  draw();
  act(() => setSettingLine({ kind: "left", question: "old words" }));
  await send();
  expect(line()).toBeNull();
});
