import { describe, expect, it } from "vitest";

import {
  classifyShortcutTarget,
  resolveTranslatorShortcut,
  type ShortcutContext,
} from "../shortcuts";

const base: ShortcutContext = {
  cameraActive: true,
  fullscreen: false,
  targetKind: "neutral",
  modifier: false,
  repeat: false,
};

describe("resolveTranslatorShortcut", () => {
  it("maps the documented shortcuts when focus is on the page", () => {
    expect(resolveTranslatorShortcut(" ", base)).toBe("space");
    expect(resolveTranslatorShortcut("Spacebar", base)).toBe("space");
    expect(resolveTranslatorShortcut("Backspace", base)).toBe("backspace");
    expect(resolveTranslatorShortcut("c", base)).toBe("copy");
    expect(resolveTranslatorShortcut("C", base)).toBe("copy");
    expect(resolveTranslatorShortcut("Escape", base)).toBe("escape");
  });

  it("ignores shortcuts when typing, with modifiers, or on key repeat", () => {
    expect(resolveTranslatorShortcut(" ", { ...base, targetKind: "editable" })).toBeNull();
    expect(resolveTranslatorShortcut("Escape", { ...base, targetKind: "editable" })).toBeNull();
    expect(resolveTranslatorShortcut("c", { ...base, modifier: true })).toBeNull();
    expect(resolveTranslatorShortcut(" ", { ...base, repeat: true })).toBeNull();
  });

  it("keeps only Escape on interactive controls so buttons still activate normally", () => {
    const onControl = { ...base, targetKind: "interactive" as const };
    expect(resolveTranslatorShortcut(" ", onControl)).toBeNull();
    expect(resolveTranslatorShortcut("Backspace", onControl)).toBeNull();
    expect(resolveTranslatorShortcut("c", onControl)).toBeNull();
    expect(resolveTranslatorShortcut("Escape", onControl)).toBe("escape");
  });

  it("exits fullscreen first on Escape and only stops an active camera otherwise", () => {
    expect(resolveTranslatorShortcut("Escape", { ...base, fullscreen: true })).toBe(
      "exit-fullscreen",
    );
    expect(
      resolveTranslatorShortcut("Escape", { ...base, fullscreen: true, targetKind: "interactive" }),
    ).toBe("exit-fullscreen");
    expect(resolveTranslatorShortcut("Escape", { ...base, cameraActive: false })).toBeNull();
  });

  it("returns null for unrelated keys", () => {
    expect(resolveTranslatorShortcut("a", base)).toBeNull();
    expect(resolveTranslatorShortcut("Enter", base)).toBeNull();
  });
});

describe("classifyShortcutTarget", () => {
  it("treats form fields and contenteditable as editable", () => {
    expect(classifyShortcutTarget({ tagName: "INPUT", isContentEditable: false, role: null })).toBe(
      "editable",
    );
    expect(
      classifyShortcutTarget({ tagName: "textarea", isContentEditable: false, role: null }),
    ).toBe("editable");
    expect(classifyShortcutTarget({ tagName: "div", isContentEditable: true, role: null })).toBe(
      "editable",
    );
  });

  it("treats buttons, links, and interactive roles as interactive", () => {
    expect(
      classifyShortcutTarget({ tagName: "BUTTON", isContentEditable: false, role: null }),
    ).toBe("interactive");
    expect(classifyShortcutTarget({ tagName: "A", isContentEditable: false, role: null })).toBe(
      "interactive",
    );
    expect(
      classifyShortcutTarget({ tagName: "DIV", isContentEditable: false, role: "button" }),
    ).toBe("interactive");
  });

  it("treats the page body and missing targets as neutral", () => {
    expect(classifyShortcutTarget({ tagName: "BODY", isContentEditable: false, role: null })).toBe(
      "neutral",
    );
    expect(classifyShortcutTarget(null)).toBe("neutral");
  });
});
