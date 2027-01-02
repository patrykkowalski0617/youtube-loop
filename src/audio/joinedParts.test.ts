import { describe, expect, it } from "vitest";

import { chordChunks, NOTE_WIDTH } from "../core";

import { HEAD_WIDTHS } from "./chordProtocol";
import { type HeardChunk, joinedNotes, joinedOdds } from "./joinedParts";

const FRAMES = 4000;

const rows = (from: number, to: number, width: number): Float32Array =>
  Float32Array.from({ length: (to - from) * width }, (_, i) => from + Math.floor(i / width) + 1);

const parts: HeardChunk[] = chordChunks(FRAMES).map((chunk) => ({
  chunk,
  heads: HEAD_WIDTHS.map((width) => rows(chunk.from, chunk.to, width)),
  notes: rows(chunk.from, chunk.to, NOTE_WIDTH),
}));

describe("joined parts", () => {
  it("puts parts together without their borders, in any order", () => {
    expect(parts.length).toBeGreaterThan(1);
    expect(joinedNotes(FRAMES, [...parts].reverse())).toEqual(rows(0, FRAMES, NOTE_WIDTH));
  });

  it("joins every head of the model as logarithms", () => {
    const { frames, heads } = joinedOdds(FRAMES, parts);
    expect(frames).toBe(FRAMES);
    expect(heads.map(({ width }) => width)).toEqual(HEAD_WIDTHS);
    for (const { width, logs } of heads) expect(logs[99 * width]).toBeCloseTo(Math.log(100));
  });

  it("stays finite where nothing was heard", () => {
    expect(joinedOdds(1, []).heads[0]?.logs.every(Number.isFinite)).toBe(true);
  });
});
