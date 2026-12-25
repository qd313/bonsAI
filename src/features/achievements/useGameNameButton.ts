/**
 * Title: What turns the game's name into a button
 *
 * Purpose: For the game the question box names: how many of its achievements are still missing, and what a press
 * on the name opens. Nothing while there is no game or nothing missing.
 *
 * Used for: MainTab.tsx, which hands it to the question box.
 *
 * Solves: Joins the achievements store to the question box's name without either one knowing the other. The game's
 * name can arrive after its number, so the list's heading falls back to the name Steam gives the running game.
 *
 * Does not: Draw the button or the list, or decide which game is running.
 */
import { Router } from "@decky/ui";

import type { AskStripGameButton } from "../ask/bar/AskStripGameTag";
import type { OllamaContextUi } from "../../types/bonsaiUi";
import { openAchievements, useGameAchievements } from "./achievementsStore";

/**
 * In: the game context the question box is handed, and "Hide spoilers until I tap" (on unless false).
 * Out: the button's count and press, or undefined for plain words.
 */
export function useGameNameButton(context: OllamaContextUi | undefined, hideSpoilers: boolean | undefined): AskStripGameButton | undefined {
  const appId = context?.app_context === "active" ? context.app_id.trim() : "";
  const { missing } = useGameAchievements(appId);
  if (!appId || missing === 0) return undefined;
  const onOpen = () => {
    const running = Router.MainRunningApp;
    const steamName = running?.appid?.toString() === appId ? running.display_name : "";
    openAchievements(appId, context?.app_name?.trim() || steamName || "", { hideSpoilers });
  };
  return { missing, onOpen };
}
