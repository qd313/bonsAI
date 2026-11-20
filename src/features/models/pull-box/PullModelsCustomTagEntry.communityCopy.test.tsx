/**
 * Title: The name box takes a community copy, refuses what is not a model name, and says which site it comes from
 *
 * Purpose: Plan 107, lane M1 (the maintainer's pick, mock-up board 6, tab 4, B). The name box used to refuse any name
 * with a slash, so a community copy (someone/mistral:7b, hf.co/someone/model:Q4_K_M) could not be downloaded. At the level a
 * person sees: Pull wakes up for such a name, stays grey for each hostile shape with the reason under the field, and
 * pressing it asks the download box, which names the real site (hf.co is not Ollama's registry), shows every time, and
 * says it is a community copy.
 *
 * Used for: PullModelsCustomTagEntry.tsx (the field, Pull and the line under them), usePullModelCustomTagPull.tsx (the box),
 * downloadSites.ts (the site line and the box's words), mergePullModelCatalog.ts (the rule).
 *
 * Does not: move the ring (PullModelsModal.customTagChip.test.tsx walks the row) or start a real download.
 */
import React from "react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, waitFor } from "@testing-library/react";

const hoisted = vi.hoisted(() => ({ confirmDownload: vi.fn(async (..._a: unknown[]) => false) }));

vi.mock("../../downloads/downloadNotice", async (orig) => ({
  ...(await orig<typeof import("../../downloads/downloadNotice")>()),
  confirmDownload: hoisted.confirmDownload,
}));
vi.mock("@decky/api", () => ({ toaster: { toast: () => {} } }));
vi.mock("@decky/ui", async () => {
  const stubs = await import("../../../test-harness/fakeDeckyUi");
  /* Steam's text field is one input here, so a test can type into it. */
  const TextField = (props: Record<string, unknown>) => (
    <input aria-label="Model name field" value={String(props.value ?? "")} onChange={props.onChange as React.ChangeEventHandler<HTMLInputElement>} />
  );
  return { ...stubs, TextField };
});

import { repoRoot } from "../../../test-harness/repoPaths";
import { isGreyedDeckyButton } from "../../../test-harness/fakeDeckyUi";
import { downloadNoticeLine } from "../../downloads/downloadNotice";
import { modelPullNotice } from "../../downloads/downloadSites";
import { PullModelsCustomTagEntry } from "./PullModelsCustomTagEntry";
import { PULL_TAG_PROBLEM_TEXT } from "./mergePullModelCatalog";

const contract = JSON.parse(readFileSync(resolve(repoRoot(), "tests", "contracts", "pull-tag-shape.json"), "utf-8")) as {
  cases: { name: string; reason: string }[];
};

function openBox() {
  const view = render(
    <PullModelsCustomTagEntry
      pullBusy={false}
      onPullAccepted={() => {}}
      focusAfterRedraw={(fn) => fn()}
      okButtonRuns={(fn) => () => fn()}
      nav={{}}
      bindStop={() => {}}
    />,
  );
  fireEvent.click(view.container.querySelector('[aria-label="Type a model name by hand"]') as HTMLElement);
  const field = view.container.querySelector('[aria-label="Model name field"]') as HTMLInputElement;
  const pull = view.container.querySelector('[aria-label="Pull custom model tag"]') as HTMLElement;
  const type = (value: string) => fireEvent.change(field, { target: { value } });
  const hint = () => view.container.querySelector(".bonsai-pullmodels-custom-tag-hint")?.textContent ?? null;
  return { ...view, type, pull, hint };
}

beforeEach(() => hoisted.confirmDownload.mockClear());

describe("the name box takes a community copy", () => {
  it.each(["someone/mistral:7b", "hf.co/someone/model:Q4_K_M", "huggingface.co/someone/model", "someone/Mistral-7B:Q4_K_M"])(
    "%s: Pull is ready and nothing is said against it",
    (name) => {
      const box = openBox();
      box.type(name);
      expect(isGreyedDeckyButton(box.pull)).toBe(false);
      expect(Object.values(PULL_TAG_PROBLEM_TEXT)).not.toContain(box.hint());
    },
  );

  it("a name from Ollama's own library still works, and still needs lower case", () => {
    const box = openBox();
    box.type("llama3.2:3b");
    expect(isGreyedDeckyButton(box.pull)).toBe(false);
    box.type("Llama3.2");
    expect(isGreyedDeckyButton(box.pull)).toBe(true);
    expect(box.hint()).toBe(PULL_TAG_PROBLEM_TEXT.characters);
  });
});

describe("the name box refuses what is not a model name, and shows why", () => {
  it("every shape of the hostile list: Pull stays grey and the reason is under the field", () => {
    const box = openBox();
    // A one-line field cannot hold a line break (the browser drops it before the rule sees it): the rule's own tests have that case.
    const noLineBreak = (name: string) => !/[\r\n]/.test(name);
    for (const c of contract.cases.filter((x) => x.reason !== "" && x.reason !== "empty" && noLineBreak(x.name))) {
      box.type(c.name);
      expect(isGreyedDeckyButton(box.pull), JSON.stringify(c.name)).toBe(true);
      expect(box.hint(), JSON.stringify(c.name)).toBe(PULL_TAG_PROBLEM_TEXT[c.reason as keyof typeof PULL_TAG_PROBLEM_TEXT]);
    }
  });

  it("a site that is not allowed is told which sites are", () => {
    const box = openBox();
    box.type("evil.example/someone/model");
    expect(box.hint()).toBe(
      "bonsAI downloads only from Ollama's own library, hf.co and huggingface.co. Take the site name off the front, or use one of those two.",
    );
  });

  it("a web address and credentials each get their own words", () => {
    const box = openBox();
    box.type("https://hf.co/someone/model");
    expect(box.hint()).toBe("That is a web address, not a model name. Type only the name, like someone/model:tag.");
    box.type("user@hf.co/someone/model");
    expect(box.hint()).toBe(PULL_TAG_PROBLEM_TEXT.host);
  });
});

