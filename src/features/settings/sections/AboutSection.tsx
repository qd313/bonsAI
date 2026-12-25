/**
 * Title: Settings tab -- the About section's rows
 *
 * Purpose: The rows inside the folded "About" section of Settings. Empty for now: the text, the reply language
 * list and the links still live on the About tab (about/AboutTab.tsx), and the section is hidden
 * (permissionsAndAboutSwitch.ts) until they are drawn here.
 *
 * Used for: SettingsTab, inside the "about" FoldedSection; useSettingsTabFocus.ts reads `ABOUT_LAST_STOP`.
 *
 * Solves: Gives the move its own file and its values, so filling it touches this file and not the tab.
 *
 * Does not: Draw anything yet.
 *
 * Focus: When rows are drawn here, the first one hands Up to the section's line (`onMoveUpFromFirst`) and the
 * last one hands Down on (`onMoveDownFromLast`; About is the last section, so to the floating Open all
 * button). The last row also needs a Steam node of its own, `navRef: bonsaiSettingRowNav(ABOUT_LAST_STOP)` on a
 * `Focusable` around it: Up from the floating button uses it while the page has lost the browser's focus, and
 * stops on the section's line without it.
 *
 * Gotchas: Picking a reply language rebuilds the whole screen. The About tab keeps the pick by patching the
 * waiting note and saving the one field at once (useAboutTabPayload.tsx); `onReplyLanguageChange` here is the
 * plain setter, so the rows drawn here must do the same.
 */
import React from "react";

import type { UiStringKey } from "../../../shared/i18n/keys";
import type { ReplyLanguageId } from "../../../shared/i18n/replyLanguage";

/** About's last row's own Steam node (useSettingsTabFocus.ts reads it). */
export const ABOUT_LAST_STOP = "about-last-stop";

/** The values the About tab is handed today (useAboutTabPayload.tsx), passed on to this section. */
export type AboutSectionProps = {
  replyLanguage: ReplyLanguageId;
  onReplyLanguageChange: (next: ReplyLanguageId) => void;
  /** Call when Steam's language list opens: it notes the screen so the pick survives the redraw. */
  onReplyLanguageMenuOpened?: () => void;
  effectiveLang: string;
  steamClientLanguageLabel: string;
  t: (key: UiStringKey) => string;
};

type Props = AboutSectionProps & {
  /** Up from the first row: the section's line. */
  onMoveUpFromFirst: () => boolean;
  /** Down from the last row: the floating Open all button. */
  onMoveDownFromLast: () => boolean;
};

export const AboutSection: React.FC<Props> = () => null;
