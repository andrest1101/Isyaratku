export type TranslatorShortcut = "space" | "backspace" | "escape" | "copy" | "exit-fullscreen";

export type ShortcutTargetKind = "editable" | "interactive" | "neutral";

export interface ShortcutTargetInfo {
  tagName: string | null;
  isContentEditable: boolean;
  role: string | null;
}

const INTERACTIVE_TAGS = new Set(["BUTTON", "A", "SELECT", "SUMMARY", "INPUT", "TEXTAREA"]);
const EDITABLE_TAGS = new Set(["INPUT", "TEXTAREA", "SELECT"]);
const INTERACTIVE_ROLES = new Set([
  "button",
  "link",
  "checkbox",
  "radio",
  "switch",
  "menuitem",
  "option",
  "tab",
  "combobox",
  "slider",
  "spinbutton",
]);

/**
 * Menentukan apakah fokus keyboard sedang berada di kontrol yang memakai
 * Spasi/Enter/C sendiri (tombol, tautan, input) atau di area netral halaman.
 */
export function classifyShortcutTarget(target: ShortcutTargetInfo | null): ShortcutTargetKind {
  if (!target) {
    return "neutral";
  }

  const tag = target.tagName?.toUpperCase() ?? null;
  const role = target.role?.toLowerCase() ?? null;

  if (target.isContentEditable || (tag !== null && EDITABLE_TAGS.has(tag))) {
    return "editable";
  }
  if (
    (tag !== null && INTERACTIVE_TAGS.has(tag)) ||
    (role !== null && INTERACTIVE_ROLES.has(role))
  ) {
    return "interactive";
  }
  return "neutral";
}

export interface ShortcutContext {
  cameraActive: boolean;
  fullscreen: boolean;
  targetKind: ShortcutTargetKind;
  modifier: boolean;
  repeat: boolean;
}

/**
 * Pintasan keyboard Translator sesuai UIUX.md bagian 8. Saat fokus berada di
 * input/select/contenteditable semua pintasan diabaikan. Saat fokus berada di
 * tombol/tautan, hanya Escape yang tetap bekerja agar tombol tetap bisa
 * diaktifkan dengan Spasi/Enter. Tombol modifier dan key repeat diabaikan
 * (mis. Ctrl+C menyalin teks yang dipilih).
 */
export function resolveTranslatorShortcut(
  key: string,
  context: ShortcutContext,
): TranslatorShortcut | null {
  if (context.targetKind === "editable" || context.modifier || context.repeat) {
    return null;
  }

  if (key === "Escape") {
    if (context.fullscreen) {
      return "exit-fullscreen";
    }
    return context.cameraActive ? "escape" : null;
  }

  if (context.targetKind === "interactive") {
    return null;
  }

  if (key === " " || key === "Spacebar") {
    return "space";
  }

  if (key === "Backspace") {
    return "backspace";
  }

  if (key.length === 1 && key.toLowerCase() === "c") {
    return "copy";
  }

  return null;
}
