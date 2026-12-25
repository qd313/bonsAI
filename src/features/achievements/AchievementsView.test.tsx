/**
 * Title: The list of missing achievements in the Search tab
 * Purpose: The real Search tab with the list open: the words are the drawing's, no hidden name or word is
 *          anywhere in the page before its own press, one press uncovers one, "Hide spoilers until I tap" off shows
 *          them open, a share of players Steam does not give is not shown, the order holds while the list is open, pictures load only from Steam's own addresses while internet downloads are allowed, B goes
 *          back to the game's name, and another tab showing (LB, RB) closes the list.
 * Used for: AchievementsView.tsx, SearchTab.tsx, useSearchTabPayload.tsx.
 */
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({
  listChatSlotQuestions: vi.fn(),
  listUserNotes: vi.fn(),
  saveUserNote: vi.fn(),
  searchRagCorpusNotes: vi.fn(),
}));
vi.mock("../search-tab/searchApi", () => api);
vi.mock("@decky/ui", async () => (await import("../search-tab/searchTabTestKit")).deckyUiForSearch());

import { entry, hollowKnightAnswer, removeSteamAchievements, stubSteamAchievements, type SteamEntry } from "./achievementsTestKit";
import { openAchievements, resetAchievementsStore, useGameAchievements } from "./achievementsStore";
import { pressOn, ringStop } from "../search-tab/searchTabTestKit";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";
import { resetSearchSaved } from "../search-tab/searchTabStore";
import { SearchTab, type SearchTabProps } from "../search-tab/SearchTab";
import { useSearchTabPayload } from "../plugin-shell/tabs/useSearchTabPayload";
import { setDownloadPermissionBridge } from "../downloads/downloadNotice";
import { registerNavFocus, resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import type { SteamEl } from "../../test-harness/steamRing";

let tabs: string[];

const downloads = (enabled: boolean) => setDownloadPermissionBridge({ enabled, kidsLockActive: false } as never);

beforeEach(() => {
  resetSearchSaved();
  resetSearchJump();
  resetNavFocusRegistry();
  resetAchievementsStore();
  downloads(true);
  tabs = [];
  registerSearchTabSwitch((id) => tabs.push(id));
  api.listChatSlotQuestions.mockReset().mockResolvedValue([]);
  api.listUserNotes.mockReset().mockResolvedValue([]);
});

afterEach(() => {
  removeSteamAchievements();
  setDownloadPermissionBridge(null);
  vi.useRealTimers();
});

const tab = (over: Partial<SearchTabProps> = {}) => (
  <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={vi.fn()} {...over} />
);

async function show(answer: SteamEntry[], opts?: { hideSpoilers?: boolean }, over: Partial<SearchTabProps> = {}) {
  stubSteamAchievements(answer);
  openAchievements("367520", "Hollow Knight", opts);
  const view = render(tab(over));
  await screen.findByText(/missing$/);
  return view;
}

const rows = (root: ParentNode) => Array.from(root.querySelectorAll<HTMLElement>(".bonsai-search__ach"));
const hiddenLine = () => screen.getByLabelText(/hidden one/);
const coveredRows = () => screen.queryAllByLabelText(/^Hidden achievement/);
const press = (el: HTMLElement) => act(() => void pressOn(el as SteamEl, "onOKButton"));
/* Everything a person could read off the page, hidden attributes included. */
const page = (root: HTMLElement) => root.innerHTML;

describe("the list", () => {
  it("has the drawing's heading and rows in place of the Search tab's own things", async () => {
    const view = await show(hollowKnightAnswer());
    expect(screen.getByText("Hollow Knight · 61 missing")).toBeTruthy();
    expect(screen.queryByText("Search")).toBeNull();
    expect(screen.queryByLabelText("Search for a word")).toBeNull();
    expect(rows(view.container)).toHaveLength(38);
    expect(rows(view.container)[0].textContent).toBe("Open 01What Open 01 asks for90%");
    expect(hiddenLine().textContent).toBe("?24 hidden onesCovered, so nothing is spoiled▸");
  });

  it("says one hidden one as one", async () => {
    await show([entry({ strName: "Open" }), entry({ strName: "Secret", bHidden: true })]);
    expect(hiddenLine().textContent).toContain("1 hidden one");
    expect(hiddenLine().textContent).not.toContain("ones");
  });

  it("shows how far along where Steam counts it", async () => {
    const view = await show([entry({ strName: "Grubfriend", flCurrentProgress: 19, flMaxProgress: 23 }), entry({ strName: "Rare", flAchieved: 0.2 })]);
    expect(rows(view.container).map((r) => r.querySelector("em")!.textContent)).toEqual(["19 of 23", "<1%"]);
  });

  it("shows no share where Steam gives none, on an open or a covered row", async () => {
    const view = await show([
      entry({ strName: "Open", flAchieved: 0 }),
      entry({ strName: "Secret", bHidden: true, flAchieved: 0 }),
    ]);
    press(hiddenLine());
    expect(rows(view.container).map((r) => r.textContent).join()).not.toContain("%");
    expect(rows(view.container)[0].getAttribute("aria-label")).toBe("Open, What Open asks for");
    expect(coveredRows()[0].getAttribute("aria-label")).toBe("Hidden achievement. Tap to uncover this one");
  });

  it("keeps the order it opened with when a later read brings the shares", async () => {
    const answer = (a: number, b: number) => [entry({ strName: "Rare", flAchieved: a }), entry({ strName: "Common", flAchieved: b })];
    stubSteamAchievements(answer(0, 0));
    const before = renderHook(() => useGameAchievements("367520"));
    await waitFor(() => expect(before.result.current.state).toBe("ready"));
    before.unmount();
    let answerNow!: () => void;
    stubSteamAchievements(
      () => new Promise((give) => (answerNow = () => give({ result: 1, data: { rgAchievements: answer(3, 71) } }))),
    );
    openAchievements("367520", "Hollow Knight");
    const view = render(tab());
    const names = () => rows(view.container).map((r) => r.getAttribute("aria-label")!.split(",")[0]);
    expect(names()).toEqual(["Rare", "Common"]);
    await act(async () => answerNow());
    expect(view.container.textContent).toContain("71%");
    expect(names()).toEqual(["Rare", "Common"]);
  });

  it("has no hidden name or word anywhere in the page until that row is pressed", async () => {
    const view = await show(hollowKnightAnswer());
    expect(page(view.container)).not.toMatch(/Secret|Hidden words/);
    press(hiddenLine());
    expect(coveredRows()).toHaveLength(24);
    expect(coveredRows()[0].textContent).toBe("?HiddenTap to uncover this one30%");
    expect(page(view.container)).not.toMatch(/Secret|Hidden words/);
    const pressed = coveredRows()[2];
    press(pressed);
    /* The same control, so the ring stays on it. */
    expect(pressed.getAttribute("aria-label")).toMatch(/^Secret 03,/);
    expect(coveredRows()).toHaveLength(23);
    expect(page(view.container)).toContain("Secret 03");
    expect(page(view.container).match(/Secret \d\d/g)!.every((n) => n === "Secret 03")).toBe(true);
    press(hiddenLine());
    expect(coveredRows()).toHaveLength(0);
  });

  it("covers them again the next time the list opens", async () => {
    const view = await show(hollowKnightAnswer());
    press(hiddenLine());
    press(coveredRows()[0]);
    view.unmount();
    const again = await show(hollowKnightAnswer());
    expect(page(again.container)).not.toMatch(/Secret/);
  });

  it("lists the hidden ones open with 'Hide spoilers until I tap' off", async () => {
    const view = await show(hollowKnightAnswer(), { hideSpoilers: false });
    expect(screen.queryByLabelText(/hidden one/)).toBeNull();
    expect(rows(view.container)).toHaveLength(61);
    expect(page(view.container)).toContain("Secret 24");
  });

  it("hands an open row's name and words to whoever asks, and a covered press only uncovers", async () => {
    const onAsk = vi.fn();
    const view = await show(hollowKnightAnswer(), undefined, { onAskAchievement: onAsk });
    press(rows(view.container)[0]);
    expect(onAsk).toHaveBeenLastCalledWith({ name: "Open 01", description: "What Open 01 asks for" });
    press(hiddenLine());
    press(coveredRows()[0]);
    expect(onAsk).toHaveBeenCalledTimes(1);
    press(screen.getByLabelText(/^Secret 01/));
    expect(onAsk).toHaveBeenLastCalledWith({ name: "Secret 01", description: "Hidden words 01" });
  });

  it("shows no list and no error when Steam gives no answer", async () => {
    stubSteamAchievements(() => Promise.reject(new Error("no")));
    openAchievements("367520", "Hollow Knight");
    const view = render(tab());
    await act(async () => {});
    expect(rows(view.container)).toHaveLength(0);
    expect(view.container.textContent).not.toMatch(/missing|error|fail/i);
  });
});

describe("the pictures", () => {
  const one = (over: Partial<SteamEntry> = {}) => [entry({ strName: "Open", ...over })];
  const picture = (root: HTMLElement) => root.querySelector<HTMLImageElement>(".bonsai-search__ach img");
  const trophy = (root: HTMLElement) => root.querySelector(".bonsai-search__ach i svg");

  it("loads Steam's picture while internet downloads are allowed", async () => {
    const view = await show(one());
    expect(picture(view.container)!.src).toContain("steamstatic.com");
    fireEvent.error(picture(view.container)!);
    expect(picture(view.container)).toBeNull();
    expect(trophy(view.container)).not.toBeNull();
  });

  it.each([
    ["internet downloads are off", false, {}],
    ["the address is not Steam's", true, { strImage: "https://example.com/a.jpg" }],
    ["there is no address", true, { strImage: "" }],
  ] as const)("is a plain trophy when %s", async (_name, allowed, over) => {
    downloads(allowed);
    const view = await show(one(over));
    expect(picture(view.container)).toBeNull();
    expect(trophy(view.container)).not.toBeNull();
  });
});

describe("leaving it", () => {
  it("lands on the first row when it opens", async () => {
    const view = await show(hollowKnightAnswer());
    await waitFor(() => expect(ringStop()).toBe(rows(view.container)[0]));
  });

  it("goes back to Main with the ring on the game's name on B", async () => {
    const view = await show(hollowKnightAnswer());
    const name = { TakeFocus: vi.fn(() => true) };
    registerNavFocus("ask-game", { current: name });
    const root = view.container.querySelector<SteamEl>(".bonsai-search")!;
    act(() => void pressOn(root, "onCancelButton"));
    expect(tabs).toEqual(["search", "main"]);
    await waitFor(() => expect(name.TakeFocus).toHaveBeenCalled());
    expect(screen.getByText("Search")).toBeTruthy();
  });

  it("closes when another tab shows", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    let at = "main";
    const Shell = () =>
      useSearchTabPayload({
        active: at === "search",
        isAsking: false,
        intentPackIndex: { aliasSynonym: [], expansion: [] },
        onSettingClick: vi.fn(),
        currentTab: at,
        selectTab: (id) => tabs.push(id),
        selectSlot: async () => {},
      });
    const view = render(<Shell />);
    act(() => void openAchievements("367520", "Hollow Knight"));
    at = "search";
    view.rerender(<Shell />);
    await screen.findByText("Hollow Knight · 61 missing");
    at = "about";
    view.rerender(<Shell />);
    expect(screen.queryByText("Hollow Knight · 61 missing")).toBeNull();
    at = "search";
    view.rerender(<Shell />);
    expect(screen.getByText("Search")).toBeTruthy();
  });
});
