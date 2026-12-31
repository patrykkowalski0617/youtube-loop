interface AudioSegment {
  time: number;
  bytes: Uint8Array;
}

export interface AudioTrack {
  head: Uint8Array;
  segments: AudioSegment[];
}

const EBML_HEADER = [0x1a, 0x45, 0xdf, 0xa3];
const CLUSTER_ID = [0x1f, 0x43, 0xb6, 0x75];
const TIMECODE_ID = 0xe7;
const TIMECODE_SCALE_ID = [0x2a, 0xd7, 0xb1];
const DURATION_ID = [0x44, 0x89];
const MP4_FILE_TYPE = [0x66, 0x74, 0x79, 0x70];
const DURATION_TOLERANCE_SECONDS = 2;
const FLOAT_BYTES = 4;
const DOUBLE_BYTES = 8;
const DEFAULT_TIMECODE_SCALE = 1_000_000;
const NANOSECONDS = 1e9;
const MP4_BOX_HEADER = 8;
const HEADER_SEARCH_BYTES = 4096;

const matches = (bytes: Uint8Array, at: number, pattern: readonly number[]): boolean =>
  pattern.every((value, i) => bytes[at + i] === value);

function uint(bytes: Uint8Array, at: number, length: number): number {
  let value = 0;
  for (let i = 0; i < length; i++) value = value * 256 + (bytes[at + i] ?? 0);
  return value;
}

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
  if (!width || width.value > MP4_BOX_HEADER) return null;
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

function declaredSeconds(part: Uint8Array): number | null {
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

const startsStream = (bytes: Uint8Array, at: number): boolean =>
  matches(bytes, at, EBML_HEADER) || matches(bytes, at + 4, MP4_FILE_TYPE);

function streamsLasting(bytes: Uint8Array, duration: number): Uint8Array {
  const starts: number[] = [];
  for (let at = 0; at < bytes.length; at++) if (startsStream(bytes, at)) starts.push(at);
  const parts = starts.map((start, i) => bytes.subarray(start, starts[i + 1] ?? bytes.length));
  const wanted = parts.filter((part) => {
    const seconds = declaredSeconds(part);
    return seconds === null || Math.abs(seconds - duration) <= DURATION_TOLERANCE_SECONDS;
  });
  const joined = new Uint8Array(wanted.reduce((sum, part) => sum + part.length, 0));
  let offset = 0;
  for (const part of wanted) {
    joined.set(part, offset);
    offset += part.length;
  }
  return joined;
}

function uniqueByTime(segments: AudioSegment[]): AudioSegment[] {
  const longest = new Map<number, AudioSegment>();
  for (const segment of segments) {
    const known = longest.get(segment.time);
    if (!known || known.bytes.length < segment.bytes.length) longest.set(segment.time, segment);
  }
  return [...longest.values()].sort((a, b) => a.time - b.time);
}

function webmTrack(stream: Uint8Array): AudioTrack | null {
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

const boxType = (bytes: Uint8Array, at: number): string =>
  String.fromCharCode(...bytes.subarray(at + 4, at + MP4_BOX_HEADER));

function findBox(bytes: Uint8Array, type: string, from = 0, to = bytes.length): number {
  const code = Array.from(type, (c) => c.charCodeAt(0));
  for (let at = from + 4; at + 4 <= to; at++) if (matches(bytes, at, code)) return at - 4;
  return -1;
}

const versioned = (bytes: Uint8Array, box: number, short: number, long: number): number =>
  box + MP4_BOX_HEADER + (bytes[box + MP4_BOX_HEADER] === 1 ? long : short);

function mp4Track(stream: Uint8Array): AudioTrack | null {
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

export function audioTrackOf(stream: Uint8Array, duration: number): AudioTrack | null {
  const own = streamsLasting(stream, duration);
  return matches(own, 0, EBML_HEADER) ? webmTrack(own) : mp4Track(own);
}
