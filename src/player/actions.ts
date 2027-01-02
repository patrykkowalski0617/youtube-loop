import {
  clampLatency,
  clampReps,
  clampSpeed,
  DEFAULT_CONST_SPEED,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  DEFAULT_TAIL_SECONDS,
  emptyHistory,
  emptyStats,
  followingSegment,
  type Fragment,
  type FretRange,
  INSTRUMENT_IDS,
  isMarkedSegment,
  keptTags,
  normalizeTagName,
  normalizeVideoSettings,
  type PanelSpot,
  patchWindows,
  type PerformanceMode,
  pickVideoSettings,
  playsTheSame,
  rampPasses,
  renamedTagNames,
  renamedTags,
  roundToStep,
  type SavedEntry,
  segmentFrom,
  type SpeedMode,
  speedModeFlags,
  speedModeOf,
  type VideoSettings,
  type WindowId,
  type WindowMode,
  type WindowPrefs,
  withoutTagName,
  withTag,
  withTagName,
} from "../core";
import { detectLanguage, isLanguage, type Language, setLanguage } from "../i18n";
import {
  loadGlobalSettings,
  loadTags,
  loadUsedTagNames,
  loadVideoSettings,
  loadVideoStats,
  mirrorToSaved,
  removeSavedEntry,
  renameTagEverywhere,
  saveEntryTags,
  saveGlobalSettings,
  saveTags,
  saveVideoSettings,
  stageSettingsForNavigation,
} from "../storage";
import { getVideoTitle, watchUrl } from "../youtube";

import { cancelTail, resetLoopRate, seekToStart, stopPass } from "./loop";
import { followPoints, forgetReachedPoint } from "./pointTracking";
import { endPractice, undoLastRep } from "./practice";
import { armReps } from "./reps";
import { runtime } from "./runtime";
import { applySpeed, applySpeedMode, releaseSpeed, resetSpeed } from "./speed";
import {
  currentRamp,
  isLooping,
  noteSavedChanged,
  playerState,
  setPlayerState,
  speedActive,
  updateGlobal,
  updateSettings,
} from "./store";

function persistSettings(): void {
  const { videoId, settings } = playerState();
  if (videoId) void saveVideoSettings(videoId, settings);
}

export function persistGlobal(): void {
  void saveGlobalSettings(playerState().global);
}

function commit(): void {
  persistSettings();
}

function applySpeedIfEnabled(): void {
  resetSpeed();
  if (isLooping(playerState())) applySpeed();
}

export function setEnabled(enabled: boolean): void {
  updateSettings({ enabled });
  if (!enabled) {
    stopPass();
    cancelTail();
    releaseSpeed();
  } else if (speedActive()) applySpeedIfEnabled();
  armReps();
  commit();
}

export function setDocked(docked: boolean): void {
  if (playerState().docked === docked) return;
  setPlayerState({ docked });
  if (!docked) {
    stopPass();
    cancelTail();
    releaseSpeed();
  } else if (isLooping(playerState()) && speedActive()) applySpeedIfEnabled();
}

export function toggleEnabled(): void {
  setEnabled(!playerState().settings.enabled);
}

const currentVideoTime = (): number | null => runtime.video?.currentTime ?? null;

const atTimeStep = (value: number | null): number | null =>
  value == null || !Number.isFinite(value) ? null : roundToStep(value);

export function setStart(value: number | null): void {
  updateSettings({ start: atTimeStep(value) });
  armReps();
  commit();
}

export function setEnd(value: number | null): void {
  updateSettings({ end: atTimeStep(value) });
  armReps();
  commit();
}

export function setStartFromVideo(): void {
  const now = currentVideoTime();
  if (now == null) return;
  setStart(now);
}

export function setEndFromVideo(): void {
  const now = currentVideoTime();
  if (now == null) return;
  setEnd(now);
}

export function advanceSegment(): void {
  const { start, end } = playerState().settings;
  const duration = runtime.video?.duration ?? Number.NaN;
  const now = currentVideoTime();
  const next = isMarkedSegment(start, end)
    ? followingSegment(end, duration)
    : now == null
      ? null
      : segmentFrom(now, duration);
  if (!next) return;
  updateSettings({ start: atTimeStep(next.start), end: atTimeStep(next.end) });
  armReps();
  commit();
}

export function setTail(value: number): void {
  updateGlobal({ tail: Number.isFinite(value) && value >= 0 ? value : DEFAULT_TAIL_SECONDS });
  persistGlobal();
}

export function setFragmentListOpen(fragmentListOpen: boolean): void {
  updateGlobal({ fragmentListOpen });
}

export function setShowIntervals(showIntervals: boolean): void {
  updateGlobal({ showIntervals });
  persistGlobal();
}

export function setChordLatency(ms: number): void {
  if (!Number.isFinite(ms)) return;
  updateGlobal({ chordLatency: clampLatency(ms) });
  persistGlobal();
  followPoints(runtime.video?.currentTime ?? null);
}

