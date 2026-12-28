/**
 * Title: Named overrides of the shared `@decky/ui` stand-in
 * Purpose: Three small changes to the shared stand-in (`fakeDeckyUi.tsx`, on for every test through `setup.ts`) were
 *          written out in full in dozens of test files. Each is a named function here, so a test file says which one
 *          it wants in two or three lines and the text lives once.
 *            - `deckyUiWithSteamRing()`: `Focusable` is Steam's ring (steamRing.tsx): the move handlers are kept on the
 *              element and a `navRef` gets Steam's `TakeFocus`. With `{ toggleField: true }` the switch row is also a
 *              stop of its own that keeps the move handlers it is given, as Decky's `ToggleField` does.
 *              It differs from the older `deckyUiWithRing` (ringDeckyUi.tsx, the screenshot offer's own) in that
 *              it models where the ring is (the `gpfocus` mark moves only on Steam's own transfer, never on a plain
 *              `focus()`) but does not count or refuse transfers: take this one to check where the ring ends up,
 *              and `deckyUiWithRing` when a test must count the transfers or make Steam refuse some.
 *            - `deckyUiHandingOverBox(onOpen)`: `showModal` hands the opened box to the test, and returns the handle
 *              Decky returns (`Close`, `Update`), so the test can press the box's own buttons. `{ ring: true }` adds
 *              Steam's ring as above; `{ onClose }` runs when the code closes the box.
 *            - `deckyUiRecordingFocusableProps(onProps)`: every `Focusable` draw tells the test the props it was given.
 * Used for: A test file that needs one of these on top of the shared stand-in. Reach it from the file's own
 *           `vi.mock("@decky/ui", ...)`. `vi.mock` is lifted above the imports, so the helper is loaded by an
 *           `import()` inside the factory:
 *             vi.mock("@decky/ui", async () =>
 *               (await import("../../test-harness/deckyUiOverrides")).deckyUiWithSteamRing());
 *           A callback may read a `vi.hoisted()` object: it runs when the code draws or opens, after the file loaded.
 * Does not: Replace a file's own stand-in when that one differs in any way (another control, another return value,
 *           a handle with different methods): that file keeps its own. Import anything of the plugin's: it is loaded
 *           while `@decky/ui` itself is being replaced.
 */
import React from "react";

type Opened<T> = (box: T) => void;

/** The shared stand-in, whole. Loaded inside the factory, never at the top of the file (`vi.mock` is lifted above it). */
async function sharedStubs() {
  return await import("./fakeDeckyUi");
}

/**
 * `Focusable` is Steam's ring. `toggleField: true` also makes the switch row a stop of its own: it keeps the move
 * handlers it is given and drops the switch's own props, as Decky's ToggleField does. A greyed one says so the way the
 * shared button does (`aria-disabled`).
 */
export async function deckyUiWithSteamRing(options: { toggleField?: boolean } = {}) {
  const stubs = await sharedStubs();
  const { SteamRingFocusable } = await import("./steamRing");
  if (!options.toggleField) return { ...stubs, Focusable: SteamRingFocusable };
  const ToggleField = (p: Record<string, unknown>) => {
    const { label, checked: _checked, onChange: _onChange, description: _d, disabled, ...rest } = p;
    return <SteamRingFocusable {...rest} focusable aria-label={stubs.wordsOf(label)} data-decky-ui="ToggleField" {...(disabled ? { "aria-disabled": true } : {})} />;
  };
  return { ...stubs, Focusable: SteamRingFocusable, ToggleField };
}

/**
 * `showModal` calls `onOpen` with the box the code opened and returns a handle with `Close` and `Update`. Nothing in
 * the plugin's code reads what `Update` gives back, and `Close` gives back nothing. `ring: true` also puts Steam's ring
 * on `Focusable` (see `deckyUiWithSteamRing`). `onClose` runs on every `Close`.
 */
export async function deckyUiHandingOverBox<T = React.ReactElement>(
  onOpen?: Opened<T>,
  options: { ring?: boolean; onClose?: () => void } = {},
) {
  const stubs = await sharedStubs();
  const ring = options.ring ? { Focusable: (await import("./steamRing")).SteamRingFocusable } : {};
  const showModal = (box: T) => {
    onOpen?.(box);
    return { Close: () => options.onClose?.(), Update: () => {} };
  };
  return { ...stubs, ...ring, showModal };
}

/** `Focusable` draws as the shared one does, and `onProps` is told the props of every draw, in order. */
export async function deckyUiRecordingFocusableProps(onProps: (props: Record<string, unknown>) => void) {
  const stubs = await sharedStubs();
  const RealFocusable = stubs.Focusable;
  const CapturingFocusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(function CapturingFocusable(
    props,
    ref,
  ) {
    onProps(props);
    return <RealFocusable {...props} ref={ref} />;
  });
  return { ...stubs, Focusable: CapturingFocusable };
}
