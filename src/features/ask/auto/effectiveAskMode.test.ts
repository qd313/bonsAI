import { describe, expect, it, vi } from "vitest";
import {
  chipModeFor,
  holdChipMode,
  effectiveModeForTurn,
  modeChangeClearsChecklist,
  modeKeepsChoiceButtons,
  shouldResetChecklist,
  shouldSendChecklistState,
} from "./effectiveAskMode";

describe("effectiveModeForTurn", () => {
  it("is the answer's own mode whenever it is known, by hand or under Auto", () => {
    expect(effectiveModeForTurn("strategy", "speed")).toBe("speed");
    expect(effectiveModeForTurn("strategy", "expert")).toBe("expert");
    expect(effectiveModeForTurn("speed", "strategy")).toBe("strategy");
    expect(effectiveModeForTurn("auto", "strategy")).toBe("strategy");
    expect(effectiveModeForTurn("auto", "expert")).toBe("expert");
  });
  it("is the panel's own mode while the answer's mode is not known", () => {
    expect(effectiveModeForTurn("strategy", undefined)).toBe("strategy");
    expect(effectiveModeForTurn("speed", null)).toBe("speed");
    expect(effectiveModeForTurn("auto", undefined)).toBe("auto");
    expect(effectiveModeForTurn("auto", null)).toBe("auto");
  });
});

describe("shouldSendChecklistState", () => {
  const press = "[Strategy follow-up] I'm at: the tunnels.";
  it("goes with a choice button's question in Strategy and under Auto, when a list is on screen", () => {
    expect(shouldSendChecklistState("strategy", press, true)).toBe(true);
    expect(shouldSendChecklistState("auto", press, true)).toBe(true);
  });
  it("never goes with an ordinary question, with no list, or in Speed or Expert", () => {
    expect(shouldSendChecklistState("auto", "how do i win", true)).toBe(false);
    expect(shouldSendChecklistState("auto", press, false)).toBe(false);
    expect(shouldSendChecklistState("speed", press, true)).toBe(false);
    expect(shouldSendChecklistState("expert", press, true)).toBe(false);
  });
});

describe("shouldResetChecklist", () => {
  it("is true only for a Strategy question no choice button sent", () => {
    expect(shouldResetChecklist("strategy", "how do i win")).toBe(true);
    expect(shouldResetChecklist("strategy", "[Strategy follow-up] I'm at: x")).toBe(false);
    expect(shouldResetChecklist("speed", "how do i win")).toBe(false);
    expect(shouldResetChecklist("auto", "how do i win")).toBe(false);
    expect(shouldResetChecklist(undefined, "how do i win")).toBe(false);
  });
});

describe("modeChangeClearsChecklist and modeKeepsChoiceButtons", () => {
  it("keeps the list between Strategy and Auto, clears it on the way to Speed or Expert", () => {
    expect(modeChangeClearsChecklist("strategy", "auto")).toBe(false);
    expect(modeChangeClearsChecklist("auto", "strategy")).toBe(false);
    expect(modeChangeClearsChecklist("speed", "auto")).toBe(false);
    expect(modeChangeClearsChecklist("strategy", "speed")).toBe(true);
    expect(modeChangeClearsChecklist("auto", "expert")).toBe(true);
  });
  it("keeps the choice buttons in Strategy and Auto only", () => {
    expect(modeKeepsChoiceButtons("strategy")).toBe(true);
    expect(modeKeepsChoiceButtons("auto")).toBe(true);
    expect(modeKeepsChoiceButtons("speed")).toBe(false);
  });
});

describe("a tapped suggestion's mode", () => {
  it("goes with the question that holds its words, and with a choice carried on from the answer", () => {
    holdChipMode("strategy", "How do I beat him?");
    expect(chipModeFor("How do I beat him?")).toBe("strategy");
    expect(chipModeFor("[Strategy follow-up] I'm at: the start.")).toBe("strategy");
  });

  it("is forgotten once another question is sent", () => {
    holdChipMode("expert", "How do I beat him?");
    expect(chipModeFor("something else")).toBeNull();
    expect(chipModeFor("How do I beat him?")).toBeNull();
  });

  it("is not held without words to know the question by", () => {
    holdChipMode("strategy");
    expect(chipModeFor("anything")).toBeNull();
  });
});
