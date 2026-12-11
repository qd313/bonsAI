/**
 * Title: Catching screen crashes before they take the plugin down
 *
 * Purpose: When something on screen throws an error the plugin was not
 * expecting to handle, this file catches it — both an outright crash and a
 * promise that failed with nobody watching for it — and keeps a running
 * list so the Debug tab can show what went wrong. If the person has turned
 * on the optional desktop log, it writes each one there too.
 *
 * Used for: index.tsx, which sets this listening up once, for as long as
 * the plugin is open.
 *
 * Solves: Without this, an error on screen could go unnoticed — nothing
 * else in the plugin watches for these two kinds of failure — and there
 * would be nowhere to look afterward to find out what happened.
 *
 * Does not: Catch anything that goes wrong on the back end (the Python side
 * that actually talks to the AI and to Steam). Those errors are collected
 * separately — see the Developer tab's own log tail.
 */
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { appendAppDesktopLogWithPrefs, type AppDesktopLogPrefs } from "./appDesktopLog";

/**
 * Feeds the Debug tab with uncaught errors without crashing the plugin shell.
 * Decky keeps the panel mounted across tab switches, so listeners stay global for the plugin lifetime.
 */
export function useCapturedFrontendErrors(
  appLogPrefs?: AppDesktopLogPrefs | null
): [string[], Dispatch<SetStateAction<string[]>>] {
  const [capturedErrors, setCapturedErrors] = useState<string[]>([]);
  const appLogPrefsRef = useRef(appLogPrefs);
  useEffect(() => {
    appLogPrefsRef.current = appLogPrefs ?? null;
  }, [appLogPrefs]);

  useEffect(() => {
    const onErr = (e: Event) => {
      const errEvent = e as ErrorEvent;
      /* The browser's "ResizeObserver loop completed with undelivered notifications" (older builds:
         "... loop limit exceeded") arrives as an ErrorEvent with no error object. It only says a size
         watcher's change was put off to the next frame; it is not a crash, and Steam's shared page
         raises it from screens that are not ours. Counting it put a red entry and a "Clear" stop on
         the Developer tab. A real error carries an error object and is still counted. */
      if (!errEvent?.error && typeof errEvent?.message === "string" && errEvent.message.startsWith("ResizeObserver loop")) {
        const noticePrefs = appLogPrefsRef.current;
        if (noticePrefs) {
          appendAppDesktopLogWithPrefs(noticePrefs, "verbose", "frontend.notice", "resize loop notice", {
            message_len: errEvent.message.length,
          });
        }
        return;
      }
      const msg = errEvent?.error?.stack ?? errEvent?.error?.message ?? errEvent?.message ?? String(e);
      setCapturedErrors((p) => [msg, ...p]);
      const prefs = appLogPrefsRef.current;
      if (prefs) {
        appendAppDesktopLogWithPrefs(prefs, "verbose", "frontend.error", "uncaught error", {
          message_len: msg.length,
        });
      }
      try {
        console.error("GLOBAL ERROR", e);
      } catch {
        /* ignore */
      }
    };

    const onRejection = (e: PromiseRejectionEvent) => {
      const reason = e?.reason ?? e;
      const msg = reason?.stack ?? reason?.message ?? String(reason);
      setCapturedErrors((p) => ["(unhandledrejection) " + msg, ...p]);
      const prefs = appLogPrefsRef.current;
      if (prefs) {
        appendAppDesktopLogWithPrefs(prefs, "verbose", "frontend.error", "unhandled rejection", {
          message_len: msg.length,
        });
      }
      try {
        console.error("UNHANDLED REJECTION", e);
      } catch {
        /* ignore */
      }
    };

    window.addEventListener("error", onErr);
    window.addEventListener("unhandledrejection", onRejection);
    return () => {
      window.removeEventListener("error", onErr);
      window.removeEventListener("unhandledrejection", onRejection);
    };
  }, []);

  return [capturedErrors, setCapturedErrors];
}
