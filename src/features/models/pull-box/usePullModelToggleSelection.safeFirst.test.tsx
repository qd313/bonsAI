/**
 * Title: "Large model -- continue?" opens on the safe choice
 *
 * Purpose: Steam puts the ring on the first button of a box, and this box had "Pull anyway" there, so an A
 * pressed by habit queued a big download (plan 79, round four). It then showed three buttons (Not now /
 * Pull anyway / Cancel); it is now the shared two-button box, drawn and read off the page: Cancel first,
 * Pull anyway beside it (plan 93). What queueing does is unchanged. Cancel and B queue nothing.
 *
 * Does not: prove where the ring lands on the device; that is the Deck row's job.
 */
import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import type { PullModelEntry } from "../pullModelCatalog";

const hoisted = vi.hoisted(() => ({ box: null as unknown, closed: 0 }));

vi.mock("@decky/ui", async () =>
  (await import("../../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox(
    (el: unknown) => {
      hoisted.box = el;
    },
    { onClose: () => { hoisted.closed += 1; } },
  ),
);
vi.mock("@decky/api", () => ({ toaster: { toast: () => {} } }));

import { drawConfirmBox } from "../../../test-harness/confirmBoxProbe";
import { usePullModelToggleSelection } from "./usePullModelToggleSelection";

const ENTRY = { tag: "big-model:70b", group: "stretch", sizeGb: 40 } as unknown as PullModelEntry;

function openBox() {
  const confirmed = new Set<string>();
  const queueIfConfirmed = vi.fn();
  const hook = renderHook(() =>
    usePullModelToggleSelection({
      whyUnknown: null,
      installedTags: new Set(),
      liveSizeGbByTag: {},
      completeNestedModalClose: (close) => close(),
      confirmOpenWeightTierIfNeeded: queueIfConfirmed,
      setSelectedTags: () => {},
      stretchConfirmedRef: { current: confirmed },
    })
  ).result.current;
  act(() => hook.toggleSelected(ENTRY));
  expect(hoisted.box).not.toBeNull();
  return { box: drawConfirmBox(hoisted.box), confirmed, queueIfConfirmed };
}

beforeEach(() => {
  hoisted.box = null;
  hoisted.closed = 0;
});

describe('"Large model -- continue?"', () => {
  it("shows Cancel and Pull anyway only, Cancel first where the ring lands", () => {
    const { box } = openBox();
    expect(box.title).toBe("Large model — continue?");
    expect(box.labels).toEqual(["Pull anyway", "Cancel"]);
  });

  it("Cancel and B queue nothing and do not mark the model as accepted", () => {
    const { box, confirmed, queueIfConfirmed } = openBox();
    act(() => box.pressCancel());
    act(() => box.pressB());
    expect(hoisted.closed).toBe(2);
    expect(queueIfConfirmed).not.toHaveBeenCalled();
    expect(confirmed.size).toBe(0);
  });

  it("the Pull anyway button accepts the warning and carries on, as OK used to", () => {
    const { box, confirmed, queueIfConfirmed } = openBox();
    act(() => box.pressAction());
    expect(hoisted.closed).toBe(1);
    expect(confirmed.has("big-model:70b")).toBe(true);
    expect(queueIfConfirmed).toHaveBeenCalledTimes(1);
  });
});
