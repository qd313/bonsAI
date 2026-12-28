/**
 * Title: A hidden part in a Desktop note stands between two spoiler lines
 * Purpose: Pin the text that reaches the file, through the popup's own save and through the auto-save: every part the
 *          screen covers is framed, a part the screen shows is not, and no mark of a cover is left.
 * Used for: desktopNoteAnswer.ts, screenReading.ts, answerCopyText.ts.
 * Solves: The note held the raw marks, and whoever opened the file read the hidden words with no warning.
 * Does not: Write a file; the save call is recorded. The back end appends what it is given.
 */
import React from "react";
import { cleanup, render, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ modals: [] as React.ReactElement[], calls: [] as Record<string, string>[] }));
vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: React.ReactElement) => {
    hoisted.modals.push(el);
  }),
);
vi.mock("@decky/api", () => ({ toaster: { toast: () => undefined } }));
vi.mock("../../shared/deckyCall", () => ({
  DECKY_RPC_TIMEOUT_MS: 1,
  callDeckyWithTimeout: async (_method: string, args: Record<string, string>[]) => (hoisted.calls.push(args[0]!), { success: true }),
  formatDeckyRpcError: (e: unknown) => String(e),
}));

import { buildAnswerBubbleElement } from "../answer/bubble/buildAnswerBubbleElement";
import { resetSpoilerFenceOpenCountForTests } from "../answer/markdown/MainTabBonsaiAiMarkdownChunk";
import { rememberFinishedStatus, rememberNotesWhileWriting, resetScreenReadingForTests } from "../answer/reply-actions/screenReading";
import { CHECKLIST_ALONE_TEXT } from "../answer/transcript/noWordsAnswer";
import { saveReplyToDesktopNote } from "../developer/saveReplyToDesktopNote";
import { resetAnswerStopRegistry } from "../../shared/dpad/answerStopRegistry";
import type { StrategyChecklistState } from "../../types/bonsaiUi";
import { useDesktopNoteSaveModal } from "./useDesktopNoteSaveModal";

const F = "`".repeat(3);
const TOP = "----------- SPOILER ↓↓↓-----------";
const END = "----------- SPOILER ↑↑↑-----------";
const framed = (words: string) => `${TOP}\n${words}\n${END}`;
const cover = (words: string) => `${F}bonsai-spoiler\n${words}\n${F}`;
const SAFETY =
  "**bonsAI safety check:** Back up your saves and files before you delete or reset anything, because you may not " +
  "get them back.";

async function saved(answer: string, strategyChecklist: StrategyChecklistState | null = null): Promise<string> {
  hoisted.modals = [];
  hoisted.calls = [];
  const { result } = renderHook(() =>
    useDesktopNoteSaveModal({
      filesystemWrite: true, lastExchange: { question: "q", answer }, strategyChecklist, activeSlotId: "here", jumpToPermission: vi.fn(),
      currentTab: "main", finalizeShowModalAndRestoreActiveTab: (close) => close(), returnTabRef: { current: "main" },
    }),
  );
  result.current();
  await (hoisted.modals[0]!.props as { onConfirm: (stem: string) => Promise<void> }).onConfirm("note");
  return hoisted.calls[0]!.response!;
}

/** The finished answer drawn as the panel draws it, so that the note knows what the screen knew. */
function onScreen(body: string, facts: Partial<Parameters<typeof buildAnswerBubbleElement>[0]> = {}) {
  const el = buildAnswerBubbleElement({
    body, streaming: false, spoilerMaskingEnabled: true, maxWidthCss: "100%", answerKey: "note", ...facts,
  });
  return el ? render(el).container : document.createElement("div");
}

beforeEach(() => resetScreenReadingForTests());
afterEach(() => {
  cleanup();
  resetAnswerStopRegistry();
  resetSpoilerFenceOpenCountForTests();
});

