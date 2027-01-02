import { describe, expect, it } from "vitest";

import { CHUNK_FRAMES, chunkOf, chunkStarts, stitchChunk } from "./modelChunks";

const WIDTH = 2;

describe("modelChunks", () => {
  it.each([10, 1487, 1488, 1489, 1500, 4000])(
    "cuts and joins %i frames without a seam",
    (frames) => {
      const spectrum = Float32Array.from({ length: frames * WIDTH }, (_, i) => i + 1);
      const joined = new Float32Array(frames);
      for (const start of chunkStarts(frames)) {
        const chunk = chunkOf(spectrum, start, WIDTH);
        expect(chunk).toHaveLength(CHUNK_FRAMES * WIDTH);
        const firstOfEach = Float32Array.from(
          { length: CHUNK_FRAMES },
          (_, i) => chunk[i * WIDTH] ?? 0,
        );
        stitchChunk(joined, firstOfEach, start);
      }
      expect(Array.from(joined)).toEqual(Array.from({ length: frames }, (_, i) => i * WIDTH + 1));
    },
  );
});
