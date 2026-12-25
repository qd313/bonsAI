/**
 * Title: What a pick in the mode menu does
 *
 * Purpose: Auto and Quick are simply saved. Deep thinks before it answers, and thinking is not checked for spoilers,
 * so the first time a person picks it the thinking notice opens. "Show thinking" gives Deep with its thinking.
 * "Keep it off" gives Deep's longer answer without it, and the notice comes back the next time Deep is picked.
 * With Thinking tuned to Off on the Developer tab nothing will think, so Deep opens no notice.
 *
 * Used for: useMainTabPayload.tsx, which hands the result to the question box's menu.
 *
 * Does not: Decide whether an answer thinks. The back end does (answer_plan.py), and only when the question says
 * that this device's person once said yes to the notice (`thinking_ok`). So a Deep that came from an old setting
 * thinks for nobody who never said yes, and no notice is shown for it.
 */
import { useCallback } from "react";

import { hasAcceptedThinkingNotice, keepChoiceFromNotice, showThinkingNotice } from "../../ai-connection/useThinkingNoticeGate";
import type { AnswerControl } from "../../settings/bonsaiSettingsSchema";

/* Named once, so that a caller without the hooks gets the same function back every time. */
const noHook = () => {};
const closeNow = (close: () => void) => close();

export function useAnswerControlChoice(
  setAnswerControl: (choice: AnswerControl) => void,
  onBeforeDeckyModal: () => void = noHook,
  onCompleteDeckyModalClose: (close: () => void) => void = closeNow,
  thinkingTunedOff = false,
): (choice: AnswerControl) => void {
  return useCallback(
    (choice) => {
      if (choice !== "deep" || thinkingTunedOff || hasAcceptedThinkingNotice()) {
        setAnswerControl(choice);
        return;
      }
      const takeDeep = () => {
        setAnswerControl("deep");
        keepChoiceFromNotice({ answerControl: "deep" }, { answer_control: "deep" });
      };
      showThinkingNotice({
        hooks: { onBeforeDeckyModal, onCompleteDeckyModalClose },
        returnTo: "ask-mode",
        onShow: takeDeep,
        onKeepOff: takeDeep,
      });
    },
    [setAnswerControl, onBeforeDeckyModal, onCompleteDeckyModalClose, thinkingTunedOff],
  );
}
