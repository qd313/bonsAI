/**
 * Title: Browse models offers "Install the starter set", asks first, then starts the same setup
 *
 * Purpose: Pin plan 79 (D122 call 5): with the Ollama tab's "Install options..." button gone, Browse
 * models carries one button (at the foot of the filters column since plan 91) that gets the starter set in one press plus the ask-first
 * box. The test works at the level the Deck check looks at: the real Browse models screen is drawn,
 * the button is pressed, and the box that opens is read as a person would see it (its title, the
 * size, the site, and that the box shows Cancel and the download button only, Cancel first). A decline starts nothing; the download
 * button starts the same setup run (profile tier1_essentials) the old Tier 1 button started.
 *
 * The chip also shows it was pressed: from the moment the box is accepted until the start is answered it reads
 * "Starting…" and a second press starts nothing; a refusal or an error puts the label back.
 *
 * Does not: prove the ring on the device (jsdom has no Steam ring); that is the Deck row's job.
 */
import React from "react";
import { act, configure, fireEvent, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

configure({ asyncUtilTimeout: 10000 });

const hoisted = vi.hoisted(() => ({
  modal: null as { props: Record<string, unknown> } | null,
  buttonProps: [] as Array<Record<string, unknown>>,
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  const RealButton = stubs.Button;
  const CapturingButton = React.forwardRef<HTMLButtonElement, Record<string, unknown>>(
    function CapturingButton(props, ref) {
      React.useLayoutEffect(() => {
        hoisted.buttonProps.push(props);
      });
      return <RealButton {...props} ref={ref} />;
    }
  );
  return {
    ...stubs,
    Button: CapturingButton,
    showModal: (content: unknown) => {
      hoisted.modal = content as { props: Record<string, unknown> };
      return { Close: () => {} };
    },
  };
});

import { openModelWords } from "../../../test-harness/openModelWords";
import { PullModelsModal } from "./PullModelsModal";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "../../../test-harness/fakeDeckyRpc";
import { setDownloadPermissionBridge } from "../../downloads/downloadNotice";
import { drawConfirmBox } from "../../../test-harness/confirmBoxProbe";
import { STARTER_LEFT_OUT_STORAGE_KEY } from "../starterSetLeftOut";

const LABEL = "Install the starter set";

function renderModal() {
  return openModelWords(render(<PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded />));
}

const chip = (container: HTMLElement) => container.querySelector(`[aria-label="${LABEL}"]`) as HTMLButtonElement | null;
const setupCalls = () => getRpcCallLog().filter((c) => c.method === "start_local_ollama_setup");
const latest = (label: string) => hoisted.buttonProps.filter((p) => p["aria-label"] === label).pop();
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));

/** What the open box says, as text a person reads. */
function boxText(): string {
  const desc = hoisted.modal!.props.body as React.ReactElement;
  const host = document.createElement("div");
  document.body.appendChild(host);
  const { container } = render(desc, { container: host });
  return container.textContent ?? "";
}

beforeEach(() => {
  resetFakeDeckyRpc();
  hoisted.modal = null;
  hoisted.buttonProps = [];
  setDownloadPermissionBridge(null);
  setRpcHandler("start_local_ollama_setup", () => ({ accepted: true }));
  window.localStorage.removeItem(STARTER_LEFT_OUT_STORAGE_KEY);
  // jsdom has no scrollIntoView; the screen's own focus helper calls it after every landing.
  Element.prototype.scrollIntoView = vi.fn();
});

/** The voice engine's status, as the back end now returns it: which speech models are on disk. */
const voiceStatus = (tiny: boolean, base: boolean) => () => ({ speech_models_ready: { "tiny.en": tiny, "base.en": base } });

describe("Browse models: the starter set is more than the answer model", () => {
  const FULL = ["gemma4:e2b-it-qat", "nomic-embed-text:latest"];

  it("is still offered when the models are in Ollama but a speech model is missing", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, false));
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
  });

  it("is offered when the note-search model is missing", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat"] }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, true));
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
  });

  it("is gone once the answer model, the note-search model and both speech models are there", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, true));
    const { container } = renderModal();
    await waitFor(() => expect(container.textContent).toContain("Installed (2) ·"));
    await settle();
    expect(chip(container)).toBeNull();
  });

  it("with the voice engine silent only Ollama's two models decide", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    setRpcHandler("get_voice_engine_status", () => {
      throw new Error("no answer");
    });
    const { container } = renderModal();
    await waitFor(() => expect(container.textContent).toContain("Installed (2) ·"));
    await settle();
    expect(chip(container)).toBeNull();
  });
});

