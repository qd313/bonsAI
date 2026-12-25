/**
 * Title: "May bonsAI see your screenshots and game logs?", in the screenshot list
 *
 * Purpose: Draws the small card where the pictures would be, while screenshots are off, and does what its presses say.
 * Allow saves the switch, then loads the pictures. Not now leaves a line that says Paste clipboard still works; the next
 * opening of the list asks again.
 *
 * Used for: MainTabScreenshotBrowser.tsx.
 *
 * Solves: An empty list with a message that sends the person to another tab to flip a switch.
 *
 * Does not: Answer B (the list's own B closes the list), list the pictures (useScreenshotBrowser.ts), or show under the
 * Kids lock (the list keeps the lines it had).
 *
 * Focus graph: the card is a row between the list's buttons and nothing below. Up goes to the list's first button, Down
 * and Right on Not now hold, and Left on Allow holds twice and the third goes to Steam's menu (leftEdge.ts).
 */
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Focusable } from "@decky/ui";

import { leftAtEdge } from "../../shared/dpad/leftEdge";
import { takeNavFocus, type NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { AllowCard } from "../permissions/AllowCard";
import { allowAndSave, kidsLocked, useCardHighlight } from "../permissions/pressedAllow";

/*
 * In: whether screenshots are allowed as they apply now, and what loads the list.
 * Out: whether the card is up, whether it was turned down (the list then says so), and the card.
 * What can go wrong: the save after Allow. The person gets one sentence and no picture loads.
 */
export function useScreenshotAllowCard(
  allowed: boolean,
  loadRecentScreenshots: (limit?: number) => Promise<void>,
): { asking: boolean; turnedDown: boolean; card: ReactNode } {
  const notNowNav = useRef<NavRefHolder["current"]>(null);
  const [answer, setAnswer] = useState<"none" | "saving" | "no">("none");
  const locked = kidsLocked();
  /* The card stays up while the save is on its way: the switch already reads on by then. */
  const asking = !locked && (answer === "saving" || (answer === "none" && !allowed));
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

  const notNow = () => {
    if (answered.current) return;
    answered.current = true;
    setAnswer("no");
  };
  const allow = async () => {
    if (answered.current) return;
    answered.current = true;
    setAnswer("saving");
    const saved = await allowAndSave(
      { media_library_access: true, steam_logs_read: true },
      "Screenshots and game logs are still off, so no pictures were loaded.",
    );
    if (!here.current) return;
    answered.current = false;
    setAnswer(saved ? "none" : "no");
    if (saved) void loadRecentScreenshots(24);
  };

  const card = asking ? (
    <Focusable
      className="bonsai-allow-full"
      {...({
        onMoveUp: () => takeNavFocus("screenshot-browser") || true,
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

  return { asking, turnedDown, card };
}
