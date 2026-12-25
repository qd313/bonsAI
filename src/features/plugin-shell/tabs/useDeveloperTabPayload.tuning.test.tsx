/**
 * Title: Hiding the Developer tab puts the Answer tuning rows back on Auto
 *
 * Purpose: The three tuning values can only be seen and changed on the Developer tab, so once the tab is hidden none
 * of them may go on overruling the control beside the microphone. Tested through the real settings hook, down to what
 * is saved.
 *
 * Used for: useDeveloperTabPayload.tsx.
 *
 * Does not: Draw the rows (DeveloperTab.tuning.test.tsx does).
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { call } from "@decky/api";

import { usePluginSettings } from "../../settings/usePluginSettings";
import { defaultSettingsFixture } from "../../../test-harness/rpcFixtures";
import { dispatchFakeRpc, getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { useDeveloperTabPayload, type UseDeveloperTabPayloadArgs } from "./useDeveloperTabPayload";

/** The plugin's two hooks as the shell joins them, as far as the tuning values go. */
function useSettingsWithDeveloperTab() {
  const s = usePluginSettings();
  useDeveloperTabPayload({
    showDeveloperTab: s.showDeveloperTab,
    tuning: {
      tuneMode: s.tuneMode,
      setTuneMode: s.setTuneMode,
      tuneLength: s.tuneLength,
      setTuneLength: s.setTuneLength,
      tuneThinking: s.tuneThinking,
      setTuneThinking: s.setTuneThinking,
    },
  } as unknown as UseDeveloperTabPayloadArgs);
  return s;
}

function savedFile(showDeveloperTab: boolean) {
  const file = defaultSettingsFixture();
  file.show_developer_tab = showDeveloperTab;
  file.tune_mode = "expert";
  file.tune_length = "terse";
  file.tune_thinking = "low";
  setRpcHandler("load_settings", () => file);
}

const tuned = (s: ReturnType<typeof usePluginSettings>) => [s.tuneMode, s.tuneLength, s.tuneThinking];

/** Every value a save has sent for the three, the later one winning. */
function sent(): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const c of getRpcCallLog()) {
    if (c.method !== "save_settings") continue;
    for (const [k, v] of Object.entries(c.args[0] as Record<string, unknown>)) {
      if (k.startsWith("tune_")) out[k] = v;
    }
  }
  return out;
}

const ALL_AUTO = { tune_mode: "auto", tune_length: "auto", tune_thinking: "auto" };

beforeEach(() => {
  resetFakeDeckyRpc();
  vi.mocked(call).mockImplementation((method: string, ...args: unknown[]) =>
    dispatchFakeRpc(method, args) as ReturnType<typeof call>
  );
});

describe("the Answer tuning values and the Developer tab", () => {
  it("are kept while the tab is shown", async () => {
    savedFile(true);
    const { result } = renderHook(useSettingsWithDeveloperTab);
    await waitFor(() => expect(result.current.settingsLoaded).toBe(true));
    expect(tuned(result.current)).toEqual(["expert", "terse", "low"]);
  });

  it("all go back to Auto, and are saved so, when the tab is hidden", async () => {
    savedFile(true);
    const { result } = renderHook(useSettingsWithDeveloperTab);
    await waitFor(() => expect(result.current.settingsLoaded).toBe(true));
    act(() => result.current.setShowDeveloperTab(false));
    expect(tuned(result.current)).toEqual(["auto", "auto", "auto"]);
    await waitFor(() => expect(sent()).toEqual(ALL_AUTO), { timeout: 3000 });
  });

  it("go back to Auto on a start that finds the tab already hidden", async () => {
    savedFile(false);
    const { result } = renderHook(useSettingsWithDeveloperTab);
    await waitFor(() => expect(result.current.settingsLoaded).toBe(true));
    await waitFor(() => expect(tuned(result.current)).toEqual(["auto", "auto", "auto"]));
    await waitFor(() => expect(sent()).toEqual(ALL_AUTO), { timeout: 3000 });
  });
});
