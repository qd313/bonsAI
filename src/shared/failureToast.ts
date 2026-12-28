/**
 * Title: The pop-up for something that failed
 *
 * Purpose: Steam's pop-up has a title and a body. The plain words of what did not work are the title, and the real
 * error is the body, cut to one short line. The whole error goes to the log.
 *
 * Used for: the pop-ups of the AI tab, the AI models box, the chats, voice, screenshots, notes, reset and the
 * developer page.
 *
 * Solves: Each place wrote its own title and put the raw text under it uncut, a traceback and all.
 *
 * Does not: Decide what the plain words are (the caller does), or draw a line on a screen (failureWords.tsx).
 */
import { toaster } from "@decky/api";

import { formatDeckyRpcError } from "./deckyCall";
import { errorLine } from "./failureWords";

/* In: what did not work, and what was thrown or sent back as the error. Out: the pop-up. */
export function toastFailure(plain: string, failure: unknown, duration = 5000): void {
  const error = formatDeckyRpcError(failure);
  console.error(`[bonsAI] ${plain}`, error);
  toaster.toast({ title: plain, body: errorLine(error), duration });
}
