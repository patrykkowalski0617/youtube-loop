import { describe, expect, it } from "vitest";

import { FRAGMENT_COMMENT_MAX } from "./constants";
import { SAVED_NOTES_LIMIT } from "./constants";
import {
  fragmentNotes,
  isDraftFragment,
  isSameRange,
  normalizeComment,
  normalizeFragments,
  type NoteSummary,
  withDraftFragment,
  withFragment,
  withFragmentComment,
  withMergedFragments,
  withoutFragment,
} from "./fragments";

describe("isSameRange", () => {
  it("treats times within 5 ms as equal", () => {
    expect(isSameRange({ start: 1, end: 2 }, 1.004, 2)).toBe(true);
    expect(isSameRange({ start: 1, end: 2 }, 1.01, 2)).toBe(false);
    expect(isSameRange({ start: 1, end: 2 }, 1, 3)).toBe(false);
  });
});

describe("normalizeFragments", () => {
  it("drops malformed entries, fills ids and sorts by start then end", () => {
    const out = normalizeFragments([
      { id: "b", start: 5, end: 9 },
      { start: 1, end: 3 },
      { start: "x", end: 3 },
      null,
      { id: "a", start: 5, end: 7 },
    ]);
    expect(out.every((f) => f.comment === "")).toBe(true);
    expect(out.map((f) => [f.start, f.end])).toEqual([
      [1, 3],
      [5, 7],
      [5, 9],
    ]);
    expect(out[0]?.id).toMatch(/^f[0-9a-z]+$/);
    expect(out[1]?.id).toBe("a");
    expect(normalizeFragments([{ start: 1, end: 2 }])[0]?.id).not.toBe(out[0]?.id);
  });

  it("returns an empty list for non-arrays", () => {
    expect(normalizeFragments(undefined)).toEqual([]);
    expect(normalizeFragments("nope")).toEqual([]);
  });
});

describe("withFragment", () => {
  it("adds a new range in sorted position", () => {
    const list = normalizeFragments([{ id: "a", start: 10, end: 20 }]);
    const out = withFragment(list, 1, 2);
    expect(out.map((f) => f.start)).toEqual([1, 10]);
  });

  it("does not add a duplicate range", () => {
    const list = normalizeFragments([{ id: "a", start: 10, end: 20 }]);
    expect(withFragment(list, 10.001, 20)).toBe(list);
  });
});

describe("withoutFragment", () => {
  it("removes by id", () => {
    const list = normalizeFragments([
      { id: "a", start: 1, end: 2 },
      { id: "b", start: 3, end: 4 },
    ]);
    expect(withoutFragment(list, "a").map((f) => f.id)).toEqual(["b"]);
  });
});

describe("normalizeComment", () => {
  it("trims whitespace and rejects non-strings", () => {
    expect(normalizeComment("  bend on the b string  ")).toBe("bend on the b string");
    expect(normalizeComment(undefined)).toBe("");
    expect(normalizeComment(42)).toBe("");
  });

  it("caps the length so one note cannot bloat the stored video", () => {
    expect(normalizeComment("x".repeat(FRAGMENT_COMMENT_MAX + 50))).toHaveLength(
      FRAGMENT_COMMENT_MAX,
    );
  });
});

describe("withFragmentComment", () => {
  const list = normalizeFragments([
    { id: "a", start: 1, end: 2 },
    { id: "b", start: 3, end: 4 },
  ]);

  it("writes the note onto the named fragment only", () => {
    const out = withFragmentComment(list, "b", "slide up");
    expect(out.map((f) => f.comment)).toEqual(["", "slide up"]);
  });

  it("normalises what it stores", () => {
    expect(withFragmentComment(list, "a", "  spaced  ")[0]?.comment).toBe("spaced");
  });

  it("clears the note when given an empty string", () => {
    const noted = withFragmentComment(list, "a", "note");
    expect(withFragmentComment(noted, "a", "   ")[0]?.comment).toBe("");
  });

  it("leaves the list alone for an unknown id", () => {
    expect(withFragmentComment(list, "missing", "x")).toEqual(list);
  });
});

