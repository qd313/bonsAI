/**
 * Title: The Search tab
 *
 * Purpose: The tab to the left of Main with a magnifier on it: one place to find a word across the person's chats, their own notes, bonsAI's own
 * settings, the Steam settings bonsAI can open and the knowledge library's game notes. From the top: a game
 * row (All, then each game the chats mention) that narrows everything to one game, a find box with eight word
 * buttons made from the person's own questions (so the D-pad can pick a word with no typing), then either the
 * matches in five groups once a word is picked, or, before that, every note the person kept with its on/off
 * switch. A on a Steam setting opens it in Steam; A on one of bonsAI's own
 * settings goes to it (bonsaiSettingJump.ts); A on a game note reads it in its own words; A on a note flips its
 * switch; A on a chat match opens that chat on the question (useSearchJump.ts), and the "Back to where you
 * were" line over that chat brings the person back here with the ring on the same match. B anywhere on the tab
 * goes back to the tab the person came from. When the chats, the notes or the knowledge base cannot be read,
 * a line names what was not searched, with the real error and "Try again"; the settings are still found.
 * While the list of missing achievements is open (the game's name in
 * the question box opens it), the tab shows that list instead, and B goes back to the game's name.
 *
 * Used for: useSearchTabPayload.tsx, which index.tsx mounts as the first tab.
 *
 * Solves: Puts the pieces together and owns the tab's state (the typed word, the picked game, the open game
 * note), which a small store (searchTabStore.ts) also holds so a rebuilt tab comes back as it was left.
 *
 * Does not: Find or fetch anything itself (searchModel.ts, useSearchIndex.ts, useGameNotes.ts), or move the
 * ring (useSearchNav.ts).
 */
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Focusable } from "@decky/ui";
import { useQuickAccessVisible } from "@decky/api";

import { AchievementsView, type AchievementAsk } from "../achievements/AchievementsView";
import { backFromAchievements, useOpenAchievements } from "../achievements/achievementsStore";
import { matchBonsaiSettings, bonsaiSettingCrumb } from "./bonsaiSettingsIndex";
import { startBonsaiSettingJump } from "./bonsaiSettingJump";
import type { IntentPackSearchIndex } from "./intentPackSearch";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { GameNoteSheet } from "./GameNoteSheet";
import { SearchFailed } from "./SearchFailed";
import { SEARCH_FAILED_CSS } from "./searchFailedStyles";
import { SearchFindBox } from "./SearchFindBox";
import { SearchGameRow } from "./SearchGameRow";
import { loadingLine, notLoadedLine, notSearchedLine, searchingLine, shownError } from "./searchLines";
import { SearchNotesList } from "./SearchNotesList";
import { SearchResults, type ResultGroup } from "./SearchResults";
import {
  dayLabel,
  gameNoteLabel,
  matchCountLine,
  matchNotes,
  matchQuestions,
  matchSettings,
  narrowNotes,
  narrowQuestions,
  searchGames,
  searchWords,
} from "./searchModel";
import { clearSearchArrival, leaveSearchTab, peekSearchArrival } from "./searchJumpStore";
import { SEARCH_TAB_CSS } from "./searchTabStyles";
import { readSearchSaved, writeSearchSaved } from "./searchTabStore";
import type { GameNote } from "./searchTypes";
import { useGameNotes } from "./useGameNotes";
import { useSearchIndex } from "./useSearchIndex";
import { useSearchJump } from "./useSearchJump";
import { useSearchNav } from "./useSearchNav";

/** After the tab is drawn from outside (Y, or the way back), Steam may still move the ring once as the tab settles: look again after these waits. */
const ARRIVAL_CHECKS_MS = [150, 450];

/** Under this many letters a typed word searches nothing (one letter would match nearly everything). */
const MIN_WORD_LETTERS = 2;

/** What the ring goes to after the next draw: the first match, the find box, a match by its key, the open note's Close,
 * or, once a second try has answered, the first result (`retry` is the count of presses when it was asked). */
type PendingRing = "first" | "box" | "sheet" | { key: string } | { retry: number } | null;

export type SearchTabProps = {
  /** True while this is the tab showing; the lists are read when it becomes so. */
  active: boolean;
  /** True while an answer is being written; the lists are read again when it ends. */
  isAsking: boolean;
  /** The intent packs' other names for settings, as the Main tab's card used. */
  intentPackIndex: IntentPackSearchIndex;
  /** Opens a setting in Steam (the Main tab's old A on a card row). */
  onSettingClick: (settingPath: string) => void;
  /** Opens a saved chat and shows the Main tab (the plugin root's); without it a chat match does nothing. */
  onOpenChat?: (slotId: string) => Promise<unknown> | void;
  /** A press on an open row of the achievements list; without it the press does nothing. */
  onAskAchievement?: (achievement: AchievementAsk) => void;
};

