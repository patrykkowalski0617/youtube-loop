import { type AudioTrack, matches, uint, uniqueByTime } from "./streamBytes";

export const EBML_HEADER = [0x1a, 0x45, 0xdf, 0xa3];
const CLUSTER_ID = [0x1f, 0x43, 0xb6, 0x75];
const TIMECODE_ID = 0xe7;
const TIMECODE_MAX_BYTES = 8;
const TIMECODE_SCALE_ID = [0x2a, 0xd7, 0xb1];
const DURATION_ID = [0x44, 0x89];
const FLOAT_BYTES = 4;
const DOUBLE_BYTES = 8;
const DEFAULT_TIMECODE_SCALE = 1_000_000;
const NANOSECONDS = 1e9;
const HEADER_SEARCH_BYTES = 4096;

interface Vint {
  value: number;
  length: number;
}

function vint(bytes: Uint8Array, at: number): Vint | null {
  const first = bytes[at] ?? 0;
  if (!first) return null;
  const length = Math.clz32(first) - 23;
  let value = first & (0xff >> length);
  for (let i = 1; i < length; i++) value = value * 256 + (bytes[at + i] ?? 0);
  return { value, length };
}

interface Cluster {
  start: number;
  declaredEnd: number;
  ticks: number;
}

function clusterAt(bytes: Uint8Array, start: number): Cluster | null {
  const size = vint(bytes, start + CLUSTER_ID.length);
  if (!size) return null;
  const body = start + CLUSTER_ID.length + size.length;
  if (bytes[body] !== TIMECODE_ID) return null;
  const width = vint(bytes, body + 1);
  if (!width || width.value > TIMECODE_MAX_BYTES) return null;
  return {
    start,
    declaredEnd: body + size.value,
    ticks: uint(bytes, body + 1 + width.length, width.value),
  };
}

function timecodeScale(head: Uint8Array): number {
  for (let at = 0; at < head.length; at++) {
    if (!matches(head, at, TIMECODE_SCALE_ID)) continue;
    const size = vint(head, at + TIMECODE_SCALE_ID.length);
    if (size) return uint(head, at + TIMECODE_SCALE_ID.length + size.length, size.value);
  }
  return DEFAULT_TIMECODE_SCALE;
}

export function declaredSeconds(part: Uint8Array): number | null {
  const limit = Math.min(part.length, HEADER_SEARCH_BYTES);
  for (let at = 0; at < limit; at++) {
    if (!matches(part, at, DURATION_ID)) continue;
    const size = vint(part, at + DURATION_ID.length);
    if (size?.value !== FLOAT_BYTES && size?.value !== DOUBLE_BYTES) continue;
    const from = part.byteOffset + at + DURATION_ID.length + size.length;
    const view = new DataView(part.buffer, from, size.value);
    const ticks = size.value === FLOAT_BYTES ? view.getFloat32(0) : view.getFloat64(0);
    return (ticks * timecodeScale(part.subarray(0, limit))) / NANOSECONDS;
  }
  return null;
}

export function webmTrack(stream: Uint8Array): AudioTrack | null {
  const clusters: Cluster[] = [];
  const headers: number[] = [];
  for (let at = 0; at < stream.length; at++) {
    if (matches(stream, at, EBML_HEADER)) headers.push(at);
    if (!matches(stream, at, CLUSTER_ID)) continue;
    const cluster = clusterAt(stream, at);
    if (cluster) clusters.push(cluster);
  }
  const first = clusters[0];
  if (!first) return null;
  const head = stream.subarray(0, first.start);
  const seconds = timecodeScale(head) / NANOSECONDS;
  const segments = clusters.map((cluster, i) => {
    const next = Math.min(
      clusters[i + 1]?.start ?? stream.length,
      headers.find((h) => h > cluster.start) ?? stream.length,
    );
    const end = Math.min(cluster.declaredEnd, next);
    return { time: cluster.ticks * seconds, bytes: stream.subarray(cluster.start, end) };
  });
  return { head, segments: uniqueByTime(segments) };
}
