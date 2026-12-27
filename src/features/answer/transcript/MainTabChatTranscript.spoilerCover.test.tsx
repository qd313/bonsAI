/**
 * Title: Spoiler covers in the drawn answer
 *
 * Purpose: Pin what the drawn answer does with a spoiler cover: A on the section around a hidden cover opens it
 * through the cover's handle, a cover cut off by Clear never shows "undefined", an ending question's answer shows
 * only a cover until it is opened, an opened cover stays open while the question box changes, and "How much to hide"
 * reaches the drawn answer. Each block below is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx, MainTabBonsaiAiMarkdownChunk.tsx, spoilerFenceRegistry.ts,
 * answerBubbleNavigation.ts, buildAnswerBubbleElement.tsx and answerCopyText.ts.
 *
 * Does not: cover the D-pad choice that follows a covered ending
 * (MainTabChatTranscript.coveredEndingChoice.test.tsx) or prove real pixels (the Deck pictures do).
 */
import { beforeEach, describe, expect, it } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";
import { resetSpoilerFenceOpenCountForTests } from "../markdown/MainTabBonsaiAiMarkdownChunk";
import { revealSpoilerFence } from "../../../shared/dpad/spoilerFenceRegistry";
import { type AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { repoRoot } from "../../../test-harness/repoPaths";
import { buildAnswerCopyText } from "../reply-actions/answerCopyText";

beforeEach(() => resetSpoilerFenceOpenCountForTests());

// Title: A on the section around a hidden cover opens the cover, through the cover's own handle
// Purpose: Pin that A on the section opens its cover. A section's own A did nothing, so a ring that
//          landed on the section instead of the cover inside it (workshop:test-evidence/
//          plan76-P76-M-COVER-ONLY.json) could not open the cover. The cover now hands the
//          registry the same "open me" its own A calls, and A on the section uses it.
// Used for: MainTabBonsaiAiMarkdownChunk.tsx (BonsaiSpoilerFence), spoilerFenceRegistry.ts
//           (revealSpoilerFence), answerBubbleNavigation.ts (openHiddenCoverIn).
// Does not: press A on the device; the section's onActivate is Steam's call, and the geometry half
//           of openHiddenCoverIn is covered in answerBubbleNavigation.walkKeepsRing.test.ts.
{

  const turn: AskThreadCollapsedTurn = {
    id: "t1",
    question: "in hollow knight how do I beat the spell casting boss at the top of the sanctum",
    answer: "Hit him from below.\n\n```bonsai-spoiler\nThat boss is the Soul Master.\n```",
    transparency: {
      route: "ollama",
      success: true,
      context_chips: [],
      overflow_skips: [],
      kb_attached_notes: [
        {
          name: "Soul Master",
          kind: "boss",
          card: "Soul Master teleports between attacks.",
          trust_tier: "bonsai_memory",
          source_host: "",
          source_license: "",
          domain: "strategy",
          game_title: "Hollow Knight",
          spoiler_protected: true,
        },
      ],
    },
  };

  function props(): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadCollapsed: [turn],
      expandedTurnKey: turn.id,
      askThreadDisplayQuestion: "",
      lastExchange: null,
      strategySpoilerMaskingEnabled: true,
    };
  }

  describe("the registered handle of a hidden cover", () => {
    it("opens the cover the way A on it does, and only a registered cover", () => {
      const { container } = render(<MainTabChatTranscript {...props()} />);
      const cover = container.querySelector(".bonsai-spoiler-reveal-target") as HTMLElement;
      expect(cover).not.toBeNull();
      expect(container.querySelector(".bonsai-spoiler-expanded")).toBeNull();

      expect(revealSpoilerFence(document.createElement("div"))).toBe(false);
      let opened = false;
      act(() => {
        opened = revealSpoilerFence(cover);
      });
      expect(opened).toBe(true);

      expect(container.querySelector(".bonsai-spoiler-expanded")).not.toBeNull();
      expect(container.querySelector(".bonsai-spoiler-reveal-target")).toBeNull();
    });
  });
}

