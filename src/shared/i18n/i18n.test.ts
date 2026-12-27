import { describe, expect, it } from "vitest";
import { t } from "./i18n";

describe("i18n", () => {
  it("says under the Language menu, in everyday words, what may stay in English", () => {
    expect(t("about.replyLanguage.hint", "english")).toBe(
      "Parts of bonsAI may stay in English. Answers and translated words follow this language."
    );
  });

  it("falls back to English for missing per-language keys", () => {
    expect(t("ask.starting", "french")).toBe("Starting…");
  });

  it("returns Japanese when catalog has the key", () => {
    expect(t("ask.starting", "japanese")).toBe("開始中…");
  });

  it("interpolates template variables", () => {
    expect(t("about.replyLanguage.systemDetected", "english", { name: "Japanese" })).toBe(
      "Steam client language: Japanese",
    );
  });
});
