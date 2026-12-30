import { describe, expect, it } from "vitest";

import { defaultGlobalSettings, defaultVideoSettings } from "@/core";

import { panelFieldValues } from "./panelFields";

describe("panelFieldValues", () => {
  it("leaves unmarked times empty and writes the rest as plain numbers", () => {
    const settings = { ...defaultVideoSettings(), constEnabled: true, constSpeed: 0.75 };
    const global = { ...defaultGlobalSettings(), tail: 2 };
    expect(panelFieldValues(settings, global)).toEqual({
      start: "",
      end: "",
      tail: "2",
      constSpeed: "0.75",
      speedStart: String(settings.speedStart),
      speedTarget: String(settings.speedTarget),
      speedStep: String(settings.speedStep),
    });
  });

  it("writes marked times as a clock with hundredths", () => {
    const settings = { ...defaultVideoSettings(), start: 64.5, end: 80.25 };
    const values = panelFieldValues(settings, defaultGlobalSettings());
    expect(values.start).toBe("1:04.50");
    expect(values.end).toBe("1:20.25");
  });
});
