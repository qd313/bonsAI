/**
 * Title: Pull models screen — shared types
 *
 * Purpose: The request/response shapes and row/section types PullModelsModal.tsx (and the code it
 * shares work with) needs, kept together so the component file itself reads as flow rather than
 * declarations.
 *
 * Used for: PullModelsModal.tsx's own RPC calls and table building, and, for the two exported
 * ones, OllamaModelsHubModal's footer handoff and this screen's own test files.
 *
 * Solves: nothing on its own — this is data shape only. See PullModelsModal.tsx for how each type
 * is used.
 *
 * Does not: fetch or compute anything. Every field here mirrors a shape the back end already
 * returns, or a screen-local grouping PullModelsModal.tsx builds from the catalog.
 */
import type { PullModelEntry, PullModelGroup } from "../pullModelCatalog";
import type { ModelPolicyTierId } from "../modelPolicy";
import type { PullModelsCounts } from "./PullModelsCountLine";
import type { TryOrderHost } from "../useTryOrderPlaces";

/** Minimal shape this modal needs from `load_settings` / `save_settings` — see bonsaiSettingsSchema.ts for the rest. */
export type PullModelsRoutingOrderSettings = {
  text_model_routing_order?: string[];
  vision_model_routing_order?: string[];
};

export type CatalogMetadataResponse = {
  source?: "live" | "offline";
  error?: string;
  fetched_at?: number | null;
  tags?: Record<string, { size_bytes?: number | null; exists?: boolean }>;
};

export type ConnectionTestResult = {
  reachable?: boolean;
  models?: string[];
  error?: string;
  /** Ollama is not set up on this Deck: a real answer, "no model", not a silence. */
  not_installed?: boolean;
  /** How a failed check failed ("error" and "bad_reply": something did answer), and the real error. */
  failure?: string;
  real_error?: string;
};

type VisibleCatalogRow = { kind: "catalog"; entry: PullModelEntry; group: PullModelGroup };
type VisibleOtherRow = { kind: "other"; tag: string };
type VisibleTableRow = VisibleCatalogRow | VisibleOtherRow;

export type TableSection = {
  title: string;
  /** False for a catalog group: the drawn list is one list and does not head its groups. */
  showTitle: boolean;
  rows: VisibleTableRow[];
};

export type PullModelsFooterState = {
  okText: string;
  onOk: () => void;
  okDisabled: boolean;
  /** True once at least one model is queued to pull — lets the hub know Done means "pull" here
   *  rather than "save and close" (see OllamaModelsHubModal's handleDone). */
  hasQueuedPull: boolean;
};

export type PullModelsModalProps = {
  activeRoutingTag: string | null;
  modelPolicyTier?: ModelPolicyTierId;
  /** Licence row picked directly with the strip's "Open source only" switch — a draft, saved the same way the three
   *  Policy buttons were (see OllamaModelsHubModal's Done handling). */
  onSelectModelPolicyTier?: (tier: ModelPolicyTierId) => void;
  onApplyTier2Policy?: () => void | Promise<void>;
  onBeforeNestedDeckyModal?: () => void;
  onCompleteNestedDeckyModalClose?: (close: () => void) => void;
  onCancel: () => void;
  onPullAccepted: () => void;
  /** When true, render panel body only (for AI models hub). */
  embedded?: boolean;
  onFooterStateChange?: (state: PullModelsFooterState) => void;
  /** Up out of the top of the box (the filter strip's first line, or the first row
   *  with nothing between): the hub hands the ring to its Advanced link by Steam's transfer. Left out, or
   *  false, and the press is Steam's own. */
  onMoveUpFromTop?: () => boolean;
  /** Filled by the box while it is drawn, emptied when it goes: Down from the hub's Advanced link calls it to hand
   *  the ring to the strip's first switch. */
  downFromAboveRef?: { current: (() => boolean) | null };
  /** Given: the box reports its count line here for the hub to draw beside the title, and draws none itself. */
  onCountsChange?: (counts: PullModelsCounts) => void;
  /** Which computer answers and the saved orders. Given: the box shows the try-order switch and each
   *  installed row's place (PullModelsTryOrder.tsx). Left out: Browse models looks as it always did. */
  tryOrderHost?: TryOrderHost;
};
