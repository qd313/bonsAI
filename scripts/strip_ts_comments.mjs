#!/usr/bin/env node
/**
 * Title: TypeScript comment stripper
 *
 * Purpose: Prints one TypeScript or TSX file as the list of its words (tokens), with every
 * comment removed. Types, casts, generic arguments, `readonly` and `?` marks are kept in the list,
 * so a change to any of them makes two versions differ. It exists to answer one
 * question for `scripts/comment_only_check.py`: if you take the comments out of
 * two versions of the same file, is what remains exactly the same? When it is,
 * the only thing that changed between those versions was the explaining.
 *
 * Used for: `scripts/comment_only_check.py`, once per changed front-end file.
 * Nothing else calls it.
 *
 * Solves: Reading a diff by eye to decide whether a "comments only" change
 * really was comments only. That judgement is slow, and it is exactly the kind
 * a person skims when there are ninety files of it.
 *
 * Does not: Type-check, or look at any other file. It reads the one file it is
 * given and prints the result, and never writes anything.
 *
 * Gotchas: The file is parsed, not compiled: a compile step erases types, which let a change
 * to a type pass as "comments only". A JSX comment with nothing else in its braces holds nothing
 * and is left out, so adding or removing one is not a change. A comment inside a template string
 * is part of the string and counts as code. The output is not meant to be run or read by a person.
 * It is a fingerprint — only ever compared against another run of this same script.
 */
import ts from "typescript";
import { readFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/strip_ts_comments.mjs <file.ts|file.tsx>");
  process.exit(2);
}

const source = readFileSync(file, "utf8");
const kind = file.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS;
const sf = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, true, kind);
const tokens = [];

/*
 * Walk the tree down to its leaves. Comments are trivia, not nodes, so they never show up; the
 * JSDoc nodes the parser attaches to declarations are skipped by hand. Line breaks and spacing are
 * not tokens either, so a re-wrapped line is not a difference. JSX text is the one leaf whose
 * spacing is its content, so runs of white space in it are folded to one space.
 */
function visit(node) {
  if (ts.isJSDoc(node)) return;
  if (ts.isJsxExpression(node) && !node.expression && !node.dotDotDotToken) return;
  const children = node.getChildren(sf);
  if (children.length) {
    children.forEach(visit);
    return;
  }
  if (node.kind === ts.SyntaxKind.EndOfFileToken) return;
  let text = node.getText(sf);
  if (node.kind === ts.SyntaxKind.JsxText) text = text.replace(/\s+/g, " ").trim();
  if (text) tokens.push(text);
}
visit(sf);

process.stdout.write(tokens.map((t) => JSON.stringify(t)).join("\n"));
