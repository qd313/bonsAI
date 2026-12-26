/**
 * Title: The words on a model row's amber tag end inside the tag
 *
 * Purpose: "Community" stuck out of its tag's right edge by 3.7 points. This works out the tag's width from the
 *          stylesheet's own numbers and checks that the longest word of each amber tag ends inside it, at every Text
 *          size, that the tag ends inside the Model column, and that the row's columns do not depend on it.
 *
 * Does not: Measure letters. jsdom draws none, so the words' widths come from a Deck picture of 2026-12-23
 *           (workshop:test-evidence/plan114-B2-MADE-UP-MODEL.json). A new tag word needs a width here.
 */
import { cleanup, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { TEXT_SCALE } from "../../../shared/text-size/chatTextSize";
import { PULL_MODEL_CATALOG } from "../pullModelCatalog";
import { COMMUNITY_COPY_PILL } from "./communityCopy";
import { PullModelCommunityCopySlot, PullModelLicenceSlot } from "./PullModelLicenceSlot";
import { buildPullModelsStylesheet, PULL_MODELS_TRACKS } from "./pullModelsStylesheet";

const researchModel = PULL_MODEL_CATALOG.find((m) => m.licenseClass === "open_weight" && /research/i.test(m.license ?? ""))!;

/** The longest word of each tag in points, at Text size Normal. */
const LONGEST_WORD_W = { "Research only": 33.8, [COMMUNITY_COPY_PILL]: 42.7 };
/** The least a dimmed name keeps beside the tag and its "New" badge. */
const NAME_AND_BADGE_W = 90;

const px = (value: string) => parseFloat(value) || 0;

let style: HTMLStyleElement;
beforeEach(() => {
  style = document.createElement("style");
  style.textContent = buildPullModelsStylesheet();
  document.head.appendChild(style);
});
afterEach(() => {
  style.remove();
  cleanup();
});

describe("the amber tag on a model row", () => {
  for (const [words, normalW] of Object.entries(LONGEST_WORD_W)) {
    it.each(["normal", "large"] as const)(`"${words}" ends inside its tag at Text size %s`, (size) => {
      const drawn = words === COMMUNITY_COPY_PILL ? <PullModelCommunityCopySlot /> : <PullModelLicenceSlot entry={researchModel} />;
      const { container } = render(<div className="bonsai-scope">{drawn}</div>);
      expect(container.textContent).toBe(words);
      const slot = getComputedStyle(document.querySelector(".bonsai-pullmodels-foss-slot")!);
      const tag = getComputedStyle(document.querySelector(".bonsai-pullmodels-chip")!);
      const wordW = normalW * TEXT_SCALE[size];
      const frame = px(tag.paddingLeft) + px(tag.paddingRight) + 2;
      const slotMax = slot.maxWidth === "none" ? Infinity : px(slot.maxWidth);
      const room = slotMax - px(slot.paddingRight) - px(tag.marginRight);
      const tagW = Math.min(tag.width === "min-content" ? Math.max(px(tag.minWidth), wordW + frame) : room, room);
      expect(wordW + frame).toBeLessThanOrEqual(tagW);

      /* The room comes out of this row's name, not out of a column. */
      const slotW = Math.max(px(slot.minWidth), tagW + px(slot.paddingRight) + px(tag.marginRight));
      expect(slotW + 4 + NAME_AND_BADGE_W).toBeLessThanOrEqual(PULL_MODELS_TRACKS.model[0]);
      if (size === "normal") expect(slotW).toBe(48); // the tags keep one left edge
    });
  }
});
