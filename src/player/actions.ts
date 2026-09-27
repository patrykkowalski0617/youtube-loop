import {
  clampSpeed,
  DEFAULT_CONST_SPEED,
  DEFAULT_SPEED_START,
  DEFAULT_SPEED_STEP,
  DEFAULT_SPEED_TARGET,
  DEFAULT_TAIL_SECONDS,
  emptyStats,
  type Fragment,
  keptTags,
  normalizeTagName,
  normalizeVideoSettings,
  type PanelSpot,
  pickVideoSettings,
  renamedTagNames,
  renamedTags,
  roundToStep,
  type SavedEntry,
  type SpeedMode,
  speedModeFlags,
  type VideoSettings,
  withFragment,
  withFragmentComment,
  withoutFragment,
  withoutTagName,
  withTag,
  withTagName,
} from "../core";
import { detectLanguage, isLanguage, type Language, setLanguage, t } from "../i18n";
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
import { endPractice, undoLastRep } from "./practice";
import { applySpeed, applySpeedMode, releaseSpeed, resetSpeed } from "./speed";
import { notify, speedActive, store } from "./store";

function persistSettings(): void {
  if (store.videoId) void saveVideoSettings(store.videoId, store.settings);
}

function persistGlobal(): void {
  void saveGlobalSettings(store.global);
}

function commit(): void {
  persistSettings();
  notify("settings");
}

function applySpeedIfEnabled(): void {
  resetSpeed();
  if (store.settings.enabled) applySpeed();
}

export function setEnabled(enabled: boolean): void {
  store.settings.enabled = enabled;
  if (!enabled) {
    stopPass();
    cancelTail();
    releaseSpeed();
  } else if (speedActive()) applySpeedIfEnabled();
  commit();
}

const currentVideoTime = (): number | null => store.video?.currentTime ?? null;

const atTimeStep = (value: number | null): number | null =>
  value == null || !Number.isFinite(value) ? null : roundToStep(value);

export function setStart(value: number | null): void {
  store.settings.start = atTimeStep(value);
  commit();
}

