/**
 * Title: The "Lowered notes" row
 * Purpose: Hold the room its button's highlight needs above and below, as on the Update / Remove row.
 */
import { render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => await import("../../test-harness/fakeDeckyUi"));

import { buildScopebaseSection } from "../../styles/sections/scopeBase";
import { KbLoweredNotesRow } from "./KbLoweredNotesRow";

it("leaves the highlight on Clear its room above and below", () => {
  render(<KbLoweredNotesRow count={2} onClear={() => {}} />);
  const row = screen.getByText("Clear").closest(".bonsai-settings-bleed") as HTMLElement;
  const ring = buildScopebaseSection().match(/focus-btn:focus-visible \{\s*outline: (\d+)px[^}]*?outline-offset: (\d+)px/)!;
  const reach = Number(ring[1]) + Number(ring[2]);
  expect(reach).toBe(4);
  expect(parseFloat(row.style.paddingTop) || 0).toBeGreaterThanOrEqual(reach);
  expect(parseFloat(row.style.paddingBottom) || 0).toBeGreaterThanOrEqual(reach);
});
