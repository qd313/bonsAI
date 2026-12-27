/**
 * Title: The screen half of the hidden-words comparison
 * Purpose: Read each answer text as the answer bubble does, and say which words a person can read and which are
 *   under a cover.
 * Used for: scripts/hidden_words/compare.py, which copies this file into each copy of the code it compares and
 *   runs it there with a job file. In the ordinary test run there is no job, so it does nothing.
 * Solves: A comparison that copies the bubble's steps goes blind when a step changes, or is handed something new.
 *   This calls the real builder of the answer, each copy its own, and reads the text it put on each section.
 * Does not: Draw anything, press anything, or compare two answers. It reads one text at a time.
 *
 * How it works: the builder is a plain function that returns the answer's elements; every section element carries
 * its text as `body`. The builder is loaded by name when the job runs, so an older copy is read its own way.
 */
import { readFileSync, writeFileSync } from "fs";
import { isValidElement } from "react";
import { it } from "vitest";
import type { MdNode } from "../features/answer/markdown/markdownFenceReader";

/** What the screen is told about the turn besides its text. */
type Ctx = { names: string[]; question: string; asked: string };
/** A drawn section: `{kind, text}` in older code, `{text, wait}` in newer. */
type Part = { kind?: string; text?: string };

const JOB = process.env.HIDDEN_WORDS_JOB;

async function load() {
  const bubble: typeof import("../features/answer/bubble/buildAnswerBubbleElement") = await import(
    "../features/answer/bubble/buildAnswerBubbleElement"
  );
  const reader: typeof import("../features/answer/markdown/markdownFenceReader") = await import(
    "../features/answer/markdown/markdownFenceReader"
  );
  return { build: bubble.buildAnswerBubbleElement, parse: reader.parseLikeThePanel };
}

/** The text of every section under `node`, in the order drawn. */
function sections(node: unknown, found: Part[]): Part[] {
  if (Array.isArray(node)) node.forEach((one) => sections(one, found));
  else if (isValidElement(node)) {
    const props = node.props as Record<string, unknown>;
    const body = props.body as Part | undefined;
    if (body && typeof body === "object" && "text" in body) found.push(body);
    Object.values(props).forEach((value) => sections(value, found));
  }
  return found;
}

/** Every word of `text` as the bubble would draw it, split into readable and covered. */
function reading(screen: Awaited<ReturnType<typeof load>>, ctx: Ctx, live: boolean, text: string): [string, string] {
  const element = screen.build({
    body: text,
    streaming: live,
    spoilerMaskingEnabled: true,
    maxWidthCss: "100%",
    answerKey: "hidden-words",
    isNewestAnswer: true,
    askQuestion: ctx.question,
    appId: "367520",
    appName: "Hollow Knight",
    askedEntity: ctx.asked || null,
    spoilerConsentEffective: false,
    protectedNames: ctx.names,
    spoilerTier: null,
  });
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
  for (const part of sections(element, [])) {
    if (part.kind !== "wait" && part.text) walk(screen.parse(part.text), false);
  }
  return [open.join(" "), shut.join(" ")];
}

it.skipIf(!JOB)("reads each answer text as the screen does", async () => {
  const screen = await load();
  const ctx: Ctx = { names: [], question: "Where is the key?", asked: "" };
  const cover = "`".repeat(3) + "bonsai-spoiler";
  /* A reader that cannot see a word on show, or takes a covered one for one, would make every count worthless. */
  for (const live of [false, true]) {
    for (const leaking of ["The boss is SECRET here.\n\nMore.", "Go left.\n\nThe boss is SECRET"]) {
      if (!reading(screen, ctx, live, leaking)[0].includes("SECRET")) throw new Error("BLIND: a word on show was not seen");
    }
    const [open, shut] = reading(screen, ctx, live, `Go.\n\n${cover}\nSECRET\n${"`".repeat(3)}\n\nMore.`);
    if (open.includes("SECRET") || !open.includes("More")) throw new Error("BLIND: a covered word was counted as on show");
    if (!live && !shut.includes("SECRET")) throw new Error("BLIND: the word under the cover was not found there");
  }
  const items = JSON.parse(readFileSync(JOB as string, "utf8")) as [Ctx, boolean, string][];
  writeFileSync(process.env.HIDDEN_WORDS_OUT as string, JSON.stringify(items.map(([c, live, t]) => reading(screen, c, live, t))));
}, 1_800_000);
