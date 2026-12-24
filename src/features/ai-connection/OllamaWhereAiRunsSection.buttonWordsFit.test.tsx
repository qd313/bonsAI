/**
 * Title: A short hint above two wide buttons
 *
 * Purpose: With the AI on a PC, the hint under the address box stood beside Test connection and Find LAN and got very
 *          tall. Mock-up board 20, tab 2, card C: a short hint across the whole row, and under it the two buttons side by
 *          side, each half the width, "Test connection" on one line. This checks that from the row's own drawn styles,
 *          and that the width stays while a test runs.
 *
 * Does not: Measure letters or heights. jsdom draws neither, so the word width is reckoned from a Deck picture of
 *           2026-12-23 (workshop:test-evidence/plan114-B7-TEST-WORDS.png, 1.281 picture dots to a point). Only the Deck
 *           shows that the words are whole and the hint's height.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Steam's text field draws a real input; the plain stub draws none. */
vi.mock("@decky/ui", async () => (await import("../search-tab/searchTabTestKit")).deckyUiForSearch());

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { TEXT_SCALE } from "../../shared/text-size/chatTextSize";

const HINT = "For example 192.168.1.20. No port needed.";
/** "Test connection" in one line, and the other button's words, in points at Normal. */
const TEST_W = 92;
const FIND_LAN_W = 42.6;
/** The section's rows and the gap between the two buttons. */
const ROW_W = 256;
const GAP = 8;

const SIZES = ["tiny", "normal", "large"] as const;

describe("the connection row's two buttons", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    resetSettingsLoadedSignalForTests();
    markSettingsLoaded();
    render(
      <OllamaWhereAiRunsSection
        ollamaIp="192.168.1.20"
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
  });

  const test = () => screen.getByLabelText("Test connection to Ollama");
  const find = () => screen.getByLabelText("Find Ollama on LAN via mDNS");

  const row = () => test().closest<HTMLElement>(".bonsai-settings-connection-row")!;
  /** The thing in the wrapping row that holds this element: it decides the line and the width. */
  const inRow = (el: HTMLElement) => Array.from(row().children).find((c) => c.contains(el)) as HTMLElement;

  it("puts the short hint across the whole row, between the address box and the buttons", () => {
    const hint = inRow(screen.getByText(HINT));
    expect(hint.style.flexBasis).toBe("100%");
    expect(Array.from(row().children)).toEqual([inRow(screen.getByLabelText("PC address")), hint, inRow(test()), inRow(find())]);
  });

  it("gives each button half the row, whatever it says", () => {
    for (const button of [test(), find()]) {
      const host = inRow(button);
      expect([host.style.flexGrow, host.style.flexShrink, host.style.flexBasis]).toEqual(["1", "1", "0%"]);
      expect([button.style.width, button.style.maxWidth]).toEqual(["100%", ""]);
      expect([host.style.marginTop, button.style.height, button.style.marginBottom]).toEqual(["6px", "38px", "2px"]);
    }
  });

  it.each(SIZES)("holds its words whole on one line at Text size %s", (size) => {
    for (const [button, word] of [[test(), TEST_W], [find(), FIND_LAN_W]] as const) {
      expect(button.style.whiteSpace).toBe("nowrap");
      expect(word * TEXT_SCALE[size] + 2 * 4 + 2).toBeLessThanOrEqual((ROW_W - GAP) / 2);
    }
  });

  it("says Testing while a test runs", () => {
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    expect(test().textContent).toBe("Test connection");
    fireEvent.click(test());
    expect(screen.getByLabelText("Testing Ollama connection").textContent).toBe("Testing");
  });
});
