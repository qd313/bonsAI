/**
 * Title: Reading the model's own thinking for the screen
 *
 * Purpose: When a model that can think is asked a question, it writes out its thinking before it
 * writes the answer. This file turns that raw thinking into the small pieces the chat draws: the
 * tidy thinking text, the "41 s" on the fold row above a
 * finished answer, and a tidy record of a turn's thinking to keep with the saved chat.
 *
 * Used for: the Main tab chat transcript (the live lines and the fold row), the hook that polls a
 * running question, and the code that reopens a saved chat.
 *
 * Solves: three small jobs that would otherwise be written three times, in three places, slightly
 * differently — and every one of them has to cope with the computer side sending nothing at all,
 * because thinking is off by default and older saved chats have none.
 *
 * Does not: draw anything, decide when the fold row shows, or talk to the computer side.
 *
 * Gotchas:
 *   - With headings the live block draws step titles only (mergeLiveSteps, liveStepLines); without,
 *     one line (newestThinkingLine). tidyReasoningText cleans it and the thinking kept for the fold.
 *   - A gap of under a second still reads "1 s". A row that says "0 s" looks broken.
 */
import type { TurnReasoning } from "../../../types/bonsaiUi";

/*
 * The model's own thinking is written for itself, in markdown, and a large part of it is our own
 * instructions read back: a "Determine Constraints" step listing every "Must ..." rule, an output
 * format step, and a closing "Status line? Yes." checklist. Measured on the Deck
 * (workshop:test-evidence/plan70-THINKING-CHECKLIST.png), that is what filled
 * the live line on every answer. The shapes below are the ones the model really writes; the tests
 * beside this file use its own words.
 */
/** A numbered step heading: "4.  **Determine Constraints:**". */
const STEP_HEADING_RE = /^\s*\d+\.\s+\*\*([^*]+)\*\*/;
/** Step titles that are the model checking its instructions, not working on the question. */
const RULE_STEP_TITLE_RE =
  /constraint|\brules?\b|checklist|final (?:check|review|polish)|self-check|(?:check|review) against|verif|requirement|output (?:structure|format)|generate (?:the )?output|^execution|final output|confidence/i;
/** A list line: "    *   text", "- text" or "3. text". Group 1 is the text. */
const LIST_LINE_RE = /^\s*(?:[*-]|\d+\.)\s+(.*)$/;
/**
 * A self-check: "Direct and concise? Yes, ...", "Ali G voice? Yes." A real question the model asks
 * about the game opens with a question word ("Is the boss weak to fire? Yes, ...") and is kept.
 */
const SELF_CHECK_RE =
  /^(?!(?:is|are|does|do|did|can|could|should|would|will|what|which|how|why|where|when|who)\b)[^?]{1,120}\?\s*(?:yes|no)\b/i;
/** A restated rule: "Must start with `<bonsai-status>`." */
const RESTATED_RULE_RE = /^must\b/i;
/**
 * A setup line: "Mode: Strategy Guide mode (active).", "Voice: Ali G (...)", "Constraint (Content):
 * Must lead with tactics, ..." -- the model listing how it was told to answer. A line keyed on anything else ("Game:", "Boss:") stays.
 */
const SETUP_LINE_RE = /^(?:mode|voice|persona|character|tone|constraints?)\b[^:\n]{0,40}:/i;
/** The heading the model puts on top of its own notes. */
const THINKING_HEADING_RE = /^\s*(?:\*\*)?Thinking Process:?(?:\*\*)?\s*/i;

