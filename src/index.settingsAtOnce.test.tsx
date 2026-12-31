/**
 * Title: Tests for the plugin entry: a short order about one of bonsAI's settings is done at once
 * Purpose: The panel Decky loads, with an answer on screen. Each of the eight settings is changed by typing and pressing
 *          Ask: the line says what it is now, the setting reaches the disk under its own name, "Undo" puts back exactly
 *          what was there, and nothing goes to the AI or into a chat. The same with no AI address and with ten chats
 *          saved and none open. A sentence about a game is asked as always, and takes the line away. "Where is ..." brings
 *          the card, which opens the setting's own tab, or sends the words to the AI after all. And everyday words that
 *          only the AI understands: the offer stands under them in place of an answer, and "Change it" changes the
 *          setting.
 * Used for: `npx vitest run src/index.settingsAtOnce.test.tsx`.
 * Solves: Every piece has its own test, and none says that index.tsx, the settings and the Ask code meet.
 * Does not: Say which sentences count (askSettingsMatch.test.ts) or walk the D-pad (useSettingLineCard.walk.test.tsx).
 */
import type { ReactElement } from "react";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { defaultSettingsFixture, idleBackgroundStatusFixture } from "./test-harness/rpcFixtures";
import { getRpcCallLog, resetFakeDeckyRpc, setRpcHandler } from "./test-harness/fakeDeckyRpc";

/* The shared stand-in's text field cannot be typed in; this one can. */
vi.mock("@decky/ui", async () => ({
  ...(await import("./test-harness/fakeDeckyUi")),
  TextField: ({ value, onChange }: Record<string, unknown>) => (
    <textarea data-test-box="" value={String(value ?? "")} onChange={onChange as () => void} />
  ),
}));

const calls = (method: string) => getRpcCallLog().filter((c) => c.method === method);
const wait = (ms: number) => act(() => new Promise<void>((r) => setTimeout(r, ms)));
const LATER = " It counts from your next question.";

/** What the settings file holds, as the back end keeps it. */
let disk: Record<string, unknown> = {};

function chatsOnDisk(count: number) {
  const slots = Array.from({ length: count }, (_, i) => ({ id: `c${i}`, label: `Chat ${i}`, created_at: i, updated_at: i, turn_count: 1 }));
  setRpcHandler("list_chat_slots", () => ({ slots }));
}

async function openPanel(address = "192.168.1.9:11434") {
  if (address) window.localStorage.setItem("bonsai:last-ip", address);
  setRpcHandler("load_settings", () => ({ ...disk }));
  setRpcHandler("save_settings", (patch) => ({ ...(disk = { ...disk, ...(patch as object) }) }));
  setRpcHandler("get_background_game_ai_status", () => idleBackgroundStatusFixture());
  setRpcHandler("start_background_game_ai", () => ({ accepted: true, status: "pending", request_id: 1 }));
  vi.resetModules();
  /* The panel is open: its question box is on screen, as on a Deck. */
  vi.mocked((await import("@decky/api")).useQuickAccessVisible).mockReturnValue(true);
  const plugin = (await import("./index")).default as { content?: unknown };
  const { container } = render(plugin.content as ReactElement);
  await waitFor(() => expect(container.querySelector('[aria-label="Ask"]')).toBeTruthy(), { timeout: 4000 });
  await wait(300);
  const box = () => container.querySelector<HTMLTextAreaElement>(".bonsai-unified-input-host [data-test-box]")!;
  return {
    box,
    line: () => container.querySelector(".bonsai-setting-line__words")?.textContent ?? null,
    bubble: () => container.querySelector(".bonsai-held-question")?.textContent ?? null,
    undo: () => Array.from(container.querySelectorAll<HTMLElement>(".bonsai-setting-line .bonsai-note-card__btn")).find((b) => b.textContent === "Undo") ?? null,
    async ask(words: string) {
      fireEvent.change(box(), { target: { value: words } });
      await act(async () => void fireEvent.click(container.querySelector('[aria-label="Ask"]')!));
      await wait(120);
    },
  };
}

