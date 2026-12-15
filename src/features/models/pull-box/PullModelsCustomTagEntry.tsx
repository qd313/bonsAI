/**
 * Title: "Type a name" in the AI models box's filters column
 *
 * Purpose: The chip that, pressed, turns into a small field for typing any model name by hand, with
 * its Pull button and a close "×". It sits after the words in the filter strip (plan 105); it
 * used to be at the foot of the filters column (plan 91 § 2a) and before that shared the old Filters row, and before that had a whole row of its own (plan 62, § 3e #4).
 *
 * Used for: PullModelsFiltersStrip.tsx, one of the strip's stops.
 *
 * Solves: Keeps the typed-name pull (its field, its busy flag, its hook) in one piece the strip can
 * place, instead of inside the box's own file, which is at its size limit.
 *
 * Does not: Decide the column's walk. The column hands in its four moves for this stop (`nav`) and is
 * told which element the ring should land on (`bindStop`): the chip while closed, the field while open
 * (`OPEN_ROW_LANDING`), so Up then Down from the field comes back to the field (plan 109 lane PB; it was
 * the "×", Deck 2026-12-01). Opening the row still puts the ring on the "×" (never greyed, so a press on it
 * always does something; the Pull button starts greyed), where Steam's keyboard was seen not to open.
 *
 * Focus: Open, the field, Pull and "×" are one horizontal Focusable, so Left and Right between them are
 * Steam's own: the "×" never hears Left and the field never hears Right (plan 107, Deck 2026-11-18: the
 * "×" held Left and the field could not be reached). Every stop hears the column's Up and Down; Right
 * from the "×" and Left from the field are the column's. A on the field is Steam's (its keyboard). B while typing closes just the field and returns the ring to the chip, instead of
 * falling through to the box's own Cancel and losing what was typed (found 2026-09-20). Every press
 * goes through `onOKButton` as well as `onClick`: the box is a confirm box with its own OK, and Steam
 * delivers A through `onOKButton`, never a DOM click (Deck 2026-09-21).
 */
import { useRef, useState, type ChangeEvent } from "react";
import { Button, Focusable, TextField } from "@decky/ui";
import { isPlausibleOllamaPullTag, PULL_TAG_PROBLEM_TEXT, pullTagProblem } from "./mergePullModelCatalog";
import { communityCopyBoxLine, communityCopyKind } from "./communityCopy";
import { usePullModelCustomTagPull } from "./usePullModelCustomTagPull";
import { focusAndReveal } from "./pullModelsBoxMemory";

type OkRuns = (fn: () => void) => (evt: { stopPropagation: () => void }) => void;

/**
 * Where the strip's Up or Down lands on the open row. "field" is the brief's pick. If the Deck shows the ring
 * on the field opening Steam's keyboard by itself, switch this one word to "pull" (the Pull button, a stop
 * even while greyed).
 */
const OPEN_ROW_LANDING: "field" | "pull" = "field";

