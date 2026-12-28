/**
 * Title: Browse models' try-order switch and place buttons
 *
 * Purpose: The part of the AI models box that shows and changes the order bonsAI tries the installed
 * models in. A "Text / Pictures" switch sits above the table, each installed model's row carries its
 * place number with small up and down buttons, and quiet words say what is going on: that a change is
 * saved at once (with the AI on a PC also that the places are the PC's while Pull and Remove act on this Deck), or
 * why there are no places (no host, host not reachable, no installed model), both beside
 * the switch so they cost no height. How many models in the order the filters hide comes after the list's last
 * model (endNote()), not in a
 * line above the list, because on the Deck's own screen that line would cost a model row. A place whose model
 * Ask skips because big models are switched off says "Skipped: too big". "Reset order" asks first.
 *
 * While no model that can answer is installed on this Deck (and the AI runs on it) there is nothing to order, so
 * "Install the starter set" stands in the row in place of its own buttons, with a line saying what it downloads:
 * a newcomer meets it two Downs from opening the box.
 *
 * While this Deck's AI has not answered, one button stands in the row instead, "Try again": it asks once more, and asking
 * starts the AI when it is off. It keeps its place and the ring while it asks.
 *
 * With the AI on a PC the places belong to the PC's models, so they are drawn in their own "On the PC"
 * group after the Deck's rows (pcGroup()): one row per answering model the PC has, minus what the
 * person's licence and Ask-mode filters hide. Pull and Remove only ever act on this Deck, so the Deck's
 * rows keep their star and X and claim no place, and a PC row has neither (its Pull column reads "PC").
 *
 * Used for: PullModelsModal.tsx, through usePullModelTryNav(); drawn only when the box was opened with
 * a host (see useTryOrderPlaces.ts), so Browse models opened on its own draws no places.
 *
 * Solves: The try order is set inside the box a person already uses to pick models, with the place
 * next to the model it belongs to, not on screens of its own.
 *
 * Does not: Decide the order or save it; useTryOrderPlaces() does both. It does not own the table's
 * walking rules either: Up and Down on a place button go where they go from the row's star (the
 * caller hands those handlers in), and a place button never has a handler that removes a model.
 *
 * Focus: the switch row is one horizontal Focusable under the filter strip; its buttons hand Up to the
 * strip and Down to the first row (the caller's two functions). In a row the chain is star,
 * the up button, the down button, then the X, by Right and Left; Down and Up skip all of them and go
 * row to row from the star's own handlers, so a vertical walk never lands on the X. A PC row has no
 * star: its up button is the row's stop (it fills the same ref), and the chain ends at its down button. A button at an
 * end of the order stays focusable and does nothing (aria-disabled), so the ring never falls off a
 * button that just went dim. A press goes through onOKButton as well as onClick, as every control on
 * this screen must (the screen is a confirm box with its own OK). When the row swaps its buttons for the starter
 * button or back with the ring on one of them, the ring goes to the row's new stop (`stopsRef`).
 */
import { useCallback, useRef, type ReactNode, type RefCallback } from "react";
import { Button, Focusable, showModal } from "@decky/ui";
import type { TableSection } from "./PullModelsModal.types";
import type { NavRefHolder } from "../../../shared/dpad/navFocusRegistry";
import { TwoButtonConfirmModal } from "../../../shared/TwoButtonConfirmModal";
import { handRingTo } from "./pullModelsBoxMemory";
import { PullModelsPcRow } from "./PullModelsPcRow";
import { PullModelsStarterSetChip } from "./PullModelsStarterSetChip";
import { RealError } from "../../../shared/failureWords";
import { communityCopyKind, communityCopyPassedOver } from "./communityCopy";
import { useHandRingOnGone } from "../../../shared/dpad/useHandRingOnGone";
import type { PullModelEntry } from "../pullModelCatalog";
import type { ModelPolicyTierId } from "../modelPolicy";
import { entryMatchesLicenceTier, isTagInstalled } from "./pullModelFilters";
import { entryMatchesWord } from "./pullModelWords";
import { UNKNOWN_NOT_USED, unknownModelWords } from "./nextAskModel";
import { isHighVramTag } from "../modelRoutingOrder";
import {
  placeCountHidden,
  useTryOrderPlaces,
  type DeckListFailure,
  type DeckListState,
  type TryOrderHost,
  type TryOrderKind,
} from "../useTryOrderPlaces";
import { textPx } from "../../../styles/textPx";

