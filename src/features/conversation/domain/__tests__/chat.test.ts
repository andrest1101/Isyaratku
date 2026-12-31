import { describe, expect, it } from "vitest";

import {
  addMessage,
  clearConversation,
  nextMessageId,
  normalizeMessage,
  validateMessage,
  type ChatMessage,
} from "@/features/conversation/domain/chat";

describe("conversation chat domain", () => {
  it("normalizes whitespace and trims messages", () => {
    expect(normalizeMessage("  halo   dunia \n ")).toBe("halo dunia");
  });

  it("validates empty and too-long messages", () => {
    expect(validateMessage("   ")).toEqual({ ok: false, reason: "empty" });
    expect(validateMessage("a".repeat(11), 10)).toEqual({ ok: false, reason: "too-long" });
    expect(validateMessage("  halo  ", 10)).toEqual({ ok: true, value: "halo" });
  });

  it("appends messages with incrementing ids and does not mutate input", () => {
    const initial: ChatMessage[] = [];
    const first = addMessage(initial, "hearing", "Halo");
    expect(initial).toEqual([]);
    expect(first.message).toEqual({ id: 1, side: "hearing", text: "Halo" });
    expect(first.messages).toHaveLength(1);

    const second = addMessage(first.messages, "deaf", "Apa kabar?");
    expect(second.message).toEqual({ id: 2, side: "deaf", text: "Apa kabar?" });
    expect(second.messages.map((message) => message.id)).toEqual([1, 2]);
    expect(nextMessageId(second.messages)).toBe(3);
  });

  it("rejects invalid input without changing history", () => {
    const history: ChatMessage[] = [{ id: 1, side: "hearing", text: "Halo" }];
    const empty = addMessage(history, "hearing", "   ");
    expect(empty.validation).toEqual({ ok: false, reason: "empty" });
    expect(empty.messages).toEqual(history);
    expect(empty.message).toBeNull();

    const tooLong = addMessage(history, "hearing", "x".repeat(20), { maxLength: 10 });
    expect(tooLong.validation).toEqual({ ok: false, reason: "too-long" });
    expect(tooLong.messages).toEqual(history);
  });

  it("caps history to maxMessages by dropping the oldest messages", () => {
    let history: ChatMessage[] = [];
    for (let index = 0; index < 5; index += 1) {
      history = addMessage(history, "hearing", `Pesan ${index + 1}`, { maxMessages: 3 }).messages;
    }
    expect(history.map((message) => message.text)).toEqual(["Pesan 3", "Pesan 4", "Pesan 5"]);
    expect(history.map((message) => message.id)).toEqual([3, 4, 5]);
  });

  it("clears conversation to a new empty array", () => {
    const cleared = clearConversation();
    expect(cleared).toEqual([]);
    expect(clearConversation()).not.toBe(cleared);
  });
});
