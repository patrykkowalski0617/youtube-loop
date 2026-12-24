import { createStore } from "zustand/vanilla";

import { type Fragment } from "../core";

export type NoteSurface = "list" | "timeline";

export interface NoteDraft {
  id: string;
  draft: string;
  surface: NoteSurface;
}

export interface FragmentSelection {
  selected: string[];
  editing: NoteDraft | null;
  hovered: string | null;
}

export const fragmentSelectionStore = createStore<FragmentSelection>()(() => ({
  selected: [],
  editing: null,
  hovered: null,
}));

const selection = fragmentSelectionStore;

const current = (): FragmentSelection => selection.getState();

/** @internal */
export const isSelected = (id: string): boolean => current().selected.includes(id);

/** @internal */
export const selectedIds = (): string[] => current().selected;

export function toggleSelected(id: string): void {
  const { selected } = current();
  selection.setState({
    selected: selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id],
  });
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
  const { selected, hovered } = current();
  const kept = selected.filter((id) => existing.has(id));
  const keptHover = hovered !== null && existing.has(hovered) ? hovered : null;
  if (kept.length === selected.length && keptHover === hovered) return;
  selection.setState({ selected: kept, hovered: keptHover });
}

export function clearSelection(): void {
  if (!current().selected.length) return;
  selection.setState({ selected: [] });
}
