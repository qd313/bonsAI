/**
 * Title: The way from Decky's title bar into the chat
 * Purpose: Pin what is ours of the routes at the top of the Main tab: the order of the stops in Decky's title
 *          bar, which is the order Steam walks them in (Right from Decky's back arrow), the later stops Down
 *          from the chat's name can land on in the chat, and Up, Down, LB and RB from the + and the delete
 *          icon, which answer as the name does. Decky's real-shaped Quick Access page is drawn with bonsAI's
 *          real title view in Decky's bar and the real Main tab in bonsAI's box, as two parts of one page, and
 *          Steam's ring moves only by Steam's own transfer
 *          (test-harness/steamRing.tsx).
 * Used for: ChatTitleView.tsx, ChatRowIcons.tsx, chatRowMoves.ts, TitleTabStrip.tsx, takeFirstChatStop.ts.
 * Does not: Prove where Steam's own Right from the arrow lands; Steam makes that move, so it is a Deck check.
 *           The strip's layout and the name's own moves are topStrip.test.tsx; the first three stops of
 *           Down into the chat are MainTab.tabBarDownEarlier.test.tsx.
 */
import { useCallback, useRef, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../../test-harness/steamRing");
  /* The question box is a Decky TextField with the box's nav node on it: Steam's transfer lands on it. */
  return { ...stubs, Focusable: SteamRingFocusable, TextField: SteamRingFocusable };
});

import { ChatTitleView } from "./ChatTitleView";
import { getChatTitleState, resetChatTitleStore, setChatsMenuOpen } from "./chatTitleStore";
import { resetChatNameNav } from "./chatNameNav";
import { resetChatRowIconNav } from "./chatRowIconNav";
import { resetDeckyTitleParts } from "./deckyTitleParts";
import { resetDeckyHeaderShape, topStripActive } from "./deckyHeaderShape";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { tabBarExitDownFor, useTopStripTabBar } from "./useTopStripTabBar";
import { MainTabHarness, newMainTabCalls } from "../../../test-harness/chatTitleTestFixtures";
import type { MainTabProps } from "../../main-tab/MainTab";
import { TabIndicatorBar } from "../../plugin-shell/TabIndicatorBar";
import type { BonsaiTabId } from "../../plugin-shell/tabTitles";
import { resetNavFocusRegistry } from "../../../shared/dpad/navFocusRegistry";
import { rememberUiDocument, resetUiDocument } from "../../../shared/dpad/uiDocument";
import { DeckyQuickAccessPage, installQuickAccessLayout } from "../../../test-harness/deckyQuickAccessLayout";
import { stubReducedMotion } from "../../../test-harness/reducedMotion";
import { putSteamRingOn, steamRingHolder, type SteamEl } from "../../../test-harness/steamRing";

const TABS: BonsaiTabId[] = ["main", "ollama", "settings", "permissions", "about"];

/** A stand-in for index.tsx's Content: the tab showing, the tab bar wired as index.tsx wires it, the Main tab. */
function BonsaiRoot({ chat }: { chat: Partial<MainTabProps> }) {
  const [tab, setTab] = useState("main");
  const exitDown = useCallback(() => tabBarExitDownFor(tab), [tab]);
  const barInStrip = useTopStripTabBar({ tab, tabIds: TABS, selectTab: setTab, exitDown });
  const [calls] = useState(newMainTabCalls);
  const startOn = useRef("b").current;
  return (
    <div className="bonsai-scope" ref={(el) => rememberUiDocument(el)}>
      {barInStrip ? null : <TabIndicatorBar tabIds={TABS} currentTab={tab} selectTab={setTab} exitDown={exitDown} />}
      <div className="bonsai-decky-tabs-root">
        {tab === "main" ? (
          <MainTabHarness calls={calls} startOn={startOn} overrides={{ setIsUnifiedInputFocused: () => {}, ...chat }} />
        ) : null}
      </div>
    </div>
  );
}

/** bonsAI open on Main in Decky's page: its title view in Decky's bar, its box in Decky's gap. */
function mount(chat: Partial<MainTabProps> = {}, pageId?: string) {
  return render(
    <DeckyQuickAccessPage title={<ChatTitleView />} pageId={pageId}>
      <BonsaiRoot chat={chat} />
    </DeckyQuickAccessPage>,
  );
}

const q = <T extends HTMLElement = HTMLElement>(sel: string) => document.querySelector<T>(sel);

