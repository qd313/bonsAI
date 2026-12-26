/**
 * Title: The notes sheet opened from "Read N of your notes" lists only the notes that answer read
 * Purpose: Pin plan 109 lane G4 (board 8, tab 4, card B) at the level the Deck check looks at:
 *          1. press A on the line over an answer, and the sheet that opens draws only the note(s) that answer
 *             read, then a "Show all notes" row, with the ring on the first read note;
 *          2. the D-pad walk: Down from the read note reaches "Show all notes", Down again reaches Close, Up
 *             walks back, no stop visited twice, and every press is claimed;
 *          3. A on "Show all notes" adds the rest (the read ones stay first), the row is gone, and the ring is
 *             on the first note it added, never lost;
 *          4. any note can still be switched off or removed, from the read list or after "Show all notes";
 *          5. a sheet opened without a read list, or from the "Your notes are all off" line, or when the read
 *             notes have since been removed, still lists every note and draws no "Show all notes" row.
 * Used for: UserNotesSheet.tsx, NotesReadLine.tsx (the line's open press).
 * Does not: Model Steam's own scroll: the sheet is a popup whose list is a plain box showing at most a few
 *           notes, and Steam's scroll rules for the answer pane (deckAnswerWalk.ts) do not apply to it.
 */
import React from "react";
import { act, cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const hoisted = vi.hoisted(() => ({ cancel: null as null | (() => void), modals: [] as React.ReactElement[], call: vi.fn(), closed: 0 }));

vi.mock("@decky/ui", async () => {
  const stubs = await import("../../test-harness/fakeDeckyUi");
  const { SteamRingFocusable } = await import("../../test-harness/steamRing");
  const Root = ({ onCancel, children }: { onCancel?: () => void; children?: React.ReactNode }) => {
    hoisted.cancel = onCancel ?? null;
    return <div data-testid="modal-root">{children}</div>;
  };
  return {
    ...stubs,
    Focusable: SteamRingFocusable,
    ModalRoot: Root,
    showModal: (el: React.ReactElement) => {
      hoisted.modals.push(el);
      return { Close: () => void (hoisted.closed += 1) };
    },
  };
});
vi.mock("../../shared/deckyCall", () => ({ callDeckyWithTimeout: hoisted.call }));

import { NotesReadLine, buildNotesReadLine } from "./NotesReadLine";
import { SHEET_SHOW_ALL, UserNotesSheet } from "./UserNotesSheet";
import { resetUserNotesStore } from "./userNotesStore";
import type { SteamEl } from "../../test-harness/steamRing";
import type { UserNote } from "../search-tab/searchTypes";
import type { ChatSlotTurnTransparency } from "../../types/inputTransparency";

const note = (id: string, text: string, game: string, on = true): UserNote => ({
  id, text, app_id: game ? "1" : "", game_title: game, on, created_at: "2026-10-12T03:15:00Z", source_turn_id: "",
});
/* Newest first, as the sheet lists them: the Hollow Knight note is the one the answer read. */
const HADES_NEW = note("h-2", "First run. Don't name bosses I haven't met.", "Hades");
const HK = note("k-1", "No spoilers past the City of Tears.", "Hollow Knight");
const HADES_OLD = note("h-1", "I like sword builds.", "Hades");
const NOTES = [HADES_NEW, HK, HADES_OLD];

const SNAP = {
  route: "ollama",
  success: true,
  user_notes_attached: [{ id: "k-1", text: HK.text, game_title: "Hollow Knight" }],
  user_notes_off_count: 0,
} as ChatSlotTurnTransparency;

async function mountSheet(readIds: readonly string[] | undefined, list: UserNote[] = NOTES) {
  const out = render(<UserNotesSheet onClose={vi.fn()} load={async () => list} readIds={readIds} />);
  await act(async () => {
    await Promise.resolve();
  });
  return out;
}

const rowIds = (c: HTMLElement) => [...c.querySelectorAll("[data-bonsai-user-note]")].map((r) => r.getAttribute("data-bonsai-user-note"));
const row = (c: HTMLElement, id: string) => c.querySelector<HTMLElement>(`[data-bonsai-user-note="${id}"]`)!;
const toggleOf = (c: HTMLElement, id: string) => row(c, id).querySelector<HTMLElement>("[aria-pressed]")!;
const binOf = (c: HTMLElement, id: string) => row(c, id).querySelector<HTMLElement>("[aria-label^='Remove note']")!;
const buttonNamed = (c: HTMLElement, label: string) => [...c.querySelectorAll<HTMLElement>("button")].find((b) => b.textContent?.startsWith(label)) ?? null;

type Dir = "onMoveUp" | "onMoveDown" | "onMoveLeft" | "onMoveRight";

/** One press the way Steam runs it: the handler of the container around the focused button, then each parent's. */
function press(dir: Dir): boolean {
  let el = document.activeElement as SteamEl | null;
  while (el) {
    if (el.__nav?.[dir]?.() === true) return true;
    el = el.parentElement as SteamEl | null;
  }
  return false;
}

beforeEach(() => {
  hoisted.cancel = null;
  hoisted.modals.length = 0;
  hoisted.closed = 0;
  hoisted.call.mockReset();
  resetUserNotesStore();
});
afterEach(() => cleanup());

describe("the sheet opened from the line over an answer", () => {
  it("A on the line opens a sheet with only the note that answer read, then Show all notes, and the ring on that note", async () => {
    const line = render(buildNotesReadLine("t1", SNAP)!);
    act(() => (line.container.querySelector(".bonsai-notes-line") as SteamEl).__nav?.onOKButton?.());
    expect(hoisted.modals).toHaveLength(1);
    /* What the popup draws: the element the line handed to Steam, with the notes list stubbed in. */
    const { container } = render(React.cloneElement(hoisted.modals[0]! as React.ReactElement<{ load: () => Promise<UserNote[]> }>, { load: async () => NOTES }));
    await act(async () => {
      await Promise.resolve();
    });
    expect(rowIds(container)).toEqual(["k-1"]);
    expect(container.textContent).toContain(HK.text);
    expect(container.textContent).not.toContain(HADES_OLD.text);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).not.toBeNull();
    expect(document.activeElement).toBe(toggleOf(container, "k-1"));
  });

  it("the line hands the sheet the ids its turn's saved record names, and none for 'Your notes are all off'", () => {
    const some = render(buildNotesReadLine("t1", SNAP)!);
    act(() => (some.container.querySelector(".bonsai-notes-line") as SteamEl).__nav?.onOKButton?.());
    expect((hoisted.modals[0]!.props as { readIds?: string[] }).readIds).toEqual(["k-1"]);
    const off = render(<NotesReadLine turnKey="t2" notes={{ read: 0, off: 2, readIds: [] }} />);
    act(() => (off.container.querySelector(".bonsai-notes-line") as SteamEl).__nav?.onOKButton?.());
    expect((hoisted.modals[1]!.props as { readIds?: string[] }).readIds ?? []).toEqual([]);
  });
});

