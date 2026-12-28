/**
 * Title: An answer's sections, the same while it writes and once it is finished
 *
 * Purpose: Draws the sections of one answer (cutAnswerSections decides where they are) as D-pad
 * stops. While the answer writes, every section but the last is closed and drawn exactly as a
 * finished section; only the last one is live. At the finish the live one closes too, and nothing
 * else is drawn again. The live one shows every word and cover in it that is finished, and under them
 * the words still arriving or the waiting box of an open block, all in the one stop.
 *
 * Used for: buildAnswerBubbleElement.tsx, for both a streaming answer and a finished one.
 *
 * Solves: the flicker and jump when an answer finishes. An answer drawn as one live block and cut
 * into sections only at the finish would draw every section again at that moment. Here a closed section is a memoised component whose
 * props never change again, so a new word redraws the live section only, and the finish redraws
 * only the section that was still live.
 *
 * Does not: Decide what Down, Up or A do on a section (stopNavProps in buildAnswerBubbleElement.tsx,
 * the answer walk's own rules). It only hands each section a stable stand-in for those handlers.
 */
import React, { memo, useCallback, useRef } from "react";
import { Focusable } from "@decky/ui";
import { ScrambledAnswerText } from "../stream/ScrambledAnswerText";
import type { DrgGlossaryTerm } from "../../glossary/glossaryStore";
import { appendGlossaryBefore } from "../../glossary/glossaryFirstUse";
import { StreamFenceWaitChip } from "../stream/StreamFenceWaitChip";
import { handRingToLastStopWhenGone, registerAnswerStop } from "../../../shared/dpad/answerStopRegistry";
import { registerRowNav } from "../../../shared/dpad/focusPerTurnRow";
import { prepareStreamMarkdown } from "../stream/streamMarkdownPrepare";
import { withoutUndecidedFenceOpener } from "../stream/undecidedFenceOpener";
import { cutAnswerSections } from "../markdown/splitResponseIntoChunks";
import { continueListNumbers } from "../markdown/continueListNumbers";
import { drawsNothing } from "../../spoilers/emptyCovers";

const STOP_CLASS = "bonsai-ai-response-chunk bonsai-ai-response-chunk--in-bubble bonsai-answer-stop";

type Handlers = Record<string, unknown>;

/*
 * The newest handlers for each answer, and a stand-in object per answer that never changes and
 * calls whichever handlers are newest. A section's handlers close over things that change as the
 * answer grows (how many sections there are), so handing them straight to a section would redraw
 * every closed section on every new word -- the very cost this file exists to avoid.
 */
const newestHandlers = new Map<string, Handlers>();
const standIns = new Map<string, Handlers>();

/**
 * A stand-in for `handlers` under `slotKey` (an answer's key, or that key plus a suffix for a
 * section with handlers of its own): the same object every time, calling the newest handlers.
 */
function stableHandlers(slotKey: string, handlers: Handlers): Handlers {
  newestHandlers.set(slotKey, handlers);
  const known = standIns.get(slotKey);
  if (known && Object.keys(handlers).every((name) => name in known)) return known;
  const standIn: Handlers = { ...known };
  for (const name of Object.keys(handlers)) {
    standIn[name] = (...args: unknown[]) => {
      const fn = newestHandlers.get(slotKey)?.[name];
      return typeof fn === "function" ? (fn as (...a: unknown[]) => unknown)(...args) : undefined;
    };
  }
  standIns.set(slotKey, standIn);
  return standIn;
}

/** What draws inside one section: its text ("" for none), and under it the box of a half-written block. */
type SectionBody = {
  text: string;
  raw?: string;
  live: boolean;
  wait?: { label: string; kind: "fence" | "spoiler" } | null;
};

type AnswerSectionProps = {
  answerKey: string;
  index: number;
  body: SectionBody;
  nav: Handlers;
  spoilerMaskingEnabled: boolean;
  spoilerDefaultExpanded: boolean;
  appId?: string | null;
  onDrgGlossaryExplainFurther?: (term: DrgGlossaryTerm) => void;
  /** The text of the sections before this one: their glossary words are plain here (glossaryFirstUse.ts). */
  glossaryBefore?: string;
};

/** True when two section bodies draw the same thing, so a closed section's fresh body object is no change. */
function sameBody(a: SectionBody, b: SectionBody): boolean {
  return (
    a.text === b.text &&
    a.raw === b.raw &&
    a.live === b.live &&
    a.wait?.label === b.wait?.label &&
    a.wait?.kind === b.wait?.kind
  );
}

