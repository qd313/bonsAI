/**
 * Title: "Look up the folder of <game>?", on the screen and walked with the D-pad
 *
 * Purpose: Pin that the card comes under an answer with the plugin's folder line, that the highlight starts on "Another
 * game", that nothing is looked up until "Look it up" is pressed, that the exact line then stands in the answer where the
 * general one stood, and that no press leaves the highlight lost. All of it with the panel's page in the browser's focus
 * and out of it, under Steam's scroll three ways.
 *
 * Used for: useProtonFolderCard.tsx with AllowCard.tsx at the end of the chat (ChatEndSlot.tsx).
 *
 * Does not: Decide which game is offered (tests/test_proton_folder_card.py), or measure real pixels.
 */
import { act, cleanup, fireEvent } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, glideEveryPress, transcriptPanelEachTest, walkOnScreen } from "../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import type { PanelNavEl } from "../../test-harness/lostFocusPanel";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { placeEndLine } from "../../test-harness/chatEndLine";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { confirmGap } from "../../shared/useConfirmGap";
import type { AskThreadCollapsedTurn } from "../../types/bonsaiUi";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { showQuestionBox } from "../ask/flow/questionBox";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { resetProtonFolderForTests } from "./protonFolderCard";
import { useProtonFolderCard } from "./useProtonFolderCard";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const GENERAL =
  "**bonsAI safety check:** Each game has its own folder in steamapps/compatdata, named with the game's Steam number. " +
  "The number is in the game's Properties, under Updates. For a game you added yourself, do not guess. Never delete " +
  "all of compatdata. Saves can be inside the folder, so copy it somewhere else first.";
const PATH = "~/.local/share/Steam/steamapps/compatdata/367520";
const FOUND =
  `**bonsAI safety check:** The Proton data for Hollow Knight is in \`${PATH}\`. If you delete it, delete only that ` +
  "folder, never all of compatdata. Saves can be inside it, so copy it somewhere else first.";

const NONE_FOR = "**bonsAI safety check:** I found no Proton folder for";

const folderTurn = (more: Partial<AskThreadCollapsedTurn> = {}): AskThreadCollapsedTurn => ({
  ...turn("b", "How do I reset the Proton prefix for this game?"),
  answer: `1. Verify the game files.\n2. Try another Proton version.\n\n—\n${GENERAL}`,
  answerId: "b-answer",
  answeredAt: 1000,
  appId: "367520",
  appName: "Hollow Knight",
  ...more,
});

const panel = transcriptPanelEachTest();
afterEach(() => {
  vi.useRealTimers();
  /* The test set-up's own value: the half second off, but for the one test of it. */
  confirmGap.ms = 0;
});
const page = () => panel.page();
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn";
const names = (el: HTMLElement) => {
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.matches(".bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header")) return `question ${el.textContent}`;
  return null;
};

function draw(last = folderTurn(), hidden = false) {
  const turns = [turn("a", "a"), last];
  function Screen() {
    const folder = useProtonFolderCard(turns, hidden);
    return <MainTabChatTranscript {...chatProps({ chatEndCards: { protonFolder: folder.card, words: folder.words } }, folder.turns, "b")} />;
  }
  const s = panel.draw(<Screen />, STAMP, names);
  drawDockUnder(page(), s, chipRowExitUp);
  /* The question box stands in the dock, as on the Ask tab. */
  s.stops().find((el) => s.nameOf(el) === BOX)!.classList.add("bonsai-main-tab-dock");
  return s;
}
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
type Walk = ReturnType<typeof draw>;
const ring = (s: Walk) => s.nameOf(page().ring());
const words = () => page().host.textContent ?? "";
const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);
/* The answer lands while the highlight is on the question box, as after every question sent. */
async function cardComes(focused: boolean, last?: AskThreadCollapsedTurn) {
  const s = draw(last);
  s.put(BOX);
  page().setFocused(focused);
  await wait(200);
  return s;
}

