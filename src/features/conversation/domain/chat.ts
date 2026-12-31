import { conversationConfig } from "@/config/conversation.config";

export type ConversationSide = "deaf" | "hearing";

export interface ChatMessage {
  id: number;
  side: ConversationSide;
  text: string;
}

export type MessageValidation =
  { ok: true; value: string } | { ok: false; reason: "empty" | "too-long" };

export interface AddMessageResult {
  messages: ChatMessage[];
  validation: MessageValidation;
  message: ChatMessage | null;
}

export function normalizeMessage(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

export function validateMessage(
  value: string,
  maxLength: number = conversationConfig.maxMessageLength,
): MessageValidation {
  const normalized = normalizeMessage(value);

  if (normalized.length === 0) {
    return { ok: false, reason: "empty" };
  }

  if (normalized.length > maxLength) {
    return { ok: false, reason: "too-long" };
  }

  return { ok: true, value: normalized };
}

export function nextMessageId(messages: readonly ChatMessage[]): number {
  return messages.reduce((highest, message) => Math.max(highest, message.id), 0) + 1;
}

/**
 * Menambahkan pesan tervalidasi ke riwayat di memori. Riwayat dibatasi
 * `maxMessages`; pesan terlama dibuang lebih dulu. Input tidak dimutasi.
 */
export function addMessage(
  messages: readonly ChatMessage[],
  side: ConversationSide,
  rawText: string,
  options: { maxLength?: number; maxMessages?: number } = {},
): AddMessageResult {
  const validation = validateMessage(rawText, options.maxLength);
  if (!validation.ok) {
    return { messages: [...messages], validation, message: null };
  }

  const message: ChatMessage = {
    id: nextMessageId(messages),
    side,
    text: validation.value,
  };
  const maxMessages = options.maxMessages ?? conversationConfig.maxMessages;
  const appended = [...messages, message];
  const trimmed =
    maxMessages > 0 && appended.length > maxMessages
      ? appended.slice(appended.length - maxMessages)
      : appended;

  return { messages: trimmed, validation, message };
}

export function clearConversation(): ChatMessage[] {
  return [];
}