describe("the walk in the read-only sheet", () => {
  it("lands on the first read note, Down reaches Show all notes, then Close; Up walks back; no stop twice", async () => {
    const { container } = await mountSheet(["k-1"]);
    const more = buttonNamed(container, SHEET_SHOW_ALL)!;
    const close = buttonNamed(container, "Close")!;
    const walked: Element[] = [document.activeElement!];
    expect(walked[0]).toBe(toggleOf(container, "k-1"));
    for (let i = 0; i < 2; i += 1) {
      expect(press("onMoveDown")).toBe(true);
      walked.push(document.activeElement!);
    }
    expect(walked).toEqual([toggleOf(container, "k-1"), more, close]);
    expect(new Set(walked).size).toBe(3);
    /* The end holds still; it does not wrap or leave. */
    expect(press("onMoveDown")).toBe(true);
    expect(document.activeElement).toBe(close);
    const back: Element[] = [];
    for (let i = 0; i < 2; i += 1) {
      expect(press("onMoveUp")).toBe(true);
      back.push(document.activeElement!);
    }
    expect(back).toEqual([more, toggleOf(container, "k-1")]);
    expect(press("onMoveUp")).toBe(true);
    expect(document.activeElement).toBe(toggleOf(container, "k-1"));
  });

  it("the bin of the read note also goes Down to Show all notes, and Show all notes holds Left and Right", async () => {
    const { container } = await mountSheet(["k-1"]);
    act(() => binOf(container, "k-1").focus());
    expect(press("onMoveDown")).toBe(true);
    expect(document.activeElement).toBe(buttonNamed(container, SHEET_SHOW_ALL));
    expect(press("onMoveLeft")).toBe(true);
    expect(press("onMoveRight")).toBe(true);
    expect(document.activeElement).toBe(buttonNamed(container, SHEET_SHOW_ALL));
  });

  it("pressing Show all notes adds the rest after the read note, removes the row, and leaves the ring on the first added note", async () => {
    const { container } = await mountSheet(["k-1"]);
    act(() => buttonNamed(container, SHEET_SHOW_ALL)!.focus());
    await act(async () => {
      fireEvent.click(buttonNamed(container, SHEET_SHOW_ALL)!);
    });
    expect(rowIds(container)).toEqual(["k-1", "h-2", "h-1"]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).toBeNull();
    expect(document.activeElement).toBe(toggleOf(container, "h-2"));
    expect(container.contains(document.activeElement)).toBe(true);
    /* And the walk goes on from there: each stop once, then Close. */
    const walked: Element[] = [document.activeElement!];
    for (let i = 0; i < 2; i += 1) {
      press("onMoveDown");
      walked.push(document.activeElement!);
    }
    expect(walked).toEqual([toggleOf(container, "h-2"), toggleOf(container, "h-1"), buttonNamed(container, "Close")]);
  });
});