type OkRuns = (fn: () => void) => (evt: { stopPropagation: () => void }) => void;
/** The screen's nested-box handoff, so a box raised from here returns the ring the way its other boxes do. */
export type NestedModalHooks = { before?: () => void; complete: (close: () => void) => void };
type Reveal = (el: HTMLElement | null | undefined) => boolean;

const KINDS: Array<{ kind: TryOrderKind; label: string }> = [
  { kind: "text", label: "Text" },
  { kind: "vision", label: "Pictures" },
];

export type TryCellArgs = {
  tag: string;
  rowIndex: number;
  installed: boolean;
  /** The row's star handlers: Up and Down go to the neighbouring rows' stars. */
  nav: Record<string, unknown>;
  goSelect: () => boolean;
  goDelete: () => boolean;
  okButtonRuns: OkRuns;
  /** A row of the "On the PC" group: it has no star or X, and its up button is the row's first stop. */
  pc?: boolean;
  bindSelect?: RefCallback<HTMLElement>;
};

/** Shown on a place whose model the order keeps but Ask skips because "Allow high-VRAM models" is off. */
export const SKIPPED_MARK = "Skipped: too big";
const SKIPPED_HINT = "Allow high-VRAM models in routing is off (Advanced), so this model is skipped when you ask.";

/** Plain text for a count of models, "1 model ... is", "2 models ... are". */
function hiddenLine(hidden: number): string {
  const one = hidden === 1;
  return `${hidden} ${one ? "model" : "models"} in the order ${one ? "is" : "are"} hidden by the filters. ${
    one ? "It keeps" : "They keep"
  } ${one ? "its" : "their"} place. The numbers skip ${one ? "it" : "them"}.`;
}

/**
 * In: the host choice (undefined turns it all off), the box's installed set and whether it is still
 * listing, the starred model (so a star re-reads the places), the table's rows (to know which models
 * are shown), and the screen's reveal function (focus + scroll into view). It runs useTryOrderPlaces().
 * Out: `enabled`; `starterInRow` (the row shows "Install the starter set", so the strip does not); focus helpers the screen's walking rules use (`focusSwitch`, `focusPlaceUp`,
 * `focusPlaceDown`, and `switchChip` with `enterSwitch` for Down from the strip); `cell()` for a row's Try column; `bar()` for the switch row and its quiet words; `endNote()` for the quiet words after the last model; `textOrder`, `answering`, `readFor` and `pcList` for the star; and `onPc` with `pcModels` for the count line.
 */
