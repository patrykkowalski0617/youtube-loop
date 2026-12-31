import { audioTrackOf, MEL_SAMPLE_RATE } from "../core";

const MAX_SECONDS = 30 * 60;
const SEGMENT_SPAN_SECONDS = 30;

async function decodeSegment(
  context: OfflineAudioContext,
  head: Uint8Array,
  body: Uint8Array,
): Promise<Float32Array> {
  const file = new Uint8Array(head.length + body.length);
  file.set(head);
  file.set(body, head.length);
  const audio = await context.decodeAudioData(file.buffer);
  const mono = new Float32Array(audio.length);
  for (let channel = 0; channel < audio.numberOfChannels; channel++) {
    const data = audio.getChannelData(channel);
    for (let i = 0; i < mono.length; i++)
      mono[i] = (mono[i] ?? 0) + (data[i] ?? 0) / audio.numberOfChannels;
  }
  return mono;
}

export async function decodeTrack(
  stream: Uint8Array,
  duration: number,
  onProgress: (fraction: number) => void,
): Promise<Float32Array> {
  const track = audioTrackOf(stream, duration);
  if (!track) throw new Error("unreadable-audio");
  const context = new OfflineAudioContext(1, 1, MEL_SAMPLE_RATE);
  const last = track.segments.at(-1)?.time ?? 0;
  if (last > MAX_SECONDS) throw new Error("too-long");
  const samples = new Float32Array(Math.ceil((last + SEGMENT_SPAN_SECONDS) * MEL_SAMPLE_RATE));
  let length = 0;
  for (const [i, segment] of track.segments.entries()) {
    onProgress(i / track.segments.length);
    const mono = await decodeSegment(context, track.head, segment.bytes).catch(() => null);
    if (!mono) continue;
    const at = Math.round(segment.time * MEL_SAMPLE_RATE);
    samples.set(mono.subarray(0, Math.max(0, samples.length - at)), at);
    length = Math.max(length, Math.min(samples.length, at + mono.length));
  }
  if (!length) throw new Error("unreadable-audio");
  return samples.subarray(0, length);
}
