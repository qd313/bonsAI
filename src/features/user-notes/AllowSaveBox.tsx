/**
 * Title: "May bonsAI save files to the Desktop?", in a box of its own before the save box
 *
 * Purpose: What "Save to Desktop note" opens while saving is off. Allow saves the switch and then hands on to the box
 * that saves the answer. Not now and B close this one with nothing saved; the next press asks again.
 *
 * Used for: useDesktopNoteSaveModal.tsx.
 *
 * Solves: A box that could only send the person to another tab to flip a switch.
 *
 * Does not: Save the answer (the next box does), or show under the Kids lock. A Steam box is drawn outside the plugin's
 * page, so it brings the card's styles along itself.
 *
 * Focus graph: two stops, Allow and Not now, with the highlight handed to Not now. Up, Down, Left on Allow and Right on
 * Not now hold: there is nothing else in the box.
 */
import { useRef } from "react";
import { Focusable, ModalRoot } from "@decky/ui";

import { BonsaiModalScope } from "../../shared/BonsaiModalScope";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { useConfirmGap } from "../../shared/useConfirmGap";
import { AllowCard } from "../permissions/AllowCard";
import { buildAllowCardSection } from "../permissions/allowCardStyles";
import { allowAndSave, useCardHighlight } from "../permissions/pressedAllow";
import { buildUserNotesSection } from "./userNotes";

const hold = () => true;

/*
 * In: what to do once saving is allowed, and what closes this box.
 * Out: the box.
 * What can go wrong: the save after Allow. The person gets one sentence, the box closes and nothing is saved.
 */
export function AllowSaveBox({ onAllowed, onClose }: { onAllowed: () => void; onClose: () => void }) {
  const notNowNav = useRef<NavRefHolder["current"]>(null);
  useCardHighlight(notNowNav, true);
  /* Steam first puts the highlight on Allow: an A still in flight from the menu must not allow. */
  const gap = useConfirmGap();
  const pressed = useRef(false);
  const gone = useRef(false);

  const close = () => {
    if (gone.current) return;
    gone.current = true;
    onClose();
  };
  const allow = async (press?: unknown) => {
    if (pressed.current || gone.current || !gap.allows("ok", press)) return;
    pressed.current = true;
    const saved = await allowAndSave({ filesystem_write: true }, "Saving to the Desktop is still off, so nothing was saved.");
    if (gone.current) return;
    if (!saved) return close();
    gone.current = true;
    onAllowed();
  };

  return (
    <ModalRoot onCancel={close}>
      <BonsaiModalScope>
        <style>{buildUserNotesSection() + buildAllowCardSection()}</style>
        <Focusable
          className="bonsai-allow-full"
          {...({ onMoveUp: hold, onMoveDown: hold, onMoveLeft: hold, onMoveRight: hold } as Record<string, unknown>)}
        >
          <AllowCard
            title="May bonsAI save files to the Desktop?"
            text="This answer goes in the folder bonsAI_logs there."
            onAllow={(press?: unknown) => void allow(press)}
            onNotNow={close}
            onBack={close}
            entryNav={notNowNav}
          />
        </Focusable>
      </BonsaiModalScope>
    </ModalRoot>
  );
}
