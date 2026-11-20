/**
 * Title: On About, Down from the last link or the QR code reaches the download bar's Cancel (plan 107, lane X2)
 * Purpose: Pin the Deck check at its own level: where Steam's ring is after each press. While a long job runs out of
 *          sight, a bar with Cancel shows at the very bottom of the panel. Before this the D-pad could not reach it
 *          from the About tab: Down from Bugs & Feature Requests and from the QR code held still. Now, with the bar
 *          drawn, Down from either lands on Cancel by Steam's transfer, and Up or B goes back to the one it came
 *          from. With no bar, both hold still as before. The real tab, inside the real tab-body root, in a pane
 *          taller than the screen, with the real bar after the pane; the shared checks are tabEndBarSuite.tsx's.
 * Used for: AboutLinks.tsx (the last button's and the QR's Down), JobBar.tsx (`takeJobBar` and the way back).
 * Does not: Prove Steam's own ring moves on the device: that is the Deck check.
 */
import { describe, expect, it, vi } from "vitest";

vi.mock("@decky/ui", async () => (await import("../../test-harness/tabEndBarWalk")).deckyUiForTabEnds());

import { mountTabEnd, tabsBox, type TabRow } from "../../test-harness/tabEndBarWalk";
import { BAR_CANCEL, startDownload, tabEndMount, tabEndRouteSuite, type TabEndCase } from "../../test-harness/tabEndBarSuite";
import { TabBodyFocusRoot } from "../plugin-shell/TabBodyFocusRoot";
import { JobBar } from "../downloads/JobBar";
import { AboutTab } from "./AboutTab";
import { resetAboutLinksMemory } from "./AboutLinks";

const GITHUB = "GitHub";
const OLLAMA = "Built on Ollama!";
const BUGS = "Bugs & Feature Requests";
const QR = "Support my Steam Sale habit";
const REPLY = "Dropdown: Follow system";

/**
 * The tab's rows: the title, paragraph and beta notice (no stop), Reply language, the Links heading, then the
 * three buttons one under the other with the QR code beside the first.
 */
const rows = (host: HTMLElement): TabRow[] => {
  const q = (s: string) => host.querySelector<HTMLElement>(s)!;
  return [
    { els: [], height: 140 },
    { els: [q('[data-decky-ui="Dropdown"]')], height: 40 },
    { els: [], height: 30 },
    { els: [q('[data-bonsai-about-link="github"]'), q("[data-bonsai-about-qr]")], height: 30 },
    { els: [q('[data-bonsai-about-link="ollama"]')], height: 30 },
    { els: [q('[data-bonsai-about-link="bugs"]')], height: 30 },
  ];
};

const aboutCase: TabEndCase = {
  tab: "About",
  mount: (rule) => {
    resetAboutLinksMemory();
    const tree = tabsBox(
      "about",
      <TabBodyFocusRoot id="about">
        <AboutTab
          githubRepoUrl="https://example.invalid/github"
          ollamaRepoUrl="https://example.invalid/ollama"
          githubIssuesUrl="https://example.invalid/issues"
          replyLanguage="follow_system"
          onReplyLanguageChange={() => {}}
          effectiveLang="en"
          steamClientLanguageLabel="English"
          t={(key) => key}
        />
      </TabBodyFocusRoot>,
      <JobBar activeTab="about" />,
    );
    const w = mountTabEnd(tree, rows, rule);
    w.putRingOn(REPLY);
    return w;
  },
  walkDown: [REPLY, GITHUB, OLLAMA, BUGS],
  noBarDownAtEnd: "claimed",
};

tabEndRouteSuite(aboutCase);

describe("About: the QR code beside the buttons is a last stop too", () => {
  it("Right from the last button to the QR code, Down lands on Cancel, Up comes back to the QR code", async () => {
    const w = await tabEndMount(aboutCase);
    startDownload();
    expect(w.walk("onMoveDown")).toEqual([REPLY, GITHUB, OLLAMA, BUGS, BAR_CANCEL]);
    w.press("onMoveUp");
    w.press("onMoveRight");
    expect(w.ringName()).toBe(QR);
    w.press("onMoveDown");
    expect(w.ringName()).toBe(BAR_CANCEL);
    w.press("onMoveUp");
    expect(w.ringName()).toBe(QR);
    w.press("onMoveDown");
    expect(w.pressB()).toBe(true);
    expect(w.ringName()).toBe(QR);
  });

  it("with no bar, Down from the QR code holds still as before", async () => {
    const w = await tabEndMount(aboutCase);
    w.putRingOn(QR);
    expect(w.press("onMoveDown")).toBe("claimed");
    expect(w.ringName()).toBe(QR);
  });

  it("Down from GitHub and from Built on Ollama! is Steam's own step down the column, bar or not: only the last button goes to Cancel", async () => {
    const w = await tabEndMount(aboutCase);
    startDownload();
    w.putRingOn(GITHUB);
    w.press("onMoveDown");
    expect(w.ringName()).toBe(OLLAMA);
    w.press("onMoveDown");
    expect(w.ringName()).toBe(BUGS);
  });
});