const AnswerSection = memo(
  function AnswerSection(p: AnswerSectionProps) {
    const { answerKey, index, body } = p;
    /* The section's own Steam nav node: the walk's way onto it while the panel's page lacks focus. */
    const navRef = useRef<{ TakeFocus?: (gamepad?: boolean) => unknown } | null>(null);
    const shownRef = useRef<HTMLElement | null>(null);
    const register = useCallback(
      (el: HTMLElement | null) => {
        /* A part can go while the ring is on it: the finish may cover it together with the parts above. */
        if (!el) handRingToLastStopWhenGone(answerKey, shownRef.current);
        shownRef.current = el;
        registerAnswerStop(answerKey, index, el);
        registerRowNav(el, navRef);
      },
      [answerKey, index],
    );
    /* The end cursor stands at the words still arriving; under a waiting box there are none. */
    const live = body.live && !body.wait;
    return (
      <Focusable
        className={body.wait ? `${STOP_CLASS} bonsai-ai-response-chunk--stream-wait` : STOP_CLASS}
        ref={register}
        {...({
          ...p.nav,
          navRef,
          /* Steam's frame is drawn above the whole panel and runs over the question box on a section
             taller than the chat; the section draws it itself (answerBubble.ts). */
          noFocusRing: true,
          /* A plain name for the rig and screen readers; never the answer's own words (spoilers). */
          "aria-label": `Answer, part ${index + 1}`,
          "data-bonsai-chunk-index": String(index),
          ...(live ? { "data-bonsai-stream-preview": "true" } : {}),
        } as Record<string, unknown>)}
      >
        {body.text ? (
          <ScrambledAnswerText
            plain={body.text}
            raw={body.raw ?? body.text}
            streaming={body.live}
            spoilerMaskingEnabled={p.spoilerMaskingEnabled}
            spoilerDefaultExpanded={p.spoilerDefaultExpanded}
            appId={p.appId}
            onDrgGlossaryExplainFurther={p.onDrgGlossaryExplainFurther}
            glossaryBefore={p.glossaryBefore}
          />
        ) : null}
        {body.wait ? <StreamFenceWaitChip label={body.wait.label} kind={body.wait.kind} /> : null}
      </Focusable>
    );
  },
  (a, b) =>
    a.answerKey === b.answerKey &&
    a.index === b.index &&
    a.nav === b.nav &&
    a.spoilerMaskingEnabled === b.spoilerMaskingEnabled &&
    a.spoilerDefaultExpanded === b.spoilerDefaultExpanded &&
    a.appId === b.appId &&
    a.onDrgGlossaryExplainFurther === b.onDrgGlossaryExplainFurther &&
    a.glossaryBefore === b.glossaryBefore &&
    sameBody(a.body, b.body)
);

/** `sections`, cut from `text`, as finished section bodies. Each is drawn on its own, so a "1." list that crosses a cut is counted on. */
export const closedSectionBodies = (text: string, sections: string[]): SectionBody[] =>
  continueListNumbers(text, sections).map((s) => ({ text: s, live: false }));

/** The same for a finished answer: a section that holds nothing but an empty cover is no stop (emptyCovers.ts). */
export const finishedSectionBodies = (text: string, sections: string[]): SectionBody[] =>
  closedSectionBodies(text, sections).filter((body) => !drawsNothing(body.text));

/** The section bodies of `text`: every section closed when finished, the last one live while not. */
export function answerSectionBodies(
  text: string,
  streaming: boolean,
  unwrapOpenSpoilerFence?: (openFenceText: string) => boolean
): SectionBody[] {
  /* A fence opener still being written is left off until it says what it is: the back end hides
     the Strategy choice menu only once its opener names it, and the box drawn for it before then
     makes the answer jump 48.6 px taller near the end (undecidedFenceOpener.ts). */
  const shown = streaming ? withoutUndecidedFenceOpener(text) : text;
  if (!streaming) return finishedSectionBodies(shown, cutAnswerSections(shown));
  const bodies = closedSectionBodies(shown, cutAnswerSections(shown, false));
  const growing = bodies[bodies.length - 1];
  if (!growing) return bodies;
  /* The last section is still filling: what is finished in it stays in view, a half-written
     block waits behind its box, and open bold or code marks are closed for drawing (streamMarkdownPrepare). */
  const last = prepareStreamMarkdown(growing.text, { unwrapOpenSpoilerFence });
  bodies.pop();
  if (last.shown || last.waitChip) {
    bodies.push({ text: last.shown, raw: last.shownRaw, live: true, wait: last.waitChip });
  }
  return bodies;
}

export type AnswerSectionsArgs = {
  answerKey: string;
  bodies: SectionBody[];
  /** The handlers every section shares (stopNavProps), and the last section's own, if any. */
  nav: Handlers;
  lastNav?: Handlers;
  spoilerMaskingEnabled: boolean;
  spoilerDefaultExpanded: boolean;
  appId?: string | null;
  onDrgGlossaryExplainFurther?: (term: DrgGlossaryTerm) => void;
};

/**
 * The sections as D-pad stops, keyed by position: section N keeps its element from its first word
 * to the finish and through the chat's reload (a key that changed at the finish would destroy
 * the section holding Steam's ring).
 */
export function buildAnswerSections(a: AnswerSectionsArgs): React.ReactNode[] {
  const shared = stableHandlers(a.answerKey, a.nav);
  const lastNav = a.lastNav ? stableHandlers(`${a.answerKey}#last`, a.lastNav) : shared;
  /* Each section is told the text of the sections before it. */
  let before: string | undefined;
  return a.bodies.map((body, i) => {
    const glossaryBefore = before;
    if (body.text) before = appendGlossaryBefore(before, body.text);
    return (
      <AnswerSection
        key={`stop-${i}`}
        answerKey={a.answerKey}
        index={i}
        body={body}
        nav={i === a.bodies.length - 1 ? lastNav : shared}
        spoilerMaskingEnabled={a.spoilerMaskingEnabled}
        spoilerDefaultExpanded={a.spoilerDefaultExpanded}
        appId={a.appId}
        onDrgGlossaryExplainFurther={a.onDrgGlossaryExplainFurther}
        glossaryBefore={glossaryBefore}
      />
    );
  });
}
