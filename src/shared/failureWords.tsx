/**
 * Title: The pair a person reads when something fails, on the screen's side
 *
 * Purpose: Put a plain sentence and the real error together, the way the back end does it for an answer
 * (py_modules/backend/core/failure_words.py), and draw the small error line. The one place for it: a spot that shows
 * a failure hands its plain words and the raw error to this file and does not write its own mix.
 *
 * Used for: the chat's failed answer, the AI tab, the AI models box, and every other line that used to show an
 * internal text such as "RPC timeout after 13000ms: test_ollama_connection".
 *
 * Solves: The maintainer's rule: "When it fails, give the error message. Sugar coating it can be annoying for advanced
 * users. We will cater to both." New people read the first line, advanced ones the second.
 *
 * Does not: Decide what the plain words are. A pop-up gets the pair through failureToast.ts.
 */
import React from "react";
import { textPx } from "../styles/textPx";

const MAX_ERROR_LETTERS = 240;

/*
 * In: an error text. Out: one line of at most 240 letters, with no tags, no code marks and, of a traceback, its end.
 * A home folder reads "~" and a machine's address "(address)": neither is put on the screen.
 */
export function errorLine(raw: string): string {
  let words = raw.replace(/`/g, "");
  if (words.includes("Traceback (most recent call last)")) {
    words = words.split("\n").filter((line) => line.trim()).pop() ?? words;
  }
  words = words.replace(/<[/!?a-z][^<>]{0,300}>/gi, " ").replace(/\s+/g, " ").trim();
  words = words.replace(/\/home\/[^/\s'":]+/g, "~").replace(/\b\d{1,3}(?:\.\d{1,3}){3}(?::\d+)?\b/g, "(address)");
  return words.length > MAX_ERROR_LETTERS ? `${words.slice(0, MAX_ERROR_LETTERS - 1).trimEnd()}…` : words;
}

/* True for the text a call to the back end ends with when its time is up (deckyCall.ts writes it). */
export function isCallTimeout(error: string): boolean {
  return error.includes("RPC timeout after");
}

/* In: a sentence and an error text. Out: both as one text, an empty line between, so a chat keeps and copies both. */
export function failureText(plain: string, error: string): string {
  const line = errorLine(error);
  return line && line !== plain ? `${plain}\n\n${line}` : plain;
}

/* In: a text that may hold the pair. Out: its plain words, and the error ("" when there is none). */
export function splitFailure(text: string): { plain: string; error: string } {
  const at = text.indexOf("\n\n");
  return at < 0 ? { plain: text, error: "" } : { plain: text.slice(0, at), error: text.slice(at + 2).trim() };
}

/*
 * The real error, small and in even letters as in a log, right below its plain words. Four lines at most; the whole
 * text is in the log. Not a stop for the D-pad.
 */
export function RealError(props: { text: string; style?: React.CSSProperties }) {
  if (!props.text) return null;
  return (
    <div
      className="bonsai-real-error"
      style={{
        fontFamily: 'ui-monospace, Consolas, "DejaVu Sans Mono", monospace',
        fontSize: textPx(10),
        lineHeight: 1.4,
        color: "#9fb0ab",
        overflowWrap: "anywhere",
        display: "-webkit-box",
        WebkitBoxOrient: "vertical",
        WebkitLineClamp: 4,
        overflow: "hidden",
        ...props.style,
      }}
    >
      {props.text}
    </div>
  );
}

/* A text that may hold the pair, drawn: its plain words, and the real error small below them when there is one. */
export function FailureLines(props: { text: string; style?: React.CSSProperties }) {
  const { plain, error } = splitFailure(props.text);
  return (
    <>
      {plain}
      <RealError text={error} style={props.style} />
    </>
  );
}