describe("Browse models: the button goes away on the open screen when the run ends", () => {
  const FULL = ["gemma4:e2b-it-qat", "nomic-embed-text:latest"];

  /** A run that is "running" for its first two looks (the first is the one pressing the button makes) and then ends with `end`. */
  function runEndingWith(end: Record<string, unknown>) {
    let looks = 0;
    setRpcHandler("get_local_ollama_setup_status", () => {
      looks += 1;
      const profile = "tier1_essentials";
      return looks < 3 ? { profile, phase: "running", done: false } : { profile, done: true, ...end };
    });
  }

  async function pressInstall(container: HTMLElement) {
    fireEvent.click(chip(container)!);
    (hoisted.modal!.props.onAction as () => void)();
    await settle();
  }

  it("is gone from the open screen once the run reports done, with no close and reopen", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, false)); // read before the run; stays as it was
    runEndingWith({ phase: "done" });
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
    await pressInstall(container);
    expect(setupCalls()).toHaveLength(1);
    expect(chip(container)).not.toBeNull(); // still running: still drawn
    await waitFor(() => expect(chip(container)).toBeNull(), { timeout: 8000 });
  });

  it("reads the speech models again when a run ends with a problem, and goes once they are there", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    let speechReady = false;
    setRpcHandler("get_voice_engine_status", () => ({ speech_models_ready: { "tiny.en": true, "base.en": speechReady } }));
    let statusCalls = 0;
    setRpcHandler("get_local_ollama_setup_status", () => {
      speechReady = true; // the run got the speech model in before it stopped on something else
      const profile = "tier1_essentials";
      return statusCalls++ < 2 ? { profile, phase: "running", done: false } : { profile, phase: "failed", done: true, error: "x" };
    });
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
    await pressInstall(container);
    await waitFor(() => expect(chip(container)).toBeNull(), { timeout: 8000 });
  });

  it("stays when the run ends cancelled and a speech model is still missing", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: FULL }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, false));
    runEndingWith({ phase: "cancelled" });
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
    await pressInstall(container);
    await new Promise((r) => setTimeout(r, 3600));
    expect(chip(container)).not.toBeNull();
  });
});

describe("Browse models: in the try-order row, while no model is installed", () => {
  it("lists the models again when the run ends, so the row turns back into the try order", async () => {
    let models: string[] = [];
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models }));
    let looks = 0;
    setRpcHandler("get_local_ollama_setup_status", () => {
      looks += 1;
      const profile = "tier1_essentials";
      if (looks < 3) return { profile, phase: "running", done: false };
      models = ["gemma4:e2b-it-qat"]; // the run ended with a problem, after the answer model was in
      return { profile, phase: "failed", done: true, error: "x" };
    });
    const host = { ollamaLocalOnDeck: true, ollamaIp: "", textModelRoutingOrder: [], visionModelRoutingOrder: [], modelAllowHighVramFallbacks: false };
    const { container } = render(
      <PullModelsModal activeRoutingTag={null} onCancel={() => {}} onPullAccepted={() => {}} embedded tryOrderHost={host} />
    );
    const row = () => container.querySelector(".bonsai-pullmodels-tryorder-row")!;
    await waitFor(() => expect(row().contains(chip(container))).toBe(true));
    fireEvent.click(chip(container)!);
    expect(hoisted.modal!.props.title).toBe("Install the starter set?"); // its own box still asks first
    expect(setupCalls()).toHaveLength(0);
    (hoisted.modal!.props.onAction as () => void)();
    await settle();
    expect(setupCalls()).toHaveLength(1);
    await waitFor(() => expect(row().textContent).toContain("Try order for"), { timeout: 8000 });
    await waitFor(() => expect(row().textContent).toContain("A place change is saved at once"));
    expect(chip(container)).toBeNull();
  });
});

