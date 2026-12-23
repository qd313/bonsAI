import { afterEach, vi } from "vitest";
import { cleanup, configure } from "@testing-library/react";
import { dispatchFakeRpc, resetFakeDeckyRpc } from "./fakeDeckyRpc";
import { resetLeftEdgeForTests } from "../shared/dpad/leftEdge";
import { resetOllamaSetupJobForTests } from "../features/ai-connection/ollamaSetupJob";
import { resetRunningJobsForTests } from "../features/downloads/runningJobs";
import { resetKbLibraryJobForTests } from "../features/knowledge-library/knowledgeLibraryJob";
import { resetVoiceInstallJobForTests } from "../features/voice/voiceInstallJob";
import { confirmGap } from "../shared/useConfirmGap";

/* The confirm box's half second off in every test but its own (TwoButtonConfirmModal.gap.test.tsx): the rest press the
   action straight after drawing the box, to test what the action does. */
confirmGap.ms = 0;

/* `waitFor` and `findBy...` give up after one second unless told otherwise, and a full PC can take longer than that to
   draw a screen. A test that passes ends as soon as it did before. */
configure({ asyncUtilTimeout: 5000 });

/* The real one, taken before any test can put a pretend clock in its place. */
const realSetImmediate = setImmediate;

vi.mock("@decky/api", () => ({
  call: vi.fn((method: string, ...args: unknown[]) => dispatchFakeRpc(method, args)),
  definePlugin: (fn: () => unknown) => fn(),
  useQuickAccessVisible: vi.fn(() => false),
  addEventListener: vi.fn((_event: string, listener: unknown) => listener),
  removeEventListener: vi.fn(),
  toaster: {
    toast: vi.fn((data: unknown) => ({
      data,
      dismiss: vi.fn(),
    })),
  },
}));

vi.mock("@decky/ui", async () => {
  const stubs = await import("./fakeDeckyUi");
  return { ...stubs };
});

// jsdom has no ResizeObserver; the Main tab measures layout with it, so without
// this stub the whole component tree fails to mount and only the ErrorBoundary
// fallback renders.
if (!("ResizeObserver" in globalThis)) {
  Object.defineProperty(globalThis, "ResizeObserver", {
    value: class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
    writable: true,
    configurable: true,
  });
}

Object.defineProperty(globalThis, "SteamClient", {
  value: {
    URL: {
      ExecuteSteamURL: vi.fn(),
    },
  },
  writable: true,
  configurable: true,
});

afterEach(() => {
  // `globals: false` means React Testing Library never registers its own
  // auto-cleanup, so without this every render leaks into document.body and
  // later `screen` queries see earlier tests' markup.
  cleanup();
  resetFakeDeckyRpc();
  /* A run of Lefts at a dead end is module state (leftEdge.ts): one test's presses must not count in the next. */
  resetLeftEdgeForTests();
  // A run one test left going must not open the next test's Ollama tab on its job card, nor stay on the bar (plan 105 D4).
  resetOllamaSetupJobForTests();
  resetKbLibraryJobForTests();
  resetVoiceInstallJobForTests();
  resetRunningJobsForTests();
  vi.clearAllMocks();
});

/* A real turn of the event loop after every case. A file whose long walks never wait can otherwise work for over 60
   seconds without its worker hearing from vitest, which then ends the run with "Timeout calling onTaskUpdate" although
   every case passed. Awaiting a promise is not enough for this. One case that runs over 60 seconds alone still would. */
afterEach(() => new Promise<void>((done) => realSetImmediate(done)));