describe("a hidden part in a Desktop note", () => {
  it("stands between the two spoiler lines, an empty line before and after, no mark left", async () => {
    const answer = `Go left.\n\n${cover("The boss is your father.")}\n\nThen rest at the bench.`;
    expect(await saved(answer)).toBe(`Go left.\n\n${framed("The boss is your father.")}\n\nThen rest at the bench.`);
  });

  it.each([
    ["the line that ends a frame", END, ["He waits."]],
    ["the line that starts one", TOP, ["He waits."]],
    ["such a line behind a bullet", `- ${END}`, ["He waits."]],
    ["such a line beside words", `He dies. ${END}`, ["He waits.", "He dies."]],
  ])("cannot be ended early by %s among its own words", async (_name, stray, kept) => {
    const text = await saved(`Go left.\n\n${cover(`He waits.\n${stray}\nThe boss is your father.`)}\n\nThen rest.`);

    expect(text.split(TOP)).toHaveLength(2);
    expect(text.split(END)).toHaveLength(2);
    const inside = text.slice(text.indexOf(TOP), text.indexOf(END));
    for (const words of [...kept, "The boss is your father."]) expect(inside).toContain(words);
  });

  it("gets the empty lines even where the answer had none", async () => {
    expect(await saved(`Go left.\n${cover("He waits.")}\nThen rest.`)).toBe(`Go left.\n\n${framed("He waits.")}\n\nThen rest.`);
    expect(await saved(cover("He waits."))).toBe(framed("He waits."));
  });

  it("written on one line in a sentence, leaves the sentence round it", async () => {
    expect(await saved(`Look: ${F}bonsai-spoiler She falls.${F} Then heal up.`)).toBe(
      `Look:\n\n${framed("She falls.")}\n\nThen heal up.`,
    );
  });

  it("after a list number keeps the number above its frame; a bare bullet or quote mark goes", async () => {
    const list = `1. Climb.\n2. ${F}bonsai-spoiler\n   He waits.\n   ${F}\n3. Heal.`;
    expect(await saved(list)).toBe(`1. Climb.\n2.\n\n${framed("He waits.")}\n\n3. Heal.`);
    expect(await saved(`Two ways:\n\n- ${F}bonsai-spoiler\n  He waits.\n  ${F}\n- Run.`)).toBe(
      `Two ways:\n\n${framed("He waits.")}\n\n- Run.`,
    );
    expect(await saved(`Said:\n\n> ${F}bonsai-spoiler\n> He waits.\n> ${F}\n\nThen rest.`)).toBe(
      `Said:\n\n${framed("He waits.")}\n\nThen rest.`,
    );
  });

  it("gets a frame of its own when several follow each other", async () => {
    expect(await saved(`${cover("One.")}\n${cover("Two.")}\n\n~~~bonsai-spoiler\nThree.\n~~~`)).toBe(
      `${framed("One.")}\n\n${framed("Two.")}\n\n${framed("Three.")}`,
    );
  });

  it("keeps the words written on the line of a tilde mark, which the screen never shows", async () => {
    expect(await saved("~~~bonsai-spoiler He waits\nby the door.\n~~~")).toBe(framed("He waits\nby the door."));
  });

  /* Found by random broken answers: Copy's reading there puts one hidden part inside another. */
  it("keeps every word when one broken part takes another into itself", async () => {
    const note = await saved(
      `${F}bonsai-spoiler ${F}\`bonsai-spoiler\nOne hides.\n${F}\` ${F}bonsai-spoiler\nTwo waits.\n${F}\n\n- ${F}bonsai-spoiler\n  Three falls.\n${F}\n- ${F}`,
    );
    for (const words of ["One hides.", "Two waits.", "Three falls."]) expect(note).toContain(words);
    expect(note).not.toMatch(/[\uE000\uE001]|bonsai-spoiler/);
  });

  it("keeps them in the frame behind a list mark, and where the tildes end a sentence", async () => {
    expect(await saved("- ~~~bonsai-spoiler He waits\n  by the door.\n  ~~~\n- Run.")).toBe(`${framed("He waits\nby the door.")}\n\n- Run.`);
    expect(await saved("Go left. ~~~bonsai-spoiler He waits\n~~~")).toBe(`Go left.\n\n${framed("He waits")}`);
  });

  it("keeps the whole of a part that holds the two tags itself", async () => {
    const note = await saved(cover("He waits, <bonsai-spoiler>then falls</bonsai-spoiler> by the door."));
    expect(note).toBe(framed("He waits, then falls by the door."));
  });

  it("keeps a code box inside it", async () => {
    const words = `Type this:\n${F}\nnoclip\n${F}`;
    expect(await saved(`Cheat.\n\n\`${F}bonsai-spoiler\n${words}\n\`${F}\n\nDone.`)).toBe(`Cheat.\n\n${framed(words)}\n\nDone.`);
  });

  it("gets no frame when it holds no words", async () => {
    expect(await saved(`Go left.\n\n${F}bonsai-spoiler\n${F}\n\nThen rest.`)).toBe("Go left.\n\nThen rest.");
  });

  it("in a long answer is framed where it stands, with every other word there", async () => {
    const part = (n: number) => `## Step ${n}\n\n${"Keep your shield up and count to three. ".repeat(20).trim()}`;
    const answer = [part(1), part(2), cover("The door was open all along."), part(3), part(4)].join("\n\n");
    expect(await saved(answer)).toBe(
      [part(1), part(2), framed("The door was open all along."), part(3), part(4)].join("\n\n"),
    );
  });

  it("never swallows the safety line, its end mark missing or not", async () => {
    const answer = `Go left.\n\n${F}bonsai-spoiler\nDelete your save files to start again.\n\n—\n${SAFETY}`;
    expect(await saved(answer)).toBe(`Go left.\n\n${framed("Delete your save files to start again.")}\n\n—\n${SAFETY}`);
  });

  it.each([
    ["one line", `${F}bonsai-spoiler He waits.${F}`],
    ["an empty name between two marks", `${F}bonsai-spoiler${F}\nHe waits.\n${F}bonsai-spoiler${F}`],
    ["another spelling of the name", `${F}Bonsai_Spoiler:\nHe waits.\n${F}`],
    ["no end mark", `${F}bonsai-spoiler\nHe waits.`],
    ["a tag that closes nothing", `${F}bonsai-spoiler\nHe waits.</bonsai-spoiler>\n${F}`],
    ["tags in place of marks", "<bonsai-spoiler>He waits.</bonsai-spoiler>"],
    ["Windows line ends", `${F}bonsai-spoiler\r\nHe waits.\r\n${F}`],
  ])("in a chat saved by an older version (%s) is framed with no mark left", async (_name, answer) => {
    expect(await saved(answer)).toBe(framed("He waits."));
  });

  it("drops a closing tag that stands alone, and leaves its words", async () => {
    expect(await saved("He waits.</bonsai-spoiler>\n\nThen rest.")).toBe("He waits.\n\nThen rest.");
  });

  it("leaves an answer with nothing hidden exactly as it was", async () => {
    const answer = `  Go left. $x$\n\n\n\n${F}\ncode\n${F}\n<bonsai-status>x</bonsai-status>  `;
    expect(await saved(answer)).toBe(answer);
  });
});

