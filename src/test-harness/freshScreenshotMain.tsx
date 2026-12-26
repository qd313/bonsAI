/**
 * Title: The Main tab with a screenshot just taken, for the offer's tests
 * Purpose: Draws the real Main tab with a fresh picture waiting at the stand-in back end, and gives the tests
 *          the pad (`press`), the ring (`ring`, `nameOf`) and the things on screen (the offer, the suggestion
 *          chips, the question box) by the names a person would use.
 * Used for: FreshScreenshotChip.test.tsx (the offer as it always works) and FreshScreenshotChip.ownCapture.test.tsx
 *           (the one reopening after bonsAI's own capture). Both replace `@decky/ui` with ringDeckyUi.tsx first.
 *           The tests of how many suggestions the row shows (MainTabPresetRow.count*.test.tsx) draw it with `over`.
 * Does not: Model Steam's scroll or its own spatial step; the walk test brings those.
 */
import { useState } from "react";
import { vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { toaster } from "@decky/api";

import { MainTab } from "../features/main-tab/MainTab";
import type { MainTabProps } from "../features/main-tab/MainTab";
import type { AskAttachment, ScreenshotItem } from "../types/bonsaiUi";
import { stubReducedMotion } from "./reducedMotion";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "./fakeDeckyRpc";
import { resetUiDocument } from "../shared/dpad/uiDocument";
import { registerNavFocus, resetNavFocusRegistry } from "../shared/dpad/navFocusRegistry";
import { resetDetailsSlotStore } from "../features/answer/details/detailsSlotStore";
import { useScreenshotBrowser } from "../features/media/useScreenshotBrowser";
import { endOwnCaptureReopening } from "../features/media/ownCaptureReopening";
import { resetFreshScreenshotForTests } from "../features/media/freshScreenshot";
import { steam, type Handlers, type NavEl } from "./ringDeckyUi";

export const OFFER_WORDS = "Attach the screenshot you just took";
export const PREVIEW = "data:image/jpeg;base64,/9j/4AAQSkZJRg==";

export function freshItem(over: Partial<ScreenshotItem> = {}): ScreenshotItem {
  return {
    path: "/home/deck/.local/share/Steam/userdata/<user>/760/remote/367520/screenshots/20261129154512_1.jpg",
    name: "20261129154512_1.jpg",
    mtime: Date.now() / 1000 - 10,
    source: "steam_recent",
    app_id: "367520",
    size_bytes: 412_000,
    preview_data_uri: PREVIEW,
    ...over,
  };
}

export type Knobs = { allowed?: boolean; isAsking?: boolean; helpChip?: boolean; aiChip?: boolean;
  /** Any of the Main tab's own props, over the ones here: how many suggestions the row shows, a chat with an answer. */
  over?: Partial<MainTabProps>;
};
export const attached: Array<AskAttachment | null> = [];

/** The capture's own press, as the paperclip menu calls it on the screen that is showing. */
export let takeOwnScreenshot: () => Promise<void> = async () => {};

export function Harness({ allowed = true, isAsking = false, helpChip = false, aiChip = false, over }: Knobs) {
  const [selected, setSelected] = useState<AskAttachment | null>(null);
  takeOwnScreenshot = useScreenshotBrowser({
    getIsAsking: () => isAsking, mediaLibraryAccess: allowed, filesystemWrite: false,
  }).onTakeScreenshot;
  const props = {
    fullBleedRowStyle: {}, isAsking, selectedAttachment: selected, ollamaContext: {}, unifiedInput: "",
    showSlowWarning: false, latencyWarningSeconds: 30, ollamaResponse: "", elapsedSeconds: null,
    lastApplied: null, canSaveDesktopNote: false, onOpenDesktopNoteSave: () => {}, askMode: "strategy",
    askThreadCollapsed: [], expandedTurnKey: null, askThreadDisplayQuestion: "",
    lastExchange: null, transparencySnapshot: null,
    liveReplyFeedbackRating: null, onReplyFeedback: () => {}, onReplyMicroAction: () => {},
    onAskOllama: async () => {}, onTurnActivate: () => {}, onRetryLastResponse: () => {},
    suggestedPrompts: [{ text: "How can I optimize for battery life?" }, { text: "Which Ollama model fits my Deck?" }],
    showPluginHelpChip: helpChip, presetCarouselInject: aiChip ? { text: "Try the flamethrower on the boss" } : null,
    onOpenPluginHelp: () => {},
    recentScreenshots: [], mediaLibraryEnabled: allowed,
    setUnifiedInput: () => {}, setIsUnifiedInputFocused: () => {},
    isUnifiedInputFocused: false, ollamaIp: "127.0.0.1",
    onOpenScreenshotBrowser: () => {}, onTakeScreenshot: () => {}, onCancelAsk: () => {}, onMicInput: () => {},
    setSelectedAttachment: (next: AskAttachment | null) => {
      attached.push(next);
      setSelected(next);
    },
    clearUnifiedInput: () => {}, showSearchClearButton: false, mediaError: "",
    answerMenu: { control: "auto", onPick: () => {} }, unifiedInputSurfacePx: 60, usesNativeMultilineField: true,
    unifiedInputHostRef: { current: null }, unifiedInputFieldLayerRef: { current: null },
    unifiedInputMeasureRef: { current: null }, attachActionHostRef: { current: null },
    askBarHostRef: { current: null }, screenshotBrowserHostRef: { current: null },
    ...over,
  } as unknown as MainTabProps;
  return <MainTab {...props} />;
}

export let root: HTMLDivElement;
export let view: ReturnType<typeof render>;
export const aboveTheChat: string[] = [];

export function listCalls() {
  return getRpcCallLog().filter((c) => c.method === "list_recent_screenshots");
}
/** Lets the back end's answer arrive and the screen catch up. */
export async function settle() {
  for (let i = 0; i < 4; i++) {
    await act(async () => {
      await new Promise((r) => setTimeout(r, 0));
    });
  }
}
/** Draws the Main tab with the ring nowhere yet; `pane` puts it in a scroll pane of the test's own. */
export function mountMain(knobs: Knobs = {}, pane?: HTMLElement) {
  root = document.createElement("div");
  root.className = "bonsai-scope";
  if (pane) root.appendChild(pane);
  document.body.appendChild(root);
  view = render(<Harness {...knobs} />, { container: pane ?? root });
  root.querySelectorAll<HTMLElement>('[data-decky-ui="TextField"]').forEach((el) => el.setAttribute("tabindex", "0"));
}
/** The panel open on Main, the ring on the question box, the look for the newest picture over. */
export async function openMain(knobs: Knobs = {}) {
  mountMain(knobs);
  act(() => questionBox().focus());
  await settle();
}
export function questionBox(): HTMLElement {
  return root.querySelector<HTMLElement>('[data-decky-ui="TextField"]')!;
}
export function offerChip(): HTMLButtonElement | null {
  return root.querySelector<HTMLButtonElement>(`button[aria-label="${OFFER_WORDS}"]`);
}
export function suggestionChips(): HTMLElement | null {
  return root.querySelector<HTMLElement>(".bonsai-preset-carousel-focus-root");
}
export function ring(): HTMLElement | null {
  return document.activeElement as HTMLElement | null;
}
export function nameOf(el: Element | null): string {
  if (!el || el === document.body) return "nothing";
  if (el.closest(`[aria-label="${OFFER_WORDS}"]`)) return "screenshot offer";
  if (el.closest(".bonsai-preset-help-chip")) return "help chip";
  if (el.closest(".bonsai-pyro-inject-chip")) return "suggestion from the AI";
  if (el.closest(".bonsai-preset-carousel-focus-root")) return "suggestion chips";
  if (el === questionBox()) return "question box";
  return (el as HTMLElement).getAttribute("aria-label") ?? el.className;
}
/** One press, as Steam delivers it: the ring's own handler first, then each container's. */
export function press(key: keyof Handlers): boolean {
  let el = ring() as NavEl | null;
  let claimed = false;
  act(() => {
    while (el) {
      const h = el.__nav?.[key];
      if (h && h({ preventDefault: () => {} }) === true) {
        claimed = true;
        return;
      }
      el = el.parentElement as NavEl | null;
    }
  });
  return claimed;
}

/** Before each test: nothing remembered from the one before, and one fresh picture on the Deck. */
export function resetMain() {
  stubReducedMotion(true);
  resetUiDocument();
  resetNavFocusRegistry();
  resetDetailsSlotStore();
  resetFakeDeckyRpc();
  resetFreshScreenshotForTests();
  endOwnCaptureReopening();
  vi.mocked(toaster.toast).mockClear();
  setRpcHandler("list_recent_screenshots", () => ({ success: true, items: [freshItem()] }));
  steam.transfers = [];
  steam.boxDeclines = 0;
  steam.offerDeclines = 0;
  attached.length = 0;
  aboveTheChat.length = 0;
  /* The stops above the chat, as Steam's graph holds them: a press that reaches one is recorded. */
  for (const id of ["chat-name", "tab-bar"] as const) {
    registerNavFocus(id, { current: { TakeFocus: () => { aboveTheChat.push(id); return true; } } });
  }
}
/** After each test: the screen goes. */
export function closeMain() {
  vi.unstubAllGlobals();
  cleanup();
  document.body.innerHTML = "";
}

/** The back end's answer held back, so the offer can arrive while the ring is already somewhere. */
export function answerLater(): (items: ScreenshotItem[]) => Promise<void> {
  let answer: ((v: unknown) => void) | null = null;
  setRpcHandler("list_recent_screenshots", () => new Promise((r) => (answer = r)));
  return async (items) => {
    answer?.({ success: true, items });
    await settle();
  };
}
