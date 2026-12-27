/**
 * Title: One A, as Steam delivers it to the page
 *
 * Purpose: `vgp_onbuttondown` and `vgp_onok` on the control with the highlight, in the same millisecond (the Deck,
 * plan118-B0-SWALLOW-A). Steam's own answer to the "ok", the control's `onOKButton`, runs only when the event reaches the
 * control, so an "ok" the plugin stops on its way down does nothing, as on the Deck.
 *
 * Used for: questionBoxFastPress.test.tsx and cardFastPress.test.tsx.
 *
 * Does not: Click. A Decky button's click is the test's own to make.
 */
import { act } from "@testing-library/react";

import type { PanelNavEl, PanelPage } from "./lostFocusPanel";

const A = 1;

/** One press of `button` heard by whatever holds the highlight. Out: true when an A reached the control. */
export function hearButton(page: PanelPage, button = A): boolean {
  const at = page.ring() as PanelNavEl;
  const Custom = page.doc.defaultView!.CustomEvent as typeof CustomEvent;
  let reached = false;
  const steamAnswers = () => {
    reached = true;
    at.__nav?.onOKButton?.();
  };
  at.addEventListener("vgp_onok", steamAnswers, { once: true });
  act(() => {
    for (const type of button === A ? ["vgp_onbuttondown", "vgp_onok"] : ["vgp_onbuttondown"]) {
      at.dispatchEvent(new Custom(type, { detail: { button }, bubbles: true, cancelable: true }));
    }
  });
  at.removeEventListener("vgp_onok", steamAnswers);
  return reached;
}
