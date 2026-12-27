/**
 * Title: What the Knowledge base section says when something fails
 *
 * Purpose: A download, an update, the search model's download and a removal each say what failed in plain words, with
 * the real error small below. A stopped download is no failure, and with nothing failed nothing is added.
 *
 * Used for: KnowledgeBaseSection.tsx, KbLibraryResultLines.tsx, kbFailure.ts, kbRemoval.ts.
 *
 * Does not: Walk the D-pad (no stop is added) or draw the download card and the bar.
 */
import { toaster } from "@decky/api";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { KB_STATUS_IDLE_RECHECK_MS, KnowledgeBaseSection, resetKbDownloadInFlightForTests } from "./KnowledgeBaseSection";
import { drawConfirmBox } from "../../test-harness/confirmBoxProbe";
import { ragCorpusStatusFixture, resetFakeDeckyRpc, setRpcHandler } from "../../test-harness/fakeDeckyRpc";

const hoisted = vi.hoisted(() => ({ box: null as unknown }));

vi.mock("@decky/ui", async () =>
  (await import("../../test-harness/deckyUiOverrides")).deckyUiHandingOverBox((el: unknown) => {
    hoisted.box = el;
  }),
);

const toasts: Array<{ title?: string; body?: string }> = [];

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  resetFakeDeckyRpc();
  resetKbDownloadInFlightForTests();
  hoisted.box = null;
  toasts.length = 0;
  vi.spyOn(toaster, "toast").mockImplementation(((t: { title?: string }) => void toasts.push(t)) as never);
});

function section(status: Record<string, unknown>) {
  setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture(status));
  return render(
    <KnowledgeBaseSection
      useLocalKnowledgeBase={true}
      setUseLocalKnowledgeBase={() => {}}
      ragCorpusVersion={status.installed ? "1.0.0" : ""}
      ollamaIp="127.0.0.1"
      ollamaLocalOnDeck={true}
      onBeforeDeckyModal={() => {}}
      onCompleteDeckyModalClose={(close) => close()}
    />,
  );
}

const INSTALLED = { installed: true, corpus_version: "1.0.0" };
const settle = () => act(() => new Promise<void>((r) => setTimeout(r, 0)));
const realErrors = () => Array.from(document.querySelectorAll(".bonsai-real-error")).map((el) => el.textContent);

/** The plain words are on screen with the error after them, and nothing else claims to be an error. */
async function expectPair(plain: string, error: string | RegExp) {
  const words = await screen.findByText(plain);
  expect(realErrors()).toHaveLength(1);
  expect(realErrors()[0]).toMatch(error);
  const below = document.querySelector(".bonsai-real-error")!;
  expect(words.compareDocumentPosition(below) & Node.DOCUMENT_POSITION_FOLLOWING, "the error stands below").toBeTruthy();
}

async function downloadToInternal() {
  fireEvent.click(await screen.findByText("Download"));
  await waitFor(() => expect(hoisted.box).not.toBeNull());
  drawConfirmBox(hoisted.box);
  fireEvent.click(screen.getByText("Internal storage (~731 GB free)"));
  await settle();
}

const NOT_DOWNLOADED = { installed: false, storage_options: { internal: { install_path: "/x", free_bytes: 731 * 1024 ** 3 } } };

describe("nothing failed", () => {
  it.each([["installed", INSTALLED], ["not installed", { installed: false }]])("%s: no error line", async (_l, status) => {
    section(status);
    await settle();
    expect(realErrors()).toEqual([]);
    expect(screen.queryByText(/could not/i)).toBeNull();
  });

  it("a stopped download is no failure, whatever the status still says", async () => {
    section({ installed: false, phase: "cancelled", done: true, error: "Download cancelled by user." });
    await screen.findByText(/^Download cancelled\. Nothing was installed/);
    expect(realErrors()).toEqual([]);
    expect(screen.queryByText(/could not/i)).toBeNull();
  });
});

