/**
 * Title: The list of the achievements still missing
 *
 * Purpose: What the Search tab shows once the game's name in the question box is pressed: the game and how many
 * are missing, then one row each with its picture, its name, Steam's own words and how far along it is or how many
 * players have it. The hidden ones sit under one line that opens to covered rows, each uncovered by its own press.
 *
 * Used for: SearchTab.tsx, in place of the tab's own things while the list is open.
 *
 * Solves: Steam hands over the names and words of hidden achievements too, so they are left out of the page
 * altogether until a press. With "Hide spoilers until I tap" off there is nothing to cover and they are listed
 * with the rest.
 *
 * The rows keep the order the list opened with: a later read may bring the shares of players that were missing,
 * and rows must not jump under the ring.
 *
 * Does not: Read Steam or remember whether the list is open (achievementsStore.ts), answer B (the tab does), or ask
 * the AI anything: a press on an open row only tells whoever was handed in. Nothing uncovered is remembered; the
 * next visit is covered again.
 *
 * How it works: each row is a Search tab stop of its own (useSearchNav), one to a row, so Up, Down, Left, Right and
 * the way up to the tab bar are the tab's own. When the list first draws, the ring goes to its first row, and is
 * sent there once more if Steam's own tab switch carried it off.
 */
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";

import { internetDownloadsSwitchState } from "../downloads/downloadNotice";
import { SearchStop } from "../search-tab/SearchStop";
import { useSearchNav, type SearchStopProps } from "../search-tab/useSearchNav";
import { uiGamepadFocusElement } from "../../shared/dpad/uiDocument";
import { useGameAchievements, type OpenAchievements } from "./achievementsStore";
import { steamPictureAddress, type Achievement } from "./steamAchievements";

/** What a press on an open row hands over. */
export type AchievementAsk = { name: string; description: string };

/** After the list is drawn, Steam may still move the ring once as the tab settles: look again after these waits. */
const ARRIVAL_CHECKS_MS = [150, 450];

const ROW_CLASS = "bonsai-search__stop bonsai-search__ach";
const HIDDEN_CLASS = `${ROW_CLASS} bonsai-search__ach--hid`;

/** The right-hand column: how far along where Steam counts it and it is begun, else the share of players. */
function rightWords(a: Achievement): string {
  if (a.progress && a.progress.done > 0) return `${Math.round(a.progress.done)} of ${Math.round(a.progress.total)}`;
  return a.share > 0 ? `${Math.round(a.share) || "<1"}%` : "";
}

/** A plain trophy, drawn in the text's own colour, for a row whose picture is not loaded. */
function TrophyGlyph(): React.ReactElement {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M7 4h10v5a5 5 0 0 1-10 0z" />
      <path d="M7 6H4v1a3.5 3.5 0 0 0 3.5 3.5M17 6h3v1a3.5 3.5 0 0 1-3.5 3.5M12 14v4M8 20h8" />
    </svg>
  );
}

function Picture({ address }: { address: string }): React.ReactElement {
  const [broken, setBroken] = useState(false);
  const src = internetDownloadsSwitchState().on ? steamPictureAddress(address) : null;
  return (
    <i aria-hidden="true">{src && !broken ? <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} /> : <TrophyGlyph />}</i>
  );
}

/* One component for both looks, so uncovering a row keeps the very control the ring is on. A covered row holds
   nothing of the achievement's own but its share, its label included. */
function Row({ stop, a, covered, onPress }: { stop: SearchStopProps; a: Achievement; covered?: boolean; onPress: () => void }): React.ReactElement {
  const right = rightWords(a);
  return (
    <SearchStop
      stop={stop}
      className={covered ? HIDDEN_CLASS : ROW_CLASS}
      label={
        covered
          ? `${["Hidden achievement", right].filter(Boolean).join(", ")}. Tap to uncover this one`
          : [a.name, a.description, right].filter(Boolean).join(", ")
      }
      onPress={onPress}
    >
      {covered ? <i aria-hidden="true">?</i> : <Picture address={a.picture} />}
      <span>
        {covered ? "Hidden" : a.name}
        <small>{covered ? "Tap to uncover this one" : a.description}</small>
      </span>
      <em>{right}</em>
    </SearchStop>
  );
}

