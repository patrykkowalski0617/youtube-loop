import type { WindowId, WindowLayout } from "./windows";

export interface Fragment {
  id: string;
  start: number;
  end: number;
  comment: string;
}

export interface ShapeChoice {
  shapeKey: string;
  offset: number;
}

export interface FretRange {
  start: number;
  end: number;
}

export interface FretboardState {
  musicKey: string;
  baseChordKey: string;
  mode: string;
  shape: ShapeChoice | null;
  range: FretRange | null;
  targetNoteIndices?: number[];
  customShapePitchClasses?: number[];
}

export interface FretPoint {
  id: string;
  time: number;
  state: FretboardState | null;
  heard?: number[];
}

export interface HeardMark {
  version: number;
  phrase: number;
  rows: number[];
  likely?: number[][];
}

export interface BeatGrid {
  beats: number[];
  downbeats: number[];
  heard?: HeardMark;
}

export interface Marks {
  fragments: Fragment[];
  points: FretPoint[];
  grid: BeatGrid | null;
  rowStarts: number[];
}

export interface Tag {
  name: string;
  hue: number;
}

export interface VideoSettings {
  start: number | null;
  end: number | null;
  enabled: boolean;
  constEnabled: boolean;
  constSpeed: number;
  speedEnabled: boolean;
  speedStart: number;
  speedTarget: number;
  speedStep: number;
  loopReps: number;
  fragments: Fragment[];
  points: FretPoint[];
  grid: BeatGrid | null;
  tags: string[];
}

export interface SavedEntry extends VideoSettings {
  videoId: string;
  title: string;
  savedAt: number;
}

export interface DayStats {
  seconds: number;
  partialSeconds: number;
  idleSeconds: number;
  watchSeconds: number;
  reps: number;
  aborted: number;
  segmentSum: number;
  bestTempo: number;
  firstTempo: number;
  lastTempo: number;
  tempos: Record<string, number>;
  hours: Record<string, number>;
}

export interface SessionRecord {
  startedAt: number;
  endedAt: number;
  seconds: number;
  reps: number;
}

export interface FragmentStats {
  seconds: number;
  reps: number;
  bestTempo: number;
  lastPlayedAt: number;
}

export interface VideoStats {
  seconds: number;
  reps: number;
  bestTempo: number;
  targetTempo: number;
  targetReachedAt: string | null;
  firstPlayedAt: number | null;
  lastPlayedAt: number | null;
  days: Record<string, DayStats>;
  sessions: SessionRecord[];
  fragments: Record<string, FragmentStats>;
}

export type PerformanceMode = "full" | "light";

export interface GlobalSettings {
  tail: number;
  lang: string | null;
  windows: WindowLayout;
  instrumentOrder: WindowId[];
  view: WindowId[];
  sweptWindows: WindowId[];
  showIntervals: boolean;
  fragmentListOpen: boolean;
  performance: PerformanceMode;
  sharedRange: boolean;
  neckRange: FretRange | null;
  targetsAhead: boolean;
  chordLatency: number;
  hearingPace: number;
  videoOff: boolean;
  collapsed: boolean;
}
