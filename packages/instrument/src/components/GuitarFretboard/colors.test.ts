import { describe, expect, it } from "vitest";

import { guitarColor } from "./colors";

const leaves = (node: object): string[] =>
  (Object.values(node) as (string | object)[]).flatMap((value) =>
    typeof value === "string" ? [value] : leaves(value),
  );

const FALLBACK = /^var\(--fretboard-[a-z-]+, (.+)\)$/;

describe("guitarColor", () => {
  it("lets a project override every colour through a variable", () => {
    for (const value of leaves(guitarColor)) {
      expect(value).toMatch(FALLBACK);
    }
  });

  it("falls back to its own colours, not to the app's tokens", () => {
    for (const value of leaves(guitarColor)) {
      expect(FALLBACK.exec(value)?.[1]).not.toContain("var(");
    }
  });
});
