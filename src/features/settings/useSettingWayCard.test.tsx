/**
 * Title: The card that shows the way to a setting, on the real screens and walked with the D-pad
 *
 * Purpose: Pin the two cards word for word as drawn, that nothing is changed or sent before a press, and what each press
 * does: "Take me there" shows the tab and opens the section, and a second fast A does not press the switch there; "Leave
 * it" changes nothing; "Ask the AI instead" sends the words once, as an ordinary question; B and a closed panel put them
 * back into the box. Pin where the highlight enters, that every press on the card moves it or is held on purpose, and
 * that it ends on the question box, with the panel's page in the browser's focus and out of it.
 *
 * Used for: useSettingWayCard.tsx, SettingWayCard.tsx and askSettingsAnswer.ts, with heldLogQuestion.ts.
 *
 * Does not: Say which words bring a card (askSettingsMatch.test.ts), or that the row takes the ring after the jump
 * (bonsaiSettingJump's own tests).
 */
import { useState } from "react";
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { idleBackgroundStatusFixture } from "../../test-harness/rpcFixtures";
import { leftsAt } from "../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { noteDeckAiCheck } from "../ai-connection/deckAiState";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { resetHeldLogQuestionForTests, useQuestionBoxForHeldQuestion } from "../ask/flow/heldLogQuestion";
import { useBonsaiAskOrchestration } from "../ask/flow/useBonsaiAskOrchestration";
import { isSectionOpen, resetFoldedTabsForTests } from "../folded-tabs/foldedTabsStore";
import { setPermissionBridge } from "../permissions/savePermission";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { backFromBonsaiSettingJump, resetBonsaiSettingJump } from "../search-tab/bonsaiSettingJump";
import { bonsaiSectionIds } from "../search-tab/bonsaiSettingsIndex";
import { registerSearchTabSwitch } from "../search-tab/searchJumpStore";
import { publishSettingsForAsking } from "./askSettingsChange";
import { ASK_SETTINGS, askSetting } from "./askSettingsList";
import { setSettingLine } from "./askSettingLineStore";
import { DEFAULT_CAPABILITIES, OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP } from "./bonsaiSettingsSchema";
import { useSettingLineCard } from "./useSettingLineCard";
import { settingWayWords } from "./settingWayWords";
import { useSettingWayCard } from "./useSettingWayCard";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const STAMP =
  ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn, .bonsai-note-card__for";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};
const NOW = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
} as const;
const setters = Object.fromEntries(ASK_SETTINGS.flatMap((s) => (s.may === "change" ? [[s.setter, vi.fn()]] : [])));
const changed = () => Object.values(setters).flatMap((fn) => fn.mock.calls);
const switchTab = vi.fn();
const [WHERE, SHOW] = ["where is the microphone?", "show me the spoilers"];
const [GO, LEAVE, AI] = ["Take me there", "Leave it", "Ask the AI instead"];

const screen = { box: "", type: (_w: string) => {}, shows: (_on: boolean) => {}, ask: async () => {}, asking: false };
/* The Ask tab as MainTab.tsx and index.tsx wire it, down to what a waiting card touches. */
function draw(address = "127.0.0.1:11434") {
  function Screen() {
    const [box, setBox] = useState("");
    const [shows, setShows] = useState(true);
    const [fixed] = useState(() => ({
      desktopDebugNoteAutoSave: false, filesystemWrite: false, strategySpoilerMaskingEnabled: true, askMode: "speed" as const,
      setUnifiedInput: setBox, unifiedInputPersistenceMode: "no_persist" as const, effectiveOllamaPcIp: address,
      setSelectedAttachment: () => {}, syncSettingsFromDisk: async () => undefined, unifiedInputFieldLayerRef: { current: null },
      unifiedInputHostRef: { current: null }, setNavigationMessage: () => {}, saveIp: () => {}, useLocalKnowledgeBase: false,
    }));
    const hook = useBonsaiAskOrchestration({ ...fixed, unifiedInput: box, selectedAttachment: null });
    useQuestionBoxForHeldQuestion({ words: box, setWords: setBox, picture: null, setPicture: () => {} }, true, shows);
    const heldQuestion = useSettingWayCard(hook.onAskOllama);
    const setting = useSettingLineCard("one");
    Object.assign(screen, { box, type: setBox, shows: setShows, ask: hook.onAskOllama, asking: hook.isAsking });
    return <MainTabChatTranscript {...chatProps({ isAsking: false, chatEndCards: { heldQuestion, setting } }, [turn("a", "a"), turn("b", "b")], "b")} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
type Walk = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());
const words = () => page().host.textContent ?? "";
const sent = () => getRpcCallLog().filter((c) => c.method === "start_background_game_ai").map((c) => (c.args[0] as { question: string }).question);
async function cardComes(sentence: string, focused = true, address?: string) {
  const s = draw(address);
  s.put(BOX);
  page().setFocused(focused);
  act(() => screen.type(sentence));
  await act(async () => void (await screen.ask()));
  await wait(150);
  return s;
}

beforeEach(() => {
  resetFakeDeckyRpc();
  resetHeldLogQuestionForTests();
  resetFoldedTabsForTests();
  resetBonsaiSettingJump();
  resetLeftEdgeForTests();
  setSettingLine(null);
  switchTab.mockClear();
  Object.values(setters).forEach((fn) => fn.mockClear());
  publishSettingsForAsking(NOW, setters);
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => ({ ...idleBackgroundStatusFixture(), ...(sent().length ? { status: "pending", request_id: 1 } : {}) }));
});
let dropSwitch = () => {};
beforeEach(() => void (dropSwitch = registerSearchTabSwitch(switchTab)));
afterEach(() => {
  dropSwitch();
  cleanup();
  resetBonsaiSettingJump();
  publishSettingsForAsking(null, {});
  setPermissionBridge(null);
});

