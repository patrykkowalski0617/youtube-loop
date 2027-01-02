const EBML_ID = [0x1a, 0x45, 0xdf, 0xa3];
const DURATION_ID = [0x44, 0x89];
const CLUSTER_ID = [0x1f, 0x43, 0xb6, 0x75];
const TIMECODE_ID = [0xe7];
const BLOCK_ID = [0xa3];
const ONE_BYTE_SIZE = 0x80;
const TICKS_PER_SECOND = 1000;
const WORD_BYTES = 4;
const MP4_TAG_BYTES = 4;

const word = (value: number): number[] => [
  ...new Uint8Array(new Uint32Array([value]).buffer).reverse(),
];

const float = (value: number): number[] => [
  ...new Uint8Array(new Float32Array([value]).buffer).reverse(),
];

export const element = (id: number[], body: number[]): number[] => [
  ...id,
  ONE_BYTE_SIZE | body.length,
  ...body,
];

export const ebml = (): number[] => element(EBML_ID, []);

export const webmHead = (seconds: number): number[] => [
  ...ebml(),
  ...element(DURATION_ID, float(seconds * TICKS_PER_SECOND)),
];

export const webmCluster = (ticks: number, sound: number[]): number[] =>
  element(CLUSTER_ID, [...element(TIMECODE_ID, word(ticks)), ...element(BLOCK_ID, sound)]);

export const mp4Box = (type: string, body: number[]): number[] => [
  ...word(WORD_BYTES + MP4_TAG_BYTES + body.length),
  ...Array.from(type, (letter) => letter.charCodeAt(0)),
  ...body,
];

export const mp4Head = (scale: number): number[] => [
  ...mp4Box("ftyp", word(0)),
  ...mp4Box("moov", mp4Box("mdhd", [...word(0), ...word(0), ...word(0), ...word(scale)])),
];

export const mp4Fragment = (ticks: number, sound: number[]): number[] => [
  ...mp4Box("moof", [...mp4Box("mfhd", word(0)), ...mp4Box("tfdt", [...word(0), ...word(ticks)])]),
  ...mp4Box("mdat", sound),
];
