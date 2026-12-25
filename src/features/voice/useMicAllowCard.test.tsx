/**
 * Title: The microphone button with the microphone switched off asks on the spot
 *
 * Purpose: Pin the check PERM-PRESSED for the microphone at the level a person sees it. The real voice hook, the real
 * Main tab and the real card are drawn together and the microphone button is pressed: a small card asks, Allow saves
 * the switch and then listens, Not now does nothing and the next press asks again. Under the Kids lock there is no
 * card, only the line that was there before.
 *
 * Used for: useMicAllowCard.tsx, useVoiceAskInput.ts and MainTab.tsx.
 *
 * Does not: Walk the D-pad (useMicAllowCard.walk.test.tsx) or listen to anything: the back end is a stand-in.
 */
import { useState } from "react";
import { act, cleanup, fireEvent, render, renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { MainTabHarness, newMainTabCalls } from "../../test-harness/chatTitleTestFixtures";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { confirmGap } from "../../shared/useConfirmGap";
import { setPermissionBridge } from "../permissions/savePermission";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { useVoiceAskInput } from "./useVoiceAskInput";

const TITLE = "May bonsAI use the microphone?";
const WHY = "You speak your question. The sound stays on this Deck and is never saved.";
const LINE = "Enable Microphone in Settings, under Permissions, to use speech-to-text.";

const uiT = (key: string) => key;
const panel = { lock: false, asking: false, show: (_on: boolean) => {} };

function Voice() {
  const [capabilities, setCapabilities] = useState({ ...DEFAULT_CAPABILITIES });
  const [box, setBox] = useState("");
  setPermissionBridge({
    enabled: false,
    kidsLockActive: panel.lock,
    capabilities,
    setCapabilities,
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
  const voice = useVoiceAskInput({
    setUnifiedInput: setBox,
    unifiedInput: box,
    microphoneAccess: !panel.lock && capabilities.microphone_access,
    isAsking: panel.asking,
    uiT,
  });
  const [calls] = useState(newMainTabCalls);
  return (
    <MainTabHarness
      calls={calls}
      overrides={{
        unifiedInput: box,
        setUnifiedInput: setBox,
        isAsking: panel.asking,
        micPermissionDenied: voice.micPermissionDenied,
        onDismissMicPermissionDeny: voice.dismissMicPermissionDeny,
        onMicInput: voice.onMicInput,
        voiceRecording: voice.voiceRecording,
        voiceBusy: voice.voiceStarting ? "starting" : null,
        onNavigateToPermissions: () => {},
      }}
    />
  );
}

/** The plugin's tab: drawn, or thrown away as when another tab shows. */
function Screen() {
  const [shows, setShows] = useState(true);
  const [, redraw] = useState(0);
  panel.show = (on) => {
    setShows(on);
    redraw((n) => n + 1);
  };
  return shows ? <Voice /> : null;
}

const flush = async () => {
  await act(async () => {
    for (let i = 0; i < 6; i++) await Promise.resolve();
  });
};
const methods = () => getRpcCallLog().map((c) => c.method);
const saves = () => getRpcCallLog().filter((c) => c.method === "save_settings");
const starts = () => methods().filter((m) => m === "start_voice_transcription").length;

let view: ReturnType<typeof render>;
const q = (text: string) => view.queryByText(text);
async function press(el: Element) {
  await act(async () => void fireEvent.click(el));
  await flush();
}
const pressMic = () => press(view.container.querySelector('[aria-label="Voice input"], [aria-label="Stop voice input"]')!);
const pressButton = (name: string) => press(view.getByText(name));
/** A pressed card stays half a second before it goes. */
const cardGone = async () => {
  await act(() => new Promise<void>((r) => setTimeout(r, 700)));
  await flush();
};

beforeEach(() => {
  panel.lock = false;
  panel.asking = false;
  resetFakeDeckyRpc();
  resetNavFocusRegistry();
  setRpcHandler("start_voice_transcription", () => ({ accepted: true }));
  setRpcHandler("get_voice_transcription_status", () => ({ status: "recording", recording: true, streaming: true }));
  vi.mocked(toaster.toast).mockClear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  setPermissionBridge(null);
  confirmGap.ms = 0;
});

async function draw() {
  view = render(<Screen />);
  await flush();
}

describe("the microphone button while the microphone is off", () => {
  it("shows the card and no toast, and starts and saves nothing", async () => {
    await draw();
    await pressMic();
    expect(q(TITLE)).not.toBeNull();
    expect(q(WHY)).not.toBeNull();
    expect(q("Allow")).not.toBeNull();
    expect(q("Not now")).not.toBeNull();
    expect(q(LINE)).toBeNull();
    expect(toaster.toast).not.toHaveBeenCalled();
    expect(saves()).toHaveLength(0);
    expect(starts()).toBe(0);
  });

  it("Not now does nothing, and the next press asks again", async () => {
    await draw();
    await pressMic();
    await pressButton("Not now");
    await cardGone();
    expect(q(TITLE)).toBeNull();
    expect(saves()).toHaveLength(0);
    expect(starts()).toBe(0);
    await pressMic();
    expect(q(TITLE)).not.toBeNull();
  });

  it("Allow saves the switch first, then listens", async () => {
    await draw();
    await pressMic();
    await pressButton("Allow");
    await cardGone();
    expect(q(TITLE)).toBeNull();
    expect(saves()).toHaveLength(1);
    expect(saves()[0]!.args[0]).toMatchObject({ capabilities: { microphone_access: true } });
    expect(methods().indexOf("save_settings")).toBeLessThan(methods().indexOf("start_voice_transcription"));
    expect(starts()).toBe(1);
    expect(view.container.querySelector('[aria-label="Stop voice input"]')).not.toBeNull();
  });

  it("Allow is deaf for a moment after the card comes, then one press saves and listens once", async () => {
    confirmGap.ms = 500;
    await draw();
    await pressMic();
    await pressButton("Allow");
    expect(saves()).toHaveLength(0);
    expect(starts()).toBe(0);
    expect(q(TITLE)).not.toBeNull();
    await act(() => new Promise<void>((r) => setTimeout(r, 1400)));
    await pressButton("Allow");
    expect(saves()).toHaveLength(1);
    expect(starts()).toBe(1);
  });

  it("two presses on Allow save once and listen once", async () => {
    let answer: () => void = () => {};
    setRpcHandler("save_settings", () => new Promise((resolve) => (answer = () => resolve({}))));
    await draw();
    await pressMic();
    const allow = view.getByText("Allow");
    await press(allow);
    await press(allow);
    await pressMic();
    expect(starts(), "nothing listens before the save is in").toBe(0);
    await act(async () => answer());
    await flush();
    expect(saves()).toHaveLength(1);
    expect(starts()).toBe(1);
    expect(methods()).not.toContain("stop_voice_transcription");
  });

  it("a second press of the microphone button right after Allow does not stop the recording", async () => {
    await draw();
    await pressMic();
    /* A clock of the test's own: the two later presses are exactly 0.1 and 0.4 s after the first. */
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "performance"] });
    const pass = (ms: number) => act(async () => void (await vi.advanceTimersByTimeAsync(ms)));
    await pressButton("Allow");
    expect(starts()).toBe(1);
    for (const gapMs of [100, 300]) {
      await pass(gapMs);
      await pressMic();
      expect(methods(), `${gapMs} ms on`).not.toContain("stop_voice_transcription");
    }
    await pass(500);
    expect(q(TITLE)).toBeNull();
    await pressMic();
    expect(methods()).toContain("stop_voice_transcription");
  });

  it("a save that fails says so in one sentence, and nothing listens", async () => {
    setRpcHandler("save_settings", () => {
      throw new Error("no disk");
    });
    await draw();
    await pressMic();
    await pressButton("Allow");
    await cardGone();
    expect(starts()).toBe(0);
    expect(q(TITLE)).toBeNull();
    expect(toaster.toast).toHaveBeenCalledTimes(1);
    expect(toaster.toast).toHaveBeenCalledWith(
      expect.objectContaining({ body: "The microphone is still off, so nothing was recorded." }),
    );
  });

  it("a tab left while the save is on its way starts nothing", async () => {
    let answer: () => void = () => {};
    setRpcHandler("save_settings", () => new Promise((resolve) => (answer = () => resolve({}))));
    await draw();
    await pressMic();
    await pressButton("Allow");
    await act(async () => panel.show(false));
    await act(async () => answer());
    await flush();
    expect(starts()).toBe(0);
  });

  it("is gone after the tab was left", async () => {
    await draw();
    await pressMic();
    await act(async () => panel.show(false));
    await act(async () => panel.show(true));
    await flush();
    expect(q(TITLE)).toBeNull();
  });

  it("under the Kids lock there is no card, only the line that was there", async () => {
    panel.lock = true;
    await draw();
    await pressMic();
    expect(q(TITLE)).toBeNull();
    expect(q(LINE)).not.toBeNull();
    expect(saves()).toHaveLength(0);
    expect(starts()).toBe(0);
    expect(toaster.toast).toHaveBeenCalledTimes(1);
  });
});

describe("the voice hook's own door", () => {
  const hook = (microphoneAccess: boolean) =>
    renderHook(() =>
      useVoiceAskInput({ setUnifiedInput: () => {}, unifiedInput: "", microphoneAccess, isAsking: false, uiT }),
    );

  it("only the word of Allow gets past a switch that reads off: not a click event", async () => {
    const { result } = hook(false);
    await act(async () => result.current.onMicInput({ type: "click" } as unknown as boolean));
    await flush();
    expect(starts()).toBe(0);
    await act(async () => result.current.onMicInput(true));
    await flush();
    expect(starts()).toBe(1);
  });

  it("Allow's word never stops a recording that already runs", async () => {
    const { result } = hook(true);
    await act(async () => result.current.onMicInput());
    await flush();
    await act(async () => result.current.onMicInput(true));
    await flush();
    expect(methods()).not.toContain("stop_voice_transcription");
  });
});
