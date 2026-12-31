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
import { Router } from "@decky/ui";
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
  cross: () => {},
  spot: (_on: boolean) => {},
  hook: null as unknown as ReturnType<typeof useBonsaiAskOrchestration>,
};
const takenBack = vi.fn();
const askMode = { is: "speed" as "speed" | "strategy" };
const toasts = vi.fn();
vi.mock("../../shared/failureToast", () => ({ toastFailure: (...args: unknown[]) => toasts(...args) }));
const chatsMade: string[] = [];

/* The Ask tab as MainTab.tsx and index.tsx wire it, down to what a waiting card touches. */
function draw(startChat: string | null = "one") {
  function Screen() {
    const [box, setBox] = useState("");
    const [shows, setShows] = useState(true);
    const [chat, setChat] = useState(startChat);
    const [picture, setPicture] = useState(false);
    const [spot, setSpot] = useState(false);
    const slot = useRef(startChat);
    slot.current = chat;
    const goTo = (id: string | null) => {
      slot.current = id;
      setChat(id);
    };
    const [fixed] = useState(() => ({
      desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: askMode.is,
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
    const heldQuestion = useSettingWayCard(hook.onAskOllama, spot ? null : chat, spot);
    const setting = useSettingLineCard(chat);
    Object.assign(screen, {
      box, type: setBox, shows: setShows, chat: goTo, chatNow: chat, ask: hook.onAskOllama, stop: hook.onCancelAsk, picture: setPicture,
      cross: hook.clearUnifiedInput, spot: setSpot, hook,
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

/* The back end: it takes the question, and says "looking" until `look.done` is set. A found offer stays until the
   screen ends it, or Stop or the X take it with them. */
const look = { done: false, wish: LARGE as object, chatGone: false, request: 0, over: [] as number[], saveError: "" };
function status() {
  const asked = starts().at(-1);
  if (!asked || look.over.includes(look.request)) return idleBackgroundStatusFixture();
  const question = asked.question as string;
  const chat = (asked.chat_slot_id as string | undefined) ?? "";
  const base = { ...idleBackgroundStatusFixture(), request_id: look.request, question, chat_slot_id: chat || null };
  if (!look.done || !asked.setting_offers) return { ...base, status: "pending" as const };
  return {
    ...base,
    status: "setting_offer" as const,
    chat_slot_id: look.chatGone ? null : chat,
    setting_offer: { wish: look.wish, chat_id: chat, chat_gone: look.chatGone },
    ...(look.saveError ? { save_error: look.saveError } : {}),
  };
}
function backEnd() {
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: ++look.request }));
  setRpcHandler("get_background_game_ai_status", status);
  setRpcHandler("end_setting_offer", (id) => (look.over.push(id as number), { ok: true }));
  setRpcHandler("abort_background_game_ai", () => {
    const found = status();
    if (found.status !== "setting_offer") return { ok: true };
    look.over.push(look.request);
    return { ok: true, offer_ended: found };
  });
}
const ended = () => getRpcCallLog().filter((c) => c.method === "end_setting_offer").map((c) => c.args[0]);

/* Steam's screen starts again: the page is new and all it kept in memory is gone. The back end goes on. */
function screenStartsAgain() {
  cleanup();
  page().host.innerHTML = "";
  resetHeldLogQuestionForTests();
  resetSettingsWishForTests();
  setSettingLine(null);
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
  Object.assign(look, { done: false, wish: LARGE, chatGone: false, request: look.request, over: [], saveError: "" });
  askMode.is = "speed";
  toasts.mockClear();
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

describe("an offer that is over is over for the back end too", () => {
  it.each([
    ["Change it", async (s: Walk) => void (await s.button("onOKButton"))],
    ["Leave it", async (s: Walk) => (s.put(LEAVE), void (await s.button("onOKButton")))],
    ["Ask the AI instead", async (s: Walk) => (s.put(AI), void (await s.button("onOKButton")))],
    ["B", async (s: Walk) => void (await s.button("onCancelButton"))],
    ["another chat", async () => act(() => screen.chat("two"))],
    ["words typed and done at once", async () => send("make the text bigger")],
  ])("after %s", async (_what, press) => {
    const s = await offered();
    expect(ended()).toEqual([]);
    const found = look.request; // "Ask the AI instead" sends a new one
    await press(s);
    await wait(900);
    expect(ended()).toContain(found);
  });

  it("after Take me there", async () => {
    const s = await offered("one", { kind: "where", setting: "answerLanguage" });
    await s.button("onOKButton");
    await wait(900);
    expect(ended()).toContain(look.request);
  });

  it("not while the card only stands: a screen started again still finds it", async () => {
    await offered();
    screenStartsAgain();
    draw();
    await wait(1500);
    expect(card()).toBe(CARD);
    expect(ended()).toEqual([]);
    expect(starts()).toHaveLength(1);
  });

  it("a call that fails goes to the log", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const s = await offered();
    setRpcHandler("end_setting_offer", () => Promise.reject(new Error("gone")));
    await s.button("onOKButton");
    await wait(300);
    expect(said.mock.calls.flat().join(" ")).toContain("offer");
    said.mockRestore();
  });

  it("no longer valid on a screen started afresh: the words go into the box and nothing is sent", async () => {
    await offered();
    screenStartsAgain();
    publishSettingsForAsking({ ...NOW, chatTextSize: "large" }, setters);
    draw();
    await wait(1800);
    await wait(300);
    expect(starts()).toHaveLength(1);
    expect(screen.box).toBe(WISH);
    expect(card()).toBeNull();
    expect(ended()).toContain(look.request);
  });
});

describe("Stop and the X just after the offer was found", () => {
  async function foundUnseen(typed = "") {
    draw();
    await send();
    if (typed) act(() => screen.type(typed));
    look.done = true;
  }

  it("Stop with other words in the box: the question comes after them, once", async () => {
    await foundUnseen("half a sentence");
    await act(async () => screen.stop());
    await wait(1800);
    expect(card()).toBeNull();
    expect(screen.box).toBe("half a sentence");
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe(WISH);
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe("");
  });

  it("Stop with an empty box: the question is there once, and no card follows", async () => {
    await foundUnseen();
    await act(async () => screen.stop());
    await wait(1800);
    expect([screen.box, card()]).toEqual([WISH, null]);
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe("");
  });

  it("the X throws the question away, also for a panel opened again", async () => {
    look.chatGone = true;
    draw(null);
    await send();
    look.done = true;
    await act(async () => screen.cross());
    await wait(600);
    expect([card(), screen.box, screen.chatNow]).toEqual([null, "", null]);
    cleanup();
    page().host.innerHTML = "";
    draw(null);
    await wait(1500);
    expect([card(), screen.box]).toEqual([null, ""]);
  });
});

describe("the new-chat spot while it looks", () => {
  it("the words go into the box, as with any other chat on screen", async () => {
    draw();
    await send();
    act(() => screen.spot(true));
    look.done = true;
    await wait(1800);
    await wait(100);
    expect([card(), screen.box]).toEqual([null, WISH]);
    expect(ended()).toContain(look.request);
  });
});

describe("what the press blanked of the older answer comes back with the offer", () => {
  const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "Start" }, { id: "b", label: "End" }] };
  const LIST = { appId: "570", items: [{ id: "1", title: "Open the gate", done: true }] }; // the stand-in's running game

  it("its choice buttons with their question, and its list of steps, on screen and on disk", async () => {
    askMode.is = "strategy";
    draw();
    await wait(100);
    act(() => screen.hook.setStrategyGuideBranches(CHOICES));
    act(() => screen.hook.setStrategyChecklist(LIST as never));
    await wait(100);
    await send("make the letters bigger please, i cannot read them at all");
    expect([screen.hook.strategyGuideBranches, screen.hook.strategyChecklist]).toEqual([null, null]);
    look.done = true;
    await wait(1500);
    await wait(600);
    expect(card()).toBe(CARD);
    expect(screen.hook.strategyGuideBranches).toEqual(CHOICES);
    expect(screen.hook.strategyChecklist).toEqual(LIST);
    expect(getRpcCallLog().filter((c) => c.method === "save_strategy_checklist_session")).toHaveLength(1);
  });
});

it("a chat that could not be written is said, with the real error", async () => {
  look.saveError = "No space left on device";
  await offered();
  expect(toasts.mock.calls.map((c) => [c[0], c[1]])).toEqual([["The chat could not be saved", "No space left on device"]]);
  expect(card()).toBe(CARD);
});

describe("a Stop or X whose reply is slow, with the next question already asked", () => {
  const NEXT = "how do i beat the boss";
  /* The offer is found, the press ends it at once in the back end, and says so only half a second later. */
  async function pressedThenAsked(press: () => void, next: string, typed = "") {
    draw();
    await send();
    if (typed) act(() => screen.type(typed));
    look.done = true;
    setRpcHandler("abort_background_game_ai", () => {
      const found = status();
      look.over.push(look.request);
      return new Promise((ok) => setTimeout(() => ok({ ok: true, ...(found.status === "setting_offer" ? { offer_ended: found } : {}) }), 500));
    });
    await act(async () => press());
    look.done = false;
    await send(next);
    await wait(900);
    await wait(300);
  }
  const state = () => [screen.hook.askThreadDisplayQuestion, screen.hook.isAsking, card()];

  it("the X: the next question stays on screen and the thrown one goes nowhere", async () => {
    await pressedThenAsked(() => screen.cross(), NEXT);
    expect(state()).toEqual([NEXT, true, null]);
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe("");
  });

  it("Stop with other words in the box: the next question stays on screen and the stopped one waits for the box", async () => {
    await pressedThenAsked(() => screen.stop(), NEXT, "half a sentence");
    expect(state()).toEqual([NEXT, true, null]);
    /* The new question has left the box by now, so the stopped one is in it. */
    expect(screen.box).toBe(WISH);
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe("");
  });

  it("Stop, then the very same words asked again: they are not put into the box as well", async () => {
    await pressedThenAsked(() => screen.stop(), WISH);
    expect(state()).toEqual([WISH, true, null]);
    act(() => screen.type(""));
    await wait(100);
    expect(screen.box).toBe("");
  });
});

describe("the list of steps, when the game changed while it looked", () => {
  const running = () => Router as unknown as { MainRunningApp?: { appid: number; display_name: string } };
  const LIST = { appId: "111", gameName: "Old game", items: [{ id: "1", title: "Open the gate", done: true }] };

  it("is not drawn under another game", async () => {
    const was = running().MainRunningApp;
    running().MainRunningApp = { appid: 111, display_name: "Old game" };
    askMode.is = "strategy";
    try {
      draw();
      await wait(100);
      act(() => screen.hook.setStrategyChecklist(LIST as never));
      await wait(100);
      await send("make the letters bigger please, i cannot read them at all");
      running().MainRunningApp = { appid: 222, display_name: "New game" };
      await wait(1700);
      look.done = true;
      await wait(1500);
      await wait(600);
      expect(card()).toBe(CARD);
      expect(screen.hook.strategyChecklist).toBeNull();
    } finally {
      running().MainRunningApp = was;
    }
  });
});

it("a crash question typed while the card waits ends the offer and keeps its words", async () => {
  const running = Router as unknown as { MainRunningApp?: { appid: number; display_name: string } };
  const was = running.MainRunningApp;
  await offered();
  running.MainRunningApp = { appid: 111, display_name: "Old game" };
  setRpcHandler("check_ask_log_permission", () => ({ ask: true }));
  try {
    await send("why did the game just crash?");
    await wait(900);
    expect(ended()).toContain(look.request);
    expect(screen.box).toBe(WISH);
  } finally {
    running.MainRunningApp = was;
  }
});