describe("the words", () => {
  it("say where each setting is, as drawn for the two of the drawing", () => {
    const said = Object.fromEntries(ASK_SETTINGS.map((s) => [s.id, settingWayWords(s.id)]));
    expect(said.speechModel).toBe("Voice input is on the Settings tab.");
    expect(said.answerLanguage).toBe("Answer language is on the Settings tab, under About.");
    expect(said).toMatchInlineSnapshot(`
      {
        "accentIntensity": "Accent intensity is on the Settings tab, under Characters.",
        "aiMemory": "AI in memory is on the AI tab, under Waiting and memory.",
        "aiModels": "AI models are on the AI tab, under AI and models.",
        "answerControl": null,
        "answerLanguage": "Answer language is on the Settings tab, under About.",
        "autostart": "Start the AI with the Deck is on the AI tab, under AI and models.",
        "character": "Characters are on the Settings tab.",
        "characterPick": "Character is on the Settings tab, under Characters.",
        "clearAllData": "Clear all data is on the Settings tab, under Reset and developer.",
        "clearCache": "Clear session is on the Settings tab, under Reset and developer.",
        "developerTab": "Show Developer tab is on the Settings tab, under Reset and developer.",
        "hideSpoilers": "Spoilers are on the Settings tab.",
        "installAi": "Install Ollama is on the AI tab, under AI and models.",
        "keepReady": "Keep the AI ready is on the AI tab, under Waiting and memory.",
        "knowledgeBase": "Use the knowledge base is on the AI tab, under Knowledge base.",
        "pcAddress": "PC address is on the AI tab, under AI and models.",
        "permDownloads": "Internet downloads are on the Settings tab, under Permissions.",
        "permMicrophone": "Microphone is on the Settings tab, under Permissions.",
        "permSaveFiles": "Save files to Desktop is on the Settings tab, under Permissions.",
        "permScreenshots": "Screenshots and game logs are on the Settings tab, under Permissions.",
        "permissions": "Permissions are on the Settings tab.",
        "pictureQuality": "Picture quality is on the Settings tab, under Screenshots.",
        "rememberTyped": "Remember what I typed is on the Settings tab, under Chat.",
        "runOnDeck": "Run the AI on this Deck is on the AI tab, under AI and models.",
        "screenshotNotice": "Offer to ask about new screenshots is on the Settings tab, under Screenshots.",
        "speechModel": "Voice input is on the Settings tab.",
        "spoilerTier": "Spoilers are on the Settings tab.",
        "suggestionChips": "Suggestion chips are on the Settings tab, under Chat.",
        "testConnection": "Test connection to Ollama is on the AI tab, under AI and models.",
        "textSize": "Text size is on the Settings tab, under Chat.",
        "waitLimits": "Set my own wait limits is on the AI tab, under Waiting and memory.",
      }
    `);
  });

  it.each([
    ["Install Ollama", { reachable: false, not_installed: true }],
    ["Repair the AI", { reachable: false, failure: "error" }],
    ["Update the AI", { reachable: true }],
  ] as const)("name the AI tab's button %s when that is what it reads", async (name, status) => {
    noteDeckAiCheck(status, OLLAMA_LOCAL_ON_DECK_DEFAULT_PCIP);
    await cardComes("install ollama");
    expect(words()).toContain(`${name} is on the AI tab, under AI and models.`);
  });

  it.each([
    [WHERE, `${WHERE}Voice input is on the Settings tab.${GO}${AI}`],
    [SHOW, `${SHOW}You show spoilers yourself, on the Settings tab.${GO}${LEAVE}${AI}`],
  ])("%s: the card, and nothing sent or changed yet", async (sentence, card) => {
    await cardComes(sentence);
    expect(page().host.querySelector(".bonsai-chat-end-card")!.textContent).toBe(card);
    expect(screen.box).toBe("");
    expect(sent()).toEqual([]);
    expect(changed()).toEqual([]);
  });

  it("works with no AI address", async () => {
    await cardComes(WHERE, true, "");
    expect(words()).toContain("Voice input is on the Settings tab.");
  });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it("enters on Leave it where the way leads to the spoiler switch, else on Take me there", async () => {
    const s = await cardComes(SHOW, focused);
    expect(ring(s)).toBe(LEAVE);
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(ring(s)).toBe(GO);
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe(LEAVE);
    expect(await s.press("onMoveDown")).toBe("claimed");
    expect(ring(s)).toBe(AI);
    expect(await s.press("onMoveUp")).toBe("claimed");
    expect(ring(s)).toBe(GO);
  });

  it("holds Right, and Left twice, at the card's edges", async () => {
    const s = await cardComes(WHERE, focused);
    expect(ring(s)).toBe(GO);
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe(GO);
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet each stop once", async (rule) => {
    const s = await cardComes(WHERE, focused);
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    const top = s.nameOf(s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!);
    s.put(top);
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", top, onScreen);
    expect(down.slice(-5), down.join(" > ")).toEqual(["Show details", GO, AI, "suggestion chips", BOX]);
    expect(up.slice(0, 5), up.join(" > ")).toEqual([BOX, "suggestion chips", AI, GO, "Show details"]);
  });

  it("Leave it, twice fast: nothing is changed, the line says so, and the highlight is on the question box", async () => {
    const s = await cardComes(SHOW, focused);
    await s.button("onOKButton");
    await wait(100);
    await s.button("onOKButton");
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(page().host.querySelector(".bonsai-setting-line")!.textContent).toBe("Nothing was changed.");
    expect(page().host.querySelector(".bonsai-held-question")!.textContent).toBe(SHOW);
    expect(s.stops().map(s.nameOf)).not.toContain(GO);
    expect([sent(), changed(), screen.box]).toEqual([[], [], ""]);
  });

  it("Ask the AI instead, twice fast: the words go out once, as a question, and leave the box", async () => {
    const s = await cardComes(WHERE, focused);
    await s.press("onMoveDown");
    await s.button("onOKButton");
    await wait(100);
    await s.button("onOKButton");
    await wait(900);
    expect(sent()).toEqual([WHERE]);
    expect(screen.box).toBe("");
    expect(ring(s)).toBe(BOX);
    expect(words()).not.toContain("Settings tab");
  });

  it("B: the words are back in the box, nothing is sent, and the highlight is there too", async () => {
    const s = await cardComes(SHOW, focused);
    expect(await s.button("onCancelButton")).toBe(true);
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(screen.box).toBe(SHOW);
    expect(sent()).toEqual([]);
    expect(words()).not.toContain("You show spoilers yourself");
  });

  it("Take me there shows the tab with the section open, and lets a fast second A pass by", async () => {
    const s = await cardComes(SHOW, focused);
    await s.press("onMoveLeft");
    await s.button("onOKButton");
    expect(switchTab.mock.calls).toEqual([["settings"]]);
    expect(isSectionOpen("settings", bonsaiSectionIds("settings"), "spoilers")).toBe(true);
    /* The highlight has arrived on the switch when the second A comes. */
    const theSwitch = page().doc.createElement("button");
    const pressed = vi.fn();
    theSwitch.addEventListener("vgp_onok", pressed);
    page().host.appendChild(theSwitch);
    act(() => page().steamMove(theSwitch));
    const a = () => theSwitch.dispatchEvent(new (page().doc.defaultView as unknown as typeof globalThis).CustomEvent("vgp_onok", { bubbles: true, cancelable: true }));
    a();
    expect(pressed).not.toHaveBeenCalled();
    await wait(700);
    a();
    expect(pressed).toHaveBeenCalledTimes(1);
    expect([sent(), changed(), screen.box]).toEqual([[], [], ""]);
  });

  it("B on the setting comes back to the question box", async () => {
    const s = await cardComes(WHERE, focused);
    await s.button("onOKButton");
    s.put("suggestion chips");
    act(() => void expect(backFromBonsaiSettingJump()).toBe(true));
    await wait(300);
    expect(switchTab.mock.calls).toEqual([["settings"], ["main"]]);
    expect(ring(s)).toBe(BOX);
  });
});

