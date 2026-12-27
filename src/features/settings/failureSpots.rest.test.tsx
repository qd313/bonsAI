/**
 * Title: Voice, screenshots, the developer page and notes say what did not work, then the real error
 *
 * Purpose: A call that times out and one that throws each give a plain title and the real error as the body. Where a
 * call has no time limit of its own, the "times out" case ends it with the same error a limit would.
 */
import { act, fireEvent, render, renderHook, screen } from "@testing-library/react";
import type { ComponentProps, ReactElement } from "react";
import { Navigation } from "@decky/ui";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ box: null as ReactElement | null, clipboard: (): Promise<string> => Promise.resolve("") }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: ReactElement) => {
    hoisted.box = el;
  }),
);
vi.mock("../downloads/downloadNotice", async (original) => ({
  ...(await original<typeof import("../downloads/downloadNotice")>()),
  confirmDownload: async () => true,
}));
vi.mock("../media/clipboardStash", async (original) => ({
  ...(await original<typeof import("../media/clipboardStash")>()),
  readClipboardText: () => hoisted.clipboard(),
}));

import { FAILING_WAYS, passTheTime, popUps } from "../../test-harness/failingCalls";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { developerProps } from "../../test-harness/ringTestProps";
import { DeveloperTab, type DeveloperTabProps } from "../developer/DeveloperTab";
import { useDeveloperToolActions } from "../developer/useDeveloperToolActions";
import { MainTabScreenshotBrowser } from "../media/MainTabScreenshotBrowser";
import { useScreenshotBrowser } from "../media/useScreenshotBrowser";
import { useDesktopNoteSaveModal } from "../user-notes/useDesktopNoteSaveModal";
import { useVoiceAskInput } from "../voice/useVoiceAskInput";
import { offerVoiceDownloads } from "../voice/voiceFirstUseOffer";
import { VoiceInputSettingsSection } from "../voice/VoiceInputSettingsSection";

