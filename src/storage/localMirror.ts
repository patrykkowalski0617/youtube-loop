import {
  normalizeStats,
  normalizeVideoSettings,
  type SavedEntry,
  type VideoSettings,
  type VideoStats,
} from "../core";

import { readAll, readKey, removeKeys, writeKeys } from "./chromeStorage";
import {
  SAVED_LIST_KEY,
  SYNC_META_KEY,
  videoEditedKey,
  videoIdFromRemovedKey,
  videoIdFromSettingsKey,
  videoIdFromStatsKey,
  videoRemovedKey,
  videoSettingsKey,
  videoStatsKey,
} from "./keys";

export interface LocalVideoRecord {
  videoId: string;
  settings: VideoSettings;
  stats: VideoStats;
  saved: SavedEntry | null;
  editedAt?: number | null;
}

export interface SyncMeta {
  videos: Record<string, number>;
  lastSyncedAt: number | null;
}

interface StoredSyncMeta extends SyncMeta {
  removed: string[];
}

const emptyMeta = (): SyncMeta => ({ videos: {}, lastSyncedAt: null });

const asIds = (raw: unknown): string[] =>
  Array.isArray(raw) ? raw.filter((id): id is string => typeof id === "string") : [];

export async function loadSyncMeta(): Promise<SyncMeta> {
  const raw = await readKey<Partial<SyncMeta>>(SYNC_META_KEY);
  return {
    videos: raw?.videos ?? emptyMeta().videos,
    lastSyncedAt: typeof raw?.lastSyncedAt === "number" ? raw.lastSyncedAt : null,
  };
}

export async function saveSyncMeta(meta: SyncMeta): Promise<void> {
  await writeKeys({ [SYNC_META_KEY]: meta });
}

async function moveRemovalsToTheirOwnKeys(): Promise<void> {
  const raw = await readKey<Partial<StoredSyncMeta>>(SYNC_META_KEY);
  const removed = asIds(raw?.removed);
  if (!removed.length) return;
  await writeKeys(Object.fromEntries(removed.map((id) => [videoRemovedKey(id), true])));
  await saveSyncMeta(await loadSyncMeta());
}

export async function loadRemovedIds(): Promise<string[]> {
  await moveRemovalsToTheirOwnKeys();
  return Object.keys(await readAll()).flatMap((key) => videoIdFromRemovedKey(key) ?? []);
}

export const isVideoRemoved = async (videoId: string): Promise<boolean> =>
  (await readKey(videoRemovedKey(videoId))) !== undefined;

export async function forgetRemovals(videoIds: string[]): Promise<void> {
  await removeKeys(videoIds.map(videoRemovedKey));
}

const asTime = (raw: unknown): number | null => (typeof raw === "number" ? raw : null);

export async function loadAllVideos(): Promise<LocalVideoRecord[]> {
  const all = await readAll();
  const saved = new Map(
    (Array.isArray(all[SAVED_LIST_KEY]) ? (all[SAVED_LIST_KEY] as SavedEntry[]) : []).map((e) => [
      e.videoId,
      e,
    ]),
  );
  const ids = new Set<string>();
  for (const key of Object.keys(all)) {
    const fromSettings = videoIdFromSettingsKey(key);
    if (fromSettings) ids.add(fromSettings);
    const fromStats = videoIdFromStatsKey(key);
    if (fromStats) ids.add(fromStats);
  }
  for (const id of saved.keys()) ids.add(id);
  return [...ids].map((videoId) => ({
    videoId,
    settings: normalizeVideoSettings(all[videoSettingsKey(videoId)]),
    stats: normalizeStats(all[videoStatsKey(videoId)]),
    saved: saved.get(videoId) ?? null,
    editedAt: asTime(all[videoEditedKey(videoId)]),
  }));
}

export async function purgeVideoRecord(videoId: string): Promise<void> {
  await writeKeys({ [videoRemovedKey(videoId)]: true });
  await removeKeys([videoSettingsKey(videoId), videoStatsKey(videoId), videoEditedKey(videoId)]);
}

export async function writeVideoRecord(record: LocalVideoRecord): Promise<void> {
  await writeKeys({
    [videoSettingsKey(record.videoId)]: record.settings,
    [videoStatsKey(record.videoId)]: record.stats,
  });
}
