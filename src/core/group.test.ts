import { describe, expect, it } from "vitest";

import { groupSpan, loopedGroup } from "./group";

const fragment = (id: string, start: number, end: number) => ({ id, start, end, comment: "" });
const LIST = [fragment("a", 0, 5), fragment("b", 5, 10), fragment("c", 10, 20)];

describe("groupSpan", () => {
  it("spans from one fragment to the other, whichever was chosen first", () => {
    const span = { start: 0, end: 10, ids: ["a", "b"] };
    expect(groupSpan(LIST, { anchorId: "a", targetId: "b" })).toEqual(span);
    expect(groupSpan(LIST, { anchorId: "b", targetId: "a" })).toEqual(span);
  });

  it("takes in everything between them", () => {
    expect(groupSpan(LIST, { anchorId: "a", targetId: "c" })?.ids).toEqual(["a", "b", "c"]);
  });

  it("is no group with one fragment or a missing one", () => {
    expect(groupSpan(LIST, { anchorId: "a", targetId: "a" })).toBeNull();
    expect(groupSpan(LIST, { anchorId: "a", targetId: "gone" })).toBeNull();
  });
});

describe("loopedGroup", () => {
  const ends = { anchorId: "b", targetId: "a" };

  it("names the group while the loop covers it", () => {
    expect(loopedGroup(LIST, ends, 0, 10)).toEqual({ anchorId: "b", ids: ["a", "b"] });
  });

  it("names the one fragment that is looped", () => {
    expect(loopedGroup(LIST, ends, 10, 20)).toEqual({ anchorId: "c", ids: [] });
  });

  it("names nothing for another range or none", () => {
    expect(loopedGroup(LIST, ends, 1, 2)).toEqual({ anchorId: null, ids: [] });
    expect(loopedGroup(LIST, ends, null, 10)).toEqual({ anchorId: null, ids: [] });
  });
});
