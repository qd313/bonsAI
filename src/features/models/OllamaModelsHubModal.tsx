/**
 * Title: The AI models screen
 *
 * Purpose: The full-screen popup for everything about which AI models this
 * plugin can use: browsing and downloading models (with the model licence
 * choice folded in as one of the Browse screen's own filters, and each
 * installed model's place in the try order, saved as soon as it is changed),
 * plus a set of advanced routing switches reached from a small "Advanced"
 * link. It
 * keeps a change to either as a draft until the person presses Done, at
 * which point every pending change is saved together.
 *
 * Used for: The AI tab's "Manage models" entry.
 *
 * Solves: Puts the licence choice, the download catalog, and the advanced
 * switches behind one Done button instead of separate popups each with
 * their own save step, so opening Advanced does not lose an unsaved pick.
 *
 * Only one can be open: the opener asks `claimModelsHubOpen` first, and a second request while one is
 * open (or on its way) does nothing.
 *
 * Does not: Install Ollama itself, or actually download a model — the
 * browse-and-pull screen is a separate component (PullModelsModal) that
 * this file only hosts and asks to save on Done.
 *
 * Gotchas:
 * - Under Steam's parental lock neither licence switch moves, by any road: the lock is read at the press.
 * - While the Browse screen is open with nothing queued to pull, Done
 *   means "save the licence pick and close", not "pull" — see handleDone.
 *   PullModelsModal reports back through onFooterStateChange whether
 *   something is actually queued (hasQueuedPull), and this file only lets
 *   Done act as "Pull selected" once it is.
 * - The licence pick (the three-tier choice) is one of the filters column's rows
 *   inside PullModelsModal (a column beside the list), wired here the
 *   draft-until-Done way. There is no separate "Policy" section.
 * - There is no Browse/Advanced section-button row: with only two sections, a row of buttons
 *   costs the same height however few there are (two buttons stretch to fill the row exactly
 *   like three would). Advanced is a small link on the title's line instead (ModelsHubTitleTools.tsx, with
 *   the count line Browse reports up). It sits in a
 *   Focusable of its own so Up from the top of Browse (the
 *   try-order switch, the first row) can hand the ring to it by Steam's own transfer, never a plain
 *   focus() across containers. Its one move of its own is Down, into Browse's first switch, so Down
 *   and Up mirror each other. On the Advanced screen Down is Steam's own.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ConfirmModal } from "@decky/ui";
import { DEFAULT_MODEL_POLICY_TIER, type ModelPolicyTierId } from "./modelPolicy";
import { useModelPolicyTierDraft } from "./ModelPolicyTierPanel";
import {
  ModelRoutingAdvancedPanel,
  useModelRoutingAdvancedDraft,
} from "./ModelRoutingAdvancedPanel";
import { PullModelsModal, type PullModelsFooterState } from "./pull-box/PullModelsModal";
import type { PullModelsCounts } from "./pull-box/PullModelsCountLine";
import { HUB_BODY_MAX_HEIGHT } from "./pull-box/pullModelsBoxRoom";
import { ModelsHubTitleTools } from "./ModelsHubTitleTools";
import { BonsaiModalScope } from "../../shared/BonsaiModalScope";
import { peekModalReturnFocus, rememberModalReturnFocus } from "../../shared/dpad/modalReturnFocusRegistry";
import type { TryOrderHost } from "./useTryOrderPlaces";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { handRingTo } from "./pull-box/pullModelsBoxMemory";
import { kidsLocked } from "../permissions/pressedAllow";
import { sayKidsLockKeepsSwitch } from "./kidsLockSwitches";

export type OllamaModelsHubSection = "policy" | "browse" | "advanced";

export type OllamaModelsHubModalProps = {
  initialSection?: OllamaModelsHubSection;
  activeRoutingTag: string | null;
  modelPolicyTier: ModelPolicyTierId;
  modelPolicyNonFossUnlocked: boolean;
  modelAllowHighVramFallbacks: boolean;
  onCommitOllamaModelsHub: (patch: {
    modelPolicyTier: ModelPolicyTierId;
    modelPolicyNonFossUnlocked: boolean;
    modelAllowHighVramFallbacks: boolean;
  }) => void | Promise<void>;
  onReadModelPolicy: () => void;
  onApplyTier2MultimodalPolicy?: () => void | Promise<void>;
  onBeforeNestedDeckyModal?: () => void;
  onCompleteNestedDeckyModalClose?: (close: () => void) => void;
  onClose: () => void;
  /** Which computer answers and the saved try orders: with it, Browse shows the Text / Pictures switch and each model's place. */
  tryOrderHost?: TryOrderHost;
};

