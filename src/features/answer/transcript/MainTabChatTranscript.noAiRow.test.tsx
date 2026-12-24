/**
 * Title: "Open the Ollama tab" under the "AI is not set up" answer
 * Purpose: Pin roadmap Bug "With no AI installed, a question is answered with a message that blames
 *          the Model policy tier and has no button to the Ollama tab" (P96-F1) at the level the Deck
 *          check looks at: the answer on screen carries the button (inside its own bubble since plan 107
 *          L1, MainTabChatTranscript.askAnyway.test.tsx walks it), the button jumps to the Ollama
 *          tab, and it is a stop the question box's Up reaches.
 * Used for: MainTabChatTranscript.tsx, ChatTranscriptHintRows.tsx and noAiSetUpNotice.ts, the real
 *           rendered transcript. Steam's own node is modelled the one way it matters here: a
 *           Focusable that is mounted fills its `navRef` holder, as Steam does, so a registered id
 *           only answers `takeNavFocus` while the row is drawn.
 * Solves: Without the row the holder stays empty, so Down from the answer finds nothing and the
 *         button text is missing -- both checks below fail on the old code.
 * Does not: Prove the ring lands on the Ollama tab's first control after the jump; that is the
 *           Deck check (P96-F1-NO-AI).
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";

vi.mock("@decky/ui", async () => {
  const fake = await import("../../../test-harness/fakeDeckyUi");
  /* A mounted Focusable fills its navRef holder, as Steam does; the fake never does. */
  const Focusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function F(props, ref) {
    const { children, navRef, ...rest } = props as { children?: React.ReactNode; navRef?: { current: unknown } };
    React.useEffect(() => {
      if (navRef) navRef.current = { TakeFocus: (globalThis as { __takeFocus?: () => boolean }).__takeFocus };
      return () => {
        if (navRef) navRef.current = null;
      };
    }, [navRef]);
    const Base = fake.Focusable as React.ElementType;
    return (
      <Base ref={ref} {...rest}>
        {children}
      </Base>
    );
  });
  return { ...fake, Focusable };
});

import { MainTabChatTranscript } from "./MainTabChatTranscript";
import type { MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import type { TransparencySnapshot } from "../../../types/inputTransparency";
import { focusDownFromReplyUtilityRowOrPermHint } from "../../../shared/dpad/chatTranscriptNavHelpers";
import { resetNavFocusRegistry, takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { repoRoot } from "../../../test-harness/repoPaths";

const NO_AI_ANSWER =
  "The AI is not set up on this Deck yet. Open the Ollama tab and use Install Ollama, or point bonsAI at a PC running Ollama.";
const TIER_ANSWER = "No models in the fallback list match your Model policy tier. Install a permitted Ollama model.";

const takeFocus = vi.fn(() => true);
(globalThis as { __takeFocus?: () => boolean }).__takeFocus = takeFocus;

function renderTranscript(overrides: Partial<MainTabChatTranscriptProps> = {}) {
  const props: MainTabChatTranscriptProps = {
    fullBleedRowStyle: {},
    isAsking: false,
    selectedAttachment: null,
    ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
    unifiedInput: "",
    showSlowWarning: false,
    latencyWarningSeconds: 30,
    ollamaResponse: NO_AI_ANSWER,
    elapsedSeconds: null,
    lastApplied: null,
    canSaveDesktopNote: true,
    onOpenDesktopNoteSave: () => {},
    askMode: "speed",
    askThreadCollapsed: [],
    expandedTurnKey: "live",
    askThreadDisplayQuestion: "What is a good first weapon",
    transparencySnapshot: { raw_question: "What is a good first weapon" } as TransparencySnapshot,
    ...overrides,
  };
  return render(<MainTabChatTranscript {...props} />);
}

afterEach(() => {
  cleanup();
  takeFocus.mockClear();
  resetNavFocusRegistry();
});

/* The words the back end writes when no installed model may be used (tests/contracts/passed-over-messages.json). */
const contract = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "passed-over-messages.json"), "utf-8")) as {
  cases: { label: string; message: string }[];
  not_these: string[];
};

const openOllamaButton = (root: ParentNode) =>
  Array.from(root.querySelectorAll("button")).find((b) => b.textContent === "Open the Ollama tab") ?? null;