export function setPerformanceMode(performance: PerformanceMode): void {
  updateGlobal({ performance });
  persistGlobal();
}

export function setSharedRange(sharedRange: boolean): void {
  updateGlobal({ sharedRange });
  persistGlobal();
}

export function setVideoOff(videoOff: boolean): void {
  updateGlobal({ videoOff });
  persistGlobal();
}

export function setTargetsAhead(targetsAhead: boolean): void {
  updateGlobal({ targetsAhead });
  persistGlobal();
}

export function setNeckRange(neckRange: FretRange): void {
  updateGlobal({ neckRange });
  persistGlobal();
}

function carryRepsAcrossRamp(wasRamp: boolean): void {
  const { settings, repsLeft, repsBeforeRamp } = playerState();
  if (settings.speedEnabled === wasRamp) {
    armReps();
    return;
  }
  if (!wasRamp) {
    setPlayerState({ repsBeforeRamp: repsLeft });
    armReps();
    return;
  }
  if (repsBeforeRamp === null) armReps();
  else setPlayerState({ repsLeft: repsBeforeRamp, repsBeforeRamp: null });
}

export function setSpeedMode(mode: SpeedMode): void {
  const wasRamp = playerState().settings.speedEnabled;
  updateSettings(speedModeFlags(mode));
  persistSettings();
  applySpeedMode();
  carryRepsAcrossRamp(wasRamp);
}

export function setLoopReps(value: number): void {
  const { settings, currentSpeed } = playerState();
  const reps = clampReps(value);
  if (settings.speedEnabled) {
    setPlayerState({ repsLeft: Math.max(reps, rampPasses(currentSpeed, currentRamp())) });
    return;
  }
  updateSettings({ loopReps: reps });
  armReps();
  commit();
}

export function setConstSpeed(value: number): void {
  updateSettings({ constSpeed: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_CONST_SPEED });
  if (speedModeOf(playerState().settings) === "off") setSpeedMode("fixed");
  else if (playerState().settings.constEnabled) applySpeedIfEnabled();
  commit();
}

export function setSpeedStart(value: number): void {
  updateSettings({ speedStart: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_START });
  if (playerState().settings.speedEnabled) applySpeedIfEnabled();
  armReps();
  commit();
}

export function setSpeedTarget(value: number): void {
  updateSettings({
    speedTarget: Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_TARGET,
  });
  if (playerState().settings.speedEnabled) armReps();
  commit();
}

export function setSpeedStep(value: number): void {
  updateSettings({ speedStep: Number.isFinite(value) && value > 0 ? value : DEFAULT_SPEED_STEP });
  if (playerState().settings.speedEnabled) armReps();
  commit();
}

export function setAppLanguage(lang: Language): void {
  updateGlobal({ lang });
  persistGlobal();
  setLanguage(lang);
}

function applyStoredLanguage(): void {
  const stored = playerState().global.lang;
  setLanguage(isLanguage(stored) ? stored : detectLanguage(navigator.languages));
}

function updateWindow(id: WindowId, patch: Partial<WindowPrefs>): void {
  const { windows } = playerState().global;
  updateGlobal({ windows: patchWindows(windows, id, patch) });
  if (patch.mode === "open" && INSTRUMENT_IDS.includes(id)) updateGlobal({ lastInstrument: id });
}

export function setWindowMode(id: WindowId, mode: WindowMode): void {
  updateWindow(id, { mode });
  persistGlobal();
}

export function moveWindow(id: WindowId, spot: PanelSpot | null): void {
  updateWindow(id, { spot });
}

export function persistWindows(): void {
  persistGlobal();
}

export function undoLastRecord(): void {
  undoLastRep();
}

function currentSnapshot(): SavedEntry | null {
  const { videoId, settings } = playerState();
  if (!videoId) return null;
  return {
    ...pickVideoSettings(settings),
    videoId,
    title: getVideoTitle(videoId),
    savedAt: Date.now(),
  };
}

async function pruneTags(): Promise<void> {
  const { tags } = playerState();
  const kept = keptTags(tags, await loadUsedTagNames());
  if (kept === tags) return;
  setPlayerState({ tags: kept });
  await saveTags(kept);
  noteSavedChanged();
}

export async function removeSaved(videoId: string): Promise<void> {
  await removeSavedEntry(videoId);
  if (videoId === playerState().videoId) {
    applySettings(normalizeVideoSettings(null), false);
    setPlayerState({ stats: emptyStats(), statsUndo: null, markHistory: emptyHistory() });
  }
  noteSavedChanged();
  await pruneTags();
}

export async function persistToSaved(
  patch: Partial<SavedEntry>,
  createSaved: boolean,
): Promise<void> {
  persistSettings();
  const { videoId } = playerState();
  if (!videoId) return;
  const changed = await mirrorToSaved(videoId, patch, createSaved ? currentSnapshot : null);
  if (changed) noteSavedChanged();
}

