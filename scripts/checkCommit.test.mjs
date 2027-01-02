import { describe, expect, it } from "vitest";

import { commitProblems, isNewer } from "./checkCommit.mjs";

describe("isNewer", () => {
  it("compares versions as numbers", () => {
    expect(isNewer("3.10.0", "3.9.9")).toBe(true);
    expect(isNewer("3.9.9", "3.10.0")).toBe(false);
    expect(isNewer("3.9.9", "3.9.9")).toBe(false);
  });
});

describe("commitProblems", () => {
  it("accepts a subject that names the staged, newer version", () => {
    expect(commitProblems("Fix it (v1.0.1)\n\nWhy.", "1.0.1", "1.0.0")).toEqual([]);
  });

  it.each([
    ["Fix it", "1.0.1"],
    ["Fix it (v1.0.2)", "1.0.1"],
    ["Fix it (v1.0.0)", "1.0.0"],
    ["Fix it (v1.0.1)\n\nCo-Authored-By: Someone <a@b.c>", "1.0.1"],
  ])("refuses %j with version %s staged", (message, staged) => {
    expect(commitProblems(message, staged, "1.0.0")).toHaveLength(1);
  });

  it("asks no version of a merge, but still no attribution", () => {
    expect(commitProblems("Merge branch 'x'", "1.0.0", null)).toEqual([]);
    expect(commitProblems("Merge\n\nCo-authored-by: X", "1.0.0", null)).toHaveLength(1);
  });
});
