/*
 * Plan 110e BG1. Deck block D2 of plan 109 showed one captured "ResizeObserver loop" entry and a
 * "Clear (1)" button on the Developer tab. Chromium raises that message as an ErrorEvent with no
 * error object: a harmless notice that a size watcher was put off to the next frame, not a crash.
 * Steam's shared page can raise it from its own screens, so the plugin must not count it.
 *
 * Tested at the level the Deck check looks at: the hook's list is fed into the real DeveloperTab,
 * and the test reads what the tab draws ("Clear (n)" and the entry text).
 */
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { DeveloperTab } from "./DeveloperTab";
import { developerProps } from "../../test-harness/ringTestProps";
import { useCapturedFrontendErrors } from "./useCapturedFrontendErrors";
import { setAllSections } from "../folded-tabs/foldedTabsStore";
import { DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS } from "./developerTabFolds";

beforeEach(() => {
  setAllSections(DEVELOPER_FOLD_TAB, DEVELOPER_SECTIONS.map((s) => s.id), true);
  vi.spyOn(console, "error").mockImplementation(() => {});
});

function Harness() {
  const [capturedErrors, setCapturedErrors] = useCapturedFrontendErrors(null);
  return (
    <DeveloperTab
      capturedErrors={capturedErrors}
      onClearErrors={() => setCapturedErrors([])}
      desktopDebugNoteAutoSave={false}
      setDesktopDebugNoteAutoSave={() => {}}
      desktopAskVerboseLogging={false}
      setDesktopAskVerboseLogging={() => {}}
      desktopAppLogLevel="default"
      setDesktopAppLogLevel={() => {}}
      filesystemWrite={false}
      showOnscreenDebugHud={false}
      setShowOnscreenDebugHud={() => {}}
      devForceSessionRagChips={false}
      setDevForceSessionRagChips={() => {}}
      devPreloadAskModel={false}
      setDevPreloadAskModel={() => {}}
      devFrozenTestChips={[]}
      setDevFrozenTestChips={() => {}}
      ragHybridRetrievalEnabled={false}
      setRagHybridRetrievalEnabled={() => {}}
      tuning={developerProps().tuning}
      tabResumeMode="resume"
      setTabResumeMode={() => {}}
    />
  );
}

function raise(init: ErrorEventInit) {
  act(() => {
    window.dispatchEvent(new ErrorEvent("error", init));
  });
}

describe("Developer tab and the browser's ResizeObserver notice", () => {
  it("shows no entry and no Clear button for either wording of the notice", () => {
    render(<Harness />);
    raise({ message: "ResizeObserver loop completed with undelivered notifications." });
    raise({ message: "ResizeObserver loop limit exceeded" });
    expect(screen.queryByText(/Clear \(/)).toBeNull();
    expect(screen.queryByText(/ResizeObserver loop/)).toBeNull();
  });

  it("still shows a real error as one entry with Clear (1)", () => {
    render(<Harness />);
    raise({
      message: "plan110 BG1 made-up error",
      error: new Error("plan110 BG1 made-up error"),
    });
    expect(screen.getAllByText(/Clear \(1\)/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/plan110 BG1 made-up error/).length).toBeGreaterThan(0);
  });

  it("still counts an error object whose message merely starts with the same words", () => {
    render(<Harness />);
    raise({
      message: "ResizeObserver loop completed with undelivered notifications.",
      error: new Error("ResizeObserver loop thrown on purpose by a real caller"),
    });
    expect(screen.getAllByText(/Clear \(1\)/).length).toBeGreaterThan(0);
  });
});
