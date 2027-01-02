import { normalizeGrid } from "./beatGrid";
import {
  CHORD_LATENCY_LIMIT_MS,
  DEFAULT_CONST_SPEED,
  DEFAULT_HEARING_PACE,
  DEFAULT_LOOP_REPS,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  DEFAULT_TAIL_SECONDS,
} from "./constants";
import { normalizeFragments } from "./fragments";
import { normalizePoints, normalizeRange } from "./points";
import { clampReps } from "./reps";
import { normalizeTagNames } from "./tags";
import { type GlobalSettings, type VideoSettings } from "./types";
import {
  defaultWindows,
  INSTRUMENT_IDS,
  normalizeInstrumentOrder,
  normalizeView,
  normalizeWindowIds,
  normalizeWindows,
  TASK_ITEM_IDS,
} from "./windows";

const PERFORMANCE_MODES = ["full", "light"] as const;
const LEGACY_SOUND_ONLY_MODE = "audio";

export const defaultVideoSettings = (): VideoSettings => ({
  start: null,
  end: null,
  enabled: false,
  constEnabled: false,
  constSpeed: DEFAULT_CONST_SPEED,
  speedEnabled: false,
  speedStart: DEFAULT_SPEED_START,
  speedTarget: DEFAULT_SPEED_TARGET,
  speedStep: DEFAULT_SPEED_STEP,
  loopReps: DEFAULT_LOOP_REPS,
  fragments: [],
  points: [],
  grid: null,
  tags: [],
});

export const defaultGlobalSettings = (): GlobalSettings => ({
  tail: DEFAULT_TAIL_SECONDS,
  lang: null,
  windows: defaultWindows(),
  instrumentOrder: [...INSTRUMENT_IDS],
  view: [...TASK_ITEM_IDS],
  sweptWindows: [],
  showIntervals: false,
  fragmentListOpen: false,
  performance: "full",
  sharedRange: false,
  neckRange: null,
  targetsAhead: true,
  chordLatency: 0,
  hearingPace: DEFAULT_HEARING_PACE,
  videoOff: false,
  collapsed: true,
});

const numberOr = (v: unknown, fallback: number): number =>
  typeof v === "number" && Number.isFinite(v) ? v : fallback;
export const clampLatency = (ms: number): number =>
  Math.round(Math.min(CHORD_LATENCY_LIMIT_MS, Math.max(-CHORD_LATENCY_LIMIT_MS, ms)));
const numberOrNull = (v: unknown): number | null => (typeof v === "number" ? v : null);
const booleanOr = (v: unknown, fallback: boolean): boolean =>
  typeof v === "boolean" ? v : fallback;

export function normalizeVideoSettings(raw: unknown): VideoSettings {
  const d = defaultVideoSettings();
  if (typeof raw !== "object" || raw === null) return d;
  const r = raw as Partial<Record<keyof VideoSettings, unknown>>;
  return {
    start: numberOrNull(r.start),
    end: numberOrNull(r.end),
    enabled: booleanOr(r.enabled, d.enabled),
    constEnabled: booleanOr(r.constEnabled, d.constEnabled),
    constSpeed: numberOr(r.constSpeed, d.constSpeed),
    speedEnabled: booleanOr(r.speedEnabled, d.speedEnabled),
    speedStart: numberOr(r.speedStart, d.speedStart),
    speedTarget: numberOr(r.speedTarget, d.speedTarget),
    speedStep: numberOr(r.speedStep, d.speedStep),
    loopReps: clampReps(numberOr(r.loopReps, d.loopReps)),
    fragments: normalizeFragments(r.fragments),
    points: normalizePoints(r.points),
    grid: normalizeGrid(r.grid),
    tags: normalizeTagNames(r.tags),
  };
}

export function normalizeGlobalSettings(raw: unknown): GlobalSettings {
  const d = defaultGlobalSettings();
  if (typeof raw !== "object" || raw === null) return d;
  const r = raw as Partial<
    Record<keyof GlobalSettings | "instruments" | "panelX" | "panelY", unknown>
  >;
  const soundOnly = r.performance === LEGACY_SOUND_ONLY_MODE;
  return {
    tail: numberOr(r.tail, d.tail),
    lang: typeof r.lang === "string" ? r.lang : d.lang,
    windows: normalizeWindows(r.windows, { x: r.panelX, y: r.panelY }),
    showIntervals: booleanOr(r.showIntervals, d.showIntervals),
    fragmentListOpen: booleanOr(r.fragmentListOpen, d.fragmentListOpen),
    instrumentOrder: normalizeInstrumentOrder(r.instrumentOrder),
    view: normalizeView(r.view, r.instruments),
    sweptWindows: normalizeWindowIds(r.sweptWindows),
    performance: soundOnly
      ? "light"
      : (PERFORMANCE_MODES.find((mode) => mode === r.performance) ?? d.performance),
    sharedRange: booleanOr(r.sharedRange, d.sharedRange),
    neckRange: normalizeRange(r.neckRange),
    targetsAhead: booleanOr(r.targetsAhead, d.targetsAhead),
    chordLatency: clampLatency(numberOr(r.chordLatency, d.chordLatency)),
    hearingPace: numberOr(r.hearingPace, d.hearingPace),
    videoOff: booleanOr(r.videoOff, soundOnly || d.videoOff),
    collapsed: booleanOr(r.collapsed, d.collapsed),
  };
}

export function pickVideoSettings(s: VideoSettings): VideoSettings {
  return {
    start: s.start,
    end: s.end,
    enabled: s.enabled,
    constEnabled: s.constEnabled,
    constSpeed: s.constSpeed,
    speedEnabled: s.speedEnabled,
    speedStart: s.speedStart,
    speedTarget: s.speedTarget,
    speedStep: s.speedStep,
    loopReps: s.loopReps,
    fragments: s.fragments,
    points: s.points,
    grid: s.grid,
    tags: s.tags,
  };
}