describe("the line under the name box says where a community copy will be used", () => {
  it("a copy of a known family: used from the middle level up, passed over at Open source only", () => {
    const box = openBox();
    box.type("hf.co/someone/qwen3-4b-gguf");
    // Its name only LOOKS LIKE a known model's: bonsAI cannot check that it is that model or has that licence.
    expect(box.hint()).toBe(
      "Community copy. Its name looks like a model bonsAI knows, but bonsAI cannot check that it is that model or has that licence. “Open source only” passes it over.",
    );
  });

  it("a copy of a name the licence list does not know: only the top level", () => {
    const box = openBox();
    box.type("someone/zzz-made-up:1b");
    expect(box.hint()).toBe(
      "Community copy of a model bonsAI does not know. bonsAI cannot check what it is or what licence it has, and uses it only with “Any installed model”.",
    );
  });

  it("no line for a name in Ollama's own library, and none while nothing is typed", () => {
    const box = openBox();
    expect(box.hint()).toBeNull();
    box.type("qwen3:4b");
    expect(box.hint()).toBeNull();
    box.type("library/qwen3:4b");
    expect(box.hint()).toBeNull();
  });

  it("a refused name shows the refusal's words, not this line", () => {
    const box = openBox();
    box.type("evil.example/someone/qwen3");
    expect(box.hint()).toContain("bonsAI downloads only from Ollama's own library");
    expect(box.hint()).not.toContain("Community copy");
  });
});

describe("pressing Pull on a community copy asks the download box first", () => {
  async function pressPull(name: string) {
    const box = openBox();
    box.type(name);
    fireEvent.click(box.pull);
    await waitFor(() => expect(hoisted.confirmDownload).toHaveBeenCalledTimes(1));
    const [notices, options] = hoisted.confirmDownload.mock.calls[0] as [
      { site: string; what: string; size: string | null }[],
      Record<string, unknown> | undefined,
    ];
    return { notices, options };
  }

  it("hf.co: the line names hf.co, the box shows every time, and says it is a community copy", async () => {
    const { notices, options } = await pressPull("hf.co/someone/qwen3-4b-gguf:Q4_K_M");
    expect(downloadNoticeLine(notices[0]!)).toBe(
      "bonsAI will connect to https://hf.co to download hf.co/someone/qwen3-4b-gguf:Q4_K_M (size not known ahead of time).",
    );
    expect(options?.always).toBe(true);
    expect(options?.title).toBe("Download a community copy?");
    // bonsAI goes by the name only: it does not claim to know who uploaded the model, and says the licence is not checked.
    expect(options?.body).toBe(
      "This model, on hf.co, may not come from its maker. bonsAI cannot check who made it, what is inside it, or what licence it has. " +
        "The licence may not be the original model's. hf.co may fetch its files from other servers. " +
        "bonsAI will not use it at “Open source only”. “Also try open-weight models” and “Any installed model” will use it.",
    );
    expect(String(options?.body)).not.toContain("someone other than");
    expect(String(options?.body)).not.toContain("put it on");
  });

  it("a copy of a name the licence list does not know says the middle level will not use it either", async () => {
    const { options } = await pressPull("hf.co/someone/zzz-made-up");
    expect(String(options?.body)).toContain("bonsAI will not use it at “Open source only” or “Also try open-weight models”. “Any installed model” will use it.");
  });

  it("huggingface.co names huggingface.co", async () => {
    const { notices } = await pressPull("huggingface.co/someone/model");
    expect(notices[0]!.site).toBe("https://huggingface.co");
  });

  it("owner/model on Ollama's own site: the registry, shown every time, no file-site sentence", async () => {
    const { notices, options } = await pressPull("someone/mistral:7b");
    expect(notices[0]!.site).toBe("registry.ollama.ai, cloudflarestorage.com");
    expect(options?.always).toBe(true);
    expect(String(options?.body)).toContain("This model, on Ollama's library, may not come from its maker.");
    expect(String(options?.body)).not.toContain("other servers");
  });

  it("a name from Ollama's own library is asked as before: the registry, with no box of its own", async () => {
    const { notices, options } = await pressPull("mistral:7b");
    expect(notices[0]!.site).toBe("registry.ollama.ai, cloudflarestorage.com");
    expect(options).toBeUndefined();
  });

  it("names the real site for every name, so the box can never say Ollama's registry for hf.co", () => {
    expect(modelPullNotice(["hf.co/someone/model"], null).site).toBe("https://hf.co");
    expect(modelPullNotice(["mistral:7b"], null).site).toBe("registry.ollama.ai, cloudflarestorage.com");
    expect(modelPullNotice(["mistral:7b", "hf.co/a/b"], null).site).toBe("registry.ollama.ai, cloudflarestorage.com, hf.co");
  });
});