function stripMarks(line: string): string {
  return line
    .replace(/^(\s*)[*-]\s+/, "$1• ")
    .replace(/\*\*/g, "")
    .replace(/\*([^*\n]+)\*/g, "$1")
    .replace(/`+/g, "");
}

/**
 * Feature: the model's thinking without the marks it writes for itself.
 * In: raw thinking; with `dropRuleChecklist`, also leave out the model re-checking its rules.
 * Out: the text to draw, trimmed.
 *
 * Always removed: the raw "Thinking Process:" heading, bold and italic stars, and backtick marks
 * (the words inside them stay -- a quoted note title is real content). A "[hidden]" cover the
 * computer side put in is left exactly as it is. List stars become a plain bullet.
 *
 * With `dropRuleChecklist` (the live line): a step whose title is about constraints, rules, the
 * output format or a final check is left out whole, and so is any "Must ..." rule line or
 * "...? Yes." self-check that shows before the first step heading of the slice (the heading was
 * cut off above it). A "Mode:", "Voice:", "Persona:", "Character:", "Tone:" or "Constraint:" list
 * line, restating how the model was set up, is left out wherever it is. Inside a step about the
 * question itself, every other line is kept. The opened
 * reasoning block keeps the checklist: it is the whole record the person chose to open.
 */
export function tidyReasoningText(
  text: string,
  { dropRuleChecklist = false }: { dropRuleChecklist?: boolean } = {},
): string {
  const kept: string[] = [];
  let step: "none" | "rule" | "work" = "none";
  for (const rawLine of text.split("\n")) {
    const line = kept.length === 0 ? rawLine.replace(THINKING_HEADING_RE, "") : rawLine;
    if (dropRuleChecklist) {
      const heading = STEP_HEADING_RE.exec(line);
      if (heading) step = RULE_STEP_TITLE_RE.test(heading[1].trim()) ? "rule" : "work";
      if (step === "rule") continue;
      const listed = LIST_LINE_RE.exec(line);
      if (listed && !heading) {
        const body = stripMarks(listed[1]).trim();
        if (SELF_CHECK_RE.test(body)) continue;
        if (SETUP_LINE_RE.test(body)) continue;
        if (step === "none" && RESTATED_RULE_RE.test(body)) continue;
      }
    }
    if (kept.length === 0 && !line.trim()) continue;
    kept.push(stripMarks(line));
  }
  return kept.join("\n").replace(/\n{3,}/g, "\n\n").trim();
}

/** One numbered step of the model's thinking: its number and its cleaned title. */
export type LiveStep = { n: number; title: string };

/** One line of the live thinking block: a step title, and whether the model has moved past it. */
export type LiveStepLine = { text: string; done: boolean };

/*
 * The live line shows the model's step titles only. Any line-by-line clean-up still let something
 * through on the Deck: new rule-shaped
 * lines, and a game note quoted word for word, reward included, that the answer itself would put
 * behind a spoiler cover (workshop:test-evidence/plan72-F3-THINK.json). A step title is short, is
 * written by the model about its own work, and never holds a note.
 *
 * A step heading starts a line with its number and is whole: bold with both pairs of stars
 * ("1.  **Analyze the Request:** ...") or plain up to its colon ("5.  Consult Local Knowledge
 * Base:"). An indented number is a list inside a step, not a step; a heading still being written
 * waits until it is whole, so a half title never flashes.
 */
const LIVE_STEP_BOLD_RE = /^(\d+)\.\s+\*\*([^*\n]+?)\*\*/;
const LIVE_STEP_PLAIN_RE = /^(\d+)\.\s+([^*\n:]{2,80}):/;
/** Steps about how the model was set up rather than about the question. */
const LIVE_SETUP_STEP_RE = /\b(?:mode|voice|persona|tone|character)\b/i;
/** The six-line box, less one line of room. */
const LIVE_STEPS_SHOWN = 5;

function cleanStepTitle(raw: string): string {
  return raw
    .replace(/\([^)]*\)/g, "")
    .replace(/[*`]/g, "")
    .replace(/\s+/g, " ")
    .replace(/[\s:.]+$/, "")
    .trim();
}

/**
 * Feature: the step titles seen so far in this turn's thinking.
 * In: the steps already seen, and the newest slice the screen received. Out: every step seen,
 * in step order.
 *
 * The computer side sends only the newest 600 characters, so an early step's heading leaves the
 * slice while the model writes on; keeping what was seen is what stops early steps vanishing. A
 * step number seen again keeps its newest title.
 */
