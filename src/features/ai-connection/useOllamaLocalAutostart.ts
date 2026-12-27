/**
 * Title: The "Start the AI with the Deck" startup entry
 *
 * Purpose: Reads and flips the per-user Deck startup entry that starts the
 * local AI (and the note-searching part) when the Deck itself starts, so
 * questions come back sooner without a manual step each boot.
 *
 * Used for: OllamaWhereAiRunsSection's "Start the AI with the Deck" toggle.
 *
 * Solves: Keeps the panel's own file shorter by moving one self-contained
 * concern — reading the real state on mount and applying a flip — out on
 * its own, since nothing else in the panel reads or writes this state.
 *
 * Does not: Own the toggle's checked value, the saved setting
 * (`ollamaLocalAutostart`), or the `autostartStatus`/`autostartBusy` state
 * itself — those stay in the panel (the panel shows them in its own
 * JSX) and are handed in here as setters, so this hook makes exactly three
 * hook calls at its spot in the panel; the two useState calls for that
 * state are made by the panel itself.
 *
 * Does not: touch the "Run the AI on this Deck" toggle or the local-install
 * flow next to it.
 *
 * Caution: OllamaWhereAiRunsSection calls this hook last, with nothing after
 * it but the JSX return. Keep that slot in the hook call order.
 */
import { useCallback, useEffect } from "react";
import { toaster } from "@decky/api";
import { callDeckyWithTimeout, DECKY_RPC_TIMEOUT_MS } from "../../shared/deckyCall";
import { toastFailure } from "../../shared/failureToast";
import type { OllamaLocalAutostartStatus } from "./OllamaWhereAiRunsSection.types";

/**
 * Refresh on mount, then apply a flip. Every hook below must keep its position — React
 * matches hooks by the order they run in.
 */
export function useOllamaLocalAutostart({
  setAutostartStatus,
  setAutostartBusy,
  setOllamaLocalAutostart,
}: {
  setAutostartStatus: (v: OllamaLocalAutostartStatus | null) => void;
  setAutostartBusy: (v: boolean) => void;
  setOllamaLocalAutostart: (v: boolean) => void;
}) {
  const refreshAutostartStatus = useCallback(() => {
    callDeckyWithTimeout<[], OllamaLocalAutostartStatus>(
      "get_ollama_local_autostart_status",
      [],
      DECKY_RPC_TIMEOUT_MS
    )
      .then(setAutostartStatus)
      .catch(() => {
        // Best-effort: the toggle itself still reflects the saved setting either way.
      });
  }, []);

  // Mount-once: shows the real state (installed/enabled/running) under the toggle without
  // waiting for the person to flip it first.
  useEffect(() => {
    refreshAutostartStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- intentional one-shot on section mount
  }, []);

  const handleToggleAutostart = useCallback(
    (next: boolean) => {
      setOllamaLocalAutostart(next);
      setAutostartBusy(true);
      const notChanged = "The startup setting did not change";
      callDeckyWithTimeout<[boolean], { ok?: boolean; changed?: boolean; message?: string; reason?: string; error?: string }>(
        "apply_ollama_local_autostart",
        [next],
        DECKY_RPC_TIMEOUT_MS
      )
        .then((out) => {
          if (out?.ok === false && out.error) return toastFailure(notChanged, out.error, 6000);
          toaster.toast({
            title: next ? "Start the AI with the Deck" : "Startup entry turned off",
            body: out?.message ?? out?.reason ?? "Done.",
            duration: 5000,
          });
        })
        .catch((e: unknown) => toastFailure(notChanged, e, 6000))
        .finally(() => {
          setAutostartBusy(false);
          refreshAutostartStatus();
        });
    },
    [refreshAutostartStatus, setOllamaLocalAutostart]
  );

  return { handleToggleAutostart, refreshAutostartStatus };
}
