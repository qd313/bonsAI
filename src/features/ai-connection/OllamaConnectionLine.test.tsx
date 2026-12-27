/**
 * Title: The connection line's four states, each one line of the same height
 *
 * Purpose: Pin OllamaConnectionLine.tsx (plan 105, lane D4; board 5 tab 2, round 1 C): not tested yet, checking,
 * connected (the version, the model count and the address; "Started for this check" when the check woke the
 * service) and not reachable (the reason) all draw at the line's one height of 44 px, with the full sentence on the
 * row for the help strip; Right holds still and Left is Steam's own (out to its menu, as from the old button).
 *
 * Does not: run a check or walk the tab (OllamaWhereAiRunsSection.jobCard.test.tsx, OllamaTab.jobWalk.test.tsx).
 */
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing(),
);

import { CONNECTION_LINE_HEIGHT_PX, OllamaConnectionLine } from "./OllamaConnectionLine";
import type { ConnectionStatus } from "./OllamaWhereAiRunsSection.types";
import type { SteamEl } from "../../test-harness/steamRing";

const ADDRESS = "127.0.0.1:11434";
const REAL = "URLError: [Errno 111] Connection refused";

function draw(status: ConnectionStatus | null, checking = false) {
  return render(
    <OllamaConnectionLine status={status} checking={checking} address={ADDRESS} onTest={() => {}} navRef={{ current: null }} onMoveUp={() => true} onMoveDown={() => true} />,
  );
}

describe("the connection line", () => {
  const cases: Array<[string, ConnectionStatus | null, boolean, string, string]> = [
    ["not tested yet", null, false, "Not tested yet: A tests it", ADDRESS],
    ["checking", null, true, "Checking the connection", ADDRESS],
    ["connected", { reachable: true, version: "0.40.2", models: ["a:1"], recovery_attempted: true }, false, "Connected to this Deck's AI", `Started for this check · Ollama v0.40.2 · 1 model · ${ADDRESS}`],
    ["never set up", { reachable: false, error: "Tap `Install Ollama`.", not_installed: true }, false, "Not reachable: Test again", "Tap Install Ollama."],
    ["silent", { reachable: false, error: "x", failure: "refused", real_error: REAL }, false, "Not reachable: Test again", "It does not answer. Repair it above."],
    ["too slow", { reachable: false, error: "x", failure: "timed_out", real_error: REAL }, false, "Not reachable: Test again", "It takes too long to answer. Repair it above."],
    ["broken", { reachable: false, error: "x", failure: "error", real_error: REAL }, false, "Broken: Test again", "It answers with an error. Repair it above."],
  ];
  for (const [name, status, checking, title, detail] of cases) {
    it(`${name}: "${title}", its reason under it, at the one height`, () => {
      const { container } = draw(status, checking);
      expect(screen.getByText(title)).toBeTruthy();
      expect(screen.getByText(detail)).toBeTruthy();
      const button = container.querySelector<HTMLElement>("[data-bonsai-connection-line]")!;
      expect(button.style.height).toBe(`${CONNECTION_LINE_HEIGHT_PX}px`);
      expect(CONNECTION_LINE_HEIGHT_PX).toBe(44);
      const row = container.querySelector<SteamEl>("[data-bonsai-help]")!;
      /* The real error stands in the help line, after the plain words. */
      expect(row.getAttribute("data-bonsai-help")).toBe(status?.real_error ? `${detail} ${REAL}` : detail);
      expect(row.__nav?.onMoveLeft).toBeUndefined();
      expect(row.__nav?.onMoveRight?.()).toBe(true);
    });
  }

  it("lets the reason take two lines inside that height, never one cut with dots", () => {
    draw({ reachable: false, error: "x", failure: "bad_reply" });
    const reason = screen.getByText("It sends a reply that bonsAI cannot read. Repair it above.");
    expect(reason.style.whiteSpace).toBe("");
    expect(String(reason.style.getPropertyValue("-webkit-line-clamp") || (reason.style as unknown as Record<string, string>).WebkitLineClamp)).toBe("2");
    expect(15 + 2 * parseInt(reason.style.lineHeight, 10)).toBeLessThanOrEqual(CONNECTION_LINE_HEIGHT_PX - 2);
  });

  it("is amber while bonsAI starts the AI itself, whatever the last check said", () => {
    const { container } = render(
      <OllamaConnectionLine status={{ reachable: true, models: [] }} checking={false} starting address={ADDRESS} onTest={() => {}} navRef={{ current: null }} onMoveUp={() => true} onMoveDown={() => true} />,
    );
    expect(screen.getByText("Starting the AI")).toBeTruthy();
    expect(screen.getByText("This takes a few seconds.")).toBeTruthy();
    expect(container.querySelector<HTMLElement>("[data-bonsai-connection-line] span")!.style.background).toBe("rgb(251, 191, 36)");
  });
});
