/**
 * Title: The proper names of the shared tips' topics
 *
 * Purpose: A shared tip has no title of its own, only the topic word the library files it under ("desktop_mode").
 * These are the names a person reads for those words.
 * Used for: the "From the notes" block (buildKbNotesBlockElement.tsx) and the credit list in Show details
 * (contextChipsFromSnapshot.ts).
 * Solves: "Desktop_mode" and "Steam_input" printed with their underscores.
 * Does not: Rename anything stored. The library, saved chats and "mark as wrong" keep the topic word.
 */
const TIP_PROPER_NAMES: Record<string, string> = {
  anticheat: "Anti-cheat",
  audio: "Audio",
  bpm: "Big Picture mode",
  controller: "Controller",
  crash: "Crash",
  deck: "Deck",
  desktop_mode: "Desktop mode",
  display: "Display",
  emudeck: "EmuDeck",
  fex: "FEX",
  gamescope: "Gamescope",
  gaming_mode: "Gaming mode",
  gyro: "Gyro",
  linux: "Linux",
  mods: "Mods",
  network: "Network",
  performance: "Performance",
  proton: "Proton",
  shader: "Shader",
  steam_frame: "Steam Frame",
  steam_input: "Steam Input",
  steam_machine: "Steam Machine",
  steamvr: "SteamVR",
  storage: "Storage",
  streaming: "Streaming",
  updates: "Updates",
  windows_steam: "Steam on Windows",
  wine: "Wine",
};

/** The proper name for a topic word, or undefined for any other name. */
export function tipProperName(name: string): string | undefined {
  return Object.prototype.hasOwnProperty.call(TIP_PROPER_NAMES, name) ? TIP_PROPER_NAMES[name] : undefined;
}
