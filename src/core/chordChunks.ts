const CHUNK_FRAMES = 1720;
const BORDER_FRAMES = 215;

export interface ChordChunk {
  first: number;
  end: number;
  from: number;
  to: number;
}

export function chordChunks(frames: number): ChordChunk[] {
  const count = Math.max(1, Math.round(frames / CHUNK_FRAMES));
  return Array.from({ length: count }, (_, i) => {
    const first = Math.round((i * frames) / count);
    const end = Math.round(((i + 1) * frames) / count);
    return {
      first,
      end,
      from: Math.max(0, first - BORDER_FRAMES),
      to: Math.min(frames, end + BORDER_FRAMES),
    };
  });
}
