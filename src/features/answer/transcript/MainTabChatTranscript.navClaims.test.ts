/**
 * Title: Which D-pad presses the transcript claims
 *
 * Purpose: Pin the presses the transcript's own helpers claim without drawing anything: Left on the "N earlier" row,
 * Up from the first archived header, and the Down and Up chain between the reply utility row and the permission-hint
 * row. Each block below is one old test file, with its own header above it.
 *
 * Used for: MainTabChatTranscript.tsx's earlierPillLeftNavHandlers, firstArchivedHeaderMoveUp and the
 * permission-hint focus helpers.
 *
 * Does not: draw the transcript (the drawing files do) or prove the ring moves on the device (the Deck does).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  earlierPillLeftNavHandlers,
  firstArchivedHeaderMoveUp,
  focusChatPermissionHintRow,
  focusDownFromReplyUtilityRowOrPermHint,
} from "./MainTabChatTranscript";
import { registerNavFocus, resetNavFocusRegistry, unregisterNavFocus } from "../../../shared/dpad/navFocusRegistry";

// Title: "N earlier" pill row Left-claim tests
// Purpose: Pin the fix for roadmap "Left on the collapsed-history row throws the highlight out
//          of the plugin" — the row must claim Left itself, or Steam's own "past the edge"
//          navigation carries the D-pad ring out to the Quick Access rail.
// Used for: MainTabChatTranscript.tsx's earlierPillLeftNavHandlers(), wired onto the
//           "N earlier" row's Focusable alongside its existing onActivate/onOKButton.
// Solves: Confirmed twice on device (workshop:test-evidence/round35-BUG-left-from-earlier-pill-
//         leaves-plugin.json and the retry file next to it): with the ring on the pill, Left
//         handed it to Steam's Quick Access rail because nothing on the row consumed the press.
//         Same shape as the Ollama sliders fixed 2026-09-04 (DeckFocusSlider.tsx) — claim the
//         move on `onMoveLeft` itself, the handler Steam actually invokes for a D-pad press.
// Does not: Prove the fix on-device. The Deck check this owes: with the ring on the "N earlier"
//           row, press Left and confirm the ring stays on the row rather than leaving the panel.
{

  describe('"N earlier" pill row claims Left', () => {
    it("reports the press handled on a real D-pad move (onMoveLeft, what Steam invokes)", () => {
      const handlers = earlierPillLeftNavHandlers();
      const onMoveLeft = handlers.onMoveLeft as () => boolean;
      expect(onMoveLeft()).toBe(true);
    });

    it("does not double-claim a GamepadEvent direction delivered to onButtonDown", () => {
      const handlers = earlierPillLeftNavHandlers();
      const onButtonDown = handlers.onButtonDown as (b: unknown) => boolean;
      expect(onButtonDown({ type: "gamepadbuttondown", detail: { button: 7 } })).toBe(false);
    });

    it("still claims a string-shaped Left press, which desktop keyboards deliver", () => {
      const handlers = earlierPillLeftNavHandlers();
      const onButtonDown = handlers.onButtonDown as (b: unknown) => boolean;
      expect(onButtonDown("ArrowLeft")).toBe(true);
    });

    it("leaves an unrelated button untouched", () => {
      const handlers = earlierPillLeftNavHandlers();
      const onButtonDown = handlers.onButtonDown as (b: unknown) => boolean;
      expect(onButtonDown("ArrowRight")).toBe(false);
    });
  });
}

// Title: First archived header: Up leaves for the stop above the chat
// Purpose: Pin the fix for roadmap "Up skips the answer sections and the chat slot row" (the
//          archived-header half) — Up from the first archived header must hand the ring to the
//          stop above the chat through the registry, the same shape the preset chips' `exitUp` uses.
//          That stop was the chat slot row; plan 84 step 5 removed the row, and it is the tab bar now.
// Used for: MainTabChatTranscript.tsx's firstArchivedHeaderMoveUp(turnIndex), wired onto
//           buildTurnHeaderElement's new onMoveUp prop for the archived-turn header.
// Solves: With the archive expanded, Up from the first archived header ran 18 presses to the tab
//         bar and Decky's back button without the chat slot row ever taking the ring, though two
//         Downs reach it normally (measured 2026-09-04). `turnIndex` (renderIndex plus the pill's
//         offset) is 0 only for the header that genuinely has nothing rendered above it.
// Does not: Prove the fix on-device. The Deck check this owes: with the archive expanded, put the
//           ring on the first archived question and press Up — it should land on the tab bar (the
//           chat slot row before plan 84 step 5), not walk out of the plugin.
{

  /** Stands in for whatever Steam populates a `navRef.current` with once a Focusable mounts. */
  function fakeNavHolder(result = true) {
    return { current: { TakeFocus: vi.fn(() => result) } };
  }

  describe("firstArchivedHeaderMoveUp", () => {
    afterEach(() => {
      resetNavFocusRegistry();
    });

    it("is undefined for any header that is not the first — Up keeps its ordinary default", () => {
      expect(firstArchivedHeaderMoveUp(1)).toBeUndefined();
      expect(firstArchivedHeaderMoveUp(2)).toBeUndefined();
    });

    it("hands Up from the first header to the tab bar above the chat, the saved-chats row being gone", () => {
      const holder = fakeNavHolder(true);
      registerNavFocus("tab-bar", holder);

      const onMoveUp = firstArchivedHeaderMoveUp(0);
      expect(onMoveUp).toBeTypeOf("function");
      expect(onMoveUp!()).toBe(true);
      expect(holder.current.TakeFocus).toHaveBeenCalledWith(true);

      unregisterNavFocus("tab-bar", holder);
    });

    it("reports the press unhandled when nothing is registered above the chat", () => {
      const onMoveUp = firstArchivedHeaderMoveUp(0);
      expect(onMoveUp!()).toBe(false);
    });
  });
}

