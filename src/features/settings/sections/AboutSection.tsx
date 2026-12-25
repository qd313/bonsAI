/**
 * Title: Settings tab -- the About section's rows
 *
 * Purpose: The rows inside the folded "About" section of Settings, in the shorter words of plan 117's board 22
 * (`fAbout` in docs/demos/mockup-board-22/src/78-four-tabs.js): two lines on what bonsAI is and that it is in
 * beta, then "Answer language" with Steam's list. The section is hidden (permissionsAndAboutSwitch.ts) while the
 * About tab still exists; the list is the tab's own piece, shared (about/AboutReplyLanguageSection.tsx).
 *
 * Used for: SettingsTab, inside the "about" FoldedSection; useSettingsTabFocus.ts reads `ABOUT_LAST_STOP`.
 *
 * Solves: Gives the move its own file and its values, so filling it touches this file and not the tab.
 *
 * Does not: Draw the About tab, or save any other setting.
 *
 * Focus: When rows are drawn here, the first one hands Up to the section's line (`onMoveUpFromFirst`) and the
 * last one hands Down on (`onMoveDownFromLast`; About is the last section, so to the floating Open all
 * button). The last row also needs a Steam node of its own, `navRef: bonsaiSettingRowNav(ABOUT_LAST_STOP)` on a
 * `Focusable` around it: Up from the floating button uses it while the page has lost the browser's focus, and
 * stops on the section's line without it.
 *
 * Gotchas: Picking a reply language rebuilds the whole screen. `onReplyLanguageChange` here is the plain setter,
 * so the pick goes through about/useReplyLanguagePick.ts, which also patches the waiting note and saves the one
 * field at once. The section stays open because the open sections are kept outside every component.
 */
import React from "react";
import { PanelSection, PanelSectionRow } from "@decky/ui";

import type { UiStringKey } from "../../../shared/i18n/keys";
import type { ReplyLanguageId } from "../../../shared/i18n/replyLanguage";
import { ReplyLanguagePicker } from "../../about/AboutReplyLanguageSection";
import { useReplyLanguagePick } from "../../about/useReplyLanguagePick";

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

export const AboutSection: React.FC<Props> = ({
  replyLanguage,
  onReplyLanguageChange,
  onReplyLanguageMenuOpened,
  effectiveLang,
  steamClientLanguageLabel,
  t,
  onMoveUpFromFirst,
}) => {
  const pickReplyLanguage = useReplyLanguagePick(onReplyLanguageChange);
  return (
    <PanelSection>
      <PanelSectionRow>
        <div className="bonsai-about-block">
          <div className="bonsai-about-blurb" data-bonsai-about-blurb="">
            An AI helper inside the Quick Access Menu. Ask about your game, your Deck and its settings.
          </div>
          <div className="bonsai-about-beta" data-bonsai-about-beta="">
            bonsAI is in beta. Check what the AI tells you before you rely on it.
          </div>
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <div>
          <div className="bonsai-about-answer-label">{t("about.answerLanguage.label")}</div>
          <ReplyLanguagePicker
            replyLanguage={replyLanguage}
            onReplyLanguageChange={pickReplyLanguage}
            onReplyLanguageMenuOpened={onReplyLanguageMenuOpened}
            effectiveLang={effectiveLang}
            steamClientLanguageLabel={steamClientLanguageLabel}
            followSystemLabel="Same as Steam"
            onMoveUp={onMoveUpFromFirst}
          />
        </div>
      </PanelSectionRow>
    </PanelSection>
  );
};
