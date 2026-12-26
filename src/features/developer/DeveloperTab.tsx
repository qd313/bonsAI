/**
 * Title: Developer tab
 *
 * Purpose: The Developer tab, only visible once Developer Mode is turned
 * on. It is for troubleshooting and testing bonsAI itself: captured crash logs, which tab reopens the plugin,
 * whether app activity gets written to Desktop as a log file, and a handful of QA-only controls for
 * testing the preset chip carousel and the knowledge base. Its first section holds the three answer tuning rows,
 * the only thing here that changes how the AI answers.
 *
 * Folded: each section is one line (FoldedSection) showing a summary of its
 * values; A opens or closes it, several can be open at once, and a first visit starts with every section
 * closed. Inside, one line per setting; a row's longer words show in the help strip at the bottom of the
 * panel while the ring is on it; the floating Open all button opens or closes every section.
 *
 * Used for: The Developer tab in index.tsx, shown only when Developer Mode
 * is on.
 *
 * Solves: Keeps every troubleshooting and QA control in one out-of-the-way
 * tab that an ordinary user never sees, instead of scattered through the
 * tabs everyone uses.
 *
 * Does not: Change anything about how Ask works for a normal user (the tuning rows are on Auto unless a
 * person sets them, and go back to Auto when the tab is hidden) — most of
 * these rows exist to test or debug the plugin itself, and several are
 * gated behind their own developer settings and capabilities on top of
 * Developer Mode. Does not scroll the pane or move the ring when it appears: nothing in this tab or its
 * rows runs an effect that focuses or scrolls (a test pins that).
 *
 * How it works:
 *
 *     Answer tuning            <- answer style, length, thinking; each on Auto to begin with
 *     Knowledge base  <- only when a seed-install callback was passed in
 *     Diagnostics              <- HUD toggle, warm-at-boot, Steam Input jump, captured errors, loaded models
 *     Navigation               <- which tab reopens the plugin; sections that open as the D-pad walks
 *     Logging & exports        <- Desktop log level, auto-save chat, verbose Ask log, QA session-RAG
 *                                 chips + frozen test chips
 *
 * 1. The section names, summaries and every row's longer words live in developerTabFolds.ts. Each section's
 *    rows are a list (developerRowsDiagnostics.tsx, developerRowsLogging.tsx)
 *    drawn by SectionRows, which hands the first stop's Up to the section's line and the last stop's Down to
 *    the next line; Steam's own step along the tab's one column (FoldedColumn) does the rest.
 * 2. The "Tab to open on" and "App activity logging" rows are each a horizontal row of buttons built from a
 *    fixed option list; press one to select it, styled to show which is active. All the button rows are built
 *    through the shared `DeveloperOptionRow`.
 * 3. runInstallSeedKb() drives the one asynchronous action on this tab: it
 *    disables its own button while running, calls the passed-in
 *    onInstallSeedKnowledgeBase, and shows a toast only if that fails.
 * 4. Everything else here reads and writes one setting directly, with no local state of its own; every change
 *    goes straight back out through the setter it was handed. (There is no Animations section:
 *    chips always decode and answers always scramble, so there is nothing to set.)
 */
import React from "react";
import { toaster } from "@decky/api";
import { PanelSection } from "@decky/ui";
import type { DesktopAppLogLevel, TabResumeMode } from "../settings/bonsaiSettingsSchema";
import { formatDeckyRpcError } from "../../shared/deckyCall";
import type { BonsaiCapabilityKey } from "../permissions/permissionDeepLink";
import { FoldedColumn, FoldedSection, foldLineBelow, takeFoldLine } from "../folded-tabs/FoldedSection";
import { FoldAllButton } from "../folded-tabs/FoldAllButton";
import { TabHelpStrip } from "../folded-tabs/TabHelpStrip";
import {
  DEVELOPER_FOLD_TAB,
  developerSectionSummaries,
  developerSectionTitle,
  developerSectionsShown,
  type DeveloperSectionId,
} from "./developerTabFolds";
import { SectionRows, type DevRow } from "./developerRows";
import { diagnosticsRows, kbRows } from "./developerRowsDiagnostics";
import { loggingRows, navigationRows } from "./developerRowsLogging";
import { tuningRows, type AnswerTuning } from "./developerRowsTuning";
import { useDeveloperTabFocus } from "./useDeveloperTabFocus";
import { useOpenSectionsAsYouWalk } from "../settings/openSectionsAsYouWalkSignal";
import type { DeveloperConnectionStatus } from "../ai-connection/developerConnectionStatus";

