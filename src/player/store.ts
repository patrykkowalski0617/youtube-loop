import { createStore } from "zustand/vanilla";

import {
  DEFAULT_LOOP_REPS,
  defaultGlobalSettings,
  defaultVideoSettings,
  emptyHistory,
  emptyStats,
  type Fragment,
  type GlobalSettings,
  type History,
  isRampAtTarget,
  isSameRange,
  type Tag,
  type VideoSettings,
  type VideoStats,
} from "../core";

import type { Marks } from "./marks";
import { NEUTRAL_SPEED } from "./runtime";

export type BeatFailure = "reload" | "stalled" | "tooLong" | "ad" | "noChords" | "failed";

export type HearingStage = "listening" | "recognizing";

export type BeatTask =
  | { kind: "idle" }
  | { kind: "stopped" }
  | { kind: "working"; stage: HearingStage; fraction: number }
  | { kind: "failed"; reason: BeatFailure };

export interface PlayerState {
  videoId: string | null;
  settings: VideoSettings;
  markHistory: History<Marks>;
  global: GlobalSettings;
  tags: Tag[];
  activePointId: string | null;
  stats: VideoStats;
  statsUndo: VideoStats | null;
  duration: number | null;
  savedRevision: number;
  saveFailed: boolean;
  playing: boolean;
  docked: boolean;
  currentSpeed: number;
  beatTask: BeatTask;
  progress: number | null;
  rowStarts: number[];
  repsLeft: number;
  repsBeforeRamp: number | null;
}

export const playerStore = createStore<PlayerState>()(() => ({
  videoId: null,
  settings: defaultVideoSettings(),
  markHistory: emptyHistory(),
  global: defaultGlobalSettings(),
  tags: [],
  activePointId: null,
  stats: emptyStats(),
  statsUndo: null,
  duration: null,
  savedRevision: 0,
  saveFailed: false,
  playing: false,
  docked: true,
  currentSpeed: NEUTRAL_SPEED,
  beatTask: { kind: "idle" },
  progress: null,
  rowStarts: [],
  repsLeft: DEFAULT_LOOP_REPS,
  repsBeforeRamp: null,
}));

export const playerState = (): PlayerState => playerStore.getState();

export function setPlayerState(patch: Partial<PlayerState>): void {
  playerStore.setState(patch);
}

export function noteSavedChanged(): void {
  playerStore.setState((s) => ({ savedRevision: s.savedRevision + 1 }));
}

export function updateSettings(patch: Partial<VideoSettings>): void {
  playerStore.setState((s) => ({ settings: { ...s.settings, ...patch } }));
}

export function updateGlobal(patch: Partial<GlobalSettings>): void {
  playerStore.setState((s) => ({ global: { ...s.global, ...patch } }));
}

export const speedActive = (): boolean => {
  const { settings } = playerState();
  return settings.constEnabled || settings.speedEnabled;
};

export const hasMarks = (): boolean => {
  const { fragments, points, grid } = playerState().settings;
  return fragments.length > 0 || points.length > 0 || grid !== null;
};

const rampOf = (settings: VideoSettings) => ({
  start: settings.speedStart,
  target: settings.speedTarget,
  step: settings.speedStep,
});

export const currentRamp = () => rampOf(playerState().settings);

export const isLooping = ({ docked, settings }: PlayerState): boolean => docked && settings.enabled;

export const atSpeedTarget = (state: PlayerState): boolean =>
  isLooping(state) &&
  state.settings.speedEnabled &&
  isRampAtTarget(state.currentSpeed, rampOf(state.settings));

export const isCurrentRange = ({ start, end }: VideoSettings, f: Fragment): boolean =>
  start != null && end != null && isSameRange(f, start, end);