beforeEach(() => {
  resetFakeDeckyRpc();
  window.localStorage.clear();
  disk = { ...defaultSettingsFixture() } as unknown as Record<string, unknown>;
});
afterEach(() => cleanup());

const askedTheAi = () => [...calls("start_background_game_ai"), ...calls("create_chat_slot"), ...calls("check_ask_log_permission")];

it.each<[words: string, saved: string, before: unknown, after: unknown, now: string, again: string]>([
  ["make the text bigger", "chat_text_size", "normal", "large", "Text size is now Large.", "Text size is Normal again."],
  ["turn off suggestions", "suggestion_chips", "two", "off", "Suggestion chips is now Off.", "Suggestion chips is Two again."],
  ["hide spoilers", "strategy_spoiler_masking_enabled", false, true, "Hide spoilers until I tap is now On.", "Hide spoilers until I tap is Off again."],
  ["no spoilers please", "spoiler_tier", "default", "strict", `How much to hide is now Hide more.${LATER}`, "How much to hide is Default again."],
  ["switch to quick mode", "answer_control", "auto", "quick", `Auto or Quick is now Quick.${LATER}`, "Auto or Quick is Auto again."],
  ["answer as a character", "ai_character_enabled", false, true, `Answer as a character is now On.${LATER}`, "Answer as a character is Off again."],
  ["set picture quality to best detail", "screenshot_attachment_preset", "mid", "max", `Picture quality is now Best detail.${LATER}`, "Picture quality is Balanced again."],
  ["always answer in German", "reply_language", "french", "german", `Answer language is now German.${LATER}`, "Answer language is French again."],
])("%s: done at once, saved, and undone", async (words, saved, before, after, now, again) => {
  disk[saved] = before;
  const panel = await openPanel();
  await panel.ask(words);
  expect(panel.line()).toBe(now);
  expect(panel.bubble()).toBe(words);
  expect(panel.box().value).toBe("");
  await wait(500);
  expect(disk[saved]).toEqual(after);
  expect(calls("save_settings").map((c) => c.args[0])).toEqual([{ [saved]: after }]);

  await act(async () => void fireEvent.click(panel.undo()!));
  await wait(120);
  expect(panel.line()).toBe(again);
  expect(panel.undo()).toBeNull();
  await wait(1100);
  expect(disk[saved]).toEqual(before);
  expect(panel.line()).toBe(again);
  expect(askedTheAi()).toEqual([]);
});

it("works with no AI address, and with ten chats saved and none open", async () => {
  chatsOnDisk(10);
  const panel = await openPanel("");
  await panel.ask("make the text bigger");
  expect(panel.line()).toBe("Text size is now Large.");
  expect(askedTheAi()).toEqual([]);
  /* An ordinary question is held back here, so the order above really went past both checks. */
  await panel.ask("Where is the key?");
  expect(panel.box().value).toBe("Where is the key?");
  expect(askedTheAi()).toEqual([]);
});

it("a question about a game goes to the AI, and the line goes with it", async () => {
  const panel = await openPanel();
  await panel.ask("make the text bigger");
  expect(panel.undo()).not.toBeNull();
  await panel.ask("turn off the lights in the reactor");
  await waitFor(() => expect(calls("start_background_game_ai")).toHaveLength(1));
  expect((calls("start_background_game_ai")[0].args[0] as { question: string }).question).toBe("turn off the lights in the reactor");
  expect(panel.line()).toBeNull();
  await waitFor(() => expect(disk.chat_text_size).toBe("large"));
});

