/**
 * Title: The line that says whether the game's log was read for this answer
 *
 * Purpose: One small line at the end of the chat, under a finished answer: "Read this game's log. You allowed it just
 * now.", "Answered without the log.", or that parental controls keep game logs off.
 *
 * Used for: ChatEndSlot.tsx, where it stands when no card does.
 *
 * Solves: After Allow or Not now the person sees what their answer changed.
 *
 * Does not: Take the highlight or the D-pad (it is words only). Say anything about a question nobody was asked about,
 * except under the Kids lock, where no card may come. What was said is forgotten when the plugin is reloaded.
 */
import { PanelSectionRow } from "@decky/ui";

import type { TransparencySnapshot } from "../../../types/inputTransparency";
import { permissionBridge } from "../../permissions/savePermission";

let said: { question: string; answer: "allowed" | "notNow" } | null = null;

/** What the person said on the card about this question's log. */
export function noteLogAnswer(question: string, answer: "allowed" | "notNow"): void {
  said = { question, answer };
}

/*
 * In: what the newest answer was made from; null while a question runs or a warning stands in the answer's place.
 * Out: the words, or null. A log that was allowed and not found gets no line: Show details says why.
 */
function logLineFor(made: TransparencySnapshot | null): string | null {
  if (!made) return null;
  const readLog = made.proton_log_excerpt_attached === true;
  /* The back end leaves a note when the log would have helped and was off limits. */
  if (!readLog && made.proton_log_notes && permissionBridge()?.kidsLockActive) return "Parental controls keep game logs off.";
  if (said?.question !== made.raw_question?.trim()) return null;
  if (said?.answer === "allowed") return readLog ? "Read this game’s log. You allowed it just now." : null;
  return readLog ? null : "Answered without the log.";
}

export function LogLine({ made }: { made: TransparencySnapshot | null }) {
  const words = logLineFor(made);
  if (!words) return null;
  return (
    <PanelSectionRow>
      <div className="bonsai-log-line">{words}</div>
    </PanelSectionRow>
  );
}
