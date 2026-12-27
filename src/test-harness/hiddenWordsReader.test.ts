/**
 * Title: The screen half of the hidden-words comparison
 * Purpose: Read each answer text as the answer bubble does, and say which words a person can read and which are
 *   under a cover.
 * Used for: scripts/hidden_words/compare.py, which copies this file into each copy of the code it compares and
 *   runs it there with a job file. In the ordinary test run there is no job, so it does nothing.
 * Solves: A comparison that reads answers its own way goes blind when the screen's way changes. This calls the
 *   bubble's own steps in the bubble's own order, and fails when a step the newer code must have is missing.
 * Does not: Draw anything, press anything, or compare two answers. It reads one text at a time.
 *
 * How it works: the older copy may not have a step yet (that step is then skipped there, as its screen skipped
 * it), so every step is loaded by name when the job runs. tests/test_hidden_words_compare.py checks that the
 * bubble still prepares a text with exactly these steps.
 */
import { readFileSync, writeFileSync } from "fs";
import { it } from "vitest";
import type { MdNode } from "../features/answer/markdown/markdownFenceReader";

type Ctx = { names: string[]; question: string };
/** A drawn part: `{kind, text}` in older code, `{text, wait}` in newer. */
type Part = { kind?: string; text?: string; wait?: unknown };

const JOB = process.env.HIDDEN_WORDS_JOB;
const OLDER_COPY = process.env.HIDDEN_WORDS_SIDE === "before";

async function load<T>(path: string, name: keyof T & string, mayBeMissing: boolean): Promise<T> {
  try {
    const found = (await import(/* @vite-ignore */ path)) as T;
    if (found[name] !== undefined) return found;
  } catch (error) {
    if (!(mayBeMissing && OLDER_COPY)) throw error;
  }
  if (mayBeMissing && OLDER_COPY) return {} as T;
  throw new Error(`CANNOT READ: ${path} has no ${name}. Update hiddenWordsReader.test.ts to the screen's own steps.`);
}

async function screenSteps() {
  const at = "../features/";
  const sections = await load<typeof import("../features/answer/bubble/buildAnswerSections")>(
    at + "answer/bubble/buildAnswerSections", "answerSectionBodies", false);
  const reader = await load<typeof import("../features/answer/markdown/markdownFenceReader")>(
    at + "answer/markdown/markdownFenceReader", "parseLikeThePanel", false);
  const oneLine = await load<typeof import("../features/spoilers/expandOneLineSpoilerFences")>(
    at + "spoilers/expandOneLineSpoilerFences", "expandOneLineSpoilerFences", false);
  const tags = await load<typeof import("../features/answer/markdown/stripAssistantDisplayTags")>(
    at + "answer/markdown/stripAssistantDisplayTags", "stripAssistantDisplayTags", false);
  const asked = await load<typeof import("../features/spoilers/unwrapAskedEntitySpoilerFences")>(
    at + "spoilers/unwrapAskedEntitySpoilerFences", "unwrapAskedEntitySpoilerFences", false);
  const leftShut = await load<typeof import("../features/spoilers/unwrapAskedEntitySpoilerFences")>(
    at + "spoilers/unwrapAskedEntitySpoilerFences", "withLeftOpenBlocksShut", true);
  const below = await load<typeof import("../features/spoilers/shutLeftOpenBlocks")>(
    at + "spoilers/shutLeftOpenBlocks", "linesBelowAnOpenBox", true);
  const noAnswer = await load<typeof import("../features/answer/transcript/noAnswerNotice")>(
    at + "answer/transcript/noAnswerNotice", "splitNoAnswer", true);
  const notes = await load<typeof import("../features/knowledge-library/notesLineAboveCover")>(
    at + "knowledge-library/notesLineAboveCover", "notesLineToFootWhenUncovered", true);
  return { sections, reader, oneLine, tags, asked, leftShut, below, noAnswer, notes };
}

/** Every word of `text` as the bubble would draw it, split into readable and covered. */
function reading(steps: Awaited<ReturnType<typeof screenSteps>>, ctx: Ctx, live: boolean, text: string): [string, string] {
  const opts = {
    question: ctx.question,
    appId: "367520",
    appName: "Hollow Knight",
    askedEntity: null,
    spoilerConsentEffective: false,
    protectedNames: ctx.names,
    spoilerTier: null,
  };
  const plain = live ? undefined : steps.noAnswer.splitNoAnswer?.(text)?.plain;
  const written = steps.oneLine.expandOneLineSpoilerFences(steps.tags.stripAssistantDisplayTags(plain ?? text, live));
  const saved = steps.leftShut.withLeftOpenBlocksShut?.(written, opts, true, live) ?? written;
  let shown = steps.asked.unwrapAskedEntitySpoilerFences(saved, opts);
  if (!live) shown = steps.below.linesBelowAnOpenBox?.(shown) ?? shown;
  shown = steps.notes.notesLineToFootWhenUncovered?.(shown, saved, true) ?? shown;
  const open: string[] = [];
  const shut: string[] = [];
  const walk = (node: MdNode, covered: boolean) => {
    const here = covered || (node.type === "code" && (node.lang ?? "").toLowerCase() === "bonsai-spoiler");
    const extra = node as { meta?: string | null; alt?: string | null };
    for (const value of [node.value, extra.meta, extra.alt]) {
      if (typeof value === "string" && value) (here ? shut : open).push(value);
    }
    (node.children ?? []).forEach((child) => walk(child, here));
  };
  if (shown.trim()) {
    const unwrapOpen = (fence: string) => steps.asked.shouldUnwrapSpoilerFence(fence, opts);
    for (const part of steps.sections.answerSectionBodies(shown, live, unwrapOpen) as unknown as Part[]) {
      if (part.kind === "wait") continue;
      if (typeof part.text !== "string") throw new Error("CANNOT READ: a drawn part without text: " + Object.keys(part));
      if (part.text) walk(steps.reader.parseLikeThePanel(part.text), false);
    }
  }
  return [open.join(" "), shut.join(" ")];
}

it.skipIf(!JOB)("reads each answer text as the screen does", async () => {
  const steps = await screenSteps();
  const ctx: Ctx = { names: [], question: "How do I beat the boss here?" };
  const cover = "`".repeat(3) + "bonsai-spoiler";
  /* A reader that cannot see a word on show, or takes a covered one for one, would make every count worthless. */
  for (const live of [false, true]) {
    for (const leaking of ["The boss is SECRET here.\n\nMore.", "Go left.\n\nThe boss is SECRET"]) {
      if (!reading(steps, ctx, live, leaking)[0].includes("SECRET")) throw new Error("BLIND: a word on show was not seen");
    }
    const covered = reading(steps, ctx, live, `Go.\n\n${cover}\nSECRET\n${"`".repeat(3)}\n\nMore.`);
    if (covered[0].includes("SECRET")) throw new Error("BLIND: a covered word was counted as on show");
  }
  const items = JSON.parse(readFileSync(JOB as string, "utf8")) as [Ctx, boolean, string][];
  const out = items.map(([about, live, text]) => reading(steps, about, live, text));
  writeFileSync(process.env.HIDDEN_WORDS_OUT as string, JSON.stringify(out));
}, 1_800_000);