describe("the words are never lost", () => {
  it("with no address, Ask the AI instead leaves them in the box", async () => {
    const s = await cardComes(WHERE, true, "");
    await s.press("onMoveDown");
    await s.button("onOKButton");
    await wait(900);
    expect(sent()).toEqual([]);
    expect(screen.box).toBe(WHERE);
  });

  it("the panel closed and opened again: they are back in the box, and the card is gone", async () => {
    await cardComes(WHERE);
    act(() => screen.shows(false));
    expect(words()).toContain("Voice input is on the Settings tab.");
    act(() => screen.shows(true));
    await wait(700);
    expect(screen.box).toBe(WHERE);
    expect(words()).not.toContain("Voice input is on the Settings tab.");
    expect(sent()).toEqual([]);
  });
});

it("an order that the Kids lock forbids changes nothing and shows the way", async () => {
  const entry = askSetting("textSize") as { underKidsLock: boolean };
  entry.underKidsLock = false;
  setPermissionBridge({
    enabled: false, kidsLockActive: true, capabilities: { ...DEFAULT_CAPABILITIES }, setCapabilities: () => {},
    onBeforeDeckyModal: () => {}, onCompleteDeckyModalClose: (close) => close(),
  });
  try {
    await cardComes("make the text bigger");
    expect(changed()).toEqual([]);
    expect(words()).toContain("Text size is on the Settings tab, under Chat.");
  } finally {
    entry.underKidsLock = true;
  }
});