it("where a setting is: the card opens its tab and section, or the AI gets the question after all", async () => {
  const panel = await openPanel();
  const press = async (label: string) => {
    const button = Array.from(document.querySelectorAll<HTMLElement>(".bonsai-chat-end-card .bonsai-note-card__btn, .bonsai-chat-end-card .bonsai-note-card__for"));
    await act(async () => void fireEvent.click(button.find((b) => b.textContent === label)!));
  };
  await panel.ask("where is the microphone?");
  expect(document.querySelector(".bonsai-chat-end-card")!.textContent).toContain("Voice input is on the Settings tab.");
  expect(askedTheAi()).toEqual([]);
  await press("Ask the AI instead");
  await waitFor(() => expect(calls("start_background_game_ai")).toHaveLength(1));
  expect((calls("start_background_game_ai")[0].args[0] as { question: string }).question).toBe("where is the microphone?");
  cleanup();

  const again = await openPanel();
  await again.ask("where is the microphone?");
  await press("Take me there");
  await wait(300);
  expect(document.querySelector('[data-bonsai-fold-section="voiceinput"]')?.textContent).toContain("Speech model");
});

it("everyday words: the offer stands in place of an answer, and one press changes the setting", async () => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const panel = await openPanel();
  let asked = false;
  let madeAndGone = false;
  const slot = { id: "one", label: words, created_at: 1, updated_at: 1, turn_count: 0 };
  setRpcHandler("create_chat_slot", () => ({ ok: true, slot: { ...slot, turns: [] } }));
  setRpcHandler("list_chat_slots", () => ({ slots: madeAndGone ? [] : [slot] }));
  setRpcHandler("get_chat_slot", () => ({ ok: true, slot: { ...slot, turns: [] } }));
  setRpcHandler("start_background_game_ai", () => ((asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => {
    if (!asked) return idleBackgroundStatusFixture();
    madeAndGone = true;
    return {
      ...idleBackgroundStatusFixture(), status: "setting_offer", request_id: 1, question: words, chat_slot_id: null,
      setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: true },
    };
  });
  const card = () => document.querySelector(".bonsai-chat-end-card .bonsai-allow-card__title")?.textContent ?? null;
  const press = (label: string) =>
    act(async () => void fireEvent.click(Array.from(document.querySelectorAll<HTMLElement>(".bonsai-chat-end-card .bonsai-note-card__btn")).find((b) => b.textContent === label)!));
  await panel.ask(words);
  await waitFor(() => expect(card()).toBe("Change Text size to Large?"), { timeout: 8000 });
  expect((calls("start_background_game_ai")[0].args[0] as { setting_offers: Record<string, string[]> }).setting_offers.textSize).toContain("large");
  expect(panel.bubble()).toBe(words);
  expect(calls("save_settings").filter((c) => "chat_text_size" in (c.args[0] as object))).toEqual([]);
  await press("Change it");
  await wait(900);
  expect(panel.line()).toBe("Text size is now Large.");
  expect(card()).toBeNull();
  await waitFor(() => expect(disk.chat_text_size).toBe("large"));
  await act(async () => void fireEvent.click(panel.undo()!));
  await waitFor(() => expect(disk.chat_text_size).toBe("normal"), { timeout: 3000 });
  expect(panel.line()).toBe("Text size is Normal again.");
  expect(calls("start_background_game_ai")).toHaveLength(1);
}, 20000);