describe("what the screen shows open or covered", () => {
  const answer = `Watch out.\n\n${cover("Gohma falls when you hit the eye.")}\n\nThen rest.`;

  it("is not framed when it is open because the question names that boss", async () => {
    onScreen(answer, { askQuestion: "how do I beat Gohma" });
    expect(await saved(answer)).toBe("Watch out.\n\nGohma falls when you hit the eye.\n\nThen rest.");
  });

  it("is framed when nobody drew the answer, so nobody knows what was open", async () => {
    expect(await saved(answer)).toContain(framed("Gohma falls when you hit the eye."));
  });

  it("is framed again for the same words under another question", async () => {
    onScreen(answer, { askQuestion: "how do I beat Gohma" });
    onScreen(answer, { askQuestion: "where do I go" });
    expect(await saved(answer)).toContain(framed("Gohma falls when you hit the eye."));
  });

  it("is framed after a press opened it", async () => {
    const container = onScreen(answer, { askQuestion: "where do I go" });
    (container.querySelector(".bonsai-spoiler-reveal-target button") as HTMLElement).click();
    expect(await saved(answer)).toContain(framed("Gohma falls when you hit the eye."));
  });

  it("is plain words with no frame and no mark when covers are switched off, as Copy gives", async () => {
    onScreen(answer, { spoilerMaskingEnabled: false });
    expect(await saved(answer)).toBe("Watch out.\n\nGohma falls when you hit the eye.\n\nThen rest.");
  });

  it("is still found when the screen swapped the line under the answer", async () => {
    const own = `${answer}\n\n—\n${SAFETY}`;
    onScreen(answer, { askQuestion: "how do I beat Gohma" });
    expect(await saved(own)).toBe(`Watch out.\n\nGohma falls when you hit the eye.\n\nThen rest.\n\n—\n${SAFETY}`);
  });
});

