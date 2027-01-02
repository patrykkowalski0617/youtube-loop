import {
  emptyHistory,
  emptyStats,
  type Fragment,
  normalizeVideoSettings,
  pickVideoSettings,
  type SavedEntry,
} from "../core";
import { mirrorToSaved, removeSavedEntry, stageSettingsForNavigation } from "../storage";
import { getVideoTitle, watchUrl } from "../youtube";

import { loadFragment } from "./loopActions";
import { persistSettings } from "./saving";
import { noteSavedChanged, playerState, setPlayerState } from "./store";
import { pruneTags } from "./tagActions";
import { applySettings } from "./videoLoading";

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

export async function removeSaved(videoId: string): Promise<void> {
  await removeSavedEntry(videoId);
  if (videoId === playerState().videoId) {
    applySettings(normalizeVideoSettings(null), false);
    setPlayerState({ stats: emptyStats(), statsUndo: null, markHistory: emptyHistory() });
  }
  noteSavedChanged();
  await pruneTags();
}

export async function loadEntry(e: SavedEntry, startSeconds?: number): Promise<boolean> {
  if (e.videoId === playerState().videoId) {
    applySettings(normalizeVideoSettings(e), true);
    persistSettings();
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
