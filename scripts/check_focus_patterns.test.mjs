// Tests for scripts/check-focus-patterns.mjs, rule "move-props-on-button" (plan 93, lane B10).
// Run with:  node --test scripts/check_focus_patterns.test.mjs
// `npm run test:py` runs this file too, through tests/test_check_focus_patterns.py, because
// vitest only collects src/**/*.test.{ts,tsx} and a script under scripts/ cannot live there.
//
// Each case writes a one-file tree to a scratch folder and runs the real checker on it
// (FOCUS_PATTERNS_ROOT points the checker at that folder), against an empty baseline.
import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT = path.join(path.dirname(fileURLToPath(import.meta.url)), "check-focus-patterns.mjs");

function run(source, otherFiles = {}) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "focuspat-"));
  fs.mkdirSync(path.join(root, "src"));
  fs.mkdirSync(path.join(root, "scripts"));
  fs.writeFileSync(path.join(root, "src", "Row.tsx"), source);
  for (const [name, text] of Object.entries(otherFiles)) fs.writeFileSync(path.join(root, "src", name), text);
  fs.writeFileSync(path.join(root, "scripts", "focus-baseline.json"), JSON.stringify({ total: 0, counts: {} }));
  const out = spawnSync("node", [SCRIPT], { env: { ...process.env, FOCUS_PATTERNS_ROOT: root }, encoding: "utf8" });
  fs.rmSync(root, { recursive: true, force: true });
  return { code: out.status, text: out.stdout + out.stderr };
}

test("a move handler written as an attribute on a Decky Button is caught (the old rule)", () => {
  const r = run(`export const A = () => <Button onMoveDown={() => true}>x</Button>;`);
  assert.equal(r.code, 1);
  assert.match(r.text, /onMoveDown on <Button>/);
});

test("move handlers spread onto a Decky Button inside an object are caught", () => {
  const r = run(
    `export const A = () => (
      <Button {...({ onMoveUp: () => true, onMoveDown: () => true } as unknown as Record<string, unknown>)}>x</Button>
    );`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /onMoveUp spread on <Button>/);
});

test("move handlers spread from a named object in the same file are caught", () => {
  const r = run(
    `const nav = { onMoveLeft: () => true };
     export const A = () => <ButtonItem {...nav}>x</ButtonItem>;`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /onMoveLeft spread on <ButtonItem>/);
});

test("the same spread on a Focusable, which Steam does call, is fine", () => {
  const r = run(
    `export const A = () => (
      <Focusable {...({ onMoveUp: () => true } as unknown as Record<string, unknown>)}><Button>x</Button></Focusable>
    );`,
  );
  assert.equal(r.code, 0, r.text);
});

test("a spread with no move handler in it, on a Button, is fine", () => {
  const r = run(`export const A = () => <Button {...({ "data-x": "1" } as Record<string, unknown>)}>x</Button>;`);
  assert.equal(r.code, 0, r.text);
});

const SHARED_MOVES = `export function rowMoves(i: number) {
  return { onMoveUp: () => true, onMoveDown: () => true, onMoveLeft: () => true, onMoveRight: () => true };
}
export const arrowMoves = (i: number) => ({ onMoveUp: () => true });`;

test("move handlers handed out by a shared function in another file, spread onto a Decky Button, are caught", () => {
  const r = run(
    `import { rowMoves } from "./moves";
     export const A = () => (
      <Button {...({ ...rowMoves(0), onOKButton: () => {} } as Record<string, unknown>)}>x</Button>
    );`,
    { "moves.ts": SHARED_MOVES },
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /rowMoves\(\) spread on <Button>/);
});

test("the same shared function written as an arrow, spread straight onto a ButtonItem, is caught", () => {
  const r = run(
    `import { arrowMoves } from "./moves";
     export const A = () => <ButtonItem {...arrowMoves(0)} {...arrowMoves(1)}>x</ButtonItem>;`,
    { "moves.ts": SHARED_MOVES },
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /arrowMoves\(\) spread on <ButtonItem>/);
});

test("the shared function's handlers spread onto a Focusable are fine", () => {
  const r = run(
    `import { rowMoves } from "./moves";
     export const A = () => <Focusable {...(rowMoves(0) as Record<string, unknown>)}><Button>x</Button></Focusable>;`,
    { "moves.ts": SHARED_MOVES },
  );
  assert.equal(r.code, 0, r.text);
});

test("a function that returns something else, spread onto a Button, is fine", () => {
  const r = run(
    `import { label } from "./labels";
     export const A = () => <Button {...label()}>x</Button>;`,
    { "labels.ts": `export function label() { return { "aria-label": "x" }; }` },
  );
  assert.equal(r.code, 0, r.text);
});

// Helpers kept inside one file, in the shapes the pull box writes them.

test("a move-handler helper kept inside one file, spread onto a Decky Button, is caught", () => {
  const r = run(
    `const nav = () => ({ onMoveUp: () => true });
     export const A = () => <Button {...nav()}>x</Button>;`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /nav\(\) spread on <Button>/);
});

