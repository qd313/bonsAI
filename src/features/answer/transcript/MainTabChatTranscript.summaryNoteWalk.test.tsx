/**
 * Title: The summed-up note, walked with the D-pad while the panel's page may lack focus (plan 104 F1, part 3)
 * Purpose: Pin row P104-SUMMARY-NOTE-STOP-01 at the level the Deck check looks at, where Steam's ring is. The note
 *          under an answer that came right after the chat summed itself up ("The chat summed itself up before this
 *          answer. Press to read what it kept.") was a stop the plugin knew only by its element, so only a plain
 *          focus() reached it: with the panel's page out of the browser's focus that moves the page's focus and not
 *          Steam's ring, and Down from the answer's last section, Up from "Mark reply helpful" and Up from the first
 *          choice each claimed a press that moved nothing. Wave six's paths (Down from Copy, Up from a checklist's
 *          first step) passed over the note in that state instead. The note now has its own Steam nav node, the way
 *          "Show details" does, so every way onto it is Steam's transfer in both states.
 * Used for: buildChatSummaryNoteElement.tsx (the note's nav node), and the chains that reach it since plan 107 T1:
 *           buildTurnHeaderElement.tsx and liveTurnFocusGraph.ts (`focusIntoAnswerFromAbove`, Down from the
 *           question); those it left: buildAnswerBubbleElement.tsx, buildReplyActionsElement.tsx,
 *           MainTabChatTranscript.tsx (the choices' Up) and liveTurnFocusGraph.ts (Down from Copy, Up from step 1).
 * Solves: Since plan 107 T1 the note sits right above the answer (its ways in are the question's Down and the first
 *         section's Up). With the page's focus and without it: Down from the question and Up from the first section
 *         land on the note with Steam's ring and the page's focus together; Down from the last section, Down from Copy,
 *         Up from Helpful and Up from choice A no longer lead to it; the walk through it is bounded and visits no stop
 *         twice; A on the note, reached by a press, opens Show details with its Session chip open (plan 105); B on it is
 *         left to Steam, as on every line of the answer. The page sends no focus events while it lacks focus, as on the
 *         Deck (transcriptPanelWalk.tsx). The walk with Steam's scroll modelled is
 *         MainTabChatTranscript.summaryNoteAbove.test.tsx.
 * Does not: Scroll (the pane holds the whole turn; nothing here depends on where the pane is). The block D0 Deck run
 *           could not put a summed-up note on screen (workshop:test-evidence/plan104-P104-M-SUMMARY-NOTE.json), so no
 *           Deck reading backs these numbers yet.
 */
import { describe, expect, it, vi } from "vitest";

import { transcriptPanelEachTest, type TranscriptWalk } from "../../../test-harness/transcriptPanelWalk";
import { chatProps } from "../../../test-harness/earlierListTestKit";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

import { MainTabChatTranscript, type MainTabChatTranscriptProps } from "./MainTabChatTranscript";

const QUESTION = "how do I beat the Mantis Lords";
const PARAGRAPH = (lead: string) => `${lead} ` + "Watch their lunges and jump the boomerangs as they come back. ".repeat(10);
const ANSWER = [PARAGRAPH("Fight them one at a time first."), PARAGRAPH("Then two at once in the second phase.")].join("\n\n");
const HELPFUL = "Mark reply helpful";
const COPY = "Copy reply text";
const A = "A. I keep dying to the first one";
const NOTE = "summed-up note";

/** The newest saved answer, right after the chat summed itself up: its summed-up note is drawn right above it. */
const TURN: AskThreadCollapsedTurn = { id: "t-summed", question: QUESTION, answer: ANSWER, chatSummary: "written" };

function props(over: Partial<MainTabChatTranscriptProps> = {}): MainTabChatTranscriptProps {
  return chatProps(
    { lastExchange: { question: QUESTION, answer: ANSWER, askMode: "strategy" }, liveReplyFeedbackRating: null, ...over },
    [TURN],
    TURN.id,
  );
}

const WITH_CHOICES: Partial<MainTabChatTranscriptProps> = {
  strategyGuideBranches: {
    question: "Which part gives you trouble?",
    options: [
      { id: "a", label: "I keep dying to the first one" },
      { id: "b", label: "The second phase is too fast" },
    ],
  },
  onStrategyBranchPick: () => {},
};

