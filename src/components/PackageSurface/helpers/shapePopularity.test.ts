import { describe, expect, it } from "vitest";

import { popularityOf } from "./shapePopularity";

describe("popularityOf", () => {
  it("puts the pentatonics first and a shape nobody ranked last", () => {
    expect(popularityOf("minor_pent")).toBeGreaterThan(popularityOf("major_pent"));
    expect(popularityOf("major_pent")).toBeGreaterThan(popularityOf("ionian"));
    expect(popularityOf("m_M7")).toBeGreaterThan(popularityOf("M_triad" as never));
  });
});