describe("the Open the Ollama tab row under the AI-is-not-set-up answer", () => {
  it("is drawn under that answer and its button jumps to the Ollama tab", () => {
    const onNavigateToOllama = vi.fn();
    const { container } = renderTranscript({ onNavigateToOllama });
    const button = openOllamaButton(container);
    expect(button).not.toBeNull();
    fireEvent.click(button!);
    expect(onNavigateToOllama).toHaveBeenCalledTimes(1);
  });

  it("is a D-pad stop the question box's Up reaches, and Down from the reply row under the answer never climbs back to it", () => {
    // Plan 107 L1: the button sits inside the answer's bubble, above the reply row, so it no longer borrows the
    // troubleshooting hint's node (Down from the reply row used to land on it there, when it was drawn under the turn).
    renderTranscript({ onNavigateToOllama: () => {} });
    expect(takeFocus).not.toHaveBeenCalled();
    focusDownFromReplyUtilityRowOrPermHint(null);
    expect(takeFocus).not.toHaveBeenCalled();
    expect(takeNavFocus("answer-row-button")).toBe(true);
    expect(takeFocus).toHaveBeenCalledTimes(1);
  });

  it("is not drawn under an ordinary answer, an answer the tier message words, or without a way to jump", () => {
    const ordinary = renderTranscript({ ollamaResponse: "Use the nail first.", onNavigateToOllama: () => {} });
    expect(openOllamaButton(ordinary.container)).toBeNull();
    ordinary.unmount();
    const tier = renderTranscript({ ollamaResponse: TIER_ANSWER, onNavigateToOllama: () => {} });
    expect(openOllamaButton(tier.container)).toBeNull();
    tier.unmount();
    const noJump = renderTranscript({});
    expect(openOllamaButton(noJump.container)).toBeNull();
  });

  it("is drawn when the failed turn has been reloaded as the newest archived turn and is the one on screen", () => {
    // plan96-P96-F1-NO-AI.json: "the row never drew on the Deck because the failed turn is reloaded as the
    // newest archived turn". The live answer is empty by then; the words are on the archived turn.
    const onNavigateToOllama = vi.fn();
    const { container } = renderTranscript({
      ollamaResponse: "",
      askThreadCollapsed: [{ id: "turn-1", question: "What is a good first weapon", answer: NO_AI_ANSWER }],
      expandedTurnKey: "turn-1",
      onNavigateToOllama,
    });
    const button = openOllamaButton(container);
    expect(button).not.toBeNull();
    fireEvent.click(button!);
    expect(onNavigateToOllama).toHaveBeenCalledTimes(1);
  });

  it("is not drawn when an OLDER archived turn has the no-AI words but the newest archived turn does not", () => {
    const { container } = renderTranscript({
      ollamaResponse: "",
      askThreadCollapsed: [
        { id: "turn-1", question: "What is a good first weapon", answer: NO_AI_ANSWER },
        { id: "turn-2", question: "And a second one", answer: "Use the nail first." },
      ],
      expandedTurnKey: "turn-2",
      onNavigateToOllama: () => {},
    });
    expect(openOllamaButton(container)).toBeNull();
  });

  it("goes away while the next question is being answered", () => {
    const { container } = renderTranscript({ isAsking: true, onNavigateToOllama: () => {} });
    expect(openOllamaButton(container)).toBeNull();
  });

  it("takes the place of the troubleshooting hint rather than sitting beside it", () => {
    const { container } = renderTranscript({
      onNavigateToOllama: () => {},
      onNavigateToPermissions: () => {},
      unifiedInput: "why is my game crashing",
      gameContextReadEnabled: false,
    });
    expect(openOllamaButton(container)).not.toBeNull();
    expect(container.textContent).not.toContain("Troubleshooting Ask detected");
  });
});

describe.each(contract.cases)("the answer for $label", ({ message }) => {
  it.each(["live", "opened again later"])("carries Open the Ollama tab, %s, as a stop of the walk", (when) => {
    const onNavigateToOllama = vi.fn();
    const { container } = renderTranscript(
      when === "live"
        ? { ollamaResponse: message, onNavigateToOllama }
        : {
            ollamaResponse: "",
            askThreadCollapsed: [{ id: "turn-1", question: "What is a good first weapon", answer: message }],
            expandedTurnKey: "turn-1",
            onNavigateToOllama,
          },
    );
    const button = openOllamaButton(container);
    expect(button).not.toBeNull();
    fireEvent.click(button!);
    expect(onNavigateToOllama).toHaveBeenCalledTimes(1);
    expect(takeNavFocus("answer-row-button")).toBe(true);
  });
});

describe("an answer that only sounds like one of those", () => {
  it.each(contract.not_these.slice(1))("gets no button: %s", (text) => {
    const { container } = renderTranscript({ ollamaResponse: text, onNavigateToOllama: () => {} });
    expect(openOllamaButton(container)).toBeNull();
  });
});
