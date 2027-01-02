import {
  normalizeFragments,
  normalizeStats,
  normalizeVideoSettings,
  pickVideoSettings,
  type SavedEntry,
  type VideoSettings,
  type VideoStats,
} from "../core";

export interface RemoteVideo {
  settings: VideoSettings;
  stats: VideoStats;
  title: string | null;
  savedAt: number | null;
  updatedAt: number;
}

export interface LocalVideo {
  videoId: string;
  settings: VideoSettings;
  stats: VideoStats;
  saved: SavedEntry | null;
}

export type Winner = "local" | "remote" | "same";

export function pickWinner(localUpdatedAt: number | null, remoteUpdatedAt: number | null): Winner {
  if (remoteUpdatedAt == null) return "local";
  if (localUpdatedAt == null) return "remote";
  if (localUpdatedAt === remoteUpdatedAt) return "same";
  return localUpdatedAt > remoteUpdatedAt ? "local" : "remote";
}

export const localStamp = (
  editedAt: number | null | undefined,
  syncedAt: number | undefined,
  now: number,
): number => Math.max(editedAt ?? 0, syncedAt ?? 0) || now;

export function toRemoteVideo(local: LocalVideo, updatedAt: number): RemoteVideo {
  return {
    settings: pickVideoSettings(local.settings),
    stats: local.stats,
    title: local.saved?.title ?? null,
    savedAt: local.saved?.savedAt ?? null,
    updatedAt,
  };
}

export function fromRemoteVideo(videoId: string, raw: unknown): LocalVideo & { updatedAt: number } {
  const r = (typeof raw === "object" && raw !== null ? raw : {}) as Partial<RemoteVideo>;
  const settings = normalizeVideoSettings(r.settings);
  settings.fragments = normalizeFragments(settings.fragments);
  const savedAt = typeof r.savedAt === "number" ? r.savedAt : null;
  return {
    videoId,
    settings,
    stats: normalizeStats(r.stats),
    saved:
      savedAt != null
        ? { ...settings, videoId, title: typeof r.title === "string" ? r.title : videoId, savedAt }
        : null,
    updatedAt: typeof r.updatedAt === "number" ? r.updatedAt : 0,
  };
}

export function mergeSavedList(current: SavedEntry[], incoming: SavedEntry[]): SavedEntry[] {
  const byId = new Map(current.map((e) => [e.videoId, e]));
  for (const entry of incoming) {
    const existing = byId.get(entry.videoId);
    if (!existing || entry.savedAt >= existing.savedAt) byId.set(entry.videoId, entry);
  }
  return [...byId.values()].sort((a, b) => b.savedAt - a.savedAt);
}