beforeEach(() => {
  resetProtonFolderForTests(900);
  resetLeftEdgeForTests();
  resetFakeDeckyRpc();
  setRpcHandler("check_proton_folder_card", () => ({ app_id: "367520", name: "Hollow Knight", line_now: GENERAL }));
  setRpcHandler("look_up_proton_folder", () => ({ line: FOUND }));
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it("comes under the answer with the highlight on Another game, and names no folder yet", async () => {
    const s = await cardComes(focused);
    expect(ring(s)).toBe("Another game");
    for (const said of ["Look up the folder of", "Hollow Knight?", "bonsAI reads Steam’s list of games. Nothing is deleted."]) {
      expect(words()).toContain(said);
    }
    expect(words()).not.toContain("You can change this any time");
    expect(words()).toContain("Each game has its own folder");
    expect(words()).not.toContain("compatdata/367520");
    expect(calls("check_proton_folder_card").map((c) => c.args)).toEqual([
      [folderTurn().question, "367520", "Hollow Knight", folderTurn().answer],
    ]);
    expect(calls("look_up_proton_folder")).toEqual([]);
  });

  it("Left is Look it up, Right is Another game again and holds", async () => {
    const s = await cardComes(focused);
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(ring(s)).toBe("Look it up");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Another game");
  });

  it.each(["top", "padded", "center"] as SteamScrollRule[])("%s glide: Down and Up meet the card once", async (rule) => {
    const s = await cardComes(focused);
    page().setFocused(true);
    const { onScreen } = glideEveryPress(page(), rule);
    const top = s.nameOf(s.stops().find((el) => s.nameOf(el) !== "Retry same prompt")!);
    s.put(top);
    page().setFocused(focused);
    const down = await walkOnScreen(page(), s, "onMoveDown", BOX, onScreen);
    const up = await walkOnScreen(page(), s, "onMoveUp", top, onScreen);
    expect(down.slice(-3), down.join(" > ")).toEqual(["Another game", "suggestion chips", BOX]);
    expect(up.slice(0, 3), up.join(" > ")).toEqual([BOX, "suggestion chips", "Another game"]);
  });

  it.each([["B", "onCancelButton"], ["A on Another game", "onOKButton"]] as const)(
    "%s: nothing is looked up, the general line stays, the highlight is on the question box",
    async (_label, press) => {
      const s = await cardComes(focused);
      expect(await s.button(press)).toBe(true);
      await wait(800);
      expect(ring(s)).toBe(BOX);
      expect(words()).not.toContain("Look up the folder of");
      expect(words()).toContain("Each game has its own folder");
      expect(calls("look_up_proton_folder")).toEqual([]);
    },
  );

  it("Look it up: the exact line takes the general one's place, and a second quick press does nothing", async () => {
    const s = await cardComes(focused);
    await s.press("onMoveLeft");
    expect(await s.button("onOKButton")).toBe(true);
    await s.button("onOKButton");
    expect(words()).toContain("Looking in Steam’s list…");
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(calls("look_up_proton_folder").map((c) => c.args)).toEqual([["367520", "Hollow Knight"]]);
    expect(words()).toContain(`The Proton data for Hollow Knight is in ${PATH}. If you delete it`);
    expect(words()).not.toContain("Each game has its own folder");
    expect(words()).not.toContain("Looking in Steam’s list");
    expect(words()).not.toContain("Look up the folder of");
    const code = page().host.querySelector(".bonsai-proton-path")!;
    expect(code.textContent).toBe(PATH);
    expect(code.querySelector("b")!.textContent).toBe("367520");
  });

  it("Look it up is deaf for half a second after the highlight comes: A and a tap do nothing", async () => {
    confirmGap.ms = 500;
    const s = await cardComes(focused);
    /* Steam's own word that the highlight has reached Another game: the half second runs from there. */
    act(() => void (page().ring() as PanelNavEl).__nav!.onGamepadFocus!());
    await s.press("onMoveLeft");
    expect(await s.button("onOKButton")).toBe(true);
    act(() => void fireEvent.click(page().ring()!));
    await wait(100);
    expect(calls("look_up_proton_folder")).toEqual([]);
    expect(words()).toContain("Look up the folder of");
    expect(ring(s)).toBe("Look it up");
    await wait(500);
    await s.button("onOKButton");
    await wait(900);
    expect(calls("look_up_proton_folder")).toHaveLength(1);
  });

  it("a game that has left Steam's list since the answer: Look it up says no folder was found", async () => {
    /* As the back end does: it can only word that line when it is told the game's name. */
    setRpcHandler("look_up_proton_folder", (_appId, name) => ({ line: name ? `${NONE_FOR} ${String(name)} on this Deck.` : "" }));
    const s = await cardComes(focused);
    await s.press("onMoveLeft");
    await s.button("onOKButton");
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(words()).toContain("I found no Proton folder for Hollow Knight on this Deck.");
    expect(words()).not.toContain("Each game has its own folder");
    expect(page().host.querySelector(".bonsai-proton-path")).toBeNull();
  });

  it("a back end that gives no line leaves the general one", async () => {
    setRpcHandler("look_up_proton_folder", () => ({ line: "" }));
    const s = await cardComes(focused);
    await s.press("onMoveLeft");
    await s.button("onOKButton");
    await wait(900);
    expect(ring(s)).toBe(BOX);
    expect(words()).toContain("Each game has its own folder");
    expect(words()).not.toContain("Looking in Steam’s list");
  });

  it("does not come back, or pull the highlight, when the tab is drawn again", async () => {
    await cardComes(focused);
    cleanup();
    page().host.innerHTML = "";
    const again = draw();
    again.put("suggestion chips");
    await wait(200);
    expect(ring(again)).toBe("suggestion chips");
    expect(words()).toContain("Hollow Knight?");
  });
});