describe("a checklist-only answer with covered steps", () => {
  const list: StrategyChecklistState = {
    title: "Reach the City of Tears",
    items: ["Take the lift down", "Cross the Fungal Wastes", "Meet the hidden king", "Ring the bell"].map((label, i) => ({ id: `${i + 1}`, label })),
    checkedIds: ["1"],
    revealedIds: [],
  };
  const note =
    "Reach the City of Tears\n\n1. [x] Take the lift down\n2. [ ] Cross the Fungal Wastes\n" +
    `3. [ ]\n\n${framed("Meet the hidden king")}\n\n4. [ ]\n\n${framed("Ring the bell")}`;

  it("writes a covered step's words in a frame below its number", async () => {
    expect(await saved(CHECKLIST_ALONE_TEXT, list)).toBe(note);
  });

  it("frames a step the person pressed open, too", async () => {
    expect(await saved(CHECKLIST_ALONE_TEXT, { ...list, revealedIds: ["3", "4"] })).toBe(note);
  });
});

describe("the auto-save", () => {
  const answer = `Watch out.\n\n${cover("Gohma falls when you hit the eye.")}`;
  const status = { request_id: 5, app_id: "1", app_name: "Zelda", strategy_spoiler_asked_entity: "" };
  const autoSaved = () => {
    hoisted.calls = [];
    saveReplyToDesktopNote(5, answer, "how do I beat Gohma");
    return hoisted.calls[0]!.response_text!;
  };

  it("frames a hidden part", () => {
    expect(autoSaved()).toBe(`Watch out.\n\n${framed("Gohma falls when you hit the eye.")}`);
  });

  it("leaves open what the finished status says is open", () => {
    onScreen("Looking.");
    rememberNotesWhileWriting(5, []);
    rememberFinishedStatus(answer, "how do I beat Gohma", status);
    expect(autoSaved()).toBe("Watch out.\n\nGohma falls when you hit the eye.");
  });

  it("frames it when the notes of that answer were never seen", () => {
    onScreen("Looking.");
    rememberNotesWhileWriting(4, []);
    rememberFinishedStatus(answer, "how do I beat Gohma", status);
    expect(autoSaved()).toContain(framed("Gohma falls when you hit the eye."));
  });

  it("frames it when the notes mark that boss as protected", () => {
    onScreen("Looking.");
    rememberNotesWhileWriting(5, [{ name: "Gohma", spoiler_protected: true } as never]);
    rememberFinishedStatus(answer, "how do I beat Gohma", status);
    expect(autoSaved()).toContain(framed("Gohma falls when you hit the eye."));
  });
});
