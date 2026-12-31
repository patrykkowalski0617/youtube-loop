export const CHUNK_FRAMES = 1500;
const BORDER_FRAMES = 6;
const STEP = CHUNK_FRAMES - 2 * BORDER_FRAMES;

export function chunkStarts(frames: number): number[] {
  const starts: number[] = [];
  for (let start = -BORDER_FRAMES; start < frames - BORDER_FRAMES; start += STEP)
    starts.push(start);
  const last = starts.length - 1;
  if (frames > STEP && last >= 0) starts[last] = frames - (CHUNK_FRAMES - BORDER_FRAMES);
  return starts;
}

export function chunkOf(spectrum: Float32Array, start: number, width: number): Float32Array {
  const chunk = new Float32Array(CHUNK_FRAMES * width);
  const from = Math.max(0, start);
  const to = Math.min(spectrum.length / width, start + CHUNK_FRAMES);
  chunk.set(spectrum.subarray(from * width, to * width), (from - start) * width);
  return chunk;
}

export function stitchChunk(target: Float32Array, output: Float32Array, start: number): void {
  for (let i = BORDER_FRAMES; i < CHUNK_FRAMES - BORDER_FRAMES; i++) {
    const at = start + i;
    if (at >= 0 && at < target.length) target[at] = output[i] ?? 0;
  }
}
