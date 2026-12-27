/**
 * Title: "Tell me more" under a Quick answer
 *
 * Purpose: Says whether the newest answer offers it, and asks the same question once more, on Auto, for this one
 * question. The person's choice stays Quick, and the longer answer offers no such button.
 *
 *     Quick answer  [ Tell me more ]  > the same question again, on Auto  > the longer answer, no button
 *
 * Used for: MainTabChatTranscript.tsx. FoldableAnswer.tsx draws the button.
 *
 * Solves: Somebody who likes short answers wants more of one now and then, without changing the choice twice.
 *
 * Does not: Offer it on an answer that was stopped, that failed, that is one of the plugin's own messages, that
 * replies to a thank-you or a greeting, or whose
 * choice buttons are waiting. Does not take the place of "Show the rest": an answer long enough to fold has no such
 * button (FoldableAnswer.tsx).
 */
import type { AskAttachmentSnapshot, LastExchangeSnapshot } from "../../../types/backgroundAsk";
import type { AskThreadCollapsedTurn } from "../../../types/bonsaiUi";
import { takeQuestionBoxAfterPress } from "../../ask/bar/questionBoxFastPress";
import type { AskOllamaOpts } from "../../ask/flow/askOrchestration";
import { hasMoreToTell } from "../../ask/flow/answerWay";
import { isLowMemoryAnswer } from "./lowMemoryNotice";
import { offersOllamaTab } from "./noAiSetUpNotice";
import { isChecklistAloneAnswer, isUnreadChoicesAnswer } from "./noWordsAnswer";

type Ask = (question: string, opts: AskOllamaOpts) => unknown;

type NewestAnswer = {
  /** The newest answer while it is the live one, else null. */
  exchange: LastExchangeSnapshot | null | undefined;
  /** The words on screen for the live one: an error over the next question is not that answer. */
  words: string;
  /** The newest saved answer, read when there is no live one. */
  turn: AskThreadCollapsedTurn | undefined;
  /** A question or a sum-up runs, the newest answer was stopped, or its choice buttons are waiting. */
  blocked: boolean;
  ask: Ask | undefined;
};

/** An answer with words of the AI's own in it. */
const saysSomething = (answer: string) =>
  Boolean(answer.trim()) &&
  answer.trim() !== "No response text." &&
  !isLowMemoryAnswer(answer) &&
  !offersOllamaTab(answer) &&
  !isChecklistAloneAnswer(answer) &&
  !isUnreadChoicesAnswer(answer);

/* True from a press until its question has gone out: a second press in that gap would ask twice. */
let onItsWay = false;

async function askForMore(ask: Ask, question: string, shown: string, attachments: AskAttachmentSnapshot[] | undefined): Promise<void> {
  if (onItsWay) return;
  onItsWay = true;
  try {
    const sent = ask(question, { threadQuestionDisplay: shown, keepQuestionBox: true, attachments, answerControl: "auto" });
    /* The answer folds away with its button, so the highlight goes where the arrow beside the question sends it. After
       the send has begun: that takes the page's focus off whatever has it. */
    takeQuestionBoxAfterPress();
    await sent;
  } finally {
    onItsWay = false;
  }
}

/** Out: the button's press, or undefined when the newest answer does not offer it. */
export function tellMeMore({ exchange, words, turn, blocked, ask }: NewestAnswer): (() => void) | undefined {
  const newest = exchange ?? turn;
  if (blocked || !ask || !newest || !hasMoreToTell(newest.way) || !saysSomething(newest.answer)) return undefined;
  if (exchange && exchange.answer.trim() !== words.trim()) return undefined;
  if (!exchange && (turn?.outcome || turn?.restMissing || turn?.worked)) return undefined;
  const question = exchange?.originalQuestion || newest.question;
  const shown = exchange ? exchange.question : turn?.questionDisplay || question;
  return () => void askForMore(ask, question, shown, newest.attachments);
}