test("a local helper spread into an object, with a cast, inside a component is caught", () => {
  const r = run(
    `export function Strip() {
       const nav = (key: string): Record<string, unknown> => ({ onMoveUp: () => go(key), onMoveDown: () => go(key) });
       const sw = (key: string) => (
         <Button {...({ ...nav(key), onOKButton: () => {} } as unknown as Record<string, unknown>)}>x</Button>
       );
       return sw("a");
     }`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /nav\(\) spread on <Button>/);
});

test("a local helper that casts its object and takes the other settings as a parameter is caught", () => {
  const r = run(
    `export const bar = (b: { up: () => boolean }) => {
       const nav = (extra: Record<string, unknown>) =>
         ({ onMoveUp: b.up, ...extra }) as unknown as Record<string, unknown>;
       return <Button {...nav({ onOKButton: () => {} })}>x</Button>;
     };`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /nav\(\) spread on <Button>/);
});

test("a local helper written with the function word and a return, and one kept in a name first, are caught", () => {
  const r = run(
    `function moves() { return { onMoveRight: () => true }; }
     export const A = () => <DialogButton {...moves()}>x</DialogButton>;
     export const B = () => {
       const kept = moves();
       return <ButtonItem {...kept}>x</ButtonItem>;
     };`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /moves\(\) spread on <DialogButton>/);
  assert.match(r.text, /moves\(\) spread on <ButtonItem>/);
});

test("a local helper wrapped in useCallback, kept in a name and spread into a Button, is caught", () => {
  const r = run(
    `export function Table() {
       const rowMoves = useCallback((row: number) => ({ onMoveUp: () => up(row) }), [up]);
       const cell = rowMoves(1);
       return <Button {...({ ...cell, onOKButton: () => {} } as unknown as Record<string, unknown>)}>x</Button>;
     }`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /rowMoves\(\) spread on <Button>/);
});

test("handlers kept with useMemo and spread onto a Button are caught", () => {
  const r = run(
    `export function Row() {
       const moves = React.useMemo(() => ({ onMoveDown: () => true }), []);
       return <Button {...moves}>x</Button>;
     }`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /moves spread on <Button>/);
});

test("a local helper spread onto a Focusable is fine", () => {
  const r = run(
    `const nav = () => ({ onMoveUp: () => true });
     export const A = () => <Focusable {...nav()}><Button>x</Button></Focusable>;`,
  );
  assert.equal(r.code, 0, r.text);
});

test("settings handed in from outside the file are not guessed at, even when a helper elsewhere shares the name", () => {
  const r = run(
    `export const Own = () => {
       const nav = () => ({ onMoveUp: () => true });
       return <Focusable {...nav()}>x</Focusable>;
     };
     export const Given = (nav: () => Record<string, unknown>) => <Button {...nav()}>x</Button>;
     export const Unpacked = ({ nav }: { nav: () => Record<string, unknown> }) => <Button {...nav()}>x</Button>;
     export const FromProps = (props: { nav: Record<string, unknown> }) => {
       const { nav } = props;
       return <Button {...nav}>x</Button>;
     };`,
  );
  assert.equal(r.code, 0, r.text);
});

test("a local helper with no move handler in it, spread onto a Button, is fine", () => {
  const r = run(
    `const look = () => ({ "data-x": "1", onOKButton: () => {} });
     export const A = () => <Button {...look()}>x</Button>;`,
  );
  assert.equal(r.code, 0, r.text);
});

// Rule "keydown-dpad": the Deck sends no key events for the D-pad, so code that waits for one is dead there.

test("ArrowDown read in a key handler is caught", () => {
  const r = run(`export const A = () => <div onKeyDown={(ev) => { if (ev.key === "ArrowDown") go(); }} />;`);
  assert.equal(r.code, 1);
  assert.match(r.text, /Row\.tsx:1 {2}"ArrowDown"/);
});

test("ArrowUp written as a case, or as the name of an entry in a table of keys, is caught", () => {
  const r = run(
    `export function onKey(key: string) {
       switch (key) { case "ArrowUp": return up(); }
       const moves = { ArrowDown: down };
       return moves;
     }`,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /"ArrowUp"/);
  assert.match(r.text, /ArrowDown/);
});

test("Left and Right key names, and a comment that names the Up key, are fine", () => {
  const r = run(
    `// A D-pad press sends no ArrowUp or ArrowDown.
     export const A = () => <input onKeyDown={(ev) => { if (ev.key === "ArrowLeft" || ev.key === "ArrowRight") go(); }} />;`,
  );
  assert.equal(r.code, 0, r.text);
});

test("a test file may send ArrowDown", () => {
  const r = run(`export const A = () => null;`, { "Row.test.tsx": `press({ key: "ArrowDown" });` });
  assert.equal(r.code, 0, r.text);
});
