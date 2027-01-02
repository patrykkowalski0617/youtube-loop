import { type ChordChunk, type ChordOdds, NOTE_WIDTH } from "../core";

import { HEAD_WIDTHS } from "./chordProtocol";

const SMALLEST_ODDS = 1e-9;

export interface HeardPart {
  heads: Float32Array[];
  notes: Float32Array;
}

export interface HeardChunk extends HeardPart {
  chunk: ChordChunk;
}

function joined(
  frames: number,
  width: number,
  parts: HeardChunk[],
  valuesOf: (part: HeardPart) => Float32Array | undefined,
): Float32Array {
  const whole = new Float32Array(width * frames);
  for (const part of parts) {
    const { first, end, from } = part.chunk;
    const own = valuesOf(part)?.subarray((first - from) * width, (end - from) * width);
    if (own) whole.set(own, first * width);
  }
  return whole;
}

export const joinedNotes = (frames: number, parts: HeardChunk[]): Float32Array =>
  joined(frames, NOTE_WIDTH, parts, ({ notes }) => notes);

export function joinedOdds(frames: number, parts: HeardChunk[]): ChordOdds {
  const heads = HEAD_WIDTHS.map((width, index) => {
    const odds = joined(frames, width, parts, (part) => part.heads[index]);
    return { width, logs: odds.map((value) => Math.log(value + SMALLEST_ODDS)) };
  });
  return { frames, heads };
}