beforeEach(() => {
  vi.useFakeTimers();
  resetFakeDeckyRpc();
  vi.mocked(toaster.toast).mockClear();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function expectPopUp(title: string, error: RegExp) {
  const last = popUps().at(-1);
  expect(last?.title).toBe(title);
  expect(last?.body).toMatch(error);
}

const screenshots = () =>
  renderHook(() => useScreenshotBrowser({ getIsAsking: () => false, mediaLibraryAccess: true, filesystemWrite: true } as never));

describe.each(FAILING_WAYS)("a call that $way", ({ way, handler, error }) => {
  /* For calls with no limit of their own. */
  const ends = way === "times out" ? () => Promise.reject(new Error("RPC timeout after 15000ms: x")) : handler;

  it("listing screenshots: the line in the chat", async () => {
    setRpcHandler("list_recent_screenshots", handler);
    const { result } = screenshots();
    act(() => void result.current.loadRecentScreenshots(5));
    await passTheTime();
    const [plain, real] = result.current.mediaError.split("\n\n");
    expect(plain).toBe("The screenshots could not be listed.");
    expect(real).toMatch(error);
  });

  it("taking a screenshot", async () => {
    Object.assign(Navigation, { CloseSideMenus: () => {} });
    setRpcHandler("take_steam_screenshot", handler);
    const { result } = screenshots();
    act(() => void result.current.onTakeScreenshot());
    await passTheTime();
    expect(result.current.mediaError.split("\n\n")[0]).toBe("The screenshot was not saved.");
    expectPopUp("The screenshot was not saved", error);
  });

  it("pasting the clipboard", async () => {
    hoisted.clipboard = ends as () => Promise<string>;
    render(
      <MainTabScreenshotBrowser
        {...({ fullBleedRowStyle: {}, presetButtonSurface: {}, screenshotBrowserHostRef: { current: null }, recentScreenshots: [], mediaError: "" } as unknown as ComponentProps<typeof MainTabScreenshotBrowser>)}
        loadRecentScreenshots={async () => {}}
        onCloseScreenshotBrowser={() => {}}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Paste from clipboard into Ask field" }));
    await passTheTime();
    expectPopUp("The clipboard could not be read", error);
  });

  it("starting voice input", async () => {
    setRpcHandler("start_voice_transcription", ends);
    const { result } = renderHook(() =>
      useVoiceAskInput({ setUnifiedInput: () => {}, unifiedInput: "", microphoneAccess: true, isAsking: false, uiT: (k: string) => k } as never),
    );
    act(() => result.current.onMicInput());
    await passTheTime();
    expectPopUp("Voice input did not start", error);
  });

  it("setting Voice input up from the microphone", async () => {
    setRpcHandler("get_voice_engine_status", () => ({ model_id: "base.en" }));
    setRpcHandler("install_voice_engine", handler);
    void offerVoiceDownloads();
    await passTheTime();
    expectPopUp("Voice input is not set up", error);
  });

  it("installing the voice engine from Settings", async () => {
    setRpcHandler("get_voice_engine_status", () => ({ binary_ready: false, model_ready: false, model_id: "tiny.en" }));
    setRpcHandler("get_voice_install_status", () => ({ phase: "idle" }));
    setRpcHandler("install_voice_engine", handler);
    render(<VoiceInputSettingsSection voiceSttModel="tiny.en" setVoiceSttModel={() => {}} microphoneAccessEnabled />);
    await passTheTime();
    fireEvent.click(screen.getByText("Install voice engine"));
    await passTheTime();
    expectPopUp("Voice input was not set up", error);
  });

  it("the developer page's test library", async () => {
    const tab = render(
      <DeveloperTab
        {...({ capturedErrors: [], devFrozenTestChips: [], desktopAppLogLevel: "default", tabResumeMode: "resume" } as unknown as DeveloperTabProps)}
        tuning={developerProps().tuning}
        onClearErrors={() => {}}
        onInstallSeedKnowledgeBase={async () => void (await ends())}
      />,
    );
    const button = (words: RegExp) => [...tab.container.querySelectorAll("button")].find((x) => words.test(x.textContent ?? ""));
    if (!button(/seed knowledge/i)) fireEvent.click(button(/Open all/)!);
    const install = button(/seed knowledge/i);
    fireEvent.click(install!);
    await passTheTime();
    expectPopUp("The seed library was not installed", error);
  });

  it("saving a desktop note", async () => {
    setRpcHandler("append_desktop_debug_note", handler);
    const { result } = renderHook(() =>
      useDesktopNoteSaveModal({
        filesystemWrite: true,
        lastExchange: { question: "q", answer: "a", model: "m", askMode: "speed" },
        jumpToPermission: () => {},
        currentTab: "main",
        finalizeShowModalAndRestoreActiveTab: () => {},
        returnTabRef: { current: null },
      } as never),
    );
    act(() => result.current());
    const box = hoisted.box as ReactElement<{ onConfirm: (stem: string) => Promise<void> }>;
    act(() => void box.props.onConfirm("notes"));
    await passTheTime();
    expectPopUp("The note was not saved", error);
  });
});

it("a note the Deck cannot write: the back end's real error is the body", async () => {
  setRpcHandler("append_desktop_debug_note", () => ({ success: false, error: "Could not write.", real_error: "PermissionError: Permission denied" }));
  const { result } = renderHook(() =>
    useDesktopNoteSaveModal({
      filesystemWrite: true,
      lastExchange: { question: "q", answer: "a", model: "m", askMode: "speed" },
      jumpToPermission: () => {},
      currentTab: "main",
      finalizeShowModalAndRestoreActiveTab: () => {},
      returnTabRef: { current: null },
    } as never),
  );
  act(() => result.current());
  const box = hoisted.box as ReactElement<{ onConfirm: (stem: string) => Promise<void> }>;
  act(() => void box.props.onConfirm("notes"));
  await passTheTime();
  expect(popUps().at(-1)).toEqual({ title: "The note was not saved", body: "PermissionError: Permission denied", duration: 5000 });
});

it("the seed library the back end refuses: its own error is the body, on one line", async () => {
  setRpcHandler("install_rag_corpus_local", () => ({ ok: false, error: "No manifest\nin /home/deck/homebrew" }));
  const { result } = renderHook(() => useDeveloperToolActions({ syncSettingsFromDisk: async () => {} } as never));
  void result.current.installSeedKnowledgeBase();
  await passTheTime();
  expectPopUp("The seed library was not installed", /^No manifest in ~\/homebrew$/);
});
