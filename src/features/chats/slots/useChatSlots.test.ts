import { act, renderHook } from "@testing-library/react";
import { Router } from "@decky/ui";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { useChatSlots } from "./useChatSlots";

vi.mock("./chatSlotsApi", () => ({
  listChatSlots: vi.fn(async () => []),
  getChatSlot: vi.fn(async () => null),
  createChatSlot: vi.fn(async () => ({
    id: "new-slot",
    label: "New chat",
    created_at: 0,
    updated_at: 0,
    turns: [],
  })),
  deleteChatSlot: vi.fn(async () => true),
  renameChatSlot: vi.fn(async () => null),
  keepChatTitle: vi.fn(async () => true),
}));

import * as chatSlotsApi from "./chatSlotsApi";

describe("useChatSlots", () => {
  it("writes activeSlotIdRef synchronously in setActiveSlot", async () => {
    const activeSlotIdRef = { current: null as string | null };
    const { result } = renderHook(() =>
      useChatSlots({
        activeSlotIdRef,
        setAskThreadCollapsed: vi.fn(),
        setAskThreadDisplayQuestion: vi.fn(),
        setExpandedTurnKey: vi.fn(),
      }),
    );

    await act(async () => {
      result.current.setActiveSlot("slot-a");
    });

    expect(activeSlotIdRef.current).toBe("slot-a");
    expect(result.current.activeSlotId).toBe("slot-a");
  });

  it("concurrent create calls each see the ref the setter wrote", async () => {
    const activeSlotIdRef = { current: null as string | null };
    const createSpy = vi.mocked(chatSlotsApi.createChatSlot);
    createSpy
      .mockResolvedValueOnce({
        id: "slot-1",
        label: "One",
        created_at: 0,
        updated_at: 0,
        turns: [],
      })
      .mockResolvedValueOnce({
        id: "slot-2",
        label: "Two",
        created_at: 0,
        updated_at: 0,
        turns: [],
      });

    const { result } = renderHook(() =>
      useChatSlots({
        activeSlotIdRef,
        setAskThreadCollapsed: vi.fn(),
        setAskThreadDisplayQuestion: vi.fn(),
        setExpandedTurnKey: vi.fn(),
      }),
    );

    await act(async () => {
      await Promise.all([result.current.ensureActiveSlotForAsk("q1"), result.current.ensureActiveSlotForAsk("q2")]);
    });

    expect(createSpy).toHaveBeenCalledTimes(2);
    expect(activeSlotIdRef.current).toBe("slot-2");
  });

  /*
   * Clear cache detaches the slot rather than deleting it (D32), and detaching only works because
   * of what this describes: with the pointer null, the post-Ask reload must blank the thread
   * instead of reading the slot back off disk. Before the fix the pointer survived the reset, and
   * `reloadActiveSlotTranscript` — which runs after every completed Ask — refilled the transcript
   * the user had just cleared.
   */
  describe("a detached slot pointer", () => {
    it("makes reloadActiveSlotTranscript clear the thread instead of restoring one", async () => {
      const activeSlotIdRef = { current: "slot-a" as string | null };
      const setAskThreadCollapsed = vi.fn();
      const setAskThreadDisplayQuestion = vi.fn();
      const setExpandedTurnKey = vi.fn();
      const getSpy = vi.mocked(chatSlotsApi.getChatSlot);
      getSpy.mockClear();

      const { result } = renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed,
          setAskThreadDisplayQuestion,
          setExpandedTurnKey,
        }),
      );

      await act(async () => {
        result.current.setActiveSlot(null);
      });
      expect(activeSlotIdRef.current).toBeNull();
      expect(result.current.activeSlotId).toBeNull();

      await act(async () => {
        await result.current.reloadActiveSlotTranscript();
      });

      // The slot is never even read, so nothing on disk can come back.
      expect(getSpy).not.toHaveBeenCalled();
      expect(setAskThreadCollapsed).toHaveBeenLastCalledWith([]);
      expect(setAskThreadDisplayQuestion).toHaveBeenLastCalledWith("");
      expect(setExpandedTurnKey).toHaveBeenLastCalledWith("live");
    });

    it("still reads the slot back while a pointer is set, so only the reset path is affected", async () => {
      const activeSlotIdRef = { current: "slot-a" as string | null };
      const setAskThreadCollapsed = vi.fn();
      const getSpy = vi.mocked(chatSlotsApi.getChatSlot);
      getSpy.mockClear();
      getSpy.mockResolvedValueOnce({
        id: "slot-a",
        label: "A",
        created_at: 0,
        updated_at: 0,
        turns: [
          { role: "user", text: "q" },
          { role: "assistant", text: "a" },
        ],
      } as never);

      const { result } = renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed,
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
        }),
      );

      await act(async () => {
        await result.current.reloadActiveSlotTranscript();
      });

      expect(getSpy).toHaveBeenCalledWith("slot-a");
      expect(setAskThreadCollapsed).toHaveBeenCalled();
      expect(setAskThreadCollapsed.mock.calls.at(-1)?.[0]).not.toEqual([]);
    });
  });

  describe("the active slot survives a reopen", () => {
    /*
     * SESSION-CONTEXT-COUNT-01. The pointer to the saved chat was carried only by the
     * modal-survival snapshot, which is written when a Decky modal opens. A QAM close/reopen is
     * a plain remount and writes none, so the pointer came back null and the thread read as
     * empty while the slot file still held every turn. Measured on device: four entries on disk,
     * one turn on screen tagged `live`.
     */
    function render(activeSlotIdRef: { current: string | null }) {
      return renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed: vi.fn(),
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
        }),
      );
    }

    it("stores the id so a fresh mount can find it", async () => {
      window.localStorage.removeItem("bonsai:active-chat-slot");
      const { result } = render({ current: null });

      await act(async () => {
        result.current.setActiveSlot("slot-a");
      });

      expect(window.localStorage.getItem("bonsai:active-chat-slot")).toBe("slot-a");
    });

    /*
     * The half that keeps Clear cache fixed. *Clear cache* detaches by calling
     * `setActiveSlot(null)`, and D32 rests on there being nothing left to restore afterwards —
     * a write-only pointer would refill the thread on the next reopen.
     */
    it("clears the stored id when the slot is detached", async () => {
      const { result } = render({ current: null });

      await act(async () => {
        result.current.setActiveSlot("slot-a");
      });
      expect(window.localStorage.getItem("bonsai:active-chat-slot")).toBe("slot-a");

      await act(async () => {
        result.current.setActiveSlot(null);
      });

      expect(window.localStorage.getItem("bonsai:active-chat-slot")).toBeNull();
    });

    it("stores the id minted for a first Ask, not just an explicit selection", async () => {
      window.localStorage.removeItem("bonsai:active-chat-slot");
      const { result } = render({ current: null });

      await act(async () => {
        await result.current.ensureActiveSlotForAsk("how do i deal with the exploders");
      });

      expect(window.localStorage.getItem("bonsai:active-chat-slot")).toBe("new-slot");
    });
  });

  /*
   * Plan 76 lane 4: "Older answers lose their 'Was this helpful?' row after switching chats". A chat
   * opened from disk has no last exchange, and the row is drawn from it, so the newest answer of any
   * chat you switch to came up without its thumbs. Opening a chat now hands its newest answered
   * turn back to the screen as that exchange.
   */
  describe("opening a saved chat", () => {
    function slotWith(turns: Array<Record<string, unknown>>) {
      return { id: "slot-b", label: "B", created_at: 0, updated_at: 0, turns };
    }
    function open(restoreLastExchange: ReturnType<typeof vi.fn>, activeSlotIdRef = { current: null as string | null }) {
      return renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed: vi.fn(),
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
          restoreLastExchange,
        }),
      );
    }

    it("hands the newest answered turn back as the last exchange", async () => {
      vi.mocked(chatSlotsApi.getChatSlot).mockResolvedValueOnce(
        slotWith([
          { id: "u1", role: "user", text: "first?" },
          { id: "a1", role: "assistant", text: "first answer" },
          { id: "u2", role: "user", text: "second?" },
          { id: "a2", role: "assistant", text: "second answer" },
        ]) as never,
      );
      const restore = vi.fn();
      const { result } = open(restore);
      await act(async () => {
        await result.current.selectSlot("slot-b");
      });
      expect(restore).toHaveBeenCalledTimes(1);
      expect(restore.mock.calls[0]![0]).toMatchObject({ question: "second?", answer: "second answer" });
    });

    it("hands back nothing when the chat ends on a question still waiting, or is empty", async () => {
      const restore = vi.fn();
      const { result } = open(restore);
      vi.mocked(chatSlotsApi.getChatSlot).mockResolvedValueOnce(
        slotWith([
          { id: "u1", role: "user", text: "first?" },
          { id: "a1", role: "assistant", text: "first answer" },
          { id: "u2", role: "user", text: "still waiting" },
        ]) as never,
      );
      await act(async () => {
        await result.current.selectSlot("slot-b");
      });
      vi.mocked(chatSlotsApi.getChatSlot).mockResolvedValueOnce(slotWith([]) as never);
      await act(async () => {
        await result.current.selectSlot("slot-b");
      });
      expect(restore).not.toHaveBeenCalled();
    });

    it("hands back nothing when the newest answer was stopped or is a saved error", async () => {
      for (const outcome of ["stopped", "failed"]) {
        const restore = vi.fn();
        const { result } = open(restore);
        vi.mocked(chatSlotsApi.getChatSlot).mockResolvedValueOnce(
          slotWith([
            { id: "u1", role: "user", text: "first?" },
            { id: "a1", role: "assistant", text: "first answer" },
            { id: "u2", role: "user", text: "second?" },
            { id: "a2", role: "assistant", text: "half of an ans", outcome },
          ]) as never,
        );
        await act(async () => {
          await result.current.selectSlot("slot-b");
        });
        expect(restore).not.toHaveBeenCalled();
      }
    });

    it("does not hand back a chat the user has already left", async () => {
      const activeSlotIdRef = { current: null as string | null };
      let release: (value: unknown) => void = () => {};
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementationOnce(
        () => new Promise((resolve) => { release = resolve; }) as never,
      );
      const restore = vi.fn();
      const { result } = open(restore, activeSlotIdRef);
      let pending: Promise<void> = Promise.resolve();
      await act(async () => {
        pending = result.current.selectSlot("slot-b");
      });
      activeSlotIdRef.current = "slot-c";
      await act(async () => {
        release(slotWith([
          { id: "u1", role: "user", text: "q" },
          { id: "a1", role: "assistant", text: "a" },
        ]));
        await pending;
      });
      expect(restore).not.toHaveBeenCalled();
    });
  });

  /*
   * The dingleberry sweep (D42, locked 2026-08-31): a chat created and never used — zero turns,
   * still named "New chat" — deletes itself when the user switches away. A rename or a pending
   * answer both mean "in use" and protect the slot.
   */
  describe("the never-used slot sweep", () => {
    const SUMMARY_ROWS = [
      { id: "empty", label: "New chat", created_at: 0, updated_at: 0 },
      { id: "draft", label: "Draft ideas", created_at: 0, updated_at: 0 },
      { id: "used", label: "Real chat", created_at: 0, updated_at: 0 },
    ];

    function mockSlots() {
      vi.mocked(chatSlotsApi.listChatSlots).mockImplementation(async () => SUMMARY_ROWS as never);
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(async (id: string) =>
        ({
          id,
          label: SUMMARY_ROWS.find((r) => r.id === id)?.label ?? "",
          created_at: 0,
          updated_at: 0,
          turns:
            id === "used"
              ? [
                  { role: "user", text: "q" },
                  { role: "assistant", text: "a" },
                ]
              : [],
        }) as never,
      );
    }

    function renderSwept(isSlotGenerating?: (slotId: string) => boolean) {
      return renderHook(() =>
        useChatSlots({
          activeSlotIdRef: { current: null },
          setAskThreadCollapsed: vi.fn(),
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
          isSlotGenerating,
        }),
      );
    }

    async function visitThenLeave(
      result: { current: ReturnType<typeof useChatSlots> },
      visited: string,
    ) {
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot(visited);
        await result.current.selectSlot("used");
      });
    }

    afterEach(() => {
      vi.mocked(chatSlotsApi.listChatSlots).mockImplementation(async () => []);
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(async () => null);
      vi.mocked(chatSlotsApi.deleteChatSlot).mockClear();
    });

    it("deletes an empty 'New chat' when the user switches away from it", async () => {
      mockSlots();
      const { result } = renderSwept();

      await visitThenLeave(result, "empty");

      expect(chatSlotsApi.deleteChatSlot).toHaveBeenCalledWith("empty");
    });

    it("keeps an empty chat the user renamed — the rename says they mean to use it", async () => {
      mockSlots();
      const { result } = renderSwept();

      await visitThenLeave(result, "draft");

      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
    });

    it("keeps a chat with turns", async () => {
      mockSlots();
      const { result } = renderSwept();

      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot("used");
        await result.current.selectSlot("draft");
      });

      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
    });

    /* The Ask-from-[+] flow creates the chat and pops to it BEFORE the first turn lands, so for a
       few seconds a generating chat is empty and named "New chat" — exactly what the sweep hunts.
       Deleting it would lose the answer being written. */
    it("never sweeps a chat the backend is generating into", async () => {
      mockSlots();
      const { result } = renderSwept((slotId) => slotId === "empty");

      await visitThenLeave(result, "empty");

      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
    });
  });

  /*
   * Plan 111 EC (decision: an empty chat is treated like any other empty chat, game or no game). With a game
   * running, + used to hand the game's name to the back end, which named the chat after the game; the sweep
   * above only knows "New chat", so the empty chat was kept on disk (9 files, 8 before, Deck 2026-12-02). The
   * fake back end below names a chat the way the real one does (`heuristic_slot_label`): the label passed, else
   * the question, else the game's name, else "New chat".
   */
  describe("the + chat with a game running", () => {
    type Row = { id: string; label: string; created_at: number; updated_at: number; turns: unknown[] };
    let rows: Row[];
    let counter: number;
    let savedCreate: ((...a: never[]) => unknown) | undefined;

    function fakeBackEnd() {
      rows = [{ id: "used", label: "Real chat", created_at: 0, updated_at: 0, turns: [{ role: "user", text: "q" }] }];
      counter = 0;
      vi.mocked(chatSlotsApi.listChatSlots).mockImplementation(async () => rows.map((r) => ({ ...r })) as never);
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(
        async (id: string) => (rows.find((r) => r.id === id) as never) ?? null,
      );
      vi.mocked(chatSlotsApi.createChatSlot).mockImplementation((async (args: {
        label?: string;
        firstQuestion?: string;
        appName?: string;
      }) => {
        counter += 1;
        const row: Row = {
          id: `made-${counter}`,
          label: args.label || args.firstQuestion || args.appName || "New chat",
          created_at: 0,
          updated_at: 0,
          turns: [],
        };
        rows = [row, ...rows];
        return row;
      }) as never);
      vi.mocked(chatSlotsApi.deleteChatSlot).mockImplementation(async (id: string) => {
        rows = rows.filter((r) => r.id !== id);
        return true;
      });
    }

    function render(isSlotGenerating?: (slotId: string) => boolean) {
      const activeSlotIdRef = { current: null as string | null };
      const view = renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed: vi.fn(),
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
          isSlotGenerating,
        }),
      );
      return { ...view, activeSlotIdRef };
    }

    beforeEach(() => {
      savedCreate = vi.mocked(chatSlotsApi.createChatSlot).getMockImplementation() as typeof savedCreate;
      vi.mocked(chatSlotsApi.deleteChatSlot).mockClear();
      vi.mocked(chatSlotsApi.createChatSlot).mockClear();
      fakeBackEnd();
    });

    afterEach(() => {
      (Router as { MainRunningApp: unknown }).MainRunningApp = { appid: 570, display_name: "Dota 2" };
      vi.mocked(chatSlotsApi.listChatSlots).mockImplementation(async () => []);
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(async () => null);
      vi.mocked(chatSlotsApi.deleteChatSlot).mockImplementation(async () => true);
      if (savedCreate) vi.mocked(chatSlotsApi.createChatSlot).mockImplementation(savedCreate as never);
    });

    function gameRunning(on: boolean) {
      (Router as { MainRunningApp: unknown }).MainRunningApp = on ? { appid: 570, display_name: "Dota 2" } : undefined;
    }

    it("asks for a chat called New chat and still passes the game along", async () => {
      gameRunning(true);
      const { result } = render();
      await act(async () => {
        await result.current.createSlot();
      });
      expect(chatSlotsApi.createChatSlot).toHaveBeenCalledWith({
        originAppId: "570",
        appName: "Dota 2",
        label: "New chat",
      });
    });

    /* Plan 118: the + saves nothing; the first question makes the chat, named after it, with the game of then. */
    it("openNewChat saves nothing, and the first question then makes the one chat", async () => {
      gameRunning(true);
      const { result, activeSlotIdRef } = render();
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot("used");
        await result.current.openNewChat();
      });
      expect(activeSlotIdRef.current).toBeNull();
      expect(chatSlotsApi.createChatSlot).not.toHaveBeenCalled();
      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();

      await act(async () => {
        await result.current.ensureActiveSlotForAsk("How do I beat Roshan?");
      });
      expect(chatSlotsApi.createChatSlot).toHaveBeenCalledTimes(1);
      expect(chatSlotsApi.createChatSlot).toHaveBeenCalledWith({
        originAppId: "570",
        appName: "Dota 2",
        firstQuestion: "How do I beat Roshan?",
      });
      expect(activeSlotIdRef.current).toBe("made-1");
    });

    /* The Deck check: + with a game running, then another chat. The list is back to what it was. */
    it("removes the empty chat when the person leaves it for another chat", async () => {
      gameRunning(true);
      const { result, activeSlotIdRef } = render();
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.createSlot();
      });
      expect(activeSlotIdRef.current).toBe("made-1");
      expect(rows.map((r) => r.label)).toEqual(["New chat", "Real chat"]);

      await act(async () => {
        await result.current.selectSlot("used");
      });

      expect(chatSlotsApi.deleteChatSlot).toHaveBeenCalledWith("made-1");
      await vi.waitFor(() => expect(result.current.summaries.map((s) => s.id)).toEqual(["used"]));
      expect(rows.map((r) => r.id)).toEqual(["used"]);
    });

    it("a first question goes into the + chat already open (no second chat is made) and the game rides on its own fields", async () => {
      gameRunning(true);
      const { result, activeSlotIdRef } = render();
      await act(async () => {
        await result.current.createSlot();
      });
      /* The question goes into the open chat. The renaming itself is the back end's, tested in tests/test_chat_slot_service.py. */
      let id = "";
      await act(async () => {
        id = (await result.current.ensureActiveSlotForAsk("How do I beat Roshan?")) ?? "";
      });
      expect(id).toBe("made-1");
      expect(chatSlotsApi.createChatSlot).toHaveBeenCalledTimes(1);
      expect(activeSlotIdRef.current).toBe("made-1");
      /* The game rides on the chat's own fields, not on its label. */
      expect(vi.mocked(chatSlotsApi.createChatSlot).mock.calls[0][0]).toMatchObject({ appName: "Dota 2", originAppId: "570" });
    });

    describe.each([
      ["a game running", true],
      ["no game", false],
    ])("the sweep with %s decides the same way", (_name, game) => {
      async function makeThenLeave(
        result: { current: ReturnType<typeof useChatSlots> },
        edit?: (row: Row) => void,
      ) {
        await act(async () => {
          await result.current.refreshSummaries();
          await result.current.createSlot();
        });
        const made = rows[0];
        if (edit) {
          edit(made);
          await act(async () => {
            await result.current.refreshSummaries();
          });
        }
        await act(async () => {
          await result.current.selectSlot("used");
        });
      }

      it("removes a chat nothing was asked in", async () => {
        gameRunning(game);
        const { result } = render();
        await makeThenLeave(result);
        expect(chatSlotsApi.deleteChatSlot).toHaveBeenCalledWith("made-1");
      });

      it("keeps a chat with a question in it", async () => {
        gameRunning(game);
        const { result } = render();
        await makeThenLeave(result, (r) => {
          r.turns = [{ role: "user", text: "q" }];
          r.label = "q";
        });
        expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
      });

      it("keeps a chat the person renamed", async () => {
        gameRunning(game);
        const { result } = render();
        await makeThenLeave(result, (r) => {
          r.label = "My notes";
        });
        expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
      });

      it("never removes a chat an answer is being written into", async () => {
        gameRunning(game);
        const { result } = render((slotId) => slotId === "made-1");
        await makeThenLeave(result);
        expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
      });
    });

    it("keeps a chat that is still named after the game from an older + press (nothing is swept on load)", async () => {
      gameRunning(true);
      rows = [
        { id: "old", label: "Dota 2", created_at: 0, updated_at: 0, turns: [] },
        ...rows,
      ];
      const { result } = render();
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot("old");
        await result.current.selectSlot("used");
      });
      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalled();
    });

    /* The + button itself ignores a second press while one create is on its way (useStartNewChat). This is the
       hook underneath, made to take two creates at once anyway: whichever way they interleave, the chat the
       person ends up in is never removed. (A spare empty chat may stay, as it does with no game.) */
    it.each([
      ["a game running", true],
      ["no game", false],
    ])("+ pressed twice fast with %s: the open chat is never removed", async (_name, game) => {
      gameRunning(game);
      const { result, activeSlotIdRef } = render();
      await act(async () => {
        await result.current.refreshSummaries();
        await Promise.all([result.current.createSlot(), result.current.createSlot()]);
      });
      const open = activeSlotIdRef.current;
      expect(open).not.toBeNull();
      await act(async () => {
        await new Promise((r) => setTimeout(r, 20));
      });
      expect(chatSlotsApi.deleteChatSlot).not.toHaveBeenCalledWith(open);
      expect(rows.some((r) => r.id === open)).toBe(true);
      expect(rows.some((r) => r.id === "used")).toBe(true);
    });
  });

  /*
   * Plan 68: the open chat's own summary rides on its row of the chat list, set by the same load
   * that sets the transcript -- and blanked the moment another chat is picked, so a card can never
   * show under a chat it does not belong to.
   */
  describe("the open chat's summary on its own row", () => {
    const SUMMARY = {
      text: "Playing Half-Life 2.",
      covers_through_turn_id: "a1",
      turns_covered: 2,
      oldest_turns_unread: 0,
      hidden_notes_left_out: 0,
      written_at: "2026-09-25T19:00:00Z",
      seconds: 30,
      model: "gemma4:e2b-it-qat",
    };
    const row = (id: string) => ({ id, label: id, created_at: 0, updated_at: 0, turn_count: 4 });

    function renderWithSlots() {
      vi.mocked(chatSlotsApi.listChatSlots).mockResolvedValue([row("summed"), row("plain")]);
      vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(async (id: string) =>
        id === "summed"
          ? {
              ...row("summed"),
              summary: SUMMARY,
              can_sum_up: true,
              turns: [
                { id: "q1", role: "user", text: "one" },
                { id: "a1", role: "assistant", text: "one." },
                { id: "q2", role: "user", text: "two" },
                { id: "a2", role: "assistant", text: "two." },
              ],
            }
          : { ...row("plain"), turns: [{ id: "q9", role: "user", text: "hi" }, { id: "a9", role: "assistant", text: "hello" }] },
      );
      const activeSlotIdRef = { current: null as string | null };
      return renderHook(() =>
        useChatSlots({
          activeSlotIdRef,
          setAskThreadCollapsed: vi.fn(),
          setAskThreadDisplayQuestion: vi.fn(),
          setExpandedTurnKey: vi.fn(),
        }),
      );
    }

    it("the open chat's row carries its summary, whether there is anything to sum up, and what is kept", async () => {
      const { result } = renderWithSlots();
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot("summed");
      });
      const open = result.current.summaries.find((r) => r.id === "summed");
      expect(open?.sumUp?.summary).toEqual(SUMMARY);
      expect(open?.sumUp?.canSumUp).toBe(true);
      expect(open?.sumUp?.questionsAfterSummary).toBe(1);
      expect(open?.sumUp?.summingUp).toBe(false);
      expect(result.current.summaries.find((r) => r.id === "plain")?.sumUp).toBeUndefined();
    });

    describe("the title offer's two choices", () => {
      const OFFERED = { ...SUMMARY, suggested_title: "Half-Life 2 weapons" };

      async function openOfferedChat() {
        const { result } = renderWithSlots();
        vi.mocked(chatSlotsApi.getChatSlot).mockImplementation(async (id: string) => ({
          ...row(id),
          summary: OFFERED,
          can_sum_up: true,
          turns: [{ id: "q1", role: "user", text: "one" }, { id: "a1", role: "assistant", text: "one." }],
        }));
        await act(async () => {
          await result.current.refreshSummaries();
          await result.current.selectSlot("summed");
        });
        return result;
      }

      it("the open chat's row carries the stored suggestion", async () => {
        const result = await openOfferedChat();
        expect(result.current.summaries.find((r) => r.id === "summed")?.sumUp?.summary?.suggested_title).toBe(
          "Half-Life 2 weapons",
        );
      });

      it("Rename goes through the ordinary rename call, as a yes to the offer, then reloads the card", async () => {
        const result = await openOfferedChat();
        vi.mocked(chatSlotsApi.renameChatSlot).mockClear();
        vi.mocked(chatSlotsApi.renameChatSlot).mockResolvedValue({ ...row("summed"), label: "Half-Life 2 weapons", turns: [] });
        vi.mocked(chatSlotsApi.getChatSlot).mockClear();
        vi.mocked(chatSlotsApi.listChatSlots).mockClear();
        await act(async () => {
          result.current.summaries.find((r) => r.id === "summed")?.sumUp?.renameToSuggestedTitle?.("Half-Life 2 weapons");
        });
        expect(chatSlotsApi.renameChatSlot).toHaveBeenCalledWith("summed", "Half-Life 2 weapons", { fromTitleOffer: true });
        expect(chatSlotsApi.listChatSlots).toHaveBeenCalled(); // the chat list and the chat row
        expect(chatSlotsApi.getChatSlot).toHaveBeenCalledWith("summed"); // the card, without the offer
      });

      it("Keep never renames; it only closes the offer and reloads the card", async () => {
        const result = await openOfferedChat();
        vi.mocked(chatSlotsApi.renameChatSlot).mockClear();
        vi.mocked(chatSlotsApi.keepChatTitle).mockClear();
        vi.mocked(chatSlotsApi.getChatSlot).mockClear();
        await act(async () => {
          result.current.summaries.find((r) => r.id === "summed")?.sumUp?.keepTitle?.();
        });
        expect(chatSlotsApi.keepChatTitle).toHaveBeenCalledWith("summed");
        expect(chatSlotsApi.renameChatSlot).not.toHaveBeenCalled();
        expect(chatSlotsApi.getChatSlot).toHaveBeenCalledWith("summed");
      });
    });

    it("switching chats never lends the old chat's card to the new one", async () => {
      const { result } = renderWithSlots();
      await act(async () => {
        await result.current.refreshSummaries();
        await result.current.selectSlot("summed");
        await result.current.selectSlot("plain");
      });
      const open = result.current.summaries.find((r) => r.id === "plain");
      expect(open?.sumUp?.summary).toBeNull();
      expect(open?.sumUp?.canSumUp).toBe(false);
    });
  });
});
