import { describe, expect, it } from "vitest";

import { type ChordChoices } from "@/components/PackageSurface";

import { alsoOffered } from "./alsoOffered";

const choice = (name: string, isLikely = false) =>
  ({ name, isLikely }) as unknown as ChordChoices["alsoUsed"][number];
const offered = (
  used: ReturnType<typeof choice>[],
  likely: ReturnType<typeof choice>[],
  now = "",
) =>
  alsoOffered({ alsoUsed: used, alsoLikely: likely } as unknown as ChordChoices, now).map(
    ({ name }) => name,
  );

describe("alsoOffered", () => {
  it("offers at most four, the likely ones first, in their own order", () => {
    const used = [choice("a"), choice("b"), choice("c", true), choice("d")];
    expect(offered(used, [choice("e", true), choice("f", true)])).toEqual(["a", "c", "e", "f"]);
  });

  it("always offers the chord that is there now", () => {
    const likely = ["a", "b", "c", "d"].map((name) => choice(name, true));
    expect(offered([choice("now")], likely, "now")).toContain("now");
  });
});
