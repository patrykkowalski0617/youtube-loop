import { describe, expect, it } from "vitest";

import { judgeAdvisories } from "./checkAdvisories.mjs";

const advisory = { severity: "high", title: "Hole", url: "https://example.com/1" };
const found = {
  parser: { via: [advisory] },
  builder: { via: ["parser"] },
};

describe("judgeAdvisories", () => {
  it("names the package that has the hole, not the ones that use it", () => {
    expect(judgeAdvisories(found, []).open).toEqual(["parser (high) Hole https://example.com/1"]);
  });

  it("lets an accepted package through for as long as it needs to be accepted", () => {
    expect(judgeAdvisories(found, ["parser"])).toEqual({ open: [], settled: [] });
    expect(judgeAdvisories({}, ["parser"])).toEqual({ open: [], settled: ["parser"] });
  });
});