/** The chip while closed; the field, Pull and "×" while open. See the header for the walk and B. */
export function PullModelsCustomTagEntry(props: {
  pullBusy: boolean;
  onPullAccepted: () => void;
  focusAfterRedraw: (fn: () => void) => void;
  okButtonRuns: OkRuns;
  /** The column's moves for this stop; the open row gives each of its stops only the ones it needs. */
  nav: Record<string, unknown>;
  /** The column's note of where the ring lands on this stop, and of the area that counts as it. */
  bindStop: (landing: HTMLElement | null, area: HTMLElement | null) => void;
}) {
  const { pullBusy, onPullAccepted, focusAfterRedraw, okButtonRuns, nav, bindStop } = props;
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const chipRef = useRef<HTMLElement | null>(null);
  const closeRef = useRef<HTMLElement | null>(null);
  const pullRef = useRef<HTMLElement | null>(null);
  /** The open row's landing for the strip's moves (see OPEN_ROW_LANDING). */
  const openLanding = (row: HTMLElement | null): HTMLElement | null =>
    OPEN_ROW_LANDING === "pull"
      ? pullRef.current
      : row?.querySelector<HTMLElement>("input") ?? null; // focus-patterns-allow: element-scoped query on this row's own wrapper, for the input Steam's text field draws (as OllamaWhereAiRunsSection's address box).
  const focusChip = (): boolean => focusAndReveal(chipRef.current);

  const { onPullCustomTag } = usePullModelCustomTagPull({
    customTagInput: input,
    customPullBusy: busy,
    pullBusy,
    onPullAccepted,
    focusCustomTagChip: focusChip,
    setCustomPullBusy: setBusy,
    setCustomTagInput: setInput,
    setCustomTagEntryOpen: setOpen,
    focusAfterRedraw,
  });

  const openField = () => {
    setOpen(true);
    focusAfterRedraw(() => focusAndReveal(closeRef.current));
  };
  const closeField = () => {
    setOpen(false);
    setInput("");
    focusAfterRedraw(() => focusChip());
  };
  const canPull = isPlausibleOllamaPullTag(input) && !busy && !pullBusy;
  const copyKind = isPlausibleOllamaPullTag(input) ? communityCopyKind(input) : null;
  const pull = () => {
    if (canPull) void onPullCustomTag();
  };
  /*
   * Inside the open row Left and Right between the field, Pull and "×" are Steam's own (the row flows
   * horizontally), so the "×" must not hear Left and the field must not hear Right: the strip's move found
   * nothing beside the row and held the press, and Left from the "×" died (Deck 2026-11-18). The row's ends
   * take the strip's moves: Right from the "×", Left from the field; Up and Down leave from every stop.
   */
  const { onMoveLeft, onMoveRight, onMoveUp, onMoveDown } = nav;
  const closeMoves = { onMoveUp, onMoveDown, onMoveRight };
  const fieldMoves = { onMoveUp, onMoveDown, onMoveLeft };
  const press = (fn: () => void) => (ev: { stopPropagation: () => void; preventDefault: () => void }) => {
    ev.stopPropagation();
    ev.preventDefault();
    fn();
  };

  if (!open) {
    return (
      <Button
        ref={(el: HTMLElement | null) => {
          chipRef.current = el;
          bindStop(el, el);
        }}
        className="bonsai-pullmodels-chip bonsai-pullmodels-custom-tag-chip"
        onClick={press(openField)}
        aria-label="Type a model name by hand"
        {...({ ...nav, onOKButton: okButtonRuns(openField) } as unknown as Record<string, unknown>)}
      >
        Type a name
      </Button>
    );
  }
  return (
    <div className="bonsai-pullmodels-custom-tag">
      <Focusable
        ref={(el: HTMLDivElement | null) => bindStop(openLanding(el), el)}
        flow-children="horizontal"
        className="bonsai-pullmodels-custom-tag-row"
        {...({
          onCancelButton: (e: unknown) => {
            closeField();
            // Taken here: the box's own B, which folds the words around this row, must not act on the same press.
            const press = e as { preventDefault?: () => void; stopPropagation?: () => void } | undefined;
            press?.preventDefault?.();
            press?.stopPropagation?.();
            return true;
          },
        } as unknown as Record<string, unknown>)}
      >
        <TextField
          label=""
          value={input}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setInput(e.target.value)}
          {...({ placeholder: "Model tag, e.g. llama3.2:3b", ...fieldMoves } as unknown as Record<string, unknown>)}
          style={{ flex: "1 1 auto", minWidth: 0 }}
        />
        <Button
          ref={(el: HTMLElement | null) => {
            pullRef.current = el;
          }}
          className="bonsai-pullmodels-chip bonsai-pullmodels-custom-pull-btn"
          disabled={!canPull}
          onClick={press(pull)}
          aria-label="Pull custom model tag"
          {...({ onMoveUp: nav.onMoveUp, onMoveDown: nav.onMoveDown, onOKButton: okButtonRuns(pull) } as unknown as Record<
            string,
            unknown
          >)}
        >
          {busy ? "…" : "Pull"}
        </Button>
        {/* The "×"'s moves sit on a Focusable of its own (focus-patterns rule 17); Left is not among them. */}
        <Focusable style={{ display: "flex", flexShrink: 0 }} {...(closeMoves as Record<string, unknown>)}>
          <Button
            ref={(el: HTMLElement | null) => {
              closeRef.current = el;
            }}
            className="bonsai-pullmodels-chip bonsai-pullmodels-custom-tag-close"
            onClick={press(closeField)}
            aria-label="Close typing a model name by hand"
            {...({ onOKButton: okButtonRuns(closeField) } as unknown as Record<string, unknown>)}
          >
            ×
          </Button>
        </Focusable>
      </Focusable>
      {input.trim() && !isPlausibleOllamaPullTag(input) ? (
        <div className="bonsai-pullmodels-custom-tag-hint">
          {PULL_TAG_PROBLEM_TEXT[pullTagProblem(input) as keyof typeof PULL_TAG_PROBLEM_TEXT]}
        </div>
      ) : copyKind ? (
        <div className="bonsai-pullmodels-custom-tag-hint bonsai-pullmodels-custom-tag-hint--copy">{communityCopyBoxLine(copyKind)}</div>
      ) : null}
    </div>
  );
}
