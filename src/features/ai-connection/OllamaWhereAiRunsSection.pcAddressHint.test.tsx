/**
 * Title: The PC address box says a bare address is enough, and has a name
 *
 * Purpose: With the AI on a PC, the box under "PC address" takes only the address; bonsAI adds
 * Ollama's usual port. The screen shows one line under the box, with a bare example in it, saying so (plan 96 F26).
 * The box itself carries the name "PC address", the words above it, for a screen reader (plan 111, P111-PC-ADDRESS-LABEL).
 *
 * Used for: plan 96 row F26, plan 111 row P111-PC-ADDRESS-LABEL.
 *
 * Solves: the box gave no hint, so people typed the port too.
 *
 * Does not: test the back end's port default; tests/test_backend_helpers.py does.
 */
import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

/* Steam's text field draws a real input; the plain stub draws none. */
vi.mock("@decky/ui", async () => (await import("../search-tab/searchTabTestKit")).deckyUiForSearch());

import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";

const HINT = "Just the PC's address, for example 192.168.1.20. bonsAI adds Ollama's usual port (11434) when you leave it out.";

function drawWithAiOnPc(): void {
  render(
    <OllamaWhereAiRunsSection
      ollamaIp=""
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
}

describe("PC address box", () => {
  beforeEach(() => {
    resetFakeDeckyRpc();
    resetSettingsLoadedSignalForTests();
    markSettingsLoaded();
  });

  it("has the hint under it, with a bare example", () => {
    drawWithAiOnPc();
    expect(screen.getByText(HINT)).toBeTruthy();
  });

  it("is named by the words above it", () => {
    drawWithAiOnPc();
    expect(screen.getByLabelText("PC address").tagName).toBe("INPUT");
  });
});