/**
 * The tab: the game row, the find box with its word buttons, then the matches or the notes list, or the open
 * game note's sheet.
 *
 * In: whether it is the tab showing, whether an answer is being written, the intent packs' index and the
 * function that opens a Steam setting.
 * Out: the tab's whole body.
 * Can go wrong: a failed read of the chats or the notes leaves the last lists in place (useSearchIndex); a
 * match that arrives late (the game notes) keeps the ring wish until it appears, and gives up on "not
 * installed" or a failed call.
 *
 * 1. Holds the typed word, the picked game and the open note (and mirrors them into searchTabStore).
 * 2. Narrows the questions and notes by the game, makes the word buttons, and finds the matches in five groups.
 * 3. Names the rows top to bottom for the stops (useSearchNav), and moves the ring after a redraw that asked for it.
 */
export const SearchTab: React.FC<SearchTabProps> = ({ active, isAsking, intentPackIndex, onSettingClick, onOpenChat, onAskAchievement }) => {
  const achievements = useOpenAchievements();
  const saved = readSearchSaved();
  const [typed, setTypedState] = useState(saved.typed);
  const [game, setGameState] = useState<string | null>(saved.game);
  const [openNote, setOpenNoteState] = useState<GameNote | null>(saved.openNote);
  const index = useSearchIndex({ active, isAsking });
  const pending = useRef<PendingRing>(null);
  const rootEl = useRef<HTMLElement | null>(null);
  /* The arrival looks that are still waiting; the tab going away ends them (a look after it is gone read a document that was torn down). */
  const arrivalTimers = useRef<number[]>([]);
  useEffect(
    () => () => {
      arrivalTimers.current.forEach((id) => window.clearTimeout(id));
      arrivalTimers.current = [];
    },
    [],
  );
  /* Arriving by Y (the ring goes to the find box) or by the Back line (to the match that was pressed). */
  const arrival = useRef<PendingRing>(null);
  useLayoutEffect(() => {
    const came = peekSearchArrival();
    if (came === null) return;
    arrival.current = came === "find" ? "box" : { key: came.key };
    pending.current = arrival.current;
  }, []);

  /* Another word or game is another search: a second try's wish to move the ring is over. */
  const dropRetry = useCallback(() => {
    const goal = pending.current;
    if (typeof goal === "object" && goal !== null && "retry" in goal) pending.current = null;
  }, []);
  const setTyped = useCallback((next: string) => {
    dropRetry();
    writeSearchSaved({ typed: next });
    setTypedState(next);
  }, [dropRetry]);
  const setGame = useCallback((next: string | null) => {
    dropRetry();
    writeSearchSaved({ game: next });
    setGameState(next);
  }, [dropRetry]);

  const word = typed.trim();
  const searching = word.length >= MIN_WORD_LETTERS;
  const narrowedQuestions = useMemo(() => narrowQuestions(index.questions, game), [index.questions, game]);
  const games = useMemo(() => searchGames(index.questions), [index.questions]);
  const words = useMemo(() => searchWords(narrowedQuestions.map((q) => q.text)), [narrowedQuestions]);
  const library = useGameNotes(searching ? word : "", game);
  const gameNotes = library.result;
  const { notes, toggleNote } = index;
  const jumpTo = useSearchJump({ word, game, onOpenChat });

  /** The matches, in the groups' fixed order (chats, notes, bonsAI settings, Steam settings, game notes); a group with no match is left out. */
  const groups = useMemo<ResultGroup[]>(() => {
    if (!searching) return [];
    let at = 0;
    const next = (): string => `r${at++}`;
    const out: ResultGroup[] = [];
    const chats = matchQuestions(narrowedQuestions, word);
    if (chats.length > 0) {
      out.push({
        id: "chats",
        label: "Your chats",
        rows: chats.map((q) => {
          const key = `chat:${q.slotId}:${q.turnId}`;
          return {
            key,
            rowName: next(),
            title: q.text,
            lit: true,
            sub: [q.chatLabel, dayLabel(q.createdAt)].filter(Boolean).join(" · "),
            press: () => jumpTo(q, key),
          };
        }),
      });
    }
    const kept = matchNotes(narrowNotes(notes, game), word);
    if (kept.length > 0) {
      out.push({
        id: "notes",
        label: "Your notes",
        rows: kept.map((n) => ({
          key: `note:${n.id}`,
          rowName: next(),
          title: n.text,
          lit: true,
          sub: `Your note · ${n.game_title || "every game"}`,
          on: n.on,
          press: () => toggleNote(n.id),
        })),
      });
    }
    const own = matchBonsaiSettings(word);
    if (own.length > 0) {
      out.push({
        id: "bonsai",
        label: "bonsAI settings",
        rows: own.map((e) => {
          const key = `bonsai:${e.label}`;
          return {
            key,
            rowName: next(),
            title: e.label,
            lit: true,
            sub: bonsaiSettingCrumb(e),
            press: () => startBonsaiSettingJump(e, { word, game, matchKey: key }),
          };
        }),
      });
    }
    const settings = matchSettings(word, intentPackIndex);
    if (settings.length > 0) {
      out.push({
        id: "settings",
        label: "Settings",
        rows: settings.map((s) => ({
          key: `setting:${s.path}`,
          rowName: next(),
          title: s.title,
          lit: true,
          sub: s.qam ? `(${s.breadcrumb})` : s.breadcrumb,
          qam: s.qam,
          press: () => onSettingClick(s.path),
        })),
      });
    }
    if (gameNotes?.installed && gameNotes.notes.length > 0) {
      out.push({
        id: "game",
        label: "Game and help notes",
        rows: gameNotes.notes.map((n) => {
          const label = gameNoteLabel(n);
          const key = `game:${n.name}|${n.game_title}`;
          return {
            key,
            rowName: next(),
            title: label.title,
            lit: !label.hidden,
            sub: label.snippet,
            press: () => {
              writeSearchSaved({ openNote: n, returnKey: key });
              pending.current = "sheet";
              setOpenNoteState(n);
            },
          };
        }),
      });
    }
    return out;
  }, [searching, word, narrowedQuestions, notes, toggleNote, game, intentPackIndex, onSettingClick, gameNotes, jumpTo]);

  /* Something that is searched has not answered yet: nothing may be called empty. */
  const busy = !index.chatsLoaded || !index.notesLoaded || (searching && gameNotes === null && !library.error);
  const unread = { chats: index.chatsError !== "", notes: index.notesError !== "", library: library.error !== "" };
  const realError = busy ? "" : index.chatsError || index.notesError || library.error;

  const shownNotes = useMemo(() => narrowNotes(notes, game), [notes, game]);
  const resultRowNames = groups.flatMap((g) => g.rows.map((r) => r.rowName));
  const rowOrder = useMemo(() => {
    if (openNote) return ["sheet-close", "sheet-text"];
    const top = ["games", "find", "w0", "w1"];
    return searching ? [...top, "clear", "again", ...resultRowNames] : [...top, "again", ...shownNotes.map((_, i) => `n${i}`)];
  }, [openNote, searching, resultRowNames, shownNotes]);
  /* The find box spans its row, so its x names no stop: Up from it lands on the picked game (All when none),
     Down from it on the first word. */
  const pickedGameCol = game === null ? 0 : 1 + games.findIndex((g) => g.toLowerCase() === game.toLowerCase());
  const nav = useSearchNav(rowOrder, (from, to) => (from !== "find" ? null : to === "games" ? Math.max(pickedGameCol, 0) : 0));

  /* After a draw that was asked to move the ring: the target exists now, so the transfer finds it. */
  useLayoutEffect(() => {
    const goal = pending.current;
    if (goal === null) return;
    if (typeof goal === "object" && "retry" in goal) {
      if (busy) return;
      pending.current = null;
      /* The person moved the ring while it ran: it stays theirs. */
      if (nav.moves() !== goal.retry) return;
      if (realError) nav.focusStop("again", 0);
      else if (searching) {
        if (resultRowNames.length > 0) nav.focusStop(resultRowNames[0]!, 0);
      } else nav.focusStop(shownNotes.length > 0 ? "n0" : words.length > 0 ? "w0" : "find", 0);
      return;
    }
    if (typeof goal === "object") {
      const row = groups.flatMap((g) => g.rows).find((r) => r.key === goal.key);
      /* A game note's row arrives with the library's answer, a chat match with the chats' list: keep the wish until it has. */
      if (!row && searching && busy) return;
      pending.current = null;
      nav.focusStop(row?.rowName ?? "find", 0);
      checkArrival(() => nav.focusStop(row?.rowName ?? "find", 0));
      return;
    }
    pending.current = null;
    if (goal === "sheet") nav.focusStop("sheet-close", 0);
    else if (goal === "box") {
      nav.focusStop("find", 0);
      checkArrival(() => nav.focusStop("find", 0));
    } else if (resultRowNames.length > 0) nav.focusStop(resultRowNames[0]!, 0);
  });

  /* Only for an arrival from outside the tab (Y, the Back line): once, look again whether the ring is still on the tab. */
  function checkArrival(again: () => void): void {
    if (arrival.current === null) return;
    arrival.current = null;
    clearSearchArrival();
    ARRIVAL_CHECKS_MS.forEach((ms) =>
      arrivalTimers.current.push(
        window.setTimeout(() => {
          const owner = uiGamepadFocusElement();
          if (rootEl.current?.isConnected && !(owner && rootEl.current.contains(owner))) again();
        }, ms),
      ),
    );
  }

  const pickWord = useCallback(
    (next: string) => {
      /* The lit word (SearchFindBox lights it the same way) draws nothing new: a wish made here would wait and move the ring at the next, unrelated change. */
      if (next === typed.trim().toLowerCase()) return;
      pending.current = "first";
      setTyped(next);
    },
    [setTyped, typed],
  );
  const clear = useCallback(() => {
    pending.current = "box";
    setTyped("");
  }, [setTyped]);
  /* Try again, and the panel coming back to a failed read. The button goes away while it asks: a ring on it first
     moves up to a stop that stays (Clear; before a word, the first word or else the picked game). */
  const tryAgain = () => {
    if (nav.isOn("again", 0)) {
      if (searching) nav.focusStop("clear", 0);
      else if (words.length > 0) nav.focusStop("w0", 0);
      else nav.focusStop("games", Math.max(pickedGameCol, 0));
      pending.current = { retry: nav.moves() };
    }
    index.retry();
    library.retry();
  };

  /* The tab can stay built while Quick Access is closed or another tab shows: coming back to a failed read asks
     again, so no old error stays. (On the tab's own return the lists are read anyway, by useSearchIndex.) */
  const shown = useQuickAccessVisible();
  const before = useRef({ active, shown });
  useEffect(() => {
    const opened = shown && !before.current.shown;
    const returned = active && !before.current.active;
    before.current = { active, shown };
    if (opened && active) tryAgain();
    else if (returned) library.retry();
  });
  const closeNote = useCallback(() => {
    const back = readSearchSaved().returnKey;
    writeSearchSaved({ openNote: null, returnKey: null });
    pending.current = back ? { key: back } : "box";
    setOpenNoteState(null);
  }, []);

  /* B anywhere on the tab goes back to the tab the person came from (Main when unknown). The mere presence of this
     handler keeps B from closing Quick Access; a stop with a B of its own (the open note's) answers first. */
  const leave = useCallback((evt?: unknown) => {
    (evt as { preventDefault?: () => void } | undefined)?.preventDefault?.();
    if (achievements) backFromAchievements();
    else leaveSearchTab();
    return true;
  }, [achievements]);

  return (
    <Focusable
      className="bonsai-search"
      data-bonsai-search-tab="true"
      ref={(el: HTMLElement | null) => {
        rootEl.current = el;
      }}
      {...({ onCancelButton: leave } as Record<string, unknown>)}
    >
      <style>{SEARCH_TAB_CSS + SEARCH_FAILED_CSS}</style>
      {achievements ? null : <div className="bonsai-search__title">Search</div>}
      {achievements ? (
        <AchievementsView key={achievements.appId} opened={achievements} onAsk={onAskAchievement} />
      ) : openNote ? (
        <GameNoteSheet nav={nav} note={openNote} onClose={closeNote} />
      ) : (
        <>
          <SearchGameRow nav={nav} games={games} game={game} onPick={setGame} />
          <SearchFindBox
            nav={nav}
            value={typed}
            onType={setTyped}
            onPickWord={pickWord}
            words={words}
          />
          {searching ? (
            <SearchResults
              nav={nav}
              word={word}
              groups={groups}
              line={
                busy
                  ? searchingLine(resultRowNames.length)
                  : realError
                    ? notSearchedLine(unread, resultRowNames.length, gameNotes?.installed === true)
                    : matchCountLine(resultRowNames.length, word)
              }
              failed={realError ? <SearchFailed nav={nav} error={shownError(realError)} onRetry={tryAgain} /> : null}
              onClear={clear}
            />
          ) : (
            <>
              <p className="bonsai-search__hint">
                One box for your chats, the settings bonsAI can open, your own notes and the knowledge base. Pick a word, or a game first.
              </p>
              {busy ? (
                <p className="bonsai-search__hint">{loadingLine(!index.chatsLoaded, !index.notesLoaded)}</p>
              ) : realError ? (
                <SearchFailed nav={nav} line={notLoadedLine(unread.chats, unread.notes)} error={shownError(realError)} onRetry={tryAgain} />
              ) : null}
              {index.notesLoaded && !unread.notes ? (
                <SearchNotesList nav={nav} notes={shownNotes} onCount={notes.filter((n) => n.on).length} onToggle={toggleNote} />
              ) : null}
            </>
          )}
        </>
      )}
    </Focusable>
  );
};
