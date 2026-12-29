import type { CommitEvent } from "./commit-engine";

/**
 * Menambahkan satu spasi manual tanpa spasi di awal atau spasi ganda di akhir.
 */
export function appendManualSpace(text: string): string {
  if (text.length === 0 || text.endsWith(" ")) {
    return text;
  }
  return `${text} `;
}

/**
 * Menghapus satu karakter terakhir (aman untuk karakter di luar BMP).
 */
export function removeLastCharacter(text: string): string {
  const characters = Array.from(text);
  if (characters.length === 0) {
    return text;
  }
  characters.pop();
  return characters.join("");
}

export function appendCommitEvents(text: string, events: readonly CommitEvent[]): string {
  if (events.length === 0) {
    return text;
  }
  return text + events.map((event) => event.value).join("");
}

export interface AnnouncementTemplates {
  announcedLetter: string;
  announcedSpace: string;
}

/**
 * Menyusun teks pengumuman pembaca layar untuk event commit terakhir.
 */
export function describeCommitEvent(
  event: Pick<CommitEvent, "type" | "value">,
  templates: AnnouncementTemplates,
): string {
  if (event.type === "space") {
    return templates.announcedSpace;
  }
  return templates.announcedLetter.replace("{letter}", event.value);
}