describe("a person can still switch off or remove any note", () => {
  it("a note the answer read is switched off from the short list", async () => {
    hoisted.call.mockResolvedValue({ ok: true, note: { ...HK, on: false } });
    const { container } = await mountSheet(["k-1"]);
    await act(async () => {
      fireEvent.click(toggleOf(container, "k-1"));
    });
    expect(hoisted.call).toHaveBeenCalledWith("save_user_note", [{ id: "k-1", on: false }]);
  });

  it("a note for another game is switched off and removed after Show all notes", async () => {
    vi.useFakeTimers();
    hoisted.call.mockImplementation(async (method: string) => (method === "save_user_note" ? { ok: true, note: { ...HADES_OLD, on: false } } : { ok: true }));
    const { container } = await mountSheet(["k-1"]);
    await act(async () => {
      fireEvent.click(buttonNamed(container, SHEET_SHOW_ALL)!);
    });
    await act(async () => {
      fireEvent.click(toggleOf(container, "h-1"));
    });
    expect(hoisted.call).toHaveBeenCalledWith("save_user_note", [{ id: "h-1", on: false }]);
    await act(async () => {
      fireEvent.click(binOf(container, "h-1"));
    });
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();
    expect(hoisted.call).toHaveBeenCalledWith("delete_user_note", ["h-1"]);
    expect(rowIds(container)).toEqual(["k-1", "h-2"]);
    expect(document.activeElement).toBe(toggleOf(container, "h-2"));
  });

  it("removing the read note from the short list puts the ring on something drawn, and Show all notes is still there", async () => {
    vi.useFakeTimers();
    hoisted.call.mockResolvedValue({ ok: true });
    const { container } = await mountSheet(["k-1"]);
    await act(async () => {
      fireEvent.click(binOf(container, "k-1"));
    });
    act(() => {
      vi.runAllTimers();
    });
    vi.useRealTimers();
    expect(rowIds(container)).toEqual([]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).not.toBeNull();
    expect(container.contains(document.activeElement)).toBe(true);
    expect(document.activeElement).toBe(buttonNamed(container, "Close"));
    expect(press("onMoveUp")).toBe(true);
    expect(document.activeElement).toBe(buttonNamed(container, SHEET_SHOW_ALL));
  });
});

describe("a sheet that is not scoped to one answer keeps today's full list", () => {
  it("with no read list: every note, newest first, no Show all notes", async () => {
    const { container } = await mountSheet(undefined);
    expect(rowIds(container)).toEqual(["h-2", "k-1", "h-1"]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).toBeNull();
  });

  it("with an empty read list (the all-off line): every note, no Show all notes", async () => {
    const { container } = await mountSheet([]);
    expect(rowIds(container)).toEqual(["h-2", "k-1", "h-1"]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).toBeNull();
  });

  it("when the notes the answer read have been removed since: every note, no Show all notes", async () => {
    const { container } = await mountSheet(["gone-1"]);
    expect(rowIds(container)).toEqual(["h-2", "k-1", "h-1"]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).toBeNull();
  });

  it("when every note was read there is nothing to show, so no Show all notes", async () => {
    const { container } = await mountSheet(["h-2", "k-1", "h-1"]);
    expect(rowIds(container)).toEqual(["h-2", "k-1", "h-1"]);
    expect(buttonNamed(container, SHEET_SHOW_ALL)).toBeNull();
  });
});
