import { mp4Track, startsMp4 } from "./mp4Audio";
import { type AudioTrack, matches } from "./streamBytes";
import { declaredSeconds, EBML_HEADER, webmTrack } from "./webmAudio";

const DURATION_TOLERANCE_SECONDS = 2;

const startsStream = (bytes: Uint8Array, at: number): boolean =>
  matches(bytes, at, EBML_HEADER) || startsMp4(bytes, at);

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

export function audioTrackOf(stream: Uint8Array, duration: number): AudioTrack | null {
  const own = streamsLasting(stream, duration);
  return matches(own, 0, EBML_HEADER) ? webmTrack(own) : mp4Track(own);
}
