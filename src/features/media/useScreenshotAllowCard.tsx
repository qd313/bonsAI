/**
 * Title: "May bonsAI see your screenshots and game logs?", in the screenshot list
 *
 * Purpose: Draws the small card where the pictures would be, while screenshots are off, and does what its presses say.
 * Allow saves the switch, then loads the pictures. Not now leaves a line that says Paste clipboard still works; the next
 * opening of the list asks again. Either way the card stays half a second, so that a second press attaches no picture,
 * then the highlight goes to the list's buttons (pressedCard.ts).
 *
 * Used for: MainTabScreenshotBrowser.tsx.
 *
 * Solves: An empty list with a message that sends the person to another tab to flip a switch.
 *
 * Does not: Answer B (the list's own B closes the list), list the pictures (useScreenshotBrowser.ts), or show under the
 * Kids lock (the list keeps the lines it had).
 *
 * Focus graph: the card is a row between the list's buttons and nothing below. Up goes to the list's first button (by
 * the buttons row's own node, which the caller puts on it: the list's node holds the card too), Down
 * and Right on Not now hold, and Left on Allow holds twice and the third goes to Steam's menu (leftEdge.ts).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Focusable } from "@decky/ui";

import { takeHolderFocus } from "../../shared/dpad/chatTranscriptNavHelpers";
import { leftAtEdge } from "../../shared/dpad/leftEdge";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { AllowCard } from "../permissions/AllowCard";
import { allowAndSave, kidsLocked, useCardHighlight } from "../permissions/pressedAllow";
import { handOnFromCard } from "../permissions/pressedCard";

/*
 * In: whether screenshots are allowed as they apply now, and what loads the list.
 * Out: whether the card is up, whether it was turned down (the list then says so), the card, and the holder for the
 * buttons row's node.
 * What can go wrong: the save after Allow. The person gets one sentence and no picture loads.
 */
export function useScreenshotAllowCard(
  allowed: boolean,
  loadRecentScreenshots: (limit?: number) => Promise<void>,
): { asking: boolean; turnedDown: boolean; card: ReactNode; buttonsNav: NavRefHolder } {
  const notNowNav = useRef<NavRefHolder["current"]>(null);
  const buttonsNav = useRef<NavRefHolder["current"]>(null);
  const [answer, setAnswer] = useState<"none" | "pressed" | "no">("none");
  const locked = kidsLocked();
  /* A pressed card stays up: the switch may already read on, and the pictures must not be there to press yet. */
  const asking = !locked && (answer === "pressed" || (answer === "none" && !allowed));
  const turnedDown = !locked && !allowed && answer === "no";
  useCardHighlight(notNowNav, asking);

  const answered = useRef(false);
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const toButtons = () => takeHolderFocus(buttonsNav);
  const leave = async (pressedAt: number, then: "none" | "no") => {
    await handOnFromCard(pressedAt, () => here.current && toButtons());
    if (!here.current) return;
    answered.current = false;
    setAnswer(then);
  };
  const notNow = () => {
    if (answered.current) return;
    answered.current = true;
    setAnswer("pressed");
    void leave(performance.now(), "no");
  };
  const allow = async () => {
    if (answered.current) return;
    answered.current = true;
    const pressedAt = performance.now();
    setAnswer("pressed");
    const saved = await allowAndSave(
      { media_library_access: true, steam_logs_read: true },
      "Screenshots and game logs are still off, so no pictures were loaded.",
    );
    if (!here.current) return;
    if (saved) void loadRecentScreenshots(24);
    await leave(pressedAt, saved ? "none" : "no");
  };

  const card = asking ? (
    <Focusable
      className="bonsai-allow-full"
      {...({
        onMoveUp: () => toButtons() || true,
        onMoveDown: () => true,
        onMoveLeft: (evt: unknown) => leftAtEdge("screenshot-allow", evt),
        onMoveRight: () => true,
      } as Record<string, unknown>)}
    >
      <AllowCard
        title="May bonsAI see your screenshots and game logs?"
        text="Then you can add a picture to your question."
        onAllow={() => void allow()}
        onNotNow={notNow}
        entryNav={notNowNav}
      />
    </Focusable>
  ) : null;

  return { asking, turnedDown, card, buttonsNav };
}
