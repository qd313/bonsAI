/**
 * The offer behind a finished answer: when the AI is asked, when it is stopped, and what the screen is given.
 */
import { act, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getRpcCallLog, setRpcHandler } from "../../test-harness/fakeDeckyRpc";
import type { AskAttachmentSnapshot } from "../../types/backgroundAsk";
import { beginAsk } from "../ask/flow/heldLogQuestion";
import { fillQuestionBox } from "../ask/flow/questionBox";
import { noteQuestionSent } from "../ask/flow/whoseWords";
import type { AskSettingsNow } from "./askSettingsMatch";
import { checkSettingsWishAfter, resetSettingsWishForTests } from "./settingsWish";
import { useSettingsOffer } from "./useSettingsOffer";

const NOW: AskSettingsNow = {
  chatTextSize: "normal",
  suggestionChips: "two",
  strategySpoilerMaskingEnabled: true,
  spoilerTier: "default",
  answerControl: "auto",
  aiCharacterEnabled: false,
  screenshotAttachmentPreset: "low",
  replyLanguage: "follow_system",
};
const LARGE = { kind: "change", setting: "textSize", value: "Large" };
const OFFER = { kind: "change", setting: "textSize", from: "normal", to: "large" };
const Q = "make the letters bigger";

const methods = () => getRpcCallLog().map((c) => c.method);
const checks = () => methods().filter((m) => m === "check_settings_wish").length;

type Sent = { words?: string; fromBox?: boolean; button?: boolean; pictures?: AskAttachmentSnapshot[]; shown?: string };
function send({ words = Q, fromBox = true, button = false, pictures = [], shown = words }: Sent = {}) {
  beginAsk();
  noteQuestionSent({ sent: words, shown, fromBox, button, pictures, pcIp: "192.168.1.20" });
}
const finish = (requestId = 7, question = Q, chat = "a") => act(() => checkSettingsWishAfter(requestId, question, chat));

/* A check that answers only when the test says so. */
function heldCheck(): () => void {
  let answer: (value: unknown) => void = () => {};
  setRpcHandler("check_settings_wish", () => new Promise((resolve) => (answer = resolve)));
  return () => answer({ wish: LARGE });
}

function screen(chatId = "a", now: AskSettingsNow = NOW) {
  return renderHook((props: { chatId: string; now: AskSettingsNow }) => useSettingsOffer(props), { initialProps: { chatId, now } });
}

beforeEach(() => {
  resetSettingsWishForTests();
  setRpcHandler("check_settings_wish", () => ({ wish: LARGE }));
  fillQuestionBox(() => {}, "");
});
afterEach(() => vi.restoreAllMocks());

describe("the offer behind a finished answer", () => {
  it("asks once, with the answer's number and the address it was asked at, and gives the offer", async () => {
    const view = screen();
    send();
    expect(checks()).toBe(0);
    finish();
    finish();
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
    expect(getRpcCallLog().filter((c) => c.method === "check_settings_wish")).toEqual([{ method: "check_settings_wish", args: [7, "192.168.1.20"] }]);
  });

  it.each([
    ["a button's own words", { button: true }],
    ["words that were not typed into the box", { fromBox: false }],
    ["words shown in place of others", { shown: "I'm at: the gate" }],
    ["a question with a picture", { pictures: [{ path: "/p.png", name: "p.png", source: "steam_recent", app_id: "" }] }],
  ])("does not ask about %s", async (_name, how) => {
    send(how);
    finish();
    expect(checks()).toBe(0);
  });

  it("does not ask about a suggestion that was tapped", () => {
    fillQuestionBox(() => {}, "where do i go next?");
    send({ words: "where do i go next?" });
    finish(7, "where do i go next?");
    expect(checks()).toBe(0);
  });

  it("does not ask behind an answer to another question", () => {
    send();
    finish(7, "an older question");
    expect(checks()).toBe(0);
  });

  it("stops the check the moment the next question is asked, and drops what it says later", async () => {
    const answer = heldCheck();
    const view = screen();
    send();
    finish();
    act(() => void beginAsk());
    expect(methods()).toContain("stop_settings_wish");
    await act(async () => answer());
    expect(view.result.current.offer).toBeNull();
  });

  it("asks the back end to stop only when a check is running", () => {
    send();
    send();
    expect(methods()).not.toContain("stop_settings_wish");
  });

  it("stops the check when the chat is changed, and shows an offer in its own chat only", async () => {
    const answer = heldCheck();
    const view = screen();
    send();
    finish();
    view.rerender({ chatId: "b", now: NOW });
    expect(methods()).toContain("stop_settings_wish");
    await act(async () => answer());
    view.rerender({ chatId: "a", now: NOW });
    expect(view.result.current.offer).toBeNull();
  });

  it("keeps a finished offer for its chat, until the next question", async () => {
    const view = screen();
    send();
    finish();
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
    view.rerender({ chatId: "b", now: NOW });
    expect(view.result.current.offer).toBeNull();
    view.rerender({ chatId: "a", now: NOW });
    expect(view.result.current.offer).toEqual(OFFER);
    act(() => void beginAsk());
    expect(view.result.current.offer).toBeNull();
  });

  it("goes away by itself once the setting is already so", async () => {
    const view = screen();
    send();
    finish();
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
    view.rerender({ chatId: "a", now: { ...NOW, chatTextSize: "large" } });
    expect(view.result.current.offer).toBeNull();
  });

  it("goes away when it was taken", async () => {
    const view = screen();
    send();
    finish();
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
    act(() => view.result.current.accepted());
    expect(view.result.current.offer).toBeNull();
  });

  it("after No, does not make the same offer again in that chat", async () => {
    const view = screen();
    send();
    finish(7);
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
    act(() => view.result.current.no());
    expect(view.result.current.offer).toBeNull();

    send();
    finish(8);
    await act(async () => {});
    expect(view.result.current.offer).toBeNull();

    view.rerender({ chatId: "b", now: NOW });
    send();
    finish(9, Q, "b");
    await waitFor(() => expect(view.result.current.offer).toEqual(OFFER));
  });

  it("shows nothing when the check fails, and writes the error to the log", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    setRpcHandler("check_settings_wish", () => Promise.reject(new Error("gone")));
    const view = screen();
    send();
    finish();
    await act(async () => {});
    expect(view.result.current.offer).toBeNull();
    expect(log).toHaveBeenCalled();
  });
});
