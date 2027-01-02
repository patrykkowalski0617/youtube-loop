import {
  keptTags,
  normalizeTagName,
  renamedTagNames,
  renamedTags,
  withoutTagName,
  withTag,
  withTagName,
} from "../core";
import { loadUsedTagNames, renameTagEverywhere, saveEntryTags, saveTags } from "../storage";

import { persistSettings } from "./saving";
import { noteSavedChanged, playerState, setPlayerState, updateSettings } from "./store";

export async function pruneTags(): Promise<void> {
  const { tags } = playerState();
  const kept = keptTags(tags, await loadUsedTagNames());
  if (kept === tags) return;
  setPlayerState({ tags: kept });
  await saveTags(kept);
  noteSavedChanged();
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
