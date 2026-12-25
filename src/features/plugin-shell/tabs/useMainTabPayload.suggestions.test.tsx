/**
 * Title: The count of suggestions and the pair of buttons reach the Main tab
 * Purpose: The Main tab's element is rebuilt only for the values in a hand-kept list; one left out of it goes stale
 *          with no error. Pins that the saved "Suggestion chips" choice arrives as a count, that changing it or the
 *          pair rebuilds the tab, and that a redraw with neither changed does not.
 * Used for: useMainTabPayload.tsx.
 * Does not: Draw the row (MainTabPresetRow.count.test.tsx).
 */
import type React from "react";
import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { MainTabProps } from "../../main-tab/MainTab";
import { useMainTabPayload, type UseMainTabPayloadArgs } from "./useMainTabPayload";

const PAIR = { left: { label: "I beat Soul Master", onPress: () => {} }, right: { label: "Still stuck", onPress: () => {} } };
/* The bundle of saved choices is new on every draw in the plugin too, so it is here. */
const chips = (suggestionChips: "two" | "one" | "off") => ({ suggestionChips }) as UseMainTabPayloadArgs["savedChoices"];
const draw = (first: Partial<UseMainTabPayloadArgs>) =>
  renderHook(
    (over: Partial<UseMainTabPayloadArgs>) =>
      useMainTabPayload({ aiCharacterEnabled: false, savedChoices: chips("two"), ...over } as UseMainTabPayloadArgs),
    { initialProps: first },
  );
const told = (tab: React.ReactElement) => tab.props as MainTabProps;

describe("what the Main tab is told about the row above the question box", () => {
  it("two, one or none, as the saved choice says, and each change rebuilds the tab", () => {
    const { result, rerender } = draw({ savedChoices: chips("two") });
    expect(told(result.current).suggestionCount).toBe(2);
    rerender({ savedChoices: chips("one") });
    expect(told(result.current).suggestionCount).toBe(1);
    rerender({ savedChoices: chips("off") });
    expect(told(result.current).suggestionCount).toBe(0);
    rerender({ savedChoices: chips("two") });
    expect(told(result.current).suggestionCount).toBe(2);
  });

  it("the pair as it comes and goes, and no rebuild when nothing changed", () => {
    const { result, rerender } = draw({});
    const before = result.current;
    rerender({});
    expect(result.current).toBe(before);
    rerender({ suggestionPair: PAIR });
    expect(told(result.current).suggestionPair).toBe(PAIR);
    rerender({ suggestionPair: null });
    expect(told(result.current).suggestionPair).toBeNull();
  });
});