describe("Browse models: Install the starter set", () => {
  it("is in the filter strip when the starter model is not installed, and gone once it is", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    const first = renderModal();
    await waitFor(() => expect(chip(first.container)).not.toBeNull());
    expect(first.container.querySelector(".bonsai-pullmodels-strip")!.contains(chip(first.container))).toBe(true);
    first.unmount();

    setRpcHandler("test_ollama_connection", () => ({
      reachable: true,
      version: "0.5.0",
      models: ["gemma4:e2b-it-qat", "nomic-embed-text:latest"],
    }));
    setRpcHandler("get_voice_engine_status", voiceStatus(true, true));
    const second = renderModal();
    await waitFor(() => expect(second.container.textContent).toContain("Installed (2) ·"));
    await settle();
    expect(chip(second.container)).toBeNull();
  });

  it("asks first with the size, shows Cancel and the download button only, and starts nothing until the download button", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());

    fireEvent.click(chip(container)!);
    expect(hoisted.modal).not.toBeNull();
    expect(setupCalls()).toHaveLength(0);
    const p = hoisted.modal!.props;
    const drawn = drawConfirmBox(hoisted.modal);
    expect(drawn.title).toBe("Install the starter set?");
    // Two buttons, Cancel first (where the ring opens, the choice that downloads nothing).
    expect(drawn.labels).toEqual([LABEL, "Cancel"]);
    drawn.unmount();
    const text = boxText();
    // The short box leaves out the models' exact names (plan 107, board 6 tab 9).
    expect(text).not.toContain("gemma4");
    expect(text).not.toContain("qwen2.5vl");
    expect(text).not.toContain("nomic-embed-text");
    expect(text).toContain("speech models");
    // Ollama is already there on this box, so its total is the four other pieces (plan 105, § 12).
    expect(text).toContain("About 5.3 GB in all:");
    expect(text).not.toContain("GiB");
    expect(text).toContain("registry.ollama.ai");
    expect(text).toContain("huggingface.co");

    (p.onCancel as () => void)();
    await settle();
    expect(setupCalls()).toHaveLength(0);

    fireEvent.click(chip(container)!);
    (hoisted.modal!.props.onAction as () => void)();
    await settle();
    expect(setupCalls().map((c) => c.args)).toEqual([[{ profile: "tier1_essentials", leave_out: [] }]]);
  });

  it("answers the Steam A button like every other control here, and Left, Right and Down walk the filter strip", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());

    const props = latest(LABEL)!;
    const stop = vi.fn();
    (props.onOKButton as (e: { stopPropagation: () => void }) => void)({ stopPropagation: stop });
    expect(stop).toHaveBeenCalledTimes(1);
    expect(hoisted.modal?.props.title).toBe("Install the starter set?");

    // It is one stop of the filter strip (plan 105), laid out as the Deck draws it: "Type a name" and the starter set
    // side by side, the Suggested chips on the line under them. jsdom has no layout, so the places are given here.
    const at = (left: number, top: number) => ({ left, top, width: 80, height: 22, right: left + 80, bottom: top + 22, x: left, y: top, toJSON: () => ({}) }) as DOMRect;
    const spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      const label = this.getAttribute("aria-label") ?? this.textContent ?? "";
      if (label === "Type a model name by hand") return at(0, 74);
      if (label === LABEL) return at(90, 74);
      if (/^Queue /.test(label)) return at(0, 100);
      return at(0, 0);
    });
    try {
      expect((props.onMoveLeft as () => boolean)()).toBe(true);
      expect(document.activeElement?.getAttribute("aria-label")).toBe("Type a model name by hand");
      const typeName = latest("Type a model name by hand")!;
      expect((typeName.onMoveRight as () => boolean)()).toBe(true);
      expect(document.activeElement?.getAttribute("aria-label")).toBe(LABEL);
      expect((props.onMoveDown as () => boolean)()).toBe(true);
      expect(document.activeElement?.getAttribute("aria-label")).toMatch(/^Queue /);
    } finally {
      spy.mockRestore();
    }
  });
});

/*
 * Plan 105, lane D3: what the person left out on the first-time setup stays out of this button and its box, and the
 * box says so. The note behind it lives in the device's browser storage; losing it may only bring back a box that
 * lists every piece with its site before anything downloads, never a download without a press.
 */
