import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, render } from "@testing-library/react";

import { buildAnswerBubbleElement } from "./buildAnswerBubbleElement";
import { resetAnswerStopRegistry } from "../../../shared/dpad/answerStopRegistry";
import { registerAnswerBubbleEl } from "../../../shared/dpad/answerBubbleElRegistry";

const KEY = "live";
const SECRET = "Gandalf";
const BODY = [`Intro about ${SECRET}.`, "", "```bash", `echo ${SECRET}`, "```", "", `Tail about ${SECRET}`].join("\n");

describe("answer sections that take the ring have a plain name the rig can read", () => {
  beforeEach(() => {
    resetAnswerStopRegistry();
    registerAnswerBubbleEl(KEY, null);
  });
  afterEach(cleanup);

  it("names every section 'Answer, part N' and never uses the answer's words", () => {
    const el = buildAnswerBubbleElement({ body: BODY, streaming: false, spoilerMaskingEnabled: true, maxWidthCss: "100%", answerKey: KEY });
    const { container } = render(el!);
    const stops = Array.from(container.querySelectorAll<HTMLElement>(".bonsai-answer-stop"));
    expect(stops.length).toBeGreaterThan(1);
    stops.forEach((s, i) => {
      const label = s.getAttribute("aria-label");
      expect(label).toBe(`Answer, part ${i + 1}`);
      expect(label).not.toContain(SECRET);
    });
  });
});
