/**
 * Title: A character pick that cannot be saved says so, then the real error
 *
 * Purpose: A save that times out and one that throws each give a pop-up with a plain title and the error as its body.
 */
import { renderHook } from "@testing-library/react";
import type { ReactElement } from "react";
import { toaster } from "@decky/api";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ box: null as ReactElement | null }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: ReactElement) => {
    hoisted.box = el;
  }),
);

import { FAILING_WAYS, passTheTime, popUps } from "../../test-harness/failingCalls";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { useCharacterPickerModal } from "./useCharacterPickerModal";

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

describe.each(FAILING_WAYS)("a save that $way", ({ handler, error }) => {
  it("says the character was not saved", async () => {
    setRpcHandler("save_settings", handler);
    const { result } = renderHook(() =>
      useCharacterPickerModal({
        aiCharacterRandom: false,
        aiCharacterPresetId: "",
        aiCharacterCustomText: "",
        setAiCharacterRandom: () => {},
        setAiCharacterPresetId: () => {},
        setAiCharacterCustomText: () => {},
        buildSettingsPayload: () => ({}),
        hydrateFromSettings: () => {},
        captureSessionBeforeModal: () => {},
        finalizeShowModalAndRestoreActiveTab: () => {},
      } as never),
    );
    result.current();
    const box = hoisted.box as ReactElement<{ onOK: (next: unknown) => void }>;
    box.props.onOK({ random: true, presetId: "", customText: "" });
    await passTheTime();
    expect(popUps()).toEqual([expect.objectContaining({ title: "The character was not saved" })]);
    expect(popUps()[0]?.body).toMatch(error);
  });
});
