/**
 * Title: The AI models box's count line
 *
 * Purpose: How many models are installed and how much room they take, what is queued, and where the sizes come from,
 * on two short lines. The words are quiet, the number and the size bright and bold (board 10, tab 4).
 *
 * Used for: ModelsHubTitleTools.tsx, beside the box's title; PullModelsModal.tsx when it has no hub to report to.
 *
 * Solves: The line used to take a row of its own above the list, and on the Deck's own screen every row above the list
 * is a model row less.
 *
 * Does not: count anything (usePullModelTableData.ts does).
 */
import { useEffect, useMemo, type ReactNode } from "react";
import { formatSizeGb } from "../pullModelCatalog";

export type PullModelsCounts = {
  installedCount: number;
  installedGb: number;
  queueCount: number;
  queueGb: number;
  sizesLive: boolean;
};

export function PullModelsCountLine({ counts: c }: { counts: PullModelsCounts }) {
  return (
    <div className="bonsai-pullmodels-header">
      <div className="bonsai-pullmodels-header-line">
        <span>
          Installed <b>({c.installedCount}) · {formatSizeGb(c.installedGb)}</b>
        </span>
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
