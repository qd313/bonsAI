/**
 * Title: Answer language picker
 *
 * Purpose: The row where you choose what language the AI
 * writes its answers in. This is separate from Steam's own display language —
 * you can run Steam in English and still have the AI answer in Spanish, or
 * leave it on "Same as Steam" so it always matches whatever language Steam is
 * set to. It is one line: Steam's dropdown, the full width of the row, with the
 * chosen language and its chevron and no label of its own (the section draws one above it);
 * while the ring is on it, the hint text opens
 * under it and spells out which language is actually in effect right now, so
 * "Same as Steam" is never a guess. The hint closes when the ring leaves. Once
 * Steam's list closes, by a pick or by B, the ring comes back to this row.
 *
 * Used for: About in Settings (settings/sections/AboutSection.tsx).
 *
 * Solves: One place that owns both the dropdown's choices and the "here's
 * what that means right now" hint text, so the two can never end up saying
 * different things.
 *
 * Does not: Change the language of the plugin's own menus and buttons — that
 * follows Steam's own display language and is handled elsewhere (the i18n
 * keys and steamLanguages).
 */
import React, { useMemo } from "react";
import { Dropdown, Focusable } from "@decky/ui";
import {
  buildReplyLanguageDropdownOptions,
  REPLY_LANGUAGE_FOLLOW_SYSTEM,
  replyLanguageLabel,
  type ReplyLanguageId,
} from "../../shared/i18n/steamLanguages";
import { t as translate } from "../../shared/i18n/i18n";
import { bonsaiSettingRowNav } from "../search-tab/bonsaiSettingRowNav";
import { useRevealWhileRinged } from "./AboutRevealRow";
import { useLanguageRowReturn } from "./languageRowReturn";
import { scaledSteamWords } from "../../shared/text-size/scaledSteamWords";

type Props = {
  replyLanguage: ReplyLanguageId;
  onReplyLanguageChange: (next: ReplyLanguageId) => void;
  /** Steam has just opened its list: the moment to take the note of the screen (see the header). */
  onReplyLanguageMenuOpened?: () => void;
  effectiveLang: string;
  steamClientLanguageLabel: string;
  onMoveUp: () => boolean;
  onMoveDown: () => boolean;
};

/** What the list and its button call "follow Steam's language". */
const SAME_AS_STEAM = "Same as Steam";

/**
 * The one-line row, plus the hint text that opens under it while the ring is on it.
 *
 * In: the language currently chosen, a callback to run when the user picks a
 * different one, the language currently in effect (it translates the
 * hint text itself), and the label Steam reports for its own display
 * language (shown only when "follow system" is the current choice).
 * Out: the full-width dropdown and (ring on the row) the hint lines.
 *
 * What can go wrong: nothing talks to the backend from here. The list of
 * choices is fixed and built once by buildReplyLanguageDropdownOptions(), and
 * picking one only calls onReplyLanguageChange — saving the choice happens
 * wherever that callback leads, not in this file.
 */
export const ReplyLanguagePicker: React.FC<Props> = ({
  replyLanguage,
  onReplyLanguageChange,
  onReplyLanguageMenuOpened,
  effectiveLang,
  steamClientLanguageLabel,
  onMoveUp,
  onMoveDown,
}) => {
  const options = useMemo(
    () =>
      buildReplyLanguageDropdownOptions().map((o) =>
        o.data === REPLY_LANGUAGE_FOLLOW_SYSTEM ? { ...o, label: SAME_AS_STEAM } : o,
      ),
    [],
  );
  // Decky Dropdown matches selectedOption against each option's `.data`, not the full option object.
  const selectedOption = replyLanguage;
  const shownLabel = replyLanguage === REPLY_LANGUAGE_FOLLOW_SYSTEM ? SAME_AS_STEAM : replyLanguageLabel(replyLanguage);

  const hint = translate("about.replyLanguage.hint", effectiveLang);
  const systemLine =
    replyLanguage === REPLY_LANGUAGE_FOLLOW_SYSTEM
      ? translate("about.replyLanguage.systemDetected", effectiveLang, {
          name: steamClientLanguageLabel,
        })
      : null;

  const { open, focusProps } = useRevealWhileRinged();
  const { rowRef, noteListOpened } = useLanguageRowReturn();

  return (
        <div ref={rowRef} className="bonsai-about-item" data-bonsai-about-item="language">
          <Focusable
            className="bonsai-about-lang"
            data-bonsai-about-language-dropdown="1"
            {...focusProps}
            {...({ onMoveUp, onMoveDown, navRef: bonsaiSettingRowNav("answer-language") } as Record<string, unknown>)}
          >
            <Dropdown
              rgOptions={options}
              selectedOption={selectedOption}
              onMenuOpened={() => {
                noteListOpened();
                onReplyLanguageMenuOpened?.();
              }}
              onChange={(opt) => onReplyLanguageChange((opt.data as ReplyLanguageId) ?? REPLY_LANGUAGE_FOLLOW_SYSTEM)}
              strDefaultLabel={shownLabel}
              renderButtonValue={() => scaledSteamWords(shownLabel, 16)}
            />
          </Focusable>
          {open ? (
            <div className="bonsai-about-reveal" data-bonsai-about-reveal="language">
              {hint}
              {systemLine ? <span className="bonsai-about-reveal-note">{systemLine}</span> : null}
            </div>
          ) : null}
        </div>
  );
};
