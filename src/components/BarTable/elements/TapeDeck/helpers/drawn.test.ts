import { expect, it } from "vitest";

import { drawn } from "./drawn";

it("keeps two decimals of a drawn measure", () => {
  expect(drawn(12.3456)).toBe(12.35);
  expect(drawn(-4)).toBe(-4);
});
