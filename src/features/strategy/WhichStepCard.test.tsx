/**
 * Title: A long step on the card "Which step goes wrong?" takes two lines
 *
 * Purpose: Pin that a step is no longer cut to one line that ends in dots, and that it is still cut after two.
 *
 * How it works: the real card with the plugin's real stylesheet; the step's words are read for how they may wrap.
 *
 * Does not: Say where the words break on the Deck (jsdom lays nothing out).
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";

import { buildBonsaiScopeStylesheet } from "../../styles/bonsaiScopeStylesheet";
import { WhichStepCard } from "./WhichStepCard";

afterEach(() => cleanup());

it("lets a long step wrap onto a second line before it ends in dots", () => {
  const sheet = document.head.appendChild(document.createElement("style"));
  sheet.textContent = buildBonsaiScopeStylesheet();
  const words = "Dodge the second slam by rolling towards the knight, then hit twice and back away again";
  const { container } = render(
    <div className="bonsai-scope">
      <WhichStepCard steps={[{ id: "a", words, forTheAi: words }]} onPick={() => {}} onBack={() => {}} entryNav={{ current: null }} lastNav={{ current: null }} />
    </div>,
  );
  const step = container.querySelector<HTMLElement>(".bonsai-note-card__btn")!;
  const line = step.querySelector<HTMLElement>(".bonsai-which-step__words")!;
  expect(line.textContent).toBe(words);
  expect(getComputedStyle(step).whiteSpace).not.toBe("nowrap");
  expect(getComputedStyle(line).overflow).toBe("hidden");
  expect(sheet.textContent).toMatch(/\.bonsai-which-step__words \{[^}]*-webkit-line-clamp: 2;/);
  sheet.remove();
});
