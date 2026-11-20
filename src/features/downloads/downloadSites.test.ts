/**
 * Title: The download box names every site it connects to: github.com for Ollama, the voice build's package servers
 *
 * Purpose: Plan 106. Lane R2 (after lane R1 moved Ollama's program file and its check number to github.com's release
 * page): the Ollama lines say ollama.com and github.com. The starter box's Ollama line is pinned to two lines at the
 * Deck's width (localOllamaStarterSet.boxFit.test.tsx), so it may be no longer than the line it replaced (104
 * characters). Lane R3 (review item 10 of plan 105): the voice row and the box name the build image's two Ubuntu
 * package servers, the box adds "and the sites they hand off to", and the checklist's one-line form stays short.
 *
 * Used for: downloadSites.ts (OLLAMA_PROGRAM_NOTICE, UPDATE_AI_NOTICES, VOICE_ENGINE_NOTICE, voiceEngineNotices, the
 * VOICE_BUILD_PACKAGE_SITES words).
 *
 * Does not: wrap text (the box-fit test reads the Deck's own picture for that), or check that the servers are the ones
 * the image really uses (tests/test_download_sites_match_backend.py keeps the list equal to the back end's).
 */
import { describe, expect, it } from "vitest";

import { downloadNoticeLine, type DownloadNotice } from "./downloadNotice";
import {
  OLLAMA_PROGRAM_NOTICE,
  OLLAMA_PROGRAM_SITES,
  OLLAMA_REGISTRY_SITES,
  modelPullNotice,
  UPDATE_AI_NOTICES,
  updateOllamaBox,
  VOICE_BUILD_PACKAGE_SITES,
  VOICE_BUILD_PACKAGE_SITES_LONG,
  VOICE_BUILD_PACKAGE_SITES_SHORT,
  VOICE_ENGINE_NOTICE,
  voiceEngineNotices,
} from "./downloadSites";

describe("the download box's Ollama lines", () => {
  it("the Install and starter box line names ollama.com, github.com and the file site github.com hands the download to, and is no longer than the line it replaced", () => {
    const line = downloadNoticeLine(OLLAMA_PROGRAM_NOTICE);
    expect(line).toBe("bonsAI will connect to ollama.com, github.com, githubusercontent.com to download Ollama (about 1.5 GB).");
    expect(line.length).toBeLessThanOrEqual(104);
  });

  it("the same three names are one exported text, which the first-run checklist's engine row shows too (FirstRunWhereAiRunsModal.test.tsx)", () => {
    expect(OLLAMA_PROGRAM_SITES).toBe("ollama.com, github.com, githubusercontent.com");
    expect(downloadNoticeLine(OLLAMA_PROGRAM_NOTICE)).toContain(OLLAMA_PROGRAM_SITES);
    expect(downloadNoticeLine(UPDATE_AI_NOTICES[0]!)).toContain(OLLAMA_PROGRAM_SITES);
  });

  it("the Update box's first line names all three for the newest Ollama and its size; the models line is unchanged", () => {
    expect(downloadNoticeLine(UPDATE_AI_NOTICES[0]!)).toBe(
      "bonsAI will connect to ollama.com, github.com, githubusercontent.com to download the newest Ollama (about 1.5 GB).",
    );
    expect(UPDATE_AI_NOTICES[1]!.site).toBe("registry.ollama.ai, cloudflarestorage.com");
  });
});

describe("Ollama's registry hands model files to Cloudflare's storage, so every model line names both (2026-11-20)", () => {
  it("the two names are one exported text", () => {
    expect(OLLAMA_REGISTRY_SITES).toBe("registry.ollama.ai, cloudflarestorage.com");
  });

  it("a model from Ollama's own library, the Update box's models line and the note-search offer name the storage site", () => {
    const lines = [modelPullNotice(["mistral:7b"], null), modelPullNotice(["someone/model:1b"], null), UPDATE_AI_NOTICES[1]!].map((n: DownloadNotice) =>
      downloadNoticeLine(n),
    );
    for (const line of lines) {
      expect(line).toContain("registry.ollama.ai");
      expect(line).toContain("cloudflarestorage.com");
    }
  });

  it("a name with hf.co in front does not name the storage site (Ollama's registry is not asked), a mix of both names it once", () => {
    expect(downloadNoticeLine(modelPullNotice(["hf.co/a/b"], null))).not.toContain("cloudflarestorage.com");
    expect(modelPullNotice(["mistral:7b", "hf.co/a/b"], null).site).toBe("registry.ollama.ai, cloudflarestorage.com, hf.co");
  });
});

describe("the voice engine's package servers", () => {
  it("are the image's two Ubuntu servers", () => {
    expect([...VOICE_BUILD_PACKAGE_SITES]).toEqual(["archive.ubuntu.com", "security.ubuntu.com"]);
  });

  it("the download box names them and the sites they hand off to, and no longer says only 'its own package servers'", () => {
    const [notice] = voiceEngineNotices({ engineReady: false, modelReady: true, model: "base.en" });
    expect(notice).toBe(VOICE_ENGINE_NOTICE);
    expect(notice!.what).toContain("archive.ubuntu.com and security.ubuntu.com, and the sites they hand off to");
    expect(notice!.what).not.toContain("its own package servers");
    expect(VOICE_BUILD_PACKAGE_SITES_LONG.endsWith("and the sites they hand off to")).toBe(true);
  });

  it("the checklist row's short form names both and stays short for its one-line row", () => {
    expect(VOICE_BUILD_PACKAGE_SITES_SHORT).toBe("archive.ubuntu.com, security.ubuntu.com");
    expect(`about 500 MB · compilers from ${VOICE_BUILD_PACKAGE_SITES_SHORT}`.length).toBeLessThanOrEqual(73);
  });
});

describe("the box A on Update AI & models opens (plan 107 lane X1)", () => {
  it("is 'Update Ollama?', shown every time, with the size and an Update button", () => {
    const box = updateOllamaBox(["a:1"], false);
    expect(box).toMatchObject({ always: true, title: "Update Ollama?", actionLabel: "Update" });
    expect(box.body).toBe("Downloads about 1.5 GB for Ollama, then updates the models you have installed.");
  });

  it("says nothing about community copies when none is installed, however the names look", () => {
    expect(String(updateOllamaBox(["a:1", "library/qwen3:8b", "gemma3:4b"], false).body)).not.toContain("community");
    expect(String(updateOllamaBox([], false).body)).not.toContain("community");
  });

  it("counts each community copy: an owner/model name and a name with hf.co or huggingface.co in front", () => {
    expect(String(updateOllamaBox(["a:1", "someone/qwen3:8b"], false).body)).toContain(
      " 1 community copy you installed will not be updated. Update only refreshes models from Ollama's own library.",
    );
    expect(String(updateOllamaBox(["someone/a:1", "hf.co/x/y:Q4", "huggingface.co/x/z:Q4", "b:2"], false).body)).toContain(
      "3 community copies you installed will not be updated.",
    );
  });

  it("with downloads off the words say that the yes starts the update, and still carry the size and the copies line", () => {
    const body = String(updateOllamaBox(["someone/a:1"], true).body);
    expect(body).toContain("Pressing Turn on and download starts the update now: about 1.5 GB for Ollama");
    expect(body).toContain("1 community copy you installed will not be updated.");
  });

  it("the sites it names are the ones the other Ollama boxes name", () => {
    const lines = UPDATE_AI_NOTICES.map(downloadNoticeLine).join(" ");
    for (const site of ["ollama.com", "github.com", "githubusercontent.com", "registry.ollama.ai", "cloudflarestorage.com"]) expect(lines).toContain(site);
  });
});