export function setEnd(value: number | null): void {
  store.settings.end = atTimeStep(value);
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

export function setTail(value: number): void {
  store.global.tail = Number.isFinite(value) && value >= 0 ? value : DEFAULT_TAIL_SECONDS;
  persistGlobal();
  notify("settings");
}

export function setSpeedMode(mode: SpeedMode): void {
  Object.assign(store.settings, speedModeFlags(mode));
  persistSettings();
  applySpeedMode();
  notify("settings");
}

export function setConstSpeed(value: number): void {
  store.settings.constSpeed = Number.isFinite(value) ? clampSpeed(value) : DEFAULT_CONST_SPEED;
  if (store.settings.constEnabled) applySpeedIfEnabled();
  commit();
}

export function setSpeedStart(value: number): void {
  store.settings.speedStart = Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_START;
  if (store.settings.speedEnabled) applySpeedIfEnabled();
  commit();
}

export function setSpeedTarget(value: number): void {
  store.settings.speedTarget = Number.isFinite(value) ? clampSpeed(value) : DEFAULT_SPEED_TARGET;
  commit();
}

export function setSpeedStep(value: number): void {
  store.settings.speedStep = Number.isFinite(value) && value > 0 ? value : DEFAULT_SPEED_STEP;
  commit();
}

export function setAppLanguage(lang: Language): void {
  store.global.lang = lang;
  persistGlobal();
  setLanguage(lang);
}

function applyStoredLanguage(): void {
  const stored = store.global.lang;
  setLanguage(isLanguage(stored) ? stored : detectLanguage(navigator.languages));
}

export function setPanelSpot(spot: PanelSpot): void {
  store.global.panelX = spot.x;
  store.global.panelY = spot.y;
}

export function persistPanelPosition(): void {
  persistGlobal();
}

export function undoLastRecord(): void {
  undoLastRep();
}

function currentSnapshot(): SavedEntry | null {
  if (!store.videoId) return null;
  return {
    ...pickVideoSettings(store.settings),
    videoId: store.videoId,
    title: getVideoTitle(store.videoId || t.common.noTitle),
    savedAt: Date.now(),
  };
}

async function pruneTags(): Promise<void> {
  const kept = keptTags(store.tags, await loadUsedTagNames());
  if (kept === store.tags) return;
  store.tags = kept;
  await saveTags(kept);
  notify("saved");
}

export async function removeSaved(videoId: string): Promise<void> {
  await removeSavedEntry(videoId);
  if (videoId === store.videoId) {
    applySettings(normalizeVideoSettings(null), false);
    store.stats = emptyStats();
    store.statsUndo = null;
    notify("settings");
  }
  notify("saved");
  await pruneTags();
}

async function persistToSaved(patch: Partial<SavedEntry>, createSaved: boolean): Promise<void> {
  persistSettings();
  if (!store.videoId) return;
  const changed = await mirrorToSaved(store.videoId, patch, createSaved ? currentSnapshot : null);
  if (changed) notify("saved");
}

const persistFragments = (createSaved: boolean): Promise<void> =>
  persistToSaved({ fragments: store.settings.fragments }, createSaved);

async function applyEntryTags(videoId: string, tags: string[]): Promise<void> {
  if (videoId === store.videoId) {
    store.settings.tags = tags;
    notify("settings");
  }
  await saveEntryTags(videoId, tags);
  notify("saved");
}

export async function addTagTo(videoId: string, tags: string[], name: string): Promise<void> {
  const clean = normalizeTagName(name);
  if (!clean) return;
  store.tags = withTag(store.tags, clean);
  await saveTags(store.tags);
  await applyEntryTags(videoId, withTagName(tags, clean));
}

export async function renameTag(name: string, next: string): Promise<void> {
  const clean = normalizeTagName(next);
  const tags = renamedTags(store.tags, name, clean);
  if (tags === store.tags) return;
  store.tags = tags;
  store.settings.tags = renamedTagNames(store.settings.tags, name, clean);
  persistSettings();
  await saveTags(store.tags);
  await renameTagEverywhere(name, clean);
  notify("settings");
  notify("saved");
}

export async function removeTagFrom(videoId: string, tags: string[], name: string): Promise<void> {
  await applyEntryTags(videoId, withoutTagName(tags, name));
  await pruneTags();
}

export function addFragment(): boolean {
  const { start, end } = store.settings;
  if (start == null || end == null) return false;
  store.settings.fragments = withFragment(store.settings.fragments, start, end);
  void persistFragments(true);
  notify("fragments");
  return true;
}

export function removeFragment(id: string): void {
  store.settings.fragments = withoutFragment(store.settings.fragments, id);
  void persistFragments(false);
  notify("fragments");
}

export function setFragmentComment(id: string, comment: string): void {
  store.settings.fragments = withFragmentComment(store.settings.fragments, id, comment);
  void persistFragments(false);
  notify("fragments");
}

export function loadFragment(f: Fragment): void {
  stopPass();
  store.settings.start = f.start;
  store.settings.end = f.end;
  store.settings.enabled = true;
  cancelTail();
  if (store.video) {
    seekToStart();
    if (speedActive()) {
      resetSpeed();
      applySpeed();
    }
  }
  commit();
}

function applySettings(next: VideoSettings, keepFragmentsIfPresent: boolean): void {
  stopPass();
  const fragments =
    keepFragmentsIfPresent && store.settings.fragments.length
      ? store.settings.fragments
      : next.fragments;
  store.settings = { ...next, fragments };
  cancelTail();
  resetSpeed();
  if (store.settings.enabled && speedActive()) applySpeed();
  else releaseSpeed();
}

export async function loadEntry(e: SavedEntry, startSeconds?: number): Promise<boolean> {
  if (e.videoId === store.videoId) {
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
  store.videoId = videoId;
  store.statsUndo = null;
  cancelTail();
  resetLoopRate();
  store.settings = normalizeVideoSettings(null);
  store.stats = emptyStats();
  if (!videoId) {
    notify("settings");
    return;
  }
  const [stats, settings] = await Promise.all([
    loadVideoStats(videoId),
    loadVideoSettings(videoId),
  ]);
  if (store.videoId !== videoId) return;
  store.stats = stats;
  applySettings(settings, false);
  notify("settings");
}

export async function loadGlobal(): Promise<void> {
  const [global, tags] = await Promise.all([loadGlobalSettings(), loadTags()]);
  store.global = global;
  store.tags = tags;
  applyStoredLanguage();
  notify("settings");
}
