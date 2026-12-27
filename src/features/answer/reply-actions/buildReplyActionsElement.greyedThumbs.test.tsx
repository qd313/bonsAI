/**
 * Title: Greyed Helpful and Not really look greyed
 *
 * Purpose: Pin that, once an answer is rated down, the words and icons of the two thumbs are faded while the highlight on
 *          them stays bright (Up lands there), and that "What went wrong?" still shows which rating was given.
 *
 * How it works: the plugin's real stylesheet on the real row, with the classes Steam puts on its own buttons. Steam greys
 *               a button with a class and no disabled attribute
 *               (workshop:test-evidence/plan56-GREYED-STEP-OVER-01-thumbs.json).
 *
 * Does not: Say what the fade looks like to the eye (jsdom paints nothing).
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { buildReplyActionsElement } from "./buildReplyActionsElement";
import { buildBonsaiScopeStylesheet } from "../../../styles/bonsaiScopeStylesheet";

afterEach(() => cleanup());

function drawThumbs(rating: "down" | null) {
  const { container, unmount } = render(
    <div className="bonsai-scope">
      {buildReplyActionsElement({
        replyKey: "live",
        rating,
        onRate: () => {},
        showFeedback: true,
        onChip: () => {},
        onToggleTransparency: () => {},
      })}
    </div>,
  );
  const looks = ["Mark reply helpful", "Mark reply not helpful"].map((label) => {
    const thumb = container.querySelector<HTMLButtonElement>(`[aria-label="${label}"]`)!;
    const greyed = thumb.getAttribute("aria-disabled") === "true";
    thumb.classList.add("DialogButton", "gpfocus");
    if (greyed) thumb.classList.add("Disabled");
    const { color, opacity, outline, boxShadow } = getComputedStyle(thumb);
    expect(thumb.querySelector("svg")!.getAttribute("stroke"), "the icon takes the words' colour").toBe("currentColor");
    return { greyed, color, ring: { opacity, outline, boxShadow } };
  });
  const words = container.textContent;
  unmount();
  return { looks, words };
}

it("fades the words and icons of both thumbs after a rating, and leaves the highlight bright", () => {
  const sheet = document.head.appendChild(document.createElement("style"));
  sheet.textContent = buildBonsaiScopeStylesheet();
  const before = drawThumbs(null);
  const after = drawThumbs("down");
  sheet.remove();

  for (const i of [0, 1]) {
    expect([before.looks[i]!.greyed, after.looks[i]!.greyed]).toEqual([false, true]);
    expect(before.looks[i]!.color).toBe("rgb(180, 198, 220)");
    expect(after.looks[i]!.color).toBe("rgba(180, 198, 220, 0.45)");
    expect(after.looks[i]!.ring).toEqual(before.looks[i]!.ring);
    expect(after.looks[i]!.ring.outline + after.looks[i]!.ring.boxShadow).toContain("255, 255, 255");
  }
  expect(before.words).not.toContain("What went wrong?");
  expect(after.words, "the rating given still shows").toContain("What went wrong?");
});

it("fades a used-up choice and a greyed Suggest as a tip the same way, and leaves their highlight bright", () => {
  const sheet = document.head.appendChild(document.createElement("style"));
  sheet.textContent = buildBonsaiScopeStylesheet();
  const draw = (spent: boolean) => {
    const { container, unmount } = render(
      <div className="bonsai-scope">
        {buildReplyActionsElement({
          replyKey: "live",
          rating: "down",
          onRate: () => {},
          showFeedback: true,
          onChip: () => {},
          chipUsed: spent,
          askInFlight: spent,
          onToggleTransparency: () => {},
          suggestTip: { state: { phase: "idle" }, onSuggest: () => {} },
        })}
      </div>,
    );
    const buttons = [...container.querySelectorAll<HTMLButtonElement>(".bonsai-chat-reply-actions-row--chips button")];
    buttons.push(container.querySelector<HTMLButtonElement>('[aria-label="Suggest as a tip"]')!);
    const looks = buttons.map((b) => {
      b.classList.add("DialogButton", "gpfocus");
      if (b.getAttribute("aria-disabled") === "true") b.classList.add("Disabled");
      const { color, outline, boxShadow } = getComputedStyle(b);
      return { color, ring: outline + boxShadow };
    });
    unmount();
    return looks;
  };
  const live = draw(false);
  const spent = draw(true);
  sheet.remove();

  expect(live.length).toBeGreaterThan(5);
  for (const [i, look] of spent.entries()) {
    expect(live[i]!.color).toBe("rgb(180, 198, 220)");
    expect(look.color, `button ${i}`).toBe("rgba(180, 198, 220, 0.45)");
    expect(look.ring).toContain("255, 255, 255");
  }
});
