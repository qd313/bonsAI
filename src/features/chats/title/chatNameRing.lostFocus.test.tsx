/**
 * Title: The white ring round the chat's name and its two icons, with the panel's page out of the browser's focus
 * Purpose: The name row switches Steam's ring off and draws its own. It drew it on the page's focus event alone, which
 *          never comes once the page has lost its focus, so the highlight would stand there unseen. Steam also tells the
 *          control itself (onGamepadFocus, onGamepadBlur), and the ring must be drawn on that.
 * Used for: ChatTitleView.tsx and ChatRowIcons.tsx.
 * Does not: Show the look; the test reads the marks its style rules go by (chatTitleStyles.ts).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";

import { mountPanelPage, type PanelPage } from "../../../test-harness/lostFocusPanel";

type SteamHeard = HTMLElement & { __steam?: { onGamepadFocus?: () => void; onGamepadBlur?: () => void } };

vi.mock("@decky/ui", async () => {
  const React = await import("react");
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const Focusable = React.forwardRef<HTMLElement, Record<string, unknown>>(function Heard(props, ref) {
    const keep = (el: SteamHeard | null) => {
      if (el) el.__steam = props as SteamHeard["__steam"];
      if (typeof ref === "function") ref(el);
    };
    return <stubs.Focusable {...props} tabIndex={0} ref={keep as never} />;
  });
  return { ...stubs, Focusable };
});

import { ChatTitleView } from "./ChatTitleView";
import { publishChatTitle, resetChatTitleStore, setChatTitleTab } from "./chatTitleStore";

let page: PanelPage;

beforeEach(() => {
  resetChatTitleStore();
  page = mountPanelPage();
  render(<ChatTitleView />, { container: page.host });
  act(() => {
    setChatTitleTab("main");
    publishChatTitle(
      {},
      { name: "Boss help", place: 2, count: 5, unsaved: false, answerInFlight: false, chats: [] },
      { previous: () => {}, next: () => {}, takeFirstStop: () => false },
    );
  });
});
afterEach(() => {
  cleanup();
  page.remove();
  resetChatTitleStore();
});

const stop = (name: string) => page.host.querySelector<SteamHeard>(`.bonsai-chat-title__${name}`)!;
/** Steam's own move: the mark and the page's focus, and Steam telling the two controls about it. */
function steamMove(to: SteamHeard): void {
  act(() => {
    (page.ring() as SteamHeard | null)?.__steam?.onGamepadBlur?.();
    page.steamMove(to);
    to.__steam?.onGamepadFocus?.();
  });
}
/** Which of the three draws the white ring. */
function ringed(): string[] {
  const out: string[] = [];
  if (stop("icon--new").getAttribute("data-ring") === "true") out.push("+");
  if (page.host.querySelector(".bonsai-chat-title__row--ring")) out.push("name");
  if (stop("icon--delete").getAttribute("data-ring") === "true") out.push("delete");
  return out;
}

describe.each([{ focus: "present", focused: true }, { focus: "gone", focused: false }])("the page's focus $focus", ({ focused }) => {
  it("each stop of the name row draws its ring as Steam's highlight reaches it, and only that one", () => {
    page.setFocused(focused);
    for (const [name, sel] of [["name", "name"], ["+", "icon--new"], ["name", "name"], ["delete", "icon--delete"]]) {
      steamMove(stop(sel!));
      expect(ringed(), `the highlight on ${name}`).toEqual([name]);
    }
  });
});
