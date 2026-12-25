/**
 * Title: The game's name on the Main tab, joined to the list of missing achievements
 * Purpose: The real Main tab and the real Search tab, swapped as the shell swaps them: with a game running and an
 *          achievement missing the name in the question box is a button, a press opens the list in Search, and B
 *          comes back to Main with Steam's transfer onto the name. With nothing missing, no answer from Steam or no
 *          game it stays plain words.
 * Used for: MainTab.tsx and useGameNameButton.ts.
 */
import React, { useEffect, useState } from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const api = vi.hoisted(() => ({ listChatSlotQuestions: vi.fn(), listUserNotes: vi.fn(), saveUserNote: vi.fn(), searchRagCorpusNotes: vi.fn() }));
vi.mock("../search-tab/searchApi", () => api);

type NavEl = HTMLElement & { __nav?: Record<string, ((e?: unknown) => unknown) | undefined> };
const hoisted = vi.hoisted(() => ({ transfers: [] as HTMLElement[] }));

/* Keeps A and B on the element, and gives `navRef` Steam's transfer onto the first control inside. */
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const withNav = (Base: React.ElementType) =>
    React.forwardRef<HTMLElement, Record<string, unknown>>(function NavStub(props, ref) {
      const { navRef, ...rest } = props as Record<string, unknown> & { navRef?: { current: unknown } };
      const setRef = (el: HTMLElement | null) => {
        if (el) {
          (el as NavEl).__nav = { onOKButton: props.onOKButton as never, onCancelButton: props.onCancelButton as never };
          if (navRef) {
            navRef.current = {
              TakeFocus: () => {
                const target = el.querySelector<HTMLElement>("button:not([disabled]), [tabindex]") ?? el;
                hoisted.transfers.push(target);
                return true;
              },
            };
          }
        }
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
      };
      return <Base {...rest} ref={setRef} />;
    });
  return { ...stubs, Focusable: withNav(stubs.Focusable), TextField: withNav(stubs.TextField), Button: withNav(stubs.Button) };
});

import { MainTab, type MainTabProps } from "./MainTab";
import { SearchTab } from "../search-tab/SearchTab";
import { registerSearchTabSwitch, resetSearchJump } from "../search-tab/searchJumpStore";
import { resetSearchSaved } from "../search-tab/searchTabStore";
import { entry, hollowKnightAnswer, removeSteamAchievements, stubSteamAchievements } from "../achievements/achievementsTestKit";
import { resetAchievementsStore } from "../achievements/achievementsStore";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { resetUiDocument } from "../../shared/dpad/uiDocument";
import { stubReducedMotion } from "../../test-harness/reducedMotion";
import type { OllamaContextUi } from "../../types/bonsaiUi";

const HOLLOW_KNIGHT: OllamaContextUi = { app_id: "367520", app_context: "active", app_name: "Hollow Knight" };
const NO_GAME: OllamaContextUi = { app_id: "", app_context: "none" };

const mainProps = (context: OllamaContextUi, over: Partial<MainTabProps>) =>
  ({
    fullBleedRowStyle: {}, isAsking: false, selectedAttachment: null, ollamaContext: context, unifiedInput: "",
    showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "", elapsedSeconds: null,
    lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "strategy",
    askThreadCollapsed: [], expandedTurnKey: "live", askThreadDisplayQuestion: "",
    lastExchange: null, transparencySnapshot: null,
    liveReplyFeedbackRating: null, onReplyFeedback: () => {}, onReplyMicroAction: () => {},
    onAskOllama: async () => {}, onTurnActivate: () => {}, onRetryLastResponse: () => {},
    suggestedPrompts: [{ text: "How can I optimize for battery life?" }], showPluginHelpChip: false,
    recentScreenshots: [],
    setUnifiedInput: () => {}, presetCarouselInject: null, setIsUnifiedInputFocused: () => {},
    isUnifiedInputFocused: false, ollamaIp: "127.0.0.1",
    onOpenScreenshotBrowser: () => {}, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    setSelectedAttachment: () => {}, clearUnifiedInput: () => {}, showSearchClearButton: false, mediaError: "",
    answerMenu: { control: "auto", onPick: () => {} }, unifiedInputSurfacePx: 60, usesNativeMultilineField: true,
    unifiedInputHostRef: { current: null }, unifiedInputFieldLayerRef: { current: null },
    unifiedInputMeasureRef: { current: null }, attachActionHostRef: { current: null },
    askBarHostRef: { current: null }, screenshotBrowserHostRef: { current: null },
    ...over,
  }) as unknown as MainTabProps;