export type AchievementsViewProps = {
  opened: OpenAchievements;
  onAsk?: (achievement: AchievementAsk) => void;
};

/** The list in the order it was first drawn in; one that turns up later goes to the end. */
function useOrderAsOpened(list: readonly Achievement[]): Achievement[] {
  const place = useRef(new Map<string, number>()).current;
  list.forEach((a) => {
    if (!place.has(a.id)) place.set(a.id, place.size);
  });
  return [...list].sort((a, b) => place.get(a.id)! - place.get(b.id)!);
}

/**
 * In: which game's list is open, and who to tell about a press on an open row.
 * Out: the heading and the rows.
 * Can go wrong: nothing to show yet (or ever) draws no heading and no rows, and no error.
 */
export function AchievementsView({ opened, onAsk }: AchievementsViewProps): React.ReactElement {
  const game = useGameAchievements(opened.appId);
  const [hiddenOpen, setHiddenOpen] = useState(false);
  const [uncovered, setUncovered] = useState<ReadonlySet<string>>(new Set());
  const list = useOrderAsOpened(game.list);
  const shown = opened.hideSpoilers ? list.filter((a) => !a.hidden) : list;
  const covered = opened.hideSpoilers ? list.filter((a) => a.hidden) : [];
  const rowOrder = [
    ...shown.map((_, i) => `a${i}`),
    ...(covered.length > 0 ? ["hidden"] : []),
    ...(hiddenOpen ? covered.map((_, i) => `h${i}`) : []),
  ];
  const nav = useSearchNav(rowOrder);
  const ask = (a: Achievement) => onAsk?.({ name: a.name, description: a.description });

  const rootEl = useRef<HTMLDivElement | null>(null);
  const timers = useRef<number[] | null>(null);
  useLayoutEffect(() => {
    const first = rowOrder[0];
    if (timers.current || first === undefined) return;
    nav.focusStop(first, 0);
    timers.current = ARRIVAL_CHECKS_MS.map((ms) =>
      window.setTimeout(() => {
        const owner = uiGamepadFocusElement();
        if (rootEl.current?.isConnected && !(owner && rootEl.current.contains(owner))) nav.focusStop(first, 0);
      }, ms),
    );
  });
  useEffect(() => () => timers.current?.forEach((id) => window.clearTimeout(id)), []);

  return (
    <div ref={rootEl} className="bonsai-search__achievements" data-bonsai-achievements="true">
      {game.state === "ready" ? (
        <div className="bonsai-search__title">
          {opened.name.trim() || `AppID ${opened.appId}`} · {game.missing} missing
        </div>
      ) : null}
      {shown.map((a, i) => (
        <Row key={a.id} stop={nav.stop(`a${i}`, 0)} a={a} onPress={() => ask(a)} />
      ))}
      {covered.length > 0 ? (
        <SearchStop
          stop={nav.stop("hidden", 0)}
          className={HIDDEN_CLASS}
          label={`${covered.length} hidden ${covered.length === 1 ? "one" : "ones"}, covered`}
          pressed={hiddenOpen}
          onPress={() => setHiddenOpen((v) => !v)}
        >
          <i aria-hidden="true">?</i>
          <span>
            {covered.length} hidden {covered.length === 1 ? "one" : "ones"}
            <small>Covered, so nothing is spoiled</small>
          </span>
          <em>{hiddenOpen ? "▾" : "▸"}</em>
        </SearchStop>
      ) : null}
      {hiddenOpen
        ? covered.map((a, i) => {
            const open = uncovered.has(a.id);
            const press = open ? () => ask(a) : () => setUncovered((was) => new Set(was).add(a.id));
            return <Row key={a.id} stop={nav.stop(`h${i}`, 0)} a={a} covered={!open} onPress={press} />;
          })
        : null}
    </div>
  );
}
