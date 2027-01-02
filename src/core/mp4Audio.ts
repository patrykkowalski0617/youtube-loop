import { type AudioTrack, matches, uint, uniqueByTime } from "./streamBytes";

const MP4_FILE_TYPE = [0x66, 0x74, 0x79, 0x70];
const MP4_BOX_HEADER = 8;

export const startsMp4 = (bytes: Uint8Array, at: number): boolean =>
  matches(bytes, at + 4, MP4_FILE_TYPE);

const boxType = (bytes: Uint8Array, at: number): string =>
  String.fromCharCode(...bytes.subarray(at + 4, at + MP4_BOX_HEADER));

function findBox(bytes: Uint8Array, type: string, from = 0, to = bytes.length): number {
  const code = Array.from(type, (c) => c.charCodeAt(0));
  for (let at = from + 4; at + 4 <= to; at++) if (matches(bytes, at, code)) return at - 4;
  return -1;
}

const versioned = (bytes: Uint8Array, box: number, short: number, long: number): number =>
  box + MP4_BOX_HEADER + (bytes[box + MP4_BOX_HEADER] === 1 ? long : short);

export function mp4Track(stream: Uint8Array): AudioTrack | null {
  const fragments: number[] = [];
  for (let at = findBox(stream, "moof"); at >= 0; at = findBox(stream, "moof", at + 5))
    if (boxType(stream, at + MP4_BOX_HEADER) === "mfhd") fragments.push(at);
  const first = fragments[0];
  if (first === undefined) return null;
  const head = stream.subarray(0, first);
  const header = findBox(head, "mdhd");
  if (header < 0) return null;
  const scale = uint(head, versioned(head, header, 12, 20), 4);
  const segments = fragments.map((start, i) => {
    const end = fragments[i + 1] ?? stream.length;
    const decode = findBox(stream, "tfdt", start, end);
    const width = stream[decode + MP4_BOX_HEADER] === 1 ? 8 : 4;
    const ticks = decode < 0 ? 0 : uint(stream, decode + MP4_BOX_HEADER + 4, width);
    const media = start + uint(stream, start, 4);
    const whole = Math.min(end, media + uint(stream, media, 4));
    return { time: ticks / scale, bytes: stream.subarray(start, whole) };
  });
  return { head, segments: uniqueByTime(segments) };
}
