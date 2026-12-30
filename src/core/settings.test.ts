import { describe, expect, it } from "vitest";

import {
  defaultGlobalSettings,
  defaultVideoSettings,
  normalizeGlobalSettings,
  normalizeVideoSettings,
  pickVideoSettings,
} from "./settings";

describe("normalizeVideoSettings", () => {
  it("returns defaults for missing or malformed input", () => {
    expect(normalizeVideoSettings(undefined)).toEqual(defaultVideoSettings());
    expect(normalizeVideoSettings("x")).toEqual(defaultVideoSettings());
  });

  it("keeps valid fields and falls back per field", () => {
    const out = normalizeVideoSettings({
      start: 5,
      end: "10",
      enabled: true,
      constSpeed: Number.NaN,
      speedStart: 0.5,
      fragments: [{ start: 1, end: 2 }],
    });
    expect(out.start).toBe(5);
    expect(out.end).toBeNull();
    expect(out.enabled).toBe(true);
    expect(out.constSpeed).toBe(1);
    expect(out.speedStart).toBe(0.5);
    expect(out.fragments).toHaveLength(1);
  });
});

describe("normalizeGlobalSettings", () => {
  it("returns defaults for missing input and keeps valid fields", () => {
    expect(normalizeGlobalSettings(null)).toEqual(defaultGlobalSettings());
    expect(normalizeGlobalSettings({ tail: 2 })).toEqual({ ...defaultGlobalSettings(), tail: 2 });
  });

  it("carries the panel spot saved by earlier versions over to the fragments window", () => {
    expect(normalizeGlobalSettings({ panelX: 640, panelY: -12 }).windows.fragments.spot).toEqual({
      x: 1,
      y: 0,
    });
  });
});

describe("normalizeGlobalSettings language", () => {
  it("keeps a stored language tag", () => {
    expect(normalizeGlobalSettings({ lang: "pl" }).lang).toBe("pl");
  });

  it("leaves the language unset when nothing usable is stored", () => {
    expect(normalizeGlobalSettings({ lang: 7 }).lang).toBeNull();
    expect(normalizeGlobalSettings({}).lang).toBeNull();
  });
});

describe("pickVideoSettings", () => {
  it("drops fields that are not part of the per-video settings", () => {
    const out = pickVideoSettings({ ...defaultVideoSettings(), videoId: "x" } as never);
    expect(out).not.toHaveProperty("videoId");
    expect(out).toEqual(defaultVideoSettings());
  });
});
