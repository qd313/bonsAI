/**
 * Title: Settings tab -- the About section's rows
 *
 * Purpose: The rows inside the folded "About" section of Settings, in the shorter words of plan 117's board 22
 * (`fAbout` in docs/demos/mockup-board-22/src/78-four-tabs.js): two lines on what bonsAI is and that it is in
 * beta, then "Answer language" with Steam's list (about/ReplyLanguagePicker.tsx), then the links and the support
 * picture (about/AboutLinks.tsx).
 *
 * Used for: SettingsTab, inside the "about" FoldedSection; useSettingsTabFocus.ts reads `ABOUT_LAST_STOP`.
 *
 * Solves: Keeps About's rows and their values out of the tab's own file.
 *
 * Does not: Say the version (the section's line does, settingsTabFolds.ts), or save any other setting.
 *
 * Focus: The stops are the list, the three link buttons and the QR code; the two lines of text are not stops.
 * Up from the list is the section's line (`onMoveUpFromFirst`). Down from the list is Steam's transfer onto the
 * links block, whose first stop is GitHub (Steam's own step would pick the QR code, straight below). Down from
 * the last button and from the QR code is the floating Open all button (`onMoveDownFromLast`; About is the last
 * section). Up from that button comes back to the last button, not the QR code, which is only reached sideways:
 * the last button carries the Steam node `bonsaiSettingRowNav(ABOUT_LAST_STOP)` (useSettingsTabFocus.ts).
 *
 * Gotchas: Picking a reply language rebuilds the whole screen. `onReplyLanguageChange` here is the plain setter,
 * so the pick goes through about/useReplyLanguagePick.ts, which also patches the waiting note and saves the one
 * field at once. The section stays open because the open sections are kept outside every component.
 */
import React from "react";
import { PanelSection, PanelSectionRow } from "@decky/ui";

import type { UiStringKey } from "../../../shared/i18n/keys";
import type { ReplyLanguageId } from "../../../shared/i18n/replyLanguage";
import { takeNavFocus } from "../../../shared/dpad/navFocusRegistry";
import { AboutLinks } from "../../about/AboutLinks";
import { ReplyLanguagePicker } from "../../about/ReplyLanguagePicker";
import { useReplyLanguagePick } from "../../about/useReplyLanguagePick";
import { bonsaiSettingRowNav } from "../../search-tab/bonsaiSettingRowNav";

/** About's last row's own Steam node (useSettingsTabFocus.ts reads it). */
export const ABOUT_LAST_STOP = "about-last-stop";

/** The values this section is handed (useSettingsTabPayload.tsx passes them on). */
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
  onMoveDownFromLast,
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
            onMoveUp={onMoveUpFromFirst}
            onMoveDown={() => takeNavFocus("about-links")}
          />
        </div>
      </PanelSectionRow>
      <PanelSectionRow>
        <AboutLinks lastStopNav={bonsaiSettingRowNav(ABOUT_LAST_STOP)} onDownFromEnd={onMoveDownFromLast} />
      </PanelSectionRow>
    </PanelSection>
  );
};
