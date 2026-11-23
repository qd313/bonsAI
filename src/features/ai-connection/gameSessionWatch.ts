/**
 * Title: Telling the back end when a game starts or ends
 *
 * Purpose: Steam announces every game start and end. This file listens for those notices for as long
 * as the plugin is loaded (not only while the panel is open) and passes each one to the back end,
 * which lets go of the Deck's own AI when a game starts so the game gets its memory back.
 *
 * Used for: `src/index.tsx` starts it when the plugin loads and stops it when the plugin unloads. The
 * back end's side is `note_ollama_game_session` in main.py (py_modules/backend/ollama/ollama_game_unload.py).
 *
 * Solves: The plugin only learned a game was running when a question was asked, so an AI loaded
 * before the game kept its long hold in memory (about 5.9 GB) while the game ran. Measured on the
 * Deck on 2026-11-23 (row P108B-S0-NOTICE): this notice fires with the panel closed, about one
 * second after Play is pressed, and carries the game's own id.
 *
 * Does not: toast, retry, or send anything when the watch starts. A failed call is dropped with a
 * debug line. With no such Steam function it does nothing at all. It never decides what to unload.
 *
 * Gotchas:
 *   - Steam can still name the game as running for a moment after its end notice, so an end waits
 *     one second before it asks Steam whether any game is left.
 *   - Stopping the watch also cancels an end that is still waiting, so nothing is sent afterwards.
 */
import { Router } from "@decky/ui";

import { callDeckyWithTimeout } from "../../shared/deckyCall";

/** How long an end notice waits before asking Steam whether any game is still running. */
const GAME_END_SETTLE_MS = 1000;

type AppLifetimeNotice = { unAppID?: number; bRunning?: boolean };

type Unregisterable = { unregister?: () => void };

type GameSessionsApi = {
  RegisterForAppLifetimeNotifications: (cb: (notice: AppLifetimeNotice) => void) => Unregisterable | undefined;
};

function getGameSessionsApi(): GameSessionsApi | undefined {
  const steam = (globalThis as { SteamClient?: { GameSessions?: GameSessionsApi } }).SteamClient;
  const sessions = steam?.GameSessions;
  if (!sessions || typeof sessions.RegisterForAppLifetimeNotifications !== "function") return undefined;
  return sessions;
}

function anyGameStillRunning(): boolean {
  return Boolean(Router.MainRunningApp?.appid);
}

function sendToBackEnd(appId: string, running: boolean, anyGameRunning: boolean): void {
  const dropped = (e: unknown) => console.debug("[bonsAI] game notice not delivered", e);
  try {
    void callDeckyWithTimeout("note_ollama_game_session", [appId, running, anyGameRunning]).catch(dropped);
  } catch (e) {
    dropped(e);
  }
}

/** Start listening. Returns the function that stops it (a no-op when Steam has nothing to listen to). */
export function startGameSessionWatch(): () => void {
  const api = getGameSessionsApi();
  if (!api) return () => {};

  let stopped = false;
  const waiting = new Set<number>();

  const onNotice = (notice: AppLifetimeNotice): void => {
    if (stopped) return;
    const appId = String(notice?.unAppID ?? "");
    if (notice?.bRunning === true) {
      sendToBackEnd(appId, true, true);
      return;
    }
    const timer = window.setTimeout(() => {
      waiting.delete(timer);
      if (!stopped) sendToBackEnd(appId, false, anyGameStillRunning());
    }, GAME_END_SETTLE_MS);
    waiting.add(timer);
  };

  let registration: Unregisterable | undefined;
  try {
    registration = api.RegisterForAppLifetimeNotifications(onNotice);
  } catch (e) {
    console.debug("[bonsAI] could not listen for game notices", e);
    return () => {};
  }

  return () => {
    if (stopped) return;
    stopped = true;
    for (const timer of waiting) window.clearTimeout(timer);
    waiting.clear();
    try {
      registration?.unregister?.();
    } catch (e) {
      console.debug("[bonsAI] could not stop listening for game notices", e);
    }
  };
}