describe("fragmentNotes", () => {
  const withNotes = (...comments: string[]): unknown =>
    comments.map((comment, i) => ({ id: `f${i}`, start: i, end: i + 0.5, comment }));
  const written = (summary: NoteSummary): { comments: string[]; hidden: number } => ({
    comments: summary.notes.map((f) => f.comment),
    hidden: summary.hidden,
  });

  it("lists the notes people wrote and skips the fragments without one", () => {
    expect(written(fragmentNotes(withNotes("bend", "", "slide"), SAVED_NOTES_LIMIT))).toEqual({
      comments: ["bend", "slide"],
      hidden: 0,
    });
  });

  it("keeps the whole fragment behind each note", () => {
    expect(fragmentNotes(withNotes("", "bend"), SAVED_NOTES_LIMIT).notes).toEqual([
      { id: "f1", start: 1, end: 1.5, comment: "bend" },
    ]);
  });

  it("caps the list and counts what it left out", () => {
    const many = withNotes("a", "b", "c", "d", "e", "f");
    expect(written(fragmentNotes(many, SAVED_NOTES_LIMIT))).toEqual({
      comments: ["a", "b", "c", "d"],
      hidden: 2,
    });
  });

  it("returns nothing for a video with no notes at all", () => {
    expect(fragmentNotes(withNotes("", ""), SAVED_NOTES_LIMIT)).toEqual({ notes: [], hidden: 0 });
    expect(fragmentNotes(undefined, SAVED_NOTES_LIMIT)).toEqual({ notes: [], hidden: 0 });
  });

  it("reads notes off fragments stored before the field existed", () => {
    expect(fragmentNotes([{ id: "old", start: 1, end: 2 }], SAVED_NOTES_LIMIT).notes).toEqual([]);
  });
});

describe("withoutFragment identity", () => {
  it("returns the same list when the id is unknown", () => {
    const list = normalizeFragments([{ id: "a", start: 1, end: 2 }]);
    expect(withoutFragment(list, "missing")).toBe(list);
  });
});

describe("withFragmentComment identity", () => {
  it("returns the same list when the note does not change", () => {
    const list = normalizeFragments([{ id: "a", start: 1, end: 2, comment: "same" }]);
    expect(withFragmentComment(list, "a", "same")).toBe(list);
    expect(withFragmentComment(list, "a", "  same  ")).toBe(list);
  });
});

describe("withMergedFragments", () => {
  const list = normalizeFragments([
    { id: "a", start: 10, end: 20, comment: "keep?" },
    { id: "b", start: 5, end: 12, comment: "drop" },
    { id: "c", start: 30, end: 40 },
    { id: "d", start: 15, end: 50 },
  ]);

  it("replaces the chosen fragments with one from the earliest start to the latest end", () => {
    const merged = withMergedFragments(list, ["a", "b"]);
    expect(merged.map((f) => [f.start, f.end])).toEqual([
      [5, 20],
      [15, 50],
      [30, 40],
    ]);
  });

  it("drops the notes of the merged fragments", () => {
    const merged = withMergedFragments(list, ["a", "b"]);
    expect(merged.find((f) => f.start === 5)?.comment).toBe("");
  });

  it("leaves the fragments that were not chosen untouched", () => {
    const merged = withMergedFragments(list, ["a", "b"]);
    expect(merged.some((f) => f.id === "c")).toBe(true);
    expect(merged.some((f) => f.id === "d")).toBe(true);
  });

  it("does nothing for fewer than two fragments", () => {
    expect(withMergedFragments(list, ["a"])).toBe(list);
    expect(withMergedFragments(list, [])).toBe(list);
    expect(withMergedFragments(list, ["a", "missing"])).toBe(list);
  });

  it("does not duplicate a range that already exists outside the selection", () => {
    const twin = normalizeFragments([
      { id: "a", start: 1, end: 2 },
      { id: "b", start: 3, end: 4 },
      { id: "c", start: 1, end: 4 },
    ]);
    expect(withMergedFragments(twin, ["a", "b"]).map((f) => f.id)).toEqual(["c"]);
  });
});

describe("withDraftFragment", () => {
  const saved = normalizeFragments([
    { id: "a", start: 1, end: 2 },
    { id: "b", start: 5, end: 8 },
  ]);

  it("puts an unsaved range among the saved ones in time order", () => {
    const shown = withDraftFragment(saved, 3, 4);
    expect(shown.map((f) => [f.start, f.end])).toEqual([
      [1, 2],
      [3, 4],
      [5, 8],
    ]);
    expect(shown.map(isDraftFragment)).toEqual([false, true, false]);
  });

  it("adds nothing for a range that is already saved", () => {
    expect(withDraftFragment(saved, 5, 8)).toBe(saved);
  });

  it("adds nothing for a range that is missing a mark or does not run forwards", () => {
    expect(withDraftFragment(saved, null, 4)).toBe(saved);
    expect(withDraftFragment(saved, 3, null)).toBe(saved);
    expect(withDraftFragment(saved, 4, 4)).toBe(saved);
    expect(withDraftFragment(saved, 4, 3)).toBe(saved);
  });
});