// Title: A spoiler cover cut off by Clear never shows the word "undefined"
// Purpose: Pin roadmap Bugs: "A spoiler cover cut off by Clear shows the word
//          'undefined' when opened". Clear pressed while an answer arrives keeps the part that
//          arrived; when that part ends inside a hidden block, the saved text holds an opening
//          mark with nothing after it, or half a sentence, and no closing mark.
// Used for: MainTabBonsaiAiMarkdownChunk.tsx (the cover and its body) as the transcript draws it.
// Solves: A fence with an empty body reaches the draw step with no children at all, and
//         String(undefined) put the word "undefined" under the opened cover. The saved text was
//         fine; the drawing was the faulty side.
// Does not: prove the ring or the look on the Deck; that is the Deck check.
{

  function turnWith(answer: string): AskThreadCollapsedTurn {
    return {
      id: "t1",
      question: "in hollow knight how do I beat the spell casting boss at the top of the sanctum",
      answer,
      transparency: { route: "ollama", success: true, context_chips: [], overflow_skips: [] },
    };
  }

  function props(answer: string, masking = true): MainTabChatTranscriptProps {
    const turn = turnWith(answer);
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadCollapsed: [turn],
      expandedTurnKey: turn.id,
      askThreadDisplayQuestion: "",
      lastExchange: null,
      strategySpoilerMaskingEnabled: masking,
      onAskOllama: async () => {},
    };
  }

  const INTRO = "Hit him from below.\n\n";

  function openCoverIfAny(container: HTMLElement) {
    const button = container.querySelector(".bonsai-spoiler-reveal-target button");
    if (button) fireEvent.click(button);
  }

  describe("an answer cut off inside a spoiler cover", () => {
    it.each([
      ["nothing after the opening mark", `${INTRO}\`\`\`bonsai-spoiler`],
      ["only the line break after the opening mark", `${INTRO}\`\`\`bonsai-spoiler\n`],
      ["an empty block closed straight away", `${INTRO}\`\`\`bonsai-spoiler\n\`\`\`\n\nThen dodge.`],
    ])("never shows the word undefined: %s", (_label, answer) => {
      const { container } = render(<MainTabChatTranscript {...props(answer)} />);
      openCoverIfAny(container);
      expect(container.textContent).toContain("Hit him from below.");
      expect(container.textContent).not.toContain("undefined");
    });

    it("draws no empty cover when nothing arrived inside it", () => {
      const { container } = render(<MainTabChatTranscript {...props(`${INTRO}\`\`\`bonsai-spoiler`)} />);
      expect(container.querySelector(".bonsai-spoiler-reveal-target")).toBeNull();
      expect(container.textContent).not.toContain("tap to show");
    });

    it("opens to the half sentence that had arrived", () => {
      const { container } = render(
        <MainTabChatTranscript {...props(`${INTRO}\`\`\`bonsai-spoiler\nThat boss is the Soul Mas`)} />
      );
      expect(container.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
      openCoverIfAny(container);
      const opened = container.querySelector(".bonsai-spoiler-expanded");
      expect(opened?.textContent).toContain("That boss is the Soul Mas");
      expect(container.textContent).not.toContain("undefined");
    });

    it("shows no stray word with covers switched off", () => {
      const { container } = render(<MainTabChatTranscript {...props(`${INTRO}\`\`\`bonsai-spoiler`, false)} />);
      expect(container.textContent).toContain("Hit him from below.");
      expect(container.textContent).not.toContain("undefined");
      /* The empty block leaves no padded code box behind either. */
      expect(container.querySelector("pre.bonsai-md-fenced-pre")).toBeNull();
    });

    it("leaves no empty code box with covers on either", () => {
      const { container } = render(<MainTabChatTranscript {...props(`${INTRO}\`\`\`bonsai-spoiler`)} />);
      expect(container.querySelector("pre.bonsai-md-fenced-pre")).toBeNull();
    });
  });
}

