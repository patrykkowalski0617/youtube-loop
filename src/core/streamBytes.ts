export interface AudioSegment {
  time: number;
  bytes: Uint8Array;
}

export interface AudioTrack {
  head: Uint8Array;
  segments: AudioSegment[];
}

export const matches = (bytes: Uint8Array, at: number, pattern: readonly number[]): boolean =>
  pattern.every((value, i) => bytes[at + i] === value);

export function uint(bytes: Uint8Array, at: number, length: number): number {
  let value = 0;
  for (let i = 0; i < length; i++) value = value * 256 + (bytes[at + i] ?? 0);
  return value;
}

export function uniqueByTime(segments: AudioSegment[]): AudioSegment[] {
  const longest = new Map<number, AudioSegment>();
  for (const segment of segments) {
    const known = longest.get(segment.time);
    if (!known || known.bytes.length < segment.bytes.length) longest.set(segment.time, segment);
  }
  return [...longest.values()].sort((a, b) => a.time - b.time);
}
