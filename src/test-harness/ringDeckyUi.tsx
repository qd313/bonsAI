/**
 * Title: Steam's controls that keep their D-pad handlers and record every transfer of the ring
 * Purpose: The stand-in for `@decky/ui` in the screenshot offer's tests: each control keeps its move handlers on
 *          the element (`__nav`) and gets a handle with Steam's TakeFocus, so a test can press the pad and read
 *          which transfers were asked for, in order, and can make Steam refuse some of them.
 * Used for: FreshScreenshotChip.test.tsx and FreshScreenshotChip.ownCapture.test.tsx, through `vi.mock`.
 * Does not: Import anything of the plugin's: it is loaded while `@decky/ui` itself is being replaced, so the
 *           screen that uses it (freshScreenshotMain.tsx) is a file of its own.
 */
import React from "react";

export type Handlers = Partial<Record<"onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight", (e?: unknown) => unknown>>;
export type NavEl = HTMLElement & { __nav?: Handlers };

/** What Steam was asked: the transfers it took, and how many it must still refuse. */
export const steam = { transfers: [] as HTMLElement[], boxDeclines: 0, offerDeclines: 0 };

/** The whole `@decky/ui` replacement. */
export async function deckyUiWithRing() {
  const stubs = await import("./fakeDeckyUi");
  /* Keeps the move handlers on the element, and gives `navRef` Steam's TakeFocus: the ring goes to the
     container's first live child. Every transfer is recorded. `boxDeclines` makes Steam decline that many
     transfers to the question box first (the stand-in's box has no field for the plain hop to land on). */
  const withNav = (Base: React.ElementType, isBox = false) =>
    React.forwardRef<HTMLElement, Record<string, unknown>>(function NavStub(props, ref) {
      const { navRef, ...rest } = props as Record<string, unknown> & { navRef?: { current: unknown } };
      const setRef = (el: HTMLElement | null) => {
        if (el) {
          const p = props as Handlers;
          (el as NavEl).__nav = {
            onMoveUp: p.onMoveUp, onMoveDown: p.onMoveDown, onMoveLeft: p.onMoveLeft, onMoveRight: p.onMoveRight,
          };
          if (navRef) {
            navRef.current = {
              TakeFocus: () => {
                if (isBox && steam.boxDeclines > 0) {
                  steam.boxDeclines -= 1;
                  return false;
                }
                if (steam.offerDeclines > 0 && el.querySelector(".bonsai-fresh-shot-chip")) {
                  steam.offerDeclines -= 1;
                  return false;
                }
                const target = el.querySelector<HTMLElement>("button:not([disabled]), [tabindex]") ?? el;
                target.focus();
                steam.transfers.push(target);
                return true;
              },
            };
          }
        }
        if (typeof ref === "function") ref(el);
        else if (ref) (ref as React.MutableRefObject<HTMLElement | null>).current = el;
      };
      return <Base {...rest} ref={setRef} />;
    });
  return {
    ...stubs,
    Navigation: { ...stubs.Navigation, CloseSideMenus: () => {} },
    Focusable: withNav(stubs.Focusable),
    TextField: withNav(stubs.TextField, true),
    Button: withNav(stubs.Button),
  };
}
