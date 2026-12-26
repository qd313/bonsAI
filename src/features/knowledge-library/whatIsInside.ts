/**
 * Title: What the installed knowledge base holds, as one line
 * Purpose: The gray line under "Installed — version X": how many games have notes, and that there are also tips
 *   for Steam, Linux and Proton.
 * Used for: KnowledgeBaseSection.tsx, only while a knowledge base is installed.
 * Solves: without the second half the count reads as if the knowledge base were about games alone, while about
 *   one entry in six is a tip that belongs to no game.
 * Does not: count anything (the back end's status sends `game_count`) or decide whether the line is drawn.
 */
export function whatIsInside(gameCount: number | undefined): string {
  const games =
    typeof gameCount === "number" && gameCount > 0 ? `${gameCount} ${gameCount === 1 ? "game" : "games"}` : "games";
  return `Notes on ${games}, and tips for Steam, Linux and Proton.`;
}
