/**
 * Title: The line about a setting at the end of the chat, on the real screens and walked with the D-pad
 *
 * Purpose: Pin that the highlight stays on the question box when the line comes, that "Undo" is one stop on the way up
 * from there and on the way down through the chat, that after "Undo" the highlight is on the question box and only the
 * words are left, that a second fast A does nothing, and that the page comes down to the line. All of it with the panel's
 * page in the browser's focus and out of it, under Steam's scroll three ways.
 *
 * Used for: useSettingLineCard.tsx with AskSettingLine.tsx, at the end of the chat (ChatEndSlot.tsx).
 *
 * Does not: Say which words change what, or save anything (index.settingsAtOnce.test.tsx).
 */
import { useState } from "react";
import { act, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { leftsAt } from "../../test-harness/steamLeftPress";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { settingsAsk } from "./askSettingsAnswer";
import { publishSettingsForAsking } from "./askSettingsChange";
import { setSettingLine } from "./askSettingLineStore";
import { useSettingLineCard } from "./useSettingLineCard";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};
const NOW = {
  chatTextSize: "normal", suggestionChips: "two", strategySpoilerMaskingEnabled: true, spoilerTier: "default", answerControl: "auto",
  aiCharacterEnabled: false, screenshotAttachmentPreset: "low", replyLanguage: "follow_system",
} as const;
const setChatTextSize = vi.fn();

let chat = "one";
/** Opens "Which step goes wrong?", as "Still stuck" does. */
let stillStuck = () => {};
function draw(others: { protonFolder?: ChatEndCard } = {}) {
  function Screen() {
    const [open, setOpen] = useState(false);
    stillStuck = () => setOpen(true);
    const whichStep = open ? { element: <div>Which step goes wrong?</div> } : null;
    return <MainTabChatTranscript {...chatProps({ chatEndCards: { setting: useSettingLineCard(chat, open), whichStep, ...others } }, [turn("a", "a"), turn("b", "b")], "b")} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  s.stops().find((el) => s.nameOf(el) === BOX)!.classList.add("bonsai-main-tab-dock");
  return s;
}
type Walk = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());
const words = () => page().host.querySelector(".bonsai-setting-line__words")?.textContent ?? null;
const ask = (sentence: string) => act(() => settingsAsk(sentence, { pictureAttached: false, answerBeingWritten: false })!());
/* The highlight is on the question box, where every press on Ask puts it, when the line comes. */
async function lineComes(focused: boolean, others?: Parameters<typeof draw>[0]) {
  const s = draw(others);
  s.put(BOX);
  page().setFocused(focused);
  ask("make the text bigger");
  await wait(150);
  return s;
}

beforeEach(() => {
  chat = "one";
  resetLeftEdgeForTests();
  setSettingLine(null);
  setChatTextSize.mockClear();
  publishSettingsForAsking(NOW, { setChatTextSize });
});
afterEach(() => {
  cleanup();
  publishSettingsForAsking(null, {});
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it("comes while the highlight stays on the question box, under the typed words", async () => {
    const s = await lineComes(focused);
    expect(ring(s)).toBe(BOX);
    expect(words()).toBe("Text size is now Large.");
    expect(page().host.querySelector(".bonsai-held-question")!.textContent).toBe("make the text bigger");
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Up from the box and Down through the chat meet Undo once", async (rule) => {
    const s = await lineComes(focused);
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    const top = s.nameOf(s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!);
    s.put(top);
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", top, onScreen);
    expect(down.slice(-4), down.join(" > ")).toEqual(["Show details", "Undo", "suggestion chips", BOX]);
    expect(up.slice(0, 4), up.join(" > ")).toEqual([BOX, "suggestion chips", "Undo", "Show details"]);
  });

  it("Right on Undo holds; Left holds twice, and the third goes to Steam's menu", async () => {
    const s = await lineComes(focused);
    s.put("Undo");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Undo");
    const world = { ring: () => page().ring(), move: (el: HTMLElement) => page().steamMove(el) };
    expect(leftsAt(page().ring()!, world).slice(0, 3)).toEqual(["held", "held", "out"]);
  });

  it("A on Undo puts it back once; the highlight is on the question box and only the words are left", async () => {
    const s = await lineComes(focused);
    s.put("Undo");
    expect(await s.button("onOKButton")).toBe(true);
    /* The second A of a quick hand. */
    await s.button("onOKButton");
    expect(words()).toBe("Text size is Normal again.");
    await wait(300);
    expect(ring(s)).toBe(BOX);
    expect(setChatTextSize.mock.calls).toEqual([["large"], ["normal"]]);
    expect(s.stops().map(s.nameOf)).not.toContain("Undo");
    expect(words()).toBe("Text size is Normal again.");
    expect(await s.press("onMoveUp")).toBe("claimed");
    expect(await s.press("onMoveUp")).toBe("claimed");
    expect(ring(s), "words only: no stop").toBe("Show details");
  });

  it("on a slow Deck the highlight still ends on the question box", async () => {
    const s = await lineComes(focused);
    s.put("Undo");
    const real = page().transferTo;
    page().transferTo = (el) => void setTimeout(() => real(el), 250);
    await s.button("onOKButton");
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(s.stops().map(s.nameOf)).not.toContain("Undo");
  });
});

describe("where and how long it stands", () => {
  it.each([true, false])("the page comes down to it from the top of the chat, panel focused: %s", async (focused) => {
    const s = draw();
    /* This test's dock stands beside the pane; the Ask tab's own is the last thing inside it. */
    const dock = page().doc.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    const pane = page().host.querySelector<HTMLElement>(".TabContentsScroll")!;
    pane.appendChild(dock);
    glideEveryPress(page(), "padded");
    s.put(BOX);
    page().setFocused(focused);
    ask("make the text bigger");
    const pastDock = () =>
      page().host.querySelector(".bonsai-setting-line")!.getBoundingClientRect().bottom - dock.getBoundingClientRect().top;
    pane.scrollTop = 0;
    expect(pastDock(), "far under the dock to begin with").toBeGreaterThan(48);
    await wait(1100);
    expect(pastDock()).toBeLessThanOrEqual(0);
  });

  it("stands before the folder card, and Undo is met where that card would be", async () => {
    const s = await lineComes(true, { protonFolder: { element: <div>Look up the folder?</div> } });
    expect(words()).toBe("Text size is now Large.");
    expect(page().host.textContent).not.toContain("Look up the folder?");
    s.put("suggestion chips");
    await s.press("onMoveUp");
    expect(ring(s)).toBe("Undo");
  });

  it("gives the place to \"Which step goes wrong?\" when that is opened, and takes it for an order typed then", async () => {
    await lineComes(true);
    act(() => stillStuck());
    expect(words()).toBeNull();
    expect(page().host.textContent).toContain("Which step goes wrong?");
    ask("make the text smaller");
    expect(words()).toBe("Text size is now Normal.");
  });

  it("is still there, Undo too, when the tab is drawn again, and in no other chat", async () => {
    await lineComes(true);
    const again = () => {
      cleanup();
      page().host.innerHTML = "";
      return draw();
    };
    expect(again().stops().map((el) => el.textContent)).toContain("Undo");
    chat = "two";
    again();
    expect(words()).toBeNull();
    chat = "one";
    again();
    expect(words()).toBe("Text size is now Large.");
  });

  it("goes when the setting was changed on its tab since: it would not be true", async () => {
    await lineComes(true);
    act(() => publishSettingsForAsking({ ...NOW, chatTextSize: "tiny" }, { setChatTextSize }));
    expect(words()).toBeNull();
  });
});
