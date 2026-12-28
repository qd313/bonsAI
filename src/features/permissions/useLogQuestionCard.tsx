/**
 * Title: "May bonsAI read this game's log and screenshots?", under a crash question that waits
 *
 * Purpose: Draws the waiting question with the small card under it, and does what its presses say. Allow turns the
 * switch on, waits until that is saved, and sends the question. Not now sends it as it is and is remembered, so nobody
 * is asked again; pressed within half a second of the highlight's coming, it is not remembered. B puts the words back
 * into the question box and sends nothing.
 *
 * Used for: MainTab.tsx, which hands the card to the end of the chat (ChatEndSlot.tsx).
 *
 * Solves: A crash question answered without the log, because the switch was off and nobody knew.
 *
 * Does not: Hold the question or decide when to ask (heldLogQuestion.ts, and the back end's `check_ask_log_permission`).
 *
 * How a question is never sent twice: every press first takes the question away. The one press that got it sends it, as
 * a question asked again (`keepQuestionBox`): it leaves the box alone and is not asked about a second time. The card
 * itself stays half a second, deaf, while the question already goes out (useHeldCard.ts).
 */
import { useRef } from "react";
import { toaster } from "@decky/api";

import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import type { ChatEndCard } from "../answer/transcript/ChatEndSlot";
import { noteLogAnswer } from "../answer/transcript/LogLine";
import type { AskOllamaOpts } from "../ask/flow/askOrchestration";
import {
  beginAsk,
  giveBackLogQuestion,
  picturesInTheBox,
  useHeldLogQuestion,
  type HeldQuestion,
} from "../ask/flow/heldLogQuestion";
import { AllowCard } from "./AllowCard";
import { savePermission } from "./savePermission";
import { heldCardShownFor, useHeldCard } from "./useHeldCard";

const NOT_SAVED_TOAST = {
  title: "Could not save the setting",
  body: "Game logs are still off, and your question was not sent. It is back in the box.",
  duration: 6000,
};

/* A "Not now" sooner than this is taken for a second press meant for Ask: nobody has read the card yet. */
const READ_FIRST_MS = 500;

/*
 * In: the Ask function, and what remembers a "Not now".
 * Out: the waiting question with its card, or null.
 * What can go wrong: the save after Allow. The words then go back into the box, with a message, and nothing is sent.
 */
export function useLogQuestionCard(
  ask: (question: string, opts: AskOllamaOpts) => unknown,
  setLogQuestionOff?: (off: boolean) => void,
): ChatEndCard | null {
  const held = useHeldLogQuestion();
  const notNowNav = useRef<NavRefHolder["current"]>(null);
  const askRef = useRef(ask);
  askRef.current = ask;
  const { drawn, take, back } = useHeldCard(held);
  if (!drawn) return null;

  const send = ({ question, opts, picture }: HeldQuestion, said: "allowed" | "notNow") => {
    noteLogAnswer(question, said);
    void askRef.current(question, { ...opts, attachments: picturesInTheBox(picture), keepQuestionBox: true });
  };
  const allow = async () => {
    const taken = take();
    if (!taken) return;
    const stillWanted = beginAsk();
    const saved = await savePermission({ steam_logs_read: true, media_library_access: true });
    if (saved && stillWanted()) return send(taken, "allowed");
    giveBackLogQuestion(taken, true);
    if (!saved) toaster.toast(NOT_SAVED_TOAST);
  };
  const notNow = () => {
    const taken = take();
    if (!taken) return;
    if (heldCardShownFor() >= READ_FIRST_MS) setLogQuestionOff?.(true);
    send(taken, "notNow");
  };

  return {
    entryNav: notNowNav,
    element: (
      <>
        {held ? <div className="bonsai-held-question">{held.question}</div> : null}
        <AllowCard
          title="May bonsAI read this game’s log and screenshots?"
          text="The log often says why a game closed."
          onAllow={() => void allow()}
          onNotNow={notNow}
          onBack={back}
          entryNav={notNowNav}
        />
      </>
    ),
  };
}