export function mergeLiveSteps(prev: readonly LiveStep[], slice: string): LiveStep[] {
  const byNumber = new Map<number, string>(prev.map((s) => [s.n, s.title]));
  for (const line of slice.split("\n")) {
    const m = LIVE_STEP_BOLD_RE.exec(line) ?? LIVE_STEP_PLAIN_RE.exec(line);
    if (!m) continue;
    const title = cleanStepTitle(m[2]);
    if (title) byNumber.set(Number(m[1]), title);
  }
  return [...byNumber.entries()].sort((a, b) => a[0] - b[0]).map(([n, title]) => ({ n, title }));
}

/**
 * Feature: what the live thinking block draws.
 * In: the steps seen so far. Out: at most five lines, the newest last.
 *
 * Steps about the model's own rules, mode, voice, output format or checks never show; while the
 * model is on one, the last step that does show stays current. Earlier steps read "Title ✓" and
 * the current one "Title…". No steps yet, or none that show: nothing at all.
 */
export function liveStepLines(steps: readonly LiveStep[]): LiveStepLine[] {
  const shown = steps.filter(
    (s) => !RULE_STEP_TITLE_RE.test(s.title) && !LIVE_SETUP_STEP_RE.test(s.title),
  );
  return shown.slice(-LIVE_STEPS_SHOWN).map((s, i, all) => {
    const done = i < all.length - 1;
    return { text: done ? `${s.title} ✓` : `${s.title}…`, done };
  });
}

/**
 * Feature: the one line of thinking under the question, for an AI that writes no headings.
 * In: the back end's newest whole lines, covered. Out: the newest one the older clean-up lets through, or "".
 */
export function newestThinkingLine(lines: string): string {
  const kept = tidyReasoningText(lines, { dropRuleChecklist: true }).split("\n");
  return kept.map((line) => line.trim()).filter(Boolean).pop() ?? "";
}

/**
 * Feature: the "· 41 s" on the fold row.
 * In: whole seconds, or nothing at all. Out: the text to draw.
 *
 * Anything under a second, and anything missing, reads "1 s": there was thinking — that is why the
 * row is on screen — so a "0 s" would just look like a fault.
 */
export function formatReasoningSeconds(seconds: number | null | undefined): string {
  const whole =
    typeof seconds === "number" && Number.isFinite(seconds) ? Math.round(seconds) : 0;
  return `${whole < 1 ? 1 : whole} s`;
}

/** The fold row's whole label, closed or open. */
export function reasoningFoldLabel(open: boolean, seconds: number | null | undefined): string {
  return `${open ? "Hide" : "Show"} reasoning · ${formatReasoningSeconds(seconds)}`;
}

function finiteOrNull(value: unknown): number | null {
  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

/**
 * Feature: a reopened chat still has its fold row.
 * In: whatever the computer side saved beside a turn. Out: a tidy record, or nothing.
 *
 * Nothing is the common answer: thinking is off by default, and every turn saved before this
 * existed has no such record at all. Anything with no readable text counts as nothing, so a turn
 * that thought and then wrote an empty think does not grow a row with no content behind it.
 */
export function normalizeTurnReasoning(value: unknown): TurnReasoning | undefined {
  if (!value || typeof value !== "object") return undefined;
  const raw = value as { text?: unknown; seconds?: unknown; tokens?: unknown };
  const text = typeof raw.text === "string" ? raw.text : "";
  if (!text.trim()) return undefined;
  return {
    text,
    seconds: finiteOrNull(raw.seconds),
    tokens: finiteOrNull(raw.tokens) ?? 0,
  };
}

/**
 * Feature: the fold row on the answer that just finished.
 * In: the finished status the panel polled. Out: a tidy record, or nothing.
 *
 * The same "no text means nothing" rule as above, which is what keeps the row off an answer that
 * failed with nothing written (no fold on a turn with no answer).
 */
export function reasoningFromFinishedStatus(status: {
  reasoning_text?: string | null;
  reasoning_seconds?: number | null;
  reasoning_tokens?: number | null;
}): TurnReasoning | undefined {
  return normalizeTurnReasoning({
    text: typeof status.reasoning_text === "string" ? status.reasoning_text : "",
    seconds: status.reasoning_seconds,
    tokens: status.reasoning_tokens,
  });
}
