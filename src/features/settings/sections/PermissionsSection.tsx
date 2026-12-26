/**
 * Title: Settings tab -- the Permissions section's rows
 *
 * Purpose: The rows inside the folded "Permissions" section of Settings: one line of words, then the four switches a
 * person turns on before bonsAI may touch something (screenshots and game logs, the Desktop, the microphone, the
 * internet). While Steam's Kids lock is on, a banner says so and every switch is grey and shows off; what is saved
 * stays as it was.
 *
 * Used for: SettingsTab, inside the "permissions" FoldedSection. The first-time setup's own downloads switch
 * (FirstRunDownloadsSwitch.tsx) takes its longer line from here.
 *
 * Does not: Check a permission: the Python side does, before it lets a request through. Does not bring anybody here or
 * back: a "turn this on" link and Search do (bonsaiSettingJump.ts), and B goes back, so there is no Back button.
 *
 * Focus: Each switch sits in a `Focusable` with its own Steam node (bonsaiSettingRowNav, by the ids in
 * permissionDeepLink.ts), which is what a link and Search put the highlight on. Up from the first goes to the
 * section's line, Down from the last to the next line; in between Steam's own column. A download's bar is not
 * asked for here: more sections lie below, and with the bar taking Down nobody could
 * reach them. It comes at the tab's end, Down from the floating button, as on every folded tab.
 */
import React from "react";
import { PanelSection, PanelSectionRow } from "@decky/ui";

import type { BonsaiCapabilities } from "../bonsaiSettingsSchema";
import { DenseSwitchRow } from "../../folded-tabs/DenseRow";
import { PERMISSION_TOGGLE_LABELS, type BonsaiCapabilityKey, type PermissionFocusTargetId } from "../../permissions/permissionDeepLink";
import { bonsaiSettingRowNav } from "../../search-tab/bonsaiSettingRowNav";
import { textPx } from "../../../styles/textPx";

/** The values this section is handed (useSettingsTabPayload.tsx passes them on). */
export type PermissionsSectionProps = {
  capabilities: BonsaiCapabilities;
  setCapabilities: React.Dispatch<React.SetStateAction<BonsaiCapabilities>>;
  /** Steam's parental lock: every switch shows off. */
  kidsLockActive: boolean;
};

type Props = PermissionsSectionProps & {
  /** Up from the first row: the section's line. */
  onMoveUpFromFirst: () => boolean;
  /** Down from the last row: the next line. */
  onMoveDownFromLast: () => boolean;
};

const KIDS_LOCK_BANNER =
  "Parental controls active: every switch here is off. Ask still works with your local AI. " +
  "The switches come back when Steam unlocks. bonsAI does not filter what the AI says.";

/** The Internet downloads switch's longer line; the first-time setup shows the same. */
export const INTERNET_DOWNLOADS_HELP = "Lets bonsAI download the AI, its models and the knowledge base. Off: nothing downloads.";

/** The four switches, in order. The first one is two saved permissions, and is on only with both. */
const ROWS: ReadonlyArray<{ id: PermissionFocusTargetId; saves: readonly BonsaiCapabilityKey[]; help: string }> = [
  {
    id: "game_context_read",
    saves: ["media_library_access", "steam_logs_read"],
    help: "Lets bonsAI attach them to your questions for the AI.",
  },
  { id: "filesystem_write", saves: ["filesystem_write"], help: "Saves notes and logs in the folder bonsAI_logs." },
  {
    id: "microphone_access",
    saves: ["microphone_access"],
    help: "You speak your question. The sound stays on this Deck and is never saved.",
  },
  {
    id: "internet_downloads",
    saves: ["internet_downloads"],
    help: INTERNET_DOWNLOADS_HELP,
  },
];

const WORDS_STYLE: React.CSSProperties = { fontSize: textPx(12), lineHeight: 1.45, marginBottom: 4 };

/** The section's rows: the Kids lock's banner while it is on, the line of words, and the four switches. */
export const PermissionsSection: React.FC<Props> = ({
  capabilities,
  setCapabilities,
  kidsLockActive,
  onMoveUpFromFirst,
  onMoveDownFromLast,
}) => (
  <PanelSection>
    {kidsLockActive ? (
      <PanelSectionRow>
        <div style={{ ...WORDS_STYLE, color: "#f0c674" }} data-bonsai-kids-lock-banner="1">
          {KIDS_LOCK_BANNER}
        </div>
      </PanelSectionRow>
    ) : null}
    <PanelSectionRow>
      <div style={{ ...WORDS_STYLE, color: "#9fb7d5" }}>Everything here starts off until you turn it on.</div>
    </PanelSectionRow>
    {ROWS.map(({ id, saves, help }, i) => (
      <PanelSectionRow key={id}>
        <DenseSwitchRow
          label={PERMISSION_TOGGLE_LABELS[id]}
          help={help}
          checked={!kidsLockActive && saves.every((key) => capabilities[key])}
          disabled={kidsLockActive}
          onChange={(on) => {
            if (kidsLockActive) return;
            setCapabilities((before) => ({ ...before, ...Object.fromEntries(saves.map((key) => [key, on])) }));
          }}
          nav={{
            navRef: bonsaiSettingRowNav(id),
            ...(i === 0 ? { onMoveUp: onMoveUpFromFirst } : null),
            ...(i === ROWS.length - 1 ? { onMoveDown: onMoveDownFromLast } : null),
          }}
          navOnWrapper
        />
      </PanelSectionRow>
    ))}
  </PanelSection>
);
