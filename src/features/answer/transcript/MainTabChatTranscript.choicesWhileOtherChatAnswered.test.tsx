/**
 * Title: The D-pad over a finished chat's choice buttons while another chat is being answered
 * Purpose: Chat B's choice buttons stay on screen, greyed, while chat A's answer is written. A greyed button is still a
 *          stop on the Deck (docs/focus-graph.md, rule 7), so they are new stops between B's answer and its rating row.
 *          Pin the walk: Down and Up go over both, no stop twice, nothing claimed while the ring stays put, under three
 *          rules of Steam's scroll, with the panel's page in focus and without.
 *          The real transcript is drawn into the panel's page with the chat's name above it and the dock's chips and
 *          question box under it.
 * Used for: MainTabChatTranscript.tsx (when the choice buttons are drawn).
 * Does not: Press a button: useBonsaiAskOrchestration.otherChatEnds.test.tsx does. Nor walk below the rating row with
 *           the focus lost: Down from Helpful goes nowhere then, while another chat is answered, choices or none.
 */
import { act } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import {
  CHAT_NAME,
  QUESTION_BOX,
  drawChatNameAbove,
  drawDockUnder,
  glideEveryPress,
  transcriptPanelEachTest,
  walkOnScreen,
} from "../../../test-harness/transcriptPanelWalk";
import type { SteamScrollRule } from "../../../test-harness/deckAnswerWalk";
import { chatProps, turn } from "../../../test-harness/earlierListTestKit";
import { chipRowExitUp } from "../../preset-carousel/presetRowFocusNav";
import { MainTabChatTranscript } from "./MainTabChatTranscript";

vi.mock("@decky/ui", async () => (await import("../../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const CHOICES = { question: "Where are you?", options: [{ id: "a", label: "At the gate" }, { id: "b", label: "Past it" }] };
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider";

const panel = transcriptPanelEachTest();
const page = () => panel.page();

function names(el: HTMLElement): string | null {
  if (el.classList.contains("bonsai-strategy-branch-btn")) return el.textContent!.slice(0, 2);
  if (el.classList.contains("bonsai-answer-stop")) return `section ${el.getAttribute("data-bonsai-chunk-index")}`;
  if (el.classList.contains("bonsai-chat-turn-row-body")) return `question:${el.textContent?.slice(0, 16)}`;
  if (el.classList.contains("bonsai-chat-turn-row-header")) return `older row:${el.textContent?.slice(0, 16)}`;
  return null;
}

/** Chat B's two questions, the newest open, as the transcript is handed them while chat A is answered. */
async function drawChatB() {
  const turns = [turn("t-a", "where is the first charm"), turn("t-b", "where do I find the cube")];
  const s = panel.draw(
    <MainTabChatTranscript
      {...chatProps(
        {
          askMode: "strategy",
          isAsking: true,
          isForeignPendingAsk: true,
          strategyGuideBranches: CHOICES,
          onStrategyBranchPick: () => {},
          liveReplyFeedbackRating: null,
          lastExchange: { question: turns[1]!.question, answer: turns[1]!.answer },
        },
        turns,
        "t-b",
      )}
    />,
    STAMP,
    names,
  );
  await act(async () => {});
  drawChatNameAbove(page());
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}

const RULES: SteamScrollRule[] = ["top", "padded", "center"];
const ROW = "Mark reply helpful";

describe.each([
  ["in focus", true],
  ["without the focus", false],
])("chat B's greyed choice buttons, the panel's page %s", (_how, focused) => {
  it.each(RULES)("%s glide: Down goes over A and B to the rating row, Up comes back the same way", async (rule) => {
    const s = await drawChatB();
    const { onScreen } = glideEveryPress(page(), rule);
    s.put(CHAT_NAME);
    page().setFocused(focused);

    const down = await walkOnScreen(page(), s, "onMoveDown", ROW, onScreen);
    expect(down.slice(-4), down.join(" > ")).toEqual(["section 0", "A.", "B.", ROW]);

    const up = await walkOnScreen(page(), s, "onMoveUp", "section 0", onScreen);
    expect(up, up.join(" > ")).toEqual([ROW, "B.", "A.", "section 0"]);
  });
});

/* The whole way down to the question box and back, past the greyed lines under the choices. */
it.each(RULES)("%s glide: from the chat's name to the question box and back over A and B", async (rule) => {
  const s = await drawChatB();
  const { onScreen, scrolled } = glideEveryPress(page(), rule);
  s.put(CHAT_NAME);
  const down = await walkOnScreen(page(), s, "onMoveDown", QUESTION_BOX, onScreen);
  expect(down[down.length - 1], down.join(" > ")).toBe(QUESTION_BOX);
  expect(down.slice(down.indexOf("A."), down.indexOf("A.") + 3), down.join(" > ")).toEqual(["A.", "B.", ROW]);
  expect(scrolled(), "the walk never made Steam scroll: the glide was not tested").toBeGreaterThan(0);

  const up = await walkOnScreen(page(), s, "onMoveUp", "section 0", onScreen);
  expect(up.slice(-3), up.join(" > ")).toEqual(["B.", "A.", "section 0"]);
});