it("an offer in a chat that has answers leaves the older answer on screen", async () => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const slot = { id: "one", label: "TV", created_at: 1, updated_at: 1, turn_count: 2 };
  const turns = [{ id: "q", role: "user", text: "where is the boss" }, { id: "a", role: "assistant", text: "In the cave." }];
  setRpcHandler("list_chat_slots", () => ({ slots: [slot] }));
  setRpcHandler("get_chat_slot", () => ({ ok: true, slot: { ...slot, turns } }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("In the cave."));
  let asked = false;
  setRpcHandler("start_background_game_ai", () => ((asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () =>
    asked
      ? {
          ...idleBackgroundStatusFixture(), status: "setting_offer", request_id: 1, question: words, chat_slot_id: "one",
          setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false },
        }
      : idleBackgroundStatusFixture(),
  );
  await panel.ask(words);
  await waitFor(() => expect(panel.bubble()).toBe(words), { timeout: 8000 });
  await wait(600);
  expect(calls("create_chat_slot")).toEqual([]);
  expect(document.body.textContent).toContain("In the cave.");
  expect(document.body.textContent).toContain("Change Text size to Large?");
  expect(document.querySelectorAll('[aria-label="Mark reply helpful"]').length).toBeGreaterThan(0);
}, 20000);

it.each([
  ["the new-chat spot, a step before the newest chat", "spot"],
  ["the + beside the chat's name", "plus"],
])("asked from %s: the card stands there after the chat made for the words is gone again", async (_where, how) => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const kept = { id: "one", label: "Boss", created_at: 1, updated_at: 1, turn_count: 2 };
  const fresh = { id: "made", label: words, created_at: 2, updated_at: 2, turn_count: 0 };
  const turns = [{ id: "q", role: "user", text: "where is the boss" }, { id: "a", role: "assistant", text: "In the cave." }];
  const is = { made: false, asked: false, gone: false };
  setRpcHandler("list_chat_slots", () => ({ slots: is.made && !is.gone ? [fresh, kept] : [kept] }));
  setRpcHandler("get_chat_slot", (id) => ({ ok: true, slot: id === "made" ? { ...fresh, turns: [] } : { ...kept, turns } }));
  setRpcHandler("create_chat_slot", () => ((is.made = true), { ok: true, slot: { ...fresh, turns: [] } }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("In the cave."));
  setRpcHandler("start_background_game_ai", () => ((is.asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => {
    if (!is.asked) return idleBackgroundStatusFixture();
    is.gone = true;
    return {
      ...idleBackgroundStatusFixture(), status: "setting_offer", request_id: 1, question: words, chat_slot_id: null,
      setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "made", chat_gone: true },
    };
  });
  const { getChatTitleState } = await import("./features/chats/title/chatTitleStore");
  const { getChatRowActions } = await import("./features/chats/title/chatRowActions");
  await act(async () => void (how === "spot" ? getChatTitleState().actions!.previous() : getChatRowActions()!.newChat()));
  await wait(200);
  await panel.ask(words);
  await waitFor(() => expect((calls("start_background_game_ai")[0]?.args[0] as { chat_slot_id?: string }).chat_slot_id).toBe("made"));
  await wait(1500);
  expect(document.querySelector(".bonsai-chat-end-card .bonsai-allow-card__title")?.textContent).toBe("Change Text size to Large?");
  expect(panel.bubble()).toBe(words);
  expect(panel.box().value).toBe("");
  expect(document.body.textContent).not.toContain("In the cave.");
}, 20000);

it("an offer leaves the older answer's choice buttons as they were", async () => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const slot = { id: "one", label: "Boss", created_at: 1, updated_at: 1, turn_count: 2 };
  const branches = { question: "Where are you?", options: [{ id: "a", label: "At the START gate" }, { id: "b", label: "At the END gate" }] };
  const turns = [{ id: "q", role: "user", text: "how do i beat the boss" }, { id: "a", role: "assistant", text: "In the cave.", ask_mode: "strategy", strategy_guide_branches: branches }];
  setRpcHandler("list_chat_slots", () => ({ slots: [slot] }));
  setRpcHandler("get_chat_slot", () => ({ ok: true, slot: { ...slot, turns } }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("At the START gate"));
  let asked = false;
  setRpcHandler("start_background_game_ai", () => ((asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () =>
    asked
      ? {
          ...idleBackgroundStatusFixture(), status: "setting_offer", request_id: 1, question: words, chat_slot_id: "one",
          setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false },
        }
      : idleBackgroundStatusFixture(),
  );
  await panel.ask(words);
  await waitFor(() => expect(panel.bubble()).toBe(words), { timeout: 8000 });
  await wait(600);
  expect(document.body.textContent).toContain("Where are you?");
  expect(document.body.textContent).toContain("At the START gate");
  expect(document.body.textContent).toContain("In the cave.");
}, 20000);

it("the panel closed and opened while it looks: the older answer has its choice buttons again with the offer", async () => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const slot = { id: "one", label: "Boss", created_at: 1, updated_at: 1, turn_count: 2 };
  const branches = { question: "Where are you?", options: [{ id: "a", label: "At the START gate" }, { id: "b", label: "At the END gate" }] };
  const older = [{ id: "q", role: "user", text: "how do i beat the boss" }, { id: "a", role: "assistant", text: "In the cave.", ask_mode: "strategy", strategy_guide_branches: branches }];
  const is = { asked: false, found: false };
  setRpcHandler("list_chat_slots", () => ({ slots: [slot] }));
  /* As the back end has it: the question stands in the chat while it is looked at, and is taken out with the offer. */
  setRpcHandler("get_chat_slot", () => ({
    ok: true,
    slot: { ...slot, turns: is.asked && !is.found ? [...older, { id: "w", role: "user", text: words, request_id: 1 }] : older },
  }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("At the START gate"));
  setRpcHandler("start_background_game_ai", () => ((is.asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => {
    if (!is.asked) return idleBackgroundStatusFixture();
    const base = { ...idleBackgroundStatusFixture(), request_id: 1, question: words, chat_slot_id: "one" };
    return is.found
      ? { ...base, status: "setting_offer", setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false } }
      : { ...base, status: "pending" };
  });
  await panel.ask(words);
  cleanup();
  const plugin = (await import("./index")).default as { content?: unknown };
  render(plugin.content as ReactElement);
  await wait(600);
  is.found = true;
  await waitFor(() => expect(document.querySelector(".bonsai-chat-end-card .bonsai-allow-card__title")).not.toBeNull(), { timeout: 8000 });
  await wait(600);
  expect(document.body.textContent).toContain("In the cave.");
  expect(document.body.textContent).toContain("At the START gate");
}, 20000);

/* A chat whose answer has its rating row and choices, a second chat, and a back end that keeps a found offer until
   it is ended. */
async function panelWithAnAnswer() {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const branches = { question: "Where are you?", options: [{ id: "a", label: "At the START gate" }, { id: "b", label: "At the END gate" }] };
  const older = [{ id: "q", role: "user", text: "how do i beat the boss" }, { id: "a", role: "assistant", text: "In the cave.", ask_mode: "strategy", strategy_guide_branches: branches }];
  const one = { id: "one", label: "Boss", created_at: 1, updated_at: 2, turn_count: 2 };
  const two = { id: "two", label: "Other", created_at: 1, updated_at: 1, turn_count: 2 };
  const is = { asked: false, found: false, over: false };
  setRpcHandler("list_chat_slots", () => ({ slots: [one, two] }));
  setRpcHandler("get_chat_slot", (id) => ({
    ok: true,
    slot: id === "two"
      ? { ...two, turns: [{ id: "x", role: "user", text: "other question" }, { id: "y", role: "assistant", text: "Other answer." }] }
      : { ...one, turns: is.asked && !is.found ? [...older, { id: "w", role: "user", text: words, request_id: 1 }] : older },
  }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("At the START gate"));
  await wait(300);
  const status = () => {
    if (!is.asked || is.over) return idleBackgroundStatusFixture();
    const base = { ...idleBackgroundStatusFixture(), request_id: 1, question: words, chat_slot_id: "one" };
    return is.found
      ? { ...base, status: "setting_offer" as const, setting_offer: { wish: { kind: "change" as const, setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false } }
      : { ...base, status: "pending" as const };
  };
  setRpcHandler("start_background_game_ai", () => ((is.asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", status);
  setRpcHandler("abort_background_game_ai", () => {
    const found = status();
    if (found.status !== "setting_offer") return { ok: true };
    is.over = true;
    return { ok: true, offer_ended: found };
  });
  const older_answer = () => [
    document.querySelectorAll('[aria-label="Mark reply helpful"]').length > 0,
    document.body.textContent!.includes("At the START gate"),
    document.body.textContent!.includes("In the cave."),
  ];
  return { panel, words, is, older_answer };
}

it("the X on a found offer leaves the older answer its rating row and choices", async () => {
  const { panel, words, is, older_answer } = await panelWithAnAnswer();
  await panel.ask(words);
  is.found = true;
  fireEvent.change(panel.box(), { target: { value: "abc" } });
  await wait(20);
  await act(async () => void fireEvent.click(document.querySelector<HTMLElement>('[aria-label*="lear" i]')!));
  await wait(1500);
  expect(older_answer()).toEqual([true, true, true]);
}, 25000);

it("to another chat and back while it looks: the older answer keeps its rating row and choices with the offer", async () => {
  const { panel, words, is, older_answer } = await panelWithAnAnswer();
  await panel.ask(words);
  const { getChatTitleState } = await import("./features/chats/title/chatTitleStore");
  await act(async () => void getChatTitleState().actions!.next());
  await wait(500);
  expect(document.body.textContent).toContain("Other answer.");
  await act(async () => void getChatTitleState().actions!.previous());
  await wait(500);
  is.found = true;
  await waitFor(() => expect(document.querySelector(".bonsai-chat-end-card .bonsai-allow-card__title")).not.toBeNull(), { timeout: 8000 });
  await wait(600);
  expect(older_answer()).toEqual([true, true, true]);
}, 25000);

it("stepping to the new-chat spot while it looks: the words go into the box, and no card stands there", async () => {
  const words = "i'm on the tv from the couch and can't read a thing, blow the words right up";
  const slot = { id: "one", label: "Boss", created_at: 1, updated_at: 1, turn_count: 2 };
  const turns = [{ id: "q", role: "user", text: "where is the boss" }, { id: "a", role: "assistant", text: "In the cave." }];
  setRpcHandler("list_chat_slots", () => ({ slots: [slot] }));
  setRpcHandler("get_chat_slot", () => ({ ok: true, slot: { ...slot, turns } }));
  window.localStorage.setItem("bonsai:active-chat-slot", "one");
  const panel = await openPanel();
  await waitFor(() => expect(document.body.textContent).toContain("In the cave."));
  const is = { asked: false, found: false };
  setRpcHandler("start_background_game_ai", () => ((is.asked = true), { accepted: true, status: "pending", request_id: 1 }));
  setRpcHandler("get_background_game_ai_status", () => {
    if (!is.asked) return idleBackgroundStatusFixture();
    const base = { ...idleBackgroundStatusFixture(), request_id: 1, question: words, chat_slot_id: "one" };
    return is.found
      ? { ...base, status: "setting_offer", setting_offer: { wish: { kind: "change", setting: "textSize", value: "Large" }, chat_id: "one", chat_gone: false } }
      : { ...base, status: "pending" };
  });
  const { getChatTitleState } = await import("./features/chats/title/chatTitleStore");
  await panel.ask(words);
  await act(async () => void getChatTitleState().actions!.previous());
  await wait(200);
  is.found = true;
  await waitFor(() => expect(panel.box().value).toBe(words), { timeout: 8000 });
  expect(document.querySelector(".bonsai-chat-end-card .bonsai-allow-card__title")).toBeNull();
}, 20000);

it("says so when the setting stands there already, and changes nothing", async () => {
  disk.chat_text_size = "large";
  const panel = await openPanel();
  await panel.ask("make the text bigger");
  expect(panel.line()).toBe("Text size is already Large.");
  expect(panel.undo()).toBeNull();
  await wait(500);
  expect(calls("save_settings")).toEqual([]);
});
