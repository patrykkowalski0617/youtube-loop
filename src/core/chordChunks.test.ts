import { describe, expect, it } from "vitest";

import { chordChunks } from "./chordChunks";

describe("chordChunks", () => {
  it.each([1, 1000, 1720, 10_000])(
    "covers %i frames once, with sound around each part",
    (frames) => {
      const chunks = chordChunks(frames);
      let covered = 0;
      for (const { first, end, from, to } of chunks) {
        expect(first).toBe(covered);
        expect(from).toBeLessThanOrEqual(first);
        expect(to).toBeGreaterThanOrEqual(end);
        expect(from === 0 || from < first).toBe(true);
        covered = end;
      }
      expect(covered).toBe(frames);
      expect(chunks[0]?.from).toBe(0);
      expect(chunks.at(-1)?.to).toBe(frames);
    },
  );
});
