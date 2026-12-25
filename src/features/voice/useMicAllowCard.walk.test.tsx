/**
 * Title: The card about the microphone, walked with the D-pad
 *
 * Purpose: Pin that the highlight goes to Not now when the card comes, that Left and Right move between the two
 * buttons, and that after Allow, Not now and B the highlight goes back to the microphone button. All of it with the
 * panel's page in the browser's focus and out of it.
 *
 * Used for: useMicAllowCard.tsx, at the end of the chat (ChatEndSlot.tsx).
 *
 * Does not: Start or save anything for real (useMicAllowCard.test.tsx does), or walk the chain above and below the
 * place (ChatEndSlot.test.tsx and permissions/AllowCard.walk.test.tsx do).
 */
import { act } from "@testing-library/react";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { QUESTION_BOX as BOX, drawDockUnder, transcriptPanelEachTest } from "../../test-harness/transcriptPanelWalk";
import { chatProps, turn } from "../../test-harness/earlierListTestKit";
import { resetLeftEdgeForTests } from "../../shared/dpad/leftEdge";
import { registerNavFocus } from "../../shared/dpad/navFocusRegistry";
import { chipRowExitUp } from "../preset-carousel/presetRowFocusNav";
import { MainTabChatTranscript } from "../answer/transcript/MainTabChatTranscript";
import { setPermissionBridge } from "../permissions/savePermission";
import { DEFAULT_CAPABILITIES } from "../settings/bonsaiSettingsSchema";
import { useMicAllowCard } from "./useMicAllowCard";

vi.mock("@decky/ui", async () => (await import("../../test-harness/transcriptPanelWalk")).panelDeckyUi());

const panel = transcriptPanelEachTest();
const page = () => panel.page();
const STAMP = ".bonsai-answer-stop, .bonsai-chat-turn-row-body, .bonsai-chat-turn-row-header, .bonsai-chat-details-divider, .bonsai-note-card__btn";

let toMic = 0;
const started = vi.fn();
let ask = (_on: boolean) => {};

function draw() {
  function Screen() {
    const [asked, setAsked] = useState(false);
    ask = setAsked;
    const mic = useMicAllowCard({ asked, onMicInput: started, onDone: () => setAsked(false) });
    return <MainTabChatTranscript {...chatProps({ chatEndCards: { heldQuestion: mic.card } }, [turn("a", "a")], "a")} />;
  }
  const s = panel.draw(<Screen />, STAMP, () => null);
  drawDockUnder(page(), s, chipRowExitUp);
  return s;
}
type Walk = ReturnType<typeof draw>;
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const ring = (s: Walk) => s.nameOf(page().ring());

async function cardComes(s: Walk, focused: boolean) {
  s.put(BOX);
  page().setFocused(focused);
  await act(async () => ask(true));
  await wait(150);
}

beforeEach(() => {
  toMic = 0;
  started.mockClear();
  resetLeftEdgeForTests();
  setPermissionBridge({
    enabled: false,
    kidsLockActive: false,
    capabilities: { ...DEFAULT_CAPABILITIES },
    setCapabilities: () => {},
    onBeforeDeckyModal: () => {},
    onCompleteDeckyModalClose: (close) => close(),
  });
  registerNavFocus("ask-mic", { current: { TakeFocus: () => ++toMic > 0 } });
});

describe.each([["with the page's focus", true], ["with the page's focus gone", false]])("%s", (_f, focused) => {
  it("comes up with the highlight on Not now; Left is Allow, Right is Not now again and holds", async () => {
    const s = draw();
    await cardComes(s, focused);
    expect(ring(s)).toBe("Not now");
    expect(await s.press("onMoveLeft")).toBe("claimed");
    expect(ring(s)).toBe("Allow");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Not now");
    expect(await s.press("onMoveRight")).toBe("claimed");
    expect(ring(s)).toBe("Not now");
  });

  it.each([["B", "onCancelButton"], ["A on Not now", "onOKButton"]] as const)("%s: back on the microphone", async (_l, press) => {
    const s = draw();
    await cardComes(s, focused);
    expect(await s.button(press)).toBe(true);
    await wait(100);
    expect(toMic).toBe(1);
    expect(page().host.textContent).not.toContain("May bonsAI use the microphone?");
    expect(started).not.toHaveBeenCalled();
  });

  it("A on Allow: listens, and the highlight goes to the microphone", async () => {
    const s = draw();
    await cardComes(s, focused);
    await s.press("onMoveLeft");
    expect(await s.button("onOKButton")).toBe(true);
    await wait(100);
    expect(started).toHaveBeenCalledWith(true);
    expect(toMic).toBe(1);
  });
});
