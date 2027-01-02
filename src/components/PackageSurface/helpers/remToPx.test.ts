import { describe, expect, it } from "vitest";

import { remToPx } from "./remToPx";

const converted = (value: string, type = "decl"): string => {
  const node = { type, value };
  remToPx(node);
  return node.value;
};

describe("remToPx", () => {
  it("turns every rem into pixels and leaves other units", () => {
    expect(converted("1.5rem 2px .25rem 10%")).toBe("24px 2px 4px 10%");
  });

  it("touches only declarations", () => {
    expect(converted("1rem", "comment")).toBe("1rem");
  });
});
