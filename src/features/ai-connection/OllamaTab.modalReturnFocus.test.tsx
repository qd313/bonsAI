/**
 * Title: Ollama tab modal return-focus wiring
 * Purpose: Pin that the tab's one "AI models" button (in the first section, "AI & models", since plan 107
 *          lane M2), and the Thinking row's own one-time notice,
 *          arm and register themselves with the modal return-focus registry, the same way
 *          Settings -> Data's two confirm-modal openers already do. The two "Set ... model try
 *          order..." buttons that used to sit beside it are gone (plan 79: the try order lives in
 *          the AI models box), so the tab's list of return-focus ids shrank from three to one.
 * Used for: plan 55 bug B2 -- closing the try-order picker put the ring on the Ollama tab's outer
 *           frame instead of back on the button that opened it -- and the 2026-09-17 device
 *           finding for the Thinking row's notice (workshop:test-evidence/plan57-REASONING-07.json):
 *           the same defect, one level up, in useThinkingNoticeGate.tsx -- it kept a direct
 *           reference to the pressed button instead of registering with this registry, so the
 *           reference was already detached by the time Decky's remount happened and the ring
 *           landed on the tab strip.
 * Solves: Neither try-order button ever called `rememberModalReturnFocus` nor registered a ref with
 *         the registry, so there was nothing for the picker's already-correct close path to restore
 *         focus to. The Thinking row's notice had the same gap.
 * Does not: Exercise the box itself -- the test harness's `showModal` stub discards its
 *           argument rather than rendering it (src/test-harness/fakeDeckyUi.tsx). This only proves
 *           the wiring the fix depends on is in place. What happens once "Show thinking" or "Keep
 *           it off" is actually pressed is pinned in useThinkingNoticeGate.test.tsx, not here.
 */
import { fireEvent, render } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OllamaTab, type OllamaTabProps } from "./OllamaTab";
import {
  peekModalReturnFocus,
  resetModalReturnFocusRegistry,
  restoreModalReturnFocus,
} from "../../shared/dpad/modalReturnFocusRegistry";
import { resetFoldedTabsForTests, setAllSections } from "../folded-tabs/foldedTabsStore";
import { OLLAMA_FOLD_TAB, OLLAMA_SECTIONS } from "./ollamaTabFolds";

/* The tab folds (plan 91 § 2b): these checks are about the rows, so every section is open. */
beforeEach(() => {
  resetFoldedTabsForTests();
  setAllSections(OLLAMA_FOLD_TAB, OLLAMA_SECTIONS.map((s) => s.id), true);
});

function buildProps(overrides: Partial<OllamaTabProps> = {}): OllamaTabProps {
  return {
    ollamaIp: "",
    effectiveOllamaPcIp: "",
    onOllamaIpChange: () => {},
    onPersistOllamaIp: () => {},
    ollamaLocalOnDeck: false,
    setOllamaLocalOnDeck: () => {},
    ollamaLocalAutostart: false,
    setOllamaLocalAutostart: () => {},
    namedOllamaHosts: [],
    setNamedOllamaHosts: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
    onOpenOllamaModelsHub: () => {},
    latencyWarningSeconds: 20,
    requestTimeoutSeconds: 60,
    latencyTimeoutsCustomEnabled: false,
    setLatencyTimeoutsCustomEnabled: () => {},
    setLatencyWarningSeconds: () => {},
    setRequestTimeoutSeconds: () => {},
    ollamaKeepAlive: "5m",
    setOllamaKeepAlive: () => {},
    modelPolicyTier: "open_source_only",
    useLocalKnowledgeBase: false,
    setUseLocalKnowledgeBase: () => {},
    ragCorpusVersion: "",
    replyVerbosity: "balanced",
    setReplyVerbosity: () => {},
    askThinkEffort: "off",
    setAskThinkEffort: () => {},
    ...overrides,
  };
}

