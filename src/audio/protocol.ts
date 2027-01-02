import { type BeatGrid, type TimedChord } from "../core";

export const TAP_REQUEST = "ytloop-audio-request";
export const TAP_REPLY = "ytloop-audio-reply";
export const ANALYZE_REQUEST = "ytloop-analyze";
export const ANALYZE_READY = "ytloop-analyzer-ready";
export const ANALYZE_PROGRESS = "ytloop-analyze-progress";
export const ANALYZE_PULSE = "ytloop-analyze-pulse";
export const ANALYZE_DONE = "ytloop-analyze-done";
export const ANALYZE_FAILED = "ytloop-analyze-failed";
export const ANALYZER_PATH = "src/audio/analyzer.html";

export interface TapRequest {
  type: typeof TAP_REQUEST;
}

export interface TapReply {
  type: typeof TAP_REPLY;
  bytes: ArrayBuffer;
  complete: boolean;
}

export interface AnalyzeRequest {
  type: typeof ANALYZE_REQUEST;
  bytes: ArrayBuffer;
  duration: number;
}

export interface Activations {
  beat: Float32Array;
  downbeat: Float32Array;
}

export interface HeardSong {
  activations: Activations;
  grid: BeatGrid | null;
  chords: TimedChord[];
}

export type AnalyzerMessage =
  | { type: typeof ANALYZE_READY }
  | { type: typeof ANALYZE_PROGRESS; fraction: number }
  | { type: typeof ANALYZE_PULSE; pulse: Uint8Array }
  | { type: typeof ANALYZE_DONE; result: HeardSong }
  | { type: typeof ANALYZE_FAILED; message: string };
