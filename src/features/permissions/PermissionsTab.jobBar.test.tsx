/**
 * Title: On Permissions, Down from the last switch reaches the download bar's Cancel (plan 107, lane X2)
 * Purpose: Pin the Deck check at its own level: where Steam's ring is after each press. While a long job runs out of
 *          sight, a bar with Cancel shows at the very bottom of the panel. Before this the D-pad could not reach it
 *          from the Permissions tab: Down from the last switch (Internet downloads) went nowhere. Now, with the bar
 *          drawn, Down from that switch lands on Cancel by Steam's transfer, and Up or B goes back to the switch.
 *          With no bar, every press is as before. The real tab, inside the real tab-body root, in a pane taller
 *          than the screen, with the real bar after the pane; the shared checks are tabEndBarSuite.tsx's.
 * Used for: PermissionsTab.tsx (the last row's Down), JobBar.tsx (`takeJobBar` and the way back).
 * Does not: Prove Steam's own ring moves on the device: that is the Deck check.
 */
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";

vi.mock("@decky/ui", async () => (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds());

import { mountTabEnd, tabsBox, type TabRow } from "../../test-harness/tabEndBarWalk";
import { BAR_CANCEL, startDownload, tabEndMount, tabEndRouteSuite, type TabEndCase } from "../../test-harness/tabEndBarSuite";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { JobBar } from "../downloads/JobBar";
import { PermissionsTab } from "./PermissionsTab";
import type { BonsaiCapabilities } from "../settings/bonsaiSettingsSchema";

const SWITCHES = ["Read game & screenshot context", "Save files to Desktop", "Voice input (microphone)", "Internet downloads"];
const OFF: BonsaiCapabilities = { filesystem_write: false, media_library_access: false, steam_logs_read: false, microphone_access: false, internet_downloads: true };

function Tab({ kidsLock }: { kidsLock: boolean }) {
  const [caps, setCaps] = useState(OFF);
  return <PermissionsTab capabilities={caps} setCapabilities={setCaps} kidsLockActive={kidsLock} />;
}
/** The tab's rows: each switch with its description, about 90 points, one under the other. */
const rows = (host: HTMLElement): TabRow[] =>
  Array.from(host.querySelectorAll<HTMLElement>('[data-decky-ui="ToggleField"]')).map((el) => ({ els: [el], height: 90 }));

function permissionsCase(kidsLock: boolean): TabEndCase {
  return {
    tab: kidsLock ? "Permissions, parental controls on" : "Permissions",
    mount: (rule) => {
      const tree = tabsBox(
        "permissions",
        <TabBodyFocusRoot id="permissions">
          <Tab kidsLock={kidsLock} />
        </TabBodyFocusRoot>,
        <JobBar activeTab="permissions" />,
      );
      const w = mountTabEnd(tree, rows, rule);
      w.putRingOn(SWITCHES[0]!);
      return w;
    },
    walkDown: SWITCHES,
    noBarDownAtEnd: "declined",
  };
}

tabEndRouteSuite(permissionsCase(false));

describe("Permissions with every switch greyed by parental controls", () => {
  it("Down from Internet downloads still reaches Cancel (a greyed switch still takes the ring) and Up comes back", async () => {
    const w = await tabEndMount(permissionsCase(true));
    startDownload();
    expect(w.walk("onMoveDown")).toEqual([...SWITCHES, BAR_CANCEL]);
    w.press("onMoveUp");
    expect(w.ringName()).toBe("Internet downloads");
  });
});