describe("Browse models: a piece left out on the first-time setup", () => {
  const leaveOut = (pieces: unknown) => window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, JSON.stringify(pieces));

  it("is gone when everything not left out is there", async () => {
    leaveOut(["note_search", "voice"]);
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: ["gemma4:e2b-it-qat"] }));
    setRpcHandler("get_voice_engine_status", voiceStatus(false, false));
    const { container } = renderModal();
    await waitFor(() => expect(container.textContent).toContain("Installed (1) ·"));
    await settle();
    expect(chip(container)).toBeNull();
  });

  it("leaves the same pieces out of the box and the run, and the box says so", async () => {
    leaveOut(["voice"]);
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    const { container } = renderModal();
    await waitFor(() => expect(chip(container)).not.toBeNull());
    fireEvent.click(chip(container)!);
    const text = boxText();
    expect(text).toContain("registry.ollama.ai");
    expect(text).not.toContain("huggingface.co");
    expect(text).not.toContain("ghcr.io");
    expect(text).toContain("About 4.6 GB in all:");
    expect(text).toContain("Left out, as you chose at first setup: the speech models and the voice engine.");
    expect(setupCalls()).toHaveLength(0);
    (hoisted.modal!.props.onAction as () => void)();
    await settle();
    expect(setupCalls().map((c) => c.args)).toEqual([[{ profile: "tier1_essentials", leave_out: ["voice"] }]]);
  });

  for (const [why, note] of [["lost", null], ["unreadable", "{not json"], ["holding a word it does not know", '["answer"]']] as const) {
    it(`with the note ${why}, the box lists every piece with its site before anything downloads`, async () => {
      if (note !== null) window.localStorage.setItem(STARTER_LEFT_OUT_STORAGE_KEY, note);
      setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
      const { container } = renderModal();
      await waitFor(() => expect(chip(container)).not.toBeNull());
      fireEvent.click(chip(container)!);
      const text = boxText();
      for (const words of ["registry.ollama.ai", "cloudflarestorage.com", "huggingface.co", "ghcr.io", "About 5.3 GB in all:"]) {
        expect(text).toContain(words);
      }
      expect(text).not.toContain("Left out");
      expect(setupCalls()).toHaveLength(0);
      (hoisted.modal!.props.onAction as () => void)();
      await settle();
      expect(setupCalls().map((c) => c.args)).toEqual([[{ profile: "tier1_essentials", leave_out: [] }]]);
    });
  }
});

describe("Browse models: the chip shows it was pressed", () => {
  const chipEl = (container: HTMLElement) => container.querySelector<HTMLButtonElement>(".bonsai-pullmodels-starter-set-chip");
  let answer: (v: unknown) => void = () => {};

  async function drawAndAccept() {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    setRpcHandler("start_local_ollama_setup", () => new Promise((resolve) => (answer = resolve)));
    const { container } = renderModal();
    await waitFor(() => expect(chipEl(container)).not.toBeNull());
    fireEvent.click(chipEl(container)!);
    (hoisted.modal!.props.onAction as () => void)();
    await settle();
    return container;
  }

  it("reads Starting… after the box is accepted and before the start call answers, and a second press starts nothing", async () => {
    const container = await drawAndAccept();
    expect(setupCalls()).toHaveLength(1);
    expect(chipEl(container)!.textContent).toBe("Starting…");
    hoisted.modal = null;
    fireEvent.click(chipEl(container)!);
    (latest("Starting…")!.onOKButton as (e: { stopPropagation: () => void }) => void)({ stopPropagation: () => {} });
    await settle();
    expect(hoisted.modal).toBeNull(); // no second box
    expect(setupCalls()).toHaveLength(1);
  });

  it("puts the label back once the start is answered", async () => {
    const container = await drawAndAccept();
    await act(async () => answer({ accepted: true }));
    await waitFor(() => expect(chipEl(container)!.textContent).toBe(LABEL));
  });

  it("puts the label back when the start is refused, and when it errors", async () => {
    const refused = await drawAndAccept();
    await act(async () => answer({ accepted: false, reason: "busy" }));
    await waitFor(() => expect(chipEl(refused)!.textContent).toBe(LABEL));
    refused.remove();

    setRpcHandler("start_local_ollama_setup", () => Promise.reject(new Error("no answer")));
    const { container } = renderModal();
    await waitFor(() => expect(chipEl(container)).not.toBeNull());
    fireEvent.click(chipEl(container)!);
    (hoisted.modal!.props.onAction as () => void)();
    await waitFor(() => expect(chipEl(container)!.textContent).toBe(LABEL));
  });

  it("a box that is cancelled changes nothing on the chip", async () => {
    setRpcHandler("test_ollama_connection", () => ({ reachable: true, version: "0.5.0", models: [] }));
    const { container } = renderModal();
    await waitFor(() => expect(chipEl(container)).not.toBeNull());
    fireEvent.click(chipEl(container)!);
    (hoisted.modal!.props.onCancel as () => void)();
    await settle();
    expect(chipEl(container)!.textContent).toBe(LABEL);
    fireEvent.click(chipEl(container)!); // and it can be pressed again
    expect(hoisted.modal?.props.title).toBe("Install the starter set?");
  });
});
