/**
 * Title: The AI models box under Steam's D-pad, for walk tests
 * Purpose: The pieces a test needs to walk the box the way Steam does: a `@decky/ui` whose buttons keep the props they
 *          were drawn with (so a press can call the move handler the ringed button carries), Steam's dialog around the
 *          box (its body above its footer: Done, Cancel), and one D-pad press: the button's own handler first, then
 *          Steam's step along the containers' flow. And one B.
 * Used for: PullModelsFiltersStrip.test.tsx and PullModelsModal.listRoom.test.tsx. The ring itself is steamRing.tsx.
 * Does not: lay anything out (jsdom has no layout; a test gives the parts their boxes) or scroll.
 */
import React from "react";
import { act } from "@testing-library/react";
import * as stubs from "./fakeDeckyUi";
import { putSteamRingOn, SteamRingFocusable, steamRingHolder, type SteamEl } from "./steamRing";

export type PropsByEl = WeakMap<Element, Record<string, unknown>>;

/** `@decky/ui` for `vi.mock`: steamRing's Focusable, and buttons whose latest props land in `propsByEl`. */
export function dpadDeckyUi(propsByEl: PropsByEl) {
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(function CapturingButton(props, ref) {
    const own = React.useRef<HTMLButtonElement | null>(null);
    React.useLayoutEffect(() => {
      if (own.current) propsByEl.set(own.current, props);
    });
    const { disabled, focusable, className, ...rest } = props;
    const deck = {
      ...rest,
      className: [className, disabled ? "Disabled" : ""].filter(Boolean).join(" ") || undefined,
      "aria-disabled": disabled ? true : rest["aria-disabled"],
      "data-steam-skip": focusable === false ? "true" : undefined,
    };
    return (
      <RealButton
        {...deck}
        ref={(el: HTMLButtonElement | null) => {
          own.current = el;
          if (typeof ref === "function") ref(el);
          else if (ref) ref.current = el;
        }}
      />
    );
  });
  return { ...stubs, Button: CapturingButton, Focusable: SteamRingFocusable, showModal: () => ({ Close: () => {}, Update: () => {} }) };
}

/** Steam's dialog around the screen: its body (no flow of its own) above its footer, in a column. */
export function DialogStandIn({ children }: { children: React.ReactNode }) {
  return (
    <SteamRingFocusable flow-children="column" data-dialog="root">
      <SteamRingFocusable data-dialog="body">{children}</SteamRingFocusable>
      <SteamRingFocusable flow-children="row" data-dialog="footer">
        <button type="button">Done</button>
        <button type="button">Cancel</button>
      </SteamRingFocusable>
    </SteamRingFocusable>
  );
}

/** For `focusin`: a plain focus() moves Steam's ring only between siblings in one container, as on the device. */
export function sameContainerFocusFollows(e: FocusEvent) {
  const target = e.target as HTMLElement;
  const holder = steamRingHolder();
  if (!holder || holder === target) return;
  if (navParent(holder) === navParent(target)) putSteamRingOn(target);
}

const FOCUSABLE = '[data-decky-ui="Focusable"]';
const navParent = (el: Element) => el.parentElement?.closest<HTMLElement>(FOCUSABLE) ?? null;
const navChildren = (box: HTMLElement) =>
  Array.from(box.querySelectorAll<HTMLElement>(`button:not([data-steam-skip]), ${FOCUSABLE}`)).filter((el) => navParent(el) === box);
const flowAxis = (box: HTMLElement) => {
  const flow = box.getAttribute("flow-children");
  return flow === "column" || flow === "vertical" ? "column" : flow === "row" || flow === "horizontal" ? "row" : null;
};
const landingIn = (el: HTMLElement) => (el.matches(FOCUSABLE) ? el.querySelector<HTMLElement>("button:not([data-steam-skip])") : el);

/** One D-pad press as Steam handles it: the ringed button's own handler first, then Steam's move along the containers' flow. */
export function pressDpad(propsByEl: PropsByEl, dir: "Up" | "Down" | "Left" | "Right"): boolean {
  const holder = steamRingHolder();
  if (!holder) throw new Error(`no ring for ${dir}`);
  const handler = propsByEl.get(holder)?.[`onMove${dir}`] as (() => boolean) | undefined;
  let took = false;
  act(() => {
    took = handler ? handler() !== false : false;
  });
  if (took) return true;
  const axis = dir === "Up" || dir === "Down" ? "column" : "row";
  const step = dir === "Down" || dir === "Right" ? 1 : -1;
  for (let node: HTMLElement = holder, box = navParent(holder); box; node = box, box = navParent(box)) {
    // A container around the button hears a press the button did not take, before Steam's own step along its flow.
    const outer = (box as SteamEl).__nav?.[`onMove${dir}`];
    if (outer) {
      act(() => {
        took = outer() !== false;
      });
      if (took) return true;
    }
    if (flowAxis(box) !== axis) continue;
    const kids = navChildren(box);
    const next = kids[kids.indexOf(node) + step];
    const landing = next ? landingIn(next) : null;
    if (landing) {
      act(() => putSteamRingOn(landing));
      return true;
    }
  }
  return false;
}

/**
 * One B as Steam hands it out: from the ringed button outwards to every container that has an `onCancelButton`, until one
 * stops it. A container that has one keeps the press from the dialog whatever it does with it (measured 2026-08-28), so
 * "dialog" comes back only when nobody on the way had one: the box's own Cancel, which closes it. `held`: a repeat of a
 * button kept down.
 */
export function pressB(held = false): "taken" | "dialog" {
  const holder = steamRingHolder();
  if (!holder) throw new Error("no ring for B");
  let heard = false;
  let stopped = false;
  const evt = {
    defaultPrevented: false,
    preventDefault: () => void (evt.defaultPrevented = true),
    stopPropagation: () => void (stopped = true),
    detail: { is_repeat: held },
  };
  act(() => {
    for (let box = navParent(holder); box && !stopped; box = navParent(box)) {
      const handler = (box as SteamEl).__nav?.onCancelButton;
      if (!handler) continue;
      heard = true;
      handler(evt);
    }
  });
  return heard ? "taken" : "dialog";
}