async function applyEntryTags(videoId: string, tags: string[]): Promise<void> {
  if (videoId === playerState().videoId) {
    updateSettings({ tags });
  }
  await saveEntryTags(videoId, tags);
  noteSavedChanged();
}

export async function addTagTo(videoId: string, tags: string[], name: string): Promise<void> {
  const clean = normalizeTagName(name);
  if (!clean) return;
  const known = withTag(playerState().tags, clean);
  setPlayerState({ tags: known });
  await saveTags(known);
  await applyEntryTags(videoId, withTagName(tags, clean));
}

export async function renameTag(name: string, next: string): Promise<void> {
  const clean = normalizeTagName(next);
  const { tags: known, settings } = playerState();
  const tags = renamedTags(known, name, clean);
  if (tags === known) return;
  setPlayerState({
    tags,
    settings: { ...settings, tags: renamedTagNames(settings.tags, name, clean) },
  });
  persistSettings();
  await saveTags(tags);
  await renameTagEverywhere(name, clean);
  noteSavedChanged();
}

export async function removeTagFrom(videoId: string, tags: string[], name: string): Promise<void> {
  await applyEntryTags(videoId, withoutTagName(tags, name));
  await pruneTags();
}

export function loadFragment(f: Fragment): void {
  stopPass();
  updateSettings({ start: f.start, end: f.end, enabled: true });
  cancelTail();
  armReps();
  if (runtime.video) {
    seekToStart();
    if (speedActive()) {
      resetSpeed();
      applySpeed();
    }
  }
  commit();
}

export function unloadFragment(): void {
  updateSettings({ start: null, end: null });
  setEnabled(false);
}

export function loopRange(start: number, end: number): void {
  stopPass();
  updateSettings({ start, end, enabled: true });
  cancelTail();
  const { video } = runtime;
  if (video && (video.paused || video.currentTime < start || video.currentTime >= end)) {
    seekToStart();
  }
  if (video && speedActive()) applySpeedIfEnabled();
  armReps();
  commit();
}

function applySettings(next: VideoSettings, keepMarksIfPresent: boolean): void {
  stopPass();
  const current = playerState().settings;
  const fragments =
    keepMarksIfPresent && current.fragments.length ? current.fragments : next.fragments;
  const points = keepMarksIfPresent && current.points.length ? current.points : next.points;
  const grid = keepMarksIfPresent ? (current.grid ?? next.grid) : next.grid;
  setPlayerState({ settings: { ...next, fragments, points, grid } });
  cancelTail();
  resetSpeed();
  if (isLooping(playerState()) && speedActive()) applySpeed();
  else releaseSpeed();
  setPlayerState({ repsBeforeRamp: null });
  armReps();
}

export async function loadEntry(e: SavedEntry, startSeconds?: number): Promise<boolean> {
  if (e.videoId === playerState().videoId) {
    applySettings(normalizeVideoSettings(e), true);
    commit();
    return true;
  }
  await stageSettingsForNavigation(e);
  location.href = watchUrl(e.videoId, startSeconds);
  return false;
}

export async function loadEntryFragment(e: SavedEntry, f: Fragment): Promise<boolean> {
  const applied = await loadEntry({ ...e, start: f.start, end: f.end, enabled: true }, f.start);
  if (applied) loadFragment(f);
  return applied;
}

export async function loadForVideo(videoId: string | null): Promise<void> {
  endPractice();
  setPlayerState({
    videoId,
    activePointId: null,
    statsUndo: null,
    markHistory: emptyHistory(),
    rowStarts: [],
    beatTask: { kind: "idle" },
    settings: normalizeVideoSettings(null),
    stats: emptyStats(),
  });
  cancelTail();
  resetLoopRate();
  forgetReachedPoint();
  if (!videoId) {
    return;
  }
  const [stats, settings] = await Promise.all([
    loadVideoStats(videoId),
    loadVideoSettings(videoId),
  ]);
  if (playerState().videoId !== videoId) return;
  setPlayerState({ stats });
  applySettings(settings, false);
  followPoints(currentVideoTime());
}

export async function adoptPulledData(): Promise<void> {
  const { videoId } = playerState();
  if (!videoId) return;
  const [stats, settings] = await Promise.all([
    loadVideoStats(videoId),
    loadVideoSettings(videoId),
  ]);
  if (playerState().videoId !== videoId) return;
  setPlayerState({ stats });
  if (playsTheSame(playerState().settings, settings)) updateSettings(settings);
  else applySettings(settings, false);
  forgetReachedPoint();
  followPoints(currentVideoTime());
}

export async function loadGlobal(): Promise<void> {
  const [global, tags] = await Promise.all([loadGlobalSettings(), loadTags()]);
  setPlayerState({ global, tags });
  applyStoredLanguage();
}