// Title: An ending question's answer shows only a cover until it is opened
// Purpose: Pin what the screen draws. "How does Hollow Knight end?" came back with
//          its first sentence (the final boss and the outcome) in plain view. The back end now puts the
//          whole answer inside one hidden block (spoilers/ending_question_cover.py); these strings are
//          what it writes, read from tests/contracts/ending-cover-answers.json, and the page must draw
//          nothing of the answer until the person opens the cover, from the first streamed word on.
// Used for: MainTabChatTranscript.tsx (the live bubble and a finished turn) with the cover reading in
//           MainTabBonsaiAiMarkdownChunk.tsx and the stream preparer.
// Solves: The ending spoiled in the answer's opening sentence, live and finished.
// Does not: Prove the look or the timing on the Deck; that is the Deck check ("How does Hollow Knight
//           end?" shows only the cover until opened; "What does the Soul meter do?" is not covered).
//           The Python half (tests/test_ending_question_cover.py) proves the back end writes these strings.
{

  type Case = {
    name: string;
    question: string;
    model_text: string;
    finished: string;
    streamed: [string, string][];
  };
  const cases = (
    JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "ending-cover-answers.json"), "utf-8")) as {
      cases: Case[];
    }
  ).cases;

  /* Words of the answers that must never be on screen while the cover is shut. */
  const SPOILER_WORDS = ["final boss", "ascending", "Light wins", "credits roll", "Black Egg", "king dies"];

  function liveProps(c: Case, shown: string): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: true,
      selectedAttachment: null,
      ollamaContext: { app_id: "", app_context: "none", app_name: "", asked_entity: "" },
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "speed",
      askThreadCollapsed: [],
      expandedTurnKey: "live",
      askThreadDisplayQuestion: c.question,
      lastExchange: null,
      isStreamingPreview: true,
      streamDisplayText: shown,
      strategySpoilerMaskingEnabled: true,
      onAskOllama: async () => {},
    };
  }

  function finishedProps(c: Case, answer: string): MainTabChatTranscriptProps {
    const turn: AskThreadCollapsedTurn = {
      id: "t1",
      question: c.question,
      answer,
      transparency: { route: "ollama", success: true, context_chips: [], overflow_skips: [] },
    };
    return {
      ...liveProps(c, ""),
      isAsking: false,
      isStreamingPreview: false,
      streamDisplayText: undefined,
      askThreadCollapsed: [turn],
      expandedTurnKey: turn.id,
      askThreadDisplayQuestion: "",
    };
  }

  function plainViewLeaks(container: HTMLElement): string[] {
    const text = container.textContent ?? "";
    return SPOILER_WORDS.filter((w) => text.includes(w));
  }

  describe.each(cases)("the answer to an ending question: $name", (c) => {
    it("shows no word of the answer at any point while it streams, from the first word", () => {
      for (const [, shown] of c.streamed) {
        const { container, unmount } = render(<MainTabChatTranscript {...liveProps(c, shown)} />);
        expect(plainViewLeaks(container)).toEqual([]);
        const covered =
          container.querySelector(".bonsai-spoiler-reveal-target") !== null ||
          (container.textContent ?? "").includes("Spoiler hidden until complete");
        expect(covered).toBe(true);
        unmount();
      }
    });

    it("draws the finished answer as one cover and nothing else in plain view", () => {
      const { container } = render(<MainTabChatTranscript {...finishedProps(c, c.finished)} />);
      expect(container.querySelectorAll(".bonsai-spoiler-reveal-target")).toHaveLength(1);
      expect(plainViewLeaks(container)).toEqual([]);
    });

    it("opens to the whole answer, opening sentence included, when the person opens the cover", () => {
      const { container } = render(<MainTabChatTranscript {...finishedProps(c, c.finished)} />);
      const button = container.querySelector(".bonsai-spoiler-reveal-target button");
      expect(button).not.toBeNull();
      fireEvent.click(button!);
      const opened = container.querySelector(".bonsai-spoiler-expanded");
      expect(opened).not.toBeNull();
      const firstSentence = c.model_text.split(/\n/)[0]!.trim();
      expect(opened!.textContent).toContain(firstSentence.replace(/```.*$/, "").trim());
      expect(opened!.textContent).not.toContain("```");
    });

    it("is a real difference: the same answer with no cover leaks into plain view", () => {
      const { container } = render(<MainTabChatTranscript {...finishedProps(c, c.model_text)} />);
      expect(plainViewLeaks(container).length).toBeGreaterThan(0);
    });
  });

  describe("why the back end takes a model's own cover out before covering the whole answer", () => {
    it("a cover written inside a cover ends the outer one early, and what follows is in plain view", () => {
      const c = cases[1]!;
      const naive = "```bonsai-spoiler\nIt ends in the Black Egg.\n\n```bonsai-spoiler\nThe Light wins.\n```\n\nThen the credits roll.\n```";
      const { container } = render(<MainTabChatTranscript {...finishedProps(c, naive)} />);
      expect((container.textContent ?? "").includes("credits roll")).toBe(true);
    });
  });
}

// Title: An opened spoiler cover stays open while the question box changes
// Purpose: Pin bug 3 (roadmap "An opened spoiler cover closed again by itself";
//          workshop:test-evidence/plan76-P76-M-COVER-RECLOSE.json). On the Deck an opened cover went
//          back to hidden within about two seconds of a question being put in the question box,
//          and never with the D-pad moves or with time alone.
// Used for: MainTabChatTranscript.tsx (onDrgGlossaryExplainFurther) and
//           MainTabBonsaiAiMarkdownChunk.tsx (the markdown rules memo).
// Solves: The Ask function reaching the transcript is rebuilt on every keystroke (it closes over
//         the question text, useVoiceAskWithReadAloud.ts). The transcript's own "explain further"
//         callback was keyed on it, so it changed on every keystroke, and the markdown rules of
//         every answer section were rebuilt with it. Those rules are the component types react
//         draws each paragraph and each cover with, so a new set made React throw away the old
//         drawn answer and draw a fresh one, cover state and all -- the cover came back hidden.
// Does not: prove the ring stays put on the device; that is the Deck check.
{

  const ANSWER = "Hit him from below.\n\n```bonsai-spoiler\nThat boss is the Soul Master.\n```\n\nThen dodge left.";

  /* The back end marks the boss note protected, which is what keeps the cover a cover: an answer
     whose fence names nothing protected is unwrapped and never draws one (unwrapAskedEntitySpoilerFences). */
  const turn: AskThreadCollapsedTurn = {
    id: "t1",
    question: "in hollow knight how do I beat the spell casting boss at the top of the sanctum",
    answer: ANSWER,
    transparency: {
      route: "ollama",
      success: true,
      context_chips: [],
      overflow_skips: [],
      kb_attached_notes: [
        {
          name: "Soul Master",
          kind: "boss",
          card: "Soul Master teleports between attacks.",
          trust_tier: "bonsai_memory",
          source_host: "",
          source_license: "",
          domain: "strategy",
          game_title: "Hollow Knight",
          spoiler_protected: true,
        },
      ],
    },
  };

  function props(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadCollapsed: [turn],
      expandedTurnKey: turn.id,
      askThreadDisplayQuestion: "",
      lastExchange: null,
      strategySpoilerMaskingEnabled: true,
      /* A fresh function per call, as the real one is on every keystroke. */
      onAskOllama: async () => {},
      ...overrides,
    };
  }

  const isOpen = (container: HTMLElement) => container.querySelector(".bonsai-spoiler-expanded") !== null;

  function openCover(container: HTMLElement) {
    fireEvent.click(container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement);
    expect(isOpen(container)).toBe(true);
  }

  describe("an opened spoiler cover", () => {
    it("stays open when the question box text and the Ask function change", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
      openCover(container);
      const openedBox = container.querySelector(".bonsai-spoiler-expanded");

      rerender(
        <MainTabChatTranscript
          {...props({ unifiedInput: "What upgrades matter most for the Nail", onAskOllama: async () => {} })}
        />
      );

      expect(isOpen(container)).toBe(true);
      /* The very same drawn box, not a fresh one that happens to read open. */
      expect(container.querySelector(".bonsai-spoiler-expanded")).toBe(openedBox);
    });

    it("stays open through several keystrokes in a row", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
      openCover(container);

      for (const typed of ["W", "Wh", "Wha", "What", "What u"]) {
        rerender(<MainTabChatTranscript {...props({ unifiedInput: typed, onAskOllama: async () => {} })} />);
      }

      expect(isOpen(container)).toBe(true);
    });

    it("still hides again when the person taps to hide it", () => {
      const { container, rerender } = render(<MainTabChatTranscript {...props()} />);
      openCover(container);
      rerender(<MainTabChatTranscript {...props({ unifiedInput: "x", onAskOllama: async () => {} })} />);

      fireEvent.click(container.querySelector(".bonsai-spoiler-collapse-target button") as HTMLElement);

      expect(isOpen(container)).toBe(false);
      expect(container.querySelector(".bonsai-spoiler-reveal-target")).not.toBeNull();
    });
  });
}

