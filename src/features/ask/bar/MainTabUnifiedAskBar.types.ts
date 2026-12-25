/**
 * Title: The Ask bar's own prop shape
 *
 * Purpose: The prop type MainTabUnifiedAskBar takes, and the one small
 * helper that turns a screenshot media-permission error message into the
 * capability key the Permissions screen needs to jump to the right toggle.
 *
 * Used for: MainTabUnifiedAskBar.tsx only, and this file's own tests, which
 * build a props object to render the bar against.
 *
 * Solves: Keeps the (long) prop list and its one small helper out of the way
 * of the component body itself, so the file that draws the bar reads mostly
 * as drawing code.
 *
 * Does not: Decide anything about the bar's behavior — this is a type and a
 * pure string-matching function, nothing else.
 */
import React from "react";

import type { AskAttachment, OllamaContextUi } from "../../../types/bonsaiUi";
import type { AnswerControl } from "../../settings/bonsaiSettingsSchema";
import { PERMISSION_TOGGLE_LABELS, type BonsaiCapabilityKey } from "../../permissions/permissionDeepLink";

/** The mode button and its menu: what is chosen now, and what a pick does. */
export type AnswerMenu = {
  control: AnswerControl;
  onPick: (choice: AnswerControl) => void;
  /** Something in the Developer tab's tuning wins over the choice: the button carries a dot. */
  overruled?: boolean;
};

export type MainTabUnifiedAskBarProps = {
  fullBleedRowStyle: React.CSSProperties;
  presetCarouselHostRef: React.RefObject<HTMLDivElement | null>;
  unifiedInputHostRef: React.Ref<HTMLDivElement>;
  unifiedInputFieldLayerRef: React.Ref<HTMLDivElement>;
  unifiedInputMeasureRef: React.Ref<HTMLDivElement>;
  attachActionHostRef: React.Ref<HTMLDivElement>;
  askBarHostRef: React.Ref<HTMLDivElement>;
  unifiedInputSurfacePx: number;
  unifiedInput: string;
  usesNativeMultilineField: boolean;
  setIsUnifiedInputFocused: (v: boolean) => void;
  isUnifiedInputFocused: boolean;
  setUnifiedInput: React.Dispatch<React.SetStateAction<string>>;
  isAsking: boolean;
  ollamaIp: string;
  onAskOllama: (overrideQuestion?: string, opts?: { threadQuestionDisplay?: string }) => void | Promise<void>;
  onOpenScreenshotBrowser: () => void | Promise<void>;
  onTakeScreenshot: () => void | Promise<void>;
  onCancelAsk: () => void;
  onMicInput: () => void;
  voiceRecording?: boolean;
  voiceBusy?: "starting" | "finishing" | null;
  selectedAttachment: AskAttachment | null;
  setSelectedAttachment: React.Dispatch<React.SetStateAction<AskAttachment | null>>;
  clearUnifiedInput: () => void;
  showSearchClearButton: boolean;
  mediaError: string;
  isCapturingScreenshot?: boolean;
  mediaLibraryEnabled?: boolean;
  aiCharacterPadClass?: boolean;
  aiCharacterAvatarPresetId?: string | null;
  aiCharacterAvatarBadgeLetter?: string | null;
  onOpenCharacterPicker?: () => void;
  aiCharacterDebugLine?: string | null;
  answerMenu: AnswerMenu;
  onFocusHandlersReady?: (handlers: { focusUnifiedTextField: () => boolean }) => void;
  onNavigateToPermissions?: (capability: BonsaiCapabilityKey) => void;
  /** The running game, for the game tag in the box's strip (AskStripGameTag.tsx). */
  ollamaContext?: OllamaContextUi;
};

export function screenshotMediaErrorCapability(message: string): BonsaiCapabilityKey {
  if (message.includes(PERMISSION_TOGGLE_LABELS.game_context_read)) return "steam_logs_read";
  return "media_library_access";
}