/** The two tabs as the shell swaps them: only the one showing is drawn. */
function Shell({ context = HOLLOW_KNIGHT, over = {} }: { context?: OllamaContextUi; over?: Partial<MainTabProps> }) {
  const [tab, setTab] = useState("main");
  useEffect(() => registerSearchTabSwitch(setTab), []);
  return tab === "main" ? (
    <MainTab {...mainProps(context, over)} />
  ) : (
    <SearchTab active isAsking={false} intentPackIndex={{ aliasSynonym: [], expansion: [] }} onSettingClick={() => {}} />
  );
}

const nameButton = () => document.querySelector<HTMLElement>("button.bonsai-ask-strip-game");
const plainName = () => document.querySelector<HTMLElement>("span.bonsai-ask-strip-game");

beforeEach(() => {
  stubReducedMotion(true);
  resetUiDocument();
  resetNavFocusRegistry();
  resetSearchJump();
  resetSearchSaved();
  resetAchievementsStore();
  hoisted.transfers = [];
  api.listChatSlotQuestions.mockReset().mockResolvedValue([]);
  api.listUserNotes.mockReset().mockResolvedValue([]);
});

afterEach(() => {
  vi.unstubAllGlobals();
  removeSteamAchievements();
});

describe("the game's name on the Main tab", () => {
  it("opens the list on a press, and B comes back with the ring sent to the name", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    const view = render(<Shell />);
    await waitFor(() => expect(nameButton()).not.toBeNull());
    expect(nameButton()!.getAttribute("aria-label")).toContain("61 achievements missing");
    fireEvent.click(nameButton()!);
    await screen.findByText("Hollow Knight · 61 missing");
    hoisted.transfers = [];
    const root = view.container.querySelector<NavEl>(".bonsai-search")!;
    act(() => void root.__nav!.onCancelButton!());
    /* The count is known already, so the button is there as soon as Main is. */
    expect(nameButton()).not.toBeNull();
    await waitFor(() => expect(hoisted.transfers).toContain(nameButton()));
  });

  it("covers hidden ones by the person's own spoiler setting", async () => {
    stubSteamAchievements(hollowKnightAnswer());
    render(<Shell over={{ strategySpoilerMaskingEnabled: false }} />);
    await waitFor(() => expect(nameButton()).not.toBeNull());
    fireEvent.click(nameButton()!);
    await screen.findByLabelText(/^Secret 01/);
  });

  it.each([
    ["every one is won", () => stubSteamAchievements([entry({ strName: "Won", bAchieved: true })])],
    ["the game has none", () => stubSteamAchievements([])],
    ["Steam gives no answer", () => stubSteamAchievements(() => Promise.reject(new Error("no")))],
  ])("stays plain words when %s", async (_name, stub) => {
    const call = stub();
    render(<Shell />);
    await act(async () => {});
    expect(call).toHaveBeenCalled();
    expect(nameButton()).toBeNull();
    expect(plainName()!.textContent).toBe("Hollow Knight");
  });

  it("asks Steam nothing with no game running", async () => {
    const call = stubSteamAchievements(hollowKnightAnswer());
    render(<Shell context={NO_GAME} />);
    await act(async () => {});
    expect(call).not.toHaveBeenCalled();
    expect(plainName()!.textContent).toBe("No game");
  });
});
