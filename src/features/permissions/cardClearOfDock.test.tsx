/**
 * Title: A card that asks something stands whole above the dock
 *
 * Purpose: Pin what the Deck showed: with the highlight on "Not now" only that button was brought clear of the dock,
 * and the card's last line stayed behind the suggestion strip. The real cards are drawn in a stand-in page that lays
 * out the chat above them, the card's own lines, and the dock with the strip and the question box over the bottom of
 * the pane, on the Deck's own screen and a larger one, and the real dock rule places the page when the highlight
 * arrives. A card taller than the room shows its start, and the highlighted step is never left behind the dock.
 *
 * Used for: useDockClearanceOnFocus.ts, AllowCard.tsx and WhichStepCard.tsx.
 *
 * Does not: Draw the real Ask tab, or model Steam's own scroll: the boxes are the stand-in's.
 */
import { useRef } from "react";
import { act, cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { useDockClearanceOnFocus } from "../../shared/dpad/useDockClearanceOnFocus";
import type { NavRefHolder } from "../../shared/dpad/navFocusRegistry";
import { WhichStepCard } from "../strategy/WhichStepCard";
import { AllowCard } from "./AllowCard";

/** The strip of suggestions and the question box under it. */
const DOCK = 110;
/** The reading area above the dock: the Deck's own screen, and the outside monitor. */
const SCREENS: Array<[string, number]> = [["the Deck's screen", 299], ["the outside monitor", 420]];
/** How much chat stands above the card: none, and a long answer. */
const CHATS: Array<[string, number]> = [["an empty chat", 0], ["a long answer above", 900]];

/* The card's own lines, from its top: [class, top, height]; the card ends under the last with its padding. */
const ALLOW_LINES: Array<[string, number, number]> = [
  [".bonsai-allow-card__title", 9, 32],
  [".bonsai-allow-card__text", 48, 15],
  [".bonsai-note-card__buttons", 70, 26],
  [".bonsai-allow-card__foot", 103, 27],
];
const ALLOW_HEIGHT = 140;
const STEP = 40;
const STEPS_TOP = 40;

let scrollTop = 0;
let writes: number[] = [];

function Page({ children, pane }: { children: React.ReactNode; pane: number }) {
  const column = useRef<HTMLDivElement>(null);
  useDockClearanceOnFocus(column);
  return (
    <div className="TabContentsScroll" style={{ overflowY: "auto" }} data-pane={pane}>
      <div ref={column}>
        <div>{children}</div>
        <div className="bonsai-main-tab-dock" />
      </div>
    </div>
  );
}

const box = (top: number, height: number) =>
  ({ top, bottom: top + height, height, left: 0, right: 300, width: 300, x: 0, y: top, toJSON: () => ({}) }) as DOMRect;

/** Gives the drawn page its boxes: the card `above` points down the chat, `height` tall, in a pane of `room` + dock. */
function layOut(container: HTMLElement, room: number, above: number, height: number, lines: Array<[Element, number, number]>) {
  const pane = container.querySelector<HTMLElement>(".TabContentsScroll")!;
  const view = room + DOCK;
  const content = Math.max(view, above + height + DOCK);
  Object.defineProperty(pane, "clientHeight", { value: view, configurable: true });
  Object.defineProperty(pane, "scrollHeight", { value: content, configurable: true });
  Object.defineProperty(pane, "scrollTop", {
    configurable: true,
    get: () => scrollTop,
    set: (to: number) => {
      scrollTop = to;
      writes.push(to);
    },
  });
  pane.getBoundingClientRect = () => box(0, view);
  container.querySelector<HTMLElement>(".bonsai-main-tab-dock")!.getBoundingClientRect = () => box(room, DOCK);
  const card = container.querySelector<HTMLElement>(".bonsai-note-card")!;
  card.getBoundingClientRect = () => box(above - scrollTop, height);
  for (const [el, top, tall] of lines) (el as HTMLElement).getBoundingClientRect = () => box(above + top - scrollTop, tall);
  return pane;
}

const rectOf = (el: Element) => el.getBoundingClientRect();
/** The highlight arrives on `el`, and the dock rule's passes run. */
async function land(el: HTMLElement) {
  await act(async () => {
    el.setAttribute("tabindex", "0");
    el.focus();
    await new Promise<void>((r) => setTimeout(r, 400));
  });
}

beforeEach(() => {
  scrollTop = 0;
  writes = [];
  /* The pane takes no notice of it, so the rule's own write is what moves the page. */
  Element.prototype.scrollIntoView = () => {};
});
afterEach(cleanup);

const entry: NavRefHolder = { current: null };

describe.each(SCREENS)("on %s", (_screen, room) => {
  it.each(CHATS)("the permission card stands whole above the dock in %s, the page moving once", async (_chat, above) => {
    const { container } = render(
      <Page pane={room}>
        <AllowCard title="May it?" text="Why." onAllow={() => {}} onNotNow={() => {}} entryNav={entry} />
      </Page>,
    );
    const [allow, notNow] = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-note-card__btn"));
    const lines: Array<[Element, number, number]> = ALLOW_LINES.map(([name, top, tall]) => [container.querySelector(name)!, top, tall]);
    lines.push([allow!, 70, 26], [notNow!, 70, 26]);
    /* The chat ends with the card; the page stands where the card's lower half is under the dock. */
    const filler = Math.max(above, room - 60);
    layOut(container, room, filler, ALLOW_HEIGHT, lines);
    scrollTop = Math.max(0, filler + 60 - room);

    await land(notNow!);
    const card = container.querySelector(".bonsai-note-card")!;
    expect(rectOf(card).bottom, "the card's end is above the dock").toBeLessThanOrEqual(room);
    expect(rectOf(card).top, "and its start is on screen").toBeGreaterThanOrEqual(0);
    expect(document.activeElement).toBe(notNow);
    expect(writes, "one move").toHaveLength(1);
  });

  const steps = (n: number) => Array.from({ length: n }, (_, i) => ({ id: String(i), words: `step ${i + 1}`, forTheAi: `step ${i + 1}` }));
  function drawSteps(n: number, above: number) {
    const { container } = render(
      <Page pane={room}>
        <WhichStepCard steps={steps(n)} onPick={() => {}} onBack={() => {}} entryNav={entry} lastNav={{ current: null }} />
      </Page>,
    );
    const buttons = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-note-card__btn"));
    const title = container.querySelector(".bonsai-allow-card__title")!;
    const lines: Array<[Element, number, number]> = buttons.map((el, i) => [el, STEPS_TOP + i * STEP, STEP - 6]);
    lines.push([title, 9, 20]);
    layOut(container, room, above, STEPS_TOP + n * STEP + 8, lines);
    return { buttons, title, card: container.querySelector(".bonsai-note-card")! };
  }

  it("the steps' card that fits stands whole above the dock", async () => {
    const { buttons, card } = drawSteps(4, 700);
    scrollTop = 700 + 80 - room;
    await land(buttons[0]!);
    expect(rectOf(card).bottom).toBeLessThanOrEqual(room);
    expect(rectOf(card).top).toBeGreaterThanOrEqual(0);
  });

  const TALL = Math.ceil(room / STEP) + 2;

  it.each([["from below", 0], ["scrolled past its start", 120]])(
    "a card taller than the room shows its start and the first step, %s",
    async (_how, past) => {
      const { buttons, title, card } = drawSteps(TALL, 700);
      scrollTop = past ? 700 + past : 700 + 80 - room;
      await land(buttons[0]!);
      expect(rectOf(card).top, "the start is at the top of the pane").toBe(0);
      expect(rectOf(title).top).toBeGreaterThanOrEqual(0);
      expect(rectOf(buttons[0]!).bottom).toBeLessThanOrEqual(room);
    },
  );

  it("in a tall card the highlighted step is never left behind the dock, and the start comes back going up", async () => {
    const { buttons, title } = drawSteps(TALL, 700);
    scrollTop = 700 + 80 - room;
    for (const button of buttons) {
      await land(button);
      expect(rectOf(button).bottom, button.textContent!).toBeLessThanOrEqual(room);
      expect(rectOf(button).top, button.textContent!).toBeGreaterThanOrEqual(0);
    }
    await land(buttons[0]!);
    expect(rectOf(title).top).toBeGreaterThanOrEqual(0);
  });
});
