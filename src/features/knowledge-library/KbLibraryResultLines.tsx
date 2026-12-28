/**
 * Title: The lines under the library's Download / Update and Remove buttons
 *
 * Purpose: What the Knowledge base section says under its two buttons when no download is running: "Removing the knowledge base…" while a Remove is out (kbRemoval.ts), the last result
 * (done, cancelled, or what failed: plain words with the real error small below) and, always, the sites the download comes from. While a download runs it is not drawn: the job card shows the run.
 *
 * Used for: KnowledgeBaseSection.tsx, in its own row under the buttons.
 *
 * Solves: Says where the download comes from, and keeps "Download cancelled" and the error out of the status
 * paragraph, in lines of their own. It is also the job's "face" once the download is over: the bar at the bottom of the panel
 * (which says how a download ended while its card was out of sight, and keeps a failure) goes once a person can read
 * the same words here (downloads/JobCard.tsx, `useJobFaceInSight`).
 *
 * Does not: take the ring. Everything here is plain text.
 */
import React, { useRef } from "react";

import { useJobFaceInSight } from "../downloads/JobCard";
import { errorLine, RealError } from "../../shared/failureWords";
import { textPx } from "../../styles/textPx";
import type { KbFailure } from "./kbFailure";
import { useKbRemoving } from "./kbRemoval";
import { KB_LIBRARY_JOB, KB_LIBRARY_SITES } from "./knowledgeLibraryJob";

export type KbLibraryResultLinesProps = {
  /** The last download ended in "cancelled". */
  cancelled: boolean;
  /** The last download finished and installed; the sentence to say ("Knowledge base ready."). */
  doneSentence: string | null;
  /** What failed last, a download broken off or a press that did not work, or null. */
  failure: KbFailure | null;
};

export function KbLibraryResultLines({ cancelled, doneSentence, failure }: KbLibraryResultLinesProps): React.ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  useJobFaceInSight(KB_LIBRARY_JOB, ref);
  const removing = useKbRemoving();
  return (
    <div ref={ref} className="bonsai-prose bonsai-settings-bleed" style={{ display: "flex", flexDirection: "column", gap: 2, userSelect: "none" }}>
      {removing ? (
        <div style={{ fontSize: textPx(11), lineHeight: 1.35, color: "#9fb7d5" }} aria-live="polite">
          Removing the knowledge base…
        </div>
      ) : null}
      {doneSentence ? (
        <div style={{ fontSize: textPx(11), lineHeight: 1.35, color: "#86efac" }} aria-live="polite">
          <span aria-hidden="true">✓ </span>
          {doneSentence}
        </div>
      ) : null}
      {cancelled ? (
        <div style={{ fontSize: textPx(11), lineHeight: 1.35, color: "#9fb7d5" }} aria-live="polite">
          Download cancelled. Nothing was installed — start it again whenever you like.
        </div>
      ) : null}
      {failure ? (
        <div aria-live="polite">
          <div style={{ fontSize: textPx(11), lineHeight: 1.35, color: "#ff9b9b" }}>{failure.plain}</div>
          <RealError text={errorLine(failure.error)} style={{ marginTop: 2 }} />
        </div>
      ) : null}
      <div style={{ fontSize: textPx(10), lineHeight: 1.35, color: "#6b7c90" }}>{KB_LIBRARY_SITES}</div>
    </div>
  );
}
