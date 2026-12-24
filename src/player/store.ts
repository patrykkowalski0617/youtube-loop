import { createStore } from "zustand/vanilla";

import {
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

import { NEUTRAL_SPEED } from "./runtime";

export type ChangeKind = "settings" | "fragments" | "account";

export type ChangeListener = (kind: ChangeKind) => void;

export interface PlayerState {
  videoId: string | null;
  settings: VideoSettings;
  fragmentHistory: History<Fragment[]>;
  global: GlobalSettings;
  tags: Tag[];
  stats: VideoStats;
  statsUndo: VideoStats | null;
  duration: number | null;
  savedRevision: number;
  playing: boolean;
  currentSpeed: number;
}

export const playerStore = createStore<PlayerState>()(() => ({
  videoId: null,
  settings: defaultVideoSettings(),
  fragmentHistory: emptyHistory(),
  global: defaultGlobalSettings(),
  tags: [],
  stats: emptyStats(),
  statsUndo: null,
  duration: null,
  savedRevision: 0,
  playing: false,
  currentSpeed: NEUTRAL_SPEED,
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

const listeners = new Set<ChangeListener>();

export function subscribe(listener: ChangeListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function notify(kind: ChangeKind): void {
  for (const l of listeners) l(kind);
}

export const speedActive = (): boolean => {
  const { settings } = playerState();
  return settings.constEnabled || settings.speedEnabled;
};

export const hasFragments = (): boolean => playerState().settings.fragments.length > 0;

const rampOf = (settings: VideoSettings) => ({
  start: settings.speedStart,
  target: settings.speedTarget,
  step: settings.speedStep,
});

export const currentRamp = () => rampOf(playerState().settings);

export const atSpeedTarget = ({ settings, currentSpeed }: PlayerState): boolean =>
  settings.enabled && settings.speedEnabled && isRampAtTarget(currentSpeed, rampOf(settings));

export const isCurrentFragment = (f: Fragment): boolean => {
  const { start, end } = playerState().settings;
  return start != null && end != null && isSameRange(f, start, end);
};