// Title: Chat transcript permission-hint focus tests
// Purpose: Cover the D-pad Down/Up chain between the reply utility row, the troubleshooting Ask
//          hint row and the session context strip.
// Used for: MainTabChatTranscript.tsx focus-graph regression coverage.
// Solves: Neither permission-hint row was in the Down chain before the first fix — Down from Retry
//         or Copy jumped straight to the session context strip and skipped both (filed 2026-09-03,
//         roadmap: "The Open Permissions button under a blocked reply is not a D-pad stop";
//         runs/PERM-JUMP-01-a-find-open-permissions.json). That first fix (a registered button
//         handle plus `focusDeckOwner`) measured wrong on device 2026-09-04 (build 49241e7,
//         PERM-JUMP-01): the DOM focus moved but Steam's ring did not follow across the container
//         boundary, and separately the defensive `tabindex` stamp corrupted the wrapping Focusable
//         (Steam's real Focusables carry no `tabindex` attribute on device, so "stamp only when
//         absent" fired every time). `focusChatPermissionHintRow` is now `takeNavFocus` only against
//         two registered nav ids — tested here through the real `navFocusRegistry`, a fake nav node
//         standing in for whatever Steam would have populated `navRef.current` with, exactly like
//         useMainTabAskBarFocus.test.ts's "uses Steam's own transfer" case — never a page query or a
//         DOM `.focus()` call.
// Does not: Prove the fix on-device. The Deck check this owes is PERM-JUMP-01 / SMOKE-C.
{
  function mount(html: string): void {
    document.body.innerHTML = html;
  }

  /** Stands in for whatever Steam populates a `navRef.current` with once a Focusable mounts. */
  function fakeNavHolder(result = true) {
    return { current: { TakeFocus: vi.fn(() => result) } };
  }

  describe("focusChatPermissionHintRow", () => {
    beforeEach(() => {
      resetNavFocusRegistry();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      resetNavFocusRegistry();
    });

    it("returns false when neither permission-hint row is registered", () => {
      expect(focusChatPermissionHintRow()).toBe(false);
    });

    it("hands focus to the troubleshooting hint's registered nav node via TakeFocus", () => {
      const hint = fakeNavHolder();
      registerNavFocus("chat-perm-hint-troubleshoot", hint);

      expect(focusChatPermissionHintRow()).toBe(true);
      expect(hint.current.TakeFocus).toHaveBeenCalledWith(true);
    });

  });

  describe("focusDownFromReplyUtilityRowOrPermHint", () => {
    beforeEach(() => {
      resetNavFocusRegistry();
    });

    afterEach(() => {
      document.body.innerHTML = "";
      resetNavFocusRegistry();
    });

    it("still prefers this turn's own chip ladder over the permission-hint rows", () => {
      mount(`
      <div class="bonsai-chat-turn-slot">
        <div class="bonsai-chip-ladder"><button type="button">Ladder</button></div>
      </div>
    `);
      registerNavFocus("chat-perm-hint-troubleshoot", fakeNavHolder());
      const slot = document.querySelector<HTMLElement>(".bonsai-chat-turn-slot");
      expect(focusDownFromReplyUtilityRowOrPermHint(slot)).toBe(true);
      expect(document.activeElement?.textContent).toBe("Ladder");
    });

    it("falls back to the session context strip when no permission-hint row is registered either", () => {
      mount(`
      <div class="bonsai-chat-turn-slot"></div>
      <div class="bonsai-session-context-strip"></div>
    `);
      const slot = document.querySelector<HTMLElement>(".bonsai-chat-turn-slot");
      expect(focusDownFromReplyUtilityRowOrPermHint(slot)).toBe(true);
      expect(document.activeElement?.classList.contains("bonsai-session-context-strip")).toBe(true);
    });
  });
}
