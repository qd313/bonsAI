/**
 * Title: Removing the model that is answering
 * Purpose: The notice says to wait for the answer. It names no mode: none of them changes which model answers.
 * Used for: Guarding usePullModelDeleteConfirm.tsx.
 * Does not: Cover the box itself (usePullModelDeleteConfirm.safeFirst.test.tsx does).
 */
import { renderHook } from "@testing-library/react";
import { toaster } from "@decky/api";
import { describe, expect, it, vi } from "vitest";
import { usePullModelDeleteConfirm } from "./usePullModelDeleteConfirm";

describe("removing the model that is in use", () => {
  it("says to wait for the answer to finish", () => {
    const { result } = renderHook(() =>
      usePullModelDeleteConfirm({
        activeRoutingTag: "qwen3.5:4b",
        completeNestedModalClose: (close) => close(),
        refreshInstalledAndMeta: async () => {},
        setSelectedTags: () => {},
        setDeleteBusyTag: () => {},
      }),
    );
    result.current.confirmDelete("qwen3.5:4b", 3.4);
    expect(vi.mocked(toaster.toast)).toHaveBeenCalledWith(
      expect.objectContaining({ title: "Model in use", body: "Wait for the answer to finish before removing this one." }),
    );
  });
});
