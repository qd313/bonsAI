/**
 * Title: The one bundle of styles a Steam popup carries with it
 *
 * Purpose: Every popup opened with Decky's showModal is drawn outside the plugin's own box, so none of the
 * plugin's usual stylesheet reaches it. This file joins the text-size root, the white focus rings, the AI
 * models table and the rename-a-chat popup's rules into the single string a popup brings along.
 *
 * Used for: shared/BonsaiModalScope.tsx, which puts the string into a style tag inside each popup. It is
 * reached through styles/bonsaiScopeStylesheet.ts, which re-exports it.
 *
 * Solves: Keeps the bundle with the shared styles, apart from the models table's own file
 * (features/models/pull-box/pullModelsStylesheet.ts).
 *
 * Does not: Build any rule itself. Each part comes from the file that owns it.
 */
import { buildChatSlotModalStylesheet } from "../features/chats/slots/chatSlotModal";
import { buildPullModelsStylesheet } from "../features/models/pull-box/pullModelsStylesheet";
import { buildGamepadFocusRingStylesheet } from "./gamepadFocusRing";
import { TEXT_SCALE_ROOT_CSS } from "./textPx";

/**
 * In: nothing.
 * Out: one combined CSS string — the focus rings, the Pull Models table,
 * and the rename-a-chat popup styling, joined together.
 * Can go wrong: nothing — always returns the same fixed string.
 *
 * Every popup opened with Decky's showModal renders outside the plugin's
 * normal box on screen, so none of the plugin's usual stylesheet reaches
 * it. This is the one function that gathers everything a popup might
 * need into a single string it can carry with it.
 */
export function buildModalPortalStylesheet(): string {
  return `${TEXT_SCALE_ROOT_CSS}${buildGamepadFocusRingStylesheet()}${buildPullModelsStylesheet()}${buildChatSlotModalStylesheet()}`;
}
