/**
 * Title: What draws the About tab
 *
 * Purpose: Runs while a person has the About tab open. It builds that
 * screen: the project's links (its code, its issue tracker, and the
 * upstream Ollama project it depends on) and the reply-language picker,
 * and it only rebuilds the screen when something on it actually changes.
 *
 * Used for: The tab bar's always-present About tab.
 *
 * How it works: the reply-language list is Steam's own, and closing it makes Decky throw the whole screen
 * away and build a new one. What makes a pick survive that is in about/useReplyLanguagePick.ts, which About
 * inside Settings uses too.
 *
 * Solves: Keeps the three fixed project links defined in one place
 * instead of scattered through the main plugin screen's own code.
 *
 * Does not: Own which reply language is chosen — the caller supplies both
 * the current choice and what happens when it changes.
 */
import React, { useCallback, useMemo, useRef } from "react";

import { AboutTab } from "../../about/AboutTab";
import { GITHUB_ISSUES_URL, OLLAMA_UPSTREAM_REPO_URL } from "../../../shared/storageKeys";
import { useReplyLanguagePick } from "../../about/useReplyLanguagePick";

const GITHUB_REPO_URL = GITHUB_ISSUES_URL.replace(/\/issues$/, "");

type AboutTabProps = React.ComponentProps<typeof AboutTab>;

export type UseAboutTabPayloadArgs = Omit<
  AboutTabProps,
  "githubRepoUrl" | "ollamaRepoUrl" | "githubIssuesUrl"
>;

/**
 * In: the reply-language value and its setter, the call that takes the note of the screen when Steam's
 * list opens, plus a couple of display strings for the language picker.
 * Out: the finished About tab element, rebuilt only when one of those
 * values changes.
 * Can go wrong: a pick that arrives after the screen was rebuilt still reaches the file and the waiting
 * note, but cannot change the new screen's own state; the new screen picks it up from the note.
 */
export function useAboutTabPayload({
  replyLanguage,
  onReplyLanguageChange,
  onReplyLanguageMenuOpened,
  effectiveLang,
  steamClientLanguageLabel,
  t,
}: UseAboutTabPayloadArgs): React.ReactElement {
  // The shell's note-taking call changes as the screen changes; kept in a ref so the tab is not rebuilt for it.
  const menuOpenedRef = useRef(onReplyLanguageMenuOpened);
  menuOpenedRef.current = onReplyLanguageMenuOpened;
  const handleMenuOpened = useCallback(() => {
    menuOpenedRef.current?.();
  }, []);
  const handlePick = useReplyLanguagePick(onReplyLanguageChange);
  return useMemo(
    () => (
      <AboutTab
        githubRepoUrl={GITHUB_REPO_URL}
        ollamaRepoUrl={OLLAMA_UPSTREAM_REPO_URL}
        githubIssuesUrl={GITHUB_ISSUES_URL}
        replyLanguage={replyLanguage}
        onReplyLanguageChange={handlePick}
        onReplyLanguageMenuOpened={handleMenuOpened}
        effectiveLang={effectiveLang}
        steamClientLanguageLabel={steamClientLanguageLabel}
        t={t}
      />
    ),
    [replyLanguage, handlePick, handleMenuOpened, effectiveLang, steamClientLanguageLabel, t]
  );
}
