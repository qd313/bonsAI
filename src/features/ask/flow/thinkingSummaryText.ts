/**
 * Title: Cleaning up the back end's waiting line
 *
 * Purpose: While an Ask is being answered, the back end sometimes sends a line of its own for the
 * screen: a count while a chat is summed up, or a short status the model wrote. This file cleans that
 * line up if the model starts it with a throwaway filler word ("Yeah,", "Sure,", "Fine.") instead of
 * getting straight to the point.
 *
 * Used for: applyBackgroundStatus, on each pending status.
 *
 * Solves: a filler opener reaching the screen unedited reads as the model being flippant rather than
 * helpful.
 *
 * Does not: write any waiting line. The screen has none of its own: what the AI is doing is the
 * status's `wait`, and waitWords.ts words that.
 *
 * Gotchas:
 *   - `sanitizeThinkingSummary()` mirrors `sanitize_thinking_summary` in `bonsai_stream_tags.py`
 *     and has to keep agreeing with it exactly, because the model's own status tag reaches the
 *     screen as plain text and both run on that same text, one after the other.
 *   - If cleaning up the line would leave nothing at all — the model's entire line was a filler
 *     word with nothing after it — this shows the original, uncleaned line instead of a blank
 *     one. A flippant-sounding line beats no line at all while an Ask is still running.
 */

const LAZY_THINKING_OPENER_RE =
  /^\s*(?:yeah\b[,!?.\s—–-]*|fine\b[.\s—–-]*|sure\b[.\s—–-]*|oh joy\b[,!\s—–-]*|right\b[.\s—–-]*)/i;

/**
 * Mirror of `sanitize_thinking_summary` in `bonsai_stream_tags.py`. Still needed on this side
 * because the model-emitted `<bonsai-status>` tag reaches the UI as free-form text; the two run in
 * series on the same string, so they must agree exactly.
 */
export function sanitizeThinkingSummary(text: string): string {
  const raw = (text || "").trim();
  if (!raw) return raw;
  let cleaned = raw;
  for (let i = 0; i < 3; i += 1) {
    const next = cleaned.replace(LAZY_THINKING_OPENER_RE, "").trim();
    if (next === cleaned) break;
    cleaned = next;
  }
  /*
   * Mirrors Python's `return cleaned if cleaned else raw`. A summary that is *entirely* a lazy
   * opener — the model emitting `<bonsai-status>Sure.</bonsai-status>`, which is exactly what the
   * prompt warns against and therefore exactly what happens — strips to "". Returning that blanked
   * the thinking line mid-Ask, because the render gate in MainTabChatTranscript is a truthiness
   * check. A lazy opener on screen beats no line at all.
   */
  return cleaned || raw;
}
