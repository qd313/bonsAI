import { afterEach, describe, expect, it, vi } from "vitest";
import { toaster } from "@decky/api";
import { Navigation } from "@decky/ui";
import type { BackgroundRequestStatus } from "../../../types/backgroundAsk";
import { dismissPhaseToast } from "./bonsaiPhaseToast";
import {
  consumePendingFocusMainTab,
  openBonsaiReplyFromToast,
  resetReplySurfaceState,
  setReplySurfaceVisible,
} from "./bonsaiReplySurface";
import {
  handleAskPollErrorForToast,
  handleAskTerminalForToast,
  resetReplyReadyToastState,
} from "./bonsaiReplyReadyToast";
import { publishSettingsForAsking } from "../../settings/askSettingsChange";
import { noteAsked, resetSettingsWishForTests } from "../../settings/settingsWish";

function terminalStatus(
  overrides: Partial<BackgroundRequestStatus> = {},
): BackgroundRequestStatus {
  return {
    status: "completed",
    request_id: 42,
    question: "hello",
    app_id: "570",
    app_context: "active",
    success: true,
    response: "world",
    applied: null,
    elapsed_seconds: 1,
    error: null,
    started_at: 1,
    completed_at: 2,
    ...overrides,
  };
}

describe("an offer to change a setting, found in place of an answer", () => {
  afterEach(() => {
    dismissPhaseToast();
    resetReplySurfaceState();
    resetReplyReadyToastState();
    publishSettingsForAsking(null, {});
    vi.clearAllMocks();
  });

  const offer = (wish: { kind: "change" | "where"; setting: string; value?: string }) =>
    terminalStatus({
      status: "setting_offer",
      success: null,
      response: "",
      setting_offer: { wish, chat_id: "one", chat_gone: false },
    });
  const said = () => vi.mocked(toaster.toast).mock.calls.map(([t]) => `${String(t.title)} ${String(t.body)}`.replace(/ Tap to open$/, ""));

  it("says what is asked, and never that an answer is ready", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(offer({ kind: "change", setting: "textSize", value: "Large" }));
    handleAskTerminalForToast(offer({ kind: "change", setting: "textSize", value: "Large" }));
    expect(said()).toEqual(["Change Text size to Large?"]);
  });

  it("says what the card will say: the settings as they stood when the question was sent", () => {
    setReplySurfaceVisible(false);
    noteAsked(42, { strategySpoilerMaskingEnabled: false, spoilerTier: "default" } as never);
    handleAskTerminalForToast(offer({ kind: "change", setting: "spoilerTier", value: "Hide more" }));
    expect(said()[0].replace(/\s+/g, " ")).toContain("Change Hide spoilers until I tap to On?");
    resetSettingsWishForTests();
  });

  it("says where a setting is, over Steam's two lines", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(offer({ kind: "where", setting: "answerLanguage" }));
    expect(said()[0].replace(/\s+/g, " ")).toContain("Answer language is on the Settings tab");
  });

  it("is quiet when the setting already stands there: the question goes on when the panel opens", () => {
    setReplySurfaceVisible(false);
    publishSettingsForAsking({ chatTextSize: "large" } as never, {});
    handleAskTerminalForToast(offer({ kind: "change", setting: "textSize", value: "Large" }));
    expect(toaster.toast).not.toHaveBeenCalled();
  });
});

describe("bonsaiReplyReadyToast", () => {
  afterEach(() => {
    dismissPhaseToast();
    resetReplySurfaceState();
    resetReplyReadyToastState();
    vi.clearAllMocks();
  });

  it("shows Reply ready with onClick when the reply surface is hidden", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ response: "```bonsai-spoiler\nhidden\n```" }));

    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Reply ready",
        body: "Tap to open",
        duration: 4000,
        onClick: expect.any(Function),
      }),
    );

    const onClick = vi.mocked(toaster.toast).mock.calls[0]?.[0]?.onClick;
    onClick?.();
    expect(Navigation.OpenQuickAccessMenu).toHaveBeenCalledWith(999);
    expect(consumePendingFocusMainTab()).toBe(true);
    expect(consumePendingFocusMainTab()).toBe(false);
  });

  it("shows the answer across both lines for eight seconds, tap still opens", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(
      terminalStatus({
        response:
          "Use the pickaxe on the glowing ore veins first, then swap to the drill once the armoured bug boss appears near the exit door",
      }),
    );
    const call = vi.mocked(toaster.toast).mock.calls[0]![0]!;
    expect(call.title).toMatch(/^Use the pickaxe/);
    expect(call.title).not.toBe("Reply ready");
    expect(call.body).toMatch(/…$/);
    expect(call.duration).toBe(8000);
    call.onClick?.();
    expect(consumePendingFocusMainTab()).toBe(true);
  });

  it("shows a short answer whole with the tap hint underneath", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ response: "Yes, it does." }));
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Yes, it does.", body: "Tap to open", duration: 8000 }),
    );
  });

  it("never puts a hidden spoiler on the toast", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(
      terminalStatus({ response: "Careful now.\n```bonsai-spoiler\nSecret twist\n```\nOk." }),
    );
    const call = vi.mocked(toaster.toast).mock.calls[0]![0]!;
    expect(`${call.title} ${call.body}`).not.toContain("Secret");
  });

  it("shows today's Reply ready when only punctuation is left", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ response: "..." }));
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Reply ready", body: "Tap to open", duration: 4000 }),
    );
  });

  it("shows nothing when an Ask was stopped", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ status: "cancelled", success: false }));
    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it("still tells of a failure when a long answer's later part failed (plan 111): nobody stopped it", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(
      terminalStatus({
        status: "cancelled",
        success: false,
        rest_missing: "lost",
        kept_in_chat: true,
        response: "Half an answer",
        error: "Could not reach Ollama",
      }),
    );
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ title: "The answer stopped early", body: "The part that arrived is kept in the chat." }),
    );
  });

  it("skips toast when the reply surface is already visible", () => {
    setReplySurfaceVisible(true);
    handleAskTerminalForToast(terminalStatus());
    expect(toaster.toast).not.toHaveBeenCalled();

    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ request_id: 42 }));
    expect(toaster.toast).not.toHaveBeenCalled();
  });

  it("dedupes by request_id", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(terminalStatus({ request_id: 7 }));
    handleAskTerminalForToast(terminalStatus({ request_id: 7 }));
    expect(toaster.toast).toHaveBeenCalledTimes(1);
  });

  it("says a failed Ask did not come through, without the technical sentence", () => {
    setReplySurfaceVisible(false);
    handleAskTerminalForToast(
      terminalStatus({
        status: "failed",
        success: false,
        error: "Ollama unreachable",
      }),
    );
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "The answer did not come through",
        body: "Open bonsAI to ask again.",
        duration: 5000,
      }),
    );
  });

  it("says it lost track on poll failure when surface hidden", () => {
    setReplySurfaceVisible(false);
    handleAskPollErrorForToast();
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "bonsAI lost track of your answer",
        body: "It may still arrive. Open bonsAI to look.",
        duration: 5000,
      }),
    );
  });

  it("openBonsaiReplyFromToast sets pending Main focus", () => {
    openBonsaiReplyFromToast();
    expect(consumePendingFocusMainTab()).toBe(true);
  });
});