/** What a person would call a control in Decky's title bar or bonsAI's chat. */
function nameOf(el: Element | null): string {
  if (!el) return "nowhere";
  const h = el as HTMLElement;
  if (h.matches("button.DialogButton")) return "Decky's back arrow";
  if (h.classList.contains("bonsai-tab-bar")) return "the tab bar";
  if (h.classList.contains("bonsai-chat-title__name")) return "the chat's name";
  if (h.classList.contains("bonsai-chat-title__icon--new")) return "+";
  if (h.classList.contains("bonsai-chat-title__icon--delete")) return "delete";
  if (h.closest(".bonsai-unified-input-host")) return "the question box";
  if (h.classList.contains("bonsai-chat-turn-row-body")) return `the text of "${h.textContent}"`;
  if (h.classList.contains("bonsai-chat-turn-row-header")) {
    const state = h.classList.contains("bonsai-chat-turn-row-header--collapsed") ? "closed" : "open";
    return `the ${state} row "${h.textContent}"`;
  }
  return h.getAttribute("aria-label") ?? h.className;
}

/** The stops of Decky's title bar in page order: the order Steam walks them in. */
function titleBarStops(): string[] {
  const title = q('[data-decky="title"]')!;
  return Array.from(title.querySelectorAll('button.DialogButton, [data-steam-stop="true"]')).map(nameOf);
}

const ring = () => nameOf(steamRingHolder());
const name = () => q<SteamEl>(".bonsai-chat-title__name")!;

type Move = "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight";
/** One D-pad press where the ring is, as Steam delivers it. False when nothing of ours claimed it. */
function press(move: Move): boolean {
  let claimed = false;
  act(() => {
    claimed = (steamRingHolder() as SteamEl).__nav?.[move]?.() === true;
  });
  return claimed;
}

const STOPPED_WITH_NOTHING = "Request cancelled.";
function turn(id: string, question: string, answer = "First paragraph.\n\nSecond paragraph."): AskThreadCollapsedTurn {
  return { id, question, answer };
}

/** The Main tab with these saved questions and `open` the one whose answer is showing. */
function chatOf(turns: AskThreadCollapsedTurn[], open: string): Partial<MainTabProps> {
  return {
    askThreadCollapsed: turns,
    expandedTurnKey: open,
    lastExchange: { question: turns.at(-1)!.question, answer: turns.at(-1)!.answer },
    onTurnActivate: () => {},
    onRetryLastResponse: () => {},
  } as Partial<MainTabProps>;
}

/** The ring on the chat's name, then one press of Down. */
function downFromTheName(): void {
  act(() => putSteamRingOn(name()));
  expect(press("onMoveDown")).toBe(true);
}

let uninstallLayout: () => void = () => {};

beforeEach(() => {
  stubReducedMotion(true);
  resetChatTitleStore();
  resetChatNameNav();
  resetChatRowIconNav();
  resetDeckyTitleParts();
  resetDeckyHeaderShape();
  resetNavFocusRegistry();
  resetUiDocument();
  uninstallLayout = installQuickAccessLayout();
});
afterEach(() => {
  cleanup();
  uninstallLayout();
  vi.unstubAllGlobals();
});

describe("Right from Decky's back arrow goes into the name row: the order of Decky's title bar", () => {
  /* The bar is placed above the row by the stylesheet, but drawn after it in the page. Steam walks page
     order, so what is drawn right after the arrow is what Right from the arrow reaches. */
  const ORDER = ["Decky's back arrow", "+", "the chat's name", "delete", "the tab bar"];

  it("Main, bar in Steam's strip: the back arrow, then the name row, and the tab bar last", () => {
    mount();
    expect(topStripActive()).toBe(true);
    expect(titleBarStops()).toEqual(ORDER);
  });

  it("the order holds after leaving Main and coming back, which draws the name row anew", () => {
    mount();
    act(() => getChatTitleState().tabBar!.selectTab("ollama"));
    expect(titleBarStops()).toEqual(["Decky's back arrow", "the tab bar"]);
    act(() => getChatTitleState().tabBar!.selectTab("main"));
    expect(titleBarStops()).toEqual(ORDER);
  });
});

