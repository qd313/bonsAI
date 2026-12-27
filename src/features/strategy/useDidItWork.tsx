/**
 * Title: "I beat Soul Master" and "Still stuck", after a fight
 *
 * Purpose: Runs "Did it work?" on the Ask tab. When the rules say so (didItWork.ts), two buttons take the place of the
 * suggestions. "I beat ..." marks the answer as worked and counts it as Helpful. "Still stuck" asks which step goes wrong,
 * on a card with the saved steps, and sends a question that says so. With no list saved for the answer there is nothing
 * to pick from, so it sends the question at once.
 *
 *     answer > [ I beat Soul Master ]  > green line, steps closed
 *              [ Still stuck ]         > the card, when a list came with the answer > one question
 *                                      > else one question
 *
 * Used for: MainTab.tsx, which hands the pieces to the row above the question box and to the chat.
 *
 * Solves: Asked once, without a card in the way, and never twice about one boss. The answer is marked as asked about the
 * moment the buttons are really on screen, so buttons that waited behind the highlight still get their turn.
 *
 * Does not: Decide when to ask, or draw the green line (buildAnswerBubbleElement.tsx).
 *
 * What is kept outside the screen, because changing the tab or opening a box takes the screen apart: which answer is being
 * asked about since the panel was opened, and which ones were just beaten. The saved chat has both marks, but the turns
 * on screen are read from it only now and then.
 */
import { useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { AskThreadCollapsedTurn, StrategyChecklistState } from "../../types/bonsaiUi";
import { useBonsaiPanelOpenedAt } from "../answer/notices/bonsaiReplySurface";
import type { ReplyFeedback } from "../answer/reply-actions/useReplyFeedbackChips";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { landOnChatEndCard } from "../answer/transcript/landOnChatEndCard";
import { takeQuestionBoxAfterPress } from "../ask/bar/questionBoxFastPress";
import { wayToKeep } from "../ask/flow/answerWay";
import type { AskOllamaOpts } from "../ask/flow/askOrchestration";
import { saveChatSlotHowItWent } from "../chats/slots/chatSlotsApi";
import type { SuggestionPair } from "../preset-carousel/SuggestionPairChips";
import { bossAdviceToAskAbout, checklistIsOf, leftOutWhatWasTried, stillStuckQuestion, stuckSteps, type StuckStep } from "./didItWork";
import { WhichStepCard } from "./WhichStepCard";

const NO_TURNS: AskThreadCollapsedTurn[] = [];

let asking: { answerId: string; panelOpenedAt: number } | null = null;
const beaten = new Set<string>();

/** For this long after B in the card, the highlight comes back on "Still stuck". Its handing on takes under 0.2 s. */
const BACK_ON_STUCK_MS = 1000;

type Args = {
  turns: AskThreadCollapsedTurn[] | undefined;
  slotId: string | null | undefined;
  /** A question or a sum-up runs, or the chat on screen is a new one: nothing is asked. */
  busy: boolean;
  checklist: StrategyChecklistState | null | undefined;
  ask: (question: string, opts: AskOllamaOpts) => unknown;
  rating: "up" | "down" | null | undefined;
  rate: ((...args: Parameters<ReplyFeedback>) => unknown) | undefined;
};

type HowItWent = {
  /** The turns to draw: the ones handed in, with an answer that was just beaten already marked. */
  turns: AskThreadCollapsedTurn[];
  pair: SuggestionPair | null;
  whichStep: ChatEndCard | null;
  /** One line at the end of the chat, or null. */
  words: ReactNode;
};

/*
 * In: the open chat, its checklist, and what asks a question and saves a rating.
 * Out: what each part of the tab shows.
 * What can go wrong: a mark that is not saved. The screen is right until the panel is closed, and it may ask once more.
 */
export function useDidItWork(args: Args): HowItWent {
  const { slotId, busy, checklist } = args;
  const saved = args.turns ?? NO_TURNS;
  const panelOpenedAt = useBonsaiPanelOpenedAt();
  const [cardFor, setCardFor] = useState<string | null>(null);
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const sending = useRef(false);
  const firstStepNav = useRef<NavRefHolder["current"]>(null);
  const lastStepNav = useRef<NavRefHolder["current"]>(null);
  const backedOutAt = useRef(Number.NEGATIVE_INFINITY);

  const justBeaten = beaten.size;
  const turns = useMemo(
    () =>
      saved.some((t) => t.answerId && beaten.has(t.answerId) && !t.worked)
        ? saved.map((t) => (t.answerId && beaten.has(t.answerId) ? { ...t, worked: true } : t))
        : saved,
    // eslint-disable-next-line react-hooks/exhaustive-deps -- justBeaten: the set itself is always the same one
    [saved, justBeaten],
  );
  const askingAbout = asking?.panelOpenedAt === panelOpenedAt ? asking.answerId : null;
  const advice = busy || !slotId ? null : bossAdviceToAskAbout(turns, panelOpenedAt, askingAbout);
  const answerId = advice?.answerId;
  const boss = advice?.boss;
  const list = checklistIsOf(checklist, slotId, answerId) ? checklist : null;
  const showCard = Boolean(list) && cardFor === answerId;

  /* Every press reads what is on screen now; the pair itself stays the same object while it shows. */
  const now = { ...args, advice, list, askingAbout, panelOpenedAt };
  const latest = useRef(now);
  latest.current = now;

  const send = async (step: StuckStep | null) => {
    const { advice: about, list: steps, ask, turns: open } = latest.current;
    if (!about || sending.current) return;
    sending.current = true;
    const { sent, shown } = stillStuckQuestion(about.boss, step, Boolean(steps?.checkedIds.length));
    /* With Quick chosen, an answer that was asked on Auto that once still gets its steps. */
    const answerControl = wayToKeep(open?.find((t) => t.answerId === about.answerId)?.way);
    try {
      const asked = ask(sent, { threadQuestionDisplay: shown, keepQuestionBox: true, attachments: [], answerControl });
      /* After the send has begun: that takes the page's focus off whatever has it. */
      takeQuestionBoxAfterPress();
      await asked;
    } finally {
      sending.current = false;
    }
  };
  const pair = useMemo<SuggestionPair | null>(() => {
    if (!answerId || !boss || showCard) return null;
    const save = (worked: boolean) => {
      const chat = latest.current.slotId;
      if (chat) void saveChatSlotHowItWent(chat, answerId, worked).catch(() => false);
    };
    return {
      onShown: () => {
        if (latest.current.askingAbout === answerId) return;
        asking = { answerId, panelOpenedAt: latest.current.panelOpenedAt };
        save(false);
      },
      left: {
        label: `I beat ${boss}`,
        onPress: () => {
          if (beaten.has(answerId) || sending.current) return;
          beaten.add(answerId);
          save(true);
          if (latest.current.rating !== "up") void latest.current.rate?.("up", { quiet: true });
          redraw();
        },
      },
      right: {
        label: "Still stuck",
        onPress: () => (latest.current.list ? setCardFor(answerId) : void send(null)),
      },
      entersOnRight: () => performance.now() - backedOutAt.current < BACK_ON_STUCK_MS,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- send reads everything through `latest`
  }, [answerId, boss, showCard]);

  useEffect(() => (showCard ? landOnChatEndCard() : undefined), [showCard]);

  const newest = busy ? undefined : turns[turns.length - 1];
  return {
    turns,
    pair,
    whichStep:
      showCard && list
        ? {
            entryNav: firstStepNav,
            entryNavFromBelow: lastStepNav,
            element: (
              <WhichStepCard
                steps={stuckSteps(list)}
                onPick={(step) => void send(step)}
                /* The card going away hands the highlight to the pair (ChatEndSlot.tsx), which asks `entersOnRight`. */
                onBack={() => {
                  backedOutAt.current = performance.now();
                  setCardFor(null);
                }}
                entryNav={firstStepNav}
                lastNav={lastStepNav}
              />
            ),
          }
        : null,
    words: !newest
      ? null
      : newest.worked
        ? checklistIsOf(checklist, slotId, newest.answerId)
          ? "Well done. The checklist is closed."
          : "Well done."
        : leftOutWhatWasTried(newest)
          ? "Left out what you already tried."
          : null,
  };
}

/** Test-only reset. */
export function resetDidItWorkForTests(): void {
  asking = null;
  beaten.clear();
}
