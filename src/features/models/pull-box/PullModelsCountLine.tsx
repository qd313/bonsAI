/**
 * Title: The AI models box's count line
 *
 * Purpose: How many models are installed and how much room they take, what is queued, and where the sizes come from,
 * on two short lines. With the AI on a PC the first names both places, "Installed on this Deck (2) · 4.3 GB" and
 * "On the PC (32) · 253 GB" (every model the PC has, their sizes added up); with the AI on the Deck it is "Installed
 * (2) · 4.3 GB". The words are quiet, the number and the size bright and bold.
 *
 * Used for: ModelsHubTitleTools.tsx, beside the box's title; PullModelsModal.tsx when it has no hub to report to.
 *
 * Solves: The line sits beside the title instead of taking a row of its own above the list: on the Deck's own screen
 * every row above the list is a model row less. And with the AI on a PC its "Installed 2" read as if the PC had two models.
 *
 * Until this Deck's AI has answered there is no number: "Installed: checking…", or "Installed: no answer". A 0 there read as
 * if the models were gone. The PC's half is the same, "On the PC: checking…" or "On the PC: no answer", so a line about a
 * PC's AI never names only the Deck.
 *
 * Does not: count anything (usePullModelTableData.ts and useTryOrderPlaces.ts do). The words beside "Try order for" say
 * why the PC gave none.
 */
import { useEffect, useMemo, type ReactNode } from "react";
import { formatSizeGb } from "../pullModelCatalog";

export type PullModelsCounts = {
  /** Said in place of the Deck's number while it is not known: "checking…" or "no answer". Null once it is. */
  installedWord: string | null;
  installedCount: number;
  installedGb: number;
  /** Null with the AI on this Deck. Otherwise how the PC's list stands, and the line has to name both computers. */
  pcList: "loading" | "ready" | "refused" | "noAddress" | null;
  /** Null until the PC has answered. */
  pcCount: number | null;
  /** 0 when the PC told no sizes (an older Ollama): the number stands alone. */
  pcGb: number;
  queueCount: number;
  queueGb: number;
  sizesLive: boolean;
};

const PC_WORD = { loading: "checking…", refused: "no answer", noAddress: "no address" } as const;

export function PullModelsCountLine({ counts: c }: { counts: PullModelsCounts }) {
  const pcWord = c.pcList && c.pcList !== "ready" ? PC_WORD[c.pcList] : null;
  return (
    <div className="bonsai-pullmodels-header">
      <div className="bonsai-pullmodels-header-line">
        <span>
          {c.pcList ? "Installed on this Deck" : "Installed"}
          {c.installedWord ? (
            <>: <b className="bonsai-pullmodels-header-unknown">{c.installedWord}</b></>
          ) : (
            <> <b>({c.installedCount}) · {formatSizeGb(c.installedGb)}</b></>
          )}
        </span>
        {c.pcCount !== null ? (
          <span>
            On the PC <b>({c.pcCount}){c.pcGb > 0 ? ` · ${formatSizeGb(c.pcGb)}` : ""}</b>
          </span>
        ) : pcWord ? (
          <span>
            On the PC: <b className="bonsai-pullmodels-header-unknown">{pcWord}</b>
          </span>
        ) : null}
      </div>
      <div className="bonsai-pullmodels-header-line">
        <span>Queue {c.queueCount} · {formatSizeGb(c.queueGb)}</span>
        <span>{c.sizesLive ? "Live sizes" : "Offline sizes"}</span>
      </div>
    </div>
  );
}

/**
 * In: the counts as they are now, and the hub's setter (if there is a hub). Out: the line to draw in the box's own body,
 * or null when the hub draws it. Reports only when a number changed, because a report draws the hub again.
 */
export function usePullModelsCountLine(now: PullModelsCounts, report: ((counts: PullModelsCounts) => void) | undefined): ReactNode {
  const key = JSON.stringify(now);
  const counts = useMemo(() => JSON.parse(key) as PullModelsCounts, [key]);
  useEffect(() => report?.(counts), [counts, report]);
  return report ? null : <PullModelsCountLine counts={counts} />;
}
