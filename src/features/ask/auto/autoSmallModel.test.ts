import { describe, expect, it } from "vitest";
import { AUTO_SMALL_MODEL_DOWNLOAD_LABEL, AUTO_SMALL_MODEL_TAG } from "./autoSmallModel";

describe("autoSmallModel", () => {
  it("names one Ollama tag with a size part", () => {
    expect(AUTO_SMALL_MODEL_TAG).toMatch(/^[a-z0-9.\-]+:[a-z0-9.\-]+$/);
  });

  it("words the download size in GB or MB", () => {
    expect(AUTO_SMALL_MODEL_DOWNLOAD_LABEL).toMatch(/^\d+(\.\d+)? (GB|MB)$/);
  });
});