export function usePullModelTryNav(a: {
  host: TryOrderHost | undefined;
  installedTags: Set<string>;
  loading: boolean;
  /** Whether this Deck's AI has said which models it has. */
  deckList: DeckListState;
  deckFailure: DeckListFailure;
  refreshKey: string | null;
  flatRows: TableSection["rows"];
  reveal: Reveal;
  /** The table's catalog, licence pick, Ask-mode filters and live sizes: what the "On the PC" group is filtered and drawn with. */
  catalog: PullModelEntry[];
  tier: ModelPolicyTierId;
  /** The picked word, or null. */
  word: string | null;
  liveSizeGbByTag: Record<string, number>;
}) {
  const { host, installedTags, loading, deckList, deckFailure, refreshKey, flatRows, reveal, catalog, tier, word, liveSizeGbByTag } = a;
  const places = useTryOrderPlaces({ host, deckInstalled: installedTags, deckLoading: loading, deckList, deckFailure, refreshKey });
  const enabled = places.status !== "off";
  const onPcReady = places.onPc && places.status === "ready";
  const entryOf = (tag: string) => catalog.find((e) => e.tag === tag || `${e.tag}:latest` === tag);
  // With the AI on a PC the PC's own size for a model comes first: it is the model that will run.
  const sizeOf = (tag: string): number | undefined =>
    (places.onPc ? places.pcSizeGbByTag[tag] : undefined) ?? liveSizeGbByTag[tag] ?? entryOf(tag)?.sizeGb;
  /** With the AI on a PC: every answering model the PC has, minus what the person's own licence and Ask-mode filters hide. */
  const pcTags = onPcReady
    ? places.order
        .filter((t) => {
          const e = entryOf(t);
          return !e || (entryMatchesLicenceTier(e, tier) && entryMatchesWord(e, word));
        })
        .sort((x, y) => x.localeCompare(y))
    : [];
  const skipsBig = (tag: string) => host?.modelAllowHighVramFallbacks === false && isHighVramTag(tag, sizeOf(tag));
  const switchRefs = useRef<Partial<Record<TryOrderKind, HTMLElement | null>>>({});
  /** The row's only button while one stands in place of the switch: "Install the starter set" or "Try again". */
  const starterRef = useRef<HTMLElement | null>(null);
  /** The switch row's nav node (Steam fills it): Right from the filters column crosses onto it by Steam's transfer. */
  const switchNavRef = useRef<NavRefHolder["current"]>(null);
  const upRefs = useRef<(HTMLElement | null)[]>([]);
  const downRefs = useRef<(HTMLElement | null)[]>([]);

  const focusSwitch = useCallback(
    (): boolean => enabled && reveal(starterRef.current ?? switchRefs.current[places.kind]),
    [enabled, places.kind, reveal],
  );
  /** The active chip, while the switch is drawn: what Right from the filters column measures against. */
  const switchChip = useCallback((): HTMLElement | null => (enabled ? starterRef.current ?? switchRefs.current[places.kind] ?? null : null), [enabled, places.kind]);
  /** Onto the switch from the other side of the box: Steam's transfer onto its row, then its active chip. */
  const enterSwitch = useCallback((): boolean => enabled && handRingTo(switchNavRef) && focusSwitch(), [enabled, focusSwitch]);
  // The row's buttons come and go by themselves (the first model lands, the last one is removed): keep the ring in the row.
  const stopsRef = useHandRingOnGone(() => void enterSwitch());
  const focusPlaceUp = useCallback((rowIndex: number): boolean => reveal(upRefs.current[rowIndex]), [reveal]);
  const focusPlaceDown = useCallback((rowIndex: number): boolean => reveal(downRefs.current[rowIndex]), [reveal]);

  const cell = (c: TryCellArgs): ReactNode => {
    if (!enabled) return null;
    // With the AI on a PC the places belong to the PC's models, drawn in the "On the PC" group below the table.
    const forThisRow = c.pc || !places.onPc;
    const place = forThisRow && c.installed && places.status === "ready" ? places.placeOf(c.tag) : null;
    const skipped = place != null && skipsBig(c.tag);
    const last = places.order.length;
    const press = (delta: -1 | 1) => void places.move(c.tag, delta);
    const button = (dir: "up" | "down") => {
      const delta = dir === "up" ? -1 : 1;
      const atEnd = dir === "up" ? place === 1 : place === last;
      const refs = dir === "up" ? upRefs : downRefs;
      return (
        <Button
          ref={(el: HTMLElement | null) => {
            refs.current[c.rowIndex] = el;
            if (dir === "up") c.bindSelect?.(el);
          }}
          focusable
          className="bonsai-pullmodels-chip bonsai-pullmodels-place-btn"
          aria-label={`Move ${c.tag} ${dir}`}
          aria-disabled={atEnd}
          onClick={(ev) => {
            ev.stopPropagation();
            ev.preventDefault();
            if (!atEnd) press(delta);
          }}
          {...({
            ...c.nav,
            onMoveLeft: dir === "up" ? c.goSelect : () => focusPlaceUp(c.rowIndex),
            onMoveRight: dir === "up" ? () => focusPlaceDown(c.rowIndex) : c.goDelete,
            onOKButton: c.okButtonRuns(() => {
              if (!atEnd) press(delta);
            }),
          } as unknown as Record<string, unknown>)}
        >
          {dir === "up" ? "▲" : "▼"}
        </Button>
      );
    };
    return (
      <div className={`bonsai-pullmodels-col bonsai-pullmodels-col--try${skipped ? " bonsai-pullmodels-col--try-skipped" : ""}`} role="cell">
        {place == null ? (
          c.installed && forThisRow ? <span className="bonsai-pullmodels-place-none">—</span> : null
        ) : (
          <>
            <span className="bonsai-pullmodels-place-num">{place}</span>
            {button("up")}
            {button("down")}
            {skipped ? (
              <span className="bonsai-pullmodels-place-skipped" title={SKIPPED_HINT}>
                {SKIPPED_MARK}
              </span>
            ) : null}
          </>
        )}
      </div>
    );
  };

  /**
   * The "On the PC" group (AI on a PC only): one row per answering model the PC has, in a fixed
   * order by name so a row never moves when its place changes, each with its place and up/down. The
   * rows come after the Deck's, and `startIndex` continues the table's row numbering.
   */
  const pcGroup = (g: {
    startIndex: number;
    bindSelect: (rowIndex: number) => RefCallback<HTMLElement>;
    nav: (rowIndex: number) => Record<string, unknown>;
    okButtonRuns: OkRuns;
  }): ReactNode =>
    pcTags.length === 0 ? null : (
      <div key="on-the-pc">
        <div className="bonsai-pullmodels-group-title">On the PC</div>
        {pcTags.map((tag, i) => {
          const rowIndex = g.startIndex + i;
          const tryCell = cell({
            tag,
            rowIndex,
            installed: true,
            pc: true,
            nav: g.nav(rowIndex),
            goSelect: () => false,
            goDelete: () => false,
            okButtonRuns: g.okButtonRuns,
            bindSelect: g.bindSelect(rowIndex),
          });
          const entry = entryOf(tag);
          const unknownWords = entry ? null : unknownModelWords(tag, tier);
          const copy = communityCopyKind(tag);
          return (
            <PullModelsPcRow
              key={`pc-${tag}`}
              tag={tag}
              entry={entry}
              sizeGb={sizeOf(tag)}
              tryCell={tryCell}
              unknownWords={unknownWords}
              dim={unknownWords === UNKNOWN_NOT_USED || (copy !== null && communityCopyPassedOver(copy, tier))}
            />
          );
        })}
      </div>
    );

  /** The box that asks before the order goes back to automatic: the action on the left and Cancel on the right, where the ring starts, the choice that changes nothing. */
  const askReset = (nested: NestedModalHooks) => {
    const word = places.kind === "vision" ? "pictures" : "text";
    nested.before?.();
    const handle = showModal(
      <TwoButtonConfirmModal
        title={`Put the ${word} try order back to automatic?`}
        body={
          <div className="bonsai-prose" style={{ fontSize: textPx(12), color: "#9fb7d5", lineHeight: 1.45 }}>
            Automatic means bonsAI works the order out from the models installed, and keeps following its defaults when
            you add or remove a model. The order you set by hand is forgotten.
          </div>
        }
        actionLabel="Reset order"
        onCancel={() => nested.complete(() => handle.Close())}
        onAction={() => {
          nested.complete(() => handle.Close());
          void places.reset();
        }}
      />,
    );
  };

  const bar = (b: {
    okButtonRuns: OkRuns;
    onMoveUp: () => boolean;
    onMoveDown: () => boolean;
    /** Ask this Deck's AI which models it has: Try again was pressed, or a starter-set run started from the row has ended. */
    onAskDeck: () => void;
    nested: NestedModalHooks;
  }): ReactNode => {
    if (!enabled) return null;
    const nav = (extra: Record<string, unknown>) =>
      ({ onMoveUp: b.onMoveUp, onMoveDown: b.onMoveDown, ...extra }) as unknown as Record<string, unknown>;
    let note: string | null = null;
    if (places.status === "loading") note = "Checking which models can answer…";
    else if (places.status === "refused") note = places.refusal;
    const tryAgain = () => {
      if (places.status !== "loading") b.onAskDeck();
    };
    return (
      <div className="bonsai-pullmodels-tryorder">
        <Focusable
          flow-children="horizontal"
          className="bonsai-pullmodels-tryorder-row"
          // Try again is the row's only stop, so the row itself carries its Up and Down.
          {...(places.noAnswerOnDeck ? nav({ navRef: switchNavRef }) : ({ navRef: switchNavRef } as Record<string, unknown>))}
        >
          {places.noAnswerOnDeck ? (
            <span key="again" ref={stopsRef} style={{ display: "contents" }}>
              <Button
                ref={(el: HTMLElement | null) => {
                  starterRef.current = el;
                }}
                className="bonsai-pullmodels-chip"
                aria-disabled={places.status === "loading"}
                onClick={(ev) => {
                  ev.stopPropagation();
                  ev.preventDefault();
                  tryAgain();
                }}
                {...({ onOKButton: b.okButtonRuns(tryAgain) } as Record<string, unknown>)}
              >
                Try again
              </Button>
            </span>
          ) : places.noModelOnDeck ? (
            <span key="starter" ref={stopsRef} style={{ display: "contents" }}>
              <PullModelsStarterSetChip
                installedTags={installedTags}
                nav={nav({})}
                bindStop={(el) => {
                  starterRef.current = el;
                }}
                okButtonRuns={b.okButtonRuns}
                onRunEnded={b.onAskDeck}
              />
            </span>
          ) : (
            <span key="order" ref={stopsRef} style={{ display: "contents" }}>
              <span className="bonsai-pullmodels-tryorder-label">Try order for</span>
              {KINDS.map(({ kind, label }) => (
                <Button
                  key={kind}
                  ref={(el: HTMLElement | null) => {
                    switchRefs.current[kind] = el;
                  }}
                  className={`bonsai-pullmodels-chip${places.kind === kind ? " bonsai-pullmodels-chip--active" : ""}`}
                  aria-pressed={places.kind === kind}
                  aria-label={`Try order for ${label.toLowerCase()} questions`}
                  onClick={(ev) => {
                    ev.stopPropagation();
                    ev.preventDefault();
                    places.setKind(kind);
                  }}
                  {...nav({ onOKButton: b.okButtonRuns(() => places.setKind(kind)) })}
                >
                  {label}
                </Button>
              ))}
              <Button
                className="bonsai-pullmodels-chip"
                aria-label="Reset the try order to automatic"
                aria-disabled={places.isAutomatic}
                onClick={(ev) => {
                  ev.stopPropagation();
                  ev.preventDefault();
                  if (!places.isAutomatic) askReset(b.nested);
                }}
                {...nav({
                  onOKButton: b.okButtonRuns(() => {
                    if (!places.isAutomatic) askReset(b.nested);
                  }),
                })}
              >
                Reset order
              </Button>
            </span>
          )}
          {/* Beside the buttons, not under them, and short enough for two lines on every Text size: the list is what is
              left of the box, and a line more would cost a model row. Not a focus stop. */}
          {places.status === "ready" ? (
            <span className="bonsai-pullmodels-tryorder-saved">
              {places.onPc ? "Places are for the PC. Pull and Remove act on this Deck. " : ""}A place change is saved at once. Cancel does not undo it.
            </span>
          ) : null}
          {note ? (
            <span className="bonsai-pullmodels-tryorder-note">
              {note}
              {places.status === "refused" ? <RealError text={places.refusalError} style={{ marginTop: 2, WebkitLineClamp: 2 }} /> : null}
            </span>
          ) : null}
        </Focusable>
      </div>
    );
  };

  /** After the list's last model, with the other quiet words there: how many models in the order the filters hide. */
  const endNote = (): ReactNode => {
    if (places.status !== "ready") return null;
    const shown: string[] = [];
    for (const row of flatRows) {
      if (row.kind === "other") shown.push(row.tag);
      else if (isTagInstalled(row.entry.tag, installedTags)) shown.push(row.entry.tag);
    }
    const hidden = places.onPc ? places.order.length - pcTags.length : placeCountHidden(places.order, shown);
    return hidden > 0 ? <div className="bonsai-pullmodels-tryorder-end">{hiddenLine(hidden)}</div> : null;
  };

  return { enabled, starterInRow: places.noModelOnDeck, textOrder: places.textOrder, answering: places.answering, readFor: places.readFor, pcList: places.pcList, onPc: places.onPc, pcModels: places.pcModels, pcTags, focusSwitch, switchChip, enterSwitch, focusPlaceUp, focusPlaceDown, cell, pcGroup, bar, endNote };
}