// Title: "How much to hide" reaches the drawn answer
// Purpose: With Settings -> "How much to hide" on Hide more, a cover the AI
//          draws on a game with no story (Mario Kart 64) stays a cover on screen; on Default it
//          opens by itself, as it always did. Before this, the screen never read the setting.
// Used for: MainTabChatTranscript.tsx (the `spoilerTier` prop), buildAnswerBubbleElement.tsx and
//           answerCopyText.ts (the Copy press), all fed from the same per-turn facts.
// Solves: The back end already asks for covers on a no-story game under Hide more; the screen
//         opened every one of them anyway (unwrapAskedEntitySpoilerFences.ts, the no-story rule).
// Does not: prove the AI draws a cover at all, or what the Deck shows; that is the Deck check.
{

  const QUESTION = "in Mario Kart 64 what is the best shortcut on the last track";
  const ANSWER =
    "Stay left at the start.\n\n```bonsai-spoiler\nCut the corner at the ramp to skip the last turn.\n```\n\nThen drift.";
  const PROTECTED_ANSWER =
    "Stay left at the start.\n\n```bonsai-spoiler\nThe Soul Master hides near the ramp.\n```\n\nThen drift.";

  const archived = (answer: string, spoiler_protected = false): AskThreadCollapsedTurn => ({
    id: "t1",
    question: QUESTION,
    answer,
    appName: "Mario Kart 64",
    transparency: spoiler_protected
      ? {
          route: "ollama",
          success: true,
          context_chips: [],
          overflow_skips: [],
          kb_attached_notes: [
            {
              name: "Soul Master",
              kind: "boss",
              card: "Soul Master teleports between attacks.",
              trust_tier: "bonsai_memory",
              source_host: "",
              source_license: "",
              domain: "strategy",
              game_title: "Mario Kart 64",
              spoiler_protected: true,
            },
          ],
        }
      : { route: "ollama", success: true, context_chips: [], overflow_skips: [], kb_attached_notes: [] },
  });

  function props(overrides: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
    return {
      fullBleedRowStyle: {},
      isAsking: false,
      selectedAttachment: null,
      ollamaContext: {} as MainTabChatTranscriptProps["ollamaContext"],
      unifiedInput: "",
      showSlowWarning: false,
      latencyWarningSeconds: 30,
      ollamaResponse: "",
      elapsedSeconds: null,
      lastApplied: null,
      canSaveDesktopNote: false,
      onOpenDesktopNoteSave: () => {},
      askMode: "strategy",
      askThreadCollapsed: [archived(ANSWER)],
      expandedTurnKey: "t1",
      askThreadDisplayQuestion: "",
      lastExchange: null,
      strategySpoilerMaskingEnabled: true,
      onAskOllama: async () => {},
      ...overrides,
    };
  }

  /* A drawn cover: the hidden-block shell with its tap-to-reveal button. Unwrapped prose draws none. */
  const coverCount = (container: HTMLElement) => container.querySelectorAll(".bonsai-spoiler-reveal-target").length;
  const showsText = (container: HTMLElement, text: string) => (container.textContent ?? "").includes(text);

  describe("a no-story game's cover on screen, by 'How much to hide'", () => {
    it("opens by itself under Default, with no setting passed, and under Hide less", () => {
      for (const spoilerTier of [undefined, "default", "open"] as const) {
        const { container, unmount } = render(<MainTabChatTranscript {...props({ spoilerTier })} />);
        expect(coverCount(container)).toBe(0);
        expect(showsText(container, "Cut the corner at the ramp")).toBe(true);
        unmount();
      }
    });

    it("stays a cover under Hide more", () => {
      const { container } = render(<MainTabChatTranscript {...props({ spoilerTier: "strict" })} />);
      expect(coverCount(container)).toBe(1);
    });

    it("stays a cover under Hide more on the newest answer too", () => {
      const { container } = render(
        <MainTabChatTranscript
          {...props({
            askThreadCollapsed: [],
            expandedTurnKey: "live",
            askThreadDisplayQuestion: QUESTION,
            ollamaContext: { app_name: "Mario Kart 64" } as MainTabChatTranscriptProps["ollamaContext"],
            ollamaResponse: ANSWER,
            lastExchange: { question: QUESTION, answer: ANSWER, appName: "Mario Kart 64" } as MainTabChatTranscriptProps["lastExchange"],
            spoilerTier: "strict",
          })}
        />
      );
      expect(coverCount(container)).toBe(1);
    });

    it("keeps a cover naming a protected note shut under all three", () => {
      for (const spoilerTier of ["strict", "default", "open"] as const) {
        const { container, unmount } = render(
          <MainTabChatTranscript
            {...props({ askThreadCollapsed: [archived(PROTECTED_ANSWER, true)], spoilerTier })}
          />
        );
        expect(coverCount(container)).toBe(1);
        unmount();
      }
    });
  });

  describe("the Copy press follows the same setting", () => {
    const facts = { body: ANSWER, askQuestion: QUESTION, appName: "Mario Kart 64" };

    it("copies the opened text under Default, Hide less and no setting", () => {
      for (const spoilerTier of [undefined, "default", "open"] as const) {
        expect(buildAnswerCopyText({ ...facts, spoilerTier })).toContain("Cut the corner at the ramp");
      }
    });

    it("copies the hidden-block placeholder, not the text, under Hide more", () => {
      const out = buildAnswerCopyText({ ...facts, spoilerTier: "strict" });
      expect(out).not.toContain("Cut the corner at the ramp");
      expect(out).toContain("Stay left at the start.");
    });
  });
}
