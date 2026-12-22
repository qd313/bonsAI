/**
 * Title: The Permissions tab's stops and their order, on the real tab
 *
 * Purpose: Pin what the D-pad can stop on and in what order: the "Back to <tab>" button when a jump brought the
 * person here, then the four switches, each once. The parental-controls banner is drawn between Back and the first
 * switch and carries nothing that would make it a stop. The tab has no hand-written moves of its own (no download
 * running), so every Up and Down is left to Steam: the walk fails if any handler on the way claims one. Drawn four
 * ways (with and without Back, with and without the banner) inside the real tab-body root, in a scroll pane, under
 * Steam's three scroll rules, and once with the page's focus gone.
 *
 * Used for: PermissionsTab.tsx.
 *
 * Does not: Know what Steam's own step does on the Deck. The walk models it as the next stop down the page, which is
 * what its own column does; whether Steam also rings the banner's words is the Deck check's to say. The download
 * bar below the last switch is PermissionsTab.jobBar.test.tsx's.
 */
import React from "react";
import { cleanup } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => {
  const stubs = await (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds();
  const Base = stubs.Focusable as React.ElementType;
  /* A Focusable that asks to be a stop, or answers A or a tap, is one on the Deck: mark it so it is counted. */
  const Marked = React.forwardRef<HTMLElement, Record<string, unknown>>(function Marked(props, ref) {
    const stop = ["focusable", "onActivate", "onOKButton", "onClick"].some((k) => Boolean(props[k]));
    return <Base {...props} {...(stop ? { "data-asks-to-be-a-stop": "1" } : {})} ref={ref} />;
  });
  return { ...stubs, Focusable: Marked };
});

import { mountTabEnd, tabsBox, type TabEndWalk, type TabRow } from "../../test-harness/tabEndBarWalk";
import type { SteamScrollRule } from "../../test-harness/deckAnswerWalk";
import { resetNavFocusRegistry } from "../../shared/dpad/navFocusRegistry";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { PermissionsTab } from "./PermissionsTab";
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";

const BACK = "Back to Main";
const SWITCHES = ["Read game & screenshot context", "Save files to Desktop", "Voice input (microphone)", "Internet downloads"];
const OFF: BonsaiCapabilities = {
  filesystem_write: false,
  media_library_access: false,
  steam_logs_read: false,
  microphone_access: false,
  internet_downloads: false,
};

type Variant = { back: boolean; banner: boolean };
const VARIANTS: Array<[string, Variant]> = [
  ["opened from the tab bar", { back: false, banner: false }],
  ["opened by a jump from Main", { back: true, banner: false }],
  ["with the parental banner", { back: false, banner: true }],
  ["opened by a jump, with the parental banner", { back: true, banner: true }],
];
const RULES: SteamScrollRule[] = ["top", "padded", "center"];

const BANNER = "[data-bonsai-kids-lock-banner]";
/** Everything on the tab the ring could be put on: a button, a field, a switch, or a Focusable that asks to be one. */
const stopsIn = (host: HTMLElement) =>
  Array.from(host.querySelectorAll<HTMLElement>("button, input, textarea, [tabindex], [data-asks-to-be-a-stop]"));
const nameOf = (el: Element) => el.getAttribute("aria-label") ?? (el.textContent ?? "").trim();

/** One row per stop, down the page: Back is a button's height, a switch with its description about 90 points. */
const rows = (host: HTMLElement): TabRow[] =>
  stopsIn(host).map((el) => ({ els: [el], height: el.tagName === "BUTTON" ? 34 : 90 }));

let current: TabEndWalk | null = null;
afterEach(() => {
  cleanup();
  current?.remove();
  current = null;
  document.body.innerHTML = "";
  resetNavFocusRegistry();
});

function mount(v: Variant, rule: SteamScrollRule): TabEndWalk {
  const tab = (
    <TabBodyFocusRoot id="permissions">
      <PermissionsTab
        capabilities={OFF}
        setCapabilities={() => {}}
        permissionJumpReturnTab={v.back ? "main" : null}
        onReturnFromPermissionJump={() => {}}
        kidsLockActive={v.banner}
      />
    </TabBodyFocusRoot>
  );
  current = mountTabEnd(tabsBox("permissions", tab, null), rows, rule);
  return current;
}

const expected = (v: Variant) => (v.back ? [BACK, ...SWITCHES] : SWITCHES);

/** Down to the end and Up to the top: every stop once, on screen, and no press claimed by the plugin. */
function walkBothWays(w: TabEndWalk, stops: string[]): void {
  w.putRingOn(stops[0]!);
  const press = vi.spyOn(w.page, "press");
  expect(w.walk("onMoveDown"), "Down").toEqual(stops);
  expect(w.walk("onMoveUp"), "Up retraces Down").toEqual([...stops].reverse());
  expect(press.mock.results.map((r) => r.value), "no press is claimed: Steam moves the ring").not.toContain("claimed");
}

describe.each(VARIANTS)("Permissions %s", (_name, v) => {
  it("draws these stops, in this order, each switch once", () => {
    const w = mount(v, "top");
    expect(stopsIn(w.page.host).map(nameOf)).toEqual(expected(v));
  });

  it("draws the banner only under the parental lock, above the first switch and below Back, and not as a stop", () => {
    const w = mount(v, "top");
    const banner = w.page.host.querySelector<HTMLElement>(BANNER);
    expect(Boolean(banner)).toBe(v.banner);
    if (!banner) return;
    const follows = (a: Node, b: Node) => Boolean(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    expect(follows(banner, w.stop(SWITCHES[0]!)), "the banner is above the first switch").toBe(true);
    if (v.back) expect(follows(w.stop(BACK), banner), "the banner is below Back").toBe(true);
    expect(stopsIn(w.page.host).filter((s) => banner.contains(s) || s.contains(banner))).toEqual([]);
  });

  for (const rule of RULES) {
    it(`walks Down and then Up with every press left to Steam (Steam's scroll: ${rule})`, () => {
      walkBothWays(mount(v, rule), expected(v));
    });
  }
});

describe("Permissions with the page's focus gone", () => {
  it("still claims no press, with Back and the banner both drawn", () => {
    const v = { back: true, banner: true };
    const w = mount(v, "top");
    w.page.setFocused(false);
    walkBothWays(w, expected(v));
  });
});