export type { DeveloperConnectionStatus };

export type DeveloperTabProps = {
  capturedErrors: string[];
  onClearErrors: () => void;
  onSteamInputPhase1Jump?: () => void;
  lastConnectionStatus?: DeveloperConnectionStatus | null;

  desktopDebugNoteAutoSave: boolean;
  setDesktopDebugNoteAutoSave: (v: boolean) => void;
  desktopAskVerboseLogging: boolean;
  setDesktopAskVerboseLogging: (v: boolean) => void;
  desktopAppLogLevel: DesktopAppLogLevel;
  setDesktopAppLogLevel: (v: DesktopAppLogLevel) => void;
  filesystemWrite: boolean;
  onJumpToPermission?: (capability: BonsaiCapabilityKey) => void;

  showOnscreenDebugHud: boolean;
  setShowOnscreenDebugHud: (v: boolean) => void;
  devForceSessionRagChips: boolean;
  setDevForceSessionRagChips: (v: boolean) => void;
  /** Warm the default Ask model into memory at boot so the first question skips the cold load. */
  devPreloadAskModel: boolean;
  setDevPreloadAskModel: (v: boolean) => void;
  /** QA: exact questions pinned into the preset carousel, in order. Empty means normal sampling. */
  devFrozenTestChips: string[];
  setDevFrozenTestChips: (v: string[]) => void;
  ragHybridRetrievalEnabled: boolean;
  setRagHybridRetrievalEnabled: (v: boolean) => void;
  tabResumeMode: TabResumeMode;
  setTabResumeMode: (v: TabResumeMode) => void;
  /** The Answer tuning section's three values and their setters. */
  tuning: AnswerTuning;
  /** Dev/QA: install seed KB from Deck path (build.ps1 deploy). */
  onInstallSeedKnowledgeBase?: () => Promise<void>;
};

/**
 * The whole tab. See "How it works" above for the layout and flow.
 *
 * In: every developer-facing setting this tab shows, plus a setter for
 * each one, the list of captured runtime errors and a callback to clear
 * them, and the last connection test's result (used only to list which
 * models are currently loaded).
 * Out: the folded sections in the order drawn above, the help strip and the Open all button.
 *
 * What can go wrong: nothing here talks to the backend except
 * runInstallSeedKb() — every other row is a direct settings read/write.
 */