const panel = transcriptPanelEachTest();
/** The current test's panel page. */
const page = () => panel.page();

const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-details-divider, .bonsai-chat-summary-note";
function stopName(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-chat-summary-note")) return NOTE;
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return "question";
  return null;
}
function draw(over: Partial<MainTabChatTranscriptProps> = {}): TranscriptWalk {
  return panel.draw(<MainTabChatTranscript {...props(over)} />, STAMP, stopName);
}
/** The answer's last section, by name, whatever number the cut gave it. */
function lastSection(s: TranscriptWalk): string {
  const sections = s.stops().map(s.nameOf).filter((n) => n.startsWith("section "));
  return sections[sections.length - 1]!;
}
/** One press from `from` with the page in the test's focus state; the ring and the page's focus must agree after it. */
async function pressFrom(s: TranscriptWalk, from: string, key: "onMoveUp" | "onMoveDown", focused: boolean): Promise<string> {
  page().setFocused(true);
  s.put(from);
  page().setFocused(focused);
  expect(await s.press(key), `${key} from ${from}`).toBe("claimed");
  const ring = s.nameOf(page().ring());
  expect(s.nameOf(page().active()), `${key} from ${from}: the page's focus is not where the ring is`).toBe(ring);
  return ring;
}

describe.each([
  ["with the page's focus", true],
  ["with the page's focus gone", false],
])("P104-SUMMARY-NOTE-STOP-01, %s", (_label, focused) => {
  it("Down from the question lands on the summed-up note, three times running", async () => {
    const s = draw();
    for (let i = 0; i < 3; i++) expect(await pressFrom(s, "question", "onMoveDown", focused)).toBe(NOTE);
  });

  /* Up off the top of the answer is a named move onto the note (the second opinion's change; Steam's own Up went to Retry on the Deck). */
  it("Up from the answer's first section lands on the summed-up note, three times running", async () => {
    const s = draw();
    for (let i = 0; i < 3; i++) {
      page().setFocused(true);
      s.put("section 0");
      page().setFocused(focused);
      expect(await s.press("onMoveUp")).toBe("claimed");
      expect(s.nameOf(page().ring())).toBe(NOTE);
      expect(s.nameOf(page().active())).toBe(NOTE);
    }
  });

  it("Down from the last section, Down from Copy and Up from Mark reply helpful no longer lead to the note", async () => {
    const s = draw();
    expect(await pressFrom(s, lastSection(s), "onMoveDown", focused)).toBe(HELPFUL);
    expect(await pressFrom(s, COPY, "onMoveDown", focused)).toBe(HELPFUL);
    expect(await pressFrom(s, HELPFUL, "onMoveUp", focused)).toBe(lastSection(s));
  });

  it("walks Down from the question through the note to the first section, and Up again to the question, no stop twice", async () => {
    const s = draw();
    s.put("question");
    page().setFocused(focused);
    const down = await s.walk("onMoveDown", "section 0");
    expect(down).toEqual(["question", NOTE, "section 0"]);
    expect(await s.walk("onMoveUp", "question")).toEqual([...down].reverse());
  });

  it("with the choices drawn: Up from choice A lands on the last section, not the note above the answer", async () => {
    const s = draw(WITH_CHOICES);
    expect(await pressFrom(s, A, "onMoveUp", focused)).toBe(lastSection(s));
  });

  it("A on the note, reached by a press, opens Show details with its Session chip open; B is left to Steam", async () => {
    const s = draw();
    expect(await pressFrom(s, "question", "onMoveDown", focused)).toBe(NOTE);
    expect(await s.button("onCancelButton")).toBe(false);
    expect(s.nameOf(page().ring())).toBe(NOTE);
    expect(await s.button("onOKButton")).toBe(true);
    /* Plan 105: Session is the last Show details chip, dashed, and its box (Sum up this chat on top) is drawn. */
    const sessionChip = page().host.querySelector(".bonsai-chip-ladder-chip--session.bonsai-chip-ladder-chip--active");
    expect(sessionChip?.textContent ?? "").toMatch(/^Session · /);
    expect(page().host.querySelector(".bonsai-chip-ladder .bonsai-details-session-body .bonsai-sumup-btn")).not.toBeNull();
  });
});
