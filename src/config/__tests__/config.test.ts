import { describe, expect, it } from "vitest";

import { siteConfig } from "@/config/site";
import {
  defaultSignSystem,
  getSignSystemPaths,
  selectableSignSystems,
  shouldShowSignSystemPicker,
  signSystems,
} from "@/config/sign-systems";
import { translatorConfig } from "@/config/translator.config";

describe("translatorConfig", () => {
  it("keeps the translator parameters from PRD Lampiran A", () => {
    expect(translatorConfig.landmarker).toEqual({
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
      runningMode: "VIDEO",
    });
    expect(translatorConfig.maxInferenceFps).toBe(30);
    expect(translatorConfig.smoothingWindow).toBe(7);
    expect(translatorConfig.minConfidence).toBe(0.85);
    expect(translatorConfig.stableMs).toBe(600);
    expect(translatorConfig.repeatHoldMs).toBe(1200);
    expect(translatorConfig.noHandSpaceMs).toBe(1500);
    expect(translatorConfig.lowLightLuminance).toBe(0.18);
    expect(translatorConfig.presets).toEqual({
      rendah: { minConfidence: 0.92, stableMs: 800 },
      sedang: { minConfidence: 0.85, stableMs: 600 },
      tinggi: { minConfidence: 0.75, stableMs: 400 },
    });
  });

  it("uses the configured sign system instead of a scattered literal", () => {
    expect(translatorConfig.signSystem).toBe(defaultSignSystem);
    expect(siteConfig.signSystem).toBe(defaultSignSystem);
  });
});

describe("sign systems", () => {
  it("only exposes BISINDO as active for v1", () => {
    expect(defaultSignSystem).toBe("bisindo");
    expect(selectableSignSystems).toEqual([{ id: "bisindo", label: "BISINDO" }]);
    expect(shouldShowSignSystemPicker).toBe(false);
  });

  it("keeps sign system metadata in one configuration source", () => {
    expect(signSystems.map((system) => system.id)).toEqual(["bisindo"]);
    expect(signSystems.every((system) => system.label.length > 0)).toBe(true);
    expect(signSystems.filter((system) => system.status === "active")).toHaveLength(1);
  });

  it("separates dataset, classifier, and sign asset paths by sign system", () => {
    expect(getSignSystemPaths("bisindo")).toEqual({
      dataset: "ml/datasets/bisindo",
      classifier: "/models/bisindo/classifier",
      signs: "/signs/bisindo",
    });
  });
});
