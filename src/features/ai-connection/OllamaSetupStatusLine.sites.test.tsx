/**
 * Title: The small line under the Install and Update buttons names every site, the file site included
 *
 * Purpose: On a Deck that already has models and has downloads on, Update opens no box, so this plain wrapping line
 * (OllamaSetupStatusLine.tsx) is the only place that says where the update connects. It is not the job card, so it is not
 * held to the card's 46 characters: it names ollama.com, github.com, githubusercontent.com (the file site github.com hands
 * Ollama's download to) ollama.ai (registry.ollama.ai, for the models) and cloudflarestorage.com (the storage site the registry hands model files
 * to), and never ends "and N more".
 *
 * Does not: draw the job card (its own line is a call for the maintainer) or press anything.
 */
import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { OllamaSetupStatusLine } from "./OllamaSetupStatusLine";

describe("the hint under the Install and Update buttons, before any run", () => {
  it("says what the button does in everyday words, with no daemon, service or pull", () => {
    const { container } = render(<OllamaSetupStatusLine status={null} busy={false} />);
    const hint = Array.from(container.querySelectorAll(".bonsai-prose"))[0]!.textContent ?? "";
    expect(hint).toBe("Gets the official AI program, restarts it if needed, then downloads models. Use steady Wi\u2011Fi.");
    expect(container.textContent).not.toMatch(/daemon|service|pull models/i);
  });
});

describe("the sites line under the Install and Update buttons", () => {
  it("names all five sites in full and does not end in 'and N more'", () => {
    const { container } = render(<OllamaSetupStatusLine status={null} busy={false} />);
    const line = Array.from(container.querySelectorAll("div")).map((d) => d.textContent ?? "").find((t) => t.startsWith("From "));
    expect(line).toBe("From ollama.com, github.com, githubusercontent.com, ollama.ai and cloudflarestorage.com");
    expect(line).not.toMatch(/\d+ more/);
  });
});
