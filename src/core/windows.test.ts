import { describe, expect, it } from "vitest";

import {
  defaultWindows,
  lowered,
  normalizeWindowIds,
  normalizeWindows,
  toggledView,
} from "./windows";

describe("normalizeWindows", () => {
  it("restores stored windows and fills in the missing ones", () => {
    const windows = normalizeWindows({ piano: { mode: "open", spot: { x: 0.2, y: 0.4 } } }, null);
    expect(windows).toEqual({
      ...defaultWindows(),
      piano: { mode: "open", spot: { x: 0.2, y: 0.4 } },
    });
  });

  it("replaces damaged values with the defaults", () => {
    expect(normalizeWindows({ piano: { mode: "huge", spot: { x: "1" } }, tempo: 5 }, null)).toEqual(
      defaultWindows(),
    );
  });

  it("gives the main window the place stored by the older setting", () => {
    const spot = { x: 0.1, y: 0.9 };
    expect(normalizeWindows(null, spot).fragments.spot).toEqual(spot);
  });
});

describe("normalizeWindowIds", () => {
  it("keeps only known windows", () => {
    expect(normalizeWindowIds(["piano", "other", "tempo"])).toEqual(["piano", "tempo"]);
    expect(normalizeWindowIds("piano")).toEqual([]);
  });
});

describe("lowered", () => {
  it("moves a window to the end", () => {
    expect(lowered(["piano", "fretboard"], "piano")).toEqual(["fretboard", "piano"]);
  });
});

describe("toggledView", () => {
  it("never leaves the view without an instrument", () => {
    expect(toggledView(["piano", "chord"], "piano")).toEqual({
      view: ["fretboard", "chord"],
      open: "fretboard",
      close: "piano",
    });
  });
});