describe("OllamaTab modal return focus", () => {
  beforeEach(() => {
    resetModalReturnFocusRegistry();
  });

  /*
   * Measured on the Deck 2026-09-20: opening the AI models screen from the Ollama tab's own
   * "Manage AI models" button and closing it with B left the ring on Steam's Quick Access rail,
   * outside the plugin entirely, because this opener never registered itself. Since plan 107
   * (lane M2) there is one AI models button, in the first section, and one id for it.
   */
  it("remembers ollama-models-hub when AI models is pressed", () => {
    const { getByLabelText } = render(<OllamaTab {...buildProps()} />);
    fireEvent.click(getByLabelText("AI models"));
    expect(peekModalReturnFocus()).toBe("ollama-models-hub");
  });

  it("registers the AI models button so the registry can focus it back", () => {
    const { getByLabelText } = render(<OllamaTab {...buildProps()} />);
    const button = getByLabelText("AI models");
    const focus = vi.spyOn(button, "focus");

    fireEvent.click(button);
    restoreModalReturnFocus();

    expect(focus).toHaveBeenCalled();
  });

  it("still opens the models screen when AI models is pressed", () => {
    const onOpenOllamaModelsHub = vi.fn();
    const { getByLabelText } = render(<OllamaTab {...buildProps({ onOpenOllamaModelsHub })} />);

    fireEvent.click(getByLabelText("AI models"));

    expect(onOpenOllamaModelsHub).toHaveBeenCalledTimes(1);
  });

  /*
   * The box had two openers with two ids (Browse models and the fifth section's button). Plan 107
   * (lane M2) made them one button with one id, drawn once in either state, so no second opener can
   * own the return.
   */
  it("has one opener in either state: Browse models is gone", () => {
    for (const ollamaLocalOnDeck of [true, false]) {
      const { getAllByLabelText, queryByLabelText, unmount } = render(<OllamaTab {...buildProps({ ollamaLocalOnDeck })} />);
      expect(getAllByLabelText("AI models")).toHaveLength(1);
      expect(queryByLabelText("Browse and pull Ollama models")).toBeNull();
      unmount();
    }
  });

  /*
   * Plan 79: "Models & routing" shrank to this one button. The two try-order buttons, and the ids
   * they registered, are gone with the screens they opened.
   */
  it("registers no return-focus id of the two removed try-order buttons", () => {
    const { container, queryByText } = render(<OllamaTab {...buildProps()} />);
    expect(queryByText(/try order/i)).toBeNull();
    expect(container.querySelector('[aria-label*="try order" i]')).toBeNull();
    expect(container.textContent).not.toContain("Models & routing");
  });

  it("remembers ollama-thinking-effort when a Thinking button opens the one-time notice", () => {
    // askThinkEffort defaults to "off" in buildProps, so any other choice opens the notice.
    const { getByText } = render(<OllamaTab {...buildProps()} />);
    fireEvent.click(getByText("Brief"));
    expect(peekModalReturnFocus()).toBe("ollama-thinking-effort");
  });

  it("registers the Thinking row so the registry can focus it back", () => {
    const { getByText } = render(<OllamaTab {...buildProps()} />);
    const briefButton = getByText("Brief").closest("button") as HTMLButtonElement;
    const offButton = getByText("Off").closest("button") as HTMLButtonElement;
    // The row's container is what gets registered (any of its four buttons can be the one
    // pressed), and the registry's own fallback focuses the first button inside it -- Off, here.
    const focus = vi.spyOn(offButton, "focus");

    fireEvent.click(briefButton);
    restoreModalReturnFocus();

    expect(focus).toHaveBeenCalled();
  });
});

describe("the AI models button", () => {
  it("names the licence beside its name: the only line on the tab that says which models may be tried", () => {
    const { getByLabelText } = render(<OllamaTab {...buildProps()} />);
    expect(getByLabelText("AI models").textContent).toBe("AI modelsOpen source only (recommended)›");
  });

  it("follows the chosen licence", () => {
    const { getByLabelText } = render(<OllamaTab {...buildProps({ modelPolicyTier: "open_weight" })} />);
    expect(getByLabelText("AI models").textContent).toBe("AI modelsAlso try open-weight models›");
  });

  it("is drawn whichever computer answers, inside the first section", () => {
    for (const ollamaLocalOnDeck of [true, false]) {
      const { getAllByLabelText, unmount } = render(<OllamaTab {...buildProps({ ollamaLocalOnDeck })} />);
      expect(getAllByLabelText("AI models")).toHaveLength(1);
      unmount();
    }
  });
});