describe("Down into the chat: what takes the ring when the first question cannot", () => {
  /* Two saved questions draw no "N earlier" line, and only the newest one, while open, has a text stop. */
  const TWO = [turn("t1", "the older one"), turn("t2", "the newest one")];

  it("fourth stop, the older question closed: the open question's text, and Up retraces to the name", () => {
    mount(chatOf(TWO, "t2"));
    downFromTheName();
    const seen = ["the chat's name", ring()];
    for (let i = 0; i < 4 && ring() !== "the tab bar"; i += 1) {
      expect(press("onMoveUp")).toBe(true);
      if (ring() !== "the chat's name") expect(seen).not.toContain(ring());
      seen.push(ring());
    }
    expect(seen).toEqual([
      "the chat's name",
      'the text of "the newest one"',
      'the closed row "the older one"',
      "the chat's name",
      "the tab bar",
    ]);
  });

  it("fifth stop, the older question open: the newest question's closed row, not the question box", () => {
    mount(chatOf(TWO, "t1"));
    downFromTheName();
    expect(ring()).toBe('the closed row "the newest one"');
    /* Up from a closed row that is not the first is Steam's own move: nothing of ours claims it. */
    expect(press("onMoveUp")).toBe(false);
  });

  it("neither there (one question, its answer stopped with nothing kept): the question box", () => {
    mount(chatOf([turn("t1", "stopped at once", STOPPED_WITH_NOTHING)], "t1"));
    downFromTheName();
    expect(ring()).toBe("the question box");
  });

  it("the same question right after Stop, still the live one: the question box; with words kept, its text", () => {
    const live = {
      askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: "stopped at once",
      askStopped: true, lastExchange: null, onTurnActivate: () => {}, onRetryLastResponse: () => {},
    } as Partial<MainTabProps>;
    const { unmount } = mount(live);
    downFromTheName();
    expect(ring()).toBe("the question box");
    unmount();
    mount({ ...live, ollamaResponse: "Half an answer." });
    downFromTheName();
    expect(ring()).toBe('the text of "stopped at once"');
  });

  it("the newest of two stopped with nothing kept: its text, with its round arrow back, and Up retraces", () => {
    mount(chatOf([turn("t1", "the older one"), turn("t2", "stopped at once", STOPPED_WITH_NOTHING)], "t2"));
    downFromTheName();
    expect(ring()).toBe('the text of "stopped at once"');
    expect(q('[aria-label="Retry same prompt"]')).not.toBeNull();
    expect(press("onMoveUp")).toBe(true);
    expect(ring()).toBe('the closed row "the older one"');
  });
});

/** LB or RB where the ring is (Steam's button numbers 5 and 6). False when nothing of ours claimed it. */
function shoulder(button: 5 | 6): boolean {
  let claimed = false;
  act(() => {
    claimed = (steamRingHolder() as SteamEl).__nav?.onButtonDown?.({ detail: { button } }) === true;
  });
  return claimed;
}

const ROW = [
  ["the chat's name", ".bonsai-chat-title__name"],
  ["+", ".bonsai-chat-title__icon--new"],
  ["delete", ".bonsai-chat-title__icon--delete"],
] as const;
const ONE = chatOf([turn("t1", "one question")], "t1");

describe.each(ROW)("Up, Down, LB and RB from %s on the name row", (label, selector) => {
  function ringOnIt(): void {
    act(() => putSteamRingOn(q(selector)));
    expect(ring()).toBe(label);
  }

  it("Up goes to the tab bar and Down to the chat's first stop, and either closes an open chats menu", () => {
    mount(ONE);
    ringOnIt();
    act(() => setChatsMenuOpen(true));
    expect(press("onMoveUp")).toBe(true);
    expect(ring()).toBe("the tab bar");
    expect(getChatTitleState().menuOpen).toBe(false);

    ringOnIt();
    act(() => setChatsMenuOpen(true));
    expect(press("onMoveDown")).toBe(true);
    expect(ring()).toBe('the text of "one question"');
    expect(getChatTitleState().menuOpen).toBe(false);
  });

  it.each([
    ["LB", 5, "about"],
    ["RB", 6, "ollama"],
  ] as const)("%s switches tabs, wrapping, closes an open menu and leaves the ring on the tab bar", (_b, button, tab) => {
    mount(ONE);
    ringOnIt();
    act(() => setChatsMenuOpen(true));
    expect(shoulder(button)).toBe(true);
    expect(getChatTitleState().tab).toBe(tab);
    expect(ring()).toBe("the tab bar");
    expect(getChatTitleState().menuOpen).toBe(false);
  });

  it("with the bar left in bonsAI's box, Down is the bar and Up is Steam's own", () => {
    mount(ONE, "some_other_page");
    expect(topStripActive()).toBe(false);
    ringOnIt();
    expect(press("onMoveUp")).toBe(false);
    expect(press("onMoveDown")).toBe(true);
    expect(ring()).toBe("the tab bar");
  });
});

describe("a greyed delete icon (the new-chat spot) still has every way out", () => {
  it("Up, Down and RB answer as they do when it is lit", () => {
    mount({ activeChatSlotId: null });
    const bin = () => q(".bonsai-chat-title__icon--delete")!;
    expect(bin().getAttribute("data-off")).toBe("true");
    act(() => putSteamRingOn(bin()));
    expect(press("onMoveUp")).toBe(true);
    expect(ring()).toBe("the tab bar");
    act(() => putSteamRingOn(bin()));
    expect(press("onMoveDown")).toBe(true);
    expect(ring()).toBe("the question box");
    act(() => putSteamRingOn(bin()));
    expect(shoulder(6)).toBe(true);
    expect(getChatTitleState().tab).toBe("ollama");
    expect(ring()).toBe("the tab bar");
  });
});