export const DeveloperTab: React.FC<DeveloperTabProps> = (props) => {
  const { capturedErrors, onClearErrors, onSteamInputPhase1Jump, lastConnectionStatus, onInstallSeedKnowledgeBase } = props;
  const [seedKbBusy, setSeedKbBusy] = React.useState(false);

  const runInstallSeedKb = () => {
    if (!onInstallSeedKnowledgeBase || seedKbBusy) return;
    setSeedKbBusy(true);
    void onInstallSeedKnowledgeBase()
      .catch((e: unknown) => {
        toaster.toast({
          title: "Seed KB install failed",
          body: formatDeckyRpcError(e),
          duration: 8000,
        });
      })
      .finally(() => setSeedKbBusy(false));
  };

  const shown = developerSectionsShown(Boolean(onInstallSeedKnowledgeBase));
  const { chain, hostsFor } = useDeveloperTabFocus(shown.map((s) => s.id));
  /* Not a prop: the settings hook publishes it with its setter (openSectionsAsYouWalkSignal.ts says why). */
  const [openSectionsAsYouWalk, setOpenSectionsAsYouWalk] = useOpenSectionsAsYouWalk();
  const summaries = developerSectionSummaries({
    tuneMode: props.tuning.tuneMode,
    tuneLength: props.tuning.tuneLength,
    tuneThinking: props.tuning.tuneThinking,
    hasSeedKb: Boolean(onInstallSeedKnowledgeBase),
    ragHybridRetrievalEnabled: props.ragHybridRetrievalEnabled,
    showOnscreenDebugHud: props.showOnscreenDebugHud,
    devPreloadAskModel: props.devPreloadAskModel,
    tabResumeMode: props.tabResumeMode,
    desktopAppLogLevel: props.desktopAppLogLevel,
    desktopDebugNoteAutoSave: props.desktopDebugNoteAutoSave,
    desktopAskVerboseLogging: props.desktopAskVerboseLogging,
    devForceSessionRagChips: props.devForceSessionRagChips,
  });

  const rowsFor = (id: DeveloperSectionId): DevRow[] => {
    switch (id) {
      case "tune":
        return tuningRows(props.tuning);
      case "kb":
        return kbRows({
          seedKbBusy,
          onInstall: runInstallSeedKb,
          hybrid: props.ragHybridRetrievalEnabled,
          setHybrid: props.setRagHybridRetrievalEnabled,
        });
      case "diagnostics":
        return diagnosticsRows({
          hud: props.showOnscreenDebugHud,
          setHud: props.setShowOnscreenDebugHud,
          warm: props.devPreloadAskModel,
          setWarm: props.setDevPreloadAskModel,
          onSteamInputPhase1Jump,
          capturedErrors,
          onClearErrors,
          lastConnectionStatus,
        });
      case "navigation":
        return navigationRows({
          tabResumeMode: props.tabResumeMode,
          setTabResumeMode: props.setTabResumeMode,
          openSectionsAsYouWalk,
          setOpenSectionsAsYouWalk,
        });
      case "logging":
        return loggingRows({
          desktopAppLogLevel: props.desktopAppLogLevel,
          setDesktopAppLogLevel: props.setDesktopAppLogLevel,
          filesystemWrite: props.filesystemWrite,
          onJumpToPermission: props.onJumpToPermission,
          autoSave: props.desktopDebugNoteAutoSave,
          setAutoSave: props.setDesktopDebugNoteAutoSave,
          verbose: props.desktopAskVerboseLogging,
          setVerbose: props.setDesktopAskVerboseLogging,
          forceChips: props.devForceSessionRagChips,
          setForceChips: props.setDevForceSessionRagChips,
          frozenChips: props.devFrozenTestChips,
          setFrozenChips: props.setDevFrozenTestChips,
        });
    }
  };

  return (
    <div
      className="bonsai-tab-panel-shell bonsai-tab-panel-shell--tight bonsai-settings-section-stack bonsai-folded-tab"
      data-bonsai-tab-panel="developer"
    >
      <FoldedColumn>
        {shown.map((section) => (
          <FoldedSection
            key={section.id}
            tab={DEVELOPER_FOLD_TAB}
            chain={chain}
            id={section.id}
            title={developerSectionTitle(section.id)}
            summary={summaries[section.id]}
          >
            {/* The same PanelSection the Settings tab wraps each section in: it is what gives the rows their
                16 px side gap. Without it the Developer rows run flush against both panel edges. */}
            <PanelSection>
              <SectionRows
                rows={rowsFor(section.id)}
                wiring={{
                  up: () => takeFoldLine(DEVELOPER_FOLD_TAB, section.id),
                  down: () => foldLineBelow(DEVELOPER_FOLD_TAB, chain, section.id),
                  hosts: hostsFor(section.id),
                }}
              />
            </PanelSection>
          </FoldedSection>
        ))}
      </FoldedColumn>

      {/* Room under the last line, so the last rows can scroll up clear of the strip and the button. */}
      <div className="bonsai-fold-tail" aria-hidden="true" />
      <TabHelpStrip tab={DEVELOPER_FOLD_TAB}>
        <FoldAllButton tab={DEVELOPER_FOLD_TAB} chain={chain} />
      </TabHelpStrip>
    </div>
  );
};