/*
 * One box at a time (without this, a second AI models box, opened from "Browse models..." under the
 * one "AI models" opened, would stack on the first). A box
 * counts itself while it is on the page, by its own mount and unmount, so every way it closes (Done,
 * Cancel, a pull, Steam taking its popups down) frees the next open. Between the open request and the
 * box's first draw the request itself holds the place, for a moment only, so a box that never draws
 * cannot lock the opener for good.
 */
let hubsOnPage = 0;
let askedAt: number | null = null;
const ASK_HOLDS_MS = 1500;

/** The opener asks this first: true (and the place is held) when no AI models box is open or on its way. */
export function claimModelsHubOpen(now: number = Date.now()): boolean {
  if (hubsOnPage > 0) return false;
  if (askedAt !== null && now - askedAt < ASK_HOLDS_MS) return false;
  askedAt = now;
  return true;
}

/**
 * Unified fullscreen hub: the browse/pull table (licence choice included, as a filter) and
 * advanced routing.
 */
export function OllamaModelsHubModal(props: OllamaModelsHubModalProps) {
  const {
    initialSection = "browse",
    activeRoutingTag,
    modelPolicyTier,
    modelPolicyNonFossUnlocked,
    modelAllowHighVramFallbacks,
    onCommitOllamaModelsHub,
    onReadModelPolicy,
    onApplyTier2MultimodalPolicy,
    onBeforeNestedDeckyModal,
    onCompleteNestedDeckyModalClose,
    onClose,
    tryOrderHost,
  } = props;

  // Counts this box while it is on the page (see claimModelsHubOpen).
  useEffect(() => {
    hubsOnPage += 1;
    askedAt = null;
    return () => {
      hubsOnPage -= 1;
    };
  }, []);

  // "policy" is not a section: the licence choice is the filters column's Licence group, inside Browse. A caller
  // still asking for "policy" lands on plain Browse. It must not force the filters open with the ring on the first
  // licence row (a "jump straight to the licence pick" shortcut): measured on the Deck, that left the ring one
  // press away from changing the licence filter with nothing pressed to put it there, on 3 of 3 tries through
  // "Manage AI models..." and never through "Browse models..." though both open the same screen
  // (workshop:test-evidence/plan70-RING-ON-FILTER-2c1.json). Both routes open the same way, ring on "Advanced ›".
  // The filters are a column that is always on screen, so nothing is left to open.
  const [section, setSection] = useState<Exclude<OllamaModelsHubSection, "policy">>(
    initialSection === "policy" ? "browse" : initialSection
  );
  const { draftTier, draftTierRef, setDraft } = useModelPolicyTierDraft(modelPolicyTier);
  /**
   * The Advanced switch "Use models bonsAI does not know". Off puts "Open source only" back as it was when the switch was
   * turned on, so trying it leaves nothing looser behind. On from an earlier visit, that is not known: the strict default.
   */
  const tierBeforeUnknownRef = useRef<ModelPolicyTierId>(DEFAULT_MODEL_POLICY_TIER);
  const setUseUnknownModels = useCallback(
    (on: boolean) => {
      // The switch is drawn greyed under the lock; this covers a lock that came on since it was drawn.
      if (kidsLocked()) return sayKidsLockKeepsSwitch();
      if (on && draftTierRef.current !== "non_foss") tierBeforeUnknownRef.current = draftTierRef.current;
      setDraft(on ? "non_foss" : tierBeforeUnknownRef.current);
    },
    [draftTierRef, setDraft]
  );
  const { draftHighVram, setDraftHighVram } = useModelRoutingAdvancedDraft(modelAllowHighVramFallbacks);

  // The Advanced switch is a draft until Done, so the box marks "Skipped: too big" from the draft, not the saved value.
  const hostWithDraft = useMemo(
    () => (tryOrderHost ? { ...tryOrderHost, modelAllowHighVramFallbacks: draftHighVram } : undefined),
    [tryOrderHost, draftHighVram],
  );
  const [browseFooter, setBrowseFooter] = useState<PullModelsFooterState>({
    okText: "Pull selected",
    onOk: () => {},
    okDisabled: true,
    hasQueuedPull: false,
  });

  /** Browse's count line, drawn beside the title; Browse reports it only when a number changes. */
  const [counts, setCounts] = useState<PullModelsCounts | null>(null);

  const draftHighVramRef = useRef(modelAllowHighVramFallbacks);
  draftHighVramRef.current = draftHighVram;

  const handleBrowseFooterChange = useCallback((state: PullModelsFooterState) => {
    setBrowseFooter(state);
  }, []);

  const draftPatch = useCallback(
    () => ({
      modelPolicyTier: draftTierRef.current,
      // The saved pair must agree or the save puts the level back: the Advanced switch is the level, nothing else sets it.
      modelPolicyNonFossUnlocked: draftTierRef.current === "non_foss",
      modelAllowHighVramFallbacks: draftHighVramRef.current,
    }),
    [draftTierRef]
  );
  /** The draft as last saved (or as it stood when the screen opened), to tell whether one is pending. */
  const lastSavedDraftRef = useRef(
    JSON.stringify({ modelPolicyTier, modelPolicyNonFossUnlocked, modelAllowHighVramFallbacks })
  );
  /** What was saved when the screen opened: where Cancel puts things back to (see handleHubClose). */
  const openedPatchRef = useRef({ modelPolicyTier, modelPolicyNonFossUnlocked, modelAllowHighVramFallbacks });
  const openedJsonRef = useRef(lastSavedDraftRef.current);

  const commitPolicyAndAdvanced = useCallback(async () => {
    const patch = draftPatch();
    await onCommitOllamaModelsHub(patch);
    lastSavedDraftRef.current = JSON.stringify(patch);
  }, [draftPatch, onCommitOllamaModelsHub]);

  /*
   * A typed-name pull closes this screen by itself (PullModelsModal's onPullAccepted), without
   * Done. That close would drop the licence + Advanced draft: with "Allow high-VRAM models in routing"
   * turned on, the typed Pull closed the screen and the switch read off again on reopening --
   * the one pull the switch was meant for merged into the try order without it. So a pending draft
   * is saved before that close, the same save Done makes.
   */
  /*
   * Which button opened this screen, read once as it opens (the button remembers itself in
   * modalReturnFocusRegistry.ts as it is pressed). A box raised from inside this screen -- the
   * "Turn off Open source only?" box a queued model can open -- closes through the same shell
   * close, which uses the remembered button up. Once a box has used it up, Cancel or Done would close this screen
   * with nothing left to return to and the ring would go to the tab rail. So the id is put
   * back just before this screen's own close whenever a box has used it up.
   */
  const openerRef = useRef(peekModalReturnFocus());
  const closeHub = useCallback(() => {
    if (openerRef.current && peekModalReturnFocus() === null) rememberModalReturnFocus(openerRef.current);
    onClose();
  }, [onClose]);

  const handleHubClose = useCallback(
    (reason: string) => {
      if (reason === "pullAccepted" && JSON.stringify(draftPatch()) !== lastSavedDraftRef.current) {
        void commitPolicyAndAdvanced()
          .catch((err) => console.error("save_settings failed (AI models hub, pull close)", err))
          .finally(() => closeHub());
        return;
      }
      /*
       * Cancel means "as it was when I opened this". Licence and Advanced picks are a draft until
       * Done, which Cancel drops -- but "Pull selected" saves the draft first (the pull needs it),
       * so a pull declined at its own box and then Cancel left the new licence in the saved file
       * while the reopened screen showed the old one. If
       * anything was saved during this visit, put the opening values back before closing.
       */
      if ((reason === "cancel" || reason === "browseCancel") && lastSavedDraftRef.current !== openedJsonRef.current) {
        void Promise.resolve(onCommitOllamaModelsHub(openedPatchRef.current))
          .then(() => {
            lastSavedDraftRef.current = openedJsonRef.current;
          })
          .catch((err) => console.error("save_settings failed (AI models hub, Cancel restore)", err))
          .finally(() => closeHub());
        return;
      }
      closeHub();
    },
    [commitPolicyAndAdvanced, draftPatch, closeHub, onCommitOllamaModelsHub]
  );

  /**
   * Done always saves the licence + advanced draft first, then either closes (nothing queued to
   * pull, or the Advanced screen) or hands off to PullModelsModal's own pull. Before the Filters
   * panel folded Policy in, saving that draft only ever happened from the Policy or Advanced
   * section's own Done press -- pressing Done while Browse had nothing queued left the tier
   * change unsaved. Committing unconditionally here closes that gap along with the move.
   */
  const handleDone = useCallback(() => {
    void commitPolicyAndAdvanced()
      .then(() => {
        if (section === "browse" && browseFooter.hasQueuedPull) {
          browseFooter.onOk();
          return;
        }
        handleHubClose("done");
      })
      .catch((err) => {
        console.error("save_settings failed (AI models hub Done)", err);
      });
  }, [section, browseFooter, commitPolicyAndAdvanced, handleHubClose]);

  /*
   * The three functions Browse is handed stay the same from one draw to the next. Browse rebuilds its
   * queued-pull handler whenever one of them changes and reports its footer up whenever that handler
   * changes, and the report draws this screen again: written inline, a new function each draw kept the
   * screen drawing itself for as long as it was open (OllamaModelsHubModal.renderLoop.test.tsx).
   */
  const applyTier2FromBrowse = useCallback(async () => {
    // "Allow this model?" turns "Open source only" off, which the lock does not let happen.
    if (kidsLocked()) return sayKidsLockKeepsSwitch();
    setDraft("open_weight");
    await onApplyTier2MultimodalPolicy?.();
  }, [setDraft, onApplyTier2MultimodalPolicy]);
  const browseCancel = useCallback(() => handleHubClose("browseCancel"), [handleHubClose]);
  const browsePullAccepted = useCallback(() => handleHubClose("pullAccepted"), [handleHubClose]);
  /** The Advanced link's nav node: Up from the top of Browse hands the ring here by Steam's transfer. */
  const advancedNavRef = useRef<NavRefHolder["current"]>(null);
  const upToAdvanced = useCallback(() => handRingTo(advancedNavRef), []);
  /** Down from Advanced: Browse's first switch (Browse fills this while drawn). */
  const browseDownFromAboveRef = useRef<(() => boolean) | null>(null);
  const downFromAdvanced = useCallback(() => browseDownFromAboveRef.current?.() ?? false, []);

  const toggleAdvanced = useCallback(() => {
    setSection((current) => (current === "advanced" ? "browse" : "advanced"));
  }, []);

  const okButtonText = section === "browse" && browseFooter.hasQueuedPull ? browseFooter.okText : "Done";
  const okDisabled = section === "browse" && browseFooter.hasQueuedPull ? browseFooter.okDisabled : false;

  return (
    <ConfirmModal
      strTitle="AI models"
      strDescription={
        <BonsaiModalScope className="bonsai-models-hub-shell bonsai-prose">
        <ModelsHubTitleTools
          counts={section === "browse" ? counts : null}
          advancedOpen={section === "advanced"}
          onToggleAdvanced={toggleAdvanced}
          onMoveDown={downFromAdvanced}
          navRef={advancedNavRef}
        />
        <div
          className="bonsai-models-hub-body"
          style={{
            display: "flex",
            flexDirection: "column",
            textAlign: "left",
            maxHeight: HUB_BODY_MAX_HEIGHT,
            overflowY: "auto",
          }}
        >
          {section === "browse" ? (
            <PullModelsModal
              embedded
              activeRoutingTag={activeRoutingTag}
              modelPolicyTier={draftTier}
              onSelectModelPolicyTier={setDraft}
              onApplyTier2Policy={applyTier2FromBrowse}
              onBeforeNestedDeckyModal={onBeforeNestedDeckyModal}
              onCompleteNestedDeckyModalClose={onCompleteNestedDeckyModalClose}
              onCancel={browseCancel}
              onPullAccepted={browsePullAccepted}
              onFooterStateChange={handleBrowseFooterChange}
              onCountsChange={setCounts}
              onMoveUpFromTop={upToAdvanced}
              downFromAboveRef={browseDownFromAboveRef}
              tryOrderHost={hostWithDraft}
            />
          ) : null}
          {section === "advanced" ? (
            <ModelRoutingAdvancedPanel
              modelPolicyTier={draftTier}
              modelAllowHighVramFallbacks={draftHighVram}
              onModelAllowHighVramFallbacksChange={setDraftHighVram}
              onUseUnknownModelsChange={setUseUnknownModels}
              onReadModelPolicy={onReadModelPolicy}
            />
          ) : null}
        </div>
        </BonsaiModalScope>
      }
      strOKButtonText={okButtonText}
      strCancelButtonText="Cancel"
      onOK={() => {
        if (okDisabled) return;
        handleDone();
      }}
      onCancel={() => handleHubClose("cancel")}
    />
  );
}
