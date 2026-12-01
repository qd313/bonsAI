/**
 * Title: The on-screen debug overlay's look
 *
 * Purpose: The rules for the opt-in debug HUD (Developer, On-screen debug HUD): a small fixed box in the
 * bottom-left corner with its header and lines.
 *
 * Used for: gamepadAndPullModels.ts appends it to the AI models box's stylesheet, where it always lived;
 * BonsaiDebugOverlay.tsx draws the elements.
 *
 * Solves: Moved out of gamepadAndPullModels.ts word for word (plan 109 lane PB), which had reached its size
 * limit and has nothing else to do with the overlay.
 *
 * Does not: Decide when the overlay shows; the Developer tab's switch does.
 */
import { textPx } from "../../styles/textPx";

/** In: nothing. Out: the overlay's CSS text, the same every time. */
export function buildDebugOverlayStylesheet(): string {
  return `        /* Opt-in ingest debug HUD (Developer → On-screen debug HUD). */
        .bonsai-scope .bonsai-debug-overlay {
          position: fixed !important;
          left: 4px !important;
          bottom: 4px !important;
          z-index: 99999 !important;
          max-width: min(96vw, 380px) !important;
          max-height: 28vh !important;
          overflow: hidden !important;
          pointer-events: none !important;
          font-family: monospace !important;
          font-size: ${textPx(9)} !important;
          line-height: 1.25 !important;
          color: rgba(167, 243, 208, 0.88) !important;
          background: rgba(0, 0, 0, 0.28) !important;
          border: 1px solid rgba(82, 216, 138, 0.22) !important;
          border-radius: 4px !important;
          padding: 4px 6px !important;
          white-space: pre-wrap !important;
          word-break: break-word !important;
          backdrop-filter: blur(2px) !important;
        }
        .bonsai-scope .bonsai-debug-overlay__header {
          color: rgba(110, 231, 183, 0.9) !important;
          margin-bottom: 2px !important;
        }
        .bonsai-scope .bonsai-debug-overlay__line {
          color: rgba(167, 243, 208, 0.82) !important;
        }
        .bonsai-scope .bonsai-debug-overlay__line--idle {
          color: rgba(148, 163, 184, 0.85) !important;
          font-style: italic !important;
        }`;
}
