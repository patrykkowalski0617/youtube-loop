import { createStore } from "zustand/vanilla";

import { type Fragment, type GroupEnds } from "../core";

export type NoteSurface = "list" | "timeline";

export interface NoteDraft {
  id: string;
  draft: string;
  surface: NoteSurface;
}

export interface FragmentSelection {
  group: GroupEnds | null;
  editing: NoteDraft | null;
  hovered: string | null;
}

export const fragmentSelectionStore = createStore<FragmentSelection>()(() => ({
  group: null,
  editing: null,
  hovered: null,
}));

const selection = fragmentSelectionStore;

const current = (): FragmentSelection => selection.getState();

export const selectedGroup = (): GroupEnds | null => current().group;

export function selectGroup(group: GroupEnds): void {
  selection.setState({ group });
}

export const editingNote = (): NoteDraft | null => current().editing;

export const isEditingNote = (): boolean => current().editing !== null;

export function startEditing(id: string, draft: string, surface: NoteSurface): void {
  selection.setState({ editing: { id, draft, surface } });
}

export function setDraft(draft: string): void {
  const { editing } = current();
  if (!editing) return;
  selection.setState({ editing: { ...editing, draft } });
}

export function stopEditing(): void {
  if (!current().editing) return;
  selection.setState({ editing: null });
}

export const isHovered = (id: string): boolean => current().hovered === id;

export function setHovered(id: string | null): void {
  if (current().hovered === id) return;
  selection.setState({ hovered: id });
}

export function keepSelectionWithin(fragments: Fragment[]): void {
  const existing = new Set(fragments.map((f) => f.id));
  const { group, hovered } = current();
  const keptGroup =
    group && existing.has(group.anchorId) && existing.has(group.targetId) ? group : null;
  const keptHover = hovered !== null && existing.has(hovered) ? hovered : null;
  if (keptGroup === group && keptHover === hovered) return;
  selection.setState({ group: keptGroup, hovered: keptHover });
}

export function clearSelection(): void {
  if (!current().group) return;
  selection.setState({ group: null });
}
