/**
 * Title: Up and Down handlers for the Session tab's Sum up stops
 *
 * Purpose: The one set of Up/Down handlers every stop in the Sum up section shares: the button, the
 * summary card and the title offer's two buttons.
 *
 * Used for: SessionSumUpSection.tsx and SessionTitleOffer.tsx. The Left and Right of the box's plain stops are here too, for
 * SessionSumUpSection.tsx and SessionContextStrip.tsx.
 *
 * Solves: On the Deck Steam calls a Focusable's `onMoveUp` / `onMoveDown`; the `onButtonDown` twin
 * only covers presses tests and desktop keyboards deliver, and it ignores a press unless this
 * stop really holds Steam's ring, so a press that belongs to another stop is never taken twice.
 *
 * Does not: Move anything itself. The two callbacks decide where the ring goes and say whether the
 * press was theirs (false leaves it to Steam's own navigation).
 */
import { isDeckDirectionDownEvent, isDeckDirectionUpEvent } from "../../../shared/dpad/focusNavigation";
import { leftAtEdge } from "../../../shared/dpad/leftEdge";
import { elementHasGamepadFocus } from "../../../shared/dpad/uiDocument";

/**
 * The sides of Sum up, of its card and of a question of the Session box: nothing lies beside them. The first and second
 * Left in a row hold and the third goes to Steam's menu (leftEdge.ts), where one Left used to leave bonsAI at once. Right
 * always holds: unclaimed it is Steam's, and Steam may take it out of the plugin.
 */
export const sidesOfSessionStop: Record<string, unknown> = {
  onMoveLeft: (evt?: unknown): boolean => leftAtEdge("session-panel", evt),
  onMoveRight: () => true,
};

export function directionHandlers(
  el: () => HTMLElement | null,
  onUp: () => boolean,
  onDown: () => boolean,
): Record<string, unknown> {
  return {
    onMoveUp: () => onUp(),
    onMoveDown: () => onDown(),
    onButtonDown: (evt: unknown) => {
      const self = el();
      if (self && !elementHasGamepadFocus(self)) return false;
      if (isDeckDirectionUpEvent(evt)) return onUp();
      if (isDeckDirectionDownEvent(evt)) return onDown();
      return false;
    },
  };
}
