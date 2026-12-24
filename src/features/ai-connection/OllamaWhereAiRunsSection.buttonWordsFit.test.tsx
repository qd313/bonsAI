/**
 * Title: The words stay inside Test connection and Find LAN
 *
 * Purpose: With the AI on a PC, "connection" was wider than the room inside its button and ran past the right edge,
 *          clearly at Text size Large. This works out each button's width from its own drawn style, the way the browser
 *          sizes it, and checks that the longest word fits inside at Tiny, Normal and Large, that Normal keeps today's
 *          widths, and that the hint beside them still has room for its longest line.
 *
 * Does not: Measure letters. jsdom draws none, so the word widths are read off Deck pictures of 2026-12-23
 *           (workshop:test-evidence/plan114-B7-TEST-WORDS.png and plan114-B7-KEYBOARD-OTHER-address.png, 1.281 picture
 *           dots to a point). Only the Deck shows that the words are whole.
 */
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Steam's text field draws a real input; the plain stub draws none. */
vi.mock("@decky/ui", async () => (await import("../search-tab/searchTabTestKit")).deckyUiForSearch());

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";
import { TEXT_SCALE } from "../../shared/text-size/chatTextSize";

/** The longest word in each button, in points at Normal. */
const CONNECTION_W = 57.8;
const FIND_LAN_W = 42.6;
/** The section's rows and the gap between the things in them. */
const ROW_W = 256;
const GAP = 8;
/** The widest line of the hint at Large ("when you leave"). */
const HINT_LINE_LARGE_W = 100;

const SIZES = ["tiny", "normal", "large"] as const;

/** The width the browser gives a button: its own width (or its longest word's), held between min and max. */
function buttonWidth(button: HTMLElement, word: number): number {
  const s = button.style;
  const side = parseFloat(s.padding.split(" ")[1] ?? s.padding);
  const needed = word + 2 * side + 2;
  const asked = s.width === "min-content" || s.width === "" ? needed : parseFloat(s.width);
  return Math.max(parseFloat(s.minWidth) || 0, Math.min(parseFloat(s.maxWidth) || Infinity, asked));
}

/** Does the word, with its padding and border, fit in the button? */
function fits(button: HTMLElement, word: number): boolean {
  const side = parseFloat(button.style.padding.split(" ")[1] ?? button.style.padding);
  return word + 2 * side + 2 <= buttonWidth(button, word);
}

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

  it.each(SIZES)("holds its words whole at Text size %s", (size) => {
    expect(fits(test(), CONNECTION_W * TEXT_SCALE[size])).toBe(true);
    expect(fits(find(), FIND_LAN_W * TEXT_SCALE[size])).toBe(true);
  });

  it("keeps Test connection's width at Normal and Tiny", () => {
    expect(buttonWidth(test(), CONNECTION_W)).toBe(68);
    expect(buttonWidth(test(), CONNECTION_W * TEXT_SCALE.tiny)).toBe(68);
  });

  it("keeps its width while testing: both words are always laid in one spot", () => {
    setRpcHandler("test_ollama_connection", () => new Promise(() => {}));
    const laid = () =>
      Array.from(test().querySelectorAll<HTMLElement>("span > span")).map((s) => [
        s.textContent,
        s.style.gridArea.replace(/\s/g, ""),
        s.style.visibility,
      ]);
    expect(laid()).toEqual([
      ["Test connection", "1/1", "visible"],
      ["Testing", "1/1", "hidden"],
    ]);
    fireEvent.click(test());
    const testing = screen.getByLabelText("Testing Ollama connection");
    expect(testing.textContent).toContain("Test connection");
    expect(screen.getByText("Test connection").style.visibility).toBe("hidden");
    expect(screen.getByText("Testing").style.visibility).toBe("visible");
  });

  it("leaves the hint room for its widest line at Large", () => {
    const hint =
      ROW_W -
      buttonWidth(test(), CONNECTION_W * TEXT_SCALE.large) -
      buttonWidth(find(), FIND_LAN_W * TEXT_SCALE.large) -
      2 * GAP;
    expect(hint).toBeGreaterThanOrEqual(HINT_LINE_LARGE_W);
  });
});
