/**
 * Title: The PC address box shows a whole address
 *
 * Purpose: On the Ollama tab the box stood beside Test connection and Find LAN and was so narrow that it showed only the
 *          first part of an address. This works out the box's width from the row's own drawn styles, the way a wrapping
 *          flex row does, and checks that the longest address with its port ends inside the box at Normal and Large.
 *
 * Does not: Measure letters. jsdom draws none, so the numbers come from a Deck picture of 2026-12-23
 *           (workshop:test-evidence/plan114-B2-KEYBOARD-address.png, 1.281 picture dots to a point).
 */
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Steam's text field draws a real input; the plain stub draws none. */
vi.mock("@decky/ui", async () => (await import("../search-tab/searchTabTestKit")).deckyUiForSearch());

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { TEXT_SCALE } from "../../shared/text-size/chatTextSize";

const ADDRESS = "192.168.100.100:11434";
/** The section's rows, in points. The panel is 300 wide on the Deck's own screen and on the monitor, so this is one number. */
const ROW_W = 256;
/** Test connection and Find LAN as drawn. */
const BUTTON_W = [68, 53];
/** The box's own side padding. */
const SIDE = 16;
/** A digit, and a dot or colon at most as wide as half of one, in the box's 16-point type. */
const DIGIT_W = 9.4;
const DOT_W = 5.7;

/** The width a flex row gives the item that holds the address box. */
function boxWidth(input: HTMLElement): number {
  const row = input.closest<HTMLElement>(".bonsai-settings-connection-row")!;
  const item = Array.from(row.children).find((c) => c.contains(input)) as HTMLElement;
  if (row.style.flexWrap === "wrap" && item.style.flexBasis === "100%") return ROW_W;
  const gap = parseFloat(row.style.columnGap || row.style.gap);
  return ROW_W - BUTTON_W.reduce((sum, w) => sum + w + gap, 0);
}

describe("the PC address box", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    resetSettingsLoadedSignalForTests();
    markSettingsLoaded();
  });

  it.each(["normal", "large"] as const)("shows a full address with its port at Text size %s", (size) => {
    render(
      <OllamaWhereAiRunsSection
        ollamaIp={ADDRESS}
        onOllamaIpChange={() => {}}
        onPersistOllamaIp={() => {}}
        ollamaLocalOnDeck={false}
        setOllamaLocalOnDeck={() => {}}
        ollamaLocalAutostart={false}
        setOllamaLocalAutostart={() => {}}
        namedOllamaHosts={[]}
        setNamedOllamaHosts={() => {}}
        onBeforeDeckyModal={() => {}}
        onCompleteDeckyModalClose={(close) => close()}
        onOpenOllamaModelsHub={() => {}}
      />,
    );
    const digits = ADDRESS.replace(/\D/g, "").length;
    const words = (digits * DIGIT_W + (ADDRESS.length - digits) * DOT_W) * TEXT_SCALE[size];
    expect(words).toBeLessThanOrEqual(boxWidth(screen.getByLabelText("PC address")) - 2 * SIDE);
  });
});