describe("a failure: plain words, the real error below", () => {
  const reason = "HTTP Error 503: Service Unavailable";

  it("a download that failed", async () => {
    section({ installed: false, phase: "failed", done: true, error: reason });
    await expectPair("The knowledge base could not be downloaded.", reason);
  });

  it("an update that failed, with the old library still there", async () => {
    section({ ...INSTALLED, phase: "failed", done: true, error: reason });
    await expectPair("The knowledge base could not be updated.", reason);
  });

  it("a download the back end would not start", async () => {
    setRpcHandler("start_rag_corpus_download", () => ({ accepted: false, reason: "Could not create install folder: [Errno 13]" }));
    section(NOT_DOWNLOADED);
    await downloadToInternal();
    await expectPair("The knowledge base could not be downloaded.", "[Errno 13]");
  });

  it("a download whose call failed: the pop-up has the plain words", async () => {
    setRpcHandler("start_rag_corpus_download", () => {
      throw new Error("No space left on device");
    });
    section(NOT_DOWNLOADED);
    await downloadToInternal();
    await expectPair("The knowledge base could not be downloaded.", /No space left on device/);
    expect(toasts).toContainEqual(expect.objectContaining({ title: "Download failed", body: "The knowledge base could not be downloaded." }));
  });

  it("an update check that reached no site", async () => {
    setRpcHandler("update_rag_corpus", () => ({ ok: false, outcome: "check_failed", error: reason }));
    section(INSTALLED);
    fireEvent.click(await screen.findByText("Update"));
    await expectPair("Could not check for updates.", reason);
    expect(toasts.map((t) => t.body)).toEqual(["Could not check for updates."]);
  });

  it("an update whose call failed", async () => {
    setRpcHandler("update_rag_corpus", () => {
      throw new Error("database is locked");
    });
    section(INSTALLED);
    fireEvent.click(await screen.findByText("Update"));
    await expectPair("The knowledge base could not be updated.", /database is locked/);
    expect(toasts.map((t) => t.body)).toEqual(["The knowledge base could not be updated."]);
  });

  const HINT = { ...INSTALLED, embeddings_populated: true, embed_model_available: false };
  const pull = async () => {
    section(HINT);
    fireEvent.click(await screen.findByText(/^Pull nomic-embed-text/));
  };

  it("the search model's download that was not taken", async () => {
    setRpcHandler("pull_ollama_models", () => ({ accepted: false, reason: "Setup already running." }));
    await pull();
    await expectPair("The search model could not be downloaded.", "Setup already running.");
  });

  it("the search model's download whose call failed", async () => {
    setRpcHandler("pull_ollama_models", () => {
      throw new Error("connection refused");
    });
    await pull();
    await expectPair("The search model could not be downloaded.", /connection refused/);
    expect(toasts).toContainEqual(expect.objectContaining({ title: "Pull failed", body: "The search model could not be downloaded." }));
  });

  it("the search model's line goes once the model is there after all", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      setRpcHandler("pull_ollama_models", () => ({ accepted: false, reason: "Setup already running." }));
      await pull();
      await screen.findByText("The search model could not be downloaded.");
      setRpcHandler("get_rag_corpus_status", () => ragCorpusStatusFixture({ ...HINT, embed_model_available: true }));
      await act(async () => {
        await vi.advanceTimersByTimeAsync(KB_STATUS_IDLE_RECHECK_MS);
      });
      expect(screen.queryByText("The search model could not be downloaded.")).toBeNull();
      expect(realErrors()).toEqual([]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("a removal that failed, and the next press takes the line away", async () => {
    let calls = 0;
    setRpcHandler("remove_rag_corpus", () => {
      if (++calls === 1) throw new Error("Permission denied");
      return new Promise(() => {});
    });
    section(INSTALLED);
    const remove = async () => {
      hoisted.box = null;
      /* The first one is the section's: a box drawn earlier stays on the test's page. */
      fireEvent.click((await screen.findAllByText("Remove"))[0]!);
      await waitFor(() => expect(hoisted.box).not.toBeNull());
      drawConfirmBox(hoisted.box).pressAction();
      await settle();
    };
    await remove();
    await expectPair("The knowledge base could not be removed.", /Permission denied/);
    expect(toasts.map((t) => t.body)).toContain("The knowledge base could not be removed.");
    await remove();
    expect(realErrors()).toEqual([]);
  });
});