describe("the waiting line under the answer", () => {
  it.each([true, false])("comes up whole above the bottom bar, panel focused: %s", async (focused) => {
    setRpcHandler("look_up_proton_folder", () => new Promise(() => {}));
    const s = await cardComes(focused);
    /* This test's dock stands beside the pane; the Ask tab's own is the last thing inside it. */
    const dock = page().doc.createElement("div");
    dock.className = "bonsai-main-tab-dock";
    page().host.querySelector(".TabContentsScroll")!.appendChild(dock);
    glideEveryPress(page(), "padded");
    await s.press("onMoveLeft");
    await s.button("onOKButton");
    /* The card stays half a second with the line inside it; then the line stands alone. */
    await wait(600);
    expect(words()).toContain("Looking in Steam’s list");
    const line = placeEndLine(page(), -20);
    expect(line.bottomPastDock(), "half hidden to begin with").toBeGreaterThan(0);
    await wait(1100);
    expect(line.bottomPastDock()).toBeLessThanOrEqual(0);
  });
});

describe("when the card stays away, or leaves the highlight alone", () => {
  it("leaves the highlight with somebody reading the answer, and is met on Another game", async () => {
    let answer: () => void = () => {};
    setRpcHandler(
      "check_proton_folder_card",
      () => new Promise((r) => (answer = () => r({ app_id: "367520", name: "Hollow Knight", line_now: GENERAL }))),
    );
    const s = draw();
    s.put("section 0");
    await act(async () => answer());
    await wait(200);
    expect(ring(s)).toBe("section 0");
    expect(words()).toContain("Hollow Knight?");
  });

  it("leaves the highlight on the question box while the next question stands in it", async () => {
    const gone = showQuestionBox({
      current: { words: "How do I beat Hor", setWords: () => {}, picture: null, setPicture: () => {} },
    });
    const s = draw();
    s.put(BOX);
    await wait(200);
    expect(words()).toContain("Hollow Knight?");
    expect(ring(s)).toBe(BOX);
    gone();
  });

  it.each([
    ["an answer written before the plugin started", folderTurn({ answeredAt: 100 }), false],
    ["an answer without the plugin's line", folderTurn({ answer: "Verify the game files." }), false],
    ["another card holding the chat's end", folderTurn(), true],
  ])("%s", async (_label, last, hidden) => {
    const s = draw(last, hidden);
    s.put(BOX);
    await wait(200);
    expect(words()).not.toContain("Look up the folder of");
    expect(ring(s)).toBe(BOX);
  });

  it("a back end that names no game", async () => {
    setRpcHandler("check_proton_folder_card", () => ({}));
    const s = await cardComes(true);
    expect(words()).not.toContain("Look up the folder of");
    expect(words()).toContain("Each game has its own folder");
    expect(ring(s)).toBe(BOX);
  });
});
