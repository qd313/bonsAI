/**
 * Title: The Ollama tab's Deck-local buttons: no "Install options..." and a walk with no dead stop
 *
 * Purpose: Pin plan 79 (D122 call 5, roadmap "Remove the Install options button"). The real "AI and models"
 * section (called "Where AI runs" until plan 107) is drawn on a Deck (Run the AI on this Deck on) and read as a person would see it: the
 * "Install options..." button, its Tier 1 / Tier 2 choices and the "Install model bundles" label are
 * gone. The hand-wired vertical chain is then walked through the move handlers Steam really calls on
 * the device (a Focusable's, never a Decky Button's or a switch's own: `press` below finds the nearest
 * Focusable that has one), Down from the first switch to the end and Up back again:
 * Run the AI on this Deck, Start the AI with the Deck, Install/Update, AI models (Browse models' place since plan 107
 * lane M2), Test connection,
 * each visited exactly once, in a bounded number of presses, with no press that lands nowhere.
 *
 * Does not: model Steam's scroll-into-view (deckAnswerWalk.ts models an answer inside a scrolling
 * pane): every move here is a hand-wired focus() between siblings of one panel that does not depend
 * on where the panel is scrolled. The ring itself is the Deck row's job.
 */
import React from "react";
import { act, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({
  props: new Map<string, Record<string, unknown>>(),
  /* Every Focusable's props by its element, so a press can find the one Steam would call. */
  focusables: new Map<HTMLElement, Record<string, unknown>>(),
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(
    function CapturingButton(props, ref) {
      React.useLayoutEffect(() => {
        const key = props["aria-label"] as string | undefined;
        if (key) hoisted.props.set(key, props);
      });
      return <RealButton {...props} ref={ref} />;
    }
  );
  // A switch the walk can stand on: a real focusable button carrying the label, props captured.
  const CapturingToggle = (props: Record<string, unknown>) => {
    React.useLayoutEffect(() => {
      hoisted.props.set(stubs.wordsOf(props.label), props);
    });
    return <button aria-label={stubs.wordsOf(props.label)}>{stubs.wordsOf(props.label)}</button>;
  };
  /* Steam calls a Focusable's move handlers; the stub throws them away, so keep them by element. */
  const CapturingFocusable = React.forwardRef<HTMLDivElement, Record<string, unknown>>(
    function CapturingFocusable(props, ref) {
      const Base = stubs.Focusable;
      return (
        <Base
          {...props}
          ref={(el: HTMLDivElement | null) => {
            if (el) hoisted.focusables.set(el, props);
            else if (typeof ref === "function") ref(null);
            if (typeof ref === "function") ref(el);
            else if (ref) ref.current = el;
          }}
        />
      );
    }
  );
  return { ...stubs, Button: CapturingButton, ToggleField: CapturingToggle, Focusable: CapturingFocusable };
});

import { isGreyedDeckyButton } from "../../test-harness/fakeDeckyUi";
import { OllamaWhereAiRunsSection } from "./OllamaWhereAiRunsSection";
import { resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import { markSettingsLoaded, resetSettingsLoadedSignalForTests } from "../settings/settingsLoadedSignal";

const RUN = "Run the AI on this Deck";
const BOOT = "Start the AI with the Deck";
const UPDATE = "Update AI engine and installed models";
const MODELS = "AI models";
const TEST = "Test connection to Ollama";

function draw() {
  const exitDown = vi.fn();
  const connectionTestBtnRef = { current: null as HTMLButtonElement | null };
  render(
    <OllamaWhereAiRunsSection
      ollamaIp="127.0.0.1"
      onOllamaIpChange={() => {}}
      onPersistOllamaIp={() => {}}
      ollamaLocalOnDeck={true}
      setOllamaLocalOnDeck={() => {}}
      ollamaLocalAutostart={false}
      setOllamaLocalAutostart={() => {}}
      namedOllamaHosts={[]}
      setNamedOllamaHosts={() => {}}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
      onOpenOllamaModelsHub={() => {}}
      onMoveDownFromConnectionRow={exitDown}
      connectionTestBtnRef={connectionTestBtnRef}
    />
  );
  return { exitDown };
}

const here = () => document.activeElement?.getAttribute("aria-label") ?? "(nothing)";
/*
 * A press the way Steam delivers it. A Decky Button never passes `onMoveDown`/`onMoveUp` on, so for a
 * button the handler Steam calls is the nearest Focusable around it that has one. A switch is the same in
 * effect: Steam runs a ToggleField's own handler but does not take it as having claimed the press, and its
 * own move runs after it (DenseRow.tsx; Down from "Start the AI with the Deck" went past Update onto Browse,
 * block D1, plan105-P105-D1-SWEEP.json). So only a Focusable's handler counts here, for a switch too.
 */
const press = (label: string, dir: "onMoveDown" | "onMoveUp") => {
  const el = document.querySelector(`[aria-label="${label}"]`) as HTMLElement;
  for (let up: HTMLElement | null = el.parentElement; up; up = up.parentElement) {
    const handler = hoisted.focusables.get(up)?.[dir] as (() => unknown) | undefined;
    if (handler) return handler();
  }
  return undefined; // nothing Steam would call: its own geometry decides, which the plugin cannot rely on
};

beforeEach(() => {
  resetFakeDeckyRpc();
  resetSettingsLoadedSignalForTests();
  hoisted.props.clear();
  hoisted.focusables.clear();
  setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.12.0", models: ["qwen2.5vl:3b"] }));
  markSettingsLoaded();
});

describe("AI and models on a Deck", () => {
  it("has no Install options button, no Tier 1 / Tier 2 choices and no bundle label", async () => {
    draw();
    await screen.findByText("Update the AI");
    await screen.findByLabelText(TEST); // the button has this name before the first check too
    expect(screen.queryByText(/Install options/)).toBeNull();
    expect(screen.queryByLabelText("Install model bundles")).toBeNull();
    expect(screen.queryByText(/Tier 1 essentials/)).toBeNull();
    expect(screen.queryByText(/Gemma 4/)).toBeNull();
  });

  it("Down from the first switch visits each stop once and leaves the section, then Up walks back", async () => {
    const { exitDown } = draw();
    await screen.findByText("Update the AI");
    await screen.findByLabelText(TEST); // the button has this name before the first check too
    await act(async () => void (document.querySelector(`[aria-label="${RUN}"]`) as HTMLElement).focus());

    const down: string[] = [];
    for (let i = 0; i < 10 && here() !== TEST; i++) {
      down.push(here());
      expect(press(here(), "onMoveDown")).toBe(true);
    }
    down.push(here());
    expect(down).toEqual([RUN, BOOT, UPDATE, MODELS, TEST]);
    expect(new Set(down).size).toBe(down.length);

    press(TEST, "onMoveDown");
    expect(exitDown).toHaveBeenCalledTimes(1);

    const up: string[] = [];
    for (let i = 0; i < 10 && here() !== RUN; i++) {
      up.push(here());
      expect(press(here(), "onMoveUp")).toBe(true);
    }
    up.push(here());
    expect(up).toEqual([TEST, MODELS, UPDATE, BOOT, RUN]);
  });

  it("while a setup runs the job card stands in for Update: it is not drawn, so it cannot take the ring; AI models stays", async () => {
    setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "running", stage: "install", log_tail: [] }));
    draw();
    await screen.findByLabelText("Cancel local Ollama setup");
    expect(document.querySelector(`[aria-label="${UPDATE}"]`)).toBeNull();
    expect(document.querySelector(`[aria-label="${MODELS}"]`)).not.toBeNull();
    // The connection line is a stop in every state, a run going included: never greyed, so never a dead stop.
    await screen.findByLabelText(TEST);
    expect(isGreyedDeckyButton(document.querySelector(`[aria-label="${TEST}"]`))).toBe(false);
  });

  it("while a setup runs the chain walks Down and Up through the card's Cancel, AI models and the connection line, each stop once", async () => {
    setRpcHandler("get_local_ollama_setup_status", () => ({ phase: "running", stage: "install", log_tail: [] }));
    const { exitDown } = draw();
    const CANCEL = "Cancel local Ollama setup";
    await screen.findByLabelText(CANCEL);
    await screen.findByLabelText(TEST);
    await act(async () => void (document.querySelector(`[aria-label="${RUN}"]`) as HTMLElement).focus());

    const down: string[] = [here()];
    for (let i = 0; i < 8 && here() !== TEST; i++) {
      expect(press(here(), "onMoveDown")).toBe(true);
      down.push(here());
    }
    expect(down).toEqual([RUN, BOOT, CANCEL, MODELS, TEST]);
    press(TEST, "onMoveDown");
    expect(exitDown).toHaveBeenCalledTimes(1);

    const up: string[] = [here()];
    for (let i = 0; i < 8 && here() !== RUN; i++) {
      expect(press(here(), "onMoveUp")).toBe(true);
      up.push(here());
    }
    expect(up).toEqual([TEST, MODELS, CANCEL, BOOT, RUN]);
    expect(new Set([...down, ...up]).size).toBe(5);
  });

  it("each switch's Up and Down sit on a Focusable around it, not on the switch, so Down from Start the AI lands on Update", async () => {
    draw();
    await screen.findByText("Update the AI");
    await screen.findByLabelText(TEST); // the button has this name before the first check too
    for (const name of [RUN, BOOT]) {
      const own = hoisted.props.get(name)!;
      expect(own.onMoveDown, `${name}: its own handler would be overruled`).toBeUndefined();
      expect(own.onMoveUp).toBeUndefined();
    }
    await act(async () => void (document.querySelector(`[aria-label="${BOOT}"]`) as HTMLElement).focus());
    expect(press(BOOT, "onMoveDown")).toBe(true);
    expect(here()).toBe(UPDATE);
    expect(press(UPDATE, "onMoveUp")).toBe(true);
    expect(here()).toBe(BOOT);
  });

  it("Up from Test connection reaches AI models when no setup runs, by a Focusable Steam calls", async () => {
    draw();
    await screen.findByText("Update the AI");
    await screen.findByLabelText(TEST); // the button has this name before the first check too
    await act(async () => void (document.querySelector(`[aria-label="${TEST}"]`) as HTMLElement).focus());
    expect(press(TEST, "onMoveUp")).toBe(true);
    expect(here()).toBe(MODELS);
  });
});
